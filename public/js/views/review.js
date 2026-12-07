/* ===========================================================
   Zoi — Review: your week, what went well, what slipped, and one
   thing to try. The numbers come from Insights (insights.js).
   =========================================================== */
Views.review = {
  offset: 0,                         // 0 = the last 7 days, 1 = the week before, …

  render(host){
    const r = Insights.week(this.offset);
    const pct = (v)=> v == null ? '—' : Math.round(v * 100) + '%';
    const range = this.offset ? `${D.shortDate(r.from)} – ${D.shortDate(r.to)}` : t('rev.last7');
    const delta = (cur, prev, unit)=>{
      if (cur == null) return `<span class="sc-sub">—</span>`;
      if (prev == null) return `<span class="sc-sub">${t('rev.noPrev')}</span>`;
      const d = cur - prev;
      const shown = unit === 'pts' ? Math.round(Math.abs(d) * 100) : unit === 'min' ? Math.round(Math.abs(d)) : +Math.abs(d).toFixed(1);
      if (!shown) return `<span class="sc-sub">${t('rev.same')}</span>`;
      const txt = unit === 'pts' ? `${shown} ${t('rev.pts')}` : unit === 'min' ? fmtMinutes(shown) : unit === 'h' ? `${shown}h` : shown;
      return `<span class="sc-sub ${d > 0 ? 'up' : 'down'}">${d > 0 ? '▲' : '▼'} ${txt} ${t('rev.vsPrev')}</span>`;
    };

    host.innerHTML = `
      <div class="section-head">
        <div><h2>${t('rev.title')}</h2><div class="sub">${t('rev.sub')}</div></div>
        <div class="rev-nav">
          <button class="icon-btn" id="revPrev" aria-label="${t('rev.earlier')}">${Icon.svg('chevronLeft',{size:16})}</button>
          <span class="rev-range">${range}</span>
          <button class="icon-btn" id="revNext" aria-label="${t('rev.later')}" ${this.offset ? '' : 'disabled'}>${Icon.svg('chevronRight',{size:16})}</button>
        </div>
      </div>

      <div class="stat-strip rev-strip">
        <div class="stat-cell"><span class="sc-lbl">${Icon.svg('habits',{size:12})} ${t('nav.habits')}</span>
          <span class="sc-num">${pct(r.habits.pct)}</span>
          ${delta(r.habits.pct, r.habits.prevPct, 'pts')}</div>
        <div class="stat-cell"><span class="sc-lbl">${Icon.svg('checkSquare',{size:12})} ${t('rev.tasksDone')}</span>
          <span class="sc-num">${r.tasks.done}</span>
          ${delta(r.tasks.done, r.tasks.prevDone)}</div>
        <div class="stat-cell"><span class="sc-lbl">${Icon.svg('timer',{size:12})} ${t('nav.focus')}</span>
          <span class="sc-num">${r.focus.cur.min ? fmtMinutes(r.focus.cur.min) : '—'}</span>
          ${r.focus.cur.min || r.focus.prev.min ? delta(r.focus.cur.min, r.focus.prev.min, 'min') : `<span class="sc-sub">${t('rev.noFocus')}</span>`}</div>
        <div class="stat-cell"><span class="sc-lbl">${Icon.svg('moon',{size:12})} ${t('rev.sleep')}</span>
          <span class="sc-num">${r.sleep.cur.n ? r.sleep.cur.avg.toFixed(1) + '<small>h</small>' : '—'}</span>
          ${r.sleep.cur.n ? delta(r.sleep.cur.avg, r.sleep.prev.n ? r.sleep.prev.avg : null, 'h') : `<span class="sc-sub">${t('rev.noSleep')}</span>`}</div>
      </div>

      ${r.tip ? `<section class="ed-sec">
        <header class="es-head"><i>01</i><h3>${t('rev.try')}</h3><span class="es-rule"></span></header>
        <div class="card rev-tip">${Icon.svg('sparkles',{size:18})}<p>${this.tipText(r.tip)}</p></div>
      </section>` : ''}

      <section class="ed-sec">
        <header class="es-head"><i>02</i><h3>${t('rev.days')}</h3><span class="es-rule"></span></header>
        <div class="ed-cols c-8-4">
          <div class="card">${Charts.bars(r.days.map(d=>({ label: DOW_LABELS[d.date.getDay()], value: d.pct == null ? 0 : Math.round(d.pct * 100) })), {height:200, max:100, fmt:v=>v+'%'})}</div>
          <div class="card">
            <h4 class="card-title">${Icon.svg('flame',{size:14})} ${t('rev.atRisk')}</h4>
            ${r.atRisk.length ? `<div class="rev-risk">${r.atRisk.slice(0,5).map(x=>`<div class="rr-row"><span>${escapeHtml(x.habit.name)}</span><b>${t('plan.r.streak',{n:x.n})}</b></div>`).join('')}</div>`
              : `<p class="rev-quiet">${this.offset ? t('rev.riskPast') : t('rev.noRisk')}</p>`}
            ${r.overdue ? `<p class="rev-quiet late">${t('rev.overdue',{n:r.overdue})}</p>` : ''}
          </div>
        </div>
      </section>

      <section class="ed-sec">
        <header class="es-head"><i>03</i><h3>${t('rev.byHabit')}</h3><span class="es-rule"></span></header>
        <div class="card rev-table">
          ${r.rows.length ? `<div class="rt-head"><span>${t('nav.habits')}</span><span>${t('rev.thisWeek')}</span><span>${t('rev.weekBefore')}</span><span>${t('rev.change')}</span><span>${t('rev.streak')}</span></div>
          ${r.rows.slice().sort((a,b)=>(b.pct??-1)-(a.pct??-1)).map(x=>this.habitRow(x, r)).join('')}`
          : `<div class="empty" style="padding:28px">${t('rev.noHabits')}</div>`}
        </div>
      </section>

      <section class="ed-sec">
        <header class="es-head"><i>04</i><h3>${t('rev.sleepTitle')}</h3><span class="es-rule"></span></header>
        <div class="card rev-link">${r.link ? `
          <div class="rl-bar"><span>${t('rev.after7')}</span><div class="mini-bar"><i style="width:${Math.round(r.link.good.pct*100)}%"></i></div><b>${pct(r.link.good.pct)}</b><em>${t('rev.nights',{n:r.link.good.n})}</em></div>
          <div class="rl-bar"><span>${t('rev.afterShort')}</span><div class="mini-bar"><i style="width:${Math.round(r.link.short.pct*100)}%"></i></div><b>${pct(r.link.short.pct)}</b><em>${t('rev.nights',{n:r.link.short.n})}</em></div>
          <p class="rev-quiet">${t('rev.linkNote')}</p>`
          : `<p class="rev-quiet">${t('rev.linkNeed',{n:Insights.MIN_SAMPLE})}</p>`}
        </div>
      </section>`;

    host.querySelector('#revPrev').addEventListener('click', ()=>{ this.offset++; App.renderView(); });
    host.querySelector('#revNext').addEventListener('click', ()=>{ if (this.offset){ this.offset--; App.renderView(); } });
  },

  habitRow(x){
    const h = x.habit;
    const per = HabitLogic.perWeek(h);
    const frac = (s)=> !s ? '—' : per ? t('rev.timesOf', { n: Math.round(s.done), goal: per }) : `${s.done}/${s.due}`;
    let change;
    if (x.isNew) change = `<span class="rt-chip new">${t('rev.new')}</span>`;
    else if (x.delta == null) change = '—';
    else if (Math.round(Math.abs(x.delta) * 100) === 0) change = `<span class="rt-chip">${t('rev.sameShort')}</span>`;
    else change = `<span class="rt-chip ${x.delta > 0 ? 'up' : 'down'}">${x.delta > 0 ? '▲' : '▼'} ${Math.round(Math.abs(x.delta) * 100)}</span>`;
    return `<div class="rt-row">
      <span class="rt-name"><i style="background:${h.color}"></i>${escapeHtml(h.name)}</span>
      <span>${frac(x.cur)} <small>${x.pct == null ? '' : Math.round(x.pct * 100) + '%'}</small></span>
      <span>${frac(x.prev)}</span>
      <span>${change}</span>
      <span>${HabitLogic.perWeek(h) ? '—' : x.streak}</span>
    </div>`;
  },

  tipText(tip){
    const p = (v)=> Math.round(v * 100);
    switch (tip.code){
      case 'slipped': return t('rev.tip.slipped', { name: escapeHtml(tip.name), from: p(tip.from), to: p(tip.to) });
      case 'sleep':   return t('rev.tip.sleep', { good: p(tip.good), short: p(tip.short) });
      case 'overdue': return t('rev.tip.overdue', { n: tip.n });
      case 'thin':    return t('rev.tip.thin', { n: tip.n, pct: p(tip.pct) });
      case 'strong':  return t('rev.tip.strong', { pct: p(tip.pct) });
      case 'keep':    return t('rev.tip.keep', { name: escapeHtml(tip.name) });
      case 'start':   return t('rev.tip.start');
      default:        return t('rev.tip.small');
    }
  }
};
