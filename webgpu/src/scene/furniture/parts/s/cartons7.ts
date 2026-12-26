import type { Brush, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { loft } from '../b/shapes';
import { about, between, LOOSE, rounded, slab, TAU, times } from '../c/common';
import { fine, paper, sheet, string, tag } from './cartons2';

const ORIGIN: Vec3 = [0, 0, 0];
/** A flat key lying on y = 0, its head at the origin and its bit toward +x. `cuts` are the depths of its teeth. */
function key(p: Piece, long: number, cuts: readonly number[], metal: Brush): void {
  const { b } = p, r = 0.0122, h = 0.0034, x0 = r + 0.009, step = (long - x0 - 0.007) / cuts.length, n = fine(p) ? 8 : 5, teeth = cuts.flatMap((c, i): Vec2[] => [[x0 + 0.003 + i * step, 0.0046 - c], [x0 + 0.003 + (i + 0.55) * step, 0.0046 - c]]);
  b.prism(metal, [...times(n + 1, (i): Vec2 => { const a = (0.09 + (1 - i / n) * 0.82) * TAU; return [Math.cos(a) * r, Math.sin(a) * r]; }), [x0 - 0.002, 0.0058], [x0, 0.0046], ...teeth, [long, 0.0004], [long - 0.004, -0.0046], [x0, -0.0046], [x0 - 0.002, -0.0058]], 0.0006, h, { bake: false, holes: [times(n, (i): Vec2 => [Math.cos(i / n * TAU) * 0.0036 - 0.0052, Math.sin(i / n * TAU) * 0.0036])] });
  b.quad(p.paint({ finish: 'brass', color: '#7d6134' }), [x0 + 0.001, h + 0.0003, -0.0012], [long - x0 - 0.008, 0, 0], [0, 0, -0.0014], { bake: false });
}
const ring = (p: Piece, r: number, thick: number, metal: Brush, segments = 16): void => { const n = p.b.segments(segments); p.b.tube(metal, times(n, (i): Vec3 => [Math.cos(i / n * TAU) * r, 0, -Math.sin(i / n * TAU) * r]), thick, { segments: 5, closed: true }); };
function house(p: Piece): void {
  const { b } = p, steel = p.paint({ finish: 'brushedSteel' });
  b.place([-0.018, 0.0036, -0.022], 0, () => ring(p, 0.0165, 0.0013, steel, 18), { pitch: 4 });
  b.place([0.002, 0.0002, -0.012], -22, () => key(p, 0.063, [0.0012, 0.0036, 0.002, 0.004, 0.0014], p.paint({ finish: 'brass' }))); b.place([-0.012, 0.003, -0.002], -70, () => key(p, 0.057, [0.003, 0.0012, 0.004, 0.0018], p.paint({ finish: 'brass', color: '#b8924f' })), { roll: -2 });
  string(p, [[-0.032, 0.005, -0.028], [-0.042, 0.0024, -0.036], [-0.049, 0.0016, -0.026], [-0.043, 0.0016, -0.01], [-0.045, 0.0026, 0]]); b.place([-0.043, 0, 0.001], 52, () => tag(p, 0.055, 0.03));
}
function car(p: Piece): void {
  const { b } = p, black = p.paint({ finish: 'plastic', color: '#26282b' }), pad = p.paint({ finish: 'rubber', color: '#3b3e43' }), steel = p.paint({ finish: 'brushedSteel' }), n = fine(p) ? 17 : 10, loop = times(n, (_, t): Vec3 => { const a = 0.3 + t * (TAU - 0.6), k = (1 - Math.cos(a)) / 2; return [-0.076 * k, 0.0002, 0.029 * Math.sin(a) * Math.pow(k, 0.6)]; });
  b.place([0.02, 0, 0.012], -14, () => {
    loft(b, black, [{ y: 0.0006, x: 0.0275, z: 0.0165, n: 3.2 }, { y: 0.004, x: 0.031, z: 0.0195, n: 3.2 }, { y: 0.0095, x: 0.031, z: 0.0195, n: 3.2 }, ...(fine(p) ? [{ y: 0.0135, x: 0.0275, z: 0.0165, n: 3.2 }] : []), { y: 0.0148, x: 0.016, z: 0.009, n: 2.6 }, { y: 0.015, x: 0, z: 0 }], 18);
    for (const [x, w] of [[-0.013, 0.0125], [0.003, 0.0125], [0.0175, 0.0105]] as const) { if (fine(p)) slab(b, pad, [x, 0], w, 0.019, 0.004, 0.0136, 0.0162, { corners: 1, ease: 0.0008 }); else b.box(pad, [x - w / 2, 0.013, -0.0095], [x + w / 2, 0.0162, 0.0095], { ...LOOSE, skip: ['B', 'N'] }); }
    b.box(steel, [0.029, 0.0045, -0.0042], [0.066, 0.0075, 0.0042], { ...LOOSE, bevel: 0.001 }); b.quad(black, [0.034, 0.0078, 0.0008], [0.029, 0, 0], [0, 0, -0.0016], { bake: false });
    b.place([-0.037, 0.007, 0], 0, () => ring(p, 0.011, 0.0012, steel, 14));
  });
  // A leather strap on its edge, bent into a loop and riveted where its ends meet.
  b.place([-0.022, 0, 0], -24, () => {
    b.sweep(p.paint({ finish: 'leather', color: '#7d4f30' }), [[-0.0012, 0], [0.0012, 0], [0.0012, 0.0105], [-0.0012, 0.0105]], loop);
    b.box(p.paint({ finish: 'leather', color: '#6d4328' }), [-0.0125, 0.0008, -0.0032], [0.001, 0.0098, 0.0032], { ...LOOSE, bevel: 0.001, skip: ['B'] }); b.lathe(steel, [-0.0058, 0.0098, 0], [[0.0024, 0], [0, 0.0012]], 8, 60);
  });
}
function afloat(p: Piece): void {
  const { b } = p, steel = p.paint({ finish: 'brushedSteel' });
  b.place([-0.034, 0.019, 0.004], 24, () => b.along([-0.034, 0, 0], [0.034, 0, 0], (l) => { b.lathe(p.paint({ finish: 'cork', color: '#cf7434' }), ORIGIN, [[0.004, 0], [0.0125, 0.0012], [0.0172, 0.006], [0.0188, 0.018], [0.0188, l - 0.018], [0.0172, l - 0.006], [0.0125, l - 0.0012], [0.004, l]].filter((_, i) => fine(p) || i % 7 !== 1 && i % 7 !== 6) as unknown as Vec2[], 15, 50); b.lathe(steel, [0, l - 0.0015, 0], [[0.0062, 0], [0.0058, 0.0024], [0.0026, 0.0026]], 8); }));
  string(p, [[-0.003, 0.018, -0.01], [0.006, 0.0165, -0.0155], [0.016, 0.0062, -0.02], [0.024, 0.002, -0.013]], '#e6dfcd', 0.0014);
  b.place([0.028, 0.0036, -0.006], 0, () => ring(p, 0.009, 0.0011, steel, 12)); b.place([0.037, 0, 0], -34, () => key(p, 0.05, [0.0014, 0.0036, 0.0022, 0.0012], p.paint({ finish: 'brass' })));
}
const BUNCH: readonly ((p: Piece) => void)[] = [house, car, afloat];
export const keys = (p: Piece): void => { (BUNCH[Number(p.item.n ?? 1) - 1] ?? house)(p); };

/** An oval willow basket with its shopping on a checked cloth. */
export function basket(p: Piece): void {
  const { b } = p, x = 0.19, z = 0.13, h = 0.15, willow = p.paint({ finish: 'wicker', color: '#b18a58' }), rod = p.paint({ finish: 'wicker', color: '#9c7443' }), m = fine(p) ? 10 : 8;
  loft(b, willow, [{ y: 0, x: x * 0.78, z: z * 0.76, n: 2.3 }, { y: 0.035, x: x * 0.89, z: z * 0.88, n: 2.3 }, { y: h, x, z, n: 2.3 }], 22);
  const arch = times(b.segments(13, 9) + 1, (_, t): Vec3 => { const a = t * Math.PI; return [Math.cos(a) * (x - 0.002), h - 0.05 + Math.pow(Math.sin(a), 0.8) * (0.35 - h + 0.05), 0]; });
  b.tube(rod, arch, 0.0078, { segments: 5, caps: false }); if (fine(p)) b.tube(willow, arch.map(([a, y, q], i): Vec3 => [a * 1.01, y + 0.003, q + 0.006 * Math.cos(i * 1.7)]), 0.0052, { segments: 5, caps: false });
  // The cloth lies in the basket and hangs over its rim, lowest at its corners. Its squares lie in rings, one of them along the rim.
  b.grid(p.print('cartons:check', ['#ece7da', '#5b7fa6'], 1.45, 'linen'), m / b.quality, m / b.quality, (u, v) => {
    const s = u * 2 - 1, t = 1 - v * 2, S = Math.abs(s), R = Math.abs(t), far = Math.max(S, R), c = far && Math.pow(Math.min(S, R) / far, 2), ring = Math.round(far * m / 2) - m / 2 + 2, a = (S >= R ? t / (s || 1) : 2 - s / t) * TAU / 8 + ((S >= R ? s : t) < 0 ? TAU / 2 : 0), k = Math.min(1, far * m / (m - 4)), fold = ring > 0 ? 0.003 * Math.sin(a * 9 + 1) : 0;
    const [out, y] = ring < 0 ? [0, 0.088 + (h - 0.1) * Math.pow(k, 3)] : ([[0, h + 0.0125], [0.0165 + 0.007 * c * c, h - 0.002 - 0.005 * c * c], [0.0165 + 0.005 * c * c, h - 0.045 - 0.04 * c]] as const)[ring]!;
    return [Math.cos(a) * (x * k + out + fold), y + fold, Math.sin(a) * (z * k + out + fold)];
  });
  groceries(p);
}
function groceries(p: Piece): void {
  const { b } = p, pulp = paper(p, '#9d9b95'), red = p.paint({ finish: 'gloss', color: '#a83a30' }), stalk = p.paint({ finish: 'oak', color: '#4a3524' }), near = fine(p);
  for (const [x, y, z, r] of [[-0.075, 0.142, 0.066, 0.035], [-0.007, 0.146, 0.076, 0.034], [-0.045, 0.172, 0.027, 0.033]] as const) b.place([x, y, z], between(p, 0, 360), () => { b.lathe(red, [0, -r * 0.9, 0], near ? [[r * 0.6, r * 0.12], [r, r * 0.9], [r * 0.87, r * 1.52], [r * 0.45, r * 1.8], [r * 0.1, r * 1.62]] : [[r * 0.7, r * 0.2], [r, r], [r * 0.6, r * 1.75], [0, r * 1.62]], 14, 80); b.box(stalk, [-0.0012, r * 0.7, -0.0012], [0.0012, r * 1.18, 0.0012], { ...LOOSE, skip: ['B'] }); }, { pitch: about(p, 20), roll: about(p, 20) });
  b.place([-0.015, 0.126, -0.05], 8, () => b.grid(p.print('cartons:crust', ['#ad7338'], 2.2, 'paper'), 14, 7, (u, v) => { const s = u * 2 - 1, t = 1 - v * 2, k = Math.pow(1 - Math.pow(Math.abs(s), 2.6), 0.5); return [s * 0.148, 0.064 * k * Math.sqrt(Math.max(0, 1 - t * t)) + 0.0025 * Math.sin(s * 14) * k, t * 0.046 * k]; }), { roll: 7 });
  b.place([0.09, 0.136, 0.022], 76, () => {
    const edge = rounded(0.146, 0.098, 0.02, 2);
    sheet(b, pulp, times(edge.length, (i) => i), [[1, 0], [1.03, 0.012], [0.94, 0.036], [0.87, 0.042], [0, 0.042]] as const, (i, [k, y]) => { const [q, r] = edge[(edge.length - i) % edge.length]!; return [q * k, y, r * k]; }, { closed: true });
    for (const s of [-1, 0, 1]) for (const t of [-1, 1]) b.lathe(pulp, [s * 0.042, 0.041, t * 0.02], [[0.0185, 0], [0.0135, 0.008], [0, 0.01]], near ? 6 : 10, 70);
  }, { roll: 9 });
  const white = p.paint({ finish: 'leaf', color: '#e3e4cd' }), pale = p.paint({ finish: 'leaf', color: '#a9bf83' }), green = p.paint({ finish: 'leaf', color: '#4f7547' }, 'thin');
  b.along([-0.13, 0.17, -0.02], [0.17, 0.22, -0.02], () => {
    b.lathe(white, ORIGIN, [[0.004, 0], [0.0165, 0.006], [0.0145, 0.05], [0.0145, 0.13]], 9); b.lathe(pale, [0, 0.13, 0], [[0.0145, 0], [0.017, 0.045]], 9);
    for (let i = 0; i < 7; i++) { const a = i * 2.4, w = 0.013; b.grid(green, 1, near ? 4 : 5, (u, v) => { const r = 0.012 + v * v * (0.03 + 0.012 * (i % 3)), side = (u - 0.5) * 2 * w * (1 - v * 0.85); return [Math.cos(a) * r - Math.sin(a) * side, 0.15 + v * (0.12 - 0.012 * (i % 3)), Math.sin(a) * r + Math.cos(a) * side]; }); }
  });
}
