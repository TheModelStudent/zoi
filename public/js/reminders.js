/* ===========================================================
   Zoi — reminders
   Works out the next 7 days of reminders from your data:
     • habits with a reminder time, on the days they're scheduled
       (today's is skipped once the habit is done, and a weekly habit's
       once the week's count is reached)
     • parked thoughts with a reminder
     • regular tasks with a date and a time
   The Mac app takes the list and delivers them itself (see Zoi.swift).
   On the website, reminders fire from app.js while the tab is open.
   =========================================================== */
const Reminders = {
  _timer: null,
  last: null,

  upcoming(days = 7){
    const out = [];
    const now = Date.now();
    const atTime = (d, hm) => { const [h, m] = String(hm).split(':').map(Number); return new Date(d.getFullYear(), d.getMonth(), d.getDate(), h || 0, m || 0).getTime(); };
    for (let i = 0; i < days; i++){
      const d = D.addDays(new Date(), i);
      const key = D.key(d);
      for (const h of Store.habits()){
        if (!h.reminderTime || !HabitLogic.wantsReminder(h, d)) continue;
        const at = atTime(d, h.reminderTime);
        if (at <= now || (i === 0 && HabitLogic.isComplete(h, key))) continue;
        out.push({ id: `h:${h.id}:${key}`, title: h.name, body: t('rem.habit'), at });
      }
    }
    for (const th of Store.data.thoughts){
      if (th.reminderAt && th.reminderAt > now && !th.resolved && !th.reminded)
        out.push({ id: `t:${th.id}`, title: t('rem.thought'), body: String(th.text || '').slice(0, 140), at: th.reminderAt });
    }
    for (const tk of Store.data.tasks){
      if (tk.kind !== 'regular' || tk.done || !tk.date || !tk.time) continue;
      const [y, mo, da] = tk.date.split('-').map(Number);
      const at = atTime(new Date(y, mo - 1, da), tk.time);
      if (at > now && at < now + days * 864e5) out.push({ id: `k:${tk.id}`, title: tk.title || t('rem.task'), body: t('rem.taskNow'), at });
    }
    return out.sort((a, b) => a.at - b.at).slice(0, 60);
  },

  schedule(){
    if (!window.zoiDesktop) return;
    clearTimeout(this._timer);
    this._timer = setTimeout(() => this.push(), 1500);
  },

  async push(){
    try { this.last = await zoiDesktop.schedule(this.upcoming()); } catch(e){ this.last = { error: e && e.message }; }
    return this.last;
  }
};
window.Reminders = Reminders;
