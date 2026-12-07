/* ===========================================================
   Zoi — Tasks
   • Two top categories: Recurring (repeats on a schedule) and
     Regular (One-time, or Repeat-N-times before it ends).
   • Per-task icon, tags, priority, and a subtask checklist
     with progress. Plus a scheduling Calendar.
   =========================================================== */
function fmtTime(hhmm){
  if(!hhmm) return '';
  let [h,m]=hhmm.split(':').map(Number); const ap=h>=12?'PM':'AM'; h=h%12||12;
  return `${h}:${String(m).padStart(2,'0')} ${ap}`;
}
window.fmtTime = fmtTime;

Views.tasks = {
  tab:'list',
  cat:'all',          // all | recurring | regular
  filter:'active',    // active | today | done | all
  sort:'priority',
  calDate: null,
  expanded: null,     // Set of task ids whose subtasks are open

  render(host, search=''){
    if (!this.calDate) this.calDate = D.today();
    if (!this.expanded) this.expanded = new Set();
    host.innerHTML = `
      <div class="section-head">
        <div><h2>${t('tasks.title')}</h2><div class="sub">${t('tasks.sub')}</div></div>
        <div class="head-actions">
          <button class="btn primary" id="newTaskBtn">${Icon.svg('plus',{size:16})} ${t('tasks.new')}</button>
          <div class="seg" style="width:230px">
            <button data-tab="list" class="${this.tab==='list'?'sel':''}">${Icon.svg('listChecks',{size:15})} ${t('tasks.list')}</button>
            <button data-tab="calendar" class="${this.tab==='calendar'?'sel':''}">${Icon.svg('calendar',{size:15})} ${t('tasks.calendar')}</button>
          </div>
        </div>
      </div>
      <div id="taskBody"></div>`;
    host.querySelector('#newTaskBtn').addEventListener('click',()=>this.openEditor());
    host.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{ this.tab=b.dataset.tab; this.render(host, search); App.injectIcons(host); }));
    if (this.tab==='list') this.renderList(host.querySelector('#taskBody'), search);
    else this.renderCalendar(host.querySelector('#taskBody'));
  },

  /* ---------------- LIST ---------------- */
  renderList(host, search=''){
    const q=(search||'').toLowerCase();
    const today = D.today();
    let all = Store.data.tasks.slice();
    if (q) all = all.filter(tk=> tk.title.toLowerCase().includes(q) || (tk.tags||[]).join(' ').toLowerCase().includes(q));

    const byCat = (kind)=> all.filter(tk=>tk.kind===kind);
    const passStatus = (tk)=>{
      if (this.filter==='all') return true;
      if (this.filter==='done') return tk.kind==='recurring' ? Store.taskDoneOn(tk.id,today) : tk.done;
      if (this.filter==='today') return tk.kind==='recurring'
          ? TaskLogic.scheduledOn(tk,new Date())
          : (!tk.done && !!tk.date && tk.date<=today);
      /* active */ return tk.kind==='recurring' ? !Store.taskDoneOn(tk.id,today) : !tk.done;
    };
    const sortFn = (a,b)=>{
      if (this.sort==='priority') return (this._sk(a))-(this._sk(b)) || taskRank(b)-taskRank(a) || b.createdAt-a.createdAt;
      return (this._sk(a))-(this._sk(b)) || b.createdAt-a.createdAt;
    };

    const recurring = byCat('recurring').filter(passStatus).sort(sortFn);
    const regular   = byCat('regular').filter(passStatus).sort(sortFn);

    const counts = {
      all: all.length,
      recurring: byCat('recurring').length,
      regular: byCat('regular').length,
      active: all.filter(tk=> tk.kind==='recurring' ? !Store.taskDoneOn(tk.id,today) : !tk.done).length,
      today: all.filter(tk=> tk.kind==='recurring' ? TaskLogic.scheduledOn(tk,new Date()) : (!tk.done&&!!tk.date&&tk.date<=today)).length,
      done: all.filter(tk=> tk.kind==='recurring' ? Store.taskDoneOn(tk.id,today) : tk.done).length
    };

    host.innerHTML = `
      <div class="task-add">
        <span class="ta-ico">${Icon.svg('plus',{size:18})}</span>
        <input id="taskInput" placeholder="${t('tasks.add')}"/>
        <button class="seg-mini" id="taImp" title="${t('tasks.important')}">${Icon.svg('star',{size:15})}</button>
        <button class="seg-mini" id="taUrg" title="${t('tasks.urgent')}">${Icon.svg('zap',{size:15})}</button>
        <button class="seg-mini" id="taMore" title="${t('tasks.new')}">${Icon.svg('settings',{size:15})}</button>
        <button class="btn primary" id="taAdd">${t('tasks.addBtn')}</button>
      </div>

      <div class="cat-tabs">
        <button class="cat-tab ${this.cat==='all'?'sel':''}" data-cat="all">${t('tasks.cat.all')} <span class="ct-n">${counts.all}</span></button>
        <button class="cat-tab ${this.cat==='recurring'?'sel':''}" data-cat="recurring">${Icon.svg('repeat',{size:14})} ${t('tasks.cat.recurring')} <span class="ct-n">${counts.recurring}</span></button>
        <button class="cat-tab ${this.cat==='regular'?'sel':''}" data-cat="regular">${Icon.svg('checkCircle',{size:14})} ${t('tasks.cat.regular')} <span class="ct-n">${counts.regular}</span></button>
      </div>

      <div class="task-toolbar">
        <div class="btn-row">
          <span class="chip ${this.filter==='active'?'active':''}" data-f="active">${t('tasks.f.active')} (${counts.active})</span>
          <span class="chip ${this.filter==='today'?'active':''}" data-f="today">${t('tasks.f.today')} (${counts.today})</span>
          <span class="chip ${this.filter==='done'?'active':''}" data-f="done">${t('tasks.f.done')} (${counts.done})</span>
          <span class="chip ${this.filter==='all'?'active':''}" data-f="all">${t('common.all')} (${counts.all})</span>
        </div>
        <button class="chip ${this.sort==='priority'?'active':''}" id="sortToggle">${Icon.svg('flag',{size:13})} ${t('tasks.byPriority')}</button>
      </div>

      <div id="taskGroups"></div>`;

    const groups = host.querySelector('#taskGroups');
    const showRec = this.cat==='all' || this.cat==='recurring';
    const showReg = this.cat==='all' || this.cat==='regular';
    const total = (showRec?recurring.length:0) + (showReg?regular.length:0);

    if (!total){
      groups.innerHTML = `<div class="empty"><div class="big">${Icon.svg('listChecks',{size:48,sw:1.5})}</div><h3>${t('tasks.empty.title')}</h3><p>${q?'Try another search.':t('tasks.empty.sub')}</p></div>`;
    } else {
      if (showRec && recurring.length){
        groups.appendChild(this.groupHead('repeat', t('tasks.section.recurring'), recurring.length));
        const wrap=document.createElement('div'); wrap.className='task-list';
        recurring.forEach(tk=>wrap.appendChild(this.row(tk))); groups.appendChild(wrap);
      }
      if (showReg && regular.length){
        groups.appendChild(this.groupHead('checkCircle', t('tasks.section.regular'), regular.length));
        const wrap=document.createElement('div'); wrap.className='task-list';
        regular.forEach(tk=>wrap.appendChild(this.row(tk))); groups.appendChild(wrap);
      }
    }

    // quick-add state
    let nImp=false, nUrg=false;
    const imp=host.querySelector('#taImp'), urg=host.querySelector('#taUrg'), input=host.querySelector('#taskInput');
    imp.addEventListener('click',()=>{ nImp=!nImp; imp.classList.toggle('on',nImp); });
    urg.addEventListener('click',()=>{ nUrg=!nUrg; urg.classList.toggle('on',nUrg); });
    host.querySelector('#taMore').addEventListener('click',()=>this.openEditor(null, { title:input.value.trim(), important:nImp, urgent:nUrg }));
    const add=()=>{ const title=input.value.trim(); if(!title){input.focus();return;}
      Store.addTask({ id:uid(), title, kind:'regular', repeatType:'once', important:nImp, urgent:nUrg, createdAt:Date.now() });
      toast(t('tasks.added'),'success','checkSquare'); this.renderList(host,search); App.injectIcons(host); };
    host.querySelector('#taAdd').addEventListener('click',add);
    input.addEventListener('keydown',e=>{ if(e.key==='Enter') add(); });

    host.querySelectorAll('[data-cat]').forEach(c=>c.addEventListener('click',()=>{ this.cat=c.dataset.cat; this.renderList(host,search); App.injectIcons(host); }));
    host.querySelectorAll('[data-f]').forEach(c=>c.addEventListener('click',()=>{ this.filter=c.dataset.f; this.renderList(host,search); App.injectIcons(host); }));
    host.querySelector('#sortToggle').addEventListener('click',()=>{ this.sort=this.sort==='priority'?'created':'priority'; this.renderList(host,search); App.injectIcons(host); });
    setTimeout(()=>input&&input.focus(),40);
  },

  // sort key: keep finished items at the bottom
  _sk(tk){ return (tk.kind==='recurring' ? (Store.taskDoneOn(tk.id,D.today())?1:0) : (tk.done?1:0)); },

  groupHead(icon, label, n){
    const el=document.createElement('div');
    el.className='task-group-head';
    el.innerHTML=`${Icon.svg(icon,{size:14})} <span>${label}</span><span class="tg-n">${n}</span>`;
    return el;
  },

  row(tk){
    const el=document.createElement('div');
    const rec = tk.kind==='recurring';
    const today = D.today();
    const done = rec ? Store.taskDoneOn(tk.id, today) : tk.done;
    const pr = priorityOf(tk);
    const sub = TaskLogic.subProgress(tk);
    const open = this.expanded.has(tk.id);
    el.className='task-row fade-in'+(done?' done':'')+(pr.cls?' '+pr.cls:'')+(open?' open':'');
    el.dataset.id = tk.id;

    const sched = tk.date ? `${D.shortDate(D.parse(tk.date))}${tk.time?' · '+fmtTime(tk.time):''}` : (rec && tk.time ? fmtTime(tk.time) : '');

    // primary control
    let control;
    if (!rec && tk.repeatType==='count'){
      control = `<div class="task-count" title="${t('tasks.repeatHint',{a:tk.repeatDone,b:tk.repeatTarget})}">
        <button class="tc-btn" data-a="dec">${Icon.svg('minus',{size:13})}</button>
        <span class="tc-val">${tk.repeatDone}/${tk.repeatTarget}</span>
        <button class="tc-btn" data-a="inc">${Icon.svg('plus',{size:13})}</button></div>`;
    } else {
      control = `<button class="task-check ${done?'on':''}" data-a="check">${done?Icon.svg('check',{size:14,sw:3}):''}</button>`;
    }

    const tagChips = (tk.tags||[]).slice(0,4).map(tag=>`<span class="t-tag">#${escapeHtml(tag)}</span>`).join('');

    el.innerHTML = `
      <div class="task-lead">
        ${control}
      </div>
      <div class="t-ico">${Icon.svg(tk.icon||'checkSquare',{size:16})}</div>
      <div class="task-main">
        <div class="task-title-row">
          <span class="task-title">${escapeHtml(tk.title)}</span>
          ${sub?`<button class="sub-toggle" data-a="expand" title="${t('tasks.subtasks')}">${Icon.svg('listChecks',{size:12})} ${sub.done}/${sub.total} <span class="sub-chev">${Icon.svg('chevronDown',{size:12})}</span></button>`:''}
        </div>
        <div class="task-meta">
          ${rec?`<span class="rec-chip">${Icon.svg('repeat',{size:11})} ${TaskLogic.recurrenceLabel(tk)}</span>`:''}
          ${rec&&TaskLogic.streak(tk)>0?`<span class="rec-streak">${Icon.svg('flame',{size:11})} ${TaskLogic.streak(tk)}</span>`:''}
          ${!rec&&tk.repeatType==='count'?`<span class="rep-chip">${Icon.svg('repeat',{size:11})} ${tk.repeatDone}/${tk.repeatTarget} ${t('tasks.times')}</span>`:''}
          ${pr.rank>0?`<span class="ptag ${pr.key}">${Icon.svg(pr.rank===3?'zap':pr.rank===2?'zap':'star',{size:11})} ${t('tasks.p.'+pr.key)}</span>`:''}
          ${sched?`<span class="sched-chip${TaskLogic.overdue(tk)?' late':''}">${Icon.svg('clock',{size:11})} ${TaskLogic.overdue(tk)?t('tasks.overdue')+' · ':''}${sched}</span>`:''}
          ${tagChips}
        </div>
        ${sub?`<div class="subtask-panel"><div class="subtask-inner">
          <div class="sub-prog"><i style="width:${Math.round(sub.pct*100)}%"></i></div>
          <div class="sub-list">${tk.subtasks.map(s=>`<button class="sub-item ${s.done?'done':''}" data-sub="${s.id}"><span class="sub-box">${s.done?Icon.svg('check',{size:11,sw:3}):''}</span><span class="sub-txt">${escapeHtml(s.title)}</span></button>`).join('')}</div>
        </div></div>`:''}
      </div>
      <div class="task-actions">
        <button class="mini-btn" data-a="prio" title="${t('tasks.priority')}">${Icon.svg('flag',{size:14})}</button>
        <button class="mini-btn ${tk.date?'on':''}" data-a="sched" title="${t('tasks.schedule')}">${Icon.svg('calendar',{size:14})}</button>
        <button class="mini-btn" data-a="edit" title="${t('common.save')}">${Icon.svg('pencil',{size:14})}</button>
        <button class="mini-btn" data-a="del" title="${t('common.delete')}">${Icon.svg('trash',{size:14})}</button>
      </div>`;

    el.querySelectorAll('[data-a]').forEach(b=>b.addEventListener('click',e=>{
      e.stopPropagation();
      const a=b.dataset.a;
      if (a==='check') this.toggleDone(tk);
      else if (a==='inc') this.bumpCount(tk, +1);
      else if (a==='dec') this.bumpCount(tk, -1);
      else if (a==='expand'){ if(this.expanded.has(tk.id)) this.expanded.delete(tk.id); else this.expanded.add(tk.id); el.classList.toggle('open'); }
      else if (a==='prio'){ this.cyclePriority(tk); App.refresh(); }
      else if (a==='sched'){ this.scheduleModal(tk); }
      else if (a==='edit'){ this.openEditor(tk.id); }
      else if (a==='del'){ Store.removeTask(tk.id); toast(t('common.delete')); App.refresh(); }
    }));
    el.querySelectorAll('[data-sub]').forEach(b=>b.addEventListener('click',e=>{ e.stopPropagation(); this.toggleSub(tk, b.dataset.sub, el); }));
    return el;
  },

  toggleDone(tk){
    if (tk.kind==='recurring'){
      const today=D.today(); const now=!Store.taskDoneOn(tk.id,today);
      Store.setTaskDone(tk.id, today, now);
      if (now){ confettiBurst(); const s=TaskLogic.streak(tk); toast(`${tk.title} ✓${s>1?` · ${s}-day streak`:''}`,'success','repeat'); }
    } else {
      const now=!tk.done; Store.updateTask(tk.id,{done:now, completedAt:now?Date.now():null, repeatDone: tk.repeatType==='count'?(now?tk.repeatTarget:0):tk.repeatDone});
      if (now) confettiBurst();
    }
    App.refresh();
  },

  bumpCount(tk, delta){
    let n = Math.max(0, Math.min(tk.repeatTarget, (tk.repeatDone||0)+delta));
    const wasDone = tk.done;
    const nowDone = n>=tk.repeatTarget;
    Store.updateTask(tk.id,{ repeatDone:n, done:nowDone, completedAt: nowDone?(tk.completedAt||Date.now()):null });
    if (nowDone && !wasDone){ confettiBurst(); toast(`${tk.title} ${t('tasks.completed').toLowerCase()} 🎉`,'success','checkSquare'); }
    App.refresh();
  },

  // toggle a subtask in place (no full re-render — keeps scroll position)
  toggleSub(tk, subId, rowEl){
    const s = (tk.subtasks||[]).find(x=>x.id===subId); if(!s) return;
    s.done = !s.done; Store.save();
    const prog = TaskLogic.subProgress(tk);
    const btn = rowEl.querySelector(`[data-sub="${subId}"]`);
    if (btn){ btn.classList.toggle('done', s.done); btn.querySelector('.sub-box').innerHTML = s.done?Icon.svg('check',{size:11,sw:3}):''; }
    const bar = rowEl.querySelector('.sub-prog > i'); if(bar) bar.style.width = Math.round(prog.pct*100)+'%';
    const tog = rowEl.querySelector('.sub-toggle'); if(tog) tog.childNodes[1].nodeValue = ` ${prog.done}/${prog.total} `;
    App.updateGlobalStreak && App.updateGlobalStreak();
  },

  cyclePriority(tk){
    const next = (taskRank(tk)+1)%4;
    const m = PRIORITY_META[next];
    Store.updateTask(tk.id,{ important:m.important, urgent:m.urgent });
    toast(`${t('tasks.priority')}: ${t('tasks.p.'+m.key)}`, m.rank?'warn':'', 'flag');
  },

  scheduleModal(tk){
    const rec = tk.kind==='recurring';
    openModal(`<div class="modal"><div class="modal-head"><h3>${t('tasks.schedule')}</h3><button class="x-btn" data-close>${Icon.svg('x',{size:16})}</button></div>
      <div class="modal-body">
        <p style="margin:0 0 14px;color:var(--muted)">“${escapeHtml(tk.title)}”</p>
        <div class="grid-2">
          ${rec?'':`<label class="field" style="margin:0"><span>${t('tasks.date')}</span><input class="input" id="scD" type="date" value="${tk.date||D.today()}"/></label>`}
          <label class="field" style="margin:0;${rec?'grid-column:span 2':''}"><span>${t('tasks.time')}</span><input class="input" id="scT" type="time" value="${tk.time||'09:30'}"/></label>
        </div>
        <label class="field" style="margin-top:12px"><span>${t('tasks.duration')}</span>
          <select class="select" id="scDur">${[15,30,45,60,90,120].map(m=>`<option value="${m}" ${tk.durMin===m?'selected':''}>${m} min</option>`).join('')}</select></label>
      </div>
      <div class="modal-foot">${(tk.date||tk.time)?`<button class="btn danger" id="scClear" style="margin-right:auto">${t('tasks.unschedule')}</button>`:''}<button class="btn ghost" data-close>${t('common.cancel')}</button><button class="btn primary" id="scSave">${t('common.save')}</button></div></div>`);
    document.getElementById('scSave').addEventListener('click',()=>{
      const patch={ time:document.getElementById('scT').value, durMin:+document.getElementById('scDur').value };
      if(!rec) patch.date=document.getElementById('scD').value;
      Store.updateTask(tk.id, patch);
      closeModal(); toast(t('tasks.scheduled'),'success','calendar'); App.refresh();
    });
    const clr=document.getElementById('scClear'); if(clr)clr.addEventListener('click',()=>{ Store.updateTask(tk.id,{date:null,time:null}); closeModal(); App.refresh(); });
  },

  /* ---------------- EDITOR ---------------- */
  openEditor(id, seed){
    const existing = id ? Store.task(id) : null;
    const state = existing ? structuredClone(existing) : normalizeTask(Object.assign({
      id:null, title:'', kind:'regular', repeatType:'once', repeatTarget:5, repeatDone:0,
      recurrence:{type:'daily', days:[1,2,3,4,5], timesPerWeek:3},
      icon:'checkSquare', tags:[], subtasks:[], important:false, urgent:false
    }, seed||{}));
    state.id = existing ? existing.id : null;
    // the editor renders both the regular and recurring blocks, so guarantee
    // both shapes exist on the working copy regardless of the saved kind
    state.recurrence = state.recurrence || { type:'daily', days:[1,2,3,4,5], timesPerWeek:3 };
    if (!Array.isArray(state.recurrence.days)) state.recurrence.days = [1,2,3,4,5];
    state.repeatType = state.repeatType || 'once';
    state.repeatTarget = state.repeatTarget || 5;
    state.repeatDone = state.repeatDone || 0;
    if (!Array.isArray(state.tags)) state.tags = [];
    if (!Array.isArray(state.subtasks)) state.subtasks = [];

    openModal(`<div class="modal modal-lg"><div class="modal-head"><h3>${existing?t('tasks.editTitle'):t('tasks.newTitle')}</h3><button class="x-btn" data-close>${Icon.svg('x',{size:16})}</button></div>
      <div class="modal-body">
        <div class="te-titlebar">
          <button class="te-ico" id="teIco" title="${t('tasks.icon')}">${Icon.svg(state.icon,{size:22})}</button>
          <input class="input te-title" id="teTitle" placeholder="${t('tasks.allTitle')}…" value="${escapeHtml(state.title)}"/>
        </div>
        <div class="icon-pick te-iconrow" id="teIconPick" style="display:none">${TASK_ICON_SET.map(n=>`<button data-i="${n}" class="${n===state.icon?'sel':''}">${Icon.svg(n,{size:18})}</button>`).join('')}</div>

        <label class="field"><span>${t('tasks.kind')}</span></label>
        <div class="kind-seg" id="kindSeg">
          <button data-k="regular" class="${state.kind==='regular'?'sel':''}"><b>${Icon.svg('checkCircle',{size:15})} ${t('tasks.regular')}</b><small>${t('tasks.regularSub')}</small></button>
          <button data-k="recurring" class="${state.kind==='recurring'?'sel':''}"><b>${Icon.svg('repeat',{size:15})} ${t('tasks.recurring')}</b><small>${t('tasks.recurringSub')}</small></button>
        </div>

        <div id="regBlock" style="display:${state.kind==='regular'?'block':'none'}">
          <label class="field"><span>${t('tasks.repeatMode')}</span></label>
          <div class="seg" id="repSeg" style="margin-bottom:12px">
            <button data-r="once" class="${state.repeatType==='once'?'sel':''}">${Icon.svg('checkCircle',{size:14})} ${t('tasks.once')}</button>
            <button data-r="count" class="${state.repeatType==='count'?'sel':''}">${Icon.svg('repeat',{size:14})} ${t('tasks.countTimes')}</button>
          </div>
          <label class="field" id="repCountRow" style="display:${state.repeatType==='count'?'block':'none'}"><span>${t('tasks.repeatTarget')}</span><input class="input" id="teTarget" type="number" min="1" max="999" value="${state.repeatTarget}"/></label>
        </div>

        <div id="recBlock" style="display:${state.kind==='recurring'?'block':'none'}">
          <label class="field"><span>${t('tasks.recurrence')}</span></label>
          <div class="seg" id="recSeg" style="margin-bottom:12px">
            <button data-f="daily" class="${state.recurrence.type==='daily'?'sel':''}">${t('tasks.daily')}</button>
            <button data-f="custom" class="${state.recurrence.type==='custom'?'sel':''}">${t('tasks.days')}</button>
            <button data-f="weekly" class="${state.recurrence.type==='weekly'?'sel':''}">${t('tasks.perWeek')}</button>
          </div>
          <div id="recDaysRow" class="day-pick" style="display:${state.recurrence.type==='custom'?'flex':'none'};margin-bottom:12px">
            ${DOW_LABELS.map((d,i)=>`<button data-d="${i}" class="${(state.recurrence.days||[]).includes(i)?'sel':''}">${d}</button>`).join('')}
          </div>
          <label class="field" id="recWeekRow" style="display:${state.recurrence.type==='weekly'?'block':'none'}"><span>${t('tasks.timesWeek')}</span><input class="input" id="teTimes" type="number" min="1" max="7" value="${state.recurrence.timesPerWeek||3}"/></label>
        </div>

        <label class="field"><span>${t('tasks.priority')}</span></label>
        <div class="prio-seg" id="prioSeg">
          ${PRIORITY_META.map(p=>`<button data-p="${p.rank}" class="prio-opt ${p.cls} ${taskRank(state)===p.rank?'sel':''}">${t('tasks.p.'+p.key)}</button>`).join('')}
        </div>

        <label class="field" style="margin-top:16px"><span>${t('tasks.tags')}</span></label>
        <div class="tag-edit" id="tagEdit">
          <div class="tag-chips" id="tagChips"></div>
          <input class="input tag-input" id="tagInput" placeholder="${t('tasks.tagsPh')}"/>
        </div>

        <label class="field" style="margin-top:16px"><span>${t('tasks.subtasks')}</span></label>
        <div class="subedit" id="subEdit"></div>
        <button class="btn sm ghost" id="addSubBtn" style="margin-top:8px">${Icon.svg('plus',{size:14})} ${t('tasks.addSubtask')}</button>

        <label class="field" style="margin-top:16px"><span>${t('tasks.notesLabel')}</span><textarea class="input" id="teNotes" rows="2" placeholder="${t('tasks.notesPh')}">${escapeHtml(state.notes||'')}</textarea></label>
      </div>
      <div class="modal-foot">
        ${existing?`<button class="btn danger" id="teDel" style="margin-right:auto">${t('common.delete')}</button>`:''}
        <button class="btn ghost" data-close>${t('common.cancel')}</button>
        <button class="btn primary" id="teSave">${existing?t('tasks.save'):t('tasks.create')}</button>
      </div></div>`);

    const root = document.getElementById('modalRoot');
    const q = sel => root.querySelector(sel);

    // icon picker
    q('#teIco').addEventListener('click',()=>{ const p=q('#teIconPick'); p.style.display = p.style.display==='none'?'flex':'none'; });
    q('#teIconPick').addEventListener('click',e=>{ const b=e.target.closest('[data-i]'); if(!b)return; state.icon=b.dataset.i; q('#teIco').innerHTML=Icon.svg(state.icon,{size:22}); q('#teIconPick').querySelectorAll('button').forEach(x=>x.classList.toggle('sel',x===b)); q('#teIconPick').style.display='none'; });

    // kind
    q('#kindSeg').addEventListener('click',e=>{ const b=e.target.closest('[data-k]'); if(!b)return; state.kind=b.dataset.k; q('#kindSeg').querySelectorAll('button').forEach(x=>x.classList.toggle('sel',x===b)); q('#regBlock').style.display=state.kind==='regular'?'block':'none'; q('#recBlock').style.display=state.kind==='recurring'?'block':'none'; });
    // repeat mode
    q('#repSeg').addEventListener('click',e=>{ const b=e.target.closest('[data-r]'); if(!b)return; state.repeatType=b.dataset.r; q('#repSeg').querySelectorAll('button').forEach(x=>x.classList.toggle('sel',x===b)); q('#repCountRow').style.display=state.repeatType==='count'?'block':'none'; });
    // recurrence
    q('#recSeg').addEventListener('click',e=>{ const b=e.target.closest('[data-f]'); if(!b)return; state.recurrence.type=b.dataset.f; q('#recSeg').querySelectorAll('button').forEach(x=>x.classList.toggle('sel',x===b)); q('#recDaysRow').style.display=b.dataset.f==='custom'?'flex':'none'; q('#recWeekRow').style.display=b.dataset.f==='weekly'?'block':'none'; });
    q('#recDaysRow').addEventListener('click',e=>{ const b=e.target.closest('[data-d]'); if(!b)return; const d=+b.dataset.d; const arr=state.recurrence.days||(state.recurrence.days=[]); const i=arr.indexOf(d); if(i>=0)arr.splice(i,1); else arr.push(d); b.classList.toggle('sel'); });
    // priority
    q('#prioSeg').addEventListener('click',e=>{ const b=e.target.closest('[data-p]'); if(!b)return; const m=PRIORITY_META[+b.dataset.p]; state.important=m.important; state.urgent=m.urgent; q('#prioSeg').querySelectorAll('button').forEach(x=>x.classList.toggle('sel',x===b)); });

    // tags
    const drawTags=()=>{ q('#tagChips').innerHTML = state.tags.map(tg=>`<span class="tag-chip" data-tag="${escapeHtml(tg)}">#${escapeHtml(tg)} ${Icon.svg('x',{size:11})}</span>`).join(''); q('#tagChips').querySelectorAll('[data-tag]').forEach(c=>c.addEventListener('click',()=>{ state.tags=state.tags.filter(x=>x!==c.dataset.tag); drawTags(); })); App.injectIcons(q('#tagChips')); };
    drawTags();
    const tagIn=q('#tagInput');
    const addTag=()=>{ const v=tagIn.value.trim().replace(/^#/,'').toLowerCase(); if(v && !state.tags.includes(v)){ state.tags.push(v); drawTags(); } tagIn.value=''; };
    tagIn.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===','){ e.preventDefault(); addTag(); } else if(e.key==='Backspace'&&!tagIn.value&&state.tags.length){ state.tags.pop(); drawTags(); } });
    tagIn.addEventListener('blur',addTag);

    // subtasks editor
    const drawSubs=()=>{
      q('#subEdit').innerHTML = state.subtasks.map(s=>`<div class="subedit-row" data-sid="${s.id}">
        <span class="se-grip">${Icon.svg('grip',{size:14})}</span>
        <input class="input se-input" value="${escapeHtml(s.title)}" placeholder="${t('tasks.subtaskPh')}"/>
        <button class="mini-btn se-del">${Icon.svg('trash',{size:14})}</button></div>`).join('');
      App.injectIcons(q('#subEdit'));
      q('#subEdit').querySelectorAll('.subedit-row').forEach(rw=>{
        const sid=rw.dataset.sid;
        rw.querySelector('.se-input').addEventListener('input',e=>{ const s=state.subtasks.find(x=>x.id===sid); if(s)s.title=e.target.value; });
        rw.querySelector('.se-del').addEventListener('click',()=>{ state.subtasks=state.subtasks.filter(x=>x.id!==sid); drawSubs(); });
      });
    };
    drawSubs();
    q('#addSubBtn').addEventListener('click',()=>{ state.subtasks.push({id:uid(),title:'',done:false}); drawSubs(); const ins=q('#subEdit').querySelectorAll('.se-input'); if(ins.length) ins[ins.length-1].focus(); });

    const del=q('#teDel'); if(del) del.addEventListener('click',()=>{ closeModal(); this.confirmDelete(existing); });

    q('#teSave').addEventListener('click',()=>{
      const title=q('#teTitle').value.trim();
      if(!title){ toast(t('tasks.allTitle'),'warn'); q('#teTitle').focus(); return; }
      state.title=title;
      state.notes=q('#teNotes').value;
      state.subtasks=state.subtasks.filter(s=>s.title.trim()).map(s=>({id:s.id,title:s.title.trim(),done:!!s.done}));
      if(state.kind==='regular'){
        state.repeatTarget=Math.max(1,+q('#teTarget').value||1);
        if(state.repeatType==='once'){ state.repeatTarget=1; }
        state.repeatDone=Math.min(state.repeatDone||0, state.repeatTarget);
        state.done = state.repeatType==='count' ? state.repeatDone>=state.repeatTarget : !!state.done;
        delete state.recurrence;
      } else {
        state.recurrence.timesPerWeek=Math.max(1,Math.min(7,+q('#teTimes').value||3));
        if(state.recurrence.type==='custom' && !(state.recurrence.days||[]).length){ toast('Pick at least one day','warn'); return; }
        state.done=false;
      }
      if(existing){ Store.updateTask(existing.id, state); toast(t('tasks.updated'),'success','check'); }
      else { const tk=normalizeTask(Object.assign({},state,{id:uid(),createdAt:Date.now()})); Store.addTask(tk); toast(t('tasks.added'),'success','checkSquare'); }
      closeModal(); App.refresh();
    });
    setTimeout(()=>{ const ti=q('#teTitle'); if(ti && !ti.value) ti.focus(); },60);
  },

  confirmDelete(tk){
    if(!tk) return;
    openModal(`<div class="modal"><div class="modal-head"><h3>${t('tasks.deleteQ')}</h3><button class="x-btn" data-close>${Icon.svg('x',{size:16})}</button></div>
      <div class="modal-body"><p style="margin:0;color:var(--muted)">${t('tasks.deleteBody',{name:escapeHtml(tk.title)})}</p></div>
      <div class="modal-foot"><button class="btn ghost" data-close>${t('common.cancel')}</button><button class="btn danger" id="cdT">${t('common.delete')}</button></div></div>`);
    document.getElementById('cdT').addEventListener('click',()=>{ Store.removeTask(tk.id); closeModal(); toast('Task deleted'); App.refresh(); });
  },

  /* ---------------- CALENDAR ---------------- */
  renderCalendar(host){
    const sel = this.calDate;
    const selDate = D.parse(sel);
    const week = D.weekDates(selDate, Store.data.settings.weekStart);
    const startH=5, endH=24, rowH=46;

    // regular dated tasks + recurring occurrences (that have a time) for the day
    const occ = (k)=>{
      const day = D.parse(k);
      const reg = Store.data.tasks.filter(tk=>tk.kind==='regular' && tk.date===k && tk.time);
      const rec = Store.data.tasks.filter(tk=>tk.kind==='recurring' && tk.time && TaskLogic.scheduledOn(tk, day));
      return reg.concat(rec);
    };
    const dayTasks = occ(sel).sort((a,b)=>a.time.localeCompare(b.time));
    const unscheduled = Store.data.tasks.filter(tk=> tk.kind==='regular' ? (!tk.done && (!tk.date||!tk.time)) : !tk.time);

    let hours='';
    for(let h=startH;h<endH;h++){ hours+=`<div class="cal-hour" style="height:${rowH}px"><span>${fmtTime(String(h).padStart(2,'0')+':00')}</span></div>`; }
    let blocks='';
    dayTasks.forEach(tk=>{
      const [hh,mm]=tk.time.split(':').map(Number);
      const top=((hh + mm/60) - startH)*rowH;
      if (top<0) return;
      const height=Math.max(34,(tk.durMin||30)/60*rowH);
      const pr=priorityOf(tk);
      const done = tk.kind==='recurring' ? Store.taskDoneOn(tk.id, sel) : tk.done;
      blocks+=`<div class="cal-block ${done?'done':''} ${pr.cls}" data-id="${tk.id}" style="top:${top}px;height:${height}px">
        <div class="cb-time">${tk.kind==='recurring'?Icon.svg('repeat',{size:10}):''} ${fmtTime(tk.time)}</div><div class="cb-title">${escapeHtml(tk.title)}</div></div>`;
    });

    host.innerHTML = `
      <div class="cal-weekbar">
        <button class="icon-btn" id="calPrev" style="width:36px;height:36px">${Icon.svg('chevronLeft',{size:16})}</button>
        <div class="cal-days">${week.map(d=>{ const k=D.key(d); const n=occ(k).length;
          return `<button class="cal-day ${k===sel?'sel':''} ${k===D.today()?'today':''}" data-day="${k}"><span class="cd-dow">${DOW_LABELS[d.getDay()]}</span><span class="cd-num">${d.getDate()}</span>${n?`<span class="cd-dot"></span>`:''}</button>`;
        }).join('')}</div>
        <button class="icon-btn" id="calNext" style="width:36px;height:36px">${Icon.svg('chevronRight',{size:16})}</button>
        <button class="btn sm ghost" id="calToday">${t('tasks.today')}</button>
      </div>
      <div class="cal-layout">
        <div class="card cal-timeline-card">
          <h4 class="card-title">${Icon.svg('calendar',{size:14})} ${D.niceDate(selDate)}</h4>
          <div class="cal-timeline">
            <div class="cal-hours">${hours}</div>
            <div class="cal-track" style="height:${(endH-startH)*rowH}px">${blocks||`<div class="cal-empty">${t('tasks.calEmpty')}</div>`}</div>
          </div>
        </div>
        <div class="card cal-unscheduled">
          <h4 class="card-title">${Icon.svg('inbox',{size:14})} ${t('tasks.unscheduled')} (${unscheduled.length})</h4>
          <div class="unsched-list">
            ${unscheduled.length?unscheduled.map(tk=>`<div class="unsched-row" data-id="${tk.id}">
              <div style="min-width:0;display:flex;align-items:center;gap:9px">${Icon.svg(tk.icon||'checkSquare',{size:15})}<div style="min-width:0"><div class="task-title" style="font-size:13.5px">${escapeHtml(tk.title)}</div>
              <div class="task-meta">${tk.kind==='recurring'?`<span class="rec-chip">${Icon.svg('repeat',{size:10})}</span>`:''}${priorityOf(tk).rank>0?`<span class="ptag ${priorityOf(tk).key}">${Icon.svg('star',{size:10})}</span>`:''}</div></div></div>
              <button class="btn sm" data-place="${tk.id}">${Icon.svg('plus',{size:13})} ${t('tasks.schedule')}</button>
            </div>`).join(''):`<div class="empty" style="padding:24px 12px;font-size:13px">${t('tasks.allScheduled')}</div>`}
          </div>
        </div>
      </div>`;

    const reRender=()=>{ this.render(document.getElementById('viewHost')); App.injectIcons(document.getElementById('viewHost')); };
    host.querySelector('#calPrev').addEventListener('click',()=>{ this.calDate=D.key(D.addDays(selDate,-7)); reRender(); });
    host.querySelector('#calNext').addEventListener('click',()=>{ this.calDate=D.key(D.addDays(selDate,7)); reRender(); });
    host.querySelector('#calToday').addEventListener('click',()=>{ this.calDate=D.today(); reRender(); });
    host.querySelectorAll('[data-day]').forEach(b=>b.addEventListener('click',()=>{ this.calDate=b.dataset.day; reRender(); }));
    host.querySelectorAll('.cal-block').forEach(b=>b.addEventListener('click',()=>{ const tk=Store.task(b.dataset.id); if(tk) this.openEditor(tk.id); }));
    host.querySelectorAll('[data-place]').forEach(b=>b.addEventListener('click',()=>{
      const tk=Store.task(b.dataset.place); if(!tk) return;
      if(tk.kind==='regular' && !tk.date) tk.date = sel;
      this.scheduleModal(tk);
    }));
  }
};
