import { add, curve, type Brush, type Vec2, type Vec3 } from '../geometry/MeshBuilder';
import type { Sketch } from '../house/types';
import type { Piece, PieceSet } from './kit';
import { grandPiano, uprightPiano } from './parts/d/piano';
import { SHAPES, blade, greens, pot } from './parts/d/plants';
import { LOOSE, RAD, TAU, around, bar, between, blend, cushion, jitter, leg, limb, mirror, ring, rod, spread, timber, varied } from './parts/d/shapes';
import { chisel, coil, hammer, level, plane, pliers, saw, screwdriver, spade, spanner, square, tin } from './parts/d/tools';

/** A sheet clipped to a drawing board on the easel's ledge, and what it was drawn with. */
function drawing(p: Piece, picture: 'dragon' | 'fern'): void {
  const { b } = p, crayon = picture === 'dragon', [w, h] = crayon ? [0.45, 0.504] : [0.39, 0.507], y = 0.032, board = p.paint({ finish: 'paintedWood', color: '#a9805a' }), steel = p.paint({ finish: 'steel', color: '#8d9195' });
  b.box(board, [-0.25, 0.001, 0.012], [0.25, 0.561, 0.02], { bevel: 0.0015, bake: false });
  b.box(p.paint({ finish: 'paper', color: crayon ? '#f7f4ec' : '#eee3cb' }), [-w / 2, y, 0.0201], [w / 2, y + h, 0.0213], { skip: ['N'], bake: false });
  b.quad(crayon ? p.print('dragon', ['#faf7ef', '#3f9f47', '#f08a24', '#f6c831', '#1c6a35'], w / h, 'paper') : p.print('fern', ['#f0e5cd', '#3a3938'], w / h, 'paper'), [-w / 2, y, 0.0216], [w, 0, 0], [0, h, 0], { bake: false, unitUv: true });
  // Spring clips over the top edge, their two wire loops up.
  for (const x of [-0.13, 0.13]) { b.polygon(p.paint({ finish: 'plastic', color: '#1f2123' }), [[x - 0.019, 0.523, 0.0235], [x + 0.019, 0.523, 0.0235], [x + 0.019, 0.563, 0.031], [x - 0.019, 0.563, 0.031]], { bake: false }); b.box(p.paint({ finish: 'plastic', color: '#1f2123' }), [x - 0.019, 0.561, 0.006], [x + 0.019, 0.564, 0.031], LOOSE); b.tube(steel, [[x - 0.011, 0.525, 0.0245], [x - 0.008, 0.503, 0.0245], [x + 0.008, 0.503, 0.0245], [x + 0.011, 0.525, 0.0245]], 0.0011, { segments: 4 }); }
  if (crayon) for (const [i, color] of ['#3f9f47', '#f08a24', '#f6c831', '#d63a2c', '#6db3e2'].entries()) { const l = 0.05 + 0.012 * ((i * 3) % 4), wax = p.paint({ finish: 'plastic', color }); b.along([-0.2 + i * 0.077, 0.0045, 0.047 - (i % 2) * 0.011], [-0.2 + i * 0.077 + l, 0.0045, 0.043 - (i % 3) * 0.009], (k) => { b.cylinder(wax, [0, 0, 0], [0, k, 0], 0.0045, { segments: 7 }); b.cylinder(wax, [0, k, 0], [0, k + 0.007, 0], 0.0035, { top: 0.0012, segments: 7 }); }); }
  else {
    b.along([-0.06, 0.004, 0.046], [0.11, 0.004, 0.035], (k) => { b.cylinder(p.paint({ finish: 'gloss', color: '#2f5a48' }), [0, 0, 0], [0, k - 0.018, 0], 0.0037, { segments: 6 }); b.cylinder(p.paint({ finish: 'pine' }), [0, k - 0.018, 0], [0, k - 0.004, 0], 0.0035, { top: 0.001, segments: 6 }); });
    b.box(p.paint({ finish: 'plastic', color: '#ded8cf' }), [0.16, 0, 0.034], [0.196, 0.011, 0.053], { bevel: 0.003, ...LOOSE });
  }
}

function easel(p: Piece): void {
  const { b, h, palette } = p, wood = p.paint(timber(p)), top = h - 0.02, rack = 0.46, lean = (y: number): number => 0.15 - 0.17 * y / top, brass = p.paint({ finish: 'brass' });
  mirror((s) => leg(b, wood, [s * 0.265, 0, lean(0)], [s * 0.05, top, lean(top)], 0.02, 0.036, { caps: true }));
  leg(b, wood, [0, 0, -0.24], [0, top - 0.06, lean(top) - 0.022], 0.036, 0.018); bar(b, wood, [-0.2, 0.2, lean(0.2) - 0.014], [0.2, 0.2, lean(0.2) - 0.014], 0.016, 0.03);
  bar(b, wood, [0, rack - 0.12, lean(rack) + 0.004], [0, top + 0.015, lean(top) + 0.012], 0.034, 0.016);
  b.cylinder(brass, [-0.07, top - 0.06, lean(top) - 0.012], [0.07, top - 0.06, lean(top) - 0.012], 0.004, { segments: 6 });
  // The ledge carries the canvas; a sprung clamp holds its top edge.
  const pitch = -Math.atan(0.17 / top) * 180 / Math.PI, picture = p.item.picture as Sketch | undefined, sheet = picture === 'dragon' || picture === 'fern' ? picture : null;
  b.place([0, rack, lean(rack) + 0.012], 0, () => {
    b.box(wood, [-0.29, -0.022, 0], [0.29, 0, 0.066], { bevel: 0.003, bake: false }); b.box(wood, [-0.29, 0, 0.058], [0.29, 0.016, 0.066], { bevel: 0.002, ...LOOSE });
    b.box(wood, [-0.03, 0.562, -0.004], [0.03, 0.592, 0.036], { bevel: 0.003, ...LOOSE }); b.cylinder(brass, [0, 0.577, 0.036], [0, 0.577, 0.05], 0.0075, { segments: 8 });
    if (sheet) { drawing(p, sheet); return; }
    const canvas = p.paint({ finish: 'canvas', color: '#efe9db' }), slat = p.paint({ finish: 'pine' });
    b.box(canvas, [-0.25, 0.001, 0.008], [0.25, 0.561, 0.027], { bevel: 0.002, skip: ['N'], bake: false }); b.quad(canvas, [0.25, 0.001, 0.022], [-0.5, 0, 0], [0, 0.56, 0], { bake: false });
    for (const [x0, y0, x1, y1] of [[-0.248, 0.003, 0.248, 0.041], [-0.248, 0.521, 0.248, 0.559], [-0.248, 0.041, -0.21, 0.521], [0.21, 0.041, 0.248, 0.521], [-0.21, 0.264, 0.21, 0.298]] as const) b.box(slat, [x0, y0, 0.009], [x1, y1, 0.021], LOOSE);
    b.quad(p.print(picture ?? 'landscape', ['#efe6d2', palette.accent, '#c98f5a', '#3f5a63', '#e9c98d'], 0.5 / 0.56, 'canvas'), [-0.248, 0.003, 0.0276], [0.496, 0, 0], [0, 0.556, 0], { bake: false, unitUv: true });
    for (const [x, color] of [[-0.24, '#c65b4e'], [-0.205, '#d9a441'], [-0.17, '#4f7ea3']] as const) { b.lathe(p.paint({ finish: 'porcelain', color: '#f2eee4' }), [x, 0, 0.0425], [[0.0125, 0], [0.0135, 0.003], [0.0135, 0.026], [0.012, 0.0265], [0.0115, 0.022]], 10, 40); b.lathe(p.paint({ finish: 'gloss', color }), [x, 0.022, 0.0425], [[0.0118, 0], [0, 0.001]], 10); }
    for (let i = 0; i < 3; i++) b.along([0.08 + i * 0.03, 0.006, 0.05], [0.24, 0.007 + i * 0.002, 0.036 + i * 0.008], (l) => { b.cylinder(p.paint({ finish: 'pine' }), [0, 0, 0], [0, l - 0.04, 0], 0.0028, { segments: 5 }); b.cylinder(p.paint({ finish: 'brass' }), [0, l - 0.04, 0], [0, l - 0.022, 0], 0.0034, { segments: 6 }); b.cylinder(p.paint({ finish: 'fur', color: '#5a4230' }), [0, l - 0.022, 0], [0, l, 0], 0.0036, { top: 0.0012, segments: 6 }); });
  }, { pitch });
}

function exerciseBike(p: Piece): void {
  const { b, palette } = p, frame = p.paint(p.item.color ? { finish: 'gloss', color: p.item.color } : { finish: 'gloss', color: '#24272a' }), rubber = p.paint({ finish: 'rubber', color: '#1e1f20' }), chrome = p.paint({ finish: 'chrome' }), hub: Vec3 = [0, 0.33, 0.28], crank: Vec3 = [0, 0.34, -0.05], pad1 = p.paint({ finish: 'leather', color: '#222120' });
  for (const [z, w] of [[-0.44, 0.24], [0.44, 0.26]] as const) { b.cylinder(frame, [-w, 0.055, z], [w, 0.055, z], 0.028, { segments: 12 }); mirror((s) => { b.cylinder(rubber, [s * (w - 0.004), 0.055, z], [s * (w + 0.018), 0.055, z], 0.031, { segments: 12 }); b.cylinder(rubber, [s * (w - 0.04), 0, z], [s * (w - 0.04), 0.04, z], 0.018, { segments: 8 }); }); }
  bar(b, frame, [0, 0.07, -0.44], [0, 0.34, -0.06], 0.045, 0.06, { bevel: 0.01 }); bar(b, frame, [0, 0.075, 0.44], [0, 0.12, -0.36], 0.04, 0.045, { bevel: 0.01 });
  bar(b, frame, [0, 0.28, -0.12], [0, 0.78, -0.25], 0.045, 0.055, { bevel: 0.01 }); bar(b, frame, [0, 0.36, -0.1], [0, 0.74, 0.3], 0.045, 0.06, { bevel: 0.012 });
  mirror((s) => { bar(b, frame, [s * 0.052, 0.07, 0.44], [s * 0.05, 0.74, 0.31], 0.016, 0.05, { bevel: 0.004 }); });
  // Flywheel with a heavy polished rim.
  b.place(hub, 0, () => { b.lathe(chrome, [0, -0.012, 0], [[0.19, 0.002], [0.232, 0], [0.238, 0.005], [0.238, 0.019], [0.232, 0.024], [0.19, 0.022]], 36, 40); b.lathe(p.paint({ finish: 'gloss', color: '#3a3d40' }), [0, -0.006, 0], [[0, 0], [0.19, 0], [0.19, 0.012], [0, 0.012]], 36, 30); b.cylinder(frame, [0, -0.05, 0], [0, 0.05, 0], 0.022, { segments: 12 }); }, { roll: 90 });
  // Belt guard, cranks and pedals.
  const guard = Array.from({ length: 22 }, (_, i): Vec2 => { const a = i / 22 * TAU, back = Math.cos(a) < 0, r = back ? 0.105 : 0.06; return [Math.cos(a) * r + (back ? crank[2] : hub[2]), Math.sin(a) * r + (back ? crank[1] : hub[1])]; });
  b.place([0.034, 0, 0], 0, () => b.prism(frame, guard.map(([z, y]): Vec2 => [-y, z]), 0, 0.022, { bake: false }), { roll: -90 });
  mirror((s) => {
    const foot: Vec3 = [s * 0.105, crank[1] - s * 0.15, crank[2] + s * 0.07];
    b.cylinder(chrome, [0, crank[1], crank[2]], [s * 0.085, crank[1], crank[2]], 0.012, { segments: 10 }); bar(b, chrome, [s * 0.08, crank[1], crank[2]], [s * 0.08, foot[1], foot[2]], 0.012, 0.024, { bevel: 0.004 });
    b.box(rubber, [foot[0] + s * 0.01 - 0.045 * (s > 0 ? 0 : 1) - (s > 0 ? 0 : 0.045), foot[1] - 0.012, foot[2] - 0.045], [foot[0] + s * 0.01 + 0.09 - 0.09 * (s > 0 ? 0 : 1), foot[1] + 0.012, foot[2] + 0.045], { bevel: 0.004, ...LOOSE });
    b.cylinder(chrome, [s * 0.078, foot[1], foot[2]], [s * 0.125, foot[1], foot[2]], 0.0065, { segments: 8 });
    b.tube(pad1, [[foot[0] + s * 0.012, foot[1], foot[2] + 0.04], [foot[0] + s * 0.03, foot[1] + 0.055, foot[2] + 0.028], [foot[0] + s * 0.075, foot[1] + 0.055, foot[2] + 0.028], [foot[0] + s * 0.092, foot[1], foot[2] + 0.04]], 0.006, { segments: 5, caps: false, smooth: 2 });
  });
  // Seat post, saddle, bars and a small display.
  b.cylinder(chrome, [0, 0.74, -0.24], [0, 0.9, -0.28], 0.016, { segments: 10 }); bar(b, chrome, [0, 0.9, -0.36], [0, 0.9, -0.2], 0.026, 0.014); saddle(p, [0, 0.912, -0.29], pad1, 1.1);
  b.cylinder(chrome, [0, 0.7, 0.3], [0, 0.96, 0.33], 0.018, { segments: 10 }); bar(b, chrome, [0, 0.965, 0.26], [0, 0.965, 0.4], 0.03, 0.016);
  b.tube(frame, [[-0.2, 1.04, 0.5], [-0.215, 0.99, 0.4], [-0.2, 0.98, 0.31], [0, 0.985, 0.3], [0.2, 0.98, 0.31], [0.215, 0.99, 0.4], [0.2, 1.04, 0.5]], 0.0135, { segments: 9, smooth: 4 });
  mirror((s) => { b.tube(rubber, [[s * 0.203, 1.035, 0.49], [s * 0.214, 0.998, 0.42], [s * 0.212, 0.984, 0.36]], 0.0165, { segments: 9, smooth: 3 }); });
  b.cylinder(frame, [0, 0.965, 0.36], [0, 1.04, 0.37], 0.011, { segments: 8 });
  b.place([0, 1.0, 0.34], 180, () => { b.box(p.paint({ finish: 'plastic', color: '#1b1d1f' }), [-0.075, 0, -0.012], [0.075, 0.1, 0.008], { bevel: 0.006, ...LOOSE }); b.quad(p.paint({ finish: 'gloss', color: '#0d1a20' }), [-0.066, 0.01, 0.0085], [0.132, 0, 0], [0, 0.08, 0], { bake: false }); }, { pitch: -28 });
  b.lathe(p.paint({ finish: 'plastic', color: blend(palette.accent, '#dfe7e8', 0.4) }), [0, 0.5, 0.115], [[0, 0], [0.031, 0], [0.034, 0.006], [0.034, 0.06], [0.03, 0.075], [0.034, 0.09], [0.034, 0.145], [0.02, 0.165], [0.014, 0.17], [0.014, 0.19], [0, 0.192]], 12, 45);
}

/** A saddle pointing along +Z, its rails at `at`. */
export function saddle(p: Piece, at: Vec3, hide: Brush, k = 1): void {
  p.b.place(at, 0, () => limb(p.b, hide, [{ at: [0, 0.034 * k, -0.115 * k], wide: 0.06 * k, deep: 0.018 * k }, { at: [0, 0.036 * k, -0.075 * k], wide: 0.078 * k, deep: 0.027 * k }, { at: [0, 0.031 * k, -0.01 * k], wide: 0.05 * k, deep: 0.026 * k }, { at: [0, 0.031 * k, 0.06 * k], wide: 0.024 * k, deep: 0.022 * k }, { at: [0, 0.028 * k, 0.13 * k], wide: 0.018 * k, deep: 0.017 * k }], { segments: 12 }));
}

function weightBench(p: Piece): void {
  const { b, w } = p, steel = p.paint({ finish: 'gloss', color: '#2a2d30' }), chrome = p.paint({ finish: 'chrome' }), hide = p.paint(p.own('leather', '#262322')), rubber = p.paint({ finish: 'rubber', color: '#1c1d1e' }), post = (from: Vec3, to: Vec3, wide = 0.05, thick = 0.05): void => bar(b, steel, from, to, wide, thick, { bevel: 0.006 });
  cushion(b, hide, [-0.14, 0.395, -0.62], [0.14, 0.455, 0.5], { radius: 0.024, corner: 0.05, crown: 0.006, piping: hide, whole: true });
  post([0, 0.37, -0.45], [0, 0.37, 0.42], 0.06, 0.04); post([0, 0.03, -0.45], [0, 0.03, 0.52], 0.05, 0.045); post([0, 0.04, 0.36], [0, 0.36, 0.3]); post([-0.24, 0.026, 0.55], [0.24, 0.026, 0.55]);
  mirror((s) => {
    const x = s * 0.45;
    post([x, 0.03, -0.72 + 0.04], [x, 0.03, -0.2]); post([x, 0.05, -0.5], [x, 1.12, -0.5]); b.box(rubber, [x - 0.03, 0, -0.7], [x + 0.03, 0.012, -0.64], LOOSE); b.box(rubber, [x - 0.03, 0, -0.24], [x + 0.03, 0.012, -0.19], LOOSE);
    // Cups that hold the bar, and safety pins below them.
    b.box(steel, [x - 0.03, 0.95, -0.475], [x + 0.03, 0.968, -0.405], { bevel: 0.003, ...LOOSE }); b.box(steel, [x - 0.03, 0.968, -0.417], [x + 0.03, 1.0, -0.405], { bevel: 0.003, ...LOOSE }); b.cylinder(chrome, [x, 0.74, -0.47], [x, 0.74, -0.28], 0.012, { segments: 8 });
    for (const y of [0.3, 0.5, 0.62, 0.86, 1.05]) b.polygon(rubber, ring([x, y, -0.4745], 0.009, [1, 0, 0], [0, 1, 0], 8), { bake: false });
    // Plates: the big one outermost against the collar.
    const plateAt = (from: number, color: string, profile: readonly Vec2[]): void => b.place([s * from, 0.986, -0.443], 0, () => b.lathe(p.paint({ finish: 'rubber', color }), [0, 0, 0], profile, 26, 40), { roll: -90 * s });
    plateAt(0.512, '#26282a', [[0.036, 0], [0.095, 0], [0.106, 0.008], [0.161, 0.008], [0.169, 0], [0.186, 0], [0.19, 0.004], [0.19, 0.032], [0.186, 0.036], [0.13, 0.036]]); plateAt(0.55, p.palette.accent, [[0.14, 0], [0.14, 0.026], [0.136, 0.03], [0.124, 0.03], [0.119, 0.023], [0.078, 0.023], [0.07, 0.03], [0.026, 0.03]]);
    b.cylinder(chrome, [s * 0.5, 0.986, -0.443], [s * w / 2, 0.986, -0.443], 0.0245, { segments: 12 }); b.cylinder(chrome, [s * 0.494, 0.986, -0.443], [s * 0.508, 0.986, -0.443], 0.036, { segments: 14 }); b.cylinder(steel, [s * 0.582, 0.986, -0.443], [s * 0.606, 0.986, -0.443], 0.034, { segments: 12 });
  });
  post([-0.45, 0.28, -0.5], [0.45, 0.28, -0.5], 0.045, 0.045); b.cylinder(chrome, [-0.5, 0.986, -0.443], [0.5, 0.986, -0.443], 0.0142, { segments: 10, caps: false });
  // A pair of hexagonal dumbbells on the floor.
  for (const [x, z, a] of [[0.33, 0.33, 12], [0.36, 0.5, -8]] as const) b.place([x, 0.052, z], a, () => { b.cylinder(chrome, [-0.07, 0, 0], [0.07, 0, 0], 0.0145, { segments: 9, caps: false }); mirror((s) => b.place([s * 0.06, 0, 0], 0, () => b.cylinder(rubber, [0, 0, 0], [s * 0.07, 0, 0], 0.058, { segments: 6, bevel: 0.008 }))); });
}

function yogaMat(p: Piece): void {
  const { b, w, d } = p, mat = p.paint(p.own('rubber', p.palette.accent)), t = 0.005, r0 = 0.04, z1 = -d / 2 + r0 + 0.002, turns = 2.9, half = w / 2;
  b.box(mat, [-half, 0.0004, z1], [half, t, d / 2], { bake: false, skip: ['B', 'N'] });
  // Its far end is still curled up; the curl winds inward by a little more than the mat is thick.
  const on = (q: number, over: number): readonly [y: number, z: number] => { const a = q * turns * TAU, r = r0 - 0.0062 * q * turns - over; return [r0 - Math.cos(a) * r + 0.0004, z1 - Math.sin(a) * r]; }, n = 34;
  b.grid(mat, 1, n, (u, v) => { const [y, z] = on(v, t); return [(u - 0.5) * w, y, z]; }); b.grid(mat, 1, n, (u, v) => { const [y, z] = on(v, 0); return [(0.5 - u) * w, y, z]; });
  mirror((s) => b.grid(mat, 1, n, (u, v) => { const [y, z] = on(v, s > 0 ? u * t : (1 - u) * t); return [s * half, y, z]; }));
  b.box(p.paint({ finish: 'cork' }), [w / 2 - 0.2, t, d / 2 - 0.25], [w / 2 - 0.05, t + 0.075, d / 2 - 0.02], { bevel: 0.006, bake: false });
  b.place([-0.12, t, 0.35], 16, () => b.tube(p.paint({ finish: 'cotton', color: blend(p.palette.accent, '#f1e8d6', 0.6) }), Array.from({ length: 27 }, (_, i): Vec3 => { const a = i / 9 * TAU; return [Math.cos(a) * 0.045, 0.004 + i * 0.0006, Math.sin(a) * 0.03]; }), 0.0038, { segments: 5 }));
}

function petBed(p: Piece): void {
  const { b, w, d, palette } = p, cloth = p.paint(p.item.color ? { finish: 'boucle', color: p.item.color } : { finish: 'boucle', color: blend(palette.fabric2.color ?? '#b9a78e', '#e6d9c4', 0.3) }), seam = p.paint({ finish: 'cotton', color: blend(p.item.color ?? '#b9a78e', '#3a2e26', 0.35) }), a = w / 2 - 0.08, c = d / 2 - 0.08;
  // The bolster dips at the front, where the animal steps in.
  const low = (q: number): number => Math.exp(-((Math.sin(q) + 1) / 0.32)), at = (q: number, r = 1): Vec3 => { const k = 0.082 * (1 - 0.42 * low(q)); return [Math.cos(q) * a * r, k + 0.002, -Math.sin(q) * c * r]; }, n = 28;
  b.tube(cloth, Array.from({ length: n }, (_, i) => at(i / n * TAU)), 0.084, { segments: 12, closed: true, taper: (t) => (1 - 0.42 * low(t * TAU)) * (1 + 0.03 * Math.sin(t * TAU * 9)) });
  b.tube(seam, Array.from({ length: n }, (_, i) => { const q = i / n * TAU, k = 0.084 * (1 - 0.42 * low(q)); const o = at(q); return [o[0], o[1] + k * 1.02, o[2]] as Vec3; }), 0.004, { segments: 5, closed: true });
  cushion(b, p.paint({ finish: 'fur', color: '#e9dfcd' }), [-a - 0.01, 0, -c - 0.01], [a + 0.01, 0.076, c + 0.01], { radius: 0.03, corner: Math.min(a, c) * 0.98, crown: 0.02 });
  const bone = p.paint({ finish: 'rubber', color: '#d98f6a' });
  b.place([0.08, 0.099, 0.05], 28, () => { b.cylinder(bone, [-0.04, 0, 0], [0.04, 0, 0], 0.0105, { segments: 8, caps: false }); mirror((s) => { for (const z of [1, -1]) b.ellipsoid(bone, [s * 0.046, 0, z * 0.0115], [0.0155, 0.0135, 0.0145], { segments: 8 }); }); });
}

function workbench(p: Piece): void {
  const { b, w, d, palette } = p, top = p.paint(p.item.color ? { finish: 'hardwood', color: blend(p.item.color, '#b98d5c', 0.35) } : { finish: 'hardwood' }), frame = p.paint(p.item.color ? { finish: 'pine', color: p.item.color } : { finish: 'pine' }), ply = p.paint({ finish: 'plywood' }), steel = p.paint({ finish: 'gloss', color: '#3b4a52' }), a = w / 2, c = d / 2, y = 0.9;
  b.box(top, [-a, y - 0.055, -c + 0.03], [a, y, c], { bevel: 0.005 });
  for (const sx of [1, -1]) for (const z of [-c + 0.1, c - 0.09]) b.box(frame, [sx * (a - 0.1) - 0.042, 0, z - 0.042], [sx * (a - 0.1) + 0.042, y - 0.055, z + 0.042], { bevel: 0.005, upright: true });
  for (const z of [-c + 0.1, c - 0.09]) { b.box(frame, [-a + 0.142, y - 0.155, z - 0.018], [a - 0.142, y - 0.055, z + 0.018], { bevel: 0.003, bake: false }); b.box(frame, [-a + 0.142, 0.13, z - 0.018], [a - 0.142, 0.2, z + 0.018], { bevel: 0.003 }); }
  mirror((s) => { for (const [y0, y1] of [[y - 0.155, y - 0.055], [0.13, 0.2]] as const) b.box(frame, [s * (a - 0.1) - 0.018, y0, -c + 0.142], [s * (a - 0.1) + 0.018, y1, c - 0.132], { bevel: 0.003 }); });
  for (const [i, z] of spread(-c + 0.13, c - 0.12, 5).entries()) b.box(frame, [-a + 0.07 + 0.002 * i, 0.2, z - 0.05], [a - 0.07 - 0.001 * i, 0.22, z + 0.05], { bevel: 0.002, occlude: false });
  // Drawers under the left half.
  b.box(frame, [-a + 0.15, y - 0.3, -c + 0.15], [-0.08, y - 0.055, c - 0.13], { bevel: 0.003 });
  for (const [y0, y1] of [[y - 0.292, y - 0.182], [y - 0.176, y - 0.066]] as const) { b.box(ply, [-a + 0.158, y0, c - 0.13], [-0.088, y1, c - 0.112], { bevel: 0.002, ...LOOSE }); const m = (-a + 0.158 - 0.088) / 2; b.tube(p.paint(palette.metal), [[m - 0.05, (y0 + y1) / 2, c - 0.112], [m - 0.05, (y0 + y1) / 2, c - 0.09], [m + 0.05, (y0 + y1) / 2, c - 0.09], [m + 0.05, (y0 + y1) / 2, c - 0.112]], 0.0045, { segments: 6 }); }
  // Vise on the right: a guided jaw, its screw and handle.
  const vx = a - 0.32;
  b.box(top, [vx - 0.12, y - 0.15, c + 0.03], [vx + 0.12, y - 0.003, c + 0.062], { bevel: 0.006, bake: false }); b.box(top, [vx - 0.12, y - 0.15, c - 0.002], [vx + 0.12, y - 0.056, c + 0.012], { bevel: 0.004, bake: false });
  b.cylinder(p.paint({ finish: 'brushedSteel' }), [vx, y - 0.1, c - 0.05], [vx, y - 0.1, c + 0.11], 0.0135, { segments: 10 }); mirror((s) => b.cylinder(p.paint({ finish: 'brushedSteel' }), [vx + s * 0.075, y - 0.1, c - 0.05], [vx + s * 0.075, y - 0.1, c + 0.06], 0.008, { segments: 8, caps: false }));
  b.cylinder(steel, [vx, y - 0.1, c + 0.062], [vx, y - 0.1, c + 0.098], 0.022, { segments: 12 }); b.cylinder(p.paint({ finish: 'brushedSteel' }), [vx - 0.06, y - 0.17, c + 0.086], [vx + 0.075, y - 0.012, c + 0.086], 0.0065, { segments: 7 });
  // Asked for lower than its tool wall, it is a bench alone, for a place under a window.
  if (p.h < y + 0.35) return;
  // Tool wall: plywood with beveled rails.
  const back = -c + 0.012, high = p.h - 0.005, low = y + 0.045, front = back + 0.018;
  b.box(ply, [-a, y - 0.05, back - 0.012], [a, high, front - 0.004], { bevel: 0.002, occlude: false }); mirror((s) => b.box(frame, [s * (a - 0.06) - 0.03, 0.5, back - 0.012], [s * (a - 0.06) + 0.03, high, back], LOOSE));
  const rails = [0.2, 0.42, 0.64, 0.86].map((t) => low + (high - low) * t);
  for (const r of rails) b.box(frame, [-a + 0.02, r - 0.03, front - 0.004], [a - 0.02, r + 0.03, front + 0.012], { bevel: 0.003, ...LOOSE });
  const z = front + 0.012, L = (k: number): number => -a + w * k;
  saw(p, { at: [L(0.1), rails[3]! - 0.02, z], turn: -6 }); level(p, { at: [L(0.7), rails[3]!, z] });
  hammer(p, { at: [L(0.1), rails[2]!, z] }); hammer(p, { at: [L(0.19), rails[2]! - 0.004, z] }); square(p, { at: [L(0.27), rails[2]! + 0.02, z] });
  for (let i = 0; i < 5; i++) chisel(p, { at: [L(0.45) + i * 0.045, rails[2]! - 0.035, z] }, 0.008 + i * 0.006);
  for (let i = 0; i < 4; i++) spanner(p, { at: [L(0.66) + i * 0.052, rails[2]! + 0.015, z] }, 0.21 - i * 0.03);
  pliers(p, { at: [L(0.84), rails[2]!, z] }); pliers(p, { at: [L(0.9), rails[2]!, z] }); coil(p, { at: [L(0.94), rails[3]! + 0.03, z] }, 0.08, '#c9b083');
  for (let i = 0; i < 5; i++) screwdriver(p, { at: [L(0.09) + i * 0.05, rails[0]! + 0.03, z], turn: 180 }, 0.17 + 0.02 * (i % 3));
  // A shelf of tins and jars.
  b.box(frame, [L(0.42), rails[1]! - 0.03, z], [L(0.97), rails[1]! - 0.012, z + 0.115], { bevel: 0.002, ...LOOSE });
  const colors = ['#4f7ea3', '#c65b4e', '#5f8f6b', '#d9a441', '#8d8378']; let x = L(0.45);
  for (let i = 0; i < 6; i++) { const r = between(p, 0.032, 0.045); x += r; tin(p, [x, rails[1]! - 0.012, z + 0.056], r, between(p, 0.085, 0.13), colors[i % 5]!); x += r + between(p, 0.012, 0.05); if (x > L(0.92)) break; }
  // Work in progress.
  plane(p, [L(0.44), y, -0.02], 14); b.place([L(0.3), y, 0.1], -4, () => b.box(p.paint({ finish: 'cherry' }), [-0.3, 0, -0.06], [0.3, 0.024, 0.06], { bevel: 0.002, bake: false }));
  for (let i = 0; i < 6; i++) { const q = i * 2.1, o: Vec3 = [L(0.48) + Math.sin(q) * 0.12, y + 0.011, 0.12 + Math.cos(q) * 0.07]; b.grid(p.paint({ finish: 'pine', color: '#dcb47c' }, 'thin'), 1, 9, (u, t) => { const k = t * 8.5; return add(o, [Math.cos(k * 0.95) * 0.011 + (u - 0.5) * 0.004, Math.sin(k * 0.95) * 0.0095, k * 0.0012 + (u - 0.5) * 0.017]); }); }
  for (const [k, z0, s, color] of [[0.16, -0.02, 0.17, '#9a2f27'], [0.75, 0.0, 0.2, '#39484f']] as const) toolbox(p, [L(k), 0.22, z0], s, color);
  tin(p, [L(0.52), 0.22, 0.04], 0.088, 0.19, '#4f7ea3'); tin(p, [L(0.41), 0.22, -0.04], 0.088, 0.19, '#d9a441');
}
/** A folded-steel tool box with a tray handle; `s` is half its length. */
function toolbox(p: Piece, at: Vec3, s: number, color: string): void {
  const { b } = p, red = p.paint({ finish: 'gloss', color }), steel = p.paint({ finish: 'brushedSteel' });
  b.place(at, jitter(p, 8), () => {
    b.box(red, [-s, 0, -0.1], [s, 0.15, 0.1], { bevel: 0.006, bake: false }); b.prism(red, [[-s, -0.1], [s, -0.1], [s, 0.1], [-s, 0.1]], 0.152, 0.17, { bake: false }); b.box(red, [-s * 0.92, 0.17, -0.06], [s * 0.92, 0.2, 0.06], { bevel: 0.012, ...LOOSE });
    for (const x of [-s * 0.55, s * 0.55]) b.box(steel, [x - 0.014, 0.125, 0.1], [x + 0.014, 0.172, 0.107], LOOSE);
    b.tube(steel, [[-s * 0.45, 0.2, 0], [-s * 0.42, 0.235, 0], [s * 0.42, 0.235, 0], [s * 0.45, 0.2, 0]], 0.0065, { segments: 7 });
  });
}

function pottingBench(p: Piece): void {
  const { b, w, d, h } = p, wood = p.paint({ finish: 'pine', color: p.item.color ?? '#b98a5a' }), a = w / 2, c = d / 2, y = 0.88, zinc = p.paint({ finish: 'brushedSteel', color: '#a9adab' }), clay = (): string => varied(p, '#b5663f', 0.1);
  for (const [i, z] of spread(-c + 0.05, c - 0.045, 5).entries()) b.box(wood, [-a, y - 0.024, z - 0.043], [a, y + 0.001 * (i % 2), z + 0.043], { bevel: 0.003, occlude: i === 0 });
  b.occluder([-a, y - 0.02, -c], [a, y, c]);
  mirror((s) => {
    b.box(wood, [s * (a - 0.035) - 0.026, 0, c - 0.075], [s * (a - 0.035) + 0.026, y - 0.024, c - 0.023], { bevel: 0.004, upright: true }); b.box(wood, [s * (a - 0.035) - 0.026, 0, -c], [s * (a - 0.035) + 0.026, h - 0.02, -c + 0.045], { bevel: 0.004, upright: true });
    b.box(wood, [s * (a - 0.035) - 0.012, y - 0.1, -c + 0.045], [s * (a - 0.035) + 0.012, y - 0.024, c - 0.075], LOOSE); b.box(wood, [s * (a - 0.035) - 0.012, 0.2, -c + 0.045], [s * (a - 0.035) + 0.012, 0.25, c - 0.075], LOOSE);
  });
  b.box(wood, [-a + 0.06, y - 0.1, c - 0.06], [a - 0.06, y - 0.024, c - 0.04], { bevel: 0.002, ...LOOSE });
  for (const z of spread(-c + 0.09, c - 0.08, 4)) b.box(wood, [-a + 0.01, 0.25, z - 0.044], [a - 0.01, 0.268, z + 0.044], { bevel: 0.002, occlude: false });
  for (const q of [y + 0.075, y + 0.17, y + 0.265]) b.box(wood, [-a, q - 0.04, -c + 0.045], [a, q + 0.04, -c + 0.06], { bevel: 0.003, ...LOOSE });
  b.box(wood, [-a, 1.2, -c + 0.045], [a, 1.218, -c + 0.19], { bevel: 0.003 }); b.box(wood, [-a, h - 0.075, -c + 0.045], [a, h - 0.02, -c + 0.062], { bevel: 0.003, ...LOOSE });
  b.box(zinc, [-a + 0.05, y, -c + 0.1], [a * 0.1, y + 0.004, c - 0.03], LOOSE);
  // Pots with seedlings, a stack of empty ones, soil, trowel, gloves and a can.
  const green = greens(p, '#6f9a45', 4), stem = p.paint({ finish: 'leaf', color: '#7f9a58' }, 'thin');
  const seedling = (at: Vec3, r: number, tall: number): void => { const base = pot(p, { r, h: r * 1.75, at, forms: ['clay'], saucer: false, segments: 14 }); for (let i = 0; i < 5; i++) { const q = i * 2.4, o: Vec3 = [at[0], base.y, at[2]]; b.tube(stem, [o, add(o, around(q, 0.012, tall * 0.7))], 0.0016, { segments: 5, caps: false }); blade(b, green[i % 4]!, { at: add(o, around(q, 0.012, tall * 0.7)), heading: q, tilt: 0.7, length: tall * 0.75, width: tall * 0.4, shape: SHAPES.oval, droop: 0.6, fold: 0.2, rows: 3, depth: 0.8 }); } };
  for (const [i, x] of [-0.48, -0.33, -0.19, -0.05, 0.1].entries()) seedling([x * w / 1.2, 1.218, -c + 0.118], 0.045 + 0.006 * (i % 3), between(p, 0.05, 0.09));
  seedling([-0.42, y + 0.004, 0.03], 0.07, 0.1); seedling([-0.25, y + 0.004, -0.02], 0.06, 0.08);
  const empty = p.paint({ finish: 'plaster', color: clay() }); b.place([0.33, 1.218, -c + 0.118], 0, () => { for (let i = 0; i < 4; i++) b.lathe(empty, [0, i * 0.018, 0], [[0.036, 0], [0.05, 0.066], [0.056, 0.066], [0.057, 0.086], [0.05, 0.086], [0.047, 0.07]], 14, 40); });
  b.place([0.34, y, -0.02], 12, () => { const sack = p.paint({ finish: 'canvas', color: '#b79f78' }); limb(b, sack, [{ at: [0, 0.02, 0], wide: 0.13, deep: 0.09 }, { at: [0, 0.1, 0], wide: 0.135, deep: 0.095 }, { at: [0.005, 0.2, 0], wide: 0.12, deep: 0.075 }], { segments: 12, square: 0.75, dome: 0.15 }); b.ellipsoid(p.paint({ finish: 'soil' }), [0.005, 0.205, 0], [0.1, 0.03, 0.06], { segments: 10, from: 0.5 }); });
  b.place([-0.02, y + 0.012, 0.13], 64, () => { b.lathe(p.paint({ finish: 'pine', color: '#b77b43' }), [0, 0, 0], [[0, 0], [0.012, 0.004], [0.0145, 0.05], [0.0105, 0.1], [0.008, 0.115]], 9, 50); b.cylinder(zinc, [0, 0.11, 0], [0, 0.15, 0], 0.005, { segments: 6 }); b.grid(p.paint({ finish: 'brushedSteel' }, 'thin'), 5, 5, (u, v) => { const s = u * 2 - 1; return [s * 0.035 * Math.min(1, Math.sin(Math.PI * (0.18 + v * 0.8)) * 1.2), 0.145 + v * 0.14, 0.014 * (1 - s * s) - 0.008]; }); }, { pitch: 90 });
  b.place([0.1, 0.268, 0.0], 30, () => { const can = p.paint({ finish: 'gloss', color: '#5a7f77' }); b.lathe(can, [0, 0, 0], [[0.085, 0], [0.09, 0.005], [0.092, 0.17], [0.08, 0.2], [0.076, 0.2], [0.074, 0.19]], 18, 40); b.tube(can, [[0.08, 0.05, 0], [0.17, 0.12, 0], [0.24, 0.215, 0]], 0.012, { segments: 8, taper: (t) => 1 - 0.35 * t }); b.lathe(can, [0.243, 0.215, 0], [[0.008, 0], [0.026, 0.02], [0, 0.026]], 10); b.tube(can, [[-0.085, 0.05, 0], [-0.15, 0.11, 0], [-0.12, 0.21, 0], [0, 0.275, 0], [0.072, 0.19, 0]], 0.007, { segments: 6, smooth: 3 }); });
  b.place([-0.33, 0.268, 0], 0, () => { b.box(wood, [-0.17, 0, -0.12], [0.17, 0.13, 0.12], { bevel: 0.004, skip: ['T'], bake: false }); b.quad(p.paint({ finish: 'soil' }), [-0.165, 0.115, 0.115], [0.33, 0, 0], [0, 0, -0.23]); });
  spade(p, [a - 0.14, 0, c + 0.12], [a - 0.1, 1.2, c - 0.02]);
}

/** Right half of an acoustic guitar's outline from tail to neck: [half width, height]. */
const BOUT: readonly Vec2[] = [[0, 0], [0.1, 0.006], [0.17, 0.05], [0.196, 0.125], [0.182, 0.2], [0.139, 0.262], [0.124, 0.305], [0.136, 0.365], [0.142, 0.41], [0.118, 0.462], [0.06, 0.486], [0, 0.488]];

function guitarStand(p: Piece): void {
  const { b, h } = p, metal = p.paint({ finish: 'gloss', color: '#1d1e20' }), foam = p.paint({ finish: 'rubber', color: '#262626' }), back = p.paint({ finish: 'gloss', color: '#7a4426' }), face = p.paint({ finish: 'pine', color: p.item.color ?? '#d9a35f' }), dark = p.paint({ finish: 'gloss', color: '#2a1a12' }), ivory = p.paint({ finish: 'gloss', color: '#efe6d0' }), steel = p.paint({ finish: 'chrome' });
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + Math.PI; b.tube(metal, [[0, 0.2, -0.05], add(around(a, 0.09, 0.09), [0, 0, -0.05]), add(around(a, 0.165, 0.012), [0, 0, -0.03])], 0.0075, { segments: 7, smooth: 2 }); b.cylinder(foam, add(around(a, 0.155, 0.012), [0, 0, -0.03]), add(around(a, 0.178, 0.012), [0, 0, -0.03]), 0.0115, { segments: 8 }); }
  b.cylinder(metal, [0, 0.1, -0.05], [0, 0.78, -0.105], 0.009, { segments: 8 }); b.cylinder(metal, [0, 0.13, -0.05], [0, 0.24, -0.06], 0.014, { segments: 10 });
  mirror((s) => { b.tube(metal, [[0, 0.2, -0.055], [s * 0.09, 0.19, -0.03], [s * 0.095, 0.185, 0.1], [s * 0.095, 0.205, 0.118]], 0.0065, { segments: 7 }); b.cylinder(foam, [s * 0.0945, 0.188, 0.0], [s * 0.095, 0.186, 0.1], 0.0115, { segments: 8 }); b.tube(foam, [[0, 0.775, -0.108], [s * 0.04, 0.782, -0.098], [s * 0.052, 0.785, -0.05]], 0.0095, { segments: 7 }); });
  b.place([0, 0.197, 0.048], 0, () => {
    const k = (h - 0.2) / 0.885, side = curve(BOUT.map(([x, y]): Vec3 => [x, y, 0]), 2), loop: Vec3[] = [...side, ...side.slice(1, -1).reverse().map(([x, y, z]): Vec3 => [-x, y, z])].map(([x, y]): Vec3 => [x * k, y * k, 0]), n = loop.length, deep = 0.098 * k;
    const wall = (y: number): number => deep * (0.86 + 0.14 * (1 - y / 0.49));
    b.grid(back, n, 1, (u, v) => { const i = Math.round(u * n) % n, q = loop[i]!; return [q[0], q[1], -wall(q[1]) * (1 - v)]; }, { closed: true });
    b.polygon(face, loop, { bake: false, upright: true, holes: [ring([0, 0.31 * k, 0], 0.05 * k, [1, 0, 0], [0, 1, 0], 16)] }); b.polygon(back, [...loop].reverse().map((q): Vec3 => [q[0], q[1], -wall(q[1])]), { bake: false });
    b.polygon(dark, ring([0, 0.31 * k, -0.02], 0.056 * k, [1, 0, 0], [0, 1, 0], 12), { bake: false });
    b.tube(ivory, loop, 0.0026, { segments: 5, closed: true }); b.tube(dark, ring([0, 0.31 * k, 0.0004], 0.0555 * k, [1, 0, 0], [0, 1, 0], 18), 0.0032, { segments: 5, closed: true });
    const s = (v: number): number => v * k, neck = 0.355, nut = 0.735;
    b.box(dark, [s(-0.056), s(0.118), 0], [s(0.056), s(0.142), 0.009], { bevel: 0.003, ...LOOSE }); b.box(ivory, [s(-0.036), s(0.131), 0.009], [s(0.036), s(0.134), 0.0115], LOOSE);
    b.box(dark, [s(-0.028), s(neck), 0.0005], [s(0.028), s(0.5), 0.0075], { bevel: 0.0015, ...LOOSE }); b.box(dark, [s(-0.0255), s(0.5), 0.0005], [s(0.0255), s(nut), 0.0075], { bevel: 0.0015, ...LOOSE });
    limb(b, back, [{ at: [0, s(0.47), -0.022], wide: s(0.03), deep: 0.03 }, { at: [0, s(0.52), -0.008], wide: s(0.026), deep: 0.0125 }, { at: [0, s(0.72), -0.006], wide: s(0.023), deep: 0.0105 }, { at: [0, s(0.745), -0.006], wide: s(0.026), deep: 0.009 }], { segments: 8, dome: 0.2 });
    for (let i = 1; i < 15; i++) { const y = nut - (nut - 0.131) * (1 - Math.pow(2, -i / 12)); if (y > neck + 0.004) b.quad(steel, [s(-0.025), s(y) - 0.0009, 0.0082], [s(0.05), 0, 0], [0, 0.0018, 0], { bake: false }); }
    for (const f of [3, 5, 7, 9]) { const y = nut - (nut - 0.131) * (1 - Math.pow(2, -(f - 0.5) / 12)); b.polygon(ivory, ring([0, s(y), 0.0079], 0.003, [1, 0, 0], [0, 1, 0], 7), { bake: false }); }
    b.place([0, s(nut), 0], 0, () => {
      b.box(ivory, [s(-0.0255), -0.002, 0.002], [s(0.0255), 0.003, 0.0095], LOOSE); b.box(back, [s(-0.034), 0.003, -0.013], [s(0.034), s(0.15), 0.002], { bevel: 0.004, ...LOOSE });
      mirror((q) => { for (let i = 0; i < 3; i++) { const y = s(0.032 + i * 0.042); b.cylinder(steel, [q * s(0.02), y, 0.002], [q * s(0.02), y, 0.011], 0.003, { segments: 6 }); b.cylinder(steel, [q * s(0.032), y, -0.006], [q * s(0.046), y, -0.006], 0.002, { segments: 5, caps: false }); b.box(ivory, [q * s(0.053) - 0.0075, y - 0.0065, -0.009], [q * s(0.053) + 0.0075, y + 0.0065, -0.003], { bevel: 0.0024, ...LOOSE }); } });
    }, { pitch: -13 });
    for (let i = 0; i < 6; i++) { const x = (i - 2.5) / 2.5; b.along([x * s(0.026), s(0.133), 0.0122], [x * s(0.0205), s(nut), 0.0098], (l) => b.box(i < 3 ? p.paint({ finish: 'bronze', color: '#b08a55' }) : steel, [-0.0011, 0, -0.0006], [0.0011, l, 0.0006], { ...LOOSE, skip: ['T', 'B', 'N'] })); }
  }, { pitch: -10 });
}

/** A shell with hoops, heads and lugs around +Y from `at`, tipped by `pitch`. */
function drum(p: Piece, at: Vec3, r: number, deep: number, shell: Brush, { turn = 0, pitch = 0, lugs = 6, head = '#f0ece1', legs }: { turn?: number; pitch?: number; lugs?: number; head?: string; legs?: number } = {}): void {
  const { b } = p, chrome = p.paint({ finish: 'chrome' }), skin = p.paint({ finish: 'plastic', color: head });
  b.place(at, turn, () => {
    const n = r > 0.15 ? 26 : 20;
    b.lathe(shell, [0, 0, 0], [[r, 0.006], [r, deep - 0.006]], n);
    for (const [y, s] of [[0, -1], [deep, 1]] as const) b.lathe(chrome, [0, y, 0], ([[r + 0.0105, -0.011 * s], [r + 0.0105, 0.009 * s], [r + 0.0025, 0.011 * s]] as Vec2[]).sort((q, o) => (q[1] - o[1]) || 0), n, 40);
    b.polygon(skin, ring([0, deep + 0.005, 0], r + 0.003, [1, 0, 0], [0, 0, -1], n)); b.polygon(skin, ring([0, -0.005, 0], r + 0.003, [1, 0, 0], [0, 0, 1], n));
    for (let i = 0; i < lugs; i++) { const a = (i + 0.5) / lugs * TAU, d = (k: number, y: number): Vec3 => around(a, r + k, y); rod(b, chrome, d(0.0085, -0.006), d(0.0085, deep + 0.006), 0.0026, 5, false); b.place(d(0.0065, deep * 0.32), a * RAD, () => b.box(chrome, [-0.008, 0, -0.007], [0.008, deep * 0.36, 0.007], LOOSE)); }
    if (legs) for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.4; b.tube(chrome, [around(a, r + 0.017, deep * 0.55), around(a, r + 0.017, -legs * 0.55), around(a, r + 0.05, -legs + 0.008)], 0.006, { segments: 7 }); rod(b, p.paint({ finish: 'rubber', color: '#1c1c1c' }), around(a, r + 0.049, -legs + 0.022), around(a, r + 0.052, -legs), 0.0105, 7); b.box(chrome, add(around(a, r + 0.012, deep * 0.3), [-0.014, 0, -0.014]), add(around(a, r + 0.012, deep * 0.3), [0.014, 0.05, 0.014]), { bevel: 0.004, ...LOOSE }); }
  }, { pitch });
}
function cymbal(p: Piece, at: Vec3, r: number, turn: number, pitch: number, flip = false): void {
  const over: Vec2[] = [[r, 0], [r * 0.6, r * 0.045], [r * 0.23, r * 0.08], [r * 0.12, r * 0.15], [0.006, r * 0.165]], under: Vec2[] = [[r * 0.23, r * 0.074], [r, -0.0015]];
  p.b.place(at, turn, () => p.b.lathe(p.paint({ finish: 'brass', color: '#c9a452' }), [0, 0, 0], flip ? [...under, ...over].map(([x, y]): Vec2 => [x, -y]).reverse() : [...under, ...over], 26, 34), { pitch });
}
function drumKit(p: Piece): void {
  const { b, palette } = p, shell = p.paint(p.own('gloss', blend(palette.accent, '#3a1d1a', 0.35))), chrome = p.paint({ finish: 'chrome' }), rubber = p.paint({ finish: 'rubber', color: '#1c1c1c' });
  const tripod = (at: Vec3, top: number, foot = 0.16): void => { rod(b, chrome, [at[0], 0.07, at[2]], [at[0], top * 0.62, at[2]], 0.0115, 9); rod(b, chrome, [at[0], top * 0.6, at[2]], [at[0], top, at[2]], 0.0075, 8); b.cylinder(chrome, [at[0], top * 0.6 - 0.02, at[2]], [at[0], top * 0.6 + 0.02, at[2]], 0.017, { segments: 9 }); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + at[0] * 3, on = (r: number, y: number): Vec3 => add(around(a, r, y), [at[0], 0, at[2]]); b.tube(chrome, [[at[0], 0.24, at[2]], on(foot * 0.75, 0.05), on(foot, 0.012)], 0.0055, { segments: 6, caps: false }); rod(b, chrome, [at[0], 0.1, at[2]], on(foot * 0.6, 0.095), 0.004, 5, false); rod(b, rubber, on(foot - 0.01, 0.022), on(foot + 0.004, 0.0095), 0.011, 7); } };
  // The bass drum lies on its side, its front head toward the room.
  drum(p, [0, 0.232, 0.02], 0.21, 0.32, shell, { pitch: 90, lugs: 8, head: '#e8e2d3' });
  mirror((s) => { b.cylinder(chrome, [s * 0.17, 0.2, 0.26], [s * 0.255, 0.008, 0.34], 0.0065, { segments: 7 }); b.ellipsoid(rubber, [s * 0.255, 0.011, 0.34], [0.012, 0.011, 0.012], { segments: 7 }); });
  // Two rack toms on a post through the bass drum, floor tom, snare.
  b.cylinder(chrome, [0, 0.43, 0.2], [0, 0.6, 0.18], 0.013, { segments: 9 }); mirror((s) => b.tube(chrome, [[0, 0.58, 0.18], [s * 0.05, 0.605, 0.17], [s * 0.075, 0.575, 0.15]], 0.008, { segments: 7 }));
  drum(p, [-0.148, 0.5, 0.14], 0.127, 0.16, shell, { turn: 14, pitch: -20, lugs: 5 }); drum(p, [0.152, 0.49, 0.14], 0.14, 0.175, shell, { turn: -14, pitch: -20, lugs: 5 });
  drum(p, [0.4, 0.17, -0.12], 0.17, 0.28, shell, { legs: 0.17, lugs: 6 });
  drum(p, [-0.265, 0.475, -0.12], 0.165, 0.115, p.paint({ finish: 'chrome' }), { pitch: -5, lugs: 8 }); tripod([-0.265, 0, -0.12], 0.44, 0.15); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; b.tube(chrome, [[-0.265, 0.4, -0.12], add(around(a, 0.17, 0.46), [-0.265, 0, -0.12]), add(around(a, 0.178, 0.488), [-0.265, 0, -0.12])], 0.005, { segments: 6 }); }
  // Hi-hat, crash and ride.
  tripod([-0.46, 0, 0.02], 0.86, 0.13); cymbal(p, [-0.46, 0.765, 0.02], 0.165, 0, -3); cymbal(p, [-0.46, 0.758, 0.02], 0.165, 0, -3, true); b.cylinder(rubber, [-0.46, 0.79, 0.02], [-0.46, 0.81, 0.02], 0.01, { segments: 7 });
  tripod([0.37, 0, 0.25], 0.95, 0.16); cymbal(p, [0.37, 0.93, 0.25], 0.2, -30, -14); b.cylinder(rubber, [0.37, 0.955, 0.25], [0.37, 0.98, 0.25], 0.009, { segments: 7 });
  // Pedal and its beater, throne, sticks.
  b.box(chrome, [-0.035, 0.012, -0.29], [0.035, 0.02, -0.03], { bevel: 0.002, ...LOOSE }); b.place([0, 0.022, -0.28], 0, () => b.box(p.paint({ finish: 'brushedSteel' }), [-0.032, 0, 0], [0.032, 0.008, 0.24], { bevel: 0.002, ...LOOSE }), { pitch: -13 }); mirror((s) => b.cylinder(chrome, [s * 0.05, 0.01, -0.04], [s * 0.05, 0.14, -0.04], 0.005, { segments: 6 })); b.cylinder(chrome, [-0.05, 0.135, -0.04], [0.05, 0.135, -0.04], 0.005, { segments: 6 }); b.cylinder(chrome, [0, 0.135, -0.04], [0, 0.245, -0.02], 0.0035, { segments: 6 }); b.ellipsoid(p.paint({ finish: 'wool', color: '#efe8da' }), [0, 0.25, -0.012], [0.02, 0.022, 0.024], { segments: 9 });
  const throne: Vec3 = [0.02, 0, -0.36]; tripod(throne, 0.4, 0.2); b.lathe(p.paint({ finish: 'leather', color: '#1f1c1b' }), [throne[0], 0.4, throne[2]], [[0, 0], [0.13, 0], [0.148, 0.014], [0.15, 0.05], [0.135, 0.068], [0.08, 0.075], [0, 0.072]], 22, 60);
  for (const s of [0, 1]) b.along([-0.36 + s * 0.02, 0.608 - s * 0.001, -0.03 + s * 0.03], [-0.16, 0.602, -0.2 + s * 0.05], (l) => b.lathe(p.paint({ finish: 'pine', color: '#d8b07a' }), [0, 0, 0], [[0, 0], [0.006, 0.002], [0.0068, 0.03], [0.0068, l * 0.7], [0.0036, l - 0.012], [0.0048, l - 0.006], [0, l]], 7, 50));
}

/** A skateboard on its tail, its griptape to the wall behind it and its painted side to the room. */
function skateboard(p: Piece): void {
  const { b, w, h, d } = p, color = p.item.color ?? '#1f6f8b', back = 12, long = (h - 0.012) / Math.cos(back / RAD), wheel = 0.026, kick = 0.17, stripe = blend(color, '#ffd98a', 0.88);
  /** Half its width and how far it bends back, at a height along the deck. */
  const half = (y: number): number => { const t = Math.min(1, Math.min(y, long - y) / (w * 0.55)); return w / 2 * Math.max(0.24, Math.sqrt(1 - Math.pow(1 - t, 2))); }, bend = (y: number): number => -0.055 * Math.pow(Math.max(0, 1 - Math.min(y, long - y) / kick), 1.5);
  const on = (u: number, y: number, z: number): Vec3 => [u * half(y), y, bend(y) + z - 0.004 * u * u], rows = (v: number): number => long * (v < 0.3 ? kick * 1.05 / long * v / 0.3 : v > 0.7 ? 1 - kick * 1.05 / long * (1 - v) / 0.3 : (kick * 1.05 + (long - kick * 2.1) * (v - 0.3) / 0.4) / long);
  b.place([0, 0.004, -d / 2 + 0.004 + long * Math.sin(back / RAD)], 0, () => {
    const paint = p.paint({ finish: 'gloss', color }), ply = p.paint({ finish: 'oak', color: '#d9b98a' }), grip = p.paint({ finish: 'rubber', color: '#232427' }), steel = p.paint({ finish: 'steel', color: '#a9adb0' }), dark = p.paint({ finish: 'blackMetal' });
    b.grid(paint, 6, 18, (u, v) => on(u * 2 - 1, rows(v), 0.0055)); b.grid(grip, 6, 18, (u, v) => on(1 - u * 2, rows(v), -0.0055));
    // The cut edge of seven plies runs all the way round.
    const n = 44, rim = (t: number, z: number): Vec3 => { const side = t < 0.5 ? 1 : -1, v = t < 0.5 ? t * 2 : 2 - t * 2; return on(side, rows(v), z); };
    b.grid(ply, n, 1, (u, v) => rim(u, v < 0.5 ? 0.0055 : -0.0055), { closed: true });
    // Slanting bands across the painted side.
    for (const [from, wide, tint] of [[0.31, 0.05, stripe], [0.385, 0.02, stripe], [0.43, 0.05, blend(color, '#e4572e', 0.9)]] as const) b.grid(p.paint({ finish: 'gloss', color: tint }), 6, 1, (u, v) => { const x = u * 2 - 1; return on(x * 0.985, long * (from + 0.055 * x) + v * wide, 0.0063); });
    for (const y of [0.21, long - 0.21]) {
      const up = y < long / 2 ? 1 : -1, axle = 0.052;
      b.box(p.paint({ finish: 'rubber', color: '#1c1d1f' }), [-0.027, y - 0.042, 0.004], [0.027, y + 0.042, 0.0105], { ...LOOSE, bevel: 0.002 }); b.box(steel, [-0.025, y - 0.04, 0.01], [0.025, y + 0.04, 0.0165], { ...LOOSE, bevel: 0.002 });
      // Kingpin, hanger and axle, then two wheels with their bearings.
      b.cylinder(p.paint({ finish: 'rubber', color: '#d8452f' }), [0, y - up * 0.004, 0.015], [0, y - up * 0.017, 0.042], 0.0125, { segments: 9 }); b.cylinder(dark, [0, y - up * 0.017, 0.042], [0, y - up * 0.021, 0.05], 0.007, { segments: 6 });
      for (const s of [-1, 1]) b.cylinder(steel, [0, y, axle - 0.006], [s * 0.055, y, axle], 0.0135, { top: 0.0085, segments: 8 });
      b.cylinder(steel, [-0.101, y, axle], [0.101, y, axle], 0.004, { segments: 6 });
      for (const s of [-1, 1]) { b.place([s * 0.079, y, axle], 0, () => b.lathe(p.paint({ finish: 'plastic', color: '#efe7d6' }), [0, 0, 0], [[0.0115, -0.0165], [wheel - 0.005, -0.0165], [wheel, -0.0115], [wheel, 0.0115], [wheel - 0.005, 0.0165], [0.0115, 0.0165]], 16, 40), { roll: 90 }); b.cylinder(dark, [s * 0.0625, y, axle], [s * 0.0985, y, axle], 0.0118, { segments: 10 }); }
    }
  }, { pitch: -back });
}

export const hobby: PieceSet = {
  easel: { size: [0.58, 1.2, 0.48], build: easel }, skateboard: { size: [0.205, 0.79, 0.25], build: skateboard }, 'exercise-bike': { size: [0.56, 1.13, 1.01], build: exerciseBike }, 'weight-bench': { size: [1.3, 1.2, 1.4], build: weightBench },
  'yoga-mat': { size: [0.61, 0.09, 1.83], mount: 'rug', build: yogaMat }, 'pet-bed': { size: [0.7, 0.2, 0.55], build: petBed }, workbench: { size: [1.8, 1.9, 0.7], build: workbench }, 'potting-bench': { size: [1.2, 1.44, 0.49], build: pottingBench },
  'guitar-stand': { size: [0.36, 1.06, 0.36], build: guitarStand }, 'drum-kit': { size: [1.14, 1, 0.97], build: drumKit },
  'grand-piano': { size: [1.51, 1.71, 2.38], solid: () => [{ min: [-0.755, 0, -0.75], max: [0.755, 1, 0.56] }, { min: [-0.755, 0, -1.2], max: [-0.1, 1, -0.75] }, { min: [-0.4, 0, 0.84], max: [0.4, 0.5, 1.18] }], build: grandPiano },
  'upright-piano': { size: [1.5, 1.25, 1.13], solid: ({ w, h, d }) => [{ min: [-w / 2, 0, -d / 2], max: [w / 2, h, -d / 2 + 0.6] }, { min: [-0.38, 0, 0.22], max: [0.38, 0.5, 0.56] }], build: uprightPiano },
};
