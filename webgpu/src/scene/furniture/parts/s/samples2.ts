import { cross, curve, length, subtract, type Brush, type MeshBuilder, type Surface, type Vec2, type Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { Shop } from '../a/shape';
import { outward, skin } from '../b/shapes';
import { LOOSE, TAU, about, between, blend, times } from '../c/common';
import { BRASS, roundRect } from '../o/common';
import { leaf } from './common';

export const SILVER: Surface = { finish: 'brushedSteel', color: '#cfd2d4' }, FELT: Surface = { finish: 'velvet', color: '#8b8e91' }, BLANK: Surface = { finish: 'paper', color: '#f1eee5' }, WIRE: Surface = { finish: 'blackMetal' };
/** Which look of its thing an item asks for, 1 if none. */
export const look = (p: Piece): number => (typeof p.item.n === 'number' ? p.item.n : 1);
/** A flat outline around a middle: its `i`-th point is `r(i)` away. */
export const rim = (n: number, r: (i: number) => number, [x, z]: Vec2 = [0, 0], start = 0): Vec2[] => times(n, (i) => { const a = start + i / n * TAU; return [x + Math.cos(a) * r(i), z - Math.sin(a) * r(i)]; });
/** As many points around as this device draws, in fours, so that a round picture fits exactly. */
export const round = (b: MeshBuilder, n: number, r: number, at?: Vec2): Vec2[] => rim(4 * b.segments(n / 4, 2), () => r, at);
/** Points [x, up] of something seen from the front, for a prism built `outward`. */
export const upright = (points: readonly Vec2[]): Vec2[] => points.map(([x, y]) => [x, -y]);
/** A thin sheet or plate over an outline, its picture on top. */
export const plate = (b: MeshBuilder, face: Brush, edge: Brush, outline: readonly Vec2[], y0: number, y1: number, holes: readonly (readonly Vec2[])[] = []): void => { b.prism(face, outline, y0, y1, { sides: edge, holes, bake: false }); };
/** A blank card folded into a tent. */
export function tent(p: Piece, [x, y, z]: Vec3, turn = 0, w = 0.05, h = 0.03): void {
  const { b } = p, paper = p.paint(BLANK);
  for (const s of [0, 180]) b.place([x, y + h * 0.92, z], turn + s, () => { b.box(paper, [-w / 2, -h, -0.0012], [w / 2, 0, 0], { ...LOOSE, skip: ['T', 'B'] }); }, { pitch: -23 });
}

/** A small owl of glazed clay on a turntable. */
const BODY: readonly Vec2[] = [[0, 0.001], [0.026, 0], [0.036, 0.018], [0.0395, 0.04], [0.035, 0.062], [0.031, 0.073], [0.0325, 0.086], [0.024, 0.101], [0, 0.106]];
function owl(p: Piece): void {
  const { b } = p, color = p.item.color ?? '#b98a5c', glazed = (c: string, k: number): Brush => p.paint({ finish: 'ceramic', color: blend(color, c, k) }), body = glazed(color, 0), dark = glazed('#20222a', 0.38), pale = glazed('#f1e9d6', 0.7);
  b.lathe(p.paint({ finish: 'plastic', color: '#d5d3cc' }), [0, 0, -0.022], [[0.08, 0], [0.08, 0.012], [0.077, 0.015], [0, 0.015]], 24, 40);
  b.place([0, 0.015, -0.018], 14, () => {
    skin(b, body, 16, BODY.length, (u, j) => { const [r, y] = BODY[j]!, a = u * TAU; return [Math.cos(a) * r, y, -Math.sin(a) * r * 0.92]; });
    b.grid(glazed('#f1e9d6', 0.42), 3, 4, (u, v) => { const y = 0.008 + v * 0.062, wide = Math.pow(Math.sin(Math.PI * (0.1 + v * 0.8)), 0.7), a = Math.PI / 2 - (u - 0.5) * 1.25 * wide, r = 0.0415 - Math.pow(Math.abs(y - 0.039), 2) * 9; return [Math.cos(a) * r, y, Math.sin(a) * r * 0.92 + 0.0006]; });
    for (const s of [-1, 1]) {
      b.place([s * 0.036, 0.043, -0.004], 0, () => { b.ellipsoid(dark, [0, 0, 0], [0.0075, 0.029, 0.021], { segments: 8 }); }, { roll: s * 9 });
      b.place([s * 0.0135, 0.0855, 0.0255], s * 24, () => { b.lathe(pale, [0, 0, 0], [[0.0145, 0], [0.0115, 0.0036], [0.006, 0.0036]], 9, 30); b.lathe(p.paint({ finish: 'gloss', color: '#16171a' }), [0, 0, 0], [[0.0068, 0.0025], [0.0045, 0.0062], [0, 0.0072]], 7, 60); }, { pitch: 84 });
      b.cylinder(dark, [s * 0.0165, 0.094, 0.002], [s * 0.0245, 0.113, 0.005], 0.0105, { top: 0.0012, segments: 6, bevel: 0, caps: false });
    }
    b.cylinder(p.paint({ finish: 'gloss', color: '#c98a35' }), [0, 0.083, 0.028], [0, 0.0715, 0.0385], 0.0055, { top: 0.0005, segments: 5, bevel: 0, caps: false });
    b.place([0, 0.02, -0.033], 0, () => { b.ellipsoid(dark, [0, 0, -0.012], [0.015, 0.0055, 0.03], { segments: 8 }); }, { pitch: -28 });
  });
}

/** A jar out of the ground: red clay with a white band, or green glass that shimmers. */
function vessel(p: Piece): void {
  const { b } = p, color = p.item.color ?? '#b3603a', n = Number.parseInt(color.slice(1), 16), glass = (n >> 8 & 255) > n >> 16, body = p.paint(glass ? { finish: 'gloss', color } : { finish: 'clay', color }), band = p.paint(glass ? { finish: 'chrome', color: blend(color, '#d9d6a0', 0.4) } : { finish: 'plaster', color: '#e8dfcd' });
  b.place([-0.035, 0, -0.01], 20, () => {
    b.lathe(body, [0, 0, 0], [[0.026, 0], [0.024, 0.006], [0.041, 0.022], [0.0525, 0.045]], 18, 60);
    b.lathe(band, [0, 0, 0], [[0.0525, 0.045], [0.0545, 0.056], [0.0525, 0.067]], 18, 60);
    b.lathe(body, [0, 0, 0], [[0.0525, 0.067], [0.041, 0.087], [0.0275, 0.098], [0.0275, 0.106], [0.033, 0.1145], [0.0225, 0.105], [0.0215, 0.088]], 18, 60); b.lathe(p.paint({ finish: 'clay', color: blend(color, '#1a1512', 0.75) }), [0, 0, 0], [[0.022, 0.092], [0, 0.088]], 9);
    for (const s of [-1, 1]) b.tube(body, [[s * 0.028, 0.105, 0], [s * 0.05, 0.108, 0], [s * 0.057, 0.094, 0], [s * 0.046, 0.079, 0]], 0.0052, { segments: 5, smooth: 2, caps: false });
  });
  b.place([0.075, 0.0025, 0.03], 0, () => { b.lathe(body, [0, 0, 0], [[0.032, 0], [0.033, 0.005], [0.014, 0.013], [0.0065, 0.016], [0.0105, 0.024], [0, 0.028]], 15, 60); }, { roll: 5 });
}

/** The escapement of a clock between two plates, large enough to be explained. */
function escapement(p: Piece): void {
  const { b } = p, brass = p.paint(BRASS), steel = p.paint(SILVER), hub = 0.078, r = 0.045, pivot = 0.144;
  b.box(p.paint({ finish: 'walnut', color: '#6b4630' }), [-0.07, 0, -0.038], [0.07, 0.016, 0.038], { ...LOOSE, bevel: b.quality === 1 ? 0.003 : 0 });
  const gap = (y0: number, y1: number): Vec2[] => { const x = (y: number): number => 0.0317 - 0.106 * y; return upright([[-x(y0), y0], [x(y0), y0], [x(y1), y1], [-x(y1), y1]]); }, full = b.quality === 1;
  // The plate in front is cut down to a cock, so that the anchor shows.
  outward(b, [0, 0, -0.018], () => { b.prism(brass, upright([[-0.036, 0.016], [0.036, 0.016], [0.0215, 0.153], [0.012, 0.168], [-0.012, 0.168], [-0.0215, 0.153]]), 0, 0.0025, { holes: [gap(0.026, 0.071), gap(0.086, 0.132)], bottom: true, bake: false }); });
  outward(b, [0, 0, 0.0155], () => { b.prism(brass, upright([[-0.036, 0.016], [0.036, 0.016], [0.0285, 0.084], [0.007, 0.0905], [0.0055, 0.149], [-0.0055, 0.149], [-0.007, 0.0905], [-0.0285, 0.084]]), 0, 0.0025, { holes: [gap(0.026, 0.07)], bottom: full, bake: false }); });
  for (const y of [0.032, hub, pivot]) b.cylinder(steel, [0, y, -0.018], [0, y, 0.0205], y === hub ? 0.005 : 0.0035, { segments: 7, bevel: 0 });
  outward(b, [0, hub, -0.0015], () => {
    const golden = p.paint({ finish: 'brass', color: '#cfa151' }), teeth = b.segments(24, 12), wheel = rim(teeth * 2, (i) => (i % 2 ? r * 0.82 : r)).map(([x, z], i): Vec2 => { if (i % 2 === 0) return [x, z]; const a = (i - 1 + 0.35) / teeth / 2 * TAU; return [Math.cos(a) * r * 0.82, -Math.sin(a) * r * 0.82]; });
    const gaps = times(5, (i) => [[0.08, 0.68], [0.5, 0.7], [0.92, 0.68], [0.75, 0.24], [0.25, 0.24]].map(([t, q]): Vec2 => { const a = (i + t!) / 5 * TAU; return [Math.cos(a) * r * q!, -Math.sin(a) * r * q!]; }));
    b.prism(golden, wheel, 0, 0.003, { holes: gaps, sides: null, bake: false }); b.prism(golden, wheel, 0, 0.003, { top: false, bake: false }); if (full) b.prism(golden, rim(16, () => r * 0.86), 0, 0.003, { holes: gaps, top: false, bottom: true, sides: null, bake: false });
  });
  const arm: Vec2[] = [[0.01, 0.009], [0.03, -0.004], [0.041, -0.021], [0.036, -0.038], [0.031, -0.022], [0.021, -0.01], [0.006, -0.007]];
  outward(b, [0, pivot, -0.002], () => { b.prism(steel, upright([[0, 0.013], ...arm, ...arm.map(([x, y]): Vec2 => [-x, y]).reverse()]), 0, 0.004, { bottom: true, bake: false }); });
  b.place([0, pivot, 0.0235], 0, () => {
    b.box(steel, [-0.0015, -0.1, -0.001], [0.0015, 0.004, 0.001], LOOSE);
    outward(b, [0, -0.103, -0.004], () => { b.lathe(brass, [0, 0, 0], [[0, 0], [0.013, 0.001], [0.0155, 0.004], [0.013, 0.007], [0, 0.0085]], 12, 50); });
  }, { roll: -9 });
}

/** A chain of small links along a path, each turned against the last. */
export function chain(b: MeshBuilder, brush: Brush, path: readonly Vec3[], wish = 0.0062): void {
  const size = wish * (b.quality < 1 ? 1.7 : 1), way = curve(path, 24), at: Vec3[] = [way[0]!];
  for (const [x, y, z] of way) { const q: Vec3 = [x, Math.max(size * 0.5, y), z], last = at.at(-1)!; if (Math.hypot(q[0] - last[0], q[1] - last[1], q[2] - last[2]) >= size) at.push(q); }
  for (let i = 0; i + 1 < at.length; i++) b.along(at[i]!, at[i + 1]!, (l) => {
    const wide = size * 0.46, thin = size * 0.2, [x, z] = i % 2 ? [wide, thin] : [thin, wide], y = l / 2, e = l * 0.16;
    b.mesh(brush, [[0, -e, 0], [x, y, 0], [0, y, z], [-x, y, 0], [0, y, -z], [0, l + e, 0]], [[0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 1], [5, 2, 1], [5, 3, 2], [5, 4, 3], [5, 1, 4]], 30);
  });
}
/** A round dial under a low glass in a turned case, facing up. */
function watch(p: Piece, r: number, metal: Surface, print: string, segments = 18): void {
  const { b } = p, body = p.paint(metal), face = r * 0.86;
  b.lathe(body, [0, 0, 0], [[r * 0.6, 0], [r * 0.97, r * 0.12], [r * 0.98, r * 0.38], [face, r * 0.44], [face, r * 0.36]], segments, 46);
  b.prism(p.print(print, ['#f2eee2'], 1, 'paper'), round(b, segments, face), 0, r * 0.37, { sides: null, bake: false });
  if (segments > 14) b.lathe(p.paint({ finish: 'gloss', color: '#e6ecea' }, 'glass'), [0, 0, 0], [[face, r * 0.42], [face * 0.7, r * 0.49], [0, r * 0.52]], segments, 60);
}
function pocketWatch(p: Piece): void {
  const { b } = p, silver = p.paint(SILVER), r = 0.032, z0 = 0.036, z1 = -0.044, high = 0.038;
  // A velvet wedge holds it toward the visitor.
  b.mesh(p.paint({ finish: 'velvet', color: '#3a4250' }), [[-0.05, 0, z0], [0.05, 0, z0], [0.05, 0.003, z0], [-0.05, 0.003, z0], [-0.05, 0, z1], [0.05, 0, z1], [0.05, high, z1], [-0.05, high, z1]], [[0, 1, 2], [0, 2, 3], [3, 2, 6], [3, 6, 7], [1, 5, 6], [1, 6, 2], [4, 0, 3], [4, 3, 7], [5, 4, 7], [5, 7, 6]], 20);
  b.place([0, 0.0195, 0.002], 0, () => {
    b.place([0, 0, 0], -8, () => {
      watch(p, r, SILVER, 'samples:dial');
      b.cylinder(silver, [0, r * 0.2, -r * 0.96], [0, r * 0.2, -r * 1.2], 0.0032, { segments: 7, bevel: 0, caps: false }); b.cylinder(silver, [0, r * 0.2, -r * 1.18], [0, r * 0.2, -r * 1.4], 0.0056, { segments: 9, bevel: 0.001 });
      b.tube(silver, times(8, (_, t): Vec3 => { const a = (t * 1.5 - 0.25) * Math.PI; return [Math.cos(a) * 0.0105, r * 0.2, -r * 1.32 - Math.sin(a) * 0.0105]; }), 0.0014, { segments: 5, caps: false });
    });
  }, { pitch: Math.atan2(high - 0.003, z0 - z1) * 360 / TAU });
  chain(b, silver, [[0.012, 0.046, -0.05], [0.045, 0.04, -0.047], [0.066, 0.004, -0.03], [0.1, 0.003, -0.012], [0.098, 0.003, 0.03], [0.062, 0.003, 0.048], [0.084, 0.003, 0.072]], 0.0102);
}

const FOLDS = 20;
/** A folding fan, open on a page of notes. */
function fan(p: Piece): void {
  const { b } = p, k = new Shop(p), inner = 0.066, outer = 0.155, spread = 1.3, painted = p.print('samples:fan', ['#efe5cd'], 3.3, 'paper'), wood = p.paint({ finish: 'cherry', color: '#7a4a30' }), at = (t: number, r: number, y: number): Vec3 => { const a = (t * 2 - 1) * spread; return [Math.sin(a) * r, y, 0.082 - Math.cos(a) * r]; };
  b.place([-0.004, 0.0006, -0.002], 3, () => { leaf(b, p.print('samples:page', ['#f3f0e7'], 0.205 / 0.2, 'paper'), 0.205, 0.2); });
  b.place([0, 0.002, 0], -4, () => {
    const points: Vec3[] = [], uv: Vec2[] = [], group: number[] = [], faces: number[] = [];
    for (let i = 0; i < FOLDS; i++) for (const [s, r, v] of [[0, inner, 0], [1, inner, 0], [1, outer, 1], [0, outer, 1]] as const) { const up = (i + s) % 2; points.push(at((i + s) / FOLDS, r, 0.003 + up * (v ? 0.0085 : 0.0045))); uv.push([(i + s) / FOLDS, v]); group.push(i); }
    for (let i = 0; i < FOLDS; i++) faces.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    k.mesh(painted, points, uv, group, faces); k.done();
    for (let i = 0; i <= 10; i++) { const guard = i % 10 === 0, t = i / 10, y = 0.0012 + i * 0.0005; b.place([0, 0, 0.082], (0.5 - t) * 2 * spread / TAU * 360, () => { b.prism(wood, [[-0.0035, 0.012], [0.0035, 0.012], [guard ? 0.0062 : 0.0042, guard ? -outer : -inner - 0.006], [guard ? -0.0062 : -0.0042, guard ? -outer : -inner - 0.006]], y, y + (guard ? 0.0085 : 0.0018), { bake: false }); }); }
    b.lathe(p.paint(BRASS), [0, 0, 0.082], [[0.0042, 0.006], [0.0042, 0.0095], [0, 0.0112]], 9, 40);
  });
}

/** An open can of film. */
function filmCan(p: Piece): void {
  const { b } = p, steel = p.paint({ finish: 'brushedSteel', color: '#a9adb0' }), x = -0.068, z = -0.012, scale = 0.93, wound = p.paint({ finish: 'gloss', color: '#2e2019' });
  b.place([x, 0, z], 0, () => {
    b.lathe(steel, [0, 0, 0], [[0.083, 0], [0.085, 0.003], [0.085, 0.028], [0.0815, 0.028], [0.0815, 0.004], [0, 0.004]], 24, 50);
    b.lathe(wound, [0, 0, 0], [[0.071, 0.005], [0.071, 0.019], [0, 0.019]], 20, 40);
    b.place([0, 0, 0], 25, () => { const holes = times(5, (i): Vec2[] => rim(6, () => 0.0165, [Math.cos(i / 5 * TAU) * 0.044, Math.sin(i / 5 * TAU) * 0.044])); b.prism(p.paint(SILVER), round(b, 20, 0.0735), 0.0195, 0.021, { holes, sides: null, bake: false }); b.lathe(p.paint(SILVER), [0, 0, 0], [[0.0735, 0.0195], [0.0735, 0.021]], 20); b.lathe(steel, [0, 0, 0], [[0.013, 0.021], [0.013, 0.0245], [0.006, 0.0245], [0.006, 0.02]], 9, 40); });
  }, { scale });
  // The lid rests on the rim of the can.
  b.place([0.153, 0, -0.02], 0, () => { b.lathe(steel, [-0.087, 0, 0], [[0.087, 0], [0.087, 0.012], [0.083, 0.0135], [0.07, 0.0115], [0, 0.0115]], 22, 44); }, { scale, roll: -10.6 });
  const path: readonly Vec3[] = [[x + 0.03, 0.0185, 0.046], [x + 0.052, 0.034, 0.06], [x + 0.078, 0.03, 0.07], [x + 0.1, 0.006, 0.073], [x + 0.13, 0.001, 0.071], [x + 0.17, 0.0015, 0.074]], way = curve(path, 3), last = way.length - 1;
  const strip = (brush: Brush, off: number): void => { b.grid(brush, last / b.quality, 1 / b.quality, (u, v) => { const [q, y, w] = way[Math.round((off ? 1 - u : u) * last)]!; return [q, y + 0.0004 - off, w + 0.008 - v * 0.016]; }); };
  strip(p.print('samples:strip', ['#3b2a20'], 9, 'gloss'), 0); strip(wound, 0.0005);
}

/** A shell of ribs with crisp flanks. `at` faces d/du x d/dv; every second column is a furrow. */
function ribbed(b: MeshBuilder, brush: Brush, ribs: number, closed: boolean, at: (u: number, v: number, furrow: 0 | 1) => Vec3): void {
  const n = 2 * b.segments(ribs, 5), rows = b.segments(4, 3), points: Vec3[] = [], faces: [number, number, number][] = [], wide = closed ? n : n + 1;
  for (let j = 0; j <= rows; j++) for (let i = 0; i < wide; i++) points.push(at(i / n, j / rows, i % 2 as 0 | 1));
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const o = j * wide + i, q = j * wide + (i + 1) % wide; faces.push([o, q, q + wide], [o, q + wide, o + wide]); }
  b.mesh(brush, points, faces.filter(([i, j, k]) => length(cross(subtract(points[j]!, points[i]!), subtract(points[k]!, points[i]!))) > 1e-9), 22);
}
function shells(p: Piece): void {
  const { b } = p, shell = (color: string): Brush => p.paint({ finish: 'ceramic', color });
  b.place([-0.088, 0, 0.0], 12, () => {
    const pink = shell('#e6bfb0');
    // Its ribs fan out from the hinge.
    ribbed(b, pink, 10, false, (u, v, low) => { const s = u * 2 - 1, r = 0.058 * Math.pow(v, 0.9) * (1 - 0.13 * Math.pow(Math.abs(s), 3)) * (1 - low * 0.07 * v); return [Math.sin(s * 0.92) * r, 0.0002 + 0.017 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(v, 0.62))), 0.75) * (1 - Math.pow(s, 6)) * (1 - low * 0.2), 0.029 - Math.cos(s * 0.92) * r]; });
    b.prism(pink, [[-0.014, 0.03], [-0.0165, 0.019], [0.0165, 0.019], [0.014, 0.03]], 0, 0.0045, { bake: false });
  });
  // The whorls of a snail grow from its tip to its mouth; only their outsides are made.
  b.place([-0.004, 0.0265, -0.012], 52, () => {
    const body = shell('#ead8ba'), turns = 3.4, wide = 0.0142, grown = (t: number): number => Math.exp((t - 1) * 2.6), whorl = (t: number, f: number, k = 1): Vec3 => { const s = grown(t), a = t * turns * TAU + 0.9, r = (0.0108 + Math.cos(f) * wide * k) * s; return [Math.cos(a) * r, 0.036 * (1 - s) + Math.sin(f) * wide * k * s, -Math.sin(a) * r]; };
    b.grid(body, 5 / b.quality, 30, (u, v) => whorl(v, (0.5 - u) * 3.7), { shade: (u) => 1 - 0.35 * Math.pow(Math.abs(u * 2 - 1), 3) });
    const lip = times(9, (i) => whorl(1, i / 9 * TAU, 1.12)), throat = times(9, (i) => whorl(0.985, i / 9 * TAU, 0.86));
    b.mesh(shell('#f2e6d2'), [...lip, ...throat], times(9, (i) => { const j = (i + 1) % 9; return [[i, j, 9 + j], [i, 9 + j, 9 + i]] as [number, number, number][]; }).flat(), 60); b.polygon(shell('#c98d78'), throat, { bake: false });
    b.ellipsoid(body, [0, -0.007, 0], [0.013, 0.01, 0.013], { segments: 6 });
  }, { pitch: 118, scale: 1.27 });
  b.place([0.092, 0, 0.012], -20, () => {
    // Plump, ribbed from its beak at the back down to its rim.
    ribbed(b, shell('#f0e2ca'), 11, true, (u, v, low) => { const a = u * TAU, q = Math.pow(v, 1.6), k = (1 - q) * (1 - low * 0.1); return [Math.cos(a) * 0.0275 * k, 0.0215 * Math.pow(Math.sin(v * TAU / 4), 0.72) * (1 - low * 0.13 * (1 - q)), -Math.sin(a) * 0.0235 * k * (Math.sin(a) < 0 ? 1.08 : 0.86) - q * 0.0125]; });
  });
}

/** A glass float in its net. */
function float(p: Piece): void {
  const { b } = p, r = 0.07, at: Vec3 = [0, r + 0.003, 0], rope = p.paint({ finish: 'wool', color: '#8a6540' }), ways = 6;
  b.grid(p.paint({ finish: 'gloss', color: '#2f6f5a' }), 16, 9, (u, v) => { const a = u * TAU, h = (v - 0.5) * Math.PI; return [Math.cos(a) * Math.cos(h) * r, at[1] + Math.sin(h) * r, -Math.sin(a) * Math.cos(h) * r]; }, { closed: true, shade: (_, v) => 1 - 0.6 * v });
  b.place(at, 12, () => {
    for (const s of [-1, 1]) for (let i = 0; i < ways; i++) b.grid(rope, 2 / b.quality, 6, (u, v) => {
      // Up the ball on a slant; half round, so its underside is left out.
      const up = -1.36 + 2.78 * v, a = (i / ways + s * v * 0.42) * TAU, q = (0.5 - u) * 0.0062, lift = r + (u > 0.25 && u < 0.75 ? 0.0036 : -0.0004), c = Math.cos(up), wide = a + q / Math.max(0.02, r * c);
      return [Math.sin(-wide) * c * lift, Math.sin(up) * lift, Math.cos(wide) * c * lift];
    });
    b.tube(rope, times(7, (i): Vec3 => [Math.cos(i / 7 * TAU) * 0.0135, r + 0.013 + Math.sin(i / 7 * TAU) * 0.0135, 0.002]), 0.0034, { segments: 5, closed: true });
    b.ellipsoid(rope, [0, r + 0.002, 0], [0.011, 0.006, 0.011], { segments: 7 });
  });
}

/** Painted plaster from a ceiling on a wire stand, and a clock that strikes. */
function ceiling(p: Piece): void {
  const { b } = p, k = new Shop(p), n = b.segments(20, 10), reach = times(n, (i) => 0.086 + 0.007 * Math.sin(i / n * TAU * 3 + 1) + about(p, 0.007)), white = p.paint({ finish: 'plaster', color: '#ddd6c8' }), wire = p.paint(BRASS);
  b.place([-0.062, 0.086, -0.004], 10, () => {
    const at = (i: number, q: number, out = 0): Vec3 => { const a = i / n * TAU, r = reach[i % n]! * q, x = Math.cos(a) * r, y = Math.sin(a) * r * 0.9; return [x, y, 2.1 * (x * x + y * y) - out]; };
    const rings = [0.5, 0.94], points: Vec3[] = [[0, 0, 0], ...rings.flatMap((q) => times(n, (i) => at(i, q)))], uv = points.map(([x, y]): Vec2 => [0.5 + x / 0.19, 0.5 + y / 0.19]), faces = times(n, (i) => { const j = (i + 1) % n; return [0, 1 + i, 1 + j, 1 + i, 1 + n + i, 1 + n + j, 1 + i, 1 + n + j, 1 + j]; }).flat();
    k.mesh(p.print('samples:stars', ['#1f3464'], 1, 'plaster'), points, uv, points.map((_, i) => i), faces); k.done();
    const edge: Vec3[] = [...times(n, (i) => at(i, 0.94)), ...times(n, (i) => at(i, 1, 0.003)), ...times(n, (i) => at(i, 0.97, 0.013)), [0, 0, -0.013]];
    b.mesh(white, edge, times(n, (i) => { const j = (i + 1) % n; return [[i, n + i, n + j], [i, n + j, j], [n + i, 2 * n + i, 2 * n + j], [n + i, 2 * n + j, n + j], [2 * n + i, 3 * n, 2 * n + j]] as [number, number, number][]; }).flat(), 25);
  }, { pitch: -14 });
  b.place([-0.062, 0, -0.004], 10, () => {
    for (const s of [-1, 1]) b.tube(wire, [[s * 0.042, 0.03, 0.052], [s * 0.042, 0.014, 0.05], [s * 0.042, 0.002, 0.034], [s * 0.042, 0.002, 0.02], [s * 0.034, 0.12, -0.034]], 0.0017, { segments: 5 });
    b.tube(wire, [[-0.034, 0.12, -0.034], [0.034, 0.12, -0.034]], 0.0017, { segments: 5 }); b.tube(wire, [[0, 0.12, -0.034], [0, 0.002, -0.078]], 0.0017, { segments: 5 });
  });
  b.place([0.095, 0, -0.012], -14, () => {
    const oak = p.paint({ finish: 'cherry', color: '#8a5434' });
    b.box(oak, [-0.039, 0, -0.024], [0.039, 0.009, 0.024], LOOSE); b.box(oak, [-0.033, 0.009, -0.019], [0.033, 0.085, 0.019], { ...LOOSE, bevel: 0.003 });
    outward(b, [0, 0.047, 0.019], () => { b.lathe(wire, [0, 0, 0], [[0.0285, 0], [0.0275, 0.004], [0.0245, 0.003]], 16, 40); b.prism(p.print('samples:dial', ['#f2eee2'], 1, 'paper'), round(b, 16, 0.025), 0, 0.0025, { sides: null, bake: false }); });
    b.cylinder(wire, [0, 0.085, 0], [0, 0.0915, 0], 0.003, { segments: 6, bevel: 0, caps: false });
    b.lathe(wire, [0, 0.09, 0], [[0.018, 0], [0.019, 0.0015], [0.0155, 0.011], [0.0075, 0.0165], [0, 0.0175]], 14, 50);
  });
}

const POTS: readonly { at: Vec2; color: string; form: readonly Vec2[] }[] = [
  { at: [-0.09, 1], color: '#a8583a', form: [[0.018, 0], [0.028, 0.016], [0.031, 0.034], [0.02, 0.054], [0.023, 0.062], [0, 0.012]] },
  { at: [0.002, 1], color: '#c98f63', form: [[0.021, 0], [0.034, 0.02], [0.036, 0.042], [0.034, 0.045], [0.026, 0.024], [0, 0.012]] },
  { at: [0.092, 1], color: '#7d4a35', form: [[0.02, 0], [0.026, 0.01], [0.025, 0.045], [0.014, 0.06], [0.0125, 0.073], [0.017, 0.079], [0, 0.03]] },
  { at: [-0.088, 0], color: '#b9744c', form: [[0.022, 0], [0.034, 0.026], [0.024, 0.05], [0.027, 0.056], [0, 0.012]] },
  { at: [0.006, 0], color: '#5f4133', form: [[0.017, 0], [0.029, 0.026], [0.019, 0.055], [0.022, 0.066], [0, 0.02]] },
];
/** Two boards of clay pots with room for one more. */
function pottery(p: Piece): void {
  const { b } = p, oak = p.paint({ finish: 'oak', color: '#b68a5a' }), w = 0.146, d = 0.052, levels = [0.018, 0.122];
  for (const s of [-1, 1]) b.box(oak, [s > 0 ? w - 0.01 : -w, 0, -d], [s > 0 ? w : 0.01 - w, 0.2, d - 0.004], { ...LOOSE, upright: true });
  for (const y of levels) b.box(oak, [0.01 - w, y - 0.009, -d + 0.002], [w - 0.01, y, d - 0.002], LOOSE);
  for (const { at: [x, level], color, form } of POTS) b.place([x + about(p, 0.003), levels[level]!, about(p, 0.006)], between(p, 0, 90), () => { b.lathe(p.paint({ finish: 'clay', color }), [0, 0, 0], form, level ? 15 : 10, 62); });
  tent(p, [0.092, levels[0]!, 0.026], -6, 0.034, 0.018);
}

const VASE: readonly Vec2[] = [[0.024, 0], [0.022, 0.006], [0.026, 0.03], [0.035, 0.075], [0.0365, 0.1], [0.032, 0.126], [0.0185, 0.152], [0.0135, 0.17], [0.0145, 0.188], [0.022, 0.202]];
/** A blue and white vase whose three tags wait for their stories. */
function taggedVase(p: Piece): void {
  const { b } = p, twine = p.paint({ finish: 'linen', color: '#cdb98f' }), neck = 0.162;
  skin(b, p.print('samples:blossoms', ['#f1f0ea'], 1.05, 'porcelain'), 18, VASE.length, (u, j) => { const [r, y] = VASE[j]!, a = u * TAU; return [Math.cos(a) * r, y, -Math.sin(a) * r]; });
  b.lathe(p.paint({ finish: 'porcelain', color: '#e4e2da' }), [0, 0, 0], [[0.022, 0.202], [0.0205, 0.2025], [0.0125, 0.186], [0, 0.13]], 14, 60);
  const n = b.segments(10, 6); b.tube(twine, times(n, (i): Vec3 => [Math.cos(i / n * TAU) * 0.0163, neck, Math.sin(i / n * TAU) * 0.0163]), 0.0013, { segments: 5, closed: true });
  for (const [turn, color, drop] of [[-62, '#b8402f', 0.014], [2, '#e0b13c', 0.03], [58, '#4f7f4a', 0.018]] as const) b.place([0, neck, 0], turn, () => {
    b.tube(twine, [[0, 0, 0.0165], ...(b.quality < 1 ? [] : [[0.002, -0.012, 0.03] as Vec3]), [0, -drop - 0.01, 0.0425]], 0.0011, { segments: 5, caps: false });
    b.place([0, -drop - 0.006, 0.043], 0, () => { b.prism(p.paint({ finish: 'paper', color }), upright([[-0.005, 0.004], [0.005, 0.004], [0.0125, -0.006], [0.0125, -0.047], [-0.0125, -0.047], [-0.0125, -0.006]]), 0, 0.001, { bottom: true, bake: false }); }, { pitch: 88, roll: 0 });
  });
}

/** What a sundial's shadow looks like, cut from paper: its foot lies at the origin and it points to -Z. */
const SHADE: readonly Vec2[] = [[0.022, -0.03], [0.0115, -0.046], [0.0085, -0.084], [0.02, -0.086], [0.0285, -0.093], [0.0285, -0.1], [0.02, -0.107], [0.011, -0.109], [-0.01, -0.138], [-0.01, -0.1095], [-0.02, -0.107], [-0.0285, -0.1], [-0.0285, -0.093], [-0.02, -0.086], [-0.0085, -0.084], [-0.0115, -0.046], [-0.022, -0.03]];
function sundial(p: Piece): void {
  const { b } = p, white = p.paint({ finish: 'plaster', color: '#e9e5da' }), gray = p.paint({ finish: 'paper', color: '#54575c' }), yellow = p.paint({ finish: 'paper', color: '#e6b437' }), wire = p.paint(WIRE), top = 0.128;
  b.lathe(white, [0, 0, 0], [[0.046, 0], [0.046, 0.012], [0.028, 0.017], [0.018, 0.03], [0.022, 0.05], [0.0135, 0.09], [0.021, 0.112], [0.043, 0.116], [0.043, top], [0, top]], 16, 40);
  b.place([0, top, 0], 24, () => {
    b.mesh(white, [[-0.0025, 0, 0.026], [0.0025, 0, 0.026], [0.0025, 0, -0.03], [-0.0025, 0, -0.03], [-0.0025, 0.04, -0.03], [0.0025, 0.04, -0.03]], [[0, 1, 5], [0, 5, 4], [1, 2, 5], [3, 0, 4], [2, 3, 4], [2, 4, 5]], 20);
    for (const a of [-75, -45, -20, 20, 45, 75]) b.place([0, 0.0005, 0.02], a, () => { b.quad(gray, [-0.001, 0, -0.018], [0.002, 0, 0], [0, 0, -0.019], { bake: false }); });
  });
  for (const [turn, y] of [[-118, 0.0006], [122, 0.0011]] as const) b.place([0, y, 0], turn, () => { b.polygon(gray, SHADE.map(([x, z]): Vec3 => [x, 0, z]), { bake: false }); });
  for (const s of [-1, 1]) b.place([s * 0.112, 0, -0.052], 0, () => {
    b.lathe(wire, [0, 0, 0], [[0.013, 0], [0.013, 0.004], [0, 0.005]], 9, 40);
    b.tube(wire, [[0, 0.003, 0], [s * 0.008, 0.07, 0], [s * 0.002, 0.13, 0.004], [-s * 0.022, 0.158, 0.014]], 0.0013, { segments: 5, smooth: 2, caps: false });
    b.place([-s * 0.022, 0.16, 0.0145], -s * 26, () => { outward(b, [0, 0, 0], () => { b.prism(yellow, rim(2 * b.segments(10, 7), (i) => (i % 2 ? 0.015 : 0.0235)), 0, 0.001, { bottom: true, bake: false }); }); });
  });
}

/** A compass and a clock that look much alike, each under its own glass. */
function pair(p: Piece): void {
  const { b } = p, wood = p.paint({ finish: 'walnut', color: '#5b3b29' }), glass = p.paint({ finish: 'gloss', color: '#dfe8e6' }, 'glass'), brass = p.paint(BRASS);
  for (const s of [-1, 1]) b.place([s * 0.078, 0, -0.026], 0, () => {
    b.lathe(wood, [0, 0, 0], [[0.063, 0], [0.0625, 0.0095], [0, 0.0105]], 16, 40);
    b.lathe(glass, [0, 0.0102, 0], [[0.056, 0], [0.056, 0.052], [0.041, 0.083], [0, 0.097]], 14, 60);
    b.lathe(glass, [0, 0.106, 0], [[0.005, 0], [0.0085, 0.008], [0, 0.0155]], 6, 60);
    if (s < 0) b.place([0, 0.0105, 0.01], 14, () => {
      watch(p, 0.031, BRASS, 'samples:compass', 12);
      b.place([0, 0.0125, -0.03], 0, () => { b.lathe(brass, [0, 0, -0.03], [[0.0305, 0], [0.0305, 0.004], [0.0265, 0.0045], [0.0245, 0.0015], [0, 0.0008]], 12, 44); }, { pitch: 76 });
    });
    else b.place([0, 0.044, -0.004], -10, () => {
      b.place([0, 0, 0], 0, () => { watch(p, 0.031, BRASS, 'samples:dial', 12); }, { pitch: 90 });
      for (const f of [-1, 1]) b.cylinder(brass, [f * 0.0215, -0.0335, 0.006], [f * 0.014, -0.027, 0.006], 0.0035, { segments: 5, bevel: 0, caps: false });
      b.tube(brass, times(b.segments(6, 4), (_, t): Vec3 => [Math.cos(t * Math.PI) * 0.011, 0.029 + Math.sin(t * Math.PI) * 0.013, 0.006]), 0.0015, { segments: 5, caps: false });
    });
  });
  for (const s of [-1, 1]) tent(p, [s * 0.078, 0, 0.068], s * -4, 0.046, 0.026);
}

/** Three small instruments for sun, stars and moon. */
function heavens(p: Piece): void {
  const { b } = p, brass = p.paint(BRASS), deep = p.paint({ finish: 'velvet', color: '#1c3f8f' });
  b.place([0, 0.001, -0.012], 1.5, () => { b.grid(deep, 12, 8, (u, v) => { const edge = Math.min(u, 1 - u, v, 1 - v) < 0.01; const out = Math.pow(Math.max(Math.abs(u - 0.5) * 2, Math.abs(v - 0.5) * 2), 3); return [(u - 0.5) * 0.286 + 0.003 * Math.sin(v * 9), edge ? 0.0004 : 0.0042 + 0.0042 * out * Math.sin(u * 23 + v * 6) * Math.sin(v * 17 + 1), (0.5 - v) * 0.156 + 0.003 * Math.sin(u * 14)]; }); });
  b.place([-0.092, 0.005, -0.008], -42, () => {
    // Its shadow edge folds up from an eight-cornered plate with a compass let into it.
    b.prism(brass, rim(8, () => 0.04, [0, 0], TAU / 16), 0, 0.005, { bake: false });
    b.lathe(p.paint({ finish: 'bronze', color: '#8a6a3a' }), [0, 0.0005, 0.013], [[0.0165, 0.0046], [0.0155, 0.0062], [0.0142, 0.005]], 14, 40);
    b.prism(p.print('samples:compass', ['#f0e8d2'], 1, 'paper'), round(b, 16, 0.0148, [0, 0.013]), 0, 0.0056, { sides: null, bake: false });
    b.mesh(brass, [[-0.0014, 0.005, 0.0], [0.0014, 0.005, 0.0], [0.0014, 0.005, -0.031], [-0.0014, 0.005, -0.031], [-0.0014, 0.043, -0.031], [0.0014, 0.043, -0.031]], [[0, 1, 5], [0, 5, 4], [1, 2, 5], [3, 0, 4], [2, 3, 4], [2, 4, 5]], 20);
  });
  b.place([0.001, 0.005, -0.026], 0, () => {
    b.prism(p.paint({ finish: 'bronze', color: '#3c3426' }), round(b, 16, 0.036), 0, 0.0025, { sides: null, bake: false });
    b.prism(brass, round(b, 28, 0.041), 0, 0.0045, { holes: [rim(16, (i) => (i % 2 ? 0.013 : 0.033), [0, 0], 0.2)], bake: false });
    b.lathe(brass, [0, 0, 0], [[0.0055, 0.002], [0.005, 0.0062], [0, 0.007]], 8, 40);
    b.place([0, 0.0066, 0], 32, () => { b.box(p.paint({ finish: 'bronze', color: '#8a6a3a' }), [-0.0022, 0, -0.04], [0.0022, 0.0012, 0.04], LOOSE); });
  });
  b.place([0.093, 0.005, -0.004], -7, () => { b.lathe(brass, [0, 0, 0], [[0.041, 0], [0.041, 0.005], [0.0385, 0.0062], [0.037, 0.005]], 24, 40); b.prism(p.print('samples:moon', ['#1d2947'], 1, 'gloss'), round(b, 24, 0.0385), 0, 0.0052, { sides: null, bake: false }); });
}

const PIECES: readonly ((p: Piece) => void)[] = [owl, vessel, escapement, pocketWatch, fan, filmCan, shells, float, ceiling, pottery, taggedVase, sundial, pair, heavens];
/** Something old or curious on gray felt, a blank card before it. */
export function museum(p: Piece): void {
  const { b } = p, n = look(p);
  b.prism(p.paint(FELT), roundRect(0.31, 0.21, 0.005, 1), 0, 0.003);
  b.place([0, 0.003, 0], 0, () => { (PIECES[n - 1] ?? owl)(p); if (n !== 13 && n !== 5) tent(p, [n === 4 || n === 6 ? -0.085 : 0.004, 0, 0.088], 3); else if (n === 5) tent(p, [0.122, 0, 0.078], -8); });
}
