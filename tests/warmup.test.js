'use strict';

const assert = require('assert');
const { createAppEnv, makeState, makeRow } = require('./harness');

function setup(viewId, rows) {
  const env = createAppEnv();
  const st = makeState({ rows: rows || [] });
  env.t.applyState(st, false);
  env.t.setView(viewId || 'W3-tuesday');
  env.t.setSig('');
  env.t.applyState(st, false);
  return env;
}

module.exports = function (test) {
  test('45s default between planned warm-ups, working-set rest after final planned warm-up, normal rest between working sets', () => {
    const env = setup('W3-tuesday');
    try {
      const now = Date.now();
      const push = (ex, ft, load, offsetMs) => {
        env.t.S.rows.push(makeRow({
          date: env.t.S.today,
          workout: 'W3-tuesday',
          exercise: ex,
          load: String(load),
          reps: '8',
          failure_type: ft,
          logged_at: new Date(now + offsetMs).toISOString(),
        }));
      };

      // OHP has 2 planned warm-ups (35 x 8, 60 x 4)
      push('Seated dumbbell overhead press', 'warm-up', 35, 1000);
      assert.strictEqual(env.t.nextTarget('Seated dumbbell overhead press').target, 45, 'WU1 -> WU2 is 45s');

      push('Seated dumbbell overhead press', 'warm-up', 60, 2000);
      assert.strictEqual(env.t.nextTarget('Seated dumbbell overhead press').target, 120, 'Final WU -> Set 1 is 120s');

      push('Seated dumbbell overhead press', 'technical', 70, 3000);
      assert.strictEqual(env.t.nextTarget('Seated dumbbell overhead press').target, 120, 'Working set rest unchanged');
    } finally { env.cleanup(); }
  });

  test('program warm-up rest override respected (bench 90s between warm-ups, 150s before Set 1)', () => {
    const env = setup('W3-monday');
    try {
      const now = Date.now();
      const bench = env.t.cardsFor().find(c => c.canonical === 'Barbell bench press');
      assert.strictEqual(env.t.warmupRestOf(bench), 90);

      env.t.S.rows.push(makeRow({
        date: env.t.S.today, workout: 'W3-monday', exercise: 'Barbell bench press',
        load: '135', reps: '8', failure_type: 'warm-up', logged_at: new Date(now + 1000).toISOString(),
      }));
      assert.strictEqual(env.t.nextTarget('Barbell bench press').target, 90, 'Override 90s between planned warm-ups');

      env.t.S.rows.push(makeRow({
        date: env.t.S.today, workout: 'W3-monday', exercise: 'Barbell bench press',
        load: '185', reps: '4', failure_type: 'warm-up', logged_at: new Date(now + 2000).toISOString(),
      }));
      env.t.S.rows.push(makeRow({
        date: env.t.S.today, workout: 'W3-monday', exercise: 'Barbell bench press',
        load: '225', reps: '2', failure_type: 'warm-up', logged_at: new Date(now + 3000).toISOString(),
      }));
      assert.strictEqual(env.t.nextTarget('Barbell bench press').target, 150, 'After final bench warm-up rest is 150s');
    } finally { env.cleanup(); }
  });

  test('manual warm-up after planned warm-ups and Set 1 logged as warm-up on 0-warmup lift both use working-set rest', () => {
    const env = setup('W3-tuesday');
    try {
      const now = Date.now();
      // Cable lateral raise has 0 planned warm-ups
      env.t.S.rows.push(makeRow({
        date: env.t.S.today, workout: 'W3-tuesday', exercise: 'Cable lateral raise',
        load: '10', reps: '12', failure_type: 'warm-up', logged_at: new Date(now + 1000).toISOString(),
      }));
      assert.strictEqual(env.t.nextTarget('Cable lateral raise').target, 90, '0-warmup lift Set 1 warm-up -> 90s');

      // Manual extra warm-up on OHP after planned ones -> working-set rest
      [35, 60, 65].forEach((w, i) => {
        env.t.S.rows.push(makeRow({
          date: env.t.S.today, workout: 'W3-tuesday', exercise: 'Seated dumbbell overhead press',
          load: String(w), reps: '4', failure_type: 'warm-up', logged_at: new Date(now + 2000 + i * 1000).toISOString(),
        }));
      });
      assert.strictEqual(env.t.nextTarget('Seated dumbbell overhead press').target, 120, 'Manual extra warm-up -> 120s');
    } finally { env.cleanup(); }
  });

  test('8 minute warm-up budget trims ramps > 5 sets keeping first and last', () => {
    const env = setup('W3-tuesday');
    try {
      assert.strictEqual(env.t.warmBudgetSec(5), 475, '5 sets: 5*35 + 4*45 + 120 = 475s <= 480s');
      assert.strictEqual(env.t.warmBudgetSec(6), 555, '6 sets exceeds 480s budget');

      const ramp = [1, 2, 3, 4, 5, 6, 7].map(i => ({ w: i * 20, n: 5 }));
      const fit = env.t.warmBudgetFit(ramp);
      assert(fit.length <= 5, 'Trimmed to fit 8 min budget');
      assert.strictEqual(fit[0].w, 20, 'Keeps first step');
      assert.strictEqual(fit[fit.length - 1].w, 140, 'Keeps last step');
    } finally { env.cleanup(); }
  });

  test('5 min and 8 min warm-up header cues have no em dashes and warmHTML says 45 sec', () => {
    const env = setup('W3-thursday', [
      makeRow({ exercise: 'Hammer curl', load: '40', reps: '12', date: '2026-12-16', workout: 'W2-thursday' }),
    ]);
    try {
      assert.strictEqual(env.t.warmCapText(299), '');
      assert.strictEqual(env.t.warmCapText(300), 'Warm-up 5 min');
      assert.strictEqual(env.t.warmCapText(479), 'Warm-up 7 min');
      assert.strictEqual(env.t.warmCapText(480), 'Warm-up 8 min: wrap up and start working sets');
      assert(!env.t.warmCapText(480).includes('\u2014'));

      // Check warmHTML on a non-coachWarm dumbbell card (e.g. second card or standalone)
      const hc = env.t.cardsFor().find(c => c.canonical === 'Hammer curl');
      // Provide an exercise with no coachWarm (not first exercise or pass list where coachWarm is empty)
      const dbCard = Object.assign({}, hc, { note: Object.assign({}, hc.note, { warmups: null }) });
      // Put a dummy barbell bench before it with coachWarm? No, warmFor checks eqKind and coachWarm:
      // On W3-monday, Hammer curl is #2, Barbell bench press is #1 (plate), so Hammer curl has coachWarm=[] and warmFor=null unless it's firstFree.
      // Let's test warmHTML directly on a barbell card with no coachWarm!
      // Barbell card that is NOT first exercise and has no coachWarm triggers warmFor/warmHTML
      const env2 = setup('W3-tuesday', [
        makeRow({ exercise: 'Incline barbell press', load: '185', reps: '8', date: '2026-12-16', workout: 'W2-tuesday' }),
      ]);
      try {
        const list = env2.t.cardsFor();
        const ibp = list.find(c => c.canonical === 'Incline barbell press');
        const html = env2.t.warmHTML(ibp, list.indexOf(ibp), list);
        assert(html.includes('<summary>Warm-up (not logged)</summary>'), 'warm-up guide missing: ' + html);
        assert(!/between ramp sets|before the first working set/.test(html), 'v193: no rest text in the warm-up guide: ' + html);
        assert.strictEqual(env2.t.warmupRestOf(ibp), 45, 'timer still rests 45 s between warm-ups');
      } finally { env2.cleanup(); }
    } finally { env.cleanup(); }
  });
};
