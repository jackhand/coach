(function () {
'use strict';
try {
const P_ = window.CoachParse;
const $ = id => document.getElementById(id);
// Single source for the version label. Bump with the ?v= asset queries in index.html and the coach-shell cache name in sw.js.
const APP_VERSION = 194; // v194 (Jack, Dec 30, 2026): the first working set defaults to Not to failure; each later working set defaults to the previous working set of the same exercise in this workout. v193 (Jack, Dec 29, 2026): the warm-up rest note under the warm-up rows (and the rest text in the warm-up guide) is removed; rest timing is unchanged. Windows close on the tap: X, Cancel and the backdrop of the set sheet hide it before drafts, history and the redraw, and after any window closes from a tap, a second tap near the same spot within 400 ms is ignored so it cannot hit what was behind. v192 (Jack, Dec 28, 2026): deload and eased first-week-back planned warm-ups that are as heavy as (deload) or heavier than (first week back) the day's working weight become the short ramp, about 50% x 8 then about 70% x 3. v191 (Jack, Dec 28, 2026): Monday bench plan from Week 12 progresses +5 lb only when all three working sets reach the top of their ranges; v188 drop still applies below 5 reps. v190 (Jack, Dec 28, 2026): rest after the last warm-up matches the exercise's working-set rest, replacing the v187 fixed 2 minutes; exercise menu can add a warm-up set before any working set. Bump with every release, together with sw.js CACHE and every ?v= in sw.js and index.html. v188 (Jack, Dec 23, 2026): weight drop rule. Weight is dropped only when the best set last time fell below 5 reps, and then by one increment (not to a mid-range weight); 5 or more reps at the chosen weight stays at that weight and adds a rep, even below the rep range. v187 (Jack, Dec 22, 2026): warm-up timing from Jeff Nippard. 45 s stays between warm-up sets; after the last warm-up set (including a warm-up logged by hand right before the working sets, or Set 1 logged as a warm-up on a lift with no planned warm-ups) the rest before the first working set is 2:00; planned warm-ups are kept within an 8 minute warm-up budget; the warm-up group shows a small cue once the warm-up has run 5 minutes and a wrap-up cue at 8 minutes. v186 (Jack, Dec 22, 2026): rest between warm-up sets is 45 s (a program warm-up rest still wins); set estimates stay locked to the pre-workout estimate, so sets logged earlier today no longer rescale, cap or re-weight later sets; when the weight stays the same and last time was at or above the top of the range, the target is no longer capped at the top below last time's reps + 1. v185 (Jack, Dec 16, 2026): Save set closes the set sheet immediately on the tap, before the save and redraw; a second tap within about 400 ms is ignored, and Save counts once per open sheet. v184 (Jack, Dec 15, 2026): there is no original name. The Reset to original name menu item is removed; Rename stays, and renaming back to an earlier name is just another rename. v183: you can rename any exercise yourself from its menu (Rename). A rename is saved per profile under the exercise's hidden ID and merged over the built-in rename list; created exercises keep their key and ID and carry the new name and the earlier names. Past logged sets are not rewritten, and the old name still finds the exercise in search. v182: every exercise has a stable hidden ID; history, settings, swaps, adds, removals, order, plans and templates are matched by ID, with old names still resolving. Machine chest fly renamed Machine chest fly (butterfly), aliases pec deck, butterfly and butterfly machine. v181: the yellow week-notes box label reads "This week:" (the "(Week N)" part is removed). v180: rep estimates. Later sets lean on the same set position last time, scaled by today vs last time, and never exceed an earlier set today unless that set history supports it; step-up targets use Brzycki from set 1 at the old weight instead of the range bottom; entering a weight he has logged uses his reps there. v179: unavailable menu items and action buttons are hidden, not grayed out (workout menu, exercise menu, calendar, block hub). v178: workout menu gets Resume workout (reopen a finished workout; one finish record, no second recap) and Edit workout (add sets or exercises to a finished day without touching timer or status). v177: set sheet mic is an icon beside Notes and only adds spoken text to Notes; unsaved Notes text is kept when the sheet is closed without Save. v176: 35 real exercises added to the built-in catalog (published templates now use them instead of substitutes); published templates carry rest times from the per-type rule (compound 2.5 min, other 1.5 min). v175: four more published templates from RP free email templates (Hypertrophy 3 and 4 day, Women's Weight Training 3 and 5 day). v174: four published templates in Pick a template (Jeff Nippard and Dr. Mike Israetel programs read from their videos). v173: failure type picker lists True failure first, then Technical failure (UI sort only).
// v106: no pinch-to-zoom (Jack, Oct 22). iOS Safari ignores user-scalable=no, so block its gesture events and two-finger moves too.
['gesturestart', 'gesturechange', 'gestureend'].forEach(t => document.addEventListener(t, e => e.preventDefault(), { passive: false }));
document.addEventListener('touchmove', e => { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });
try { const av = document.getElementById('appver'); if (av) av.textContent = String(APP_VERSION); } catch (e) {}
const LS = localStorage;
const DAYS = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'];
const FT = ['true','technical','drop set','myo-reps','not to failure','warm-up']; // v173: UI sort by failure level (True, then Technical); values and labels unchanged
const FT_LABEL = {'technical':'Technical failure','true':'True failure','drop set':'Drop set','myo-reps':'Myo-reps','not to failure':'Not to failure','warm-up':'Warm-up'};
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = sec => { sec = Math.max(0, Math.floor(sec)); return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); };
const parseHold = v => { // '5:00' or '300' -> seconds; null if empty/invalid
  const t = String(v == null ? '' : v).trim(); if (!t) return null;
  if (/^\d+:\d{1,2}$/.test(t)) { const [m, sec] = t.split(':').map(Number); return m * 60 + sec; }
  const n = parseFloat(t); return /^\d*\.?\d+$/.test(t) && n >= 0 && isFinite(n) ? Math.round(n * 60) : null; // typed number = minutes (5 -> 5:00, 5.5 -> 5:30)
};
const fmtHold = v => { const sec = typeof v === 'number' ? v : parseHold(v); return sec == null ? '' : fmt(sec); };
const angs = load => { const p = String(load == null ? '' : load).replace(/°/g, '').split('/').map(x => x.trim()); return { L: p[0] || '', R: (p.length > 1 ? p[1] : p[0]) || '' }; };
const isStretch = ex => !!(ex && (ex.stretch || (ex.types || []).includes('stretch')));
const jget = (k, d) => { try { const v = JSON.parse(LS.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const jset = (k, v) => LS.setItem(k, JSON.stringify(v));
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
function toast(m, ms) { const t = $('toast'); t.innerHTML = '<span></span><button type="button" class="tx" aria-label="Close">&times;</button>'; t.firstChild.textContent = m; t.style.transform = ''; t.style.opacity = ''; t.style.display = 'block'; clearTimeout(t._h); t._h = setTimeout(hideToast, ms || 10000); }
function hideToast() { const t = $('toast'); clearTimeout(t._h); t.style.display = 'none'; t.style.transform = ''; t.style.opacity = ''; }
(function () { // swipe (any direction) or tap to dismiss
  const t = $('toast'); let x0 = null, y0 = null;
  t.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; try { t.setPointerCapture(e.pointerId); } catch (x) {} });
  t.addEventListener('pointermove', e => { if (x0 == null) return; const dx = e.clientX - x0, dy = Math.min(0, e.clientY - y0); t.style.transform = 'translate(calc(-50% + ' + dx + 'px),' + dy + 'px)'; t.style.opacity = String(Math.max(0.2, 1 - Math.hypot(dx, dy) / 160)); });
  const end = e => { if (x0 == null) return; const d = Math.hypot(e.clientX - x0, Math.min(0, e.clientY - y0)); x0 = null; if (d > 50 || d < 8) hideToast(); else { t.style.transform = ''; t.style.opacity = ''; } };
  t.addEventListener('pointerup', end); t.addEventListener('pointercancel', () => { x0 = null; t.style.transform = ''; t.style.opacity = ''; });
})();

// ---------- Back button: every open layer (settings, sheets, menus) owns one history entry ----------
const layers = []; let ignorePop = 0;
try { history.scrollRestoration = 'manual'; } catch (e) {} // closing a sheet (history.back) must not restore an old scroll position
function pushLayer(name, close) {
  if (layers.some(l => l.name === name)) return;
  // v168: if a closed window's history.back() is still pending, push after it lands; pushing now would be undone by that back() and the next close would leave the app
  const l = { name, close, pushed: false }; layers.push(l);
  const doPush = () => { if (!layers.includes(l) || l.pushed) return; l.pushed = true; history.pushState({ coach: l.name }, ''); };
  if (!ignorePop) return doPush();
  let t = 0; const go = () => { if (ignorePop && t++ < 40) return setTimeout(go, 25); doPush(); }; setTimeout(go, 25);
}
// v86: in-app replacement for prompt/confirm (no browser dialogs). askBox({title, body, ok, cancel, input, value, danger}) -> Promise: true/false, or the text/null with input.
function askBox(o) {
  return new Promise(res0 => { let tries = 0; const go = () => { if (ignorePop && tries++ < 20) return setTimeout(go, 30); askOpen(o, res0); }; go(); });
}
function askOpen(o, res) {
  {
    const w = $('askw'), inp = $('aski'); let done = false;
    $('askh').textContent = o.title || ''; $('askt').textContent = o.body || ''; $('askt').hidden = !o.body;
    inp.hidden = o.input == null && o.value == null; inp.value = o.value || ''; inp.placeholder = o.input || '';
    inp.rows = o.rows || 3; inp.style.height = ''; // v149: askBox({rows, grow}) sizes the text box; grow = it gets taller as Jack types (up to about half the screen)
    const grow = () => { if (!o.grow) return; inp.style.height = 'auto'; inp.style.height = Math.min(inp.scrollHeight + 2, Math.round(innerHeight * 0.5)) + 'px'; }; inp.oninput = () => { if (o.grow) grow(); $('aske').hidden = true; }; $('aske').hidden = true; // v183: o.check(value) returns an error text to show under the box (the window stays open) or ''
    $('asky').textContent = o.ok || 'OK'; $('askn').textContent = o.cancel || 'Cancel'; $('asky').classList.toggle('dng', !!o.danger);
    const fin = v => { if (done) return; done = true; w.classList.remove('open'); popLayer('ask'); res(v); };
    $('asky').onclick = () => { if (o.check && !inp.hidden) { const er = o.check(inp.value); if (er) { $('aske').textContent = er; $('aske').hidden = false; return; } } fin(inp.hidden ? true : inp.value); }; $('askn').onclick = $('askx').onclick = () => fin(inp.hidden ? false : null);
    w.onclick = o.outside ? (e => { if (e.target === w) fin(inp.hidden ? false : null); }) : null; // v148: tapping outside the window cancels (when asked)
    w.classList.add('open'); pushLayer('ask', () => { if (!done) { done = true; w.classList.remove('open'); res(inp.hidden ? false : null); } });
    if (!inp.hidden) setTimeout(() => { grow(); inp.focus({ preventScroll: true }); }, 50);
  }
}
function popLayer(name, later) { // closed from the UI: drop the matching history entry
  const i = layers.findIndex(l => l.name === name); if (i < 0) return;
  if (!later) armCloseGuard(); // v193; later = the window was already hidden and guarded on the tap
  const l = layers[i]; layers.splice(i, 1); if (l.pushed === false) return; // never reached history: nothing to go back over
  ignorePop++; history.back();
}
function swapLayer(from, name, close) { // menu -> history: reuse the entry so states don't pile up
  const i = layers.findIndex(l => l.name === from);
  if (i < 0) return pushLayer(name, close);
  if (layers[i].pushed === false) { layers[i].name = name; layers[i].close = close; return; }
  layers[i] = { name, close }; history.replaceState({ coach: name }, '');
}
const layerOpen = name => layers.some(l => l.name === name);
window.addEventListener('popstate', () => {
  if (ignorePop) { ignorePop--; return; }
  const l = layers.pop(); if (l) l.close();
});

// v193 (Jack, Dec 29, 2026): windows close on the tap, and a quick second tap must not hit what was behind the window.
// After a window closes from a tap, a new tap near that spot that starts within 400 ms of the closing tap is ignored.
// The check uses the taps' own event timestamps, so a slow phone that handles the second tap late still ignores it.
// Taps elsewhere, later taps, keyboard activation and Android back are not affected.
const CLOSE_GUARD_MS = 400, CLOSE_GUARD_PX = 110;
let lastTapWall = 0, lastTapX = 0, lastTapY = 0, closeTapStamp = -1e9, closeGuardX = 0, closeGuardY = 0;
let tapDownStamp = -1e9, tapIsNew = false;
document.addEventListener('pointerdown', e => {
  lastTapWall = Date.now(); lastTapX = e.clientX; lastTapY = e.clientY;
  tapDownStamp = e.timeStamp; tapIsNew = true;
  if (guardBlocksTap(tapDownStamp, e.clientX, e.clientY)) { e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation(); }
}, true);
function armCloseGuard() {
  if (Date.now() - lastTapWall > 1000) return; // not closed by a tap (Android back, code): nothing to guard
  closeTapStamp = tapDownStamp; closeGuardX = lastTapX; closeGuardY = lastTapY;
}
function guardBlocksTap(stamp, x, y) {
  const dt = stamp - closeTapStamp;
  if (!(dt >= 0 && dt <= CLOSE_GUARD_MS)) return false;
  const dx = x - closeGuardX, dy = y - closeGuardY;
  return dx * dx + dy * dy <= CLOSE_GUARD_PX * CLOSE_GUARD_PX;
}
function closeGuardHit(e) {
  if (!e.clientX && !e.clientY && !e.detail && e.type !== 'touchend') return false; // keyboard activation, not a tap
  if (e.type === 'touchend') { const t = e.changedTouches && e.changedTouches[0]; if (!t) return false; return tapIsNew && guardBlocksTap(tapDownStamp, t.clientX, t.clientY); }
  return tapIsNew && guardBlocksTap(tapDownStamp, e.clientX, e.clientY);
}
['click', 'dblclick', 'pointerup', 'mousedown', 'mouseup', 'touchend'].forEach(type => document.addEventListener(type, e => {
  if (closeGuardHit(e)) { e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation(); }
}, true));
function afterClosePaint(fn) { // run the slow part of a close after the closed window has been painted away
  requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(fn, 0)));
}

// ---------- Config (hash setup link: #u=...&k=...) ----------
if (location.hash.length > 1) {
  const h = new URLSearchParams(location.hash.slice(1));
  if (h.get('u')) LS.setItem('coach_u', h.get('u').trim());
  if (h.get('k')) LS.setItem('coach_k', h.get('k').trim());
  if (h.get('p')) LS.setItem('coach_p', h.get('p'));
  history.replaceState(null, '', location.pathname + location.search);
}
window.addEventListener('hashchange', () => { if (/[#&](u|k)=/.test(location.hash)) location.reload(); });
let U = LS.getItem('coach_u') || '', K = LS.getItem('coach_k') || '';
let P = LS.getItem('coach_p') || 'jack';
// v143 self-heal (Jack, Nov 10, 2026): v141 could file Jacky's backend reply under jack (offline copy and local profile list). Once per phone:
// drop any offline copy that belongs to another profile, reset the local jack and jacky entries (the backend name and birthday refill them),
// and go back to Jack's profile. Every load also falls back to jack when the active profile is not in the local list.
(function heal143() {
  try {
    ['jack', 'jacky'].forEach(id => { const c = jget('coach_cache_' + id, null); if (c && c.profile && c.profile !== id) LS.removeItem('coach_cache_' + id); });
    if (LS.getItem('coach_heal143')) return;
    let l = jget('coach_profiles', null); if (!Array.isArray(l)) l = [];
    const norm = t => String(t || '').toLowerCase().replace(/[^a-z]/g, ''), dup = new Set(['jack', 'jacky', 'jackie', 'john']);
    l = l.filter(x => x && x.id && x.id !== 'jack' && x.id !== 'jacky' && !dup.has(norm(x.name))); // device-only copies named Jack/Jacky/Jackie go too
    l.unshift({ id: 'jack', name: 'Jack', birthday: '1973-11-11' }, { id: 'jacky', name: 'Jacky', birthday: '' });
    jset('coach_profiles', l);
    if (P !== 'jack') { P = 'jack'; LS.setItem('coach_p', 'jack'); }
    LS.setItem('coach_heal143', '1');
  } catch (e) {}
})();
let S = null, days = {}, RAWDAYS = {}, dayKey = null, viewId = null, sig = '', formEx = null, firstRender = true;

let swReg = null;
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').then(r => { swReg = r; const go = w => w && w.postMessage({ type: 'skipWaiting' }); go(r.waiting); r.addEventListener('updatefound', () => { const w = r.installing; w && w.addEventListener('statechange', () => { if (w.state === 'installed') go(w); }); }); r.update().catch(() => {}); }).catch(() => {});
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && swReg) swReg.update().catch(() => {}); });
// v84: a PWA resumed from the background kept running old code after an update. Reload once the new version takes over, but only while no sheet or pop-up is open.
let swNew = false; const swHad = 'serviceWorker' in navigator && !!navigator.serviceWorker.controller;
const swReload = () => { if (swNew && document.visibilityState === 'visible' && !layers.length && !sessionStorage.getItem('coach_swr' + APP_VERSION)) { sessionStorage.setItem('coach_swr' + APP_VERSION, '1'); location.reload(); } };
if (swHad) navigator.serviceWorker.addEventListener('controllerchange', () => { swNew = true; swReload(); });
document.addEventListener('visibilitychange', swReload);

// ---------- Backend ----------
async function apiGet(p) {
  const r = await fetch(U + (U.includes('?') ? '&' : '?') + 'k=' + encodeURIComponent(K) + '&profile=' + encodeURIComponent(p || P) + '&t=' + Date.now(), { cache: 'no-store', redirect: 'follow' });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}
async function apiPost(body) {
  const r = await fetch(U, { method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ k: K }, body)) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}

// ---------- Offline queue ----------
// Items: {id, profile, action: 'log'|'undo'|'edit'|'finish'|'setting', ...}
// Test mode: everything goes to a local-only queue that is never sent; turning test mode off discards it.
const testOn = () => LS.getItem('coach_test') === '1';
const QK = () => testOn() ? 'coach_testq' : 'coach_queue';
const getQ = () => jget(QK(), []);
const setQ = q => { jset(QK(), q); badge(); };
const getRQ = () => jget('coach_queue', []);
const setRQ = q => { jset('coach_queue', q); badge(); };
function badge() { const n = getRQ().length, b = $('pending'); b.textContent = n + ' pending'; b.style.display = n ? 'inline-block' : 'none'; }
function enqueue(item) { if (item.action === 'log' && item.set && S) gymTag(item.set); if (item.action === 'edit' && item.fields && S) keepTag(item.set_id, item.fields); if (item.action === 'finish' && item.session && S) { const tc = tripView() && tripCfg(); const g = tc ? 'trip:' + tc.id + ' (' + tc.name + ')' : homeGym(); if (g) item.session.gym = g; } const t = testOn(), q = getQ(); q.push(Object.assign({ id: uid(), profile: P }, item, t ? { test: true } : {})); setQ(q); if (!t) flush(); }
// v79: every logged set carries its gym's display name in notes, e.g. '[gym Hotel gym | trip:hotel1 | did Dumbbell bench press]'
// or '[gym Lifetime | home]'. The deployed backend keeps notes, so no backend change is needed. The app strips the tag for display.
function gymTag(set) {
  const c = tripView() && tripCfg(), ex = exFor(set.exercise), sub = c && ex ? tripSwapOf(ex) : '';
  const name = c ? c.name : homeGym(); if (!name) return; if (getSetting('profile', 'gym_last') !== (c ? c.id : 'home')) putSetting('profile', 'gym_last', c ? c.id : 'home');
  set.gym = c ? 'trip:' + c.id + ' (' + c.name + ')' : name; set.sub = sub;
  set.notes = ((set.notes || '') + ' ' + gymTagTxt(name, c ? 'trip:' + c.id : 'home', sub)).trim();
}
const gymTagTxt = (name, id, sub) => '[gym ' + String(name).replace(/[\[\]|]/g, '') + ' | ' + id + (sub ? ' | did ' + String(sub).replace(/[\[\]|]/g, '') : '') + ']';
function keepTag(sid, f) { // an edit rewrites notes: put the set's gym tag back
  if (!Object.prototype.hasOwnProperty.call(f, 'notes')) return;
  const r = viewRows(true, true).find(x => x.set_id === sid);
  if (r && r._gtag && !GYM_RE.test(String(f.notes || '')) && !String(f.notes || '').includes(r._gtag)) f.notes = ((f.notes || '') + ' ' + r._gtag).trim();
}
const NEW_ACTIONS = ['edit', 'finish', 'setting', 'delete_day', 'session_edit'];
let flushing = false, warnedOld = false;
function bodyFor(it) {
  if (it.action === 'log') return { action: 'log', profile: it.profile, set: it.set };
  if (it.action === 'undo') return { action: 'undo', profile: it.profile, set_id: it.set_id };
  if (it.action === 'edit') return { action: 'edit', profile: it.profile, set_id: it.set_id, fields: it.fields };
  if (it.action === 'finish') return { action: 'finish', profile: it.profile, session: it.session };
  if (it.action === 'delete_day') return { action: 'delete_day', profile: it.profile, day: it.day, date: it.date };
  if (it.action === 'session_edit') return { action: 'session_edit', profile: it.profile, session_id: it.session_id, fields: it.fields }; // v178
  return { action: 'setting', profile: it.profile, scope: it.scope, key: it.key, value: it.value };
}
async function flush() {
  if (flushing || !U || !K) return;
  flushing = true; let changed = false;
  try {
    let skip = 0;
    while (true) {
      const q = getRQ(); if (q.length <= skip) break;
      const it = q[skip];
      if (it.test) { setRQ(getRQ().filter(x => x.id !== it.id)); continue; } // test data never reaches the backend
      let res;
      try { res = await apiPost(bodyFor(it)); }
      catch (e) { break; } // network: keep, retry later
      if (!res.ok && res.error === 'unauthorized') { showSettings('Key rejected by the backend. Check the key.'); break; }
      if (!res.ok && res.error === 'unknown action' && NEW_ACTIONS.includes(it.action)) {
        // Backend not redeployed yet: keep the item queued so it syncs after the update.
        if (!warnedOld) { warnedOld = true; toast('Saved on this phone. The backend needs its update before edits sync.', 4000); }
        skip++; continue;
      }
      if (!res.ok && !((it.action === 'edit' || it.action === 'session_edit') && res.error === 'not found')) toast('Dropped a queued item: ' + res.error);
      setRQ(getRQ().filter(x => x.id !== it.id)); changed = true;
      if (res.ok && !it.test) recentPut(it, res.row);
      if (res.ok && S && it.profile === P && it.action === 'setting') { const ss = S.settings = S.settings || {}; if (it.value === '' || it.value == null) { if (ss[it.scope]) delete ss[it.scope][it.key]; } else (ss[it.scope] = ss[it.scope] || {})[it.key] = it.value; }
      if (res.ok && res.row && S && it.profile === P && (it.action === 'log' || it.action === 'edit')) { S.rows = S.rows.filter(r => r.set_id !== res.row.set_id).concat([res.row]); }
    }
  } finally { flushing = false; }
  if (changed) load();
}
setInterval(flush, 15000);
window.addEventListener('online', flush);

// ---------- Rows view (server rows + pending) ----------
const tsOf = r => Date.parse(r.logged_at) || 0;
// Warm-up sets (failure type 'warm-up') are logged but left out of suggestions, settled weight, e1RM, trends and weekly sets. viewRows(true) includes them.
const isWarm = r => !!r && r.failure_type === 'warm-up';
// v158: a set logged from the warm-up block is tagged [wb:<row id>] in notes so two rows of the same exercise stay distinct, and so a block set cannot feed suggestions even if its failure type is changed.
const WB_RE = /\s*\[wb:([^\]]+)\]/g;
const wbOf = r => { const m = String((r && r.notes) || '').match(/\[wb:([^\]]+)\]/); return m ? m[1] : ''; };
const wbStrip = s => String(s || '').replace(/\s*\[wb:[^\]]+\]/g, '').trim();
// v106: a synced item stays in coach_recent for 3 min, so an older server read that lands after the sync cannot hide a just-saved set
// (the check mark and reps used to vanish until the next refresh). Server rows win once they include the change.
const RECENT_MS = 180000;
function recentPut(it, row) {
  if (!['log', 'edit', 'undo'].includes(it.action)) return;
  const l = jget('coach_recent', []).filter(x => Date.now() - x.t < RECENT_MS);
  l.push(it.action === 'log' && row ? Object.assign({}, it, { set: Object.assign({}, it.set, row) }, { t: Date.now() }) : Object.assign({}, it, { t: Date.now() }));
  jset('coach_recent', l);
}
function viewRows(all, incTrip) {
  if (!S) return [];
  const rq = testOn() ? [] : jget('coach_recent', []).filter(x => Date.now() - x.t < RECENT_MS && x.profile === P);
  const q = rq.concat((testOn() ? getRQ().concat(getQ()) : getQ()).filter(x => x.profile === P));
  const undone = new Set(q.filter(x => x.action === 'undo').map(x => x.set_id));
  const have = new Set(S.rows.map(r => r.set_id));
  const pend = q.filter(x => x.action === 'log' && !have.has(x.set.set_id)).map(x => Object.assign({}, x.set, { date: x.date, rest_time: x.set.rest_time || '', logged_at: x.set.logged_at || new Date(x.set.client_ts).toISOString(), pending: !x.t }));
  const edits = {}, synced = {};
  q.filter(x => x.action === 'edit').forEach(x => { edits[x.set_id] = Object.assign(edits[x.set_id] || {}, x.fields); if (!x.t) synced[x.set_id] = false; else if (synced[x.set_id] == null) synced[x.set_id] = true; });
  return S.rows.concat(pend).filter(r => !undone.has(r.set_id))
    .map(r => edits[r.set_id] ? Object.assign({}, r, edits[r.set_id], { pending: r.pending || !synced[r.set_id] }) : r).map(gymParse)
    .sort((a, b) => tsOf(a) - tsOf(b)).filter(r => (all || (!isWarm(r) && !wbOf(r))) && (!isTrip(r) || incTrip || r.workout === viewId));
}
function keysOf(ex) { const s = new Set(ex.match_keys.concat([P_.norm(ex.canonical), P_.norm(ex.name)])), id = idOf(ex.canonical), has = s.has.bind(s); s.has = n => !!n && (!!customExact(n) || !has(P_.norm(n)) ? idOf(n) === id : true); return s; } // (a name that is his own exercise's exact name, or unknown to the old keys, is matched by ID } // v182: a row matches by its exercise ID too
function exFor(name) { const n = P_.norm(name); for (const ex of cardsFor()) if (keysOf(ex).has(n)) return ex; for (const ex of (days[dayKey] ? days[dayKey].exercises : [])) if (keysOf(ex).has(n)) return ex; for (const d of Object.values(days)) for (const ex of d.exercises) if (keysOf(ex).has(n)) return ex; return null; }
let todayCut = null; // v106: trend() sets this so the estimate for set i only sees the sets logged before it
function rowsFor(ex, today) {
  if (today && todayCut != null) { const c = todayCut; todayCut = null; try { return rowsFor(ex, true).slice(0, c); } finally { todayCut = c; } }
  const keys = keysOf(ex);
  if (today) return viewRows().filter(r => keys.has(P_.norm(r.exercise)) && widOf(r) === viewId);
  // v113: free weights and bodyweight moves keep one history across every gym; machines and cables stay per gym.
  const port = portableEx(ex), gid = curGymId();
  return viewRows(false, true).filter(r => keys.has(P_.norm(r.exercise)) && wIndex(widOf(r)) < wIndex(viewId) && (port || tripGymOf(r) === gid));
}
const loadOf = r => r.total_load || r.load;
function warmRowsToday(ex) { const keys = keysOf(ex); return viewRows(true).filter(r => isWarm(r) && keys.has(P_.norm(r.exercise)) && widOf(r) === viewId); }
function sideE(r) { const s = sideReps(r); if (s.L == null || s.R == null || s.L === s.R) return ''; const a = P_.e1rm(loadOf(r), s.L), b = P_.e1rm(loadOf(r), s.R); return a && b ? 'e1RM L ' + a.ep + ' / R ' + b.ep + ' Epley' : ''; }
function setTxt(r) {
  const ex = r && r.exercise ? exFor(r.exercise) : null;
  if (isStretch(ex)) {
    const a = String(r.load || '-').replace(/°$/, ''), g = angs(r.load);
    if (r.left_reps || r.right_reps) return (g.L || '-') + '° ' + (fmtHold(r.left_reps) || '-') + ' L / ' + (g.R || '-') + '° ' + (fmtHold(r.right_reps) || '-') + ' R';
    return a + '° x ' + (fmtHold(r.reps) || r.reps || '-');
  }
  if (r.left_reps || r.right_reps) return (r.load || '-') + ' x L' + (r.left_reps || '?') + ' / R' + (r.right_reps || '?');
  return (r.load || '-') + ' x ' + r.reps;
}
// v144 (Jack, Nov 11, 2026): the one 'Last time (...)' line is replaced by each set row's own numbers from last time (prevHTML).
// The line under Setup is left only for a first session (baseline) and for a skipped lighter session (it names the session the numbers come from).
function lastTime(ex) {
  const ls = lastSession(ex); if (!ls) return 'First time on this exercise. Today sets your baseline.';
  return ls.skipped ? 'Last time is ' + wLabel(ls.date, true) + ' (' + ls.rows[0].date + '). ' + skipTxt(ls.skipped) : '';
}
function prevHTML(ls, i) {
  const r = ls && ls.rows[i]; if (!r) return '';
  return '<div class="s2 prev">Last time: ' + esc(setTxt(r) + (+r.drops ? ' +' + r.drops + 'D' : '') + (miniOf(r) ? ' +' + miniOf(r) + 'M' : '')) + '</div>';
}
// ---------- Warm-up ramp + plate calculator (barbell and dumbbell only, never logged) ----------
const PLATES = [45, 35, 25, 10, 5, 2.5], BAR = 45;
// ONE equipment type for every equipment-specific feature (see CoachEquipType in exlist.js).
// Explicit equip field (library / built-in list) first, then the built-in catalog entry, name fallback last.
function equipType(ex) {
  if (!ex) return 'other';
  const nm = ex.canonical || ex.name || '', c = ex.equip ? null : catFind(nm);
  return window.CoachEquipType({ name: nm, equip: ex.equip || (c && c.equip) || '', bodyweight: ex.bodyweight });
}
const PLATE_T = { barbell: 1, hexbar: 1, ez: 1, smith: 1 }, BAR_DEF = { barbell: 45, hexbar: 45, ez: 45, smith: 45 }; // v85: Smith gets plate math too; set its real bar weight per exercise
const BAR_NAME = { barbell: 'bar', hexbar: 'hex bar', ez: 'EZ bar', smith: 'Smith bar' };
// v152 (Jack, Nov 20): plate-loaded machines ('machine_plate': Machine chest press, Machine incline press, Hammer Strength, hack squat, leg press) get plate math on plates on both sides.
// The weight counts ONLY the plates: no frame, lever or sled is ever added (per side = logged total / 2), there is no sled setting, and nothing is parsed from the setup text. Bars keep their own weight, counted separately from the plates.
// Progression steps are unchanged (stepFor keeps its own table).
const isPM = ex => !!ex && equipType(ex) === 'machine_plate';
const plateT = ex => !!ex && !isStretch(ex) && (!!PLATE_T[equipType(ex)] || isPM(ex) || barSaved(ex) > 0); // a saved or seeded bar weight turns on plate math (e.g. Smith shrug 10 lb)
// Bar weight: per-exercise equipment setup can say e.g. "55 lb bar" or "bar weight 55"; else the type default.
// Rule (Jack, Oct 20, 2026; v85): every bar exercise has its own bar weight, edited only in the plate builder (not on the card). Default 45; once changed it is saved per exercise
// in settings (scope = exercise, key 'bar') so it syncs. Hex bar shrug uses Jack's open hex bar, 55 lb, until a saved value says otherwise.
const BAR_SEED = { 'hex bar shrug': 55, 'smith machine shrug': 10 }; // Smith bar per Jack (Oct 20, 2026)
function barSaved(ex) { if (!ex) return NaN; const v = parseFloat(getSetting(ex.canonical, 'bar')); return v > 0 && v < 200 ? v : (BAR_SEED[String(ex.canonical || '').toLowerCase()] || NaN); }
function barWeight(ex) {
  if (isPM(ex)) return 0; // v152: plate machines count only the plates, never a sled, frame or lever
  const bs = barSaved(ex); if (bs > 0) return bs;
  const t = equipType(ex), s = String((ex && setupFor(ex)) || '');
  const m = s.match(/\b(\d+(?:\.\d+)?)\s*(?:lb|lbs)\s*(?:hex |trap |ez |smith )?bar\b/i) || s.match(/\bbar\s*(?:weight|wt)\s*[:=]?\s*(\d+(?:\.\d+)?)/i);
  const v = m ? parseFloat(m[1]) : NaN; return v > 0 && v < 200 ? v : (BAR_DEF[t] || BAR);
}
// v86 (Jack, Oct 21): one shared formatter groups repeated plates: [45,45,5] -> '45x2 + 5'. Every plate text goes through platesFor/platesShort.
function plateGroup(list) { const g = []; list.forEach(p => { const l = g[g.length - 1]; if (l && l.p === p) l.n++; else g.push({ p, n: 1 }); }); return g.map(x => x.p + (x.n > 1 ? 'x' + x.n : '')).join(' + '); }
function platesFor(w, bar) { bar = bar == null ? BAR : bar; let side = (w - bar) / 2; if (!(side > 0)) return w > 0 && w <= bar ? 'Empty bar' : ''; const out = []; for (const p of PLATES) while (side >= p - 1e-9) { out.push(p); side -= p; } return plateGroup(out) + ' per side' + (side > 0.01 ? ' (+' + (Math.round(side * 2 * 10) / 10) + ' lb left over)' : ''); }
const platesShort = (w, bar) => { const p = platesFor(+w, bar); return p ? p.replace(' per side', ' /side') : ''; };
// v139 (Jack, Nov 10): the plates line names the assumed bar. v140 (Jack, Nov 10): plates first, then the bar, and always just 'bar' (never 'hex bar'): '45x2 /side + 55 lb bar'.
// v140 (Jack approved the kg-bar mockup, Nov 10): the bar can be entered in kg; it is stored and used in lb, so totals, plates and logged loads stay in pounds.
const KG_LB = 2.2046226218;
const fmt1 = v => { const r = Math.round((+v) * 10) / 10; return Math.abs(r - Math.round(r)) < 0.05 ? String(Math.round(r)) : String(r); };
const fmtLb = fmt1, fmtKg = fmt1;
function gymScopeId() { try { const g = gymById(gymPick()); return (g && g.id) || 'home'; } catch (e) { return 'home'; } }
function barUnit(ex) { // remembered per exercise at the current gym, else per bar type at that gym; default lb
  if (!ex) return 'lb'; const gid = gymScopeId(), u = getSetting(ex.canonical, 'barunit:' + gid); if (u === 'kg' || u === 'lb') return u;
  const u2 = getSetting('barunit', equipType(ex) + ':' + gid); return u2 === 'kg' || u2 === 'lb' ? u2 : 'lb';
}
function setBarUnit(ex, unit) { if (!ex || (unit !== 'kg' && unit !== 'lb')) return; const gid = gymScopeId(); putSetting(ex.canonical, 'barunit:' + gid, unit); putSetting('barunit', equipType(ex) + ':' + gid, unit); }
const barTxt = ex => { const b = barWeight(ex); return barUnit(ex) === 'kg' ? fmtKg(b / KG_LB) + ' kg (' + fmtLb(b) + ' lb) bar' : fmtLb(b) + ' lb bar'; };
const plateLine = (ex, w) => { if (!(plateT(ex) && +w > 0)) return ''; const p = platesShort(w, barWeight(ex)), bn = barTxt(ex); if (isPM(ex)) return p; /* v152: plate machines show plates only */ return !p ? '' : p === 'Empty bar' ? bn + ' (empty)' : p + ' + ' + bn; };
// Warm-up kind: 'plate' (bar types), 'dumbbell', or '' (no ramp).
const eqKind = ex => plateT(ex) && !isPM(ex) ? 'plate' : equipType(ex) === 'dumbbell' ? 'dumbbell' : '';
function warmFor(ex, list) {
  if (isStretch(ex) || ex.bodyweight || coachWarm(ex).length) return null;
  const k = eqKind(ex); if (!k) return null;
  const firstFree = list.find(x => !isStretch(x) && !x.bodyweight && eqKind(x));
  if (k !== 'plate' && firstFree !== ex) return null;
  const sg = suggest(ex, 0), ks = keysOf(ex); let w = num(sg && sg.load) || settled(rowsFor(ex, false)) || settled(viewRows().filter(r => ks.has(P_.norm(r.exercise)) && widOf(r) !== viewId)) || settled(rowsFor(ex, true)); if (!w) return null;
  const r5 = v => Math.round(v / 5) * 5, steps = [];
  if (k === 'dumbbell') { [[0.5, 8], [0.75, 4]].forEach(([p, n]) => { const x = r5(w * p); if (x > 0 && x < w && !steps.some(s => s.w === x)) steps.push({ w: x, n }); }); }
  else {
    const bar = barWeight(ex); if (bar < w) steps.push({ w: bar, n: 10 });
    [[0.5, 5], [0.7, 3], [0.85, 1]].forEach(([p, n]) => { const x = r5(w * p); if (x > bar && x < w && !steps.some(s => s.w === x)) steps.push({ w: x, n }); });
  }
  return { k, w, steps, bar: k === 'plate' ? barWeight(ex) : 0, bn: BAR_NAME[equipType(ex)] || 'bar' };
}
function warmHTML(ex, i, list) {
  const wu = warmFor(ex, list); if (!wu) return '';
  const pl = wu.k === 'plate', unit = wu.k === 'dumbbell' ? ' lb each' : ' lb';
  const row = (w, n, work) => '<li><button type="button" class="wuw"' + (pl ? ' data-pl="' + w + '"' : '') + '>' + w + unit + '</button> x ' + n + (work ? ' <span class="s2">working weight</span>' : '') + (pl ? '<div class="s2 wup" hidden>' + esc(platesFor(w, wu.bar)) + '</div>' : '') + '</li>';
  return '<details class="wu"><summary>Warm-up (not logged)</summary><ul>' + wu.steps.map(s => row(s.w, s.n)).join('') + row(wu.w, 'sets', true) + '</ul>' +
    (pl ? '<div class="s2">Tap a weight to see plates (' + wu.bar + ' lb bar).</div>' : '') + '</details>'; // v193: no rest-time description on screen
}
// Coach warm-ups ('Warm-ups: bar x 10, 135 x 5' in the program): listed before the working sets, logged with failure type 'warm-up'.
// v135 (Jack, Nov 9): percentage ramps ('Warm-ups: 50% x 8, 70% x 5, 80% x 3, 88% x 1-2, 95% x 1 of the top set') follow today's top-set target, snapped to real plate loads.
function pctWarm(ex, txt) { // v157: txt = a ramp to use instead of the program's (the first-exercise warm-up)
  const m = txt ? [null, txt] : String(ex.details || '').match(/\bwarm-?ups?\s*:\s*([^.;]*%[^.;]*)/i); if (!m) return null;
  const it = [...m[1].matchAll(/(\d+(?:\.\d+)?)\s*%\s*x\s*(\d+)(?:\s*-\s*(\d+))?(?:\s*\(([^)]*)\))?/gi)]; // v136: '(cue)' after a step = that ramp set's note if (!it.length) return null;
  let top = 0; try { const sg = suggest(ex, 0); top = num(sg && sg.load); } catch (e) {}
  if (!top) { const pl = ex.note && ex.note.plan && ex.note.plan[1]; top = (pl && +pl.load) || 0; }
  if (!(top > 0)) return null;
  const bar = plateT(ex) ? barWeight(ex) : 0, out = [], dl = dlNow();
  // v148 (Jack, Nov 16): a deload ramp is 2 short sets, the first step and one about 70% step for 3, with no heavy 88% or 95% steps.
  let use = it; if (dl) { use = it.filter(x => +x[1] <= 80); if (use.length > 2) use = [use[0], use[use.length - 1]]; }
  use.forEach((x, j) => {
    const raw = top * x[1] / 100; let w = Math.round(raw / 5) * 5; try { w = snapW(ex, w, 0, true) || w; } catch (e) {} if (bar) w = Math.max(bar, w);
    if (bar) { const np = v => { let side = (v - bar) / 2, c = 0; for (const q of PLATES) while (side >= q - 1e-9) { side -= q; c++; } return side > 0.01 ? 99 : c; }; // fewest plates within 5 lb of the target (e.g. 135, 185, 225)
      w = [w - 5, w, w + 5].filter(v => v >= bar && v < top).sort((a, b) => np(a) - np(b) || Math.abs(a - raw) - Math.abs(b - raw))[0] || w; }
    if (!(w > 0) || w >= top || out.some(o => o.w === w)) return;
    let lo = +x[2], hi = x[3] ? +x[3] : lo; if (dl && j > 0) { lo = Math.min(lo, 3); hi = Math.min(hi, 3); } out.push({ w, n: hi, nTxt: hi > lo ? lo + '-' + hi : String(lo), pct: +x[1], cue: x[4] ? x[4].trim().replace(/^./, c => c.toUpperCase()) + '.' : '' });
  });
  return out.length ? out : null;
}
// v187 (Jack, Dec 22, 2026): planned warm-ups stay within an 8 minute budget: about 35 s per warm-up set,
// 45 s between warm-up sets, and (v190) the exercise's working-set rest before the first working set.
// A longer ramp keeps its first and last steps and drops middle steps. Warm-ups Jack adds himself are never trimmed.
const WU_SET_SEC = 35, WU_GAP_SEC = 45, DEFAULT_WORK_REST = 120, WU_CAP_SOFT = 5 * 60, WU_CAP_HARD = 8 * 60;
function workingRestOf(ex) { return Math.max(MIN_REST, (ex && ex.note && ex.note.rest_target_sec) || DEFAULT_WORK_REST); }
function warmBudgetSec(n, gap, finalRest) { return n <= 0 ? 0 : n * WU_SET_SEC + (n - 1) * (gap == null ? WU_GAP_SEC : gap) + (finalRest == null ? DEFAULT_WORK_REST : finalRest); }
function warmBudgetFit(list, gap, finalRest) {
  if (!list || list.length < 3) return list;
  const out = list.slice();
  while (out.length > 2 && warmBudgetSec(out.length, gap, finalRest) > WU_CAP_HARD) out.splice(Math.floor(out.length / 2), 1);
  return out;
}
function coachWarm(ex) {
  if (!ex || isStretch(ex)) return [];
  const base = baseCoachWarm(ex), add = addedWarmData(ex).a;
  return add.length ? base.concat(add.map(x => ({ w: x[0], n: x[1], added: true }))) : base;
}
// v190: manual warm-ups are saved for this profile, exercise and workout only, in the same synced settings as Add set.
function addedWarmData(ex) {
  try {
    const d = viewId ? JSON.parse(dayVal(ex, 'wadd') || 'null') : null;
    if (d && Array.isArray(d.a)) return { a: d.a, p: Array.isArray(d.p) ? d.p : [] };
  } catch (e) {}
  return { a: [], p: [] };
}
function canAddWarm(ex) { return !!ex && !!viewId && !isStretch(ex) && rowsFor(ex, true).length === 0 && plannedCount(ex) > 0; }
function addWarmSet(ex) {
  if (!canAddWarm(ex)) return false;
  const ws = warmSlots(ex), sk = warmSkipped(ex), d = addedWarmData(ex);
  let w = '';
  if (ex.bodyweight) w = 0;
  else {
    const prev = [];
    ws.plan.forEach((x, k) => { if (ws.bySlot[k]) prev.push(ws.bySlot[k].load); else if (!sk.has(k) && ws.used[k] == null) prev.push(x.w); });
    ws.extra.forEach(r => { if (!wbOf(r)) prev.push(r.load); });
    const good = prev.filter(v => num(v) != null && num(v) > 0);
    if (good.length) w = num(good[good.length - 1]);
    else {
      let top = 0; try { const sg = suggest(ex, 0); top = num(sg && sg.load) || 0; } catch (e) {}
      if (!top) top = settled(rowsFor(ex, false)) || 0;
      if (top > 0) {
        w = Math.round(top / 10) * 5;
        try { w = snapW(ex, w > 0 ? w : top / 2, 0, true) || w; } catch (e) {}
        const bar = plateT(ex) && !isPM(ex) ? barWeight(ex) : 0;
        if (bar && top > bar) w = Math.max(bar, w);
      }
    }
  }
  const had = ws.plan.length > 0 || ws.done.some(r => !wbOf(r));
  d.a.push([w, had ? 5 : 8]);
  ws.extra.forEach(r => { if (!d.p.includes(r.set_id)) d.p.push(r.set_id); });
  const txt = JSON.stringify(d);
  if (txt.length > setMax()) { toast('Not saved: too many added warm-up sets for this exercise.', 7000); return false; }
  setDayVal(ex, 'wadd', txt);
  return true;
}
function baseCoachWarm(ex) { if (!ex || isStretch(ex)) return []; let gap = null; try { gap = warmupRestOf(ex); } catch (e) {} const end = workingRestOf(ex); const pw = pctWarm(ex); if (pw) return warmBudgetFit(pw, gap, end); const b = ex.note && ex.note.warmups; if (!b || !b.length) return firstWarm(ex); const bar = barWeight(ex); return warmBudgetFit(lightRamp(ex, b.map(x => ({ w: x.w === 'bar' ? bar : x.w, n: x.n }))), gap, end); }
// v192 (Jack, Dec 28, 2026): on a deload week, or the eased first week back, a planned warm-up must not be as heavy as (deload)
// or heavier than (first week back) that day's working weight. When a planned warm-up is, the planned ramp becomes the short deload ramp:
// about 50% x 8, then about 70% x 3 of today's working weight, snapped to real weights (ties go lighter). Normal weeks are never changed,
// so a planned warm-up may equal the working weight there (Monday bench 225 x 1 before a 225 top set). Warm-ups Jack adds himself are kept.
function lightRamp(ex, list) {
  try {
    const dl = dlNow(), back = !dl && backNow();
    if ((!dl && !back) || !list || !list.length) return list;
    const sg = suggest(ex, 0), work = num(sg && sg.load);
    if (!(work > 0) || sg.est) return list; // a first-time default estimate is not a real working weight
    const heavy = list.some(x => +x.w > 0 && (dl ? +x.w >= work : +x.w > work));
    if (!heavy) return list;
    const bar = plateT(ex) && !isPM(ex) ? barWeight(ex) : 0, out = [];
    [[0.5, 8], [0.7, 3]].forEach(([p, n]) => { let w = Math.round(work * p / 5) * 5; try { w = snapW(ex, work * p, 0, true) || w; } catch (e) {} if (bar) w = Math.max(bar, w); if (w > 0 && w < work && !out.some(o => o.w === w)) out.push({ w, n }); });
    return out.length ? out : list;
  } catch (e) { return list; }
}
// v157 (Jack, Dec 1, 2026): the first exercise of every workout gets at least one planned warm-up row. When the program gives it none, plan one set at about 50% of today's working weight for 10.
// Heavy compound lifts keep their longer program ramp (bench: 135 x 8, 225 x 1 from Week 12). Bodyweight and stretch cards are skipped when finding the first exercise.
const FIRST_WARM = '50% x 10';
function isFirstEx(ex) { let l = []; try { l = cardsFor(); } catch (e) { return false; } const f = l.find(x => !isStretch(x) && !x.bodyweight); return !!f && f.canonical === ex.canonical; }
function firstWarm(ex) { if (ex.bodyweight || !isFirstEx(ex)) return []; let pw = null; try { pw = pctWarm(ex, FIRST_WARM); } catch (e) {} return pw ? pw.slice(0, 1) : []; }
// v135 (Jack, Nov 9): 'Primer: a, b, c' in the program = short priming drills before the ramp (upper back, bench setup, legs, chest). Warm-up only: tap to check off, never logged or counted.
// v149 (Jack, Nov 20, 2026): planned warm-up reps for any lift. A planned slot uses its own reps; else the suggested ramp step (first free-weight lift of the day); else 8, 5, 3, 2 for the 1st to 4th warm-up.
function warmRepPlan(ex, j) {
  const cw = coachWarm(ex); if (cw[j]) return +cw[j].n || 0;
  let st = null; try { st = warmFor(ex, cardsFor()); } catch (e) {}
  if (st && st.steps[j]) return +st.steps[j].n || 0;
  return [8, 5, 3, 2][Math.min(j, 3)];
}
const PRIMER_RE = /^primer\s*:/i;
function primerOf(ex) { const c = ((ex && ex.note && ex.note.extra) || []).find(x => PRIMER_RE.test(x)); if (!c) return []; return c.replace(PRIMER_RE, '').split(/,\s*(?![^()]*\))/).map(x => x.trim()).filter(Boolean).map(x => x[0].toUpperCase() + x.slice(1)); }
const primeKey = ex => 'coach_prime_' + P + '_' + ((S && S.today) || '') + '_' + P_.norm(ex.canonical);
const primeDone = ex => jget(primeKey(ex), []);
// v137: a primer item named like a library exercise ('45-degree back extensions: 1-2 x 10-12') gets that exercise's demo video.
function primerVideo(t) { const nm = String(t).split(':')[0].trim(); if (!nm || nm === t) return ''; try { const c = catFind(nm) || catFind(nm.replace(/s$/i, '')) || catFind(nm.replace(/es$/i, '')); return (c && c.video) || ''; } catch (e) { return ''; } }
// v160: if a primer is already a row in this workout's warm-up block, do not also show it on the lift card.
function primerName(t) { return String(t || '').split(':')[0].trim(); }
function primerCanon(t) {
  const nm = primerName(t); if (!nm) return '';
  try { const c = catFind(nm) || catFind(nm.replace(/s$/i, '')) || catFind(nm.replace(/es$/i, '')); return P_.norm((c && c.name) || nm); } catch (e) { return P_.norm(nm); }
}
function primerInBlock(t) { if (!wblockOn()) return false; const k = primerCanon(t); return !!k && wblockRows().some(r => P_.norm(r.name) === k || primerCanon(r.name) === k); }
// All warm-ups for the exercise sit in one gold 'Warm-up' group above the numbered working sets.
// v148 (Jack, Nov 16): warm-up slots. A planned warm-up logged as a working set marks its slot as used ('Logged as working set N'),
// and the rest of the ramp stays visible after a working set exists. Each slot keeps its own draft, so an edited weight survives Cancel.
const wuseKey = ex => 'coach_wuse_' + P + '_' + viewId + '_' + P_.norm(ex.canonical);
const wDraftKey = (ex, k) => viewId + '|' + ex.canonical + '|w' + k;
function warmSlots(ex) {
  const plan = coachWarm(ex), done = warmRowsToday(ex), work = rowsFor(ex, true), ids = new Set(work.map(r => r.set_id)), used = {};
  Object.entries(jget(wuseKey(ex), {})).forEach(([k, sid]) => { if (ids.has(sid) && +k < plan.length) used[+k] = sid; });
  const free = plan.map((_, k) => k).filter(k => used[k] == null), bySlot = {};
  const skippedWarm = warmSkipped(ex);
  if (plan.some(w => w.added) || skippedWarm.size) {
    // Earlier hand-logged extra warm-ups stay extra; skipped slots do not swallow a later logged warm-up.
    const prior = new Set(addedWarmData(ex).p), sk = skippedWarm, extra = [];
    const open = free.filter(k => !sk.has(k));
    let j = 0;
    done.forEach(r => {
      if (prior.has(r.set_id)) { extra.push(r); return; }
      if (j < open.length) bySlot[open[j++]] = r; else extra.push(r);
    });
    return { plan, done, used, bySlot, left: free.filter(k => !bySlot[k]), extra, work };
  }
  done.forEach((r, j) => { if (j < free.length) bySlot[free[j]] = r; });
  return { plan, done, used, bySlot, left: free.filter(k => !bySlot[k]), extra: done.slice(free.length), work };
}
const delBtn = r => '<button type="button" class="sdel" data-del="' + esc(r.set_id) + '" aria-label="Delete this set">&times;</button>';
const delPlanBtn = (ex, kind, i) => '<button type="button" class="sdel" data-del-plan="' + esc(ex.canonical) + '" data-del-kind="' + kind + '" data-del-i="' + i + '" aria-label="Remove this set from today">&times;</button>';
function warmSkipped(ex) { return new Set(String(dayVal(ex, 'wskip') || '').split(',').map(s => s.trim()).filter(Boolean).map(Number)); }
function skipWarmSlot(ex, k) { const s = warmSkipped(ex); s.add(+k); setDayVal(ex, 'wskip', [...s].sort((a, b) => a - b).join(',')); }
// All warm-ups for the exercise sit in one gold 'Warm-up' group above the numbered working sets.
function warmRowsHTML(ex, worked) {
  const ws = warmSlots(ex), plan = ws.plan, name = esc(ex.canonical), prm = primerOf(ex), pd = primeDone(ex);
  const pl = w => plateLine(ex, w) ? '<div class="s2 plt">' + esc(plateLine(ex, w)) + '</div>' : '';
  let h = worked ? '' : prm.map((t, k) => {
    if (primerInBlock(t)) return '';
    const on = pd.includes(k); return '<li class="plan wrm prm' + (on ? ' logged' : '') + '"><div class="srow"><span class="sn">P</span><span class="ptx">' + esc(t) + (primerVideo(t) ? ' <a class="pvid" href="' + esc(primerVideo(t)) + '" target="_blank" rel="noopener noreferrer" aria-label="Demo video">' + ICO_V + '<span>Demo</span></a>' : '') + '</span><button class="lg' + (on ? ' on' : '') + '" data-prm="' + k + '" data-ex="' + name + '" aria-label="' + (on ? 'Primer done: ' : 'Mark primer done: ') + esc(t) + '">' + (on ? '&#10003;' : '') + '</button></div></li>';
  }).join('');
  const logged = r => '<li data-sid="' + esc(r.set_id) + '" class="logged wrm' + (r.pending ? ' pend' : '') + '"><div class="srow"><span class="sn">W</span><span class="val">' + esc(r.load || '-') + '</span><span class="val">' + esc(r.reps) + '</span>' + delBtn(r) + '<span class="lg on">&#10003;</span></div>' + pl(r.load) +
    (r.pending || noteTxt(r) ? '<div class="s2">' + [r.pending ? 'pending sync' : '', esc(noteTxt(r))].filter(Boolean).join(' · ') + '</div>' : '') + '</li>';
  const d = jget('coach_draft', null);
  const priorWarm = plan.some(w => w.added) ? new Set(addedWarmData(ex).p) : new Set();
  const firstAddedWarm = plan.findIndex(w => w.added);
  const nextWarm = ws.left.find(k => !warmSkipped(ex).has(k));
  plan.forEach((w, k) => {
    if (k === firstAddedWarm) h += ws.extra.filter(r => priorWarm.has(r.set_id)).map(logged).join('');
    if (ws.bySlot[k]) { h += logged(ws.bySlot[k]); return; }
    if (ws.used[k] != null) { const n = ws.work.findIndex(r => r.set_id === ws.used[k]) + 1;
      h += '<li class="plan wrm used" data-use="' + esc(ws.used[k]) + '"><div class="srow"><span class="sn">W</span><span class="val">' + esc(w.w) + '</span><span class="val">' + esc(w.nTxt || w.n) + '</span><span></span><span class="lg on" aria-label="Used as a working set">&#10003;</span></div><div class="s2 wuse">Logged as working set ' + n + '</div></li>'; return; }
    const dd = d && d.k === wDraftKey(ex, k) ? d : null, wv = dd && dd.load ? dd.load : w.w, nv = dd && dd.reps ? dd.reps : (w.nTxt || w.n);
    if (warmSkipped(ex).has(k)) return;
    h += '<li class="plan wrm"><div class="srow"><span class="sn">W</span><span class="val" data-f="w">' + esc(wv) + '</span><span class="val" data-f="r">' + esc(nv) + '</span>' + delPlanBtn(ex, 'warm', k) +
      '<button class="lg" data-wu="' + k + '" data-ex="' + name + '" aria-label="Log warm-up ' + (k + 1) + ' of ' + plan.length + '"' + ((k === nextWarm || testOn()) && logOK() ? '' : ' disabled') + '></button></div>' + pl(wv) + (w.cue ? '<div class="s2 wcue">' + esc(w.cue) + '</div>' : '') + '</li>';
  });
  h += ws.extra.filter(r => !priorWarm.has(r.set_id)).map(logged).join('');
  return h ? '<li class="wgrp"><div class="wgh"><b>WARM-UP</b> <span>' + (firstAddedWarm >= 0 ? 'Warm-ups.' : 'Coach plan.') + ' Not counted in suggestions or weekly sets.</span>' + warmCapCue(ex) + '</div><ul class="wl">' + h + '</ul></li>' : '';
}
// v187 (Jack, Dec 22, 2026): elapsed warm-up time per exercise, from when its first warm-up set was logged until its first working set.
// At 5 minutes a subtle cue appears in the warm-up header; at 8 minutes it asks to wrap up and start working sets.
function warmElapsedSec(ex) {
  if (!ex || isStretch(ex) || rowsFor(ex, true).length) return null;
  const ws = warmRowsToday(ex).filter(r => !wbOf(r) && tsOf(r)); if (!ws.length) return null;
  const t0 = Math.min(...ws.map(tsOf)); return Math.max(0, (Date.now() - t0) / 1000);
}
function warmCapText(sec) {
  if (sec == null || sec < WU_CAP_SOFT) return '';
  const m = Math.floor(sec / 60);
  return sec < WU_CAP_HARD ? 'Warm-up ' + m + ' min' : 'Warm-up ' + m + ' min: wrap up and start working sets';
}
function warmCapCue(ex) { const sec = warmElapsedSec(ex), t = warmCapText(sec); return '<span class="wcap' + (t && sec >= WU_CAP_HARD ? ' hard' : '') + '" data-wcap="' + esc(ex.canonical) + '"' + (t ? '' : ' hidden') + '>' + esc(t) + '</span>'; }
function warmCapTick() {
  const els = document.querySelectorAll('[data-wcap]'); if (!els.length) return;
  let list = []; try { list = cardsFor(); } catch (e) { return; }
  els.forEach(el => { const ex = list.find(x => x.canonical === el.dataset.wcap); if (!ex) return;
    const sec = warmElapsedSec(ex), t = warmCapText(sec);
    if (el.textContent !== t) el.textContent = t;
    el.hidden = !t; el.classList.toggle('hard', !!t && sec >= WU_CAP_HARD); });
}
function setsHTML(ex) {
  const rs = rowsFor(ex, true), n = Math.max(plannedCount(ex), rs.length);
  if (!n) return '<li class="s2 none">Skipped today.</li>';
  const name = esc(ex.canonical), t = getT();
  const st = isStretch(ex);
  const ls = lastSession(ex);
  let h = '<li class="shead' + (st ? ' stretch' : '') + '"><span>SET</span><span>' + (st ? 'ANGLE' : 'WEIGHT') + '</span><span>' + (st ? 'HOLD' : ex.single ? 'REPS/SIDE' : 'REPS') + '</span><span></span><span>LOG</span></li>';
  h += warmRowsHTML(ex, rs.length);
  h += rs.map((r, i) => {
    const e = st ? null : P_.e1rm(loadOf(r), repN(r));
    const bits = [st ? '' : (FT_LABEL[r.failure_type] || r.failure_type), +r.drops ? (r.drops + (+r.drops === 1 ? ' drop' : ' drops')) : '', miniOf(r) ? '+' + miniOf(r) + ' mini' : '',
      r.total_load ? ('total ' + r.total_load + ' lb') : '',
      r.pending ? 'pending sync' : (r.rest_time ? 'rest ' + r.rest_time : ''), e ? (sideE(r) || ('e1RM ' + e.ep + ' Epley / ' + e.br + ' Brzycki')) : ''].filter(Boolean).join(' · ');
    const g = angs(r.load), ang = st ? ((r.left_reps || r.right_reps) && g.L !== g.R ? 'L' + g.L + '° R' + g.R + '°' : (g.L || '-') + '°') : (r.load || '-');
    const hold = (r.left_reps || r.right_reps)
      ? ((st ? fmtHold(r.left_reps) : r.left_reps || '?') || '-') + ' L / ' + ((st ? fmtHold(r.right_reps) : r.right_reps || '?') || '-') + ' R'
      : (st ? (fmtHold(r.reps) || r.reps) : r.reps);
    return '<li data-sid="' + esc(r.set_id) + '" class="logged' + (r.pending ? ' pend' : '') + '"><div class="srow"><span class="sn">' + (i + 1) + '</span><span class="val">' + esc(ang) + (r.load && ex.bodyweight && !st ? '<small> +</small>' : '') + '</span><span class="val">' + esc(hold) + ' ' + (st ? '' : trend(ex, r, i)) + '</span>' + delBtn(r) + '<span class="lg on">&#10003;</span></div>' + (plateLine(ex, r.load) ? '<div class="s2 plt">Plates: ' + esc(plateLine(ex, r.load)) + '</div>' : '') + '<div class="s2">' + esc(bits) + (noteTxt(r) ? '<br>' + esc(noteTxt(r)) : '') + '</div>' + prevHTML(ls, i) + '</li>';
  }).join('');
  const tq = techFor(ex);
  for (let i = rs.length; i < n; i++) {
    const tb = tq ? tqShow(tq, i, n).map(k => '<button class="tq" data-tq="' + k + '" aria-label="' + esc(TECH[k].name) + ' info">' + TECH[k].tag + '</button>').join('') : '';
    let sg = suggest(ex, i);
    { const d = jget('coach_draft', null); if (d && d.k === viewId + '|' + ex.canonical + '|' + i && d.load) sg = Object.assign({}, sg || {}, { load: d.load, reps: d.reps || '', repsL: d.reps || '', repsR: d.reps || '', est: true, coach: false, why: d.why || 'your edited weight' }); } // v86: a backed-out weight edit stays on the row with its estimate
    if (sg && sg.repsL && !ex.single) { delete sg.repsL; delete sg.repsR; }
    const w = (sg && sg.load) || '', r = (sg && (sg.repsL ? 'L' + sg.repsL + '/R' + sg.repsR : sg.reps)) || '';
    const isNext = i === rs.length;
    const gw = angs(w), wShow = st && w ? (gw.L !== gw.R ? 'L' + gw.L + '° R' + gw.R + '°' : gw.L + '°') : w;
    const rShow = st && r ? (fmtHold(r) || r) : r;
    h += '<li class="plan' + (tb ? ' hasq' : '') + '"><div class="srow"><span class="sn">' + (i + 1) + (tb ? '<span class="tqs">' + tb + '</span>' : '') + '</span>' +
      '<span class="val sug" data-f="w">' + esc(wShow) + '</span><span class="val sug" data-f="' + (ex.single ? 'L' : 'r') + '">' +
        (ex.single ? (sg && sg.repsL && !st ? '<span data-f="L">L' + esc(sg.repsL) + '</span>/<span data-f="R">R' + esc(sg.repsR) + '</span>' : '<span data-f="L">' + esc(rShow) + '</span>') : esc(rShow)) + '</span>' +
      delPlanBtn(ex, 'work', i) +
      '<button class="lg" data-log="' + i + '" data-ex="' + name + '" aria-label="Log this set"' + ((isNext || testOn()) && logOK() ? '' : ' disabled') + '></button></div>' +
      (plateLine(ex, w) ? '<div class="s2 plt">Plates: ' + esc(plateLine(ex, w)) + '</div>' : '') +
      prevHTML(ls, i) + '</li>'; // v144 (Jack, Nov 11): no estimate sentence under the row; the weight and reps already show it. v145 (Jack, Nov 12): no down-arrow on unlogged planned sets; it was unclear until after the set was logged
  }
  return h;
}

// ---------- Intensity techniques read from the program text ----------
const TECH = {
  drop: { tag: 'DROP', name: 'Drop set', re: /\bdrop(?:\s*-?\s*sets?)?\b|\brun(?:ning)? the rack\b/i,
    info: 'Go to failure, then cut the weight about 20-30% (or go down the rack one step) and go to failure again right away, no rest. Repeat for each drop.',
    log: 'Log the first (heavy) set\'s weight and reps, then set the Drop sets counter to how many drops you did (up to 9).' },
  myo: { tag: 'MR', name: 'Myo-reps (standard)', re: /\bmyo[- ]?reps?\b/i, url: 'https://www.youtube.com/watch?v=sPNcufaKd3s', urlTitle: 'Myoreps - The Most Efficient Training Technique (Renaissance Periodization)',
    info: 'Activation set near failure (usually 12-20 reps), then short rests of about 3-5 deep breaths and mini-sets of 3-5 reps with the same weight. Stop when you can\'t hit 3.',
    log: 'Pick Myo-reps as the failure type. Log the activation set\'s weight and reps, and put the mini-sets in the note, like "myo 4+4+3".' },
  match: { tag: 'MRM', name: 'Myo-rep match', re: /\bmyo[- ]?rep match\b/i, url: 'https://www.youtube.com/watch?v=KIJ77QTsvlo', urlTitle: 'Need More Growth? Myorep Match Is The Solution! (Renaissance Periodization)',
    info: 'Myo-rep match on the last set: set 1 is a normal set and its reps are your target. On the last set, after normal rest, do as many reps as you can, then 5-15 s pauses and mini-sets of a few reps until your total matches set 1. Log the total.',
    log: 'Log each set\'s weight and TOTAL reps (all mini-sets added up) and set the Mini-sets counter. No drop sets or standard myo-reps on an MRM exercise.' }
};
// Set method per exercise: settings scope = slot name, key 'method:<wid>' (this workout) or 'bmethod:B<n>' = {v, from} (rest of block). Default standard.
function methodOf(ex) {
  if (dlNow()) return 'standard'; // v148: no myo-rep match on a deload week
  const sl = ex.base ? ex.base.canonical : ex.canonical, w = getSetting(sl, 'method:' + viewId); if (w) return w;
  let v = sJSON(sl, 'bmethod:B' + blockOf(viewWeek()), null);
  return v && v.v && (!v.from || wIndex(viewId) >= wIndex(v.from)) ? v.v : (/\bmyo[- ]?rep match\b/i.test(String(ex.details || '')) ? 'match' : 'standard');
}
const methodable = ex => !isStretch(ex) && (/\bmyo[- ]?reps?\b/i.test(String(ex.details || '')) || (ex.types || []).includes('isolation'));
// v135 (Jack, Nov 9): myo-reps beat drop sets on one-arm (unilateral) exercises. Their last-set technique is myo-reps, never a drop set, in the plan, the badges and the tips.
const oneArm = ex => !!(ex && ex.single) && !isStretch(ex);
const DROP_WORD = /(?<!\bno\s(?:bench\s)?)\b(?:a\s+)?(?:drop[- ]?sets?|run(?:ning)? the rack)\b/gi;
const uniTxt = (ex, t) => oneArm(ex) && typeof t === 'string' ? t.replace(DROP_WORD, 'myo-reps').replace(/\bmyo-reps\s+at the end\b/gi, 'myo-reps at the end') : t;
function oneArmFix(ex) { // rewrite the program text once so cards, chips, notes and tips all say myo-reps
  if (!oneArm(ex) || ex._oa) return ex; ex._oa = true; ex.details = uniTxt(ex, ex.details || '');
  const fix = o => { if (!o || typeof o !== 'object') return; Object.keys(o).forEach(k => { const v = o[k]; if (typeof v === 'string') o[k] = uniTxt(ex, v); else if (Array.isArray(v)) v.forEach((x, i) => { if (typeof x === 'string') v[i] = uniTxt(ex, x); else fix(x); }); else fix(v); }); };
  fix(ex.note); return ex;
}
function oneArmDays(days) { try { Object.values(days || {}).forEach(d0 => [d0].concat(d0.variants || []).forEach(d => (d.exercises || []).forEach(oneArmFix))); } catch (e) { console.warn('oneArm', e); } return days; }
function techFor(ex) { // v131: a technique any coach tip mentions (week notes, custom tip) is scheduled into the matching set too
  if (dlNow()) return null; // v148 (Jack, Nov 16): no drop sets, myo-reps, myo-rep match or other intensity technique on any deload card
  let tips = ''; try { tips = tipsFor(ex).join(' '); } catch (e) {}
  const t = (String(ex.details || '') + ' ' + tips).replace(/\bno\s+(?:bench\s+)?(?:drop(?:\s*-?\s*sets?)?|myo[- ]?reps?|run(?:ning)? the rack)\b[^.;]*/gi, '').replace(/\bdrop\s+\d+(?:\.\d+)?\s*(?:lbs?|pounds?)\b/gi, ''); // 'no drop set' and 'drop 10 lb' are not drop sets
  let keys = Object.keys(TECH).filter(k => k !== 'match' && TECH[k].re.test(t));
  if (methodOf(ex) === 'match') { keys = ['match']; /* MRM excludes drop sets and standard myo-reps */ return { keys, all: !/\blast set\b/i.test(t), mrm: true }; }
  if (oneArm(ex) && keys.includes('drop')) keys = keys.filter(k => k !== 'drop').concat(keys.includes('myo') ? [] : ['myo']); // v135: one-arm = myo-reps, not a drop set
  if (!keys.length) return null;
  // Rule: a set carries a drop set OR myo-reps, never both. 'drop or myo-reps' picks drop; myo wins only when the text says 'last set: myo-reps' with no drop tied to the last set.
  const prefer = keys.includes('drop') && keys.includes('myo') && /\blast set\b[^.;]*\bmyo[- ]?reps?\b/i.test(t) && !/\blast set\b[^.;]*\b(?:drop|run(?:ning)? the rack)\b/i.test(t) && !/\b(?:drop|rack)\b[^.;]*\bor\b[^.;]*\bmyo|\bmyo[^.;]*\bor\b[^.;]*\b(?:drop|rack)\b/i.test(t) ? 'myo' : 'drop';
  return { keys, all: !/\blast set\b/i.test(t), prefer };
}
// One set method at a time: MR, MRM or DROP, on the last set only (never two on one set).
function tqShow(tq, i, n) {
  let ks = tq.keys.filter(k => i === n - 1); // v139 (Jack, Nov 10): MR, MRM and DROP all go on the last set only (v80 put MRM on every set after the opener)
  if (ks.includes('drop') && ks.includes('myo')) ks = ks.filter(k => k !== (tq.prefer === 'myo' ? 'drop' : 'myo')); // never DROP + MR on one set
  return ks;
}
function openTech(keys) {
  const ks = keys.split(',').filter(k => TECH[k]);
  $('tqh').textContent = ks.length > 1 ? ks.map(k => TECH[k].name).join(' or ') + ' (pick one)' : TECH[ks[0]].name;
  $('tqb').innerHTML = ks.map(k => '<div class="hd"><b>' + esc(TECH[k].name) + '</b><br>' + esc(TECH[k].info) + '<br><i>How to log:</i> ' + esc(TECH[k].log) + (TECH[k].url ? '<br><a href="' + esc(TECH[k].url) + '" target="_blank" rel="noopener noreferrer">Video: ' + esc(TECH[k].urlTitle || 'demo') + '</a>' : '') + '</div>').join('');
  $('tech').classList.add('open'); pushLayer('tech', () => $('tech').classList.remove('open'));
}
const closeTech = () => { $('tech').classList.remove('open'); popLayer('tech'); };
$('tqclose').onclick = closeTech;
$('tech').addEventListener('click', e => { if (e.target.id === 'tech') closeTech(); });

// ---------- Per-exercise settings (equipment setup), body weight ----------
// Real settings: unsynced writes in the queue win, else the server copy (so server-side cleanups show up).
// Test mode: a separate local-only layer on top; it is never sent and is wiped when test mode goes off.
const SK = () => 'coach_settings_test_' + P;
const localSet = () => testOn() ? jget(SK(), {}) : {};
LS.removeItem('coach_settings_jack'); LS.removeItem('coach_settings_jacky'); // v16 and older local copies (could hide server cleanups)
function pendingSet() { const m = {}; getRQ().forEach(x => { if (x.action === 'setting' && x.profile === P && !x.test) (m[x.scope] = m[x.scope] || {})[x.key] = x.value; }); return m; }
// v119: JSON settings are read tolerantly (a value cut off by the backend still yields its complete entries) and written only after a damage and size check.
function jsonRecover(s) { // -> { v, ok }. ok false = the stored text is damaged; v holds whatever complete list entries could be recovered
  if (s == null || s === '') return { v: null, ok: true };
  try { return { v: JSON.parse(s), ok: true }; } catch (e) {}
  s = String(s).trim(); if (s[0] !== '[') return { v: null, ok: false };
  const out = []; let d = 0, q = false, bs = false, st = -1;
  const take = i => { if (st >= 0) { try { out.push(JSON.parse(s.slice(st, i + 1))); } catch (e) {} } st = -1; };
  for (let i = 1; i < s.length; i++) { const c = s[i];
    if (q) { if (bs) bs = false; else if (c === '\\') bs = true; else if (c === '"') { q = false; if (d === 0) take(i); } continue; }
    if (c === '"') { q = true; if (d === 0) st = i; continue; }
    if (c === '{' || c === '[') { if (d === 0) st = i; d++; continue; }
    if (c === '}' || c === ']') { d--; if (d === 0) take(i); if (d < 0) break; continue; }
    if (d === 0 && /[-\d.tfn]/.test(c) && st < 0) { const m = /^(-?[\d.eE+]+|true|false|null)/.exec(s.slice(i)); if (m && /[,\]]/.test(s[i + m[0].length] || '')) { out.push(JSON.parse(m[0])); i += m[0].length - 1; } }
  }
  return { v: out, ok: false };
}
function sJSON(scope, key, fb) { const r = jsonRecover(getSetting(scope, key)); if (r.v == null) return fb; if (Array.isArray(fb) !== Array.isArray(r.v) || typeof r.v !== 'object') return fb; return r.v; }
const setMax = () => (S && +S.max_setting) || 500; // the live backend keeps 500 characters until change A is deployed; it then reports max_setting
const sameEnt = (a, b) => a && b && typeof a === 'object' && typeof b === 'object' && (a.name || a.id) ? P_.norm(String(a.name || a.id)) === P_.norm(String(b.name || b.id)) && (a.only || '') === (b.only || '') : JSON.stringify(a) === JSON.stringify(b);
function putJSON(scope, key, val, o) { // o.shrink: an explicit removal may write a shorter list. Returns true when queued.
  o = o || {}; const cur = jsonRecover(getSetting(scope, key)), what = o.what || (scope === 'profile' ? key : scope);
  if (!cur.ok) { toast('Not saved: your stored ' + what + ' is damaged, so I left it alone. Coach can repair it.', 7000); return false; }
  if (!o.shrink && Array.isArray(val) && Array.isArray(cur.v)) { const miss = cur.v.filter(x => !val.some(y => sameEnt(x, y))); if (miss.length) val = val.concat(miss); }
  const txt = JSON.stringify(val);
  if (txt.length > setMax()) { toast('Not saved: ' + what + ' is too long for the sheet (' + txt.length + ' of ' + setMax() + ' characters). Nothing was changed.', 7000); return false; }
  putSetting(scope, key, txt); return true;
}
function settingKeys(scope0) { const ks = new Set(), add = o => exScopes(scope0).forEach(scope => { if (o && o[scope]) Object.keys(o[scope]).forEach(k => ks.add(k)); }); add(S && S.settings); add(pendingSet()); add(localSet()); return [...ks]; }
function getSettingRaw(scope, key) {
  const l = localSet(); if (l[scope] && l[scope][key] != null) return l[scope][key];
  const pq = pendingSet(); if (pq[scope] && pq[scope][key] != null) return pq[scope][key];
  const s = S && S.settings; return s && s[scope] && s[scope][key] != null ? s[scope][key] : null;
}
// v182 (Jack, Dec 14, 2026): every exercise (library, built-in list, his own created ones) has a stable hidden ID, 'ex:' + a hash of
// the name it was first known by. Identity checks (logged sets, estimates, stalls, plans, swaps, adds, removals, order, per-exercise
// settings) compare IDs; the name Jack sees comes from the exercise table. The ID is never shown. Logged rows and older saved data still
// carry names: they resolve to an ID at load (exact name, then former name, then alias, then the name without parentheses), so nothing
// saved under an old name is lost. Per-exercise settings are written under the ID and read from the ID first, then the old name scopes.
const EXH = t => { let h = 2166136261; for (const c of String(t)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36); };
const isXid = v => typeof v === 'string' && /^ex:[0-9a-z]+$/.test(v);
const xidBorn = n => 'ex:' + EXH(P_.norm(n));
// The one place to rename an exercise: born = the name its ID came from (never change it), name = what Jack sees, aliases = extra search words.
const EX_RENAME = [{ born: 'Machine chest fly', name: 'Machine chest fly (butterfly)', aliases: ['pec deck', 'butterfly', 'butterfly machine'] }];
const EX_NAMES = {}, EX_FORMER = {}, EX_ADDAL = {}, EX_BYNAME = {};
// v183 (Jack, Dec 15, 2026): he can rename any exercise from its menu. Per profile (settings tab of that profile), scope 'ex_rename', key = the exercise ID,
// value {n: name now, d: the app's default name, f: earlier names}. Merged over EX_RENAME below. A created exercise keeps its custom_ex key and ID; its record gets
// name (shown), born (first name) and former (earlier names). Past logged sets are never rewritten: old names resolve to the ID through the former names.
function userRenameRows() {
  const out = [];
  settingKeys('ex_rename').forEach(id => { if (!isXid(id)) return; const v = getSettingRaw('ex_rename', id); if (!v) return; let o = null; try { o = JSON.parse(v); } catch (e) {} if (o && typeof o.n === 'string' && o.n) out.push({ id, n: o.n, d: typeof o.d === 'string' ? o.d : '', f: Array.isArray(o.f) ? o.f.filter(x => typeof x === 'string' && x) : [] }); });
  return out;
}
function exBuild(withUser) {
  [EX_NAMES, EX_FORMER, EX_ADDAL, EX_BYNAME].forEach(o => Object.keys(o).forEach(k => { delete o[k]; }));
  EX_RENAME.forEach(r => { const id = xidBorn(r.born); EX_NAMES[id] = r.name; EX_FORMER[id] = [r.born]; EX_ADDAL[id] = r.aliases || []; EX_BYNAME[P_.norm(r.name)] = id; });
  if (!withUser) return;
  const uniq = (a, nm) => a.filter((x, i) => x && P_.norm(x) !== P_.norm(nm) && a.findIndex(y => P_.norm(y) === P_.norm(x)) === i);
  try {
    userRenameRows().forEach(r => { const fm = uniq([].concat(EX_FORMER[r.id] || [], r.d ? [r.d] : [], r.f), r.n); EX_NAMES[r.id] = r.n; EX_FORMER[r.id] = fm; EX_BYNAME[P_.norm(r.n)] = r.id; fm.forEach(x => { EX_BYNAME[P_.norm(x)] = r.id; }); });
    customDefs().forEach(c => { if (!c.id || !Array.isArray(c.former)) return; const fm = uniq(c.former, c.name); if (!fm.length) return; EX_FORMER[c.id] = fm; EX_BYNAME[P_.norm(c.name)] = c.id; fm.forEach(x => { EX_BYNAME[P_.norm(x)] = c.id; }); });
  } catch (e) { console.warn('renames', e); }
}
exBuild(false);
const xidFor = n => EX_BYNAME[P_.norm(n)] || xidBorn(n);
let xMemo = null;
function exTable() {
  if (xMemo) return xMemo;
  const byId = {}, idx = new Map(), put = (k, id) => { if (k && !idx.has(k)) idx.set(k, id); }, cat = catalog();
  cat.forEach(c => { if (!byId[c.id]) byId[c.id] = c; });
  cat.forEach(c => put(P_.norm(c.name), c.id)); // an exact name wins
  Object.keys(EX_FORMER).forEach(id => EX_FORMER[id].forEach(n => put(P_.norm(n), id))); // then a former name
  cat.forEach(c => (c.aliases || []).forEach(a => put(P_.norm(a), c.id)));
  cat.forEach(c => { put(P_.norm(P_.stripParens(c.name)), c.id); (c.aliases || []).forEach(a => put(P_.norm(P_.stripParens(a)), c.id)); });
  return (xMemo = { byId, idx, memo: new Map() });
}
// v182: a name that is exactly one of his own created exercises means that exercise, even if it is also an alias of a library exercise.
const customExact = n => { const k = P_.norm(n); if (!k || !S) return null; const c = customDefs().find(e => P_.norm(e.name) === k); return c && !libExact(c.name) ? c : null; };
function idOf(name) { // any name, former name, alias or ID -> ID ('' for none)
  if (name == null || name === '') return '';
  if (isXid(name)) return name;
  const t = exTable(); let v = t.memo.get(name); if (v) return v;
  const ce = customExact(name); v = (ce && (ce.id || xidFor(ce.name))) || t.idx.get(P_.norm(name)) || t.idx.get(P_.norm(P_.stripParens(name))) || xidFor(name);
  t.memo.set(name, v); return v;
}
const exById = id => exTable().byId[id] || null;
const nameOf = id => { const e = exById(id); return e ? e.name : (EX_NAMES[id] || ''); };
const dispName = n => isXid(n) ? nameOf(n) : (nameOf(idOf(n)) || String(n == null ? '' : n)); // the name Jack sees, never the ID
const exRef = n => { const id = idOf(n); return id && exById(id) ? id : n; }; // what new saved lists store: the ID when the exercise is in the table
const sameEx = (a, b) => !!a && !!b && idOf(a) === idOf(b);
const FIXED_SCOPES = new Set(['profile', 'adds', 'ail', 'barunit', 'blocks', 'custom_ex', 'deletes', 'order', 'pending_exercises', 'ex_rename', 'swaps', 'tpl', 'wblock', 'wqueue', 'wresume']);
function exScopes(scope) { // [ID scope, then the old name scopes it was saved under]
  if (FIXED_SCOPES.has(scope)) return [scope];
  const id = idOf(scope), e = exById(id), out = [id];
  [scope, e && e.name, nameOf(id)].concat(EX_FORMER[id] || []).forEach(n => { if (n && !isXid(n) && !out.includes(n)) out.push(n); });
  return out;
}
function getSetting(scope, key) {
  for (const sc of exScopes(scope)) { const v = getSettingRaw(sc, key); if (v != null) return v; }
  return null;
}
function putSetting(scope, key, value) {
  if (scope === 'custom_ex') xMemo = null;
  if (!FIXED_SCOPES.has(scope)) { const sc = exScopes(scope); scope = sc[0]; if (value === '' || value == null) sc.slice(1).forEach(o => { if (getSettingRaw(o, key) != null) putSettingRaw(o, key, ''); }); } // v182: old name scopes are cleared with it
  putSettingRaw(scope, key, value);
}
function putSettingRaw(scope, key, value) {
  if (scope === 'blocks' || (scope === 'profile' && key === 'meso')) { spanMemo = null; blockDayMemo = {}; } // v168: block calendar cache
  if (testOn()) { const l = localSet(); (l[scope] = l[scope] || {})[key] = value; jset(SK(), l); return; }
  enqueue({ action: 'setting', scope, key, value });
}
// v158 (Jack, Dec 1, 2026): at most one warm-up block per workout, always first, before the first exercise.
// Settings scope 'wblock', key = workout id, value { rows: [{ id, name, details? }] }. Presence means the block is on (even with no rows).
// v159: program.md 'Warm-up block:' list seeds the block when there is no saved setting. { off: true } means the user deleted it, so the program list does not come back. Going forward only: past workouts are not migrated. Related warm-ups (lighter sets of the same lift) stay in that exercise's card.
// v161: each block row is one set. The only log control is a check mark (done/not done); no weight, reps, or log window. A check is stored as a warm-up log ([wb:id], reps '\u2713') so it syncs like other logs and still does not count toward suggestions or weekly sets. Row text is a short cue, not a set/rep count. Duplicate rows are extra sets.
// v162: Add exercise in the block opens the library with the Warm-up type filter on. That filter can be cleared or combined with others; any library exercise can still be added.
// v164: the row menu is Duplicate and Remove only (Add exercise stays on the block header menu). Duplicate inserts an unchecked copy of that row directly below it.
function wblockOf() { return sJSON('wblock', viewId, null); }
function programWblock() {
  const plan = ((days[dayKey] || {}).wblock) || [];
  return plan.map((r, i) => ({ id: 'p' + (i + 1), name: r.canonical || r.name, details: r.details || '' })).filter(r => r.name);
}
function wblockOn() { const b = wblockOf(); if (b && b.off) return false; if (b && typeof b === 'object') return true; return programWblock().length > 0; }
function wblockRows() { const b = wblockOf(); if (b && b.off) return []; if (b && Array.isArray(b.rows)) return b.rows.filter(r => r && r.id && r.name); return programWblock(); }
function saveWblock(rows) { return putJSON('wblock', viewId, { rows: rows }, { what: 'warm-up block' }); }
function addWblock() {
  if (wblockOn()) return;
  if (!days[dayKey] || wStatus()[viewId]) return toast(wStatus()[viewId] ? 'Already ' + wStatus()[viewId].state : 'No session planned');
  if (!putJSON('wblock', viewId, { rows: programWblock() }, { what: 'warm-up block' })) return;
  sig = ''; applyState(S, true);
}
async function deleteWblock() {
  if (!wblockOn()) return;
  const n = wblockRows().length;
  if (!(await askBox({ title: 'Delete warm-up block?', body: n ? 'The block and its ' + n + (n === 1 ? ' row' : ' rows') + ' will be removed from this workout. Sets you already logged stay in your log.' : 'The warm-up block will be removed from this workout.', ok: 'Delete warm-up block', danger: true }))) return;
  if (!putJSON('wblock', viewId, { off: true }, { what: 'warm-up block', shrink: true })) return;
  sig = ''; applyState(S, true);
}
function wblockEx(row) { return addedEx(row.name, 0, '1 x 8-12. Rest 1 min.'); }
function wblockSet(row) { return viewRows(true).find(r => widOf(r) === viewId && wbOf(r) === row.id) || null; }
function addWblockMany(items) {
  try {
    if (!wblockOn()) return toast('Add a warm-up block first.');
    const rows = wblockRows().slice(), added = [], unknown = [];
    (items || []).forEach(it => {
      const c = catFind(it.name), to = c ? c.name : String(it.name || '').replace(/^./, x => x.toUpperCase());
      if (!to) return;
      rows.push({ id: 'wb_' + uid().replace(/-/g, '').slice(0, 12), name: to });
      added.push(to);
      if (!c) { unknown.push(to); putSetting('pending_exercises', P_.norm(to), JSON.stringify({ name: to, at: new Date().toISOString(), wid: viewId, added: true, scope: 'wblock' })); }
    });
    if (!added.length) return toast('Pick an exercise first. Tap one in the list, then tap Add.');
    if (!saveWblock(rows)) return;
    closeRepl(); swapMemo = {}; sig = ''; applyState(S, true);
    if (unknown.length) toast("Added it for now. I'll look it up and add the info, like a demo, later.", 7000);
  } catch (e) { closeRepl(); toast('Could not add: ' + (e && e.message || e), 6000); }
}
function removeWblockRow(id) {
  if (!saveWblock(wblockRows().filter(r => r.id !== id))) return;
  sig = ''; applyState(S, true);
}
function duplicateWblockRow(id) {
  const rows = wblockRows().slice();
  const i = rows.findIndex(r => r.id === id);
  if (i < 0) return;
  const src = rows[i];
  const copy = { id: 'wb_' + uid().replace(/-/g, '').slice(0, 12), name: src.name };
  if (src.details) copy.details = src.details;
  rows.splice(i + 1, 0, copy);
  if (!saveWblock(rows)) return;
  sig = ''; applyState(S, true);
}
function openAddWblock() {
  if (!wblockOn()) return;
  rMode = 'wblock'; rEx = { canonical: 'warm-up block', note: {}, muscles: '', types: [] }; rScope = 'workout'; rReason = 'wblock';
  $('rh').textContent = 'Add exercise to the warm-up block';
  $('rscope').style.display = $('rscope').previousElementSibling.style.display = 'none';
  $('rreason').style.display = $('rreason').previousElementSibling.style.display = 'none';
  $('rq').value = ''; $('rlist').innerHTML = ''; $('rundo').style.display = 'none'; rSel = []; rF = { mg: [], eq: [], ty: ['warm-up'], done: false }; rRender();
  $('repl').classList.add('open'); pushLayer('repl', () => $('repl').classList.remove('open'));
  requestAnimationFrame(() => { $('repl').querySelector('.in').scrollTop = 0; });
}
async function wblockMenu(rowId) {
  if (rowId) {
    const row = wblockRows().find(r => r.id === rowId); if (!row) return;
    const v = await choose({ title: row.name, options: [{ v: 'dup', label: 'Duplicate' }, { v: 'remove', label: 'Remove', cls: 'sec' }] });
    if (v === 'dup') duplicateWblockRow(rowId);
    else if (v === 'remove') removeWblockRow(rowId);
    return;
  }
  const v = await choose({ title: 'Warm-up block', options: [{ v: 'add', label: 'Add exercise' }] });
  if (v === 'add') openAddWblock();
}
function toggleWblock(rowId) {
  if (!canLog()) return msgPop('Skip the previous workout first.');
  const row = wblockRows().find(r => r.id === rowId); if (!row) return;
  const cur = wblockSet(row);
  audio();
  if (cur) { deleteSet(cur.set_id, false); return; }
  const c = catFind(row.name), name = (c && c.name) || row.name;
  const now = Date.now();
  const set = { set_id: uid(), client_ts: now, exercise: name, workout: viewId, load: '', reps: '\u2713', failure_type: 'warm-up', notes: '[wb:' + row.id + ']', drops: '', added_load: '', left_reps: '', right_reps: '' };
  const firstNoStart = !workoutRows().length && !manualStart();
  if (firstNoStart) jset(WSK(), { wid: viewId, ts: now });
  enqueue({ action: 'log', date: S.today, set });
  update();
  const aft = () => {};
  if (firstNoStart && (bdayFirstLog(aft) || firstLogQuote(aft))) return;
}
function logWblock(rowId) { toggleWblock(rowId); }
function wblockHTML() {
  if (!wblockOn()) return '';
  const rows = wblockRows();
  const rowH = row => {
    const r = wblockSet(row), name = esc(row.name), on = !!r, can = canLog();
    const menu = '<button type="button" class="menu-btn" data-wb-row="' + esc(row.id) + '" aria-label="Row menu">&#8943;</button>';
    const det = row.details ? '<span class="wbdet">' + esc(row.details) + '</span>' : '';
    const grip = '<span class="grip" aria-label="Drag to reorder">&#8801;</span><span class="wbnamewrap"><span class="wbname">' + name + '</span>' + det + '</span>';
    const vid = (() => { try { const c = catFind(row.name); return (c && c.video) || ''; } catch (e) { return ''; } })();
    const play = vid ? '<a class="ico" href="' + esc(vid) + '" target="_blank" rel="noopener noreferrer" aria-label="Demo video">' + ICO_V + '</a>' : '<span class="ico-slot" aria-hidden="true"></span>';
    const chk = '<button type="button" class="lg' + (on ? ' on' : '') + '" data-wb-log="' + esc(row.id) + '" aria-label="' + (on ? 'Unmark done: ' : 'Mark done: ') + name + '"' + (can ? '' : ' disabled') + '>' + (on ? '&#10003;' : '') + '</button>';
    return '<li class="wbrow' + (on ? ' logged' : ' plan') + '" data-wbid="' + esc(row.id) + '">' + grip + play + chk + menu + '</li>';
  };
  return '<div id="wblock" class="wblock"><h2><span class="ttl"><span class="tn">Warm-up</span><span class="tm">Each row is one set. Check it off when it is done. Not counted in suggestions or weekly sets.</span></span><button type="button" class="menu-btn" data-wb-menu aria-label="Warm-up block menu">&#8943;</button></h2><div class="cbody">' +
    (rows.length ? '<ul class="wblist">' + rows.map(rowH).join('') + '</ul>' : '<div class="wbempty">No exercises yet. Add any exercise from the library. Adding the same one again creates another row, which is another set.</div>') +
    '<button type="button" class="btn sec wbadd" data-wb-add>Add exercise</button></div></div>';
}

let wbDrag = null;
function saveWblockOrder(list) {
  const ids = [...list.querySelectorAll('.wbrow')].map(r => r.dataset.wbid);
  const cur = wblockRows(), by = {}; cur.forEach(r => by[r.id] = r);
  const rows = ids.map(id => by[id]).filter(Boolean);
  cur.forEach(r => { if (!ids.includes(r.id)) rows.push(r); });
  if (!saveWblock(rows)) return;
  sig = ''; applyState(S, false);
}
function enableWbDrag(box) {
  if (!box) return;
  const list = box.querySelector('.wblist'); if (!list) return;
  let timer = null, pend = null;
  const cancel = () => { clearTimeout(timer); timer = null; pend = null; };
  const start = (row, y) => {
    if (drag || wbDrag) return;
    wbDrag = { row, list, lastY: y, y0: y, moved: false, order0: [...list.querySelectorAll('.wbrow')].map(r => r.dataset.wbid).join('|') };
    row.classList.add('dragging');
    if (navigator.vibrate) { try { navigator.vibrate(30); } catch (x) {} }
  };
  const swap = () => {
    const { row, list, lastY } = wbDrag, rows = [...list.querySelectorAll('.wbrow')];
    for (const c of rows) {
      if (c === row) continue; const r = c.getBoundingClientRect(), mid = r.top + r.height / 2;
      if (lastY < mid && rows.indexOf(c) < rows.indexOf(row)) { c.before(row); return; }
      if (lastY > mid && rows.indexOf(c) > rows.indexOf(row)) { c.after(row); return; }
    }
  };
  const move = (y, e) => {
    if (!wbDrag) return; if (e && e.cancelable) e.preventDefault();
    if (!wbDrag.moved && Math.abs(y - wbDrag.y0) < 12) return;
    wbDrag.moved = true; wbDrag.lastY = y; swap();
  };
  const end = () => {
    if (!wbDrag) return;
    const { row, list, order0 } = wbDrag;
    const changed = [...list.querySelectorAll('.wbrow')].map(r => r.dataset.wbid).join('|') !== order0;
    row.classList.remove('dragging'); row.style.transform = '';
    wbDrag = null;
    if (changed) saveWblockOrder(list);
  };
  list.querySelectorAll('.wbrow .grip').forEach(h => {
    const row = h.closest('.wbrow');
    h.addEventListener('pointerdown', e => { if (drag || wbDrag) return; e.preventDefault(); e.stopPropagation(); start(row, e.clientY); });
    row.addEventListener('pointerdown', e => {
      if (e.target.closest('.menu-btn, button, a, .sdel, .lg') || drag || wbDrag) return;
      if (!e.target.closest('.grip')) return; // only the handle starts a row drag; a tap on the check toggles done
      cancel(); pend = { x: e.clientX, y: e.clientY, row };
      timer = setTimeout(() => { timer = null; if (pend) start(pend.row, pend.y); }, 450);
    });
  });
  const onMove = e => {
    if (wbDrag) { move(e.clientY, e); return; }
    if (pend && Math.hypot(e.clientX - pend.x, e.clientY - pend.y) > 40) cancel();
  };
  const onUp = () => { cancel(); end(); };
  winOn('pointermove', onMove, { passive: false });
  winOn('touchmove', e => { if (wbDrag && e.touches[0]) move(e.touches[0].clientY, e); }, { passive: false });
  winOn('pointerup', onUp); winOn('pointercancel', onUp); winOn('touchend', onUp); winOn('touchcancel', onUp);
}

// ---------- Gyms (v80) ----------
// profile.gyms = [{"id","name","icon"}]; id 'home' is the home gym (Lifetime for Jack). Other gyms work like the v78 trip gym:
// their sets carry '[gym <name> | trip:<id> ...]', stay out of home suggestions and history, and get a Trip swap per exercise.
// No dates: the day's gym is profile.gym_day:<workout id>, else the last used gym (profile.gym_last), else home.
// Delete gym removes it from the list only (names kept in profile.gym_names); logged sets are never deleted. No auto-expiry.
const TRIP_DEFAULT = { jack: { id: 'hotel1', name: 'Hotel gym' } };
const HOME_DEFAULT = { jack: 'Lifetime' };
const GYM_ICONS = ['🏋️', '🏠', '🏨', '💪', '🏢', '🏫', '🌴', '✈️'];
function gymList() {
  let v = sJSON('profile', 'gyms', []);
  if (Array.isArray(v) && v.length) return v.filter(g => g && g.id && g.name);
  const out = [], hn = (S && getSetting('profile', 'home_gym')) || HOME_DEFAULT[P];
  if (hn) out.push({ id: 'home', name: hn, icon: '🏋️' });
  const t = S && getSetting('profile', 'trip_gym'); let tg = null;
  if (t && t !== 'none') { try { tg = JSON.parse(t); } catch (e) {} } else if (!t) tg = TRIP_DEFAULT[P] || null;
  if (tg && tg.id) out.push({ id: tg.id, name: tg.name, icon: '🏨' });
  return out;
}
function saveGyms(list, shrink) { if (!putJSON('profile', 'gyms', list, { shrink: true, what: 'gym list' })) return false; const h = list.find(g => g.id === 'home'); if (h) putSetting('profile', 'home_gym', h.name); const nm = gymNames(); list.forEach(g => nm[g.id] = g.name); putJSON('profile', 'gym_names', nm, { what: 'gym names' }); }
const gymById = id => gymList().find(g => g.id === id) || null;
const homeGym = () => { const h = gymById('home'); return h ? h.name : ((S && getSetting('profile', 'home_gym')) || HOME_DEFAULT[P] || ''); };
function gymPick() {
  if (!S) return 'home';
  const w = getSetting('profile', 'gym_day:' + viewId); if (viewId && w && gymById(w)) return w;
  const v = getSetting('profile', 'gym_day:' + todayWid()); if (v && gymById(v)) return v;
  const l = getSetting('profile', 'gym_last'); if (l && gymById(l)) return l;
  return 'home';
}
function tripCfg() { const g = gymById(gymPick()); return g && g.id !== 'home' ? g : null; } // the non-home gym picked for today, if any
function tripToday() { return !!tripCfg(); }
const TRIP_RE = /\s*\[trip ([^\]\s]+)(?: did ([^\]]+))?\]/; // v78 tag (id only)
const GYM_RE = /\s*\[gym ([^|\]]+?) \| (home|trip:[^|\]\s]+)(?: \| did ([^\]]+))?\]/;
// Gym names by id, kept even after a gym is deleted (profile.gym_names), so old tags still resolve to a name.
function gymNames() { let m = Object.assign({}, sJSON('profile', 'gym_names', {})); let gl = sJSON('profile', 'gyms', []); gl.forEach(g => { if (g && g.id) m[g.id] = g.name; }); const d = TRIP_DEFAULT[P]; if (d && !m[d.id]) m[d.id] = d.name; return m; }
function gymParse(r) { // adds gym_id ('home' or trip id), gym_name, sub, _gtag; strips the tag from notes for display
  if (!r || r._gp) return r;
  const n = String(r.notes || ''); let m = n.match(GYM_RE), o = null;
  if (m) o = { gym_name: m[1].trim(), gym_id: m[2] === 'home' ? 'home' : m[2].slice(5), sub: r.sub || (m[3] || '').trim() };
  else if ((m = n.match(TRIP_RE))) o = { gym_id: m[1], gym_name: gymNames()[m[1]] || 'Trip gym', sub: r.sub || (m[2] || '').trim() };
  else { const g = String(r.gym || ''), t = g.match(/^trip:(\S+)(?: \((.+)\))?/); o = t ? { gym_id: t[1], gym_name: t[2] || gymNames()[t[1]] || 'Trip gym', sub: r.sub || '' } : { gym_id: 'home', gym_name: g || homeGym() || 'Home gym', sub: r.sub || '' }; }
  return Object.assign({}, r, o, { _gp: 1, _gtag: m ? m[0].trim() : '', notes: m ? n.replace(m[0], '').trim() : n });
}
const isTrip = r => !!r && gymParse(r).gym_id !== 'home';
const tripGymOf = r => gymParse(r).gym_id;
const subOf = r => gymParse(r).sub || '';
const todayWid = () => S ? 'W' + weekOf(S.today) + '-' + weekdayOf(S.today) : '';
function tripView() { // the viewed workout is a trip gym session (today in trip range, or already logged at the trip gym)
  if (!S) return false;
  if (viewId === todayWid()) return tripToday();
  const vr = viewRows(true, true).filter(r => r.workout === viewId);
  return vr.length ? vr.some(r => isTrip(r)) : tripToday(); // v108: an unstarted past workout uses its picked gym
}
function tripSwapOf(ex) { return ''; } // v113: Trip swap removed
const PORTABLE_T = new Set(['barbell', 'ez', 'hexbar', 'dumbbell', 'bodyweight', 'bodyweight_loadable']);
function portableEx(ex) { return !!ex && PORTABLE_T.has(equipType(ex)); } // same gear at any gym, so history carries across gyms
function curGymId() { const c = tripCfg(); return tripView() && c ? c.id : 'home'; }
// Sensible stand-ins by movement pattern (names match the built-in list so Weekly sets can map muscles).
const TRIP_ALTS = [
  [/incline.*(press|bench)|(press|bench).*incline/, ['Incline dumbbell press', 'Smith machine incline press', 'Push-up']],
  [/fly|pec deck/, ['Dumbbell fly', 'Cable fly', 'Push-up']],
  [/shoulder press|overhead press|military/, ['Seated dumbbell overhead press', 'Smith machine shoulder press', 'Machine shoulder press']],
  [/bench|chest press|(machine|hammer).*press|decline/, ['Dumbbell bench press', 'Smith machine bench press', 'Machine chest press', 'Push-up']],
  [/lateral/, ['Dumbbell lateral raise', 'Cable lateral raise']],
  [/front raise/, ['Seated dumbbell front raise', 'Cable front raise']],
  [/reverse fly|rear delt|face pull/, ['Bent-over dumbbell reverse fly', 'Rope face pull']],
  [/shrug/, ['Dumbbell shrug', 'Cable shrug']],
  [/pushdown|skull|triceps|tricep/, ['Rope triceps pushdown', 'Dumbbell overhead triceps extension', 'Close-grip bench press']],
  [/dip/, ['Push-up', 'Close-grip bench press', 'Assisted dip machine']],
  [/curl/, ['Dumbbell curl', 'Hammer curl', 'Cable curl']],
  [/leg curl/, ['Dumbbell Romanian deadlift', 'Seated leg curl']],
  [/pulldown|pull-up|pullup|chin/, ['Lat pulldown', 'Pull-up', 'Rope straight-arm pulldown']],
  [/row/, ['Single-arm dumbbell row', 'Chest-supported dumbbell row', 'Seated cable row']],
  [/deadlift|rdl/, ['Dumbbell Romanian deadlift', 'Goblet squat']],
  [/squat|leg press|hack|pendulum/, ['Goblet squat', 'Dumbbell Romanian deadlift', 'Leg press', 'Smith machine squat']],
  [/leg extension/, ['Leg extension', 'Goblet squat']],
  [/hip thrust|glute/, ['Hip thrust', 'Dumbbell Romanian deadlift']],
  [/calf/, ['Standing calf raise', 'Seated calf raise']],
  [/crunch|ab |abs|leg raise|plank|dragon/, ['Plank', 'Hanging leg raise', 'Cable crunch']]
];
function tripAlts(ex) {
  const n = String(ex.canonical || '').toLowerCase();
  let out = [];
  for (const [re, l] of TRIP_ALTS) if (re.test(n)) { out = l; break; }
  if (/leg curl/.test(n)) out = TRIP_ALTS.find(x => String(x[0]) === String(/leg curl/))[1];
  return out.filter(x => P_.norm(x) !== P_.norm(ex.canonical));
}
function tripBanner() { // v80: gym at the top of today's workout; editable before and during the workout. v157 (Jack, Dec 1, 2026): the per-workout Goal box is removed.
  const gl = gymList(); if (!gl.length || !S) return '';
  const cur = gymById(gymPick()) || gl[0], today = viewId === todayWid() || testOn();
  const r0 = !today && viewRows(true, true).find(x => x.workout === viewId); // v108: any unstarted workout gets the dropdown; started past ones keep the label
  if (r0) return '<div class="gymb">Gym: ' + esc(r0.gym_name) + '</div>';
  return '<div class="gymrow"><label>Gym <select id="gymsel">' + gl.map(g => '<option value="' + esc(g.id) + '"' + (g.id === cur.id ? ' selected' : '') + '>' + esc((g.icon ? g.icon + ' ' : '') + g.name) + '</option>').join('') + '</select></label></div>';
}
const fmtD = iso => new Date(iso + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
function bodyweight() { const v = parseFloat(getSetting('profile', 'bodyweight')); return v > 0 ? v : null; }
// Where the body weight came from: profile bodyweight_src ('mfp' from the MyFitnessPal export sync on the Coach computer, 'manual') and bodyweight_date.
function bwSrcText() {
  const v = bodyweight(); if (!v) return 'Not set yet.';
  const src = getSetting('profile', 'bodyweight_src'), dt = getSetting('profile', 'bodyweight_date');
  const d = dt && /^\d{4}-\d{2}-\d{2}/.test(dt) ? new Date(dt.slice(0, 10) + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';
  return src === 'mfp' ? 'From MyFitnessPal' + (d ? ', ' + d : '') : src === 'manual' ? 'Edited by you' + (d ? ', ' + d : '') : 'Entered by you';
}
function setupFor(ex) { const v = getSetting(ex.canonical, 'equipment'); return v != null ? v : (ex.setup || ''); }

// ---------- Session order, per-day exercise state, suggestions, trends, meso ----------
// ---------- Workouts (RP style): W<week>-<day>, done in order regardless of calendar date ----------
// Training days: setting profile.train_days ("monday,tuesday,..."), else Mon-Fri plus any written weekend day.
// Days without a written session still count (shown as unplanned, can be skipped), so the meso runs in order.
function trainDays() { // v168: the program's (legacy) training days. RAWDAYS has the same keys as any resolved week, so this matches the old days[d] check.
  let td = String(getSetting('profile', 'train_days') || '').toLowerCase().split(/[ ,]+/).filter(d => DAYS.includes(d));
  if (!td.length) td = DAYS.slice(0, 5);
  return DAYS.filter(d => td.includes(d) || (RAWDAYS && RAWDAYS[d]));
}
// v168: training days of one week. A week inside a block made in the block planner uses that block's days.
function trainDaysFor(w) { const s = spanOf(w); return s && s.b ? DAYS.filter(d => (s.b.days || []).includes(d)) : trainDays(); }
const PREVIEW_AHEAD = 5; // next ~5 training days after the next workout, planned days only
function isPreview(id) {
  const nx = loggableId(), p = wParse(id); if (!nx || !p || testOn() || wIndex(id) <= wIndex(nx) || !days[p.day]) return false;
  const L = workouts(), i = L.findIndex(x => x.id === nx), j = L.findIndex(x => x.id === id);
  return i >= 0 && j > i && j - i <= PREVIEW_AHEAD;
}
const canOpen = id => { const nx = loggableId(); return testOn() || !nx || wIndex(id) <= wIndex(nx) || isPreview(id); };
function openWorkout(id) {
  if (!canOpen(id)) return toast('Finish or skip ' + wLabel(loggableId()) + ' first. Workouts go in order.', 4000);
  const changed = id !== viewId;
  setView(id); sig = ''; applyState(S, true);
  if (changed) { const top = () => window.scrollTo(0, 0); top(); requestAnimationFrame(top); setTimeout(top, 60); setTimeout(top, 250); jset('coach_scroll', { p: P, day: viewId, y: 0 }); }
  return true;
}
const wParse = id => { const m = /^W(\d+)-([a-z]+)$/.exec(id || ''); return m ? { w: +m[1], day: m[2] } : null; };
const wIndex = id => { const p = wParse(id); return p ? (p.w - 1) * 10 + DAYS.indexOf(p.day) : -1; };
const mondayOf = iso => { const t = new Date(iso + 'T12:00:00'); t.setDate(t.getDate() - ((t.getDay() + 6) % 7)); return t.toISOString().slice(0, 10); };
const sundayOf = iso => { const t = new Date(iso + 'T12:00:00'); t.setDate(t.getDate() - t.getDay()); return t.toISOString().slice(0, 10); }; // Sunday of that calendar week (America/New_York when the phone is set to it)
const weekSunday = w => { const t = new Date(mesoCfg().start + 'T12:00:00'); t.setDate(t.getDate() + (Math.max(1, w) - 1) * 7); return sundayOf(t.toISOString().slice(0, 10)); }; // Sunday that starts the week numbered w
const weekdayOf = iso => DAYS[(new Date(iso + 'T12:00:00').getDay() + 6) % 7];
function weekOf(iso) { const st = new Date(mesoCfg().start + 'T12:00:00'), d = new Date(iso + 'T12:00:00'); return Math.max(1, Math.floor((d - st) / 604800000) + 1); }
// Workout of a logged set: stored id, else inferred (older rows): week from date, day from the program day containing the exercise.
function widOf(r) {
  if (r.workout && wParse(r.workout)) return r.workout;
  if (!r.date) return '';
  const n = P_.norm(r.exercise), wd = weekdayOf(r.date), td = trainDays();
  const has = d => days[d] && days[d].exercises.some(ex => keysOf(ex).has(n));
  const day = has(wd) ? wd : (td.find(has) || wd);
  return 'W' + weekOf(r.date) + '-' + day;
}
// v178 (Jack, Dec 9, 2026): Resume workout. A resumed workout keeps a small record in settings scope 'wresume' (key = workout id):
// { at: resume time in ms, open: 1 while resumed / 0 after it is finished again, dur: minutes worked before the resume (open) or the total (closed), sid: the finish record's session id }.
// While open, the finish recorded before the resume is on hold (the workout reads as not finished). Once finished again, that same finish record is kept and updated in place
// (session_edit), so there is still one finish record per workout and no second recap trigger. The closed record also supplies the total duration right away, before the edit syncs.
function resumeRec(id) {
  if (!S || !settingKeys('wresume').includes(id)) return null;
  const r = sJSON('wresume', id, null); return r && +r.at ? r : null;
}
const resumeOpen = id => { const r = resumeRec(id || viewId); return r && +r.open ? r : null; };
function sessWid(sx) { let id = sx.day; if (!wParse(id) && sx.date && DAYS.includes(sx.day)) id = 'W' + weekOf(sx.date) + '-' + sx.day; return wParse(id) ? id : ''; }
function wStatus() {
  const st = {};
  const hasR = !!S && settingKeys('wresume').length > 0;
  const add = (sx, pending) => {
    const id = sessWid(sx); if (!id) return;
    const dm = /duration_min=(\d+)/.exec(sx.notes || '');
    const ts = pending ? +sx.client_ts : Date.parse(sx.finished_at), sk = /skip/i.test(sx.notes || '');
    let dur = dm ? +dm[1] : null;
    if (hasR && !sk) { const R = resumeRec(id); if (R && ts <= +R.at) { if (+R.open) return; if (R.dur != null) dur = +R.dur; } }
    st[id] = { state: sk ? 'skipped' : 'done', at: pending ? 'pending' : sx.finished_at, ts, dur };
  };
  (S.sessions || []).forEach(x => add(x, false));
  const q = testOn() ? getRQ().concat(getQ()) : getQ();
  q.filter(x => x.profile === P && x.action === 'finish').forEach(x => add(x.session, true));
  return st;
}
// Training blocks: weeks are numbered globally (W1, W2, ...). Program blocks (profile.meso, written by Coach) are BL weeks each, deload on block week DL.
// v168 (Jack, Dec 6, 2026): blocks made in the block planner live in settings scope 'blocks' (key = block id, JSON). Each starts at a global week
// (startWeek) after the program blocks before it, runs trainingWeeks + 1 deload week, and can be ended early (endWeek, cut). Weeks after the last
// planner block fall back to program blocks again, so the app still works if no new block is made. With no planner blocks nothing changes.
const BL = () => Math.max(1, +mesoCfg().weeks || 5);
let spanMemo = null;
function blockRecs() {
  return settingKeys('blocks').map(k => { const r = jsonRecover(getSetting('blocks', k)); const v = r.v; return v && typeof v === 'object' && !Array.isArray(v) && v.id && +v.startWeek >= 1 && +v.trainingWeeks >= 1 ? v : null; })
    .filter(Boolean).sort((a, b) => a.startWeek - b.startWeek || String(a.createdAt || '').localeCompare(String(b.createdAt || '')));
}
function spans() {
  if (spanMemo) return spanMemo;
  const m = S ? mesoCfg() : { weeks: 5, deload: 5 }, L = Math.max(1, +m.weeks || 5), D = +m.deload || 0, recs = S ? blockRecs() : [], out = [];
  let w = 1, num = 1, i = 0;
  while (i < recs.length && recs[i].startWeek < 1) i++;
  while (w <= 200 && out.length < 120) {
    const b = recs[i];
    if (b && b.startWeek <= w) {
      const tw = Math.max(1, Math.min(12, +b.trainingWeeks || 6)), full = tw + 1;
      const len = b.endWeek != null ? Math.max(0, Math.min(full, +b.endWeek - w + 1)) : full;
      i++; if (!len) continue;
      out.push({ num, w0: w, len, dl: len >= full ? full : 0, tw, b }); w += len; num++; continue;
    }
    let len = L; if (b && b.startWeek < w + L) len = b.startWeek - w;
    out.push({ num, w0: w, len, dl: len === L ? D : 0, tw: (len === L && D) ? Math.max(1, D - 1) : len, legacy: true }); w += len; num++;
  }
  return (spanMemo = out);
}
function spanOf(w) { const a = spans(); for (const s of a) if (w >= s.w0 && w < s.w0 + s.len) return s; const L = BL(), D = +((S && mesoCfg().deload) || 0); const n = Math.floor((w - 1) / L); return { num: n + 1, w0: n * L + 1, len: L, dl: D, tw: D ? Math.max(1, D - 1) : L, legacy: true }; }
const blockOf = w => spanOf(w).num;
const wib = w => w - spanOf(w).w0 + 1;
const isDeload = w => { const s = spanOf(w); return !!s.dl && wib(w) === s.dl; };
const viewWeek = () => { const p = wParse(viewId); return p ? p.w : 1; };
// v148 (Jack, Nov 16, 2026): deload helpers. dlNow = the open workout is in a deload week; dlRow = a logged set from a deload week.
const dlNow = () => isDeload(viewWeek());
const dlRow = r => { const p = wParse(widOf(r)); return !!p && isDeload(p.w); };
const DL_EFFORT = 'Deload week: use your normal weight, about half the sets, easy sets with plenty in reserve. Stop with 4-5 reps left, even if you could do more. No drop sets or myo-reps.';
// v150 (Jack, Nov 20): deload reps = the best reps at the normal weight minus 4 (so 4-5 are left), never under 3 or over the range.
const dlReps = (top, lo, hi) => top > 0 ? String(Math.max(3, Math.min(hi, top - 4))) : String(lo);
// v154 (Jack, Nov 23, 2026): deload return. The first program week after a deload week eases main lifts (not isolation, not bodyweight) back in:
// about 80-85% (82.5%, snapped to real weights) of the pre-deload top working weight, for fewer reps (the bottom of the range). A week note that
// sets the target still wins. The second week back returns to normal progression, based on the pre-deload sessions (eased sets are not the basis).
const BACK_PCT = 0.825;
const isBack = w => w > 1 && !isDeload(w) && isDeload(w - 1);
const backNow = () => isBack(viewWeek());
const isMainLift = ex => !!ex && !(ex.types || []).includes('isolation') && !ex.bodyweight && !isStretch(ex) && !!(stepFor(ex) || {}).step;
const wShort = w => 'B' + blockOf(w) + ' ' + (isDeload(w) ? 'DL' : 'W' + wib(w));
function spanWorkouts(s, st) { // every workout of one block, in order; a block ended early drops its cancelled days (from its cut on)
  st = st || wStatus(); const a = [], cut = s.b && s.b.cut ? wIndex(s.b.cut) : -1;
  for (let w = s.w0; w < s.w0 + s.len; w++) for (const d of trainDaysFor(w)) { const id = 'W' + w + '-' + d; if (cut >= 0 && wIndex(id) >= cut && !st[id]) continue; a.push({ id, w, day: d, st: st[id] }); }
  return a;
}
function workoutsRaw() {
  const st = wStatus(); let L = [];
  for (const s of spans()) { L = L.concat(spanWorkouts(s, st)); if (!(L.length && L.every(x => x.st)) || s.w0 > 104) break; } // next block opens when this one is done
  return L;
}
function workouts() { return applyDoToday(workoutsRaw()); }
function loggableId() { const x = workouts().find(w => !w.st); return x ? x.id : null; }
const canLog = () => !!S && (testOn() || viewId === loggableId());
const isToday = canLog;
const naturalLoggableId = () => { const x = workoutsRaw().find(w => !w.st); return x ? x.id : null; };
// v178 (Jack, Dec 9, 2026): Edit workout. A finished workout can be put in edit mode: its Log buttons and Add exercise work, nothing else changes
// (no timer, status, duration, finish time or recap). Kept in sessionStorage so a reload keeps it; leaving the day (setView) or Done editing ends it.
const editKey = () => 'coach_editwid_' + (testOn() ? 't_' : '') + P;
const editWidGet = () => { try { return sessionStorage.getItem(editKey()) || ''; } catch (e) { return ''; } };
const editWidSet = id => { try { if (id) sessionStorage.setItem(editKey(), id); else sessionStorage.removeItem(editKey()); } catch (e) {} };
const editOn = () => !!S && !!viewId && editWidGet() === viewId && (wStatus()[viewId] || {}).state === 'done';
const logOK = () => canLog() || editOn();
const nyDate = ts => new Date(ts).toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
// Time stamp for a set added in edit mode, so it lands on that workout's own date (the backend takes the date from the time stamp and ignores one older than 3 days).
// Today's workout: now. An earlier day: just after its last set; 4 hours after it when that is still the same day, so no false "rest" is computed against the last set.
function editTs() {
  const now = Date.now(), ws = wStatus()[viewId], ts = workoutRows().map(tsOf).filter(Boolean);
  const last = ts.length ? Math.max.apply(null, ts) : (ws && ws.ts) || now;
  if (nyDate(last) === nyDate(now)) return now;
  const c = last + 4 * 3600000 + 1000;
  return Math.min(now, nyDate(c) === nyDate(last) ? c : last + 1000);
}
// v178: Resume workout shows only on a finished workout when no later workout has sets logged, is finished, or is skipped, and nothing earlier is open.
function canResume() {
  if (!S || !viewId) return { on: false, why: '' };
  const ws = wStatus()[viewId];
  if (!ws) return { on: false, why: 'Only a finished workout can be resumed' };
  if (ws.state !== 'done') return { on: false, why: 'A skipped workout cannot be resumed' };
  const L = workouts(), i = L.findIndex(x => x.id === viewId);
  if (i < 0) return { on: false, why: 'This workout is not in the current plan' };
  const st = wStatus(), idx = wIndex(viewId), withRows = new Set(viewRows(true, true).map(widOf));
  const later = L.slice(i + 1).find(x => x.st || withRows.has(x.id)) || L.find(x => x.id !== viewId && wIndex(x.id) > idx && (st[x.id] || withRows.has(x.id)));
  if (later) return { on: false, why: wLabel(later.id) + ' has already been started, so this one is closed' };
  const early = L.slice(0, i).find(x => !x.st);
  if (early) return { on: false, why: 'Finish or skip ' + wLabel(early.id) + ' first' };
  return { on: true, why: '' };
}
const hasNextWeek = w => !!w && wib(w) < spanOf(w).len && !isDeload(w);
function sessionTitle(id) {
  const p = wParse(id), d = p && days[p.day];
  if (!d || !d.title) return '';
  const s = String(d.title).replace(/\s*\(about [^)]+\)\s*$/i, '').replace(/\s+/g, ' ').trim();
  return s ? ' (' + s + ')' : '';
}
// v165: "Do this workout today" promotes an upcoming unlogged workout this week to the front of the queue
// without skipping the one that was next. Settings scope 'wqueue', key 'do_today' -> { id, week, was, at }.
// Ignored once that workout is finished or skipped. Sets still log with the workout's real id (viewId).
function doToday() {
  const v = sJSON('wqueue', 'do_today', null);
  if (!v || !v.id || !wParse(v.id) || wStatus()[v.id]) return null;
  return v;
}
function applyDoToday(list) {
  const v = doToday(); if (!v) return list;
  const L = list.slice();
  const iFirst = L.findIndex(x => x.id === v.id);
  if (iFirst < 0 || L[iFirst].st) return list;
  const iNext = L.findIndex(x => !x.st);
  if (iNext < 0 || iFirst === iNext) return L;
  const [item] = L.splice(iFirst, 1);
  L.splice(iFirst < iNext ? iNext - 1 : iNext, 0, item);
  return L;
}
function nextAfterId() {
  const v = doToday(); if (!v) return null;
  const L = workouts(), i = L.findIndex(x => x.id === v.id);
  const n = L.slice(i + 1).find(x => !x.st);
  return n ? n.id : (v.was && !wStatus()[v.was] && v.was !== v.id ? v.was : null);
}
function doTodayLogs(id) {
  const wid = id || (doToday() && doToday().id);
  return !!(wid && viewRows(true, true).some(r => widOf(r) === wid));
}
function canDoToday() {
  if (!S || !viewId || wStatus()[viewId] || !days[dayKey]) return false;
  const nx = naturalLoggableId(); if (!nx || nx === viewId) return false;
  const p = wParse(viewId), n = wParse(nx);
  if (!p || !n || p.w !== n.w || wIndex(viewId) <= wIndex(nx)) return false;
  return !doToday() || doToday().id !== viewId;
}
function canUndoDoToday() { const v = doToday(); return !!(v && v.id === viewId && !doTodayLogs(viewId)); }
async function confirmDoToday() {
  if (!canDoToday()) return;
  const nx = naturalLoggableId(), week = wParse(viewId).w;
  let body = 'This becomes today\'s workout so you can log it now. ' + wLabel(nx) + sessionTitle(nx) + ' stays next after it (it is not skipped). This swap is for this week only.';
  if (hasNextWeek(week)) body += ' Next week goes back to the normal order.';
  if (!(await askBox({ title: 'Do ' + wLabel(viewId) + ' today?', body, ok: 'Do it today' }))) return;
  if (!putJSON('wqueue', 'do_today', { id: viewId, week, was: nx, at: new Date().toISOString() }, { what: 'workout order' })) return;
  sig = ''; applyState(S, true);
}
function undoDoToday() {
  if (!canUndoDoToday()) return doTodayLogs() ? toast('Undo is only available before anything is logged.') : null;
  const was = (doToday() || {}).was;
  putSetting('wqueue', 'do_today', '');
  sig = ''; applyState(S, true);
  toast(was ? 'Back to the normal order. ' + wLabel(was) + ' is next.' : 'Back to the normal order.');
}
function setView(id) { viewId = id; const p = wParse(id); dayKey = p ? p.day : dayKey; if (editWidGet() && editWidGet() !== id) editWidSet(''); /* v178: leaving the day ends edit mode */ }
// Full day name ('Week 2 Monday'); short=true gives 'Week 2 Mon' for tight spots (the Last time line on cards).
const wLabel = (id, short) => { const p = wParse(id); return p ? (isDeload(p.w) ? 'Deload' : 'Week ' + wib(p.w)) + ' ' + p.day[0].toUpperCase() + (short ? p.day.slice(1, 3) : p.day.slice(1)) : id; };
// One-time move of old date-based keys (v7-v10) to workout ids.
function migrateKeys(obj) {
  let ch = false;
  Object.keys(obj).forEach(scope => Object.keys(obj[scope] || {}).forEach(k => {
    let m = /^(.*):(\d{4}-\d{2}-\d{2})$/.exec(k), nk = null;
    if (m) nk = m[1] + ':W' + weekOf(m[2]) + '-' + weekdayOf(m[2]);
    else if ((m = /^(\d{4}-\d{2}-\d{2})\|([a-z]+)$/.exec(k))) nk = 'W' + weekOf(m[1]) + '-' + m[2];
    if (nk) { if (obj[scope][nk] == null) obj[scope][nk] = obj[scope][k]; delete obj[scope][k]; ch = true; }
  }));
  return ch;
}
const dayKeyOf = () => viewId;
function baseCards() { const d = days[dayKey]; return d ? d.exercises : []; }
// ---------- Replace exercise: per workout (swap:<wid>) or rest of block (bswap:B<n> = {to, from}) ----------
let LIB = [], swapMemo = {};
function swapInfo(base) {
  const w = getSetting(base.canonical, 'swap:' + viewId);
  if (w) return idOf(w) === idOf(base.canonical) ? null : { to: w, scope: 'workout' };
  let v = sJSON(base.canonical, 'bswap:B' + blockOf(viewWeek()), null);
  if (v && v.to && idOf(v.to) !== idOf(base.canonical) && wIndex(viewId) >= wIndex(v.from)) return { to: v.to, scope: 'block', from: v.from };
  return null;
}
// v115: exercises Jack creates in the app, classified by equipment and body part. Settings scope 'custom_ex', key = normalized name -> JSON {name, equip, muscles, rest_muscle, types}.
function customDefs() { const s = (S && S.settings && S.settings.custom_ex) || {}, pq = pendingSet().custom_ex || {}, l = localSet().custom_ex || {}; return Object.values(Object.assign({}, s, pq, l)).map(v => { try { return JSON.parse(v); } catch (e) { return null; } }).filter(c => c && c.name); }
// v182: give each library row its ID and apply renames from EX_RENAME. A former name becomes an alias, so plans and logs that say it still match.
function libIds(lib) {
  (lib || []).forEach(e => {
    const id = xidFor(e.name), nm = EX_NAMES[id]; e.id = id;
    const al = (nm && P_.norm(nm) !== P_.norm(e.name) ? [e.name] : []).concat(EX_FORMER[id] || [], EX_ADDAL[id] || []);
    if (nm) e.name = nm;
    e.aliases = (e.aliases || []).concat(al.filter((a, i) => P_.norm(a) !== P_.norm(e.name) && al.findIndex(x => P_.norm(x) === P_.norm(a)) === i && !(e.aliases || []).some(x => P_.norm(x) === P_.norm(a))));
    const keys = new Set(e.keys || []); [e.name].concat(e.aliases).forEach(a => { keys.add(P_.norm(a)); keys.add(P_.norm(P_.stripParens(a))); }); e.keys = [...keys];
  });
  return lib;
}
// v182: a library or built-in row matches only by its own name or former name, not by an alias.
const libExact = n => { const k = P_.norm(n); return LIB.some(e => P_.norm(e.name) === k) || Object.values(EX_FORMER).some(a => a.some(x => P_.norm(x) === k)) || (window.CoachExList || []).some(e => P_.norm(e.name) === k); };
function catalog() { // his library first, then the built-in list, then his own created exercises
  const out = [], seen = new Set();
  LIB.forEach(e => { seen.add(P_.norm(e.name)); out.push({ id: e.id || xidFor(e.name), name: e.name, aliases: e.aliases, muscles: e.muscles, rest_muscle: e.rest_muscle, equip: e.equip || '', types: e.types, video: e.video, mine: true }); });
  (window.CoachExList || []).forEach(e => { if (!seen.has(P_.norm(e.name)) && !P_.lookup(LIB, e.name)) { seen.add(P_.norm(e.name)); const id = xidFor(e.name), nm = EX_NAMES[id]; // v183: a rename applies to the built-in list too, and the old names stay searchable
    if (nm && P_.norm(nm) !== P_.norm(e.name)) { seen.add(P_.norm(nm)); const al = [e.name].concat(EX_FORMER[id] || [], EX_ADDAL[id] || [], e.aliases || []); out.push(Object.assign({ video: '' }, e, { id, name: nm, aliases: al.filter((a, i) => P_.norm(a) !== P_.norm(nm) && al.findIndex(x => P_.norm(x) === P_.norm(a)) === i) })); } else out.push(Object.assign({ video: '' }, e, { id })); } });
  customDefs().forEach(e => { if (!seen.has(P_.norm(e.name)) && !libExact(e.name)) { // v182: his own exercise stays separate even if its name is another exercise's alias ('Butterfly Machine')
    seen.add(P_.norm(e.name)); out.push({ id: e.id || xidFor(e.name), name: e.name, aliases: (EX_FORMER[e.id || xidFor(e.name)] || []).slice(), muscles: e.muscles || '', rest_muscle: e.rest_muscle || '', equip: e.equip || '', types: e.types || [], video: '', mine: true, created: true }); } });
  return out;
}
// v183: program, swapped and added exercises show the name he gave them. The card title is ex.canonical, so it follows the rename here.
function renameCanon(days) { try { Object.values(days || {}).forEach(d0 => [d0].concat((d0 && d0.variants) || []).forEach(d => ((d && d.exercises) || []).concat((d && d.wblock) || []).forEach(ex => { if (!ex || !ex.canonical) return; const nm = nameOf(idOf(ex.canonical)); if (nm && nm !== ex.canonical) ex.canonical = nm; }))); } catch (e) { console.warn('canon', e); } return days; }
const enrichR = (d, lib) => renameCanon(P_.enrich(d, lib));
function catFind(name) { const n = P_.norm(name), cat = catalog(); if (isXid(name)) { const e = cat.find(c => c.id === name); if (e) return e; } return cat.find(c => P_.norm(c.name) === n) || cat.find(c => (c.aliases || []).some(a => P_.norm(a) === n)) || null; } // v182: an exact name wins over another exercise's alias
// v147: a replacement can keep its own rest from the library cue or setup (Cable Preacher Curl is Rest 2 min)
// instead of the inherited slot rest.
function libRestOf(name) {
  const e = P_.lookup(LIB, name); if (!e) return null;
  const n = P_.parseNote([e.setup, e.cue].filter(Boolean).join('. '));
  return n.rest_target_sec ? n : null;
}
function swappedEx(base, si) {
  const k = viewId + '|' + base.canonical + '|' + si.to;
  if (swapMemo[k]) return swapMemo[k];
  // v113: the replacement keeps only the slot's set count, effort and rest. Per-arm wording, weights, cues and tips belong to the old exercise.
  const SIDE_RE = /\s*\b(per (arm|leg|side|hand)|each (arm|leg|side)|(single|one)[ -](arm|leg|hand)(ed)?)\b/gi;
  const bn = base.note || {}, sets = String(bn.sets || '').replace(SIDE_RE, '').replace(/\s+at\s+[\d.]+\s*(lbs?|pounds?)?\b.*$/i, '').trim();
  const own = libRestOf(si.to), rest = (own && own.rest) || bn.rest || '';
  const det = [sets, bn.failure || '', rest].filter(Boolean).join('. ').replace(SIDE_RE, '');
  const d = oneArmDays(enrichR({ x: { exercises: [{ n: base.n, name: si.to, full_name: si.to, details: det, note: P_.parseNote(det) }] } }, LIB)), ex = d.x.exercises[0];
  const c = catFind(si.to);
  if (c && c.created) { ex.canonical = c.name; ex.muscles = c.muscles; ex.rest_muscle = c.rest_muscle || ex.rest_muscle; ex.types = c.types; ex.equip = c.equip; ex.match_keys = [P_.norm(c.name)]; ex.video = ''; }
  else if (c && !ex.muscles) { ex.canonical = c.name; ex.muscles = c.muscles; ex.rest_muscle = c.rest_muscle; ex.types = c.types; ex.equip = c.equip; ex.match_keys = [P_.norm(c.name)].concat((c.aliases || []).map(P_.norm)); ex.video = c.video || ''; }
  ex.swappedFrom = base.canonical; ex.swapScope = si.scope; ex.base = base;
  return (swapMemo[k] = ex);
}
// Added exercises: settings scope 'adds', key 'w:<wid>' (this workout) or 'b:B<n>:<day>' (rest of block from 'from') -> JSON [{name, at, from}]
function readAdds(k) { return sJSON('adds', k, []).filter(a => a && a.name); }
const addKey = scope => scope === 'block' ? 'b:B' + blockOf(viewWeek()) + ':' + dayKey : 'w:' + viewId;
function addsFor() {
  if (!days[dayKey]) return [];
  const have = new Set(baseCards().map(b => idOf(b.canonical))), out = [];
  readAdds(addKey('block')).filter(a => !a.from || wIndex(viewId) >= wIndex(a.from)).concat(readAdds(addKey('workout'))).forEach(a => { const n = idOf(a.name); if (!have.has(n)) { have.add(n); out.push(a); } });
  return out;
}
function addedEx(name, i, det) {
  const k = 'add|' + viewId + '|' + name + '|' + (det || ''); if (swapMemo[k]) return swapMemo[k];
  const c = catFind(name), nm = c ? c.name : name;
  const p = enrichR(P_.parseProgram('## W\n### Addday: added\n' + (90 + i) + '. ' + nm + ': ' + String(det || '3 x 10-15. Rest 1.5 min.').replace(/[\r\n]+/g, ' ') + '\n'), LIB); oneArmDays(p); const ex = p.addday.exercises[0];
  if (c && c.created) { ex.canonical = c.name; ex.muscles = c.muscles; ex.rest_muscle = c.rest_muscle || ex.rest_muscle; ex.types = c.types; ex.equip = c.equip; ex.match_keys = [P_.norm(c.name)]; ex.video = ''; } // v182
  else if (c && !ex.muscles) { ex.canonical = c.name; ex.muscles = c.muscles; ex.rest_muscle = c.rest_muscle; ex.types = c.types; ex.equip = c.equip; ex.match_keys = [P_.norm(c.name)].concat((c.aliases || []).map(P_.norm)); ex.video = c.video || ''; }
  ex.added = true;
  return (swapMemo[k] = ex);
}
// Deleted exercises: settings scope 'deletes', key 'B<n>:<day>' -> JSON [{name: slot name, from: wid, at}].
// Hidden from 'from' onward in the block (done workouts included). A card with sets logged in that workout stays.
const slotOf = ex => ex.base ? ex.base.canonical : ex.canonical;
// v119 (B): one row per removal, key 'B<n>:<day>|<slot>' (rest of block) or 'B<n>:<day>|<slot>|<wid>' (this workout only), merged with the legacy list cell.
// A row {name, off: true} cancels a legacy entry. Removals are never rewritten as a list again.
const delPrefix = () => 'B' + blockOf(viewWeek()) + ':' + dayKey;
const h36 = t => { let h = 2166136261; for (const c of String(t)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36); };
const delKey = (slot, only) => delPrefix() + '|' + h36(P_.norm(slot)) + (only ? '|' + only : ''); // the backend keeps keys to 40 characters, so the slot is hashed; the name lives in the value
function readDeletes() {
  const p = delPrefix(), m = new Map(), id = a => idOf(a.name) + '|' + (a.only || '');
  sJSON('deletes', p, []).filter(a => a && a.name).forEach(a => m.set(id(a), a));
  settingKeys('deletes').filter(k => k.indexOf(p + '|') === 0).sort().forEach(k => { const r = jsonRecover(getSetting('deletes', k)); const a = r.v; if (!a || !a.name) return; if (a.off) m.delete(id(a)); else m.set(id(a), a); });
  return [...m.values()];
}
function unDelete(slot, only) { // explicit un-remove: clears just that one row (or cancels a legacy entry with an off row)
  const k = delKey(slot, only), inLegacy = sJSON('deletes', delPrefix(), []).some(a => a && idOf(a.name) === idOf(slot) && (a.only || '') === (only || ''));
  if (inLegacy) return putJSON('deletes', k, { name: slot, off: true, only: only || undefined, at: new Date().toISOString() }, { what: 'removals' });
  putSetting('deletes', k, '');
  exScopes(slot).slice(1).forEach(n => { const ok = delKey(n, only); if (ok !== k && getSettingRaw('deletes', ok) != null) putSetting('deletes', ok, ''); }); // v182: a removal saved under an old name
  return true;
}
function applyDeletes(list) {
  const del = new Set(readDeletes().filter(a => a.only ? a.only === viewId : (!a.from || wIndex(viewId) >= wIndex(a.from))).map(a => idOf(a.name)));
  if (!del.size) return list;
  return list.filter(ex => !del.has(idOf(slotOf(ex))) || rowsFor(ex, true).length);
}
// v144 rule (Jack, Nov 11, 2026): the same exercise never appears twice in one workout. A replacement that lands on an exercise the
// workout already has is ignored (that slot shows its own exercise again); a repeat that is still left is dropped, keeping the first card.
// Cause of the W5 Wednesday double Glute Master: a W1 rest-of-block swap Leg press -> Glute Master kept applying after Week 4 added Glute Master as its own slot.
function noDupes(list) {
  const key = ex => P_.norm(ex.canonical), plain = new Set(list.filter(ex => !ex.swappedFrom).map(key)), seen = new Set(), out = [];
  list.forEach(ex => {
    let x = ex; if (x.swappedFrom && plain.has(key(x)) && x.base) x = x.base;
    const k = key(x); if (seen.has(k)) return; seen.add(k); out.push(x);
  });
  return out;
}
function cardsFor() {
  let added = []; try { added = addsFor().map((a, i) => { const b = addedEx(a.name, i, a.details), si = swapInfo(b); return si ? swappedEx(b, si) : b; }); } catch (e) { console.warn('adds', e); }
  let base = noDupes(baseCards().map(b => { const si = swapInfo(b); return si ? swappedEx(b, si) : b; }).concat(added)); let ord = null;
  try { base = applyDeletes(base); } catch (e) { console.warn('deletes', e); }
  ord = sJSON('order', dayKeyOf(), []); // v131: a null fallback made sJSON reject every saved array, so a dropped card snapped back
  if (!Array.isArray(ord) || !ord.length) return base;
  const pos = ex => { const at = n => ord.findIndex(o => idOf(o) === idOf(n)); let i = at(ex.canonical); if (i < 0 && ex.swappedFrom) i = at(ex.swappedFrom); return i < 0 ? 999 + base.indexOf(ex) : i; }; // v182: old names in a saved order still match
  return base.slice().sort((a, b) => pos(a) - pos(b));
}
const dayVal = (ex, k) => getSetting(ex.canonical, k + ':' + viewId);
function setDayVal(ex, k, v) {
  putSetting(ex.canonical, k + ':' + viewId, v); sig = ''; applyState(S, false);
  if (k === 'skip' || k === 'extra') refreshRestFromLast();
  else if (k === 'wadd' || k === 'wskip') {
    // Keep elapsed rest, but point the running timer at whichever warm-up or working set is now next.
    const last = recentLast(), t = getT();
    if (!editOn() && last && t && !t.hidden && isWarm(last) && !wbOf(last) && keysOf(ex).has(P_.norm(last.exercise)) && keysOf(ex).has(P_.norm(t.exercise))) refreshRestFromLast();
  }
}
function plannedCount(ex) { const b = ex.planned_sets || 3; return Math.max(0, (isDeload(viewWeek()) ? Math.ceil(b / 2) : b) + (+dayVal(ex, 'extra') || 0) - (+dayVal(ex, 'skip') || 0)); }
function repRange(ex) { const m = (ex.note.sets || '').match(/x\s*(\d+)(?:\s*-\s*(\d+))?/i); if (m) return [+m[1], +(m[2] || m[1])]; const p1 = ex.note.plan && ex.note.plan[1]; return p1 && p1.lo ? [p1.lo, p1.hi] : [8, 12]; }
const LOWER = /quad|hamstring|glute|leg|calf|calves|adductor|abductor/i;
const FAIL = ['technical', 'true', 'drop set', 'myo-reps'];
function lastSession(ex, before) {
  let rs = rowsFor(ex, false); if (before) rs = rs.filter(r => wIndex(widOf(r)) < wIndex(before)); // v132: before = an earlier session (stall check)
  // v106: setting <exercise> nobasis = comma list of workout ids whose sets are not used as the basis for later estimates (e.g. order swapped that day).
  const nb = String(getSetting(ex.canonical, 'nobasis') || '').split(',').map(x => x.trim()).filter(Boolean);
  if (nb.length) { const k = rs.filter(r => !nb.includes(widOf(r))); if (k.length) rs = k; }
  if (!rs.length) return null;
  if (!isDeload(viewWeek())) { const nd = rs.filter(r => { const p = wParse(widOf(r)); return !p || !isDeload(p.w); }); if (nd.length) rs = nd; }
  // v139: the basis is picked from the recent history (up to 6 sessions), not blindly the newest one.
  const by = {}; rs.forEach(r => { const w = widOf(r); (by[w] = by[w] || []).push(r); });
  if (!isDeload(viewWeek()) && !backNow() && isMainLift(ex)) { // v154: eased first-week-back sessions (settled under 90% of the best earlier one) are not the basis
    const ks = Object.keys(by).sort((x, y) => wIndex(x) - wIndex(y)); let best = 0; const drop = [];
    ks.forEach(k => { const p = wParse(k), sw = settled(by[k].filter(r => !isWarm(r))) || 0; if (p && isBack(p.w) && best > 0 && sw < best * 0.9) drop.push(k); else if (!(p && isDeload(p.w))) best = Math.max(best, sw); });
    if (drop.length && drop.length < ks.length) drop.forEach(k => delete by[k]);
  }
  const sess = Object.keys(by).sort((x, y) => wIndex(y) - wIndex(x)).slice(0, HIST_N).map(w => ({ date: w, rows: by[w] }));
  const pick = basisOf(sess);
  return Object.assign({ date: sess[pick.i].date, rows: sess[pick.i].rows }, pick.skipped ? { skipped: pick.skipped } : {});
}
// v139 (Jack, Nov 10, 2026): suggestions use the whole recent history (last 4-6 sessions; free weights across gyms, machines per gym via rowsFor).
// Effort weighting: a session whose working sets all went to true or technical failure counts fully (1); a submaximal one counts half (0.5),
// because sets short of failure can understate strength. One-off rule: when the newest session's settled weight is more than 10% under the
// effort-weighted median of the prior (up to) 3 sessions, it is treated as a one-off and the basis is the most recent normal session, unless
// (a) the lighter weight repeats two sessions in a row, (b) it went to failure at the same gym as the sessions before it (a real drop), or
// (c) he is training at that same lighter gym again today (its limits apply). Example: seated DB OHP 70 (Oct 13, Oct 20, Nov 3), then
// 50 x 11, 10, 10 at the Hotel gym (Nov 7) = 29% under 70 at a different gym, so Nov 3 (70 x 7, 7, 7) is the basis and the stall rule gives 70 x 8.
const HIST_N = 6, ONEOFF = 0.10;
const failRow = r => !!r.failure_type && r.failure_type !== 'not to failure' && r.failure_type !== 'warm-up';
function sessInfo(s) { const sw = settled(s.rows), at = s.rows.filter(r => num(r.load) === sw), fail = at.length > 0 && at.every(failRow); let g = 'home', gn = ''; try { const x = gymParse(s.rows[0]); g = x.gym_id; gn = x.gym_name || ''; } catch (e) {} return { sw, fail, eff: fail ? 1 : 0.5, gym: g, gymName: gn }; }
function wMedian(list) { // effort-weighted median of [{v, w}]
  const l = list.filter(x => x.v > 0).sort((a, b) => a.v - b.v), tot = l.reduce((a, x) => a + x.w, 0); if (!l.length) return null;
  let acc = 0; for (const x of l) { acc += x.w; if (acc >= tot / 2 - 1e-9) return x.v; } return l[l.length - 1].v;
}
function basisOf(sess) {
  if (sess.length < 2) return { i: 0 };
  const inf = sess.map(sessInfo), n0 = inf[0], prior = inf.slice(1, 4).filter(x => x.sw > 0);
  if (!(n0.sw > 0) || !prior.length) return { i: 0 };
  const med = wMedian(prior.map(x => ({ v: x.sw, w: x.eff })));
  if (!(med > 0) || !(n0.sw < med * (1 - ONEOFF))) return { i: 0 };
  if (inf[1].sw > 0 && inf[1].sw <= n0.sw * (1 + ONEOFF)) return { i: 0 }; // (a) the session before was just as light
  let here = null; try { here = curGymId(); } catch (e) {}
  if (here != null && n0.gym === here && inf[1].gym !== here) return { i: 0 }; // (c) back at the lighter gym
  if (n0.fail && n0.gym === inf[1].gym) return { i: 0 }; // (b) to failure where he usually trains = a real drop
  const i = inf.findIndex((x, k) => k > 0 && x.sw >= med * (1 - ONEOFF)); if (i < 1) return { i: 0 };
  return { i, skipped: { date: sess[0].date, day: sess[0].rows[0].date, w: n0.sw, gym: n0.gymName || (n0.gym === 'home' ? '' : n0.gym), fail: n0.fail, med } };
}
const skipTxt = k => k ? wLabel(k.date, true) + (k.gym ? ' at ' + k.gym : '') + ' (' + k.w + ' lbs) was a lighter one-off, so it is skipped.' : '';
const r5 = (w, step) => Math.max(step, Math.round(w / step) * step);
const EQ_F = { barbell: 1, hexbar: 1, ez: 1, smith: 1, dumbbell: 0.38, machine: 0.9, machine_plate: 0.9, machine_assisted: 0.9, cable: 0.45 };
const eqFactor = ex => EQ_F[equipType(ex)] || 0.8;
// Overload step sized to the equipment. Barbell steps are plate pairs (2 x 2.5 = 5, 2 x 5 = 10).
function stepFor(ex) {
  const e = equipType(ex), lower = LOWER.test(ex.rest_muscle + ' ' + ex.muscles), iso = (ex.types || []).includes('isolation');
  if (e === 'bodyweight' || e === 'bodyweight_loadable' || ex.bodyweight) return { step: 0, unit: 1, txt: '' };
  if (e === 'dumbbell') return { step: 5, unit: 5, txt: ' (next dumbbell)' };
  if (PLATE_T[e]) return lower || e === 'hexbar' ? { step: 10, unit: 5, txt: ' (2 x 5 plates)' } : { step: 5, unit: 5, txt: ' (2 x 2.5 plates)' };
  if (e === 'cable') return { step: 5, unit: 2.5, txt: '' };
  return iso ? { step: 5, unit: 5, txt: '' } : lower ? { step: 15, unit: 5, txt: '' } : { step: 10, unit: 5, txt: '' };
}
const num = v => { const x = parseFloat(v); return isFinite(x) ? x : null; };
// v132 (Jack, Nov 3): weight targets snap to what the gym really has. Per-gym data: profile gyms[].steps = { dumbbell: [5, 10, 12.5, ...] or 5, machine: 5, cable: 2.5, ... }.
// Per-exercise setup text can say 'stack 7.5' or 'steps 2.5'. Else defaults: dumbbells in 5 lb steps, plates in pairs, stacks by the type's unit.
function weightSteps(ex) {
  const e = equipType(ex), su = String(setupFor(ex) || ''), m = /\b(?:stack|steps?|increments?)\s*(?:of\s*)?(\d+(?:\.\d+)?)/i.exec(su);
  if (m && +m[1] > 0) return +m[1];
  let g = null; try { g = gymById(gymPick()); } catch (x) {}
  const gs = g && g.steps && (g.steps[e] != null ? g.steps[e] : /^machine/.test(e) ? g.steps.machine : null);
  if (Array.isArray(gs) && gs.length) return gs.map(Number).filter(x => x > 0).sort((a, b) => a - b);
  if (+gs > 0) return +gs;
  return e === 'dumbbell' ? 5 : (stepFor(ex).unit || 5);
}
// v144 (Jack, Nov 11, 2026): an odd weight he has logged on an exercise (e.g. 128 on a machine whose stack goes by 5) is a real weight for that
// exercise, on any equipment. It is kept as is, and the usual jump from it stays valid (128 -> 133). Default steps still apply otherwise.
function oddLoads(ex) {
  if (!ex) return []; let rs = []; try { rs = rowsFor(ex, false).concat(rowsFor(ex, true)); } catch (e) { return []; }
  const k = rs.length + '|' + viewId + '|' + ex.canonical; if (oddLoads.k === k && oddLoads.s === S) return oddLoads.v;
  const st = weightSteps(ex), v = [...new Set(rs.map(r => num(r.load)).filter(x => x > 0))].filter(x => Array.isArray(st) ? !st.includes(x) : Math.abs(x / st - Math.round(x / st)) > 1e-6);
  oddLoads.k = k; oddLoads.s = S; oddLoads.v = v; return v;
}
function snapW(ex, w, dir, gridOnly) {
  if (!(w > 0)) return w;
  const g = snapGrid(ex, w, dir); if (gridOnly) return g;
  const odd = oddLoads(ex); if (!odd.length) return g;
  if (odd.some(x => Math.abs(x - w) < 1e-6)) return w;
  const st = weightSteps(ex), cand = [g].concat(odd);
  if (!Array.isArray(st)) odd.forEach(o => { const k = (w - o) / st; [Math.floor(k), Math.ceil(k)].forEach(n => { const v = +(o + n * st).toFixed(2); if (v > 0) cand.push(v); }); });
  const pool = dir > 0 ? cand.filter(v => v >= w - 1e-6) : dir < 0 ? cand.filter(v => v <= w + 1e-6) : cand;
  if (!pool.length) return g;
  return pool.sort((a, b) => Math.abs(a - w) - Math.abs(b - w) || a - b)[0];
}
function snapGrid(ex, w, dir) { // nearest real weight (ties go lighter); dir 1 = next one at or above, -1 = at or below
  const st = weightSteps(ex); if (!(w > 0)) return w;
  if (Array.isArray(st)) { const up = st.find(x => x >= w), dn = [...st].reverse().find(x => x <= w); if (dir > 0) return up != null ? up : st[st.length - 1]; if (dir < 0) return dn != null ? dn : st[0]; if (up == null) return dn; if (dn == null) return up; return up - w < w - dn ? up : dn; }
  const k = w / st, r = dir > 0 ? Math.ceil(k - 1e-9) : dir < 0 ? Math.floor(k + 1e-9) : Math.ceil(k - 0.5 - 1e-9);
  return Math.max(st, +(r * st).toFixed(2));
}
function smallerJump(ex, w) { // the next real weight above w when it is a smaller jump than the usual step, else null
  const st = weightSteps(ex), nx = Array.isArray(st) ? st.find(x => x > w) : null, step = stepFor(ex).step || 5;
  if (nx != null && nx - w < step) return nx; if (!Array.isArray(st) && st < step) return +(w + st).toFixed(2); return null;
}
// Test-mode only hook for the headless equipment tests (no data, no writes).
if (testOn()) window.__coachT = { basisOf: s => basisOf(s), barUnit, setBarUnit, barTxt, get days() { return days; }, get viewId() { return viewId; }, open: id => openWorkout(id), equipType, plateT, plateLine, barWeight, warmFor: (ex, l) => warmFor(ex, l || [ex]), stepFor, eqFactor, eqOf: c => eqOf(c), platesFor, techFor: d => techFor({ canonical: 'zz test', details: d }), tqShow, tipsFor, tipShow, cardsFor, plannedCount, warmRepPlan, suggest: (ex, i) => suggest(ex, i), evenArms, isBack, isMainLift, get S() { return S; }, rerender: () => { sig = ''; render(); }, dragging: () => !!drag, nextTarget, warmupRestOf, coachWarm, warmRowsToday, isWarm, estAt, brzyckiRepsAt, clampEstReps, wStatus, loggableId, wLabel, wmItems, canDeleteDay, deleteWorkout, removePlanSlot, removePlanned, workoutRows, canLog, askDelete, wblockOn, wblockRows, wblockOf, addWblock, deleteWblock, programWblock, primerInBlock, primerOf, toggleWblock, duplicateWblockRow, removeWblockRow, wbOf, isFirstEx, doToday, naturalLoggableId, loggableId, canDoToday, canUndoDoToday, confirmDoToday, undoDoToday, hasNextWeek, nextAfterId, sessionTitle };
// Per-side reps stay per side. Main reps is 'L/R' when sides differ; math uses the weaker side.
const sideReps = r => { const L = parseInt(r.left_reps, 10), Rr = parseInt(r.right_reps, 10); return { L: isFinite(L) ? L : null, R: isFinite(Rr) ? Rr : null }; };
function repN(r) { const s = sideReps(r), v = [s.L, s.R].filter(x => x != null); return v.length ? Math.min.apply(null, v) : (parseInt(r.reps, 10) || 0); }
const plus1 = (n, hi) => n == null ? null : String(Math.min(hi, n + 1));
// Settled weight: the load used most, ties go to the heavier one (ramp 20, 30, 30 -> 30; 165, 165, 155 -> 165).
function settled(rows) {
  const c = {}; rows.forEach(r => { const w = num(r.load); if (w != null) c[w] = (c[w] || 0) + 1; });
  const ks = Object.keys(c).map(Number); if (!ks.length) return null;
  return ks.sort((a, b) => c[b] - c[a] || b - a)[0];
}
// program.md "Keep the settled weight": no auto weight increase next week (settled weight on every set, aim +1 rep).
const holdW = ex => /keep the settled weight/i.test((ex.details || '') + ' ' + (ex.full_name || ''));
// Coach plan per working set (program.md 'Top set: 245 x 3-5', 'Back-offs: 2 x 6-8 at 88% of the top set', 'Set 2: ...').
// A set with a coach weight gets that weight (relative ones from the ACTUAL logged reference set), never 'follow your last set'.
// Week-specific notes ('## Week N notes' in program.md) for this card in the open week: [{text, plan}]. Day-level ones have no exercise name.
function weekNotesFor(ex) {
  const all = (RAWDAYS && RAWDAYS._weekNotes) || [], w = viewWeek(); if (!ex) return all.filter(n => n.w === w && !n.name && (!n.day || n.day === dayKey));
  const keys = keysOf(ex); // v113: a replaced exercise gets only its own week notes, not the old exercise's
  const r = all.filter(n => n.w === w && n.name && (!n.day || n.day === dayKey) && (keys.has(n.key) || keys.has(n.key2)));
  return oneArm(ex) ? r.map(n => Object.assign({}, n, { text: uniTxt(ex, n.text) })) : r; // v135: one-arm week notes say myo-reps
}
// The coach's per-set plan for this week: program plan, with week-note plans ('Start at 160') filling or overriding sets.
function planFor(ex) {
  let plan = ex.note && ex.note.plan ? Object.assign({}, ex.note.plan) : null;
  weekNotesFor(ex).forEach(n => { if (n.plan) plan = Object.assign(plan || {}, n.plan); });
  return plan;
}
// v191 (Jack, Dec 28, 2026): Monday bench from Week 12 is a top set of 225 x 6-7 plus 2 back-offs of 6-8 at 92% of the top set.
// The coach plan weight is fixed text, so progression is applied here: walk the earlier sessions on this plan (Week 12 on, not deload,
// not the eased first week back). After a session where all three working sets reached the top of their ranges (7, 8, 8), add 5 lb.
// Otherwise keep the weight, except the v188 rule: a session whose best working set fell below 5 reps steps down one increment.
function benchPlanShift(ex, plan) {
  const t = plan && plan[1];
  if (!t || t.label !== 'top set' || +t.load !== 225 || +t.lo !== 6 || +t.hi !== 7 || !plan[2] || plan[2].pct == null) return 0;
  let rows = []; try { rows = rowsFor(ex, false); } catch (e) { return 0; }
  const by = {};
  rows.forEach(r => { const id = widOf(r), p = wParse(id); if (!p || p.w < 12 || p.w >= viewWeek() || isDeload(p.w) || isBack(p.w)) return; (by[id] = by[id] || []).push(r); });
  const ids = Object.keys(by).sort((a, b) => wIndex(a) - wIndex(b));
  const step = Math.max(2.5, (stepFor(ex) || {}).step || 5);
  let shift = 0;
  ids.forEach(id => {
    const sets = by[id].filter(r => !isWarm(r)); if (!sets.length) return;
    const hit = sets.length >= 3 && [1, 2, 3].every(k => { const hi = plan[k] && plan[k].hi; return hi && (repN(sets[k - 1]) || 0) >= hi; });
    const best = Math.max(0, ...sets.map(r => repN(r) || 0));
    if (hit) shift += step; else if (best > 0 && best < 5) shift -= step;
  });
  return shift;
}
function coachPlan(ex, idx) {
  if (isStretch(ex)) return null;
  // v148 (Jack, Nov 16): on a deload the program's normal-week plan is skipped, but a week note ('Use 50 lbs') still sets the prefill, so it matches the This week box.
  const dl = dlNow(); let plan = null;
  if (dl || (backNow() && isMainLift(ex))) weekNotesFor(ex).forEach(n => { if (n.plan) plan = Object.assign(plan || {}, n.plan); }); else plan = planFor(ex); // v154: first week back, only a week note overrides the ease-back target
  if (plan && plan[1] && !dl && !(backNow() && isMainLift(ex))) { // v191: bench plan progression
    const sh = benchPlanShift(ex, plan);
    if (sh && plan[1].load != null) { plan = Object.assign({}, plan); plan[1] = Object.assign({}, plan[1], { load: Math.max(45, +plan[1].load + sh) }); }
  }
  const p = plan && plan[idx + 1]; if (!p) return null;
  const today = rowsFor(ex, true), rr = p.lo && p.hi && p.lo !== p.hi ? p.lo + '-' + p.hi : p.hi ? String(p.hi) : '';
  let reps = p.hi ? String(p.hi) : '';
  if (p.load != null) {
    if (!reps) { const b = suggestNext(ex, idx); reps = b && num(b.load) === p.load && b.reps ? String(b.reps) : String(repRange(ex)[0]); }
    const what = p.label === 'drop' ? 'Use ' + p.load + ' lbs and get ' + (p.hi || reps) + '. This week\'s plan.' : (p.label === 'start' || p.label === 'use') ? 'Use ' + p.load + ' lbs. This week\'s plan.' : 'Use ' + p.load + ' lbs for ' + (rr || reps) + '. This is your ' + p.label + '.';
    return { load: String(p.load), reps, coach: true, why: what + (idx === 0 && !today.length && p.label === 'top set' ? ' Adjust if warm-ups feel off.' : '') + (dl ? ' Easy sets with plenty in reserve.' : '') };
  }
  if (p.pct) {
    const unit = Math.max(2.5, stepFor(ex).unit || 5), rnd = v => Math.round(v / unit) * unit, ref = today[p.ref - 1], rp = plan[p.ref];
    const refName = p.ref === 1 ? 'top set' : 'set ' + p.ref;
    if (ref && num(ref.load) > 0) return { load: String(rnd(num(ref.load) * p.pct / 100)), reps, coach: true, why: 'Use ' + rnd(num(ref.load) * p.pct / 100) + ' lbs. That is ' + p.pct + '% of your ' + refName + '.' };
    const base = rp && rp.load != null ? rp.load : null;
    if (base) return { load: String(rnd(base * p.pct / 100)), reps, coach: true, est: true, why: 'Use ' + rnd(base * p.pct / 100) + ' lbs. That is ' + p.pct + '% of your ' + refName + '.' };
  }
  return null;
}
// v106 fatigue rule (Jack, Oct 22, 2026): within a workout, a later set at the weight just used expects the last set's reps minus the usual
// set-to-set drop-off when that set went to failure (about 10% of the reps, at least 1), never more than the planned target.
// Not to failure = no drop. RP documents same load across sets, logged reps per set and no fixed formula; the 10% is the typical drop-off at 0-1 RIR with 2-3 min rest.
const fatDrop = (n, ft) => !n || ft === 'not to failure' || ft === 'warm-up' ? 0 : Math.max(1, Math.round(n * 0.1));
// v131 (Jack, Nov 3): same weight as the last set keeps the original rep target. A short last set only adds a down arrow; the target is re-estimated only when the weight changes.
// v153 (Jack, Nov 23, 2026): single-arm lifts get one rep target for both arms, the nearest common rep (average, .5 rounds up: L9/R8 -> 9 each),
// unless the two arms' estimates are ARM_SPLIT (3) or more reps apart, then each side keeps its own target.
const ARM_SPLIT = 3;
function evenArms(ex, r) {
  if (!r || !ex || !ex.single || isStretch(ex) || r.repsL == null || r.repsR == null) return r;
  const L = num(r.repsL), R = num(r.repsR); if (L == null || R == null || Math.abs(L - R) >= ARM_SPLIT) return r;
  const o = Object.assign({}, r, { reps: String(Math.round((L + R) / 2)) }); delete o.repsL; delete o.repsR; return o;
}
// v186 (Jack, Dec 22, 2026, Machine lateral raise set 2): estimates stay locked to what they were before today's workout started.
// Sets logged earlier today no longer rescale or cap later sets (v180 laterSetAdjust), follow today's weight, or feed the rep model.
function suggest(ex, idx) {
  const prevCut = todayCut; todayCut = 0;
  try { return suggestLocked(ex, idx); } finally { todayCut = prevCut; }
}
function suggestLocked(ex, idx) {
  let r = evenArms(ex, suggest0(ex, idx)); const today = rowsFor(ex, true);
  if (r && !r.coach && !isStretch(ex) && !ex.bodyweight && num(r.load) > 0) { const w = num(r.load), sw = snapW(ex, w); if (sw !== w) r = Object.assign({}, r, { load: String(sw), why: String(r.why || '').replace('Use ' + w + ' lbs', 'Use ' + sw + ' lbs') }); }
  if (!r || isStretch(ex) || !today.length || idx < today.length) return r;
  r = laterSetAdjust(ex, idx, r, today);
  const last = today[today.length - 1], lr = repN(last);
  if (num(r.load) == null || num(r.load) !== num(last.load) || !lr) return r;
  const tgt = num(r.reps); return tgt != null && lr < tgt ? Object.assign({}, r, { short: true }) : r;
}
// v180 (Jack, Dec 10, 2026, back extension 0 x 18 then a target of 19 while set 2 last time was 13): a later set's target leans on the
// same set position last time at the same weight, scaled by how today's earlier sets compare with their own last-time sets (18 vs 20 = 0.9,
// clamped to 0.75-1.25). It never asks for more reps than an earlier set got today at that weight unless that set's own history supports it.
// No same-position history at this weight: the old target stays, capped by today's earlier sets.
function laterSetAdjust(ex, idx, r, today) {
  if (!r || idx < 1 || isStretch(ex) || r.repsL != null || r.stall || r.back || dlNow()) return r; // deload and first-week-back targets stay as planned
  const w = num(r.load), t0 = num(r.reps); if (w == null || t0 == null) return r;
  const same = today.filter(x => num(x.load) === w && repN(x) > 0); if (!same.length) return r;
  let past = []; try { const ls = lastSession(ex); past = ls ? ls.rows.filter(x => !isWarm(x)) : []; } catch (e) {}
  const pr = past[idx], hist = pr && num(pr.load) === w ? repN(pr) : null;
  let a = 0, b = 0; today.forEach((x, k) => { const p = past[k]; if (p && num(p.load) === w && num(x.load) === w && repN(p) > 0 && repN(x) > 0) { a += repN(x); b += repN(p); } });
  const ratio = b ? Math.max(0.75, Math.min(1.25, a / b)) : 1, cap = Math.min(...same.map(x => repN(x)));
  let n = hist ? Math.round(hist * ratio) : t0, capped = false;
  if (n > cap && !(hist && hist >= n)) { n = cap; capped = true; }
  n = Math.max(1, n); if (n === t0) return r;
  const why = 'Use ' + w + ' lbs and get ' + n + '. ' + (hist ? 'Set ' + (idx + 1) + ' last time was ' + hist + (b && a !== b ? ', and today is running ' + (a > b ? 'ahead of' : 'behind') + ' last time' : '') + '.' : '') + (capped ? ' Not more than an earlier set got today.' : '');
  return Object.assign({}, r, { reps: String(n), why: why.trim(), later: true });
}
function suggest0(ex, idx) {
  const cp = coachPlan(ex, idx); if (cp) return cp;
  const today = rowsFor(ex, true);
  const base = suggestNext(ex, idx);
  if (idx >= today.length && today.length) { // follow the weight just logged this workout
    const last = today[today.length - 1], lw = num(last.load);
    if (lw != null) {
      if (base && num(base.load) === lw) return base;
      const sl = sideReps(last); return Object.assign({ load: String(lw), reps: String(repN(last) || (base && base.reps) || ''), why: 'Use ' + lw + ' lbs. Same as your last set.' }, ex.single && sl.L != null && sl.R != null && sl.L !== sl.R ? { repsL: String(sl.L), repsR: String(sl.R) } : {});
    }
  }
  return base;
}
// Standing rule (intended): a later set never targets more reps than an earlier set at the same weight.
// Each set aims at the highest per-set target among it and the later planned sets, so last week 8, 10 gives 11, 11, not 9, 11.
function suggestNext(ex, idx) {
  const b = suggestRaw(ex, idx); if (!b || isStretch(ex) || b.est) return b;
  const n = Math.max(idx + 1, plannedCount(ex)), up = (x, y) => (num(y) != null && num(x) != null && num(y) > num(x) ? y : x);
  let o = b;
  for (let j = idx + 1; j < n; j++) {
    const l = suggestRaw(ex, j); if (!l || num(l.load) !== num(b.load) || num(l.load) == null) continue;
    if (num(l.reps) > num(o.reps) || (o.repsL != null && l.repsL != null) ) {
      // v153: a later set with one target for both arms raises each side too (sides 7/9 then 10 later = 10/10, not 7/9).
      o = Object.assign({}, o, { reps: up(o.reps, l.reps) }, o.repsL != null ? { repsL: up(o.repsL, l.repsL != null ? l.repsL : l.reps), repsR: up(o.repsR, l.repsR != null ? l.repsR : l.reps) } : {});
      if (num(l.reps) > num(b.reps)) o.why = 'Use ' + o.load + ' lbs and get ' + o.reps + '. Same goal on every set.';
    }
  }
  return o;
}
function suggestRaw(ex, idx) {
  if (isStretch(ex)) {
    const ls = lastSession(ex), defA = '40', defT = '5:00';
    if (ls) {
      const r = ls.rows[Math.min(idx, ls.rows.length - 1)];
      const g = angs(r.load || defA), tl = fmtHold(r.left_reps || r.reps) || defT, tr = fmtHold(r.right_reps || r.reps) || defT;
      return { load: g.L === g.R ? g.L : g.L + '/' + g.R, reps: tl, repsL: tl, repsR: tr, angL: g.L, angR: g.R, why: 'last time ' + setTxt(r) };
    }
    return { load: defA, reps: defT, repsL: defT, repsR: defT, angL: defA, angR: defA, why: 'start about 40° for 5 min per side', est: true };
  }
  const ls = lastSession(ex);
  if (ls && ls.skipped) { const r = suggestRaw0(ex, idx, ls); return r && r.why ? Object.assign({}, r, { why: r.why + ' Based on ' + wLabel(ls.date, true) + ', not the lighter ' + wLabel(ls.skipped.date, true) + (ls.skipped.gym ? ' at ' + ls.skipped.gym : '') + '.' }) : r; }
  return suggestRaw0(ex, idx, ls);
}
function suggestRaw0(ex, idx, ls) {
  const [lo, hi] = repRange(ex), dl = isDeload(viewWeek()), st = stepFor(ex), iso = (ex.types || []).includes('isolation');
  if (ls) {
    // v186/v189: same weight never targets fewer reps than last time + 1 (regular, holdW, big-jump hold, and bodyweight/no-numeric-weight).
    const plusSame = n => n == null ? null : String(n >= hi ? n + 1 : Math.min(hi, n + 1));
    const rows = ls.rows, sw = settled(rows);
    if (sw == null) { const r = rows[Math.min(idx, rows.length - 1)], reps = repN(r) || 0; return { load: r.load, reps: dl ? dlReps(reps, lo, hi) : plusSame(reps), why: 'Use ' + r.load + ' lbs. ' + (dl ? 'Deload week: same weight, easy sets.' : 'Beat last time.') }; }
    const at = rows.filter(r => num(r.load) === sw), ref = at[Math.min(idx, at.length - 1)], reps = repN(ref), sr = sideReps(ref);
    const top = Math.max(0, ...at.map(r => repN(r) || 0));
    const failed = at.some(r => (repN(r) || 0) === top && r.failure_type !== 'not to failure');
    const ramp = num(rows[0].load) != null && num(rows[0].load) < sw ? ' · settled on ' + sw : '';
    if (backNow() && isMainLift(ex)) { // v154 deload return: about 80-85% of the pre-deload top working weight, fewer reps
      const pre = Math.max(0, ...rows.filter(r => !isWarm(r)).map(r => num(r.load) || 0));
      if (pre > 0) { const w = snapW(ex, pre * BACK_PCT) || pre * BACK_PCT, pr = Math.max(0, ...rows.filter(r => !isWarm(r) && num(r.load) === pre).map(r => repN(r) || 0)), n = Math.max(3, Math.min(lo, pr || lo)); return { load: String(w), reps: String(n), back: true, why: 'Use ' + w + ' lbs for ' + n + '. First week back after the deload: about 80-85% of your pre-deload top weight (' + pre + ' lbs) with fewer reps, so your joints and nervous system ease back in.' }; }
    }
    if (dl) { // v150 (Jack, Nov 20): same normal working weight on every lift (no 85% drop, no joint exception), about half the sets, 4-5 reps left. A week note weight still wins in coachPlan.
      const wt = at.filter(r => !isWarm(r)), dtop = Math.max(0, ...wt.map(r => repN(r) || 0));
      return { load: String(sw), reps: dlReps(dtop, lo, hi), why: 'Use ' + sw + ' lbs, your normal weight. Deload week: easy sets with plenty in reserve.' };
    }
    if (!st.step) return { load: String(sw), reps: String(reps + 1), why: 'Get ' + (reps + 1) + ' reps. One more than last time.' };
    if (top > 0 && top < 5 && sw > 0) { // v188/v189: drop weight only when the best set fell below 5 reps, stepping down one increment (overrides stall and holdW) with a realistic Brzycki rep target (not clamped up to lo).
      const nl = snapW(ex, sw - st.step);
      if (nl > 0 && nl < sw) { const br = brzyckiRepsAt(sw, top, nl), nr = br != null ? Math.max(Math.min(5, hi), Math.min(hi, Math.round(br))) : Math.min(hi, Math.max(5, lo)); return { load: String(nl), reps: String(nr), firm: true, why: 'Use ' + nl + ' lbs. Reps fell below 5, so step down one increment.' }; }
    }
    { // v132 stall detection, v134 copy (Jack, Nov 8): stalled lifts get a motivating push at the same weight, no range change
      const sk = stallOf(ex, ls); if (sk) return { load: String(sw), reps: String(sk.top + 1), stall: true, why: 'Use ' + sw + ' lbs and get ' + (sk.top + 1) + ' to break the stall.' };
    }
    if (holdW(ex)) return Object.assign({ load: String(sw), reps: plusSame(reps), why: 'Use ' + sw + ' lbs. Hold the weight and add a rep.' }, ex.single && sr.L != null && sr.R != null && sr.L !== sr.R ? { repsL: plusSame(sr.L), repsR: plusSame(sr.R) } : {});
    const small = iso && sw > 0 && st.step / sw > 0.12;
    if (top >= hi + (small ? 2 : 0) && failed) { // v180 (Jack, Dec 10): the step-up target is his last reps at the old weight moved to the new one (Brzycki, rounded down), not the bottom of the range. 140 x 12 -> 145 x 11.
      const nw = sw + st.step, base = repN(at[0]) || reps || top, br = brzyckiRepsAt(sw, base, nw), nr = br != null ? Math.max(1, Math.floor(br)) : lo;
      return { load: String(nw), reps: String(nr), why: 'Use ' + nw + ' lbs and get ' + nr + '. Top of range hit, so step up. That matches ' + sw + ' x ' + base + ' last time.' };
    }
    if (small && top >= hi) return { load: String(sw), reps: plusSame(reps), why: 'Use ' + sw + ' lbs. The next weight is a big jump, so add a rep first.' };
    return Object.assign({ load: String(sw), reps: plusSame(reps), why: 'Use ' + sw + ' lbs. Same weight, so add a rep.' }, ex.single && sr.L != null && sr.R != null && sr.L !== sr.R ? { repsL: plusSame(sr.L), repsR: plusSame(sr.R) } : {});
  }
  return firstGuess(ex, lo, hi, dl, st);
}
// v119 first-time estimate (Jack, Oct 29: Cable lateral raise got 60 from the cable OHP). Order: own history (handled above by lastSession),
// the same movement on other equipment, the coach tip weight, the lowest ratio from the most similar logged lift, then a bodyweight default.
// Everything is compared per arm, set 1 aims for 2-3 reps in reserve, isolation is capped at 25% of the related compound per arm and at 1.5x the tip weight.
const EQ_WORDS = /\b(cable|dumbbell|db|barbell|bb|machine|smith|plate[- ]loaded|seated|standing|kneeling|incline|single[- ]arm|one[- ]arm|ez[- ]bar|ez)\b/gi;
const moveKey = n => P_.norm(String(n || '').replace(EQ_WORDS, ' '));
const perArm = (o, w) => o.single ? w : (equipType(o) === 'dumbbell' ? w : w / 2); // dumbbell loads are already per hand
const fromPerArm = (ex, w) => ex.single || equipType(ex) === 'dumbbell' ? w : w * 2;
const isIso = o => (o.types || []).includes('isolation');
// v129 (Jack, Nov 2: Dumbbell bench press got 30 from a 255 barbell bench). Per-arm strength factor: EQ_F compares whole-implement loads,
// so a per-hand load (dumbbell, single arm) needs twice the factor. Barbell 1, dumbbell 0.76 per hand vs half the bar.
const paF = o => (o.single || equipType(o) === 'dumbbell' ? 2 : 1) * eqFactor(o);
// Related free-weight movements: incline and flat pressing are one family, an incline press is about 88% of the flat press.
const FREE_T = new Set(['barbell', 'dumbbell', 'smith', 'ez', 'hexbar']);
function famOf(o) {
  const n = String(o.canonical || o.name || '').toLowerCase(); if (!FREE_T.has(equipType(o)) || isIso(o)) return null;
  if (/overhead|shoulder|military/.test(n) && /press/.test(n)) return { f: 'ohp', a: /seated/.test(n) ? 1 : 0.95 };
  if (/bench|chest press|(incline|decline|flat)\b.*press/.test(n)) return { f: 'hpress', a: /incline/.test(n) ? 0.88 : 1 };
  return null;
}
function bestE1(o) { // best estimated 1RM and best working load from this exercise's logged sets (any gym)
  let e1 = 0, top = 0; const rs = viewRows(false, true);
  if (bestE1.n !== rs.length || bestE1.s !== S || bestE1.v !== viewId) { bestE1.v = viewId; bestE1.n = rs.length; bestE1.s = S; bestE1.ix = {}; rs.filter(r => wIndex(widOf(r)) < wIndex(viewId)).forEach(r => { const k = idOf(r.exercise); (bestE1.ix[k] = bestE1.ix[k] || []).push(r); }); }
  for (const r of (bestE1.ix[idOf(o.canonical)] || [])) { // v182: by exercise ID
    const w = num(loadOf(r)), n = repN(r); if (!(w > 0) || !(n >= 1 && n <= 30)) continue;
    const e = (w * (1 + n / 30) + (n < 37 ? w * 36 / (37 - n) : w * 2)) / 2; if (e > e1) e1 = e; if (w > top) top = w;
  }
  return e1 ? { e1, top } : null;
}
function tipWeight(ex) {
  const txt = [].concat(tipsFor(ex) || [], ex.note && ex.note.sets || '', String(ex.details || '').replace(/\bprimer\s*:[^.]*\.?/i, '')).join(' '); // v138: primer weights are not the lift's weight
  const m = /(\d+(?:\.\d+)?)\s*(?:lbs?|pounds)\b/i.exec(txt); return m ? +m[1] : null;
}
function firstGuess(ex, lo, hi, dl, st) {
  if (ex.bodyweight) return null;
  const reps = Math.round((lo + hi) / 2), aim = reps + 2.5, u = st.unit || 5, iso = isIso(ex);
  const fromE1 = e1 => (e1 / (1 + aim / 30) + e1 * (37 - aim) / 36) / 2; // per-arm working load for the target reps at 2-3 RIR
  const others = []; const seen = new Set();
  Object.values(days).reduce((a, d) => a.concat(d.exercises), []).concat(ex.base ? [ex.base] : []).concat(catalog().map(c => ({ canonical: c.name, muscles: c.muscles, rest_muscle: c.rest_muscle, types: c.types, equip: c.equip, name: c.name, single: (c.types || []).includes('single'), match_keys: [P_.norm(c.name)].concat((c.aliases || []).map(P_.norm)) })))
    .forEach(o => { const k = P_.norm(o.canonical); if (o === ex || k === P_.norm(ex.canonical) || seen.has(k) || o.bodyweight) return; seen.add(k); others.push(o); });
  const hist = others.map(o => { let b = null; try { b = bestE1(o); } catch (e) {} return b ? { o, b } : null; }).filter(Boolean);
  let pa = null, why = '';
  const own = bestE1(ex); if (own) { pa = fromE1(perArm(ex, own.e1)); why = 'from your own sets at another gym'; }
  const fx = famOf(ex), same = hist.filter(h => moveKey(h.o.canonical) === moveKey(ex.canonical) || (fx && famOf(h.o) && famOf(h.o).f === fx.f));
  if (pa == null && same.length) { // v129: average the conversions from every logged version of the movement (other equipment or angle), per arm
    const cv = same.map(h => { const fh = famOf(h.o); return { h, v: fromE1(perArm(h.o, h.b.e1)) * paF(ex) / paF(h.o) * (fx && fh ? fx.a / fh.a : 1) }; });
    pa = cv.reduce((a, c) => a + c.v, 0) / cv.length; why = 'converted from your ' + cv.map(c => c.h.o.canonical).join(' and ');
  }
  const tw = tipWeight(ex);
  if (pa == null && tw) { pa = ex.single || equipType(ex) === 'dumbbell' ? tw : tw / 2; why = 'from the coach tip'; }
  const rel = hist.filter(h => h.o.rest_muscle === ex.rest_muscle);
  if (pa == null && rel.length) { // most similar: same rest muscle and same type first; lowest ratio wins
    const sim = rel.filter(h => isIso(h.o) === iso), pool = sim.length ? sim : rel;
    const cands = pool.map(h => fromE1(perArm(h.o, h.b.e1)) * paF(ex) / paF(h.o) * (iso && !isIso(h.o) ? 0.2 : 0.8));
    pa = Math.min.apply(null, cands); why = 'a cautious ratio from your ' + pool[cands.indexOf(pa)].o.canonical;
  }
  if (pa == null) { pa = iso ? 10 : 25; why = 'a light default'; }
  const comp = rel.filter(h => !isIso(h.o));
  if (!own && iso && comp.length) { const cap = Math.max.apply(null, comp.map(h => perArm(h.o, h.b.top))) * 0.25; if (pa > cap) pa = cap; }
  if (!own && iso && tw) { const cap = (ex.single || equipType(ex) === 'dumbbell' ? tw : tw / 2) * 1.5; if (pa > cap) pa = cap; }
  let load = fromPerArm(ex, pa); // v150: no 85% cut on a deload, the estimate is already cautious
  load = Math.max(u, Math.floor(load / u + 0.25) * u); // round to a real increment, leaning lighter
  return { load: String(load), reps: String(dl ? lo : reps), why: 'Use ' + load + ' lbs. First time, ' + why + '. ' + (dl ? 'Deload week: easy sets with plenty in reserve.' : 'Stop 2 to 3 reps short.'), est: true };
}
// Arrows next to logged reps (Jack, Oct 20, 2026): compare to Coach's target for that set (coach plan, else suggestNext after the set rule), not last week.
// Same weight: reps vs target reps (each side on one-arm sets, any side short = down). Different weight: estimated 1RM vs the target's. No target = no arrow.
function trend(ex, r, i) {
  if (!lastSession(ex)) return ''; // v132: first session on this exercise is the baseline, so no arrows against an old lift or an estimate
  // v106: compare to the set's re-estimated target, as it stood when the set was logged (earlier sets today included), not the original plan.
  let t = null; todayCut = i; try { t = suggest(ex, i); } catch (e) {} finally { todayCut = null; }
  if (!t || !t.reps || num(t.reps) == null) return '';
  const UP = '<span class="tr up">&#9650;</span>', DN = '<span class="tr dn">&#9660;</span>', EQ = '<span class="tr eq">&#9654;</span>';
  const lw = parseFloat(loadOf(r)), tw = parseFloat(t.load), s = sideReps(r);
  if (isNaN(tw) || isNaN(lw) || lw === tw || !(t.load)) {
    const pairs = s.L != null || s.R != null
      ? [[s.L, num(t.repsL != null ? t.repsL : t.reps)], [s.R, num(t.repsR != null ? t.repsR : t.reps)]].filter(p => p[0] != null)
      : [[repN(r), num(t.reps)]];
    if (pairs.some(p => p[0] < p[1])) return DN;
    return pairs.some(p => p[0] > p[1]) ? UP : EQ;
  }
  // v107 (Jack, Oct 24): re-estimate the target at the weight actually logged. Last session's reps at that weight win; else an Epley/Brzycki estimate.
  const tr = repsAtLoad(ex, lw, i, tw, num(t.reps));
  if (tr == null) return '';
  const n = repN(r);
  return n < tr ? DN : n > tr ? UP : EQ;
}
// v133 (Jack, Nov 3): cumulative rep model. Replaces the single-prior-set estimate. One shared model for the set editor, the arrows and the lighter-weight call.
// Sets: last 6 sessions or 8 weeks of this exercise (rowsFor gym rules: machines per gym, free weights shared), plus today's sets. Older than 8 weeks gets little weight, older than 16 is ignored.
// Effective reps = reps + reps left by effort (not to failure 2, technical 1, true / drop / myo 0); only sets of 15 or fewer effective reps count. Drop sets count only the logged top set.
// One-arm sets use the weaker side (repN). Session weight halves every 2 sessions back; today's sets count 2.5x.
// 3 or more distinct weights: fit his own load-to-reps line (kept when its slope is within 0.5x to 2x of the e1RM curve). Else a weighted Epley/Brzycki e1RM. Estimates clamp to 2 to 20; outside the data it is a rough guess.
const RIR_OF = ft => ft === 'not to failure' ? 2 : ft === 'technical' ? 1 : 0;
const e1Of = (w, n) => (w * (1 + n / 30) + w * 36 / (37 - Math.min(n, 36))) / 2;
const repsFromE1 = (e, w) => ((e / w - 1) * 30 + 37 - 36 * w / e) / 2;
const loadFromE1 = (e, n) => (e / (1 + n / 30) + e * (37 - n) / 36) / 2;
function repModel(ex) {
  if (!ex || ex.bodyweight || isStretch(ex) || /^bodyweight/.test(equipType(ex))) return null;
  let past = [], today = [];
  try { past = rowsFor(ex, false).filter(r => !dlRow(r)); } catch (e) {} // v148 (Jack, Nov 16): deload sets are easy on purpose, so they never feed the estimates
  try { today = dlNow() ? [] : rowsFor(ex, true); } catch (e) {}
  const nowT = Date.parse((S.today || new Date().toISOString().slice(0, 10)) + 'T12:00:00Z'), wk = 7 * 864e5;
  const sess = [...new Set(past.map(widOf))].sort((a, b) => wIndex(b) - wIndex(a));
  const pts = [];
  const add = (r, wt) => {
    if (isWarm(r)) return; const w = num(loadOf(r)), n = repN(r); if (!(w > 0) || !(n > 0)) return;
    const eff = n + RIR_OF(r.failure_type || ''); if (eff > 15) return; pts.push({ w, n: eff, wt });
  };
  sess.forEach((id, k) => {
    const rs = past.filter(r => widOf(r) === id), d = Date.parse((rs[0].date || '') + 'T12:00:00Z'), age = isFinite(d) ? (nowT - d) / wk : 0;
    if (age > 16) return; let wt = Math.pow(0.5, k / 2); if (age > 8) wt *= 0.15; else if (k >= 6) return;
    rs.forEach(r => add(r, wt));
  });
  today.forEach(r => add(r, 2.5));
  if (!pts.length) return null;
  const W = pts.reduce((a, p) => a + p.wt, 0), ws = [...new Set(pts.map(p => p.w))], lo = Math.min(...ws), hi = Math.max(...ws);
  let fit = null;
  if (ws.length >= 3) { // weighted least squares: reps = a + b * load
    const mw = pts.reduce((a, p) => a + p.wt * p.w, 0) / W, mn = pts.reduce((a, p) => a + p.wt * p.n, 0) / W;
    const sxx = pts.reduce((a, p) => a + p.wt * (p.w - mw) ** 2, 0), sxy = pts.reduce((a, p) => a + p.wt * (p.w - mw) * (p.n - mn), 0);
    const b = sxx > 0 ? sxy / sxx : 0; fit = b < 0 ? { a: mn - b * mw, b, mw } : null;
  }
  const e1 = pts.reduce((a, p) => a + p.wt * e1Of(p.w, p.n), 0) / W;
  if (fit) { const k = (repsFromE1(e1, fit.mw * 1.05) - repsFromE1(e1, fit.mw * 0.95)) / (fit.mw * 0.1), q = fit.b / k; if (!(q >= 0.5 && q <= 2)) fit = null; } // his own curve only when its slope is plausible (noisy or fatigue-flattened data falls back to the e1RM blend)
  const raw = w => fit ? fit.a + fit.b * w : repsFromE1(e1, w);
  return {
    e1, fit: !!fit, lo, hi, n: pts.length,
    at(w) { // { reps, rough } at a load
      if (!(w > 0)) return null; const r = raw(w), rough = w < lo * 0.85 || w > hi * 1.15 || r < 2 || r > 20;
      return { reps: Math.max(2, Math.min(20, Math.round(r))), rough };
    },
    loadFor(n) { const w = fit ? (n - fit.a) / fit.b : loadFromE1(e1, n); return w > 0 ? w : null; }
  };
}
// Estimate for a load in the editor or the arrows: the model when there is history, else the planned target moved by the e1RM blend. Rough guesses carry a snapped weight that lands mid-range.
// v144 (Jack, Nov 11, 2026): with a planned target, the estimate is anchored to it. The target's Epley/Brzycki e1RM gives the reps at the new
// weight, so a small change moves the reps a little (lying leg curl 125 x 12 -> 128 x 11, not 9). The history model only fills in when there is no target.
// v156 (Jack, Nov 30): when the chosen load differs from the target, scale reps with Brzycki only (1RM = w*36/(37-r); reps = 37 - 36*w2/1RM), rounded down. The Epley blend was overshooting (60 x 8 at 55 -> 11; Brzycki gives 10).
function brzyckiRepsAt(tw, treps, w) {
  const r0 = +treps; if (!(tw > 0) || !(w > 0) || !(r0 >= 1)) return null;
  const r = Math.min(r0, 36), e1 = tw * 36 / (37 - r); if (!(e1 > 0)) return null;
  return 37 - 36 * w / e1;
}
function clampEstReps(ex, raw) {
  let cap = 20; try { const rg = repRange(ex); if (rg && rg[1]) cap = rg[1] + 3; } catch (e) {}
  return Math.max(1, Math.min(cap, Math.floor(raw)));
}
// v180 (CLBC-27, cable shrug at 67 showed 13 after 67 x 18 and 67 x 19): when the entered weight equals or is near a weight he has logged
// (within 3% or 2.5 lbs), the estimate is at least his most recent reps there (same set position when he has it, moved by Brzycki for a small gap).
function histAt(ex, w, idx) {
  let past = []; try { past = rowsFor(ex, false).filter(r => !isWarm(r) && !dlRow(r) && repN(r) > 0 && num(loadOf(r)) > 0); } catch (e) { return null; }
  const tol = Math.max(2.5, w * 0.03), near = past.filter(r => Math.abs(num(loadOf(r)) - w) <= tol); if (!near.length) return null;
  const wid = near.map(widOf).sort((a, b) => wIndex(b) - wIndex(a))[0], sess = past.filter(r => widOf(r) === wid), ns = near.filter(r => widOf(r) === wid);
  const pos = idx != null ? sess[idx] : null, ref = pos && Math.abs(num(loadOf(pos)) - w) <= tol ? pos : ns.reduce((m, r) => repN(r) > repN(m) ? r : m, ns[0]);
  const lw = num(loadOf(ref)), n = repN(ref), est = lw === w ? n : Math.floor(brzyckiRepsAt(lw, n, w) || n);
  return { reps: Math.max(1, est), load: lw, n };
}
function estAt(ex, w, tw, treps, idx) {
  const m = repModel(ex); let o = null, src = 'model';
  if (tw > 0 && treps > 0) { const r = brzyckiRepsAt(tw, treps, w); if (r != null) { o = { reps: clampEstReps(ex, r), rough: w < tw * 0.85 || w > tw * 1.15 || r < 1 || r > 20 }; src = 'target'; } }
  else if (m) o = m.at(w);
  const h = w > 0 && !ex.bodyweight ? histAt(ex, w, idx) : null;
  if (h && (!o || h.reps > o.reps || o.rough)) { o = { reps: h.reps, rough: false }; src = 'history'; o.hist = h; }
  if (!o) return null;
  if (o.rough) {
    const [lo, hi] = repRange(ex), mid = Math.round((lo + hi) / 2);
    const lw = src === 'model' ? m.loadFor(mid) : loadFromE1(e1Of(tw, treps), mid), sw = lw > 0 ? snapW(ex, lw) : null;
    if (sw > 0 && sw !== w) o.better = { load: sw, reps: mid };
  }
  o.src = src; return o;
}
// Target reps at a weight other than the planned one (arrows): v133 cumulative model, else the planned set moved to that weight.
function repsAtLoad(ex, lw, i, tw, treps) {
  if (!(lw > 0)) return null; const o = estAt(ex, lw, tw, treps, i); return o ? o.reps : null;
}
// Mesocycle grid: settings profile.meso = {"start":"YYYY-MM-DD","weeks":N,"deload":N} (written by Coach), else Week 1 only.
function mesoCfg() {
  let m = null; try { m = JSON.parse(getSetting('profile', 'meso') || 'null'); } catch (e) {}
  if (!m || !m.start) {
    const first = (S.rows || []).map(r => r.date).filter(Boolean).sort()[0] || S.today;
    m = { start: mondayOf(first), weeks: 5, deload: 5 };
  }
  return m;
}
function mesoHTML() {
  const tb = testOn() ? '<div class="testbar">TEST MODE · nothing is saved to your log</div>' : '';
  const ws = wStatus()[viewId], f = ws && ws.state === 'done' ? ws.at : null;
  const bar = ws && ws.state === 'skipped' ? '<div class="skipbar">Workout skipped</div>' : f ? '<div class="donebar">&#10003; Workout done' + (f === 'pending' ? ' (syncing)' : ' · ' + new Date(f).toLocaleTimeString('en-US', { timeZone: NY, hour: 'numeric', minute: '2-digit' })) + '<div class="donedt">' + esc(doneText()) + '</div><small>Sets stay editable: tap any set.</small></div>' : '';
  const eb = editOn() ? '<div class="editbar"><b>Editing this workout</b><small>Add sets or exercises. The workout time and finish time stay as they are.</small><button type="button" class="btn" data-edit-done>Done editing</button></div>' : '';
  const rb = resumeOpen() ? '<div class="resbar">Workout resumed<small>The workout time picks up where it stopped. Tap Finish workout when you are done.</small></div>' : '';
  const dt = doToday(), after = nextAfterId();
  const swap = !ws && dt && dt.id === viewId ? '<div class="swapbar">Doing this workout today.' + (after ? ' Next after this: ' + esc(wLabel(after)) + '.' : '') + (!doTodayLogs(viewId) ? '<div><button type="button" class="btn sec" data-undo-dotoday>Undo</button></div>' : '') + '</div>' : '';
  const ro = !ws && !canLog() ? '<div class="robar">' + (dt && after === viewId ? esc(wLabel(dt.id)) + ' is being done today. This workout stays next after it.' : isPreview(viewId) ? 'Preview only. To log this workout, finish or skip the earlier days first (next up: ' + esc(wLabel(loggableId())) + ').' : 'View only. Next up: ' + esc(wLabel(loggableId()))) + '</div>' : '';
  return tb + bar + eb + rb + swap + ro;
}
function mesoGrid() {
  const sp = spanOf(viewWeek()), td = trainDaysFor(viewWeek()); if (!td.length) return '';
  const L = workouts(), nx = loggableId(), b = sp.num, w0 = sp.w0;
  let h = '<div class="blk">Block ' + b + ' · ' + (isDeload(viewWeek()) ? 'Deload week: same weights, half the sets' : 'Week ' + wib(viewWeek()) + ' of ' + sp.len) + '</div><table class="meso"><tr><th></th>' + td.map(d => '<th>' + d[0].toUpperCase() + d.slice(1, 3) + '</th>').join('') + '</tr>';
  for (let w = w0; w < w0 + sp.len; w++) {
    h += '<tr><th>' + (isDeload(w) ? 'DL' : 'W' + wib(w)) + '</th>' + td.map(d => {
      const id = 'W' + w + '-' + d, x = L.find(y => y.id === id) || { id, st: null };
      const cls = [x.st ? (x.st.state === 'skipped' ? 'skip' : 'ok') : '', id === nx ? 'cur' : '', id === viewId ? 'view' : '', canOpen(id) ? '' : 'lock', days[d] ? '' : 'unpl'].filter(Boolean).join(' ');
      return '<td class="' + cls + '" data-w="' + id + '">' + (x.st ? (x.st.state === 'skipped' ? '&#8211;' : '&#10003;') : '') + '</td>';
    }).join('') + '</tr>';
  }
  return h + '</table>';
}
// Drag to reorder: long-press the green heading, then drag up/down.
// Shared by the workout screen and the block board. Call enableDrag(main) for the workout (same as before).
// Optional second argument: { itemSel, handleSel, scroller, collapse, idOf, onSave, onIdle, ignoreSel }.
const DRAG_ANIM = 280;
function dragScrollBy(sc, dy) { if (!sc || sc === window) window.scrollBy(0, dy); else sc.scrollTop += dy; }
// Keep an element's top at a target screen position while cards collapse or expand.
function anchor(el, offset, targetY, sc) {
  sc = sc || window;
  const until = performance.now() + DRAG_ANIM + 60;
  const step = () => { const d = el.getBoundingClientRect().top - (targetY() - offset); if (Math.abs(d) > 0.5) dragScrollBy(sc, d); if (performance.now() < until) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
let dragCleanup = [];
const winOn = (t, f, o) => { window.addEventListener(t, f, o); dragCleanup.push(() => window.removeEventListener(t, f, o)); };
// One drag at a time. Started by a long-press on the heading, or immediately from the ≡ handle.
let drag = null, dragGuard = false;
function dragIdOf(el, d) { return d && d.idOf ? d.idOf(el) : el.dataset.name; }
function saveOrder(main, moved) {
  const names = [...main.querySelectorAll('.card')].map(c => exRef(c.dataset.name));
  putJSON('order', dayKeyOf(), names, { shrink: true, what: 'exercise order' });
  setTimeout(() => {
    sig = ''; render();
    const c = [...$('main').querySelectorAll('.card')].find(x => x.dataset.name === moved);
    if (c) { const top = () => c.getBoundingClientRect().top - (Math.max(barH(), 0) + 8); window.scrollBy(0, top()); requestAnimationFrame(() => { const d = top(); if (Math.abs(d) > 1) window.scrollBy(0, d); }); } // v139 (Jack, Nov 10): the dropped exercise becomes the topmost card on screen
  }, DRAG_ANIM + 40);
}
function startDrag(main, card, y, pointerId, h, opt) {
  if (drag) return;
  opt = opt || {};
  const itemSel = opt.itemSel || '.card', scroller = opt.scroller || window;
  // Rule (Jack, Oct 20, 2026): on hold everything collapses, then the page scrolls so the held card's collapsed row sits under the finger.
  // The card keeps its slot (hold #4 without moving = stays #4). Nothing reorders or auto-scrolls until the finger has moved on purpose.
  drag = { main, card, lastY: y, y0: y, moved: false, auto: null, itemSel, scroller, collapse: opt.collapse !== false, idOf: opt.idOf, onSave: opt.onSave || saveOrder, onIdle: opt.onIdle, order0: [...main.querySelectorAll(itemSel)].map(c => (opt.idOf ? opt.idOf(c) : c.dataset.name)).join('|') };
  dragGuard = true; card.classList.add('dragging'); document.body.classList.add('dragmode');
  if (h && pointerId != null) { try { h.setPointerCapture(pointerId); } catch (x) {} }
  if (navigator.vibrate) { try { navigator.vibrate(30); } catch (x) {} }
  drag.grab = Math.min(30, Math.max(8, y - card.getBoundingClientRect().top));
  if (drag.collapse) main.classList.add('collapsed');
  anchor(card, drag.grab, () => drag ? drag.y0 : y, scroller); // root-cause fix: scroll the collapsed slot under the finger instead of leaving the finger over other cards
  dragFollow();
  drag.auto = setInterval(() => {
    if (!drag) return;
    if (!drag.moved) { dragFollow(); return; }
    let dy;
    if (drag.scroller && drag.scroller !== window) {
      const box = drag.scroller.getBoundingClientRect();
      dy = drag.lastY < box.top + 80 ? -14 : drag.lastY > box.bottom - 80 ? 14 : 0;
    } else {
      dy = drag.lastY < 110 ? -14 : drag.lastY > innerHeight - 230 ? 14 : 0;
    }
    if (dy) { dragScrollBy(drag.scroller, dy); dragSwap(); }
    dragFollow(); // keeps the card under the finger while the other cards collapse
  }, 30);
}
function dragSwap() {
  const { main, card, lastY, itemSel } = drag, cards = [...main.querySelectorAll(itemSel)];
  for (const c of cards) {
    if (c === card) continue; const r = c.getBoundingClientRect(), mid = r.top + r.height / 2;
    if (lastY < mid && cards.indexOf(c) < cards.indexOf(card)) { c.before(card); return; }
    if (lastY > mid && cards.indexOf(c) > cards.indexOf(card)) { c.after(card); return; }
  }
}
const DRAG_SLOP = 12; // px the finger must travel before a hold becomes a move
function dragMove(y, e) { if (!drag) return; if (e && e.cancelable) e.preventDefault(); if (!drag.moved && Math.abs(y - drag.y0) < DRAG_SLOP) return; drag.moved = true; drag.lastY = y; dragSwap(); dragFollow(); }
function dragFollow() { // v80: the lifted card sits under the finger; slots change underneath it
  if (!drag) return; const c = drag.card; c.style.transform = 'none'; const top = c.getBoundingClientRect().top;
  c.style.transform = 'translateY(' + Math.round(drag.lastY - drag.grab - top) + 'px) scale(1.03)';
}
function endDrag() {
  if (!drag) return;
  const { main, card, auto, order0, rerender, itemSel, scroller, collapse, onSave, onIdle } = drag; clearInterval(auto);
  const changed = [...main.querySelectorAll(itemSel)].map(c => dragIdOf(c, drag)).join('|') !== order0; // v85: save and toast only when the order really changed
  const moved = dragIdOf(card, drag);
  card.style.transform = ''; card.classList.remove('dragging'); document.body.classList.remove('dragmode');
  const top = Math.max(90, card.getBoundingClientRect().top);
  drag = null;
  if (dragGuard) setTimeout(() => { dragGuard = false; }, 50);
  anchor(card, 0, () => top, scroller); if (collapse) main.classList.remove('collapsed');
  if (changed) onSave(main, moved); else if (rerender) setTimeout(onIdle || render, DRAG_ANIM + 40); // same order (no move, or dragged back to the same slot): nothing saved, no toast
}
function enableDrag(main, opt) {
  opt = opt || {};
  const itemSel = opt.itemSel || '.card', handleSel = opt.handleSel || 'h2', ignoreSel = opt.ignoreSel || '.menu-btn';
  dragCleanup.forEach(f => f()); dragCleanup = [];
  let timer = null, pend = null;
  const cancelPress = () => { clearTimeout(timer); timer = null; pend = null; };
  main.querySelectorAll(handleSel).forEach(h => {
    const card = h.closest(itemSel) || (h.matches(itemSel) ? h : null); if (!card) return;
    h.addEventListener('pointerdown', e => {
      if (e.target.closest(ignoreSel) || drag) return;
      if (e.target.closest('.grip')) { e.preventDefault(); startDrag(main, card, e.clientY, e.pointerId, h, opt); return; }
      cancelPress(); pend = { x: e.clientX, y: e.clientY };
      timer = setTimeout(() => { timer = null; if (pend) startDrag(main, card, pend.y, e.pointerId, h, opt); }, 450);
    });
    h.addEventListener('contextmenu', e => e.preventDefault());
    h.addEventListener('selectstart', e => e.preventDefault());
  });
  winOn('pointermove', e => {
    if (drag) return dragMove(e.clientY, e);
    if (pend) { pend.y = e.clientY; if (Math.hypot(e.clientX - pend.x, e.clientY - pend.y) > 40) cancelPress(); }
  }, { passive: false });
  // Touch fallback: some Android builds deliver touch events but drop pointer moves after a long-press.
  winOn('touchmove', e => { if (drag && e.touches[0]) dragMove(e.touches[0].clientY, e); }, { passive: false });
  const up = () => { cancelPress(); endDrag(); };
  winOn('pointerup', up); winOn('pointercancel', () => { cancelPress(); if (drag) endDrag(); });
  winOn('touchend', up); winOn('touchcancel', up);
  winOn('contextmenu', e => { if (drag || pend) e.preventDefault(); });
  // A long-press that starts a drag must not also fire a click on the handle (the board's name is a button). pointerup clears drag before the click, so remember it here.
  winOn('click', e => { if (!dragGuard) return; dragGuard = false; e.preventDefault(); e.stopPropagation(); }, true);
}
function removePlanned(name) {
  const ex = cardsFor().find(x => x.canonical === name); if (!ex) return;
  const extra = +dayVal(ex, 'extra') || 0;
  if (extra > 0) setDayVal(ex, 'extra', extra > 1 ? String(extra - 1) : '');
  else setDayVal(ex, 'skip', String((+dayVal(ex, 'skip') || 0) + 1));
}
// v156: X on an unlogged planned working set drops one from today's plan; X on an unlogged planned warm-up hides that slot today.
function removePlanSlot(name, kind, i) {
  const ex = cardsFor().find(x => x.canonical === name); if (!ex) return;
  if (kind === 'warm') { skipWarmSlot(ex, i); return; }
  const left = plannedCount(ex) - rowsFor(ex, true).length;
  if (left <= 0) return toast('No unlogged sets left. To delete a logged set, tap its X.');
  removePlanned(ex.canonical);
}
// Exercise menu (v113): RP-style compact list anchored at the three dots. Closes on an option tap or an outside tap.
let menuEx = null, menuBtn = null;
function choose(o) { // small choice window: o = { title, body, options: [{ v, label, cls }], keep } -> chosen v or null. v119: X or an outside tap closes; keep(v) saves a pick and stays open
  return new Promise(res => { let tries = 0; const go = () => { if (ignorePop && tries++ < 20) return setTimeout(go, 30); chooseOpen(o, res); }; go(); });
}
function chooseOpen(o, res) {
  $('chh').textContent = o.title || ''; $('cht').textContent = o.body || ''; $('cht').style.display = o.body ? '' : 'none';
  $('chl').innerHTML = o.options.map(x => '<button type="button" class="btn ' + (x.cls || 'sec') + '" data-ch="' + esc(x.v) + '">' + esc(x.label) + '</button>').join('');
  let done = false; const fin = v => { if (done) return; done = true; $('chw').classList.remove('open'); $('chw').onclick = null; res(v || null); };
  $('chw').onclick = e => {
    if (e.target.id === 'chw' || e.target.closest('#chx')) { popLayer('ch'); fin(null); return; }
    const b = e.target.closest('[data-ch]'); if (!b) return; const v = b.dataset.ch;
    if (o.keep) { o.keep(v); $('chl').querySelectorAll('[data-ch]').forEach(x => x.className = 'btn' + (x === b ? '' : ' sec')); return; }
    popLayer('ch'); fin(v);
  };
  $('chw').classList.add('open'); pushLayer('ch', () => fin(null));
}
function openMenu(i, btn) {
  menuEx = cardsFor()[i]; menuBtn = btn || null;
  const logged = rowsFor(menuEx, true).length, left = plannedCount(menuEx) - logged, skipped = +dayVal(menuEx, 'skip') > 0, p = dayVal(menuEx, 'pain') || '';
  $('maddwarm').style.display = canAddWarm(menuEx) ? 'block' : 'none';
  $('mskip').textContent = skipped ? 'Undo skip sets' : 'Skip sets';
  $('mskip').style.display = (skipped || left > 0) ? 'block' : 'none'; // v189: hide when no unlogged sets remain
  $('mdset').style.display = left > 0 ? 'block' : 'none'; // v189: hide when no unlogged sets remain
  $('mrepl').style.display = canLog() || !wStatus()[viewId] ? 'block' : 'none';
  $('mpainb').style.display = logged ? 'block' : 'none'; // v179: hidden when there are no logged sets yet
  { const xi = exInfo(idOf(menuEx.canonical)); $('mren').style.display = xi ? 'block' : 'none'; } // v184: Rename only (no reset; a changed name is the name)
  $('mdel').style.display = days[dayKey] ? 'block' : 'none'; // v179: hidden on an unplanned day
  $('mpainb').innerHTML = 'Joint pain' + (p ? ' <span class="on">' + esc(p) + '</span>' : '');
  const mm = methodable(menuEx); $('mmatch').style.display = mm ? 'block' : 'none';
  if (mm) $('mmatch').innerHTML = 'Myo-rep match' + (methodOf(menuEx) === 'match' ? ' <span class="on">on</span>' : '');
  $('menu').classList.add('open'); pushLayer('menu', () => $('menu').classList.remove('open'));
  const box = $('menu').querySelector('.in'), r = btn ? btn.getBoundingClientRect() : { right: innerWidth - 8, bottom: 60, top: 60 };
  const w = box.offsetWidth, h = box.offsetHeight;
  box.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.right - w)) + 'px';
  box.style.top = (r.bottom + h + 8 <= innerHeight ? r.bottom + 4 : Math.max(8, r.top - h - 4)) + 'px';
}
function closeMenu(keepHistory) { $('menu').classList.remove('open'); if (!keepHistory) popLayer('menu'); }
$('menu').addEventListener('click', e => { if (e.target.id === 'menu') closeMenu(); });
$('madd').onclick = () => { const ex = menuEx; closeMenu(); setDayVal(ex, 'extra', String((+dayVal(ex, 'extra') || 0) + 1)); };
$('maddwarm').onclick = () => { const ex = menuEx; closeMenu(); if (ex) addWarmSet(cardsFor().find(c => sameEx(c.canonical, ex.canonical)) || ex); };
$('mskip').onclick = () => {
  if (+dayVal(menuEx, 'skip') > 0) { const ex = menuEx; closeMenu(); setDayVal(ex, 'skip', ''); return; }
  const ex = menuEx, left = plannedCount(ex) - rowsFor(ex, true).length; closeMenu();
  if (left <= 0) return toast('No sets left to skip');
  setDayVal(ex, 'skip', String((+dayVal(ex, 'skip') || 0) + left));
};
$('mdset').onclick = () => { // removes one unlogged planned set; logged sets are deleted from the set itself
  const ex = menuEx, left = plannedCount(ex) - rowsFor(ex, true).length; closeMenu();
  if (left <= 0) return msgPop('No unlogged sets left. To delete a logged set, tap it and use Delete.');
  removePlanned(ex.canonical);
};
// ---------- v183: Rename exercise (exercise menu) ----------
function exInfo(id) { // what Rename needs: the exercise's current name and whether it is one of his created exercises
  const c = id && catalog().find(x => x.id === id); if (!c) return null;
  if (c.created) { const d = customDefs().find(x => (x.id || xidFor(x.name)) === id); if (!d) return null; return { id, custom: true, name: c.name }; }
  return { id, custom: false, name: c.name };
}
function renameCheck(id, raw) { // { name } when fine, { err } with the text to show
  const name = oneLine(String(raw == null ? '' : raw).replace(/[\u0000-\u001f\u007f]/g, ' ')), k = P_.norm(name);
  if (!name) return { err: 'Type a name for the exercise.' };
  if (!k) return { err: 'Use some letters or numbers in the name.' };
  if (name.length < 2 || name.length > 60) return { err: 'Use 2 to 60 characters.' };
  if (/^ex:[0-9a-z]+$/i.test(name)) return { err: 'Pick a different name.' };
  const hit = catalog().find(c => c.id !== id && P_.norm(c.name) === k);
  if (hit) return { err: '"' + hit.name + '" already uses that name.' };
  const fid = Object.keys(EX_FORMER).find(i => i !== id && EX_FORMER[i].some(x => P_.norm(x) === k));
  if (fid) return { err: 'That was an earlier name of "' + (nameOf(fid) || 'another exercise') + '".' };
  return { name };
}
function renameExercise(id, name) { // saves the new name (any name, including an earlier one of this exercise) and refreshes. Never touches logged sets.
  const xi = exInfo(id); if (!xi) return false;
  const uniq = (a, nm) => a.filter((x, i) => x && P_.norm(x) !== P_.norm(nm) && a.findIndex(y => P_.norm(y) === P_.norm(x)) === i), nm = name;
  if (xi.custom) {
    const all = Object.assign({}, (S && S.settings && S.settings.custom_ex) || {}, pendingSet().custom_ex || {}, localSet().custom_ex || {});
    const ent = Object.keys(all).map(k => { try { return [k, JSON.parse(all[k])]; } catch (e) { return null; } }).filter(x => x && x[1] && x[1].name && (x[1].id || xidFor(x[1].name)) === id)[0];
    if (!ent) return false;
    const key = ent[0], d = ent[1], nd = Object.assign({}, d, { id, name: nm, former: uniq((d.former || []).concat(d.name), nm) });
    if (!putJSON('custom_ex', key, nd, { what: 'custom exercise' })) return false;
    try { const pv = getSettingRaw('pending_exercises', key); if (pv) { const po = JSON.parse(pv); if (po && po.name) { po.name = nm; putSetting('pending_exercises', key, JSON.stringify(po)); } } } catch (e) {} // Coach's queue shows the current name
  } else {
    const r = userRenameRows().find(x => x.id === id), fm = uniq(((r && r.f) || []).concat(xi.name), nm);
    if (!putJSON('ex_rename', id, { n: nm, f: fm }, { what: 'exercise name' })) return false;
  }
  sig = ''; applyState(S, false); return true;
}
$('mren').onclick = async () => {
  const ex = menuEx; closeMenu(); const id = idOf(ex.canonical), xi = exInfo(id); if (!xi) return;
  const v = await askBox({ title: 'Rename exercise', body: 'Now: ' + xi.name + '. Your history, plans and templates keep working, and the old name still finds it in search.', input: 'Exercise name', rows: 2, value: xi.name, ok: 'Save', check: t => renameCheck(id, t).err || '' });
  if (v == null) return; const r = renameCheck(id, v); if (r.err || r.name === xi.name) return;
  renameExercise(id, r.name);
};
$('mnote').onclick = async () => { const ex = menuEx; closeMenu(); const v = await askBox({ title: 'Note for today', body: ex.canonical, input: 'How it went, machine taken, etc.', rows: 6, grow: true, value: dayVal(ex, 'note') || '', ok: 'Save' }); if (v != null) { setDayVal(ex, 'note', v.trim()); } };
$('mpainb').onclick = async () => {
  const ex = menuEx; closeMenu(); const cur = dayVal(ex, 'pain') || 'none';
  // v119: a tap highlights and saves the level; the window stays open until the X or an outside tap
  await choose({ title: 'Joint pain', body: ex.canonical, keep: v => setDayVal(ex, 'pain', v === 'none' ? '' : v), options: ['none', 'mild', 'moderate', 'severe'].map(k => ({ v: k, label: k[0].toUpperCase() + k.slice(1), cls: k === cur ? '' : 'sec' })) });
};
$('mmatch').onclick = async () => {
  const ex = menuEx; closeMenu();
  try {
    const sl = ex.base ? ex.base.canonical : ex.canonical, v = methodOf(ex) === 'match' ? 'standard' : 'match', blk = blockOf(viewWeek());
    const sc = await choose({ title: v === 'match' ? 'Myo-rep match on' : 'Myo-rep match off', body: ex.canonical, options: [{ v: 'workout', label: 'This workout' }, { v: 'block', label: 'Rest of Block ' + blk }] });
    if (!sc) return;
    if (sc === 'block') { putSetting(sl, 'bmethod:B' + blk, JSON.stringify({ v, from: viewId })); if (getSetting(sl, 'method:' + viewId)) putSetting(sl, 'method:' + viewId, ''); }
    else putSetting(sl, 'method:' + viewId, v);
    sig = ''; applyState(S, false);
  } catch (e) { toast('Could not set the method: ' + (e && e.message || e)); }
};
$('mdel').onclick = () => { const ex = menuEx; closeMenu(); if (ex) removeEx(ex); };
async function removeEx(ex) {
  const sc = await choose({ title: 'Remove ' + ex.canonical + '?', body: rowsFor(ex, true).length ? 'Sets you already logged today stay in your log.' : '', options: [{ v: 'workout', label: 'This workout', cls: 'sec' }, { v: 'block', label: 'Rest of Block ' + blockOf(viewWeek()), cls: 'sec' }] });
  if (sc) doDelete(ex, sc);
}
function pickGym(id, sure) {
  if (gymPick() === id) return;
  const started = workoutRows().length || manualStart();
  if (started && !sure) { gymAsk = id; $('gchw').classList.add('open'); pushLayer('gch', () => { $('gchw').classList.remove('open'); render(); }); return; }
  putSetting('profile', 'gym_day:' + (viewId || todayWid()), id); putSetting('profile', 'gym_last', id);
  if (started) retagDay(id);
  sig = ''; applyState(S, false);
}
let gymAsk = null;
function retagDay(id) { // the whole day moves to the new gym: rewrite the gym tag on today's logged sets
  const g = gymById(id); if (!g) return;
  workoutRows().forEach(r => { const base = String(r.notes || '').replace(GYM_RE, '').replace(TRIP_RE, '').trim(); const nt = (base + ' ' + gymTagTxt(g.name, id === 'home' ? 'home' : 'trip:' + id, id === 'home' ? '' : r.sub)).trim(); const q = getQ(), pi = q.findIndex(x => x.action === 'log' && x.set.set_id === r.set_id); if (pi >= 0) { q[pi].set.notes = nt; q[pi].set.gym = id === 'home' ? g.name : 'trip:' + id + ' (' + g.name + ')'; setQ(q); } else enqueue({ action: 'edit', set_id: r.set_id, fields: { notes: nt } }); });
}
$('gchy').onclick = () => { const id = gymAsk; gymAsk = null; $('gchw').classList.remove('open'); popLayer('gch'); if (id) pickGym(id, true); };
$('gchx').onclick = () => $('gchn').onclick();
$('gchn').onclick = () => { gymAsk = null; $('gchw').classList.remove('open'); popLayer('gch'); render(); };
$('mrepl').onclick = () => { const ex = menuEx; closeMenu(true); openReplace(ex); };
// ---------- Replace sheet ----------
let rEx = null, rScope = 'workout', rReason = '', rMode = 'replace';
const PRIM = m => String(m || '').toLowerCase().split(/[,(]/)[0].replace(/\b(and|front|side|rear|upper|lower|mid|long head)\b/g, ' ').split(/\s+/).filter(Boolean);
function related(a, b) {
  if (!a || !b) return false;
  if (a.rest_muscle && a.rest_muscle === b.rest_muscle) return true;
  const x = PRIM(a.muscles), y = new Set(PRIM(b.muscles)); return x.some(w => y.has(w));
}
const baseOf = ex => ex.base || ex;
function swapLog() { const s = (S && S.settings && S.settings.swaps) || {}, pq = pendingSet().swaps || {}, l = localSet().swaps || {}; return Object.values(Object.assign({}, s, pq, l)).map(v => { try { return JSON.parse(v); } catch (e) { return null; } }).filter(Boolean).sort((a, b) => (b.at || '').localeCompare(a.at || '')); }
const ICO_V = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="M10 9l5 3-5 3z" fill="currentColor"/></svg>';
const ICO_H = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
function demoLink(c) { const u = c.video || 'https://www.youtube.com/results?search_query=' + encodeURIComponent(c.name + ' exercise demo'); return '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + (c.video ? 'Demo' : 'Find a demo') + '</a>'; }
// RP style picker: rows with muscle tag + equipment + last done, filter sheet, multi-select then Add.
let rSel = [], rF = { mg: [], eq: [], ty: [], done: false }, rDraft = null;
const grpOf = c => (window.CoachGroupOf ? window.CoachGroupOf(c) : '');
const eqOf = c => (window.CoachEquipOf ? window.CoachEquipOf(c) : '');
function lastDone(c) {
  if (!S || !S.rows) return '';
  const ks = new Set([P_.norm(c.name)].concat((c.aliases || []).map(P_.norm)));
  const ds = viewRows().filter(r => ks.has(P_.norm(r.exercise))).map(r => r.date).filter(Boolean).sort();
  return ds.length ? ds[ds.length - 1] : '';
}
function resItem(c, cur, custom) {
  const ok = rMode === 'add' || rMode === 'wblock' || rMode === 'board' || rMode === 'boardrep' || custom || related(c, cur), g = grpOf(c), e = eqOf(c), ld = custom ? '' : lastDone(c);
  const col = (window.CoachMGColor || {})[g] || '#9e9e9e', sel = rSel.some(x => P_.norm(x.name) === P_.norm(c.name));
  const ldTxt = ld ? new Date(ld + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: ld.slice(0, 4) === String(new Date().getFullYear()) ? undefined : 'numeric' }) : '';
  return '<div class="ri' + (sel ? ' sel' : '') + '" data-pick="' + esc(c.name) + '"' + (custom ? ' data-custom="1"' : '') + '><span class="ck"></span><div class="rt"><b>' + esc(custom ? 'Use "' + c.name + '"' : c.name) + '</b>' + '' + '<br>' +
    (custom ? '<span class="s2">Custom exercise. Coach looks it up later and adds a demo.</span>' :
      (g ? '<span class="mg" style="background:' + col + '">' + esc(g) + '</span>' : '<span class="s2">muscles unknown</span>') + (e ? ' <span class="s2">&bull; ' + esc(e) + '</span>' : '') + (ldTxt ? '<br><span class="rlast">Last done ' + esc(ldTxt) + '</span>' : '') + ' <span class="s2">&middot;</span> ' + demoLink(c)) +
    (ok ? '' : '<div class="warn">&#9888; Does not work the same muscles as ' + esc(cur.canonical) + '</div>') + '</div></div>';
}
function typOf(c) { return ((c && c.types) || []).map(s => String(s).toLowerCase().trim()).filter(Boolean); }
const RF_TYPES = [['warm-up', 'Warm-up'], ['compound', 'Compound'], ['isolation', 'Isolation'], ['stretch', 'Stretch']];
function rFilt(c) {
  if (rF.mg.length && !rF.mg.includes(grpOf(c))) return false;
  if (rF.eq.length && !rF.eq.includes(eqOf(c))) return false;
  if ((rF.ty || []).length && !rF.ty.some(x => typOf(c).includes(x))) return false;
  if (rF.done && !lastDone(c)) return false;
  return true;
}
function rPills() {
  const p = [];
  if (rF.mg.length) p.push(['mg', rF.mg.length === 1 ? rF.mg[0] : '+' + rF.mg.length + ' Muscle groups']);
  if (rF.eq.length) p.push(['eq', rF.eq.length === 1 ? rF.eq[0] : '+' + rF.eq.length + ' Equipment']);
  if ((rF.ty || []).length) p.push(['ty', rF.ty.length === 1 ? ((RF_TYPES.find(x => x[0] === rF.ty[0]) || [])[1] || rF.ty[0]) : '+' + rF.ty.length + ' Types']);
  if (rF.done) p.push(['done', 'Only done']);
  $('rpills').innerHTML = p.map(x => '<button type="button" class="pill" data-clr="' + x[0] + '">' + esc(x[1]) + '<b aria-label="Clear">&times;</b></button>').join('');
  $('rfb').textContent = p.length ? 'Filter (' + p.length + ')' : 'Filter';
}
function rRender() {
  rPills();
  const q = $('rq').value.trim(), cur = curInfo(rEx);
  const excl = rMode === 'board' || rMode === 'boardrep' ? bpExcl() : rMode === 'replace' ? new Set([idOf(rEx.canonical)]) : rMode === 'wblock' ? new Set() : new Set(cardsFor().map(c => idOf(c.canonical)));
  let list = (q ? searchCat(q, true) : catalog().slice().sort((a, b) => a.name.localeCompare(b.name))).filter(c => !excl.has(c.id || idOf(c.name)) && !excl.has(P_.norm(c.name)) && rFilt(c));
  const n = list.length; list = list.slice(0, 100);
  $('rres').innerHTML = (list.length ? list.map(c => resItem(c, cur)).join('') + (n > 100 ? '<div class="s2">Showing 100 of ' + n + '. Search or filter to narrow it.</div>' : '') : '<div class="s2">No match' + (rF.mg.length || rF.eq.length || (rF.ty || []).length || rF.done ? ' with these filters' : '') + '.</div>') +
    (q ? resItem({ name: q }, cur, true) : '');
  rGo();
}
function rGo() { const n = rSel.length; const adding = rMode === 'add' || rMode === 'wblock' || rMode === 'board'; $('rgo').classList.toggle('on', n > 0 || !adding); $('rgob').classList.toggle('dim', !n); $('rgob').textContent = adding ? 'Add' + (n > 1 ? ' ' + n + ' exercises' : '') : rSel[0] ? (rMode === 'boardrep' ? 'Use ' : 'Replace with ') + rSel[0].name : rMode === 'boardrep' ? 'Choose' : 'Replace'; }
function rToggle(name, custom) {
  const i = rSel.findIndex(x => P_.norm(x.name) === P_.norm(name));
  if (i >= 0) rSel.splice(i, 1); else if (rMode === 'add' || rMode === 'wblock' || rMode === 'board') rSel.push({ name, custom }); else rSel = [{ name, custom }];
  document.querySelectorAll('#repl .ri').forEach(el => el.classList.toggle('sel', rSel.some(x => P_.norm(x.name) === P_.norm(el.dataset.pick))));
  rGo();
}
function chipRow(id, all, on) { $(id).innerHTML = all.map(v => '<button type="button" data-v="' + esc(v) + '" class="' + (on.includes(v) ? 'on' : '') + '">' + esc(v) + '</button>').join(''); }
function openFilter() {
  rDraft = { mg: rF.mg.slice(), eq: rF.eq.slice(), ty: (rF.ty || []).slice(), done: rF.done };
  chipRow('rfmg', window.CoachMG || [], rDraft.mg); chipRow('rfeq', window.CoachEQ || [], rDraft.eq);
  $('rfty').innerHTML = RF_TYPES.map(x => '<button type="button" data-v="' + esc(x[0]) + '" class="' + (rDraft.ty.includes(x[0]) ? 'on' : '') + '">' + esc(x[1]) + '</button>').join('');
  $('rfdone').checked = rDraft.done;
  $('rfil').classList.add('open'); pushLayer('rfil', () => $('rfil').classList.remove('open'));
}
const closeFilter = () => { if (!$('rfil').classList.contains('open')) return; $('rfil').classList.remove('open'); popLayer('rfil'); };
$('rfb').onclick = openFilter; $('rfc').onclick = closeFilter; $('rfx').onclick = closeFilter;
$('rfil').addEventListener('click', e => {
  if (e.target.id === 'rfil') return closeFilter();
  const b = e.target.closest('.chips2 button'); if (!b) return;
  const arr = b.parentElement.id === 'rfmg' ? rDraft.mg : b.parentElement.id === 'rfeq' ? rDraft.eq : b.parentElement.id === 'rfty' ? rDraft.ty : null;
  if (!arr) return;
  const v = b.dataset.v, i = arr.indexOf(v);
  if (i >= 0) arr.splice(i, 1); else arr.push(v); b.classList.toggle('on', i < 0);
});
$('rfa').onclick = () => { rDraft.done = $('rfdone').checked; rF = rDraft; closeFilter(); rRender(); };
$('rpills').addEventListener('click', e => { const b = e.target.closest('[data-clr]'); if (!b) return; const k = b.dataset.clr; if (k === 'done') rF.done = false; else rF[k] = []; rRender(); });
// v115 (Jack, Oct 29): creating a new exercise asks for its equipment and body part first.
const CEX_EQ = [['machine', 'Machine'], ['cable', 'Cable'], ['smith', 'Smith machine'], ['barbell', 'Barbell'], ['ez', 'EZ bar'], ['hexbar', 'Hex bar'], ['dumbbell', 'Dumbbell'], ['bodyweight', 'Bodyweight'], ['bodyweight_loadable', 'Weighted bodyweight'], ['band', 'Band'], ['other', 'Other']];
let cexDone = null, cexName = '', cexEq = '', cexMg = [];
function cexRender() {
  $('cexeq').innerHTML = CEX_EQ.map(x => '<button type="button" data-v="' + x[0] + '" class="' + (cexEq === x[0] ? 'on' : '') + '">' + esc(x[1]) + '</button>').join('');
  $('cexmg').innerHTML = (window.CoachMG || []).map(v => '<button type="button" data-v="' + esc(v) + '" class="' + (cexMg.includes(v) ? 'on' : '') + '">' + esc(v) + (cexMg[0] === v && cexMg.length > 1 ? ' (primary)' : '') + '</button>').join('');
}
function classifyNew(name, done) {
  cexName = name.replace(/^./, x => x.toUpperCase()); cexDone = done; cexMg = []; cexEq = '';
  try { const t = window.CoachEquipType({ name: cexName }); if (t && t !== 'other') cexEq = t === 'machine_plate' ? 'machine' : t === 'machine_assisted' ? 'machine' : t; } catch (e) {}
  $('cexh').textContent = 'New exercise: ' + cexName; cexRender();
  $('cexw').classList.add('open'); pushLayer('cex', () => $('cexw').classList.remove('open'));
}
const cexClose = () => { $('cexw').classList.remove('open'); popLayer('cex'); };
$('cexeq').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; cexEq = b.dataset.v; cexRender(); };
$('cexmg').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; const v = b.dataset.v, i = cexMg.indexOf(v); if (i >= 0) cexMg.splice(i, 1); else if (cexMg.length < 3) cexMg.push(v); cexRender(); };
$('cexx').onclick = $('cexc').onclick = () => { cexDone = null; cexClose(); };
$('cexs').onclick = () => {
  if (!cexEq) return msgPop('Pick the equipment first.');
  if (!cexMg.length) return msgPop('Pick at least one body part.');
  const muscles = cexMg.join(', '), rm = cexMg[0].toLowerCase(), def = { id: xidFor(cexName), name: cexName, equip: cexEq, muscles, rest_muscle: rm, types: ['isolation'], at: new Date().toISOString() };
  if (!putJSON('custom_ex', P_.norm(cexName), def, { what: 'custom exercise' })) return;
  putSetting('pending_exercises', P_.norm(cexName), JSON.stringify({ name: cexName, at: def.at, wid: viewId, equip: cexEq, muscles, created: true }));
  const d = cexDone; cexDone = null; cexClose(); if (d) d(cexName);
};
$('rgob').onclick = () => {
  const nc = rSel.find(x => x.custom && !catFind(x.name));
  if (nc) return classifyNew(nc.name, nm => { nc.name = nm; $('rgob').onclick(); });
  if (!rSel.length) return msgPop(rMode === 'add' || rMode === 'wblock' || rMode === 'board' ? 'Pick an exercise first. Tap one in the list, then tap Add.' : 'Pick an exercise first. Tap one in the list, then tap Replace.'); if (rMode === 'board' || rMode === 'boardrep') bpPicked(rSel.slice()); else if (rMode === 'wblock') addWblockMany(rSel.slice()); else if (rMode === 'add') addMany(rSel.slice()); else pickReplace(rSel[0].name, !!rSel[0].custom); };
function curInfo(ex) { return { canonical: ex.canonical, name: ex.canonical, muscles: ex.muscles, rest_muscle: ex.rest_muscle, types: ex.types }; }
function replMode(add) {
  rMode = add ? 'add' : 'replace';
  $('rscope').previousElementSibling.textContent = add ? 'Add for' : 'Replace for';
  $('rscope').style.display = $('rscope').previousElementSibling.style.display = '';
  $('rreason').style.display = $('rreason').previousElementSibling.style.display = add ? 'none' : '';
}
function openAdd() {
  replMode(true); rEx = { canonical: 'this workout', note: {}, muscles: '', types: [] }; rScope = 'workout'; rReason = 'added';
  $('rh').textContent = 'Add exercise to ' + wLabel(viewId); setSeg('rscope', 's', rScope);
  $('rq').value = ''; $('rlist').innerHTML = ''; $('rundo').style.display = 'none'; rSel = []; rF = { mg: [], eq: [], ty: [], done: false }; rRender();
  $('repl').classList.add('open'); pushLayer('repl', () => $('repl').classList.remove('open'));
  requestAnimationFrame(() => { $('repl').querySelector('.in').scrollTop = 0; });
}
function addMany(items) {
  try {
    const k = addKey(rScope); let list = readAdds(k); const added = [], unknown = [];
    items.forEach(it => {
      const c = catFind(it.name), to = c ? c.name : it.name.replace(/^./, x => x.toUpperCase());
      if (cardsFor().some(x => sameEx(x.canonical, to)) || list.some(a => sameEx(a.name, to))) return;
      list = list.concat([Object.assign({ id: exRef(to), name: to, at: new Date().toISOString() }, rScope === 'block' ? { from: viewId } : {})]); added.push(to);
      if (!c) { unknown.push(to); putSetting('pending_exercises', P_.norm(to), JSON.stringify({ name: to, at: new Date().toISOString(), wid: viewId, added: true, scope: rScope })); }
    });
    if (!added.length) return toast('Already in this workout.');
    if (!putJSON('adds', k, list, { what: 'added exercises' })) return;
    closeRepl(); swapMemo = {}; sig = ''; applyState(S, true);
    if (unknown.length) toast("Added it for now. I'll look it up and add the info, like a demo, later.", 7000);
  } catch (e) { closeRepl(); toast('Could not add: ' + (e && e.message || e), 6000); }
}
function pickAdd(name, custom) {
  try {
    const c = catFind(name), to = c ? c.name : name.replace(/^./, x => x.toUpperCase());
    if (cardsFor().some(x => sameEx(x.canonical, to))) return toast(to + ' is already in this workout.');
    const k = addKey(rScope), list = readAdds(k).concat([Object.assign({ id: exRef(to), name: to, at: new Date().toISOString() }, rScope === 'block' ? { from: viewId } : {})]);
    if (!putJSON('adds', k, list, { what: 'added exercises' })) return;
    if (!c) putSetting('pending_exercises', P_.norm(to), JSON.stringify({ name: to, at: new Date().toISOString(), wid: viewId, added: true, scope: rScope }));
    closeRepl(); swapMemo = {}; sig = ''; applyState(S, true);
    if (!c) toast("Added it for now. I'll look it up and add the info, like a demo, later.", 7000);
  } catch (e) { closeRepl(); toast('Could not add: ' + (e && e.message || e), 6000); }
}
function openReplace(ex) {
  replMode(false); rEx = ex; rScope = 'workout'; rReason = '';
  $('rh').textContent = 'Replace ' + ex.canonical;
  setSeg('rscope', 's', rScope); setSeg('rreason', 'r', '');
  $('rq').value = ''; rSel = [];
  { const g = grpOf(catFind(ex.canonical) || { name: ex.canonical, muscles: ex.muscles, rest_muscle: ex.rest_muscle, equip: ex.equip }); rF = { mg: g ? [g] : [], eq: [], ty: [], done: false }; }
  $('rundo').style.display = ex.swappedFrom ? 'block' : 'none';
  if (ex.swappedFrom) $('rundo').textContent = 'Go back to ' + ex.swappedFrom;
  const b = baseOf(ex), cur = curInfo(ex), cat = catalog(), excl = new Set([idOf(ex.canonical)].concat(cardsFor().map(c => idOf(c.canonical))));
  const used = []; swapLog().forEach(x => { if (sameEx(x.from, b.canonical) && x.to && !excl.has(idOf(x.to)) && !used.some(u => sameEx(u.name, x.to)) && x.reason !== 'undo') used.push(catFind(x.to) || { name: x.to, muscles: '' }); });
  if (ex.swappedFrom && !excl.has(idOf(b.canonical))) excl.add(idOf(b.canonical));
  used.forEach(u => excl.add(idOf(u.name)));
  const iso = (ex.types || []).includes('isolation');
  const same = cat.filter(c => !excl.has(c.id || idOf(c.name)) && related(c, cur))
    .map(c => ({ c, sc: (c.rest_muscle === ex.rest_muscle ? 4 : 0) + (((c.types || []).includes('isolation')) === iso ? 2 : 0) + (c.mine ? 1 : 0) }))
    .sort((a, b) => b.sc - a.sc).slice(0, 4).map(x => x.c);
  $('rlist').innerHTML = (used.length ? '<label>You used before</label>' + used.slice(0, 4).map(c => resItem(c, cur)).join('') : '') +
    '';
  rRender();
  $('repl').classList.add('open'); swapLayer('menu', 'repl', () => $('repl').classList.remove('open'));
  requestAnimationFrame(() => { $('repl').querySelector('.in').scrollTop = 0; });
}
function setSeg(id, attr, v) { document.querySelectorAll('#' + id + ' button').forEach(b => b.classList.toggle('on', b.dataset[attr] === v)); }
document.querySelectorAll('#rscope button').forEach(b => b.onclick = () => { rScope = b.dataset.s; setSeg('rscope', 's', rScope); });
document.querySelectorAll('#rreason button').forEach(b => b.onclick = () => { rReason = b.dataset.r; setSeg('rreason', 'r', rReason); });
const SYN = { db: 'dumbbell', dbs: 'dumbbell', bb: 'barbell', hs: 'hammer', 'plate-loaded': 'hammer', pec: 'chest', pecs: 'chest', delt: 'delts', shoulder: 'delts', shoulders: 'delts', lat: 'lats', tri: 'triceps', tris: 'triceps', bi: 'biceps', bis: 'biceps', quad: 'quads', ham: 'hamstrings', hams: 'hamstrings', glute: 'glutes', trap: 'traps', ab: 'abs' };
function searchCat(q, all) {
  const toks = q.toLowerCase().split(/[^a-z0-9-]+/).filter(Boolean).map(t => SYN[t] || t).map(t => t.length > 3 ? t.replace(/s$/, '') : t);
  if (!toks.length) return [];
  const cur = curInfo(rEx);
  return catalog().filter(c => { const h = (c.name + ' ' + (c.aliases || []).join(' ') + ' ' + c.muscles + ' ' + c.equip + ' ' + c.rest_muscle).toLowerCase().replace(/shoulders?/g, 'delts shoulder'); return toks.every(t => h.includes(t)); })
    .sort((a, b) => (related(b, cur) - related(a, cur)) || a.name.localeCompare(b.name)).slice(0, all ? 1000 : 15);
}
$('rq').oninput = rRender;
$('repl').addEventListener('click', e => {
  if (e.target.id === 'repl') return closeRepl();
  if (e.target.closest('a')) return;
  const it = e.target.closest('[data-pick]'); if (it) rToggle(it.dataset.pick, !!it.dataset.custom);
});
const closeRepl = () => { $('repl').classList.remove('open'); popLayer('repl'); };
$('rclose').onclick = closeRepl;
async function pickReplace(name, custom) {
  if (!rReason) { $('rreason').scrollIntoView({ block: 'center' }); msgPop('Pick a reason first: Equipment busy, Pain or Preference. Then tap Replace again.'); return; }
  const ex = rEx, b = baseOf(ex), c = catFind(name) || { name: custom ? name.replace(/^./, x => x.toUpperCase()) : name, muscles: '' }, to = c.name;
  if (sameEx(to, ex.canonical)) return toast('That is the current exercise.');
  if (cardsFor().some(x => x !== ex && sameEx(x.canonical, to))) return msgPop(to + ' is already in this workout. The same exercise can\'t be in one workout twice, so pick a different one.');
  if (!related(c, curInfo(ex)) && !(await askBox({ title: 'Replace anyway?', body: to + (c.muscles ? ' works ' + c.muscles.toLowerCase() : ' has no muscle info') + ', not the same muscles as ' + ex.canonical + '.', ok: 'Replace' }))) return;
  const blk = blockOf(viewWeek());
  if (rScope === 'block' && !(b.types || []).includes('isolation') && !(await askBox({ title: 'Replace a main lift?', body: b.canonical + ' is a main lift, fixed for the block. Replace it with ' + to + ' for the rest of Block ' + blk + '?', ok: 'Replace' }))) return;
  if (rowsFor(ex, true).length && !(await askBox({ title: 'Replace anyway?', body: 'You already logged ' + ex.canonical + ' sets in this workout. They stay in your log.', ok: 'Replace' }))) return;
  const unknown = !catFind(to);
  try {
    applySwap(b, to, rScope, rReason, ex.canonical, unknown);
    // Unknown names wait in settings scope 'pending_exercises' (Settings sheet) for Coach to add to the library.
    if (unknown) putSetting('pending_exercises', P_.norm(to), JSON.stringify({ name: to, at: new Date().toISOString(), wid: viewId, replaced: b.canonical, scope: rScope, reason: rReason }));
  } catch (e) { closeRepl(); toast('Could not replace: ' + (e && e.message || e), 6000); return; }
  closeRepl();
  if (unknown) toast("Replaced it for now. I'll look it up and add the info, like a demo, later.", 7000);
}
function applySwap(b, to, scope, reason, was, custom) {
  const blk = blockOf(viewWeek()), back = sameEx(to, b.canonical);
  if (scope === 'block') { if (back) putSetting(b.canonical, 'bswap:B' + blk, ''); else if (!putJSON(b.canonical, 'bswap:B' + blk, { to, from: viewId }, { what: 'swap' })) return; if (getSetting(b.canonical, 'swap:' + viewId)) putSetting(b.canonical, 'swap:' + viewId, ''); }
  else putSetting(b.canonical, 'swap:' + viewId, back && !swapInfo(b) ? '' : to);
  putJSON('swaps', 's' + Date.now().toString(36), (Object.assign({ at: new Date().toISOString(), wid: viewId, block: blk, from: b.canonical, was, to, from_id: exRef(b.canonical), to_id: exRef(to), scope, reason }, custom ? { custom: true, pending: 'pending_exercises' } : {})));
  swapMemo = {}; sig = ''; applyState(S, true);
}
$('rundo').onclick = async () => {
  const ex = rEx, b = baseOf(ex); if (!ex.swappedFrom) return;
  if (ex.swapScope === 'workout') { putSetting(b.canonical, 'swap:' + viewId, ''); if (swapInfo(b)) putSetting(b.canonical, 'swap:' + viewId, b.canonical); }
  else { if (!(await askBox({ title: 'Go back?', body: 'Go back to ' + b.canonical + ' for the rest of Block ' + blockOf(viewWeek()) + '?', ok: 'Go back' }))) return; const v = sJSON(b.canonical, 'bswap:B' + blockOf(viewWeek()), {}); putSetting(b.canonical, 'bswap:B' + blockOf(viewWeek()), v.from === viewId ? '' : JSON.stringify({ to: b.canonical, from: viewId })); }
  putJSON('swaps', 's' + Date.now().toString(36), ({ at: new Date().toISOString(), wid: viewId, block: blockOf(viewWeek()), from: b.canonical, was: ex.canonical, to: b.canonical, scope: ex.swapScope, reason: 'undo' }));
  closeRepl(); swapMemo = {}; sig = ''; applyState(S, true);
};
function histLine(rs) { // RP style: '160 lbs x 12, 12, 7' or '190 x 11, 180 x 8, 8 +1D'
  const ld = r => String(r.total_load || r.load || ''), rp = r => (r.left_reps || r.right_reps) ? (r.left_reps || '-') + '/' + (r.right_reps || '-') : String(r.reps || '');
  const tag = r => (+r.drops ? ' +' + r.drops + 'D' : '') + (miniOf(r) ? ' +' + miniOf(r) + 'M' : '');
  const same = rs.every(r => ld(r) === ld(rs[0])), u = isStretch(exFor(rs[0].exercise)) ? '°' : ' lbs';
  if (same) return (ld(rs[0]) ? ld(rs[0]) + u + ' x ' : '') + rs.map(r => rp(r) + tag(r)).join(', ');
  let prev = null; return rs.map(r => { const w = ld(r), t = (w !== prev ? (w || 'BW') + ' x ' : '') + rp(r) + tag(r); prev = w; return t; }).join(', ');
}
let histEx = null, histMonths = 2;
const HIST_CHUNK = 2; // months per load; the first load stops 2 months back, Load older goes further
function openHistory(ex, fromMenu, keep) {
  if (!keep) histMonths = HIST_CHUNK; histEx = ex;
  const c = tripCfg(), gid = curGymId(), port = portableEx(ex), gname = port ? 'All gyms' : gid === 'home' ? (homeGym() || 'Home gym') : c.name;
  const all = viewRows(false, true).filter(r => (port || tripGymOf(r) === gid) && keysOf(ex).has(P_.norm(r.exercise))).sort((a, b) => tsOf(a) - tsOf(b));
  const cut = new Date(S.today + 'T12:00:00'); cut.setMonth(cut.getMonth() - histMonths); const cutIso = cut.toISOString().slice(0, 10);
  const rs = all.filter(r => (r.date || '') >= cutIso), older = all.length - rs.length;
  $('hgym').textContent = 'Gym: ' + gname + ' · newest first · ' + (older ? 'since ' + cut.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'all sets');
  $('hmore').style.display = older ? 'block' : 'none'; $('hmore').textContent = 'Load older (' + older + (older === 1 ? ' set' : ' sets') + ')';
  const by = {}; rs.forEach(r => { const k = (r.workout && wParse(r.workout) ? r.workout : r.date) || widOf(r); (by[k] = by[k] || []).push(r); });
  const ks = Object.keys(by).sort((a, b) => (tsOf(by[b][0]) - tsOf(by[a][0])) || (by[b][0].date || '').localeCompare(by[a][0].date || ''));
  const td = trainDays(); let lastB = null;
  $('hh').textContent = ex.canonical;
  $('hb').innerHTML = ks.length ? ks.map(k => {
    const g = by[k], p = wParse(widOf(g[0])), w = p ? p.w : weekOf(g[0].date), dl = isDeload(w), bl = blockOf(w);
    const dn = p ? td.indexOf(p.day) + 1 : 0, dt = g[0].date ? new Date(g[0].date + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';
    const head = bl !== lastB ? '<div class="hm">Block ' + bl + '</div>' : ''; lastB = bl;
    const tr = g.find(isTrip), trTxt = tr ? '<div class="s2 trip">' + esc(tr.gym_name) + (subOf(tr) ? ': did ' + esc(subOf(tr)) : '') + '</div>' : '';
    const wid = widOf(g[0]), pain = getSetting(ex.canonical, 'pain:' + wid), note = getSetting(ex.canonical, 'note:' + wid);
    return head + '<div class="hr' + (dl ? ' dl' : '') + '"><div class="hl">' + esc(histLine(g)) + trTxt + (pain ? '<div class="s2">pain ' + esc(pain) + '</div>' : '') + (note ? '<div class="s2"><i>' + esc(note) + '</i></div>' : '') + '</div><div class="hx">' + (dl ? 'DELOAD' : 'WEEK ' + wib(w)) + (dn > 0 ? ' - DAY ' + dn : '') + '<br>' + esc(dt) + '</div></div>';
  }).join('') : '<div class="s2">' + (older ? 'Nothing in the last ' + histMonths + ' months. Tap Load older.' : 'No history at ' + esc(gname) + ' yet.') + '</div>';
  if (keep) return;
  $('hist').classList.add('open');
  const close = () => $('hist').classList.remove('open');
  if (fromMenu) swapLayer('menu', 'hist', close); else pushLayer('hist', close);
}
const closeHist = () => { $('hist').classList.remove('open'); popLayer('hist'); };
$('hclose').onclick = closeHist;
$('hmore').onclick = () => { histMonths += HIST_CHUNK; if (histEx) openHistory(histEx, false, true); };
$('hist').addEventListener('click', e => { if (e.target.id === 'hist') closeHist(); });

// ---------- Render ----------
function btnLabel(ex) {
  const t = getT();
  if (ex.single && t && t.firstSide && sameEx(t.exercise, ex.canonical)) return isStretch(ex) ? 'Second side done: log hold' : 'Second side done: log set';
  return ex.single ? (isStretch(ex) ? 'First side done' : 'First side done') : (isStretch(ex) ? 'Hold done' : 'Set done');
}
const cnClosed = () => jget('coach_cn_closed', []);
// v121: two-line exercise names get extra header padding so they look balanced.
function markTwo() { document.querySelectorAll('.card h2 .ttl .tn').forEach(t => { const lh = parseFloat(getComputedStyle(t).lineHeight) || 20; t.closest('h2').classList.toggle('two', t.offsetHeight > lh * 1.5); }); }
window.addEventListener('resize', () => markTwo());
// v121: Instructions box. Open by default only for a first-time exercise (no earlier sets at any gym); otherwise closed at the start of every workout. Taps are remembered for this workout only.
const cnKey = () => 'coach_cn_wk_' + P + '_' + viewId;
const cnOpen = ex => { const m = jget(cnKey(), {}); if (Object.prototype.hasOwnProperty.call(m, ex.canonical)) return !!m[ex.canonical]; return !everDone(ex); };
// v122: 'first time' = no logged sets at ANY gym before this workout (ignores the per-gym machine history rule), matched by the library name, aliases, and the replaced base.
function everDone(ex) {
  const ks = new Set(keysOf(ex)); const add = n => { if (!n) return; ks.add(P_.norm(n)); const c = catFind(n); if (c) { ks.add(P_.norm(c.name)); (c.aliases || []).forEach(x => ks.add(P_.norm(x))); } };
  add(ex.canonical); add(ex.name); add(ex.swappedFrom); if (ex.base) { add(ex.base.canonical); add(ex.base.name); (ex.base.match_keys || []).forEach(k => ks.add(k)); }
  const ids = new Set([ex.canonical, ex.name, ex.swappedFrom, ex.base && ex.base.canonical].filter(Boolean).map(idOf));
  return viewRows(false, true).some(r => (ks.has(P_.norm(r.exercise)) || ids.has(idOf(r.exercise))) && widOf(r) !== viewId);
}
function gymBind(main) {
  const sel = main.querySelector('#gymsel'); if (sel) sel.onchange = () => pickGym(sel.value);
}
// Message-only pop-up (tap anywhere to close).
function msgPop(m) { $('msgt').textContent = m; $('msgw').classList.add('open'); pushLayer('msg', () => $('msgw').classList.remove('open')); }
$('msgw').onclick = () => { $('msgw').classList.remove('open'); popLayer('msg'); };
// Coach tips pop up only right after Start workout and right after the last planned set of an exercise, for the next unlogged exercise. Once per exercise per workout.
const sentence = t => { t = String(t || '').trim(); if (!t) return ''; t = t[0].toUpperCase() + t.slice(1); return /[.!?]$/.test(t) ? t : t + '.'; };
// Rule (Jack, Oct 20, 2026): the tip pop-up shows only day-specific custom tips, never the default library tip or other card text.
// Custom = the program line's 'Note:' for that day plus this week's notes for this exercise on this day. None = no pop-up (the card still shows the default tips).
// v134 (Jack, Nov 8, 2026): stall = same settled load and same reps, every set to failure (technical counts), two sessions in a row.
function stallOf(ex, ls) {
  try {
    ls = ls || lastSession(ex); if (!ls || isDeload(viewWeek())) return null;
    const rows = ls.rows, sw = settled(rows); if (sw == null || !(sw > 0)) return null;
    const at = rows.filter(r => num(r.load) === sw), top = Math.max(0, ...at.map(r => repN(r) || 0));
    const pv = lastSession(ex, ls.date), pr = pv ? pv.rows : [], psw = settled(pr), atP = pr.filter(r => num(r.load) === psw);
    const fail = a => a.length && a.every(r => r.failure_type && r.failure_type !== 'not to failure' && r.failure_type !== 'warm-up');
    return psw === sw && atP.length === at.length && atP.every((r, i) => repN(r) === repN(at[i])) && fail(at) && fail(atP) ? { sw, top } : null;
  } catch (e) { return null; }
}
const stallMsg = k => 'You have stalled at ' + k.sw + ' lbs for ' + k.top + ' reps two sessions in a row. Push for ' + (k.top + 1) + ' reps at ' + k.sw + ' today, because one more rep is how you break the stall.';
// v149 (Jack, Nov 20): on a deload week the tip pop-up and the last-set tip drop failure and technique sentences ('Take the last set to failure only if the arm is good') and say the deload effort line instead.
const DL_TIP_RE = /\b(?:true failure|technical failure|to failure|failure|drop[- ]?sets?|myo[- ]?reps?|myo[- ]?rep match|run(?:ning)? the rack|rest[- ]pause|\d\s*-\s*\d\s*reps?\s*short|(?:two|2) to (?:three|3) reps?\s*short)\b/i;
function dlTips(ex, tips) {
  if (!dlNow() || isStretch(ex)) return tips;
  let cut = false; const out = [];
  tips.forEach(t => { const keep = String(t).split(/(?<=[.!?])\s+/).filter(x => { const bad = DL_TIP_RE.test(x); if (bad) cut = true; return !bad; }).join(' ').trim(); if (keep) out.push(keep); });
  return cut ? out.concat([DL_EFFORT]) : out;
}
function tipsFor(ex) { const n = ex.note || {}; let w = []; try { w = weekNotesFor(ex).map(x => x.text); } catch (e) {} const sk = ex.bodyweight || isStretch(ex) ? null : stallOf(ex); return dlTips(ex, (sk ? [stallMsg(sk)] : []).concat(n.custom ? [n.custom] : []).concat(w).map(x => uniTxt(ex, x)).map(sentence).filter(Boolean)); }
// v86 (Jack, Oct 21): daily quote, preloaded with the program (the '## Daily quotes' block that build-quotes.py writes into program.md from the Coach Quotes sheet). No fetch at workout start.
function quoteToday() {
  const s = (S && S.program) || '', d = (S && S.today) || ''; if (!d) return null;
  const m = s.match(new RegExp('^- ' + d + ' \\| (.+?) \\| ?(.*)$', 'm')); return m ? { q: m[1].trim(), a: m[2].trim() } : null;
}
function tipShow(ex, force, withQuote) { // force: ignore the seen list. Both triggers (Rule 1 Start, Rule 2 last set) pass force; the seen list no longer suppresses either
  tipAfter = null; if (!canLog()) return false;
  const bq = withQuote && bdayToday(), qt = withQuote ? (bq ? bdayLine(BDAY_PRE, bq) : quoteToday()) : null; if (!ex && !qt) return false;
  const k = 'coach_tips_' + P + '_' + viewId, seen = jget(k, []); if (!qt && !force && seen.includes(ex.canonical)) return false;
  const tips = ex ? tipsFor(ex) : []; if (!tips.length && !qt) return false;
  if (ex && tips.length && !seen.includes(ex.canonical)) { seen.push(ex.canonical); jset(k, seen); }
  const qh = qt ? '<figure class="qt"><blockquote>' + esc(qt.q) + '</blockquote>' + (qt.a ? '<figcaption>' + esc(qt.a) + '</figcaption>' : '') + '</figure>' : '';
  const th = tips.length ? (qt ? '<h4 class="tiph2">Coach tip: ' + esc(ex.canonical) + '</h4>' : '') + tips.map(t => '<p>' + esc(t) + '</p>').join('') : '';
  $('tiph').textContent = qt ? '' : 'Coach tip: ' + ex.canonical; $('tiph').hidden = !!qt; $('tipb').innerHTML = qh + th;
  tipGuard = Date.now(); $('tipw').classList.add('open'); pushLayer('tip', () => { $('tipw').classList.remove('open'); const f = tipAfter; tipAfter = null; if (f) setTimeout(f, 250); }); return true;
}
function quoteEnd() { // v151: dated finish quote first. v150 (Jack, Nov 20): the finish quote comes only from Daily quotes dated before today, so it never previews today's or an upcoming daily quote. Deterministic per date, skips the last 7 finish quotes shown on this phone.
  const d = String((S && S.today) || ''); if (!d) return null;
  { // v151 (Jack, Nov 20): the dated finish quote from the '## Daily finish quotes' block (a different quote every day, never a start quote) comes first; the past-dated pick below is only the fallback when a date is missing.
    const fm = ((S && S.program) || '').match(new RegExp('^- finish ' + d + ' \\| (.+?) \\| ?(.*)$', 'm')); if (fm) return { q: fm[1].trim(), a: fm[2].trim() };
  }
  const all = [...((S && S.program) || '').matchAll(/^- (\d{4}-\d{2}-\d{2}) \| (.+?) \| ?(.*)$/gm)].filter(m => m[1] < d).map(m => ({ q: m[2].trim(), a: m[3].trim() }));
  if (!all.length) return null;
  const k = 'coach_endq_' + P, h = jget(k, { d: '', q: '', l: [] });
  if (h.d === d) { const same = all.find(x => x.q === h.q); if (same) return same; }
  const n = +d.replace(/\D/g, '') || 0, recent = (h.l || []).slice(-7);
  let i = (n * 7919) % all.length, pick = all[i];
  for (let t = 0; t < all.length; t++) { const c = all[(i + t) % all.length]; if (!recent.includes(c.q)) { pick = c; break; } }
  jset(k, { d, q: pick.q, l: (h.d === d ? (h.l || []) : (h.l || []).concat(h.q ? [h.q] : [])).slice(-30) });
  return pick;
}
function endQuoteShow() { const bd = bdayToday(), qt = bd ? bdayLine(BDAY_POST, bd) : quoteEnd(); $('tiph').textContent = ''; $('tiph').hidden = true; $('tipb').innerHTML = '<p class="fin">' + (bd ? 'Workout finished. Happy birthday, ' + esc(bd.name) + '.' : 'Workout finished. Nice work.') + '</p>' + (!qt ? '' : '<figure class="qt"><blockquote>' + esc(qt.q) + '</blockquote>' + (qt.a ? '<figcaption>' + esc(qt.a) + '</figcaption>' : '') + '</figure>'); tipGuard = Date.now(); $('tipw').classList.add('open'); pushLayer('tip', () => { $('tipw').classList.remove('open'); tipConfettiOff(); });
  if (bd) requestAnimationFrame(() => confetti($('tipc'), 8000)); } // v144: animated confetti behind the post-workout birthday window
function tipConfettiOff() { const c = $('tipc'); if (c && !c.hidden) { if (confettiStop) confettiStop(); c.hidden = true; } }
let tipGuard = 0, tipAfter = null; // v149: tipAfter = what to do when the open tip window closes (set by firstLogQuote)
// v146: ignore a leftover Start-workout tap on the backdrop so the quote stays until Jack closes it
const tipClose = () => { $('tipw').classList.remove('open'); tipConfettiOff(); popLayer('tip'); const f = tipAfter; tipAfter = null; if (f) setTimeout(f, 250); };
$('tipok').onclick = tipClose; $('tipx').onclick = tipClose; $('tipw').addEventListener('click', e => { if (e.target.id === 'tipw' && Date.now() - tipGuard > 800) tipClose(); });
// v129 (Jack, Nov 2): the next exercise = the first card from the top (not after the current one) that still has unlogged sets and is not marked skipped,
// e.g. dips passed over earlier come before the card below the one just finished. Scroll, rest bar Next, and coach tip all use this.
function nextUp(cur) {
  const cn = cur ? cur.canonical : null, list = cardsFor().filter(x => x.canonical !== cn);
  const left = x => rowsFor(x, true).length < plannedCount(x);
  return list.find(x => left(x) && !(+dayVal(x, 'skip') > 0)) || list.find(left) || null;
}
const barH = () => { const t = $('timer'); return t && getComputedStyle(t).position === 'fixed' ? t.getBoundingClientRect().bottom : 0; };
function tipUpcoming(force, withQuote, cur) { // after Start workout or after the last planned set: scroll to the next unlogged exercise; pop up only if it has a custom tip
  const list = cardsFor(), nx = nextUp(cur), i = nx ? list.findIndex(x => x.canonical === nx.canonical) : -1; if (i < 0) { if (withQuote) tipShow(null, force, true); return; }
  const c = $('c' + i); if (c) { const off = Math.max(barH(), 0); scrollTo({ top: Math.max(0, scrollY + c.getBoundingClientRect().top - off - 8), behavior: 'smooth' }); }
  setTimeout(() => tipShow(list[i], force, withQuote), 500);
}
// Rule 2 (intended): after the last planned set of an exercise, the next unlogged exercise's tip pops up even if it was seen before.
function tipNext(ex) { if (rowsFor(ex, true).length >= plannedCount(ex)) tipUpcoming(true, false, ex); }
function render() {
  if (drag || wbDrag) { if (drag) drag.rerender = true; return; } // v135: a background refresh (20 s load) mid-drag rebuilt the cards, so the drop was lost; render once the finger lifts
  const main = $('main'), d = days[dayKey];
  const nx = loggableId();
  $('prof').value = P;
  if (!d) {
    $('sub').textContent = subWeek() + ' - Unplanned (' + dayKey[0].toUpperCase() + dayKey.slice(1) + ')';
    const ws = wStatus()[viewId];
    main.innerHTML = '<div id="meso">' + mesoHTML() + '</div><div class="empty"><b>Unplanned</b><br>' + (S.program ? 'No session written for ' + esc(dayKey[0].toUpperCase() + dayKey.slice(1)) + ' yet. Ask Coach to write it.' : 'No program file found for this profile yet. Ask Coach to write one.') + '</div>' +
      (!ws && canLog() ? '<button class="btn sec" id="uskip">Skip this workout</button>' : '');
    gymBind(main); main.onclick = e => { if (e.target.closest('#uskip')) skipWorkout(); };
    return;
  }
  $('sub').textContent = subWeek() + ' - ' + titleGym(titleCase(d.title));
  main.innerHTML = '<div id="meso">' + mesoHTML() + '</div><div id="wstart">' + wstartHTML() + '</div>' + weekBoxHTML(weekNotesFor(null), true) + wblockHTML() + cardsFor().map((ex, i) => {
    const n = ex.note, dl = dlNow() && !isStretch(ex); // v148 (Jack, Nov 16): deload cards say easy sets with plenty in reserve, not 'True failure. Last set: drop set'
    const chips = (dl ? [n.sets ? String(n.sets).replace(/^(\d+)/, m => String(Math.ceil(+m / 2))) : '', n.failure || (n.plan_txt || []).length ? 'Easy sets, plenty in reserve' : '', n.rest] : [n.sets].concat(n.plan_txt || []).concat([n.failure, n.rest])).filter(Boolean).map(c => '<span class="chip">' + esc(c) + '</span>').join('');
    const TECH_TXT = /\b(?:drop[- ]?sets?|myo[- ]?reps?|myo[- ]?rep match|run(?:ning)? the rack|rest[- ]pause|failure)\b/i;
    const cue = dl && ex.cue ? String(ex.cue).replace(/,?\s*(?:and\s+)?(?:stop|go|take it)\s+(?:at|to)\s+(?:technical|true)\s+failure/gi, '').replace(/\s*Last set:[^.]*\.?/gi, '').replace(/\s+([.,])/g, '$1').trim() : ex.cue;
    const tips = dl ? [DL_EFFORT].concat(cue ? [cue] : []).concat(n.extra.filter(x => !PRIMER_RE.test(x) && !TECH_TXT.test(x))) : (ex.cue ? [ex.cue] : []).concat(n.extra.filter(x => !PRIMER_RE.test(x))).concat(methodOf(ex) === 'match' ? [TECH.match.info] : []);
    const extra = tips.length ? '<ul>' + tips.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '';
    return '<div class="card" id="c' + i + '" data-name="' + esc(ex.canonical) + '"><h2><span class="grip" aria-label="Drag to reorder">&#8801;</span><span class="ttl"><span class="tn">' + (i + 1) + '. ' + esc(ex.canonical) + '</span>' + (ex.muscles ? '<span class="tm">' + esc(ex.muscles) + '</span>' : '') + '</span>' + (ex.video ? '<a class="ico" href="' + esc(ex.video) + '" target="_blank" rel="noopener noreferrer" aria-label="Demo video">' + ICO_V + '</a>' : '<span class="ico off" aria-label="No demo video">' + ICO_V + '</span>') + '<button type="button" class="ico" data-hi="' + i + '" aria-label="History">' + ICO_H + '</button>' + '<button class="menu-btn" data-m="' + i + '" aria-label="Exercise menu">&#8943;</button></h2><div class="cbody">' +
      (ex.swappedFrom ? '<div class="swp">Replaces ' + esc(ex.swappedFrom) + (ex.swapScope === 'block' ? ' for the rest of this block' : ' in this workout') + '</div>' : '') +
      (dayVal(ex, 'pain') ? '<div class="pain">Joint pain today: ' + esc(dayVal(ex, 'pain')) + '</div>' : '') +
      (dayVal(ex, 'note') ? '<div class="dnote">Note: ' + esc(dayVal(ex, 'note')) + '</div>' : '') +
      '<details class="note cn" data-cn="' + esc(ex.canonical) + '"' + (cnOpen(ex) ? ' open' : '') + '><summary><b>Instructions</b><span class="cnbtn" role="img" aria-label="' + (cnOpen(ex) ? 'Collapse instructions' : 'Expand instructions') + '"><span class="circ"><span class="chev"></span></span></span></summary><div class="chips">' + chips + '</div>' + extra + '</details>' + weekBoxHTML((() => { const sk = ex.bodyweight || isStretch(ex) ? null : stallOf(ex); return (sk ? [{ text: stallMsg(sk), stall: true }] : []).concat(weekNotesFor(ex)); })()) +
      '<div class="setup" data-su="' + i + '"><b>Setup:</b> <span id="su' + i + '">' + esc(setupFor(ex) || (isPM(ex) ? 'tap to add (seat, handles, angle)' : plateT(ex) ? 'tap to add (bar weight, e.g. 45 lb bar)' : 'tap to add (seat, pins, angle)')) + '</span> <span class="ed">edit</span></div>' +
      warmHTML(ex, i, cardsFor()) +
      '<div class="last" id="l' + i + '">' + esc(lastTime(ex)) + '</div>' +
      '<ul class="sets" id="s' + i + '">' + setsHTML(ex) + '</ul>' +
      '</div></div>';
  }).join('') + /* v139 (Jack, Nov 10): the day-level program notes box above Finish workout is gone on every day */
    '<div id="finwrap"></div>';
  main.querySelectorAll('[data-su]').forEach(el => el.onclick = () => editSetup(+el.dataset.su));
  main.querySelectorAll('[data-hi]').forEach(b => b.onclick = e => { e.stopPropagation(); const ex = cardsFor()[+b.dataset.hi]; if (ex) openHistory(ex); });
  main.querySelectorAll('.card h2 .ico.off').forEach(b => b.onclick = e => { e.stopPropagation(); toast('No demo video for this exercise yet'); });
  main.querySelectorAll('[data-m]').forEach(b => b.onclick = e => { e.stopPropagation(); openMenu(+b.dataset.m, b); });
  enableDrag(main);
  enableWbDrag($('wblock'));
  markTwo();
  main.querySelectorAll('details.cn').forEach(d => d.addEventListener('toggle', () => { const cb = d.querySelector('.cnbtn'); if (cb) cb.setAttribute('aria-label', d.open ? 'Collapse instructions' : 'Expand instructions'); const m = jget(cnKey(), {}); m[d.dataset.cn] = d.open; jset(cnKey(), m); }));
  gymBind(main);
  lpBind(main);
  main.onclick = e => {
    if (e.target.closest('[data-wb-menu]')) { e.stopPropagation(); wblockMenu(); return; }
    if (e.target.closest('[data-wb-add]')) { e.stopPropagation(); openAddWblock(); return; }
    const wrb = e.target.closest('[data-wb-row]'); if (wrb) { e.stopPropagation(); wblockMenu(wrb.dataset.wbRow); return; }
    const wrm = e.target.closest('[data-wb-rm]'); if (wrm) { e.stopPropagation(); removeWblockRow(wrm.dataset.wbRm); return; }
    const wlg = e.target.closest('[data-wb-log]'); if (wlg) { e.stopPropagation(); if (!wlg.disabled) logWblock(wlg.dataset.wbLog); return; }
    const dxb = e.target.closest('[data-del]'); if (dxb) { e.stopPropagation(); askDelete(dxb.dataset.del); return; } // v148: X on a logged set
    const dpb = e.target.closest('[data-del-plan]'); if (dpb) { e.stopPropagation(); removePlanSlot(dpb.dataset.delPlan, dpb.dataset.delKind, +dpb.dataset.delI); return; } // v156: X on an unlogged planned set
    const plb = e.target.closest('[data-pl]'); if (plb) { const d = plb.parentElement.querySelector('.wup'); if (d) d.hidden = !d.hidden; return; }
    if (e.target.closest('details.wu') || e.target.closest('details.cn > summary') || e.target.closest('.gymrow')) return;
    const tqb = e.target.closest('[data-tq]'); if (tqb) { openTech(tqb.dataset.tq); return; }
    if (e.target.closest('[data-undo-dotoday]')) { e.stopPropagation(); undoDoToday(); return; }
    if (e.target.closest('[data-edit-done]')) { e.stopPropagation(); exitEdit(); return; }
    if (e.target.closest('#wstartb')) { askNotifyOnTap(); startWorkout(false); return; }
    if (e.target.closest('#wreset')) { openReset(); return; }
    const tf = e.target.closest('li.plan:not(.wrm) [data-f]');
    if (tf) { const lb = tf.closest('li').querySelector('[data-log]'); if (lb && !lb.disabled) tapValue(lb.dataset.ex, +lb.dataset.log, tf.dataset.f); return; }
    { // v150 (Jack, Nov 20): tapping the weight or reps of a planned warm-up row opens its log window, like a working set. A warm-up that became a working set opens that set.
      const ur = e.target.closest('li.plan.wrm.used[data-use]'); if (ur && !e.target.closest('button')) { openEdit(ur.dataset.use); return; }
      const wr = !e.target.closest('button') && !e.target.closest('a') && e.target.closest('li.plan.wrm:not(.prm):not(.used)');
      if (wr) { const wb = wr.querySelector('[data-wu]'); if (wb && !wb.disabled) { const ex = cardsFor().find(x => x.canonical === wb.dataset.ex), vf = e.target.closest('[data-f]'); warmNext = +wb.dataset.wu; logRow(wb.dataset.ex, 0, wr);
        if (ex && $('sheet').classList.contains('open')) { const el = $(vf && vf.dataset.f === 'r' ? 'fr' : 'fl'); if (el) { el.focus({ preventScroll: true }); try { el.select(); } catch (er) {} } } } return; } }
    // v115: tapping anywhere else in a planned row (even with no estimate) opens the log window.
    const pr = !e.target.closest('button') && e.target.closest('li.plan:not(.wrm)');
    if (pr) { const lb = pr.querySelector('[data-log]'); if (lb && !lb.disabled) tapValue(lb.dataset.ex, +lb.dataset.log, 'w'); return; }
    const pb = e.target.closest('[data-prm]'); if (pb) { const ex = cardsFor().find(x => x.canonical === pb.dataset.ex); if (ex) { const k = +pb.dataset.prm, l = primeDone(ex); jset(primeKey(ex), l.includes(k) ? l.filter(x => x !== k) : l.concat([k])); sig = ''; render(); } return; }
    const wb = e.target.closest('[data-wu]'); if (wb) { if (!wb.disabled) { warmNext = +wb.dataset.wu; logRow(wb.dataset.ex, 0, wb.closest('li')); } return; }
    const lg = e.target.closest('[data-log]'); if (lg) { logRow(lg.dataset.ex, +lg.dataset.log, lg.closest('li')); return; }
    const li = e.target.closest('li[data-sid]'); if (li && !li.closest('#wblock')) openEdit(li.dataset.sid); };
  renderFinish(); markActive();
}
function update() {
  cardsFor().forEach((ex, i) => { const s = $('s' + i), l = $('l' + i), b = $('b' + i); if (s) { const h = setsHTML(ex); if (s.innerHTML !== h && !(s.contains(document.activeElement) && document.activeElement.tagName === 'INPUT')) s.innerHTML = h; } if (l) l.textContent = lastTime(ex); if (b) b.textContent = btnLabel(ex); });
  const wb = $('wblock'); if (wb) { const h = wblockHTML(); if (h && wb.outerHTML !== h) { const tmp = document.createElement('div'); tmp.innerHTML = h; const n = tmp.firstChild; wb.replaceWith(n); enableWbDrag(n); } } else if (wblockOn()) { sig = ''; render(); return; }
  const mz = $('meso'); if (mz) { const mh = mesoHTML(); if (mz.innerHTML !== mh) mz.innerHTML = mh; }
  updWstart(); renderFinish(); markActive();
}
function finishedToday() { const x = wStatus()[viewId]; return x ? x.at : null; }
function renderFinish() {
  const w = $('finwrap'); if (!w || !S) return;
  const ws = wStatus()[viewId], f = ws && ws.state === 'done' ? ws.at : null;
  const h = ws && ws.state === 'skipped' ? '' : !f && !canLog() ? '' : f ? '<div class="done">Workout finished' + (f === 'pending' ? ' (syncing)' : ' at ' + new Date(f).toLocaleTimeString('en-US', { timeZone: NY, hour: 'numeric', minute: '2-digit' })) + '. Coach will send your recap.</div>'
    : !(workoutRows().length || manualStart() || resumeOpen()) ? '' : '<button class="btn fin" id="finish">Finish workout</button>';
  const full = '<div id="wdur" class="wdur"></div>' + h;
  if (w.innerHTML.replace(/<div id="wdur"[^>]*>[^<]*<\/div>/, '<div id="wdur" class="wdur"></div>') !== full) { w.innerHTML = full; const b = $('finish'); if (b) b.onclick = finishWorkout; }
  tickDur();
}
const fmtDur = min => min >= 60 ? Math.floor(min / 60) + ' h ' + String(min % 60).padStart(2, '0') + ' min' : min + ' min';
const fmtHMS = sec => { sec = Math.max(0, Math.floor(sec)); const h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(sec % 60).padStart(2, '0'); };
const WSK = () => 'coach_wstart_' + (testOn() ? 'test_' : '') + P;
function manualStart() { const m = jget(WSK(), null); return m && m.wid === viewId ? m.ts : null; }
// v178: elapsed workout time. A resumed workout counts the time worked before the resume plus the time since, never the gap in between.
function elapsedMs() { const R = resumeOpen(); if (R) return (+R.dur || 0) * 60000 + Math.max(0, Date.now() - +R.at); const st = workoutStart(); return st ? Date.now() - st : null; }
function workoutStart() { const rs = workoutRows().map(tsOf).filter(Boolean), m = manualStart(); if (m) rs.push(m); return rs.length ? Math.min.apply(null, rs) : null; }
function wstartHTML() {
  const ws = wStatus()[viewId]; if (ws || !canLog() || !days[dayKey]) return '';
  const n = workoutRows().length, m = manualStart(), rz = !!resumeOpen();
  if (n || m || rz) return '<div class="wst"><span>' + (n || rz ? 'Workout time' : 'Workout started') + '</span> <b id="wstt"></b>' + (rz ? '' : '<button class="wsr" id="wreset">Reset</button>') + '</div>'; // v178: no Reset on a resumed workout (it would clear sets that were already finished)
  return '<button class="btn fin wsb" id="wstartb">Start workout (warm-ups count)</button>';
}
// Rule 1 (intended): Start workout always pops up the first unlogged exercise's tip, even if it was seen before. Tapping Log never shows a tip.
// v144 (Jack, Nov 11, 2026): the birthday confetti and pre-workout birthday line show once per workout: on Start workout, or on the first logged set when Start was not tapped.
const bdayKey = () => 'coach_bdshown_' + P + '_' + viewId;
function bdayFirstLog(after) { const bd = bdayToday(); if (!bd || !isToday() || LS.getItem(bdayKey())) return false; LS.setItem(bdayKey(), '1'); let n = 0; const go = () => { if (ignorePop && n++ < 20) return setTimeout(go, 30); bdayShow(bd, after); }; go(); return true; } // waits for the set sheet's history entry to close first
// v149 (Jack, Nov 20, 2026): logging the first set or warm-up of a day without tapping Start workout counts as the start, so the quote of the day and the first coach tip show then, like Start workout does (no birthday: bdayFirstLog handles that).
function firstLogQuote(after) {
  if (!isToday()) return false; let n = 0;
  const go = () => { if (ignorePop && n++ < 20) return setTimeout(go, 30); const nx = nextUp(null); if (tipShow(nx, true, true)) tipAfter = after || null; else if (after) after(); };
  go(); return true;
}
function startWorkout(re) { audio(); jset(WSK(), { wid: viewId, ts: Date.now() }); updWstart(); const bd = re ? null : bdayToday(); if (bd) { LS.setItem(bdayKey(), '1'); bdayShow(bd, () => tipUpcoming(true, false)); return; } /* v140: birthday = confetti and a birthday line instead of the daily quote */ /* v146: no Start workout toast (Jack, Nov 13). The quote stays up until he closes it. */ if (!re) tipUpcoming(true, true); }
// Reset: stop the workout and clear only this workout's logged sets (after a warning).
function openReset() { const n = workoutRows().length; $('rstt').textContent = 'This will stop the workout' + (n ? ' and clear the ' + n + (n === 1 ? ' set' : ' sets') + ' you logged in it' : '') + '. Nothing else changes.'; $('rstw').classList.add('open'); pushLayer('rst', () => $('rstw').classList.remove('open')); }
const closeReset = () => { if (!$('rstw').classList.contains('open')) return; $('rstw').classList.remove('open'); popLayer('rst'); };
$('rstx').onclick = closeReset; $('rstn').onclick = closeReset;
$('rstw').addEventListener('click', e => { if (e.target.id === 'rstw') closeReset(); });
$('rsty').onclick = () => { closeReset(); doReset(); };
function doReset() {
  const ids = new Set(workoutRows().map(r => r.set_id)); let q = getQ();
  const pend = new Set(q.filter(x => x.action === 'log' && ids.has(x.set.set_id)).map(x => x.set.set_id));
  q = q.filter(x => !((x.action === 'log' && ids.has(x.set.set_id)) || (x.action === 'edit' && ids.has(x.set_id)))); setQ(q);
  ids.forEach(id => { if (!pend.has(id)) enqueue({ action: 'undo', set_id: id }); });
  LS.removeItem(WSK()); setT(null); sig = ''; applyState(S, true);
}
function updWstart() { const z = $('wstart'); if (!z) return; const h = wstartHTML(); if (z.innerHTML.replace(/<b id="wstt">[^<]*<\/b>/, '<b id="wstt"></b>') !== h) z.innerHTML = h; tickDur(); }
const NY = 'America/New_York';
function doneText() { // 'Done Tue, Oct 13 · 49 min' from the finish time in New York
  const ws = wStatus()[viewId]; if (!ws || ws.state !== 'done') return '';
  const st = workoutStart(), min = ws.dur != null ? ws.dur : st && ws.ts ? Math.max(0, Math.round((ws.ts - st) / 60000)) : null;
  const day = ws.ts ? new Date(ws.ts).toLocaleDateString('en-US', { timeZone: NY, weekday: 'short', month: 'short', day: 'numeric' }) : '';
  return ['Done' + (day ? ' ' + day : ''), min == null ? '' : fmtDur(min)].filter(Boolean).join(' · ');
}
function durText() { // workout timer: first logged set -> Finish
  const ws = wStatus()[viewId], st = workoutStart();
  if (ws && ws.state === 'skipped') return '';
  if (ws && ws.state === 'done') {
    const min = ws.dur != null ? ws.dur : st && ws.ts ? Math.max(0, Math.round((ws.ts - st) / 60000)) : null;
    return doneText();
  }
  const el = elapsedMs();
  return el != null && canLog() ? 'Workout time: ' + fmtHMS(el / 1000) : ''; // v178: elapsedMs handles a resumed workout
}
function tickDur() { const d = $('wdur'); if (d && S) { const t = durText(); if (d.textContent !== t) d.textContent = t; } const e = $('wstt'); if (e && S) { const el = elapsedMs(), t = el != null ? fmtHMS(el / 1000) : ''; if (e.textContent !== t) e.textContent = t; } }
setInterval(tickDur, 1000);
function workoutRows() { return viewRows(true, true).filter(r => widOf(r) === viewId); }
async function finishPrompt() { // v86: after the final set of the final exercise
  if (!canLog() || finishedToday()) return;
  if (await askBox({ title: 'That was your last set', body: 'Finish ' + wLabel(viewId) + ' now? ' + workoutRows().length + ' sets logged.', ok: 'Finish workout', cancel: 'Not yet' })) finishWorkout(true);
}
async function finishWorkout(asked) {
  const rs = workoutRows();
  // v129 (Jack, Nov 2): unlogged sets left = one Yes/No question. Yes skips those exercises' remaining sets for this workout only.
  const pend = cardsFor().filter(x => rowsFor(x, true).length < plannedCount(x)), np = pend.length;
  if (np) {
    if (!(await askBox({ title: 'Finish ' + wLabel(viewId) + '?', body: 'You still have ' + np + (np === 1 ? ' exercise' : ' exercises') + ' with unlogged sets. Finish the workout anyway?', ok: 'Yes', cancel: 'No' }))) return;
    pend.forEach(x => { const left = plannedCount(x) - rowsFor(x, true).length; putSetting(x.canonical, 'skip:' + viewId, String((+dayVal(x, 'skip') || 0) + left)); });
  } else if (asked !== true && !(await askBox({ title: 'Finish ' + wLabel(viewId) + '?', body: rs.length + ' sets logged.', ok: 'Finish workout' }))) return;
  const ex = new Set(rs.map(r => P_.norm(r.exercise)));
  const now = Date.now(), st = workoutStart(), R = resumeOpen(), resumed = !!R;
  if (resumed) { // v178: finishing a resumed workout updates its one finish record in place (same session, same finish time): no second session row and no new finish for a recap to key on
    const dur = (+R.dur || 0) + Math.max(0, Math.round((now - +R.at) / 60000));
    putSetting('wresume', viewId, JSON.stringify({ at: +R.at, open: 0, dur, sid: R.sid || '' }));
    updateFinishRecord(viewId, R.sid, { notes: 'duration_min=' + dur + ' resumed', sets: String(rs.length), exercises: String(ex.size) });
  } else {
    const dur = st ? Math.max(0, Math.round((now - st) / 60000)) : null;
    enqueue({ action: 'finish', session: { session_id: uid(), client_ts: now, date: S.today, day: viewId, sets: String(rs.length), exercises: String(ex.size), notes: dur != null ? 'duration_min=' + dur : '' } });
  }
  const t = getT(); if (t) { t.hidden = true; setT(t); }
  try { // show this workout in the order it was actually done (first logged set of each exercise); this workout only
    const cs = cardsFor(), first = ex => { const t = rowsFor(ex, true).map(tsOf).filter(Boolean); return t.length ? Math.min.apply(null, t) : Infinity; };
    const ord = cs.map((c, i) => ({ n: c.canonical, f: first(c), i })).sort((a, b) => a.f - b.f || a.i - b.i).map(x => exRef(x.n));
    if (ord.join('|') !== cs.map(c => exRef(c.canonical)).join('|')) putJSON('order', dayKeyOf(), ord, { shrink: true, what: 'exercise order' });
  } catch (e) { console.warn('reorder', e); }
  LS.removeItem(WSK());
  sig = ''; applyState(S, true); endQuoteShow();
  if (!resumed) try { bpAfterFinish(viewId); } catch (e) { console.warn('block end', e); } // v168: last workout of a block -> planner after the quote. v178: not again for a workout that was resumed (it already ran)
}
// v178: change the finish record of a workout that was resumed: the unsynced finish still in the queue is edited in place, else the synced row is changed with session_edit (same session id).
function updateFinishRecord(id, sid, fields) {
  const q = getQ(), pi = q.findIndex(x => x.profile === P && x.action === 'finish' && x.session && sessWid(x.session) === id && !/skip/i.test(x.session.notes || ''));
  if (pi >= 0) { Object.assign(q[pi].session, fields); setQ(q); if (!testOn()) flush(); return; }
  if (!sid) return;
  enqueue({ action: 'session_edit', session_id: sid, fields });
}
async function resumeWorkout() {
  const c = canResume(); if (!c.on) return;
  if (!(await askBox({ title: 'Resume ' + wLabel(viewId) + '?', body: 'The workout reopens for logging and the workout timer starts again. The time since you finished is not counted.', ok: 'Resume workout' }))) return;
  const ws = wStatus()[viewId]; if (!ws || ws.state !== 'done') return;
  const st = workoutStart(), dur0 = ws.dur != null ? ws.dur : st && ws.ts ? Math.max(0, Math.round((ws.ts - st) / 60000)) : 0;
  const sx = (S.sessions || []).filter(x => sessWid(x) === viewId && !/skip/i.test(x.notes || '')).sort((a, b) => Date.parse(a.finished_at) - Date.parse(b.finished_at)).pop();
  editWidSet('');
  putSetting('wresume', viewId, JSON.stringify({ at: Date.now(), open: 1, dur: dur0, sid: (sx && sx.session_id) || '' }));
  sig = ''; applyState(S, true); window.scrollTo(0, 0);
}
function toggleEdit() {
  if (editOn()) return exitEdit();
  const ws = wStatus()[viewId]; if (!ws || ws.state !== 'done') return toast('Only a finished workout can be edited.');
  editWidSet(viewId);
  const ts = workoutRows().map(tsOf).filter(Boolean), last = ts.length ? Math.max.apply(null, ts) : ws.ts || Date.now();
  if (Date.now() - last > 3 * 86400000 - 3600000) toast('This workout is more than 3 days old. Added sets belong to it, but the sheet dates them today.', 7000);
  sig = ''; applyState(S, true); window.scrollTo(0, 0);
}
function exitEdit() { editWidSet(''); sig = ''; applyState(S, true); }
function canDeleteDay() {
  if (!S || !viewId) return { on: false, why: '' };
  const ws = wStatus()[viewId], n = workoutRows().length;
  if (canLog() && !ws) return { on: false, why: 'Finish this workout first. You can delete it after it is done.' };
  if (!ws && !n) return { on: false, why: 'Nothing logged for this day' };
  return { on: true, why: '' };
}
function purgeDayLocal(day, date) {
  const keepRow = r => widOf(r) !== day && !(date && r.date === date && (!r.workout || r.workout === day));
  if (S && S.rows) S.rows = S.rows.filter(keepRow);
  if (S && S.sessions) S.sessions = S.sessions.filter(s => s.day !== day);
  if (testOn()) return; // test mode never rewrites the real phone cache
  try {
    const p = P;
    const c = jget('coach_cache_' + p, null); if (c) { if (c.rows) c.rows = c.rows.filter(keepRow); if (c.sessions) c.sessions = c.sessions.filter(s => s.day !== day); jset('coach_cache_' + p, c); }
    const h = jget(HK(p), null); if (h && h.rows) { h.rows = h.rows.filter(keepRow); jset(HK(p), h); }
  } catch (e) {}
}
async function deleteWorkout() {
  const c = canDeleteDay(); if (!c.on) return;
  const rs = workoutRows(), n = rs.length;
  const title = 'Delete ' + wLabel(viewId) + '?';
  const body = n ? 'Are you sure? The ' + n + (n === 1 ? ' set' : ' sets') + ' you logged for this day will be permanently removed from your log.' : 'Are you sure? This day\'s workout record will be removed.';
  if (!(await askBox({ title, body, ok: 'Delete this workout', danger: true }))) return;
  const day = viewId, date = ((S.sessions || []).find(s => s.day === day) || {}).date || (rs[0] && rs[0].date) || S.today;
  const ids = rs.map(r => r.set_id).filter(Boolean);
  const q = getQ().filter(x => !(x.action === 'log' && x.set && ids.includes(x.set.set_id)) && !(x.action === 'edit' && ids.includes(x.set_id)) && !(x.action === 'undo' && ids.includes(x.set_id)) && !(x.action === 'finish' && x.session && x.session.day === day));
  setQ(q);
  enqueue({ action: 'delete_day', day, date });
  purgeDayLocal(day, date);
  sig = ''; applyState(S, true); window.scrollTo(0, 0);
}
async function skipWorkout() {
  if (!canLog()) return toast('Only the next workout (' + wLabel(loggableId()) + ') can be skipped.');
  if (wStatus()[viewId]) return toast(wLabel(viewId) + ' is already ' + wStatus()[viewId].state + '.');
  if (resumeOpen()) return toast('This workout was finished and is resumed. Finish it again instead.');
  const rs = workoutRows(), n = rs.length;
  if (!(await askBox({ title: 'Skip ' + wLabel(viewId) + '?', body: n ? 'The ' + n + (n === 1 ? ' set' : ' sets') + ' you logged stay in your log, and the workout is marked skipped (not finished). The next workout becomes available.' : 'The next workout becomes available.', ok: 'Skip workout' }))) return;
  enqueue({ action: 'finish', session: { session_id: uid(), client_ts: Date.now(), date: S.today, day: viewId, sets: String(n), exercises: String(new Set(rs.map(r => P_.norm(r.exercise))).size), notes: n ? 'skipped (partial, ' + n + ' sets kept)' : 'skipped' } });
  LS.removeItem(WSK()); const t = getT(); if (t && n) { t.hidden = true; setT(t); }
  setView(loggableId() || viewId); sig = ''; applyState(S, true); window.scrollTo(0, 0);
}
function weekBoxHTML(ns, day) {
  if (!ns || !ns.length) return '';
  return '<div class="wkbox' + (day ? ' wkday' : '') + '"><b>This week' + (day ? ', every exercise' : '') + ':</b><ul>' + ns.map(n => '<li' + (n.stall ? ' class="stall"' : '') + '>' + (n.stall ? '<b>' + esc(n.text) + '</b>' : esc(n.text)) + '</li>').join('') + '</ul></div>';
}
async function editSetup(i) {
  const ex = cardsFor()[i]; const cur = setupFor(ex);
  const v = await askBox({ title: 'Equipment setup', ok: 'Save', value: cur || '', input: 'Seat, pins, angle', body: ex.canonical + (isPM(ex) ? ' (seat, handles, angle):' : plateT(ex) ? ' (seat, pins, angle; bar weight like "45 lb bar" sets plate math, now ' + barWeight(ex) + ' lb):' : ' (seat, pins, bench angle):') });
  if (v == null) return;
  putSetting(ex.canonical, 'equipment', v.trim()); $('su' + i).textContent = v.trim() || 'tap to add (seat, pins, angle)'; if (plateT(ex)) render();
}
function applyState(st, initial) {
  if (st && st.profile && st.profile !== P) return; // v142: never show or sync another profile's data
  S = st; S.rows = S.rows || []; try { syncProfileFromBackend(); } catch (e) {} exBuild(true); LIB = libIds(P_.parseLibrary(st.library)); xMemo = null; RAWDAYS = oneArmDays(enrichR(P_.parseProgram(st.program), LIB)); spanMemo = null; blockDayMemo = {}; days = daysFor(viewId ? viewWeek() : 1); swapMemo = {};
  if (!layerOpen('settings')) { $('settings').style.display = 'none'; $('app').style.display = 'block'; }
  const ls = localSet(); if (migrateKeys(ls)) jset(SK(), ls);
  if (S.settings) migrateKeys(S.settings);
  if (!viewId || !wParse(viewId)) setView(loggableId() || ('W1-' + (trainDays()[0] || S.weekday)));
  days = daysFor(viewWeek());
  const nsig = P + '|' + JSON.stringify((S.settings || {}).blocks || null) + '|' + viewId + '|' + (editOn() ? 'E' : '') + (resumeOpen() ? 'R' : '') + '|' + JSON.stringify(wStatus()) + '|' + JSON.stringify(days[dayKey] || null) + '|' + JSON.stringify(((RAWDAYS && RAWDAYS._weekNotes) || []).filter(n => n.w === viewWeek())) + '|' + JSON.stringify(S.settings || {});
  if (nsig !== sig) { if (!formEx || initial) { const y = window.scrollY; render(); sig = nsig; if (!firstRender) window.scrollTo(0, y); } }
  else update();
  syncTimer();
  clearTimeout(bpAutoT); bpAutoT = setTimeout(bpMaybeAuto, 800); // v168: a finished block opens the block planner (once per app session) until a new block is made
  if (firstRender) { restoreScreen();
    firstRender = false; const s = jget('coach_scroll', null); if (s && s.p === P && s.day === viewId) requestAnimationFrame(() => window.scrollTo(0, s.y)); }
}
// v93: a reload (pull-to-refresh, swReload, location.reload) reopens the top-level screen Jack was on: Settings or Progress (weekly volume). Transient sheets are not restored.
function saveScreen() { try { const v = $('settings').style.display === 'block' && S ? 'settings' : $('prog').classList.contains('open') ? 'prog:' + progOff : ''; if (v) sessionStorage.setItem('coach_screen', v); else sessionStorage.removeItem('coach_screen'); } catch (e) {} }
window.addEventListener('pagehide', saveScreen); window.addEventListener('beforeunload', saveScreen);
let screenRestored = false;
function restoreScreen() { if (screenRestored) return; screenRestored = true; let v = ''; try { v = sessionStorage.getItem('coach_screen') || ''; sessionStorage.removeItem('coach_screen'); } catch (e) {}
  if (v === 'settings') setTimeout(() => showSettings(), 0); else if (v.startsWith('prog:')) setTimeout(() => openProg(parseInt(v.slice(5), 10) || 0), 0); }
let otherFetched = false;
// v149 (Jack, Nov 20, 2026): the backend sends only the newest 400 logged rows, so older history dropped out of the app (the oldest 68 rows by now).
// The phone keeps every row it has seen (coach_hist_<profile>) and puts the ones that left the window back in front. A backend with rows_older and hist=1 (Code.gs v7)
// also lets the phone fetch the rows it never saw, once. Without that backend change nothing breaks; rows seen from now on are simply never lost.
const HK = p => 'coach_hist_' + p; let histBusy = false;
function mergeHist(st, save) {
  try {
    const p = st.profile || P, rows = st.rows || []; if (!rows.length) return;
    const h = jget(HK(p), null) || { rows: [], tried: 0 };
    const have = new Set(rows.map(r => r.set_id)), d0 = rows.map(r => r.date).filter(Boolean).sort()[0] || '';
    const old = (h.rows || []).filter(r => r && !have.has(r.set_id) && r.date && r.date <= d0); // rows that fell out of the window stay; rows inside it that vanished were deleted
    st.rows = old.concat(rows);
    if (save) { jset(HK(p), { rows: st.rows, tried: h.tried || 0 }); histFetch(st, p, old.length); }
  } catch (e) {}
}
async function histFetch(st, p, kept) {
  const older = +st.rows_older || 0; if (!(older > kept) || histBusy) return;
  const h = jget(HK(p), { rows: [] }); if (Date.now() - (h.tried || 0) < 3600000) return;
  histBusy = true; h.tried = Date.now(); jset(HK(p), h);
  try {
    const r = await fetch(U + (U.includes('?') ? '&' : '?') + 'k=' + encodeURIComponent(K) + '&profile=' + encodeURIComponent(p) + '&hist=1&t=' + Date.now(), { cache: 'no-store', redirect: 'follow' });
    const j = r.ok ? await r.json() : null;
    if (j && j.ok && j.hist === true && Array.isArray(j.rows) && p === P && S && S.profile === p) {
      const have = new Set(S.rows.map(x => x.set_id)), add = j.rows.filter(x => x && !have.has(x.set_id));
      if (add.length) { S.rows = add.concat(S.rows); jset(HK(p), { rows: S.rows, tried: Date.now() }); sig = ''; applyState(S, false); }
    }
  } catch (e) {} finally { histBusy = false; }
}
async function load(initial) {
  if (!U || !K) return showSettings();
  if (isLocalProfile(P)) { S = null; $('settings').style.display = 'none'; $('app').style.display = 'block'; profSelRender(); $('sub').textContent = profOf(P).name; $('main').innerHTML = '<div class="empty"><b>' + esc(profOf(P).name) + '</b><br>This profile is saved on this phone only. Ask Coach to add it to the backend to get a program and logging.' + (profOf(P).birthday ? '<div class="pfacts" style="text-align:left;margin-top:12px">' + factsHTML(profOf(P).birthday) + '</div>' : '') + '<button class="btn sec" id="pledit" type="button">Edit profile</button></div>'; $('pledit').onclick = () => openProfile(P); return; } // v140: device-only profile
  if (initial && !S) { const c = jget('coach_cache_' + P, null); if (c && (!c.profile || c.profile === P)) { mergeHist(c, false); applyState(c, true); } } // instant start, works offline
  const p = P; // v142: the profile this request is for. A reply that lands after a profile switch is cached under its own profile and not applied.
  try {
    const st = await apiGet(p);
    if (!st.ok) { if (st.error === 'unauthorized') return showSettings('Key rejected by the backend.'); throw new Error(st.error); }
    if (st.profile && st.profile !== p) return;
    jset('coach_cache_' + p, st); mergeHist(st, p === P); // v149: history beyond the 400-row window (the cache above keeps just the window)
    if (!otherFetched && BACKEND_PROFILES.includes(p)) { otherFetched = true; BACKEND_PROFILES.filter(o => o !== p).forEach(o => apiGet(o).then(x => { if (x && x.ok && x.profile === o) { jset('coach_cache_' + o, x); profSelRender(); profListRender(); } }).catch(() => {})); } // v143: the other profile's backend name and birthday for the lists
    if (p !== P) return;
    $('offline').style.display = 'none';
    applyState(st, initial);
  } catch (e) {
    $('offline').style.display = 'inline-block';
    if (!S) { $('app').style.display = 'block'; $('main').innerHTML = '<div class="empty">Cannot reach the backend and nothing cached yet.<br>' + esc(e.message) + '</div>'; }
  }
}
let scrollT; window.addEventListener('scroll', () => { clearTimeout(scrollT); scrollT = setTimeout(() => jset('coach_scroll', { p: P, day: viewId, y: window.scrollY }), 150); }, { passive: true });
// Meso calendar sheet (header calendar icon), back button closes it
const subWeek = () => { const w = viewWeek(); return isDeload(w) ? 'Deload Week' : 'Week ' + wib(w); };
const SMALLW = new Set(['and', 'or', 'of', 'the', 'a', 'an', 'to', 'for', 'with', 'in', 'on', 'at', 'by']);
function viewGymName() { // v110: the gym set for the viewed workout (its logged sets, else gym_day:<viewId>)
  const r = S && viewRows(true, true).find(x => x.workout === viewId); if (r) return r.gym_name;
  const g = gymById(gymPick()); return g ? g.name : homeGym();
}
function titleGym(t) { // 'Shoulders and Back at the Hotel (about 35-45 mins)' -> '... at Hotel gym (about 35-45 mins)'
  const g = viewGymName(); if (!g) return t;
  const m = /^([^(]*?)\s*(\(.*\))?\s*$/.exec(String(t)), head = (m[1] || '').replace(/\s+at\s+.*$/i, '').trim();
  return head + ' at ' + g + (m[2] ? ' ' + m[2] : '');
}
function titleCase(t) { // 'legs and abs (about 60 min)' -> 'Legs and Abs (about 60 mins)'
  const m = /^([^(]*)(\(.*\))?\s*$/.exec(String(t)), head = (m[1] || '').trim(), par = (m[2] || '').replace(/\bmin\b/g, 'mins');
  const h = head.split(/(\s+)/).map((w, i) => /^\s+$/.test(w) || (i && SMALLW.has(w.toLowerCase())) ? w : w.charAt(0).toUpperCase() + w.slice(1)).join('');
  return h + (par ? ' ' + par : '');
}
const wShortId = id => { const p = wParse(id); return p ? wShort(p.w) + ' ' + p.day[0].toUpperCase() + p.day.slice(1, 3) : ''; };
function openCal() { if (!S) return;
  const nx = loggableId(), ws = wStatus()[viewId];
  const after = nextAfterId();
  $('calnow').innerHTML = 'Viewing ' + esc(wLabel(viewId)) + (ws ? ' (' + ws.state + ')' : '') + (doToday() && doToday().id === viewId && after ? '<small>Next after this: ' + esc(wLabel(after)) + '</small>' : nx && nx !== viewId ? '<small>Next up: ' + esc(wLabel(nx)) + '</small>' : '');
  const act = activeSpan();
  $('calb').innerHTML = mesoGrid() + '<div class="s2" style="text-align:center;margin-top:8px">Tap a workout to open it. Future workouts open once every earlier day is finished or skipped.</div><div class="calacts">' +
    (act ? '<button type="button" class="btn sec" id="calmod">Modify current block</button>' : '') + // v179: hidden when there is no active block
    '<button type="button" class="btn sec" id="calblk">Create a new training block</button></div>';
  $('calw').classList.add('open'); pushLayer('cal', () => $('calw').classList.remove('open')); }
const closeCal = () => { $('calw').classList.remove('open'); popLayer('cal'); };
$('cal').onclick = openCal;
$('calb').addEventListener('click', e => {
  const mod = e.target.closest('#calmod'), blk = e.target.closest('#calblk');
  if (mod && !mod.disabled) { closeCal(); setTimeout(openCurrentProgress, 60); }
  else if (blk) { closeCal(); setTimeout(openCreateBlock, 60); }
});
// Header ⋮ workout menu: two headed sections (Training blocks, then Workout), RP Hypertrophy style.
function wmItems() {
  const ws = wStatus()[viewId], next = viewId === loggableId() || (testOn() && !ws);
  const del = canDeleteDay(), rsm = canResume();
  const act = activeSpan();
  const items = [
    { head: 'Training blocks' },
    { id: 'modblock', label: 'Modify current block', on: !!S && !!act, why: 'No active block to modify.', run: openCurrentProgress },
    { id: 'newblock', label: 'Create a new training block', on: !!S, why: '', run: openCreateBlock },
    { head: 'Workout' },
    { id: 'skip', label: 'Skip workout', on: !!S && next && !ws && !resumeOpen(), why: ws ? 'Already ' + ws.state : resumeOpen() ? 'This workout is resumed. Finish it again instead.' : 'Only the next workout (' + wLabel(loggableId()) + ') can be skipped', run: skipWorkout },
    { id: 'resume', label: 'Resume workout', on: !!S && rsm.on, why: rsm.why, run: resumeWorkout },
    { id: 'editday', label: editOn() ? 'Done editing' : 'Edit workout', on: !!S && (editOn() || (!!ws && ws.state === 'done')), why: ws && ws.state === 'skipped' ? 'A skipped workout cannot be edited' : 'Only a finished workout can be edited', run: toggleEdit },
    { id: 'delday', label: 'Delete this workout', on: !!S && del.on, why: del.why, run: deleteWorkout },
    { id: 'gym', label: 'Modify gym (current: ' + (S ? viewGymName() : '') + ')', on: !!S, why: '', run: openGymPick },
    { id: 'prog', label: 'Progress: weekly sets', on: !!S, why: '', run: openProg },
    { id: 'wblock', label: wblockOn() ? 'Delete warm-up block' : 'Add warm-up block', on: !!S && !!days[dayKey] && !ws, why: !days[dayKey] ? 'No session planned' : 'Already ' + (ws && ws.state), run: wblockOn() ? deleteWblock : addWblock },
    { id: 'add', label: 'Add exercise', on: !!S && !!days[dayKey] && (!ws || editOn()), why: !days[dayKey] ? 'No session planned' : 'Already ' + (ws && ws.state) + '. Use Edit workout to add one.', run: openAdd },
    { id: 'ail', label: 'Something is bothering me', on: !!S, why: '', run: openAilments }
  ];
  const w0 = items.findIndex(it => it.head === 'Workout');
  if (canUndoDoToday()) items.splice(w0 + 1, 0, { id: 'undotoday', label: 'Undo: do this workout today', on: true, why: '', run: undoDoToday });
  else if (canDoToday()) items.splice(w0 + 1, 0, { id: 'dotoday', label: 'Do this workout today', on: true, why: '', run: confirmDoToday });
  return items;
}
function openWm() {
  if (!S) return;
  $('wmh').textContent = wLabel(viewId);
  // v179: unavailable items are hidden, not grayed out. A section heading with no visible item under it is dropped too.
  const all = wmItems(), vis = all.map((it, i) => it.head ? all.slice(i + 1, (all.findIndex((x, j) => j > i && x.head) + 1 || all.length + 1)).some(x => !x.head && x.on) : !!it.on);
  $('wml').innerHTML = all.map((it, i) => !vis[i] ? '' : it.head
    ? '<div class="hm wmsec">' + esc(it.head) + '</div>'
    : '<button class="btn sec wmi" data-wi="' + i + '">' + esc(it.label) + '</button>').join('');
  $('wmw').classList.add('open'); pushLayer('wm', () => $('wmw').classList.remove('open'));
}
// ---------- Progress: weekly sets body map (volume only) ----------
// Hard sets this week (Mon-Sun): every logged set except 'not to failure' and stretches. Primary muscle 1 set, each secondary 0.5.
function weekSets(off) {
  const m0 = new Date(mondayOf(S.today) + 'T12:00:00'); m0.setDate(m0.getDate() + 7 * (off || 0)); const mon = m0.toISOString().slice(0, 10);
  const end = new Date(mon + 'T12:00:00'); end.setDate(end.getDate() + 6); const sun = end.toISOString().slice(0, 10);
  const m = {}; (window.CoachMG || []).forEach(g => m[g] = { n: 0, ex: {} }); (window.CoachRegions || []).forEach(([k]) => m['r_' + k] = { n: 0, ex: {} });
  viewRows(false, true).forEach(r => {
    if (!r.date || r.date < mon || r.date > sun || r.failure_type === 'not to failure') return;
    const ex = exFor(r.exercise), c = (subOf(r) && catFind(subOf(r))) || catFind(r.exercise) || (ex ? { name: ex.canonical, muscles: ex.muscles, rest_muscle: ex.rest_muscle } : { name: r.exercise });
    if (!c || isStretch(ex) || (ex && /stretch/i.test(String(ex.types || '')))) return;
    const gs = window.CoachGroupsOf ? window.CoachGroupsOf(c) : [];
    const nm = c.name || r.exercise, bump = (k, v) => { if (!m[k]) return; m[k].n += v; m[k].ex[nm] = (m[k].ex[nm] || 0) + v; };
    gs.forEach((g, i) => bump(g, i === 0 ? 1 : 0.5));
    (window.CoachRegionsOf ? window.CoachRegionsOf(c) : []).forEach(([k, v]) => bump('r_' + k, v));
  });
  return { mon, sun, m };
}
// v93: training phase per profile (settings profile.phase = lean | bulk | cut; default lean). Synced to the backend like other profile settings.
const PHASES = { lean: { name: 'Lean bulk', rng: '10-19', lo: 10, hi: 19, band: [3, 4], ideal: 'ideal 10-19' }, bulk: { name: 'Bulk', rng: '10-20', lo: 10, hi: 20, band: [3, 4], ideal: 'ideal 10-20' }, cut: { name: 'Cut', rng: '8-15', lo: 8, hi: 15, band: [2, 3], ideal: 'ideal 8-15' } };
function phase() { const v = S && getSetting('profile', 'phase'); return PHASES[v] ? v : 'lean'; }
function phaseLegend() {
  const ph = PHASES[phase()], it = i => '<span><i style="background:' + PCOL[i] + '"></i>' + PLEG[i] + '</span>';
  let leg = '';
  for (let i = 0; i < PLEG.length; i++) { if (i === ph.band[0]) { leg += '<span class="pideal"><span class="pir">' + ph.band.map(it).join('') + '</span><em>' + ph.ideal + '</em></span>'; i = ph.band[ph.band.length - 1]; } else leg += it(i); }
  const cur = phase(), part = (k, extra) => '<span class="' + (k === cur ? 'on' : 'off') + '"><b>' + PHASES[k].name + '</b> ' + PHASES[k].rng + (extra || '') + (k === cur ? ' <em class="pcur">current</em>' : '') + '</span>';
  return '<div class="pleg">' + leg + '</div><div class="pphase"><div class="pph">Ideal sets per muscle</div>' + part('cut') + ' <span>·</span> ' + part('lean') + ' <span>·</span> ' + part('bulk') + '</div>';
}
const PCOL = ['#3b4049', '#3b82f6', '#22c55e', '#facc15', '#f59e0b', '#ff2d2d']; // v92: rainbow scale (Jack, Oct 21)
const pBand = n => n <= 0 ? 0 : n < 5 ? 1 : n < 10 ? 2 : n < 15 ? 3 : n < 20 ? 4 : 5;
const PLEG = ['0', '1-4', '5-9', '10-14', '15-19', '20+'];
// Stylized front/back figures. Each muscle is a <g data-g> with the left shape plus its mirror (viewBox 120 x 240).
// MacroFactor-style figure (viewBox 160 x 304): broad V-taper silhouette with hands and feet, rounded muscle pieces with dark gaps.
// Each entry is [region, path]; the left half is drawn and mirrored. Extra heads (quads, hamstrings, forearms, triceps, calves) share one region.
// Proportions: ~8-head figure (chin 1/8, crotch 4/8, knees 6/8; elbows at navel, wrists at crotch).
// Traced from Jack's anatomy chart (ref_jack_chart.jpg), left half, mirrored.
// Traced from Jack's anatomy chart (ref_jack_chart.jpg), left half, mirrored. Back view arms hang a little wider, like the chart.
// Body map traced from the reference chart (v72). Silhouettes are full outlines; muscle paths are the left half, mirrored.
const BODY_SIL = "M77 8.7 C75.2 8.9 74.7 9.1 73.4 9.7 C72.1 10.4 71 11.1 69.8 12.2 C68.7 13.2 67.9 14.4 67.1 15.6 C66.3 16.8 65.9 18 65.6 19 C65.3 20 65.4 20.1 65.5 21.2 C65.5 22.4 66.1 23.9 66 25.3 C65.8 26.7 65 27.8 64.7 28.8 C64.5 29.7 64.6 29.8 64.8 30.6 C64.9 31.3 65.2 31.9 65.8 32.9 C66.5 33.9 67.7 34.7 68.5 36 C69.3 37.4 70.2 39 70.3 40.4 C70.4 41.8 69.5 42.6 69.3 43.7 C69.1 44.9 69.3 46 69.2 46.8 C69 47.6 69.4 47.4 68.6 48.2 C67.9 48.9 67 49.8 65 51 C63 52.2 59.9 53.2 57.4 54.7 C55 56.1 53.6 58.1 51.4 59.1 C49.1 60 47 59.4 45.1 59.8 C43.1 60.2 42.1 60.6 40.7 61.3 C39.3 62.1 38.2 63 37.3 64 C36.4 65 36.1 65.1 35.6 66.8 C35.1 68.5 34.6 70.7 34.4 73.6 C34.2 76.5 35 80.4 34.6 82.9 C34.2 85.4 32.9 85.7 32.1 87.5 C31.3 89.3 30.6 91.3 30.1 92.8 C29.7 94.3 29.7 94.2 29.5 96.1 C29.3 97.9 29.4 100.8 29.1 102.9 C28.8 105.1 28.8 105.9 27.8 108.1 C26.8 110.3 24.3 112.8 23.6 115.3 C22.8 117.8 23.7 120.1 23.5 122.2 C23.2 124.2 22.2 125.2 22 126.9 C21.9 128.5 22.5 129 22.5 131.4 C22.6 133.8 22 137.6 22.3 140.3 C22.6 142.9 24 143.2 24.3 146.2 C24.6 149.3 24.2 154.7 24 157.4 C23.8 160.1 23.4 160.2 23.4 161.2 C23.4 162.1 23.1 161.3 24 162.6 C24.8 164 27.1 167.2 28.2 168.6 C29.2 169.9 29.4 169.8 30 170.2 C30.6 170.5 30.9 170.4 31.7 170.3 C32.5 170.1 33.6 169.7 34.4 169.3 C35.1 169 35.3 168.8 35.8 168.3 C36.2 167.9 36.5 167.6 36.8 166.8 C37.2 166 37.7 165.8 37.7 164 C37.7 162.2 37.4 158.4 37.1 156.6 C36.7 154.8 36.7 155.2 36 154.1 C35.2 153.1 33.6 151.6 33 150.7 C32.3 149.8 32.3 150.8 32.3 149.3 C32.4 147.7 32.8 143.9 33.2 142 C33.6 140 33.3 140.2 34.5 138.6 C35.7 137.1 38.3 135.1 39.8 133.4 C41.2 131.7 41.9 130.4 42.5 129 C43.1 127.6 43.2 126.9 43.2 125.5 C43.2 124.1 42.6 122.7 42.4 121.3 C42.3 119.8 42.1 119.2 42.5 117.3 C42.9 115.5 43.9 112.6 44.7 111 C45.4 109.5 46 109.4 46.7 108.6 C47.4 107.9 48.1 107.3 48.7 106.9 C49.3 106.5 49.7 106.5 50.2 106.5 C50.8 106.6 51.1 106.6 51.9 107.1 C52.8 107.5 54 108.3 54.8 109.3 C55.7 110.3 56.2 110.1 56.6 112.6 C56.9 115.1 56.2 120 56.5 123.1 C56.9 126.1 58.2 128.1 58.5 129.6 C58.7 131 58.6 130.2 57.9 131.1 C57.3 132 55.6 133.3 54.9 134.3 C54.2 135.3 54.4 132.9 53.9 136.7 C53.3 140.5 52.8 149.2 51.8 155.5 C50.8 161.7 49.2 166.6 48.4 171.3 C47.7 176 47.6 178.6 47.5 181.7 C47.3 184.7 47.3 185.6 47.5 188.2 C47.6 190.7 48 193.6 48.4 195.8 C48.7 198.1 49.1 199.1 49.6 200.5 C50 201.8 50.2 202.3 50.9 203.4 C51.6 204.5 52.4 204.6 53.4 206.6 C54.5 208.5 56.1 212.2 56.7 214.2 C57.2 216.1 57.1 214.7 56.6 217.3 C56.1 220 54.2 224.9 53.8 228.8 C53.4 232.7 53.7 235.8 54.3 239 C54.8 242.2 55.7 243.8 57 246.6 C58.2 249.3 60.2 251.1 61.1 254.3 C62.1 257.6 61.7 260 62.4 264.5 C63.1 269 64.4 276.4 64.9 279.4 C65.3 282.5 65 280.9 64.9 281.6 C64.8 282.2 65.4 281.6 64.5 283.1 C63.5 284.7 60.6 288.5 59.6 290.1 C58.6 291.7 58.9 291.5 58.7 292.1 C58.5 292.7 58.5 293 58.6 293.4 C58.7 293.8 58.9 294.1 59.2 294.4 C59.5 294.7 59.2 294.8 60.3 294.9 C61.4 295 63.1 295.1 65.3 294.9 C67.6 294.8 71.2 294.5 72.8 294.2 C74.4 294 73.9 293.9 74.2 293.5 C74.6 293.2 74.8 293 74.9 292.4 C75 291.9 75.1 291.8 74.7 290.7 C74.4 289.6 73.5 288 73.1 286.2 C72.8 284.4 73.1 282.4 72.9 280.8 C72.6 279.2 71.9 278.3 71.6 277.4 C71.3 276.5 71.3 277.9 71.5 275.8 C71.7 273.7 72 269.1 72.7 265.7 C73.4 262.3 74.8 259.4 75.3 257 C75.9 254.7 75.1 254.8 75.6 252.9 C76.1 250.9 77.6 248.2 78.1 246.2 C78.7 244.3 78.6 244 78.7 242.1 C78.8 240.2 78.7 237.1 78.6 235.8 C78.5 234.5 78.5 235.3 78 234.7 C77.5 234.1 76.4 233.3 76 232.6 C75.5 232 75.6 232.3 75.3 231.1 C75.1 229.8 74.9 227.9 74.8 225.7 C74.7 223.4 74.6 221.5 74.8 218.6 C75 215.7 75.3 212.8 75.8 209.6 C76.2 206.3 76.9 202.4 77.4 200.5 C77.8 198.5 77.8 199.2 78.3 198.9 C78.8 198.5 79.5 198.4 80.2 198.4 C80.8 198.4 81.4 198.5 81.8 198.9 C82.2 199.3 82.2 198.7 82.6 200.6 C83.1 202.5 83.8 206.3 84.2 209.6 C84.7 212.8 85 215.8 85.2 218.7 C85.4 221.6 85.3 223.4 85.2 225.7 C85.1 227.9 84.9 229.8 84.7 231.1 C84.4 232.3 84.5 232 84 232.6 C83.6 233.3 82.5 234.1 82 234.7 C81.5 235.3 81.5 234.5 81.4 235.8 C81.3 237.1 81.2 240.1 81.3 242 C81.4 243.8 81.3 244.3 81.9 246.2 C82.4 248.2 83.9 250.9 84.4 252.9 C84.9 254.8 84.1 254.7 84.7 257 C85.2 259.4 86.6 262.3 87.3 265.7 C88 269.1 88.4 273.8 88.5 275.9 C88.7 278 88.7 276.5 88.4 277.4 C88.1 278.3 87.4 279.2 87.1 280.8 C86.9 282.4 87.2 284.5 86.8 286.3 C86.5 288.1 85.6 289.6 85.3 290.7 C84.9 291.8 85 291.8 85.1 292.3 C85.2 292.9 85.4 293.3 85.9 293.6 C86.3 294 85.1 294.1 87.5 294.3 C89.9 294.5 96.9 295 99.3 295 C101.7 295 100.6 294.6 101 294.2 C101.4 293.7 101.5 293.3 101.4 292.5 C101.2 291.7 101.2 291.4 100.1 289.7 C99.1 287.9 96.3 284.4 95.4 282.7 C94.4 281 95 281.6 95.1 280.3 C95.1 279.1 95.1 278.7 95.6 275.8 C96 273 97 268.3 97.6 264.5 C98.2 260.6 97.9 257.6 98.9 254.3 C99.8 251.1 101.8 249.3 103 246.6 C104.3 243.8 105.2 242.2 105.7 239 C106.3 235.8 106.6 232.7 106.2 228.8 C105.8 224.9 103.9 220 103.4 217.3 C102.9 214.7 102.8 216.1 103.3 214.2 C103.9 212.2 105.5 208.6 106.6 206.6 C107.6 204.6 108.4 204.4 109.1 203.3 C109.8 202.1 110 201.7 110.5 200.3 C110.9 198.9 111.3 197.8 111.7 195.5 C112.1 193.3 112.4 190.4 112.6 187.9 C112.7 185.3 112.7 184.5 112.5 181.6 C112.3 178.6 112.3 176 111.6 171.3 C110.8 166.6 109.2 161.7 108.2 155.5 C107.2 149.2 106.7 140.5 106.1 136.7 C105.6 132.9 105.8 135.3 105.1 134.3 C104.4 133.3 102.7 131.9 102.1 131.1 C101.4 130.3 101.6 130.2 101.5 129.7 C101.5 129.2 101.4 129.4 101.7 128.2 C102 127.1 103.2 125.7 103.5 123.2 C103.7 120.6 103.1 116.1 103.2 113.9 C103.3 111.8 103.6 112.2 103.9 111.4 C104.2 110.6 104.6 110.1 105 109.5 C105.4 108.9 105.7 108.7 106.3 108.2 C106.9 107.7 107.7 107.2 108.4 106.9 C109.1 106.6 109.3 106.4 110 106.5 C110.7 106.7 111.3 106.8 112.3 107.6 C113.3 108.5 114.6 109.7 115.5 111.5 C116.5 113.2 117.2 115.7 117.6 117.4 C117.9 119.2 117.7 119.8 117.6 121.3 C117.4 122.7 116.8 124.1 116.8 125.5 C116.8 126.9 116.9 127.6 117.5 129 C118.1 130.4 118.8 131.7 120.2 133.4 C121.7 135.1 124.3 137 125.5 138.6 C126.7 140.2 126.5 140.3 126.9 142.3 C127.3 144.2 127.6 147.9 127.6 149.5 C127.6 151 127.6 150 127 150.8 C126.4 151.6 124.9 152.9 124.3 153.8 C123.6 154.7 123.5 155 123.2 155.8 C122.9 156.6 122.8 156.7 122.7 158.2 C122.5 159.7 122.3 162.7 122.3 164.1 C122.3 165.6 122.5 165.4 122.9 166.1 C123.2 166.9 123.7 167.8 124.2 168.3 C124.8 168.9 125 169 125.7 169.4 C126.5 169.7 127.5 170.1 128.2 170.2 C129 170.4 129.3 170.4 129.9 170.2 C130.4 170 130.1 170.8 131.3 169.2 C132.5 167.6 135.7 163.7 136.5 161.5 C137.4 159.4 136.2 160 136 157.3 C135.8 154.5 135.4 149.3 135.7 146.2 C136 143.2 137.3 143.1 137.7 140.4 C138 137.7 137.4 133.8 137.5 131.4 C137.5 129 138.2 128.8 138 127.1 C137.8 125.4 136.8 124.3 136.5 122.2 C136.2 120 137.2 117.8 136.4 115.3 C135.7 112.8 133.2 110.3 132.2 108.1 C131.2 105.9 131.2 105.1 130.9 102.9 C130.6 100.8 130.7 97.9 130.5 96.1 C130.3 94.2 130.3 94.3 129.9 92.8 C129.4 91.3 128.7 89.3 127.9 87.5 C127.1 85.7 125.8 85.5 125.4 82.9 C125 80.3 125.6 75.8 125.5 73.2 C125.5 70.6 125.2 70 124.9 68.6 C124.6 67.2 124.4 66.6 123.9 65.7 C123.4 64.7 122.9 64.2 122.1 63.4 C121.3 62.6 120.5 61.9 119.2 61.3 C117.9 60.6 116.7 60.2 114.8 59.8 C112.9 59.4 110.8 60 108.6 59.1 C106.5 58.2 105.1 56.2 102.9 54.9 C100.7 53.6 98.4 53 96.4 51.8 C94.3 50.6 92.5 49.2 91.5 48.3 C90.6 47.5 91 47.9 90.9 47.1 C90.8 46.3 91 45 90.8 43.9 C90.5 42.7 89.6 41.9 89.7 40.5 C89.8 39.1 90.7 37.4 91.5 36 C92.3 34.7 93.6 33.8 94.2 32.8 C94.9 31.8 95.1 31.2 95.3 30.5 C95.4 29.7 95.4 29.6 95.2 28.7 C95 27.7 94.2 26.7 94 25.3 C93.9 23.9 94.5 22 94.5 20.7 C94.5 19.3 94.6 19.2 94 17.9 C93.4 16.5 92.4 14.6 91.2 13.2 C89.9 11.8 88.6 10.8 87.1 10 C85.7 9.2 85.1 9 83.3 8.7 C81.5 8.5 78.8 8.5 77 8.7 Z";
const BODY_SIL_B = "M77.6 6.6 C76.1 6.7 75.7 6.9 74.7 7.4 C73.6 7.8 72.7 8.5 71.9 9.2 C71 9.9 70.7 10.4 70.1 11.3 C69.5 12.3 68.9 13.8 68.6 14.6 C68.3 15.5 68.4 15.2 68.5 16.1 C68.7 17 69.2 17.5 69.4 19.6 C69.6 21.6 69.4 25.2 69.5 27.3 C69.6 29.4 70.1 29.7 70.1 31.3 C70.1 32.8 69.5 34.3 69.5 36 C69.5 37.7 70.2 39.6 70.1 40.8 C70.1 42.1 69.6 42.4 69.2 43 C68.9 43.6 69.1 43.5 68 44.2 C66.8 44.9 65.1 46 62.8 47 C60.5 48.1 56.7 49.4 55.1 50.2 C53.5 51 54.4 50.7 53.9 51.4 C53.3 52.1 52.8 53.4 52.2 54.1 C51.7 54.8 51.5 54.8 50.9 55.1 C50.3 55.4 50 55.6 48.8 55.7 C47.6 55.7 45.8 55.3 44.4 55.5 C42.9 55.8 42.2 56 40.7 57.1 C39.2 58.1 37.4 59.7 35.9 61.4 C34.5 63.1 33.6 64.8 32.8 66.5 C32 68.2 31.8 68.9 31.4 70.9 C31.1 72.8 31.7 75.4 30.9 77.4 C30 79.3 27.9 80.5 26.8 81.9 C25.8 83.3 25.7 82.1 25.2 85.3 C24.7 88.4 24.6 96.1 24.2 99.2 C23.8 102.3 23.3 101.4 23 102.7 C22.7 104 22.8 105.4 22.6 106.4 C22.3 107.4 22.2 107.5 21.5 108.2 C20.9 108.9 19.6 109.8 18.9 110.5 C18.2 111.2 18.6 110.1 17.9 111.9 C17.1 113.8 15.4 118.4 14.8 120.8 C14.3 123.3 15.1 123.8 15 125.5 C14.9 127.2 14 127.6 14.3 130.3 C14.6 132.9 16.3 137.7 16.5 140.3 C16.8 142.9 15.6 142.9 15.6 144.7 C15.5 146.5 16.4 148 16.3 150.3 C16.1 152.6 14.9 155.8 14.7 157.4 C14.6 159 15 158.7 15.4 159.3 C15.9 159.8 16.4 160.1 17.2 160.3 C18 160.5 19 160.5 19.7 160.3 C20.5 160 20.8 160.4 21.2 159.1 C21.6 157.7 21.4 154.3 22 152.6 C22.6 150.8 24.2 150.6 24.7 149.4 C25.2 148.2 24.5 147.3 24.9 145.8 C25.4 144.2 26.5 143.1 27.4 140.8 C28.3 138.6 29 135.8 30.1 133.4 C31.3 131 32.7 129.8 33.8 127.7 C35 125.5 36 123.7 36.5 121.4 C37 119 36.4 116.8 36.6 114.5 C36.8 112.2 37.2 109.8 37.5 108.5 C37.9 107.2 37.7 107.9 38.4 107.2 C39.1 106.6 40.6 105.6 41.4 104.9 C42.2 104.1 42.3 103.9 42.7 103.1 C43.2 102.4 43.6 101.7 43.8 100.8 C44 99.8 43.9 98.6 44.1 97.9 C44.2 97.2 44.2 97.1 44.5 96.8 C44.8 96.4 45.3 96.1 45.8 95.9 C46.2 95.8 46.7 96 47.1 96.1 C47.5 96.3 47.4 96.2 48 96.9 C48.6 97.7 48.7 98.7 50.3 100.5 C51.9 102.4 55.8 105.6 57.1 107.1 C58.5 108.6 57.9 107.4 57.9 109.1 C57.9 110.9 57.2 114.4 57 116.9 C56.8 119.3 57.2 119.9 56.8 122.7 C56.4 125.5 55.1 129.4 54.7 132.3 C54.3 135.2 54.8 135.3 54.6 138.7 C54.4 142.1 54.3 146.5 53.6 151 C52.9 155.4 51.5 159.1 50.6 163.2 C49.8 167.3 49.1 170.6 48.8 173.8 C48.5 177 48.6 177.5 48.8 180.8 C49.1 184 49.6 188.5 50.1 191.8 C50.7 195.1 50.9 195.6 52 199 C53.1 202.4 55.4 208 56.3 210.5 C57.1 213 56.8 212 56.8 212.9 C56.7 213.9 57.4 212.6 56.1 215.6 C54.9 218.7 51 226.5 49.7 230 C48.4 233.6 49 233.9 48.9 235.6 C48.7 237.2 48.4 237 48.9 239.4 C49.4 241.8 50.8 246.3 51.6 248.7 C52.4 251.1 52.8 250.4 53.5 252.8 C54.1 255.1 54 257.3 55.1 261.7 C56.2 266 58.8 273.8 59.6 277 C60.5 280.1 60 278.1 60 279.3 C60.1 280.6 60.1 282.6 59.9 283.9 C59.8 285.2 59.6 285.7 59.1 286.6 C58.7 287.5 58.5 287.9 57.5 288.8 C56.5 289.8 54.5 290.9 53.8 291.8 C53 292.6 53.2 292.9 53.2 293.5 C53.3 294 53.6 294.3 54 294.6 C54.4 294.9 53.4 295 55.5 295.3 C57.6 295.6 63.5 296.3 65.7 296.4 C67.8 296.6 67 296.4 67.6 296 C68.1 295.7 68.4 297 68.7 294.6 C69 292.1 69.3 287.4 69.3 282.5 C69.3 277.5 68.7 270.4 68.7 267.1 C68.7 263.7 68.8 265.2 69.2 264 C69.6 262.9 70.1 262.6 70.8 260.6 C71.6 258.7 72.7 255.5 73.2 253.3 C73.7 251.1 73.3 250.5 73.6 248.4 C73.8 246.3 74.5 243.9 74.7 241.5 C74.9 239.1 74.9 238 74.7 235.1 C74.4 232.2 72.9 228.9 73.3 225.4 C73.7 222 75.9 218.9 76.9 216.1 C77.8 213.3 78.1 211 78.6 209.7 C79 208.3 78.9 209 79.2 208.8 C79.5 208.6 79.8 208.5 80.1 208.5 C80.4 208.5 80.7 208.6 80.9 208.8 C81.1 209 81 208.3 81.4 209.7 C81.9 211 82.2 213.4 83.2 216.2 C84.1 219 86.3 221.9 86.7 225.3 C87.1 228.7 85.5 232.2 85.3 235.2 C85.1 238.2 85.2 240.1 85.3 242 C85.4 243.9 85.8 243.7 86.1 245.8 C86.4 247.8 86.2 250.7 86.8 253.3 C87.3 256 88.4 258.7 89.2 260.6 C89.9 262.6 90.4 262.8 90.8 264 C91.2 265.2 91.4 263.8 91.3 267.2 C91.3 270.5 90.7 277.6 90.7 282.5 C90.7 287.3 90.9 291.6 91.2 294 C91.4 296.5 91.6 295.4 92.2 295.8 C92.7 296.3 92 296.5 94.2 296.4 C96.4 296.3 102.4 295.6 104.5 295.3 C106.6 295 105.5 295 105.9 294.7 C106.3 294.3 106.7 294.1 106.7 293.6 C106.8 293 107 292.6 106.2 291.8 C105.5 290.9 103.4 289.7 102.4 288.7 C101.4 287.8 101.2 287.3 100.8 286.4 C100.3 285.5 100.2 285.1 100 283.7 C99.9 282.3 99.2 282.7 100 278.8 C100.9 274.8 103.7 266.4 104.8 261.8 C106 257.1 105.9 255.1 106.5 252.8 C107.2 250.4 107.7 250.7 108.4 248.6 C109.2 246.5 110.3 242.8 110.8 241 C111.3 239.2 111.1 239.6 111.2 238.6 C111.2 237.6 111.3 236.8 111.1 235.2 C110.9 233.6 111.5 233.3 110.2 229.8 C108.9 226.3 105.2 218.7 103.9 215.8 C102.7 212.8 103.3 214.2 103.2 213.3 C103.2 212.4 102.8 213.3 103.6 210.8 C104.4 208.3 106.7 202.8 107.9 199.4 C109 196 109.3 194.2 109.9 191.9 C110.4 189.6 110.5 189.8 110.7 186.6 C111 183.5 111.2 177.2 111.2 174.5 C111.3 171.8 111.3 173.5 111 171.5 C110.7 169.6 110.3 167.5 109.5 163.8 C108.6 160.1 107.1 155.4 106.4 150.8 C105.7 146.3 105.6 142.1 105.4 138.7 C105.2 135.3 105.7 135.4 105.3 132.2 C104.8 128.9 103.4 123.4 103 120.7 C102.5 117.9 103.1 118.9 103 116.9 C102.8 114.9 102.2 111.3 102.1 109.7 C102 108 101 109.5 102.4 107.8 C103.8 106.1 108 102.5 109.8 100.4 C111.6 98.4 111.7 97.3 112.4 96.4 C113.2 95.6 113.4 95.9 113.9 95.9 C114.4 95.9 115 96.3 115.4 96.7 C115.8 97 115.8 97.1 115.9 97.9 C116.1 98.6 116 99.9 116.2 100.9 C116.5 101.8 116.8 102.4 117.3 103.1 C117.7 103.9 117.8 104.1 118.6 104.9 C119.4 105.6 120.9 106.6 121.6 107.2 C122.3 107.9 122.1 107.2 122.5 108.5 C122.8 109.8 123.3 112.4 123.4 114.5 C123.6 116.6 123.2 118.7 123.2 120 C123.3 121.3 123 120.2 123.6 121.6 C124.1 123 125.1 125.7 126.2 127.8 C127.4 129.9 128.7 131.1 129.9 133.4 C131 135.8 131.7 138.6 132.6 140.8 C133.5 143.1 134.6 144.2 135.1 145.8 C135.5 147.3 134.8 148.2 135.3 149.4 C135.8 150.6 137.4 150.9 138 152.6 C138.6 154.3 138.4 157.6 138.7 158.9 C138.9 160.2 139.1 159.6 139.5 159.9 C139.9 160.1 140.3 160.3 140.8 160.4 C141.4 160.5 142 160.5 142.5 160.4 C143 160.3 143.4 160.2 143.8 159.9 C144.2 159.7 144.5 159.4 144.8 159 C145 158.6 145.2 158.2 145.2 157.7 C145.3 157.2 145.4 157.4 145.2 156 C144.9 154.7 143.8 152.3 143.7 150.3 C143.6 148.2 144.5 146.5 144.4 144.7 C144.4 142.8 143.2 142.9 143.5 140.2 C143.7 137.4 145.5 132.1 145.7 129.5 C146 126.8 145.1 127.1 145 125.5 C144.9 124 145.5 123 145.2 121 C144.9 119.1 143.9 116.6 143.3 114.8 C142.7 113.1 142.6 112.5 141.8 111.3 C140.9 110.1 139.2 109.1 138.4 108.1 C137.6 107.2 137.6 106.9 137.3 106 C137.1 105 137.3 103.9 137 102.7 C136.7 101.5 136.2 102.4 135.8 99.2 C135.4 96 135.2 88.1 134.7 84.9 C134.2 81.8 134.1 83.1 133.1 81.8 C132.1 80.4 130 79.4 129.1 77.4 C128.3 75.3 128.9 72.6 128.5 70.4 C128 68.2 127.3 66.6 126.5 64.9 C125.6 63.2 124.9 62.3 123.6 60.9 C122.3 59.5 120.6 57.9 119.2 57 C117.8 56 117 55.8 115.6 55.5 C114.2 55.3 112.4 55.7 111.2 55.7 C110 55.6 109.7 55.4 109.1 55.1 C108.5 54.8 108.3 54.8 107.8 54.1 C107.2 53.4 106.7 52.1 106.1 51.4 C105.6 50.7 106.5 51 104.9 50.2 C103.3 49.4 99.6 48.2 97.3 47.1 C95 46 93.3 45 92.1 44.3 C91 43.6 91.3 43.8 90.9 43.2 C90.5 42.6 89.9 42.1 89.9 40.8 C89.8 39.5 90.5 37.7 90.5 36 C90.5 34.3 89.9 32.8 89.9 31.3 C89.9 29.7 90.4 29.4 90.5 27.3 C90.6 25.2 90.4 21.5 90.6 19.4 C90.8 17.4 91.4 16.7 91.5 15.7 C91.6 14.7 91.6 14.9 91.2 13.9 C90.8 12.9 90.1 11.4 89.1 10.2 C88.2 9.1 87 8.3 85.9 7.6 C84.8 7 84.4 6.8 82.9 6.6 C81.4 6.4 79.1 6.4 77.6 6.6 Z";
// v77: back head uses the front head outline (same shape, size and ears, seen from behind), drawn 5 units higher so it sits level once the back figure is shifted down 5.
const BODY_SIL_B2 = "M77 3.7 C75.2 3.9 74.7 4.1 73.4 4.7 C72.1 5.4 71 6.1 69.8 7.2 C68.7 8.2 67.9 9.4 67.1 10.6 C66.3 11.8 65.9 13 65.6 14 C65.3 15 65.4 15.1 65.5 16.2 C65.5 17.4 66.1 18.9 66 20.3 C65.8 21.7 65 22.8 64.7 23.8 C64.5 24.7 64.6 24.8 64.8 25.6 C64.9 26.3 65.2 26.9 65.8 27.9 C66.5 28.9 67.7 29.7 68.5 31 C69.3 32.4 70 34.6 69.5 36 C69.5 37.7 70.2 39.6 70.1 40.8 C70.1 42.1 69.6 42.4 69.2 43 C68.9 43.6 69.1 43.5 68 44.2 C66.8 44.9 65.1 46 62.8 47 C60.5 48.1 56.7 49.4 55.1 50.2 C53.5 51 54.4 50.7 53.9 51.4 C53.3 52.1 52.8 53.4 52.2 54.1 C51.7 54.8 51.5 54.8 50.9 55.1 C50.3 55.4 50 55.6 48.8 55.7 C47.6 55.7 45.8 55.3 44.4 55.5 C42.9 55.8 42.2 56 40.7 57.1 C39.2 58.1 37.4 59.7 35.9 61.4 C34.5 63.1 33.6 64.8 32.8 66.5 C32 68.2 31.8 68.9 31.4 70.9 C31.1 72.8 31.7 75.4 30.9 77.4 C30 79.3 27.9 80.5 26.8 81.9 C25.8 83.3 25.7 82.1 25.2 85.3 C24.7 88.4 24.6 96.1 24.2 99.2 C23.8 102.3 23.3 101.4 23 102.7 C22.7 104 22.8 105.4 22.6 106.4 C22.3 107.4 22.2 107.5 21.5 108.2 C20.9 108.9 19.6 109.8 18.9 110.5 C18.2 111.2 18.6 110.1 17.9 111.9 C17.1 113.8 15.4 118.4 14.8 120.8 C14.3 123.3 15.1 123.8 15 125.5 C14.9 127.2 14 127.6 14.3 130.3 C14.6 132.9 16.3 137.7 16.5 140.3 C16.8 142.9 15.6 142.9 15.6 144.7 C15.5 146.5 16.4 148 16.3 150.3 C16.1 152.6 14.9 155.8 14.7 157.4 C14.6 159 15 158.7 15.4 159.3 C15.9 159.8 16.4 160.1 17.2 160.3 C18 160.5 19 160.5 19.7 160.3 C20.5 160 20.8 160.4 21.2 159.1 C21.6 157.7 21.4 154.3 22 152.6 C22.6 150.8 24.2 150.6 24.7 149.4 C25.2 148.2 24.5 147.3 24.9 145.8 C25.4 144.2 26.5 143.1 27.4 140.8 C28.3 138.6 29 135.8 30.1 133.4 C31.3 131 32.7 129.8 33.8 127.7 C35 125.5 36 123.7 36.5 121.4 C37 119 36.4 116.8 36.6 114.5 C36.8 112.2 37.2 109.8 37.5 108.5 C37.9 107.2 37.7 107.9 38.4 107.2 C39.1 106.6 40.6 105.6 41.4 104.9 C42.2 104.1 42.3 103.9 42.7 103.1 C43.2 102.4 43.6 101.7 43.8 100.8 C44 99.8 43.9 98.6 44.1 97.9 C44.2 97.2 44.2 97.1 44.5 96.8 C44.8 96.4 45.3 96.1 45.8 95.9 C46.2 95.8 46.7 96 47.1 96.1 C47.5 96.3 47.4 96.2 48 96.9 C48.6 97.7 48.7 98.7 50.3 100.5 C51.9 102.4 55.8 105.6 57.1 107.1 C58.5 108.6 57.9 107.4 57.9 109.1 C57.9 110.9 57.2 114.4 57 116.9 C56.8 119.3 57.2 119.9 56.8 122.7 C56.4 125.5 55.1 129.4 54.7 132.3 C54.3 135.2 54.8 135.3 54.6 138.7 C54.4 142.1 54.3 146.5 53.6 151 C52.9 155.4 51.5 159.1 50.6 163.2 C49.8 167.3 49.1 170.6 48.8 173.8 C48.5 177 48.6 177.5 48.8 180.8 C49.1 184 49.6 188.5 50.1 191.8 C50.7 195.1 50.9 195.6 52 199 C53.1 202.4 55.4 208 56.3 210.5 C57.1 213 56.8 212 56.8 212.9 C56.7 213.9 57.4 212.6 56.1 215.6 C54.9 218.7 51 226.5 49.7 230 C48.4 233.6 49 233.9 48.9 235.6 C48.7 237.2 48.4 237 48.9 239.4 C49.4 241.8 50.8 246.3 51.6 248.7 C52.4 251.1 52.8 250.4 53.5 252.8 C54.1 255.1 54 257.3 55.1 261.7 C56.2 266 58.8 273.8 59.6 277 C60.5 280.1 60 278.1 60 279.3 C60.1 280.6 60.1 282.6 59.9 283.9 C59.8 285.2 59.6 285.7 59.1 286.6 C58.7 287.5 58.5 287.9 57.5 288.8 C56.5 289.8 54.5 290.9 53.8 291.8 C53 292.6 53.2 292.9 53.2 293.5 C53.3 294 53.6 294.3 54 294.6 C54.4 294.9 53.4 295 55.5 295.3 C57.6 295.6 63.5 296.3 65.7 296.4 C67.8 296.6 67 296.4 67.6 296 C68.1 295.7 68.4 297 68.7 294.6 C69 292.1 69.3 287.4 69.3 282.5 C69.3 277.5 68.7 270.4 68.7 267.1 C68.7 263.7 68.8 265.2 69.2 264 C69.6 262.9 70.1 262.6 70.8 260.6 C71.6 258.7 72.7 255.5 73.2 253.3 C73.7 251.1 73.3 250.5 73.6 248.4 C73.8 246.3 74.5 243.9 74.7 241.5 C74.9 239.1 74.9 238 74.7 235.1 C74.4 232.2 72.9 228.9 73.3 225.4 C73.7 222 75.9 218.9 76.9 216.1 C77.8 213.3 78.1 211 78.6 209.7 C79 208.3 78.9 209 79.2 208.8 C79.5 208.6 79.8 208.5 80.1 208.5 C80.4 208.5 80.7 208.6 80.9 208.8 C81.1 209 81 208.3 81.4 209.7 C81.9 211 82.2 213.4 83.2 216.2 C84.1 219 86.3 221.9 86.7 225.3 C87.1 228.7 85.5 232.2 85.3 235.2 C85.1 238.2 85.2 240.1 85.3 242 C85.4 243.9 85.8 243.7 86.1 245.8 C86.4 247.8 86.2 250.7 86.8 253.3 C87.3 256 88.4 258.7 89.2 260.6 C89.9 262.6 90.4 262.8 90.8 264 C91.2 265.2 91.4 263.8 91.3 267.2 C91.3 270.5 90.7 277.6 90.7 282.5 C90.7 287.3 90.9 291.6 91.2 294 C91.4 296.5 91.6 295.4 92.2 295.8 C92.7 296.3 92 296.5 94.2 296.4 C96.4 296.3 102.4 295.6 104.5 295.3 C106.6 295 105.5 295 105.9 294.7 C106.3 294.3 106.7 294.1 106.7 293.6 C106.8 293 107 292.6 106.2 291.8 C105.5 290.9 103.4 289.7 102.4 288.7 C101.4 287.8 101.2 287.3 100.8 286.4 C100.3 285.5 100.2 285.1 100 283.7 C99.9 282.3 99.2 282.7 100 278.8 C100.9 274.8 103.7 266.4 104.8 261.8 C106 257.1 105.9 255.1 106.5 252.8 C107.2 250.4 107.7 250.7 108.4 248.6 C109.2 246.5 110.3 242.8 110.8 241 C111.3 239.2 111.1 239.6 111.2 238.6 C111.2 237.6 111.3 236.8 111.1 235.2 C110.9 233.6 111.5 233.3 110.2 229.8 C108.9 226.3 105.2 218.7 103.9 215.8 C102.7 212.8 103.3 214.2 103.2 213.3 C103.2 212.4 102.8 213.3 103.6 210.8 C104.4 208.3 106.7 202.8 107.9 199.4 C109 196 109.3 194.2 109.9 191.9 C110.4 189.6 110.5 189.8 110.7 186.6 C111 183.5 111.2 177.2 111.2 174.5 C111.3 171.8 111.3 173.5 111 171.5 C110.7 169.6 110.3 167.5 109.5 163.8 C108.6 160.1 107.1 155.4 106.4 150.8 C105.7 146.3 105.6 142.1 105.4 138.7 C105.2 135.3 105.7 135.4 105.3 132.2 C104.8 128.9 103.4 123.4 103 120.7 C102.5 117.9 103.1 118.9 103 116.9 C102.8 114.9 102.2 111.3 102.1 109.7 C102 108 101 109.5 102.4 107.8 C103.8 106.1 108 102.5 109.8 100.4 C111.6 98.4 111.7 97.3 112.4 96.4 C113.2 95.6 113.4 95.9 113.9 95.9 C114.4 95.9 115 96.3 115.4 96.7 C115.8 97 115.8 97.1 115.9 97.9 C116.1 98.6 116 99.9 116.2 100.9 C116.5 101.8 116.8 102.4 117.3 103.1 C117.7 103.9 117.8 104.1 118.6 104.9 C119.4 105.6 120.9 106.6 121.6 107.2 C122.3 107.9 122.1 107.2 122.5 108.5 C122.8 109.8 123.3 112.4 123.4 114.5 C123.6 116.6 123.2 118.7 123.2 120 C123.3 121.3 123 120.2 123.6 121.6 C124.1 123 125.1 125.7 126.2 127.8 C127.4 129.9 128.7 131.1 129.9 133.4 C131 135.8 131.7 138.6 132.6 140.8 C133.5 143.1 134.6 144.2 135.1 145.8 C135.5 147.3 134.8 148.2 135.3 149.4 C135.8 150.6 137.4 150.9 138 152.6 C138.6 154.3 138.4 157.6 138.7 158.9 C138.9 160.2 139.1 159.6 139.5 159.9 C139.9 160.1 140.3 160.3 140.8 160.4 C141.4 160.5 142 160.5 142.5 160.4 C143 160.3 143.4 160.2 143.8 159.9 C144.2 159.7 144.5 159.4 144.8 159 C145 158.6 145.2 158.2 145.2 157.7 C145.3 157.2 145.4 157.4 145.2 156 C144.9 154.7 143.8 152.3 143.7 150.3 C143.6 148.2 144.5 146.5 144.4 144.7 C144.4 142.8 143.2 142.9 143.5 140.2 C143.7 137.4 145.5 132.1 145.7 129.5 C146 126.8 145.1 127.1 145 125.5 C144.9 124 145.5 123 145.2 121 C144.9 119.1 143.9 116.6 143.3 114.8 C142.7 113.1 142.6 112.5 141.8 111.3 C140.9 110.1 139.2 109.1 138.4 108.1 C137.6 107.2 137.6 106.9 137.3 106 C137.1 105 137.3 103.9 137 102.7 C136.7 101.5 136.2 102.4 135.8 99.2 C135.4 96 135.2 88.1 134.7 84.9 C134.2 81.8 134.1 83.1 133.1 81.8 C132.1 80.4 130 79.4 129.1 77.4 C128.3 75.3 128.9 72.6 128.5 70.4 C128 68.2 127.3 66.6 126.5 64.9 C125.6 63.2 124.9 62.3 123.6 60.9 C122.3 59.5 120.6 57.9 119.2 57 C117.8 56 117 55.8 115.6 55.5 C114.2 55.3 112.4 55.7 111.2 55.7 C110 55.6 109.7 55.4 109.1 55.1 C108.5 54.8 108.3 54.8 107.8 54.1 C107.2 53.4 106.7 52.1 106.1 51.4 C105.6 50.7 106.5 51 104.9 50.2 C103.3 49.4 99.6 48.2 97.3 47.1 C95 46 93.3 45 92.1 44.3 C91 43.6 91.3 43.8 90.9 43.2 C90.5 42.6 89.9 42.1 89.9 40.8 C89.8 39.5 90.5 37.7 90.5 36 C89.8 34.1 90.7 32.4 91.5 31 C92.3 29.7 93.6 28.8 94.2 27.8 C94.9 26.8 95.1 26.2 95.3 25.5 C95.4 24.7 95.4 24.6 95.2 23.7 C95 22.7 94.2 21.7 94 20.3 C93.9 18.9 94.5 17 94.5 15.7 C94.5 14.3 94.6 14.2 94 12.9 C93.4 11.5 92.4 9.6 91.2 8.2 C89.9 6.8 88.6 5.8 87.1 5 C85.7 4.2 85.1 4 83.3 3.7 C81.5 3.5 78.8 3.5 77 3.7 Z";
// v77: front lower legs lengthened (everything below the knees at y 210 stretched x 1.08) so the front legs match the back view.
const LEG_Y = 210, LEG_K = 1.08;
const legStretch = d => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (m, a, b) => +b <= LEG_Y ? m : a + ' ' + (Math.round((LEG_Y + (+b - LEG_Y) * LEG_K) * 10) / 10));
// v77: both figures drawn 7 units higher (front at -7, back at +5 - 7) to clear the Front/Back labels.
const FIG_UP = 7;
const BODY = {
  front: [
    ["_n", "M63.9 262.6 C63.3 262.6 63.3 262.9 63.1 263.1 C62.9 263.4 62.4 261.1 62.8 264 C63.2 266.9 64.9 275.6 65.4 279.1 C65.9 282.6 65.5 282.2 65.4 283.6 C65.3 285 64.5 285.8 64.6 286.6 C64.7 287.5 65.3 288 65.9 288.4 C66.4 288.8 67.1 289 67.7 289 C68.3 289 68.6 288.6 69.1 288.2 C69.6 287.8 70 287.3 70.4 286.7 C70.7 286.2 70.9 285.7 71.1 285.1 C71.2 284.4 71.4 284.2 71.1 283 C70.8 281.8 69.9 280.4 69.5 278.4 C69.1 276.4 69.2 274.5 68.8 272 C68.5 269.5 67.9 266.2 67.4 264.7 C67 263.2 67 263.9 66.3 263.5 C65.7 263.1 64.5 262.7 63.9 262.6 Z M61.5 133.1 C61.1 133.1 60.9 133.3 60.7 133.7 C60.4 134.1 60.3 134.3 60.2 135.2 C60.1 136.1 60.5 137.4 60.3 138.6 C60 139.7 59 140.4 58.8 141.6 C58.5 142.8 58.7 144.5 58.8 145.3 C58.9 146.1 58.8 145.8 59.4 146.1 C60 146.3 60.9 145.3 62.1 146.7 C63.2 148.1 64.6 151.2 65.7 153.9 C66.7 156.6 67.3 158.2 68 161.5 C68.7 164.9 69.1 169.9 69.6 172.4 C70 175 70.1 174.6 70.6 175.6 C71 176.6 71.3 177.3 71.9 177.8 C72.5 178.3 73.5 178.5 73.9 178.5 C74.4 178.5 74.5 178.2 74.6 177.9 C74.7 177.6 75.6 180.7 74.5 176.7 C73.4 172.8 69.6 160 68.6 155.9 C67.5 151.8 68.4 154.7 68.5 153.9 C68.7 153.1 69.3 152.5 69.3 151.4 C69.3 150.3 69.2 149.5 68.8 147.7 C68.4 145.9 67.5 143.1 66.9 141.6 C66.3 140.1 65.9 140.4 65.5 139.4 C65.1 138.3 65 136.7 64.6 135.7 C64.1 134.6 63.7 134.1 63.1 133.6 C62.6 133.2 62 133 61.5 133.1 Z"],
    ["Neck", "M70.6 42.7 C70.2 43 69.7 43.5 69.6 44.2 C69.4 44.9 69.9 45.8 69.9 46.7 C69.9 47.6 69.5 48.2 69.6 49.3 C69.7 50.3 70.3 51 70.4 52.7 C70.4 54.5 69.4 57.4 69.7 58.8 C70 60.1 70.7 59.8 71.8 60.1 C73 60.3 74.5 59.7 76 60.1 C77.5 60.6 79.3 62 80 62.4 L80 62.7 L80 61.4 L80 47.7 L80 47.3 C79.5 47.3 78.2 48.3 77.2 47.6 C76.1 46.9 75.1 44.4 74.2 43.4 C73.3 42.5 72.8 42.6 72.2 42.5 C71.5 42.3 71.1 42.3 70.6 42.7 Z"],
    ["Traps", "M69.8 50.6 C69.5 50 69.3 50 69 49.9 C68.7 49.7 69 49.4 67.9 49.9 C66.8 50.4 64.8 52 63.1 52.9 C61.4 53.7 60.7 53.4 58.5 54.8 C56.2 56.1 52.2 59.1 50.8 60.3 C49.4 61.4 50.4 60.9 50.5 61.2 C50.7 61.5 50.7 61.8 51.7 61.8 C52.7 61.9 54.7 61.5 56.2 61.5 C57.7 61.6 58.3 62 59.9 62 C61.5 61.9 63.8 61.7 65.2 61.4 C66.6 61.2 66.7 61.2 67.5 60.6 C68.2 60.1 68.8 59.7 69.3 58.4 C69.8 57 70.2 54.6 70.2 53.2 C70.3 51.8 70 51.2 69.8 50.6 Z"],
    ["Serratus", "M52.5 92.6 C52 92.9 52.1 93.1 52 93.7 C51.9 94.3 52.5 95 52.2 96 C51.9 97 50.2 97.7 50.4 99.2 C50.5 100.7 52 103.2 52.9 104.4 C53.9 105.5 54 105.4 55.9 105.6 C57.7 105.8 61.6 105.7 63.2 105.6 C64.8 105.5 64.5 105.3 64.8 105 C65.2 104.7 65.2 104.6 65.3 103.9 C65.3 103.3 64.8 102.3 65 101.3 C65.3 100.4 66.4 99.3 66.6 98.4 C66.8 97.5 66.5 96.9 66.2 96.4 C65.8 95.9 65.9 95.9 64.6 95.6 C63.4 95.2 61.2 95 59.4 94.4 C57.6 93.7 56 92.3 54.7 92 C53.5 91.7 53 92.3 52.5 92.6 Z"],
    ["Obliques", "M53.6 105.8 C51.7 106 52.9 106.2 53.2 106.8 C53.6 107.4 54.8 107.9 55.5 108.9 C56.2 109.9 57 110.2 57.2 112.6 C57.5 115 56.8 119.8 56.9 122.2 C57 124.5 57.2 124.2 57.7 125.4 C58.2 126.6 58.4 127.6 59.6 128.9 C60.7 130.3 63 132 64.1 132.9 C65.2 133.7 65.2 133.7 65.8 133.8 C66.3 133.9 66.9 133.8 67.3 133.6 C67.8 133.4 68 133.3 68.3 132.5 C68.6 131.7 68.9 130.7 68.9 129.4 C68.8 128 68.1 127.3 68.1 125 C68.1 122.6 68.9 118.3 68.9 116.4 C68.9 114.5 68.7 115.4 68.3 114.5 C67.8 113.7 66.7 113.1 66.3 111.7 C65.9 110.3 66.3 108 65.9 106.9 C65.5 105.8 66.1 106 63.9 105.8 C61.6 105.6 55.5 105.6 53.6 105.8 Z"],
    ["Chest", "M80 71.6 L80 71.3 C75 72.1 57.5 75.1 52.2 76.2 C46.8 77.3 50.9 76.7 50.1 77.3 C49.4 77.8 48.5 78.7 48 79.3 C47.5 79.8 47.3 80.1 47.2 80.5 C47 81 46.7 81 47.1 81.8 C47.6 82.5 48.7 83.1 49.8 84.7 C51 86.4 51.8 89.2 53.5 90.9 C55.2 92.6 57.1 93.2 59.4 94.1 C61.6 94.9 63.7 95.6 66 95.7 C68.3 95.7 70.6 94.6 72.2 94.1 C73.8 93.6 73.8 93.7 74.9 92.9 C76 92.2 77.3 90.8 78.3 90 C79.2 89.2 79.7 91.8 80 88.5 L80 71.6 Z"],
    ["UpperChest", "M80 65.3 C79.4 63.9 78 63.1 76.6 62.3 C75.2 61.5 73.7 61.1 72.2 60.8 C70.6 60.5 70.5 60.5 68 60.8 C65.5 61.1 60.2 62 58.3 62.5 C56.3 63 58.5 61.1 57.3 63.3 C56.2 65.6 52.7 72.7 51.8 75 C50.9 77.2 52.1 75.5 52.4 75.6 C52.7 75.8 48.7 76.6 53.6 75.8 C58.6 75 75.3 72.1 80 71.1 L80 70.1 L80 65.3 Z"],
    ["UpperAbs", "M66.2 109.4 C65.9 110.1 66.2 111.4 66.7 112.4 C67.3 113.3 67 114 69.4 114.5 C71.8 114.9 78.1 114.7 80 114.6 L80 114.1 L80 109.5 L80 108.5 C77.8 108.4 70.5 108.3 68 108.5 C65.5 108.6 66.4 108.7 66.2 109.4 Z M65.2 101.1 C65.2 102.2 65.6 104.7 66 105.8 C66.3 106.9 64.8 106.9 67.3 107.2 C69.9 107.5 77.7 107.5 80 107.4 L80 106.9 L80 100.5 L80 99.5 C77.8 99.4 70.3 99.4 67.8 99.5 C65.3 99.6 66.7 99.7 66.2 100 C65.8 100.3 65.3 100.1 65.2 101.1 Z M80 89.5 L80 89.3 C79.8 89.3 79.8 89.1 78.7 89.9 C77.6 90.7 75.7 92.7 73.8 93.6 C71.8 94.6 69 94.9 67.8 95.4 C66.6 95.8 67.1 95.9 67 96.3 C66.8 96.7 66.7 97.2 67.1 97.6 C67.4 97.9 66.6 98.3 68.9 98.4 C71.2 98.5 78 98.5 80 98.2 L80 97.1 L80 89.5 Z"],
    ["LowerAbs", "M71.1 114.8 C69.2 115 70 115.1 69.5 115.9 C69.1 116.7 68.9 117.5 68.6 119.1 C68.4 120.8 68.2 123.5 68.2 125.1 C68.3 126.7 68.9 126.8 69 127.9 C69.1 129 68.7 130.3 68.8 131.3 C68.9 132.2 69.5 132 69.7 133.2 C69.9 134.4 69.5 135.5 70.1 137.8 C70.8 140 72.3 143.7 73.3 145.7 C74.3 147.6 75 148.1 75.7 148.7 C76.4 149.4 76.5 149.7 77.2 149.4 C78 149.2 79.5 147.9 80 147.3 L80 146.5 L80 115.5 L80 114.8 C78.4 114.6 72.9 114.6 71.1 114.8 Z"],
    ["SideDelts", "M49 60.1 C48.5 59.9 48.4 59.7 47 59.9 C45.6 60.2 43 60.8 41.4 61.5 C39.7 62.3 39 63.2 38.1 64 C37.2 64.9 36.9 64.7 36.3 66.4 C35.8 68 35.2 71.1 34.9 73.2 C34.6 75.4 34.7 76.4 34.9 78.4 C35 80.3 35.2 82.7 35.5 84 C35.8 85.4 36.1 85.3 36.5 85.8 C36.9 86.3 37.2 86.6 37.8 86.8 C38.3 86.9 38.6 87.1 39.4 86.5 C40.3 85.9 42 84.5 42.5 83.3 C43 82.2 41.9 81.6 42 80.1 C42.1 78.6 42.5 76.5 43 75.1 C43.4 73.8 44.3 73.4 44.4 72.4 C44.6 71.5 43.4 70.8 43.7 69.7 C43.9 68.6 44.7 67.8 45.7 66.4 C46.8 65 48.9 62.8 49.7 61.8 C50.4 60.8 49.9 61.1 49.8 60.8 C49.6 60.5 49.5 60.2 49 60.1 Z"],
    ["FrontDelts", "M55.7 62.7 C55.2 62.4 54.6 61.8 53.5 61.8 C52.4 61.8 50.9 62 49.8 62.5 C48.7 63.1 48.2 63.7 47.2 64.8 C46.2 65.9 45 67.6 44.4 68.5 C43.8 69.4 43.9 69.2 44 69.8 C44.1 70.4 45.2 70.9 45 71.9 C44.9 72.8 43.7 73.5 43.1 75 C42.6 76.6 42.3 79.2 42.1 80.4 C42 81.6 42.1 81.2 42.3 81.5 C42.5 81.9 42.8 82.2 43.2 82.4 C43.5 82.6 43.8 82.8 44.4 82.7 C44.9 82.5 45.1 83 46.2 81.8 C47.4 80.6 48.8 79 50.6 75.9 C52.5 72.9 55.5 67 56.5 64.8 C57.6 62.6 56.7 64 56.6 63.6 C56.4 63.2 56.3 63 55.7 62.7 Z"],
    ["Triceps", "M35.4 85.5 C34.7 85.2 34.6 85.5 34.2 85.7 C33.8 85.9 33.7 85.5 33.1 86.8 C32.4 88.2 31.1 90.8 30.5 93.2 C29.9 95.7 29.6 98.8 29.6 100.3 C29.7 101.9 30.3 101.6 30.9 101.8 C31.5 101.9 32 101.8 32.8 101.3 C33.5 100.8 34.4 100.4 35.1 98.7 C35.8 97 36.1 93.6 36.7 91.8 C37.2 90 37.9 89.5 38.1 88.6 C38.3 87.8 38.2 87.7 37.8 87.2 C37.3 86.6 36 85.8 35.4 85.5 Z"],
    ["Biceps", "M46.6 82.6 C45.5 82.3 44.7 82.8 43.6 83.3 C42.5 83.9 41.5 84.4 40.5 85.6 C39.4 86.8 38.4 88.3 37.6 90 C36.8 91.7 36.2 93.6 35.9 94.9 C35.5 96.3 35.8 96.7 35.6 97.6 C35.4 98.6 34.7 99 34.6 100.1 C34.6 101.2 34.8 102.2 35.4 103.6 C35.9 105 37.1 106.6 37.6 107.8 C38.1 108.9 38 109.6 38.3 110.2 C38.7 110.8 38.7 111.2 39.6 111.2 C40.4 111.3 42.1 110.7 43 110.4 C44 110.1 43.6 110.4 44.8 109.4 C46.1 108.4 48.8 106.1 49.8 105 C50.9 103.9 50.6 104 50.8 103.4 C51 102.7 51 102.1 50.9 101.3 C50.8 100.6 50 99.9 50.3 99 C50.5 98 51.8 97 52.1 96 C52.4 95 51.8 94.3 51.9 93.4 C52.1 92.4 53.3 92.2 52.9 90.6 C52.5 89.1 50.9 86.4 49.8 85 C48.7 83.5 47.8 82.9 46.6 82.6 Z"],
    ["Forearms", "M34.2 101.2 C33.6 101.3 31.9 101.9 31.1 102.2 C30.4 102.6 30.5 102.4 30 103.1 C29.6 103.7 29.1 104.8 28.8 105.8 C28.4 106.9 29 107.2 28.2 109 C27.3 110.8 24.8 112.9 24.1 115.6 C23.4 118.3 23.7 122 24.1 124.1 C24.6 126.1 26.1 125.6 26.6 127.2 C27 128.8 26.2 131.8 26.5 133 C26.8 134.3 27.4 134.1 28.3 134.3 C29.2 134.6 30.6 134.6 31.5 134.5 C32.3 134.3 32.5 134.3 32.8 133.6 C33.1 132.9 32.7 132.1 33.4 130.4 C34.1 128.7 35.9 126 36.7 124.2 C37.5 122.3 37.1 121.4 37.7 120.1 C38.3 118.8 39.8 118.4 40 117 C40.3 115.5 39.5 113.7 39.1 112.1 C38.7 110.5 38.3 109.5 37.6 108.1 C37 106.7 35.9 105.3 35.5 104.2 C35 103 35.2 102.3 34.9 101.8 C34.7 101.2 34.9 101.1 34.2 101.2 Z M24 125.4 C23.6 125.5 23.3 125.7 23.1 126.1 C22.9 126.4 22.7 126.2 22.7 127.2 C22.7 128.2 23.1 129.3 23.1 131.7 C23.1 134.1 22.4 138.1 22.8 140.7 C23.3 143.4 24.7 145.1 25.6 146.5 C26.6 148 27.3 148.4 28.1 148.9 C28.8 149.4 29.3 149.4 29.8 149.4 C30.2 149.4 30.4 149.1 30.6 148.8 C30.8 148.6 31.3 149 30.9 148 C30.4 147 29 144.8 28.4 143.3 C27.7 141.8 27.4 141.3 27.2 139.8 C26.9 138.3 27.2 136.3 27 135 C26.8 133.7 26.2 133.9 26.1 132.5 C26 131.1 26.6 128.4 26.4 127.2 C26.3 126 25.9 126.1 25.4 125.7 C25 125.4 24.5 125.4 24 125.4 Z M40.1 118.7 C39.7 118.6 39.3 118.6 38.9 118.9 C38.5 119.1 38.3 118.9 38 119.8 C37.6 120.8 37.6 122.3 36.8 124.2 C36 126 34.4 128 33.7 130 C32.9 132.1 32.8 134.2 32.6 135.4 C32.4 136.6 32.6 136.3 32.8 136.6 C33 136.9 33 137.2 33.5 137.2 C34 137.2 34.6 137.2 35.4 136.8 C36.2 136.3 36.8 135.8 37.7 134.8 C38.7 133.8 40 132.3 40.8 131.2 C41.6 130 41.8 129.6 42.2 128.5 C42.5 127.3 43 126.4 42.7 124.7 C42.5 123.1 41.3 120.5 40.8 119.4 C40.4 118.3 40.4 118.8 40.1 118.7 Z M28.6 134.6 C28 134.8 27.5 134.9 27.3 135.8 C27 136.7 26.9 138.1 27.3 139.8 C27.7 141.6 28.8 144.2 29.5 145.4 C30.2 146.6 30.7 146.5 31.1 146.6 C31.5 146.7 31.6 147 31.8 146 C32.1 144.9 32.7 142 32.7 140.7 C32.8 139.4 32.3 139.5 32.2 138.8 C32.2 138.1 32.6 137.3 32.4 136.7 C32.2 136 31.8 135.6 31.1 135.2 C30.4 134.8 29.3 134.5 28.6 134.6 Z"],
    ["Abductors", "M59 132.3 C58.4 132.3 57.4 132.3 56.5 133.1 C55.7 133.9 54.9 133.2 54.3 136.7 C53.6 140.2 53.3 148.3 52.8 152.5 C52.3 156.7 51.7 158.3 51.5 160 C51.3 161.6 51.5 161.3 51.7 161.7 C51.8 162.2 52.1 162.4 52.5 162.4 C52.9 162.5 53.3 162.5 53.7 162.2 C54.1 161.9 53.7 163.5 54.7 161 C55.7 158.4 58.6 151 59.3 148.1 C60 145.3 58.7 146.2 58.6 145.1 C58.5 144 58.3 143.2 58.6 142.1 C58.9 140.9 59.8 140.3 60.1 138.8 C60.4 137.3 60.3 134.9 60.3 133.9 C60.3 132.8 60.2 133.1 60 132.8 C59.7 132.5 59.6 132.2 59 132.3 Z"],
    ["Adductors", "M72.5 150.8 C71.7 151 71.4 151.2 70.7 151.9 C70.1 152.6 69.3 153.9 69 154.7 C68.6 155.4 67.5 151.5 68.7 156 C69.9 160.6 74.2 175.4 75.6 179.9 C76.9 184.4 75.9 180.7 76.2 180.9 C76.4 181.2 76.7 181.4 77 181.2 C77.3 181 77.7 181.8 77.9 180 C78.1 178.2 78.2 176.3 77.9 171.3 C77.7 166.3 77 156 76.5 152.3 C76.1 148.6 76.1 151.2 75.4 150.9 C74.7 150.7 73.4 150.6 72.5 150.8 Z"],
    ["Quads", "M60.8 146.5 C60.4 146.5 60.7 145.1 59.8 147.2 C58.9 149.2 56.7 154.9 55.7 157.9 C54.7 161 54.2 161.5 54.2 164.1 C54.2 166.7 55.2 169.5 55.5 172.3 C55.8 175.2 55.8 177.6 56 179.9 C56.3 182.1 56.6 182.9 57.1 184.8 C57.6 186.7 58.3 188.7 59 190.4 C59.8 192.2 60.9 193.4 61.3 194.5 C61.7 195.7 61 196.2 61.2 196.8 C61.4 197.4 62.1 197.8 62.5 197.9 C62.9 197.9 63.3 197.7 63.3 197.2 C63.3 196.6 62.5 196.2 62.6 194.6 C62.8 193 63.4 190.5 64.1 188.2 C64.8 185.9 65.5 183.8 66.5 181.9 C67.4 180 68.7 179.8 69.3 177.8 C69.8 175.9 69.5 173.1 69.4 171.1 C69.2 169.1 68.6 168.7 68.3 166.9 C68.1 165.2 68.4 163.8 67.9 161.5 C67.4 159.2 66.6 156.7 65.6 154.1 C64.6 151.6 63.2 148.9 62.3 147.5 C61.5 146.1 61.3 146.6 60.8 146.5 Z M51.7 162.7 C51.2 162.9 51.1 162.4 50.5 164 C50 165.7 49.3 168.6 48.8 171.9 C48.4 175.1 48 178.2 47.9 182 C47.8 185.8 48.1 190.2 48.4 193.1 C48.7 196.1 48.9 196.6 49.5 198.4 C50.1 200.3 50.7 201.9 51.8 203.6 C52.8 205.2 54.1 206.7 55.3 207.6 C56.5 208.5 57.3 208.7 58.3 208.6 C59.4 208.5 60.6 207.7 61.3 206.9 C62.1 206.2 62.5 205.5 62.5 204.5 C62.5 203.6 61.7 203.5 61.4 201.7 C61 199.9 61.5 197.4 60.7 194.3 C59.8 191.1 58 189.4 56.8 184 C55.6 178.6 54.7 168.1 54 164.4 C53.4 160.6 53.7 163.5 53.2 163.2 C52.8 162.9 52.2 162.6 51.7 162.7 Z M71.6 178.5 C70.8 178.4 69.5 178.8 68.8 179.1 C68.1 179.4 68.6 178.3 67.8 179.9 C66.9 181.5 65 185.8 64.2 188.2 C63.4 190.6 63.3 191.5 63.2 193.1 C63.1 194.8 63.5 195.4 63.5 197.3 C63.4 199.2 62.9 202.2 62.9 203.6 C62.9 205 62.9 204.2 63.5 205.1 C64.1 205.9 65 207 66.2 208.3 C67.5 209.5 69.3 211.1 70.5 211.9 C71.7 212.8 72.4 213 73.1 213.1 C73.8 213.2 74 212.8 74.4 212.5 C74.8 212.1 74.6 213.5 75.1 211 C75.6 208.6 76.5 201.5 77.1 198.9 C77.7 196.3 78.1 198.1 78.3 196.5 C78.5 195 78.4 191.7 78.4 190.3 C78.3 188.9 78.6 189.8 78 188.8 C77.4 187.7 76.1 186.1 75.2 184.4 C74.4 182.7 73.8 180.4 73.1 179.4 C72.5 178.3 72.4 178.5 71.6 178.5 Z"],
    ["Calves", "M57.9 215.6 C57.3 215.8 56.8 215.6 56.2 217.1 C55.5 218.5 54.5 220.6 54.3 223.7 C54 226.8 54.3 231.8 54.7 234.2 C55 236.5 55.6 235.6 56.2 237.0 C56.8 238.4 56.9 240.1 57.8 242.0 C58.7 244.0 60.6 246.4 61.3 247.9 C62.1 249.3 61.8 249.6 62.1 250.0 C62.4 250.5 62.7 250.5 63 250.5 C63.4 250.4 63.7 250.3 63.9 249.5 C64 248.8 64.3 248.5 63.9 246.5 C63.5 244.5 62.3 242.4 61.8 238.4 C61.2 234.5 61.2 227.6 60.7 224.5 C60.3 221.4 59.1 222.5 59.1 221.2 C59.1 220.0 60.6 218.4 60.7 217.5 C60.8 216.6 60.2 216.5 59.7 216.1 C59.2 215.8 58.5 215.4 57.9 215.6 Z M72.5 218.8 C71.9 219.1 70.7 219.8 70.3 220.5 C69.8 221.3 70.4 222.2 70.1 223.1 C69.8 224.1 69 223.9 68.7 225.7 C68.5 227.5 68.6 231.6 68.6 233.1 C68.7 234.7 68.6 233.7 69.1 234.2 C69.6 234.6 70.5 234.2 71.4 235.6 C72.4 237.1 73.7 240.7 74.5 242.0 C75.4 243.3 75.6 242.8 76.1 242.8 C76.6 242.8 76.8 242.5 77.2 242.1 C77.5 241.7 77.6 242.6 77.8 240.7 C78 238.7 78.3 233.3 78.3 231.3 C78.3 229.4 78.3 230.7 77.7 230.1 C77.2 229.4 75.8 229.8 75.2 227.9 C74.5 226.1 74.5 221.5 74.2 219.9 C73.9 218.3 73.9 219.2 73.6 219.0 C73.3 218.9 73.1 218.6 72.5 218.8 Z M69.9 235.1 C69.5 235.0 69.3 235.2 69.1 235.5 C68.8 235.7 68.9 232.8 68.6 236.4 C68.3 240.1 67.5 251.2 67.3 255.8 C67.1 260.3 67.4 259.5 67.7 261.8 C68.1 264.1 68.7 267.1 69.1 268.4 C69.5 269.8 69.8 269.3 70.1 269.4 C70.5 269.5 70.7 269.3 70.9 268.9 C71.1 268.6 71.2 269.0 71.4 267.5 C71.7 265.9 71.5 263.0 72.2 260.1 C72.8 257.3 74.5 253.9 75 251.7 C75.5 249.5 74.6 249.5 74.9 248.1 C75.1 246.8 76.4 245.3 76.3 244.2 C76.2 243.0 75.1 243.1 74.2 241.7 C73.4 240.2 72.4 237.4 71.6 236.2 C70.8 235.0 70.4 235.3 69.9 235.1 Z"],
    ["Calves", "M62.1 218.8 C61.5 218.8 60.9 219.1 60.5 219.5 C60.2 219.9 59.9 219.1 60 221.0 C60.2 222.8 61.2 227.2 61.5 229.8 C61.7 232.3 61.2 232.7 61.4 235.2 C61.7 237.6 62.4 241.3 62.9 243.4 C63.3 245.4 63.9 245.0 64 246.6 C64.1 248.3 63.4 251.3 63.4 252.7 C63.4 254.2 63.8 254.3 64.3 254.8 C64.7 255.3 65.5 255.5 66 255.6 C66.5 255.6 66.8 255.3 67 254.9 C67.3 254.6 67.3 256.7 67.5 253.6 C67.8 250.6 68.6 242.6 68.4 237.9 C68.2 233.1 67.2 229.7 66.5 227.1 C65.8 224.4 65 224.3 64.6 223.0 C64.2 221.8 64.5 220.8 64.3 220.1 C64.1 219.4 63.9 219.4 63.5 219.1 C63.1 218.9 62.6 218.7 62.1 218.8 Z"], // v104: old shin (tibialis) slot, now part of the calf so the lower leg has no hole
  ],
  back: [
    ["_n", "M58.8 264.9 C57.7 264.6 57.9 265.3 57.7 265.7 C57.4 266 56.9 264.9 57.4 267.1 C57.9 269.2 59.9 274.5 60.4 277.6 C61 280.7 60.6 282.6 60.5 284.4 C60.4 286.1 59.5 286.4 59.8 287.4 C60.2 288.4 61.6 289.3 62.4 289.9 C63.2 290.4 63.6 290.4 64.2 290.3 C64.8 290.2 65.1 290.1 65.6 289.3 C66 288.5 66.5 287.4 66.6 285.7 C66.8 284 66.4 281.3 66.1 279.8 C65.9 278.2 65.2 278.8 65.1 277.3 C64.9 275.8 65.4 273 65.2 271.2 C65 269.4 65 268.3 63.9 267.2 C62.7 266 59.9 265.2 58.8 264.9 Z"],
    ["Neck", "M73.1 31.1 C72.5 31.1 71.7 31.2 71.1 31.8 C70.6 32.4 70.2 33.6 70 34.6 C69.8 35.6 69.8 36.1 70 37.3 C70.2 38.5 70.6 40.4 70.9 41.2 C71.2 42.1 71.5 42.1 71.9 42.2 C72.3 42.3 72.7 42 73.1 41.7 C73.5 41.4 73.9 41.1 74 40.5 C74.2 39.9 73.8 39.6 74 38.2 C74.2 36.9 74.9 34.1 75 32.9 C75.1 31.8 74.9 32.1 74.6 31.7 C74.2 31.4 73.7 31.1 73.1 31.1 Z"],
    ["Traps", "M80 29 C79.6 26.3 78.9 28.2 78 28.5 C77.2 28.7 75.9 28.1 75.2 30.3 C74.5 32.4 74.6 38.2 74.2 40.4 C73.7 42.5 73.8 41.5 72.7 42.3 C71.7 43.1 69.6 44.3 68.3 44.9 C67.1 45.5 66.5 45.4 65.6 45.9 C64.7 46.4 64.9 46.9 63.4 47.6 C61.9 48.3 58.7 49.1 57.1 49.8 C55.5 50.5 55 50.7 54.3 51.5 C53.6 52.4 53.2 53.5 53.4 54.8 C53.7 56.1 54.6 57.8 55.6 58.8 C56.6 59.7 57.8 60 59 60.1 C60.2 60.1 58.5 59.1 62.3 58.8 C66.1 58.6 76.8 59.9 80 58.5 L80 51.1 C79.9 49.5 79.5 49.9 79.3 49.4 C79.1 49 78.8 49.1 78.9 48.4 C79.1 47.6 79.8 46.3 80 45.5 L80 43.5 L80 29 Z"],
    ["MidTraps", "M62 59.2 C58.6 59.5 61 59.8 61.2 60.5 C61.3 61.1 62.6 61.7 63 62.7 C63.4 63.7 62.6 63.7 63.3 66 C64 68.3 66.2 73.1 66.9 75.4 C67.7 77.6 67 77.5 67.5 78.6 C68 79.7 68.9 79.8 69.7 81.4 C70.4 83.1 70.7 85.4 71.6 87.7 C72.5 90.1 73.9 92.9 74.7 94.5 C75.5 96 75.5 95.9 76 96.3 C76.4 96.6 76.6 97 77.2 96.6 C77.7 96.1 78.5 94.3 79 93.6 C79.5 92.9 79.8 93.1 80 92.8 L80 92.1 L80 59.4 L80 58.9 C76.8 58.9 65.4 58.9 62 59.2 Z"],
    ["Lats", "M66.2 79 C65.1 79.2 63.5 80.3 61.9 80.8 C60.4 81.3 58.9 81.1 57.6 81.6 C56.2 82.1 55.6 83 54.5 83.6 C53.4 84.1 52.5 84.5 51.4 84.8 C50.2 85.1 48.8 84.9 48 85.3 C47.2 85.6 46.9 85.6 46.8 86.6 C46.7 87.6 46.6 89.3 47.5 90.7 C48.4 92 51.1 93.2 51.8 94 C52.6 94.7 52 94.4 51.6 94.9 C51.2 95.4 50 96 49.6 96.7 C49.3 97.5 48.2 97.2 49.7 99 C51.2 100.7 56 104.7 57.8 106.6 C59.6 108.5 58.5 108.4 59.5 109.5 C60.5 110.6 62.3 111.6 63.3 112.9 C64.4 114.1 64.7 115.6 65.3 116.3 C65.9 117.1 66.1 116.9 66.6 116.9 C67 116.9 67.3 116.7 67.6 116.4 C67.9 116.1 68.2 116.2 68.3 115.3 C68.3 114.4 68 112.6 68 111.6 C68.1 110.6 67.3 111.3 68.5 109.8 C69.8 108.3 73.3 105.1 74.9 103.1 C76.5 101.1 77.8 101.1 77.4 98.8 C76.9 96.4 73.9 93.4 72.5 90.2 C71 87 70.2 83 69.4 81.1 C68.6 79.2 68.6 80 68 79.7 C67.4 79.3 67.3 78.8 66.2 79 Z"],
    ["LowerBack", "M80 93.3 C79.9 93.3 79.6 93.4 79.3 93.7 C79 94 78.7 93.9 78.4 94.9 C78 95.9 78.1 97.8 77.4 99.3 C76.8 100.8 76.3 101.6 74.8 103.4 C73.2 105.3 70 107.9 68.8 109.5 C67.7 111 68.2 110.7 68.1 112 C68.1 113.3 67.8 115.4 68.5 116.7 C69.3 118 71.3 118.2 72.4 119.5 C73.5 120.7 74 122.2 74.6 123.6 C75.2 125.1 75.6 126.4 75.6 127.5 C75.7 128.7 74.2 128.8 74.8 130.2 C75.4 131.7 77.8 134.5 78.7 135.6 C79.7 136.7 79.8 136.4 80 136.5 L80 136 L80 94.6 L80 93.6 L80 93.3 Z"],
    ["UpperBack", "M57.3 63.7 C56.4 63.7 56.9 63.6 56.2 64.2 C55.5 64.9 54.7 66.6 53.4 67.3 C52.1 67.9 49.9 67.7 48.9 68 C47.9 68.2 48.1 68.3 47.8 68.6 C47.6 68.9 47.5 69.2 47.5 69.5 C47.6 69.9 47.5 70.1 48 70.6 C48.5 71.2 49.4 71.5 50.4 72.5 C51.4 73.5 52.5 74.7 53.4 76 C54.4 77.4 54.9 79.2 55.8 80.1 C56.6 81 57.4 81 58 81.1 C58.6 81.2 58.7 81 59 80.7 C59.3 80.4 59.1 81.2 59.7 79.5 C60.2 77.8 61.5 73.6 62 71.1 C62.6 68.6 62.9 66.7 62.8 65.5 C62.7 64.2 62.5 64.4 61.5 64.1 C60.5 63.8 58.3 63.7 57.3 63.7 Z M63.5 68.4 C63.2 68.4 63 67.3 62.4 69.2 C61.8 71.1 60.6 77 60.2 79 C59.8 80.9 60.2 79.8 60.4 80.1 C60.6 80.4 60.3 80.9 61.3 80.7 C62.3 80.4 64.8 79.4 65.9 78.8 C66.9 78.2 66.9 78 67 77.3 C67.2 76.6 67.2 76.4 66.7 74.9 C66.2 73.4 64.9 70.3 64.3 69.1 C63.7 67.9 63.8 68.4 63.5 68.4 Z M45 70.1 C44.6 70.7 44.2 71.6 44 72.8 C43.8 73.9 43.7 74.6 43.9 76.5 C44.2 78.4 44.9 81.9 45.5 83.4 C46.1 84.9 46.7 84.4 47.4 84.7 C48.2 84.9 48.5 85.2 49.8 84.9 C51.1 84.6 53.6 83.9 54.7 83.2 C55.8 82.5 56.2 82.2 56 81 C55.8 79.7 54.5 77.8 53.5 76.3 C52.5 74.7 51.4 73.6 50.3 72.5 C49.2 71.4 47.9 70.6 47.1 70.1 C46.4 69.6 46.6 69.7 46.2 69.7 C45.8 69.7 45.4 69.6 45 70.1 Z"],
    ["Obliques", "M60.3 110.6 C59.5 110.1 59.6 110.5 59.3 110.7 C59 110.9 59 110.5 58.6 111.6 C58.3 112.7 57.7 115.1 57.5 116.9 C57.3 118.7 57.4 120.6 57.6 121.6 C57.7 122.5 57.2 122.7 58.3 122.3 C59.4 121.8 62.4 120 63.6 119.2 C64.9 118.3 65.2 118.5 65.2 117.4 C65.2 116.4 64.5 114.6 63.6 113.4 C62.8 112.2 61 111 60.3 110.6 Z"],
    ["RearDelts", "M60.4 62.2 C60.2 61.8 59.8 61.1 58.9 60.5 C58 60 56.8 59.9 55.7 59 C54.6 58.1 54 56.2 52.8 55.7 C51.7 55.2 50.6 56.2 49.2 56.2 C47.9 56.2 46.4 55.9 45.4 55.8 C44.5 55.8 44.9 55.8 43.9 56.2 C43 56.6 41.7 56.9 40.3 58 C38.8 59.1 36.9 61.2 36 62.3 C35.1 63.4 35.2 63.3 35.1 64.1 C34.9 64.9 35.6 65.2 35 66.9 C34.5 68.6 32.3 72 32 73.4 C31.8 74.9 33 74.6 33.5 74.9 C34 75.2 33.9 75.8 34.8 75.1 C35.7 74.4 37.5 71.9 38.5 71 C39.6 70.2 39.5 70.5 40.7 70.2 C41.9 69.9 43.7 69.9 45.3 69.4 C46.9 69 48.4 68 49.8 67.6 C51.2 67.1 51.8 67.8 53 67.1 C54.3 66.4 55.3 64.4 56.5 63.7 C57.7 63.1 59 63.7 59.7 63.6 C60.4 63.4 60.3 63.2 60.4 63 C60.6 62.7 60.7 62.6 60.4 62.2 Z"],
    ["Triceps", "M31.2 79.5 C30.7 79.3 30.4 79.4 29.9 79.7 C29.3 80 28.9 80.1 28.1 81.2 C27.3 82.2 26.2 82.8 25.6 85.6 C24.9 88.4 24.7 94.3 24.6 96.7 C24.5 99.2 24.8 98.5 25.1 99.1 C25.3 99.6 25.5 99.6 25.8 99.7 C26.1 99.8 26.4 99.8 26.7 99.6 C27 99.4 27 99.8 27.4 98.8 C27.7 97.9 28.2 95.8 28.7 94.4 C29.3 92.9 30.1 92 30.5 90.9 C30.8 89.8 30.2 89.5 30.6 88.4 C31 87.3 32.4 85.9 32.8 84.6 C33.2 83.2 33.1 81.8 32.8 80.9 C32.5 80 31.8 79.8 31.2 79.5 Z M43.3 70.1 C42.7 70 41.5 70 40.5 70.4 C39.4 70.7 38.7 70.4 37.5 72 C36.2 73.5 34.2 76.8 33.3 79.1 C32.5 81.3 33.3 82.8 32.9 84.6 C32.4 86.3 31.2 87.2 30.8 88.7 C30.5 90.3 31.2 91.6 31.1 93.1 C30.9 94.7 30 96.4 29.9 97.5 C29.9 98.6 30.2 98.7 30.9 99.1 C31.7 99.5 32.8 99.7 34 99.8 C35.3 99.8 36.8 99.6 37.9 99.3 C39 99 39.2 99 40.2 98 C41.2 97 42.5 94.8 43.3 93.9 C44.1 93.1 44.1 93.2 44.5 93.1 C44.9 93 44.9 93 45.4 93.3 C45.8 93.6 46.3 94.5 46.9 94.9 C47.5 95.3 48.1 95.5 48.7 95.6 C49.3 95.6 49.7 95.6 50.2 95.4 C50.7 95.2 51.3 94.8 51.5 94.4 C51.6 94.1 51.9 94.1 51.2 93.4 C50.4 92.6 48 91.8 47.2 90.3 C46.3 88.8 47.1 86.6 46.6 85.1 C46.2 83.5 45.2 83.2 44.7 81.7 C44.2 80.1 43.9 78.4 43.8 76.5 C43.7 74.6 44.2 72.4 44.1 71.2 C44 70.1 44 70.3 43.3 70.1 Z"],
    ["Forearms", "M43 96.7 C42.7 96.2 42.3 96.1 41.8 96.4 C41.2 96.7 40.7 97.7 39.9 98.4 C39 99 38.6 99.5 37.1 99.7 C35.6 99.9 32.8 99.5 31.6 99.5 C30.4 99.6 31.5 98.8 30.4 100 C29.3 101.1 26.4 104.5 25.5 105.8 C24.5 107.2 25 106.9 25 107.4 C24.9 108 24.9 108.5 25.3 108.9 C25.6 109.3 26.1 109.6 26.7 109.9 C27.4 110.1 27.9 110.4 28.9 110.4 C29.8 110.4 30.7 110.3 31.9 109.9 C33.1 109.5 33.8 109.7 35.7 108.2 C37.6 106.7 41.3 102.9 42.6 101.3 C44 99.8 43.2 100.4 43.2 99.5 C43.3 98.7 43.3 97.3 43 96.7 Z M21 110.9 C20.5 110.8 20 110.9 19.5 111.2 C19.1 111.5 18.8 111.6 18.4 112.4 C17.9 113.2 17.4 114.4 17.1 115.5 C16.8 116.6 17 117.3 16.6 118.3 C16.3 119.3 15.4 119.8 15.2 121.1 C15 122.5 15.5 124.2 15.5 125.9 C15.5 127.5 15.1 129.3 15.1 130.4 C15.1 131.4 15.3 131.2 15.7 131.5 C16 131.9 16.6 132.2 16.9 132.3 C17.3 132.4 17.5 132.3 17.8 132.2 C18 132 18.2 133.1 18.4 131.5 C18.6 129.8 18.2 126.1 19 122.8 C19.8 119.5 22.2 115 22.8 113 C23.5 111 22.9 112.1 22.5 111.7 C22.2 111.3 21.5 111 21 110.9 Z M35.7 108.9 C35.1 108.7 34 109.1 33.3 109.4 C32.5 109.8 31.9 109 31.4 110.9 C30.8 112.9 30.6 117.8 30.2 120.2 C29.8 122.6 29.8 122.6 29.1 124.3 C28.4 126 27.1 127.9 26.5 129.8 C25.9 131.8 26.4 132.8 25.8 135.1 C25.3 137.4 23.8 141.2 23.3 142.7 C22.9 144.3 23.2 143.4 23.3 143.7 C23.4 144 23.7 144.2 24 144.3 C24.2 144.4 24.6 144.3 24.9 144.2 C25.2 144 24.9 144.9 25.7 143.3 C26.4 141.7 28.3 137.4 29 135.4 C29.7 133.5 28.9 134 29.6 132.6 C30.4 131.3 31.9 130 33 127.9 C34.2 125.7 35.7 123.2 36.2 120.7 C36.8 118.1 36 115.5 36.1 113.7 C36.2 111.9 36.9 111.5 36.8 110.7 C36.7 109.8 36.3 109.1 35.7 108.9 Z M30.1 110.6 C29.2 110.3 26.9 109.9 25.8 110 C24.7 110.1 25 108.9 23.9 111.2 C22.7 113.4 20.2 118.8 19.3 122.4 C18.4 126 19.1 128.4 18.8 131.2 C18.5 134 18 135.3 17.8 137.9 C17.6 140.5 17.7 143.9 17.7 145.6 C17.8 147.3 17.8 146.8 18.1 147.3 C18.4 147.9 19 148.3 19.5 148.5 C20 148.6 20.5 148.5 20.9 148.2 C21.4 147.8 21.2 149 22 146.7 C22.8 144.3 24.8 138.2 25.6 135.2 C26.4 132.2 25.7 131.9 26.4 129.8 C27 127.7 28.3 126.7 29.2 123.7 C30 120.8 30.8 115.7 31.1 113.5 C31.4 111.3 31.2 111.9 31 111.4 C30.8 110.9 31 110.8 30.1 110.6 Z"],
    ["Glutes", "M75.1 131 C73.7 130.1 72.5 130.8 71.2 131 C69.9 131.2 69.1 131.4 67.9 131.9 C66.7 132.5 65.4 133.2 64.3 134.2 C63.3 135.1 62.9 136.1 62.3 137.2 C61.7 138.4 61.2 139 61 140.6 C60.7 142.2 61 144.5 60.9 146 C60.7 147.5 60.2 147.8 60.1 148.8 C60 149.8 60.8 149.5 60.4 151.5 C59.9 153.5 58.2 158 57.8 160 C57.4 161.9 57.8 161.5 58.3 162.2 C58.7 162.8 59.7 163.3 60.4 163.6 C61 163.9 61.2 164.1 61.9 163.9 C62.7 163.7 63.2 162.8 64.3 162.7 C65.4 162.6 66.8 163.6 68 163.5 C69.3 163.3 69.8 162.3 71.3 162 C72.7 161.7 74.5 162.4 76.1 161.7 C77.7 161.1 79.3 162.6 80 158.3 L80 137.5 C79.8 133.5 79.6 137 78.7 135.9 C77.8 134.7 76.4 131.9 75.1 131 Z"],
    ["Abductors", "M71.4 118.7 C70.6 118.1 69.7 117.7 69 117.5 C68.4 117.3 69.2 116.9 67.7 117.5 C66.2 118.1 62.5 119.8 60.7 120.9 C58.9 122 58.3 122.6 57.6 123.5 C56.8 124.5 57 124 56.6 126 C56.1 128 55.3 132.5 55.1 134.5 C54.9 136.6 55 136.3 55.3 137.2 C55.6 138.2 56.3 139.2 56.8 139.7 C57.4 140.2 57.6 140.2 58.3 140.2 C59.1 140.1 59.8 140.6 60.9 139.5 C62 138.3 63 135.2 64.4 133.8 C65.8 132.4 67 132.1 68.6 131.5 C70.2 130.9 72.2 131.1 73.4 130.5 C74.6 130 74.8 129.1 75.2 128.5 C75.6 127.9 75.7 128.2 75.5 127.3 C75.4 126.4 74.8 124.7 74.4 123.5 C74 122.3 73.8 121.7 73.2 120.8 C72.7 119.9 72.1 119.3 71.4 118.7 Z"],
    ["Adductors", "M77.3 164.7 C77 164.8 76.6 164.2 76.3 165.7 C75.9 167.2 75.6 169.6 75.4 172.9 C75.1 176.2 75.3 180.2 74.8 184 C74.3 187.8 73.1 189.5 72.7 194 C72.2 198.5 72.2 206.1 72.2 209 C72.2 211.9 72.3 209.8 72.5 210.1 C72.7 210.4 73 210.7 73.4 210.6 C73.8 210.5 74.3 210.7 74.9 209.7 C75.4 208.7 75.7 207.9 76.3 205.1 C77 202.3 78 201.1 78.3 194.2 C78.7 187.2 78.4 171.5 78.4 166.3 C78.3 161 78.3 165.4 78.1 165.1 C77.9 164.8 77.7 164.6 77.3 164.7 Z"],
    ["Hamstrings", "M75.2 162 C74.2 162 71.7 162 70.6 162.4 C69.5 162.7 69.4 163.2 68.9 163.8 C68.5 164.4 68.3 163.5 68.2 165.6 C68 167.7 68.4 171 68.1 175.5 C67.7 179.9 65.7 186.7 66 190.2 C66.3 193.7 68.7 193.9 69.6 194.9 C70.4 195.9 70.4 195.5 70.8 195.6 C71.2 195.7 71.5 195.6 71.8 195.4 C72.1 195.2 71.9 196.6 72.4 194.6 C72.9 192.5 74.2 188 74.7 184 C75.2 180.1 74.9 176.5 75.3 172.8 C75.6 169 76.6 165.1 76.8 163.2 C77 161.4 76.6 162.7 76.4 162.4 C76.1 162.2 76.3 162 75.2 162 Z M65.7 163.3 C64.6 163.3 62.8 164 61.6 164.1 C60.4 164.1 59.7 163.4 58.9 163.5 C58.1 163.5 58.2 163.4 57.2 164.2 C56.3 165 54.8 166 53.5 168.1 C52.3 170.1 50.9 172.2 50.2 175.5 C49.5 178.7 49.6 183.1 49.7 186.1 C49.8 189.1 50.2 189.8 50.7 192.1 C51.2 194.5 51.9 197.4 52.6 199.1 C53.3 200.8 54 200.4 54.5 201.7 C55 203 55 205.3 55.4 206.5 C55.7 207.8 56 208.2 56.5 208.7 C56.9 209.3 56.9 209.8 57.9 209.7 C58.9 209.6 60.8 208.8 61.8 208.1 C62.8 207.4 62.4 211.9 63.5 206 C64.6 200.1 67.1 182.7 68 175.4 C68.8 168 68.1 167.2 68 165.1 C67.8 163.1 67.7 164.3 67.3 164 C66.9 163.6 66.7 163.3 65.7 163.3 Z M66.8 192.1 C66.4 192.3 66.1 191.6 65.5 193.6 C65 195.6 64 201 63.7 203.2 C63.4 205.3 63.6 204.7 63.7 205.4 C63.9 206.1 64.1 206.4 64.4 206.9 C64.8 207.3 64.7 207.6 65.8 208.1 C66.8 208.6 69.3 209.4 70.3 209.6 C71.2 209.7 70.8 209.3 71.1 209 C71.3 208.7 71.4 208.8 71.6 207.9 C71.7 206.9 72 205.6 72.1 203.7 C72.1 201.9 72.4 199.1 72 197.5 C71.6 196 70.4 196.2 69.7 195.4 C69 194.5 68.5 193.2 68 192.7 C67.5 192.1 67.2 192 66.8 192.1 Z"],
    ["Calves", "M61.2 209.7 C60.8 209.7 60.2 209.8 59.6 210.4 C59 210.9 58.3 211.6 57.7 212.7 C57.1 213.9 57.6 213.8 56.4 216.7 C55.1 219.5 52 225.8 50.8 228.6 C49.6 231.4 50 230.7 49.7 232.1 C49.5 233.4 49.3 234.8 49.2 236.2 C49.2 237.7 48.9 237.8 49.4 240.1 C50 242.3 51.4 246.8 52.2 248.9 C53 251 53.4 251.1 54 251.7 C54.6 252.3 54.3 252.5 55.3 252.5 C56.4 252.4 58.4 252 59.8 251.4 C61.2 250.9 62.3 250.1 63 249.5 C63.8 248.9 63.5 251.1 63.9 248.3 C64.2 245.4 64.8 237.9 64.9 233.6 C65 229.4 64.9 229 64.4 224.8 C63.9 220.6 62.6 213 62 210.3 C61.4 207.6 61.7 209.7 61.2 209.7 Z M66.9 208.8 C65.7 208.8 63.9 209.7 63.1 210.1 C62.3 210.5 62.3 209.3 62.4 211.2 C62.6 213 63.6 216.6 64 220.4 C64.5 224.1 64.9 227.4 65 232.1 C65 236.7 64.1 243.4 64.1 246.2 C64.1 249 64.3 247.1 64.9 247.6 C65.5 248 66.5 248.9 67.5 249 C68.4 249 69.4 248.7 70.1 247.9 C70.8 247 70.4 245.4 71.1 244.1 C71.8 242.9 73.5 242.3 74 240.8 C74.6 239.4 74.7 239.7 74.3 236.1 C73.9 232.5 72.2 225.1 71.7 220.9 C71.2 216.8 71.8 214.9 71.4 212.9 C71.1 211 70.6 210.9 69.8 210.2 C69 209.4 68.1 208.9 66.9 208.8 Z M55.3 253 C54.6 253.3 54.7 253.4 54.5 253.7 C54.3 254 54 253.3 54.3 254.7 C54.5 256.1 55.1 259.7 55.8 261.4 C56.5 263.1 57.2 263.2 58.3 264 C59.3 264.8 60.7 265.5 61.5 265.8 C62.3 266.1 62.5 266.1 62.8 265.8 C63.1 265.5 63.8 266.5 63.3 264.2 C62.9 261.9 61.1 255.2 60.3 253 C59.4 250.8 59.3 252.1 58.5 252 C57.6 252 56 252.7 55.3 253 Z M72.6 243.5 C72.2 243.5 71.6 243.5 71.2 244.1 C70.9 244.8 70.9 246.4 70.6 247.1 C70.4 247.9 70.3 247.9 69.8 248.3 C69.2 248.6 68.5 249 67.7 249.1 C66.9 249.2 65.8 248.6 65.2 248.7 C64.6 248.7 64.5 249 64.4 249.3 C64.3 249.7 64.3 249.9 64.8 250.5 C65.4 251.1 67 251 67.4 252.9 C67.9 254.8 67.1 259.2 67.3 260.9 C67.4 262.5 67.7 262 68.1 262.2 C68.4 262.4 68.8 262.2 69.2 261.9 C69.6 261.7 69.6 262.4 70.3 260.8 C70.9 259.1 72.3 255.8 72.9 253 C73.4 250.2 73.4 246.7 73.4 245.1 C73.5 243.5 73.3 244.3 73.2 244 C73 243.7 72.9 243.4 72.6 243.5 Z"]
  ]
};
function bodySvg(side, m) {
  const mir = d0 => { const d = side === 'front' ? legStretch(d0) : d0; return '<path d="' + d + '"/><path d="' + d + '" transform="translate(160 0) scale(-1 1)"/>'; };
  return '<svg viewBox="0 0 160 314" class="bsvg" role="img" aria-label="' + side + ' view">' +
    '<g transform="translate(0 ' + ((side === 'back' ? 5 : 0) - FIG_UP) + ')">' + '<path d="' + (side === 'back' ? BODY_SIL_B2 : legStretch(BODY_SIL)) + '" fill="#262a30" stroke="#6f7680" stroke-width="0.9" stroke-linejoin="round"/>' +
    BODY[side].map(([r, d]) => r[0] === '_' ? '<g fill="#2b2f36" stroke="#5c636d" stroke-width="0.6" stroke-linejoin="round">' + mir(d) + '</g>' : '<g data-g="r_' + r + '" fill="' + PCOL[pBand(m['r_' + r] ? m['r_' + r].n : 0)] + '" stroke="#9aa1ab" stroke-width="0.7" stroke-opacity="0.85" stroke-linejoin="round">' + mir(d) + '</g>').join('') + '</g>' +
    '<text x="80" y="311" text-anchor="middle" font-size="9" fill="#9aa0a6">' + (side === 'front' ? 'Front' : 'Back') + '</text></svg>';
}
const fmtSets = n => (Math.round(n * 2) / 2).toString();
let progOff = 0;
// Oldest week with a logged set (week arrows stop there).
function progMinOff() {
  const ds = viewRows().map(r => r.date).filter(Boolean).sort(); if (!ds.length) return 0;
  const a = new Date(mondayOf(ds[0]) + 'T12:00:00'), b = new Date(mondayOf(S.today) + 'T12:00:00');
  return Math.min(0, Math.round((a - b) / (7 * 864e5)));
}
function openProg(off) {
  if (!S) return;
  const nav = typeof off === 'number', reopen = nav && $('prog').classList.contains('open');
  progOff = Math.max(progMinOff(), Math.min(0, nav ? off : 0));
  const w = weekSets(progOff), d = s => new Date(s + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  $('pgh').innerHTML = '<span class="pgnav"><button type="button" id="pgprev" aria-label="Previous week"' + (progOff <= progMinOff() ? ' hidden' : '') + '>&#8249;</button>' +
    '<span>Weekly sets: ' + esc(d(w.mon) + ' to ' + d(w.sun)) + (progOff ? '' : ' (this week)') + '</span>' +
    '<button type="button" id="pgnext" aria-label="Next week"' + (progOff >= 0 ? ' hidden' : '') + '>&#8250;</button></span>';
  $('pgprev').onclick = e => { e.stopPropagation(); openProg(progOff - 1); };
  $('pgnext').onclick = e => { e.stopPropagation(); openProg(progOff + 1); };
  $('pgb').innerHTML = '<div class="bmap">' + bodySvg('front', w.m) + bodySvg('back', w.m) + '</div>' +
    phaseLegend() + // v89: bracket marks 10-19 as the target band

    '<div class="s2">Hard sets logged ' + (progOff ? 'that week' : 'this week') + ' (Mon to Sun). Main muscle counts 1 set, each other listed muscle 0.5. Regions use the same rule. Tap a muscle.</div><div id="pgd"></div>' +
    '<div class="plist">' + (() => { const card = g => { const subs = (window.CoachRegions || []).filter(r => r[2] === g && !(r[0] === g && (window.CoachRegions || []).filter(x => x[2] === g).length === 1)).slice().sort((a, b) => String(a[1]).localeCompare(String(b[1]))); // v98: alphabetical
      return '<div class="pgrp"><button type="button" class="prow" data-g="' + g + '"><span>' + g + '</span><b>' + fmtSets(w.m[g].n) + '</b></button>' + subs.map(r => '<button type="button" class="prow psub" data-g="r_' + r[0] + '"><span>' + esc(r[1]) + '</span><b>' + fmtSets(w.m['r_' + r[0]].n) + '</b></button>').join('') + '</div>'; }; // v91: grouped under section headings, layout only
    const H = (t, c) => '<div class="phd' + (c ? ' ' + c : '') + '">' + t + '</div>', has = g => (window.CoachMG || []).includes(g), cs = gs => gs.filter(has).map(card).join('');
    const sec = (t, gs) => '<div class="pcol">' + H(t) + cs(gs) + '</div>', row = (a, b) => '<div class="pcols">' + a + (b || '<div class="pcol"></div>') + '</div>'; // v98: sections A to Z, two per row
    return H('Upper body', 'phd1') + row(sec('Arms', ['Biceps', 'Forearms', 'Triceps']), sec('Back', ['Back'])) + row(sec('Chest', ['Chest']), sec('Shoulders', ['Shoulders'])) + row(sec('Traps', ['Traps'])) + // v99: Upper body / Lower body headings restored
      H('Legs', 'phd1') + (() => { const gl = has('Glutes') ? card('Glutes').replace(/ \((adductors|abductors)\)</g, '<') : '', k = gl.split('<button').length > 4 ? gl.lastIndexOf('<button') : gl.length; /* v105: balance Legs by height, the tall Glutes card flows from the bottom of the left column to the top of the right */
        return row('<div class="pcol">' + cs(['Calves']) + gl.slice(0, k) + (k < gl.length ? '</div>' : '') + '</div>', '<div class="pcol">' + (k < gl.length ? '<div class="pgrp">' + gl.slice(k) : '') + cs(['Hamstrings', 'Quads']) + '</div>').replace('class="pcols"', 'class="pcols plegs"'); })() + H('Core', 'phd1') + (has('Abs') ? ['<button type="button" class="prow" data-g="Abs"><span>Abs</span><b>' + fmtSets(w.m.Abs.n) + '</b></button>'].concat((window.CoachRegions || []).filter(r => r[2] === 'Abs' && w.m['r_' + r[0]]).sort((a, b) => a[1].localeCompare(b[1])).map(r => '<button type="button" class="prow psub" data-g="r_' + r[0] + '"><span>' + esc(r[1]) + '</span><b>' + fmtSets(w.m['r_' + r[0]].n) + '</b></button>')).map(b => '<div class="pgrp">' + b + '</div>').join('') : '') + // v103: core rows spread over both columns
      // v102: Legs then Core as main headings, cards fill both columns
      // v101: Legs is its own main heading
      // v100: Traps moved to Upper body
     
      cs((window.CoachMG || []).filter(g => !['Chest','Back','Shoulders','Biceps','Triceps','Forearms','Quads','Hamstrings','Glutes','Calves','Abs','Traps'].includes(g))); })() + '</div>';
  progW = w; if (reopen) return; $('prog').classList.add('open');
  const close = () => $('prog').classList.remove('open');
  if (layerOpen('wm')) swapLayer('wm', 'prog', close); else pushLayer('prog', close);
}
let progW = null;
function progDetail(g) {
  const e = progW && progW.m[g]; if (!e) return;
  const ex = Object.entries(e.ex).sort((a, b) => b[1] - a[1]);
  const rg = (window.CoachRegions || []).find(r => 'r_' + r[0] === g), lbl = rg ? rg[1] + ' (' + rg[2] + ')' : g;
  $('pgd').innerHTML = '<div class="pdet"><b>' + esc(lbl) + ': ' + fmtSets(e.n) + (e.n === 1 ? ' set' : ' sets') + '</b>' + (ex.length ? '<br>' + ex.map(([n, v]) => esc(n) + ' ' + fmtSets(v)).join('<br>') : '<br><span class="s2">Nothing logged ' + (progOff ? 'that week' : 'this week') + '.</span>') + '</div>';
  document.querySelectorAll('#prog [data-g]').forEach(el => el.classList.toggle('psel', el.dataset.g === g));
}
const closeProg = () => { if (!$('prog').classList.contains('open')) return; $('prog').classList.remove('open'); popLayer('prog'); };
$('pgclose').onclick = closeProg;
$('prog').addEventListener('click', e => { if (e.target.id === 'prog') return closeProg(); const g = e.target.closest('[data-g]'); if (g) progDetail(g.dataset.g); });

function openDel() {
  $('wmh').textContent = 'Delete exercise';
  $('wml').innerHTML = cardsFor().map((ex, i) => '<button class="btn sec wmi" data-del="' + i + '">' + esc(ex.canonical) + '</button>').join('');
  $('wmw').classList.add('open'); pushLayer('wm', () => $('wmw').classList.remove('open'));
}
function delExercise(ex) {
  $('delh').textContent = 'Delete ' + ex.canonical + '?'; delPending = ex;
  $('delw').classList.add('open'); swapLayer('menu', 'del', () => { $('delw').classList.remove('open'); delPending = null; });
}
let delPending = null;
const closeDel = () => { if (!$('delw').classList.contains('open')) return; $('delw').classList.remove('open'); delPending = null; popLayer('del'); };
$('delx').onclick = closeDel; $('deln').onclick = closeDel;
$('delw').addEventListener('click', e => { if (e.target.id === 'delw') closeDel(); });
$('dely').onclick = () => { const ex = delPending; closeDel(); if (ex) doDelete(ex); };
function doDelete(ex, scope) {
  try {
    const only = scope === 'workout' ? viewId : '', ent = Object.assign({ name: slotOf(ex), shown: ex.canonical, from: viewId, at: new Date().toISOString() }, only ? { only } : {});
    if (!putJSON('deletes', delKey(slotOf(ex), only), ent, { what: 'removal' })) return; // the row is new or replaces the same removal; the legacy list cell is never overwritten
    if (!jsonRecover(getSetting('deletes', delPrefix())).ok) console.warn('legacy removals cell is damaged; complete entries recovered');
    swapMemo = {}; sig = ''; applyState(S, true);
  } catch (e) { toast('Could not delete: ' + (e && e.message || e), 6000); }
}
const closeWm = () => { $('wmw').classList.remove('open'); popLayer('wm'); };
$('wmenu').onclick = openWm; $('wmclose').onclick = closeWm;
$('wmw').addEventListener('click', e => {
  if (e.target.id === 'wmw') return closeWm();
  const d = e.target.closest('[data-del]'); if (d) { const ex = cardsFor()[+d.dataset.del]; closeWm(); if (ex) setTimeout(() => removeEx(ex), 60); return; }
  const b = e.target.closest('[data-wi]'); if (!b || b.disabled) return;
  const it = wmItems()[+b.dataset.wi]; closeWm(); if (it && it.on && it.run) setTimeout(it.run, 60);
});
function calDay() { const d = String(new Date().getDate()), e = $('calday'); if (e && e.textContent !== d) e.textContent = d; }
calDay(); setInterval(calDay, 30000); document.addEventListener('visibilitychange', calDay); window.addEventListener('focus', calDay); $('calclose').onclick = closeCal;
$('calw').addEventListener('click', e => {
  if (e.target.id === 'calw') return closeCal();
  const wc = e.target.closest('td[data-w]'); if (!wc) return;
  if (!canOpen(wc.dataset.w)) return toast('Finish or skip ' + wLabel(loggableId()) + ' first. Workouts go in order.', 4000);
  closeCal(); openWorkout(wc.dataset.w);
});
$('prof').onchange = e => { const v = e.target.value; if (v === '__edit') { e.target.value = P; openProfiles(); return; } switchProfile(v); };
// ---------- Profiles and birthdays (v140, Jack, Nov 10, 2026) ----------
// Profiles = [{id, name, birthday: 'YYYY-MM-DD' or ''}] in localStorage coach_profiles. jack and jacky are backend profiles: their name and
// birthday are also saved to the backend (settings scope 'profile', keys 'name' and 'birthday'), and the backend copy wins when it loads.
// Extra profiles live on this device only until Coach adds them to the backend. Only Jack's birthday is seeded; nobody else's is guessed.
const BACKEND_PROFILES = ['jack', 'jacky'];
const PROFILE_SEED = [{ id: 'jack', name: 'Jack', birthday: '1973-11-11' }, { id: 'jacky', name: 'Jacky', birthday: '' }];
function profiles() {
  let l = jget('coach_profiles', null); if (!Array.isArray(l)) l = [];
  PROFILE_SEED.forEach(sd => { if (!l.some(x => x.id === sd.id)) l.push(Object.assign({}, sd)); });
  const seen = new Set(); l = l.filter(x => x && x.id && !seen.has(x.id) && seen.add(x.id)); // one entry per id
  BACKEND_PROFILES.forEach(id => { // v143: the backend name and birthday win on every read (from this profile's own backend copy)
    const x = l.find(y => y.id === id); if (!x) return; let n = null, bd = null;
    if (id === P && S && (!S.profile || S.profile === id)) { n = getSetting('profile', 'name'); bd = getSetting('profile', 'birthday'); } // includes unsent edits
    else { const c = jget('coach_cache_' + id, null), sp = c && c.profile === id && c.settings && c.settings.profile; if (sp) { n = sp.name; bd = sp.birthday; }
      getRQ().filter(q => q.profile === id && q.action === 'setting' && q.scope === 'profile').forEach(q => { if (q.key === 'name') n = q.value; if (q.key === 'birthday') bd = q.value; }); }
    if (n) x.name = String(n); if (bd != null && (bd === '' || ISO_D.test(bd))) x.birthday = String(bd);
  });
  return l.filter(x => x && x.id).sort((a, b) => (BACKEND_PROFILES.indexOf(a.id) + 1 || 99) - (BACKEND_PROFILES.indexOf(b.id) + 1 || 99));
}
const saveProfiles = l => jset('coach_profiles', l);
const profOf = id => profiles().find(x => x.id === id) || { id, name: titleCase(String(id || '')), birthday: '' };
const isLocalProfile = id => !BACKEND_PROFILES.includes(id);
const ISO_D = /^\d{4}-\d{2}-\d{2}$/;
function syncProfileFromBackend() { // the backend copy of the active profile's name and birthday wins
  if (!S || isLocalProfile(P) || (S.profile && S.profile !== P)) return; const n = getSetting('profile', 'name'), b = getSetting('profile', 'birthday');
  if (n == null && b == null) return; const l = profiles(), x = l.find(y => y.id === P); if (!x) return;
  let ch = false; if (n && n !== x.name) { x.name = String(n); ch = true; } if (b != null && (b === '' || ISO_D.test(b)) && b !== x.birthday) { x.birthday = String(b); ch = true; }
  if (ch) { saveProfiles(l); profSelRender(); }
}
// Today in New York. Test mode only: localStorage coach_date_override = 'YYYY-MM-DD' simulates another day for the birthday features.
function todayNY() { const o = testOn() ? LS.getItem('coach_date_override') : null; if (o && ISO_D.test(o)) return o; return new Date().toLocaleDateString('en-CA', { timeZone: NY }); }
const usDate = iso => ISO_D.test(iso || '') ? iso.slice(5, 7) + '/' + iso.slice(8, 10) + '/' + iso.slice(0, 4) : '';
const leap = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const bdayIn = (b, y) => { const m = +b.slice(5, 7), d = +b.slice(8, 10); return Date.UTC(y, m - 1, m === 2 && d === 29 && !leap(y) ? 28 : d); }; // Feb 29 birthdays fall on Feb 28 in other years
const ZOD = [['Capricorn', 120], ['Aquarius', 219], ['Pisces', 320], ['Aries', 420], ['Taurus', 521], ['Gemini', 621], ['Cancer', 722], ['Leo', 823], ['Virgo', 923], ['Libra', 1023], ['Scorpio', 1122], ['Sagittarius', 1222], ['Capricorn', 1231]];
const zodiac = b => { const md = +b.slice(5, 7) * 100 + +b.slice(8, 10); return ZOD.find(z => md <= z[1])[0]; };
function ageNote(a) {
  if (a < 13) return 'Kids: learn the movements and keep it fun. Light loads, no max lifts.';
  if (a < 18) return 'Teen years: growth plates are still open. Progressive overload with clean form, and no grinding to absolute failure on heavy barbell work.';
  if (a < 30) return 'Peak recovery years: higher volume and frequency are usually well tolerated. Build the habits now.';
  if (a < 40) return '30s: recovery slows a little. Keep sleep, protein, and planned deloads consistent.';
  if (a < 50) return '40+: longer warm-ups, joint-friendly exercise choices, and a deload about every 4-6 weeks pay off.';
  if (a < 65) return '50+: recovery takes longer. Warm up thoroughly, favor joint-friendly variations, keep protein high (about 0.9 g per lb), and keep deloads on schedule. Lifting is one of the best tools for aging well.';
  return '65+: keep strength, add balance and power work, and allow more recovery between hard sessions.';
}
function bdayFacts(b, today) {
  if (!ISO_D.test(b || '')) return null; today = today || todayNY();
  const by = +b.slice(0, 4), ty = +today.slice(0, 4), t = Date.UTC(ty, +today.slice(5, 7) - 1, +today.slice(8, 10));
  if (Date.UTC(by, +b.slice(5, 7) - 1, +b.slice(8, 10)) > t) return null;
  const thisYear = bdayIn(b, ty), had = thisYear <= t, age = ty - by - (had ? 0 : 1), isToday = thisYear === t;
  const next = isToday ? thisYear : had ? bdayIn(b, ty + 1) : thisYear, days = Math.round((next - t) / 864e5);
  return { age, isToday, nextAge: isToday ? age + 1 : age + 1, days: isToday ? 0 : days, nextDate: new Date(isToday ? bdayIn(b, ty + 1) : next).toISOString().slice(0, 10), zodiac: zodiac(b), note: ageNote(age) };
}
function factsHTML(b) {
  const f = bdayFacts(b); if (!f) return '';
  const nx = f.isToday ? '<div>Happy birthday! Next birthday ' + usDate(f.nextDate) + ', turning ' + f.nextAge + '.</div>' : '<div>Turns ' + f.nextAge + ' on ' + usDate(f.nextDate) + ', in ' + f.days + (f.days === 1 ? ' day' : ' days') + '.</div>';
  return '<div><b>Age ' + f.age + (f.isToday ? ' today' : '') + '</b></div>' + nx + '<div>Zodiac sign: ' + f.zodiac + '</div><div class="pnote">' + esc(f.note) + '</div>';
}
function profSelRender() {
  const l = profiles(), sel = $('prof'); if (!sel) return;
  if (!l.some(x => x.id === P)) { P = 'jack'; LS.setItem('coach_p', P); } // v143: unknown active profile falls back to Jack
  sel.innerHTML = l.map(x => '<option value="' + esc(x.id) + '">' + esc(x.name) + '</option>').join('') + '<option value="__edit">Edit profiles...</option>';
  sel.value = l.some(x => x.id === P) ? P : l[0].id;
}
function profListHTML() {
  return profiles().map(x => { const f = bdayFacts(x.birthday); return '<div class="prow"><button type="button" class="pi" data-pe="' + esc(x.id) + '"><b>' + esc(x.name) + '</b><span>' + (x.birthday ? 'Born ' + usDate(x.birthday) + (f ? ' · age ' + f.age : '') : 'No birthday yet') + (isLocalProfile(x.id) ? ' · this phone only' : '') + '</span></button><button type="button" class="pu' + (x.id === P ? ' on' : '') + '" data-pu="' + esc(x.id) + '">' + (x.id === P ? 'In use' : 'Use') + '</button></div>'; }).join('');
}
function profListRender() { if ($('pll')) $('pll').innerHTML = profListHTML(); if ($('splist')) $('splist').innerHTML = profListHTML(); }
function openProfiles() { profListRender(); $('plw').classList.add('open'); pushLayer('plw', () => $('plw').classList.remove('open')); }
const closeProfiles = () => { if (!$('plw').classList.contains('open')) return; $('plw').classList.remove('open'); popLayer('plw'); };
let pEdit = null;
function pedUpd() { const b = $('pedb').value; $('pedf').innerHTML = factsHTML(b); }
function openProfile(id) {
  const x = id ? profOf(id) : null; pEdit = id || null;
  $('pedh').textContent = x ? 'Edit profile' : 'Create profile'; $('pedn').value = x ? x.name : ''; $('pedb').value = x && x.birthday ? x.birthday : '';
  $('pedb').max = todayNY(); $('pedd').style.display = x && isLocalProfile(x.id) ? 'block' : 'none';
  $('pedu').style.display = x && x.id === P ? 'none' : 'block';
  $('pedhint').textContent = !x ? 'A new profile is saved on this phone. Workouts and logging for it start once Coach adds it to the backend.' : isLocalProfile(x.id) ? 'Saved on this phone only.' : 'Saved on this phone and in your Coach backend.';
  pedUpd(); $('pedw').classList.add('open'); pushLayer('ped', () => $('pedw').classList.remove('open'));
}
const closeProfile = () => { if (!$('pedw').classList.contains('open')) return; $('pedw').classList.remove('open'); popLayer('ped'); };
function switchProfile(id) { if (!id || id === P) { profSelRender(); return; } P = id; LS.setItem('coach_p', P); profSelRender(); dayKey = null; viewId = null; sig = ''; S = null; firstRender = true; load(true); }
function saveProfile(use) {
  const name = $('pedn').value.trim().replace(/\s+/g, ' '), b = $('pedb').value;
  if (!name) return toast('Add a name first.');
  if (b && (!ISO_D.test(b) || b > todayNY())) return toast('Pick a birthday in the past.');
  const l = profiles(); let x = pEdit ? l.find(y => y.id === pEdit) : null;
  if (!x) { let id = P_.norm(name).replace(/[^a-z0-9]+/g, ''); if (!id || l.some(y => y.id === id)) id = 'p' + Date.now().toString(36); x = { id, name, birthday: b }; l.push(x); }
  else { x.name = name; x.birthday = b; }
  saveProfiles(l);
  if (!isLocalProfile(x.id)) { // backend copy (test mode keeps it local, like every other setting)
    if (x.id === P) { putSetting('profile', 'name', name); putSetting('profile', 'birthday', b); }
    else if (!testOn()) { enqueue({ action: 'setting', profile: x.id, scope: 'profile', key: 'name', value: name }); enqueue({ action: 'setting', profile: x.id, scope: 'profile', key: 'birthday', value: b }); }
  }
  closeProfile(); profListRender(); profSelRender();
  if (use) { closeProfiles(); if (layerOpen('settings')) hideSettings(); switchProfile(x.id); } else if (x.id === P && S) { sig = ''; render(); }
}
function deleteProfile() {
  if (!pEdit || !isLocalProfile(pEdit)) return; const id = pEdit; saveProfiles(profiles().filter(x => x.id !== id)); closeProfile(); profListRender();
  if (P === id) switchProfile('jack'); else profSelRender();
}
$('pedb').addEventListener('input', pedUpd); $('pedb').addEventListener('change', pedUpd);
$('peds').onclick = () => saveProfile(false); $('pedu').onclick = () => saveProfile(true); $('pedd').onclick = deleteProfile; $('pedc').onclick = closeProfile; $('pedx').onclick = closeProfile;
$('pedw').addEventListener('click', e => { if (e.target.id === 'pedw') closeProfile(); });
$('plx').onclick = closeProfiles; $('pln').onclick = () => openProfile(null); $('plw').addEventListener('click', e => { if (e.target.id === 'plw') closeProfiles(); });
$('sprof').onclick = () => openProfiles();
[$('pll'), $('splist')].forEach(el => el && el.addEventListener('click', e => {
  const u = e.target.closest('[data-pu]'); if (u) { const id = u.dataset.pu; closeProfiles(); if (layerOpen('settings')) hideSettings(); switchProfile(id); return; }
  const ed = e.target.closest('[data-pe]'); if (ed) openProfile(ed.dataset.pe);
}));
// Birthday surprise: Start workout on the active profile's birthday (New York date) shows confetti and a birthday line instead of the daily quote.
// The quotes are reflective and workout-themed: the accumulation of years of consistency, practice, and endurance. Original lines by Coach.
const BDAY_PRE = [
  'You did not build this strength in a year. You built it in thousands of ordinary sessions, and today you get to add one more.',
  'Every year under the bar is a year of practice you keep. Train today like someone who has been showing up for a long time, because you have.',
  'Consistency is quiet. It looks like nothing on any single day and like everything across the years.',
  'The years did not take your strength. You trained it into them, one session at a time.',
  '{age} years in, the work is still the same: warm up, lift with care, and come back next time.'
];
const BDAY_POST = [
  'Another year, and the work is done. Endurance is just patience that kept lifting.',
  '{age} years, and you still finished the session. That is what years of practice buy you.',
  'The bar does not know your age. It only knows you kept coming back.',
  'One birthday workout is a small thing. Years of them are the whole story.',
  'You did not get here by accident. You got here by years of showing up. Well earned.'
];
function bdayToday() { const x = profOf(P), f = x && bdayFacts(x.birthday); return f && f.isToday ? { name: x.name, age: f.age } : null; }
const bdayLine = (list, k) => { const i = ((k.age * 7) + (list === BDAY_POST ? 3 : 0)) % list.length; return { q: list[i].replace('{age}', String(k.age)), a: 'Coach, for your ' + ordinal(k.age) + ' birthday' }; };
const ordinal = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const qtHTML = qt => '<figure class="qt"><blockquote>' + esc(qt.q) + '</blockquote>' + (qt.a ? '<figcaption>' + esc(qt.a) + '</figcaption>' : '') + '</figure>';
let confettiStop = null;
function confetti(cv, ms) {
  const c = cv || $('bdayc'); if (!c || !c.getContext) return; if (confettiStop) confettiStop(); c.hidden = false; const LIFE = ms || 5200;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { c.style.display = 'none'; return; } // reduced motion: no animation, the card alone
  c.style.display = ''; const dpr = Math.min(2, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight; c.width = W * dpr; c.height = H * dpr; const g = c.getContext('2d'); g.scale(dpr, dpr);
  const cols = ['#2ecc71', '#4da3ff', '#ffd27a', '#ff6b81', '#c39bff', '#ffffff'], N = 140, ps = [];
  for (let i = 0; i < N; i++) ps.push({ x: Math.random() * W, y: -20 - Math.random() * H * 0.6, vx: (Math.random() - 0.5) * 2.2, vy: 2 + Math.random() * 3.2, s: 5 + Math.random() * 6, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.3, c: cols[i % cols.length] });
  let raf = 0; const t0 = performance.now();
  const step = t => { g.clearRect(0, 0, W, H); const fade = Math.max(0, Math.min(1, (LIFE - (t - t0)) / 800));
    ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.r += p.vr; p.vy += 0.02; if (t - t0 < LIFE - 2000 && p.y > H + 20) { p.y = -20; p.x = Math.random() * W; p.vy = 2 + Math.random() * 3; } g.save(); g.globalAlpha = fade; g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); g.restore(); });
    if (fade > 0) raf = requestAnimationFrame(step); else g.clearRect(0, 0, W, H); };
  raf = requestAnimationFrame(step); confettiStop = () => { cancelAnimationFrame(raf); g.clearRect(0, 0, W, H); confettiStop = null; };
}
let bdayAfter = null;
function bdayShow(k, after) {
  bdayAfter = after || null; $('bdayh').textContent = 'Happy birthday, ' + k.name + '!'; $('bdays').textContent = ordinal(k.age) + ' birthday. Your workout timer is running.';
  $('bdayq').innerHTML = qtHTML(bdayLine(BDAY_PRE, k)); tipGuard = Date.now(); $('bdayw').classList.add('open'); pushLayer('bday', () => { $('bdayw').classList.remove('open'); if (confettiStop) confettiStop(); });
  confetti(); setTimeout(() => { try { $('bdayok').focus({ preventScroll: true }); } catch (e) {} }, 50);
}
const bdayClose = () => { if (!$('bdayw').classList.contains('open')) return; $('bdayw').classList.remove('open'); if (confettiStop) confettiStop(); popLayer('bday'); const f = bdayAfter; bdayAfter = null; if (f) setTimeout(f, 250); };
$('bdayok').onclick = bdayClose; $('bdayw').addEventListener('click', e => { if (e.target.id === 'bdayw' && Date.now() - tipGuard > 800) bdayClose(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('bdayw').classList.contains('open')) bdayClose(); });
if (testOn()) window.__coachB = { bdayFacts, todayNY, profiles, bdayToday, openProfile, openProfiles, endQuoteShow: () => endQuoteShow(), quoteEnd: () => quoteEnd() };
profSelRender();


// ---------- Settings ----------
function hideSettings(fromPop) { if (S) { $('settings').style.display = 'none'; $('app').style.display = 'block'; tick(); } if (!fromPop) popLayer('settings'); }
function showSettings(msg) {
  if (S) pushLayer('settings', () => hideSettings(true));
  $('app').style.display = 'none'; $('settings').style.display = 'block'; $('timer').style.display = 'none';
  $('su').value = U; $('sk').value = K; $('stest').checked = testOn(); $('smsg').textContent = msg || ''; $('sclose').hidden = !S; profListRender();
  $('stripbox').style.display = S ? 'block' : 'none'; if (S) gymsRender(); $('sphasebox').style.display = S ? 'block' : 'none'; if (S) phaseRender();
  $('sbw').value = S ? (bodyweight() || '') : ''; $('sbws').textContent = S ? bwSrcText() + '. A newer MyFitnessPal weigh-in replaces an edit only if it is dated after the edit.' : '';
}
$('gear').onclick = () => showSettings();
function phaseRender() { const c = phase(); $('sphase').querySelectorAll('[data-ph]').forEach(b => { b.classList.toggle('on', b.dataset.ph === c); b.setAttribute('aria-pressed', b.dataset.ph === c ? 'true' : 'false'); }); }
$('sphase').onclick = e => { const b = e.target.closest('[data-ph]'); if (!b || !S || b.dataset.ph === phase()) return; putSetting('profile', 'phase', b.dataset.ph); phaseRender(); flush(); };
$('stest').onchange = async e => {
  if (e.target.checked) { LS.setItem('coach_test', '1'); }
  else {
    if (!(await askBox({ title: 'Turn off test mode?', body: 'All test sets are discarded.', ok: 'Turn off', danger: true }))) { e.target.checked = true; return; }
    LS.removeItem('coach_test'); LS.removeItem('coach_testq'); LS.removeItem('coach_settings_test_' + P); LS.removeItem('coach_wstart_test_' + P); LS.removeItem(TKEY()); setRQ(getRQ().filter(x => !x.test));
  }
  sig = ''; if (S) { hideSettings(); applyState(S, true); }
};
$('ssave').onclick = async () => {
  U = $('su').value.trim(); K = $('sk').value.trim();
  if (!/^https:\/\//.test(U) && !/^http:\/\/(localhost|127\.0\.0\.1)/.test(U)) { $('smsg').textContent = 'The URL should start with https://'; return; }
  LS.setItem('coach_u', U); LS.setItem('coach_k', K); $('smsg').textContent = 'Testing...';
  const bw = parseFloat($('sbw').value);
  try {
    const p = P, st = await apiGet(p); if (!st.ok) { $('smsg').textContent = 'Backend said: ' + st.error; return; } if (p !== P) return;
    jset('coach_cache_' + P, st); sig = ''; S = null; firstRender = true; popLayer('settings'); applyState(st, true);
    if (bw > 0 && bw !== bodyweight()) { putSetting('profile', 'bodyweight', String(bw)); putSetting('profile', 'bodyweight_src', 'manual'); putSetting('profile', 'bodyweight_date', S.today || new Date().toISOString().slice(0, 10)); }
    sig = ''; applyState(S, false); flush();
  }
  catch (e) { $('smsg').textContent = 'Could not reach it: ' + e.message; }
};
$('sclose').onclick = () => hideSettings();
// Gyms list (Settings): tap a gym to edit its name and icon or delete it; Create adds one.
let gEdit = null, gIcon = '';
function gymsRender() {
  const gl = gymList(), pk = gymPick();
  $('glist').innerHTML = gl.map(g => '<button type="button" class="gitem" data-gid="' + esc(g.id) + '"><span class="gic">' + esc(g.icon || '🏋️') + '</span><span class="gnm">' + esc(g.name) + '</span>' + (g.id === 'home' ? '<span class="gtag">Home</span>' : '') + (g.id === pk ? '<span class="gtag on">Today</span>' : '') + '<span class="ed">edit</span></button>').join('') || '<div class="sub">No gyms yet.</div>';
}
$('glist').onclick = e => { const b = e.target.closest('[data-gid]'); if (b) openGym(b.dataset.gid); };
$('gnew').onclick = () => openGym(null);
function openGym(id) {
  const g = id ? gymById(id) : null; gEdit = id; gIcon = g ? (g.icon || GYM_ICONS[0]) : GYM_ICONS[0];
  $('gedh').textContent = g ? 'Edit gym' : 'Create gym'; $('gedn').value = g ? g.name : '';
  $('gedi').innerHTML = GYM_ICONS.map(ic => '<button type="button" data-ic="' + ic + '" class="' + (ic === gIcon ? 'on' : '') + '">' + ic + '</button>').join('');
  $('gedd').style.display = g && id !== 'home' ? 'block' : 'none';
  $('gedhint').textContent = id === 'home' ? 'This is your home gym. It can be renamed but not deleted.' : g ? 'Deleting a gym only removes it from this list. Sets logged there are kept.' : '';
  $('gedw').classList.add('open'); pushLayer('ged', () => $('gedw').classList.remove('open'));
}
// v110: Modify gym from the workout menu. v129 (Jack, Nov 2): tapping a gym always switches the viewed workout, even with logged sets (their gym tags are rewritten).
let gPickFor = null;
function openGymPick() {
  const locked = false, cur = viewGymName(), pk = viewGymId();
  $('gpkt').textContent = 'Current gym: ' + cur + '. Pick the gym for ' + wLabel(viewId) + '.';
  // v112: every row has an edit link that opens the same Settings gym editor (openGym); switching stays locked once sets are logged
  $('gpkl').innerHTML = gymList().map(g => '<div class="gitem"' + (locked ? '' : ' data-pg="' + esc(g.id) + '"') + '><span class="gic">' + esc(g.icon || '🏋️') + '</span><span class="gnm">' + esc(g.name) + '</span>' + (g.id === pk ? '<span class="gtag on">Current</span>' : '') + '<span class="ed" data-pe="' + esc(g.id) + '" role="button">edit</span></div>').join('');
  $('gpkn').style.display = locked ? 'none' : '';
  $('gpkw').classList.add('open'); pushLayer('gpk', () => $('gpkw').classList.remove('open'));
}
function viewGymId() { const r = S && viewRows(true, true).find(x => widOf(x) === viewId); return r ? r.gym_id : gymPick(); }
const gpkClose = () => { $('gpkw').classList.remove('open'); popLayer('gpk'); };
function setWorkoutGym(id) {
  if (!gymById(id)) return;
  putSetting('profile', 'gym_day:' + (viewId || todayWid()), id); putSetting('profile', 'gym_last', id);
  if (workoutRows().length) retagDay(id);
  sig = ''; applyState(S, false); // v129: no toast, the header shows the new gym
}
$('gpkx').onclick = gpkClose;
let gBackPick = false; // v112: reopen the Modify gym picker after the shared editor closes
$('gpkl').onclick = e => {
  const ed = e.target.closest('[data-pe]'); if (ed) { gpkClose(); gBackPick = true; openGym(ed.dataset.pe); return; }
  const b = e.target.closest('[data-pg]'); if (!b) return; gpkClose();
  if (b.dataset.pg === viewGymId()) return; // same gym: close silently, no toast
  setWorkoutGym(b.dataset.pg);
};
$('gpkn').onclick = () => { gpkClose(); gPickFor = viewId; gBackPick = false; openGym(null); };
function gedBack() { if (gBackPick) { gBackPick = false; if (S) openGymPick(); } }
const gedClose = () => { $('gedw').classList.remove('open'); popLayer('ged'); setTimeout(gedBack, 0); };
$('gedi').onclick = e => { const b = e.target.closest('[data-ic]'); if (!b) return; gIcon = b.dataset.ic; $('gedi').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); };
$('gedx').onclick = () => { gPickFor = null; gedClose(); }; $('gedc').onclick = () => { gPickFor = null; gedClose(); };
$('geds').onclick = () => {
  const n = $('gedn').value.trim().replace(/[\[\]|]/g, '').slice(0, 40); if (!n) { $('gedn').focus(); return; }
  const gl = gymList(), nid = gl.some(g => g.id === 'home') ? 'g' + Date.now().toString(36) : 'home'; if (gEdit) { const g = gl.find(x => x.id === gEdit); if (g) { g.name = n; g.icon = gIcon; } } else gl.push({ id: nid, name: n, icon: gIcon });
  saveGyms(gl); gedClose(); gymsRender(); sig = ''; if (!gEdit && gPickFor && gPickFor === viewId) setWorkoutGym(nid); gPickFor = null;
};
$('gedd').onclick = () => { const g = gymById(gEdit); if (!g) return; $('gdelh').textContent = 'Delete ' + g.name + '?'; $('gdelw').classList.add('open'); pushLayer('gdel', () => $('gdelw').classList.remove('open')); };
const gdelClose = () => { $('gdelw').classList.remove('open'); popLayer('gdel'); };
$('gdeln').onclick = gdelClose; $('gdelx').onclick = gdelClose;
$('gdely').onclick = () => { const g = gymById(gEdit); gdelClose(); if (!g || g.id === 'home') return; const nm = gymNames(); nm[g.id] = g.name; putJSON('profile', 'gym_names', nm, { what: 'gym names' }); saveGyms(gymList().filter(x => x.id !== g.id)); if (getSetting('profile', 'gym_last') === g.id) putSetting('profile', 'gym_last', 'home'); gedClose(); gymsRender(); sig = ''; };

// ---------- Rest timer ----------
// Target depends on what comes next: same muscle = the longer of the two exercises' set rests,
// different muscle = 90 s. Never under 60 s (time to walk to and set up the next machine).
// v146: nextTarget used to call cardsFor() twice and compare objects with indexOf, so the
// switch-rest branch never ran (Jack still got 2 min after a cable row before laterals).
const SWITCH_REST = 90;
const MIN_REST = 60;
const WARMUP_REST = 45; // v186 (Jack, Dec 22, 2026): rest between warm-up sets
const TKEY = () => 'coach_timer_' + P;
const getT = () => jget(TKEY(), null);
function setT(t) { if (t) jset(TKEY(), t); else LS.removeItem(TKEY()); tick(); markActive(); restNotify(t); }
// Rest notification: 'Rest ends at h:mm' when a rest starts (or its target changes); best-effort 'Rest is over' at the end.
let notifKey = '', notifTimer = null;
const swPost = m => { try { const c = navigator.serviceWorker && navigator.serviceWorker.controller; if (c) c.postMessage(m); } catch (e) {} };
// v86: ask for notification permission on a real tap (Start workout), which Android Chrome needs to show the prompt.
function askNotifyOnTap() { try { if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission().catch(() => {}); } catch (e) {} }
function restNotify(t) {
  try {
    if (!t || t.hidden || t.firstSide) { swPost({ type: 'restCancel' }); notifKey = ''; }
    if (!t || t.hidden || t.firstSide || !('Notification' in window) || !navigator.serviceWorker) return;
    const end = t.start + (t.target || 0) * 1000, key = t.start + '|' + t.target;
    if (key === notifKey || end <= Date.now()) return; notifKey = key;
    const go = () => {
      if (Notification.permission !== 'granted') return;
      const at = new Date(end).toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' });
      navigator.serviceWorker.ready.then(reg => {
        reg.showNotification(dispName(t.exercise) || 'Rest', { tag: 'coach-rest', body: 'Rest ends ' + at + (t.next ? ' · ' + t.next : ''), silent: true, renotify: false, icon: 'icon-192.png' }).catch(() => {});
        clearTimeout(notifTimer);
        const over = { tag: 'coach-rest', body: 'Rest is over. ' + (t.next || ''), renotify: true, vibrate: [200, 100, 200], icon: 'icon-192.png' };
        const warn = { tag: 'coach-rest', body: '10 seconds left. ' + (t.next || ''), renotify: true, vibrate: [300, 150, 300, 150, 300], icon: 'icon-192.png', requireInteraction: false };
        // v86: the service worker holds both alerts (10 s warning with vibration, then rest over), so they still fire when the page is in the background or the screen is off. Page timer only as a fallback.
        if (navigator.serviceWorker.controller) { swPost({ type: 'rest', key, warnAt: end - 10000, endAt: end, warnTitle: 'Rest: 10 seconds', warn, overTitle: 'Rest is over', over }); return; }
        notifTimer = setTimeout(() => { const c = getT(); if (c && c.start === t.start && !c.hidden) reg.showNotification('Rest is over', over).catch(() => {}); }, end - Date.now());
      }).catch(() => {});
    };
    if (Notification.permission === 'default') Notification.requestPermission().then(go, () => {}); else go();
  } catch (e) {}
}
// v155 (Jack, Nov 30, 2026): a week note or program 'Warm-ups: rest 60 to 90 seconds ...' sets the rest
// between planned warm-up sets. The usual rest target still applies before the top set and between working sets.
function warmupRestOf(ex) {
  let t = null;
  try { weekNotesFor(ex).forEach(n => { if (n.warmup_rest_target_sec) t = n.warmup_rest_target_sec; }); } catch (e) {}
  if (t == null && ex && ex.note && ex.note.warmup_rest_target_sec) t = ex.note.warmup_rest_target_sec;
  return t == null ? WARMUP_REST : t; // v186 (Jack, Dec 22, 2026): 45 s between warm-ups by default
}
function nextTarget(name) {
  const list = cardsFor(), n = P_.norm(name);
  const ex = list.find(x => keysOf(x).has(n)) || exFor(name); if (!ex) return { target: 120, next: '' };
  const normal = ex.note.rest_target_sec || DEFAULT_WORK_REST;
  const wu = warmupRestOf(ex), last = recentLast();
  if (wu && last && isWarm(last) && !wbOf(last) && keysOf(ex).has(P_.norm(last.exercise))) {
    // v190: short rest only while another warm-up is still to come; once the next set is a working set, use the working-set rest.
    // A warm-up logged by hand after the planned ones, or Set 1 logged as a warm-up on a lift with no planned warm-ups, is followed by a working set.
    let left = 0; try { const sk = warmSkipped(ex); left = warmSlots(ex).left.filter(k => !sk.has(k)).length; } catch (e) { left = 0; }
    if (left > 0) return { target: Math.max(30, wu), next: 'next: ' + ex.canonical + ' warm-up' };
    const i0 = list.findIndex(x => sameEx(x.canonical, ex.canonical)), d0 = i0 >= 0 ? rowsFor(ex, true).length : 0;
    if (i0 >= 0 && d0 < plannedCount(ex)) return { target: workingRestOf(ex), next: 'next: ' + ex.canonical + ' set ' + (d0 + 1) };
  }
  const idx = list.findIndex(x => sameEx(x.canonical, ex.canonical));
  const done = idx >= 0 ? rowsFor(ex, true).length : 0;
  if (idx < 0 || done < plannedCount(ex)) return { target: workingRestOf(ex), next: idx < 0 ? '' : 'next: ' + ex.canonical + ' set ' + (done + 1) };
  const nx = nextUp(ex);
  if (!nx) return { target: normal, next: 'last exercise done', last: true }; // v86: no rest timer after the final set; Finish workout is offered instead
  if (nx.rest_muscle && nx.rest_muscle === ex.rest_muscle) {
    const t = Math.max(normal, nx.note.rest_target_sec || normal);
    return { target: Math.max(MIN_REST, t), next: 'next: ' + nx.canonical + ' (same muscle)' };
  }
  return { target: Math.max(MIN_REST, SWITCH_REST), next: 'next: ' + nx.canonical + ' (new muscle)' };
}
function refreshRestFromLast() { // v146: if Jack skips the remaining sets, retarget rest for the next exercise
  const t = getT(); if (!t || t.hidden || t.firstSide) return;
  const last = recentLast(); if (!last) return;
  const nt = nextTarget(last.exercise);
  if (t.target !== nt.target || t.next !== nt.next || !!t.hidden !== !!nt.last) {
    t.target = nt.target; t.next = nt.next; t.hidden = !!nt.last; t.exercise = last.exercise; setT(t);
  }
}
const TIMER_MAX = 3600 * 1000; // older than 60 min: no rest timer
function recentLast() {
  const rs = viewRows(true).filter(r => r.logged_at && Date.now() - tsOf(r) < TIMER_MAX);
  return rs.length ? rs[rs.length - 1] : null;
}
function syncTimer() {
  const last = recentLast();
  if (!last) { const t = getT(); if (t && !t.firstSide && Date.now() - t.start > TIMER_MAX) setT(null); return; }
  const ts = tsOf(last), t = getT();
  if (!t || (ts > t.start + 5000 && !t.firstSide && !formEx)) { const nt = nextTarget(last.exercise); setT({ start: ts, exercise: last.exercise, target: nt.target, next: nt.next, hidden: !!finishedToday() || !!nt.last, warmV: 190 }); }
  else if (t.warmV !== 190 && !t.hidden && !t.firstSide && !formEx && isWarm(last) && !wbOf(last) && !finishedToday()) {
    // v190: a warm-up rest saved by an older version keeps its start time and gets the new target.
    const nt = nextTarget(last.exercise); t.target = nt.target; t.next = nt.next; t.hidden = !!nt.last; t.warmV = 190; setT(t);
  }
}
// Soft beeps in the last 10 s of green. Web Audio oscillators mix with music on Android instead of pausing it.
let actx = null, lastBeep = -1;
function audio() {
  if (!actx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; try { actx = new AC(); } catch (e) { return null; } }
  if (actx.state === 'suspended') actx.resume().catch(() => {});
  return actx;
}
function beep(final) {
  if (LS.getItem('coach_mute') === '1') return;
  const a = audio(); if (!a || a.state !== 'running') return;
  const o = a.createOscillator(), g = a.createGain(), now = a.currentTime;
  o.type = 'sine'; o.frequency.value = final ? 1175 : 880;
  g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(final ? 0.09 : 0.05, now + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, now + (final ? 0.25 : 0.09));
  o.connect(g).connect(a.destination); o.start(now); o.stop(now + 0.3);
}
function muteLbl() { const off = LS.getItem('coach_mute') === '1', b = $('tmute'), l = off ? 'Sound is off' : 'Sound is on'; b.classList.toggle('off', off); b.setAttribute('aria-label', l); b.title = l; }
$('tmute').onclick = () => { LS.setItem('coach_mute', LS.getItem('coach_mute') === '1' ? '0' : '1'); muteLbl(); audio(); };
muteLbl();
let thPx = -1;
function timerBar(on) { // reserve space so the fixed top timer never covers the header or the log popup
  const h = on ? $('timer').offsetHeight : 0;
  if (h !== thPx) { thPx = h; document.documentElement.style.setProperty('--th', h + 'px'); document.body.classList.toggle('timer-on', !!h); }
}
// v122: rest target in m:ss, e.g. '2:00', '1:30', '0:45'.
function tgtTxt(s) { s = Math.round(+s || 0); return s ? fmt(s) : '-'; }
// v116: 'next: X set 3' -> 'Next: X, set 3'; '(new muscle)' kept short.
function nextLine(n) { n = String(n || ''); if (!n) return ''; return n.replace(/^next: /, 'Next: ').replace(/ set (\d+)$/, ', set $1').replace(/^last exercise done$/, 'Last exercise done'); }
// v117: one always-pinned top bar. No timer: workout name and week, plus workout menu and settings. Timer: the same bar shows the rest timer.
function placeBtns() { const d = $('tslot'); if ($('wmenu').parentNode !== d) { d.appendChild($('cal')); d.appendChild($('wmenu')); d.appendChild($('gear')); } }
function idleBar() {
  const s = $('sub').textContent || '', m = s.match(/^(Week \d+)\s*-\s*(.*)$/), rest = m ? m[2] : s;
  $('tname').textContent = rest.replace(/\s*\(about[^)]*\)\s*$/, '').replace(/\s+at\s+.*$/, '') || 'Coach';
  $('twk').textContent = m ? m[1] + (/\sat\s(.+?)(\s*\(|$)/.test(rest) ? ' at ' + rest.match(/\sat\s(.+?)(\s*\(|$)/)[1] : '') : '';
}
function tick() {
  const t = getT(), el = $('timer');
  if ($('app').style.display === 'none') { el.style.display = 'none'; timerBar(false); return; }
  el.style.display = 'block'; placeBtns();
  const sec = t ? (Date.now() - t.start) / 1000 : 0;
  if (t && sec * 1000 > TIMER_MAX) LS.removeItem(TKEY());
  if (!t || t.hidden || sec * 1000 > TIMER_MAX) { idleBar(); el.className = 'idle'; timerBar(true); return; }
  timerBar(true); $('tt').textContent = fmt(sec); $('ttg').textContent = tgtTxt(t.target);
  { const nl = t.firstSide ? 'Since first side of ' + dispName(t.exercise) : nextLine(t.next), m = /^Next: (.*)$/.exec(nl); const k = m ? '<b>Next:</b> ' + esc(m[1]) : esc(nl); if ($('tex').innerHTML !== k) $('tex').innerHTML = k; }
  const left = t.target - sec, whole = Math.floor(sec), fl = left > 0 && left <= 10 ? ' flash' : '';
  el.className = (sec <= t.target ? 'under' : 'over') + fl;
  const fs = $('ftimer'); if (fs) { fs.textContent = 'Rest ' + fmt(sec) + ' / ' + fmt(t.target); fs.className = (sec <= t.target ? 'under' : 'over') + fl; }
  if (left > 0 && left <= 10 && whole !== lastBeep && document.visibilityState === 'visible') { lastBeep = whole; beep(left <= 1); if (navigator.vibrate) { try { navigator.vibrate(left <= 1 ? 400 : 80); } catch (e) {} } }
}
setInterval(tick, 250);
setInterval(warmCapTick, 5000); // v187: refresh the warm-up time cue
function markActive() { const t = getT(); cardsFor().forEach((ex, i) => { const c = $('c' + i); if (c) c.classList.toggle('active', !!t && !t.hidden && sameEx(ex.canonical, t.exercise)); }); }
$('tclear').onclick = () => { const t = getT(); if (t) { t.hidden = true; setT(t); } };
if ($('tundo')) $('tundo').onclick = () => { // v131: the top-bar undo button is gone (Jack, Nov 3); delete a set from its editor
  const today = viewRows().filter(r => r.date === S.today);
  if (!today.length) return toast('Nothing logged today');
  deleteSet(today[today.length - 1].set_id, true);
};
// v148 (Jack, Nov 16): the X on a logged row (warm-up or working) asks first; Yes removes the set from the log and the sheet (the same undo path as delete-last-set), No or a tap outside cancels.
// v157 (Jack, Dec 1, 2026): tap-and-hold (about 500 ms, touch or mouse) on a logged set opens a small menu for that one set. Its only option is Delete set (plus Cancel),
// which goes through the same Are you sure confirm and delete as the set's X. Moving more than 10 px (a scroll) or lifting early cancels it, so scrolling and the normal tap to edit still work.
const LP_MS = 500;
let lpFired = 0;
// The click that ends a long-press is swallowed: on touch it would land on the new pop-up and close it, or open the set editor.
document.addEventListener('click', e => { if (lpFired && Date.now() - lpFired < 900) { lpFired = 0; e.stopPropagation(); e.preventDefault(); } }, true);
function lpBind(main) {
  let t = null, st = null;
  const clear = () => { clearTimeout(t); t = null; st = null; };
  const fire = () => { const s0 = st; clear(); if (!s0) return; lpFired = Date.now(); try { if (navigator.vibrate) navigator.vibrate(30); } catch (er) {} setMenu(s0.sid); };
  main.onpointerdown = e => {
    clear(); if (e.button > 0) return;
    const li = e.target.closest('li[data-sid]'); if (!li || li.closest('#wblock') || e.target.closest('button, a, input, select, textarea')) return;
    st = { x: e.clientX, y: e.clientY, sid: li.dataset.sid };
    t = setTimeout(fire, LP_MS);
  };
  main.onpointermove = e => { if (st && Math.hypot(e.clientX - st.x, e.clientY - st.y) > 10) clear(); };
  main.onpointerup = main.onpointercancel = clear;
  main.oncontextmenu = e => { const li = e.target.closest('li[data-sid]'); if (!li || li.closest('#wblock')) return; e.preventDefault(); if (st) fire(); }; // Android sends contextmenu on a long-press: open the menu right away instead of the browser's
}
async function setMenu(sid) {
  const r = viewRows(true).find(x => x.set_id === sid); if (!r) return;
  if (await askBox({ title: 'Set options', body: dispName(r.exercise) + ': ' + setTxt(r), ok: 'Delete set', cancel: 'Cancel', danger: true, outside: true })) askDelete(sid);
}
async function askDelete(sid) {
  const r = viewRows(true).find(x => x.set_id === sid); if (!r) return;
  if (await askBox({ title: 'Are you sure you want to delete this set?', body: dispName(r.exercise) + ': ' + setTxt(r), ok: 'Yes', cancel: 'No', danger: true, outside: true })) deleteSet(sid, false);
}
async function deleteSet(sid, ask) {
  const r = viewRows(true).find(x => x.set_id === sid); if (!r) return;
  if (ask && !(await askBox({ title: 'Remove this set?', body: dispName(r.exercise) + ' ' + setTxt(r), ok: 'Remove', danger: true }))) return;
  const q = getQ(), pi = q.findIndex(x => x.action === 'log' && x.set.set_id === sid);
  if (pi >= 0) { q.splice(pi, 1); setQ(q.filter(x => !(x.action === 'edit' && x.set_id === sid))); }
  else { setQ(q.filter(x => !(x.action === 'edit' && x.set_id === sid))); enqueue({ action: 'undo', set_id: sid }); }
  const t = getT();
  if (t && !t.firstSide) {
    const l = recentLast();
    if (l) { const nt = nextTarget(l.exercise); setT({ start: tsOf(l), exercise: l.exercise, target: nt.target, next: nt.next, hidden: !!nt.last }); } else setT(null);
  }
  update();
}

// ---------- Set done / log form ----------
const ffSel = $('ff');
const FT_OPTS = FT.filter(v => v !== 'drop set');
const ftOptions = (extra, noMyo) => { ffSel.innerHTML = FT_OPTS.filter(v => !(noMyo && v === 'myo-reps')).concat(extra ? [extra] : []).map(v => '<option value="' + esc(v) + '">' + esc(FT_LABEL[v] || v) + '</option>').join(''); };
ffSel.innerHTML = FT.map(v => '<option value="' + esc(v) + '">' + esc(FT_LABEL[v]) + '</option>').join('');
let editId = null, doneTs = 0, drops = 0, prevRest = null;
// Mini-sets after the opener (myo-reps / myo-rep match): stored as a '[mini N]' token at the end of notes (no new column, works with Code.gs v4).
const MINI_RE = /\s*\[mini (\d+)\]\s*$/i;
const miniOf = r => { const m = MINI_RE.exec((r && r.notes) || ''); return m ? +m[1] : 0; };
const noteTxt = r => wbStrip(String((r && r.notes) || '').replace(MINI_RE, ''));
let minis = 0, formSetIdx = 0;
function setMini(n, keep) { minis = Math.max(0, Math.min(9, n | 0)); $('fmv').textContent = String(minis); if (minis && !keep && drops) setDrops(0, true); exclUI(); }
// Last set: myo-reps (mini-sets) or a drop set, never both. Picking one clears the other.
function exclUI() { const both = $('fmini').style.display !== 'none' && $('fdwrap').style.display !== 'none'; $('fxhint').style.display = both ? 'block' : 'none'; $('fdwrap').classList.toggle('dim', both && minis > 0); $('fmini').classList.toggle('dim', both && drops > 0); $('fxhint').textContent = !both ? '' : minis > 0 ? 'Myo-reps on. Tap + on drop sets to switch to a drop set.' : drops > 0 ? 'Drop set on. Tap + on mini-sets to switch to myo-reps.' : 'Pick one: drop sets or myo-rep mini-sets.'; }
function setKeys(ex, i, n) { const tq = ex ? techFor(ex) : null; return tq ? tqShow(tq, i, n) : []; }
function formLast() { const ex = formEx; if (!ex) return false; const n = Math.max(plannedCount(ex), rowsFor(ex, true).length + (editId ? 0 : 1)); return formSetIdx >= n - 1; }
function miniUI() { const ex = formEx, work = !!ex && !isStretch(ex) && warmNext == null && ffSel.value !== 'warm-up'; /* v139 (Jack, Nov 10): every working set shows both counters and the Pick one hint, whatever was scheduled, so he can switch technique mid-set */ const on = work || (!!ex && minis > 0); $('fmini').style.display = on ? '' : 'none'; const dOn = work || (!!ex && drops > 0); $('fdwrap').style.display = dOn ? '' : 'none'; if (!dOn && drops) setDrops(0, true); exclUI(); mrmUI(); }
// v80: myo-rep match offers. Programmed exercise: 'Make this a myo-rep match' on set 1 only while nothing is logged for it today.
// Added (non-programmed) exercise: 'Set as myo-rep match' on set 1, then how many matching sets followed; they are filled in on save.
let mrmAdd = false, mrmN = 2;
$('fmrmb').onclick = () => { const ex = formEx; if (!ex) return; const sl = ex.base ? ex.base.canonical : ex.canonical; putSetting(sl, 'method:' + viewId, 'match'); sig = ''; miniUI(); };
$('fmrmc').onchange = e => { mrmAdd = e.target.checked; mrmUI(); };
$('fmrmm').onclick = () => { mrmN = Math.max(1, mrmN - 1); mrmUI(); }; $('fmrmp').onclick = () => { mrmN = Math.min(6, mrmN + 1); mrmUI(); };
function mrmUI() {
  const ex = formEx, w = $('fmrmw'); if (!w) return;
  const can = !!ex && !editId && !isStretch(ex) && warmNext == null && ffSel.value !== 'warm-up' && formSetIdx === 0 && !rowsFor(ex, true).length && methodOf(ex) !== 'match' && canLog() && !dlNow();
  w.style.display = can ? '' : 'none'; if (!can) { mrmAdd = false; return; }
  $('fmrmb').style.display = ex.added ? 'none' : ''; $('fmrma').style.display = ex.added ? '' : 'none';
  $('fmrmc').checked = mrmAdd; $('fmrmn').style.display = mrmAdd ? '' : 'none'; $('fmrmv').textContent = String(mrmN);
}
function setDrops(n, keep) { n = Math.max(0, Math.min(9, n | 0)); drops = n; $('fdv').textContent = String(n); if (n && !keep && minis) setMini(0, true); if (n && ffSel.value === 'myo-reps' && !keep) ffSel.value = FT_OPTS.includes('true') ? 'true' : ffSel.value; exclUI(); }
$('fdm').onclick = () => setDrops(drops - 1); $('fdp').onclick = () => setDrops(drops + 1);
$('fmm').onclick = () => setMini(minis - 1); $('fmp').onclick = () => setMini(minis + 1);
ffSel.addEventListener('change', miniUI);
// v149: choosing Warm-up on any set form (no planned slot) puts the planned warm-up reps in the reps box, unless Jack already typed his own.
ffSel.addEventListener('change', () => {
  const ex = formEx; if (ffSel.value !== 'warm-up' || !ex || editId || warmNow || isStretch(ex)) return;
  const n = String(warmRepPlan(ex, warmRowsToday(ex).length)), g = formSug || {};
  if (ex.single) { const a = String(g.repsL || g.reps || ''); if (!$('frl').value || $('frl').value === a) $('frl').value = n; const b = String(g.repsR || g.reps || ''); if (!$('frr').value || $('frr').value === b) $('frr').value = n; }
  else if (!$('fr').value || $('fr').value === String(g.reps == null ? '' : g.reps)) $('fr').value = n;
});
let rowPrefill = null, warmNext = null;
// Tap a suggested weight/reps value: same as the LOG check, then focus that field (synchronously, so the phone keyboard opens).
function tapValue(name, idx, f) {
  try {
    const list = cardsFor(), i = list.findIndex(x => x.canonical === name); if (i < 0) return;
    const ex = list[i], st = isStretch(ex); let t;
    logRow(name, idx);
    if (!$('sheet').classList.contains('open')) return;
    const id = f === 'w' ? (st ? (ex.single ? 'fangl' : 'fang') : 'fl') : f === 'R' ? 'frr' : f === 'L' ? 'frl' : 'fr';
    const el = $(id); if (el) { el.focus({ preventScroll: true }); try { el.select(); } catch (e) {} }
  } catch (e) { console.warn('tapValue', e); }
}
function logRow(name, idx, li) {
  const list = cardsFor(), i = list.findIndex(x => x.canonical === name); if (i < 0) return;
  rowPrefill = null;
  setDone(i);
}
function setDone(i) {
  if (!logOK()) return msgPop('Skip the previous workout first.');
  audio(); // unlock audio on a user tap (needed on iPhone and Chrome)
  const ex = cardsFor()[i], now = Date.now(), t = getT();
  if (editOn()) { restSnap = null; prevRest = null; openForm(i, editTs()); return; } // v178: edit mode never touches the rest timer or the workout time
  const same = t && sameEx(t.exercise, ex.canonical);
  restSnap = t && !t.hidden && !t.firstSide ? Object.assign({}, t) : null; // kept so Cancel can put the running rest back untouched
  if (isStretch(ex)) { prevRest = t && !t.hidden ? (now - t.start) / 1000 : null; if (t && !t.hidden) { t.hidden = true; setT(t); } openForm(i, now); return; }
  // Single-arm lifts log like any set: one tap opens the form with both sides' reps (no half-step or between-sides timer).
  let ts = now;
  if (same && t.firstSide) { ts = t.start; prevRest = t.prevRest; } // a side timer left over from v75 or older
  else {
    prevRest = t && !t.hidden ? (now - t.start) / 1000 : null;
    if (t && !t.hidden) { t.hidden = true; t.firstSide = false; setT(t); } // a new set's log window ends the running rest; the next rest starts when this set is saved
  }
  openForm(i, ts);
}
function bwLine() {
  if (!formEx || !formEx.bodyweight) return;
  const bw = bodyweight(), add = parseFloat($('fl').value) || 0;
  $('fbw').textContent = bw ? 'Total load: ' + bw + ' body weight + ' + add + ' added = ' + (bw + add) + ' lb' : 'Set your body weight in settings (gear) to get total load.';
}
function plUpd() { const t = plateLine(formEx, $('fl').value.trim()); $('fpl').textContent = t ? 'Plates: ' + t : ''; const bb = plateT(formEx); $('pbt').style.display = bb ? '' : 'none'; $('fl').inputMode = bb ? 'text' : 'decimal'; $('fl').placeholder = bb ? 'e.g. 185 or 4x45 2x25' : ''; if (!bb) $('pbx').hidden = true; }
// Plate-first: tap plates (one per side each), chips remove, total = bar weight (barWeight) + 2 x plates.
let pbList = []; // one entry per pair (one plate each side)
function pbRender() { const tot = barWeight(formEx) + 2 * pbList.reduce((a, b) => a + b, 0), cnt = {}; pbList.forEach(p => cnt[p] = (cnt[p] || 0) + 2); $('pbc').innerHTML = Object.keys(cnt).map(Number).sort((a, b) => b - a).map(p => '<button type="button" class="pchip" data-pr="' + p + '" aria-label="Remove a pair of ' + p + 's">' + cnt[p] + ' x ' + p + '</button>').join('') || '<span class="s2">' + (isPM(formEx) ? 'No plates yet.' : 'Empty bar (' + barTxt(formEx).replace(/ bar$/, '') + ').') + ' Each tap adds a pair (one plate per side).</span>'; $('pbtot').textContent = 'Total ' + fmtLb(tot) + ' lb' + (pbList.length ? ': ' + plateGroup(pbList) + ' /side' + (isPM(formEx) ? '' : ' + ' + barTxt(formEx)) : ''); }
// v85 (Jack, Oct 20, 2026): the plate builder has a Bar weight field at the top. It edits the same per-exercise bar setting as the card row and recalculates live.
// v140: compact lb | kg toggle on the Bar weight row. Kg entry converts to lb instantly; the unit is remembered per exercise and bar type at the current gym.
function pbConv(typed) {
  const el = $('pbkg'); if (!el) return; if (barUnit(formEx) !== 'kg') { el.hidden = true; el.textContent = ''; return; }
  const lb = barWeight(formEx), kg = typed > 0 ? typed : (parseFloat($('pbbw').value) || lb / KG_LB);
  el.hidden = false; el.textContent = fmtKg(kg) + ' kg = ' + fmtLb(typed > 0 ? typed * KG_LB : lb) + ' lb';
}
function pbBarShow() {
  const unit = barUnit(formEx), lb = barWeight(formEx);
  $('pbbw').value = unit === 'kg' ? fmtKg(lb / KG_LB) : fmtLb(lb);
  { const bb = document.querySelector('#pbx .pbbar'); if (bb) bb.style.display = isPM(formEx) ? 'none' : ''; /* v152: no bar or sled row on a plate machine */ $('pbbm').setAttribute('aria-label', unit === 'kg' ? 'Bar weight minus 1 kg' : 'Bar weight minus 5'); $('pbbp').setAttribute('aria-label', unit === 'kg' ? 'Bar weight plus 1 kg' : 'Bar weight plus 5'); }
  $('pbulb').classList.toggle('on', unit === 'lb'); $('pbulb').setAttribute('aria-pressed', unit === 'lb' ? 'true' : 'false');
  $('pbukg').classList.toggle('on', unit === 'kg'); $('pbukg').setAttribute('aria-pressed', unit === 'kg' ? 'true' : 'false');
  pbConv();
}
function pbBarSet(v) {
  const unit = barUnit(formEx), n = parseFloat(v);
  if (isPM(formEx)) { pbBarShow(); return; } // v152: plate machines have no bar or sled weight
  const lo0 = 1e-9;
  if (unit === 'kg') { if (!formEx || !(n >= lo0 && n < 100)) { pbBarShow(); return; } const lb = Math.round(n * KG_LB * 10) / 10; if (lb !== barWeight(formEx)) putSetting(formEx.canonical, 'bar', String(lb)); }
  else { if (!formEx || !(n >= lo0 && n < 200)) { pbBarShow(); return; } if (n !== barWeight(formEx)) putSetting(formEx.canonical, 'bar', String(n)); }
  pbBarShow(); pbRender(); plUpd(); bwLine();
}
function pbSetUnit(unit) { if (!formEx || (unit !== 'kg' && unit !== 'lb') || unit === barUnit(formEx)) return; setBarUnit(formEx, unit); pbBarShow(); pbRender(); plUpd(); if (S) { sig = ''; } }
$('pbbw').addEventListener('change', () => pbBarSet($('pbbw').value));
$('pbbw').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); pbBarSet($('pbbw').value); } });
$('pbbw').addEventListener('input', () => { if (barUnit(formEx) !== 'kg') return; const n = parseFloat($('pbbw').value); if (n > 0 && n < 100) pbConv(n); });
$('pbbm').onclick = () => { if (barUnit(formEx) === 'kg') pbBarSet(Math.max(1, (parseFloat($('pbbw').value) || 0) - 1)); else pbBarSet(Math.max(5, barWeight(formEx) - 5)); };
$('pbbp').onclick = () => { if (barUnit(formEx) === 'kg') pbBarSet((parseFloat($('pbbw').value) || 0) + 1); else pbBarSet(barWeight(formEx) + 5); };
$('pbulb').onclick = () => pbSetUnit('lb'); $('pbukg').onclick = () => pbSetUnit('kg');
$('pbt').onclick = () => { const x = $('pbx'); x.hidden = !x.hidden; if (!x.hidden) { pbList = []; pbBarShow(); pbRender(); } $('pbtl').textContent = x.hidden ? 'Build from plates' : 'Hide plate builder'; $('pbt').classList.toggle('on', !x.hidden); };
$('pbp').addEventListener('click', e => { const b = e.target.closest('[data-pp]'); if (!b) return; pbList.push(+b.dataset.pp); pbList.sort((a, c) => c - a); pbRender(); });
$('pbc').addEventListener('click', e => { const b = e.target.closest('[data-pr]'); if (!b) return; const i = pbList.indexOf(+b.dataset.pr); if (i >= 0) pbList.splice(i, 1); pbRender(); });
$('pbclr').onclick = () => { pbList = []; pbRender(); };
$('pbuse').onclick = () => { $('fl').value = fmtLb(barWeight(formEx) + 2 * pbList.reduce((a, b) => a + b, 0)); bwLine(); plUpd(); };
const isBB = () => plateT(formEx);
function flPlates() { const pl = isBB() ? P_.platesToLoad($('fl').value, barWeight(formEx)) : null; if (pl && !pl.rest) { $('fl').value = String(pl.load); bwLine(); plUpd(); return true; } return false; }
$('fl').oninput = () => { bwLine(); const pl = isBB() ? P_.platesToLoad($('fl').value, barWeight(formEx)) : null; if (pl && !pl.rest) $('fpl').textContent = '= ' + pl.load + ' lb (tap away to use)'; else plUpd(); };
$('fl').addEventListener('blur', flPlates);
// Rule (Jack, Oct 20, 2026): changing the weight on a new set clears the reps and fills a fresh estimate for the new weight
// (own history at that weight, else Epley/Brzycki average from the coach target). Backing out keeps that weight as a draft for this set, so reopening shows it with the same re-estimate.
let formBase = null;
const draftKey = () => formEx ? viewId + '|' + formEx.canonical + '|' + formSetIdx : '';
// v177 (Jack, Dec 9, 2026): unsaved Notes text survives backing out of the set sheet. Stored in the same coach_draft object under "nd" (a map of sheet key -> text), so the load drafts above are unchanged.
let noteBase = '';
function noteKey() { return !formEx ? '' : editId ? viewId + '|' + formEx.canonical + '|edit:' + editId : warmNow && warmSlot != null ? wDraftKey(formEx, warmSlot) : draftKey(); }
function keepNoteDrafts() { // v177: saving a set clears the load draft as before, but keeps unsaved notes of other sheets
  const d = jget('coach_draft', null); if (d && d.nd) jset('coach_draft', { nd: d.nd }); else LS.removeItem('coach_draft');
}
function saveNoteDraft() {
  const k = noteKey(); if (!k) return;
  const d = jget('coach_draft', null) || {}, nd = d.nd || {}, v = $('fn').value;
  if (v !== noteBase) nd[k] = v; else delete nd[k]; // empty text that replaced an existing note is a draft too
  if (Object.keys(nd).length) d.nd = nd; else delete d.nd;
  if (d.k || d.nd) jset('coach_draft', d); else LS.removeItem('coach_draft');
}
function clearNoteDraft() {
  const k = noteKey(); if (!k) return;
  const d = jget('coach_draft', null); if (!d || !d.nd || !(k in d.nd)) return;
  delete d.nd[k]; if (!Object.keys(d.nd).length) delete d.nd;
  if (d.k || d.nd) jset('coach_draft', d); else LS.removeItem('coach_draft');
}
function reEstimate() {
  const b = formBase, ex = formEx; if (!b || !ex || editId || isStretch(ex) || ex.bodyweight || warmNow) return;
  const nl = parseFloat($('fl').value), bl = parseFloat(b.load), br = parseInt(String(b.reps).split(/[^\d]+/).filter(Boolean).pop(), 10);
  if (!(nl > 0) || !(bl > 0) || !(br > 0)) return;
  // v133: one cumulative model (recent sessions plus today's sets, effort-adjusted). Same weight as the target keeps the target.
  if (nl === bl) formSug = b;
  else {
    const o = estAt(ex, nl, bl, br, formSetIdx);
    if (!o) return;
    const why = o.rough ? 'Rough guess, ' + nl + ' lbs is far from your logged weights.' + (o.better ? ' Try ' + o.better.load + ' lbs for about ' + o.better.reps + '.' : '') : o.src === 'history' ? 'You got ' + o.hist.load + ' x ' + o.hist.n + ' last time at this weight.' : o.src === 'model' ? 'From your recent sets.' : 'Scaled from the ' + bl + ' x ' + br + ' target.';
    formSug = { load: String(nl), reps: String(o.reps), est: true, rough: o.rough, why: 'Get ' + o.reps + '. ' + why };
  }
  if (repsTyped) { $('fsug').textContent = 'Target ' + formSug.load + ' x ' + formSug.reps + '. ' + formSug.why + ' Kept the reps you typed.'; return; }
  const r = formSug.reps; if (ex.single) { $('frl').value = String(formSug.repsL || r); $('frr').value = String(formSug.repsR || r); } else $('fr').value = r;
  $('fsug').textContent = 'Target ' + formSug.load + ' x ' + r + '. ' + formSug.why;
}
$('fl').addEventListener('change', () => { flPlates(); reEstimate(); });
function lastFirstSet(ex) { // set 1 of the most recent earlier session of this exercise (gym rules from rowsFor)
  const past = rowsFor(ex, false).filter(r => !isWarm(r) && repN(r) > 0); if (!past.length) return null;
  const w = widOf(past[past.length - 1]); return past.find(r => widOf(r) === w) || null;
}
// v113 (Jack): Load and Reps take digits and at most one period; anything else (commas, letters, a second period) is dropped as it is typed.
function numOnly(el) { const v = el.value, c = v.replace(/[^\d.]/g, ''), i = c.indexOf('.'), o = i < 0 ? c : c.slice(0, i + 1) + c.slice(i + 1).replace(/\./g, ''); if (o !== v) { const p = Math.max(0, (el.selectionStart || o.length) - (v.length - o.length)); el.value = o; try { el.setSelectionRange(p, p); } catch (e) {} } }
['fl', 'fr', 'frl', 'frr'].forEach(id => $(id).addEventListener('input', e => { if (formEx && isStretch(formEx) && id !== 'fl') return; numOnly(e.target); }, true));
let repsTyped = false; // v108: once Jack types reps in this logging session, weight changes never overwrite them
['fr', 'frl', 'frr'].forEach(id => $(id).addEventListener('input', () => { repsTyped = true; }));
function showSides(on) { $('sides').style.display = on ? 'block' : 'none'; $('repsbox').style.display = on ? 'none' : 'block'; }
// ---------- Hold timer (stretch mode) ----------
let hold = null; // { start, side: 'L'|'R'|'' }
function holdTarget() { if (!formEx || !isStretch(formEx)) return null; if (!formEx.single) return $('fr'); return hold && hold.side === 'R' ? $('frr') : (hold && hold.side === 'L' ? $('frl') : (!$('frl').value ? $('frl') : $('frr'))); }
function holdSideLbl() { if (!formEx || !formEx.single) return ''; const t = holdTarget(); return t === $('frr') ? 'Right' : 'Left'; }
function holdTick() {
  if (!hold) return;
  const sec = (Date.now() - hold.start) / 1000; $('htime').textContent = fmt(sec);
  const el = hold.el; if (el) el.value = fmt(sec);
}
setInterval(holdTick, 250);
function holdUI() {
  const on = !!hold, single = !!(formEx && formEx.single);
  $('hstop').style.display = on ? 'block' : 'none';
  if (!single) { $('redol').hidden = $('redor').hidden = true; $('hstart').classList.remove('prim'); $('hstartr').style.display = 'none'; $('hstart').style.display = on ? 'none' : 'block'; $('hstart').textContent = 'Start hold'; $('hstart').dataset.side = ''; $('hside').textContent = on ? 'Timing hold' : 'Timer fills hold time'; return; }
  // Fixed labels: Start Left / Start Right. After one side stops, prompt the other.
  const lDone = !!$('frl').value, rDone = !!$('frr').value, one = lDone !== rDone;
  $('hstart').style.display = on || lDone ? 'none' : 'block'; $('hstartr').style.display = on || rDone ? 'none' : 'block';
  $('hstart').classList.toggle('prim', one); $('hstartr').classList.toggle('prim', one);
  $('hstart').textContent = 'Start Left'; $('hstart').dataset.side = 'L';
  $('hstartr').textContent = 'Start Right'; $('hstartr').dataset.side = 'R';
  const st = isStretch(formEx); $('redol').hidden = !st || on || !lDone; $('redor').hidden = !st || on || !rDone;
  $('hside').textContent = on ? 'Timing ' + (hold.el === $('frr') ? 'right' : 'left') + ' side' : (lDone && rDone ? 'Both sides done' : lDone && !rDone ? 'Next: right side' : rDone && !lDone ? 'Next: left side' : 'Pick a side');
}
const startHold = side => { audio(); const single = formEx && formEx.single; const el = !single ? $('fr') : side === 'R' ? $('frr') : $('frl'); hold = { start: Date.now(), el }; holdTick(); holdUI(); };
let redoSide = null;
const redoAsk = sd => { redoSide = sd; const nm = sd === 'L' ? 'left' : 'right'; $('redoh').textContent = 'Redo ' + nm + ' side?'; $('redot').textContent = 'This clears ' + ($(sd === 'L' ? 'frl' : 'frr').value || 'the time') + '.'; $('redow').classList.add('open'); };
const redoClose = () => { $('redow').classList.remove('open'); redoSide = null; };
$('redol').onclick = () => redoAsk('L'); $('redor').onclick = () => redoAsk('R');
$('redon').onclick = redoClose; $('redox').onclick = redoClose;
$('redoy').onclick = () => { if (redoSide) $(redoSide === 'L' ? 'frl' : 'frr').value = ''; redoClose(); holdUI(); };
$('hstart').onclick = () => startHold($('hstart').dataset.side || 'L');
$('hstartr').onclick = () => startHold($('hstartr').dataset.side || 'R');
$('hstop').onclick = () => { if (!hold) return; holdTick(); hold = null; holdUI(); };
function stopHold() { if (hold) { holdTick(); hold = null; } }
function setStretchMode(on, ex) {
  $('holdbox').style.display = on ? 'block' : 'none';
  $('liftgrid').style.display = on ? 'none' : 'grid';
  $('liftxtra').style.display = on ? 'none' : 'block';
  $('frll').textContent = on ? 'Left hold (m:ss)' : 'Left reps'; $('frrl').textContent = on ? 'Right hold (m:ss)' : 'Right reps';
  ['frl', 'frr'].forEach(id => { $(id).inputMode = on ? 'text' : 'numeric'; });
  if (on && !(ex && ex.single)) { $('sides').style.display = 'none'; $('repsbox').style.display = 'block'; }
  const per = on && ex && ex.single; $('sangs').style.display = per ? 'grid' : 'none'; $('angbox').style.display = on && !per ? 'block' : 'none';
}
// v194 (Jack, Dec 30, 2026): the only source of the set window's initial failure type.
// Edits keep the saved value. A new first working set is Not to failure; later ones carry over the previous working set
// of this exercise in the current workout. Never use the program or past workouts.
function formFailureType(ex, row, today) {
  if (row) return FT.includes(row.failure_type) ? row.failure_type : 'not to failure';
  if (formWb || (warmNext != null && coachWarm(ex)[warmNext])) return 'warm-up';
  for (let i = today.length - 1; i >= 0; i--) {
    const r = today[i];
    if (isWarm(r) || wbOf(r) || r.failure_type === 'drop set') continue;
    return FT_OPTS.includes(r.failure_type) ? r.failure_type : 'not to failure';
  }
  return 'not to failure';
}
function openForm(i, ts, row, preset) {
  finishSheetClose(); // v193: finish a close still waiting for its paint before this window uses the form state
  const ex = row ? (exFor(row.exercise) || preset || { canonical: row.exercise, note: {}, single: !!row.left_reps, bodyweight: !!row.added_load }) : (preset || cardsFor()[i]);
  formEx = ex; repsTyped = false; editId = row ? row.set_id : null; doneTs = ts || Date.now();
  if (row) formWb = wbOf(row) || null; else if (!preset) formWb = null;
  const today = row ? [] : rowsFor(ex, true), prev = today.length ? today[today.length - 1] : null;
  $('sh').textContent = (row ? 'Edit: ' : '') + ex.canonical;
  $('fll').textContent = ex.bodyweight ? 'Added lb (0 if none)' : 'Load (lb)';
  stopHold(); const stx = isStretch(ex);
  const sg = row ? null : suggest(ex, today.length); formSug = sg;
  $('fl').value = row ? (row.load || '') : sg && sg.load ? sg.load : prev ? prev.load : (ex.bodyweight ? '0' : '');
  $('fr').value = row ? row.reps : (sg && !ex.single ? sg.reps : '');
  if (!row && ex.single && sg) { $('frl').placeholder = sg.repsL || sg.reps; $('frr').placeholder = sg.repsR || sg.reps; }
  $('fsug').textContent = sg ? 'Target ' + (sg.load || '-') + ' x ' + sg.reps + '. ' + sg.why : ''; $('fn').value = row ? noteTxt(row) : ''; $('ferr').textContent = '';
  $('frl').value = row ? (row.left_reps || '') : (ex.single && sg ? String(sg.repsL || sg.reps || '') : ''); $('frr').value = row ? (row.right_reps || '') : (ex.single && sg ? String(sg.repsR || sg.reps || '') : ''); // single-arm: both sides prefilled, one save logs the set
  showSides(!!ex.single); setDrops(row ? (+row.drops || 0) : 0); setMini(row ? miniOf(row) : 0);
  formSetIdx = row ? Math.max(0, rowsFor(ex, true).findIndex(x => x.set_id === row.set_id)) : today.length;
  setStretchMode(stx, ex);
  if (stx) {
    $('fang').value = row ? String(row.load || '').replace(/°$/, '') : (sg && sg.load ? String(sg.load).replace(/°$/, '') : '');
    const t = sg && sg.reps ? sg.reps : '';
    if (ex.single) {
      const g = row ? angs(row.load) : { L: sg ? sg.angL : '', R: sg ? sg.angR : '' };
      $('fangl').value = g.L; $('fangr').value = g.R;
      $('frl').value = row ? fmtHold(row.left_reps) : ''; $('frr').value = row ? fmtHold(row.right_reps) : '';
      $('frl').placeholder = sg ? sg.repsL || t : t; $('frr').placeholder = sg ? sg.repsR || t : t;
    }
    else $('fr').value = row ? fmtHold(row.reps) : '';
    $('htime').textContent = '0:00'; holdUI();
    $('fsug').textContent = sg ? 'Suggested: ' + (ex.single ? sg.angL + '° ' + sg.repsL + ' L / ' + sg.angR + '° ' + sg.repsR + ' R' : String(sg.load) + '° for ' + sg.reps) + ' (' + sg.why + ').' : '';
  }
  $('fbw').textContent = ''; $('pbx').hidden = true; $('pbtl').textContent = 'Build from plates'; $('pbt').classList.remove('on'); pbList = []; bwLine(); plUpd();
  $('fdel').style.display = row ? 'block' : 'none'; $('ftimer').style.display = 'none';
  $('fsave').textContent = row ? 'Save changes' : 'Save set';
  if (SR) $('heard').textContent = '';
  const isMrm = !isStretch(ex) && methodOf(ex) === 'match';
  mrmAdd = false; mrmN = 2;
  const initialFt = formFailureType(ex, row, today);
  ftOptions(row && row.failure_type === 'drop set' ? 'drop set' : null, isMrm && initialFt !== 'myo-reps');
  ffSel.value = initialFt;
  miniUI();
  if (rowPrefill && !row) {
    if (rowPrefill.load) $('fl').value = rowPrefill.load;
    if (rowPrefill.reps) { if (ex.single) { $('frl').value = rowPrefill.reps; $('frr').value = rowPrefill.reps; } else $('fr').value = rowPrefill.reps; }
    bwLine();
  }
  if (!row && warmNext != null) { // logging a coach warm-up set
    const w = coachWarm(ex)[warmNext], wd = jget('coach_draft', null), dd = wd && wd.k === wDraftKey(ex, warmNext) ? wd : null; // v148: the slot's own draft (an edited weight kept after Cancel)
    if (w) { $('fl').value = String(dd && dd.load ? dd.load : w.w); $('fr').value = String(dd && dd.reps ? dd.reps : w.n); ftOptions(); ffSel.value = formFailureType(ex, row, today); $('fsug').textContent = 'Warm-up ' + (warmNext + 1) + ' of ' + coachWarm(ex).length + ': ' + w.w + ' x ' + w.n + ' (Coach plan). ' + (w.cue ? w.cue + ' ' : '') + 'Logged as a warm-up, so it does not change the working set suggestions.'; setDrops(0); setMini(0); $('fmini').style.display = 'none'; bwLine(); plUpd();
      if (w.added) $('fsug').textContent = $('fsug').textContent.replace('(Coach plan)', '(added warm-up)');
      if (ex.single) { const rv = String(dd && dd.reps ? dd.reps : w.n); $('frl').value = rv; $('frr').value = rv; }
    }
  }
  if (!row && formWb) { ftOptions(); ffSel.value = formFailureType(ex, row, today); $('fsug').textContent = 'Warm-up block set. Logged as a warm-up, so it does not change the working set suggestions or weekly sets.'; setDrops(0); setMini(0); $('fmini').style.display = 'none'; bwLine(); plUpd(); }
  warmNow = !row && warmNext != null && !!coachWarm(ex)[warmNext]; warmSlot = warmNow ? warmNext : null; warmNext = null; repWarned = false;
  formBase = row || warmNow || rowPrefill ? null : formSug;
  if (formBase) { const d = jget('coach_draft', null); if (d && d.k === draftKey() && d.load) { $('fl').value = d.load; reEstimate(); } }
  formKey = !row && rowPrefill ? rowPrefill.key : null; rowPrefill = null;
  setPain(row ? (dayVal(ex, 'pain') || 'none') : 'none');
  noteBase = $('fn').value; // v177
  { const d = jget('coach_draft', null), k = noteKey(); if (d && d.nd && k && typeof d.nd[k] === 'string') $('fn').value = d.nd[k]; }
  $('sheet').classList.add('open'); sheetTop(); pushLayer('sheet', () => closeForm(true)); tick();
}
let formKey = null, formPain = 'none', formSug = null;
function setPain(p) { formPain = p; document.querySelectorAll('#fp button').forEach(b => b.classList.toggle('on', b.dataset.p === p)); }
document.querySelectorAll('#fp button').forEach(b => b.onclick = async () => { // v86: Severe needs a confirm so a stray tap cannot set it
  if (b.dataset.p === 'severe' && formPain !== 'severe' && !(await askBox({ title: 'Severe joint pain?', body: 'Mark this set as severe joint pain.', ok: 'Yes, severe', danger: true }))) return;
  setPain(b.dataset.p); });
function openEdit(sid) { const r = viewRows(true).find(x => x.set_id === sid); if (r) openForm(-1, tsOf(r), r); }
['fr', 'frl', 'frr'].forEach(id => {
  const el = $(id);
  el.addEventListener('input', () => { if (!formEx || !isStretch(formEx)) return; const v = parseHold(el.value); $('hprev').textContent = el.value.trim() ? (v == null ? 'Use minutes (5, 5.5) or m:ss' : '= ' + fmt(v)) : ''; });
  el.addEventListener('blur', () => { if (!formEx || !isStretch(formEx)) return; const v = parseHold(el.value); if (v != null) el.value = fmt(v); $('hprev').textContent = ''; holdUI(); });
});
// Same both sides: copy from the side focused last (buttons steal focus, so record on focus/pointerdown). Default Left.
let lastSide = 'L';
[['frl', 'L'], ['frr', 'R'], ['fangl', 'L'], ['fangr', 'R']].forEach(([id, sd]) => { const el = $(id); if (!el) return; const f = () => { lastSide = sd; }; el.addEventListener('focus', f); el.addEventListener('pointerdown', f); });
$('fsame').onclick = () => {
  const src = lastSide === 'R' ? 'R' : 'L', dst = src === 'L' ? 'R' : 'L';
  const pairs = [['frl', 'frr']].concat(formEx && isStretch(formEx) ? [['fangl', 'fangr']] : []);
  pairs.forEach(([l, r]) => { const a = $(src === 'L' ? l : r), b = $(src === 'L' ? r : l), v = a.value.trim() || a.placeholder || ''; if (v) { a.value = v; b.value = v; } });
  if (formEx && isStretch(formEx)) holdUI();
};
function sheetTop() { // after open, layout, and keyboard: put the popup at its top
  const inn = $('sheet').querySelector('.in');
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  const go = () => { inn.scrollTop = 0; $('sheet').scrollTop = 0; inn.querySelectorAll('*').forEach(e => { if (e.scrollTop) e.scrollTop = 0; }); };
  go(); requestAnimationFrame(() => { go(); requestAnimationFrame(go); }); setTimeout(go, 80); setTimeout(go, 250);
}
// Rule (Jack, Oct 20, 2026): backing out of a new set without logging leaves the previous rest timer running as if the form was never opened
// (same start, so elapsed time keeps counting; target unchanged). Only a saved set ends that rest.
let restSnap = null, warmNow = false, warmSlot = null, repWarned = false, formWb = null;
let sheetBusy = false; // v193: one close or save per open set sheet, shared by Save, X, Cancel and the backdrop
let sheetSeq = 0, sheetDoneSeq = 0, sheetPending = null;
// v193 (Jack, Dec 29, 2026): Save, X, Cancel and the backdrop all close the set sheet through here.
// It hides the sheet and arms the second-tap guard on the tap, then runs the slow work after the sheet has been painted away.
// work(later) persists the set (Save) or restores the unsaved draft and rest timer (X, Cancel, backdrop).
function closeLogSheet(work, fromPop) {
  if (fromPop === true) { // Android back already removed this sheet's history entry
    if (sheetBusy) return false; // a close or save from a tap is already under way
    if (!$('sheet').classList.contains('open') && !formEx) return false;
    $('sheet').classList.remove('open');
    sheetBusy = true; const seq = ++sheetSeq;
    try { work(false); } finally { sheetDoneSeq = seq; sheetBusy = false; }
    return true;
  }
  if (sheetBusy || !$('sheet').classList.contains('open')) return false;
  sheetBusy = true; const seq = ++sheetSeq;
  $('sheet').classList.remove('open');
  armCloseGuard();
  const run = () => {
    if (sheetPending !== run) return;
    sheetPending = null;
    try { work(true); }
    catch (err) { sheetWorkFailed(err); }
    finally { sheetDoneSeq = seq; if (sheetSeq === seq) sheetBusy = false; }
  };
  sheetPending = run;
  afterClosePaint(run);
  return true;
}
function finishSheetClose() { // a new log window waits for the previous close's slow work, so old form state never leaks into it
  if (sheetPending) sheetPending();
}
function sheetWorkFailed(err) { // the entry stays in the sheet: show it again with the error
  try { console.error(err); } catch (e) {}
  if ($('sheet').classList.contains('open')) return;
  $('sheet').classList.add('open');
  if (!layerOpen('sheet')) pushLayer('sheet', () => closeForm(true));
  $('ferr').textContent = 'Not saved. Your entry is still here. Tap Save set to try again.';
}
function closeForm(fromPop, saved) { closeLogSheet(() => finishCloseForm(fromPop, saved), fromPop); }
function finishCloseForm(fromPop, saved) {
  if (formEx && !saved) saveNoteDraft(); // v177: keep an unsaved note; a saved set drops its note draft
  if (formEx && !editId && warmNow && warmSlot != null) { flPlates(); const w = coachWarm(formEx)[warmSlot], k = wDraftKey(formEx, warmSlot), l = $('fl').value.trim(), r = $('fr').value.trim(), od = jget('coach_draft', null); // v148: warm-ups keep an edited weight after Cancel, like working sets
    if (w && ((l && l !== String(w.w)) || (r && r !== String(w.n)))) jset('coach_draft', Object.assign({ k, load: l, reps: r }, ((jget('coach_draft', null) || {}).nd ? { nd: jget('coach_draft', null).nd } : {}))); else if (od && od.k === k) { if (od.nd) { delete od.k; delete od.load; delete od.reps; jset('coach_draft', od); } else LS.removeItem('coach_draft'); } }
  if (formEx && !editId && formBase) { flPlates(); const l = $('fl').value.trim(), od = jget('coach_draft', null); if (l && l !== String(formBase.load)) { if (!formSug || String(formSug.load) !== l) reEstimate(); const s = formSug && String(formSug.load) === l ? formSug : null; jset('coach_draft', Object.assign({ k: draftKey(), load: l, reps: s ? String(s.reps) : '', why: s ? s.why : '' }, ((jget('coach_draft', null) || {}).nd ? { nd: jget('coach_draft', null).nd } : {}))); } else if (od && od.nd) { delete od.k; delete od.load; delete od.reps; delete od.why; jset('coach_draft', od); } else LS.removeItem('coach_draft'); }
  if (formEx && !editId && !editOn()) { const t = getT(); if (t && t.firstSide) { t.hidden = true; t.firstSide = false; setT(t); } else if (restSnap && (!t || (t.hidden && t.start === restSnap.start))) setT(restSnap); } restSnap = null; formWb = null; $('sheet').classList.remove('open'); stopHold(); formEx = null; editId = null; stopRec(); if (fromPop !== true) popLayer('sheet', true);
  if (S) applyState(S, false); }
$('fn').addEventListener('input', saveNoteDraft); // v177: keep the unsaved note as it is typed or dictated
$('fcancel').onclick = () => closeForm(); $('fxc').onclick = () => closeForm();
$('fdel').onclick = async () => { const id = editId; if (!(await askBox({ title: 'Delete this set?', ok: 'Delete', danger: true }))) return; closeForm(); deleteSet(id, false); };
$('sheet').addEventListener('click', e => { if (e.target.id === 'sheet') closeForm(); });
$('fsave').onclick = () => {
  if (sheetBusy || !$('sheet').classList.contains('open')) return; // v185/v193: one save per open sheet
  const ex = formEx;
  if (ex && isStretch(ex)) return saveStretch(ex);
  if (ex && ex.canonical && (dayVal(ex, 'pain') || 'none') !== formPain && (editId || formPain !== 'none')) putSetting(ex.canonical, 'pain:' + viewId, formPain === 'none' ? '' : formPain);
  let reps = $('fr').value.trim(), L = '', R = '';
  if (ex.single) {
    L = $('frl').value.trim(); R = $('frr').value.trim();
    if (!L && !R) { $('ferr').textContent = 'Enter reps for at least one side.'; return; }
    reps = L && R && Number(L) !== Number(R) ? L + '/' + R : (L || R);
  }
  if (!reps) { $('ferr').textContent = 'Reps are required.'; return; }
  if (!editId && ffSel.value === 'warm-up' && !repWarned) { // v148: a warm-up far above its planned reps asks once. v149: on every lift, planned slot or not
    const pn = warmNow && warmSlot != null ? (+(coachWarm(ex)[warmSlot] || {}).n || 0) : warmRepPlan(ex, warmRowsToday(ex).length), rn = Math.max(parseInt(reps, 10) || 0, parseInt(L, 10) || 0, parseInt(R, 10) || 0);
    if (pn && rn > pn + 2) { repWarned = true; $('ferr').textContent = 'Warm-ups should feel easy. The plan is ' + pn + ' reps. Tap Save set again to keep ' + rn + '.'; return; }
  }
  flPlates(); const load = $('fl').value.trim();
  let bw = '', total = '';
  if (ex.bodyweight) { const b = bodyweight(); if (b) { bw = String(b); total = String(Math.round((b + (parseFloat(load) || 0)) * 10) / 10); } }
  const mtok = minis > 0 && $('fmini').style.display !== 'none' ? '[mini ' + minis + ']' : '';
  const fields = { load, reps, failure_type: ffSel.value, notes: [$('fn').value.trim().replace(MINI_RE, ''), mtok].filter(Boolean).join(' '), drops: drops ? String(drops) : '', left_reps: L, right_reps: R, added_load: ex.bodyweight ? (load || '0') : '', bodyweight: bw, total_load: total };
  if (formWb) { fields.failure_type = 'warm-up'; fields.notes = [wbStrip(fields.notes), '[wb:' + formWb + ']'].filter(Boolean).join(' '); }
  if (S && !(S.version >= 2)) { // old backend ignores the new columns: keep them readable in notes
    const x = [drops ? drops + (drops === 1 ? ' drop' : ' drops') : '', ex.single ? 'L ' + (L || '-') + ' R ' + (R || '-') : '', total ? 'total ' + total + ' (BW ' + bw + ' + ' + (load || 0) + ')' : ''].filter(Boolean).join('; ');
    if (x) fields.notes = (fields.notes ? fields.notes + ' | ' : '') + x;
  }
  if (editId) {
    closeLogSheet(() => {
    try { const er = viewRows(true).find(x => x.set_id === editId); if (er && isWarm(er) && fields.failure_type !== 'warm-up') { const ws = warmSlots(ex), k = Object.keys(ws.bySlot).find(k => ws.bySlot[k].set_id === editId); if (k != null) { const m = jget(wuseKey(ex), {}); m[k] = editId; jset(wuseKey(ex), m); } } } catch (e) {} // v148: a logged warm-up changed to a working set uses up its slot
    const q = getQ(), pi = q.findIndex(x => x.action === 'log' && x.set.set_id === editId);
    if (pi >= 0) { const tg = (String(q[pi].set.notes || '').match(GYM_RE) || [])[0]; Object.assign(q[pi].set, fields); if (tg && !String(q[pi].set.notes).includes(tg.trim())) q[pi].set.notes = ((q[pi].set.notes || '') + ' ' + tg.trim()).trim(); setQ(q); if (!testOn()) flush(); }
    else enqueue({ action: 'edit', set_id: editId, fields });
      clearNoteDraft(); finishCloseForm(false, true);
    }); return; // v177: saved, so drop this sheet's note draft. v193: shared close, save runs after the sheet is hidden
  }
  const set = Object.assign({ set_id: uid(), client_ts: doneTs, exercise: ex.canonical, workout: viewId }, fields);
  closeLogSheet(() => {
  const before = viewRows();
  const ed = editOn(); // v178: a set added in edit mode keeps this workout's id and date and never starts or changes a timer
  const firstNoStart = !ed && !workoutRows().length && !manualStart();
  if (firstNoStart) jset(WSK(), { wid: viewId, ts: doneTs });
  enqueue({ action: 'log', date: ed ? nyDate(doneTs) : S.today, set });
  if (warmNow && warmSlot != null && fields.failure_type !== 'warm-up') { const m = jget(wuseKey(ex), {}); m[warmSlot] = set.set_id; jset(wuseKey(ex), m); } // v148: a planned warm-up logged as a working set marks its slot as used
  const nt = nextTarget(ex.canonical); let t = ed ? null : getT();
  if (ed) { /* v178: no timer change */ }
  else if (t && !t.hidden) { t.target = nt.target; t.next = nt.next; t.firstSide = false; t.hidden = !!nt.last; t.exercise = ex.canonical; setT(t); }
  else { t = { start: doneTs, exercise: ex.canonical, target: nt.target, next: nt.next, hidden: !!nt.last }; setT(t); }
  clearNoteDraft(); keepNoteDrafts(); formEx = null; formWb = null; restSnap = null; stopRec(); popLayer('sheet', true);
  if (mrmAdd && ex.added && formSetIdx === 0) mrmFill(ex, set);
  mrmAdd = false;
  update(); feedback(ex, set, before, prevRest, t ? t.target : 120, formSug);
  const aft = () => { if (ed) return; if (nt.last) finishPrompt(); else tipNext(ex); };
  if (firstNoStart && (bdayFirstLog(aft) || firstLogQuote(aft))) return;
  aft();
  });
};
function mrmFill(ex, set) { // set 1 is logged; add the matching sets as myo-rep match sets, then fix the planned count
  const sl = ex.base ? ex.base.canonical : ex.canonical; putSetting(sl, 'method:' + viewId, 'match');
  for (let k = 1; k <= mrmN; k++) enqueue({ action: 'log', date: S.today, set: Object.assign({}, set, { set_id: uid(), client_ts: set.client_ts + k * 1000, failure_type: 'myo-reps', drops: '', notes: ('myo-rep match set ' + (k + 1) + ' (target ' + repN(set) + ' reps, filled in)').trim() }) });
  const want = 1 + mrmN, planned = plannedCount(ex);
  if (planned > want) setDayVal(ex, 'skip', String((+dayVal(ex, 'skip') || 0) + planned - want)); // extra planned rows go away
  else if (want > planned) setDayVal(ex, 'extra', String((+dayVal(ex, 'extra') || 0) + want - planned));
  /* v147: no confirmation toast after filling myo-rep match sets */
}

function saveStretch(ex) {
  stopHold(); holdUI();
  if (ex && ex.canonical && (dayVal(ex, 'pain') || 'none') !== formPain && (editId || formPain !== 'none')) putSetting(ex.canonical, 'pain:' + viewId, formPain === 'none' ? '' : formPain);
  let ang = $('fang').value.trim().replace(/°$/, '');
  if (ex.single) { const al = $('fangl').value.trim().replace(/°$/, ''), ar = $('fangr').value.trim().replace(/°$/, ''); ang = al === ar || !ar ? al : (al || '-') + '/' + ar; }
  let L = '', Rr = '', reps = '';
  if (ex.single) {
    const l = parseHold($('frl').value || $('frl').placeholder), r = parseHold($('frr').value || $('frr').placeholder);
    // empty side stays empty; placeholder only fills when at least one side typed/timed
    const lv = parseHold($('frl').value), rv = parseHold($('frr').value);
    if (lv == null && rv == null) { $('ferr').textContent = 'Time at least one side (or type m:ss).'; return; }
    L = lv == null ? '' : fmt(lv); Rr = rv == null ? '' : fmt(rv);
    reps = fmt(Math.min.apply(null, [lv, rv].filter(v => v != null)));
  } else {
    const v = parseHold($('fr').value); if (v == null) { $('ferr').textContent = 'Enter hold time (m:ss or seconds).'; return; }
    reps = fmt(v);
  }
  const fields = { load: ang, reps, failure_type: 'not to failure', notes: $('fn').value.trim(), drops: '', left_reps: L, right_reps: Rr, added_load: '', bodyweight: '', total_load: '' };
  if (editId) {
    closeLogSheet(() => {
    const q = getQ(), pi = q.findIndex(x => x.action === 'log' && x.set.set_id === editId);
    if (pi >= 0) { const tg = (String(q[pi].set.notes || '').match(GYM_RE) || [])[0]; Object.assign(q[pi].set, fields); if (tg && !String(q[pi].set.notes).includes(tg.trim())) q[pi].set.notes = ((q[pi].set.notes || '') + ' ' + tg.trim()).trim(); setQ(q); if (!testOn()) flush(); }
    else enqueue({ action: 'edit', set_id: editId, fields });
      clearNoteDraft(); finishCloseForm(false, true);
    }); return; // v177: saved, so drop this sheet's note draft. v193: shared close, save runs after the sheet is hidden
  }
  const set = Object.assign({ set_id: uid(), client_ts: doneTs, exercise: ex.canonical, workout: viewId }, fields);
  closeLogSheet(() => {
  const ed = editOn(); // v178: edit mode keeps the workout's id and date and never starts or changes a timer
  const firstNoStart = !ed && !workoutRows().length && !manualStart();
  if (firstNoStart) jset(WSK(), { wid: viewId, ts: doneTs });
  enqueue({ action: 'log', date: ed ? nyDate(doneTs) : S.today, set });
  const nt = nextTarget(ex.canonical);
  if (!ed) setT({ start: Date.now(), exercise: ex.canonical, target: nt.target || 60, next: nt.next, hidden: !!nt.last });
  clearNoteDraft(); keepNoteDrafts(); formEx = null; formWb = null; restSnap = null; stopRec(); popLayer('sheet', true);
  update(); const aft = () => { if (!ed && nt.last) finishPrompt(); }; if (firstNoStart && (bdayFirstLog(aft) || firstLogQuote(aft))) return; aft();
  });
}
// ---------- Feedback toasts ----------
const JOKES = [
  'Your rest timer called. It misses you.', 'That bench is not going to press itself.', 'Plates do not rerack themselves. Neither do excuses.',
  'Somewhere a protein shake is proud of you.', 'Chest day: the most important meeting of the week.', 'Good set. The mirror noticed.',
  'Hydrate. Your muscles are 75% water and 25% stubbornness.', 'Remember: the dumbbells were here before you, and they will be here after.',
  'Every rep is a deposit. Compound interest starts now.', 'Form check: excellent. Ego check: also passing.'];
const PR_CHEERS = ['Nice work, that is a new best.', 'Strong set. You are getting better every week.', 'That is progress you can feel. Keep it up.', 'Great job. That one goes in the books.'];
const BEAT_CHEERS = ['You beat the estimate. Great set.', 'More reps than planned. Your body is ready for more.', 'Above the target. Nice push.'];
const REST_NUDGES = ['That was a long rest. The weights started to miss you.', 'Long break there. Try starting the next set when the timer turns red.', 'Rest ran long. No problem, just keep the next one a bit shorter.', 'Your rest timer says hello. It has been waiting.'];
const pick = a => a[Math.floor(Math.random() * a.length)];
// Fun or encouraging extras show sparingly: at most one every 6 minutes, and only half the time.
function funOk() { const t = +LS.getItem('coach_fun_ts') || 0; if (Date.now() - t < 6 * 60000 || Math.random() >= 0.5) return false; LS.setItem('coach_fun_ts', String(Date.now())); return true; }
function feedback(ex, set, before, rest, target, sg) {
  if (isWarm(set)) return; // warm-ups: no PR or rep feedback
  const keys = keysOf(ex), prior = before.filter(r => keys.has(P_.norm(r.exercise)));
  const w = parseFloat(set.total_load || set.load), reps = repN(set);
  const msgs = []; let pr = false;
  if (w > 0 && reps > 0 && prior.length) {
    const e = P_.e1rm(w, reps), best = Math.max(0, ...prior.map(r => { const x = P_.e1rm(loadOf(r), repN(r)); return x ? x.ep : 0; }));
    const maxW = Math.max(0, ...prior.map(r => parseFloat(loadOf(r)) || 0));
    const repsAt = Math.max(0, ...prior.filter(r => (parseFloat(loadOf(r)) || 0) >= w).map(r => repN(r) || 0));
    if (e && best && e.ep > best) { msgs.push('New best estimated 1RM: ' + e.ep + ' lb (Epley), ' + e.br + ' (Brzycki).'); pr = true; }
    else if (w > maxW) { msgs.push('Heaviest ' + ex.canonical.toLowerCase() + ' logged yet: ' + w + ' lb.'); pr = true; }
    else if (repsAt && reps > repsAt) { msgs.push('Rep PR: ' + reps + ' reps at ' + w + ' lb.'); pr = true; }
  }
  const est = sg ? Math.max(...String(sg.reps || '').split(/[^\d]+/).map(Number).filter(n => n > 0), 0) : 0;
  const beat = est > 0 && reps > est && (!sg.load || !(w < parseFloat(sg.load)));
  const beatTxt = 'Beat estimate: ' + (w > 0 ? w + ' x ' : '') + reps + ' vs ' + est + ' estimated.';
  if (pr) { if (beat) msgs[0] += ' ' + beatTxt; if (funOk()) msgs[0] += ' ' + pick(PR_CHEERS); }
  else if (beat) msgs.push(beatTxt + (funOk() ? ' ' + pick(BEAT_CHEERS) : '')); // v84: always show the numbers
  else if (rest != null && target && rest > target * 1.25 && rest > target + 30 && funOk()) msgs.push(pick(REST_NUDGES) + ' (' + fmt(rest) + ' vs ' + fmt(target) + ')');
  // v115: no toast after logging a set (Jack, Oct 29).
}

// ---------- Voice (hidden when unsupported, e.g. iOS) ----------
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null, recOn = false;
if (!SR) { $('mic').style.display = 'none'; $('heard').textContent = 'Voice input is not available in this browser. Type below.'; }
function stopRec() { if (rec && recOn) { try { rec.stop(); } catch (e) {} } }
$('mic').onclick = () => {
  if (!SR) return; if (recOn) { stopRec(); return; }
  rec = new SR(); rec.lang = 'en-US'; rec.interimResults = true; rec.maxAlternatives = 1; rec.continuous = false;
  rec.onstart = () => { recOn = true; $('mic').classList.add('rec'); $('mic').setAttribute('aria-pressed', 'true'); };
  rec.onend = () => { recOn = false; $('mic').classList.remove('rec'); $('mic').setAttribute('aria-pressed', 'false'); };
  rec.onerror = e => { $('heard').textContent = e.error === 'not-allowed' ? 'Microphone blocked. Allow mic access for this site, or type.' : 'Voice error: ' + e.error + '. You can type instead.'; };
  rec.onresult = e => { let txt = '', fin = false; for (let i = 0; i < e.results.length; i++) { txt += e.results[i][0].transcript; if (e.results[i].isFinal) fin = true; }
    $('heard').textContent = 'Heard: "' + txt + '"'; if (fin) addNoteText(txt); }; // v177: voice only adds to Notes
  try { rec.start(); } catch (err) { $('heard').textContent = 'Could not start voice: ' + err.message; }
};
// v177 (Jack, Dec 9, 2026): the mic button only appends the spoken text to the Notes field. It never changes load, reps, failure type, drop sets or myo-reps.
function addNoteText(txt) {
  const t = String(txt || '').trim(); if (!t) return;
  const cur = $('fn').value.replace(/\s+$/, '');
  $('fn').value = cur ? cur + ' ' + t : t;
  saveNoteDraft();
}
function fill(txt) { const p = P_.parseSpeech(txt, { barbell: isBB(), bar: isBB() ? barWeight(formEx) : BAR });
  if (p.load != null) $('fl').value = p.load; if (p.reps != null) $('fr').value = p.reps; if (p.ft === 'drop set') { ffSel.value = 'true'; setDrops(Math.max(1, drops)); } else if (p.ft) ffSel.value = p.ft; miniUI(); if (p.notes) $('fn').value = p.notes;
  $('heard').textContent = 'Heard: "' + txt + '". Check and edit, then Save.'; }

// ---------- v168: Training block planner (spec: "Coach Spec - Training Block Creator", training-block-creator.md) ----------
// UI copy says block or training block only. Everything runs on the phone from local data (library, catalog, settings); no Grok call.
// Storage (settings, synced like other settings): 'blocks' (planner blocks, see spans()), 'tpl' (templates Jack saved), 'ail' (ailments).
// The draft is phone-only (localStorage), at most one, deleted after 7 days. A new block never changes the block in progress: it starts after it.
const BP_MIN = 4, BP_MAX = 12, BP_DEF = 6, BP_MAXMSG = 'Sorry, the maximum is 12 weeks. Time to deload.', BP_MINMSG = 'A block needs at least 4 training weeks.';
const BP_DRAFT_DAYS = 7;
// Official starters: freely published real programs, credited with author and source URL, curated by Coach (v174).
// Each week was read from the program shown on screen in the source video (research: /workspace/coach/research/screenshot-programs.md).
// Exercise names are mapped to catalog names; details say "Shown as ..." when the on-screen name differs. Never put a Coach-written week here.
const PUBLISHED_TEMPLATES = [
  {"id":"pub_jn_daily_arms","name":"Daily Arm Training Program","origin":"published","author":"Jeff Nippard","sourceUrl":"https://www.youtube.com/watch?v=UCUSDXJLTEM&t=68s","trainingWeeks":4,"days":["monday","tuesday","wednesday","thursday","friday","saturday","sunday"],"week":{"monday":{"title":"Arms, upper body","wb":[],"slots":[{"name":"Dumbbell preacher curl","details":"2 x 8-10. Rest 1.5 min. Week 2: 3 sets. Weeks 3-4: 4 sets."},{"name":"EZ bar skull crusher","details":"2 x 8-10. Rest 1.5 min. Week 2: 3 sets. Weeks 3-4: 4 sets."},{"name":"Lat pullover","details":"3 x 10-15. Rest 1.5 min."},{"name":"T-bar Kelso shrug","details":"3 x 10-15. Rest 1.5 min."},{"name":"Dumbbell lateral raise","details":"3 x 10-15. Rest 1.5 min."},{"name":"Machine chest fly","details":"4 x 10-15. Rest 1.5 min."},{"name":"Dumbbell shrug","details":"2 x 10-15. Rest 1.5 min. Shown as Shrug."}]},"tuesday":{"title":"Arms (rest day otherwise)","wb":[],"slots":[{"name":"Cable curl","details":"2 x 10-12. Rest 1.5 min. Week 2: 3 sets. Weeks 3-4: 4 sets."},{"name":"Cable triceps pushdown","details":"2 x 10-12. Rest 1.5 min. Week 2: 3 sets. Weeks 3-4: 4 sets."}]},"wednesday":{"title":"Arms, legs","wb":[],"slots":[{"name":"Pull-up","details":"2 x 10-20. Rest 2.5 min. Week 2: 3 sets. Weeks 3-4: 4 sets."},{"name":"Close-grip push-up","details":"2 x 10-20. Rest 2.5 min. Week 2: 3 sets. Weeks 3-4: 4 sets."},{"name":"Standing calf raise","details":"4 x 10-15. Rest 1.5 min."},{"name":"Belt squat","details":"2 x 5-10. Rest 2.5 min."},{"name":"Lying leg curl","details":"2 x 10-15. Rest 1.5 min."},{"name":"Hip abduction machine","details":"2 x 10-15. Rest 1.5 min."}]},"thursday":{"title":"Arms (rest day otherwise)","wb":[],"slots":[{"name":"Incline dumbbell curl","details":"2 x 8-10. Rest 1.5 min. Week 2: 3 sets. Weeks 3-4: 4 sets."},{"name":"Cable triceps kickback","details":"2 x 8-10. Rest 1.5 min. Week 2: 3 sets. Weeks 3-4: 4 sets."},{"name":"Cable crunch","details":"4 x 10-15. Rest 1.5 min."}]},"friday":{"title":"Arms, upper body","wb":[],"slots":[{"name":"Hammer curl","details":"2 x 10-12. Rest 1.5 min. Week 2: 3 sets. Weeks 3-4: 4 sets."},{"name":"Single-arm cable overhead triceps extension","details":"2 x 10-12. Rest 1.5 min. Week 2: 3 sets. Weeks 3-4: 4 sets."},{"name":"Frontal pulldown","details":"3 x 10-15. Rest 1.5 min."},{"name":"Low to high cable fly","details":"4 x 10-15. Rest 1.5 min."},{"name":"Prime row Kelso shrug","details":"3 x 10-15. Rest 1.5 min."},{"name":"Dumbbell lateral raise","details":"4 x 10-15. Rest 1.5 min."},{"name":"Machine reverse fly","details":"4 x 10-15. Rest 1.5 min. Shown as Rear Delt Flye."}]},"saturday":{"title":"Arms (rest day otherwise)","wb":[],"slots":[{"name":"High cable curl","details":"2 x 15-20. Rest 1.5 min. Week 2: 3 sets. Weeks 3-4: 4 sets."},{"name":"Cable triceps kickback","details":"2 x 15-20. Rest 1.5 min. Week 2: 3 sets. Weeks 3-4: 4 sets."}]},"sunday":{"title":"Arms, legs","wb":[],"slots":[{"name":"Barbell curl","details":"2 x 6-8. Rest 1.5 min. Week 2: 3 sets. Weeks 3-4: 4 sets. Shown as Strict Curl."},{"name":"Close-grip bench press","details":"2 x 6-8. Rest 2.5 min. Week 2: 3 sets. Weeks 3-4: 4 sets."},{"name":"Standing calf raise","details":"4 x 10-15. Rest 1.5 min."},{"name":"Dumbbell lunge","details":"1 x 10-15. Rest 2.5 min. Shown as Lunge."},{"name":"Romanian deadlift","details":"2 x 10-15. Rest 2.5 min. Light, rehab weight."},{"name":"Leg extension","details":"3 x 10-15. Rest 1.5 min."}]}},"dayCount":7},
  {"id":"pub_rp_thor","name":"Thor Workout Plan","origin":"published","author":"Dr. Mike Israetel (Renaissance Periodization)","sourceUrl":"https://www.youtube.com/watch?v=IjEl1m-Ef1M&t=275s","days":["monday","tuesday","wednesday","thursday","friday"],"week":{"monday":{"title":"Back, shoulders, arms","wb":[],"slots":[{"name":"Barbell row","details":"2 x 10-15. Rest 2.5 min. Start at about 3 RIR. Add 5 lb or 1 rep weekly. Add a set if it felt easy."},{"name":"Pull-up","details":"2 x 10-15. Rest 2.5 min. Start at about 3 RIR. Add 5 lb or 1 rep weekly. Add a set if it felt easy."},{"name":"Dumbbell lateral raise","details":"2 x 10-15. Rest 1.5 min. Start at about 3 RIR. Add 5 lb or 1 rep weekly. Add a set if it felt easy."},{"name":"Dumbbell curl","details":"2 x 10-15. Rest 1.5 min. Start at about 3 RIR. Add 5 lb or 1 rep weekly. Add a set if it felt easy."},{"name":"EZ bar overhead triceps extension","details":"2 x 10-15. Rest 1.5 min. Start at about 3 RIR. Add 5 lb or 1 rep weekly. Add a set if it felt easy."}]},"tuesday":{"title":"Chest, legs, abs","wb":[],"slots":[{"name":"Back squat","details":"2 x 10-15. Rest 2.5 min. Start at about 3 RIR. Stay at 2 sets. Add 5 lb or 1 rep most weeks."},{"name":"High-bar good morning","details":"2 x 10-15. Rest 2.5 min. Start at about 3 RIR. Stay at 2 sets. Add 5 lb or 1 rep most weeks."},{"name":"Incline dumbbell press","details":"2 x 10-15. Rest 2.5 min. Start at about 3 RIR. Stay at 2 sets. Add 5 lb or 1 rep most weeks."},{"name":"Slant board sit-up","details":"2 x 10-15. Rest 1.5 min. Start at about 3 RIR. Stay at 2 sets. Add 5 lb or 1 rep most weeks."}]},"wednesday":{"title":"Back, shoulders, arms","wb":[],"slots":[{"name":"Cable cross-body lateral raise","details":"2 x 15-20. Rest 1.5 min. Start at about 3 RIR. Add 5 lb or 1 rep weekly. Add a set if it felt easy."},{"name":"Barbell upright row","details":"2 x 15-20. Rest 2.5 min. Start at about 3 RIR. Add 5 lb or 1 rep weekly. Add a set if it felt easy."},{"name":"Chest-supported machine row","details":"2 x 15-20. Rest 2.5 min. Start at about 3 RIR. Add 5 lb or 1 rep weekly. Add a set if it felt easy. Shown as Chest-Supported Rows."},{"name":"Barbell curl","details":"2 x 15-20. Rest 1.5 min. Start at about 3 RIR. Add 5 lb or 1 rep weekly. Add a set if it felt easy."},{"name":"Cable triceps pushdown","details":"2 x 15-20. Rest 1.5 min. Start at about 3 RIR. Add 5 lb or 1 rep weekly. Add a set if it felt easy."}]},"thursday":{"title":"Chest, legs, abs","wb":[],"slots":[{"name":"Machine chest press","details":"2 x 10-15. Rest 2.5 min. Start at about 3 RIR. Stay at 2 sets. Add 5 lb or 1 rep most weeks."},{"name":"Hanging leg raise","details":"2 x 10-15. Rest 1.5 min. Start at about 3 RIR. Stay at 2 sets. Add 5 lb or 1 rep most weeks. Or hanging knee raises if not strong enough yet."},{"name":"Dumbbell lunge","details":"2 x 10-15. Rest 2.5 min. Start at about 3 RIR. Stay at 2 sets. Add 5 lb or 1 rep most weeks."},{"name":"Dumbbell stiff-leg deadlift","details":"2 x 10-15. Rest 2.5 min. Start at about 3 RIR. Stay at 2 sets. Add 5 lb or 1 rep most weeks."}]},"friday":{"title":"Back, shoulders, arms","wb":[],"slots":[{"name":"Pull-up","details":"2 x 10-15. Rest 2.5 min. Start at about 3 RIR. Add 5 lb or 1 rep weekly. Add a set if it felt easy."},{"name":"Inverted row","details":"2 x 10-15. Rest 2.5 min. Start at about 3 RIR. Add 5 lb or 1 rep weekly. Add a set if it felt easy."},{"name":"Cable curl","details":"2 x 10-15. Rest 1.5 min. Start at about 3 RIR. Add 5 lb or 1 rep weekly. Add a set if it felt easy."},{"name":"Incline dumbbell curl","details":"2 x 10-15. Rest 1.5 min. Start at about 3 RIR. Add 5 lb or 1 rep weekly. Add a set if it felt easy."},{"name":"EZ bar skull crusher","details":"2 x 10-15. Rest 1.5 min. Start at about 3 RIR. Add 5 lb or 1 rep weekly. Add a set if it felt easy."},{"name":"Cable overhead triceps extension","details":"2 x 10-15. Rest 1.5 min. Start at about 3 RIR. Add 5 lb or 1 rep weekly. Add a set if it felt easy."},{"name":"Cable upright row","details":"2 x 10-15. Rest 2.5 min. Start at about 3 RIR. Add 5 lb or 1 rep weekly. Add a set if it felt easy."}]}},"dayCount":5},
  {"id":"pub_jn_shoulders_minmax","name":"Shoulder Work (Min-Max version)","origin":"published","author":"Jeff Nippard","sourceUrl":"https://www.youtube.com/watch?v=MT9ZeE5JJsI&t=265s","days":["monday","wednesday","friday"],"week":{"monday":{"title":"Shoulder work","wb":[],"slots":[{"name":"Incline barbell press","details":"2 x 6-8. Rest 2.5 min. Shoulder work only, not the full workout."},{"name":"Incline dumbbell Y-raise","details":"2 x 8-10. Rest 1.5 min."},{"name":"Cable rear delt fly","details":"2 x 8-10. Rest 1.5 min."}]},"wednesday":{"title":"Shoulder work","wb":[],"slots":[{"name":"Machine shoulder press","details":"2 x 6-8. Rest 2.5 min. Shoulder work only, not the full workout."},{"name":"High cable lateral raise","details":"2 x 8-10. Rest 1.5 min."},{"name":"Single-arm reverse pec deck","details":"2 x 8-10. Rest 1.5 min."}]},"friday":{"title":"Shoulder work","wb":[],"slots":[{"name":"Machine lateral raise","details":"2 x 6-8. Rest 1.5 min. Shoulder work only, not the full workout."},{"name":"Rope face pull","details":"2 x 8-10. Rest 1.5 min."}]}},"dayCount":3},
  {"id":"pub_jn_upper_musclememory","name":"Upper Body Workout (Muscle Memory video)","origin":"published","author":"Jeff Nippard","sourceUrl":"https://www.youtube.com/watch?v=FNMssiTT2B0&t=28s","days":["monday"],"week":{"monday":{"title":"Upper body workout","wb":[],"slots":[{"name":"Barbell bench press","details":"4 x 5. Rest 2.5 min. 82.5% of 1RM."},{"name":"Pull-up","details":"3 x 8. Rest 2.5 min. RPE 8. Weighted."},{"name":"Meadows row","details":"3 x 8. Rest 2.5 min. RPE 8."},{"name":"Machine shoulder press","details":"4 x 8. Rest 2.5 min. RPE 8."},{"name":"Egyptian lateral raise","details":"4 x 15. Rest 1.5 min. RPE 9."}]}},"dayCount":1},
  {"id":"pub_rp_hype_3day","name":"RP Hypertrophy 3 Day Full Body","origin":"published","author":"RP Strength (Jared Feather, IFBB Pro)","sourceUrl":"https://rpstrength.com/pages/hypertrophy-training-templates","days":["monday","wednesday","friday"],"week":{"monday":{"title":"Day 1","wb":[],"slots":[{"name":"Smith machine incline press","details":"3 x 6-10. Rest 2.5 min."},{"name":"Underhand lat pulldown","details":"3 x 10-15. Rest 2.5 min."},{"name":"Cable flexion row","details":"2 x 15-20. Rest 2.5 min."},{"name":"Cable upright row","details":"3 x 15-20. Rest 2.5 min."},{"name":"Walking lunge","details":"2 x 20-30. Rest 2.5 min."},{"name":"Cable triceps pushdown","details":"3 x 15-20. Rest 1.5 min."},{"name":"Cable curl","details":"3 x 15-20. Rest 1.5 min."}]},"wednesday":{"title":"Day 2","wb":[],"slots":[{"name":"Dumbbell lateral raise","details":"3 x 15-20. Rest 1.5 min."},{"name":"Hack squat","details":"3 x 5-10. Rest 2.5 min."},{"name":"Lying leg curl","details":"3 x 15-20. Rest 1.5 min."},{"name":"Deficit close-grip push-up","details":"2 x 10-20. Rest 2.5 min."},{"name":"Single-arm dumbbell row","details":"2 x 10-20. Rest 2.5 min."}]},"friday":{"title":"Day 3","wb":[],"slots":[{"name":"Stiff-leg deadlift","details":"2 x 5-8. Rest 2.5 min."},{"name":"Close-grip lat pulldown","details":"3 x 10-15. Rest 2.5 min."},{"name":"Incline dumbbell press","details":"3 x 10-15. Rest 2.5 min."},{"name":"Cable upright row","details":"3 x 20-30. Rest 2.5 min."},{"name":"Incline dumbbell curl","details":"3 x 10-15. Rest 1.5 min."},{"name":"Dumbbell skull crusher","details":"3 x 10-15. Rest 1.5 min."}]}},"dayCount":3},
  {"id":"pub_rp_hype_4day","name":"RP Hypertrophy 4 Day Upper/Lower","origin":"published","author":"RP Strength (Jared Feather, IFBB Pro)","sourceUrl":"https://rpstrength.com/pages/hypertrophy-training-templates","days":["monday","tuesday","thursday","friday"],"week":{"monday":{"title":"Day 1 - Upper A","wb":[],"slots":[{"name":"Smith machine incline press","details":"3 x 6-10. Rest 2.5 min."},{"name":"Underhand lat pulldown","details":"3 x 10-15. Rest 2.5 min."},{"name":"Cable flexion row","details":"2 x 15-20. Rest 2.5 min."},{"name":"Cable upright row","details":"3 x 15-20. Rest 2.5 min."},{"name":"Cable triceps pushdown","details":"3 x 15-20. Rest 1.5 min."},{"name":"Cable curl","details":"3 x 15-20. Rest 1.5 min."}]},"tuesday":{"title":"Day 2 - Lower A","wb":[],"slots":[{"name":"Hack squat","details":"3 x 5-10. Rest 2.5 min."},{"name":"Walking lunge","details":"2 x 20-30. Rest 2.5 min."},{"name":"Lying leg curl","details":"3 x 15-20. Rest 1.5 min."},{"name":"Standing calf raise","details":"3 x 10-15. Rest 1.5 min."}]},"thursday":{"title":"Day 3 - Upper B","wb":[],"slots":[{"name":"Incline dumbbell press","details":"3 x 10-15. Rest 2.5 min."},{"name":"Close-grip lat pulldown","details":"3 x 10-15. Rest 2.5 min."},{"name":"Single-arm dumbbell row","details":"2 x 10-10. Rest 2.5 min."},{"name":"Dumbbell lateral raise","details":"3 x 15-20. Rest 1.5 min."},{"name":"Incline dumbbell curl","details":"3 x 10-15. Rest 1.5 min."},{"name":"Dumbbell skull crusher","details":"3 x 10-15. Rest 1.5 min."}]},"friday":{"title":"Day 4 - Lower B","wb":[],"slots":[{"name":"Stiff-leg deadlift","details":"2 x 5-8. Rest 2.5 min."},{"name":"Leg press","details":"3 x 10-20. Rest 2.5 min."},{"name":"Lying leg curl","details":"2 x 10-15. Rest 1.5 min."},{"name":"Standing calf raise","details":"3 x 15-20. Rest 1.5 min."}]}},"dayCount":4},
  {"id":"pub_rp_wwt_3day","name":"RP Women's Weight Training 3 Day","origin":"published","author":"RP Strength","sourceUrl":"https://rpstrength.com/pages/wwt-training-template1","days":["monday","wednesday","friday"],"week":{"monday":{"title":"Day 1","wb":[],"slots":[{"name":"Seated leg curl","details":"2 x 10-15. Rest 1.5 min."},{"name":"Smith machine squat","details":"3 x 5-10. Rest 2.5 min."},{"name":"Machine hip thrust","details":"3 x 10-15. Rest 2.5 min."},{"name":"High incline dumbbell press","details":"2 x 8-12. Rest 2.5 min."},{"name":"Lat pulldown","details":"2 x 10-15. Rest 2.5 min."},{"name":"Rope face pull","details":"2 x 15-20. Rest 1.5 min."}]},"wednesday":{"title":"Day 2","wb":[],"slots":[{"name":"Bent-over dumbbell row","details":"2 x 15-20. Rest 2.5 min."},{"name":"Lat pulldown","details":"2 x 10-15. Rest 2.5 min."},{"name":"Dumbbell lateral raise","details":"3 x 15-20. Rest 1.5 min. Shown as Lateral Raise."},{"name":"Machine chest press","details":"2 x 8-12. Rest 2.5 min."},{"name":"Hip abduction machine","details":"2 x 15-20. Rest 1.5 min."}]},"friday":{"title":"Day 3","wb":[],"slots":[{"name":"Front-foot-elevated split squat","details":"2 x 8-12. Rest 2.5 min."},{"name":"Stiff-leg deadlift","details":"2 x 5-10. Rest 2.5 min."},{"name":"Leg press","details":"3 x 10-15. Rest 2.5 min."},{"name":"Cable upright row","details":"3 x 15-20. Rest 2.5 min."},{"name":"Machine shoulder press","details":"2 x 8-12. Rest 2.5 min."}]}},"dayCount":3},
  {"id":"pub_rp_wwt_5day","name":"RP Women's Weight Training 5 Day","origin":"published","author":"RP Strength","sourceUrl":"https://rpstrength.com/pages/wwt-training-template1","days":["monday","tuesday","wednesday","thursday","friday"],"week":{"monday":{"title":"Day 1 - Lower Body A","wb":[],"slots":[{"name":"Seated leg curl","details":"2 x 10-15. Rest 1.5 min."},{"name":"Smith machine squat","details":"3 x 5-10. Rest 2.5 min."},{"name":"Hip abduction machine","details":"2 x 15-20. Rest 1.5 min."},{"name":"Walking lunge","details":"2 x 15-20. Rest 2.5 min."},{"name":"Cable lateral raise","details":"3 x 15-20. Rest 1.5 min."}]},"tuesday":{"title":"Day 2 - Upper Body A","wb":[],"slots":[{"name":"Lat pulldown","details":"3 x 10-15. Rest 2.5 min."},{"name":"Chest-supported machine row","details":"2 x 15-20. Rest 2.5 min."},{"name":"Incline dumbbell press","details":"2 x 8-12. Rest 2.5 min."},{"name":"Incline dumbbell curl","details":"2 x 15-20. Rest 1.5 min."},{"name":"Dumbbell overhead triceps extension","details":"2 x 15-20. Rest 1.5 min. Shown as Overhead Triceps Extension."}]},"wednesday":{"title":"Day 3 - Lower Body B","wb":[],"slots":[{"name":"Front-foot-elevated split squat","details":"2 x 8-12. Rest 2.5 min."},{"name":"45-degree hyperextension","details":"2 x 10-15. Rest 2.5 min."},{"name":"Leg press","details":"3 x 12-20. Rest 2.5 min."},{"name":"Cable upright row","details":"3 x 15-20. Rest 2.5 min."},{"name":"Cable crunch","details":"2 x 10-15. Rest 1.5 min."}]},"thursday":{"title":"Day 4 - Upper Body B","wb":[],"slots":[{"name":"Machine shoulder press","details":"2 x 8-12. Rest 2.5 min."},{"name":"Machine chest press","details":"2 x 10-15. Rest 2.5 min."},{"name":"Rope straight-arm pulldown","details":"3 x 15-20. Rest 1.5 min."},{"name":"Bent-over dumbbell row","details":"2 x 15-20. Rest 2.5 min."},{"name":"Cable triceps pushdown","details":"2 x 15-20. Rest 1.5 min."},{"name":"Preacher curl machine","details":"2 x 15-20. Rest 1.5 min."}]},"friday":{"title":"Day 5 - Lower Body C","wb":[],"slots":[{"name":"Stiff-leg deadlift","details":"3 x 5-8. Rest 2.5 min."},{"name":"Machine hip thrust","details":"3 x 10-15. Rest 2.5 min."},{"name":"Walking lunge","details":"2 x 15-20. Rest 2.5 min."},{"name":"Rope face pull","details":"3 x 15-20. Rest 1.5 min."}]}},"dayCount":5}
];
const DAYN = d => d ? d[0].toUpperCase() + d.slice(1) : '';
const DAY3 = d => d ? d[0].toUpperCase() + d.slice(1, 3) : '';
const oneLine = t => String(t == null ? '' : t).replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
const clone = o => JSON.parse(JSON.stringify(o));
const bid = p => p + uid().replace(/-/g, '').slice(0, 10);
let blockDayMemo = {};
function defDetails(name, emph) {
  const c = catFind(name), comp = !!(c && (c.types || []).includes('compound'));
  return (emph ? '4' : '3') + (comp ? ' x 6-10. Rest 2.5 min.' : ' x 10-15. Rest 1.5 min.');
}
function blockDayMd(b) {
  let md = '## Block\n';
  DAYS.filter(d => (b.days || []).includes(d)).forEach(d => {
    const x = (b.week || {})[d] || {};
    md += '### ' + DAYN(d) + ': ' + (oneLine(x.title) || 'Block day') + '\n';
    const wb = (x.wb || []).filter(r => r && r.name);
    if (wb.length) md += 'Warm-up block:\n' + wb.map(r => '- ' + oneLine(r.name).replace(/:/g, ' ') + (r.details ? ': ' + oneLine(r.details) : '')).join('\n') + '\n';
    (x.slots || []).filter(sl => sl && sl.name).forEach((sl, i) => { md += (i + 1) + '. ' + oneLine(sl.name).replace(/:/g, ' ') + ': ' + (oneLine(sl.details) || defDetails(sl.name)) + '\n'; });
  });
  return md;
}
// The days of one week: a planner block's own week, else the program (program.md) for that week.
function daysFor(w) {
  const s = spanOf(w); if (!s.b || s.b.fromProgram) return P_.resolveDays(RAWDAYS, w);
  const k = s.b.id + '|' + h36(JSON.stringify([s.b.days, s.b.week]));
  if (!blockDayMemo[k]) { try { blockDayMemo[k] = oneArmDays(enrichR(P_.parseProgram(blockDayMd(s.b)), LIB)); } catch (e) { console.warn('block days', e); blockDayMemo[k] = {}; } }
  return blockDayMemo[k];
}
// ----- Block status, dates and names (all derived from logs and the planned weeks) -----
function sessDates() { const m = {}; (S.sessions || []).forEach(x => { if (x && x.day && x.date) m[x.day] = x.date; }); getQ().filter(x => x.profile === P && x.action === 'finish' && x.session).forEach(x => { m[x.session.day] = x.session.date; }); return m; }
function spanInfo(s, st) {
  st = st || wStatus(); const L = spanWorkouts(s, st);
  const inSpan = id => { const p = wParse(id); return !!p && p.w >= s.w0 && p.w < s.w0 + s.len; };
  let logged = false; try { logged = viewRows(true, true).some(r => inSpan(widOf(r))); } catch (e) {}
  const done = L.filter(x => x.st && x.st.state === 'done').length, skipped = L.filter(x => x.st && x.st.state === 'skipped').length;
  return { L, total: L.length, done, skipped, started: done + skipped > 0 || logged, complete: L.length > 0 && L.every(x => x.st), ended: !!(s.b && s.b.endedAt), discarded: !!(s.b && s.b.discarded) };
}
const ymd = d => d.toISOString().slice(0, 10);
const addDays = (iso, n) => { const t = new Date(iso + 'T12:00:00'); t.setDate(t.getDate() + n); return ymd(t); };
const slashD = iso => String(iso || '').replace(/-/g, '/');
function curSpan() { const nx = loggableId(), p = wParse(nx); return p ? spanOf(p.w) : spans()[spans().length - 1]; }
function activeSpan() { const s = curSpan(); return s && spanInfo(s).started && !spanInfo(s).ended && !spanInfo(s).complete ? s : null; }
function openCurrentProgress() { const s = activeSpan(); if (!s) return toast('No active block to modify.'); bpStack = []; bpOpen('prog', { w0: s.w0 }); }
function openCreateBlock() { bpStack = []; bpOpen('hub', {}); }
function spanDates(s, info) {
  info = info || spanInfo(s); const sd = sessDates();
  const ds = info.L.map(x => sd[x.id]).filter(Boolean).sort();
  let start = ds[0] || '', end = '';
  if (!start) { // not started: estimate from the next workout's week
    const nx = loggableId(), p = wParse(nx); const ahead = p ? Math.max(0, s.w0 - p.w) : 0;
    start = addDays(mondayOf(S.today), 7 * ahead + (p && s.w0 > p.w && wStatus()['W' + p.w + '-' + (trainDaysFor(p.w)[0] || 'monday')] ? 0 : 0));
  }
  if (info.complete || info.ended) end = ds[ds.length - 1] || (s.b && s.b.endedAt ? String(s.b.endedAt).slice(0, 10) : start);
  else { const done = info.L.filter(x => x.st).length, left = info.L.length - done; const wk = Math.ceil(left / Math.max(1, trainDaysFor(s.w0).length)); end = addDays(info.started ? mondayOf(S.today) : start, Math.max(0, wk * 7 - 3)); }
  return { start, end };
}
function blockMeta(s) {
  const info = spanInfo(s), dts = spanDates(s, info), tw = s.dl ? s.dl - 1 : s.len;
  const auto = 'Block starting ' + slashD(weekSunday(s.w0)); // start-week Sunday, not the first logged date and not the end date (Jack, Dec 6, 2026)
  const emph = s.b ? emphasisTxt(s.b.priorities) : '';
  const nd = trainDaysFor(s.w0).length;
  return { s, info, dts, name: (s.b && s.b.name) || auto, tw, weeksTxt: tw + (s.dl ? '+1' : '') + ' weeks', meta: nd + ' days' + (emph ? ' · ' + emph : '') + ' · ' + tw + (s.dl ? '+1' : '') + ' weeks' };
}
function namedSpans() { // block list order (newest first) with auto-name suffixes for collisions
  const nx = loggableId(), np = wParse(nx), cur = np ? spanOf(np.w) : null;
  const list = spans().filter(s => { if (s.b && s.b.discarded) return false; if (s.b) return true; const i = spanInfo(s); return i.started || (cur && s.w0 === cur.w0); });
  const ms = list.map(blockMeta), seen = {};
  ms.forEach(m => { const k = m.name; seen[k] = (seen[k] || 0) + 1; if (seen[k] > 1) m.name += ' (' + seen[k] + ')'; });
  return ms.reverse();
}
function emphasisTxt(pr) { const e = Object.keys(pr || {}).filter(g => pr[g] === 'emph'); return e.length ? e.join(' and ') + ' emphasis' : pr ? 'Balanced' : ''; }
// Where a new block goes: after the block in progress. If the next block has not started (no logs), the new block takes its place.
function nextSlot() {
  const cur = curSpan(); if (!cur) return { startWeek: 1, replace: null, now: true };
  const ci = spanInfo(cur);
  if (!ci.started) return { startWeek: cur.w0, replace: cur.b || null, now: true };
  const nxt = spanOf(cur.w0 + cur.len);
  return { startWeek: cur.w0 + cur.len, replace: nxt.b && !spanInfo(nxt).started ? nxt.b : null, now: false };
}
function plannedBlock() { const n = nextSlot(); return n.replace; }
function lastPastSpan() { // most recently finished block (completed or ended early, not discarded)
  const a = spans().filter(s => { if (s.b && s.b.discarded) return false; const i = spanInfo(s); return i.complete || i.ended; });
  return a[a.length - 1] || null;
}
function pastSources() { // for Based on a previous block: finished blocks, newest first, plus the block in progress
  const cur = curSpan(), out = [];
  spans().forEach(s => { if (s.b && s.b.discarded) return; const i = spanInfo(s); if (i.complete || i.ended || (cur && s.w0 === cur.w0 && i.started)) out.push(s); });
  return out.reverse();
}
// One week of a block as the app shows it (rest-of-block swaps, adds and removals applied), for copies and templates.
function snapshotWeek(s, w) {
  const sv = { viewId, dayKey, days }, out = { days: [], week: {} };
  try {
    days = daysFor(w); swapMemo = {};
    trainDaysFor(w).forEach(d => {
      if (!days[d]) return; setView('W' + w + '-' + d);
      const cs = cardsFor().filter(ex => !isStretch(ex) || true);
      out.days.push(d);
      out.week[d] = { title: days[d].title || '', wb: (days[d].wblock || []).map(r => ({ name: r.canonical || r.name, details: r.details || '' })),
        slots: cs.map(ex => ({ id: exRef(ex.canonical), name: ex.canonical, details: oneLine(ex.details || '') })) };
    });
  } finally { viewId = sv.viewId; dayKey = sv.dayKey; days = sv.days; swapMemo = {}; }
  return out;
}
const lastTrainWeek = s => s.w0 + (s.dl ? s.dl - 2 : s.len - 1);
// ----- Draft (phone only, one at a time, 7-day expiry) -----
const DK = () => (testOn() ? 'coach_bdraft_test_' : 'coach_bdraft_') + P;
function bpDraft() {
  const d = jget(DK(), null); if (!d) return null;
  if (d.expiresAt && Date.now() > Date.parse(d.expiresAt)) {
    LS.removeItem(DK()); jset(DK() + '_undo', d);
    toast('Your unsaved block draft was older than 7 days, so it was deleted.', 9000);
    try { const t = $('toast'), b = document.createElement('button'); b.type = 'button'; b.className = 'btn sec'; b.style.cssText = 'min-height:36px;margin:8px 0 0;font-size:15px'; b.textContent = 'Undo'; b.onclick = e => { e.stopPropagation(); const u = jget(DK() + '_undo', null); if (u) { u.expiresAt = new Date(Date.now() + BP_DRAFT_DAYS * 864e5).toISOString(); jset(DK(), u); LS.removeItem(DK() + '_undo'); hideToast(); bpRender(); } }; t.appendChild(b); } catch (e) {}
    return null;
  }
  return d;
}
function saveDraft(d) { d.updatedAt = new Date().toISOString(); jset(DK(), d); }
function newDraft(method, base) {
  const now = Date.now();
  const d = Object.assign({ v: 1, method, createdAt: new Date(now).toISOString(), expiresAt: new Date(now + BP_DRAFT_DAYS * 864e5).toISOString(), days: trainDays().slice(), week: {}, trainingWeeks: BP_DEF, priorities: null, equipTypes: null, gender: '' }, base || {});
  d.days = DAYS.filter(x => (d.days || []).includes(x)); d.days.forEach(x => { d.week[x] = d.week[x] || { title: '', slots: [], wb: [] }; });
  d.initial = clone({ days: d.days, week: d.week, trainingWeeks: d.trainingWeeks });
  saveDraft(d); return d;
}
const fmtDay = iso => iso ? new Date(String(iso).slice(0, 10) + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : '';
// ----- Ailments (settings scope 'ail'; generic, user-entered, never pre-seeded) -----
const AIL_AREAS = [['LowerBack', 'Lower back'], ['Knee', 'Knee'], ['Hip', 'Hip'], ['ShoulderJoint', 'Shoulder joint'], ['Elbow', 'Elbow'], ['Wrist', 'Wrist'], ['Neck', 'Neck']].concat((window.CoachMG || []).map(g => [g, g]));
// Generic area-to-movement library (spec 8.4). avoid = movements Recommend skips; prefer = safer kinds ranked higher; deemph = groups treated as Maintain.
const AIL_RULES = {
  LowerBack: { avoid: /deadlift|good morning|bent[- ]over|barbell row|pendlay|t-bar|back squat|barbell squat|front squat|hex bar squat|safety bar squat|hyperextension|back extension|clean|snatch/i, prefer: /chest[- ]supported|machine|seated|leg press|hack squat|leg extension|leg curl/i, deemph: [] },
  Knee: { avoid: /squat|lunge|split squat|step-?up|leg extension|jump|sissy|pistol|leg press/i, prefer: /leg curl|hip thrust|glute|romanian|pull-through|hip abduction|hip adduction/i, deemph: ['Quads'] },
  Hip: { avoid: /hip thrust|sumo|lunge|split squat|deep squat|good morning|hip adduction|hip abduction|step-?up/i, prefer: /machine|leg extension|leg curl/i, deemph: ['Glutes'] },
  ShoulderJoint: { avoid: /overhead press|military|shoulder press|upright row|behind the neck|\bdips?\b|barbell bench|incline barbell|pullover|snatch/i, prefer: /machine|cable lateral|neutral|landmine|face pull/i, deemph: ['Shoulders'] },
  Elbow: { avoid: /skull ?crusher|close[- ]grip|\bdips?\b|overhead (triceps|tricep) extension|chin-?up|preacher|barbell curl/i, prefer: /cable|rope|machine|hammer/i, deemph: ['Triceps', 'Biceps'] },
  Wrist: { avoid: /barbell curl|front squat|push-?up|wrist|barbell bench|clean|ez[- ]bar|reverse curl/i, prefer: /machine|cable|neutral|hammer|strap/i, deemph: ['Forearms'] },
  Neck: { avoid: /shrug|upright row|neck|overhead press|military|behind the neck|barbell squat|back squat/i, prefer: /machine|seated|chest[- ]supported/i, deemph: ['Traps'] }
};
const ailLabelOf = id => (AIL_AREAS.find(a => a[0] === id) || [id, id])[1];
function ailList() { return settingKeys('ail').map(k => { const r = jsonRecover(getSetting('ail', k)); return r.v && r.v.id ? r.v : null; }).filter(Boolean).sort((a, b) => String(b.addedAt || '').localeCompare(String(a.addedAt || ''))); }
const ailActive = () => ailList().filter(a => a.status === 'active');
function ailMovesFor(area) { // starting list of movements for an area: library rule, else the area's own muscle group (primary)
  const rule = AIL_RULES[area], cat = catalog().filter(c => !typOf(c).includes('stretch') && !typOf(c).includes('warm-up'));
  if (rule) return cat.filter(c => rule.avoid.test(c.name)).map(c => c.name);
  return cat.filter(c => grpOf(c) === area).map(c => c.name);
}
function avoidMap() { const m = new Map(); ailActive().forEach(a => (a.movements || []).concat(a.avoidExtra || []).forEach(n => { const k = P_.norm(n); if (!m.has(k)) m.set(k, a.label || ailLabelOf((a.areas || [])[0])); })); return m; }
function aggravates(name, am) { am = am || avoidMap(); const c = catFind(name); return am.get(P_.norm(name)) || (c ? am.get(P_.norm(c.name)) : null) || null; }
function deemphGroups() { const g = new Set(); ailActive().forEach(a => (a.areas || []).forEach(ar => { if ((window.CoachMG || []).includes(ar)) g.add(ar); ((AIL_RULES[ar] || {}).deemph || []).forEach(x => g.add(x)); })); return g; }
// ----- Recommend (deterministic, local data only) -----
const ALL_ET = (window.CoachEquipTypes || []).slice();
const ET_CHIP = { barbell: 'Barbell', hexbar: 'Hex bar', ez: 'EZ bar', smith: 'Smith machine', dumbbell: 'Dumbbell', cable: 'Cable', machine: 'Stack machine', machine_plate: 'Plate-loaded machine', machine_assisted: 'Assisted machine', bodyweight: 'Bodyweight', bodyweight_loadable: 'Weighted bodyweight', band: 'Band', other: 'Other' };
function recommendFor(muscle, d, dayName, opt) {
  opt = opt || {}; const am = avoidMap(), et = d && d.equipTypes && d.equipTypes.length ? new Set(d.equipTypes) : null;
  const onDay = new Set(((d.week[dayName] || {}).slots || []).map(sl => P_.norm(sl.name)).filter(Boolean)); (opt.except ? [P_.norm(opt.except)] : []).forEach(x => onDay.delete(x));
  const inWeek = new Set(); Object.values(d.week || {}).forEach(x => (x.slots || []).forEach(sl => sl.name && inWeek.add(P_.norm(sl.name))));
  const prefer = ailActive().map(a => (a.areas || []).map(ar => (AIL_RULES[ar] || {}).prefer).filter(Boolean)).flat();
  const firstOfGroup = opt.first;
  const RG = c => { try { return (window.CoachRegionsOf(c) || []).filter(r => r[1] === 1).map(r => r[0]); } catch (e) { return []; } };
  const like = opt.like ? catFind(opt.like) || { name: opt.like } : null, likeR = like ? RG(like) : [], likeT = like ? typOf(like) : '';
  const sim = c => !like ? 0 : (RG(c).some(r => likeR.includes(r)) ? 4 : 0) + (likeT && /compound/.test(likeT) === /compound/.test(typOf(c)) ? 2 : 0);
  return catalog().filter(c => grpOf(c) === muscle && !typOf(c).includes('stretch') && !typOf(c).includes('warm-up') && !onDay.has(P_.norm(c.name)) && !aggravates(c.name, am) && (!et || et.has(window.CoachEquipType(c))))
    .map(c => ({ c, sc: (lastDone(c) ? 3 : 0) + (c.mine ? 2 : 0) + (prefer.some(re => re.test(c.name)) ? 2 : 0) + (firstOfGroup ? (typOf(c).includes('compound') ? 2 : 0) : (typOf(c).includes('isolation') ? 1 : 0)) - (inWeek.has(P_.norm(c.name)) ? 2 : 0) + sim(c) }))
    .sort((a, b) => b.sc - a.sc || a.c.name.localeCompare(b.c.name)).map(x => x.c);
}
function fillSlots(d, replace) {
  let filled = 0, stuck = [];
  d.days.forEach(day => {
    const x = d.week[day]; if (!x) return; const seen = {};
    (x.slots || []).forEach(sl => {
      const g = sl.muscle || (sl.name ? grpOf(catFind(sl.name) || { name: sl.name }) : ''); if (!g) return;
      const first = !seen[g]; seen[g] = true;
      if (sl.name && !replace) return;
      const r = recommendFor(g, d, day, { except: replace ? sl.name : '', first })[0];
      if (!r) { if (!sl.name) { sl.why = 'No match for ' + g + ' with your equipment and ailments. Pick one by hand or change the filters.'; stuck.push(DAY3(day) + ' ' + g); } return; }
      sl.name = r.name; sl.muscle = g; sl.details = sl.details && replace ? sl.details : defDetails(r.name, (d.priorities || {})[g] === 'emph'); delete sl.why; filled++;
    });
  });
  return { filled, stuck };
}
// ----- Wizard: day layouts by day count (muscle slots, filled by Recommend) -----
const DAYTYPE = {
  push: { title: 'Push: chest, shoulders and triceps', mg: ['Chest', 'Chest', 'Shoulders', 'Shoulders', 'Triceps', 'Triceps'] },
  pull: { title: 'Pull: back and biceps', mg: ['Back', 'Back', 'Back', 'Traps', 'Biceps', 'Biceps'] },
  legs: { title: 'Legs and abs', mg: ['Quads', 'Hamstrings', 'Quads', 'Glutes', 'Calves', 'Abs'] },
  upper: { title: 'Upper body', mg: ['Chest', 'Back', 'Shoulders', 'Back', 'Chest', 'Biceps', 'Triceps'] },
  lower: { title: 'Lower body and abs', mg: ['Quads', 'Hamstrings', 'Glutes', 'Quads', 'Calves', 'Abs'] },
  full: { title: 'Full body', mg: ['Quads', 'Chest', 'Back', 'Hamstrings', 'Shoulders', 'Biceps', 'Triceps'] }
};
const SPLITS = { 1: ['full'], 2: ['full', 'full'], 3: ['push', 'pull', 'legs'], 4: ['upper', 'lower', 'upper', 'lower'], 5: ['upper', 'lower', 'push', 'pull', 'legs'], 6: ['push', 'pull', 'legs', 'push', 'pull', 'legs'], 7: ['push', 'pull', 'legs', 'upper', 'lower', 'push', 'pull'] };
const REC_DAYS = { 1: ['monday'], 2: ['monday', 'thursday'], 3: ['monday', 'wednesday', 'friday'], 4: ['monday', 'tuesday', 'thursday', 'friday'], 5: DAYS.slice(0, 5), 6: DAYS.slice(0, 6), 7: DAYS.slice() };
function buildWeekFromWizard(d) {
  const pr = d.priorities || {}, dm = deemphGroups(), types = SPLITS[d.days.length] || SPLITS[5];
  d.week = {};
  d.days.forEach((day, i) => {
    const t = DAYTYPE[types[i % types.length]]; let mg = t.mg.slice();
    const tier = g => dm.has(g) ? 'maint' : (pr[g] || 'grow');
    // Maintain: one slot per day. Emphasize: one extra slot on days that already train it.
    const out = []; mg.forEach(g => { if (tier(g) === 'maint' && out.includes(g)) return; out.push(g); });
    [...new Set(mg)].forEach(g => { if (tier(g) === 'emph') out.splice(out.lastIndexOf(g) + 1, 0, g); });
    d.week[day] = { title: t.title, wb: [], slots: out.map(g => ({ muscle: g, name: '', details: '' })) };
  });
  d.ailmentIdsAtCreate = ailActive().map(a => a.id);
}
// ----- Window, navigation (each screen owns one back-button entry) -----
let bpStack = [], bpDay = null, bpTplF = { src: 'all', days: 0, q: '' }, bpWiz = null, bpSrc = null, bpAutoT = 0;
function bpOpen(scr, arg) {
  if (!S) return;
  $('bpw').classList.add('open');
  bpStack.push({ scr, arg: arg || {} });
  const n = bpStack.length; pushLayer('bp' + n, () => { bpStack.pop(); if (bpStack.length) bpRender(); else bpHide(); });
  bpRender(); $('bpb').scrollTop = 0;
}
function bpBack() { const n = bpStack.length; if (!n) return; popLayer('bp' + n); bpStack.pop(); if (bpStack.length) { bpRender(); } else bpHide(); }
function bpReplace(scr, arg) { if (!bpStack.length) return bpOpen(scr, arg); bpStack[bpStack.length - 1] = { scr, arg: arg || {} }; bpRender(); $('bpb').scrollTop = 0; }
// Wait for pending history moves (a closed dialog's history.back) before the next one, so two moves never overlap and overshoot.
function bpAfterPops(fn) { let t = 0; const go = () => { if (ignorePop && t++ < 40) return setTimeout(go, 25); fn(); }; go(); }
function bpCloseAll(then) { // closes the planner window at once; then() runs after its history entries are gone
  let n = 0; while (layers.length && /^bp\d+$/.test(layers[layers.length - 1].name)) { if (layers.pop().pushed !== false) n++; }
  bpStack = []; bpHide();
  bpAfterPops(() => { if (n) { ignorePop++; history.go(-n); } if (then) bpAfterPops(then); });
}
function bpTop() { return bpStack[bpStack.length - 1] || { scr: 'hub', arg: {} }; }
function bpRender() {
  const t = bpTop(); let h = '', title = '';
  try {
    const R = BP_SCREENS[t.scr] || BP_SCREENS.hub; const o = R(t.arg); title = o.title; h = o.html;
  } catch (e) { console.warn('planner', e); title = 'Create a training block'; h = '<div class="empty">Something went wrong here: ' + esc(e.message || e) + '</div>'; }
  $('bph').textContent = title; $('bpb').innerHTML = h; $('bpbk').hidden = bpStack.length < 2;
  if (t.scr === 'board') enableBoardDrag();
}
const bpBtn = (act, label, cls, extra) => '<button type="button" class="btn ' + (cls || '') + '" data-bp="' + act + '"' + (extra || '') + '>' + label + '</button>';
const bpNote = t => '<p class="s2 bpnote">' + t + '</p>';
function wlcHTML(n, opt) {
  opt = opt || {}; const lng = n > 6;
  return '<div class="bpwl" role="group" aria-label="Block length"><button type="button" class="bpst" data-bp="wl:-1" aria-label="One fewer training week"' + (opt.minusOff ? ' disabled' : '') + '>&minus;</button>' +
    '<div class="bpwlt" aria-live="polite"><b>' + n + ' training week' + (n===1?'':'s') + ' + 1 deload week</b><span class="s2">' + (lng ? 'Longer than usual (usual is 4 to 6)' : 'Usual range (4 to 6)') + ' · ' + (n + 1) + ' weeks in all</span></div>' +
    '<button type="button" class="bpst" data-bp="wl:1" aria-label="One more training week"' + (opt.plusOff ? ' disabled' : '') + '>+</button></div>' + (opt.note ? bpNote(opt.note) : '');
}
function startTxt(ns) { ns = ns || nextSlot(); if (ns.now) return 'This block starts with your next workout.'; return 'This block starts after your current block ends, at week ' + ns.startWeek + '.'; }
function blockNameOf(s) { const m = namedSpans().find(x => x.s.w0 === s.w0); return (m && m.name) || blockMeta(s).name; }
function pastBlocks() { // finished or ended early, not discarded
  return spans().filter(s => { if (s.b && s.b.discarded) return false; const i = spanInfo(s); return i.complete || i.ended; }).reverse();
}
function queueHTML() {
  const ns = nextSlot(), cur = curSpan(), ci = cur && spanInfo(cur);
  const active = ci && ci.started && !ci.ended && !ci.complete;
  if (!cur || !active) return '<p class="bpqueue">This block starts with your next workout.</p>';
  const name = blockNameOf(cur), nx = loggableId(), p = wParse(nx);
  const here = p && p.w >= cur.w0 && p.w < cur.w0 + cur.len;
  const k = here ? p.w - cur.w0 + 1 : 1;
  const weekBit = (cur.dl && k === cur.dl) ? ('the deload week of ' + name) : ('week ' + k + ' of ' + name);
  let h = '<p class="bpqueue">You\'re in ' + esc(weekBit) + '. A new block will start after this one ends, at week ' + ns.startWeek + '. Want it sooner? <button type="button" class="bqlink" data-bp="end:' + cur.w0 + '">End the current block</button> first.</p>';
  const pb = plannedBlock();
  if (pb) {
    const ps = spans().find(z => z.b && z.b.id === pb.id);
    const pn = ps ? blockNameOf(ps) : 'a block';
    h += '<p class="bpqueue">You already have ' + esc(pn) + ' lined up next, and a new one would replace it.</p>';
  }
  return h;
}
// ----- Screens -----
const BP_SCREENS = {
  hub(a) {
    const d = bpDraft(), last = lastPastSpan(), srcs = pastSources();
    let h = queueHTML();
    if (a.auto) h += '<div class="bpcard bpdone"><b>Block complete. Nice work.</b><div class="s2">Pick how to set up your next block.</div></div>';
    if (d) h += '<div class="bpcard bpdraft"><b>You have a draft</b><div class="s2">Deleted automatically on ' + esc(fmtDay(d.expiresAt)) + '. Resume it or discard it before starting another.</div><div class="bprow">' + bpBtn('resume', 'Resume', '') + bpBtn('discard', 'Discard', 'sec') + '</div></div>';
    const row = (k, t, sub, on) => on ? '<button type="button" class="bpm" data-bp="m:' + k + '"><b>' + t + '</b><span class="s2">' + sub + '</span></button>' : ''; // v179: hidden when unavailable
    h += row('tpl', '1. Pick a template', 'Start from a week you saved or a published program.', true) +
      row('scratch', '2. Build it yourself', 'Pick your days, then add exercises.', true) +
      row('wiz', '3. Block builder', 'Answer six quick questions. The app lays out the week.', true) +
      row('prev', '4. Based on a previous block', 'Start from a block you liked and adjust it.', srcs.length > 0 || pastBlocks().length > 0) +
      row('repeat', '5. Repeat previous block', last ? 'Copy ' + esc(blockMeta(last).name) + ' as is.' : '', !!last);
    return { title: 'Create a training block', html: h };
  },
  days(a) {
    const sel = a.sel || (a.sel = trainDays().slice());
    let h = '<p>Which days will you train?</p><div class="chips2 bpdays">' + DAYS.map(d => '<button type="button" data-bp="tday:' + d + '" class="' + (sel.includes(d) ? 'on' : '') + '" aria-pressed="' + sel.includes(d) + '">' + DAY3(d) + '</button>').join('') + '</div>';
    h += bpNote(sel.length + (sel.length === 1 ? ' day' : ' days') + ' a week. Workouts still go in order, not by calendar date.');
    h += bpBtn('daysnext', 'Next', '', sel.length ? '' : ' disabled') + (sel.length ? '' : bpNote('Pick at least one day.'));
    return { title: 'Build it yourself', html: h };
  },
  wiz(a) { return wizScreen(a); },
  prev() {
    const cur = curSpan(), ci = cur && spanInfo(cur);
    const showCur = ci && ci.started && !ci.complete && !ci.ended;
    const past = pastBlocks();
    const card = (sp, tag) => { const m = blockMeta(sp); return '<button type="button" class="bpcard" data-bp="prevpick:' + sp.w0 + '"><b class="bpname">' + esc(m.name) + '</b><span class="s2">' + esc(m.meta) + (tag ? ' · ' + tag : '') + '</span></button>'; };
    let h = '<p>Pick the block to start from.</p>';
    if (showCur) h += card(cur, 'current block');
    if (past.length) h += '<div class="hm">Past blocks</div>' + past.map(sp => card(sp, sp.b && sp.b.endedAt && !spanInfo(sp).complete ? 'ended early' : '')).join('');
    if (!showCur && !past.length) h += bpNote('No past blocks to copy yet.');
    return { title: 'Based on a previous block', html: h };
  },
  prevchoice(a) {
    const s = spanOf(a.w0), m = blockMeta(s);
    const h = '<p>Copy of <b>' + esc(m.name) + '</b> is ready. Want to adjust anything?</p>' + bpBtn('prevuse', 'Use as is') + bpBtn('prevadj', 'Adjust', 'sec') + bpNote('Adjust walks through the block builder questions with your copy filled in.');
    return { title: 'Based on a previous block', html: h };
  },
  board() { return boardScreen(); },
  prog(a) { return progScreen(a); },
  tpl(a) { return tplScreen(a); },
  tplprev(a) { return tplPrevScreen(a); },
  ail() { return ailScreen(); },
  ailedit(a) { return ailEditScreen(a); }
};
function weekLine(s) {
  const nx = loggableId(), p = wParse(nx), tw = s.dl ? s.dl - 1 : s.len;
  if (!p || p.w < s.w0 || p.w >= s.w0 + s.len) return tw + ' training weeks' + (s.dl ? ' + 1 deload week' : '');
  const k = p.w - s.w0 + 1;
  return s.dl && k === s.dl ? 'This is the deload week (week ' + k + ').' : 'Week ' + k + ' of ' + tw + ' training weeks.' + (s.dl ? ' Deload is week ' + s.dl + '.' : '');
}
// ----- Wizard (6 steps, Back keeps answers) -----
const WIZ_STEPS = ['Days', 'About you', 'Exercise types', 'Muscle priorities', 'Are these still bothering you?', 'Block length'];
function wizScreen(a) {
  const d = bpDraft(); if (!d) return { title: 'Block builder', html: bpNote('This draft is gone. Start again from Create a training block.') };
  const st = a.step || 1; let h = '<div class="s2 bpstep">Step ' + st + ' of 6 · ' + WIZ_STEPS[st - 1] + '</div>', ok = true, why = '';
  if (st === 1) {
    h += '<p>How many days a week, and which days?</p><div class="chips2 bpdays">' + DAYS.map(x => '<button type="button" data-bp="wday:' + x + '" class="' + (d.days.includes(x) ? 'on' : '') + '" aria-pressed="' + d.days.includes(x) + '">' + DAY3(x) + '</button>').join('') + '</div>' +
      bpNote(d.days.length + (d.days.length === 1 ? ' day' : ' days') + ' a week.') + bpBtn('wrecdays', 'Use recommended days for ' + Math.max(1, d.days.length) + (d.days.length === 1 ? ' day' : ' days'), 'sec');
    ok = d.days.length > 0; why = 'Pick at least one day.';
  } else if (st === 2) {
    h += '<p>Gender</p><div class="chips2">' + [['male', 'Male'], ['female', 'Female'], ['', 'Prefer not to say']].map(g => '<button type="button" data-bp="wgen:' + g[0] + '" class="' + ((d.gender || '') === g[0] ? 'on' : '') + '">' + g[1] + '</button>').join('') + '</div>' + bpNote('Only a hint for filtering. It never hides or blocks a template.');
  } else if (st === 3) {
    const on = d.equipTypes || ALL_ET;
    h += '<p>Which exercise types do you want available?</p><div class="chips2">' + ALL_ET.map(t => '<button type="button" data-bp="weq:' + t + '" class="' + (on.includes(t) ? 'on' : '') + '" aria-pressed="' + on.includes(t) + '">' + esc(ET_CHIP[t] || t) + '</button>').join('') + '</div>' + bpNote('Stack machines use a weight stack and pin. Plate-loaded machines take plates.');
    ok = on.length > 0; why = 'Pick at least one type.';
  } else if (st === 4) {
    const pr = d.priorities || {}, dm = deemphGroups();
    h += '<p>Set each muscle group: Emphasize, Grow or Maintain.</p>' + bpNote('Emphasize at most two for a lean bulk. Groups with an active ailment are treated as Maintain.') +
      (window.CoachMG || []).map(g => { const v = pr[g] || 'grow'; return '<div class="bpprio"><span>' + esc(g) + (dm.has(g) ? ' <small class="s2">(ailment)</small>' : '') + '</span><div class="seg">' + [['emph', 'Emphasize'], ['grow', 'Grow'], ['maint', 'Maintain']].map(o => '<button type="button" data-bp="wpr:' + g + ':' + o[0] + '" class="' + (v === o[0] ? 'on' : '') + '">' + o[1] + '</button>').join('') + '</div></div>'; }).join('');
  } else if (st === 5) {
    const act = ailActive();
    h += '<p>Are these still bothering you?</p>' + (act.length ? act.map(x => '<label class="bpchk"><input type="checkbox" checked data-bp="wail:' + esc(x.id) + '"> <span><b>' + esc(x.label || ailLabelOf((x.areas || [])[0])) + '</b><br><span class="s2">' + esc([ailLabelOf((x.areas || [])[0]), x.side && x.side !== 'none' ? x.side : '', x.severity].filter(Boolean).join(' · ')) + '</span></span></label>').join('') + bpNote('Uncheck one to clear it everywhere.') : bpNote('Nothing is on your ailments list.')) +
      bpBtn('ail', 'Open the Ailments page to add or edit', 'sec') + bpNote('Not medical advice. Ailments only steer which exercises get recommended.');
  } else {
    h += '<p>How long is the block?</p>' + wlcHTML(d.trainingWeeks) + bpNote('A deload is always planned as the last week.');
  }
  h += '<div class="bprow">' + (st > 1 ? bpBtn('wback', 'Back', 'sec') : '') + bpBtn(st < 6 ? 'wnext' : 'wdone', st < 6 ? 'Next' : 'Build my week', '', ok ? '' : ' disabled') + '</div>' + (ok ? '' : bpNote(why));
  return { title: a.adjust ? 'Adjust your copy' : 'Block builder', html: h };
}
// ----- Board -----

function saveBoardOrder(list) {
  const d = bpDraft(); if (!d || !bpDay) return;
  const sl = slotsOf(d, bpDay);
  const next = [...list.querySelectorAll('.bpslot')].map(el => sl[+el.dataset.i]).filter(Boolean);
  if (next.length !== sl.length) return;
  d.week[bpDay].slots = next; saveDraft(d);
  const sc = $('bpb'), y = sc.scrollTop;
  setTimeout(() => { bpRender(); sc.scrollTop = y; }, DRAG_ANIM + 40);
}
function enableBoardDrag() {
  const list = $('bpb').querySelector('.bpslots'); if (!list) return;
  enableDrag(list, { itemSel: '.bpslot', handleSel: '.bpsh', scroller: $('bpb'), collapse: false, ignoreSel: '.menu-btn, .bpsa', idOf: el => el.dataset.i, onSave: saveBoardOrder, onIdle: bpRender });
}
function bpHide() { $('bpw').classList.remove('open'); const main = $('main'); if (main) enableDrag(main); const wb = $('wblock'); if (wb) enableWbDrag(wb); }
function boardScreen() {
  const d = bpDraft(); if (!d) return { title: 'Block board', html: bpNote('This draft is gone. Start again from Create a training block.') + bpBtn('hub', 'Create a training block') };
  if (!bpDay || !d.days.includes(bpDay)) bpDay = d.days[0] || null;
  const am = avoidMap();
  let h = '<div class="bptop"><span class="s2">' + esc(startTxt(d.editId ? { startWeek: (blockRecs().find(b => b.id === d.editId) || {}).startWeek, now: false } : null)) + '</span><button type="button" class="bpmenu" data-bp="bmenu" aria-label="Board menu">&#8942;</button></div>';
  h += wlcHTML(d.trainingWeeks);
  h += '<div class="bptabs" role="tablist">' + d.days.map(x => { const n = ((d.week[x] || {}).slots || []).filter(s => s.name).length; return '<button type="button" role="tab" aria-selected="' + (x === bpDay) + '" class="' + (x === bpDay ? 'on' : '') + '" data-bp="bday:' + x + '">' + DAY3(x) + '<small>' + n + '</small></button>'; }).join('') + '<button type="button" data-bp="bdays" aria-label="Add or remove days">+ / &minus;</button></div>';
  if (!bpDay) h += bpNote('No training days yet. Use + / − to add days.');
  else {
    const x = d.week[bpDay] || (d.week[bpDay] = { title: '', slots: [], wb: [] });
    h += '<button type="button" class="bpdt" data-bp="btitle">' + esc(DAYN(bpDay)) + ': ' + esc(x.title || 'tap to name this day') + '</button>';
    if ((x.wb || []).length) h += '<div class="s2">Warm-up block: ' + esc(x.wb.map(r => r.name).join(', ')) + '</div>';
    const sl = x.slots || [];
    h += sl.length ? '<ol class="bpslots">' + sl.map((s, i) => {
      const ag = s.name ? aggravates(s.name, am) : null;
      return '<li class="bpslot" data-i="' + i + '"><div class="bpsh"><span class="grip" aria-label="Drag to reorder">&#8801;</span><div class="bpsm">' + (s.name ? '<button type="button" class="bpsn" data-bp="srep:' + i + '"><b>' + esc(dispName(s.name)) + '</b></button><button type="button" class="bpsd" data-bp="sdet:' + i + '">' + esc(s.details || defDetails(s.name)) + '</button>' : '<button type="button" class="bpchoose" data-bp="srep:' + i + '">Choose an exercise' + (s.muscle ? ' (' + esc(s.muscle) + ')' : '') + '</button>') +
        (s.why ? '<div class="warn">' + esc(s.why) + '</div>' : '') + (ag ? '<div class="warn">&#9888; May aggravate: ' + esc(ag) + '</div>' : '') + '</div></div>' +
        '<div class="bpsa"><button type="button" data-bp="sdel:' + i + '" aria-label="Remove">&times;</button></div></li>';
    }).join('') + '</ol>' : bpNote('No exercises on ' + DAYN(bpDay) + ' yet.');
    h += bpBtn('sadd', 'Add exercise', 'sec');
    if (d.days.some(y => ((d.week[y] || {}).slots || []).some(s => !s.name))) h += bpBtn('autofill', 'Autofill empty slots', 'sec');
  }
  const bad = d.days.filter(y => !((d.week[y] || {}).slots || []).some(s => s.name)), empt = d.days.some(y => ((d.week[y] || {}).slots || []).some(s => !s.name));
  const why = !d.days.length ? 'Add at least one training day.' : bad.length ? 'Every day needs at least one exercise: ' + bad.map(DAYN).join(', ') + '.' : (d.trainingWeeks < BP_MIN || d.trainingWeeks > BP_MAX) ? 'Pick 4 to 12 training weeks.' : '';
  h += '<div class="bpcreate">' + (why ? '<p class="warn" id="bpwhy">' + esc(why) + '</p>' : empt ? bpNote('Empty slots are left out when you create the block.') : '') + bpBtn('create', d.editId ? 'Save changes' : 'Create block', '', why ? ' disabled aria-describedby="bpwhy"' : '') +
    (d.editId ? bpBtn('delplanned', 'Delete this planned block', 'sec') : '') + '</div>';
  return { title: d.editId ? 'Up next: block board' : 'Block board', html: h };
}
// ----- Progress -----
function progHead(s) {
  const m = blockMeta(s), info = m.info, nx = loggableId(), np = wParse(nx);
  const here = np && np.w >= s.w0 && np.w < s.w0 + s.len;
  const tw = s.tw || (s.dl ? Math.max(1, s.dl - 1) : s.len);
  const nd = trainDaysFor(s.w0).length, days = nd + (nd === 1 ? ' day' : ' days');
  let mid;
  if (here) {
    const k = np.w - s.w0 + 1;
    mid = (s.dl && k === s.dl) ? 'This is the deload week (week ' + k + ')' : ('Week ' + k + ' of ' + tw + (s.dl ? ' · Deload week ' + s.dl : ''));
  } else if (info.complete) mid = 'Finished';
  else if (info.ended) mid = 'Ended early';
  else mid = 'Planned. Starts at Week ' + s.w0 + (s.dl ? ' · Deload week ' + s.dl : '');
  return m.name + ' · ' + mid + ' · ' + days;
}
function reachedTrainWeek(s) {
  const info = spanInfo(s), nx = wParse(loggableId());
  const inBlock = nx && nx.w >= s.w0 && nx.w < s.w0 + s.len;
  const r = Math.max(0,
    ...info.L.filter(x => x.st && !(s.dl && x.w - s.w0 + 1 === s.dl)).map(x => x.w - s.w0 + 1),
    inBlock && !isDeload(nx.w) ? nx.w - s.w0 + 1 : 0);
  return Math.max(1, r);
}
function progScreen(a) {
  const s = spans().find(x => x.w0 === a.w0) || spanOf(a.w0), info = spanInfo(s);
  const nx = loggableId(), np = wParse(nx), here = np && np.w >= s.w0 && np.w < s.w0 + s.len;
  const dl = info.L.filter(x => s.dl && x.w - s.w0 + 1 === s.dl);
  let h = '<p class="bpstat">' + esc(progHead(s)) + '</p>';
  if ((here || info.started) && !info.ended && !info.complete) h += bpBtn('end:' + s.w0, 'End block', 'sec');
  if (info.started || here) h += bpBtn('savetpl:' + s.w0, 'Save a week as a template', 'sec');
  if ((here || info.started) && !info.ended && !info.complete) {
    const curW = here ? np.w - s.w0 + 1 : 0, inDl = s.dl && curW === s.dl, dlStarted = dl.some(x => x.st);
    const minTw = reachedTrainWeek(s);
    h += '<div class="hm">Block length</div>' + wlcHTML(s.tw, { minusOff: s.tw <= minTw });
    if (inDl && !dlStarted) h += bpBtn('skipdl', 'Skip the deload and keep training', 'sec');
  }
  return { title: 'Block progress', html: h };
}
// ----- Templates -----
function tplList() { return settingKeys('tpl').map(k => { const r = jsonRecover(getSetting('tpl', k)); return r.v && r.v.id && r.v.week ? r.v : null; }).filter(Boolean).sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || ''))); }
function tplScreen(a) {
  const f = bpTplF, q = P_.norm(f.q || '');
  const yours = tplList().map(t => Object.assign({ origin: 'user_saved' }, t)), pub = PUBLISHED_TEMPLATES.filter(t => !t.trainingWeeks || t.trainingWeeks <= 12);
  let list = (f.src === 'yours' ? [] : pub).concat(f.src === 'pub' ? [] : yours);
  if (f.days) list = list.filter(t => (t.days || []).length === f.days);
  if (q) list = list.filter(t => P_.norm(t.name + ' ' + (t.author || '')).includes(q));
  let h = '<div class="seg bpseg">' + [['all', 'All'], ['yours', 'Yours'], ['pub', 'Published']].map(x => '<button type="button" data-bp="tf:' + x[0] + '" class="' + (f.src === x[0] ? 'on' : '') + '">' + x[1] + '</button>').join('') + '</div>' +
    '<div class="chips2 bpdays"><button type="button" data-bp="tfd:0" class="' + (!f.days ? 'on' : '') + '">Any days</button>' + [2, 3, 4, 5, 6].map(n => '<button type="button" data-bp="tfd:' + n + '" class="' + (f.days === n ? 'on' : '') + '">' + n + ' days</button>').join('') + '</div>' +
    '<input type="search" id="bptq" placeholder="Search templates" value="' + esc(f.q || '') + '" aria-label="Search templates">';
  h += list.length ? list.map(t => '<button type="button" class="bpcard" data-bp="tprev:' + esc(t.id) + '"><b class="bpname">' + esc(t.name) + '</b><span class="s2">' + (t.origin === 'published' ? 'By ' + esc(t.author || '') + ' · ' : 'Yours · ') + (t.days || []).length + ((t.days || []).length === 1 ? ' day' : ' days') + (t.trainingWeeks ? ' · suggested ' + t.trainingWeeks + ' training weeks' : '') + '</span>' + (t.sourceUrl ? '<span class="s2 bpurl">' + esc(t.sourceUrl) + '</span>' : '') + '</button>').join('') : '';
  if (f.src !== 'yours' && !pub.length) h += '<div class="bpcard"><b>Published</b><div class="s2">No published templates yet. Coach adds real, freely published programs, each credited with its author and source link, in a later update. Coach never makes these up.</div></div>';
  if (f.src !== 'pub' && !yours.length) h += '<div class="bpcard"><b>Yours</b><div class="s2">Weeks you save from a block show up here. Use Save as template on the block board or on the block progress screen.</div></div>';
  else if (!list.length) h += bpNote('No templates match. Clear the search or filters.');
  return { title: a.pick ? 'Pick a template' : 'Templates', html: h };
}
function tplById(id) { return tplList().find(t => t.id === id) || PUBLISHED_TEMPLATES.find(t => t.id === id) || null; }
function tplPrevScreen(a) {
  const t = tplById(a.id); if (!t) return { title: 'Template', html: bpNote('This template is gone.') };
  let h = '<h4 class="bpname">' + esc(t.name) + '</h4>' + (t.origin === 'published' ? '<div class="s2">By ' + esc(t.author || '') + '</div><div class="s2 bpurl"><a href="' + esc(t.sourceUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(t.sourceUrl) + '</a></div>' : '<div class="s2">Saved by you' + (t.createdAt ? ' on ' + esc(fmtDay(t.createdAt)) : '') + '</div>');
  h += (t.days || []).map(d => { const x = t.week[d] || {}; return '<div class="bpcard"><b>' + DAYN(d) + (x.title ? ': ' + esc(x.title) : '') + '</b><ol>' + (x.slots || []).map(s => '<li>' + esc(dispName(s.name)) + ' <span class="s2">' + esc(s.details || '') + '</span></li>').join('') + '</ol></div>'; }).join('');
  h += bpBtn('tuse:' + esc(t.id), 'Use this template');
  if (t.origin !== 'published') h += '<div class="bprow">' + bpBtn('tren:' + esc(t.id), 'Rename', 'sec') + bpBtn('tdel:' + esc(t.id), 'Delete', 'sec') + '</div>';
  return { title: 'Template preview', html: h };
}
async function saveTemplateFrom(wk, suggestName) {
  const name = await askBox({ title: 'Save as template', body: 'Name this template. It saves one week (days and exercises), not the whole block.', input: 'Template name', value: suggestName || '', ok: 'Save template' });
  if (name == null) return; const nm = oneLine(name); if (!nm) return toast('A template needs a name.');
  const t = { id: bid('t'), name: nm, origin: 'user_saved', days: wk.days, week: {}, dayCount: wk.days.length, createdAt: new Date().toISOString() };
  wk.days.forEach(d => { const x = wk.week[d] || {}; t.week[d] = { title: x.title || '', wb: x.wb || [], slots: (x.slots || []).filter(s => s.name).map(s => ({ id: s.id || exRef(s.name), name: s.name, details: s.details || '' })) }; });
  if (putJSON('tpl', t.id, t, { what: 'template' })) toast('Saved "' + nm + '" to your templates.');
}
// ----- Ailments page -----
function ailScreen() {
  const all = ailList(), act = all.filter(a => a.status === 'active'), old = all.filter(a => a.status !== 'active');
  const card = x => '<div class="bpcard"><b>' + esc(x.label || ailLabelOf((x.areas || [])[0])) + '</b><div class="s2">' + esc([ailLabelOf((x.areas || [])[0]), x.side && x.side !== 'none' ? x.side : '', x.severity, (x.movements || []).length + ' movements to avoid'].filter(Boolean).join(' · ')) + '</div>' +
    '<label class="bpchk"><input type="checkbox" data-bp="ailtog:' + esc(x.id) + '"' + (x.status === 'active' ? ' checked' : '') + '> Still bothering me</label><div class="bprow">' + bpBtn('ailed:' + esc(x.id), 'Edit', 'sec') + (x.status === 'active' ? bpBtn('ailoff:' + esc(x.id), 'Not bothering me now', 'sec') : '') + '</div></div>';
  let h = bpNote('Not medical advice. This list only steers which exercises the app recommends. It does not diagnose or treat anything. Follow your doctor or physical therapist on rehab.');
  h += act.length ? act.map(card).join('') : '<div class="bpcard"><b>Nothing is bothering you right now.</b><div class="s2">Add something when it comes up. Recommendations will steer around it.</div></div>';
  h += bpBtn('ailnew', 'Add an ailment');
  if (old.length) h += '<details class="bppast"><summary>Past ailments (' + old.length + ')</summary>' + old.map(card).join('') + '</details>';
  return { title: 'Ailments', html: h };
}
function ailEditScreen(a) {
  const x = a.form || (a.form = a.id ? clone(ailList().find(y => y.id === a.id) || {}) : { areas: [], side: 'none', severity: 'mild', status: 'active', movements: null, label: '' });
  const area = (x.areas || [])[0] || '';
  if (area && x.movements == null) x.movements = ailMovesFor(area);
  let h = bpNote('Not medical advice. This only steers exercise choices.');
  h += '<p>Body area</p><div class="chips2">' + AIL_AREAS.map(ar => '<button type="button" data-bp="aarea:' + ar[0] + '" class="' + (area === ar[0] ? 'on' : '') + '">' + esc(ar[1]) + '</button>').join('') + '</div>';
  h += '<p>Side</p><div class="seg">' + [['left', 'Left'], ['right', 'Right'], ['both', 'Both'], ['none', 'Not sure']].map(o => '<button type="button" data-bp="aside:' + o[0] + '" class="' + ((x.side || 'none') === o[0] ? 'on' : '') + '">' + o[1] + '</button>').join('') + '</div>';
  h += '<label class="bplab">Short label<input type="text" id="bpalab" value="' + esc(x.label || '') + '" placeholder="For example: Sore right shoulder"></label>';
  h += '<p>How bad is it?</p><div class="seg">' + [['mild', 'Mild'], ['moderate', 'Moderate'], ['severe', 'Severe']].map(o => '<button type="button" data-bp="asev:' + o[0] + '" class="' + ((x.severity || 'mild') === o[0] ? 'on' : '') + '">' + o[1] + '</button>').join('') + '</div>';
  h += '<label class="bpchk"><input type="checkbox" id="bpaact"' + (x.status !== 'cleared' ? ' checked' : '') + '> Still bothering me</label>';
  if (area) {
    const cand = [...new Set(ailMovesFor(area).concat(x.movements || []))].sort();
    h += '<p>Movements it affects</p>' + bpNote('Checked movements are left out of recommendations. You can still add them by hand after a warning.') +
      (cand.length ? '<div class="bpmoves">' + cand.map(n => '<label class="bpchk"><input type="checkbox" data-bp="amove:' + esc(n) + '"' + ((x.movements || []).includes(n) ? ' checked' : '') + '> ' + esc(n) + '</label>').join('') + '</div>' : bpNote('No library movements for this area.'));
  }
  h += '<label class="bplab">Notes<textarea id="bpanote" rows="2">' + esc(x.notes || '') + '</textarea></label>';
  h += bpBtn('asave', 'Save', '', area ? '' : ' disabled') + (area ? '' : bpNote('Pick a body area first.')) + (a.id ? bpBtn('adel', 'Delete this ailment', 'sec') : '');
  return { title: a.id ? 'Edit ailment' : 'Add an ailment', html: h };
}
// ----- Actions -----
function bpReadBoardDraft() { return bpDraft(); }
function slotsOf(d, day) { const x = d.week[day] || (d.week[day] = { title: '', slots: [], wb: [] }); x.slots = x.slots || []; return x.slots; }
function draftFromWeek(method, wk, extra) {
  return newDraft(method, Object.assign({ days: wk.days.slice(), week: clone(wk.week) }, extra || {}));
}
async function bpStartMethod(k) {
  const d = bpDraft();
  if (d) { const v = await choose({ title: 'You have a draft', body: 'Only one draft at a time. Discard it and start over?', options: [{ v: 'resume', label: 'Resume my draft', cls: '' }, { v: 'discard', label: 'Discard it and start over', cls: 'sec' }] }); if (!v) return; if (v === 'resume') return bpResume(); LS.removeItem(DK()); }
  if (k === 'tpl') return bpOpen('tpl', { pick: true });
  if (k === 'scratch') return bpOpen('days', {});
  if (k === 'wiz') { newDraft('wizard', { priorities: {}, equipTypes: null }); return bpOpen('wiz', { step: 1 }); }
  if (k === 'prev') return bpOpen('prev', {});
  if (k === 'repeat') {
    const s = lastPastSpan(); if (!s) return toast('There is no finished block to repeat yet.');
    const wk = snapshotWeek(s, lastTrainWeek(s));
    draftFromWeek('repeat', wk, { trainingWeeks: Math.max(BP_MIN, Math.min(BP_MAX, s.dl ? s.dl - 1 : s.len)), srcW0: s.w0, priorities: s.b ? s.b.priorities || null : null, equipTypes: s.b ? s.b.equipTypes || null : null, gender: s.b ? s.b.gender || '' : '' });
    bpDay = null; return bpOpen('board', {});
  }
}
function bpResume() { const d = bpDraft(); if (!d) return bpRender(); bpDay = null; if (d.wizStep) return bpOpen('wiz', { step: d.wizStep, adjust: d.method === 'previous' }); return bpOpen('board', {}); }
function bpWlChange(dir) {
  const t = bpTop();
  if (t.scr === 'prog') return progLen(t.arg.w0, dir);
  const d = bpDraft(); if (!d) return; const n = d.trainingWeeks + dir;
  if (n > BP_MAX) return toast(BP_MAXMSG); if (n < BP_MIN) return toast(BP_MINMSG);
  d.trainingWeeks = n; saveDraft(d); bpRender();
}
// Turn a Coach-made (legacy) block into a planner record so it can be ended or resized, without changing profile.meso or logged sets.
// fromProgram keeps its weeks coming from the program Coach wrote, so remaining workouts do not switch to a one-week snapshot.
function adoptSpan(s) {
  if (!s) return null; if (s.b) return clone(s.b);
  const tw = s.dl ? Math.max(1, s.dl - 1) : Math.max(1, s.len);
  const b = { id: bid('b'), startWeek: s.w0, trainingWeeks: tw, days: trainDaysFor(s.w0).slice(), week: {}, source: 'coach', fromProgram: true, createdAt: new Date().toISOString() };
  return bpPutBlock(b) ? b : null;
}
function shiftLaterBlocks(oldEnd, newEnd) { // later planner blocks move so they still start the week after this one
  const delta = newEnd - oldEnd; if (!delta) return;
  blockRecs().forEach(b => {
    if (b.startWeek > oldEnd) {
      const b2 = clone(b); b2.startWeek = b.startWeek + delta; b2.updatedAt = new Date().toISOString();
      putJSON('blocks', b2.id, b2, { what: 'training block' });
    }
  });
  spanMemo = null; blockDayMemo = {};
}
function progLen(w0, dir) {
  let s = spans().find(x => x.w0 === w0); if (!s) return;
  if (!adoptSpan(s)) return; s = spans().find(x => x.w0 === w0); if (!s || !s.b) return;
  const oldEnd = s.w0 + s.len - 1, b = clone(s.b), n = (+b.trainingWeeks || 6) + dir;
  if (n > BP_MAX) return toast(BP_MAXMSG);
  const minTw = reachedTrainWeek(s);
  if (dir < 0 && n < minTw) return; // minus is disabled at the week under way; no toast
  if (n < 1) return;
  b.trainingWeeks = n; b.updatedAt = new Date().toISOString();
  if (!bpPutBlock(b)) return;
  shiftLaterBlocks(oldEnd, s.w0 + n); // n training weeks + 1 deload: last week is w0+n
  sig = ''; try { applyState(S, true); } catch (e) {}
  bpRender(); toast(n + ' training week' + (n===1?'':'s') + ' + 1 deload week.');
}
function bpPutBlock(b) { const ok = putJSON('blocks', b.id, b, { what: 'training block' }); spanMemo = null; blockDayMemo = {}; if (ok) { sig = ''; try { applyState(S, true); } catch (e) {} } return ok; }
async function bpCreate() {
  const d = bpDraft(); if (!d) return;
  const week = {}; d.days.forEach(x => { const w = d.week[x] || {}; week[x] = { title: oneLine(w.title) || '', wb: (w.wb || []).filter(r => r && r.name), slots: (w.slots || []).filter(s => s.name).map(s => ({ name: s.name, details: oneLine(s.details) || defDetails(s.name, (d.priorities || {})[s.muscle] === 'emph') })) }; });
  if (d.editId) {
    const old = blockRecs().find(b => b.id === d.editId); if (!old) { toast('That planned block is gone.'); LS.removeItem(DK()); return bpCloseAll(); }
    const s = spans().find(x => x.b && x.b.id === old.id); if (s && spanInfo(s).started) return toast('That block has already started, so it cannot be changed here.');
    const b = Object.assign(clone(old), { days: d.days.slice(), week, trainingWeeks: d.trainingWeeks, priorities: d.priorities || old.priorities || null, equipTypes: d.equipTypes || old.equipTypes || null, updatedAt: new Date().toISOString() });
    if (!bpPutBlock(b)) return; LS.removeItem(DK()); bpCloseAll(); return toast('Saved your changes to the block up next.');
  }
  const ns = nextSlot();
  if (ns.replace) { const ok = await askBox({ title: 'Replace the block up next?', body: 'You already have a block planned to start at Week ' + ns.startWeek + '. The new one takes its place.', ok: 'Replace it' }); if (!ok) return; }
  const b = { id: bid('b'), startWeek: ns.startWeek, trainingWeeks: d.trainingWeeks, days: d.days.slice(), week, source: d.method, sourceRef: d.srcW0 || d.tplId || null, priorities: d.priorities || null, equipTypes: d.equipTypes || null, gender: d.gender || '', ailmentIdsAtCreate: ailActive().map(a => a.id), createdAt: new Date().toISOString() };
  if (ns.replace) putSetting('blocks', ns.replace.id, '');
  if (!bpPutBlock(b)) return;
  LS.removeItem(DK()); bpCloseAll();
  toast(ns.now ? 'Block created. It starts with your next workout.' : 'Block created. It starts after your current block, at Week ' + ns.startWeek + '.', 8000);
}
async function bpEnd(w0) {
  let s = spans().find(x => x.w0 === w0); if (!s) return;
  const info = spanInfo(s);
  if (!info.started) { if (s.b && (await askBox({ title: 'Delete this planned block?', body: 'It has not started, so nothing is logged in it.', ok: 'Delete it', danger: true }))) { putSetting('blocks', s.b.id, ''); spanMemo = null; sig = ''; applyState(S, true); bpCloseAll(); } return; }
  if (!adoptSpan(s)) return; s = spans().find(x => x.w0 === w0); if (!s || !s.b) return;
  const wk1 = info.L.filter(x => x.w === s.w0), wk1done = wk1.length && wk1.every(x => x.st);
  let keep = true;
  if (!wk1done) { const v = await choose({ title: 'Keep as a block or discard?', body: 'Week 1 is not finished. Discard removes this block from your list. Logged sets stay in your history either way.', options: [{ v: 'discard', label: 'Discard', cls: '' }, { v: 'keep', label: 'Keep as a block', cls: 'sec' }] }); if (!v) return; keep = v === 'keep'; }
  const v = await choose({ title: 'End this block now?', body: 'This ends the block now, even mid-week. A deload is not needed when you end early. Sets you logged are kept. Days not done yet are cancelled.', options: [{ v: 'new', label: 'End and start new', cls: '' }, { v: 'end', label: 'End block', cls: 'sec' }] });
  if (!v) return;
  const b = clone(s.b), nx = loggableId(), np = wParse(nx), inside = np && np.w >= s.w0 && np.w < s.w0 + s.len;
  const cut = inside ? nx : null; let endW = s.w0 + s.len - 1;
  if (cut) { const cw = np.w, used = info.L.some(x => x.w === cw && x.st) || viewRows(true, true).some(r => { const p = wParse(widOf(r)); return p && p.w === cw; }); endW = used ? cw : cw - 1; }
  const oldEnd = s.w0 + s.len - 1;
  b.endedAt = new Date().toISOString(); b.cut = cut; b.endWeek = Math.max(s.w0, endW); if (!keep) b.discarded = true;
  if (!bpPutBlock(b)) return;
  shiftLaterBlocks(oldEnd, b.endWeek);
  sig = ''; try { applyState(S, true); } catch (e) {}
  const nx2 = loggableId(); if (nx2 && viewId !== nx2) { try { openWorkout(nx2); } catch (e) {} } // the cancelled days are gone; show the next real workout
  if (v !== 'new') {
    // Keep the planner closed. bpMaybeAuto would otherwise reopen Create about 800ms later with a "Block complete" card, which is the wrong message after an early end.
    try { clearTimeout(bpAutoT); const p2 = wParse(loggableId()); if (p2) sessionStorage.setItem('coach_bhub_' + P + '_' + spanOf(p2.w).w0, '1'); } catch (e) {}
  }
  bpCloseAll(() => { if (v === 'new') bpOpen('hub', {}); });
  toast(keep ? 'Block ended. Your logged sets are kept.' : 'Block discarded. Your logged sets stay in your history.');
}
function openBoardPicker(mode, i) {
  const d = bpDraft(); if (!d || !bpDay) return;
  const sl = mode === 'rep' ? slotsOf(d, bpDay)[i] : null;
  bpPickCtx = { mode, i, day: bpDay };
  rMode = mode === 'rep' ? 'boardrep' : 'board'; rScope = 'workout'; rReason = 'board';
  const cur = sl && sl.name ? catFind(sl.name) : null;
  rEx = { canonical: sl && sl.name ? sl.name : 'block board', name: sl && sl.name ? sl.name : '', note: {}, muscles: cur ? cur.muscles : '', rest_muscle: cur ? cur.rest_muscle : '', types: cur ? cur.types : [] };
  $('rh').textContent = mode === 'rep' ? (sl && sl.name ? 'Replace ' + sl.name : 'Choose an exercise' + (sl && sl.muscle ? ' (' + sl.muscle + ')' : '')) : 'Add exercise to ' + DAYN(bpDay);
  $('rscope').style.display = $('rscope').previousElementSibling.style.display = 'none';
  $('rreason').style.display = $('rreason').previousElementSibling.style.display = 'none';
  const g = sl ? (sl.muscle || (cur ? grpOf(cur) : '')) : '';
  const eq = d.equipTypes && d.equipTypes.length && d.equipTypes.length < ALL_ET.length ? [...new Set(d.equipTypes.map(t => window.CoachEquipLabel(t)))] : [];
  $('rq').value = ''; $('rundo').style.display = 'none'; rSel = []; rF = { mg: g ? [g] : [], eq, ty: [], done: false };
  const rec = g ? recommendFor(g, d, bpDay, { except: sl && sl.name }).slice(0, 4) : [];
  $('rlist').innerHTML = rec.length ? '<label>Recommended</label>' + rec.map(c => resItem(c, curInfo(rEx))).join('') : '';
  rRender();
  $('repl').classList.add('open'); pushLayer('repl', () => $('repl').classList.remove('open'));
  requestAnimationFrame(() => { $('repl').querySelector('.in').scrollTop = 0; });
}
let bpPickCtx = null;
function bpExcl() { const d = bpDraft(); if (!d || !bpPickCtx) return new Set(); return new Set(slotsOf(d, bpPickCtx.day).map(s => P_.norm(s.name)).filter(Boolean)); }
async function bpPicked(items) {
  const d = bpDraft(), c0 = bpPickCtx; if (!d || !c0) return closeRepl();
  const am = avoidMap(), names = items.map(it => { const c = catFind(it.name); return c ? c.name : it.name.replace(/^./, x => x.toUpperCase()); });
  const bad = names.map(n => [n, aggravates(n, am)]).filter(x => x[1]);
  if (bad.length && !(await askBox({ title: 'This may aggravate ' + bad[0][1], body: bad.map(x => x[0]).join(', ') + (bad.length > 1 ? ' may' : ' may') + ' aggravate ' + bad.map(x => x[1]).filter((v, i, a) => a.indexOf(v) === i).join(' and ') + '. Add it anyway?', ok: 'Add it anyway' }))) return;
  const sl = slotsOf(d, c0.day);
  if (c0.mode === 'rep') { const s = sl[c0.i]; if (s) { const prevName = s.name; s.name = names[0]; if (!s.muscle) s.muscle = grpOf(catFind(names[0]) || { name: names[0] }); if (!prevName || !s.details) s.details = defDetails(names[0], (d.priorities || {})[s.muscle] === 'emph'); delete s.why; } }
  else names.forEach(n => { if (!sl.some(s => sameEx(s.name, n))) sl.push({ id: exRef(n), name: n, muscle: grpOf(catFind(n) || { name: n }), details: defDetails(n) }); });
  saveDraft(d); closeRepl(); bpRender();
}
async function boardMenu() {
  const d = bpDraft(); if (!d) return;
  const v = await choose({ title: 'Board menu', options: [{ v: 'auto', label: 'Autofill empty slots' }, { v: 'recrep', label: 'Recommend: replace existing exercises' }, { v: 'days', label: 'Add or remove days' }, { v: 'recdays', label: 'Use recommended days' }, { v: 'prio', label: 'Muscle priorities' }, { v: 'tpl', label: 'Save as template' }, { v: 'clear', label: 'Clear the board' }, { v: 'reset', label: 'Reset to how it started' }] });
  if (!v) return;
  if (v === 'auto') return bpAutofill(false);
  if (v === 'recrep') { if (!(await askBox({ title: 'Replace existing exercises?', body: 'Recommend picks new exercises for every slot, using your equipment, priorities and ailments. Sets and reps stay.', ok: 'Replace them' }))) return; return bpAutofill(true); }
  if (v === 'days') return bpManageDays();
  if (v === 'recdays') { const n = Math.max(1, d.days.length), to = REC_DAYS[n] || d.days, wk = {}; d.days.forEach((x, i) => { wk[to[i]] = d.week[x]; }); d.days = to.slice(); d.week = wk; bpDay = d.days[0]; saveDraft(d); bpRender(); return toast('Days set to ' + to.map(DAY3).join(', ') + '.'); }
  if (v === 'prio') { d.wizStep = 4; saveDraft(d); return bpOpen('wiz', { step: 4, single: true }); }
  if (v === 'tpl') return saveTemplateFrom({ days: d.days, week: d.week });
  if (v === 'clear') { if (!(await askBox({ title: 'Clear the board?', body: 'Removes every exercise from every day. Templates and past blocks are not touched.', ok: 'Clear', danger: true }))) return; d.days.forEach(x => { slotsOf(d, x).length = 0; }); saveDraft(d); return bpRender(); }
  if (v === 'reset') { if (!(await askBox({ title: 'Reset the board?', body: 'Goes back to how the board looked right after setup, before your edits. Templates and past blocks are not touched.', ok: 'Reset' }))) return; const i = clone(d.initial || {}); d.days = i.days || d.days; d.week = i.week || d.week; d.trainingWeeks = i.trainingWeeks || d.trainingWeeks; saveDraft(d); bpDay = null; return bpRender(); }
}
function bpAutofill(replace) { const d = bpDraft(); if (!d) return; const r = fillSlots(d, replace); saveDraft(d); bpRender(); toast(r.filled ? (replace ? 'Replaced ' : 'Filled ') + r.filled + (r.filled === 1 ? ' slot.' : ' slots.') + (r.stuck.length ? ' Some slots have no safe match; see the notes.' : '') : r.stuck.length ? 'No safe match for ' + r.stuck.join(', ') + '. Pick by hand.' : 'Nothing to fill.'); }
async function bpManageDays() {
  const d = bpDraft(); if (!d) return; const sel = d.days.slice();
  await choose({ title: 'Training days', body: 'Tap days to add or remove them, then close this window.', options: DAYS.map(x => ({ v: x, label: DAYN(x), cls: sel.includes(x) ? '' : 'sec' })), keep: v => { const i = sel.indexOf(v); if (i >= 0) sel.splice(i, 1); else sel.push(v); } });
  const gone = d.days.filter(x => !sel.includes(x) && slotsOf(d, x).some(s => s.name));
  if (gone.length && !(await askBox({ title: 'Remove ' + gone.map(DAYN).join(', ') + '?', body: 'The exercises on ' + (gone.length > 1 ? 'those days' : 'that day') + ' are removed from this draft.', ok: 'Remove', danger: true }))) return bpRender();
  d.days = DAYS.filter(x => sel.includes(x)); d.days.forEach(x => { d.week[x] = d.week[x] || { title: '', slots: [], wb: [] }; }); Object.keys(d.week).forEach(x => { if (!d.days.includes(x)) delete d.week[x]; });
  saveDraft(d); bpRender();
}
// Click handling for the whole planner window
async function bpClick(e) {
  const b = e.target.closest('[data-bp]'); if (!b || b.disabled) return;
  const v = b.dataset.bp, [k, x, y] = v.split(':'), t = bpTop(), d = bpDraft();
  switch (k) {
    case 'hub': return bpOpen('hub', {});
    case 'resume': return bpResume();
    case 'discard': if (await askBox({ title: 'Discard your draft?', body: 'The unsaved block draft is deleted.', ok: 'Discard', danger: true })) { LS.removeItem(DK()); bpRender(); } return;
    case 'm': return bpStartMethod(x);
    case 'tpl': return bpOpen('tpl', {});
    case 'ail': return bpOpen('ail', {});
    case 'prog': return bpOpen('prog', { w0: +x });
    case 'end': return bpEnd(+x);
    case 'editnext': { const pb = plannedBlock(); if (!pb) return bpRender(); if (d && !(await askBox({ title: 'Replace your draft?', body: 'Opening the block up next replaces your unsaved draft.', ok: 'Open it' }))) return; newDraft('edit', { editId: pb.id, days: pb.days, week: clone(pb.week), trainingWeeks: pb.trainingWeeks, priorities: pb.priorities || null, equipTypes: pb.equipTypes || null, gender: pb.gender || '' }); bpDay = null; return bpOpen('board', {}); }
    case 'tday': { const s = t.arg.sel, i = s.indexOf(x); if (i >= 0) s.splice(i, 1); else s.push(x); t.arg.sel = DAYS.filter(z => s.includes(z)); return bpRender(); }
    case 'daysnext': newDraft('scratch', { days: t.arg.sel.slice() }); bpDay = null; return bpReplace('board', {});
    case 'prevpick': return bpOpen('prevchoice', { w0: +x });
    case 'prevuse': case 'prevadj': {
      const s = spanOf(t.arg.w0), wk = snapshotWeek(s, lastTrainWeek(s));
      draftFromWeek('previous', wk, { trainingWeeks: Math.max(BP_MIN, Math.min(BP_MAX, s.dl ? s.dl - 1 : s.len)), srcW0: s.w0, priorities: s.b ? s.b.priorities || null : null, equipTypes: s.b ? s.b.equipTypes || null : null, gender: s.b ? s.b.gender || '' : '' });
      bpDay = null; return k === 'prevuse' ? bpReplace('board', {}) : bpReplace('wiz', { step: 1, adjust: true });
    }
    case 'wday': { const i = d.days.indexOf(x); if (i >= 0) d.days.splice(i, 1); else d.days.push(x); d.days = DAYS.filter(z => d.days.includes(z)); saveDraft(d); return bpRender(); }
    case 'wrecdays': { const n = Math.max(1, d.days.length); d.days = (REC_DAYS[n] || REC_DAYS[5]).slice(); saveDraft(d); return bpRender(); }
    case 'wgen': d.gender = x || ''; saveDraft(d); return bpRender();
    case 'weq': { const on = (d.equipTypes || ALL_ET).slice(), i = on.indexOf(x); if (i >= 0) on.splice(i, 1); else on.push(x); d.equipTypes = ALL_ET.filter(z => on.includes(z)); saveDraft(d); return bpRender(); }
    case 'wpr': { const pr = d.priorities || (d.priorities = {}); if (y === 'emph' && pr[x] !== 'emph' && Object.values(pr).filter(z => z === 'emph').length >= 2) return toast('Pick at most two muscle groups to emphasize. Prioritizing everything is the same as no emphasis.'); pr[x] = y; saveDraft(d); return bpRender(); }
    case 'wail': { const a = ailList().find(z => z.id === x); if (a && !b.checked) { a.status = 'cleared'; a.clearedAt = new Date().toISOString(); putJSON('ail', a.id, a, { what: 'ailment' }); toast('Cleared ' + (a.label || 'that ailment') + ' everywhere.'); bpRender(); } else if (b.checked && a) { a.status = 'active'; a.clearedAt = null; putJSON('ail', a.id, a, { what: 'ailment' }); } return; }
    case 'wback': if (t.arg.single) return bpBack(); t.arg.step = Math.max(1, (t.arg.step || 1) - 1); d.wizStep = t.arg.step; saveDraft(d); bpRender(); $('bpb').scrollTop = 0; return;
    case 'wnext': if (t.arg.single) { delete d.wizStep; saveDraft(d); return bpBack(); } t.arg.step = Math.min(6, (t.arg.step || 1) + 1); d.wizStep = t.arg.step; saveDraft(d); bpRender(); $('bpb').scrollTop = 0; return;
    case 'wdone': {
      delete d.wizStep;
      if (t.arg.adjust) { d.days.forEach(z => { d.week[z] = d.week[z] || { title: '', slots: [], wb: [] }; }); Object.keys(d.week).forEach(z => { if (!d.days.includes(z)) delete d.week[z]; }); }
      else buildWeekFromWizard(d);
      d.initial = clone({ days: d.days, week: d.week, trainingWeeks: d.trainingWeeks }); saveDraft(d); bpDay = null; return bpReplace('board', {});
    }
    case 'wl': return bpWlChange(+x);
    case 'bday': bpDay = x; return bpRender();
    case 'bdays': return bpManageDays();
    case 'bmenu': return boardMenu();
    case 'btitle': { const w = d.week[bpDay]; const nt = await askBox({ title: DAYN(bpDay) + ' name', input: 'For example: Chest and triceps', value: w.title || '', ok: 'Save' }); if (nt == null) return; w.title = oneLine(nt); saveDraft(d); return bpRender(); }
    case 'sadd': return openBoardPicker('add');
    case 'srep': return openBoardPicker('rep', +x);
    case 'sdet': { const s = slotsOf(d, bpDay)[+x]; const nt = await askBox({ title: s.name, body: 'Sets, reps and rest, like: 3 x 8-12. Rest 2 min. You can add "True failure" or "Last set: myo-reps".', value: s.details || defDetails(s.name), ok: 'Save' }); if (nt == null) return; s.details = oneLine(nt); saveDraft(d); return bpRender(); }
    case 'sdel': { const sl = slotsOf(d, bpDay); sl.splice(+x, 1); saveDraft(d); return bpRender(); }
    case 'autofill': return bpAutofill(false);
    case 'create': return bpCreate();
    case 'delplanned': { const pb = blockRecs().find(z => z.id === d.editId); if (!pb) return; if (!(await askBox({ title: 'Delete the block up next?', body: 'It has not started. Your current block is not touched.', ok: 'Delete it', danger: true }))) return; putSetting('blocks', pb.id, ''); spanMemo = null; LS.removeItem(DK()); sig = ''; applyState(S, true); bpCloseAll(); return toast('Deleted the block up next.'); }
    case 'cont': { const nx = loggableId(); bpCloseAll(() => openWorkout(nx)); return; }
    case 'skipday': { const nx = loggableId(); bpCloseAll(() => { openWorkout(nx); skipWorkout(); }); return; }
    case 'cal': bpCloseAll(openCal); return;
    case 'savetpl': {
      const s = spans().find(z => z.w0 === +x); if (!s) return;
      const opts = []; for (let w = s.w0; w < s.w0 + s.len; w++) opts.push({ v: String(w), label: s.dl && w - s.w0 + 1 === s.dl ? 'Deload week' : 'Week ' + (w - s.w0 + 1) });
      const pick = await choose({ title: 'Which week?', body: 'A template is one week. Pick the week to save.', options: opts }); if (!pick) return;
      return saveTemplateFrom(snapshotWeek(s, +pick));
    }
    case 'skipdl': { let s = spans().find(z => z.w0 === t.arg.w0); if (!s) return; if (!adoptSpan(s)) return; s = spans().find(z => z.w0 === t.arg.w0); if (!s || !s.b) return; if (s.tw >= BP_MAX) return toast(BP_MAXMSG); if (!(await askBox({ title: 'Skip the deload?', body: 'This week becomes training week ' + (s.tw + 1) + '. The deload moves to the end. The maximum is 12 training weeks.', ok: 'Keep training' }))) return; return progLen(s.w0, 1); }
    case 'tf': bpTplF.src = x; return bpRender();
    case 'tfd': bpTplF.days = +x; return bpRender();
    case 'tprev': return bpOpen('tplprev', { id: x, pick: true });
    case 'tuse': {
      const tp = tplById(x); if (!tp) return;
      if (d && !(await askBox({ title: 'Replace your draft?', body: 'Using this template replaces your unsaved draft.', ok: 'Use template' }))) return;
      newDraft('template', { days: tp.days.slice(), week: clone(tp.week), trainingWeeks: Math.max(BP_MIN, Math.min(BP_MAX, tp.trainingWeeks || BP_DEF)), tplId: tp.id });
      bpDay = null; return bpOpen('board', {});
    }
    case 'tren': { const tp = tplById(x); const nn = await askBox({ title: 'Rename template', input: 'Template name', value: tp.name, ok: 'Save' }); if (nn == null || !oneLine(nn)) return; tp.name = oneLine(nn); tp.updatedAt = new Date().toISOString(); putJSON('tpl', tp.id, tp, { what: 'template' }); return bpRender(); }
    case 'tdel': { const tp = tplById(x); if (!(await askBox({ title: 'Delete "' + tp.name + '"?', body: 'Removes this template. Blocks you made from it are not touched.', ok: 'Delete', danger: true }))) return; putSetting('tpl', tp.id, ''); return bpBack(); }
    case 'ailnew': return bpOpen('ailedit', {});
    case 'ailed': return bpOpen('ailedit', { id: x });
    case 'ailtog': case 'ailoff': { const a = ailList().find(z => z.id === x); if (!a) return; const on = k === 'ailtog' ? b.checked : false; a.status = on ? 'active' : 'cleared'; a.clearedAt = on ? null : new Date().toISOString(); putJSON('ail', a.id, a, { what: 'ailment' }); bpRender(); return toast(on ? 'Marked as still bothering you.' : 'Cleared. It no longer affects recommendations.'); }
    case 'aarea': { const f = t.arg.form; ailFormSync(f); f.areas = [x]; f.movements = ailMovesFor(x); return bpRender(); }
    case 'aside': { const f = t.arg.form; ailFormSync(f); f.side = x; return bpRender(); }
    case 'asev': { const f = t.arg.form; ailFormSync(f); f.severity = x; return bpRender(); }
    case 'amove': { const f = t.arg.form, n = v.slice(6); f.movements = f.movements || []; const i = f.movements.indexOf(n); if (b.checked && i < 0) f.movements.push(n); if (!b.checked && i >= 0) f.movements.splice(i, 1); return; }
    case 'asave': {
      const f = t.arg.form; ailFormSync(f); const isNew = !f.id;
      const a = Object.assign({}, f, { id: f.id || bid('a'), condition: AIL_RULES[(f.areas || [])[0]] ? (f.areas || [])[0] : 'custom', addedAt: f.addedAt || new Date().toISOString(), label: oneLine(f.label) || ailLabelOf((f.areas || [])[0]) });
      if (a.status === 'cleared' && !a.clearedAt) a.clearedAt = new Date().toISOString(); if (a.status === 'active') a.clearedAt = null;
      if (!putJSON('ail', a.id, a, { what: 'ailment' })) return;
      toast('Saved. Recommendations now steer around it.');
      return bpBack();
    }
    case 'adel': { const f = t.arg.form; if (!(await askBox({ title: 'Delete this ailment?', body: 'It is removed from your list. To keep it as history, use Not bothering me now instead.', ok: 'Delete', danger: true }))) return; putSetting('ail', f.id, ''); return bpBack(); }
  }
}
function ailFormSync(f) { const l = $('bpalab'), n = $('bpanote'), c = $('bpaact'); if (l) f.label = l.value; if (n) f.notes = n.value; if (c) f.status = c.checked ? 'active' : 'cleared'; }
$('bpb').addEventListener('click', e => { if (e.target.matches('input[type=checkbox]')) return; bpClick(e); });
$('bpb').addEventListener('change', e => { if (e.target.matches('input[type=checkbox][data-bp]')) bpClick(e); });
$('bpb').addEventListener('input', e => { if (e.target.id === 'bptq') { bpTplF.q = e.target.value; const pos = e.target.selectionStart; bpRender(); const q = $('bptq'); if (q) { q.focus(); try { q.setSelectionRange(pos, pos); } catch (x) {} } } });
$('bpbk').onclick = () => bpBack(); $('bpx').onclick = () => bpCloseAll();
// End of a block: after the last workout of the block (normally the deload's last day), the finish quote shows; when it closes, the block is
// closed (it is complete, so it moves to Past blocks) and the planner opens. The next app open shows it too, until a new block is made.
function bpAfterFinish(id) {
  const p = wParse(id); if (!p) return; spanMemo = null;
  const s = spanOf(p.w), info = spanInfo(s); if (!info.complete) return;
  const nxt = spanOf(s.w0 + s.len);
  try { sessionStorage.setItem('coach_bhub_' + P + '_' + nxt.w0, '1'); } catch (e) {}
  tipAfter = () => { if (nxt.b) toast('Block complete. Your next block is ready.'); else bpOpen('hub', { auto: true }); };
}
function bpMaybeAuto() {
  try {
    if (!S || layers.length) return; const nx = loggableId(), p = wParse(nx); if (!p) return;
    const s = spanOf(p.w); if (s.b || s.w0 <= 1 || spanInfo(s).started) return;
    const prev = spanOf(s.w0 - 1), pi = spanInfo(prev); if (!(pi.complete || pi.ended)) return;
    const k = 'coach_bhub_' + P + '_' + s.w0; if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1');
    bpOpen('hub', { auto: true });
  } catch (e) { console.warn('auto hub', e); }
}
function openBlocks() { openCreateBlock(); }
function openAilments() { bpStack = []; bpOpen('ail'); }

// ---------- Boot ----------
badge();
if (!U || !K) showSettings(); else { load(true); flush(); }
setInterval(() => { if (U && K && document.visibilityState === 'visible' && !flushing) load(); }, 20000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && U && K) { load(); flush(); tick(); } });
if (testOn()) window.CoachT = { autoDbg: () => { const nx = loggableId(), p = wParse(nx), s = spanOf(p.w), pr = spanOf(s.w0 - 1), pi = spanInfo(pr); return { nx, layers: layers.map(l => l.name), w0: s.w0, b: !!s.b, st: spanInfo(s).started, prev: pr.w0, comp: pi.complete, ended: pi.ended, ss: Object.keys(sessionStorage) }; }, finish: a => finishWorkout(a), openW: id => openWorkout(id), spans: () => spans(), spanOf, workouts, wLabel, isDeload, blockOf, daysFor, bpOpen, nextSlot, blockRecs, ailList, viewRows, rowsFor, cardsFor, tripView, tripToday, tripSwapOf, weekSets, openForm, tripAlts, openWorkout, addMany, gymList, tipShow, openMenu, msgPop, plannedCount, techFor, tqShow, openProg, phase, getSetting, get viewId() { return viewId; } }; // test mode only
window.coachReady = true;
} catch (err) { if (window.coachFatal) window.coachFatal((err && err.message) || err); throw err; }
})();
// v113: lock background scrolling while any window or menu is open.
(function scrollLock() {
  const isOpen = () => !!document.querySelector('body > div.open, #sheet.open, #menu.open, #chw.open');
  // v115: no overflow:hidden (it made the page jump). Keep the scroll offset fixed while a window is open and after it closes.
  let lockY = null;
  const sync = () => {
    const o = isOpen(), h = document.documentElement;
    if (o && lockY == null) lockY = window.scrollY;
    h.classList.toggle('modal', o);
    if (lockY != null && Math.abs(window.scrollY - lockY) > 1) window.scrollTo(0, lockY);
    if (!o && lockY != null) { const y = lockY; lockY = null; requestAnimationFrame(() => { if (Math.abs(window.scrollY - y) > 1) window.scrollTo(0, y); }); }
  };
  window.addEventListener('scroll', () => { if (lockY != null && document.documentElement.classList.contains('modal') && Math.abs(window.scrollY - lockY) > 1) window.scrollTo(0, lockY); }, { passive: true });
  document.addEventListener('wheel', e => { if (!document.documentElement.classList.contains('modal')) return; let n = e.target; while (n && n !== document.body) { if (n.scrollHeight > n.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(n).overflowY)) return; n = n.parentElement; } e.preventDefault(); }, { passive: false });
  new MutationObserver(sync).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] });
  document.addEventListener('touchmove', e => {
    if (!document.documentElement.classList.contains('modal')) return;
    let n = e.target;
    while (n && n !== document.body) { if (n.scrollHeight > n.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(n).overflowY)) return; n = n.parentElement; }
    e.preventDefault();
  }, { passive: false });
  sync();
})();

// v118: continuous dim backdrop when one window opens another (no flash between windows).
(function () {
  const ids = ['menu', 'hist', 'tech', 'repl', 'calw', 'wmw', 'delw', 'tswapw', 'gdelw', 'tipw', 'gchw', 'gedw', 'msgw', 'sheet', 'rstw', 'rfil', 'prog', 'redow', 'askw', 'gpkw', 'chw', 'cexw'];
  const els = ids.map(i => document.getElementById(i)).filter(Boolean);
  const br = document.createElement('div'); br.id = 'bdrop'; document.body.appendChild(br);
  const anyOpen = () => els.some(e => e.classList.contains('open'));
  let was = anyOpen(), h1, h2, lastA = 0.6;
  const set = c => { if (br.className !== c) br.className = c; };
  // v120: the hand-off layer matches the closing window's own dim, so a close only ever lightens.
  const alphaOf = e => { const m = /rgba?\(([^)]+)\)/.exec(getComputedStyle(e).backgroundColor || ''); if (!m) return 0; const p = m[1].split(',').map(Number); return p.length > 3 ? p[3] : 1; };
  const curA = () => els.reduce((a, e) => e.classList.contains('open') ? Math.max(a, alphaOf(e)) : a, 0);
  if (was) lastA = curA();
  new MutationObserver(recs => {
    if (recs.every(r => r.target === br)) return;
    const now = anyOpen();
    if (now) { clearTimeout(h1); clearTimeout(h2); set(''); lastA = curA(); }
    else if (was) { clearTimeout(h1); clearTimeout(h2); br.style.background = 'rgba(0,0,0,' + Math.min(0.6, lastA) + ')'; set('on'); h1 = setTimeout(() => { set('on out'); h2 = setTimeout(() => { set(''); }, 160); }, 220); }
    was = now;
  }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] });
})();
