/* ===========================================================
   Zoi — Nutrition (Water tracker + Food / macro tracker)
   =========================================================== */
Views.nutrition = {
  tab: 'water',
  foodRegion: 'all',
  foodQuery: '',

  render(host, search=''){
    if (search) { this.tab='food'; this.foodQuery = search; }
    host.innerHTML = `
      <div class="section-head">
        <div><h2>${t('nut.title')}</h2><div class="sub">${this.tab==='water'?t('water.sub'):t('food.sub')}</div></div>
        <div class="seg nut-tabs" style="max-width:260px">
          <button data-tab="water" class="${this.tab==='water'?'sel':''}">${Icon.svg('droplet',{size:15})} ${t('nut.water')}</button>
          <button data-tab="food" class="${this.tab==='food'?'sel':''}">${Icon.svg('apple',{size:15})} ${t('nut.food')}</button>
        </div>
      </div>
      <div id="nutBody"></div>`;

    host.querySelectorAll('.nut-tabs [data-tab]').forEach(b=>b.addEventListener('click',()=>{ this.tab=b.dataset.tab; this.render(host); App.injectIcons(host); }));

    if (this.tab==='water') this.renderWater(host.querySelector('#nutBody'));
    else this.renderFood(host.querySelector('#nutBody'));
  },

  /* ---------------- WATER ---------------- */
  renderWater(host){
    const s = Store.data.settings;
    const goal = s.waterGoal || 2500;
    const ml = Store.water(D.today());
    const pct = Math.min(1, ml/goal);
    const remaining = Math.max(0, goal-ml);
    const glass = s.glassSize || 250;

    const bars = [];
    for (let i=6;i>=0;i--){ const d=D.addDays(new Date(),-i); bars.push({label:DOW_LABELS[d.getDay()], value:Store.water(D.key(d))}); }
    const maxBar = Math.max(goal, ...bars.map(b=>b.value));

    host.innerHTML = `
      <div class="dash-grid">
        <div class="card span-5" style="display:flex;flex-direction:column;align-items:center;gap:18px">
          <div class="glass ${pct>=1?'full':''}" id="glass">
            <div class="water" id="waterFill" style="height:${(pct*100).toFixed(1)}%">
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
          <div class="btn-row" style="margin-top:16px">
            <button class="btn ghost sm" data-add="-${glass}">${Icon.svg('minus',{size:14})} ${t('water.undo')}</button>
          </div>
          <div style="margin-top:22px">
            <h4 class="card-title">${t('water.last7')}</h4>
            ${Charts.bars(bars,{height:170,max:maxBar,fmt:v=>v+' ml'})}
          </div>
        </div>
      </div>`;

    const refresh = ()=>{ this.renderWater(host); App.injectIcons(host); };
    host.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',()=>{
      const before = Store.water(D.today());
      Store.addWater(+b.dataset.add);
      const after = Store.water(D.today());
      if (after>=goal && before<goal){ confettiBurst(); toast(t('water.reached'),'success','droplet'); }
      refresh();
    }));
    host.querySelector('#waterCustom').addEventListener('click',()=>{
      const v = prompt(t('water.custom')+' (ml):','300');
      const n = parseInt(v,10); if(!isNaN(n)&&n>0){ Store.addWater(n); refresh(); }
    });
  },

  /* ---------------- FOOD ---------------- */
  renderFood(host){
    const s = Store.data.settings;
    const totals = Store.foodTotals(D.today());
    const calGoal = s.calorieGoal||2200, pGoal = s.proteinGoal||100;
    const list = Store.food(D.today());

    const q = (this.foodQuery||'').toLowerCase().trim();
    let results = FOOD_DB.filter(f=> this.foodRegion==='all' || f.region===(this.foodRegion==='indian'?'in':'de'));
    if (q) results = results.filter(f=>f.name.toLowerCase().includes(q));
    results = results.slice(0, q?40:14);

    host.innerHTML = `
      <div class="dash-grid">
        <div class="card span-4">
          <h4 class="card-title">${Icon.svg('flame',{size:14,style:'color:#fb923c'})} ${t('food.calories')}</h4>
          <div class="ring-wrap">
            ${Charts.ring(Math.min(1,totals.kcal/calGoal),{size:130,label:t('food.kcal')})}
            <div class="meta"><span class="big">${Math.round(totals.kcal)}</span><span class="small">/ ${calGoal} ${t('food.kcal')}</span>
            <span class="small" style="margin-top:6px">${totals.kcal<=calGoal?t('food.left',{n:Math.round(calGoal-totals.kcal),unit:t('food.kcal')}):t('food.over',{n:Math.round(totals.kcal-calGoal),unit:t('food.kcal')})}</span></div>
          </div>
        </div>
        <div class="card span-4">
          <h4 class="card-title">${Icon.svg('dumbbell',{size:14})} ${t('food.protein')}</h4>
          <div class="ring-wrap">
            ${Charts.ring(Math.min(1,totals.p/pGoal),{size:130,label:t('food.g')})}
            <div class="meta"><span class="big">${Math.round(totals.p)} g</span><span class="small">/ ${pGoal} g</span>
            <span class="small" style="margin-top:6px">${totals.p<=pGoal?t('food.left',{n:Math.round(pGoal-totals.p),unit:'g'}):t('food.over',{n:Math.round(totals.p-pGoal),unit:'g'})}</span></div>
          </div>
        </div>
        <div class="card span-4">
          <h4 class="card-title">${Icon.svg('notes',{size:14})} ${t('food.today')}</h4>
          <div id="foodLog" class="food-log"></div>
        </div>

        <div class="card span-12">
          <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:14px">
            <div class="search-wrap" style="flex:1;min-width:220px;display:flex">
              <span class="search-ico">${Icon.svg('search',{size:16})}</span>
              <input class="search" id="foodSearch" style="width:100%" placeholder="${t('food.search')}" value="${escapeHtml(this.foodQuery||'')}"/>
            </div>
            <span class="chip ${this.foodRegion==='all'?'active':''}" data-region="all">${t('common.all')}</span>
            <span class="chip ${this.foodRegion==='indian'?'active':''}" data-region="indian">${t('food.indian')}</span>
            <span class="chip ${this.foodRegion==='german'?'active':''}" data-region="german">${t('food.german')}</span>
            <button class="btn sm" id="quickAddBtn">${Icon.svg('plus',{size:14})} ${t('food.quickAdd')}</button>
          </div>
          <div class="food-results" id="foodResults"></div>
        </div>
      </div>`;

    // food log
    const logEl = host.querySelector('#foodLog');
    if (!list.length){ logEl.innerHTML = `<div class="empty" style="padding:26px 12px;font-size:13px">${t('food.empty')}</div>`; }
    else {
      logEl.innerHTML = list.map(f=>`
        <div class="food-row">
          <div style="min-width:0">
            <div class="fr-name">${escapeHtml(f.name)}</div>
            <div class="fr-sub">${f.kcal*f.qty} ${t('food.kcal')} · ${f.p*f.qty} g · ${f.serv}</div>
          </div>
          <div class="counter">
            <button data-dec="${f.id}">${Icon.svg('minus',{size:13})}</button>
            <span class="val">${f.qty}</span>
            <button data-inc="${f.id}">${Icon.svg('plus',{size:13})}</button>
          </div>
        </div>`).join('');
    }

    // results
    const resEl = host.querySelector('#foodResults');
    resEl.innerHTML = results.map((f,i)=>`
      <button class="food-card" data-food="${i}">
        <div class="fc-ic" style="background:var(--surface-3)">${Icon.svg(f.icon||'leaf',{size:18})}</div>
        <div style="min-width:0;flex:1;text-align:left">
          <div class="fc-name">${escapeHtml(f.name)}</div>
          <div class="fc-sub">${f.kcal} ${t('food.kcal')} · ${f.p} g · ${f.serv}</div>
        </div>
        <span class="fc-add">${Icon.svg('plus',{size:16})}</span>
      </button>`).join('') || `<div class="empty" style="padding:30px">—</div>`;
    this._results = results;

    const refresh = ()=>{ this.renderFood(host); App.injectIcons(host); };

    resEl.querySelectorAll('[data-food]').forEach(b=>b.addEventListener('click',()=>{
      const f = this._results[+b.dataset.food];
      Store.addFood({name:f.name, serv:f.serv, kcal:f.kcal, p:f.p});
      toast(`${f.name} +1`,'success','apple');
      refresh();
    }));
    logEl.querySelectorAll('[data-inc]').forEach(b=>b.addEventListener('click',()=>{ Store.updateFoodQty(b.dataset.inc, 1); refresh(); }));
    logEl.querySelectorAll('[data-dec]').forEach(b=>b.addEventListener('click',()=>{ Store.updateFoodQty(b.dataset.dec, -1); refresh(); }));
    host.querySelectorAll('[data-region]').forEach(c=>c.addEventListener('click',()=>{ this.foodRegion=c.dataset.region; refresh(); }));

    const sIn = host.querySelector('#foodSearch');
    sIn.addEventListener('input', e=>{
      this.foodQuery = e.target.value;
      // re-render only results to keep focus
      let r = FOOD_DB.filter(f=> this.foodRegion==='all' || f.region===(this.foodRegion==='indian'?'in':'de'));
      const qq=(this.foodQuery||'').toLowerCase().trim(); if(qq) r=r.filter(f=>f.name.toLowerCase().includes(qq));
      r=r.slice(0,qq?40:14); this._results=r;
      resEl.innerHTML = r.map((f,i)=>`
        <button class="food-card" data-food="${i}">
          <div class="fc-ic" style="background:var(--surface-3)">${Icon.svg(f.icon||'leaf',{size:18})}</div>
          <div style="min-width:0;flex:1;text-align:left"><div class="fc-name">${escapeHtml(f.name)}</div><div class="fc-sub">${f.kcal} ${t('food.kcal')} · ${f.p} g · ${f.serv}</div></div>
          <span class="fc-add">${Icon.svg('plus',{size:16})}</span></button>`).join('') || `<div class="empty" style="padding:30px">—</div>`;
      App.injectIcons(resEl);
      resEl.querySelectorAll('[data-food]').forEach(b=>b.addEventListener('click',()=>{ const f=this._results[+b.dataset.food]; Store.addFood({name:f.name,serv:f.serv,kcal:f.kcal,p:f.p}); toast(`${f.name} +1`,'success','apple'); refresh(); }));
    });

    host.querySelector('#quickAddBtn').addEventListener('click',()=>this.quickAdd(host));
  },

  quickAdd(host){
    openModal(`<div class="modal"><div class="modal-head"><h3>${t('food.quickAdd')}</h3><button class="x-btn" data-close>${Icon.svg('x',{size:16})}</button></div>
      <div class="modal-body">
        <label class="field"><span>${t('food.name')}</span><input class="input" id="qaName" placeholder="…"/></label>
        <div class="grid-2">
          <label class="field" style="margin:0"><span>${t('food.calories')} (${t('food.kcal')})</span><input class="input" id="qaKcal" type="number" min="0" value="100"/></label>
          <label class="field" style="margin:0"><span>${t('food.protein')} (g)</span><input class="input" id="qaP" type="number" min="0" value="5"/></label>
        </div>
      </div>
      <div class="modal-foot"><button class="btn ghost" data-close>${t('common.cancel')}</button><button class="btn primary" id="qaSave">${t('common.add')}</button></div></div>`);
    document.getElementById('qaSave').addEventListener('click',()=>{
      const name=document.getElementById('qaName').value.trim();
      if(!name){ toast(t('food.name'),'warn'); return; }
      Store.addFood({name, serv:'1 serving', kcal:Math.max(0,+document.getElementById('qaKcal').value||0), p:Math.max(0,+document.getElementById('qaP').value||0)});
      closeModal(); this.renderFood(host); App.injectIcons(host);
    });
  }
};
