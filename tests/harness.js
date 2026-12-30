'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');

const PAGES_DIR = path.resolve(__dirname, '..');

function makeClassList(el) {
  const set = new Set();
  return {
    add(...cs) { cs.forEach(c => { if (c) set.add(c); }); el._className = [...set].join(' '); },
    remove(...cs) { cs.forEach(c => set.delete(c)); el._className = [...set].join(' '); },
    toggle(c, force) {
      const has = set.has(c);
      const next = force === undefined ? !has : !!force;
      if (next) set.add(c); else set.delete(c);
      el._className = [...set].join(' ');
      return next;
    },
    contains(c) { return set.has(c); },
    _sync(str) {
      set.clear();
      String(str || '').split(/\s+/).filter(Boolean).forEach(c => set.add(c));
    },
  };
}

function makeEl(tag, id, doc) {
  const el = {
    tagName: String(tag || 'DIV').toUpperCase(),
    id: id || '',
    _className: '',
    get className() { return this._className; },
    set className(v) { this._className = String(v || ''); this.classList._sync(this._className); },
    style: { setProperty(k, v) { this[k] = v; }, removeProperty(k) { delete this[k]; } },
    dataset: {},
    attributes: {},
    children: [],
    parentElement: null,
    _innerHTML: '',
    get innerHTML() { return this._innerHTML; },
    set innerHTML(v) {
      this._innerHTML = String(v == null ? '' : v);
      // Extract basic id="..." elements so $('pgprev') / $('pgnext') etc. work after innerHTML updates
      if (doc) {
        const re = /<([a-z0-9]+)([^>]*)\bid="([^"]+)"([^>]*)>/gi;
        let m;
        while ((m = re.exec(this._innerHTML))) {
          const child = doc._ensure(m[3], m[1]);
          const attrs = (m[2] || '') + ' ' + (m[4] || '');
          child.hidden = /\bhidden\b/i.test(attrs);
          child.disabled = /\bdisabled\b/i.test(attrs);
        }
      }
    },
    textContent: '',
    value: '',
    checked: false,
    hidden: false,
    disabled: false,
    offsetWidth: 160,
    offsetHeight: 200,
    scrollHeight: 200,
    clientHeight: 200,
    firstChild: { textContent: '' },
    appendChild(c) { if (c) { c.parentElement = this; this.children.push(c); } return c; },
    removeChild(c) { const i = this.children.indexOf(c); if (i >= 0) this.children.splice(i, 1); return c; },
    remove() {},
    addEventListener() {},
    removeEventListener() {},
    setAttribute(k, v) { this.attributes[k] = String(v); if (k === 'hidden') this.hidden = true; if (k === 'disabled') this.disabled = true; },
    removeAttribute(k) { delete this.attributes[k]; if (k === 'hidden') this.hidden = false; if (k === 'disabled') this.disabled = false; },
    getAttribute(k) { return Object.prototype.hasOwnProperty.call(this.attributes, k) ? this.attributes[k] : null; },
    hasAttribute(k) { return Object.prototype.hasOwnProperty.call(this.attributes, k); },
    querySelector(sel) {
      if (sel === '.in') return makeEl('div', '', doc);
      return null;
    },
    querySelectorAll() { return []; },
    closest() { return null; },
    contains() { return false; },
    focus() {},
    blur() {},
    click() { if (typeof this.onclick === 'function') this.onclick({ stopPropagation() {}, preventDefault() {}, target: this }); },
    getBoundingClientRect() { return { left: 0, top: 60, right: 380, bottom: 100, width: 380, height: 40 }; },
    setPointerCapture() {},
    scrollIntoView() {},
  };
  el.classList = makeClassList(el);
  return el;
}

function makeStorage(seed) {
  const map = new Map(Object.entries(seed || {}));
  return {
    get length() { return map.size; },
    key(i) { return [...map.keys()][i] || null; },
    getItem(k) { return map.has(k) ? map.get(k) : null; },
    setItem(k, v) { map.set(String(k), String(v)); },
    removeItem(k) { map.delete(String(k)); },
    clear() { map.clear(); },
    _dump() { return Object.fromEntries(map.entries()); },
  };
}

function createAppEnv(opts) {
  opts = opts || {};
  const ls = makeStorage(Object.assign({
    coach_u: opts.url !== undefined ? opts.url : 'https://example.test/exec',
    coach_k: opts.key !== undefined ? opts.key : 'testkey',
    coach_p: opts.profile !== undefined ? opts.profile : 'jack',
  }, opts.storage || {}));

  const els = new Map();
  const doc = {
    _ensure(id, tag) {
      if (!els.has(id)) els.set(id, makeEl(tag || 'div', id, doc));
      return els.get(id);
    },
    getElementById(id) {
      return this._ensure(id, 'div');
    },
    createElement(tag) { return makeEl(tag, '', doc); },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    addEventListener() {},
    removeEventListener() {},
    hidden: false,
    visibilityState: 'visible',
    documentElement: makeEl('html', 'html', null),
    body: makeEl('body', 'body', null),
  };

  const timers = new Set();
  const safeSetTimeout = (fn, ms) => {
    const id = setTimeout(() => { timers.delete(id); try { fn(); } catch (e) {} }, ms);
    if (id.unref) id.unref();
    timers.add(id);
    return id;
  };
  const safeClearTimeout = id => { timers.delete(id); clearTimeout(id); };
  const safeSetInterval = () => 0;
  const safeClearInterval = () => {};

  const fetchCalls = [];
  const mockFetch = opts.fetch || (async (url, init) => {
    fetchCalls.push({ url, init });
    return {
      ok: true,
      status: 200,
      async json() { return { ok: true }; },
      async text() { return JSON.stringify({ ok: true }); },
    };
  });

  const locationObj = {
    search: opts.search || '',
    pathname: '/coach/',
    hash: '',
    reload() {},
    origin: 'https://jackhand.github.io',
    href: 'https://jackhand.github.io/coach/' + (opts.search || ''),
    replace() {},
  };

  const ctx = {
    console,
    Math, Date, JSON, Object, Array, String, Number, Boolean, RegExp, Map, Set, WeakMap, WeakSet,
    Promise, Error, TypeError, RangeError, SyntaxError, parseInt, parseFloat, isNaN, isFinite,
    encodeURIComponent, decodeURIComponent, URL, URLSearchParams,
    crypto: { randomUUID: () => crypto.randomUUID() },
    setTimeout: safeSetTimeout,
    clearTimeout: safeClearTimeout,
    setInterval: safeSetInterval,
    clearInterval: safeClearInterval,
    requestAnimationFrame: fn => safeSetTimeout(fn, 0),
    cancelAnimationFrame: safeClearTimeout,
    localStorage: ls,
    sessionStorage: makeStorage(),
    document: doc,
    location: locationObj,
    history: { scrollRestoration: 'manual', pushState() {}, replaceState() {}, back() {} },
    navigator: { userAgent: 'NodeTest', vibrate() {} },
    innerWidth: 420,
    innerHeight: 900,
    scrollTo() {},
    getComputedStyle() { return { overflowY: 'visible', backgroundColor: 'rgba(0,0,0,0.6)' }; },
    MutationObserver: class { observe() {} disconnect() {} },
    AudioContext: null,
    webkitAudioContext: null,
    Notification: { permission: 'denied' },
    fetch: mockFetch,
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() { return true; },
  };
  ctx.window = ctx;
  ctx.self = ctx;
  ctx.globalThis = ctx;

  vm.createContext(ctx);

  const parseSrc = fs.readFileSync(path.join(PAGES_DIR, 'parse.js'), 'utf8');
  const exlistSrc = fs.readFileSync(path.join(PAGES_DIR, 'exlist.js'), 'utf8');
  let appSrc = fs.readFileSync(path.join(PAGES_DIR, 'app.js'), 'utf8');

  // Expose internal API in VM without touching production app.js or running startup sync()
  const bootLine = "if (!U || !K) showSettings(); else { load(true); flush(); }";
  if (!appSrc.includes(bootLine)) throw new Error('Harness boot anchor not found in app.js');
  appSrc = appSrc.replace(bootLine, '/* boot fetch disabled in unit test harness */');

  const hook = `
  window.__test = {
    get S() { return S; }, set S(v) { S = v; },
    get P() { return P; }, set P(v) { P = v; },
    get U() { return U; }, set U(v) { U = v; },
    get K() { return K; }, set K(v) { K = v; },
    get viewId() { return viewId; }, set viewId(v) { viewId = v; },
    get dayKey() { return dayKey; }, set dayKey(v) { dayKey = v; },
    get days() { return days; },
    get progOff() { return progOff; },
    applyState, setView, setSig: v => { sig = v; },
    cardsFor, rowsFor, lastSession, basisOf, suggest, suggestRaw, suggestRaw0, repRange, stepFor, weightSteps, snapW, brzyckiRepsAt,
    holdW, stallOf, isDeload, backNow, isMainLift, viewWeek,
    coachWarm, warmBudgetSec, warmBudgetFit, warmCapText, warmHTML, warmFor, warmupRestOf, nextTarget, WARMUP_REST, DEFAULT_WORK_REST, workingRestOf, warmSlots, warmRowsToday, warmRowsHTML, skipWarmSlot, addWarmSet, canAddWarm, getT, setT, logRow, syncTimer, editOn, WU_CAP_SOFT, WU_CAP_HARD,
    idOf, nameOf, dispName, renameCheck, renameExercise, exInfo, catalog, keysOf, sameEx,
    enqueue, flush, getQ, setQ, getRQ, setRQ, bodyFor,
    deleteSet, resumeWorkout, toggleEdit, exitEdit, editOn, canResume, wStatus,
    mrmFill, methodOf, plannedCount, dayVal, setDayVal, putSetting, getSetting, setTxt,
    warmNextSet: v => { warmNext = v; }, weekSets, closeMenu, openMenu, openProg, progMinOff, setsHTML, setDrops, get drops() { return drops; }, spanOf,
    APP_VERSION, openForm, openEdit, closeForm, finishSheetClose, formFailureType,
    setFormWb: v => { formWb = v; },
  };
  window.coachReady = true;`;

  if (!appSrc.includes('window.coachReady = true;')) {
    throw new Error('Harness ready anchor not found in app.js');
  }
  appSrc = appSrc.replace('window.coachReady = true;', hook);

  vm.runInContext(parseSrc, ctx, { filename: 'parse.js' });
  vm.runInContext(exlistSrc, ctx, { filename: 'exlist.js' });
  vm.runInContext(appSrc, ctx, { filename: 'app.js' });

  return {
    ctx,
    t: ctx.__test,
    doc,
    ls,
    fetchCalls,
    cleanup() {
      for (const id of timers) clearTimeout(id);
      timers.clear();
    },
  };
}

function makeState(overrides) {
  const program = [
    '## Block 1 (Week 1)',
    '### Monday: Upper A',
    '1. Barbell bench press: 3 x 8-10. Rest 2.5 min. Warm-ups: 135 x 8, 185 x 4, 225 x 2. Warm-ups: rest 90 seconds.',
    '2. Hammer curl: 3 x 12-15. Rest 90 sec.',
    '3. Incline dumbbell curl: 3 x 12-15. Rest 90 sec. Keep the settled weight.',
    '4. Machine chest press: 3 x 8-12. Rest 2 min.',
    '5. Machine chest fly (butterfly): 3 x 12-15. Rest 90 sec.',
    '6. Pull-up: 3 x 12-15. Rest 2 min.',
    '### Tuesday: Upper B',
    '1. Seated dumbbell overhead press: 3 x 8-12. Rest 2 min. Warm-ups: 35 x 8, 60 x 4.',
    '2. Cable lateral raise: 3 x 12-15. Rest 90 sec.',
    '3. Incline barbell press: 3 x 8-10. Rest 2.5 min.',
    '### Thursday: Arms & Back',
    '1. Hammer curl: 3 x 12-15. Rest 90 sec.',
  ].join('\n');

  const library = [
    '| Canonical name | Aliases | Muscles | Video | Rest muscle | Types | Setup | Cue | Equip |',
    '| --- | --- | --- | --- | --- | --- | --- | --- | --- |',
    '| Barbell bench press | flat bench | Chest, front delts, triceps | | chest | compound | | | barbell |',
    '| Hammer curl | db hammer curl | Biceps, forearms | | biceps | isolation | | | dumbbell |',
    '| Incline dumbbell curl | incline db curl | Biceps | | biceps | isolation | | | dumbbell |',
    '| Machine chest press | chest press machine | Chest, triceps | | chest | compound | | | machine |',
    '| Machine chest fly (butterfly) | pec deck, butterfly | Chest | | chest | isolation | | | machine |',
    '| Pull-up | pullups | Lats, biceps | | back | compound, bodyweight | | | bodyweight |',
    '| Seated dumbbell overhead press | db ohp | Front delts, triceps | | shoulders | compound | | | dumbbell |',
    '| Cable lateral raise | side raise | Side delts | | shoulders | isolation, single | | | cable |',
  ].join('\n');

  const base = {
    today: '2026-12-23',
    profile: 'jack',
    program,
    library,
    rows: [],
    sessions: [],
    settings: {
      profile: {
        home_gym: 'Lifetime',
        gyms: JSON.stringify([
          { id: 'home', name: 'Lifetime', steps: { dumbbell: 5, machine: 5, cable: 5, barbell: 5 } },
          { id: 'g2', name: 'Hotel gym', steps: { dumbbell: 10, machine: 15, cable: 10, barbell: 5 } },
        ]),
      },
    },
  };
  return Object.assign(base, overrides || {});
}

function makeRow(fields) {
  return Object.assign({
    date: '2026-12-16',
    exercise: 'Hammer curl',
    load: '40',
    reps: '10',
    failure_type: 'technical',
    rest_time: '',
    notes: '',
    set_id: 's_' + Math.random().toString(36).slice(2, 10),
    logged_at: new Date().toISOString(),
    drops: '',
    added_load: '',
    bodyweight: '',
    total_load: '',
    left_reps: '',
    right_reps: '',
    edited_at: '',
    workout: 'W2-monday',
    gym: 'Lifetime',
    sub: '',
  }, fields || {});
}

module.exports = { PAGES_DIR, createAppEnv, makeState, makeRow };
