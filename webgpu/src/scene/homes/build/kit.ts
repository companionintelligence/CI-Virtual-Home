import type { Brush, MeshBuilder, Surface, Turn, Vec2, Vec3, Zone } from '../../geometry/MeshBuilder';
import type { Glazing, GrassPatch, Luminaire, Plant, PlanItem, PlanOpening, Walkable } from '../../plan';
import { bottom, right, type HomeSpec, type Rect, type Side } from '../../schema/HomeSpec';

/** The shared outdoor zones: `COURT` sees the terrace, `OUTSIDE` only the sky. */
export const COURT = 'exterior', OUTSIDE = 'outside';
export const NEAR = 1e-3;

/** What the builders of a home share. */
export interface Build {
  spec: HomeSpec; b: MeshBuilder;
  luminaires: Luminaire[]; glazing: Glazing[]; openings: PlanOpening[]; items: PlanItem[]; walkable: Walkable[]; plants: Plant[]; grass: GrassPatch[];
  /** The room a place lies in, or its outdoor zone. */ zoneAt(x: number, z: number): Zone; outdoorZone(x: number, z: number): Zone;
  /** 0-1, the same sequence for the same name every time. */ random(name: string): () => number;
  /** Height of the land. */ ground(x: number, z: number): number;
}

export const SIDES = ['N', 'E', 'S', 'W'] as const satisfies readonly Side[];
/** For each side of a rectangle: the turn that points local +Z out of it, and that direction. Local +X then runs along the side. */
export const OUTWARD: Record<Side, { turn: Turn; normal: Vec3 }> = { S: { turn: 0, normal: [0, 0, 1] }, E: { turn: 90, normal: [1, 0, 0] }, N: { turn: 180, normal: [0, 0, -1] }, W: { turn: 270, normal: [-1, 0, 0] } };
export const OPPOSITE: Record<Side, Side> = { N: 'S', S: 'N', E: 'W', W: 'E' };

export const plaster: Surface = { finish: 'plaster', tint: '#ffffff' };
/** The shadow in a joint. */
export const SHADOW: Surface = { finish: 'rubber', color: '#1a1a19' };

export const inside = (r: Rect, x: number, z: number, slack = 0): boolean => x >= r.x - slack && x <= right(r) + slack && z >= r.z - slack && z <= bottom(r) + slack;
export const middle = (r: Rect): Vec2 => [r.x + r.w / 2, r.z + r.d / 2];

/** The middle of a rectangle's side, how long it is, and how deep the rectangle is behind it. */
export function sideOf(r: Rect, side: Side): { at: Vec2; run: number; deep: number } {
  const [x, z] = middle(r), across = side === 'N' || side === 'S';
  return { at: side === 'N' ? [x, r.z] : side === 'S' ? [x, bottom(r)] : side === 'W' ? [r.x, z] : [right(r), z], run: across ? r.w : r.d, deep: across ? r.d : r.w };
}
/** Runs `build` with +X along a side of a rectangle, +Z out of it and the side's middle at the origin. */
export function facing({ b }: Pick<Build, 'b'>, r: Rect, side: Side, y: number, build: (run: number, deep: number) => void): void {
  const { at, run, deep } = sideOf(r, side);
  b.place([at[0], y, at[1]], OUTWARD[side].turn, () => build(run, deep));
}

/** Splits a length into equal parts of about `wanted` metres and visits their ends. */
export function split(length: number, wanted: number, visit: (from: number, to: number, index: number, count: number) => void): void {
  const n = Math.max(1, Math.round(length / wanted));
  for (let i = 0; i < n; i++) visit(length * i / n, length * (i + 1) / n, i, n);
}

/** Runs `build` for parts that are not worth drawing from afar. */
export function fine(b: MeshBuilder, build: () => void): void {
  const was = b.small;
  b.small = true;
  try { build(); } finally { b.small = was; }
}

/** A flat disc on a face at `z`, seen from +Z. */
export function disc(b: MeshBuilder, brush: Brush, x: number, y: number, z: number, radius: number, segments = 8): void {
  b.polygon(brush, Array.from({ length: segments }, (_, i): Vec3 => { const a = i / segments * 2 * Math.PI; return [x + Math.cos(a) * radius, y + Math.sin(a) * radius, z]; }), { bake: false });
}

/** The plugged holes that a wall's form ties leave: two to a sheet of formwork, in line from lift to lift. The face lies at `z` and runs from (x0, y0) to (x1, y1) about the given middle. */
export function tieHoles(b: MeshBuilder, zone: Zone, [x0, y0, x1, y1]: readonly [number, number, number, number], z: number, across = 1.2, up = 0.75): void {
  const rim = b.batch(zone, { finish: 'concrete', color: '#7d7c78' }, 'surface', false), plug = b.batch(zone, SHADOW, 'surface', false), w = x1 - x0, h = y1 - y0;
  if (w < 0.5 || h < 0.34) return;
  const nx = Math.max(1, Math.round(w / across)), ny = Math.max(1, Math.round(h / up));
  fine(b, () => {
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const x = x0 + w * (i + 0.5) / nx, y = y0 + h * (j + 0.5) / ny;
      disc(b, rim, x, y, z + 0.0008, 0.021); disc(b, plug, x, y - 0.001, z + 0.0016, 0.0145);
    }
  });
}

/** How far below `y` a wall along a rectangle's side has to go to stand in the ground all along. */
export function footing(h: Build, rect: Rect, side: Side, y: number): number {
  const { at: [x, z], run } = sideOf(rect, side), [nx, , nz] = OUTWARD[side].normal, along = side === 'N' || side === 'S', n = Math.ceil(run / 0.6);
  let low = Infinity;
  for (let i = 0; i <= n; i++) { const u = run * (i / n - 0.5); for (const out of [0.05, 0.7]) low = Math.min(low, h.ground(x + nx * out + (along ? u : 0), z + nz * out + (along ? 0 : u))); }
  return y - low + 0.25;
}
