import type { Brush, MeshBuilder, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { BRASS } from '../o/common';

/** How far a sheet stands off what it lies on, at `u` from its left and `v` from its bottom edge. */
export type Rise = (u: number, v: number) => number;
const flat: Rise = () => 0;

/**
 * A sheet of paper lying in the current frame, its middle at the origin and the top of its picture toward -z. With `outOfWall` from `c/common` it hangs
 * instead, its picture upright. Give `back` where one can see under it.
 */
export function leaf(b: MeshBuilder, front: Brush, w: number, d: number, { rise = flat, columns = 1, rows = 1, back }: { rise?: Rise; columns?: number; rows?: number; back?: Brush } = {}): void {
  const at = (u: number, v: number, under: number): Vec3 => [(u - 0.5) * w, rise(u, v) - under, (0.5 - v) * d];
  b.grid(front, columns, rows, (u, v) => at(u, v, 0));
  if (back) b.grid(back, columns, rows, (u, v) => at(1 - u, v, 0.0004));
}

/** One corner or edge that stands up to `height` high: `side` -1 is the left, 1 the right and 0 neither; `end` -1 is the bottom, 1 the top. `from`: where the sheet leaves the table, 0-1 on the way there. */
export function curled(height: number, side: -1 | 0 | 1, end: -1 | 0 | 1, from = 0.6): Rise {
  const n = Math.abs(side) + Math.abs(end) || 1;
  return (u, v) => height * Math.pow(Math.max(0, ((side < 0 ? 1 - u : side > 0 ? u : 0) + (end < 0 ? 1 - v : end > 0 ? v : 0)) / n - from), 2) / Math.pow(1 - from, 2);
}
/** A sharp fold across the sheet that never quite lies flat again: `at` from the bottom edge. */
export const creased = (height: number, at: number, reach = 0.2): Rise => (_, v) => height * Math.max(0, 1 - Math.abs(v - at) / reach);
export const both = (...rises: readonly Rise[]): Rise => (u, v) => rises.reduce((sum, rise) => sum + rise(u, v), 0);

/** A sharpened pencil lying on y = 0, its middle at `at`; `turn` in degrees, 0 with its point to the right. */
export function pencil(p: Piece, at: Vec2, turn: number, color: string, { y = 0, length = 0.16 }: { y?: number; length?: number } = {}): void {
  const { b } = p, r = 0.0037, x = length / 2, thin = { segments: 6, bevel: 0 };
  b.place([at[0], y + r, at[1]], turn, () => {
    b.cylinder(p.paint({ finish: 'gloss', color }), [-x, 0, 0], [x - 0.02, 0, 0], r, thin);
    b.cylinder(p.paint({ finish: 'paper', color: '#d9b98c' }), [x - 0.02, 0, 0], [x - 0.004, 0, 0], r, { ...thin, top: 0.0011, caps: false });
    b.cylinder(p.paint({ finish: 'paper', color }), [x - 0.004, 0, 0], [x, 0, 0], 0.0011, { ...thin, top: 0.0002, caps: false });
  });
}

/** A ball pen with its clip, lying like `pencil`. */
export function pen(p: Piece, at: Vec2, turn: number, color = '#1f2430', { y = 0 }: { y?: number } = {}): void {
  const { b } = p, r = 0.0048, body = p.paint({ finish: 'gloss', color }), metal = p.paint({ finish: 'steel' });
  b.place([at[0], y + r, at[1]], turn, () => {
    b.cylinder(body, [-0.07, 0, 0], [0.052, 0, 0], r, { segments: 8, bevel: 0.001 });
    b.cylinder(metal, [0.052, 0, 0], [0.07, 0, 0], r, { segments: 8, bevel: 0, top: 0.0009, caps: false });
    b.box(metal, [-0.066, r * 0.8, -0.0014], [-0.028, r + 0.0016, 0.0014], { bake: false, occlude: false });
  });
}

/** A pin whose round head stands off a wall or a board at z = `at[2]`, facing +z. */
export const pin = (p: Piece, [x, y, z]: Vec3, color?: string): void => { p.b.cylinder(p.paint(color ? { finish: 'gloss', color } : BRASS), [x, y, z], [x, y, z + 0.007], 0.0048, { segments: 8, bevel: 0.0016 }); };
/** A round magnet on a door, facing +z. */
export const magnet = (p: Piece, [x, y, z]: Vec3, color: string, r = 0.014): void => { p.b.cylinder(p.paint({ finish: 'gloss', color }), [x, y, z], [x, y, z + 0.007], r, { segments: 14, bevel: 0.002 }); };
/** A strip of paper tape over a corner, on the wall at z = `at[2]`; `turn` in degrees. */
export function tape(p: Piece, [x, y, z]: Vec3, turn = 45, length = 0.05): void {
  const a = turn * Math.PI / 180, u: Vec3 = [Math.cos(a) * length, Math.sin(a) * length, 0], v: Vec3 = [-Math.sin(a) * 0.016, Math.cos(a) * 0.016, 0];
  p.b.quad(p.paint({ finish: 'paper', color: '#e8dcb8' }), [x - (u[0] + v[0]) / 2, y - (u[1] + v[1]) / 2, z + 0.0008], u, v);
}
