"use strict";
/* Wheel Prep, the welcome: a first visit that starts with one easy puzzle, first steps that add one idea at a time, the
   getting-started film, and help that opens anywhere. */

const HERE = {
  toss: ["Toss-ups.", "The red button wakes up after three letters. Hit it the moment you know the answer. Letters come up one square at a time, so one you can see may be hiding elsewhere, too."],
  bonus: ["The bonus round.", "R, S, T, L, N and E are free. Add three consonants and a vowel, then guess as often as you like until the clock runs out."],
  bell: ["The final spin.", "It set the price of every consonant, and vowels are free. Call one letter a turn. If it's there, solve or pass."],
  speed: ["One price, one clock.", "The spin sets what every consonant pays, and vowels are free. Call letters, then solve. The clock only waits while you answer."],
  early: ["Name it early.", "Every letter you ask for takes money off. A wrong answer costs two letters. There's no clock until you tap Solve. Letters come up one square at a time, so one you can see may be hiding elsewhere, too."],
  shot: ["Call your shot.", "Say how few letters you need: the fewer, the more it pays. Then you have fifteen seconds to answer. Letters come up one square at a time, so one you can see may be hiding elsewhere, too."],
  five: ["Fast Five.", "One set of letters goes for all five puzzles. Ten seconds each, and as many guesses as you like."]
};
/* The usual list. h: what's being played, so the price of a vowel, whose turn it is and what leaving does are right for that game. A part
   without turns at the wheel has rules of its own, in HERE, and needs only the last few of these. */
const OWN1 = h => !!h && !/^(wheel|toss)$/.test(h.k);
const basics = (h, leave = "Leave whenever you like. It saves as you go.") => `<ul class="tips basics">${OWN1(h) ? "" : `<li><b>The wheel.</b> Spin, then call a consonant. You earn that much for every one on the board.</li><li>${h?.vow === 0 ? "<b>Vowels</b> are all up already, so none are for sale." : `<b>Vowels</b> cost ${money(h?.vow || 250)}, and buying one can't go Bankrupt.`}</li>`}<li><b>Solve</b> when you can read it. Type just the missing letters, or tap <b>Say it instead</b>. The money is only yours if you solve.</li>${OWN1(h) ? "" : `<li>${h?.foes ? `<b>Turns.</b> You and ${plural2(h.foes, "rival")} take turns. A miss, a Bankrupt or a Lose a Turn passes the wheel on.` : "<b>The gold lights</b> by your name are your turns. A miss puts one out."}</li><li><b>Bankrupt</b> takes this round's money and a turn. <b>Lose a Turn</b> takes only the turn. Money you've already won is always safe.</li>`}${OWN1(h) || h?.k === "toss" ? "" : "<li><b>The red button.</b> In a toss-up, letters turn over by themselves. Hit it when you know the answer.</li>"}<li><b>Clocks</b> wait while you read this. Too quick? Settings can relax them.</li><li><b>You can't break anything.</b> ${leave}</li></ul>`;
const bigText = () => document.body.classList.toggle("bt", !!SET.big);

/* ---------- the first steps ---------- */
const STEPS = [["wheel", "Your first puzzle", "Two minutes. No clock, no rivals, and help at every step."], ["toss", "Your first toss-ups", "Three slow ones. See it, buzz, type it."], ["bonus", "Your first bonus round", "Pick your letters, with plenty of time to think."], ["me", "Put your face on the podium", "Take a selfie and we'll draw you into the game."], ["daily", "Play today's challenge", "Then send it, and see who takes the day."]];
const step = id => { if (ST.steps[id]) return; ST.steps[id] = 1; saveST(); if (STEPS.every(s => ST.steps[s[0]])) stub("steps") }, nextStep = () => STEPS.find(s => !ST.steps[s[0]]);
/* Somebody who was already playing doesn't need the parts they've done */
if (!NEWBIE && !ST.steps.on) { ST.steps.on = 1; if (ST.solve[0]) ST.steps.wheel = 1; if (ST.toss[0]) ST.steps.toss = 1; if (ST.bonus[0]) ST.steps.bonus = 1; if (ST.days.length) ST.steps.daily = 1; if (ST.steps.wheel) saveST() }
const firstVisit = () => !ST.steps.wheel && !ST.steps.toss && !ST.days.length && !ST.games && !ST.played.length && !mem.get("old", 0) && !mem.get("all", 0);
const doStep = (id, then) => ({ wheel: firstPuzzle, toss: firstToss, bonus: firstBonus, me: () => named(() => room(), 1), daily: () => daily() })[id](then);
function startCard() {
  if (mem.get("old", 0)) return ""; const n = nextStep(); if (!n) return ""; const i = STEPS.filter(s => ST.steps[s[0]]).length, film1 = mem.get("saw", 0) || !firstVisit() ? "" : `<div class="filmcard"><button type="button" id="bFilm"><span class="ff1">${CAST.figure("olive", "happy")}</span><i class="tri"></i><span><b>Meet the game</b><small>A 90-second show with Olive, your host. Sound on!</small></span></button><button class="no" id="bNo" type="button" aria-label="Hide the film">Not now</button></div>`;
  return firstVisit() ? `${film1}${SET.name ? `<p class="hint not1">Playing as ${esc(SET.name)}. <button class="lnk2" id="bNot" type="button">Not ${esc(SET.name)}?</button></p>` : ""}<button class="btn pri" id="bGo" type="button">Start here: your first puzzle<small>${n[2]}</small></button>${ST.steps.me ? "" : `<button class="btn" id="bMe" type="button">Create your player<small>Pick a character, take a selfie, see yourself on stage.</small></button>`}<button class="lnk" id="bAll" type="button">Show me everything else</button>${film1 ? "" : `<button class="lnk" id="bIntro" type="button">Watch the intro</button>`}`
    : `${film1}<div class="stepcard"><div class="stepline"><b>Your first steps</b><span class="bulbs" role="img" aria-label="${i} of 5 done">${STEPS.map((_, k) => `<u class="${k < i ? "lit" : ""}"></u>`).join("")}</span></div><button class="btn pri" id="bGo" type="button">${n[1]}<small>${n[2]}</small></button><p>${i === 4 ? "One more and there's a prize." : "Finish all five for a prize to wear."} <button class="lnk2" id="bOld" type="button">I know my way around</button></p></div>`
}
function wireStart() {
  const on = (id, f) => { const e = $("#" + id); if (e) e.onclick = f }; on("bFilm", () => film()); on("bIntro", () => film()); on("bNo", () => { mem.set("saw", 1); home() }); on("bGo", () => doStep(nextStep()[0])); on("bMe", () => named(() => room(), 1)); on("bNot", () => { SET.name = ""; saveSet(); named(home) }); on("bAll", () => { mem.set("all", 1); home(); $("#mStart").scrollIntoView({ block: "start" }) }); on("bOld", () => { mem.set("old", 1); home() })
}
/* After each first step: a cheer, and one button that leads to the next */
/* dare: what the puzzle made, when it's the one everybody starts with. The other twin gets the same board and the same wheel. */
function stepPage(head, win, text, then, up = true, dare = 0) {
  const n = nextStep(), small = SET.big && lean(); page(head, `<div class="card final${small ? " lean" : ""}"><div class="versus alone small"><div class="w">${up && !small ? CAST.figure("me", "happy") : CAST.face("me", "happy")}</div></div><p class="win">${win}</p><p class="cheer">${text}</p>${then ? `<button class="btn pri" id="sGo" type="button">${esc(then[0])}</button>` : n ? `<button class="btn pri" id="sGo" type="button">Next: ${n[1][0].toLowerCase() + n[1].slice(1)}<small>${n[2]}</small></button>` : ""}${dare ? COPY(by(`Dare ${esc(rival1() || "a friend")} to beat ${money(dare)}`, `Copy a dare for ${esc(rival1() || "a friend")}`), "").replace("btn pri", "btn") : ""}<button class="btn" id="sHome" type="button">Home</button></div>`);
  if (dare) copier(() => `Wheel Prep\nI made ${money(dare)} on my first puzzle. You get the same puzzle and the same wheel. Beat it!\n${HOME_URL}#${encDare(dare)}`);
  if ($("#sGo")) $("#sGo").onclick = then ? then[1] : () => doStep(n[0]); $("#sHome").onclick = home; if (up) { party(60, 1); snd.win() } else snd.ding(); later(gift, 1500)
}
/* The spins of the very first puzzle are picked to be kind: $700, then the top of the wheel, and no Bankrupt for a dozen spins.
   Somebody who has seen its answer gets another puzzle the next time, with the same kind wheel. steps.go: how many they've had.
   steps.first: what the first one made, for a dare. vs: the dare it's played for. */
const OPENERS = ["LADIES AND GENTLEMEN", "ONCE MORE WITH FEELING", "THE SHOW MUST GO ON"];
function firstPuzzle(then, vs) {
  named(async () => {
    const S = blank({ mode: "start", seed: "opening28a", skill: 0 }), g = begin(), w = { plain: 1 }, won1 = ST.steps.wheel, go = ST.steps.go || (won1 ? 1 : 0); await intro(S, go ? "Another puzzle" : "Your first puzzle", "No clock, no rivals", go ? "A brand new board, and I'll be right here." : "Just one puzzle, and I'll be right here. You can't break anything.", { light: 1, lay: layout("r1", w), go: "I'm ready!" }); if (g !== gen) return;
    const o = await soloRound(S, { t: OPENERS[go % 3], c: "Phrase" }, "r1", { ...w, lives: 6, guide: 1, key: "one" }); if (g !== gen) return; if (!go) ST.steps.first ??= o.win ? o.cash : 0; ST.steps.go = go + 1; saveST(); if (o.win) step("wheel"); played(); await tableau(S, o.show, o.win ? "Hooray!" : "Next"); if (g !== gen) return; if (vs) { later(gift, 1500); return openDare(vs) }
    o.win ? stepPage("You did it!", `${money(o.cash)} ${won1 ? "this time" : go ? "on your first solve" : "on your first puzzle"}`, "That's the whole heart of the game: spin, call, buy a vowel, solve. Everything else is a twist on it.", then, true, go ? 0 : o.cash) : stepPage("That's one under your belt", "Now you know how it goes", o.spoiled ? "Thanks for being honest. Once the answer is up, that one's over. There's a fresh board waiting." : "Six turns went by, and the next board is a new one. Want another go?", then || ["Try another one", () => firstPuzzle()], false)
  })
}
function firstToss(then) {
  named(async () => {
    const S = blank({ mode: "start", seed: rnd("s"), skill: 0 }), g = begin(); nowIs("toss"); await intro(S, "Toss-ups", "Three slow ones", "Letters turn over by themselves. The moment you know it, hit the red button, then answer.", { light: 3, art: "toss", go: "Bring them on" }); if (g !== gen) return; let won = 0, hit = 0;
    for (const [i, p] of [["MOVIE NIGHT", "Good Times"], ["BEST FRIENDS", "People"], ["ICE CREAM SUNDAE", "Food & Drink"]].entries()) { say(["Here comes the first one. The button wakes up after three letters.", hit ? "Lovely. Another?" : "Here's another.", "Last one. Trust your eyes."][i], "olive", "happy"); const r = await toss(S, { t: p[0], c: p[1] }, { val: 1000, lesson: 1, rev: 900, tip: "The button wakes up after three letters." }); if (g !== gen) return; hit = r.who === 0; if (hit) { won++; S.tot[0] += 1000 } pods({ ...S, turn: 0 }); await fx("first", 2700); if (g !== gen) return }
    step("toss"); played(); stepPage(won ? "Look at that thumb!" : "Now you've met them", won ? `${cap(NUM[won])} out of three` : "They're quick, aren't they?", "In a real dash they come a little faster, and you get one guess each. The clock stops while you type.", then, won > 1)
  })
}
function firstBonus(then) {
  named(async () => {
    const S = blank({ mode: "start", seed: rnd("s"), skill: 0 }), g = begin(); nowIs("bonus"); await intro(S, "Bonus round", "One puzzle, big money", "You get R, S, T, L, N and E for free. Then you add three consonants and a vowel, and solve it.", { light: 5, art: "bonus", go: "Let's see it" }); if (g !== gen) return;
    const o = await bonus(S, [{ t: "HAPPY ANNIVERSARY", c: "Phrase" }, { t: "THE BIG FINALE", c: "On Stage" }, { t: "COFFEE BREAK", c: "Food & Drink" }], { secs: 30 }); if (g !== gen) return; await tableau(S, o.show, o.win ? "Hooray!" : "Next"); if (g !== gen) return; step("bonus"); played();
    stepPage(o.win ? "You solved the bonus!" : "Now you know the bonus", o.win ? `With ${plural(Math.floor(o.left), "second")} to spare` : "That's the hardest one there is, even with thirty seconds", o.win ? "On the show the clock gives you ten. " + (o.left >= 20 ? "You'd have beaten it." : "You're closer than you think.") : "Good letters to add are H, D, C, M, P, G and O. A bonus drill is waiting whenever you want another go.", then, o.win)
  })
}

/* ---------- the getting-started film ---------- */
/* then: a button for the end, [label, what it does]. Skip is always there, and it can be watched again from How to play. */
function film(then) {
  settle(); mem.set("saw", 1); $("#film")?.remove(); const e = document.createElement("div"), end = then || (ST.steps.wheel ? null : ["Start my first puzzle", () => firstPuzzle()]); e.id = "film"; e.setAttribute("role", "dialog"); e.setAttribute("aria-modal", "true"); e.setAttribute("aria-label", "Getting started");
  e.innerHTML = `<div class="fbar"><button class="btn hush" type="button"></button><button class="btn skip" type="button">Skip</button></div><video playsinline preload="auto" poster="intro.jpg" src="intro.mp4"></video><i class="bar1"><b></b></i><p class="fmsg" role="status"></p><div class="fend" hidden><p class="win">Ready when you are!</p>${end ? `<button class="btn pri" type="button" data-e="go">${esc(end[0])}</button>` : ""}<button class="btn" type="button" data-e="again">Watch it again</button><button class="btn ghost" type="button" data-e="close">Close</button></div>`; document.body.append(e);
  const v = e.querySelector("video"), m = e.querySelector(".fmsg"), bar = e.querySelector(".bar1 b"), fin = e.querySelector(".fend"), hush = e.querySelector(".hush"), bye = e.bye = () => { clearTimeout(slow); gone = true; v.onerror = null; v.pause(); v.removeAttribute("src"); v.load(); e.remove(); AWAY = true; /* the film had the phone's sound to itself */ removeEventListener("keydown", esc1, true) }, close = next => { settle(); bye(); if (next) next(); else if (document.body.dataset.view === "home") home(); else trail("page", e.base) }, esc1 = x => { if (x.key === "Escape") { x.stopPropagation(); close() } }; let tried = 0, slow, gone = false;
  /* it follows the game's own sound switch, and the words are on screen either way */
  const ears = () => { v.muted = !SET.snd; hush.textContent = SET.snd ? "Mute" : "Unmute" }; ears(); hush.onclick = () => { SET.snd = SET.snd ? 0 : 1; saveSet(); sndLabel(); ears() };
  const play1 = () => { fin.hidden = true; v.play().then(() => { m.textContent = "" }, x => { if (x?.name === "NotAllowedError") m.textContent = "Tap to play" }) };
  /* some phones won't stream it, so fetch the whole film and play it from memory */
  const stuck = async () => {
    if (gone) return; clearTimeout(slow); if (tried++) { m.textContent = ""; fin.querySelector(".win").textContent = "The film won't play here"; if (!fin.querySelector(".fwhy")) fin.querySelector(".win").insertAdjacentHTML("afterend", `<p class="fwhy">No matter: the first puzzle shows you everything it does.</p>`); fin.querySelector("[data-e=again]").hidden = true; fin.hidden = false; return }
    m.textContent = "Loading the film..."; try { const r = await fetch("intro.mp4"); if (!r.ok) throw 0; const all = +r.headers.get("content-length") || 0, parts = []; if (r.body?.getReader) { const rd = r.body.getReader(); for (let n = 0; ;) { const { done, value } = await rd.read(); if (gone) { rd.cancel(); return } if (done) break; parts.push(value); n += value.length; if (all) m.textContent = `Loading the film, ${Math.min(99, Math.round(n / all * 100))}%` } } else parts.push(await r.blob()); if (gone) return; v.src = URL.createObjectURL(new Blob(parts, { type: "video/mp4" })); play1() } catch { stuck() }
  };
  v.onerror = stuck; const moving = () => { clearTimeout(slow); if (!gone) m.textContent = "" }; v.ontimeupdate = () => { if (v.duration) bar.style.width = v.currentTime / v.duration * 100 + "%"; if (!v.paused && !v.seeking) moving() }; v.onwaiting = () => { clearTimeout(slow); slow = setTimeout(() => { if (!v.paused && !tried) m.textContent = "One moment..." }, 700) }; v.onplaying = moving; v.onpause = () => { clearTimeout(slow); if (!v.ended && !gone && fin.hidden) m.textContent = "Paused. Tap to go on." }; v.onended = () => { moving(); settle(); fin.hidden = false; fin.querySelector("button").focus({ preventScroll: true }) }; v.onclick = () => { if (v.ended || tooSoon() || !v.paused && v.currentTime < .6) return; v.paused ? play1() : v.pause() };
  e.base = AT; trail("film", AT + 1);
  e.querySelector(".skip").onclick = () => close(); fin.onclick = x => { const b = x.target.closest("[data-e]"); if (!b) return; if (b.dataset.e === "again") { v.currentTime = 0; play1() } else close(b.dataset.e === "go" && end[1]) }; addEventListener("keydown", esc1, true); play1()
}

/* ---------- help, from anywhere. Every clock waits while it's open ---------- */
/* In a game it starts with the screen you're on. At a stop on the Road that's its name, its twist and the three goals. */
function help() {
  if ($("#help") || $("#hold")) return; PAUSED = true; settle(); const e = document.createElement("div"), on = !$("#play").hidden, h = on ? NOW : null, stop = on && STOP != null ? ROAD[STOP] : null, here = h && HERE[h.k];
  const leave = !on || SAVING ? undefined : stop ? "Leave whenever you like. This stop starts over, and your stars are safe." : EXIT === drills ? STAKE || "Leave whenever you like. The drill starts over next time, and any best you've set is kept." : "Leave whenever you like. A first step just starts over.";
  e.id = "help"; e.innerHTML = `<div class="card" role="dialog" aria-modal="true" aria-label="Help"><h2>${stop ? stop.n : on ? "A quick reminder" : "How it works"}</h2>${stop ? `<p class="nowp">${stop.d}</p>${goals(STOP)}` : ""}${here && (!stop || OWN1(h)) ? `<p class="nowp"><b>${here[0]}</b> ${here[1]}</p>` : ""}${basics(h, leave)}<div class="stay"><button class="btn pri" type="button">Got it</button></div></div>`; document.body.append(e);
  const shut = () => { PAUSED = false; e.remove(); settle() }; e.onclick = x => { if (x.target.closest(".pri") || x.target === e && !tooSoon()) shut() }; e.onkeydown = x => { if (x.key === "Escape") { x.stopPropagation(); shut() } }; e.querySelector(".pri").focus({ preventScroll: true })
}
