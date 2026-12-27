import type { Brush, Vec2, Vec3 } from '../geometry/MeshBuilder';
import { blend } from '../house/surfaces';
import type { Piece, PieceDef, PieceSet } from './kit';
import { makeBed } from './parts/a/bedding';
import { books, candle, pile, pot, tumbler, VASES } from './parts/a/fillers';
import { casework, lookFor, finished } from './parts/a/cases';
import { cabinet, pull, slab, spun, squareLeg, timber } from './parts/a/joinery';
import { ease, level, made, oval, roundRect, spread, type Shop } from './parts/a/shape';
import { button, cloth, cord, corners, foot, number, pad, tufting } from './parts/a/upholstery';

const CREAM = '#ece6da';
/** A duvet in the piece's own color, or one that suits the room. */
const duvetOf = (p: Piece): string => p.item.color ?? (p.random() < 0.5 ? CREAM : blend(p.palette.accent, CREAM, 0.45));
const NONE: PieceDef['solid'] = () => [];
const wall = (p: Piece, w: number, z0: number, z1: number, h: number): void => p.b.collider([-w / 2, 0, z0], [w / 2, h, z1]);

/** An upholstered board standing behind the pillows, facing +Z with its back at `z`. */
function headboard(k: Shop, brush: Brush, w: number, y0: number, h: number, z: number, look: 'border' | 'channels' | 'tufted', t = 0.085): void {
  pad(k, brush, [-w / 2, y0, z], [w / 2, h, z + t], { r: 0.022, edge: 0.03, crown: 0.003, room: true, step: 0.5 });
  const x = w / 2 - 0.065, low = 0.6, top = h - 0.075, face = z + t;
  if (look === 'channels') {
    const n = Math.max(5, Math.round(w / 0.17)), each = (w - 0.03) / n;
    const round = (t: number): number => Math.pow(1 - Math.pow(Math.abs(t), 3), 0.5), bow = (t: number): number => Math.sin((t - 0.5) * Math.PI), tall = h - 0.012 - low, levels = [0, 0.012, 0.04, 0.5, 1 - 0.04 / tall, 1 - 0.012 / tall, 1];
    for (let i = 0; i < n; i++) k.sheet(brush, 6, 6, (u, v) => { const a = bow(u), c = levels[Math.round(v * 6)] ?? v, y = low + tall * c, end = Math.min(1, (h - 0.012 - y) / 0.034); return [-w / 2 + 0.015 + each * (i + 0.5 + a / 2), y, face - 0.002 + 0.036 * round(a) * Math.sqrt(1 - Math.pow(1 - end, 2))]; }, { dim: ([x]) => 0.62 + 0.38 * round(((x + w / 2 - 0.015) / each - i) * 2 - 1) });
  } else if (look === 'border') {
    pad(k, brush, [-x, low, face - 0.012], [x, top, face + 0.02], { r: 0.014, edge: 0.012, crown: 0.002, step: 0.5 });
    k.at([0, 0, face + 0.002], () => cord(k, brush, ([[-x, low], [x, low], [x, top], [-x, top]] as const).flatMap(([a, y], i, all): Vec3[] => { const [b, c] = all[(i + 1) % 4]!; return [[a, y, 0], [(a + b) / 2, (y + c) / 2, 0]]; }), 0.005));
  } else {
    // Buttons and folds fall on the grid's own points, so a coarse one still draws them sharply.
    const n = Math.max(3, Math.round(2 * x / 0.24)), step = 2 * x / n, cols = n * 4, rows = Math.max(6, Math.round((top - low) / 0.0425)), line = (top - low) / rows, rise = line * 4, first = low + line * 2, deep = tufting(step, first, rise, 0.022);
    k.sheet(brush, cols, rows, (u, v) => { const a = -x + 2 * x * u, y = low + (top - low) * v, edge = Math.min(u * 2 * x, (1 - u) * 2 * x, v * (top - low), (1 - v) * (top - low)); return [a, y, face + 0.024 * ease(0, 0.05, edge) - deep.dent(a + x, y) * ease(0, 0.09, edge)]; }, { dim: ([a, y]) => deep.tone(a + x, y) });
    for (let j = 0; first + j * rise / 2 < top - 0.07; j++) for (let a = j % 2 ? step / 2 : step; a < 2 * x - 0.06; a += step) { const y = first + j * rise / 2; if (y > 0.85 || Math.abs(a - x) > x - 0.2) button(k, brush, [-x + a, y, face + 0.024 - 0.0235], 0.011); }
    k.at([0, 0, face + 0.004], () => cord(k, brush, [[-x, low, 0], [x, low, 0], [x, top, 0], [-x, top, 0]], 0.005));
  }
}

const upholstered = made((k, p) => {
  const { d, h, palette, random } = p, w = number(p.item.w) ?? 1.6, hw = w + 0.24, body = k.paint(p.own('linen', palette.fabric2.color ?? '#a89a88')), wood = k.paint(palette.wood), z = -d / 2, low = 0.1, look = ['cottage', 'mediterranean', 'farmhouse'].includes(palette.style) ? 'tufted' : ['modern', 'mid-century', 'scandi'].includes(palette.style) && random() < 0.5 ? 'channels' : 'border';
  k.block([-hw / 2, low, z], [hw / 2, h, z + 0.09], true); headboard(k, body, w + 0.02, low, h - 0.02, z, look);
  for (const s of [-1, 1]) pad(k, body, [s * (hw / 2 - 0.05) - 0.05, low, z], [s * (hw / 2 - 0.05) + 0.05, h, z + 0.23], { r: 0.03, edge: 0.04, crown: 0.004, step: 2, warp: ([x, y, c]) => [x, y, c - (c > z + 0.1 ? 0.075 * ease(h * 0.62, h, y) : 0)] });
  rails(k, body, w + 0.05, z + 0.08, d / 2, 0.36, low); for (const [x, c] of corners(w, d, 0.09, 0.12)) foot(k, wood, 'taper', x, c, low + 0.01, 0.01);
  makeBed(k, p, { w, l: d - 0.16, y: 0.3, z: z + 0.11, cover: random() < 0.5 ? CREAM : blend(palette.accent, CREAM, 0.5), quilt: p.item.quilt, side: 0.16, frame: 0.05 });
  wall(p, hw, z, z + 0.23, h); wall(p, w + 0.05, z, d / 2, 0.62);
});
/** Upholstered side and foot rails around a mattress sunk a little below them. */
function rails(k: Shop, body: Brush, w: number, z0: number, z1: number, top: number, low: number): void {
  for (const s of [-1, 1]) pad(k, body, [s * (w / 2 - 0.022) - 0.022, low, z0], [s * (w / 2 - 0.022) + 0.022, top, z1 - 0.046], { r: 0.012, edge: 0.016, crown: 0.002, step: 0.6 });
  pad(k, body, [-w / 2, low, z1 - 0.048], [w / 2, top, z1], { r: 0.014, edge: 0.016, crown: 0.002, step: 0.6 });
  k.block([-w / 2, low, z0], [w / 2, top - 0.03, z1], true);
}

const headboardBed = made((k, p) => {
  const { d, h, palette } = p, w = number(p.item.w) ?? 1.6, body = k.paint(cloth(p, palette.style === 'mid-century' || palette.style === 'modern' ? 'velvet' : 'linen')), metal = k.paint(palette.metal), z = -d / 2;
  headboard(k, body, w + 0.2, 0.1, h, z, 'channels'); rails(k, body, w + 0.04, z + 0.08, d / 2, 0.36, 0.1);
  for (const [x, c] of corners(w, d, 0.09, 0.12)) foot(k, metal, 'metal', x, c, 0.11);
  makeBed(k, p, { w, l: d - 0.16, y: 0.3, z: z + 0.125, cover: p.random() < 0.6 ? CREAM : blend(palette.fabric2.color ?? palette.accent, CREAM, 0.55), quilt: p.item.quilt, side: 0.15, frame: 0.045 });
  wall(p, w + 0.2, z, z + 0.13, h); wall(p, w + 0.04, z, d / 2, 0.6);
});

const sleigh = made((k, p) => {
  const { d, palette } = p, w = number(p.item.w) ?? 1.6, h = 1.05, wood = k.paint(palette.wood), W = w + 0.12, z = d / 2;
  // `dir` 1 curls toward +Z.
  const scroll = (tall: number, at: number, dir: 1 | -1): void => {
    const s = tall / 1.05, r = 0.062, top = 0.985 * s + 0.004 - r, curl = spread(k.b.segments(9, 6), 2.95, -1.2).map((a): Vec2 => [0.106 + r * Math.cos(a), top + r * Math.sin(a)]);
    const path = ([[0.02, 0.1], [0.03, 0.34 * s], [0.012, 0.58 * s], [0.03, 0.8 * s], ...curl] as Vec2[]).map(([o, y]): Vec3 => [0, y + (1 - s) * 0.03, at + dir * (o - 0.09)]), eye: Vec3 = [0, top + (1 - s) * 0.03, at + dir * 0.016];
    k.bar(wood, path, W - 0.036, 0.026, { up: [0, 0, dir], smooth: 1, bevel: 0.003, ends: 'soft' });
    // The curl is a solid roll that ends in a turned button.
    k.rod(wood, [[-W / 2 - 0.022, eye[1], eye[2]], [W / 2 + 0.022, eye[1], eye[2]]], 0.05, { segments: 14 });
    for (const x of [-1, 1]) spun(k, wood, [x * (W / 2 + 0.02), eye[1], eye[2]], [x * (W / 2 + 0.034), eye[1], eye[2]], [[0.026, 0], [0.026, 0.5], [0.021, 0.85], [0.01, 1]], 10, 'soft');
    for (const x of [-1, 1]) k.at([x * (W / 2 + 0.005), 0, 0], () => { k.bar(wood, [[0, 0, path[0]![2]], ...path], 0.05, 0.044, { up: [0, 0, dir], smooth: 1, bevel: 0.006 }); });
    for (const [a, c] of [[0.36 * s, 0.4 * s], [0.74 * s, 0.77 * s]] as const) k.brick(wood, [-W / 2 + 0.018, a, at + dir * (-0.065) - 0.018], [W / 2 - 0.018, c, at + dir * (-0.065) + 0.018], { bevel: 0.006, skip: 'EW' });
    k.block([-W / 2, 0.1, at - 0.07], [W / 2, tall * 0.9, at - 0.04], true);
  };
  scroll(h, -z + 0.17, -1); scroll(0.66, z - 0.17, 1);
  for (const s of [-1, 1]) k.board(wood, [s * (w / 2 + 0.04) - 0.016, 0.16, -z + 0.235], [s * (w / 2 + 0.04) + 0.016, 0.4, z - 0.235], { bevel: 0.005, room: true });
  makeBed(k, p, { w, l: d - 0.536, y: 0.3, z: -z + 0.268, cover: duvetOf(p), quilt: p.item.quilt, side: 0.09, foot: 0, gap: 0.03 });
  wall(p, W + 0.06, -z, -z + 0.2, h); wall(p, W, -z, z, 0.6);
});

const fourPoster = made((k, p) => {
  const { w, d, h, palette } = p, wood = k.paint(palette.wood), x = w / 2 - 0.045, z = d / 2 - 0.045, post: readonly Vec2[] = [[0.026, 0], [0.034, 0.03], [0.034, 0.05], [0.024, 0.06], [0.036, 0.1], [0.036, 0.3], [0.026, 0.32], [0.037, 0.36], [0.028, 0.42], [0.021, 0.88], [0.028, 0.9], [0.022, 0.915], [0.027, 0.93], [0.027, 1]];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { spun(k, wood, [sx * x, 0, sz * z], [sx * x, h - 0.09, sz * z], post, 10); k.turned(wood, [sx * x, h - 0.09, sz * z], [[0.027, 0], [0.012, 0.012], [0.03, 0.04], [0.026, 0.062], [0.008, 0.088]], { segments: 10 }); }
  for (const s of [-1, 1]) { k.brick(wood, [-x + 0.02, h - 0.14, s * z - 0.013], [x - 0.02, h - 0.1, s * z + 0.013], { bevel: 0.004, skip: 'EW' }); k.brick(wood, [s * x - 0.013, h - 0.14, -z + 0.02], [s * x + 0.013, h - 0.1, z - 0.02], { bevel: 0.004, skip: 'NS' }); k.board(wood, [s * x - 0.015, 0.24, -z + 0.02], [s * x + 0.015, 0.42, z - 0.02], { bevel: 0.004, skip: ['N', 'S'], room: true }); }
  arched(k, wood, x - 0.02, 0.24, 1.02, 0.17, -z, 0.024); k.board(wood, [-x + 0.02, 0.24, z - 0.013], [x - 0.02, 0.5, z + 0.013], { bevel: 0.005, skip: ['E', 'W'] });
  makeBed(k, p, { w: w - 0.13, l: d - 0.14, y: 0.33, z: -z + 0.03, cover: duvetOf(p), quilt: p.item.quilt, side: 0.1, foot: 0 });
  wall(p, w, -d / 2, d / 2, 0.62);
});
/** A solid board with a bowed top and a molding along it, facing +Z around `z`. */
function arched(k: Shop, wood: Brush, x: number, y0: number, y1: number, rise: number, z: number, t: number): void {
  const xs = spread(k.b.segments(12, 6) + 1, -x, x), top = (a: number): number => y1 + rise * Math.pow(Math.cos(a / x * Math.PI / 2), 0.8);
  for (const s of [1, -1]) k.sheet(wood, xs.length - 1, 1, (u, v) => { const a = (u * 2 - 1) * x * s; return [a, y0 + (top(a) - y0) * v, z + s * t / 2]; }, { uv: (u, v) => [y0 + v, u * 2 * x] });
  k.bar(wood, xs.map((a): Vec3 => [a, top(a) + 0.006, z]), t + 0.022, 0.026, { bevel: 0.008, ends: null }); k.block([-x, y0, z - t / 2], [x, y1, z + t / 2], true);
}

const canopy = made((k, p) => {
  const { w, d, h, palette, random } = p, metal = k.paint(palette.metal), sheer = k.paint({ finish: 'sheer', color: '#f0ebe0' }, 'thin'), x = w / 2 - 0.02, z = d / 2 - 0.02;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { k.brick(metal, [sx * x - 0.014, 0, sz * z - 0.014], [sx * x + 0.014, h, sz * z + 0.014], { bevel: 0.002 }); }
  for (const s of [-1, 1]) { k.brick(metal, [-x, h - 0.026, s * z - 0.012], [x, h - 0.002, s * z + 0.012], { bevel: 0.002, skip: 'EW' }); k.brick(metal, [s * x - 0.012, h - 0.026, -z], [s * x + 0.012, h - 0.002, z], { bevel: 0.002, skip: 'NS' }); k.brick(metal, [s * x - 0.013, 0.25, -z], [s * x + 0.013, 0.31, z], { bevel: 0.002, skip: 'NS' }); }
  for (const s of [-1, 1]) k.brick(metal, [-x, 0.25, s * z - 0.013], [x, 0.31, s * z + 0.013], { bevel: 0.002, skip: 'EW' });
  for (const y of [0.62, 1.16]) k.brick(metal, [-x, y, -z - 0.012], [x, y + 0.024, -z + 0.012], { bevel: 0.002, skip: 'EW' }); for (const a of spread(9, -x + 0.17, x - 0.17)) k.rod(metal, [[a, 0.63, -z], [a, 1.17, -z]], 0.0065, { segments: 6, ends: null });
  // Linen thrown over the frame, hanging at the four corners and sagging a little between the rails.
  const sag = (u: number, v: number): number => 0.05 * Math.sin(u * Math.PI) * Math.sin(v * Math.PI);
  k.sheet(sheer, 8, 10, (u, v) => [-x + 2 * x * u, h + 0.006 - sag(u, v), z - 2 * z * v]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const phase = random() * 6, tie = 1.02 + random() * 0.05;
    // Below its tie the curtain at the foot falls narrow and over the side of the duvet.
    k.sheet(sheer, 18, 8, (u, v) => { const y = h - 0.004 - (h - 0.05) * v, held = Math.exp(-(Math.pow((y - tie) / 0.42, 2))), low = sz > 0 ? Math.min(1, Math.max(0, tie - y) / 0.27) : 0, wide = 0.4 - 0.26 * held - 0.14 * low * (1 - held), q = u * wide, wave = 0.021 * Math.sin(u * 34 + phase) * (0.55 + 0.45 * v) * (1 - 0.45 * held); return [sx * (x + 0.031 + 0.052 * low + wave * 0.6), y, sz * (z - q)]; });
    k.rod(k.paint({ finish: 'linen', color: '#e3d8c2' }), Array.from({ length: 10 }, (_, i): Vec3 => { const a = i / 10 * 2 * Math.PI; return [sx * (x + 0.022) + 0.035 * Math.cos(a), tie, sz * (z - 0.07) + 0.085 * Math.sin(a)]; }), 0.006, { segments: 5, closed: true });
  }
  makeBed(k, p, { w: w - 0.12, l: d - 0.16, y: 0.29, z: -z + 0.025, cover: duvetOf(p), quilt: p.item.quilt, side: 0.17 });
  wall(p, w, -d / 2, d / 2, 0.6);
});

/** A low deck wider than its mattress, a slatted headboard, and side tables that grow out of it. */
const platform = made((k, p) => {
  const { d, palette } = p, w = number(p.item.w) ?? 2.2, h = 1.1, wood = k.paint(palette.wood.finish === 'paintedWood' ? { finish: 'walnut', color: '#5a3e2b' } : palette.wood), z = -d / 2, W = w + 0.9, slim = w < 1.3, narrow = Math.min(W, w + (slim ? 0.86 : 0.9));
  const n = Math.round(narrow / 0.13), each = narrow / n; for (let i = 0; i < n; i++) k.brick(wood, [-narrow / 2 + each * i + 0.006, 0.12, z + 0.022], [-narrow / 2 + each * (i + 1) - 0.006, h, z + 0.05], { bevel: 0.003, shift: i * 0.71, skip: 'NB' });
  k.board(wood, [-narrow / 2, 0.12, z], [narrow / 2, h, z + 0.02], { room: true }); k.brick(wood, [-narrow / 2 + 0.006, h - 0.02, z + 0.02], [narrow / 2 - 0.006, h - 0.004, z + 0.024], { bevel: 0, skip: 'NSEW' });
  k.board(wood, [-w / 2 - 0.05, 0.13, z + 0.05], [w / 2 + 0.05, 0.25, d / 2], { bevel: 0.006, room: true }); k.board(k.paint({ finish: 'paintedWood', color: '#1f1a17' }), [-w / 2 + 0.1, 0, z + 0.12], [w / 2 - 0.1, 0.13, d / 2 - 0.16], { skip: ['T', 'B'] });
  for (const s of [-1, 1]) {
    const x = s * (w / 2 + 0.255), a = 0.17; slab(k, wood, roundRect(a * 2, 0.4, 0.012, 2).map(([u, v]): Vec2 => [x + u, z + 0.27 + v]), 0.38, 0.41, { edge: 0.004, bottom: true, room: true });
    k.brick(wood, [x - a, 0.27, z + 0.052], [x + a, 0.38, z + 0.45], { bevel: 0.003, skip: 'N' }); k.b.quad(k.paint({ finish: 'paintedWood', color: '#17130f' }), [x - a + 0.008, 0.288, z + 0.4505], [2 * a - 0.016, 0, 0], [0, 0.076, 0], { bake: false }); k.brick(wood, [x - a + 0.011, 0.291, z + 0.445], [x + a - 0.011, 0.361, z + 0.459], { bevel: 0.002, skip: 'N' });
    // A glowing globe on a small turned foot.
    k.turned(k.paint(palette.metal), [x, 0.41, z + 0.22], [[0.05, 0], [0.052, 0.004], [0.05, 0.012], [0.03, 0.016], [0.03, 0.03]], { segments: 16, along: false }); k.turned(k.paint({ finish: 'gloss', color: '#fff2dd' }, 'shade'), [x, 0.436, z + 0.22], Array.from({ length: 8 }, (_, i): Vec2 => { const q = -Math.PI / 2 * 0.86 + i / 7 * Math.PI * 0.925; return [0.092 * Math.cos(q), 0.086 + 0.092 * Math.sin(q)]; }), { segments: 16, along: false }); p.lamp([x, 0.52, z + 0.22], 260);
    if (s > 0) pile(k, p, x + 0.01, 0.41, z + 0.36, 2, 0.13); else tumbler(k, [x + 0.04, 0.41, z + 0.38], 0.6, 0.031, 0.09);
  }
  makeBed(k, p, { w, l: d - 0.12, y: 0.25, z: z + 0.07, t: 0.23, cover: CREAM, quilt: p.item.quilt, side: 0.17, blanket: p.item.color ?? '#0f766e' });
  wall(p, narrow, z, z + 0.46, 0.55); wall(p, narrow, z, z + 0.05, h); wall(p, w + 0.1, z, d / 2, 0.5);
});

/** Posts, a railed or paneled head and a low foot around a narrow mattress. */
const single = made((k, p) => {
  const { w, d, h, palette } = p, wood = k.paint(palette.wood), x = w / 2 - 0.026, z = d / 2 - 0.026, bars = p.random() < 0.5 || ['scandi', 'modern'].includes(palette.style);
  for (const sx of [-1, 1]) { squareLeg(k, wood, sx * x, -z, h - 0.02, 0.05); squareLeg(k, wood, sx * x, z, 0.52, 0.05); k.board(wood, [sx * x - 0.012, 0.22, -z + 0.024], [sx * x + 0.012, 0.37, z - 0.024], { bevel: 0.004, skip: ['N', 'S'], room: true }); }
  k.brick(wood, [-w / 2 - 0.006, h - 0.035, -z - 0.032], [w / 2 + 0.006, h, -z + 0.032], { bevel: 0.006 }); k.brick(wood, [-w / 2 - 0.004, 0.505, z - 0.03], [w / 2 + 0.004, 0.532, z + 0.026], { bevel: 0.005 });
  if (bars) { for (const a of spread(Math.round((2 * x - 0.1) / 0.095), -x + 0.1, x - 0.1)) k.brick(wood, [a - 0.014, 0.36, -z - 0.009], [a + 0.014, h - 0.034, -z + 0.009], { bevel: 0.003, skip: 'TB' }); k.brick(wood, [-x + 0.024, 0.29, -z - 0.012], [x - 0.024, 0.37, -z + 0.012], { skip: 'EW' }); }
  else for (const y of [[0.3, 0.42], [0.425, 0.55], [0.555, 0.7], [0.705, h - 0.034]] as const) k.brick(wood, [-x + 0.022, y[0], -z - 0.01], [x - 0.022, y[1], -z + 0.01], { bevel: 0.004, skip: 'EW', shift: y[0] * 3 });
  k.brick(wood, [-x + 0.022, 0.22, z - 0.011], [x - 0.022, 0.505, z + 0.011], { bevel: 0.004, skip: 'EW' });
  makeBed(k, p, { w: w - 0.09, l: d - 0.1, y: 0.3, z: -z + 0.024, t: 0.2, cover: duvetOf(p), quilt: p.item.quilt, side: 0.075, foot: 0, blanket: p.random() < 0.6 ? palette.accent : null });
  wall(p, w, -d / 2, d / 2, 0.56);
});

/** A bed of iron as dormitories and sick rooms had them: a hoop of tube at each end with five bars in it and a brass ball on every post, sides of angle iron, a thin mattress. `color` is that of the blanket. */
const iron = made((k, p) => {
  const { w, d, h } = p, { b } = k, black = k.paint({ finish: 'gloss', color: '#25282b' }), ball = k.paint({ finish: 'brass', color: '#9c854c' }), x = w / 2 - 0.02, z = d / 2 - 0.02;
  for (const [at, top] of [[-z, h - 0.035], [z, Math.min(0.68, h - 0.035)]] as const) {
    for (const s of [-1, 1]) { b.cylinder(black, [s * x, 0, at], [s * x, top, at], 0.0145, { segments: 10, caps: false }); b.lathe(ball, [s * x, top - 0.004, at], [[0.017, 0], [0.017, 0.005], [0.009, 0.008], [0.017, 0.017], [0.0185, 0.024], [0.014, 0.033], [0, 0.038]], 12, 60); b.lathe(black, [s * x, 0, at], [[0.021, 0], [0.021, 0.02], [0.0145, 0.024]], 10); }
    for (const y of [0.34, top - 0.08]) b.cylinder(black, [-x, y, at], [x, y, at], 0.0105, { segments: 8, caps: false });
    for (const a of spread(5, -x + w * 0.16, x - w * 0.16)) b.cylinder(black, [a, 0.34, at], [a, top - 0.08, at], 0.0065, { segments: 6, caps: false });
  }
  for (const s of [-1, 1]) k.board(black, [s * x - 0.005, 0.265, -z], [s * x + 0.005, 0.31, z], { bevel: 0.001, skip: ['N', 'S'], room: true });
  makeBed(k, p, { w: w - 0.075, l: d - 0.09, y: 0.3, z: -z + 0.022, t: 0.16, cover: p.item.color ?? '#8c8e8d', quilt: p.item.quilt, side: 0.09, foot: 0, blanket: null });
  wall(p, w, -d / 2, d / 2, 0.52);
});

/** An upright ladder in front of x or z = 0, its steps toward +Z, standing on the floor up to `h`. */
function ladder(k: Shop, wood: Brush, h: number, wide: number, rungs: number): void {
  for (const s of [-1, 1]) k.brick(wood, [s * wide / 2 - 0.013, 0, 0], [s * wide / 2 + 0.013, h, 0.045], { bevel: 0.004, skip: 'B' });
  for (let i = 1; i <= rungs; i++) k.brick(wood, [-wide / 2 + 0.012, h * i / (rungs + 0.7) - 0.012, 0.002], [wide / 2 - 0.012, h * i / (rungs + 0.7) + 0.012, 0.043], { bevel: 0.004, skip: 'EW' });
}
/** A slatted guard along a bunk's side, open for the ladder between `gap`. */
function guard(k: Shop, wood: Brush, x: number, z0: number, z1: number, y0: number, y1: number): void {
  for (const y of [(y0 + y1) / 2 - 0.02, y1 - 0.055]) k.brick(wood, [x - 0.01, y, z0], [x + 0.01, y + 0.055, z1], { bevel: 0.004 });
  for (const z of spread(Math.max(2, Math.round((z1 - z0) / 0.5)), z0 + 0.05, z1 - 0.05)) k.brick(wood, [x - 0.02, y0, z - 0.024], [x - 0.0095, y1, z + 0.024], { bevel: 0.002 });
}

/** Two beds, one above the other, the ladder on the long side toward +X at the foot end. */
const bunk = made((k, p) => {
  const { d, palette, random } = p, w = p.w - 0.06, h = 1.7, wood = k.paint(palette.wood), x = w / 2 - 0.035, z = d / 2 - 0.035, cover = p.item.color ?? palette.accent, other = blend(palette.fabric2.color ?? palette.fabric.color ?? '#8f9aa0', CREAM, 0.25), swap = random() < 0.5;
  k.at([-0.03, 0, 0], () => {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { squareLeg(k, wood, sx * x, sz * z, h - 0.012, 0.066); k.brick(wood, [sx * x - 0.038, h - 0.014, sz * z - 0.038], [sx * x + 0.038, h, sz * z + 0.038], { bevel: 0.005 }); }
  for (const [i, y] of [0.25, 1.17].entries()) {
    for (const s of [-1, 1]) { k.board(wood, [s * x - 0.012, y, -z + 0.03], [s * x + 0.012, y + 0.13, z - 0.03], { bevel: 0.004, skip: ['N', 'S'], room: i === 0 }); for (const [a, c] of [[y, y + 0.13], [y + 0.3, y + 0.39], ...(s < 0 ? [[y + 0.42, y + 0.5]] : [])] as const) k.brick(wood, [-x + 0.03, a, s * z - 0.012], [x - 0.03, c, s * z + 0.012], { bevel: 0.004, skip: 'EW' }); }
    k.brick(wood, [-x + 0.012, y + 0.03, -z], [x - 0.012, y + 0.05, z], { bevel: 0, skip: 'NSEW' });
    makeBed(k, p, { w: w - 0.13, l: d - 0.14, y: y + 0.052, z: -z + 0.02, t: 0.16, cover: (i === 0) === swap ? cover : other, quilt: p.item.quilt, side: 0.03, foot: 0, pillows: 'one', blanket: null });
  }
  for (const s of [-1, 1]) guard(k, wood, s * (x - 0.004), -z + 0.03, s > 0 ? z - 0.52 : z - 0.03, 1.29, h - 0.06);
  k.at([w / 2 - 0.02, 0, z - 0.27], () => ladder(k, wood, 1.6, 0.4, 5), { turn: 90 });
  }); wall(p, p.w, -d / 2, d / 2, h);
});

/** A bed on tall posts with a desk under its head end and a ladder at its foot. */
const loft = made((k, p) => {
  const { w, palette, random } = p, d = p.d - 0.06, h = 1.75, wood = k.paint(palette.wood), x = w / 2 - 0.035, z = d / 2 - 0.035, y = 1.2;
  k.at([0, 0, -0.03], () => {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { squareLeg(k, wood, sx * x, sz * z, h - 0.01, 0.066); k.brick(wood, [sx * x - 0.037, h - 0.012, sz * z - 0.037], [sx * x + 0.037, h, sz * z + 0.037], { bevel: 0.005 }); }
    for (const s of [-1, 1]) { k.board(wood, [s * x - 0.012, y, -z + 0.03], [s * x + 0.012, y + 0.14, z - 0.03], { bevel: 0.004, skip: ['N', 'S'], room: true }); k.brick(wood, [-x + 0.03, y, s * z - 0.012], [x - 0.03, y + 0.14, s * z + 0.012], { bevel: 0.004, skip: 'EW' }); guard(k, wood, s * (x - 0.004), -z + 0.03, z - 0.03, y + 0.13, h - 0.05); }
    for (const [a, c] of [[y + 0.24, y + 0.32], [y + 0.38, y + 0.46]] as const) k.brick(wood, [-x + 0.03, a, -z - 0.011], [x - 0.03, c, -z + 0.011], { bevel: 0.004, skip: 'EW' });
    k.brick(wood, [-x + 0.012, y + 0.03, -z], [x - 0.012, y + 0.05, z], { bevel: 0, skip: 'NSEW' }); k.brick(wood, [-x + 0.03, 0.32, -z - 0.01], [x - 0.03, 0.4, -z + 0.01], { bevel: 0.004, skip: 'EW' });
    makeBed(k, p, { w: w - 0.13, l: d - 0.14, y: y + 0.052, z: -z + 0.02, t: 0.16, cover: duvetOf(p), quilt: p.item.quilt, side: 0.03, foot: 0, pillows: 'one', blanket: null });
    k.at([0, 0, d / 2 - 0.012], () => ladder(k, wood, y + 0.42, 0.42, 5));
    k.board(wood, [-x + 0.02, 0.715, -z - 0.01], [x - 0.02, 0.745, -z + 0.62], { bevel: 0.004, room: true }); k.board(wood, [-x + 0.02, 0.985, -z - 0.01], [x - 0.02, 1.005, -z + 0.22], { bevel: 0.003 });
    for (const s of [-1, 1]) k.brick(wood, [s * (x - 0.03) - 0.012, 0.6, -z + 0.03], [s * (x - 0.03) + 0.012, 0.716, -z + 0.6], { bevel: 0.003, skip: 'N' });
    const end = books(k, p, -x + 0.05, -x + 0.36, 1.005, 0.19, -z + 0.2, 0.17); pot(k, k.paint({ finish: 'ceramic', color: palette.accent }), [end + 0.14, 1.005, -z + 0.1], VASES[2]!.map(([r, y0]): Vec2 => [r * 0.6, y0 * 0.7]), 12); pile(k, p, x - 0.2, 0.745, -z + 0.2, 2 + Math.round(random()), 0.19);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) p.b.collider([sx * x - 0.04, 0, sz * z - 0.04], [sx * x + 0.04, h, sz * z + 0.04]);
    p.b.collider([-w / 2, y - 0.02, -d / 2], [w / 2, h, d / 2]); p.b.collider([-0.24, 0, d / 2 - 0.02], [0.24, 1.5, d / 2 + 0.05]); p.b.collider([-w / 2, 0.6, -d / 2], [w / 2, 1.01, -d / 2 + 0.66]);
  });});

const toddler = made((k, p) => {
  const { w, d, palette } = p, wood = k.paint(palette.wood), x = w / 2 - 0.02, z = d / 2 - 0.014, end = (h: number, at: number): void => { roundEnd(k, wood, w, h, at, 0.022); };
  end(0.55, -z); end(0.42, z);
  for (const s of [-1, 1]) { k.board(wood, [s * x - 0.01, 0.13, -z + 0.01], [s * x + 0.01, 0.24, z - 0.01], { bevel: 0.004, skip: ['N', 'S'], room: true }); k.brick(wood, [s * x - 0.009, 0.34, -z + 0.01], [s * x + 0.009, 0.4, -z + d * 0.55], { bevel: 0.006 }); k.brick(wood, [s * x - 0.009, 0.23, -z + d * 0.55 - 0.05], [s * x + 0.009, 0.36, -z + d * 0.55], { bevel: 0.004, skip: 'TB' }); }
  makeBed(k, p, { w: w - 0.07, l: d - 0.06, y: 0.15, z: -z + 0.016, t: 0.12, cover: duvetOf(p), quilt: p.item.quilt, side: 0.03, foot: 0, pillows: 'small', blanket: null, r: 0.04 });
});
/** A bed end cut from one board with round shoulders, standing on the floor and facing +Z. */
function roundEnd(k: Shop, wood: Brush, w: number, h: number, z: number, t: number): void {
  k.at([0, h / 2, z], () => slab(k, wood, roundRect(w, h, 0.07, 4).map(([a, c]): Vec2 => [a, c]), -t / 2, t / 2, { edge: 0.006, under: 0.006, bottom: true }), { pitch: 90 });
}

const house = made((k, p) => {
  const { d, palette } = p, w = number(p.item.w) ?? 0.96, h = 1.6, wood = k.paint(palette.wood), t = 0.045, x = w / 2 - t / 2, z = d / 2 - t / 2, eaves = 1.1;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.brick(wood, [sx * x - t / 2, 0, sz * z - t / 2], [sx * x + t / 2, eaves + 0.012, sz * z + t / 2], { bevel: 0.004 });
  const tilt = Math.atan2(h - eaves, w / 2);
  for (const sz of [-1, 0, 1]) for (const s of [-1, 1]) k.bar(wood, [[s * (w / 2 + 0.03), eaves - 0.03 * Math.tan(tilt) + 0.018, sz * z], [0, h - 0.012, sz * z]], t * 0.86, t, { up: [s * Math.sin(tilt), Math.cos(tilt), 0], bevel: 0.004, ends: 'hard' });
  k.brick(wood, [-t * 0.4, h - 0.05, -z - 0.03], [t * 0.4, h + 0.008, z + 0.03], { bevel: 0.004 });
  for (const s of [-1, 1]) { k.brick(wood, [s * x - 0.016, eaves - 0.03, -z + 0.02], [s * x + 0.016, eaves + 0.01, z - 0.02], { bevel: 0.004, skip: 'NS' }); k.board(wood, [s * x - 0.013, 0.07, -z + 0.022], [s * x + 0.013, 0.21, z - 0.022], { bevel: 0.004, skip: ['N', 'S'], room: true }); }
  for (const s of [-1, 1]) for (const y of s < 0 ? [0.07, 0.34, 0.56] : [0.07, 0.34]) k.brick(wood, [-x + 0.02, y, s * z - 0.012], [x - 0.02, y + 0.09, s * z + 0.012], { bevel: 0.004, skip: 'EW' });
  for (const a of spread(5, -x + 0.16, x - 0.16)) k.brick(wood, [a - 0.013, 0.16, -z - 0.008], [a + 0.013, 0.57, -z + 0.008], { bevel: 0.003, skip: 'TB' });
  makeBed(k, p, { w: w - 0.1, l: d - 0.1, y: 0.13, z: -z + 0.025, t: 0.17, cover: duvetOf(p), quilt: p.item.quilt, side: 0.05, foot: 0 });
  // A string of small flags along the ridge.
  const flags = [palette.accent, palette.fabric2.color ?? '#c8a46a', '#e9e0cf'], line = (a: number): Vec3 => [0, h - 0.05 - 0.07 * Math.sin((a + z) / (2 * z) * Math.PI), a]; k.rod(k.paint({ finish: 'cotton', color: '#e9e0cf' }), spread(k.b.segments(18, 9) + 1, -z, z).map(line), 0.0025, { segments: 5, ends: null });
  for (let i = 0; i < 9; i++) { const c = -z + 0.14 + (2 * z - 0.28) * i / 8, [, y] = line(c); k.mesh(k.paint({ finish: 'cotton', color: flags[i % 3]! }, 'thin'), [line(c + 0.05), line(c - 0.05), [0.004, y - 0.12, c]], [[0, 0.1], [0.1, 0.1], [0.05, 0]], [0, 1, 2], [0, 2, 1]); }
  wall(p, w, -d / 2, d / 2, 0.36); for (const sx of [-1, 1]) for (const sz of [-1, 1]) p.b.collider([sx * x - 0.03, 0, sz * z - 0.03], [sx * x + 0.03, eaves, sz * z + 0.03]);
});

/** Long side toward the room, one end higher than the other. */
const crib = made((k, p) => {
  const { w, d, h, palette } = p, wood = k.paint(p.item.color ? timber(p) : palette.wood), x = w / 2 - 0.02, z = d / 2 - 0.02, rail = h - 0.05, low = 0.26, fine = k.b.quality < 0.7 ? 0.12 : 0.07;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) squareLeg(k, wood, sx * x, sz * z, h - 0.01, 0.038, 0.006);
  for (const s of [-1, 1]) {
    for (const [y, t] of [[low, 0.05], [rail, 0.045]] as const) k.brick(wood, [-x + 0.012, y, s * z - 0.012], [x - 0.012, y + t, s * z + 0.012], { bevel: 0.005, skip: 'EW' });
    for (const a of spread(Math.round((2 * x - 0.08) / fine), -x + 0.065, x - 0.065)) k.rod(wood, [[a, low + 0.04, s * z], [a, rail + 0.01, s * z]], 0.0075, { segments: 6, ends: null });
    cribEnd(k, wood, s * x, d, low, h);
  }
  k.board(wood, [-x + 0.02, low + 0.02, -z + 0.014], [x - 0.02, low + 0.045, z - 0.014], { room: true });
  const white = k.paint({ finish: 'cotton', color: '#f3efe7' }); pad(k, white, [-x + 0.022, low + 0.045, -z + 0.016], [x - 0.022, low + 0.16, z - 0.016], { r: 0.04, edge: 0.03, crown: 0.006 });
  const cover = blend(palette.accent, CREAM, 0.6); k.sheet(k.paint({ finish: 'knit', color: cover }), 8, 6, (u, v) => { const a = (u - 0.5) * 0.46, c = 0.5 - v, r = Math.min(u, 1 - u, v, 1 - v); return [a - x * 0.42, low + 0.17 + 0.02 * ease(0, 0.2, r) + 0.008 * Math.sin(a * 21 + c * 9), c * (2 * z - 0.12)]; });
  teddy(k, p, [x - 0.24, low + 0.166, -0.06]);
});
/** The end of a crib: a frame of rails with bars, seen from the side. */
function cribEnd(k: Shop, wood: Brush, x: number, d: number, low: number, h: number): void {
  const z = d / 2 - 0.036; for (const [y, t] of [[low, 0.05], [h - 0.055, 0.045]] as const) k.brick(wood, [x - 0.011, y, -z], [x + 0.011, y + t, z], { bevel: 0.005, skip: 'NS' });
  k.brick(wood, [x - 0.008, low + 0.04, -z * 0.62], [x + 0.008, h - 0.05, z * 0.62], { bevel: 0.002, skip: 'TB' }); for (const c of [-0.82, 0.82]) k.rod(wood, [[x, low + 0.04, z * c], [x, h - 0.05, z * c]], 0.0075, { segments: 6, ends: null });
}
/** A small seated bear. */
export function teddy(k: Shop, p: Piece, at: Vec3): void {
  const fur = k.paint({ finish: 'fur', color: p.random() < 0.5 ? '#b08a62' : '#cbb596' }), dark = k.paint({ finish: 'gloss', color: '#241c18' }), ball = (c: Vec3, r: Vec3, n = 12): void => k.at(c, () => k.loft(fur, spread(7, -0.93, 0.93).map((t) => { const q = t * Math.PI / 2; return level(oval(r[0] * Math.cos(q), r[2] * Math.cos(q), n), r[1] * Math.sin(q)); }), { first: 'soft', last: 'soft' }));
  k.at(at, () => { ball([0, 0.06, 0], [0.05, 0.06, 0.044]); ball([0, 0.142, 0.006], [0.043, 0.04, 0.038]); ball([0, 0.132, 0.038], [0.019, 0.015, 0.017], 8); for (const s of [-1, 1]) { ball([s * 0.034, 0.177, 0], [0.015, 0.015, 0.008], 8); ball([s * 0.036, 0.018, 0.05], [0.018, 0.018, 0.036], 8); ball([s * 0.052, 0.08, 0.02], [0.015, 0.034, 0.016], 8); k.turned(dark, [s * 0.015, 0.149, 0.04], [[0.0035, 0], [0.003, 0.003]], { segments: 6 }); } k.turned(dark, [0, 0.137, 0.053], [[0.005, 0], [0.003, 0.003]], { segments: 6 }); }, { turn: 14 });
}

const nightstand = made((k, p) => {
  const { w, d, h, palette } = p, set = casework(k, p, true), low = 0.13, wood = k.paint(palette.wood);
  cabinet(k, { w: w - 0.02, d: d - 0.012 }, low, h, { ...set, top: { brush: wood, t: 0.022, over: 0.01 }, rows: [{ h: 1, cells: 1, kind: 'drawer' }, { h: 1, cells: 1, kind: 'drawer' }] });
  for (const [x, z] of corners(w, d, 0.05)) k.rod(wood, [[x + Math.sign(x) * 0.012, 0, z + Math.sign(z) * 0.012], [x, low + 0.003, z]], (t) => 0.0105 + 0.007 * t, { segments: 8 });
});
const nightstandSet = made((k, p) => {
  const variant = number(p.item.variant) ?? 0, top = pile(k, p, -0.045, 0, -0.01, variant === 1 ? 1 : 2, 0.14);
  if (variant === 0) { glasses(k, p, [-0.045, top, 0.01]); tumbler(k, [0.075, 0, 0.02], 0.6, 0.032, 0.095); }
  else if (variant === 1) { tumbler(k, [0.07, 0, -0.03], 0.45, 0.032, 0.095); candle(k, [0.085, 0, 0.055], 0.028, 0.055); }
  else { candle(k, [-0.045, top, -0.01], 0.032, 0.06); pot(k, k.paint({ finish: 'ceramic', color: p.palette.accent }), [0.075, 0, 0], VASES[2]!.map(([r, y]): Vec2 => [r * 0.42, y * 0.62]), 12); }
});
/** Reading glasses folded on a book. */
function glasses(k: Shop, p: Piece, [x, y, z]: Vec3): void {
  const rim = k.paint(p.random() < 0.5 ? { finish: 'plastic', color: '#3a241a' } : { finish: 'brass' });
  k.at([x, y + 0.018, z], () => { for (const s of [-1, 1]) { k.rod(rim, Array.from({ length: 12 }, (_, i): Vec3 => { const a = i / 12 * 2 * Math.PI; return [s * 0.031 + 0.023 * Math.cos(a), 0.017 * Math.sin(a), 0]; }), 0.0015, { segments: 4, closed: true }); k.rod(rim, [[s * 0.054, 0.004, 0], [s * 0.054, -0.004, -0.04], [-s * 0.01, -0.014, -0.048]], 0.0013, { segments: 5, smooth: 1 }); } k.rod(rim, [[-0.008, 0.005, 0], [0, 0.008, 0.001], [0.008, 0.005, 0]], 0.0014, { segments: 5 }); }, { turn: 18, pitch: -12 });
}

const bedsideTable = made((k, p) => {
  const { w, d, h } = p, set = casework(k, p, false), low = h - 0.26;
  const [open] = cabinet(k, { w, d }, low, h, { ...set, inset: true, rows: [{ h: 1, cells: 1, kind: 'drawer' }, { h: 1.1, cells: 1, kind: 'open' }] });
  for (const [x, z] of corners(w, d, 0.07)) spun(k, set.body, [x + Math.sign(x) * 0.05, 0, z + Math.sign(z) * 0.045], [x, low + 0.003, z], [[0.0095, 0], [0.013, 0.3], [0.019, 1]], 9);
  if (open) { pile(k, p, -w * 0.12, open.y0, 0, 2, Math.min(0.2, d * 0.5)); if (p.random() < 0.5) candle(k, [w * 0.27, open.y0, 0.03], 0.028, 0.06); }
});
const bedsideCabinet = made((k, p) => {
  const { w, d, h, palette } = p, set = casework(k, p, true), low = 0.14;
  cabinet(k, { w: w - 0.012, d: d - 0.01 }, low, h, { ...set, look: lookFor(palette.style), top: { t: 0.02, over: 0.006 }, rows: [{ h: 0.36, cells: 1, kind: 'drawer' }, { h: 0.7, cells: 1, kind: 'door' }] });
  for (const [x, z] of corners(w, d, 0.045)) squareLeg(k, set.body, x, z, low + 0.003, 0.036, 0.013);
});
/** A drum on a plinth with one curved door and a leather pull. */
const drumNightstand = made((k, p) => {
  const { w, h, palette } = p, r = w / 2, body = k.paint(finished(p)), n = k.b.segments(40, 20), dark = k.paint({ finish: 'paintedWood', color: '#1c1815' }), y0 = 0.055, y1 = h - 0.026, half = 0.62;
  const arcOf = (radius: number, from: number, to: number, count: number): Vec2[] => spread(count + 1, from, to).map((a): Vec2 => [radius * Math.sin(a), radius * Math.cos(a)]);
  k.loft(k.paint(palette.wood), [level(oval(r - 0.03, r - 0.03, n), 0), level(oval(r - 0.03, r - 0.03, n), y0)]);
  slab(k, body, oval(r, r, n), y1, h, { edge: 0.006, under: 0.004, bottom: true, room: true }); k.block([-r * 0.7, y0, -r * 0.7], [r * 0.7, y1, r * 0.7], true);
  const rest = arcOf(r - 0.012, half + 0.008, 2 * Math.PI - half - 0.008, k.b.segments(30, 14)); k.sheet(body, rest.length - 1, 1, (u, v) => { const [x, z] = rest[Math.round(u * (rest.length - 1))]!; return [x, y0 + (y1 - y0) * v, z]; }, { uv: (u, v) => [v * (y1 - y0), u * 1.1] });
  k.sheet(dark, 8, 1, (u, v) => { const a = -half - 0.02 + (2 * half + 0.04) * u; return [(r - 0.02) * Math.sin(a), y0 + (y1 - y0) * v, (r - 0.02) * Math.cos(a)]; });
  const door = arcOf(r - 0.011, -half, half, k.b.segments(12, 6)), inner = arcOf(r - 0.03, -half, half, k.b.segments(12, 6)); k.loft(body, [[y0 + 0.004, 0.002], [y0 + 0.006, 0], [y1 - 0.006, 0], [y1 - 0.004, 0.002]].map(([y, c]): Vec3[] => [...door.map(([x, z]): Vec3 => [x * (1 - c! * 2), y!, z * (1 - c! * 2)]), ...[...inner].reverse().map(([x, z]): Vec3 => [x, y!, z])]), { along: true });
  const a = half - 0.13; k.at([(r - 0.011) * Math.sin(a), (y0 + y1) / 2 + 0.05, (r - 0.011) * Math.cos(a)], () => pull(k, k.paint({ finish: 'leather', color: '#9a6a43' }), 'tab', 0, 0, 0), { turn: a * 180 / Math.PI });
});

export const beds: PieceSet = {
  'upholstered-bed': { size: [1.84, 1.35, 2.11], solid: NONE, build: upholstered },
  'headboard-bed': { size: [1.8, 1.3, 2.1], solid: NONE, build: headboardBed },
  'sleigh-bed': { size: [1.76, 1.05, 2.44], solid: NONE, build: sleigh },
  'four-poster-bed': { size: [1.6, 2.1, 2.09], solid: NONE, build: fourPoster },
  'canopy-bed': { size: [1.7, 2.2, 2.2], solid: NONE, build: canopy },
  'platform-bed': { size: [3.18, 1.1, 2.3], solid: NONE, build: platform },
  'single-bed': { size: [1, 0.9, 2], solid: NONE, build: (p) => (p.item.look === 'iron' ? iron : single)(p) },
  'bunk-bed': { size: [1.08, 1.7, 2], solid: NONE, build: bunk },
  'loft-bed': { size: [1, 1.75, 2.05], solid: NONE, build: loft },
  'toddler-bed': { size: [0.75, 0.55, 1.45], build: toddler },
  'house-bed': { size: [1, 1.62, 2], solid: NONE, build: house },
  crib: { size: [1.3, 0.97, 0.75], build: crib },
  nightstand: { size: [0.52, 0.57, 0.44], build: nightstand },
  'nightstand-set': { size: [0.25, 0.1, 0.21], mount: 'top', build: nightstandSet },
  'bedside-table': { size: [0.45, 0.56, 0.39], build: bedsideTable },
  'bedside-cabinet': { size: [0.46, 0.6, 0.43], build: bedsideCabinet },
  'drum-nightstand': { size: [0.43, 0.56, 0.43], build: drumNightstand },
};
