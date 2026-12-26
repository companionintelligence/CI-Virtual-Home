import type { BoxOptions, Brush, Finish, MeshBuilder, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece, PieceSet } from '../../kit';
import { about, between } from '../c/common';
import { jitter, loft } from '../d/shapes';
import { BLACK, BRASS, LOOSE, PAPER, TAU } from '../o/common';
import { both, curled, leaf, pencil, type Rise } from './common';

/** Corners are eased where there are triangles to spare. */
export const eased = (b: MeshBuilder, bevel = 0.003): BoxOptions => (b.quality > 0.7 ? { ...LOOSE, bevel } : LOOSE);
/** One of the layouts of `prints/layouts/boards.ts`; the first color is its ground. */
export const ink = (p: Piece, name: string, aspect: number, ground = '#f4f1e8', finish: Finish = 'paper', ...more: string[]): Brush => p.print(`boards:${name}`, [ground, ...more], aspect, finish);
export const variant = (p: Piece): number => (typeof p.item.n === 'number' ? p.item.n : 1);
const sheetOf = (color: string): { finish: 'paper'; color: string } => ({ finish: 'paper', color });

/** Paper rolled up along x about the origin, `turns` deep, its free edge at `last` degrees from the top toward the back. Its outer turn is the smoothest. */
export function rolled(b: MeshBuilder, out: Brush, inn: Brush, r: number, long: number, { turns = 1.75, last = 200 }: { turns?: number; last?: number } = {}): void {
  const n = Math.round(30 / Math.sqrt(b.quality)), at = (t: number, v: number, under: number): Vec3 => { const u = t < 0.4 ? t / 0.4 * (1 - 1 / turns) : 1 - (1 - t) / 0.6 / turns, a = (-last / 360 + (1 - u) * turns) * TAU, q = r * (0.56 + 0.44 * u) - under; return [(v - 0.5) * long * (1 - 0.006 * (1 - u)), Math.cos(a) * q, Math.sin(a) * q]; };
  b.grid(inn, n, 1, (u, v) => at(u, v, 0.0008)); b.grid(out, n, 1, (u, v) => at(1 - u, v, 0));
}

/** A stack of sheets that are not quite flush, its top left free at the height it returns. */
function stack(p: Piece, brush: Brush, w: number, d: number, tall: number, layers = 3, off = 0.0015): void {
  for (let i = 0; i < layers; i++) p.b.place([about(p, off), tall * i / layers, about(p, off)], about(p, off * 260), () => p.b.box(brush, [-w / 2, 0, -d / 2], [w / 2, tall / layers, d / 2], { ...LOOSE, skip: ['B'] }));
}

function report(p: Piece): void {
  const { b } = p, w = 0.212, d = 0.297, deep = 0.016, page = p.paint(sheetOf('#e9e6dc')), cover = p.paint(sheetOf(p.item.color ?? '#3f5964')), wire = p.paint({ finish: 'aluminium', color: '#6d7072' });
  b.place([-0.13, 0, -0.012], 3, () => {
    for (const s of [-1, 1]) b.place([s * (w / 2 + 0.009), 0, 0], 0, () => {
      b.box(cover, [-w / 2 - 0.003, 0, -d / 2 - 0.004], [w / 2 + 0.003, 0.002, d / 2 + 0.004], { ...LOOSE, skip: ['B'] });
      b.place([0, 0.002, 0], 0, () => stack(p, page, w, d, s < 0 ? deep - 0.004 : deep, 3));
      b.place([0, (s < 0 ? deep - 0.004 : deep) + 0.0024, 0], 0, () => leaf(b, ink(p, s < 0 ? 'route' : 'marked', w / d, '#f6f4ec'), w, d, { rise: (u, v) => { const k = s < 0 ? 1 - u : u; return 0.006 * Math.sin(Math.PI * Math.min(1, (1 - k) * 1.6)) + 0.012 * Math.pow(Math.max(0, k - 0.7), 2) / 0.09 * (0.4 + 0.6 * (1 - v)); }, columns: 8, rows: 3, back: page }));
    });
    // The wire runs from hole to hole in arcs over the gap between the pages.
    const loops = b.segments(15, 8); for (let i = 0; i < loops; i++) { const z = ((i + 0.5) / loops - 0.5) * (d - 0.02); b.tube(wire, [[-0.016, deep, z], [-0.011, deep + 0.0105, z], [0, deep + 0.0145, z], [0.011, deep + 0.0115, z], [0.016, deep + 0.003, z]], 0.0013, { segments: 5, caps: false }); }
  });
  b.place([0.268, 0, 0.024], -9, () => {
    stack(p, p.paint(PAPER), 0.166, 0.226, 0.009, 2, 0.0006); b.place([0, 0.0093, 0], 0, () => leaf(b, ink(p, 'written', 0.166 / 0.226, '#f7f4ea'), 0.166, 0.226, { rise: curled(0.022, 1, -1, 0.62), columns: 6, rows: 8, back: p.paint(PAPER) }));
    b.box(p.paint(sheetOf('#8d3f35')), [-0.0835, 0, -0.1145], [0.0835, 0.0106, -0.1], eased(b, 0.001)); pencil(p, [0.0, 0.05], 28, '#d9a02f', { y: 0.0098, length: 0.17 });
  });
}

/** What thick paint does to the paper under it. */
const cockled = (seed: number, tall: number): Rise => (u, v) => tall * (1 + Math.sin(u * 8 + seed) * Math.sin(v * 6.3 + seed * 2)) * 0.6;
function paintings(p: Piece): void {
  const { b } = p, w = 0.3, d = 0.21, under = p.paint(sheetOf('#d6d2c5'));
  for (const [i, [x, z, turn]] of ([[-0.2, -0.075, -4], [0.215, -0.085, 3], [0.02, 0.085, 1.5]] as const).entries()) b.place([x, 0.0008 + i * 0.0016, z], turn, () => leaf(b, ink(p, 'news', 0.54 / 0.38, '#dedacd', 'paper', String(i)), 0.54, 0.38, { rise: both((u) => 0.0028 * Math.max(0, 1 - Math.abs(u - 0.5) / 0.13), curled(0.014, i === 1 ? 1 : -1, i === 2 ? -1 : 1, 0.86)), columns: 8, rows: 4, back: under }));
  (['dragon', 'whale', 'sun', 'tent'] as const).forEach((name, i) => b.place([(i % 2 ? 0.165 : -0.175) + jitter(p, 0.008), 0.0085, i < 2 ? -0.125 : 0.108], [3, -4, -2.5, 4][i]!, () => leaf(b, ink(p, `paint-${name}`, w / d, '#f2efe4'), w, d, { rise: both(cockled(i * 1.7, 0.0028), curled(0.014, i % 2 ? 1 : -1, i < 2 ? 1 : -1, 0.68)), columns: 7, rows: 5, back: p.paint(PAPER) })));
  for (const [x, z, turn, color, long] of [[0.395, 0.02, 62, '#b9402f', 0.07], [0.42, 0.115, 20, '#3a6fa6', 0.052], [-0.405, 0.135, -38, '#4c8b45', 0.062]] as const) b.place([x, 0.0128, z], turn, () => {
    const wax = p.paint({ finish: 'wax', color }), r = 0.0072; b.cylinder(wax, [-long / 2, 0, 0], [long / 2 - 0.012, 0, 0], r, { segments: 9, bevel: 0.001 }); b.cylinder(p.paint(sheetOf(color)), [-long / 2 + 0.006, 0, 0], [long / 2 - 0.02, 0, 0], r + 0.0007, { segments: 9, bevel: 0 }); b.cylinder(wax, [long / 2 - 0.012, 0, 0], [long / 2, 0.0008, 0], r * 0.92, { segments: 9, top: 0.0032, bevel: 0.0015 });
  });
}

function gardenPlan(p: Piece): void {
  const { b } = p, w = 0.93, d = 0.56, corners = [[-0.41, -0.215], [0.405, -0.22], [-0.4, 0.22], [0.42, 0.205]] as const;
  // Weighted at its corners, the sheet lifts a little between them.
  b.place([0, 0.0012, 0], 0.6, () => leaf(b, ink(p, 'garden', w / d, '#f3f0e4'), w, d, { rise: (u, v) => { const e = Math.max(Math.abs(u - 0.5), Math.abs(v - 0.5)) * 2, along = Math.min(Math.abs(u - 0.5), Math.abs(v - 0.5)) * 2; return 0.014 * Math.pow(Math.max(0, e - 0.8), 2) / 0.04 * Math.max(0, 1 - along * along * 1.5) + 0.0012 * (1 + Math.sin(u * 11) * Math.cos(v * 7)); }, columns: 16, rows: 10, back: p.paint(PAPER) }));
  corners.forEach(([x, z], i) => { const rx = between(p, 0.027, 0.036), ry = between(p, 0.013, 0.017); b.place([x, 0.0022 + ry, z], 40 * i + jitter(p, 30), () => b.ellipsoid(p.paint({ finish: 'honedStone', color: ['#8f8c86', '#a89c8a', '#77787a', '#b5aea2'][i]! }), [0, 0, 0], [rx, ry, rx * between(p, 0.68, 0.85)], { segments: 12 })); });
  ['#c2412f', '#e0a02d', '#4c8c48', '#3b77ab', '#7f569b'].forEach((color, i) => pencil(p, [0.27 + i * 0.0135, 0.115 + i * 0.012], 34 + jitter(p, 7), color, { y: 0.0034, length: 0.175 - (i % 3) * 0.02 }));
}

function quiz(p: Piece): void {
  const { b } = p, card = p.paint(sheetOf('#e6dcc4')), w = 0.2, d = 0.15, brass = p.paint(BRASS);
  (['castle', 'whale', 'clock', 'daffodil', 'engine', 'owl'] as const).forEach((name, i) => b.place([(i % 3 - 1) * 0.222 + jitter(p, 0.004), 0, i < 3 ? -0.216 : -0.046], jitter(p, 2.4), () => { b.box(card, [-w / 2, 0, -d / 2], [w / 2, 0.0022, d / 2], { ...LOOSE, skip: ['B', 'T'] }); b.quad(ink(p, `wax-${name}`, w / d, '#f3ead4'), [-w / 2, 0.0022, d / 2], [w, 0, 0], [0, 0, -d], { bake: false }); }));
  b.place([-0.13, 0, 0.17], 0, () => {
    b.lathe(p.paint(BLACK), [0, 0, 0], [[0.036, 0], [0.037, 0.003], [0.033, 0.0075], [0.012, 0.009]], 20); b.lathe(brass, [0, 0, 0], [[0.031, 0.0105], [0.0335, 0.0105], [0.0325, 0.015], [0.03, 0.023], [0.0235, 0.031], [0.013, 0.0355], [0.005, 0.037]], 20, 50); b.lathe(brass, [0, 0, 0], [[0.0032, 0.036], [0.0032, 0.041], [0.0068, 0.0425], [0.0068, 0.0455], [0.004, 0.0475], [0, 0.048]], 10, 50);
  });
  b.place([0.1, 0.001, 0.175], -5, () => leaf(b, ink(p, 'score', 0.23 / 0.165, '#f6f4ec'), 0.23, 0.165, { rise: curled(0.014, 1, -1, 0.7), columns: 6, rows: 5, back: p.paint(PAPER) }));
}

/** Photos in a row, each a little askew and lifting at one corner. */
function photos(p: Piece, names: readonly string[], w: number, d: number, step: number, y: number): void {
  const { b } = p; names.forEach((name, i) => b.place([(i - (names.length - 1) / 2) * step, y, jitter(p, 0.012)], jitter(p, 3), () => leaf(b, ink(p, name, w / d, '#f3f1ea', 'gloss'), w, d, { rise: both(curled(between(p, 0.004, 0.012), i % 2 ? 1 : -1, i % 3 ? 1 : -1, 0.6), (_, v) => 0.0025 * Math.abs(v - 0.5)), columns: 4, rows: 5, back: p.paint(PAPER) })));
}

function bundles(p: Piece): void {
  const { b } = p, w = 0.146, d = 0.207, page = p.paint(sheetOf('#e8e6de')), top = ink(p, 'statement', w / d, '#f4f3ee'), black = p.paint(BLACK), wire = p.paint({ finish: 'steel' });
  for (let i = 0; i < 12; i++) b.place([(i % 6 - 2.5) * 0.163 + jitter(p, 0.003), 0, (i < 6 ? -0.062 : 0.176) - (i === 4 ? 0.112 : 0) + jitter(p, 0.003)], jitter(p, 1.6) + (i === 4 ? 4 : 0), () => {
    const tall = between(p, 0.0035, 0.0055); stack(p, page, w, d, tall, 2, 0.0008); b.place([0, tall + 0.0004, 0], jitter(p, 0.5), () => leaf(b, top, w, d, { rise: curled(0.004, 1, -1, 0.5), columns: 2, rows: 3 }));
    // A sprung clip: its wedge over the edge, one wire arm lying on the page.
    const x = 0.013, y = tall + 0.006, z0 = -d / 2 - 0.004, z1 = -d / 2 + 0.009; b.mesh(black, [[-x, 0, z0], [x, 0, z0], [x, y, z0], [-x, y, z0], [-x, tall + 0.001, z1], [x, tall + 0.001, z1]], [[1, 0, 3], [1, 3, 2], [3, 4, 5], [3, 5, 2], [0, 4, 3], [1, 2, 5]], 30);
    b.tube(wire, [[-0.0085, tall + 0.002, z1 - 0.001], [-0.0055, tall + 0.0028, z1 + 0.016], [0.0055, tall + 0.0028, z1 + 0.016], [0.0085, tall + 0.002, z1 - 0.001]], 0.0011, { segments: 5, caps: false });
  });
}

function posterProof(p: Piece): void {
  const { b } = p, w = 0.95, d = 0.56, steel = p.paint({ finish: 'brushedSteel' });
  b.place([0, 0.0012, 0], 0, () => leaf(b, ink(p, 'proof', w / d, '#f3f1ea'), w, d, { rise: (u, v) => 0.013 * Math.sin(Math.PI * Math.min(1, Math.max(0, (u - 0.1) / 0.8))) * Math.pow(Math.abs(2 * v - 1), 3) + 0.0015 * Math.sin(Math.PI * u), columns: 16, rows: 8, back: p.paint(PAPER) }));
  for (const s of [-1, 1]) b.place([s * 0.394, 0.0034, 0.004 * s], s * 0.8, () => { b.box(steel, [-0.016, 0, -0.29], [0.016, 0.0022, 0.29], { ...eased(b, 0.0007), skip: ['B'] }); b.quad(ink(p, 'scale', 0.56 / 0.014, '#b4b7b9', 'brushedSteel', '#3c3e40'), [0.0145, 0.0024, 0.28], [0, 0, -0.56], [-0.014, 0, 0], { bake: false }); });
}

function pack(p: Piece): void {
  const { b } = p, x = 0.31, z = 0.2, tall = 0.038, kraft = p.paint(sheetOf(p.item.color ?? '#a3784a')), inside = p.paint(sheetOf('#cba87b')), lap = p.paint(sheetOf(p.item.color ?? '#b08657')), cream = p.paint(sheetOf('#efe6cf')), dim = p.paint(sheetOf('#e3d8bd')), y1 = 0.0395, z0 = -0.245, z1 = z0 + 2 * z;
  for (let i = 0; i < 6; i++) b.place([about(p, 0.0012), i * tall / 6, about(p, 0.0012)], about(p, 0.15), () => b.box(i % 2 ? dim : cream, [-x + 0.002, 0, z0 + 0.002], [x - 0.002, tall / 6, z1 - 0.002], { ...LOOSE, skip: i < 5 ? ['B', 'T', 'N', 'W'] : ['B', 'N', 'W'] }));
  // The wrapping, its long edges broken a little, ends in a ragged edge around the open corner.
  const e = 0.0035, right = x + 0.001, front = z1 + 0.001, tear: Vec2[] = [[right - e, 0.012], [x - 0.028, 0.02], [x - 0.05, 0.048], [x - 0.084, 0.05], [x - 0.108, 0.082], [x - 0.15, 0.088], [x - 0.172, 0.122], [x - 0.215, front - e]];
  b.polygon(kraft, [[-x, y1, front - e], ...[...tear].reverse().map(([u, v]): Vec3 => [u, y1, v]), [right - e, y1, z0], [-x, y1, z0]], { bake: false });
  b.quad(kraft, [-x, y1 - e, front], [2 * x - 0.215, 0, 0], [0, e, -e], { bake: false }); b.quad(kraft, [right, y1 - e, 0.012], [0, 0, z0 - 0.012], [-e, e, 0], { bake: false });
  b.polygon(kraft, [[-x, 0, front], ...[[0.72, 0], [0.69, 0.01], [0.71, 0.02], [0.655, 0.029], [0.6532, y1 - e]].map(([t, y]): Vec3 => [-x + 2 * x * t!, y!, front]), [-x, y1 - e, front]], { bake: false });
  b.polygon(kraft, [[right, 0, -0.02], [right, 0, z0], [right, y1 - e, z0], [right, y1 - e, 0.012], [right, 0.026, 0.004], [right, 0.014, -0.012]], { bake: false });
  b.quad(kraft, [-x, 0, z0], [0, 0, 2 * z + 0.001], [0, y1, 0], { bake: false }); b.quad(kraft, [right, 0, z0], [-2 * x - 0.001, 0, 0], [0, y1, 0], { bake: false });
  // What was torn away is folded back over the pack, its pale side up, its own edge ragged and lifting.
  const flap = (under: number) => (u: number, v: number): Vec3 => { const k = u * (tear.length - 1), i = Math.min(tear.length - 2, Math.floor(k)), t = k - i, q = tear[i]!, e = tear[i + 1]!, far = 0.115 * Math.sin(Math.PI * (0.08 + 0.84 * u)) * (1 + 0.16 * Math.sin(k * 5.1)), l = v < 0.3 ? 0.006 * Math.sin(v / 0.3 * Math.PI) : -(v - 0.3) / 0.7 * far, y = v < 0.3 ? 0.0035 * (1 - Math.cos(v / 0.3 * Math.PI)) : 0.007 - 0.002 * Math.sin((v - 0.3) * 4) + 0.006 * Math.pow(Math.max(0, v - 0.6), 2) / 0.16; return [q[0] + (e[0] - q[0]) * t + 0.62 * l, y1 + 0.0006 + y + under * (v < 0.15 ? 1 : -1), q[1] + (e[1] - q[1]) * t + 0.78 * l]; };
  b.grid(inside, 14, 8, (u, v) => flap(0)(1 - u, v)); b.grid(kraft, 14, 8, (u, v) => flap(0.0005)(u, v));
  // The upper sheet laps over the lower one, taped down twice, and both ends are folded in like a parcel's.
  b.box(lap, [-x + 0.0005, y1, z0 + 0.0005], [right - e - 0.0005, y1 + 0.0016, z0 + 0.178], { ...LOOSE, skip: ['B'] }); for (const u of [-0.17, 0.06]) b.place([u, y1 + 0.0021, z0 + 0.178], jitter(p, 4), () => b.quad(p.paint({ finish: 'gloss', color: '#d8b888' }), [-0.045, 0, 0.022], [0.09, 0, 0], [0, 0, -0.044], { bake: false }));
  for (const [q, l, c] of [[z0 + 0.004, z0 + 0.13, z0 + 0.09], [z1 - 0.13, z1 - 0.004, z1 - 0.09]] as const) b.polygon(lap, [[-x - 0.0012, 0.001, q], [-x - 0.0012, 0.001, l], [-x - 0.0012, y1 - 0.002, c]], { bake: false });
  b.polygon(lap, [[right + 0.0008, 0.001, -0.075], [right + 0.0008, 0.001, z0 + 0.003], [right + 0.0008, y1 - 0.005, z0 + 0.045]], { bake: false });
  // A folding rule, two of its joints not quite straight.
  const yellow = p.paint({ finish: 'gloss', color: '#e0b02c' }), marks = ink(p, 'scale', 0.21 / 0.0165, '#e3b534', 'gloss', '#3a352a'), pivot = p.paint({ finish: 'steel' }); let at: Vec2 = [-0.4, 0.21];
  [1.5, -1, 2.2, -16].forEach((turn, i) => { const long = 0.21, y = i % 2 ? 0.0036 : 0, a = turn * Math.PI / 180; b.place([at[0], y, at[1]], turn, () => { b.box(yellow, [-0.008, 0, -0.00825], [long + 0.008, 0.0034, 0.00825], { ...eased(b, 0.0008), skip: ['B', 'T'] }); b.quad(marks, [-0.0072, 0.0034, 0.00745], [long + 0.0144, 0, 0], [0, 0, -0.0149], { bake: false }); if (i) b.cylinder(pivot, [0, 0, 0], [0, 0.0045, 0], 0.0036, { segments: 7, bevel: 0 }); }); at = [at[0] + Math.cos(a) * long, at[1] - Math.sin(a) * long]; });
}

function strip(p: Piece): void {
  const { b } = p, w = 0.985, d = 0.25;
  b.place([0, 0.001, 0], 0, () => leaf(b, ink(p, 'timeline', w / d, '#f3efe2'), w, d, { rise: (u) => 0.043 * Math.pow(Math.max(0, (Math.abs(u - 0.5) * 2 - 0.76) / 0.24), 2.4) + 0.0016 * (1 + Math.sin(u * 23)), columns: 30, rows: 2, back: p.paint(PAPER) })); pencil(p, [0.12, 0.155], 9, '#c2502f', { length: 0.17 });
}

function onStone(p: Piece): void {
  const { b } = p, n = b.segments(36, 18), f = p.random() * TAU, edge = Array.from({ length: n }, (_, i) => 1 + 0.014 * Math.sin(i / n * 2 * TAU + f) + 0.007 * Math.sin(i / n * 5 * TAU + 2 * f)), ring = (r: number, y: number): Vec3[] => edge.map((k, i) => { const a = -i / n * TAU; return [Math.cos(a) * r * k * 1.03, y, Math.sin(a) * r * k]; });
  loft(b, p.paint({ finish: 'rock', color: p.item.color ?? '#a39d92' }), [ring(0.272, 0), ring(0.281, 0.012), ring(0.279, 0.026), ring(0.266, 0.0345)], { end: [0, 0.036, 0], crease: 38 });
  photos(p, ['lavender-1', 'lavender-2', 'lavender-3'], 0.152, 0.2, 0.166, 0.037);
}

const PAPERS: readonly ((p: Piece) => void)[] = [report, paintings, gardenPlan, quiz, (p) => photos(p, [2, 3, 4, 5, 6].map((n) => `blocks-${n}`), 0.182, 0.25, 0.198, 0.0008), bundles, posterProof, pack, strip, onStone];

function paperRolls(p: Piece): void {
  const { b } = p, r = 0.0255, fine = b.quality > 0.7, twine = p.paint({ finish: 'linen', color: p.item.color ?? '#a98452' }), tags = ink(p, 'tag', 0.063 / 0.088, '#f6f4ee');
  for (const [i, [z, long, turn, tie, side]] of ([[-0.08, 0.385, 1.2, -0.06, -1], [-0.0275, 0.4, -0.8, 0.005, 1], [0.0255, 0.392, 0.4, -0.062, -1]] as const).entries()) b.place([jitter(p, 0.004), r + (fine ? 0.003 : 0.0006), z], turn, () => {
    const paper = p.paint(sheetOf(['#e6dfcd', '#ece7da', '#efebe0'][i]!)), inn = p.paint(sheetOf(['#d9d2bf', '#e0dbcc', '#e4e0d3'][i]!)), s = r + 0.0008;
    rolled(b, paper, inn, r, long, { last: i === 2 ? 180 : 150 + 40 * i });
    if (i === 2) {
      // To the right of the string its last stretch springs open, the lines inside it up.
      const far = 0.088, n = 9, along = (t: number): number => (t < 0.13 ? t * 3 : 0.39 + (t - 0.13) * 0.7012), at = (u: number, v: number, under: number): Vec3 => { const open = Math.min(1, Math.max(0, (v - 0.4) / 0.42)), k1 = open * open * (3 - 2 * open); let y = 0.0018 - r, q = 0, a = 0; for (let k = 0; k < Math.round(u * n); k++) { const bend = far / n * ((1 - k1) / (r - 0.0016) + k1 * (2 + 1.6 * k)); y += Math.sin(a + bend / 2) * far / n; q += Math.cos(a + bend / 2) * far / n; a += bend; } return [(v - 0.5) * long, y - under * Math.cos(a), q + under * Math.sin(a)]; };
      b.grid(ink(p, 'lined', long / far, '#f1eee4'), 8, n, (u, v) => at(1 - v, along(u), 0)); b.grid(paper, 8, n, (u, v) => at(v, along(u), 0.0008));
    }
    // Two turns of string, its bow, and the tag on a loop of its own.
    for (const x of fine ? [tie - 0.0022, tie + 0.0022] : [tie]) b.place([x, 0, 0], 0, () => b.lathe(twine, [0, -0.0016, 0], [[s, 0], [s + 0.0024, 0.0016], [s, 0.0032]], 14, 70), { roll: 90 });
    for (const k of [-1, 1]) { b.tube(twine, [[tie, s + 0.001, 0], [tie + k * 0.012, s + 0.0075, 0.0062], [tie + k * 0.0225, s + 0.007, 0.005], [tie + k * 0.0255, s + 0.0045, -0.001], [tie + k * 0.014, s + 0.002, -0.005], [tie, s + 0.0015, 0]], 0.0013, { segments: 5, caps: false }); if (fine) b.tube(twine, [[tie, s + 0.001, 0], [tie + k * 0.008, s + 0.002, 0.01], [tie + k * 0.017, s - 0.004, 0.0205]], 0.0013, { segments: 5, caps: false }); }
    b.place([tie + side * 0.064, r + 0.0022, 0.002], side * 90 + jitter(p, 5), () => { b.box(p.paint(PAPER), [-0.0315, 0, -0.044], [0.0315, 0.0009, 0.044], { ...LOOSE, skip: ['T'] }); b.quad(tags, [-0.0315, 0.0009, 0.044], [0.063, 0, 0], [0, 0, -0.088], { bake: false }); });
    if (fine) b.tube(twine, [[tie, s + 0.001, 0], [tie + side * 0.012, s + 0.003, -0.002], [tie + side * 0.028, r + 0.0036, 0]], 0.001, { segments: 5, caps: false });
  });
}

export const papers: PieceSet = {
  'floor-papers': { size: [1, 0.05, 0.6], solid: () => [], build: (p) => (PAPERS[variant(p) - 1] ?? report)(p) },
  'paper-rolls': { size: [0.42, 0.09, 0.22], mount: 'top', build: paperRolls },
};
