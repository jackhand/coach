'use strict';

const assert = require('assert');
const { createAppEnv, makeState, makeRow } = require('./harness');

function setup(rows, viewId, extraState) {
  const env = createAppEnv();
  const st = makeState(Object.assign({ rows: rows || [] }, extraState || {}));
  env.t.applyState(st, false);
  env.t.setView(viewId || 'W3-monday');
  env.t.setSig('');
  env.t.applyState(st, false);
  return env;
}

function findCard(env, canonical) {
  const ex = env.t.cardsFor().find(c => c.canonical === canonical);
  assert(ex, 'Card not found: ' + canonical);
  return ex;
}

module.exports = function (test) {
  test('v188 5-rep floor: 5+ reps below range stays at same weight and adds 1 rep', () => {
    const env = setup([
      makeRow({ exercise: 'Hammer curl', load: '40', reps: '9', failure_type: 'technical', workout: 'W2-monday' }),
      makeRow({ exercise: 'Hammer curl', load: '40', reps: '6', failure_type: 'technical', workout: 'W2-monday' }),
      makeRow({ exercise: 'Hammer curl', load: '40', reps: '7', failure_type: 'technical', workout: 'W2-monday' }),
    ]);
    try {
      const ex = findCard(env, 'Hammer curl');
      const s0 = env.t.suggest(ex, 0);
      assert.strictEqual(s0.load, '40');
      assert.strictEqual(s0.reps, '10');

      // Boundary: exactly 5 reps also stays and targets 6
      env.t.S.rows.forEach(r => { r.reps = '5'; });
      const s5 = env.t.suggest(ex, 0);
      assert.strictEqual(s5.load, '40');
      assert.strictEqual(s5.reps, '6');
    } finally { env.cleanup(); }
  });

  test('v189 fix 1: < 5 reps steps down one increment with realistic Brzycki reps (not clamped to lo)', () => {
    const env = setup([
      makeRow({ exercise: 'Hammer curl', load: '40', reps: '4', failure_type: 'true', workout: 'W2-monday' }),
      makeRow({ exercise: 'Hammer curl', load: '40', reps: '3', failure_type: 'true', workout: 'W2-monday' }),
      makeRow({ exercise: 'Hammer curl', load: '40', reps: '3', failure_type: 'true', workout: 'W2-monday' }),
      makeRow({ exercise: 'Machine chest press', load: '100', reps: '4', failure_type: 'true', workout: 'W2-monday' }),
      makeRow({ exercise: 'Barbell bench press', load: '315', reps: '3', failure_type: 'true', workout: 'W2-monday' }),
    ]);
    try {
      // Hammer curl 40 x 4 (range 12-15) -> 35 x 8 (NOT 35 x 12)
      const hc = env.t.suggest(findCard(env, 'Hammer curl'), 0);
      assert.strictEqual(hc.load, '35');
      assert.strictEqual(hc.reps, '8');
      assert(/below 5/i.test(hc.why));

      // Machine chest press (compound machine, 10 lb step) 100 x 4 (range 8-12) -> 90 x 7 (Brzycki ~7.3 -> 7, NOT 8)
      const mcp = env.t.suggest(findCard(env, 'Machine chest press'), 0);
      assert.strictEqual(mcp.load, '90');
      assert.strictEqual(mcp.reps, '7');

      // Heavy barbell 315 x 3 -> 310 x 5 (Brzycki ~3.54, floored at 5)
      const bp = env.t.suggest(findCard(env, 'Barbell bench press'), 0);
      assert.strictEqual(bp.load, '310');
      assert.strictEqual(bp.reps, '5');
    } finally { env.cleanup(); }
  });

  test('v189 fix 2: < 5 reps overrides stall and holdW, while >= 5 reps preserves both', () => {
    const env = setup([
      // Stalled Hammer curl at < 5 reps (2 identical failure sessions at 40 x 4)
      makeRow({ exercise: 'Hammer curl', load: '40', reps: '4', failure_type: 'true', date: '2026-12-09', workout: 'W1-monday' }),
      makeRow({ exercise: 'Hammer curl', load: '40', reps: '4', failure_type: 'true', date: '2026-12-16', workout: 'W2-monday' }),
      // holdW Incline dumbbell curl at < 5 reps
      makeRow({ exercise: 'Incline dumbbell curl', load: '30', reps: '4', failure_type: 'true', date: '2026-12-16', workout: 'W2-monday' }),
    ]);
    try {
      const hc = env.t.suggest(findCard(env, 'Hammer curl'), 0);
      assert.strictEqual(hc.load, '35', '< 5 reps must drop weight even when stalled');
      assert(!hc.stall, 'dropped set should not be flagged as stall');

      const idc = env.t.suggest(findCard(env, 'Incline dumbbell curl'), 0);
      assert.strictEqual(idc.load, '25', '< 5 reps must drop weight even on holdW');

      // Now raise both to 6 reps (>= 5): stall and holdW must behave normally
      env.t.S.rows.forEach(r => { r.reps = '6'; });
      const hcStall = env.t.suggest(findCard(env, 'Hammer curl'), 0);
      assert.strictEqual(hcStall.load, '40');
      assert.strictEqual(hcStall.reps, '7');
      assert.strictEqual(hcStall.stall, true);

      const idcHold = env.t.suggest(findCard(env, 'Incline dumbbell curl'), 0);
      assert.strictEqual(idcHold.load, '30');
      assert.strictEqual(idcHold.reps, '7');
      assert(/Hold the weight/i.test(idcHold.why));
    } finally { env.cleanup(); }
  });

  test('v189 fix 3: plusSame (+1 rep) applies to holdW, bodyweight/no-numeric-weight, and regular same-weight', () => {
    const env = setup([
      // holdW at top of range (15 on 12-15) -> 16, not 15
      makeRow({ exercise: 'Incline dumbbell curl', load: '20', reps: '15', failure_type: 'true', workout: 'W2-monday' }),
      // Bodyweight (non-numeric load 'BW') at top of range (15 on 12-15) -> 16, not 15
      makeRow({ exercise: 'Pull-up', load: 'BW', reps: '15', failure_type: 'true', workout: 'W2-monday' }),
      // Regular same-weight above range (not to failure) -> +1 rep
      makeRow({ exercise: 'Hammer curl', load: '67', reps: '22', failure_type: 'not to failure', workout: 'W2-monday' }),
    ]);
    try {
      const idc = env.t.suggest(findCard(env, 'Incline dumbbell curl'), 0);
      assert.strictEqual(idc.load, '20');
      assert.strictEqual(idc.reps, '16');

      const pu = env.t.suggest(findCard(env, 'Pull-up'), 0);
      assert.strictEqual(pu.load, 'BW');
      assert.strictEqual(pu.reps, '16');

      const hc = env.t.suggest(findCard(env, 'Hammer curl'), 0);
      assert.strictEqual(hc.load, '67');
      assert.strictEqual(hc.reps, '23');
    } finally { env.cleanup(); }
  });

  test('dumbbell >12% big-jump hold vs normal step-up', () => {
    const env = setup([
      makeRow({ exercise: 'Hammer curl', load: '40', reps: '15', failure_type: 'true', workout: 'W2-monday' }),
    ]);
    try {
      // 5 / 40 = 12.5% > 12% -> big-jump hold: 40 x 16
      const hold = env.t.suggest(findCard(env, 'Hammer curl'), 0);
      assert.strictEqual(hold.load, '40');
      assert.strictEqual(hold.reps, '16');

      // 5 / 60 = 8.3% <= 12% -> steps up to 65 with Brzycki reps
      env.t.S.rows[0].load = '60';
      const up = env.t.suggest(findCard(env, 'Hammer curl'), 0);
      assert.strictEqual(up.load, '65');
      assert(Number(up.reps) >= 10 && Number(up.reps) < 15);
    } finally { env.cleanup(); }
  });

  test('deload week and first-week-back targets', () => {
    // Configure a 4-week block (3 training weeks + W4 deload, W5 first week back)
    const rows = [
      makeRow({ exercise: 'Barbell bench press', load: '200', reps: '8', failure_type: 'technical', date: '2026-12-09', workout: 'W3-monday' }),
      makeRow({ exercise: 'Hammer curl', load: '40', reps: '12', failure_type: 'technical', date: '2026-12-09', workout: 'W3-monday' }),
    ];
    const meso = JSON.stringify({ start: '2026-11-30', weeks: 4, deload: 4 });
    const env = setup(rows, 'W4-monday', {
      settings: {
        profile: { home_gym: 'Lifetime', meso },
      },
    });
    try {
      assert.strictEqual(env.t.isDeload(4), true);
      const dlBench = env.t.suggest(findCard(env, 'Barbell bench press'), 0);
      assert.strictEqual(dlBench.load, '200', 'Deload keeps normal working weight');
      assert(/Deload week/i.test(dlBench.why));

      // Move to W5-monday (first week back after W4 deload)
      env.t.setView('W5-monday');
      env.t.setSig('');
      env.t.applyState(env.t.S, false);
      assert.strictEqual(env.t.backNow(), true);
      const backBench = env.t.suggest(findCard(env, 'Barbell bench press'), 0);
      assert.strictEqual(backBench.back, true);
      assert.strictEqual(backBench.load, '165', '200 * 0.825 = 165');
    } finally { env.cleanup(); }
  });

  test('lastSession and basisOf skip one-off lighter sessions', () => {
    const env = setup([
      makeRow({ exercise: 'Hammer curl', load: '45', reps: '12', failure_type: 'technical', date: '2026-12-09', workout: 'W1-monday', gym: 'Lifetime', notes: '[gym Lifetime | home]' }),
      makeRow({ exercise: 'Hammer curl', load: '25', reps: '12', failure_type: 'not to failure', date: '2026-12-16', workout: 'W2-monday', gym: 'Hotel gym', notes: '[gym Hotel gym | trip:hotel1]' }),
    ]);
    try {
      const ex = findCard(env, 'Hammer curl');
      const ls = env.t.lastSession(ex);
      assert(ls && ls.skipped, 'One-off lighter session should be skipped');
      assert.strictEqual(ls.rows[0].load, '45');
      const s0 = env.t.suggest(ex, 0);
      assert.strictEqual(s0.load, '45');
      assert(/not the lighter/i.test(s0.why));
    } finally { env.cleanup(); }
  });

  test('gym scoping shares free-weight history across gyms, scopes machines per gym, and uses per-gym weightSteps', () => {
    const env = setup([
      // Logged at Hotel gym
      makeRow({ exercise: 'Hammer curl', load: '40', reps: '10', date: '2026-12-16', workout: 'W2-monday', gym: 'Hotel gym', notes: '[gym Hotel gym | trip:g2]' }),
      makeRow({ exercise: 'Machine chest press', load: '120', reps: '10', date: '2026-12-16', workout: 'W2-monday', gym: 'Hotel gym', notes: '[gym Hotel gym | trip:g2]' }),
    ], 'W3-monday');
    try {
      // Currently at home gym (Lifetime)
      const hc = findCard(env, 'Hammer curl');
      const mcp = findCard(env, 'Machine chest press');
      assert.strictEqual(env.t.rowsFor(hc, false).length, 1, 'Free-weight dumbbell history shared across gyms');
      assert.strictEqual(env.t.rowsFor(mcp, false).length, 0, 'Machine history scoped to current gym');
      assert.strictEqual(env.t.weightSteps(hc), 5, 'Lifetime dumbbell step is 5');
      assert.strictEqual(env.t.weightSteps(mcp), 5, 'Lifetime machine step is 5');

      // Switch current workout to Hotel gym (g2)
      env.t.putSetting('profile', 'gym_day:W3-monday', 'g2');
      assert.strictEqual(env.t.rowsFor(mcp, false).length, 1, 'Hotel gym sees its own machine history');
      assert.strictEqual(env.t.weightSteps(hc), 10, 'Hotel gym dumbbell step is 10');
      assert.strictEqual(env.t.weightSteps(mcp), 15, 'Hotel gym machine step is 15');
    } finally { env.cleanup(); }
  });
};
