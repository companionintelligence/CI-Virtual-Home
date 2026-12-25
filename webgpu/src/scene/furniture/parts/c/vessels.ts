import type { Brush, Surface, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { CLAY, TAU, about, between, blend, lightnessOf, pick } from './common';

/** A smooth curve through [radius, height] stations, 0-1 along them. */
export function silhouette(stations: readonly Vec2[]): (t: number) => Vec2 {
  const last = stations.length - 1, station = (k: number): Vec2 => stations[Math.min(last, Math.max(0, k))]!;
  return (t) => {
    const s = Math.min(last - 1e-6, Math.max(0, t * last)), i = Math.floor(s), f = s - i, [a, b, c, d] = [station(i - 1), station(i), station(i + 1), station(i + 2)];
    const on = (k: 0 | 1): number => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * Math.pow(f, 3));
    return [Math.max(0, on(0)), on(1)];
  };
}

/** Shapes a potter throws: [radius, height] over a height of one, foot to lip. */
export const FORMS = {
  bottle: [[0.17, 0], [0.27, 0.1], [0.33, 0.27], [0.29, 0.45], [0.15, 0.6], [0.085, 0.74], [0.08, 0.9], [0.115, 1]],
  shoulder: [[0.15, 0], [0.19, 0.12], [0.27, 0.36], [0.33, 0.62], [0.29, 0.8], [0.16, 0.9], [0.13, 0.95], [0.155, 1]],
  olive: [[0.16, 0], [0.24, 0.12], [0.31, 0.34], [0.32, 0.55], [0.27, 0.76], [0.19, 0.91], [0.18, 0.96], [0.205, 1]],
  gourd: [[0.2, 0], [0.31, 0.12], [0.35, 0.28], [0.27, 0.45], [0.17, 0.55], [0.2, 0.67], [0.2, 0.78], [0.12, 0.92], [0.125, 1]],
  column: [[0.2, 0], [0.225, 0.06], [0.235, 0.3], [0.24, 0.6], [0.235, 0.86], [0.225, 0.95], [0.23, 1]],
  trumpet: [[0.18, 0], [0.2, 0.05], [0.15, 0.25], [0.135, 0.5], [0.155, 0.75], [0.22, 0.93], [0.265, 1]],
  round: [[0.2, 0], [0.33, 0.12], [0.43, 0.36], [0.42, 0.58], [0.31, 0.8], [0.21, 0.9], [0.205, 0.95], [0.235, 1]],
} as const satisfies Record<string, readonly Vec2[]>;
export type Form = keyof typeof FORMS;

export interface Thrown {
  /** Metres. */ height: number; form: Form; at?: Vec3; color: string;
  /** A second glaze the upper part was dipped in. */ dipped?: string | undefined; /** Upright flutes cut around the body. */ flutes?: number; segments?: number; rows?: number;
}
export interface Mouth { at: Vec3; r: number }

/** A thrown pot: bare clay at the foot, glaze that ends in a wavering line above it, a worn lip and a dark inside. Returns its mouth. */
export function thrown(p: Piece, { height: h, form, at = [0, 0, 0], color, dipped, flutes = 0, segments = 22, rows = 11 }: Thrown): Mouth {
  const { b } = p, curve = silhouette(FORMS[form]), first = p.random() * TAU, uneven = about(p, 0.008), clay = p.paint(CLAY), pale = lightnessOf(color) > 0.86, around = flutes ? flutes * 2 : segments;
  const skin = (u: number, t: number, lift: number): Vec3 => {
    const a = u * TAU, [r, y] = curve(t), body = Math.sin(Math.min(1, t * 1.15) * Math.PI), cut = flutes ? 1 - 0.045 * body * Math.pow(Math.abs(Math.sin(a * flutes / 2)), 0.7) : 1, k = (r * h + lift) * cut * (1 + uneven * Math.sin(a * 2 + first) * body);
    return [at[0] + Math.cos(a) * k, at[1] + y * h, at[2] - Math.sin(a) * k];
  };
  /** How far down the glaze ran, around the pot. */
  const edge = (u: number, level: number, by: number): number => level + by * (Math.sin(u * TAU * 2 + first) * 0.5 + Math.sin(u * TAU * 5 + first * 3) * 0.3 + Math.sin(u * TAU * 9 + first * 7) * 0.2);
  const coat = (brush: Brush, low: (u: number) => number, high: (u: number) => number, lift: number, n: number): void => { b.grid(brush, around, n, (u, v) => skin(u, low(u) + (high(u) - low(u)) * v, lift), { closed: true }); };
  const glazed: Surface = { finish: pale ? 'porcelain' : 'ceramic', color }, foot = pale ? 0.02 : 0.075, line = dipped ? between(p, 0.42, 0.62) : 1;
  if (!pale) coat(clay, () => 0, () => foot * 1.5, 0, 2);
  coat(p.paint(glazed), (u) => (pale ? 0 : edge(u, foot, 0.016)), (u) => (dipped ? edge(u, line, 0.02) + 0.03 : 1), 0.0007, dipped ? Math.ceil(rows * 0.6) : rows);
  if (dipped) coat(p.paint({ finish: 'ceramic', color: dipped }), (u) => edge(u, line, 0.024), () => 1, 0.0014, Math.ceil(rows * 0.6));
  /** How wide it is at a height, both in shares of the pot's height. */
  const outer = (y: number): number => { let t = 1; while (curve(t)[1] > y) t -= 0.01; return curve(t)[0] * h; };
  const rim = curve(1)[0] * h + (dipped ? 0.0014 : 0.0007), t = Math.min(0.005, rim * 0.22), y = at[1] + h, neck = Math.min(rim, outer(0.95)) - t, inside = Math.min(neck, outer(0.86) - t);
  b.lathe(p.paint({ finish: 'ceramic', color: blend(dipped ?? color, '#8a5a36', pale ? 0.04 : 0.28) }), [at[0], y, at[2]], [[rim, -0.0005], [rim - t * 0.3, 0.0022], [rim - t * 0.8, 0.002], [rim - t, -0.002], [neck, -h * 0.05], [inside, -h * 0.14]], around, 50);
  b.lathe(p.paint({ finish: 'ceramic', color: blend(color, '#1c1612', 0.72) }), [at[0], y - h * 0.14, at[2]], [[inside, 0], [0, -h * 0.05]], around);
  const wide = Math.max(...FORMS[form].map((q) => q[0])) * h * 0.72; b.occluder([at[0] - wide, at[1], at[2] - wide], [at[0] + wide, at[1] + h * 0.85, at[2] + wide]);
  return { at: [at[0], y, at[2]], r: rim - t };
}

/** Glaze colors that go together on one pot. */
export const partner = (p: Piece, color: string): string => (lightnessOf(color) > 0.62 ? blend(color, pick(p, ['#6d7a72', '#8a6a4c', '#5f6c7c']), 0.55) : blend(color, pick(p, ['#eee5d3', '#e3dccb', '#d9d5c4']), between(p, 0.55, 0.8)));

/** An open bowl on a turned foot, glazed inside in its own color. */
export function openBowl(p: Piece, r: number, h: number, outside: string, inside: string, segments = 30): void {
  const { b } = p, foot = r * 0.36, f = Math.min(0.012, h * 0.12), t = Math.max(0.003, r * 0.022), wave = p.random() * TAU, out = silhouette([[foot, f], [r * 0.62, h * 0.24], [r * 0.87, h * 0.6], [r, h]]), n = segments;
  const ring = (k: number, y: number, a: number): Vec3 => { const w = 1 + 0.006 * Math.sin(a * 2 + wave) * (k / r); return [Math.cos(a) * k * w, y + 0.0015 * Math.sin(a * 3 + wave) * (k / r), -Math.sin(a) * k * w]; };
  b.lathe(p.paint(CLAY), [0, 0, 0], [[foot - 0.003, 0], [foot, 0.0015], [foot + 0.0006, f * 1.5]], n, 40);
  b.grid(p.paint({ finish: 'ceramic', color: outside }), n, 6, (u, v) => { const [k, y] = out(v); return ring(k, y, u * TAU); }, { closed: true });
  b.grid(p.paint({ finish: 'ceramic', color: blend(outside, '#7d5436', 0.35) }), n, 2, (u, v) => (v < 0.4 ? ring(r, h, u * TAU) : v < 0.9 ? ring(r - t * 0.5, h + t * 0.45, u * TAU) : ring(r - t, h, u * TAU)), { closed: true });
  // Light falls off toward the bottom.
  b.grid(p.paint({ finish: 'ceramic', color: inside }), n, 7, (u, v) => { const [k, y] = out(1 - v); return ring(v > 0.99 ? 0 : k - t - (v > 0.8 ? k * (v - 0.8) * 3 : 0), Math.max(f + 0.003, y + (v > 0 ? t * 0.6 : 0)), u * TAU); }, { closed: true, shade: (_, v) => 0.95 - v * 0.3 });
  b.occluder([-r * 0.62, 0, -r * 0.62], [r * 0.62, h * 0.55, r * 0.62]);
}
