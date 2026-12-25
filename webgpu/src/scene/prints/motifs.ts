import { blend, css, lab, lightness, mixed, tone, type Lab } from './color';
import { smoothed, type Point, type Sheet } from './sheet';
import { leaf, ridge } from './styles';

type Painter = (s: Sheet) => void;

const clamp = (v: number): number => Math.min(1, Math.max(0, v));
export const smooth = (low: number, high: number, v: number): number => { const t = clamp((v - low) / (high - low)); return t * t * (3 - 2 * t); };

/** A soft uneven shape, like a pebble cut from paper. */
export function pebble(s: Sheet, x: number, y: number, r: number, { squash = 0.8, turn = 0, wild = 0.35 }: { squash?: number; turn?: number; wild?: number } = {}): Point[] {
  const n = 8, start = s.random() * 6;
  return s.times(n, (i): Point => { const q = start + i / n * 2 * Math.PI, k = r * (1 + s.about(wild)), u = Math.cos(q) * k, v = Math.sin(q) * k * squash; return [x + u * Math.cos(turn) - v * Math.sin(turn), y + u * Math.sin(turn) + v * Math.cos(turn)]; });
}

const abstract: Painter = (s) => {
  const [paper, a, b, c, dark] = s.inks, { w, h } = s, flip = s.random() < 0.5, X = (t: number): number => w * (flip ? 1 - t : t), size = Math.min(1, (w + h) / 2);
  s.fill(blend(paper, c, 0.1));
  s.gouache(pebble(s, X(0.7), h * 0.36, 0.44 * size, { squash: 0.72, wild: 0.22 }), blend(paper, c, 0.38), 0.2, { width: 0.09 });
  const shapes: [number, number, number, string, number][] = [[0.33, 0.4, 0.27, a, 0.9], [0.63, 0.63, 0.25, b, 0.62], [0.78, 0.24, 0.12, dark, 0.95], [0.2, 0.78, 0.15, blend(c, a, 0.25), 0.7]];
  const drawn = shapes.map(([x, y, r, color, squash]) => { const outline = pebble(s, X(x) + s.about(0.04), h * y + s.about(0.04), r * size * s.between(0.9, 1.12), { squash, turn: s.about(0.9), wild: 0.3 }); s.gouache(outline, color, s.about(0.8), { width: 0.05 }); return outline; });
  // Where the two big shapes meet, a third color.
  s.inside(drawn[0]!, () => { s.gouache(drawn[1]!, blend(blend(a, b, 0.5), dark, 0.45), 1.1); });
  s.inside(drawn[1]!, () => { for (let k = 0; k < 13; k++) s.pen([[0, h * (0.38 + k * 0.036)], [w * 0.5, h * (0.4 + k * 0.036) + s.about(0.006)], [w, h * (0.37 + k * 0.036)]], 0.003, tone(paper, 0.01), { alpha: 0.75, taper: 0 }); });
  s.pen([[X(-0.02), h * 0.62], [X(0.16), h * 0.5], [X(0.4), h * 0.66], [X(0.52), h * 0.3], [X(0.74), h * 0.46], [X(0.86), h * 0.8], [X(1.02), h * 0.7]], 0.0075, dark, { taper: 0.1, uneven: 0.5 });
  s.pen([[X(0.08), h * 0.16], [X(0.24), h * 0.08], [X(0.42), h * 0.14], [X(0.36), h * 0.24]], 0.0052, dark, { uneven: 0.5 });
  const ox = X(0.53), oy = h * 0.84;
  for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) s.dot(ox + (i - 2) * 0.034 + s.about(0.003), oy + (j - 1) * 0.034 + s.about(0.003), s.between(0.0062, 0.0088), dark, 0.9);
  s.shape(s.round(X(0.9), h * 0.58, 0.032), a); s.line(s.round(X(0.9), h * 0.58, 0.05), 0.0035, dark, 1, { closed: true });
  s.surface = { tooth: 0.55, pigment: 0.5, impasto: 0.5 };
};

const geometric: Painter = (s) => {
  const [paper, a, b, c, dark] = s.inks, { w, h } = s, columns = Math.max(1, Math.round(w * 3)), rows = Math.max(1, Math.round(h * 3)), margin = 0.075, cell = Math.min((w - 2 * margin) / columns, (h - 2 * margin) / rows), x0 = (w - cell * columns) / 2, y0 = (h - cell * rows) / 2;
  const inks = [a, b, c, dark, blend(a, paper, 0.55), blend(b, dark, 0.35)], grounds = [tone(paper, 0.012), blend(paper, c, 0.32), blend(paper, b, 0.3), blend(paper, a, 0.22)];
  let last = -1;
  for (let j = 0; j < rows; j++) for (let i = 0; i < columns; i++) {
    const x = x0 + i * cell, y = y0 + j * cell, turn = Math.floor(s.random() * 4), ground = grounds[(i + j * 2 + s.seed) % 4]!, ink = inks[(i * 2 + j * 3 + s.seed) % inks.length]!, other = inks[(i * 2 + j * 3 + s.seed + 2) % inks.length]!;
    let kind = Math.floor(s.random() * 8); if (kind === last) kind = (kind + 3) % 8; last = kind;
    // Turned about the cell's middle, in steps of a quarter.
    const at = (u: number, v: number): Point => { let p = u - 0.5, q = v - 0.5; for (let k = 0; k < turn; k++) [p, q] = [-q, p]; return [x + (p + 0.5) * cell, y + (q + 0.5) * cell]; };
    const arc = (r: number, from = 0, to = 1, cu = 0, cv = 0, n = 18): Point[] => s.times(n, (_, t): Point => { const q = (from + (to - from) * t) * Math.PI / 2; return at(cu + Math.cos(q) * r, cv + Math.sin(q) * r); }), plot = (points: Point[], color: string): void => { s.gouache(points, color, 0.1 + turn * 0.8, { width: 0.035, streak: 0.02, sharp: true }); };
    s.shape([at(0, 0), at(1, 0), at(1, 1), at(0, 1)], ground, 1, true);
    s.inside([at(0, 0), at(1, 0), at(1, 1), at(0, 1)], () => {
      const slip = 0.003; s.c.save(); s.c.translate(s.about(slip), s.about(slip));
      if (kind === 0) plot([at(0, 0), ...arc(1)], ink);
      else if (kind === 1) { for (const [r, color] of [[1, ink], [0.75, ground], [0.5, other], [0.25, ground]] as const) plot([at(0, 0), ...arc(r)], color); }
      else if (kind === 2) plot(arc(0.5, 0, 2, 0.5, 0), ink), plot(arc(0.5, 0, 2, 0.5, 0.5), other);
      else if (kind === 3) plot([...arc(1), ...s.times(18, (_, t): Point => { const q = Math.PI + t * Math.PI / 2; return at(1 + Math.cos(q), 1 + Math.sin(q)); })], ink);
      else if (kind === 4) plot([at(0, 0), at(1, 1), at(0, 1)], ink), plot(s.round(...at(0.72, 0.28), cell * 0.13, { wobble: 0 }), other);
      else if (kind === 5) { plot(s.round(...at(0.5, 0.5), cell * 0.42, { wobble: 0 }), ink); plot(s.round(...at(0.5, 0.5), cell * 0.18, { wobble: 0 }), ground); }
      else if (kind === 6) { for (let k = 0; k < 4; k++) plot([at(0, k / 4), at(1, k / 4), at(1, k / 4 + 0.125), at(0, k / 4 + 0.125)], ink); }
      else { plot([at(0, 0), at(0.5, 0.5), at(0, 1)], ink); plot([at(1, 0), at(0.5, 0.5), at(1, 1)], ink); plot([at(0, 0), at(1, 0), at(0.5, 0.5)], other); }
      s.c.restore();
    }, true);
  }
  for (let i = 0; i <= columns; i++) s.line([[x0 + i * cell, y0], [x0 + i * cell, y0 + rows * cell]], 0.0035, tone(paper, 0.01), 0.9);
  for (let j = 0; j <= rows; j++) s.line([[x0, y0 + j * cell], [x0 + columns * cell, y0 + j * cell]], 0.0035, tone(paper, 0.01), 0.9);
  s.spatter(260, [tone(paper, 0.01)], 0.0017, (x, y) => x > x0 && x < w - x0 && y > y0 && y < h - y0);
  s.surface = { tooth: 0.55, pigment: 0.6, impasto: 0.15 };
};

/** A face, a jug of stems or a spray of leaves in one wandering line. */
const line: Painter = (s) => {
  const [paper, a, b, c, dark] = s.inks, { w, h } = s, x0 = w / 2, size = Math.min(1, h), at = (x: number, y: number): Point => [x0 + (x - 0.5) * size, h / 2 + (y - 0.5) * size], P = (...xy: number[]): Point[] => Array.from({ length: xy.length / 2 }, (_, i) => at(xy[i * 2]!, xy[i * 2 + 1]!));
  const ink = blend(dark, '#17140f', 0.45), pen = (points: Point[], width = 0.0072): void => { s.pen(points, width, ink, { taper: 0.25, uneven: 0.35 }); }, kind = s.seed % 3;
  s.fill(tone(paper, 0.008));
  s.gouache(pebble(s, ...at(0.36, 0.36), 0.25 * size, { wild: 0.25 }), blend(a, paper, 0.28), 0.4, { width: 0.07 });
  s.gouache(pebble(s, ...at(0.67, 0.66), 0.2 * size, { wild: 0.28, squash: 0.7 }), blend(c, paper, 0.3), -0.5, { width: 0.07 });
  if (w > 1.25) s.gouache(pebble(s, x0 + 0.52, h * 0.32, 0.11, { wild: 0.2 }), blend(b, paper, 0.25), 0.2);
  if (kind === 0) {
    pen(P(0.395, 0.27, 0.352, 0.36, 0.338, 0.45, 0.352, 0.55, 0.4, 0.655, 0.462, 0.722, 0.52, 0.728, 0.588, 0.68, 0.652, 0.585, 0.683, 0.48));
    pen(P(0.683, 0.48, 0.722, 0.452, 0.728, 0.505, 0.69, 0.55, 0.668, 0.545));
    pen(P(0.37, 0.352, 0.405, 0.318, 0.452, 0.322, 0.478, 0.352, 0.476, 0.42, 0.458, 0.5, 0.449, 0.53, 0.466, 0.55, 0.502, 0.541));
    pen(P(0.536, 0.338, 0.58, 0.31, 0.638, 0.338)); pen(P(0.377, 0.41, 0.41, 0.433, 0.452, 0.413)); pen(P(0.537, 0.412, 0.583, 0.437, 0.632, 0.404));
    for (const [x, y, u, v] of [[0.383, 0.417, 0.37, 0.436], [0.4, 0.429, 0.392, 0.45], [0.422, 0.431, 0.42, 0.453], [0.557, 0.43, 0.552, 0.451], [0.585, 0.437, 0.587, 0.46], [0.611, 0.427, 0.621, 0.447]] as const) pen(P(x, y, (x + u) / 2, (y + v) / 2 + 0.002, u, v), 0.0045);
    pen(P(0.424, 0.616, 0.452, 0.6, 0.475, 0.607, 0.5, 0.598, 0.541, 0.615, 0.494, 0.622, 0.424, 0.616, 0.47, 0.652, 0.51, 0.648, 0.541, 0.615));
    pen(P(0.395, 0.27, 0.44, 0.19, 0.53, 0.155, 0.63, 0.185, 0.705, 0.27, 0.728, 0.39, 0.72, 0.452)); pen(P(0.4, 0.262, 0.47, 0.25, 0.54, 0.205, 0.6, 0.23, 0.655, 0.3, 0.683, 0.41));
    pen(P(0.63, 0.185, 0.66, 0.09, 0.75, 0.065, 0.81, 0.125, 0.79, 0.205, 0.705, 0.235, 0.67, 0.185, 0.72, 0.13, 0.765, 0.145)); pen(P(0.425, 0.69, 0.428, 0.8, 0.37, 0.865, 0.2, 0.92, 0.06, 0.985)); pen(P(0.61, 0.655, 0.618, 0.79, 0.7, 0.86, 0.86, 0.905, 0.97, 0.985)); pen(P(0.44, 0.885, 0.5, 0.93, 0.575, 0.885), 0.005);
  } else if (kind === 1) {
    pen(P(0.41, 0.6, 0.395, 0.64, 0.345, 0.71, 0.335, 0.8, 0.385, 0.885, 0.5, 0.905, 0.61, 0.885, 0.662, 0.8, 0.65, 0.71, 0.6, 0.64, 0.585, 0.598, 0.5, 0.612, 0.41, 0.6, 0.5, 0.588, 0.585, 0.598)); pen(P(0.61, 0.655, 0.7, 0.645, 0.722, 0.73, 0.655, 0.795)); pen(P(0.352, 0.755, 0.44, 0.775, 0.53, 0.755, 0.65, 0.772), 0.0045); pen(P(0.05, 0.9, 0.2, 0.893, 0.355, 0.902), 0.005); pen(P(0.645, 0.9, 0.8, 0.893, 0.96, 0.9), 0.005);
    for (const [bx, tx, ty, r] of [[0.47, 0.36, 0.2, 0.066], [0.5, 0.545, 0.13, 0.074], [0.53, 0.71, 0.27, 0.06], [0.45, 0.245, 0.375, 0.052]] as const) {
      pen(P(bx, 0.6, (bx + tx) / 2 + 0.02, (0.6 + ty) / 2 + 0.04, tx, ty + r * 0.6), 0.0055);
      const petals = 7, start = s.random() * 6; pen(s.times(petals * 8 + 1, (_, t): Point => { const q = start + t * 2 * Math.PI, k = r * (0.5 + 0.5 * Math.abs(Math.sin(q * petals / 2 - start * petals / 2)) ** 0.7); return at(tx + Math.cos(q) * k, ty + Math.sin(q) * k); }), 0.0055);
      pen(s.times(20, (_, t): Point => at(tx + Math.cos(t * 13) * r * 0.24 * (1 - t * 0.7), ty + Math.sin(t * 13) * r * 0.24 * (1 - t * 0.7))), 0.0045);
    }
    for (const [x, y, q, l] of [[0.42, 0.43, -2.6, 0.15], [0.58, 0.44, -0.5, 0.16], [0.51, 0.35, -0.15, 0.12], [0.63, 0.37, -1.4, 0.0]] as const) if (l > 0) { const { outline, rib } = leaf(...at(x, y), q, l * size, l * size * 0.42); pen([...outline, outline[0]!], 0.005); pen(rib, 0.004); }
  } else {
    const stem = P(0.5, 0.98, 0.48, 0.8, 0.52, 0.6, 0.49, 0.4, 0.53, 0.22, 0.5, 0.07); pen(stem, 0.0065);
    const path = smoothed(stem, 10);
    for (let i = 0; i < 11; i++) { const p = path[Math.round((0.12 + 0.86 * i / 10) * (path.length - 1))]!, side = i % 2 ? 1 : -1, q = -Math.PI / 2 + side * (1.05 - 0.05 * i), l = (0.34 - 0.021 * i) * size, { outline, rib } = leaf(...p, i === 10 ? -Math.PI / 2 : q, l, l * 0.4, { bend: -side * 0.5 }); pen([...outline, outline[0]!], 0.0058); pen(rib.slice(0, -1), 0.0042); if (i % 3 === 0) s.inside(outline, () => { for (let k = 0; k < 12; k++) pen([[p[0] - 0.4 + k * 0.07, p[1] - 0.4], [p[0] - 0.1 + k * 0.07, p[1] + 0.2]], 0.0026); }); }
  }
  s.surface = { tooth: 0.5, pigment: 0.45, impasto: 0.2 };
};

/** Clouds as light and shade: how much cloud there is, and how bright. */
const cloud = (s: Sheet, x: number, y: number, salt: number, amount: number): [number, number] => {
  const n = s.noise.fbm(x * 1.9 + salt, y * 4.6 + salt * 0.7, 4), under = s.noise.fbm(x * 1.9 + salt - 0.12, y * 4.6 + salt * 0.7 - 0.3, 4);
  return [smooth(0.56 - amount * 0.2, 0.74 - amount * 0.2, n), clamp(0.62 + (n - under) * 3.6)];
};

const landscape: Painter = (s) => {
  const [paper, a, b, c, dark] = s.inks, { w, h } = s, salt = s.random() * 60, horizon = h * s.between(0.42, 0.5), bend = s.random() < 0.5 ? 1 : -1, warm = s.random();
  const L = (x: string): Lab => lab(x), zenith = L(blend('#7f9fb8', b, 0.22)), low = L(blend('#f1ddbd', c, 0.16)), lit = L(blend('#fbf2e2', paper, 0.4)), shaded = L(blend('#a9aebb', b, 0.18)), far = L(blend('#8fa3b3', b, 0.24)), near = L(blend('#6d8068', b, 0.22)), gold = L(blend('#d8ae5c', a, 0.18)), green = L(blend('#8d9c55', b, 0.14)), rust = L(blend('#a8683a', a, 0.42)), deep = L(blend('#39472f', dark, 0.2));
  const hill = (x: number, base: number, rise: number, k: number, o: number): number => base - rise * (s.noise.fbm(x * k + salt + o, o, 3) - 0.3) * 2.2, far1 = (x: number): number => hill(x, horizon, h * 0.1, 1.5, 3), far2 = (x: number): number => hill(x, horizon + h * 0.05, h * 0.065, 2.2, 11), field = (x: number): number => hill(x, horizon + h * 0.12, h * 0.035, 1.6, 23);
  const way = (d: number): { x: number; r: number } => ({ x: w * (0.5 + bend * (0.1 * Math.sin(d * 4.4 + 0.5) + 0.16 * d)), r: 0.006 + 0.1 * d ** 1.5 });
  const color = (x: number, y: number): Lab => {
    if (y < far1(x)) { const t = clamp(y / horizon), [n, light] = cloud(s, x, y, salt, 0.55); return mixed(mixed(zenith, low, smooth(0.15, 1, t)), mixed(shaded, lit, light), n * 0.94); }
    if (y < far2(x)) return mixed(far, mixed(near, low, 0.5), clamp((y - far1(x)) / (h * 0.1)) * 0.6 + s.noise.value(x * 22, y * 30) * 0.12);
    if (y < field(x)) return mixed(near, s.noise.value(x * 13 + salt, y * 34) > 0.55 ? deep : green, 0.45);
    const d = clamp((y - field(x)) / (h - field(x))), road = way(d), off = Math.abs(x - road.x);
    if (off < road.r) return mixed(L('#d9c3a0'), mixed(rust, shaded, 0.6), smooth(0.4, 1, off / road.r) * 0.5 + (s.noise.value(x * 30, y * 60) > 0.6 ? 0.2 : 0));
    // Plots of land, foreshortened toward the horizon.
    const plot = Math.floor(s.noise.value((x - road.x) * 1.7 / (0.35 + d) + salt, d ** 0.5 * 5.5) * 5), base = [gold, green, mixed(gold, rust, 0.45), mixed(green, deep, 0.35), mixed(gold, green, 0.5)][plot]!;
    return mixed(base, deep, clamp(d * 0.75 - 0.32) + (s.noise.value(x * 40, y * 24) - 0.5) * 0.3);
  };
  const flow = (x: number, y: number): number => (y < far1(x) ? s.noise.fbm(x * 2 + salt, y * 3, 2) * 1.6 - 0.9 : y < field(x) ? -0.25 : clamp((y - field(x)) / h) > 0.3 && s.random() < 0.6 ? -1.35 + s.about(0.4) : Math.atan2(y - horizon + 0.12, (x - w / 2) * 2.4) * 0.35);
  s.oil(color, [{ width: 0.05, length: 0.15, gap: 0.03, angle: flow, jitter: 0.02 }, { width: 0.022, length: 0.075, gap: 0.0165, angle: flow, jitter: 0.035 }, { width: 0.009, length: 0.036, gap: 0.0135, angle: flow, jitter: 0.05, bristles: 3, where: (x, y) => y > far1(x) - 0.02 }]);
  const tree = (x: number, y: number, size: number, round: boolean): void => {
    const [dd, mm, ll] = [deep, mixed(deep, near, 0.6), mixed(green, gold, warm * 0.7 + 0.2)] as const;
    s.dab(x + size * 0.4, y + size * 0.02, size * 1.5, size * 0.14, 0.02, deep, 0.5);
    s.brush([[x, y], [x + s.about(size * 0.05), y - size * 0.5]], size * 0.075, tone(dark, -0.02), { bristles: 5 });
    for (let k = 0; k < 170; k++) {
      const q = s.random() * 6.3, d = Math.sqrt(s.random()), u = Math.cos(q) * d, v = Math.sin(q) * d, px = x + u * size * (round ? 0.44 : 0.16 * (1.1 - v * 0.2)), py = y - size * (round ? 0.78 : 0.85) + v * size * (round ? 0.36 : 0.75), light = clamp(0.5 - u * 0.42 - v * 0.5 + s.about(0.3));
      s.dab(px, py, size * s.between(0.08, 0.17), size * 0.055, s.random() * 3, light > 0.62 ? ll : light > 0.34 ? mm : dd, 0.85);
    }
  };
  for (const x of s.times(9, (i) => w * (i + 0.5 + s.about(0.5)) / 9)) tree(x, far2(x) + h * 0.035, h * s.between(0.028, 0.05), true);
  const side = bend > 0 ? 0.2 : 0.8; tree(w * side + s.about(0.04), h * 0.7, h * 0.37, true); tree(w * (side + (side < 0.5 ? 0.13 : -0.13)), h * 0.665, h * 0.24, true);
  if (warm > 0.5) for (const k of [0, 1, 2]) tree(w * (1 - side) + (k - 1) * 0.07, h * (0.62 + k * 0.012), h * (0.3 - k * 0.045), false);
  for (let i = 0; i < 150; i++) { const x = s.random() * w, y = h * s.between(0.88, 1.02); if (Math.abs(x - way(clamp((y - field(x)) / (h - field(x)))).x) > 0.14) s.dab(x, y, 0.05, 0.004, -1.5 + s.about(0.5), s.pick([gold, green, deep, rust]), 0.8); }
  s.surface = { tooth: 0.55, pigment: 0.1, impasto: 1 };
};

const seascape: Painter = (s) => {
  const [paper, a, b, c, dark] = s.inks, { w, h } = s, salt = s.random() * 60, horizon = h * s.between(0.4, 0.46), sun: Point = [w * s.pick([0.3, 0.68]), h * 0.24], L = lab;
  const zenith = L(blend('#6f93ad', b, 0.25)), low = L(blend('#f2d9b4', c, 0.2)), lit = L(blend('#fdf3e0', paper, 0.3)), shaded = L(blend('#97a0b1', b, 0.2)), deep = L(blend('#1f4a5c', b, 0.18)), mid = L(blend('#4f8a92', b, 0.2)), pale = L(blend('#bfd4cc', c, 0.12)), foam = L('#f7f1e3'), sand = L(blend('#d8bf93', c, 0.25)), shore = (x: number): number => h * 0.9 + 0.035 * Math.sin(x * 2.6 + salt) + 0.02 * Math.sin(x * 6 + salt);
  const color = (x: number, y: number): Lab => {
    if (y < horizon) { const near = Math.hypot(x - sun[0], y - sun[1]), [n, light] = cloud(s, x, y * 1.3, salt, 0.6); return near < 0.055 ? lit : mixed(mixed(mixed(zenith, low, smooth(0.2, 1, y / horizon)), lit, 0.6 * Math.exp(-near * 7)), mixed(shaded, lit, light), n * 0.9); }
    if (y > shore(x)) return mixed(sand, L(blend('#a5865c', dark, 0.2)), smooth(0.02, 0, y - shore(x)) * 0.6 + s.noise.value(x * 30, y * 30) * 0.15);
    const d = clamp((y - horizon) / (h * 0.9 - horizon)), k = 34 / (0.16 + d), wave = s.noise.fbm(x * (3 + 5 * (1 - d)) + salt, y * k * 0.6 + salt, 3), under = Math.abs(x - sun[0]) < 0.03 + d * 0.13 + s.about(0.05);
    if (y > shore(x) - 0.045 * (0.4 + s.noise.value(x * 7, 3)) || (d > 0.45 && wave > 0.69)) return foam;
    return mixed(mixed(mixed(mid, deep, smooth(0, 0.5, d)), pale, smooth(0.6, 1, d) * 0.75), under && wave > 0.44 ? lit : pale, under && wave > 0.44 ? 0.8 : smooth(0.5, 0.72, wave) * 0.6);
  };
  const flow = (x: number, y: number): number => (y < horizon ? s.noise.fbm(x * 2 + salt, y * 3, 2) - 0.6 : y > shore(x) - 0.05 ? 0.12 * Math.cos(x * 2.6 + salt) : 0);
  s.oil(color, [{ width: 0.045, length: 0.17, gap: 0.028, angle: flow, jitter: 0.02 }, { width: 0.018, length: 0.085, gap: 0.0155, angle: flow, jitter: 0.03 }, { width: 0.0075, length: 0.05, gap: 0.013, angle: flow, jitter: 0.05, bristles: 3, where: (_, y) => y > horizon }]);
  const headland = s.pick([0, 1]), cape: Point[] = s.times(12, (_, t): Point => { const x = headland ? w * (1.03 - t * 0.36) : w * (-0.03 + t * 0.36); return [x, horizon - h * 0.085 * (1 - t) ** 0.8 * (0.8 + 0.5 * s.noise.value(t * 7, salt))]; });
  s.gouache([...cape, [headland ? w * 1.03 : -0.03, horizon + 0.004]], blend('#6b7f86', dark, 0.2), 0.1, { width: 0.02, sharp: true });
  const bx = w * (sun[0] / w > 0.5 ? 0.33 : 0.66), by = horizon + h * 0.13, k = 0.13;
  for (let i = 0; i < 26; i++) s.dab(bx + s.about(0.05), by + 0.012 + i * 0.006, s.between(0.02, 0.06), 0.0055, 0, i < 5 ? L(blend(a, dark, 0.5)) : foam, 0.6);
  s.gouache([[bx - k * 0.02, by - k * 1.35], [bx + k * 0.33, by - k * 0.62], [bx + k * 0.56, by - k * 0.12], [bx + k * 0.01, by - k * 0.13]], '#f4ead6', 1.2, { width: 0.02 });
  s.gouache([[bx - k * 0.06, by - k * 1.22], [bx - k * 0.3, by - k * 0.6], [bx - k * 0.44, by - k * 0.14], [bx - k * 0.06, by - k * 0.14]], blend('#e3d3b6', a, 0.25), 1.8, { width: 0.02 });
  s.line([[bx - k * 0.03, by], [bx - k * 0.03, by - k * 1.42]], 0.0032, blend(dark, '#4a3524', 0.5)); s.gouache([[bx - k * 0.52, by - k * 0.08], [bx + k * 0.6, by - k * 0.09], [bx + k * 0.44, by + k * 0.11], [bx - k * 0.38, by + k * 0.11]], a, 0, { width: 0.015 });
  for (let i = 0; i < 4; i++) { const x = bx + s.about(0.3), y = h * s.between(0.12, 0.3), r = s.between(0.011, 0.018); s.pen([[x - r, y - r * 0.4], [x - r * 0.4, y - r * 0.6], [x, y], [x + r * 0.4, y - r * 0.6], [x + r, y - r * 0.4]], 0.0026, '#4a5560'); }
  s.surface = { tooth: 0.55, pigment: 0.1, impasto: 1 };
};

const sunset: Painter = (s) => {
  const [, a, b, c, dark] = s.inks, { w, h } = s, sea = h * 0.6, sun: Point = [w * s.pick([0.36, 0.5, 0.64]), sea - 0.045], r = 0.15, ramp = [blend(b, dark, 0.3), blend(b, a, 0.42), a, blend(a, '#f2a65a', 0.55), blend('#f7cf86', c, 0.25), '#fbe6b8'], n = 13;
  const at = (t: number): string => { const k = clamp(t) * (ramp.length - 1), i = Math.min(ramp.length - 2, Math.floor(k)); return blend(ramp[i]!, ramp[i + 1]!, k - i); };
  s.fill(at(1));
  for (let i = 0; i < n; i++) { const t = i / (n - 1), y = (y0: number): Point[] => s.times(7, (_, u): Point => [w * (u * 1.2 - 0.1), y0 + 0.018 * Math.sin(u * 5 + i * 1.3) + s.about(0.004)]); s.gouache([...y(sea * t - 0.03), ...y(sea * (i + 1) / (n - 1) + 0.02).reverse()], at(t), 0.02, { width: 0.04, streak: 0.025 }); }
  for (let k = 5; k > 0; k--) s.shape(s.round(...sun, r + k * 0.03), '#ffe9b0', 0.09);
  s.shape(s.round(...sun, r, { wobble: 0.004 }), s.fade([0, sun[1] - r], [0, sun[1] + r], '#fff1c4', blend('#f59a4c', a, 0.35)));
  for (let k = 0; k < 9; k++) { const y = sea * s.between(0.2, 0.84), x = w * s.random(), long = s.between(0.12, 0.34); s.brush([[x - long, y + 0.01], [x, y - 0.004], [x + long, y + 0.006]], s.between(0.008, 0.022), blend(at(y / sea * 0.7), dark, 0.18), { bristles: 9, dry: 0.7, alpha: 0.55 }); }
  s.shape([[-0.05, sea], [w + 0.05, sea], [w + 0.05, h + 0.05], [-0.05, h + 0.05]], s.fade([0, sea], [0, h], at(0.72), at(0.3), blend(at(0), dark, 0.35)), 1, true);
  for (let y = sea + 0.008, i = 0; y < h; i++, y += 0.009 + i * 0.0011) {
    const wide = r * (0.95 - 0.45 * (y - sea) / (h - sea)); for (let k = 0; k < 3; k++) s.pen([[sun[0] - wide * s.between(0.4, 1.15), y], [sun[0] + s.about(0.02), y + s.about(0.004)], [sun[0] + wide * s.between(0.4, 1.15), y]], 0.006 + i * 0.0004, k ? '#ffd98f' : blend(a, '#ffd98f', 0.45), { alpha: 0.75 });
    for (let k = 0; k < 5; k++) { const x = s.random() * w, long = s.between(0.03, 0.13); s.pen([[x - long, y], [x + long, y + s.about(0.003)]], 0.0035, s.random() < 0.5 ? at(0.55) : blend(dark, b, 0.5), { alpha: 0.45 }); }
  }
  const { land } = ridge(s, sea - 0.012, 0.045, 2.6, 5), { land: front } = ridge(s, h * 0.95, 0.06, 2, 9);
  s.inside([[-0.1, 0], [w + 0.1, 0], [w + 0.1, sea], [-0.1, sea]], () => { s.shape(land, blend(b, dark, 0.55)); }, true); s.shape(front, blend(dark, b, 0.12));
  for (let i = 0; i < 46; i++) { const x = w * s.random(), q = -Math.PI / 2 + s.about(0.5), l = s.between(0.05, 0.13); s.pen([[x, h * 1.01], [x + Math.cos(q) * l * 0.6, h * 0.97 - l * 0.6], [x + Math.cos(q) * l * 1.3, h * 0.97 - l]], 0.0045, dark); }
  s.surface = { tooth: 0.5, pigment: 0.45, impasto: 0.45 };
};

const sunburst: Painter = (s) => {
  const [paper, a, b, c, dark] = s.inks, { w, h } = s, x = w / 2, y = h / 2, R = Math.min(w, h) * 0.46, n = 48, night = lightness(paper) < 0.5, ground = night ? paper : blend(paper, c, 0.12);
  s.fill(s.glow([x, y], 0, Math.hypot(x, y), tone(ground, 0.02), ground, tone(ground, -0.04)));
  const needle = (q: number, from: number, to: number, wide: number, color: string): void => { const cos = Math.cos(q), sin = Math.sin(q), m = from + (to - from) * 0.58, p = (d: number, o: number): Point => [x + cos * d - sin * o, y + sin * d + cos * o]; s.shape([p(from, wide * 0.16), p(m, wide / 2), p(to, 0), p(m, -wide / 2), p(from, -wide * 0.16)], color, 1, true); s.shape([p(from, wide * 0.16), p(m, wide / 2), p(to, 0), p(from, 0)], tone(color, 0.07), 0.8, true); };
  for (let i = 0; i < n; i++) { const q = (i + 0.5) / n * 2 * Math.PI, long = i % 2 ? 0.8 : 0.62; needle(q, R * 0.3, R * long * s.between(0.96, 1.04), 0.011, i % 2 ? blend(c, paper, 0.12) : blend(b, paper, 0.25)); }
  for (let i = 0; i < n / 2; i++) { const q = i / (n / 2) * 2 * Math.PI, long = [1, 0.8, 0.9, 0.8][i % 4]!; needle(q, R * 0.28, R * long, 0.021, i % 4 ? a : dark); if (i % 2 === 0) { const d = R * long + 0.012; s.dot(x + Math.cos(q) * d, y + Math.sin(q) * d, 0.0085, i % 4 ? c : a); } }
  for (const [r, color] of [[0.3, dark], [0.278, blend(c, paper, 0.1)], [0.2, a], [0.188, blend(paper, c, 0.1)], [0.125, b], [0.06, blend(c, paper, 0.1)]] as const) s.gouache(s.round(x, y, R * r, { wobble: 0.004 }), color, 0.6, { width: 0.03 });
  for (let i = 0; i < 24; i++) { const q = i / 24 * 2 * Math.PI; s.dot(x + Math.cos(q) * R * 0.239, y + Math.sin(q) * R * 0.239, 0.0046, dark); }
  s.spatter(120, [ground], 0.0016);
  s.surface = { tooth: 0.55, pigment: 0.7, impasto: 0.1 };
};

/** Lines, and the filled area, where a height field crosses a level. */
function shoreline(field: (x: number, y: number) => number, w: number, h: number, step: number): (level: number) => { edges: [Point, Point][]; land: Point[][] } {
  const nx = Math.ceil((w + 0.1) / step), ny = Math.ceil((h + 0.1) / step), at = (i: number, j: number): Point => [-0.05 + i * step, -0.05 + j * step], values = new Float32Array((nx + 1) * (ny + 1));
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) values[j * (nx + 1) + i] = field(...at(i, j));
  return (level) => {
    const edges: [Point, Point][] = [], land: Point[][] = [];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const corners = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([p, q]) => ({ p: at(p!, q!), v: values[q! * (nx + 1) + p!]! - level })), poly: Point[] = [], cuts: Point[] = [];
      corners.forEach(({ p, v }, k) => { const o = corners[(k + 1) % 4]!; if (v > 0) poly.push(p); if ((v > 0) !== (o.v > 0)) { const t = v / (v - o.v), cut: Point = [p[0] + (o.p[0] - p[0]) * t, p[1] + (o.p[1] - p[1]) * t]; poly.push(cut); cuts.push(cut); } });
      if (poly.length > 2) land.push(poly);
      for (let k = 0; k + 1 < cuts.length; k += 2) edges.push([cuts[k]!, cuts[k + 1]!]);
    }
    return { edges, land };
  };
}

const map: Painter = (s) => {
  const [paper, a, b, c, dark] = s.inks, { w, h } = s, salt = s.random() * 70, ink = blend(dark, '#4a3a28', 0.5), aged = blend(paper, '#e6d2a8', 0.45), m = 0.055;
  const field = (x: number, y: number): number => s.noise.fbm(x * 2.5 + salt, y * 2.5 + salt * 0.4, 5) + 0.07 - 0.32 * Math.max(0, Math.hypot((x - w * 0.5) / w, (y - h * 0.48) / h) * 2 - 0.55), level = 0.52, cut = shoreline(field, w, h, 0.0085), { edges, land } = cut(level), { c: k } = s;
  const strokes = (list: [Point, Point][], width: number, color: string, alpha: number): void => { k.beginPath(); for (const [p, q] of list) { k.moveTo(...p); k.lineTo(...q); } k.globalAlpha = alpha; k.strokeStyle = color; k.lineWidth = width; k.stroke(); k.globalAlpha = 1; };
  s.fill(blend(aged, blend('#8fb0b0', b, 0.3), 0.4));
  for (let i = 0; i < 7; i++) s.wash(pebble(s, w * s.random(), h * s.random(), 0.3), s.pick([aged, blend('#8fb0b0', b, 0.4)]), { strength: 0.16, bleed: 0.05, rim: 0.05, layers: 5 });
  for (let i = 1; i < 7; i++) strokes(cut(level - 0.0135 * i).edges, 0.0021, blend(ink, b, 0.5), 0.55 - i * 0.07);
  // Sixteen bearings from the rose, as old charts have them.
  const rose: Point = [w * (field(w * 0.82, h * 0.2) < field(w * 0.18, h * 0.2) ? 0.83 : 0.17), h * 0.8]; for (let i = 0; i < 16; i++) { const q = i / 16 * 2 * Math.PI; s.line([rose, [rose[0] + Math.cos(q) * 2.4, rose[1] + Math.sin(q) * 2.4]], 0.0013, i % 4 ? ink : a, 0.3); }
  const mass = (): void => { k.beginPath(); for (const poly of land) { k.moveTo(...poly[0]!); for (const p of poly.slice(1)) k.lineTo(...p); k.closePath(); } };
  mass(); k.fillStyle = tone(aged, 0.035); k.fill();
  k.save(); mass(); k.clip(); for (let i = 0; i < 11; i++) s.wash(pebble(s, w * s.random(), h * s.random(), s.between(0.14, 0.24), { wild: 0.5 }), [blend(a, aged, 0.35), blend(c, aged, 0.25), blend(b, '#93a56b', 0.5), blend(a, c, 0.5)][i % 4]!, { strength: 0.4, bleed: 0.02, rim: 0.7, layers: 7 }); k.restore();
  strokes(edges, 0.0043, ink, 0.95);
  const spots = s.times(1100, (): Point => [s.between(m, w - m), s.between(m, h - m)]).filter((p) => field(...p) > level + 0.022).sort((p, q) => p[1] - q[1]), taken: Point[] = [];
  for (const [x, y] of spots) {
    const up = field(x, y) - level; if (taken.some((p) => Math.hypot(p[0] - x, (p[1] - y) * 1.5) < 0.032)) continue; taken.push([x, y]);
    if (up > 0.085) { const r = s.between(0.013, 0.021); s.shape([[x - r, y], [x - r * 0.25, y - r * 1.15], [x, y - r * 1.5], [x + r * 0.45, y - r * 0.8], [x + r, y]], tone(aged, 0.04), 0.9); s.pen([[x - r, y], [x - r * 0.3, y - r * 1.1], [x, y - r * 1.5], [x + r * 0.4, y - r * 0.85], [x + r, y]], 0.0026, ink); for (const t of [0.2, 0.45, 0.7]) s.line([[x + r * t * 0.8, y - r * (1.35 - t * 1.1)], [x + r * t * 0.6, y - r * 0.15]], 0.0014, ink, 0.7); }
    else if (up > 0.045 && s.random() < 0.55) { s.line([[x, y], [x, y - 0.008]], 0.0018, ink); s.shape(s.round(x, y - 0.0125, 0.0065, { ry: 0.0075 }), blend(b, '#5f7a45', 0.5)); s.line(s.round(x, y - 0.0125, 0.0065, { ry: 0.0075 }), 0.0013, ink, 0.8, { closed: true }); }
    else if (s.random() < 0.12) { s.shape([[x - 0.006, y], [x - 0.006, y - 0.008], [x, y - 0.014], [x + 0.006, y - 0.008], [x + 0.006, y]], a, 1, true); s.line([[x - 0.006, y], [x - 0.006, y - 0.008], [x, y - 0.014], [x + 0.006, y - 0.008], [x + 0.006, y]], 0.0014, ink, 1, { closed: true, sharp: true }); }
  }
  // Rivers run downhill from the high ground until they reach the sea.
  for (const start of spots.filter((p) => field(...p) > level + 0.07).filter((_, i, all) => i % Math.max(1, Math.floor(all.length / 6)) === 0)) { const path: Point[] = [start]; for (let i = 0; i < 120; i++) { const [x, y] = path[path.length - 1]!; if (field(x, y) < level) break; const e = 0.02, gx = field(x + e, y) - field(x - e, y), gy = field(x, y + e) - field(x, y - e), l = Math.hypot(gx, gy) || 1; path.push([x - gx / l * 0.009, y - gy / l * 0.009 + 0.001 * Math.sin(i)]); } if (path.length > 9) s.pen([...path].reverse(), 0.0048, blend(b, '#3f7282', 0.6), { taper: 0.75, alpha: 0.9 }); }
  for (let i = 0; i < 32; i++) { const q = i / 32 * 2 * Math.PI - Math.PI / 2, long = i % 8 === 0 ? 0.078 : i % 4 === 0 ? 0.056 : i % 2 === 0 ? 0.036 : 0, p = (d: number, o: number): Point => [rose[0] + Math.cos(q + o) * d, rose[1] + Math.sin(q + o) * d]; if (long) { s.shape([p(long, 0), p(0.013, 0.39), rose], ink, 1, true); s.shape([p(long, 0), p(0.013, -0.39), rose], i % 8 === 0 ? a : tone(aged, 0.05), 1, true); s.line([p(long, 0), p(0.013, 0.39), rose, p(0.013, -0.39)], 0.0013, ink, 1, { closed: true, sharp: true }); } }
  for (const r of [0.042, 0.047]) s.line(s.round(...rose, r, { wobble: 0 }), 0.0014, ink, 0.8, { closed: true });
  k.save(); k.beginPath(); k.rect(-0.1, -0.1, w + 0.2, h + 0.2); k.rect(m, m, w - 2 * m, h - 2 * m); k.fillStyle = aged; k.fill('evenodd'); k.restore();
  const box = (i: number): Point[] => [[i, i], [w - i, i], [w - i, h - i], [i, h - i]]; for (const [i, width] of [[m, 0.0032], [m - 0.012, 0.0016], [m - 0.019, 0.0038]] as const) s.line(box(i), width, ink, 1, { closed: true, sharp: true });
  const bars = (from: Point, to: Point): void => { const l = Math.hypot(to[0] - from[0], to[1] - from[1]), n = Math.round(l / 0.06); for (let i = 0; i < n; i += 2) s.line([[from[0] + (to[0] - from[0]) * i / n, from[1] + (to[1] - from[1]) * i / n], [from[0] + (to[0] - from[0]) * (i + 1) / n, from[1] + (to[1] - from[1]) * (i + 1) / n]], 0.0072, ink, 0.9); }, o = m - 0.006;
  k.lineCap = 'butt'; bars([o, o], [w - o, o]); bars([o, h - o], [w - o, h - o]); bars([o, o], [o, h - o]); bars([w - o, o], [w - o, h - o]); k.lineCap = 'round';
  for (let i = 0; i < 5; i++) s.wash(pebble(s, w * s.random(), h * s.pick([0.02, 0.98]), 0.16, { wild: 0.5 }), '#a87a42', { strength: 0.14, bleed: 0.05, rim: 0.1, layers: 6 });
  s.surface = { tooth: 0.8, pigment: 0.6, impasto: 0 };
};

const mountains: Painter = (s) => {
  const [paper, a, b, c, dark] = s.inks, { w, h } = s, salt = s.random() * 50, n = 5, mist = blend(paper, c, 0.16), sun: Point = [w * s.pick([0.27, 0.7]), h * 0.25];
  s.fill(s.fade([0, 0], [0, h * 0.7], blend(paper, b, 0.42), blend(paper, c, 0.28), blend(paper, a, 0.16)));
  for (let k = 6; k > 0; k--) s.shape(s.round(...sun, 0.075 + k * 0.028), tone(paper, 0.03), 0.1);
  s.wash(s.round(...sun, 0.075, { wobble: 0.003 }), blend(a, '#f3c98a', 0.42), { strength: 0.85, bleed: 0.002, rim: 0.2 });
  // Sharp crests: noise folded at its middle.
  const crest = (x: number, k: number, o: number): number => { let sum = 0, amp = 0.55; for (let i = 0; i < 5; i++) { sum += (1 - Math.abs(2 * s.noise.value(x * k * 2 ** i + o * 7 + salt, o * 3 + i * 5) - 1)) * amp; amp *= 0.48; } return sum; };
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), base = h * (0.42 + 0.44 * t), rise = h * (0.27 - 0.11 * t), k = 1.25 + t * 0.9, at = (x: number): number => base + 0.03 - rise * (crest(x, k, i + 1) - 0.34) * 1.5, edge = s.times(120, (_, u): Point => { const x = -0.05 + u * (w + 0.1); return [x, at(x)]; }), land: Point[] = [...edge, [w + 0.05, h + 0.05], [-0.05, h + 0.05]], color = blend(blend(mist, b, 0.35), blend(b, dark, 0.72), t ** 0.85), top = Math.min(...edge.map((p) => p[1]));
    s.shape(land, s.fade([0, top], [0, base + h * 0.14], color, blend(color, mist, 0.35), blend(color, mist, 0.86)), 1, true);
    s.inside(land, () => {
      // Sunlit faces and gullies follow the slope below each crest.
      for (let q = 0; q < 330 * w; q++) { const x = s.random() * w, y0 = at(x), slope = (at(x + 0.012) - at(x - 0.012)) / 0.024, d = s.random() ** 1.8 * rise * 0.9, lit = (slope > 0) === (sun[0] < x) ? -1 : 1, l = s.between(0.02, 0.07) * (1 - t * 0.3), dir = Math.sign(slope || 1); s.pen([[x, y0 + d], [x + dir * l * 0.35, y0 + d + l * 0.5], [x + dir * l * 0.5, y0 + d + l]], 0.0045, lit < 0 ? blend(color, mist, 0.42) : tone(color, -0.055), { alpha: 0.42 * (1 - d / rise) }); }
      if (i === 1) for (let q = 0; q < 260 * w; q++) { const x = s.random() * w, y0 = at(x); if (y0 < top + rise * 0.5) s.pen([[x, y0 - 0.002], [x + s.about(0.02), y0 + s.between(0.015, 0.06) * (1 - (y0 - top) / (rise * 0.5))]], 0.006, tone(paper, 0.03), { alpha: 0.75 }); }
    }, true);
  }
  const pine = (x: number, y: number, tall: number, color: string): void => { s.line([[x, y], [x, y - tall]], tall * 0.025, color); for (let k = 0; k < 13; k++) { const t = k / 12, yy = y - tall * (0.12 + 0.88 * t), wide = tall * 0.24 * (1 - t) ** 0.9 * s.between(0.8, 1.15) + tall * 0.012; for (const side of [-1, 1]) s.pen([[x, yy - tall * 0.03], [x + side * wide * 0.55, yy + tall * 0.012], [x + side * wide, yy + tall * 0.05]], tall * 0.042, color, { taper: 0.9 }); } };
  for (let i = 0; i < 34 * w; i++) { const x = s.random() * w; pine(x, h * s.between(0.9, 0.95), h * s.between(0.06, 0.12), blend(blend(dark, b, 0.3), mist, 0.34)); }
  for (let i = 0; i < 17 * w; i++) { const x = w * (i + s.random()) / (17 * w), edge = Math.abs(x / w - 0.5) * 2; pine(x, h * 1.02, h * (0.11 + 0.17 * edge ** 1.5) * s.between(0.8, 1.2), blend(dark, b, 0.16)); }
  s.surface = { tooth: 0.6, pigment: 0.7, impasto: 0 };
};

/** A flower seen a little from above: rings of ruffled petals about a heart of stamens. */
export function bloom(s: Sheet, x: number, y: number, r: number, color: string, heart: string, { petals = 6, rings = 2, tilt = 0.82, open = 1 }: { petals?: number; rings?: number; tilt?: number; open?: number } = {}): void {
  for (let ring = 0; ring < rings; ring++) {
    const k = 1 - ring / rings * 0.62, n = Math.max(4, petals - ring), start = s.random() * 6;
    for (const i of s.times(n, (j) => (j * 2) % n + (n % 2 === 0 && j >= n / 2 ? 1 : 0))) {
      const q = start + i / n * 2 * Math.PI, long = r * k * s.between(0.9, 1.08) * open, wide = r * k * 2.7 / n * s.between(1.02, 1.25), cos = Math.cos(q), sin = Math.sin(q), at = (u: number, v: number): Point => [x + (cos * u - sin * v), y + (sin * u + cos * v) * tilt];
      const outline = [at(r * 0.03, 0), at(long * 0.35, -wide * 0.36), at(long * 0.72, -wide * 0.55), ...s.times(7, (_, t): Point => { const v = (t - 0.5) * wide * 0.96; return at(long * (1 - 0.42 * (Math.abs(t - 0.5) * 2) ** 2.6) + s.about(r * 0.05), v); }), at(long * 0.72, wide * 0.55), at(long * 0.35, wide * 0.36)], tint = tone(color, s.about(0.05) + ring * 0.025 - (sin > 0.4 ? 0.03 : 0));
      s.wash(outline, tint, { strength: 0.8, layers: 9, bleed: r * 0.03, rim: 0.5 });
      s.inside(outline, () => {
        s.shape(outline, s.glow([x, y], r * 0.05, long, css(tone(color, -0.24, 1.15), 0.9), css(tone(color, -0.08), 0.35), css(tone(color, 0.1, 0.8), 0.55)));
        for (let v = 0; v < 15; v++) { const o = (v / 14 - 0.5) * wide * 0.94; s.line([at(r * 0.12, o * 0.2), at(long * 0.55, o * 0.72 + s.about(r * 0.01)), at(long * s.between(0.8, 0.98), o)], 0.0016, tone(color, v % 3 ? -0.14 : 0.13), 0.42); }
      });
    }
  }
  const hr = r * 0.17; s.wash(s.round(x, y, hr, { ry: hr * tilt, wobble: 0.05 }), heart, { strength: 0.95, layers: 6, bleed: hr * 0.1, rim: 0.5 });
  for (let i = 0; i < 46; i++) { const q = s.random() * 6.3, d = hr * s.between(0.95, 1.95), px = x + Math.cos(q) * d, py = y + Math.sin(q) * d * tilt; s.line([[x + Math.cos(q) * hr * 0.7, y + Math.sin(q) * hr * 0.7 * tilt], [px, py]], 0.0014, tone(heart, 0.05), 0.7); s.dot(px, py, r * s.between(0.012, 0.022), i % 3 ? '#e2b04a' : heart, 0.95); }
  for (let i = 0; i < 16; i++) { const q = s.random() * 6.3, d = Math.sqrt(s.random()) * hr * 0.8; s.dot(x + Math.cos(q) * d, y + Math.sin(q) * d * tilt, hr * 0.1, tone(heart, 0.16), 0.8); }
}

/** A leaf painted wet, with its ribs. */
export function wetLeaf(s: Sheet, x: number, y: number, angle: number, long: number, wide: number, color: string, bend = 0.4): void {
  const { outline, rib } = leaf(x, y, angle, long, wide, { bend }), tip = rib[rib.length - 1]!;
  s.wash(outline, color, { strength: 0.84, layers: 9, bleed: 0.006, rim: 0.45 });
  s.inside(outline, () => {
    s.shape(outline, s.fade(rib[0]!, tip, css(tone(color, -0.13), 0.65), css(color, 0.05), css(tone(color, 0.09), 0.5))); s.shape([...rib, ...outline.slice(1, rib.length - 1).reverse()], tone(color, 0.1), 0.28, true);
    for (let k = 1; k < rib.length - 1; k++) for (const side of [-1, 1]) { const p = rib[k]!, d = Math.atan2(p[1] - rib[k - 1]![1], p[0] - rib[k - 1]![0]) + side * 0.72; s.line([p, [p[0] + Math.cos(d) * wide * 0.32, p[1] + Math.sin(d) * wide * 0.32], [p[0] + Math.cos(d - side * 0.4) * wide * 0.66, p[1] + Math.sin(d - side * 0.4) * wide * 0.66]], 0.0013, tone(color, -0.17), 0.55); }
  });
  s.pen(rib, 0.0032, tone(color, -0.2), { alpha: 0.8, taper: 0.8 });
}

const floral: Painter = (s) => {
  const [paper, a, b, c, dark] = s.inks, { w, h } = s, tall = h / w > 1.35, wide = w / h > 1.35, green = blend(b, '#67794a', 0.55), heart = blend(dark, '#3a2a30', 0.4), pale = blend(a, '#f6dcd2', 0.55), stemColor = blend(green, dark, 0.25);
  s.wash(pebble(s, w * 0.5, h * 0.42, Math.min(0.6, Math.max(w, h) * 0.44), { wild: 0.25, squash: tall ? 1.25 : 0.75 }), blend(paper, c, 0.3), { strength: 0.5, bleed: 0.07, rim: 0.08 });
  const heads: [number, number, number, string][] = tall ? [[0.52, 0.16, 0.24, a], [0.3, 0.36, 0.2, pale], [0.68, 0.45, 0.27, blend(a, dark, 0.12)], [0.36, 0.62, 0.17, a]] : wide ? [[0.3, 0.4, 0.27, a], [0.6, 0.32, 0.22, pale], [0.78, 0.56, 0.18, blend(a, dark, 0.12)]] : [[0.44, 0.35, 0.3, a], [0.76, 0.56, 0.16, pale], [0.2, 0.66, 0.13, blend(a, dark, 0.1)]];
  const foot: Point = [w * (wide ? 0.52 : 0.5), h * 1.05];
  heads.forEach(([x, y, r], i) => { const p: Point = [w * x, h * y], m: Point = [(p[0] * 2 + foot[0]) / 3 + s.about(0.05), (p[1] + foot[1]) / 2]; s.pen([p, [p[0] + s.about(0.02), p[1] + r * 0.7], m, foot], 0.0115, stemColor, { taper: 0.3 }); for (const t of [0.25, 0.7]) { const side = (i + (t > 0.5 ? 1 : 0)) % 2 ? 1 : -1; wetLeaf(s, m[0] + (p[0] - m[0]) * t, m[1] + (p[1] - m[1]) * t, -Math.PI / 2 + side * s.between(0.8, 1.2), s.between(0.2, 0.3), s.between(0.075, 0.11), s.pick([green, blend(green, dark, 0.25), blend(green, c, 0.3)]), -side * 0.5); } });
  wetLeaf(s, foot[0] - 0.03, h * 0.93, -2.55, 0.34, 0.12, blend(green, dark, 0.2), 0.45); wetLeaf(s, foot[0] + 0.03, h * 0.95, -0.55, 0.32, 0.12, green, -0.45);
  for (const [x, y, r, color] of heads) bloom(s, w * x, h * y, r, color, heart, { petals: s.pick([5, 6, 7]), rings: r > 0.19 ? 3 : 2, tilt: s.between(0.74, 0.92) });
  for (let i = 0; i < 3; i++) { const x = w * (tall ? [0.8, 0.14, 0.9][i]! : [0.6, 0.88, 0.1][i]!), y = h * (tall ? [0.22, 0.2, 0.66][i]! : [0.1, 0.3, 0.36][i]!), r = 0.032; s.pen([[x, y + r], [x + s.about(0.04), y + 0.2], [foot[0] + (x - foot[0]) * 0.4, h * 0.82]], 0.0055, stemColor); s.wash(s.round(x, y, r, { ry: r * 1.4, wobble: 0.08 }), a, { strength: 0.9, layers: 8, bleed: 0.004, rim: 0.5 }); wetLeaf(s, x, y + r * 1.4, -2, r * 1.9, r * 0.8, green, 0.9); wetLeaf(s, x, y + r * 1.4, -1.1, r * 1.9, r * 0.8, green, -0.9); }
  s.spatter(34, [a, green, c], 0.0036);
  s.surface = { tooth: 0.55, pigment: 0.85, impasto: 0 };
};

/** Four plates from a plant book: silver-dollar leaves, a fern, a split leaf and a sprig in flower. */
const botanical: Painter = (s) => {
  const [paper, a, b, c, dark] = s.inks, { w, h } = s, kind = s.seed % 4, green = blend(b, '#6b8058', 0.55), greens = [green, blend(green, dark, 0.3), blend(green, c, 0.32), blend(green, '#93a88a', 0.5)], X = (x: number): number => w / 2 + (x - 0.5) * Math.min(1.1, w), wood = blend(dark, '#7a5236', 0.5);
  s.fill(tone(paper, 0.006));
  s.wash(pebble(s, X(0.5), h * 0.48, Math.min(0.42, w * 0.42), { wild: 0.2, squash: h > w ? 1.3 : 0.85 }), blend(paper, kind % 2 ? c : a, 0.2), { strength: 0.45, bleed: 0.07, rim: 0.06 });
  const along = (path: Point[], t: number): { p: Point; q: number } => { const i = Math.min(path.length - 2, Math.floor(t * (path.length - 1))), p = path[i]!, o = path[i + 1]!; return { p, q: Math.atan2(o[1] - p[1], o[0] - p[0]) }; };
  if (kind === 0) {
    for (const [end, lean, count, k] of [[0.1, -0.24, 9, 1], [0.05, 0.05, 11, 1.05], [0.18, 0.3, 8, 0.9]] as const) {
      const path = smoothed([[X(0.5), h * 1.03], [X(0.5 + lean * 0.25), h * 0.74], [X(0.5 + lean * 0.75), h * 0.42], [X(0.5 + lean * 1.25), h * end]], 10); s.pen(path, 0.0075, blend(wood, a, 0.25), { taper: 0.5 });
      for (let i = 0; i < count; i++) for (const side of [-1, 1]) { const t = 0.2 + 0.78 * i / count, { p, q } = along(path, t), r = 0.062 * k * (1.15 - t * 0.72) * s.between(0.88, 1.1), d = q + side * (1.25 - t * 0.4), cx = p[0] + Math.cos(d) * r * 1.12, cy = p[1] + Math.sin(d) * r * 1.12, color = s.pick(greens), disc = s.round(cx, cy, r, { ry: r * s.between(0.72, 0.95), wobble: 0.05, turn: d }); s.wash(disc, color, { strength: 0.76, layers: 8, bleed: 0.004, rim: 0.5 }); s.inside(disc, () => { s.shape(disc, s.fade(p, [cx + Math.cos(d) * r, cy + Math.sin(d) * r], css(tone(color, -0.1), 0.6), css(tone(color, 0.1), 0.5))); for (const v of [-0.6, -0.25, 0.25, 0.6]) s.line([p, [cx + Math.cos(d + v) * r * 0.8, cy + Math.sin(d + v) * r * 0.8]], 0.0012, tone(color, -0.13), 0.5); }); s.line([p, [cx + Math.cos(d) * r * 0.8, cy + Math.sin(d) * r * 0.8]], 0.0019, tone(color, -0.18), 0.7); }
    }
  } else if (kind === 1) {
    for (const [root, tip, tall, side] of [[0.5, 0.2, 0.12, -1], [0.52, 0.84, 0.16, 1], [0.5, 0.5, 0.05, 0]] as const) {
      const path = smoothed([[X(root), h * 1.04], [X(root + (tip - root) * 0.18), h * 0.7], [X(root + (tip - root) * 0.6), h * 0.36], [X(tip), h * tall]], 14); s.pen(path, 0.0072, blend(green, wood, 0.55), { taper: 0.6 });
      for (let i = 0; i < 27; i++) { const t = 0.16 + 0.83 * i / 27, { p, q } = along(path, t), long = 0.2 * Math.sin(Math.PI * (0.12 + 0.86 * t)) ** 0.8 * (1 - t * 0.42); for (const o of [-1, 1]) { const d = q + o * (1.18 - t * 0.35), color = greens[(i + (o > 0 ? 1 : 0)) % 3]!, m = 9; s.pen([p, [p[0] + Math.cos(d) * long * 0.5, p[1] + Math.sin(d) * long * 0.5 - 0.006], [p[0] + Math.cos(d - o * 0.18) * long, p[1] + Math.sin(d - o * 0.18) * long]], 0.0022, tone(color, -0.08)); for (let k = 1; k < m; k++) { const u = k / m, bx = p[0] + Math.cos(d - o * 0.09 * u) * long * u, by = p[1] + Math.sin(d - o * 0.09 * u) * long * u, l = long * 0.21 * (1 - u) ** 0.6; for (const f of [-1, 1]) s.pen([[bx, by], [bx + Math.cos(d + f * 1) * l, by + Math.sin(d + f * 1) * l]], long * 0.052, color, { alpha: 0.82, taper: 0.55 }); } } }
      if (side) wetLeaf(s, X(root + side * 0.05), h * 0.97, -Math.PI / 2 + side * 1.1, 0.16, 0.05, greens[2]!, side * -0.6);
    }
  } else if (kind === 2) {
    const split = (x: number, y: number, r: number, turn: number, color: string): void => {
      const P = (u: number, v: number): Point => [x + (u * Math.cos(turn) - v * Math.sin(turn)) * r, y + (u * Math.sin(turn) + v * Math.cos(turn)) * r], cuts = 5, edge = (side: number): Point[] => s.times(61, (_, t): Point => { const v = -0.62 + 1.72 * t, body = 0.86 * Math.sin(Math.PI * Math.min(1, (t * 0.97 + 0.055))) ** 0.62 * (1 - 0.32 * t), slot = Math.abs(((t * (cuts + 0.6) + 0.25) % 1) - 0.5) * 2, depth = t > 0.14 && t < 0.92 ? smooth(0.24, 0, slot) * 0.62 : 0; return P(side * body * (1 - depth), v + body * (1 - depth) * -0.32 + depth * 0.05); });
      const outline = [P(0, -0.42), ...edge(1), P(0, 1.18), ...edge(-1).reverse()]; s.wash(outline, color, { strength: 0.9, layers: 10, bleed: 0.003, rim: 0.5 });
      s.inside(outline, () => { s.shape([P(0, -1), P(0, 1.3), P(-1.4, 1.3), P(-1.4, -1)], tone(color, 0.09), 0.42, true); s.shape([P(-1.4, -1), P(1.4, -1), P(1.4, 1.4), P(-1.4, 1.4)], s.glow(P(0, 0.1), 0, r * 1.2, css(tone(color, -0.12), 0.65), css(color, 0.1), css(tone(color, 0.08), 0.4)), 1, true); for (let k = 0; k < 8; k++) for (const side of [-1, 1]) s.pen([P(0, -0.38 + k * 0.19), P(side * 0.42, -0.42 + k * 0.17), P(side * 0.95, -0.62 + k * 0.17)], 0.0032, tone(color, 0.17), { alpha: 0.65 }); }, true);
      s.pen([P(0, -0.42), P(0.015, 0.4), P(0, 1.16)], 0.0072, tone(color, 0.16));
    };
    s.pen([[X(0.44), h * 0.47], [X(0.47), h * 0.75], [X(0.5), h * 1.04]], 0.0115, greens[1]!); s.pen([[X(0.7), h * 0.68], [X(0.62), h * 0.85], [X(0.52), h * 1.04]], 0.0095, greens[1]!);
    split(X(0.7), h * 0.67, 0.25, -0.62, greens[2]!); split(X(0.42), h * 0.4, 0.4, 0.28, greens[0]!);
  } else {
    const path = smoothed([[X(0.3), h * 1.03], [X(0.4), h * 0.72], [X(0.52), h * 0.45], [X(0.72), h * 0.12]], 12); s.pen(path, 0.0115, wood, { taper: 0.5 });
    for (const [t, side, l] of [[0.34, 1, 0.42], [0.5, -1, 0.4], [0.68, 1, 0.26]] as const) {
      const { p, q } = along(path, t), d = q + side * 0.72, twig: Point[] = [p, [p[0] + Math.cos(d) * l * 0.5, p[1] + Math.sin(d) * l * 0.5 - 0.02], [p[0] + Math.cos(d + side * 0.2) * l, p[1] + Math.sin(d + side * 0.2) * l - 0.04]]; s.pen(twig, 0.0062, wood, { taper: 0.6 }); const fine = smoothed(twig, 8);
      for (let i = 2; i < fine.length; i += 3) { const { p: r, q: e } = along(fine, i / fine.length), o = i % 2 ? 1 : -1; wetLeaf(s, ...r, e + o * 0.9, s.between(0.09, 0.14), s.between(0.034, 0.05), s.pick(greens), -o * 0.5); }
      bloom(s, ...fine[fine.length - 1]!, 0.075, blend(a, '#fbe9e2', 0.35), blend(dark, a, 0.3), { petals: 5, rings: 1, tilt: 0.86 });
    }
    for (let i = 0; i < 9; i++) { const { p, q } = along(path, 0.24 + 0.075 * i), side = i % 2 ? 1 : -1; wetLeaf(s, ...p, q + side * 0.95, s.between(0.12, 0.17) * (1.2 - i * 0.06), 0.056, s.pick(greens), -side * 0.45); }
    const { p } = along(path, 0.97); bloom(s, ...p, 0.1, blend(a, '#fbe9e2', 0.25), blend(dark, a, 0.3), { petals: 5, rings: 1, tilt: 0.9 }); for (const [x, y] of [[0.8, 0.24], [0.62, 0.2]] as const) { s.pen([p, [X(x), h * y]], 0.003, wood); s.wash(s.round(X(x), h * y, 0.022, { ry: 0.028 }), a, { strength: 0.9, layers: 6, bleed: 0.002, rim: 0.4 }); }
  }
  s.spatter(16, greens, 0.0026);
  s.surface = { tooth: 0.55, pigment: 0.85, impasto: 0 };
};

/** A walk of cut-paper arches, one through the other, with a low sun behind them. */
const arches: Painter = (s) => {
  const [paper, a, b, c, dark] = s.inks, { w, h } = s, foot = h * 0.9, x0 = w * s.between(0.46, 0.54), wide = Math.min(w * 0.42, 0.46), bands = [blend(paper, c, 0.62), a, blend(paper, a, 0.35), blend(b, paper, 0.1), blend(c, paper, 0.1), blend(b, dark, 0.45)];
  s.fill(blend(paper, c, 0.08)); s.layer(s.round(x0 + w * 0.27, h * 0.27, 0.13, { wobble: 0.004 }), blend(c, a, 0.3), 0.004);
  const arch = (r: number, top: number): Point[] => [[x0 - r, foot], ...s.times(25, (_, t): Point => [x0 - Math.cos(Math.PI * t) * r, top + r - Math.sin(Math.PI * t) * r]), [x0 + r, foot]];
  bands.forEach((color, i) => { const r = wide * (1 - i * 0.158), top = h * 0.12 + i * wide * 0.158 * 1.12; if (top + r < foot - 0.02) { s.layer(arch(r, top), color, 0.007, true); s.inside(arch(r, top), () => { for (let k = 0; k < 40; k++) { const x = x0 - r + s.random() * 2 * r; s.line([[x, top + s.random() * 0.3], [x + s.about(0.006), foot]], 0.0016, tone(color, s.about(0.1)), 0.35); } }, true); } });
  s.layer([[-0.05, foot], [w * 0.3, foot - 0.008], [w * 0.7, foot + 0.006], [w + 0.05, foot], [w + 0.05, h + 0.05], [-0.05, h + 0.05]], blend(a, dark, 0.42), 0.007);
  const px = x0 - Math.min(w * 0.33, 0.42); for (let i = 0; i < 7; i++) { const q = -Math.PI / 2 + (i - 3) * 0.33, l = 0.25 - Math.abs(i - 3) * 0.022, { outline, rib } = leaf(px, foot + 0.004, q, l, 0.05, { bend: (i - 3) * 0.12 }); s.layer(outline, i % 2 ? blend(b, dark, 0.38) : blend(b, dark, 0.15), 0.005); s.line(rib, 0.0018, tone(b, 0.1), 0.7); }
  s.surface = { tooth: 0.65, pigment: 0.35, impasto: 0 };
};

const colourfield: Painter = (s) => {
  const [paper, a, b, c, dark] = s.inks, { w, h } = s, ground = blend(blend(paper, a, 0.4), dark, 0.16), m = Math.min(0.085, w * 0.09), tall = h / w > 3, parts = tall ? [0.2, 0.34, 0.16, 0.2] : s.pick([[0.5, 0.3], [0.3, 0.52], [0.24, 0.16, 0.42]]), colors = [a, blend(c, paper, 0.12), blend(b, dark, 0.3), blend(a, dark, 0.32)];
  s.fill(ground);
  s.oil(() => tone(ground, s.about(0.05)), [{ width: 0.09, length: 0.4, gap: 0.055, angle: () => s.pick([0, 1.57]), jitter: 0.012, bristles: 7 }]);
  const gap = (h - 2 * m - parts.reduce((p, q) => p + q, 0) * (h - 2 * m)) / Math.max(1, parts.length - 1); let y = m;
  parts.forEach((share, i) => {
    const tall1 = share * (h - 2 * m), color = colors[(i + s.seed) % colors.length]!;
    // Many thin coats, each stopping somewhere else, leave the edge breathing.
    for (let k = 0; k < 34; k++) { const e = (): number => (s.random() - 0.35) * 0.055 * Math.min(1, w * 1.6), x0 = m + e() * 0.8, x1 = w - m - e() * 0.8, y0 = y + e(), y1 = y + tall1 - e(); if (x1 > x0 && y1 > y0) s.shape(s.times(24, (q): Point => { const side = Math.floor(q / 6), t = (q % 6) / 6, o = s.about(0.012); return side === 0 ? [x0 + (x1 - x0) * t, y0 + o] : side === 1 ? [x1 + o, y0 + (y1 - y0) * t] : side === 2 ? [x1 - (x1 - x0) * t, y1 + o] : [x0 + o, y1 - (y1 - y0) * t]; }), tone(color, s.about(0.035)), 0.13); }
    s.inside([[m, y], [w - m, y], [w - m, y + tall1], [m, y + tall1]], () => { for (let k = 0; k < 40 * tall1 + 8; k++) { const yy = y + s.random() * tall1; s.brush([[m - 0.03, yy], [w * 0.5, yy + s.about(0.012)], [w - m + 0.03, yy + s.about(0.01)]], s.between(0.03, 0.08), tone(color, s.about(0.06)), { bristles: 16, dry: 0.6, alpha: 0.17, streak: 0.05 }); } }, true);
    y += tall1 + gap;
  });
  s.surface = { tooth: 0.7, pigment: 0.25, impasto: 0.35 };
};

const skyline: Painter = (s) => {
  const [paper, a, b, , dark] = s.inks, { w, h } = s, water = h * 0.77, dusk = blend(b, '#33435c', 0.55), low = blend(a, '#f0a868', 0.5), light = '#ffd98a';
  s.fill(s.fade([0, 0], [0, water], blend(dusk, dark, 0.35), dusk, blend(dusk, low, 0.55), blend(low, paper, 0.35)));
  for (let i = 0; i < 16; i++) { const y = water * s.between(0.12, 0.82), x = w * s.random(), l = s.between(0.12, 0.4); s.brush([[x - l, y], [x, y - 0.012], [x + l, y + 0.004]], s.between(0.012, 0.04), blend(low, paper, 0.3), { bristles: 12, dry: 0.7, alpha: 0.24 }); }
  const tower = (x: number, wide: number, tall: number, color: string, lit: number, far: boolean): void => {
    const y = water - tall, style = Math.floor(s.random() * 5), body: Point[] = style === 0 ? [[x, y], [x + wide * 0.5, y - wide * 0.9], [x + wide, y]] : style === 1 ? [[x, y + 0.05], [x + wide * 0.2, y + 0.05], [x + wide * 0.2, y + 0.02], [x + wide * 0.36, y + 0.02], [x + wide * 0.36, y - 0.02], [x + wide * 0.64, y - 0.02], [x + wide * 0.64, y + 0.02], [x + wide * 0.8, y + 0.02], [x + wide * 0.8, y + 0.05], [x + wide, y + 0.05]] : style === 2 ? [[x, y - wide * 0.4], [x + wide, y]] : [[x, y], [x + wide, y]], outline: Point[] = [...body, [x + wide, water], [x, water]];
    s.shape(outline, s.fade([x, 0], [x + wide, 0], tone(color, 0.05), color, tone(color, -0.05)), 1, true); if (style === 1 || (style === 3 && !far)) s.line([[x + wide / 2, y - 0.018], [x + wide / 2, y - s.between(0.05, 0.11)]], 0.0028, color);
    if (!far) s.inside(outline, () => { const step = s.between(0.0125, 0.017), rise = step * s.between(1.2, 1.6), strips = s.random() < 0.3; for (let yy = y + 0.05 * (style === 1 ? 1.6 : 0.4) + 0.012; yy < water - 0.012; yy += rise) { const floorLit = s.random(); for (let xx = x + step * 0.5; xx < x + wide - step * 0.7; xx += step) if (s.random() < (strips ? floorLit > 0.6 ? 0.92 : 0.12 : lit)) s.shape([[xx, yy], [xx + step * (strips ? 0.95 : 0.56), yy], [xx + step * (strips ? 0.95 : 0.56), yy + rise * 0.55], [xx, yy + rise * 0.55]], s.random() < 0.8 ? light : '#fff0cc', s.between(0.45, 1), true); } }, true);
  };
  for (let x = -0.03; x < w;) { const wide = s.between(0.045, 0.1); tower(x, wide, h * s.between(0.18, 0.4), blend(dusk, low, 0.24), 0, true); x += wide * 0.94; }
  s.shape([[0, water - h * 0.2], [w, water - h * 0.2], [w, water], [0, water]], s.fade([0, water - h * 0.2], [0, water], css(low, 0), css(low, 0.35)), 1, true);
  for (let x = -0.02; x < w;) { const wide = s.between(0.055, 0.125), middle = 1 - Math.abs((x + wide / 2) / w - 0.5) * 1.5; tower(x, wide, h * (0.13 + 0.42 * Math.max(0, middle) * s.between(0.55, 1.1)), blend(dark, dusk, s.between(0.12, 0.42)), 0.36, false); x += wide + s.pick([0, 0.004, 0.012]); }
  s.shape([[-0.05, water], [w + 0.05, water], [w + 0.05, h + 0.05], [-0.05, h + 0.05]], s.fade([0, water], [0, h], blend(dusk, low, 0.35), blend(dusk, dark, 0.55)), 1, true);
  for (let i = 0; i < 520 * w; i++) { const d = s.random() ** 1.3, y = water + 0.004 + d * (h - water), x = s.random() * w, l = s.between(0.008, 0.035) * (0.6 + d); s.dab(x, y, l, 0.0026 + d * 0.0025, 0, s.random() < 0.34 ? light : s.random() < 0.5 ? blend(low, dusk, 0.4) : blend(dark, dusk, 0.4), 0.5); }
  s.surface = { tooth: 0.5, pigment: 0.4, impasto: 0.5 };
};

const lemons: Painter = (s) => {
  const [paper, a, b, c, dark] = s.inks, { w, h } = s, table = h * 0.6, wall = blend(blend(b, paper, 0.4), '#9fb0a8', 0.3), cloth = blend(paper, '#f6f0e2', 0.5), stripe = blend(b, '#44617a', 0.5), leafGreen = '#5d7a3c';
  s.oil((x, y) => (y < table + 0.01 * Math.sin(x * 5) ? tone(wall, 0.05 - y * 0.09 + s.about(0.02)) : tone(cloth, -0.02 - (y - table) * 0.08)), [{ width: 0.06, length: 0.17, gap: 0.035, angle: (_, y) => (y < table ? 0.9 : 0.04), jitter: 0.02 }, { width: 0.022, length: 0.09, gap: 0.0175, angle: (_, y) => (y < table ? 0.7 : 0.02), jitter: 0.025 }]);
  for (let k = -5; k < 9; k++) { const x = w * (0.5 + (k - 1.5) * 0.16 / Math.min(1.2, w)); s.brush([[w / 2 + (x - w / 2) * 0.78, table + 0.012], [x + (x - w / 2) * 0.05, h * 0.8], [w / 2 + (x - w / 2) * 1.35, h * 1.03]], k % 2 ? 0.006 : 0.017, stripe, { bristles: k % 2 ? 4 : 9, alpha: 0.75, dry: 0.3 }); }
  const X = (x: number): number => w / 2 + (x - 0.5) * Math.min(1.15, w * 1.02), k = 0.15, shadow = (x: number, y: number, r: number): void => { for (let i = 0; i < 26; i++) s.dab(x + r * 0.5 + s.about(r * 0.9), y + s.about(r * 0.14), r * 0.8, r * 0.13, 0.05, blend(stripe, dark, 0.35), 0.2); };
  const lemon = (x: number, y: number, r: number, turn: number, tint: number): void => {
    const cos = Math.cos(turn), sin = Math.sin(turn), P = (u: number, v: number): Point => [x + (u * cos - v * sin) * r, y + (u * sin + v * cos) * r], body = [P(1.42, 0.02), P(1.24, -0.2), P(0.95, -0.52), P(0.4, -0.83), P(-0.25, -0.86), P(-0.86, -0.56), P(-1.16, -0.18), P(-1.32, -0.05), P(-1.3, 0.12), P(-1.1, 0.26), P(-0.8, 0.6), P(-0.2, 0.84), P(0.45, 0.8), P(0.98, 0.48), P(1.24, 0.22)], base = blend('#f2c832', '#e8ab24', tint);
    s.shape(body, base);
    s.inside(body, () => { for (let i = 0; i < 420; i++) { const q = s.random() * 6.3, d = Math.sqrt(s.random()) * 1.35, px = x + Math.cos(q) * r * d, py = y + Math.sin(q) * r * d, light = clamp(0.52 - (px - x) / r * 0.42 - (py - y) / r * 0.55 + s.about(0.16)); s.dab(px, py, r * 0.26, r * 0.075, turn + 1.2 + (px - x) / r + s.about(0.4), light > 0.78 ? '#fff0a0' : light > 0.5 ? blend(base, '#fbe063', 0.6) : light > 0.26 ? base : light > 0.1 ? blend(base, '#b5761d', 0.55) : blend('#a06a22', stripe, 0.18), 0.62); } for (let i = 0; i < 60; i++) { const q = s.random() * 6.3, d = Math.sqrt(s.random()) * 1.1; s.dot(x + Math.cos(q) * r * d, y + Math.sin(q) * r * d, r * 0.016, '#c98f1f', 0.55); } });
    s.dab(...P(-0.36, -0.42), r * 0.38, r * 0.13, turn - 0.5, '#fffbe6', 0.85);
  };
  shadow(X(0.31), h * 0.735, k * 1.1); shadow(X(0.58), h * 0.79, k * 1.15); shadow(X(0.8), h * 0.715, k * 0.8);
  for (const [x, y, q, l] of [[0.52, 0.5, -2.2, 0.3], [0.55, 0.49, -0.9, 0.33], [0.5, 0.52, -1.55, 0.24]] as const) { const { outline, rib } = leaf(X(x), h * y, q, l, l * 0.42, { bend: 0.5 }); s.gouache(outline, q === -0.9 ? leafGreen : blend(leafGreen, dark, 0.28), q, { width: 0.03, streak: 0.07 }); s.pen(rib, 0.0042, blend(leafGreen, '#dfe3a4', 0.55)); for (let i = 2; i < 9; i++) for (const o of [-1, 1]) s.line([rib[i]!, [rib[i]![0] + Math.cos(q + o * 0.8) * l * 0.15, rib[i]![1] + Math.sin(q + o * 0.8) * l * 0.15]], 0.0015, blend(leafGreen, '#dfe3a4', 0.45), 0.7); }
  lemon(X(0.32), h * 0.615, k * 1.02, -0.35, 0.3); lemon(X(0.57), h * 0.665, k * 1.06, 0.28, 0.1);
  const [cx, cy, r] = [X(0.8), h * 0.655, k * 0.84]; s.shape(s.round(cx + r * 0.16, cy + r * 0.05, r * 1.03, { wobble: 0.01 }), '#dfa62a'); s.shape(s.round(cx, cy, r, { wobble: 0.01 }), '#f7d650'); s.shape(s.round(cx, cy, r * 0.91, { wobble: 0.01 }), '#fdf3d0');
  for (let i = 0; i < 9; i++) { const q = i / 9 * 2 * Math.PI + 0.2, p = (d: number, o: number): Point => [cx + Math.cos(q + o) * r * d, cy + Math.sin(q + o) * r * d], wedge = [p(0.12, 0), p(0.5, -0.2), p(0.8, -0.28), p(0.84, 0), p(0.8, 0.28), p(0.5, 0.2)]; s.shape(wedge, i % 2 ? '#f5cf49' : '#f2c437'); s.inside(wedge, () => { for (let v = 0; v < 9; v++) s.line([p(0.15, 0), p(0.8, (v - 4) * 0.065)], 0.0017, v % 2 ? '#fff3b0' : '#dda526', 0.6); }); } s.dot(cx, cy, r * 0.07, '#fdf3d0'); s.dab(cx - r * 0.3, cy - r * 0.45, r * 0.3, r * 0.09, -0.5, '#fffdf0', 0.7);
  if (w > 1.2) { const x = X(0.06); s.gouache([[x - 0.05, h * 0.36], [x + 0.05, h * 0.36], [x + 0.085, h * 0.55], [x + 0.06, h * 0.69], [x - 0.06, h * 0.69], [x - 0.085, h * 0.55]], a, 1.57, { width: 0.03, streak: 0.06 }); s.dab(x - 0.035, h * 0.5, 0.12, 0.016, 1.5, '#fff6e6', 0.6); s.shape(s.round(x, h * 0.36, 0.05, { ry: 0.011 }), blend(a, dark, 0.6)); }
  s.spatter(12, [c, '#f2c832'], 0.0028);
  s.surface = { tooth: 0.55, pigment: 0.1, impasto: 1 };
};

/** The three numbered prints: a sun over a band, two peaks, an arch with a moon. Cut paper, one idea each. */
const plain = (kind: 0 | 1 | 2): Painter => (s) => {
  const [paper, a, b, c, dark] = s.inks, { w, h } = s, sheet = (outline: Point[], color: string, lift: number, sharp = false): void => { s.layer(outline, color, lift, sharp); s.inside(outline, () => { for (let k = 0; k < 70; k++) { const y = s.random() * h, x = s.random() * w; s.line([[x - 0.2, y], [x + 0.2, y + s.about(0.01)]], 0.0014, tone(color, s.about(0.09)), 0.3); } }, sharp); };
  s.fill(blend(paper, c, 0.1));
  if (kind === 0) {
    sheet(s.round(w * 0.63, h * 0.4, 0.23, { wobble: 0.005 }), a, 0.007);
    for (const [y, color, rise] of [[0.66, blend(paper, c, 0.6), 0.03], [0.74, blend(b, paper, 0.25), 0.022], [0.84, blend(b, dark, 0.4), 0.016]] as const) { const { land } = ridge(s, h * y, rise, 1.3, y * 40); sheet(land, color, 0.008); }
  } else if (kind === 1) {
    sheet(s.round(w * 0.5, h * 0.33, 0.13, { wobble: 0.005 }), blend(c, paper, 0.1), 0.004);
    const peak = (x: number, y: number, r: number, color: string): void => { const o: Point[] = [[x, y], [x + r * 0.62, h * 0.82], [x + r * 0.7, h * 1.05], [x - r * 0.78, h * 1.05], [x - r * 0.7, h * 0.82]]; sheet(o, color, 0.009, true); s.inside(o, () => { s.shape([[x, y], [x + r * 0.7, h * 1.05], [x + r * 0.05, h * 1.05], [x + r * 0.12, y + r * 0.62], [x - r * 0.06, y + r * 0.34]], tone(color, -0.06), 0.9, true); s.shape([[x, y - 0.01], [x + r * 0.16, y + r * 0.24], [x + r * 0.05, y + r * 0.2], [x - r * 0.03, y + r * 0.29], [x - r * 0.18, y + r * 0.24]], tone(paper, 0.03), 0.95, true); }, true); };
    peak(w * 0.36, h * 0.26, 0.62, b); peak(w * 0.7, h * 0.44, 0.5, a); const { land } = ridge(s, h * 0.86, 0.02, 1.4, 8); sheet(land, blend(b, dark, 0.45), 0.008);
  } else {
    const x = w * 0.45, r = 0.24, top = h * 0.3; sheet(s.round(w * 0.79, h * 0.24, 0.075, { wobble: 0.004 }), blend(b, paper, 0.1), 0.004);
    const arch = (q: number): Point[] => [[x - q, h * 0.88], ...s.times(21, (_, t): Point => [x - Math.cos(Math.PI * t) * q, top + r - Math.sin(Math.PI * t) * q]), [x + q, h * 0.88]]; sheet(arch(r), a, 0.008, true); sheet(arch(r * 0.62), blend(paper, a, 0.35), 0.006, true); sheet(arch(r * 0.3), blend(a, dark, 0.45), 0.004, true);
    const { land } = ridge(s, h * 0.88, 0.012, 1.2, 4); sheet(land, blend(c, dark, 0.2), 0.008);
  }
  s.surface = { tooth: 0.65, pigment: 0.35, impasto: 0 };
};

export const MOTIFS: Record<string, Painter> = {
  abstract, geometric, line, landscape, botanical, seascape, sunset, sunburst, map, mountains, floral, arches, colourfield, skyline, lemons, 'motif-0': plain(0), 'motif-1': plain(1), 'motif-2': plain(2),
};
