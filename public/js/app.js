/* ===========================================================
   Zoi — app controller: routing, theme, reminders, init
   =========================================================== */
const App = {
  view: 'dashboard',
  search: '',

  init(){
    Store.setUser(null); Store.load();          // base/guest data for theming the login screen
    setLang(Store.data.settings.lang || 'en');
    this.applyTheme();
    this.injectIcons(document);
    this.applyLang();
    this.bindChrome();
    this.startReminderLoop();
    this.tickDate();
    this.updateNotifBtn();
    Sky.start();                                 // the living skyworld canvas
    this.applyTheme();                           // re-apply — 'auto' follows the sky's daylight
    // flush pending cloud writes when the tab is hidden / closed
    document.addEventListener('visibilitychange', ()=>{
      if (document.visibilityState==='hidden') Store.flushNow();
      else { Store.pull(); if (window.Disk) Disk.sync('focus'); }   // catch up on edits from other devices
    });
    window.addEventListener('pagehide', ()=>Store.flushNow());
    window.addEventListener('focus', ()=>{ Store.pull(); if (window.Disk) Disk.sync('focus'); });
    window.addEventListener('online', ()=>Store.flushNow());
    setInterval(()=>{ if (document.visibilityState==='visible') Store.pull(); }, 45000);
    Auth.start();                                // boots the app (session / guest / cloud) or shows login
    this.setUpInstall();
  },

  /* Website only: works offline after the first visit, and can be installed
     on a phone or computer. Not in the Mac app (it has its own files). To try
     it on a local server, set localStorage zoi.sw = 1. */
  setUpInstall(){
    window.addEventListener('beforeinstallprompt', (e)=>{
      e.preventDefault(); this.installPrompt = e;
      const ip = document.getElementById('installPanel');
      if (ip && window.Views && Views.settings) ip.innerHTML = Views.settings.installPanel();
    });
    window.addEventListener('appinstalled', ()=>{ this.installPrompt = null; });
    if (!('serviceWorker' in navigator) || window.zoiDesktop || !/^https?:$/.test(location.protocol)) return;
    // Only the static site (GitHub Pages) works offline. A Zoi server keeps its
    // old behaviour, so a signed-in account never opens from a stale copy.
    const mode = document.querySelector('meta[name="zoi-mode"]');
    if ((mode && mode.content) !== 'static' && localStorage.getItem('zoi.sw') !== '1') return;
    const css = document.querySelector('link[href*="styles.css"]');
    const v = ((css && css.getAttribute('href').match(/v=([^&]+)/)) || [])[1] || 'dev';
    const go = ()=>navigator.serviceWorker.register('sw.js?v=' + encodeURIComponent(v)).catch(()=>{});
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once:true });
  },

  hideSplash(){ const s=document.getElementById('bootSplash'); if(s){ s.classList.add('hide'); setTimeout(()=>s.remove(), 400); } },

  // start the app for a given user (null = guest) — LOCAL mode
  bootApp(email){
    Auth.hideLogin();
    this.hideSplash();
    Store.goLocal();
    Store.setUser(email); Store.load();
    setLang(Store.data.settings.lang || 'en');
    this.applyTheme();
    this.applyLang();
    this.updateUserChip();
    Intro.maybePlay();
    this.go('dashboard');
    Disk.init().catch(()=>{});            // mirror to the data file / folder, merge other devices' changes
    if (window.Reminders) Reminders.schedule();
  },

  // start the app for a signed-in server account — CLOUD mode (cross-device sync)
  async bootCloud(user){
    Auth.hideLogin();
    this.hideSplash();
    // Only a successful read counts as "the server's document". A failed read
    // must never be mistaken for an empty account — that used to push defaults
    // over the real data. Offline, we work from the local mirror instead.
    let fetched = null;
    try { fetched = await Api.getData(); } catch(e){ /* offline / server hiccup */ }
    if (fetched) Store.adoptCloud(user, fetched.data, fetched.updatedAt);
    else { Store.adoptOffline(user); toast('Offline — your changes will sync when the connection returns', 'warn'); }
    // personalize the greeting from the account name if it's still the default
    const dn = Store.data.settings.name;
    if (!dn || dn === 'there'){ Store.data.settings.name = (user.name || user.email || 'there').split(' ')[0]; Store.save(); }
    setLang(Store.data.settings.lang || 'en');
    this.applyTheme();
    this.applyLang();
    this.updateUserChip();
    Intro.maybePlay();
    this.go('dashboard');
  },

  updateUserChip(){
    const u = Auth.current();
    const local = Store.data && Store.data.settings && Store.data.settings.name;
    const name = u ? (u.name || u.email) : (local && local !== 'there' ? local : 'Zoi');
    const nm=document.getElementById('userName'), av=document.getElementById('userAv'), act=document.getElementById('userAct');
    if (nm) nm.textContent = name;
    if (av) av.textContent = (name||'G').trim().charAt(0).toUpperCase();
    if (act){
      if (Store.cloud){
        const s = Store.syncState;
        act.textContent = s==='saving'?'Saving…' : s==='error'?'Offline — retrying' : 'Synced ✓';
      } else {
        act.textContent = u ? t('auth.account') : (Api.online ? t('auth.signin') : t('auth.onDevice'));
      }
    }
  },
  updateSyncBadge(){ this.updateUserChip(); },

  // fill static [data-i18n] chrome + document lang
  applyLang(){
    setLang(Store.data.settings.lang || 'en');
    document.documentElement.lang = getLang();
    document.querySelectorAll('[data-i18n]').forEach(el=>{ el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-ph]').forEach(el=>{ el.placeholder = t(el.dataset.i18nPh); });
    const vt = document.getElementById('viewTitle'); if (vt) vt.textContent = t('nav.'+this.view);
  },

  // replace any [data-ico] element's contents with its SVG icon
  injectIcons(scope){
    (scope||document).querySelectorAll('[data-ico]').forEach(el=>{
      if (el._iconed && el._iconName===el.dataset.ico) return;
      el.innerHTML = Icon.svg(el.dataset.ico);
      el._iconed = true; el._iconName = el.dataset.ico;
    });
  },

  bindChrome(){
    const overlay = document.getElementById('menuOverlay');
    const nav = document.getElementById('nav');
    nav.addEventListener('click', e=>{
      const b = e.target.closest('.nav-item'); if(!b) return;
      this.go(b.dataset.view);
    });
    overlay.addEventListener('click', e=>{
      const b = e.target.closest('.nav-item');
      if (b){ this.go(b.dataset.view); overlay.classList.remove('open'); return; }
      if (e.target === overlay) overlay.classList.remove('open');
    });
    document.getElementById('menuToggle').addEventListener('click',()=>overlay.classList.add('open'));
    document.getElementById('menuClose').addEventListener('click',()=>overlay.classList.remove('open'));
    document.addEventListener('keydown', e=>{ if (e.key==='Escape') overlay.classList.remove('open'); });
    const home = document.getElementById('brandHome');
    if (home) home.addEventListener('click',()=>this.go('dashboard'));
    this.startCursorHalo();
    this.watchIdle();

    const search = document.getElementById('globalSearch');
    search.addEventListener('input', e=>{
      this.search = e.target.value;
      // route searchable views; if on dashboard/settings jump to tasks when searching
      if (['tasks','habits','thoughts','notes','selfcare'].includes(this.view)) this.renderView();
      else if (this.search) this.go('tasks');
    });

    document.getElementById('notifBtn').addEventListener('click', ()=>this.maybeRequestNotif(true));

    const host = document.getElementById('viewHost');
    host.addEventListener('scroll', ()=>this.updateScrollCue(), {passive:true});
    const cue = document.getElementById('scrollCue');
    if (cue) cue.addEventListener('click', ()=>{
      host.scrollBy({ top: Math.round(host.clientHeight*0.82), behavior:'smooth' });
    });
    window.addEventListener('resize', ()=>this.updateScrollCue());

    const chip = document.getElementById('userChip');
    if (chip) chip.addEventListener('click', ()=>this.go('settings'));

    const palBtn = document.getElementById('palBtn');
    if (palBtn) palBtn.addEventListener('click', ()=>Palette.toggle());
    const fp = document.getElementById('focusPill');
    if (fp) fp.addEventListener('click', ()=>this.go('focus'));
  },

  /* decorative trailing halo — native cursor stays */
  startCursorHalo(){
    const c = document.getElementById('cursorHalo');
    if (!c || matchMedia('(hover: none)').matches) return;
    let tx=-100, ty=-100, x=-100, y=-100, shown=false;
    addEventListener('pointermove', e=>{
      tx=e.clientX; ty=e.clientY;
      if (!shown){ shown=true; c.classList.add('on'); x=tx; y=ty; }
    }, {passive:true});
    addEventListener('pointerdown', ()=>c.classList.add('press'));
    addEventListener('pointerup', ()=>c.classList.remove('press'));
    // only animates while catching up with the pointer, then goes quiet
    let raf = 0;
    const step = ()=>{
      x += (tx-x)*.16; y += (ty-y)*.16;
      c.style.transform = `translate(${x}px,${y}px)`;
      raf = (Math.abs(tx-x) > .3 || Math.abs(ty-y) > .3) ? requestAnimationFrame(step) : 0;
    };
    addEventListener('pointermove', ()=>{ if (!raf) raf = requestAnimationFrame(step); }, {passive:true});
  },

  // Pause decorative motion while Zoi isn't the window you're using.
  watchIdle(){
    const set = (idle)=>{ document.documentElement.classList.toggle('zoi-idle', idle); if (window.Sky) Sky.setIdle(idle); };
    addEventListener('blur', ()=>set(true));
    addEventListener('focus', ()=>set(false));
    document.addEventListener('visibilitychange', ()=>set(document.hidden || !document.hasFocus()));
    set(document.hidden || !document.hasFocus());
  },

  go(view){
    this.view = view;
    document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active', b.dataset.view===view));
    document.getElementById('viewTitle').textContent = t('nav.'+view);
    this.renderView();
    document.getElementById('viewHost').scrollTop = 0;
  },

  renderView(){
    const host = document.getElementById('viewHost');
    const v = Views[this.view];
    if (!v){ host.innerHTML = '<div class="empty">Unknown view</div>'; return; }
    const searchable = ['tasks','habits','thoughts','notes','selfcare'].includes(this.view);
    v.render(host, searchable ? this.search : '');
    this.injectIcons(host);
    this.animateCounts(host);
    this.updateGlobalStreak();
    Game.sync();
    requestAnimationFrame(()=>this.updateScrollCue());
  },

  // another device's changes were merged in: re-render, but never yank the
  // view out from under someone mid-typing — wait until they leave the field
  refreshFromSync(){
    const a = document.activeElement;
    const typing = a && (a.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName));
    const modal = document.getElementById('modalRoot');
    if (typing || (modal && modal.classList.contains('open'))){
      if (!this._syncDeferred){
        this._syncDeferred = true;
        document.addEventListener('focusout', ()=>{ this._syncDeferred = false; setTimeout(()=>this.refreshFromSync(), 0); }, { once:true });
      }
      return;
    }
    this.updateGlobalStreak();
    this.renderView();
  },

  // re-render current view in place (after data change)
  refresh(){
    // if in habit detail, keep it; detect by presence of backBtn
    if (this.view==='habits' && document.getElementById('backBtn')){
      // we're in a detail view; can't easily know id — just re-render list is fine,
      // but better: leave detail as-is. Simplest: re-render list.
      this.renderView();
    } else {
      this.renderView();
    }
  },

  updateGlobalStreak(){
    const habits = Store.habits();
    const best = habits.reduce((m,h)=>Math.max(m, HabitLogic.currentStreak(h)), 0);
    document.getElementById('globalStreakVal').textContent = best;
  },

  tickDate(){
    document.getElementById('dateLabel').textContent = new Date().toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});
  },

  /* ---------------- Theme ---------------- */
  applyTheme(){
    const s = Store.data.settings;
    // v6 migration — adopt the living sky + clock-following theme once
    if (s.sky === undefined){ s.sky = 'auto'; if (s.theme === 'dark') s.theme = 'auto'; }
    let a = s.accent || '#8fd4ff', b = s.accent2 || '#4d7cff';
    // old default accent pairs (v2 purple, v3 gold) migrate to the v4 cinema blues
    if ((a === '#7c5cff' && b === '#4ad6c8') || (a === '#e3c27e' && b === '#9db8ff')){
      a = '#8fd4ff'; b = '#4d7cff'; s.accent = a; s.accent2 = b;
    }
    document.documentElement.style.setProperty('--accent', a);
    document.documentElement.style.setProperty('--accent-2', b);
    document.body.classList.toggle('anim-off', s.animations === false);
    document.body.classList.toggle('no-ambient', s.ambient === false);
    // let the sky re-resolve its scene + re-tint the UI vars first,
    // so 'auto' theme reads the fresh scene's daylight
    if (window.Sky && Sky._cv){
      Sky.refresh();
      const sc = Sky.SCENES[Sky._sceneName];
      if (sc) Sky._applyUi(sc.ui);
    }
    const light = s.theme === 'light' || (s.theme === 'auto' && window.Sky && Sky.isDaylight());
    document.body.classList.toggle('light', light);
  },

  // count-up animation for .count[data-to] elements
  animateCounts(scope){
    const els = (scope||document).querySelectorAll('.count[data-to]');
    const reduce = document.body.classList.contains('anim-off');
    els.forEach(el=>{
      const to = +el.dataset.to || 0, suf = el.dataset.suffix || '';
      if (reduce){ el.textContent = to + suf; return; }
      const dur = 900, t0 = performance.now();
      el.textContent = '0' + suf;
      const step = (t)=>{ const p = Math.min(1,(t-t0)/dur); const e = 1-Math.pow(1-p,3); el.textContent = Math.round(to*e)+suf; if(p<1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  },

  // show/animate the SVG scroll cue when content overflows on the dashboard
  updateScrollCue(){
    const cue = document.getElementById('scrollCue');
    const host = document.getElementById('viewHost');
    if (!cue || !host) return;
    const overflow = host.scrollHeight - host.clientHeight > 80;
    const show = this.view==='dashboard' && overflow && host.scrollTop < 40;
    cue.classList.toggle('show', show);
  },

  /* ---------------- Notifications & reminders ---------------- */
  updateNotifBtn(){
    const btn = document.getElementById('notifBtn');
    const on = window.zoiDesktop || (typeof Notification!=='undefined' && Notification.permission==='granted');
    btn.classList.toggle('on', !!on);
  },
  async maybeRequestNotif(explicit=false){
    if (window.zoiDesktop){
      const r = await zoiDesktop.notifyRequest().catch(()=>'error');
      if (r === 'granted') toast(t('rem.onSystem'), 'success', 'bell');
      else if (explicit) toast(t('rem.onPanel'), 'success', 'bell');
      this.updateNotifBtn(); return true;
    }
    if (typeof Notification==='undefined'){ if(explicit) toast('Notifications not supported here','warn'); return false; }
    if (Notification.permission==='granted'){ if(explicit) toast('Reminders are on 🔔','success'); this.updateNotifBtn(); return true; }
    if (Notification.permission==='denied'){ if(explicit) toast('Notifications blocked in browser settings','warn'); return false; }
    try{
      const p = await Notification.requestPermission();
      this.updateNotifBtn();
      if (p==='granted'){ toast('Reminders enabled 🔔','success'); return true; }
      else { if(explicit) toast('Reminders not enabled','warn'); return false; }
    }catch(e){ return false; }
  },

  notify(title, body){
    // the Mac app delivers reminders itself (banner + sound), even with the window closed
    if (window.zoiDesktop) return;
    // in-app toast always
    toast(`${title} — ${body}`, 'warn', 'bell');
    if (typeof Notification!=='undefined' && Notification.permission==='granted'){
      try{ new Notification(title, { body, tag:title+body }); }catch(e){}
    }
  },

  startReminderLoop(){
    const check = ()=>{
      const now = Date.now();
      let changed = false;
      // thought reminders
      Store.data.thoughts.forEach(t=>{
        if (t.reminderAt && !t.reminded && !t.resolved && t.reminderAt <= now){
          t.reminded = true; changed = true;
          this.notify('Parked thought', t.text.slice(0,120));
        }
      });
      // habit reminders (once per day, if not yet complete)
      const today = D.today();
      const hm = `${String(new Date().getHours()).padStart(2,'0')}:${String(new Date().getMinutes()).padStart(2,'0')}`;
      Store.habits().forEach(h=>{
        if (!h.reminderTime) return;
        if (!HabitLogic.wantsReminder(h, new Date())) return;
        const flagKey = `notified:${h.id}:${today}`;
        if (h.reminderTime===hm && !this._notifFlags) this._notifFlags={};
        if (h.reminderTime===hm && this._notifFlags && !this._notifFlags[flagKey] && !HabitLogic.isComplete(h, today)){
          (this._notifFlags = this._notifFlags||{})[flagKey]=true;
          this.notify(h.name, "Time for your habit — don't break the streak.");
        }
      });
      if (changed){ Store.save(); if (this.view==='thoughts') this.renderView(); }
    };
    check();
    setInterval(check, 30000); // every 30s
    setInterval(()=>{ if (window.Reminders) Reminders.schedule(); }, 60 * 60 * 1000);   // roll the 7-day window forward
  }
};
window.App = App;

document.addEventListener('DOMContentLoaded', ()=>App.init());
