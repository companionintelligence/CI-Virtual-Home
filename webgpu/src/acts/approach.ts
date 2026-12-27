import { headingOf } from '../navigation/pose';
import type { Site } from '../navigation/Site';
import { EYE } from '../navigation/visitor';
import type { Vec3 } from '../scene/geometry/MeshBuilder';
import { seenPoints } from '../player/surface';
import type { HomePlan, Staged } from '../scene/plan';

/** World metres, Y up. Walk the feet along path, turn to yaw (radians), look at target. */
export interface Approach { path: Vec3[]; yaw: number; target: Vec3; room: string }

/** A place on the visitor's navigation mesh to show a prop from. Never substitute a
 * nearby room, another storey or a camera position in the air for a walking goal. */
export function approach(site: Site, plan: HomePlan, item: Staged, from?: Vec3): Approach | null {
  const { space } = site, room = plan.rooms.find((r) => r.id === item.zone);
  if (!room) return null;
  if (!from) {
    const start = site.arrival(plan.viewpoint.eye);
    from = [start.x, start.y - EYE, start.z];
  }
  const { min, max } = item.box, tx = (min[0] + max[0]) / 2, tz = (min[2] + max[2]) / 2;
  const floor = room.box.min[1];
  // Face the writing on a sheet first. Search progressively wider rings for
  // clearance around the chair, desk or bed it belongs to.
  for (const radius of [1, 1.45, 1.95, 2.5]) {
    for (let i = 0; i < 24; i++) {
      const angle = item.turn * Math.PI / 180 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 12;
      const feet = space.grid.nearest([tx + radius * Math.sin(angle), floor, tz + radius * Math.cos(angle)], 0.42, from);
      if (!feet) continue;
      const [x, y, z] = feet, eye: Vec3 = [x, y + EYE, z];
      const dx = tx - x, dz = tz - z;
      if (Math.hypot(dx, dz) < 0.65 || !space.canStand(x, z, y) || site.roomAt(eye)?.id !== item.zone) continue;
      // Collision boxes include empty space above desks and behind chair backs.
      // Pick a visible point on the actual mesh, near the centre of the prop.
      const visible = seenPoints(plan, item.box, eye);
      if (!visible.length) continue;
      const offset = ([x, y, z]: Vec3): number => Math.hypot(x - tx, y - (min[1] + max[1]) / 2, z - tz);
      const target = visible.reduce((best, v) => offset(v) < offset(best) ? v : best);
      const path = space.path(from, feet), end = path?.at(-1);
      if (path && end && end.every((v, k) => v === feet[k])) return { room: room.id, path, target, yaw: headingOf(target[0] - x, target[2] - z) };
    }
  }
  return null;
}
