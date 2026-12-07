/* ===========================================================
   Zoi — API client (talks to the Node/Express backend)
   When no backend is reachable (opened as a static site or over
   file://), Api.online stays false and the app runs in local mode.
   =========================================================== */
const Api = {
  base: '/api',
  online: false,
  config: {},   // public client config from the server (provider availability)

  async _req(method, path, body){
    const res = await fetch(this.base + path, {
      method,
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: body != null ? JSON.stringify(body) : undefined
    });
    let data = null;
    try { data = await res.json(); } catch(e){ /* no body */ }
    if (!res.ok){
      const err = new Error((data && data.error) || `Request failed (${res.status})`);
      err.status = res.status; err.data = data;     // sync needs 409 bodies + 401s
      throw err;
    }
    return data;
  },

  // is a backend available? (cached after first probe)
  // No probe at all where there can't be a server: the Mac app, file://, and
  // the GitHub Pages build (index.html carries <meta name="zoi-mode" content="static">).
  isStatic(){
    const m = document.querySelector('meta[name="zoi-mode"]');
    return !!window.zoiDesktop || !/^https?:$/.test(location.protocol) || (m && m.content === 'static');
  },

  async detect(){
    if (this.isStatic()) { this.online = false; return false; }
    try {
      const ctrl = new AbortController();
      const t = setTimeout(()=>ctrl.abort(), 4000);
      const res = await fetch(this.base + '/health', { signal: ctrl.signal, credentials: 'same-origin' });
      clearTimeout(t);
      // must be Zoi's own JSON answer: a static host may return its HTML page for any path
      this.online = res.ok && /json/.test(res.headers.get('content-type') || '') && (await res.json()).app === 'zoi';
    } catch(e){ this.online = false; }
    if (this.online){
      try {
        this.config = await this._req('GET', '/config');
        if (this.config.googleClientId) window.GOOGLE_CLIENT_ID = this.config.googleClientId;
      } catch(e){ this.config = {}; }
    }
    return this.online;
  },

  me(){ return this._req('GET', '/auth/me'); },
  signup(name, email, password, remember, data){ return this._req('POST', '/auth/signup', { name, email, password, remember, data }); },
  login(email, password, remember){ return this._req('POST', '/auth/login', { email, password, remember }); },
  oauth(provider, email, name, remember, data, credential){ return this._req('POST', '/auth/oauth', { provider, email, name, remember, data, credential }); },
  logout(){ return this._req('POST', '/auth/logout'); },

  // account management
  changePassword(currentPassword, newPassword){ return this._req('POST', '/auth/password', { currentPassword, newPassword }); },
  updateProfile(patch){ return this._req('PATCH', '/auth/profile', patch); },
  deleteAccount(password){ return this._req('DELETE', '/auth/account', { password }); },

  // recovery / verification
  forgot(email){ return this._req('POST', '/auth/forgot', { email }); },
  reset(token, password){ return this._req('POST', '/auth/reset', { token, password }); },
  verify(token){ return this._req('POST', '/auth/verify', { token }); },
  resendVerify(){ return this._req('POST', '/auth/resend-verify'); },

  // per-account data document
  getData(){ return this._req('GET', '/data'); },
  // versioned write: baseUpdatedAt is the server version this copy was built on
  putData(data, baseUpdatedAt){ return this._req('PUT', '/data', { data, baseUpdatedAt }); }
};
window.Api = Api;
