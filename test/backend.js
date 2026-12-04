/* ===========================================================
   Zoi — backend module tests (mail rendering, local backups)
   Runs in-process against a throwaway database.
   Run: node test/backend.js   (also part of `npm test`)
   =========================================================== */
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'zoi-backend-'));
process.env.TURSO_DATABASE_URL = 'file:' + path.join(dir, 'zoi.db');
process.env.BACKUP_KEEP = '2';
process.env.SMTP_URL = 'json';            // build messages without sending

const { init, Users } = require('../backend/db');
const backup = require('../backend/backup');
const mail = require('../backend/mail');

let passed = 0, failed = 0;
async function check(name, fn){
  try { await fn(); console.log(`  \x1b[32m✓\x1b[0m ${name}`); passed++; }
  catch (e){ console.log(`  \x1b[31m✗ ${name} — ${e.message}\x1b[0m`); failed++; }
}

(async () => {
  console.log('\nZoi backend modules');
  await init();

  await check('mail: reset email is built and handed to the transport', async () => {
    assert.strictEqual(mail.enabled(), true);
    const ok = await mail.send('reset', { email: 'a@b.co', name: 'A <script>' }, 'http://x/?reset=tok&x=1');
    assert.strictEqual(ok, true);
  });

  await check('backup: snapshot is a valid copy of the database', async () => {
    await Users.create({ email: 'snap@zoi.test', name: 'Snap', password_hash: 'x' });
    const file = await backup.snapshot();
    assert.ok(fs.existsSync(file), 'no snapshot file');
    const { createClient } = require('@libsql/client');
    const copy = createClient({ url: 'file:' + file });
    const row = (await copy.execute("SELECT email FROM users WHERE email = 'snap@zoi.test'")).rows[0];
    assert.ok(row, 'snapshot is missing data');
  });

  await check('backup: old snapshots are rotated (BACKUP_KEEP)', async () => {
    await new Promise((r) => setTimeout(r, 5)); await backup.snapshot();
    await new Promise((r) => setTimeout(r, 5)); await backup.snapshot();
    assert.strictEqual(backup.list().length, 2);
  });

  fs.rmSync(dir, { recursive: true, force: true });
  console.log(`\n${passed}/${passed + failed} passed\n`);
  process.exit(failed ? 1 : 0);
})();
