import type { Brush, MeshBuilder, Surface, Vec2, Vec3, Zone } from '../../geometry/MeshBuilder';
import type { Piece } from '../../furniture/kit';
import { made } from '../../furniture/parts/a/shape';
import { pillow } from '../../furniture/parts/a/upholstery';
import type { House } from '../context';
import { trimOf, trimSurface } from '../shell/joinery';

/** The home's skirting around something that stands out from a wall: from its left foot at the wall, around the front, to the right one. */
export function skirt(house: House, zone: Zone, path: readonly Vec3[]): void {
  const { h, t, shape } = trimOf(house).base;
  if (h > 0) house.b.sweep(house.b.batch(zone, trimSurface(house)), [[0, 0], [0, h], [t * 0.55, h], [t, h - (shape === 'square' ? 0.002 : 0.012)], [t, 0]], path, { caps: false });
}

/** A sunk panel in a face at z = 0 that looks along +Z, with its four sloped edges. The face itself needs a hole of the same size. */
export function panel(b: MeshBuilder, brush: Brush, x0: number, y0: number, x1: number, y1: number, depth = 0.01, z = 0): void {
  const s = Math.min(0.012, depth * 1.2), o: Vec3[] = [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], i: Vec3[] = [[x0 + s, y0 + s, z - depth], [x1 - s, y0 + s, z - depth], [x1 - s, y1 - s, z - depth], [x0 + s, y1 - s, z - depth]];
  for (let k = 0; k < 4; k++) b.polygon(brush, [o[k]!, o[(k + 1) % 4]!, i[(k + 1) % 4]!, i[k]!], { bake: false });
  b.polygon(brush, i, { bake: false, upright: y1 - y0 > x1 - x0 });
}
/** A flat face from y0 to y1 with a row of sunk panels in it. */
export function panelled(b: MeshBuilder, brush: Brush, x0: number, x1: number, y0: number, y1: number, count: number, stile = 0.07, rail = 0.07): void {
  const each = (x1 - x0 - stile * (count + 1)) / count, boxes = Array.from({ length: count }, (_, i): [number, number, number, number] => { const a = x0 + stile + i * (each + stile); return [a, y0 + rail, a + each, y1 - rail]; });
  b.polygon(brush, [[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]], { holes: boxes.map(([a, c, d, e]): Vec3[] => [[a, c, 0], [d, c, 0], [d, e, 0], [a, e, 0]]) });
  for (const [a, c, d, e] of boxes) panel(b, brush, a, c, d, e);
}
/** The front of a bench on z = 0, facing +Z: panels over a baseboard. */
export function benchFront(b: MeshBuilder, zone: Zone, paint: Surface, w: number, h: number): void {
  const brush = b.batch(zone, paint);
  b.box(brush, [-w / 2, 0, -0.01], [w / 2, 0.09, 0.014], { skip: ['N', 'E', 'W', 'B'], bevel: 0.004, occlude: false });
  panelled(b, brush, -w / 2, w / 2, 0.085, h, Math.max(1, Math.round(w / 0.62)));
}

/** A cushion over an area of [x, z] points, the front edge first and last, and a few pillows at its ends. */
export function cushions(p: Piece, area: readonly Vec2[], y: number): void {
  const { b, zone, palette, random } = p, outline = area.filter((q, i) => { const o = area[(i + area.length - 1) % area.length]!; return Math.hypot(q[0] - o[0], q[1] - o[1]) > 0.04; }), m = outline.length, cx = outline.reduce((s, p) => s + p[0], 0) / m, cz = outline.reduce((s, p) => s + p[1], 0) / m;
  // Kept a finger's width off the walls, with round corners.
  const inset = 0.022, corners = outline.map((p, i): Vec2 => {
    const a = outline[(i + m - 1) % m]!, c = outline[(i + 1) % m]!, dir = (s: Vec2, t: Vec2): Vec2 => { const l = Math.hypot(t[0] - s[0], t[1] - s[1]) || 1, m: Vec2 = [-(t[1] - s[1]) / l, (t[0] - s[0]) / l]; return m[0] * (cx - s[0]) + m[1] * (cz - s[1]) > 0 ? m : [-m[0], -m[1]]; }, u = dir(a, p), v = dir(p, c), k = inset / Math.max(0.35, 1 + u[0] * v[0] + u[1] * v[1]);
    return [p[0] + (u[0] + v[0]) * k, p[1] + (u[1] + v[1]) * k];
  });
  const points = corners.flatMap((p, i): Vec2[] => { const toward = (q: Vec2): Vec2 => { const k = 0.035 / Math.max(0.1, Math.hypot(q[0] - p[0], q[1] - p[1])); return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; }, a = toward(corners[(i + m - 1) % m]!), c = toward(corners[(i + 1) % m]!); return [a, [(a[0] + 2 * p[0] + c[0]) / 4, (a[1] + 2 * p[1] + c[1]) / 4], c]; }), n = points.length;
  const h = 0.075, cloth = b.batch(zone, palette.fabric), soft = (by: number, up: number): Vec3[] => points.map(([x, z]) => { const l = Math.hypot(cx - x, cz - z) || 1; return [x + (cx - x) / l * by, y + up, z + (cz - z) / l * by]; }), rings = [soft(0.012, 0.001), soft(0, 0.016), soft(0, h - 0.018), soft(0.016, h)], ccw = points.reduce((s, p, i) => { const q = points[(i + 1) % n]!; return s + p[0] * q[1] - q[0] * p[1]; }, 0) > 0;
  for (let r = 0; r + 1 < rings.length; r++) for (let i = 0; i < n; i++) { const j = (i + 1) % n, quad = [rings[r]![i]!, rings[r]![j]!, rings[r + 1]![j]!, rings[r + 1]![i]!]; b.polygon(cloth, ccw ? quad.reverse() : quad, { bake: false }); }
  b.polygon(cloth, ccw ? [...rings[3]!].reverse() : rings[3]!);
  for (const ring of [rings[1]!, rings[2]!]) b.tube(b.batch(zone, palette.fabric2), ring, 0.0045, { segments: 5, closed: true });
  const xs = points.map((p) => p[0]), lo = Math.min(...xs), hi = Math.max(...xs), zs = points.map((p) => p[1]), front = corners[0]![1], away = Math.sign(cz - front), deep = Math.abs(Math.max(...zs) - Math.min(...zs));
  const places: [number, number, Surface][] = hi - lo < 1.1 ? [[0, 0.42, palette.fabric2]] : [[1, 0.44, palette.fabric2], [1, 0.38, palette.fabric], [-1, 0.42, palette.fabric2]];
  made((k) => places.forEach(([side, size, surface], i) => {
    const x = side === 0 ? (lo + hi) / 2 : side > 0 ? hi - 0.17 - (i === 1 ? 0.19 : 0) : lo + 0.17, z = front + away * (side === 0 ? deep - 0.14 : Math.min(deep * 0.5, 0.3)), turn = side === 0 ? (away > 0 ? 180 : 0) : -side * 90 + (random() - 0.5) * 24, brush = k.paint(surface);
    k.at([x, y + h - 0.012, z], () => pillow(k, brush, size, size, 0.17, { random, chop: 0.03, welt: brush }), { turn, pitch: -16 - i % 2 * 4 });
  }))(p);
}
