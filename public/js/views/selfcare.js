/* ===========================================================
   Zoi — Self-care (Water · Food · Sleep · Exercise)
   =========================================================== */
const EX_TYPES = [
  {id:'Jog', icon:'run'}, {id:'Walk', icon:'run'}, {id:'Workout', icon:'dumbbell'},
  {id:'Gym', icon:'dumbbell'}, {id:'Yoga', icon:'waves'}, {id:'Cycling', icon:'bike'},
  {id:'Swim', icon:'droplet'}, {id:'Sports', icon:'activity'}
];
const exIcon = (type)=>{ const e=EX_TYPES.find(x=>x.id===type); return e?e.icon:'activity'; };
const sleepQuality = (h)=> h>=7&&h<=9 ? {k:'good',c:'#34d399'} : h<6 ? {k:'short',c:'#f87171'} : h>9 ? {k:'long',c:'#fbbf24'} : {k:'ok',c:'#60a5fa'};

Views.selfcare = {
  tab:'water', foodRegion:'all', foodQuery:'', exType:'Jog',

  render(host, search=''){
    if (search){ this.tab='food'; this.foodQuery=search; }
    const subs={water:t('water.sub'),food:t('food.sub'),sleep:t('sleep.sub'),exercise:t('ex.sub')};
    host.innerHTML = `
      <div class="section-head">
        <div><h2>${t('nav.selfcare')}</h2><div class="sub">${subs[this.tab]}</div></div>
        <div class="seg sc-tabs">
          <button data-tab="water" class="${this.tab==='water'?'sel':''}">${Icon.svg('droplet',{size:15})} ${t('nut.water')}</button>
          <button data-tab="food" class="${this.tab==='food'?'sel':''}">${Icon.svg('apple',{size:15})} ${t('nut.food')}</button>
          <button data-tab="sleep" class="${this.tab==='sleep'?'sel':''}">${Icon.svg('moon',{size:15})} ${t('sleep.tab')}</button>
          <button data-tab="exercise" class="${this.tab==='exercise'?'sel':''}">${Icon.svg('dumbbell',{size:15})} ${t('ex.tab')}</button>
        </div>
      </div>
      <div id="scBody"></div>`;
    host.querySelectorAll('.sc-tabs [data-tab]').forEach(b=>b.addEventListener('click',()=>{ this.tab=b.dataset.tab; this.render(host); App.injectIcons(host); }));
    const body=host.querySelector('#scBody');
    if(this.tab==='water') this.renderWater(body);
    else if(this.tab==='food') this.renderFood(body);
    else if(this.tab==='sleep') this.renderSleep(body);
    else this.renderExercise(body);
  },

  /* ---------------- WATER ---------------- */
  renderWater(host){
    const s=Store.data.settings, goal=s.waterGoal||2500, ml=Store.water(D.today());
    const pct=Math.min(1,ml/goal), remaining=Math.max(0,goal-ml), glass=s.glassSize||250;
    const bars=[]; for(let i=6;i>=0;i--){const d=D.addDays(new Date(),-i);bars.push({label:DOW_LABELS[d.getDay()],value:Store.water(D.key(d))});}
    const maxBar=Math.max(goal,...bars.map(b=>b.value));
    host.innerHTML=`<div class="dash-grid">
      <div class="card span-5" style="display:flex;flex-direction:column;align-items:center;gap:18px">
        <div class="glass ${pct>=1?'full':''}">
          <div class="water" style="height:${(pct*100).toFixed(1)}%">
            <svg class="wave" viewBox="0 0 480 20" preserveAspectRatio="none"><path d="M0 9 Q 30 1 60 9 T 120 9 T 180 9 T 240 9 T 300 9 T 360 9 T 420 9 T 480 9 V20 H0 Z"/></svg>
            <svg class="wave wave2" viewBox="0 0 480 20" preserveAspectRatio="none"><path d="M0 10 Q 30 18 60 10 T 120 10 T 180 10 T 240 10 T 300 10 T 360 10 T 420 10 T 480 10 V20 H0 Z"/></svg>
            <span class="bubble b1"></span><span class="bubble b2"></span><span class="bubble b3"></span><span class="bubble b4"></span>
          </div>
          <div class="glass-pct"><span class="gp-num">${Math.round(pct*100)}%</span><span class="gp-ml">${ml} / ${goal} ml</span></div>
        </div>
        <div class="water-status">${pct>=1?('✓ '+t('water.reached')):t('water.remaining',{n:remaining})}</div>
      </div>
      <div class="card span-7">
        <h4 class="card-title">${Icon.svg('droplet',{size:14})} ${t('water.intake')}</h4>
        <div class="water-actions">
          <button class="water-btn" data-add="${glass}">${Icon.svg('plus',{size:16})}<span>${t('water.glass')}</span><small>${glass} ml</small></button>
          <button class="water-btn" data-add="500">${Icon.svg('plus',{size:16})}<span>${t('water.bottle')}</span><small>500 ml</small></button>
          <button class="water-btn" data-add="100">${Icon.svg('plus',{size:16})}<span>+100</span><small>100 ml</small></button>
          <button class="water-btn custom" id="waterCustom">${Icon.svg('pencil',{size:16})}<span>${t('water.custom')}</span><small>ml</small></button>
        </div>
        <div class="btn-row" style="margin-top:16px"><button class="btn ghost sm" data-add="-${glass}">${Icon.svg('minus',{size:14})} ${t('water.undo')}</button></div>
        <div style="margin-top:22px"><h4 class="card-title">${t('water.last7')}</h4>${Charts.bars(bars,{height:170,max:maxBar,fmt:v=>v+' ml'})}</div>
      </div></div>`;
    const refresh=()=>{ this.renderWater(host); App.injectIcons(host); };
    host.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',()=>{ const before=Store.water(D.today()); Store.addWater(+b.dataset.add); if(Store.water(D.today())>=goal&&before<goal){confettiBurst();toast(t('water.reached'),'success','droplet');} refresh(); }));
    host.querySelector('#waterCustom').addEventListener('click',()=>{ const v=prompt(t('water.custom')+' (ml):','300'); const n=parseInt(v,10); if(!isNaN(n)&&n>0){Store.addWater(n);refresh();} });
  },

  /* ---------------- FOOD ---------------- */
  renderFood(host){
    const s=Store.data.settings, totals=Store.foodTotals(D.today()), calGoal=s.calorieGoal||2200, pGoal=s.proteinGoal||100;
    const list=Store.food(D.today());
    const filt=()=>{ let r=FOOD_DB.filter(f=>this.foodRegion==='all'||f.region===(this.foodRegion==='indian'?'in':'de')); const qq=(this.foodQuery||'').toLowerCase().trim(); if(qq)r=r.filter(f=>f.name.toLowerCase().includes(qq)); return r.slice(0,qq?40:14); };
    const results=filt();
    const card=(f,i)=>`<button class="food-card" data-food="${i}"><div class="fc-ic">${Icon.svg(f.icon||'leaf',{size:18})}</div><div style="min-width:0;flex:1;text-align:left"><div class="fc-name">${escapeHtml(f.name)}</div><div class="fc-sub">${f.kcal} ${t('food.kcal')} · ${f.p} g · ${f.serv}</div></div><span class="fc-add">${Icon.svg('plus',{size:16})}</span></button>`;
    host.innerHTML=`<div class="dash-grid">
      <div class="card span-4"><h4 class="card-title">${Icon.svg('flame',{size:14,style:'color:#fb923c'})} ${t('food.calories')}</h4>
        <div class="ring-wrap">${Charts.ring(Math.min(1,totals.kcal/calGoal),{size:130,label:t('food.kcal')})}<div class="meta"><span class="big">${Math.round(totals.kcal)}</span><span class="small">/ ${calGoal} ${t('food.kcal')}</span><span class="small" style="margin-top:6px">${totals.kcal<=calGoal?t('food.left',{n:Math.round(calGoal-totals.kcal),unit:t('food.kcal')}):t('food.over',{n:Math.round(totals.kcal-calGoal),unit:t('food.kcal')})}</span></div></div></div>
      <div class="card span-4"><h4 class="card-title">${Icon.svg('dumbbell',{size:14})} ${t('food.protein')}</h4>
        <div class="ring-wrap">${Charts.ring(Math.min(1,totals.p/pGoal),{size:130,label:t('food.g')})}<div class="meta"><span class="big">${Math.round(totals.p)} g</span><span class="small">/ ${pGoal} g</span><span class="small" style="margin-top:6px">${totals.p<=pGoal?t('food.left',{n:Math.round(pGoal-totals.p),unit:'g'}):t('food.over',{n:Math.round(totals.p-pGoal),unit:'g'})}</span></div></div></div>
      <div class="card span-4"><h4 class="card-title">${Icon.svg('notes',{size:14})} ${t('food.today')}</h4><div id="foodLog" class="food-log"></div></div>
      <div class="card span-12">
        <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:14px">
          <div class="search-wrap" style="flex:1;min-width:220px;display:flex"><span class="search-ico">${Icon.svg('search',{size:16})}</span><input class="search" id="foodSearch" style="width:100%" placeholder="${t('food.search')}" value="${escapeHtml(this.foodQuery||'')}"/></div>
          <span class="chip ${this.foodRegion==='all'?'active':''}" data-region="all">${t('common.all')}</span>
          <span class="chip ${this.foodRegion==='indian'?'active':''}" data-region="indian">${t('food.indian')}</span>
          <span class="chip ${this.foodRegion==='german'?'active':''}" data-region="german">${t('food.german')}</span>
          <button class="btn sm" id="quickAddBtn">${Icon.svg('plus',{size:14})} ${t('food.quickAdd')}</button>
        </div>
        <div class="food-results" id="foodResults">${results.map(card).join('')}</div>
      </div></div>`;
    const logEl=host.querySelector('#foodLog');
    logEl.innerHTML = list.length? list.map(f=>`<div class="food-row"><div style="min-width:0"><div class="fr-name">${escapeHtml(f.name)}</div><div class="fr-sub">${f.kcal*f.qty} ${t('food.kcal')} · ${f.p*f.qty} g · ${f.serv}</div></div><div class="counter"><button data-dec="${f.id}">${Icon.svg('minus',{size:13})}</button><span class="val">${f.qty}</span><button data-inc="${f.id}">${Icon.svg('plus',{size:13})}</button></div></div>`).join('') : `<div class="empty" style="padding:26px 12px;font-size:13px">${t('food.empty')}</div>`;
    this._results=results;
    const refresh=()=>{ this.renderFood(host); App.injectIcons(host); };
    host.querySelectorAll('[data-food]').forEach(b=>b.addEventListener('click',()=>{ const f=this._results[+b.dataset.food]; Store.addFood({name:f.name,serv:f.serv,kcal:f.kcal,p:f.p}); toast(`${f.name} +1`,'success','apple'); refresh(); }));
    logEl.querySelectorAll('[data-inc]').forEach(b=>b.addEventListener('click',()=>{Store.updateFoodQty(b.dataset.inc,1);refresh();}));
    logEl.querySelectorAll('[data-dec]').forEach(b=>b.addEventListener('click',()=>{Store.updateFoodQty(b.dataset.dec,-1);refresh();}));
    host.querySelectorAll('[data-region]').forEach(c=>c.addEventListener('click',()=>{this.foodRegion=c.dataset.region;refresh();}));
    const sIn=host.querySelector('#foodSearch'); const resEl=host.querySelector('#foodResults');
    sIn.addEventListener('input',e=>{ this.foodQuery=e.target.value; const r=filt(); this._results=r; resEl.innerHTML=r.map(card).join('')||`<div class="empty" style="padding:30px">—</div>`; App.injectIcons(resEl); resEl.querySelectorAll('[data-food]').forEach(b=>b.addEventListener('click',()=>{const f=this._results[+b.dataset.food];Store.addFood({name:f.name,serv:f.serv,kcal:f.kcal,p:f.p});toast(`${f.name} +1`,'success','apple');refresh();})); });
    host.querySelector('#quickAddBtn').addEventListener('click',()=>this.quickAdd(host));
  },

  quickAdd(host){
    openModal(`<div class="modal"><div class="modal-head"><h3>${t('food.quickAdd')}</h3><button class="x-btn" data-close>${Icon.svg('x',{size:16})}</button></div>
      <div class="modal-body"><label class="field"><span>${t('food.name')}</span><input class="input" id="qaName" placeholder="…"/></label>
      <div class="grid-2"><label class="field" style="margin:0"><span>${t('food.calories')} (${t('food.kcal')})</span><input class="input" id="qaKcal" type="number" min="0" value="100"/></label><label class="field" style="margin:0"><span>${t('food.protein')} (g)</span><input class="input" id="qaP" type="number" min="0" value="5"/></label></div></div>
      <div class="modal-foot"><button class="btn ghost" data-close>${t('common.cancel')}</button><button class="btn primary" id="qaSave">${t('common.add')}</button></div></div>`);
    document.getElementById('qaSave').addEventListener('click',()=>{ const name=document.getElementById('qaName').value.trim(); if(!name){toast(t('food.name'),'warn');return;} Store.addFood({name,serv:'1 serving',kcal:Math.max(0,+document.getElementById('qaKcal').value||0),p:Math.max(0,+document.getElementById('qaP').value||0)}); closeModal(); this.renderFood(host); App.injectIcons(host); });
  },

  /* ---------------- SLEEP ---------------- */
  renderSleep(host){
    const today=Store.sleep(D.today());
    const bars=[]; let sum=0,n=0;
    for(let i=6;i>=0;i--){ const d=D.addDays(new Date(),-i); const e=Store.sleep(D.key(d)); const h=e?e.hours:0; if(e){sum+=h;n++;} bars.push({label:DOW_LABELS[d.getDay()],value:+h.toFixed(1)}); }
    const avg=n?sum/n:0;
    const q = today?sleepQuality(today.hours):null;
    host.innerHTML=`<div class="dash-grid">
      <div class="card span-5">
        <h4 class="card-title">${Icon.svg('moon',{size:14})} ${t('sleep.log')}</h4>
        <div class="grid-2"><label class="field" style="margin:0"><span>${t('sleep.bed')}</span><input class="input" id="slFrom" type="time" value="${today?today.from:'23:00'}"/></label>
        <label class="field" style="margin:0"><span>${t('sleep.wake')}</span><input class="input" id="slTo" type="time" value="${today?today.to:'07:00'}"/></label></div>
        <div id="slPreview" class="sleep-preview"></div>
        <button class="btn primary" id="slSave" style="width:100%;margin-top:6px">${Icon.svg('check',{size:15})} ${t('sleep.save')}</button>
        ${today?`<button class="btn ghost sm" id="slClear" style="width:100%;margin-top:8px">${t('sleep.clear')}</button>`:''}
      </div>
      <div class="card span-7">
        <h4 class="card-title">${Icon.svg('heartPulse',{size:14})} ${t('sleep.stats')}</h4>
        <div class="sc-stats">
          <div class="stat"><span class="num">${today?today.hours.toFixed(1):'—'}<small>h</small></span><span class="lbl">${t('sleep.lastNight')}</span></div>
          <div class="stat"><span class="num">${avg?avg.toFixed(1):'—'}<small>h</small></span><span class="lbl">${t('sleep.avg7')}</span></div>
          <div class="stat"><span class="num" style="color:${q?q.c:'var(--text)'}">${q?t('sleep.q.'+q.k):'—'}</span><span class="lbl">${t('sleep.quality')}</span></div>
        </div>
        <div style="margin-top:14px"><h4 class="card-title">${t('sleep.last7')}</h4>${Charts.bars(bars,{height:180,max:Math.max(10,...bars.map(b=>b.value)),fmt:v=>v+' h'})}</div>
        <div class="sleep-hint">${t('sleep.hint')}</div>
      </div></div>`;
    const fromI=host.querySelector('#slFrom'), toI=host.querySelector('#slTo'), prev=host.querySelector('#slPreview');
    const upd=()=>{ const mins=minutesBetween(fromI.value,toI.value); const h=mins/60; const qq=sleepQuality(h); prev.innerHTML=`<div class="sleep-dur" style="border-color:${qq.c}44"><span class="sd-h">${h.toFixed(1)} h</span><span class="sd-q" style="color:${qq.c}">${t('sleep.q.'+qq.k)}</span></div>`; };
    fromI.addEventListener('input',upd); toI.addEventListener('input',upd); upd();
    host.querySelector('#slSave').addEventListener('click',()=>{ const mins=minutesBetween(fromI.value,toI.value); Store.setSleep(D.today(),{from:fromI.value,to:toI.value,hours:+(mins/60).toFixed(2)}); toast(t('sleep.saved'),'success','moon'); this.renderSleep(host); App.injectIcons(host); });
    const clr=host.querySelector('#slClear'); if(clr)clr.addEventListener('click',()=>{ Store.setSleep(D.today(),null); this.renderSleep(host); App.injectIcons(host); });
  },

  /* ---------------- EXERCISE ---------------- */
  renderExercise(host){
    const sessions=Store.exercise(D.today());
    const bars=[]; let weekMin=0, activeDays=0;
    for(let i=6;i>=0;i--){ const d=D.addDays(new Date(),-i); const ss=Store.exercise(D.key(d)); const m=ss.reduce((a,x)=>a+x.minutes,0); if(m>0)activeDays++; weekMin+=m; bars.push({label:DOW_LABELS[d.getDay()],value:m}); }
    const todayMin=sessions.reduce((a,x)=>a+x.minutes,0);
    host.innerHTML=`<div class="dash-grid">
      <div class="card span-5">
        <h4 class="card-title">${Icon.svg('dumbbell',{size:14})} ${t('ex.log')}</h4>
        <label class="field"><span>${t('ex.type')}</span><div class="ex-types" id="exTypes">${EX_TYPES.map(e=>`<button data-ex="${e.id}" class="${this.exType===e.id?'sel':''}">${Icon.svg(e.icon,{size:16})}<span>${t('ex.t.'+e.id)||e.id}</span></button>`).join('')}</div></label>
        <div class="grid-2"><label class="field" style="margin:0"><span>${t('ex.from')}</span><input class="input" id="exFrom" type="time" value="18:00"/></label>
        <label class="field" style="margin:0"><span>${t('ex.to')}</span><input class="input" id="exTo" type="time" value="18:30"/></label></div>
        <div id="exPrev" class="ex-prev"></div>
        <button class="btn primary" id="exAdd" style="width:100%;margin-top:6px">${Icon.svg('plus',{size:15})} ${t('ex.add')}</button>
      </div>
      <div class="card span-7">
        <h4 class="card-title">${Icon.svg('activity',{size:14})} ${t('ex.stats')}</h4>
        <div class="sc-stats">
          <div class="stat"><span class="num">${todayMin}<small>min</small></span><span class="lbl">${t('ex.today')}</span></div>
          <div class="stat"><span class="num">${weekMin}<small>min</small></span><span class="lbl">${t('ex.week')}</span></div>
          <div class="stat"><span class="num">${activeDays}<small>/7</small></span><span class="lbl">${t('ex.activeDays')}</span></div>
        </div>
        <div style="margin-top:14px"><h4 class="card-title">${t('ex.last7')}</h4>${Charts.bars(bars,{height:170,max:Math.max(60,...bars.map(b=>b.value)),fmt:v=>v+' min'})}</div>
        <div id="exLog" class="ex-log"></div>
      </div></div>`;
    host.querySelectorAll('[data-ex]').forEach(b=>b.addEventListener('click',()=>{ this.exType=b.dataset.ex; host.querySelectorAll('[data-ex]').forEach(x=>x.classList.toggle('sel',x===b)); }));
    const fI=host.querySelector('#exFrom'), tI=host.querySelector('#exTo'), prev=host.querySelector('#exPrev');
    const upd=()=>{ const m=minutesBetween(fI.value,tI.value); prev.innerHTML=`<div class="ex-dur">${m} min</div>`; };
    fI.addEventListener('input',upd); tI.addEventListener('input',upd); upd();
    host.querySelector('#exAdd').addEventListener('click',()=>{ const m=minutesBetween(fI.value,tI.value); if(m<=0){toast(t('ex.invalid'),'warn');return;} Store.addExercise({type:this.exType,from:fI.value,to:tI.value,minutes:m}); toast(t('ex.added'),'success','dumbbell'); this.renderExercise(host); App.injectIcons(host); });
    const logEl=host.querySelector('#exLog');
    logEl.innerHTML = sessions.length? `<h4 class="card-title" style="margin-top:18px">${t('ex.todaySessions')}</h4>`+sessions.map(s=>`<div class="food-row"><div class="fc-ic" style="width:32px;height:32px">${Icon.svg(exIcon(s.type),{size:16})}</div><div style="min-width:0;flex:1"><div class="fr-name">${t('ex.t.'+s.type)||s.type}</div><div class="fr-sub">${fmtTime(s.from)}–${fmtTime(s.to)} · ${s.minutes} min</div></div><button class="mini-btn" data-del="${s.id}">${Icon.svg('trash',{size:14})}</button></div>`).join('') : '';
    logEl.querySelectorAll('[data-del]').forEach(b=>b.addEventListener('click',()=>{ Store.removeExercise(b.dataset.del); this.renderExercise(host); App.injectIcons(host); }));
  }
};
