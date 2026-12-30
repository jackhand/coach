#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const dir = __dirname;
const files = [
  'parse.test.js',
  'exlist.test.js',
  'suggest.test.js',
  'warmup.test.js',
  'warmup-v190.test.js',
  'bench-v191.test.js',
  'warmup-v192.test.js',
  'state.test.js',
  'static.test.js',
  'v193.test.js',
  'v194.test.js',
];

async function main() {
  const t0 = Date.now();
  let totalPass = 0;
  let totalFail = 0;
  const failures = [];

  for (const file of files) {
    const full = path.join(dir, file);
    if (!fs.existsSync(full)) {
      console.error('MISSING test file:', file);
      totalFail++;
      failures.push({ group: file, name: 'file exists', err: 'File not found' });
      continue;
    }
    const mod = require(full);
    const group = file.replace(/\.test\.js$/, '');
    let gPass = 0;
    let gFail = 0;

    const test = async (name, fn) => {
      try {
        await fn();
        gPass++;
        totalPass++;
      } catch (e) {
        gFail++;
        totalFail++;
        const msg = e && e.stack ? e.stack : String(e);
        failures.push({ group, name, err: msg });
        console.error('  FAIL [' + group + '] ' + name + ': ' + (e && e.message ? e.message : e));
      }
    };

    const suite = [];
    const register = (name, fn) => suite.push({ name, fn });
    await mod(register);
    for (const t of suite) await test(t.name, t.fn);

    const status = gFail ? 'FAIL' : 'PASS';
    console.log(status + '  ' + group.padEnd(10) + ' ' + gPass + '/' + (gPass + gFail) + ' passed');
  }

  const ms = Date.now() - t0;
  console.log('----------------------------------------');
  console.log('TOTAL: ' + totalPass + ' passed, ' + totalFail + ' failed (' + ms + ' ms)');
  if (failures.length) {
    console.error('\nFailure details:');
    for (const f of failures) {
      console.error('--- [' + f.group + '] ' + f.name + ' ---\n' + f.err);
    }
    process.exit(1);
  }
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});
