"use strict";
/* Wheel Prep, the welcome: a first visit that starts with one easy puzzle, first steps that add one idea at a time, the
   getting-started film, and help that opens anywhere. */

const BASICS = `<ul class="tips basics"><li><b>The wheel.</b> Spin, then call a consonant. You earn that much for every one on the board.</li><li><b>Vowels</b> cost $250, and buying one can't go Bankrupt.</li><li><b>Solve</b> when you can read it. Type just the missing letters, or tap <b>Say it instead</b>. The money is only yours if you solve.</li><li><b>The gold lights</b> by your name are your turns. A miss puts one out.</li><li><b>Bankrupt</b> takes this round's money and a turn. <b>Lose a Turn</b> takes only the turn. Money you've already won is always safe.</li><li><b>The red button.</b> In a toss-up, letters turn over by themselves. Hit it when you know the answer.</li><li><b>You can't break anything.</b> Leave whenever you like. It saves as you go.</li></ul>`;
const bigText = () => document.body.classList.toggle("bt", !!SET.big);

/* ---------- the first steps ---------- */
const STEPS = [["wheel", "Your first puzzle", "Two minutes. No clock, no rivals, and help at every step."], ["toss", "Your first toss-ups", "Three slow ones. See it, buzz, type it."], ["bonus", "Your first bonus round", "Pick your letters, with plenty of time to think."], ["me", "Put your face on the podium", "Take a selfie and we'll draw you into the game."], ["daily", "Play today's challenge", "Then send it, and see who takes the day."]];
const step = id => { if (ST.steps[id]) return; ST.steps[id] = 1; saveST(); if (STEPS.every(s => ST.steps[s[0]])) stub("steps") }, nextStep = () => STEPS.find(s => !ST.steps[s[0]]);
/* Somebody who was already playing doesn't need the parts they've done */
if (!NEWBIE && !ST.steps.on) { ST.steps.on = 1; if (ST.solve[0]) ST.steps.wheel = 1; if (ST.toss[0]) ST.steps.toss = 1; if (ST.bonus[0]) ST.steps.bonus = 1; if (ST.days.length) ST.steps.daily = 1; if (ST.steps.wheel) saveST() }
const firstVisit = () => !ST.steps.wheel && !ST.steps.toss && !ST.days.length && !ST.games && !ST.played.length && !mem.get("old", 0) && !mem.get("all", 0);
const doStep = (id, then) => ({ wheel: firstPuzzle, toss: firstToss, bonus: firstBonus, me: () => named(() => room(), 1), daily: () => daily() })[id](then);
function startCard() {
  if (mem.get("old", 0)) return ""; const n = nextStep(); if (!n) return ""; const i = STEPS.filter(s => ST.steps[s[0]]).length, film1 = mem.get("saw", 0) ? "" : `<div class="filmcard"><button type="button" id="bFilm"><span class="ff1">${CAST.figure("olive", "happy")}</span><i class="tri"></i><span><b>Meet the game</b><small>A 90-second show with Olive, your host. Sound on!</small></span></button><button class="no" id="bNo" type="button" aria-label="Hide the film">Not now</button></div>`;
  return firstVisit() ? `${film1}<button class="btn pri" id="bGo" type="button">Start here: your first puzzle<small>${n[2]}</small></button>${ST.steps.me ? "" : `<button class="btn" id="bMe" type="button">Create your player<small>Pick a character, take a selfie, see yourself on stage.</small></button>`}<button class="lnk" id="bAll" type="button">Show me everything else</button>${film1 ? "" : `<button class="lnk" id="bIntro" type="button">Watch the intro</button>`}`
    : `${film1}<div class="stepcard"><div class="stepline"><b>Your first steps</b><span class="bulbs" role="img" aria-label="${i} of 5 done">${STEPS.map((_, k) => `<u class="${k < i ? "lit" : ""}"></u>`).join("")}</span></div><button class="btn pri" id="bGo" type="button">${n[1]}<small>${n[2]}</small></button><p>${i === 4 ? "One more and there's a prize." : "Finish all five for a prize to wear."} <button class="lnk2" id="bOld" type="button">I know my way around</button></p></div>`
}
function wireStart() {
  const on = (id, f) => { const e = $("#" + id); if (e) e.onclick = f }; on("bFilm", () => film()); on("bIntro", () => film()); on("bNo", () => { mem.set("saw", 1); home() }); on("bGo", () => doStep(nextStep()[0])); on("bMe", () => named(() => room(), 1)); on("bAll", () => { mem.set("all", 1); home() }); on("bOld", () => { mem.set("old", 1); home() })
}
/* After each first step: a cheer, and one button that leads to the next */
function stepPage(head, win, text, then, up = true) {
  const n = nextStep(); page(head, `<div class="card final"><div class="versus alone small"><div class="w">${up ? CAST.figure("me", "happy") : CAST.face("me", "happy")}</div></div><p class="win">${win}</p><p class="cheer">${text}</p>${then ? `<button class="btn pri" id="sGo" type="button">${esc(then[0])}</button>` : n ? `<button class="btn pri" id="sGo" type="button">Next: ${n[1][0].toLowerCase() + n[1].slice(1)}<small>${n[2]}</small></button>` : ""}<button class="btn" id="sHome" type="button">Home</button></div>`);
  if ($("#sGo")) $("#sGo").onclick = then ? then[1] : () => doStep(n[0]); $("#sHome").onclick = home; if (up) { party(60, 1); snd.win() } else snd.ding(); later(gift, 1500)
}
/* The spins of the very first puzzle are picked to be kind: $700, then the top of the wheel, and no Bankrupt for a dozen spins */
function firstPuzzle(then) {
  named(async () => {
    const S = blank({ mode: "start", seed: "opening28a", skill: 0 }), g = begin(), w = { plain: 1 }; await intro(S, "Your first puzzle", "No clock, no rivals", "Just one puzzle, and I'll be right here. You can't break anything.", { light: 1, lay: layout("r1", w), go: "I'm ready!" }); if (g !== gen) return;
    const o = await soloRound(S, { t: "LADIES AND GENTLEMEN", c: "Phrase" }, "r1", { ...w, lives: 6, guide: 1, key: "one" }); if (g !== gen) return; await tableau(S, o.show, "Hooray!"); if (g !== gen) return; if (o.win) step("wheel"); played();
    o.win ? stepPage("You did it!", `${money(o.cash)} on your first try`, "That's the whole heart of the game: spin, call, buy a vowel, solve. Everything else is a twist on it.", then) : stepPage("That's one under your belt", "Now you know how it goes", "Six turns went by, and the next board starts fresh. Want another run at it?", then || ["Try it again", () => firstPuzzle()])
  })
}
function firstToss(then) {
  named(async () => {
    const S = blank({ mode: "start", seed: rnd("s"), skill: 0 }), g = begin(); await intro(S, "Toss-ups", "Three slow ones", "Letters turn over by themselves. The moment you know it, hit the red button, then type what's missing.", { light: 3, art: "toss", go: "Bring them on" }); if (g !== gen) return; let won = 0;
    for (const [i, p] of [["MOVIE NIGHT", "Good Times"], ["BEST FRIENDS", "People"], ["ICE CREAM SUNDAE", "Food & Drink"]].entries()) { say(["Here comes the first one.", "Lovely. Another?", "Last one. Trust your eyes."][i], "olive", "happy"); const r = await toss(S, { t: p[0], c: p[1] }, { val: 1000, lesson: 1, rev: 900, tip: "The button wakes up after three letters." }); if (g !== gen) return; if (r.who === 0) { won++; S.tot[0] += 1000 } pods({ ...S, turn: 0 }); await fx("first", 2700); if (g !== gen) return }
    step("toss"); played(); stepPage(won ? "Look at that thumb!" : "Now you've met them", won ? `${cap(NUM[won])} out of three` : "They're quick, aren't they?", "In a real dash they come a little faster, and you get one guess each. The clock stops while you type.", then, won > 1)
  })
}
function firstBonus(then) {
  named(async () => {
    const S = blank({ mode: "start", seed: rnd("s"), skill: 0 }), g = begin(); await intro(S, "Bonus round", "One puzzle, big money", "You get R, S, T, L, N and E for free. Then you add three consonants and a vowel, and solve it.", { light: 5, art: "bonus", go: "Let's see it" }); if (g !== gen) return;
    const o = await bonus(S, [{ t: "HAPPY ANNIVERSARY", c: "Phrase" }, { t: "THE BIG FINALE", c: "On Stage" }, { t: "COFFEE BREAK", c: "Food & Drink" }], { secs: 30 }); if (g !== gen) return; await tableau(S, o.show, o.win ? "Hooray!" : "Next"); if (g !== gen) return; step("bonus"); played();
    stepPage(o.win ? "You solved the bonus!" : "Now you know the bonus", o.win ? `With ${plural(Math.floor(o.left), "second")} to spare` : "That's the hardest one there is, even with thirty seconds", o.win ? "On the show the clock gives you ten. You're closer than you think." : "Good letters to add are H, D, C, M, P, G and O. A bonus drill is waiting whenever you want another go.", then, o.win)
  })
}

/* ---------- the getting-started film ---------- */
/* then: a button for the end, [label, what it does]. Skip is always there, and it can be watched again from How to play. */
function film(then) {
  mem.set("saw", 1); $("#film")?.remove(); const e = document.createElement("div"), end = then || (ST.steps.wheel ? null : ["Start my first puzzle", () => firstPuzzle()]); e.id = "film"; e.setAttribute("role", "dialog"); e.setAttribute("aria-modal", "true"); e.setAttribute("aria-label", "Getting started");
  e.innerHTML = `<div class="fbar"><button class="btn hush" type="button"></button><button class="btn skip" type="button">Skip</button></div><video playsinline preload="auto" poster="intro.jpg" src="intro.mp4"></video><i class="bar1"><b></b></i><p class="fmsg" role="status"></p><div class="fend" hidden><p class="win">Ready when you are!</p>${end ? `<button class="btn pri" type="button" data-e="go">${esc(end[0])}</button>` : ""}<button class="btn" type="button" data-e="again">Watch it again</button><button class="btn ghost" type="button" data-e="close">Close</button></div>`; document.body.append(e);
  const v = e.querySelector("video"), m = e.querySelector(".fmsg"), bar = e.querySelector(".bar1 b"), fin = e.querySelector(".fend"), hush = e.querySelector(".hush"), close = () => { clearTimeout(slow); gone = true; v.onerror = null; v.pause(); v.removeAttribute("src"); v.load(); e.remove(); AWAY = true; /* the film had the phone's sound to itself */ removeEventListener("keydown", esc1, true); if (document.body.dataset.view === "home") home() }, esc1 = x => { if (x.key === "Escape") { x.stopPropagation(); close() } }; let tried = 0, slow, gone = false;
  /* it follows the game's own sound switch, and the words are on screen either way */
  const ears = () => { v.muted = !SET.snd; hush.textContent = SET.snd ? "Mute" : "Unmute" }; ears(); hush.onclick = () => { SET.snd = SET.snd ? 0 : 1; saveSet(); sndLabel(); ears() };
  const play1 = () => { fin.hidden = true; v.play().then(() => { m.textContent = "" }, x => { if (x?.name === "NotAllowedError") m.textContent = "Tap to play" }) };
  /* some phones won't stream it, so fetch the whole film and play it from memory */
  const stuck = async () => {
    if (gone) return; clearTimeout(slow); if (tried++) { m.textContent = ""; fin.querySelector(".win").textContent = "The film won't play here"; if (!fin.querySelector(".fwhy")) fin.querySelector(".win").insertAdjacentHTML("afterend", `<p class="fwhy">No matter: the first puzzle shows you everything it does.</p>`); fin.querySelector("[data-e=again]").hidden = true; fin.hidden = false; return }
    m.textContent = "Loading the film..."; try { const r = await fetch("intro.mp4"); if (!r.ok) throw 0; const all = +r.headers.get("content-length") || 0, parts = []; if (r.body?.getReader) { const rd = r.body.getReader(); for (let n = 0; ;) { const { done, value } = await rd.read(); if (gone) { rd.cancel(); return } if (done) break; parts.push(value); n += value.length; if (all) m.textContent = `Loading the film, ${Math.min(99, Math.round(n / all * 100))}%` } } else parts.push(await r.blob()); if (gone) return; v.src = URL.createObjectURL(new Blob(parts, { type: "video/mp4" })); play1() } catch { stuck() }
  };
  v.onerror = stuck; v.ontimeupdate = () => { if (v.duration) bar.style.width = v.currentTime / v.duration * 100 + "%" }; v.onwaiting = () => { clearTimeout(slow); slow = setTimeout(() => { if (!v.paused && !tried) m.textContent = "One moment..." }, 700) }; v.onplaying = () => { clearTimeout(slow); m.textContent = "" }; v.onended = () => { clearTimeout(slow); m.textContent = ""; fin.hidden = false; fin.querySelector("button").focus({ preventScroll: true }) }; v.onclick = () => { if (v.ended) return; v.paused ? play1() : (v.pause(), m.textContent = "Paused. Tap to go on.") };
  e.querySelector(".skip").onclick = close; fin.onclick = x => { const b = x.target.closest("[data-e]"); if (!b) return; if (b.dataset.e === "again") { v.currentTime = 0; play1() } else { close(); if (b.dataset.e === "go") end[1]() } }; addEventListener("keydown", esc1, true); play1()
}

/* ---------- help, from anywhere. Every clock waits while it's open ---------- */
function help() {
  if ($("#help")) return; PAUSED = true; const e = document.createElement("div"), now = $("#play").hidden ? "" : $("#barT").textContent; e.id = "help"; e.innerHTML = `<div class="card" role="dialog" aria-modal="true" aria-label="Help"><h2>${now ? "A quick reminder" : "How it works"}</h2>${BASICS}<p class="hint">Clocks too quick? Settings can relax them.</p><div class="stay"><button class="btn pri" type="button">Got it</button></div></div>`; document.body.append(e);
  const shut = () => { PAUSED = false; e.remove() }; e.onclick = x => { if (x.target === e || x.target.closest(".pri")) shut() }; e.querySelector(".pri").focus({ preventScroll: true })
}
