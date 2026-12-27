/* Finds a face in a photo and marks 68 points on it, on the phone itself: nothing is sent anywhere. The two small networks are
   the MIT-licensed ones from face-api.js (Vincent Mühler, Vladimir Mandic), run here by a few plain loops. Weights: facenet.js */
const FACE = (() => {
  const bytes = b => Uint8Array.from(atob(b), c => c.charCodeAt(0)), nets = {};
  const load = k => nets[k] ||= (() => { const { t, b } = FACENET[k], raw = bytes(b), o = {}; let at = 0; for (const [name, , min, scale, n] of t) { const f = new Float32Array(n); for (let i = 0; i < n; i++) f[i] = raw[at + i] * scale + min; at += n; o[name] = f } return o })();
  /* A picture is a flat list, row by row, with c numbers for every dot */
  const same = (n, k, s) => { const out = Math.ceil(n / s), pad = Math.max(0, (out - 1) * s + k - n); return [out, pad >> 1] };
  function conv(x, f, bias, k, s, c2, valid) {
    const { h, w, c, d } = x, [H, py] = valid ? [h - k + 1, 0] : same(h, k, s), [W, px] = valid ? [w - k + 1, 0] : same(w, k, s), o = new Float32Array(H * W * c2);
    for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) { const q = (y * W + X) * c2; for (let i = 0; i < k; i++) { const Y = y * s + i - py; if (Y < 0 || Y >= h) continue; for (let j = 0; j < k; j++) { const Z = X * s + j - px; if (Z < 0 || Z >= w) continue; let a = (Y * w + Z) * c, b = (i * k + j) * c * c2; for (let m = 0; m < c; m++, b += c2) { const v = d[a + m]; if (v) for (let n = 0; n < c2; n++) o[q + n] += v * f[b + n] } } } for (let n = 0; n < c2; n++) o[q + n] += bias[n] }
    return { h: H, w: W, c: c2, d: o }
  }
  function deep(x, f, s) {
    const { h, w, c, d } = x, [H, py] = same(h, 3, s), [W, px] = same(w, 3, s), o = new Float32Array(H * W * c);
    for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) { const q = (y * W + X) * c; for (let i = 0; i < 3; i++) { const Y = y * s + i - py; if (Y < 0 || Y >= h) continue; for (let j = 0; j < 3; j++) { const Z = X * s + j - px; if (Z < 0 || Z >= w) continue; const a = (Y * w + Z) * c, b = (i * 3 + j) * c; for (let m = 0; m < c; m++) o[q + m] += d[a + m] * f[b + m] } } }
    return { h: H, w: W, c, d: o }
  }
  const pool = (x, s) => { const { h, w, c, d } = x, H = Math.ceil(h / s), W = Math.ceil(w / s), o = new Float32Array(H * W * c).fill(-1e9); for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const Y = y * s + i, Z = X * s + j; if (Y >= h || Z >= w) continue; const a = (Y * w + Z) * c, q = (y * W + X) * c; for (let m = 0; m < c; m++) if (d[a + m] > o[q + m]) o[q + m] = d[a + m] } return { h: H, w: W, c, d: o } };
  const each = (x, f) => { for (let i = 0; i < x.d.length; i++) x.d[i] = f(x.d[i]); return x }, relu = x => each(x, v => v > 0 ? v : 0), leaky = x => each(x, v => v > 0 ? v : v * .1), plus = (...a) => { const d = Float32Array.from(a[0].d); for (const x of a.slice(1)) for (let i = 0; i < d.length; i++) d[i] += x.d[i]; return { ...a[0], d } };
  const sep = (n, x, p, s) => { const b = n[p + "/bias"]; return conv(deep(x, n[p + "/depthwise_filter"], s), n[p + "/pointwise_filter"], b, 1, 1, b.length) };
  /* A square copy of part of the picture, as numbers around zero */
  function grab(src, x, y, w, h, size, mean) {
    const c = document.createElement("canvas"); c.width = c.height = size; const g = c.getContext("2d", { willReadFrequently: true }), k = size / Math.max(w, h), W = w * k, H = h * k, ox = (size - W) / 2, oy = (size - H) / 2; g.fillStyle = "#000"; g.fillRect(0, 0, size, size); g.imageSmoothingQuality = "high"; g.drawImage(src, x, y, w, h, ox, oy, W, H);
    const p = g.getImageData(0, 0, size, size).data, d = new Float32Array(size * size * 3); for (let i = 0; i < size * size; i++) for (let m = 0; m < 3; m++) d[i * 3 + m] = (p[i * 4 + m] - mean[m]) / 255; return { x: { h: size, w: size, c: 3, d }, k, ox, oy }
  }
  const ANCHOR = [[1.603231, 2.094468], [6.041143, 7.080126], [2.882459, 3.518061], [4.266906, 5.178857], [9.041765, 10.66308]], sig = v => 1 / (1 + Math.exp(-v));
  /* The best face box in a canvas or image, or null */
  function find(src, sw, sh, size = 224) {
    const n = load("find"), g = grab(src, 0, 0, sw, sh, size, [117.001, 114.697, 97.404]); let x = leaky(conv(g.x, n["conv0/filters"], n["conv0/bias"], 3, 1, 16, true)); x = pool(x, 2); for (let i = 1; i < 6; i++) x = pool(leaky(sep(n, x, "conv" + i, 1)), i < 5 ? 2 : 1);
    x = conv(x, n["conv8/filters"], n["conv8/bias"], 1, 1, 25); let best = null; const G = x.w;
    for (let r = 0; r < x.h; r++) for (let q = 0; q < G; q++) for (let a = 0; a < 5; a++) { const i = (r * G + q) * 25 + a * 5, s = sig(x.d[i + 4]); if (s < .25) continue; const w = Math.exp(x.d[i + 2]) * ANCHOR[a][0] / G * size / g.k, h = Math.exp(x.d[i + 3]) * ANCHOR[a][1] / G * size / g.k, cx = ((q + sig(x.d[i])) / G * size - g.ox) / g.k, cy = ((r + sig(x.d[i + 1])) / G * size - g.oy) / g.k, v = s * Math.sqrt(w * h); if (!best || v > best.v) best = { v, s, x: cx - w / 2, y: cy - h / 2, w, h } }
    return best
  }
  const block = (n, x, p, first) => { const a = relu(first ? conv(x, n[p + "/conv0/filters"], n[p + "/conv0/bias"], 3, 2, 32) : sep(n, x, p + "/conv0", 2)), b = sep(n, a, p + "/conv1", 1), c = sep(n, relu(plus(a, b)), p + "/conv2", 1), d = sep(n, relu(plus(a, b, c)), p + "/conv3", 1); return relu(plus(a, b, c, d)) };
  /* 68 points inside a box */
  function mark(src, b) {
    const n = load("mark"), g = grab(src, b.x, b.y, b.w, b.h, 112, [122.782, 117.001, 104.298]); let x = g.x; for (let i = 0; i < 4; i++) x = block(n, x, "dense" + i, !i);
    const f = new Float32Array(x.c); for (let i = 0; i < x.h * x.w; i++) for (let m = 0; m < x.c; m++) f[m] += x.d[i * x.c + m] / (x.h * x.w);
    const W = n["fc/weights"], B = n["fc/bias"]; return Array.from({ length: 68 }, (_, i) => [0, 1].map(j => { const q = i * 2 + j; let v = B[q]; for (let m = 0; m < x.c; m++) v += f[m] * W[m * 136 + q]; return (v * 112 - (j ? g.oy : g.ox)) / g.k + (j ? b.y : b.x) }))
  }
  return { find, mark }
})();
