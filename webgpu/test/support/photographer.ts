import { Site } from '../../src/navigation/Site';
import { Photographer, type Solids } from '../../src/scene/framing';
import type { Vec3 } from '../../src/scene/geometry/MeshBuilder';
import type { HomePlan } from '../../src/scene/plan';
import { createGround } from '../../src/scene/terrain';
import { Solid } from './inspect';

const minus = (a: Float32Array, i: number, j: number): Vec3 => [a[i]! - a[j]!, a[i + 1]! - a[j + 1]!, a[i + 2]! - a[j + 2]!];

/** The surfaces of a plan, with the way each one faces. */
function solids(plan: HomePlan): Solids {
  const solid = new Solid(plan), { corners } = solid as unknown as { corners: Float32Array };
  return {
    zone: solid.zone, cast: (from, way, reach) => solid.cast(from, way, reach), kind: (t) => solid.kind(t), finish: (t) => solid.finish(t),
    normal: (t) => { const [ax, ay, az] = minus(corners, t * 9 + 3, t * 9), [bx, by, bz] = minus(corners, t * 9 + 6, t * 9), n: Vec3 = [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx], l = Math.hypot(...n) || 1; return [n[0] / l, n[1] / l, n[2] / l]; },
  };
}

/** Whoever chooses and checks the cameras of a place. */
export const photographerOf = (plan: HomePlan): Photographer => new Photographer(plan, new Site(plan, createGround(plan.ground)), solids(plan));
