import type { Aabb, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { HouseRoom } from '../../../house/context';
import { PIECES, hashOf } from '../../registry';
import { Spot, trial, type Job, type Listed, type Settler } from './settle';

/** Where visitors stand to look round a room: this far in from its corners, as shares of its length and width, with their eyes at this height. */
const CORNERS = [0.1, 0.2] as const, EYES = 1.55;
/** Height of a plant that stays below the view of someone right beside it. */
const LOW = 0.95;

/** Whether leaves hang close before the face of someone who looks round the room from a corner that nothing else fills. */
function hides(s: Settler, room: HouseRoom, at: Spot, base: number, leaves: readonly Vec3[]): boolean {
  const { x, z, w, d } = room.bounds;
  return CORNERS.some((f) => ([[f, f], [1 - f, f], [f, 1 - f], [1 - f, 1 - f]] as const).some(([u, v]) => {
    const eye: Vec2 = [x + w * u, z + d * v], view = new Spot(eye, Math.atan2(x + w / 2 - eye[0], z + d / 2 - eye[1]) * 180 / Math.PI), seen = new Set<string>();
    for (const [lx, ly, lz] of leaves) {
      const [side, ahead] = view.from(at.to(lx, lz)), up = base + ly - room.floor - EYES;
      if (ahead > 0.02 && ahead < 0.75 && Math.abs(side) < ahead * 1.2 && Math.abs(up) < ahead * 0.8) seen.add(`${Math.round(side / ahead * 6)},${Math.round(up / ahead * 6)}`);
    }
    return seen.size > 4 && !s.standing.some((o) => PIECES[o.type]?.mount !== 'rug' && o.box.max[1] > room.floor + 0.15 && o.box.min[1] < room.floor + 1.7 && [0, 1].every((k) => o.box.min[k * 2]! < eye[k]! + 0.2 && o.box.max[k * 2]! > eye[k]! - 0.2));
  }));
}

/** Keeps a tall plant's leaves out of the view from the room's corners: it moves right into its own corner, behind whoever stands there, or else is a young one. */
export function outOfView(s: Settler, { room, item, size: [w, h, d], seed }: Job, spot: Spot, base: number, taken: (box: Aabb) => boolean): { spot: Spot; item: Listed } {
  const leaves: Vec3[] = [];
  for (const { positions: q, vertices } of trial(room, item, hashOf(seed), 1).batches.values()) for (let i = 0; i < vertices; i++) if (q[i * 3 + 1]! > 0.9) leaves.push([q[i * 3]!, q[i * 3 + 1]!, q[i * 3 + 2]!]);
  if (!hides(s, room, spot, base, leaves)) return { spot, item };
  const { x, z, w: long, d: deep } = room.bounds, east = spot.at[0] > x + long / 2, south = spot.at[1] > z + deep / 2;
  for (let gap = 0.1; gap < 0.45; gap += 0.05) {
    const at = new Spot([east ? x + long - w / 2 - gap : x + w / 2 + gap, south ? z + deep - d / 2 - gap : z + d / 2 + gap], spot.turn), [right, left, front, back] = s.pressed(room, new Spot(at.at, 0), w, d, base + 0.3, base + 1.2, 0.35);
    if (Math.min(Math.max(right, left), Math.max(front, back)) > -0.35 && Math.hypot(...spot.from(at.at)) < 1.2 && s.clear(room, at, [w, h, d], base, taken, { reach: 0 }) && !hides(s, room, at, base, leaves)) return { spot: at, item };
  }
  return { spot, item: { ...item, h: LOW } };
}
