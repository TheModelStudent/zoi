/* ===========================================================
   Zoi — Habits view
   =========================================================== */
const HABIT_COLORS = ['#8fd4ff','#4d7cff','#ff4655','#57d9a3','#ffb45c','#6ee2f2','#ff7849','#c9d4e0','#3f8fd6','#2eb87e'];

const Habits = {
  filterCat: 'all',

  render(host, search=''){
    const habits = Store.habits();
    const cats = ['all', ...new Set(habits.map(h=>h.category).filter(Boolean))];
    const q = (search||'').toLowerCase();
    let list = habits;
    if (q) list = list.filter(h => h.name.toLowerCase().includes(q) || (h.category||'').toLowerCase().includes(q));
    if (this.filterCat !== 'all') list = list.filter(h => h.category === this.filterCat);
    const doneToday = habits.filter(h=>HabitLogic.isComplete(h, D.today())).length;

    host.innerHTML = `
      <div class="section-head">
        <div>
          <h2>${t('hab.title')}</h2>
          <div class="sub">${t('hab.sub',{a:habits.length,b:doneToday})}</div>
        </div>
        <button class="btn primary" id="addHabit">${Icon.svg('plus',{size:16})} ${t('common.newHabit')}</button>
      </div>
      ${cats.length>1 ? `<div class="btn-row" style="margin-bottom:18px">${cats.map(c=>`<span class="chip ${this.filterCat===c?'active':''}" data-cat="${escapeHtml(c)}">${c==='all'?t('hab.allHabits'):escapeHtml(c)}</span>`).join('')}</div>`:''}
      <div class="habits-grid" id="habitsGrid"></div>`;

    const grid = host.querySelector('#habitsGrid');
    if (!list.length){
      grid.outerHTML = `<div class="empty"><div class="big">${Icon.svg('sprout',{size:48,sw:1.5})}</div><h3>${t('hab.empty.title')}</h3><p>${q?'…':t('hab.empty.sub')}</p>${q?'':`<button class="btn primary" id="addHabit2" style="margin-top:16px">${Icon.svg('plus',{size:16})} ${t('hab.create')}</button>`}</div>`;
    } else {
      list.forEach(h => grid.appendChild(this.card(h)));
    }

    host.querySelectorAll('#addHabit,#addHabit2').forEach(b=>b && b.addEventListener('click',()=>this.openEditor()));
    host.querySelectorAll('[data-cat]').forEach(c=>c.addEventListener('click',()=>{ this.filterCat=c.dataset.cat; this.render(host, search); App.injectIcons(host); }));
  },

  card(h){
    const el = document.createElement('div');
    el.className = 'card habit-card fade-in';
    const streak = HabitLogic.currentStreak(h);
    const rate = HabitLogic.completionRate(h, 30);
    const week = D.weekDates(new Date(), Store.data.settings.weekStart);
    const todayKey = D.today();

    const strip = week.map(d=>{
      const key = D.key(d);
      const scheduled = HabitLogic.scheduledOn(h, d);
      const complete = HabitLogic.isComplete(h, key);
      const future = d > new Date(new Date().setHours(23,59,59,999));
      const cls = ['dot'];
      if (complete) cls.push('done');
      if (key===todayKey) cls.push('today');
      if (!scheduled || future) cls.push('off');
      const bg = complete ? `style="background:${h.color};border-color:transparent"` : '';
      return `<div class="day-cell">
        <div class="dow">${DOW_LABELS[d.getDay()]}</div>
        <div class="${cls.join(' ')}" data-day="${key}" ${bg}>${complete?Icon.svg('check',{size:14,sw:3}):''}</div>
      </div>`;
    }).join('');

    el.innerHTML = `
      <div class="accent-bar" style="background:${h.color}"></div>
      <div class="h-head">
        <div class="h-ico" style="background:${h.color}1f;color:${h.color}">${Icon.svg(iconName(h),{size:23})}</div>
        <div style="min-width:0">
          <div class="h-title">${escapeHtml(h.name)}</div>
          <div class="h-meta">
            <span class="type-badge ${h.type}">${h.type==='quit'?'Avoid':'Build'}</span>
            <span>${HabitLogic.frequencyLabel(h)}</span>
            ${h.category?`<span class="tag">${escapeHtml(h.category)}</span>`:''}
            ${h.subtasks&&h.subtasks.length?`<span class="tag" style="display:inline-flex;align-items:center;gap:4px">${Icon.svg('listChecks',{size:11})} ${h.subtasks.length}</span>`:''}
            ${(h.tags||[]).slice(0,3).map(tg=>`<span class="t-tag">#${escapeHtml(tg)}</span>`).join('')}
          </div>
        </div>
      </div>
      <div class="week-strip">${strip}</div>
      <div class="habit-foot">
        <span class="stat-inline">${Icon.svg('flame',{size:14})}<b>${streak}</b> ${t('hab.streak')}</span>
        <div class="mini-prog"><i style="width:${Math.round(rate*100)}%;background:${h.color}"></i></div>
        <span><b>${Math.round(rate*100)}%</b></span>
      </div>`;

    el.querySelectorAll('[data-day]').forEach(dot=>{
      dot.addEventListener('click', e=>{
        e.stopPropagation();
        const key = dot.dataset.day;
        const d = D.parse(key);
        if (d > new Date(new Date().setHours(23,59,59,999))) { toast('Can’t log future days','warn'); return; }
        if (!HabitLogic.scheduledOn(h, d)){ toast('Not scheduled this day','warn'); return; }
        Habits.toggle(h.id, key);
        App.refresh();
      });
    });
    el.addEventListener('click', ()=> this.detail(h.id));
    return el;
  },

  toggle(habitId, dateKey){
    const h = Store.habit(habitId);
    const wasComplete = HabitLogic.isComplete(h, dateKey);
    const e = Store.log(habitId, dateKey) || {};
    if (h.subtasks && h.subtasks.length){
      // toggle the whole checklist on/off for the day
      if (wasComplete){ e.sub = {}; delete e.done; }
      else { e.sub = {}; h.subtasks.forEach(s=>e.sub[s.id]=true); e.done = true; }
    } else if (h.goalType === 'count'){
      e.count = wasComplete ? 0 : (h.targetCount||1);
    } else {
      e.done = !e.done;
    }
    Store.setLog(habitId, dateKey, (e.done || e.count || (e.sub && Object.keys(e.sub).length)) ? e : null);
    const nowComplete = HabitLogic.isComplete(h, dateKey);
    if (nowComplete && !wasComplete){
      if (dateKey === D.today()){ confettiBurst(); }
      const st = HabitLogic.currentStreak(h);
      toast(`${h.name} done${st>1?` · ${st}-day streak`:''}`, 'success', iconName(h));
    }
  },

  incCount(habitId, dateKey, delta){
    const h = Store.habit(habitId);
    const e = Store.log(habitId, dateKey) || {count:0};
    const wasComplete = HabitLogic.isComplete(h, dateKey);
    e.count = Math.max(0, (e.count||0) + delta);
    Store.setLog(habitId, dateKey, e.count ? e : null);
    const nowComplete = HabitLogic.isComplete(h, dateKey);
    if (nowComplete && !wasComplete){
      if (dateKey===D.today()) confettiBurst();
      toast(`${h.name} complete`, 'success', iconName(h));
    }
  },

  /* ---------------- Detail view ---------------- */
  detail(id){
    const h = Store.habit(id);
    if (!h) return;
    const host = document.getElementById('viewHost');
    const streak = HabitLogic.currentStreak(h);
    const longest = HabitLogic.longestStreak(h);
    const rate30 = HabitLogic.completionRate(h, 30);
    const logs = Store.data.logs[id] || {};
    const total = Object.keys(logs).filter(k=>HabitLogic.isComplete(h,k)).length;

    const barData = [];
    for (let w=7; w>=0; w--){
      const start = D.startOfWeek(D.addDays(new Date(), -7*w), Store.data.settings.weekStart);
      let sched=0, done=0;
      for (let i=0;i<7;i++){ const d=D.addDays(start,i); if(d>new Date())continue; if(HabitLogic.scheduledOn(h,d)){sched++; if(HabitLogic.isComplete(h,D.key(d)))done++;} }
      barData.push({ label: D.shortDate(start), value: sched?Math.round(done/sched*100):0 });
    }
    const rgb = this.hexToRgb(h.color);
    const todayK = D.today();
    const eToday = Store.log(id, todayK) || {};
    const checklistCard = (h.subtasks && h.subtasks.length) ? `
      <div class="card span-12 habit-checklist">
        <h4 class="card-title">${Icon.svg('listChecks',{size:14})} ${t('hab.checklist')} — ${t('common.today')}</h4>
        <div class="sub-prog" style="margin-bottom:12px"><i style="width:${Math.round(HabitLogic.progress(h,todayK)*100)}%;background:${h.color}"></i></div>
        <div class="sub-list" id="habChecklist">
          ${h.subtasks.map(s=>{ const on=eToday.sub&&eToday.sub[s.id]; return `<button class="sub-item ${on?'done':''}" data-sub="${s.id}"><span class="sub-box" ${on?`style="background:${h.color};border-color:transparent"`:''}>${on?Icon.svg('check',{size:11,sw:3}):''}</span><span class="sub-txt">${escapeHtml(s.title)}</span></button>`; }).join('')}
        </div>
      </div>` : '';

    host.innerHTML = `
      <button class="btn ghost sm" id="backBtn" style="margin-bottom:18px">${Icon.svg('chevronLeft',{size:15})} Habits</button>
      <div class="detail-head">
        <div class="h-ico" style="background:${h.color}1f;color:${h.color}">${Icon.svg(iconName(h),{size:30})}</div>
        <div style="flex:1">
          <h2 style="margin:0;font-size:26px">${escapeHtml(h.name)}</h2>
          <div class="h-meta" style="margin-top:7px">
            <span class="type-badge ${h.type}">${h.type==='quit'?'Avoid':'Build'}</span>
            <span>${HabitLogic.frequencyLabel(h)}</span>
            ${h.goalType==='count'?`<span class="tag">${h.targetCount} ${escapeHtml(h.unit||'')}/day</span>`:''}
            ${h.category?`<span class="tag">${escapeHtml(h.category)}</span>`:''}
            ${h.reminderTime?`<span class="tag" style="display:inline-flex;align-items:center;gap:4px">${Icon.svg('clock',{size:12})} ${h.reminderTime}</span>`:''}
          </div>
        </div>
        <div class="btn-row">
          <button class="btn sm" id="editBtn">${Icon.svg('pencil',{size:14})} Edit</button>
          <button class="btn sm danger" id="delBtn">${Icon.svg('trash',{size:14})}</button>
        </div>
      </div>

      <div class="detail-stats">
        <div class="card stat"><span class="num">${Icon.svg('flame',{size:22,style:'color:#fb923c'})} ${streak}</span><span class="lbl">Current streak</span></div>
        <div class="card stat"><span class="num">${Icon.svg('trophy',{size:22})} ${longest}</span><span class="lbl">Longest streak</span></div>
        <div class="card stat"><span class="num">${Math.round(rate30*100)}%</span><span class="lbl">30-day rate</span></div>
        <div class="card stat"><span class="num">${total}</span><span class="lbl">Total completions</span></div>
      </div>

      <div class="dash-grid">
        ${checklistCard}
        <div class="card span-12">
          <h4 class="card-title">${Icon.svg('grid',{size:14})} Activity — last 18 weeks</h4>
          <div id="heat"></div>
          <div class="heat-legend">Less
            <span class="sq" style="background:var(--surface-3)"></span>
            <span class="sq" style="background:rgba(${rgb},.45)"></span>
            <span class="sq" style="background:rgba(${rgb},.7)"></span>
            <span class="sq" style="background:rgba(${rgb},1)"></span>
          More</div>
        </div>
        <div class="card span-7">
          <h4 class="card-title">Weekly completion</h4>
          ${Charts.bars(barData, {height:190, max:100, fmt:v=>v+'%'})}
        </div>
        <div class="card span-5">
          <h4 class="card-title">This month</h4>
          <div class="ring-wrap">
            ${Charts.ring(rate30,{size:130})}
            <div class="meta">
              <span class="big">${total}</span><span class="small">completions all-time</span>
              <span class="small" style="margin-top:8px;display:inline-flex;align-items:center;gap:5px">${Icon.svg('trophy',{size:13})} Best ${longest} days</span>
            </div>
          </div>
        </div>
      </div>`;

    host.querySelector('#heat').innerHTML = Charts.heatmap((key, date)=>{
      if (!HabitLogic.scheduledOn(h, date)) return -1;
      return HabitLogic.isComplete(h, key) ? 1 : 0;
    }, {weeks:18, weekStart:Store.data.settings.weekStart, color:rgb});

    App.injectIcons(host);
    const cl = host.querySelector('#habChecklist');
    if (cl) cl.querySelectorAll('[data-sub]').forEach(b=>b.addEventListener('click',()=>{
      const was = HabitLogic.isComplete(h, todayK);
      HabitLogic.toggleSub(h, todayK, b.dataset.sub);
      const now = HabitLogic.isComplete(h, todayK);
      if (now && !was){ confettiBurst(); toast(`${h.name} complete`,'success',iconName(h)); }
      this.detail(id); App.updateGlobalStreak();
    }));
    host.querySelector('#backBtn').addEventListener('click',()=>App.go('habits'));
    host.querySelector('#editBtn').addEventListener('click',()=>this.openEditor(id));
    host.querySelector('#delBtn').addEventListener('click',()=>{ this.confirmDelete(h, ()=>App.go('habits')); });
  },

  confirmDelete(h, after){
    openModal(`<div class="modal"><div class="modal-head"><h3>Delete habit?</h3><button class="x-btn" data-close>${Icon.svg('x',{size:16})}</button></div>
      <div class="modal-body"><p style="margin:0;color:var(--muted)">“${escapeHtml(h.name)}” and all its history will be permanently removed.</p></div>
      <div class="modal-foot"><button class="btn ghost" data-close>Cancel</button><button class="btn danger" id="confDel">Delete</button></div></div>`);
    document.getElementById('confDel').addEventListener('click',()=>{ Store.removeHabit(h.id); closeModal(); toast('Habit deleted'); after && after(); });
  },

  /* ---------------- Editor modal ---------------- */
  openEditor(id){
    const h = id ? Store.habit(id) : null;
    const state = h ? structuredClone(h) : {
      id:null, name:'', icon:'target', color:HABIT_COLORS[0], type:'build', category:'',
      goalType:'check', targetCount:1, unit:'times',
      frequency:{type:'daily', days:[1,2,3,4,5], timesPerWeek:3}, reminderTime:'', tags:[], subtasks:[]
    };
    if (!Array.isArray(state.tags)) state.tags = [];
    if (!Array.isArray(state.subtasks)) state.subtasks = [];
    if (!Icon.has(state.icon)) state.icon = 'target';

    openModal(`<div class="modal"><div class="modal-head"><h3>${h?'Edit habit':'New habit'}</h3><button class="x-btn" data-close>${Icon.svg('x',{size:16})}</button></div>
      <div class="modal-body">
        <label class="field"><span>Name</span><input class="input" id="hName" placeholder="e.g. Drink water" value="${escapeHtml(state.name)}"/></label>

        <label class="field"><span>Icon</span></label>
        <div class="icon-pick" id="iconPick" style="margin-bottom:16px">${HABIT_ICON_SET.map(n=>`<button data-i="${n}" class="${n===state.icon?'sel':''}">${Icon.svg(n,{size:20})}</button>`).join('')}</div>

        <label class="field"><span>Color</span></label>
        <div class="color-pick" id="colorPick" style="margin-bottom:18px">${HABIT_COLORS.map(c=>`<button data-c="${c}" class="${c===state.color?'sel':''}" style="background:${c}"></button>`).join('')}</div>

        <label class="field"><span>Type</span></label>
        <div class="seg" id="typeSeg" style="margin-bottom:16px">
          <button data-t="build" class="${state.type==='build'?'sel':''}">Build a habit</button>
          <button data-t="quit" class="${state.type==='quit'?'sel':''}">Quit a habit</button>
        </div>

        <label class="field"><span>Goal</span></label>
        <div class="seg" id="goalSeg" style="margin-bottom:14px">
          <button data-g="check" class="${state.goalType==='check'?'sel':''}">Simple check-off</button>
          <button data-g="count" class="${state.goalType==='count'?'sel':''}">Measurable count</button>
        </div>
        <div id="countRow" class="grid-2" style="display:${state.goalType==='count'?'grid':'none'};margin-bottom:16px">
          <label class="field" style="margin:0"><span>Target / day</span><input class="input" id="hTarget" type="number" min="1" value="${state.targetCount}"/></label>
          <label class="field" style="margin:0"><span>Unit</span><input class="input" id="hUnit" placeholder="glasses, pages…" value="${escapeHtml(state.unit||'')}"/></label>
        </div>

        <label class="field"><span>Frequency</span></label>
        <div class="seg" id="freqSeg" style="margin-bottom:12px">
          <button data-f="daily" class="${state.frequency.type==='daily'?'sel':''}">Daily</button>
          <button data-f="custom" class="${state.frequency.type==='custom'?'sel':''}">Days</button>
          <button data-f="weekly" class="${state.frequency.type==='weekly'?'sel':''}">X / week</button>
        </div>
        <div id="daysRow" class="day-pick" style="display:${state.frequency.type==='custom'?'flex':'none'};margin-bottom:16px">
          ${DOW_LABELS.map((d,i)=>`<button data-d="${i}" class="${(state.frequency.days||[]).includes(i)?'sel':''}">${d}</button>`).join('')}
        </div>
        <label class="field" id="weeklyRow" style="display:${state.frequency.type==='weekly'?'block':'none'}"><span>Times per week</span><input class="input" id="hTimes" type="number" min="1" max="7" value="${state.frequency.timesPerWeek||3}"/></label>

        <div class="grid-2">
          <label class="field"><span>Category (optional)</span><input class="input" id="hCat" placeholder="Health, Work…" value="${escapeHtml(state.category||'')}"/></label>
          <label class="field"><span>Reminder time (optional)</span><input class="input" id="hRemind" type="time" value="${state.reminderTime||''}"/></label>
        </div>

        <label class="field"><span>${t('hab.tags')}</span></label>
        <div class="tag-edit" id="hTagEdit" style="margin-bottom:16px">
          <div class="tag-chips" id="hTagChips"></div>
          <input class="input tag-input" id="hTagInput" placeholder="${t('hab.tagsPh')}"/>
        </div>

        <label class="field"><span>${t('hab.checklist')}</span></label>
        <div class="subedit" id="hSubEdit"></div>
        <button class="btn sm ghost" id="hAddSub" style="margin-top:8px">${Icon.svg('plus',{size:14})} ${t('hab.addStep')}</button>
        <p style="color:var(--faint);font-size:11.5px;margin:8px 0 0">${t('hab.checklistNote')}</p>
      </div>
      <div class="modal-foot">
        ${h?'<button class="btn danger" id="delInEdit" style="margin-right:auto">Delete</button>':''}
        <button class="btn ghost" data-close>Cancel</button>
        <button class="btn primary" id="saveHabit">${h?'Save changes':'Create habit'}</button>
      </div></div>`);

    const root = document.getElementById('modalRoot');
    root.querySelector('#iconPick').addEventListener('click', e=>{ const b=e.target.closest('[data-i]'); if(!b)return; state.icon=b.dataset.i; root.querySelectorAll('#iconPick button').forEach(x=>x.classList.toggle('sel',x===b)); });
    root.querySelector('#colorPick').addEventListener('click', e=>{ const b=e.target.closest('[data-c]'); if(!b)return; state.color=b.dataset.c; root.querySelectorAll('#colorPick button').forEach(x=>x.classList.toggle('sel',x===b)); });
    root.querySelector('#typeSeg').addEventListener('click', e=>{ const b=e.target.closest('[data-t]'); if(!b)return; state.type=b.dataset.t; root.querySelectorAll('#typeSeg button').forEach(x=>x.classList.toggle('sel',x===b)); });
    root.querySelector('#goalSeg').addEventListener('click', e=>{ const b=e.target.closest('[data-g]'); if(!b)return; state.goalType=b.dataset.g; root.querySelectorAll('#goalSeg button').forEach(x=>x.classList.toggle('sel',x===b)); root.querySelector('#countRow').style.display = b.dataset.g==='count'?'grid':'none'; });
    root.querySelector('#freqSeg').addEventListener('click', e=>{ const b=e.target.closest('[data-f]'); if(!b)return; state.frequency.type=b.dataset.f; root.querySelectorAll('#freqSeg button').forEach(x=>x.classList.toggle('sel',x===b)); root.querySelector('#daysRow').style.display=b.dataset.f==='custom'?'flex':'none'; root.querySelector('#weeklyRow').style.display=b.dataset.f==='weekly'?'block':'none'; });
    root.querySelector('#daysRow').addEventListener('click', e=>{ const b=e.target.closest('[data-d]'); if(!b)return; const d=+b.dataset.d; const arr=state.frequency.days||(state.frequency.days=[]); const i=arr.indexOf(d); if(i>=0)arr.splice(i,1); else arr.push(d); b.classList.toggle('sel'); });
    // tags editor
    const drawTags=()=>{ root.querySelector('#hTagChips').innerHTML = state.tags.map(tg=>`<span class="tag-chip" data-tag="${escapeHtml(tg)}">#${escapeHtml(tg)} ${Icon.svg('x',{size:11})}</span>`).join(''); root.querySelectorAll('#hTagChips [data-tag]').forEach(c=>c.addEventListener('click',()=>{ state.tags=state.tags.filter(x=>x!==c.dataset.tag); drawTags(); })); App.injectIcons(root.querySelector('#hTagChips')); };
    drawTags();
    const hTagIn=root.querySelector('#hTagInput');
    const addHTag=()=>{ const v=hTagIn.value.trim().replace(/^#/,'').toLowerCase(); if(v && !state.tags.includes(v)){ state.tags.push(v); drawTags(); } hTagIn.value=''; };
    hTagIn.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===','){ e.preventDefault(); addHTag(); } else if(e.key==='Backspace'&&!hTagIn.value&&state.tags.length){ state.tags.pop(); drawTags(); } });
    hTagIn.addEventListener('blur',addHTag);

    // checklist editor
    const drawSubs=()=>{
      root.querySelector('#hSubEdit').innerHTML = state.subtasks.map(s=>`<div class="subedit-row" data-sid="${s.id}">
        <span class="se-grip">${Icon.svg('grip',{size:14})}</span>
        <input class="input se-input" value="${escapeHtml(s.title)}" placeholder="${t('hab.stepPh')}"/>
        <button class="mini-btn se-del">${Icon.svg('trash',{size:14})}</button></div>`).join('');
      App.injectIcons(root.querySelector('#hSubEdit'));
      root.querySelectorAll('#hSubEdit .subedit-row').forEach(rw=>{
        const sid=rw.dataset.sid;
        rw.querySelector('.se-input').addEventListener('input',e=>{ const s=state.subtasks.find(x=>x.id===sid); if(s)s.title=e.target.value; });
        rw.querySelector('.se-del').addEventListener('click',()=>{ state.subtasks=state.subtasks.filter(x=>x.id!==sid); drawSubs(); });
      });
    };
    drawSubs();
    root.querySelector('#hAddSub').addEventListener('click',()=>{ state.subtasks.push({id:uid(),title:''}); drawSubs(); const ins=root.querySelectorAll('#hSubEdit .se-input'); if(ins.length) ins[ins.length-1].focus(); });

    const delBtn = root.querySelector('#delInEdit'); if(delBtn) delBtn.addEventListener('click',()=>{ closeModal(); this.confirmDelete(h, ()=>App.go('habits')); });

    root.querySelector('#saveHabit').addEventListener('click', ()=>{
      const name = root.querySelector('#hName').value.trim();
      if (!name){ toast('Give your habit a name','warn'); root.querySelector('#hName').focus(); return; }
      state.name = name;
      state.category = root.querySelector('#hCat').value.trim();
      state.reminderTime = root.querySelector('#hRemind').value;
      state.targetCount = Math.max(1, +root.querySelector('#hTarget').value || 1);
      state.unit = root.querySelector('#hUnit').value.trim() || 'times';
      state.frequency.timesPerWeek = Math.max(1, Math.min(7, +root.querySelector('#hTimes').value || 3));
      state.subtasks = state.subtasks.filter(s=>s.title.trim()).map(s=>({id:s.id,title:s.title.trim()}));
      if (state.frequency.type==='custom' && !(state.frequency.days||[]).length){ toast('Pick at least one day','warn'); return; }

      if (h){ Store.updateHabit(h.id, state); toast('Habit updated','success'); }
      else { state.id = uid(); state.createdAt = Date.now(); state.archived=false; Store.addHabit(state); toast('Habit created','success'); }
      closeModal();
      App.refresh();
    });
  },

  hexToRgb(hex){
    const m = hex.replace('#','').match(/.{2}/g);
    if (!m) return '124,92,255';
    return m.map(x=>parseInt(x,16)).join(',');
  }
};
window.Habits = Habits;
Views.habits = { render: (host, search)=>Habits.render(host, search) };
