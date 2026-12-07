/* ===========================================================
   Zoi — Dashboard (stats & charts)
   =========================================================== */
Views.dashboard = {
  render(host){
    const habits = Store.habits();
    const todayKey = D.today();
    const todayDate = new Date();
    const settings = Store.data.settings;

    const scheduledToday = habits.filter(h => HabitLogic.scheduledOn(h, todayDate));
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
      const sched = habits.filter(h=>HabitLogic.scheduledOn(h,d));
      const done = sched.filter(h=>HabitLogic.isComplete(h,D.key(d))).length;
      weekBars.push({ label: DOW_LABELS[d.getDay()], value: sched.length?Math.round(done/sched.length*100):0 });
    }

    const lineData = [];
    for (let i=29;i>=0;i--){
      const d = D.addDays(todayDate, -i);
      const sched = habits.filter(h=>HabitLogic.scheduledOn(h,d));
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
        <header class="es-head"><i>01</i><h3>${t('card.today')}</h3><span class="es-rule"></span>
          <button class="btn sm" id="goTasks">${Icon.svg('plus',{size:14})} ${t('nav.tasks')}</button></header>
        <div class="ed-cols c-5-7">
          <div class="card">
            <div class="ring-wrap" style="margin-bottom:18px">
              ${Charts.ring(todayPct,{size:120,label:t('common.today')})}
              <div class="meta">
                <span class="big">${doneToday} / ${scheduledToday.length}</span>
                <span class="small">${t('card.habitsCompleted')}</span>
                <span class="small" style="margin-top:6px">${todayPct===1?t('common.perfectDay'):t('common.keepGoing')}</span>
              </div>
            </div>
            <div class="today-list" id="todayList"></div>
          </div>
          <div class="card">
            <h4 class="card-title">${Icon.svg('checkSquare',{size:14})} ${t('dash.todayTasks')}</h4>
            <div id="dashTasks" class="dash-tasks"></div>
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

    const tl = host.querySelector('#todayList');
    if (!scheduledToday.length){
      tl.innerHTML = `<div class="empty" style="padding:24px">—</div>`;
    } else {
      scheduledToday.forEach(h => tl.appendChild(this.todayRow(h, todayKey)));
    }

    host.querySelector('#globalHeat').innerHTML = Charts.heatmap((key, date)=>{
      const sched = habits.filter(h=>HabitLogic.scheduledOn(h,date));
      if (!sched.length) return -1;
      const done = sched.filter(h=>HabitLogic.isComplete(h,key)).length;
      return done/sched.length;
    }, {weeks:18, weekStart:settings.weekStart});

    // today's tasks (active regular + recurring occurrences due today)
    const dt = host.querySelector('#dashTasks');
    const topTasks = Store.data.tasks.filter(tk=>TaskLogic.activeToday(tk)).sort((a,b)=>taskRank(b)-taskRank(a)||b.createdAt-a.createdAt).slice(0,6);
    if (!topTasks.length){ dt.innerHTML = `<div class="empty" style="padding:22px;font-size:13px">${t('dash.caughtUp')}</div>`; }
    else dt.innerHTML = topTasks.map(tk=>`<div class="dash-task ${priorityOf(tk).cls}">
      <button class="task-check" data-done="${tk.id}"></button>
      <span class="dt-ico">${Icon.svg(tk.icon||'checkSquare',{size:14})}</span>
      <span class="dt-title">${escapeHtml(tk.title)}</span>
      ${tk.kind==='recurring'?`<span class="rec-chip">${Icon.svg('repeat',{size:11})}</span>`:tk.repeatType==='count'?`<span class="rep-chip">${tk.repeatDone}/${tk.repeatTarget}</span>`:''}
      ${tk.urgent?`<span class="ptag urgent">${Icon.svg('zap',{size:11})}</span>`:''}${tk.important?`<span class="ptag important">${Icon.svg('star',{size:11})}</span>`:''}
      ${TaskLogic.overdue(tk)?`<span class="sched-chip late">${t('tasks.overdue')}</span>`:tk.kind==='regular'&&tk.date&&tk.time?`<span class="sched-chip">${Icon.svg('clock',{size:11})} ${fmtTime(tk.time)}</span>`:''}
    </div>`).join('');
    dt.querySelectorAll('[data-done]').forEach(b=>b.addEventListener('click',()=>{
      const tk=Store.task(b.dataset.done); if(!tk) return;
      if (tk.kind==='regular' && tk.repeatType==='count') Views.tasks.bumpCount(tk,1);
      else Views.tasks.toggleDone(tk);
    }));

    host.querySelector('#goTasks').addEventListener('click',()=>App.go('tasks'));
    host.querySelector('#goTasksHero').addEventListener('click',()=>App.go('tasks'));
    host.querySelector('#dashAdd').addEventListener('click',()=>Habits.openEditor());
    host.querySelector('#goFood').addEventListener('click',()=>{ Views.selfcare.tab='food'; App.go('selfcare'); });
    host.querySelectorAll('[data-water]').forEach(b=>b.addEventListener('click',()=>{
      const before=Store.water(todayKey); Store.addWater(+b.dataset.water);
      if(Store.water(todayKey)>=waterGoal && before<waterGoal){ confettiBurst(); toast(t('water.reached'),'success','droplet'); }
      App.refresh();
    }));
  },

  todayRow(h, todayKey){
    const row = document.createElement('div');
    row.className = 'today-row';
    const complete = HabitLogic.isComplete(h, todayKey);
    const e = Store.log(h.id, todayKey) || {};
    let control;
    if (h.goalType === 'count'){
      control = `<div class="counter" data-id="${h.id}">
        <button data-d="-1">${Icon.svg('minus',{size:14})}</button>
        <span class="val">${e.count||0}/${h.targetCount} ${escapeHtml(h.unit||'')}</span>
        <button data-d="1">${Icon.svg('plus',{size:14})}</button>
      </div>`;
    } else {
      control = `<button class="checkbox ${complete?'done':''}" data-id="${h.id}" ${complete?`style="background:${h.color};border-color:transparent"`:''}>${complete?Icon.svg('check',{size:16,sw:3}):''}</button>`;
    }
    const hasSteps = h.subtasks && h.subtasks.length;
    const stepsDone = hasSteps ? h.subtasks.filter(s=>e.sub&&e.sub[s.id]).length : 0;
    row.innerHTML = `
      <div class="h-ico" style="background:${h.color}1f;color:${h.color}">${Icon.svg(iconName(h),{size:19})}</div>
      <div style="min-width:0">
        <div class="h-name">${escapeHtml(h.name)}</div>
        <div class="h-sub">${Icon.svg('flame',{size:12})} ${HabitLogic.currentStreak(h)}${hasSteps?` · ${Icon.svg('listChecks',{size:12})} ${stepsDone}/${h.subtasks.length}`:` · ${HabitLogic.frequencyLabel(h)}`}</div>
      </div>
      <div class="spacer"></div>
      ${control}`;

    const cb = row.querySelector('.checkbox');
    if (cb) cb.addEventListener('click',()=>{ Habits.toggle(h.id, todayKey); App.refresh(); });
    const counter = row.querySelector('.counter');
    if (counter) counter.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{ Habits.incCount(h.id, todayKey, +b.dataset.d); App.refresh(); }));
    return row;
  }
};
