import type { Brush, Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece, PieceSet } from '../../kit';
import { kids } from '../../kids';
import { ripple } from '../a/shape';
import { LOOSE, TAU, about, between, slab, timber, times } from '../c/common';
import { mirror } from '../d/shapes';
import { pencil } from './common';
import { band, edge, fine, headphones, lying, notebook, nth, openBook, phone, picture, rows, steps, striped, written, type On } from './seats2';
import { bag, shoes } from './seats3';
import { arch, posy } from './seats4';

const SEAT = 0.368;
/** A round seat on four splayed legs. What lies on it is built from the middle of the seat up. */
function stool(p: Piece, load: () => void): void {
  const { b } = p, wood = p.paint(p.item.color ? timber(p.item.color) : p.palette.wood), r = 0.205, n = b.segments(28, 5);
  b.lathe(wood, [0, 0, 0], [[0.188, SEAT - 0.03], [r, SEAT - 0.021], [r, SEAT - 0.006], [r - 0.005, SEAT]], 28);
  b.polygon(wood, times(n, (i): Vec3 => [Math.cos(i / n * TAU) * (r - 0.005), SEAT, -Math.sin(i / n * TAU) * (r - 0.005)]));
  for (let i = 0; i < 4; i++) b.place([0, 0, 0], 45 + i * 90, () => {
    const y = i % 2 ? 0.16 : 0.12, z = 0.18 - y * 0.15;
    b.cylinder(wood, [0, 0.0018, 0.18], [0, SEAT - 0.028, 0.129], 0.0115, { top: 0.0155, segments: 8, bevel: 0, caps: false });
    b.cylinder(wood, [0, y, z], [z, y, 0], 0.0075, { segments: 6, bevel: 0, caps: false });
  });
  b.occluder([-0.15, SEAT - 0.028, -0.15], [0.15, SEAT - 0.006, 0.15]);
  b.place([0, SEAT, 0], 0, load);
}

/** A round floor cushion with a cord around its seam, its top drawn together in the middle. */
const ROUND = [[0.8, 0, 0.5], [0.955, 0.1, 0.55], [1, 0.36, 0.75], [0.995, 0.45, 0.6], [1.02, 0.49, 1], [0.995, 0.53, 0.7], [0.975, 0.68, 1], [0.86, 0.9, 1], [0.58, 1, 1], [0.24, 0.98, 0.95], [0, 0.9, 0.7]] as const;
function roundCushion(p: Piece, brush: Brush, rx: number, rz: number, h: number): void {
  const wave = ripple(p.random, 0.2), at = (v: number) => ROUND[Math.round(v * 10)]!;
  p.b.grid(brush, 30, steps(p.b, 10), (u, v) => { const [k, y] = at(v), a = u * TAU, x = Math.cos(a) * rx * k, z = -Math.sin(a) * rz * k, pleat = y > 0.6 && k > 0.1 ? 0.0035 * Math.cos(a * 15) * k : 0; return [x, y * h + pleat + (y > 0 ? wave(x, z) * 0.004 : 0), z]; }, { closed: true, shade: (_, v) => at(v)[2] });
  p.b.occluder([-rx * 0.8, 0, -rz * 0.8], [rx * 0.8, h * 0.85, rz * 0.8]);
}
/** A square floor cushion in stripes, puffed up between its edges. */
function stripedCushion(p: Piece, w: number, h: number, d: number, colors: readonly string[]): void {
  const pow = (c: number, e: number): number => Math.sign(c) * Math.pow(Math.abs(c), e);
  striped(p, colors, 11, 1, 11, (u, v) => { const x = u * 2 - 1, t = v * (Math.PI + 2.7) - 1.35, k = 1 - 0.96 * Math.pow(Math.abs(x), 6); return [x * w / 2, h * (0.5 + 0.5 * k * pow(Math.sin(t), 0.6)), pow(Math.cos(t), 0.55) * d / 2 * (1 - 0.05 * x * x)]; }, { finish: 'canvas', shade: (_, v) => Math.min(1, 0.4 + 3 * Math.min(v, 1 - v)) });
  p.b.occluder([-w * 0.36, 0, -d * 0.36], [w * 0.36, h * 0.85, d * 0.36]);
}
/** A towel folded in `layers`, its stripes running from the fold to the back. */
function towel(p: Piece, [w, h, d]: Vec3, layers: number, colors: readonly string[], n: number): void {
  const each = h / layers, section: [y: number, z: number, light: number][] = [];
  for (let i = 0; i < layers; i++) for (const a of [-60, 0, 60]) section.push([each * (i + 0.5 + 0.5 * Math.sin(a * Math.PI / 180)), d / 2 - each * 0.5 * (1 - Math.cos(a * Math.PI / 180)), a ? 0.55 : 1]);
  section.push([h, d * 0.3, 1], [h * 1.03, 0, 1], [h, -d * 0.36, 1], [h * 0.8, -d / 2 + 0.004, 0.9], [0, -d / 2 + 0.006, 0.6]);
  const m = section.length, at = (x: number, i: number): Vec3 => [x * w, section[i]![0], section[i]![1]];
  striped(p, colors, n, 1, m - 1, (u, v) => at(u - 0.5, Math.round(v * (m - 1))), { shade: (_, v) => section[Math.round(v * (m - 1))]![2] });
  for (const s of [-1, 1]) p.b.polygon(p.paint({ finish: 'cotton', color: colors[0]! }), times(m, (i) => at(s / 2, s < 0 ? i : m - 1 - i)), LOOSE);
  p.b.occluder([-w / 2, 0, -d / 2], [w / 2, h * 0.9, d / 2]);
}

/** A straw hat with a ribbon, standing on its brim. */
function sunHat(p: Piece, straw: string, ribbon: string, r: number): void {
  const { b } = p, lean = p.random() * TAU, silk = p.paint({ finish: 'cotton', color: ribbon }, 'thin'), RINGS = [[1, 0.002, 0.6], [1.006, 0.006, 1], [0.8, 0.011, 1], [0.57, 0.014, 0.8], [0.505, 0.022, 0.7], [0.475, 0.072, 0.95], [0.4, 0.092, 1], [0.18, 0.098, 1], [0, 0.093, 0.9]] as const, at = (v: number) => RINGS[Math.round(v * 8)]!;
  b.grid(p.paint({ finish: 'wicker', color: straw }), 24, steps(b, 8), (u, v) => { const [k, y] = at(v), a = u * TAU, edge = Math.max(0, k - 0.55) * 2; return [Math.cos(a) * r * k, y + edge * 0.007 * Math.sin(2 * a + lean) * (1 - 0.2 * edge), -Math.sin(a) * r * k]; }, { closed: true, shade: (_, v) => at(v)[2] });
  b.lathe(p.paint({ finish: 'cotton', color: ribbon }), [0, 0, 0], [[r * 0.515, 0.019], [r * 0.495, 0.046]], 24);
  b.place([0.052, 0.031, r * 0.44], 42, () => {
    for (const s of [-1, 1]) band(b, silk, [[0, 0.004, 0.004], [s * 0.018, 0.011, 0.01], [s * 0.034, 0.004, 0.007], [s * 0.018, -0.004, 0.005], [0, 0, 0.007]], 0.016, [0, 0.8, 0.6]);
    for (const s of [-1, 1]) band(b, silk, [[0, 0, 0.005], [s * 0.012, -0.012, 0.014], [s * 0.026, -0.0125, 0.045]], 0.016, [0.95, 0, -s * 0.3]);
  });
  b.occluder([-r * 0.5, 0, -r * 0.5], [r * 0.5, 0.09, r * 0.5]);
}
/** An e-reader in a cloth folio that lies open like a book. */
function folio(p: Piece): void {
  const { b } = p, cloth = p.paint({ finish: 'canvas', color: '#3a5b8c' });
  b.place([-0.005, 0, 0], 0, () => {
    b.box(cloth, [-0.118, 0, -0.086], [0, 0.005, 0.086], { ...LOOSE, bevel: 0.0018 });
    b.quad(p.paint({ finish: 'wool', color: '#7e91ab' }), [-0.112, 0.0055, 0.08], [0.106, 0, 0], [0, 0, -0.16], { bake: false });
  }, { roll: -6 });
  b.box(cloth, [-0.007, -0.002, -0.086], [0.007, 0.003, 0.086], LOOSE);
  b.box(cloth, [0.006, 0, -0.086], [0.124, 0.005, 0.086], { ...LOOSE, bevel: 0.0018 });
  b.box(p.paint({ finish: 'plastic', color: '#2d2f33' }), [0.01, 0.004, -0.081], [0.12, 0.0125, 0.081], { ...LOOSE, bevel: 0.0028 });
  b.quad(p.paint({ finish: 'paper', color: '#c3c6c1' }), [0.0175, 0.0129, 0.06], [0.095, 0, 0], [0, 0, -0.131], { bake: false });
  b.occluder([-0.11, 0, -0.08], [0.12, 0.01, 0.08]);
}

/** A knitted rabbit that sits, facing +z. */
function rabbit(p: Piece, color: string): void {
  const { b } = p, wool = p.paint({ finish: 'knit', color }), pink = p.paint({ finish: 'knit', color: '#d9a49c' }), ink = p.paint({ finish: 'gloss', color: '#221c1a' });
  b.ellipsoid(wool, [0, 0.04, 0], [0.036, 0.042, 0.031], { segments: 11 }); b.ellipsoid(wool, [0, 0.1, 0.004], [0.031, 0.028, 0.029], { segments: 11 });
  b.ellipsoid(pink, [0, 0.099, 0.032], [0.0055, 0.004, 0.0035], { segments: 5 });
  mirror((s) => {
    b.place([s * 0.014, 0.118, -0.002], 0, () => { b.ellipsoid(wool, [0, 0.032, 0], [0.0115, 0.037, 0.006], { segments: 7 }); picture(p, (x, y, lift) => [x, y + 0.032, lift + 0.0055], 'o d9a49c 0 -2 5.5 24'); }, { roll: s * -13, pitch: s > 0 ? -4 : 12 });
    b.ellipsoid(ink, [s * 0.0125, 0.107, 0.028], [0.0034, 0.004, 0.0028], { segments: 5 });
    b.ellipsoid(wool, [s * 0.022, 0.014, 0.034], [0.0135, 0.0135, 0.03], { segments: 7 });
    b.place([s * 0.033, 0.066, 0.008], 0, () => b.ellipsoid(wool, [0, -0.02, 0], [0.0095, 0.025, 0.0105], { segments: 6 }), { roll: s * 14, pitch: -28 });
  });
}
/** A small round speaker in cloth, its buttons in a dark ring on top. */
function speaker(p: Piece, [x, z]: readonly [number, number], r: number, h: number): void {
  const { b } = p, cloth = p.paint({ finish: 'canvas', color: '#a9aba9' }), dark = p.paint({ finish: 'plastic', color: '#3b3e41' });
  b.lathe(dark, [x, 0, z], [[r * 0.66, 0], [r * 0.72, 0.006]], 18);
  b.lathe(cloth, [x, 0, z], [[r * 0.74, 0.004], [r * 0.96, h * 0.24], [r, h * 0.48], [r * 0.93, h * 0.76], [r * 0.7, h * 0.95], [r * 0.52, h]], 18, 60);
  b.lathe(dark, [x, 0, z], [[r * 0.54, h - 0.0005], [r * 0.5, h + 0.0012], [0, h + 0.0004]], 18);
  picture(p, (u, v, lift) => [x + u, h + 0.0009 + lift, z - v], 'o c9ccca 0 0 3|o 8f9492 -13 0 1.8|o 8f9492 13 0 1.8|o 8f9492 0 13 1.8|o 8f9492 0 -13 1.8');
  b.occluder([x - r * 0.7, 0, z - r * 0.7], [x + r * 0.7, h, z + r * 0.7]);
}
/** A cow in the middle of a leap to the right, over a yellow moon. */
const COW = 'p 27375c -68 -88 68 -88 68 88 -68 88|o e8b83e -4 -30 38|o 27375c 13 -20 33|p f3e9c6 48 62 50 68 56 69 51 73 52 79 47 75 42 78 44 72 40 68 46 68|p f3e9c6 -52 20 -50 24 -46 25 -49 28 -48 32 -52 30 -56 32 -55 28 -58 25 -54 24|l efe6d4 7 16 42 34 30 47 34|l efe6d4 7 10 38 26 20 39 21|l efe6d4 7 -26 36 -40 22 -53 25|l efe6d4 7 -22 34 -31 14 -43 11|l efe6d4 3 -32 50 -44 60 -53 54|o 3b302c -55 52 4.5 3|o f2e9d8 -5 46 31 15 14|o 3b302c -14 48 10 7 25|o 3b302c 9 53 7 5 -10|o 3b302c -30 41 5 6|o d99a90 -12 31 7 5|o f2e9d8 33 63 13 9.5 -24|o dda398 43 58 6 5|o 3b302c 24 67 7 3.5 40|p d9c69a 32 71 36 72 37 80|o 201a18 35 66 1.8|o 3b302c 48 34 3.5|o 3b302c 40 21 3.5|o 3b302c -54 25 3.5|o 3b302c -44 11 3.5';

/** A gray studio microphone on a table stand. */
function microphone(p: Piece): void {
  const { b } = p, gray = p.paint({ finish: 'aluminium', color: '#83888c' }), dark = p.paint({ finish: 'blackMetal' });
  b.lathe(dark, [0, 0, 0], [[0.047, 0], [0.049, 0.004], [0.046, 0.009], [0.012, 0.0125], [0.0055, 0.018], [0.0055, 0.085]], 14);
  b.place([0, 0.078, 0], 0, () => {
    b.cylinder(dark, [0, -0.004, 0], [0, 0.014, 0], 0.0125, { segments: 10, bevel: 0.002 });
    b.lathe(gray, [0, 0, 0], [[0.014, 0.012], [0.0185, 0.018], [0.0235, 0.088], [0.0235, 0.094]], 12);
    b.lathe(p.paint({ finish: 'chrome' }), [0, 0, 0], [[0.0235, 0.092], [0.0275, 0.095], [0.0275, 0.1], [0.024, 0.103]], 12);
    b.ellipsoid(p.paint({ finish: 'canvas', color: '#8c9194' }), [0, 0.127, 0], [0.0335, 0.033, 0.0335], { segments: 13 });
    b.lathe(gray, [0, 0.127, 0], [[0.0338, -0.0035], [0.0346, 0], [0.0338, 0.0035]], 13);
    b.box(p.paint({ finish: 'plastic', color: '#2b2d30' }), [-0.004, 0.05, 0.018], [0.004, 0.066, 0.0235], { ...LOOSE, bevel: 0.001 });
  }, { pitch: 9 });
  b.occluder([-0.035, 0, -0.035], [0.035, 0.012, 0.035]);
}

/** A steel tin with a paper band, and `shapes` painted on the front of it. */
function tin(p: Piece, [x, z]: readonly [number, number], turn: number, shapes: string): void {
  const { b } = p, steel = p.paint({ finish: 'brushedSteel' }), r = 0.0365, n = 16;
  b.place([x, 0, z], turn, () => {
    b.lathe(steel, [0, 0, 0], [[0.0375, 0], [0.0375, 0.0065]], n); b.lathe(p.paint({ finish: 'paper', color: '#ece3cc' }), [0, 0, 0], [[r, 0.005], [r, 0.1]], n);
    b.lathe(steel, [0, 0, 0], [[0.0375, 0.098], [0.0375, 0.106], [0.0355, 0.106], [0.035, 0.1025], [0, 0.1025]], n);
    picture(p, (u, y, lift) => { const a = u / r, q = r + lift + 0.0004; return [Math.sin(a) * q, 0.052 + y, Math.cos(a) * q]; }, shapes);
  });
  b.occluder([x - r * 0.8, 0, z - r * 0.8], [x + r * 0.8, 0.1, z + r * 0.8]);
}
const STEW = 'l 8fa8c4 2 -46 -52 48 -50|l b9b4ab 2.5 -16 34 -22 42 -14 50 -21 60|l b9b4ab 2.5 4 36 -2 44 6 52 -1 64|l b9b4ab 2.5 24 34 18 42 26 50 19 59|l 2e5796 5 -42 -4 -55 -2 -57 -14 -44 -18|l 2e5796 5 42 -4 55 -2 57 -14 44 -18|p 3f6fb4 -45 6 45 6 42 -28 35 -42 -35 -42 -42 -28|l 7197cf 3 -39 -8 -33 -34|l 7197cf 3 -29 -12 -21 -37|l 7197cf 3 -14 -13 -7 -37|l 7197cf 3 1 -12 7 -38|l 7197cf 3 16 -11 20 -36|l 7197cf 3 30 -8 33 -32|o 2e5796 0 8 47 14|o b8321f 0 9 42 11|l d4573a 3 -34 8 -20 14 -14 6 0 15 6 5 22 14 32 8|o e39a3f -18 10 7 4.5 20|o e39a3f 15 6 6.5 4 -25|o 7d9c4a 1 12 4 3|o 7d9c4a 28 11 3.5 2.6|o 7a2018 -5 5 4.5 3 40|o 7a2018 -29 9 4 2.8 -30';

/** Loops of string that lie loosely on one another. */
function coil(p: Piece, r: number, loops: number): void {
  const { b } = p, bronze = p.paint({ finish: 'bronze', color: '#b57a35' });
  for (let i = 0; i < loops; i++) { const dx = about(p, 0.009), dz = about(p, 0.009), q = r * between(p, 0.86, 1.04), tilt = p.random() * TAU; b.grid(bronze, 20, steps(b, 1), (u, v) => { const a = u * TAU, c = q + (0.5 - v) * 0.0026; return [dx + Math.cos(a) * c, 0.002 + i * 0.0014 + 0.003 * (1 + Math.sin(a + tilt)), dz - Math.sin(a) * c]; }, { closed: true }); }
}
const DISH = 'o ANK 0 0 34|o PAP 0 0 27|o ANK 0 0 20|o PAP 0 0 11|l ANK 5 -44 -43 44 -43|l ANK 3 -44 -36 44 -36';
/** A square paper packet of guitar strings. */
function packet(p: Piece, paper: string, ink: string, open = false): void {
  const { b } = p, card = p.paint({ finish: 'paper', color: paper }), h = 0.05;
  b.box(card, [-h, 0, -h], [h, 0.0042, h], { ...LOOSE, bevel: 0.0008, skip: ['B'] });
  picture(p, (x, y, lift) => [x, 0.0042 + lift, -y], DISH.replaceAll('ANK', ink).replaceAll('PAP', paper.slice(1)));
  if (open) b.polygon(p.paint({ finish: 'paper', color: '#d9d0ba' }, 'thin'), [[-h, 0.0042, -h], [h, 0.0042, -h], [h - 0.012, 0.0012, -h - 0.03], [0.012 - h, 0.0012, -h - 0.03]], LOOSE);
}

/** Small gray metal letters in the cells of a shallow case, and a composing stick with four lines of type. */
function typeCase(p: Piece): void {
  const { b } = p, wood = p.paint({ finish: 'oak', color: '#8a6240' }), lead = ['#74787b', '#5b5f62', '#909497'].map((color) => p.paint({ finish: 'aluminium', color })), W = 0.17, D = 0.115, H = 0.024, bevel = edge(p, 0.0016);
  for (const s of [-1, 1]) { b.box(wood, [-W - 0.008, 0, s * (D + 0.004) - 0.004], [W + 0.008, H, s * (D + 0.004) + 0.004], { bevel, bake: false }); b.box(wood, [s * (W + 0.004) - 0.004, 0, -D], [s * (W + 0.004) + 0.004, H, D], { bevel: 0, bake: false }); }
  const across = [-W, -0.11, -0.055, 0.005, 0.06, 0.115, W], along = [-D, -0.055, 0.005, 0.06, D];
  for (const x of across.slice(1, -1)) b.box(wood, [x - 0.0015, 0.003, -D], [x + 0.0015, H - 0.004, D], { ...LOOSE, skip: ['B', 'N', 'S'] });
  for (const z of along.slice(1, -1)) b.box(wood, [-W, 0.003, z - 0.0015], [W, H - 0.004, z + 0.0015], { ...LOOSE, skip: ['B', 'E', 'W'] });
  // Each cell is heaped with letters, some of them lying loose on top.
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) {
    const x0 = across[i]!, x1 = across[i + 1]!, z0 = along[j]!, z1 = along[j + 1]!, high = times(9, () => between(p, 0.004, 0.012));
    b.grid(lead[1]!, steps(b, fine(p) ? 2 : 1), steps(b, 1), (u, v) => [x0 + (x1 - x0) * u, high[Math.round(u * 2 + v * 6)]!, z1 + (z0 - z1) * v], { shade: () => 0.62 });
    for (let k = fine(p) ? 2 : 1; k > 0; k--) { const w = between(p, 0.0045, 0.008); b.place([between(p, x0 + 0.014, x1 - 0.014), 0.006, between(p, z0 + 0.014, z1 - 0.014)], p.random() * 180, () => b.box(lead[k === 1 ? 2 : 0]!, [-w / 2, 0, -0.0115], [w / 2, 0.0085, 0.0115], { ...LOOSE, skip: ['B'] }), { pitch: about(p, 13) }); }
  }
  b.place([0.012, H, 0.02], 11, () => {
    const steel = p.paint({ finish: 'steel', color: '#aeb2b5' });
    b.box(steel, [-0.115, 0, -0.027], [0.115, 0.002, 0.03], LOOSE); b.box(steel, [-0.115, 0.002, -0.0295], [0.115, 0.019, -0.0265], { ...LOOSE, bevel: 0 });
    b.box(steel, [-0.115, 0.002, -0.0265], [-0.106, 0.019, 0.03], LOOSE); b.box(steel, [0.05, 0.002, -0.0265], [0.058, 0.019, 0.03], LOOSE); b.box(steel, [0.058, 0.002, -0.0265], [0.094, 0.009, -0.013], LOOSE);
    b.cylinder(p.paint({ finish: 'brass' }), [0.077, 0.009, -0.0195], [0.077, 0.0145, -0.0195], 0.0062, { segments: 9, bevel: 0 });
    b.box(lead[1]!, [-0.106, 0.002, -0.0265], [0.05, 0.0165, 0.0245], { ...LOOSE, skip: ['B', 'W', 'E', 'N'] });
    // The faces of the letters stand in rows, their bodies side by side along the front.
    for (let i = 0; i < 4; i++) b.quad(p.paint({ finish: 'plastic', color: '#2d2f31' }), [-0.106, 0.0166, -0.0135 + i * 0.0127], [0.156, 0, 0], [0, 0, -0.0022], { bake: false });
    written(p, (x, y, lift) => [x, 0.0165 + lift, -y], -0.1, 0.0199, 0.0127, [0.112, 0.13, 0.098, 0.066], '#d3d6d8', 0.0062);
    picture(p, (x, y, lift) => [x, y + 0.009, 0.0245 + lift], times(fine(p) ? 17 : 8, (_, t) => `l 34373a ${between(p, 0.9, 1.5)} ${-103 + t * 150} -7 ${-103 + t * 150} 7`).join('|'));
  });
}

/** Layer cake with candles between azaleas, in crayon. */
const CAKE = 'l e8d9c2 2 -48 -58 48 -57|p e7c08e -36 -54 36 -54 35 -28 -35 -28|l c98d5c 3 -34 -48 -26 -34 -18 -50 -10 -34 -2 -50 6 -34 14 -50 22 -34 30 -48|l d9788d 6 -37 -28 -28 -32 -19 -27 -10 -33 0 -27 10 -33 19 -27 28 -32 37 -28|p f0d3c0 -26 -25 26 -25 25 -2 -25 -2|l e0a3a0 3 -24 -20 -17 -6 -10 -21 -3 -6 4 -21 11 -6 18 -20|l b9546e 6 -28 -2 -19 -6 -10 -1 0 -7 10 -1 19 -6 28 -2|p e7c08e -15 1 15 1 14 18 -14 18|l d9788d 5 -16 19 -8 15 0 20 8 15 16 19|l 5f8fae 3.4 -9 22 -9 38|l e0a83c 3.4 0 22 0 41|l 6f9a5c 3.4 9 22 9 38|o e8a33a -9 43 2.6 5|o e8a33a 0 46 2.6 5|o e8a33a 9 43 2.6 5|o 5e8a4a -45 -44 8 4 50|o 5e8a4a 45 -46 8 4 130|o 5e8a4a 42 44 8 4 40|f e07a9c -40 -56 11|f d9608a -47 -38 8|f e07a9c 40 -58 11|f d9608a 47 -40 8|f e58fab 44 54 9|f d9608a -43 56 9|o b23c66 -40 -56 3|o b23c66 40 -58 3|o b23c66 44 54 2.6';
/** A folded card standing open, its picture on the leaf toward +z. */
function standingCard(p: Piece, w: number, h: number, color: string, shapes: string): void {
  const { b } = p, card = p.paint({ finish: 'paper', color }), hinge: Vec3 = [-w / 2, 0, -0.018];
  b.place(hinge, -9, () => { b.box(card, [0, 0, -0.0007], [w, h, 0.0007], { ...LOOSE, skip: ['B'] }); picture(p, (x, y, lift) => [x + w / 2, y + h / 2, lift + 0.0003], shapes); });
  b.place(hinge, 38, () => b.box(card, [0, 0, -0.0007], [w, h, 0.0007], { ...LOOSE, skip: ['B'] }));
  b.occluder([-w * 0.45, 0, -0.03], [w * 0.45, h, -0.006]);
}
/** A wax crayon in its paper sleeve, its point to the right at turn 0. */
function crayon(p: Piece, [x, z]: readonly [number, number], turn: number, color: string): void {
  const { b } = p, wax = p.paint({ finish: 'wax', color }), r = 0.0048;
  b.place([x, r, z], turn, () => { b.cylinder(p.paint({ finish: 'paper', color }), [-0.034, 0, 0], [0.026, 0, 0], r, { segments: 7, bevel: 0 }); b.cylinder(wax, [0.026, 0, 0], [0.031, 0, 0], r * 0.92, { segments: 7, bevel: 0, caps: false }); b.cylinder(wax, [0.031, 0, 0], [0.042, 0, 0], r * 0.86, { top: 0.0016, segments: 7, bevel: 0 }); });
}

/** A phone in the clamp of a small black tripod, its camera looking down in front of it. */
function filming(p: Piece): void {
  const { b } = p, dark = p.paint({ finish: 'plastic', color: '#212326' });
  for (let i = 0; i < 3; i++) b.place([0, 0.1, 0], 60 + i * 120, () => b.tube(dark, [[0, 0, 0.004], [0, -0.03, 0.032], [0, -0.096, 0.058]], 0.0048, { segments: 6 }));
  b.cylinder(dark, [0, 0.088, 0], [0, 0.116, 0], 0.0115, { segments: 10 }); b.ellipsoid(dark, [0, 0.123, 0], [0.0105, 0.0105, 0.0105], { segments: 8 });
  b.place([0, 0.128, 0.004], 0, () => {
    b.box(dark, [-0.013, -0.006, -0.012], [0.013, 0.09, -0.004], { ...LOOSE, bevel: 0.002 });
    for (const y of [-0.004, 0.077]) b.box(dark, [-0.014, y, -0.006], [0.014, y + 0.007, 0.013], { ...LOOSE, bevel: 0.0016 });
    b.place([0, 0.04, -0.004], 0, () => {
      slab(b, p.paint({ finish: 'gloss', color: '#24272b' }), [0, 0], 0.152, 0.073, 0.011, 0, 0.0082, { ease: 0.0016, bottom: true });
      slab(b, p.paint({ finish: 'gloss', color: '#1b1d20' }), [-0.054, -0.015], 0.03, 0.03, 0.008, 0.008, 0.0104, { ease: 0.0008 });
      for (const [x, z] of [[-0.061, -0.022], [-0.047, -0.008]] as const) b.lathe(p.paint({ finish: 'chrome', color: '#6b7078' }), [x, 0.0104, z], [[0.0056, 0], [0.0052, 0.0014], [0.004, 0.0009], [0, 0.0006]], 10);
    }, { pitch: 90 });
  }, { pitch: 43 });
}
const LEATHERS = ['#a8743f', '#884a1f', '#4a2d1c', '#1f1d1c', '#50532c', '#5a1b1a', '#96612f', '#603920', '#6d2623'] as const;

/** A bicycle helmet standing on its rim, its front toward +z. */
function helmet(p: Piece): void {
  const { b } = p, W = 0.095, L = 0.132, H = 0.128, on = (a: number, t: number, lift = 0): Vec3 => {
    // `a` runs over the head from the right to the left, `t` from the back to the front.
    const s = Math.pow(Math.sin(t), 0.8), rib = 1 + lift + 0.028 * Math.cos(a * 10) * Math.sin(t) * Math.sin(a);
    return [Math.cos(a) * W * s * rib, 0.012 + Math.pow(Math.sin(a), 0.9) * H * s * rib * (1 - 0.1 * Math.cos(t)) + 0.012 * Math.pow(Math.cos(t), 2), -Math.cos(t) * L * (1 + lift)];
  };
  b.grid(p.paint({ finish: 'gloss', color: '#e4e4df' }), 24, 9, (u, v) => on(u * Math.PI, 0.004 + v * (Math.PI - 0.008)));
  const hole = p.paint({ finish: 'plastic', color: '#1f2123' });
  for (const [k, spans] of [[0.9, [[0.75, 1.3], [1.55, 2.25]]], [1.57, [[0.62, 1.15], [1.4, 1.95], [2.12, 2.6]]], [2.24, [[0.75, 1.3], [1.55, 2.25]]], [0.42, [[1.0, 1.75]]], [2.72, [[1.0, 1.75]]]] as const) for (const [from, to] of spans)
    b.grid(hole, 2, steps(b, 4), (u, v) => on(k + (u - 0.5) * 0.24 * Math.pow(Math.sin(Math.PI * (0.12 + 0.76 * v)), 0.6), from + v * (to - from), 0.012));
  b.grid(p.paint({ finish: 'plastic', color: '#33363a' }), 20, steps(b, 1), (u, v) => { const a = u * TAU; return [Math.cos(a) * W * (1.012 - 0.02 * v), 0.002 + v * (0.017 + 0.012 * Math.pow(Math.sin(a), 4)), -Math.sin(a) * L * (0.985 - 0.02 * v)]; }, { closed: true });
  const strap = p.paint({ finish: 'canvas', color: '#2a2c2f' }, 'thin');
  mirror((s) => { band(b, strap, [[s * 0.08, 0.02, 0.04], [s * 0.104, 0.006, 0.062], [s * 0.1, 0.0035, 0.1], [s * 0.05, 0.0035, 0.137], [s * 0.012, 0.0035, 0.142]], 0.011, (t) => [s * (1 - t), 0, t]); });
  b.box(p.paint({ finish: 'plastic', color: '#26282b' }), [-0.014, 0.002, 0.134], [0.014, 0.0085, 0.15], { ...LOOSE, bevel: 0.0014 });
  b.occluder([-W * 0.8, 0, -L * 0.8], [W * 0.8, H * 0.8, L * 0.8]);
}
/** Program code as it is indented and colored, without a letter of it. */
function code(p: Piece): string {
  const inks = ['5b7fa6', '8a8f96', '8a8f96', 'a8745a', '6f9068'], out: string[] = [];
  let deep = 0;
  for (let i = 0; i < 24; i++) {
    if (i % 7 === 6) continue;
    let x = -88 + deep * 11; const y = 128 - i * 11, end = x + between(p, 40, 120);
    for (let k = 0; x < end && x < 78; k++) { const long = between(p, 9, 30); out.push(`l ${inks[(i * 2 + k) % 5]} 3 ${x} ${y} ${Math.min(88, x + long)} ${y}`); x += long + 5; }
    deep = Math.max(0, Math.min(3, deep + Math.round(about(p, 1.3))));
  }
  return out.join('|');
}

const CASTLE = 'p a9c6d6 -76 -50 76 -50 76 50 -76 50|o e9eef0 -44 34 15 5|o e9eef0 -30 37 11 5|o e9eef0 50 28 14 4|p 6f9a55 -76 -50 76 -50 76 -22 50 -8 22 2 -8 5 -36 -4 -76 -20|p 5a8447 -76 -50 76 -50 76 -38 10 -28 -76 -36|p 8f9295 -24 0 34 0 34 20 -24 20|p a2a5a7 -32 -3 -18 -2 -18 32 -32 32|p a2a5a7 26 -4 41 -6 41 36 26 36|p 989b9e -3 2 13 2 13 27 -3 27|p 7a7e84 -34 32 -16 32 -25 46|p 7a7e84 24 36 43 36 33.5 49|p 989b9e -4 27 0 27 0 30 3 30 3 27 7 27 7 30 10 30 10 27 14 27 14 24 -4 24|p 4b4640 1 2 9 2 9 12 5 15 1 12|o 4b4640 -25 22 1.8 3.2|o 4b4640 33.5 24 1.8 3.2|p 777a6a -76 -46 76 -46 76 -37 -76 -37|p e2b23a -36 -40 14 -40 17 -36 17 -21 14 -19 -36 -19|p 56748a -33 -30 -22 -30 -22 -22 -33 -22|p 56748a -20 -30 -9 -30 -9 -22 -20 -22|p 56748a -7 -30 4 -30 4 -22 -7 -22|p 56748a 6 -32 15 -32 15 -22 6 -22|l b98a24 1.6 -36 -34 16 -34|o 2c2c2c -24 -40 5|o 2c2c2c 4 -40 5|o a7a7a2 -24 -40 2|o a7a7a2 4 -40 2';

/** An open laptop, its glass dark. */
function laptop(p: Piece): void {
  const { b } = p, shell = p.paint({ finish: 'aluminium', color: '#9a9da0' }), dark = p.paint({ finish: 'plastic', color: '#2b2d30' }), w = 0.306, d = 0.206;
  slab(b, shell, [0, 0], w, d, 0.011, 0, 0.0115, { ease: 0.002 });
  b.quad(p.paint({ finish: 'plastic', color: '#77797c' }), [-0.137, 0.0118, 0.02], [0.274, 0, 0], [0, 0, -0.105], { bake: false });
  const across = fine(p) ? 13 : 4, pitch = 0.27 / across;
  for (let j = 0; j < 5; j++) for (let i = 0; i < across; i++) b.quad(dark, [-0.135 + i * pitch + 0.0012, 0.0128, 0.018 - j * 0.0202], [pitch - 0.0024, 0, 0], [0, 0, -0.0176], { bake: false });
  b.quad(p.paint({ finish: 'gloss', color: '#8b8e91' }), [-0.05, 0.0119, 0.093], [0.1, 0, 0], [0, 0, -0.062], { bake: false });
  b.cylinder(dark, [-0.12, 0.01, -d / 2], [0.12, 0.01, -d / 2], 0.0055, { segments: 6, bevel: 0 });
  b.place([0, 0.011, -d / 2 - 0.002], 0, () => { b.place([0, 0.1, 0], 0, () => { slab(b, shell, [0, 0], w, 0.196, 0.011, -0.005, 0, { ease: 0.0015, bottom: true }); b.prism(p.paint({ finish: 'gloss', color: '#0b0c0f' }), [[-w / 2 + 0.004, -0.094], [w / 2 - 0.004, -0.094], [w / 2 - 0.004, 0.094], [-w / 2 + 0.004, 0.094]], 0, 0.0006, { sides: null, bake: false }); }, { pitch: 90 }); }, { pitch: -17 });
  b.occluder([-w / 2, 0, -d / 2], [w / 2, 0.01, d / 2]);
}
/** A drumstick of pale wood, its tip to the right. */
function drumstick(p: Piece, [x, z]: readonly [number, number], turn: number, y = 0): void {
  const { b } = p;
  b.place([x, y + 0.0071, z], turn, () => b.lathe(p.paint({ finish: 'whiteOak', color: '#d6b27c' }), [0, 0, 0], [[0, -0.19], [0.0062, -0.186], [0.007, -0.17], [0.0068, 0.06], [0.0036, 0.168], [0.0052, 0.176], [0.0042, 0.187], [0, 0.19]], 9), { roll: -90 });
}

const onPage = (on: On, x: number): On => (u, v, lift) => on(u + x, v, lift);
const lowSeats: readonly ((p: Piece) => void)[] = [
  (p) => {
    const { b } = p; roundCushion(p, p.paint(p.own('cotton', '#c5932d')), 0.224, 0.204, 0.135);
    b.place([0.062, 0.139, 0.085], 9, () => folio(p), { pitch: 3 }); b.place([-0.074, 0.134, -0.058], 24, () => sunHat(p, '#d8bb80', '#26375e', 0.138), { pitch: -3 });
  },
  (p) => stool(p, () => p.b.place([-0.004, 0, 0.006], 10, () => {
    const on = notebook(p, 0.29, 0.205, '#39566b'); written(p, on, -0.128, 0.082, 0.0168, [0.07, 0.092, 0.06, 0.098, 0.08, 0.052, 0.09, 0.066, 0.078, 0.04]); pencil(p, [0.078, 0.01], 68, '#d39a2c', { y: 0.0085 });
  })),
  (p) => stool(p, () => {
    p.b.place([0.004, 0, 0.066], 5, () => { const on = openBook(p, 0.29, 0.2, '#8c3f3a', { thick: 0.019 }); picture(p, onPage(on, -0.0795), COW, 0.9); picture(p, onPage(on, 0.0795), rows(-48, 70, 15, [84, 92, 60, 90, 46]) + '|p e8b83e 0 -62 3 -52 13 -52 5 -46 8 -36 0 -42 -8 -36 -5 -46 -13 -52 -3 -52'); });
    speaker(p, [-0.07, -0.108], 0.052, 0.084); p.b.place([0.02, 0.001, -0.108], 12, () => rabbit(p, '#ebe5d9'), { roll: 13 });
  }),
  (p) => stool(p, () => { p.b.place([-0.07, 0, -0.022], 14, () => microphone(p)); p.b.place([0.075, 0, 0.05], -24, () => headphones(p, '#26282b')); }),
  (p) => stool(p, () => {
    p.b.place([-0.064, 0, 0.048], 14, () => {
      const on = notebook(p, 0.23, 0.165, '#7b3d38'), ink = p.paint({ finish: 'paper', color: '#8c2f2a' }), long = [0.066, 0.08, 0.056, 0.076, 0.062, 0.08, 0.044];
      written(p, on, -0.104, 0.062, 0.0182, long, '#3d4757', 0.0044); written(p, on, 0.02, 0.062, 0.0182, [0.074, 0.05], '#3d4757', 0.0044);
      for (const i of [1, 2, 4]) p.b.grid(ink, 4, steps(p.b, 1), (u, v) => on(-0.107 + u * (long[i]! + 0.006), 0.0622 - i * 0.0182 + (u - 0.4) * 0.003 + (v - 0.5) * 0.0024, 0.0012));
    });
    p.b.place([0.088, 0, -0.072], 24, () => headphones(p, '#26282b'));
  }),
  (p) => stool(p, () => {
    p.b.place([0.004, 0, 0.066], -4, () => {
      const { b } = p, page = p.paint({ finish: 'paper', color: '#efe9d9' }), cover = p.paint({ finish: 'linen', color: '#a8492f' }), w = 0.15, d = 0.1, wire = p.paint({ finish: 'steel' }, 'thin');
      for (const s of [-1, 1]) { const x0 = s > 0 ? 0.006 : -w, x1 = s > 0 ? w : -0.006; b.box(cover, [x0 - 0.002, 0, -d - 0.002], [x1 + 0.002, 0.002, d + 0.002], { ...LOOSE, skip: ['B'] }); b.box(page, [x0, 0.002, -d], [x1, s > 0 ? 0.0085 : 0.006, d], { ...LOOSE, bevel: 0.0008, skip: ['B'] }); }
      for (let i = 0; i < 9; i++) band(b, wire, times(5, (_, t): Vec3 => [Math.cos(Math.PI * t) * -0.014, 0.005 + 0.012 * Math.sin(Math.PI * t), (i / 4 - 1) * 0.086]), 0.0034, [0, 0, -1]);
      picture(p, (x, y, lift) => [x - 0.079, 0.006 + lift, -y], STEW, 1.08); picture(p, (x, y, lift) => [x + 0.079, 0.0085 + lift, -y], `l b8452f 4 -52 76 14 76|${rows(-52, 58, 11, [30, 38, 26, 34])}|${rows(-52, 6, 11, [98, 104, 92, 100, 58])}`);
      b.occluder([-w, 0, -d], [w, 0.006, d]);
    });
    tin(p, [-0.05, -0.125], 12, 'o a8322a -12 14 8 5 30|o b8413a 6 22 8 5 -20|o a8322a 14 2 8 5 65|o b8413a -6 -4 8 5 -35|o a8322a -17 -20 8 5 10|o b8413a 5 -24 8 5 40|l d98a80 1.6 -15 16 -10 18|l d98a80 1.6 3 24 8 23|l d98a80 1.6 -9 -2 -4 -5|l d98a80 1.6 3 -23 7 -20');
    tin(p, [0.045, -0.128], -10, 'o c93c28 -7 -4 14 15|o c93c28 7 -4 14 15|o cf4630 0 -5 15 16|o e58a72 -9 3 3.4 5 30|p 5e8a3e 0 6 -11 12 -5 12 -8 19 -1 14 1 21 4 14 11 17 7 11 13 8');
  }),
  (p) => stool(p, () => {
    const { b } = p, winder = p.paint({ finish: 'plastic', color: '#2f3338' });
    b.place([-0.098, 0, -0.056], 14, () => packet(p, '#dcc89a', '7a3b2c')); b.place([-0.066, 0.0045, 0.034], -9, () => packet(p, '#8c3a30', 'e3cf9e')); b.place([0.05, 0, -0.092], 166, () => packet(p, '#35594f', 'dcc58c', true));
    b.place([0.078, 0.0015, 0.016], 0, () => { coil(p, 0.056, 5); for (const path of [[[0.034, 0.008, 0.043], [0.012, 0.012, 0.072], [-0.022, 0.005, 0.088], [-0.052, 0.001, 0.078]], [[-0.04, 0.006, 0.036], [-0.062, 0.003, 0.05], [-0.07, 0.001, 0.066]]] as const) band(b, p.paint({ finish: 'bronze', color: '#c08238' }, 'thin'), path, 0.0026, [0.3, 0, 0.95]); });
    // The winder lies on its side: a socket, an arm and a knob to turn it by.
    b.place([-0.03, 0, 0.138], 14, () => {
      b.box(winder, [-0.05, 0, -0.0035], [0.044, 0.014, 0.0035], { ...LOOSE, bevel: 0.0018 }); b.box(winder, [-0.052, 0, 0.0035], [-0.023, 0.0165, 0.034], { ...LOOSE, bevel: 0.0022 });
      b.quad(p.paint({ finish: 'plastic', color: '#0f1113' }), [-0.048, 0.004, 0.0343], [0.021, 0, 0], [0, 0.0085, 0], { bake: false });
      b.cylinder(p.paint({ finish: 'steel' }), [0.035, 0.0095, -0.0035], [0.035, 0.0095, -0.01], 0.003, { segments: 6, bevel: 0 }); b.cylinder(p.paint({ finish: 'plastic', color: '#b7472f' }), [0.035, 0.0095, -0.009], [0.035, 0.0095, -0.044], 0.0095, { top: 0.0078, segments: 10, bevel: 0.002 });
    });
  }),
  (p) => stool(p, () => p.b.place([0, 0, 0.002], -6, () => typeCase(p))),
  (p) => stool(p, () => {
    const { b } = p; b.place([-0.014, 0, -0.078], 8, () => standingCard(p, 0.148, 0.19, '#f0e9da', CAKE));
    b.place([0.022, 0.0006, 0.092], -9, () => { b.quad(p.paint({ finish: 'paper', color: '#efece2' }), [-0.1, 0, 0.07], [0.2, 0, 0], [0, 0, -0.135], { bake: false }); picture(p, lying, `${rows(-92, 44, 17, [184, 184, 184, 184, 184, 184], 'b7c6d4', 1.4)}|l 7a7f86 3.2 -84 33 -30 34 20 32 66 33|l 7a7f86 3.2 -84 16 -40 17 -4 15`); });
    ([[-0.115, 0.076, 74, '#c94a34'], [-0.095, 0.086, 88, '#3f74ad'], [0.05, 0.118, 24, '#e0a92f'], [0.075, 0.132, 12, '#5f9150']] as const).forEach(([x, z, turn, color]) => { crayon(p, [x, z], turn, color); });
  }),
  (p) => stool(p, () => {
    const { b } = p; b.place([0.01, 0, 0.05], -4, () => {
      b.box(p.paint({ finish: 'paper', color: '#efece3' }), [-0.15, 0, -0.105], [0.15, 0.0014, 0.115], { ...LOOSE, skip: ['B'] });
      LEATHERS.forEach((color, i) => b.place([0, 0.0016 + i * 0.0019, 0.128], 64 - i * 16, () => b.prism(p.paint({ finish: 'leather', color }), fine(p) ? [[-0.012, -0.03], [0.012, -0.03], [0.02, -0.056], [0.021, -0.155], [0.017, -0.16], [-0.017, -0.16], [-0.021, -0.155], [-0.02, -0.056]] : [[-0.014, -0.03], [0.014, -0.03], [0.021, -0.16], [-0.021, -0.16]], 0, 0.0019, { bake: false })));
      b.lathe(p.paint({ finish: 'brass' }), [0, 0.018, 0.09], [[0.006, 0], [0.0045, 0.002], [0, 0.0026]], 8);
    });
    b.place([-0.02, 0, -0.115], 8, () => filming(p));
  }),
  (p) => stool(p, () => {
    p.b.place([0.014, 0.0008, 0.014], 14, () => { p.b.quad(p.paint({ finish: 'paper', color: '#efede6' }), [-0.105, 0, 0.1485], [0.21, 0, 0], [0, 0, -0.297], { bake: false }); picture(p, lying, code(p)); });
    p.b.place([-0.06, 0.001, -0.04], 28, () => helmet(p)); p.b.place([0.108, 0.0014, 0.075], -14, () => phone(p));
  }),
  (p) => stool(p, () => {
    p.b.place([0.066, 0.0006, 0.028], -7, () => { p.b.box(p.paint({ finish: 'paper', color: '#f1eee6' }), [-0.092, 0, -0.066], [0.092, 0.0012, 0.066], { ...LOOSE, skip: ['B'] }); picture(p, (x, y, lift) => [x, 0.0008 + lift, -y], CASTLE, 1.08); });
    p.b.place([-0.106, 0, 0.0], 9, () => phone(p));
  }),
  (p) => { towel(p, [0.45, 0.058, 0.38], 3, ['#e9e1cf', '#3f7d8a', '#e9e1cf', '#d99a55'], 12); p.b.place([-0.108, 0.057, 0.02], 7, () => headphones(p, '#e6dcc6')); p.b.place([0.108, 0.057, 0.012], -9, () => headphones(p, '#dc7560')); },
  (p) => stool(p, () => { p.b.place([0, 0, -0.026], 4, () => laptop(p)); drumstick(p, [-0.012, 0.125], 5); drumstick(p, [0.016, 0.148], -7, 0); }),
  (p) => {
    const { b } = p; stripedCushion(p, 0.44, 0.105, 0.41, ['#5f86a0', '#e8dfcb']);
    b.place([0, 0.098, -0.088], 0, () => b.roughly(fine(p) ? 0.62 : 0.9, () => kids['teddy-bear']!.build({ ...p, item: { type: 'teddy-bear', color: '#b48a59' } })), { scale: 0.82, pitch: -3 });
    b.place([0.004, 0.102, 0.118], 4, () => { const on = openBook(p, 0.24, 0.15, '#c9583f', { thick: 0.008 }); picture(p, onPage(on, -0.068), 'p 2f416b -54 -68 54 -68 54 68 -54 68|o e9bd45 24 40 16|p 47603f -54 -68 54 -68 54 -34 0 -26 -54 -36|p e8d9ba -34 -46 18 -46 18 -2 -34 -2|p b5492f -42 -4 26 -4 8 26 -24 26|p 8a5a35 -14 -46 -2 -46 -2 -20 -14 -20|p f2cf6b -29 -24 -19 -24 -19 -12 -29 -12|p f2cf6b 3 -24 13 -24 13 -12 3 -12|p 8a4a3a 4 14 12 14 12 36 4 36|o f0e5c0 -36 52 2|o f0e5c0 -12 44 1.6|o f0e5c0 -44 30 1.6', 0.92); picture(p, onPage(on, 0.066), rows(-42, 44, 14, [78, 84, 60, 82, 40])); });
  },
];

export const seats: PieceSet = { 'low-seat': { size: [0.46, 0.62, 0.42], build: (p) => nth(p, lowSeats) }, bag, shoes, posy, arch };
