'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { PAGES_DIR } = require('./harness');

module.exports = function (test) {
  const jsFiles = ['app.js', 'parse.js', 'exlist.js', 'sw.js'];

  for (const f of jsFiles) {
    test('node --check passes on ' + f, () => {
      execFileSync(process.execPath, ['--check', path.join(PAGES_DIR, f)], { stdio: 'pipe' });
    });
  }

  test('APP_VERSION, sw.js cache/shell, and index.html ?v= all match', () => {
    const app = fs.readFileSync(path.join(PAGES_DIR, 'app.js'), 'utf8');
    const sw = fs.readFileSync(path.join(PAGES_DIR, 'sw.js'), 'utf8');
    const html = fs.readFileSync(path.join(PAGES_DIR, 'index.html'), 'utf8');

    const mApp = app.match(/const\s+APP_VERSION\s*=\s*(\d+)\s*;/);
    assert(mApp, 'APP_VERSION not found in app.js');
    const ver = mApp[1];

    const mCache = sw.match(/const\s+CACHE\s*=\s*'coach-shell-v(\d+)'/);
    assert(mCache, 'CACHE name not found in sw.js');
    assert.strictEqual(mCache[1], ver, 'sw.js CACHE version mismatch');

    const swQs = [...sw.matchAll(/\?v=(\d+)/g)].map(m => m[1]);
    assert(swQs.length >= 3, 'Expected ?v= entries in sw.js SHELL');
    swQs.forEach(v => assert.strictEqual(v, ver, 'sw.js SHELL ?v= mismatch'));

    const htmlQs = [...html.matchAll(/\?v=(\d+)/g)].map(m => m[1]);
    assert(htmlQs.length >= 3, 'Expected ?v= script tags in index.html');
    htmlQs.forEach(v => assert.strictEqual(v, ver, 'index.html ?v= mismatch'));

    // Ensure sw.js does not cache test files
    assert(!/tests\//.test(sw), 'sw.js must not cache test files');
  });

  test('no em dashes anywhere in app source files', () => {
    const files = ['app.js', 'index.html', 'parse.js', 'exlist.js', 'sw.js'];
    for (const f of files) {
      const txt = fs.readFileSync(path.join(PAGES_DIR, f), 'utf8');
      assert(!txt.includes('\u2014'), 'Em dash found in ' + f);
    }
  });

  test('no disabled attribute on exercise/workout menu items or Progress weekly-sets arrows', () => {
    const app = fs.readFileSync(path.join(PAGES_DIR, 'app.js'), 'utf8');
    const html = fs.readFileSync(path.join(PAGES_DIR, 'index.html'), 'utf8');

    // Progress weekly-sets arrows must use hidden, never disabled
    const progNavMatch = app.match(/\$\('pgh'\)\.innerHTML\s*=([\s\S]*?);/);
    assert(progNavMatch, 'openProg pgh innerHTML assignment not found');
    assert(!/\bdisabled\b/.test(progNavMatch[1]), 'Progress arrows must not use disabled attribute');
    assert(/\bhidden\b/.test(progNavMatch[1]), 'Progress arrows should use hidden attribute');
    assert(!/\.pgnav\s+button:disabled/.test(html), 'Dead .pgnav button:disabled CSS should be removed');

    // Exercise menu buttons in index.html must not have disabled
    const menuMatch = html.match(/<div id="menu"[\s\S]*?<\/div><\/div>/);
    assert(menuMatch, '#menu block not found in index.html');
    assert(!/\bdisabled\b/.test(menuMatch[0]), '#menu items must not use disabled');

    // Workout menu items must not use disabled
    const wmMatch = app.match(/function\s+openWMenu\([\s\S]*?\n\}/);
    if (wmMatch) {
      assert(!/\bdisabled\b/.test(wmMatch[0]), 'Workout menu must not use disabled');
    }
  });
};
