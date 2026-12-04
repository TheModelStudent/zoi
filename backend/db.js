/* ===========================================================
   Zoi — database layer (libSQL / Turso, async)
   • Local dev: leave TURSO_* unset → uses a local SQLite file
     (file:./data/zoi.db) via the embedded libSQL driver. Offline-friendly.
   • Production: set TURSO_DATABASE_URL (libsql://…turso.io) and
     TURSO_AUTH_TOKEN → data lives in Turso and survives Render
     restarts / idle spin-downs.
   =========================================================== */
const path = require('path');
const fs = require('fs');
const { createClient } = require('@libsql/client');

const LOCAL_FILE = process.env.DATABASE_PATH || path.join(__dirname, '..', 'data', 'zoi.db');
const URL = process.env.TURSO_DATABASE_URL || ('file:' + LOCAL_FILE);
const IS_FILE = URL.startsWith('file:');
const DB_PATH = IS_FILE ? URL.replace(/^file:/, '') : URL;   // human-readable label for logs

// ensure the local data dir exists when using a file: URL
if (IS_FILE) fs.mkdirSync(path.dirname(LOCAL_FILE), { recursive: true });

const db = createClient({
  url: URL,
  authToken: process.env.TURSO_AUTH_TOKEN,   // ignored for file: URLs
  intMode: 'number'                          // ids/timestamps are within JS safe-int range
});

/* ---------------- tiny query helpers ---------------- */
async function all(sql, args = []) { return (await db.execute({ sql, args })).rows; }
async function get(sql, args = []) { return (await db.execute({ sql, args })).rows[0]; }
async function run(sql, args = []) { return db.execute({ sql, args }); }

/* ---------------- schema + migrations (run once at boot) ---------------- */
async function ensureColumn(table, column, ddl){
  const cols = await all(`PRAGMA table_info(${table})`);
  if (!cols.some(c => c.name === column)) await run(`ALTER TABLE ${table} ADD COLUMN ${ddl}`);
}

async function init(){
  await db.executeMultiple(`
    CREATE TABLE IF NOT EXISTS users (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      email          TEXT UNIQUE NOT NULL,
      name           TEXT NOT NULL,
      password_hash  TEXT,
      provider       TEXT NOT NULL DEFAULT 'email',
      email_verified INTEGER NOT NULL DEFAULT 0,
      created_at     INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash  TEXT PRIMARY KEY,
      user_id     INTEGER NOT NULL,
      remember    INTEGER NOT NULL DEFAULT 0,
      created_at  INTEGER NOT NULL,
      expires_at  INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS app_data (
      user_id     INTEGER PRIMARY KEY,
      data        TEXT NOT NULL,
      updated_at  INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS auth_tokens (
      token_hash  TEXT PRIMARY KEY,
      user_id     INTEGER NOT NULL,
      kind        TEXT NOT NULL,
      created_at  INTEGER NOT NULL,
      expires_at  INTEGER NOT NULL,
      used        INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
    CREATE INDEX IF NOT EXISTS idx_tokens_user   ON auth_tokens(user_id);
  `);
  // lightweight migrations for databases created by older versions
  await ensureColumn('users', 'email_verified', 'email_verified INTEGER NOT NULL DEFAULT 0');
  await ensureColumn('sessions', 'remember', 'remember INTEGER NOT NULL DEFAULT 0');
  await purge();                                   // drop expired sessions/tokens on boot
  setInterval(() => purge().catch(() => {}), 60 * 60 * 1000).unref();
}

const publicUser = (u) => u && {
  id: u.id, email: u.email, name: u.name,
  provider: u.provider, emailVerified: !!u.email_verified, createdAt: u.created_at
};

const Users = {
  byEmail(email){ return get('SELECT * FROM users WHERE email = ?', [String(email).toLowerCase()]); },
  byId(id){ return get('SELECT * FROM users WHERE id = ?', [id]); },
  async create({ email, name, password_hash = null, provider = 'email', email_verified = 0 }){
    const r = await run(
      'INSERT INTO users (email, name, password_hash, provider, email_verified, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      [String(email).toLowerCase(), name, password_hash, provider, email_verified ? 1 : 0, Date.now()]
    );
    return Users.byId(Number(r.lastInsertRowid));
  },
  async updateProfile(id, { name, email }){
    await run('UPDATE users SET name = COALESCE(?, name), email = COALESCE(?, email) WHERE id = ?',
      [name ?? null, email ? String(email).toLowerCase() : null, id]);
    return Users.byId(id);
  },
  setPassword(id, hash){ return run('UPDATE users SET password_hash = ? WHERE id = ?', [hash, id]); },
  setVerified(id){ return run('UPDATE users SET email_verified = 1 WHERE id = ?', [id]); },
  // explicit cascade — don't depend on remote FK enforcement being on
  async remove(id){
    await run('DELETE FROM sessions    WHERE user_id = ?', [id]);
    await run('DELETE FROM app_data    WHERE user_id = ?', [id]);
    await run('DELETE FROM auth_tokens WHERE user_id = ?', [id]);
    await run('DELETE FROM users       WHERE id = ?', [id]);
  }
};

const Sessions = {
  create(tokenHash, userId, expiresAt, remember = 0){
    return run('INSERT INTO sessions (token_hash, user_id, remember, created_at, expires_at) VALUES (?, ?, ?, ?, ?)',
      [tokenHash, userId, remember ? 1 : 0, Date.now(), expiresAt]);
  },
  get(tokenHash){ return get('SELECT * FROM sessions WHERE token_hash = ?', [tokenHash]); },
  touch(tokenHash, expiresAt){ return run('UPDATE sessions SET expires_at = ? WHERE token_hash = ?', [expiresAt, tokenHash]); },
  destroy(tokenHash){ return run('DELETE FROM sessions WHERE token_hash = ?', [tokenHash]); },
  destroyAllForUser(userId){ return run('DELETE FROM sessions WHERE user_id = ?', [userId]); },
  purgeExpired(){ return run('DELETE FROM sessions WHERE expires_at < ?', [Date.now()]); }
};

const Tokens = {
  create(tokenHash, userId, kind, expiresAt){
    return run('INSERT INTO auth_tokens (token_hash, user_id, kind, created_at, expires_at, used) VALUES (?, ?, ?, ?, ?, 0)',
      [tokenHash, userId, kind, Date.now(), expiresAt]);
  },
  get(tokenHash){ return get('SELECT * FROM auth_tokens WHERE token_hash = ?', [tokenHash]); },
  consume(tokenHash){ return run('UPDATE auth_tokens SET used = 1 WHERE token_hash = ?', [tokenHash]); },
  purgeExpired(){ return run('DELETE FROM auth_tokens WHERE expires_at < ? OR used = 1', [Date.now()]); }
};

const AppData = {
  async get(userId){
    const row = await get('SELECT data, updated_at FROM app_data WHERE user_id = ?', [userId]);
    if (!row) return null;
    try { return { data: JSON.parse(row.data), updatedAt: row.updated_at }; }
    catch { return null; }
  },
  // unconditional write (signup seeding / legacy clients)
  async put(userId, dataObj){
    const json = JSON.stringify(dataObj);
    const now = Date.now();
    await run(`INSERT INTO app_data (user_id, data, updated_at) VALUES (?, ?, ?)
               ON CONFLICT(user_id) DO UPDATE SET data = excluded.data,
                 updated_at = MAX(excluded.updated_at, app_data.updated_at + 1)`,
      [userId, json, now]);
    return (await get('SELECT updated_at FROM app_data WHERE user_id = ?', [userId])).updated_at;
  },
  // compare-and-swap write: succeeds only if the stored version is still the
  // one the client last saw (baseUpdatedAt; null = "I believe there is no doc").
  // A single conditional statement, so two racing devices can't both win.
  // Returns the new updatedAt, or null on a version conflict.
  async putIfVersion(userId, dataObj, baseUpdatedAt){
    const json = JSON.stringify(dataObj);
    const now = Date.now();
    let r;
    if (baseUpdatedAt == null) {
      r = await run('INSERT INTO app_data (user_id, data, updated_at) VALUES (?, ?, ?) ON CONFLICT(user_id) DO NOTHING',
        [userId, json, now]);
    } else {
      r = await run('UPDATE app_data SET data = ?, updated_at = MAX(?, updated_at + 1) WHERE user_id = ? AND updated_at = ?',
        [json, now, userId, baseUpdatedAt]);
    }
    if (!r.rowsAffected) return null;
    return (await get('SELECT updated_at FROM app_data WHERE user_id = ?', [userId])).updated_at;
  }
};

const Stats = {
  async counts(){
    const u = await get('SELECT COUNT(*) n FROM users');
    const s = await get('SELECT COUNT(*) n FROM sessions');
    return { users: u ? u.n : 0, sessions: s ? s.n : 0 };
  }
};

async function purge(){ await Sessions.purgeExpired(); await Tokens.purgeExpired(); }

module.exports = { db, DB_PATH, IS_FILE, init, Users, Sessions, Tokens, AppData, Stats, publicUser };
