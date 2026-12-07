/* ===========================================================
   Zoi — the Today plan and the weekly Review
   Pure logic over Store / HabitLogic / TaskLogic: no DOM, no strings.
   Reasons and tips come back as codes with numbers, and the views
   turn them into words (so the same logic is tested in Node).
   =========================================================== */
(function (root) {
  const hm = (d) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  const weekStart = () => (Store.data.settings.weekStart != null ? Store.data.settings.weekStart : 1);

  /* ---------------- Today's plan ----------------
     Everything that wants you today, in the order worth doing it, each with
     the reasons it's there. Scores only order the list; they aren't shown. */
  const Plan = {
    ANYTIME_CAP: 3,              // undated, ordinary tasks shown at most

    today(now) {
      now = now || new Date();
      const todayK = D.key(now), nowHM = hm(now);
      const open = [], done = [];
      const daysLeftInWeek = 7 - D.weekDates(now, weekStart()).findIndex((d) => D.key(d) === todayK);

      for (const h of Store.habits()) {
        if (!HabitLogic.dueOn(h, now)) continue;
        const it = { kind: 'habit', id: h.id, title: h.name, ref: h, time: h.reminderTime || null, reasons: [], score: 0 };
        if (HabitLogic.isComplete(h, todayK)) { done.push(it); continue; }
        const target = HabitLogic.perWeek(h);
        if (target) {
          const left = target - HabitLogic.doneInWeek(h, now);
          if (left >= daysLeftInWeek) { it.reasons.push({ code: 'weekNeeds', left, days: daysLeftInWeek }); it.score += 70; }
          else { it.reasons.push({ code: 'weekLeft', left, days: daysLeftInWeek }); it.score += 10; }
        } else {
          const streak = HabitLogic.currentStreak(h);
          if (streak >= 3) { it.reasons.push({ code: 'streak', n: streak }); it.score += 40 + Math.min(streak, 30); }
        }
        if (it.time) {
          const late = it.time < nowHM;
          it.reasons.push({ code: late ? 'was' : 'at', time: it.time });
          it.score += late ? 30 : 20;
        }
        if (!it.reasons.length) { it.reasons.push({ code: 'habit' }); it.score += 15; }
        open.push(it);
      }

      let anytime = [];
      for (const tk of Store.data.tasks) {
        const rec = tk.kind === 'recurring';
        const finishedToday = rec ? Store.taskDoneOn(tk.id, todayK)
                                  : !!(tk.done && tk.completedAt && D.key(tk.completedAt) === todayK);
        const timed = tk.time && (rec || tk.date === todayK) ? tk.time : null;
        const it = { kind: 'task', id: tk.id, title: tk.title, ref: tk, time: timed, reasons: [], score: 0 };
        if (finishedToday) { if (!rec || TaskLogic.scheduledOn(tk, now)) done.push(it); continue; }
        if (!TaskLogic.activeToday(tk)) continue;
        if (TaskLogic.overdue(tk)) { it.reasons.push({ code: 'overdue', since: tk.date }); it.score += 90; }
        const rank = taskRank(tk);
        if (rank === 3) { it.reasons.push({ code: 'critical' }); it.score += 60; }
        else if (rank === 2) { it.reasons.push({ code: 'urgent' }); it.score += 45; }
        else if (rank === 1) { it.reasons.push({ code: 'important' }); it.score += 25; }
        if (timed) {
          const late = timed < nowHM;
          it.reasons.push({ code: late ? 'was' : 'at', time: timed });
          it.score += late ? 30 : 20;
        }
        if (rec) {
          const target = TaskLogic.perWeek(tk);
          const streak = target ? 0 : TaskLogic.streak(tk);
          if (streak >= 3) { it.reasons.push({ code: 'streak', n: streak }); it.score += 30; }
          if (!it.reasons.length) { it.reasons.push({ code: 'repeat' }); it.score += 15; }
        } else if (tk.date === todayK && !timed) { it.reasons.push({ code: 'dueToday' }); it.score += 35; }
        if (!it.reasons.length) { it.reasons.push({ code: 'anytime' }); anytime.push(it); continue; }
        open.push(it);
      }
      anytime.sort((a, b) => (b.ref.createdAt || 0) - (a.ref.createdAt || 0));
      const more = Math.max(0, anytime.length - Plan.ANYTIME_CAP);
      anytime = anytime.slice(0, Plan.ANYTIME_CAP);

      const byScore = (a, b) => b.score - a.score || (a.time || '99:99').localeCompare(b.time || '99:99') || String(a.title).localeCompare(String(b.title));
      open.sort(byScore);
      return { items: open.concat(anytime), done, more };
    }
  };

  /* ---------------- The weekly Review ----------------
     The 7 days ending `offset` weeks ago (0 = the last 7 days, today included
     once things are done), compared with the 7 days before that. */
  const Insights = {
    MIN_SAMPLE: 4,               // days needed on each side before comparing sleep

    window(offset) {
      const to = D.addDays(D.noon(), -7 * (offset || 0));
      const from = D.addDays(to, -6);
      return { from, to, prevFrom: D.addDays(from, -7), prevTo: D.addDays(from, -1) };
    },

    week(offset) {
      offset = offset || 0;
      const w = Insights.window(offset);
      const habits = Store.habits();
      const keysIn = (a, b) => { const out = []; for (let d = D.noon(a); D.key(d) <= D.key(b); d = D.addDays(d, 1)) out.push(D.key(d)); return out; };
      const cur = keysIn(w.from, w.to), prev = keysIn(w.prevFrom, w.prevTo);
      const todayK = D.today();
      const pct = (r) => (r && r.due > 0 ? Math.min(1, r.done / r.due) : null);

      // habits
      const rows = habits.map((h) => {
        const c = HabitLogic.score(h, w.from, w.to);
        const first = HabitLogic.firstDay(h);
        const isNew = !first || D.key(first) > D.key(w.prevTo);
        const p = isNew ? null : HabitLogic.score(h, w.prevFrom, w.prevTo);
        const cp = pct(c), pp = pct(p);
        return { id: h.id, name: h.name, habit: h, cur: c, prev: p, pct: cp, prevPct: pp, isNew,
                 delta: cp != null && pp != null ? cp - pp : null, streak: HabitLogic.currentStreak(h) };
      }).filter((r) => r.cur.due > 0 || (r.prev && r.prev.due > 0));
      const sum = (list, side) => list.reduce((a, r) => { const s = r[side]; if (s) { a.done += s.done; a.due += s.due; } return a; }, { done: 0, due: 0 });
      const total = sum(rows, 'cur'), prevTotal = sum(rows.filter((r) => !r.isNew), 'prev');

      const ranked = rows.filter((r) => r.pct != null && r.cur.due >= 2);
      const best = ranked.slice().sort((a, b) => b.pct - a.pct || b.cur.done - a.cur.done)[0] || null;
      const slipped = rows.filter((r) => r.delta != null && r.prev.due >= 3 && r.cur.due >= 3)
                          .sort((a, b) => a.delta - b.delta)[0] || null;

      // day by day
      const days = cur.map((k) => {
        const d = D.parse(k); d.setHours(12);
        const due = habits.filter((h) => { const f = HabitLogic.firstDay(h); return (!f || D.key(f) <= k) && HabitLogic.dueOn(h, d); });
        const n = due.filter((h) => HabitLogic.isComplete(h, k)).length;
        return { key: k, date: d, done: n, due: due.length, pct: due.length ? n / due.length : null };
      });

      // tasks: one-off tasks finished in the window + recurring check-ins
      const tasksDone = (keys) => {
        const set = new Set(keys);
        let n = 0;
        for (const tk of Store.data.tasks) {
          if (tk.kind === 'recurring') n += Object.keys(Store.data.taskLogs[tk.id] || {}).filter((k) => set.has(k)).length;
          else if (tk.done && tk.completedAt && set.has(D.key(tk.completedAt))) n++;
        }
        return n;
      };
      const overdue = Store.data.tasks.filter((tk) => TaskLogic.overdue(tk)).length;

      // focus, water, sleep
      const focusOf = (keys) => keys.reduce((a, k) => { const f = (Store.data.game && Store.data.game.focus || {})[k]; if (f) { a.min += f.min || 0; a.n += f.n || 0; } return a; }, { min: 0, n: 0 });
      const avgOf = (keys, get) => { const v = keys.map(get).filter((x) => x > 0); return v.length ? { avg: v.reduce((a, b) => a + b, 0) / v.length, n: v.length } : { avg: 0, n: 0 }; };
      const water = (keys) => avgOf(keys, (k) => Store.data.water[k] || 0);
      const sleep = (keys) => avgOf(keys, (k) => (Store.data.sleep[k] && Store.data.sleep[k].hours) || 0);

      // sleep vs habits over the last 30 days: how much got done on days
      // after a good night (7h+) compared with a short one
      const link = (() => {
        const end = w.to, g = { done: 0, due: 0, n: 0 }, s = { done: 0, due: 0, n: 0 };
        for (let i = 0; i < 30; i++) {
          const d = D.addDays(end, -i), k = D.key(d);
          const night = Store.data.sleep[k];
          if (!night || !night.hours) continue;
          if (k === todayK) continue;
          const due = habits.filter((h) => { const f = HabitLogic.firstDay(h); return (!f || D.key(f) <= k) && HabitLogic.dueOn(h, d); });
          if (!due.length) continue;
          const side = night.hours >= 7 ? g : s;
          side.n++; side.due += due.length; side.done += due.filter((h) => HabitLogic.isComplete(h, k)).length;
        }
        if (g.n < Insights.MIN_SAMPLE || s.n < Insights.MIN_SAMPLE) return null;
        return { good: { pct: g.done / g.due, n: g.n }, short: { pct: s.done / s.due, n: s.n } };
      })();

      // streaks at risk: due today, not done yet, worth keeping
      const atRisk = offset ? [] : habits
        .filter((h) => !HabitLogic.perWeek(h) && HabitLogic.dueOn(h, new Date()) && !HabitLogic.isComplete(h, todayK))
        .map((h) => ({ habit: h, n: HabitLogic.currentStreak(h) }))
        .filter((x) => x.n >= 3).sort((a, b) => b.n - a.n);

      const r = {
        offset, ...w, rows, best, slipped, days, atRisk, link, overdue,
        habits: { pct: pct(total), prevPct: pct(prevTotal), done: total.done, due: total.due },
        tasks: { done: tasksDone(cur), prevDone: tasksDone(prev) },
        focus: { cur: focusOf(cur), prev: focusOf(prev) },
        water: { cur: water(cur), prev: water(prev), goal: Store.data.settings.waterGoal || 2500 },
        sleep: { cur: sleep(cur), prev: sleep(prev) },
        empty: !habits.length && !Store.data.tasks.length
      };
      r.tip = Insights.tip(r);
      return r;
    },

    /** One suggestion, the most useful that applies. */
    tip(r) {
      if (r.empty) return { code: 'start' };
      const s = r.slipped;
      if (s && s.delta <= -0.3) return { code: 'slipped', name: s.name, from: s.prevPct, to: s.pct };
      if (r.link && r.link.good.pct - r.link.short.pct >= 0.15) return { code: 'sleep', good: r.link.good.pct, short: r.link.short.pct };
      if (r.overdue >= 3) return { code: 'overdue', n: r.overdue };
      const n = r.rows.length;
      if (r.habits.pct != null && r.habits.pct < 0.5 && n >= 6) return { code: 'thin', n, pct: r.habits.pct };
      if (r.habits.pct != null && r.habits.pct >= 0.85 && r.habits.due >= 7) return { code: 'strong', pct: r.habits.pct };
      if (r.best && r.best.pct >= 0.7) return { code: 'keep', name: r.best.name };
      if (r.habits.pct == null) return null;
      return { code: 'small' };
    }
  };

  root.Plan = Plan;
  root.Insights = Insights;
})(typeof window !== 'undefined' ? window : globalThis);
