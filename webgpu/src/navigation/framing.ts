import type { Aabb } from '../scene/geometry/MeshBuilder';
import { facing } from './pose';

/** What the camera shows: half the height of its picture as a tangent, the shape of the picture, and the middle and half sizes of its free part, measured from -1 to 1. */
export interface Lens { tan: number; aspect: number; x: number; y: number; wide: number; high: number }
/** Metres from the middle of a box, along the picture and up in it, to the point the camera looks at; and how far from there it stands. */
export interface Fit { right: number; up: number; distance: number }

/** Directions around the asked one that count as well, in radians: a corner that comes to matter all of a sudden would make the camera start in the middle of a turn. */
const YAWS = [-0.42, -0.28, -0.14, 0, 0.14, 0.28, 0.42].map((turn) => ({ turn, weight: 1 + Math.cos(turn / 0.56 * Math.PI) }));
const PITCHES = [-0.1, 0, 0.1].map((turn) => ({ turn, weight: turn === 0 ? 2 : 1 }));
/** The least margin that is sure to keep every corner in the free part: an even turn takes them up to 1.045 times as far as their frame. */
const LEAST = 0.022;

/** Where the camera has to be for a box to fill the free part of its picture but for a `margin`, about that share of it on each side, seen in a direction. */
export function fitting({ min, max }: Aabb, yaw: number, pitch: number, { tan, aspect, wide, high }: Lens, margin: number): Fit {
  const half = [(max[0] - min[0]) / 2, (max[1] - min[1]) / 2, (max[2] - min[2]) / 2] as const, share = 1 - 2 * Math.max(LEAST, margin), kx = wide * share * tan * aspect, ky = high * share * tan;
  let right = 0, up = 0, distance = 0, all = 0;
  for (const a of YAWS) for (const b of PITCHES) {
    const y = yaw + a.turn, p = pitch + b.turn, [fx, fy, fz] = facing(y, p), rx = Math.cos(y), rz = -Math.sin(y), ux = Math.sin(y) * Math.sin(p), uy = Math.cos(p), uz = Math.cos(y) * Math.sin(p), weight = a.weight * b.weight;
    let west = Infinity, east = -Infinity, low = Infinity, top = -Infinity;
    for (let i = 0; i < 8; i++) {
      const x = i & 1 ? half[0] : -half[0], h = i & 2 ? half[1] : -half[1], z = i & 4 ? half[2] : -half[2], across = x * rx + z * rz, tall = x * ux + h * uy + z * uz, deep = x * fx + h * fy + z * fz;
      east = Math.max(east, across - kx * deep); west = Math.min(west, across + kx * deep);
      top = Math.max(top, tall - ky * deep); low = Math.min(low, tall + ky * deep);
    }
    right += (east + west) / 2 * weight; up += (top + low) / 2 * weight; distance += Math.max((east - west) / (2 * kx), (top - low) / (2 * ky)) * weight; all += weight;
  }
  return { right: right / all, up: up / all, distance: distance / all };
}
