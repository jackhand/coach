'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { createAppEnv, makeState, makeRow } = require('./harness');

// Jack's Monday bench from Week 12 (approved Dec 28, 2026): warm-ups 135 x 8, 225 x 1; top set 225 x 6-7 stopped
// 1 to 2 reps short of failure; back-offs 2 x 6-8 at 92% of the top set (205); +5 lb only when all three sets
// reach the top of their ranges. Uses the real program when it is on the box, otherwise the same Monday text.
const REAL = '/workspace/coach/jack/program.md';
const MONDAY = [
  '## From Week 12 (Mon Jan 4, 2027, approved Dec 28): Monday bench.',
  '',
  '### Monday: chest and triceps (about 60-70 min)',
  '1. Barbell bench press (top set plan toward 315): Warm-ups: 135 x 8, 225 x 1, rest 60 to 90 seconds after the first, full rest before the top set. Top set: 225 x 6-7, stop 1 to 2 reps short of failure, safeties set, no grinding. Back-offs: 2 x 6-8 at 92% of the top set, stop 1 to 2 reps short of failure. No drop set after the back-offs. Rest 2.5-3 min. Note: Add 5 lb next week only when all three sets reach the top of their ranges, 7 on the top set and 8 on both back-offs.',
  '2. Machine fly: 3 x 8-12. True failure. Last set: drop set. Rest 90 s.',
  '',
].join('\n');
const LIVE = '/workspace/clbc50/live-state.json';

function program() { return fs.existsSync(REAL) ? fs.readFileSync(REAL, 'utf8') : MONDAY; }

function benchRows(w, sets, ft) {
  return sets.map(([l, r]) => makeRow({ exercise: 'Barbell bench press', load: String(l), reps: String(r), failure_type: ft || 'not to failure', workout: 'W' + w + '-monday', date: '2027-01-18' }));
}
const warmUps = w => benchRows(w, [[135, 8], [225, 1]], 'warm-up');

function open(view, extra) {
  const env = createAppEnv();
  const st = makeState({ program: program(), rows: extra || [], settings: { profile: { home_gym: 'Lifetime', meso: JSON.stringify({ start: '2026-10-12', weeks: 6, deload: 6 }) } } });
  env.t.applyState(st, false);
  env.t.setView(view); env.t.setSig(''); env.t.applyState(st, false);
  const ex = env.t.cardsFor().find(c => c.canonical === 'Barbell bench press');
  assert(ex, 'bench card missing in ' + view);
  return { env, ex };
}
const loads = (env, ex) => [0, 1, 2].map(i => { const s = env.t.suggest(ex, i); return s ? s.load + 'x' + s.reps : 'null'; }).join(' | ');

module.exports = function (test) {
  test('v191 program: Week 12 Monday bench parses to 225 x 6-7 top set and 92% back-offs, warm-ups 135 x 8 and 225 x 1', () => {
    const P = require('../parse.js');
    const days = P.parseProgram(program());
    const w11 = P.resolveDays(days, 11).monday.exercises[0];
    assert.deepStrictEqual(w11.note.warmups, [{ w: 135, n: 8 }, { w: 225, n: 2 }], 'Week 11 stays as logged');
    const b = P.resolveDays(days, 12).monday.exercises[0];
    assert.deepStrictEqual(b.note.warmups, [{ w: 135, n: 8 }, { w: 225, n: 1 }]);
    assert.deepStrictEqual(b.note.plan[1], { label: 'top set', lo: 6, hi: 7, load: 225 });
    assert.strictEqual(b.note.plan[2].pct, 92);
    assert.strictEqual(b.note.plan[3].pct, 92);
    assert.strictEqual(b.note.rest_target_sec, 180);
    assert(/short of failure/i.test(b.note.failure));
    assert(!/technical failure/i.test(b.details));
    assert(!/5 clean reps/.test(b.details));
  });

  test('v191 Week 14 (first full week): 225 x 7, then 205 x 8 twice; last warm-up 225 x 1 stays a warm-up', () => {
    const { env, ex } = open('W14-monday');
    try {
      assert.strictEqual(loads(env, ex), '225x7 | 205x8 | 205x8');
      assert.strictEqual(JSON.stringify(env.t.coachWarm(ex).map(w => [w.w, w.n])), JSON.stringify([[135, 8], [225, 1]]));
      const html = env.t.setsHTML(ex);
      assert(/warm/i.test(html), 'warm-up group rendered');
    } finally { env.cleanup(); }
  });

  test('v191 progression: +5 only when all three sets reach the top of their ranges', () => {
    const cases = [
      ['all hit', warmUps(14).concat(benchRows(14, [[225, 7], [205, 8], [205, 8]])), '230x7 | 210x8 | 210x8'],
      ['top set one short', warmUps(14).concat(benchRows(14, [[225, 6], [205, 8], [205, 8]])), '225x7 | 205x8 | 205x8'],
      ['back-off one short', warmUps(14).concat(benchRows(14, [[225, 7], [205, 8], [205, 7]])), '225x7 | 205x8 | 205x8'],
      ['only two sets', warmUps(14).concat(benchRows(14, [[225, 7], [205, 8]])), '225x7 | 205x8 | 205x8'],
    ];
    for (const [name, rows, want] of cases) {
      const { env, ex } = open('W15-monday', rows);
      try { assert.strictEqual(loads(env, ex), want, name); } finally { env.cleanup(); }
    }
  });

  test('v191 progression carries forward, a miss holds, and a best set below 5 drops one increment (v188)', () => {
    const hit14 = warmUps(14).concat(benchRows(14, [[225, 7], [205, 8], [205, 9]]));
    let o = open('W16-monday', hit14.concat(warmUps(15), benchRows(15, [[230, 7], [210, 8], [210, 8]])));
    try { assert.strictEqual(loads(o.env, o.ex), '235x7 | 215x8 | 215x8'); } finally { o.env.cleanup(); }
    o = open('W16-monday', hit14.concat(warmUps(15), benchRows(15, [[230, 6], [210, 8], [210, 8]])));
    try { assert.strictEqual(loads(o.env, o.ex), '230x7 | 210x8 | 210x8'); } finally { o.env.cleanup(); }
    o = open('W15-monday', warmUps(14).concat(benchRows(14, [[225, 4], [205, 4], [205, 3]])));
    try { assert.strictEqual(loads(o.env, o.ex), '220x7 | 200x8 | 200x8'); } finally { o.env.cleanup(); }
  });

  test('v191 warm-ups logged at the top-set weight do not count as working sets or drive progression', () => {
    const rows = benchRows(14, [[135, 8], [225, 1], [225, 1]], 'warm-up').concat(benchRows(14, [[225, 6], [205, 7], [205, 7]]));
    const { env, ex } = open('W15-monday', rows);
    try { assert.strictEqual(loads(env, ex), '225x7 | 205x8 | 205x8'); } finally { env.cleanup(); }
  });

  test('v191 deload (Week 12) and first week back (Week 13) still override the new plan', () => {
    const live = fs.existsSync(LIVE) ? JSON.parse(fs.readFileSync(LIVE, 'utf8')) : null;
    const hist = live ? live.rows : [];
    let o = open('W12-monday', hist);
    try { assert.strictEqual(o.env.t.isDeload(12), true); assert(!o.env.t.suggest(o.ex, 0).coach, 'deload does not use the coach plan'); } finally { o.env.cleanup(); }
    o = open('W13-monday', hist);
    try {
      assert.strictEqual(o.env.t.backNow(), true);
      const s = o.env.t.suggest(o.ex, 0);
      assert(!s.coach, 'first week back does not use the coach plan');
      if (live) assert.strictEqual(s.back, true);
    } finally { o.env.cleanup(); }
  });
};
