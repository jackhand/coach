'use strict';

const assert = require('assert');
const { createAppEnv, makeState, makeRow } = require('./harness');

module.exports = function (test) {
  test('exercise ID and rename resolution preserves history and separates Jack vs Jacky profiles', () => {
    const env = createAppEnv({ profile: 'jack' });
    const st = makeState({
      rows: [
        makeRow({ exercise: 'Machine chest fly (butterfly)', load: '110', reps: '12', date: '2026-12-16', workout: 'W2-monday' }),
      ],
    });
    env.t.applyState(st, false);
    env.t.setView('W3-monday');
    env.t.setSig('');
    env.t.applyState(st, false);

    try {
      const id = env.t.idOf('Machine chest fly (butterfly)');
      assert(id, 'Exercise has stable hidden ID');
      assert.strictEqual(env.t.idOf('pec deck'), id, 'Alias resolves to same ID');

      // Validate renameCheck rejects duplicates and accepts valid new names
      assert(env.t.renameCheck(id, '').err, 'Empty name rejected');
      assert(env.t.renameCheck(id, 'Hammer curl').err, 'Duplicate name rejected');
      assert.strictEqual(env.t.renameCheck(id, 'Pec Deck Custom').name, 'Pec Deck Custom');

      // Perform rename: history still resolves, and renaming back to earlier name works (v184)
      assert.strictEqual(env.t.renameExercise(id, 'Pec Deck Custom'), true);
      assert.strictEqual(env.t.nameOf(id), 'Pec Deck Custom');
      const card = env.t.cardsFor().find(c => env.t.idOf(c.canonical) === id);
      assert(card, 'Card still found after rename');
      assert.strictEqual(env.t.rowsFor(card, false).length, 1, 'History row still matched by ID');

      assert.strictEqual(env.t.renameExercise(id, 'Machine chest fly (butterfly)'), true, 'Renaming back to earlier name succeeds');
      assert.strictEqual(env.t.nameOf(id), 'Machine chest fly (butterfly)');

      // Profile separation: Jacky state is ignored while profile is Jack
      env.t.applyState(makeState({ profile: 'jacky', rows: [] }), false);
      assert.strictEqual(env.t.S.profile, 'jack', 'Foreign profile payload must be ignored');
    } finally { env.cleanup(); }
  });

  test('offline sync queue tags profile, flushes via fetch, and retains queue on network failure', async () => {
    let failNet = true;
    const sent = [];
    const env = createAppEnv({
      profile: 'jack',
      fetch: async (url, init) => {
        if (failNet) throw new Error('offline');
        sent.push(JSON.parse(init.body));
        return { ok: true, status: 200, async json() { return { ok: true }; } };
      },
    });
    const st = makeState();
    env.t.applyState(st, false);
    env.t.setView('W3-monday');

    try {
      env.t.enqueue({ action: 'log', set: makeRow({ set_id: 'q1', workout: 'W3-monday', date: '2026-12-23' }) });
      const q1 = env.t.getRQ();
      assert(q1.some(x => x.action === 'log' && x.set.set_id === 'q1' && x.profile === 'jack'), 'Log item queued with profile');
      const countBefore = q1.length;

      // Let initial offline flush settle
      await new Promise(r => setTimeout(r, 20));
      await env.t.flush();
      assert.strictEqual(env.t.getRQ().length, countBefore, 'Offline queue retained on network error');

      // Come back online and flush
      failNet = false;
      await env.t.flush();
      assert.strictEqual(env.t.getRQ().length, 0, 'Queue drained after successful flush');
      assert(sent.some(x => x.action === 'log' && x.set.set_id === 'q1' && x.profile === 'jack'), 'Flushed log payload matches');
    } finally { env.cleanup(); }
  });

  test('set undo removes unsynced log from queue or enqueues undo for synced row', async () => {
    const env = createAppEnv({ fetch: async () => { throw new Error('offline'); } });
    const syncedRow = makeRow({ set_id: 'synced1', date: '2026-12-23', workout: 'W3-monday' });
    const st = makeState({ rows: [syncedRow] });
    env.t.applyState(st, false);
    env.t.setView('W3-monday');
    env.t.setSig('');
    env.t.applyState(st, false);

    try {
      // Unsynced row in queue -> deleteSet cancels pending log without enqueuing undo
      const pendingRow = makeRow({ set_id: 'pend1', date: '2026-12-23', workout: 'W3-monday' });
      env.t.enqueue({ action: 'log', set: pendingRow });
      env.t.S.rows.push(pendingRow);
      await env.t.deleteSet('pend1', false);
      assert.strictEqual(env.t.getRQ().some(x => x.set && x.set.set_id === 'pend1'), false);
      assert.strictEqual(env.t.getRQ().some(x => x.action === 'undo' && x.set_id === 'pend1'), false);

      // Synced row -> deleteSet enqueues undo
      await env.t.deleteSet('synced1', false);
      assert.strictEqual(env.t.getRQ().some(x => x.action === 'undo' && x.set_id === 'synced1'), true);
    } finally { env.cleanup(); }
  });

  test('Resume and Edit workout state transitions on a finished workout', () => {
    const env = createAppEnv();
    const st = makeState({
      rows: [makeRow({ date: '2026-12-23', workout: 'W1-monday' })],
      sessions: [{
        session_id: 'sess1',
        day: 'W1-monday',
        date: '2026-12-23',
        finished_at: new Date().toISOString(),
        duration_min: '45',
        notes: '',
      }],
    });
    env.t.applyState(st, false);
    env.t.setView('W1-monday');
    env.t.setSig('');
    env.t.applyState(st, false);

    try {
      assert.strictEqual(env.t.wStatus()['W1-monday'].state, 'done');
      assert.strictEqual(env.t.canResume().on, true);
      assert.strictEqual(env.t.editOn(), false);

      env.t.toggleEdit();
      assert.strictEqual(env.t.editOn(), true, 'toggleEdit enters edit mode on finished workout');

      env.t.exitEdit();
      assert.strictEqual(env.t.editOn(), false, 'exitEdit leaves edit mode');
    } finally { env.cleanup(); }
  });

  test('MRM (mrmFill) and drop-set formatting work cleanly', () => {
    const env = createAppEnv({ fetch: async () => { throw new Error('offline'); } });
    const st = makeState();
    env.t.applyState(st, false);
    env.t.setView('W3-monday');
    env.t.setSig('');
    env.t.applyState(st, false);

    try {
      const hc = env.t.cardsFor().find(c => c.canonical === 'Hammer curl');
      env.t.setDayVal(hc, 'method', 'match');
      assert.strictEqual(env.t.methodOf(hc), 'match');

      const set1 = makeRow({ exercise: 'Hammer curl', load: '35', reps: '14', date: '2026-12-23', workout: 'W3-monday', set_id: 'mrm1' });
      env.t.S.rows.push(set1);
      env.t.mrmFill(hc, set1);
      // mrmFill queues matching sets (sets 2 and 3)
      const mrmQueued = env.t.getRQ().filter(x => x.action === 'log' && x.set && /myo-rep match/i.test(x.set.notes || ''));
      assert(mrmQueued.length >= 1, 'mrmFill enqueues matching myo-rep match sets');

      // Drop-set counter and card row rendering
      env.t.setDrops(2);
      assert.strictEqual(env.t.drops, 2, 'Drop-set counter stores count');
      const dropRow = makeRow({ exercise: 'Hammer curl', load: '40', reps: '12', drops: '2', date: '2026-12-23', workout: 'W3-monday' });
      env.t.S.rows.push(dropRow);
      const html = env.t.setsHTML(hc);
      assert(html.includes('2 drops'), 'setsHTML renders drop count');
    } finally { env.cleanup(); }
  });

  test('v189 fix 5: openMenu hides Skip sets / Delete a set when 0 unlogged sets remain, and openProg hides unavailable arrows', () => {
    const env = createAppEnv();
    const st = makeState({
      rows: [
        // Older week row so progMinOff < 0
        makeRow({ exercise: 'Hammer curl', load: '40', reps: '12', date: '2026-12-09', workout: 'W1-monday' }),
        // All 3 planned sets of Hammer curl already logged today
        makeRow({ exercise: 'Hammer curl', load: '40', reps: '12', date: '2026-12-23', workout: 'W3-monday' }),
        makeRow({ exercise: 'Hammer curl', load: '40', reps: '12', date: '2026-12-23', workout: 'W3-monday' }),
        makeRow({ exercise: 'Hammer curl', load: '40', reps: '12', date: '2026-12-23', workout: 'W3-monday' }),
      ],
    });
    env.t.applyState(st, false);
    env.t.setView('W3-monday');
    env.t.setSig('');
    env.t.applyState(st, false);

    try {
      const cards = env.t.cardsFor();
      const hcIdx = cards.findIndex(c => c.canonical === 'Hammer curl');
      const bpIdx = cards.findIndex(c => c.canonical === 'Barbell bench press');

      // Hammer curl has 0 unlogged sets left -> both mskip and mdset hidden
      env.t.openMenu(hcIdx, null);
      assert.strictEqual(env.doc.getElementById('mskip').style.display, 'none', 'Skip sets hidden when 0 sets left');
      assert.strictEqual(env.doc.getElementById('mdset').style.display, 'none', 'Delete a set hidden when 0 sets left');

      // Barbell bench press has 3 unlogged sets left -> both visible
      env.t.openMenu(bpIdx, null);
      assert.strictEqual(env.doc.getElementById('mskip').style.display, 'block', 'Skip sets visible when sets left');
      assert.strictEqual(env.doc.getElementById('mdset').style.display, 'block', 'Delete a set visible when sets left');

      // If Hammer curl has skip > 0, Undo skip sets is shown while Delete a set stays hidden
      env.t.setDayVal(cards[hcIdx], 'skip', '1');
      env.t.openMenu(hcIdx, null);
      assert.strictEqual(env.doc.getElementById('mskip').style.display, 'block', 'Undo skip sets visible');
      assert.strictEqual(env.doc.getElementById('mskip').textContent, 'Undo skip sets');
      assert.strictEqual(env.doc.getElementById('mdset').style.display, 'none', 'Delete a set still hidden');

      // Progress tab weekly-sets arrows: at current week (0), pgnext is hidden (not disabled), pgprev is visible
      env.t.openProg(0);
      assert.strictEqual(env.doc.getElementById('pgnext').hidden, true, 'Next week arrow hidden at current week');
      assert.strictEqual(env.doc.getElementById('pgnext').disabled, false, 'Next week arrow not disabled');
      assert.strictEqual(env.doc.getElementById('pgprev').hidden, false, 'Previous week arrow visible');

      // At earliest week (progMinOff), pgprev is hidden (not disabled), pgnext is visible
      env.t.openProg(env.t.progMinOff());
      assert.strictEqual(env.doc.getElementById('pgprev').hidden, true, 'Prev week arrow hidden at min week');
      assert.strictEqual(env.doc.getElementById('pgprev').disabled, false, 'Prev week arrow not disabled');
      assert.strictEqual(env.doc.getElementById('pgnext').hidden, false, 'Next week arrow visible at min week');
    } finally { env.cleanup(); }
  });
};
