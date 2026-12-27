"use strict";
/* Wheel Prep, part 3: what there is to play. Puzzle pools, game nights, challenges and their codes, puzzles the
   players write for each other, the Road to the Big Night, drills, ticket stubs and stamps. */

/* ---------- puzzle pools ---------- */
/* Links in version 2 pick from these lists by position. If the lists change, bump the version ("wp2") and keep the old
   lists for old links, the way chal1 does for version 1. */
const mkCross = line => {
  const [c, s] = line.split("|"), at = [], cells = [], idx = {}; let t = "";
  const words = s.split(" ").map(x => { const [w, r, q, d] = x.split("."); at.push([...w].map((ch, i) => { const k = (+r + (d === "D" ? i : 0)) + "," + (+q + (d === "D" ? 0 : i)); if (!(k in idx)) { idx[k] = t.length; t += ch; cells.push(k.split(",").map(Number)) } return idx[k] })); return w });
  return { c, t, cells, words, at, d: 2, k: "Crossword" }
};
/* How stubborn a bonus puzzle is once R, S, T, L, N and E are up */
const stubborn = t => { const L = t.replace(/[^A-Z]/g, ""), s = L.replace(/[^RSTLNE]/g, "").length / L.length; return s >= .4 ? 1 : s >= .25 ? 2 : 3 };
const OUT = new Set(DROP), NEWC = {}; for (const c in RELABEL) RELABEL[c].split(";").forEach(t => NEWC[t] = c);
const CROSS = CROSS_SRC.map(mkCross);
const MAINS = [...MAIN.filter(p => !OUT.has(p.t)).map(p => ({ ...p, c: NEWC[p.t] || (p.c === "Big Occasion" ? "Event" : p.c) })), ...MAIN2_SRC.flatMap(([c, d, s]) => s.split(";").map(t => ({ t, c, d })))];
const DASHES = [...DASH.map(g => ({ c: g.c, p: [...g.p.map(t => DASH_SWAP[t] || t), ...(DASH_PLUS[g.c] || "").split(";").filter(Boolean)] })), ...DASH2_SRC.map(([c, s]) => ({ c, p: s.split(";") }))];
const LINKS = LINK_SRC.map(([c, s]) => ({ c, p: s.split(";") }));
const BONI = [...BONUS.filter(p => !OUT.has(p.t)), ...BONUS2_SRC.flatMap(([c, s]) => s.split(";").map(t => ({ t, c })))].map(p => ({ t: p.t, c: p.c, d: stubborn(p.t) }));
const TRIP = TRIPS.map(([n, v, s], i) => ({ n, v, i, p: s.split(";").map(x => { const [c, t] = x.split("|"); return { t, c, d: 2 } }) }));
const CATS = [...new Set(MAINS.map(p => p.c))].sort(), BCATS = [...new Set(BONI.map(p => p.c))];
const TWISTY = ["Before & After", "Same Name", "Rhyme Time", "Same Letter"], size = p => letters(p.t).length;
const wants = d => p => d === 1 ? p.d === 1 : d === 3 ? p.d === 3 || p.d === 2 && size(p) < 18 : p.d < 3 || TWISTY.includes(p.c);
/* Categories she has switched on, at her level if there are enough of those */
const pool = d => { const on = MAINS.filter(p => !SET.offC.includes(p.c)), f = on.filter(wants(d)); return f.length >= 6 ? f : on.length >= 6 ? on : MAINS };
const SHORT = MAINS.filter(p => size(p) >= 8 && size(p) <= 15 && !TWISTY.includes(p.c));

/* One memory for every mode: the day each puzzle was last seen. Deals what hasn't come up, then what was seen longest ago. */
const dayStamp = (d = new Date()) => "d" + d.getFullYear() + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0");
const isDay = s => /^d\d{8}$/.test(s), dayOf = s => new Date(+s.slice(1, 5), +s.slice(5, 7) - 1, +s.slice(7, 9)), dayNo = s => Math.round(Date.UTC(+s.slice(1, 5), +s.slice(5, 7) - 1, +s.slice(7, 9)) / 864e5), stampOf = n => { const d = new Date(n * 864e5); return "d" + d.getUTCFullYear() + String(d.getUTCMonth() + 1).padStart(2, "0") + String(d.getUTCDate()).padStart(2, "0") };
const SEEN = kept("seen2"), h36 = x => hash(x).toString(36), keyP = p => p.words ? "x" + p.c : p.t, saw = a => { const d = dayNo(dayStamp()); a.forEach(x => SEEN[h36(x)] = d); mem.set("seen2", SEEN) };
const keysOf = q => q.flatMap(g => [...(g.tag ? [g.tag] : []), ...(g.k === "dash" ? g.list.slice(0, 12) : g.list || g.opts || [g.p]).map(keyP)]);
/* The next three weeks of daily puzzles wait for their day, so a game night never gives one away */
let SOON = null; const soon = () => { const t = dayStamp(); if (SOON?.t !== t) { SOON = { t, s: new Set() }; for (let i = 0; i < 21; i++) { const d = stampOf(dayNo(t) + i); keysOf(chalSet(2, d, dayLevel(d), dayProg(d))).forEach(x => SOON.s.add(x)) } } return SOON.s };
const lastSeen = k => soon().has(k) ? 1e6 : SEEN[h36(k)] ?? -1;
function fresh(list, n, key = keyP) {
  const s = shuf(list).map(x => [lastSeen(key(x)), x]).sort((a, b) => a[0] - b[0]), lim = s[Math.min(s.length, n * 4) - 1][0], q = s.filter(x => x[0] <= lim).map(x => x[1]), r = [], cs = new Set();
  for (const x of q) if (r.length < n && !cs.has(x.c)) { r.push(x); cs.add(x.c) } for (const x of q) if (r.length < n && !r.includes(x)) r.push(x); saw(r.map(key)); return r
}
/* Of a dozen random seeds, the one whose puzzles have been seen least */
const seedFor = (pre, keys) => { let b = null; for (let i = 0; i < 12; i++) { const s = rnd(pre), k = keys(s), n = k.filter(x => lastSeen(x) >= 0).length / k.length; if (!b || n < b[0]) b = [n, s] } return b[1] };
/* Toss-ups in an order where neighbors don't share a word, so one never gives away the next */
const bigW = t => t.split(/[ -]/).filter(w => w.length > 3);
const deal = (a, r) => { const q = shuf(a, r), out = []; while (q.length) { const near = out.slice(-8).flatMap(bigW), i = q.findIndex(t => !bigW(t).some(w => near.includes(w))); out.push(q.splice(Math.max(0, i), 1)[0]) } return out };
/* A theme for the dash, the least recently seen toss-ups first, and a second theme in case someone clears the first */
const THEMES = DASHES.filter(g => g.c !== "Holiday Season"), HOLIDAY = DASHES.find(g => g.c === "Holiday Season");
function theme() { const [g, h] = fresh(new Date().getMonth() === 11 ? DASHES : THEMES, 2, x => "theme" + x.c), sort = a => deal(a).map(t => [SEEN[h36(t)] ?? -1, t]).sort((x, y) => x[0] - y[0]).map(x => x[1]), l = [...sort(g.p).map(t => ({ t, c: g.c })), ...sort(h.p).map(t => ({ t, c: h.c }))]; saw(l.slice(0, 8).map(p => p.t)); return l }
const links = () => { const g = fresh(LINKS, 1, x => "link" + x.p[0])[0]; return fresh(g.p.map(t => ({ t, c: g.c })), 3) };
const bonusFor = d => p => d === 1 ? p.d < 3 : d === 3 ? p.d === 3 : p.d > 1;
const trioOf = d => shuf(BCATS).slice(0, 3).map(c => fresh(BONI.filter(b => b.c === c && bonusFor(d)(b)), 1)[0]);

/* ---------- the evening, and saving it ---------- */
const me = () => SET.name || "You", rnd = c => c + Math.random().toString(36).slice(2, 9).padEnd(7, "x");
const blank = x => ({ solo: true, time: 0, notes: [], wild: [0, 0, 0], mil: [0, 0, 0], tot: [0, 0, 0], start: 0, i: 0, skill: SET.skill, names: [me()], who: ["me"], seg: [], part: null, ...x });
/* One save for a game night, one for the Big Night, and one for every unfinished challenge */
const SAVES = kept("saves"), keyOf = S => S.cu ? "wq-" + S.seed : S.v === 1 ? S.seed + "-" + S.l : [S.seed, S.l, S.prog].join("-"), slot = S => S.mode === "chal" ? keyOf(S) : S.kind === "big" ? "big" : "night", nightly = k => k === "night" || k === "big";
/* What this tab is in the middle of: the save it wrote last, the stop on the Road, and where Quit goes */
let OPENED = null, STOP = null, EXIT = null, SAVING = 0; // SAVING: this game is a night, which keeps its place
/* On an iPad two tabs can be side by side, so each saves only its own game, and stops if the other has picked that one up */
const SAVED = KEPT.find(x => x[1] === SAVES), aside = () => home("That game went on in another tab, so this one stepped aside."), taken = () => document.body.dataset.view === "play" && OPENED && SAVES[OPENED.k]?.at !== OPENED.at;
const keep = S => { if (S.mode !== "chal" && S.mode !== "full") return; if (caught(SAVED) && OPENED?.k === slot(S) && taken()) { setTimeout(() => taken() && aside()); return } const { q, ...x } = S, at = Date.now(); SAVES[slot(S)] = { ...JSON.parse(JSON.stringify(x)), at }; OPENED = { k: slot(S), at }; const k = Object.keys(SAVES).filter(k => !nightly(k)).sort((a, b) => SAVES[b].at - SAVES[a].at); k.slice(8).forEach(x => delete SAVES[x]); mem.set("saves", SAVES) };
const forget = S => { caught(SAVED); delete SAVES[slot(S)]; OPENED = null; mem.set("saves", SAVES) };
/* A night somebody opened, and left again before the first puzzle began, is nothing to come back to */
const begun = k => { const S = SAVES[k]; return S && (S.i || S.part || S.pick != null || S.bet != null) ? S : null };
const saved = k => { const s = SAVES[k]; if (!s) return null; const S = JSON.parse(JSON.stringify(s)); S.who[0] = "me"; S.names[0] = me(); if (S.mode === "chal" && !S.cu) S.q = chalSet(S.v, S.seed, S.l, S.prog); return S };

/* ---------- the start of a round ---------- */
/* The title on the marquee, the rules from Olive, and something to look at: the wheel itself, or the thing you're about to use */
const bill = S => { const l = S.mode === "full" ? S.plan.map(k => [RULEI[k], S.kind !== "full" && { r3: "One", r4: "Two", r5: "Final" }[k] || RULEN[k]]) : S.q ? S.q.map(s => [SEGA[s.k] || SEGI[s.id[0]] || "wheel", SEGN[s.id].replace(/^(Round|Crossword) /, "").replace(/^\d$/, d => cap(NUM[d]))]) : []; return l.length > 1 ? `<div class="bill">${l.map(([i, n], k) => `<span class="${k < S.i ? "did" : k === S.i ? "now" : ""}">${CAST.icon(i)}${n}</span>`).join("")}</div>` : "" };
async function intro(S, t, sub, d, o = {}) { $("#barT").textContent = t; if (o.light) light(o.light); pods({ ...S, turn: -1 }); sign(t, sub); say(d, "olive", "happy"); const goes = o => o.trial ? `<div class="row"><button class="btn" data-v="try" type="button">Try one first</button><button class="btn pri" data-v="go" type="button">${o.go || "Start"}</button></div>` : `<button class="btn pri wide" data-v="go" type="button">${o.go || "Start"}</button>`; if (o.lay) { scene("wheel"); wheel.draw(o.lay); return ask(`${o.extra || ""}${bill(S)}${goes(o)}`, { cls: "bare lift" }) } else { scene("spot"); return ask(`<div class="mid">${o.art ? `<div class="ico">${CAST.icon(o.art)}</div>` : ""}${o.extra || ""}</div>${bill(S)}${goes(o)}`, { cls: "open" }) } }
/* What kind of part it is, for Help, from the moment its card is up. vow: what a vowel costs there */
const nowIs = (k, m = {}, foes) => NOW = { k: { dash: "toss", trio: "toss", triple: "toss", wager: "bonus" }[k] || k, vow: m.vow ? 0 : m.vowel ?? 250, foes };
/* The first time a kind of part comes up, one can be tried first. It's made up, nothing is timed that doesn't have to be, and it doesn't count. */
const TRY = {
  dash: S => toss(S, { t: "PRACTICE ROUND", c: "Just for Practice" }, { val: 0, lesson: 1, rev: 1000, tip: "Hit the button the moment you know it." }), trio: S => toss(S, { t: "PAPER LANTERN", c: "Just for Practice" }, { val: 0, drop: true, lesson: 1, rev: 1000 }), early: S => early(S, [{ t: "LEMON PIE", c: "Just for Practice" }], { l: 1 }), shot: S => shot(S, [{ t: "SUNDAY MORNING", c: "Just for Practice" }]), speed: S => speedSolo(S, { t: "A SLICE OF BIRTHDAY CAKE", c: "Just for Practice" }), bonus: S => bonus(S, EASY3, { secs: 25 })
};
const trialOf = k => TRY[k] && !ONCE["did" + k] ? k : "", trial = async (k, g) => { say("This one's just for practice. It doesn't count.", "olive", "happy"); dry(1); await TRY[k](blank({ mode: "drill", seed: rnd("y"), skill: 0 })); if (g !== gen) return; dry(0); quiet(); HUD.val = []; await next("Now the real one", '<p class="why">That one was only for practice.</p>') };
const EASY3 = [{ t: "WARM CHOCOLATE COOKIES", c: "Food & Drink" }, { t: "A FRONT ROW SEAT", c: "Thing" }, { t: "SINGING IN THE CAR", c: "What Are You Doing?" }];

/* ---------- a game night with two rivals ---------- */
const ROUNDS = [["dash", "Opening dash"], ["r1", "Round 1"], ["r2", "Round 2: Mystery"], ["r3", "Round 3: Express and a trip"], ["triple", "Triple toss-up"], ["r4", "Round 4 and final spin"], ["bonus", "Bonus round"]];
const RULE = {
  dash: ["Opening dash", "Thirty seconds, $1,000 a puzzle, one guess each. Whoever answers last starts round one.", 1], r1: ["Round one", "Spin, call consonants, buy vowels for $250, solve. Top wedge $2,500.", 1], r2: ["Round two", "Two Mystery wedges tonight, and a $3,500 top wedge.", 2],
  r3: ["Round three", "There's an Express wedge on the wheel, and whoever solves this one wins a trip.", 3], triple: ["Triple toss-up", "Three toss-ups that share something, $2,000 each. Win all three for $4,000 more.", 3], r4: ["Round four", "Top wedge $5,000. When the bell rings, a final spin sets the price and it becomes a speed round.", 4], r5: ["Round five", "There's time for one more. Straight to the final spin.", 4], bonus: ["Bonus round", "", 5]
};
const RULEI = { dash: "toss", r1: "wheel", r2: "stakes", r3: "wheel", triple: "trio", r4: "speed", r5: "speed", bonus: "bonus" }, RULEN = { dash: "Dash", r1: "One", r2: "Two", r3: "Three", triple: "Triple", r4: "Four", r5: "Five", bonus: "Bonus" };
const trip1 = () => fresh(TRIP.flatMap(t => t.p.map(p => ({ t: p.t, c: "trip" + t.i, p, trip: t }))), 1)[0], tripOf = t => ({ n: t.trip.n, v: t.trip.v, i: t.trip.i });
function newFull(kind = "full") {
  const plan = kind === "short" ? ["dash", "r3", "r4", "bonus"] : ROUNDS.map(r => r[0]).filter(r => !SET.offR.includes(r)); if (!plan.length) plan.push("r1");
  const [a, b, c, d] = fresh(pool(SET.diff), 4), t = trip1(), puz = { r1: a, r2: b, r3: t.p, r4: c, r5: d }, x = ["r1", "r2"].filter(k => plan.includes(k)); if (x.length && (SET.xw === 2 || SET.xw === 1 && Math.random() < .4)) puz[any(x)] = fresh(CROSS, 1)[0];
  const last = mem.get("foes", []) || [], riv = shuf(Object.keys(CAST.rivals).filter(r => CAST.rivals[r].name !== SET.name && !last.includes(r))).slice(0, 2); mem.set("foes", riv);
  return blank({ mode: "full", kind, solo: false, seed: rnd("f"), plan, skill: SET.auto && ST.games < 3 ? 0 : SET.skill, names: [me(), ...riv.map(r => CAST.rivals[r].name)], who: ["me", ...riv], dash: theme(), puz, trio: links(), bon: trioOf(SET.diff), prizeV: 5000 + Math.floor(Math.random() * 7) * 500, trip: tripOf(t), order2: Math.floor(Math.random() * 3) })
}
const CHAT = ["Tell us who you brought with you tonight.", "What does a perfect Saturday look like?", "What's the best trip you ever took?", "Tell us about someone who makes you laugh.", "What are you known for in your family?", "What would you do first if you won big tonight?", "What's a hobby people don't expect from you?", "How did you hear you were going to be on?", "Tell us about your twin, or whoever knows you best.", "What's the best advice anyone ever gave you?", "What did you want to be when you were ten?", "What's always in your kitchen?", "What's a small thing that makes your day?", "Tell us about the best meal you ever had.", "What's the bravest thing you've done lately?", "If we called your best friend, what would they say about you?"];
/* After round one the host stops to chat, so that gets practiced too */
async function chat(S) {
  $("#barT").textContent = "Meet the players"; light(1); pods({ ...S, turn: 0 }); scene("spot"); sign("SAY HELLO", "Meet the players"); mood(S, 0, "happy", 0); const n = mem.get("chat", 0) || 0; mem.set("chat", n + 1); say(CHAT[n % CHAT.length], "olive", "happy");
  const a = await ask('<div class="mid"><span class="big huge" id="clkN">20</span><p class="hint">Answer out loud, just for practice. Nobody is listening. Smile, tell one small story, and end on something happy.</p></div><div class="row"><button class="btn pri" type="button" data-v="d">Done talking</button><button class="btn ghost" type="button" data-v="s">Skip</button></div>', { secs: 20, cls: "open" });
  if (a !== "s") { stub("chat"); say(vary("chat", ["Lovely. The room is on your side already.", "That's a great story. Back to the wheel!", "Wonderful. Let's play."]), "olive", "happy"); clap(.3); panel(""); await fx("chat", 1500) }
}
/* Nobody goes home with less than $1,000 */
const floor1 = S => { if (!S.tot[0]) S.floor = 1; S.tot = S.tot.map(x => x || 1000) };
/* Who plays the bonus round: false if the night is yours, true to play it for fun anyway, null to leave it out */
async function leader(S) {
  floor1(S); const hi = Math.max(...S.tot), tie = [0, 1, 2].filter(i => S.tot[i] === hi), T = S.tie || {};
  if (!tie[0] && tie.length > 1 && !T.over) {
    /* The puzzle is kept with the night, so leaving can't deal an easier one, and leaving in the middle of it is a miss */
    const left = T.live; let w = tie[1]; S.tie = { p: T.p || fresh(BONI, 1)[0], live: left }; keep(S);
    await intro(S, "Tie-breaker", "One toss-up", left ? `Welcome back. You left in the middle of the tie-breaker, so it goes to ${nm(S, w)}.` : `${list3(["You", ...tie.slice(1).map(w => nm(S, w))])} are tied for the lead! One toss-up decides it.`, { go: left ? "Go on" : "Break the tie", art: "toss" });
    if (!left) { S.tie.live = 1; keep(S); LIVE = GONE; w = (await toss(S, S.tie.p, { rivals: true, val: 1000, who: tie })).who; LIVE = null }
    if (w >= 0) S.tot[w] += 1000; S.tie = { over: 1 }; keep(S); if (left) return SET.prac ? true : null; if (w < 0) say("Nobody had it, so the tie goes to you.", "olive", "happy"); pods({ ...S, turn: Math.max(0, w) }); await next()
  }
  return S.tot[0] === Math.max(...S.tot) ? false : SET.prac ? true : null
}
const begin = () => { stopAll(); OPENED = STOP = EXIT = NOW = null; SAVING = 0; HUD.key = ""; HUD.val = []; view("play"); const b = $("#back"); b.textContent = "Quit"; delete b.dataset.sure; light(1); curtainUp(); return gen };
const foesCard = S => `<div class="foes">${S.who.slice(1).map((k, i) => `<div>${CAST.face(k, "happy", { id: "i" + i })}<span><b>${esc(S.names[i + 1])}</b>${CAST.rivals[k].tag}</span></div>`).join("")}</div>`;
/* What to say to somebody who left a night in the middle of a part */
const LEFT1 = "Welcome back. You left with a clock running, so that puzzle counts as a miss.", OKAY1 = "Welcome back. You're right where you left off.";
function pickFull(S, k) {
  const z = S.part; if (k === "bonus") return z.ok != null ? "Welcome back. The envelope is still waiting." : z.run ? LEFT1 : OKAY1; if (!z.bank) return z.live ? LEFT1 : OKAY1;
  if (z.out) return `Welcome back. The answer had already turned over, so this board goes to ${nm(S, 1)}.`; if (z.val != null) return `Welcome back. It's the speed round, ${money(z.val)} a consonant, and it's ${z.turn ? nm(S, z.turn) + "'s" : "your"} turn.`; return `Welcome back. ${z.bank[0] ? `You have ${money(z.bank[0])} in this round, and it's` : "It's"} ${z.turn ? nm(S, z.turn) + "'s" : "your"} turn.`
}
async function run(S) {
  /* A night that only has its result left goes straight there */
  if (S.mode === "chal" && !S.cu && S.i >= S.q.length) { forget(S); return endChal(S) } if (S.mode === "full" && S.i >= S.plan.length) return endNight(S);
  const g = begin(); SAVING = 1; if (S.mode === "chal") return S.cu ? runMine(S, g) : runChal(S, g); const big = S.kind === "big"; if (big) { STOP = ROAD.length - 1; EXIT = road }
  while (S.i < S.plan.length) {
    const k = S.plan[S.i], p = S.puz[k], back = !!S.part, top = !S.i && !back; if (!top) keep(S); if (k === "bonus" && !("lead" in S)) { S.lead = await leader(S); if (g !== gen) return; keep(S) } const prac = k === "bonus" && S.lead; if (prac === null) { S.i++; continue }
    nowIs(/^r/.test(k) ? "wheel" : k, {}, /^r/.test(k) ? 2 : 0); if (S.part?.peg != null) wheel.at(S.part.peg); const [t0, d, l] = RULE[k], t = S.kind !== "full" && { r3: "Round one", r4: "Round two", r5: "Final spin" }[k] || t0, words = back ? pickFull(S, k) : k === "bonus" ? prac ? "The bonus round goes to whoever wins the night, but you came to practice. Play it for fun." : `You finished on top! One puzzle, one envelope, ${SET.bon} seconds.` : big && top ? ROAD[STOP].d : p?.words ? "Every word on this board goes with the clue. " + (k === "r2" ? "Mystery wedges are up, too." : "Top wedge $2,500.") : d;
    const v = await intro(S, t, big && top ? ROAD[STOP].n : p?.words ? "Crossword board" : k === "bonus" ? "One puzzle, one envelope" : k === "r3" ? cap(S.trip.n) : S.i ? "Tonight's program" : "Curtain up", words, { light: l, go: back ? "Pick it up" : k === "bonus" ? "Bring it on" : "Start", lay: p ? back ? S.part.lay : layout(k, { o: S.order2 }) : null, art: S.i || big ? { dash: "toss", triple: "trio", bonus: "bonus" }[k] : null, extra: S.i ? k === "r3" ? CAST.postcard(S.trip.i, cap(S.trip.n)) : "" : big && top ? goals(STOP) : foesCard(S), trial: !back && (k === "dash" || k === "bonus") ? trialOf(k) : "" });
    if (g !== gen) return; if (v === "try") { await trial(k, g); if (g !== gen) return } once("did" + k); if (top) keep(S);
    const o = k === "dash" ? await dash(S) : k === "triple" ? await triple(S) : k === "bonus" ? await bonus(S, S.bon, { practice: prac }) : await wheelRound(S, k, p); if (g !== gen) return;
    S.i++; S.part = null; if (k === "r4" && !o.rang) S.plan.splice(S.i, 0, "r5"); keep(S); await tableau(S, o.show, S.i < S.plan.length ? "Next" : "See the final scores"); if (g !== gen) return;
    if (k === "r1" && SET.chat && S.kind === "full") { await chat(S); if (g !== gen) return }
  }
  endNight(S)
}
const endNight = S => { forget(S); if (S.kind === "big") { const hi = Math.max(S.tot[1], S.tot[2]); endStop(ROAD.length - 1, [true, S.tot[0] > hi, S.tot[0] >= hi + 5000], S) } else endFull(S) };
/* The three of them on the steps, the winner in the middle. A tie at the top goes to you. */
const ranks = S => [0, 1, 2].sort((a, b) => S.tot[b] - S.tot[a]), podium = (S, o, up) => `<div class="podium${S.tot.some(x => x >= 1e5) ? " long" : ""}">${[o[1], o[0], o[2]].map((i, k) => `<div class="p${[2, 1, 3][k]}">${i === o[0] ? CAST.figure(S.who[i], "happy") : CAST.face(S.who[i], !i && up ? "happy" : "calm")}<b>${esc(S.names[i])}</b><span>${money(S.tot[i])}</span><i></i></div>`).join("")}</div>`;
function endFull(S) {
  ST.games++; played(); floor1(S); const o = ranks(S), won = !o[0], had = ST.best; if (won) { ST.wins++; stub("night"); if (S.skill >= 2) stub("sharp") } ST.best = Math.max(ST.best, S.tot[0]); best("night", S.tot[0]); saveST(); const w = esc(list3(o.filter(i => S.tot[i] === S.tot[o[0]]).map(i => S.names[i]))), took = `${w} ${S.tot[o[0]] === S.tot[o[1]] ? "shared" : "took"} the night`, fun = S.bonusPrac;
  let turnOn = ""; if (SET.auto && ST.games >= 3 && SET.skill < 2) { SET.skill = 3; SET.auto = 0; saveSet(); turnOn = "<p>You've got the hang of this. From now on your rivals will match your pace, so there's always a race on. You can change that in Settings.</p>" }
  const cheer = won ? S.tot[0] > had && had ? "That's your best night yet." : "Top billing, all evening long." : S.bonusOk ? `${took}. You took the hardest puzzle in the building${S.bonusLeft >= 2 ? `, with ${NUM[Math.floor(S.bonusLeft)] || Math.floor(S.bonusLeft)} seconds to spare` : ""}.` : ST.games === 1 ? `You played a whole show${SET.name ? ", " + esc(SET.name) : ""}! ${money(S.tot[0])} is the number to beat.` : S.tot[0] > had ? "Not the win, but it's the most you've ever made." : "Every contestant has nights like this. Yours is out of the way.";
  const bon = !S.bonusFor ? "" : fun ? S.bonusOk ? `solved just for fun, for ${money(S.bonusFor)} in practice money` : "it got away, but that one was just for fun" : S.bonusOk ? `solved, for ${money(S.bonusFor)}` : `it got away. The envelope held ${money(S.bonusFor)}`;
  /* What the last page needs, so it can be opened again from the home page and sent */
  LAST.n = { at: Date.now(), head: won ? "You won the night!" : S.bonusOk ? "Take a bow!" : ST.games === 1 ? "What a debut!" : "Final scores", cheer, bon, turnOn, kind: S.kind, tot: S.tot, names: S.names, who: S.who, big: S.big, floor: S.floor, bonusFor: S.bonusFor, bonusOk: S.bonusOk, bonusPrac: S.bonusPrac }; mem.set("last", LAST); lastPage(LAST.n, notes(S)); if (won || S.bonusOk) { party(70, 1); snd.win() } later(gift, 1300)
}
/* The final scores of a game night. extra: what Olive has to say about it, the first time */
const LAST = kept("last"), lastNight = () => LAST.n && Date.now() - LAST.n.at < 432e5 && !begun("night") ? LAST.n : null;
function lastPage(S, extra = "") {
  const o = ranks(S), won = !o[0], fun = S.bonusPrac, { cheer, bon, turnOn } = S;
  page(S.head, `<div class="card final">${podium(S, o, S.bonusOk || S.big)}<p class="cheer">${cheer}</p>${S.big ? `<p><b>Your best moment:</b> ${esc(S.big.t)}, for ${money(S.big.cash)}, with ${share(S.big.seen)} up.</p>` : ""}${bon ? `<p><b>Bonus round:</b> ${bon}.</p>` : ""}${S.floor ? "<p>Nobody here goes home with less than $1,000, so that's yours whatever happened.</p>" : ""}${turnOn}<div class="row"><button class="btn pri" id="again" type="button">Play again</button><button class="btn" id="copy" type="button">${by("Send it", "Copy it to send")}</button></div><p class="hint" id="copyS" role="status"></p><textarea class="fld" id="copyT" hidden readonly aria-label="Your message"></textarea></div>${extra}<div class="row"><button class="btn" id="toHome" type="button">Home</button></div>`);
  copier(() => `Wheel Prep, ${S.kind === "short" ? "short" : "game"} night\n${o.map(i => `${S.names[i]} ${money(S.tot[i])}`).join(", ")}\n${S.big ? `My best solve: ${money(S.big.cash)} with ${share(S.big.seen)} up.\n` : ""}${S.bonusOk ? fun ? "And I solved the bonus round, just for fun.\n" : `Bonus round solved for ${money(S.bonusFor)}.\n` : ""}${won ? "Beat that:" : "Can you do better?"}\n${HOME_URL}`, () => { if (LAST.n) { LAST.n.sent = 1; mem.set("last", LAST) } }); $("#again").onclick = () => run(newFull(S.kind)); $("#toHome").onclick = home
}
/* One thing that went well, then one thing to try. A kind of note that was just used waits its turn. */
const WELL = /^(sharp|clean|back|big|run|bonus)$/, notes = S => {
  const old = mem.get("coach", []) || [], had = new Set(), a = S.notes.map(([k, w, t]) => [k, w - (old.includes(k) ? 5 : 0), t]).sort((a, b) => b[1] - a[1]).filter(([k]) => !had.has(k) && had.add(k)), good = a.find(x => WELL.test(x[0])), next1 = a.find(x => !WELL.test(x[0]));
  mem.set("coach", [...[good, next1].filter(Boolean).map(x => x[0]), ...old].slice(0, 7)); const g = good ? good[2] : S.hits > 2 ? `You turned ${S.hits} letters tonight. Every solve starts that way.` : S.tot[0] ? `You put ${money(S.tot[0])} on the board, and you stayed to the end.` : "You stayed to the last letter. The next board doesn't know any of this happened.";
  return `<div class="card coach"><span>${CAST.face("olive", "happy")}</span><div><p><b>What went well</b><br>${esc(g)}</p>${next1 ? `<p><b>Try this next</b><br>${esc(next1[2])}</p>` : ""}</div></div>`
};

/* ---------- challenge nights ---------- */
/* A different program each evening. Position in this list is part of the code, so only ever add to the end. */
const PROG = [
  { t: "Classic Night", d: "A dash, two rounds at the wheel, and a bonus puzzle.", plan: ["dash", "r1", "r2", "bonus"], i: "wheel" }, { t: "Crossword Night", d: "Three crossword boards in a row. Every word goes with the clue.", plan: ["x1", "x2", "x3"], i: "cross" }, { t: "Wordplay Night", d: "Falling-price toss-ups, then two rounds of Before & After, Same Name, Rhyme Time or Same Letter.", plan: ["trio", "w1", "w2", "bonus"], i: "decide" },
  { t: "Call Your Shot", d: "Bid how few letters you need on five empty boards. Fewer letters, more money.", plan: ["dash", "shot", "r2", "bonus"], i: "shot" }, { t: "High Stakes", d: "Mystery and Express on both wheels, then bet up to half of it on the bonus.", plan: ["h1", "h2", "wager"], i: "stakes" }, { t: "Speed Night", d: "Two final spins: one price each, and 45 seconds to call and solve.", plan: ["dash", "speed", "speed2", "bonus"], i: "speed" },
  { t: "Your Pick", d: "Choose one of two categories each round. The replay shows what the other one skipped.", plan: ["dash", "p1", "p2", "bonus"], i: "decide" }, { t: "Fast Five", d: "Choose four letters once. They go for five bonus puzzles in a row.", plan: ["dash", "five"], i: "bonus" }, { t: "All Vowels", d: "Every vowel is already up and none are for sale. Three turns a round.", plan: ["dash", "v1", "v2", "bonus"], i: "early" },
  { t: "Double Bonus", d: "One round at the wheel, then two bonus puzzles.", plan: ["dash", "r1", "bonus", "bonus2"], i: "bonus" }, { t: "Name It Early", d: "Three puzzles that lose value with every letter you ask for.", plan: ["dash", "early", "r2", "bonus"], i: "early" }, { t: "Fading Letters", d: "Letters fade a few seconds after they turn. Hold them in your head.", plan: ["dash", "f1", "f2", "bonus"], i: "lights" },
  { t: "High Rollers", d: "Every wedge pays double, two more Bankrupts came aboard, and there's a bet at the end.", plan: ["dash", "k1", "k2", "wager"], i: "stakes" }, { t: "The Usual Suspects", d: "R, S, T, L, N and E are off the menu in both rounds.", plan: ["dash", "u1", "u2", "bonus"], i: "weak" }, { t: "Costly Vowels", d: "Falling-price toss-ups, then two rounds where a vowel costs $1,000.", plan: ["trio", "c1", "c2", "bonus"], i: "early" },
  { t: "Backwards Night", d: "The bonus puzzle comes first and the dash comes last.", plan: ["bonus", "r1", "trio", "dash"], i: "wheel" }, { t: "Birthday Night", d: "A dash, a round at the wheel, a final spin and a bonus, all in your honor.", plan: ["dash", "r1", "speed", "bonus"], i: "bonus" }
];
/* Four weeks before the pattern comes round again. Monday is gentle and it gets harder toward Saturday. */
const WEEKDAY = [[6, 8, 13, 8], [0, 9, 15, 9], [1, 11, 1, 11], [2, 14, 2, 14], [3, 10, 3, 10], [4, 12, 4, 12], [5, 7, 5, 7]], WLEVEL = [2, 2, 2, 3, 3, 3, 3], LV = ["", "Easy", "Medium", "Hard"];
/* Dated nights have a title, a toss-up theme and two puzzles of their own */
const OCC = OCC_SRC.map(([on, t, prog, th, l, m]) => ({ on, t, prog, dash: l.split(";").map(x => ({ t: x, c: th })), main: m.split(";").map(x => { const [c, t] = x.split("|"); return { t, c, d: 2 } }) })), BDAY = OCC.pop();
const occ = s => { const d = dayOf(s); return OCC.find(o => { if (o.on.length === 4) return o.on === s.slice(5); const [m, w, k] = o.on.split("-").map(Number); return d.getMonth() + 1 === m && d.getDay() === w && Math.ceil(d.getDate() / 7) === k }) }, special = (seed, prog) => { if (prog === 16) return BDAY; const o = isDay(seed) && occ(seed); return o && o.prog === prog ? o : null };
const weekNo = s => Math.floor((dayNo(s) + 3) / 7), dayProg = s => SET.bday && SET.bday === s.slice(5) ? 16 : occ(s)?.prog ?? WEEKDAY[dayOf(s).getDay()][(weekNo(s) + 2) % 4], dayLevel = s => WLEVEL[dayOf(s).getDay()], dayKey = s => [s, dayLevel(s), dayProg(s)].join("-"), nightName = (seed, prog) => special(seed, prog)?.t || PROG[prog].t;
/* The loser of a day can win it back: one more night, with a seed made from the date */
const WINB = [3, 10, 7, 9, 5], isBack = s => /^k\d{8}$/.test(s), backDay = s => "d" + s.slice(1), winBack = s => { const k = dayNo(s) % 5; return ["k" + s.slice(1), dayLevel(s), WINB[k] === dayProg(s) ? WINB[(k + 1) % 5] : WINB[k]] };
const SEGN = { dash: "Dash", r1: "Round 1", r2: "Round 2", early: "Name it early", shot: "Call your shot", trio: "Falling price", speed: "Speed round", speed2: "Second speed round", five: "Fast five", bonus: "Bonus", bonus2: "Second bonus", wager: "Bonus bet", x1: "Crossword 1", x2: "Crossword 2", x3: "Crossword 3", yours: "Your puzzle" }; for (const c of "whpvfkuc") for (const n of "12") SEGN[c + n] = "Round " + n;
const SEGD = {
  dash: "Some nights open quick. Letters turn over by themselves: hit the red button when you know it, then answer. $1,000 each, for thirty seconds.", wheel: "Your wheel, your pace. You have four turns, and each miss uses one up. Solve before they run out and you keep the money.", x: "Words that cross, and every one goes with the clue. Four turns, and no clock until you solve.", h: "Mystery and Express wedges, and $5,000 at the top. Four turns, no clock until you solve, steady nerves.", v: "The vowels are up already. Just three turns, so call carefully.", p: "Two boards, two categories. You play one of them.",
  f: "Letters fade a few seconds after they turn. Four turns, and a good memory.", k: "Every wedge pays double, and there are four Bankrupts out there. Four turns.", u: "R, S, T, L, N and E are off the menu. Four turns with whatever is left.", c: "A vowel costs $1,000 tonight. Do you really need that E? Four turns.",
  early: "Three puzzles at $2,000, with only a few letters up. Every extra letter costs $200. No clock until you solve.", trio: "Three toss-ups that share a word. Each starts at $3,000 and drops with every letter. Sweep them for $4,000 more.", speed: "One spin sets the price, then 45 seconds to call letters and solve. Solve it or lose it.", shot: "Five empty boards. Say how few letters you need. Fewer letters, more money.", five: "Pick four letters once, then five puzzles at ten seconds each.", bonus: "Pick your letters, then ten seconds to solve it. Guess as often as you like. $5,000, plus $500 for every second left.", wager: "One last bonus puzzle, ten seconds, and up to half your money on the line."
};
const SEGA = { dash: "toss", trio: "trio", early: "early", shot: "shot", speed: "speed", five: "bonus", bonus: "bonus", wager: "stakes" }, SEGL = { r: 1, w: 2, h: 4, p: 1, v: 3, f: 5, k: 4, u: 2, c: 3, x: 3 }, SEGI = { x: "cross", h: "stakes", k: "stakes", f: "lights" };
const LINES = ["Your move.", "Beat that.", "I blame the wheel.", "Loser buys the coffee.", "Best of three?", "Not my best. Be kind.", "Barely broke a sweat.", "Watch the replay. Trust me.", "Good luck. You'll need it.", "Too close to call. Go."];
/* Version 1 of the challenge, exactly as first shipped, so links from then still open the same puzzles */
function chal1(seed, l) {
  const r = rng("v1" + seed + l), ps = l === 1 ? MAIN.filter(p => p.d === 1) : l === 3 ? MAIN.filter(p => p.d > 1) : MAIN; let g, a, b;
  if (isDay(seed)) { const n = dayNo(seed), G = shuf(DASH, rng("g")), M = shuf(ps, rng("m" + l)); g = G[n % G.length]; a = M[2 * n % M.length]; b = M[(2 * n + 1) % M.length] } else { g = any(DASH, r); [a, b] = shuf(ps, r) }
  const dash = shuf(g.p, r).map(t => ({ t, c: g.c })), cats = shuf([...new Set(BONUS.map(b => b.c))], r).slice(0, 3), bon = cats.map(c => { const x = BONUS.filter(b => b.c === c), f = x.filter(b => l === 2 || (l === 1 ? b.d < 3 : b.d > 1)); return any(f.length ? f : x, r) });
  return [{ k: "dash", id: "dash", list: dash }, { k: "wheel", id: "r1", r: "r1", p: a, m: { plain: 1, key: "r1" } }, { k: "wheel", id: "r2", r: "r2", p: b, m: { plain: 1, key: "r2" } }, { k: "bonus", id: "bonus", list: bon }]
}
/* Fast Five and Double Bonus have bonus puzzles of their own, with the categories taking turns, so nothing they use
   turns up in another evening's bonus a day later */
const RES = (() => { const by = BCATS.map(c => BONI.filter(p => p.c === c && p.d > 1 && hash(p.t) % 5 === 0)), out = []; for (let i = 0; by.some(a => a[i]); i++) by.forEach(a => a[i] && out.push(a[i])); return out })(), INRES = new Set(RES);
/* Version 2: the same seed, level and program give the same puzzles, letter order and spins on every phone. Dailies walk
   through shuffled lists so nothing comes back for weeks. */
function chalSet(v, seed, l, prog) {
  if (v === 1) return chal1(seed, l);
  const r = rng("v2" + seed + l + prog), day = isDay(seed), sp = special(seed, prog), n = day ? dayNo(seed) : 0, w = day ? weekNo(seed) : 0, w2 = Math.floor(w / 2), walk = (list, i, tag) => shuf(list, rng(tag))[i % list.length], cycle = (list, at, k) => Array.from({ length: k }, (_, i) => list[(at + i) % list.length]);
  const plainM = MAINS.filter(p => !TWISTY.includes(p.c)), lvl = l === 1 ? p => p.d === 1 : l === 3 ? p => p.d > 1 : () => true, block = day ? cycle(shuf(plainM, rng("main")), 8 * n, 8) : shuf(plainM.filter(lvl), r).slice(0, 8); block.sort((a, b) => lvl(b) - lvl(a)); if (sp) block.unshift(...sp.main);
  const main = f => block.splice(Math.max(0, f ? block.findIndex(f) : 0), 1)[0], twist = shuf(MAINS.filter(p => TWISTY.includes(p.c) && (day || lvl(p))), day ? rng("twist") : r), boards = shuf(CROSS, day ? rng("cross") : r);
  const G = day ? [seed.slice(5) === "1220" ? HOLIDAY : walk(THEMES, n, "theme"), walk(THEMES, n + 17, "theme")] : shuf(THEMES, r).slice(0, 2), turn = day ? Math.floor(n / THEMES.length) % 2 * 10 : 0, order = g => { const d = deal(g.p, day ? rng("in" + g.c) : r); return [...d.slice(turn), ...d.slice(0, turn)].map(t => ({ t, c: g.c })) };
  const dash = sp ? [...deal(sp.dash.map(p => p.t), r).map(t => ({ t, c: sp.dash[0].c })), ...order(G[1])] : G.flatMap(order), three = at => { const out = []; for (let i = 0; out.length < 3; i++) { const p = RES[(at + i) % RES.length]; if (!out.some(x => x.c === p.c)) out.push(p) } return out };
  const bon = second => { if (day && second && !sp) return three(8 * w2 + 5); const cs = shuf(BCATS, day ? rng("bc" + (n >> 1)) : r), odd = !!(day && n % 2) !== !!second; return (odd ? cs.slice(3) : cs.slice(0, 3)).map(c => { const a = BONI.filter(p => p.c === c && !(day && INRES.has(p))); if (day) return walk(a, (n >> 1) + (second ? 14 : 0), "bo" + c); const f = a.filter(bonusFor(l)); return any(f.length ? f : a, r) }) };
  return PROG[prog].plan.map((id, s) => {
    const m = { plain: 1, key: "s" + s }, c = id[0], two = id.endsWith("2"), rr = two ? "r2" : "r1";
    if (id === "dash") return { k: "dash", id, list: dash, tag: "theme" + dash[0].c }; if (id.startsWith("speed")) return { k: "speed", id, p: main(), m }; if (id === "early") return { k: "early", id, list: [main(), main(), main()], top: 2000, l, seed: seed + ":early:" };
    if (id.startsWith("bonus") || id === "wager") return { k: id === "wager" ? id : "bonus", id, list: bon(two) };
    if (id === "trio") { const g = day ? walk(LINKS, n, "links") : any(LINKS, r), o = shuf(g.p, r).slice(0, 3); return { k: "trio", id, list: o.map(t => ({ t, c: g.c })), key: ":tri:", tag: "link" + g.p[0] } }
    if (id === "shot") return { k: "shot", id, list: cycle(shuf(day ? SHORT : SHORT.filter(lvl), day ? rng("short") : r), day ? 5 * w2 : 0, 5), seed: seed + ":shot:" };
    if (id === "five") return { k: "five", id, list: day ? cycle(RES, 8 * w2, 5) : shuf(BONI.filter(p => p.d > 1), r).slice(0, 5) };
    if (c === "x") return { k: "wheel", id, r: rr, p: boards[((day ? 3 * w2 : 0) + s) % boards.length], m }; if (c === "w") return { k: "wheel", id, r: rr, p: twist[((day ? 2 * w2 : 0) + two) % twist.length], m };
    if (c === "p") { const a = main(), b = main(x => x.c !== a.c); return { k: "wheel", id, r: rr, opts: [a, b], m } }
    const p = main(c === "u" ? x => letters(x.t).filter(c => !"RSTLNE".includes(c)).length > 8 : c === "f" ? x => x.t.length < 27 : null), x = { h: { stakes: 1 }, v: { vow: 1, lives: 3 }, f: { fade: 1 }, k: { hi: 1, more: 1 }, u: { off: "RSTLNE" }, c: { vowel: 1000 } }[c]; return { k: "wheel", id, r: rr, p, m: { ...m, ...x } }
  })
}
/* a tiny sample board, until they have solved one of their own */
const CROSS1 = `<div class="xm"><div aria-hidden="true">${[..."TOAST", "E", 0, 0, 0, 0, "A"].map(c => c ? `<i>${c}</i>` : "<u></u>").join("")}</div><p><b>Clue: Breakfast</b>Toast and tea, in any order.</p></div>`;
const segRule = (g, at) => { const t = SEGD[g.k === "wheel" ? SEGD[g.id[0]] && g.id[0] !== "r" ? g.id[0] : "wheel" : g.k]; return at && g.k === "dash" ? t.replace("Some nights open quick.", "One last thing, and it's quick.") : t };
const newChal = (seed, l, prog, vs = null, v = 2) => { const q = chalSet(v, seed, l, prog); if (v === 2) saw(keysOf(q)); return blank({ mode: "chal", v, seed, l, prog, vs, q, bet: null, skill: 1 }) };
const newSeed = (l, prog) => seedFor("r", s => keysOf(chalSet(2, s, l, prog)));
/* Start a challenge, or pick up exactly where it was left */
const play = (seed, l, prog, vs, v = 2) => { const S = saved(keyOf({ v, seed, l, prog })); if (S && vs) S.vs = vs; return run(S || newChal(seed, l, prog, vs, v)) };
/* What to say to somebody who left in the middle of a part */
function pickUp(S, s) {
  const p = S.part; if (p?.live || p?.run || p?.bid) return LEFT1; if (p?.gone || s.k === "wheel" && /85$/.test(p?.log)) return "Welcome back. The answer had already turned over, so that one counts as a miss.";
  if (s.k === "wheel" && p?.log) { let e; const st = soloRun(s.p || s.opts[S.pick], s.r, s.m, S.seed, p.log, x => e = x); if (st.pend) return "Welcome back. You'd already spun, so call your letter."; if (e?.ch === "0") return e.r.x === "B" ? `Welcome back. That last spin landed on Bankrupt${e.was ? ` and took ${money(e.was)}` : ""}.` : "Welcome back. That last spin landed on Lose a Turn."; if (e?.ch === "1" && !e.good) return "Welcome back. The Mystery wedge turned over to Bankrupt." }
  return OKAY1
}
async function runChal(S, g) {
  const t = S.v === 1 ? "Challenge" : nightName(S.seed, S.prog), vs = S.vs ? dec(S.vs)?.[0] : null;
  const split = () => { if (!vs || vs.sim.rows.length < S.seg.length) return ""; const a = S.tot[0], b = vs.sim.rows.slice(0, S.seg.length).reduce((n, r) => n + r.m, 0), d = a - b, sum = Math.max(1, a + b); return `<div class="split"><div class="tug"><i style="width:${Math.max(6, Math.min(94, a / sum * 100))}%"></i></div><p>${d ? d > 0 ? `You lead ${esc(vs.name)} by ${money(d)}` : `${esc(vs.name)} leads you by ${money(-d)}` : `Dead level with ${esc(vs.name)}`}</p></div>` };
  while (S.i < S.q.length) {
    const s = S.q[S.i], back = !!S.part || S.pick != null || S.bet != null, top = !S.i && !back; if (!top) keep(S); const lay = s.k === "wheel" ? layout(s.r, s.m) : s.k === "speed" ? layout("r4", { plain: 1 }) : null;
    nowIs(s.k, s.m || S.q.find(x => x.k === "wheel")?.m); const cake = S.prog === 16 && S.v > 1 && !S.i && !back; if (cake) later(() => party(60, 1), 900);
    const v = await intro(S, cake ? "Happy Birthday" : SEGN[s.id], isDay(S.seed) ? cap(whichDay(S.seed) || "today") + ": " + t : t, back ? pickUp(S, s) : cake ? `This one's for you, ${S.names[0]}. First, a dash: thirty seconds, $1,000 for each toss-up.` : segRule(s, S.i), { light: s.k === "wheel" ? s.id === "r2" ? 2 : SEGL[s.id[0]] : 1, lay, art: SEGA[s.k], extra: s.id[0] === "x" && !back && !ST.stubs.cross ? CROSS1 : "", go: back ? "Pick it up" : "Start", trial: back ? "" : trialOf(s.k) }); if (g !== gen) return; if (v === "try") { await trial(s.k, g); if (g !== gen) return } once("did" + s.k); if (top) keep(S); let p = s.p, pre = "";
    if (s.opts) { if (S.pick == null) { scene("spot"); sign("PICK ONE", "Two categories"); say("Which one do you want? You won't see the other.", "olive", "think"); S.pick = +await ask(`<div class="picks">${s.opts.map((x, i) => `<button class="btn" type="button" data-v="${i}">${esc(x.c)}</button>`).join("")}</div>`); if (g !== gen) return; keep(S) } p = s.opts[S.pick]; pre = String(S.pick + 1) }
    const o = s.k === "dash" ? await dash(S, s.list) : s.k === "trio" ? await triple(S, s.list, s.key) : s.k === "early" ? await early(S, s.list, s) : s.k === "shot" ? await shot(S, s.list, { ...s, them: vs && vs.seg[S.i] ? { name: vs.name, look: vs.look, log: vs.seg[S.i] } : null }) : s.k === "five" ? await five(S, s.list) : s.k === "speed" ? await speedSolo(S, p, s.m) : s.k === "bonus" ? await bonus(S, s.list) : s.k === "wager" ? await wager(S, s.list) : await soloRound(S, p, s.r, s.m); if (g !== gen) return;
    S.seg.push(pre + o.log); S.i++; S.part = S.pick = S.bet = null; keep(S); await tableau(S, { ...o.show, extra: (o.show.extra || "") + split() }, S.i < S.q.length ? "Next" : "See your result"); if (g !== gen) return
  }
  forget(S); endChal(S)
}

/* ---------- challenge codes: letters, digits and hyphens only ---------- */
const sum4 = s => (hash(s) % 1679616).toString(36).padStart(4, "0"), seal = f => { const b = f.join("-"); return b + "-" + sum4(b) }, unseal = x => { const f = x.split("-"), s = f.pop(); return sum4(f.join("-")) === s ? f : null };
/* Shuffles letters and digits so a link doesn't give away the letters somebody called */
const A62 = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz", veil = (s, seed, d) => { const r = rng("veil" + seed); return s.replace(/[0-9A-Za-z]/g, c => A62[(A62.indexOf(c) + d * Math.floor(r() * 62) + 62) % 62]) };
/* The last seven daily totals ride along, so a message that never got sent doesn't break the week */
const DAYS = kept("dayz"), week7 = s => { const n = dayNo(s); return Array.from({ length: 7 }, (_, i) => { const t = DAYS[stampOf(n - 6 + i)]?.m; return (t == null ? 0 : Math.max(1, Math.min(1295, Math.round(t / 50)))).toString(36).padStart(2, "0") }).join("") };
const enc = (S, msg = "z") => S.v === 1 ? seal(["mn1", S.seed, S.l, clean(S.names[0]) || "Player", ...S.seg, S.time.toString(36)]) : seal(["wp2", S.seed, S.l, S.prog, clean(S.names[0]) || "Player", SET.look, msg + (SET.slow ? "s" : "0"), isDay(S.seed) ? week7(S.seed) : "z", veil(S.seg.join("-"), S.seed, 1), S.time.toString(36)]);
/* The sixth field: a line to go with it, whether clocks ran slow, and in an answer, what the other player made and their name */
const reline = (p, msg) => { const f = p.code.split("-"); f.pop(); f[6] = msg + f[6].slice(1); return dec(seal(f))[0] };
/* The viewer passes a link's code on only if it is 128 characters or shorter. The week goes first, then the clothes. */
const LIM = 128, linkCode = (p, b) => {
  if (p.v === 1) return p.code; const f = p.code.split("-"); f.pop(); f[5] = SET.look; const m = f[6].slice(0, 2).padEnd(2, "0"); f[6] = m + (b ? Math.min(46655, Math.round(b.sim.total / 50)).toString(36).padStart(3, "0") + b.name : ""); let c = seal(f);
  for (const cut of [() => f[7] = "z", () => f[5] = f[5][0], () => f[6] = m]) { if (c.length <= LIM) break; cut(); c = seal(f) } return c
};
const LOOKS = c => CAST.ok(c) ? c : "a";
function dec1(x) {
  const f = unseal(x); if (!f) return null;
  if (f[0] === "mn1") return f.length !== 9 ? null : { v: 1, code: x, seed: f[1], l: +f[2], prog: 0, name: f[3], look: f[3] === "Carol" ? "b" : "a", msg: "z", week: "z", seg: f.slice(4, 8), time: parseInt(f[8], 36) };
  const n = PROG[+f[3]]?.plan.length; return !n || f.length !== 9 + n ? null : { v: 2, code: x, seed: f[1], l: +f[2], prog: +f[3], name: f[4], look: LOOKS(f[5]), msg: f[6][0], slow: f[6][1] === "s", re: f[6].length > 5 ? { name: f[6].slice(5), total: parseInt(f[6].slice(2, 5), 36) * 50 } : null, week: f[7], seg: veil(f.slice(8, 8 + n).join("-"), f[1], -1).split("-"), time: parseInt(f[8 + n], 36) }
}
/* Finds the plays in a pasted message. Two plays are joined by a double hyphen. */
function dec(s) { const m = String(s || "").match(/(?:mn1|wp2)-[A-Za-z0-9-]+/); if (!m) return null; let out = []; try { out = m[0].split("--").map(dec1).filter(Boolean); out.forEach(p => p.sim = sim(p)) } catch { return null } return out.length ? out : null }
const first = c => c ? dec(c)?.[0] || null : null, same = (a, b) => !!a && !!b && a.seed === b.seed && a.name === b.name && a.seg.join() === b.seg.join();
/* Remember daily totals for both players, for the week on the home screen */
function jotDay(p, mine) { if (p.v < 2 || !isDay(p.seed)) return; const n = dayNo(p.seed), row = d => { const x = DAYS[d] ||= {}; return mine ? x : x.o ||= {} }, f = mine ? "m" : p.name; if (p.week.length === 14) for (let i = 0; i < 7; i++) { const t = parseInt(p.week.slice(2 * i, 2 * i + 2), 36); if (t) row(stampOf(n - 6 + i))[f] ??= t * 50 } row(p.seed)[f] = p.sim.total; Object.keys(DAYS).sort().slice(0, -70).forEach(k => delete DAYS[k]); mem.set("dayz", DAYS) }

/* The other way round, when a play that was taken for mine turns out to be somebody else's */
function unjot(p) { if (p.v < 2 || !isDay(p.seed)) return; const n = dayNo(p.seed), move = (d, t) => { const x = DAYS[d]; if (t && x?.m === t) { delete x.m; (x.o ||= {})[p.name] ??= t } }; if (p.week.length === 14) for (let i = 0; i < 7; i++) move(stampOf(n - 6 + i), parseInt(p.week.slice(2 * i, 2 * i + 2), 36) * 50); move(p.seed, p.sim.total); mem.set("dayz", DAYS) }

/* ---------- replaying a play from its moves; the score is worked out here, not taken from the code ---------- */
function simWheel(z, r, m, seed, log, add) {
  const max = m.lives || 4; let wasted = 0, bust = 0, st = soloRun(z, r, m, seed, ""); add({ z, used: st.used, bank: 0, lives: max, m: "The round begins" });
  st = soloRun(z, r, m, seed, log, (e, s) => {
    const b = { z, used: s.used, bank: s.bank, lives: Math.max(0, s.lives) }, go = (m, mood = "calm", x) => add({ ...b, m, mood, ...x }), peg = e.r ? { peg: e.r.peg } : {};
    if (e.ch === "0") { if (e.r.x === "B") { bust = Math.max(bust, e.was); go(`Spins: Bankrupt${e.was ? `. There goes ${money(e.was)}` : ""}`, "oops", { ...peg, lost: 1 }) } else go("Spins: Lose a Turn", "oops", peg) }
    else if (e.ch === "7") go(`Spins ${money(e.r.v)}, then runs out of time`, "oops", peg); else if (e.ch === "6") go("Runs out of time", "oops"); else if (e.ch === "8") go("Tries to solve, but that's not it", "oops"); else if (e.ch === "5") go("Said it aloud and missed, so the round is over", "oops"); else if (e.ch === "2") go("Rides the Express", "wow");
    else if (e.ch === "1") { if (!e.good) bust = Math.max(bust, e.was); go(e.good ? "Turns the Mystery wedge over: $10,000!" : "Turns the Mystery wedge over: Bankrupt", e.good ? "happy" : "oops") } else if (e.ch === "9") return;
    else if (e.v === 0) go(`Buys ${e.L}: ${e.n || "none"}`, e.n ? "calm" : "oops"); else { if (!e.n) wasted++; go(`${e.r ? `Spins ${e.r.x === "MYS" ? "Mystery" : e.r.x === "EXP" ? "Express" : money(e.r.v)}, calls ` : "Calls "}${e.L}: ${e.n ? e.n + (e.n > 1 ? " of them, " : ", ") + money(e.n * e.v) : "not there"}`, e.n ? e.n * e.v >= 1500 ? "happy" : "calm" : "oops", peg) }
  });
  const L = letters(z.t), seen = L.filter(c => st.used.includes(c)).length / L.length; return { won: st.won, seen, then: st.then, lives: st.lives, bust, wasted, max, bank: st.bank }
}
function sim(p) {
  const q = p.cu ? [{ k: "wheel", id: "yours", r: "r2", p: p.cu, m: { plain: 1, key: "w" } }] : chalSet(p.v, p.seed, p.l, p.prog), fr = [], rows = []; let tot = 0;
  q.forEach((g, s) => {
    let log = p.seg[s]; const was = tot, x = {}; let v = "", ok = false, m = 0; const add = f => fr.push({ s, tot, ...f });
    if (g.k === "dash" || g.k === "trio") {
      let n = 0, done = 0; for (let i = 0; i < log.length / 2 && g.list[i]; i++) {
        const z = g.list[i], c = parseInt(log[2 * i], 36), r = log[2 * i + 1], L = [...z.t].flatMap((ch, j) => isL(ch) ? [j] : []), vis = shuf(L, rng(p.seed + (g.key || ":rev:") + i)).slice(0, c), val = g.k === "trio" ? dropVal(c, L.length) : 1000, buzz = r === "1" || r === "0"; done++;
        add({ z, vis, m: buzz ? `Buzzes in with ${share(c / L.length)} up` : r === "2" ? "The clock runs out here" : "Nobody buzzes", mood: buzz ? "wow" : "think" }); if (r === "1") { n++; tot += val; x.quick = Math.min(x.quick ?? 1, c / L.length) } add({ z, all: 1, m: r === "1" ? `${z.t}. Right, ${money(val)}` : r === "0" ? `Misses it. It was ${z.t}` : `It was ${z.t}`, mood: r === "1" ? "happy" : "oops" })
      } if (g.k === "trio" && n === 3) { tot += 4000; add({ z: g.list[2], all: 1, m: "All three: $4,000 more", mood: "happy" }) } v = `${n} right`; ok = n > 0
    } else if (g.k === "wheel") {
      let z = g.p; if (g.opts) { z = g.opts[+log[0] - 1]; x.other = g.opts[2 - +log[0]].c; log = log.slice(1); add({ z: { t: "PICK ONE", c: "Two categories" }, all: 1, m: `Picks ${z.c} over ${x.other}`, mood: "think" }) }
      const o = simWheel(z, g.r, g.m, p.seed, log, add); Object.assign(x, o); tot += o.won; ok = !!o.won; add(ok ? { z, all: 1, bank: 0, lives: o.lives, m: `Solves with ${pct(o.seen)} showing: ${money(o.won)}`, mood: "happy" } : { z, all: 1, bank: 0, lives: 0, m: `Out of turns. It was ${full(z)}`, mood: "oops" }); v = ok ? `${g.opts ? z.c + ", " : ""}with ${share1(o.seen)}` : g.opts ? z.c : "Not solved"
    } else if (g.k === "speed") {
      const z = g.p, sp = rng(p.seed + ":spin:" + g.m.key), lay = layout("r4", { plain: 1 }); let y, peg; do { peg = Math.floor(sp() * 72); y = lay[Math.floor(peg / 3)] } while (typeof y !== "number"); const val = y + 1000, end = log.slice(-3), left = parseInt(end.slice(1), 36) / 10; let used = "", bank = 0; const go = (m, mood = "calm", o) => add({ z, used, bank, m, mood, ...o }); go(`${money(val)} a consonant. The clock starts.`, "wow", { peg });
      for (const ch of log.slice(0, -3)) { if (ch === "8") { go("Tries to solve, but that's not it", "oops"); continue } const n = used.includes(ch) ? 0 : count(z.t, ch); used += ch; if (!VOW.includes(ch)) bank += n * val; go(`Calls ${ch}: ${n ? n + (VOW.includes(ch) ? "" : ", " + money(n * val)) : "not there"}`, n ? "calm" : "oops") }
      ok = end[0] === "9"; m = ok ? Math.max(1000, bank) + 100 * Math.floor(left) : 0; tot += m; x.left = left; add({ z, all: 1, bank: 0, m: ok ? `Solves with ${left.toFixed(1)} seconds left: ${money(m)}` : `Time runs out. It was ${full(z)}`, mood: ok ? "happy" : "oops" }); v = ok ? `${Math.floor(left)} sec left` : "Not solved"
    } else if (g.k === "early") {
      let n = 0; g.list.forEach((z, i) => { const e = parseInt(log[3 * i], 36), w = parseInt(log[3 * i + 1], 36), good = log[3 * i + 2] === "1", L = [...z.t].flatMap((c, j) => isL(c) ? [j] : []), o = shuf(L, rng(g.seed + i)), th = Math.max(1, Math.round(L.length * opening(g.l))), val = early1(g.top, e, w); add({ z, vis: o.slice(0, th), m: "Starts with a few letters" }); if (e) add({ z, vis: o.slice(0, th + e), m: `Asks for ${plural(e, "more letter")}`, mood: "think" }); if (good) { n++; tot += val } add({ z, all: 1, m: good ? `Solves it for ${money(val)}${w ? " after " + plural(w, "miss", "misses") : ""}` : `Gives it up. It was ${full(z)}`, mood: good ? "happy" : "oops" }) }); v = `${n} of ${g.list.length}`; ok = n > 0
    } else if (g.k === "shot") {
      let n = 0; const bids = []; g.list.forEach((z, i) => { const b = +log[4 * i], rt = log[4 * i + 1], good = rt !== "0", left = parseInt(log.slice(4 * i + 2, 4 * i + 4), 36) / 10, L = [...z.t].flatMap((c, j) => isL(c) ? [j] : []), o = shuf(L, rng(g.seed + i)); bids.push(b); add({ z, m: `Bids ${NUM[b]} letters for ${money(bidVal(b))}`, mood: "wow" }); add({ z, vis: o.slice(0, b), m: "That's all the help there is", mood: "think" }); if (good) { n++; tot += bidVal(b, rt); if (rt === "1") (x.shots ||= []).push(b) } add({ z, all: 1, m: good ? `${rt === "2" ? "Gets it on the second try" : "Calls it"} with ${left.toFixed(0)} seconds left: ${money(bidVal(b, rt))}` : `Misses. It was ${full(z)}`, mood: good ? "happy" : "oops" }) }); v = `Bids ${bids.join(", ")}`; ok = n > 0
    } else if (g.k === "five") {
      const c = log.slice(0, 4), L = log.slice(4); let n = 0; g.list.forEach((z, i) => { const good = L[3 * i] === "1", left = parseInt(L.slice(3 * i + 1, 3 * i + 3), 36) / 10, val = good ? 2000 + 200 * Math.floor(left) : 0; add({ z, used: "RSTLNE" + c, m: i ? `Puzzle ${i + 1}` : `Goes with ${[...c].join(", ")}`, mood: "think" }); if (good) n++; tot += val; add({ z, all: 1, m: good ? `${z.t}, ${left.toFixed(1)} seconds left: ${money(val)}` : `Time. It was ${z.t}`, mood: good ? "happy" : "oops" }) }); v = `${n} of 5 with ${[...c].join(", ")}`; ok = n > 0
    } else {
      let bet = 0; if (g.k === "wager") { bet = betOn(tot, +log[0]); log = log.slice(1); add({ z: { t: "PLACE YOUR BET", c: "One bonus puzzle" }, all: 1, m: bet ? `Bets ${money(bet)} on the bonus` : "Keeps it all safe", mood: bet ? "wow" : "calm" }) }
      const z = g.list[+log[0]], c = log.slice(1, 5).toUpperCase(), left = parseInt(log.slice(6), 36) / 10; ok = log[5] === "1"; m = ok ? 5000 + 500 * Math.floor(left) + bet : -bet; x.left = left; x.bet = bet; add({ z, used: "RSTLNE", m: `Picks ${z.c}`, mood: "think" }); add({ z, used: "RSTLNE" + c, m: `Calls ${[...c].join(", ")}` }); tot += m; add({ z, all: 1, m: ok ? `Solves with ${left.toFixed(1)} seconds left: ${money(m)}` : `Time runs out${bet ? `, and the ${money(bet)} goes with it` : ""}. It was ${z.t}`, mood: ok ? "happy" : "oops" }); v = (bet ? `Bet ${money(bet)}, ` : "") + (ok ? `${left.toFixed(1)} sec left` : bet ? "missed" : "Missed")
    }
    rows.push({ id: g.id, k: g.k, r: g.r, wm: g.m, n: SEGN[g.id], v, ok, m: tot - was, ...x })
  });
  return { rows, total: tot, fr }
}
/* ---------- telling the story of a match ---------- */
const wedgeName = r => r.x === "B" ? "a Bankrupt" : r.x === "L" ? "a Lose a Turn" : r.x === "MYS" ? "a Mystery wedge" : r.x === "EXP" ? "the Express" : `the ${money(r.v)} wedge`;
function story(a, b) {
  const A = a.sim.rows, Z = b.sim.rows, n = A.length, d = A.map((r, i) => r.m - Z[i].m), sum = d.reduce((x, y) => x + y, 0), out = [], who = x => x > 0 ? a.name : b.name; if (!sum) out.push("Dead even, right down to the dollar.");
  else {
    const w = who(sum), l = who(-sum), lead = d.slice(0, -1).reduce((x, y) => x + y, 0), lw = d.filter(x => Math.sign(x) === -Math.sign(sum)).length, ww = d.filter(x => Math.sign(x) === Math.sign(sum)).length;
    if (lead && Math.sign(lead) !== Math.sign(sum)) out.push(`${l} led all the way to the ${A[n - 1].n.toLowerCase()}. Then ${w} ${(sum > 0 ? A : Z)[n - 1].ok ? "nailed it" : "slipped past"}.`); if (lw > ww) out.push(`${l} won ${NUM[lw]} of ${NUM[n]} parts and still lost by ${money(Math.abs(sum))}.`);
    d.map((x, i) => [Math.abs(x), i]).filter(x => x[0]).sort((x, y) => y[0] - x[0]).slice(0, 2).forEach(([x, i]) => { const g = d[i] > 0 ? A[i] : Z[i], h = d[i] > 0 ? Z[i] : A[i]; out.push(`${A[i].n}: ${who(d[i])} by ${money(x)}${h.bust >= 1000 ? `, after ${who(-d[i])} lost ${money(h.bust)} to a Bankrupt` : g.k === "wheel" && g.ok && g.seen <= .55 ? `, solving with ${share(g.seen)} up` : ""}.`) })
  }
  for (const [p, rows] of [[a, A], [b, Z]]) { const r = rows.find(r => r.k === "wheel" && r.ok && r.then && (r.then.x === "B" || r.then.v >= 2500 || r.then.x === "MYS")); if (r) out.push(`${p.name} solved ${r.n.toLowerCase()} one spin before ${wedgeName(r.then)}.`) }
  const pk = A.findIndex((r, i) => r.other && r.other !== Z[i].other); if (pk >= 0) out.push(`In ${A[pk].n.toLowerCase()} they picked different boards.`); return out
}
/* What to brag or moan about, without giving away an answer */
function highlights(p) {
  const R = p.sim.rows, out = [], bust = Math.max(0, ...R.map(r => r.bust || 0)), cold = R.filter(r => r.k === "wheel" && r.ok).sort((a, b) => a.seen - b.seen)[0], bon = R.find(r => (r.k === "bonus" || r.k === "wager") && r.ok), q = Math.min(...R.map(r => r.quick ?? 1)), da = R.find(r => r.k === "dash");
  if (da) out.push(`Dash: ${da.v}.`); if (bust >= 1000) out.push(`Lost ${money(bust)} to a Bankrupt.`); if (cold) out.push(`Solved ${cold.n.toLowerCase()} with ${share(cold.seen)} up.`); else if (q < .5) out.push(`Fastest buzz: ${share(q)} up.`); const sh = R.find(r => r.k === "shot" || r.k === "five" || r.k === "speed" || r.k === "early" || r.k === "trio"); if (sh) { const f = sh.shots ? Math.min(...sh.shots) : 0, k = sh.shots?.filter(x => x === f).length; out.push(f ? `Called ${NUM[k]} ${k === 1 ? "board" : "boards"} on ${NUM[f]} letters.` : `${sh.n}: ${sh.k === "shot" ? money(sh.m) : sh.v}.`) } out.push(bon ? `Bonus solved with ${bon.left.toFixed(1)} seconds left${bon.bet ? `, and ${money(bon.bet)} riding on it` : ""}.` : R.some(r => r.k === "bonus" || r.k === "wager") ? "Missed the bonus." : ""); return out.filter(Boolean)
}

/* ---------- a puzzle written by one player for the other ---------- */
const PACK = "abcdefghijklmnopqrstuvwxyz0 1'2&3-4,5?", pack = s => [...s.toLowerCase()].map(c => c >= "a" && c <= "z" ? c : c >= "0" && c <= "9" ? "6" + PACK[c] : PACK[PACK.indexOf(c, 26) - 1]).join(""), unpack = s => s.replace(/6([a-j])|[^a-z]/g, (c, d) => d ? PACK.indexOf(d) : PACK[PACK.indexOf(c, 26) + 1]);
const tidy = s => flat(s).toUpperCase().replace(/\.{2,}|[^A-Z0-9 '&,.-]+/g, " ").replace(/[^A-Z '&,-]/g, "").replace(/\s+/g, " ").trim(), title1 = s => s.toLowerCase().replace(/(^|[ -])([a-z])/g, (x, a, b) => a + b.toUpperCase());
/* Says what's wrong with a home-made puzzle, or nothing if it's fine */
const flaw = t => { const n = letters(t).length, long = t.split(" ").find(w => w.length > 12); return !n ? "Type a puzzle to see it on the board." : long ? `${long} is too long. Twelve letters a word is the limit.` : n < 6 ? "A bit longer, please. Six letters or more." : wrap(t).length > 4 || t.length > 48 ? "That won't fit on four lines. Trim it a little." : "" };
/* An answer goes back with the puzzle inside it if there's room, and otherwise as a short one (wr2) that the writer's phone matches to the puzzle it kept */
const encMine = (seed, t, c) => seal(["wq1", seed, clean(me()) || "Player", SET.look, veil(pack(c), seed + "c", 1), veil(pack(t), seed + "t", 1)]), encReply = (S, code) => code + "--" + seal(["wr1", clean(S.names[0]) || "Player", SET.look, veil(S.seg[0], S.seed + "r", 1), S.time.toString(36)]);
const shortReply = full => { if (full.length <= LIM) return full; const [a, b] = full.split("--"), r = unseal(b), mk = look => seal(["wr2", a.split("-")[1], r[1], look, r[3], r[4]]), c = mk(r[2]); return c.length <= LIM ? c : mk(r[2][0]) };
function decMine(s) {
  const w2 = String(s || "").match(/wr2-[A-Za-z0-9-]+/), r2 = w2 && unseal(w2[0]); if (r2) { const own = PLAYS["wq-" + r2[1]]?.own; if (!own || r2.length !== 6) return null; s = own.split("--")[0] + "--" + seal(["wr1", ...r2.slice(2)]) }
  const m = String(s || "").match(/wq1-[A-Za-z0-9-]+/); if (!m) return null;
  try { const [a, b] = m[0].split("--"), f = unseal(a); if (!f || f.length !== 6) return null; const q = { code: a, seed: f[1], name: f[2], look: LOOKS(f[3]), c: title1(unpack(veil(f[4], f[1] + "c", -1))), t: unpack(veil(f[5], f[1] + "t", -1)).toUpperCase() }; if (flaw(q.t)) return null; const g = b && unseal(b); if (g && g[0] === "wr1") { q.re = { v: 2, cu: { t: q.t, c: q.c }, seed: f[1], name: g[1], look: LOOKS(g[2]), seg: [veil(g[3], f[1] + "r", -1)], time: parseInt(g[4], 36) }; q.re.sim = sim(q.re) } return q } catch { return null }
}
const newMine = q => blank({ mode: "chal", v: 2, cu: { t: q.t, c: q.c }, from: q.name, code: q.code, seed: q.seed, l: 2, prog: 0, skill: 1 });
async function runMine(S, g) {
  const m = { plain: 1, key: "w" }; if (S.part) keep(S); await intro(S, `From ${S.from}`, "Written for you", S.part ? pickUp(S, { k: "wheel", p: S.cu, r: "r2", m }) : `${S.from} wrote this one. Four turns to solve it.`, { light: 2, lay: layout("r2", { plain: 1 }), go: S.part ? "Pick it up" : "Start" }); if (g !== gen) return; keep(S);
  const o = await soloRound(S, S.cu, "r2", m); if (g !== gen) return; S.seg = [o.log]; const c = encReply(S, S.code); forget(S); played(); mem.set("did-" + S.seed, c); noteMine(c); await tableau(S, o.show, "See your result"); if (g !== gen) return; openMine(c, true)
}

/* ---------- the Road to the Big Night ---------- */
/* Fifteen stops, each with a twist. The first goal of a stop is to finish it; stars add up over several visits. */
const one = (d, t) => { const f = MAINS.filter(p => wants(d)(p) && !TWISTY.includes(p.c) && (!t || t(p))); return fresh(f, 1)[0] }, three = (o, a, b) => [o.win, o.win && a, o.win && b];
const TIMED = [5, 6, 8, 9, 10, 11]; // from the sixth stop on, a turn at the wheel has a clock, if Settings has one
const ROAD = [
  { n: "The Lantern", t: "Warm-up", c: "#38b6a4", d: "One puzzle, four turns, nobody to beat, and no clock until you solve.", g: ["Solve it", "Bank $2,000 or more", "Solve with 70% or less showing"], w: "r1", go: async S => { const o = await soloRound(S, one(1), "r1", { plain: 1, easy: 1, gauge: 1 }); return [o, three(o, o.cash >= 2000, o.seen <= .7)] } },
  { n: "The Sparrow", t: "Quick thumbs", c: "#3d84d6", d: "Thirty seconds. Letters turn over by themselves: hit the red button when you know it, then answer. The clock waits while you do.", g: ["Solve two", "Solve four", "Solve six"], a: "toss", go: async S => { const o = await dash(S, theme()); return [o, [o.won > 1, o.won > 3, o.won > 5]] } },
  { n: "The Marigold", t: "Crossed words", c: "#f3863d", d: "A crossword board. Every word goes with the clue.", g: ["Solve it", "Bank $3,000 or more", "Lose no more than one turn"], w: "r2", l: 3, go: async S => { const o = await soloRound(S, fresh(CROSS, 1)[0], "r2", { plain: 1, easy: 1 }); return [o, three(o, o.cash >= 3000, o.lives >= 3)] } },
  { n: "The Thimble", t: "Thin ice", c: "#8d4bb0", d: "Only two turns. A vowel can't go Bankrupt, but it still has to be there.", g: ["Solve it", "Bank $2,000 or more", "Don't lose a turn"], w: "r2", l: 2, go: async S => { const o = await soloRound(S, one(2), "r2", { plain: 1, lives: 2, easy: 1 }); return [o, three(o, o.cash >= 2000, o.lives === 2)] } },
  { n: "The Meadowlark", t: "Name it early", c: "#5fae5a", d: "Three puzzles that lose value with every letter you ask for. A wrong answer costs two letters.", g: ["Make $900", "Make $1,600", "Make $2,200"], a: "early", go: async S => { const o = await early(S, fresh(pool(2), 3), { l: 2 }); return [o, [900, 1600, 2200].map(x => o.cash >= x)] } },
  { n: "The Skylight", t: "All vowels", c: "#f7c84b", d: "Every vowel is up already and none are for sale. Three turns.", g: ["Solve it", "Bank $3,000 or more", "Don't miss a letter"], w: "r2", h: { vow: 1 }, l: 3, go: async S => { const o = await soloRound(S, one(3), "r2", { plain: 1, vow: 1, lives: 3 }); return [o, three(o, o.cash >= 3000, !o.wasted)] } },
  { n: "The Penny Arcade", t: "Costly vowels", c: "#e4405a", d: "Vowels are $1,000 tonight. Do you really need that E?", g: ["Solve it", "Bank $4,000 or more", "Buy one vowel or none"], w: "r2", h: { vowel: 1000 }, l: 4, go: async S => { const o = await soloRound(S, one(2), "r2", { plain: 1, vowel: 1000 }); return [o, three(o, o.cash >= 4000, o.vowels < 2)] } },
  { n: "The Weathervane", t: "Call your shot", c: "#38b6a4", d: "Five empty boards. Say how few letters you need, and be right.", g: ["Make $2,000", "Make $5,000", "Make $9,000"], a: "shot", go: async S => { const o = await shot(S, fresh(SHORT, 5)); return [o, [2000, 5000, 9000].map(x => o.cash >= x)] } },
  { n: "The Copper Kettle", t: "The usual suspects", c: "#ef79a4", d: "R, S, T, L, N and E are off the menu. Work with what's left.", g: ["Solve it", "Bank $3,000 or more", "Solve with half or less showing"], w: "r2", l: 2, go: async S => { const o = await soloRound(S, one(2, p => letters(p.t).filter(c => !"RSTLNE".includes(c)).length > 8), "r2", { plain: 1, off: "RSTLNE", gauge: 1 }); return [o, three(o, o.cash >= 3000, o.seen <= .5)] } },
  { n: "The Riverboat", t: "High rollers", c: "#3d84d6", d: "Every wedge pays double, and two more Bankrupts came aboard.", g: ["Solve it", "Bank $6,000 or more", "Bank $12,000 or more"], w: "r2", m: { plain: 1, hi: 1, more: 1 }, l: 4, go: async S => { const o = await soloRound(S, one(2), "r2", { plain: 1, hi: 1, more: 1 }); return [o, three(o, o.cash >= 6000, o.cash >= 12000)] } },
  { n: "The Foghorn", t: "Fading letters", c: "#8d4bb0", d: "Letters fade a few seconds after they turn. Hold them in your head.", g: ["Solve it", "Bank $4,000 or more", "Lose no more than one turn"], w: "r2", l: 5, go: async S => { const o = await soloRound(S, one(2, p => p.t.length < 26), "r2", { plain: 1, fade: 1 }); return [o, three(o, o.cash >= 4000, o.lives >= 3)] } },
  { n: "The Carousel", t: "Mystery and Express", c: "#f3863d", d: "All the tempting wedges at once. Flip? Ride? Your call.", g: ["Solve it", "Bank $6,000 or more", "Win on a flip or a ride"], w: "r1", m: { plain: 1, stakes: 1 }, l: 3, go: async S => { const o = await soloRound(S, one(2), "r1", { plain: 1, stakes: 1 }); return [o, three(o, o.cash >= 6000, o.paid)] } },
  { n: "The Clock Tower", t: "One price, one clock", c: "#5fae5a", d: "One spin sets the price. Then 45 seconds to call and solve.", g: ["Solve it", "Have 12 seconds left", "Have 22 seconds left"], w: "r4", l: 4, go: async S => { const o = await speedSolo(S, one(2), {}); return [o, three(o, o.left >= 12, o.left >= 22)] } },
  { n: "The Observatory", t: "Two bonus puzzles", c: "#8d4bb0", d: "Two bonus rounds back to back. Ten seconds each.", g: ["Solve one", "Solve both", "Solve one with 6 seconds left"], a: "bonus", l: 5, go: async S => { const g = gen, a = await bonus(S, trioOf(2)); if (g !== gen) return [a, []]; await tableau(S, a.show, "Second puzzle"); if (g !== gen) return [a, []]; const b = await bonus(S, trioOf(2)); return [b, [a.win || b.win, a.win && b.win, a.win && a.left >= 6 || b.win && b.left >= 6]] } },
  { n: "The Big Night", t: "Showtime", c: "#c81f45", d: "Priya and Marlene, at their sharpest. A dash, two rounds and a final spin.", g: ["Play to the end", "Finish on top", "Win by $5,000 or more"], a: "toss" }
];
/* The last stop is a real game night, so it's played and saved like one */
const newBig = () => { const [a, b] = fresh(pool(2), 2), t = trip1(); return blank({ mode: "full", kind: "big", solo: false, seed: rnd("o"), plan: ["dash", "r3", "r4"], skill: 2, names: [me(), "Priya", "Marlene"], who: ["me", "priya", "marlene"], dash: theme(), puz: { r3: t.p, r4: a, r5: b }, prizeV: 6500, trip: tripOf(t), order2: 1 }) };
const STARS = ROAD.length * 3, starsAt = i => [1, 2, 4].filter(b => (ST.road[i] || 0) & b).length, starSum = () => ROAD.reduce((n, _, i) => n + starsAt(i), 0), isOpen = i => i < 2 || starsAt(i - 1) > 0 || starsAt(i - 2) > 0, nextStop = () => { const at = n => ROAD.findIndex((_, i) => starsAt(i) < n), a = at(1), b = at(3); return a >= 0 ? a : b >= 0 ? b : ROAD.length - 1 };
/* The next stop with nothing yet; once every stop has a star, how many are still out there */
const roadLine = () => { const n = starSum(), k = STARS - n; return !k ? `All ${STARS} stars. Take a bow.` : `${n} of ${STARS} stars. ` + (ROAD.every((_, i) => starsAt(i)) ? `${cap(NUM[k] || String(k))} still to find.` : `Next stop: ${ROAD[nextStop()].n}`) };
/* note: what this visit came to, under the goal about how much was showing */
const goals = (i, cls = "", now = ST.road[i] || 0, add = 0, note = "") => `<ul class="goals ${cls}">${ROAD[i].g.map((x, k) => `<li class="${now & 1 << k ? "on" : ""}">${x}${add & 1 << k ? " <b>New</b>" : ""}${note && /showing/.test(x) ? `<small>${note}</small>` : ""}</li>`).join("")}</ul>`;
const STAR = "M12 2l3 6.600 7.200.8-5.400 4.900 1.500 7.100L12 17.800l-6.300 3.600 1.500-7.100L1.800 9.400 9 8.600z", starRow = (n, k = 3) => `<span class="stars" role="img" aria-label="${n} of ${k} stars">${Array.from({ length: k }, (_, i) => `<svg viewBox="0 0 24 24" class="${i < n ? "on" : ""}"><path d="${STAR}"/></svg>`).join("")}</span>`;
async function playStop(i) {
  if (i === ROAD.length - 1) return run(saved("big") || newBig()); const r = ROAD[i], S = blank({ mode: "road", seed: rnd("o"), skill: 1 }), g = begin(); STOP = i; EXIT = road; nowIs(r.a || (r.w === "r4" ? "speed" : "wheel"), r.h);
  await intro(S, r.t, r.n, r.d + (SET.call && TIMED.includes(i) && once("timed") ? ` From here on your turns are timed: ${SET.call + 5} seconds to choose, ${SET.call} to call a letter.` : ""), { light: r.l || 1, lay: r.w ? layout(r.w, r.m || { plain: 1 }) : null, art: r.a, extra: goals(i) }); if (g !== gen) return; STAKE = "Leave now and this stop starts over. Your stars are safe.";
  const [o, got] = await r.go(S); if (g !== gen || !got.length) return; STAKE = null; await tableau(S, o.show, "See your stars"); if (g !== gen) return; endStop(i, got, S, o.win && o.seen ? `You had ${pct(o.seen)} showing.` : "")
}
/* Stars held from an earlier visit stay lit; only this visit's are new */
function endStop(i, got, S, note) {
  const r = ROAD[i], was = ST.road[i] || 0, add = got.reduce((b, x, k) => b | (x ? 1 << k : 0), 0) & ~was, now = ST.road[i] = was | add, n = starsAt(i), last = i === ROAD.length - 1, k = STARS - starSum(); saveST(); played(); if (starSum() >= 6) stub("six"); if (starSum() >= 12) stub("dozen"); if (ROAD.every((_, k) => starsAt(k))) stub("road"); if (!k) stub("allstar");
  const some = k => `${NUM[k] || k} star${k > 1 ? "s" : ""}`, o = last && ranks(S);
  page(r.n, `<div class="card final">${last ? podium(S, o, 1) : ""}<p class="win">${add ? ["", "One star!", "Two stars!", "All three stars!"][n] : n === 3 ? "You keep all three stars" : n ? `You keep your ${some(n)}` : "The stars will wait"}</p><div class="bigstars">${starRow(n)}</div>${goals(i, "big", now, add, note)}${last ? `<p>${o[0] ? `${esc(S.names[o[0]])} took the night` : "You won the Big Night"}. ${k ? `That's the end of the Road, and ${some(k)} ${k > 1 ? "are" : "is"} still out there.` : "That's the end of the Road, and you have every star on it. Take a bow."}</p>` : n ? "" : "<p>Come back as often as you like. The puzzles are new every time.</p>"}</div>${notes(S)}<div class="row">${last ? k ? '<button class="btn pri" id="nx" type="button">Find the missing stars</button>' : "" : isOpen(i + 1) ? '<button class="btn pri" id="nx" type="button">Next stop</button>' : ""}<button class="btn ${n ? "" : "pri"}" id="ag" type="button">Try again</button><button class="btn" id="rd" type="button">The Road</button></div>`);
  $$(".bigstars .on").forEach((e, k) => { e.style.animationDelay = k * .25 + "s"; if (add) later(() => snd.star(k), k * 250) }); if (add && n === 3 || last && !o[0]) party(60, 1); later(gift, 1500); if ($("#nx")) $("#nx").onclick = last ? road : () => playStop(i + 1); $("#ag").onclick = () => playStop(i); $("#rd").onclick = road
}

/* ---------- ticket stubs, monthly stamps, and the run of days ---------- */
const STUBS = [
  ["first", "Curtain up", "Solve a puzzle at the wheel"], ["top", "Top of the wheel", "Land the top wedge and find your letter"], ["five", "Five alive", "One letter that turns five tiles or more"], ["half", "Half in the dark", "Solve with half the letters or fewer"], ["quick", "Quick thumb", "Win a toss-up with 40% or less showing"], ["clean", "Clean sheet", "Solve a round without one miss"],
  ["dash", "Full dash", "Four or more in one dash"], ["sweep", "Broom", "Sweep three linked toss-ups"], ["cross", "Down and across", "Solve a crossword board"], ["flip", "The other side", "Find $10,000 behind a Mystery wedge"], ["ride", "All aboard", "Ride the Express to a solve"], ["back", "Shook it off", "Lose $3,000 to a Bankrupt and still solve"], ["side", "Called it", "Solve from the sidelines on a rival's turn"],
  ["speed", "Beat the bell", "Win a speed round on your own"], ["shot", "Pointed at the fence", "Call your shot on three letters or fewer"], ["bonus", "Envelope, please", "Solve a bonus puzzle"], ["cool", "Ice water", "Solve a bonus with five seconds left"], ["fiver", "High five", "Solve all five in a Fast Five"], ["million", "A million maybes", "Pick up the Million wedge"], ["night", "Top billing", "Win a game night"], ["sharp", "Tough room", "Win against sharp or matched rivals"],
  ["chat", "Life of the party", "Answer the host out loud"], ["ten", "Ten lights", "Reach ten in Keep the Lights On"], ["twenty", "Bright lights", "Reach twenty in Keep the Lights On"], ["rung", "Halfway up", "Reach rung six on the Buzzer Ladder"], ["ladder", "Top of the ladder", "Beat all twelve rungs"], ["week", "Seven in a row", "Play seven days running"], ["beat", "Bragging rights", "Beat someone who sent you a challenge"], ["send", "Your move", "Send a result"], ["wrote", "Poet laureate", "Write a puzzle for someone"],
  ["dozen", "A dozen stars", "Collect 12 stars on the Road"], ["road", "End of the Road", "Earn a star at every stop"], ["allstar", "Every last star", "Collect every star on the Road"], ["card", "Full card", "Fill a month's stamp card"], ["star", "Name in lights", "Create your player"], ["steps", "Ready for the big wheel", "Finish your first steps"], ["three", "A regular", "Play on three different days"], ["tenth", "Ten down", "Solve ten puzzles at the wheel"], ["six", "Stargazer", "Collect 6 stars on the Road"]
];
const DONE1 = { Solve: "solved", Land: "landed", Win: "won", Sweep: "swept", Find: "found", Ride: "rode", Lose: "lost", Call: "called", Pick: "picked", Answer: "answered", Reach: "reached", Beat: "beat", Play: "played", Send: "sent", Write: "wrote", Collect: "collected", Earn: "earned", Fill: "filled", Finish: "finished", Create: "created" };
/* "Solve a bonus puzzle" becomes "You solved a bonus puzzle", so a prize reads like a prize and not like an order */
const past = d => d.replace(/^[A-Z][a-z]+/, w => DONE1[w] ? "You " + DONE1[w] : w).replace(/ and (still )?(find|solve)/, (x, a, b) => " and " + (a || "") + DONE1[cap(b)]).replace("that turns", "that turned");
/* Any finished game counts as a day played */
const played = () => { const d = dayStamp(); if (!ST.played.includes(d)) { ST.played = [...ST.played, d].slice(-400); saveST() } if (new Set([...ST.days, ...ST.played]).size >= 3) stub("three"); if (streak() >= 7) stub("week") };
/* One ticket at a time, along the top edge, so they never cover the board. After a win they wait for Next: quiet() holds
   them and release() lets them go. */
let hush = false, tearing = false; const TQ = [], quiet = () => { hush = true }, release = () => { hush = false; tear() }, toast = (t, d) => { TQ.push([t, d]); tear() };
const tear = () => { if (hush || tearing || !TQ.length) return; tearing = true; const [t, d] = TQ.shift(), e = document.createElement("div"); e.className = "toast"; e.setAttribute("role", "status"); e.innerHTML = `<b>${t}</b><span>${d}</span>`; document.body.append(e); setTimeout(() => e.classList.add("off"), 2300); setTimeout(() => { e.remove(); tearing = false; tear() }, 2600) };
function stub(id) { if (DRY || ST.stubs[id]) return; const s = STUBS.find(x => x[0] === id); if (!s) return; ST.stubs[id] = dayStamp(); saveST(); if (prizeFor(id)) return; if (new Set([...ST.days, ...ST.played]).size > 1) toast("Ticket stub: " + s[1], past(s[2])) }
const month = () => dayStamp().slice(1, 7), STAMPS = [...CATS, "Crossword"], card = () => ST.stamps.m === month() ? ST.stamps.c : {};
function stamp(p) { const c = p.k || p.c; if (DRY || !STAMPS.includes(c)) return; if (ST.stamps.m !== month()) ST.stamps = { m: month(), c: {} }; if (ST.stamps.c[c]) return; ST.stamps.c[c] = 1; saveST(); const n = Object.keys(ST.stamps.c).length; if (new Set([...ST.days, ...ST.played]).size > 1) toast("Stamped: " + esc(c), `${n} of ${STAMPS.length} on this month's card`); if (n === STAMPS.length) stub("card") }
/* Days in a row with something played. One missed day a week is forgiven. */
function streak() { const d = new Set([...ST.days, ...ST.played]); let n = dayNo(dayStamp()), k = 0, skip = 0; if (!d.has(stampOf(n))) n--; while (true) { if (d.has(stampOf(n))) { k++; skip = Math.max(0, skip - 1) } else if (k && !skip && d.has(stampOf(n - 1))) skip = 7; else break; n-- } return k }
/* The week is scored against whoever you play most. A day its loser won back counts as a tie. */
const lookIn = c => { const f = c.split("-"); return f[0] === "wp2" ? LOOKS(f[5]) : f[3] === "Carol" ? "b" : "a" };
function foeName() { const t = {}; for (const k in PLAYS) for (const nm in PLAYS[k].all || {}) { const x = t[nm] ||= { name: nm, n: 0, at: 0 }; x.n++; if ((PLAYS[k].at || 0) >= x.at) { x.at = PLAYS[k].at || 0; x.look = lookIn(PLAYS[k].all[nm]) } } return Object.values(t).sort((a, b) => b.n - a.n || b.at - a.at)[0] || null }
const backKey = s => Object.keys(PLAYS).find(k => k.startsWith("k" + s.slice(1) + "-")), dayDiff = (i, name) => { const d = DAYS[stampOf(i)], t = d?.o?.[name]; if (d?.m == null || t == null) return null; const x = d.m - t, e = PLAYS[backKey(stampOf(i))], a = first(e?.mine), b = first(e?.all?.[name]); return x && a && b && Math.sign(a.sim.total - b.sim.total) === -Math.sign(x) ? 0 : x };
function series(opp = foeName()) { if (!opp) return null; const n = dayNo(dayStamp()), mon = n - (dayOf(dayStamp()).getDay() + 6) % 7; let w = 0, l = 0, tie = null; for (let i = mon; i <= n; i++) { const d = dayDiff(i, opp.name); d > 0 ? w++ : d < 0 ? l++ : d === 0 ? tie = i : 0 } return { opp, w, l, tie, mon, y: dayDiff(n - 1, opp.name) } }

/* ---------- decisions, dealt fresh every time ---------- */
/* What a spin is worth in each round, worked out from the wheel itself */
const ODDS = {}; for (const k of ["r1", "r2", "r3", "r4"]) { const l = layout(k); let bad = 0, sum = 0; for (let g = 0; g < 72; g++) { let x = l[Math.floor(g / 3)]; if (x === "MIL" && g % 3 !== 1) x = "B"; x === "B" || x === "L" ? bad++ : sum += worth(x) } ODDS[k] = { p: bad / 72, v: sum / (72 - bad), even: (72 - bad) / bad * sum / (72 - bad) } }
const RN = { r1: "round one", r2: "round two", r3: "round three", r4: "round four" }, near = (n, k = 50) => Math.round(n / k) * k, TIMES = n => n === 1 ? "once" : n === 2 ? "twice" : NUM[n] + " times";
function decision(kind, coin = Math.random() < .5) {
  const p = fresh(kind === "bonus" ? BONI.filter(p => p.d > 1) : pool(2).filter(p => size(p) > 11), 1)[0], L = [...new Set(letters(p.t))], cons = shuf(L.filter(c => !VOW.includes(c))), vows = L.filter(c => VOW.includes(c)), n = c => count(p.t, c), up = c => [...c].reduce((s, x) => s + n(x), 0) / size(p), most = a => a.slice().sort((a, b) => n(b) - n(a)), k = any(["r1", "r2", "r3"]), o = ODDS[k], retry = () => decision(kind, coin);
  const absent = shuf([...FREQ.slice(0, 14)].filter(c => !L.includes(c))), tally = a => a.map(c => `${c} ${n(c) ? "is there " + TIMES(n(c)) : "isn't there at all"}`).join(", ") + ".", fill = (max, skip = []) => { let c = ""; for (const x of shuf(L.filter(x => !skip.includes(x)))) if (up(c + x) < max) c += x; return c };
  if (kind === "letter" || kind === "speed") {
    const top = most(cons), best = top[0]; if (n(best) < 2 || n(top[1]) === n(best) && top.filter(c => n(c) === n(best)).length > 3) return retry(); const rivals = shuf([...cons.filter(c => n(c) < n(best)), ...absent]).slice(0, kind === "speed" ? 2 : 3), big = most(vows)[0]; if (rivals.length < 2 || kind === "speed" && !big) return retry();
    const opts = shuf([best, ...rivals, ...(kind === "speed" ? [big] : [])]), c = fill(.55, opts), pay = kind === "speed" ? near(o.v, 50) + 1000 : any([500, 600, 650, 700, 800, 900]);
    return { p, c, b: kind === "speed" ? 0 : near(1000 + Math.random() * 2000), q: kind === "speed" ? `Final speed round. Consonants pay ${money(pay)}, vowels pay nothing. Which letter?` : `The wheel stops on ${money(pay)}. Which letter pays most?`, o: opts.map(x => "Call " + x), a: opts.indexOf(best), w: `${tally(opts)} It's ${full(p)}.${kind === "speed" ? ` In the speed round, call ${big} only when it will let you solve right then.` : ""}`, open: 1 }
  }
  if (kind === "spin") {
    let c = ""; for (const x of shuf(L)) { if (!cons.filter(y => !(c + x).includes(y)).length) continue; c += x; if (up(c) > .66) break } const best = most(cons.filter(y => !c.includes(y)))[0], m = n(best), go = coin, b = near(go ? Math.min(8500, o.even * m * (.25 + Math.random() * .4)) : Math.min(9000, o.even * (1.35 + Math.random() * .5))); if (up(c) < .6 || b < 400 || !go && m > 1) return retry();
    return { p, c, b, q: `${cap(RN[k])}. You can read it, and the best letter left, ${best}, is there ${TIMES(m)}. ${money(b)} in the round.`, o: ["Spin for it", "Solve now"], a: go ? 0 : 1, w: `In ${RN[k]} about one spin in ${NUM[Math.round(1 / o.p)]} ends your turn. A spin that works pays about ${money(near(o.v * m))} here. The break-even is near ${money(near(o.even * m, 100))}: with less than that in the round, spin; with more, solve.` }
  }
  if (kind === "vowel") {
    if (coin) { const v = most(vows)[0]; if (!v || n(v) < 2) return retry(); const c = fill(.34, [v]), b = near(1800 + Math.random() * 3200); return { p, c, b, q: `You can't read it yet, and you have ${money(b)} this round. What next?`, o: ["Buy a vowel", "Spin again"], a: 0, w: `A spin puts all ${money(b)} at risk about 15% of the time, which costs ${money(near(b * .153))} on average before you've called a thing. A vowel costs $250 and can't go bankrupt. Here ${v} turns ${NUM[n(v)]} tiles. It's ${full(p)}.`, open: 1 } }
    const best = most(cons)[0], c = L.filter(x => x !== best && !(vows.includes(x) && x === vows[0])).join(""), b = near(300 + Math.random() * 600); if (n(best) < 2 || up(c) < .55 || !vows.length) return retry(); return { p, c, b, q: `You can read the whole thing. ${money(b)} so far, one vowel still hidden, and ${best} is there ${TIMES(n(best))}. What next?`, o: ["Buy the vowel", `Spin for the ${best}`, "Solve now"], a: 1, w: `Once you can read it, a vowel only costs you $250. Solving now is safe, but it pays the $1,000 minimum. With ${money(b)} there's little to lose, and ${best} pays about ${money(near(o.v * n(best)))} if the wheel behaves.` }
  }
  if (kind === "ride") {
    if (coin) { const left = shuf(cons).slice(0, 4), c = L.filter(x => !left.includes(x)).join(""), t = left.reduce((s, x) => s + n(x), 0), b = near(1000 + Math.random() * 2000); if (left.length < 3 || up(c) < .5) return retry(); return { p, c, b, q: `You found your letter on the Express, and you can read the whole puzzle. ${money(b)} in the round. Ride it?`, o: ["Ride it", "Pass"], a: 0, w: `Every letter you're sure of is safe on the Express. ${left.join(", ")} would add ${money(t * 1000)} with no more spins to survive. It's ${full(p)}.`, open: 1 } }
    const c = fill(.32), b = near(4000 + Math.random() * 4000); return { p, c, b, q: `You found your letter on the Express, but the puzzle is still a mystery. ${money(b)} in the round. Ride it?`, o: ["Ride it", "Pass"], a: 1, w: `On the Express one wrong letter is a Bankrupt. With the board this empty even good guesses miss, and ${money(b)} is a lot to hang on the next one. It's ${full(p)}.`, open: 1 }
  }
  if (kind === "wild") {
    const best = most(cons)[0], m = n(best); if (coin ? m < 2 : m < 1) return retry(); const x = coin ? best : most(cons).filter(c => n(c) === 1)[0], wv = coin ? any([2500, 3500]) : any([500, 550, 600]), lead = near(5000 + Math.random() * 7000, 500); if (!x) return retry(); const c = L.filter(y => y !== x && (coin || n(y) > 1 || Math.random() < .6)).join("");
    return { p, c, b: near(wv + Math.random() * 1500), q: `You just called a letter at ${money(wv)}, and you hold the Wild Card. ${x} is there ${TIMES(n(x))}. You're ${coin ? money(lead) + " behind" : money(lead) + " ahead"}. Play the card now?`, o: ["Play it now", "Save it for the bonus"], a: coin ? 0 : 1, w: coin ? `One more call at ${money(wv)} is worth ${money(wv * n(x))} with no spin. A saved card only helps if you win the night, and you're behind.` : `Right now it buys ${money(wv)}. In the bonus round it's a fourth consonant, and that can decide $40,000 or more. You're well placed to get there.` }
  }
  if (kind === "bonus") {
    const un = x => !"RSTLNE".includes(x), hc = most(cons.filter(un)), hv = most(vows.filter(un)), h = s => [...s].reduce((t, x) => t + n(x), 0); if (hc.length < 3 || !hv.length) return retry(); const best = hc.slice(0, 3).join("") + hv[0], mk = () => shuf([..."CDMPHGBFKWVY"]).slice(0, 3).join("") + any([..."AIOU"]), set = [best]; for (let i = 0; i < 60 && set.length < 3; i++) { const s = mk(); if (h(s) < h(best) - (set.length === 1 ? 0 : 1) && !set.includes(s)) set.push(s) } if (set.length < 3) return retry();
    const opts = shuf(set), nice = s => [...s].slice(0, 3).join(", ") + " and " + s[3]; return { p, c: "RSTLNE", b: 0, q: "Bonus round. R, S, T, L, N and E are up. Which four turn over the most?", o: opts.map(nice), a: opts.indexOf(best), w: `${opts.map(s => `${nice(s)} turn ${h(s) ? NUM[h(s)] || h(s) : "none"}`).join(". ")}. It's ${full(p)}.`, open: 1 }
  }
  const x = cons.find(c => n(c) < 4), m = n(x), line = 10000 - 2000 * m, flip = coin, b = near(flip ? Math.random() * (line - 1500) : line + 1500 + Math.random() * 3500), c = x + cons.filter(y => y !== x).slice(0, 2).join("") + vows.slice(0, 1).join("");
  return { p, c, b: b + m * 1000, q: `You hit a Mystery wedge and called ${x}. It's there ${TIMES(m)}: ${money(m * 1000)}. You came in with ${b ? money(b) : "nothing"}. Keep it, or turn the wedge over?`, o: [`Keep the ${money(m * 1000)}`, "Turn it over"], a: flip ? 1 : 0, w: `Keeping leaves you with ${money(b + m * 1000)}. Turning it over is a coin flip between ${money(b + 10000)} and nothing, worth ${money((b + 10000) / 2)} on average. With this many letters, flip when you came in with less than ${money(line)}. Well behind late in the game, flip anyway.` }
}
const FIXED = [0, 1, 3, 5, 6, 9, 10, 11].map(i => ({ ...DECIDE[i], id: i }));

/* ---------- drills ---------- */
const DR = [["decide", "What would you do?", "Ten decisions, with the odds explained. No clock.", 1], ["lights", "Keep the lights on", "Endless toss-ups. Three bulbs, and each miss burns one out. It gets faster.", 1], ["ladder", "Buzzer ladder", "Twelve rungs, one rival on each, and every one buzzes sooner.", 1], ["toss", "Toss-up sprint", "Eight toss-ups against yourself. Learn how few letters you need."], ["early", "Name it early", "A few letters are up. Solve now, or pay for one more. No clock until you solve."], ["cross", "Crossword corner", "Four crossword boards. Solve early, or pay for a letter. No clock until you solve."], ["shot", "Call your shot", "Bid how few letters you need on an empty board."], ["bonus", "Bonus round reps", "Pick your letters, beat the clock, go again."], ["speed", "Final spin", "Three speed rounds: one price, 45 seconds."], ["weak", "Trouble spots", "Five puzzles from the categories that beat you most."], ["stage", "Stage voice", "Say it like you're at the wheel, then practice your introduction."]];
const RUNGS = [.8, .7, .62, .55, .48, .42, .37, .33, .29, .26, .23, .2], RUNGERS = ["dottie", "marlene", "gus", "bev", "hank", "otis", "theo", "priya", "marlene", "bev", "theo", "priya"];
const rungs = (n, now) => `<div class="rungs">${RUNGS.map((_, i) => `<i style="--h:${(i / 11).toFixed(2)}" class="${i < n ? "on" : now && i === n ? "now" : ""}"></i>`).join("")}</div>`;
/* Runs that can be answered: the same seed deals the same puzzles, letter order and rivals on the other phone, and the
   first try counts. A link carries the seed and how far it went. */
const RUNS = { lights: "l", ladder: "r", shot: "s" }, RAN = kept("ran"), FAR = { lights: n => plural(n, "light"), ladder: n => n ? "rung " + n : "the ground", shot: money }, /* Both have had their run */ ranBoth = (k, nm, m, t) => m === t ? `Dead level, ${nm}! We both ${HOWFAR[k](m)}.` : `${m > t ? "I win" : "You win"}, ${nm}! I ${HOWFAR[k](m)}, and you ${HOWFAR[k](t)}.`, HOWFAR = { lights: n => `kept ${plural(n, "light")} on`, ladder: n => n ? `climbed to rung ${n}` : "never left the ground", shot: n => `called shots for ${money(n)}` };
/* A dare on the first puzzle, which is the same board and the same wheel for everybody: who sent it, and what their first go made */
const encDare = n => seal(["wd1", clean(me()) || "Player", SET.look, n]), decDare = s => { const m = String(s || "").match(/wd1-[A-Za-z0-9-]+/), f = m && unseal(m[0].split("--")[0]); return f && f.length === 4 && f[1] ? { name: f[1], look: LOOKS(f[2]), n: +f[3] || 0 } : null };
const runAsk = (k, m) => `I ${HOWFAR[k](m)}.\nSame puzzles, same letters${k === "ladder" ? ", same rivals" : ""}. Your turn:`;
const runList = (k, seed) => k === "shot" ? shuf(SHORT, rng("run" + seed)).slice(0, 5) : shuf(DASHES.flatMap(x => x.p.map(t => ({ t, c: x.c }))), rng("run" + seed));
const encRun = (k, seed, n) => seal(["wl1", RUNS[k], seed, clean(me()) || "Player", SET.look, n]);
const decRun = s => { const m = String(s || "").match(/wl1-[A-Za-z0-9-]+/), f = m && unseal(m[0].split("--")[0]), k = f && f.length === 6 && Object.keys(RUNS).find(k => RUNS[k] === f[1]); return k ? { k, seed: f[2], name: f[3], look: LOOKS(f[4]), n: +f[5] || 0, code: m[0].split("--")[0] } : null };
async function drill(k, vs = null) {
  const g = begin(), seed = RUNS[k] ? vs?.seed || seedFor("t", s => runList(k, s).slice(0, 12).map(keyP)) : "", deck = RUNS[k] ? runList(k, seed) : [], draw = i => { saw([keyP(deck[i % deck.length])]); return deck[i % deck.length] }, S = blank({ mode: "drill", seed: rnd("x"), skill: 0 }), name = DR.find(d => d[0] === k)[1], pick = (list, n) => fresh(list, n), all = () => DASHES.flatMap(x => x.p.map(t => ({ t, c: x.c }))), had = bestOf(k); EXIT = drills; TILE = k; if (/^(lights|ladder|shot)$/.test(k)) nowIs(k === "shot" ? k : "toss"); $("#barT").textContent = name; pods({ ...S, turn: 0 }); scene("spot");
  /* Whoever is practicing wants another go next. Whoever answered a run has somebody waiting to hear about it. */
  const end = (head, body, text, sad) => {
    if (g !== gen) return; played(); later(gift, 1300); const small = lean(), how1 = sad ? sad > 1 ? "calm" : "oops" : "happy", more = `<div class="row"><button class="btn${vs ? "" : " pri"}" id="ag" type="button">Go again</button><button class="btn" id="dr" type="button">All drills</button></div>`, send = text ? COPY(by("Send it", "Copy it to send"), "").replace(vs ? "" : "btn pri", vs ? "" : "btn") : "";
    page(name, `<div class="card final dend${small ? " lean" : ""}"><div class="versus alone small"><div class="w">${small ? CAST.face("me", how1) : CAST.figure("me", how1)}</div></div><p class="win">${head}</p>${body}${vs ? send + more : more + send}</div>`, small ? "snug" : ""); if (text) copier(() => `Wheel Prep, ${name}\n${text}${text.includes(HOME_URL) ? "" : "\n" + HOME_URL}`, () => vs && sentIt("wl-" + seed)); $("#ag").onclick = () => drill(k); $("#dr").onclick = drills }, off = () => g !== gen, low = (n, of) => n ? n * 3 < of ? 2 : 0 : 1, brag = (did, more = "") => `I ${did}.${more}\nBeat that:`;
  /* An answer to somebody's run counts from the moment it starts, so nobody gets to look at the puzzles first */
  /* A best counts from the moment it's made, even if the drill is left partway */
  const mark = n => { best(k, n); if (!vs) return; RAN[seed] = n; mem.set("ran", RAN); STAKE = "One run each, remember. Leave now and it ends here." };
  /* The end of a run: how far, how it compares with whoever sent it, and a link for the next try */
  const over = (n, body, had) => { RAN[seed] ??= n; const ks = Object.keys(RAN); if (ks.length > 80) delete RAN[ks[0]]; mem.set("ran", RAN); const m = RAN[seed], w = vs ? Math.sign(m - vs.n) : 0; if (vs && w > 0) stub("beat"); if (vs && PLAYS["wl-" + seed]) { PLAYS["wl-" + seed].at = Date.now(); savePlays() } end(vs ? w ? w > 0 ? `You beat ${esc(vs.name)}` : `${esc(vs.name)} holds on` : "Dead level" : cap(FAR[k](n)), `${vs ? `<p><b>You:</b> ${FAR[k](m)}. <b>${esc(vs.name)}:</b> ${FAR[k](vs.n)}.</p>` : ""}${body}${vs && !had ? "" : `<p>${beat(k, n, had, FAR[k])}</p>`}`, `${vs ? ranBoth(k, vs.name, m, vs.n) + "\nHere's how it came out:" : runAsk(k, m)}\n${HOME_URL}#${encRun(k, seed, m)}`, vs ? w < 0 : !n); /* a first run that lost isn't a best worth confetti */ if (w > 0 || n > had && (!w || had)) party(50) };
  const beat = (key, v, had, unit) => v > had ? had ? `Your best yet. The old mark was ${unit(had)}.` : "That's your mark to beat." : had ? `Your best is ${unit(had)}.` : "";
  if (k === "lights") {
    let n = 0, bulbs = 3, i = 0, last = null; const hud = () => pods({ ...S, turn: 0, lives: bulbs, max: 3, lab: "Bulbs", word: n + " lit" }); await intro(S, name, vs ? `${vs.name}: ${FAR[k](vs.n)}` : "Endless toss-ups", "Every puzzle you solve lights the sign. Miss one, or let the letters run out, and a bulb goes. Three and it's dark.", { art: "lights" }); if (off()) return; mark(0);
    while (bulbs) { light(1 + Math.floor(n / 4) % 5); $("#barT").textContent = `${n} lit`; hud(); say(n ? vary("l", ["Next.", "Keep it lit.", "Another one.", "Still bright."]) : "First one."); const r = await toss(S, last = draw(i), { r: rng(seed + ":" + i++), rev: Math.max(380, 1050 - n * 45), val: 0, tip: `Solved ${n}. Best ${bestOf("lights")}.` }); if (off()) return; if (r.who === 0) { mark(++n); if (n === 10) stub("ten"); if (n === 20) stub("twenty") } else { bulbs--; if (!bulbs) rig.dark() } hud(); await fx("lights", r.who === 0 ? 900 : 1700); if (off()) return }
    over(n, `<p>The last bulb went out on ${esc(last.t)}.</p>`, had)
  }
  if (k === "ladder") {
    let n = 0, lost = 0, i = 0, last = null; await intro(S, name, vs ? `${vs.name}: ${FAR[k](vs.n)}` : "Twelve rungs", "One rival at a time. Each one buzzes sooner than the last, and they don't miss. Two losses end the climb.", { art: "ladder" }); if (off()) return; mark(0); S.solo = false; S.skill = 2;
    while (n < 12 && lost < 2) {
      const w = RUNGERS[n], R = CAST.rivals[w]; S.names = [me(), R.name]; S.who = ["me", w]; S.tot = [0, 0]; light(1 + Math.floor(n / 3)); $("#barT").textContent = `Rung ${n + 1} of 12`; pods({ ...S, word: [`Rung ${n + 1}`, "at " + pct(RUNGS[n])], turn: -1 }); sign("RUNG " + ["ONE", "TWO", "THREE", "FOUR", "FIVE", "SIX", "SEVEN", "EIGHT", "NINE", "TEN", "ELEVEN", "TWELVE"][n], name); say(`${R.name} buzzes when ${pct(RUNGS[n])} of the letters are up.${quote(S, 1, "hi", 1)}`, w, "happy"); panel(`<div class="mid"><div class="bighead">${CAST.face(w, "happy", { id: "b" })}</div>${rungs(n, 1)}</div>`, "open"); await fx("rung", 2200); if (off()) return;
      const r = await toss(S, last = draw(i), { r: rng(seed + ":" + i++), rivals: true, at: [RUNGS[n]], sure: 1, val: 0, tip: `Be first. ${R.name} goes at ${pct(RUNGS[n])}.` }); if (off()) return; if (r.who === 0) { mark(++n); if (n === 6) stub("rung"); if (n === 12) stub("ladder") } else { lost++; if (lost < 2) say("That's one loss. The next one ends the climb.", "olive", "oops") } await fx("rungend", 1500); if (off()) return
    }
    over(n, `${rungs(n)}${n < 12 ? `<p>${CAST.rivals[RUNGERS[n]].name} stopped you at ${pct(RUNGS[n])}, on ${esc(last.t)}.</p>` : "<p>All twelve. Nobody left to beat.</p>"}`, had)
  }
  if (k === "shot") { await intro(S, name, vs ? `${vs.name}: ${FAR[k](vs.n)}` : "Five empty boards", SEGD.shot, { art: "shot" }); if (off()) return; mark(0); saw(deck.map(keyP)); const o = await shot(S, deck, { seed: seed + ":", tick: mark }); if (off()) return; await tableau(S, o.show, "See your score"); if (off()) return; over(o.cash, `<p>${o.won} of 5 called.</p>`, had) }
  if (k === "toss") {
    let ok = 0, sum = 0, gone = 0, slow = 0; for (const [i, p] of pick(all(), 8).entries()) { say(`Toss-up ${i + 1} of 8.`); const r = await toss(S, p, { val: 1000 }); if (off()) return; if (r.who === 0) { mark(++ok); sum += r.seen; S.tot[0] += 1000 } else if (r.pass) gone++; else if (r.slow) slow++; pods({ ...S, turn: 0 }); await fx("sprint", 1400); if (off()) return }
    /* what went wrong most is what to work on, the same as in My progress */
    const early1 = 8 - ok - gone - slow, tip = ok === 8 ? "Clean sweep. Try buzzing two letters sooner next time." : gone > 2 && gone >= early1 + slow ? `${cap(NUM[gone])} went by without a buzz. Hit it with half the letters up, even if you're only nearly sure.` : slow > 1 && slow >= early1 ? "The clock beat your typing. Say the answer to yourself as you hit the button." : early1 > 2 ? "Some of those buzzes came a beat early. Wait until you can say the last word, not just the first." : "Nicely read. Speed comes by itself once you trust your eyes.";
    end(`${ok} of 8`, `${ok ? `<p>${beat("toss", ok, had, n => n + " of 8")}</p>` : ""}<p>${ok ? `On the ones you got, ${pct(sum / ok)} of the letters were showing when you buzzed.` : "Take a breath, let half the letters come up, and trust the first word you see."}</p>${ok ? `<p class="hint">${tip}</p>` : ""}`, ok ? brag(`got ${ok} of 8 in the toss-up sprint`) : "", low(ok, 8))
  }
  if (k === "early" || k === "cross" || k === "weak") {
    const w = k === "weak" ? weak() : null, list = k === "cross" ? fresh(CROSS, 4) : pick(w ? MAINS.filter(p => w.c.includes(p.c)) : pool(SET.diff), w ? 5 : 6), top = money(list.length * 1000); if (w) { sign("TROUBLE SPOTS", "Five puzzles"); panel(""); say(w.mix > 2 ? "Nothing has beaten you often enough yet, so here are three tricky kinds." : w.mix ? `${ended(list3(w.c.slice(0, 3 - w.mix)))} That's what beats you so far, with ${w.mix > 1 ? "two more tricky kinds" : "one more tricky kind"} to fill it up.` : `${ended(list3(w.c))} These beat you most, so let's have another look.`); await read(2300); if (off()) return }
    const o = await early(S, list, { l: SET.diff, blank: k === "cross" && SET.diff === 3, tick: mark }), of = `${o.won} of ${list.length}`; if (off()) return; await tableau(S, o.show, "See your score"); if (off()) return;
    end(w ? of : money(o.cash), `<p>${w ? o.cash ? `You won ${money(o.cash)} of a possible ${top}.` : `There's ${top} here for the taking, any time.` : `${of} solved, out of a possible ${top}.`} ${beat(k, o.cash, had, money)}</p>${w ? `<p>${w.mix ? "That was a starter mix. Once a few categories have beaten you, they'll turn up here instead." : `${esc(list3(w.c))}: when these stop being trouble, new categories take their place.`}</p>` : ""}`, o.won ? brag(`won ${money(o.cash)} in ${name}`, ` ${of} solved.`) : "", low(o.won, list.length))
  }
  if (k === "speed") { let ok = 0; for (let i = 0; i < 3; i++) { $("#barT").textContent = `Final spin ${i + 1} of 3`; const o = await speedSolo(S, pick(pool(SET.diff), 1)[0], { key: "d" + i }); if (off()) return; ok += o.win; mark(S.tot[0]); await tableau(S, o.show, i < 2 ? "Next one" : "See your score"); if (off()) return } end(money(S.tot[0]), `<p>${ok} of 3 solved. ${beat("speed", S.tot[0], had, money)}</p><p class="hint">Go for the letters you're sure of, then solve the moment you can read it.</p>`, ok ? brag(`won ${money(S.tot[0])} on three final spins`) : "", low(ok, 3)) }
  if (k === "bonus") { let ok = 0; for (let i = 0; i < 5; i++) { $("#barT").textContent = `Bonus rep ${i + 1} of 5`; const o = await bonus(S, trioOf(SET.diff), { secs: SET.bon }); if (off()) return; ok += o.win; await tableau(S, o.show, i < 4 ? "Next one" : "See how you did"); if (off()) return } end(`${ok} of 5`, '<p class="hint">Say guesses out loud even when you doubt them. The clock is short, wrong guesses are free, and hearing a bad answer often shakes the right one loose.</p>', ok ? brag(`solved ${ok} of 5 bonus puzzles`) : "", low(ok, 5)) }
  if (k === "decide") {
    let ok = 0; const plain1 = once("decide"), Q = shuf([.../* the first deal keeps to spinning, calling, vowels and solving, and opens with a plain solve */(plain1 ? ["letter", "vowel", "letter", "spin", "vowel", "letter", "spin", "vowel"] : ["letter", "spin", "mystery", "speed", "vowel", "ride", "wild", "bonus", any(["letter", "spin", "bonus", "vowel"])]).map(k => decision(k)), ...fresh(plain1 ? FIXED.filter(q => [0, 1, 3, 5, 11].includes(q.id)) : FIXED, 1, q => "fix" + q.id).map(q => ({ ...q, p: { t: q.t, c: q.k } }))]); if (plain1) Q.unshift(decision("spin", false)); light(2);
    for (const [i, q] of Q.entries()) {
      S.tot[0] = q.b; HUD.val = [q.b]; pods({ ...S, turn: 0 }); B.set(q.p, q.c); scene("spot"); say(q.q, "olive", "think"); const a = +await ask(`<p class="hint">${i + 1} of ${Q.length}</p><div class="picks two">${q.o.map((o, j) => `<button class="btn" type="button" data-v="${j}">${o}</button>`).join("")}</div>`), y = a === q.a; if (off()) return; ST.dec[0]++; if (y) { ok++; ST.dec[1]++; snd.ding(); rig.win() } else snd.no(); saveST(); mood(S, 0, y ? "happy" : "think"); B.all(); say(y ? "Good call." : `I'd go the other way: ${q.o[q.a]}.`, "olive", y ? "happy" : "think"); await next(i < Q.length - 1 ? "Next" : "See how you did", `<p class="why">${q.w}</p>`); if (off()) return
    }
    end(`${ok} of ${Q.length}${ok > 7 ? ". Sharp!" : ""}`, '<p class="hint">A few of these are close calls. Knowing why you\'re choosing matters more than matching every one.</p>', "", ok < 7 ? 2 : 0)
  }
  if (k === "stage") {
    sign("BIG VOICE BIG SMILE", "Stage voice"); say("Read each cue, then say your line out loud. Clear, quick and happy to be there."); await next("I'm ready", `<div class="mid"><div class="ico">${CAST.icon("stage")}</div></div>`); if (off()) return;
    const L = shuf([..."NTRSDLMC"]).slice(0, 3), W = { N: "Nancy", T: "Tom", R: "Rose", S: "Sam", D: "Dave", L: "Lucy", M: "Mary", C: "Carol" }, v = shuf([550, 600, 650, 700, 800, 900, 2500, 3500]), cue = shuf([...L.map((x, i) => [`The wheel stops on ${money(v[i])}.`, `${x}, as in ${W[x]}!`]), [`Two ${L[0]}'s. You have ${money(v[3] * 2)}.`, `I'd like to buy ${any(["an E", "an A", "an O", "an I"])}.`], ["Four of them!", "I'll spin again."], ["Bankrupt.", "Smile, clap, and cheer for the next player."], ["You can read the whole board.", "I'd like to solve the puzzle."]]);
    for (const [a, b] of cue) { const act = a === "Bankrupt."; say(a, "olive", "wow"); await ask(`<div class="mid"><span class="big cue">${b}</span><p class="hint">${act ? "Do" : "Say"} it before the bulbs run out.</p></div><button class="btn pri wide" type="button" data-v="1">${act ? "Did it" : "Said it"}</button>`, { secs: 6, cls: "open" }); if (off()) return }
    for (const p of pick(MAINS.filter(p => p.t.length > 18), 2)) { B.set(p); B.all(); say("Now solve it: read the whole puzzle, no extra words."); await ask('<div class="mid"><p class="hint">One clean pass, every word, right to the end.</p></div><button class="btn pri wide" type="button" data-v="1">Said it</button>', { secs: 8, cls: "open" }); if (off()) return }
    sign("MEET THE PLAYER", "Your introduction"); say("The host turns to you. Thirty seconds about you.", "olive", "happy"); await next("Start talking", '<ul class="tips light"><li>Your name and where you\'re from</li><li>Who came with you, or who is cheering at home</li><li>One small story that makes people smile</li><li>What you love doing on a free day</li></ul>'); if (off()) return; await ask('<div class="mid"><span class="big huge" id="clkN">30</span><p class="hint">Name and hometown. Your people. One small story. What you love.</p></div><button class="btn wide" type="button" data-v="1">Done</button>', { secs: 30, cls: "open" }); if (off()) return; stub("chat"); clap(.4);
    end("Nicely done", '<p>Former contestants suggest saying your moves out loud while you watch the show, as if you were at the wheel. Do that a few nights a week and the lines come without thinking.</p>')
  }
}
/* The categories that go wrong most. mix: how many are only there to fill it up, until enough of them have beaten you. */
const weak = () => { const a = Object.entries(ST.cat).filter(([c, x]) => x[0] >= 2 && x[1] < x[0] && CATS.includes(c)).sort((x, y) => x[1][1] / x[1][0] - y[1][1] / y[1][0]).slice(0, 3).map(x => x[0]); return a.length === 3 ? { c: a } : { c: [...new Set([...a, "Before & After", "Same Name", "Rhyme Time"])].slice(0, 3), mix: 3 - a.length } };
