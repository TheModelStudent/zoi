/* ===========================================================
   Zoi — THE OPENING · the seal, the rush, the world
   Act I   — hairlines draw an ancient astrolabe seal on black,
             rings turning, constellation joining star to star.
   Act II  — the seal ignites and shatters into light; you are
             pulled through the cloud sea at speed.
   Act III — the world resolves: fluted Greek columns, a bridge
             carved with flowing ornament, and a gate of light
             crowned by a slowly turning summon-ring.
   Act IV  — a colossal ZOI slams in under the crowned star,
             shimmering; tap, and the gate floods you in.
   The palette follows the Skyworld's hour. Once per session;
   replayable from ⌘K / Settings.
   =========================================================== */
const Intro = {
  KEY: 'zoi.introPlayed',
  _raf: 0,
  _timers: [],

  shouldPlay(){
    const s = Store.data && Store.data.settings || {};
    if (s.intro === false || s.animations === false) return false;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    try { if (sessionStorage.getItem(this.KEY)) return false; } catch(e){}
    return true;
  },

  maybePlay(){ if (this.shouldPlay()) this.play(); },
  _at(ms, fn){ this._timers.push(setTimeout(fn, ms)); },

  /* film beats (seconds) */
  T_IGNITE: 2.9, T_WORLD: 4.6, T_CINE: 6.1, T_TITLE: 6.35, T_TAG: 7.5, T_ENTER: 8.6,

  play(){
    try { sessionStorage.setItem(this.KEY, '1'); } catch(e){}
    if (document.getElementById('introRoot')) return;
    this._timers = [];
    const { T_IGNITE, T_WORLD, T_CINE, T_TITLE, T_TAG, T_ENTER } = this;

    /* palette from the living sky — the film matches the hour */
    const snap = (window.Sky && Sky.snapshot()) || { name:'night', p:null };
    const P = snap.p || {
      sky:[[5,9,23],[11,20,52],[22,37,90],[34,52,111]], horizon:[150,190,255], horizonA:.26,
      celX:.84, celY:.16, celR:.05, celA:1, moonish:1, celCore:[255,255,255], celGlow:[168,200,255],
      rays:0, starA:1, wish:1, cloudHi:[178,206,255], cloudLo:[70,96,160], cloudA:.55,
      towerFill:[11,17,48], towerLit:[130,170,240], winGlow:.8,
      rain:0, snow:0, petals:0, fire:1, glint:0, birds:0
    };

    /* ---------- the seal — hand-drawn hairline astrolabe ---------- */
    const C = 220, star = (cx,cy,r)=>`M${cx} ${cy-r} C${cx+r*.09} ${cy-r*.34} ${cx+r*.27} ${cy-r*.16} ${cx+r} ${cy} C${cx+r*.27} ${cy+r*.16} ${cx+r*.09} ${cy+r*.34} ${cx} ${cy+r} C${cx-r*.09} ${cy+r*.34} ${cx-r*.27} ${cy+r*.16} ${cx-r} ${cy} C${cx-r*.27} ${cy-r*.16} ${cx-r*.09} ${cy-r*.34} ${cx} ${cy-r} Z`;
    const constPts = [[220,34],[330,84],[390,208],[344,330],[218,398],[96,336],[52,206],[106,80]];
    const constellation = constPts.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="2.1" class="sl-dot"/>`).join('') +
      `<path class="sl-line sl-const" d="M${constPts.slice(0,5).map(p=>p.join(' ')).join(' L ')}"/>`;

    const el = document.createElement('div');
    el.id = 'introRoot';
    el.innerHTML = `
      <canvas class="in-cv"></canvas>
      <div class="in-grid"></div>
      <div class="in-vign"></div>
      <div class="in-grain"></div>
      <div class="in-bars"><i class="b-top"></i><i class="b-bot"></i></div>

      <div class="in-sealwrap">
        <svg class="in-seal" viewBox="0 0 440 440" fill="none">
          <g class="sl-rot">
            <circle class="sl-line sl-r1" cx="220" cy="220" r="202"/>
            <circle class="sl-tick sl-r2" cx="220" cy="220" r="188"/>
            <circle class="sl-key sl-r3" cx="220" cy="220" r="172"/>
            <path class="sl-line sl-d1" d="M220 102 L338 220 L220 338 L102 220 Z"/>
            <rect class="sl-line sl-d2" x="136" y="136" width="168" height="168"/>
            <circle class="sl-line sl-r4" cx="220" cy="220" r="118"/>
            ${constellation}
            <path class="sl-diam" d="M220 10 l6 10 -6 10 -6 -10 Z"/>
            <path class="sl-diam" d="M220 410 l6 10 -6 10 -6 -10 Z"/>
            <path class="sl-diam" d="M10 214 l10 6 -10 6 -10 -6 Z" transform="translate(10 0)"/>
            <path class="sl-diam" d="M420 214 l10 6 -10 6 -10 -6 Z"/>
          </g>
          <g class="sl-heart">
            <ellipse class="sl-line sl-orb" cx="220" cy="220" rx="92" ry="34" transform="rotate(-24 220 220)"/>
            <path class="sl-star" d="${star(220,220,64)}"/>
            <circle class="sl-core" cx="220" cy="220" r="6"/>
            <path class="sl-star2" d="${star(282,164,15)}"/>
          </g>
        </svg>
        <div class="in-pre">${t('intro.pre')}</div>
      </div>

      <div class="in-title">
        <svg class="in-crown" viewBox="0 0 220 44" fill="none">
          <path d="M8 40 Q110 -14 212 40" stroke="url(#inArcG)" stroke-width="1.3" opacity=".95"/>
          <path d="M110 2 C110.9 8.6 112.6 10.9 120 13 C112.6 15.1 110.9 17.4 110 24 C109.1 17.4 107.4 15.1 100 13 C107.4 10.9 109.1 8.6 110 2 Z" fill="#f6fbff"/>
          <circle cx="110" cy="13" r="1.6" fill="#fff"/>
          <circle cx="36" cy="27" r="1.4" fill="#eaf4ff" opacity=".9"/>
          <circle cx="184" cy="27" r="1.4" fill="#eaf4ff" opacity=".9"/>
          <defs><linearGradient id="inArcG" x1="0" y1="0" x2="220" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stop-color="#e8f3ff" stop-opacity="0"/><stop offset=".5" stop-color="#f2f9ff"/>
            <stop offset="1" stop-color="#e8f3ff" stop-opacity="0"/></linearGradient></defs>
        </svg>
        <div class="in-name">ZOI</div>
        <div class="in-tag">${t('intro.tagline')}</div>
        <svg class="in-meander" viewBox="0 0 360 18" fill="none">
          <path class="im-path" d="M0 9 H30 ${Array.from({length:10},(_,i)=>{const x=30+i*30;
            return `V3 H${x+18} V15 H${x+9} V9 H${x+30}`;}).join(' ')} H360"/>
        </svg>
      </div>

      <div class="in-enter">${t('intro.enter')}</div>
      <button class="in-skip">${t('intro.skip')} ›</button>
      <div class="in-flash"></div>`;
    document.body.appendChild(el);

    const cv = el.querySelector('.in-cv');
    const ctx = cv.getContext('2d');
    let W, H, dpr;
    const onResize = ()=>{
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      cv.width = Math.round(W*dpr); cv.height = Math.round(H*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
    };
    onResize(); addEventListener('resize', onResize);

    /* ---------- helpers ---------- */
    const rnd = (a,b)=>a+Math.random()*(b-a);
    const clamp01 = v=>v<0?0:v>1?1:v;
    const ease = v=>{ v=clamp01(v); return v*v*(3-2*v); };
    const rgba = (c,a)=>`rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`;
    const mixC = (a,b,k)=>[a[0]+(b[0]-a[0])*k, a[1]+(b[1]-a[1])*k, a[2]+(b[2]-a[2])*k];

    /* cloud sprites tinted to the scene */
    const sprites = [];
    for (let s=0;s<5;s++){
      const c=document.createElement('canvas'); c.width=380; c.height=180;
      const x2=c.getContext('2d');
      for (let i=0;i<12;i++){
        const px=c.width*.14+Math.random()*c.width*.72, py=c.height*.5+Math.random()*c.height*.3;
        const pr=c.height*.17+Math.random()*c.height*.3;
        const g=x2.createRadialGradient(px,py-pr*.35,0,px,py,pr);
        g.addColorStop(0,'rgba(255,255,255,.95)'); g.addColorStop(.65,'rgba(255,255,255,.5)'); g.addColorStop(1,'rgba(255,255,255,0)');
        x2.fillStyle=g; x2.beginPath(); x2.arc(px,py,pr,0,Math.PI*2); x2.fill();
      }
      const tc=document.createElement('canvas'); tc.width=c.width; tc.height=c.height;
      const t2=tc.getContext('2d');
      t2.drawImage(c,0,0); t2.globalCompositeOperation='source-in';
      const tg=t2.createLinearGradient(0,0,0,tc.height);
      tg.addColorStop(0,rgba(P.cloudHi,1)); tg.addColorStop(1,rgba(P.cloudLo,1));
      t2.fillStyle=tg; t2.fillRect(0,0,tc.width,tc.height);
      sprites.push(tc);
    }

    /* ---------- the world ---------- */
    const towers = [
      { x:-.47, z:1.00, h:.94, w:.088 }, { x:.48, z:.96, h:.88, w:.082 },
      { x:-.33, z:.68, h:.62, w:.054 }, { x:.35, z:.64, h:.68, w:.058 },
      { x:-.24, z:.48, h:.45, w:.037 }, { x:.22, z:.44, h:.41, w:.033 },
      { x:-.15, z:.32, h:.30, w:.022 }, { x:.14, z:.30, h:.28, w:.020 },
      { x:-.57, z:.82, h:.54, w:.048 }, { x:.59, z:.78, h:.50, w:.046 }
    ].map((c,i)=>({ ...c, greek:c.z>.55, dome:i%2===0&&c.z<=.55, spire:i%3!==0, seed:rnd(0,9) }));
    const stars = Array.from({length:190},()=>({ x:Math.random(), y:Math.random()*.62,
      r:rnd(.3,1.6), a:rnd(.2,.9), tw:rnd(0,6.28), twv:rnd(.008,.04) }));
    const seaClouds = Array.from({length:15},()=>({ i:(Math.random()*5)|0, x:rnd(-.55,.55),
      dy:rnd(-.01,.1), s:rnd(.5,1.5), z:rnd(.25,1), a:rnd(.4,.85), sp:rnd(.01,.028)*(Math.random()<.5?-1:1) }));
    const rushClouds = [];
    const streaks = [];            // warp light-lines during the rush
    const sparks = [];             // burst particles (ignition · title)
    const embers = Array.from({length:10},()=>({ p:Math.random(), v:rnd(.0012,.003), x:rnd(-.5,.5), tw:rnd(0,6.28) }));
    const wisps = Array.from({length:34},()=>({ x:Math.random(), y:Math.random(),
      v:rnd(.00007,.00022), r:rnd(.7,2.1), a:rnd(.18,.55), tw:rnd(0,6.28), twv:rnd(.015,.045), seed:rnd(0,400) }));
    const drops = Array.from({length:110},()=>({ x:Math.random()*1.2-.1, y:Math.random(), z:Math.random() }));
    const flakes = Array.from({length:80},()=>({ x:Math.random(), y:Math.random(),
      r:rnd(.8,2.4), v:rnd(.0004,.001), sw:rnd(0,6.28), swv:rnd(.005,.015), a:rnd(.35,.8) }));
    const petals = Array.from({length:22},()=>({ x:Math.random(), y:Math.random(),
      s:rnd(2.4,4.6), v:rnd(.0004,.0009), rot:rnd(0,6.28), rv:rnd(-.03,.03), a:rnd(.4,.85) }));
    const birds = Array.from({length:3},(_,i)=>({ x:rnd(-.25,-.05)-i*.07, y:rnd(.14,.3),
      v:rnd(.0004,.0006), fl:rnd(0,6.28), flv:rnd(.12,.2), s:rnd(5,8) }));
    let wish = null, nextWish = 6000;

    const burst = (bx,by,n,spd)=>{ for(let i=0;i<n;i++){ const a=rnd(0,6.28), v=rnd(.25,1)*spd;
      sparks.push({ x:bx, y:by, vx:Math.cos(a)*v, vy:Math.sin(a)*v*.75, life:0, max:rnd(26,60),
        r:rnd(.8,2.6), tw:Math.random()<.3 }); } };

    /* ---------- timeline ---------- */
    const t0 = performance.now();
    let skipTo = 0, entering = false, enterT = 0, ignited = false, titleBurst = false;

    const seal = el.querySelector('.in-sealwrap');
    const ignite = ()=>{ if (ignited) return; ignited = true;
      seal.classList.add('ignite');
      burst(W/2, H/2, 90, 7);
      for (let i=0;i<46;i++) streaks.push({ a:rnd(0,6.28), d:rnd(.02,.5), v:rnd(.012,.03), w:rnd(.6,1.8), life:0, max:rnd(40,90) });
      if (window.Sound) Sound.play('achieve');
    };
    const logoShow = ()=>{ el.classList.add('cine');
      el.querySelector('.in-title').classList.add('show');
      if (!titleBurst){ titleBurst = true; burst(W/2, H*.45, 64, 5); } };
    const enterShow = ()=>{ el.querySelector('.in-enter').classList.add('show'); el.classList.add('ready'); };

    this._at(200, ()=>seal.classList.add('draw'));
    this._at(T_IGNITE*1000, ignite);
    this._at(T_CINE*1000, ()=>el.classList.add('cine'));
    this._at(T_TITLE*1000, logoShow);
    this._at(T_ENTER*1000, enterShow);

    /* ---------- draw ---------- */
    const draw = (now)=>{
      if (!el.isConnected){ cancelAnimationFrame(this._raf); return; }   // film removed: stop drawing
      let t = (now - t0)/1000 + skipTo;
      const kRush  = ease((t - T_IGNITE) / 2.7);                  // pulled through the clouds
      const kWorld = entering ? 1 : ease((t - T_WORLD) / 2.8);    // the world resolves
      const kLight = .25 + .75*ease((t - T_WORLD) / 5);           // the gate light grows
      const zoom   = 1 + .2*ease((t-5)/8) + .011*Math.max(0, t-5)
                   + (entering ? 2.6*ease(enterT/1.3)**2 : 0);    // forward, always forward
      const cx = W/2 + Math.sin(t*.14)*W*.008*kWorld;             // gentle drift of the eye
      const vy = H*.56 + Math.sin(t*.4)*4;
      const worldA = kWorld;
      const pxOf = (xr,z)=>cx + xr*W*(1+(zoom-1)*z*2);
      const sc   = z=>1+(zoom-1)*z*1.8;

      /* --- sky: void → scene --- */
      const rise = ease((t - T_IGNITE) / 2.5);
      const sky = ctx.createLinearGradient(0,0,0,H);
      sky.addColorStop(0,  rgba(mixC([3,4,10],P.sky[0],rise),1));
      sky.addColorStop(.45,rgba(mixC([3,4,10],P.sky[1],rise),1));
      sky.addColorStop(.72,rgba(mixC([4,5,12],P.sky[2],rise),1));
      sky.addColorStop(1,  rgba(mixC([4,5,12],P.sky[3],rise),1));
      ctx.fillStyle = sky; ctx.fillRect(0,0,W,H);

      /* --- stars --- */
      if (P.starA > .02 && rise > .1){
        for (const s of stars){
          s.tw += s.twv;
          ctx.globalAlpha = s.a*(Math.sin(s.tw)*.4+.6)*P.starA*rise;
          ctx.fillStyle = '#dfe9ff';
          ctx.beginPath(); ctx.arc(s.x*W, s.y*H, s.r, 0, Math.PI*2); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      /* --- celestial body --- */
      if (P.celA > .02 && worldA > .01){
        const mx = W*(P.celX < .5 ? .2 : .8), my = H*Math.min(.26, P.celY), mr = Math.min(W,H)*P.celR;
        let g = ctx.createRadialGradient(mx,my,0,mx,my,mr*5.2);
        g.addColorStop(0, rgba(P.celGlow,.55*P.celA*worldA)); g.addColorStop(.3, rgba(P.celGlow,.18*P.celA*worldA));
        g.addColorStop(1, rgba(P.celGlow,0));
        ctx.fillStyle=g; ctx.beginPath(); ctx.arc(mx,my,mr*5.2,0,Math.PI*2); ctx.fill();
        g = ctx.createRadialGradient(mx-mr*.25,my-mr*.3,0,mx,my,mr);
        g.addColorStop(0, rgba(P.celCore,worldA)); g.addColorStop(.75, rgba(P.celCore,.92*worldA));
        g.addColorStop(1, rgba(mixC(P.celCore,P.celGlow,.5),.85*worldA));
        ctx.fillStyle=g; ctx.beginPath(); ctx.arc(mx,my,mr,0,Math.PI*2); ctx.fill();
      }

      /* --- god rays sweeping from the gate --- */
      if (worldA > .05){
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        ctx.translate(cx, vy); ctx.rotate(Math.sin(t*.05)*.16);
        const vm = Math.max(W,H);
        for (let i=-3;i<=3;i++){
          const a = i*.32 - Math.PI/2 + Math.sin(t*.11+i)*.05;
          const rg = ctx.createLinearGradient(0,0,Math.cos(a)*vm, Math.sin(a)*vm);
          rg.addColorStop(0, rgba(P.celGlow, .10*kLight*worldA)); rg.addColorStop(1, rgba(P.celGlow,0));
          ctx.fillStyle = rg;
          ctx.beginPath(); ctx.moveTo(0,0);
          ctx.lineTo(Math.cos(a-.05)*vm, Math.sin(a-.05)*vm);
          ctx.lineTo(Math.cos(a+.05)*vm, Math.sin(a+.05)*vm);
          ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      }

      /* --- horizon bloom --- */
      const hb = ctx.createLinearGradient(0,vy-H*.1,0,vy+H*.22);
      hb.addColorStop(0, rgba(P.horizon,0));
      hb.addColorStop(.5, rgba(P.horizon,(P.horizonA*.7+.16*kLight)*worldA));
      hb.addColorStop(1, rgba(P.horizon,0));
      ctx.fillStyle=hb; ctx.fillRect(0,vy-H*.1,W,H*.32);

      /* --- the gate of light + its turning summon-ring --- */
      const gateGlow = mixC(P.celCore, P.celGlow, .35);
      const lr = (Math.min(W,H)*.09 + Math.min(W,H)*.14*kLight)*zoom;
      let lg = ctx.createRadialGradient(cx,vy,0,cx,vy,lr*3.4);
      lg.addColorStop(0, rgba([255,255,255],.92*kLight*worldA));
      lg.addColorStop(.22, rgba(gateGlow,.52*kLight*worldA));
      lg.addColorStop(.55, rgba(P.celGlow,.2*kLight*worldA));
      lg.addColorStop(1, rgba(P.celGlow,0));
      ctx.fillStyle=lg; ctx.beginPath(); ctx.arc(cx,vy,lr*3.4,0,Math.PI*2); ctx.fill();
      if (worldA > .1){
        const gw = W*.015*sc(1)*(1+kLight*.15), gh = H*.09*sc(1)*(1+kLight*.1);
        /* the ring — an astrolabe turning behind the door */
        const R = H*.13*(1+.15*kLight)*(1+(zoom-1)*.5);
        const ringY = vy - gh*.4;
        ctx.save();
        ctx.globalAlpha = .55*kLight*worldA;
        ctx.strokeStyle = rgba(mixC(P.towerLit,[255,255,255],.4),1);
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(cx, ringY, R, 0, Math.PI*2); ctx.stroke();
        ctx.globalAlpha = .4*kLight*worldA;
        ctx.setLineDash([R*.11, R*.07]); ctx.lineDashOffset = -t*R*.14;
        ctx.beginPath(); ctx.arc(cx, ringY, R*.86, 0, Math.PI*2); ctx.stroke();
        ctx.setLineDash([3, R*.16]); ctx.lineDashOffset = t*R*.1;
        ctx.lineWidth = 5;
        ctx.globalAlpha = .3*kLight*worldA;
        ctx.beginPath(); ctx.arc(cx, ringY, R*1.08, 0, Math.PI*2); ctx.stroke();
        ctx.setLineDash([]);
        /* four diamond studs orbiting */
        for (let i=0;i<4;i++){
          const a = t*.22 + i*Math.PI/2;
          const dx = cx + Math.cos(a)*R, dy = ringY + Math.sin(a)*R;
          const d = Math.max(2.4, R*.03);
          ctx.globalAlpha = .8*kLight*worldA;
          ctx.fillStyle = rgba(mixC(P.towerLit,[255,255,255],.6),1);
          ctx.beginPath(); ctx.moveTo(dx,dy-d); ctx.lineTo(dx+d*.6,dy); ctx.lineTo(dx,dy+d); ctx.lineTo(dx-d*.6,dy);
          ctx.closePath(); ctx.fill();
        }
        ctx.restore();
        /* the door frame */
        ctx.save();
        ctx.globalAlpha = Math.min(1,worldA)*.85;
        ctx.strokeStyle = rgba(P.towerLit,.8); ctx.lineWidth = Math.max(1.2, gw*.14);
        const arch = (m)=>{ ctx.beginPath();
          ctx.moveTo(cx-gw*m, vy); ctx.lineTo(cx-gw*m, vy-gh*.62*m);
          ctx.quadraticCurveTo(cx-gw*m, vy-gh*m, cx, vy-gh*m);
          ctx.quadraticCurveTo(cx+gw*m, vy-gh*m, cx+gw*m, vy-gh*.62*m);
          ctx.lineTo(cx+gw*m, vy); ctx.stroke(); };
        arch(1); ctx.globalAlpha *= .35; arch(1.22);
        const dg = ctx.createLinearGradient(0,vy-gh,0,vy);
        dg.addColorStop(0, rgba([255,255,255],.95*kLight*worldA)); dg.addColorStop(1, rgba(gateGlow,.5*kLight*worldA));
        ctx.fillStyle = dg; ctx.globalAlpha = Math.min(1,worldA);
        ctx.beginPath();
        ctx.moveTo(cx-gw*.82, vy); ctx.lineTo(cx-gw*.82, vy-gh*.6);
        ctx.quadraticCurveTo(cx-gw*.82, vy-gh*.86, cx, vy-gh*.86);
        ctx.quadraticCurveTo(cx+gw*.82, vy-gh*.86, cx+gw*.82, vy-gh*.6);
        ctx.lineTo(cx+gw*.82, vy); ctx.closePath(); ctx.fill();
        ctx.restore();
        /* embers rising out of the gate */
        ctx.fillStyle = rgba(mixC(gateGlow,[255,255,255],.5),1);
        for (const e of embers){
          e.p += e.v; if (e.p > 1) { e.p = 0; e.x = rnd(-.5,.5); }
          e.tw += .06;
          ctx.globalAlpha = Math.sin(e.p*Math.PI)*.7*kLight*worldA*(.6+.4*Math.sin(e.tw));
          ctx.beginPath(); ctx.arc(cx + e.x*gw*1.6, vy - e.p*gh*2.2, 1.4, 0, Math.PI*2); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      /* --- columns (far → near) --- */
      if (worldA > .01){
        ctx.save(); ctx.globalAlpha = worldA;
        const sorted = towers.slice().sort((a,b)=>a.z-b.z);
        for (const c of sorted) this._tower(ctx, c, { pxOf, sc, vy, W, H, t, P, rgba, mixC, kLight });
        ctx.restore();
      }

      /* --- cloud sea drifting among the columns --- */
      for (const cl of seaClouds){
        cl.x += cl.sp*cl.z*.016;
        if (cl.x > .62) cl.x = -.62; if (cl.x < -.62) cl.x = .62;
        const s = sc(cl.z), sp = sprites[cl.i];
        const w = sp.width*.55*cl.s*s*(W/1440+.4), h = sp.height*.55*cl.s*s*(W/1440+.4);
        ctx.globalAlpha = cl.a*P.cloudA*worldA;
        ctx.drawImage(sp, pxOf(cl.x,cl.z)-w/2, vy+cl.dy*H*s-h*.5, w, h);
      }
      ctx.globalAlpha = 1;

      /* --- the bridge --- */
      if (worldA > .01){
        ctx.save(); ctx.globalAlpha = worldA;
        this._bridge(ctx, { cx, vy, W, H, t, zoom, P, rgba, mixC, kLight });
        ctx.restore();
      }

      /* --- weather --- */
      if (P.rain > .03){
        const wind = -.22 + Math.sin(t*.22)*.12;
        ctx.strokeStyle='rgba(200,220,240,1)'; ctx.lineCap='round';
        for (const d of drops){
          d.y += (0.010+d.z*.014)*P.rain; d.x += .002*wind;
          if (d.y > 1){ d.y = -.05; d.x = Math.random()*1.2-.1; }
          ctx.globalAlpha=(.12+d.z*.26)*P.rain*worldA;
          ctx.lineWidth=.6+d.z*.9;
          const len=(8+d.z*13);
          ctx.beginPath(); ctx.moveTo(d.x*W,d.y*H); ctx.lineTo(d.x*W-len*wind,d.y*H-len); ctx.stroke();
        }
        ctx.globalAlpha=1;
      }
      if (P.snow > .03){
        ctx.fillStyle='#f2f7ff';
        for (const f of flakes){
          f.sw+=f.swv; f.y+=f.v*P.snow; f.x+=Math.sin(f.sw)*.0003;
          if (f.y>1){ f.y=-.02; f.x=Math.random(); }
          ctx.globalAlpha=f.a*P.snow*worldA*(.6+.4*Math.sin(f.sw*2));
          ctx.beginPath(); ctx.arc(f.x*W,f.y*H,f.r,0,Math.PI*2); ctx.fill();
        }
        ctx.globalAlpha=1;
      }
      if (P.petals > .03){
        for (const pt of petals){
          pt.rot+=pt.rv; pt.y+=pt.v*P.petals; pt.x+=.0004+Math.sin(pt.rot*2)*.0002;
          if (pt.y>1||pt.x>1.05){ pt.y=-.02; pt.x=Math.random()-.05; }
          ctx.save(); ctx.translate(pt.x*W,pt.y*H); ctx.rotate(pt.rot);
          ctx.globalAlpha=pt.a*P.petals*worldA; ctx.fillStyle='#ffd9e0';
          ctx.beginPath(); ctx.ellipse(0,0,pt.s,pt.s*.62,0,0,Math.PI*2); ctx.fill();
          ctx.restore();
        }
        ctx.globalAlpha=1;
      }
      if (P.birds > .03 && worldA > .3){
        ctx.strokeStyle=`rgba(16,26,44,${.6*P.birds*worldA})`; ctx.lineWidth=1.4; ctx.lineCap='round';
        for (const b of birds){
          b.x+=b.v; b.fl+=b.flv; if (b.x>1.15){ b.x=-.15; b.y=rnd(.12,.3); }
          const f=Math.sin(b.fl)*b.s*.5, bx=b.x*W, by=b.y*H;
          ctx.beginPath();
          ctx.moveTo(bx-b.s,by+f); ctx.quadraticCurveTo(bx-b.s*.3,by-b.s*.3,bx,by);
          ctx.quadraticCurveTo(bx+b.s*.3,by-b.s*.3,bx+b.s,by+f); ctx.stroke();
        }
      }
      if (P.wish > .03 && worldA > .5){
        if (now > nextWish + t0){ nextWish += 9000 + Math.random()*8000;
          wish = { x:-.02, y:rnd(.05,.25), vx:.008, vy:.0024, life:0 }; }
        if (wish){
          wish.life++; wish.x+=wish.vx; wish.y+=wish.vy;
          const k=1-wish.life/70;
          if (k<=0 || wish.x>1.1) wish=null;
          else {
            const wx=wish.x*W, wy=wish.y*H, tx=wx-wish.vx*W*9, ty=wy-wish.vy*H*9;
            const gr=ctx.createLinearGradient(wx,wy,tx,ty);
            gr.addColorStop(0,`rgba(220,236,255,${.85*k})`); gr.addColorStop(1,'rgba(220,236,255,0)');
            ctx.strokeStyle=gr; ctx.lineWidth=1.3;
            ctx.beginPath(); ctx.moveTo(wx,wy); ctx.lineTo(tx,ty); ctx.stroke();
          }
        }
      }

      /* --- rising light wisps --- */
      for (const w of wisps){
        w.y -= w.v*H*.06; w.tw += w.twv;
        if (w.y < -.02){ w.y = 1.02; w.x = Math.random(); }
        const a=(Math.sin(w.tw)*.5+.5)*w.a*worldA;
        ctx.globalAlpha=a; ctx.fillStyle='#e8f2ff';
        const x=w.x*W+Math.sin((w.y*900+w.seed)/90)*14;
        ctx.beginPath(); ctx.arc(x,w.y*H,w.r,0,Math.PI*2); ctx.fill();
      }
      ctx.globalAlpha=1;

      /* --- warp streaks (the pull through the veil) --- */
      for (let i=streaks.length-1;i>=0;i--){
        const st = streaks[i];
        st.life++; st.d += st.v*(1.8-kWorld);
        const k = Math.sin(Math.min(1, st.life/st.max)*Math.PI);
        if (st.life >= st.max || st.d > 1.4){ streaks.splice(i,1); continue; }
        const vm = Math.max(W,H)*.72;
        const x1 = W/2 + Math.cos(st.a)*st.d*vm, y1 = H/2 + Math.sin(st.a)*st.d*vm*.8;
        const x2 = W/2 + Math.cos(st.a)*(st.d+.1+st.d*.3)*vm, y2 = H/2 + Math.sin(st.a)*(st.d+.1+st.d*.3)*vm*.8;
        const gr = ctx.createLinearGradient(x1,y1,x2,y2);
        gr.addColorStop(0,'rgba(225,238,255,0)');
        gr.addColorStop(.6,`rgba(225,238,255,${.5*k})`);
        gr.addColorStop(1,'rgba(225,238,255,0)');
        ctx.strokeStyle = gr; ctx.lineWidth = st.w;
        ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
      }

      /* --- the cloud rush --- */
      if (kRush > 0 && kRush < 1 && !entering){
        if (rushClouds.length < 34 && Math.random() < .65){
          rushClouds.push({ i:(Math.random()*5)|0,
            x:rnd(-.1,1.1), y:rnd(-.05,1.05), z:.02+Math.random()*.1, a:rnd(.5,.95), rot:rnd(-.3,.3) });
        }
      }
      for (let i=rushClouds.length-1;i>=0;i--){
        const rc = rushClouds[i];
        rc.z *= 1 + .04*(1.7-kRush);
        const sp = sprites[rc.i];
        const s = rc.z*7;
        const w = sp.width*s, h = sp.height*s;
        const x = W/2 + (rc.x-.5)*W*(1+rc.z*4), y = H*.5 + (rc.y-.5)*H*(1+rc.z*4);
        const fade = clamp01(2.2-rc.z*2.4) * clamp01(rc.z*14);
        if (rc.z > 2.4 || (kRush>=1 && fade<=.02)){ rushClouds.splice(i,1); continue; }
        ctx.save(); ctx.translate(x,y); ctx.rotate(rc.rot);
        ctx.globalAlpha = rc.a*fade*(1-.25*kWorld);
        ctx.drawImage(sp, -w/2, -h/2, w, h);
        ctx.restore();
      }
      ctx.globalAlpha = 1;

      /* --- spark bursts (ignition · title) --- */
      for (let i=sparks.length-1;i>=0;i--){
        const p = sparks[i];
        p.life++;
        if (p.life >= p.max){ sparks.splice(i,1); continue; }
        p.x += p.vx; p.y += p.vy; p.vx *= .97; p.vy = p.vy*.97 + .02;
        const k = 1 - p.life/p.max;
        ctx.globalAlpha = k;
        ctx.fillStyle = Math.random()<.2 ? '#ffffff' : '#dcecff';
        if (p.tw){ ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(Math.PI/4);
          ctx.fillRect(-p.r,-p.r,p.r*2,p.r*2); ctx.restore(); }
        else { ctx.beginPath(); ctx.arc(p.x,p.y,p.r*k+.3,0,Math.PI*2); ctx.fill(); }
      }
      ctx.globalAlpha = 1;

      /* --- entering: the gate floods the screen --- */
      if (entering){
        enterT += 1/60;
        const k = ease(enterT/1.2);
        const fg = ctx.createRadialGradient(cx,vy,0,cx,vy,Math.max(W,H)*(0.1+1.3*k));
        fg.addColorStop(0, `rgba(255,255,255,${.95*k})`);
        fg.addColorStop(.5, rgba(mixC([255,255,255],P.celGlow,.3), .8*k));
        fg.addColorStop(1, rgba(P.celGlow, 0));
        ctx.fillStyle = fg;
        ctx.fillRect(0,0,W,H);
      }

      this._raf = requestAnimationFrame(draw);
    };
    this._raf = requestAnimationFrame(draw);

    /* ---------- interaction ---------- */
    const cleanup = ()=>{
      cancelAnimationFrame(this._raf);
      this._timers.forEach(clearTimeout);
      removeEventListener('resize', onResize);
      el.remove();
    };
    const cross = ()=>{
      if (entering) return;
      entering = true;
      if (window.Sound) Sound.play('open');
      el.classList.add('entering');
      this._at(900, ()=>el.classList.add('done'));
      this._at(2200, cleanup);
    };
    const fastForward = ()=>{
      const t = (performance.now()-t0)/1000 + skipTo;
      if (t < T_TITLE){
        skipTo += T_TITLE - t;
        rushClouds.length = 0; streaks.length = 0;
        this._timers.forEach(clearTimeout); this._timers = [];
        seal.classList.add('draw'); ignite(); sparks.length = 0;
        logoShow(); enterShow();
      }
    };
    el.querySelector('.in-skip').addEventListener('click', (e)=>{ e.stopPropagation(); fastForward(); });
    el.addEventListener('click', ()=>{
      const t = (performance.now()-t0)/1000 + skipTo;
      if (t < T_TITLE) fastForward(); else cross();
    });
    document.addEventListener('keydown', function esc(e){
      if (!document.getElementById('introRoot')){ document.removeEventListener('keydown', esc); return; }
      if (e.key === 'Escape'){ fastForward(); }
      if (e.key === 'Enter' || e.key === ' '){ const t=(performance.now()-t0)/1000+skipTo; t<Intro.T_TITLE?fastForward():cross(); }
    });
  },

  /* a column of the world — Greek (fluted, volute capital) or domed */
  _tower(ctx, c, env){
    const { pxOf, sc, vy, W, H, t, P, rgba, mixC, kLight } = env;
    const s = sc(c.z);
    const x = pxOf(c.x, c.z);
    const w = c.w*W*s, h = c.h*H*.62*s;
    const bob = Math.sin(t*.35 + c.seed)*3*c.z;
    const base = vy + H*.02 + c.z*H*.05 + bob;
    const top = base - h;
    const lit = c.x < 0 ? 1 : -1;
    const haze = (1 - c.z) * .6;
    const fillC = mixC(P.towerFill, P.sky[2], haze);
    const litC = mixC(P.towerLit, [255,255,255], c.z * .2);
    // shaft
    ctx.fillStyle = rgba(fillC, .6 + .35*c.z);
    ctx.beginPath();
    ctx.moveTo(x-w*.5, base+H*.1); ctx.lineTo(x-w*.44, top);
    ctx.lineTo(x+w*.44, top); ctx.lineTo(x+w*.5, base+H*.1);
    ctx.closePath(); ctx.fill();
    // rim light toward the gate
    const sg = ctx.createLinearGradient(x-w/2,0,x+w/2,0);
    if (lit>0){ sg.addColorStop(0, rgba(fillC,0)); sg.addColorStop(1, rgba(litC,.32+.26*kLight)); }
    else { sg.addColorStop(0, rgba(litC,.32+.26*kLight)); sg.addColorStop(1, rgba(fillC,0)); }
    ctx.fillStyle = sg;
    ctx.fillRect(x-w/2, top, w, h+H*.1);
    // fluting — carved vertical channels
    if (c.z > .35){
      ctx.strokeStyle = rgba(mixC(fillC,[0,0,0],.4), .5);
      ctx.lineWidth = Math.max(.6, w*.03);
      for (let i=1;i<=4;i++){
        const fx = x - w*.5 + w*i/5;
        ctx.beginPath(); ctx.moveTo(fx, top + h*.06); ctx.lineTo(fx, base + H*.08); ctx.stroke();
      }
    }
    // ring bands
    ctx.fillStyle = rgba(mixC(fillC,[0,0,0],.35), .6);
    for (let i=1;i<=3;i++) ctx.fillRect(x-w*.56, top+h*.24*i, w*1.12, Math.max(1.5,h*.012));
    if (c.greek){
      // volute capital — abacus, echinus, two scrolls
      ctx.fillStyle = rgba(mixC(fillC,litC,.3), .95);
      ctx.fillRect(x-w*.74, top-h*.03, w*1.48, Math.max(3,h*.03));            // abacus
      ctx.fillRect(x-w*.62, top, w*1.24, Math.max(2.5,h*.022));               // echinus
      ctx.strokeStyle = rgba(litC,.5); ctx.lineWidth = Math.max(1, w*.045);
      for (const side of [-1,1]){                                            // volutes
        ctx.beginPath(); ctx.arc(x+side*w*.58, top+h*.012, Math.max(2,w*.11), 0, Math.PI*2); ctx.stroke();
      }
      // pediment spire
      if (c.spire){
        ctx.strokeStyle = rgba(litC,.55); ctx.lineWidth = Math.max(1, w*.05);
        ctx.beginPath(); ctx.moveTo(x, top-h*.03); ctx.lineTo(x, top-h*.13); ctx.stroke();
        ctx.fillStyle = rgba(mixC(litC,[255,255,255],.5),1);
        ctx.globalAlpha = .5 + Math.sin(t*2 + x)*.3;
        ctx.beginPath(); ctx.arc(x, top-h*.13, Math.max(1.4,w*.06), 0, Math.PI*2); ctx.fill();
        ctx.globalAlpha = 1;
      }
    } else {
      ctx.fillStyle = rgba(mixC(fillC,litC,.2), .9);
      ctx.fillRect(x-w*.68, top-h*.02, w*1.36, Math.max(2.5,h*.028));
      if (c.dome){
        const dg = ctx.createLinearGradient(x, top-w*.8, x, top);
        dg.addColorStop(0, rgba(litC,.55+.25*kLight)); dg.addColorStop(1, rgba(fillC,1));
        ctx.fillStyle = dg;
        ctx.beginPath(); ctx.arc(x, top-h*.01, w*.62, Math.PI, 0); ctx.fill();
      }
      if (c.spire){
        const sy = top - (c.dome ? w*.62 : 0);
        ctx.strokeStyle = rgba(litC,.55); ctx.lineWidth = Math.max(1, w*.05);
        ctx.beginPath(); ctx.moveTo(x,sy); ctx.lineTo(x,sy-h*.1); ctx.stroke();
        ctx.fillStyle = rgba(mixC(litC,[255,255,255],.5),1);
        ctx.globalAlpha = .5 + Math.sin(t*2 + x)*.3;
        ctx.beginPath(); ctx.arc(x, sy-h*.1, Math.max(1.4,w*.06), 0, Math.PI*2); ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
    // arched windows glowing
    if (P.winGlow > .03 && c.z > .3){
      ctx.fillStyle = rgba(mixC(litC,[255,224,180],.35), P.winGlow*.7);
      const ww = Math.max(1.2,w*.09), wh = Math.max(3,h*.05);
      for (let r=0;r<3;r++) for (let cc=0;cc<2;cc++){
        const wx = x-w*.16+cc*w*.32-ww/2, wy = top+h*.1+r*h*.14;
        ctx.beginPath();
        ctx.moveTo(wx,wy+wh); ctx.lineTo(wx,wy+wh*.35);
        ctx.arc(wx+ww/2, wy+wh*.35, ww/2, Math.PI, 0);
        ctx.lineTo(wx+ww,wy+wh); ctx.closePath(); ctx.fill();
      }
    }
  },

  /* the carved bridge — flowing seams, fret ticks, diamond inlay, arched rails */
  _bridge(ctx, env){
    const { cx, vy, W, H, t, zoom, P, rgba, mixC, kLight } = env;
    const nearHalf = W*.27*zoom, farHalf = W*.008;
    const bottom = H+24;
    const py = p=>vy+(bottom-vy)*p*p;
    const phx = p=>farHalf+(nearHalf-farHalf)*p*p;
    const deckHi = mixC(P.sky[3], [255,255,255], .2);
    const deckLo = mixC(P.sky[0], [0,0,0], .35);
    // slab
    const bg = ctx.createLinearGradient(0,vy,0,bottom);
    bg.addColorStop(0, rgba(deckHi, .35*kLight+.2));
    bg.addColorStop(.18, rgba(mixC(P.sky[1],P.sky[2],.5),1));
    bg.addColorStop(1, rgba(deckLo,1));
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(cx-nearHalf,bottom); ctx.lineTo(cx-farHalf,vy);
    ctx.lineTo(cx+farHalf,vy); ctx.lineTo(cx+nearHalf,bottom);
    ctx.closePath(); ctx.fill();
    // edges — double carved line
    for (const m of [1, .9]){
      ctx.strokeStyle = rgba(P.towerLit, (m===1?.34:.18)+.3*kLight*m); ctx.lineWidth = m===1?1.3:.8;
      ctx.beginPath(); ctx.moveTo(cx-nearHalf*m,bottom); ctx.lineTo(cx-farHalf,vy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx+nearHalf*m,bottom); ctx.lineTo(cx+farHalf,vy); ctx.stroke();
    }
    const walk = t*.085;
    // fret ticks flowing along both borders (the carved meander)
    ctx.strokeStyle = rgba(mixC(P.towerLit,[255,255,255],.2),.5);
    for (let i=0;i<26;i++){
      const p = ((i/26 + walk*1.04)%1);
      const y = py(p), hx = phx(p);
      const tick = Math.max(1.5, 7*p);
      ctx.globalAlpha = Math.min(1,p*2.4)*.55;
      ctx.lineWidth = Math.max(.5, 1.4*p);
      for (const side of [-1,1]){
        const x = cx + side*hx*.95;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - side*tick, y); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    // deck seams flowing toward the camera
    ctx.strokeStyle = rgba(mixC(P.towerLit,P.sky[0],.4),.5);
    for (let i=0;i<12;i++){
      const p = ((i/12 + walk)%1);
      const y = py(p), hx = phx(p);
      ctx.globalAlpha = Math.min(1,p*2.2)*.5;
      ctx.lineWidth = Math.max(.6,2.4*p);
      ctx.beginPath(); ctx.moveTo(cx-hx*.92,y); ctx.lineTo(cx+hx*.92,y); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // center inlay: flowing diamonds, gleaming toward the gate
    ctx.strokeStyle = rgba(mixC(P.towerLit,[255,255,255],.4), .25+.35*kLight);
    for (let i=0;i<9;i++){
      const p = ((i/9 + walk*.8)%1);
      const y = py(p), d = Math.max(1.6, 10*p);
      ctx.globalAlpha = Math.min(1,p*2.4)*.85;
      ctx.lineWidth = Math.max(.6,1.6*p);
      ctx.beginPath();
      ctx.moveTo(cx, y-d); ctx.lineTo(cx+d*.55, y); ctx.lineTo(cx, y+d); ctx.lineTo(cx-d*.55, y);
      ctx.closePath(); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // glowing center guide-line
    const gl = ctx.createLinearGradient(0,vy,0,bottom);
    gl.addColorStop(0, rgba([255,255,255],.5*kLight)); gl.addColorStop(1, rgba(P.towerLit,0));
    ctx.strokeStyle = gl; ctx.lineWidth = Math.max(1, 2.6*zoom-2);
    ctx.beginPath(); ctx.moveTo(cx,vy); ctx.lineTo(cx,bottom); ctx.stroke();
    // railings: posts + sagging arcs + glowing caps
    const posts = [];
    for (let i=0;i<9;i++) posts.push(((i/9 + walk*.9)%1));
    posts.sort((a,b)=>a-b);
    for (const side of [-1,1]){
      ctx.strokeStyle = rgba(mixC(P.towerLit,P.towerFill,.4),.8);
      for (let i=0;i<posts.length-1;i++){
        const p1=posts[i], p2=posts[i+1];
        if (p2-p1 > .5) continue;
        const y1=py(p1), y2=py(p2);
        const x1=cx+side*phx(p1), x2=cx+side*phx(p2);
        const ph1=Math.max(3,H*.075*p1*p1), ph2=Math.max(3,H*.075*p2*p2);
        ctx.globalAlpha = Math.min(1,p1*2.2)*.7;
        ctx.lineWidth = Math.max(.6,2*p1);
        ctx.beginPath(); ctx.moveTo(x1,y1-ph1);
        ctx.quadraticCurveTo((x1+x2)/2, ((y1-ph1)+(y2-ph2))/2 + 8*p2, x2, y2-ph2);
        ctx.stroke();
      }
      for (const p of posts){
        const y=py(p), hx=phx(p);
        const ph=Math.max(3,H*.075*p*p);
        const alpha=Math.min(1,p*2.4);
        const x=cx+side*hx;
        ctx.globalAlpha=alpha*.9;
        ctx.strokeStyle=rgba(mixC(P.towerFill,[0,0,0],.2),1); ctx.lineWidth=Math.max(1,4.5*p);
        ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x,y-ph); ctx.stroke();
        ctx.fillStyle=rgba(mixC(P.towerLit,[255,255,255],.55),1);
        ctx.globalAlpha=alpha*(.5+.4*Math.sin(t*2.2+p*31+side));
        ctx.beginPath(); ctx.arc(x,y-ph,Math.max(1.2,2.8*p),0,Math.PI*2); ctx.fill();
      }
    }
    ctx.globalAlpha=1;
    // fog rolling over the deck
    const puff=(x,y,r,a)=>{ const g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0, rgba(P.cloudHi,a)); g.addColorStop(1, rgba(P.cloudHi,0));
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill(); };
    puff(cx-W*.3+Math.sin(t*.3)*W*.04, H*.97, W*.3, .10*P.cloudA+.05);
    puff(cx+W*.34+Math.cos(t*.24)*W*.04, H*1.0, W*.34, .10*P.cloudA+.05);
    puff(cx+Math.sin(t*.18)*W*.05, H*1.06, W*.5, .08*P.cloudA+.05);
  }
};
window.Intro = Intro;
