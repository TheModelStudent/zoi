/* ===========================================================
   Zoi — macOS app (Electron main process)
   Runs the same Express server the website uses, in-process, bound
   to 127.0.0.1 only, with its database in
     ~/Library/Application Support/Zoi/zoi.db
   and opens the UI in a native window. Optional settings (Turso
   for cross-device sync, SMTP for reset emails) live in
     ~/Library/Application Support/Zoi/zoi.env
   =========================================================== */
const { app, BrowserWindow, Menu, shell, dialog, screen, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

// A fixed port keeps the page origin stable, and with it the browser
// storage (guest data, preferences) between launches.
const PORT = Number(process.env.ZOI_PORT || 47317);
const ORIGIN = `http://127.0.0.1:${PORT}`;

app.setName('Zoi');
if (process.env.ZOI_USER_DATA) app.setPath('userData', path.resolve(process.env.ZOI_USER_DATA));
const USER_DATA = app.getPath('userData');
const ENV_FILE = path.join(USER_DATA, 'zoi.env');
const STATE_FILE = path.join(USER_DATA, 'window-state.json');
fs.mkdirSync(USER_DATA, { recursive: true });

// configure the embedded server before it is required
process.env.ZOI_DESKTOP = '1';
process.env.ZOI_ENV_FILE = ENV_FILE;
process.env.DATABASE_PATH = path.join(USER_DATA, 'zoi.db');
if (process.env.NODE_ENV === 'production') delete process.env.NODE_ENV;   // plain-http localhost: no Secure cookies / HSTS

const ENV_TEMPLATE = `# Zoi — optional settings for the Mac app.
# Remove the leading "# " from a line to turn it on, then quit and reopen Zoi.

# ── Sync across devices ─────────────────────────────────────────
# Point every copy of Zoi (or the website) at the same Turso database
# and sign in with the same account on each.
#   turso db show zoi --url      → TURSO_DATABASE_URL
#   turso db tokens create zoi   → TURSO_AUTH_TOKEN
# TURSO_DATABASE_URL=libsql://zoi-yourname.turso.io
# TURSO_AUTH_TOKEN=

# ── Password-reset emails ───────────────────────────────────────
# Without this, "Forgot password" shows the reset link on screen.
# SMTP_URL=smtps://you%40gmail.com:APP_PASSWORD@smtp.gmail.com:465
# MAIL_FROM=Zoi <you@gmail.com>

# ── Local backups (default: every 6 hours, keep 10) ─────────────
# BACKUP_INTERVAL_HOURS=6
# BACKUP_KEEP=10
`;

/* ---------------- your data, as files on this Mac ----------------
   Every profile (guest or account) is also written to a plain JSON file,
   by default in ~/Documents/Zoi, so data lives somewhere you can see, back
   up, move to iCloud Drive, or carry to another Mac. The folder can be
   changed in Settings. */
const STORAGE_FILE = path.join(USER_DATA, 'storage.json');
const DEFAULT_DATA_DIR = process.env.ZOI_DATA_DIR ? path.resolve(process.env.ZOI_DATA_DIR) : path.join(app.getPath('documents'), 'Zoi');

function dataDir(){
  try { const d = JSON.parse(fs.readFileSync(STORAGE_FILE, 'utf8')).dir; if (d) return d; } catch {}
  return DEFAULT_DATA_DIR;
}
// storage key → file name: "zoi.data.v1" → "Zoi Data.json", "zoi.data.v1::a@b.co" → "Zoi Data — a@b.co.json"
function fileFor(key){
  const who = String(key).split('::')[1];
  const safe = who ? ' — ' + who.replace(/[\/\\:*?"<>|]/g, '_').slice(0, 120) : '';
  return path.join(dataDir(), `Zoi Data${safe}.json`);
}
function writeAtomic(file, text){
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, text);
  fs.renameSync(tmp, file);
}
const tilde = (p) => p.startsWith(app.getPath('home')) ? '~' + p.slice(app.getPath('home').length) : p;
// self-test only: stand in for the user's pick in native dialogs (never set in normal use)
const TEST_DIR = process.env.ZOI_TEST_DIR ? path.resolve(process.env.ZOI_TEST_DIR) : null;
const TEST_OPEN = process.env.ZOI_TEST_OPEN ? path.resolve(process.env.ZOI_TEST_OPEN) : null;

ipcMain.on('zoi:read', (e, key) => {
  try { e.returnValue = fs.readFileSync(fileFor(key), 'utf8'); } catch { e.returnValue = null; }
});
ipcMain.on('zoi:write-sync', (e, key, text) => {
  try { writeAtomic(fileFor(key), text); e.returnValue = { ok: true }; }
  catch (err) { e.returnValue = { ok: false, error: err.message }; }
});
ipcMain.handle('zoi:write', (_e, key, text) => {
  try { writeAtomic(fileFor(key), text); return { ok: true }; }
  catch (err) { return { ok: false, error: err.message }; }
});
ipcMain.handle('zoi:info', (_e, key) => {
  const file = fileFor(key);
  let savedAt = null; try { savedAt = fs.statSync(file).mtimeMs; } catch {}
  return { file, display: tilde(file), dir: dataDir(), savedAt };
});
ipcMain.handle('zoi:reveal', (_e, key) => {
  const file = fileFor(key);
  if (fs.existsSync(file)) shell.showItemInFolder(file); else shell.openPath(dataDir());
});
ipcMain.handle('zoi:choose-dir', async () => {
  const r = TEST_DIR ? { canceled: false, filePaths: [TEST_DIR] } : await dialog.showOpenDialog(win, {
    title: 'Choose where Zoi keeps your data',
    message: 'Pick a folder. A folder in iCloud Drive keeps a copy your other Macs pick up when Zoi starts.',
    defaultPath: dataDir(),
    properties: ['openDirectory', 'createDirectory']
  });
  if (r.canceled || !r.filePaths[0]) return null;
  const from = dataDir(), to = r.filePaths[0];
  fs.mkdirSync(to, { recursive: true });
  if (path.resolve(from) !== path.resolve(to)) {
    try {
      for (const f of fs.readdirSync(from).filter((n) => /^Zoi Data.*\.json$/.test(n))) {
        if (!fs.existsSync(path.join(to, f))) fs.copyFileSync(path.join(from, f), path.join(to, f));
      }
    } catch {}
    fs.writeFileSync(STORAGE_FILE, JSON.stringify({ dir: to }));
  }
  return { dir: to, display: tilde(to) };
});
ipcMain.handle('zoi:save-as', async (_e, name, text) => {
  const r = TEST_DIR ? { canceled: false, filePath: path.join(TEST_DIR, name) } : await dialog.showSaveDialog(win, {
    title: 'Export your Zoi data',
    defaultPath: path.join(app.getPath('documents'), name),
    filters: [{ name: 'Zoi backup', extensions: ['json'] }]
  });
  if (r.canceled || !r.filePath) return null;
  writeAtomic(r.filePath, text);
  return { file: r.filePath, display: tilde(r.filePath) };
});
ipcMain.handle('zoi:open', async () => {
  const r = TEST_OPEN ? { canceled: false, filePaths: [TEST_OPEN] } : await dialog.showOpenDialog(win, {
    title: 'Import Zoi data',
    defaultPath: dataDir(),
    filters: [{ name: 'Zoi backup', extensions: ['json'] }],
    properties: ['openFile']
  });
  if (r.canceled || !r.filePaths[0]) return null;
  return { file: r.filePaths[0], display: tilde(r.filePaths[0]), text: fs.readFileSync(r.filePaths[0], 'utf8') };
});

let win = null;
let quitting = false;
const smoke = process.env.ZOI_SMOKE_DIR ? path.resolve(process.env.ZOI_SMOKE_DIR) : null;

/* ---------------- single instance ---------------- */
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!win) return createWindow();
    if (win.isMinimized()) win.restore();
    win.show(); win.focus();
  });
  app.whenReady().then(boot);
}

async function boot(){
  if (!fs.existsSync(ENV_FILE)) fs.writeFileSync(ENV_FILE, ENV_TEMPLATE);
  app.setAboutPanelOptions({
    applicationName: 'Zoi',
    applicationVersion: app.getVersion(),
    copyright: 'A world above the clouds.',
    credits: 'Habits · Tasks · Focus · Self-care · Notes'
  });
  try {
    await require('../server.js').start({ port: PORT, host: '127.0.0.1' });
  } catch (err) {
    const busy = err && err.code === 'EADDRINUSE';
    dialog.showErrorBox('Zoi couldn’t start',
      busy ? `Another program is already using port ${PORT} on this Mac, which Zoi needs for its built-in server.\n\nQuit that program (or restart your Mac) and open Zoi again.`
           : `Zoi’s built-in server failed to start:\n\n${err && err.message}\n\nYour data folder: ${USER_DATA}`);
    app.exit(1);
    return;
  }
  Menu.setApplicationMenu(buildMenu());
  createWindow();
  app.on('activate', () => { if (!win) createWindow(); else win.show(); });
}

/* ---------------- window ---------------- */
function loadState(){
  try {
    const s = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
    const area = screen.getDisplayMatching(s).workArea;     // keep it on a connected display
    const visible = s.x < area.x + area.width - 80 && s.x + s.width > area.x + 80 && s.y >= area.y - 10 && s.y < area.y + area.height - 80;
    return visible ? s : { width: s.width, height: s.height };
  } catch { return { width: 1440, height: 900 }; }
}
function saveState(){
  if (!win || win.isDestroyed() || win.isMinimized() || win.isFullScreen()) return;
  try { fs.writeFileSync(STATE_FILE, JSON.stringify({ ...win.getNormalBounds(), maximized: win.isMaximized() })); } catch {}
}

function createWindow(){
  const st = loadState();
  win = new BrowserWindow({
    x: st.x, y: st.y, width: st.width || 1440, height: st.height || 900,
    minWidth: 980, minHeight: 640,
    title: 'Zoi',
    backgroundColor: '#020409',
    titleBarStyle: 'hiddenInset',
    trafficLightPosition: { x: 20, y: 23 },
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      spellcheck: true
    }
  });
  if (st.maximized) win.maximize();
  win.once('ready-to-show', () => { if (!smoke) win.show(); });

  // everything that isn't Zoi itself opens in the default browser
  const external = (url) => { if (/^(https?|mailto):/i.test(url)) shell.openExternal(url); };
  win.webContents.setWindowOpenHandler(({ url }) => { if (!url.startsWith(ORIGIN)) external(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith(ORIGIN)) { e.preventDefault(); external(url); } });

  // before the window goes away, push any unsynced edits to the server
  win.on('close', (e) => {
    saveState();
    if (win._flushed) return;
    e.preventDefault();
    const flush = win.webContents.executeJavaScript('window.Store ? Store.flushNow() : null').catch(() => {});
    Promise.race([flush, new Promise((r) => setTimeout(r, 2000))]).finally(() => {
      if (win && !win.isDestroyed()){ win._flushed = true; win.close(); }
    });
  });
  win.on('closed', () => { win = null; if (quitting || smoke) app.quit(); });
  win.on('resized', saveState); win.on('moved', saveState);

  win.loadURL(ORIGIN + '/');
  if (smoke) runSmoke(win);
}

app.on('before-quit', () => { quitting = true; });
app.on('window-all-closed', () => { if (process.platform !== 'darwin' || quitting) app.quit(); });

// no other kinds of web content, ever
app.on('web-contents-created', (_e, contents) => {
  contents.on('will-attach-webview', (e) => e.preventDefault());
});

/* ---------------- menu ---------------- */
const run = (js) => () => { if (win) { win.show(); win.webContents.executeJavaScript(js).catch(() => {}); } };
const go = (view) => run(`App.go(${JSON.stringify(view)})`);

function openConfig(){
  if (!fs.existsSync(ENV_FILE)) fs.writeFileSync(ENV_FILE, ENV_TEMPLATE);
  shell.openPath(ENV_FILE);
}

function buildMenu(){
  return Menu.buildFromTemplate([
    { label: 'Zoi', submenu: [
      { role: 'about', label: 'About Zoi' },
      { type: 'separator' },
      { label: 'Settings…', accelerator: 'Cmd+,', click: go('settings') },
      { type: 'separator' },
      { role: 'services' },
      { type: 'separator' },
      { role: 'hide', label: 'Hide Zoi' }, { role: 'hideOthers' }, { role: 'unhide' },
      { type: 'separator' },
      { role: 'quit', label: 'Quit Zoi' }
    ]},
    { label: 'File', submenu: [
      { label: 'New Habit', accelerator: 'Cmd+N', click: run("App.go('habits'); Habits.openEditor()") },
      { label: 'New Task', accelerator: 'Cmd+Shift+N', click: run("App.go('tasks'); Views.tasks.openEditor()") },
      { label: 'New Note', accelerator: 'Cmd+Alt+N', click: run("App.go('notes'); setTimeout(()=>{const b=document.getElementById('newNote'); if(b) b.click();},60)") },
      { type: 'separator' },
      { label: 'Export Data…', accelerator: 'Cmd+Shift+E', click: run('Views.settings.exportData()') },
      { label: 'Import Data…', accelerator: 'Cmd+Shift+I', click: run('Views.settings.importData()') },
      { label: 'Show Data File in Finder', click: run('window.zoiDesktop && zoiDesktop.reveal(Store.KEY)') },
      { type: 'separator' },
      { role: 'close' }
    ]},
    { role: 'editMenu' },
    { label: 'Go', submenu: [
      { label: 'Dashboard', accelerator: 'Cmd+1', click: go('dashboard') },
      { label: 'Tasks', accelerator: 'Cmd+2', click: go('tasks') },
      { label: 'Habits', accelerator: 'Cmd+3', click: go('habits') },
      { label: 'Focus', accelerator: 'Cmd+4', click: go('focus') },
      { label: 'Self-care', accelerator: 'Cmd+5', click: go('selfcare') },
      { label: 'Thought Parking', accelerator: 'Cmd+6', click: go('thoughts') },
      { label: 'Notes', accelerator: 'Cmd+7', click: go('notes') }
    ]},
    { label: 'View', submenu: [
      { label: 'Replay Opening', click: run('Intro.play()') },
      { type: 'separator' },
      { role: 'reload' },
      { role: 'toggleDevTools' },
      { type: 'separator' },
      { role: 'resetZoom' }, { role: 'zoomIn' }, { role: 'zoomOut' },
      { type: 'separator' },
      { role: 'togglefullscreen' }
    ]},
    { role: 'windowMenu' },
    { role: 'help', submenu: [
      { label: 'Open Data Folder', click: () => { fs.mkdirSync(dataDir(), { recursive: true }); shell.openPath(dataDir()); } },
      { label: 'Open App Support Folder (database)', click: () => shell.openPath(USER_DATA) },
      { label: 'Open Backups Folder', click: () => { const d = path.join(USER_DATA, 'backups'); fs.mkdirSync(d, { recursive: true }); shell.openPath(d); } },
      { label: 'Edit Settings File (zoi.env)…', click: openConfig }
    ]}
  ]);
}

/* ---------------- self-test (ZOI_SMOKE_DIR) ----------------
   Drives the real packaged app: screenshots each step and records console
   errors, then quits. ZOI_SMOKE_STEPS is a JSON array of [name, js] pairs. */
function runSmoke(w){
  fs.mkdirSync(smoke, { recursive: true });
  const logs = [];
  w.webContents.on('console-message', (e) => logs.push(`[${e.level}] ${e.message}`));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const shot = async (name) => fs.writeFileSync(path.join(smoke, name + '.png'), (await w.webContents.capturePage()).toPNG());
  let steps = [];
  try { steps = JSON.parse(process.env.ZOI_SMOKE_STEPS || '[]'); } catch {}
  w.webContents.once('did-finish-load', async () => {
    const results = [];
    try {
      w.showInactive();
      await wait(Number(process.env.ZOI_SMOKE_SETTLE || 3000));
      await shot('00-launch');
      let i = 1;
      for (const [name, js, ms] of steps) {
        let value;
        try { value = await w.webContents.executeJavaScript(js); }
        catch (err) { value = 'ERROR: ' + err.message; }
        results.push({ step: name, value });
        await wait(ms || 1500);
        await shot(String(i++).padStart(2, '0') + '-' + name);
      }
    } catch (err) { results.push({ step: 'smoke', value: 'ERROR: ' + err.message }); }
    fs.writeFileSync(path.join(smoke, 'result.json'), JSON.stringify({ results, console: logs, userData: USER_DATA }, null, 2));
    quitting = true; w._flushed = false; w.close();
  });
}
