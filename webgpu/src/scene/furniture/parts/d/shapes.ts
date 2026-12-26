import { add, cross, curve, lerp, scale, subtract, unit, type BoxOptions, type Brush, type MeshBuilder, type Surface, type Vec2, type Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { blend } from '../../../house/surfaces';

export { add, blend };
export const TAU = Math.PI * 2;
export const RAD = 180 / Math.PI;
export const clamp = (v: number, lo = 0, hi = 1): number => Math.min(hi, Math.max(lo, v));
/** A point `r` from the axis at height `y`. Headings are radians: 0 points south, turning counter-clockwise from above. */
export const around = (heading: number, r: number, y: number): Vec3 => [Math.sin(heading) * r, y, Math.cos(heading) * r];
export const jitter = (p: Piece, range: number): number => (p.random() * 2 - 1) * range;
export const between = (p: Piece, lo: number, hi: number): number => lo + (hi - lo) * p.random();
export const pick = <T>(p: Piece, list: readonly T[]): T => list[Math.floor(p.random() * list.length)]!;
/** The same color, a little lighter or darker each time. */
export const varied = (p: Piece, color: string, range = 0.12): string => { const k = jitter(p, range); return blend(color, k > 0 ? '#ffffff' : '#000000', Math.abs(k)); };
export const mirror = (build: (side: 1 | -1) => void): void => { build(-1); build(1); };

/** Small parts: no baked shadow of their own. */
export const LOOSE: BoxOptions = { bake: false, occlude: false };

/** A straight timber or metal bar whose middle line runs between two points: `w` level across it, `t` thick, its grain along it. */
export function bar(b: MeshBuilder, brush: Brush, from: Vec3, to: Vec3, w: number, t: number, options: BoxOptions = {}): void {
  b.along(from, to, (length) => b.box(brush, [-w / 2, 0, -t / 2], [w / 2, length, t / 2], { upright: true, bevel: 0.0025, ...LOOSE, ...options }));
}

/** A straight timber between two points, cut level at both ends so it stands flat on the floor: `w` level across it, `t` thick, corners eased by `soft`. The cuts stay open unless `caps` closes them. */
export function leg(b: MeshBuilder, brush: Brush, from: Vec3, to: Vec3, w: number, t: number, { soft = 0.004, caps = false }: { soft?: number; caps?: boolean } = {}): void {
  const y = unit(subtract(to, from)), x = unit(Math.abs(y[1]) > 0.99 ? cross([0, 0, -1], y) : cross(y, [0, 1, 0])), rise = cross(x, y)[1], a = w / 2, c = t / 2, i = a - soft, j = c - soft;
  const section = [[a, j], [a, -j], [i, -c], [-i, -c], [-a, -j], [-a, j], [-i, c], [i, c]] as const, n = section.length, end = (along: number): Vec3[] => section.map(([q, z]) => [along - (q * x[1] + z * rise) / y[1], -q, z]);
  // Turned so the timber lies along X, where a mesh's grain runs.
  b.along(from, to, (length) => b.place([0, 0, 0], 0, () => b.mesh(brush, [...end(0), ...end(length)], section.flatMap((_, k): [number, number, number][] => { const m = (k + 1) % n; return [[k, m, n + m], [k, n + m, n + k], ...(caps && k > 0 && k < n - 1 ? [[0, k + 1, k], [n, n + k, n + k + 1]] as [number, number, number][] : [])]; }), 40), { roll: 90 }));
}

/** A plain round rod without softened ends. */
export const rod = (b: MeshBuilder, brush: Brush, from: Vec3, to: Vec3, r: number, segments = 6, caps = true): void => b.cylinder(brush, from, to, r, { segments, bevel: 0, caps });

/** Closed outline of a rounded rectangle about the middle, counter-clockwise from above: `n` points to a corner and one halfway along each side. */
export function roundedRect(w: number, d: number, r: number, n = 3): Vec2[] {
  const a = w / 2, c = d / 2, k = Math.min(r, a * 0.98, c * 0.98), out: Vec2[] = [];
  for (const [i, [sx, sz]] of ([[1, -1], [-1, -1], [-1, 1], [1, 1]] as const).entries()) {
    for (let j = 0; j <= n; j++) { const q = (i + j / n) * Math.PI / 2; out.push([sx * (a - k) + Math.cos(q) * k, sz * (c - k) - Math.sin(q) * k]); }
    out.push(i % 2 === 0 ? [0, sz * c] : [sx * a, 0]);
  }
  return out;
}

/** A skin over closed outlines stacked along any path, each listed counter-clockwise seen from the far end. The pattern is projected, so cloth keeps its scale. */
export function loft(b: MeshBuilder, brush: Brush, rings: readonly (readonly Vec3[])[], { start, end, crease = 62 }: { /** Closes the first ring to a point. */ start?: Vec3 | boolean; end?: Vec3 | boolean; crease?: number } = {}): void {
  const n = rings[0]!.length, points = rings.flat(), triangles: [number, number, number][] = [], middle = (ring: readonly Vec3[]): Vec3 => scale(ring.reduce<Vec3>((sum, p) => add(sum, p), [0, 0, 0]), 1 / n);
  for (let j = 0; j + 1 < rings.length; j++) for (let i = 0; i < n; i++) {
    const a = j * n + i, c = j * n + (i + 1) % n;
    triangles.push([a, c, c + n], [a, c + n, a + n]);
  }
  if (start) { const tip = points.push(start === true ? middle(rings[0]!) : start) - 1; for (let i = 0; i < n; i++) triangles.push([tip, (i + 1) % n, i]); }
  if (end) { const tip = points.push(end === true ? middle(rings.at(-1)!) : end) - 1, last = (rings.length - 1) * n; for (let i = 0; i < n; i++) triangles.push([tip, last + i, last + (i + 1) % n]); }
  b.mesh(brush, points, triangles, crease);
}

export interface CushionOptions { /** Rounding of the top edge. */ radius?: number; /** Rounding of the corners in plan. */ corner?: number; /** How far the middle swells. */ crown?: number; /** A cord around the top seam. */ piping?: Brush; /** Rounds the lower edge too and closes the bottom. */ whole?: boolean }
/** A filled cushion with soft edges, lying flat. */
export function cushion(b: MeshBuilder, brush: Brush, min: Vec3, max: Vec3, { radius = 0.028, corner = 0.045, crown = 0.02, piping, whole = false }: CushionOptions = {}): void {
  const w = max[0] - min[0], d = max[2] - min[2], h = max[1] - min[1], cx = (min[0] + max[0]) / 2, cz = (min[2] + max[2]) / 2, r = Math.min(radius, h * 0.48, w / 3, d / 3), corners = b.segments(3, 2), outline = roundedRect(w, d, corner, corners);
  const ring = (inset: number, y: number, k = 1): Vec3[] => outline.map(([x, z]) => [cx + x * (1 - 2 * inset / w) * k, y, cz + z * (1 - 2 * inset / d) * k]);
  const [y0, y1] = [min[1], max[1]], lower = whole ? [ring(r * 0.9, y0), ring(r * 0.25, y0 + r * 0.3), ring(0, y0 + r)] : [ring(r * 0.3, y0), ring(0, y0 + r * 0.7)];
  loft(b, brush, [...lower, ring(0, y1 - r), ring(r * 0.27, y1 - r * 0.34), ring(r, y1), ring(r, y1 + crown * 0.72, 0.52)], { end: [cx, y1 + crown, cz], start: whole });
  if (piping) b.tube(piping, ring(r * 0.05, y1 - r * 0.45), 0.004, { segments: 5, closed: true });
  b.occluder(min, max);
}

/** A loose square pillow standing on its edge: `w` wide, `t` thick at the middle, pinched at the corners. Stands on y = 0, facing +Z. */
export function pillow(b: MeshBuilder, brush: Brush, w: number, h: number, t: number): void {
  const face = (side: 1 | -1): void => b.grid(brush, 7, 7, (u, v) => {
    const s = (u * 2 - 1) * side, q = v * 2 - 1, edge = (1 - Math.pow(s, 4)) * (1 - Math.pow(q, 4)), pinch = 1 - 0.07 * (s * s) * (1 - Math.abs(q)) - 0.02, tall = 1 - 0.07 * (q * q) * (1 - Math.abs(s));
    return [s * w / 2 * pinch, h / 2 + q * h / 2 * tall, side * t / 2 * Math.pow(edge, 0.62)];
  });
  face(1); face(-1);
}

/** A thin round disc or lid, slightly domed. */
export const disc = (b: MeshBuilder, brush: Brush, center: Vec3, r: number, dome = 0, segments = 16): void => b.lathe(brush, center, [[r, 0], [r * 0.55, dome * 0.7], [0, dome]], segments, 60);

/** Points evenly spread between two ends, both included. */
export const spread = (from: number, to: number, n: number): number[] => Array.from({ length: n }, (_, i) => (n === 1 ? (from + to) / 2 : from + (to - from) * i / (n - 1)));
export const path = (from: Vec3, to: Vec3, n: number, shape: (p: Vec3, t: number) => Vec3 = (p) => p): Vec3[] => Array.from({ length: n + 1 }, (_, i) => shape(lerp(from, to, i / n), i / n));
/** A circle of points in a plane spanned by `u` and `v`. */
export const ring = (center: Vec3, r: number, u: Vec3, v: Vec3, n: number): Vec3[] => Array.from({ length: n }, (_, i) => add(center, add(scale(u, Math.cos(i / n * TAU) * r), scale(v, Math.sin(i / n * TAU) * r))));

/** One stop along a limb: half its size level across, and half its size the other way. */
export interface Stop { at: Vec3; wide: number; deep: number }
/** Something grown or stuffed: ovals strung along a curve, domed at both ends. `side` is the direction `wide` is measured in. */
export function limb(b: MeshBuilder, brush: Brush, stops: readonly Stop[], { side = [1, 0, 0], segments = 10, spans = 2, dome = 0.8, rings = 2, square = 1 }: { side?: Vec3; segments?: number; spans?: number; /** How far the ends bulge, against their radius; 0 leaves them flat. */ dome?: number; rings?: number; /** Below 1 the section turns boxy. */ square?: number } = {}): void {
  const at = curve(stops.map((s) => s.at), spans), size = curve(stops.map((s): Vec3 => [s.wide, s.deep, 0]), spans), last = at.length - 1, line: { c: Vec3; w: number; d: number; dir: Vec3 }[] = at.map((c, i) => ({ c, w: size[i]![0], d: size[i]![1], dir: unit(subtract(at[Math.min(last, i + 1)]!, at[Math.max(0, i - 1)]!)) }));
  const end = (i: number, sign: 1 | -1): typeof line => Array.from({ length: rings }, (_, k) => { const s = line[i]!, a = (k + 1) / rings * Math.PI / 2, r = Math.min(s.w, s.d) * dome; return { c: add(s.c, scale(s.dir, sign * Math.sin(a) * r)), w: s.w * Math.cos(a), d: s.d * Math.cos(a), dir: s.dir }; });
  const all = [...end(0, -1).reverse(), ...line, ...end(last, 1)], n = all.length - 1, bend = (v: number): number => (square === 1 ? v : Math.sign(v) * Math.pow(Math.abs(v), square));
  b.grid(brush, segments, n, (u, v) => {
    const k = Math.min(n - 1, Math.floor(v * n)), t = v * n - k, p = all[k]!, q = all[k + 1]!, dir = unit(lerp(p.dir, q.dir, t)), other = unit(cross(dir, side)), across = cross(other, dir), a = u * TAU;
    return add(lerp(p.c, q.c, t), add(scale(across, bend(Math.cos(a)) * Math.max(0, p.w + (q.w - p.w) * t)), scale(other, bend(Math.sin(a)) * Math.max(0, p.d + (q.d - p.d) * t))));
  }, { closed: true });
}

/** A soft sheet lying on a surface, its edges rolled down onto it. `on` maps 0-1 across, 0-1 along and metres above to a point; across x along points up. */
export function pad(b: MeshBuilder, brush: Brush, columns: number, rows: number, thick: number, on: (u: number, v: number, over: number) => Vec3, edge = 0.03): void {
  const nu = b.segments(columns, 1), nv = b.segments(rows, 1), ease = (t: number, n: number): number => { const k = t * n; return n < 3 ? t : k <= 1 ? k * edge : k >= n - 1 ? 1 - (n - k) * edge : edge + (k - 1) / (n - 2) * (1 - 2 * edge); }, rim = (t: number, n: number): boolean => { const k = Math.round(t * n); return k === 0 || k === n; };
  b.grid(brush, columns, rows, (u, v) => on(ease(u, nu), ease(v, nv), rim(u, nu) || rim(v, nv) ? 0 : thick));
}

/** A rectangular section with its corners taken off, for `MeshBuilder.sweep`. */
export const chamfer = (w: number, h: number, c: number): Vec2[] => { const a = w / 2, k = h / 2; return [[a, -k + c], [a - c, -k], [-a + c, -k], [-a, -k + c], [-a, k - c], [-a + c, k], [a - c, k], [a, k - c]]; };

/** The room's own timber, or the same timber in the item's color. */
export const timber = (p: Piece): Surface => (p.item.color ? { finish: p.palette.wood.finish, color: p.item.color } : p.palette.wood);
/** Folded cloths in a pile, their folds toward +Z. */
export function folded(p: Piece, at: Vec3, w: number, d: number, colors: readonly string[], each = 0.035): void {
  const r = (each - 0.0015) / 2, k = r * 0.6, front = d / 2 - r, back = -d / 2;
  const fold: Vec2[] = [[front, 0], [back + k, 0], [back, k], [back, 2 * r - k], [back + k, 2 * r], [front, 2 * r], [front + r * 0.7, r * 1.7], [front + r, r], [front + r * 0.7, r * 0.3]];
  colors.forEach((color, i) => { const x = at[0] + jitter(p, 0.004), y = at[1] + i * each, z = at[2] + jitter(p, 0.004), half = w / 2 - Math.abs(jitter(p, 0.003)); p.b.sweep(p.paint({ finish: 'cotton', color }), fold, [[x - half, y, z], [x + half, y, z]], { smooth: true }); });
}
