import { add, lerp, type Brush, type Vec3 } from '../geometry/MeshBuilder';
import type { Piece, PieceSet } from './kit';
import { SHAPES, blade } from './parts/d/plants';
import { LOOSE, RAD, TAU, around, bar, between, blend, chamfer, cushion, folded, jitter, limb, mirror, pad, pick, pillow, spread, timber, varied, type Stop } from './parts/d/shapes';

/** Milk-paint colors for toys. */
const TOYS = ['#c65b4e', '#d9a441', '#5f8f6b', '#4f7ea3', '#d98a5b', '#8b78a8', '#e6d3a8', '#4f9a94'] as const;
const toy = (p: Piece): Brush => p.paint({ finish: 'paint', color: varied(p, pick(p, TOYS), 0.06) });

function rockingHorse(p: Piece): void {
  const { b, palette } = p, wood = p.paint(timber(p)), pale = p.paint({ finish: 'paint', color: '#f1eadb' }), leather = p.paint({ finish: 'leather', color: blend(palette.accent, '#6b3f26', 0.45) }), yarn = p.paint({ finish: 'wool', color: pick(p, ['#e8dcc4', '#6b4a35', '#3e342d']) }, 'thin'), ink = p.paint({ finish: 'paint', color: '#1c1714' });
  const R = 1.2, dip = (z: number): number => R - Math.sqrt(R * R - z * z);
  mirror((s) => {
    b.sweep(wood, chamfer(0.026, 0.046, 0.005), spread(-0.47, 0.47, 13).map((z): Vec3 => [s * 0.14, dip(z) + 0.023, z]));
    b.cylinder(wood, [s * 0.075, 0.46, 0.15], [s * 0.14, dip(0.25) + 0.03, 0.25], 0.024, { top: 0.017, segments: 9 });
    b.cylinder(wood, [s * 0.075, 0.46, -0.17], [s * 0.14, dip(0.29) + 0.03, -0.29], 0.026, { top: 0.018, segments: 9 });
    limb(b, wood, [{ at: [s * 0.026, 0.875, 0.265], wide: 0.013, deep: 0.017 }, { at: [s * 0.034, 0.93, 0.262], wide: 0.005, deep: 0.007 }], { segments: 7, spans: 1 });
    b.ellipsoid(ink, [s * 0.0425, 0.838, 0.335], [0.006, 0.009, 0.011], { segments: 8 });
    b.ellipsoid(ink, [s * 0.022, 0.762, 0.458], [0.005, 0.004, 0.006], { segments: 6 });
    b.ellipsoid(pale, [s * 0.135, 0.795, 0.305], [0.017, 0.017, 0.017], { segments: 9 });
  });
  for (const z of [-0.4, -0.08, 0.36]) bar(b, wood, [-0.13, dip(z) + 0.05, z], [0.13, dip(z) + 0.05, z], 0.014, 0.055);
  limb(b, wood, [{ at: [0, 0.495, -0.27], wide: 0.066, deep: 0.074 }, { at: [0, 0.512, -0.2], wide: 0.096, deep: 0.1 }, { at: [0, 0.498, 0], wide: 0.092, deep: 0.09 }, { at: [0, 0.515, 0.15], wide: 0.096, deep: 0.106 }, { at: [0, 0.545, 0.21], wide: 0.07, deep: 0.088 }], { segments: 14 });
  limb(b, wood, [{ at: [0, 0.56, 0.17], wide: 0.066, deep: 0.1 }, { at: [0, 0.7, 0.24], wide: 0.05, deep: 0.078 }, { at: [0, 0.83, 0.295], wide: 0.043, deep: 0.064 }], { segments: 12, dome: 0.5 });
  limb(b, wood, [{ at: [0, 0.856, 0.262], wide: 0.044, deep: 0.056 }, { at: [0, 0.836, 0.34], wide: 0.045, deep: 0.057 }, { at: [0, 0.785, 0.41], wide: 0.033, deep: 0.042 }, { at: [0, 0.757, 0.452], wide: 0.031, deep: 0.036 }], { segments: 12 });
  b.cylinder(pale, [-0.135, 0.795, 0.305], [0.135, 0.795, 0.305], 0.0105, { segments: 9, caps: false });
  b.cylinder(pale, [-0.165, 0.2, 0.217], [0.165, 0.2, 0.217], 0.0115, { segments: 9 });
  // The saddle follows the barrel; pommel and cantle stand up at its ends.
  const over = (a: number, z: number, lift: number): Vec3 => [Math.sin(a) * (0.094 + lift), 0.5 + Math.cos(a) * (0.092 + lift), z];
  pad(b, leather, 10, 9, 0.011, (u, v, lift) => { const a = (u - 0.5) * 2.5, z = 0.115 - v * 0.23, high = Math.exp(-(Math.pow(a / 0.6, 2))); return over(a, z, lift + (lift > 0 ? high * (0.028 * Math.pow(v, 5) + 0.02 * Math.pow(1 - v, 6)) : 0)); });
  b.grid(leather, 14, 1, (u, v) => { const a = u * TAU; return [Math.cos(a) * 0.0965, 0.5 + Math.sin(a) * 0.096, 0.035 - v * 0.03]; }, { closed: true });
  b.tube(leather, Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU, y = Math.sin(a) * 0.047; return [Math.cos(a) * 0.0385, 0.795 + y * 0.8, 0.397 + y * 0.62] as Vec3; }), 0.0045, { segments: 5, closed: true });
  mirror((s) => b.tube(leather, [[s * 0.036, 0.8, 0.4], [s * 0.047, 0.85, 0.34], [s * 0.042, 0.88, 0.285]], 0.004, { segments: 5, caps: false }));
  // A yarn mane parted along the crest: strands side by side, their ends uneven.
  const strands = 26, ends = Array.from({ length: strands + 1 }, (_, i) => (i % 2 ? 1.05 : 1.45) + jitter(p, 0.14));
  mirror((s) => b.grid(yarn, strands, 4, (u, v) => {
    const t = s > 0 ? u : 1 - u, i = Math.round(t * strands), k = t * 2, [y, z, wide, deep] = k < 1 ? [0.87 - 0.17 * k, 0.29 - 0.05 * k, 0.045 + 0.006 * k, 0.062 + 0.017 * k] : [0.7 - 0.13 * (k - 1), 0.24 - 0.065 * (k - 1), 0.051 + 0.015 * (k - 1), 0.079 + 0.02 * (k - 1)], a = (1 - v) * ends[i]!, puff = 1.05 + (i % 2 ? 0.05 : 0.14) * Math.sin(Math.PI * Math.min(1, 0.25 + (1 - v) * 0.7));
    return [s * Math.sin(a) * wide * puff, y + Math.cos(a) * deep * puff * 0.4, z - Math.cos(a) * deep * puff * 0.92];
  }, { shade: (_, v) => 0.75 + 0.25 * v }));
  for (let i = 0; i < 6; i++) blade(b, yarn, { at: [(i - 2.5) * 0.007, 0.903, 0.262], heading: (i - 2.5) * 0.16, tilt: 0.95 + jitter(p, 0.1), length: between(p, 0.075, 0.095), width: 0.019, shape: SHAPES.strap, droop: 1.1, columns: 2, rows: 4, depth: 0.85 });
  for (let i = 0; i < 9; i++) blade(b, yarn, { at: [jitter(p, 0.014), 0.535 + jitter(p, 0.012), -0.325], heading: Math.PI + jitter(p, 0.5), tilt: 0.9 + jitter(p, 0.2), length: between(p, 0.2, 0.26), width: 0.026, shape: SHAPES.strap, droop: 2.2, columns: 2, rows: 5, depth: 0.8 });
}

/** Sits with its back to -Z; the base of the body is at the origin. */
function bear(p: Piece, color: string): void {
  const { b } = p, fur = p.paint({ finish: 'terry', color }), light = p.paint({ finish: 'terry', color: blend(color, '#f6e7cf', 0.55) }), ink = p.paint({ finish: 'gloss', color: '#17120f' }), ribbon = p.paint({ finish: 'cotton', color: p.palette.accent }, 'thin'), tip = jitter(p, 0.012);
  limb(b, fur, [{ at: [0, 0.05, 0], wide: 0.092, deep: 0.082 }, { at: [0, 0.13, 0.004], wide: 0.1, deep: 0.088 }, { at: [0, 0.225, -0.008], wide: 0.066, deep: 0.06 }], { segments: 11, dome: 0.6 });
  b.ellipsoid(fur, [tip, 0.332, 0.004], [0.087, 0.079, 0.08], { segments: 13 });
  b.ellipsoid(light, [tip, 0.311, 0.068], [0.041, 0.033, 0.035], { segments: 9 });
  b.ellipsoid(ink, [tip, 0.327, 0.1], [0.0135, 0.009, 0.007], { segments: 7 });
  b.tube(ink, [[tip - 0.014, 0.298, 0.0955], [tip, 0.303, 0.1025], [tip + 0.014, 0.298, 0.0955]], 0.0012, { segments: 5, caps: false });
  mirror((s) => {
    b.ellipsoid(fur, [tip + s * 0.066, 0.399, -0.002], [0.034, 0.034, 0.014], { segments: 9 }); b.ellipsoid(light, [tip + s * 0.066, 0.397, 0.007], [0.021, 0.021, 0.0095], { segments: 7 });
    b.ellipsoid(ink, [tip + s * 0.033, 0.35, 0.0735], [0.0075, 0.0085, 0.006], { segments: 7 });
    const hang = between(p, 0.08, 0.11);
    limb(b, fur, [{ at: [s * 0.068, 0.226, 0], wide: 0.028, deep: 0.028 }, { at: [s * 0.12, 0.165, 0.035], wide: 0.034, deep: 0.034 }, { at: [s * 0.128, hang, 0.085], wide: 0.031, deep: 0.031 }], { segments: 8, side: [0, 0, 1] });
    limb(b, fur, [{ at: [s * 0.052, 0.05, 0.04], wide: 0.044, deep: 0.042 }, { at: [s * 0.083, 0.044, 0.105], wide: 0.041, deep: 0.04 }, { at: [s * 0.1, 0.052, 0.15], wide: 0.041, deep: 0.047 }], { segments: 9, dome: 0.55 });
    b.ellipsoid(light, [s * 0.108, 0.055, 0.17], [0.028, 0.034, 0.0075], { segments: 9 });
    blade(b, ribbon, { at: [0, 0.262, 0.064], heading: s * 1.35, tilt: 1.1, length: 0.062, width: 0.036, shape: SHAPES.paddle, droop: 0.4, fold: 0.35, rows: 3, depth: 0.95 });
    blade(b, ribbon, { at: [0, 0.258, 0.066], heading: s * 0.6, tilt: 1.9, length: 0.07, width: 0.021, shape: SHAPES.strap, droop: 0.7, rows: 3, depth: 0.95 });
  });
  b.ellipsoid(p.paint({ finish: 'cotton', color: p.palette.accent }), [0, 0.261, 0.068], [0.011, 0.01, 0.008], { segments: 6 });
}
const FURS = ['#a06c3c', '#7d5332', '#c9a27c', '#d9c3a0'] as const;
/** Listed with a size of its own it is that much smaller or bigger, all of it. */
const teddy = (p: Piece): void => {
  const { w, h, d } = p.item, k = Math.min(...[[w, 0.35], [h, 0.45], [d, 0.28]].map(([own, usual]) => (own ?? Infinity) / usual!)), sit = (): void => bear(p, p.item.color ?? varied(p, pick(p, FURS), 0.08));
  if (k === Infinity) sit(); else p.b.place([0, 0, 0], 0, sit, { scale: k });
};

/** A plush rabbit from the chest up, looking out over the edge of a box; the origin is under its chin. */
function rabbit(p: Piece): void {
  const { b } = p, color = varied(p, '#cdbfb0', 0.06), fur = p.paint({ finish: 'fur', color }), light = p.paint({ finish: 'fur', color: blend(color, '#fbf3ea', 0.6) }), ink = p.paint({ finish: 'gloss', color: '#17120f' });
  limb(b, fur, [{ at: [0, -0.15, -0.004], wide: 0.054, deep: 0.047 }, { at: [0, -0.07, -0.004], wide: 0.048, deep: 0.042 }, { at: [0, 0, 0], wide: 0.033, deep: 0.031 }], { segments: 9, dome: 0.6 });
  b.ellipsoid(fur, [0, 0.039, 0.004], [0.049, 0.046, 0.051], { segments: 12 });
  b.ellipsoid(light, [0, 0.025, 0.044], [0.027, 0.02, 0.021], { segments: 9 });
  b.ellipsoid(p.paint({ finish: 'fur', color: '#c98f86' }), [0, 0.036, 0.063], [0.0065, 0.005, 0.0045], { segments: 6 });
  mirror((s) => {
    b.ellipsoid(ink, [s * 0.026, 0.05, 0.044], [0.0055, 0.0065, 0.0045], { segments: 6 });
    // One ear stands, the other flops over.
    const ear: Vec3[] = s < 0 ? [[-0.019, 0.074, -0.004], [-0.027, 0.13, -0.012], [-0.032, 0.18, -0.008]] : [[0.019, 0.074, -0.004], [0.034, 0.132, -0.008], [0.076, 0.141, 0.012]];
    limb(b, fur, ear.map((at, i) => ({ at, wide: [0.013, 0.02, 0.012][i]!, deep: 0.009 })), { segments: 7 });
    limb(b, light, ear.map(([x, y, z], i): Stop => ({ at: [x, y + (s > 0 && i > 0 ? 0.004 * i : 0), z + 0.007], wide: [0.007, 0.0125, 0.006][i]!, deep: 0.004 })), { segments: 6 });
  });
}

function block(p: Piece, at: Vec3, size: number, turn: number, brush: Brush): void {
  p.b.place(at, turn, () => p.b.box(brush, [-size / 2, 0, -size / 2], [size / 2, size, size / 2], { bevel: size * 0.05, bake: false, occlude: false }));
}
function buildingBlocks(p: Piece): void {
  const { b } = p, n = Math.max(2, Math.min(6, typeof p.item.n === 'number' ? p.item.n : 4)), s = Math.min(0.075, p.h / (n + 0.65)), wood = p.paint({ finish: 'pine' }), first = p.item.color ? p.paint({ finish: 'paint', color: p.item.color }) : toy(p);
  let turn = jitter(p, 20);
  for (let i = 0; i < n; i++) { turn += jitter(p, 16); block(p, [-0.045 + jitter(p, 0.005), i * s, jitter(p, 0.005)], s, turn, i === 0 ? first : p.random() < 0.3 ? wood : toy(p)); }
  // A roof block on top of the tower.
  b.place([-0.045, n * s, 0], turn + 8, () => b.prism(toy(p), [[-s * 0.55, 0], [s * 0.55, 0], [0, s * 0.62]], -s / 2, s / 2, { bottom: true, bake: false }), { pitch: -90 });
  block(p, [0.1, 0, 0.055], s, 24 + jitter(p, 20), toy(p)); block(p, [0.075, 0, -0.07], s, jitter(p, 40), wood);
  b.cylinder(toy(p), [0.055 - s * 0.3, s * 0.3, 0.115], [0.055 + s * 0.6, s * 0.3, 0.1], s * 0.3, { segments: 14, bevel: 0.003 });
  // An arch lying beside it.
  const arch = Array.from({ length: 9 }, (_, i): [number, number] => { const a = i / 8 * Math.PI; return [Math.cos(a) * s * 0.42, Math.sin(a) * s * 0.42]; });
  b.place([-0.075, 0, 0.115], 196, () => b.prism(toy(p), [[-s * 0.9, 0], ...arch.reverse(), [s * 0.9, 0], [s * 0.9, s * 0.85], [-s * 0.9, s * 0.85]], 0, s * 0.5, { bake: false }));
}

function toyBox(p: Piece): void {
  const { b, w, palette, item } = p, d = Math.min(p.d, 0.45 / 0.49 * p.d), h = 0.42, t = 0.018, front = d / 2, back = -d / 2, body = p.paint(p.own('paintedWood', palette.accent)), trim = p.paint(palette.wood), inside = p.paint({ finish: 'pine' }), angle = item.open === false || item.open === 0 ? 0 : typeof item.open === 'number' ? item.open : 1.25;
  for (const [x0, x1, z0, z1] of [[-w / 2, w / 2, front - t, front], [-w / 2, w / 2, back, back + t], [-w / 2, -w / 2 + t, back + t, front - t], [w / 2 - t, w / 2, back + t, front - t]] as const) b.box(body, [x0, 0.05, z0], [x1, h, z1], { bevel: 0.003 });
  b.box(inside, [-w / 2 + t, 0.06, back + t], [w / 2 - t, 0.075, front - t], { bake: false });
  // Framed panels on the faces people see, a plinth and corner feet.
  for (const [x0, y0, x1, y1] of [[-w / 2, h - 0.055, w / 2, h], [-w / 2, 0.05, w / 2, 0.11], [-w / 2, 0.11, -w / 2 + 0.055, h - 0.055], [w / 2 - 0.055, 0.11, w / 2, h - 0.055], [-0.0275, 0.11, 0.0275, h - 0.055]] as const) b.box(body, [x0, y0, front], [x1, y1, front + 0.009], { bevel: 0.0025, ...LOOSE, skip: ['N'] });
  mirror((s) => { for (const [y0, y1] of [[0.05, 0.11], [h - 0.055, h]] as const) b.box(body, [s > 0 ? w / 2 : -w / 2 - 0.009, y0, back], [s > 0 ? w / 2 + 0.009 : -w / 2, y1, front + 0.009], { bevel: 0.0025, ...LOOSE }); for (const z of [back + 0.05, front - 0.05]) b.lathe(trim, [s * (w / 2 - 0.05), 0, z], [[0.016, 0], [0.018, 0.003], [0.024, 0.05]], 12); });
  mirror((s) => b.tube(p.paint({ finish: 'cotton', color: '#d8c8a6' }), [[s * (w / 2 + 0.008), 0.3, 0.06], [s * (w / 2 + 0.03), 0.268, 0.05], [s * (w / 2 + 0.034), 0.25, 0], [s * (w / 2 + 0.03), 0.268, -0.05], [s * (w / 2 + 0.008), 0.3, -0.06]], 0.0075, { segments: 6, smooth: 2 }));
  // The lid hangs on the back edge.
  b.place([0, h, back], 0, () => {
    b.box(body, [-w / 2 - 0.012, 0.002, -0.002], [w / 2 + 0.012, 0.022, d + 0.018], { bevel: 0.004, occlude: angle < 0.2 });
    for (const x of [-w / 3, w / 3]) b.box(inside, [x - 0.02, -0.016, 0.04], [x + 0.02, 0.002, d - 0.04], LOOSE);
    const star = Array.from({ length: 10 }, (_, i): Vec3 => { const a = i / 10 * TAU, r = i % 2 ? 0.038 : 0.09; return [Math.sin(a) * r, 0.0235, d / 2 - Math.cos(a) * r]; });
    b.polygon(p.paint({ finish: 'paint', color: '#f3ecdc' }), [...star].reverse(), { bake: false });
  }, { pitch: -angle * RAD });
  for (const x of [-w / 3, w / 3]) b.cylinder(p.paint(palette.metal), [x - 0.03, h + 0.004, back - 0.003], [x + 0.03, h + 0.004, back - 0.003], 0.0055, { segments: 7 });
  if (angle < 0.2) return;
  b.tube(p.paint(palette.metal), [[w / 2 - 0.03, h - 0.02, back + 0.2], [w / 2 - 0.03, h + Math.sin(angle) * 0.17, back + Math.cos(angle) * 0.17]], 0.003, { segments: 5 });
  b.box(p.paint({ finish: 'paint', color: '#2a2724' }), [-w / 2 + t, 0.076, back + t], [w / 2 - t, 0.2, front - t], { ...LOOSE, skip: ['B', 'N', 'S', 'E', 'W'] });
  b.ellipsoid(toy(p), [w * 0.27, h - 0.05, 0.035], [0.105, 0.105, 0.105], { segments: 15 });
  b.lathe(p.paint({ finish: 'paint', color: '#f3ecdc' }), [w * 0.27, h - 0.05, 0.035], [[0.1035, -0.02], [0.107, 0], [0.1035, 0.02]], 18, 60);
  b.place([-0.05, h - 0.21, -0.02], 14, () => bear(p, varied(p, pick(p, FURS), 0.08)), { pitch: -6, scale: 0.8 });
  for (const [x, y, z, a] of [[-w * 0.37, h - 0.14, 0.06, 20], [-w * 0.27, h - 0.12, -0.08, 50], [-w * 0.3, h - 0.06, 0.05, -15], [0.09, h - 0.15, 0.13, 35]] as const) block(p, [x, y, z], 0.085, a, toy(p));
  b.place([-0.165, h - 0.02, back + 0.08], 10, () => rabbit(p), { pitch: 5, roll: 6 });
}

/** A child's drawing on a sheet of paper: a house in the sun, a rainbow or a flower. */
function drawing(p: Piece, kind: number): void {
  const { b } = p, line = (color: string, ...points: readonly (readonly [number, number])[]): void => b.tube(p.paint({ finish: 'wax', color }), points.map(([x, z]): Vec3 => [x, 0.0022, z]), 0.0018, { segments: 4, caps: false }), arc = (x: number, z: number, r: number, from: number, to: number, n: number): [number, number][] => Array.from({ length: n + 1 }, (_, i) => { const a = from + (to - from) * i / n; return [x + Math.cos(a) * r, z - Math.sin(a) * r]; });
  b.box(p.paint({ finish: 'paper', color: '#f7f3ea' }), [-0.15, 0, -0.105], [0.15, 0.002, 0.105], { skip: ['B'], ...LOOSE });
  if (kind % 3 === 0) { line('#c65b4e', [-0.06, 0.05], [-0.06, -0.01], [0, -0.055], [0.06, -0.01], [0.06, 0.05]); line('#8b78a8', [-0.014, 0.05], [-0.014, 0.014], [0.014, 0.014], [0.014, 0.05]); line('#5f8f6b', [-0.13, 0.055], [-0.03, 0.05], [0.13, 0.057]); line('#d9a441', ...arc(0.105, -0.07, 0.018, 0, TAU, 9)); }
  else if (kind % 3 === 1) { for (const [i, color] of ['#c65b4e', '#d9a441', '#5f8f6b', '#4f7ea3'].entries()) line(color, ...arc(0, 0.055, 0.1 - i * 0.015, 0, Math.PI, 10)); line('#d98a5b', [-0.13, 0.072], [0, 0.066], [0.13, 0.073]); }
  else { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.3; line('#c65b4e', ...arc(Math.cos(a) * 0.03, -0.03 - Math.sin(a) * 0.03, 0.017, 0, TAU, 7)); } line('#d9a441', ...arc(0, -0.03, 0.011, 0, TAU, 7)); line('#5f8f6b', [0, 0], [0.006, 0.04], [0, 0.088]); line('#5f8f6b', [0.003, 0.055], [0.035, 0.035], [0.042, 0.045], [0.003, 0.062]); }
}
function crayon(p: Piece, [x, y, z]: Vec3, turn: number, color: string): void {
  const { b } = p, wax = p.paint({ finish: 'wax', color });
  b.place([x, y + 0.0042, z], turn, () => { b.cylinder(wax, [-0.035, 0, 0], [0.026, 0, 0], 0.0042, { segments: 7, bevel: 0 }); b.cylinder(wax, [0.026, 0, 0], [0.035, 0, 0], 0.0038, { top: 0.0014, segments: 7, bevel: 0 }); b.cylinder(p.paint({ finish: 'paper', color: blend(color, '#f2ead8', 0.35) }), [-0.028, 0, 0], [0.018, 0, 0], 0.0046, { segments: 7, caps: false }); });
}
/** Two drawings in the making, across a small table from each other, and the crayons between them. */
function crayonSet(p: Piece): void {
  const { b, d } = p, kind = Math.floor(p.random() * 3);
  for (const s of [1, -1]) b.place([-s * 0.03, 0, s * (d / 2 - 0.115)], (s > 0 ? 0 : 180) + jitter(p, 7), () => drawing(p, kind + (s > 0 ? 0 : 1)));
  for (const [i, [x, z, turn]] of ([[0.16, 0.02, 65], [-0.17, -0.01, 110], [0.135, -0.03, 15], [-0.13, 0.03, -30], [0.02, 0.004, 5], [0.185, 0.085, -50]] as const).entries()) crayon(p, [x, x > 0.1 || x < -0.1 ? 0 : 0.002, z], turn + jitter(p, 12), TOYS[(i * 3 + kind) % TOYS.length]!);
}

function kidsDesk(p: Piece): void {
  const { b, w, palette } = p, top = p.paint(p.own('paintedWood', palette.trim)), wood = p.paint(palette.wood), z0 = -p.d / 2, z1 = z0 + 0.5, a = w / 2, t = 0.022, H = 0.6, chair = toy(p);
  b.box(top, [-a, H - t, z0], [a, H, z1], { bevel: 0.005 });
  for (const [x0, x1, za, zb] of [[-a + 0.05, a - 0.05, z0 + 0.03, z0 + 0.048], [-a + 0.05, a - 0.05, z1 - 0.055, z1 - 0.037]] as const) b.box(wood, [x0, H - 0.1, za], [x1, H - t, zb], LOOSE);
  mirror((s) => { b.box(wood, [s > 0 ? a - 0.055 : -a + 0.037, H - 0.1, z0 + 0.05], [s > 0 ? a - 0.037 : -a + 0.055, H - t, z1 - 0.055], LOOSE); for (const z of [z0 + 0.055, z1 - 0.055]) b.along([s * (a - 0.055), H - t, z], [s * (a - 0.03), 0, z + (z > z0 + 0.25 ? 0.02 : -0.012)], (l) => b.lathe(wood, [0, 0, 0], [[0.024, 0], [0.023, l * 0.3], [0.014, l - 0.004], [0.011, l], [0, l]], 10, 50)); });
  // A shallow drawer with a round knob.
  b.box(top, [-0.19, H - 0.093, z1 - 0.037], [0.19, H - t - 0.006, z1 - 0.024], { bevel: 0.003, ...LOOSE });
  b.place([0, H - 0.058, z1 - 0.024], 0, () => b.lathe(wood, [0, 0, 0], [[0.006, 0], [0.006, 0.009], [0.014, 0.014], [0.015, 0.02], [0.009, 0.026], [0, 0.027]], 12, 50), { pitch: 90 });
  // Pencil shelf along the back: open bays under a rail 12 cm up.
  const back = z0 + 0.01, deep = 0.12, high = H + 0.12, bays = [-a + 0.006, -0.12, 0.2, a - 0.006];
  b.box(top, [-a, H, back - 0.008], [a, high - 0.002, back], { bevel: 0.002, ...LOOSE });
  b.box(top, [-a, high - 0.012, back], [a, high, back + deep], { bevel: 0.003, ...LOOSE });
  for (const x of bays) b.box(top, [x - 0.006, H, back], [x + 0.006, high - 0.012, back + deep - 0.006], { bevel: 0.002, ...LOOSE });
  const book = (x: number, thick: number, tall: number, lean = 0): void => b.place([x, H, back + 0.055], 0, () => b.box(toy(p), [0, 0, -0.045], [thick, tall, 0.045], { bevel: 0.0015, ...LOOSE }), { roll: lean });
  let x = -a + 0.026; for (let i = 0; i < 6; i++) { const thick = between(p, 0.01, 0.02); book(x, thick, between(p, 0.075, 0.1)); x += thick + 0.0015; }
  // Pencils in a cup, and a drawing under way.
  const cup: Vec3 = [-0.3, high, back + 0.06];
  b.lathe(toy(p), cup, [[0.026, 0], [0.028, 0.003], [0.03, 0.068], [0.028, 0.07], [0.026, 0.066], [0.026, 0.01], [0, 0.01]], 14, 45);
  for (let i = 0; i < 6; i++) { const q = i * 1.05, lean = around(q, 0.018, 0), foot = add(cup, [-lean[0] * 0.8, 0.012, -lean[2] * 0.8]), head = add(cup, [lean[0] * 1.3, between(p, 0.098, 0.118), lean[2] * 1.3]); b.cylinder(toy(p), foot, head, 0.0036, { segments: 6, caps: false }); b.cylinder(wood, head, add(head, [lean[0] * 0.18, 0.011, lean[2] * 0.18]), 0.0036, { top: 0.0006, segments: 6, caps: false }); }
  b.place([-0.05, H, z0 + 0.3], -9 + jitter(p, 8), () => { drawing(p, 0); crayon(p, [0.11, 0.002, 0.03], 40, '#4f7ea3'); crayon(p, [0.085, 0.002, 0.085], -20, '#d98a5b'); });
  if (p.item.seat !== false) kidsChair(p, [0, 0, 0.28], chair, wood);
}

/** Bent-ply seat and back on round legs; whoever sits faces -Z. */
function kidsChair(p: Piece, at: Vec3, shell: Brush, wood: Brush): void {
  const { b } = p, y = 0.34;
  b.place(at, 0, () => {
    pad(b, shell, 6, 6, 0.012, (u, v, lift) => { const s = u * 2 - 1, t = v * 2 - 1, k = 1 - 0.1 * t * t, l = 1 - 0.12 * s * s; return [s * 0.165 * k, y - 0.012 + lift - 0.008 * (1 - s * s) * (1 - t * t), -t * 0.15 * l]; });
    b.grid(shell, 6, 4, (u, v) => { const s = 1 - 2 * u, t = v * 2 - 1, k = 1 - 0.1 * t * t; return [s * 0.165 * k, y - 0.012 - 0.008 * (1 - s * s) * (1 - t * t), -t * 0.15 * (1 - 0.12 * s * s)]; });
    // The back curves around the sitter.
    for (const side of [1, -1]) b.grid(shell, 8, 4, (u, v) => { const s = (u * 2 - 1) * side, t = v * 2 - 1; return [s * 0.16 * (1 - 0.1 * t * t), 0.545 + t * 0.07 * (1 - 0.12 * s * s), 0.152 - 0.035 * s * s + 0.012 * t + side * 0.005]; });
    mirror((s) => {
      b.cylinder(wood, [s * 0.12, y - 0.012, 0.115], [s * 0.15, 0, 0.16], 0.0135, { top: 0.0095, segments: 9 }); b.cylinder(wood, [s * 0.12, y - 0.012, -0.11], [s * 0.15, 0, -0.145], 0.0135, { top: 0.0095, segments: 9 });
      b.tube(wood, [[s * 0.115, y - 0.015, 0.115], [s * 0.122, 0.45, 0.137], [s * 0.125, 0.585, 0.137]], 0.009, { segments: 7 });
    });
    b.cylinder(wood, [-0.13, 0.17, 0.135], [0.13, 0.17, 0.135], 0.0075, { segments: 7, caps: false });
  });
}

function kidsTable(p: Piece): void {
  const { b, h, palette } = p, r = Math.min(p.w, p.d) / 2, top = p.paint(p.own('paintedWood', p.random() < 0.6 ? palette.accent : palette.fabric2.color ?? palette.accent)), wood = p.paint(palette.wood);
  b.lathe(top, [0, 0, 0], [[0, h - 0.026], [r - 0.012, h - 0.026], [r - 0.004, h - 0.022], [r, h - 0.013], [r - 0.004, h - 0.004], [r - 0.012, h], [0, h]], 40, 50);
  b.lathe(wood, [0, 0, 0], [[r - 0.09, h - 0.075], [r - 0.075, h - 0.075], [r - 0.075, h - 0.026]], 32, 40);
  for (let i = 0; i < 4; i++) { const a = (i + 0.5) / 4 * TAU; b.along(around(a, r - 0.095, h - 0.028), around(a, r - 0.045, 0), (l) => b.lathe(wood, [0, 0, 0], [[0.024, 0], [0.0245, l * 0.2], [0.015, l - 0.004], [0.011, l], [0, l]], 12, 50)); }
  b.occluder([-r * 0.8, h - 0.03, -r * 0.8], [r * 0.8, h, r * 0.8]);
}

function changingTable(p: Piece): void {
  const { b, w, palette } = p, d = p.d - 0.02, a = w / 2, c = d / 2, top = 0.86, body = p.paint(p.own('paintedWood', palette.trim)), wood = p.paint(palette.wood), t = 0.02, knob = p.paint(palette.metal);
  mirror((s) => {
    const x0 = s > 0 ? a - t : -a, x1 = x0 + t;
    b.box(body, [x0, 0.1, -c], [x1, top, c], { bevel: 0.003 });
    for (const z of [-c + 0.02, c - 0.02]) b.along([s * (a - 0.02), 0.1, z], [s * (a - 0.014), 0, z], (l) => b.lathe(wood, [0, 0, 0], [[0.02, 0], [0.013, l - 0.003], [0.011, l], [0, l]], 10, 50));
    b.box(body, [x0, top, -c], [x1, 0.95, c], { bevel: 0.004, ...LOOSE });
  });
  b.box(body, [-a + t, top - 0.02, -c], [a - t, top, c], { bevel: 0.002 }); b.box(body, [-a + t, 0.12, -c], [a - t, 0.14, c - 0.004], { bevel: 0.002 }); b.box(body, [-a + t, 0.4, -c], [a - t, 0.42, c - 0.004], { bevel: 0.002 });
  b.box(body, [-a + t, 0.12, -c], [a - t, top, -c + 0.008]);
  b.box(body, [-a + t, top, -c], [a - t, 0.95, -c + t], { bevel: 0.004, ...LOOSE }); b.box(body, [-a + t, top, c - t], [a - t, 0.9, c], { bevel: 0.004, ...LOOSE });
  for (const [y0, y1] of [[0.424, 0.628], [0.632, 0.838]] as const) {
    b.box(body, [-a + t + 0.003, y0, c - 0.02], [a - t - 0.003, y1, c - 0.001], { bevel: 0.003 });
    for (const x of [-w * 0.24, w * 0.24]) b.place([x, (y0 + y1) / 2, c - 0.001], 0, () => b.lathe(knob, [0, 0, 0], [[0.006, 0], [0.005, 0.01], [0.012, 0.016], [0.013, 0.021], [0.008, 0.026], [0, 0.027]], 12, 50), { pitch: 90 });
  }
  // Baskets on the open shelf.
  for (const x of [-w * 0.24, w * 0.23]) {
    const weave = p.paint({ finish: 'wicker', color: '#b8955f' }), bw = w * 0.2, y = 0.14, bh = 0.17;
    for (const [x0, x1, z0, z1] of [[x - bw, x + bw, c - 0.07, c - 0.058], [x - bw, x + bw, -c + 0.05, -c + 0.062], [x - bw, x - bw + 0.012, -c + 0.062, c - 0.07], [x + bw - 0.012, x + bw, -c + 0.062, c - 0.07]] as const) b.box(weave, [x0, y, z0], [x1, y + bh, z1], { bevel: 0.004, ...LOOSE });
    b.tube(weave, ([[-1, 1], [1, 1], [1, -1], [-1, -1]] as const).map(([sx, sz]): Vec3 => [x + sx * (bw - 0.004), y + bh, (sz > 0 ? c - 0.064 : -c + 0.056)]), 0.008, { segments: 6, closed: true });
    if (x < 0) folded(p, [x, y + 0.02, 0], bw * 1.6, d * 0.6, ['#f2ede2', blend(palette.accent, '#ffffff', 0.35), '#f4f0e7', '#dfe6e4'], 0.038);
    else for (let i = 0; i < 4; i++) { const r = bw * 0.225, towel = p.paint({ finish: 'terry', color: i % 2 ? '#f4f0e7' : blend(palette.accent, '#ffffff', 0.45) }); b.place([x + (i - 1.5) * r * 2.02, y + bh - r * 0.35, -d * 0.29 + jitter(p, 0.012)], 0, () => b.lathe(towel, [0, 0, 0], [[0, 0.003], [r * 0.86, 0], [r, 0.012], [r, d * 0.57], [r * 0.86, d * 0.59], [0, d * 0.585]], 10, 50), { pitch: 90 }); }
  }
  // The changing pad: high soft sides, a hollow down the middle.
  const cover = p.paint({ finish: 'cotton', color: blend(palette.accent, '#fbf8f0', 0.72) }), pw = w * 0.68, px = -a + t + 0.02 + pw / 2;
  pad(b, cover, 12, 9, 0.075, (u, v, over) => { const s = u * 2 - 1, q = v * 2 - 1; return [px + s * pw / 2, top + over * (0.45 + 0.55 * Math.pow(Math.abs(q), 1.6) + 0.12 * Math.pow(Math.abs(s), 6)), -q * (c - t - 0.012)]; }, 0.02);
  folded(p, [a - t - 0.085, top, -0.06], 0.13, 0.22, ['#f4f0e7', blend(palette.accent, '#ffffff', 0.4), '#f4f0e7'], 0.026);
  b.lathe(p.paint({ finish: 'porcelain', color: '#f0ece2' }), [a - t - 0.085, top, 0.13], [[0.03, 0], [0.032, 0.004], [0.032, 0.07], [0.02, 0.082], [0.012, 0.086], [0.012, 0.1], [0, 0.101]], 14, 45);
}

function nurseryGlider(p: Piece): void {
  const { b, w, d, h, palette } = p, cloth = p.paint(p.item.color ? { finish: palette.fabric.finish, color: p.item.color } : palette.fabric), seam = p.paint(p.item.color ? { finish: palette.fabric.finish, color: blend(p.item.color, '#000000', 0.2) } : { finish: 'cotton', color: blend(palette.fabric.color ?? '#b8ac9a', '#000000', 0.2) }), wood = p.paint(palette.wood), a = w / 2, back = -d / 2, front = d / 2;
  // Two floor rails, and the gliding frame that hangs just above them.
  mirror((s) => {
    b.sweep(wood, chamfer(0.04, 0.034, 0.006), spread(back + 0.08, front - 0.05, 7).map((z, i): Vec3 => [s * (a - 0.1), 0.017 + (i === 0 || i === 6 ? 0.006 : 0), z]));
    b.box(wood, [s * (a - 0.1) - 0.016, 0.11, back + 0.14], [s * (a - 0.1) + 0.016, 0.15, front - 0.1], { bevel: 0.004, ...LOOSE });
    for (const z of [back + 0.2, front - 0.18]) bar(b, p.paint(palette.metal), [s * (a - 0.125), 0.03, z + 0.03], [s * (a - 0.125), 0.135, z - 0.02], 0.006, 0.028);
  });
  for (const z of [back + 0.17, front - 0.14]) b.cylinder(wood, [-a + 0.1, 0.03, z], [a - 0.1, 0.03, z], 0.012, { segments: 9 });
  // Seat, arms and a tall winged back.
  b.box(cloth, [-a + 0.09, 0.15, back + 0.14], [a - 0.09, 0.36, front - 0.045], { bevel: 0.02 });
  cushion(b, cloth, [-a + 0.112, 0.36, back + 0.2], [a - 0.112, 0.49, front - 0.02], { radius: 0.045, crown: 0.026, corner: 0.05, piping: seam });
  mirror((s) => {
    limb(b, cloth, [{ at: [s * (a - 0.058), 0.565, back + 0.12], wide: 0.055, deep: 0.05 }, { at: [s * (a - 0.058), 0.575, 0], wide: 0.056, deep: 0.05 }, { at: [s * (a - 0.062), 0.555, front - 0.1], wide: 0.058, deep: 0.052 }], { segments: 12, square: 0.72 });
    b.box(cloth, [s > 0 ? a - 0.104 : -a + 0.014, 0.15, back + 0.12], [s > 0 ? a - 0.014 : -a + 0.104, 0.55, front - 0.07], { bevel: 0.018 });
  });
  b.place([0, 0.36, back + 0.2], 0, () => {
    const tall = (h - 0.36) / Math.cos(0.19), half = a - 0.05, wing = (s: number): number => 0.06 * Math.max(0, Math.abs(s) - 0.62) / 0.38;
    pad(b, cloth, 12, 9, 0.11, (u, v, over) => { const s = u * 2 - 1, y = v * tall, round = v > 0.86 ? 1 - 0.1 * Math.pow((v - 0.86) / 0.14, 2) : 1, slim = v < 0.24 ? 0.86 : 1; return [s * half * round * slim, y, (over > 0 ? over - 0.02 : 0) + wing(s) * (over > 0 ? 1 : 0.4) + (over > 0 ? 0.02 * Math.cos(s * 1.4) * Math.sin(v * 3) : 0)]; }, 0.045);
    pad(b, cloth, 12, 9, 0.05, (u, v, over) => { const s = 1 - u * 2, y = v * tall, round = v > 0.86 ? 1 - 0.1 * Math.pow((v - 0.86) / 0.14, 2) : 1, slim = v < 0.24 ? 0.86 : 1; return [s * half * round * slim, y, -over + wing(s) * 0.4]; }, 0.045);
    b.occluder([-half, 0, -0.05], [half, tall, 0.09]);
  }, { pitch: -11 });
  b.place([0, 0.5, back + 0.31], jitter(p, 6), () => pillow(b, p.paint(palette.fabric2), 0.4, 0.26, 0.12), { pitch: -14 });
}

/** A cloth teepee on four crossed poles, its door tied back. */
function playTent(p: Piece): void {
  const { b, palette } = p, a = Math.min(p.w, p.d) / 2 - 0.02, apex = p.h * 0.85, color = p.item.color ?? blend(palette.accent, '#f6efe0', 0.45), cloth = p.paint({ finish: 'canvas', color }, 'thin'), trim = p.paint({ finish: 'canvas', color: blend(color, '#fffaf0', 0.65) }), pole = p.paint({ finish: 'pine' }), door = 0.92;
  const edge = (sx: number, sz: number, y: number, inset = 0): Vec3 => { const k = 1 - y / apex; return [sx * (a - inset) * k, y, sz * (a - inset) * k]; };
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, -1], [-1, 1]] as const) {
    const foot = edge(sx, sz, 0, 0.012), top: Vec3 = [-sx * 0.055, p.h, -sz * 0.055];
    b.cylinder(pole, foot, top, 0.0125, { segments: 8 });
    b.tube(trim, [edge(sx, sz, 0.01, -0.006), edge(sx, sz, apex * 0.5, -0.006), edge(sx, sz, apex * 0.94, -0.01)], 0.012, { segments: 6 });
  }
  const side = (turn: number, from = 0): void => b.place([0, 0, 0], turn, () => b.grid(cloth, 7, 7, (u, v) => { const y = 0.004 + (from + (0.965 - from) * v) * apex, k = 1 - y / apex, s = u * 2 - 1, slack = Math.cos(s * Math.PI / 2) * k; return [s * a * k, y, a * k - 0.05 * slack * (0.35 + v) + 0.006 * Math.sin(s * 9 + turn) * k]; }, { shade: (_, v) => 0.75 + 0.25 * v }));
  side(90); side(180); side(270); side(0, door / apex);
  mirror((s) => {
    // Each flap runs from the middle of the door's top to a tie on the pole, then falls free.
    b.grid(cloth, 12, 10, (u, v) => {
      const y = 0.006 + v * (door - 0.006), k = 1 - y / apex, tie = 0.42, pull = y > tie ? 1 - Math.pow((y - tie) / (door - tie), 1.5) : 0.93 + 0.07 * Math.pow(y / tie, 0.6), open = 1 - 0.82 * pull, q = s > 0 ? 1 - u : u, x = a * k * (1 - q * open * 1), waves = Math.sin(q * 6 * Math.PI) * 0.016 * pull;
      return [s * x, y, a * k + waves + 0.012 * pull];
    }, { shade: () => 0.92 });
    const at = edge(s, 1, 0.42); b.tube(trim, Array.from({ length: 10 }, (_, i): Vec3 => { const q = i / 10 * TAU; return [at[0] - s * 0.028 + Math.cos(q) * 0.044, 0.42 + Math.sin(q) * 0.006, at[2] + 0.008 + Math.sin(q) * 0.03]; }), 0.006, { segments: 5, closed: true });
  });
  b.tube(p.paint({ finish: 'cotton', color: '#d9cba8' }), Array.from({ length: 25 }, (_, i): Vec3 => around(i / 6 * TAU, 0.03 + 0.002 * (i % 2), apex * 0.965 + i * 0.0022)), 0.0045, { segments: 5 });
  // A quilt, two cushions and a string of flags.
  pad(b, p.paint({ finish: 'cotton', color: blend(palette.fabric2.color ?? '#e6dcc8', '#ffffff', 0.25) }), 9, 9, 0.032, (u, v, over) => [(u * 2 - 1) * (a - 0.06), over + (over > 0 ? 0.006 * Math.sin(u * 28) * Math.sin(v * 28) : 0.002), (1 - v * 2) * (a - 0.06)]);
  b.place([-0.16, 0.034, -0.16], 20, () => pillow(b, p.paint({ finish: 'linen', color: palette.accent }), 0.3, 0.29, 0.11), { pitch: -20 });
  b.place([0.13, 0.034, -0.17], -14, () => pillow(b, p.paint({ finish: 'linen', color: '#efe6d3' }), 0.29, 0.27, 0.1), { pitch: -18 });
  const flags = Array.from({ length: 9 }, (_, i) => { const t = i / 8, y = door + 0.02 - 0.05 * Math.sin(t * Math.PI), k = 1 - y / apex; return [(t * 2 - 1) * a * k * 1.06, y, a * k + 0.028] as Vec3; });
  b.tube(trim, flags, 0.0022, { segments: 5, caps: false });
  flags.slice(0, -1).forEach((q, i) => { const n = flags[i + 1]!, l = lerp(q, n, 0.1), r = lerp(q, n, 0.9), low = add(lerp(q, n, 0.5), [0, -0.062, 0.006]); b.polygon(p.paint({ finish: 'cotton', color: TOYS[(i * 3 + 1) % TOYS.length]! }, 'thin'), [l, low, r], { bake: false }); });
}

export const kids: PieceSet = {
  'rocking-horse': { size: [0.33, 0.94, 0.96], build: rockingHorse }, 'teddy-bear': { size: [0.35, 0.45, 0.28], mount: 'top', build: teddy }, 'toy-box': { size: [0.83, 0.87, 0.49], solid: ({ w, d }) => [{ min: [-w / 2, 0, -d / 2], max: [w / 2, 0.44, d / 2] }], build: toyBox }, 'building-blocks': { size: [0.3, 0.38, 0.25], mount: 'top', build: buildingBlocks },
  'kids-desk': { size: [0.9, 0.82, 0.86], build: kidsDesk }, 'kids-table': { size: [0.7, 0.5, 0.7], build: kidsTable }, 'crayon-set': { size: [0.42, 0.02, 0.46], mount: 'top', build: crayonSet }, 'changing-table': { size: [0.92, 0.95, 0.52], build: changingTable }, 'nursery-glider': { size: [0.74, 1.05, 0.87], build: nurseryGlider },
  'play-tent': { size: [1.07, 1.55, 1.07], solid: ({ w, d }) => [{ min: [-w / 2, 0, -d / 2], max: [w / 2, 1, d / 2] }], build: playTent },
};
