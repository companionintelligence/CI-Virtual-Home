import type { Surface, Vec2, Vec3 } from '../../geometry/MeshBuilder';
import type { Piece } from '../kit';
import { Shop } from '../parts/a/shape';
import { drape } from '../parts/b/shapes';
import { blend, num } from '../things/make';

/** How much use a thing shows, 0-1: 0 has just been bought, 0.3 is the usual, 1 has served for thirty years. */
export const used = (p: Piece, usual = 0.3): number => Math.min(1, Math.max(0, num(p.item.used, usual)));
/** White paint and plastic as the years leave them. */
export const aged = (color: string, use: number, to = '#d9c795'): string => blend(color, to, Math.max(0, use - 0.15) * 0.5);
/** Turns a maker that works on a bench of its own into a builder of the table of kinds. */
export const made = (make: (k: Shop, p: Piece) => void) => (p: Piece): void => { const k = new Shop(p); make(k, p); k.done(); };
export const yes = (v: unknown, usual: boolean): boolean => (typeof v === 'boolean' ? v : usual);
/** Points of a circle in the plane of x and y. */
export const circle = (r: number, n: number, at: Vec2 = [0, 0]): Vec2[] => Array.from({ length: n }, (_, i): Vec2 => { const a = i / n * Math.PI * 2; return [at[0] + Math.cos(a) * r, at[1] + Math.sin(a) * r]; });

export interface HungOver { /** Its middle along x. */ x: number; width: number; /** The edge it hangs over: its height, and its two faces along z. */ y: number; front: number; back: number; /** How far it hangs down before and behind. */ long: number; behind: number; color: string; finish?: Surface['finish']; thick?: number; folds?: number; waves?: number; band?: string; turn?: number }
/** A cloth hung to dry over an edge or a rail. */
export function hungOver(p: Piece, { x, width, y, front, back, long, behind, color, finish = 'terry', thick = 0.008, folds = 0.008, waves = 1.4, band, turn = 0 }: HungOver): void {
  const t = thick / 2 + 0.001, r = Math.min(0.012, (front - back) / 2 + t), z0 = back - t, z1 = front + t, top = y + t;
  const path: Vec2[] = [[y - long, z1 + 0.003], [y - long * 0.5, z1 + 0.002], [y - 0.012, z1], [top - r * 0.3, z1 - r * 0.3], [top, z1 - r], ...(front - back > 0.03 ? [[top, z0 + r] as Vec2] : []), [top - r * 0.3, z0 + r * 0.3], [y - 0.012, z0], [y - behind, z0 - 0.002]];
  p.b.place([x, 0, 0], turn, () => drape(p.b, p.paint({ finish, color }), { path, width, thickness: thick, folds, waves, phase: p.random() * 6, columns: p.b.quality > 0.7 ? 11 : 5, ...(band && { band: { brush: p.paint({ finish: 'linen', color: band }), up: 0.05, wide: 0.022 } }) }));
}
/** A small round disc of metal around a pipe where it goes into a floor (`up`) or a wall (toward +Z). */
export function rosette(p: Piece, [x, y, z]: Vec3, r: number, surface: Surface, wall = false): void { p.b.place([x, y, z], 0, () => p.b.lathe(p.paint(surface), [0, 0, 0], [[r * 2.3, 0], [r * 2.25, 0.003], [r * 1.5, 0.006], [r * 1.02, 0.0065]], 14), wall ? { pitch: 90 } : {}); }
/** Turns its angle toward the wall: a stick that stands on the floor at `foot` and leans with its top at `top`. `build` works with +Y along it and gets its length. */
export const leaning = (p: Piece, foot: Vec3, top: Vec3, build: (length: number) => void): void => { p.b.along(foot, top, build); };

/** One row of a thing made of limp cloth: how far down it is, half its width and depth, and how far its middle has moved. */
export type Limp = readonly [down: number, half: number, deep: number, x?: number, z?: number];
/** Cloth sewn into a tube and hung up empty: it lies nearly flat and falls in soft folds that deepen downward. The rows run from the top down. */
export function limp(k: Shop, surface: Surface, rows: readonly Limp[], { phase, folds = 0.012, waves = 3, columns = 22, hem = 0.006 }: { phase: number; folds?: number; waves?: number; columns?: number; hem?: number }): void {
  const n = k.b.quality > 0.7 ? columns : Math.max(8, Math.round(columns * 0.55)), far = rows.at(-1)![0] - rows[0]![0] || 1, dims = new Map<string, number>();
  const rings = rows.map(([down, half, deep, x = 0, z = 0], j) => Array.from({ length: n }, (_, i): Vec3 => {
    const a = -(i + 0.5) / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), t = (down - rows[0]![0]) / far, flat = Math.sign(c) * Math.pow(Math.abs(c), 0.8), f = Math.sin(flat * waves * Math.PI * Math.min(1, half / 0.2 + 0.3) + phase + t * 0.9) * (0.35 + 0.65 * t), q: Vec3 = [x + flat * half * (1 - 0.03 * Math.abs(f) * t), -down - (j === rows.length - 1 ? hem * Math.sin(flat * 5 + phase) : 0), z + s * deep + folds * f];
    dims.set(q.join(), 0.8 + 0.2 * f * Math.sign(s)); return q;
  }));
  k.loft(k.paint(surface), rings, { along: true, first: 'soft', last: 'hard', dim: (q) => dims.get(q.join()) ?? 1, tone: rows.map((_, j) => (j === rows.length - 1 ? 0.75 : 1)) });
}

/** A pipe's way with its corners rounded: every corner becomes an arc that starts `by` before it, or less where the way is short. */
export function bent(corners: readonly Vec3[], by: number, steps = 4): Vec3[] {
  const out: Vec3[] = [corners[0]!], toward = (c: Vec3, q: Vec3, room: number): Vec3 => { const v = [q[0] - c[0], q[1] - c[1], q[2] - c[2]] as const, l = Math.hypot(...v) || 1, d = Math.min(by, l * room); return [c[0] + v[0] / l * d, c[1] + v[1] / l * d, c[2] + v[2] / l * d]; };
  for (let i = 1; i < corners.length - 1; i++) { const c = corners[i]!, a = toward(c, corners[i - 1]!, i === 1 ? 0.92 : 0.47), e = toward(c, corners[i + 1]!, i === corners.length - 2 ? 0.92 : 0.47); for (let j = 0; j <= steps; j++) { const t = j / steps, u = 1 - t; out.push([u * u * a[0] + 2 * u * t * c[0] + t * t * e[0], u * u * a[1] + 2 * u * t * c[1] + t * t * e[1], u * u * a[2] + 2 * u * t * c[2] + t * t * e[2]]); } }
  out.push(corners.at(-1)!); return out;
}
