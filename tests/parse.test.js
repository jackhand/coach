'use strict';

const assert = require('assert');
const P = require('../parse.js');

module.exports = function (test) {
  test('norm and stripParens normalize names cleanly', () => {
    assert.strictEqual(P.norm('  Barbell Bench Press! '), 'barbell bench press');
    assert.strictEqual(P.stripParens('Machine chest fly (butterfly)'), 'Machine chest fly');
    assert.strictEqual(P.norm(P.stripParens('Incline Dumbbell Curl (seated)')), 'incline dumbbell curl');
  });

  test('platesToLoad parses plate counts into total lb load', () => {
    assert.strictEqual(P.platesToLoad('2x45').load, 135);
    assert.strictEqual(P.platesToLoad('4x45 2x25').load, 275);
    assert.strictEqual(P.platesToLoad('four 45s and two 25s').load, 275);
    assert.strictEqual(P.platesToLoad('no plates here'), null);
  });

  test('parseNote parses sets, rest, warm-ups, warm-up rest, and extra directives', () => {
    const n = P.parseNote('3 x 8-10. Rest 2.5 min. Warm-ups: 135 x 8, 185 x 4. Warm-ups: rest 90 seconds. Keep the settled weight.');
    assert.strictEqual(n.sets, '3 x 8-10');
    assert.strictEqual(n.rest_target_sec, 150);
    assert.strictEqual(n.warmup_rest_target_sec, 90);
    assert.strictEqual(n.warmups.length, 2);
    assert.deepStrictEqual(n.warmups[0], { w: 135, n: 8 });
    assert.deepStrictEqual(n.warmups[1], { w: 185, n: 4 });
    assert(n.extra.some(x => /keep the settled weight/i.test(x)));
  });

  test('parseNote parses range rest clauses using upper bound', () => {
    const n = P.parseNote('4 x 12-15. Rest 60 to 90 sec. Warm-ups: rest 45 to 60 seconds.');
    assert.strictEqual(n.rest_target_sec, 90);
    assert.strictEqual(n.warmup_rest_target_sec, 60);
  });

  test('parseProgram parses days, exercises, warm-up blocks, variants, and week notes', () => {
    const md = [
      '## Block 1 (Week 1)',
      '### Monday: Upper A',
      'Warm-up block:',
      '- Band pull-aparts: 2 x 15',
      '1. Barbell bench press: 3 x 8-10. Rest 2.5 min. Warm-ups: 135 x 8, 185 x 4.',
      '2. Hammer curl: 3 x 12-15. Rest 90 sec. Note: Strict elbows.',
      '### Thursday: Upper B',
      '1. Incline dumbbell curl: 3 x 12-15. Rest 90 sec. Keep the settled weight.',
      '## Week 3 Notes',
      '- Barbell bench press: Use 225 lbs. Warm-ups: rest 90 seconds.',
      '- All days: Deload effort.',
    ].join('\n');

    const days = P.parseProgram(md);
    assert(days.monday, 'Monday parsed');
    assert(days.thursday, 'Thursday parsed');
    assert.strictEqual(days.monday.exercises.length, 2);
    assert.strictEqual(days.monday.exercises[0].name, 'Barbell bench press');
    assert.strictEqual(days.monday.exercises[1].note.custom, 'Strict elbows.');
    assert.strictEqual(days.monday.wblock.length, 1);
    assert.strictEqual(days.monday.wblock[0].name, 'Band pull-aparts');

    const wn = days._weekNotes;
    assert.strictEqual(wn.length, 2);
    assert.strictEqual(wn[0].w, 3);
    assert.strictEqual(wn[0].name, 'Barbell bench press');
    assert.strictEqual(wn[0].warmup_rest_target_sec, 90);
    assert.strictEqual(wn[0].plan[1].load, 225);
    assert.strictEqual(wn[1].name, '');
  });

  test('resolveDays picks week-specific variants cleanly', () => {
    const md = [
      '## Week 1',
      '### Monday: Upper A',
      '1. Barbell bench press: 3 x 8-10.',
      '## Week 4',
      '### Monday: Upper A Deload',
      '1. Barbell bench press: 2 x 6-8.',
    ].join('\n');
    const days = P.parseProgram(md);
    assert.strictEqual(P.resolveDays(days, 2).monday.title, 'Upper A');
    assert.strictEqual(P.resolveDays(days, 4).monday.title, 'Upper A Deload');
  });

  test('parseLibrary and lookup resolve canonical names and aliases', () => {
    const md = [
      '| Canonical name | Aliases | Muscles | Video | Rest muscle | Types | Setup | Cue | Equip |',
      '| --- | --- | --- | --- | --- | --- | --- | --- | --- |',
      '| Hammer curl | DB hammer curl, neutral curl | Biceps, forearms | https://example.com/v | biceps | isolation | | | dumbbell |',
    ].join('\n');
    const lib = P.parseLibrary(md);
    assert.strictEqual(lib.length, 1);
    const hit = P.lookup(lib, 'db hammer curl');
    assert(hit && hit.name === 'Hammer curl');
  });

  test('e1rm and parseSpeech return sensible values', () => {
    const e = P.e1rm(100, 10);
    assert.strictEqual(e.ep, 133);
    assert.strictEqual(e.br, 133);

    const sp = P.parseSpeech('135 for 8 reps technical failure');
    assert.strictEqual(sp.load, '135');
    assert.strictEqual(sp.reps, '8');
    assert.strictEqual(sp.ft, 'technical');
  });
};
