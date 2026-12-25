import { add, cross, scale, subtract, unit, type Batch, type BatchKind, type Brush, type Finish, type Vec2, type Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { skin } from '../b/shapes';
import { TAU, blend, rounded, times } from '../c/common';

export { TAU, times };
export type Look = (p: Piece) => void;

/** One of several looks, by the item's `n` from 1. Built in millimetres. */
export const looks = (list: readonly Look[]): Look => (p) => {
  const { b, item: { n } } = p, before = new Map([...b.batches.values()].map((m) => [m, m.vertices]));
  b.place([0, 0, 0], 0, () => (list[typeof n === 'number' ? n - 1 : 0] ?? list[0]!)(p), { scale: 0.001 });
  for (const m of b.batches.values()) if (m.kind !== 'print') for (let i = (before.get(m) ?? 0) * 2; i < m.vertices * 2; i++) m.uvs[i]! *= 0.001;
};

/** A color between two, in sixteen steps. */
export const mix = (from: string, to: string, t: number): string => blend(from, to, Math.round(Math.min(1, Math.max(0, t)) * 16) / 16);
export const between = ({ random }: Piece, from: number, to: number): number => from + (to - from) * random();
/** Slow unevenness of up to `by` either way around a thing, from `waves` waves on. */
export function uneven({ random }: Piece, by: number, waves = 2): (a: number, k?: number) => number {
  const phase = times(3, () => random() * TAU);
  return (a, k = 0) => (Math.sin(waves * a + phase[0]! + k) + Math.sin((waves + 1) * a + phase[1]! + k * 1.7) + Math.sin((waves + 3) * a + phase[2]! - k * 2.3) * 0.7) / 2.7 * by;
}

export interface Dye { /** The color at a place on it, 0-1 both ways. */ color?: ((u: number, v: number) => string) | undefined; kind?: BatchKind | undefined; /** How many times finer than on furniture its finish shows: cork at 0.5 has seeds of a centimetre. */ fine?: number | undefined }
/** Runs `build` with a brush, then paints what it made point by point. */
export function dyed(p: Piece, finish: Finish, color: string | undefined, build: (brush: Brush) => void, { color: at, kind, fine = 1 }: Dye = {}): void {
  const brush = p.paint({ finish, color }, kind), { batch } = brush, first = batch.vertices;
  build(brush);
  for (let i = first; i < batch.vertices; i++) {
    if (at) batch.tints[i] = p.paint({ finish, color: at(batch.chartUvs[i * 2]!, batch.chartUvs[i * 2 + 1]!) }, kind).tint;
    batch.uvs[i * 2]! *= fine; batch.uvs[i * 2 + 1]! *= fine;
  }
}
/** Triangles between `spots`, each spot in its own color, shaded as one skin. */
export function facets(p: Piece, finish: Finish, spots: readonly Vec3[], faces: readonly (readonly [number, number, number])[], color: (i: number) => string, kind?: BatchKind, fine = 1): void {
  const { batch } = p.paint({ finish }, kind), first = batch.vertices, corners = faces.flat();
  p.b.mesh(p.paint({ finish }, kind), spots, faces, 180);
  corners.forEach((i, k) => { const at = first + k; batch.tints[at] = p.paint({ finish, color: color(i) }, kind).tint; batch.uvs[at * 2]! *= fine; batch.uvs[at * 2 + 1]! *= fine; });
}
/** Where a skin closes in one point it faces one way, whatever its columns say. */
function smoothed({ normals }: Batch, first: number, n: number): void {
  const sum = [0, 0, 0]; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) sum[k]! += normals[(first + i) * 4 + k]!;
  const long = Math.hypot(...sum) || 1; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) normals[(first + i) * 4 + k] = Math.round(sum[k]! / long * 32767);
}

/** By the direction in radians from +x, counter-clockwise from above, and the ring counted from the first. */
type Around<T> = (a: number, ring: number) => T;
export interface Round {
  at?: Vec3; columns?: number; /** How far out, against the ring's radius. */ form?: Around<number>; /** Up. */ lift?: Around<number>;
  /** For each ring, or point by point. */ colors?: readonly string[] | Around<string>; kind?: BatchKind; fine?: number;
  /** Its pattern lies flat over it, as on what fills a bowl, instead of around it. */ over?: boolean; /** A picture spread over it from the middle down, as a cloth would lie. */ print?: Brush;
}
/** A round skin through rings of [radius, height], from the foot up and over to the middle, or on down the inside. */
export function round(p: Piece, finish: Finish, color: string, rings: readonly Vec2[], { at: [x, y, z] = [0, 0, 0], columns = 16, form = () => 1, lift = () => 0, colors, kind, fine, over = false, print }: Round = {}): void {
  const { b } = p, last = rings.length - 1, n = b.segments(columns, 5) + 1, ring = (v: number): number => Math.round(v * last), way = (u: number, j: number): number => (rings[j]![0] === 0 ? 0 : u * TAU), far = [0], widest = Math.max(...rings.map(([r]) => r));
  for (let j = 1; j <= last; j++) far.push(far[j - 1]! + Math.hypot(rings[j]![0] - rings[j - 1]![0], rings[j]![1] - rings[j - 1]![1]));
  const lay = (brush: Brush): void => {
    const { batch, slot } = brush, first = batch.vertices;
    skin(b, brush, columns, last + 1, (u, j) => { const a = way(u, j), [r, h] = rings[j]!, k = r * form(a, j); return [x + Math.cos(a) * k, y + h + lift(a, j), z - Math.sin(a) * k]; });
    for (const j of [0, last]) if (rings[j]![0] === 0) smoothed(batch, first + j * n, n);
    for (let i = first; i < batch.vertices; i++) {
      const u = batch.chartUvs[i * 2]!, j = ring(batch.chartUvs[i * 2 + 1]!), d = slot < 0 ? rings[j]![0] : (1 - far[j]! / far[last]!) * 0.49, c = Math.cos(u * TAU) * d, s = Math.sin(u * TAU) * d;
      batch.uvs[i * 2] = slot >= 0 ? slot + 0.5 + c : over ? c : u * widest * TAU; batch.uvs[i * 2 + 1] = slot >= 0 ? 0.5 + s : over ? s : far[j]!;
    }
  };
  if (print) lay(print); else dyed(p, finish, color, lay, { kind, fine, color: colors && (typeof colors === 'function' ? (u, v) => colors(way(u, ring(v)), ring(v)) : (_, v) => colors[ring(v)]!) });
}
interface Filling extends Round { /** Where what shows of its side begins. */ low?: number; /** Uneven by. */ wild?: number; tilt?: number; /** Higher in the middle by. */ bulge?: number }
/** What fills a vessel of radius `r` up to `high`. Returns the height of its top at a place. */
export function filling(p: Piece, finish: Finish, color: string, at: Vec3, r: number, high: number, { low = high, wild = 2, tilt = 0, bulge = 0, columns = 18, ...rest }: Filling = {}): (x: number, z: number) => number {
  const hilly = uneven(p, wild), way = p.random() * TAU, lift = (a: number, k: number): number => (tilt * Math.cos(a - way) + hilly(a)) * k + bulge * (1 - k * k);
  if (low < high) round(p, finish, color, [[r, low], [r, high]], { at, columns, ...rest, lift: (a, j) => (j ? lift(a, 1) : 0) });
  round(p, finish, color, [[r, high], [r * 0.6, high], [0, high]], { at, columns, over: true, ...rest, lift: (a, j) => lift(a, [1, 0.6, 0][j]!) });
  return (x, z) => at[1] + high + lift(Math.atan2(at[2] - z, x - at[0]), Math.min(1, Math.hypot(x - at[0], z - at[2]) / r));
}

/** A stop along a body: its middle, half its size across, and its height against that. */
export type Stop = readonly [x: number, y: number, z: number, wide: number, flat?: number];
/** A body along a path: a stalk, a fruit, a fish, a handle. Around it a quarter turn is on top. Nothing of it goes below `floor`. */
export function body(p: Piece, finish: Finish, color: string, stops: readonly Stop[], { columns = 8, colors, kind, fine, floor = -1e3, form = () => 1 }: Pick<Round, 'columns' | 'colors' | 'kind' | 'fine' | 'form'> & { floor?: number } = {}): void {
  const last = stops.length - 1, middle = (i: number): Vec3 => { const [x, y, z] = stops[Math.min(last, Math.max(0, i))]!; return [x, y, z]; }, far = [0], widest = Math.max(...stops.map((s) => s[3]));
  for (let j = 1; j <= last; j++) far.push(far[j - 1]! + Math.hypot(...subtract(middle(j), middle(j - 1))));
  const frames = stops.map(([, , , wide, flat = 1], i) => { const d = unit(subtract(middle(i + 1), middle(i - 1))), s = unit(cross(Math.abs(d[1]) > 0.95 ? [0, 0, 1] : [0, 1, 0], d)); return { side: scale(s, wide), top: scale(cross(d, s), wide * flat) }; });
  dyed(p, finish, color, (brush) => {
    const { batch } = brush, first = batch.vertices;
    skin(p.b, brush, columns, last + 1, (u, j) => { const a = u * TAU, { side, top } = frames[j]!, k = form(a, j), q = add(middle(j), add(scale(side, Math.cos(a) * k), scale(top, Math.sin(a) * k))); return [q[0], Math.max(floor, q[1]), q[2]]; });
    for (let i = first; i < batch.vertices; i++) { batch.uvs[i * 2] = batch.chartUvs[i * 2]! * widest * TAU; batch.uvs[i * 2 + 1] = far[Math.round(batch.chartUvs[i * 2 + 1]! * last)]!; }
  }, { kind, fine, color: colors && (typeof colors === 'function' ? (u, v) => colors(u * TAU, Math.round(v * last)) : (_, v) => colors[Math.round(v * last)]!) });
}
/** A thin wire, three-sided. */
export function wire(p: Piece, brush: Brush, path: readonly Vec3[], r: number, closed = false): void {
  const n = path.length, at = (i: number): Vec3 => path[closed ? (i + n) % n : Math.min(n - 1, Math.max(0, i))]!, spots = path.flatMap((q, i) => {
    const d = unit(subtract(at(i + 1), at(i - 1))), s = unit(cross(Math.abs(d[1]) > 0.95 ? [0, 0, 1] : [0, 1, 0], d)), t = cross(d, s);
    return [0.25, 0.583, 0.917].map((a) => add(q, add(scale(s, Math.cos(a * TAU) * r), scale(t, Math.sin(a * TAU) * r))));
  });
  p.b.mesh(brush, spots, times(closed ? n : n - 1, (i) => [0, 1, 2].flatMap((k) => { const a = i * 3 + k, b = i * 3 + (k + 1) % 3, c = (i + 1) % n * 3 + k, d = (i + 1) % n * 3 + (k + 1) % 3; return [[a, b, d], [a, d, c]] as [number, number, number][]; })).flat(), 125);
}

/** An open box, tin or tray through rounded rectangles of [width, depth, corner, height], up the outside and down the inside; a floor closes the last one. */
export function tray(p: Piece, finish: Finish, color: string, rings: readonly (readonly [number, number, number, number])[], { at: [x, y, z] = [0, 0, 0], corners = 2, floor = true, under = false, kind }: { at?: Vec3; corners?: number; floor?: boolean; /** Its underside shows too. */ under?: boolean; kind?: BatchKind } = {}): void {
  const { b } = p, brush = p.paint({ finish, color }, kind), steps = b.segments(corners, 1), lines = rings.map(([w, d, r]) => rounded(w, d, r, steps)), n = lines[0]!.length, spot = (k: number, j: number): Vec3 => { const q = lines[j]![(n - k % n) % n]!; return [x + q[0], y + rings[j]![3], z + q[1]]; };
  skin(b, brush, n / b.quality, rings.length, (u, j) => spot(Math.round(u * n), j));
  if (floor) b.polygon(brush, times(n, (k) => spot(k, rings.length - 1)), { bake: false });
  if (under) b.polygon(brush, times(n, (k) => spot(n - k, 0)), { bake: false });
}
/** A board, its edges eased. */
export const board = (p: Piece, at: Vec3, w: number, d: number, high = 16, color = '#b98957', r = 16): void => tray(p, 'oak', color, [[w, d, r, 0], [w, d, r, high - 2.5], [w - 5, d - 5, r - 2, high]], { at });
/** Cloth folded flat about `at`, a picture laid over it if the brush has one. */
export function cloth({ b }: Piece, brush: Brush, [x, y, z]: Vec3, w: number, d: number, high: number, wild: (a: number, k?: number) => number = () => 0): void {
  const line = (k: number): Vec2[] => [[-k / 2, 0], [-k / 2, high * 0.6], [-k / 2 + 4, high], [k / 2 - 4, high], [k / 2, high * 0.6], [k / 2, 0]], X = line(w), Z = line(d), { batch, slot } = brush, first = batch.vertices, n = (b.quality > 0.7 ? 5 : 3) / b.quality;
  b.grid(brush, n, n, (u, v) => { const [px, hx] = X[Math.round(u * 5)]!, [pz, hz] = Z[5 - Math.round(v * 5)]!, h = Math.min(hx, hz); return [x + px, y + h + (h === high ? wild(px * 0.02, pz * 0.03) : 0), z + pz]; });
  for (let i = first; i < batch.vertices; i++) { const s = X[Math.round(batch.chartUvs[i * 2]! * 5)]![0], t = -Z[5 - Math.round(batch.chartUvs[i * 2 + 1]! * 5)]![0]; batch.uvs[i * 2] = slot < 0 ? s : slot + 0.5 + s / (w + 3); batch.uvs[i * 2 + 1] = slot < 0 ? t : 0.5 + t / (d + 3); }
}
/** Something thin on the front of a round vessel: from (u, v) to millimetres across it and up. */
export const onto = (p: Piece, finish: Finish, color: string, [x, z]: Vec2, r: number, columns: number, rows: number, at: (u: number, v: number) => Vec2, dye: Dye = {}): void =>
  dyed(p, finish, color, (brush) => p.b.grid(brush, columns, rows / p.b.quality, (u, v) => { const [s, y] = at(u, v), a = s / r; return [x + Math.sin(a) * r, y, z + Math.cos(a) * r]; }), dye);

const FACES = { peak: times(4, (i) => [4, i, (i + 1) % 4] as const), pebble: [[0, 1, 6], [1, 2, 6], [2, 7, 6], [2, 3, 7], [3, 4, 7], [4, 8, 7], [4, 5, 8], [5, 0, 8], [0, 6, 8], [6, 7, 8]], flat: [[0, 1, 2], [0, 2, 3], [0, 3, 5], [3, 4, 5]] } as const;
/** Small things lying at `places`, only the upper half that shows: grains with a peak, rounded pebbles or flat seeds, darker toward `foot` where they rest. The size is half of theirs, `tilt` how far they may lean, in degrees. */
export function beads(p: Piece, finish: Finish, colors: readonly string[], places: readonly Vec3[], [x, y, z]: Vec3, tilt = 20, form: keyof typeof FACES = 'peak', { foot = '#3b2a1a', fine = 1 } = {}): void {
  const { b, random } = p, ring = (n: number, h: number, k = 1, from = 0): Vec3[] => times(n, (i) => { const a = i / n * TAU + from, r = k * (form === 'pebble' ? 0.88 + random() * 0.24 : 1); return [Math.cos(a) * x * r, h * (0.92 + random() * 0.16), -Math.sin(a) * z * r]; });
  places.forEach((at, i) => b.place(at, random() * 360, () => { const tone = colors[i % colors.length]!, low = mix(tone, foot, 0.25); facets(p, finish, form === 'flat' ? ring(6, y) : form === 'pebble' ? [...ring(6, 0), ...ring(3, y, 0.62, TAU / 12)] : [...ring(4, 0), [0, y, 0]], FACES[form], (k) => (k < 6 && form === 'pebble' ? low : tone), undefined, fine); }, { pitch: (random() * 2 - 1) * tilt, roll: (random() * 2 - 1) * tilt }));
}
/** Spots on a surface, each at a place, facing up along its normal and `r` wide: `color` in the middle, `edge` where they end. */
export function spots(p: Piece, finish: Finish, color: string, edge: string, places: readonly (readonly [at: Vec3, up: Vec3, r: number])[]): void {
  const { b, random } = p, n = 5;
  for (const [at, up, r] of places) b.along(at, add(at, up), () => facets(p, finish, [[0, 0.5, 0], ...times(n, (i): Vec3 => { const a = i / n * TAU, k = r * (0.7 + random() * 0.6); return [Math.cos(a) * k, 0.4, -Math.sin(a) * k]; })], times(n, (i) => [0, i + 1, (i + 1) % n + 1] as const), (i) => (i ? edge : color)));
}
/** About `n` places spread over a disc as seeds are in a sunflower, a little off, at the heights that `top` gives. */
export function strewn({ b, random }: Piece, n: number, r: number, [x, z]: Vec2, top: (x: number, z: number) => number): Vec3[] {
  const m = b.segments(n, 1);
  return times(m, (i) => { const a = i * 2.4 + random() * 0.7, k = Math.sqrt((i + 0.3 + random() * 0.6) / m) * r, q = x + Math.cos(a) * k, s = z + Math.sin(a) * k; return [q, top(q, s), s]; });
}

/** Clear glass. */
export const clear = (p: Piece, color = '#e4ece9'): Brush => p.paint({ finish: 'gloss', color }, 'glass');
/** The rim of a glass, where one looks along it and it holds a little green. */
export const lip = (p: Piece, [x, y, z]: Vec3, r: number, thick = 2.5, segments = 16, color = '#c3d3cc'): void => p.b.lathe(p.paint({ finish: 'gloss', color }), [x, y, z], [[r, -0.6], [r - thick, 0.2]], segments, 60);

/** Longer along x by half, as the bowls of spoons are. */
const oval = (a: number): number => 1.4 / Math.hypot(Math.cos(a), 1.4 * Math.sin(a));
/** A spoon along +x, its bowl about the origin. */
export function spoon(p: Piece, finish: Finish, color: string, long: number, wide: number, { columns = 9, thick = 3, high = 8 } = {}): void {
  round(p, finish, color, [[wide * 0.6, 0], [wide, high * 0.86], [wide * 0.52, high * 0.4], [0, high * 0.24]], { columns, form: oval });
  body(p, finish, color, [[wide * 1.2, high * 0.75, 0, thick * 1.4, 0.6], ...(p.b.quality > 0.7 ? [[wide * 2, high * 1.15, 0, thick, 0.8] as const] : []), [long - wide * 1.4, high * 0.8, 0, thick * 1.5, 0.6], [long - wide * 1.4 + thick, high * 0.8, 0, 0]], { columns: 6 });
}
/** A knife along +x from the end of its handle, its edge toward +z. */
export function knife(p: Piece, long: number, wide: number, finish: Finish, color: string, grip = 0.42): void {
  const g = long * grip, w = wide / 2;
  body(p, finish, color, [[0, 6, 0, 0], [1.5, 6, 0, w * 0.6, 0.75], [g * 0.5, 6, 0, w * 0.62, 0.75], [g, 6, 0, w * 0.5, 0.75], [g + 1, 6, 0, 0]], { columns: 6 });
  p.b.prism(p.paint({ finish: 'steel', color: '#b9bdc0' }), [[g - 4, -w * 0.5], [g + 8, -w], [long * 0.78, -w * 0.96], [long * 0.93, -w * 0.3], [long, w * 0.7], [long * 0.9, w], [g + 6, w], [g - 4, w * 0.5]], 5, 6.6, { bake: false, sides: null });
}
/** A fork along +x from the end of its handle. */
export function fork(p: Piece, long: number, color = '#c0c4c6'): void {
  const steel = p.paint({ finish: 'steel', color });
  body(p, 'steel', color, [[0, 2.5, 0, 0], [3, 2.5, 0, 8, 0.25], [long * 0.6, 7, 0, 3, 0.7], [long * 0.7, 3.5, 0, 9, 0.22], [long * 0.78, 3, 0, 11.5, 0.16]], { columns: 5 });
  for (const s of [-1.5, -0.5, 0.5, 1.5]) wire(p, steel, [[long * 0.76, 3, s * 6.2], [long, 6, s * 5.6]], 1.5);
}
