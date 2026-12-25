import { lerp, type Brush, type Vec2, type Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { TAU, add, around, bar, disc, limb, mirror, roundedRect } from './shapes';

/** Cast stone in the item's color. */
const stone = (p: Piece): Brush => p.paint({ finish: 'concrete', color: p.item.color ?? '#b8b2a7' });
/** A still round sheet of water over a dark bed. */
const still = (p: Piece, at: Vec3, r: number, deep: number): void => { p.b.lathe(p.paint({ finish: 'gloss', color: '#26383a' }), add(at, [0, -deep, 0]), [[r, 0], [0, 0]], 24); disc(p.b, p.paint({ finish: 'gloss', color: '#cfe6e4' }, 'glass'), at, r, 0, 24); };

export function birdBath(p: Piece): void {
  const { b } = p, cast = stone(p), feather = (color: string): Brush => p.paint({ finish: 'fur', color });
  b.lathe(cast, [0, 0, 0], [[0.18, 0], [0.19, 0.01], [0.19, 0.045], [0.165, 0.06], [0.16, 0.085], [0.12, 0.11], [0.075, 0.15], [0.062, 0.2], [0.07, 0.3], [0.076, 0.36], [0.06, 0.46], [0.052, 0.58], [0.062, 0.66], [0.085, 0.69], [0.09, 0.71], [0.15, 0.735], [0.24, 0.77], [0.29, 0.81], [0.302, 0.835], [0.298, 0.848], [0.28, 0.848], [0.262, 0.825], [0.2, 0.795], [0, 0.785]], 32, 50);
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; b.ellipsoid(cast, around(a, 0.294, 0.829), [0.017, 0.015, 0.017], { segments: 6 }); }
  still(p, [0, 0.826, 0], 0.263, 0.006);
  // A robin on the rim, about to drink.
  b.place([0.19, 0.846, 0.215], 215, () => {
    limb(b, feather('#6d5c4a'), [{ at: [0, 0.045, -0.045], wide: 0.014, deep: 0.012 }, { at: [0, 0.05, -0.012], wide: 0.027, deep: 0.027 }, { at: [0, 0.056, 0.022], wide: 0.025, deep: 0.026 }, { at: [0, 0.078, 0.042], wide: 0.019, deep: 0.019 }], { segments: 10 }); b.ellipsoid(feather('#c0592e'), [0, 0.056, 0.032], [0.021, 0.024, 0.018], { segments: 10 });
    b.along([0, 0.08, 0.056], [0, 0.075, 0.078], (l) => b.cylinder(p.paint({ finish: 'gloss', color: '#3a3129' }), [0, 0, 0], [0, l, 0], 0.0042, { top: 0.0008, segments: 6 }));
    bar(b, feather('#5a4a3b'), [0, 0.044, -0.05], [0, 0.036, -0.11], 0.022, 0.006, { bevel: 0.0015 }); mirror((s) => { limb(b, feather('#5a4a3b'), [{ at: [s * 0.024, 0.062, 0.02], wide: 0.005, deep: 0.013 }, { at: [s * 0.026, 0.055, -0.02], wide: 0.005, deep: 0.015 }, { at: [s * 0.014, 0.046, -0.065], wide: 0.004, deep: 0.006 }], { segments: 8 }); b.cylinder(p.paint({ finish: 'gloss', color: '#4a3a2c' }), [s * 0.01, 0.03, 0.002], [s * 0.012, 0, 0.01], 0.0022, { segments: 5 }); b.ellipsoid(p.paint({ finish: 'gloss', color: '#141210' }), [s * 0.0155, 0.084, 0.05], [0.003, 0.0035, 0.0035], { segments: 6 }); });
  });
}

/** A tub of cedar staves held by steel hoops, with a bench inside. Its water is the plan's own. */
export function hotTub(p: Piece): void {
  const { b, w, h } = p, r = w / 2, wood = p.paint(p.item.color ? { finish: 'whiteOak', color: p.item.color } : { finish: 'whiteOak', color: '#a4683f' }), tile = p.paint({ finish: 'poolTile' }, 'pool'), steel = p.paint({ finish: 'brushedSteel' }), n = Math.round(r * TAU / 0.115), inner = r - 0.12;
  for (let i = 0; i < n; i++) { const a = i / n * TAU, half = r * Math.PI / n; b.place(around(a, 0, 0), a * 180 / Math.PI, () => b.box(wood, [-half + 0.0012, 0, r - 0.045], [half - 0.0012, h - 0.03, r], { upright: true, bevel: 0.0045, skip: ['T', 'B', 'N'], occlude: false })); }
  b.occluder([-r * 0.7, 0, -r * 0.7], [r * 0.7, h - 0.05, r * 0.7]);
  for (const y of [0.13, h * 0.5, h - 0.17]) b.lathe(steel, [0, y, 0], [[r + 0.0005, -0.014], [r + 0.004, -0.012], [r + 0.004, 0.012], [r + 0.0005, 0.014]], 48, 40);
  // A flat rim of mitred boards.
  const m = 12; for (let i = 0; i < m; i++) { const at = (a: number, q: number): Vec2 => [Math.sin(a) * q, Math.cos(a) * q], a0 = (i + 0.004) / m * TAU, a1 = (i + 0.996) / m * TAU, am = (a0 + a1) / 2; b.prism(wood, [at(a0, inner - 0.01), at(a0, r + 0.035), at(am, r + 0.035), at(a1, r + 0.035), at(a1, inner - 0.01), at(am, inner - 0.01)], h - 0.032, h); }
  b.lathe(tile, [0, 0, 0], [[inner, h - 0.03], [inner, 0.42], [inner - 0.36, 0.42], [inner - 0.36, 0.07], [0, 0.07]], 40, 30);
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * TAU; b.place(around(a, inner - 0.002, h * 0.72), a * 180 / Math.PI + 180, () => b.lathe(p.paint({ finish: 'chrome' }), [0, 0, 0], [[0.032, 0], [0.032, 0.005], [0.022, 0.009], [0.012, 0.004], [0, 0.004]], 14, 40), { pitch: 90 }); }
  // Two steps up to it, unless the tub is sunk into a deck.
  if (typeof p.item.y !== 'number' || p.item.y > -0.2) b.place([0, 0, r + 0.04], 0, () => { for (const [y, z0, z1] of [[0.23, 0.3, 0.58], [0.46, 0.02, 0.3]] as const) { b.box(wood, [-0.36, y - 0.03, z0], [0.36, y, z1], { bevel: 0.004 }); mirror((s) => b.box(wood, [s * 0.32 - 0.018, 0, z0 + 0.01], [s * 0.32 + 0.018, y - 0.03, z1 - 0.02], { bevel: 0.003, bake: false })); b.box(wood, [-0.3, 0.02, z1 - 0.045], [0.3, y - 0.032, z1 - 0.027], { bevel: 0.002, bake: false }); } });
}

/** A pool whose floor carries a sea turtle in mosaic, swimming north. Its water is the plan's own. */
export function turtlePool(p: Piece): void {
  const { b, w, d } = p, top = 0.115, floor = -0.79, rim = 0.3, a = w / 2 - rim, c = d / 2 - rim, coping = p.paint({ finish: 'honedStone', color: '#d8cfbd' }), tile = p.paint({ finish: 'poolTile' }, 'pool'), corner = 0.5;
  const pool = roundedRect(2 * a, 2 * c, corner, 5), edge = roundedRect(2 * a - 0.03, 2 * c - 0.03, corner - 0.015, 5), outer = roundedRect(w, d, corner + rim, 5);
  // Coping stones with a rounded nose over the water.
  b.prism(coping, outer, top - 0.05, top, { holes: [edge] }); b.prism(p.paint({ finish: 'concrete' }), roundedRect(w - 0.08, d - 0.08, corner + rim - 0.04, 5), -0.12, top - 0.05, { holes: [pool], top: false });
  b.grid(tile, pool.length, 1, (u, v) => { const [x, z] = pool[(pool.length - Math.round(u * pool.length)) % pool.length]!; return [x, floor + (top - 0.05 - floor) * v, z]; }, { closed: true });
  b.polygon(tile, pool.map(([x, z]): Vec3 => [x, floor, z]));
  const k = Math.min(1.25, Math.min(a / 1.7, c / 2.1)), y = floor + 0.004, dark = p.paint({ finish: 'poolTile', color: '#1f5a55' }, 'pool'), mid = p.paint({ finish: 'poolTile', color: '#4f9a7c' }, 'pool'), pale = p.paint({ finish: 'poolTile', color: '#cfe0c0' }, 'pool'), sandy = p.paint({ finish: 'poolTile', color: '#c9b27a' }, 'pool'), eye = p.paint({ finish: 'poolTile', color: '#13201f' }, 'pool');
  const flat = (brush: Brush, outline: readonly Vec2[], lift = 0): void => { const area = outline.reduce((s, [x, z], i) => { const [x1, z1] = outline[(i + 1) % outline.length]!; return s + x * z1 - x1 * z; }, 0), turned = area > 0 ? [...outline].reverse() : outline; b.polygon(brush, turned.map(([x, z]): Vec3 => [x * k, y + lift, z * k]), { bake: false }); };
  const oval = (x: number, z: number, rx: number, rz: number, n = 24): Vec2[] => Array.from({ length: n }, (_, i) => { const q = i / n * TAU; return [x + Math.cos(q) * rx, z + Math.sin(q) * rz * (1 + 0.08 * Math.sin(q))]; });
  flat(dark, oval(0, 0.05, 0.95, 1.18, 32)); flat(pale, oval(0, 0.05, 0.89, 1.12, 32), 0.002);
  // Scutes: a row down the middle, ribs either side, small ones round the edge.
  const hex = (x: number, z: number, rx: number, rz: number): Vec2[] => [[x - rx, z], [x - rx * 0.55, z - rz], [x + rx * 0.55, z - rz], [x + rx, z], [x + rx * 0.55, z + rz], [x - rx * 0.55, z + rz]];
  for (const [i, z] of [-0.68, -0.31, 0.07, 0.45, 0.81].entries()) flat(i % 2 ? mid : dark, hex(0, z, i === 4 ? 0.19 : 0.26, 0.17), 0.004);
  for (const s of [1, -1]) {
    for (const [i, z] of [-0.5, -0.11, 0.28, 0.65].entries()) { const near = [0.27, 0.3, 0.3, 0.24][i]!, far = [0.6, 0.72, 0.69, 0.5][i]!; flat(i % 2 ? dark : mid, [[s * near, z - 0.02], [s * (near - 0.1), z - 0.17], [s * far * 0.94, z - 0.19 + 0.02 * i], [s * far, z + 0.04], [s * far * 0.96, z + 0.15], [s * (near - 0.1), z + 0.15]], 0.004); }
    for (let i = 0; i < 9; i++) { const q = (-0.42 + i / 8 * 0.84) * Math.PI, e = (t: number, f: number): Vec2 => [s * Math.cos(t) * 0.88 * f, 0.05 + Math.sin(t) * 1.11 * f * (1 + 0.08 * Math.sin(t))]; flat(i % 2 ? sandy : mid, [e(q - 0.13, 0.99), e(q + 0.13, 0.99), e(q + 0.12, 0.88), e(q - 0.12, 0.88)], 0.004); }
    const fore: Vec2[] = [[0.55, -0.78], [0.9, -1.0], [1.32, -1.02], [1.62, -0.72], [1.7, -0.32], [1.5, -0.5], [1.18, -0.62], [0.82, -0.52]], hind: Vec2[] = [[0.5, 0.92], [0.78, 0.98], [1.02, 1.22], [1.02, 1.5], [0.8, 1.4], [0.42, 1.14]];
    for (const f of [fore, hind]) { flat(dark, f.map(([x, z]) => [s * x, z])); const cx = f.reduce((t, [x]) => t + x, 0) / f.length, cz = f.reduce((t, [, z]) => t + z, 0) / f.length; flat(mid, f.map(([x, z]) => [s * (cx + (x - cx) * 0.82), cz + (z - cz) * 0.8]), 0.002); for (let i = 0; i < 6; i++) { const t = (i + 0.7) / 6.4, o = lerp([f[0]![0], 0, f[0]![1]], [f[4]![0], 0, f[4]![1]], t); flat(i % 2 ? sandy : pale, oval(s * (o[0] * 0.96 + 0.04), o[2] - 0.12 * Math.sin(t * Math.PI) * (f === fore ? 1 : -0.3), 0.055, 0.055, 7), 0.004); } }
    flat(eye, oval(s * 0.2, -1.48, 0.035, 0.05, 10), 0.006);
  }
  flat(dark, oval(0, -1.34, 0.31, 0.38, 20)); flat(mid, oval(0, -1.34, 0.26, 0.33, 20), 0.002); for (const [x, z] of [[0, -1.5], [-0.1, -1.3], [0.1, -1.3], [0, -1.14]] as const) flat(sandy, hex(x, z, 0.085, 0.085), 0.004);
  flat(dark, [[-0.12, 1.2], [0.12, 1.2], [0, 1.52]]);
  // Entry steps in the south-east corner.
  for (let i = 0; i < 3; i++) { const q = (3 - i) * 0.36; b.box(tile, [a - q - 0.4, floor, c - q], [a - 0.02, floor + 0.2 * (i + 1), c - 0.02], { bake: false, skip: ['B', 'E', 'S'] }); }
}
