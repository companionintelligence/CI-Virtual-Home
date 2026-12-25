import type { Aabb, Vec3 } from '../scene/geometry/MeshBuilder';

/** Where a camera is and which way it looks, in radians: yaw 0 faces north (-Z) and grows to the left; pitch is measured from the horizon. */
export interface Pose { x: number; y: number; z: number; yaw: number; pitch: number }

export const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));
export const smoothstep = (a: number, b: number, x: number): number => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** Moves a value toward its goal, covering the same share each second at any frame rate. */
export const approach = (value: number, goal: number, rate: number, delta: number): number => goal + (value - goal) * Math.exp(-rate * delta);
/** The signed turn from one heading to another, the short way round. */
export const turnTo = (from: number, to: number): number => { const d = (to - from) % (2 * Math.PI); return d > Math.PI ? d - 2 * Math.PI : d < -Math.PI ? d + 2 * Math.PI : d; };
export const facing = (yaw: number, pitch = 0): Vec3 => [-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)];
export const headingOf = (dx: number, dz: number): number => Math.atan2(-dx, -dz);
export const eyeOf = (p: Pose): Vec3 => [p.x, p.y, p.z];

export function lookingAt([x, y, z]: Vec3, target: Vec3): Pose {
  const dx = target[0] - x, dy = target[1] - y, dz = target[2] - z, run = Math.hypot(dx, dz);
  return { x, y, z, yaw: run > 1e-6 ? headingOf(dx, dz) : 0, pitch: Math.atan2(dy, run) };
}

/**
 * How far inside a viewer is, 0 in the open to 1 in a room: the share of a visitor-sized square that lies in rooms. Rooms side by
 * side add up, so only a way outdoors changes it, over the depth of its wall; a visitor cannot come closer to any other.
 */
export function indoorness(rooms: readonly Aabb[], x: number, y: number, z: number): number {
  const r = 0.4;
  let covered = 0;
  for (const { min, max } of rooms) {
    if (y < min[1] - 0.1 || y > max[1] + 0.4) continue;
    covered += Math.max(0, Math.min(x + r, max[0]) - Math.max(x - r, min[0])) * Math.max(0, Math.min(z + r, max[2]) - Math.max(z - r, min[2]));
  }
  return smoothstep(0, 1, Math.min(1, covered / (4 * r * r)));
}

/** Half the vertical field of view as a tangent, for 24 mm on a 36 x 24 mm frame, turned upright for upright screens and cropped to their shape. */
export const photoTan = (aspect: number): number => (aspect >= 1 ? Math.min(24, 36 / aspect) : Math.min(36, 24 / aspect)) / 2 / 24;
/** A natural view on wide screens; on narrow ones as tall as it takes to keep some width. */
export const viewTan = (aspect: number, tall: number, across: number): number => Math.min(Math.max(tall, 0.84), Math.max(tall, across / aspect));
