'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { PAGES_DIR } = require('./harness');

function loadExlist() {
  const g = {};
  vm.runInNewContext(fs.readFileSync(path.join(PAGES_DIR, 'exlist.js'), 'utf8'), g, { filename: 'exlist.js' });
  return g;
}

module.exports = function (test) {
  const E = loadExlist();

  test('CoachExList is populated with valid, unique exercise names', () => {
    assert(Array.isArray(E.CoachExList) && E.CoachExList.length >= 100);
    const seen = new Set();
    for (const ex of E.CoachExList) {
      assert(ex.name && typeof ex.name === 'string');
      const k = ex.name.toLowerCase();
      assert(!seen.has(k), 'Duplicate exercise in CoachExList: ' + ex.name);
      seen.add(k);
    }
  });

  test('CoachEquipType detects all major equipment categories from field and name', () => {
    assert.strictEqual(E.CoachEquipType({ name: 'Barbell bench press', equip: 'barbell' }), 'barbell');
    assert.strictEqual(E.CoachEquipType({ name: 'Smith machine bench press', equip: 'barbell' }), 'smith');
    assert.strictEqual(E.CoachEquipType({ name: 'EZ-bar curl', equip: 'barbell' }), 'ez');
    assert.strictEqual(E.CoachEquipType({ name: 'Trap bar deadlift', equip: 'barbell' }), 'hexbar');
    assert.strictEqual(E.CoachEquipType({ name: 'Hammer curl', equip: 'dumbbell' }), 'dumbbell');
    assert.strictEqual(E.CoachEquipType({ name: 'Cable lateral raise' }), 'cable');
    assert.strictEqual(E.CoachEquipType({ name: 'Hammer Strength chest press', equip: 'machine' }), 'machine_plate');
    assert.strictEqual(E.CoachEquipType({ name: 'Assisted pull-up', equip: 'machine' }), 'machine_assisted');
    assert.strictEqual(E.CoachEquipType({ name: 'Machine chest fly (butterfly)', equip: 'machine' }), 'machine');
    assert.strictEqual(E.CoachEquipType({ name: 'Pull-up', equip: 'bodyweight' }), 'bodyweight_loadable');
    assert.strictEqual(E.CoachEquipType({ name: 'Plank', equip: 'bodyweight' }), 'bodyweight');
  });

  test('CoachEquipOf maps equipment types to user-facing filter labels', () => {
    assert.strictEqual(E.CoachEquipOf({ name: 'EZ-bar curl', equip: 'ez' }), 'Barbell');
    assert.strictEqual(E.CoachEquipOf({ name: 'Hammer Strength chest press', equip: 'machine_plate' }), 'Plate-loaded machine');
    assert.strictEqual(E.CoachEquipOf({ name: 'Hammer curl', equip: 'dumbbell' }), 'Dumbbell');
  });

  test('catalog aliases find Machine chest fly (butterfly) and Dumbbell bench press', () => {
    const fly = E.CoachExList.find(x => x.name === 'Machine chest fly (butterfly)');
    assert(fly, 'Machine chest fly (butterfly) present');
    assert(fly.aliases.includes('pec deck') && fly.aliases.includes('butterfly'));

    const db = E.CoachExList.find(x => x.name === 'Dumbbell bench press');
    assert(db && db.aliases.includes('db bench'));
  });

  test('CoachRegionsOf assigns primary (1) and secondary (0.5) regions', () => {
    const r = E.CoachRegionsOf({ name: 'Incline barbell press', muscles: 'Upper chest, front delts, triceps' });
    assert(r.length >= 2);
    assert.strictEqual(r[0][0], 'UpperChest');
    assert.strictEqual(r[0][1], 1);
    assert(r.slice(1).every(x => x[1] === 0.5));
  });
};
