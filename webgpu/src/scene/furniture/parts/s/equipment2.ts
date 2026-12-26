import { add, cross, curve, scale, subtract, unit, type BatchKind, type Brush, type Finish, type MeshBuilder, type Vec2, type Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { slab } from '../b/shapes';
import { chamfer, limb, loft as skin, pad } from '../d/shapes';
import { BLACK, BRASS, LOOSE, RUBBER, STEEL, TAU, roundRect, vary } from '../o/common';

export type Build = (p: Piece) => void;
/** Builds the variant that the text asks for, or else the first. */
export const variants = (list: readonly Build[]): Build => (p) => (list[Number(p.item.n ?? 1) - 1] ?? list[0]!)(p);
/** Whether there is room for what only shows up close. */
export const fine = (b: MeshBuilder): boolean => b.quality > 0.7;
export const tone = (p: Piece, color: string, finish: Finish = 'plastic', kind?: BatchKind): Brush => p.paint({ finish, color }, kind);
export const turned = (degrees: number, r: number): Vec2 => [Math.cos(degrees / 360 * TAU) * r, -Math.sin(degrees / 360 * TAU) * r];

/** Cut from a sheet that faces +z: an outline of [x, y] points, solid from `z0` to `z1`. */
export function plate(b: MeshBuilder, brush: Brush, outline: readonly Vec2[], z0: number, z1: number, bevel = 0, bottom = false): void {
  const ring = outline.map(([x, y]): Vec2 => [x, -y]);
  b.place([0, 0, 0], 0, () => { if (bevel > 0 && fine(b)) slab(b, brush, ring, z0, z1, { bevel, bottom }); else b.prism(brush, ring, z0, z1, { bake: false, bottom }); }, { pitch: 90 });
}
/** A plain round rod or pipe. */
export const rod = (b: MeshBuilder, brush: Brush, from: Vec3, to: Vec3, r: number, segments = 8, bevel = 0): void => b.cylinder(brush, from, to, r, { segments, bevel });
/** Things drawn on a surface that faces +y: a rectangle about [x, z], a round spot and a line `w` wide. */
export const mark = (b: MeshBuilder, brush: Brush, x: number, z: number, w: number, d: number, y: number): void => b.quad(brush, [x - w / 2, y, z + d / 2], [w, 0, 0], [0, 0, -d], { bake: false });
export const spot = (b: MeshBuilder, brush: Brush, at: Vec3, r: number, segments = 8): void => b.lathe(brush, at, [[r, 0], [0, 0]], segments);
export function line(b: MeshBuilder, brush: Brush, points: readonly Vec3[], w: number, up: Vec3 = [0, 1, 0]): void {
  const n = points.length - 1;
  b.grid(brush, n / b.quality, 1, (u, v) => { const i = Math.round(u * n), along = unit(subtract(points[Math.min(n, i + 1)]!, points[Math.max(0, i - 1)]!)); return add(points[i]!, scale(cross(up, along), (v - 0.5) * w)); });
}
/** Rows of writing on a sheet that faces +y, as thin gray bars from `x` on, `step` apart toward the viewer. */
export function writing(p: Piece, brush: Brush, [x, y, z]: Vec3, w: number, rows: number, step = 0.009): void {
  for (let i = 0; i < rows; i++) { const l = w * (i === rows - 1 ? 0.45 : 0.78 + p.random() * 0.22); mark(p.b, brush, x + l / 2, z + i * step, l, 0.0022, y); }
}

/** A cloth folded flat, a layer of `thick` for each fold; returns how high it lies. */
export function rag(p: Piece, brush: Brush, [x, z]: Vec2, w: number, d: number, { turn = 0, layers = 2, thick }: { turn?: number; layers?: number; thick: number }): number {
  const { b } = p, q = p.random() * 9;
  b.place([x, 0, z], turn, () => {
    for (let k = 0; k < layers; k++) {
      const top = k === layers - 1, s = k * 0.005;
      pad(b, brush, top ? 7 : 4, top ? 5 : 3, thick, (u, v, over) => [(u - 0.5) * (w - s * 2) + 0.004 * Math.sin(v * 5 + q + k), k * thick * 0.94 + over * (1 + (top ? 0.22 * Math.sin(u * 7 + q) * Math.sin(v * 6 + q) : 0)), (0.5 - v) * (d - s) + 0.004 * Math.sin(u * 6 + q * 2 + k)], 0.045);
    }
    b.occluder([-w / 2, 0, -d / 2], [w / 2, layers * thick * 0.8, d / 2]);
  });
  return layers * thick;
}

/** A cord or wire. Three sides are enough for something this thin, and leave more for its bends. */
export const cable = (b: MeshBuilder, brush: Brush, path: readonly Vec3[], r: number, smooth = 0): void => b.sweep(brush, [[r * 0.95, -r * 0.6], [-r * 0.95, -r * 0.6], [0, r]], smooth > 0 ? curve(path, b.segments(smooth, 1)) : path, { up: [0.21, 1, 0.13], smooth: true, caps: false });
/** Loose rings of cable lying on each other, from the outside in, as points for `cable`. */
export function coiled(p: Piece, [x, y, z]: Vec3, r: number, turns: number, thick: number, start = 0): Vec3[] {
  const n = p.b.segments(turns * 16, Math.ceil(turns * 10)), q = p.random() * TAU;
  return Array.from({ length: n + 1 }, (_, i): Vec3 => { const t = i / n, a = start + t * turns * TAU, k = r * (1 - 0.14 * t + 0.07 * Math.sin(a * 0.73 + q)); return [x + Math.cos(a) * k, y + thick * (1 + 1.5 * t * turns), z - Math.sin(a) * k * 0.88]; });
}
/** Red, black and yellow wires side by side along `path`, ending in a white plug that points along `turn`. */
export function wires(p: Piece, path: readonly Vec3[], turn: number, r: number, smooth = 3): void {
  const { b } = p, [cx, cz] = turned(turn, 1), end = path.at(-1)!, white = tone(p, '#e6e3da');
  for (const [k, color] of ['#b03026', '#222325', '#d3a52a'].entries()) cable(b, tone(p, color), path.map((at, i): Vec3 => { const off = (k - 1) * r * (i === 0 || i === path.length - 1 ? 2.3 : 4.4 + Math.sin(i * 2.1 + k * 1.7) * 2); return [at[0] - cz * off, at[1] + (i > 0 && i < path.length - 1 ? k * r * 0.5 : 0), at[2] + cx * off]; }), r, smooth);
  b.place(end, turn, () => {
    b.box(white, [-0.004, -r * 1.9, -r * 4.2], [0.018, r * 2.1, r * 4.2], { ...LOOSE, bevel: fine(b) ? 0.0012 : 0 });
    b.box(white, [0.004, r * 2, -r * 1.3], [0.021, r * 2.9, r * 1.3], LOOSE);
    for (const k of [-1, 0, 1]) b.quad(p.paint(BLACK), [0.0184, -r * 0.8, k * r * 2.6 + r * 0.8], [0, 0, -r * 1.6], [0, r * 1.6, 0], LOOSE);
  });
}

/** A countersunk screw lying down, its head toward `turn`; `turns` of its thread are drawn on it. */
export function screw(p: Piece, [x, y, z]: Vec3, turn: number, long: number, r: number, turns = 5): void {
  const { b } = p, head = r * 2.2, dark = tone(p, '#54585a', 'steel');
  b.place([x, y + (head + r * 0.6) / 2, z], turn, () => {
    b.place([long / 2, 0, 0], 0, () => b.lathe(p.paint(STEEL), [0, 0, 0], [[0, 0.0009], [head * 0.92, 0], [head, 0.0011], [r, head * 0.95], [r * 0.94, long * 0.8], [0, long]], 7, 34), { roll: 90 });
    b.quad(dark, [long / 2 + 0.0002, -head * 0.62, 0.001], [0, 0, -0.002], [0, head * 1.24, 0], LOOSE);
    if (fine(b)) for (let i = 0; i < turns; i++) { const at = long * (0.16 - i * 0.52 / turns), w = r * 0.86, y1 = r * 0.93; b.polygon(dark, [[at, y1, w], [at + 0.002, y1, w], [at + 0.0034, y1, -w], [at + 0.0014, y1, -w]], { bake: false }); }
  }, { roll: Math.atan((head - r * 0.6) / long) * 360 / TAU });
}

/** A small wheel with a knobbly tire, turning about X: blocks staggered left and right, a dished hub on the side `out` points to (1 is +x), or on both. */
export function knobbly(p: Piece, at: Vec3, r: number, w: number, metal: Brush, out?: 1 | -1): void {
  const { b } = p, m = b.segments(12, 7) * 2, hub = r * 0.56, points: Vec3[] = [], faces: [number, number, number][] = [], quad = (i: number, j: number, k: number, l: number): void => { faces.push([i, j, k], [i, k, l]); };
  for (let i = 0; i < m; i++) {
    const a = i / m * TAU, c = Math.cos(a), s = Math.sin(a), n = i * 4, q = (i + 1) % m * 4;
    for (const [side, low] of [[-1, i % 2], [1, 1 - i % 2]] as const) { const o = r * (1 - low * 0.12); points.push([side * w / 2, c * o, s * o], [side * w * 0.47, c * hub, s * hub]); }
    quad(n, q, q + 2, n + 2);
    if (out === 1) faces.push([m * 4, q, n]); else quad(n + 1, q + 1, q, n);
    if (out === -1) faces.push([m * 4, n + 2, q + 2]); else quad(n + 2, q + 2, q + 3, n + 3);
  }
  if (out) points.push([-out * w * 0.47, 0, 0]);
  b.place(at, 0, () => {
    b.mesh(p.paint({ finish: 'rubber', color: '#262627' }), points, faces, 34);
    for (const side of out ? [out] : [1, -1]) b.place([0, 0, 0], 0, () => b.lathe(metal, [0, w * 0.4, 0], [[hub * 1.04, 0], [hub * 0.45, -w * 0.07], [0, w * 0.1]], 7, 30), { roll: side * -90 });
  });
}

const box = (w: number, h: number): Vec2[] => [[-w / 2, -h / 2], [-w / 2, h / 2], [w / 2, h / 2], [w / 2, -h / 2]];
/** A section of flat steel for `sweep`, its edges broken where that shows. */
export const strap = (b: MeshBuilder, w: number, h: number): Vec2[] => (fine(b) ? chamfer(w, h, Math.min(w, h) * 0.28) : box(w, h));
const sunk = (p: Piece, at: Vec3, r = 0.0042): void => spot(p.b, p.paint(BLACK), at, r, 6);

/** A short steel ruler on y = 0, its scale toward the viewer. */
function ruler(p: Piece, at: Vec2, turn: number, long: number): void {
  const { b } = p, ink = p.paint(BLACK), n = b.segments(long / 0.0085);
  b.place([at[0], 0, at[1]], turn, () => {
    b.box(p.paint(STEEL), [-long / 2, 0, -0.012], [long / 2, 0.0018, 0.012], { skip: ['B'], occlude: false });
    for (let i = 1; i < n; i++) { const l = i % 5 === 0 ? 0.011 : 0.0065; mark(b, ink, -long / 2 + i / n * long, 0.012 - l / 2, 0.002, l, 0.0022); }
    spot(b, ink, [-long / 2 + 0.009, 0.0022, -0.004], 0.003, 7);
  });
}

const brackets: Build = (p) => {
  const { b } = p, iron = p.paint(p.own('steel', '#303236')), up: Vec3 = [0, 0, 1], n = fine(b) ? 8 : 4;
  const bracket = (): void => {
    b.sweep(iron, strap(b, 0.0042, 0.025), [[0.168, 0.0021, 0], [0.011, 0.0021, 0], [0.0045, 0.0045, 0], [0.0021, 0.011, 0], [0.0021, 0.128, 0]], { up });
    b.sweep(iron, strap(b, 0.0042, 0.015), Array.from({ length: n + 1 }, (_, i): Vec3 => { const t = i / n, a = t * Math.PI / 2; return [0.138 - 0.134 * Math.pow(Math.sin(a), 1.2) + 0.0005, 0.0045 + 0.1 * Math.pow(1 - Math.cos(a), 1.05), 0]; }), { up });
    for (const x of [0.03, 0.09, 0.154]) sunk(p, [x, 0.0045, 0]);
    for (const y of [0.045, 0.116]) b.place([0.0045, y, 0], 0, () => sunk(p, [0, 0, 0]), { roll: -90 });
  };
  b.place([-0.148, 0, -0.052], 24, bracket);
  b.place([0.162, 0.0125, 0.012], 189, bracket, { pitch: 90 });
  b.occluder([-0.15, 0, -0.12], [0.02, 0.01, -0.03]);
  ruler(p, [-0.03, 0.088], 5, 0.2);
};

const hinges: Build = (p) => {
  const { b } = p, brass = p.paint(BRASS), rust = tone(p, '#5f3d2d', 'concrete'), gap = p.paint(BLACK), y = rag(p, tone(p, '#8b8f92', 'velvet'), [0, 0], 0.345, 0.246, { thick: 0.0075 }), ease = { ...LOOSE, bevel: fine(b) ? 0.0009 : 0 };
  const barrel = (brush: Brush, l: number, r: number, tip: number): void => { b.lathe(brush, [0, 0, 0], [[0, -tip], [r, 0], [r, l], [0, l + tip]], 8, 40); if (fine(b)) for (const k of [0.32, 0.66]) b.lathe(gap, [0, k * l, 0], [[r * 1.02, 0], [r * 1.02, 0.0013]], 8); };
  b.place([-0.086, y, -0.042], 17, () => {
    for (const s of [-1, 1]) { b.box(brass, [Math.min(s * 0.004, s * 0.043), 0.0005, -0.045], [Math.max(s * 0.004, s * 0.043), 0.0035, 0.045], ease); for (const z of [-0.031, 0, 0.031]) sunk(p, [s * (z === 0 ? 0.031 : 0.021), 0.0038, z], 0.0037); }
    b.along([0, 0.0052, 0.045], [0, 0.0052, -0.045], (l) => barrel(brass, l, 0.0058, 0.006));
  });
  b.place([-0.122, y, 0.072], -5, () => {
    b.prism(rust, [[0.006, -0.019], [0.03, -0.0175], [0.13, -0.008], [0.143, -0.014], [0.158, -0.01], [0.166, 0], [0.158, 0.01], [0.143, 0.014], [0.13, 0.008], [0.03, 0.0175], [0.006, 0.019]], 0.0005, 0.0045, { bake: false });
    b.box(rust, [-0.038, 0.0005, -0.036], [-0.004, 0.0045, 0.036], LOOSE);
    for (const [x, z] of [[0.036, 0], [0.088, 0], [0.146, 0], [-0.024, -0.023], [-0.024, 0.023]] as const) sunk(p, [x, 0.0049, z], 0.004);
    b.along([0.001, 0.0055, 0.026], [0.001, 0.0055, -0.026], (l) => barrel(rust, l, 0.0068, 0.002));
  });
  b.place([0.108, y, 0.012], -14, () => {
    slab(b, brass, roundRect(0.044, 0.17, 0.02, fine(b) ? 3 : 1), 0.0005, 0.0045, { bevel: 0.0015 });
    b.lathe(brass, [0, 0.0045, -0.038], [[0.0155, 0], [0.0095, 0.008], [0.0085, 0.026]], 11);
    b.tube(brass, [[0, 0.028, -0.038], [-0.01, 0.0315, -0.036], [-0.04, 0.031, -0.03], [-0.085, 0.029, -0.029], [-0.1, 0.028, -0.034]], 0.0078, { segments: 8, smooth: 1, taper: (t) => 1.08 - 0.3 * t });
    spot(b, p.paint(BLACK), [0, 0.0048, 0.026], 0.0048); mark(b, p.paint(BLACK), 0, 0.034, 0.0042, 0.015, 0.0048);
    for (const z of [-0.073, 0.073]) spot(b, p.paint(STEEL), [0, 0.0049, z], 0.004, 6);
  });
};

/** A zigzag of wooden sticks, the first of them still folded up, their ends turning on steel rivets. */
const foldingRule: Build = (p) => {
  const { b } = p, wood = tone(p, p.item.color ?? '#e3b535', 'paintedWood'), shade = tone(p, '#d6a42a', 'paintedWood'), ink = p.paint(BLACK), steel = p.paint(STEEL), long = 0.124, ticks = fine(b) ? 12 : 4, folded = 3;
  let x = -0.16, z = -0.012;
  [58, 57.2, 58.6, -61, 60, -63, 57].forEach((turn, i) => {
    const [cx, cz] = turned(turn, long), open = i >= folded - 1, y = i < folded ? i * 0.0036 : i % 2 ? 0 : 0.0036;
    b.place([x + cx / 2, y, z + cz / 2], turn, () => {
      b.box(i % 2 ? shade : wood, [-long / 2 - 0.009, 0, -0.0085], [long / 2 + 0.009, 0.0034, 0.0085], LOOSE);
      if (open) for (let t = 1; t < ticks; t++) mark(b, ink, (t / ticks - 0.5) * long, 0.006 - (t % 5 ? 0 : 0.0015), 0.002, t % 5 ? 0.004 : 0.007, 0.0037);
    });
    if (open) { x += cx; z += cz; b.lathe(steel, [x, i === folded - 1 ? 0.0106 : 0.0072, z], [[0.0064, 0], [0.0054, 0.001], [0, 0.0012]], 7); }
  });
  b.place([0.122, 0, 0.074], 14, () => {
    const body = tone(p, '#dba626'), grip = p.paint(RUBBER), ring: Vec2[] = [[-0.034, 0], [0.03, 0], [0.0355, 0.006], ...Array.from({ length: fine(b) ? 11 : 5 }, (_, i): Vec2 => { const a = i / (fine(b) ? 10 : 4) * Math.PI; return [Math.cos(a) * 0.0365 - 0.0005, 0.031 + Math.sin(a) * 0.034]; }), [-0.037, 0.008]];
    plate(b, body, ring, 0.0135, 0.0185, 0.0035); b.place([0, 0, 0], 180, () => plate(b, body, ring.map(([a, h]): Vec2 => [-a, h]), 0.0135, 0.0185));
    plate(b, grip, ring.map(([a, h]): Vec2 => [a * 0.97, h * 0.98]), -0.0135, 0.0135);
    b.place([-0.001, 0.034, 0.0186], 0, () => { b.lathe(tone(p, '#c9ccca'), [0, 0, 0], [[0.022, 0], [0.021, 0.0012], [0, 0.0014]], 16); spot(b, ink, [0, 0.0016, 0], 0.008, 10); }, { pitch: 90 });
    b.grid(tone(p, '#e0b63c', 'plastic', 'thin'), 3, 2, (u, v) => [-0.034 - u * 0.092, 0.0036 + 0.0024 * Math.pow(2 * v - 1, 2), (0.5 - v) * -0.021]);
    for (let i = 1; i < 9; i += fine(b) ? 1 : 3) mark(b, ink, -0.034 - i * 0.01, 0.0068, 0.002, 0.006, 0.0058);
    b.box(steel, [-0.129, 0, -0.0105], [-0.1265, 0.0085, 0.0105], LOOSE); mark(b, steel, -0.121, 0, 0.013, 0.013, 0.0048);
  });
  b.place([-0.092, 0.0036, 0.086], 9, () => {
    const red = tone(p, '#a8322a', 'gloss'), nib = 0.062;
    b.sweep(red, chamfer(0.0135, 0.0072, 0.0022), [[-0.08, 0, 0], [nib, 0, 0]]);
    const cut = (k: number, x: number): Vec3[] => chamfer(0.0135, 0.0072, 0.0022).map(([a, h]): Vec3 => [nib + x, h * k, a * k]); skin(b, tone(p, '#d5b081', 'pine'), [cut(0.97, 0), cut(0.36, 0.017)]); skin(b, p.paint(BLACK), [cut(0.36, 0.017), cut(0.16, 0.022)], { end: true });
  });
};

const knobs: Build = (p) => {
  const { b } = p, brass = p.paint(p.own('brass', '#c9a157')), profile: readonly Vec2[] = fine(b) ? [[0.0145, 0], [0.0088, 0.008], [0.0095, 0.019], [0.0235, 0.0265], [0.0258, 0.034], [0.0208, 0.0418], [0.011, 0.0456], [0, 0.0468]] : [[0.0145, 0], [0.0088, 0.009], [0.0095, 0.019], [0.0258, 0.034], [0.0185, 0.0438], [0, 0.0468]];
  b.lathe(brass, [-0.068, 0, -0.03], profile, 15, 62);
  // On its side it touches down with its foot and the widest part of its head.
  b.place([0.066, 0.0139, 0.024], -146, () => { b.lathe(brass, [0, 0, 0], profile, 15, 62); b.place([0, 0, 0], 0, () => spot(b, p.paint(BLACK), [0, 0.0004, 0], 0.0042, 6), { roll: 180 }); }, { roll: -90 + 18.4 });
  for (const [x, z, turn] of [[-0.03, 0.07, 28], [0.036, 0.094, -64], [-0.106, 0.052, 168]] as const) screw(p, [x, 0, z], turn, 0.042, 0.003);
};

const handles: Build = (p) => {
  const { b, random } = p, oak = tone(p, p.item.color ?? '#b98a55', 'oak'), n = fine(b), section: Vec2[] = n ? [[0.0072, -0.005], [-0.0072, -0.005], [-0.0072, 0.0025], [-0.0042, 0.0052], [0.0042, 0.0052], [0.0072, 0.0025]] : [[0.0072, -0.005], [-0.0072, -0.005], [-0.006, 0.005], [0.006, 0.005]];
  b.grid(tone(p, '#a37d52', 'paper'), 7, 4, (u, v) => [(u - 0.5) * 0.352 + 0.002 * Math.sin(v * 9), 0.0012 + 0.0022 * Math.pow(Math.sin(u * 11), 2) * (1 - v) + 0.044 * Math.pow(Math.max(0, u + v - 1.72), 1.4), (0.5 - v) * 0.248]);
  for (let i = 0; i < 8; i++) {
    const wave = i === 5, half = wave ? 0.102 : 0.062, bow: readonly Vec2[] = wave ? Array.from({ length: n ? 13 : 8 }, (_, k): Vec2 => [k / (n ? 6 : 3.5) - 1, 0]) : n ? [[-1, 0], [-0.93, 0.7], [-0.72, 1], [0.72, 1], [0.93, 0.7], [1, 0]] : [[-1, 0], [-0.8, 1], [0.8, 1], [1, 0]];
    b.place([-0.151 + i * 0.043, 0.0075, vary(random, -0.012, 0.004)], vary(random, 0, 2.5), () => b.sweep(oak, section, bow.map(([s, up]): Vec3 => (wave ? [0.0125 * Math.sin((s + 1) * 4.6), 0.004 + 0.0045 * Math.cos((s + 1) * 4.6), -s * half] : [0, up * 0.0135, -s * half])), { smooth: wave && n }));
  }
};

/** A screwdriver lying with its tip toward `turn`. */
function driver(p: Piece, at: Vec3, turn: number, color: string): void {
  const { b } = p, columns = b.segments(5, 4) * 2;
  b.place(at, turn, () => {
    const R: readonly Vec2[] = [[0, -0.093], [0.0125, -0.088], [0.0148, -0.07], [0.0145, -0.04], [0.0085, -0.014], [0.011, -0.003], [0, 0.0005]], rows = R.length - 1;
    b.grid(tone(p, color, 'gloss'), columns / b.quality, rows / b.quality, (u, v) => { const j = Math.round(v * rows), [r, x] = R[j]!, i = Math.round(u * columns) % columns, k = r * (j > 1 && j < 4 && i % 2 ? 0.86 : 1), a = i / columns * TAU; return [x, 0.0148 + k * Math.cos(a), k * Math.sin(a)]; }, { closed: true });
    b.cylinder(p.paint({ finish: 'chrome' }), [0, 0.0148, 0], [0.088, 0.006, 0], 0.0033, { segments: 7, bevel: 0, caps: false });
    b.along([0.086, 0.0061, 0], [0.104, 0.0042, 0], () => b.lathe(p.paint(BLACK), [0, 0, 0], [[0.0033, 0], [0.0034, 0.01], [0.0009, 0.018]], 7));
  });
}

const saucer: Build = (p) => {
  const { b } = p, x = 0.066, z = -0.018;
  b.lathe(p.paint({ finish: 'porcelain', color: '#e6e2d8' }), [x, 0, z], [[0.038, 0], [0.071, 0.0168], [0.0695, 0.0192], [0.043, 0.0082], [0, 0.007]], 24, 50);
  b.occluder([x - 0.04, 0, z - 0.04], [x + 0.04, 0.012, z + 0.04]);
  for (const [dx, dz, turn, dy] of [[-0.018, -0.017, 200, 0], [0.019, -0.012, 66, 0], [-0.017, 0.013, -28, 0], [0.012, 0.022, 14, 0]] as const) screw(p, [x + dx, 0.0078 + dy, z + dz], turn, 0.032, 0.0026, 4);
  driver(p, [-0.078, 0, 0.066], 17, p.item.color ?? '#b2352c');
};

const jig: Build = (p) => {
  const { b } = p, ply = tone(p, '#d3b180', 'plywood'), steel = p.paint(STEEL), dark = p.paint(BLACK), ease = { bevel: fine(b) ? 0.0016 : 0 };
  b.place([-0.075, 0, 0.066], 7, () => {
    b.box(ply, [-0.098, 0, -0.045], [0.098, 0.015, 0.045], { ...ease, skip: ['B'] }); b.box(ply, [-0.098, 0.015, -0.045], [0.098, 0.042, -0.024], { ...ease, skip: ['B'] });
    for (const y of [0.005, 0.01]) b.quad(tone(p, '#a77e4d', 'pine'), [-0.0965, y - 0.001, 0.0453], [0.193, 0, 0], [0, 0.002, 0], LOOSE);
    for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.036; b.lathe(steel, [x, 0.015, 0.012], [[0.0112, 0], [0.0102, 0.003], [0.0064, 0.0032]], 9); spot(b, dark, [x, 0.0165, 0.012], 0.007, 7); }
  });
  drill(p, [0.07, 0, -0.045], -14);
};

/** A cordless drill on its side, its chuck pointing to the left and its battery toward the viewer. */
function drill(p: Piece, at: Vec3, turn: number): void {
  const { b } = p, teal = tone(p, p.item.color ?? '#2f7f86'), black = p.paint(BLACK), n = fine(b);
  b.place(at, turn, () => {
    b.along([0.078, 0.028, -0.052], [-0.05, 0.028, -0.052], () => {
      b.lathe(teal, [0, 0, 0], [[0, 0], [0.021, 0.003], [0.028, 0.017], [0.028, 0.07], [0.0235, 0.092]], 12, 40);
      b.lathe(black, [0, 0, 0], [[0.0235, 0.092], [0.0215, 0.105], [0.0192, 0.107], [0.0192, 0.12], [0.0075, 0.138]], 9, 30);
    });
    rod(b, p.paint(STEEL), [-0.058, 0.028, -0.052], [-0.098, 0.028, -0.052], 0.0032, 6);
    limb(b, teal, [{ at: [0.036, 0.026, -0.03], wide: 0.019, deep: 0.0185 }, { at: [0.045, 0.024, 0.012], wide: 0.0155, deep: 0.0165 }, { at: [0.053, 0.024, 0.05], wide: 0.0165, deep: 0.017 }], { segments: 9, spans: 1, dome: 0, rings: 1 });
    limb(b, black, [{ at: [0.051, 0.0245, -0.018], wide: 0.0105, deep: 0.019 }, { at: [0.0625, 0.0245, 0.04], wide: 0.0085, deep: 0.018 }], { segments: 8, spans: 1, dome: 0, rings: 1 });
    b.place([0.05, 0, 0.066], -10, () => { b.box(teal, [-0.036, 0.001, -0.019], [0.032, 0.05, -0.001], LOOSE); b.box(black, [-0.043, 0, 0], [0.034, 0.052, 0.024], { bevel: n ? 0.005 : 0 }); });
    b.box(black, [0.012, 0.018, -0.016], [0.026, 0.032, 0.002], LOOSE);
  });
}

const roller: Build = (p) => {
  const { b } = p, y = rag(p, tone(p, '#85878a', 'cotton'), [-0.045, 0.012], 0.24, 0.206, { turn: -8, thick: 0.0055 }), steel = p.paint(STEEL), white = tone(p, '#dcd6c6'), dark = tone(p, '#4a453d'), r = 0.034, n = fine(b) ? 20 : 12;
  // The wheel stands on its rim and leans on the end of its rod, its worn side with the rod toward the viewer.
  b.along([-0.102, y + r * 0.95, -0.022], [0.012, y + 0.006, 0.062], (l) => {
    const rim = Array.from({ length: n }, (_, i): Vec2 => { const a = i / n * TAU, k = r * (i === 6 ? 0.9 : i === 7 ? 0.95 : i % 5 ? 1 : 0.985); return [Math.cos(a) * k, Math.sin(a) * k]; }), small = rim.map(([x, z]): Vec2 => [x * 0.93, z * 0.93]);
    skin(b, white, ([[small, -0.0065], [rim, -0.004], [rim, 0.004], [small, 0.0065]] as const).map(([ring, up]) => ring.map(([x, z]): Vec3 => [x, up, -z])), { start: true, end: true, crease: 50 });
    b.lathe(steel, [0, 0.0066, 0], [[0.0145, 0], [0.0125, 0.0024], [0.0075, 0.003], [0.0062, 0.009]], 12, 30);
    for (const [a, wide] of [[6.5 / 20 * TAU, 0.0026], [5.1, 0.002]] as const) line(b, dark, [0.0142, 0.0195, 0.0245, 0.0312].map((k, i): Vec3 => { const c = a + [0, 0.13, -0.06, 0.05][i]!; return [Math.cos(c) * k, 0.0069, Math.sin(c) * k]; }), wide);
    b.cylinder(steel, [0, 0.008, 0], [0, l, 0], 0.0055, { segments: 9, bevel: fine(b) ? 0.0012 : 0 });
  });
  b.place([0.128, 0, -0.035], 162, () => {
    // An oiler: a bottom that clicks when pressed, a cone and a spout screwed onto it.
    const can = tone(p, p.item.color ?? '#a23b2e', 'gloss');
    b.lathe(steel, [0, 0, 0], [[0.034, 0], [0.039, 0.003], [0.039, 0.007], [0.036, 0.009]], 16, 30);
    b.lathe(can, [0, 0.0085, 0], [[0.0365, 0], [0.0355, 0.013], [0.022, 0.042], [0.0105, 0.053]], 16, 50); b.lathe(p.paint(BRASS), [0, 0.06, 0], [[0.0125, 0], [0.0125, 0.008], [0.007, 0.0105]], 8, 30);
    b.tube(steel, [[0, 0.066, 0], [0.012, 0.082, 0], [0.056, 0.114, 0], [0.105, 0.138, 0]], 0.0046, { segments: 6, taper: (t) => 1 - 0.62 * t }); b.occluder([-0.03, 0, -0.03], [0.03, 0.035, 0.03]);
  });
};

const probe: Build = (p) => {
  const { b } = p, black = tone(p, '#232426', 'rubber'), gray = tone(p, '#9a9ea0'), steel = p.paint(STEEL), ring = coiled(p, [0.028, 0, -0.022], 0.082, fine(b) ? 2.3 : 1.9, 0.0026, 2.7);
  cable(b, black, [[-0.066, 0.0062, 0.082], [-0.098, 0.005, 0.062], [-0.088, 0.003, 0.02], ...ring, [0.05, 0.012, 0.03], [0.1, 0.004, 0.062], [0.14, 0.0055, 0.075]], 0.0027);
  b.along([-0.072, 0.0074, 0.084], [0.07, 0.0154, 0.101], (l) => {
    b.lathe(black, [0, 0, 0], [[0.003, 0], [0.0046, 0.004], [0.0058, 0.024], [0.0068, 0.026]], 9, 30);
    b.lathe(gray, [0, 0, 0], [[0.0068, 0.026], [0.0068, 0.07], [0.0112, 0.073], [0.0064, 0.079], [0.0042, 0.108], [0.0022, 0.124]], 8, 30);
    rod(b, steel, [0, 0.122, 0], [0, l, 0], 0.0014, 5);
    if (fine(b)) b.lathe(steel, [0, 0, 0], [0, 1, 2].flatMap((i): Vec2[] => [[0.0021, 0.125 + i * 0.004], [0.0034, 0.127 + i * 0.004]]), 5, 20);
  });
  // The hook at the tip and the clip on its ground lead.
  b.tube(steel, [[0.068, 0.0153, 0.101], [0.076, 0.0158, 0.102], [0.08, 0.0152, 0.0975], [0.075, 0.0142, 0.0935]], 0.0015, { segments: 5 });
  cable(b, black, [[0.0, 0.0125, 0.092], [0.012, 0.015, 0.07], [0.045, 0.004, 0.06], [0.074, 0.005, 0.066]], 0.0016, 2);
  b.place([0.078, 0.005, 0.067], -14, () => { b.box(steel, [-0.008, -0.003, -0.0035], [0.008, 0.0035, 0.0035], LOOSE); if (fine(b)) for (const s of [-1, 1]) b.box(steel, [0.007, s * 0.0019 - 0.001, -0.0026], [0.023, s * 0.0019 + 0.001, 0.0026], LOOSE); });
  b.along([0.136, 0.0066, 0.0735], [0.164, 0.0075, 0.083], (l) => b.lathe(steel, [0, 0, 0], [[0.0045, 0], [0.0052, 0.007], [0.0078, 0.009], [0.0078, 0.02], [0.0062, 0.021], [0.0062, l], [0, l]], 8, 30));
};

export const hardware = variants([brackets, hinges, foldingRule, knobs, handles, saucer, jig, roller, probe]);
