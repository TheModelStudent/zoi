/* ===========================================================
   Zoi — unit tests for the three-way sync merge (public/js/sync.js)
   Run: node test/merge.js   (also part of `npm test`)
   =========================================================== */
const assert = require('assert');
const { merge3 } = require('../public/js/sync.js');

let passed = 0, failed = 0;
function check(name, fn){
  try { fn(); console.log(`  \x1b[32m✓\x1b[0m ${name}`); passed++; }
  catch (e){ console.log(`  \x1b[31m✗ ${name} — ${e.message}\x1b[0m`); failed++; }
}

const base = {
  habits: [{ id: 'h1', name: 'Read' }, { id: 'h2', name: 'Run' }],
  logs: { h1: { '2026-12-01': { done: true } } },
  water: { '2026-12-01': 500 },
  settings: { name: 'Archit', accent: '#8fd4ff', waterGoal: 2500 },
  notes: [{ id: 'n1', title: 'Ideas', body: 'a' }]
};
const copy = (o) => JSON.parse(JSON.stringify(o));

console.log('\nZoi sync merge');

check('no changes anywhere → identical', () => {
  assert.deepStrictEqual(merge3(base, copy(base), copy(base)), base);
});

check('only the server changed → take server', () => {
  const s = copy(base); s.settings.name = 'A.';
  assert.strictEqual(merge3(base, copy(base), s).settings.name, 'A.');
});

check('only this device changed → keep local', () => {
  const l = copy(base); l.water['2026-12-02'] = 750;
  assert.strictEqual(merge3(base, l, copy(base)).water['2026-12-02'], 750);
});

check('different items edited on each device → both kept', () => {
  const l = copy(base); l.habits[0].name = 'Read 20 pages';
  const s = copy(base); s.habits[1].name = 'Run 5k';
  const m = merge3(base, l, s);
  assert.deepStrictEqual(m.habits.map(h => h.name), ['Read 20 pages', 'Run 5k']);
});

check('new items added on both devices → union', () => {
  const l = copy(base); l.habits.push({ id: 'h3', name: 'Meditate' });
  const s = copy(base); s.habits.push({ id: 'h4', name: 'Stretch' });
  assert.deepStrictEqual(merge3(base, l, s).habits.map(h => h.id), ['h1', 'h2', 'h3', 'h4']);
});

check('different days logged on each device → both kept', () => {
  const l = copy(base); l.logs.h1['2026-12-02'] = { done: true };
  const s = copy(base); s.logs.h1['2026-12-03'] = { done: true };
  assert.deepStrictEqual(Object.keys(merge3(base, l, s).logs.h1).sort(), ['2026-12-01', '2026-12-02', '2026-12-03']);
});

check('same field edited on both → this device wins', () => {
  const l = copy(base); l.settings.accent = '#ff0000';
  const s = copy(base); s.settings.accent = '#00ff00';
  const m = merge3(base, l, s);
  assert.strictEqual(m.settings.accent, '#ff0000');
});

check('server edits other fields of the same object → merged field by field', () => {
  const l = copy(base); l.settings.accent = '#ff0000';
  const s = copy(base); s.settings.waterGoal = 3000;
  const m = merge3(base, l, s);
  assert.strictEqual(m.settings.accent, '#ff0000');
  assert.strictEqual(m.settings.waterGoal, 3000);
});

check('deleted on server, untouched here → deleted', () => {
  const s = copy(base); s.habits = s.habits.filter(h => h.id !== 'h2');
  assert.deepStrictEqual(merge3(base, copy(base), s).habits.map(h => h.id), ['h1']);
});

check('deleted here, untouched on server → deleted', () => {
  const l = copy(base); delete l.water['2026-12-01'];
  assert.ok(!('2026-12-01' in merge3(base, l, copy(base)).water));
});

check('deleted on one side but edited on the other → edit survives', () => {
  const l = copy(base); l.notes[0].body = 'a — important addition';
  const s = copy(base); s.notes = [];
  assert.strictEqual(merge3(base, l, s).notes[0].body, 'a — important addition');
});

check('no base (fresh device) → server data is not discarded', () => {
  const fresh = { habits: [], settings: { name: 'there', accent: '#8fd4ff', waterGoal: 2500 } };
  const server = copy(base);
  const m = merge3(fresh, copy(fresh), server);
  assert.strictEqual(m.settings.name, 'Archit');
  assert.strictEqual(m.habits.length, 2);
});

console.log(`\n${passed}/${passed + failed} passed\n`);
process.exit(failed ? 1 : 0);
