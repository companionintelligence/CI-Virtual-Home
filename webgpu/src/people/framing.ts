import { EYE } from '../navigation/visitor';
import type { WalkSpace } from '../navigation/WalkSpace';
import type { Vec3 } from '../scene/geometry/MeshBuilder';
import { hover, type Place } from './Spots';

/** How a companion is seen that tells something at a place: where the visitor stands for it. The better, the higher `worth`: from 0 up. */
export interface Framed { place: Place; feet: Vec3; worth: number }
/** What the picture has room for. `x`, `y`: the middle of the part that nothing lies over, from -1 to 1 to the right and up. `tan`: half the height of the picture at a metre. */
export interface Room { x: number; y: number; tan: number; aspect: number }

/** Metres from which somebody is looked at who tells something, the likeliest first, and that nothing stands before the visitor's eyes within. */
const FROM = [2.2, 2.6, 1.9, 3, 1.65] as const, NEAR = 1.15;
/** How high a guide is looked at, over its floor: between chest and face. */
export const LOOKED_AT = 1.28;
const rad = Math.PI / 180;

/**
 * Finds from where somebody at a place is seen well: whole down to the hips, with what they stand at beside them and not behind, nothing right before the eyes, and in the same room. `same` says whether
 * a point is in the room of the place. Null when there is no such view.
 */
export function framed(place: Place, space: WalkSpace, same: (at: Vec3) => boolean): Framed | null {
  const { at: g, turn } = place, floor = place.approach[1], thing = place.hands ? hover(place) : null, faces = turn * rad;
  let best: Framed | null = null;
  const sees = (eye: Vec3, to: Vec3, slack: number): boolean => { const d = [to[0] - eye[0], to[1] - eye[1], to[2] - eye[2]] as const, l = Math.hypot(...d); return (space.raycast(eye, [d[0] / l, d[1] / l, d[2] / l], l)?.distance ?? Infinity) > l - slack; };
  FROM.forEach((far, i) => {
    for (let k = 0; k < 24; k++) {
      const a = k * Math.PI / 12, x = g[0] + Math.sin(a) * far, z = g[2] + Math.cos(a) * far, y = space.floorAt(x, z, floor, 0.3);
      if (y === null || !space.canStand(x, z, y) || !same([x, y + 1.2, z])) continue;
      const eye: Vec3 = [x, y + EYE, z];
      if (![1.6, 1.25, 0.95].every((up) => sees(eye, [g[0], floor + up, g[2]], 0.3))) continue;
      const off = Math.abs(((a - faces) / rad % 360 + 540) % 360 - 180);
      // Beside whoever works at a thing one sees both. From behind they hide it, and before it there seldom is a floor.
      let worth = 1 - i * 0.05 - Math.abs(off - 95) / 180 * 0.55;
      if (thing && !sees(eye, thing, 0.35)) worth -= 0.25;
      for (const side of [-24, -12, 12, 24]) for (const up of [EYE - 0.1, 1.05]) { const b = a + Math.PI + side * rad, open = space.raycast([x, y + up, z], [Math.sin(b), 0, Math.cos(b)], NEAR + 0.4)?.distance ?? Infinity; if (open < NEAR) worth -= 0.09; }
      if (worth > 0 && (!best || worth > best.worth)) best = { place, feet: [x, y, z], worth };
    }
  });
  return best;
}

/** Where to look so that a point stands in the free part of the picture and not under a card: a point some metres before the eyes. */
export function aimed(eye: Readonly<Vec3>, at: Readonly<Vec3>, { x, y, tan, aspect }: Room): Vec3 {
  const dx = at[0] - eye[0], dz = at[2] - eye[2], far = Math.max(0.3, Math.hypot(dx, dz)), aside = Math.atan(x * aspect * tan), to = Math.atan2(dx, dz) + aside, down = Math.atan2(at[1] - eye[1], far) - Math.atan(y * tan);
  return [eye[0] + Math.sin(to) * 3, eye[1] + Math.tan(Math.max(-0.6, Math.min(0.4, down))) * 3, eye[2] + Math.cos(to) * 3];
}
