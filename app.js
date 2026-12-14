/* Lernbaum – App-Logik. Alle Daten bleiben im Speicher dieses Geräts (localStorage). */
(function () {
  'use strict';
  const C = window.LB_CONTENT;
  const KEY = 'lernbaum.v1';
  const STAGES = [
    { name: 'Keimender Samen', min: 0 },
    { name: 'Keimling', min: 10 },
    { name: 'Bäumchen', min: 30 },
    { name: 'Junger Baum', min: 80 },
    { name: 'Großer Baum', min: 200 }
  ];
  const REVIEW_DAYS = [1, 3, 7];
  const SHOP = [
    { id: 'kaefer', name: 'Marienkäfer', note: 'krabbelt am Stamm', price: 3, min: 1 },
    { id: 'laterne', name: 'Laterne', note: 'leuchtet am Abend', price: 5, min: 2 },
    { id: 'vogelhaus', name: 'Vogelhäuschen', note: 'für eine Meise', price: 10, min: 3 },
    { id: 'baumhaus', name: 'Baumhaus', note: 'ein Zuhause im Baum', price: 30, min: 4 },
    { id: 'haengematte', name: 'Hängematte', note: 'zum Ausruhen', price: 15, min: 4 },
    { id: 'schaukel', name: 'Schaukel', note: 'am Mathe-Ast', price: 20, min: 5 }
  ];
  const THEMES = {
    Ozean: { bg: '#F2F7F7', card: '#FFFFFF', ink: '#12302F', muted: '#47605F', accent: '#0F766E', 'on-accent': '#FFFFFF', 'accent-soft': '#DDF1EE', star: '#A34A06', 'star-soft': '#FEF0D9', leaf: '#2E8B57', leaf2: '#6DBE7E', trunk: '#7C4A2D', track: '#DCE8E7', sky: '#E3F2F1', line: '#D5E3E2', bw: '1px' },
    Beere: { bg: '#F7F4FA', card: '#FFFFFF', ink: '#2A1B3D', muted: '#5B4D6D', accent: '#6D3FC0', 'on-accent': '#FFFFFF', 'accent-soft': '#EEE6FA', star: '#B23A0A', 'star-soft': '#FFEDD5', leaf: '#3E9B5A', leaf2: '#86C58A', trunk: '#7A4E35', track: '#E5DEEE', sky: '#EFE9F7', line: '#E2DAEC', bw: '1px' },
    Koralle: { bg: '#FFF7F2', card: '#FFFFFF', ink: '#2B1D18', muted: '#664C44', accent: '#C0392B', 'on-accent': '#FFFFFF', 'accent-soft': '#FBE3DF', star: '#8A5200', 'star-soft': '#FFF1CC', leaf: '#3D8F55', leaf2: '#84C287', trunk: '#7A4E35', track: '#F0E2DA', sky: '#FDEDE5', line: '#F0DDD3', bw: '1px' },
    Nacht: { bg: '#14181F', card: '#1E2430', ink: '#F2F4F8', muted: '#AAB3C2', accent: '#7CC4FF', 'on-accent': '#0B1320', 'accent-soft': '#1F3A4A', star: '#FFB547', 'star-soft': '#3A2A14', leaf: '#3FA66A', leaf2: '#6CC58A', trunk: '#9A6A48', track: '#2E3646', sky: '#1A2A33', line: '#2E3646', bw: '1px' },
    Kontrast: { bg: '#FFFFFF', card: '#FFFFFF', ink: '#000000', muted: '#2E2E2E', accent: '#0B5A2E', 'on-accent': '#FFFFFF', 'accent-soft': '#DDEFE3', star: '#7A3D00', 'star-soft': '#FFE7CC', leaf: '#1F6B36', leaf2: '#3D8F4F', trunk: '#5A3A22', track: '#D0D0D0', sky: '#F2F2F2', line: '#000000', bw: '2px' }
  };
  const PRAISE = ['Richtig, stark gemacht!', 'Super, genau so!', 'Klasse gelöst!', 'Richtig! Du wirst immer sicherer.', 'Prima, das sitzt!'];
  const STREAK_PRAISE = ['Drei richtige in Folge!', 'Du bist richtig im Lernfluss!', 'Eine richtige Serie!'];
  const OOPS = ['Fast! Das ist eine Lernchance.', 'Nicht ganz, aber jetzt weißt du, wie es geht.', 'Knapp daneben. Schau dir den Weg an.'];

  /* ---------- Speicher ---------- */
  const today = () => new Date().toISOString().slice(0, 10);
  const addDays = (d, n) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
  const daysBetween = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);
  const fresh = () => ({
    v: 1, profile: { nick: '', creature: 'Knospi', theme: 'Ozean', minutes: 20 },
    drops: 0, dropsBy: {}, stars: 0, units: 0, unitsBy: {}, butterflies: 0,
    streak: { last: null, days: 0 }, fehlerheft: {}, owned: [], history: [], lastTopic: null, seenStage: 1
  });
  let data;
  function load() {
    try { data = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || 'null') || {}); } catch (e) { data = fresh(); }
    data.profile = Object.assign(fresh().profile, data.profile || {});
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* voll oder privat: still weiter */ } }
  load();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

  const stageOf = (drops) => { let n = 1; STAGES.forEach((s, i) => { if (drops >= s.min) n = i + 1; }); return n; };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pickOne = (a) => a[Math.floor(Math.random() * a.length)];
  const cleanName = (s, fallback) => {
    const t = String(s || '').replace(/[^\p{L}\p{N} \-]/gu, '').trim().slice(0, 16);
    return t || fallback;
  };

  function applyTheme() {
    const t = THEMES[data.profile.theme] || THEMES.Ozean;
    Object.keys(t).forEach((k) => document.documentElement.style.setProperty('--' + k, t[k]));
    const m = document.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', t.accent);
  }

  /* ---------- Fehlerheft (Wiederholung nach 1, 3, 7 Tagen) ---------- */
  function dueKeys(subject) {
    const t = today();
    return Object.keys(data.fehlerheft).filter((k) => {
      const e = data.fehlerheft[k];
      return e.due <= t && (!subject || e.subject === subject);
    }).sort((a, b) => data.fehlerheft[a].due.localeCompare(data.fehlerheft[b].due));
  }
  function markWrong(task) {
    const e = data.fehlerheft[task.key];
    data.fehlerheft[task.key] = { subject: task.subject, topic: task.topic, title: task.topicTitle, step: 0, due: addDays(today(), REVIEW_DAYS[0]), wrong: (e ? e.wrong : 0) + 1, added: e ? e.added : today() };
  }
  function markReviewRight(key) {
    const e = data.fehlerheft[key];
    if (!e) return false;
    e.step += 1;
    if (e.step >= REVIEW_DAYS.length) { delete data.fehlerheft[key]; data.butterflies += 1; return true; }
    e.due = addDays(today(), REVIEW_DAYS[e.step]);
    return false;
  }

  /* ---------- Übungseinheit ---------- */
  let S = null; // laufende Einheit
  let timerId = null;
  function startSession(subject, topic, reviewOnly) {
    const due = dueKeys(reviewOnly ? null : subject);
    const queue = (reviewOnly ? due : due.slice(0, 3)).map((k) => ({ key: k, review: true }));
    S = { subject, topic, reviewOnly: !!reviewOnly, queue, pos: 0, answered: null, hint: false, activeMs: 0, lastTick: Date.now(),
      right: 0, wrong: 0, firstTry: 0, repeats: 0, drops: 0, inRow: 0, used: new Set(queue.map((q) => q.key)), timeUp: false, butterflies: 0, stageBefore: stageOf(data.drops) };
    ensureTask();
    if (!S.queue.length) { S = null; go('fehlerheft'); return; }
    S.task = S.queue[0].preset || C.makeTask(S.queue[0].key);
    data.lastTopic = { subject, topic };
    save();
    clearInterval(timerId);
    timerId = setInterval(tick, 1000);
    go('session');
  }
  function ensureTask() {
    if (S.reviewOnly || S.pos < S.queue.length) return;
    addNewTask();
  }
  function addNewTask() {
    const subj = C.SUBJECTS.find((s) => s.id === S.subject);
    const topics = Object.keys(subj.topics);
    for (let tries = 0; tries < 30; tries++) {
      const topic = S.topic === 'mix' ? pickOne(topics) : S.topic;
      const t = C.newTask(S.subject, topic);
      const limit = subj.topics[topic].count;
      if (!S.used.has(t.key) || (limit && [...S.used].filter((k) => k.startsWith(topic + ':')).length >= limit)) {
        S.used.add(t.key); S.queue.push({ key: t.key, preset: t }); return;
      }
    }
  }
  function tick() {
    if (!S || view !== 'session') return;
    const now = Date.now();
    if (!document.hidden) S.activeMs += Math.min(now - S.lastTick, 2000);
    S.lastTick = now;
    const left = Math.max(0, data.profile.minutes * 60000 - S.activeMs);
    if (left === 0 && !S.timeUp) { S.timeUp = true; }
    const el = document.getElementById('timeleft');
    if (el) el.textContent = fmt(left);
    const ring = document.getElementById('timering');
    if (ring) ring.setAttribute('stroke-dasharray', (88 * left / (data.profile.minutes * 60000)).toFixed(1) + ' 88');
  }
  const fmt = (ms) => { const s = Math.ceil(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

  function answer(given) {
    if (!S || S.answered) return;
    const t = S.task, cur = S.queue[S.pos];
    let res;
    if (t.check) res = t.check(given);
    else if (t.type === 'number') res = { ok: Number(given) === t.answer };
    else res = { ok: given === t.answer };
    S.answered = Object.assign({ given }, res);
    if (res.ok) {
      S.right += 1; S.inRow += 1; S.drops += 1;
      data.drops += 1; data.dropsBy[t.subject] = (data.dropsBy[t.subject] || 0) + 1;
      if (!cur.repeat) S.firstTry += 1;
      if (cur.review && markReviewRight(t.key)) S.butterflies += 1;
      S.answered.title = S.inRow > 0 && S.inRow % 3 === 0 ? pickOne(STREAK_PRAISE) : pickOne(PRAISE);
    } else {
      S.wrong += 1; S.inRow = 0;
      markWrong(t);
      if (!S.reviewOnly) for (let g = 0; g < 5 && S.queue.length < S.pos + 3; g++) addNewTask();
      const pending = S.queue.slice(S.pos + 1).some((q) => q.key === t.key);
      if (!pending) { S.queue.splice(Math.min(S.pos + 3, S.queue.length), 0, { key: t.key, repeat: true }); S.repeats += 1; }
      S.answered.title = pickOne(OOPS);
    }
    save();
    render();
  }
  function next() {
    if (!S) return;
    S.pos += 1; S.answered = null; S.hint = false;
    if (S.timeUp || (S.reviewOnly && S.pos >= S.queue.length)) { finish(true); return; }
    ensureTask();
    const q = S.queue[S.pos];
    S.task = q.preset || C.makeTask(q.key);
    render();
  }
  function finish(full) {
    clearInterval(timerId);
    const subj = S.subject || 'fehlerheft';
    const counted = full && (S.timeUp || S.reviewOnly);
    S.result = { full: counted, stars: counted ? 10 : 0 };
    if (counted) {
      data.stars += 10; data.units += 1; data.unitsBy[subj] = (data.unitsBy[subj] || 0) + 1;
      const t = today();
      if (data.streak.last !== t) {
        data.streak.days = data.streak.last && daysBetween(data.streak.last, t) <= 2 ? data.streak.days + 1 : 1;
        data.streak.last = t;
      }
    }
    data.history.unshift({ d: today(), s: subj, t: S.topic, r: S.right, w: S.wrong, m: Math.round(S.activeMs / 60000) });
    data.history = data.history.slice(0, 60);
    S.stageAfter = stageOf(data.drops);
    save();
    go('done');
  }

  /* ---------- Baum zeichnen (SVG) ---------- */
  function treeSVG(stage, opts) {
    opts = opts || {};
    const owned = (id) => data.owned.includes(id) && stage >= SHOP.find((x) => x.id === id).min;
    const ladybug = (x, y) => `<g><circle cx="${x}" cy="${y}" r="9" fill="var(--star)"/><circle cx="${x - 3}" cy="${y - 3}" r="2" fill="#1A1A1A"/><circle cx="${x + 3}" cy="${y + 3}" r="2" fill="#1A1A1A"/></g>`;
    const lantern = (x, y) => `<g><path d="M${x} ${y - 22} V${y - 10}" stroke="var(--trunk)" stroke-width="3"/><rect x="${x - 9}" y="${y - 10}" width="18" height="22" rx="4" fill="#FFD66B" stroke="var(--trunk)" stroke-width="2"/></g>`;
    const birdhouse = (x, y) => `<g><rect x="${x - 16}" y="${y - 12}" width="32" height="30" rx="3" fill="var(--star)"/><path d="M${x - 22} ${y - 10} L${x} ${y - 30} L${x + 22} ${y - 10} Z" fill="var(--trunk)"/><circle cx="${x}" cy="${y + 2}" r="6" fill="#1A1A1A"/></g>`;
    const house = (x, y) => `<g><rect x="${x}" y="${y}" width="88" height="58" rx="6" fill="var(--star)"/><path d="M${x - 10} ${y + 4} L${x + 44} ${y - 36} L${x + 98} ${y + 4} Z" fill="var(--trunk)"/><rect x="${x + 34}" y="${y + 24}" width="22" height="34" rx="3" fill="var(--trunk)"/><rect x="${x + 12}" y="${y + 14}" width="16" height="14" rx="2" fill="#FFF6E0"/></g>`;
    const hammock = (x1, x2, y) => `<path d="M${x1} ${y} Q${(x1 + x2) / 2} ${y + 34} ${x2} ${y}" stroke="var(--star)" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    const swing = (x, y1, y2) => `<g stroke="var(--trunk)" stroke-width="3"><path d="M${x - 18} ${y1} V${y2}"/><path d="M${x + 18} ${y1} V${y2}"/></g><rect x="${x - 26}" y="${y2}" width="52" height="9" rx="3" fill="var(--star)"/>`;
    const caterpillar = (x, y) => `<g fill="var(--leaf2)" stroke="var(--leaf)" stroke-width="2"><circle cx="${x}" cy="${y}" r="6"/><circle cx="${x + 10}" cy="${y - 2}" r="6"/><circle cx="${x + 20}" cy="${y}" r="7"/></g>`;
    const butterfly = (x, y) => `<g fill="var(--star)"><ellipse cx="${x - 8}" cy="${y}" rx="11" ry="8" transform="rotate(-30 ${x - 8} ${y})"/><ellipse cx="${x + 8}" cy="${y}" rx="11" ry="8" transform="rotate(30 ${x + 8} ${y})"/></g>`;
    const creature = `<g><path d="M512 522 L534 508" stroke="var(--muted)" stroke-width="4" stroke-linecap="round"/><rect x="498" y="514" width="24" height="20" rx="4" fill="var(--muted)"/><circle cx="540" cy="512" r="3" fill="var(--accent)"/><circle cx="546" cy="520" r="3" fill="var(--accent)"/><ellipse cx="470" cy="526" rx="27" ry="25" fill="var(--accent)"/><ellipse cx="470" cy="534" rx="15" ry="12" fill="var(--card)" opacity=".85"/><circle cx="461" cy="518" r="6" fill="#fff"/><circle cx="479" cy="518" r="6" fill="#fff"/><circle cx="462" cy="519" r="3" fill="#1A1A1A"/><circle cx="480" cy="519" r="3" fill="#1A1A1A"/><path d="M470 501 C468 490 474 484 482 482" stroke="var(--leaf)" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="486" cy="480" rx="10" ry="5" fill="var(--leaf2)" transform="rotate(-20 486 480)"/></g>`;
    const mound = '<ellipse cx="320" cy="548" rx="95" ry="22" fill="var(--trunk)" opacity=".45"/>';
    const lab = (x, y, t) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="20" font-weight="800" fill="var(--ink)" stroke="var(--sky)" stroke-width="5" paint-order="stroke">${t}</text>`;
    let g = '';
    if (stage === 1) {
      g = mound + '<ellipse cx="320" cy="530" rx="24" ry="16" fill="var(--trunk)"/><path d="M310 524 L318 532 L326 522" stroke="var(--bg)" stroke-width="2" fill="none"/><path d="M322 516 C322 496 332 488 344 490" stroke="var(--leaf)" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="348" cy="488" rx="11" ry="6" fill="var(--leaf2)" transform="rotate(-20 348 488)"/>';
      if (owned('kaefer')) g += ladybug(262, 535);
    } else if (stage === 2) {
      g = mound + '<path d="M320 545 C317 505 323 470 320 420" stroke="var(--leaf)" stroke-width="8" fill="none" stroke-linecap="round"/><ellipse cx="292" cy="440" rx="30" ry="13" fill="var(--leaf)" transform="rotate(-25 292 440)"/><ellipse cx="348" cy="428" rx="30" ry="13" fill="var(--leaf2)" transform="rotate(25 348 428)"/><ellipse cx="320" cy="412" rx="12" ry="20" fill="var(--leaf2)"/>';
      if (owned('kaefer')) g += ladybug(262, 535);
      if (owned('laterne')) g += `<path d="M380 548 V470" stroke="var(--trunk)" stroke-width="4"/>` + lantern(380, 492);
    } else if (stage === 3) {
      g = '<path d="M310 556 C312 470 314 380 316 300 L326 300 C328 380 330 470 334 556 Z" fill="var(--trunk)"/><g stroke="var(--trunk)" stroke-linecap="round" fill="none"><path d="M318 390 C300 370 282 352 258 334" stroke-width="6"/><path d="M322 360 C345 340 362 325 384 308" stroke-width="6"/></g><circle cx="320" cy="262" r="54" fill="var(--leaf)"/><circle cx="252" cy="322" r="32" fill="var(--leaf2)"/><circle cx="390" cy="296" r="30" fill="var(--leaf2)"/><g><circle cx="384" cy="540" r="11" fill="none" stroke="var(--trunk)" stroke-width="4"/><path d="M372 551 L404 551" stroke="var(--leaf2)" stroke-width="6" stroke-linecap="round"/></g>';
      if (owned('kaefer')) g += ladybug(324, 470);
      if (owned('laterne')) g += lantern(380, 340);
      if (owned('vogelhaus')) g += birdhouse(282, 420);
    } else if (stage === 4) {
      g = '<path d="M302 560 C306 450 308 330 312 220 L330 220 C334 330 336 450 340 560 Z" fill="var(--trunk)"/><g stroke="var(--trunk)" stroke-linecap="round" fill="none"><path d="M314 350 C280 325 250 300 215 265" stroke-width="10"/><path d="M328 320 C365 295 400 272 435 245" stroke-width="10"/><path d="M316 260 C305 230 292 205 275 180" stroke-width="6"/></g><circle cx="320" cy="180" r="62" fill="var(--leaf2)"/><circle cx="208" cy="250" r="56" fill="var(--leaf)"/><circle cx="442" cy="232" r="52" fill="var(--leaf)"/><g fill="var(--trunk)"><circle cx="250" cy="320" r="11"/><ellipse cx="240" cy="337" rx="13" ry="17"/><path d="M227 337 C208 327 210 302 228 307 C223 317 228 327 234 334 Z"/></g>';
      if (owned('baumhaus')) g += house(352, 300);
      if (owned('kaefer')) g += ladybug(324, 480);
      if (owned('laterne')) g += lantern(474, 304);
      if (owned('vogelhaus')) g += birdhouse(292, 420);
      if (owned('haengematte')) g += hammock(222, 300, 300);
    } else {
      g = '<path d="M296 590 C300 470 302 330 308 200 L332 200 C338 330 340 470 344 590 Z" fill="var(--trunk)"/><g stroke="var(--trunk)" stroke-linecap="round" fill="none"><path d="M312 320 C260 290 210 260 165 215" stroke-width="16"/><path d="M328 300 C380 270 430 240 485 200" stroke-width="15"/><path d="M312 410 C270 395 230 375 185 350" stroke-width="11"/><path d="M328 400 C370 385 420 365 465 335" stroke-width="10"/><path d="M314 220 C300 180 280 150 255 115" stroke-width="9"/><path d="M326 220 C345 180 365 150 392 115" stroke-width="7"/></g>';
      const m = data.dropsBy.mathe || 0, d = data.dropsBy.deutsch || 0;
      const rm = Math.min(90, 40 + m / 6), rd = Math.min(84, 36 + d / 6);
      g += `<circle cx="320" cy="150" r="64" fill="var(--leaf2)"/><circle cx="160" cy="195" r="${rm.toFixed(0)}" fill="var(--leaf)"/><circle cx="492" cy="185" r="${rd.toFixed(0)}" fill="var(--leaf)"/><circle cx="178" cy="342" r="30" fill="var(--track)"/><circle cx="470" cy="328" r="28" fill="var(--track)"/><circle cx="250" cy="105" r="26" fill="var(--track)"/><circle cx="396" cy="106" r="20" fill="var(--track)"/>`;
      g += '<g fill="var(--trunk)"><circle cx="420" cy="262" r="13"/><ellipse cx="408" cy="282" rx="16" ry="20"/><path d="M392 282 C370 270 372 240 392 246 C386 258 392 270 400 278 Z"/></g>';
      if (owned('baumhaus')) g += house(196, 262);
      if (owned('kaefer')) g += ladybug(324, 480);
      if (owned('laterne')) g += lantern(470, 250);
      if (owned('vogelhaus')) g += birdhouse(290, 450);
      if (owned('haengematte')) g += hammock(372, 450, 372);
      if (owned('schaukel')) g += swing(186, 356, 470);
      g += lab(140, 120, 'Mathe') + lab(500, 110, 'Deutsch');
    }
    const cats = Math.min(4, Object.keys(data.fehlerheft).length);
    const catPos = [[230, 556], [400, 566], [560, 560], [120, 566]];
    for (let i = 0; i < cats; i++) g += caterpillar(catPos[i][0], catPos[i][1]);
    const bf = Math.min(5, data.butterflies);
    const bfPos = [[560, 300], [90, 300], [580, 160], [70, 440], [600, 420]];
    for (let i = 0; i < bf; i++) g += butterfly(bfPos[i][0], bfPos[i][1]);
    return `<svg viewBox="${stage <= 2 ? '120 330 400 270' : '0 0 640 600'}" role="img" aria-label="Dein Lernbaum, Stufe ${stage}: ${STAGES[stage - 1].name}" ${opts.style ? `style="${opts.style}"` : ''}><ellipse cx="320" cy="572" rx="300" ry="26" fill="var(--accent-soft)"/>${g}${creature}</svg>`;
  }

  /* ---------- Ansichten ---------- */
  let view = 'start';
  let chooseSubject = 'mathe';
  let confirmReset = false;
  function go(v) { view = v; confirmReset = false; render(); window.scrollTo(0, 0); }

  const ICON = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/></svg>',
    learn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h11a3 3 0 013 3v12H7a3 3 0 01-3-3z"/><path d="M8 9h6M8 13h6"/></svg>',
    tree: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="9" r="6"/><path d="M12 15v6M9 21h6"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4h12v16H6z"/><path d="M9 8h6M9 12h4"/></svg>',
    star: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><polygon points="12,2 15,9 22,9 16.5,13.5 18.5,21 12,16.5 5.5,21 7.5,13.5 2,9 9,9" fill="var(--star)"/></svg>',
    speak: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 010 7"/></svg>',
    gear: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>'
  };
  function nav() {
    const fh = dueKeys().length;
    const b = (v, label, icon) => `<button data-act="go" data-arg="${v}" ${view === v || (v === 'choose' && view === 'session') ? 'aria-current="page"' : ''}>${icon}<span>${label}</span></button>`;
    return `<nav class="bottom" aria-label="Hauptmenü">${b('start', 'Start', ICON.home)}${b('choose', 'Üben', ICON.learn)}${b('tree', 'Lernbaum', ICON.tree)}${b('fehlerheft', fh ? `Fehlerheft (${fh})` : 'Fehlerheft', ICON.book)}</nav>`;
  }
  function stageInfo() {
    const n = stageOf(data.drops), cur = STAGES[n - 1], nxt = STAGES[n];
    const need = nxt ? nxt.min : Math.ceil((data.drops + 1) / 100) * 100;
    const from = cur.min;
    const pct = Math.max(4, Math.min(100, Math.round(100 * (data.drops - from) / (need - from))));
    let say;
    const cr = esc(data.profile.creature);
    if (n === 1) say = data.drops === 0 ? `Hallo! Ich bin ${cr}. Jede richtige Aufgabe ist ein Wissenstropfen für unseren Samen.` : `Noch ${need - data.drops} Wissenstropfen, dann keimt unser Samen!`;
    else if (nxt) say = `Noch ${need - data.drops} Tropfen bis zur Stufe ${n + 1}: ${nxt.name}.`;
    else say = 'Jeder Ast wächst mit seinem Fach. Weiter so, dann wird er immer dichter!';
    return { n, name: cur.name, have: data.drops, need, pct, say, nextName: nxt ? nxt.name : null };
  }

  function vWelcome() {
    return `<div class="page" style="max-width:640px;justify-content:center">
<div class="card center pop" style="gap:16px;padding:28px">
<div style="width:220px">${treeSVG(1)}</div>
<h1>Willkommen beim Lernbaum!</h1>
<p class="muted">Hier wächst aus einem kleinen Samen ein großer Baum. Jede richtig gelöste Aufgabe ist ein Wissenstropfen. Dein Lern-Lebewesen gießt damit den Baum.</p>
<div class="field" style="width:100%;text-align:left"><label for="nick" class="label">Wie soll ich dich nennen? (Spitzname)</label><input id="nick" type="text" maxlength="16" autocomplete="off" placeholder="zum Beispiel Sternchen"></div>
<div class="field" style="width:100%;text-align:left"><label for="crea" class="label">Wie heißt dein Lern-Lebewesen?</label><input id="crea" type="text" maxlength="16" autocomplete="off" value="Knospi"></div>
<p class="small muted">Bitte keinen echten Namen eingeben. Alles bleibt nur auf diesem Gerät.</p>
<button class="btn big" data-act="welcome">Los geht's</button>
</div></div>`;
  }
  function vStart() {
    const st = stageInfo();
    const due = dueKeys().length;
    const lt = data.lastTopic;
    let sugg = { subject: 'mathe', topic: 'kuerzen' };
    if (lt) sugg = lt;
    const subj = C.SUBJECTS.find((s) => s.id === sugg.subject);
    const tTitle = sugg.topic === 'mix' ? 'Gemischt' : subj.topics[sugg.topic].title;
    const hi = data.profile.nick ? `Hallo, ${esc(data.profile.nick)}!` : 'Hallo!';
    const streak = data.streak.days > 1 ? `${data.streak.days} Tage in Folge geübt` : 'Schön, dass du da bist.';
    const subjects = C.SUBJECTS.map((s) => {
      const d = data.dropsBy[s.id] || 0;
      return `<div class="card" style="gap:8px"><div class="spread"><b>${s.name}</b><span class="small muted">${d} Tropfen</span></div><div class="bar leaf"><i style="width:${Math.min(100, 4 + d / 2)}%"></i></div></div>`;
    }).join('');
    return `<div class="page">
<div class="spread"><div><h1>${hi}</h1><p class="muted">${streak}</p></div>
<div class="row"><span class="pill">${ICON.star}${data.stars} Sterne</span><button class="btn plain" style="min-height:48px;padding:0 14px" data-act="go" data-arg="settings" aria-label="Einstellungen">${ICON.gear}</button></div></div>
<div class="grid-2">
<div style="display:flex;flex-direction:column;gap:20px">
<div class="card hero" style="padding:26px 28px;gap:12px">
<div class="label">Heute üben · ${data.profile.minutes} Minuten</div>
<div style="font-size:clamp(24px,3.4vw,30px);font-weight:800;line-height:1.2">${subj.name}: ${esc(tTitle)}</div>
<div>Danach gibt es 10 Sterne, und jeder richtige Schritt lässt deinen Baum wachsen.</div>
<div class="row" style="margin-top:6px"><button class="btn big light" data-act="start" data-arg="${sugg.subject}|${sugg.topic}">Übung starten</button><button class="btn" style="background:transparent;border:2px solid var(--on-accent);color:var(--on-accent)" data-act="go" data-arg="choose">Anderes Thema</button></div>
</div>
<div class="card"><div class="label">Fehlerheft</div>
<div style="font-size:22px;font-weight:800">${due ? `${due} ${due === 1 ? 'Raupe wartet' : 'Raupen warten'} auf dich` : 'Heute ist nichts fällig'}</div>
<div class="small muted">Falsch gelöste Aufgaben kommen nach 1, 3 und 7 Tagen wieder. Wer sie dreimal schafft, verwandelt die Raupe in einen Schmetterling.</div>
${due ? '<button class="btn ghost" style="align-self:flex-start" data-act="review">Fehlerheft üben</button>' : ''}</div>
</div>
<div class="card"><div class="label">Dein Lernbaum</div>
<button data-act="go" data-arg="tree" style="border:0;background:var(--sky);border-radius:18px;padding:0" aria-label="Zum Lernbaum">${treeSVG(st.n, { style: 'width:100%;height:220px;display:block' })}</button>
<div><b>Stufe ${st.n}: ${st.name}</b><div class="small muted">${st.have} von ${st.need} Wissenstropfen</div></div>
<div class="bar"><i style="width:${st.pct}%"></i></div>
</div>
</div>
<div class="grid">${subjects}</div>
</div>`;
  }
  function vChoose() {
    const s = C.SUBJECTS.find((x) => x.id === chooseSubject);
    const tiles = Object.keys(s.topics).map((k) => {
      const t = s.topics[k];
      return `<button class="tile" data-act="start" data-arg="${s.id}|${k}"><b>${esc(t.title)}</b><span class="small muted">${esc(t.kc)}</span></button>`;
    }).join('');
    return `<div class="page">
<h1>Was möchtest du üben?</h1>
<div class="tabs" role="group" aria-label="Fach">${C.SUBJECTS.map((x) => `<button class="tab" data-act="subject" data-arg="${x.id}" aria-pressed="${x.id === chooseSubject}">${x.name}</button>`).join('')}</div>
<div class="grid">
<button class="tile" data-act="start" data-arg="${s.id}|mix" style="background:var(--accent-soft);border-color:var(--accent)"><b>Gemischt</b><span class="small muted">Alle ${s.name}-Themen durcheinander, gut vor einer Arbeit</span></button>
${tiles}</div>
<p class="small muted">Eine Einheit dauert ${data.profile.minutes} Minuten. Die Zeit läuft nur, solange die App offen ist.</p>
</div>`;
  }
  function vSession() {
    const t = S.task, a = S.answered, cur = S.queue[S.pos];
    const left = Math.max(0, data.profile.minutes * 60000 - S.activeMs);
    const subj = C.SUBJECTS.find((x) => x.id === t.subject);
    let body = '';
    if (t.big) {
      body += `<div class="row" style="justify-content:center;gap:24px"><div class="frac"><span>${t.big.num}</span><i></i><span>${t.big.den}</span></div>${t.big.arrow ? `<span style="font-size:40px;font-weight:800">=</span><div class="frac"><span>?</span><i></i><span>${esc(t.big.arrow.split('/ ')[1])}</span></div>` : ''}</div>`;
    }
    if (t.sentence) body += `<div class="sentence">${t.sentence}</div>`;
    if (t.type === 'choice') {
      const wide = t.small || t.options.some((o) => o.length > 18);
      body += `<div class="options${wide ? ' wide' : ''}">${t.options.map((o) => {
        let cls = '';
        if (a) { if (o === t.answer) cls = ' ok'; else if (o === a.given) cls = ' bad'; }
        return `<button class="opt${cls}" data-act="choice" data-arg="${esc(o)}" ${a ? 'disabled style="opacity:1"' : ''}>${esc(o).replace(/(.{6,})(objekt)$/, '$1&shy;$2')}</button>`;
      }).join('')}</div>`;
    } else if (t.type === 'number') {
      body += `<form class="answer" data-form="number"><label class="sr" for="ans" style="position:absolute;left:-9999px">Deine Antwort</label><input id="ans" inputmode="decimal" autocomplete="off" ${a ? `value="${esc(a.given)}" disabled` : ''}>${t.unit ? `<span class="unit">${t.unit}</span>` : ''}${a ? '' : '<button class="btn big" type="submit">Prüfen</button>'}</form>`;
    } else if (t.type === 'fraction') {
      const g = a ? a.given || [] : [];
      body += `<form class="answer" data-form="fraction"><div class="fracin"><input id="fz" aria-label="Zähler" inputmode="numeric" autocomplete="off" ${a ? `value="${g[0] || ''}" disabled` : ''}><i></i><input id="fn" aria-label="Nenner" inputmode="numeric" autocomplete="off" ${a ? `value="${g[1] || ''}" disabled` : ''}></div>${a ? '' : '<button class="btn big" type="submit">Prüfen</button>'}</form>`;
    }
    let fb = '';
    if (a && a.ok) fb = `<div class="fb ok pop" role="status"><div><strong>${esc(a.title)}</strong>${esc(t.explainRight)}</div><button class="btn" data-act="next" autofocus>${S.timeUp ? 'Zum Abschluss' : 'Weiter'}</button></div>`;
    if (a && !a.ok) fb = `<div class="fb bad pop" role="status"><div><strong>${esc(a.title)}</strong>${a.note ? esc(a.note) + ' ' : ''}${esc(t.explainWrong)}<div class="small" style="margin-top:6px;font-weight:700;color:var(--muted)">Diese Aufgabe kommt gleich noch einmal und dann im Fehlerheft.</div></div><button class="btn dark" data-act="next">${S.timeUp ? 'Zum Abschluss' : 'Weiter'}</button></div>`;
    const done = S.pos, total = S.reviewOnly ? S.queue.length : null;
    return `<div class="page" style="gap:16px">
<div class="sessionhead">
<button class="btn plain" style="min-height:50px;padding:0 16px" data-act="quit">Beenden</button>
<div class="sh-title"><div style="font-size:clamp(18px,2.4vw,22px);font-weight:800">${subj.name} · ${esc(t.topicTitle)}</div>
<div class="small muted">${total ? `Aufgabe ${Math.min(done + 1, total)} von ${total}` : `${S.right} richtig · ${S.drops} Tropfen gesammelt`}</div></div>
<div class="timer" aria-label="Verbleibende Zeit"><svg width="34" height="34" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="14" fill="none" stroke="var(--track)" stroke-width="5"/><circle id="timering" cx="18" cy="18" r="14" fill="none" stroke="var(--accent)" stroke-width="5" stroke-dasharray="${(88 * left / (data.profile.minutes * 60000)).toFixed(1)} 88" transform="rotate(-90 18 18)"/></svg><b id="timeleft">${fmt(left)}</b></div>
</div>
${S.timeUp && !a ? '<div class="chip" style="align-self:center;background:var(--accent-soft)">Die Zeit ist um. Diese Aufgabe noch, dann bist du fertig.</div>' : ''}
<div class="card task">
${cur.repeat ? '<div class="chip">Wiederholung: die war vorhin knifflig</div>' : ''}${cur.review ? '<div class="chip">Aus deinem Fehlerheft</div>' : ''}
<div class="row" style="justify-content:center;flex-wrap:nowrap"><div class="prompt">${esc(t.prompt)}</div><button class="btn plain" style="min-height:48px;width:48px;padding:0;flex-shrink:0" data-act="speak" aria-label="Aufgabe vorlesen">${ICON.speak}</button></div>
${body}
${fb}
${!a && !S.hint ? '<button class="hintbtn" data-act="hint">Tipp anzeigen</button>' : ''}
${!a && S.hint ? `<div class="muted">Tipp: ${esc(t.hint)}</div>` : ''}
</div></div>`;
  }
  function vDone() {
    const r = S.result;
    const stageUp = S.stageAfter > S.stageBefore;
    const fhCount = Object.keys(data.fehlerheft).length;
    return `<div class="page" style="max-width:760px">
<div class="card center pop" style="gap:16px;padding:28px">
${stageUp ? `<div style="width:240px">${treeSVG(S.stageAfter)}</div><h1>Dein Baum ist gewachsen!</h1><p>Stufe ${S.stageAfter}: <b>${STAGES[S.stageAfter - 1].name}</b></p>` : `<svg width="72" height="72" viewBox="0 0 24 24" aria-hidden="true"><polygon points="12,2 15,9 22,9 16.5,13.5 18.5,21 12,16.5 5.5,21 7.5,13.5 2,9 9,9" fill="var(--star)"/></svg><h1>${r.full ? 'Geschafft!' : 'Gut, dass du geübt hast!'}</h1>`}
<div class="row" style="justify-content:center">
<div class="stat" style="background:var(--accent-soft)"><b style="color:var(--accent)">${S.drops}</b>Wissenstropfen</div>
<div class="stat" style="background:var(--accent-soft)"><b style="color:var(--accent)">${S.firstTry}</b>beim ersten Versuch richtig</div>
<div class="stat" style="background:var(--star-soft)"><b style="color:var(--star)">${r.stars}</b>Sterne</div>
</div>
${S.butterflies ? `<p><b>${S.butterflies} ${S.butterflies === 1 ? 'Raupe ist' : 'Raupen sind'} zum Schmetterling geworden!</b> Diese Aufgaben sitzen jetzt.</p>` : ''}
${S.wrong ? `<p>Fehler sind Lernchancen: ${fhCount} ${fhCount === 1 ? 'Aufgabe wartet' : 'Aufgaben warten'} im Fehlerheft und ${fhCount === 1 ? 'kommt' : 'kommen'} morgen, in 3 und in 7 Tagen wieder.</p>` : '<p>Alles richtig. Stark!</p>'}
${r.full ? '' : `<p class="small muted">Sterne gibt es für eine ganze Einheit von ${data.profile.minutes} Minuten. Die Wissenstropfen hast du trotzdem gesammelt.</p>`}
<div class="row" style="justify-content:center"><button class="btn big" data-act="go" data-arg="tree">Zum Lernbaum</button><button class="btn ghost" data-act="go" data-arg="choose">Noch eine Einheit</button></div>
</div></div>`;
  }
  function vTree() {
    const st = stageInfo();
    const shop = SHOP.map((i) => {
      const have = data.owned.includes(i.id), open = st.n >= i.min, afford = data.stars >= i.price;
      const right = have ? '<span class="small" style="font-weight:800;color:var(--accent)">gehört dir</span>'
        : open ? `<button class="price" data-act="buy" data-arg="${i.id}" ${afford ? '' : 'disabled style="opacity:.5"'} aria-label="${i.name} für ${i.price} Sterne">${i.price} ★</button>`
          : `<span class="small muted" style="font-weight:700">ab Stufe ${i.min}</span>`;
      return `<div class="shopitem"><div><b>${i.name}</b><div class="small muted">${i.note}</div></div>${right}</div>`;
    }).join('');
    return `<div class="page">
<div class="grid-2">
<div class="tree-wrap">${treeSVG(st.n)}</div>
<div style="display:flex;flex-direction:column;gap:14px">
<div class="card" style="gap:8px"><div class="label">Stufe ${st.n} von 5</div><h2>${st.name}</h2>
<div class="bar"><i style="width:${st.pct}%"></i></div><div class="small muted" style="font-weight:700">${st.have} von ${st.need} Wissenstropfen</div>
<div class="say"><b>${esc(data.profile.creature)}:</b> ${st.say}</div></div>
<div class="row"><span class="pill">${ICON.star}${data.stars} Sterne</span><span class="pill" style="background:var(--accent-soft)">${data.butterflies} Schmetterlinge</span></div>
<div class="card" style="gap:4px"><div class="label">Freischalten</div>${shop}</div>
</div></div></div>`;
  }
  function vFehlerheft() {
    const keys = Object.keys(data.fehlerheft).sort((a, b) => data.fehlerheft[a].due.localeCompare(data.fehlerheft[b].due));
    const t = today();
    const items = keys.map((k) => {
      const e = data.fehlerheft[k];
      const task = C.makeTask(k);
      const d = daysBetween(t, e.due);
      const when = d <= 0 ? '<b style="color:var(--star)">heute fällig</b>' : d === 1 ? 'morgen' : `in ${d} Tagen`;
      const what = task ? (task.big ? `${task.prompt} ${task.big.num}/${task.big.den}` : task.sentence ? task.sentence.replace(/<[^>]+>/g, '') : task.prompt) : '';
      return `<div class="entry"><svg width="34" height="20" viewBox="0 0 34 20" aria-hidden="true"><g fill="var(--leaf2)" stroke="var(--leaf)" stroke-width="2"><circle cx="7" cy="12" r="6"/><circle cx="17" cy="10" r="6"/><circle cx="27" cy="12" r="6"/></g></svg><div><b>${esc(e.title)}</b><div class="small muted" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(what)}</div></div><div class="small" style="text-align:right">${when}<div class="muted">${e.step} von 3 geschafft</div></div></div>`;
    }).join('');
    const due = dueKeys().length;
    return `<div class="page">
<div class="spread"><div><h1>Fehlerheft</h1><p class="muted">Jede Raupe ist eine Aufgabe, die noch nicht sitzt. Löse sie an drei Tagen richtig, dann wird ein Schmetterling daraus.</p></div>
${due ? `<button class="btn big" data-act="review">${due} fällige üben</button>` : ''}</div>
<div class="row"><span class="pill" style="background:var(--accent-soft)">${data.butterflies} Schmetterlinge</span><span class="pill">${keys.length} Raupen</span></div>
<div class="card"><div class="list">${items || '<p class="muted">Noch keine Raupen. Wenn eine Aufgabe nicht klappt, landet sie hier und kommt später wieder.</p>'}</div></div>
</div>`;
  }
  function vSettings() {
    const themes = Object.keys(THEMES).map((k) => `<button class="tab" data-act="theme" data-arg="${k}" aria-pressed="${data.profile.theme === k}"><span class="swatch" style="background:${THEMES[k].accent};vertical-align:middle;margin-right:8px"></span>${k}</button>`).join('');
    const mins = [5, 10, 15, 20, 30].map((m) => `<button class="tab" data-act="minutes" data-arg="${m}" aria-pressed="${data.profile.minutes === m}">${m} Min.</button>`).join('');
    return `<div class="page" style="max-width:820px">
<h1>Einstellungen</h1>
<div class="card"><div class="field"><label class="label" for="nick">Spitzname</label><input id="nick" type="text" maxlength="16" value="${esc(data.profile.nick)}"></div>
<div class="field"><label class="label" for="crea">Name des Lern-Lebewesens</label><input id="crea" type="text" maxlength="16" value="${esc(data.profile.creature)}"></div>
<button class="btn" style="align-self:flex-start" data-act="saveNames">Namen speichern</button></div>
<div class="card"><div class="label">Farben</div><div class="tabs">${themes}</div></div>
<div class="card"><div class="label">Länge einer Übungseinheit</div><div class="tabs">${mins}</div></div>
<div class="card"><div class="label">Daten und Datenschutz</div>
<p class="small">Alle Daten bleiben nur auf diesem Gerät. Die App sendet nichts ins Internet, es gibt kein Konto und kein Tracking.</p>
<div class="row"><button class="btn plain" data-act="export">Sicherung herunterladen</button><label class="btn plain" style="cursor:pointer">Sicherung laden<input id="importfile" type="file" accept="application/json" style="display:none"></label></div>
<button class="btn plain" style="align-self:flex-start;color:var(--star)" data-act="reset">${confirmReset ? 'Wirklich alles löschen? Noch einmal tippen' : 'Alles zurücksetzen'}</button></div>
<p class="small muted">Lernbaum, Phase 1 · Aufgaben nach den Kerncurricula Niedersachsen, Klasse 6, Mathe und Deutsch.</p>
</div>`;
  }

  function render() {
    applyTheme();
    const app = document.getElementById('app');
    if (!data.profile.nick && !data.welcomed) { app.innerHTML = vWelcome(); return; }
    const map = { start: vStart, choose: vChoose, session: vSession, done: vDone, tree: vTree, fehlerheft: vFehlerheft, settings: vSettings };
    if ((view === 'session' || view === 'done') && !S) view = 'start';
    app.innerHTML = (map[view] || vStart)() + (view === 'session' ? '' : nav());
    if (view === 'session' && !S.answered) {
      const f = document.getElementById('ans') || document.getElementById('fz');
      if (f && window.matchMedia('(pointer:fine)').matches) f.focus();
    }
    const imp = document.getElementById('importfile');
    if (imp) imp.addEventListener('change', importData);
  }

  /* ---------- Aktionen ---------- */
  function speak() {
    if (!('speechSynthesis' in window) || !S) return;
    const t = S.task;
    let text = t.prompt;
    if (t.big) text += ` ${t.big.num} durch ${t.big.den}`;
    if (t.sentence) text += ' ' + t.sentence.replace(/<[^>]+>/g, '');
    if (t.type === 'choice') text += '. Möglichkeiten: ' + t.options.join(', ');
    const u = new SpeechSynthesisUtterance(text); u.lang = 'de-DE'; u.rate = 0.95;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }
  function exportData() {
    const blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'lernbaum-sicherung-' + today() + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  function importData(ev) {
    const f = ev.target.files && ev.target.files[0];
    if (!f) return;
    f.text().then((txt) => {
      const d = JSON.parse(txt);
      if (!d || d.v !== 1 || typeof d.drops !== 'number') throw new Error('bad');
      data = Object.assign(fresh(), d); data.profile = Object.assign(fresh().profile, d.profile || {});
      save(); go('start');
    }).catch(() => { alertInline('Diese Datei ist keine Lernbaum-Sicherung.'); });
  }
  function alertInline(msg) {
    const p = document.createElement('div');
    p.className = 'chip'; p.style.cssText = 'position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:9'; p.textContent = msg;
    document.body.appendChild(p); setTimeout(() => p.remove(), 3500);
  }

  document.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-act]');
    if (!el || el.disabled) return;
    const act = el.getAttribute('data-act'), arg = el.getAttribute('data-arg');
    if (act === 'go') { if (arg === 'choose' && S && view === 'session') return; go(arg); }
    else if (act === 'welcome') {
      data.profile.nick = cleanName(document.getElementById('nick').value, 'Lernprofi');
      data.profile.creature = cleanName(document.getElementById('crea').value, 'Knospi');
      data.welcomed = true; save(); go('start');
    } else if (act === 'subject') { chooseSubject = arg; render(); }
    else if (act === 'start') { const [s, t] = arg.split('|'); startSession(s, t, false); }
    else if (act === 'review') { startSession(null, 'review', true); }
    else if (act === 'choice') answer(arg);
    else if (act === 'next') next();
    else if (act === 'hint') { S.hint = true; render(); }
    else if (act === 'speak') speak();
    else if (act === 'quit') { if (S.right + S.wrong === 0) { clearInterval(timerId); S = null; go('start'); } else finish(false); }
    else if (act === 'buy') {
      const it = SHOP.find((x) => x.id === arg);
      if (it && data.stars >= it.price && !data.owned.includes(it.id)) { data.stars -= it.price; data.owned.push(it.id); save(); render(); }
    } else if (act === 'theme') { data.profile.theme = arg; save(); render(); }
    else if (act === 'minutes') { data.profile.minutes = Number(arg); save(); render(); }
    else if (act === 'saveNames') {
      data.profile.nick = cleanName(document.getElementById('nick').value, data.profile.nick || 'Lernprofi');
      data.profile.creature = cleanName(document.getElementById('crea').value, 'Knospi');
      save(); alertInline('Gespeichert'); render();
    } else if (act === 'export') exportData();
    else if (act === 'reset') {
      if (!confirmReset) { confirmReset = true; render(); return; }
      try { localStorage.removeItem(KEY); } catch (e) { /* ohne Speicher */ } load(); S = null; confirmReset = false; view = 'start'; render();
    }
  });
  document.addEventListener('submit', (ev) => {
    const f = ev.target.closest('[data-form]');
    if (!f) return;
    ev.preventDefault();
    if (f.getAttribute('data-form') === 'number') {
      const v = document.getElementById('ans').value.trim().replace(',', '.');
      if (v === '' || isNaN(Number(v))) { document.getElementById('ans').focus(); return; }
      answer(Number(v));
    } else {
      const z = parseInt(document.getElementById('fz').value, 10), n = parseInt(document.getElementById('fn').value, 10);
      if (!z || !n) { (z ? document.getElementById('fn') : document.getElementById('fz')).focus(); return; }
      answer([z, n]);
    }
  });
  document.addEventListener('visibilitychange', () => { if (S) S.lastTick = Date.now(); });

  window.LB_DEBUG = { get data() { return data; }, get session() { return S; }, stageOf, treeSVG };
  render();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
