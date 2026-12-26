import { add, cross, curve, scale, subtract, unit, type Brush, type Face, type MeshBuilder, type Vec2, type Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { loft } from '../b/shapes';
import { LOOSE, TAU, blend, times } from '../c/common';

/** Builds in millimetres. Cloth and knitting come out `fine` times finer than on furniture, as suits a thing that fits in a hand. */
export function inMillimetres({ b }: Piece, build: () => void, fine = 1): void {
  const before = new Map([...b.batches.values()].map((m) => [m, m.vertices]));
  b.place([0, 0, 0], 0, build, { scale: 0.001 });
  for (const m of b.batches.values()) if (m.kind !== 'print') for (let i = (before.get(m) ?? 0) * 2; i < m.vertices * 2; i++) m.uvs[i]! *= 0.001 * fine;
}

/** A stop along a stuffed body: its middle, half its size across, and half its size the other way where that differs. */
export type Stop = readonly [x: number, y: number, z: number, wide: number, deep?: number];
export interface Stuffing {
  /** The direction `wide` is measured in. */ across?: Vec3; columns?: number; spans?: number; /** How far the ends bulge, against their size. */ dome?: number;
  /** Rings that close each end; 0 leaves it open, inside something else. */ ends?: readonly [number, number];
  /** Only this part of the way around, in turns; for a body along +x a quarter is underneath and three quarters on top. */ arc?: readonly [number, number];
}
/** Something stuffed: ovals strung along a curve, never quite even, flat where it rests on the table, drawn in along the seams at the ends of its arc. */
export function stuffed({ b, random }: Piece, brush: Brush, stops: readonly Stop[], { across = [0, 0, 1], columns = 8, spans = 1, dome = 0.8, ends = [0, 1], arc: [from, to] = [0, 1] }: Stuffing = {}): void {
  const at = curve(stops.map(([x, y, z]): Vec3 => [x, y, z]), spans), size = curve(stops.map(([, , , w, d = w]): Vec3 => [w, d, 0]), spans), last = at.length - 1, whole = to - from === 1, phase = random() * TAU;
  const line = at.map((c, i) => ({ c, w: size[i]![0], d: size[i]![1], dir: unit(subtract(at[Math.min(last, i + 1)]!, at[Math.max(0, i - 1)]!)) }));
  const end = (i: number, way: 1 | -1, count: number): typeof line => (count > 1 ? [0.65, 1] : count > 0 ? [1] : []).map((t) => { const { c, w, d, dir } = line[i]!, a = t * Math.PI / 2; return { c: add(c, scale(dir, way * Math.sin(a) * Math.min(w, d) * dome)), w: w * Math.cos(a), d: d * Math.cos(a), dir }; });
  // Phones get fewer columns and rings, but not a quarter of the triangles.
  const rings = [...end(0, -1, ends[0]).reverse(), ...line, ...end(last, 1, ends[1])], n = rings.length - 1, k = Math.sqrt(b.quality);
  b.grid(brush, Math.max(2, columns * (to - from)) / k, n / k, (u, v) => {
    const { c, w, d, dir } = rings[Math.round(v * n)]!, other = unit(cross(dir, across)), side = cross(other, dir), a = (from + (to - from) * u) * TAU, r = (1 + 0.02 * Math.sin(2 * a + phase + v * 9)) * (whole || (u > 0 && u < 1) ? 1 : 0.95);
    const p = add(c, add(scale(side, Math.cos(a) * w * r), scale(other, Math.sin(a) * d * r)));
    return p[1] > 0 ? p : [p[0], 0, p[2]];
  }, { closed: whole });
}
export const both = (build: (side: 1 | -1) => void): void => { build(-1); build(1); };
/** Wire or cord along a path, for next to nothing; `up` is square to the plane it is bent in. On phones it is flat, or three-sided when it is thick. */
export function wire(b: MeshBuilder, brush: Brush, path: readonly Vec3[], r: number, { up = [0, 0, 1], sides = 3, closed = false }: { up?: Vec3; sides?: number; closed?: boolean } = {}): void {
  const n = b.quality > 0.7 ? sides : sides > 3 ? 3 : 2;
  b.sweep(brush, times(n, (i): Vec2 => [r * Math.cos(i * TAU / n), -r * Math.sin(i * TAU / n)]), path, { up, smooth: n > 2, caps: false, closed });
}
export const LEVEL: { up: Vec3 } = { up: [0, 1, 0] };
export const ink = (p: Piece): Brush => p.paint({ finish: 'gloss', color: '#17130f' });
/** A block with softened edges, which phones do without. */
export const block = (b: MeshBuilder, brush: Brush, min: Vec3, max: Vec3, bevel: number, skip: readonly Face[] = ['B']): void => b.box(brush, min, max, { ...LOOSE, skip, ...(b.quality > 0.7 ? { bevel } : {}) });
const fuzz = (p: Piece, color: string): Brush => p.paint({ finish: 'fur', color }), yarn = (p: Piece, color: string): Brush => p.paint({ finish: 'wool', color });
const bead = (p: Piece, brush: Brush, at: Vec3, r: number | Vec3, segments = 5): void => p.b.ellipsoid(brush, at, typeof r === 'number' ? [r, r, r] : r, { segments });
const eyes = (p: Piece, [x, y, z]: Vec3, r: number, segments = 5): void => both((s) => bead(p, ink(p), [x, y, s * z], r, segments));

/** A dome of felt patches: six around a hexagon, and a padded rim. */
function tortoise(p: Piece): void {
  const { b } = p, dark = fuzz(p, '#54794a'), pale = fuzz(p, '#9bb163'), skin = fuzz(p, '#b7a673'), swell = (u: number): number => Math.pow(Math.sin(Math.PI * u), 0.6);
  const dome = (turns: number, t: number, puff: number): Vec3 => { const a = turns * TAU, s = Math.sin(t * Math.PI / 2) * (1 + puff), c = Math.cos(t * Math.PI / 2) * (1 + puff); return [62 * s * Math.cos(a), 14 + 50 * c, -53 * s * Math.sin(a)]; };
  const top = (turns: number): number => 0.36 / Math.cos(((turns * 6 % 1) - 0.5) * TAU / 6);
  b.place([-14, 0, -8], -30, () => {
    for (let i = 0; i < 6; i++) b.grid(i % 2 ? dark : pale, 4, 3, (u, v) => { const a = (i + u) / 6; return dome(a, 0.84 + (top(a) - 0.84) * v, 0.055 * swell(u) * swell(v)); });
    b.grid(dark, 12, 2, (u, v) => dome(u, top(u) * (1 - v), 0.05 * Math.sqrt(v)), { closed: true });
    for (let i = 0; i < 12; i++) b.grid(i % 2 ? pale : dark, 2, 2, (u, v) => dome((i + u) / 12, 1.1 - 0.26 * v, 0.02 + 0.06 * swell(u) * swell(v)));
    both((s) => { stuffed(p, skin, [[30, 18, s * 27, 11], [48, 8, s * 48, 13, 10]], { ends: [0, 2] }); stuffed(p, skin, [[-32, 18, s * 27, 11], [-48, 8, s * 45, 13, 10]], { ends: [0, 2] }); });
    stuffed(p, skin, [[44, 18, 0, 11], [70, 27, 0, 10], [90, 39, 0, 15, 14], [100, 39, 0, 12, 11]], { columns: 9, spans: 2, ends: [0, 2] });
    stuffed(p, skin, [[-56, 13, 0, 7], [-74, 9, 0, 3]], { columns: 6 });
    eyes(p, [100, 45, 10.5], 3);
  });
}

function puppet(p: Piece): void {
  const { b } = p, wood = p.paint({ finish: 'wax', color: '#d3a877' }), coat = p.paint({ finish: 'wool', color: '#3d5f8e' }), red = p.paint({ finish: 'wool', color: '#b2382c' }), boots = p.paint({ finish: 'wax', color: '#6b4329' }), hose = p.paint({ finish: 'cotton', color: '#d9cdb4' }), right: Vec3 = [1, 0, 0];
  b.place([0, 0, -22], 12, () => {
    // The hem falls in folds around the seat.
    b.grid(coat, 14, 4, (u, v) => { const a = u * TAU, r = 1 + Math.pow(1 - v, 2) * 0.13 * Math.cos(a * 7), k = v * 4, w = 7 + 29 * Math.pow(1 - v, 0.8); return [w * r * Math.cos(a), k * 20, -w * 0.82 * r * Math.sin(a) - v * 5]; }, { closed: true });
    both((s) => {
      stuffed(p, coat, [[s * 12, 70, -4, 8], [s * 31, 52, 8, 9], [s * 33, 36, 26, 11]], { columns: 7, ends: [0, 0] }); stuffed(p, wood, [[s * 33, 33, 29, 7], [s * 32, 26, 37, 6.5]], { columns: 6, ends: [0, 2] });
      stuffed(p, hose, [[s * 13, 11, 18, 9.5], [s * 22, 10, 62, 8.5]], { across: right, columns: 6, ends: [0, 0] }); stuffed(p, boots, [[s * 22, 9, 62, 9.5], [s * 25, 13, 74, 9.5, 11], [s * 28, 27, 78, 8, 8]], { across: right, columns: 7, ends: [1, 1] });
      bead(p, ink(p), [s * 7.5, 103, 15.5], [2.2, 2.6, 2.2]); bead(p, p.paint({ finish: 'wax', color: '#c4705a' }), [s * 12, 94, 11.5], [4.5, 4, 4.5]);
    });
    b.ellipsoid(wood, [0, 98, -3], [20, 21, 20], { segments: 10 }); bead(p, wood, [0, 97, 18], [4, 4, 5]);
    stuffed(p, red, [[0, 108, -5, 21], [3, 124, -7, 14], [14, 137, -5, 8], [27, 132, 0, 4]], { across: right, columns: 10, spans: 2 }); bead(p, fuzz(p, '#e9dfc8'), [30, 128, 1], 6, 7);
  });
}

/** A knitted shoe with its toe toward +z, drawn shut with a ribbon. */
function bootie(p: Piece): void {
  const { b } = p, wool = yarn(p, '#efe4cb'), green = '#a3c096', lace = p.paint({ finish: 'cotton', color: green }, 'thin');
  loft(b, wool, ([[0.4, 0.1, 0.1, 0, 0.7], [0, 18, 43, 0, 1], [8, 23, 48.5, 0], [20, 23, 48, -1], [32, 19, 37, -11], [41, 17, 26, -21], [55, 20, 27.5, -22], [55.5, 16.5, 24, -22, 0.9], [38, 14, 20, -22, 0.4], [18, 0.1, 0.1, -22, 0.12]] as const).map(([y, x, z, cz, light = 0.95]) => ({ y, x, z, cz, light, n: 2.15 })), 14);
  const strip = (path: readonly Vec3[]): void => { const line = curve(path, 2), n = line.length - 1; b.grid(lace, 1, n, (u, v) => { const [x, y, z] = line[Math.round(v * n)]!; return [x, y + (u - 0.5) * 3.4, z + (0.5 - u) * 3.4]; }); };
  b.grid(lace, 13, 1, (u, v) => { const a = u * TAU; return [18.8 * Math.cos(a), 40 + 4.5 * v - 2.5 * Math.sin(a), -21 - 28.5 * Math.sin(a)]; }, { closed: true });
  both((s) => { strip([[0, 42, 9], [s * 12, 50, 13], [s * 22, 43, 17], [s * 13, 37, 19], [0, 41, 11]]); strip([[0, 41, 11], [s * 7, 37, 23], [s * 12, 27, 40]]); });
  bead(p, p.paint({ finish: 'cotton', color: green }), [0, 42, 10], [4, 3.5, 3]);
}
function booties(p: Piece): void { const { b } = p; b.place([30, 0, 6], 52, () => bootie(p)); b.place([-31, 14, -2], 8, () => bootie(p), { roll: -42 }); }

function duck(p: Piece): void {
  const { b } = p, yellow = p.paint({ finish: 'plastic', color: '#ecb92f' }), orange = p.paint({ finish: 'plastic', color: '#dc6f26' });
  b.place([4, 0, 0], -32, () => {
    stuffed(p, yellow, [[-50, 52, 0, 3], [-39, 41, 0, 13, 10], [-16, 28, 0, 29, 27], [11, 27, 0, 30, 28], [31, 32, 0, 21, 20]], { columns: 13, spans: 2, ends: [1, 2] });
    stuffed(p, yellow, [[14, 42, 0, 21], [20, 58, 0, 17], [25, 74, 0, 21.5], [26, 82, 0, 18]], { columns: 12, dome: 0.85, spans: 2, ends: [0, 2] });
    both((s) => stuffed(p, yellow, [[-41, 43, s * 15, 3, 4], [-18, 35, s * 25, 6, 13], [8, 32, s * 26, 5, 8]], { columns: 7, ends: [1, 1] }));
    stuffed(p, orange, [[42, 76, 0, 11, 6], [53, 74.5, 0, 12, 3], [61, 77, 0, 8, 1.6]]); stuffed(p, orange, [[42, 70, 0, 8, 4], [55, 70, 0, 7, 2]], { columns: 6 });
    eyes(p, [38.5, 82.5, 12.4], 3.2, 8);
  });
}

/** Two short stalks look over the edge of a rolled shell of two colors. `size` is its length in millimetres. */
export function snail(p: Piece, { body, stripes, size }: { body: string; stripes: readonly [string, string]; size: number }): void {
  const { b } = p, skin = fuzz(p, body), coil = stripes.map((c) => fuzz(p, c)), turns = 2.2, bands = 13;
  b.place([0, 0, 0], 0, () => {
    stuffed(p, skin, [[-58, 3, 0, 0.5, 0.5], [-30, 8, 0, 14, 9], [4, 9, 0, 18, 10], [30, 11, 0, 16, 11], [44, 24, 0, 12, 12], [49, 39, 0, 13, 12.5]], { columns: 8, spans: 2, ends: [0, 2] });
    both((s) => { stuffed(p, skin, [[50, 46, s * 6, 3.8], [54, 60, s * 11, 3.6]], { columns: 6 }); bead(p, ink(p), [57, 62, s * 12.5], 2.8); });
    // From its mouth above the neck the roll climbs over the back and winds in, never past its own middle; the bands get shorter as it gets thinner.
    for (let i = 0; i < bands; i++) b.grid(coil[i % 2]!, 8, 2 / b.quality, (u, v) => {
      const t = Math.pow((i + v) / bands, 1.25), a = -0.9 + t * turns * TAU, c = u * TAU, tip = Math.sqrt(1 - Math.pow(Math.max(0, (t - 0.9) / 0.1), 2) * 0.99), out = 5 + 22 * Math.pow(1 - t, 1.4) + (11 - 6.2 * t) * tip * Math.cos(c);
      return [-8 + Math.cos(a) * out, 37 + Math.sin(a) * out, -(12.5 + 3 * t) * tip * Math.sin(c)];
    }, { closed: true });
  }, { scale: size / 112 });
}

function whale(p: Piece): void {
  const { b } = p, blue = fuzz(p, '#5a83a8'), cream = fuzz(p, '#e8dcc3'), chip = p.paint({ finish: 'wax', color: '#4a2b1a' }), right: Vec3 = [1, 0, 0];
  const body: Stop[] = [[-48, 25, 0, 17, 16], [-30, 25, 0, 26, 25], [-4, 24, 0, 25, 24], [22, 23, 0, 15, 15], [40, 33, 0, 8, 8], [48, 50, 0, 5, 5]];
  b.place([-45, 0, -28], 24, () => {
    stuffed(p, blue, body, { arc: [0.46, 1.04], columns: 11, spans: 2, ends: [2, 1] }); stuffed(p, cream, body, { arc: [0.04, 0.46], columns: 11, spans: 2, ends: [2, 1] });
    both((s) => { stuffed(p, blue, [[49, 54, s * 3, 5, 4], [55, 62, s * 15, 9, 3.5], [63, 66, s * 25, 4, 2]], { across: right, columns: 6 }); stuffed(p, blue, [[-16, 16, s * 22, 6, 4], [-8, 7, s * 34, 7, 3], [0, 4, s * 42, 3, 2]], { across: right, columns: 6 }); });
    eyes(p, [-38, 31, 21.5], 2.8);
  });
  b.lathe(p.paint({ finish: 'porcelain', color: '#eeeae1' }), [58, 0, 32], [[25, 0], [46, 10], [47, 11.5], [44, 11.5], [25, 5.5], [0, 5]], 16, 50);
  b.place([58, 5.5, 32], 20, () => { b.lathe(p.paint({ finish: 'cork', color: '#c08c4c' }), [0, 0, 0], [[24, 0], [24.5, 5], [14, 9.4], [0, 10]], 12, 60); for (let i = 0; i < 4; i++) { const a = i * 2.4, r = i ? 15 : 3; b.lathe(chip, [r * Math.cos(a), 9.4 - r * 0.08, r * Math.sin(a)], [[3.6, -1.5], [2.4, 1.3], [0, 1.6]], 5, 80); } });
}

function otter(p: Piece): void {
  const { b } = p, brown = fuzz(p, '#80583a'), cream = fuzz(p, '#e6d5b4'), coral = p.paint({ finish: 'cotton', color: '#de7a62' }), up: Vec3 = [0, 1, 0];
  const body: Stop[] = [[98, 6, 0, 4, 3], [72, 8, 0, 11, 7], [48, 16, 0, 20, 15], [16, 24, 0, 29, 24], [-22, 25, 0, 25, 24], [-58, 25, 0, 16, 16]];
  b.place([-2, 0, 0], 14, () => {
    stuffed(p, brown, body, { arc: [-0.14, 0.64], columns: 10, spans: 2, ends: [1, 0] }); stuffed(p, cream, body, { arc: [0.64, 0.86], columns: 10, spans: 2, ends: [1, 0] });
    // The head rests on the table, its face turned a little to the side.
    b.place([-66, 23, 2], 0, () => {
      b.ellipsoid(brown, [0, 0, 0], [24, 21, 27], { segments: 10 }); b.ellipsoid(cream, [8, 6, 0], [16, 14, 22], { segments: 8 }); both((s) => bead(p, cream, [4, 17, s * 6], [8, 7.5, 8.5], 6)); bead(p, ink(p), [-3, 23, 0], [4, 3.4, 5.4]);
      both((s) => { bead(p, brown, [-15, 6, s * 22], [7, 7, 5]); bead(p, ink(p), [-11, 16.5, s * 12], 3); });
    }, { pitch: 38 });
    both((s) => {
      stuffed(p, brown, [[-36, 34, s * 20, 9], [-26, 50, s * 25, 9], [-10, 60, s * 19, 7.5]], { across: up, columns: 7 });
      stuffed(p, brown, [[42, 22, s * 15, 10], [58, 30, s * 21, 9, 8], [68, 43, s * 24, 11, 5]], { columns: 7 });
    });
    b.place([-4, 55, 0], 12, () => { for (const s of [1, -1]) b.grid(coral, 4, 4, (u, v) => { const x = (u * 2 - 1) * s, z = 1 - v * 2, soft = (1 - Math.pow(x, 4)) * (1 - Math.pow(z, 4)); return [x * 21 * (1 - 0.1 * (1 - z * z) * x * x), s * 11 * Math.pow(soft, 0.6), z * 21 * (1 - 0.1 * (1 - x * x) * z * z)]; }); });
  });
}

/** Knitted, looking toward +x. */
function swan(p: Piece): void {
  const white = yarn(p, '#ece8dc');
  stuffed(p, white, [[-51, 46, 0, 0.5, 0.5], [-33, 31, 0, 14, 12], [-6, 20, 0, 24, 22], [16, 23, 0, 18, 20]], { columns: 8, spans: 2, ends: [0, 1] });
  stuffed(p, white, [[14, 30, 0, 15], [27, 48, 0, 10], [22, 70, 0, 8], [15, 88, 0, 7.5], [24, 103, 0, 8], [36, 101, 0, 9.5]], { columns: 6, spans: 2, dome: 0.7 });
  stuffed(p, fuzz(p, '#dc7a2c'), [[42, 98, 0, 6, 5], [57, 91, 0, 3, 2]], { columns: 6 }); eyes(p, [38, 104.5, 7.6], 2.2);
  both((s) => stuffed(p, white, [[-44, 38, s * 13, 0.6, 1], [-18, 32, s * 21, 7, 14], [6, 27, s * 18, 5, 9]], { columns: 5 }));
}
function swans(p: Piece): void { const { b } = p; b.place([-52, 0, 4], -8, () => swan(p), { roll: -5 }); b.place([52, 0, -4], 188, () => swan(p), { roll: -5 }); }

function mouse(p: Piece): void {
  const { b } = p, tin = p.paint({ finish: 'aluminium', color: '#9da1a4' }), felt = p.paint({ finish: 'velvet', color: '#a88f88' }), brass = p.paint({ finish: 'brass' }), bow = (x: number): number => 30 - x * x * 0.0055;
  ['#c9573f', '#e0a93a', '#5a8f7b', '#4c7aa3', '#d98a4e', '#8a75a3', '#6d9b58', '#d06a76'].forEach((color, i) => { const x = -92 + i * 26.5; b.lathe(p.paint({ finish: 'paper', color }), [x + 3 * Math.sin(i * 5), 0.6, bow(x) + 2 * Math.cos(i * 4)], [[11.5, 0], [0, 0]], 11); });
  b.place([-24, 0.6, bow(-24) - 2], -4, () => {
    b.place([0, 4, 0], 0, () => stuffed(p, tin, [[-32, 9, 0, 15, 14], [-12, 10, 0, 22, 21], [12, 8, 0, 18, 17], [30, 6, 0, 9, 9], [38, 5, 0, 4, 4]], { columns: 12, spans: 2, ends: [2, 1] }));
    bead(p, ink(p), [43, 9, 0], 3.4); eyes(p, [27, 19, 7.2], 2.2);
    both((s) => b.place([10, 25, s * 11], 0, () => { b.lathe(felt, [0, 0, 0], [[10.5, 0], [11, 1.2], [0, 0.4]], 9, 50); b.lathe(felt, [0, 0, 0], [[0, 0], [10.5, 0]], 9); }, { roll: -62, pitch: s * 24 }));
    for (const x of [-20, 14]) b.cylinder(ink(p), [x, 5.5, -16], [x, 5.5, 16], 5.5, { segments: 8, bevel: 0 });
    b.tube(p.paint({ finish: 'leather', color: '#4b3a33' }), [[-42, 12, 0], [-58, 5, 3], [-70, 1.6, 13], [-84, 1.6, 9]], 1.6, { segments: 5, smooth: 1 });
    // A key with two round lobes stands out of its back.
    b.place([-12, 31, -3], 14, () => { b.cylinder(brass, [0, 0, 0], [0, 15, 0], 2.8, { segments: 6, bevel: 0, caps: false }); both((s) => wire(b, brass, times(7, (i): Vec3 => { const a = i / 7 * TAU; return [s * (10 + 8 * Math.cos(a)), 23 + 9.5 * Math.sin(a), 0]; }), 2.7, { closed: true })); }, { pitch: -34 });
  });
}

function beetle(p: Piece): void {
  const { b } = p, rubber = p.paint({ finish: 'plastic', color: '#211f1e' }), shell = p.paint({ finish: 'gloss', color: '#c8392b' });
  b.place([-6, 0, -4], -34, () => {
    for (const arc of [[0.25, 0.75], [0.75, 1.25]] as const) stuffed(p, shell, [[-34, 13, 0, 14, 8], [-20, 14, 0, 23, 14], [0, 14, 0, 26, 16], [16, 13, 0, 22, 13]], { columns: 16, spans: 2, arc, dome: 0.6, ends: [2, 1] });
    stuffed(p, rubber, [[21, 13, 0, 20, 12], [33, 11, 0, 15, 9]], { columns: 10, dome: 0.3, ends: [1, 1] }); stuffed(p, rubber, [[39, 9, 0, 11, 7], [46, 8, 0, 8, 5]], { dome: 0.5 });
    both((s) => {
      b.tube(rubber, [[48, 8, s * 5], [58, 9, s * 13], [68, 11, s * 9]], 2, { segments: 5, smooth: 2, caps: false, taper: (t) => 1 - 0.8 * t });
      for (const [x, out] of [[18, 10], [2, 0], [-14, -12]] as const) b.tube(rubber, [[x, 9, s * 16], [x + out * 0.7, 17, s * 34], [x + out * 1.5, 2, s * 45], [x + out * 2, 1.5, s * 52]], 2.6, { segments: 5, caps: false, taper: (t) => 1 - 0.65 * t });
    });
  });
}

/** A paper flower: three rings of petals, each shorter, steeper and paler than the one below. */
function marigold(p: Piece, [x, z]: Vec2, r: number): void {
  const { b, random } = p, turn = random() * TAU, fresh = random() * 0.2;
  b.place([x, 0, z], 0, () => {
    for (const [n, tip, low, high, wide, color] of [[9, 1.02, 0.34, 0.14, 0.4, '#bd5119'], [8, 0.8, 0.4, 0.56, 0.36, '#d1661b'], ...(b.quality > 0.7 ? [[6, 0.46, 0.46, 0.92, 0.3, '#dc7a20']] as const : [])] as const) {
      const petal = p.paint({ finish: 'paper', color: blend(color, '#f0b040', fresh) }, 'thin');
      for (let i = 0; i < n; i++) { const a = turn + (i + n * 0.1 + random() * 0.35) / n * TAU, k = r * (0.92 + 0.16 * random()), c = Math.cos(a), q = Math.sin(a), at = (out: number, up: number, side: number): Vec3 => [c * out * k - q * side * k, up * k, -q * out * k - c * side * k]; b.polygon(petal, [at(0, low, 0), at(tip * 0.88, high, wide), ...(b.quality > 0.7 ? [at(tip, high, wide * 0.3), at(tip * 0.94, high, -wide * 0.3)] : [at(tip, high, 0)]), at(tip * 0.9, high, -wide)], { bake: false }); }
    }
  });
}
function parade(p: Piece): void {
  const { b } = p, stick = p.paint({ finish: 'wax', color: '#d6b483' });
  for (const [i, [color, turn]] of ([['#dd7a2b', 25], ['#e6b93c', 3], ['#3f6fa3', -19]] as const).entries()) b.place([-66, i * 1.5, -2 + i * 5], turn, () => {
    b.cylinder(stick, [-30, 1.8, 0], [122, 1.8, 0], 1.8, { segments: 5, bevel: 0 });
    b.grid(p.paint({ finish: 'paper', color }, 'thin'), 6, 2, (u, v) => [62 + 58 * u, 2 + (1 + Math.sin(u * 5 + i * 2)) * 3 * (0.35 + v), 1 - 40 * v - 3 * u * v]);
  });
  const cord = times(7, (i): Vec3 => [-90 + i * 30, 2, 60 + 10 * Math.sin(i * 1.5 + 0.4)]);
  wire(b, p.paint({ finish: 'cotton', color: '#8d7a4d' }), cord, 1.4, LEVEL); for (const [x, , z] of cord) marigold(p, [x, z], 16);
}

function bucket(p: Piece): void {
  const { b } = p, yellow = p.paint({ finish: 'plastic', color: '#e5b32f' }), red = { finish: 'plastic', color: '#bf3527' } as const, spade = p.paint(red), sand = p.paint({ finish: 'sand', color: '#d2b588' });
  b.lathe(yellow, [0, 0, 0], [[33, 0], [35, 2], [44, 66], [46, 67], [47, 78], [50, 79], [50, 85], [46, 85], [41, 50]], 20, 40);
  b.grid(sand, 14, 3, (u, v) => { const a = u * TAU, r = 43.5 * (1 - v); return [r * Math.cos(a), 66 + 8 * v + 3 * Math.sin(a * 2 + 1) * (1 - v), -r * Math.sin(a)]; }, { closed: true });
  both((s) => b.cylinder(yellow, [s * 47, 80, 0], [s * 54, 80, 0], 4, { segments: 6, bevel: 0 }));
  wire(b, p.paint({ finish: 'plastic', color: '#e9e2d2' }), times(9, (_, t): Vec3 => { const a = (t - 0.5) * Math.PI; return [Math.sin(a) * 52, 81 - Math.cos(a) * 16, Math.cos(a) * 54]; }), 2.4, LEVEL);
  // Sand is left on the rim where the spade was knocked off.
  for (let i = 0; i < 5; i++) { const start = -2.8 + i * 1.1 + p.random() * 0.5, long = 0.25 + p.random() * 0.4; b.grid(sand, 5, 2, (u, v) => { const a = start + u * long, swell = Math.pow(Math.sin(u * Math.PI), 0.7), r = 48 + (1 - 2 * v) * 1.8 * swell; return [r * Math.cos(a), 85.1 + 1.3 * swell * Math.sin(v * Math.PI), -r * Math.sin(a)]; }, { shade: () => 1 }); }
  b.place([10, 66, -8], 24, () => {
    b.cylinder(spade, [0, 8, 0], [0, 60, 0], 5, { segments: 8, bevel: 0, caps: false }); wire(b, spade, [[0, 55, 0], [-14, 65, 0], [-14, 78, 0], [14, 78, 0], [14, 65, 0], [0, 55, 0]], 4.4, { sides: 5 });
    b.grid(p.paint(red, 'thin'), 6, 3, (u, v) => { const x = u * 2 - 1; return [x * 26 * (0.8 + 0.2 * v), -8 + 26 * v - 3 * v * x * x, 7 * x * x - 5]; });
  }, { roll: -14, pitch: -10 });
}

const TOYS = [tortoise, puppet, booties, duck, (p: Piece) => snail(p, { body: '#6f8f4e', stripes: ['#d9803a', '#eadfc6'], size: 112 }), whale, otter, swans, mouse, beetle, parade, bucket];
/** How much finer than on furniture the cloth of each comes out. */
const FINE = [4, 3, 3.6, 1, 4, 4, 4, 3.6, 2, 1, 2, 1.5];
export const smallToy = (p: Piece): void => { const i = (Number(p.item.n) || 1) - 1; inMillimetres(p, () => TOYS[i]!(p), FINE[i]); };
