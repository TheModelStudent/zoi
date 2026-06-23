/* ===========================================================
   Zoi — backups
   With Turso/libSQL, durability is handled by the database service
   (Turso keeps your data and offers point-in-time restore on paid
   plans). In local dev the file: database persists on disk. The old
   better-sqlite3 online-backup API isn't available here, so the
   periodic local snapshot is intentionally a no-op.
   =========================================================== */
const log = require('./logger');

function start(){
  log.info('backup.disabled', { reason: 'durability handled by Turso (libSQL)' });
}

module.exports = { start };
