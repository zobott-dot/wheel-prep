/* The dressing room's artist: turns a selfie into player art. Nothing is traced from the photo. It gives the measurements of the
   face, sixty-eight points of it, and a hint of its colors; from those the face is drawn the way the stock characters are, in
   clean flat shapes, so it comes out the same in any light. Everything is worked out in art units, the same 100 by 100 square
   the characters are drawn in (cast.js), and on the phone itself: no photo leaves it. */
const ART = (() => {
  const EYE = 46, clamp = (v, a, b) => v < a ? a : v > b ? b : v, mid = (a, b, t = .5) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), mean = a => a.reduce((s, p) => [s[0] + p[0] / a.length, s[1] + p[1] / a.length], [0, 0]), r1 = v => +v.toFixed(1), r2 = v => +v.toFixed(2);
  /* ---------- color, in a space where equal steps look equal (OKLab) ---------- */
  const lin = i => (i /= 255) <= .04045 ? i / 12.92 : ((i + .055) / 1.055) ** 2.4, gam = v => 255 * clamp(v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055, 0, 1);
  const lab = ([r, g, b]) => { const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b); return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s] };
  const hex = ([L, a, b]) => { const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3; return "#" + [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map(v => Math.round(gam(v)).toString(16).padStart(2, "0")).join("") };
  const unhex = h => lab([1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16)))), blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  /* ---------- soft shapes ---------- */
  /* a closed curve through points */
  const loop = p => { const n = p.length, g = i => p[(i + n) % n]; let d = `M${p[0].map(r2).join(" ")}`; for (let i = 0; i < n; i++) { const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2); d += `C${[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(r2).join(" ")}` } return d + "z" };
  /* an open one, for a pen line */
  const line = p => { let d = `M${p[0].map(r2).join(" ")}`; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(p.length - 1, i + 2)]; d += `C${[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(r2).join(" ")}` } return d };
  /* a tapered stroke through points: h is how thick it is above each point */
  const brush = (p, h) => loop([...p, ...p.map((q, i) => [q[0], q[1] - h[i]]).reverse()]);
  const oval = (x, y, a, b) => `M${r2(x - a)} ${r2(y)}a${r2(a)} ${r2(b)} 0 1 0 ${r2(2 * a)} 0a${r2(a)} ${r2(b)} 0 1 0 ${r2(-2 * a)} 0z`;
  /* ---------- where the face goes: eyes level, middle in the middle, as big as the character's own head ---------- */
  function fit(lm) {
    const L = mean(lm.slice(36, 42)), R = mean(lm.slice(42, 48)), t = Math.atan2(R[1] - L[1], R[0] - L[0]), c = Math.cos(t), s = Math.sin(t), e = mid(L, R), chin = lm[8], tall = Math.abs((chin[1] - e[1]) * c - (chin[0] - e[0]) * s), k = Math.min(37.5 / dist(lm[0], lm[16]), 29 / tall), j = mid(lm[1], lm[15]), off = ((j[0] - e[0]) * c + (j[1] - e[1]) * s) / 2;
    return { x: e[0] + off * c, y: e[1] + off * s, k, t }
  }
  const to = (f, p) => { const x = p[0] - f.x, y = p[1] - f.y, c = Math.cos(f.t), s = Math.sin(f.t); return [(x * c + y * s) * f.k + 50, (y * c - x * s) * f.k + EYE] };
  /* an everyday face. What makes a face its own is how it differs from this one, and a drawing says that a little louder. */
  const PLAIN = [31.7, 46, 32.1, 50.8, 32.9, 55.2, 33.8, 59.3, 35.3, 63.9, 37.7, 67.7, 40.6, 70.4, 44.3, 73.3, 50, 75, 55.7, 73.3, 59.4, 70.4, 62.3, 67.7, 64.7, 63.9, 66.2, 59.3, 67.1, 55.2, 67.9, 50.8, 68.3, 46, 35.6, 42, 37.6, 40.6, 40.4, 40.2, 43, 40.6, 45.3, 41.6, 54.7, 41.6, 57, 40.6, 59.6, 40.2, 62.4, 40.6, 64.4, 42, 50, 46.6, 50, 50, 50, 53.1, 50, 55.8, 46.8, 57.3, 48.2, 57.8, 50, 58.2, 51.8, 57.8, 53.2, 57.3, 39.1, 45.8, 40.6, 45.1, 42.9, 45.1, 45, 46.3, 43.2, 46.9, 40.7, 46.8, 55, 46.3, 57.1, 45.1, 59.4, 45.1, 60.9, 45.8, 59.3, 46.8, 56.8, 46.9, 42.6, 62.2, 45.2, 61.6, 48.5, 61.1, 50, 61.4, 51.5, 61.1, 54.8, 61.6, 57.4, 62.2, 54.6, 65.2, 52.3, 66.4, 50, 66.8, 47.7, 66.4, 45.4, 65.2, 43.1, 62.3, 47.8, 62.5, 50, 62.6, 52.2, 62.5, 56.9, 62.3, 52.1, 64.3, 50, 64.5, 47.9, 64.3];
  const plain = i => [PLAIN[2 * i], PLAIN[2 * i + 1]];
  /* A mood moves the points about before they are drawn: [which, right, down]. A selfie taken for that mood needs none. */
  const PULL = { calm: [], think: [[[17, 18, 19, 20, 21], 0, -1.7]], happy: [[[17, 18, 19, 20, 21, 22, 23, 24, 25, 26], 0, -.8]], wow: [[[17, 18, 19, 20, 21, 22, 23, 24, 25, 26], 0, -2.3]], oops: [[[20, 21], .3, -1.6], [[22, 23], -.3, -1.6]] };
  /* ---------- the mouth: her own lips, moved by the mood ---------- */
  function mouth(q, mood, own) {
    const c0 = q[48], c1 = q[54], c = mid(c0, c1), w = Math.max(4.6, dist(c0, c1) / 2), tilt = (c1[1] - c0[1]) / 2 * .5, top = clamp((q[62][1] - q[51][1]), .9, 2.4), low = clamp(q[57][1] - q[66][1], 1.1, 2.9), gap = q[66][1] - q[62][1], open = gap > .64 /* lips this far apart are showing teeth */, X = c[0], P = (x, y) => [X + x, y + tilt * x / w];
    /* u: the line where the upper lip ends, v: where the lower one begins, each as five heights from corner to corner */
    let W = w, Y = c[1], u, v; const dip = clamp((q[62][1] + q[66][1]) / 2 - c[1], -.6, 3.2);
    if (own || mood === "calm") { const a = i => q[i][1] - c[1] - tilt * (q[i][0] - X) / w; u = [0, a(61), a(62), a(63), 0]; if (open) { v = [0, a(67), a(66), a(65), 0]; const m = Math.max(0, 2.1 - gap); [.7, 1, .7].forEach((x, i) => v[i + 1] += m * x) } else { u = u.map((y, i) => i % 4 ? (y + a([0, 67, 66, 65][i])) / 2 : own ? 0 : -.55); v = u } }
    else if (mood === "happy") { W = Math.min(w * (open ? 1.06 : 1.14), 9.4); Y -= .9; const m = Math.max(open ? gap + .9 : 3.6, 3.6); u = [0, 1, 1.3, 1, 0]; v = [0, 1 + m * .78, 1.3 + m, 1 + m * .78, 0] }
    else if (mood === "wow") { W = w * .56; Y = Math.min(c[1] + dip, c[1] + 1.4) + .4; u = [0, -2, -2.7, -2, 0]; v = [0, 2.4, 3.3, 2.4, 0] }
    else if (mood === "oops") { W = w * .86; Y += .5; u = v = [.5, .55, .5, -.1, -1.3] }
    else { W = w * .78; Y += .3; u = v = [.3, .1, 0, -.1, -.5] }
    const xs = [-W, -W * .52, 0, W * .52, W], up = xs.map((x, i) => P(x, Y + u[i])), dn = xs.map((x, i) => P(x, Y + v[i])), isOpen = v[2] - u[2] > .9, t = mood === "wow" ? 1.2 : top, b = mood === "wow" ? 1.4 : mood === "happy" ? low * .85 : low;
    const lips = loop([P(-W - .35, Y + u[0]), P(-W * .55, Y + u[1] - t * .82), P(-W * .2, Y + u[2] - t * 1.08), P(0, Y + u[2] - t * .84), P(W * .2, Y + u[2] - t * 1.08), P(W * .55, Y + u[3] - t * .82), P(W + .35, Y + u[4]), P(W * .6, Y + v[3] + b * .78), P(0, Y + v[2] + b), P(-W * .6, Y + v[1] + b * .78)]), B = { under: Y + v[2] + b, over: Y + u[2] - t, y: Y, half: W, x: X };
    if (!isOpen) return [{ l: lips, q: brush(up, [.1, .44, .52, .44, .1]) }, B];
    const hole = loop([...up, ...dn.slice(1, 4).reverse()]), g = v[2] - u[2]; return [{ l: lips, m: hole, t: mood === "wow" ? "" : loop([...up.map(p => [p[0], p[1] - .5]), ...up.map((p, i) => [p[0], p[1] + Math.min(g * .56, 2.3) * [.4, .95, 1, .95, .4][i]]).reverse()]), g: g > 2.6 ? loop([P(-W * .5, Y + v[2] + .4), P(0, Y + v[2] - Math.min(1.5, g * .34)), P(W * .5, Y + v[2] + .4), P(0, Y + v[2] + 2)]) : "" }, B]
  }
  /* where it sits + its 68 points + settings -> flat shapes in the character's own style.
     settings: line, shade, eyes, lips from 0 to 1; plain, no winged lashes and no blush; man, heavier brows and quieter lips; own, how loudly to say what's different about this face; skin, hair, iris as colors; tint, how the lips differ from the skin */
  function draw(f, lm, o, mood = "calm", own) {
    let q = lm.map(p => to(f, p)); const loud = own ? 1 : 1 + (o.own ?? .12);
    q = q.map((p, i) => { const z = plain(i), d = i < 17 ? 1 + (loud - 1) * .7 : loud; return [z[0] + clamp((p[0] - z[0]) * d, -9, 9), z[1] + clamp((p[1] - z[1]) * d, -9, 9)] });
    for (const [ids, dx, dy] of own ? [] : PULL[mood] || []) for (const i of ids) q[i] = [q[i][0] + dx, q[i][1] + dy];
    /* the outline: her own jaw, evened out a little left to right, under a round top */
    let jaw = q.slice(0, 17); const flip = jaw.map((_, i) => [100 - jaw[16 - i][0], jaw[16 - i][1]]); jaw = jaw.map((p, i) => mid(p, flip[i], .45)); for (let k = 0; k < 2; k++) jaw = jaw.map((p, i) => i && i < 16 ? mid(p, mid(jaw[i - 1], jaw[i + 1])) : p);
    const l0 = jaw[0], r0 = jaw[16], outline = loop([...jaw, [r0[0] - .2, r0[1] - 7], [r0[0] - 3.2, 29], [r0[0] - 9.5, o.bare ? 24 : 26], [50, o.bare ? 22.5 : 25], [l0[0] + 9.5, o.bare ? 24 : 26], [l0[0] + 3.2, 29], [l0[0] + .2, l0[1] - 7]]);
    /* the eyes: her own shape, opened up the way the characters' are */
    const big = 1 + .06 + o.eyes * .34 + (mood === "wow" && !own ? .12 : 0), joy = mood === "happy" && !own ? .2 : 0, wide = p => dist(p[0], p[3]), tall = p => (dist(p[1], p[5]) + dist(p[2], p[4])) / 2, both = [q.slice(36, 42), q.slice(42, 48)], isOpen = p => tall(p) > wide(p) * .15, ease = (tall(both[0]) + tall(both[1])) / 2, span = (wide(both[0]) + wide(both[1])) / 2;
    const lids = both.map(p => { const z = mean(p), h = Math.max(ease * (1.12 + o.eyes * .5), span * (.36 + o.eyes * .16)) / Math.max(.5, tall(p)) * (mood === "wow" && !own ? 1.22 : 1), s = span / wide(p); return p.map((v, i) => [z[0] + (v[0] - z[0]) * big * (s + 1) / 2, z[1] + (v[1] - z[1]) * h * big * (i > 3 && joy ? 1 - joy : 1)]) }), gx = { think: .15, oops: .1 }[mood] ?? 0, gy = { think: -.16 }[mood] ?? 0;
    const iris = lids.map((l, i) => { if (!isOpen(both[i])) return null; const z = mean(l), w = wide(l), h = tall(l); return [z[0] + (own ? 0 : gx * w), z[1] + (own ? 0 : gy * h) - h * .02, clamp(w * .285, 1.6, h * .62 + .3) * (mood === "wow" && !own ? .86 : 1)] });
    const lash = (p, s) => { const [o0, m0, m1, n0] = s > 0 ? [p[0], p[1], p[2], p[3]] : [p[3], p[2], p[1], p[0]]; return o.plain ? brush([o0, m0, m1, n0], [.3, .8, .8, .3]) : brush([[o0[0] - 1.1 * s, o0[1] - .7], o0, m0, m1, n0], [.15, .95, 1.2, 1, .3]) }, shutEye = (p, s) => { const o0 = s > 0 ? p[0] : p[3], n0 = s > 0 ? p[3] : p[0], z = mean(p); return brush([o0, [mid(o0, z)[0], z[1] + .8], [z[0], z[1] + 1.1], [mid(n0, z)[0], z[1] + .8], n0], [.2, 1.15, 1.35, 1.15, .2]) };
    const v = lids.map((l, i) => isOpen(both[i]) ? lash(l, i ? -1 : 1) : shutEye(l, i ? -1 : 1)).join(""), w = lids.map((l, i) => isOpen(both[i]) ? loop(l) : "").join(""), lift = Math.max(0, Math.max(...[[37, 19], [38, 20], [43, 23], [44, 24]].map(([e, b]) => q[b][1] - (lids[e < 42 ? 0 : 1][(e - 36) % 6][1] - 3.6)))), arch = (p, s) => brush((s > 0 ? p : [...p].reverse()).map(z => [z[0], z[1] + .75 - lift]), [.35, 1, 1.5, 1.75, 1.45].map(h => h * (.86 + o.line * .4) * (o.man ? 1.3 : 1)));
    const [M, lipBox] = mouth(q, mood, own), e = lids.map(mean), chin = jaw[8][1];
    /* pen lines, only as many as were asked for: the fold of the eyelid, then the smile, then under the eyes */
    const pen = [], L = o.line; if (L > .04) { lids.forEach((l, i) => { if (isOpen(both[i])) pen.push(line([l[0], l[1], l[2], l[3]].map((p, k) => [p[0] + (p[0] - e[i][0]) * .06, p[1] - [.9, 2, 2, 1.1][k]]))) }) } if (L > .3) [[31, 48, -1], [35, 54, 1]].forEach(([n, m, s]) => { const a = [q[n][0] + 1.3 * s, q[n][1] - .6], b = [lipBox.x + s * (lipBox.half + 1.9), q[m][1] - (mood === "happy" ? 1.6 : .2)]; pen.push(line([a, [mid(a, b)[0] + .9 * s, mid(a, b)[1] - .4], b])) }); if (L > .62) lids.forEach((l, i) => pen.push(line([l[0], l[5], l[4]].map((p, k) => [p[0] + (i ? .6 : -.6) * 0, p[1] + [1.3, 1.9, 1.9][k]]))));
    /* whiskers, for whoever has them */
    const bx = lipBox.x, bh = lipBox.half, nose = q[33][1], beard = loop([...jaw.slice(2, 15).map(p => [p[0] + (p[0] - 50) * .012, p[1] + .5]), [jaw[14][0] - 2.4, jaw[14][1] + 1], [bx + bh + 2.6, lipBox.y - 1.6], [bx + bh * .55, nose + 1.7], [bx, nose + 1.9], [bx - bh * .55, nose + 1.7], [bx - bh - 2.6, lipBox.y - 1.6], [jaw[2][0] + 2.4, jaw[2][1] + 1]]), stache = loop([[bx - bh - 1.5, lipBox.y + .4], [bx - bh * .6, lipBox.over - 1.9], [bx - .6, lipBox.over - 1.7], [bx + .6, lipBox.over - 1.7], [bx + bh * .6, lipBox.over - 1.9], [bx + bh + 1.5, lipBox.y + .4], [bx + bh * .5, lipBox.over + .5], [bx, lipBox.over + .2], [bx - bh * .5, lipBox.over + .5]]), goatee = loop([[bx - bh - 2.2, lipBox.y + .4], [bx - bh * .7, nose + 2.6], [bx, nose + 2], [bx + bh * .7, nose + 2.6], [bx + bh + 2.2, lipBox.y + .4], [bx + bh + 1.2, lipBox.under + 2.2], [bx + bh * .7, chin], [bx, chin + .8], [bx - bh * .7, chin], [bx - bh - 1.2, lipBox.under + 2.2]]);
    /* light and shade, the same on every face: down the sides, under the brows and under the lip */
    const S = o.shade, red = o.lips * (o.man ? .4 : 1), side = s => { const p = (s < 0 ? jaw.slice(0, 8) : jaw.slice(9).reverse()), inn = [2.2, 3.3, 4.1, 4.4, 4.2, 3.6, 2.4, .8]; return loop([[p[0][0] + s * 2, 36], ...p.map(z => [z[0] + s * 1.5, z[1] + .6]), ...p.map((z, i) => [z[0] - s * inn[i], z[1] - inn[i] * .25]).reverse(), [p[0][0] - s * 1.2, 37]]) };
    const sk = unhex(o.skin), dk = clamp((sk[0] - .3) / .5, .5, 1), tone = (d, s) => hex([sk[0] + d * dk, sk[1] * s, sk[2] * s]), hair = unhex(o.hair || "#5b4636"), tint = o.tint || [-.12, .045, .005];
    const lip = [clamp(sk[0] + clamp(tint[0], -.2, -.05) * dk - red * .05, .3, .74), clamp(sk[1] + clamp(tint[1], .015, .08) * (.55 + red * .9) + red * .045, .04, .19), clamp(sk[2] + clamp(tint[2], -.03, .03) - .012, .01, .08)], brow = hex(blend([Math.min(hair[0] * .74, sk[0] - .2), hair[1] * .8, hair[2] * .8], [.24, .03, .015], .3));
    return {
      skin: o.skin, hi: tone(.028 * S, .9), lo: tone(-.03 - .045 * S, 1.08), lo2: tone(-.115, 1.2), lip: hex(lip), lip2: hex([lip[0] - .1, lip[1] * .95, lip[2]]), ink: "#2b0c14", brow, iris: o.iris || "#5b3a22", ears: [r1(l0[0]), r1(r0[0]), r1((l0[1] + r0[1]) / 2 + 2)], chin: r1(chin), e: e.map(p => p.map(r1)), i: iris.map(z => z && z.map(r2)),
      face: outline, h: S > .5 ? oval(50, q[28][1] + .5, 1.5, 4) : "", s: S > .04 ? side(-1) + side(1) + oval(lipBox.x, Math.min(lipBox.under + 1.5, chin - 2.2), lipBox.half * .42, .85) : "", d: "", w, v, b: arch(q.slice(17, 22), 1) + arch(q.slice(22, 27), -1),
      n: "M" + [q[31], q[32], q[33], q[34], q[35]].map((p, i) => [r1(p[0]), r1(p[1] + (i % 4 ? .3 : -.9))].join(" ")).join("L"), k: pen.join(""), beard, stache, goatee, ...M, cheeks: o.plain ? [] : [q[48], q[54]].map((p, i) => [r1(mid(p, jaw[i ? 13 : 3], .42)[0]), r1(mid(q[33], p, .05)[1])])
    }
  }
  /* ---------- hints from the photo's colors. All of them are guesses the player can change with one tap ---------- */
  /* c: the photo, lm: its points -> skin (0 to 8, light to deep), dim, eyes (a place in the palette below) and whether there's a beard */
  function read(c, lm) {
    const W = c.width, H = c.height, px = c.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, W, H).data, at = (x, y) => { const i = (clamp(y | 0, 0, H - 1) * W + clamp(x | 0, 0, W - 1)) * 4; return [lin(px[i]), lin(px[i + 1]), lin(px[i + 2])] }, med = (a, k, q = .5) => { const s = a.map(v => v[k]).sort((x, y) => x - y); return s[Math.floor(s.length * q)] ?? 0 }, three = [0, 1, 2], ipd = dist(lm[36], lm[45]);
    const disc = (p, r) => { const o = [], n = 8; for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= n * n) o.push(at(p[0] + x * r / n, p[1] + y * r / n)); return o }, L = v => lab(v)[0], cheek = [...disc(mid(lm[41], lm[48], .52), ipd * .12), ...disc(mid(lm[46], lm[54], .52), ipd * .12)], sk = three.map(k => med(cheek, k)), Y = v => .2126 * v[0] + .7152 * v[1] + .0722 * v[2];
    /* the brightest part inside the eyelids says what color the light was */
    const inside = [], iris = []; for (const e of [36, 42]) { const q = lm.slice(e, e + 6), z = mean(q), w = dist(q[0], q[3]), h = (dist(q[1], q[5]) + dist(q[2], q[4])) / 2; for (let a = -1; a <= 1; a += .06) for (let b = -1; b <= 1; b += .12) { const lid = 1 - Math.abs(a) ** 1.6; if (Math.abs(b) > lid * .8) continue; const v = at(z[0] + a * w * .46, z[1] + b * h * .5), d = Math.hypot(a * w * .46, b * h * .5) / (w * .17); inside.push(v); if (d > .5 && d < .95) iris.push(v) } }
    const lum = inside.map(Y).sort((a, b) => a - b)[Math.floor(inside.length * .8)] || 0, wh = inside.filter(v => Y(v) >= lum), white = three.map(k => med(wh, k) + .002), ln = Math.log, tone = -.2 - .37 * ln(sk[1] / sk[0]) - 3.44 * ln(Math.max(.02, sk[2] / sk[0])) - 2.5 * ln(white[1] / white[0]) + 2.9 * ln(white[2] / white[0]);
    const ir = lab(three.map(k => med(iris, k))), sl = L(sk), deep = tone > 5, eyes = deep || ir[0] < sl * .385 ? ir[0] < sl * .3 || deep ? 0 : 1 : ir[2] < -.004 ? 5 : ir[2] < .0125 ? 4 : 2, part = p => L(three.map(k => med(p, k))) / sl;
    const chin = disc(mid(lm[57], lm[8], .55), ipd * .09), over = disc(mid(lm[33], lm[51], .45), ipd * .05), hue = p => { const q = lab(three.map(k => med(p, k))); return Math.hypot(q[1], q[2]) };
    /* whiskers are darker than the cheek, or, gone gray, have less color in them */
    return { eyes, beard: part(chin) < .66 && part(over) < .62 || hue(chin) < hue(cheek) * .56 && part(over) < .72 }
  }
  return { fit, draw, read }
})();
/* the colors an eye can have, and three finishes to choose from right after the photo */
ART.eyes = ["#4a2a18", "#7a4a26", "#94733a", "#5f8552", "#7c93a1", "#4a86bd"];
ART.finish = [["Fresh-faced", { line: 0, shade: .12, eyes: .4, lips: .4, own: .1 }], ["Natural", { line: .5, shade: .6, eyes: .25, lips: .45, own: .2 }], ["Show\u00adstopper", { line: .12, shade: .3, eyes: .95, lips: .9, own: .15 }]];
ART.moods = ["calm", "happy", "wow", "oops", "think"];

/* Is there a pair of glasses in the photo? A frame crosses the bridge of the nose as a thin dark line; skin and shadow there are smooth. */
ART.specs = (c, m) => {
  const e = i => m.slice(i, i + 6).reduce((s, p) => [s[0] + p[0] / 6, s[1] + p[1] / 6], [0, 0]), [l, r] = [e(36), e(42)], d = Math.hypot(r[0] - l[0], r[1] - l[1]), z = document.createElement("canvas"); z.width = z.height = 60; const g = z.getContext("2d", { willReadFrequently: true }); g.imageSmoothingQuality = "high"; g.translate(30, 30); g.scale(60 / d, 60 / d); g.rotate(-Math.atan2(r[1] - l[1], r[0] - l[0])); g.translate(-(l[0] + r[0]) / 2, -(l[1] + r[1]) / 2); g.drawImage(c, 0, 0);
  const p = g.getImageData(0, 0, 60, 60).data, Y = (x, y) => { const i = (y * 60 + x) * 4; return .3 * p[i] + .59 * p[i + 1] + .11 * p[i + 2] }; let best = 0; for (let x = 27; x < 34; x += 3) { const col = Array.from({ length: 44 }, (_, y) => (Y(x, y + 4) + Y(x + 1, y + 4)) / 2); for (let y = 8; y < 36; y++) { const side = Math.min(col[y - 7], col[y + 7]); best = Math.max(best, (side - Math.min(col[y], col[y + 1])) / Math.max(40, side) + (best ? 0 : 0)) } } return best
};
/* Finds the face in a canvas and settles the 68 points on it. Null if there is no face to be found. */
ART.find = (c, w, h) => {
  const box = m => { const X = m.map(p => p[0]), Y = m.map(p => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y); return { x: x0 - (x1 - x0) * .08, y: y0 - (y1 - y0) * .28, w: (x1 - x0) * 1.16, h: (y1 - y0) * 1.36 } };
  const b = FACE.find(c, w, h) || FACE.find(c, w, h, 320); if (!b) return null; let m = FACE.mark(c, { x: b.x, y: b.y - b.h * .1, w: b.w, h: b.h * 1.08 }); for (let i = 0; i < 2; i++) m = FACE.mark(c, box(m));
  /* a tilted head is read better once it is level */
  const e = i => m.slice(i, i + 6).reduce((s, p) => [s[0] + p[0] / 6, s[1] + p[1] / 6], [0, 0]), [l, r] = [e(36), e(42)], t = Math.atan2(r[1] - l[1], r[0] - l[0]); if (Math.abs(t) > .1) { const z = document.createElement("canvas"); z.width = w; z.height = h; const g = z.getContext("2d"), cx = (l[0] + r[0]) / 2, cy = (l[1] + r[1]) / 2, C = Math.cos(t), S = Math.sin(t); g.translate(cx, cy); g.rotate(-t); g.translate(-cx, -cy); g.drawImage(c, 0, 0); let n = m.map(([x, y]) => [cx + (x - cx) * C + (y - cy) * S, cy + (y - cy) * C - (x - cx) * S]); for (let i = 0; i < 2; i++) n = FACE.mark(z, box(n)); m = n.map(([x, y]) => [cx + (x - cx) * C - (y - cy) * S, cy + (y - cy) * C + (x - cx) * S]) }
  return m.map(p => p.map(v => Math.round(v * 10) / 10))
};
