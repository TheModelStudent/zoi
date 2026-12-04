/* ===========================================================
   Zoi — backups
   • Local file database (dev + the Mac app): consistent snapshots
     with `VACUUM INTO`, taken at boot and every BACKUP_INTERVAL_HOURS
     (default 6), keeping the newest BACKUP_KEEP (default 10) in a
     `backups/` folder next to the database.
   • Turso: durability is the database service's job (point-in-time
     restore on paid plans), so snapshots are skipped.
   Disable with BACKUP_ENABLED=false.
   =========================================================== */
const fs = require('fs');
const path = require('path');
const log = require('./logger');
const { db, IS_FILE, DB_PATH } = require('./db');

// DB_PATH is the real file path whenever IS_FILE (it may come from TURSO_DATABASE_URL=file:…)
const DIR = path.join(path.dirname(path.resolve(DB_PATH)), 'backups');
const KEEP = Math.max(1, Number(process.env.BACKUP_KEEP || 10));
const EVERY_H = Math.max(0.05, Number(process.env.BACKUP_INTERVAL_HOURS || 6));
let timer = null;

function list(){
  try {
    return fs.readdirSync(DIR).filter((f) => /^zoi-.*\.db$/.test(f)).sort();   // ISO stamps sort chronologically
  } catch { return []; }
}

async function snapshot(){
  fs.mkdirSync(DIR, { recursive: true });
  const file = path.join(DIR, `zoi-${new Date().toISOString().replace(/[:.]/g, '-')}.db`);
  await db.execute({ sql: 'VACUUM INTO ?', args: [file] });
  const all = list();
  for (const old of all.slice(0, Math.max(0, all.length - KEEP))) {
    try { fs.unlinkSync(path.join(DIR, old)); } catch {}
  }
  log.info('backup.done', { file, kept: Math.min(all.length, KEEP) });
  return file;
}

function start(){
  if (process.env.BACKUP_ENABLED === 'false') return log.info('backup.disabled', { reason: 'BACKUP_ENABLED=false' });
  if (!IS_FILE) return log.info('backup.disabled', { reason: 'durability handled by Turso (libSQL)' });
  if (timer) return;
  const run = () => snapshot().catch((e) => log.error('backup.failed', { error: e.message }));
  run();
  timer = setInterval(run, EVERY_H * 60 * 60 * 1000);
  timer.unref();
}

module.exports = { start, snapshot, list, DIR };
