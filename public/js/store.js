/* ===========================================================
   Zoi — data store, persistence & shared utilities
   =========================================================== */
window.Views = {};

const DEFAULTS = {
  habits: [],      // + tags:[], subtasks:[{id,title}]
  logs: {},        // habitId -> { 'YYYY-MM-DD': {done:bool, count:number, sub:{subId:true}, note:''} }
  thoughts: [],
  notes: [],
  water: {},       // 'YYYY-MM-DD' -> ml consumed
  food: {},        // 'YYYY-MM-DD' -> [ {id,name,serv,kcal,p,qty} ]
  sleep: {},       // 'YYYY-MM-DD' -> {from:'HH:MM', to:'HH:MM', hours:number, note}
  exercise: {},    // 'YYYY-MM-DD' -> [ {id,type,from,to,minutes} ]
  // tasks — see normalizeTask() for the full shape.
  //   kind:'regular'|'recurring'
  //   regular: repeatType:'once'|'count', repeatTarget:n, repeatDone:n
  //   recurring: recurrence:{type:'daily'|'weekly'|'custom', days:[], timesPerWeek}
  //   shared: icon, tags:[], subtasks:[{id,title,done}], priority via important/urgent
  tasks: [],
  taskLogs: {},    // recurring taskId -> { 'YYYY-MM-DD': true }
  settings: {
    accent: '#7c5cff', accent2: '#4ad6c8', weekStart: 1, name: 'there', notif: false,
    animations: true, ambient: true, lang: 'en', theme: 'dark',
    waterGoal: 2500, glassSize: 250, calorieGoal: 2200, proteinGoal: 100
  }
};

const Store = {
  BASE: 'zoi.data.v1',
  KEY: 'zoi.data.v1',
  data: null,
  cloud: false,        // true when synced to the backend for a signed-in account
  _pushTimer: null,
  syncState: 'local',  // 'local' | 'synced' | 'saving' | 'error'

  // namespace storage per signed-in user (null/guest => base key, keeps existing data)
  setUser(email){
    this.KEY = email ? (this.BASE + '::' + email.toLowerCase()) : this.BASE;
  },

  // normalize an in-memory data object against DEFAULTS (used by load + cloud adopt)
  _normalize(data){
    const d = data || structuredClone(DEFAULTS);
    for (const k in DEFAULTS) if (!(k in d)) d[k] = structuredClone(DEFAULTS[k]);
    d.settings = Object.assign({}, DEFAULTS.settings, d.settings);
    d.tasks = (d.tasks || []).map(normalizeTask);
    d.habits = (d.habits || []).map(normalizeHabit);
    return d;
  },

  load(){
    try {
      const raw = localStorage.getItem(this.KEY);
      this.data = raw ? JSON.parse(raw) : structuredClone(DEFAULTS);
    } catch(e){ this.data = structuredClone(DEFAULTS); }
    this.data = this._normalize(this.data);
    return this.data;
  },
  save(){
    try { localStorage.setItem(this.KEY, JSON.stringify(this.data)); }
    catch(e){ toast('Could not save (storage full?)', 'error'); }
    if (this.cloud) this._schedulePush();
  },

  // ---- cloud sync ----
  // adopt a signed-in account's data from the server (local mirror only, no echo)
  adoptCloud(user, serverData){
    this.setUser(user.email);
    this.data = this._normalize(serverData ? structuredClone(serverData) : null);
    this.cloud = true;
    this.syncState = 'synced';
    try { localStorage.setItem(this.KEY, JSON.stringify(this.data)); } catch(e){}
  },
  goLocal(){ this.cloud = false; this.syncState = 'local'; clearTimeout(this._pushTimer); },
  _schedulePush(){
    this.syncState = 'saving';
    clearTimeout(this._pushTimer);
    this._pushTimer = setTimeout(() => this._push(), 800);
  },
  async _push(){
    if (!this.cloud || !window.Api || !Api.online) return;
    try { await Api.putData(this.data); this.syncState = 'synced'; }
    catch(e){ this.syncState = 'error'; }
    if (window.App && App.updateSyncBadge) App.updateSyncBadge();
  },
  // flush pending changes immediately (e.g. before unload / on logout)
  flushNow(){ if (this.cloud){ clearTimeout(this._pushTimer); return this._push(); } },

  // ---- habits ----
  habits(includeArchived=false){
    return this.data.habits.filter(h => includeArchived || !h.archived);
  },
  habit(id){ return this.data.habits.find(h => h.id === id); },
  addHabit(h){ this.data.habits.push(h); this.save(); },
  updateHabit(id, patch){ Object.assign(this.habit(id), patch); this.save(); },
  removeHabit(id){
    this.data.habits = this.data.habits.filter(h => h.id !== id);
    delete this.data.logs[id];
    this.save();
  },

  // ---- logs ----
  log(habitId, dateKey){
    const m = this.data.logs[habitId] || (this.data.logs[habitId] = {});
    return m[dateKey];
  },
  setLog(habitId, dateKey, entry){
    const m = this.data.logs[habitId] || (this.data.logs[habitId] = {});
    if (entry == null) delete m[dateKey];
    else m[dateKey] = entry;
    this.save();
  },

  // ---- thoughts ----
  addThought(t){ this.data.thoughts.unshift(t); this.save(); },
  updateThought(id, patch){ const t = this.data.thoughts.find(x=>x.id===id); if(t){Object.assign(t,patch);this.save();} },
  removeThought(id){ this.data.thoughts = this.data.thoughts.filter(t=>t.id!==id); this.save(); },

  // ---- notes ----
  addNote(n){ this.data.notes.unshift(n); this.save(); },
  note(id){ return this.data.notes.find(n=>n.id===id); },
  updateNote(id, patch){ const n=this.note(id); if(n){Object.assign(n,patch);this.save();} },
  removeNote(id){ this.data.notes = this.data.notes.filter(n=>n.id!==id); this.save(); },

  // ---- water ----
  water(dateKey){ return this.data.water[dateKey] || 0; },
  addWater(ml, dateKey){ const k=dateKey||D.today(); this.data.water[k] = Math.max(0,(this.data.water[k]||0)+ml); this.save(); return this.data.water[k]; },

  // ---- food ----
  food(dateKey){ const k=dateKey||D.today(); return this.data.food[k] || (this.data.food[k]=[]); },
  addFood(item, dateKey){
    const list = this.food(dateKey);
    const existing = list.find(f=>f.name===item.name && f.kcal===item.kcal);
    if (existing) existing.qty += (item.qty||1);
    else list.push(Object.assign({id:uid(), qty:1}, item));
    this.save();
  },
  updateFoodQty(id, delta, dateKey){
    const list = this.food(dateKey);
    const f = list.find(x=>x.id===id); if(!f) return;
    f.qty = Math.max(0, f.qty+delta);
    if (f.qty===0) this.data.food[dateKey||D.today()] = list.filter(x=>x.id!==id);
    this.save();
  },
  removeFood(id, dateKey){ const k=dateKey||D.today(); this.data.food[k]=(this.data.food[k]||[]).filter(x=>x.id!==id); this.save(); },
  foodTotals(dateKey){
    const list = this.food(dateKey);
    return list.reduce((t,f)=>({kcal:t.kcal+f.kcal*f.qty, p:t.p+f.p*f.qty}), {kcal:0,p:0});
  },

  // ---- sleep ----
  sleep(dateKey){ return this.data.sleep[dateKey||D.today()] || null; },
  setSleep(dateKey, entry){ const k=dateKey||D.today(); if(entry==null) delete this.data.sleep[k]; else this.data.sleep[k]=entry; this.save(); },

  // ---- exercise ----
  exercise(dateKey){ const k=dateKey||D.today(); return this.data.exercise[k] || (this.data.exercise[k]=[]); },
  addExercise(item, dateKey){ this.exercise(dateKey).push(Object.assign({id:uid()}, item)); this.save(); },
  removeExercise(id, dateKey){ const k=dateKey||D.today(); this.data.exercise[k]=(this.data.exercise[k]||[]).filter(x=>x.id!==id); this.save(); },

  // ---- tasks ----
  addTask(tk){ this.data.tasks.unshift(normalizeTask(tk)); this.save(); },
  task(id){ return this.data.tasks.find(t=>t.id===id); },
  updateTask(id, patch){ const t=this.task(id); if(t){Object.assign(t,patch); this.save();} },
  removeTask(id){ this.data.tasks = this.data.tasks.filter(t=>t.id!==id); delete this.data.taskLogs[id]; this.save(); },

  // recurring-task per-day completion log
  taskLog(id){ return this.data.taskLogs[id] || (this.data.taskLogs[id] = {}); },
  taskDoneOn(id, dateKey){ return !!(this.data.taskLogs[id] && this.data.taskLogs[id][dateKey]); },
  setTaskDone(id, dateKey, done){
    const m = this.taskLog(id);
    if (done) m[dateKey] = true; else delete m[dateKey];
    this.save();
  }
};

/* ---------------- Record normalizers (forward-compatible migration) ---------------- */
function normalizeTask(t){
  t = t || {};
  const kind = t.kind === 'recurring' ? 'recurring' : 'regular';
  const out = Object.assign({
    id: t.id || uid(), title: t.title || '', notes: t.notes || '',
    icon: t.icon || 'checkSquare', tags: Array.isArray(t.tags) ? t.tags : [],
    subtasks: (Array.isArray(t.subtasks) ? t.subtasks : []).map(s => ({ id: s.id || uid(), title: s.title || '', done: !!s.done })),
    important: !!t.important, urgent: !!t.urgent,
    createdAt: t.createdAt || Date.now(), completedAt: t.completedAt || null,
    date: t.date || null, time: t.time || null, durMin: t.durMin || 30,
    kind
  }, {});
  if (kind === 'recurring'){
    out.recurrence = t.recurrence || { type:'daily', days:[1,2,3,4,5], timesPerWeek:3 };
    out.done = false; // recurring tasks are never globally "done"
  } else {
    out.repeatType = t.repeatType === 'count' ? 'count' : 'once';
    out.repeatTarget = Math.max(1, t.repeatTarget || 1);
    out.repeatDone = Math.max(0, t.repeatDone || 0);
    out.done = !!t.done;
  }
  return out;
}
function normalizeHabit(h){
  if (!h) return h;
  if (!Array.isArray(h.tags)) h.tags = [];
  if (!Array.isArray(h.subtasks)) h.subtasks = [];
  else h.subtasks = h.subtasks.map(s => ({ id: s.id || uid(), title: s.title || '' }));
  return h;
}
window.normalizeTask = normalizeTask;

// minutes between two HH:MM times (handles crossing midnight)
function minutesBetween(from, to){
  if(!from||!to) return 0;
  const [fh,fm]=from.split(':').map(Number), [th,tm]=to.split(':').map(Number);
  let mins = (th*60+tm) - (fh*60+fm);
  if (mins < 0) mins += 24*60;
  return mins;
}
window.minutesBetween = minutesBetween;
// task priority rank: urgent+important highest
function taskRank(t){ return (t.urgent?2:0) + (t.important?1:0); }
window.taskRank = taskRank;
const PRIORITY_META = [
  { rank:0, key:'normal',    label:'Normal',    cls:'',       important:false, urgent:false },
  { rank:1, key:'important', label:'Important', cls:'p-imp',  important:true,  urgent:false },
  { rank:2, key:'urgent',    label:'Urgent',    cls:'p-urg',  important:false, urgent:true  },
  { rank:3, key:'critical',  label:'Critical',  cls:'p-crit', important:true,  urgent:true  }
];
window.PRIORITY_META = PRIORITY_META;
const priorityOf = (t)=> PRIORITY_META[taskRank(t)];
window.priorityOf = priorityOf;
window.Store = Store;

/* ---------------- ID + date utilities ---------------- */
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,7);
window.uid = uid;

const D = {
  key(date){
    const d = date ? new Date(date) : new Date();
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  },
  today(){ return D.key(); },
  parse(key){ const [y,m,dd]=key.split('-').map(Number); return new Date(y,m-1,dd); },
  addDays(date, n){ const d = new Date(date); d.setDate(d.getDate()+n); return d; },
  dow(date){ return new Date(date).getDay(); }, // 0=Sun
  startOfWeek(date, weekStart=1){
    const d = new Date(date); d.setHours(0,0,0,0);
    const diff = (d.getDay() - weekStart + 7) % 7;
    d.setDate(d.getDate()-diff); return d;
  },
  weekDates(date, weekStart=1){
    const s = D.startOfWeek(date, weekStart);
    return Array.from({length:7}, (_,i)=>D.addDays(s,i));
  },
  niceDate(date){
    return new Date(date).toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'});
  },
  shortDate(date){
    return new Date(date).toLocaleDateString(undefined,{month:'short',day:'numeric'});
  },
  relTime(ts){
    const diff = Date.now() - ts; const s = Math.floor(diff/1000);
    if (s < 60) return 'just now';
    const m = Math.floor(s/60); if (m < 60) return m+'m ago';
    const h = Math.floor(m/60); if (h < 24) return h+'h ago';
    const dd = Math.floor(h/24); if (dd < 7) return dd+'d ago';
    return D.shortDate(ts);
  },
  relFuture(ts){
    const diff = ts - Date.now();
    if (diff <= 0) return 'now';
    const m = Math.round(diff/60000); if (m < 60) return 'in '+m+'m';
    const h = Math.round(m/60); if (h < 24) return 'in '+h+'h';
    const d = Math.round(h/24); return 'in '+d+'d';
  }
};
window.D = D;

const DOW_LABELS = ['Su','Mo','Tu','We','Th','Fr','Sa'];
window.DOW_LABELS = DOW_LABELS;

/* ---------------- Habit logic helpers ---------------- */
const HabitLogic = {
  // is the habit scheduled on this date?
  scheduledOn(habit, date){
    const f = habit.frequency || {type:'daily'};
    if (f.type === 'daily') return true;
    if (f.type === 'custom') return (f.days||[]).includes(D.dow(date));
    if (f.type === 'weekly') return true; // any day counts toward weekly target
    return true;
  },
  // is it complete for that day?
  isComplete(habit, dateKey){
    const e = Store.log(habit.id, dateKey);
    // a habit with a checklist is complete once every step is checked that day
    if (habit.subtasks && habit.subtasks.length){
      if (!e || !e.sub) return false;
      return habit.subtasks.every(s => e.sub[s.id]);
    }
    if (!e) return false;
    if (habit.goalType === 'count') return (e.count||0) >= (habit.targetCount||1);
    return !!e.done;
  },
  progress(habit, dateKey){
    const e = Store.log(habit.id, dateKey);
    if (habit.subtasks && habit.subtasks.length){
      const done = e && e.sub ? habit.subtasks.filter(s=>e.sub[s.id]).length : 0;
      return habit.subtasks.length ? done/habit.subtasks.length : 0;
    }
    if (habit.goalType === 'count'){
      const c = e ? (e.count||0) : 0;
      return Math.min(1, c / (habit.targetCount||1));
    }
    return (e && e.done) ? 1 : 0;
  },
  // toggle one checklist step for a given day
  toggleSub(habit, dateKey, subId){
    const e = Store.log(habit.id, dateKey) || {};
    e.sub = e.sub || {};
    if (e.sub[subId]) delete e.sub[subId]; else e.sub[subId] = true;
    const any = Object.keys(e.sub).length>0 || e.done || e.count;
    Store.setLog(habit.id, dateKey, any ? e : null);
  },
  // current streak counting only scheduled days
  currentStreak(habit){
    let streak = 0;
    let d = new Date(); d.setHours(0,0,0,0);
    // allow today to be incomplete without breaking streak (grace for "not done yet")
    let first = true;
    for (let i=0; i<730; i++){
      const dateKey = D.key(d);
      if (HabitLogic.scheduledOn(habit, d)){
        if (HabitLogic.isComplete(habit, dateKey)) streak++;
        else if (first){ /* today not done yet — don't break */ }
        else break;
      }
      first = false;
      d = D.addDays(d, -1);
    }
    return streak;
  },
  longestStreak(habit){
    const m = Store.data.logs[habit.id] || {};
    // gather completed dates
    let best = 0, run = 0;
    // walk last 2 years day by day
    let d = D.addDays(new Date(), -730); d.setHours(0,0,0,0);
    const end = new Date(); end.setHours(0,0,0,0);
    while (d <= end){
      if (HabitLogic.scheduledOn(habit, d)){
        if (HabitLogic.isComplete(habit, D.key(d))){ run++; best = Math.max(best, run); }
        else run = 0;
      }
      d = D.addDays(d, 1);
    }
    return best;
  },
  // completion rate over last N scheduled days
  completionRate(habit, days=30){
    let scheduled = 0, done = 0;
    let d = new Date(); d.setHours(0,0,0,0);
    for (let i=0;i<days;i++){
      if (HabitLogic.scheduledOn(habit, d)){
        scheduled++;
        if (HabitLogic.isComplete(habit, D.key(d))) done++;
      }
      d = D.addDays(d,-1);
    }
    return scheduled ? done/scheduled : 0;
  },
  frequencyLabel(habit){
    const f = habit.frequency || {type:'daily'};
    if (f.type==='daily') return 'Every day';
    if (f.type==='weekly') return `${f.timesPerWeek||3}× per week`;
    if (f.type==='custom'){
      const days=(f.days||[]).slice().sort();
      if (days.length===7) return 'Every day';
      return days.map(d=>DOW_LABELS[d]).join(' ');
    }
    return '';
  }
};
window.HabitLogic = HabitLogic;

/* ---------------- Task logic helpers ---------------- */
const TaskLogic = {
  // is a recurring task scheduled to occur on this date?
  scheduledOn(task, date){
    if (task.kind !== 'recurring') return task.date ? task.date === D.key(date) : false;
    const f = task.recurrence || { type:'daily' };
    if (f.type === 'custom') return (f.days||[]).includes(D.dow(date));
    return true; // daily & weekly count every day
  },
  // completion for the given day (recurring) or overall (regular)
  isDone(task, dateKey){
    if (task.kind === 'recurring') return Store.taskDoneOn(task.id, dateKey || D.today());
    return !!task.done;
  },
  // subtask checklist progress 0..1
  subProgress(task){
    if (!task.subtasks || !task.subtasks.length) return null;
    const done = task.subtasks.filter(s=>s.done).length;
    return { done, total: task.subtasks.length, pct: done/task.subtasks.length };
  },
  // does the task still need attention today?
  activeToday(task){
    const today = D.today();
    if (task.kind === 'recurring') return TaskLogic.scheduledOn(task, new Date()) && !Store.taskDoneOn(task.id, today);
    if (task.done) return false;
    return task.date ? task.date === today : true;
  },
  // current streak of a recurring task (scheduled days only)
  streak(task){
    if (task.kind !== 'recurring') return 0;
    let streak = 0, first = true;
    let d = new Date(); d.setHours(0,0,0,0);
    for (let i=0;i<730;i++){
      const key = D.key(d);
      if (TaskLogic.scheduledOn(task, d)){
        if (Store.taskDoneOn(task.id, key)) streak++;
        else if (first){ /* today pending — don't break */ }
        else break;
      }
      first = false;
      d = D.addDays(d, -1);
    }
    return streak;
  },
  recurrenceLabel(task){
    const f = task.recurrence || { type:'daily' };
    if (f.type === 'daily') return 'Every day';
    if (f.type === 'weekly') return `${f.timesPerWeek||3}× per week`;
    if (f.type === 'custom'){
      const days = (f.days||[]).slice().sort();
      if (days.length === 7) return 'Every day';
      if (!days.length) return 'No days set';
      return days.map(d=>DOW_LABELS[d]).join(' ');
    }
    return '';
  }
};
window.TaskLogic = TaskLogic;

/* ---------------- UI utilities: modal, toast, confetti ---------------- */
function openModal(html){
  const root = document.getElementById('modalRoot');
  root.innerHTML = `<div class="modal-backdrop" data-close></div>${html}`;
  root.classList.add('open');
  root.setAttribute('aria-hidden','false');
  root.querySelectorAll('[data-close]').forEach(el=>el.addEventListener('click', closeModal));
  document.addEventListener('keydown', escClose);
  const focusable = root.querySelector('input,textarea,button.primary');
  if (focusable) setTimeout(()=>focusable.focus(), 60);
}
function closeModal(){
  const root = document.getElementById('modalRoot');
  root.classList.remove('open');
  root.setAttribute('aria-hidden','true');
  root.innerHTML='';
  document.removeEventListener('keydown', escClose);
}
function escClose(e){ if(e.key==='Escape') closeModal(); }
window.openModal = openModal; window.closeModal = closeModal;

function toast(msg, type='', iconName){
  const root = document.getElementById('toastRoot');
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  const name = iconName || (type==='success'?'check':type==='warn'?'alert':type==='error'?'x':'info');
  const ic = (window.Icon && Icon.has(name)) ? Icon.svg(name,{size:17}) : '';
  el.innerHTML = `${ic}<span>${msg}</span>`;
  root.appendChild(el);
  setTimeout(()=>{ el.style.transition='.3s'; el.style.opacity='0'; el.style.transform='translateX(40px)'; setTimeout(()=>el.remove(),320); }, 3200);
}
window.toast = toast;

function confettiBurst(){
  const cv = document.getElementById('confetti');
  cv.style.display='block';
  cv.width = innerWidth; cv.height = innerHeight;
  const ctx = cv.getContext('2d');
  const colors = ['#7c5cff','#4ad6c8','#34d399','#fbbf24','#f87171','#60a5fa'];
  const parts = Array.from({length:120}, ()=>({
    x: innerWidth/2 + (Math.random()-.5)*200,
    y: innerHeight/3,
    vx: (Math.random()-.5)*12,
    vy: Math.random()*-12-4,
    g: .4+Math.random()*.3,
    s: 5+Math.random()*7,
    c: colors[Math.floor(Math.random()*colors.length)],
    rot: Math.random()*6, vr:(Math.random()-.5)*.4, life: 0
  }));
  let frame=0;
  (function tick(){
    ctx.clearRect(0,0,cv.width,cv.height);
    let alive=false;
    parts.forEach(p=>{
      p.vy += p.g; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life++;
      if (p.y < cv.height+20) alive=true;
      ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot);
      ctx.fillStyle=p.c; ctx.globalAlpha = Math.max(0, 1 - p.life/90);
      ctx.fillRect(-p.s/2,-p.s/2,p.s,p.s*.6); ctx.restore();
    });
    frame++;
    if (alive && frame<120) requestAnimationFrame(tick);
    else { ctx.clearRect(0,0,cv.width,cv.height); cv.style.display='none'; }
  })();
}
window.confettiBurst = confettiBurst;

function escapeHtml(s){
  return String(s==null?'':s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
window.escapeHtml = escapeHtml;
