import type { Brush, MeshBuilder, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { LOOSE, TAU, between, outOfWall, times, timber } from './common';

/** Silvered glass over a flat outline (counter-clockwise from the front) with its edge ground to a slope `bevel` wide. */
export function glass(p: Piece, outline: readonly Vec2[], z: number, bevel = 0.018): void {
  const { b } = p, brush = p.paint({ finish: 'chrome' }, 'mirror'), inner = inset(outline, bevel), n = outline.length;
  b.polygon(brush, distinct(inner).map(([x, y]): Vec3 => [x, y, z]), { bake: false });
  outline.forEach((a, i) => { const j = (i + 1) % n, c = outline[j]!; if (!same(a, c)) slope(b, brush, [a[0], a[1], z - 0.0025], [c[0], c[1], z - 0.0025], [inner[j]![0], inner[j]![1], z], [inner[i]![0], inner[i]![1], z]); });
}
const slope = (b: MeshBuilder, brush: Brush, a: Vec3, c: Vec3, d: Vec3, e: Vec3): void => { b.mesh(brush, [a, c, d, e], same(d, e) ? [[0, 1, 2]] : [[0, 1, 2], [0, 2, 3]], 60); };
const same = (a: readonly number[], c: readonly number[]): boolean => Math.hypot(a[0]! - c[0]!, a[1]! - c[1]!) < 1e-5;
/** An outline without the points that fell together. */
const distinct = (outline: readonly Vec2[]): Vec2[] => outline.filter((q, i) => !same(q, outline[(i + 1) % outline.length]!));
/** Moves a convex outline, listed counter-clockwise, inward by `by`. A corner rounder than that leaves its points where the sides beyond it meet. */
export function inset(outline: readonly Vec2[], by: number): Vec2[] {
  const n = outline.length, sides = outline.map((a, i) => { const c = outline[(i + 1) % n]!, l = Math.hypot(c[0] - a[0], c[1] - a[1]), x = l > 1e-6 ? (c[0] - a[0]) / l : 0, y = l > 1e-6 ? (c[1] - a[1]) / l : 0; return { x, y, from: [a[0] - y * by, a[1] + x * by] as Vec2, kept: l > 1e-6 }; });
  const next = (i: number, step: number): number => { let k = (i + n) % n; while (!sides[k]!.kept) k = (k + step + n) % n; return k; };
  const meet = (i: number, k: number): Vec2 => { const a = sides[i]!, c = sides[k]!, turn = a.x * c.y - a.y * c.x, t = ((c.from[0] - a.from[0]) * c.y - (c.from[1] - a.from[1]) * c.x) / turn; return Math.abs(turn) < 1e-4 ? c.from : [a.from[0] + a.x * t, a.from[1] + a.y * t]; };
  for (;;) {
    let least = -1e-9, gone = -1;
    sides.forEach((s, i) => { if (!s.kept) return; const a = meet(next(i - 1, -1), i), c = meet(i, next(i + 1, 1)), long = (c[0] - a[0]) * s.x + (c[1] - a[1]) * s.y; if (long < least) { least = long; gone = i; } });
    if (gone < 0) break;
    sides[gone]!.kept = false;
  }
  return outline.map((_, i) => meet(next(i - 1, -1), next(i, 1)));
}

/** A rectangle, its top rounded into an arch when `arch`, standing on y = 0; `r` rounds the other corners. */
export function doorway(b: MeshBuilder, w: number, h: number, arch: boolean, r: number): Vec2[] {
  const corner = (cx: number, cy: number, radius: number, from: number, to: number, steps: number): Vec2[] => times(steps + 1, (_, t): Vec2 => { const a = (from + (to - from) * t) * TAU; return [cx + Math.cos(a) * radius, cy + Math.sin(a) * radius]; });
  const steps = b.segments(4, 2), low = r > 0 ? [...corner(-w / 2 + r, r, r, 0.5, 0.75, steps), ...corner(w / 2 - r, r, r, 0.75, 1, steps)] : [[-w / 2, 0], [w / 2, 0]] as Vec2[];
  if (!arch) return [...low, ...(r > 0 ? [...corner(w / 2 - r, h - r, r, 0, 0.25, steps), ...corner(-w / 2 + r, h - r, r, 0.25, 0.5, steps)] : [[w / 2, h], [-w / 2, h]] as Vec2[])];
  const rise = Math.min(w / 2, h * 0.6), n = b.segments(22, 10);
  return [...low, ...times(n + 1, (_, t): Vec2 => { const a = t * Math.PI; return [Math.cos(a) * w / 2, h - rise + Math.sin(a) * rise]; })];
}

/** Bar and mirror along an outline standing on y = 0 whose back is at `back`. */
export function framedGlass(p: Piece, outline: readonly Vec2[], bar: number, depth: number, back: number, surface = p.palette.metal): void {
  const { b } = p, sight = inset(outline, bar), e = 0.002, step = Math.min(0.006, depth * 0.3);
  b.sweep(p.paint(surface), bar < 0.02 ? [[0, 0], [0, depth - e], [e, depth], [bar - e, depth], [bar, depth - e], [bar, 0]] : [[0, 0], [0, depth - step], [e, depth - step + e], [bar * 0.24, depth - step + e], [bar * 0.34, depth - e], [bar * 0.42, depth], [bar - 0.004, depth], [bar, depth - 0.004], [bar, 0]], distinct(sight).map(([x, y]): Vec3 => [x, y, back]), { closed: true, up: [0, 0, 1] });
  glass(p, inset(outline, bar - 0.002), back + depth - (bar < 0.02 ? 0.005 : step + 0.003), bar < 0.02 ? 0.008 : 0.02);
}

export function roundMirror(p: Piece): void {
  const { b, w, h, d } = p, r = Math.min(w, h) / 2, own = p.item.color, thin = own ? false : p.random() < 0.45, bar = thin ? 0.012 : Math.min(0.034, r * 0.13), deep = Math.min(d, thin ? 0.024 : 0.03), surface = own ? timber(own) : thin ? p.palette.metal : p.palette.wood, n = Math.round(30 + r * 40);
  outOfWall(b, [0, h / 2, -d / 2], () => {
    const g = r - bar, z = deep - (thin ? 0.006 : 0.009), e = 0.0025;
    b.lathe(p.paint(surface), [0, 0, 0], thin ? [[r, 0], [r, deep - e], [r - e, deep], [g + e, deep], [g, deep - e], [g, z - 0.004]] : [[r, 0], [r, deep - 0.008], [r - 0.004, deep - 0.002], [r - 0.01, deep], [g + 0.007, deep - 0.002], [g + 0.001, z + 0.003], [g, z - 0.004]], n, 36);
    b.lathe(p.paint({ finish: 'chrome' }, 'mirror'), [0, 0, 0], [[g + 0.001, z - 0.0025], [g - 0.016, z], [0, z]], n, 2);
  });
  b.occluder([-r * 0.86, h / 2 - r * 0.86, -d / 2], [r * 0.86, h / 2 + r * 0.86, -d / 2 + deep * 0.8]);
}

export function archMirror(p: Piece): void {
  const { w, h, d } = p, low = h < w * 1.2, own = p.item.color;
  framedGlass(p, doorway(p.b, w, h, true, low ? 0 : 0.012), 0.016, 0.026, -d / 2, own ? timber(own) : p.palette.metal);
  p.b.occluder([-w / 2, 0, -d / 2], [w / 2, h * 0.8, -d / 2 + 0.022]);
}

/** A tall mirror on the floor, its head resting against the wall. */
export function leanerMirror(p: Piece): void {
  const { b, w, h, d } = p, kind = Math.floor(p.item.variant ?? p.random() * 3) % 3, deep = kind === 1 ? 0.026 : 0.036, tilt = Math.asin(Math.min(0.2, (d - deep - 0.006) / h)), arch = kind === 2, back = p.paint({ finish: 'plywood', color: '#8d7a60' });
  const surface = p.item.color ? timber(p.item.color) : kind === 1 ? p.palette.metal : p.palette.wood, outline = doorway(b, w, h, arch, kind === 1 ? 0.03 : arch ? 0.012 : 0);
  // It pivots on the lower back edge, which stands out from the wall.
  b.place([0, 0.001, -d / 2 + Math.sin(tilt) * h + 0.004], 0, () => {
    framedGlass(p, outline, kind === 1 ? 0.014 : between(p, 0.046, 0.058), deep, 0, surface);
    b.polygon(back, distinct(inset(outline, 0.008)).reverse().map(([x, y]): Vec3 => [x, y, 0.003]), { bake: false });
    if (kind !== 1) for (const x of [-w / 2 + 0.05, w / 2 - 0.05]) b.box(p.paint({ finish: 'rubber', color: '#55504a' }), [x - 0.012, -0.001, 0.008], [x + 0.012, 0.002, deep - 0.008], LOOSE);
  }, { pitch: -tilt * 360 / TAU });
  b.occluder([-w / 2, 0, -d / 2 + 0.01], [w / 2, h * 0.5, d / 2]);
}
