/* ===========================================================
   Zoi — Dashboard (stats & charts)
   =========================================================== */
Views.dashboard = {
  render(host){
    const habits = Store.habits();
    const todayKey = D.today();
    const todayDate = new Date();
    const settings = Store.data.settings;

    const scheduledToday = habits.filter(h => HabitLogic.dueOn(h, todayDate));
    const doneToday = scheduledToday.filter(h => HabitLogic.isComplete(h, todayKey)).length;
    const todayPct = scheduledToday.length ? doneToday/scheduledToday.length : 0;

    const streaks = habits.map(h => ({h, s:HabitLogic.currentStreak(h)})).sort((a,b)=>b.s-a.s);
    const bestStreak = streaks[0] ? streaks[0].s : 0;
    const avgRate = habits.length ? habits.reduce((s,h)=>s+HabitLogic.completionRate(h,30),0)/habits.length : 0;

    let totalDone = 0;
    habits.forEach(h => { const m=Store.data.logs[h.id]||{}; totalDone += Object.keys(m).filter(k=>HabitLogic.isComplete(h,k)).length; });

    const weekBars = [];
    for (let i=6;i>=0;i--){
      const d = D.addDays(todayDate, -i);
      const sched = habits.filter(h=>HabitLogic.dueOn(h,d));
      const done = sched.filter(h=>HabitLogic.isComplete(h,D.key(d))).length;
      weekBars.push({ label: DOW_LABELS[d.getDay()], value: sched.length?Math.round(done/sched.length*100):0 });
    }

    const lineData = [];
    for (let i=29;i>=0;i--){
      const d = D.addDays(todayDate, -i);
      const sched = habits.filter(h=>HabitLogic.dueOn(h,d));
      const done = sched.filter(h=>HabitLogic.isComplete(h,D.key(d))).length;
      lineData.push({ label: D.shortDate(d), value: sched.length?done/sched.length:0 });
    }

    const catMap = {};
    habits.forEach(h=>{ const c=h.category||'—'; catMap[c]=(catMap[c]||0)+1; });
    const palette = ['#8fd4ff','#4d7cff','#ff4655','#57d9a3','#ffb45c','#c9d4e0','#6ee2f2','#ff7849'];
    const segments = Object.entries(catMap).map(([label,value],i)=>({label,value,color:palette[i%palette.length]}));

    // nutrition snapshot
    const waterMl = Store.water(todayKey), waterGoal = settings.waterGoal||2500;
    const waterPct = Math.min(1, waterMl/waterGoal);
    const macros = Store.foodTotals(todayKey), calGoal = settings.calorieGoal||2200, pGoal = settings.proteinGoal||100;

    const hour = new Date().getHours();
    const greet = hour<12?t('dash.greet.morning'):hour<18?t('dash.greet.afternoon'):t('dash.greet.evening');
    const remaining = scheduledToday.length-doneToday;

    // today's plan: habits and tasks together, in the order worth doing them
    const plan = Plan.today();
    const planTotal = plan.items.length + plan.done.length + plan.more;
    const planPct = planTotal ? plan.done.length / planTotal : 0;
    const tasksDoneToday = plan.done.filter(i=>i.kind==='task').length;
    const tasksOpen = plan.items.filter(i=>i.kind==='task').length + plan.more;
    const focusMin = ((Store.data.game && Store.data.game.focus || {})[todayKey] || {}).min || 0;
    const nowHM = `${String(new Date().getHours()).padStart(2,'0')}:${String(new Date().getMinutes()).padStart(2,'0')}`;
    const next = plan.items.filter(i=>i.time && i.time >= nowHM).sort((a,b)=>a.time.localeCompare(b.time))[0];

    const mq = `${t('brand.tagline')} — ${t('intro.pre')} — ZOI — ${t('intro.tagline')} — 習慣 · 集中 · 思考 `;
    host.innerHTML = `
      <div class="hero">
        <div class="hero-kicker">${D.niceDate(new Date())} · ${remaining>0?t('dash.left',{n:remaining}):t('dash.caughtUp')}</div>
        <h1 class="hero-greet">${greet},<em>${escapeHtml(settings.name||'there')}.</em></h1>
        <div class="hero-actions">
          <button class="btn primary" id="dashAdd">${Icon.svg('plus',{size:16})} ${t('common.newHabit')}</button>
          <button class="btn ghost" id="goTasksHero">${Icon.svg('checkSquare',{size:15})} ${t('nav.tasks')}</button>
        </div>
      </div>

      <div class="marquee" aria-hidden="true"><div class="mq-track">
        ${`<span>${mq.trim()}</span>`.repeat(6)}
      </div></div>

      <div class="stat-strip">
        <div class="stat-cell"><span class="sc-lbl">${t('kpi.doneToday')}</span>
          <span class="sc-num">${doneToday}<small>/ ${scheduledToday.length}</small></span>
          <span class="sc-sub ${todayPct>=.7?'up':'down'}">${Math.round(todayPct*100)}% ${t('kpi.complete')}</span></div>
        <div class="stat-cell"><span class="sc-lbl">${Icon.svg('flame',{size:12,style:'color:#fb923c'})} ${t('kpi.bestStreak')}</span>
          <span class="sc-num"><span class="count" data-to="${bestStreak}">0</span></span>
          <span class="sc-sub">${streaks[0]&&streaks[0].s?escapeHtml(streaks[0].h.name):t('kpi.startOne')}</span></div>
        <div class="stat-cell"><span class="sc-lbl">${t('kpi.avg30')}</span>
          <span class="sc-num"><span class="count" data-to="${Math.round(avgRate*100)}" data-suffix="%">0%</span></span>
          <span class="sc-sub ${avgRate>=.6?'up':'down'}">${t('kpi.consistency')}</span></div>
        <div class="stat-cell"><span class="sc-lbl">${t('kpi.total')}</span>
          <span class="sc-num"><span class="count" data-to="${totalDone}">0</span></span>
          <span class="sc-sub">${t('kpi.allTime')}</span></div>
      </div>

      <section class="ed-sec">
        <header class="es-head"><i>01</i><h3>${t('plan.title')}</h3><span class="es-rule"></span>
          <button class="btn sm" id="goReview">${Icon.svg('chart',{size:14})} ${t('nav.review')}</button></header>
        <div class="ed-cols c-5-7">
          <div class="card plan-summary">
            <div class="ring-wrap">
              ${Charts.ring(planPct,{size:120,label:t('common.today')})}
              <div class="meta">
                <span class="big">${plan.done.length} / ${planTotal}</span>
                <span class="small">${t('plan.doneOf')}</span>
                <span class="small" style="margin-top:6px">${planTotal && !plan.items.length ? t('common.perfectDay') : t('common.keepGoing')}</span>
              </div>
            </div>
            <div class="plan-facts">
              <div><span>${Icon.svg('habits',{size:13})} ${t('nav.habits')}</span><b>${doneToday} / ${scheduledToday.length}</b></div>
              <div><span>${Icon.svg('checkSquare',{size:13})} ${t('nav.tasks')}</span><b>${tasksDoneToday} / ${tasksDoneToday + tasksOpen}</b></div>
              <div><span>${Icon.svg('timer',{size:13})} ${t('nav.focus')}</span><b>${focusMin ? fmtMinutes(focusMin) : '—'}</b></div>
              ${next ? `<div class="pf-next"><span>${t('plan.next')}</span><b>${escapeHtml(next.title)} · ${fmtTime(next.time)}</b></div>` : ''}
            </div>
          </div>
          <div class="card plan-card">
            <h4 class="card-title">${Icon.svg('listChecks',{size:14})} ${t('plan.inOrder')}</h4>
            <ol class="plan-list" id="planList"></ol>
            ${plan.more ? `<button class="plan-more" id="planMore">${t('plan.more',{n:plan.more})} →</button>` : ''}
            ${plan.done.length ? `<details class="plan-done"><summary>${t('plan.doneN',{n:plan.done.length})}</summary><ol class="plan-list" id="planDone"></ol></details>` : ''}
          </div>
        </div>
      </section>

      <section class="ed-sec">
        <header class="es-head"><i>02</i><h3>${t('card.trend30')}</h3><span class="es-rule"></span></header>
        <div class="ed-cols c-8-4">
          <div class="card">${Charts.line(lineData,{height:230,max:1})}</div>
          <div class="card">
            <h4 class="card-title">${t('card.last7')}</h4>
            ${Charts.bars(weekBars,{height:190,max:100,fmt:v=>v+'%'})}
          </div>
        </div>
      </section>

      <section class="ed-sec">
        <header class="es-head"><i>03</i><h3>${t('card.hydration')} · ${t('card.macros')}</h3><span class="es-rule"></span></header>
        <div class="ed-cols c-6-6">
          <div class="card">
            <h4 class="card-title">${Icon.svg('droplet',{size:14})} ${t('card.hydration')}</h4>
            <div class="mini-track">
              ${Charts.ring(waterPct,{size:96})}
              <div class="mt-meta">
                <div class="mt-row"><span>${t('water.intake')}</span><b>${waterMl} / ${waterGoal} ml</b></div>
                <div class="mini-bar"><i style="width:${Math.round(waterPct*100)}%"></i></div>
                <div class="quick-water">
                  <button class="btn sm" data-water="${settings.glassSize||250}">${Icon.svg('plus',{size:14})} ${t('water.glass')}</button>
                  <button class="btn sm ghost" data-water="500">${Icon.svg('plus',{size:14})} ${t('water.bottle')}</button>
                </div>
              </div>
            </div>
          </div>
          <div class="card">
            <h4 class="card-title">${Icon.svg('apple',{size:14})} ${t('card.macros')}</h4>
            <div class="mt-row"><span>${Icon.svg('flame',{size:13,style:'color:#fb923c'})} ${t('food.calories')}</span><b>${Math.round(macros.kcal)} / ${calGoal} ${t('food.kcal')}</b></div>
            <div class="mini-bar cal"><i style="width:${Math.min(100,Math.round(macros.kcal/calGoal*100))}%"></i></div>
            <div class="mt-row"><span>${Icon.svg('dumbbell',{size:13})} ${t('food.protein')}</span><b>${Math.round(macros.p)} / ${pGoal} g</b></div>
            <div class="mini-bar prot"><i style="width:${Math.min(100,Math.round(macros.p/pGoal*100))}%"></i></div>
            <button class="btn sm" id="goFood" style="margin-top:14px">${Icon.svg('plus',{size:14})} ${t('nut.food')}</button>
          </div>
        </div>
      </section>

      <section class="ed-sec">
        <header class="es-head"><i>04</i><h3>${t('card.heatmap')}</h3><span class="es-rule"></span></header>
        <div class="ed-cols c-8-4">
          <div class="card">
            <div id="globalHeat"></div>
            <div class="heat-legend">Less
              <span class="sq" style="background:var(--surface-3)"></span>
              <span class="sq" style="background:rgba(143,212,255,.4)"></span>
              <span class="sq" style="background:rgba(143,212,255,.65)"></span>
              <span class="sq" style="background:rgba(143,212,255,.95)"></span>
            More</div>
          </div>
          <div class="card">
            <h4 class="card-title">${t('card.category')}</h4>
            ${segments.length?`<div style="display:flex;align-items:center;gap:18px">
              ${Charts.doughnut(segments,{size:140})}
              <div class="legend">${segments.map(s=>`<div class="li"><span class="dot" style="background:${s.color}"></span>${escapeHtml(s.label)}<span class="val">${s.value}</span></div>`).join('')}</div>
            </div>`:'<div class="empty" style="padding:30px">—</div>'}
          </div>
        </div>
      </section>`;

    const pl = host.querySelector('#planList');
    if (!plan.items.length){
      pl.outerHTML = `<div class="empty plan-empty">${planTotal ? t('plan.allDone') : t('plan.empty')}</div>`;
    } else plan.items.forEach((it, i)=>pl.appendChild(this.planRow(it, i+1, todayKey)));
    const pd = host.querySelector('#planDone');
    if (pd) plan.done.forEach((it)=>pd.appendChild(this.planRow(it, 0, todayKey)));
    const pm = host.querySelector('#planMore');
    if (pm) pm.addEventListener('click', ()=>App.go('tasks'));

    host.querySelector('#globalHeat').innerHTML = Charts.heatmap((key, date)=>{
      const sched = habits.filter(h=>HabitLogic.dueOn(h,date));
      if (!sched.length) return -1;
      const done = sched.filter(h=>HabitLogic.isComplete(h,key)).length;
      return done/sched.length;
    }, {weeks:18, weekStart:settings.weekStart});

    host.querySelector('#goReview').addEventListener('click',()=>App.go('review'));
    host.querySelector('#goTasksHero').addEventListener('click',()=>App.go('tasks'));
    host.querySelector('#dashAdd').addEventListener('click',()=>Habits.openEditor());
    host.querySelector('#goFood').addEventListener('click',()=>{ Views.selfcare.tab='food'; App.go('selfcare'); });
    host.querySelectorAll('[data-water]').forEach(b=>b.addEventListener('click',()=>{
      const before=Store.water(todayKey); Store.addWater(+b.dataset.water);
      if(Store.water(todayKey)>=waterGoal && before<waterGoal){ confettiBurst(); toast(t('water.reached'),'success','droplet'); }
      App.refresh();
    }));
  },

  /* One line of the plan: number, the control to tick it off, and why it's here. */
  planRow(it, num, todayKey){
    const row = document.createElement('li');
    row.className = 'plan-row' + (num ? '' : ' is-done');
    const why = it.reasons ? it.reasons.map(r=>this.reasonText(r, it)).filter(Boolean) : [];
    const late = it.reasons && it.reasons.some(r=>r.code==='overdue' || r.code==='was' || r.code==='weekNeeds');
    let control, ico, color = 'var(--accent)';
    if (it.kind === 'habit'){
      const h = it.ref, e = Store.log(h.id, todayKey) || {};
      const complete = HabitLogic.isComplete(h, todayKey);
      color = h.color; ico = iconName(h);
      control = h.goalType === 'count'
        ? `<div class="counter"><button data-d="-1">${Icon.svg('minus',{size:14})}</button><span class="val">${e.count||0}/${h.targetCount} ${escapeHtml(h.unit||'')}</span><button data-d="1">${Icon.svg('plus',{size:14})}</button></div>`
        : `<button class="checkbox ${complete?'done':''}" ${complete?`style="background:${h.color};border-color:transparent"`:''} aria-label="${escapeHtml(h.name)}">${complete?Icon.svg('check',{size:16,sw:3}):''}</button>`;
    } else {
      const tk = it.ref, pr = priorityOf(tk);
      const done = !num;
      ico = tk.icon || 'checkSquare';
      if (pr.rank === 3) color = '#ff2e44'; else if (pr.rank === 2) color = 'var(--red)'; else if (pr.rank === 1) color = 'var(--amber)';
      control = (tk.kind==='regular' && tk.repeatType==='count' && !done)
        ? `<div class="counter"><span class="val">${tk.repeatDone}/${tk.repeatTarget}</span><button data-d="1">${Icon.svg('plus',{size:14})}</button></div>`
        : `<button class="checkbox ${done?'done':''}" aria-label="${escapeHtml(tk.title)}">${done?Icon.svg('check',{size:16,sw:3}):''}</button>`;
    }
    row.innerHTML = `
      ${num ? `<span class="pr-num">${String(num).padStart(2,'0')}</span>` : ''}
      <div class="h-ico" style="background:color-mix(in srgb, ${color} 14%, transparent);color:${color}">${Icon.svg(ico,{size:17})}</div>
      <div class="pr-main">
        <div class="pr-title">${escapeHtml(it.title || '')}</div>
        ${why.length ? `<div class="pr-why ${late?'late':''}">${why.join(' · ')}</div>` : ''}
      </div>
      ${control}`;
    const cb = row.querySelector('.checkbox');
    const counter = row.querySelector('.counter');
    if (it.kind === 'habit'){
      if (cb) cb.addEventListener('click', ()=>{ Habits.toggle(it.id, todayKey); App.refresh(); });
      if (counter) counter.querySelectorAll('button').forEach(b=>b.addEventListener('click', ()=>{ Habits.incCount(it.id, todayKey, +b.dataset.d); App.refresh(); }));
    } else {
      const tk = Store.task(it.id);
      if (cb) cb.addEventListener('click', ()=>{ if (tk) Views.tasks.toggleDone(tk); });
      if (counter) counter.querySelector('button').addEventListener('click', ()=>{ if (tk) Views.tasks.bumpCount(tk, 1); });
    }
    return row;
  },

  reasonText(r, it){
    switch (r.code){
      case 'overdue':   return t('plan.r.overdue', { date: D.shortDate(D.parse(r.since)) });
      case 'weekNeeds': return t('plan.r.weekNeeds', { left: r.left, days: r.days });
      case 'weekLeft':  return t('plan.r.weekLeft', { left: r.left });
      case 'streak':    return t('plan.r.streak', { n: r.n });
      case 'at':        return t('plan.r.at', { time: fmtTime(r.time) });
      case 'was':       return t('plan.r.was', { time: fmtTime(r.time) });
      case 'critical': case 'urgent': case 'important': case 'dueToday': case 'anytime':
        return t('plan.r.' + r.code);
      case 'repeat':    return TaskLogic.recurrenceLabel(it.ref);
      case 'habit':     return HabitLogic.frequencyLabel(it.ref);
      default:          return '';
    }
  }
};
