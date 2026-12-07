/* ===========================================================
   Zoi — SKYWORLD ENGINE
   A living, painted world behind the glass. One canvas renders
   the whole sky by the user's clock: sunrise, clear noon, rainy
   afternoons, sunset (with the occasional snowfall) and the
   moonlit night — with drifting cloud seas, floating pillars,
   god rays and weather, like a loading screen you live inside.
   It also re-tints the UI (glows, accents, CTA gradients) via
   CSS variables so the whole front end follows the hour.
   =========================================================== */
const Sky = {

  /* ---------------- palettes ----------------
     All colors are [r,g,b] so scenes can crossfade.       */
  SCENES: {
    /* 5–8h · sunrise over the cloud sea */
    dawn: {
      sky: [[10,14,40],[92,46,66],[206,94,74],[255,176,112]],
      horizon: [255,178,116], horizonA: .44,
      celX:.50, celY:.685, celR:.075, celA:1, moonish:0,
      celCore:[255,244,224], celGlow:[255,178,110],
      rays:.55, starA:.18, wish:0,
      cloudHi:[255,226,196], cloudLo:[186,120,124], cloudA:.88,
      towerFill:[26,20,42], towerLit:[255,182,126], winGlow:.5,
      rain:0, snow:0, petals:1, fire:0, glint:.3, birds:.6,
      ui:{ tod:'dawn', daylight:false, theme:'#140f26',
           glow:'rgba(255,178,122,.5)', glowSoft:'rgba(255,170,120,.34)',
           accent:'#ffbd91', accent2:'#ff7d55', ctaA:'#ffe9d2', ctaB:'#ffab7c' }
    },
    /* 8–12h (and clear afternoons) · bright blue day */
    day: {
      sky: [[12,44,124],[34,90,188],[96,152,224],[190,222,250]],
      horizon: [235,246,255], horizonA: .5,
      celX:.74, celY:.14, celR:.055, celA:1, moonish:0,
      celCore:[255,252,240], celGlow:[255,238,190],
      rays:.4, starA:0, wish:0,
      cloudHi:[255,255,255], cloudLo:[168,198,238], cloudA:.95,
      towerFill:[70,102,164], towerLit:[240,250,255], winGlow:0,
      rain:0, snow:0, petals:0, fire:0, glint:.8, birds:1,
      ui:{ tod:'day', daylight:false, theme:'#123a86',
           glow:'rgba(130,180,255,.45)', glowSoft:'rgba(130,180,255,.3)',
           accent:'#5fb2ff', accent2:'#2f6fe0', ctaA:'#dff0ff', ctaB:'#79bcff' }
    },
    /* 12–17h default · soft rainfall, glassy grey-blue light */
    rain: {
      sky: [[16,22,38],[36,48,70],[64,80,104],[108,126,148]],
      horizon: [150,172,196], horizonA: .3,
      celX:.70, celY:.16, celR:.05, celA:.25, moonish:0,
      celCore:[235,242,250], celGlow:[190,206,224],
      rays:0, starA:0, wish:0,
      cloudHi:[206,220,234], cloudLo:[92,110,134], cloudA:1,
      towerFill:[30,40,60], towerLit:[168,192,220], winGlow:.45,
      rain:1, snow:0, petals:0, fire:0, glint:0, birds:0,
      ui:{ tod:'rain', daylight:false, theme:'#161e30',
           glow:'rgba(168,200,230,.4)', glowSoft:'rgba(168,200,230,.28)',
           accent:'#9cc6ee', accent2:'#5b87c9', ctaA:'#e2eefa', ctaB:'#9cc2e6' }
    },
    /* 17–20h · apricot sunset over glowing clouds */
    dusk: {
      sky: [[18,20,58],[110,52,74],[212,100,68],[255,166,96]],
      horizon: [255,170,104], horizonA: .5,
      celX:.50, celY:.66, celR:.085, celA:1, moonish:0,
      celCore:[255,238,210], celGlow:[255,158,96],
      rays:.6, starA:.22, wish:0,
      cloudHi:[255,214,176], cloudLo:[166,96,110], cloudA:.9,
      towerFill:[28,20,42], towerLit:[255,196,138], winGlow:.75,
      rain:0, snow:0, petals:0, fire:.3, glint:.4, birds:.4,
      ui:{ tod:'dusk', daylight:false, theme:'#1c1030',
           glow:'rgba(255,170,110,.5)', glowSoft:'rgba(255,164,110,.34)',
           accent:'#ffb489', accent2:'#ff8a5c', ctaA:'#ffe6cd', ctaB:'#ffb184' }
    },
    /* occasional evenings · quiet snowfall in cold rose-blue dusk */
    snow: {
      sky: [[10,16,44],[34,46,88],[70,86,128],[126,140,176]],
      horizon: [170,190,228], horizonA: .36,
      celX:.82, celY:.15, celR:.046, celA:.5, moonish:1,
      celCore:[240,246,255], celGlow:[186,204,240],
      rays:0, starA:.3, wish:0,
      cloudHi:[224,232,246], cloudLo:[118,132,168], cloudA:.95,
      towerFill:[24,32,62], towerLit:[186,206,240], winGlow:.65,
      rain:0, snow:1, petals:0, fire:0, glint:.2, birds:0,
      ui:{ tod:'snow', daylight:false, theme:'#1a2450',
           glow:'rgba(190,212,255,.5)', glowSoft:'rgba(190,212,255,.32)',
           accent:'#bcd4f7', accent2:'#7c9ede', ctaA:'#eef4ff', ctaB:'#b7cdf2' }
    },
    /* 20–5h · the moonlit indigo skyworld */
    night: {
      sky: [[5,9,23],[11,20,52],[22,37,90],[34,52,111]],
      horizon: [150,190,255], horizonA: .26,
      celX:.84, celY:.16, celR:.05, celA:1, moonish:1,
      celCore:[255,255,255], celGlow:[168,200,255],
      rays:0, starA:1, wish:1,
      cloudHi:[178,206,255], cloudLo:[70,96,160], cloudA:.55,
      towerFill:[11,17,48], towerLit:[130,170,240], winGlow:.8,
      rain:0, snow:0, petals:0, fire:1, glint:0, birds:0,
      ui:{ tod:'night', daylight:false, theme:'#080d22',
           glow:'rgba(150,200,255,.5)', glowSoft:'rgba(150,200,255,.35)',
           accent:'#8fd4ff', accent2:'#4d7cff', ctaA:'#d9f1ff', ctaB:'#7cbaff' }
    }
  },

  ORDER: ['auto','dawn','day','rain','dusk','snow','night'],

  /* ---------------- state ---------------- */
  _cv:null, _ctx:null, _raf:0, _W:0, _H:0, _dpr:1,
  _sceneName:'', cur:null, _from:null, _to:null, _t0:0, _dur:6000,
  _sprites:[], _tinted:[], _tintKey:'',
  _stars:[], _cloudsFar:[], _cloudsNear:[], _cloudsHigh:[], _towers:[],
  _drops:[], _ripples:[], _flakes:[], _petals:[], _flies:[], _glints:[], _wishes:[], _birds:[],
  _nextWish:0, _static:false, _k:1, _last:0, _idle:false,

  /* ================= lifecycle ================= */
  start(){
    const cv = document.getElementById('skyCanvas');
    if (!cv || this._cv) { this.refresh(); return; }
    this._cv = cv; this._ctx = cv.getContext('2d');
    this._resize(); addEventListener('resize', ()=>{ this._resize(); this._buildWorld(); this._frame(performance.now(), true); });
    this._makeSprites();
    this._buildWorld();
    const name = this.resolveScene();
    this._sceneName = name;
    this.cur = this._clone(this.SCENES[name]);
    this._applyUi(this.SCENES[name].ui);
    this._tintClouds(this.cur);
    this._loop();
    setInterval(()=>this._checkScene(), 20000);
    document.addEventListener('visibilitychange', ()=>{ if (!document.hidden) this._loop(); });
  },

  /* re-evaluate settings (called after settings change) */
  refresh(){
    if (!this._cv) return;
    const name = this.resolveScene();
    if (name !== this._sceneName) this.setScene(name);
    this._loop();
  },

  _checkScene(){
    const name = this.resolveScene();
    if (name !== this._sceneName){
      this.setScene(name);
      if (window.App) App.applyTheme();          // 'auto' theme follows daylight
    }
  },

  setScene(name, instant){
    if (!this.SCENES[name]) return;
    this._sceneName = name;
    if (instant || !this.cur){
      this.cur = this._clone(this.SCENES[name]); this._from = this._to = null;
    } else {
      this._from = this._clone(this.cur); this._to = this.SCENES[name]; this._t0 = performance.now();
    }
    this._applyUi(this.SCENES[name].ui);
    this._loop();
  },

  /* which scene should be showing right now? */
  resolveScene(){
    const s = (window.Store && Store.data && Store.data.settings) || {};
    if (s.sky && s.sky !== 'auto' && this.SCENES[s.sky]) return s.sky;
    const h = new Date().getHours();
    if (h >= 5 && h < 8)  return this._weather('dawn',  [['dawn',.7],['day',.3]], h);
    if (h >= 8 && h < 12) return this._weather('day',   [['day',.78],['rain',.22]], h);
    if (h >= 12 && h < 17)return this._weather('rain',  [['rain',.62],['day',.38]], h);
    if (h >= 17 && h < 20)return this._weather('dusk',  [['dusk',.68],['snow',.2],['rain',.12]], h);
    return this._weather('night', [['night',.9],['snow',.1]], h);
  },

  /* deterministic "weather of the day" — same all block, changes daily */
  _weather(base, options, hourBlock){
    const d = new Date();
    let x = d.getFullYear()*10000 + (d.getMonth()+1)*100 + d.getDate() + Math.floor(hourBlock/4)*7;
    x = Math.sin(x) * 43758.5453; x -= Math.floor(x);
    let acc = 0;
    for (const [name, w] of options){ acc += w; if (x < acc) return name; }
    return base;
  },

  isDaylight(){
    const p = this._to || (this.SCENES[this._sceneName] || this.SCENES.night);
    return !!p.ui.daylight;
  },

  /* full target palette + name, for the intro film */
  snapshot(){
    const name = this._sceneName || this.resolveScene();
    return { name, p: this._clone(this.SCENES[name] || this.SCENES.night) };
  },

  /* ================= UI bridge ================= */
  _applyUi(ui){
    const r = document.documentElement.style;
    r.setProperty('--glow', ui.glow);
    r.setProperty('--glow-soft', ui.glowSoft);
    r.setProperty('--cta-a', ui.ctaA);
    r.setProperty('--cta-b', ui.ctaB);
    document.body.dataset.tod = ui.tod;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = ui.theme;
    // auto-tint accent only while the user is on the default pair
    const s = (window.Store && Store.data && Store.data.settings) || {};
    const onDefault = !s.accent || (s.accent === '#8fd4ff' && (s.accent2 || '#4d7cff') === '#4d7cff');
    if (onDefault){ r.setProperty('--accent', ui.accent); r.setProperty('--accent-2', ui.accent2); }
  },

  /* ================= world construction ================= */
  _resize(){
    this._dpr = .75; // a soft, painted sky: retina resolution would quadruple the work for no visible gain
    this._W = innerWidth; this._H = innerHeight;
    this._cv.width = Math.round(this._W * this._dpr);
    this._cv.height = Math.round(this._H * this._dpr);
    this._ctx.setTransform(this._dpr, 0, 0, this._dpr, 0, 0);
  },

  _rnd(a,b){ return a + Math.random()*(b-a); },

  /* soft cloud sprites (white masks, tinted per scene) */
  _makeSprites(){
    this._sprites = [];
    for (let s = 0; s < 5; s++){
      const w = 360, h = 170, c = document.createElement('canvas');
      c.width = w; c.height = h;
      const x2 = c.getContext('2d');
      const puffs = 9 + Math.floor(Math.random()*6);
      for (let i = 0; i < puffs; i++){
        const px = w*.14 + Math.random()*w*.72;
        const py = h*.52 + Math.random()*h*.3;
        const pr = h*.16 + Math.random()*h*.3 * (1 - Math.abs(px - w/2)/(w*.62));
        const g = x2.createRadialGradient(px, py - pr*.35, 0, px, py, pr);
        g.addColorStop(0, 'rgba(255,255,255,.95)');
        g.addColorStop(.65, 'rgba(255,255,255,.5)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        x2.fillStyle = g;
        x2.beginPath(); x2.arc(px, py, pr, 0, Math.PI*2); x2.fill();
      }
      this._sprites.push(c);
    }
  },

  /* tint sprites: vertical gradient hi→lo kept inside cloud alpha */
  _tintClouds(p){
    const key = p.cloudHi.map(Math.round).join() + '|' + p.cloudLo.map(Math.round).join();
    if (key === this._tintKey) return;
    this._tintKey = key;
    this._tinted = this._sprites.map(sp=>{
      const c = document.createElement('canvas');
      c.width = sp.width; c.height = sp.height;
      const x2 = c.getContext('2d');
      x2.drawImage(sp, 0, 0);
      x2.globalCompositeOperation = 'source-in';
      const g = x2.createLinearGradient(0, 0, 0, c.height);
      g.addColorStop(0, `rgb(${p.cloudHi.map(Math.round)})`);
      g.addColorStop(1, `rgb(${p.cloudLo.map(Math.round)})`);
      x2.fillStyle = g; x2.fillRect(0, 0, c.width, c.height);
      return c;
    });
  },

  _buildWorld(){
    const W = this._W, H = this._H, R = this._rnd.bind(this);
    const area = Math.min(1.6, (W*H)/(1440*900));
    this._stars = Array.from({length: Math.round(150*area)}, ()=>({
      x:Math.random(), y:Math.random()*.66, r:R(.3,1.5), a:R(.2,.85),
      tw:R(0,6.28), twv:R(.006,.03), big:Math.random()<.08
    }));
    // distant floating pillars — a gap in the middle, clusters at the sides
    this._towers = [];
    const lane = (from,to,n)=>{ for(let i=0;i<n;i++){ const fx=from+(to-from)*(i+R(.1,.9))/n;
      this._towers.push({ x:fx, w:R(.018,.05), h:R(.13,.34), dome:Math.random()<.6,
        spire:Math.random()<.7, seed:R(0,9), z:R(.5,1) }); } };
    lane(.01,.36,5); lane(.63,.99,5); lane(.4,.6,2);
    this._towers.forEach(t=>{ if (t.x>.4&&t.x<.6){ t.h*=.5; t.w*=.6; t.z*=.5; } });
    // cloud bands
    const inst = (n, yA, yB, sA, sB, spd, aA, aB)=>Array.from({length:Math.round(n*area)}, ()=>({
      i:Math.floor(Math.random()*5), x:R(-.2,1.2)*W, y:R(yA,yB), s:R(sA,sB),
      v:R(spd*.5,spd)* (Math.random()<.5?-1:1), a:R(aA,aB)
    }));
    this._cloudsHigh = inst(4, .06, .3, .5, 1.1, 2.2, .16, .3);
    this._cloudsFar  = inst(9, .60, .70, .45, .95, 3.5, .5, .8);
    this._cloudsNear = inst(7, .74, .98, 1.4, 2.6, 6.5, .75, 1);
    // weather pools
    this._drops = Array.from({length:Math.round(150*area)}, ()=>this._newDrop(true));
    this._flakes = Array.from({length:Math.round(110*area)}, ()=>({
      x:Math.random()*W, y:Math.random()*H, r:R(.8,2.6), v:R(.25,.85),
      sw:R(0,6.28), swv:R(.004,.016), swa:R(6,26), a:R(.35,.85)
    }));
    this._petals = Array.from({length:Math.round(26*area)}, ()=>({
      x:Math.random()*W, y:Math.random()*H, s:R(2.4,4.6), v:R(.3,.8),
      vx:R(.2,.7), rot:R(0,6.28), rv:R(-.03,.03), ph:R(0,6.28), a:R(.4,.85)
    }));
    this._flies = Array.from({length:Math.round(26*area)}, ()=>({
      x:Math.random()*W, y:R(.3,1)*H, v:R(.06,.24), r:R(.8,2.2),
      tw:R(0,6.28), twv:R(.012,.04), seed:R(0,500), a:R(.14,.4)
    }));
    this._glints = Array.from({length:Math.round(14*area)}, ()=>({
      x:Math.random(), y:R(.05,.6), s:R(3,7), ph:R(0,6.28), spd:R(.3,.8)
    }));
    this._birds = Array.from({length:3}, (_,i)=>({
      x:R(-.3,-.05)*W - i*90, y:R(.12,.3)*H, v:R(.35,.6), fl:R(0,6.28), flv:R(.12,.2), s:R(5,9)
    }));
    this._ripples = []; this._wishes = [];
  },

  _newDrop(anywhere){
    const z = Math.random();                       // depth 0 far … 1 near
    return { x:Math.random()*this._W*1.2 - this._W*.1,
      y: anywhere ? Math.random()*this._H : -20 - Math.random()*80,
      z, v: 9 + z*13, len: 8 + z*14, a: .14 + z*.3 };
  },

  /* ================= render loop ================= */
  _loop(){
    cancelAnimationFrame(this._raf);
    const s = (window.Store && Store.data && Store.data.settings) || {};
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this._static = s.animations === false || s.ambient === false || reduce;
    if (this._static){ this._frame(performance.now(), true); return; }
    const step = (now)=>{
      this._raf = requestAnimationFrame(step);
      const gap = this._idle ? 125 : 41;          // ms between frames: ~8 fps behind other apps, ~24 fps in front
      if (now - this._last < gap - 2) return;
      this._k = this._last ? Math.min(8, (now - this._last) / 16.67) : 1;
      this._last = now;
      this._frame(now);
    };
    this._raf = requestAnimationFrame(step);
  },

  // slow right down while Zoi isn't the window you're using
  setIdle(idle){ if (this._idle === idle) return; this._idle = idle; this._last = 0; },

  _mix(a,b,k){ return a + (b-a)*k; },
  _mixC(a,b,k){ return [this._mix(a[0],b[0],k), this._mix(a[1],b[1],k), this._mix(a[2],b[2],k)]; },
  _clone(p){ return JSON.parse(JSON.stringify(p)); },
  _lerpPal(a,b,k){
    const o = this._clone(b);
    for (const key of Object.keys(b)){
      const va = a[key], vb = b[key];
      if (typeof vb === 'number') o[key] = this._mix(va, vb, k);
      else if (Array.isArray(vb) && typeof vb[0] === 'number') o[key] = this._mixC(va, vb, k);
      else if (Array.isArray(vb) && Array.isArray(vb[0])) o[key] = vb.map((c,i)=>this._mixC(va[i], c, k));
    }
    return o;
  },

  _frame(now, once){
    const ctx = this._ctx; if (!ctx) return;
    const W = this._W, H = this._H, t = now/1000;

    // palette crossfade
    if (this._from && this._to){
      let k = (now - this._t0)/this._dur;
      if (k >= 1){ this.cur = this._clone(this._to); this._from = this._to = null; }
      else { k = k*k*(3-2*k); this.cur = this._lerpPal(this._from, this._to, k); }
    }
    const p = this.cur; if (!p) return;
    if ((now|0) % 4 < 2) this._tintClouds(p);      // keep sprites tinted during fades
    const rgba = (c,a)=>`rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`;

    /* --- sky --- */
    const sky = ctx.createLinearGradient(0,0,0,H);
    sky.addColorStop(0, rgba(p.sky[0],1)); sky.addColorStop(.42, rgba(p.sky[1],1));
    sky.addColorStop(.72, rgba(p.sky[2],1)); sky.addColorStop(1, rgba(p.sky[3],1));
    ctx.fillStyle = sky; ctx.fillRect(0,0,W,H);

    /* --- stars --- */
    if (p.starA > .02){
      for (const st of this._stars){
        st.tw += st.twv*this._k;
        const a = (Math.sin(st.tw)*.45+.55) * st.a * p.starA;
        ctx.globalAlpha = a; ctx.fillStyle = '#dfe9ff';
        ctx.beginPath(); ctx.arc(st.x*W, st.y*H, st.r, 0, Math.PI*2); ctx.fill();
        if (st.big){ ctx.globalAlpha = a*.5;
          ctx.fillRect(st.x*W - st.r*4, st.y*H - .4, st.r*8, .8);
          ctx.fillRect(st.x*W - .4, st.y*H - st.r*4, .8, st.r*8); }
      }
      ctx.globalAlpha = 1;
    }

    /* --- celestial body + halo + god rays --- */
    const vm = Math.min(W,H);
    const cx = p.celX*W, cy = p.celY*H + Math.sin(t*.25)*3, cr = p.celR*vm;
    if (p.celA > .02){
      let g = ctx.createRadialGradient(cx,cy,0,cx,cy,cr*6);
      g.addColorStop(0, rgba(p.celGlow, .5*p.celA)); g.addColorStop(.3, rgba(p.celGlow, .16*p.celA));
      g.addColorStop(1, rgba(p.celGlow, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx,cy,cr*6,0,Math.PI*2); ctx.fill();
      if (p.rays > .02){
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        ctx.translate(cx,cy); ctx.rotate(t*.015);
        for (let i=0;i<10;i++){
          ctx.rotate(Math.PI/5);
          const rg = ctx.createLinearGradient(0,0,vm*1.1,0);
          rg.addColorStop(0, rgba(p.celGlow, .07*p.rays)); rg.addColorStop(1, rgba(p.celGlow,0));
          ctx.fillStyle = rg;
          ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(vm*1.1, -vm*.05); ctx.lineTo(vm*1.1, vm*.05); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      }
      g = ctx.createRadialGradient(cx-cr*.28, cy-cr*.3, 0, cx, cy, cr);
      g.addColorStop(0, rgba(p.celCore,1*p.celA)); g.addColorStop(.72, rgba(p.celCore,.92*p.celA));
      g.addColorStop(1, rgba(this._mixC(p.celCore,p.celGlow,.55), .85*p.celA));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx,cy,cr,0,Math.PI*2); ctx.fill();
      if (p.moonish > .5 && p.celA > .3){          // faint maria
        ctx.globalAlpha = .1*p.celA; ctx.fillStyle = '#7c96c8';
        ctx.beginPath(); ctx.arc(cx+cr*.24, cy-cr*.1, cr*.3, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx-cr*.18, cy+cr*.3, cr*.2, 0, Math.PI*2); ctx.fill();
        ctx.globalAlpha = 1;
      }
    }

    /* --- high drifting clouds --- */
    this._drawCloudBand(this._cloudsHigh, p, t, .28, once);

    /* --- floating pillars on the horizon --- */
    const hy = H*.72;
    for (const tw of this._towers) this._drawTower(tw, p, hy, t, rgba);

    /* --- horizon bloom over the tower bases --- */
    const hb = ctx.createLinearGradient(0, hy-H*.14, 0, hy+H*.2);
    hb.addColorStop(0, rgba(p.horizon,0)); hb.addColorStop(.55, rgba(p.horizon, p.horizonA));
    hb.addColorStop(1, rgba(p.horizon,0));
    ctx.fillStyle = hb; ctx.fillRect(0, hy-H*.14, W, H*.34);

    /* --- the cloud sea --- */
    this._drawCloudBand(this._cloudsFar, p, t, .9, once);
    this._drawCloudBand(this._cloudsNear, p, t, 1, once);

    /* --- weather & particles --- */
    if (p.rain  > .03) this._drawRain(p, t);
    if (p.snow  > .03) this._drawSnow(p);
    if (p.petals> .03) this._drawPetals(p);
    if (p.fire  > .03) this._drawFireflies(p);
    if (p.glint > .03) this._drawGlints(p, t);
    if (p.birds > .03) this._drawBirds(p, t);
    if (p.wish  > .03) this._drawWishes(p, now);
  },

  _drawCloudBand(list, p, t, aMul, once){
    const ctx = this._ctx, W = this._W, H = this._H;
    for (const c of list){
      if (!once) c.x += c.v * .016 * this._k;
      const sp = this._tinted[c.i] || this._sprites[c.i];
      const w = sp.width*c.s, h = sp.height*c.s;
      if (c.x > W + w) c.x = -w; if (c.x < -w) c.x = W + w;
      ctx.globalAlpha = c.a * p.cloudA * aMul;
      ctx.drawImage(sp, c.x - w/2, c.y*H - h*.62, w, h);
    }
    ctx.globalAlpha = 1;
  },

  _drawTower(tw, p, hy, t, rgba){
    const ctx = this._ctx, W = this._W, H = this._H;
    const x = tw.x*W, w = tw.w*W*.6, h = tw.h*H;
    const bob = Math.sin(t*.3 + tw.seed)*2.5*tw.z;
    const top = hy - h + bob, base = hy + H*.06 + bob;
    const fill = rgba(p.towerFill, .55 + .35*tw.z);
    const lit  = p.towerLit;
    // shaft with a lit edge facing the light
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(x - w*.5, base); ctx.lineTo(x - w*.42, top);
    ctx.lineTo(x + w*.42, top); ctx.lineTo(x + w*.5, base); ctx.closePath(); ctx.fill();
    const litSide = tw.x < .5 ? 1 : -1;
    ctx.fillStyle = rgba(lit, .16 + .1*tw.z);
    ctx.fillRect(x + litSide*w*.28 - w*.07, top, w*.14, h);
    // ring bands
    ctx.fillStyle = rgba(p.towerFill, .8);
    for (let i=1;i<=2;i++) ctx.fillRect(x - w*.56, top + h*.3*i, w*1.12, Math.max(1, h*.015));
    // capital + dome + spire
    ctx.fillStyle = fill;
    ctx.fillRect(x - w*.68, top - h*.02, w*1.36, Math.max(2, h*.035));
    if (tw.dome){
      const dg = ctx.createLinearGradient(x, top - w*.7, x, top);
      dg.addColorStop(0, rgba(lit, .4 + .2*tw.z)); dg.addColorStop(1, fill);
      ctx.fillStyle = dg;
      ctx.beginPath(); ctx.arc(x, top - h*.01, w*.55, Math.PI, 0); ctx.fill();
    }
    if (tw.spire){
      const sy = top - (tw.dome ? w*.55 : 0);
      ctx.strokeStyle = rgba(lit,.45); ctx.lineWidth = Math.max(1, w*.05);
      ctx.beginPath(); ctx.moveTo(x, sy); ctx.lineTo(x, sy - h*.12); ctx.stroke();
      ctx.globalAlpha = .45 + Math.sin(t*1.8 + tw.seed)*.3;
      ctx.fillStyle = rgba(lit,1);
      ctx.beginPath(); ctx.arc(x, sy - h*.12, Math.max(1.2, w*.06), 0, Math.PI*2); ctx.fill();
      ctx.globalAlpha = 1;
    }
    // arched windows glowing at dusk / night
    if (p.winGlow > .03){
      ctx.fillStyle = rgba(this._mixC(lit,[255,220,170],.4), p.winGlow * (.5 + .3*tw.z));
      const rows = 2, cols = 2, ww = Math.max(1.2, w*.1), wh = Math.max(2.4, h*.04);
      for (let r=0;r<rows;r++) for (let c=0;c<cols;c++){
        const wx = x - w*.18 + c*w*.36 - ww/2, wy = top + h*.12 + r*h*.14;
        ctx.beginPath();
        ctx.moveTo(wx, wy+wh); ctx.lineTo(wx, wy+wh*.35);
        ctx.arc(wx+ww/2, wy+wh*.35, ww/2, Math.PI, 0);
        ctx.lineTo(wx+ww, wy+wh); ctx.closePath(); ctx.fill();
      }
    }
  },

  _drawRain(p, t){
    const ctx = this._ctx, W = this._W, H = this._H;
    const wind = -.22 + Math.sin(t*.22)*.12;       // gusts
    ctx.strokeStyle = `rgba(200,220,240,1)`; ctx.lineCap = 'round';
    for (const d of this._drops){
      if (!this._static){ const k = this._k; d.y += d.v*p.rain*k; d.x += d.v*wind*p.rain*k; }
      if (d.y > H*.96){
        if (Math.random() < .25 && this._ripples.length < 34)
          this._ripples.push({ x:d.x, y:H*(.955+Math.random()*.04), r:1, max:6+d.z*10, life:0 });
        Object.assign(d, this._newDrop(false));
      }
      ctx.globalAlpha = d.a * p.rain;
      ctx.lineWidth = .6 + d.z*.9;
      ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - d.len*wind, d.y - d.len); ctx.stroke();
    }
    this._ripples = this._ripples.filter(r=>r.life < 22);
    for (const r of this._ripples){
      r.life++; r.r = r.max * (r.life/22);
      ctx.globalAlpha = (1 - r.life/22) * .3 * p.rain;
      ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r*.32, 0, 0, Math.PI*2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  },

  _drawSnow(p){
    const ctx = this._ctx, W = this._W, H = this._H;
    ctx.fillStyle = '#f2f7ff';
    for (const f of this._flakes){
      if (!this._static){
        const k = this._k; f.sw += f.swv*k; f.y += f.v*p.snow*k; f.x += Math.sin(f.sw)*f.swa*.012*k;
        if (f.y > H+6){ f.y = -8; f.x = Math.random()*W; }
      }
      ctx.globalAlpha = f.a * p.snow * (.6 + .4*Math.sin(f.sw*2));
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI*2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  },

  _drawPetals(p){
    const ctx = this._ctx, W = this._W, H = this._H;
    for (const pt of this._petals){
      if (!this._static){
        const k = this._k; pt.ph += .02*k; pt.rot += pt.rv*k;
        pt.y += pt.v*p.petals*k; pt.x += (pt.vx + Math.sin(pt.ph)*0.5)*k;
        if (pt.y > H+8 || pt.x > W+8){ pt.y = -10; pt.x = Math.random()*W - W*.1; }
      }
      ctx.save(); ctx.translate(pt.x, pt.y); ctx.rotate(pt.rot);
      ctx.globalAlpha = pt.a * p.petals;
      ctx.fillStyle = '#ffd9e0';
      ctx.beginPath(); ctx.ellipse(0, 0, pt.s, pt.s*.62, 0, 0, Math.PI*2); ctx.fill();
      ctx.globalAlpha = pt.a * p.petals * .5; ctx.fillStyle = '#fff2f5';
      ctx.beginPath(); ctx.ellipse(pt.s*.2, -pt.s*.12, pt.s*.5, pt.s*.3, 0, 0, Math.PI*2); ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  },

  _drawFireflies(p){
    const ctx = this._ctx, W = this._W, H = this._H;
    for (const m of this._flies){
      if (!this._static){
        const k = this._k; m.y -= m.v*k; m.x += Math.sin((m.y+m.seed)/90)*.3*k; m.tw += m.twv*k;
        if (m.y < -20){ m.y = H+12; m.x = Math.random()*W; }
      }
      const a = (Math.sin(m.tw)*.5+.5) * m.a * p.fire;
      const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r*4);
      g.addColorStop(0, `rgba(207,228,255,${a})`);
      g.addColorStop(.5, `rgba(170,205,255,${a*.4})`);
      g.addColorStop(1, 'rgba(170,205,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(m.x, m.y, m.r*4, 0, Math.PI*2); ctx.fill();
    }
  },

  _drawGlints(p, t){
    const ctx = this._ctx, W = this._W, H = this._H;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1;
    for (const sp of this._glints){
      const a = Math.max(0, Math.sin(t*sp.spd + sp.ph)) * p.glint;
      if (a < .05) continue;
      const x = sp.x*W, y = sp.y*H, s = sp.s*a;
      ctx.globalAlpha = a*.8;
      ctx.beginPath(); ctx.moveTo(x-s,y); ctx.lineTo(x+s,y); ctx.moveTo(x,y-s); ctx.lineTo(x,y+s); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  },

  _drawBirds(p, t){
    const ctx = this._ctx, W = this._W;
    ctx.strokeStyle = `rgba(30,50,80,${.5*p.birds})`; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
    for (const b of this._birds){
      if (!this._static){ b.x += b.v*this._k; b.fl += b.flv*this._k; if (b.x > W*1.15){ b.x = -W*.15; b.y = this._rnd(.1,.3)*this._H; } }
      const f = Math.sin(b.fl)*b.s*.5;
      ctx.beginPath();
      ctx.moveTo(b.x - b.s, b.y + f);
      ctx.quadraticCurveTo(b.x - b.s*.3, b.y - b.s*.3, b.x, b.y);
      ctx.quadraticCurveTo(b.x + b.s*.3, b.y - b.s*.3, b.x + b.s, b.y + f);
      ctx.stroke();
    }
  },

  _drawWishes(p, now){
    const ctx = this._ctx, W = this._W, H = this._H;
    if (now > this._nextWish){
      this._nextWish = now + 9000 + Math.random()*12000;
      const fromLeft = Math.random() < .5;
      this._wishes.push({ x: fromLeft ? -20 : W*(.3+Math.random()*.7), y: Math.random()*H*.3,
        vx:(fromLeft?1:-1)*(5+Math.random()*4), vy:1.6+Math.random()*1.6, life:0, max:80 });
    }
    this._wishes = this._wishes.filter(w=>w.life < w.max && w.x > -90 && w.x < W+90);
    for (const w of this._wishes){
      w.life += this._k; w.x += w.vx*this._k; w.y += w.vy*this._k;
      const k = 1 - w.life/w.max;
      const tx = w.x - w.vx*10, ty = w.y - w.vy*10;
      const gr = ctx.createLinearGradient(w.x, w.y, tx, ty);
      gr.addColorStop(0, `rgba(220,236,255,${.85*k*p.wish})`); gr.addColorStop(1, 'rgba(220,236,255,0)');
      ctx.strokeStyle = gr; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(w.x, w.y); ctx.lineTo(tx, ty); ctx.stroke();
      ctx.globalAlpha = .9*k*p.wish; ctx.fillStyle = '#f2f8ff';
      ctx.beginPath(); ctx.arc(w.x, w.y, 1.5, 0, Math.PI*2); ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
};
window.Sky = Sky;
