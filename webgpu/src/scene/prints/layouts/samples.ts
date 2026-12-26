import { blend, tone } from '../color';
import type { Layout } from '../layouts';
import type { Point, Sheet } from '../sheet';

const TAU = Math.PI * 2, GRAY = '#8b9096', KRAFT = '#b58d60', INK = '#26303c';
const arc = (x: number, y: number, r: number, from: number, to: number, n = 14): Point[] => Array.from({ length: n + 1 }, (_, i) => { const a = (from + (to - from) * i / n) * TAU; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
/** `n` thin lines of what would be text, the last one short. */
const text = (s: Sheet, x0: number, x1: number, y: number, n: number, step: number, width = 0.008): void => { for (let i = 0; i < n; i++) s.pen([[x0, y + i * step], [i === n - 1 && n > 1 ? x0 + (x1 - x0) * 0.6 : x1, y + i * step]], width, GRAY, { taper: 0, uneven: 0.05 }); };
/** Short fibers all over, lighter and darker than the sheet. */
function fibers(s: Sheet, count: number, long: number, colors: readonly string[], alpha: number, width = 0.005): void {
  for (let i = 0; i < count; i++) { const x = s.random() * s.w, y = s.random() * s.h, a = s.random() * TAU, l = long * (0.4 + s.random()); s.line([[x, y], [x + Math.cos(a) * l * 0.6, y + Math.sin(a) * l * 0.5], [x + Math.cos(a + 0.6) * l, y + Math.sin(a + 0.6) * l]], width, s.pick(colors), alpha); }
}
const star = (x: number, y: number, r: number, points: number, inner = 0.42, turn = 0): Point[] => Array.from({ length: points * 2 }, (_, i) => { const a = turn + i / points / 2 * TAU - TAU / 4, q = i % 2 ? r * inner : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; });

/** Nine papers, three by three, from the lower left: what the samples of a fan are cut from. */
const PAPERS: readonly ((s: Sheet) => void)[] = [
  (s) => { s.fill('#eadfc4'); fibers(s, 60, 0.06, ['#d6c8a6', '#f6efdd'], 0.5); },
  (s) => { s.fill(KRAFT); fibers(s, 420, 0.05, ['#8f6a42', '#cfa97a', '#a67d52'], 0.5); },
  (s) => { s.fill('#8a8d90'); fibers(s, 900, 0.09, ['#a9acae', '#6d7073', '#c0c2c3'], 0.35, 0.007); },
  (s) => {
    s.fill('#2c5a80');
    const inks = ['#1f3d5c', '#3f78a0', '#cfdde0', '#2c5a80', '#8db4c8', '#1f3d5c', '#e4dcc4', '#3f78a0'], n = 46;
    for (let i = -3; i < n; i++) s.line(s.times(26, (_, t) => { const y = i / n * s.h; return [t, y + 0.09 * Math.sin(t * 19 + Math.sin(y * 6) * 1.5) + (s.noise.fbm(t * 3, y * 3, 3) - 0.5) * 0.5]; }), 0.026 * (0.5 + s.random()), inks[(i + 8) % 8]!, 0.9);
  },
  (s) => {
    s.fill('#e0d5be');
    for (let i = 0; i < 130; i++) { const t = i / 130; s.line([[t, 0], [t + s.about(0.01), s.h]], 0.004, s.pick(['#c6b797', '#f1e9d8']), 0.5); s.line([[0, t * s.h], [1, t * s.h + s.about(0.01)]], 0.004, s.pick(['#c6b797', '#f1e9d8']), 0.5); }
    s.spatter(150, ['#5d4a38', '#7d6547', '#8f8067'], 0.011);
  },
  (s) => { s.fill('#263349'); fibers(s, 200, 0.05, ['#34435e', '#1b2537'], 0.5); },
  (s) => { s.fill('#a9b39a'); fibers(s, 240, 0.05, ['#8f9a80', '#c3ccb5'], 0.5); },
  (s) => { s.fill('#f0ece1'); for (let i = 0; i < 60; i++) s.line([[0, i / 60 * s.h], [1, i / 60 * s.h]], 0.004, '#ddd5c4', 0.6); },
  (s) => { s.fill('#d9c3a9'); fibers(s, 260, 0.05, ['#b99773', '#ecdcc7', '#8b5f45'], 0.4); },
];
const papers: Layout = (s) => { PAPERS.forEach((paint, i) => { s.within({ x: (i % 3) / 3, y: (2 - Math.floor(i / 3)) * s.h / 3, w: 1 / 3, h: s.h / 3 }, paint); }); };

/** Three strokes of one ink, the brush drier each time. */
const strokes: Layout = (s) => {
  const ink = s.ink(1, '#c98a3a');
  s.surface = { tooth: 0.5, pigment: 0.2, impasto: 0.7 };
  s.times(3, (i) => { const y = 0.21 + i * 0.27; s.brush([[0.13, y + s.about(0.02)], [s.w * 0.5, y + s.about(0.03)], [s.w - 0.14 - i * 0.1, y + s.about(0.02)]], 0.19, ink, { bristles: 46, dry: 0.12 + i * 0.34, streak: 0.05, alpha: 0.97, taper: 0.08 }); });
};

/** A leaf as a rubber stamp prints it: its veins stay open and its ink is patchy. */
const leaves: Layout = (s) => {
  s.fill(KRAFT); fibers(s, 700, 0.05, ['#8f6a42', '#cfa97a', '#a67d52'], 0.45);
  s.times(5, (i) => {
    const x = (i + 0.5) * s.w * 0.158 + 0.06, y = 0.5 + s.about(0.05), a = -0.9 + s.about(0.12), at = (u: number, v: number): Point => [x + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v], rim = s.times(15, (_, t): Point => at(-0.27 + 0.56 * t, 0.16 * Math.sin(Math.PI * t ** 0.8))), low = s.times(15, (_, t): Point => at(0.29 - 0.56 * t, -0.16 * Math.sin(Math.PI * (1 - t) ** 0.8)));
    s.shape([...rim, ...low], '#2f4a38', 0.9, true); s.line([at(-0.4, 0.02), at(-0.27, 0), at(0.2, 0)], 0.03, '#2f4a38', 0.9);
    s.line([at(-0.25, 0), at(0.24, 0)], 0.018, KRAFT);
    for (const u of [-0.12, 0, 0.12]) for (const v of [-1, 1]) s.line([at(u - 0.05, 0), at(u + 0.05, v * 0.11)], 0.013, KRAFT);
    for (let k = 0; k < 14; k++) s.dot(...at(s.about(0.3), s.about(0.16)), 0.008 + s.random() * 0.012, KRAFT, 0.55);
  });
};

function ear(s: Sheet, x: number, y: number, k: number): void {
  s.line([[x - 0.02 * k, y + 0.36 * k], [x, y + 0.12 * k], [x + 0.01 * k, y - 0.28 * k]], 0.022 * k, '#b98a34');
  s.times(6, (i) => { const at = y + (0.13 - i * 0.075) * k; for (const v of [-1, 1]) { s.dab(x + v * 0.062 * k, at, 0.13 * k, 0.058 * k, -Math.PI / 2 + v * 0.55, i % 2 ? '#d5a441' : '#c8922f', 1); s.line([[x + v * 0.09 * k, at - 0.05 * k], [x + v * 0.13 * k, at - 0.17 * k]], 0.009 * k, '#c79a45'); } });
  s.dab(x + 0.01 * k, y - 0.33 * k, 0.13 * k, 0.056 * k, -Math.PI / 2, '#d5a441', 1);
  for (const v of [-1, 1]) s.pen([[x - 0.01 * k, y + 0.3 * k], [x + v * 0.1 * k, y + 0.2 * k], [x + v * 0.17 * k, y + 0.24 * k]], 0.035 * k, '#a98f4a');
}
/** Six round labels, three by two; the last one of the lower row is gone. */
const labels: Layout = (s) => {
  s.fill('#e9ebe9');
  s.times(6, (i) => {
    const x = s.w * (0.2 + (i % 3) * 0.3), y = 0.27 + Math.floor(i / 3) * 0.46, r = 0.205;
    if (i === 5) { s.shape(s.round(x, y, r, { wobble: 0 }), '#d3d8d8'); s.line(s.round(x, y, r, { wobble: 0 }), 0.004, '#b4bbbc', 1, { closed: true }); return; }
    s.layer(s.round(x, y, r, { wobble: 0 }), '#f2e6c6', 0.006); s.line(s.round(x, y, r * 0.88, { wobble: 0 }), 0.007, '#8a5a34', 1, { closed: true }); ear(s, x, y, 0.36);
  });
  for (const x of [0.03, s.w - 0.03]) for (const y of [0.03, 0.97]) { const u = x < 0.5 ? 1 : -1, v = y < 0.5 ? 1 : -1; s.line([[x, y + v * 0.02], [x, y + v * 0.075]], 0.005, '#4b4f52'); s.line([[x + u * 0.02, y], [x + u * 0.075, y]], 0.005, '#4b4f52'); }
};

/** An iris standing `k` tall from (x, y) up, for a fan. */
function iris(s: Sheet, x: number, y: number, k: number, lean: number): void {
  const blue = s.pick(['#3f55a0', '#4a68b4', '#37498c']), pale = tone(blue, 0.2, 0.8), deep = tone(blue, -0.12), top: Point = [x + lean * k, y - k], petal = (a: number, long: number, wide: number, color: string): void => { const c = Math.cos(a), d = Math.sin(a), at = (u: number, v: number): Point => [top[0] + c * u * long - d * v * wide, top[1] + d * u * long + c * v * wide]; s.wash([at(0, 0), at(0.35, 0.34), at(0.8, 0.5), at(1.02, 0.1), at(1, -0.12), at(0.78, -0.5), at(0.35, -0.32)], color, { strength: 0.9, layers: 6, bleed: 0.008 }); s.line([at(0.1, 0), at(0.8, 0)], 0.006, deep, 0.7); };
  for (const [v, h] of [[-0.1, 0.85], [0.08, 0.72], [0.17, 0.5]] as const) s.pen([[x + v * 0.3, y + 0.05], [x + v * 0.8, y - k * h * 0.5], [x + v * 1.4 + lean * 0.2, y - k * h]], 0.055, s.pick(['#5d7a4c', '#6f8b58', '#4b6a45']), { taper: 0.9 });
  s.line([[x, y + 0.05], [x + lean * k * 0.4, y - k * 0.5], top], 0.018, '#5d7a4c');
  petal(-1.57, k * 0.3, 0.16, pale); petal(-2.2, k * 0.28, 0.13, blue); petal(-0.95, k * 0.28, 0.13, blue);
  petal(1.57, k * 0.36, 0.17, blue); petal(2.75, k * 0.34, 0.14, blue); petal(0.4, k * 0.34, 0.14, blue);
  for (const a of [1.57, 2.75, 0.4]) s.dab(top[0] + Math.cos(a) * k * 0.12, top[1] + Math.sin(a) * k * 0.12, 0.075, 0.03, a, '#e2b23c', 1);
}
/** The leaf of a fan, unrolled: its outer edge is on top. Every other fold lies in shade. */
const FOLDS = 20;
const fan: Layout = (s) => {
  s.fill(s.fade([0, 0], [0, 1], '#efe5cd', '#e6d8ba'));
  for (const [t, y, k, lean] of [[0.09, 1.02, 0.52, 0.1], [0.22, 1.05, 0.72, -0.06], [0.34, 1.02, 0.46, 0.12], [0.5, 1.05, 0.74, 0.05], [0.63, 1.03, 0.5, -0.12], [0.76, 1.05, 0.7, 0.08], [0.91, 1.02, 0.5, -0.1]] as const) iris(s, s.w * t, y, k, lean);
  s.line([[0, 0.025], [s.w, 0.025]], 0.03, '#c39a4a'); s.line([[0, 0.975], [s.w, 0.975]], 0.02, '#c39a4a');
  const wide = s.w / FOLDS;
  for (let i = 0; i < FOLDS; i++) { const x = i * wide, up = i % 2 === 0; s.shape([[x, 0], [x + wide, 0], [x + wide, 1], [x, 1]], s.fade([x, 0], [x + wide, 0], up ? '#3a2c1c' : '#fffaf0', up ? '#8c765a' : '#efe4cf'), up ? 0.2 : 0.14, true); s.line([[x, 0], [x, 1]], 0.008, '#5a4630', 0.4); }
};
const page: Layout = (s) => { text(s, 0.1, 0.9, 0.12, Math.floor((s.h - 0.2) / 0.055), 0.055, 0.009); };

/** Plaster from an old ceiling: night blue with gold stars, crazed and chipped. */
const stars: Layout = (s) => {
  s.surface = { tooth: 0.3, pigment: 0.5, impasto: 0.4 };
  s.fill('#1f3464'); for (let i = 0; i < 46; i++) s.dab(s.random() * s.w, s.random() * s.h, 0.3, 0.12, s.random() * 3, s.pick(['#2a4378', '#192b54', '#24396b']), 0.3);
  for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { const x = (i + 0.5 + (j % 2) * 0.5) * 0.19 + s.about(0.02), y = (j + 0.5) * 0.17 + s.about(0.02), r = 0.042 + s.random() * 0.018; s.shape(star(x, y, r, 5, 0.42, s.about(0.25)), '#d9ab48', 1, true); s.shape(star(x - 0.004, y - 0.005, r * 0.6, 5, 0.42, 0), '#f0cf7c', 0.6, true); }
  for (let i = 0; i < 6; i++) { let x = s.random() * s.w, y = s.random() * s.h, a = s.random() * TAU; const way: Point[] = [[x, y]]; for (let k = 0; k < 7; k++) { a += s.about(0.9); x += Math.cos(a) * 0.07; y += Math.sin(a) * 0.07; way.push([x, y]); } s.line(way, 0.006, '#0f1a35', 0.8, { sharp: true }); }
  for (let i = 0; i < 9; i++) s.shape(s.round(s.random() * s.w, s.random() * s.h, 0.008 + s.random() * 0.02, { wobble: 0.5, points: 11 }), '#ddd6c8', 1, true);
};

/** Marks around a dial, longer at each quarter, and two hands. */
function hours(s: Sheet, hands: readonly [number, number] | null): void {
  const at = (a: number, r: number): Point => [0.5 + Math.sin(a * TAU) * r, 0.5 - Math.cos(a * TAU) * r];
  s.line(s.round(0.5, 0.5, 0.455, { wobble: 0 }), 0.008, INK, 0.8, { closed: true });
  for (let i = 0; i < 60; i++) if (i % 5 === 0) s.line([at(i / 60, 0.43), at(i / 60, i % 15 ? 0.36 : 0.32)], i % 15 ? 0.018 : 0.03, INK); else s.line([at(i / 60, 0.445), at(i / 60, 0.425)], 0.006, INK, 0.7);
  if (!hands) return;
  for (const [a, r, w] of [[hands[0], 0.25, 0.045], [hands[1], 0.38, 0.032]] as const) { s.line([at(a, 0), at(a, r)], w, '#7d776a', 0.25); s.shape([at(a + 0.5, 0.07), at(a + 0.25, w * 0.6), at(a, r), at(a - 0.25, w * 0.6)], INK, 1, true); }
  s.dot(0.5, 0.5, 0.032, INK); s.dot(0.5, 0.5, 0.013, '#c9a35c');
}
const dial: Layout = (s) => { s.fill('#f2eee2'); s.shape(s.round(0.5, 0.5, 0.5, { wobble: 0 }), s.glow([0.5, 0.5], 0.1, 0.5, '#f6f2e8', '#e6dfcd')); hours(s, [0.848, 0.17]); };
/** A star of eight points under a needle. */
const compass: Layout = (s) => {
  s.fill('#f0e8d2'); s.line(s.round(0.5, 0.5, 0.46, { wobble: 0 }), 0.012, INK, 1, { closed: true });
  for (let i = 0; i < 36; i++) { const a = i / 36 * TAU; s.line([[0.5 + Math.cos(a) * 0.45, 0.5 + Math.sin(a) * 0.45], [0.5 + Math.cos(a) * 0.41, 0.5 + Math.sin(a) * 0.41]], 0.008, INK); }
  for (const [r, off, n, dark] of [[0.27, TAU / 8, 0.1, '#7f6a48'], [0.38, 0, 0.1, '#31506e']] as const) for (let i = 0; i < 4; i++) for (const v of [-1, 1]) { const a = off + i * TAU / 4; s.shape([[0.5, 0.5], [0.5 + Math.cos(a) * r, 0.5 + Math.sin(a) * r], [0.5 + Math.cos(a + v * TAU / 8) * n, 0.5 + Math.sin(a + v * TAU / 8) * n]], v > 0 ? dark : '#e2d3b0', 1, true); }
  const at = (u: number, v: number): Point => [0.5 + 0.45 * u - 0.89 * v, 0.5 - 0.89 * u - 0.45 * v];
  s.shape([at(0.4, 0), at(0, 0.045), at(0, -0.045)], '#b8352a', 1, true); s.shape([at(-0.4, 0), at(0, -0.045), at(0, 0.045)], '#39424c', 1, true); s.dot(0.5, 0.5, 0.032, '#c9a35c');
};
/** The moon by night, for a round disc. */
const moon: Layout = (s) => {
  s.fill('#1d2947'); for (let i = 0; i < 40; i++) s.dot(s.random(), s.random(), 0.003 + s.random() * 0.006, '#e8dfc2', 0.9);
  s.shape(s.round(0.5, 0.5, 0.31, { wobble: 0 }), s.glow([0.42, 0.4], 0.02, 0.4, '#f4efdc', '#d3ccb6'));
  s.inside(s.round(0.5, 0.5, 0.31, { wobble: 0 }), () => { for (const [x, y, r] of [[0.42, 0.4, 0.075], [0.56, 0.36, 0.05], [0.6, 0.52, 0.085], [0.43, 0.6, 0.06], [0.52, 0.68, 0.045], [0.33, 0.5, 0.04]] as const) { s.shape(s.round(x, y, r, { wobble: 0.06 }), '#b0a890', 0.55); s.line(arc(x, y, r, 0.45, 0.85), 0.008, '#fbf7ea', 0.6); } });
  s.line(s.round(0.5, 0.5, 0.45, { wobble: 0 }), 0.012, '#c9a35c', 1, { closed: true });
};

/** Blue on white, once around a vase: three sprays between bands. */
const blossoms: Layout = (s) => {
  const BLUE = ['#2b4c93', '#3d63ae', '#5c80c0'], y0 = 0.05 * s.h;
  s.fill('#f1f0ea');
  for (const [y, w] of [[0.03, 0.012], [0.055, 0.006], [0.2, 0.006], [0.9, 0.006], [0.93, 0.014], [0.97, 0.022]] as const) s.line([[0, y * s.h], [s.w, y * s.h]], w, BLUE[0]!);
  for (let i = 0; i < 16; i++) s.shape(arc((i + 0.5) / 16 * s.w, 0.2 * s.h, s.w / 34, 0.5, 1, 8), BLUE[1]!, 0.75);
  s.times(3, (i) => {
    const x = (i + 0.5) / 3 * s.w, on = (t: number): Point => [x + 0.09 * Math.sin(t * 5 + i), y0 + (0.84 - 0.6 * t) * s.h];
    s.pen(s.times(9, (_, t) => on(t)), 0.016, BLUE[0]!, { taper: 0.4 });
    for (let k = 0; k < 7; k++) { const [u, v] = on(0.06 + k * 0.13), a = (k % 2 ? 0.5 : -0.5) + s.about(0.2) - TAU / 4, q = 0.11; s.wash([[u, v], [u + Math.cos(a - 0.4) * q * 0.6, v + Math.sin(a - 0.4) * q * 0.6], [u + Math.cos(a) * q, v + Math.sin(a) * q], [u + Math.cos(a + 0.4) * q * 0.6, v + Math.sin(a + 0.4) * q * 0.6]], BLUE[k % 3]!, { strength: 0.85, layers: 5, bleed: 0.004 }); }
    for (const [t, r] of [[1, 0.1], [0.56, 0.082], [0.2, 0.06]] as const) { const [u, v] = on(t); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + 0.3; s.wash(s.round(u + Math.cos(a) * r * 0.62, v + Math.sin(a) * r * 0.62, r * 0.46, { points: 12 }), BLUE[1 + k % 2]!, { strength: 0.75, layers: 5, bleed: 0.004, rim: 0.8 }); } s.dot(u, v, r * 0.24, '#f1f0ea'); s.dot(u, v, r * 0.13, BLUE[0]!); }
  });
};

/** Shelf wear: the ring that a disc rubs into its sleeve, pale edges and corners, a few scuffs. */
function worn(s: Sheet): void {
  const pale = '#ece6d8';
  for (let i = 0; i < 260; i++) { const a = s.random(), much = 0.35 + 0.65 * Math.abs(Math.sin(a * TAU + 0.7)); s.line(arc(0.5, 0.5, 0.466 + s.about(0.008) + s.about(0.008), a, a + 0.01 + s.random() * 0.08, 8), 0.0026, pale, 0.13 * much); }
  for (let i = 0; i < 420; i++) { const t = s.random() * 1.1 - 0.1, k = 0.014 * s.random() ** 2.4, side = i % 4, l = 0.01 + s.random() ** 2 * 0.2, z = k + s.about(0.002); s.line(side < 2 ? [[side ? k : 1 - k, t], [side ? z : 1 - z, t + l]] : [[t, side === 2 ? k : 1 - k], [t + l, side === 2 ? z : 1 - z]], 0.0032, pale, 0.24); }
  for (const x of [0, 1]) for (const y of [0, 1]) for (let i = 0; i < 5; i++) s.shape(s.round(x, y, 0.006 + s.random() * 0.03, { wobble: 0.45, points: 11 }), pale, 0.3);
  for (let i = 0; i < 7; i++) { const x = s.random(), y = s.random(), a = s.random() * TAU, l = 0.05 + s.random() * 0.1; s.pen([[x, y], [x + Math.cos(a) * l, y + Math.sin(a) * l]], 0.0035, pale, { alpha: 0.35 }); }
}
/** One bold sun; with lines of heat below it. Inks: the ground, the sun. */
const sun: Layout = (s) => {
  const red = s.ink(1, '#bf3b2a');
  s.gouache(s.round(0.47, 0.44, 0.345, { wobble: 0.004 }), red, 0.2, { width: 0.09, streak: 0.02 });
  s.times(3, (i) => { s.gouache(s.cut(0.12, 0.84 + i * 0.04, 0.76, 0.018 - i * 0.003), blend(red, '#2a1c1a', 0.45), 0, { width: 0.03 }); });
  worn(s);
};
/** A sun low over dark water, for a case. */
const dawn: Layout = (s) => {
  const gold = s.ink(1, '#e9b53c');
  s.shape(s.round(0.5, 0.68, 0.24, { wobble: 0 }), gold, 1, true); for (let i = 0; i < 13; i++) { const a = (0.5 + i / 26) * TAU; s.line([[0.5 + Math.cos(a) * 0.3, 0.68 + Math.sin(a) * 0.3], [0.5 + Math.cos(a) * (i % 2 ? 0.38 : 0.44), 0.68 + Math.sin(a) * (i % 2 ? 0.38 : 0.44)]], 0.022, gold); }
  s.shape(s.cut(0, 0.78, 1, 0.22, 0), tone(s.ink(0, '#2c5478'), -0.13), 1, true); for (const [y, w] of [[0.84, 0.3], [0.9, 0.2], [0.95, 0.12]] as const) s.line([[0.5 - w, y], [0.5 + w, y]], 0.018, gold, 0.8);
};
/** Rows of rolling water, darker toward the front. Inks: the sky, the water. */
const waves: Layout = (s) => {
  const blue = s.ink(1, '#2f6d9c');
  s.times(6, (i) => {
    const y = 0.3 + i * 0.125, n = 3 + (i % 2) * 0.5, crest = (t: number): Point => [t * 1.1 - 0.05, y - 0.085 * Math.abs(Math.sin((t * n + i * 0.37) * Math.PI)) ** 0.8], edge = s.times(60, (_, t) => crest(t));
    s.shape([...edge, [1.05, 1.05], [-0.05, 1.05]], tone(blue, 0.2 - i * 0.065), 1, true); s.line(edge, 0.016, '#eef0ea', 1, { sharp: true });
  });
  if (s.colors.length > 2) worn(s);
};
const trumpet: Layout = (s) => {
  const gold = s.ink(1, '#e2b13a'), dark = tone(gold, -0.2), tube = (points: Point[], w: number): void => { s.line(points, w + 0.012, dark); s.line(points, w, gold); };
  s.c.save(); s.c.translate(0.5, 0.5); s.c.rotate(-0.42); s.c.translate(-0.5, -0.5);
  tube([[0.32, 0.45], [0.27, 0.46], [0.24, 0.53], [0.27, 0.6], [0.34, 0.61], [0.62, 0.61], [0.69, 0.6], [0.72, 0.53], [0.69, 0.46], [0.62, 0.45]], 0.03);
  tube([[0.06, 0.45], [0.7, 0.45]], 0.032);
  s.shape([[0.62, 0.433], [0.76, 0.425], [0.86, 0.39], [0.94, 0.29], [0.965, 0.29], [0.965, 0.61], [0.94, 0.61], [0.86, 0.51], [0.76, 0.475], [0.62, 0.467]], gold); s.shape(s.round(0.955, 0.45, 0.022, { ry: 0.165, wobble: 0 }), dark);
  s.shape([[0.0, 0.42], [0.035, 0.437], [0.08, 0.437], [0.08, 0.463], [0.035, 0.463], [0.0, 0.48]], gold, 1, true);
  for (const x of [0.41, 0.48, 0.55]) { s.shape(s.cut(x - 0.024, 0.36, 0.048, 0.31, 0), gold, 1, true); s.line([[x + 0.019, 0.37], [x + 0.019, 0.66]], 0.01, dark); s.line([[x, 0.36], [x, 0.31]], 0.014, dark); s.dot(x, 0.3, 0.02, gold); for (const y of [0.39, 0.64]) s.line([[x - 0.026, y], [x + 0.026, y]], 0.008, dark); }
  s.line([[0.66, 0.442], [0.9, 0.36]], 0.008, tone(gold, 0.14), 0.8); s.line([[0.1, 0.442], [0.4, 0.442]], 0.007, tone(gold, 0.14), 0.8);
  s.c.restore();
  worn(s);
};
/** Seven tall arches, drawn with a pen on cream. */
const arches: Layout = (s) => {
  const ink = '#4d4035';
  s.fill('#e6dbc1'); s.shape([[0.07, 0.86], [0.93, 0.86], [0.93, 0.93], [0.07, 0.93]], '#c9b48e', 0.8, true);
  s.times(7, (i) => {
    const w = 0.86 / 7, x = 0.07 + (i + 0.5) * w, r = w * 0.34, top = 0.3, foot = 0.86, vault = (q: number, up: number): Point[] => [[x - q, foot], ...s.times(9, (_, t): Point => [x - q * Math.cos(t * Math.PI / 2), top - up * Math.sin(t * Math.PI / 2) ** 1.15]), ...s.times(9, (_, t): Point => [x + q * Math.sin(t * Math.PI / 2), top - up * Math.cos(t * Math.PI / 2) ** 1.15]), [x + q, foot]];
    s.shape(vault(r, 0.13), s.fade([0, 0.17], [0, foot], '#8a6a4a', '#c79a5c'), 0.75, true); s.pen(vault(r, 0.13), 0.009, ink, { taper: 0.1 }); s.pen(vault(r * 1.28, 0.165), 0.007, ink, { taper: 0.1 });
    s.line([[x, top + 0.02], [x, foot]], 0.005, ink, 0.55); s.line([[x - r, 0.5], [x + r, 0.5]], 0.005, ink, 0.4);
    for (const y of [top, foot - 0.02]) s.pen([[x - w * 0.5, y], [x - r, y]], 0.013, ink, { taper: 0 });
  });
  s.pen([[0.06, 0.1], [0.5, 0.095], [0.94, 0.1]], 0.008, ink); s.pen([[0.05, 0.93], [0.5, 0.935], [0.95, 0.93]], 0.01, ink);
  worn(s);
};
/** Light that a grooved disc throws back in two wedges, as `color` over the ring from `r0` to `r1`. */
function sheen(s: Sheet, r0: number, r1: number, at: readonly number[], colors: readonly string[], alpha: number): void {
  for (const a of at) for (let i = 0; i < 40; i++) { const t = i / 39, k = alpha * Math.sin(Math.PI * t) ** 1.6, from = a - 0.075 + 0.15 * t; s.shape([...arc(0.5, 0.5, r1, from, from + 0.0055, 2), ...arc(0.5, 0.5, r0, from + 0.0055, from, 2)], colors[Math.floor(t * 0.999 * colors.length)]!, k, true); }
}
/** The disc of a record with a cream label, and one long pale scratch over its right half. */
const vinyl: Layout = (s) => {
  s.fill('#141415');
  for (let i = 0; i < 95; i++) s.line(arc(0.5, 0.5, 0.19 + i * 0.00318, 0, 1, 60), 0.0014, i % 2 ? '#26272a' : '#0b0b0c', 0.9);
  for (const r of [0.235, 0.29, 0.352, 0.418]) s.line(arc(0.5, 0.5, r, 0, 1, 60), 0.005, '#09090a');
  sheen(s, 0.18, 0.49, [0.9, 0.4], ['#8d96a0'], 0.32); sheen(s, 0.18, 0.49, [0.13, 0.63], ['#7c7a78'], 0.12);
  s.dot(0.5, 0.5, 0.168, '#e9dcbd'); s.line(arc(0.5, 0.5, 0.155, 0, 1, 40), 0.004, '#a9884f'); s.line(arc(0.5, 0.5, 0.06, 0, 1, 24), 0.003, '#a9884f', 0.6);
  text(s, 0.44, 0.56, 0.4, 2, 0.022, 0.005); text(s, 0.4, 0.6, 0.6, 3, 0.02, 0.004); s.dot(0.5, 0.5, 0.013, '#1b1a18');
  const scratch: Point[] = [[0.6, 0.075], [0.7, 0.23], [0.785, 0.42], [0.85, 0.66]];
  s.pen(scratch, 0.0085, '#b9bcc0', { taper: 0.7, uneven: 0.8 }); s.pen(scratch.map(([x, y]): Point => [x + 0.012, y - 0.004]), 0.004, '#9da1a6', { alpha: 0.7 });
};
/** The mirror side of a disc: a rainbow in two wedges. */
const mirror: Layout = (s) => {
  s.fill('#c9ccd0'); s.shape(s.round(0.5, 0.5, 0.49, { wobble: 0 }), '#d2d5d9');
  for (let i = 0; i < 24; i++) s.line(arc(0.5, 0.5, 0.2 + i * 0.012, 0, 1, 50), 0.004, i % 2 ? '#c4c8cd' : '#dadde0', 0.6);
  for (const [a, k] of [[0.88, 0.85], [0.38, 0.75]] as const) sheen(s, 0.17, 0.485, [a], ['#c86a8a', '#d59a5a', '#cfc75a', '#74b57a', '#5aa6bf', '#6b74c4', '#a469b8'], k);
  s.dot(0.5, 0.5, 0.165, '#b9bdc2'); s.dot(0.5, 0.5, 0.14, '#e3e5e6'); s.line(arc(0.5, 0.5, 0.14, 0, 1, 30), 0.006, '#969ba1');
};
/** A diamond on a string with a bowed tail. */
const kite: Layout = (s) => {
  const red = s.ink(1, '#c4382c'), pale = tone(red, 0.13, 0.9);
  s.shape([[0.62, 0.09], [0.84, 0.35], [0.5, 0.7], [0.33, 0.27]], red, 1, true); s.shape([[0.62, 0.09], [0.84, 0.35], [0.55, 0.32]], pale, 1, true); s.shape([[0.33, 0.27], [0.55, 0.32], [0.5, 0.7]], tone(red, -0.07), 1, true);
  s.line([[0.62, 0.09], [0.5, 0.7]], 0.01, '#5a2a22'); s.line([[0.33, 0.27], [0.84, 0.35]], 0.01, '#5a2a22');
  const tail: Point[] = [[0.5, 0.7], [0.42, 0.78], [0.45, 0.86], [0.35, 0.9], [0.22, 0.88], [0.12, 0.95]]; s.line(tail, 0.011, '#5a2a22');
  for (const [x, y, a] of [[0.43, 0.79, 0.6], [0.4, 0.885, -0.3], [0.24, 0.885, 0.2]] as const) for (const v of [-1, 1]) s.dab(x + v * Math.cos(a) * 0.035, y + v * Math.sin(a) * 0.035, 0.06, 0.035, a, v > 0 ? '#e0b13f' : red, 1);
};

/** Spine labels of seven tapes side by side, a little drawing on each. */
const TINY: readonly ((s: Sheet) => void)[] = [
  (s) => { s.dot(0.5, 0.5, 0.25, '#e2a734'); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; s.line([[0.5 + Math.cos(a) * 0.31, 0.5 + Math.sin(a) * 0.31], [0.5 + Math.cos(a) * 0.42, 0.5 + Math.sin(a) * 0.42]], 0.05, '#e2a734'); } },
  (s) => { s.shape([[0.12, 0.62], [0.88, 0.62], [0.72, 0.82], [0.28, 0.82]], '#a4523a', 1, true); s.shape([[0.5, 0.12], [0.5, 0.56], [0.2, 0.56]], '#3f78a0', 1, true); s.shape([[0.56, 0.2], [0.56, 0.56], [0.82, 0.56]], '#7fa9c0', 1, true); },
  (s) => { s.line([[0.5, 0.9], [0.5, 0.5]], 0.09, '#8a5f3c'); s.shape([[0.5, 0.08], [0.8, 0.7], [0.2, 0.7]], '#4f7d4c', 1, true); },
  (s) => { s.shape([[0.2, 0.46], [0.8, 0.46], [0.8, 0.86], [0.2, 0.86]], '#d8a24a', 1, true); s.shape([[0.5, 0.12], [0.92, 0.48], [0.08, 0.48]], '#b0452f', 1, true); s.shape(s.cut(0.43, 0.6, 0.15, 0.26, 0), '#5d4632', 1, true); },
  (s) => { s.shape(s.round(0.44, 0.5, 0.3, { ry: 0.18, wobble: 0 }), '#e08a4a'); s.shape([[0.68, 0.5], [0.92, 0.3], [0.92, 0.7]], '#c96f36', 1, true); s.dot(0.3, 0.45, 0.035, '#33302c'); },
  (s) => { s.line([[0.5, 0.92], [0.5, 0.5]], 0.06, '#5d8a4c'); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; s.dot(0.5 + Math.cos(a) * 0.17, 0.36 + Math.sin(a) * 0.17, 0.12, '#c0567a'); } s.dot(0.5, 0.36, 0.1, '#e7c04c'); },
  (s) => { s.shape([[0.04, 0.82], [0.36, 0.24], [0.6, 0.82]], '#6f7f94', 1, true); s.shape([[0.4, 0.82], [0.68, 0.38], [0.96, 0.82]], '#8fa0b2', 1, true); s.shape([[0.36, 0.24], [0.28, 0.39], [0.44, 0.39]], '#eef0ee', 1, true); },
];
const tapes: Layout = (s) => {
  s.fill('#efece2');
  TINY.forEach((paint, i) => { const w = s.w / 7, x = i * w; s.within({ x: x + w * 0.1, y: 0.05, w: w * 0.8, h: w * 0.8 }, paint); text(s, x + w * 0.2, x + w * 0.8, 0.24, 3, 0.03, 0.007); s.line([[x + w * 0.12, 0.9], [x + w * 0.88, 0.9]], 0.02, s.pick(['#b0452f', '#3f78a0', '#4f7d4c'])); });
};

/** A thin band wound on itself, seen from its edge. */
const coil: Layout = (s) => {
  const own = s.ink(0, '#6b7a3a');
  for (let i = 0; i < 62; i++) s.line(arc(0.5, 0.5, 0.17 + i * 0.0054, 0, 1, 60), 0.0045, tone(own, i % 2 ? 0.05 + s.random() * 0.06 : -0.1 - s.random() * 0.08), 0.9);
};
/** Film with its holes; the frames show nothing but dark light. */
const strip: Layout = (s) => {
  s.fill('#33241b'); const n = Math.round(s.w / 1.1);
  for (let i = 0; i < n; i++) { const x = (i + 0.5) * s.w / n; s.shape(s.cut(x - 0.46, 0.2, 0.92, 0.6, 0), s.pick(['#8a6a45', '#6e5036', '#a07c4e']), 1, true); s.shape(s.cut(x - 0.4, 0.5, 0.8, 0.28, 0), '#4b3524', 0.8, true); }
  for (let i = 0; i < n * 4; i++) for (const y of [0.05, 0.85]) s.shape(s.cut((i + 0.3) * s.w / n / 4, y, 0.11, 0.1, 0), '#d8d2c4', 1, true);
};
/** An old yellow stock brick: mottled by its kiln, pitted, with what is left of its mortar along two edges. */
const brick: Layout = (s) => {
  const clay = s.ink(0, '#b98d4c'), tones = [tone(clay, -0.13, 0.75), '#a3774f', tone(clay, -0.05), clay, tone(clay, 0.03), clay, tone(clay, 0.09, 0.85)], lime = ['#c4b9a2', '#d3cab6', '#ab9f88'];
  for (let i = 0; i < 5200; i++) { const x = s.random() * s.w, y = s.random() * s.h, u = x * 1.7 + y * 1.3, v = y * 2.1 - x * 0.9, k = s.noise.fbm(u + 1.6 * s.noise.fbm(v * 1.9, u * 1.6, 3), v + u * 0.4, 5) * 2.2 - 0.6 + s.about(0.42); s.dab(x, y, 0.012 + s.random() * 0.034, 0.01 + s.random() * 0.014, s.about(1.5), tones[Math.max(0, Math.min(6, Math.floor(k * 7)))]!, 0.42); }
  s.spatter(700, ['#6b5138', '#e0c58f', '#84643f'], 0.006);
  for (let i = 0; i < 22; i++) { const x = s.random() * s.w, y = s.random() * s.h, r = 0.006 + s.random() * 0.014, a = s.about(0.5); s.dab(x, y + r * 0.5, r * 2.6, r * 1.6, a, '#dfc58c', 0.5); s.dab(x, y, r * 2.4, r * 1.3, a, '#4a382a', 0.85); }
  for (const [x0, x1, low, deep] of [[0.2, 1.25, 0, 0.13], [2.1, 2.75, 0, 0.09], [0.75, 1.5, 1, 0.12], [1.95, 3.1, 1, 0.17]] as const) {
    const at = (t: number, y: number): Point => [x0 + (x1 - x0) * t, low ? s.h - y : y], crust = [at(0, -0.02), ...s.times(34, (_, t) => at(t, deep * Math.sin(Math.PI * t) ** 0.6 * (3 * s.noise.fbm(t * 6 + x0 * 5, x1, 4) - 0.45))), at(1, -0.02)];
    s.shape(crust.map(([x, y]): Point => [x + 0.004, y + 0.009]), '#6e5336', 0.5); s.shape(crust, lime[0]!, 0.92);
    s.inside(crust, () => { for (let i = 0; i < 260; i++) s.dab(x0 + (x1 - x0) * s.random(), low ? s.h - deep * 1.2 * s.random() : deep * 1.2 * s.random(), 0.02 + s.random() * 0.03, 0.014, s.about(1.5), s.pick(lime), 0.6); });
  }
};
/** Satin in four colors side by side, each from shade at its foot to sheen at its top, with fine threads across. */
const satin: Layout = (s) => {
  const w = s.w / 4;
  ['#e2dfd6', '#dccfb0', '#cdb482', s.ink(0, '#6b7a3a')].forEach((color, i) => { s.shape([[i * w, 0], [(i + 1) * w, 0], [(i + 1) * w, s.h], [i * w, s.h]], s.fade([0, s.h], [0, 0], tone(color, -0.13), tone(color, -0.06), color, tone(color, 0.05), tone(color, 0.13, 0.9)), 1, true); });
  for (let i = 0; i < 120; i++) s.line([[0, i / 120 * s.h], [s.w, i / 120 * s.h]], 0.003, i % 2 ? '#fffaf0' : '#2a2418', 0.05);
};

export const LAYOUTS: Record<string, Layout> = { papers, strokes, leaves, labels, fan, page, stars, dial, compass, moon, blossoms, sun, dawn, waves, trumpet, arches, vinyl, mirror, kite, tapes, coil, strip, brick, satin };
