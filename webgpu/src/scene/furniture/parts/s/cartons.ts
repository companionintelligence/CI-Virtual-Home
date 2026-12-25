import type { Brush, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece, PieceSet } from '../../kit';
import { loft } from '../b/shapes';
import { LOOSE, slab, TAU, times } from '../c/common';
import { carton, closed, fine, paper, sheet, T } from './cartons2';
import { openCarton } from './cartons3';
import { smallBox } from './cartons4';
import { crate } from './cartons5';
import { paperBag, savings } from './cartons6';
import { basket, keys } from './cartons7';
import { curled } from './common';

const PULP = '#9d9b95', BLACK = '#1b1c1e';

/** Around a hollow, counter-clockwise from above and from the right: `n` spans a side, every second point `rib` farther out. */
const ribbed = (x: number, z: number, r: number, n: number, rib = 0): Vec2[] => ([[1, 0], [0, -1], [-1, 0], [0, 1]] as const).flatMap(([ax, az]) => {
  const far = ax ? x : z, half = (ax ? z : x) - r, k = r * 0.71, on = (out: number, s: number): Vec2 => [ax * out - az * s, az * out + ax * s];
  return [...times(n + 1, (i, t) => on(far + (i % 2 ? rib : 0), half * (1 - 2 * t))), on(far - r + k, -half - k)];
});

/** Molded paper pulp: a narrow rim with a scoop for the thumbs on either side, and ribbed walls that slope to the floor of a hollow. */
function tray(p: Piece, w: number, d: number, top: number, [hw, hd]: Vec2, deep: number): void {
  const { b } = p, n = fine(p) ? 6 : 2, x = hw / 2, z = hd / 2, side = n + 2, mid = n / 2, pulp = p.paint({ finish: 'stucco', color: PULP });
  const rings: readonly (readonly [y: number, light: number, ring: readonly Vec2[]])[] = [
    [top - 0.0015, 0.85, ribbed(w / 2, d / 2, 0.006, n)], [top, 1, ribbed(x + 0.007, z + 0.007, 0.02, n, 0.003)], [top - 0.005, 0.95, ribbed(x + 0.0025, z + 0.0025, 0.018, n, 0.004)],
    [top - deep + 0.009, 0.62, ribbed(x - 0.0015, z - 0.0015, 0.014, n, 0.003)], [top - deep, 0.6, ribbed(x - 0.012, z - 0.012, 0.012, n)], [top - deep, 0.66, ribbed(x - 0.045, z - 0.045, 0.012, n)], [top - deep + 0.006, 0.74, ribbed(x - 0.052, z - 0.052, 0.01, n)],
  ];
  const scoop = (i: number, j: number): number => (j < 3 && i % (side * 2) < side - 1 ? 0.011 * Math.max(0, 1 - Math.abs(i % side - mid) / 2) : 0);
  sheet(b, pulp, times(side * 4, (i) => i), rings.map((_, j) => j), (i, j) => { const [y, , ring] = rings[j]!; return [ring[i]![0], y - scoop(i, j), ring[i]![1]]; }, { closed: true, shade: (_, j) => rings[j]![1] });
  const [y, , last] = rings.at(-1)!;
  b.polygon(p.paint({ finish: 'stucco', color: '#8f8d87' }), last.map(([u, v]): Vec3 => [u, y, v]), { bake: false });
}

function coreCarton(p: Piece): void {
  const w = 0.284, d = 0.252, h = 0.114;
  p.b.place([0, 0, -0.022], 0, () => {
    carton(p, { w, h, d, flaps: [[0.07, 38], [0.08, 17], [0.08, 0], [0.08, 15]], deep: 0.6, swell: 0.0015 });
    tray(p, w - 2 * T - 0.001, d - 2 * T - 0.001, h - 0.013, [0.236, 0.209], 0.062);
  });
}

/** Lying along x: a cable grip of soft rubber that widens into a body, which ends at `length`. */
function grip(p: Piece, body: Brush, [w, h]: Vec2, length: number, ends: () => void): void {
  p.b.along([0, h, 0], [1, h, 0], () => {
    loft(p.b, body, [{ y: 0, x: 0.0044, z: 0.0044 }, ...(fine(p) ? [{ y: 0.013, x: 0.0056, z: 0.0056 }] : []), { y: 0.0145, x: w * 0.84, z: h * 0.84, n: 3 }, { y: length - 0.003, x: w, z: h, n: 4 }, { y: length, x: w - 0.002, z: h - 0.002, n: 4 }, { y: length, x: 0, z: 0 }], 8);
    ends();
  });
}

/** A mains cable coiled up and tied, its plug in front and its connector behind. Of the coil only the upper halves of its strands are built; they wander a little on their way around. */
function cable(p: Piece, [cx, cz]: Vec2): void {
  const { b } = p, black = p.paint({ finish: 'plastic', color: BLACK }), pins = p.paint({ finish: 'brass' }), r = 0.0035, n = b.segments(22), tie = 0.62;
  for (const [out, y, angles, drift] of [[0.0068, r, [-30, 40, 110], 1], [-0.0068, r, [70, 140, 210], 2.6], [0.0004, 0.0092, [-20, 50, 130, 200], 4.4]] as const) sheet(b, black, times(n, (i) => i / n), angles, (u, angle) => {
    const a = u * TAU, near = Math.exp(-(Math.pow((u - tie) / 0.07, 2))), k = 1 - 0.3 * near, q = angle / 360 * TAU, side = (out + (y > r ? 0.003 : 0.0012) * Math.sin(a + drift) + Math.cos(q) * r) * k;
    return [cx + Math.cos(a) * (0.056 + side), (y + Math.sin(q) * r) * (1 - 0.12 * near) + (y > r ? 0.0008 * Math.sin(a * 2 + drift) : 0), cz - Math.sin(a) * (0.049 + side)];
  }, { closed: true });
  const lead = (path: readonly Vec3[]): void => { b.tube(black, path.filter((_, i) => i !== 1 || fine(p)), r, { segments: 5, caps: false, taper: (t) => Math.min(1, 0.45 + t * 2) }); };
  lead([[cx - 0.024, 0.0034, cz - 0.0524], [cx + 0.008, 0.0044, cz - 0.0574], [cx + 0.034, 0.0062, cz - 0.0585], [cx + 0.056, 0.0095, cz - 0.068]]); lead([[cx - 0.026, 0.0034, cz + 0.0515], [cx + 0.004, 0.0044, cz + 0.0575], [cx + 0.026, r, cz + 0.0605], [cx + 0.045, 0.0095, cz + 0.068]]);
  b.place([cx + 0.042, 0, cz + 0.067], -8, () => grip(p, black, [0.0128, 0.0106], 0.039, () => {
    for (const x of [-0.0064, 0.0064]) b.box(pins, [x - 0.001, 0.0385, -0.0012], [x + 0.001, 0.056, 0.0052], { ...LOOSE, skip: ['B'] });
    b.box(pins, [-0.0021, 0.0385, -0.0079], [0.0021, 0.058, -0.0037], { ...LOOSE, skip: ['B'] });
  }));
  b.place([cx + 0.053, 0, cz - 0.067], 6, () => grip(p, black, [0.0138, 0.0098], 0.046, () => undefined));
  const a = tie * TAU;
  b.place([cx + Math.cos(a) * 0.056, 0.0054, cz - Math.sin(a) * 0.049], tie * 360 + 90, () => { b.grid(p.paint({ finish: 'rubber', color: '#33363a' }), 8, 0.4, (u, v) => [(0.5 - v) * 0.012, Math.sin(u * TAU) * 0.0078, Math.cos(u * TAU) * 0.0098], { closed: true }); });
}

/** A stapled booklet lying shut, its spine on the left and its leaves springing open toward the right. */
function booklet(p: Piece, w: number, d: number, open: number): void {
  const { b } = p, white = paper(p, '#f1efe8'), inner = paper(p, '#e6e3da'), us = [0, 0.03, 0.35, 0.7, 1], lift = (u: number, k: number): number => 0.0006 + (u < 0.02 ? 0.0006 * k : 0.0011 * k + open * k / 3 * Math.pow(u, 1.7)), at = (k: number, under = 0) => (u: number, v: number): Vec3 => [(u - 0.5) * w - 0.0008 * (3 - k), lift(u, k) - under + (k === 3 ? 0.004 * Math.pow(Math.max(0, u + (1 - v) - 1.5), 2) * 4 : 0), (0.5 - v) * d];
  sheet(b, p.print('cartons:guide', ['#f4f2ec'], w / d, 'paper'), [0, 1 / 3, 2 / 3, 1], [0, 0.5, 1], at(3));
  for (const k of [2, 1, 0]) sheet(b, k ? inner : white, us, [0, 1], at(k), { shade: (u) => 0.66 + 0.2 * u });
  sheet(b, white, [...us].reverse(), [0, 1], at(3, 0.0004), { shade: () => 0.7 });
}

/** A memory stick lying along x with its bare connector, and its cap where `cap` says. */
function memory(p: Piece, cap: readonly [x: number, z: number, turn: number]): void {
  const { b } = p, body = p.paint({ finish: 'plastic', color: '#454b52' }), metal = p.paint({ finish: 'aluminium' }), dark = p.paint({ finish: 'plastic', color: '#17181a' });
  const block = (x: number, w: number): void => { if (fine(p)) slab(b, body, [x, 0], w, 0.0185, 0.004, 0, 0.0085, { corners: 1, ease: 0.0016 }); else b.box(body, [x - w / 2, 0, -0.00925], [x + w / 2, 0.0085, 0.00925], { ...LOOSE, skip: ['B'] }); };
  block(-0.008, 0.041);
  b.box(metal, [0.012, 0.0018, -0.006], [0.0265, 0.0066, 0.006], { ...LOOSE, skip: ['W', 'B'] });
  for (const z of [-0.0028, 0.0028]) b.quad(dark, [0.0185, 0.0068, z + 0.0013], [0.0032, 0, 0], [0, 0, -0.0026], { bake: false });
  b.quad(dark, [0.0267, 0.0026, 0.0052], [0, 0, -0.0104], [0, 0.0032, 0], { bake: false });
  b.quad(metal, [-0.024, 0.0087, 0.0035], [0.012, 0, 0], [0, 0, -0.007], { bake: false });
  b.place([cap[0], 0, cap[1]], cap[2], () => block(0, 0.021));
}

function coreKit(p: Piece): void {
  const { b } = p;
  cable(p, [-0.102, 0]);
  b.place([0.057, 0, -0.012], -7, () => booklet(p, 0.1, 0.142, 0.009));
  b.place([0.137, 0, 0.012], 74, () => memory(p, [-0.042, 0.012, 24]));
}
function coreGuide(p: Piece): void {
  const { b } = p;
  b.place([0, 0, 0], 4, () => booklet(p, 0.142, 0.1, 0.004));
  b.place([0.022, 0.0062, 0.016], 32, () => memory(p, [-0.05, 0.004, 14]));
}

function parcel(p: Piece): void {
  const { b } = p, h = 0.232, on = closed(p, 0.41, h, 0.312, { tape: 0.062, run: 0.058, dents: [[1, 1, 1, 0.006], [-1, 1, 1, 0.004], [1, 0, 1, 0.005], [-1, 0, 1, 0.004], [-1, 1, -1, 0.005]] }), a = 0.045, up = curled(0.005, 1, -1, 0.75);
  // The label lies on the swollen flap; one corner of it no longer sticks.
  sheet(b, p.print('cartons:label', ['#f3f2ed'], 1.5, 'paper'), times(5, (i) => i / 4), times(4, (i) => i / 3), (u, v) => { const x = (u - 0.5) * 0.15, z = (0.5 - v) * 0.1, q = on(0.075 + x * Math.cos(a) + z * Math.sin(a), 0.092 + z * Math.cos(a) - x * Math.sin(a)); return [q[0], q[1] + 0.0012 + up(u, v), q[2]]; });
}

export const cartons: PieceSet = {
  'core-carton': { size: [0.34, 0.2, 0.3], mount: 'top', build: coreCarton },
  'core-kit': { size: [0.34, 0.045, 0.2], mount: 'top', build: coreKit },
  'core-guide': { size: [0.15, 0.02, 0.11], mount: 'top', build: coreGuide },
  'open-carton': { size: [0.48, 0.36, 0.38], build: openCarton },
  'small-box': { size: [0.34, 0.2, 0.3], mount: 'top', build: smallBox },
  crate: { size: [0.56, 0.42, 0.42], build: crate },
  'paper-bag': { size: [0.2, 0.25, 0.15], mount: 'top', build: paperBag },
  savings: { size: [0.3, 0.2, 0.2], mount: 'top', build: savings },
  keys: { size: [0.18, 0.04, 0.12], mount: 'top', build: keys },
  'shopping-basket': { size: [0.42, 0.36, 0.3], mount: 'top', build: basket },
  parcel: { size: [0.42, 0.24, 0.32], build: parcel },
};
