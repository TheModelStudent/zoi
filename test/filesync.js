/* ===========================================================
   Zoi — tests for the data-file logic (public/js/filesync.js)
   Includes a simulation of two devices sharing one file in a
   synced folder (iCloud Drive / Dropbox).
   Run: node test/filesync.js   (also part of `npm test`)
   =========================================================== */
const assert = require('assert');
const FS = require('../public/js/filesync.js');
const { same } = require('../public/js/sync.js');

let passed = 0, failed = 0;
function check(name, fn){
  try { fn(); console.log(`  \x1b[32m✓\x1b[0m ${name}`); passed++; }
  catch (e){ console.log(`  \x1b[31m✗ ${name} — ${e.message}\x1b[0m`); failed++; }
}

const EMPTY = { habits: [], tasks: [], thoughts: [], notes: [], logs: {}, settings: { name: 'there' } };
const copy = (o) => JSON.parse(JSON.stringify(o));
const fileOf = (data) => ({ state: 'ok', text: FS.fileText(data, 'test') });
const withHabit = (doc, id, name) => { const d = copy(doc); d.habits.push({ id, name }); return d; };

console.log('\nZoi data file');

check('first save on a device with data creates the file', () => {
  const r = FS.reconcile({ local: withHabit(EMPTY, 'h1', 'Read'), base: null, file: { state: 'missing' }, defaults: EMPTY });
  assert.strictEqual(r.action, 'write');
});

check('a fresh device never writes first (no file, no data)', () => {
  const r = FS.reconcile({ local: copy(EMPTY), base: null, file: { state: 'missing' }, defaults: EMPTY });
  assert.strictEqual(r.action, 'none');
});

check('placeholders the app creates by itself (empty food day, 0 ml water) are not "data"', () => {
  const fresh = copy(EMPTY); fresh.food = { '2026-12-07': [] }; fresh.water = { '2026-12-07': 0 };
  assert.strictEqual(FS.hasContent(fresh), false);
  assert.strictEqual(FS.reconcile({ local: fresh, base: null, file: { state: 'missing' }, defaults: EMPTY }).action, 'none');
  fresh.water['2026-12-07'] = 250;
  assert.strictEqual(FS.hasContent(fresh), true);
});

check('a fresh device adopts an existing file instead of overwriting it', () => {
  const months = withHabit(EMPTY, 'h1', 'Read');
  const r = FS.reconcile({ local: copy(EMPTY), base: null, file: fileOf(months), defaults: EMPTY });
  assert.strictEqual(r.action, 'adopt');
  assert.strictEqual(r.data.habits[0].name, 'Read');
});

check('an unreadable file is "unknown", never treated as empty', () => {
  const r = FS.reconcile({ local: withHabit(EMPTY, 'h1', 'Read'), base: copy(EMPTY), file: { state: 'unreadable', error: 'EACCES' }, defaults: EMPTY });
  assert.strictEqual(r.action, 'unknown');
});

check('a half-synced (truncated) file is "unknown"', () => {
  const text = FS.fileText(withHabit(EMPTY, 'h1', 'Read'));
  const r = FS.reconcile({ local: withHabit(EMPTY, 'h2', 'Run'), base: copy(EMPTY), file: { state: 'ok', text: text.slice(0, text.length / 2) }, defaults: EMPTY });
  assert.strictEqual(r.action, 'unknown');
});

check('a file that is not Zoi data is "unknown"', () => {
  const r = FS.reconcile({ local: copy(EMPTY), base: null, file: { state: 'ok', text: '{"hello":1}' }, defaults: EMPTY });
  assert.strictEqual(r.action, 'unknown');
});

check('only this device changed → write', () => {
  const base = withHabit(EMPTY, 'h1', 'Read');
  const r = FS.reconcile({ local: withHabit(base, 'h2', 'Run'), base, file: fileOf(base), defaults: EMPTY });
  assert.strictEqual(r.action, 'write');
});

check('only the file changed → adopt it', () => {
  const base = withHabit(EMPTY, 'h1', 'Read');
  const r = FS.reconcile({ local: copy(base), base, file: fileOf(withHabit(base, 'h9', 'Stretch')), defaults: EMPTY });
  assert.strictEqual(r.action, 'adopt');
  assert.strictEqual(r.data.habits.length, 2);
});

check('both changed → merged, keeping both', () => {
  const base = withHabit(EMPTY, 'h1', 'Read');
  const r = FS.reconcile({ local: withHabit(base, 'h2', 'Run'), base, file: fileOf(withHabit(base, 'h3', 'Swim')), defaults: EMPTY });
  assert.strictEqual(r.action, 'merge');
  assert.deepStrictEqual(r.data.habits.map(h => h.id).sort(), ['h1', 'h2', 'h3']);
});

check('older files still load (Mac app format 1 and bare exports)', () => {
  const data = withHabit(EMPTY, 'h1', 'Read');
  assert.strictEqual(FS.parseFile(JSON.stringify({ app: 'zoi', format: 1, savedAt: 1, data })).data.habits[0].name, 'Read');
  assert.strictEqual(FS.parseFile(JSON.stringify(data)).data.habits[0].name, 'Read');
});

/* ---- two devices, one shared file ---- */
check('simulation: two Macs sharing an iCloud file end up identical', () => {
  let shared = null;                                   // the file in the synced folder
  const device = () => ({ local: copy(EMPTY), base: null });
  const sync = (dev) => {
    const file = shared == null ? { state: 'missing' } : { state: 'ok', text: shared };
    const r = FS.reconcile({ local: dev.local, base: dev.base, file, defaults: EMPTY });
    if (r.action === 'adopt' || r.action === 'merge') dev.local = r.data;
    if (r.action === 'write' || r.action === 'merge') shared = FS.fileText(dev.local, 'x');
    if (r.action !== 'unknown' && !(r.action === 'none' && file.state === 'missing')) dev.base = copy(dev.local);
    return r.action;
  };
  const A = device(), B = device();
  A.local = withHabit(A.local, 'h1', 'Read');
  assert.strictEqual(sync(A), 'write');                // A creates the file
  assert.strictEqual(sync(B), 'adopt');                // B (empty) picks it up, writes nothing
  B.local.tasks.push({ id: 't1', title: 'Pay rent' }); // both edit while apart
  A.local.notes.push({ id: 'n1', title: 'Ideas' });
  assert.strictEqual(sync(A), 'write');                // A saves first
  assert.strictEqual(sync(B), 'merge');                // B sees A's change and merges
  assert.strictEqual(sync(A), 'adopt');                // A picks up the merged file
  assert.ok(same(A.local, B.local), 'devices differ');
  assert.strictEqual(A.local.tasks.length + A.local.notes.length + A.local.habits.length, 3);
  B.local.habits = [];                                 // a deletion travels too
  sync(B); sync(A);
  assert.strictEqual(A.local.habits.length, 0);
});

console.log(`\n${passed}/${passed + failed} passed\n`);
process.exit(failed ? 1 : 0);
