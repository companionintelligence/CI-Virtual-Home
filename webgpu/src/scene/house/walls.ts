import type { MeshBuilder, Vec3, Zone } from '../geometry/MeshBuilder';
import type { Rect, Side } from '../schema/HomeSpec';
import type { HouseLevel, HouseRoom } from './context';
import { WALL_IN, WALL_OUT } from './metric';
import type { BayFeature, FootprintRect, Opening, Partition } from './types';

/** A straight stretch of a storey's outside wall. Positions along it are x on N and S walls, z on E and W ones. */
export interface WallRun { level: HouseLevel; side: Side; /** The footprint's edge: z of a N or S wall, x of an E or W one. */ line: number; from: number; to: number }
/** A hole in an outside wall, for a window, a door or a bay. Heights are world heights, `at` is its middle. */
export interface WallHole {
  kind: Opening['type'] | 'bay'; run: WallRun; at: number; w: number; sill: number; head: number; opening?: Opening; bay?: BayFeature;
  /** The room behind it and the garden in front of it. */
  room: HouseRoom | null; yard: Zone; /** The home's front door. */ entry: boolean;
  /** The room on its far side, where the storeys of a split level share a wall; `yard` is that room's zone then. */ beyond: HouseRoom | null;
}

export const OUTWARD: Record<Side, Vec3> = { N: [0, 0, -1], S: [0, 0, 1], E: [1, 0, 0], W: [-1, 0, 0] };
/** How far the wall around a hole reaches outside its line. */
export const reachOf = (hole: Pick<WallHole, 'beyond'>): number => (hole.beyond ? WALL_IN : WALL_OUT);
/** Turn that points local +Z out of a wall; local +X then runs to the right, seen from outside. */
export const FACING: Record<Side, number> = { S: 0, E: 90, N: 180, W: 270 };
export const lengthwise = (side: Side): 'x' | 'z' => (side === 'N' || side === 'S' ? 'x' : 'z');

const mm = (v: number): number => Math.round(v * 1000) / 1000;

/** The outline of a union of rectangles as straight edges, each on its outward side. */
export function perimeter(rects: readonly Rect[]): { side: Side; line: number; from: number; to: number }[] {
  const lines = (of: (r: Rect) => number[]): number[] => [...new Set(rects.flatMap(of).map(mm))].sort((a, b) => a - b), xs = lines((r) => [r.x, r.x + r.w]), zs = lines((r) => [r.z, r.z + r.d]);
  const inside = (i: number, k: number): boolean => {
    if (i < 0 || k < 0 || i >= xs.length - 1 || k >= zs.length - 1) return false;
    const x = (xs[i]! + xs[i + 1]!) / 2, z = (zs[k]! + zs[k + 1]!) / 2;
    return rects.some((r) => x > r.x && x < r.x + r.w && z > r.z && z < r.z + r.d);
  };
  const out: { side: Side; line: number; from: number; to: number }[] = [];
  const extend = (side: Side, line: number, from: number, to: number): void => { const last = out[out.length - 1]; if (last && last.side === side && last.line === line && Math.abs(last.to - from) < 1e-6) last.to = to; else out.push({ side, line, from, to }); };
  for (const [side, step] of [['N', -1], ['S', 1]] as const) for (let k = 0; k < zs.length - 1; k++) for (let i = 0; i < xs.length - 1; i++) if (inside(i, k) && !inside(i, k + step)) extend(side, zs[step < 0 ? k : k + 1]!, xs[i]!, xs[i + 1]!);
  for (const [side, step] of [['W', -1], ['E', 1]] as const) for (let i = 0; i < xs.length - 1; i++) for (let k = 0; k < zs.length - 1; k++) if (inside(i, k) && !inside(i + step, k)) extend(side, xs[step < 0 ? i : i + 1]!, zs[k]!, zs[k + 1]!);
  return out;
}

/** World position on a wall: `along` it, at height `y`, `out` metres outside the footprint's edge (negative: inside). */
export function wallPoint(run: Pick<WallRun, 'side' | 'line'>, along: number, y: number, out = 0): Vec3 {
  const o = OUTWARD[run.side];
  return lengthwise(run.side) === 'x' ? [along, y, run.line + o[2] * out] : [run.line + o[0] * out, y, along];
}
/** Builds in a wall's own frame: origin at `wallPoint`, +Z out of the house (or into it), +X to the right as seen from where +Z points. */
export function onWall(b: MeshBuilder, run: Pick<WallRun, 'side' | 'line'>, along: number, y: number, out: number, build: () => void, facing: 'out' | 'in' = 'out'): void {
  b.place(wallPoint(run, along, y, out), FACING[run.side] + (facing === 'in' ? 180 : 0), build);
}

/** The run a side's position lies on: the one nearest `edge` when given, else the northernmost or westernmost. */
export function runAt(runs: readonly WallRun[], level: HouseLevel, side: Side, at: number, edge?: number): WallRun | null {
  const found = runs.filter((r) => r.level === level && r.side === side && at >= r.from - 1e-3 && at <= r.to + 1e-3);
  return found.sort((p, q) => (edge === undefined ? p.line - q.line : Math.abs(p.line - edge) - Math.abs(q.line - edge)))[0] ?? null;
}

/** Where a post drawn into the thickness of a storey's outside walls stands in front of them. */
export function beforeWalls(runs: readonly WallRun[], level: HouseLevel, at: readonly [number, number], size: number): [number, number] {
  const out: [number, number] = [at[0], at[1]], far = WALL_OUT + size / 2;
  for (const { level: own, side, line, from, to } of runs) {
    const k = lengthwise(side) === 'x' ? 0 : 1, sign = side === 'S' || side === 'E' ? 1 : -1, before = (at[1 - k]! - line) * sign;
    if (own === level && at[k]! > from - size && at[k]! < to + size && before > 0 && before < far) out[1 - k] = line + sign * far;
  }
  return out;
}

/** The doorways of a partition: distances of their middles from `from`, widths and heights. */
export function doorsOf(p: Partition): { at: number; w: number; h: number }[] {
  const own = p.door === undefined || p.door === null ? [] : [{ at: p.door, w: p.doorW ?? 0.9, h: 2.4 }];
  return [...own, ...(p.doors ?? []).filter((d) => !own.some((o) => Math.abs(o.at - d.at) < 0.05)).map((d) => ({ at: d.at, w: d.w ?? p.doorW ?? 0.9, h: d.h ?? 2.4 }))];
}

/** The volume of a storey a point stands in: the last one listed, which lies over the earlier ones. */
export const volumeAt = (level: HouseLevel, x: number, z: number): FootprintRect | null => level.spec.footprint.findLast((r) => x >= r.x - 1e-6 && x <= r.x + r.w + 1e-6 && z >= r.z - 1e-6 && z <= r.z + r.d + 1e-6) ?? null;
/** Where a volume's outside walls end: its own height, the storey's knee wall, or the storey's top. */
export const wallTop = (level: HouseLevel, volume: FootprintRect | null): number => level.floor + (volume?.h ?? level.spec.knee ?? level.spec.height);
