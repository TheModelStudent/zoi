/* ===========================================================
   Zoi — FX engine: particle bursts, ambient motes & sound design
   =========================================================== */
const FX = {
  _cv: null, _ctx: null, _parts: [], _running: false,

  _canvas(){
    if (!this._cv){
      this._cv = document.getElementById('fxCanvas');
      if (!this._cv) return null;
      this._ctx = this._cv.getContext('2d');
    }
    if (this._cv.width !== innerWidth || this._cv.height !== innerHeight){
      this._cv.width = innerWidth; this._cv.height = innerHeight;
    }
    return this._cv;
  },

  _animOff(){ return document.body.classList.contains('anim-off'); },

  /* radial spark burst at a screen point — fired on completions */
  sparkBurst(x, y, color){
    if (this._animOff() || !this._canvas()) return;
    const base = color || getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#8fd4ff';
    const gold = '#dceeff';
    for (let i = 0; i < 26; i++){
      const a = Math.random() * Math.PI * 2;
      const sp = 1.5 + Math.random() * 5;
      this._parts.push({
        x, y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.2,
        g: .09, life: 0, max: 38 + Math.random() * 22,
        r: 1 + Math.random() * 2.4,
        c: Math.random() < .35 ? gold : base,
        tw: Math.random() < .3            // twinkling diamond spark
      });
    }
    // one expanding ring
    this._parts.push({ ring: true, x, y, r: 4, vr: 3.2, life: 0, max: 26, c: base });
    this._loop();
  },

  _loop(){
    if (this._running) return;
    this._running = true;
    const tick = () => {
      const cv = this._canvas(); if (!cv){ this._running = false; return; }
      const ctx = this._ctx;
      ctx.clearRect(0, 0, cv.width, cv.height);
      this._parts = this._parts.filter(p => p.life < p.max);
      if (!this._parts.length){ this._running = false; return; }
      for (const p of this._parts){
        p.life++;
        const k = 1 - p.life / p.max;
        ctx.globalAlpha = Math.max(0, k);
        if (p.ring){
          p.r += p.vr; p.vr *= .92;
          ctx.strokeStyle = p.c; ctx.lineWidth = 2 * k;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.stroke();
          continue;
        }
        p.vy += p.g; p.x += p.vx; p.y += p.vy;
        ctx.fillStyle = p.c;
        if (p.tw){ // diamond spark
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.PI / 4);
          ctx.fillRect(-p.r, -p.r, p.r * 2, p.r * 2); ctx.restore();
        } else {
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * k + .4, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  },

  /* ---- the skyworld: twinkling stars · fireflies · wish-stars ---- */
  _motes: null, _stars: null, _wishes: null, _moteCv: null, _moteCtx: null, _moteRaf: 0, _nextWish: 0,
  startMotes(){
    const cv = document.getElementById('moteCanvas');
    if (!cv) return;
    this._moteCv = cv; this._moteCtx = cv.getContext('2d');
    const resize = () => { cv.width = innerWidth; cv.height = innerHeight; };
    resize();
    if (!this._moteResizeBound){ addEventListener('resize', resize); this._moteResizeBound = true; }
    this._stars = Array.from({ length: Math.min(120, Math.round(innerWidth / 14)) }, () => ({
      x: Math.random() * innerWidth, y: Math.random() * innerHeight * .7,
      r: .3 + Math.random() * 1.3, a: .12 + Math.random() * .5,
      tw: Math.random() * 6.28, twv: .006 + Math.random() * .03,
      big: Math.random() < .1
    }));
    this._motes = Array.from({ length: Math.min(30, Math.round(innerWidth / 46)) }, () => this._newMote(true));
    this._wishes = [];
    this._nextWish = performance.now() + 6000 + Math.random() * 8000;
    cancelAnimationFrame(this._moteRaf);
    const step = (now) => {
      const s = Store.data && Store.data.settings || {};
      const off = this._animOff() || s.ambient === false;
      const ctx = this._moteCtx;
      ctx.clearRect(0, 0, cv.width, cv.height);
      if (!off){
        const light = document.body.classList.contains('light');
        const dim = light ? .3 : 1;
        // starfield
        for (const st of this._stars){
          st.tw += st.twv;
          const a = (Math.sin(st.tw) * .45 + .55) * st.a * dim;
          ctx.globalAlpha = a;
          ctx.fillStyle = '#dfe9ff';
          ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2); ctx.fill();
          if (st.big){ // four-point twinkle on the brightest
            ctx.globalAlpha = a * .55;
            ctx.fillRect(st.x - st.r * 4, st.y - .4, st.r * 8, .8);
            ctx.fillRect(st.x - .4, st.y - st.r * 4, .8, st.r * 8);
          }
        }
        // wish-stars — rare, gentle shooting stars
        if (now > this._nextWish){
          this._nextWish = now + 9000 + Math.random() * 11000;
          const fromLeft = Math.random() < .5;
          this._wishes.push({
            x: fromLeft ? -20 : cv.width * (.3 + Math.random() * .7),
            y: Math.random() * cv.height * .3,
            vx: (fromLeft ? 1 : -1) * (5 + Math.random() * 4),
            vy: 1.6 + Math.random() * 1.6, life: 0, max: 80
          });
        }
        this._wishes = this._wishes.filter(w => w.life < w.max && w.x > -90 && w.x < cv.width + 90);
        for (const w of this._wishes){
          w.life++; w.x += w.vx; w.y += w.vy;
          const k = 1 - w.life / w.max;
          const tx = w.x - w.vx * 10, ty = w.y - w.vy * 10;
          const gr = ctx.createLinearGradient(w.x, w.y, tx, ty);
          gr.addColorStop(0, `rgba(220,236,255,${.85 * k * dim})`);
          gr.addColorStop(1, 'rgba(220,236,255,0)');
          ctx.globalAlpha = 1;
          ctx.strokeStyle = gr; ctx.lineWidth = 1.3;
          ctx.beginPath(); ctx.moveTo(w.x, w.y); ctx.lineTo(tx, ty); ctx.stroke();
          ctx.globalAlpha = .9 * k * dim;
          ctx.fillStyle = '#f2f8ff';
          ctx.beginPath(); ctx.arc(w.x, w.y, 1.5, 0, Math.PI * 2); ctx.fill();
        }
        // fireflies — soft glowing motes drifting upward
        for (const m of this._motes){
          m.y -= m.v; m.x += Math.sin((m.y + m.seed) / 90) * .3; m.tw += m.twv;
          if (m.y < -20) Object.assign(m, this._newMote(false));
          const a = (Math.sin(m.tw) * .5 + .5) * m.a * dim;
          const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 4);
          g.addColorStop(0, `rgba(207,228,255,${a})`);
          g.addColorStop(.5, `rgba(170,205,255,${a * .4})`);
          g.addColorStop(1, 'rgba(170,205,255,0)');
          ctx.globalAlpha = 1;
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(m.x, m.y, m.r * 4, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      this._moteRaf = requestAnimationFrame(step);
    };
    this._moteRaf = requestAnimationFrame(step);
  },
  _newMote(anywhere){
    return {
      x: Math.random() * innerWidth,
      y: anywhere ? Math.random() * innerHeight : innerHeight + 12,
      v: .08 + Math.random() * .26,
      r: .8 + Math.random() * 1.6,
      a: .12 + Math.random() * .3,
      tw: Math.random() * 6.28, twv: .012 + Math.random() * .035,
      seed: Math.random() * 500
    };
  }
};
window.FX = FX;

/* ===========================================================
   Sound — tiny WebAudio synth (no assets). Gated by settings.sound
   =========================================================== */
const Sound = {
  _ac: null,
  _ctx(){
    if (!this._ac){
      try { this._ac = new (window.AudioContext || window.webkitAudioContext)(); } catch(e){ return null; }
    }
    if (this._ac && this._ac.state === 'suspended') this._ac.resume().catch(()=>{});
    return this._ac;
  },
  enabled(){ return !!(Store.data && Store.data.settings && Store.data.settings.sound !== false); },

  _tone(freq, t0, dur, { type = 'sine', gain = .12, glide = 0 } = {}){
    const ac = this._ctx(); if (!ac) return;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    if (glide) o.frequency.exponentialRampToValueAtTime(glide, t0 + dur);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + .012);
    g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    o.connect(g).connect(ac.destination);
    o.start(t0); o.stop(t0 + dur + .05);
  },

  play(name){
    if (!this.enabled()) return;
    const ac = this._ctx(); if (!ac) return;
    const t = ac.currentTime + .01;
    switch(name){
      case 'complete':   // crystalline two-note pluck
        this._tone(659.3, t, .18, { gain:.10 });
        this._tone(987.8, t + .07, .3, { gain:.09 });
        break;
      case 'uncheck':
        this._tone(440, t, .12, { gain:.05, glide: 330 });
        break;
      case 'levelup':    // rising fanfare arpeggio
        [523.3, 659.3, 784, 1046.5].forEach((f, i) => this._tone(f, t + i * .11, .34, { gain:.11 }));
        this._tone(1568, t + .48, .5, { gain:.07 });
        break;
      case 'achieve':    // bell + shimmer
        this._tone(1318.5, t, .5, { gain:.10 });
        this._tone(1975.5, t + .04, .6, { gain:.05 });
        this._tone(880, t, .35, { type:'triangle', gain:.06 });
        break;
      case 'open':
        this._tone(392, t, .1, { gain:.04, glide: 587 });
        break;
      case 'focusDone':
        [784, 784, 1046.5].forEach((f, i) => this._tone(f, t + i * .16, .3, { gain:.10 }));
        break;
      case 'tick':
        this._tone(1200, t, .04, { type:'square', gain:.02 });
        break;
    }
  }
};
window.Sound = Sound;

/* completion click FX — capture phase so it runs before re-renders swap the DOM */
document.addEventListener('click', (e) => {
  const sel = '.checkbox, .task-check, .day-cell .dot, .sub-item, .tc-btn, .water-btn, [data-water], .quest-check';
  const el = e.target.closest && e.target.closest(sel);
  if (!el) return;
  const completing = !(el.classList.contains('done') || el.classList.contains('on'));
  const r = el.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  if (completing){
    FX.sparkBurst(x, y);
    Sound.play('complete');
  } else if (el.matches('.checkbox, .task-check, .day-cell .dot')){
    Sound.play('uncheck');
  }
}, true);
