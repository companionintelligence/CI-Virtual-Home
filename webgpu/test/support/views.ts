import { PerspectiveCamera, WebGPUCoordinateSystem } from 'three/webgpu';
import { aimMirror } from '../../src/rendering/tsl/planarReflection';
import { keyOf, Sight } from '../../src/rendering/ZonedMesh';
import type { HomePlan, PlanRoom } from '../../src/scene/plan';
import { findPortals, SETUP } from '../../src/scene/portals';
import { Solid } from './inspect';

type Vec3 = [number, number, number];
export interface View { from: PlanRoom | null; eye: Vec3; yaw: number; pitch: number }
/** Something in a picture, or in its image in the floor, that was not drawn. */
export interface Miss { view: View; mirrored: boolean; /** What it belongs to. */ zone: number; at: Vec3 }

/** The home's own list of what can be seen from where. */
export const sightOf = (plan: HomePlan): Sight => new Sight(plan.batches.flatMap((b) => b.ranges), { rooms: plan.rooms, gaps: findPortals(plan.rooms, [...plan.occluders, ...plan.screens ?? []]) });

export function cameraAt({ eye, yaw, pitch }: View, aspect: number, fov = 60): PerspectiveCamera {
  const camera = new PerspectiveCamera(fov, aspect, 0.05, 900);
  camera.position.set(...eye);
  camera.rotation.set(pitch, yaw, 0, 'YXZ');
  camera.updateMatrixWorld();
  return camera;
}

/** Views at random: `inside` from each room, by someone between crouching and standing on a chair, and `around` the home. */
export function viewsOf(plan: HomePlan, inside: number, around: number, random: () => number): View[] {
  const { rooms, bounds: { min, max } } = plan, turn = (): number => random() * 2 * Math.PI, within = (a: number, b: number): number => (b - a < 0.6 ? (a + b) / 2 : a + 0.25 + random() * (b - a - 0.5));
  return [
    ...rooms.filter((r) => r.indoor).flatMap((from) => Array.from({ length: inside }, (): View => ({ from, eye: [within(from.box.min[0], from.box.max[0]), from.box.min[1] + 0.5 + random() * 1.6, within(from.box.min[2], from.box.max[2])], yaw: turn(), pitch: (random() - 0.5) * 1.2 }))),
    ...Array.from({ length: around }, (): View => { const yaw = turn(), away = 12 + random() * 14, up = random() * 9; return { from: null, eye: [(min[0] + max[0]) / 2 + Math.sin(yaw) * away, min[1] + 1.6 + up, (min[2] + max[2]) / 2 + Math.cos(yaw) * away], yaw: yaw + (random() - 0.5) * 0.6, pitch: -up / away + (random() - 0.5) * 0.3 }; }),
  ];
}

/** A home as it stands once the Core is set up, without the parcel, the box and what came in it. */
function settled(plan: HomePlan): HomePlan {
  return { ...plan, batches: plan.batches.map((batch) => {
    const kept = batch.ranges.filter(({ part }) => part !== SETUP), indices = new Uint32Array(kept.reduce((sum, { count }) => sum + count, 0));
    if (indices.length === batch.indices.length) return batch;
    let at = 0;
    const ranges = kept.map((range) => { indices.set(batch.indices.subarray(range.start, range.start + range.count), at); at += range.count; return { ...range, start: at - range.count }; });
    return { ...batch, indices, ranges };
  }) };
}

/** Whether something that hides what is behind it, such as a blind let down, stands in the way. */
const veiled = ({ screens = [] }: HomePlan, eye: Vec3, way: Vec3, far: number): boolean => screens.some(({ min, max }) => {
  let from = 0, to = far;
  for (const k of [0, 1, 2]) { const a = (min[k]! - eye[k]!) / way[k]!, b = (max[k]! - eye[k]!) / way[k]!; from = Math.max(from, Math.min(a, b)); to = Math.min(to, Math.max(a, b)); }
  return from < to;
});

/** Casts rays into pictures of a closed home and off the floors in them, and lists those that end on something that was left out. */
export function missing(home: HomePlan, views: readonly View[], rays: number, random: () => number, aspect = 0.46): { misses: Miss[]; drawn: number[]; all: number[] } {
  const plan = settled(home), solid = new Solid(plan), sight = sightOf(plan), bare = new Sight(plan.batches.flatMap((b) => b.ranges)), sizes = new Map<number, number>(), keys = new Int32Array(solid.zone.length), misses: Miss[] = [], drawn: number[] = [], all: number[] = [];
  let at = 0;
  for (const { ranges } of plan.batches) for (const range of ranges) { const key = keyOf(range); sizes.set(key, (sizes.get(key) ?? 0) + range.count / 3); for (let i = 0; i < range.count; i += 3) keys[at++] = key; }
  const size = (list: readonly number[]): number => list.reduce((sum, key) => sum + sizes.get(key)!, 0), mirror = new PerspectiveCamera();
  for (const view of views) {
    const camera = cameraAt(view, aspect), { elements: m } = camera.matrixWorld, up = Math.tan(camera.fov * Math.PI / 360), side = up * aspect, seen = new Set(sight.look(camera, false)), height = view.from?.box.min[1] ?? null;
    let below: Set<number> | null = null;
    if (height !== null && view.eye[1] > height) { aimMirror(mirror, camera, { normal: [0, 1, 0], at: height }, WebGPUCoordinateSystem, true); below = new Set(sight.look(mirror, false)); }
    drawn.push(size([...seen])); all.push(size(bare.look(camera, false)));
    for (let i = 0; i < rays; i++) {
      const a = (random() * 2 - 1) * side, b = (random() * 2 - 1) * up, way: Vec3 = [0, 1, 2].map((k) => m[k]! * a + m[4 + k]! * b - m[8 + k]!) as Vec3, hit = solid.first(view.eye, way, 0.05);
      if (!hit || veiled(plan, view.eye, way, hit.t)) continue;
      if (!seen.has(keys[hit.triangle]!)) misses.push({ view, mirrored: false, zone: solid.zone[hit.triangle]!, at: solid.point(hit.triangle) });
      const on = view.eye.map((v, k) => v + way[k]! * hit.t) as Vec3;
      if (!below || solid.kind(hit.triangle) !== 'floor' || Math.abs(on[1] - height!) > 0.01) continue;
      const back: Vec3 = [way[0], -way[1], way[2]], then = solid.first(on, back, 5e-4);
      if (then && !veiled(plan, on, back, then.t) && !below.has(keys[then.triangle]!)) misses.push({ view, mirrored: true, zone: solid.zone[then.triangle]!, at: solid.point(then.triangle) });
    }
  }
  return { misses, drawn, all };
}
