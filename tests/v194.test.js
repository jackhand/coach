'use strict';

// v194: failure type starts at Not to failure and carries over within the same exercise and workout.
const assert = require('assert');
const { createAppEnv, makeState, makeRow } = require('./harness');
const wait = ms => new Promise(r => setTimeout(r, ms));

function setup() {
  const days = [
    '1. Leg press: 3 x 12-20. Technical failure. Rest 2 min. Warm-ups: 100 x 8, 200 x 4.',
    '2. Barbell bench press: 1 x 5. True failure. Rest 3 min.',
    '3. Hammer curl: 3 x 12-15. True failure. Rest 90 sec.',
  ];
  const program = ['## Block 1 (Week 1)', '### Monday: Test', ...days, '### Tuesday: Other', ...days].join('\n');
  const st = makeState({ program });
  const env = createAppEnv({ fetch: async () => { throw new Error('offline test'); } });
  env.ctx.scrollY = 0;
  env.ctx.scrollTo = () => {};
  env.ls.setItem('coach_test', '1');
  env.t.applyState(st, false);
  env.t.setView('W3-monday');
  env.t.setSig('');
  env.t.applyState(st, false);
  return env;
}

let seq = 0;
function put(env, ft, over) {
  seq++;
  const r = makeRow(Object.assign({
    date: env.t.S.today, workout: env.t.viewId, exercise: 'Leg press',
    load: '360', reps: '12', failure_type: ft,
    logged_at: new Date(Date.now() - 60000 + seq * 100).toISOString(),
  }, over || {}));
  env.t.S.rows.push(r);
  return r;
}
const card = (env, name) => {
  const c = env.t.cardsFor().find(x => x.canonical === name);
  assert(c, 'Missing card ' + name);
  return c;
};
function shown(env, name = 'Leg press', options = {}) {
  env.t.finishSheetClose();
  if (options.edit) env.t.openEdit(options.edit.set_id);
  else {
    if (options.warm) env.t.warmNextSet(0);
    if (options.block) env.t.setFormWb('b1');
    const ex = card(env, name);
    env.t.openForm(env.t.cardsFor().indexOf(ex), Date.now(), null, options.block ? ex : undefined);
  }
  const d = env.doc.getElementById('ff');
  assert(env.doc.getElementById('sheet').classList.contains('open'));
  const value = d.value;
  env.t.closeForm();
  env.t.finishSheetClose();
  assert(d.innerHTML.includes('value="' + value + '"'), 'selected value is an available option: ' + value);
  return value;
}

module.exports = async function (test) {
  const t = (name, fn) => test('v194: ' + name, async () => {
    const env = setup();
    try { await fn(env); } finally { env.cleanup(); }
  });

  t('first working set is Not to failure for any planned count or method', env => {
    assert.match(card(env, 'Leg press').note.failure || '', /technical/i);
    assert.match(card(env, 'Barbell bench press').note.failure || '', /true/i);
    assert.strictEqual(shown(env), 'not to failure');
    assert.strictEqual(shown(env, 'Barbell bench press'), 'not to failure');
    env.t.putSetting('Hammer curl', 'method:' + env.t.viewId, 'match');
    assert.strictEqual(env.t.methodOf(card(env, 'Hammer curl')), 'match');
    assert.strictEqual(shown(env, 'Hammer curl'), 'not to failure');
  });

  t('set 2 keeps Not to failure instead of following the program', env => {
    put(env, 'not to failure');
    env.t.logRow('Leg press', 1);
    assert(env.doc.getElementById('sheet').classList.contains('open'));
    assert.strictEqual(env.doc.getElementById('ff').value, 'not to failure');
    env.t.closeForm();
    env.t.finishSheetClose();
    assert.strictEqual(shown(env), 'not to failure');
  });

  t('each later set carries over the immediately previous working set', env => {
    for (const ft of ['not to failure', 'technical', 'true', 'myo-reps', 'not to failure', 'true']) {
      put(env, ft);
      assert.strictEqual(shown(env), ft);
    }
    // Array order does not matter; the latest logged set does.
    env.t.S.rows.reverse();
    assert.strictEqual(shown(env), 'true');
  });

  t('past workouts and other exercises never supply the default', env => {
    put(env, 'technical', { date: '2026-12-16', workout: 'W2-monday', logged_at: '2026-12-16T15:00:00Z' });
    put(env, 'technical', { date: '2026-12-16', workout: 'W2-monday', logged_at: '2026-12-30T15:00:00Z' });
    put(env, 'true', { exercise: 'Hammer curl' });
    assert.strictEqual(shown(env), 'not to failure');
    assert.strictEqual(shown(env, 'Hammer curl'), 'true');
    put(env, 'not to failure');
    put(env, 'true', { exercise: 'Hammer curl' });
    assert.strictEqual(shown(env), 'not to failure');
    env.t.setView('W3-tuesday');
    assert.strictEqual(shown(env), 'not to failure');
  });

  t('warm-ups and drop-set rows are skipped; working sets with attached drops still count', env => {
    put(env, 'warm-up');
    put(env, 'drop set');
    put(env, 'true', { notes: '[wb:b1]' });
    assert.strictEqual(shown(env), 'not to failure');
    put(env, 'technical');
    put(env, 'warm-up');
    put(env, 'drop set');
    put(env, 'warm-up', { notes: '[wb:b2]' });
    assert.strictEqual(shown(env), 'technical');
    put(env, 'true', { drops: '2' });
    put(env, 'drop set');
    assert.strictEqual(shown(env), 'true');
  });

  t('warm-up windows still default to warm-up', env => {
    put(env, 'technical');
    assert.strictEqual(shown(env, 'Leg press', { warm: true }), 'warm-up');
    assert.strictEqual(shown(env, 'Leg press', { block: true }), 'warm-up');
    assert.strictEqual(shown(env), 'technical');
  });

  t('editing preserves the saved failure type and later sets use the edited value', async env => {
    const first = put(env, 'not to failure');
    const legacy = put(env, 'drop set');
    const warm = put(env, 'warm-up');
    assert.strictEqual(shown(env, 'Leg press', { edit: legacy }), 'drop set');
    assert.strictEqual(shown(env, 'Leg press', { edit: warm }), 'warm-up');
    assert.strictEqual(shown(env, 'Leg press', { edit: first }), 'not to failure');
    const d = id => env.doc.getElementById(id);
    env.t.openEdit(first.set_id);
    d('ff').value = 'true';
    d('fsave').click();
    await wait(60);
    env.t.finishSheetClose();
    assert.strictEqual(shown(env), 'true');
  });

  t('saving carries the choice through pending sets, and deleting falls back', async env => {
    const d = id => env.doc.getElementById(id);
    for (const [i, choice] of ['not to failure', 'technical', 'technical'].entries()) {
      env.t.logRow('Leg press', i);
      assert.strictEqual(d('ff').value, i === 2 ? 'technical' : 'not to failure');
      d('fl').value = '360';
      d('fr').value = '12';
      d('ff').value = choice;
      d('fsave').click();
      await wait(60);
      env.t.finishSheetClose();
    }
    const logged = env.t.getQ().filter(x => x.action === 'log');
    assert.deepStrictEqual(logged.map(x => x.set.failure_type), ['not to failure', 'technical', 'technical']);
    assert.strictEqual(shown(env), 'technical');
    env.t.enqueue({ action: 'undo', set_id: logged[2].set.set_id });
    env.t.enqueue({ action: 'undo', set_id: logged[1].set.set_id });
    assert.strictEqual(shown(env), 'not to failure');
  });

  t('myo-rep match can display a carried-over myo-reps value; missing legacy values use the default', env => {
    env.t.putSetting('Hammer curl', 'method:' + env.t.viewId, 'match');
    put(env, 'myo-reps', { exercise: 'Hammer curl' });
    assert.strictEqual(shown(env, 'Hammer curl'), 'myo-reps');
    put(env, '');
    assert.strictEqual(shown(env), 'not to failure');
  });

  t('version is 194', env => {
    assert.strictEqual(env.t.APP_VERSION, 194);
  });
};
