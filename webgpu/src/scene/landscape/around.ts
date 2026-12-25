import type { Vec2, Vec3 } from '../geometry/MeshBuilder';
import type { GroundPlan } from '../plan';
import { distanceToOutline, insideOutline } from './outline';

/** Metres from the near bank, and over the water, to where the surroundings of open water are caught for it to mirror; and how far away anything is taken to stand at most. */
const OUT = 16, OVER = 1.5, REACH = 620;

/** The banks around the open water of a lot as a box, and a point over the water near the home from which all of them are in sight; null without any. */
export function openWaterView(ground: GroundPlan): { min: Vec3; max: Vec3; capture: Vec3 } | null {
  const cut = ground.kind === 'lot' ? ground.cuts.find((c) => c.water) : undefined;
  if (!cut) return null;
  const { outline, water } = cut, level = water!.level, n = outline.length;
  let near: Vec2 = [0, 0], best = Infinity;
  outline.forEach(([ax, az], i) => {
    const [bx, bz] = outline[(i + 1) % n]!, dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, -(ax * dx + az * dz) / (dx * dx + dz * dz || 1))), p: Vec2 = [ax + dx * t, az + dz * t], d = Math.hypot(...p);
    if (d < best) { best = d; near = p; }
  });
  // Straight out over the water from the point of the bank that is nearest to the home, half way over a narrow one at most.
  const l = Math.hypot(...near) || 1, out: Vec2 = [near[0] / l, near[1] / l], at = (d: number): Vec2 => [near[0] + out[0] * d, near[1] + out[1] * d], across = (from: Vec2, x: number, z: number): number => { let d = 0.5; while (d < REACH && insideOutline(outline, from[0] + x * d, from[1] + z * d)) d += Math.max(0.5, Math.abs(distanceToOutline(outline, from[0] + x * d, from[1] + z * d)) * 0.7); return Math.min(REACH, d); };
  const [x, z] = at(Math.min(OUT, across(at(0.6), ...out) * 0.42)), side = (axis: 0 | 1, pick: (...values: number[]) => number): number => pick(...outline.map((p) => p[axis])), here: Vec2 = [x, z];
  // The box holds all of the water, or whoever looks at what lies outside it would see its mirror image drawn out along a wall.
  const wall = (axis: 0 | 1, way: -1 | 1): number => here[axis] + way * Math.min(REACH, Math.max(1, way * (side(axis, way < 0 ? Math.min : Math.max) - here[axis])));
  return { min: [wall(0, -1), level - 1, wall(1, -1)], max: [wall(0, 1), level + REACH, wall(1, 1)], capture: [x, level + OVER, z] };
}
