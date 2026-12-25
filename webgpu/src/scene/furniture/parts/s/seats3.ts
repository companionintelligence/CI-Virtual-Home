import { add, curve, type Brush, type Vec2, type Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece, PieceDef } from '../../kit';
import { ripple } from '../a/shape';
import { onRing, skin, type Ring } from '../b/shapes';
import { LOOSE, TAU, about, between, blend, slab, times } from '../c/common';
import { mirror } from '../d/shapes';
import { pad } from '../o/common';
import { band, cord, edge, fine, nth, picture, rolled, steps, striped } from './seats2';

/** A filled bag: sections from the floor up and down the inside, a little uneven. `pleats` gathers the ring of each height by so much. */
function sack(p: Piece, brush: Brush, rings: readonly Ring[], columns: number, { crease = 0.005, pleats, folds = 14 }: { crease?: number; pleats?: readonly number[]; folds?: number } = {}): void {
  const wave = ripple(p.random, 0.19), used = rings.map((_, j) => j).filter((j) => fine(p) || j !== 3);
  skin(p.b, brush, columns, used.length, (u, j) => {
    const r = rings[used[j]!]!, [x, z] = onRing(r, u), cx = r.cx ?? 0, cz = r.cz ?? 0, k = 1 + wave(x + z * 0.8, r.y * 1.3) * crease / 0.1 * Math.min(1, r.y * 20) + (pleats?.[used[j]!] ?? 0) * Math.cos(u * TAU * folds);
    return [cx + (x - cx) * k, r.y, cz + (z - cz) * k];
  }, (_, j) => rings[used[j]!]!.light ?? 1);
}
const strip = (p: Piece, color: string, finish: 'canvas' | 'leather' | 'cotton' = 'canvas'): Brush => p.paint({ finish, color }, 'thin');
/** A leather strap with its edges, flat across `up`. */
const strap = (p: Piece, brush: Brush, path: readonly Vec3[], wide: number, up: Vec3): void => { p.b.sweep(brush, [[-wide / 2, -0.0018], [-wide / 2, 0.0018], [wide / 2, 0.0018], [wide / 2, -0.0018]], path, { up }); };

function backpack(p: Piece): void {
  const { b } = p, color = p.item.color ?? '#2f4263', blue = p.paint({ finish: 'canvas', color }), lining = p.paint({ finish: 'cotton', color: blend(color, '#b9c3cc', 0.5) }), tan = p.paint({ finish: 'leather', color: '#8d5c36' }), metal = p.paint({ finish: 'brushedSteel' }), web = strip(p, blend(color, '#12161d', 0.35));
  sack(p, blue, [
    { y: 0, x: 0.125, z: 0.078, n: 4, light: 0.45 }, { y: 0.014, x: 0.148, z: 0.096, n: 4, light: 0.62 }, { y: 0.09, x: 0.158, z: 0.105, n: 3.6, light: 0.9 }, { y: 0.18, x: 0.155, z: 0.1, n: 3.4, cz: 0.004 }, { y: 0.255, x: 0.147, z: 0.09, n: 3.2, cx: 0.006 }, { y: 0.312, x: 0.137, z: 0.077, n: 3, cx: 0.013, cz: -0.008 }, { y: 0.33, x: 0.129, z: 0.07, n: 3, cx: 0.015, cz: -0.01 },
    { y: 0.326, x: 0.121, z: 0.062, n: 3, cx: 0.015, cz: -0.01, light: 0.55 }, { y: 0.25, x: 0.112, z: 0.054, n: 3, cx: 0.013, cz: -0.008, light: 0.12 }, { y: 0.245, x: 0, z: 0, cx: 0.013, cz: -0.008, light: 0.08 },
  ], 26);
  // The flap is thrown back over the rim and shows its lining.
  const FLAP: readonly Vec2[] = [[0.318, -0.079], [0.375, -0.086], [0.418, -0.1], [0.432, -0.12], [0.41, -0.138], [0.35, -0.146]], flap = (u: number, v: number, out: number): Vec3 => { const i = Math.round(v * 5), [y, z] = FLAP[i]!, half = [0.121, 0.131, 0.134, 0.131, 0.122, 0.105][i]!; return [0.015 + (u * 2 - 1) * half, y - 0.016 * Math.pow(u * 2 - 1, 2) * (i / 5) - (i > 1 && i < 5 ? out : 0), z + out * (i / 2.5 - 1) + 0.01 * Math.pow(u * 2 - 1, 2)]; };
  b.grid(lining, 7, steps(b, 5), (u, v) => flap(u, v, 0)); b.grid(blue, 7, steps(b, 5), (u, v) => flap(1 - u, v, 0.005));
  // A front pocket with its zipper, and straps with buckles.
  pad(b, blue, [0.002, 0.092, 0.099], [0.216, 0.142, 0.056], { corner: 5, edge: 2.6, columns: 14, rows: 8 });
  b.box(p.paint({ finish: 'plastic', color: '#20242b' }), [-0.09, 0.137, 0.1175], [0.094, 0.1425, 0.123], LOOSE); b.box(metal, [0.074, 0.12, 0.122], [0.08, 0.14, 0.1255], LOOSE);
  mirror((s) => {
    const x = 0.004 + s * 0.068; band(b, web, [[x + 0.006, 0.31, 0.072], [x + 0.004, 0.25, 0.0945], [x, 0.178, 0.1055], [x, 0.13, 0.1285], [x, 0.07, 0.1305]], 0.023, [1, 0, 0]);
    b.box(tan, [x - 0.0145, 0.176, 0.103], [x + 0.0145, 0.212, 0.1085], { ...LOOSE, bevel: 0.001 }); b.box(metal, [x - 0.0155, 0.158, 0.11], [x + 0.0155, 0.174, 0.1155], { ...LOOSE, bevel: 0.0012 });
  });
  // One shoulder strap hangs down the back, the other has slipped down beside it.
  band(b, web, curve([[-0.052, 0.325, -0.088], [-0.056, 0.27, -0.112], [-0.068, 0.18, -0.126], [-0.08, 0.09, -0.121], [-0.086, 0.03, -0.098]], 2), 0.046, [1, 0.12, 0], (t) => (t < 0.62 ? 1 : 0.5));
  band(b, web, curve([[0.1, 0.32, -0.085], [0.165, 0.3, -0.07], [0.196, 0.2, -0.035], [0.196, 0.08, 0.01], [0.176, 0.006, 0.035], [0.13, 0.02, -0.03]], 2), 0.042, [0.15, 0.2, 1]);
  // Exercise books, a ruler, and a paperback face down on the rim.
  const paper = p.paint({ finish: 'paper', color: '#ece7d9' });
  for (const [x, z, roll, cover, h] of [[-0.008, -0.04, 7, '#7da08a', 0.19], [0.042, -0.027, -5, '#c9a94f', 0.172]] as const) b.place([x, 0.235, z], 4, () => {
    b.box(p.paint({ finish: 'paper', color: cover }), [-0.062, 0, -0.003], [0.062, h, 0.003], LOOSE); b.quad(paper, [-0.061, h + 0.0003, 0.0022], [0.122, 0, 0], [0, 0, -0.0044], { bake: false }); b.quad(paper, [-0.04, h - 0.062, 0.0034], [0.08, 0, 0], [0, 0.036, 0], { bake: false });
  }, { roll, pitch: -7 });
  b.place([0.108, 0.2, -0.045], 8, () => { b.box(p.paint({ finish: 'whiteOak', color: '#d9b671' }), [-0.0155, 0, -0.0015], [0.0155, 0.285, 0.0015], { ...LOOSE, upright: true }); picture(p, (x, y, lift) => [x, y, 0.0015 + lift], times(fine(p) ? 13 : 7, (i) => `l 5a4630 1.5 15 ${276 - i * 9} ${i % 5 ? 9 : 4} ${276 - i * 9}`).join('|')); }, { roll: -9, pitch: -5 });
  b.place([-0.012, 0.342, 0.03], 16, () => {
    const cover = p.paint({ finish: 'paper', color: '#dc7a2e' }), roof = (u: number, v: number, sink: number): Vec3 => { const x = u * 2 - 1, a = Math.abs(x); return [x * 0.108, 0.026 * Math.pow(1 - a, 0.75) - sink * (1 - a * 0.75), 0.086 - v * 0.172]; };
    b.grid(cover, steps(b, 8), steps(b, 1), (u, v) => roof(u, v, 0));
    for (const f of [0, 1]) b.grid(paper, steps(b, 8), steps(b, 1), (u, v) => { const q = f ? 1 - u : u; return add(roof(q, f, (1 - v) * 0.016), [0, -0.0008, f ? 0.003 : -0.003]); });
    picture(p, (x, y, lift) => { const [q, h] = roof(x / 0.216 + 0.5, 0, 0); return [q, h + lift, -y]; }, 'p f3dfb4 14 66 100 66 100 6 14 6|o c4552b 57 40 17|p 7d3f2c 14 6 100 6 100 18 78 28 57 20|p 95523a 14 6 57 6 57 20 36 27 14 16|l f6e6c4 6 20 -14 94 -14|l f6e6c4 6 32 -28 82 -28|l f6e6c4 2.6 40 -64 74 -64');
  }, { pitch: 17, roll: 2 });
  b.occluder([-0.13, 0, -0.08], [0.13, 0.3, 0.1]);
}

/** A rosette of pleated ribbon with two tails, facing +z. */
function rosette(p: Piece, color: string): void {
  const { b } = p, tail = strip(p, blend(color, '#10182c', 0.12), 'cotton');
  for (const s of [-1, 1]) b.polygon(tail, ([[-0.013, 0, 0.002], [-0.014, -0.085, 0.006], [0, -0.074, 0.007], [0.014, -0.085, 0.006], [0.013, 0, 0.002]] as const).map(([x, y, z]): Vec3 => [x * 0.95 + s * (0.008 - y * 0.24), y, z]), LOOSE);
  for (const [r, z, ink] of [[0.044, 0.005, color], [0.031, 0.01, '#ece4cf']] as const) { const n = fine(p) ? 28 : 16; b.grid(p.paint({ finish: 'cotton', color: ink }), steps(b, n), steps(b, 1), (u, v) => { const a = u * TAU, q = r * (1 - 0.65 * v); return [Math.cos(a) * q, Math.sin(a) * q, z + 0.003 * v]; }, { closed: true, shade: (u, v) => (Math.round(u * n) % 2 ? 0.62 + 0.2 * v : 1) }); }
  b.place([0, 0, 0.013], 0, () => b.lathe(p.paint({ finish: 'cotton', color }), [0, 0, 0], [[0.0165, 0], [0.014, 0.005], [0, 0.0065]], 12), { pitch: 90 });
}
const drawstring = (p: Piece): void => p.b.place([0, 0, -0.008], 0, () => {
  const { b } = p, color = p.item.color ?? '#3d659c', cloth = p.paint({ finish: 'cotton', color }), rope = '#e8e0cc';
  sack(p, cloth, [
    { y: 0, x: 0.12, z: 0.1, n: 2.6, light: 0.45 }, { y: 0.016, x: 0.15, z: 0.128, n: 2.6, light: 0.62 }, { y: 0.09, x: 0.167, z: 0.142, n: 2.4, light: 0.92 }, { y: 0.17, x: 0.163, z: 0.138, cx: 0.003 }, { y: 0.24, x: 0.144, z: 0.122, cx: 0.01 }, { y: 0.29, x: 0.116, z: 0.1, cx: 0.016 }, { y: 0.314, x: 0.097, z: 0.084, cx: 0.018, light: 0.75 },
    { y: 0.34, x: 0.113, z: 0.0975, cx: 0.02 }, { y: 0.3446, x: 0.112, z: 0.0965, cx: 0.02 }, { y: 0.3446, x: 0.1085, z: 0.093, cx: 0.02, light: 0.85 }, { y: 0.31, x: 0.088, z: 0.075, cx: 0.018, light: 0.25 }, { y: 0.306, x: 0, z: 0, cx: 0.018, light: 0.12 },
  ], fine(p) ? 36 : 40, { crease: 0.006, folds: fine(p) ? 12 : 10, pleats: [0, 0, 0, 0.004, 0.014, 0.036, 0.05, 0.072, 0.074, 0.074, 0.05] });
  b.grid(p.paint({ finish: 'canvas', color: rope }), 24, steps(b, 2), (u, v) => { const a = u * TAU, k = [0.996, 1.05, 0.996][Math.round(v * 2)]!; return [0.018 + Math.cos(a) * 0.099 * k, 0.31 + v * 0.008, -Math.sin(a) * 0.086 * k]; }, { closed: true });
  cord(p, curve([[0.074, 0.314, 0.068], [0.1, 0.3, 0.098], [0.137, 0.235, 0.12], [0.15, 0.15, 0.131], [0.122, 0.1, 0.143], [0.1, 0.16, 0.139], [0.1, 0.25, 0.117], [0.07, 0.312, 0.078]], fine(p) ? 2 : 1), 0.0036, rope);
  b.cylinder(p.paint({ finish: 'plastic', color: '#2b2f36' }), [0.095, 0.262, 0.118], [0.118, 0.27, 0.112], 0.009, { segments: 8, bevel: 0 });
  // The towel's end looks out over the rim.
  b.place([0.004, 0.372, -0.002], -34, () => {
    const n = fine(p) ? 11 : 7, end = p.paint({ finish: 'cotton', color: '#cf9f35' }), ring = (v: number, z: number): Vec3 => { const a = v * TAU, q = 0.052 * (1 + 0.02 * Math.cos(3 * a)); return [Math.sin(a) * q, Math.cos(a) * q, z]; };
    striped(p, ['#dcaa32', '#efe6cd'], 9, 1, n, (u, v) => ring(v, (u - 0.5) * 0.225));
    for (const s of [-1, 1]) b.polygon(end, times(n, (i) => ring(-s * i / n, s * 0.1125)), LOOSE);
    picture(p, (x, y, lift) => [x, y, 0.1125 + lift], `l 9a7019 2.4 ${times(26, (i) => { const a = i * 0.62, q = 47 - i * 1.65; return `${(Math.cos(a) * q).toFixed(1)} ${(Math.sin(a) * q).toFixed(1)}`; }).join(' ')}`);
  }, { pitch: -14 });
  b.place([-0.058, 0.2, 0.128], -22, () => rosette(p, '#2b59a6'), { pitch: -9 });
  b.occluder([-0.13, 0, -0.11], [0.13, 0.3, 0.11]);
});

/** A tape measure standing on its edge, the mouth of its tape toward +x. */
export function tapeMeasure(p: Piece, w = 0.062, h = 0.058, d = 0.03, bottom = false): void {
  const { b } = p, dark = p.paint({ finish: 'rubber', color: '#2b2c2e' }), corners = fine(p) ? 3 : 2;
  b.place([0, h / 2 + 0.0015, 0], 0, () => {
    slab(b, p.paint({ finish: 'gloss', color: '#e0b02c' }), [0, 0], w, h, 0.02, -d / 2, d / 2, { ease: 0.003, bottom, corners });
    slab(b, dark, [0, 0], w + 0.003, h + 0.003, 0.021, -d * 0.2, d * 0.2, { ease: 0.001, corners });
    b.lathe(p.paint({ finish: 'plastic', color: '#3b3d40' }), [0, 0, 0], [[0.0175, d / 2 - 0.001], [0.0165, d / 2 + 0.0014], [0, d / 2 + 0.0014]], 14);
  }, { pitch: 90 });
}
function workBag(p: Piece): void {
  const { b } = p, color = p.item.color ?? '#d3c39d', cloth = p.paint({ finish: 'canvas', color }), tan = p.paint({ finish: 'leather', color: '#a96d3c' });
  sack(p, cloth, [
    { y: 0.05, x: 0.176, z: 0.08, n: 6, light: 0.85 }, { y: 0.13, x: 0.176, z: 0.082, n: 5 }, { y: 0.21, x: 0.173, z: 0.076, n: 5 }, { y: 0.284, x: 0.17, z: 0.066, n: 5 }, { y: 0.3, x: 0.169, z: 0.064, n: 5 },
    { y: 0.299, x: 0.163, z: 0.058, n: 5, light: 0.7 }, { y: 0.21, x: 0.158, z: 0.054, n: 5, light: 0.2 }, { y: 0.205, x: 0, z: 0, light: 0.1 },
  ], 28, { crease: 0.003 });
  sack(p, tan, [{ y: 0, x: 0.166, z: 0.071, n: 6, light: 0.5 }, { y: 0.009, x: 0.1775, z: 0.081, n: 6, light: 0.7 }, { y: 0.056, x: 0.1785, z: 0.083, n: 6, light: 0.95 }], 28, { crease: 0 });
  // Its hem, the two handles, and a pocket.
  for (const s of [1, -1]) {
    const z = s * 0.0665, lean = s > 0 ? 0.05 : 0.036, arch: readonly Vec3[] = [[-0.078, 0.18, z + s * 0.0145], [-0.076, 0.262, z + s * 0.007], [-0.07, 0.31, z + s * 0.012], [-0.05, 0.36, z + s * lean * 0.55], [-0.022, 0.386, z + s * lean], [0.022, 0.386, z + s * lean], [0.05, 0.36, z + s * lean * 0.55], [0.07, 0.31, z + s * 0.012], [0.076, 0.262, z + s * 0.007], [0.078, 0.18, z + s * 0.0145]];
    strap(p, tan, arch, 0.021, [0, 0.12 * s, 1]);
    if (s > 0 && fine(p)) mirror((m) => { for (const y of [0.19, 0.25]) b.cylinder(p.paint({ finish: 'brass' }), [m * 0.077, y, 0.078], [m * 0.077, y, 0.0845 - (y - 0.19) * 0.09], 0.0038, { segments: 7, bevel: 0 }); });
  }
  b.box(cloth, [-0.112, 0.066, 0.079], [0.112, 0.166, 0.092], { bevel: 0.0035, bake: false }); b.box(tan, [-0.114, 0.156, 0.0785], [0.114, 0.17, 0.0935], { ...LOOSE, bevel: 0.002 });
  picture(p, (x, y, lift) => [x, y + 0.112, 0.092 + lift], 'l b09a6d 1.6 -106 38 -106 -39 106 -39 106 38|l b09a6d 1.6 -12 38 -12 -39');
  b.place([0.058, 0.128, 0.112], -5, () => { tapeMeasure(p); b.box(p.paint({ finish: 'steel' }), [-0.007, 0.012, -0.0175], [0.007, 0.05, -0.0145], LOOSE); b.quad(p.paint({ finish: 'paint', color: '#e8c84a' }, 'thin'), [0.0318, 0.004, 0.0075], [0, 0, -0.015], [0.002, -0.03, 0], { bake: false }); }, { roll: 4 });
  // Lines around a roll follow it in short steps.
  const around = (x0: number, x1: number, y: number): string => `l 6f8db0 2 ${times(5, (_, t) => `${x0 + (x1 - x0) * t} ${y}`).join(' ')}`;
  for (const [from, to, r] of [[[-0.07, 0.21, -0.02], [-0.118, 0.488, -0.036], 0.0205], [[-0.006, 0.21, 0.004], [0.022, 0.462, -0.016], 0.0175]] as const) {
    rolled(p, from, to, r);
    b.along(from, to, (long) => {
      picture(p, (x, y, lift) => { const a = x / 0.02; return [Math.sin(a) * (r + lift), long - 0.075 + y, Math.cos(a) * (r + lift)]; }, `l 6f8db0 2 -24 60 -24 -40|l 6f8db0 2 4 36 4 -40|l 6f8db0 2 26 60 26 -40|${around(-24, 4, 36)}|${around(4, 26, 10)}|${around(-24, -8, -12)}`);
      b.lathe(p.paint({ finish: 'rubber', color: '#a8442f' }), [0, 0, 0], [[r + 0.0002, long - 0.142], [r + 0.002, long - 0.14], [r + 0.0002, long - 0.138]], 12);
    });
  }
  b.occluder([-0.15, 0, -0.07], [0.15, 0.28, 0.07]);
}

function suitcase(p: Piece): void {
  const { b } = p, yellow = p.paint(p.own('plastic', '#d9a92f')), dark = p.paint({ finish: 'plastic', color: '#2a2c2f' }), w = 0.108, d = 0.068, low = 0.034, high = 0.362;
  b.place([-0.082, 0, -0.056], 9, () => {
    if (fine(p)) b.roundedBox(yellow, [-w, low, -d], [w, high, d], 0.032, { segments: 2 }); else b.box(yellow, [-w, low, -d], [w, high, d], { ...LOOSE, bevel: 0.02 });
    for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 0.029; b.box(yellow, [x - 0.0065, low + 0.04, d - 0.002], [x + 0.0065, high - 0.04, d + 0.0045], { ...LOOSE, bevel: edge(p, 0.0032), skip: ['N'] }); }
    b.place([0, (low + high) / 2, 0], 0, () => slab(b, dark, [0, 0], 2 * w + 0.003, high - low + 0.003, 0.033, -0.0045, 0.0045, { ease: 0.0012 }), { pitch: 90 });
    b.tube(dark, [[-0.036, high - 0.002, 0.022], [-0.032, high + 0.014, 0.022], [0.032, high + 0.014, 0.022], [0.036, high - 0.002, 0.022]], 0.0058, { segments: 6 });
    mirror((s) => {
      b.cylinder(p.paint({ finish: 'aluminium' }), [s * 0.047, high - 0.01, -0.044], [s * 0.047, 0.486, -0.044], 0.0048, { segments: 7, bevel: 0, caps: false });
      for (const z of [-0.046, 0.046]) { b.cylinder(dark, [s * 0.082 - 0.008, 0.0175, z], [s * 0.082 + 0.008, 0.0175, z], 0.0175, { segments: 10, bevel: 0 }); b.box(dark, [s * 0.082 - 0.012, 0.022, z - 0.013], [s * 0.082 + 0.012, low + 0.006, z + 0.013], LOOSE); }
    });
    b.box(dark, [-0.056, 0.477, -0.053], [0.056, 0.4985, -0.035], { ...LOOSE, bevel: 0.0045 });
    b.occluder([-w * 0.9, 0.03, -d * 0.9], [w * 0.9, high, d * 0.9]);
  });
  // The canvas bag has sunk against it.
  b.place([0.096, 0.0226, 0.074], -14, () => {
    const RINGS: readonly Ring[] = [{ y: 0, x: 0.098, z: 0.05, n: 4 }, { y: 0.012, x: 0.112, z: 0.062, n: 3.6 }, { y: 0.07, x: 0.117, z: 0.067, n: 3 }, { y: 0.14, x: 0.111, z: 0.055, n: 3, cz: -0.002 }, { y: 0.19, x: 0.1, z: 0.027, n: 3, cz: -0.004 }, { y: 0.203, x: 0.093, z: 0.007, n: 3, cz: -0.005 }], wave = ripple(p.random, 0.16), tan = strip(p, '#9a6538', 'leather');
    striped(p, ['#e6e0d0', '#466d9d'], 22, 1, 5, (u, v) => { const r = RINGS[Math.round(v * 5)]!, [x, z] = onRing(r, u), k = 1 + wave(x + z, r.y) * 0.05; return [x * k, r.y, z * k]; }, { finish: 'canvas', shade: (_, v) => 0.5 + 0.5 * Math.min(1, v * 2.4) });
    b.box(p.paint({ finish: 'brass' }), [-0.09, 0.2, -0.0085], [0.09, 0.2055, -0.0015], LOOSE);
    for (const s of [1, -1]) band(b, tan, curve(s > 0 ? [[-0.05, 0.075, 0.069], [-0.05, 0.15, 0.056], [-0.046, 0.205, 0.05], [-0.028, 0.238, 0.066], [0.028, 0.238, 0.066], [0.046, 0.205, 0.05], [0.05, 0.15, 0.056], [0.05, 0.075, 0.069]] : [[-0.048, 0.15, -0.058], [-0.045, 0.21, -0.05], [-0.024, 0.262, -0.04], [0.024, 0.262, -0.04], [0.045, 0.21, -0.05], [0.048, 0.15, -0.058]], 1), 0.018, (t) => (s > 0 ? [Math.cos(t * Math.PI), Math.sin(t * Math.PI), 0] : [-Math.cos(t * Math.PI), -Math.sin(t * Math.PI), 0]));
    b.occluder([-0.095, 0, -0.045], [0.095, 0.18, 0.045]);
  }, { roll: 11, pitch: -9 });
}

export const bag: PieceDef = { size: [0.42, 0.5, 0.3], build: (p) => nth(p, [backpack, drawstring, workBag, suitcase]) };

/** The outline of a right sole from the heel around the little toe, in half widths and half lengths. */
const SOLE: readonly Vec2[] = [[0, -1], [0.46, -0.93], [0.72, -0.72], [0.76, -0.4], [0.82, -0.06], [0.97, 0.3], [0.96, 0.64], [0.6, 0.92], [-0.06, 1], [-0.62, 0.9], [-0.9, 0.62], [-0.9, 0.28], [-0.74, -0.06], [-0.68, -0.4], [-0.69, -0.72], [-0.44, -0.93]];
/** Where each of them meets the opening, in degrees from the heel. */
const AROUND = [0, 20, 45, 76, 102, 126, 146, 164, 180] as const;
/** The points that are left of half an outline on a slow device, chosen so that toes stay blunt. */
const BLUNT = [0, 1.8, 4.9, 6.9, 8] as const;
interface Last { side: 1 | -1; coarse: boolean; /** Half width and half length. */ x: number; z: number; /** Height of the sole at the heel and at the toe. */ sole: Vec2; /** The opening: its middle, half width, half length, and its height behind, beside and in front. */ mouth: readonly [z: number, rx: number, rz: number, back: number, middle: number, front: number]; /** How the upper closes from the sole to the opening: shares of the way in and up. */ rows: readonly Vec2[] }
type Skin = (k: number, row: number) => Vec3;
/** The surface of a shoe that points to +z: `k` counts the points of the outline, `row` the rows of the upper. Below 0 it is the sole, -1 its edge and -2 the ground. */
function last({ side, coarse, x: hx, z: hz, sole: [heel, toe], mouth: [mz, rx, rz, back, middle, front], rows }: Last): Skin {
  const mix = (a: Vec2, b: Vec2, t: number): Vec2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  return (k, row) => {
    const raw = ((side < 0 ? k : 16 - k) % 16 + 16) % 16, q = Math.min(raw, 16 - raw), g = Math.min(3, q >> 1), half = coarse ? BLUNT[g]! + (BLUNT[g + 1]! - BLUNT[g]!) * (q / 2 - g) : q, at = raw > 8 ? 16 - half : half, i = Math.floor(at), [ox, oz] = mix(SOLE[i]!, SOLE[(i + 1) % 16]!, at - i), j0 = Math.min(7, Math.floor(half)), a = (AROUND[j0]! + (AROUND[j0 + 1]! - AROUND[j0]!) * (half - j0)) * Math.PI / 180 * (at > 8 ? -1 : 1), c = Math.cos(a), spring = Math.pow(Math.max(0, oz - 0.45), 2) * hz * 0.3, low = spring + heel + (toe - heel) * (oz + 1) / 2, x = ox * hx * side, z = oz * hz;
    if (row < 0) { const [wide, y] = mix([1.06, 0.62], [0.97, 0], Math.min(1, -row - 1)); return row > -1 ? [x * (1 + 0.06 * -row), low - (low - spring) * 0.38 * -row, z * (1 + 0.035 * -row)] : [x * wide, spring + (low - spring) * y, z * (1 + (wide - 1) * 0.6)]; }
    const j = Math.min(rows.length - 2, Math.floor(row)), [way, up] = mix(rows[j]!, rows[j + 1]!, row - j), top = middle + (c > 0 ? back - middle : front - middle) * c * c, blunt = up > 1 ? up : Math.pow(up, 1 + 0.5 * Math.max(0, -c));
    return [x + (Math.sin(a) * rx * side - x) * way, low + (top - low) * blunt, z + (mz - c * rz - z) * way];
  };
}
/** Panels of a shoe: from and to in `k`, from and to in rows, their paint, and quads across. */
type Panel = readonly [k0: number, k1: number, row0: number, row1: number, brush: Brush, across: number];
function sew(p: Piece, on: Skin, side: number, panels: readonly Panel[]): void {
  const { b } = p;
  for (const [k0, k1, r0, r1, brush, across] of panels) {
    // Counted from the heel over the outer side; the other shoe is its mirror image.
    const from = side < 0 ? k0 : 16 - k1, to = side < 0 ? k1 : 16 - k0, n = fine(p) ? across : Math.max(1, Math.round(across / 2)), m = Math.max(1, Math.ceil(r1 - r0));
    b.grid(brush, steps(b, n), steps(b, m), (u, v) => on(from + (to - from) * u, r0 + (r1 - r0) * v), { shade: (_, v) => { const row = r0 + (r1 - r0) * v; return row < -1.5 ? 0.35 : row < 0 ? 0.85 : row > 5 ? 0.12 : row > 4 ? 0.5 : 0.86 + 0.14 * Math.min(1, row); } });
  }
}

function runningShoes(p: Piece): void {
  const { b } = p, color = p.item.color ?? '#b9bcbd', mesh = p.paint({ finish: 'canvas', color }), suede = p.paint({ finish: 'velvet', color: blend(color, '#4f5458', 0.45) }), coral = p.paint({ finish: 'rubber', color: '#d9705a' }), lining = p.paint({ finish: 'cotton', color: blend(color, '#5b6064', 0.6) }), lace = p.paint({ finish: 'cotton', color: '#e9e4d6' }, 'thin');
  for (const side of [-1, 1] as const) b.place([side * 0.064, 0, side * 0.004], side * 4, () => {
    const on = last({ side, coarse: !fine(p), x: 0.048, z: 0.133, sole: [0.036, 0.024], mouth: [-0.06, 0.0275, 0.055, 0.106, 0.08, 0.092], rows: [[0, 0], [0, 0.3], [0.1, 0.6], [0.42, 0.86], [1, 1], [1.14, 0.97], [1.2, 0.24]] });
    sew(p, on, side, [[0, 16, -2, 0, coral, 16], [2, 6, 0, 1, suede, 4], [6, 10, 0, 2, suede, 4], [10, 14, 0, 1, suede, 4], [14, 18, 0, 3, suede, 4], [2, 6, 1, 4, mesh, 4], [6, 10, 2, 3, mesh, 4], [10, 14, 1, 4, mesh, 4], [6, 7, 3, 4, mesh, 1], [9, 10, 3, 4, mesh, 1], [7, 9, 3, 4, lining, 2], [14, 18, 3, 4, mesh, 4], [0, 16, 4, 6, lining, 16]]);
    b.polygon(lining, times(8, (i) => { const [x, , z] = on(i * 2, 5); return [x, 0.052, z]; }), LOOSE);
    // The tongue stands up behind the laces, and a loop at the heel.
    const tongue = (x: number, v: number, back: number): Vec3 => [x * (0.02 + 0.005 * v), 0.086 + 0.042 * v - 0.005 * x * x, 0.002 - 0.02 * v - back * (1 - v) * (1 - x * x)];
    b.grid(suede, 2, steps(b, 1), (u, v) => tongue(u * 2 - 1, v, 0)); b.grid(lining, 2, steps(b, 1), (u, v) => tongue(1 - u * 2, v, 0.006));
    band(b, p.paint({ finish: 'canvas', color: '#d9705a' }, 'thin'), [add(on(0, 2.4), [0, 0, -0.002]), add(on(0, 4), [0, 0.012, -0.007]), add(on(0, 4), [0, 0.001, 0.004])], 0.012, [-1, 0, 0]);
    const over = (k: number, row: number): Vec3 => add(on(side < 0 ? k : 16 - k, row), [0, 0.0035, 0.0012]);
    for (let i = 0; i < 5; i++) { const row = 2.86 + i * 0.27, wide = 1 - i * 0.03; band(b, lace, [over(8 - wide, row), add(over(8, row + 0.02), [0, 0.0016, 0]), over(8 + wide, row)], 0.0064, [0, 0.35, -0.94]); }
    const knot = add(over(8, 3.98), [0, 0.003, 0.002]), to = (x: number, y: number, z: number): Vec3 => add(knot, [x, y, z]);
    if (side > 0) band(b, lace, curve([knot, to(0.026, 0.004, 0.012), to(0.05, -0.03, 0.03), [0.062, 0.03, 0.06], [0.0655, 0.0026, 0.095], [0.046, 0.0022, 0.134], [0.006, 0.0022, 0.141]], fine(p) ? 2 : 1), 0.0064, (t) => (t < 0.45 ? [0, 0.5, 0.86] : [0.75, 0, 0.66]));
    else for (const s of [-1, 1]) { band(b, lace, curve([knot, to(s * 0.024, 0.009, 0.006), to(s * 0.037, -0.003, 0.016), to(s * 0.02, -0.004, 0.014), knot], fine(p) ? 2 : 1), 0.006, [0, 0.5, 0.86]); band(b, lace, [knot, to(s * 0.012, -0.004, 0.018), to(s * 0.026, -0.022, 0.036)], 0.006, [0.9, 0, -s * 0.4]); }
  });
  mirror((s) => { for (const z of [-0.08, -0.005, 0.07]) b.occluder([s * 0.064 - 0.03, 0, z - 0.03], [s * 0.064 + 0.03, 0.04, z + 0.03]); });
}
function rubberBoots(p: Piece): void {
  const { b } = p, color = p.item.color ?? '#d3a02a', rubber = p.paint({ finish: 'gloss', color }), dark = p.paint({ finish: 'rubber', color: '#3a3027' }), trim = p.paint({ finish: 'gloss', color: blend(color, '#6b4a16', 0.35) }), lining = p.paint({ finish: 'cotton', color: '#a99a80' }), mud = p.paint({ finish: 'soil', color: '#4a3423' });
  const boot = (side: 1 | -1): void => {
    const on = last({ side, coarse: !fine(p), x: 0.036, z: 0.084, sole: [0.017, 0.013], mouth: [-0.036, 0.037, 0.044, 0.186, 0.184, 0.18], rows: [[0, 0], [0.02, 0.16], [0.3, 0.3], [0.86, 0.47], [1, 0.98]] }), rough = times(16, () => p.random()), low = (k: number): number => rough[((Math.round(k) % 16) + 16) % 16]!;
    sew(p, on, side, [[0, 16, -2, 0, dark, 16], [0, 16, 0, 4, rubber, 16]]);
    // A thick rim, and the dark inside.
    const rim = (u: number, k: number, y: number): Vec3 => { if (!fine(p)) { const [x, h, z] = on(u * 16, 4); return [x * k, 0.183 + (h - 0.183) * k + y, -0.036 + (z + 0.036) * k]; } const a = -u * TAU; return [Math.sin(a) * 0.037 * k, 0.183 + 0.003 * Math.cos(a) + y, -0.036 - Math.cos(a) * 0.044 * k]; }, LIP: readonly Vec2[] = fine(p) ? [[1.05, -0.024], [1.09, -0.022], [1.09, 0], [0.95, 0.001]] : [[1.05, -0.024], [1.08, 0], [0.95, 0.001]], round = steps(b, fine(p) ? 10 : 8), m = LIP.length - 1;
    b.grid(trim, round, steps(b, m), (u, v) => { const [k, y] = LIP[Math.round(v * m)]!; return rim(u, k, y); }, { closed: true }); b.grid(lining, round, steps(b, 1), (u, v) => rim(u, 0.95 * (1 - v), -0.1 * v), { closed: true, shade: (_, v) => 0.6 - 0.54 * v });
    // Wet earth clings to the sole and has crept up its edge.
    const n = fine(p) ? 16 : 8;
    b.grid(mud, steps(b, n), steps(b, 1), (u, v) => { const k = u * 16, [x, , z] = on(k, -0.9), y = v * (0.006 + 0.017 * low(k)); return [x * (1.03 - v * 0.015), y, z * (1.012 - v * 0.008)]; }, { closed: true });
    b.polygon(mud, times(n, (i) => { const [x, , z] = on(16 - i * 16 / n, -0.9); return [x * 1.03, 0, z * 1.012]; }), LOOSE);
    if (side > 0) for (let i = 0; i < 3; i++) b.ellipsoid(mud, [about(p, 0.02), -0.001, -0.05 + i * 0.045], [between(p, 0.008, 0.014), 0.0045, between(p, 0.007, 0.011)], { segments: 5 });
  };
  b.place([-0.072, 0, -0.044], -38, () => boot(-1));
  b.place([0.072, 0.042, 0.062], -64, () => boot(1), { roll: 88 });
  b.occluder([-0.1, 0, -0.08], [-0.04, 0.12, 0]); b.occluder([-0.02, 0, -0.04], [0.09, 0.06, 0.07]);
}
export const shoes: PieceDef = { size: [0.3, 0.2, 0.3], solid: () => [], build: (p) => nth(p, [runningShoes, rubberBoots]) };
