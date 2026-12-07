/* ===========================================================
   Zoi — tests for streaks, schedules and completion rates
   (HabitLogic / TaskLogic / D in public/js/store.js)

   The code runs in a sandbox with a fixed clock, and the whole file
   runs once per time zone (UTC, Berlin, Los Angeles), with dates on
   both sides of the 2026 daylight-saving changes, because date bugs
   usually hide in exactly those places.
   Run: node test/logic.js   (also part of `npm test`)
   =========================================================== */
const { spawnSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const ZONES = ['UTC', 'Europe/Berlin', 'America/Los_Angeles'];

/* ---- parent: run this file once per time zone ---- */
if (!process.env.ZOI_TZ_RUN) {
  let failed = 0;
  for (const tz of ZONES) {
    const r = spawnSync(process.execPath, [__filename], { env: { ...process.env, TZ: tz, ZOI_TZ_RUN: '1' }, encoding: 'utf8' });
    process.stdout.write(r.stdout); process.stderr.write(r.stderr);
    if (r.status !== 0) failed++;
  }
  process.exit(failed ? 1 : 0);
}

/* ---- child: the tests ---- */
const RealDate = Date;
let NOW = new RealDate(2026, 3, 1, 12, 0).getTime();          // set per test with at()
class FakeDate extends RealDate {
  constructor(...a) { if (a.length === 0) super(NOW); else super(...a); }
  static now() { return NOW; }
}
const at = (y, m, d, hh = 12, mm = 0) => { NOW = new RealDate(y, m - 1, d, hh, mm).getTime(); };

const ctx = {
  console, Math, JSON, Object, Array, Number, String, Boolean, Set, Map, Promise, Error,
  setTimeout() {}, clearTimeout() {}, setInterval() {}, structuredClone,
  Date: FakeDate,
  localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} },
  document: { getElementById() { return null; }, querySelector() { return null; }, addEventListener() {} },
};
ctx.window = ctx; ctx.globalThis = ctx;
vm.createContext(ctx);
for (const f of ['sync.js', 'filesync.js', 'store.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'public', 'js', f), 'utf8'), ctx, { filename: f });
}
const { Store, HabitLogic, TaskLogic, D } = ctx;
Store.save = () => {};

const fresh = () => {
  Store.data = Store._normalize(null);
  Store.data.settings.weekStart = 1;                    // Monday
};
/** mark a habit done on each 'YYYY-MM-DD' */
const doneOn = (h, ...keys) => keys.forEach((k) => { Store.data.logs[h.id] = Store.data.logs[h.id] || {}; Store.data.logs[h.id][k] = { done: true }; });
/** consecutive day keys from a to b inclusive (local dates) */
const range = (a, b) => { const out = []; for (let d = D.parse(a); D.key(d) <= b; d = D.addDays(d, 1)) out.push(D.key(d)); return out; };
const habit = (extra = {}) => Object.assign({ id: 'h' + Math.random().toString(36).slice(2, 7), name: 'x', goalType: 'check', frequency: { type: 'daily' }, subtasks: [] }, extra);
const close = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-9, `${msg || ''} expected ${b}, got ${a}`);

let passed = 0, failed = 0;
function check(name, fn) {
  try { fresh(); fn(); passed++; }
  catch (e) { console.log(`  \x1b[31m✗ ${name} — ${e.message}\x1b[0m`); failed++; }
}

console.log(`\nZoi streaks & schedules  (TZ=${process.env.TZ})`);

/* ---------- dates ---------- */
check('day keys follow the local clock late at night and just after midnight', () => {
  at(2026, 4, 1, 23, 30); assert.strictEqual(D.today(), '2026-04-01');
  at(2026, 4, 2, 0, 10); assert.strictEqual(D.today(), '2026-04-02');
});

check('adding days across a daylight-saving change lands on the right date', () => {
  assert.strictEqual(D.key(D.addDays(D.parse('2026-03-28'), 2)), '2026-03-30');   // EU spring forward 29 Mar
  assert.strictEqual(D.key(D.addDays(D.parse('2026-03-07'), 2)), '2026-03-09');   // US spring forward 8 Mar
  assert.strictEqual(D.key(D.addDays(D.parse('2026-10-26'), -2)), '2026-10-24');  // EU fall back 25 Oct
  assert.strictEqual(D.key(D.addDays(D.parse('2026-11-02'), -2)), '2026-10-31');  // US fall back 1 Nov
});

check('weeks start on Monday or Sunday as set', () => {
  assert.strictEqual(D.key(D.startOfWeek(D.parse('2026-04-01'), 1)), '2026-03-30');
  assert.strictEqual(D.key(D.startOfWeek(D.parse('2026-04-01'), 0)), '2026-03-29');
  assert.strictEqual(D.key(D.startOfWeek(D.parse('2026-03-29'), 1)), '2026-03-23');   // a Sunday, Monday-start week
});

check('sleep across midnight is counted correctly', () => {
  assert.strictEqual(ctx.minutesBetween('23:00', '07:00'), 480);
  assert.strictEqual(ctx.minutesBetween('07:00', '07:30'), 30);
});

/* ---------- daily habits ---------- */
check('daily streak counts back from today', () => {
  at(2026, 4, 2); const h = habit(); Store.data.habits.push(h);
  doneOn(h, ...range('2026-03-29', '2026-04-02'));
  assert.strictEqual(HabitLogic.currentStreak(h), 5);
});

check('today not done yet does not break the streak', () => {
  at(2026, 4, 2, 9); const h = habit();
  doneOn(h, ...range('2026-03-29', '2026-04-01'));
  assert.strictEqual(HabitLogic.currentStreak(h), 4);
});

check('a missed day yesterday ends the streak', () => {
  at(2026, 4, 2); const h = habit();
  doneOn(h, ...range('2026-03-25', '2026-03-31'));
  assert.strictEqual(HabitLogic.currentStreak(h), 0);
});

check('streaks run straight through both daylight-saving changes', () => {
  const h = habit();
  doneOn(h, ...range('2026-03-01', '2026-04-02'));
  at(2026, 4, 2); assert.strictEqual(HabitLogic.currentStreak(h), 33);
  const g = habit();
  doneOn(g, ...range('2026-10-20', '2026-11-03'));
  at(2026, 11, 3, 0, 10); assert.strictEqual(HabitLogic.currentStreak(g), 15);
});

check('just after midnight, yesterday still counts and today is open', () => {
  const h = habit(); doneOn(h, ...range('2026-03-30', '2026-04-01'));
  at(2026, 4, 2, 0, 10); assert.strictEqual(HabitLogic.currentStreak(h), 3);
});

check('custom days: only the chosen weekdays count', () => {
  at(2026, 4, 1, 8);                                    // Wednesday, not done yet
  const h = habit({ frequency: { type: 'custom', days: [1, 3, 5] } });   // Mon Wed Fri
  doneOn(h, '2026-03-30', '2026-03-27', '2026-03-25');  // Mon, Fri, Wed — 23 Mar (Mon) missed
  assert.strictEqual(HabitLogic.scheduledOn(h, D.parse('2026-03-29')), false);   // Sunday
  assert.strictEqual(HabitLogic.currentStreak(h), 3);
});

check('longest streak finds the best run, current run can be shorter', () => {
  at(2026, 4, 20); const h = habit();
  doneOn(h, ...range('2026-03-01', '2026-03-03'));      // 3
  doneOn(h, ...range('2026-03-10', '2026-03-15'));      // 6
  doneOn(h, ...range('2026-04-19', '2026-04-20'));      // 2 (current)
  assert.strictEqual(HabitLogic.longestStreak(h), 6);
  assert.strictEqual(HabitLogic.currentStreak(h), 2);
});

check('count goals are done only when the target is reached', () => {
  const h = habit({ goalType: 'count', targetCount: 8 });
  Store.data.logs[h.id] = { '2026-04-01': { count: 7 }, '2026-04-02': { count: 8 } };
  assert.strictEqual(HabitLogic.isComplete(h, '2026-04-01'), false);
  assert.strictEqual(HabitLogic.isComplete(h, '2026-04-02'), true);
  close(HabitLogic.progress(h, '2026-04-01'), 7 / 8);
});

/* ---------- completion rate ---------- */
check('a new habit is not punished for the days before it existed', () => {
  at(2026, 4, 2, 20);
  const h = habit({ createdAt: new Date(2026, 2, 31, 9).getTime() });
  doneOn(h, '2026-03-31', '2026-04-01', '2026-04-02');
  close(HabitLogic.completionRate(h, 30), 1, '3 of 3 days:');
});

check('today counts toward the rate only once it is done', () => {
  at(2026, 4, 2, 9);
  const h = habit({ createdAt: new Date(2026, 2, 31, 9).getTime() });
  doneOn(h, '2026-03-31');                              // 1 Apr missed, 2 Apr still open
  close(HabitLogic.completionRate(h, 30), 0.5);
});

check('older habit: done 15 of the last 29 days → 15/29', () => {
  at(2026, 4, 30, 8);
  const h = habit({ createdAt: new Date(2026, 0, 1).getTime() });
  const days = range('2026-04-01', '2026-04-29');       // the 29 days before today
  doneOn(h, ...days.filter((_, i) => i % 2 === 0));     // 15 of them
  close(HabitLogic.completionRate(h, 30), 15 / 29);
});

check('imported logs older than the habit\'s creation date still count', () => {
  at(2026, 4, 10, 8);
  const h = habit({ createdAt: new Date(2026, 3, 10).getTime() });   // made today, logs go back further
  doneOn(h, ...range('2026-04-01', '2026-04-09'));
  close(HabitLogic.completionRate(h, 30), 1);
});

/* ---------- N× per week ---------- */
check('3×/week: meeting the target each week is a perfect score, not 3/7', () => {
  at(2026, 4, 1, 8);                                    // Wed; this week (from Mon 30 Mar): 1 so far
  const h = habit({ frequency: { type: 'weekly', timesPerWeek: 3 }, createdAt: new Date(2026, 2, 16).getTime() });
  doneOn(h, '2026-03-17', '2026-03-19', '2026-03-21',   // week of 16 Mar: 3 ✓
            '2026-03-23', '2026-03-25', '2026-03-27',   // week of 23 Mar: 3 ✓
            '2026-03-30');                              // this week: 1, still going
  assert.strictEqual(HabitLogic.currentStreak(h), 7);
  // 16 Mar .. 31 Mar = 16 days (today open) → expected 3 × 16/7 ≈ 6.86, done 7 → capped at 100%
  close(HabitLogic.completionRate(h, 30), 1);
});

check('3×/week: a short week breaks the streak', () => {
  at(2026, 4, 1, 8);
  const h = habit({ frequency: { type: 'weekly', timesPerWeek: 3 } });
  doneOn(h, '2026-03-16', '2026-03-18', '2026-03-20',   // 3 ✓
            '2026-03-24', '2026-03-26',                 // 2 ✗
            '2026-03-30', '2026-03-31');                // this week: 2 so far
  assert.strictEqual(HabitLogic.currentStreak(h), 2);
  assert.strictEqual(HabitLogic.longestStreak(h), 3);
});

check('3×/week: rate is measured against 3 a week', () => {
  at(2026, 4, 13, 8);                                   // Monday, today open
  const h = habit({ frequency: { type: 'weekly', timesPerWeek: 3 }, createdAt: new Date(2026, 2, 30).getTime() });
  doneOn(h, '2026-03-30', '2026-04-01',                 // 2 in week 1
            '2026-04-06');                              // 1 in week 2
  // 30 Mar .. 12 Apr = 14 days → expected 6, done 3
  close(HabitLogic.completionRate(h, 30), 0.5);
});

check('weekly weeks follow the week-start setting', () => {
  at(2026, 4, 1, 8); Store.data.settings.weekStart = 0;   // Sunday weeks
  const h = habit({ frequency: { type: 'weekly', timesPerWeek: 2 } });
  doneOn(h, '2026-03-22', '2026-03-28',                 // Sun 22 – Sat 28: 2 ✓ (Mon-weeks would split them)
            '2026-03-29');                              // this Sunday-week: 1
  assert.strictEqual(HabitLogic.currentStreak(h), 3);
  Store.data.settings.weekStart = 1;                    // Monday weeks: 22 Mar alone in its week → broken
  assert.strictEqual(HabitLogic.currentStreak(h), 2);
});

/* ---------- checklists ---------- */
check('adding a step to a checklist does not erase past completed days', () => {
  at(2026, 4, 3, 8);
  const h = habit({ subtasks: [{ id: 'a', title: 'A' }, { id: 'b', title: 'B' }] });
  Store.data.habits.push(h);
  for (const k of range('2026-03-31', '2026-04-02')) { HabitLogic.toggleSub(h, k, 'a'); HabitLogic.toggleSub(h, k, 'b'); }
  assert.strictEqual(HabitLogic.currentStreak(h), 3);
  h.subtasks.push({ id: 'c', title: 'C' });             // a new step today
  assert.strictEqual(HabitLogic.currentStreak(h), 3);
  assert.strictEqual(HabitLogic.isComplete(h, '2026-04-03'), false);
  HabitLogic.toggleSub(h, '2026-04-02', 'a');           // un-ticking a step on a past day undoes it
  assert.strictEqual(HabitLogic.isComplete(h, '2026-04-02'), false);
});

/* ---------- invariants on random data ---------- */
check('longest streak is never shorter than the current one (random data)', () => {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let n = 0; n < 60; n++) {
    at(2026, 1 + Math.floor(rnd() * 12), 1 + Math.floor(rnd() * 27), Math.floor(rnd() * 24), 0);
    const kinds = [{ type: 'daily' }, { type: 'custom', days: [1, 2, 4, 6] }, { type: 'weekly', timesPerWeek: 1 + Math.floor(rnd() * 5) }];
    const h = habit({ frequency: kinds[n % 3] });
    const p = 0.5 + rnd() * 0.5;
    for (let i = 0; i < 120; i++) if (rnd() < p) doneOn(h, D.key(D.addDays(new Date(), -i)));
    const cur = HabitLogic.currentStreak(h), best = HabitLogic.longestStreak(h), rate = HabitLogic.completionRate(h, 30);
    assert.ok(best >= cur, `${JSON.stringify(h.frequency)} at ${D.today()}: best ${best} < current ${cur}`);
    assert.ok(rate >= 0 && rate <= 1, `rate ${rate}`);
  }
});

/* ---------- tasks ---------- */
const task = (extra) => ctx.normalizeTask(Object.assign({ title: 't' }, extra));

check('regular tasks: overdue ones still need you, future ones wait', () => {
  at(2026, 4, 2);
  assert.strictEqual(TaskLogic.activeToday(task({ date: '2026-04-01' })), true);
  assert.strictEqual(TaskLogic.overdue(task({ date: '2026-04-01' })), true);
  assert.strictEqual(TaskLogic.activeToday(task({ date: '2026-04-02' })), true);
  assert.strictEqual(TaskLogic.overdue(task({ date: '2026-04-02' })), false);
  assert.strictEqual(TaskLogic.activeToday(task({ date: '2026-04-03' })), false);
  assert.strictEqual(TaskLogic.activeToday(task({})), true);
  assert.strictEqual(TaskLogic.activeToday(task({ date: '2026-04-01', done: true })), false);
});

check('recurring on chosen days, with a streak that skips the other days', () => {
  at(2026, 4, 2, 8);                                    // Thursday, not done yet
  const tk = task({ kind: 'recurring', recurrence: { type: 'custom', days: [1, 4] } });   // Mon, Thu
  Store.data.tasks.push(tk);
  assert.strictEqual(TaskLogic.scheduledOn(tk, D.parse('2026-04-02')), true);
  assert.strictEqual(TaskLogic.scheduledOn(tk, D.parse('2026-04-01')), false);
  assert.strictEqual(TaskLogic.activeToday(tk), true);
  Store.data.taskLogs[tk.id] = { '2026-03-30': true, '2026-03-26': true, '2026-03-23': true };
  assert.strictEqual(TaskLogic.streak(tk), 3);
  Store.data.taskLogs[tk.id]['2026-04-02'] = true;
  assert.strictEqual(TaskLogic.activeToday(tk), false);
  assert.strictEqual(TaskLogic.streak(tk), 4);
});

check('a 2×/week task stops asking once this week\'s two are done', () => {
  at(2026, 4, 1, 8);                                    // Wednesday
  const tk = task({ kind: 'recurring', recurrence: { type: 'weekly', timesPerWeek: 2 } });
  Store.data.taskLogs[tk.id] = { '2026-03-30': true };
  assert.strictEqual(TaskLogic.activeToday(tk), true);
  Store.data.taskLogs[tk.id]['2026-03-31'] = true;
  assert.strictEqual(TaskLogic.activeToday(tk), false);
  Store.data.taskLogs[tk.id]['2026-03-24'] = true; Store.data.taskLogs[tk.id]['2026-03-26'] = true;
  assert.strictEqual(TaskLogic.streak(tk), 4);
});

console.log(`  ${passed}/${passed + failed} passed`);
process.exit(failed ? 1 : 0);
