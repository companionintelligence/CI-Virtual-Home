import type { Vec2 } from '../geometry/MeshBuilder';
import type { House } from './context';
import { WALL_OUT } from './metric';
import type { Row } from './parts';
import type { Rect, Side } from './types';
import { OUTWARD } from './walls';

export const rowOf = (house: House): Row | undefined => house.spec.features?.find((f): f is Row => f.type === 'row');
/** To the right as one looks at the home from its street. */
export const rightOf = (house: House): Vec2 => { const n = OUTWARD[house.spec.entry.side as Side]; return [n[2] + 0, 0 - n[0]]; };
/** The part of the home that its row repeats: the largest volume of the storey one enters. */
export const bodyOf = (house: House): Rect => [...house.level(house.spec.entry.level).spec.footprint].sort((p, q) => q.w * q.d - p.w * p.d)[0]!;
/** Whether the home's wall on a side, along a line, is shared with the next house of its row. */
export function joins(house: House, side: Side, line: number): boolean {
  const row = rowOf(house);
  if (!row) return false;
  const [rx, rz] = rightOf(house), o = OUTWARD[side], way = o[0] * rx + o[2] * rz, { x, z, w, d } = bodyOf(house);
  return ((way > 0.9 && (row.right ?? 0) > 0) || (way < -0.9 && (row.left ?? 0) > 0)) && Math.abs(line - (side === 'E' ? x + w : side === 'W' ? x : side === 'S' ? z + d : z)) < WALL_OUT + 0.1;
}
