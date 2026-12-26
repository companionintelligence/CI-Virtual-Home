import type { Vec2 } from '../../geometry/MeshBuilder';
import type { House, HouseLevel } from '../context';
import { PARTITION, WALL_IN } from '../metric';
import type { Side } from '../types';
import { OUTWARD } from '../walls';

/** Metres to the face of a wall, and the wall itself where it is an outside one. */
export interface Backing { gap: number; wall: { side: Side; line: number } | null }
/** The nearest wall that something at a point has its back to, on that side of its room. */
export function wallBehind(house: House, level: HouseLevel, [x, z]: Vec2, side: Side, reach = 0.8): Backing | null {
  const o = OUTWARD[side], across = o[0] === 0, along = across ? x : z, depth = (line: number): number => (across ? (line - z) * o[2] : (line - x) * o[0]), found: Backing[] = [];
  for (const r of house.runs) if (r.level === level && r.side === side && along > r.from - 0.1 && along < r.to + 0.1) found.push({ gap: depth(r.line) - WALL_IN, wall: { side, line: r.line } });
  for (const { from, to } of level.spec.partitions ?? []) {
    if (Math.abs(from[across ? 1 : 0] - to[across ? 1 : 0]) > 1e-6) continue;
    const [a, c] = across ? [from[0], to[0]] : [from[1], to[1]];
    if (along > Math.min(a, c) - 0.1 && along < Math.max(a, c) + 0.1) found.push({ gap: depth(across ? from[1] : from[0]) - PARTITION, wall: null });
  }
  return found.filter((f) => f.gap > -0.25 && f.gap < reach).sort((p, q) => p.gap - q.gap)[0] ?? null;
}
/** Faces of the walls that cross a line at `at`, as positions along it: each is where a wall starts and ends. */
export function crossing(house: House, level: HouseLevel, axis: 'x' | 'z', at: number): Vec2[] {
  const i = axis === 'x' ? 0 : 1, found: Vec2[] = [];
  for (const r of house.runs) if (r.level === level && (r.side === 'E' || r.side === 'W') === (axis === 'x') && at > r.from - 0.05 && at < r.to + 0.05) found.push([r.line - WALL_IN, r.line + WALL_IN]);
  for (const { from, to } of level.spec.partitions ?? []) if (Math.abs(from[i] - to[i]) < 1e-6 && at > Math.min(from[1 - i]!, to[1 - i]!) - 0.05 && at < Math.max(from[1 - i]!, to[1 - i]!) + 0.05) found.push([from[i] - PARTITION, from[i] + PARTITION]);
  return found;
}
