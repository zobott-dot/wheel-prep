"use strict";
/* Wheel Prep, part 1: helpers, settings, sound, clocks, the board, the wheel, and the controls under it. */

/* Where this page lives, wherever it is hosted; used in the message a player sends. */
const HOME_URL = location.origin + location.pathname.replace(/index\.html$/, "");

/* ---------- small helpers ---------- */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const money = n => (n < 0 ? "-$" : "$") + Math.abs(Math.round(n)).toLocaleString("en-US");
const isL = c => c >= "A" && c <= "Z";
const VOW = "AEIOU", ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", FREQ = "TNSRHLDCMGPBFYWKVXZJQ";
const letters = t => [...t].filter(isL);
const count = (t, L) => [...t].filter(c => c === L).length;
const plain = s => s.toUpperCase().replace(/&/g, "AND").replace(/[^A-Z]/g, "");
const clean = s => (s || "").replace(/[^A-Za-z0-9]/g, "").slice(0, 12);
const cap = s => s[0].toUpperCase() + s.slice(1);
const plural = (n, w, ws) => n + " " + (n === 1 ? w : ws || w + "s");
const NUM = ["none", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
/* Saved data keeps its first prefix, so progress from the first version carries over. */
const mem = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem("mn." + k)); return v ?? d } catch { return d } },
  set(k, v) { this.put(k, v) },
  /* true if it was kept; a full phone or a private window can refuse */
  put(k, v) { try { if (v === null) localStorage.removeItem("mn." + k); else localStorage.setItem("mn." + k, JSON.stringify(v)); return true } catch { return false } }
};
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) } return h >>> 0 };
const rng = s => { let a = hash(String(s)); return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } };
const shuf = (a, r = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
const any = (a, r = Math.random) => a[Math.floor(r() * a.length)];
const lev = (a, b) => { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q } return p[b.length] };

/* ---------- settings and saved progress ---------- */
const PRE = {
  reh: { diff: 1, skill: 0, call: 0, rev: 1300, bon: 20, used: 1 },
  show: { diff: 2, skill: 1, call: 10, rev: 900, bon: 10, used: 1 },
  pres: { diff: 3, skill: 2, call: 5, rev: 650, bon: 7, used: 0 }
};
/* Somebody new starts at an easy pace: no turn clocks, friendly rivals, and every clock that's left running slower */
const NEWBIE = !mem.get("set", null) && !mem.get("stats", null);
const SET = Object.assign({ name: "", look: "a", ...(NEWBIE ? PRE.reh : PRE.show), slow: NEWBIE ? 1 : 0, big: 0, ans: "type", snd: 1, offR: [], offC: [], prac: 1, xw: 1, chat: 1, auto: 1, bday: "" }, mem.get("set", {}));
if (SET.name === "Carol" && !mem.get("set", {})?.look) SET.look = "b";
const saveSet = () => mem.set("set", SET), SPD = () => SET.slow ? .62 : 1;
/* Things that only need saying once */
const ONCE = mem.get("once", {}) || {}, once = k => { if (ONCE[k]) return false; ONCE[k] = 1; mem.set("once", ONCE); return true };
const preset = () => Object.keys(PRE).find(k => Object.keys(PRE[k]).every(x => PRE[k][x] === SET[x])) || "";
const ST0 = () => ({ toss: [0, 0, 0], solve: [0, 0, 0], bonus: [0, 0], dec: [0, 0], calls: [0, 0], games: 0, wins: 0, best: 0, cat: {}, stubs: {}, road: {}, days: [], bests: {}, stamps: {}, side: 0, played: [], steps: {}, solves: 0, slowT: 0, passT: 0 });
const ST = Object.assign(ST0(), mem.get("stats", {}) || {});
const saveST = () => mem.set("stats", ST);
const catStat = (p, ok) => { const c = p.k || p.c; const a = ST.cat[c] ||= [0, 0]; a[0]++; if (ok) a[1]++; saveST() };

/* A dated best for each kind of game. True when v beats it. */
const best = (k, v) => { const b = ST.bests[k]; if (v > 0 && (!b || v > b.v)) { ST.bests[k] = { v, d: Date.now() }; saveST(); return true } return false };
const bestOf = k => ST.bests[k]?.v || 0;

/* ---------- sound: every tone is made here ---------- */
/* A phone cuts a page's sound off when it locks, when another app or a call comes up, and while its keyboard listens. It doesn't
   give the sound back by itself. The page has to ask, some phones only listen during a tap, and now and then the old sound system
   never speaks again. So every sound asks, every tap asks, and the first tap after the page was away starts a new system. */
let AC, CLAP, BORN = 0, TAP = 0, AWAY = false, HELD = [];
const audio = anew => {
  if (!AC || anew || AC.state === "closed") {
    const old = AC; AC = new (window.AudioContext || window.webkitAudioContext)(); BORN = performance.now(); AWAY = false; old?.close().catch(() => { });
    AC.onstatechange = () => { if (AC.state === "running") { const h = HELD; HELD = []; h.forEach(x => cue(...x)) } }
  }
  if (AC.state !== "running") AC.resume().catch(() => { }); // not only "suspended": an iPhone also says "interrupted"
  return AC
}, grown = () => performance.now() - BORN > 1000; // a new system gets a second to start before anybody gives up on it
/* Plays f now, or as soon as the sound is up. One that would come out too late is dropped, so a quiet spell never ends in a burst of
   old noises; the sound of a tap (mine) may take longer. And after a tap the sound clock has to move. If it stands still, nothing
   was heard, whatever the system says: start a new one and play it there. */
const cue = (f, t = performance.now(), mine = t - TAP < 100) => {
  if (!SET.snd || performance.now() - t > (mine ? 1500 : 300)) return;
  try {
    const a = audio(), c = a.currentTime, up = a.state === "running"; if (up) f(a); else HELD = [...HELD.slice(-7), [f, t, mine]];
    if (mine) setTimeout(() => { if (a.currentTime !== c) return; try { if (a === AC && grown()) audio(1) } catch { } if (up) cue(f, t, mine) }, 400)
  } catch { }
};
const wake = tap => { if (tap) TAP = performance.now(); if (AC && SET.snd) try { audio(tap && grown() && (AWAY || AC.state === "interrupted")) } catch { } };
for (const e of ["pointerup", "touchend", "click", "keydown"]) addEventListener(e, wake, true);
for (const e of ["pageshow", "focus"]) addEventListener(e, () => wake());
document.addEventListener("visibilitychange", () => { if (document.hidden) AWAY = true; else wake() });
const tone = (f, d = .12, type = "triangle", v = .16, at = 0, to = 0) => cue(a => {
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .02)
});
const clap = (v = .5) => cue(a => {
  if (!CLAP) { const n = a.sampleRate * 1.9 | 0, b = a.createBuffer(1, n, a.sampleRate), x = b.getChannelData(0); for (let k = 0; k < 260; k++) { const s = Math.random() ** 1.3 * n * .86 | 0, amp = (1 - s / n) * (.2 + Math.random() * .5), len = 240 + Math.random() * 420 | 0; let p = 0; for (let i = 0; i < len && s + i < n; i++) { const w = Math.random() * 2 - 1; p = p * .45 + w * .55; x[s + i] += p * amp * Math.exp(-i / 95) } } CLAP = b }
  const s = a.createBufferSource(), g = a.createGain(); s.buffer = CLAP; s.playbackRate.value = .92 + Math.random() * .16; g.gain.value = v; s.connect(g).connect(a.destination); s.start()
});
const snd = {
  tick: s => tone(900 + 700 * (s ?? 1), .025, "square", .03), ding: () => { tone(988, .2); tone(1480, .28, "sine", .1, .05) }, no: () => tone(150, .4, "sawtooth", .1),
  bust: () => { tone(420, .9, "sawtooth", .09, 0, 60); tone(210, .9, "triangle", .1, .04, 45) }, lose: () => [294, 247, 196].forEach((f, i) => tone(f, .16, "triangle", .12, i * .12)), pop: () => tone(620, .05, "sine", .1), turn: k => tone(700 + 60 * (k || 0), .07, "triangle", .1),
  buzz: () => tone(440, .16, "square", .08), land: () => { tone(330, .1, "square", .05); tone(660, .16, "triangle", .12, .05) },
  win: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .3, "triangle", .14, i * .1)); clap(.5) }, small: () => { [659, 988].forEach((f, i) => tone(f, .22, "triangle", .14, i * .09)); clap(.22) },
  bell: () => [0, .25, .5].forEach(a => tone(1760, .22, "sine", .14, a)), star: k => tone([784, 988, 1319][k] || 784, .4, "triangle", .16), up: k => tone(440 * 1.06 ** (k || 0), .05, "sine", .06), open: () => [392, 494, 587, 784].forEach((f, i) => tone(f, .34, "triangle", .1, i * .13))
};

/* ---------- the phone itself ---------- */
/* An iPhone only shows a button as pressed on a page that listens for touches */
document.addEventListener("touchstart", () => { }, { passive: true });
/* The screen stays on during a game, because a phone that locks also cuts the sound off. Three minutes without a tap and it may sleep. */
let LOCK = null, NAP = 0;
const doze = () => { clearTimeout(NAP); LOCK?.then(l => l?.release()).catch(() => { }); LOCK = null };
const stayUp = () => { if (!navigator.wakeLock) return; clearTimeout(NAP); NAP = setTimeout(doze, 18e4); if (LOCK) return; const off = () => { if (LOCK === mine) LOCK = null }, mine = LOCK = navigator.wakeLock.request("screen").then(l => { l.onrelease = off; return l }, off) };
for (const e of ["touchend", "click", "keydown"]) addEventListener(e, () => document.body.dataset.view === "play" ? stayUp() : doze(), true); // Safari only says yes as a finger lifts

/* ---------- timers that all stop when a game is left ---------- */
let gen = 0, fast = false, keyH = null;
const T = new Set();
const later = (f, ms) => { const t = setTimeout(() => { T.delete(t); f() }, ms); T.add(t); return t };
const undo = t => { clearTimeout(t); T.delete(t) };
const wait = ms => new Promise(r => later(r, fast ? Math.min(ms, 80) : ms));
/* A pause for an effect. Any tap ends it early, and after ten showings it runs at half length. */
const FX = mem.get("fx", {}) || {};
const fx = (k, ms, whole) => new Promise(r => { const n = FX[k] = (FX[k] || 0) + 1; if (n < 13) mem.set("fx", FX); const g = gen, end = () => { undo(t); removeEventListener("pointerdown", end, true); if (g === gen) r() }, t = later(end, fast ? 60 : ms * (n > 10 && !whole ? .5 : 1)); if (!fast) later(() => addEventListener("pointerdown", end, true), 60) });
const stopAll = () => { release(); T.forEach(clearTimeout); T.clear(); gen++; keyH = null; fast = false; LIVE = STAKE = null; document.body.classList.remove("kbopen", "typing", "tabbed"); $("#play").classList.remove("dark"); rig.idle(); PAUSED = false; $$("#splash,.plus,.fall,.drape,#help").forEach(e => e.remove()); MASK.classList.remove("on") };
let LIVE = null, STAKE = null; // set while leaving would cost something: the words to say about it
const calm = matchMedia("(prefers-reduced-motion:reduce)");
let PAUSED = false; // true while help is open: clocks and toss-up letters wait
function Clock(secs, cb, show = true) {
  let left = secs * 1e3, t0 = 0, run = 0, k = -1, id = 0; const g = gen, all = secs * 1e3;
  const draw = () => { if (!show || g !== gen) return; const n = Math.max(0, Math.ceil(left / 1e3)); if (n !== k) { k = n; const e = $("#sec"), x = $("#clkN"); if (e) { e.textContent = n; e.classList.toggle("low", n <= 5) } if (x) x.textContent = n } rig.clock(left / all) };
  const loop = me => { if (g !== gen || !run || me !== id) return; if (PAUSED) { t0 = performance.now(); return void requestAnimationFrame(() => loop(me)) } const n = performance.now(), was = Math.ceil(left / 1e3); left -= Math.min(250, n - t0) * SPD(); t0 = n; if (show && left < 5000 && left > 0 && Math.ceil(left / 1e3) < was) tone(left < 3000 ? 1320 : 990, .05, "sine", .06); draw(); if (left <= 0) { run = 0; left = 0; cb && cb() } else requestAnimationFrame(() => loop(me)) };
  return { go() { if (!run && left > 0) { run = 1; t0 = performance.now(); const me = ++id; requestAnimationFrame(() => loop(me)) } k = -1; draw(); return this }, hold() { run = 0; return this }, off() { run = 0; if (show) { rig.idle(); const e = $("#sec"); if (e) e.textContent = "" } return this }, draw() { k = -1; draw() }, get left() { return Math.max(0, left / 1e3) }, set left(s) { left = s * 1e3 }, add(s) { left += s * 1e3; if (!run) this.go() }, cut(s) { left = Math.max(1, left - s * 1e3); draw() } }
}
/* ---------- the bulbs round the marquee: a clock, a cheer, and a blackout ---------- */
const rig = {
  n: 60, b: [], k: -1,
  build() { const r = $("#rig"); r.innerHTML = Array.from({ length: this.n }, (_, i) => `<i style="--n:${i}"></i>`).join(""); this.b = [...r.children]; this.lay(); const ro = new ResizeObserver(() => this.lay()); ro.observe($("#marq")) },
  /* evenly spaced, clockwise from the top center */
  lay() { const m = $("#marq"), q = parseFloat(getComputedStyle(m).paddingTop) / 2 || 7, w = m.clientWidth - 2 * q, h = m.clientHeight - 2 * q; if (w < 20) return; const P = 2 * (w + h); this.b.forEach((e, i) => { let d = (i + .5) * P / this.n + w / 2, x, y; d %= P; if (d < w) { x = d; y = 0 } else if (d < w + h) { x = w; y = d - w } else if (d < 2 * w + h) { x = 2 * w + h - d; y = h } else { x = 0; y = P - d } e.style.transform = `translate(${(x + q).toFixed(1)}px,${(y + q).toFixed(1)}px)` }) },
  set(c) { $("#rig").className = c; this.k = -1; if (c !== "clock") this.b.forEach(e => e.className = "") },
  idle() { this.set("idle") },
  clock(f) { const k = Math.ceil(Math.max(0, Math.min(1, f)) * this.n); if (k === this.k) return; if (this.k < 0) $("#rig").className = "clock"; this.k = k; this.b.forEach((e, i) => { const on = i >= this.n - k; e.className = on ? k <= 5 ? "on hot" : "on" : "" }) },
  win() { this.set("win"); later(() => { if ($("#rig").className === "win") this.idle() }, 1400) },
  dark() { this.set("dark") }
};

/* ---------- the board ---------- */
function wrap(t) {
  const w = []; let s = 0;
  t.split(" ").forEach(x => { w.push([s, s + x.length]); s += x.length + 1 });
  const fit = m => { const L = []; for (const [a, b] of w) { const l = L[L.length - 1]; if (l && b - l[0] <= m) l[1] = b; else L.push([a, b]) } return L };
  for (let k = 1; k <= 4; k++) for (let m = Math.max(...w.map(x => x[1] - x[0])); m <= 12; m++) { const L = fit(m); if (L.length <= k) return L }
  return fit(13)
}
/* A puzzle is { t: text, c: category }. A crossword also has cells: [row, column] for each letter of t, and words. */
const full = p => p.words ? p.words.slice(0, -1).join(", ") + " and " + p.words[p.words.length - 1] : p.t;
function mkBoard(el) {
  const o = { p: null, t: "", c: "", vis: new Set(), g: {}, cur: -1, fill: false, blanks: [], tl: {}, st: {} };
  o.set = (p, called = "") => {
    if (el.id === "board") $$(".fall").forEach(e => e.remove());
    o.p = p; const t = o.t = p.t; o.c = p.c; o.g = {}; o.fill = false; o.cur = -1; o.st = {};
    o.vis = new Set([...t].flatMap((ch, i) => !isL(ch) || called.includes(ch) ? [i] : []));
    let h;
    if (p.cells) {
      const R = Math.max(...p.cells.map(c => c[0])) + 1, C = Math.max(...p.cells.map(c => c[1])) + 1; el.style.setProperty("--n", Math.max(10, C)); el.style.setProperty("--l", R * 1.14);
      h = `<div class="lines grid" data-rows="${R}" data-cols="${C}" style="--c:${C}">${p.cells.map(([r, c], i) => `<i class="tl" data-i="${i}" data-r="${r}" data-c="${c}" style="grid-area:${r + 1}/${c + 1};--k:${c + r}"></i>`).join("")}</div>`
    } else {
      const L = wrap(t); el.style.setProperty("--n", Math.max(9, ...L.map(l => l[1] - l[0]))); el.style.setProperty("--l", L.length * 1.42);
      h = `<div class="lines">${L.map(([a, b], r) => `<div class="ln">${[...t.slice(a, b)].map((ch, j) => ch === " " ? '<i class="sp"></i>' : `<i class="tl" data-i="${a + j}" style="--k:${j + r}"></i>`).join("")}</div>`).join("")}</div>`
    }
    el.innerHTML = h + `<div class="cat"><span></span>${el.id === "board" ? '<b id="sec"></b>' : ""}</div>`; el.querySelector(".cat span").textContent = p.c; o.tl = {}; el.querySelectorAll(".tl").forEach(e => o.tl[e.dataset.i] = e); o.paint()
  };
  o.paint = () => {
    for (const i in o.tl) {
      const ch = o.t[i], v = o.vis.has(+i), e = o.tl[i], cls = "tl" + (!isL(ch) ? " pn" : v ? " v" : o.g[i] ? " g" : "") + (o.fill && +i === o.cur ? o.fix ? " cur fix" : " cur" : ""), tx = v ? ch : o.g[i] || "", key = cls + tx;
      if (o.st[i] !== key) { o.st[i] = key; e.className = cls; e.textContent = tx }
    }
    el.setAttribute("role", "img"); el.setAttribute("aria-label", o.c + ". " + (o.p.cells ? o.p.at.map(w => w.map(i => o.vis.has(i) ? o.t[i] : "blank").join(" ")).join(", crossing word, ") : o.t.split(" ").reduce((a, w) => { a.s.push([...w].map((ch, j) => o.vis.has(a.i + j) ? ch : "blank").join(" ")); a.i += w.length + 1; return a }, { s: [], i: 0 }).s.join(", next word, ")))
  };
  o.hidden = () => [...o.t].flatMap((c, i) => o.vis.has(i) ? [] : [i]);
  o.shown = () => 1 - o.hidden().length / letters(o.t).length;
  o.turn = i => { o.vis.add(i); o.paint(); const e = o.tl[i]; if (e) { e.classList.add("new"); later(() => e.classList.remove("new"), 380) } };
  o.open = i => { o.turn(i); snd.turn() };
  o.all = () => { const h = o.hidden(); o.fill = false; [...o.t].forEach((_, i) => o.vis.add(i)); o.g = {}; o.paint(); h.forEach(i => { const e = o.tl[i]; if (e) { e.classList.add("new"); later(() => e.classList.remove("new"), 380) } }) };
  o.win = () => { o.all(); const l = el.querySelector(".lines"); l.classList.remove("won"); void l.offsetWidth; l.classList.add("won"); later(() => l.classList.remove("won"), 1500) };
  o.hit = async (L, each) => { const p = o.hidden().filter(i => o.t[i] === L); p.forEach(i => o.tl[i]?.classList.add("lit")); await wait(330); let k = 0; for (const i of p) { o.turn(i); snd.turn(k++); each?.(); p.forEach(x => o.vis.has(x) || o.tl[x]?.classList.add("lit")); await wait(130) } };
  /* Typing an answer. Some people type only what's missing and some type the whole thing, so a letter that already shows is
     stepped over, and either way of typing it counts. whole: every copy of a called letter is up, as in a round at the wheel. */
  o.start = whole => { o.g = {}; o.fill = true; o.blanks = o.hidden(); o.cur = o.blanks[0] ?? -1; o.pos = 0; o.raw = ""; o.did = []; o.fix = 0; o.whole = whole ?? o.whole; o.paint() };
  o.type = L => {
    if (o.cur < 0) return; const T = o.t, blank = i => o.blanks.includes(i); let i = o.pos; while (i < T.length && !isL(T[i])) i++; if (o.raw != null) o.raw += L;
    let step = i < T.length && !blank(i) && T[i] === L ? i : -1; if (step < 0 && o.whole && [...o.vis].some(j => T[j] === L)) step = Math.max(i - 1, [...T].findIndex((c, j) => j >= i && c === L && !blank(j)));
    if (step >= 0) { o.did.push([o.pos, o.cur, -1]); o.pos = step + 1; const k = o.blanks.find(j => j >= o.pos && !o.g[j]); if (k != null) o.cur = k; return o.paint() }
    const k = o.cur; o.did.push([o.pos, k, k, o.g[k]]); o.g[k] = L; o.pos = k + 1; o.cur = o.blanks.find(j => j > k && !o.g[j]) ?? o.blanks.find(j => !o.g[j]) ?? k; o.paint()
  };
  o.del = () => { const x = o.did.pop(); if (o.raw) o.raw = o.raw.slice(0, -1); if (x) { o.pos = x[0]; o.cur = x[1]; if (x[2] >= 0) { if (x[3]) o.g[x[2]] = x[3]; else delete o.g[x[2]] } } else if (o.g[o.cur]) delete o.g[o.cur]; else { const k = o.blanks.indexOf(o.cur); if (k > 0) { o.cur = o.blanks[k - 1]; delete o.g[o.cur] } o.pos = o.cur } o.paint() };
  o.full = () => o.blanks.every(i => o.g[i]);
  o.right = () => o.blanks.every(i => o.g[i] === o.t[i]);
  o.done = () => o.right() || !!o.raw && (o.raw === letters(o.t).join("") || o.raw === o.blanks.map(i => o.t[i]).join(""));
  o.wrong = () => o.blanks.filter(i => o.g[i] !== o.t[i]).length;
  o.stop = () => { o.fill = false; o.g = {}; o.cur = -1; o.paint() };
  o.shake = () => { el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake") };
  /* go to one tile, to change just that letter: by tapping it, or when a finger slipped */
  o.at = i => { o.cur = o.pos = i; o.raw = null; o.did = []; o.paint() };
  el.addEventListener("click", e => { const i = +(e.target.dataset?.i ?? -1); if (o.fill && o.blanks.includes(i)) o.at(i) });
  return o
}
const B = mkBoard($("#board"));
/* A plain message on the board, such as a round title */
const sign = (t, c) => { B.set({ t: t.replace(/\d/g, d => NUM[d]).toUpperCase().replace(/[^A-Z' &,-]/g, "").replace(/\s+/g, " ").trim(), c }); B.all() };

/* ---------- the wheel ---------- */
const COL = ["#e4405a", "#f3863d", "#f7c84b", "#38b6a4", "#3d84d6", "#8d4bb0", "#ef79a4", "#5fae5a"], DARK = [1, 2, 3, 6];
/* Three arrangements of the same wedges, so nights don't all feel alike. The first is the one links use. */
const BASES = [null, [0, 700, 500, 850, 600, "L", 750, 550, 900, "MIL", 650, 800, 600, 700, 550, "B", "WILD", 800, 500, 650, 900, 600, "PRIZE", "B"], [0, 550, 900, 650, 800, "B", 500, 700, 600, "MIL", 850, 550, "B", 750, 600, 900, "WILD", 500, 700, "L", 650, 800, 600, "PRIZE"]];
const BASE = [0, 600, 800, 550, 700, "B", 650, 900, 500, "MIL", 700, 600, "L", 850, 500, 750, "WILD", 650, 550, 900, "B", 800, 600, "PRIZE"];
/* k is the round; m can change the wheel for a special night: hi doubles it, more adds Bankrupts, plain drops the extras */
const layout = (k, m = {}) => {
  const a = [...(BASES[m.o || 0] || BASE)], at = x => a.indexOf(x); a[0] = k === "r1" ? 2500 : k === "r4" || k === "r5" || m.stakes ? 5000 : 3500;
  if (m.plain || k === "r4" || k === "r5") { a[at("MIL")] = 800; a[at("WILD")] = 500; a[at("PRIZE")] = 750 }
  if (m.stakes || k === "r2" && !m.plain) { a[3] = "MYS"; a[14] = "MYS" }
  if (m.stakes || k === "r3" && !m.plain) a[13] = "EXP";
  if (m.more) { a[3] = "B"; a[15] = "B" }
  return m.hi ? a.map(x => typeof x === "number" ? x * 2 : x) : a
};
const worth = x => typeof x === "number" ? x : { WILD: 500, PRIZE: 500, MIL: 500, MYS: 1000, EXP: 1000 }[x] || 0;
const ENV = Array.from({ length: 24 }, () => "ENV");
const pt = (r, a) => { a = (a - 90) * Math.PI / 180; return [250 + r * Math.cos(a), 250 + r * Math.sin(a)].map(n => n.toFixed(1)).join(" ") };
const slice = (a, b, r) => `M250 250L${pt(r, a)}A${r} ${r} 0 0 1 ${pt(r, b)}Z`;
const dot = (r, a, s, f) => { const [x, y] = pt(r, a).split(" "); return `<circle cx="${x}" cy="${y}" r="${s}" fill="${f}"/>` };
/* [background, text] of a wedge; the landing card uses the same colors */
const wedge = (x, i) => x === "B" ? ["#1b0509", "#fff"] : x === "L" ? ["#fff8e6", "#2b0c14"] : x === "WILD" ? ["#ffffff", "#c81f45"] : x === "MYS" ? ["#4b0618", "#ffe2a0"] : x === "EXP" || x === "MIL" ? ["#2ec9ba", "#04312d"] : x === "ENV" ? (i % 2 ? ["#c81f45", "#fff"] : ["#fff3da", "#2b0c14"]) : i === 0 ? ["#fff3da", "#c81f45"] : [COL[i % 8], x === "PRIZE" ? "#fff" : DARK.includes(i % 8) ? "#2b0c14" : "#fff"];
function drawWheel(svg, lay) {
  let s = '<circle cx="250" cy="250" r="248" fill="#2b0c14"/>';
  const rad = (t, a, sz, f, r = 224) => `<text transform="rotate(${a} 250 250) translate(250 ${250 - r}) rotate(90)" font-size="${sz}" fill="${f}" dominant-baseline="central">${t}</text>`;
  lay.forEach((x, i) => {
    const a = i * 15, [f, ink] = wedge(x, i);
    if (x === "MIL") { s += `<path d="${slice(a - 7.5, a - 2.5, 236)}" fill="#1b0509"/><path data-w="${i}" d="${slice(a - 2.5, a + 2.5, 236)}" fill="${f}"/><path d="${slice(a + 2.5, a + 7.5, 236)}" fill="#1b0509"/>` + rad("ONE MILLION", a, 21, ink, 233) + rad("BANKRUPT", a - 5, 17, "#fff", 233) + rad("BANKRUPT", a + 5, 17, "#fff", 233); return }
    s += `<path data-w="${i}" d="${slice(a - 7.5, a + 7.5, 236)}" fill="${f}" stroke="#2b0c14" stroke-width="1.5"/>`;
    if (typeof x === "number") {
      if (!i) s += `<path d="${slice(a - 7.5, a - 5.6, 236)}${slice(a + 5.6, a + 7.5, 236)}" fill="#c81f45"/>`;
      const d = String(x), z = d.length > 4 ? 23 : 28; s += `<g transform="rotate(${a} 250 250)" fill="${ink}" text-anchor="middle"><text x="250" y="38" font-size="15">$</text>${[...d].map((c, j) => `<text x="250" y="${63 + j * z * .9}" font-size="${z - j * 1.5}">${c}</text>`).join("")}</g>`
    } else if (x === "ENV") s += `<g transform="rotate(${a} 250 250)"><rect x="236" y="30" width="28" height="42" rx="2" fill="${i % 2 ? "#fff3da" : "#2ec9ba"}"/><path d="M236 30l14 17 14-17" fill="none" stroke="#2b0c14" stroke-width="2"/></g>`;
    else s += rad({ B: "BANKRUPT", L: "LOSE A TURN", WILD: "WILD CARD", PRIZE: "PRIZE $500", MYS: "MYSTERY ?", EXP: "EXPRESS" }[x], a, x === "L" ? 25 : 28, ink)
  });
  for (let i = 0; i < 24; i++) s += dot(242, i * 15 + 7.5, 4, "#ffe2a0");
  s += '<circle cx="250" cy="250" r="58" fill="#2b0c14"/><circle cx="250" cy="250" r="50" fill="#c81f45"/>' + Array.from({ length: 12 }, (_, i) => dot(41, i * 30, 3.4, "#ffe2a0")).join("") + '<circle cx="250" cy="250" r="28" fill="#fff3da"/>';
  svg.innerHTML = `<g font-family="'Barlow Condensed','Arial Narrow',sans-serif" font-weight="800">${s}</g>`; svg.style.transform = `rotate(${svg.rot || 0}deg)`
}
const WH = $("#wheel"), WB = $("#wheelBox"), PTR = $("#ptr"), MASK = $("#mask");
MASK.innerHTML = `<path d="M250 2a248 248 0 1 0 .1 0z${slice(-7.5, 7.5, 240)}" fill="#12030a" fill-rule="evenodd"/><path d="${slice(-7.5, 7.5, 240)}" fill="none" stroke="#fff3da" stroke-width="7" stroke-linejoin="round"/>`;
const wheel = {
  live: null, power: .5, dir: 1, lay: [],
  draw(lay) { this.lay = lay; drawWheel(WH, lay) },
  /* Which wedge comes up is decided before the wheel moves. A harder flick only makes the ride longer. */
  spin(peg, ms = 3000, keep) {
    const pw = this.power, dir = this.dir; this.power = .5; this.dir = 1; ms *= .8 + pw * .5; if (fast || calm.matches) ms = 260;
    const end = -(Math.floor(peg / 3) * 15 - 5 + (peg % 3) * 5), from = WH.rot || 0, turns = ms > 900 ? 360 * (1 + Math.round(pw * 2)) : 0, mod = x => ((x % 360) + 360) % 360, to = dir > 0 ? from + turns + mod(end - from) : from - turns - mod(from - end), g = gen, t0 = performance.now();
    let last = Math.floor((from + 7.5) / 15); if (!keep) { $("#panel").replaceChildren(); $("#panel").className = "" } MASK.classList.remove("on");
    return new Promise(r => {
      const f = n => {
        if (g !== gen) return; const k = Math.min(1, Math.max(0, (n - t0) / ms)), e = 1 - Math.pow(1 - k, 3.2), a = from + (to - from) * e; WH.style.transform = `rotate(${a}deg)`;
        const w = Math.floor((a + 7.5) / 15); if (w !== last) { last = w; snd.tick(1 - k); PTR.style.transform = `rotate(${(k < .93 ? -15 : -7) * dir}deg)`; later(() => PTR.style.transform = "", 45) }
        if (k < 1) requestAnimationFrame(f); else { WH.rot = to % 360; later(r, fast ? 40 : 160) }
      };
      requestAnimationFrame(f)
    })
  },
  /* thin: the narrow Million slice */
  light(peg) { MASK.style.transform = `rotate(${5 - peg % 3 * 5}deg)`; MASK.classList.add("on") }, unlit() { MASK.classList.remove("on") }
};
/* Flick the wheel with a finger, or just tap it */
{
  let f = null; const mid = v => { while (v > 180) v -= 360; while (v < -180) v += 360; return v };
  WB.addEventListener("pointerdown", e => { if (!wheel.live) return; const b = WH.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, at = v => Math.atan2(v.clientY - y, v.clientX - x) * 180 / Math.PI; f = { at, a: at(e), t: e.timeStamp, v: 0, d: 0 }; try { WB.setPointerCapture(e.pointerId) } catch { } });
  WB.addEventListener("pointermove", e => { if (!f || !wheel.live) return; const a = f.at(e), d = mid(a - f.a), dt = Math.max(1, e.timeStamp - f.t); const was = Math.floor(((WH.rot || 0) + 7.5) / 15); WH.rot = (WH.rot || 0) + d; if (Math.floor((WH.rot + 7.5) / 15) !== was) snd.tick(.6); WH.style.transform = `rotate(${WH.rot}deg)`; f.v = f.v * .6 + d / dt * 1000 * .4; f.d += Math.abs(d); f.a = a; f.t = e.timeStamp });
  const up = e => { if (!f) return; const g = f; f = null; if (!wheel.live || e.type === "pointercancel") return; const v = e.timeStamp - g.t > 120 ? 0 : g.v; if (g.d < 4 || Math.abs(v) > 45) { wheel.power = g.d < 4 ? .5 : Math.min(1, Math.abs(v) / 700); wheel.dir = v < -45 ? -1 : 1; wheel.live() } else say("Give it a real flick, or tap Spin.") };
  WB.addEventListener("pointerup", up); WB.addEventListener("pointercancel", up);
  /* A flick that starts near the side of an iPhone is a spin, not Safari's swipe to the last page */
  $("#play").addEventListener("touchstart", e => { if (wheel.live && e.touches[0].clientY > WB.getBoundingClientRect().top && !e.target.closest("button")) e.preventDefault() }, { passive: false })
}

/* ---------- the stage: big moments, prompts and answering ---------- */
const P = $("#panel"), STG = $("#stage");
const scene = s => { STG.className = s; MASK.classList.remove("on") }; // "wheel" or "spot"
const light = k => document.body.dataset.light = k; // the color of the curtain
const panel = (html, cls = "sheet") => { P.className = cls; P.innerHTML = html; document.body.classList.toggle("typing", !!P.querySelector(".kb,#spk,.tab,.pad.any")); document.body.classList.toggle("tabbed", !!P.querySelector(".tab")); fit() };
/* Nothing on the play screen may end up out of reach. When it's all too tall for the phone, the host's line steps aside if it
   only says what the buttons already show, then the price in a speed round, then the podiums, but only when that helps. If it
   still doesn't fit, the page scrolls and starts at the bottom, where the buttons are. */
const PLAIN = /^$|^Call (a consonant|any letter)\.$|^Which vowel\?$|^Pick |^And one vowel|^Type just|^Fill in every|^Say (every word|the whole)/, RULER = $("#ruler");
const over = () => { let o = $("#app").offsetHeight - RULER.offsetHeight - 1; for (const e of [P, ...P.querySelectorAll(".tab")]) { const b = e.getBoundingClientRect(); for (const c of e.children) { const r = c.getBoundingClientRect(); if (r.height) o = Math.max(o, r.bottom - b.bottom - 1, b.top - r.top - 24) } } return o };
function fit() {
  const c = document.body.classList, up = scrollY > 1; c.remove("nosay", "notkt", "nopods"); if (document.body.dataset.view !== "play" || c.contains("kbopen")) return;
  let o = over(); const s = $("#say"), without = k => { if (o <= 0) return; c.add(k); const n = over(); if (n < o) o = n; else c.remove(k) };
  if (o > 0) {
    const plain = PLAIN.test(s.hidden ? "" : s.lastElementChild.textContent), any = P.querySelector(".pad.any"); if (plain) without("nosay"); if (any) without("notkt");
    if (o > 0 && plain && !any) { c.remove("nosay"); o = over(); without("nopods"); without("nosay") } else without("nopods")
  }
  if (o > 0) scrollTo(0, 1e4); else if (up) scrollTo(0, 0)
}
addEventListener("resize", () => fit()); document.fonts?.ready.then(() => fit());
/* The line under the board: who is speaking, and what they say */
const say = (t, who = "olive", mood = "calm") => { const s = $("#say"), k = who + mood; if (s.dataset.k !== k) { s.dataset.k = k; s.firstElementChild.innerHTML = CAST.face(who, mood, { id: "say" }) } s.lastElementChild.textContent = t; s.classList.toggle("other", who !== "olive"); s.hidden = !t; if (document.body.classList.contains("nosay") ? P.onclick : over() > 0) fit() };
/* A card that slams onto the stage and leaves by itself */
const splash = async (html, o = {}) => {
  $$("#splash").forEach(e => e.remove()); const e = document.createElement("div"); e.id = "splash"; e.className = o.cls || ""; e.innerHTML = html; if (o.bg) e.style.setProperty("--b", o.bg); if (o.ink) e.style.setProperty("--i", o.ink); STG.append(e);
  await fx(o.k || "splash", o.ms || 750); e.classList.add("off"); later(() => e.remove(), 200)
};
/* An object on the stage that does something: the envelope, the wedge that turns over */
const prop = async (html, k, ms) => { panel(`<div class="mid">${html}</div>`, "open"); await fx(k, ms, true) };
const party = (n = 40, two) => { if (calm.matches) return; const f = document.createElement("div"); f.className = "fall" + (two ? " two" : ""); f.innerHTML = Array.from({ length: n }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${COL[i % 8]};animation-delay:${(Math.random() * .7).toFixed(2)}s;animation-duration:${(1.8 + Math.random() * 1.2).toFixed(2)}s;--x:${Math.random() * 120 - 60 | 0}px"></i>`).join(""); document.body.append(f); setTimeout(() => f.remove(), 3900) };
/* The curtain parts at the start of a game */
const curtainUp = () => { snd.open(); if (calm.matches) return; const d = document.createElement("div"); d.className = "drape"; d.innerHTML = "<i></i><i></i>"; document.body.append(d); setTimeout(() => d.remove(), 1500) };
/* A tap on a button must not close the keyboard first: the page would move and the tap would miss */
document.addEventListener("mousedown", e => { if (document.body.classList.contains("kbopen") && e.target.closest?.("button")) e.preventDefault() }, true);
const kbFocus = el => { el.addEventListener("focus", () => document.body.classList.add("kbopen")); el.addEventListener("blur", () => { document.body.classList.remove("kbopen"); fit() }) };

/* Heard letters: a phone writes "tea" when you say T */
const HEAR = { hey: "A", eh: "A", ay: "A", bee: "B", be: "B", see: "C", sea: "C", dee: "D", he: "E", eff: "F", gee: "G", aitch: "H", age: "H", eye: "I", jay: "J", kay: "K", okay: "K", ok: "K", el: "L", ell: "L", elle: "L", em: "M", en: "N", end: "N", and: "N", oh: "O", owe: "O", pee: "P", pea: "P", cue: "Q", queue: "Q", are: "R", our: "R", ar: "R", ess: "S", yes: "S", tea: "T", tee: "T", you: "U", vee: "V", we: "V", double: "W", ex: "X", why: "Y", zee: "Z", zed: "Z" };
function heardLetter(t) {
  t = t.toLowerCase().replace(/[^a-z ]/g, " ").trim(); let m;
  if ((m = t.match(/\b(?:as in|for)\s+([a-z])/))) return m[1].toUpperCase();
  const w = t.replace(/^(?:i'?d? ?d? like to |i'?ll |i want to |can i |may i |let'?s )?(?:buy|call|take|try|say|give me)\s+/, "").replace(/\b(please|letter|vowel|consonant)\b/g, "").split(/\s+/).filter(Boolean);
  while (w.length > 1 && /^(a|an|the)$/.test(w[0])) w.shift();
  const x = w[w.length - 1]; if (!x) return null;
  return x.length === 1 ? x.toUpperCase() : w.includes("double") ? "W" : HEAR[x] || null
}
function heardAction(t) {
  const s = t.toLowerCase();
  if (/\bspin\b/.test(s)) return "spin";
  if (/\bsolve\b/.test(s)) { const r = s.split(/\bsolve(?: the puzzle)?\b/)[1]; return r && plain(r).length > 3 ? "solve:" + r : "solve" }
  if (/\bwild\b/.test(s)) return "wild";
  if (/\bvowel\b/.test(s) && !/vowel\s+\w/.test(s)) return "buy";
  if (/\b(buy|by|vowel)\b/.test(s)) { const L = heardLetter(s.replace(/\bby\b/, "buy").replace(/^.*?\bbuy\b/, "buy")); return L && VOW.includes(L) ? "buy:" + L : "buy" }
  return null
}
/* Does what was said or typed match? Crossword words may come in any order. Small mishearings are forgiven. */
const matches = (s, p) => {
  if (p.words) { const w = s.toUpperCase().replace(/[^A-Z ]/g, " ").split(/\s+/).filter(x => x && x !== "AND"), left = [...p.words]; for (const x of w) { const i = left.findIndex(y => y === x || y.length > 5 && lev(x, y) < 2); if (i < 0) return false; left.splice(i, 1) } return !left.length }
  const a = plain(s).replace(/^(SOLVE|ISIT|THEANSWERIS)/, ""), b = plain(p.t); return a === b || b.length > 7 && lev(a, b) <= Math.floor(b.length / 9)
};
const cmdBox = ph => SET.ans === "speak" ? `<input class="fld" id="cmd" placeholder="${ph}" aria-label="${ph}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="go">` : "";
function wireCmd(parse, done) {
  const c = $("#cmd"); if (!c) return; let t; kbFocus(c);
  const go = () => { const v = parse(c.value); if (v) done(v); else if (c.value.trim()) { c.value = ""; c.placeholder = "Didn't catch that. Say it again." } };
  c.addEventListener("input", () => { undo(t); t = later(go, 900) });
  c.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Enter") go() })
}
/* Show buttons, wait for one. Resolves with its data-v, or null when time runs out. */
function ask(html, o = {}) {
  return new Promise(res => {
    panel(html, o.cls ?? "sheet"); let c, d = 0; const g = gen;
    const done = v => { if (d || g !== gen) return; d = 1; c?.off(); P.onclick = null; wheel.live = null; keyH = null; document.activeElement?.blur?.(); document.body.classList.remove("kbopen"); res(v) };
    P.onclick = e => { const b = e.target.closest("[data-v]"); if (b && !b.disabled) { snd.pop(); done(b.dataset.v) } };
    if (o.wheel) wheel.live = () => { if (P.querySelector('[data-v="spin"]:not(:disabled)')) done("spin") };
    keyH = k => { const b = k === "Enter" || k === " " ? P.querySelector(".pri[data-v]") : P.querySelector(`[data-v="${k}"]`); if (b && !b.disabled) done(b.dataset.v) };
    if (o.parse) wireCmd(o.parse, v => { const b = P.querySelector(`[data-v="${v.split(":")[0]}"]`); if (b && !b.disabled) done(v); else { $("#cmd").value = ""; $("#cmd").placeholder = "That one isn't available right now." } });
    if (o.secs) c = Clock(o.secs, () => done(null)).go()
  })
}
const next = (label = "Next", extra = "") => ask(`${extra}<button class="btn pri wide" data-v="go" type="button">${label}</button>`);
function padHTML(kind, used, off = "") {
  const set = [...ABC].filter(l => kind === "any" ? 1 : kind === "vow" ? VOW.includes(l) : !VOW.includes(l));
  return `<div class="pad ${kind === "vow" ? "v5" : kind}">${set.map(l => `<button type="button" data-v="${l}" class="${VOW.includes(l) ? "vw" : ""}${SET.used && used.has(l) && GOT.includes(l) ? " had" : ""}" ${SET.used && used.has(l) || off.includes(l) ? "disabled" : ""}>${l}</button>`).join("")}</div>`
}
/* Letters already called keep a mark: found ones teal, missed ones struck. GOT is what this round has found. */
let GOT = "";
/* After a call, the key itself answers: teal for yes, a rose shake for no */
const keyMark = async (L, ok) => { const b = P.querySelector(`.pad [data-v="${L}"]`); if (b) b.classList.add(ok ? "yep" : "nope"); if (!ok) await fx("nope", 480) };
/* o.tag is the price ticket on the edge of the keys */
const pad = (kind, used, o = {}) => ask(`${o.tag || ""}${o.head || ""}${padHTML(kind, used, o.off)}${cmdBox(kind === "vow" ? "Say: buy an E" : "Say: T as in Tom")}${o.back ? '<button class="btn ghost" data-v="back" type="button">Never mind</button>' : ""}`, { secs: o.secs, parse: heardLetter });

/* Answer a puzzle by typing, by speaking to the phone's keyboard, or out loud on your honor. o: secs (0 for no clock),
   whole (see o.start in mkBoard), multi (guess as often as you like), second (one more try, and what to say), back (can be
   called off), pass (can be given up at once), peek (a miss doesn't show the answer) */
const NOCLOCK = { left: 0, go() { return this }, hold() { return this }, off() { return this }, draw() { }, add() { }, cut() { } };
const fillIn = p => SET.ans === "aloud" ? "Say every word, just as it reads." : SET.ans === "speak" ? "Say the whole answer to your phone." : p?.words ? "Fill in every word. Type just the missing letters." : "Type just the missing letters.";
function answer(p, o = {}) {
  return new Promise(res => {
    let d = 0, late = 0, two = 0, slip = 0, moved = 0; const c = o.secs ? Clock(o.secs, up) : NOCLOCK, g = gen;
    const fin = r => { if (d || g !== gen) return; d = 1; c.off(); document.body.classList.remove("typing"); keyH = null; P.onclick = null; P.replaceChildren(); P.className = ""; if (!r.keep) B.stop(); document.activeElement?.blur?.(); document.body.classList.remove("kbopen"); fit(); res({ ok: false, left: c.left, two, ...r }) };
    function up() {
      if (SET.ans === "type" && Object.keys(B.g).length) { if (B.full()) return fin({ ok: B.right(), timeout: !B.right() }); if (!late) { late = 1; say("Time! Go on, finish the word you started.", "olive", "wow"); return c.add(o.multi ? 4 : 6) } }
      if (SET.ans === "speak") { const i = $("#spk"); if (i && i.value.trim()) { if (matches(i.value, p)) return fin({ ok: true }); if (!late) { late = 1; return c.add(3) } } }
      fin({ timeout: true })
    }
    const again = () => { snd.no(); B.shake() }, more = () => o.multi || o.second && !two && (two = 1, say(o.second, "olive", "wow"), true);
    /* One slipped finger isn't a wrong answer: it gets a second look, once */
    let todo = [], held = 0; const close1 = () => {
      const bad = B.blanks.filter(i => B.g[i] !== B.t[i]), n = bad.length; if (slip || o.multi || B.blanks.length < 3 || n > Math.max(1, Math.floor(B.blanks.length / 7))) return false; slip = 1; again(); if (o.secs) { if (c.left < 8) c.add(8 - c.left); c.hold(); held = 1 }
      /* a neighbor on the keyboard, or two letters swapped, was a thumb and not a guess: go straight to it */
      const swap = n === 2 && B.g[bad[0]] === B.t[bad[1]] && B.g[bad[1]] === B.t[bad[0]], thumb = swap || bad.every(i => besideKey(B.g[i], B.t[i])); if (thumb) { todo = bad; B.fix = 1; B.at(bad[0]) } say(thumb ? n > 1 ? "So close! A finger slipped. I've put you right on it: type those two again." : "So close! A finger slipped. I've put you right on it." : "So close! One letter is off. Tap its tile, then type the right one.", "olive", "wow"); return true
    };
    const lock = () => { if (SET.ans === "type") { if (!B.full()) return; if (B.right()) return fin({ ok: true }); if (close1()) return; if (!more()) return fin({}); again(); B.start() } else { const i = $("#spk"); if (!i?.value.trim()) return; if (matches(i.value, p)) return fin({ ok: true }); if (!more()) return fin({}); again(); i.value = ""; i.focus() } };
    /* The right answer goes in by itself. Nobody loses a puzzle to a button. */
    const key = k => { if (d || SET.ans !== "type") return; if (held) { held = 0; c.go() } if (k === "Backspace") B.del(); else if (k === "Enter") return lock(); else if (/^[A-Z]$/.test(k)) { B.type(k); snd.pop(); if (B.done()) return fin({ ok: true }); if (todo.length > 1) { todo = todo.slice(1); B.at(todo[0]) } else if (todo.length) { todo = []; B.fix = 0; B.paint() } if (o.multi && B.full()) lock() } const b = $("#lock"); if (b) b.disabled = !B.full() };
    const draw = first => {
      const m = SET.ans; B.fill && B.stop();
      const seg = `<div class="seg how" role="group" aria-label="How to answer">${[["type", "Type it"], ["speak", "Speak to phone"], ["aloud", "Say it aloud"]].map(([k, l]) => `<button type="button" data-m="${k}" aria-pressed="${m === k}">${l}</button>`).join("")}</div>`;
      const foot = `<div class="row">${o.back ? '<button class="btn ghost" type="button" data-b="1">Never mind</button>' : o.pass ? '<button class="btn ghost" type="button" data-x="1">Skip it</button>' : ""}<button class="btn ghost howb" type="button" data-how="1">${m === "type" ? "Say it" : "Type it"}<small>instead</small></button><button class="btn pri" type="button" id="lock">${m === "aloud" ? "I said it" : "Lock it in"}</button></div>`;
      panel(seg + (m === "type" ? `<div class="kb">${["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"].map((r, i) => `<div>${[...r].map(l => `<button type="button" data-k="${l}">${l}</button>`).join("")}${i === 2 ? '<button type="button" class="del" data-k="Backspace">Erase</button>' : ""}</div>`).join("")}</div>`
        : m === "speak" ? `<input class="fld" id="spk" placeholder="Tap here, then the microphone key" aria-label="Speak or type the whole answer" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" enterkeyhint="done"><p class="hint">Use the microphone key on your phone's keyboard and say the whole answer. It goes in by itself when it hears it right.</p><button class="lnk2 howl" type="button" data-m="aloud">Just say it out loud instead</button>`
          : `<div class="mid"><span class="big">Say it loud</span><p class="hint">Say every word, exactly. Then tap the button and check yourself against the board. It's on your honor; nobody is listening.</p><button class="lnk2 howl" type="button" data-m="speak">Rather have the phone listen?</button></div>`) + foot);
      c.draw();
      if (m === "type") { B.start(!!o.whole); $("#lock").disabled = !B.full() }
      if (m === "speak") { const i = $("#spk"); kbFocus(i); if (first) i.focus({ preventScroll: true }); i.addEventListener("input", () => { if (matches(i.value, p)) fin({ ok: true }) }); i.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Enter") lock() }) }
    };
    const honor = () => {
      c.hold(); const was = new Set(B.vis); B.all(); keyH = null;
      panel(`<div class="mid"><span class="big">Was that it?</span><p class="hint">Word for word, nothing added, nothing left out.</p></div><div class="row"><button class="btn pri" type="button" data-h="1">Yes, exactly</button><button class="btn" type="button" data-h="0">Not quite</button></div>`);
      P.onclick = e => { const b = e.target.closest("[data-h]"); if (!b) return; const ok = b.dataset.h === "1"; if (ok || o.peek) { B.vis = was; B.paint() } fin(ok ? { ok: true } : { spoiled: true, keep: !o.peek }) }
    };
    P.onclick = e => {
      const b = e.target.closest("button"); if (!b || b.disabled) return;
      if (b.dataset.m || b.dataset.how) {
        const to = b.dataset.m || (SET.ans === "type" ? SET.say || "aloud" : "type"); if (to === SET.ans) return; if (to !== "type") SET.say = to; SET.ans = to; saveSet(); if (held) { held = 0; c.go() }
        /* changing your mind once costs no time, except where time left is money */
        if (o.secs >= 10 && !o.multi && !o.second && !moved) { moved = 1; const all = Math.max(o.secs, solveSecs()); if (c.left < all) c.add(all - c.left) } if (o.line !== 0) say(fillIn(p)); document.activeElement?.blur?.(); document.body.classList.remove("kbopen"); return draw(true)
      }
      if (b.dataset.b) return fin({ back: true }); if (b.dataset.x) return fin({ pass: 1 });
      if (b.dataset.k) return key(b.dataset.k);
      if (b.id === "lock") SET.ans === "aloud" ? honor() : lock()
    };
    draw(true); keyH = key; c.go()
  })
}
const solveSecs = () => SET.ans === "type" ? Math.round(10 + B.hidden().length * .9) : SET.ans === "speak" ? 18 : 10;
/* keys that touch each other on the keyboard */
const besideKey = (a, b) => { const R = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"], at = L => { const r = R.findIndex(x => x.includes(L)); return [R[r].indexOf(L) + r * .5, r] }; if (!a || !b) return false; const [x, y] = at(a), [X, Y] = at(b); return Math.hypot(x - X, y - Y) < 1.3 };
/* How much of a board was up, in words */
const share = x => x <= .12 ? "almost no letters" : x <= .22 ? "a fifth of the letters" : x <= .29 ? "a quarter of the letters" : x <= .37 ? "a third of the letters" : x <= .45 ? "less than half the letters" : x <= .55 ? "half the letters" : x <= .63 ? "more than half the letters" : x <= .71 ? "two thirds of the letters" : x <= .82 ? "three quarters of the letters" : x < 1 ? "nearly every letter" : "every letter";
/* the same, short enough for a table */
const share1 = x => share(x).replace(/ of the letters| the letters/, "").replace("nearly every letter", "nearly all").replace("every letter", "all").replace("almost no letters", "almost none") + " up";
const praise = x => x <= .15 ? "Nearly all of it was hidden, and you read it. Wow!" : x <= .28 ? "Three quarters still hidden, and you saw it. Sharp!" : x <= .37 ? "Two thirds still hidden, and you saw it. Sharp!" : x <= .52 ? "Half of it was still hidden, and you read it." : `Solved with ${share(x)} up.`;
/* Something to tap next, pulsing */
const pulse = s => { if (s) P.querySelectorAll(s).forEach(e => e.disabled || e.classList.add("here")) };
