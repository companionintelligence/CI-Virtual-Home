import { curve, type BoxOptions, type Brush, type MeshBuilder, type Vec2, type Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { ball, outward } from '../b/shapes';
import { rod, TAU } from '../d/shapes';
import { ALLOY, BLACK, BRASS, CHROME, IRON, LOOSE, RUBBER, STEEL, vary } from '../o/common';

/** One of several looks, by the item's `n` from 1. */
export const nth = (makes: readonly ((p: Piece) => void)[]) => (p: Piece): void => { const { n } = p.item; (makes[typeof n === 'number' ? n - 1 : 0] ?? makes[0]!)(p); };
/** Whether there are triangles for what only shows up close. */
export const fine = (b: MeshBuilder): boolean => b.quality > 0.7;
/** A small block, its edges eased where that shows. */
export const block = (b: MeshBuilder, brush: Brush, min: Vec3, max: Vec3, bevel = 0.003, options: BoxOptions = {}): void => b.box(brush, min, max, { ...LOOSE, bevel: fine(b) ? bevel : 0, ...options });
/** A square-cut bar, `w` across and `t` through, `up` being the way it is thin in. */
export const beam = (b: MeshBuilder, brush: Brush, from: Vec3, to: Vec3, w: number, t: number, up: Vec3 = [0, 1, 0]): void => b.sweep(brush, [[-w / 2, -t / 2], [-w / 2, t / 2], [w / 2, t / 2], [w / 2, -t / 2]], [from, to], { up });
/** Runs `build` with +Y pointing along +X. What is turned there has its first corner at the bottom, so a wheel of any number of sides stands on it. */
export const axle = (b: MeshBuilder, at: Vec3, build: () => void): void => b.place(at, 90, () => b.place([0, 0, 0], -90, build), { pitch: 90 });

/** Flat marks on something that faces +Z. */
export const patch = (b: MeshBuilder, brush: Brush, x: number, y: number, w: number, h: number, z: number): void => b.quad(brush, [x, y, z], [w, 0, 0], [0, h, 0], { bake: false });
export const spot = (b: MeshBuilder, brush: Brush, x: number, y: number, r: number, z: number, n = 8): void => b.polygon(brush, Array.from({ length: n }, (_, i): Vec3 => { const a = (i + 0.5) / n * TAU; return [x + Math.cos(a) * r, y + Math.sin(a) * r, z]; }), { bake: false });
export function stroke(b: MeshBuilder, brush: Brush, points: readonly Vec2[], width: number, z: number, { smooth = 0, closed = false }: { smooth?: number; closed?: boolean } = {}): void {
  const flat = points.map(([x, y]): Vec3 => [x, y, z]), line = smooth > 0 ? curve(flat, b.segments(smooth, 1), closed) : flat, n = line.length, to = (i: number): Vec3 => line[closed ? (i + n) % n : Math.min(n - 1, Math.max(0, i))]!;
  const edge = (k: number): Vec3[] => line.map(([x, y], i) => { const p = to(i - 1), q = to(i + 1), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [x - (q[1] - p[1]) / l * k, y + (q[0] - p[0]) / l * k, z]; });
  b.mesh(brush, [...edge(width / 2), ...edge(-width / 2)], Array.from({ length: closed ? n : n - 1 }, (_, i) => i).flatMap((i): [number, number, number][] => { const j = (i + 1) % n; return [[n + i, n + j, j], [n + i, j, i]]; }));
}
/** A ring drawn by hand around something, its ends running past each other. */
export function ringed(p: Piece, brush: Brush, x: number, y: number, rx: number, ry: number, z: number, width = 0.003): void {
  const turn = p.random() * TAU, n = 14;
  stroke(p.b, brush, Array.from({ length: n + 1 }, (_, i): Vec2 => { const a = turn + i / n * TAU * 1.05, k = 0.96 + 0.05 * Math.sin(a * 2 + turn) + 0.09 * i / n; return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]; }), width, z, { smooth: 2 });
}
/** Writing nobody can read: gray lines from `y` down. */
export function lines(p: Piece, x: number, y: number, w: number, n: number, step: number, z: number, color = '#8f8d87', thick = 0.0022): void {
  const ink = p.paint({ finish: 'paper', color });
  for (let i = 0; i < n; i++) patch(p.b, ink, x, y - i * step, w * (i === n - 1 ? 0.55 : 0.8 + 0.2 * p.random()), thick, z);
}

/** A compact camera on a wooden tripod: two rails to a leg, and a leg sliding between them. */
function tripodCamera(p: Piece): void {
  const { b } = p, wood = p.paint({ finish: 'oak', color: '#a9794a' }), brass = p.paint(BRASS), dark = p.paint(BLACK), grain = p.paint({ finish: 'leather', color: '#2a2a2c' }), hub = 0.9, reach = 0.24;
  b.lathe(brass, [0, hub, 0], [[0.018, -0.05], [0.038, -0.045], [0.041, -0.01], [0.032, -0.002], [0.032, 0.006], [0, 0.006]], 16, 40);
  for (const i of [0, 1, 2]) {
    const a = (i * 2 + 1) / 6 * TAU, s = Math.sin(a), c = Math.cos(a), up: Vec3 = [s, 0, c], on = (t: number, side = 0, out = 0): Vec3 => { const r = 0.03 + (reach - 0.03) * t + out; return [s * r + c * side, 0.0015 + (hub - 0.024) * (1 - t), c * r - s * side]; };
    for (const side of [-0.017, 0.017]) beam(b, wood, on(0, side), on(0.56, side), 0.011, 0.018, up);
    beam(b, wood, on(0.3), on(0.96), 0.0195, 0.016, up);
    b.along(on(0.53), on(0.565), (l) => block(b, brass, [-0.027, 0, -0.013], [0.027, l, 0.013], 0.002));
    rod(b, brass, on(0.548, 0, 0.012), on(0.548, 0, 0.034), 0.009, 7);
    b.cylinder(brass, on(0.95), on(1), 0.0105, { top: 0.003, segments: 7, bevel: 0 });
  }
  rod(b, dark, [0, hub + 0.006, 0], [0, hub + 0.04, 0], 0.02, 12); block(b, dark, [-0.026, hub + 0.036, -0.022], [0.026, hub + 0.062, 0.022], 0.004);
  rod(b, dark, [0.02, hub + 0.045, -0.01], [0.055, hub - 0.035, -0.17], 0.0045, 6, false); rod(b, dark, [0.043, hub - 0.007, -0.114], [0.057, hub - 0.039, -0.178], 0.009, 8);
  b.place([0, hub + 0.066, 0], 0, () => {
    block(b, dark, [-0.064, 0, -0.022], [0.064, 0.074, 0.018], 0.007); b.box(grain, [-0.0655, 0.014, -0.02], [0.0655, 0.054, 0.0195], LOOSE);
    block(b, dark, [-0.063, 0.004, 0.012], [-0.036, 0.068, 0.033], 0.007); block(b, dark, [-0.014, 0.07, -0.02], [0.034, 0.092, 0.014], 0.007);
    b.cylinder(p.paint(CHROME), [-0.048, 0.072, 0.006], [-0.048, 0.08, 0.006], 0.0075, { segments: 10, bevel: 0.0015 }); rod(b, p.paint(STEEL), [0.049, 0.072, 0], [0.049, 0.081, 0], 0.0115, 12);
    outward(b, [0.01, 0.037, 0.018], () => {
      b.lathe(dark, [0, 0, 0], [[0.034, 0], [0.034, 0.014], [0.031, 0.016], [0.031, 0.032], [0.0325, 0.034], [0.0325, 0.05], [0.0285, 0.052], [0.026, 0.044]], 20, 40);
      b.lathe(p.paint(STEEL), [0, 0.0162, 0], [[0.0313, 0], [0.0317, 0.004]], 20); b.lathe(p.paint({ finish: 'gloss', color: '#1a2740' }), [0, 0.0425, 0], [[0.0265, 0], [0.016, 0.0052], [0, 0.0075]], 16, 70);
    });
    b.grid(p.paint({ finish: 'leather', color: '#2c2a29' }, 'thin'), 12, 1, (u, v) => { const a = u * Math.PI; return [0.067 * Math.cos(a) + 0.02 * Math.pow(Math.sin(a), 2), 0.056 - 0.2 * Math.pow(Math.sin(a), 0.8), 0.03 * Math.sin(a) + 0.012 * v]; });
  }, { pitch: 13 });
}

/** A small weatherproof camera under its visor, looking aside from the top of a post. */
function gardenCamera(p: Piece): void {
  const { b } = p, iron = p.paint(IRON), white = p.paint({ finish: 'plastic', color: '#e2e1db' }), glass = p.paint({ finish: 'gloss', color: '#0d1115' });
  b.box(iron, [-0.062, 0, -0.062], [0.062, 0.008, 0.062], { bevel: 0.002 }); b.box(iron, [-0.021, 0.006, -0.021], [0.021, 1, 0.021], { bevel: 0.004 }); block(b, iron, [-0.027, 0.996, -0.027], [0.027, 1.008, 0.027], 0.003);
  for (const x of [-0.046, 0.046]) for (const z of [-0.046, 0.046]) rod(b, p.paint(STEEL), [x, 0.008, z], [x, 0.013, z], 0.007, 6);
  b.cylinder(white, [0, 1.007, 0], [0, 1.02, 0], 0.025, { segments: 14, bevel: 0.003 }); rod(b, white, [0, 1.018, 0], [0, 1.045, 0], 0.009, 8, false); ball(b, white, [0, 1.05, 0], 0.016, 10);
  b.place([0, 1.095, -0.004], 44, () => {
    outward(b, [0, 0, -0.07], () => {
      b.lathe(white, [0, 0, 0], [[0, 0], [0.028, 0], [0.038, 0.01], [0.04, 0.126], [0.037, 0.132]], 20, 40);
      b.lathe(glass, [0, 0, 0], [[0.0372, 0.1305], [0.021, 0.1315]], 20); b.lathe(p.paint(BLACK), [0, 0, 0], [[0.0215, 0.13], [0.021, 0.138], [0.0175, 0.138], [0.0145, 0.131]], 16, 40); b.lathe(p.paint({ finish: 'gloss', color: '#1a2740' }), [0, 0.129, 0], [[0.015, 0], [0.009, 0.0045], [0, 0.006]], 12, 70);
      for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * TAU; b.lathe(p.paint({ finish: 'gloss', color: '#6d3230' }), [Math.cos(a) * 0.029, 0.131, Math.sin(a) * 0.029], [[0.0034, 0], [0, 0.0014]], 6); }
    });
    // The visor: a curved sheet over the housing, open below.
    const over = (u: number, r: number, z: number): Vec3 => { const a = (0.06 + 0.88 * u) * Math.PI; return [Math.cos(a) * r, Math.sin(a) * r * 1.02, z]; };
    b.grid(white, 12, 1, (u, v) => over(u, 0.0465, -0.058 + v * 0.134)); b.grid(white, 12, 1, (u, v) => over(1 - u, 0.0437, -0.058 + v * 0.134)); b.grid(white, 12, 1, (u, v) => over(u, 0.0465 - v * 0.0028, 0.076));
    b.tube(p.paint(RUBBER), [[0, -0.004, -0.068], [0, -0.01, -0.1], [0.004, -0.055, -0.1], [0.012, -0.1, -0.05], [0.014, -0.14, -0.026]], 0.0035, { segments: 5, smooth: 3 });
  }, { pitch: -4 });
}

/** Seen half from the side, its front toward +X: a tube from each front wheel up to the handle, a seat slung between them under a hood on hoops. */
function stroller(p: Piece): void {
  const { b } = p, color = p.item.color ?? '#33523f', cloth = p.paint({ finish: 'canvas', color }), thin = p.paint({ finish: 'canvas', color }, 'thin'), net = p.paint({ finish: 'canvas', color: '#3a3d41' }, 'thin'), metal = p.paint(ALLOY), dark = p.paint(RUBBER), black = p.paint(BLACK), cream = '#e9dfc9', W = 0.148, r = 0.06;
  b.place([0, 0, 0], -24, () => {
    for (const x of [-0.176, 0.176]) for (const z of [-0.16, 0.16]) {
      b.place([x, r, z], 0, () => { b.lathe(dark, [0, 0, 0], [[0, -0.011], [r - 0.007, -0.012], [r, -0.005], [r, 0.005], [r - 0.007, 0.012], [0.034, 0.009]], 14, 40); b.lathe(metal, [0, 0, 0], [[0.0345, 0.0088], [0.012, 0.0135], [0, 0.0135]], 8, 40); }, { pitch: z > 0 ? 90 : -90 });
      if (x > 0) b.box(black, [x - 0.013, r + 0.002, Math.sign(z) * 0.148 - 0.011], [x + 0.009, r + 0.05, Math.sign(z) * 0.148 + 0.004], LOOSE);
    }
    for (const z of [-W, W]) {
      b.tube(metal, [[0.172, 0.1, z], [0.0, 0.485, z], [-0.17, 0.866, z], [-0.19, 0.9, z * 0.96], [-0.2, 0.912, z * 0.82]], 0.0085, { segments: 7, caps: false }); rod(b, metal, [-0.176, r, z], [0.004, 0.46, z], 0.0078, 6, false);
      b.cylinder(black, [0, 0.478, z - 0.012], [0, 0.478, z + 0.012], 0.019, { segments: 10, bevel: 0 });
      b.polygon(thin, ([[-0.135, 0.745], [-0.05, 0.405], [0.125, 0.425], [0.108, 0.47], [-0.012, 0.51], [-0.085, 0.67]] as const).map(([x, y]): Vec3 => [x, y, z * 0.94]));
    }
    rod(b, black, [-0.2, 0.912, -W * 0.84], [-0.2, 0.912, W * 0.84], 0.0135, 9); rod(b, metal, [-0.176, r, -W], [-0.176, r, W], 0.007, 6, false); rod(b, metal, [0.136, 0.18, -W], [0.136, 0.18, W], 0.007, 6, false); block(b, black, [0.128, 0.176, -0.1], [0.205, 0.189, 0.1], 0.004);
    b.sweep(cloth, [[0.158, 0.235], [0.122, 0.398], [-0.052, 0.375], [-0.15, 0.75], [-0.128, 0.757], [-0.033, 0.4], [0.138, 0.424], [0.18, 0.243]], [[0, 0, 0.138], [0, 0, -0.138]]);
    // The hood: a cloth panel between one hoop and the next, all turning about one hinge on either side.
    for (let k = 0; k < 4; k++) b.grid(thin, 12, fine(b) ? 2 : 1 / b.quality, (u, v) => { const a = u * Math.PI, c = Math.cos(a), t = (24 + 23 * (k + v)) / 180 * Math.PI, q = 0.25 * Math.pow(Math.sin(a), 0.5) * (1 - 0.05 * Math.sin(v * Math.PI)); return [-0.095 + Math.cos(t) * q, 0.64 + Math.sin(t) * q, 0.139 * Math.sign(c) * Math.pow(Math.abs(c), 0.5)]; });
    b.polygon(net, [[-0.1, 0.19, 0.125], [-0.1, 0.19, -0.125], [0.06, 0.19, -0.125], [0.06, 0.19, 0.125]]); for (const z of [-0.125, 0.125]) b.polygon(net, [[-0.1, 0.19, z], [0.06, 0.19, z], [0.08, 0.265, z], [-0.06, 0.265, z]]);
    // A blanket over seat and foot rest, and the hat on it.
    b.grid(p.paint({ finish: 'wool', color: cream }, 'thin'), 7, 9, (u, v) => { const s = v * 0.32, x = s < 0.185 ? -0.04 + s : 0.145 + (s - 0.185) * 0.3, y = s < 0.185 ? 0.418 + 0.02 * s / 0.185 + 0.016 * Math.sin(v * 9) : 0.44 - (s - 0.185) * 1.1; return [x + 0.007 * Math.sin(u * 11 + v * 4) + (v > 0.6 ? 0.012 : 0), y + 0.007 * Math.sin(u * 9 + v * 5) + 0.012, (u - 0.5) * (0.235 + 0.03 * v)]; });
    b.place([0.012, 0.468, 0.035], 20, () => { b.lathe(p.paint({ finish: 'knit', color: '#7f9dab' }), [0, 0, 0], [[0.044, 0], [0.051, 0.007], [0.051, 0.021], [0.044, 0.028], [0.041, 0.046], [0.027, 0.067], [0, 0.075]], 14, 60); ball(b, p.paint({ finish: 'wool', color: cream }), [0, 0.083, 0], 0.015, 6); }, { roll: -14, pitch: 6 });
  });
}

/** Line drawings about a middle at height `y`: a cup on its saucer, and headphones. */
function cupDrawing(b: MeshBuilder, ink: Brush, y: number, z: number): void {
  const w = 0.003, draw = (points: readonly Vec2[], smooth = 3, closed = false): void => stroke(b, ink, points.map(([u, v]): Vec2 => [u, y + v]), w, z, { smooth, closed });
  draw([[-0.036, 0.018], [-0.033, -0.006], [-0.017, -0.022], [0.017, -0.022], [0.033, -0.006], [0.036, 0.018]]); draw([[-0.036, 0.018], [0, 0.013], [0.036, 0.018], [0, 0.023]], 3, true);
  draw([[0.035, 0.01], [0.052, 0.01], [0.051, -0.006], [0.03, -0.011]]); draw([[-0.053, -0.025], [-0.03, -0.034], [0.03, -0.034], [0.053, -0.025]], 2);
  for (const x of [-0.011, 0.011]) draw([[x, 0.03], [x + 0.006, 0.037], [x - 0.002, 0.044], [x + 0.004, 0.052]], 2);
}
function headphoneDrawing(b: MeshBuilder, ink: Brush, y: number, z: number): void {
  for (const r of [0.045, 0.038]) stroke(b, ink, Array.from({ length: 9 }, (_, i): Vec2 => { const a = Math.PI * i / 8; return [Math.cos(a) * r, y + Math.sin(a) * r * 1.05]; }), 0.0026, z, { smooth: 2 });
  for (const s of [-1, 1]) stroke(b, ink, [[s * 0.034, y + 0.004], [s * 0.048, y], [s * 0.052, y - 0.016], [s * 0.048, y - 0.03], [s * 0.036, y - 0.032], [s * 0.031, y - 0.014]], 0.0034, z, { smooth: 2, closed: true });
}
/** Five pockets one above the other on a flat post, and an audio guide on a hook beside them. */
function leafletRack(p: Piece): void {
  const { b } = p, metal = p.paint({ finish: 'steel', color: '#5d6266' }), ink = p.paint({ finish: 'paper', color: '#4b3a32' }), gray = p.paint({ finish: 'plastic', color: '#8b8d8a' }), dark = p.paint(BLACK), X = -0.05, w = 0.106;
  b.box(p.paint(STEEL), [X - 0.15, 0, -0.14], [X + 0.15, 0.008, 0.14], { bevel: 0.0025 }); block(b, metal, [X - 0.026, 0.006, -0.072], [X + 0.026, 1.145, -0.06], 0.002);
  ['#ece5d4', '#c9d3cf', '#e6d9b8', '#dfe3e2', '#d9c6b4'].forEach((color, i) => b.place([X, 0.957 - i * 0.206, 0.004], 0, () => {
    const face = i === 2 ? 0.011 : 0.018, z = face + 0.0008;
    b.box(metal, [-w, 0, -0.002], [w, 0.17, 0], LOOSE); b.box(metal, [-w, 0, 0], [w, 0.002, 0.028], { ...LOOSE, skip: ['N', 'S'] }); block(b, metal, [-w - 0.002, 0, 0.0265], [w + 0.002, 0.058, 0.029], 0.0008);
    for (const s of [-1, 1]) b.box(metal, [s * (w - 0.001) - 0.001, 0.002, 0], [s * (w - 0.001) + 0.001, 0.058, 0.0265], { ...LOOSE, skip: ['N', 'S', 'B'] });
    b.box(p.paint({ finish: 'paper', color }), [-0.096, 0.003, 0.002], [0.096, 0.194, face], { ...LOOSE, skip: ['B'] });
    if (i === 0) cupDrawing(b, ink, 0.128, z); else if (i === 3) headphoneDrawing(b, ink, 0.126, z); else { patch(b, p.paint({ finish: 'paper', color: ['', '#6f8f8a', '#b98a4e', '', '#8d5f4c'][i]! }), -0.096, 0.142, 0.192, 0.052, z); lines(p, -0.076, 0.122, 0.14, 4, 0.015, z); }
  }, { pitch: -17 }));
  b.box(metal, [X - 0.02, 0.92, -0.062], [X + 0.02, 0.932, -0.018], LOOSE); b.tube(p.paint(CHROME), [[X + 0.02, 0.926, -0.066], [0.19, 0.926, -0.066], [0.19, 0.926, 0.01], [0.19, 0.938, 0.018]], 0.004, { segments: 6 });
  // The guide: an ear end and a mouth end bent toward the listener, blank keys between.
  const wide = [0, 0.024, 0.029, 0.028, 0.021, 0.019, 0.019, 0.022, 0.029, 0.026, 0], high = [0, 0.004, 0.03, 0.062, 0.088, 0.12, 0.17, 0.2, 0.236, 0.264, 0.27], bow = [0.012, 0.01, 0.006, 0.004, 0, -0.004, -0.002, 0.002, 0.007, 0.012, 0.012], deep = [0, 0.013, 0.018, 0.018, 0.013, 0.012, 0.012, 0.014, 0.018, 0.013, 0], square = (n: number): number => Math.sign(n) * Math.pow(Math.abs(n), 0.7);
  b.place([0.19, 0.626, -0.002], -14, () => {
    b.grid(gray, 12, 10 / b.quality, (u, v) => { const i = Math.round(v * 10), a = u * TAU; return [wide[i]! * square(Math.cos(a)), high[i]!, bow[i]! - deep[i]! * square(Math.sin(a))]; }, { closed: true });
    for (let k = 0; k < 9; k++) b.box(p.paint({ finish: 'plastic', color: '#c9c8c0' }), [-0.0135 + k % 3 * 0.01, 0.1 + Math.floor(k / 3) * 0.013, 0.004], [-0.0065 + k % 3 * 0.01, 0.108 + Math.floor(k / 3) * 0.013, 0.0105], { ...LOOSE, skip: fine(b) ? ['N', 'B'] : ['N', 'B', 'T', 'E', 'W'] });
    for (const y of [0.232, 0.24, 0.248]) for (const x of [-0.009, 0, 0.009]) patch(b, dark, x - 0.0017, y - 0.0017, 0.0034, 0.0034, 0.0262); for (const x of [-0.008, 0, 0.008]) patch(b, dark, x - 0.0013, 0.036, 0.0026, 0.014, 0.0246);
    b.tube(dark, [[0, 0.268, 0.01], [-0.006, 0.29, 0.012], [0.001, 0.306, 0.012], [0.007, 0.29, 0.012], [0, 0.268, 0.01]], 0.0018, { segments: 5, caps: false });
  });
}

/** A garden stake with a notch every ten centimeters, two threads and a rain gauge. */
function stake(p: Piece): void {
  const { b } = p, wood = p.paint({ finish: 'pine', color: '#a98a63' }), cut = p.paint({ finish: 'pine', color: '#d3b98f' }), a = 0.0165, H = 1.1, deep = 0.006;
  const front: Vec2[] = [[a, 0]];
  for (let i = 1; i <= 10; i++) { const y = i * 0.1, h = i % 5 === 0 ? 0.008 : 0.0055; front.push([a, y - h], [a - deep, y], [a, y + h]); }
  front.push([a, H - 0.012], [a - 0.012, H], [-a, H], [-a, 0]);
  front.slice(0, -1).forEach(([z, y], i) => { const [z1, y1] = front[i + 1]!, l = Math.hypot(z1 - z, y1 - y); b.quad(l < 0.013 ? cut : wood, [-a, y, z], [2 * a, 0, 0], [0, y1 - y, z1 - z], { upright: true, bake: false }); });
  for (const s of [-1, 1]) b.polygon(wood, (s > 0 ? front : [...front].reverse()).map(([z, y]): Vec3 => [s * a, y, z]).reverse(), { upright: true, bake: false });
  b.lathe(p.paint({ finish: 'soil' }), [0, 0, 0], [[0.085, 0], [0.06, 0.014], [0.026, 0.024], [0, 0.026]], 14, 80);
  const tie = (y: number, color: string): void => {
    const yarn = p.paint({ finish: 'wool', color }), r = a + 0.0016;
    for (let k = 0; k < (fine(b) ? 3 : 2); k++) b.tube(yarn, [[r, y + k * 0.0042, r], [r, y + k * 0.0042 + 0.001, -r], [-r, y + k * 0.0042 + 0.002, -r], [-r, y + k * 0.0042 + 0.003, r]], 0.0023, { segments: 5, closed: true });
    ball(b, yarn, [0.004, y + 0.005, a + 0.004], 0.0055, 6); for (const [dx, dy] of [[-0.016, -0.034], [0.014, -0.045]] as const) b.tube(yarn, [[0.004, y + 0.004, a + 0.006], [0.004 + dx * 0.6, y - 0.008, a + 0.012], [0.004 + dx, y + dy, a + 0.004]], 0.0018, { segments: 5, smooth: 2, caps: false });
  };
  tie(0.5, '#a8332c'); tie(0.955, '#3f7a4b');
  // The gauge stands in two clips before a white plate, with some rain in it and a scale without numbers.
  const [x, y0, z] = [0.047, 0.66, 0.004], black = p.paint(BLACK);
  b.box(p.paint({ finish: 'plastic', color: '#dedbd0' }), [x - 0.019, y0 + 0.012, z - 0.026], [x + 0.019, y0 + 0.196, z - 0.0225], LOOSE);
  b.lathe(p.paint({ finish: 'gloss', color: '#c3d2d0' }, 'glass'), [x, y0, z], [[0, 0], [0.017, 0.002], [0.019, 0.01], [0.019, 0.19], [0.027, 0.212]], 16, 50); b.lathe(p.paint({ finish: 'gloss', color: '#3f83ab' }, 'frosted'), [x, y0 + 0.003, z], [[0.0165, 0.002], [0.0165, 0.062], [0, 0.062]], 12);
  for (const y of [0.045, 0.165]) { b.lathe(black, [x, y0 + y, z], [[0.0195, 0], [0.022, 0], [0.022, 0.009], [0.0195, 0.009]], 14); b.box(black, [a - 0.002, y0 + y, z - 0.008], [x - 0.018, y0 + y + 0.009, z + 0.008], LOOSE); }
  b.lathe(black, [x, y0 + 0.21, z], [[0.0265, 0], [0.029, 0.001], [0.029, 0.004], [0.0265, 0.004]], 14);
  for (let i = 0; i < 9; i++) patch(b, black, x - (i % 4 === 0 ? 0.011 : 0.006), y0 + 0.02 + i * 0.0165, i % 4 === 0 ? 0.022 : 0.012, 0.0018, z + 0.0196);
}

/** A silver microphone on its stand, a note clipped to the tube. */
function microphone(p: Piece): void {
  const { b } = p, iron = p.paint(IRON), dark = p.paint(BLACK), silver = p.paint({ finish: 'brushedSteel', color: '#a9acad' }), chrome = p.paint(CHROME), mesh = p.paint({ finish: 'steel', color: '#7f8385' });
  for (const i of [0, 1, 2]) { const a = (i * 2 + 0.45) / 6 * TAU, s = Math.sin(a), c = Math.cos(a), out = (r: number, y: number): Vec3 => [s * r, y, c * r]; b.tube(iron, [out(0.016, 0.1), out(0.06, 0.081), out(0.17, 0.022)], 0.009, { segments: 7, caps: false }); b.cylinder(p.paint(RUBBER), out(0.155, 0.031), out(0.203, 0.0105), 0.0118, { top: 0.0105, segments: 7, bevel: 0 }); }
  b.lathe(dark, [0, 0.062, 0], [[0.015, 0], [0.025, 0.004], [0.026, 0.05], [0.0115, 0.066]], 13, 40); rod(b, iron, [0, 0.12, 0], [0, 0.74, 0], 0.0115, 10, false);
  b.lathe(dark, [0, 0.715, 0], [[0.0115, 0], [0.0185, 0.004], [0.0185, 0.05], [0.0075, 0.064]], 13, 40); rod(b, chrome, [0, 0.77, 0], [0, 1.03, 0], 0.0072, 8, false);
  b.place([0, 1.045, 0], 52, () => {
    block(b, dark, [-0.009, -0.024, -0.012], [0.009, 0.012, 0.012], 0.002);
    b.place([0, -0.006, -0.075], 0, () => {
      b.lathe(dark, [0, 0.055, 0], [[0.0178, 0], [0.0195, 0.002], [0.0195, 0.036], [0.018, 0.038]], 12, 40);
      b.lathe(silver, [0, 0, 0], [[0, 0], [0.0105, 0.001], [0.0165, 0.098], [0.0235, 0.115]], 18, 40); b.lathe(chrome, [0, 0.115, 0], [[0.0235, 0], [0.0275, 0.002], [0.0275, 0.01], [0.0245, 0.012]], 18, 40);
      b.lathe(mesh, [0, 0.126, 0], [[0.0245, 0], [0.0268, 0.011], [0.0255, 0.025], [0.018, 0.038], [0, 0.0455]], 18, 60); if (fine(b)) b.lathe(chrome, [0, 0.139, 0], [[0.0262, 0], [0.0276, 0.0005], [0.0276, 0.0025], [0.0262, 0.003]], 16, 40);
    }, { pitch: 62 });
    b.tube(dark, [[0, -0.008, -0.082], [0, -0.04, -0.128], [0.01, -0.16, -0.1], [0.012, -0.42, -0.03]], 0.0032, { segments: 5, smooth: 3, caps: false });
  });
  b.tube(dark, [[0.004, 0.64, -0.02], [-0.006, 0.4, -0.022], [0.012, 0.13, -0.04], [0.004, 0.022, -0.068], [-0.024, 0.0046, -0.1], [-0.13, 0.0042, -0.13], [-0.1, 0.0042, -0.18], [0.05, 0.0042, -0.19]], 0.0032, { segments: 5, smooth: 3 });
  block(b, dark, [-0.02, 0.905, 0.004], [0.02, 0.917, 0.026], 0.002); b.box(dark, [-0.012, 0.9, -0.01], [0.012, 0.922, 0.01], LOOSE);
  b.place([0, 0.905, 0.022], vary(p.random, 5, 2), () => { b.grid(p.paint({ finish: 'paper', color: '#eee4cb' }, 'thin'), 2, 6, (u, v) => [(u - 0.5) * 0.155, (v - 1) * 0.21 + 0.008, 0.02 * Math.pow(1 - v, 3) * (0.4 + u)]); lines(p, -0.056, -0.034, 0.112, 5, 0.02, 0.0016); }, { pitch: -9 });
}

export const gear2 = [tripodCamera, gardenCamera, stroller, leafletRack, stake, microphone] as const;
