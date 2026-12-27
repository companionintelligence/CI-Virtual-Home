import type { Vec3 } from '../scene/geometry/MeshBuilder';
import { ARMS, clamp, cross, dot, LEGS, minus, plus, toward, turned, unit, type Limb, type Quat, type Rig } from './rig';

/** A limb is never quite straight: at its full length a knee would snap. */
const STRAIGHT = 0.995;

/**
 * Bends a leg or an arm so that its end comes to `target`, with the knee or elbow kept to the side it is on, or toward `pole`, a direction. `end`: the turn that the foot or hand has then; without it
 * the one it had. Returns how many metres are missing.
 */
export function reach(rig: Rig, { root, middle, end }: Limb, target: Readonly<Vec3>, turn: Readonly<Quat> = rig.turn(end), pole: Readonly<Vec3> | null = null): number {
  const a = rig.place(root), b = rig.place(middle), c = rig.place(end), upper = Math.hypot(...minus(b, a)), lower = Math.hypot(...minus(c, b)), way = minus(target, a), far = Math.hypot(...way), d = clamp(far, Math.abs(upper - lower) + 0.01, (upper + lower) * STRAIGHT), ahead = unit(way);
  let side: Vec3 = pole ? [...pole] : minus(b, plus(a, unit(minus(c, a)), dot(minus(b, a), unit(minus(c, a)))));
  side = minus(side, plus([0, 0, 0], ahead, dot(side, ahead)));
  if (Math.hypot(...side) < 1e-4) side = cross(ahead, Math.abs(ahead[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]);
  side = unit(side);
  const along = (upper * upper + d * d - lower * lower) / (2 * d), out = Math.sqrt(Math.max(0, upper * upper - along * along)), knee = plus(plus(a, ahead, along), side, out);
  rig.add(root, toward(unit(minus(b, a)), unit(minus(knee, a))));
  const now = rig.place(middle);
  rig.add(middle, toward(unit(minus(rig.place(end), now)), unit(minus(plus(a, ahead, d), now))));
  rig.set(end, turn);
  return Math.max(0, far - d);
}
export const reachLeg = (rig: Rig, side: 0 | 1, target: Readonly<Vec3>, turn?: Readonly<Quat>, pole?: Readonly<Vec3>): number => reach(rig, LEGS[side], target, turn, pole ?? null);
export const reachArm = (rig: Rig, side: 0 | 1, target: Readonly<Vec3>, turn?: Readonly<Quat>, pole?: Readonly<Vec3>): number => reach(rig, ARMS[side], target, turn, pole ?? null);
/** A direction in the frame of a joint, in that of the home. */
export const facing = (rig: Rig, j: number, own: Readonly<Vec3>): Vec3 => turned(rig.turn(j), own);
