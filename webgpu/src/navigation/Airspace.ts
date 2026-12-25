import type { Aabb, Vec3 } from '../scene/geometry/MeshBuilder';
import { entry, LENS, type RayHit, type WalkSpace } from './WalkSpace';

/** Room kept around a camera that has no body, in metres. */
export const MARGIN = 0.18;

/** The space a camera can move through when it does not walk: rooms, gardens and the sky, but no walls, floors, furniture or roofs. */
export class Airspace {
  /** Ceilings, with the roof above them where nobody walks. */
  private readonly lids: readonly Aabb[];

  /** `rooms` are the insides of indoor rooms, `top` the height of the highest roof. */
  constructor(readonly space: WalkSpace, readonly rooms: readonly Aabb[], readonly top: number, private readonly ground: (x: number, z: number) => number = () => -Infinity) {
    this.lids = rooms.map(({ min, max }) => {
      const walkedOn = space.floors.some(({ rect: r, y }) => y > max[1] - 0.2 && y < max[1] + 1 && r.x < max[0] && r.x + r.w > min[0] && r.z < max[2] && r.z + r.d > min[2]);
      return { min: [min[0], max[1], min[2]], max: [max[0], walkedOn ? max[1] + 0.15 : Math.max(max[1] + 0.2, Math.min(top, max[1] + 3)), max[2]] };
    });
  }

  indoors([x, y, z]: Vec3): boolean { return this.rooms.some(({ min, max }) => x > min[0] && x < max[0] && z > min[2] && z < max[2] && y > min[1] - 0.5 && y < max[1]); }

  /** What a ray meets first, ceilings and roofs included. `direction` is a unit vector. */
  raycast(origin: Vec3, direction: Vec3, far = 200): RayHit | null {
    const hit = this.space.raycast(origin, direction, far), lid = Math.min(...this.lids.map((b) => entry(b, origin, direction)), Infinity);
    return lid < (hit?.distance ?? far) ? { distance: lid, floor: false, point: [origin[0] + direction[0] * lid, origin[1] + direction[1] * lid, origin[2] + direction[2] * lid] } : hit;
  }

  /** Whether a camera can pass between two points in a straight line without going through anything. */
  open(a: Vec3, b: Vec3): boolean {
    const run = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    if (run < 1e-3) return true;
    const d: Vec3 = [(b[0] - a[0]) / run, (b[1] - a[1]) / run, (b[2] - a[2]) / run], flat = Math.hypot(d[0], d[2]), side: readonly [number, number] = flat > 1e-6 ? [d[2] / flat * MARGIN, -d[0] / flat * MARGIN] : [MARGIN, 0];
    return ![0, 1, -1].some((k) => this.space.raycast([a[0] + side[0] * k, a[1], a[2] + side[1] * k], d, run)) && !this.lids.some((lid) => entry(lid, a, d) < run);
  }

  /** Moves a camera as far as it can go, sliding along whatever it meets. */
  move(from: Vec3, dx: number, dy: number, dz: number): Vec3 {
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy, dz) / 0.1)), sx = dx / n, sy = dy / n, sz = dz / n;
    let at = from;
    for (let i = 0; i < n; i++) {
      at = this.slide(at, sx, sz) ?? (sx !== 0 && sz !== 0 ? this.slide(at, sx, 0) ?? this.slide(at, 0, sz) : null) ?? at;
      if (sy !== 0 && this.free(at, [0, Math.sign(sy), 0], Math.abs(sy) + MARGIN)) at = [at[0], at[1] + sy, at[2]];
      at = [at[0], Math.max(at[1], this.ground(at[0], at[2]) + MARGIN), at[2]];
    }
    return at;
  }

  private slide([x, y, z]: Vec3, dx: number, dz: number): Vec3 | null {
    if (dx === 0 && dz === 0) return null;
    const [nx, nz] = this.space.beside(x + dx, z + dz, y, MARGIN, LENS), run = Math.hypot(nx - x, nz - z);
    return this.space.blocked(nx, nz, y, MARGIN, LENS) || !this.free([x, y, z], [(nx - x) / (run || 1), 0, (nz - z) / (run || 1)], run) ? null : [nx, y, nz];
  }

  private free(from: Vec3, direction: Vec3, far: number): boolean { return far < 1e-6 || !this.raycast(from, direction, far); }
}
