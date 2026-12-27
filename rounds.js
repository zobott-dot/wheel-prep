"use strict";
/* Wheel Prep, part 2: podiums, toss-ups, wheel rounds, the speed round, the solo formats and the bonus round.
   S is the evening: { mode, solo, names, who, tot, wild, mil, start, notes, seg, time, part }. Each round returns what
   happened, including a short log of moves. Challenge codes carry those logs and sim() in modes.js replays them. In a
   challenge or a game night S.part is saved after every move, so nothing is lost when a phone drops the page, and leaving and
   coming back never buys a second chance. */
const kept1 = S => S.mode === "chal" || S.mode === "full";
/* What is being played this minute, for the ? card: the kind, what a vowel costs, and whether rivals are playing too */
let NOW = null;

/* ---------- podiums ---------- */
const HUD = { key: "", val: [] };
const face = (who, m) => CAST.face(who, m, { id: "p" });
const roll = (el, a, b, ms = 520) => { const me = el.roll = {}; if (a == null || a === b || fast || calm.matches) { el.textContent = money(b); return } const g = gen, t0 = performance.now(), f = n => { if (g !== gen || !el.isConnected || el.roll !== me) return; const k = Math.min(1, Math.max(0, (n - t0) / ms)); el.textContent = money(a + (b - a) * (1 - (1 - k) ** 2)); if (k < 1) requestAnimationFrame(f) }; requestAnimationFrame(f) };
/* Podiums are built once and then updated in place, so nothing that is moving gets cut off. g.word shows words where the money
   goes, one for everybody or one each, and g.lab names the bulbs when they aren't turns. */
function pods(g, quick) {
  const n = g.names.length, el = $("#pods"), key = [n, ...g.names, ...g.who].join();
  if (HUD.key !== key || el.children.length !== n) { HUD.key = key; HUD.val = []; el.className = "p" + n; el.innerHTML = Array.from({ length: n }, (_, i) => `<div class="pod"><span class="pf">${face(g.who[i], "calm")}</span><span class="pn${g.names[i].length > 9 ? " long" : ""}">${esc(g.names[i])}</span><b class="pv"></b><em class="pt"></em></div>`).join("") }
  [...el.children].forEach((e, i) => {
    e.classList.toggle("on", g.turn === i); const v = g.bank ? g.bank[i] : g.tot[i], b = e.querySelector(".pv"), w = Array.isArray(g.word) ? g.word[i] : g.word; if (w) { b.roll = 0; b.textContent = w } else if (!b.classList.contains("drop")) roll(b, quick ? null : HUD.val[i], v); HUD.val[i] = v; const wide = (w || money(v)).length; b.classList.toggle("long", wide > 6); b.classList.toggle("xl", wide > 7);
    const own = ["mil", "wild", "prize"].filter(k => g[k]?.[i]).map(CAST.piece).join(""), t = (g.bank ? n > 1 || g.tot[i] ? `<s${n > 1 && g.tot[i] >= 1e4 ? ' class="far"' : ""}><i>Total </i>${money(g.tot[i])}</s>` : "" : n === 1 && g.lives == null ? "tonight" : "") + (g.lives != null ? `${n === 1 ? `<s>${g.lab || "Turns"}</s>` : ""}<span class="bulbs" role="img" aria-label="${plural(g.lives, g.lab ? "bulb" : "turn")} left">${Array.from({ length: g.max || 4 }, (_, j) => `<u class="${j < g.lives ? "lit" : ""}"></u>`).join("")}</span>` : "") + own, p = e.querySelector(".pt"); if (p.dataset.t !== t) { p.dataset.t = t; p.innerHTML = t }
  })
}
const podEl = i => $("#pods").children[i];
/* One timer for each face, so an old mood never cuts a new one short */
const MT = [];
const mood = (S, i, m, ms = 2200) => { const e = podEl(i)?.querySelector(".pf"); if (!e) return; undo(MT[i]); e.innerHTML = face(S.who[i], m); e.classList.remove("jump"); if (m === "happy" || m === "wow") { void e.offsetWidth; e.classList.add("jump") } if (ms) MT[i] = later(() => { if (e.isConnected) e.innerHTML = face(S.who[i], "calm") }, ms) };
/* Somebody in the spotlight: who just answered, and what it was worth */
const closeUp = (who, m, t = "") => panel(`<div class="mid"><div class="bighead">${CAST.face(who, m, { id: "c" })}</div>${t ? `<b class="cash">${t}</b>` : ""}</div>`, "open");
const plus = (i, t, bad) => { const e = podEl(i); if (!e || fast) return; const x = document.createElement("span"); x.className = "plus" + (bad ? " bad" : ""); x.textContent = t; e.append(x); later(() => x.remove(), 1400) };
/* Lights out: the bulbs die one by one and the money falls off the podium */
async function blackout(S, w, amt) {
  snd.bust(); rig.dark(); $("#play").classList.add("dark"); mood(S, w, "oops", 2600); const v = podEl(w).querySelector(".pv");
  if (amt) { v.innerHTML = [...money(amt)].map((c, i) => `<i style="--k:${i}">${c}</i>`).join(""); v.classList.add("drop"); plus(w, "-" + money(amt), 1) }
  await fx("bust", w ? 750 : 1150); v.classList.remove("drop"); v.textContent = money(0); HUD.val[w] = 0; $("#play").classList.remove("dark"); rig.idle(); wheel.unlit()
}
const loseTurn = async (S, w) => { snd.lose(); mood(S, w, "oops"); podEl(w)?.classList.add("dim"); await fx("lose", w ? 500 : 800); podEl(w)?.classList.remove("dim"); wheel.unlit() };

/* ---------- lines that don't repeat themselves ---------- */
const SAID = {};
const vary = (k, a) => { const r = a.filter(x => x !== SAID[k]); return SAID[k] = any(r.length ? r : a) };
const nm = (S, w) => S.names[w];
const style = (S, w) => CAST.rivals[S.who[w]] || {};
/* A rival's remark, about half the time, in their own voice */
const quote = (S, w, k, p = .55) => { const s = style(S, w)[k]; return s && Math.random() < p ? ` "${vary(S.who[w] + k, s)}"` : "" };
const tell = (S, w, t, k, m = "calm") => { say(t + (k ? quote(S, w, k) : ""), S.who[w], m); if (m !== "calm") mood(S, w, m) };
/* What a rival says when you do well, shown beside the Next button */
const quip = (S, k = "you") => { if (S.names.length < 2) return ""; const w = 1 + Math.floor(Math.random() * (S.names.length - 1)), s = style(S, w)[k]; return s ? `<div class="quip">${CAST.face(S.who[w], k === "you" ? "happy" : "calm", { id: "q" })}<span>${vary(S.who[w] + k, s)}</span></div>` : "" };
const OLIVE = {
  spin: ["Round she goes.", "Here we go.", "There she goes.", "Give it some room."],
  bust: ["Bankrupt. Shake it off; everyone hits one.", "Bankrupt. Chin up, clap for the next player.", "Bankrupt. The best players shrug and smile."],
  alone: ["Bankrupt. Shake it off; everyone hits one.", "Bankrupt. The best players shrug and smile.", "Bankrupt. Deep breath. You still know those letters."],
  lose: ["Lose a Turn. Your money is safe.", "Lose a Turn. You keep what you have."], lost: ["Tough board. The next one starts fresh.", "That one put up a fight. Clean slate next.", "Everybody has one of those. On we go."],
  yours: ["Your turn. Spin, buy or solve?", "Back to you. What'll it be?", "You have the wheel."],
  free: ["Your turn. Spin, or solve?", "The vowels are up. Give the wheel a spin.", "You have the wheel."],
  open: ["You're up. Flick the wheel, or solve if you know it.", "Your turn. Give the wheel a flick or tap Spin."]
};
const olive = (k, m = "calm") => say(vary("o" + k, OLIVE[k]), "olive", m);
/* three or more of a letter deserves a hand */
const lots = (S, w, n) => { if (n > 2) { mood(S, w, "happy"); clap(.2) } };
const thereAre = (L, n) => n === 1 ? `One ${L}.` : `${cap(NUM[n] || String(n))} ${L}'s.`;
/* Turns are the gold lights on the podium; every miss says how many are left */
const turns = n => n > 1 ? ` ${cap(NUM[n] || String(n))} turns left.` : n === 1 ? " Last turn: make it count." : "", nope = (L, rep, n = 0) => say((rep ? `${L} was already called.` : vary("no", [`No ${L}.`, `Sorry, no ${L}.`, `No ${L} in this one.`])) + turns(n), "olive", "oops");
const an = n => (/^\$?(8|11(,|$)|18(,|$))/.test(money(n).slice(1)) ? "an " : "a ") + money(n);
const pct = x => Math.round(x * 100) + "%";
/* What's left to call is said once, after the last line has been read: joined to it if there's room, or else in its place a moment later */
const leftOver = () => { let told = ""; return async t => { if (!t || t === told) return; told = t; if (LINE[0].length + t.length < 74) return sayMore(t); if (LINE[0]) await read(); say(t, "olive", "wow") } };
/* The part of a wheel that ends a turn */
const risk = lay => lay.reduce((n, x) => n + (x === "B" || x === "L" ? 1 : x === "MIL" ? 2 / 3 : 0), 0) / lay.length;

/* ---------- how good the other two are ---------- */
/* Skill 3 is "Match me": rivals buzz and solve around her own averages, so there is always a race on. */
const usual = (a, d) => a[1] >= 4 ? a[2] / a[1] : d, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
function foe(S, w) {
  const s = style(S, w), k = S.skill ?? 1, R = Math.random, push = k === 3 && S.tot[0] - Math.max(...S.tot.slice(1, S.names.length)) > 6000 ? .1 : 0; // well ahead? they dig in
  return {
    buzz: k === 3 ? clamp(usual(ST.toss, .55) * (.8 + R() * .9) - (s.buzz || 0), .12, .97) : [.74, .54, .38][k] - (s.buzz || 0) + R() * .42,
    solve: k === 3 ? clamp(usual(ST.solve, .72) * (.92 + R() * .3) + (s.nerve || 0) * .6 - push, .3, .92) : [.86, .74, .62][k] + (s.nerve || 0) + R() * .1,
    sure: [.82, .92, .97, .93][k] + (s.sure || 0), quick: [.86, .92, .97, .94][k] + (s.sure || 0), hit: [.62, .75, .86, .78][k] + push, vowel: s.vowel ?? .42, flip: s.flip || 0
  }
}

/* ---------- the end of a round: who won it, how much, and what else came with it ---------- */
/* o: w (whose), mood, count (money that counts up) or head (words), sub, mark (a stamp), cards, extra */
async function tableau(S, o, label = "Next") {
  scene("spot"); settle(1000); const p = ask(`<div class="tab ${o.mood === "oops" ? "down" : "up"}">${o.mark ? `<em class="mark">${o.mark}</em>` : ""}<div class="who"><div class="stand"><div class="fig">${CAST.figure(S.who[o.w || 0], o.mood || "happy")}</div><div class="front">${o.count != null ? `<b class="cash" id="cash">$0</b>` : `<b class="cash words">${o.head || ""}</b>`}</div></div>${o.cards ? `<div class="cards">${o.cards}</div>` : ""}</div>${o.sub ? `<div class="host">${CAST.face("olive", o.mood === "oops" ? "calm" : "happy")}<p>${o.sub}</p></div>` : ""}${o.extra || ""}</div><button class="btn pri wide" data-v="go" type="button">${label}</button>`, { cls: "open" });
  if (o.count != null) later(() => { const e = $("#cash"); if (e) roll(e, 0, o.count, 700) }, calm.matches ? 0 : 600); const r = await p; release(); return r
}

/* ---------- toss-ups ---------- */
/* o: val, rivals, one (a wrong answer throws the puzzle away), clock (shared), r (letter order), drop (worth less with
   every letter), at (when each rival buzzes), save(n) (called with every letter), lesson (no clocks, and a miss just brings
   more letters), who (the only rivals who may buzz). The button wakes up once three letters are showing. */
const dropVal = (n, len) => 1000 + Math.round(20 * (1 - n / len)) * 100;
async function toss(S, p, o) {
  const N = S.names.length, riv = o.rivals ? Array.from({ length: N - 1 }, (_, i) => i + 1).filter(w => !o.who || o.who.includes(w)) : [], shut = t => panel(`<div class="mid"><span class="big">${t}</span></div>`, "open"); B.set(p); scene("spot"); const ord = shuf(B.hidden(), o.r || Math.random), len = ord.length, out = Array(N).fill(0); let n = 0;
  const rest = riv.length > 1 ? "The others" : riv.length ? nm(S, riv[0]) : "", F = S.names.map((_, w) => w ? foe(S, w) : 0), at = w => o.at ? o.at[w - 1] : F[w].buzz, val = () => o.drop ? dropVal(n, len) : o.val, done = r => { o.clock?.hold(); return { n, len, who: -1, ...r } }, ready = () => n >= Math.min(3, len - 2); NOW = { ...NOW, k: "toss", easy: !!o.lesson };
  const button = () => out[0] ? `<div class="mid"><span class="big">Locked out</span><p class="hint">${rest} can still answer.</p></div>` : `<div class="mid"><button class="buzz" type="button" ${ready() ? "" : "disabled"}>Buzz in${o.drop ? `<small id="bv">${money(val())}</small>` : ""}</button></div><p class="hint low">${o.tip || "Buzz the moment you know it."}</p>`;
  while (true) {
    const what = await new Promise(r => {
      if (!n || !P.querySelector(".buzz") || out[0]) panel((o.tally ? `<div class="tally">${"<u></u>".repeat(o.tally())}${o.tally() ? `<b>${o.tally()} right</b>` : ""}</div>` : "") + button(), "open");
      const bv = $("#bv"), bz = $(".buzz"); if (bv) bv.textContent = money(val()); if (bz && ready()) bz.disabled = false;
      let d = 0, t; const f = v => { if (!d) { d = 1; undo(t); ONNOW.delete(o); o.end = null; keyH = P.onpointerdown = null; r(v) } }, turn1 = () => asleep() ? t = later(turn1, 200) : f("t"); t = later(turn1, (n ? o.rev || SET.rev : 450) / SPD()); if (!o.lesson) ONNOW.add(o);
      /* The button answers as the finger lands. Not when an answer is spoken: the phone only brings up its keyboard once the finger lifts. */
      P.onclick = e => { if (e.target.closest(".buzz") && ready()) f("b") }; P.onpointerdown = e => { if (SET.ans !== "speak" && !(e.button > 0) && e.target.closest(".buzz") && ready()) f("b") }; keyH = k => { if ((k === " " || k === "Enter") && !out[0] && ready()) f("b") }; o.end = () => f("e");
      if (o.clock) { o.clock.go(); if (!o.clock.left) f("e") }
    });
    if (what === "e") { shut("Time!"); return done({ end: true }) }
    if (what === "t") {
      if (n >= len - 1) { B.all(); snd.no(); if (!riv.length) { ST.passT++; saveST() } shut(riv.length ? "Nobody had it" : "It got away"); say(riv.length ? "Every letter is up. That one goes to nobody." : vary("pass", ["That one got away. Buzz as soon as you know it.", "Every letter's up. Next time, trust your first read."]), "olive", "oops"); return done({ n: len, pass: 1 }) }
      B.open(ord[n++]); o.save?.(n);
      for (const w of shuf(riv)) if (!out[w] && n / len >= at(w)) {
        o.clock?.hold(); snd.buzz(); mood(S, w, "wow", 0); podEl(w)?.classList.add("ring"); say(`${nm(S, w)} buzzes in...`, S.who[w], "wow"); panel(`<div class="mid"><div class="bighead">${CAST.face(S.who[w], "wow", { id: "b" })}</div></div>`, "open"); await wait(800); podEl(w)?.classList.remove("ring");
        if (Math.random() < (o.sure ?? F[w].quick)) { B.win(); snd.small(); closeUp(S.who[w], "happy", val() ? "+" + money(val()) : ""); tell(S, w, `${nm(S, w)} has it: ${p.t}.`, "win", "happy"); return done({ who: w }) }
        out[w] = 1; snd.no(); if (o.one) { B.all(); tell(S, w, `${nm(S, w)} missed. That puzzle is gone.`, "miss", "oops"); return done({ wrong: w }) } tell(S, w, `${nm(S, w)} missed it. Still open.`, "", "oops")
      }
      if (riv.length && out[0] && riv.every(w => out[w])) { B.all(); shut("Nobody had it"); return done({}) }
      continue
    }
    const v = val(); o.clock?.hold(); snd.buzz(); mood(S, 0, "wow", 0); say(riv.length && !out.some(Boolean) ? `You're in first! ${fillIn(p)}` : fillIn(p)); const seen = B.shown(), a = await answer(p, { secs: o.lesson ? 0 : Math.max(15, solveSecs()), back: !!o.lesson, pass: 1 }); o.clock?.draw(); if (a.back) { say("No harm done. Here come more letters.", "olive", "happy"); continue }
    ST.toss[0]++; if (a.ok) { ST.toss[1]++; ST.toss[2] += seen } else if (a.timeout) ST.slowT++; saveST();
    if (a.ok) { B.win(); rig.win(); snd.win(); mood(S, 0, "happy"); closeUp(S.who[0], "happy", v ? "+" + money(v) : ""); if (v) plus(0, "+" + money(v)); say(once("toss1") ? `You got it${SET.name ? ", " + SET.name : ""}! First one on the board.` : `Yes! ${v ? money(v) + " for you, with " : "You had it with "}${share(seen)} up.`, "olive", "happy"); if (seen <= .4) stub("quick"); return done({ who: 0, seen, v }) }
    if (o.lesson && !a.spoiled) { snd.no(); say("Not quite, and that's fine. Here come more letters.", "olive", "happy"); continue }
    out[0] = 1; snd.no(); mood(S, 0, "oops");
    if (o.one || a.spoiled || riv.every(w => out[w])) { closeUp(S.who[0], "oops"); B.all(); say(a.timeout ? `The clock won that one, not the puzzle. It was ${p.t}.` : `${a.pass ? "No matter" : "Good try"}. It was ${p.t}.`, "olive", "oops"); return done({ wrong: 0, seen, slow: a.timeout }) }
    say(`Not it. ${rest} can still answer.`, "olive", "oops")
  }
}
/* Time left is kept in tenths, the same in the pay, the log and the replay */
const tenth = x => Math.round(x * 10) / 10;
const GONE = "Leave now and this puzzle counts as a miss.";
const pace = S => S.mode !== "chal" || S.v === 1 ? 900 : isDay(S.seed) ? [860, 960, 920, 860, 800, 760, 700][dayOf(S.seed).getDay()] : [0, 1000, 900, 780][S.l];
const tried = (log, r) => [...log].filter((x, i) => i % 2 && x === r).length;
/* What comes after this part, so nobody is promised a wheel that isn't there */
const wheelNext = S => S.mode === "full" ? S.plan[S.i + 1]?.[0] === "r" : S.mode === "chal" && !S.cu && S.q[S.i + 1]?.k === "wheel", nextUp = S => S.kind !== "full" ? { r3: "round one", r4: "round two" }[S.plan[S.i + 1]] || "the next round" : { r1: "round one", r2: "round two", r3: "round three", r4: "round four" }[S.plan[S.i + 1]];
/* Thirty seconds of toss-ups in one category. Log: two characters a puzzle, letters up then 1 right, 0 wrong, 2 out of time, 3 nobody. */
async function dash(S, list = S.dash, key = ":rev:") {
  const solo = S.solo, part = S.part, wheel1 = wheelNext(S); let log = part?.log || "", last = part?.last ?? -1, won = tried(log, "1"); const got = Array(S.names.length).fill(0); got[0] = won; if (part?.live) log += Math.min(35, part.n).toString(36) + "0"; light(1); pods({ ...S, turn: -1 });
  let slow = 0, pass = 0, miss1 = 0; const o = { rivals: !solo, one: true, val: 1000, tip: "Hit the button when you know it. Then you get time to answer.", rev: solo ? pace(S) : 0, tally: () => got[0] }, c = o.clock = Clock(30, () => o.end?.()); if (part) c.left = part.left;
  const save = (n, live) => { if (kept1(S)) { S.part = { log, left: c.left, n, live, last }; keep(S) } }; o.save = n => save(n, 1); if (part) save(0, 0);
  if (c.left) say(part ? "Back on the clock. Go!" : "Thirty seconds on the clock. Go!", "olive", "happy");
  for (let i = log.length / 2; i < list.length && c.left > 0; i++) {
    o.r = rng(S.seed + key + i); if (i) say(vary("next", ["Next one.", "Another.", "Here's another.", "Keep going."])); save(0, 1); if (kept1(S)) LIVE = GONE;
    const r = await toss(S, list[i], o); LIVE = null; if (r.end) { B.all(); snd.bell(); say(`Time! It was ${list[i].t}.`, "olive", "wow"); log += Math.min(35, r.n).toString(36) + "2"; save(0, 0); await wait(800); break }
    log += Math.min(35, r.n).toString(36) + (r.who === 0 ? "1" : r.wrong === 0 ? "0" : "3");
    if (r.slow) slow++; else if (r.pass) pass++; else if (r.wrong === 0) miss1++; if (r.who >= 0) { S.tot[r.who] += 1000; got[r.who]++; last = r.who } if (r.who === 0) won++; save(0, 0); pods({ ...S, turn: r.who }); await fx("toss", r.who === 0 ? 1000 : 1300)
  }
  c.off(); quiet(); step("toss"); if (won >= 4) stub("dash"); S.start = last < 0 ? 0 : last; pods({ ...S, turn: -1 }); const n = log.length / 2;
  if (slow > 1 || slow && !won) S.notes.push(["tslow", 7, "You buzzed, so you knew it. The clock won, not the puzzle. Say the answer to yourself as you hit the button."]); else if (pass > 1) S.notes.push(["tpass", 7, `You let ${NUM[pass] || pass} toss-ups go by. Next time, buzz with half the letters up. A wrong guess costs only that puzzle.`]); else if (miss1 > 2) S.notes.push(["tearly", 6, "A few of your buzzes came one letter early. Wait until you can say the last word, too."]); if (won > 3) S.notes.push(["run", 6, vary("run", [`${cap(NUM[won] || String(won))} right in one dash. That's a quick thumb.`, `${cap(NUM[won] || String(won))} right in thirty seconds. Go in with that kind of nerve.`])]);
  say(solo ? won > 3 ? "That's quick work!" : won ? wheel1 ? "Good start. Now the wheel gives you longer." : "Nicely done." : wheel1 ? "Everyone's first dash is a blur. The wheel gives you longer." : "Some dashes are a blur. It happens to everyone." : last < 0 ? `Nobody scored.${wheel1 ? ` You'll start ${nextUp(S)}.` : ""}` : `${last ? nm(S, last) + " answered" : "You answered"} last${wheel1 ? `, so ${last ? nm(S, last) + " starts" : "you start"} ${nextUp(S)}` : ""}.`, "olive", won > 1 ? "happy" : "calm");
  return { log, won, show: { mood: won ? "happy" : "oops", head: won ? `${won} right!` : "A blur!", sub: won === n && won > 2 ? `${money(won * 1000)}, and not one miss` : won ? `${money(won * 1000)} from the dash` : wheel1 && solo ? "The wheel is slower, and it's all yours." : solo ? "Everybody has one like that. Come back for another." : "Shake it off. Plenty of money left out there.", mark: won >= 5 ? "Quick thumb" : "" } }
}
/* Three linked toss-ups. In a full game the rivals play too. Alone, each is worth less with every letter. */
async function triple(S, list = S.trio, key = ":tri:") {
  const solo = S.solo, part = S.part; let log = part?.log || "", last = part?.last ?? -1; const all = part?.all || Array(S.names.length).fill(0); all[0] = tried(log, "1"); if (part?.live) log += Math.min(35, part.n).toString(36) + "0"; light(3);
  const save = (n, live) => { if (kept1(S)) { S.part = { log, n, live, last, all }; keep(S) } };
  for (let k = log.length / 2; k < list.length; k++) {
    const p = list[k]; pods({ ...S, turn: -1 }); say(k ? "Next one, same thread." : solo ? "Three toss-ups share a word. Every letter you wait costs a little." : "Three toss-ups with something in common."); save(0, 1); if (kept1(S)) LIVE = GONE;
    const r = await toss(S, p, { rivals: !solo, val: 2000, drop: solo, rev: solo ? pace(S) : 0, r: solo ? rng(S.seed + key + k) : Math.random, save: n => save(n, 1) }); LIVE = null; log += Math.min(35, r.n).toString(36) + (r.who === 0 ? "1" : r.wrong === 0 ? "0" : "3");
    if (r.who >= 0) { S.tot[r.who] += solo ? r.v : 2000; all[r.who]++; last = r.who } save(0, 0); pods({ ...S, turn: r.who }); await fx("trio", 1500)
  }
  step("toss"); const w = all.indexOf(3), show = { mood: all[0] || last < 0 ? "happy" : "calm", head: `${cap(NUM[all[0]])} of three` }; if (w >= 0) { S.tot[w] += 4000; pods({ ...S, turn: w }); snd.win(); party(); rig.win(); quiet(); if (!w) stub("sweep"); Object.assign(show, { w, mood: "happy", head: "A clean sweep", sub: `${money(4000)} extra${w ? " for " + esc(nm(S, w)) : ""}`, mark: w ? "" : "Sweep" }) }
  if (!all[0] && w < 0) show.mood = "oops"; if (!solo && w < 0) show.sub = last < 0 ? "No takers this time" : wheelNext(S) ? `${last ? esc(nm(S, last)) + " starts" : "You start"} ${nextUp(S)}` : "";
  say(solo ? w === 0 ? "All three!" : "That's the set." : (last < 0 ? "No takers. " : "") + (wheelNext(S) ? `On to ${nextUp(S)}.` : "That's the set.")); if (last >= 0) S.start = last; return { log, won: all[0], show }
}

/* ---------- pieces every wheel round shares ---------- */
const tag = (v, c, t = "for every one you find") => `<div class="tkt" style="--b:${c[0]};--i:${c[1]}"><b>${money(v)}</b><span>${t}</span></div>`;
/* The first time a special wedge comes up, say what it does */
const LAND1 = { WILD: "The Wild Card! Find your letter and you keep it. It buys one extra consonant tonight, unless a Bankrupt takes it.", PRIZE: "A prize! Find your letter, then solve this puzzle, and it's yours.", MIL: "The Million wedge! Find your letter, solve this puzzle, then win the night with no Bankrupt, and you play for it.", MYS: "Mystery! Call a consonant. If it's there, you get to choose: keep the money or turn the wedge over.", EXP: "Express! Call a consonant. If it's there, you can ride: no spins, $1,000 a letter, but no misses." };
const LAND = { WILD: "The Wild Card! Call a letter to claim it.", PRIZE: "A prize wedge! Call a letter to claim it.", MIL: "The Million wedge! Call a letter to claim it.", MYS: "Mystery! Call a consonant.", EXP: "Express! Call a consonant." };
const landing = r => typeof r.x === "string" && once("land" + r.x) ? LAND1[r.x] : LAND[r.x] || (r.v >= 2500 ? "Top of the wheel! Make it count." : "");
/* the first Bankrupt and the first Lose a Turn say what they do, and stay up long enough to be read */
const bankrupt1 = async (k, took = []) => {
  const t = took.length ? ` It takes your ${took.join(" and your ")}, too.` : ""; if (!once("bust")) { if (!t) return olive(k, "oops"); say("Bankrupt." + t, "olive", "oops"); return wait(1100) }
  say(`Bankrupt. This round's money is gone, and so is a turn.${t || " Money you've already won is safe."}`, "olive", "oops"); await wait(1900)
}, lose1 = async () => { if (!once("lose")) return olive("lose", "oops"); say("Lose a Turn. Just the turn: every dollar you have is safe.", "olive", "oops"); await wait(1700) };
const landed = async (S, w, r) => { snd.land(); wheel.light(r.peg); const big = r.v >= 2500 || typeof r.x !== "number"; if (big && r.x !== "B" && r.x !== "L") { rig.win(); mood(S, w, "wow") } await fx("land" + (w ? 1 : 0), w ? 380 : big ? 850 : 600) };
const actions = o => `<div class="acts">${`<button class="btn pri" type="button" data-v="spin" ${o.c ? "" : "disabled"}>Spin</button>`}${o.wild ? `<button class="btn hot" type="button" data-v="wild">Wild Card<small>${money(o.wild)}</small></button>` : ""}${o.VP === 0 ? "" : `<button class="btn" type="button" data-v="buy" ${o.v && o.bank >= o.VP ? "" : "disabled"}>Buy a vowel<small>${o.v ? money(o.VP) : o.off ? "None to buy" : "None left"}</small></button>`}<button class="btn" type="button" data-v="solve">Solve${o.up ? `<small>${o.up}</small>` : ""}</button></div>`;
/* The Mystery wedge turns over in front of you. True if the good one was under it. */
const turnOver = async (S, w, n, bank, good) => { say(w ? `${nm(S, w)} turns it over...` : `${money(bank + n * 1000)} on the line...`, w ? S.who[w] : "olive", "wow"); rig.dark(); await prop(CAST.flip(good), "flip", 2300); rig.idle(); if (good) { snd.win(); rig.win(); if (!w) { party(); stub("flip") } mood(S, w, "happy") } };
const MYSTERY = (n, bank) => `<div class="mid"><span class="big">Mystery</span><p class="hint">It's there! Keep your ${money(n * 1000)}, or give it up and turn the wedge over: $10,000 or Bankrupt.${bank ? ` You'd be risking the ${money(bank)} you came in with, too.` : ""}</p></div><div class="row"><button class="btn pri" type="button" data-v="keep">Keep ${money(n * 1000)}</button><button class="btn hot" type="button" data-v="flip">Turn it over</button></div>`;
const EXPRESS = (VP, timed) => `<div class="mid"><span class="big">Express</span><p class="hint">Ride it: no more spins, $1,000 for every consonant, vowels still ${money(VP)}. But any miss is a Bankrupt${timed ? ", and so is running out of time" : ""}.</p></div><div class="row"><button class="btn pri" type="button" data-v="ride">Ride it</button><button class="btn" type="button" data-v="pass">Pass</button></div>`;
const EC = ["#2ec9ba", "#04312d"], GC = ["#ffd35c", "#2b0c14"];
/* Money is paid tile by tile as the letters turn */
const payOut = (L, val, from, show) => { let b = from; return B.hit(L, val ? () => { b += val; show(b) } : null) };
const solved = (S, p, seen) => { quiet(); rig.win(); snd.win(); later(party, calm.matches ? 0 : 550); mood(S, 0, "happy", 4000); if (p.words) stub("cross"); if (seen <= .5) { stub("half"); stamp(p) } };

/* ---------- a round alone at the wheel ---------- */
/* Log: 0 a penalty spin; a to z a spin and a consonant (no spin while riding); A to Z a vowel bought; 1 a Mystery wedge
   turned over; 2 riding the Express; 6 and 7 out of time; 8 a wrong solve; 5 round over; 9 solved; * a spin not used yet.
   soloRun works out the whole round from its log, for resuming, for replays and for scores. */
function soloRun(p, k, m, seed, log, on) {
  const lay = layout(k, m), sp = rng(seed + ":spin:" + (m.key ?? k)), good = rng(seed + ":mys" + (m.key ?? ""))() < .5 ? 0 : 1, VP = m.vowel ?? 250, s = { lay, used: m.vow ? VOW : "", bank: 0, lives: m.lives || 4, ride: false, won: 0, gain: 0, at: -1, pend: null, over: false };
  const spin = () => { const peg = Math.floor(sp() * 72), i = Math.floor(peg / 3); let x = lay[i]; if (x === "MIL" && peg % 3 !== 1) x = "B"; return { peg, i, x, v: worth(x), c: wedge(x, i) } }, miss = () => { if (s.ride) { s.bank = 0; s.ride = false } s.lives-- };
  for (const ch of log) {
    const e = { ch, was: s.bank, ride: s.ride };
    if (ch === "*") { s.pend = spin(); break }
    if (ch === "0") { e.r = spin(); if (e.r.x === "B") s.bank = 0; s.lives-- } else if (ch === "7") { e.r = spin(); s.lives-- } else if (ch === "6" || ch === "8") miss(); else if (ch === "5") { s.lives = 0; s.over = true }
    else if (ch === "9") { s.won = Math.max(1000, s.bank); s.then = spin() } else if (ch === "2") s.ride = true;
    else if (ch === "1") { e.good = (lay.indexOf("MYS") === s.at ? 0 : 1) === good; lay.forEach((x, i) => { if (x === "MYS") lay[i] = 1000 }); if (e.good) s.bank += 10000 - s.gain; else { s.bank = 0; s.lives-- } }
    else {
      const L = ch.toUpperCase(), buy = ch === L; e.L = L; if (buy) s.bank -= VP; else if (!s.ride) e.r = spin(); e.v = buy ? 0 : s.ride ? 1000 : e.r.v; e.n = s.used.includes(L) ? 0 : count(p.t, L); s.used += L; s.gain = e.n * e.v; s.bank += s.gain;
      if (e.r && e.n) { s.at = e.r.i; if (e.r.x === "EXP") lay[e.r.i] = 700 } if (!e.n) miss()
    }
    on?.(e, s)
  }
  return s
}
/* What Olive says on somebody's very first puzzle: one thing at a time, with the button to press pulsing */
const NOTIT = x => /^That's not/.test(x.last); // just answered wrong, so another letter first
const GUIDE = {
  menu: x => (x.last ? x.last + " " : "") + (x.spins < 1 ? x.last ? "Flick the wheel for a letter, or tap Spin." : "This wheel is yours. Flick it with a finger, or tap Spin." : x.shown >= .6 && !NOTIT(x) ? "Can you read it yet? Tap Solve and that money is yours." : x.vowels < 1 && x.bank >= 250 && x.v ? "Now buy a vowel. It costs $250, and there's no wheel to worry about." : x.vowels && x.bank >= 250 && x.v ? "Spin for another letter, or buy another vowel." : "Spin again for another letter."),
  tap: x => x.spins < 1 ? "spin" : x.shown >= .6 && !NOTIT(x) ? "solve" : x.vowels < 1 && x.bank >= 250 && x.v ? "buy" : "spin",
  cons: (v, L) => `Now tap a letter you think is in there. ${L.length > 1 ? `${L[0]} and ${L[1]} turn` : L[0] + " turns"} up a lot.`, vow: L => L === "E" ? "E is the letter you'll meet most often. Tap it." : `Which vowel? ${L} looks good to me.`
};
async function soloRound(S, p, k, m = {}) {
  /* A challenge has no clock at the wheel, so nobody loses a turn to a phone call. Only toss-ups, speed rounds and bonuses are timed. */
  const chal = S.mode === "chal", G = m.guide ? GUIDE : null, call = chal || G || m.easy ? 0 : SET.call, VP = m.vow ? 0 : m.vowel ?? 250, off = m.off || "", max = m.lives || 4; let log = S.part?.log || "", st = soloRun(p, k, m, S.seed, log), seen = 0, first = true, wasted = 0, spins = 0, vowels = 0, worst = 0, top = 0, lastL = max, clocked = 0, last = "", rode = false, spoiled = false; const left1 = leftOver(), t0 = Date.now(), lost = { cons: [], vow: [], wrong: 0, bust: 0 }; NOW = { k: "wheel", vow: VP };
  const jot = x => { log = log.replace("*", "") + x; st = soloRun(p, k, m, S.seed, log); if (kept1(S)) { S.part = { log }; keep(S) } };
  const rem = v => [...new Set(letters(p.t))].filter(c => !st.used.includes(c) && !off.includes(c) && VOW.includes(c) === v), used = () => new Set(st.used), hud = q => pods({ ...S, bank: [st.bank], turn: 0, lives: Math.max(0, st.lives), max }, q);
  /* Letters nobody may call tonight can still be hiding on the board, so "that's all of them" has to say so */
  const barV = [...off].filter(c => VOW.includes(c)), barC = [...off].filter(c => !VOW.includes(c)), noV = () => rem(true).length ? "" : barV.length ? ` If there's another vowel, it's ${barV.map(c => "an " + c).join(" or ")}.` : " No more vowels.", riding = () => st.ride ? ` ${money(st.bank)} riding on it.` : "";
  const miss = (L, rep, had) => { if (L) had ? say(`${rep ? `${L} was already called` : "No " + L}. The Express takes it all.${turns(st.lives)}`, "olive", "oops") : nope(L, rep, st.lives); last = L ? `No ${L}.${turns(st.lives)}` : ""; snd.no(); mood(S, 0, "oops"); if (had && !st.bank) return blackout(S, 0, had) };
  const slow = async what => { const had = st.bank, ride = st.ride; clocked++; jot("6"); say((ride ? "Time. The Express takes it all." : `Time ran out on that ${what}.`) + turns(st.lives), "olive", "oops"); await miss("", 0, ride && had); hud() };
  const got = (L, n) => { ST.calls[0]++; if (n) { ST.calls[1]++; S.hits = (S.hits || 0) + n } };
  B.set(p, st.used); scene("wheel"); $("#board").classList.toggle("fade", !!m.fade); wheel.draw(st.lay); hud(true);
  while (!st.won && st.lives > 0) {
    let r = st.pend; const c = rem(false), v = rem(true); GOT = [...st.used].filter(x => p.t.includes(x)).join("");
    if (!r) {
      wheel.unlit(); if (st.lives !== lastL) { const told = /urns? left|ast turn/.test($("#say").textContent); lastL = st.lives; hud(); if (st.lives === 1 && !told) say("Last turn. Make it count.", "olive", "wow"); await wait(st.lives === 1 || G ? 1100 : 600) }
      if (first && !G) c.length ? olive(!VP ? "free" : st.used.length ? "yours" : "open") : say("Your turn."); first = false;
      await left1(!c.length && v.length && VP && !G ? barC.length ? "No more consonants you can call. Buy a vowel, or solve." : "Only vowels are left." : !c.length && !v.length ? off && B.hidden().length ? `That's every letter you can call. The rest are ${list3([...off]).replace(" and ", " or ")}. Read it out!` : "Every letter is up. Read it out!" : "");
      let a;
      if (st.ride) { if (!rode) say("Riding the Express. Call letters, or solve.", "olive", "wow"); rode = true; a = await ask(tag(1000, EC) + padHTML("any", used(), off + (st.bank >= VP ? "" : VOW)) + cmdBox("Say a letter, or solve") + '<button class="btn pri wide" type="button" data-v="solve">Solve</button>', { secs: call, parse: earRide(p) }); if (a === null) { await slow("letter"); continue } }
      else {
        const x = { spins, vowels, last, bank: st.bank, v: v.length, shown: B.shown() }, can = { c: c.length, v: VP && v.length && st.bank >= VP }, hint = eg("act", can.v ? used() : new Set(VOW), off, can.c), q = ask(cmdBox(hint) + actions({ c: c.length, v: v.length, bank: st.bank, VP, off: barV.length, up: m.gauge && pct(B.shown()) + " up" }), { secs: call ? call + 5 : 0, cls: "bare", wheel: true, ...ear(p, hint, can) });
        if (G && (c.length || v.length)) { say(G.menu(x), "olive", "happy"); pulse(`[data-v="${G.tap(x)}"]`) } a = await q; if (a === null) { await slow("turn"); continue }
      }
      const [act, arg] = a.split(/:(.*)/s);
      if (act === "solve") {
        seen = B.shown(); say(fillIn(p)); const q = arg && matches(arg, p) ? { ok: true } : await answer(p, { secs: G ? 0 : solveSecs(), back: true, whole: true, said: arg, open: () => { if (kept1(S)) { S.part = { log: log + "85" }; keep(S) } } }); if (q.back) { last = ""; say("Back to you."); continue }
        ST.solve[0]++; if (q.ok) { ST.solve[1]++; ST.solve[2] += seen } saveST(); if (q.ok) { jot("9"); break } q.timeout ? clocked++ : lost.wrong++; const had = st.ride && st.bank; spoiled = !!q.spoiled; jot(spoiled ? "85" : "8"); if (spoiled) { snd.no(); mood(S, 0, "oops"); break } say((q.timeout ? "The clock beat you to it." : "That's not it.") + (had ? " The Express takes it all." : "") + turns(st.lives), "olive", "oops"); await miss("", 0, had); last = `That's not it.${turns(st.lives)}`; hud(); continue
      }
      if (act === "buy" || VOW.includes(act)) {
        /* a vowel that's already up costs nothing to ask for, just as its key can't be tapped */
        let L = VOW.includes(act) ? act : arg; const twice = L && SET.used && st.used.includes(L) || off.includes(L || "?") ? L : ""; if (twice) L = ""; if (!L) { const h = G && [..."EAOIU"].find(x => v.includes(x)); say(twice ? `${twice} ${off.includes(twice) ? "is off the menu tonight" : "was already called"}. Which other vowel?` : h ? G.vow(h) : "Which vowel?"); const q = pad("vow", used(), { secs: call, back: true, off }); if (h) pulse(`[data-v="${h}"]`); L = await q; if (L === "back") { last = ""; say("Back to you."); continue } if (!L) { await slow("vowel"); continue } }
        vowels++; const rep = st.used.includes(L), n = rep ? 0 : count(p.t, L), had = st.ride && st.bank; got(L, n); jot(L); await keyMark(L, n); hud(); if (!n) { lost.vow.push(L); await miss(L, rep, had); hud(); continue } snd.ding(); await B.hit(L); last = thereAre(L, n).replace(/\.$/, "!"); lots(S, 0, n); say(thereAre(L, n) + (riding() || noV() || (n > 2 ? " Look at that board!" : "")), "olive", n > 2 ? "happy" : "calm"); continue
      }
      if (st.ride) r = { ride: 1, v: 1000, x: 1000, L: act };
      else {
        olive("spin"); spins++; const o = soloRun(p, k, m, S.seed, log + "*").pend, bad = o.x === "B" || o.x === "L", had = st.bank; jot(bad ? "0" : "*"); await wheel.spin(o.peg); if (bad) { snd.land(); wheel.light(o.peg); last = "" }
        if (o.x === "B") { worst = Math.max(worst, had); lost.bust++; await bankrupt1("alone"); await blackout(S, 0, had); hud(); continue } if (o.x === "L") { lost.bust++; await lose1(); await loseTurn(S, 0); hud(); continue }
        r = o; say(landing(r) || (G ? "It stops on " + money(r.v) + "!" : "Call a consonant."), "olive", r.v >= 2500 || LAND[r.x] ? "wow" : "calm"); await landed(S, 0, r)
      }
    } else { wheel.light(r.peg); say("You'd already spun. Call a consonant.") }
    const best2 = G ? [..."NTSRDLMG"].filter(x => c.includes(x)).slice(0, 2) : []; if (best2.length && !r.L) say(G.cons(r.v, best2), "olive", "happy"); const qL = r.L || pad("cons", used(), { secs: call, tag: tag(r.v, r.c), off }); if (best2.length && !r.L) pulse(best2.map(x => `[data-v="${x}"]`).join()); const L = await qL; if (!L) { clocked++; jot("7"); snd.no(); mood(S, 0, "oops"); say("Time ran out on that letter." + turns(st.lives), "olive", "oops"); hud(); continue }
    const rep = st.used.includes(L), n = rep ? 0 : count(p.t, L), from = st.bank; got(L, n); jot(L.toLowerCase()); await keyMark(L, n);
    if (!n) { wasted++; lost.cons.push(L); await miss(L, rep, r.ride && from); hud(); continue }
    snd.ding(); wheel.unlit(); await payOut(L, r.v, from, b => pods({ ...S, bank: [b], turn: 0, lives: st.lives, max }, true)); plus(0, "+" + money(n * r.v)); top = Math.max(top, n * r.v); if (n >= 5) stub("five"); if (r.i === 0) stub("top"); if (n * r.v >= 1500) { mood(S, 0, "happy"); clap(.2) } last = `${thereAre(L, n).replace(/\.$/, ":")} ${money(n * r.v)}!`; if (n > 2 && n * r.v < 1500) lots(S, 0, n); say(thereAre(L, n) + (riding() || ` ${money(n * r.v)}${n > 2 ? "!" : "."}`), "olive", n > 2 || n * r.v >= 1500 ? "happy" : "calm"); hud(true);
    if (r.x === "MYS") { if (await ask(MYSTERY(n, from)) === "flip") { const had = from; jot("1"); const ok = st.bank > 0; await turnOver(S, 0, n, from, ok); if (!ok) { worst = Math.max(worst, had); say("Bankrupt underneath. A gamble is a gamble.", "olive", "oops"); await blackout(S, 0, had) } else { plus(0, "+$10,000"); say("Ten thousand dollars!", "olive", "happy") } scene("wheel"); wheel.draw(st.lay); hud() } }
    if (r.x === "EXP") { const f = await ask(EXPRESS(VP || 250, call)); if (f === "ride") jot("2"); wheel.draw(st.lay) }
  }
  $("#board").classList.remove("fade"); wheel.unlit(); GOT = ""; const secs = Math.round((Date.now() - t0) / 1e3), win = !!st.won, cash = st.won, busts = [...log].filter(x => x === "0").length; S.time += secs; catStat(p, win); S.tot[0] += cash; pods({ ...S, turn: 0 });
  /* paid: a Mystery wedge that turned over to $10,000, or a solve on the Express */
  let paid = win && st.ride; soloRun(p, k, m, S.seed, log, e => { if (e.ch === "1" && e.good) paid = true });
  const out = { log, win, cash, seen, wasted, spins, vowels, busts, lives: st.lives, max, top, worst, secs, clocked, cost: VP, risk: risk(layout(k, m)), lost, used: [...st.used], off, paid, spoiled, clean: st.lives === max };
  if (win) { B.win(); solved(S, p, seen); tenth1(); stub("first"); if (st.ride) stub("ride"); if (!wasted && !busts && st.lives === max && spins > 1) stub("clean"); if (worst >= 3000) stub("back"); say(`You solved it: ${full(p)}!`, "olive", "happy"); out.show = { mood: "happy", count: cash, sub: once("solve1") ? `Your first solve${SET.name ? ", " + SET.name : ""}!${st.bank < 1000 ? least : seen < .5 ? " More than half of it was hidden, and you read it anyway." : " Isn't that a lovely sound?"}` : praise(seen) + (st.bank < 1000 ? least : ""), mark: mark(seen, st.lives === max && spins > 1) } }
  else { B.all(); snd.no(); mood(S, 0, "oops", 4000); say(spoiled ? `It was ${full(p)}. Once the answer has turned over, the round is done.` : `Out of turns. It was ${full(p)}.`, "olive", "oops"); out.show = { mood: "oops", head: spoiled ? "Next time" : "Out of turns", sub: spoiled ? "Honest scoring. That's the only kind that helps." : worst ? `${money(worst)} went with that Bankrupt. It happens to the best.` : vary("lost", OLIVE.lost) } }
  if (win || !G) step("wheel"); if (!G) coach(S, p, out); return out
}
/* Puzzles solved at the wheel, all told */
const tenth1 = () => { ST.solves = (ST.solves || 0) + 1; saveST(); if (ST.solves >= 10) stub("tenth") };
const flawless = o => !o.wasted && !o.busts && !o.clocked && !(o.lost && (o.lost.wrong || o.lost.bust || o.lost.vow.length));
const mark = (seen, cleanOne) => seen > 0 && seen <= .37 ? "Sharp eyes" : cleanOne ? "Not one miss" : "";
/* What Olive noticed: a kind, how much it matters, and the note. The page shows one thing that went well and one thing to
   try, and rests a kind of note for a couple of evenings once it has been used. */
const TIP = {
  "Before & After": "On Before & After, hunt for the word in the middle. It has to finish the first half and start the second.", "Same Name": "On Same Name, the last word belongs to both halves. Find that one first.", "Rhyme Time": "On Rhyme Time, once you have one ending, try it on the other words.",
  "Same Letter": "On Same Letter, one good first letter gives you the start of every word.", "What Are You Doing?": "What Are You Doing? nearly always starts with an ING word. Call N and G early.", "On the Map": "On the Map often ends with a state or a country. Work backward from the comma.", Crossword: "On a crossword board, call letters that sit where two words cross. They count for both."
};
/* What the turns really went to: the commonest thing, and one thing to do about it */
const list3 = a => { a = [...new Set(a)]; return a.length > 1 ? a.slice(0, -1).join(", ") + " and " + a[a.length - 1] : a[0] || "" }, plural2 = (n, w) => `${NUM[n] || n} ${w}${n === 1 ? "" : "s"}`;
const least = " Every solve pays at least $1,000.";
function blame(t, o) {
  const l = o.lost; if (!l) return ""; const [k, n] = [["cons", l.cons.length], ["vow", l.vow.length], ["wrong", l.wrong], ["bust", l.bust]].sort((a, b) => b[1] - a[1])[0], cost = n > 1 ? `cost you ${plural2(n, "turn")}` : "cost you a turn", left = [..."TNRSLHDCMGP"].filter(x => !(o.used || []).includes(x) && !(o.off || "").includes(x)).slice(0, 4); if (!n) return "";
  if (k === "cons") return `${list3(l.cons)} ${cost}. ${left.length > 1 && l.cons.some(x => "JQXZVKWYFBP".includes(x)) ? `${list3(left).replace(" and ", " or ")} would have been a better bet.` : /\b(THE|AND|OF|IN|ON|TO|FOR)\b/.test(t) ? "The short words are the quickest way in: THE, AND, OF." : /ING\b|ED\b/.test(t) ? "Look at the ends of the words next: ING and ED turn up a lot." : "You called the right ones. Some boards just hide well."}`;
  if (k === "vow") return `${list3(l.vow)} ${l.vow.length > 1 ? "weren't" : "wasn't"} there, and that ${cost}. ${(o.off || "").includes("E") ? "A and O turn up more than I and U." : "E, A and O turn up the most."}`;
  if (k === "wrong") return `${n > 1 ? cap(NUM[n]) + " wrong answers" : "A wrong answer"} ${cost}. When one word won't come, call a letter from it first.`;
  return `The wheel took ${plural2(n, "turn")}. That's luck, not you. Vowels and solves never touch it.`
}
function coach(S, p, o) {
  const t = full(p), add = (...x) => S.notes.push(x), c = ST.cat[p.k || p.c], each = o.cost ?? 250, l = o.lost, most = l ? Math.max(l.cons.length, l.vow.length, l.wrong, l.bust) : 0, off = o.off || "", tip = p.c === "What Are You Doing?" && /[NG]/.test(off) ? "What Are You Doing? nearly always starts with an ING word. Look for that one first." : TIP[p.k || p.c];
  /* the clock only takes the blame when it took more turns than anything else did */
  if (o.clocked >= Math.max(1, most) && (o.clocked > 1 || !o.win)) { add("clock", 9, `The clock took ${o.clocked > 1 ? NUM[o.clocked] + " of your turns" : "a turn"} on ${t}, so don't blame your spins. You can slow every clock down, or turn some off, in Settings.`); if (!o.win) return }
  const why = blame(t, o); if (!o.win) add("out", 8, `${t} got away. ${why || "Some boards just hide well. The next one starts fresh."}`);
  else if (o.seen > .9) add("late", 7, `You had nearly all of ${t} up before you solved. Once you can read it, every extra spin is a risk.`); else if (o.seen < .45) add("sharp", 6, vary("sharp", [`You read ${t} with ${only(o.seen)} up. Most people would still be spinning.`, `${t}, with ${share(o.seen)} up. Trust those eyes.`, `${cap(only(o.seen))} up, and you had ${t}. That's the skill they look for.`]));
  if (o.win && o.wasted > 1) add("miss", 6, `On ${t}: ${why}`); if (o.win && flawless(o) && o.spins > 3) add("clean", 4, `Not one wasted turn on ${t}. Big rounds are built that way.`);
  if (o.worst >= 1500) o.win ? add("back", 6, `You lost ${money(o.worst)} on ${t} and still solved it. Shaking off a Bankrupt is half the game.`) : add("bust", 7, `A Bankrupt cost you ${money(o.worst)} on ${t}. About one spin in ${NUM[Math.round(1 / o.risk)] || "seven"} on that wheel ends your turn, so the bigger the bank, the sooner a vowel or a solve makes sense.`);
  if (o.spins > 6) add("spins", 5, `${cap(NUM[o.spins] || String(o.spins))} spins on ${t}. With about a ${pct(o.risk)} risk each time, the odds of all of them being safe were ${pct((1 - o.risk) ** o.spins)}.`); if (!o.vowels && o.spins > 4 && each && each < 500) add("vowel0", 5, `You never bought a vowel on ${t}. A vowel can't go bankrupt, and one ${off.includes("E") ? "A or O" : "E or A"} often cracks the short words.`); if (o.vowels > 3 && each) add("vowels", 5, `${cap(NUM[o.vowels])} vowels on ${t} came to ${money(o.vowels * each)}. Once you can read it, leave the rest on the shelf.`);
  if (o.top >= 3000) add("big", 5, `Your best single call was worth ${money(o.top)}, on ${t}.`); if (o.secs > 170) add("pace", 3, `${t} took you ${Math.round(o.secs / 60)} minutes. Try choosing your next letter while the tiles are still turning.`); if (c && c[0] > 3 && c[1] / c[0] < .5) add("cat", 4, `${p.k || p.c} is one of your tougher categories. Trouble spots, in Drills, has more of them.`); if (tip) add("tip" + (p.k || p.c), 3, tip)
}

/* ---------- a wheel round with rivals, by the real rules ---------- */
/* The whole round lives in Z and is saved with the evening after every move, always before the wheel or the letters show what
   happened. So a night can stop anywhere, for a phone call or because Safari dropped the page, and it goes on from the same spot;
   and leaving never undoes a Bankrupt. */
async function wheelRound(S, k, p) {
  const N = S.names.length, R = Math.random, none = () => Array(N).fill(0), fresh1 = !S.part;
  const Z = S.part ||= { lay: layout(k, { o: S.order2 }), used: "", bank: none(), prize: none(), mil: none(), good: R() < .5 ? 0 : 1, bell: (S.kind === "full" ? 3 : 6) + Math.floor(R() * 2), side: { open: true }, turn: S.start % N, turns: 0, lastV: 0, seenAt: 0, n: { wasted: 0, spins: 0, vowels: 0, busts: 0, worst: 0, top: 0, clocked: 0 }, lost: { cons: [], vow: [], wrong: 0, bust: 0 }, ms: 0 };
  const { lay, bank, prize, mil, good, bell, side, n: ct, lost } = Z, call = SET.call, VP = 250, used = new Set(Z.used), t0 = Date.now() - Z.ms; let { turn, turns } = Z, win = -1, want = false, skip = false, how = ""; const news = []; if (fresh1) S.order = turn; NOW = { k: "wheel", vow: VP, foes: N - 1 };
  const rem = v => [...new Set(letters(p.t))].filter(c => !used.has(c) && VOW.includes(c) === v), hud = (q, show = bank) => { GOT = [...used].filter(x => p.t.includes(x)).join(""); pods({ ...S, bank: show, turn, mil: mil.map((x, i) => x || S.mil[i]), prize }, q) };
  /* over: this turn is finished, whatever is still to be shown */
  const save = over => { Object.assign(Z, { used: [...used].join(""), turn: over ? (turn + 1) % N : turn, turns: turns + (over ? 1 : 0), ms: Date.now() - t0 }); if (over) { Z.lastV = Z.ride = Z.know = 0; Z.pend = Z.offer = null } keep(S) };
  /* A Bankrupt also takes the Wild Card and the Million, even from earlier rounds */
  const fall = w => { const had = bank[w], took = [S.wild[w] && "Wild Card", (mil[w] || S.mil[w]) && "Million wedge"].filter(Boolean); if (!w) { ct.busts++; ct.worst = Math.max(ct.worst, had) } bank[w] = prize[w] = mil[w] = S.wild[w] = S.mil[w] = 0; save(1); return { had, took } };
  const bust = async (w, f = fall(w)) => { await blackout(S, w, f.had); hud() };
  /* A letter is called: count it, claim what the wedge holds, save, and only then show it */
  const put = async (w, L, val, r) => {
    const rep = used.has(L), n = rep ? 0 : count(p.t, L), from = bank[w]; let line = ""; used.add(L); bank[w] = from + n * val; Z.pend = null; if (w && !n) how = `missed with ${L}`;
    if (n && r) { line = claim(w, r); if (!w && (r.x === "MYS" || r.x === "EXP")) Z.offer = { x: r.x, i: r.i, n } } if (!w) { ST.calls[0]++; if (n) { ST.calls[1]++; S.hits = (S.hits || 0) + n; ct.top = Math.max(ct.top, n * val) } } const show = b => hud(true, bank.map((x, i) => i === w ? b : x));
    save(!n); if (!w) await keyMark(L, n); if (!n) { snd.no(); mood(S, w, "oops"); nope(L, rep); return 0 }
    snd.ding(); wheel.unlit(); await payOut(L, val, from, show); hud(true); if (val) plus(w, "+" + money(n * val)); if (!w && n >= 5) stub("five"); if (n * val >= 1500) { mood(S, w, "happy"); if (!w) clap(.2) } if (line) { wheel.draw(lay); say(line, w ? S.who[w] : "olive", r.x === "MIL" ? "wow" : "happy") } return n
  };
  const claim = (w, r) => { const who = w ? nm(S, w) + " picks" : "You pick"; let t = ""; if (r.x === "WILD") { S.wild[w] = 1; t = `${who} up the Wild Card.` } else if (r.x === "PRIZE") { prize[w] = S.prizeV; t = `${who} up a prize worth ${money(S.prizeV)}. Solve to keep it.` } else if (r.x === "MIL") { mil[w] = 1; if (!w) stub("million"); t = `${w ? nm(S, w) + " has" : "You have"} the Million wedge. Solve this round to keep it.` } if (t) lay[r.i] = 500; return t };
  const throw1 = () => { const peg = Math.floor(R() * 72), i = Math.floor(peg / 3); let x = lay[i]; if (x === "MIL" && peg % 3 !== 1) x = "B"; return { peg, i, x, v: worth(x), c: wedge(x, i), bad: x === "B" || x === "L" } };
  const roll1 = async (w, r, ms) => { await wheel.spin(r.peg, ms, w > 0); if (r.bad) { snd.land(); wheel.light(r.peg) } };
  const flip = async (w, i, n) => {
    const ok = (lay.indexOf("MYS") === i ? 0 : 1) === good, was = bank[w] - n * 1000; lay.forEach((x, j) => { if (x === "MYS") lay[j] = 1000 }); Z.offer = null; bank[w] = ok ? was + 10000 : was; const f = ok ? save() : fall(w); await turnOver(S, w, n, was, ok); scene("wheel"); wheel.draw(lay);
    if (ok) { hud(); plus(w, "+$10,000"); if (w) tell(S, w, "Ten thousand dollars!", "up", "happy"); else say("Ten thousand dollars!", "olive", "happy"); return true } if (w) { how = "turned over a Bankrupt"; tell(S, w, "Bankrupt on the back.", "bust", "oops") } else say("Bankrupt underneath. A gamble is a gamble.", "olive", "oops"); await bust(w, f); return false
  };
  /* once the answer has turned over on somebody's honor, the round can't be played again */
  const trySolve = async said => { Z.seenAt = B.shown(); if (said && matches(said, p)) return { ok: true }; say(fillIn(p)); const q = await answer(p, { secs: solveSecs(), back: true, whole: true, said, open: () => { Z.out = 1; save() } }); Z.out = 0; return q };
  const judged = q => { ST.solve[0]++; if (q.ok) { ST.solve[1]++; ST.solve[2] += Z.seenAt } saveST(); if (q.ok) return "win"; snd.no(); mood(S, 0, "oops"); if (q.spoiled) return "spoiled"; q.timeout ? ct.clocked++ : lost.wrong++; if (!Z.ride && Z.val == null) save(1); say((q.timeout ? "The clock beat you to it." : "That's not it.") + (Z.ride ? " The Express takes it all." : ""), "olive", "oops"); return "lost" };
  const late = what => { ct.clocked++; save(1); snd.no(); mood(S, 0, "oops"); say(`Time ran out on that ${what}.`, "olive", "oops"); return "lost" };

  const mine = async () => {
    let first = !news.length; const left1 = leftOver();
    while (true) {
      const c = rem(false).length, v = rem(true).length; hud(); if (Z.offer) {
        /* the wedge that was just called has a question */
        const { x, i, n } = Z.offer; if (x === "MYS") { if (await ask(MYSTERY(n, bank[0] - n * 1000)) === "flip" && !await flip(0, i, n)) return "gone"; Z.offer = null } else { const f = await ask(EXPRESS(VP, call)); lay[i] = 700; wheel.draw(lay); Z.offer = null; Z.ride = f === "ride" ? 1 : 0; if (Z.ride) say("Riding the Express. Call letters, or solve.", "olive", "wow") } first = false; save(); continue
      }
      if (Z.ride) {
        save(); const [x, said] = (await ask(tag(1000, EC) + padHTML("any", used, bank[0] >= VP ? "" : VOW) + cmdBox("Say a letter, or solve") + '<button class="btn pri wide" type="button" data-v="solve">Solve</button>', { secs: call, parse: earRide(p) }) || "").split(/:(.*)/s);
        if (x === "solve") { const q = await trySolve(said); if (q.back) { say("Back to you."); continue } const j = judged(q); if (j === "win") stub("ride"); else if (j === "lost") { await bust(0); return "gone" } return j } if (!x) { ct.clocked++; const f = fall(0); say("Time. The Express takes it all.", "olive", "oops"); await bust(0, f); return "gone" }
        const buy = VOW.includes(x); if (used.has(x) || !count(p.t, x)) { used.add(x); ST.calls[0]++; lost[buy ? "vow" : "cons"].push(x); const f = fall(0); await keyMark(x, 0); snd.no(); say(`No ${x}. The Express takes it all.`, "olive", "oops"); await bust(0, f); return "gone" }
        if (buy) { bank[0] -= VP; ct.vowels++; hud() } const n = await put(0, x, buy ? 0 : 1000); lots(S, 0, n); say(`${thereAre(x, n)} ${money(bank[0])} riding on it.`, "olive", n > 2 ? "happy" : "calm"); continue
      }
      let r = Z.pend; if (r) { if (r.i >= 0) wheel.light(r.peg); say(r.i < 0 ? `Your Wild Card is down: one consonant at ${money(r.v)}.` : "You'd already spun. Call a consonant.") } else {
        wheel.unlit(); save(); if (first) c ? olive(used.size ? "yours" : "open") : say("Your turn."); first = false; await left1(!c && v ? "Only vowels are left." : !c && !v ? "Every letter is up. Read it out!" : "");
        const can = { c, v: v && bank[0] >= VP }, hint = eg("act", can.v ? used : new Set(VOW), "", c), a = await ask(cmdBox(hint) + actions({ c, v, bank: bank[0], VP, wild: S.wild[0] && Z.lastV && c ? Z.lastV : 0 }), { secs: call ? call + 5 : 0, cls: "bare", wheel: true, ...ear(p, hint, can) }); if (a === null) return late("turn"); const [act, arg] = a.split(/:(.*)/s);
        if (act === "solve") { const q = await trySolve(arg); if (q.back) { say("Back to you."); continue } return judged(q) }
        if (act === "buy") {
          const twice = arg && SET.used && used.has(arg); say(twice ? `${arg} was already called. Which other vowel?` : "Which vowel?"); const L = !twice && arg || await pad("vow", used, { secs: call, back: true }); if (L === "back") { say("Back to you."); continue } if (!L) return late("vowel");
          ct.vowels++; bank[0] -= VP; hud(); const n = await put(0, L, 0); if (!n) { lost.vow.push(L); return "lost" } lots(S, 0, n); say(thereAre(L, n) + (rem(true).length ? n > 2 ? " Look at that board!" : "" : " No more vowels."), "olive", n > 2 ? "happy" : "calm"); continue
        }
        if (act === "wild") { S.wild[0] = 0; r = Z.pend = { x: Z.lastV, v: Z.lastV, i: -1, c: ["#ffffff", "#c81f45"] }; Z.lastV = 0; save(); hud(); say(`Wild Card: one more consonant at ${money(r.v)}.`) }
        else {
          olive("spin"); ct.spins++; r = throw1(); let f; if (r.bad) { lost.bust++; r.x === "B" ? f = fall(0) : save(1) } else { Z.pend = r; save() } await roll1(0, r);
          if (r.x === "B") { await bankrupt1("bust", f.took); await bust(0, f); return "gone" } if (r.x === "L") { await lose1(); await loseTurn(S, 0); return "gone" } say(landing(r) || "Call a consonant.", "olive", LAND[r.x] || r.v >= 2500 ? "wow" : "calm"); await landed(S, 0, r)
        }
      }
      const wild = r.i < 0, L = await pad("cons", used, { secs: call, tag: tag(r.v, r.c) }); if (!L) return late("letter"); if (!wild) Z.lastV = r.v; const n = await put(0, L, r.v, r); if (!n) { ct.wasted++; lost.cons.push(L); return "lost" }
      if (r.i === 0) stub("top"); if (["WILD", "PRIZE", "MIL"].includes(r.x)) { await wait(1200); continue } say(`${thereAre(L, n)} ${money(n * r.v)}.`, "olive", n * r.v >= 1500 ? "happy" : "calm")
    }
  };
  /* While a rival plays: their face and the letter they call, a way to jump ahead, and a way to call it from the sidelines. The
     buttons stay where they are and only the face changes, so a tap is never lost to a redraw. */
  const watch = (L = "") => {
    if (skip) return; const who = `${CAST.face(S.who[turn], "calm", { id: "w" })}${L ? `<b class="pop">${L}</b>` : ""}`, at = P.querySelector(".side .bighead"), kn = P.querySelector("[data-know]"); if (at && !kn === !side.open) { at.innerHTML = who; if (kn) kn.textContent = want ? "One second..." : "I know it"; return }
    panel(`<div class="side"><span class="bighead sm">${who}</span>${side.open ? `<button class="btn pri" type="button" data-know="1">${want ? "One second..." : "I know it"}</button>` : ""}<button class="btn ghost solid" type="button" data-skip="1">Skip to my turn</button></div>`, "bare"); P.onclick = e => { if (e.target.closest("[data-skip]")) { fast = skip = true; news.push(""); say("Skipping ahead..."); P.replaceChildren() } const b = e.target.closest("[data-know]"); if (b && !want) { want = true; side.seen = B.shown(); b.textContent = "One second..."; snd.buzz() } }
  };
  const sideline = async () => {
    if (!want || skip) return; want = false; say(`Go on, then, just between us. ${fillIn(p)}`); const q = await answer(p, { secs: solveSecs(), back: true, peek: true, whole: true }); if (q.back) { watch(); return } side.open = false;
    if (q.ok) { side.ok = true; side.turn = turns; ST.side = (ST.side || 0) + 1; saveST(); stub("side"); if (side.seen <= .5) stamp(p); say("That's it! Keep a straight face.", "olive", "happy"); snd.small() } else { snd.no(); say("Not that one. Eyes back on the board.", "olive", "oops") } save(); await fx("side", 1100); watch()
  };
  const pickL = (w, c, f) => { const inP = [...FREQ].filter(x => c.includes(x)), no = [...FREQ].filter(x => !used.has(x) && !c.includes(x)); return R() < f.hit && inP.length || !no.length ? inP[Math.floor(R() * R() * inP.length)] : no[Math.floor(R() * R() * Math.min(8, no.length))] };
  const rival = async w => {
    const f = foe(S, w); watch(); tell(S, w, `${nm(S, w)}'s turn.`); await wait(450);
    for (let i = 0; i < 14; i++) {
      save(); await sideline(); const c = rem(false), v = rem(true); watch();
      if (B.shown() >= f.solve || !c.length && (!v.length || bank[w] < VP)) { say(`${nm(S, w)}: "I'd like to solve."`, S.who[w], "think"); await wait(1100); await sideline(); if (R() < f.sure || !c.length && !v.length) return "win"; how = "couldn't solve it"; save(1); snd.no(); tell(S, w, `${nm(S, w)} doesn't have it.`, "miss", "oops"); return "lost" }
      if (v.length && bank[w] >= VP && (R() < f.vowel || !c.length)) { const no = [...VOW].filter(x => !used.has(x) && !v.includes(x)), L = R() < .9 || !no.length ? any(v) : any(no); watch(L); say(`${nm(S, w)} buys ${"AEIO".includes(L) ? "an" : "a"} ${L}.`, S.who[w], "think"); await wait(450); bank[w] -= VP; hud(); if (!await put(w, L, 0)) return "lost"; await wait(250); continue }
      if (!c.length) continue;
      say(`${nm(S, w)} spins.`, S.who[w]); const r = throw1(); let b; if (r.x === "B") b = fall(w); else if (r.bad) save(1); await roll1(w, r, 1400);
      if (r.x === "B") { how = "hit Bankrupt"; tell(S, w, `${nm(S, w)} hits Bankrupt.`, "bust", "oops"); await bust(w, b); return "lost" } if (r.bad) { how = "landed on Lose a Turn"; tell(S, w, `${nm(S, w)} loses a turn.`, "", "oops"); await loseTurn(S, w); return "lost" }
      await landed(S, w, r); await sideline(); const L = pickL(w, rem(false), f); watch(L); say(`${money(r.v)}. "${L}, please."`, S.who[w]); await wait(480); const n = await put(w, L, r.v, r); if (!n) return "lost";
      if (!["WILD", "PRIZE", "MIL"].includes(r.x) && n * r.v >= 1500) tell(S, w, `${thereAre(L, n)} ${money(n * r.v)}.`, "up", "happy"); Z.offer = null; if (r.x === "EXP") { lay[r.i] = 700; wheel.draw(lay) } if (r.x === "MYS" && R() < f.flip && !await flip(w, r.i, n)) return "lost"; await wait(420)
    }
    how = "ran out of time"; return "lost"
  };
  /* The bell, the final spin, and letters at a set price */
  const speed = async () => {
    if (Z.val == null) {
      skip = fast = false; panel(""); snd.bell(); rig.win(); say("The bell! Time is short, so here comes the final spin.", "olive", "wow"); hud(); await splash("<b>Final spin</b>", { bg: GC[0], ink: GC[1], ms: 1000, k: "bell" });
      if (turn === 0) { say("Your spin sets the price for every consonant."); await ask('<div class="acts"><button class="btn pri" type="button" data-v="spin">Final spin</button></div>', { cls: "bare", wheel: true }) } else say(`${nm(S, turn)} takes the final spin.`, S.who[turn]);
      const go = []; do go.push(throw1()); while (typeof go[go.length - 1].x !== "number"); const r = go[go.length - 1]; Z.val = r.v + 1000; Z.peg = r.peg; save();
      for (const x of go) { await roll1(turn, x, 2200); if (x !== r) { say("No good. Again.", "olive", "oops"); await wait(700); wheel.unlit() } } await landed(S, turn, r); say(`${money(r.v)} plus $1,000: ${money(Z.val)} for every consonant. Vowels are free.`); await next("Start the speed round", `<div class="mid price"><span class="big">${money(Z.val)}</span><p class="hint">Call a letter. If it's there, solve or pass.</p></div>`)
    }
    const val = Z.val; NOW = { k: "bell", foes: N - 1 }; while (true) {
      if (!turn) skip = false; fast = skip; hud(); wheel.unlit(); save(); const c = rem(false), v = rem(true);
      if (turn === 0) {
        if (!Z.know && (c.length || v.length)) { say("Call any letter."); const L = await pad("any", used, { secs: call ? Math.max(5, call - 3) : 0, tag: tag(val, GC, "a consonant") }); if (!L) { snd.no(); mood(S, 0, "oops"); say("Too slow. Next player.", "olive", "oops"); await read(); turn = 1; continue } if (!await put(0, L, VOW.includes(L) ? 0 : val)) { await read(); turn = 1; continue } Z.know = 1; save() }
        Z.seenAt = B.shown(); say("Quick: do you know it?"); const g = await ask('<div class="mid"><span class="big" id="clkN"></span></div><div class="row"><button class="btn pri" type="button" data-v="y">I know it</button><button class="btn" type="button" data-v="n">Pass</button></div>', { secs: SET.call ? 5 : 0 });
        if (g === "y") { say(fillIn(p)); const j = judged(await answer(p, { secs: Math.max(12, solveSecs()), whole: true, open: () => { Z.out = 1; save() } })); Z.out = 0; if (j === "win") return 0; if (j === "spoiled") return 1; Z.know = 0; turn = 1; save(); await read(); continue } Z.know = 0
      } else {
        const w = turn, f = foe(S, w); watch(); await sideline(); if (c.length || v.length) { const L = c.length && (R() < .85 || !v.length) ? pickL(w, c, f) : any(v); watch(L); say(`${nm(S, w)}: "${L}."`, S.who[w]); await wait(900); if (!await put(w, L, VOW.includes(L) ? 0 : val)) { await wait(900); turn = (turn + 1) % N; continue } await wait(600) }
        if (B.shown() >= f.solve - .06 || !rem(false).length && !rem(true).length) { say(`${nm(S, w)} goes for it...`, S.who[w], "think"); await wait(900); await sideline(); if (R() < f.sure || !rem(false).length) return w; snd.no(); tell(S, w, `${nm(S, w)} misses.`, "miss", "oops"); await wait(600) } else { say(`${nm(S, w)} passes.`, S.who[w]); await wait(800) }
      }
      turn = (turn + 1) % N
    }
  };

  B.set(p, Z.used); scene("wheel"); wheel.draw(lay); hud(true); if (Z.out) win = 1;
  while (win < 0) {
    if (!turn) { if (skip) say(`${news.filter(Boolean).join(" ")} Your turn.`.trim()); skip = false } fast = skip; hud(); if (Z.val != null || k === "r5" || k === "r4" && turns >= bell) { win = await speed(); break }
    const w = turn, had = bank[w]; how = ""; const r = w ? await rival(w) : await mine(); if (r === "win") { win = w; break } if (r === "spoiled") { win = 1; break }
    if (!w) news.length = 0; else if (skip) news.push(`${nm(S, w)} ${bank[w] > had ? `made ${money(bank[w] - had)}, then ` : ""}${how}.`); turn = (turn + 1) % N; turns++; Z.lastV = Z.ride = Z.know = 0; Z.pend = Z.offer = null; if (r === "lost" && !w) await read(); else await wait(650)
  }
  fast = false; wheel.unlit(); GOT = ""; const secs = Math.round((Date.now() - t0) / 1e3); S.time += secs; catStat(p, win === 0); turn = win; const seen = win ? 0 : Z.seenAt, { wasted, spins, vowels, busts, worst, top, clocked } = ct;
  B.win(); const trip = k === "r3" ? S.trip : null, tv = trip ? trip.v : 0, sum = bank[win] + prize[win] + tv, cash = Math.max(1000, sum), had = bank[0]; S.tot[win] += cash; if (mil[win]) S.mil[win] = 1; pods({ ...S, turn: win });
  const out = { win: win === 0, w: win, cash: win ? 0 : cash, seen, wasted, spins, vowels, busts, worst, top, secs, clocked, rang: Z.val != null, risk: risk(layout(k, { o: S.order2 })), lost, used: [...used] }, sharp = flawless(out) && spins > 1, cards = (prize[win] ? `<div class="gift">${CAST.piece("prize")}<b>${money(prize[win])}</b>prize</div>` : "") + (trip ? CAST.postcard(trip.i, `${cap(trip.n)}, ${money(tv)}`) : ""), more = S.plan?.slice(S.i + 1).some(x => x[0] === "r");
  if (!win) { solved(S, p, seen); tenth1(); stub("first"); if (sharp) stub("clean"); if (worst >= 3000) stub("back"); S.big = !S.big || cash > S.big.cash ? { cash, t: full(p), seen } : S.big; say(`You solved it: ${full(p)}.`, "olive", "happy"); out.show = { mood: "happy", count: cash, sub: trip ? `${praise(seen)} Pack your bags!` : praise(seen) + (sum < 1000 ? least : ""), mark: mark(seen, sharp), cards, extra: quip(S) } }
  else { snd.small(); mood(S, win, "happy", 4000); say(`${nm(S, win)} solves it: ${full(p)}.${quote(S, win, "win", 1)}`, S.who[win], "happy"); out.show = { w: win, mood: "happy", count: cash, sub: side.ok ? `You called it from the sidelines with ${share(side.seen)} up${turns > side.turn ? `, ${plural(turns - side.turn, "turn")} earlier` : ""}` : `${esc(nm(S, win))} got there first.${had >= 500 ? ` You had ${money(had)} up.` : ""}${more ? had >= 500 ? " The next board starts fresh." : " New board, clean slate." : ""}`, mark: side.ok ? "Called it" : "", cards } }
  if (!win || clocked > 1) coach(S, p, { ...out, win: !win }); S.start = (S.order + 1) % N; return out
}

/* ---------- the speed round alone: one price, one clock ---------- */
/* Log: capitals are letters called, 8 a wrong solve, then 9 or 5 and the time left in tenths. */
const SPEED = 45;
async function speedSolo(S, p, m = {}) {
  const sp = rng(S.seed + ":spin:" + (m.key ?? "sp")), lay = layout("r4", { plain: 1 }), g = gen; let r, bank = 0, log = "", won = false, seen = 0, gone = S.part?.run; const used = new Set(), t0 = Date.now(); light(4); NOW = { k: "speed" };
  B.set(p); scene("wheel"); wheel.draw(lay); pods({ ...S, bank: [0], turn: 0 }); say(gone ? "Welcome back. You left with the clock running." : `One final spin sets the price. Then you have ${SPEED} seconds, and the clock only waits while you answer.`); if (!gone) await ask('<div class="acts"><button class="btn pri" type="button" data-v="spin">Final spin</button></div>', { cls: "bare", wheel: true });
  do { const peg = Math.floor(sp() * 72), i = Math.floor(peg / 3); if (!gone) await wheel.spin(peg, 2400); r = { peg, x: lay[i], v: worth(lay[i]), i, c: wedge(lay[i], i) }; if (typeof r.x !== "number" && !gone) { snd.land(); say("No good. Again.", "olive", "oops"); await wait(500) } } while (typeof r.x !== "number");
  const val = r.x + 1000; let c = null, end = null;
  if (!gone) {
    await landed(S, 0, r); say(`${money(r.x)} plus $1,000 for every consonant. Vowels are free. Call what you're sure of, then solve.`); await next(`Start the ${SPEED} seconds`, `<div class="mid price"><span class="big">${money(val)}</span><p class="hint">for every consonant, and $100 for every second left when you solve</p></div>`); if (kept1(S)) { S.part = { run: 1 }; keep(S); LIVE = GONE } c = Clock(SPEED, () => end?.(null)); wheel.unlit(); say("Go! Call letters, then solve.", "olive", "happy");
    while (c.left > 0) {
      GOT = [...used].filter(x => p.t.includes(x)).join("");
      const x = await new Promise(res => { panel(tag(val, GC, "a consonant") + padHTML("any", used) + '<button class="btn pri wide" type="button" data-v="solve">Solve</button>'); let d = 0; const f = v => { if (d || g !== gen) return; d = 1; end = null; P.onclick = null; keyH = null; res(v) }; end = f; P.onclick = e => { const b = e.target.closest("[data-v]"); if (b && !b.disabled) f(b.dataset.v) }; keyH = k => { const b = P.querySelector(`[data-v="${k}"]`); if (b && !b.disabled) f(k) }; c.go() }); if (!x) break;
      if (x === "solve") { seen = B.shown(); c.hold(); const line = () => `Your ${plural(Math.ceil(c.left), "second")} will wait. ${fillIn(p)}`; say(line()); const w0 = c.left, a = await answer(p, { secs: Math.max(3, Math.min(c.left, solveSecs())), back: true, whole: true, line }); c.left = Math.max(.1, w0 - (a.back || a.ok ? 1 : 0)); if (a.back) { say("Go on. Call letters, or solve."); continue } ST.solve[0]++; if (a.ok) { ST.solve[1]++; ST.solve[2] += seen; saveST(); won = true; break } saveST(); log += "8"; snd.no(); mood(S, 0, "oops"); if (a.spoiled) break; say("Not that. Five seconds gone, keep going.", "olive", "oops"); if (c.left <= 5) break; c.cut(5); continue }
      log += x; const n = used.has(x) ? 0 : count(p.t, x); used.add(x); ST.calls[0]++;
      if (n) { ST.calls[1]++; snd.ding(); B.hidden().filter(i => p.t[i] === x).forEach(i => B.turn(i)); if (!VOW.includes(x)) { bank += n * val; plus(0, "+" + money(n * val)) } pods({ ...S, bank: [bank], turn: 0 }, true); say(thereAre(x, n)) } else { P.querySelector(`[data-v="${x}"]`)?.classList.add("nope"); snd.no(); say(`No ${x}. Four seconds gone.`, "olive", "oops"); if (c.left <= 4) break; c.cut(4) }
      if (!B.hidden().length) say("Every letter is up. Solve it!", "olive", "wow")
    }
  }
  LIVE = null; GOT = ""; const left = won ? tenth(c.left) : 0, cash = won ? Math.max(1000, bank) + 100 * Math.floor(left) : 0; c?.off(); log += (won ? "9" : "5") + Math.round(left * 10).toString(36).padStart(2, "0"); catStat(p, won); S.tot[0] += cash; S.time += Math.round((Date.now() - t0) / 1e3); pods({ ...S, turn: 0 }); const out = { log, win: won, cash, left, seen };
  B.stop(); if (won) { B.win(); solved(S, p, seen); stub("speed"); say(`Solved it: ${full(p)}.`, "olive", "happy"); out.show = { mood: "happy", count: cash, sub: `With ${Math.floor(left)} seconds to spare`, mark: left >= 20 ? "Lightning" : "" } }
  else { B.all(); snd.no(); mood(S, 0, "oops", 4000); say(gone ? "You left with the clock running, so this one counts as a miss." : `Time. It was ${full(p)}.`, "olive", "oops"); out.show = { mood: "oops", head: "It got away", sub: full(p) }; S.notes.push(["speed", 6, `The speed round got away on ${full(p)}. Call the letters you're sure of first; the clock is dearer than the money.`]) }
  return out
}

/* ---------- Name it early ---------- */
/* Start with some of the letters. Log: extra letters bought, wrong answers, solved or not. o.tick is told the money so far. */
const early1 = (top, extra, wrong) => Math.max(top / 10, top - extra * top / 10 - wrong * top / 5);
const opening = l => [.33, .33, .15, .1][l] ?? .15;
async function early(S, list, o = {}) {
  const top = o.top || 1000, part = S.part, was = part?.was ?? S.tot[0]; let log = part?.log || "", won = [...log].filter((x, i) => i % 3 === 2 && x === "1").length; light(3); NOW = { k: "early" };
  for (let i = log.length / 3; i < list.length; i++) {
    const p = list[i]; B.set(p); scene("spot"); pods({ ...S, turn: 0 }); const ord = shuf(B.hidden(), o.seed ? rng(o.seed + i) : Math.random), th = o.blank ? 0 : Math.max(1, Math.round(ord.length * opening(o.l ?? SET.diff))), pick = part && i === part.log.length / 3 ? part : {}; let x = pick.x || 0, w = pick.w || 0, done = 0; ord.slice(0, th + x).forEach(j => B.vis.add(j)); B.paint();
    const v = () => early1(top, x, w), save = gone => { if (kept1(S)) { S.part = { log, x, w, was, gone }; keep(S) } }; if (pick.gone) { w++; done = -1; B.all(); say(`You'd already seen this one: ${full(p)}.`) } else save();
    while (!done) {
      const more = v() > top / 10 && th + x < ord.length - 1; say(`Puzzle ${i + 1} of ${list.length}. ` + (!more ? "That's as low as it goes. Solve it, or give up." : once("square") ? "Letters come up one square at a time here, so one you can see may be hiding elsewhere, too." : i ? "Solve now, or pay for another letter." : "There's no clock until you tap Solve."));
      const a = await ask(`<div class="mid"><span class="big huge">${money(v())}</span><p class="hint">if you solve it right now</p></div><div class="row"><button class="btn pri" type="button" data-v="s">Solve</button><button class="btn" type="button" data-v="m" ${more ? "" : "disabled"}>One more letter<small>${more ? "costs " + money(top / 10) : "none left to buy"}</small></button><button class="btn ghost giveup" type="button" data-v="x">Give up</button></div>`, { cls: "open" });
      if (a === "m") { B.open(ord[th + x]); x++; save(); continue } if (a === "x") { B.all(); say(`It was ${full(p)}.`, "olive", "oops"); done = -1; break }
      const s = B.shown(), had = v(); say(fillIn(p)); const r = await answer(p, { secs: solveSecs(), back: true, open: () => save(1) }); if (r.back) continue; ST.solve[0]++;
      if (r.ok) { ST.solve[1]++; ST.solve[2] += s; done = 1; won++; S.tot[0] += v(); B.win(); quiet(); rig.win(); snd.win(); mood(S, 0, "happy"); plus(0, "+" + money(v())); if (p.words) stub("cross"); if (s <= .5) { stub("half"); stamp(p) } say(`Yes! ${money(v())}, with ${share(s)} up.`, "olive", "happy") }
      else { snd.no(); mood(S, 0, "oops"); w++; if (r.spoiled) { done = -1; say(`It was ${full(p)}.`, "olive", "oops") } else { save(); say(`${r.timeout ? "The clock won that one, not the puzzle." : "Not it."} ${had > v() ? `That cost you ${money(had - v())}.` : `It's still worth ${money(v())}.`}`, "olive", "oops"); await read() } } saveST()
    }
    log += Math.min(35, x).toString(36) + Math.min(35, w).toString(36) + (done > 0 ? "1" : "0"); catStat(p, done > 0); if (kept1(S)) { S.part = { log, was }; keep(S) } pods({ ...S, turn: 0 }); o.tick?.(S.tot[0] - was);
    if (i < list.length - 1) await tableau(S, done > 0 ? { count: v(), sub: full(p) } : { mood: "oops", head: "Next time", sub: full(p) }, "Next puzzle")
  }
  const m = S.tot[0] - was; return { log, won, cash: m, show: { mood: won ? "happy" : "oops", ...(m ? { count: m } : { head: "Not this time" }), sub: won ? `${won} of ${list.length} named early` : "Those were stubborn. Buy a letter or two sooner." } }
}

/* ---------- Call your shot ---------- */
/* An empty board. Bid how many letters you need, then answer in fifteen seconds. An answer that fits but isn't it gets
   one more try at half pay. Log: bid, then 1 right, 2 right on the second try or 0 wrong, then tenths of a second left. */
const BIDS = [[8, 500], [6, 1000], [4, 2000], [3, 3500], [2, 6000]], bidVal = (n, r) => BIDS.find(b => b[0] === n)[1] / (r === "2" ? 2 : 1);
async function shot(S, list, o = {}) {
  const part = S.part, was = part?.was ?? S.tot[0], them = i => { const l = o.them?.log.slice(4 * i, 4 * i + 2); return l ? `<div class="quip">${CAST.face(o.them.look, l[1] === "0" ? "oops" : "happy", { id: "th" })}<span>${esc(o.them.name)} bid ${NUM[+l[0]]} and ${["missed it", "got it", "got it on the second try"][+l[1]]}.</span></div>` : "" };
  let log = part?.log || "", won = [...log].filter((x, i) => i % 4 === 1 && x !== "0").length; if (part?.bid) log += part.bid + "000"; light(4); NOW = { k: "shot" };
  for (let i = log.length / 4; i < list.length; i++) {
    const p = list[i]; B.set(p); scene("spot"); pods({ ...S, turn: 0 }); const ord = shuf(B.hidden(), o.seed ? rng(o.seed + i) : Math.random), save = bid => { if (kept1(S)) { S.part = { log, bid, was }; keep(S) } }; save(0);
    say(`Puzzle ${i + 1} of ${list.length}. How many letters do you need?`, "olive", "think"); const n = +await ask(`<div class="bids">${BIDS.map(([k, v]) => `<button class="btn" type="button" data-v="${k}"><b>${k}</b><small>${money(v)}</small></button>`).join("")}</div><p class="hint">Fewer letters, more money. Then you get fifteen seconds to answer.</p>`);
    save(n); if (kept1(S)) LIVE = GONE; panel(`<div class="mid"><span class="big">${cap(NUM[n])} letters</span><p class="hint">for ${money(bidVal(n))}</p></div>`, "open"); say(`${cap(NUM[n])} it is. Here they come.`, "olive", "wow"); for (const j of ord.slice(0, n)) { await wait(260); B.open(j) } await wait(350);
    say(fillIn(p)); const a = await answer(p, { secs: 15, second: "That fits, but it isn't it. One more try, for half." }), left = tenth(Math.min(15, a.left)), r = a.ok ? a.two ? "2" : "1" : "0", v = a.ok ? bidVal(n, r) : 0; LIVE = null; log += n + r + Math.round(left * 10).toString(36).padStart(2, "0"); catStat(p, a.ok); ST.solve[0]++;
    if (a.ok) { ST.solve[1]++; ST.solve[2] += n / ord.length; won++; S.tot[0] += v; B.win(); solved(S, p, n / ord.length); plus(0, "+" + money(v)); if (n <= 3 && r === "1") stub("shot"); say(`${r === "1" ? "Called it!" : "Got there!"} ${money(v)}.`, "olive", "happy") } else { B.all(); snd.no(); mood(S, 0, "oops"); say(`It was ${full(p)}.`, "olive", "oops") } saveST(); o.tick?.(S.tot[0] - was); if (kept1(S)) { S.part = { log, was }; keep(S) } pods({ ...S, turn: 0 });
    if (i < list.length - 1) await tableau(S, { ...(a.ok ? { count: v, sub: `on ${NUM[n]} letters${r === "2" ? ", second try" : ""}`, mark: n <= 3 && r === "1" ? "Called it" : "" } : { mood: "oops", head: "No pay", sub: full(p) }), extra: them(i) }, "Next puzzle")
  }
  const m = S.tot[0] - was; return { log, won, cash: m, show: { mood: won ? "happy" : "oops", ...(m ? { count: m } : { head: "No pay tonight" }), sub: `${won} of ${list.length} called`, extra: them(list.length - 1) } }
}

/* ---------- bonus round ---------- */
/* Log: category, four letters, solved or not, time left in tenths. */
const given = a => `<div class="given">${a.map(l => `<i class="${l ? l === "A?" ? "e" : "" : "e"}">${l}</i>`).join("")}</div>`;
/* Choosing letters: tap them, or say them one at a time or all in one breath. used is what's gone already. */
const seats1 = (got, need) => () => given(Array.from({ length: need + 1 }, (_, i) => got[i] || (i < need ? "" : "A?"))), goRow = go => `<div class="row"><button class="btn ghost" data-v="redo" type="button">Pick again</button><button class="btn pri" data-v="go" type="button">${go}</button></div>`;
async function pick4(got, need, line, vowel, save) {
  const used = new Set("RSTLNE" + got.join("")), seats = seats1(got, need), take = L => { if (used.has(L) || VOW.includes(L) !== (got.length === need)) return; got.push(L); used.add(L) }; GOT = "";
  while (got.length < need + 1) { const v = got.length === need; say(v ? vowel : line(need - got.length)); const [L, more = ""] = (await ask(seats() + padHTML(v ? "vow" : "cons", used, "", 1) + cmdBox(v ? "Say: A as in apple" : got.length ? eg("cons", used) : "Say them all: D, M, C and A"), { parse: heardFew })).split(":"); take(L); for (const x of [...more].sort((a, b) => VOW.includes(a) - VOW.includes(b))) if (got.length <= need) take(x); save() }
}
/* The bonus is the hardest thing in the building, so solving it gets more than a number */
const cheer2 = (left, secs) => { const n = Math.floor(left), t = n < 1 ? "At the very last tick" : `With ${NUM[n] || n} second${n > 1 ? "s" : ""} to spare`; return secs <= 12 ? left >= 7 ? `${t}. That's ice water in the veins.` : left >= 3 ? `${t}! Do exactly that on the night.` : `${t}! Nothing like it, is there?` : secs - left <= 10 ? `${t}. You'd have made it on the real clock, too!` : `${t}. That's the hardest puzzle in the building, and you read it.` };
async function bonus(S, trio, o = {}) {
  const chal = S.mode !== "full", part = S.part || {}, save = kept1(S) ? x => { S.part = { ...S.part, ...x }; keep(S) } : () => { }, H = { ...S, names: [S.names[0]], who: [S.who[0]] }; light(5); NOW = { k: "bonus" }; pods({ ...H, turn: 0 }); scene("spot"); let ci = part.ci, prize = part.prize || 0;
  if (ci == null) { sign("PICK ONE", "Three categories"); say("Pick a category."); ci = +await ask(`<div class="picks">${trio.map((b, i) => `<button class="btn" type="button" data-v="${i}">${esc(b.c)}</button>`).join("")}</div>`); save({ ci, got: "" }) }
  const p = trio[ci]; let got = [...(part.got || "")];
  if (!chal && !prize) {
    sign(p.c, "Your category"); scene("wheel"); wheel.draw(ENV); say(S.mil[0] ? "You brought the Million wedge, so one of these envelopes could hold $1,000,000. Spin!" : "Spin for your envelope. It stays sealed until the end."); await ask('<div class="acts"><button class="btn pri" type="button" data-v="spin">Spin</button></div>', { cls: "bare", wheel: true }); const peg = Math.floor(Math.random() * 72); prize = any([40000, 40000, 40000, 45000, 45000, 50000, 50000, 55000, 60000, 75000, 100000]); if (S.mil[0] && Math.random() < 1 / 24) prize = 1e6;
    save({ prize }); await wheel.spin(peg, 2600); snd.land(); wheel.light(peg); await fx("env", 900); scene("spot")
  }
  B.set(p, part.up ? "RSTLNE" : ""); if (!part.up) { panel(`<div class="mid">${given([..."RSTLNE"])}<p class="hint">Everyone gets these six.</p></div>`, "open"); say("Here come R, S, T, L, N and E."); await wait(600); for (const L of "RSTLNE") if (B.hidden().some(i => p.t[i] === L)) await B.hit(L); save({ up: 1 }) }
  const need = S.wild[0] && !chal ? 4 : 3, seats = seats1(got, need);
  const secs = o.secs || (chal ? 10 : SET.bon), slow = !chal && !SET.call, often = () => SET.ans === "aloud" ? "Guess out loud as often as you like." : "Guess as often as you like.", shout = () => `${SET.ans === "type" ? "Type" : "Say"} it! ${often()}`, go1 = () => { save({ run: 1 }); if (kept1(S)) LIVE = GONE }; let a = { left: 0 }, hits = 0;
  if (part.ok != null) a = { ok: !!part.ok, left: part.left, spoiled: part.spoiled };
  if (!part.run) {
    if (!part.shown) do { await pick4(got, need, n => `${need === 4 && !got.length ? "Your Wild Card adds one. " : ""}Pick ${NUM[n]} ${got.length ? "more " : ""}consonant${n > 1 ? "s" : ""}.`, "And one vowel.", () => save({ got: got.join("") })); say(`${got.slice(0, -1).join(", ")} and ${got[need]}. Ready?`, "olive", "wow") }
    while (await ask(`<div class="mid">${seats()}<p class="hint">${slow ? "Then you start the clock." : `The ${secs} seconds start as soon as they're up.`} ${often()}${chal && S.mode !== "drill" ? " $5,000, plus $500 for every second left." : ""}</p></div>${goRow("Turn them over")}`) === "redo" && (got.length = 0, save({ got: "" }), true)); save({ got: got.join("") }); slow ? save({ shown: 1 }) : go1();
    panel(`<div class="mid">${seats()}</div>`, "open"); if (part.shown) { got.forEach(L => B.hidden().filter(j => p.t[j] === L).forEach(j => B.turn(j))); hits = got.filter(L => count(p.t, L)).length } else for (const L of got) if (count(p.t, L)) { hits++; snd.ding(); await B.hit(L) } if (!hits) { snd.no(); say("None of them. You've still got this.", "olive", "oops") } await wait(hits ? 350 : 900); if (!B.hidden().length) { say("That's every letter! You turned over the whole thing.", "olive", "wow"); await wait(900) } else { if (slow) { if (part.shown) say("Your letters are up. Start the clock when you're ready."); await next("Start the clock") } go1(); say(shout(), "olive", "happy"); mood(H, 0, "think", 0) } a = await answer(p, { secs, multi: true, whole: true, line: shout, open: () => save({ ok: 0, left: 0, spoiled: 1 }) }); save({ ok: a.ok ? 1 : 0, left: a.left, spoiled: a.spoiled ? 1 : 0 })
  }
  LIVE = null; step("bonus"); const left = tenth(Math.min(secs, a.left)), seen = B.shown(); if (a.ok) S.notes?.push(["bonus", 9, `${p.t}, with ${left < 1 ? "no time" : plural2(Math.floor(left), "second")} to spare. Do exactly that on the night.`]); if (part.ok == null) { ST.bonus[0]++; if (a.ok) ST.bonus[1]++; saveST(); catStat(p, a.ok) } const gone = part.run && part.ok == null, log = ci + got.join("").toLowerCase() + (a.ok ? "1" : "0") + Math.round(left * 10).toString(36).padStart(2, "0"); let cash = 0; const out = { log, win: !!a.ok, left, hits };
  if (a.ok) { B.win(); snd.win(); rig.win(); party(70, 1); quiet(); mood(H, 0, "happy", 5000); stub("bonus"); if (left >= 5) stub("cool"); if (seen <= .5) stamp(p) } else { B.all(); snd.no(); mood(H, 0, "oops", 3000) }
  if (chal) { cash = out.cash = a.ok ? 5000 + 500 * Math.floor(left) : 0; S.tot[0] += cash; pods({ ...H, tot: S.tot, turn: 0 }); say(a.ok ? `Solved it: ${p.t}!` : gone ? "You left with the clock running, so this one counts as a miss." : `${a.spoiled ? "" : "Time. "}It was ${p.t}.`, "olive", a.ok ? "happy" : "oops"); out.show = a.ok ? { mood: "happy", count: cash, sub: cheer2(left, secs), mark: left >= 7 ? "Ice water" : "" } : { mood: "oops", head: "So close!", sub: `${p.t}. ${a.spoiled || secs > 12 ? "You'll see the next one sooner." : `${cap(NUM[secs] || String(secs))} seconds is short for everybody.`}` } }
  else {
    say(a.ok ? "You got it! Now, what's in the envelope?" : `${gone ? "You left with the clock running." : a.spoiled ? "Next time." : "Time."} It was ${p.t}. Let's see what you were playing for.`, "olive", a.ok ? "happy" : "oops"); await next("Open the envelope", `<div class="mid">${CAST.envelope("", "").replace('class="env"', 'class="env shut"')}</div>`); S.bonusFor = prize; S.bonusOk = !!a.ok; S.bonusLeft = left; S.bonusPrac = !!o.practice; if (a.ok && !o.practice) S.tot[0] += prize; await prop(CAST.envelope(money(prize), a.ok ? o.practice ? "in practice money" : "all yours" : "next time"), "open", 2100); if (a.ok) { snd.win(); rig.win(); party(80, 1) } else snd.lose();
    pods({ ...H, tot: S.tot, turn: 0 }); const mil1 = S.mil[0] && prize < 1e6; say(a.ok ? `${money(prize)}${o.practice ? " in practice money" : ""}!${mil1 ? " The million was in another one." : ""}` : `It held ${money(prize)}${mil1 ? ", and the million was in another one" : ""}. Next time.`, "olive", a.ok ? "happy" : "calm"); out.show = { mood: a.ok ? "happy" : "oops", ...(a.ok ? { count: prize } : { head: money(prize) }), sub: a.ok ? cheer2(left, secs) : `The answer was ${p.t}` }
  }
  return out
}
/* A bet on top of the bonus: nothing, a quarter or half of what you've made. Log: the bet, then a bonus log. */
const BETS = [0, .25, .5], betOn = (tot, k) => Math.round(tot * BETS[k] / 50) * 50;
async function wager(S, list) {
  const tot = S.tot[0]; light(5); if (S.bet == null) { if (tot >= 400) { pods({ ...S, turn: 0 }); scene("spot"); sign("PLACE YOUR BET", "One bonus puzzle"); say(`You have ${money(tot)}. How much of it rides on the bonus?`, "olive", "think"); S.bet = +await ask(`<div class="picks">${BETS.map((x, i) => `<button class="btn" type="button" data-v="${i}">${i ? `Bet ${money(betOn(tot, i))}` : "Keep it all safe"}<small>${i ? "Solve to win it. Miss to lose it." : "Solving still pays the usual $5,000 and up"}</small></button>`).join("")}</div>`) } else S.bet = 0; keep(S) }
  const k = S.bet, b = betOn(tot, k), o = await bonus(S, list); if (b) { S.tot[0] += o.win ? b : -b; o.show = o.win ? { ...o.show, count: o.cash + b, sub: `${money(b)} was riding on it. ${o.show.sub}`, mark: "Bet won" } : { ...o.show, head: "-" + money(b), sub: `There goes the bet. It was ${o.show.sub.split(".")[0]}.` }; pods({ ...S, turn: 0 }); plus(0, (o.win ? "+" : "-") + money(b), !o.win) }
  return { ...o, log: k + o.log }
}
/* Pick four letters once, then five bonus puzzles in a row. Log: the letters, then right or not and tenths left for each. */
async function five(S, list) {
  const part = S.part || {}, was = part.was ?? S.tot[0], save = x => { if (kept1(S)) { S.part = { was, ...x }; keep(S) } }, got = [...(part.got || "")]; let log = part.log || ""; if (part.run) log += "000"; light(5); NOW = { k: "five" }; pods({ ...S, turn: 0 }); scene("spot"); const seats = seats1(got, 3);
  if (!log) {
    sign("FIVE IN A ROW", "One set of letters"); do await pick4(got, 3, n => `Pick ${NUM[n]} ${got.length ? "more " : ""}consonant${n > 1 ? "s" : ""}. They go for all five puzzles.`, "And one vowel, for all five.", () => save({ got: got.join(""), log }));
    while (say(`${got.slice(0, -1).join(", ")} and ${got[3]}. Ready?`, "olive", "wow"), await ask(`<div class="mid">${seats()}<p class="hint">Ten seconds each, $2,000 a puzzle, plus $200 for every second left.</p></div>${goRow("Start puzzle one")}`) === "redo" && (got.length = 0, true))
  }
  let won = [...log].filter((x, i) => i % 3 === 0 && x === "1").length;
  for (let i = log.length / 3; i < list.length; i++) {
    const p = list[i]; B.set(p); panel(`<div class="mid"><span class="big">${i + 1} of ${list.length}</span>${seats()}</div>`, "open"); say(vary("five", ["Next one.", "Here it is.", "Eyes up.", "Go again."])); save({ got: got.join(""), log, run: 1 }); if (kept1(S)) LIVE = GONE; await wait(500); [..."RSTLNE", ...got].forEach(L => B.hidden().filter(j => p.t[j] === L).forEach(j => B.turn(j))); snd.ding(); await wait(550);
    const a = await answer(p, { secs: 10, multi: true, whole: true, line: 0 }), left = tenth(Math.min(10, a.left)), v = a.ok ? 2000 + 200 * Math.floor(left) : 0; LIVE = null; log += (a.ok ? "1" : "0") + Math.round(left * 10).toString(36).padStart(2, "0"); S.tot[0] += v; ST.bonus[0]++; if (a.ok) { ST.bonus[1]++; won++; B.win(); rig.win(); snd.small(); mood(S, 0, "happy"); plus(0, "+" + money(v)); say(`${p.t}! ${money(v)}.`, "olive", "happy") } else { B.all(); snd.no(); mood(S, 0, "oops"); say(`Time. It was ${p.t}.`, "olive", "oops") } saveST(); catStat(p, a.ok); save({ got: got.join(""), log }); pods({ ...S, turn: 0 }); await fx("five", 1700)
  }
  const m = S.tot[0] - was; if (won === 5) { quiet(); stub("fiver") } return { log: got.join("") + log, won, cash: m, show: { mood: won ? "happy" : "oops", ...(m ? { count: m } : { head: "Five got away" }), sub: `${won} of ${list.length} solved with ${got.join(", ")}`, mark: won === 5 ? "All five" : "" } }
}
