import { length, subtract, type Brush, type Surface, type Vec2, type Vec3 } from '../../../geometry/MeshBuilder';
import { blend } from '../../../house/surfaces';
import type { Piece } from '../../kit';
import { clamp, ease, level, ripple, roundRect, spread, type Shop } from './shape';

export const number = (v: unknown): number | undefined => (typeof v === 'number' ? v : undefined);
/** Whether a color is one a hide is tanned to: from saddle brown to near black. */
export const tanned = (color: string | undefined): boolean => { const n = Number.parseInt((color ?? '#ffffff').slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return Math.max(r, g, b) < 66 || (r - b > 34 && r > g && r < 190 && b < 110 && g < r * 0.76); };
/** A cover in the piece's own color, or in the room's main cloth. */
export const cloth = (p: Piece, finish: Surface['finish'] = p.palette.fabric.finish): Surface => p.own(finish, p.palette.fabric.color ?? '#b9ae9c');

const sides = (w: number, d: number, step = 0.28): readonly [number, number] => [Math.max(1, Math.round(w / step)), Math.max(1, Math.round(d / step))];

export interface PadOptions { /** Rounding of the upright edges, and of the top. */ r?: number; edge?: number; /** How far the top swells, and the sides. */ crown?: number; belly?: number; /** Moves every point: leans, sags, curves. */ warp?: ((p: Vec3) => Vec3) | undefined; open?: boolean; room?: boolean; step?: number }
const still = (p: Vec3): Vec3 => p;
/** Foam under cloth: an upright block with round edges and a swelling top. */
export function pad(k: Shop, brush: Brush, min: Vec3, max: Vec3, { r = 0.03, edge = 0.03, crown = 0.012, belly = 0.004, warp = still, open = true, room = false, step }: PadOptions = {}): void {
  const w = max[0] - min[0], d = max[2] - min[2], h = max[1] - min[1], x = (min[0] + max[0]) / 2, z = (min[2] + max[2]) / 2, half = Math.min(w, d) / 2, e = Math.min(edge, half * 0.95, h / 2), count = sides(w, d, step), corner = k.b.segments(r > 0.12 ? 5 : 2, r > 0.12 ? 3 : 1), narrow = half - e < 0.04, turn = narrow ? 2 : k.b.segments(3, 2);
  const ring = (by: number, y: number): Vec3[] => level(roundRect(w - 2 * by, d - 2 * by, Math.max(r - by, (half - by) * 0.35), corner, count), y).map((p) => warp([p[0] + x, p[1], p[2] + z]));
  // A slim pad closes along its own middle line, so it may be bent.
  const slim = half - e < 0.012, under = !open && slim, rings = [...(under ? [ring(half - 1e-4, min[1])] : []), ring(0, min[1])], tone = [...(under ? [0.8] : []), 0.8];
  // Something tall that leans or curves needs more rows for its sides to bend.
  for (const a of warp !== still && h - e > 0.3 ? spread(k.b.segments(5, 2), 0.2, 0.85) : [0.45]) { rings.push(ring(-belly * Math.min(1, 2.5 * a * (1 - a) * 1.6), min[1] + (h - (a > 0.5 ? e : 0)) * a)); tone.push(1); }
  for (const a of spread(turn + 1, 0, 1)) { const q = a * Math.PI / 2; rings.push(ring(e * (1 - Math.cos(q)), max[1] - e + e * Math.sin(q))); tone.push(1); }
  const flat = rings.length - 1;
  if (slim) rings.push(ring(half - 1e-4, max[1] + Math.min(crown, (half - e) * 0.6))); else for (const s of narrow ? [0.6] : [0.45, 0.85]) rings.push(ring(e + (half - e) * s, max[1] + crown * (1 - Math.pow(1 - s, 2.2))));
  k.loft(brush, rings, { flat, tone, ...(slim ? {} : { last: 'soft' }), ...(open || slim ? {} : { first: 'hard' }) });
  k.block(min, max, room);
}

export interface CushionOptions { r?: number; crown?: number; /** A cord sewn into the top seam. */ welt?: Brush | null; random: () => number; /** How far a seat has been sat in. */ sag?: number; warp?: (p: Vec3) => Vec3; bottom?: boolean; /** Metres between the points along its sides. */ step?: number }
/** A boxed cushion lying at the origin, `t` thick at its seams and swelling above and below. */
export function cushion(k: Shop, brush: Brush, w: number, d: number, t: number, { r = 0.045, crown = t * 0.24, welt = null, random, sag = 0, warp = (p) => p, bottom = false, step = t < 0.06 ? 0.24 : 0.17 }: CushionOptions): void {
  const half = Math.min(w, d) / 2, uneven = ripple(random, 0.27), lean = (random() - 0.5) * 0.008, thin = t < 0.06, count = sides(w - 1.4 * r, d - 1.4 * r, step), corner = k.b.segments(r > 0.12 ? 5 : r < 0.06 ? 2 : thin ? 4 : 3, r > 0.12 ? 3 : 1);
  const shape = ([x, y, z]: Vec3): Vec3 => {
    const rise = Math.min(1, y / t), a = x / w * 2, c = z / d * 2, middle = (1 - a * a) * (1 - c * c), loose = uneven(x + 3, z) * 0.0065 * rise;
    return warp([x + uneven(z, y) * 0.0035, y + loose + lean * a * rise - sag * middle * rise, z + uneven(x, y + 7) * 0.0045]);
  };
  const ring = (by: number, y: number): Vec3[] => level(roundRect(w - 2 * by, d - 2 * by, Math.max(r - by, (half - by) * 0.3), corner, count), y).map(shape);
  // The band around a cushion meets its top in a seam, which stands out as a narrow roll of cloth between two creases.
  const sewn = !thin && !welt && k.b.quality >= 0.75, rings = [ring(0.02, 0), ...(thin ? [ring(-0.004, t * 0.5)] : [ring(0.002, 0.016), ring(-0.006, t * 0.5), ...(sewn ? [ring(0.003, t - 0.016), ring(-0.0015, t - 0.009)] : [ring(0.001, t - 0.012)])]), ring(sewn ? 0.005 : 0.008, t - 0.003), ring(sewn ? 0.0125 : 0.017, t + crown * (sewn ? 0.02 : 0.1))], tone = [0.55, ...(thin ? [1] : [0.8, 1, ...(sewn ? [0.62, 1] : [0.95])]), welt ? 0.6 : sewn ? 0.96 : 0.68, sewn ? 0.6 : 0.95];
  const flat = rings.length - 2;
  for (const s of thin ? [0.3, 0.74] : sewn ? [0.09, 0.36, 0.76] : [0.16, 0.42, 0.78]) rings.push(ring(0.017 + (half - 0.017) * s, t + crown * (1 - Math.pow(1 - s, 2.4))));
  k.loft(brush, rings, { flat, last: 'soft', tone, ...(bottom ? { first: 'soft' } : {}) });
  if (welt) cord(k, welt, ring(0.0065, t - 0.0015), undefined, true, thin ? 3 : 4);
  k.block([-w / 2 + 0.008, 0, -d / 2 + 0.008], [w / 2 - 0.008, t * 0.94 - sag, d / 2 - 0.008]);
}
/** How wide and how high a sheet is, measured along the cloth through its middle. */
export function extent(at: (u: number, v: number) => Vec3): Vec2 {
  const across = (line: (t: number) => Vec3): number => spread(7, 0, 1).map(line).reduce((sum, p, i, all) => (i > 0 ? sum + length(subtract(p, all[i - 1]!)) : 0), 0);
  return [across((t) => at(t, 0.5)), across((t) => at(0.5, t))];
}
interface Skin { points: Vec3[]; uv: Vec2[]; faces: number[] }
/** The side of a sheet that is seldom seen: two by two its cells are one, but it has all the points along the edge, so that it closes with the side that is seen. */
function lining(k: Shop, columns: number, rows: number, at: (u: number, v: number) => Vec3): Skin {
  const [w, h] = extent(at), nu = k.b.segments(columns, 1), nv = k.b.segments(rows, 1), points: Vec3[] = [], uv: Vec2[] = [], faces: number[] = [], known = new Map<number, number>(), stops = (n: number): number[] => [...Array.from({ length: Math.ceil(n / 2) }, (_, i) => i * 2), n];
  const id = (i: number, j: number): number => { const key = j * (nu + 1) + i, had = known.get(key); if (had !== undefined) return had; known.set(key, points.length); points.push(at(i / nu, j / nv)); uv.push([i / nu * w, j / nv * h]); return points.length - 1; };
  const us = stops(nu), vs = stops(nv);
  for (let b = 0; b + 1 < vs.length; b++) for (let a = 0; a + 1 < us.length; a++) {
    const [i, r, j, t] = [us[a]!, us[a + 1]!, vs[b]!, vs[b + 1]!], wide = r - i > 1, high = t - j > 1;
    const ring = [id(i, j), ...(j === 0 && wide ? [id(i + 1, j)] : []), id(r, j), ...(r === nu && high ? [id(r, j + 1)] : []), id(r, t), ...(t === nv && wide ? [id(i + 1, t)] : []), id(i, t), ...(i === 0 && high ? [id(i, j + 1)] : [])];
    // Fanned out from the corner away from the edge.
    const from = ring.indexOf(id(r === nu ? i : r, t === nv ? j : t));
    for (let q = 1; q + 1 < ring.length; q++) faces.push(ring[from]!, ring[(from + q) % ring.length]!, ring[(from + q + 1) % ring.length]!);
  }
  return { points, uv, faces };
}
export function reverse(k: Shop, brush: Brush, columns: number, rows: number, at: (u: number, v: number) => Vec3, dim?: (p: Vec3) => number): void {
  const { points, uv, faces } = lining(k, columns, rows, at);
  k.mesh(brush, points, uv, points.map((_, i) => i), faces, dim && points.map(dim));
}
/** Two sides of one cloth closed along their rim, over which the shading rolls on from one to the other. */
function closed(k: Shop, brush: Brush, n: number, front: (u: number, v: number) => Vec3, back: (u: number, v: number) => Vec3, dim: (p: Vec3) => number): void {
  const m = k.b.segments(n, 1), [w, h] = extent(front), far = lining(k, n, n, back), at = spread(m + 1, 0, 1).flatMap((v) => spread(m + 1, 0, 1).map((u) => front(u, v))), uv = spread(m + 1, 0, h).flatMap((v) => spread(m + 1, 0, w).map((u): Vec2 => [u, v])), faces: number[] = [], base = at.length;
  for (let j = 1; j <= m; j++) for (let i = 1; i <= m; i++) { const q = j * (m + 1) + i, r = q - m - 1; faces.push(r - 1, r, q, r - 1, q, q - 1); }
  const all = [...at, ...far.points], seam = new Map<string, number>(), group = all.map((p, i) => { const key = p.map((c) => Math.round(c * 1e5)).join(), had = seam.get(key); if (had !== undefined) return had; seam.set(key, i); return i; });
  k.mesh(brush, all, [...uv, ...far.uv], group, [...faces, ...far.faces.map((f) => f + base)], all.map(dim));
}
/** Piping: a covered cord along a seam. */
export function cord(k: Shop, brush: Brush, path: readonly Vec3[], radius = 0.0045, closed = true, segments = 4): void { k.rod(brush, path, radius, { segments, closed }); }

export interface PillowOptions { random: () => number; /** The dent of a hand along the top. */ chop?: number; welt?: Brush | null; /** Quads across its face: creases need 9 or more. */ cells?: number }
/** How far a pillow's edges draw in between its corners, as a share of half its size, and how thick it is at (a, c), from -1 to 1 across and up. It sits broad. */
const DRAWN = 0.035, plump = (a: number, c: number): number => Math.pow(1 - Math.pow(Math.abs(a), 2.5), 0.5) * Math.pow(1 - Math.pow(Math.abs(c), 2.5), c < 0 ? 0.36 : 0.5);
/** A knife-edged scatter pillow standing on the origin and facing +Z. */
export function pillow(k: Shop, brush: Brush, w: number, h: number, t: number, { random, chop = 0, welt = null, cells: n = k.b.quality < 0.75 ? 8 : 12 }: PillowOptions, back: Brush = brush): void {
  // With few cells the creases would fall between them and turn into facets, so they are left shallow.
  const wave = ripple(random, 0.24), slump = random() * 0.02, turn = slump * 300, reach = 0.27 * Math.min(w, h), bow = (s: number): number => Math.sin(s * Math.PI / 2), deep = 0.0055 * clamp((k.b.segments(n, 1) - 6) / 5);
  /** Creases the filling draws out of the corners, from -1 in a fold to 1. */
  const crease = (x: number, y: number): number => { const dx = Math.max(0, w / 2 - Math.abs(x)), dy = Math.max(0, Math.min(y, h - y)), r = Math.hypot(dx, dy); return r < 1e-4 ? 0 : Math.sin(Math.atan2(dy, dx) * 7.5 + turn + (x > 0 ? 2.1 : 0) + (y * 2 > h ? 1.3 : 0)) * ease(0, 0.022, Math.min(dx, dy)) * Math.exp(-(Math.pow(r / reach, 2))); };
  const face = (side: 1 | -1) => (u: number, v: number): Vec3 => {
    const a = bow((u * 2 - 1) * side), c = bow(v * 2 - 1), full = plump(a, c), sewn = 1 - 0.055 * Math.pow(Math.abs(a * c), 5), dent = chop * Math.exp(-(Math.pow(a / 0.26, 2))) * ease(-0.2, 1, c);
    const x = w / 2 * a * sewn * (1 - DRAWN * (1 - c * c)), y = h / 2 + h / 2 * c * sewn * (1 - (c > 0 ? DRAWN : 0) * (1 - a * a)) - dent * h * 0.5 - slump * full * (1 + c) * 0.5;
    return [x, y, side * (t * 0.56 * full * (1 - 0.2 * c) + wave(x + side, y) * 0.012 * full + crease(x, y) * deep - dent * 0.22 * Math.min(1, full * 1.4))];
  };
  // The two sides are sewn together a little way in from the rim.
  const dim = ([x, y]: Vec3): number => { const c = y / h * 2 - 1, rim = Math.min(w / 2 * (1 - DRAWN * (1 - c * c)) - Math.abs(x), y, h - y - (chop > 0 ? chop * h * 0.5 * Math.exp(-(Math.pow(x / w * 2 / 0.26, 2))) : 0)); return (rim < 0.0025 ? 0.95 : 0.7 + 0.3 * ease(0.004, 0.034, rim)) * (1 - 0.2 * Math.max(0, -crease(x, y))); };
  if (back === brush) closed(k, brush, n, face(1), face(-1), dim); else { k.sheet(brush, n, n, face(1), { dim }); reverse(k, back, n, n, face(-1), dim); }
  if (welt) cord(k, welt, [...spread(6, 0, 5 / 6).map((u): Vec2 => [u, 0]), ...spread(6, 0, 5 / 6).map((v): Vec2 => [1, v]), ...spread(6, 1, 1 / 6).map((u): Vec2 => [u, 1]), ...spread(6, 1, 1 / 6).map((v): Vec2 => [0, v])].map(([u, v]) => { const q = face(1)(u, v); return [q[0], q[1], 0]; }), 0.004);
  k.block([-w * 0.36, h * 0.1, -t * 0.2], [w * 0.36, h * (0.82 - chop), t * 0.2]);
}

/** Metres a pillow gives where it rests on something. */
const PRESSED = 0.014;
/** A pillow standing at `at` in its own pose, moved to or fro along its seat until it rests on what is behind it. */
export function propped(k: Shop, brush: Brush, [x, y, z]: Vec3, w: number, h: number, t: number, options: PillowOptions, pose: { turn?: number; pitch?: number; roll?: number }): void {
  const back: Vec3[] = [];
  k.at([x, y, z], () => { for (const a of [-0.78, -0.4, 0, 0.4, 0.78]) for (const c of [-0.45, -0.1, 0.25, 0.6, 0.9]) back.push(k.b.toWorld([w / 2 * a * (1 - DRAWN * (1 - c * c)), h / 2 * (1 + c * 0.985), -t * 0.56 * plump(a, c) * (1 - 0.2 * c)])); }, pose);
  const gap = k.gap(back, [0, 0, -1]);
  k.at([x, y, gap === null ? z : z - clamp(gap + PRESSED, -0.2, 0.16)], () => pillow(k, brush, w, h, t, options), pose);
}
/** Scatter pillows leaning on a back whose foot is about at `z`, on a seat at `y`: the outer ones first, and those further in on them. */
export function scatter(k: Shop, p: Piece, y: number, z: number, places: readonly number[], size = 0.45, lean = 19): void {
  const { palette, random } = p, choices = [p.paint({ finish: 'velvet', color: palette.accent }), p.paint({ finish: 'linen', color: blend(palette.accent, '#efe6d6', 0.55) }), p.paint({ finish: 'knit', color: '#e6dfd1' })];
  const pillows = places.map((x, i) => ({ x, s: size * (0.94 + random() * 0.12), brush: choices[Math.floor(random() * choices.length)]!, chop: random() < 0.6 ? 0.07 : 0, pose: { turn: (random() - 0.5) * 16 - Math.sign(x) * 8, pitch: -lean - i % 2 * 3, roll: (random() - 0.5) * 6 } }));
  const cells = k.b.quality < 0.75 || k.weight + places.length * 390 > (Math.max(p.w, p.d) < 1.4 ? 2450 : 5900) ? 8 : 10;
  for (const { x, s, brush, chop, pose } of pillows.sort((a, c) => Math.abs(c.x) - Math.abs(a.x))) propped(k, brush, [x, y, z], s, s, 0.15, { random, chop, cells }, pose);
}

export type Foot = 'block' | 'taper' | 'bun' | 'metal' | 'turned' | 'plinth';
/** A foot from the floor up to `h`, leaning outward by `splay` metres. */
export function foot(k: Shop, brush: Brush, kind: Foot, x: number, z: number, h: number, splay = 0): void {
  const sx = Math.sign(x), sz = Math.sign(z), ox = x + sx * splay, oz = z + sz * splay;
  if (kind === 'block') k.loft(brush, [0.025, 0.034].map((r, i) => level(roundRect(r * 2, r * 2, 0.006, 1), h * i).map((q): Vec3 => [q[0] + x, q[1], q[2] + z])), { along: true });
  else if (kind === 'metal') k.bar(brush, [[ox, 0, oz], [x, h, z]], 0.03, 0.012, { up: [0, 0, 1], bevel: 0.002 });
  else if (kind === 'taper') { k.rod(brush, [[ox, 0, oz], [x, h, z]], (t) => 0.011 + 0.013 * t, { segments: 9, ends: null }); }
  else if (kind === 'bun') k.turned(brush, [x, 0, z], [[0.026, 0], [0.038, 0.006], [0.05, h * 0.4], [0.045, h * 0.7], [0.027, h * 0.86], [0.034, h]], { segments: 12 });
  else if (kind === 'turned') k.turned(brush, [x, 0, z], [[0.012, 0], [0.014, h * 0.05], [0.02, h * 0.62], [0.014, h * 0.7], [0.026, h * 0.78], [0.026, h * 0.84], [0.017, h * 0.88], [0.027, h]], { segments: 10, last: null });
  else k.brick(brush, [x - 0.03, 0, z - 0.03], [x + 0.03, h, z + 0.03]);
}
export const corners = (w: number, d: number, by: number, byZ = by): Vec2[] => [[-w / 2 + by, d / 2 - byZ], [w / 2 - by, d / 2 - byZ], [w / 2 - by, -d / 2 + byZ], [-w / 2 + by, -d / 2 + byZ]];

/** A covered button pulled into the cloth, facing +Z. */
export function button(k: Shop, brush: Brush, at: Vec3, r = 0.013): void { k.at(at, () => k.turned(brush, [0, 0, 0], [[r, 0], [r * 0.8, r * 0.45]], { segments: 6 }), { pitch: 90 }); }

/** A point the padded wall of a chair or sofa passes through: its inner face, the way out of the seat, and the height of its top. */
export interface Post { at: Vec2; out: Vec2; top: number }
export interface WrapOptions { t?: number; /** Where the inner face starts between its two ends, when a seat hides what is below. */ from?: number; /** Radius of a scrolled top hanging over the outside. */ roll?: number; /** Metres outward per metre up. */ lean?: number; /** Dents the inner face: metres, from the distance along the wall and the height. */ dent?: ((along: number, y: number) => number) | undefined; rows?: number; tone?: ((along: number, y: number) => number) | undefined; /** Folds that run on over the top: metres pressed in, from the distance along the wall and the share of the way over. */ pleat?: ((along: number, over: number) => number) | undefined; ends?: boolean }
/** A padded wall following posts: arms and back in one, a rolled arm, a barrel. Returns its front edges for piping. */
export function wrap(k: Shop, brush: Brush, posts: readonly Post[], y0: number, { t = 0.12, from = y0, roll = 0, lean = 0, dent, rows = 3, tone, pleat = () => 0, ends = true }: WrapOptions = {}): [Vec3[], Vec3[]] {
  const arc = k.b.segments(roll > 0 ? 7 : t < 0.05 ? 2 : 5, roll > 0 ? 4 : 2), rings: Vec3[][] = [], shade = new Map<string, number>();
  let along = 0;
  posts.forEach(({ at, out, top }, i) => {
    if (i > 0) { const q = posts[i - 1]!.at; along += Math.hypot(at[0] - q[0], at[1] - q[1]); }
    const r = roll > 0 ? roll : t / 2, cx = roll > 0 ? t / 2 + roll * 0.25 : t / 2, cy = top - r, ring: Vec3[] = [], put = (o: number, y: number, tint = 1): void => { const s = o + lean * (y - y0), p: Vec3 = [at[0] + out[0] * s, y, at[1] + out[1] * s]; ring.push(p); shade.set(p.join(), tint); };
    for (let j = 0; j <= rows; j++) { const y = j === 0 && (i === 0 || i === posts.length - 1) ? y0 : from + (cy - from) * j / rows; put(dent ? dent(along, y) : j === 0 ? 0 : -0.004 * Math.sin(j / rows * Math.PI), y, (j === 0 ? 0.75 : 1) * (tone ? tone(along, y) : 1)); }
    for (let j = 1; j <= arc; j++) { const a = Math.PI - j / (arc + (roll > 0 ? 0 : 1)) * (roll > 0 ? Math.PI * 1.28 : Math.PI); const fold = pleat(along, j / arc); put(cx + (r - fold) * Math.cos(a), cy + (r - fold) * Math.sin(a), 1 - Math.max(0, fold) * 14); }
    put(t, cy - r * (roll > 0 ? 1 : 0.1), roll > 0 ? 0.7 : 1); put(t, y0, 0.85);
    rings.push(ring);
  });
  const middle = (r: readonly Vec3[]): Vec3 => r.reduce<Vec3>((s, p) => [s[0] + p[0] / r.length, s[1] + p[1] / r.length, s[2] + p[2] / r.length], [0, 0, 0]);
  const rounded = (r: Vec3[], next: Vec3[]): Vec3[] => { const c = middle(r), n = middle(next), l = Math.hypot(c[0] - n[0], c[2] - n[2]) || 1, f: Vec3 = [(c[0] - n[0]) / l * 0.014, 0, (c[2] - n[2]) / l * 0.014]; return r.map((p) => [p[0] + (c[0] - p[0]) * 0.1 + f[0], p[1] + (c[1] - p[1]) * 0.06, p[2] + (c[2] - p[2]) * 0.1 + f[2]]); };
  const first = rings[0]!, last = rings[rings.length - 1]!, closed = ends ? [rounded(first, rings[1]!), ...rings, rounded(last, rings[rings.length - 2]!)] : rings;
  k.loft(brush, closed, { along: true, dim: (p) => shade.get(p.join()) ?? 1, ...(ends ? { first: 'soft', last: 'soft' } : {}) });
  for (let i = 0; i + 1 < posts.length; i++) {
    const a = posts[i]!, c = posts[i + 1]!, high = Math.min(a.top, c.top) - 0.01 - y0, tiers = Math.max(1, Math.ceil(lean * high / 0.025));
    if (Math.hypot(a.at[0] - c.at[0], a.at[1] - c.at[1]) > 0.01) for (let j = 0; j < tiers; j++) {
      const s = lean * high * (j + 0.5) / tiers, xs = [a, c].flatMap(({ at, out }) => [at[0] + out[0] * s, at[0] + out[0] * (s + t)]), zs = [a, c].flatMap(({ at, out }) => [at[1] + out[1] * s, at[1] + out[1] * (s + t)]);
      k.block([Math.min(...xs), y0 + high * j / tiers, Math.min(...zs)], [Math.max(...xs), y0 + high * (j + 1) / tiers, Math.max(...zs)]);
    }
  }
  return [first, last];
}

/** Posts around a seat, from the front of its left arm around the back to the front of its right one. `corner` rounds the back corners; `top` is by share of the way around. */
export function around(w: number, d: number, z0: number, corner: number, top: (share: number, z: number) => number, { steps = 5, side = 3, back = 4, splay = 0 }: { steps?: number; side?: number; back?: number; /** Metres the arms open toward the front. */ splay?: number } = {}): Post[] {
  const points: { at: Vec2; out: Vec2 }[] = [], x = w / 2, zb = z0, front = z0 + d, r = Math.min(corner, x, d);
  for (let i = 0; i < side; i++) { const z = front + (zb + r - front) * i / side; points.push({ at: [-x - splay * (z - zb - r) / Math.max(0.01, front - zb - r), z], out: [-1, 0] }); }
  for (let i = 0; i <= steps; i++) { const a = Math.PI + i / steps * Math.PI / 2; points.push({ at: [-x + r + r * Math.cos(a), zb + r + r * Math.sin(a)], out: [Math.cos(a), Math.sin(a)] }); }
  for (let i = 1; i < back; i++) points.push({ at: [(-x + r) + (2 * x - 2 * r) * i / back, zb], out: [0, -1] });
  const half = points.map(({ at, out }) => ({ at: [-at[0], at[1]] as Vec2, out: [-out[0], out[1]] as Vec2 })).slice(0, side + steps + 1).reverse();
  const all = [...points, ...half];
  return all.map((q, i) => ({ ...q, top: top(i / (all.length - 1), q.at[1]) }));
}

/** Diamond tufting: buttons sunk in staggered rows, `rise` apart in every second one, with folds running between them. Over the topmost row, at `last`, the folds run straight up. */
export const tufting = (step: number, y0: number, rise: number, depth = 0.024, last = Infinity) => {
  const column = (along: number): number => { const u = along / step + (Math.round((last - y0) / rise * 2) % 2) * 0.5; return Math.abs(u - Math.round(u)); };
  const pleat = (along: number): number => { const a = column(along); return depth * (0.75 * Math.max(0, 1 - 4 * a) - 0.3 * ease(0.1, 0.5, a)); };
  return {
    pleat,
    dent: (along: number, y: number): number => { if (y > last + 0.01) return pleat(along); const [a, c] = lattice(along / step, (y - y0) / rise); return depth * (Math.pow(Math.max(0, 1 - 2.1 * Math.hypot(a, c)), 0.8) + 0.42 * Math.max(0, 1 - 7 * Math.abs(Math.abs(a) - Math.abs(c))) - 0.35); },
    tone: (along: number, y: number): number => { if (y > last + 0.01) return 1 - 0.28 * Math.max(0, 1 - 4 * column(along)); const [a, c] = lattice(along / step, (y - y0) / rise); return 1 - 0.5 * Math.exp(-((a * a + c * c) / 0.014)) - 0.26 * Math.max(0, 1 - 7 * Math.abs(Math.abs(a) - Math.abs(c))); },
  };
};
/** Offset from the nearest button of a staggered grid, in cells. */
const lattice = (u: number, v: number): [number, number] => {
  const near = (o: number): [number, number] => [u - o - Math.round(u - o), v - o - Math.round(v - o)], a = near(0), c = near(0.5);
  return Math.hypot(...a) < Math.hypot(...c) ? a : c;
};
