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
/* Accents and curly marks turn into the plain ones the board has */
const PLAIN1 = { ß: "ss", æ: "ae", œ: "oe", ø: "o", ł: "l", đ: "d" };
const flat = s => String(s ?? "").replace(/[ßæœøłđ]/gi, c => { const x = PLAIN1[c.toLowerCase()] || c; return c === c.toLowerCase() ? x : cap(x) }).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[\u2018\u2019\u02bc\u00b4`]/g, "'").replace(/[\u2010-\u2015\u2212]/g, "-").replace(/\s/g, " ");
const plain = s => flat(s).toUpperCase().replace(/&/g, "AND").replace(/[^A-Z]/g, "");
const clean = s => flat(s).replace(/[^A-Za-z0-9]/g, "").slice(0, 12);
const cap = s => s[0].toUpperCase() + s.slice(1), ended = s => /[.!?]$/.test(s) ? s : s + "."; // "What Are You Doing?" has its own mark
const plural = (n, w, ws) => n + " " + (n === 1 ? w : ws || w + "s");
const NUM = ["none", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
/* Saved data keeps its first prefix, so progress from the first version carries over. */
const mem = {
  raw: {}, // each thing as this tab last read or wrote it
  get(k, d) { try { const s = localStorage.getItem("mn." + k); this.raw[k] = s; return JSON.parse(s) ?? d } catch { return d } },
  set(k, v) { this.put(k, v) },
  /* true if it was kept; a full phone or a private window can refuse */
  put(k, v) { try { const s = v === null ? null : JSON.stringify(v); if (s === null) localStorage.removeItem("mn." + k); else localStorage.setItem("mn." + k, s); this.raw[k] = s; return true } catch { return false } }
};
/* The game can be open in two tabs, because a link in a message always opens a new one. Everything kept this way is read again
   whenever this tab comes to the front, and poured into the objects it already has, so no tab ever writes over another.
   make turns what was saved into the whole thing, with whatever is missing filled in. */
const KEPT = [], kept = (k, make = v => v) => { const o = make(mem.get(k, null) || {}); KEPT.push([k, o, make]); return o };
const pour = (a, b) => { const o = x => x && typeof x === "object"; for (const k of Object.keys(a)) if (!(k in b)) delete a[k]; for (const k in b) if (o(a[k]) && o(b[k]) && Array.isArray(a[k]) === Array.isArray(b[k])) pour(a[k], b[k]); else a[k] = b[k]; if (Array.isArray(a)) a.length = b.length };
/* True if another tab had changed anything */
const caught = ([k, o, make]) => { const was = mem.raw[k] ?? null, v = mem.get(k, null); if ((mem.raw[k] ?? null) === was) return false; pour(o, make(v || {})); return true }, catchUp = () => KEPT.filter(caught).length > 0;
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
const SET = kept("set", v => Object.assign({ name: "", look: "a", ...(NEWBIE ? PRE.reh : PRE.show), slow: NEWBIE ? 1 : 0, big: 0, ans: "type", snd: 1, offR: [], offC: [], prac: 1, xw: 1, chat: 1, auto: 1, bday: "" }, v));
if (SET.name === "Carol" && !mem.get("set", {})?.look) SET.look = "b";
const saveSet = () => mem.set("set", SET), SPD = () => SET.slow ? .62 : 1;
/* Things that only need saying once */
const ONCE = kept("once"), once = k => { if (ONCE[k] || DRY) return false; ONCE[k] = 1; mem.set("once", ONCE); return true };
const preset = () => Object.keys(PRE).find(k => Object.keys(PRE[k]).every(x => PRE[k][x] === SET[x])) || "";
const ST0 = () => ({ toss: [0, 0, 0], solve: [0, 0, 0], bonus: [0, 0], dec: [0, 0], calls: [0, 0], games: 0, wins: 0, best: 0, cat: {}, stubs: {}, road: {}, days: [], bests: {}, stamps: {}, side: 0, played: [], steps: {}, solves: 0, slowT: 0, passT: 0 });
const ST = kept("stats", v => Object.assign(ST0(), v));
/* A practice round leaves the records alone: while it runs, DRY holds what they were before it, and dry(0) puts them back */
let DRY = null; const dry = on => { if (on) DRY ||= JSON.stringify(ST); else if (DRY) { pour(ST, JSON.parse(DRY)); DRY = null } };
const saveST = () => { if (!DRY) mem.set("stats", ST) };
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

/* When something new appears under a finger, the second half of a double tap mustn't press it. So for a moment after every change
   buttons don't answer. A redraw of the same keys doesn't count, and quick typing is never slowed down. When only the panel changes
   the buttons at the top stay put, so they go on answering; and when nobody has tapped for a while, nothing can be half of a double
   tap and the moment is much shorter. It starts when the change is on the screen: a phone can take half a second to draw something
   the first time. A press that began too soon doesn't count when the finger lifts, except on the keys. One on the buttons at the top that
   began in time does count, even if the press itself is what changed the panel. */
let HIT = 0, EARLY = -1e4, BAR = ""; const HOLDS = new Set(), settle = (ms = 350, panelOnly) => {
  const t = performance.now(), d = panelOnly && t - HIT > 700 ? 180 : ms, h = { end: t + 1500, all: !panelOnly }; for (const x of HOLDS) if (x.end <= t) HOLDS.delete(x);
  HOLDS.add(h); requestAnimationFrame(() => setTimeout(() => h.end = performance.now() + d))
}, tooSoon = e => { const t = performance.now(), bar = e?.closest?.("#bar"); for (const h of HOLDS) if (h.end > t && (h.all || !bar)) return true; return false };
for (const e of ["pointerdown", "pointerup", "click", "keydown"]) addEventListener(e, () => HIT = performance.now(), true);
addEventListener("pointerdown", e => { const t = tooSoon(e.target); EARLY = t && !e.target.closest?.(".kb") ? performance.now() : -1e4; BAR = !t && e.target.closest?.("#bar") ? document.body.dataset.view : "" }, true); addEventListener("keydown", () => { EARLY = -1e4; BAR = "" }, true);
addEventListener("click", e => { if (e.isTrusted && (performance.now() - EARLY < 1000 || tooSoon(e.target) && !(BAR && BAR === document.body.dataset.view)) && e.target.closest?.("button,a,label,input,select,summary")) { e.preventDefault(); e.stopImmediatePropagation() } }, true);
const TOUCH = matchMedia("(pointer:coarse)").matches;

/* ---------- timers that all stop when a game is left ---------- */
let gen = 0, fast = false, keyH = null;
const T = new Set();
const later = (f, ms) => { const t = setTimeout(() => { T.delete(t); f() }, ms); T.add(t); return t };
const undo = t => { clearTimeout(t); T.delete(t) };
/* While help is open, or the phone is showing something else, nothing in a game moves on */
const asleep = () => PAUSED || document.hidden, awake = f => { const go = () => asleep() ? later(go, 200) : f(); return go };
const wait = ms => new Promise(r => later(awake(r), fast ? Math.min(ms, 80) : ms));
/* A pause for an effect. A tap ends it early, once there has been time to see it, and after ten showings it runs at half length. */
const FX = kept("fx");
const fx = (k, ms, whole) => new Promise(r => { const n = FX[k] = (FX[k] || 0) + 1; if (n < 13) mem.set("fx", FX); const g = gen, end = e => { if (e && asleep()) return; undo(t); removeEventListener("pointerdown", end, true); if (g === gen) r() }, t = later(awake(() => end()), fast ? 60 : ms * (n > 10 && !whole ? .5 : 1)); if (!fast) later(() => addEventListener("pointerdown", end, true), 450) });
/* Long enough to read a line that would otherwise be replaced at once. A tap moves on. */
const read = (ms = 1500) => fx("read", ms, 1);
const stopAll = () => { dry(0); release(); T.forEach(clearTimeout); T.clear(); gen++; keyH = null; fast = false; LIVE = STAKE = null; ONNOW.clear(); document.body.classList.remove("kbopen", "typing", "tabbed"); $("#play").classList.remove("dark"); $("#board").classList.remove("fade"); wheel.live = null; rig.idle(); PAUSED = false; $$("#splash,.plus,.fall,.drape,#help,#hold").forEach(e => e.remove()); MASK.classList.remove("on") };
let LIVE = null, STAKE = null; // set while leaving would cost something: the words to say about it
const calm = matchMedia("(prefers-reduced-motion:reduce)");
let PAUSED = false; // true while help is open: clocks and toss-up letters wait
/* Whatever is running against the player right now: a clock, or letters turning over by themselves. If the phone shows something else
   in the middle of that, a cover waits for a tap, so nobody comes back to a clock that's already moving. */
const ONNOW = new Set();
/* A card over everything, for a question that has to be read before something is lost. Clocks wait behind it. A tap outside it, or
   Escape, only closes it, unless it must be answered. goes: [words, what it does, "pri" for the safe one] */
function askFirst(head, text, goes, must) {
  $("#hold")?.remove(); const at = document.activeElement, e = document.createElement("div"), end = f => { e.remove(); PAUSED = false; settle(); if (f) f(); else if (at?.isConnected && /^(INPUT|TEXTAREA)$/.test(at.tagName)) at.focus({ preventScroll: true }) };
  e.id = "hold"; e.innerHTML = `<div class="card final" role="alertdialog" aria-modal="true" aria-label="${esc(head)}"><p class="win">${esc(head)}</p>${text ? `<p>${esc(text)}</p>` : ""}${goes.map(([l, , c = ""], i) => `<button class="btn ${c}" type="button" data-q="${i}">${esc(l)}</button>`).join("")}</div>`;
  PAUSED = true; settle(500); document.body.append(e); e.onkeydown = x => { x.stopPropagation(); if (x.key === "Escape" && !must) end() };
  e.onclick = x => { const b = x.target.closest("[data-q]"); if (b) end(goes[b.dataset.q][1]); else if (x.target === e && !must && !tooSoon()) end() }; e.querySelector("button").focus({ preventScroll: true })
}
document.addEventListener("visibilitychange", () => { if (document.hidden && !PAUSED && ONNOW.size && document.body.dataset.view === "play") askFirst("Paused", "The clock waited for you.", [["Go on", null, "pri"]], 1) });
function Clock(secs, cb, show = true) {
  let left = secs * 1e3, t0 = 0, run = 0, k = -1, id = 0; const g = gen, all = secs * 1e3, me1 = {};
  const draw = () => { if (!show || g !== gen) return; const n = Math.max(0, Math.ceil(left / 1e3)); if (n !== k) { k = n; const e = $("#sec"), x = $("#clkN"); if (e) { e.textContent = n; e.classList.toggle("low", n <= 5) } if (x) x.textContent = n } rig.clock(left / all) };
  const loop = me => { if (g !== gen || !run || me !== id) return; if (PAUSED) { t0 = performance.now(); return void requestAnimationFrame(() => loop(me)) } const n = performance.now(), was = Math.ceil(left / 1e3); left -= Math.min(250, n - t0) * SPD(); t0 = n; if (show && left < 5000 && left > 0 && Math.ceil(left / 1e3) < was) tone(left < 3000 ? 1320 : 990, .05, "sine", .06); draw(); if (left <= 0) { run = 0; left = 0; ONNOW.delete(me1); cb && cb() } else requestAnimationFrame(() => loop(me)) };
  return { go() { if (!run && left > 0) { run = 1; ONNOW.add(me1); t0 = performance.now(); const me = ++id; requestAnimationFrame(() => loop(me)) } k = -1; draw(); return this }, hold() { run = 0; ONNOW.delete(me1); return this }, off() { run = 0; ONNOW.delete(me1); if (show) { rig.idle(); const e = $("#sec"); if (e) e.textContent = "" } return this }, draw() { k = -1; draw() }, get left() { return Math.max(0, left / 1e3) }, set left(s) { left = s * 1e3 }, add(s) { left += s * 1e3; if (!run) this.go() }, cut(s) { left = Math.max(1, left - s * 1e3); draw() } }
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
/* size: how big the letters come out for so many across and so many lines, where a board is small enough for that to come first */
function wrap(t, size) {
  const w = []; let s = 0;
  t.split(" ").forEach(x => { w.push([s, s + x.length]); s += x.length + 1 });
  const fit = m => { const L = []; for (const [a, b] of w) { const l = L[L.length - 1]; if (l && b - l[0] <= m) l[1] = b; else L.push([a, b]) } return L };
  if (size) { let top = 0, best = null; for (let m = Math.max(...w.map(x => x[1] - x[0])); m <= 24; m++) { const L = fit(m), z = size(Math.max(...L.map(l => l[1] - l[0])), L.length); if (z > top) { top = z; best = L } } if (best) return best }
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
      const R = Math.max(...p.cells.map(c => c[0])) + 1, C = Math.max(...p.cells.map(c => c[1])) + 1; el.style.setProperty("--n", Math.max(10, C)); el.style.setProperty("--l", R * 1.14); el.style.setProperty("--r", R);
      h = `<div class="lines grid" data-rows="${R}" data-cols="${C}" style="--c:${C}">${p.cells.map(([r, c], i) => `<i class="tl" data-i="${i}" data-r="${r}" data-c="${c}" style="grid-area:${r + 1}/${c + 1};--k:${c + r}"></i>`).join("")}</div>`
    } else {
      const L = wrap(t, o.size); el.style.setProperty("--n", Math.max(9, ...L.map(l => l[1] - l[0]))); el.style.setProperty("--l", L.length * 1.42); el.style.setProperty("--r", L.length);
      h = `<div class="lines">${L.map(([a, b], r) => `<div class="ln">${[...t.slice(a, b)].map((ch, j) => ch === " " ? '<i class="sp"></i>' : `<i class="tl" data-i="${a + j}" style="--k:${j + r}"></i>`).join("")}</div>`).join("")}</div>`
    }
    el.innerHTML = h + `<div class="cat"><span></span>${el.id === "board" ? '<b id="sec"></b>' : ""}</div>`; el.querySelector(".cat span").textContent = p.c; o.tl = {}; el.querySelectorAll(".tl").forEach(e => o.tl[e.dataset.i] = e); o.paint()
  };
  o.paint = () => {
    const run = o.fill && o.p.at ? o.p.at[o.wd[o.here]] : null; // the word being typed on a crossword
    for (const i in o.tl) {
      const ch = o.t[i], v = o.vis.has(+i), e = o.tl[i], cls = "tl" + (!isL(ch) ? " pn" : v ? " v" : o.g[i] ? " g" : "") + (o.fill && +i === o.cur ? o.fix ? " cur fix" : " cur" : "") + (run?.includes(+i) ? " run" : ""), tx = v ? ch : o.g[i] || "", key = cls + tx;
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
  /* Typing an answer. Some people type only what's missing and some type the whole thing, and either way counts. Which it is shows in
     what they type: somebody who types everything also types the letters that are up, so those are stepped over, and somebody who
     doesn't goes straight past them. It matters when half of a double letter is up, as in BALLRO_M in a toss-up. So with every letter,
     everything typed so far is laid out again the likelier way, and what this person does is remembered for the next puzzle. Until
     that's known, it's the way that fits the answer better.
     path is the way the letters run: along the line, or on a crossword along one word after another, so a square where two words
     cross comes up twice, and wd is the word of each step. pos is how far a person typing everything has come, and here is the empty
     square that's next. log is all that was done: a letter, k for a tap on the square at step k, -1 - k for emptying it. lit is the
     empty square the cursor was on for each letter. fresh: letters only.
     holes are the words with something missing. whole: every copy of a called letter is up, as in a round at the wheel. */
  const isB = i => o.open1.has(i), aim = k => { if (k >= 0) { o.here = k; o.cur = o.path[k] } };
  const gap = k => { let a = -1; for (let j = 0; j < o.path.length; j++) if (isB(o.path[j]) && !o.g[o.path[j]]) { if (j >= k) return j; if (a < 0) a = j } return a };
  const since = () => { o.from = { g: { ...o.g }, pos: o.pos, here: o.here, cur: o.cur }; o.log = []; o.lit = []; o.did = [] };
  o.start = whole => {
    o.g = {}; o.fill = true; o.blanks = o.hidden(); o.open1 = new Set(o.blanks); let w = 0; o.path = o.p.at ? o.p.at.flat() : [...o.t].flatMap((c, i) => isL(c) ? [i] : []); o.wd = o.p.at ? o.p.at.flatMap((w, n) => w.map(() => n)) : [...o.t].flatMap(c => c === " " ? (w++, []) : isL(c) ? [w] : []);
    o.holes = new Set(o.path.flatMap((i, k) => isB(i) ? [o.wd[k]] : [])); o.cur = -1; o.here = o.pos = 0; o.fix = o.one = 0; o.whole = whole ?? o.whole; o.fresh = true; o.way = [1, 1]; aim(gap(0)); since(); o.paint()
  };
  /* Lays out all of it. all: 1 for somebody who types the letters that are up, too, 2 for leaving out words that are all there, 0 for only
     what's missing. twice: 1 for typing a crossing letter again with the second word. mend: 1 if a tap on a filled square is for that
     one letter only, and typing goes on where it was left. It returns how much speaks against typing everything (s) and against typing crossings twice (x), below zero for in
     favor, and how many letters were too many. */
  const lay = (all, twice, mend) => {
    const n = { s: 0, x: 0, over: 0 }, T = o.t, W = o.path, f = o.from, same = (j, k) => o.wd[j] === o.wd[k]; let along = false, last = -1, left = -1, had = {}; Object.assign(o, { g: { ...f.g }, pos: f.pos, here: f.here, cur: f.cur, did: [] });
    o.log.forEach((L, j) => {
      if (L < 0) { aim(-1 - L); delete o.g[o.cur]; o.pos = o.here; o.did = []; last = left = -1; along = false; return }
      if (L >= 0) {
        had = { ...o.g };
        /* A letter that's up passes the tap on to its word's next empty square. In a word that's all filled in, or on a full board, typing goes over
           what's there, square by square. On a line that isn't full, one letter gets mended and typing goes on where it was left. */
        const next = f => W.findIndex((i, k) => k >= L && same(k, L) && isB(i) && f(i)), e = next(i => !o.g[i]), t = isB(W[L]) ? L : e >= 0 ? e : next(() => 1); left = mend && t === L && o.g[W[L]] ? left < 0 ? o.pos : left : -1;
        o.pos = L; o.did = []; last = -1; aim(t < 0 ? gap(L) : t); along = !mend && !o.one && !!o.g[o.cur] && (o.full() || !!o.p.at && !W.some((i, k) => same(k, L) && isB(i) && (!o.g[i] || k < o.here))); return
      }
      const was = [o.pos, o.here], on = k => { o.did.push([...was, -1, j]); o.pos = k; if (!along) aim(gap(k)) }; if (all > 1) while (o.pos < W.length && !o.holes.has(o.wd[o.pos])) o.pos++; const i = W[o.pos];
      if (i != null && all && !isB(i) && T[i] === L) { n.s--; return on(o.pos + 1) }
      /* typed for a square that was empty on screen, and that has the same letter from the other word now that all of it is laid out again */
      const z = o.lit[j], y = z !== o.cur && had[z] && o.g[z] === L ? W.findIndex((i, k) => k >= o.pos && i === z) : -1; if (y >= 0) return on(y + 1);
      if (i != null && twice && isB(i) && i !== o.cur && o.g[i] === L) { n.x--; return on(o.pos + 1) }
      /* a called letter can't be missing, so somebody is typing everything and has lost step: go on after the next one that shows */
      if (o.whole && [...o.vis].some(i => T[i] === L)) { const k = W.findIndex((i, k) => k >= o.pos && T[i] === L && !isB(i)); return on(k < 0 ? o.pos : k + 1) }
      let a = 0, b = 0; for (let k = o.pos; k < o.here; k++) if (!isB(W[k])) a ||= o.holes.has(o.wd[k]); else b ||= !!o.g[W[k]]; if (a) n.s += 1.25; if (b) n.x += 1.25;
      const c = o.cur; if (o.fresh && o.full()) n.over++; if (!o.g[c] || last !== c) o.did.push([...was, c, j, o.g[c]]); o.g[c] = L; last = c; o.pos = left < 0 ? o.here + 1 : left; left = -1;
      const g = along ? W.findIndex((i, k) => k > o.here && same(k, o.here) && isB(i)) : -1; if (g < 0) along = false; aim(g < 0 ? gap(o.pos) : g)
    }); return n
  };
  const WAYS = [[1, 1], [2, 1], [0, 1], [0, 0], [1, 0], [2, 0]], MEND = WAYS.map(w => [...w, 1]), ways = () => o.fresh ? WAYS : [...WAYS, ...MEND], usual = () => SET.fill || -.25, fits = () => o.blanks.reduce((n, i) => n + (o.g[i] ? o.g[i] === o.t[i] ? 1 : -1 : 0), 0);
  o.type = L => {
    if (o.cur < 0) return; o.lit[o.log.length] = o.g[o.cur] ? -1 : o.cur; o.log.push(L); const a = lay(1, 1), fa = fits(), b = lay(2, 1), fb = fits(); let s = usual() + Math.min(a.s, b.s);
    if (!SET.fill && !o.whole) { lay(0, 1); s = fits() - Math.max(fa, fb) || s } const all = s >= 0 && !o.whole ? 0 : b.s < a.s ? 2 : 1;
    o.way = [all, (s >= 0 ? 1 : -.25) + lay(all, 1).x < 0 ? 1 : 0]; if (lay(...o.way).over) { const w = WAYS.find(w => !lay(...w).over); if (w) o.way = w; lay(...o.way) } o.paint()
  };
  /* Every tap on Erase clears a tile, the last one that was filled, along with the letters that were only stepped over since */
  o.del = () => {
    let x, y; while ((x = o.did.pop()) && x[2] < 0) y = x; const z = x || y, empty = k => { o.log.push(-1 - k); o.fresh = false }; if (z) { o.log = o.log.slice(0, z[3]); lay(...o.way) }
    if (x) { if (x[4]) empty(z[1]) } else if (o.g[o.cur]) empty(o.here); else for (let k = o.here - 1; k >= 0; k--) if (isB(o.path[k])) { empty(k); break } lay(...o.way); o.paint()
  };
  o.full = () => o.blanks.every(i => o.g[i]);
  o.right = () => o.blanks.every(i => o.g[i] === o.t[i]);
  /* Something to lock in: every square is filled, whichever way it's read. best puts the closest of those on the board. */
  o.ready = () => { const r = o.full() || ways().some(w => !lay(...w).over && o.full()); lay(...o.way); return r };
  o.best = () => { let m = 1 / 0, best = null; for (const w of [o.way, ...ways()]) { const over = lay(...w).over; if (o.full() && (!over || w === o.way) && o.wrong() < m) { m = o.wrong(); best = w } } if (best) o.way = best; lay(...o.way); o.paint(); return !!best };
  const inTurn = (s, ws) => !s && !ws.length || ws.some((w, k) => s.startsWith(w) && inTurn(s.slice(w.length), ws.filter((_, j) => j !== k)));
  /* The answer counts if any way of reading what was typed gives it, and a crossword's words count in any order */
  o.done = () => {
    const R = o.fresh && o.log.join(""), ok = o.right() || !!R && ([o.path, o.path.filter(isB), o.blanks].some(a => R === a.map(i => o.t[i]).join("")) || !!o.p.words && inTurn(R, o.p.words)) || ways().some(w => !lay(...w).over && o.right());
    if (ok) { const s = Math.min(lay(1, 1).s, lay(2, 1).s), v = Math.sign(s); if (v && SET.fill !== v) { SET.fill = v; saveSet() } } else lay(...o.way); return ok
  };
  o.wrong = () => o.blanks.filter(i => o.g[i] !== o.t[i]).length;
  o.stop = () => { o.fill = false; o.g = {}; o.cur = -1; o.paint() };
  /* put back what was typed before somebody looked at another way to answer */
  o.back = g => { Object.assign(o.g, g); o.fresh = false; const k = gap(0); o.pos = Math.max(0, k); aim(k); since(); o.paint() };
  o.shake = () => { el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake") };
  /* go to one tile, by tapping it or when a finger slipped, and type on from there. Where two words cross, a word that starts there goes
     first if it isn't filled in yet, then, for a letter that was typed, the word it was typed in, and otherwise the one with something
     missing. A second tap changes to the other word. */
  o.at = i => {
    const W = o.path, w = o.wd, ks = W.flatMap((x, k) => x === i ? [k] : []), was = o.log.at(-1); if (!ks.length) return;
    const now = was >= 0 && W[was] === i ? was : o.pos === o.here && o.cur === i ? o.here : -1, lacks = k => W.some((x, j) => w[j] === w[k] && isB(x) && !o.g[x]), starts = k => !k || w[k] !== w[k - 1];
    const k = now >= 0 ? ks[(ks.indexOf(now) + 1) % ks.length] : [k => lacks(k) && starts(k), ...o.g[i] ? [] : [lacks, starts], () => 1].map(f => ks.find(f)).find(k => k != null);
    o.fresh = false; if (was >= 0) o.log.pop(); o.log.push(k); lay(...o.way); o.paint()
  };
  el.addEventListener("click", e => { const i = +(e.target.dataset?.i ?? -1); if (o.fill && isL(o.t[i] || "")) o.at(i) });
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
  /* already stopped at a peg, for a game that's picked up again */
  at(peg) { WH.rot = -(Math.floor(peg / 3) * 15 - 5 + peg % 3 * 5); WH.style.transform = `rotate(${WH.rot}deg)` },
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
  WB.addEventListener("pointerdown", e => { if (!wheel.live) return; const b = WH.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, at = v => Math.atan2(v.clientY - y, v.clientX - x) * 180 / Math.PI; f = { at, a: at(e), t: e.timeStamp, v: 0, d: 0, m: 0, x: e.clientX, y: e.clientY }; try { WB.setPointerCapture(e.pointerId) } catch { } });
  WB.addEventListener("pointermove", e => { if (!f || !wheel.live) return; const a = f.at(e), d = mid(a - f.a), dt = Math.max(1, e.timeStamp - f.t); const was = Math.floor(((WH.rot || 0) + 7.5) / 15); WH.rot = (WH.rot || 0) + d; if (Math.floor((WH.rot + 7.5) / 15) !== was) snd.tick(.6); WH.style.transform = `rotate(${WH.rot}deg)`; f.v = f.v * .6 + d / dt * 1000 * .4; f.d += Math.abs(d); f.m += Math.hypot(e.clientX - f.x, e.clientY - f.y); f.x = e.clientX; f.y = e.clientY; f.a = a; f.t = e.timeStamp });
  const up = e => { if (!f) return; const g = f; f = null; if (!wheel.live || e.type === "pointercancel") return; const v = e.timeStamp - g.t > 120 ? 0 : g.v, tap = g.d < 4 && g.m < 12; if (tooSoon()) return; if (tap || Math.abs(v) > 45) { wheel.power = tap ? .5 : Math.min(1, Math.abs(v) / 700); wheel.dir = v < -45 ? -1 : 1; wheel.live() } else say("Give it a real flick, or tap Spin.") };
  WB.addEventListener("pointerup", up); WB.addEventListener("pointercancel", up);
  /* A flick that starts near the side of an iPhone is a spin, not Safari's swipe to the last page */
  $("#play").addEventListener("touchstart", e => { if (wheel.live && e.touches[0].clientY > WB.getBoundingClientRect().top && !e.target.closest("button,input,label,a")) e.preventDefault() }, { passive: false })
}

/* ---------- the stage: big moments, prompts and answering ---------- */
const P = $("#panel"), STG = $("#stage");
const scene = s => { STG.className = s; MASK.classList.remove("on") }; // "wheel" or "spot"
const light = k => document.body.dataset.light = k; // the color of the curtain
const keysOn = () => P.querySelector(".pad,.kb")?.className || "", panel = (html, cls = "sheet") => { const was = keysOn(); P.className = cls; P.innerHTML = html; const now = keysOn(); if (!P.querySelector(".buzz") && (!now || now !== was)) settle(430, 1); document.body.classList.toggle("typing", !!P.querySelector(".kb,#spk,.tab,.pad.any")); document.body.classList.toggle("tabbed", !!P.querySelector(".tab")); fit() };
/* Nothing on the play screen may end up out of reach. When it's all too tall for the phone, a rival's remark goes first. Then the host's line steps aside if it
   only says what the buttons already show, then the price in a speed round, then the podiums, but only when that helps. After that
   everything draws in a little, and then even a line that matters goes. If it still doesn't fit, the page scrolls and starts at the
   bottom, where the buttons are. The price ticket and the stamp pop in larger than they stay, so they're measured without that. */
const PLAIN = /^$|^Call (a consonant|any letter)\.$|^Which vowel\?$|^Pick |^And one vowel|^Type just|^Fill in every|^Say (every word|the whole|it!)|^Type it!|^Time! Go on|^There it is|^Puzzle \d/, RULER = $("#ruler");
const over = () => { let o = $("#app").offsetHeight - RULER.offsetHeight - 1; for (const e of [P, ...P.querySelectorAll(".tab")]) { const b = e.getBoundingClientRect(); for (const c of e.children) { const r = c.getBoundingClientRect(), pop = c.matches(".tkt,.mark") ? (r.height - c.offsetHeight) / 2 : 0; if (r.height) o = Math.max(o, r.bottom - pop - b.bottom - 1, b.top - r.top - pop - 24) } } return o };
function fit() {
  const c = document.body.classList, up = scrollY > 1; c.remove("nosay", "notkt", "nopods", "tight", "noquip"); if (document.body.dataset.view !== "play" || c.contains("kbopen")) return;
  let o = over(); const s = $("#say"), without = k => { if (o <= 0) return; c.add(k); const n = over(); if (n < o) o = n; else c.remove(k) };
  if (o > 0) {
    const plain = PLAIN.test(s.hidden ? "" : s.lastElementChild.textContent), any = P.querySelector(".pad.any"); if (P.querySelector(".tab .quip")) without("noquip"); if (plain) without("nosay"); if (any) without("notkt");
    if (o > 0 && plain && !any) { c.remove("nosay"); o = over(); without("nopods"); without("nosay") } else without("nopods")
    without("tight"); without("nosay")
  }
  if (o > 0) scrollTo(0, 1e4); else if (up) scrollTo(0, 0)
}
addEventListener("resize", () => fit()); document.fonts?.ready.then(() => fit());
/* The line under the board: who is speaking, and what they say. sayMore adds to the line that's up, in the same voice. */
let LINE = ["", "olive", "calm"]; const sayMore = t => say((LINE[0] + " " + t).trim(), LINE[1], LINE[2]), say = (t, who = "olive", mood = "calm") => { LINE = [t, who, mood]; const s = $("#say"), k = who + mood; if (s.dataset.k !== k) { s.dataset.k = k; s.firstElementChild.innerHTML = CAST.face(who, mood, { id: "say" }) } s.lastElementChild.textContent = t; s.classList.toggle("other", who !== "olive"); s.hidden = !t; if (document.body.classList.contains("nosay") ? P.onclick : over() > 0) fit() };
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

/* ---------- listening: what a phone writes down when somebody talks to it ---------- */
/* Heard letters: a phone writes "tea" when you say T, and "any ends" when you ask for N's */
const HEAR = { hey: "A", eh: "A", ay: "A", bee: "B", be: "B", see: "C", sea: "C", dee: "D", he: "E", eff: "F", gee: "G", aitch: "H", age: "H", eye: "I", jay: "J", kay: "K", okay: "K", ok: "K", el: "L", ell: "L", elle: "L", em: "M", en: "N", end: "N", and: "N", oh: "O", owe: "O", pee: "P", pea: "P", cue: "Q", queue: "Q", are: "R", our: "R", ar: "R", ess: "S", yes: "S", tea: "T", tee: "T", you: "U", vee: "V", we: "V", ex: "X", why: "Y", zee: "Z", zed: "Z" };
const MANY = { as: "A", bees: "B", seas: "C", sees: "C", seize: "C", dees: "D", ease: "E", effs: "F", gees: "G", geez: "G", eyes: "I", jays: "J", kays: "K", ells: "L", els: "L", ems: "M", ends: "N", ens: "N", ohs: "O", owes: "O", peas: "P", pees: "P", cues: "Q", queues: "Q", ours: "R", ars: "R", esses: "S", teas: "T", tees: "T", tease: "T", use: "U", ewes: "U", wise: "Y", whys: "Y", zees: "Z" };
const LET = w => !w ? "" : w.length === 1 ? w.toUpperCase() : HEAR[w] || "", COURTESY = /^(please|thanks|now|too|olive|maybe|then)$/, LEADS = /^(a|an|the|any|some|no|more|letter|vowel|consonant|another|one|two|three|buy|by|call|say|try|take|pick|choose|and|for|with|want|like)$/;
/* Every letter in what was said, in order. "T as in Tom", "any N's", "go for an E, please" and "D, M, C and A" all work, and words
   that aren't letters never turn into one. Neither does thinking out loud: "let me see" isn't a C, and "okay" alone isn't a K. In
   "a C, a K and an F" nobody asks for an A. MORE is the rest of an example: "A as in apple pie". */
const MORE = "(?: (?!(?:and|or|then|please|thanks|now|too|olive|maybe|[a-z]|\\w+ as in)\\b)\\w+)*", AS_IN = new RegExp("(?:\\b(\\w+) )?as in (?:the |a |an )?([a-z])\\w*" + MORE, "g"), FOR_IN = new RegExp("\\b(\\w+) (?:is )?(?:for|like) (?:in )?(\\w\\w+)" + MORE, "g");
function heardLetters(t) {
  const s = flat(t).replace(/\bO\.?K\b\.?/gi, "okay").replace(/\b(give|get|show|hand|bring) me\b|\bgimme\b/gi, "take").replace(/(^|[^\w'])a (?=[A-Za-z](?![\w']))/g, "$1the ").replace(/(^|[.!?] )A (?=[B-DF-HJ-NP-TV-Zb-df-hj-np-tv-z](?![\w']))/g, "$1the ").replace(/\b(any|some|no|more|two|three|the) ([a-z])'?s\b/gi, "$1 $2").replace(/\b([A-Z])'s\b/gi, "$1").replace(/\b[B-HJ-Z][A-Z]{1,3}\b/g, w => [...w].join(" ")).toLowerCase()
    .replace(/\b(i|[a-z]{2,})'(d|ll|m|re|s|t|ve)\b/g, "$1").replace(/\bthank you\b/g, "thanks").replace(/\bdouble[- ]?(u|you)\b/g, "w").replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim()
    .replace(AS_IN, (x, w, c) => (w && !LET(w) ? w + " " : "") + c).replace(FOR_IN, (x, a, b) => LET(a) === b[0].toUpperCase() ? LET(a).toLowerCase() : x);
  const w = s.split(" ").filter(Boolean); let out = "";
  w.forEach((x, i) => {
    const p = w[i - 1], last = w.slice(i + 1).every(y => COURTESY.test(y)), list = out && (LET(w[i + 1]) || last) && (p === "and" || LET(p));
    const L = MANY[x] && /^(any|some|no|more|two|three)$/.test(p) ? MANY[x] : x.length === 1 && (x !== "a" && x !== "i" || /^(an|letter|vowel)$/.test(p)) ? x.toUpperCase() : LET(x) && x !== "and" && (last && (!i && x !== "okay" || LEADS.test(p)) || list && x.length === 1) ? LET(x) : x === "and" && w.length === 1 ? "N" : "";
    if (L && out[out.length - 1] !== L) out += L
  });
  return out
}
const heardLetter = t => { const a = heardLetters(t); return a.length === 1 ? a : null };
/* What the box says when nothing came of it */
const unheard = t => heardLetters(t).length > 1 ? "One letter at a time, please." : /^\W*o\.?k(ay|\.)?\W*$/i.test(t) ? "For a K, say: K as in Kate." : "Didn't catch that. Say it again.";
/* The four for the bonus can be said in one breath: "D, M, C and A" comes back as D:MCA */
const heardFew = t => { const a = [...new Set(heardLetters(t))].join(""); return !a ? null : a.length > 1 ? a[0] + ":" + a.slice(1) : a };
function heardAction(t) {
  const s = flat(t).toLowerCase().replace(/[.,!?;:"]/g, " ").replace(/\s+/g, " ").trim(), m = s.match(/\bsolve\b(.*)$/);
  /* only an answer can be wrong: "I'd like to solve the puzzle, please" just asks for the answer box */
  if (m) { const r = m[1].trim().replace(/^(the|this) puzzle\b/, "").trim(); return /^(it|this|that|this one|that one|now|please|thanks|thank you|olive|\s)*$/.test(r) || plain(r).length < 3 ? "solve" : "solve:" + r }
  if (/\bspin\b/.test(s)) return "spin";
  if (/\bwild\b/.test(s)) return "wild";
  if (/\b(buy|by|vowels?)\b/.test(s)) { const r = s.replace(/^.*?\b(buy|by)\b/, "").replace(/\b((a|an|the|another|one|one more) )?vowels?\b/g, " ").trim(), L = /^an?$/.test(r) && !/\bA\W*$/.test(t) ? null : heardLetter(r); return L && VOW.includes(L) ? "buy:" + L : "buy" }
  return null
}
/* At the wheel. The answer itself will do, without the word "solve". A letter said too soon is told what comes first. can: what
   can be done now, as in eg */
const ear = (p, hint, can) => ({ parse: t => matches(t, p) ? "solve:" + t : heardAction(t), miss: t => { const L = heardLetter(t); return !L || !(VOW.includes(L) ? can.v : can.c) ? hint + "." : VOW.includes(L) ? `To buy it, say: buy ${L === "U" ? "a" : "an"} ${L}.` : `Spin first, then call your ${L}.` } });
/* Riding the Express, a letter is all it takes */
const earRide = p => t => { const a = matches(t, p) ? "solve:" + t : heardAction(t); return a?.startsWith("solve") ? a : a?.startsWith("buy:") ? a[4] : heardLetter(t) };
/* What was understood, in a word or two */
const heardAs = v => { const [a, b] = v.split(/:(.*)/s); return a.length === 1 ? [a, ...(b || "")].join(" ") : a === "buy" ? b ? `Buy ${b === "U" ? "a" : "an"} ${b}` : "Buy a vowel" : { spin: "Spin", solve: "Solve", wild: "Wild Card" }[a] };
/* Words that sound the same come out of a phone either way, and so do two spellings of one word. Only these are let through: the
   rest has to be right. */
const SOUND = {};
("aces ace's,aisle isle i'll,ant aunt,are our r,hour our,bald balled bawled,bale bail,ball bawl,band banned,bare bear,base bass,bases basis,be bee b,beach beech,beat beet,bell belle,berry bury,berries buries,bite byte,blue blew,board bored,boulder bolder,bow beau bough,bowl boll,break brake,bread bred,brews bruise,bridal bridle,but butt,buy by bye,carat carrot karat caret,ceiling sealing,cellar seller,cent scent sent,cents scents sense,scented sented,cereal serial,chance chants,cheap cheep,chews choose,chic sheik,chili chilly chile,choir quire,chord cord,claws clause,close clothes,coarse course,colonel kernel,coop coupe,core corps,creak creek,creaky creeky,cruise crews,cue queue q,currant current,cymbal symbol,dam damn,days daze,dear deer,dew do due,die dye,dock doc,doe dough,duct ducked duck,dual duel,earn urn,eye i aye,eyed i'd,eyes ayes,fair fare,feat feet,find fined,fir fur,flair flare,flea flee,flour flower,flu flew flue,for four fore,forth fourth,foul fowl,freeze frees,gate gait,jeans genes,jean gene,gorilla guerrilla,grate great,grease greece,groan grown,guest guessed,gym jim,hair hare,hall haul,hay hey,heal heel,heard herd,here hear,herb erb,high hi,higher hire,him hymn,horse hoarse,hole whole,holy wholly holey,hose hoes,idle idol,in inn 'n',jam jamb,key quay,knead need,new knew gnu,knight night,knit nit,knot not,know no,knows nose,lane lain,lead led,leak leek,leaky leeky,lesson lessen,links lynx,loan lone,locks lox,made maid,mail male,main mane maine,mall maul,mary merry marry,meat meet,medal meddle metal,meter metre,mic mike,mince mints,miner minor,missed mist,moose mousse,morning mourning,mussel muscle,mustard mustered,naval navel,neigh nay,none nun,oh o owe,ooh oo,or oar ore,one won,pail pale,pain pane,pair pear pare,passed past,patience patients,pause paws,piece peace,peak peek pique,peal peel,pearl purl,pedal petal peddle,peer pier,pie pi,plain plane,please pleas,plum plumb,pole poll,pour poor pore,pouring poring,pray prey,presents presence,prince prints,principal principle,prize pries,profit prophet,rain reign rein,raise rays,rap wrap,rapping wrapping,read red reed,real reel,right write rite,ring wring,road rode rowed,role roll,root route,rose rows,rough ruff,row roe,rye wry,sail sale,scene seen,sea see c,seam seem,seas sees seize,surf serf,sew so sow,sewing sowing,shear sheer,shoe shoo,shore sure,side sighed,sight site cite,sleigh slay,sore soar,sole soul,some sum,son sun,sonny sunny,spade spayed,stair stare,steak stake,stationary stationery,steel steal,step steppe,story storey,straight strait,sweet suite,sundae sunday,tacks tax,tail tale,tea tee t,team teem,tear tier tare,their there they're,through threw thru,throne thrown,thyme time,tide tied,to too two,toed toad towed,toe tow,told tolled,troop troupe,vain vane vein,vale veil,vary very,vial vile,vice vise,wail whale,waist waste,wait weight,war wore,wear where ware,warn worn,watt what,wave waive,wax whacks,way weigh,we wee,weak week,weather whether,wheel we'll,which witch,whichs witches witchs,while wile,wine whine,whirl whorl,world whirled,who's whose,wood would,worst wurst,yolk yoke,your you're,you u ewe,"
  + "aah ah,and n 'n',barbecue barbeque bbq,camomile chamomile,canceling cancelling,catsup ketchup,caulking corking,color colour,colorful colourful,cozy cosy,doctor dr,dokey dokie,okey okie ok okay,donut doughnut,emcee mc,favorite favourite,favor favour,fiords fjords,fort ft,goodbye goodby,gotcha gotchya,gray grey,harbor harbour,honor honour,hummus humus,jewelry jewellery,judgment judgement,knickknacks nicknacks,labor labour,lollipop lollypop,macaroon macaron,mister mr,missus mrs misses,mom mum,mount mt,neighbor neighbour,neighborhood neighbourhood,pajamas pyjamas,percent %,saint st street,theater theatre,till til,traveling travelling,versus vs,whiz wiz,whoop hoop,whoopee whoopie,woolly wooly,yogurt yoghurt").split(",").forEach(g => { const a = g.toUpperCase().replace(/'/g, "").split(" "); for (const w of a) (SOUND[w] ||= []).push(...a.filter(x => x !== w)) });
const ONES = "ZERO ONE TWO THREE FOUR FIVE SIX SEVEN EIGHT NINE TEN ELEVEN TWELVE THIRTEEN FOURTEEN FIFTEEN SIXTEEN SEVENTEEN EIGHTEEN NINETEEN".split(" "), TENS = "  TWENTY THIRTY FORTY FIFTY SIXTY SEVENTY EIGHTY NINETY".split(" ");
const inWords = n => n < 20 ? ONES[n] : n < 100 ? TENS[n / 10 | 0] + (n % 10 ? ONES[n % 10] : "") : n < 1000 ? ONES[n / 100 | 0] + "HUNDRED" + (n % 100 ? inWords(n % 100) : "") : n < 1e6 ? inWords(n / 1000 | 0) + "THOUSAND" + (n % 1000 ? inWords(n % 1000) : "") : "MILLION";
const inOrder = n => { const w = inWords(n), x = Object.entries({ ONE: "FIRST", TWO: "SECOND", THREE: "THIRD", FIVE: "FIFTH", EIGHT: "EIGHTH", NINE: "NINTH", TWELVE: "TWELFTH" }).find(e => w.endsWith(e[0])); return x ? w.slice(0, -x[0].length) + x[1] : w.endsWith("Y") ? w.slice(0, -1) + "IETH" : w + "TH" };
/* the ways one heard word could be spelled on the board */
const spelled = w => { const m = w.match(/^(\d{1,7})(ST|ND|RD|TH|S)?$/); if (m) { const a = m[2] === "S" ? inWords(+m[1]).replace(/Y$/, "IE") + "S" : m[2] ? inOrder(+m[1]) : inWords(+m[1]); return [a, ...(a.startsWith("ONE") && a.length > 3 ? [a.slice(3), "A" + a.slice(3)] : []), ...(SOUND[a] || [])] } return [w, ...(SOUND[w] || []), ...(w.endsWith("S") ? (SOUND[w.slice(0, -1)] || []).map(x => x + "S") : [])] };
const saidWords = s => flat(s).toUpperCase().replace(/&/g, " AND ").replace(/%/g, " PERCENT ").replace(/(\d),(?=\d{3})/g, "$1").replace(/'/g, "").split(/[^A-Z0-9]+/).filter(Boolean);
const spells = (w, b) => { let at = new Set([0]); for (const x of w) { const n = new Set(); for (const a of spelled(x)) for (const j of at) if (b.startsWith(a, j)) n.add(j + a.length); if (!n.size) return false; at = n } return at.has(b.length) };
/* Does what was said match? It may come after other words ("Is it..."), because the box keeps everything a phone heard, and before a
   please. Crossword words may come in any order. */
const matches = (s, p) => {
  const w = saidWords(s), n = w.length, end = i => w.slice(i).every(x => /^(PLEASE|THANKS|THANK|YOU|FINAL|ANSWER|OLIVE)$/.test(x));
  if (p.words) { const go = (i, left) => { if (!left.length && end(i)) return true; if (i >= n) return false; for (let j = i + 1; j <= Math.min(n, i + 3); j++) { const k = left.findIndex(y => spells(w.slice(i, j), y)); if (k >= 0 && go(j, left.filter((_, x) => x !== k))) return true } return /^(AND|THE|A|AN|THEN|OR|PLUS)$/.test(w[i]) && go(i + 1, left) }; return w.some((_, i) => go(i, p.words)) }
  const b = plain(p.t); return w.some((_, i) => { for (let j = n; j > i; j--) { if (spells(w.slice(i, j), b)) return true; if (!end(j - 1)) break } return false })
};
/* Close enough that the phone may have misheard: worth a second look, never a point */
const almost = (s, p) => {
  const w = saidWords(s).map(x => /\d/.test(x) ? spelled(x)[0] : x); if (p.words) return p.words.filter(y => w.some(x => lev(x, y) <= (y.length > 4 ? 2 : 1))).length >= p.words.length - 1;
  const b = plain(p.t), lim = Math.max(2, Math.floor(b.length / 4)); return w.some((_, i) => { const a = w.slice(i).join(""); return Math.abs(a.length - b.length) <= lim && lev(a, b) <= lim })
};
/* What to suggest saying: a vowel that can still be bought, or a consonant that hasn't been called. c: at the wheel, whether there's
   anything left to spin for */
const ASIN = { B: "Bob", C: "Cat", D: "Dog", F: "Fox", G: "George", H: "Harry", J: "Jack", K: "Kate", L: "Larry", M: "Mary", N: "Nancy", P: "Peter", R: "Rose", S: "Sam", T: "Tom", V: "Victor", W: "Will" };
const eg = (kind, used, off = "", c1 = 1) => { const free = x => !used?.has?.(x) && !off.includes(x), v = [..."EAOIU"].find(free), c = [..."TNSRLHDCMPGBFWKVJ"].find(free); return kind === "vow" ? v ? `Say: buy ${v === "U" ? "a" : "an"} ${v}` : "Say a vowel" : kind === "act" ? "Say: " + [c1 && "spin", v && `buy ${v === "U" ? "a" : "an"} ${v}`, "solve"].filter(Boolean).join(", ").replace(/, solve$/, ", or solve") : c ? `Say: ${c} as in ${ASIN[c]}` : "Say a letter" };
const cmdBox = ph => SET.ans === "speak" ? `<div class="spkw"><input class="fld" id="cmd" placeholder="${ph}" aria-label="${ph}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"><b class="hrd" role="status" hidden></b></div>` : "";
/* What was said shows in the corner of the box the way the game understood it, for a moment before it counts. A tap on the box stops it. */
function wireCmd(parse, done, miss = unheard) {
  const c = $("#cmd"); if (!c) return; let t; kbFocus(c); const h = c.nextElementSibling, see = () => { const v = parse(c.value); h.textContent = v ? heardAs(v) : ""; h.hidden = !v; return v }, clear = s => { undo(t); c.value = ""; c.placeholder = s; h.hidden = true };
  const go = () => { const v = see(); if (v) done(v, clear); else if (c.value.trim()) clear(miss(c.value)) };
  c.addEventListener("input", () => { undo(t); see(); t = later(go, 900) }); c.addEventListener("pointerdown", () => { if (c.value.trim()) clear("Stopped. Say it again.") });
  c.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Enter") go() })
}
/* Show buttons, wait for one. Resolves with its data-v, or null when time runs out. */
let MIC = -1e4; // when the last spoken move went in, while the phone's keyboard was still up
function ask(html, o = {}) {
  return new Promise(res => {
    panel(html, o.cls ?? "sheet"); let c, d = 0, late = 0; const g = gen;
    const done = v => { if (d || g !== gen) return; d = 1; c?.off(); P.onclick = null; wheel.live = null; keyH = null; if (document.activeElement?.id === "cmd") MIC = performance.now(); document.activeElement?.blur?.(); document.body.classList.remove("kbopen"); res(v) };
    P.onclick = e => { const b = e.target.closest("[data-v]"); if (b && !b.disabled) { snd.pop(); done(b.dataset.v) } };
    if (o.wheel) wheel.live = () => { if (P.querySelector('[data-v="spin"]:not(:disabled)')) done("spin") };
    keyH = k => { const b = k === "Enter" || k === " " ? P.querySelector(".pri[data-v]") : P.querySelector(`[data-v="${k}"]`); if (b && !b.disabled) done(b.dataset.v) };
    const box = v => { const b = P.querySelector(`[data-v="${v.split(":")[0]}"]`); if (!b || b.disabled) return false; done(v); return true };
    if (o.parse) wireCmd(o.parse, (v, clear) => box(v) || clear(/^[A-Z](:|$)/.test(v) ? `${v[0]} can't be called now. Try another.` : "That one isn't available right now."), o.miss);
    /* What was said in time counts, even if the box was still waiting for more. Half a sentence gets three more seconds, once. */
    if (o.secs) c = Clock(o.secs, () => { const t = $("#cmd")?.value.trim(), v = t && o.parse?.(t); if (v && box(v)) return; if (t && !v && !late) { late = 1; return c.add(3) } done(null) }).go()
  })
}
const next = (label = "Next", extra = "") => ask(`${extra}<button class="btn pri wide" data-v="go" type="button">${label}</button>`);
function padHTML(kind, used, off = "", mark = SET.used) {
  const set = [...ABC].filter(l => kind === "any" ? 1 : kind === "vow" ? VOW.includes(l) : !VOW.includes(l));
  return `<div class="pad ${kind === "vow" ? "v5" : kind}">${set.map(l => `<button type="button" data-v="${l}" class="${VOW.includes(l) ? "vw" : ""}${mark && used.has(l) && GOT.includes(l) ? " had" : ""}" ${mark && used.has(l) || off.includes(l) ? "disabled" : ""}>${l}</button>`).join("")}</div>`
}
/* Letters already called keep a mark: found ones teal, missed ones struck. GOT is what this round has found. */
let GOT = "";
/* After a call, the key itself answers: teal for yes, a rose shake for no */
const keyMark = async (L, ok) => { const b = P.querySelector(`.pad [data-v="${L}"]`); if (b) b.classList.add(ok ? "yep" : "nope"); if (!ok) await fx("nope", 480) };
/* o.tag is the price ticket on the edge of the keys */
const pad = (kind, used, o = {}) => ask(`${o.tag || ""}${o.head || ""}${padHTML(kind, used, o.off)}${cmdBox(eg(kind, used, o.off))}${o.back ? '<button class="btn ghost" data-v="back" type="button">Never mind</button>' : ""}`, { secs: o.secs, parse: heardLetter });

/* Answer a puzzle by typing, by speaking to the phone's keyboard, or out loud on your honor. o: secs (0 for no clock),
   whole (see o.start in mkBoard), multi (guess as often as you like), second (one more try, and what to say), back (can be
   called off), pass (can be given up at once), line (what the host says when the way of answering changes; 0 for nothing), peek (a miss doesn't show the answer), said (what was heard at the wheel, to start
   with), open (called when the answer is about to be shown, before anybody has said whether they had it) */
const NOCLOCK = { left: 0, go() { return this }, hold() { return this }, off() { return this }, draw() { }, add() { }, cut() { } };
const fillIn = p => SET.ans === "aloud" ? "Say every word, just as it reads." : SET.ans === "speak" ? "Say the whole answer to your phone." : p?.words ? "Fill in every word. Tap a square to type from there." : "Type just the missing letters.";
function answer(p, o = {}) {
  /* every letter is up already, so there's nothing left to answer */
  if (!B.hidden().length) return Promise.resolve({ ok: true, left: o.secs || 0, two: 0 });
  return new Promise(res => {
    /* M: how this answer is being given. It's what the screen shows, even if the setting was just changed in another tab */
    let d = 0, late = 0, two = 0, slip = 0, moved = 0, typed = null, lag = false, M = SET.ans; const still1 = {}, unlag = () => { lag = false; ONNOW.delete(still1) }; const c = o.secs ? Clock(o.secs, up) : NOCLOCK, g = gen;
    const fin = r => { if (d || g !== gen) return; d = 1; unlag(); c.off(); document.body.classList.remove("typing"); keyH = null; P.onclick = P.onpointerdown = null; P.replaceChildren(); P.className = ""; if (!r.keep) B.stop(); document.activeElement?.blur?.(); document.body.classList.remove("kbopen"); fit(); res({ ok: false, left: c.left, two, ...r }) };
    function up() {
      if (M === "type" && Object.keys(B.g).length) { if (B.full()) return fin({ ok: B.right(), timeout: !B.right() }); if (!late) { late = 1; say("Time! Go on, finish the word you started.", "olive", "wow"); return c.add(o.multi ? 4 : 6) } }
      if (M === "speak") { const i = $("#spk"); if (i && i.value.trim()) { if (matches(i.value, p)) return fin({ ok: true }); if (!late) { late = 1; return c.add(3) } } }
      fin({ timeout: true })
    }
    const again = () => { snd.no(); B.shake() }, more = () => o.multi || o.second && !two && (two = 1, say(o.second, "olive", "wow"), true);
    /* One slipped finger isn't a wrong answer: it gets a second look, once. The very same answer can't be locked in again after that. */
    let nope = "", since = 0; const same = x => x === nope && (performance.now() - since < 900 || again(), true), off2 = x => { nope = x; since = performance.now() };
    let todo = [], held = 0; const close1 = () => {
      const bad = B.blanks.filter(i => B.g[i] !== B.t[i]), n = bad.length; if (slip || o.multi || B.blanks.length < 3 || n > Math.max(1, Math.floor(B.blanks.length / 7))) return false; slip = 1; again(); if (o.secs) { if (c.left < 8) c.left = 8; c.hold(); c.draw(); held = 1 }
      /* a neighbor on the keyboard, or two letters swapped, was a thumb and not a guess: go straight to it */
      const swap = n === 2 && B.g[bad[0]] === B.t[bad[1]] && B.g[bad[1]] === B.t[bad[0]], thumb = swap || bad.every(i => besideKey(B.g[i], B.t[i])); if (thumb) { todo = bad; B.fix = 1; B.at(bad[0]) } else B.one = 1; say(thumb ? n > 1 ? "So close! A finger slipped. I've put you right on it: type those two again." : "So close! A finger slipped. I've put you right on it." : "So close! One letter is off. Tap its tile, then type the right one.", "olive", "wow"); return true
    };
    const lock = () => {
      if (M === "type") { if (!B.best()) return; const mine = JSON.stringify(B.g); if (same(mine)) return; if (B.right()) return fin({ ok: true }); if (close1()) return off2(mine); if (!more()) return fin({}); again(); B.start(); $("#lock").disabled = true; return }
      const i = $("#spk"); if (!i?.value.trim() || same(i.value)) return; if (matches(i.value, p)) return fin({ ok: true });
      /* a phone mishears more often than people misspeak: the first near miss gets a second look, and time to say it again */
      if (!slip && almost(i.value, p)) { slip = 1; again(); if (o.secs && c.left < 8 && !o.multi) c.add(8 - c.left); say("So close! Say it once more, or fix it here.", "olive", "wow"); $("#spkN").hidden = false; i.focus(); return off2(i.value) }
      if (!more()) return fin({}); again(); i.value = ""; $("#spkN").hidden = true; i.placeholder = o.second ? "Not it. One more try, for half." : "Not it. Say another."; i.focus()
    };
    /* The right answer goes in by itself. Nobody loses a puzzle to a button. */
    const key = k => { if (d || M !== "type") return; if (held) { held = 0; c.go() } if (k === "Backspace") B.del(); else if (k === "Enter") return lock(); else if (/^[A-Z]$/.test(k)) { B.type(k); snd.pop(); if (B.done()) return fin({ ok: true }); if (todo.length > 1) { todo = todo.slice(1); B.at(todo[0]) } else if (todo.length) { todo = []; B.fix = 0; B.paint() } if (o.multi && B.full()) lock() } const b = $("#lock"); if (b) b.disabled = !B.ready() };
    const draw = first => {
      const m = M = SET.ans; if (B.fill) { if (Object.keys(B.g).length) typed = { ...B.g }; B.stop() }
      const seg = `<div class="seg how" role="group" aria-label="How to answer">${[["type", "Type it"], ["speak", "Speak to phone"], ["aloud", "Say it aloud"]].map(([k, l]) => `<button type="button" data-m="${k}" aria-pressed="${m === k}">${l}</button>`).join("")}</div>`;
      const foot = `<div class="row">${o.back ? '<button class="btn ghost" type="button" data-b="1">Never mind</button>' : o.pass ? '<button class="btn ghost" type="button" data-x="1">Skip it</button>' : ""}<button class="btn ghost howb" type="button" data-how="1">${m === "type" ? "Say it" : "Type it"}<small>instead</small></button><button class="btn pri" type="button" id="lock">${m === "aloud" ? "I said it" : "Lock it in"}</button></div>`;
      panel(seg + (m === "type" ? `<div class="kb">${["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"].map((r, i) => `<div>${[...r].map(l => `<button type="button" data-k="${l}">${l}</button>`).join("")}${i === 2 ? '<button type="button" class="del" data-k="Backspace">Erase</button>' : ""}</div>`).join("")}</div>`
        : m === "speak" ? `<div class="spkw"><input class="fld" id="spk" placeholder="Tap here, then the microphone key" aria-label="Speak or type the whole answer" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" enterkeyhint="done"><button class="clr" id="spkX" type="button" aria-label="Clear it and say it again">×</button></div><p class="nearp" id="spkN" hidden>So close! Say it once more, or fix it here.</p><p class="hint">Use the microphone key on your phone's keyboard and say the whole answer. It goes in by itself when it hears it right.</p><button class="lnk2 howl" type="button" data-m="aloud">Just say it out loud instead</button>`
          : `<div class="mid"><span class="big">Say it loud</span><p class="hint">${o.multi ? "Guess out loud as often as you like." : "Say every word, exactly."} When you tap, the answer turns over, so be sure first. It's on your honor; nobody is listening.</p><button class="lnk2 howl" type="button" data-m="speak">Rather have the phone listen?</button></div>`) + foot);
      c.draw();
      if (m === "type") { B.start(!!o.whole); if (typed) { B.back(typed); typed = null } $("#lock").disabled = !B.ready() }
      if (m === "speak") {
        const i = $("#spk"), off1 = () => { if (lag) { unlag(); i.placeholder = "Now the microphone key"; if (!d) c.go() } }, hold1 = (on, words) => { lag = true; c.hold(); ONNOW.add(still1); i.placeholder = words; i.addEventListener(on, off1, { once: true }); later(awake(off1), 3000) }; kbFocus(i); if (o.said) { i.value = o.said.trim(); o.said = "" }
        /* An iPhone only brings up its keyboard for a tap. In a round that starts by itself, the clock waits a moment for one. Somebody who
           said "solve" has the keyboard up already, and it stays up when the cursor goes straight on to the next box. */
        if (!TOUCH || performance.now() - TAP < 300) { if (first) i.focus({ preventScroll: true }) } else if (first && performance.now() - MIC < 100) { i.focus({ preventScroll: true }); o.secs ? hold1("input", "Now the microphone key") : i.placeholder = "Now the microphone key" } else if (first && o.secs) hold1("focus", "Tap here to start, then the microphone")
        i.addEventListener("input", () => { $("#spkN").hidden = true; if (matches(i.value, p)) fin({ ok: true }) }); i.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Enter") lock() })
      }
    };
    const honor = () => {
      unlag(); c.hold(); o.open?.(); const was = new Set(B.vis); B.all(); keyH = null; say("There it is. Did you have it, word for word?", "olive", "think");
      panel(`<div class="mid"><span class="big">Was that it?</span><p class="hint">Word for word, nothing added, nothing left out.</p></div><div class="row"><button class="btn pri" type="button" data-h="1">Yes, exactly</button><button class="btn" type="button" data-h="0">Not quite</button></div>`);
      P.onclick = e => { const b = e.target.closest("[data-h]"); if (!b) return; const ok = b.dataset.h === "1"; if (ok || o.peek) { B.vis = was; B.paint() } fin(ok ? { ok: true } : { spoiled: true, keep: !o.peek }) }
    };
    /* Letters go in as the finger lands: with two thumbs, Safari only reports a click when nothing else is touching the glass */
    P.onpointerdown = e => { const b = e.target.closest?.(".kb button"); if (!b || b.disabled || e.button > 0 || tooSoon()) return; b.hit = performance.now(); key(b.dataset.k); if (b.dataset.k !== "Backspace") return;
      /* held down, Erase starts the answer over */
      const h = later(() => { if (d || M !== "type" || !Object.keys(B.g).length) return; todo = []; B.start(); snd.small(); const l = $("#lock"); if (l) l.disabled = true }, 550), up1 = () => undo(h); for (const x of ["pointerup", "pointercancel"]) addEventListener(x, up1, { once: true }) };
    P.onclick = e => {
      const b = e.target.closest("button"); if (!b || b.disabled) return;
      if (b.id === "spkX") { const i = $("#spk"); i.value = ""; i.placeholder = "Say the whole answer"; $("#spkN").hidden = true; i.focus(); return }
      if (b.dataset.m || b.dataset.how) {
        const to = b.dataset.m || (M === "type" ? SET.say || "aloud" : "type"); if (to === M) return; SET.say = to === "type" ? M : to; SET.ans = to; saveSet(); if (held) { held = 0; c.go() }
        /* changing your mind once costs no time, except where time left is money */
        if (o.secs >= 10 && !o.multi && !o.second && !moved) { moved = 1; const all = Math.max(o.secs, solveSecs()); if (c.left < all) c.add(all - c.left) } if (o.line !== 0) say(o.line ? o.line() : fillIn(p)); document.activeElement?.blur?.(); document.body.classList.remove("kbopen"); return draw(true)
      }
      if (b.dataset.b) return fin({ back: true }); if (b.dataset.x) return fin({ pass: 1 });
      if (b.dataset.k) { if (performance.now() - (b.hit ?? -1e4) < 1500) { b.hit = -1e4; return } return key(b.dataset.k) }
      if (b.id === "lock") M === "aloud" ? honor() : lock()
    };
    draw(true); keyH = key; if (!lag) c.go()
  })
}
const solveSecs = () => SET.ans === "type" ? Math.round(10 + B.hidden().length * .9) : SET.ans === "speak" ? 18 : 10;
/* keys that touch each other on the keyboard */
const besideKey = (a, b) => { const R = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"], at = L => { const r = R.findIndex(x => x.includes(L)); return [R[r].indexOf(L) + r * .5, r] }; if (!a || !b) return false; const [x, y] = at(a), [X, Y] = at(b); return Math.hypot(x - X, y - Y) < 1.3 };
/* How much of a board was up, in words */
const share = x => x <= .12 ? "almost no letters" : x <= .22 ? "a fifth of the letters" : x <= .29 ? "a quarter of the letters" : x <= .37 ? "a third of the letters" : x <= .45 ? "less than half the letters" : x <= .5 ? "half the letters" : x <= .55 ? "just over half the letters" : x <= .63 ? "more than half the letters" : x <= .71 ? "two thirds of the letters" : x <= .82 ? "three quarters of the letters" : x < 1 ? "nearly every letter" : "every letter";
/* the same after "with", where it should sound like very little */
const only = x => (x <= .12 || x > .37 ? "" : "only ") + share(x);
/* the same, short enough for a table */
const share1 = x => share(x).replace(/ of the letters| the letters/, "").replace("nearly every letter", "nearly all").replace("every letter", "all").replace("almost no letters", "almost none") + " up";
const praise = x => x <= .15 ? "Nearly all of it was hidden, and you read it. Wow!" : x <= .28 ? "Three quarters still hidden, and you saw it. Sharp!" : x <= .37 ? "Two thirds still hidden, and you saw it. Sharp!" : x <= .5 ? "Half of it was still hidden, and you read it." : `Solved with ${share(x)} up.`;
/* Something to tap next, pulsing */
const pulse = s => { if (s) P.querySelectorAll(s).forEach(e => e.disabled || e.classList.add("here")) };
