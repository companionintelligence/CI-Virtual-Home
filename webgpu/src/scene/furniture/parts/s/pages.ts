import type { Brush, Surface, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import { DRAWINGS } from '../../../prints/names';
import type { Piece, PieceSet } from '../../kit';
import { times } from '../c/common';
import { BRASS, LOOSE, STEEL, TAU, board, vary } from '../o/common';
import { both, curled, leaf, pen, type Rise } from './common';

type Build = (p: Piece) => void;
const RED = '#ad2a1d', GREEN = '#2f8044', BLUE = '#2f5cae', LEAD = '#3a3c40', NEON = '#dcc50a', INK: Surface = { finish: 'gloss', color: '#151619' };
/** The tones of sheets on each other, the top one last. */
const TONES = ['#d9d5ca', '#e7e4da', '#f6f4ee'] as const, WHITE = TONES[2];
const paper = (color: string): Surface => ({ finish: 'paper', color }), glossy = (color: string): Surface => ({ finish: 'gloss', color });
/** Points given in millimeters. */
const mm = (points: readonly Vec3[]): Vec3[] => points.map(([x, y, z]) => [x / 1000, y / 1000, z / 1000]);

interface Lay { w?: number; d?: number; y?: number; color?: string; rise?: Rise; columns?: number; rows?: number; /** Sheets on each other share it, or the lower one would show through. */ wave?: number }
/** A sheet with a page of the layouts on it, or a blank one, never quite flat. Its plain back throws its shadow. */
function sheet(p: Piece, page: string | null, { w = 0.21, d = 0.297, y = 0.0012, color = WHITE, rise = () => 0, columns = 4, rows = 8, wave = p.random() * 6 }: Lay = {}): void {
  p.b.place([0, y, 0], 0, () => { leaf(p.b, page ? p.print(`pages:${page}`, [color], w / d, 'paper') : p.paint(paper(color)), w, d, { rise: (u, v) => rise(u, v) + 0.0005 + 0.0005 * Math.sin(u * 5 + v * 4 + wave), columns, rows, back: p.paint(paper('#e9e6dd')) }); });
}
/** One corner standing up: `side` -1 is the left one, `end` -1 the near one. */
const up = (side: -1 | 0 | 1, end: -1 | 0 | 1, height = 0.016, from = 0.64): Lay => ({ rise: curled(height, side, end, from) });

/** A pencil whose point lies at `tip`; `turn` in degrees, 0 with the point to the right. A plain one, with a gray `lead`, wears an eraser, a colored one a dipped end. */
function stylus(p: Piece, [x, z]: Vec2, turn: number, color: string, { y = 0.002, long = 0.14, lead = color }: { y?: number; long?: number; lead?: string } = {}): void {
  const { b } = p, r = 0.0038, a = turn * Math.PI / 180, plain = lead !== color;
  const part = (surface: Surface, from: number, to: number, r0: number, r1 = r0, caps = false): void => { b.cylinder(p.paint(surface), [from, 0, 0], [to, 0, 0], r0, { segments: 6 / b.quality, bevel: 0, top: r1, caps }); };
  b.place([x - Math.cos(a) * long, y + r * 0.9, z + Math.sin(a) * long], turn, () => {
    b.sweep(p.paint(glossy(color)), times(6, (i): Vec2 => [r * Math.cos(-i * TAU / 6), r * Math.sin(-i * TAU / 6)]), [[plain ? 0.013 : 0.006, 0, 0], [long - 0.02, 0, 0]], { caps: false });
    part(paper('#dcbb8b'), long - 0.02, long - 0.006, r * 0.97, 0.0014); part(paper(lead), long - 0.006, long, 0.0014, 0.0003);
    if (plain) { part(BRASS, 0.006, 0.0134, r * 1.06); part(paper('#cf7f78'), 0, 0.0062, r * 0.9, r * 0.98, true); } else part(INK, 0, 0.0062, r * 0.9, r * 1.02, true);
  });
}
/** A fountain pen with its cap on its end. */
function fountain(p: Piece, [x, z]: Vec2, turn: number, color: string): void {
  const { b } = p, gold = p.paint(BRASS);
  b.place([x, 0.0088, z], turn, () => {
    b.along([-0.074, 0, 0], [0.05, 0, 0], () => { b.lathe(p.paint(glossy(color)), [0, 0, 0], [[0, 0], [0.0045, 0.0008], [0.0062, 0.009], [0.0066, 0.056], [0.0056, 0.0565], [0.0052, 0.1], [0.0044, 0.104], [0.0034, 0.124]], 9, 50); });
    b.cylinder(gold, [-0.022, 0, 0], [-0.0185, 0, 0], 0.0069, { segments: 9, bevel: 0 }); b.box(gold, [-0.066, 0.006, -0.0013], [-0.03, 0.0082, 0.0013], LOOSE);
    b.grid(gold, 4, 4, (u, v) => { const s = u * 2 - 1, w = 0.0038 * Math.pow(1 - v, 0.8) + 0.0003; return [0.049 + v * 0.021, 0.0016 - v * 0.004 - s * s * w * 0.7, s * w]; });
  });
}
/** A yellow highlighter without its cap. */
function marker(p: Piece, [x, z]: Vec2, turn: number, y = 0.002): void {
  const { b } = p;
  b.place([x, y + 0.0078, z], turn, () => {
    b.along([-0.055, 0, 0], [0.03, 0, 0], () => { b.lathe(p.paint(glossy(NEON)), [0, 0, 0], [[0, 0], [0.0062, 0.0005], [0.0077, 0.004], [0.0077, 0.074], [0.0062, 0.078], [0.0058, 0.085]], 10, 50); });
    b.cylinder(p.paint(INK), [0.03, 0, 0], [0.043, 0, 0], 0.0052, { top: 0.0036, segments: 8, bevel: 0 }); b.box(p.paint(paper(NEON)), [0.043, -0.0018, -0.0028], [0.051, 0.0014, 0.0028], LOOSE);
  });
}
/** Paper on paper, from `y` up, `thick` in all. */
function stack(p: Piece, w: number, d: number, y: number, thick: number, layers: number): void {
  const { b, random } = p, n = b.segments(layers), t = thick / n;
  for (let i = 0; i < n; i++) b.place([vary(random, 0, 0.0009), y + i * t, vary(random, 0, 0.0009)], vary(random, 0, 0.35), () => { b.box(p.paint(paper(i % 2 ? '#dedacf' : '#f0ede5')), [-w / 2, 0, -d / 2], [w / 2, t, d / 2], { ...LOOSE, skip: ['B'] }); });
}
/** A black spring clip that bites at `z`, between the heights `low` and `top` of the paper there, with its steel handle laid forward. */
function bulldog(p: Piece, z: number, low: number, top: number, w: number): void {
  const { b } = p, black = p.paint(INK), h = Math.max(0.0155, top + 0.006);
  b.sweep(black, [[-0.0165, 0], [-0.018, 0.002], [-0.018, h - 0.002], [-0.0165, h], [0.0015, top + 0.0016], [0.0015, Math.max(0, low - 0.0016)]], [[-w / 2, 0, z], [w / 2, 0, z]]);
  b.place([0, top + 0.002, z], 0, () => {
    b.cylinder(black, [-w / 2, 0, 0.001], [w / 2, 0, 0.001], 0.0017, { segments: 6, bevel: 0 });
    b.tube(p.paint(STEEL), mm([[-16, 0, 1], [-8.5, 0, 10], [-8, 0, 20], [-7, 0, 28], [0, 0, 32], [7, 0, 28], [8, 0, 20], [8.5, 0, 10], [16, 0, 1]]), 0.0012, { segments: 5, caps: false, smooth: 2 });
  });
}
/** Three sheets held by a staple in their upper left corner, the lower ones a little out of line. `lift`: how far their near corner stands up. */
function stapled(p: Piece, page: string, lift = 1): void {
  const { b } = p, u = -0.096, v = -0.139, wave = p.random() * 6;
  for (const [i, turn] of [1.2, -0.7, 0].entries()) b.place([u, 0.0007 + i * 0.0012, v], turn, () => { b.place([-u, 0, -v], 0, () => { sheet(p, i === 2 ? page : null, { y: 0, wave, color: TONES[i]!, ...up(1, -1, (0.004 + i * 0.006) * lift, 0.7 - i * 0.05) }); }); });
  b.place([u + 0.004, 0.0034, v + 0.005], 45, () => { b.box(p.paint(STEEL), [-0.0065, 0, -0.0007], [0.0065, 0.0009, 0.0007], LOOSE); });
}

const drawn = (n: unknown): string => (typeof n === 'number' && DRAWINGS[n - 1] ? `/${DRAWINGS[n - 1]!}` : '');

/** A letter, folded in a zigzag, over half of its envelope, whose slit edge gapes. */
const letter: Build = (p) => {
  const { b, random, item } = p, q = b.quality, W = 0.19, D = 0.096, jag = times(9, () => vary(random, 0.003, 0.0014)), gape = (u: number, v: number): number => 0.0012 + 0.0035 * Math.sin(Math.PI * u) * Math.pow(1 - v, 3);
  b.place([vary(random, -0.004, 0.003), 0, 0.1], vary(random, -2, 1), () => {
    b.quad(p.paint(paper('#8fa3b5')), [-W / 2, 0.0006, D / 2], [W, 0, 0], [0, 0, -D], { bake: false });
    b.grid(p.paint(paper('#efece4')), 8 / q, 3 / q, (u, v) => [(u - 0.5) * W, gape(u, v), D / 2 - D * v - (v === 0 ? jag[Math.round(u * 8)]! : 0)]);
    for (const [k, surface] of [[0.012, paper('#c9c6bd')], [0, glossy('#aebcc6')]] as const) b.grid(p.paint(surface), 4 / q, 1 / q, (u, v) => { const s = 0.1 - k + (0.44 + 2 * k) * u, t = 0.15 - k * 2 + (0.36 + 4 * k) * v; return [(s - 0.5) * W, gape(s, t) + (k ? 0.0005 : 0.0007), D / 2 - D * t]; });
  });
  b.place([0.002, 0, -0.022], vary(random, 1.5, 0.5), () => { sheet(p, `letter${drawn(item.n)}`, { w: 0.18, d: 0.2546, y: 0.0027, rows: 36, rise: both((_, v) => (v < 2 / 3 ? 0.0105 * (1 - Math.abs(v * 3 - 1)) : 0.018 * (v - 2 / 3)), curled(0.006, 1, 1, 0.7)) }); });
};
const bill: Build = (p) => {
  p.b.place([0, 0, 0], vary(p.random, 0, 1), () => { sheet(p, `bill${drawn(p.item.n)}`, { columns: 5, rows: 10, rise: both(curled(0.012, 1, 1, 0.68), curled(0.006, -1, -1, 0.76)) }); });
  stylus(p, [0.03, 0.09], 17, RED, { long: 0.13 });
};

const TYPED: readonly Build[] = [
  (p) => {
    const { b } = p, w = 0.2, d = 0.283; b.occluder([-w / 2, 0, -d / 2], [w / 2, 0.012, d / 2]);
    b.place([-0.006, 0, 0.007], 0, () => {
      stack(p, w, d, 0, 0.0125, 9); sheet(p, 'typed-1', { w, d, y: 0.0132, ...up(1, -1, 0.012, 0.66) }); bulldog(p, -d / 2 + 0.013, 0.001, 0.0135, 0.058);
      for (const [i, color] of ['#cf5c47', '#e0b040', '#5c9a6c', '#4c80a8', '#d58a98'].entries()) { const z = -0.085 + i * 0.036, y = 0.0112 - i * 0.0021; b.box(p.paint(paper(color)), [w / 2 - 0.005, y, z], [w / 2 + 0.012, y + 0.0008, z + 0.017], LOOSE); }
    });
  },
  (p) => { sheet(p, 'typed-2', up(1, 1)); stylus(p, [-0.012, 0.074], 152, RED, { long: 0.13 }); },
  (p) => { sheet(p, 'typed-3', up(1, 1)); fountain(p, [0.004, 0.117], 172, '#1b1c20'); },
  (p) => { stapled(p, 'typed-4'); },
  (p) => { sheet(p, 'typed-5', up(-1, 1)); stylus(p, [0.09, -0.024], 73, '#d9a02e', { long: 0.15, lead: LEAD }); },
  (p) => { sheet(p, 'typed-6', up(1, -1)); pen(p, [0.05, -0.036], 62, '#a5281c', { y: 0.0022 }); },
  (p) => { sheet(p, 'typed-7', up(1, 1)); stylus(p, [-0.024, 0.036], 187, RED, { long: 0.125 }); },
  (p) => { sheet(p, 'typed-8', up(-1, 1)); marker(p, [0.038, 0.082], 152); },
  (p) => { sheet(p, 'typed-9', up(-1, -1)); stylus(p, [0.061, -0.072], 87, GREEN); stylus(p, [0.076, -0.03], 98, RED, { long: 0.15 }); },
  (p) => {
    const { b } = p, dot = (color: Surface, r: number, y: number): void => { b.cylinder(p.paint(color), [0, 0.001, -0.034], [0, y, -0.034], r, { segments: 9, bevel: 0 }); }; sheet(p, 'typed-10', up(1, -1));
    b.place([0.0475, 0.0022, -0.056], -28, () => { b.prism(p.paint(paper('#d6b27a')), [[-0.022, 0.044], [0.022, 0.044], [0.022, -0.03], [0.012, -0.044], [-0.012, -0.044], [-0.022, -0.03]], 0, 0.0011, { bake: false }); dot(paper('#a4553a'), 0.0062, 0.0015); dot(INK, 0.0024, 0.0017); });
    // Up through the hole in the page, through the tag's and back to a knot.
    b.tube(p.paint(paper('#b99b6b')), mm([[71, 2.6, -138], [88, 3.5, -132], [89, 6, -114], [80, 5.5, -100], [68, 3.6, -92], [66, 5.5, -106], [75, 6.2, -119], [90, 5.6, -128], [104, 3.2, -122]]), 0.0011, { segments: 5, smooth: 2 });
  },
  (p) => { sheet(p, 'typed-11', { color: '#f3efe2', ...up(1, 1) }); stylus(p, [0.074, -0.05], 97, '#63408c'); },
  (p) => {
    const { b } = p; stapled(p, 'typed-12', 0.25);
    b.place([0, 0.0052, 0.06], 4, () => { b.box(p.paint(glossy('#33895a')), [-0.104, 0, -0.0145], [0.104, 0.0024, 0.0145], { ...LOOSE, bevel: 0.0008, skip: ['B'] }); for (let i = 0; i <= 20; i++) b.quad(p.paint(paper('#eef0e6')), [-0.1005 + i * 0.01, 0.0028, i % 5 ? -0.008 : -0.004], [0.001, 0, 0], [0, 0, i % 5 ? -0.0055 : -0.0095], { bake: false }); });
  },
  (p) => { stapled(p, 'typed-13'); },
  (p) => { sheet(p, 'typed-14', { color: p.item.color ?? '#cfdfea', ...up(1, 1) }); fountain(p, [0.012, 0.068], 160, '#5e1219'); },
  (p) => {
    const { b } = p, d = 0.287, wave = p.random() * 6, held: Rise = (_, v) => 0.0062 * Math.pow(Math.max(0, (v - 0.62) / 0.38), 2);
    b.place([0, 0, 0.0045], 0, () => { for (const [i, turn] of [0.5, -0.3, 0].entries()) b.place([0, 0, 0], turn, () => { sheet(p, i === 2 ? 'typed-15' : null, { w: 0.203, d, wave, y: 0.0005 + i * 0.0008, color: TONES[i]!, rise: i === 2 ? both(held, curled(0.006, -1, -1, 0.72)) : held }); }); bulldog(p, -d / 2 + 0.013, 0.006, 0.0078, 0.05); });
  },
];

/** A strip of paper `long`, lying at its far end (v = 1) and rolling up toward its near one by `turn` radians over the share `from` of it. */
function strip(p: Piece, front: Brush, w: number, long: number, rows: number, from: number, turn: number): void {
  const path = (v: number): Vec3 => { let y = 0, z = 0, a = 0; const n = 40, step = long * (1 - v) / n; for (let i = 0; i < n; i++) { a = turn * Math.pow(Math.max(0, 1 - (1 - (i + 0.5) / n * (1 - v)) / from), 1.25); y += Math.sin(a) * step; z += Math.cos(a) * step; } return [y, z, a]; };
  for (const [brush, s] of [[front, 1], [p.paint(paper('#eceae3')), -1]] as const) p.b.grid(brush, 1 / p.b.quality, rows, (u, v) => { const [y, z, a] = path(v), t = s < 0 ? 0.0005 : 0; return [(u - 0.5) * s * w, y - t * Math.cos(a), z + t * Math.sin(a)]; });
}
const RECEIPTS: readonly Build[] = [
  (p) => { p.b.place([-0.044, 0.001, -0.134], vary(p.random, 3, 1), () => { strip(p, p.print('pages:receipt-long', [WHITE], 0.078 / 0.29, 'paper'), 0.078, 0.29, 20, 0.2, 4.1); }); pen(p, [0.062, 0.02], vary(p.random, 74, 4), BLUE); },
  (p) => {
    const { b, random } = p, w = 0.056, long = 0.142, fronts = [WHITE, '#ece3c8'].map((color) => p.print('pages:receipt', [color], w / long, 'paper'));
    for (const s of [-1, 1]) b.place([s * 0.053, 0, s * 0.048 - 0.062], vary(random, s * -3, 1.5), () => {
      for (let i = 0; i < 4; i++) b.place([0, 0.0008 + i * 0.0012, 0], -15 + i * 10 + vary(random, 0, 1.4), () => { b.place([0, 0, -0.012], 0, () => { strip(p, fronts[i % 2]!, w, long, 5, 0.5, 0.5); }); });
      b.place([0.004, 0.0058, 0], 8, () => { b.tube(p.paint(STEEL), mm([[3.3, 0, 7.5], [3.3, 0, -11], [0, 0, -15], [-3.3, 0, -11], [-3.3, 0, 15], [1, 0, 19.4], [5.3, 0, 15], [5.3, 0, -16], [0, 0, -22], [-5.3, 0, -16], [-5.3, 0, 9]]), 0.0009, { segments: 5 }); });
    });
  },
];

/** A gummed pad on its card: what is left of torn sheets sticks out under the tape along its top. Returns how high it is. */
function pad(p: Piece, page: string, tape: string): number {
  const { b, random } = p, w = 0.118, d = 0.176, top = 0.0092, z = -d / 2;
  b.box(p.paint(paper('#a08c70')), [-w / 2 - 0.001, 0, z], [w / 2 + 0.001, 0.0015, d / 2 + 0.001], { bake: false, skip: ['B'] }); stack(p, w - 0.0006, d - 0.001, 0.0015, top - 0.0017, 5);
  sheet(p, page, { w, d, y: top, rows: 7, ...up(-1, -1, 0.009, 0.66) });
  for (const [reach, y, color] of [[0.0145, 0.0011, '#cfcabd'], [0.0105, 0.0017, '#f3f0e8']] as const) b.polygon(p.paint(paper(color)), [...times(17, (i, t): Vec3 => [(t - 0.5) * w, top + y, z + reach + (i % 2 ? 0.0016 : 0) + vary(random, 0, 0.002)]), [w / 2, top + y, z], [-w / 2, top + y, z]], { bake: false });
  b.box(p.paint({ finish: 'linen', color: tape }), [-w / 2 - 0.0012, 0, z - 0.0012], [w / 2 + 0.0012, top + 0.0023, z + 0.0058], { ...LOOSE, bevel: 0.0008, skip: ['B'] });
  return top + 0.0006;
}
const NOTES: readonly Build[] = [
  (p) => { const y = pad(p, 'list', '#7c3a32'); stylus(p, [-0.012, 0.028], 150, '#d9a02e', { y, long: 0.074, lead: LEAD }); },
  (p) => { const y = pad(p, 'tasks', '#3e5a63'); stylus(p, [0.004, 0.064], 164, GREEN, { y, long: 0.056 }); },
  (p) => {
    // A card in two halves, a white fringe along the tear, and an old key on it.
    const { b, random } = p, h = 0.044, tear = times(9, (_, t): Vec2 => [vary(random, (t - 0.5) * 0.01, 0.0022), (t * 2 - 1) * h]), brass = p.paint(BRASS), around = (n: number, i: number, rx: number, rz: number, x = 0, y = 0, z = 0): Vec3 => [x + Math.cos(i / n * TAU) * rx, y, z - Math.sin(i / n * TAU) * rz], n = b.segments(10, 7), m = b.segments(14, 8);
    for (const s of [-1, 1]) b.place([s * 0.0045, 0, s * 0.006], s * -4, () => {
      for (const [by, y, color] of [[0.0024, 0, '#fbf9f2'], [0, 0.0007, '#ecdfc0']] as const) b.prism(p.paint(paper(color)), [[s * 0.058, -h], ...tear.map(([x, z]): Vec2 => [x - s * by, z]), [s * 0.058, h]], y, y + 0.0007, { bake: false });
      for (let i = 0; i < 4; i++) b.polygon(p.paint(INK), times(n, (k) => around(n, k, 0.0044, 0.0044, s * (0.0095 + i * 0.0128), 0.0018, -0.012)), { bake: false });
    });
    b.place([-0.012, 0.0036, 0.022], 14, () => {
      b.tube(brass, times(m, (i) => around(m, i, 0.0088, 0.0105)), 0.0021, { segments: 5, closed: true });
      b.cylinder(brass, [0.009, 0, 0], [0.047, 0, 0], 0.0021, { segments: 7, bevel: 0.0006 }); b.cylinder(brass, [0.0125, 0, 0], [0.0155, 0, 0], 0.0034, { segments: 7, bevel: 0 });
      for (const [x, l] of [[0.0355, 0.0095], [0.0415, 0.0075]] as const) b.box(brass, [x, -0.0011, 0], [x + 0.0038, 0.0011, l], LOOSE);
    });
  },
  (p) => {
    const { b } = p, q = b.quality, w = 0.088, d = 0.166, top = 0.0085, n = 13, wire = p.paint({ finish: 'steel' });
    b.place([-0.02, 0, 0.004], 2, () => {
      b.box(p.paint(paper('#8f7a5e')), [-w / 2, 0, -d / 2], [w / 2, 0.0015, d / 2], { bake: false, skip: ['B'] }); stack(p, w - 0.0006, d - 0.001, 0.0015, top - 0.0017, 5); sheet(p, 'quick', { w, d, y: top, rows: 7, ...up(1, -1, 0.008, 0.66) });
      for (let i = 0; i < n; i++) b.grid(wire, 1 / q, 5 / q, (u, v) => { const a = -0.35 + v * 3.6; return [((i + 0.5) / n - 0.5) * w * 0.94 + (u - 0.5) * 0.0021 + v * 0.0012, top * 0.62 + 0.0068 * Math.sin(a), -d / 2 + 0.0008 + 0.0052 * Math.cos(a)]; });
    });
    pen(p, [0.049, 0.02], 83, '#22262e');
  },
  (p) => { sheet(p, 'struck', { w: 0.12, d: 0.12, y: 0.0008, color: p.item.color ?? '#f3e08c', columns: 3, rise: both(curled(0.009, 0, -1, 0.6), curled(0.006, 1, -1, 0.7)) }); stylus(p, [0.008, -0.012], 203, BLUE, { long: 0.055, y: 0.0016 }); },
  (p) => {
    // A paperback folded round: its pages bend over at the left, its covers show as one line between the two halves.
    const { b } = p, q = b.quality, r = 0.0085, x0 = -0.05, x1 = 0.036, z = 0.084, page = '#ece3cd', leaves = p.paint(paper(page)), cover = p.paint(glossy('#2f5f6c')), top = (x: number): number => 2 * r - 0.0035 * Math.pow((x - x0) / (x1 - x0), 2), bend = (t: number, s: number): Vec3 => [x0 - r * Math.sin(Math.PI * t), r - r * Math.cos(Math.PI * t), s * z];
    b.occluder([x0, 0, -z], [x1, 0.015, z]);
    b.grid(p.print('pages:novel', [page], (x1 - x0) / (2 * z), 'paper'), 6 / q, 1 / q, (u, v) => { const x = x0 + (x1 - x0) * u; return [x, top(x), z - 2 * z * v]; });
    b.grid(leaves, 6 / q, 1 / q, (u, v) => bend(u, 1 - 2 * v));
    for (const s of [-1, 1]) {
      const end: Vec3[] = [...times(6, (_, t) => bend(t, s)), [(x0 + x1) / 2, top((x0 + x1) / 2), s * z], [x1, top(x1), s * z], [x1, 0, s * z]]; b.polygon(leaves, s > 0 ? end.reverse() : end, { bake: false });
      b.quad(cover, [s > 0 ? x0 + 0.004 : x1, 0.0058, s * (z + 0.0003)], [s * (x1 - x0 - 0.004), 0, 0], [0, 0.0018, 0], { bake: false });
    }
    for (const [y0, y1, color] of [[0, 0.0058, '#ddd2b8'], [0.0076, top(x1), '#e2d8bf']] as const) b.quad(p.paint(paper(color)), [x1, y0, z], [0, 0, -2 * z], [0, y1 - y0, 0], { bake: false });
    b.box(cover, [x1 - 0.001, 0.0058, -z], [x1 + 0.0012, 0.0076, z], LOOSE);
    marker(p, [0.053, -0.024], 94, 0); b.cylinder(p.paint(glossy(NEON)), [0.05, 0.0085, 0.081], [0.056, 0.0085, 0.052], 0.0085, { segments: 9, bevel: 0.001 });
  },
];

/** The bent steel of a clipboard's clip from its jaw to its back: half its width, its height and its place, in millimeters. */
const CLIP = mm([[53, 1.6, 35], [53, 4, 33.5], [52, 5.2, 27], [49, 12, 22], [44, 15, 8], [38, 14.4, -3], [36, 9.5, -9], [36, 1, -10.5]]);
const clipboard = (page: string, pencil: string, side: -1 | 1): Build => (p) => {
  const { b } = p, q = b.quality, m = CLIP.length - 1, top = 0.0036, z = -0.142, wave = p.random() * 6;
  board(b, p.paint(paper('#64462f')), [0, 0], 0.232, 0.322, 0.013, 0, top, { ease: 0.001, corners: 3, bottom: false }); b.occluder([-0.115, 0, -0.16], [0.115, top, 0.16]);
  b.place([0, 0, 0.0085], vary(p.random, 0, 0.6), () => { sheet(p, null, { y: top + 0.0002, wave, color: TONES[0], w: 0.211 }); sheet(p, page, { y: top + 0.001, wave, ...up(side, -1, 0.015) }); });
  b.place([0, top, z], 0, () => {
    for (const s of [1, -1]) b.grid(p.paint(STEEL), 1 / q, m / q, (u, v) => { const [half, y, dz] = CLIP[Math.round(v * m)]!; return [(u * 2 - 1) * s * half, y + s * 0.0004, dz]; });
    b.cylinder(p.paint(INK), [-0.046, 0.0055, -0.003], [0.046, 0.0055, -0.003], 0.0034, { segments: 7, bevel: 0 });
    stylus(p, [0.088, 0.0085], 1, pencil, { y: 0.0024, long: 0.17 });
  });
};

/** Builds the look the item's number names, the first one without. */
const one = (looks: readonly Build[]): Build => (p) => { (looks[(p.item.n as number | undefined ?? 1) - 1] ?? looks[0]!)(p); };
export const pages: PieceSet = Object.fromEntries(([
  ['letter', 0.22, 0.012, 0.3, letter], ['bill', 0.22, 0.012, 0.3, bill], ['typed-page', 0.22, 0.03, 0.3, one(TYPED)], ['receipts', 0.22, 0.03, 0.28, one(RECEIPTS)], ['notepad', 0.13, 0.02, 0.19, one(NOTES)],
  ['clipboard', 0.24, 0.025, 0.33, one([clipboard('checks', GREEN, 1), clipboard('rows', BLUE, -1)])],
] as const).map(([name, w, h, d, build]) => [name, { size: [w, h, d], mount: 'top', build }]));
