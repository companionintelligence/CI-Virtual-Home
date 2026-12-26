import type { Aabb, Vec3 } from '../scene/geometry/MeshBuilder';
import { insideOutline } from '../scene/landscape/outline';
import type { HomePlan } from '../scene/plan';
import { entry, LENS, type RayHit, type WalkSpace } from './WalkSpace';

/** Room kept around a camera that has no body, in metres. */
export const MARGIN = 0.18;
/** How closely a way through the air is held against the ground, in metres. */
const HILL = 1.5;
/** Metres that a camera on its way keeps over the ground, where both ends of the way are as high. */
const OVER = 0.8;

/** The space a camera can move through when it does not walk: rooms, gardens and the sky, but no walls, floors, furniture or roofs. */
export class Airspace {
  /** Ceilings, with the roof above them where nobody walks. */
  private readonly lids: readonly Aabb[];

  /** `rooms` are the insides of indoor rooms, `nooks` those of their bays, `top` the height of the highest roof. */
  constructor(readonly space: WalkSpace, readonly rooms: readonly Aabb[], readonly top: number, private readonly ground: (x: number, z: number) => number = () => -Infinity, private readonly nooks: NonNullable<HomePlan['nooks']> = []) {
    this.lids = rooms.map(({ min, max }) => {
      const x = (min[0] + max[0]) / 2, z = (min[2] + max[2]) / 2, walkedOn = space.floors.map((f) => (f.relief ? { rect: f.rect, y: f.relief.at(x, z) } : f)).some(({ rect: r, y }) => y > max[1] - 0.2 && y < max[1] + 1 && r.x < max[0] && r.x + r.w > min[0] && r.z < max[2] && r.z + r.d > min[2]);
      return { min: [min[0], max[1], min[2]], max: [max[0], walkedOn ? max[1] + 0.15 : Math.max(max[1] + 0.2, Math.min(top, max[1] + 3)), max[2]] };
    });
  }

  indoors([x, y, z]: Vec3): boolean {
    return this.rooms.some(({ min, max }) => x > min[0] && x < max[0] && z > min[2] && z < max[2] && y > min[1] - 0.5 && y < max[1]) || this.nooks.some(({ outline, bottom, top }) => y > bottom - 0.5 && y < top && insideOutline(outline, x, z));
  }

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
    return ![0, 1, -1].some((k) => this.space.raycast([a[0] + side[0] * k, a[1], a[2] + side[1] * k], d, run)) && !this.lids.some((lid) => entry(lid, a, d) < run) && this.over(a, b, run);
  }

  /** Whether a way in a straight line keeps clear of the slopes of a lot, and of the hills around it, which rays do not know. */
  private over(a: Vec3, b: Vec3, run: number): boolean {
    if (!this.space.relief) return true;
    // Not lower than its ends are, or it could never leave the ground.
    const n = Math.ceil(run / HILL), high = ([x, y, z]: Vec3): number => Math.max(0, y - this.ground(x, z)), keeps = Math.min(OVER, high(a), high(b));
    for (let i = 1; i < n; i++) { const [x, y, z] = [0, 1, 2].map((k) => a[k]! + (b[k]! - a[k]!) * i / n) as [number, number, number]; if (y < this.ground(x, z) + keeps - 0.01 && !this.indoors([x, y, z])) return false; }
    return true;
  }

  /** The highest ground between two points on a lot that is not level. */
  crest(a: Vec3, b: Vec3): number {
    if (!this.space.relief) return -Infinity;
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / HILL);
    return Math.max(-Infinity, ...Array.from({ length: n }, (_, i) => this.ground(a[0] + (b[0] - a[0]) * i / n, a[2] + (b[2] - a[2]) * i / n)));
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
