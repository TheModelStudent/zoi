/* ===========================================================
   Zoi — end-to-end smoke test (no framework, uses built-in fetch)
   Boots the server on a temp DB, exercises the full auth + sync +
   security surface, prints PASS/FAIL, and exits non-zero on failure.
   Run:  npm test
   =========================================================== */
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const assert = require('assert');

const PORT = 4399;
const BASE = `http://localhost:${PORT}`;
const ORIGIN = BASE;
const DB = path.join(require('os').tmpdir(), `zoi-smoke-${Date.now()}.db`);

let passed = 0;
const results = [];
async function check(name, fn){
  try { await fn(); results.push(`  \x1b[32m✓\x1b[0m ${name}`); passed++; }
  catch (e){ results.push(`  \x1b[31m✗ ${name} — ${e.message}\x1b[0m`); }
}
const api = (method, p, body, cookie) => fetch(BASE + p, {
  method,
  headers: { 'Content-Type': 'application/json', 'Origin': ORIGIN, ...(cookie ? { Cookie: cookie } : {}) },
  body: body !== undefined ? JSON.stringify(body) : undefined
});
const cookieOf = (res) => (res.headers.get('set-cookie') || '').split(';')[0];

(async () => {
  const server = spawn('node', ['server.js'], {
    env: { ...process.env, PORT: String(PORT), TURSO_DATABASE_URL: 'file:' + DB, NODE_ENV: 'test', BACKUP_ENABLED: 'false' },
    stdio: 'ignore'
  });
  // wait for health
  for (let i = 0; i < 50; i++){
    try { if ((await fetch(BASE + '/healthz')).ok) break; } catch {}
    await new Promise(r => setTimeout(r, 100));
  }

  let cookie;
  const email = `smoke_${Date.now()}@zoi.test`;

  await check('health endpoint responds', async () => {
    const r = await fetch(BASE + '/healthz'); assert.equal(r.status, 200);
    assert.equal((await r.json()).status, 'ok');
  });
  await check('signup creates account (201) + session cookie', async () => {
    const r = await api('POST', '/api/auth/signup', { email, password: 'pass1234', name: 'Smoke', remember: true });
    assert.equal(r.status, 201); cookie = cookieOf(r);
    assert.ok(cookie, 'no session cookie set');
  });
  await check('duplicate signup rejected (409)', async () => {
    assert.equal((await api('POST', '/api/auth/signup', { email, password: 'pass1234' })).status, 409);
  });
  await check('weak password rejected (400)', async () => {
    assert.equal((await api('POST', '/api/auth/signup', { email: 'x@y.zz', password: '123' })).status, 400);
  });
  await check('me returns the user with the cookie', async () => {
    const r = await api('GET', '/api/auth/me', undefined, cookie);
    assert.equal((await r.json()).user.email, email);
  });
  await check('me without cookie returns null', async () => {
    assert.equal((await (await api('GET', '/api/auth/me')).json()).user, null);
  });
  await check('data is unreadable without auth (401)', async () => {
    assert.equal((await api('GET', '/api/data')).status, 401);
  });
  await check('PUT then GET data round-trips (cross-device persistence)', async () => {
    assert.equal((await api('PUT', '/api/data', { data: { tasks: [{ id: 't', title: 'hi' }] } }, cookie)).status, 200);
    const got = await (await api('GET', '/api/data', undefined, cookie)).json();
    assert.equal(got.data.tasks[0].title, 'hi');
  });
  /* ---- versioned sync: two devices, one account ---- */
  let v1;
  await check('versioned PUT with the current version succeeds and returns a newer one', async () => {
    const cur = await (await api('GET', '/api/data', undefined, cookie)).json();
    const r = await api('PUT', '/api/data', { data: { tasks: [{ id: 't', title: 'device A' }] }, baseUpdatedAt: cur.updatedAt }, cookie);
    assert.equal(r.status, 200);
    v1 = (await r.json()).updatedAt;
    assert.ok(v1 > cur.updatedAt, 'version did not advance');
  });
  await check('stale device is refused (409) and handed the newer document', async () => {
    const stale = v1 - 1;     // device B still holds an older copy
    const r = await api('PUT', '/api/data', { data: { tasks: [{ id: 't', title: 'device B (stale)' }] }, baseUpdatedAt: stale }, cookie);
    assert.equal(r.status, 409);
    const body = await r.json();
    assert.equal(body.data.tasks[0].title, 'device A');
    assert.equal(body.updatedAt, v1);
    const now = await (await api('GET', '/api/data', undefined, cookie)).json();
    assert.equal(now.data.tasks[0].title, 'device A', 'stale write overwrote newer data');
  });
  await check('"no document yet" write is refused when one exists (409)', async () => {
    const r = await api('PUT', '/api/data', { data: { tasks: [] }, baseUpdatedAt: null }, cookie);
    assert.equal(r.status, 409);
  });
  await check('retry with the server version after merging succeeds', async () => {
    const r = await api('PUT', '/api/data', { data: { tasks: [{ id: 't', title: 'device A' }, { id: 'u', title: 'device B' }] }, baseUpdatedAt: v1 }, cookie);
    assert.equal(r.status, 200);
    const now = await (await api('GET', '/api/data', undefined, cookie)).json();
    assert.equal(now.data.tasks.length, 2);
  });
  await check('versioned PUT rejects a malformed version (400)', async () => {
    assert.equal((await api('PUT', '/api/data', { data: {}, baseUpdatedAt: 'abc' }, cookie)).status, 400);
  });
  await check('public config reports provider + desktop flags', async () => {
    const c = await (await fetch(BASE + '/api/config')).json();
    assert.ok('googleClientId' in c && 'desktop' in c && 'mail' in c);
  });

  await check('cross-origin POST blocked by CSRF guard (403)', async () => {
    const r = await fetch(BASE + '/api/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Origin': 'http://evil.example' }, body: '{}'
    });
    assert.equal(r.status, 403);
  });
  await check('login with wrong password fails (401)', async () => {
    assert.equal((await api('POST', '/api/auth/login', { email, password: 'wrong' })).status, 401);
  });
  await check('change password works, old password then fails', async () => {
    assert.equal((await api('POST', '/api/auth/password', { currentPassword: 'pass1234', newPassword: 'newpass99' }, cookie)).status, 200);
    assert.equal((await api('POST', '/api/auth/login', { email, password: 'pass1234' })).status, 401);
    const r = await api('POST', '/api/auth/login', { email, password: 'newpass99' });
    assert.equal(r.status, 200); cookie = cookieOf(r);
  });
  await check('profile update changes name', async () => {
    const r = await api('PATCH', '/api/auth/profile', { name: 'Renamed' }, cookie);
    assert.equal((await r.json()).user.name, 'Renamed');
  });
  await check('password reset flow (forgot → reset → login)', async () => {
    const f = await (await api('POST', '/api/auth/forgot', { email })).json();
    const token = new URL(f.resetUrl).searchParams.get('reset');
    assert.equal((await api('POST', '/api/auth/reset', { token, password: 'resetpw123' })).status, 200);
    const r = await api('POST', '/api/auth/login', { email, password: 'resetpw123' });
    assert.equal(r.status, 200); cookie = cookieOf(r);
  });
  await check('unknown /api route returns JSON 404', async () => {
    const r = await api('GET', '/api/nope'); assert.equal(r.status, 404);
    assert.ok((await r.json()).error);
  });
  await check('account deletion removes the account (login then 401)', async () => {
    assert.equal((await api('DELETE', '/api/auth/account', { password: 'resetpw123' }, cookie)).status, 200);
    assert.equal((await api('POST', '/api/auth/login', { email, password: 'resetpw123' })).status, 401);
  });
  await check('server source is not web-accessible (returns SPA shell)', async () => {
    const r = await fetch(BASE + '/server.js');
    assert.ok((await r.text()).startsWith('<!DOCTYPE html>'), 'server.js leaked source');
  });

  server.kill('SIGKILL');
  try { fs.rmSync(DB, { force: true }); fs.rmSync(DB + '-wal', { force: true }); fs.rmSync(DB + '-shm', { force: true }); } catch {}

  console.log(`\nZoi smoke test\n${results.join('\n')}`);
  const total = results.length;
  console.log(`\n${passed}/${total} passed\n`);
  process.exit(passed === total ? 0 : 1);
})();
