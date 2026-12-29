'use strict';

const assert = require('assert');
const fs = require('fs');
const { createAppEnv, makeState } = require('./harness');

// v192 (Jack, Dec 28, 2026): deload and eased first-week-back planned warm-ups must not be as heavy as (deload) or heavier than
// (first week back) the day's working weight. Uses Jack's live program, library, rows and settings when they are on the box.
const LIVE = '/workspace/clbc50/live-state.json';

function open(view) {
  const live = JSON.parse(fs.readFileSync(LIVE, 'utf8'));
  const env = createAppEnv();
  const st = makeState({ program: fs.readFileSync('/workspace/coach/jack/program.md', 'utf8'), library: fs.readFileSync('/workspace/coach/jack/exercise-library.md', 'utf8'), rows: live.rows, sessions: live.sessions, settings: live.settings });
  env.t.applyState(st, false);
  env.t.setView(view); env.t.setSig(''); env.t.applyState(st, false);
  return env;
}
const warm = (env, ex) => JSON.stringify(env.t.coachWarm(ex).map(w => w.w + 'x' + w.n));
const work = (env, ex, n) => Array.from({ length: n }, (_, i) => { const s = env.t.suggest(ex, i); return s ? s.load + 'x' + s.reps : 'null'; }).join(' | ');
const bench = env => env.t.cardsFor().find(c => c.canonical === 'Barbell bench press');

module.exports = function (test) {
  if (!fs.existsSync(LIVE)) return;

  test('v192 Week 12 deload: bench warm-ups are the short ramp 110 x 8, 155 x 3; working sets 225 x 4', () => {
    const env = open('W12-monday');
    try {
      const ex = bench(env);
      assert.strictEqual(env.t.isDeload(12), true);
      assert.strictEqual(warm(env, ex), '["110x8","155x3"]');
      assert.strictEqual(work(env, ex, 2), '225x4 | 225x4');
    } finally { env.cleanup(); }
  });

  test('v192 Week 13 first week back: bench warm-ups 105 x 8, 145 x 3, none heavier than the eased 210', () => {
    const env = open('W13-monday');
    try {
      const ex = bench(env);
      assert.strictEqual(env.t.backNow(), true);
      assert.strictEqual(warm(env, ex), '["105x8","145x3"]');
      assert.strictEqual(work(env, ex, 3), '210x4 | 210x4 | 210x4');
      env.t.coachWarm(ex).forEach(w => assert(+w.w < 210));
    } finally { env.cleanup(); }
  });

  test('v192 Week 14 normal week: bench keeps 135 x 8, 225 x 1 even though 225 equals the top set; 225 x 7 then 205 x 8 twice', () => {
    const env = open('W14-monday');
    try {
      const ex = bench(env);
      assert.strictEqual(warm(env, ex), '["135x8","225x1"]');
      assert.strictEqual(work(env, ex, 3), '225x7 | 205x8 | 205x8');
      assert(/stop 1 to 2 reps short of failure/.test(ex.cue || ''), 'bench cue: ' + ex.cue);
    } finally { env.cleanup(); }
  });

  test('v192 other exercises keep their warm-ups in Weeks 11 to 14', () => {
    const want = {
      'W12-tuesday|Seated dumbbell overhead press': '["35x8","55x3"]',
      'W12-friday|Machine chest press': '["90x10"]',
      'W12-friday|Seated cable row': '["100x10"]',
      'W13-wednesday|Hex bar or safety bar squat': '["145x8","205x5","245x2"]',
      'W13-friday|Seated cable row': '["100x10"]',
      'W14-wednesday|Hex bar or safety bar squat': '["145x8","205x5","245x2"]',
      'W11-monday|Barbell bench press': '["135x8","225x2"]',
    };
    for (const [k, v] of Object.entries(want)) {
      const [view, name] = k.split('|');
      const env = open(view);
      try {
        const ex = env.t.cardsFor().find(c => c.canonical === name);
        assert(ex, 'missing ' + k);
        assert.strictEqual(warm(env, ex), v, k);
      } finally { env.cleanup(); }
    }
  });
};
