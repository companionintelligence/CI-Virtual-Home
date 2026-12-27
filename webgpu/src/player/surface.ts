import type { Aabb, Vec3 } from '../scene/geometry/MeshBuilder';
import { blocking, type Growth } from '../scene/foliage/crowns';
import type { HomePlan } from '../scene/plan';

type Drawn = { batches: readonly Pick<HomePlan['batches'][number], 'kind' | 'ranges' | 'positions' | 'indices'>[] };

/** What one looks through. */
const CLEAR: ReadonlySet<string> = new Set(['glass', 'frosted', 'mist', 'shade', 'lens', 'flame', 'pool', 'milky']);
/** Metres that a triangle may reach out of the box of a thing and still belong to it, but for below, where the cushion is that it lies on, and those before a point where something counts as in front of it. */
const LOOSE = 0.02, UNDER = 0.002, BEFORE = 0.02;
/** The picture of a thing is cut into so many fields, and one point is looked for in each. */
const ACROSS = 10, UP = 6;

/** Points of a thing that a camera really sees, spread over its picture: past the chair backs, lamps and bed posts that navigation only knows as blocks. What is `gone` is not there: SETUP or AFTER. */
export function seenPoints({ batches }: Drawn, box: Aabb, eye: Vec3, leaves: readonly Growth[] = [], gone?: number): Vec3[] {
  const { min, max } = box, lies = (v: number, k: 0 | 1 | 2): boolean => v > min[k] - (k === 1 ? UNDER : LOOSE) && v < max[k] + LOOSE, middle: Vec3 = [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2];
  const [ax, ay, az] = [middle[0] - eye[0], middle[1] - eye[1], middle[2] - eye[2]], flat = Math.hypot(ax, az) || 1, rx = -az / flat, rz = ax / flat, run = Math.hypot(flat, ay) || 1, ux = -ax / flat * ay / run, uy = flat / run, uz = -az / flat * ay / run;
  // Everything between the camera and the thing, and the thing itself.
  const beam: Aabb = { min: [Math.min(eye[0], min[0]), Math.min(eye[1], min[1]), Math.min(eye[2], min[2])], max: [Math.max(eye[0], max[0]), Math.max(eye[1], max[1]), Math.max(eye[2], max[2])] };
  const near: number[] = [], own: { at: Vec3; u: number; v: number }[] = [];
  let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
  for (const { kind, ranges, positions: p, indices } of batches) if (!CLEAR.has(kind)) for (const { part, start, count, bounds } of ranges) {
    if (part === gone || !touch(bounds, beam)) continue;
    for (let i = start; i < start + count; i += 3) {
      const a = indices[i]! * 3, b = indices[i + 1]! * 3, c = indices[i + 2]! * 3, x0 = p[a]!, y0 = p[a + 1]!, z0 = p[a + 2]!, x1 = p[b]!, y1 = p[b + 1]!, z1 = p[b + 2]!, x2 = p[c]!, y2 = p[c + 1]!, z2 = p[c + 2]!;
      if ((x0 < beam.min[0] && x1 < beam.min[0] && x2 < beam.min[0]) || (x0 > beam.max[0] && x1 > beam.max[0] && x2 > beam.max[0]) || (y0 < beam.min[1] && y1 < beam.min[1] && y2 < beam.min[1]) || (y0 > beam.max[1] && y1 > beam.max[1] && y2 > beam.max[1]) || (z0 < beam.min[2] && z1 < beam.min[2] && z2 < beam.min[2]) || (z0 > beam.max[2] && z1 > beam.max[2] && z2 > beam.max[2])) continue;
      near.push(x0, y0, z0, x1 - x0, y1 - y0, z1 - z0, x2 - x0, y2 - y0, z2 - z0);
      if (!(lies(x0, 0) && lies(y0, 1) && lies(z0, 2) && lies(x1, 0) && lies(y1, 1) && lies(z1, 2) && lies(x2, 0) && lies(y2, 1) && lies(z2, 2))) continue;
      const at: Vec3 = [(x0 + x1 + x2) / 3, (y0 + y1 + y2) / 3, (z0 + z1 + z2) / 3], dx = at[0] - eye[0], dy = at[1] - eye[1], dz = at[2] - eye[2], deep = Math.max(0.1, (dx * ax + dy * ay + dz * az) / run), u = (dx * rx + dz * rz) / deep, v = (dx * ux + dy * uy + dz * uz) / deep;
      own.push({ at, u, v });
      u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v);
    }
  }
  const fields = new Map<number, { at: Vec3; u: number; v: number }[]>(), field = (t: number, a: number, b: number, n: number): number => Math.min(n - 1, Math.floor((t - a) / Math.max(1e-6, b - a) * n));
  for (const o of own) { const key = field(o.u, u0, u1, ACROSS) + field(o.v, v0, v1, UP) * ACROSS; (fields.get(key) ?? fields.set(key, []).get(key)!).push(o); }
  const triangles = Float32Array.from(near), points: Vec3[] = [];
  // A few of each field are tried, those nearest to the camera first: the others are mostly behind them.
  for (const all of fields.values()) {
    const found = all.map(({ at }) => ({ at, far: Math.hypot(at[0] - eye[0], at[1] - eye[1], at[2] - eye[2]) })).sort((p, q) => p.far - q.far).slice(0, 3).find(({ at, far }) => open(triangles, eye, [(at[0] - eye[0]) / far, (at[1] - eye[1]) / far, (at[2] - eye[2]) / far], far - BEFORE, leaves));
    if (found) points.push(found.at);
  }
  return points;
}

const touch = (p: Aabb, q: Aabb): boolean => p.min[0] <= q.max[0] && p.max[0] >= q.min[0] && p.min[1] <= q.max[1] && p.max[1] >= q.min[1] && p.min[2] <= q.max[2] && p.max[2] >= q.min[2];

/** Whether nothing is on the way: Möller and Trumbore's test against triangles given by a corner and two edges. */
function open(t: Float32Array, from: Vec3, d: Vec3, far: number, leaves: readonly Growth[]): boolean {
  if (leaves.some((g) => (blocking(g, from, d) ?? Infinity) < far - 0.2)) return false;
  for (let i = 0; i < t.length; i += 9) {
    const ux = t[i + 3]!, uy = t[i + 4]!, uz = t[i + 5]!, vx = t[i + 6]!, vy = t[i + 7]!, vz = t[i + 8]!, px = d[1] * vz - d[2] * vy, py = d[2] * vx - d[0] * vz, pz = d[0] * vy - d[1] * vx, det = ux * px + uy * py + uz * pz;
    if (Math.abs(det) < 1e-10) continue;
    const tx = from[0] - t[i]!, ty = from[1] - t[i + 1]!, tz = from[2] - t[i + 2]!, u = (tx * px + ty * py + tz * pz) / det;
    if (u < 0 || u > 1) continue;
    const qx = ty * uz - tz * uy, qy = tz * ux - tx * uz, qz = tx * uy - ty * ux, v = (d[0] * qx + d[1] * qy + d[2] * qz) / det;
    if (v < 0 || u + v > 1) continue;
    const at = (vx * qx + vy * qy + vz * qz) / det;
    if (at > 0.05 && at < far) return false;
  }
  return true;
}
