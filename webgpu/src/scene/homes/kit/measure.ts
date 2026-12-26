// Lines, rectangles and places along a wall: what the rest of the kit measures with. Metres, x to the east, z to the south.
import type { Rect, Side } from '../../house/types';

export type P = readonly [x: number, z: number];
/** A rectangle by its four lines, in the order one reads a plan: west, north, east, south. */
export type Corners = readonly [west: number, north: number, east: number, south: number];
export interface Box { x0: number; z0: number; x1: number; z1: number }

/** Where along a wall. A bare number is metres from its west or north end to the near edge of the thing. */
export type Where = number | Along;
export interface Along { from: 'end' | 'mid' | 'at'; v: number }
/** In the middle of the wall, or `off` metres to the east or south of it. */
export const mid = (off = 0): Along => ({ from: 'mid', v: off });
/** With its far edge `gap` metres from the east or south end. */
export const end = (gap = 0): Along => ({ from: 'end', v: gap });
/** With its middle in line with a window, a door, a thing, or at that x or z of the plan. */
export const at = (it: number | { at: number }): Along => ({ from: 'at', v: typeof it === 'number' ? it : it.at });

export const mm = (v: number): number => Math.round(v * 1000) / 1000;
export const boxOf = ([x0, z0, x1, z1]: Corners): Box => ({ x0, z0, x1, z1 });
export const rectOf = ({ x0, z0, x1, z1 }: Box): Rect => ({ x: mm(x0), z: mm(z0), w: mm(x1 - x0), d: mm(z1 - z0) });
export const inBox = (b: Box, x: number, z: number, slack = 0): boolean => x > b.x0 - slack && x < b.x1 + slack && z > b.z0 - slack && z < b.z1 + slack;
export const meet = (a: Box, b: Box, slack = 0): boolean => a.x0 < b.x1 - slack && a.x1 > b.x0 + slack && a.z0 < b.z1 - slack && a.z1 > b.z0 + slack;
export const areaOf = (b: Box): number => (b.x1 - b.x0) * (b.z1 - b.z0);

/** The middle of something `w` wide on the wall between `a` and `b`. */
export function along(where: Where, [a, b]: readonly [number, number], w: number): number {
  if (typeof where === 'number') return mm(a + where + w / 2);
  return mm(where.from === 'end' ? b - where.v - w / 2 : where.from === 'mid' ? (a + b) / 2 + where.v : where.v);
}

/** Whether a wall on that side runs from west to east. */
export const lengthwise = (side: Side): boolean => side === 'N' || side === 'S';
export const OPPOSITE: Readonly<Record<Side, Side>> = { N: 'S', S: 'N', E: 'W', W: 'E' };
/** The turn of a thing that looks toward a side. */
export const TOWARD: Readonly<Record<Side, number>> = { S: 0, E: 90, N: 180, W: 270 };
/** One step toward a side. */
export const STEP: Readonly<Record<Side, P>> = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] };
/** The line of a rectangle on that side. */
export const lineOf = (b: Box, side: Side): number => ({ N: b.z0, S: b.z1, W: b.x0, E: b.x1 })[side];
/** From where to where a side of it runs. */
export const spanOf = (b: Box, side: Side): readonly [number, number] => (lengthwise(side) ? [b.x0, b.x1] : [b.z0, b.z1]);
/** A strip along the inside of a side, `deep` metres wide, between two points of it. */
export function strip(b: Box, side: Side, from: number, to: number, deep: number, off = 0): Box {
  const line = lineOf(b, side), way = side === 'N' || side === 'W' ? 1 : -1, p = line + way * off, q = line + way * (off + deep), [lo, hi] = p < q ? [p, q] : [q, p];
  return lengthwise(side) ? { x0: from, x1: to, z0: lo, z1: hi } : { x0: lo, x1: hi, z0: from, z1: to };
}

/** The point `out` metres in front of something at `p` that is turned by `rot`, and `side` metres to its own left. */
export function ahead([x, z]: P, rot: number, out: number, side = 0): P {
  const a = rot * Math.PI / 180, s = Math.sin(a), c = Math.cos(a);
  return [mm(x + s * out + c * side), mm(z + c * out - s * side)];
}
/** The four corners of a thing `w` wide and `d` deep. */
export const outline = (p: P, rot: number, w: number, d: number): P[] => ([[1, 1], [1, -1], [-1, -1], [-1, 1]] as const).map(([u, v]) => ahead(p, rot, v * d / 2, u * w / 2));
export function around(points: readonly P[]): Box { const xs = points.map((p) => p[0]), zs = points.map((p) => p[1]); return { x0: Math.min(...xs), z0: Math.min(...zs), x1: Math.max(...xs), z1: Math.max(...zs) }; }

/** Whether two turned rectangles overlap by more than `slack`: there is no line between them along the sides of either. */
export function cross(a: readonly P[], b: readonly P[], slack = 0.02): boolean {
  for (const shape of [a, b]) for (const k of [0, 1] as const) {
    const [p, q] = [shape[k]!, shape[k + 1]!], len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, n: P = [(q[1] - p[1]) / len, (p[0] - q[0]) / len];
    const reach = (s: readonly P[]): readonly [number, number] => { const v = s.map((c) => c[0] * n[0] + c[1] * n[1]); return [Math.min(...v), Math.max(...v)]; }, [a0, a1] = reach(a), [b0, b1] = reach(b);
    if (a1 - slack <= b0 || b1 - slack <= a0) return false;
  }
  return true;
}
export const corners = (b: Box): P[] => [[b.x1, b.z1], [b.x1, b.z0], [b.x0, b.z0], [b.x0, b.z1]];

/** What is left of a stretch when others are taken out of it, longest first. */
export function without([a, b]: readonly [number, number], taken: readonly (readonly [number, number])[]): (readonly [number, number])[] {
  let left: (readonly [number, number])[] = [[a, b]];
  for (const [p, q] of taken) left = left.flatMap(([u, v]) => (q <= u || p >= v ? [[u, v] as const] : [[u, p] as const, [q, v] as const].filter(([c, d]) => d - c > 0.05)));
  return left.sort((p, q) => q[1] - q[0] - (p[1] - p[0]));
}
