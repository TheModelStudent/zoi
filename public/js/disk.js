/* ===========================================================
   Zoi — where your data is saved on this device
   • Browser storage always holds the working copy.
   • Mac app: also a file, ~/Documents/Zoi/Zoi Data.json by default.
   • Chrome / Edge: also a file in a folder you pick (the File System
     Access API). Other browsers can't write to folders, so they rely
     on Backup / Upload backup in Settings.
   Every save is mirrored to the file through FileSync.reconcile, which
   merges in changes from other devices sharing the folder.
   =========================================================== */
const DATA_FILE = 'Zoi Data.json';
const PREVIOUS_FILE = 'Zoi Data (previous).json';

/* tiny IndexedDB key-value store, for the folder handle (it can't go in localStorage) */
const KV = {
  _db: null,
  open(){
    if (this._db) return this._db;
    this._db = new Promise((res, rej) => {
      const r = indexedDB.open('zoi', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('kv');
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    return this._db;
  },
  async get(k){ const db = await this.open(); return new Promise((res, rej) => { const q = db.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); },
  async set(k, v){ const db = await this.open(); return new Promise((res, rej) => { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = () => res(); t.onerror = () => rej(t.error); }); }
};

/* The Mac app's folder, through the native bridge (macos/Zoi.swift). */
const MacFile = {
  kind: 'mac',
  async read(){ const r = await zoiDesktop.read(); return r && r.text != null ? r.text : null; },
  async write(text){ await zoiDesktop.write(text); },
  async info(){ return zoiDesktop.info(); }
};

/* A folder picked in Chrome / Edge. Permission has to be re-granted with a
   click in each new browser session, so it can be "needs reconnecting". */
const FolderFile = {
  kind: 'folder',
  dir: null, granted: false, savedAt: null,
  supported(){ return typeof window.showDirectoryPicker === 'function'; },
  async restore(){
    if (!this.supported()) return false;
    try {
      this.dir = await KV.get('folder');
      if (!this.dir) return false;
      this.granted = (await this.dir.queryPermission({ mode: 'readwrite' })) === 'granted';
    } catch(e){ this.dir = null; this.granted = false; }
    return this.granted;
  },
  async choose(){
    const dir = await window.showDirectoryPicker({ id: 'zoi-data', mode: 'readwrite', startIn: 'documents' });
    await KV.set('folder', dir);
    this.dir = dir; this.granted = true;
  },
  async reconnect(){
    if (!this.dir) return false;
    this.granted = (await this.dir.requestPermission({ mode: 'readwrite' })) === 'granted';
    return this.granted;
  },
  async read(){
    if (!this.granted) throw new Error('Zoi needs permission to use the folder again');
    try { const fh = await this.dir.getFileHandle(DATA_FILE); return await (await fh.getFile()).text(); }
    catch(e){ if (e && e.name === 'NotFoundError') return null; throw e; }
  },
  async write(text){
    const writeTo = async (name, body) => {
      const fh = await this.dir.getFileHandle(name, { create: true });
      const w = await fh.createWritable(); await w.write(body); await w.close();
    };
    try { const cur = await this.read(); if (cur != null) await writeTo(PREVIOUS_FILE, cur); } catch(e){ /* keep going */ }
    await writeTo(DATA_FILE, text);
    this.savedAt = Date.now();
  },
  async info(){ return { display: (this.dir ? this.dir.name + '/' : '') + DATA_FILE, savedAt: this.savedAt }; }
};

const Disk = {
  adapter: null,
  status: { last: null, error: null, at: null },
  _timer: null, _busy: null, _again: false,
  BASE_KEY: 'zoi.file.base',

  deviceId(){
    let id = localStorage.getItem('zoi.deviceId');
    if (!id){ id = uid(); localStorage.setItem('zoi.deviceId', id); }
    return id;
  },
  _base(){ try { return JSON.parse(localStorage.getItem(this.BASE_KEY) || 'null'); } catch(e){ return null; } },
  _setBase(d){ try { localStorage.setItem(this.BASE_KEY, JSON.stringify(d)); } catch(e){} },
  resetBase(){ localStorage.removeItem(this.BASE_KEY); },

  /** Called once at start in local (no-server) mode. */
  async init(){
    if (window.zoiDesktop) this.adapter = MacFile;
    else {
      // ask the browser not to clear this site's storage (Safari otherwise can after 7 days)
      try { if (navigator.storage && navigator.storage.persist) this.persisted = await navigator.storage.persist(); } catch(e){}
      if (await FolderFile.restore()) this.adapter = FolderFile;
    }
    if (this.adapter) await this.sync('start');
  },

  /** Read the file, reconcile, and write or apply whatever is needed. */
  sync(reason){
    if (!this.adapter || Store.cloud) return Promise.resolve();
    if (this._busy){ this._again = true; return this._busy; }
    this._busy = (async () => {
      let file;
      try { const text = await this.adapter.read(); file = text == null ? { state: 'missing' } : { state: 'ok', text }; }
      catch(e){ file = { state: 'unreadable', error: e && e.message }; }
      const normalize = (d) => Store._normalize(structuredClone(d));
      const r = FileSync.reconcile({ local: Store.data, base: this._base(), file,
                                     defaults: normalize(DEFAULTS), normalize });
      try {
        if (r.action === 'adopt' || r.action === 'merge'){
          Store.data = r.data;
          Store._persistLocal(true);
          if (r.action === 'merge') await this.adapter.write(FileSync.fileText(Store.data, this.deviceId()));
          this._setBase(Store.data);
          if (window.App){ App.applyTheme(); App.refreshFromSync(); }
          if (reason !== 'start' || r.action === 'merge') toast(t('disk.' + r.action), 'success', 'refresh');
        } else if (r.action === 'write'){
          await this.adapter.write(FileSync.fileText(Store.data, this.deviceId()));
          this._setBase(Store.data);
        } else if (r.action === 'none' && r.agreed){
          this._setBase(Store.data);
        }
        this.status = { last: r.action, error: r.action === 'unknown' ? r.reason : null, at: Date.now() };
      } catch(e){
        this.status = { last: 'error', error: (e && e.message) || 'Could not write the data file', at: Date.now() };
      }
      if (window.Views && Views.settings && App.view === 'settings') Views.settings.refreshDataPanel();
    })().finally(() => {
      this._busy = null;
      if (this._again){ this._again = false; this.schedule(); }
    });
    return this._busy;
  },

  schedule(){ clearTimeout(this._timer); this._timer = setTimeout(() => this.sync('save'), 1200); },
  flush(){ if (!this._timer) return this._busy || Promise.resolve(); clearTimeout(this._timer); this._timer = null; return this.sync('flush'); },

  /* Settings actions */
  async chooseFolder(){
    if (window.zoiDesktop){ const r = await zoiDesktop.chooseFolder(); if (!r) return null; }
    else { await FolderFile.choose(); this.adapter = FolderFile; }
    this.resetBase();                  // a different file: start from "never agreed"
    await this.sync('folder');
    return true;
  },
  async reconnect(){
    if (await FolderFile.reconnect()){ this.adapter = FolderFile; await this.sync('reconnect'); return true; }
    return false;
  }
};
window.Disk = Disk; window.FolderFile = FolderFile;
