/* ===========================================================
   Zoi — Settings
   =========================================================== */
const ACCENTS = [
  {a:'#8fd4ff', b:'#4d7cff', name:'Ice'},
  {a:'#ff4655', b:'#ff8a70', name:'Crimson'},
  {a:'#c9d4e0', b:'#7d93ab', name:'Silver'},
  {a:'#6ee2f2', b:'#3f8fd6', name:'Lagoon'},
  {a:'#57d9a3', b:'#2eb87e', name:'Neo Mint'},
  {a:'#ffb45c', b:'#ff6f4d', name:'Sunset'}
];

Views.settings = {
  render(host){
    const s = Store.data.settings;
    const notifOn = typeof Notification!=='undefined' && Notification.permission==='granted';
    const stats = {
      habits: Store.habits(true).length,
      thoughts: Store.data.thoughts.length,
      notes: Store.data.notes.length,
      logs: Object.values(Store.data.logs).reduce((a,m)=>a+Object.keys(m).length,0)
    };
    host.innerHTML = `
      <div class="section-head"><div><h2>${t('set.title')}</h2><div class="sub">${t('set.subtitle')}</div></div></div>
      <div class="settings-grid">
        ${Api.online ? `<div class="card acct-card" style="grid-column:1/-1">
          <h4 class="card-title">${Icon.svg('user',{size:14})} ${t('auth.account')}</h4>
          ${this.accountCard()}
        </div>` : ''}

        <div class="card">
          <h4 class="card-title">${Icon.svg('user',{size:14})} ${t('set.profile')}</h4>
          <label class="field"><span>${t('set.yourName')}</span><input class="input" id="setName" value="${escapeHtml(s.name||'')}" placeholder="${t('set.namePh')}"/></label>
          <label class="field"><span>${t('set.weekStart')}</span>
            <div class="seg" id="weekSeg"><button data-w="0" class="${s.weekStart===0?'sel':''}">${t('set.sunday')}</button><button data-w="1" class="${s.weekStart===1?'sel':''}">${t('set.monday')}</button></div>
          </label>
        </div>

        <div class="card">
          <h4 class="card-title">${Icon.svg('palette',{size:14})} ${t('set.appearance')}</h4>
          <label class="field"><span>${t('set.theme')}</span>
            <div class="seg" id="themeSeg"><button data-th="auto" class="${s.theme==='auto'?'sel':''}">${Icon.svg('sunrise',{size:14})} ${t('set.themeAuto')}</button><button data-th="dark" class="${s.theme!=='light'&&s.theme!=='auto'?'sel':''}">${Icon.svg('moon',{size:14})} ${t('set.dark')}</button><button data-th="light" class="${s.theme==='light'?'sel':''}">${Icon.svg('sun',{size:14})} ${t('set.light')}</button></div>
          </label>
          <label class="field"><span>${t('set.sky')}</span>
            <div class="sky-pick" id="skyPick">
              ${Sky.ORDER.map(k=>`<button class="chip ${(s.sky||'auto')===k?'active':''}" data-sky="${k}">${t('sky.'+k)}</button>`).join('')}
            </div>
            <p style="color:var(--muted);font-size:12px;margin:10px 0 0">${t('set.skySub')}</p>
          </label>
          <label class="field" style="margin-bottom:0"><span>${t('set.language')}</span>
            <select class="select" id="langSel">${Object.keys(LANG_LABELS).map(l=>`<option value="${l}" ${getLang()===l?'selected':''}>${LANG_LABELS[l]}</option>`).join('')}</select>
          </label>
        </div>

        <div class="card">
          <h4 class="card-title">${Icon.svg('palette',{size:14})} ${t('set.accent')}</h4>
          <div class="accent-swatches" id="accentPick">
            ${ACCENTS.map(c=>`<div class="swatch ${s.accent===c.a?'active':''}" data-a="${c.a}" data-b="${c.b}" title="${c.name}" style="background:linear-gradient(135deg,${c.a},${c.b})"></div>`).join('')}
          </div>
          <p style="color:var(--muted);font-size:13px;margin-top:14px">${t('set.accentNote')}</p>
        </div>

        <div class="card">
          <h4 class="card-title">${Icon.svg('sparkles',{size:14})} ${t('set.experience')}</h4>
          <div class="toggle-row">
            <div><div style="font-weight:600">${t('set.motion')}</div><div style="color:var(--muted);font-size:12.5px">${t('set.motionSub')}</div></div>
            <div class="switch ${s.animations!==false?'on':''}" id="animSwitch" role="switch" tabindex="0"></div>
          </div>
          <div class="toggle-row">
            <div><div style="font-weight:600">${t('set.ambient')}</div><div style="color:var(--muted);font-size:12.5px">${t('set.ambientSub')}</div></div>
            <div class="switch ${s.ambient!==false?'on':''}" id="ambientSwitch" role="switch" tabindex="0"></div>
          </div>
          <div class="toggle-row">
            <div><div style="font-weight:600">${t('set.sound')}</div><div style="color:var(--muted);font-size:12.5px">${t('set.soundSub')}</div></div>
            <div class="switch ${s.sound!==false?'on':''}" id="soundSwitch" role="switch" tabindex="0"></div>
          </div>
          <div class="toggle-row">
            <div><div style="font-weight:600">${t('set.intro')}</div><div style="color:var(--muted);font-size:12.5px">${t('set.introSub')}</div></div>
            <div class="switch ${s.intro!==false?'on':''}" id="introSwitch" role="switch" tabindex="0"></div>
          </div>
          <button class="btn sm" id="replayIntro" style="margin-top:14px">${Icon.svg('film',{size:14})} ${t('set.replayIntro')}</button>
        </div>

        <div class="card">
          <h4 class="card-title">${Icon.svg('target',{size:14})} ${t('set.goals')}</h4>
          <div class="grid-2">
            <label class="field" style="margin:0"><span>${t('set.waterGoal')}</span><input class="input" id="goalWater" type="number" min="0" step="100" value="${s.waterGoal||2500}"/></label>
            <label class="field" style="margin:0"><span>${t('set.calorieGoal')}</span><input class="input" id="goalCal" type="number" min="0" step="50" value="${s.calorieGoal||2200}"/></label>
          </div>
          <label class="field" style="margin:12px 0 0"><span>${t('set.proteinGoal')}</span><input class="input" id="goalProt" type="number" min="0" step="5" value="${s.proteinGoal||100}"/></label>
        </div>

        <div class="card">
          <h4 class="card-title">${Icon.svg('bell',{size:14})} ${t('set.reminders')}</h4>
          <div class="toggle-row">
            <div><div style="font-weight:600">${t('set.notifs')}</div><div style="color:var(--muted);font-size:12.5px">${t('set.notifsSub')}</div></div>
            <button class="btn sm ${notifOn?'primary':''}" id="enableNotif">${notifOn?t('set.enabled'):t('set.enable')}</button>
          </div>
          <p style="color:var(--faint);font-size:12px;margin:12px 0 0">${t('set.notifsInApp')}</p>
        </div>

        <div class="card data-card" style="grid-column:1/-1">
          <h4 class="card-title">${Icon.svg('database',{size:14})} ${t('set.data')}</h4>
          <p class="data-counts">${t('set.dataCounts',{h:stats.habits,l:stats.logs,t:stats.thoughts,n:stats.notes})}</p>
          <div class="data-file" id="dataPanel">${this.dataPanel()}</div>
          <div class="btn-row">
            <button class="btn sm primary" id="exportBtn">${Icon.svg('download',{size:14})} ${t('set.backup')}</button>
            <button class="btn sm" id="importBtn">${Icon.svg('upload',{size:14})} ${t('set.uploadBackup')}</button>
            <button class="btn sm danger" id="resetBtn" style="margin-left:auto">${Icon.svg('trash',{size:14})} ${t('set.clear')}</button>
          </div>
          <p class="data-hint">${t('set.backupHint')}</p>
          <input type="file" id="importFile" accept="application/json,.json" style="display:none"/>
        </div>

        ${window.zoiDesktop ? '' : `<div class="card install-card">
          <h4 class="card-title">${Icon.svg('download',{size:14})} ${t('set.install')}</h4>
          <div id="installPanel">${this.installPanel()}</div>
          <p class="data-hint">${t('set.installNote')}</p>
        </div>`}

        <div class="card">
          <h4 class="card-title">${Icon.svg('sparkles',{size:14})} ${t('set.demo')}</h4>
          <p style="color:var(--muted);font-size:13px;margin:0 0 14px">${t('set.demoSub')}</p>
          <button class="btn sm" id="seedBtn">${Icon.svg('sparkles',{size:14})} ${t('set.loadSample')}</button>
        </div>

        <div class="card">
          <h4 class="card-title">${Icon.svg('info',{size:14})} ${t('set.about')}</h4>
          <p style="color:var(--muted);font-size:13px;line-height:1.7;margin:0">${t('set.aboutBody')}</p>
        </div>
      </div>`;

    const soBtn=host.querySelector('#signOutBtn'); if(soBtn) soBtn.addEventListener('click',()=>Auth.signout());
    const siBtn=host.querySelector('#signInBtn'); if(siBtn) siBtn.addEventListener('click',()=>Auth.showLogin());
    this.bindAccount(host);

    host.querySelector('#setName').addEventListener('input', e=>{ s.name=e.target.value; Store.save(); App.updateUserChip&&App.updateUserChip(); });
    host.querySelector('#weekSeg').addEventListener('click', e=>{ const b=e.target.closest('[data-w]'); if(!b)return; s.weekStart=+b.dataset.w; Store.save(); host.querySelectorAll('#weekSeg button').forEach(x=>x.classList.toggle('sel',x===b)); });

    host.querySelector('#themeSeg').addEventListener('click', e=>{ const b=e.target.closest('[data-th]'); if(!b)return; s.theme=b.dataset.th; Store.save(); App.applyTheme(); App.go('settings'); });
    host.querySelector('#skyPick').addEventListener('click', e=>{
      const b=e.target.closest('[data-sky]'); if(!b)return;
      s.sky=b.dataset.sky; Store.save(); App.applyTheme();
      host.querySelectorAll('#skyPick .chip').forEach(x=>x.classList.toggle('active',x===b));
    });
    host.querySelector('#langSel').addEventListener('change', e=>{ s.lang=e.target.value; Store.save(); setLang(s.lang); App.applyLang(); App.go('settings'); });

    host.querySelector('#accentPick').addEventListener('click', e=>{ const sw=e.target.closest('[data-a]'); if(!sw)return; s.accent=sw.dataset.a; s.accent2=sw.dataset.b; Store.save(); App.applyTheme(); host.querySelectorAll('.swatch').forEach(x=>x.classList.toggle('active',x===sw)); });

    const animSw = host.querySelector('#animSwitch');
    animSw.addEventListener('click', ()=>{ s.animations = !animSw.classList.contains('on'); animSw.classList.toggle('on'); Store.save(); App.applyTheme(); });
    const ambSw = host.querySelector('#ambientSwitch');
    ambSw.addEventListener('click', ()=>{ s.ambient = !ambSw.classList.contains('on'); ambSw.classList.toggle('on'); Store.save(); App.applyTheme(); });
    const sndSw = host.querySelector('#soundSwitch');
    sndSw.addEventListener('click', ()=>{ s.sound = !sndSw.classList.contains('on'); sndSw.classList.toggle('on'); Store.save(); if(s.sound) Sound.play('complete'); });
    const intSw = host.querySelector('#introSwitch');
    intSw.addEventListener('click', ()=>{ s.intro = !intSw.classList.contains('on'); intSw.classList.toggle('on'); Store.save(); });
    host.querySelector('#replayIntro').addEventListener('click', ()=>Intro.play());

    host.querySelector('#goalWater').addEventListener('input', e=>{ s.waterGoal=Math.max(0,+e.target.value||0); Store.save(); });
    host.querySelector('#goalCal').addEventListener('input', e=>{ s.calorieGoal=Math.max(0,+e.target.value||0); Store.save(); });
    host.querySelector('#goalProt').addEventListener('input', e=>{ s.proteinGoal=Math.max(0,+e.target.value||0); Store.save(); });

    host.querySelector('#enableNotif').addEventListener('click', async ()=>{ await App.maybeRequestNotif(true); App.go('settings'); });
    host.querySelector('#exportBtn').addEventListener('click', ()=>this.exportData());
    host.querySelector('#importBtn').addEventListener('click', ()=>this.importData());
    host.querySelector('#importFile').addEventListener('change', e=>this.importData(e));
    this.bindDataPanel(host);
    host.querySelector('#resetBtn').addEventListener('click', this.resetData);
    host.querySelector('#seedBtn').addEventListener('click', this.seedData);
    const ip = host.querySelector('#installPanel');
    if (ip) ip.addEventListener('click', async (e)=>{
      if (!e.target.closest('#installBtn') || !App.installPrompt) return;
      const p = App.installPrompt; App.installPrompt = null;
      p.prompt();
      try { await p.userChoice; } catch(_){}
      ip.innerHTML = this.installPanel();
    });
  },

  /* Install card: a real button where the browser offers one (Chrome, Edge,
     Android), the Share-menu steps on iPhone/iPad, a short guide elsewhere. */
  installPanel(){
    const standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
    if (standalone) return `<p class="df-note">${t('set.installed')}</p>`;
    if (App.installPrompt) return `<button class="btn sm primary" id="installBtn">${Icon.svg('download',{size:14})} ${t('set.installBtn')}</button>`;
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    return `<p class="df-note">${t(ios ? 'set.installIos' : 'set.installOther')}</p>`;
  },

  /* ---------------- Account management card ---------------- */
  accountCard(){
    const cloud = Store.cloud && Auth.cloudUser;
    const u = Auth.current();
    if (cloud){
      const acc = Auth.cloudUser;
      const nm = acc.name || acc.email;
      const prov = acc.provider==='google'?'Google':acc.provider==='apple'?'Apple':'Email';
      const verified = acc.emailVerified;
      return `
        <div class="acct-head">
          <span class="user-av" style="width:48px;height:48px;font-size:19px;border-radius:13px">${escapeHtml(nm.charAt(0).toUpperCase())}</span>
          <div style="min-width:0;flex:1">
            <div class="acct-name">${escapeHtml(nm)}</div>
            <div class="acct-sub">${escapeHtml(acc.email)} · ${prov}
              ${acc.provider==='email' ? (verified
                ? `<span class="verify-pill ok">${Icon.svg('check',{size:11})} Verified</span>`
                : `<span class="verify-pill">${Icon.svg('alert',{size:11})} Unverified <button class="link-btn" id="resendVerify">resend</button></span>`) : ''}
            </div>
          </div>
          <span class="sync-pill ${Store.syncState}">${Icon.svg('database',{size:12})} ${Store.syncState==='saving'?'Saving…':Store.syncState==='error'?'Offline':'Synced'}</span>
        </div>
        <div class="acct-grid">
          <label class="field" style="margin:0"><span>Display name</span><input class="input" id="accName" value="${escapeHtml(acc.name||'')}"/></label>
          <label class="field" style="margin:0"><span>Email</span><input class="input" id="accEmail" type="email" value="${escapeHtml(acc.email||'')}"/></label>
        </div>
        <div class="btn-row" style="margin-top:14px">
          <button class="btn sm primary" id="accSave">${Icon.svg('check',{size:14})} Save changes</button>
          ${acc.provider==='email'?`<button class="btn sm" id="accPass">${Icon.svg('lock',{size:14})} Change password</button>`:''}
          <button class="btn sm" id="signOutBtn">${Icon.svg('logout',{size:14})} ${t('auth.signout')}</button>
          <button class="btn sm danger" id="accDelete" style="margin-left:auto">${Icon.svg('trash',{size:14})} Delete account</button>
        </div>`;
    }
    if (u){
      const nm=u.name||u.email;
      return `<div class="acct-row"><span class="user-av" style="width:40px;height:40px;font-size:16px">${escapeHtml(nm.charAt(0).toUpperCase())}</span><div style="min-width:0"><div style="font-weight:600">${escapeHtml(nm)}</div><div style="color:var(--muted);font-size:12.5px;overflow:hidden;text-overflow:ellipsis">${escapeHtml(u.email)}${u.provider==='google'?' · Google':u.provider==='apple'?' · Apple':''} · local</div></div></div><button class="btn sm danger" id="signOutBtn" style="margin-top:14px">${Icon.svg('logout',{size:14})} ${t('auth.signout')}</button>`;
    }
    return `<p style="color:var(--muted);font-size:13px;margin:0 0 14px">${t('auth.guestNote')}</p><button class="btn sm primary" id="signInBtn">${t('auth.signin')}</button>`;
  },

  bindAccount(host){
    const save=host.querySelector('#accSave');
    if (save) save.addEventListener('click', async ()=>{
      const name=host.querySelector('#accName').value.trim();
      const email=host.querySelector('#accEmail').value.trim().toLowerCase();
      const patch={}; if(name && name!==Auth.cloudUser.name) patch.name=name; if(email && email!==Auth.cloudUser.email) patch.email=email;
      if(!Object.keys(patch).length){ toast('Nothing changed','info'); return; }
      save.disabled=true; save.classList.add('loading');
      try{
        const { user } = await Api.updateProfile(patch);
        Auth.cloudUser=user; Store.data.settings.name = user.name; Store.save();
        App.updateUserChip(); toast('Account updated','success','check'); App.go('settings');
      }catch(e){ toast(e.message||'Update failed','error'); save.disabled=false; save.classList.remove('loading'); }
    });
    const pass=host.querySelector('#accPass'); if(pass) pass.addEventListener('click',()=>this.changePasswordModal());
    const del=host.querySelector('#accDelete'); if(del) del.addEventListener('click',()=>this.deleteAccountModal());
    const rv=host.querySelector('#resendVerify'); if(rv) rv.addEventListener('click', async ()=>{
      try{ const r=await Api.resendVerify(); toast(r.verifyUrl?'Verification link generated (demo)':'Verification email sent','success','mail'); if(r.verifyUrl) console.log('Verify link:', r.verifyUrl); }
      catch(e){ toast(e.message||'Could not resend','error'); }
    });
  },

  changePasswordModal(){
    openModal(`<div class="modal" style="max-width:440px"><div class="modal-head"><h3>Change password</h3><button class="x-btn" data-close>${Icon.svg('x',{size:16})}</button></div>
      <div class="modal-body">
        <label class="field"><span>Current password</span><input class="input" id="cpCur" type="password" autocomplete="current-password"/></label>
        <label class="field"><span>New password</span><input class="input" id="cpNew" type="password" autocomplete="new-password" placeholder="At least 6 characters"/></label>
        <label class="field" style="margin:0"><span>Confirm new password</span><input class="input" id="cpNew2" type="password" autocomplete="new-password"/></label>
        <div class="auth-err" id="cpErr" role="alert" style="margin-top:8px"></div>
      </div>
      <div class="modal-foot"><button class="btn ghost" data-close>${t('common.cancel')}</button><button class="btn primary" id="cpGo">Update password</button></div></div>`);
    const err=document.getElementById('cpErr');
    document.getElementById('cpGo').addEventListener('click', async ()=>{
      err.textContent='';
      const cur=document.getElementById('cpCur').value, n1=document.getElementById('cpNew').value, n2=document.getElementById('cpNew2').value;
      if(n1.length<6){ err.textContent='New password must be at least 6 characters'; return; }
      if(n1!==n2){ err.textContent='Passwords do not match'; return; }
      const btn=document.getElementById('cpGo'); btn.disabled=true; btn.classList.add('loading');
      try{ await Api.changePassword(cur, n1); closeModal(); toast('Password changed','success','check'); }
      catch(e){ err.textContent=e.message||'Could not change password'; btn.disabled=false; btn.classList.remove('loading'); }
    });
  },

  deleteAccountModal(){
    const needsPass = Auth.cloudUser.provider==='email';
    openModal(`<div class="modal" style="max-width:440px"><div class="modal-head"><h3>Delete account</h3><button class="x-btn" data-close>${Icon.svg('x',{size:16})}</button></div>
      <div class="modal-body">
        <p style="margin:0 0 14px;color:var(--muted)">This permanently deletes your account and <b>all synced data</b> from the server. This cannot be undone.</p>
        ${needsPass?`<label class="field" style="margin:0"><span>Confirm your password</span><input class="input" id="daPass" type="password" autocomplete="current-password"/></label>`:''}
        <div class="auth-err" id="daErr" role="alert" style="margin-top:8px"></div>
      </div>
      <div class="modal-foot"><button class="btn ghost" data-close>${t('common.cancel')}</button><button class="btn danger" id="daGo">Delete forever</button></div></div>`);
    const err=document.getElementById('daErr');
    document.getElementById('daGo').addEventListener('click', async ()=>{
      err.textContent='';
      const btn=document.getElementById('daGo'); btn.disabled=true; btn.classList.add('loading');
      try{
        await Api.deleteAccount(needsPass ? document.getElementById('daPass').value : undefined);
        Auth.cloudUser=null; Store.goLocal();
        try{ localStorage.clear(); }catch(e){}
        closeModal(); toast('Account deleted','success'); Auth.showLogin();
      }catch(e){ err.textContent=e.message||'Could not delete account'; btn.disabled=false; btn.classList.remove('loading'); }
    });
  },

  /* ---------------- Your data: where it lives ---------------- */
  // What the panel says depends on where Zoi runs:
  //   Mac app       → the data file (always on), Show in Finder / Change folder
  //   Chrome / Edge → optional auto-save folder (pick / reconnect / change)
  //   other browsers→ browser storage only; Backup is the way to keep a copy
  //   with a server → synced to the account
  dataPanel(){
    const when = (ms)=> ms ? t('set.lastSaved',{time:new Date(ms).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'})}) : '';
    const err = Disk.status && Disk.status.error ? `<span class="df-warn">${Icon.svg('alert',{size:12})} ${escapeHtml(Disk.status.error)}</span>` : '';
    if (Store.cloud) return `<span class="df-label">${Icon.svg('database',{size:13})} ${t('set.whereCloud')}</span>`;
    if (window.zoiDesktop) return `
      <span class="df-label">${Icon.svg('folder',{size:13})} ${t('set.savedOnMac')}</span>
      <code class="df-path" id="dfPath">…</code>
      <span class="df-when" id="dfWhen"></span>${err}
      <div class="btn-row" style="margin-top:12px">
        <button class="btn sm" id="dfReveal">${Icon.svg('search',{size:14})} ${t('set.showFinder')}</button>
        <button class="btn sm ghost" id="dfMove">${Icon.svg('folder',{size:14})} ${t('set.changeFolder')}</button>
      </div>
      <span class="df-note">${t('set.syncNote')}</span>`;
    const storage = `<span class="df-label">${Icon.svg('database',{size:13})} ${t('set.inBrowser')}</span>
      <span class="df-when">${Disk.persisted ? t('set.persisted') : t('set.notPersisted')}</span>`;
    if (!FolderFile.supported()) return storage + `<span class="df-note">${t('set.noFolderApi')}</span>`;
    if (FolderFile.dir && !FolderFile.granted) return storage + `
      <span class="df-label" style="margin-top:10px">${Icon.svg('folder',{size:13})} ${t('set.folderPaused',{name:escapeHtml(FolderFile.dir.name)})}</span>
      <div class="btn-row" style="margin-top:8px"><button class="btn sm primary" id="dfReconnect">${Icon.svg('refresh',{size:14})} ${t('set.reconnect')}</button>
      <button class="btn sm ghost" id="dfMove">${t('set.changeFolder')}</button></div>`;
    if (FolderFile.granted) return storage + `
      <span class="df-label" style="margin-top:10px">${Icon.svg('folder',{size:13})} ${t('set.autoSaveTo')}</span>
      <code class="df-path">${escapeHtml(FolderFile.dir.name)}/Zoi Data.json</code>
      <span class="df-when">${when(FolderFile.savedAt)}</span>${err}
      <div class="btn-row" style="margin-top:8px"><button class="btn sm ghost" id="dfMove">${Icon.svg('folder',{size:14})} ${t('set.changeFolder')}</button></div>
      <span class="df-note">${t('set.syncNote')}</span>`;
    return storage + `
      <div class="btn-row" style="margin-top:10px"><button class="btn sm" id="dfMove">${Icon.svg('folder',{size:14})} ${t('set.chooseFolder')}</button></div>
      <span class="df-note">${t('set.folderWhy')}</span>`;
  },

  async refreshDataPanel(){
    const panel = document.getElementById('dataPanel'); if (!panel) return;
    panel.innerHTML = this.dataPanel();
    App.injectIcons(panel);
    this.bindDataPanel(document);
  },

  bindDataPanel(host){
    const vs = Views.settings;
    const on = (id, fn)=>{ const b = host.querySelector('#'+id); if (b) b.onclick = fn; };
    if (window.zoiDesktop){
      zoiDesktop.info().then(info=>{
        const p = document.getElementById('dfPath'), w = document.getElementById('dfWhen');
        if (p) p.textContent = info.display;
        if (w) w.textContent = info.savedAt ? t('set.lastSaved',{time:new Date(info.savedAt).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'})}) : t('set.notSavedYet');
      }).catch(()=>{});
      on('dfReveal', ()=>zoiDesktop.reveal());
    }
    on('dfMove', async ()=>{
      try { if (await Disk.chooseFolder()){ toast(t('set.folderSet'),'success','folder'); vs.refreshDataPanel(); } }
      catch(e){ if (e && e.name !== 'AbortError') toast(e.message || t('set.folderFailed'),'error'); }
    });
    on('dfReconnect', async ()=>{ if (await Disk.reconnect()) toast(t('set.folderBack'),'success','folder'); vs.refreshDataPanel(); });
  },

  // Export = the same file format the Mac app saves automatically
  async exportData(){
    const name = `Zoi Backup ${D.today()}.json`;
    const text = Store.fileDoc();
    if (window.zoiDesktop){
      try { const r = await zoiDesktop.saveAs(name, text); if (r) toast(t('set.exported',{file:r.display}),'success','download'); }
      catch(e){ toast(t('set.exportFailed'),'error'); }
      return;
    }
    const url = URL.createObjectURL(new Blob([text], {type:'application/json'}));
    const a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url), 1000);
    toast(t('set.downloaded'),'success','download');
  },

  // Import: native Open dialog in the Mac app, file picker on the web
  async importData(e){
    const vs = Views.settings;
    if (e && e.target && e.target.files){
      const file = e.target.files[0]; e.target.value = ''; if (!file) return;
      return vs.confirmImport(await file.text(), file.name);
    }
    if (window.zoiDesktop){
      const r = await zoiDesktop.openFile(); if (!r) return;
      return vs.confirmImport(r.text, r.display);
    }
    const input = document.getElementById('importFile');
    if (input) input.click(); else { App.go('settings'); setTimeout(()=>{ const i=document.getElementById('importFile'); i&&i.click(); }, 50); }
  },

  confirmImport(text, label){
    let parsed;
    try { parsed = Store.parseFileDoc(text); }
    catch(err){ toast(t('set.importBad'),'error'); return; }
    const d = parsed.data;
    const count = (k)=> Array.isArray(d[k]) ? d[k].length : 0;
    openModal(`<div class="modal"><div class="modal-head"><h3>${t('set.importQ')}</h3><button class="x-btn" data-close>${Icon.svg('x',{size:16})}</button></div>
      <div class="modal-body"><p style="margin:0 0 10px;color:var(--muted)">${t('set.importBody',{file:escapeHtml(label)})}</p>
        <p style="margin:0;color:var(--text);font-size:13px">${t('set.importCounts',{h:count('habits'),k:count('tasks'),t:count('thoughts'),n:count('notes')})}</p></div>
      <div class="modal-foot"><button class="btn ghost" data-close>${t('common.cancel')}</button><button class="btn primary" id="confImport">${t('set.importGo')}</button></div></div>`);
    document.getElementById('confImport').addEventListener('click',()=>{
      Store.data = Store._normalize(structuredClone(d));     // forward-migrates older backups
      Store.save();
      setLang(Store.data.settings.lang||'en'); App.applyTheme(); App.applyLang();
      closeModal(); App.go(App.view || 'settings');
      toast(t('set.imported'),'success','upload');
    });
  },

  resetData(){
    openModal(`<div class="modal"><div class="modal-head"><h3>${t('set.clear')}?</h3><button class="x-btn" data-close>${Icon.svg('x',{size:16})}</button></div>
      <div class="modal-body"><p style="margin:0;color:var(--muted)">This permanently deletes all habits, logs, thoughts, notes and nutrition data.</p></div>
      <div class="modal-foot"><button class="btn ghost" data-close>${t('common.cancel')}</button><button class="btn danger" id="confReset">${t('common.delete')}</button></div></div>`);
    document.getElementById('confReset').addEventListener('click',()=>{
      Store.data = structuredClone(DEFAULTS); Store.save(); setLang('en'); App.applyTheme(); App.applyLang(); closeModal(); App.go('settings'); toast('All data cleared');
    });
  },

  seedData(){
    const mk = (name,icon,color,type,goalType,freq,extra={})=>({id:uid(),name,icon,color,type,goalType,targetCount:extra.t||1,unit:extra.u||'times',frequency:freq,category:extra.cat||'',reminderTime:extra.rem||'',tags:extra.tags||[],subtasks:extra.subs?extra.subs.map(tt=>({id:uid(),title:tt})):[],createdAt:Date.now(),archived:false});
    const habits = [
      mk('Drink water','droplet','#60a5fa','build','count',{type:'daily'},{t:8,u:'glasses',cat:'Health',tags:['hydration']}),
      mk('Morning routine','sunrise','#fb923c','build','check',{type:'custom',days:[1,2,3,4,5]},{cat:'Health',rem:'07:00',subs:['Make the bed','5-min stretch','Cold shower','Plan the day']}),
      mk('Read 20 pages','book','#fbbf24','build','count',{type:'daily'},{t:20,u:'pages',cat:'Growth',tags:['learning']}),
      mk('Meditate','brain','#8fd4ff','build','check',{type:'daily'},{cat:'Mind',rem:'21:00',tags:['calm']}),
      mk('No junk food','ban','#f87171','quit','check',{type:'daily'},{cat:'Health'}),
      mk('Deep work','laptop','#4d7cff','build','count',{type:'weekly',timesPerWeek:5},{t:2,u:'hours',cat:'Work',tags:['focus']})
    ];
    Store.data.habits = habits;
    Store.data.logs = {};
    habits.forEach(h=>{
      const m = Store.data.logs[h.id] = {};
      for (let i=0;i<55;i++){
        const d = D.addDays(new Date(), -i);
        if (!HabitLogic.scheduledOn(h, d)) continue;
        if (Math.random() < 0.72){
          if (h.goalType==='count') m[D.key(d)] = {count: Math.random()<0.8 ? h.targetCount : Math.ceil(h.targetCount*0.6)};
          else m[D.key(d)] = {done:true};
        }
      }
    });
    // sample water (last 7 days)
    Store.data.water = {};
    for (let i=0;i<7;i++){ Store.data.water[D.key(D.addDays(new Date(),-i))] = [1500,2000,2500,1800,2200,2600,1200][i] || 1800; }
    // sample tasks (recurring + regular: one-time & repeat-N-times) with subtasks/tags/icons
    const todayK = D.today();
    const rid1=uid(), rid2=uid(), rid3=uid();
    Store.data.tasks = [
      {id:rid1,title:'Stand-up meeting',icon:'users',kind:'recurring',recurrence:{type:'custom',days:[1,2,3,4,5]},important:false,urgent:true,time:'09:30',durMin:15,tags:['work'],createdAt:Date.now()-9000,notes:''},
      {id:rid2,title:'Take vitamins',icon:'pills',kind:'recurring',recurrence:{type:'daily'},time:'08:00',tags:['health'],createdAt:Date.now()-8500,notes:''},
      {id:rid3,title:'Water the plants',icon:'sprout',kind:'recurring',recurrence:{type:'custom',days:[1,4]},tags:['home'],createdAt:Date.now()-8000,notes:''},
      {id:uid(),title:'Finish project proposal',icon:'briefcase',kind:'regular',repeatType:'once',done:false,important:true,urgent:true,createdAt:Date.now()-1000,date:todayK,time:'10:00',durMin:90,tags:['work','deadline'],
        subtasks:[{id:uid(),title:'Outline scope',done:true},{id:uid(),title:'Draft budget',done:true},{id:uid(),title:'Write summary',done:false},{id:uid(),title:'Proofread',done:false}],notes:'Send to the team before EOD.'},
      {id:uid(),title:'Gym session',icon:'dumbbell',kind:'regular',repeatType:'count',repeatTarget:12,repeatDone:5,done:false,important:true,urgent:false,createdAt:Date.now()-3000,tags:['health'],notes:'Build the habit — 12 sessions this month.'},
      {id:uid(),title:'Reply to emails',icon:'mail',kind:'regular',repeatType:'once',done:false,important:false,urgent:true,createdAt:Date.now()-2000,date:todayK,time:'14:00',durMin:30,notes:''},
      {id:uid(),title:'Plan weekend trip',icon:'plane',kind:'regular',repeatType:'once',done:false,important:false,urgent:false,createdAt:Date.now()-4000,tags:['fun'],
        subtasks:[{id:uid(),title:'Book stay',done:false},{id:uid(),title:'Pack bags',done:false}],notes:''},
      {id:uid(),title:'Grocery shopping',icon:'cart',kind:'regular',repeatType:'once',done:true,important:false,urgent:false,createdAt:Date.now()-5000,completedAt:Date.now(),notes:''}
    ].map(normalizeTask);
    // recurring completion history (drives streaks)
    Store.data.taskLogs = {};
    [rid1,rid2,rid3].forEach(id=>{ const m=Store.data.taskLogs[id]={}; for(let i=1;i<14;i++){ const d=D.addDays(new Date(),-i); if(Math.random()<0.8) m[D.key(d)]=true; } });
    Store.data.taskLogs[rid2][todayK]=true; // one already done today
    // sample sleep (last 7 nights)
    Store.data.sleep = {};
    const sh=[7.5,6.8,8.2,5.9,7.1,9.3,7.8];
    for(let i=0;i<7;i++){ const dk=D.key(D.addDays(new Date(),-i)); Store.data.sleep[dk]={from:'23:00',to:'07:00',hours:sh[i]}; }
    // sample exercise (a few days)
    Store.data.exercise = {};
    Store.data.exercise[todayK]=[{id:uid(),type:'Jog',from:'07:00',to:'07:35',minutes:35}];
    Store.data.exercise[D.key(D.addDays(new Date(),-2))]=[{id:uid(),type:'Workout',from:'18:00',to:'18:50',minutes:50}];
    Store.data.exercise[D.key(D.addDays(new Date(),-4))]=[{id:uid(),type:'Cycling',from:'17:00',to:'17:40',minutes:40}];
    // sample food for today
    Store.data.food = {}; Store.data.food[D.today()] = [
      {id:uid(),name:'Oats / Haferflocken',serv:'50 g',kcal:185,p:6,qty:1},
      {id:uid(),name:'Skyr',serv:'150 g',kcal:95,p:17,qty:1},
      {id:uid(),name:'Dal (lentils)',serv:'1 cup',kcal:230,p:14,qty:1},
      {id:uid(),name:'Roti / Chapati',serv:'1 piece',kcal:104,p:3,qty:2}
    ];
    Store.data.thoughts = [
      {id:uid(),text:'App idea: a habit tracker that gamifies streaks with friends #idea',createdAt:Date.now()-3600000,tags:['idea'],reminderAt:Date.now()+86400000,reminded:false,resolved:false,pinned:true},
      {id:uid(),text:'Call the dentist to reschedule #errand',createdAt:Date.now()-7200000,tags:['errand'],reminderAt:Date.now()+3600000,reminded:false,resolved:false,pinned:false},
      {id:uid(),text:'Quote to remember: “We are what we repeatedly do.”',createdAt:Date.now()-90000000,tags:[],reminderAt:null,reminded:false,resolved:false,pinned:false}
    ];
    Store.data.notes = [
      {id:uid(),title:'Weekly review',icon:'calendar',pinned:true,tags:[],createdAt:Date.now()-100000,updatedAt:Date.now()-100000,
       content:'<h2>What went well</h2><ul class="todo"><li class="done"><input type="checkbox" checked><span>Hit gym 5 times</span></li><li><input type="checkbox"><span>Finish reading list</span></li></ul><h2>Notes</h2><p>Energy was highest in the <mark>mornings</mark>. Schedule deep work then.</p><blockquote>Consistency beats intensity.</blockquote>'},
      {id:uid(),title:'Project ideas',icon:'bulb',pinned:false,tags:[],createdAt:Date.now()-200000,updatedAt:Date.now()-200000,
       content:'<h1>Ideas backlog</h1><ol><li>Habit streak widget</li><li>Mood-to-habit correlation chart</li></ol><pre><code>npm create vite@latest zoi</code></pre>'}
    ];
    Store.save();
    toast('Sample data loaded','success');
    App.go('dashboard');
  }
};
