import type { Brush, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { about, between, blend, LOOSE, slab, TAU, times } from '../c/common';
import { cord, fine, paper, sheet, tag } from './cartons2';
import { leaf } from './common';

const ORIGIN: Vec3 = [0, 0, 0], BAG = '#b28d62', COIN = 0.0024;

/** Around a bag, counter-clockwise from above and from the right: narrow sides folded inward, broad ones not quite flat. */
const AROUND: readonly Vec2[] = [[1, 0.93], [0.9, 0], [1, -0.93], [0.94, -1], [0.3, -0.985], [-0.35, -1.01], [-0.94, -1], [-1, -0.93], [-0.9, 0], [-1, 0.93], [-0.94, 1], [-0.32, 1.005], [0.28, 0.995], [0.94, 1]];
type Level = readonly [x: number, z: number, y: number];
/** Paper through levels, handled so often that it is creased all over: `worn` is how far its points have moved, and `still` tells which have not. */
function creasedSkin(p: Piece, brush: Brush, levels: readonly Level[], worn: number, still?: (i: number, j: number) => boolean): void {
  const n = AROUND.length, points = levels.flatMap(([x, z, y], j) => AROUND.map(([u, v], i): Vec3 => { const k = j === 0 || still?.(i, j) ? 0 : worn; return [x * u + about(p, k), y + (j && j + 1 < levels.length ? about(p, k * 2) : 0), z * v + about(p, k)]; }));
  p.b.mesh(brush, points, times((levels.length - 1) * n * 2, (t): readonly [number, number, number] => { const q = t >> 1, j = Math.floor(q / n), a = q, c = j * n + (q + 1) % n, across = (q * 7 + j) % 3 > 0; return across ? (t % 2 ? [a, c + n, a + n] : [a, c, c + n]) : t % 2 ? [c, c + n, a + n] : [a, c, a + n]; }), 7);
}
/** A smooth band of paper through levels: a rolled cuff, or the inside of a bag. */
const skin = (p: Piece, brush: Brush, levels: readonly Level[], light?: readonly number[]): void => { const moved = levels.map(() => AROUND.map(() => about(p, 0.0014))); sheet(p.b, brush, times(14, (i) => i), levels.map((_, j) => j), (i, j) => { const [x, z, y] = levels[j]!, [u, v] = AROUND[i]!, k = moved[j]![i]!; return [x * u + k, y + k, z * v + k]; }, { closed: true, ...(light && { shade: (_: number, j: number) => light[j]! }) }); };
/** What has been spilled around the foot of a bag of `w` by `d`: grains and crumbs up to `reach` away, thicker the nearer they are to it and in front of it. */
function specks(p: Piece, count: number, w: number, d: number, reach: number): void {
  const points: Vec3[] = [];
  for (let i = 0; i < count; i++) {
    const front = i % 4 ? 1 : -1, a = (front > 0 ? -0.35 : 0.2) + p.random() * (Math.PI + (front > 0 ? 0.7 : -0.4)), far = Math.min(w / Math.abs(Math.cos(a)), d / Math.abs(Math.sin(a))) + 0.002 + reach * Math.pow(p.random(), 2), x = Math.cos(a) * far, z = front * Math.sin(a) * far, r = 0.0014 + 0.005 * Math.pow(p.random(), 3), turn = p.random() * TAU;
    for (let j = 0; j < 4; j++) { const q = turn + j / 4 * TAU, k = r * between(p, 0.6, 1.2); points.push([x + Math.cos(q) * k, 0.0007, z - Math.sin(q) * k]); }
  }
  p.b.mesh(paper(p, '#efebe1'), points, times(count * 2, (i) => { const j = (i >> 1) * 4; return i % 2 ? [j, j + 2, j + 3] : [j, j + 1, j + 2]; }));
}

function flour(p: Piece): void {
  const { b } = p, x = 0.076, z = 0.05, y = 0.158, steel = p.paint({ finish: 'brushedSteel', color: '#b9bbba' }), white = paper(p, '#f1eee6');
  creasedSkin(p, paper(p, BAG), (fine(p) ? [0, 0.03, 0.064, 0.098, y - 0.016] : [0, 0.07, y - 0.016]).map((h): Level => [x * (0.97 + 0.05 * Math.sin(h * 20)), z * (0.97 + 0.08 * Math.sin(h * 20)), h]), 0.0024);
  skin(p, paper(p, blend(BAG, '#e6cfa8', 0.18)), [[x, z, y - 0.026], [x + 0.01, z + 0.009, y - 0.018], [x + 0.0115, z + 0.0105, y - 0.004], [x + 0.005, z + 0.004, y + 0.006], [x - 0.004, z - 0.004, y], [x - 0.004, z - 0.004, y - 0.022]]);
  b.grid(white, 7, 5, (u, v) => { const s = u * 2 - 1, t = 1 - v * 2; return [s * (x - 0.002), y - 0.02 + 0.019 * (1 - s * s) * (1 - t * t) + 0.0035 * Math.sin(u * 17 + v * 11), t * (z - 0.002)]; });
  // The scoop stands on its lip, its hollow toward the viewer.
  b.place([0.016, y - 0.024, 0.006], 18, () => {
    const trough = (r: number, flip: number) => (u: number, v: number): Vec3 => { const a = (u - 0.5) * flip * 3.7; return [Math.sin(a) * r, 0.052 * v + (1 - v) * 0.018 * Math.pow(Math.abs(a / 1.85), 2), 0.004 - Math.cos(a) * r]; };
    b.grid(steel, 9, 1, trough(0.0215, -1), { shade: (_, v) => 0.9 - 0.25 * v }); b.grid(steel, 9, 1, trough(0.0226, 1));
    b.polygon(steel, times(9, (i): Vec3 => { const q = trough(0.0226, 1)(i / 8, 1); return [q[0], q[1], q[2]]; }), { bake: false }); b.polygon(steel, times(9, (i): Vec3 => trough(0.0215, -1)(i / 8, 0.98)), { bake: false });
    b.cylinder(steel, [0, 0.052, -0.004], [0, 0.112, -0.004], 0.0058, { segments: 8, bevel: 0.002 });
    b.polygon(white, times(7, (i): Vec3 => { const a = (i / 6 - 0.5) * 3; return [Math.sin(a) * 0.0208, 0.026 + 0.004 * (i % 2), 0.004 - Math.cos(a) * 0.0208]; }).reverse(), { bake: false });
  }, { roll: -20, pitch: -6 });
  specks(p, fine(p) ? 120 : 40, x, z, 0.022);
}
function loaf(p: Piece): void {
  const { b } = p, x = 0.08, z = 0.065, y = 0.156, r = 0.071;
  creasedSkin(p, paper(p, BAG), fine(p) ? [[x * 0.93, z * 0.92, 0], [x * 0.97, z * 0.98, 0.036], [x, z * 1.03, 0.076], [x * 1.02, z * 1.05, 0.116], [x * 1.07, z * 1.06, y]] : [[x * 0.93, z * 0.92, 0], [x, z * 1.03, 0.076], [x * 1.07, z * 1.06, y]], 0.0032);
  skin(p, paper(p, blend(BAG, '#d9bd90', 0.35)), [[x * 1.065, z * 1.055, y], [x * 1.01, z * 1.03, y - 0.02], [x * 0.95, z * 0.97, 0.085]], [0.95, 0.7, 0.35]); sheet(b, paper(p, BAG), [-x, x], [z, -z], (u, v) => [u * 0.95, 0.086, v * 0.97], { shade: () => 0.25 });
  // Its crust is a picture that lies over it from above.
  b.place([0.002, 0.14, 0.002], 20, () => b.grid(p.print('cartons:crust', ['#a5672f'], 1, 'paper'), 10, 10, (u, v) => { const s = u * 2 - 1, t = 1 - v * 2, X = s * Math.sqrt(1 - t * t / 2), Z = t * Math.sqrt(1 - s * s / 2), far = Math.min(1, X * X + Z * Z); return [X * r, 0.092 * Math.sqrt(1 - far * 0.98) + 0.004 * Math.sin(X * 6 + 1) * Math.cos(Z * 5) * (1 - far), Z * r * 0.87]; }), { pitch: 14 });
  specks(p, 14, x * 0.93, z * 0.92, 0.013);
}
function coffee(p: Piece): void {
  const { b } = p, x = 0.062, z = 0.033, y = 0.186, kraft = paper(p, BAG), bean = p.paint({ finish: 'gloss', color: '#4a2f20' }), dark = p.paint({ finish: 'paper', color: '#27170f' });
  b.place([-0.016, 0, -0.028], 5, () => {
    creasedSkin(p, kraft, [[x, z, 0], [x * 1.02, z * 1.1, 0.034], [x * 1.01, z * 1.06, 0.11], [x, z * 0.62, 0.158], [x, 0.006, y]], 0.0022, (i, j) => i > 9 && j < 4);
    // The top is folded over toward the front and held by a strip of tin.
    b.place([0, y, 0], 0, () => { b.box(kraft, [-x - 0.0005, -0.034, 0.005], [x + 0.0005, 0.006, 0.0085], { ...LOOSE, bevel: 0.0015 }); b.box(kraft, [-x, -0.008, -0.0065], [x, 0.0055, 0.007], { ...LOOSE, bevel: 0.003 }); b.box(paper(p, blend(BAG, '#6d5236', 0.35)), [-x - 0.004, -0.031, 0.0085], [x + 0.004, -0.02, 0.0108], { ...LOOSE, bevel: 0.0008 }); }, { pitch: 7 });
    sheet(b, p.print('cartons:cup', ['#efe6cf'], 0.84, 'paper'), [-0.5, 0.5], [0, 1], (u, v) => [u * 0.066, 0.031 + v * 0.0785, z * (1.1 - 0.04 * v) + 0.0011]);
  });
  for (const [px, pz, turn] of [[-0.036, 0.046, 20], [0.004, 0.058, 75], [0.034, 0.042, -30]] as const) b.place([px, 0, pz], turn, () => { b.ellipsoid(bean, [0, 0.0042, 0], [0.0076, 0.0044, 0.0056], { segments: 10 }); b.box(dark, [-0.0062, 0.0075, -0.0008], [0.0062, 0.0088, 0.0008], { ...LOOSE, skip: ['B'] }); });
}
const BAGS: readonly ((p: Piece) => void)[] = [flour, loaf, coffee];
export const paperBag = (p: Piece): void => { (BAGS[Number(p.item.n ?? 1) - 1] ?? flour)(p); };

/** A stack of blank coins, each lying a little off the one below. */
function coins(p: Piece, [x, y, z]: Vec3, count: number, copper: boolean, around = 11): void {
  const r = copper ? 0.0118 : 0.0128, [finish, main, dark, light] = copper ? ['copper', '#c98a5e', '#6f3f28', '#ebbd98'] as const : ['aluminium', '#a3a29b', '#5b5a56', '#dbdad4'] as const;
  for (let i = 0; i < count; i++) p.b.lathe(p.paint({ finish, color: blend(main, i % 2 ? dark : light, between(p, 0.2, 0.6)) }), [x + about(p, 0.0012), y + i * COIN, z + about(p, 0.0012)], i + 1 < count ? [[r, 0], [r, COIN]] : [[r, 0], [r, COIN], [0, COIN - 0.0003]], around, 20);
}
/** A plain banknote folded once, its halves springing apart. */
function note(p: Piece, color: string, w = 0.066, d = 0.062, open = 0.009): void {
  const front = p.print('cartons:bill', [color], 1.06, 'paper');
  leaf(p.b, front, w, d); leaf(p.b, front, w, d, { rise: (u) => 0.0016 + open * Math.pow(u, 1.8), columns: 4, back: paper(p, blend(color, '#ffffff', 0.2)) });
}

function stacks(p: Piece): void { for (let i = 0; i < 6; i++) coins(p, [-0.105 + i * 0.042, 0, about(p, 0.003)], i + 2, i % 2 === 0); }

/** The round head of a key standing on edge along z, a hole in its middle. */
function bow(p: Piece, metal: Brush, r: number): void {
  const n = 10, ring = (k: number, x: number): Vec3[] => times(n, (i): Vec3 => [x, Math.sin(i / n * TAU) * k, Math.cos(i / n * TAU) * k]);
  for (const s of [-1, 1]) p.b.polygon(metal, s > 0 ? ring(r, 0.0011).reverse() : ring(r, -0.0011), { bake: false, holes: [s > 0 ? ring(r * 0.4, 0.0011) : ring(r * 0.4, -0.0011).reverse()] });
  sheet(p.b, metal, times(n, (i) => i), [0.0011, -0.0011], (i, x) => [x, Math.sin(i / n * TAU) * r, Math.cos(i / n * TAU) * r], { closed: true });
}
function cashBox(p: Piece): void {
  const { b } = p, green = p.paint({ finish: 'gloss', color: '#2f4a3b' }), dim = p.paint({ finish: 'gloss', color: '#22352a' }), steel = p.paint({ finish: 'brushedSteel' }), w = 0.25, d = 0.132, h = 0.06, z = 0.007, near = fine(p), front = z + d / 2, one = { corners: 1, ease: 0.0015 };
  slab(b, green, [0, z], w, d, 0.008, 0, h, one);
  b.place([0, h + 0.0008, z], 0, () => {
    b.quad(dim, [-w / 2 + 0.006, 0, d / 2 - 0.006], [w - 0.012, 0, 0], [0, 0, 0.012 - d], { bake: false });
    for (const [i, x] of [-0.098, -0.052, -0.006].entries()) for (const [j, q] of [-0.031, 0.021].entries()) { b.lathe(green, [x, 0, q], [[0.0215, 0], [0.0192, 0.0036], [0.0176, 0.0004]], 8, 70); if ((i + j) % 3 < 2) coins(p, [x + about(p, 0.002), 0.0006, q + about(p, 0.002)], near ? 2 + (i * 2 + j) % 2 : 1, (i + j) % 2 === 0, near ? 9 : 12); }
    b.place([0.068, 0.001, -0.03], 4, () => note(p, '#bccdb8', 0.08, 0.05, 0.011)); b.place([0.072, 0.0055, -0.024], -7, () => note(p, '#d3c3ae', 0.076, 0.048, 0.008));
    for (const [i, color] of ['#b8483f', '#4c8559', '#3f6796'].entries()) b.place([0.054 + i * 0.013, 0.002 + i * 0.0022, 0.03 - i * 0.004], 6 + i * 9, () => { b.box(p.paint({ finish: 'gloss', color }), [-0.028, 0, -0.018], [0.028, 0.0021, 0.018], { ...LOOSE, skip: ['B', 'N'] }); });
  });
  b.place([0, h + 0.001, z - d / 2 - 0.002], 0, () => { slab(b, green, [0, d / 2], w + 0.003, d + 0.002, 0.009, 0, 0.016, { ...one, bottom: true }); b.quad(dim, [-w / 2 + 0.005, -0.0006, 0.006], [w - 0.01, 0, 0], [0, 0, d - 0.012], { bake: false }); }, { pitch: -98 });
  b.place([0, h * 0.58, front], 0, () => { b.lathe(steel, ORIGIN, [[0.0105, 0], [0.0098, 0.003], [0, 0.0032]], 10); b.box(steel, [-0.0011, 0.003, -0.003], [0.0011, 0.012, 0.003], { ...LOOSE, skip: ['B', 'T'] }); }, { pitch: 90 });
  b.place([0, h * 0.58, front + 0.0185], 0, () => { if (near) bow(p, steel, 0.0105); else b.box(steel, [-0.0011, -0.009, -0.009], [0.0011, 0.009, 0.009], { ...LOOSE, skip: ['N', 'B'] }); });
  if (near) for (const k of [-1, 1]) cord(p, steel, [[[k * (w / 2 - 0.002), 0.026, z + k * 0.028], [0, 1, 0]], [[k * (w / 2 + 0.008), 0.024, z + k * 0.025], [k, 1, 0]], [[k * (w / 2 + 0.008), 0.024, z - k * 0.025], [k, 1, 0]], [[k * (w / 2 - 0.002), 0.026, z - k * 0.028], [0, 1, 0]]], 0.0026);
}

function moneyHouse(p: Piece): void {
  const { b } = p, white = p.paint({ finish: 'porcelain', color: '#ebe8df' }), red = p.paint({ finish: 'porcelain', color: '#a03c33' }), pane = p.paint({ finish: 'porcelain', color: '#7f97a6' }), x = 0.056, z = 0.041, eaves = 0.074, ridge = 0.122, up = ridge - eaves + 0.007, long = Math.hypot(z + 0.008, up), n = fine(p) ? 10 : 14;
  b.place([-0.05, 0, -0.03], 14, () => {
    slab(b, white, [0, 0], x * 2, z * 2, 0.006, 0, eaves + 0.002, { ease: 0.002, corners: 2 });
    for (const s of [-1, 1]) b.polygon(white, [[s * (z - 0.001), eaves], [s * (0.001 - z), eaves], [0, ridge - 0.004]].map(([q, y]): Vec3 => [s * (x - 0.0005), y!, q!]), { bake: false });
    // Two slabs of roof leaning on one another, and between them the ridge with its slot.
    for (const s of [0, 180]) b.place([0, ridge + 0.002, 0], s, () => { b.box(red, [-x - 0.007, -0.0085, -0.003], [x + 0.007, 0, long], { ...LOOSE, bevel: 0.003 }); }, { pitch: Math.atan2(up, z + 0.008) * 180 / Math.PI });
    b.cylinder(red, [-x - 0.0075, ridge + 0.0005, 0], [x + 0.0075, ridge + 0.0005, 0], 0.0064, { segments: 10, bevel: 0.002 }); b.box(p.paint({ finish: 'plastic', color: '#2b2826' }), [-0.018, ridge + 0.004, -0.0018], [0.018, ridge + 0.0075, 0.0018], { ...LOOSE, skip: ['B'] });
    b.box(red, [-0.034, 0, z - 0.001], [-0.013, 0.042, z + 0.0024], { ...LOOSE, bevel: 0.0016, skip: ['B', 'N'] });
    b.box(white, [0.005, 0.027, z - 0.001], [0.04, 0.058, z + 0.0022], { ...LOOSE, bevel: 0.0012, skip: ['N'] }); for (const k of [0, 1]) b.quad(pane, [0.0092 + k * 0.0145, 0.03, z + 0.0028], [0.0121, 0, 0], [0, 0.025, 0], { bake: false });
  });
  coins(p, [0.046, 0, 0.056], 4, true, n); coins(p, [0.08, 0, 0.044], 3, false, n); coins(p, [0.07, 0, 0.077], 2, true, n);
}

/** A jar half full of coins, a folded note stuck among them, closed with a cork. */
function hoard(p: Piece, turn: number, color: string): void {
  const { b } = p, r = 0.044, heap = 0.05, metal = p.print('cartons:coins', ['#8a6a50'], 1, 'gloss'), top = (a: number): number => heap + 0.006 * Math.sin(a + turn);
  b.grid(p.print('cartons:coins', ['#8a6a50'], 4.4, 'gloss'), 13, 0.4, (u, v) => { const a = u * TAU; return [Math.cos(a) * (r - 0.003), 0.004 + v * (top(a) - 0.004), -Math.sin(a) * (r - 0.003)]; }, { closed: true });
  b.grid(metal, 4, 4, (u, v) => { const s = u * 2 - 1, t = 1 - v * 2, X = s * Math.sqrt(1 - t * t / 2), Z = t * Math.sqrt(1 - s * s / 2), far = Math.hypot(X, Z); return [X * (r - 0.003), heap + (top(Math.atan2(-Z, X)) - heap) * far + 0.008 * (1 - far * far), Z * (r - 0.003)]; });
  b.place([0.004, heap - 0.012, -0.004], turn * 40, () => note(p, color, 0.05, 0.058, 0.012), { pitch: 78 });
  b.lathe(p.paint({ finish: 'steel', color: '#dde8e5' }, 'glass'), ORIGIN, fine(p) ? [[r - 0.001, 0], [r, 0.092], [0.034, 0.108], [0.034, 0.118]] : [[r, 0], [r, 0.092], [0.034, 0.112]], 13);
  b.lathe(p.paint({ finish: 'gloss', color: '#d3dfdc' }), ORIGIN, [[0.0365, 0.1155], [0.0335, 0.1185]], 13); b.lathe(p.paint({ finish: 'cork' }), [0, 0.1165, 0], [[0.0355, 0], [0.036, 0.0165], [0.0345, 0.018], [0, 0.018]], 11);
}
function jars(p: Piece): void {
  const { b } = p, white = p.paint({ finish: 'gloss', color: '#e7e6e1' }), glass = p.paint({ finish: 'gloss', color: '#2c3238' }), tyre = p.paint({ finish: 'rubber' }), twine = p.paint({ finish: 'cotton', color: '#d8cbae' });
  b.place([-0.068, 0, -0.01], 0, () => {
    hoard(p, 1, '#bccdb8');
    b.place([0, 0.1345, 0], -24, () => {
      b.sweep(white, [[-0.03, 0.006], [0.031, 0.006], [0.032, 0.017], [0.026, 0.02], [0.017, 0.031], [-0.027, 0.033], [-0.031, 0.029]], [[0, 0, 0.0135], [0, 0, -0.0135]]);
      for (const s of [-1, 1]) {
        for (const pane of [[[0.005, 0.0195], [0.0225, 0.0195], [0.0155, 0.0285], [0.005, 0.029]], [[-0.026, 0.0195], [-0.001, 0.0195], [-0.001, 0.0292], [-0.026, 0.0295]]] as const) b.polygon(glass, (s > 0 ? pane : [...pane].reverse()).map(([x, y]): Vec3 => [x, y, s * 0.0139]), { bake: false });
        for (const x of [-0.019, 0.02]) b.along([x, 0.0062, s * 0.0085], [x, 0.0062, s * 0.015], (l) => b.lathe(tyre, ORIGIN, [[0.0066, 0], [0.0066, l - 0.001], [0, l]], 8, 60));
      }
      b.polygon(glass, [[0.0272, 0.0207, 0.0115], [0.0272, 0.0207, -0.0115], [0.019, 0.0308, -0.011], [0.019, 0.0308, 0.011]], { bake: false });
    });
  });
  b.place([0.066, 0, 0.012], 0, () => {
    hoard(p, 3.4, '#cdbccb');
    cord(p, twine, times(11, (i) => { const a = i / 10 * TAU + 0.2; return [[Math.sin(a) * 0.0345, 0.111, Math.cos(a) * 0.0345], [Math.sin(a), 0, Math.cos(a)]]; }), 0.0013); cord(p, twine, [[[0.004, 0.111, 0.0355], [0, 0, 1]], [[-0.004, 0.103, 0.041], [0, 0.5, 1]], [[-0.006, 0.09, 0.0465], [0, 0, 1]]], 0.0013);
    b.place([-0.006, 0.09, 0.047], 90, () => tag(p, 0.05, 0.028), { roll: 84 });
  });
}
const SAVED: readonly ((p: Piece) => void)[] = [stacks, cashBox, moneyHouse, jars];
export const savings = (p: Piece): void => { (SAVED[Number(p.item.n ?? 1) - 1] ?? stacks)(p); };
