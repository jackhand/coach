// Coach parsers: program.md, exercise-library.md, speech. Shared by the page and tests.
(function (root) {
  const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
  function norm(s) { return String(s || '').toLowerCase().replace(/\bdb\b/g, 'dumbbell').replace(/[^a-z0-9]+/g, ' ').trim(); }
  function stripParens(s) { return String(s).replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim(); }
  function splitName(line) {
    let depth = 0;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '(') depth++;
      else if (ch === ')') depth = Math.max(0, depth - 1);
      else if (ch === ':' && depth === 0) return [line.slice(0, i).trim(), line.slice(i + 1).trim()];
    }
    return [line.trim(), ''];
  }
  function parseNote(text) {
    const note = { sets: '', failure: '', rest: '', rest_target_sec: null, extra: [] };
    const clauses = text.split(/(?<=[.;])\s+|,\s*then\s+/).map(c => c.trim().replace(/[.;]+$/, '').trim());
    for (let c of clauses) {
      if (!c) continue;
      c = c.replace(/^note:\s*/i, '');
      if (coachClause(c, note)) continue;
      const rm = c.match(/\brest\s+([\d.]+)(?:\s*(?:-|to)\s*([\d.]+))?\s*(min|mins|minutes|s|sec|secs|seconds)\b/i);
      if (!note.sets && /^\d+\s*x\s*\S/i.test(c)) note.sets = c;
      else if (rm) {
        const unit = /^m/i.test(rm[3]) ? 60 : 1;
        note.rest = cap(rm[0]);
        note.rest_target_sec = Math.round(parseFloat(rm[2] || rm[1]) * unit);
        const left = (c.slice(0, rm.index) + c.slice(rm.index + rm[0].length)).replace(/^[\s,.]+|[\s,.]+$/g, '');
        if (left) note.extra.push(cap(left));
      } else if (!note.failure && /\bfailure\b/i.test(c)) note.failure = cap(c);
      else note.extra.push(cap(c));
    }
    return note;
  }
  // Coach set plan in the program text (same plain clauses as the rest of the note):
  //   'Warm-ups: bar x 10, 135 x 5, 185 x 3, 225 x 1'   -> note.warmups (shown and logged as warm-ups)
  //   'Top set: 245 x 3-5, technical failure'           -> working set 1 at 245
  //   'Back-offs: 2 x 6-8 at 88% of the top set'        -> working sets 2-3 at 88% of the logged top set
  //   'Set 2: 225 x 6-8' / 'Sets 2-3: 88% of set 1 x 6-8' -> any set, absolute or relative
  function coachClause(c, note) {
    let m = c.match(/^warm-?ups?\s*:\s*(.+)$/i);
    if (m) {
      const wu = m[1].split(/,\s*/).map(x => x.match(/^(bar|empty bar|\d+(?:\.\d+)?)\s*(?:lbs?)?\s*x\s*(\d+)/i)).filter(Boolean).map(x => ({ w: /bar/i.test(x[1]) ? 'bar' : +x[1], n: +x[2] }));
      if (wu.length) { note.warmups = wu; note.plan_txt = (note.plan_txt || []).concat(['Warm-ups: ' + m[1]]); }
      // v155: 'Warm-ups: rest 60 to 90 seconds ...' is a warm-up rest target, not the working-set rest and not a set list
      const wrm = m[1].match(/\brest\s+([\d.]+)(?:\s*(?:-|to)\s*([\d.]+))?\s*(min|mins|minutes|s|sec|secs|seconds)\b/i);
      if (wrm) { const unit = /^m/i.test(wrm[3]) ? 60 : 1; note.warmup_rest = cap(wrm[0]); note.warmup_rest_target_sec = Math.round(parseFloat(wrm[2] || wrm[1]) * unit); }
      return true;
    }
    let from, to, body, label;
    if ((m = c.match(/^top set\s*:\s*(.+)$/i))) { from = to = 1; body = m[1]; label = 'top set'; }
    else if ((m = c.match(/^back-?offs?(?: sets?)?\s*:\s*(\d+)\s*x\s*(.+)$/i))) { from = 2; to = 1 + +m[1]; body = 'x ' + m[2]; label = 'back-off'; }
    else if ((m = c.match(/^sets?\s+(\d+)(?:\s*-\s*(\d+))?\s*:\s*(.+)$/i))) { from = +m[1]; to = +(m[2] || m[1]); body = m[3]; label = 'set'; }
    else return false;
    const parts = body.split(/,\s*/), head = parts.shift().trim(), rest = parts.join(', ').trim();
    const o = { lo: null, hi: null }; let k;
    if ((k = head.match(/(\d+(?:\.\d+)?)\s*%\s*of\s+(?:the\s+)?(?:set\s*(\d+)|top set|first (?:working )?set)/i))) { o.pct = +k[1]; o.ref = k[2] ? +k[2] : 1; }
    else if ((k = head.match(/^(?:at\s+)?(\d+(?:\.\d+)?)\s*(?:lbs?)?\s*x/i) || head.match(/\bat\s+(\d+(?:\.\d+)?)\s*(?:lbs?)?\s*$/i))) o.load = +k[1];
    const r = head.match(/x\s*(\d+)(?:\s*-\s*(\d+))?/i); if (r) { o.lo = +r[1]; o.hi = +(r[2] || r[1]); }
    note.plan = note.plan || {};
    for (let i = from; i <= to; i++) note.plan[i] = Object.assign({ label: label === 'set' ? 'set ' + i : label }, o);
    note.plan_txt = (note.plan_txt || []).concat([cap(label === 'back-off' ? (to - from + 1) + ' back-offs ' + head : label === 'top set' ? 'Top set ' + head : c.split(',')[0])]);
    if (rest) { if (!note.failure && /\bfailure\b/i.test(rest)) note.failure = cap(rest); else note.extra.push(cap(rest)); }
    return true;
  }
  // Week-specific notes: '## Week 2 notes ...' then '- Monday, Barbell bench press: text' or '- All days: text'.
  // Kept apart from the default (program) notes; 'Start at 160' in a week note is a coach weight for that week's first working set.
  const DAYN = /^(monday|tuesday|wednesday|thursday|friday|saturday|sunday)$/i;
  function weekNoteLine(line, w) {
    const m = line.match(/^\s*[-*]\s+(.+)$/); if (!m) return null;
    let body = m[1].trim(), day = '', name = '';
    const dm = body.match(/^([A-Za-z]+)\s*,\s*(.+)$/);
    if (dm && DAYN.test(dm[1])) { day = dm[1].toLowerCase(); body = dm[2]; }
    const [a, b] = splitName(body); if (!b) return null;
    if (/^all( days)?$|^every day$/i.test(a)) name = ''; else if (DAYN.test(a) && !day) day = a.toLowerCase(); else name = a;
    const o = { w, day, name, key: name ? norm(stripParens(name)) : '', key2: name ? norm(name) : '', text: b };
    // v153 (Jack, Nov 23, 2026): a week note can carry the same coach set plan as a program line ('Top set: 260 x 3-5, technical failure.
    // Back-offs: 2 x 6-8 at 230.' or 'Set 2: ...'), so a week's top set and back-offs override the program line for that week only.
    const cn = parseNote(b); if (cn.warmup_rest_target_sec) o.warmup_rest_target_sec = cn.warmup_rest_target_sec; if (cn.plan) { o.plan = cn.plan; return o; }
    const sm = b.match(/\b(?:starts?\s+at|drop\s+to)\s+(\d+(?:\.\d+)?)\s*(?:lbs?)?\b/i); if (sm) { const gm = b.match(/\bget\s+(\d+)\b/i); o.plan = { 1: { label: /^drop/i.test(sm[0]) ? 'drop' : 'start', load: +sm[1], lo: null, hi: gm ? +gm[1] : null } }; }
    else { // v107 (Jack, Oct 24): 'Stay at 180 lbs' / 'Use 160 lbs' set the weight for every working set, so the pre-fill matches the tip.
      const um = b.match(/\b(?:stay\s+at|use)\s+(\d+(?:\.\d+)?)\s*lbs?\b(?!\s*(?:dumbbells?|dbs?)\b)/i);
      if (um) { const gm = b.match(/\bget\s+(\d+)\b/i); o.plan = {}; for (let i = 1; i <= 12; i++) o.plan[i] = { label: 'use', load: +um[1], lo: null, hi: gm ? +gm[1] : null }; }
    }
    return o;
  }
  function parseProgram(md) {
    const days = {}; let week = '', wn = 1, cur = null, notesW = 0; const wnotes = [];
    Object.defineProperty(days, '_weekNotes', { value: wnotes, enumerable: false });
    for (const line of String(md || '').split(/\r?\n/)) {
      if (line.startsWith('## ')) { week = line.slice(3).trim(); const wm = /week\s+(\d+)/i.exec(week); wn = wm ? +wm[1] : 1;
        const nm = /^week\s+(\d+)\s+notes\b/i.exec(week); notesW = nm ? +nm[1] : 0; cur = null; continue; }
      if (notesW) { const o = weekNoteLine(line, notesW); if (o) wnotes.push(o); continue; }
      let m = line.match(/^###\s+([A-Za-z]+)\s*:\s*(.*)$/);
      if (m) { const key = m[1].toLowerCase(); cur = { day: cap(key), title: m[2].trim(), week, from: wn, exercises: [], footer: [], wblock: [] };
        // Same day under a later '## ... Week N' heading = that day's plan from week N on (earlier weeks keep the earlier plan).
        if (days[key] && wn > (days[key].from || 1)) (days[key].variants = days[key].variants || []).push(cur); else days[key] = cur;
        continue; }
      if (line.startsWith('#')) { cur = null; continue; }
      m = line.match(/^\s*(\d+)[.)]\s+(.*)$/);
      if (m && cur) {
        const [name, details] = splitName(m[2]);
        const note = parseNote(details);
        // Day-specific custom tip: the 'Note: ...' text on this day's program line (drives the coach tip pop-up).
        const cm = details.match(/\bnote:\s*(.+)$/is); note.custom = cm ? cm[1].trim() : '';
        const pars = [...name.matchAll(/\(([^)]*)\)/g)].map(x => cap(x[1].trim()));
        note.extra = pars.concat(note.extra);
        cur.exercises.push({ n: +m[1], name: stripParens(name), full_name: name, details, note });
        continue;
      }
      if (cur && /^warm-up block:\s*$/i.test(line.trim())) { cur._wb = true; continue; }
      if (cur && cur._wb) {
        const bm = line.match(/^\s*[-*]\s+(.*)$/);
        if (bm) { const [name, details] = splitName(bm[1]); cur.wblock.push({ name: stripParens(name), full_name: name, details: details || '' }); continue; }
        if (!line.trim()) continue;
        cur._wb = false;
      }
      if (cur && line.trim() && !line.startsWith(' ')) cur.footer.push(line.trim());
    }
    Object.values(days).forEach(d0 => [d0].concat(d0.variants || []).forEach(d => { delete d._wb; }));
    return days;
  }
  function parseLibrary(md) {
    const lib = [];
    for (const line of String(md || '').split(/\r?\n/)) {
      if (!line.startsWith('|') || line.includes('---') || line.includes('Canonical name')) continue;
      const cells = line.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
      if (cells.length < 4 || !cells[0]) continue;
      const aliases = cells[1].split(',').map(a => a.trim()).filter(Boolean);
      const keys = new Set([norm(cells[0]), norm(stripParens(cells[0]))]);
      aliases.forEach(a => { keys.add(norm(a)); keys.add(norm(stripParens(a))); });
      const types = (cells[5] || '').toLowerCase().split(/[,\s]+/).filter(Boolean);
      lib.push({ name: cells[0], aliases, muscles: cells[2], video: /^https?:\/\//.test(cells[3]) ? cells[3] : '', keys: [...keys],
        rest_muscle: (cells[4] || '').toLowerCase() || norm(String(cells[2] || '').split(/[,(]/)[0]),
        types, single: types.includes('single'), bodyweight: types.includes('bodyweight'), stretch: types.includes('stretch'), setup: cells[6] || '', cue: cells[7] || '', equip: (cells[8] || '').toLowerCase() });
    }
    return lib;
  }
  function lookup(lib, name) {
    const k = [norm(name), norm(stripParens(name))];
    return lib.find(e => k.some(x => e.keys.includes(x))) || null;
  }
  function resolveDays(days, w) {
    const out = {};
    Object.keys(days).forEach(k => { let d = days[k]; (days[k].variants || []).forEach(v => { if (w >= v.from && v.from >= (d.from || 1)) d = v; }); out[k] = d; });
    return out;
  }
  function enrich(days, lib) {
    Object.values(days).forEach(d0 => [d0].concat(d0.variants || []).forEach(d => {
      (d.wblock || []).forEach(ex => {
        const e = lookup(lib, ex.name) || lookup(lib, ex.full_name);
        ex.canonical = e ? e.name : ex.name; ex.video = e ? e.video : '';
      });
      d.exercises.forEach(ex => {
      const e = lookup(lib, ex.name) || lookup(lib, ex.full_name);
      ex.canonical = e ? e.name : ex.name; ex.video = e ? e.video : ''; ex.muscles = e ? e.muscles : '';
      ex.match_keys = e ? e.keys : [norm(ex.name)];
      ex.rest_muscle = e ? e.rest_muscle : norm(ex.name); ex.types = e ? e.types : [];
      ex.single = !!(e && e.single) || /\b(single|one)[ -](arm|leg)\b|\bper (arm|leg|side)\b/i.test(ex.full_name + ' ' + ex.details);
      ex.bodyweight = !!(e && e.bodyweight); ex.stretch = !!(e && e.stretch) || /\bstretch\b|flexability/i.test(ex.full_name) /* v85: name only; 'deep stretch' in bench warm-up text made bench a stretch */; ex.setup = e ? e.setup : ''; ex.cue = e ? e.cue : ''; ex.equip = (e && e.equip) || ''; // raw field; the app's equipType() is the one place that interprets it
      let sm = (ex.note.sets || '').match(/^(\d+)\s*x/i); if (!sm) sm = (ex.details || '').match(/(\d+)\s*hold/i); ex.planned_sets = sm ? +sm[1] : ex.note.plan ? Math.max.apply(null, Object.keys(ex.note.plan).map(Number)) : (ex.stretch ? 1 : 3);
    }); }));
    return days;
  }
  function e1rm(load, reps) {
    const w = parseFloat(load), r = parseInt(reps, 10);
    if (!(w > 0) || !(r >= 1 && r <= 10)) return null;
    if (r === 1) return { ep: Math.round(w), br: Math.round(w) };
    return { ep: Math.round(w * (1 + r / 30)), br: Math.round(w * 36 / (37 - r)) };
  }
  const NUMW = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50 };
  // Plates as totals on the bar: '4x45 2x25', '4 45s 2 25s', 'four 45s and two 25s' -> 45 bar + 4*45 + 2*25 = 275. Null if no plate pattern.
  const PLATE_RE = /(\d+)\s*(?:x|×|\*)\s*(45|35|25|10|5|2\.5)(?:'?s)?(?![\d.])|(\d+)\s+(45|35|25|10|5|2\.5)'?s\b/g;
  function platesToLoad(raw, bar) {
    let t = ' ' + String(raw || '').toLowerCase().replace(/fourty/g, 'forty').replace(/forty[ -]?fives?/g, '45s').replace(/thirty[ -]?fives?/g, '35s').replace(/twenty[ -]?fives?/g, '25s').replace(/\btens\b/g, '10s').replace(/\bfives\b/g, '5s').replace(/two and a halfs?|two point fives?/g, '2.5s') + ' ';
    t = t.replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/g, m => ' ' + NUMW[m] + ' ');
    let tot = 0, hit = 0, m; PLATE_RE.lastIndex = 0;
    const spans = [];
    while ((m = PLATE_RE.exec(t))) { const n = +(m[1] || m[3]), w = +(m[2] || m[4]); if (n > 0 && n <= 12 && n % 2 === 0) { tot += n * w; hit++; spans.push(m[0]); } }
    if (!hit) return null;
    let rest = t; spans.forEach(s => { rest = rest.replace(s, ' '); });
    return { load: Math.round(((bar == null ? 45 : bar) + tot) * 10) / 10, rest: rest.replace(/\band\b|\bplus\b|\bon the bar\b|\bplates?\b/g, ' ').replace(/\s+/g, ' ').trim() };
  }
  function parseSpeech(raw, opts) { // opts.barbell: read plate counts ('four 45s and two 25s') as total load with a 45 bar
    const pl = opts && opts.barbell ? platesToLoad(raw, opts.bar) : null;
    if (pl) { const o = parseSpeech(pl.rest.replace(/^(for|x|times|by)\s+(?=\d)/, '')); o.load = String(pl.load); return o; }
    let t = ' ' + String(raw).toLowerCase().replace(/,/g, ' ') + ' ';
    t = t.replace(/\b(twenty|thirty|forty|fifty)[ -](one|two|three|four|five|six|seven|eight|nine)\b/g, (m, a, b) => ' ' + (NUMW[a] + NUMW[b]) + ' ');
    t = t.replace(/\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty)\b/g, m => ' ' + NUMW[m] + ' ');
    const out = { load: null, reps: null, ft: null, notes: '' };
    const take = (re, fn) => { const m = t.match(re); if (m) { fn(m); t = t.replace(m[0], ' '); return true; } return false; };
    take(/\b(not to failure|no failure|not failure|shy of failure|not to fail\w*)\b/, () => out.ft = 'not to failure') ||
      take(/\b(drop ?sets?|dropset)\b(\s*failure)?/, () => out.ft = 'drop set') ||
      take(/\b(myo|mayo|meo|my o)[ -]?(reps?|rep set)?\b/, () => out.ft = 'myo-reps') ||
      take(/\b(technical|technique|tech)( failure)?\b/, () => out.ft = 'technical') ||
      take(/\b(true failure|true|full failure|to failure|failure)\b/, () => out.ft = 'true');
    take(/\b(body ?weight|bodyweight|bw)\s*(?:for|x|times|by)\s*(\d+)\s*(?:reps?)?/, m => { out.load = 'BW'; out.reps = m[2]; }) ||
      take(/(\d+(?:\.\d+)?)\s*(?:lbs?|pounds?|kg|kilos?)?\s*(?:for|x|times|by)\s*(\d+)\s*(?:reps?)?/, m => { out.load = m[1]; out.reps = m[2]; }) ||
      take(/(\d+)\s*reps?\s*(?:at|with|of)\s*(\d+(?:\.\d+)?)\s*(?:lbs?|pounds?)?/, m => { out.reps = m[1]; out.load = m[2]; }) ||
      take(/(\d+(?:\.\d+)?)\s*(?:lbs?|pounds?)?\s+(\d+)\s*reps?\b/, m => { out.load = m[1]; out.reps = m[2]; });
    if (!out.reps) {
      const nums = t.match(/\d+(?:\.\d+)?/g) || [];
      if (nums.length >= 2) { out.load = nums[0]; out.reps = nums[1]; t = t.replace(nums[0], ' ').replace(nums[1], ' '); }
      else if (nums.length === 1 && !out.load) { out.reps = nums[0]; t = t.replace(nums[0], ' '); }
    }
    if (!out.load && /\b(body ?weight|bodyweight)\b/.test(t)) { out.load = 'BW'; t = t.replace(/\b(body ?weight|bodyweight)\b/, ' '); }
    out.notes = t.replace(/\s+/g, ' ').trim().replace(/^(and|with|reps?|lbs?|pounds?)\b\s*/, '').replace(/\s*\band$/, '').trim();
    return out;
  }
  const api = { platesToLoad, norm, stripParens, parseNote, parseProgram, resolveDays, parseLibrary, lookup, enrich, e1rm, parseSpeech };
  if (typeof module !== 'undefined') module.exports = api; else root.CoachParse = api;
})(this);
