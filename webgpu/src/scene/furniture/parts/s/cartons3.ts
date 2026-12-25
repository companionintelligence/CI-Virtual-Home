import { cross, curve, subtract, unit, scale, type Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { folded } from '../b/shapes';
import { about, between, blend, LOOSE, slab, TAU, times } from '../c/common';
import { band, carton, crumple, fine, paper, sheet, string, T, tag, tied, type OnFlap } from './cartons2';
import { curled, leaf } from './common';

const PACKING = '#a88760';
/** A carton on the floor whose flaps are folded out and hang down. */
const floorBox = (p: Piece, h: number, onto?: (side: number, on: OnFlap) => void): void => { carton(p, { w: 0.376, h, d: 0.276, flaps: [[0.112, 157], [0.118, 160], [0.112, 163], [0.118, 158]], deep: 0.42 }, onto); };
/** Crumpled brown paper at [x, y, z, size], pressed against the walls where it meets them. */
const packing = (p: Piece, spots: readonly (readonly [number, number, number, number])[], around = 9): void => { const brush = paper(p, PACKING), wide = (at: number, half: number, r: number): number => Math.min(r * between(p, 0.9, 1.3), (half - Math.abs(at)) / 1.12); for (const [x, y, z, r] of spots) crumple(p, brush, [x, y, z], [wide(x, 0.183, r), r * between(p, 0.7, 0.95), wide(z, 0.133, r)], around); };

/** Notebooks in colored covers, one on another and tied up, standing on y = 0. */
function bundle(p: Piece, color: string, count: number, bow = true): void {
  const { b } = p, pages = paper(p, '#e8e1cf'), w = 0.176, d = 0.128, each = 0.0085;
  for (let i = 0; i < count; i++) b.place([about(p, 0.002), i * each, about(p, 0.002)], about(p, 1.2), () => {
    b.box(p.paint({ finish: 'paper', color: blend(color, i % 2 ? '#ffffff' : '#000000', p.random() * 0.1) }), [-w / 2, 0, -d / 2], [w / 2, each - 0.0006, d / 2], { ...LOOSE, skip: i + 1 < count ? ['B', 'N', 'T'] : ['B', 'N'] });
    b.quad(pages, [0.0025 - w / 2, 0.0016, d / 2 + 0.0006], [w - 0.004, 0, 0], [0, each - 0.0036, 0], { bake: false }); b.quad(pages, [w / 2 + 0.0006, 0.0016, d / 2 - 0.0016], [0, 0, 0.004 - d], [0, each - 0.0036, 0], { bake: false });
  });
  if (bow) tied(p, w + 0.004, count * each, d + 0.004);
}
function roll(p: Piece, foot: Vec3, head: Vec3, r: number, color: string, dots?: string): void {
  const { b } = p, skin = dots ? p.print('cartons:dots', [color, dots], 0.42, 'paper') : paper(p, color), inside = paper(p, '#e9e3d5'), n = 10;
  b.along(foot, head, (l) => {
    b.grid(skin, n, 0.4, (u, v) => [Math.cos(u * TAU) * r, v * l, -Math.sin(u * TAU) * r], { closed: true });
    b.lathe(inside, [0, l, 0], [[r, 0], [r * 0.45, 0.0005], [r * 0.42, -0.03]], n, 30);
  });
}
function stationery(p: Piece): void {
  const { b } = p;
  floorBox(p, 0.165, (side, on) => {
    if (side !== 0) return;
    sheet(b, p.print('cartons:slip', ['#f3efdf'], 0.9, 'paper'), [0.52, 0.86], [0.1, 0.05, 0.016], (u, s) => on(u, s, -T - 0.001));
    for (const u of [0.5, 0.82]) sheet(b, paper(p, '#d9c48f'), [u, u + 0.06], [0.03, 0.01], (q, s) => on(q, s, -T - 0.0018));
  });
  for (const [z, y, color, count, turn] of [[0.066, T, '#3f618f', 11, 2], [-0.068, 0.03, '#3f618f', 3, -2], [-0.068, 0.0565, '#c9705c', 12, 3]] as const) b.place([-0.088, y, z], turn, () => bundle(p, color, count, count > 3));
  for (const [x, z, lean, color, dots] of [[0.03, -0.1, 0.012, '#8fa98b', undefined], [0.08, -0.104, 0.03, '#d9a441', '#f4ead6'], [0.128, -0.096, 0.045, '#b9c9d6', undefined], [0.058, -0.066, 0.02, '#c98a94', '#f6ece4']] as const) roll(p, [x, 0.01, z], [x + lean, 0.352 + about(p, 0.004), z - 0.02 - lean * 0.2], 0.0215, color, dots);
  for (const [x, z, tall] of [[0.058, 0.06, 0.135], [0.14, 0.054, 0.112]] as const) b.place([x, T, z], about(p, 6), () => {
    slab(b, paper(p, '#ece6d8'), [0, 0], 0.074, 0.105, 0.001, 0, tall, { corners: 1, ease: 0.001 }); b.place([0, tall + 0.0004, 0], 0, () => leaf(b, p.print('cartons:guide', ['#ede8da'], 0.7, 'paper'), 0.072, 0.103));
    b.grid(paper(p, '#b9926a'), 4 / b.quality, 0.4, (u, v) => { const a = (0.125 + Math.round(u * 4) / 4) * TAU, k = 1.4142; return [Math.cos(a) * 0.0378 * k, tall - 0.046 + v * 0.026, -Math.sin(a) * 0.0533 * k]; }, { closed: true });
  });
  packing(p, [[0.1, 0.09, 0.118, 0.026], [0.012, 0.09, 0.0, 0.028], [0.165, 0.1, -0.05, 0.026]]);
}

/** A folded diaper: two soft layers, frilled along both legs, a pale band across its front. */
function diaper(p: Piece, at: Vec3, turn: number): void {
  const { b } = p, white = p.paint({ finish: 'cotton', color: '#e9e8e3' }), w = 0.118, d = 0.19, h = 0.04;
  b.place(at, turn, () => {
    folded(b, white, [0, 0, 0], [w, h, d], 2);
    for (const k of [-1, 1]) for (const y of [0.012, 0.03]) b.grid(white, 14, 1, (u, v) => { const s = k > 0 ? u : 1 - u; return [k * (w / 2 - 0.008 + v * 0.017), y + Math.sin(u * 44 + y * 90) * 0.0035 * v + (0.5 - v) * 0.004, (0.5 - s) * d * 0.82]; });
    sheet(b, p.paint({ finish: 'cotton', color: '#a9c7d6' }), [-0.5, 0, 0.5], [0.058, 0.03], (x, z) => [x * w * 0.7, h * 1.02 + 0.0012, z]);
    for (const x of [-0.046, 0.032]) b.quad(p.paint({ finish: 'cotton', color: '#d9e4e6' }), [x, h * 1.02 + 0.0022, 0.054], [0.018, 0, 0], [0, 0, -0.02], { bake: false });
  });
}
function emptied(p: Piece): void {
  floorBox(p, 0.13);
  diaper(p, [-0.05, T, -0.022], 9); diaper(p, [0.082, T, -0.026], -6);
  packing(p, [[-0.152, 0.045, -0.095, 0.04], [0.16, 0.045, 0.1, 0.034], [0.162, 0.05, -0.105, 0.03], [-0.155, 0.04, 0.1, 0.034]], 10);
}

function botanical(p: Piece): void {
  const { b } = p, h = 0.2, board = paper(p, '#9a9c9c');
  floorBox(p, h, (side, on) => { if (side === 0) sheet(b, p.print('cartons:packed', ['#f4f1e6'], 0.78, 'paper'), [0.07, 0.255, 0.44], times(13, (_, t) => 0.106 - t * 0.114), (u, s) => on(u, s, -T - 0.0012 - (s > 0.1 ? 0.004 : 0))); });
  b.place([0.012, T + 0.0112, 0.032], 0, () => {
    for (let i = 0; i < 5; i++) {
      const z = -i * 0.017, high = [0.27, 0.312, 0.292, 0.318, 0.3][i]!, x = about(p, 0.008);
      if (i > 0) b.box(board, [x - 0.127, 0, z - 0.0035], [x + 0.127, high, z], { ...LOOSE, skip: ['B', 'N'] });
      if (i === 4) continue;
      const wide = 0.236, tall = [0.325, 0.3, 0.325, 0.31][i]!, front = z - 0.006;
      sheet(b, p.print(i === 0 ? 'cartons:iris' : 'cartons:herb', ['#efe9d6', ['#5468ab', '#c98468', '#b56a84', '#d0a04c'][i]!], wide / tall, 'paper'), [0, 0.5, 1], [0, 0.5, 1], (u, v) => [(u - 0.5) * wide, 0.002 + v * tall, front + 0.004 * Math.sin(u * Math.PI)]);
      sheet(b, board, [1, 0], [0, 1], (u, v) => [(u - 0.5) * wide, 0.002 + v * tall, front - 0.0008]);
    }
  }, { pitch: -9 });
  packing(p, [[-0.145, 0.05, 0.085, 0.05], [0.152, 0.055, 0.08, 0.048], [0.05, 0.03, 0.105, 0.036], [-0.05, 0.035, 0.108, 0.034], [-0.15, 0.06, -0.09, 0.045], [0.15, 0.05, -0.095, 0.045]], 10);
}

/** An aloe in a clay pot that stands on y = 0. */
function aloe(p: Piece, at: Vec3): void {
  const { b } = p, clay = p.paint({ finish: 'terracotta', color: blend('#b9714e', '#8f5b43', p.random() * 0.5) }), leaves = times(3, () => p.paint({ finish: 'leaf', color: blend('#7f9d78', '#5f8468', p.random()) })), near = fine(p), n = near ? 9 : 7;
  b.place(at, between(p, 0, 360), () => {
    b.lathe(clay, [0, 0, 0], [[0.027, 0], [0.0385, 0.052], [0.0395, 0.066], [0.034, 0.064]], 9); b.lathe(p.paint({ finish: 'soil' }), [0, 0.06, 0], [[0.0345, 0], [0, 0.003]], 8);
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1), a = i * 2.4, long = between(p, 0.078, 0.102) * (1 - 0.18 * k), out = 0.25 + 0.95 * k, w = 0.0105, dir = (t: number, side: number, up: number): Vec3 => { const r = 0.006 + long * t * Math.sin(out * (0.7 + 0.3 * t)), y = 0.06 + long * t * Math.cos(out * (0.7 + 0.3 * t)) + up; return [Math.cos(a) * r - Math.sin(a) * side, y, -Math.sin(a) * r - Math.cos(a) * side]; };
      const ring = (t: number, s: number): Vec3[] => [dir(t, -w * s, 0.003 * s), dir(t, 0, -0.006 * s), dir(t, w * s, 0.003 * s)], low = ring(0, 0.9), mid = near ? ring(0.45, 0.85) : [], tip = near ? 6 : 3;
      b.mesh(leaves[i % 3]!, [...low, ...mid, dir(1, 0, 0)], [...(near ? [[0, 1, 4], [0, 4, 3], [1, 2, 5], [1, 5, 4], [2, 0, 3], [2, 3, 5]] as const : []), [tip - 3, tip - 2, tip], [tip - 2, tip - 1, tip], [tip - 1, tip - 3, tip]], 75);
    }
  });
}
function aloes(p: Piece): void {
  floorBox(p, 0.16);
  for (let i = 0; i < 6; i++) aloe(p, [(i % 3 - 1) * 0.116 + about(p, 0.006), T + 0.018, (i < 3 ? -0.066 : 0.056) + about(p, 0.005)]);
  packing(p, [[-0.06, 0.07, -0.006, 0.036], [0.058, 0.074, 0, 0.038], [-0.153, 0.068, -0.006, 0.034], [0.156, 0.07, -0.01, 0.034], [-0.06, 0.066, 0.106, 0.03], [0.06, 0.066, 0.106, 0.03], [0.058, 0.07, -0.112, 0.026]], 7);
}

/** A video cassette lying flat on y = 0, its long edge with the label toward +z. */
function cassette(p: Piece, seen: boolean): void {
  const { b } = p, black = p.paint({ finish: 'plastic', color: '#232427' }), white = p.print('cartons:lines', ['#eeebe0'], 8, 'paper'), w = 0.188, d = 0.104, h = 0.0245;
  b.box(black, [-w / 2, 0, -d / 2], [w / 2, h, d / 2], { ...LOOSE, skip: ['B', ...(seen ? [] : ['N' as const])], bevel: seen ? 0.0016 : 0 });
  b.quad(white, [-0.074, 0.004, d / 2 + 0.0006], [0.148, 0, 0], [0, 0.0165, 0], { bake: false });
  if (!seen) return;
  const y = h + 0.0006, glass = p.paint({ finish: 'gloss', color: '#0f1012' }), hub = p.paint({ finish: 'plastic', color: '#d9d6cc' });
  b.quad(p.print('cartons:lines', ['#eeebe0'], 1.6, 'paper'), [-0.034, y, 0.03], [0.068, 0, 0], [0, 0, -0.042], { bake: false });
  for (const x of [-0.081, 0.043]) { b.quad(glass, [x, y, 0.03], [0.038, 0, 0], [0, 0, -0.042], { bake: false }); b.lathe(hub, [x + 0.019, y + 0.0004, 0.009], [[0.011, 0], [0.0045, 0.0003]], 8); }
}
/** Where the pulled out tape runs, in millimetres: across the front flap, from its crease outward (below 0 down inside the box), and how far off the board. */
const TAPE: readonly Vec3[] = [
  [-104, -66, 24], [-103, -38, 12], [-100, -6, 3], [-95, 18, 2], [-88, 48, 2], [-72, 76, 2], [-50, 82, 3], [-36, 56, 2], [-42, 20, 2], [-50, -4, 3], [-36, -34, 20], [-6, -46, 52], [18, -34, 40], [14, -6, 6], [4, 18, 3], [0, 50, 3], [14, 84, 3],
  [42, 88, 3], [58, 58, 3], [50, 20, 3], [36, -4, 5], [-4, -30, 30], [-46, -44, 70], [-92, -40, 100], [-108, -46, 64], [-76, -34, 30], [-28, -4, 5], [-18, 24, 4], [-22, 52, 4],
];
function cassettes(p: Piece): void {
  const { b } = p;
  floorBox(p, 0.15, (side, on) => {
    if (side !== 0) return;
    // The tape leaves its cassette and falls in loops over the front edge.
    const way = curve(TAPE, b.segments(4, 2)), n = way.length, at = ([x, s, off]: Vec3, more = 0): Vec3 => on(0.5 + x / 362, s / 1000, -T - (off + more) / 1000), path = way.map((q) => at(q));
    band(p, p.paint({ finish: 'gloss', color: '#3d261b' }, 'thin'), path, (i) => scale(unit(cross(subtract(path[Math.min(n - 1, i + 1)]!, path[Math.max(0, i - 1)]!), subtract(at(way[i]!, 1), path[i]!))), 0.0056));
  });
  for (const [x, z, turn, count] of [[-0.083, -0.076, 1, 4], [0.082, -0.03, 91, 4], [-0.078, 0.06, -2, 3]] as const) for (let i = 0; i < count; i++) b.place([x + about(p, 0.003), T + 0.008 + i * 0.0252, z + about(p, 0.003)], turn + about(p, 2), () => cassette(p, i + 1 === count));
  packing(p, [[0.155, 0.075, 0.105, 0.034], [0.158, 0.08, -0.1, 0.03], [0.055, 0.07, 0.105, 0.03]]);
}

function hardCase(p: Piece): void {
  const { b } = p, shell = p.paint(p.own('plastic', '#4f6f7f')), foam = p.paint({ finish: 'rubber', color: '#6d6f72' }), dark = p.paint({ finish: 'plastic', color: '#26282b' }), w = 0.42, d = 0.246, h = 0.08, back = -0.09, z = back + d / 2, front = back + d;
  slab(b, shell, [0, z], w, d, 0.022, 0, h - 0.018, { ease: 0.006, bottom: true }); slab(b, shell, [0, z], w + 0.008, d + 0.008, 0.026, h - 0.02, h, { ease: 0.003 });
  slab(b, foam, [0, z], w - 0.024, d - 0.024, 0.014, h - 0.01, h + 0.0012, { ease: 0.001 });
  b.place([-0.02, h + 0.0012, z - 0.004], 0, () => {
    b.quad(p.paint({ finish: 'rubber', color: '#3b3d40' }), [-0.146, 0.0004, 0.1], [0.292, 0, 0], [0, 0, -0.2], { bake: false });
    b.place([0.004, 0, 0], 2.5, () => { slab(b, dark, [0, 0], 0.262, 0.178, 0.012, 0, 0.0085, { ease: 0.0025 }); slab(b, p.paint({ finish: 'gloss', color: '#1a1e24' }), [0, 0], 0.246, 0.162, 0.006, 0.008, 0.0092, { ease: 0.0004 }); });
  });
  for (const x of [-0.13, 0.13]) b.box(dark, [x - 0.018, h - 0.045, z + d / 2 + 0.001], [x + 0.018, h + 0.004, z + d / 2 + 0.012], { ...LOOSE, bevel: 0.003 });
  b.tube(dark, [[-0.052, h - 0.03, z + d / 2], [-0.05, h - 0.032, front + 0.025], [0.05, h - 0.032, front + 0.025], [0.052, h - 0.03, z + d / 2]], 0.0065, { segments: 6 });
  b.place([0, h + 0.004, back - 0.006], 0, () => {
    b.place([0, 0, 0], 0, () => { slab(b, shell, [0, d / 2], w + 0.008, d + 0.008, 0.026, 0, 0.018, { ease: 0.003, bottom: true }); slab(b, shell, [0, d / 2], w, d, 0.022, 0.016, 0.042, { ease: 0.006 }); slab(b, foam, [0, d / 2], w - 0.024, d - 0.024, 0.014, -0.0012, 0.004, { ease: 0.001, bottom: true }); }, { pitch: -101 });
  });
  string(p, [[-0.024, h - 0.033, front + 0.018], [-0.022, h - 0.0245, front + 0.026], [-0.02, h - 0.036, front + 0.033], [-0.02, h - 0.04, front + 0.031]]); b.place([-0.02, h - 0.037, front + 0.0305], 90, () => tag(p, 0.042, 0.028, '#efece3'), { roll: 86 });
  string(p, [[0.096, h + 0.003, z + 0.055], [0.108, h + 0.014, z + 0.07], [0.09, h + 0.0125, z + 0.062], [0.076, h + 0.0118, z + 0.05]]); b.place([0.076, h + 0.0112, z + 0.05], 24, () => tag(p, 0.058, 0.032, '#efece3'));
}

/** An arched drawer pull of plain brass lying on its feet or on its side. */
function pull(p: Piece, at: Vec3, turn: number, roll: number): void {
  const { b } = p, brass = p.paint({ finish: 'brass' }), x = 0.041, arch: readonly Vec3[] = [[-x, 0.003, 0], [-x * 0.94, 0.021, 0], [-x * 0.62, 0.0275, 0], [x * 0.62, 0.0275, 0], [x * 0.94, 0.021, 0], [x, 0.003, 0]];
  b.place(at, turn, () => {
    if (fine(p)) b.tube(brass, arch, 0.0047, { segments: 5, caps: false }); else b.sweep(brass, [[-0.005, -0.004], [0.005, -0.004], [0, 0.005]], [arch[0]!, arch[2]!, arch[3]!, arch[5]!], { smooth: true, caps: false, up: [0, 0, 1] });
    for (const k of [-x, x]) b.lathe(brass, [k, 0, 0], [[0.0098, 0], [0.004, 0.0046]], 8);
  }, { pitch: roll });
}
function bin(p: Piece): void {
  const { b } = p, blue = p.paint({ finish: 'plastic', color: '#3d6fa3' }), w = 0.25, d = 0.33, h = 0.15, x = w / 2, t = 0.0035;
  b.place([-0.105, 0, 0], 3, () => {
    // Seen from the side: high behind, a lip that dips in front.
    const side = [[d / 2, 0], [d / 2, 0.06], [d / 2 - 0.075, 0.075], [d / 2 - 0.12, h], [-d / 2, h], [-d / 2, 0]] as const;
    for (const k of [-1, 1]) { const face = (o: number): Vec3[] => side.map(([z, y]): Vec3 => [k * o, y, z]); b.polygon(blue, k > 0 ? face(x).reverse() : face(x), { bake: false }); b.polygon(blue, k > 0 ? face(x - t) : face(x - t).reverse(), { bake: false }); b.sweep(blue, [[-0.0048, 0], [0.0048, 0], [0.0048, 0.006], [-0.0048, 0.006]], side.slice(1, 5).map(([z, y]): Vec3 => [k * (x - t / 2), y - 0.004, z]), {}); }
    b.box(blue, [-x, 0, d / 2 - t], [x, 0.06, d / 2], { ...LOOSE, bevel: 0.0012 }); b.box(blue, [-x, 0, -d / 2], [x, h, t - d / 2], { ...LOOSE, bevel: 0.0012 }); b.box(blue, [t - x, 0.002, t - d / 2], [x - t, 0.006, d / 2 - t], { ...LOOSE, skip: ['B', 'N', 'S', 'E', 'W'] });
    b.box(blue, [-x - 0.004, 0.052, d / 2 - 0.006], [x + 0.004, 0.062, d / 2 + 0.006], { ...LOOSE, bevel: 0.0025 }); b.quad(paper(p, '#e9e6dc'), [-0.05, 0.014, d / 2 + 0.0008], [0.1, 0, 0], [0, 0.03, 0], { bake: false });
    for (const [px, pz, turn, y, roll] of [[-0.06, 0.09, 12, 0.006, 0], [0.055, 0.1, -20, 0.006, 0], [-0.05, 0.03, 70, 0.011, 85], [0.05, 0.035, 8, 0.006, 0], [-0.01, -0.04, -35, 0.006, 0], [0.065, -0.06, 60, 0.011, 80], [-0.07, -0.08, 5, 0.006, 0], [0.005, 0.062, 40, 0.032, 20]] as const) pull(p, [px, y, pz], turn, roll);
  });
  b.place([0.147, 0, 0.048], -7, () => {
    carton(p, { w: 0.142, h: 0.062, d: 0.2, deep: 0.62, swell: 0.001 });
    for (let i = 0; i < 6; i++) pull(p, [about(p, 0.003), T + 0.001 + (i > 3 ? 0.03 : 0), i > 3 ? (i - 4.5) * 0.07 : (i - 1.5) * 0.045], about(p, 5), 0);
  });
}

function jacket(p: Piece): void {
  const { b } = p, h = 0.062, y = 0.012;
  b.place([0, 0, 0], 2, () => {
    carton(p, { w: 0.462, h, d: 0.356, deep: 0.72, swell: 0.0015 });
    const marbled = (turn: number, at: number, colors: readonly string[], end: -1 | 1): void => b.place([about(p, 0.004), at, about(p, 0.004)], turn, () => leaf(b, p.print('cartons:marbled', colors, 1.45, 'paper'), 0.42, 0.29, { rise: curled(0.018, end, -1, 0.72), columns: 6, rows: 5, back: paper(p, '#e9e2d0') }));
    marbled(3, y, ['#e6d9bf', '#9c4f45', '#3f5f73', '#cfa056'], 1); marbled(-4, y + 0.003, ['#dfe2d4', '#3f6f68', '#7c3f4b', '#d0a65f'], -1);
    b.place([0.004, y + 0.008, 0.006], 1.5, () => {
      const folds = (u: number): number => 0.011 * Math.pow(Math.max(0, 1 - Math.min(u, 1 - u) / 0.17), 1.2) + 0.0035 * Math.max(0, 1 - Math.abs(u - 0.5) / 0.06), at = (under: number) => (u: number, v: number): Vec3 => [(u - 0.5) * 0.4, folds(u) - under, (0.5 - v) * 0.215], us = times(13, (i) => i / 12);
      sheet(b, p.print('cartons:jacket', ['#cdd3b2', '#3c6343', '#7f9b66'], 1.86, 'gloss'), us, [0, 1], at(0)); sheet(b, paper(p, '#f0eee6'), [...us].reverse(), [0, 1], at(0.0006));
    });
    b.place([-0.085, y + 0.0135, 0.02], -12, () => leaf(b, p.print('cartons:lines', ['#f4f2ec'], 0.8, 'paper'), 0.084, 0.105, { rise: curled(0.006, 1, 1, 0.6), columns: 3, rows: 3, back: paper(p, '#e6e3da') }));
  });
}

const OPENED: readonly ((p: Piece) => void)[] = [stationery, emptied, botanical, aloes, cassettes, hardCase, bin, jacket];
export const openCarton = (p: Piece): void => { (OPENED[Number(p.item.n ?? 1) - 1] ?? stationery)(p); };
