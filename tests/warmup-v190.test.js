'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { PAGES_DIR, createAppEnv, makeState, makeRow } = require('./harness');

function stateFor(lines, over) {
  const program = ['## Block 1 (Week 1)', '### Monday: Test'].concat(
    lines.map((l, i) => (i + 1) + '. ' + l),
    ['### Tuesday: Other', '1. Barbell bench press: 3 x 5. Rest 3 min.']
  ).join('\n');
  return makeState(Object.assign({ program }, over || {}));
}
function open(st, opts, view) {
  const env = createAppEnv(Object.assign({ fetch: async () => { throw new Error('offline test'); } }, opts || {}));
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
function put(env, name, ft, load) {
  env.seq = (env.seq || 0) + 1;
  const r = makeRow({
    date: env.t.S.today, workout: env.t.viewId, exercise: name,
    load: String(load == null ? 50 : load), reps: '5', failure_type: ft || 'warm-up',
    logged_at: new Date(Date.now() - 20000 + env.seq * 1000).toISOString(),
  });
  env.t.S.rows.push(r);
  return r;
}
function menu(env, name) {
  const list = env.t.cardsFor();
  env.t.openMenu(list.findIndex(c => c.canonical === name));
  const b = env.doc.getElementById('maddwarm');
  return { visible: b.style.display !== 'none' && !b.hidden, disabled: b.disabled };
}
function add(env, name) {
  assert(menu(env, name).visible, 'Add warm-up set should be visible for ' + name);
  env.doc.getElementById('maddwarm').click();
}
function target(env, name) { return env.t.nextTarget(name).target; }
function roundTrip(v) { return JSON.parse(JSON.stringify(v)); }
function setTimer(env, r) {
  const nt = env.t.nextTarget(r.exercise);
  env.t.setT({ start: Date.parse(r.logged_at), exercise: r.exercise, target: nt.target, next: nt.next, hidden: false, warmV: 190 });
  return env.t.getT();
}
async function logViaForm(env, name) {
  const t = env.t, ex = card(env, name), d = id => env.doc.getElementById(id);
  const html = t.setsHTML(ex);
  const m = html.match(/data-wu="(\d+)"/);
  assert(m, 'No unlogged warm-up row: ' + html);
  const ws = t.warmSlots(ex);
  const skipped = new Set(String(t.dayVal(ex, 'wskip') || '').split(',').filter(Boolean).map(Number));
  const k = ws.left.find(i => !skipped.has(i));
  assert.notStrictEqual(k, undefined);
  t.warmNextSet(k);
  t.logRow(name, 0);
  assert.strictEqual(d('ff').value, 'warm-up');
  const form = { load: d('fl').value, reps: d('fr').value, left: d('frl').value, right: d('frr').value };
  if (d('fl').value === '') d('fl').value = '10';
  d('fsave').click();
  await new Promise(r => setTimeout(r, 30));
  return form;
}

module.exports = function (test) {
  test('v190: last warm-up uses 180s bench, 120s compound and 90s isolation rest; earlier warm-ups stay 45s', () => {
    const env = open(stateFor([
      'Barbell bench press: 3 x 5. Rest 3 min. Warm-ups: 135 x 8, 185 x 4, 225 x 2.',
      'Machine chest press: 3 x 8. Rest 2 min. Warm-ups: 40 x 8, 60 x 4.',
      'Hammer curl: 3 x 12. Rest 90 sec. Warm-ups: 15 x 8, 20 x 4.',
    ]));
    try {
      for (const [name, expected] of [['Barbell bench press', 180], ['Machine chest press', 120], ['Hammer curl', 90]]) {
        const ex = card(env, name), plan = env.t.coachWarm(ex);
        plan.forEach((w, i) => {
          put(env, name, 'warm-up', w.w);
          assert.strictEqual(target(env, name), i < plan.length - 1 ? 45 : expected, name + ' warm-up ' + (i + 1));
        });
        put(env, name, 'technical', 100);
        assert.strictEqual(target(env, name), expected, name + ' between working sets');
      }
    } finally { env.cleanup(); }
  });

  test('v190: single warm-up, rest ranges and missing rest match working-set rest', () => {
    const cases = [
      ['Rest 3 min.', 180, '3 min'],
      ['Rest 2.5-3 min.', 180, '3 min'],
      ['Rest 60-90 s.', 90, '1.5 min'],
      ['Rest 2 to 2.5 min.', 150, '2.5 min'],
      ['', 120, '2 min'],
      ['Rest 30 sec.', 60, '1 min'],
    ];
    for (const [rest, expected, words] of cases) {
      const env = open(stateFor([('Barbell bench press: 3 x 5. ' + rest + ' Warm-ups: 135 x 8.').replace(/\s+/g, ' ')]));
      try {
        const name = 'Barbell bench press', ex = card(env, name);
        assert.strictEqual(env.t.coachWarm(ex).length, 1);
        const html = env.t.setsHTML(ex);
        assert(!/before the first working set|warm-rest/.test(html), 'v193: no rest note on screen: ' + html); // v193
        put(env, name, 'warm-up', 135);
        assert.strictEqual(target(env, name), expected, rest || 'missing rest');
        put(env, name, 'technical', 200);
        assert.strictEqual(target(env, name), expected, 'working: ' + (rest || 'missing rest'));
      } finally { env.cleanup(); }
    }
  });

  test('v190: deload week uses the same warm-up rest rule as a normal week', () => {
    const st = stateFor([
      'Barbell bench press: 3 x 5. Rest 3 min. Warm-ups: 135 x 8, 185 x 4, 225 x 2.',
      'Hammer curl: 3 x 12. Rest 90 sec. Warm-ups: 15 x 8.',
    ], { settings: { profile: { home_gym: 'Lifetime', meso: JSON.stringify({ start: '2026-11-30', weeks: 4, deload: 4 }) } } });
    const env = open(st, {}, 'W4-monday');
    try {
      assert.strictEqual(env.t.isDeload(4), true);
      put(env, 'Barbell bench press', 'warm-up', 135);
      assert.strictEqual(target(env, 'Barbell bench press'), 45);
      put(env, 'Barbell bench press', 'warm-up', 185);
      put(env, 'Barbell bench press', 'warm-up', 225);
      assert.strictEqual(target(env, 'Barbell bench press'), 180);
      put(env, 'Barbell bench press', 'not to failure', 200);
      assert.strictEqual(target(env, 'Barbell bench press'), 180);
      put(env, 'Hammer curl', 'warm-up', 15);
      assert.strictEqual(target(env, 'Hammer curl'), 90);
    } finally { env.cleanup(); }
  });

  test('v190: skipping remaining warm-ups immediately retargets the running timer', () => {
    const env = open(stateFor([
      'Barbell bench press: 3 x 5. Rest 3 min. Warm-ups: 135 x 8, 185 x 4, 225 x 2.',
      'Hammer curl: 3 x 12. Rest 90 sec. Warm-ups: 15 x 8.',
    ]));
    try {
      const t = env.t, ex = card(env, 'Barbell bench press');
      const before = setTimer(env, put(env, ex.canonical, 'warm-up', 135));
      assert.strictEqual(before.target, 45);
      t.skipWarmSlot(ex, 1);
      assert.strictEqual(t.getT().target, 45, 'one warm-up remains');
      t.skipWarmSlot(card(env, 'Hammer curl'), 0);
      assert.strictEqual(t.getT().target, 45, 'another exercise does not change this timer');
      t.skipWarmSlot(ex, 2);
      assert.strictEqual(t.getT().target, 180);
      assert.strictEqual(t.getT().start, before.start);
      assert(/set 1$/.test(t.getT().next));
    } finally { env.cleanup(); }
  });

  test('v190: UI text and 8 minute budget use the same final rest as the timer', () => {
    const env = open(stateFor([
      'Barbell bench press: 3 x 5. Rest 3 min. Warm-ups: 45 x 10, 95 x 8, 135 x 5, 185 x 3, 205 x 2.',
      'Hammer curl: 3 x 12. Rest 90 sec. Warm-ups: 15 x 8, 20 x 4.',
      'Incline barbell press: 3 x 8. Rest 2 min.',
    ], { rows: [makeRow({ exercise: 'Incline barbell press', load: '185', reps: '8', date: '2026-12-01', workout: 'W1-tuesday' })] }));
    try {
      const t = env.t, b = card(env, 'Barbell bench press');
      const plan = t.coachWarm(b);
      assert.strictEqual(plan.length, 4);
      assert.strictEqual(plan[0].w, 45);
      assert.strictEqual(plan[3].w, 205);
      assert.strictEqual(t.warmBudgetSec(4, 45, 180), 455);
      assert.strictEqual(t.warmBudgetSec(5, 45, 180), 535);
      assert(!/before the first working set|between warm-ups|warm-rest/.test(t.setsHTML(b)), 'v193: no rest note on screen');
      assert(!/before the first working set|between warm-ups|warm-rest/.test(t.setsHTML(card(env, 'Hammer curl'))), 'v193: no rest note on screen');
      add(env, b.canonical);
      assert.strictEqual(t.coachWarm(card(env, b.canonical)).length, 5, 'manual warm-up is not trimmed by the budget');

      const list = t.cardsFor(), i = list.findIndex(c => c.canonical === 'Incline barbell press');
      const guide = t.warmHTML(list[i], i, list);
      assert(guide.includes('<details class="wu">'), guide);
      assert(!/before the first working set|between ramp sets/.test(guide), 'v193: no rest text in the warm-up guide: ' + guide);
    } finally { env.cleanup(); }
  });

  test('v190: a warm-up timer saved by v189 is updated without restarting', () => {
    const env = open(stateFor(['Barbell bench press: 3 x 5. Rest 3 min. Warm-ups: 135 x 8.']));
    try {
      const r = put(env, 'Barbell bench press', 'warm-up', 135);
      const start = Date.parse(r.logged_at);
      env.t.setT({ start, exercise: r.exercise, target: 120, next: 'next: Barbell bench press set 1', hidden: false });
      env.t.syncTimer();
      assert.strictEqual(env.t.getT().target, 180);
      assert.strictEqual(env.t.getT().start, start);
    } finally { env.cleanup(); }
  });

  test('v190: Add warm-up set sits beside Add set and hides completely after a working set', () => {
    const htmlIndex = fs.readFileSync(path.join(PAGES_DIR, 'index.html'), 'utf8');
    assert(/id="madd">Add set<\/button>\s*<button[^>]*id="maddwarm"[^>]*>Add warm-up set<\/button>/.test(htmlIndex));
    const env = open(stateFor(['Hammer curl: 3 x 12. Rest 90 sec.', 'Pull-up: 3 x 8. Rest 2 min.', 'Hamstring stretch: 2 x 30 s.']));
    try {
      const t = env.t;
      assert.deepStrictEqual(menu(env, 'Hammer curl'), { visible: true, disabled: false });
      t.closeMenu();
      put(env, 'Hammer curl', 'warm-up', 20);
      assert.strictEqual(menu(env, 'Hammer curl').visible, true, 'warm-up does not hide the option');
      const work = put(env, 'Hammer curl', 'technical', 40);
      t.closeMenu();
      assert.deepStrictEqual(menu(env, 'Hammer curl'), { visible: false, disabled: false });
      assert.strictEqual(t.addWarmSet(card(env, 'Hammer curl')), false);
      t.S.rows = t.S.rows.filter(r => r.set_id !== work.set_id);
      assert.strictEqual(menu(env, 'Hammer curl').visible, true, 'removing the working set restores the option');
      t.closeMenu();
      assert.strictEqual(menu(env, 'Pull-up').visible, true);
      t.closeMenu();
      const stretch = t.cardsFor().find(c => /stretch/i.test(c.canonical));
      if (stretch) {
        stretch.stretch = true;
        assert.strictEqual(t.canAddWarm(stretch), false);
      }
    } finally { env.cleanup(); }
  });

  test('v190: added warm-up follows existing warm-ups, precedes working sets and retargets rest', () => {
    const env = open(stateFor([
      'Barbell bench press: 3 x 5. Rest 3 min. Warm-ups: 135 x 8, 185 x 4.',
      'Hammer curl: 3 x 12. Rest 90 sec.',
    ]));
    try {
      const t = env.t, name = 'Barbell bench press';
      put(env, name, 'warm-up', 135);
      const before = setTimer(env, put(env, name, 'warm-up', 185));
      assert.strictEqual(before.target, 180);
      add(env, 'Hammer curl');
      assert.strictEqual(t.getT().target, 180, 'adding to another exercise leaves the timer alone');

      add(env, name);
      let ex = card(env, name);
      assert.deepStrictEqual(Array.from(t.coachWarm(ex), w => w.w), [135, 185, 185]);
      assert.strictEqual(t.plannedCount(ex), 3);
      assert.strictEqual(t.getT().target, 45);
      assert.strictEqual(t.getT().start, before.start, 'elapsed rest is preserved');
      assert(/warm-up$/.test(t.getT().next));
      const html = t.setsHTML(ex);
      const newRow = html.indexOf('data-wu="2"');
      const firstWork = html.indexOf('data-log="0"');
      assert(newRow > html.lastIndexOf('data-sid=', newRow - 1) && newRow > 0);
      assert(firstWork > newRow, 'new warm-up is before the first working set');

      t.skipWarmSlot(ex, 2);
      assert.strictEqual(t.getT().target, 180, 'removing the added warm-up restores working rest');

      add(env, name);
      ex = card(env, name);
      assert.strictEqual(t.warmSlots(ex).left.filter(k => k === 3).length, 1);
      assert(/data-wu="3"[^>]*aria-label/.test(t.setsHTML(ex)));
      put(env, name, 'warm-up', 185);
      ex = card(env, name);
      assert(t.warmSlots(ex).bySlot[3], 'log fills the new warm-up, not the removed one');
      assert.strictEqual(target(env, name), 180, 'after the added final warm-up');
    } finally { env.cleanup(); }
  });

  test('v190: added warm-up works with no planned warm-ups and logs through the form as a warm-up', async () => {
    const st = stateFor([
      'Barbell bench press: 3 x 8. Rest 3 min.',
      'Machine chest press: 3 x 8. Rest 2 min.',
      'Cable lateral raise: 3 x 12. Rest 90 sec.',
      'Pull-up: 3 x 8. Rest 2 min.',
    ], { rows: [
      makeRow({ exercise: 'Machine chest press', load: '100', reps: '8', date: '2026-12-01', workout: 'W0-monday' }),
      makeRow({ exercise: 'Cable lateral raise', load: '20', reps: '12', date: '2026-12-01', workout: 'W0-monday' }),
    ] });
    const env = open(st);
    try {
      const t = env.t;
      for (const [name, rest] of [['Machine chest press', 120], ['Cable lateral raise', 90], ['Pull-up', 120]]) {
        let ex = card(env, name);
        assert.strictEqual(t.coachWarm(ex).length, 0);
        add(env, name);
        ex = card(env, name);
        assert.strictEqual(t.coachWarm(ex).length, 1);
        const form = await logViaForm(env, name);
        if (ex.single) {
          assert.strictEqual(form.left, '8');
          assert.strictEqual(form.right, '8');
        }
        const logged = t.getQ().filter(q => q.action === 'log' && q.set.exercise === name);
        assert.strictEqual(logged.length, 1, name + ' saved');
        assert.strictEqual(logged[0].set.failure_type, 'warm-up');
        ex = card(env, name);
        assert.strictEqual(t.rowsFor(ex, true).length, 0);
        assert.strictEqual(t.plannedCount(ex), 3);
        assert.strictEqual(t.warmSlots(ex).left.length, 0);
        assert.strictEqual(target(env, name), rest);
        assert.strictEqual(menu(env, name).visible, true);
        t.closeMenu();
      }
    } finally { env.cleanup(); }
  });

  test('v190: previously hand-logged extra warm-up does not fill a newly added warm-up', async () => {
    const env = open(stateFor(['Machine chest press: 3 x 8. Rest 2 min.', 'Hammer curl: 3 x 12. Rest 90 sec.']));
    try {
      const t = env.t, name = 'Hammer curl';
      const old = put(env, name, 'warm-up', 20);
      add(env, name);
      let ex = card(env, name);
      assert.strictEqual(t.warmSlots(ex).left.length, 1);
      const html = t.setsHTML(ex);
      assert(html.indexOf(old.set_id) < html.indexOf('data-wu="0"'), 'earlier logged warm-up is shown first');
      assert.strictEqual(target(env, name), 45);
      await logViaForm(env, name);
      ex = card(env, name);
      assert.strictEqual(t.warmSlots(ex).left.length, 0);
      assert.strictEqual(t.warmRowsToday(ex).length, 2);
      assert.strictEqual(target(env, name), 90);
    } finally { env.cleanup(); }
  });

  test('v190: added warm-ups do not count as working sets, weekly volume, progression or last time', async () => {
    const name = 'Hammer curl';
    const st = stateFor(['Machine chest press: 3 x 8. Rest 2 min.', name + ': 3 x 12. Rest 90 sec.'], {
      rows: [makeRow({ exercise: name, load: '40', reps: '12', date: '2026-12-07', workout: 'W1-tuesday' })],
    });
    const env = open(st);
    try {
      const t = env.t;
      const snapshot = () => {
        t.setView('W2-monday');
        const future = card(env, name);
        const out = {
          suggest: roundTrip(t.suggest(future, 0) || null),
          last: roundTrip(t.lastSession(future) || null),
          week: roundTrip(t.weekSets(0).m),
        };
        t.setView('W1-monday');
        out.today = t.rowsFor(card(env, name), true).length;
        return out;
      };
      const before = snapshot();
      add(env, name);
      await logViaForm(env, name);
      assert.strictEqual(t.warmRowsToday(card(env, name)).length, 1);
      assert.deepStrictEqual(snapshot(), before);
      assert.strictEqual(t.S.program, st.program, 'program unchanged');

      // Make sure the weekly-volume check is sensitive: a hard working set does change it.
      put(env, name, 'technical', 40);
      assert.notDeepStrictEqual(snapshot().week, before.week);
    } finally { env.cleanup(); }
  });

  test('v190: added warm-ups survive reload and resume and stay within their workout and profile', () => {
    const name = 'Hammer curl';
    const st = stateFor(['Machine chest press: 3 x 8. Rest 2 min.', name + ': 3 x 12. Rest 90 sec.']);
    let env = open(st);
    let reloaded = null, synced = null, other = null;
    try {
      add(env, name);
      add(env, name);
      const storage = env.ls._dump();
      reloaded = open(roundTrip(st), { storage });
      assert.strictEqual(reloaded.t.coachWarm(card(reloaded, name)).length, 2, 'reload with queued settings');

      const saved = roundTrip(st);
      for (const q of env.t.getQ().filter(q => q.action === 'setting')) {
        saved.settings[q.scope] = saved.settings[q.scope] || {};
        saved.settings[q.scope][q.key] = q.value;
      }
      saved.sessions.push({ date: st.today, finished_at: new Date(Date.now() - 1000).toISOString(), day: 'W1-monday', sets: 0, exercises: 0, notes: 'duration_min=10', session_id: 'test-session' });
      synced = open(saved);
      const t = synced.t;
      assert.strictEqual(t.coachWarm(card(synced, name)).length, 2, 'synced settings');
      t.putSetting('wresume', 'W1-monday', JSON.stringify({ at: Date.now(), open: 1, dur: 10, sid: 'test-session' }));
      t.applyState(t.S, true);
      assert.strictEqual(t.wStatus()['W1-monday'], undefined, 'workout resumed');
      assert.strictEqual(t.coachWarm(card(synced, name)).length, 2, 'resume');

      t.setView('W2-monday');
      assert.strictEqual(t.coachWarm(card(synced, name)).length, 0, 'not carried into another workout');

      const jacky = makeState({ program: st.program, profile: 'jacky' });
      other = open(jacky, { profile: 'jacky', storage: Object.assign({}, storage, { coach_p: 'jacky' }) });
      assert.strictEqual(other.t.coachWarm(card(other, name)).length, 0, 'Jack and Jacky stay separate');
    } finally {
      for (const e of [env, reloaded, synced, other]) if (e) e.cleanup();
    }
  });
};
