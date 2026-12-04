/* ===========================================================
   Zoi — Auth (cloud-first, with a local fallback)
   • With a backend: email/password + real Google Sign-In, server-side
     sessions, and cross-device sync.
   • Without a backend (static host / file://): falls back to local
     email accounts stored in this browser.
   Google: the client id is set on the SERVER (GOOGLE_CLIENT_ID env) and
   delivered to the page via /api/config — no client edits needed.
   =========================================================== */
window.GOOGLE_CLIENT_ID = window.GOOGLE_CLIENT_ID || ''; // populated from /api/config at boot

async function sha256(str){
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('');
}
const randHex = (n=16)=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>b.toString(16).padStart(2,'0')).join('');

const Auth = {
  USERS:'zoi.users', SESSION:'zoi.session', GUEST:'zoi.guestChosen',
  mode:'signin',
  cloudUser:null,   // the server account when signed in via the backend

  users(){ try{ return JSON.parse(localStorage.getItem(this.USERS)||'{}'); }catch(e){ return {}; } },
  saveUsers(u){ localStorage.setItem(this.USERS, JSON.stringify(u)); },
  current(){
    if (this.cloudUser) return { email:this.cloudUser.email, name:this.cloudUser.name, provider:this.cloudUser.provider };
    const e=localStorage.getItem(this.SESSION); const u=this.users()[e]; return u?{email:u.email,name:u.name,provider:u.provider}:null;
  },

  async start(){
    // probe for a backend; if present, the server session is the source of truth
    await Api.detect();
    if (Api.online){
      // handle recovery links first (work whether or not you're signed in)
      const params = new URLSearchParams(location.search);
      if (params.get('verify')) await this.handleVerifyLink(params.get('verify'));
      if (params.get('reset'))  return this.showResetScreen(params.get('reset'));

      try{
        const { user } = await Api.me();
        if (user){ this.cloudUser = user; return App.bootCloud(user); }
      }catch(e){ /* fall through to login */ }
      if (localStorage.getItem(this.GUEST)) return App.bootApp(null); // local guest still allowed
      return this.showLogin();
    }
    // offline / static hosting / file:// — local-only behavior
    const sess = localStorage.getItem(this.SESSION);
    if (sess && this.users()[sess]) App.bootApp(sess);
    else if (localStorage.getItem(this.GUEST)) App.bootApp(null);
    else this.showLogin();
  },

  // strip a query param from the address bar without reloading
  _stripParam(key){
    const u = new URL(location.href); u.searchParams.delete(key);
    history.replaceState({}, '', u.pathname + (u.search || '') + u.hash);
  },

  async handleVerifyLink(token){
    try{ await Api.verify(token); toast('Email verified ✓','success','check'); }
    catch(e){ toast(e.message || 'Verification link invalid','error'); }
    this._stripParam('verify');
    if (this.cloudUser) this.cloudUser.emailVerified = true;
  },

  // sign in / create a server account via an OAuth provider, then boot
  async cloudOAuth(provider, email, name, credential){
    console.info('[Zoi][google] 3/5 POST /api/auth/oauth (submitting credential to backend)…');
    const { user } = await Api.oauth(provider, email, name, true, Store.data, credential);
    console.info('[Zoi][google] 4/5 backend returned session for:', user && user.email);
    this.cloudUser = user;
    localStorage.removeItem(this.GUEST);
    await App.bootCloud(user);
    console.info('[Zoi][google] 5/5 booted into dashboard ✓');
    toast('Signed in'+(provider==='google'?' with Google':provider==='apple'?' with Apple':''),'success','check');
  },

  async signup(name, email, password){
    email = (email||'').trim().toLowerCase();
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) throw new Error('Enter a valid email');
    if ((password||'').length < 4) throw new Error('Password must be at least 4 characters');
    const users = this.users();
    if (users[email]) throw new Error('An account with this email already exists');
    const salt = randHex();
    users[email] = { email, name:name||email.split('@')[0], salt, hash: await sha256(salt+password), provider:'email' };
    this.saveUsers(users);
    // carry current (guest) data into the new account so nothing is lost
    const carry = structuredClone(Store.data || {});
    localStorage.setItem(this.SESSION, email);
    localStorage.removeItem(this.GUEST);
    Store.setUser(email);
    carry.settings = Object.assign({}, carry.settings, { name: users[email].name });
    Store.data = carry; Store.save();
  },

  async signin(email, password){
    email = (email||'').trim().toLowerCase();
    const u = this.users()[email];
    if (!u) throw new Error('No account found for this email');
    if (u.provider==='email'){
      const h = await sha256(u.salt+password);
      if (h !== u.hash) throw new Error('Incorrect password');
    }
    localStorage.setItem(this.SESSION, email);
    localStorage.removeItem(this.GUEST);
  },

  guest(){ localStorage.setItem(this.GUEST,'1'); localStorage.removeItem(this.SESSION); },

  async signout(){
    try { if (Store.cloud) await Store.flushNow(); } catch(e){}
    if (this.cloudUser && Api.online){ try{ await Api.logout(); }catch(e){} }
    this.cloudUser = null; Store.goLocal();
    localStorage.removeItem(this.SESSION);
    localStorage.removeItem(this.GUEST);
    this.showLogin();
  },

  // Receives the verified Google credential from the official GIS button and
  // exchanges it for a real server session (account is created/linked server-side).
  _googleCallback(resp){
    console.info('[Zoi][google] 1/5 credential callback fired — token length:', resp && resp.credential ? resp.credential.length : 0);
    try{
      const payload = JSON.parse(atob(resp.credential.split('.')[1]));
      const email = (payload.email||'').toLowerCase();
      console.info('[Zoi][google] 2/5 decoded token for:', email);
      this.cloudOAuth('google', email, payload.name||email.split('@')[0], resp.credential)
        .catch(e=>{ console.error('[Zoi][google] sign-in failed:', e.message); toast(e.message||'Google sign-in failed','error'); });
    }catch(e){ console.error('[Zoi][google] could not decode credential:', e.message); toast('Google sign-in failed','error'); }
  },

  /* ---------------- Login overlay ---------------- */
  showLogin(){
    let root = document.getElementById('authRoot');
    if (!root){ root=document.createElement('div'); root.id='authRoot'; document.body.appendChild(root); }
    root.style.display='flex';
    App.hideSplash && App.hideSplash();
    this.renderLogin();
  },
  hideLogin(){ const r=document.getElementById('authRoot'); if(r) r.style.display='none'; },

  renderLogin(){
    const root = document.getElementById('authRoot');
    const signup = this.mode==='signup';
    root.innerHTML = `
      <div class="auth-card">
        <div class="auth-brand"><div class="brand-mark"><svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><ellipse cx="32" cy="32" rx="27" ry="10.5" transform="rotate(-24 32 32)" stroke="#bcd6f7" stroke-width="1.2" opacity=".55"/><path d="M32 5 C33.9 20.8 37.7 26.4 59 32 C37.7 37.6 33.9 43.2 32 59 C30.1 43.2 26.3 37.6 5 32 C26.3 26.4 30.1 20.8 32 5 Z" fill="#eef6ff"/><circle cx="32" cy="32" r="3" fill="#ffffff"/><path d="M50.5 12 C51.1 15.6 52.2 16.7 55.8 17.3 C52.2 17.9 51.1 19 50.5 22.6 C49.9 19 48.8 17.9 45.2 17.3 C48.8 16.7 49.9 15.6 50.5 12 Z" fill="#dcecff" opacity=".95"/></svg></div><div><div class="auth-title">Zoi</div><div class="auth-sub">habits · self-care · focus</div></div></div>
        <div class="auth-tabs">
          <button data-m="signin" class="${!signup?'sel':''}">Sign in</button>
          <button data-m="signup" class="${signup?'sel':''}">Create account</button>
        </div>
        ${signup?`<label class="field"><span>Name</span><input class="input" id="auName" placeholder="Your name"/></label>`:''}
        <label class="field"><span>Email</span><div class="auth-inp">${Icon.svg('mail',{size:16})}<input class="input" id="auEmail" type="email" placeholder="you@email.com"/></div></label>
        <label class="field"><span>Password</span><div class="auth-inp">${Icon.svg('lock',{size:16})}<input class="input" id="auPass" type="password" placeholder="••••••" autocomplete="${signup?'new-password':'current-password'}"/><button type="button" class="auth-eye" id="auEye" aria-label="Show password">${Icon.svg('search',{size:15})}</button></div></label>
        <div class="auth-rowline">
          <label class="auth-remember"><input type="checkbox" id="auRemember" checked/> <span>Remember me</span></label>
          ${!signup && Api.online?`<button type="button" class="auth-link" id="auForgot">Forgot password?</button>`:'<span></span>'}
        </div>
        <div class="auth-err" id="auErr" role="alert"></div>
        <button class="btn primary auth-primary" id="auGo">${signup?'Create account':'Sign in'}</button>
        ${(()=>{
          // Only the real, configured Google button is ever shown — no scaffolds.
          const googleReal = Api.online && Api.config && Api.config.googleClientId;
          if (!googleReal) return '';
          return `<div class="auth-divider"><span>or</span></div><div class="gsi-wrap" id="gsiButton"></div>`;
        })()}
        <button class="auth-guest" id="auGuest">Continue as guest →</button>
        <p class="auth-note">${window.zoiDesktop?t('auth.noteMac'):Api.online?'🔒 Your account syncs securely across devices.':'Your data is stored locally in this browser.'}</p>
      </div>`;

    root.querySelectorAll('[data-m]').forEach(b=>b.addEventListener('click',()=>{ this.mode=b.dataset.m; this.renderLogin(); }));
    const err = root.querySelector('#auErr');
    const submit = async ()=>{
      err.textContent='';
      const go = root.querySelector('#auGo'); go.disabled = true; go.classList.add('loading');
      const rememberMe = root.querySelector('#auRemember') ? root.querySelector('#auRemember').checked : true;
      try{
        const email=(root.querySelector('#auEmail').value||'').trim().toLowerCase();
        const pass=root.querySelector('#auPass').value;
        if (Api.online){
          // server-backed account (cross-device)
          if (signup){
            const name = root.querySelector('#auName').value.trim();
            const carry = (!this.cloudUser && Store.data) ? Store.data : undefined; // bring guest data along
            const { user } = await Api.signup(name, email, pass, rememberMe, carry);
            this.cloudUser = user;
          } else {
            const { user } = await Api.login(email, pass, rememberMe);
            this.cloudUser = user;
          }
          localStorage.removeItem(this.GUEST);
          App.bootCloud(this.cloudUser);
        } else {
          // local-only fallback (static hosting / file://)
          if (signup) await this.signup(root.querySelector('#auName').value.trim(), email, pass);
          else await this.signin(email, pass);
          App.bootApp(email);
        }
        toast('Welcome'+(signup?' to Zoi':' back'),'success','check');
      }catch(e){ err.textContent = e.message || 'Something went wrong'; go.disabled = false; go.classList.remove('loading'); }
    };
    root.querySelector('#auGo').addEventListener('click', submit);
    root.querySelector('#auPass').addEventListener('keydown', e=>{ if(e.key==='Enter') submit(); });
    const eye = root.querySelector('#auEye'); if (eye) eye.addEventListener('click',()=>{ const p=root.querySelector('#auPass'); p.type = p.type==='password'?'text':'password'; });
    const gsi = root.querySelector('#gsiButton'); if (gsi) this.renderGoogleButton(gsi);
    root.querySelector('#auGuest').addEventListener('click', ()=>{ this.guest(); App.bootApp(null); });
    const forgot = root.querySelector('#auForgot'); if (forgot) forgot.addEventListener('click', ()=>this.forgotModal());
    setTimeout(()=>{ const f=root.querySelector(signup?'#auName':'#auEmail'); f&&f.focus(); },60);
  },

  // render Google's official Sign-In button (real OAuth) into a container
  renderGoogleButton(container, attempt=0){
    if (!window.GOOGLE_CLIENT_ID) return;
    if (!(window.google && google.accounts && google.accounts.id)){
      if (attempt < 25) return setTimeout(()=>this.renderGoogleButton(container, attempt+1), 150);
      container.innerHTML = `<div class="auth-okmsg" style="color:var(--faint);justify-content:center">Google sign-in unavailable — use email.</div>`;
      return;
    }
    try{
      google.accounts.id.initialize({ client_id: window.GOOGLE_CLIENT_ID, callback:(resp)=>this._googleCallback(resp), ux_mode:'popup', auto_select:false });
      google.accounts.id.renderButton(container, { type:'standard', theme:'filled_black', size:'large', text:'continue_with', shape:'pill', logo_alignment:'left', width: 320 });
    }catch(e){ /* keep silent; email/password still available */ }
  },

  /* ---------------- password recovery ---------------- */
  forgotModal(){
    openModal(`<div class="modal" style="max-width:420px"><div class="modal-head"><h3>Reset your password</h3><button class="x-btn" data-close>${Icon.svg('x',{size:16})}</button></div>
      <div class="modal-body">
        <p style="margin:0 0 14px;color:var(--muted);font-size:13.5px">Enter your email and we'll generate a reset link.</p>
        <label class="field" style="margin:0"><span>Email</span><input class="input" id="fgEmail" type="email" placeholder="you@email.com"/></label>
        <div id="fgOut" style="margin-top:12px"></div>
      </div>
      <div class="modal-foot"><button class="btn ghost" data-close>Cancel</button><button class="btn primary" id="fgGo">Send reset link</button></div></div>`);
    document.getElementById('fgGo').addEventListener('click', async ()=>{
      const email=(document.getElementById('fgEmail').value||'').trim().toLowerCase();
      if(!/^\S+@\S+\.\S+$/.test(email)){ toast('Enter a valid email','warn'); return; }
      const btn=document.getElementById('fgGo'); btn.disabled=true; btn.classList.add('loading');
      try{
        const r = await Api.forgot(email);
        const out = document.getElementById('fgOut');
        if (r.resetUrl){
          // dev mode: no email is sent, so surface the link directly
          out.innerHTML = `<div class="auth-devlink"><b>Demo mode — no email is sent.</b> Use this reset link:<br><a href="${r.resetUrl}">${r.resetUrl}</a></div>`;
        } else {
          out.innerHTML = `<div class="auth-okmsg">${Icon.svg('check',{size:14})} ${escapeHtml(r.message||'Check your email for a reset link.')}</div>`;
        }
      }catch(e){ toast(e.message||'Could not send reset link','error'); }
      btn.disabled=false; btn.classList.remove('loading');
    });
  },

  // dedicated screen shown when arriving via a ?reset=TOKEN link
  showResetScreen(token){
    let root = document.getElementById('authRoot');
    if (!root){ root=document.createElement('div'); root.id='authRoot'; document.body.appendChild(root); }
    root.style.display='flex';
    App.hideSplash && App.hideSplash();
    root.innerHTML = `
      <div class="auth-card">
        <div class="auth-brand"><div class="brand-mark"><svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><ellipse cx="32" cy="32" rx="27" ry="10.5" transform="rotate(-24 32 32)" stroke="#bcd6f7" stroke-width="1.2" opacity=".55"/><path d="M32 5 C33.9 20.8 37.7 26.4 59 32 C37.7 37.6 33.9 43.2 32 59 C30.1 43.2 26.3 37.6 5 32 C26.3 26.4 30.1 20.8 32 5 Z" fill="#eef6ff"/><circle cx="32" cy="32" r="3" fill="#ffffff"/><path d="M50.5 12 C51.1 15.6 52.2 16.7 55.8 17.3 C52.2 17.9 51.1 19 50.5 22.6 C49.9 19 48.8 17.9 45.2 17.3 C48.8 16.7 49.9 15.6 50.5 12 Z" fill="#dcecff" opacity=".95"/></svg></div><div><div class="auth-title">Set a new password</div><div class="auth-sub">choose something secure</div></div></div>
        <label class="field"><span>New password</span><div class="auth-inp">${Icon.svg('lock',{size:16})}<input class="input" id="rsPass" type="password" placeholder="At least 6 characters"/></div></label>
        <label class="field"><span>Confirm password</span><div class="auth-inp">${Icon.svg('lock',{size:16})}<input class="input" id="rsPass2" type="password" placeholder="Repeat password"/></div></label>
        <div class="auth-err" id="rsErr" role="alert"></div>
        <button class="btn primary auth-primary" id="rsGo">Update password</button>
        <button class="auth-guest" id="rsBack">← Back to sign in</button>
      </div>`;
    const err = root.querySelector('#rsErr');
    const go = async ()=>{
      err.textContent='';
      const p1=root.querySelector('#rsPass').value, p2=root.querySelector('#rsPass2').value;
      if (p1.length < 6){ err.textContent='Password must be at least 6 characters'; return; }
      if (p1 !== p2){ err.textContent='Passwords do not match'; return; }
      const btn=root.querySelector('#rsGo'); btn.disabled=true; btn.classList.add('loading');
      try{
        await Api.reset(token, p1);
        this._stripParam('reset');
        toast('Password updated — please sign in','success','check');
        this.mode='signin'; this.showLogin();
      }catch(e){ err.textContent = e.message || 'Reset failed'; btn.disabled=false; btn.classList.remove('loading'); }
    };
    root.querySelector('#rsGo').addEventListener('click', go);
    root.querySelector('#rsPass2').addEventListener('keydown', e=>{ if(e.key==='Enter') go(); });
    root.querySelector('#rsBack').addEventListener('click', ()=>{ this._stripParam('reset'); this.mode='signin'; this.showLogin(); });
  }
};
window.Auth = Auth;
