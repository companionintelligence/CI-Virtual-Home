import type { Vec3 } from '../scene/geometry/MeshBuilder';
import type { Leaf } from '../scene/plan';

/** Metres along a ray to where it meets the open leaf of a door, or infinity. */
export function meets({ from: [ax, az], to: [bx, bz], y, high }: Leaf, eye: Vec3, d: Vec3): number {
  const dx = ax - eye[0], dz = az - eye[2], ex = bx - ax, ez = bz - az, det = d[0] * ez - d[2] * ex, far = (dx * ez - dz * ex) / det, along = (dx * d[2] - dz * d[0]) / det, up = eye[1] + d[1] * far - y;
  return far > 0 && along >= 0 && along <= 1 && up > 0 && up < high ? far : Infinity;
}

/** Metres from a place to the leaf of a door beside it. */
export function beside({ from: [ax, az], to: [bx, bz], y, high }: Leaf, eye: Vec3): number {
  const ex = bx - ax, ez = bz - az, t = Math.min(1, Math.max(0, ((eye[0] - ax) * ex + (eye[2] - az) * ez) / (ex * ex + ez * ez)));
  return eye[1] > y && eye[1] < y + high ? Math.hypot(eye[0] - ax - ex * t, eye[2] - az - ez * t) : Infinity;
}
