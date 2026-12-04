/* ===========================================================
   Zoi — Focus (Pomodoro). Timer state lives on the Focus object
   so it keeps running across view switches; the view renders it.
   =========================================================== */
const Focus = {
  workMin: 25, breakMin: 5,
  mode: 'work',           // 'work' | 'break'
  remaining: 25 * 60,     // seconds
  running: false,
  _int: 0,

  presets: [[25, 5], [50, 10], [90, 15]],

  setPreset(w, b){
    this.workMin = w; this.breakMin = b;
    if (!this.running){ this.mode = 'work'; this.remaining = w * 60; }
    this.paint();
  },

  start(){
    if (this.running) return;
    this.running = true;
    this._int = setInterval(() => this.tick(), 1000);
    this.paint();
  },
  pause(){
    this.running = false;
    clearInterval(this._int);
    this.paint();
  },
  reset(){
    this.pause();
    this.mode = 'work';
    this.remaining = this.workMin * 60;
    this.paint();
  },

  tick(){
    this.remaining--;
    if (this.remaining <= 0) this.complete();
    else this.paint();
  },

  complete(){
    this.pause();
    if (this.mode === 'work'){
      // record the session
      const g = Game.node();
      const k = D.today();
      const rec = g.focus[k] || (g.focus[k] = { n: 0, min: 0 });
      rec.n++; rec.min += this.workMin;
      Store.save();
      Sound.play('focusDone');
      confettiBurst();
      App.notify(t('focus.doneTitle'), t('focus.doneBody', { n: this.workMin }));
      this.mode = 'break';
      this.remaining = this.breakMin * 60;
      Game.sync();
    } else {
      Sound.play('complete');
      App.notify(t('focus.breakOverTitle'), t('focus.breakOverBody'));
      this.mode = 'work';
      this.remaining = this.workMin * 60;
    }
    this.paint();
    if (App.view === 'focus') App.renderView();
  },

  fmt(s){
    const m = Math.floor(s / 60), ss = s % 60;
    return `${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
  },

  total(){ return (this.mode === 'work' ? this.workMin : this.breakMin) * 60; },

  /* light-touch DOM updates (ring + time + topbar pill) without re-render */
  paint(){
    const timeEl = document.getElementById('focusTime');
    if (timeEl){
      timeEl.textContent = this.fmt(this.remaining);
      const modeEl = document.getElementById('focusMode');
      if (modeEl){
        modeEl.textContent = this.mode === 'work' ? t('focus.focusing') : t('focus.break');
        modeEl.classList.toggle('brk', this.mode === 'break');
      }
      const ring = document.getElementById('focusRing');
      if (ring){
        const C = 2 * Math.PI * 118;
        ring.style.strokeDashoffset = C * (1 - this.remaining / this.total());
      }
      const btn = document.getElementById('focusToggle');
      if (btn) btn.innerHTML = this.running
        ? `${Icon.svg('minus',{size:16})} ${t('focus.pause')}`
        : `${Icon.svg('zap',{size:16})} ${this.remaining < this.total() ? t('focus.resume') : t('focus.start')}`;
      const wrap = document.querySelector('.focus-ring-wrap');
      if (wrap) wrap.classList.toggle('live', this.running);
    }
    // topbar pill
    const pill = document.getElementById('focusPill');
    if (pill){
      const active = this.running || this.remaining < this.total();
      pill.classList.toggle('show', active);
      pill.classList.toggle('paused', !this.running && active);
      if (active){ const tspan = pill.querySelector('.fp-time'); if (tspan) tspan.textContent = this.fmt(this.remaining); }
    }
  }
};
window.Focus = Focus;

Views.focus = {
  render(host){
    const g = Game.node();
    const k = D.today();
    const today = g.focus[k] || { n: 0, min: 0 };
    const all = Object.values(g.focus).reduce((a, x) => ({ n: a.n + (x.n || 0), min: a.min + (x.min || 0) }), { n: 0, min: 0 });
    const C = 2 * Math.PI * 118;
    const off = C * (1 - Focus.remaining / Focus.total());

    host.innerHTML = `
      <div class="section-head">
        <div><h2>${t('focus.title')}</h2><div class="sub">${t('focus.sub')}</div></div>
      </div>

      <div class="focus-layout">
        <div class="card focus-card">
          <div class="focus-ring-wrap ${Focus.running ? 'live' : ''}">
            <svg viewBox="0 0 260 260" class="focus-svg">
              <defs>
                <linearGradient id="focusGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stop-color="var(--accent)"/><stop offset="1" stop-color="var(--accent-2)"/>
                </linearGradient>
              </defs>
              <circle class="fr-track" cx="130" cy="130" r="118"/>
              <circle id="focusRing" class="fr-fill" cx="130" cy="130" r="118"
                stroke-dasharray="${C}" stroke-dashoffset="${off}" transform="rotate(-90 130 130)"/>
              <g class="fr-ticks">${Array.from({length:12},(_,i)=>`<line x1="130" y1="18" x2="130" y2="24" transform="rotate(${i*30} 130 130)"/>`).join('')}</g>
            </svg>
            <div class="focus-center">
              <div id="focusMode" class="focus-mode ${Focus.mode==='break'?'brk':''}">${Focus.mode==='work'?t('focus.focusing'):t('focus.break')}</div>
              <div id="focusTime" class="focus-time">${Focus.fmt(Focus.remaining)}</div>
              <div class="focus-goal">${Focus.workMin} / ${Focus.breakMin} min</div>
            </div>
          </div>

          <div class="focus-controls">
            <button class="btn primary" id="focusToggle">${Focus.running ? Icon.svg('minus',{size:16})+' '+t('focus.pause') : Icon.svg('zap',{size:16})+' '+(Focus.remaining<Focus.total()?t('focus.resume'):t('focus.start'))}</button>
            <button class="btn ghost" id="focusReset">${Icon.svg('rotate',{size:15})} ${t('focus.reset')}</button>
          </div>
          <div class="focus-presets">
            ${Focus.presets.map(([w,b]) => `<button class="chip ${Focus.workMin===w&&Focus.breakMin===b?'active':''}" data-w="${w}" data-b="${b}">${w} · ${b}</button>`).join('')}
          </div>
        </div>

        <div class="focus-side">
          <div class="card">
            <h4 class="card-title">${Icon.svg('activity',{size:14})} ${t('focus.stats')}</h4>
            <div class="focus-stats">
              <div class="fstat"><span class="num count" data-to="${today.n}">0</span><span class="lbl">${t('focus.today')}</span></div>
              <div class="fstat"><span class="num count" data-to="${today.min}">0</span><span class="lbl">${t('focus.minToday')}</span></div>
              <div class="fstat"><span class="num count" data-to="${all.n}">0</span><span class="lbl">${t('focus.allSessions')}</span></div>
              <div class="fstat"><span class="num count" data-to="${Math.round(all.min/60)}">0</span><span class="lbl">${t('focus.hoursTotal')}</span></div>
            </div>
          </div>
          <div class="card focus-tip">
            <h4 class="card-title">${Icon.svg('sparkles',{size:14})} ${t('focus.ritual')}</h4>
            <p>${t('focus.ritualBody')}</p>
          </div>
        </div>
      </div>`;

    host.querySelector('#focusToggle').addEventListener('click', () => Focus.running ? Focus.pause() : Focus.start());
    host.querySelector('#focusReset').addEventListener('click', () => Focus.reset());
    host.querySelectorAll('.focus-presets .chip').forEach(c => c.addEventListener('click', () => {
      Focus.setPreset(+c.dataset.w, +c.dataset.b);
      host.querySelectorAll('.focus-presets .chip').forEach(x => x.classList.toggle('active', x === c));
      App.renderView();
    }));
  }
};
