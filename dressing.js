"use strict";
/* Wheel Prep, the dressing room: pick a character, take a selfie, and the photo is redrawn as player art in that character's
   style (portrait.js). Everything happens on the phone; the photo is never sent anywhere. Also the prizes a player can wear. */

/* ---------- the player's own art ---------- */
/* Saved as "me": heads (five drawn faces), set (the finish), pics (the photo each face came from and its points, so it can
   be adjusted later without a new selfie) and mine (which colors and extras are theirs, and stay when the character changes). The look itself, hair and clothes and colors, is SET.look, and that is what a link carries. */
const ART0 = { line: 0, shade: .12, eyes: .4, lips: .4, own: .1, iris: 1 }, putOn = () => CAST.setMe(SET.look, mem.get("me", null)?.heads || null), hasArt = () => !!mem.get("me", null)?.heads;
putOn();
/* Own faces on the screen right now, redrawn after a change of look */
const refresh = () => $$(".is-me").forEach(e => { const d = document.createElement("div"), m = e.dataset.m; d.innerHTML = e.classList.contains("figure") ? CAST.figure("me", m) : CAST.face("me", m); e.replaceWith(d.firstChild) });
/* the artist is small and comes first; the part that finds faces is bigger, and only a new photo needs it */
const BROUGHT = {}, need = f => BROUGHT[f] ||= new Promise((ok, no) => { const s = document.createElement("script"); s.src = f; s.onload = ok; s.onerror = () => { delete BROUGHT[f]; s.remove(); no(new Error(f)) }; document.head.append(s) }), artist = () => need("portrait.js"), tools = () => Promise.all([need("facenet.js").then(() => need("facefind.js")), artist()]);
const breath = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 20)));

/* ---------- marks for lining a photo up by hand: each one moves the part of the face around it ---------- */
/* [which point it sits on, a name, the points it moves and how much] */
const MARKS = [
  [[36, 41], "Eye", { 36: 1, 37: 1, 38: 1, 39: 1, 40: 1, 41: 1, 17: .9, 18: .9, 19: .9, 20: .9, 21: .9 }], [[42, 47], "Eye", { 42: 1, 43: 1, 44: 1, 45: 1, 46: 1, 47: 1, 22: .9, 23: .9, 24: .9, 25: .9, 26: .9 }],
  [[33, 33], "Nose", { 28: .25, 29: .5, 30: 1, 31: 1, 32: 1, 33: 1, 34: 1, 35: 1 }],
  [[48, 48], "Mouth", { 48: 1, 49: .83, 50: .66, 51: .5, 52: .33, 53: .17, 55: .17, 56: .33, 57: .5, 58: .66, 59: .83, 60: .95, 61: .66, 62: .5, 63: .33, 65: .33, 66: .5, 67: .66 }], [[54, 54], "Mouth", { 54: 1, 53: .83, 52: .66, 51: .5, 50: .33, 49: .17, 59: .17, 58: .33, 57: .5, 56: .66, 55: .83, 64: .95, 63: .66, 62: .5, 61: .33, 67: .33, 66: .5, 65: .66 }], [[57, 57], "Lip", { 55: .5, 56: .9, 57: 1, 58: .9, 59: .5, 65: .5, 66: .6, 67: .5 }],
  [[8, 8], "Chin", { 4: .15, 5: .35, 6: .65, 7: .92, 8: 1, 9: .92, 10: .65, 11: .35, 12: .15 }], [[3, 3], "Jaw", { 0: .7, 1: .85, 2: 1, 3: 1, 4: .9, 5: .5, 6: .2 }], [[13, 13], "Jaw", { 16: .7, 15: .85, 14: 1, 13: 1, 12: .9, 11: .5, 10: .2 }]
];
/* an everyday face in the middle of the picture, for a photo nobody could be found in */
const STANDIN = () => { const P = [31.7, 46, 32.1, 50.8, 32.9, 55.2, 33.8, 59.3, 35.3, 63.9, 37.7, 67.7, 40.6, 70.4, 44.3, 73.3, 50, 75, 55.7, 73.3, 59.4, 70.4, 62.3, 67.7, 64.7, 63.9, 66.2, 59.3, 67.1, 55.2, 67.9, 50.8, 68.3, 46, 35.6, 42, 37.6, 40.6, 40.4, 40.2, 43, 40.6, 45.3, 41.6, 54.7, 41.6, 57, 40.6, 59.6, 40.2, 62.4, 40.6, 64.4, 42, 50, 46.6, 50, 50, 50, 53.1, 50, 55.8, 46.8, 57.3, 48.2, 57.8, 50, 58.2, 51.8, 57.8, 53.2, 57.3, 39.1, 45.8, 40.6, 45.1, 42.9, 45.1, 45, 46.3, 43.2, 46.9, 40.7, 46.8, 55, 46.3, 57.1, 45.1, 59.4, 45.1, 60.9, 45.8, 59.3, 46.8, 56.8, 46.9, 42.6, 62.2, 45.2, 61.6, 48.5, 61.1, 50, 61.4, 51.5, 61.1, 54.8, 61.6, 57.4, 62.2, 54.6, 65.2, 52.3, 66.4, 50, 66.8, 47.7, 66.4, 45.4, 65.2, 43.1, 62.3, 47.8, 62.5, 50, 62.6, 52.2, 62.5, 56.9, 62.3, 52.1, 64.3, 50, 64.5, 47.9, 64.3]; return Array.from({ length: 68 }, (_, i) => [280 + (P[2 * i] - 50) * 7.5, 270 + (P[2 * i + 1] - 52) * 7.5]) };

/* ---------- the work on the table: nothing is saved until "Save it" ---------- */
/* D: base is the character it started from, o the look, pics the photos, set the finish, heads the drawn faces, mine what was chosen by
   hand. was is all of it as last saved, from is where "Undo all my changes" goes back to, and by is what each character tried so far was wearing. */
let D = null;
const state = () => JSON.stringify([D.base, D.o, D.set, Object.entries(D.pics).map(([m, p]) => [m, p.src.length + p.src.slice(-32), p.lm])]), changed = () => !!D && state() !== D.was;
const snap = () => ({ base: D.base, o: { ...D.o }, set: { ...D.set }, mine: { ...D.mine }, pics: structuredClone(D.pics) });
/* Close asks before a new look is lost, and goes back to wherever the room was opened from */
const leave = () => { const to = D.then, go = () => { D = null; to() }; changed() ? askFirst("Keep this look?", "It isn't saved yet.", [["That's me! Save it", () => saveArt(), "pri"], ["Leave me as I was", go]]) : go() };
const canvasOf = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c }, picture = src => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = src });
const MOODS = { calm: ["Ready", "Powdering the nose..."], happy: ["Winner!", "Practicing the winning face..."], wow: ["Wow", "Raising the eyebrows..."], oops: ["Oh well", "Shrugging it off..."], think: ["Thinking", "Thinking it over..."] };
const WAY = n => `<ol class="way">${["Character", "Selfie", "Finishing touches"].map((x, i) => `<li><button type="button" data-way="${i}" class="${i === n ? "now" : i < n ? "did" : ""}"${i === n ? ' aria-current="step"' : ""}>${x}</button></li>`).join("")}</ol>`;
/* The page the room was opened from, which is where Safari's Back goes, too. Home needs no step of its own. */
const above = () => D.then === home ? null : D.then;
const dressPage = (n, html) => { page("Dressing room", WAY(n) + (D.note ? `<p class="note">${D.note}</p>` : "") + html, "dress", above()); D.note = ""; settle(450); LEAVE = leave; $("#barT").textContent = "Dressing room"; $("#back").textContent = "Close"; $$("[data-way]").forEach(b => b.onclick = () => { const i = +b.dataset.way; if (i === n) return; snd.pop(); i ? i > 1 ? (D.tab ||= "hair", mirror()) : D.pics.calm ? closest() : selfie("calm") : pickOne() }) };
/* A finished player starts at the mirror, a new one by picking a character. step 1: straight to the selfie. */
async function room(then, step) {
  if (then && then !== home) then.deep ??= AT || 1;
  /* Safari's Back shuts the door without asking, so a look that was still being worked on is kept for the next visit */
  if (changed()) { D.then = then || home; D.note = "Here's the look you were working on. It isn't saved yet."; return D.deep ? mirror() : D.pics.calm ? closest() : step ? selfie("calm") : pickOne() }
  const a = mem.get("me", null) || {}; D = { base: SET.look[0], o: CAST.read(SET.look), pics: { ...a.pics }, set: { ...ART0, ...a.set }, heads: { ...a.heads }, mood: "calm", tab: "", mine: { ...(a.mine || (a.heads ? { skin: 1, tint: 1 } : {})) }, then: then || home, by: {} }; D.was = state();
  if (!a.heads) return step ? selfie("calm") : SET.made ? mirror() : pickOne();
  const d = D; try { await artist() } catch { if (D === d) { D = null; askFirst("The paint box didn't load", "Check your connection and try once more.", [["OK", null, "pri"]]) } return } if (D === d) mirror()
}

/* the character's own look, with whatever is hers put back: her colors, what the photo showed, her prizes. all: also what she only tried on */
const hers = (all = 1) => { const o = CAST.read(D.base); for (const k of ["prize", "neck", ...Object.keys(D.mine).filter(k => all || D.pics.calm && (/skin|tint/.test(k) || D.mine[k] === "photo"))]) o[k] = D.o[k]; return o };

/* ---------- one: who to start from ---------- */
/* everybody there is to choose from */
const everyone = () => `<div class="looks">${[...CAST.looks].map((l, i) => `<button type="button" data-look="${l}" aria-label="Character ${i + 1}">${CAST.face(l, "calm")}</button>`).join("")}</div>`;
function pickOne() {
  dressPage(0, `<div class="card cast1"><h2>Pick a character to start from</h2><p class="hint">Go by the hair most like yours. Everything can change later.</p><div class="stand1" id="dFig"></div>${everyone()}<button class="btn pri" id="dNext" type="button">Start with this one</button></div>`);
  const draw = () => { $("#dFig").innerHTML = CAST.show({ ...CAST.build(D.o), heads: D.pics.calm && D.heads.calm ? { happy: D.heads.happy || D.heads.calm, calm: D.heads.calm } : null }, "happy", { figure: 1 }); $$("[data-look]").forEach(b => b.setAttribute("aria-pressed", b.dataset.look === D.base)) }; draw(); tools().catch(() => { });
  /* changing to a man takes the lashes and blush off, and changing back puts them on again. The switch at the mirror has the last word */
  /* the one already picked keeps its finishing touches, and so does one that's come back to */
  $$("[data-look]").forEach(b => b.onclick = () => {
    const l = b.dataset.look, was = CAST.man(D.base), old = D.by[l]; snd.pop(); if (l === D.base) return; D.by[D.base] = { o: D.o, plain: D.set.plain }; D.base = l;
    if (old) { D.o = { ...old.o, ...Object.fromEntries(["prize", "neck", ...Object.keys(D.mine)].map(k => [k, D.o[k]])) }; D.set.plain = old.plain } else { D.o = hers(); if (CAST.man(l) !== was) D.set.plain = !was || D.o.more > 1 || l === "h" } draw()
  }); $("#dNext").onclick = () => D.pics.calm || D.deep ? (D.heads = {}, mirror()) : selfie("calm")
}

/* ---------- two: the selfie. mood says which face it is for ---------- */
const SHOTS = () => `<label class="btn pri file">Take a selfie<input type="file" accept="image/*" capture="user" data-shot></label><label class="btn file">Choose a photo<input type="file" accept="image/*" data-shot></label>`;
function selfie(mood, sorry = "") {
  const extra = mood !== "calm", ask1 = { happy: "You just won the night. Show me that face!", wow: "The top wedge! Eyebrows up, mouth open.", oops: "Bankrupt. Give me your best shrug." }[mood];
  dressPage(1, `<div class="mirror"><div class="glass" id="dGlass">${CAST.show(CAST.build(D.o), extra ? mood : "calm", { blank: 1 })}</div><p class="busy" id="dBusy" role="status"></p></div>${sorry ? `<p class="note">${sorry}</p>` : ""}<div class="card"><h2>${extra ? ask1 : "Step up to the mirror"}</h2><div class="shots">${SHOTS()}</div>${extra ? "" : `<ul class="tips"><li>Face a window or a lamp.</li><li>Look straight at the phone, with your best contestant smile.</li><li>Glasses off, if you can. You can put a pair back on after.</li></ul>`}<p class="safe"><b>Your photo stays on this phone.</b> It is never sent to anyone, not even with your results.</p><button class="lnk2" id="dSkip" type="button">${extra || D.pics.calm ? "Never mind" : "No photo, keep the drawn face"}</button></div>`);
  $$("[data-shot]").forEach(i => i.onchange = () => { if (i.files[0]) develop(i.files[0], mood) }); $("#dSkip").onclick = () => { D.tab = extra ? "moods" : "hair"; mirror() }
}
/* From a photo to a face on the easel */
async function develop(file, mood) {
  const busy = t => { const b = $("#dBusy"); if (b) { b.textContent = t; $(".mirror").classList.toggle("on", !!t) } }, sorry = t => { if (D && $(".dress")) selfie(mood, t) }, g = gen; busy("Looking for your face..."); let im, c; await breath();
  try { const u = URL.createObjectURL(file); try { im = await picture(u) } catch { im = await picture(await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(file) })) } const k = Math.min(1, 1100 / Math.max(im.naturalWidth, im.naturalHeight)); c = canvasOf(Math.round(im.naturalWidth * k), Math.round(im.naturalHeight * k)); const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u) } catch { return sorry("That picture wouldn't open. Try taking a new one.") }
  try { await tools() } catch { return sorry("The paint box didn't load. Check your connection and try once more.") } if (g !== gen) return; await breath();
  let lm = null; try { lm = ART.find(c, c.width, c.height) } catch { } if (g !== gen) return;
  /* keep a square around the face and nothing else of the photo */
  const X = lm ? lm.map(p => p[0]) : [], Y = lm ? lm.map(p => p[1]) : [], s = lm ? Math.max(Math.max(...X) - Math.min(...X), Math.max(...Y) - Math.min(...Y)) * 2 : Math.min(c.width, c.height), x0 = lm ? (Math.max(...X) + Math.min(...X)) / 2 - s / 2 : (c.width - s) / 2, y0 = lm ? (Math.max(...Y) + Math.min(...Y)) / 2 - s * .56 : (c.height - s) / 2, out = canvasOf(560, 560), q = out.getContext("2d"), k = 560 / s; q.fillStyle = "#c9a183"; q.fillRect(0, 0, 560, 560); q.imageSmoothingQuality = "high"; q.drawImage(c, -x0 * k, -y0 * k, c.width * k, c.height * k);
  const m1 = lm ? lm.map(p => [+((p[0] - x0) * k).toFixed(1), +((p[1] - y0) * k).toFixed(1)]) : STANDIN(), pic = { src: out.toDataURL("image/jpeg", .86), lm: m1 }; let hint = null; if (lm) try { hint = ART.read(out, m1) } catch { }
  D.pics[mood] = pic; D.mood = mood; busy(""); if (mood !== "calm") { delete D.heads[mood]; D.tab = "moods"; return lm ? mirror(1) : lineUp(mood, 1) }
  /* a new face starts from a clean finish. Glasses and whiskers come and go with the photo, unless they were put on by hand */
  D.heads = {}; D.deep = 0; D.set = { ...ART0, plain: !!hint?.beard || D.base === "h" || CAST.man(D.base) }; D.tab = "face"; if (D.o.prize === 2) D.o.prize = 0;
  if (hint) { D.set.iris = hint.eyes; if (D.mine.specs !== 1) { D.o.specs = ART.specs(out, m1) > .6 ? D.o.specs || 3 : 0; D.mine.specs = "photo" } if (D.mine.more !== 1 && (hint.beard || D.o.more > 1)) { D.o.more = hint.beard ? D.o.more === 4 ? 4 : 3 : 0; D.mine.more = "photo" } }
  lm ? colors() : lineUp(mood, 1)
}
/* The points didn't land, or there was no face to be found: put them right on the photo itself */
function lineUp(mood, lost) {
  const pic = D.pics[mood], back = JSON.stringify(pic.lm), Z = lost ? 1 : 1.5; D.mood = mood; dressPage(1, `<div class="card"><h2>${lost ? "Help me find your face" : "Line it up"}</h2><p>${lost ? "I couldn't pick out a face in that one, but you can. " : ""}Drag each dot onto its spot: eyes, nose, mouth, chin and jaw.</p><div class="marks" id="dDots"><img src="${pic.src}" alt="Your photo" style="transform:scale(${Z})">${MARKS.map(([, n], i) => `<button type="button" data-dot="${i}" aria-label="${n}, drag to move"></button>`).join("")}<div class="peek" id="dPeek"></div></div><button class="btn pri" id="dDraw" type="button">Draw it</button><div class="row"><button class="btn" id="dBack" type="button">Put the dots back</button><button class="btn" id="dNew" type="button">Another photo</button></div></div>`);
  /* the little drawing sits in a corner of the photo, and moves to a freer one when a dot comes near */
  let nook = 0; const keepOff = () => { const P = $$("[data-dot]").map(b => [parseFloat(b.style.left), parseFloat(b.style.top)]), free = c => Math.min(...P.map(([x, y]) => Math.hypot(x - (c & 1 ? 84 : 16), y - (c & 2 ? 84 : 16)))); if (free(nook) < 22) nook = [0, 1, 2, 3].reduce((a, c) => free(c) > free(a) ? c : a, nook); $("#dPeek").style.cssText = `${nook & 1 ? "right" : "left"}:2.500%;${nook & 2 ? "bottom" : "top"}:2.500%` };
  const box = $("#dDots"), at = ([a, b]) => [(pic.lm[a][0] + pic.lm[b][0]) / 2, (pic.lm[a][1] + pic.lm[b][1]) / 2], show = () => { $$("[data-dot]").forEach(b => { const [x, y] = /^[01]$/.test(b.dataset.dot) ? (([a, z]) => { let sx = 0, sy = 0; for (let i = a; i <= z; i++) { sx += pic.lm[i][0] / 6; sy += pic.lm[i][1] / 6 } return [sx, sy] })(MARKS[b.dataset.dot][0]) : at(MARKS[b.dataset.dot][0]); b.style.left = ((x - 280) * Z + 280) / 5.6 + "%"; b.style.top = ((y - 280) * Z + 280) / 5.6 + "%" }); keepOff(); try { const h = headFor(mood); $("#dPeek").innerHTML = CAST.show({ ...CAST.build({ ...D.o, prize: 0 }), heads: { [mood]: h, calm: h } }, mood) } catch { } };
  const nudge = (i, dx, dy) => { for (const [j, w] of Object.entries(MARKS[i][2])) { pic.lm[j][0] = +Math.max(0, Math.min(560, pic.lm[j][0] + dx * w)).toFixed(1); pic.lm[j][1] = +Math.max(0, Math.min(560, pic.lm[j][1] + dy * w)).toFixed(1) } delete D.heads[mood]; if (mood === "calm") D.heads = {}; show() }; show();
  $$("[data-dot]").forEach(b => { let p = null; const i = +b.dataset.dot; b.onpointerdown = e => { p = [e.clientX, e.clientY]; try { b.setPointerCapture(e.pointerId) } catch { } b.classList.add("on"); e.preventDefault() }; b.onpointermove = e => { if (!p) return; const u = 560 / box.clientWidth / Z / (SET.big ? 1.2 : 1); nudge(i, (e.clientX - p[0]) * u, (e.clientY - p[1]) * u); p = [e.clientX, e.clientY] }; b.onpointerup = b.onpointercancel = () => { p = null; b.classList.remove("on") }; b.onkeydown = e => { const d = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] }[e.key]; if (d) { e.preventDefault(); nudge(i, ...d) } } });
  $("#dDraw").onclick = () => { snd.ding(); D.tab = mood === "calm" ? "face" : "moods"; mood === "calm" && !D.deep ? closest() : mirror() }; $("#dBack").onclick = () => { pic.lm = JSON.parse(back); nudge(0, 0, 0); snd.pop() }; $("#dNew").onclick = () => selfie(mood)
}

/* ---------- the face, drawn ---------- */
const headFor = m => { const own = m !== "calm" && !!D.pics[m], p = D.pics[own ? m : "calm"], K = CAST.pick; return ART.draw(ART.fit(p.lm), p.lm, { ...D.set, skin: K.skin[D.o.skin], hair: K.tint[D.o.tint], iris: ART.eyes[D.set.iris], man: D.o.man, bare: /bald|fade|crop/.test(K.hair[D.o.hair]) }, m, own) };
const wearing = (m, o = D.o, h = D.heads[m]) => CAST.show({ ...CAST.build(o), heads: D.pics.calm ? { [m]: h, calm: h } : null }, m);
const paint = () => { const m = D.mood; if (D.pics.calm) { try { D.heads[m] = headFor(m) } catch { D.pics = {}; D.heads = {} } } const G = $("#dGlass"); if (G) G.innerHTML = wearing(m) };
const redo = () => { D.heads = {}; paint() };
/* small faces to choose from, each with one thing changed. called: what a screen reader says for one */
const called = (k, i, n) => { const x = CAST.pick[k][i], w = Array.isArray(x) ? x[0] : /^[a-z]+$/.test(x) ? x : ""; return WON[k + i]?.[0] || (x ? `${cap((w || "choice").replace("stache", "mustache"))}, ${i + 1} of ${n}` : "None") };
const tries = (k, n, look = i => ({ ...D.o, [k]: i }), on = i => D.o[k] === i) => `<div class="tries">${Array.from({ length: n }, (_, i) => { const shut = !owned(k, i); return `<button type="button" data-set="${k}" data-v="${i}" aria-pressed="${on(i)}" ${shut ? `class="shut" aria-label="Not won yet: ${WON[k + i][1]}"` : `aria-label="${called(k, i, n)}"`}>${CAST.show({ ...CAST.build(look(i)), heads: D.pics.calm && D.heads.calm ? { calm: D.heads.calm } : null }, "calm")}${shut ? "<i>?</i>" : ""}</button>` }).join("")}</div>`;
const dabs = (k, a, on = D.o[k], what = "set") => `<div class="dabs ${k}">${a.map((c, i) => `<button type="button" data-${what}="${k}" data-v="${i}" aria-pressed="${on === i}" aria-label="${{ skin: "Skin tone", tint: "Hair color", iris: "Eye color" }[k] || "Color"} ${i + 1} of ${a.length}" style="background:${Array.isArray(c) ? `linear-gradient(135deg,${c[0]} 62%,${c[1]} 62%)` : c}"></button>`).join("")}</div>`;
const finishes = () => `<div class="tries three">${ART.finish.map(([n, f], i) => { const was = D.set; D.set = { ...was, ...f }; const h = headFor("calm"); D.set = was; const on = Object.keys(f).every(k => was[k] === f[k]); return `<button type="button" data-fin="${i}" aria-pressed="${on}"><span class="near">${wearing("calm", { ...D.o, prize: 0 }, h)}</span>${n}</button>` }).join("")}</div>`;
/* a finish, a skin tone, an eye color: the same three choices on two pages. after() draws whatever page they're on */
const wireFace = after => { $$("[data-fin]").forEach(b => b.onclick = () => { Object.assign(D.set, ART.finish[+b.dataset.fin][1]); snd.pop(); redo(); after() }); $$('[data-set="skin"]').forEach(b => b.onclick = () => { D.o.skin = +b.dataset.v; D.mine.skin = 1; snd.pop(); redo(); after() }); $$("[data-iris]").forEach(b => b.onclick = () => { D.set.iris = +b.dataset.v; snd.pop(); redo(); after() }) };

/* ---------- right after the photo: two things only she can say for sure. A phone can't tell somebody's skin from the light it was taken in ---------- */
function colors() {
  if (D.mine.skin && D.mine.tint) return closest(1); const K = CAST.pick;
  dressPage(1, `<div class="card ask2"><div class="mine1"><span><img src="${D.pics.calm.src}" alt="Your photo"></span><h2>Two taps and I'll draw you</h2></div><h3>The skin tone closest to yours</h3>${dabs("skin", K.skin, D.mine.skin ? D.o.skin : -1)}<h3>And your hair</h3>${dabs("tint", K.tint, D.mine.tint ? D.o.tint : -1)}<button class="lnk2" id="aRe" type="button">Take another photo</button></div>`); snd.pop(); $("#aRe").onclick = () => selfie("calm"); $('[data-way="2"]').disabled = true; let on = 0;
  $$("[data-set]").forEach(b => b.onclick = () => { const k = b.dataset.set; D.o[k] = +b.dataset.v; D.mine[k] = 1; snd.pop(); $$(`[data-set="${k}"]`).forEach(x => x.setAttribute("aria-pressed", x === b)); clearTimeout(on); if (D.mine.skin && D.mine.tint) on = later(() => closest(1), 450) })
}
/* ---------- which one is you? ---------- */
function closest(fresh) {
  dressPage(1, `<div class="mband small"><div class="mirror${fresh ? " on" : ""}"><div class="glass near" id="dGlass"></div></div></div><div class="card" id="dPick"></div>`); if (fresh) { snd.ding(); later(() => $(".mirror")?.classList.remove("on"), 1200) } D.mood = "calm"; redo();
  const draw = () => { const y = scrollY; $("#dPick").innerHTML = `<h2>Which one is most like you?</h2>${finishes()}<h3>Eyes</h3>${dabs("iris", ART.eyes, D.set.iris, "iris")}<h3>Skin</h3>${dabs("skin", CAST.pick.skin)}<h3>Hair</h3>${dabs("tint", CAST.pick.tint)}<button class="btn pri" id="cSave" type="button">That's me! Save it</button><button class="btn" id="cMore" type="button">Hairstyle, clothes and more</button><div class="row ends"><button class="lnk2" id="cDots" type="button">Something's off</button><button class="lnk2" id="cRe" type="button">Take another</button></div>`; wireFace(draw); $$('[data-set="tint"]').forEach(b => b.onclick = () => { D.o.tint = +b.dataset.v; D.mine.tint = 1; snd.pop(); redo(); draw() }); scrollTo(0, y); $("#cSave").onclick = saveArt; $("#cMore").onclick = () => { D.tab = "hair"; mirror() }; $("#cDots").onclick = () => lineUp("calm"); $("#cRe").onclick = () => selfie("calm") }; draw()
}

/* ---------- three: the mirror, and everything that can be changed ---------- */
function mirror(fresh) {
  if (!D.deep) D.from = snap(); D.deep = 1; const photo = !!D.pics.calm, T = [["face", "Face"], ["hair", "Hair"], ["wear", "Outfit"], ["more", "Extras"], ["moods", "Moods"]]; if (!T.some(t => t[0] === D.tab)) D.tab = T[0][0];
  dressPage(2, `<div class="mband"><div class="mirror${fresh ? " on" : ""}"><div class="glass" id="dGlass"></div></div></div><div class="row keepers"><button class="btn pri" id="dSave" type="button">That's me! Save it</button><button class="btn" id="dRe" type="button">${photo ? "Retake" : "Add my face"}</button></div><div class="seg tabs" role="group" aria-label="What to change">${T.map(([k, l]) => `<button type="button" data-tab="${k}">${l}</button>`).join("")}</div><div class="card" id="dTab"></div><button class="btn pri" id="dSave2" type="button">That's me! Save it</button><div class="row ends"><button class="lnk" id="dWho" type="button">Change character</button><button class="lnk" id="dReset" type="button">Undo all my changes</button></div>`);
  if (fresh) { snd.ding(); later(() => $(".mirror")?.classList.remove("on"), 1500) } if (D.tab !== "moods") D.mood = "calm"; paint(); tab();
  $$("[data-tab]").forEach(b => b.onclick = () => { D.tab = b.dataset.tab; if (D.tab !== "moods" && D.mood !== "calm") { D.mood = "calm"; paint() } tab() }); $("#dSave").onclick = $("#dSave2").onclick = saveArt; $("#dRe").onclick = () => selfie("calm"); $("#dWho").onclick = pickOne;
  $("#dReset").onclick = () => { const s = structuredClone(D.from); Object.assign(D, s, { heads: {}, mood: "calm" }); snd.pop(); mirror() }
}
const slide = (k, l, a, b) => `<label class="slide"><span>${l}</span><input type="range" min="0" max="1" step=".05" value="${D.set[k]}" data-sl="${k}"><small>${a}</small><small>${b}</small></label>`;
function tab() {
  const K = CAST.pick, photo = !!D.pics.calm, t = D.tab, el = $("#dTab"); $$("[data-tab]").forEach(b => b.setAttribute("aria-pressed", b.dataset.tab === t)); $("#dGlass").classList.toggle("near", photo && t === "face");
  el.innerHTML = t === "face" ? photo ? `${finishes()}<h3>Skin</h3>${dabs("skin", K.skin)}<h3>Eyes</h3>${dabs("iris", ART.eyes, D.set.iris, "iris")}<h3>Fine tuning</h3>${slide("own", "Likeness", "gentle", "bold") + slide("line", "Lines", "none", "more") + slide("shade", "Shading", "less", "more") + slide("eyes", "Eyes", "smaller", "bigger") + slide("lips", "Lips", "softer", "brighter")}<div class="set1"><span>Lashes and blush</span><div class="seg">${["On", "Off"].map((x, i) => `<button type="button" data-plain="${i}" aria-pressed="${!!D.set.plain === !!i}">${x}</button>`).join("")}</div></div><h3>Details</h3>${tries("more", K.more.length)}<button class="lnk2" id="fDots" type="button">Something in the wrong place? Line it up</button><button class="lnk2" id="fDrawn" type="button">Go back to a drawn face</button>` : `<h3>Skin</h3>${dabs("skin", K.skin)}<h3>Details</h3>${tries("more", K.more.length)}`
    : t === "hair" ? `${tries("hair", K.hair.length)}<h3>Color</h3>${dabs("tint", K.tint)}` : t === "wear" ? `${tries("wear", K.wear.length)}<h3>Color</h3>${dabs("cloth", K.cloth)}<h3>Backdrop</h3>${tries("bg", K.bg.length)}`
      : t === "more" ? `<h3>Prizes you've won</h3>${tries("prize", K.prize.length, i => CAST.don({ ...D.o, prize: 0, neck: 0 }, i), i => CAST.wears(D.o, i))}<p class="hint" id="pHow">${plural(K.prize.length - 1 - K.prize.filter((_, i) => i && owned("prize", i)).length, "prize")} still to win. Tap one to see how.</p><h3>Glasses</h3>${tries("specs", K.specs.length)}<h3>Earrings</h3>${tries("ears", K.ears.length)}`
        : `<p>Your face changes as you play. Tap one to see it.</p><div class="tries five">${Object.entries(MOODS).map(([m, [l]]) => `<button type="button" data-mood="${m}" aria-pressed="${D.mood === m}"><span class="mini"></span>${l}</button>`).join("")}</div><div id="mShot"></div>`;
  const again = () => { const y = scrollY; tab(); scrollTo(0, y) };
  $$("[data-sl]").forEach(r => { let q = 0; r.oninput = () => { D.set[r.dataset.sl] = +r.value; if (!q) q = requestAnimationFrame(() => { q = 0; redo() }) }; r.onchange = () => { cancelAnimationFrame(q); q = 0; redo() } });
  $$("[data-set]").forEach(b => b.onclick = () => { const k = b.dataset.set, v = +b.dataset.v; if (!owned(k, v)) { const h = $("#pHow") || el.appendChild(Object.assign(document.createElement("p"), { id: "pHow", className: "hint" })); h.textContent = `${WON[k + v][0]}: ${WON[k + v][1]}`; h.classList.add("told"); return snd.pop() } if (k === "prize") D.o = CAST.don(D.o, v, 1); else D.o[k] = v; if (/skin|tint|specs|more/.test(k)) D.mine[k] = 1; snd.pop(); if (k === "more" && v > 1) D.set.plain = true; if (/tint|hair|more/.test(k)) redo(); else paint(); $$(`[data-set="${k}"]`).forEach(x => x.setAttribute("aria-pressed", k === "prize" ? CAST.wears(D.o, +x.dataset.v) : +x.dataset.v === v)); if (/tint|cloth|skin/.test(k)) again() });
  if (t === "face" && photo) { wireFace(again); $$("[data-plain]").forEach(b => b.onclick = () => { D.set.plain = b.dataset.plain === "1"; snd.pop(); redo(); again() }); $("#fDrawn").onclick = () => { D.pics = {}; D.heads = {}; mirror() }; $("#fDots").onclick = () => lineUp("calm") }
  if (t === "moods") {
    if (photo) for (const m in MOODS) D.heads[m] ||= headFor(m); for (const m in MOODS) $(`[data-mood="${m}"] .mini`).innerHTML = wearing(m);
    const shot = () => { const m = D.mood, l = MOODS[m][0].replace(/[!.]/g, "").toLowerCase(); $("#mShot").innerHTML = photo && /happy|wow|oops/.test(m) ? `<div class="row"><button class="btn" id="mSelf" type="button">${D.pics[m] ? "Retake this one" : `Take a real selfie for "${l}"`}</button>${D.pics[m] ? '<button class="btn" id="mDrop" type="button">Use the drawn one</button>' : ""}</div>${D.pics[m] ? '<button class="lnk2" id="mDots" type="button">Something\'s off? Line it up</button>' : ""}` : `<p class="hint">${photo ? "" : "Add your face and these all become you."}</p>`; if ($("#mSelf")) $("#mSelf").onclick = () => selfie(m); if ($("#mDots")) $("#mDots").onclick = () => lineUp(m); if ($("#mDrop")) $("#mDrop").onclick = () => { delete D.pics[m]; delete D.heads[m]; paint(); tab() } };
    $$("[data-mood]").forEach(b => b.onclick = () => { D.mood = b.dataset.mood; $$("[data-mood]").forEach(x => x.setAttribute("aria-pressed", x === b)); snd.pop(); paint(); shot() }); shot()
  }
}
/* ---------- saving, and the big reveal ---------- */
async function saveArt(e) {
  const b = e?.currentTarget || $("#dSave") || $("#cSave") || $("#barT"), d = D, g = gen; for (const x of $$("#dSave,#dSave2,#cSave")) x.disabled = true; let heads = null;
  if (D.pics.calm) { heads = {}; try { for (const m in MOODS) { b.textContent = MOODS[m][1]; await new Promise(r => setTimeout(r, calm.matches ? 60 : 260)); if (g !== gen || D !== d) return; heads[m] = headFor(m) } } catch { heads = null } }
  /* a link carries the look, never the face */
  SET.look = CAST.code(D.base, D.o); SET.made = 1; saveSet();
  const kept = !heads ? mem.put("me", null) : mem.put("me", { heads, set: D.set, mine: D.mine, pics: D.pics }) || mem.put("me", { heads, set: D.set, mine: D.mine, pics: { calm: D.pics.calm } }) || mem.put("me", { heads, set: D.set, mine: D.mine }); CAST.setMe(SET.look, heads); D.was = state(); stub("star"); step("me"); reveal(kept)
}
function reveal(kept) {
  const n = SET.name, done = D.then, up = above(); page("Dressing room", `<div class="stagey"><i class="beam"></i><div class="sign"><div class="box"><small>Tonight, starring</small><b>${esc(n || "You")}</b></div></div><div class="hero1">${CAST.figure("me", "happy")}</div></div>${kept ? "" : '<p class="note">This phone is short on space, so your new look may not be here next time.</p>'}<div class="card final"><p class="win">Look at you!</p><p>That's you on your podium from now on.</p><button class="btn pri" id="rDone" type="button">${done === home ? "Done" : done === settings ? "Back to Settings" : done === progress ? "Back to My progress" : "Back to the show"}</button><div class="row"><button class="btn" id="rPic" type="button">Get a picture to send</button><button class="btn" id="rMore" type="button">Change something</button></div><div id="rImg"></div></div>`, "dress done", up); $("#barT").textContent = "Dressing room";
  curtainUp(); later(() => { snd.win(); party(70, 1) }, calm.matches ? 0 : 900); $("#rDone").onclick = () => NEWS.length ? gift(done) : done(); $("#rMore").onclick = () => room(done); $("#rPic").onclick = async e => { e.target.disabled = true; try { $("#rImg").innerHTML = `<img src="${await poster()}" width="900" height="1000" alt="Your player art on the marquee"><p class="hint"><b>Press and hold the picture</b> to save it, copy it or send it. Results you send show your hair and outfit, but only this picture shows your face.</p>`; $("#rImg").scrollIntoView({ behavior: calm.matches ? "auto" : "smooth", block: "end" }) } catch { $("#rImg").innerHTML = '<p class="hint">The picture didn\'t come out. Try a screenshot instead.</p>' } }
}
/* The player on a marquee, as a picture that can be saved or sent */
async function poster() {
  const c = canvasOf(900, 1000), g = c.getContext("2d"), svg = CAST.face("me", "happy").replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" width="760" height="760" '), im = await picture("data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg)); try { await document.fonts.load('60px Limelight') } catch { }
  const s = g.createLinearGradient(0, 0, 90, 0); for (let x = 0; x < 900; x += 90) { const k = g.createLinearGradient(x, 0, x + 90, 0); [["#6d0b23", 0], ["#8e1331", .3], ["#a3193c", .52], ["#8e1331", .74], ["#6d0b23", 1]].forEach(([a, b]) => k.addColorStop(b, a)); g.fillStyle = k; g.fillRect(x, 0, 91, 1000) }
  g.fillStyle = "#c81f45"; g.beginPath(); g.arc(450, 410, 392, 0, 7); g.fill(); g.drawImage(im, 90, 50, 720, 720); for (let i = 0; i < 40; i++) { const a = i * Math.PI / 20; g.fillStyle = i % 2 ? "#ffe2a0" : "#fff6dc"; g.beginPath(); g.arc(450 + 376 * Math.cos(a), 410 + 376 * Math.sin(a), 11, 0, 7); g.fill() }
  g.fillStyle = "#fff3da"; g.beginPath(); g.roundRect(110, 800, 680, 150, 18); g.fill(); g.textAlign = "center"; g.fillStyle = "#c81f45"; g.font = "84px Limelight, serif"; g.fillText(SET.name || "Contestant", 450, 886, 640); g.fillStyle = "#2b0c14"; g.font = "600 30px 'Barlow Condensed', sans-serif"; g.fillText("Ready for the wheel  ·  Wheel Prep", 450, 930, 640); return c.toDataURL("image/jpeg", .92)
}

/* ---------- prizes to wear ---------- */
/* What is won, and how. The key is the choice it opens in the dressing room; the last item is the ticket stub that opens it. */
const WON = {
  prize1: ["Tiara", "Solve your first puzzle at the wheel", "first"], prize2: ["Star shades", "Solve a bonus puzzle", "bonus"], prize3: ["Top hat", "Win a game night", "night"], prize4: ["Party hat", "Play on three different days", "three"], prize5: ["Crown", "Beat somebody at a challenge", "beat"], prize6: ["Feather boa", "Finish your first steps", "steps"], prize7: ["Medal", "Collect 12 stars on the Road", "dozen"], prize8: ["Big bow", "Create your player", "star"],
  bg8: ["Spotlight backdrop", "Solve with half the letters or fewer", "half"], bg9: ["Confetti backdrop", "Solve ten puzzles at the wheel", "tenth"], bg10: ["Night sky backdrop", "Collect 6 stars on the Road", "six"], bg11: ["Marquee backdrop", "Play seven days running", "week"]
}, owned = (k, i) => !WON[k + i] || !!ST.stubs[WON[k + i][2]];
/* Twins shouldn't win the same first prize on the same night: whoever came by an invitation gets the boa first and the tiara later */
const twinPrize = () => { if (mem.get("guest", 0) && WON.prize1[2] === "first") for (const i of [1, 2]) [WON.prize1[i], WON.prize6[i]] = [WON.prize6[i], WON.prize1[i]] }; twinPrize();
/* Prizes just won wait here until the player is off the stage; then one card says so */
const NEWS = kept("news", v => Array.isArray(v) ? v : []), prizeFor = id => { const k = Object.keys(WON).find(k => WON[k][2] === id); if (k && !NEWS.includes(k)) { NEWS.push(k); mem.set("news", NEWS) } return k };
const won1 = (o, k) => { const [, w, i] = k.match(/([a-z]+)(\d+)/); return w === "prize" ? CAST.don(o, +i) : { ...o, [w]: +i } }, wearIt = k => { const o = won1(CAST.read(SET.look), k), was = changed(); SET.look = CAST.code(SET.look[0], o); saveSet(); putOn(); refresh(); if (D) { D.o = won1(D.o, k); if (!was) D.was = state() } };
function gift(then) {
  if (!NEWS.length || $("#gift") || document.body.dataset.view === "play") return; if ($("#help,#hold,#film")) return void later(() => gift(then), 700); settle(500); const all = NEWS.splice(0).sort((a, b) => (b === "prize5") - (a === "prize5") || b.startsWith("prize") - a.startsWith("prize")), grad = all.some(x => WON[x][2] === "steps"), k = all[0], more = all.slice(1).map(x => WON[x][0].toLowerCase()), o = won1(CAST.read(SET.look), k); mem.set("news", NEWS);
  const e = document.createElement("div"); e.id = "gift"; e.innerHTML = `<div class="card final" role="dialog" aria-modal="true" aria-label="A prize"><p class="kick">You won a prize</p><div class="gface">${CAST.show({ ...CAST.build(o), heads: CAST.heads() }, "happy")}</div><p class="win">${WON[k][0]}</p><p>${grad && WON[k][2] === "steps" ? "That's all five first steps. You know the whole game now!" : past(WON[k][1]) + "."}${more.length ? ` You won ${more.length > 1 ? more.slice(0, -1).map(x => "the " + x).join(", ") + " and " : ""}the ${more[more.length - 1]}, too.` : ""}</p><button class="btn pri" type="button" data-g="1">Put it on</button><button class="lnk2" type="button" data-g="0">Keep it in the dressing room</button></div>`; document.body.append(e); snd.win(); party(30, 1);
  e.onclick = x => { const b = x.target.closest("[data-g]"); if (!b && (x.target !== e || tooSoon())) return; if (b?.dataset.g === "1") { wearIt(k); snd.ding() } e.remove(); settle(); if (typeof then === "function") then() }; e.querySelector("[data-g]").focus({ preventScroll: true })
}
