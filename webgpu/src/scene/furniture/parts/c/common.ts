import { add, length, scale, subtract, unit, type Brush, type MeshBuilder, type Surface, type Vec2, type Vec3 } from '../../../geometry/MeshBuilder';
import { blend, lightnessOf, woodFinish } from '../../../house/surfaces';
import type { Piece } from '../../kit';

export const TAU = Math.PI * 2;
/** Too small to darken anything. */
export const LOOSE = { bake: false, occlude: false } as const;
export const between = (p: Piece, from: number, to: number): number => from + (to - from) * p.random();
export const about = (p: Piece, by: number): number => (p.random() * 2 - 1) * by;
export const pick = <T>(p: Piece, list: readonly T[]): T => list[Math.min(list.length - 1, Math.floor(p.random() * list.length))]!;
export const times = <T>(n: number, make: (i: number, t: number) => T): T[] => Array.from({ length: n }, (_, i) => make(i, n > 1 ? i / (n - 1) : 0));

export const glaze = (color: string): Surface => ({ finish: 'ceramic', color });
/** Unglazed clay, as a pot's foot shows it. */
export const CLAY: Surface = { finish: 'plaster', color: '#b98d6b' };
export const INK: Surface = { finish: 'plastic', color: '#1d1e20' };
export const CARD: Surface = { finish: 'paper', color: '#ece6d8' };
export { blend, lightnessOf };

/** Wood in a color, or paint where no wood has that color. */
export function timber(color: string): Surface {
  const n = Number.parseInt(color.slice(1), 16), r = n >> 16, b = n & 255;
  return lightnessOf(color) > 0.8 || r - b < 14 ? { finish: 'paintedWood', color } : { finish: woodFinish(color), color };
}

/** An outline of [x, z] with its corners rounded by `r`, each in `steps` pieces. */
export function rounded(w: number, d: number, r: number, steps: number): Vec2[] {
  const out: Vec2[] = [], k = Math.min(r, w / 2, d / 2);
  for (const [sx, sz, from] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]] as const) for (let i = 0; i <= steps; i++) {
    const a = (from + i / steps) * Math.PI / 2;
    out.push([sx * (w / 2 - k) + Math.cos(a) * k, sz * (d / 2 - k) + Math.sin(a) * k]);
  }
  return out;
}

/** An upright slab over a rounded outline, its top and bottom rims eased by `ease`. */
export function slab(b: MeshBuilder, brush: Brush, [x, z]: Vec2, w: number, d: number, r: number, y0: number, y1: number, { ease = 0.002, corners = 3, bottom = false, shade }: { ease?: number; corners?: number; bottom?: boolean; shade?: number } = {}): void {
  const steps = b.segments(corners, 1), ring = (inset: number): Vec2[] => rounded(w - 2 * inset, d - 2 * inset, Math.max(0.0005, r - inset), steps), outer = ring(0), inner = ring(ease), n = outer.length;
  const flat = shade === undefined ? {} : { shade: () => shade }, e = Math.min(ease, (y1 - y0) / 2.2), at = (k: number, points: readonly Vec2[], y: number): Vec3 => { const p = points[(n - (k % n)) % n]!; return [x + p[0], y, z + p[1]]; };
  const rings: [readonly Vec2[], number][] = bottom ? [[inner, y0], [outer, y0 + e], [outer, y1 - e], [inner, y1]] : [[outer, y0], [outer, y1 - e], [inner, y1]];
  for (let i = 0; i + 1 < rings.length; i++) {
    const [low, a] = rings[i]!, [high, c] = rings[i + 1]!;
    b.grid(brush, n / b.quality, 1 / b.quality, (u, v) => at(Math.round(u * n), v < 0.5 ? low : high, v < 0.5 ? a : c), { closed: true, ...flat });
  }
  b.polygon(brush, times(n, (i): Vec3 => at(i, inner, y1)), { bake: false });
  if (bottom) b.polygon(brush, times(n, (i): Vec3 => at(n - i, inner, y0)), { bake: false });
}

/** Points along a soft curve through a path, `spans` or fewer per stretch. Short and long stretches may follow each other: none swings past its ends. */
export function supple(path: readonly Vec3[], spans: number, least = 0.012): Vec3[] {
  const last = path.length - 1, q = path.reduce<Vec3[]>((kept, p, i) => (i > 0 && i < last && (length(subtract(p, kept.at(-1)!)) < least || length(subtract(p, path[last]!)) < least) ? kept : [...kept, p]), []), out: Vec3[] = [];
  const along = (i: number): Vec3 => unit(subtract(q[Math.min(q.length - 1, i + 1)]!, q[Math.max(0, i - 1)]!));
  for (let i = 0; i + 1 < q.length; i++) {
    const a = q[i]!, b = q[i + 1]!, far = length(subtract(b, a)), n = Math.max(2, Math.min(spans, Math.round(far / 0.01))), da = scale(along(i), far), db = scale(along(i + 1), far);
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; out.push(add(add(scale(a, 2 * t3 - 3 * t2 + 1), scale(da, t3 - 2 * t2 + t)), add(scale(b, 3 * t2 - 2 * t3), scale(db, t3 - t2)))); }
  }
  return [...out, q.at(-1)!];
}

/** Runs `build` with +Y pointing out of the wall, for turned work on a wall. +X stays right; +Z points down. */
export const outOfWall = (b: MeshBuilder, [x, y, z]: Vec3, build: () => void): void => { b.place([x, y, z], 0, build, { pitch: 90 }); };
