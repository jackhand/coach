'use strict';

// v193: warm-up rest note removed (CLBC-51) and windows close on the tap (CLBC-52).
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { PAGES_DIR, createAppEnv, makeState, makeRow } = require('./harness');

const src = f => fs.readFileSync(path.join(PAGES_DIR, f), 'utf8');

function stateFor(lines, over) {
  const program = ['## Block 1 (Week 1)', '### Monday: Test'].concat(
    lines.map((l, i) => (i + 1) + '. ' + l),
    ['### Tuesday: Other', '1. Barbell bench press: 3 x 5. Rest 3 min.']
  ).join('\n');
  return makeState(Object.assign({ program }, over || {}));
}
function open(st, view) {
  const env = createAppEnv({ fetch: async () => { throw new Error('offline test'); } });
  env.t.applyState(st, false);
  env.t.setView(view || 'W1-monday');
  env.t.setSig('');
  env.t.applyState(st, false);
  return env;
}
function card(env, name) {
  const c = env.t.cardsFor().find(x => x.canonical === name);
  assert(c, 'Missing card ' + name);
  return c;
}
let seq = 0;
function put(env, name, ft, load) {
  seq++;
  env.t.S.rows.push(makeRow({
    date: env.t.S.today, workout: env.t.viewId, exercise: name,
    load: String(load == null ? 50 : load), reps: '5', failure_type: ft || 'warm-up',
    logged_at: new Date(Date.now() - 20000 + seq * 1000).toISOString(),
  }));
}
const NOTE = /before the first working set|between warm-ups|between ramp sets|warm-rest/;

module.exports = async function (test) {
  test('v193: no warm-up rest note under the warm-up rows on any exercise', () => {
    const env = open(stateFor([
      'Barbell bench press: 3 x 5. Rest 3 min. Warm-ups: 135 x 8, 185 x 4, 225 x 2. Warm-ups: rest 90 seconds.',
      'Hammer curl: 3 x 12. Rest 90 sec. Warm-ups: 15 x 8, 20 x 4.',
      'Machine chest press: 3 x 8. Rest 2 min. Warm-ups: 70 x 8.',
      'Incline barbell press: 3 x 8. Rest 2.5 min.',
    ], { rows: [makeRow({ exercise: 'Incline barbell press', load: '185', reps: '8', date: '2026-12-01', workout: 'W1-tuesday' })] }));
    try {
      for (const ex of env.t.cardsFor()) {
        const html = env.t.setsHTML(ex);
        assert(!NOTE.test(html), ex.canonical + ' still shows a rest note: ' + html);
      }
      const bench = env.t.setsHTML(card(env, 'Barbell bench press'));
      assert(bench.includes('WARM-UP'), 'warm-up rows still render');
      const list = env.t.cardsFor(), i = list.findIndex(c => c.canonical === 'Incline barbell press');
      const guide = env.t.warmHTML(list[i], i, list);
      assert(guide.includes('Tap a weight to see plates'), 'plate hint kept: ' + guide);
      assert(!NOTE.test(guide), 'guide still describes rest: ' + guide);
      assert(!/warmRestText|restWords/.test(src('app.js')), 'dead rest-note code removed');
      assert(!/warm-rest/.test(src('index.html')), 'no leftover warm-rest CSS');
    } finally { env.cleanup(); }
  });

  test('v193: rest timer unchanged: 45 s between warm-ups, bench override, working rest after the last warm-up', () => {
    const env = open(stateFor([
      'Barbell bench press: 3 x 5. Rest 3 min. Warm-ups: 135 x 8, 185 x 4, 225 x 2. Warm-ups: rest 90 seconds.',
      'Hammer curl: 3 x 12. Rest 90 sec. Warm-ups: 15 x 8, 20 x 4.',
      'Machine chest press: 3 x 8. Rest 2 min. Warm-ups: 70 x 8, 100 x 4.',
    ]));
    try {
      const t = n => env.t.nextTarget(n).target;
      put(env, 'Barbell bench press', 'warm-up', 135);
      assert.strictEqual(t('Barbell bench press'), 90, 'bench program override between warm-ups');
      put(env, 'Barbell bench press', 'warm-up', 185);
      assert.strictEqual(t('Barbell bench press'), 90, 'bench program override between warm-ups');
      put(env, 'Barbell bench press', 'warm-up', 225);
      assert.strictEqual(t('Barbell bench press'), 180, 'after last bench warm-up: working rest');
      put(env, 'Hammer curl', 'warm-up', 15);
      assert.strictEqual(t('Hammer curl'), 45, 'default 45 s between warm-ups');
      put(env, 'Hammer curl', 'warm-up', 20);
      assert.strictEqual(t('Hammer curl'), 90, 'after last curl warm-up: working rest');
      put(env, 'Machine chest press', 'warm-up', 70);
      assert.strictEqual(t('Machine chest press'), 45, 'default 45 s between warm-ups');
      put(env, 'Machine chest press', 'warm-up', 100);
      assert.strictEqual(t('Machine chest press'), 120, 'after last machine warm-up: working rest');
    } finally { env.cleanup(); }
  });

  test('v193: Save, X, Cancel and the backdrop all close the set sheet through the one shared close', () => {
    const app = src('app.js');
    assert(!/hideSheetForSave|afterSheetPaint|sheetSaving|sheetClosing|sheetTapGuardUntil/.test(app), 'no parallel save-only close helpers or flags');
    const shared = app.slice(app.indexOf('function closeLogSheet('), app.indexOf('function finishSheetClose('));
    assert.strictEqual((shared.match(/\$\('sheet'\)\.classList\.remove\('open'\)/g) || []).length, 2, 'closeLogSheet hides the sheet on the tap and on Android back');
    const save = app.slice(app.indexOf("$('fsave').onclick"), app.indexOf('function mrmFill'));
    assert(!/classList\.remove\('open'\)/.test(save), 'save paths do not hide the sheet themselves');
    const calls = (app.match(/closeLogSheet\(/g) || []).length;
    assert.strictEqual(calls, 6, 'closeLogSheet: definition, closeForm, 2 edit saves, new set save, stretch save; got ' + calls);
    assert(app.includes("$('fcancel').onclick = () => closeForm(); $('fxc').onclick = () => closeForm();"));
    assert(app.includes("if (e.target.id === 'sheet') closeForm();"));
  });

  const wait = ms => new Promise(r => setTimeout(r, ms));
  function sheetEnv() {
    const env = createAppEnv({ fetch: async () => { throw new Error('offline test'); } });
    env.ls.setItem('coach_test', '1');
    const st = makeState({ rows: [makeRow({ exercise: 'Hammer curl', load: '40', reps: '12', date: '2026-12-16', workout: 'W2-monday' })] });
    env.t.applyState(st, false); env.t.setView('W3-monday'); env.t.setSig(''); env.t.applyState(st, false);
    return env;
  }
  const logs = env => env.t.getQ().filter(x => x.action === 'log');

  for (const label of ['X', 'Cancel', 'Save']) {
    test('v193: ' + label + ' hides the set sheet on the tap, before the slow close work', async () => {
      const env = sheetEnv();
      try {
        const d = id => env.doc.getElementById(id), sheet = d('sheet');
        env.t.logRow('Hammer curl', 0);
        assert(sheet.classList.contains('open'), 'sheet opened');
        if (label === 'Save') { d('fr').value = '11'; d('fsave').click(); }
        else d(label === 'X' ? 'fxc' : 'fcancel').click();
        assert(!sheet.classList.contains('open'), label + ' hid the sheet synchronously');
        await wait(60);
        assert(!sheet.classList.contains('open'), label + ' left the sheet closed');
        assert.strictEqual(logs(env).length, label === 'Save' ? 1 : 0, label + ' persisted the right number of sets');
      } finally { env.cleanup(); }
    });
  }

  test('v193: double Save logs the set once', async () => {
    const env = sheetEnv();
    try {
      const d = id => env.doc.getElementById(id);
      env.t.logRow('Hammer curl', 0);
      d('fr').value = '11';
      d('fsave').click(); d('fsave').click();
      await wait(60);
      assert.strictEqual(logs(env).length, 1);
    } finally { env.cleanup(); }
  });

  test('v193: a validation error keeps the set sheet open', async () => {
    const env = sheetEnv();
    try {
      const d = id => env.doc.getElementById(id);
      env.t.logRow('Hammer curl', 0);
      d('fr').value = '';
      d('fsave').click();
      await wait(60);
      assert(d('sheet').classList.contains('open'), 'sheet stays open');
      assert.strictEqual(d('ferr').textContent, 'Reps are required.');
      assert.strictEqual(logs(env).length, 0);
    } finally { env.cleanup(); }
  });

  test('v193: a failed save reopens the sheet with the entry and the error, and a retry saves once', async () => {
    const env = sheetEnv();
    try {
      const d = id => env.doc.getElementById(id);
      env.t.logRow('Hammer curl', 0);
      d('fr').value = '11';
      const realSet = env.ls.setItem;
      env.ls.setItem = function (k, v) { if (k === 'coach_testq') throw new Error('quota'); return realSet.call(this, k, v); };
      d('fsave').click();
      await wait(60);
      env.ls.setItem = realSet;
      assert(d('sheet').classList.contains('open'), 'sheet is shown again after a failed save');
      assert(/Not saved/.test(d('ferr').textContent), d('ferr').textContent);
      assert.strictEqual(d('fr').value, '11', 'entry kept');
      assert.strictEqual(logs(env).length, 0);
      d('fsave').click();
      await wait(60);
      assert(!d('sheet').classList.contains('open'));
      assert.strictEqual(logs(env).length, 1);
    } finally { env.cleanup(); }
  });

  test('v193: opening a new log window right after closing finishes the previous close first', async () => {
    const env = sheetEnv();
    try {
      const d = id => env.doc.getElementById(id);
      env.t.logRow('Hammer curl', 0);
      d('fxc').click();
      env.t.logRow('Barbell bench press', 0); // immediately, before the deferred close work ran
      await wait(60);
      assert(d('sheet').classList.contains('open'), 'new sheet stays open');
      assert.strictEqual(d('sh').textContent, 'Barbell bench press');
      d('fr').value = '5';
      d('fsave').click();
      await wait(60);
      const l = logs(env);
      assert.strictEqual(l.length, 1);
      assert.strictEqual(l[0].set.exercise, 'Barbell bench press');
    } finally { env.cleanup(); }
  });

  test('v193: version is 193 everywhere', () => {
    assert.strictEqual(createAppEnv().t.APP_VERSION, 193);
  });
};
