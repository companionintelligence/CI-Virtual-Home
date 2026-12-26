import type { Vec3 } from './geometry/MeshBuilder';
import { distanceToOutline } from './landscape/outline';
import type { GroundPlan } from './plan';

/** By how much the ground may rise differently before and behind a place, per metre, before it counts as broken off there: at the edge of a wall or a hole. */
const BREAKS = 0.8;

/** The rise per metre at a place from that before and behind it: their mean, or where the ground breaks off on one side, what it does on the other. */
const lean = (before: number, behind: number): number => (Math.abs(before - behind) < BREAKS ? (before + behind) / 2 : Math.abs(before) < Math.abs(behind) ? before : behind);

/** Which way is up from sloping ground, measured `reach` metres around a place. Beside the edge of a wall or a hole that is the ground on this side of it. */
export function groundNormal(height: (x: number, z: number) => number, x: number, z: number, reach: number): Vec3 {
  const here = height(x, z), dx = -lean((here - height(x - reach, z)) / reach, (height(x + reach, z) - here) / reach), dz = -lean((here - height(x, z - reach)) / reach, (height(x, z + reach) - here) / reach), long = Math.hypot(dx, 1, dz);
  return [dx / long, 1 / long, dz / long];
}

/** Metres that a wall stands out over the edge of the hole that was dug for it. */
const WALLED = 0.12;

/**
 * For land that is not level: whether a place lies in a hole that is filled by what was dug for it, such as a storey in the hill, the shell of a pool or steps. Nobody sees ground there, and
 * neither its height nor its darkness may reach the ground beside it. Null for a level lot, where such a hole is shallow.
 */
export function builtInto(ground: GroundPlan): ((x: number, z: number) => boolean) | null {
  if (ground.kind !== 'lot' || !ground.land) return null;
  const holes = ground.cuts.filter((c) => c.bank === 0).map(({ outline }) => ({ outline, x0: Math.min(...outline.map(([x]) => x)), x1: Math.max(...outline.map(([x]) => x)), z0: Math.min(...outline.map(([, z]) => z)), z1: Math.max(...outline.map(([, z]) => z)) }));
  return (x, z) => holes.some(({ outline, x0, x1, z0, z1 }) => x > x0 - WALLED && x < x1 + WALLED && z > z0 - WALLED && z < z1 + WALLED && distanceToOutline(outline, x, z) < WALLED);
}

/** Gives every place of a grid that is not `known` what the nearest known one has. `take` is told both. */
export function fillIn(columns: number, rows: number, known: (place: number) => boolean, take: (place: number, from: number) => void): void {
  const count = columns * rows, taken = new Uint8Array(count);
  let edge: number[] = [];
  for (let i = 0; i < count; i++) if (known(i)) { taken[i] = 1; edge.push(i); }
  while (edge.length > 0) {
    const next: number[] = [];
    for (const i of edge) for (const j of [i % columns > 0 ? i - 1 : -1, i % columns < columns - 1 ? i + 1 : -1, i - columns, i + columns]) if (j >= 0 && j < count && !taken[j]) { taken[j] = 1; take(j, i); next.push(j); }
    edge = next;
  }
}
