import type { Aabb, Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece, PieceDef } from '../../kit';

/** How far a leaf rises for every metre a wall takes from its reach. */
const LIFT = 0.3;

/** Level distance from a point to the wall, or tall thing, on each side of it: +x, -x, +z, -z. */
function clearance({ b }: Piece, [x, y, z]: Vec3, reach: number): number[] {
  const out = [Infinity, Infinity, Infinity, Infinity];
  for (const { min, max } of b.colliders) {
    // Walls, the lintels over doorways, and half walls and railings, which are thin. Leaves may hang over furniture that ends lower.
    if (min[1] > y + 2.6 || max[1] < y + (Math.min(max[0] - min[0], max[2] - min[2]) < 0.2 ? 0.85 : 1.3)) continue;
    for (const k of [0, 2] as const) {
      const here = k === 0 ? x : z, side = 2 - k as 0 | 2, across = k === 0 ? z : x;
      if (max[side] - min[side] < 0.45 || min[side] > across + reach || max[side] < across - reach) continue;
      if (min[k] >= here) out[k] = Math.min(out[k]!, min[k] - here); else if (max[k] <= here) out[k + 1] = Math.min(out[k + 1]!, here - max[k]);
    }
  }
  return out;
}

/** Whether a railing, a hedge or anything else that stands above the knee reaches into a box on the ground. */
export function blocked({ b }: Piece, { min, max }: Aabb): boolean {
  const y = b.toWorld([0, 0, 0])[1], at = [min[0], max[0]].flatMap((x) => [min[2], max[2]].map((z) => b.toWorld([x, 0, z]))), [w, e, n, s] = [Math.min(...at.map((p) => p[0])), Math.max(...at.map((p) => p[0])), Math.min(...at.map((p) => p[2])), Math.max(...at.map((p) => p[2]))];
  return b.colliders.some((o) => o.max[1] > y + 0.35 && o.min[1] < y + max[1] && o.min[0] < e && o.max[0] > w && o.min[2] < s && o.max[2] > n);
}

/** Builds a plant whose leaves bend back along a wall that stands in their way. */
export const besideWalls = (build: PieceDef['build']): PieceDef['build'] => (p) => {
  const { b } = p, before = new Map([...b.batches.values()].map((m) => [m, [m.vertices, m.indexCount] as const]));
  build(p);
  const at = b.toWorld([0, 0, 0]), grown = [...b.batches.values()].map((m) => { const [from, first] = before.get(m) ?? [0, 0]; return { m, from, first }; }).filter(({ m, from }) => m.vertices > from), far = [0, 0, 0, 0], pots = grown.filter(({ m }) => m.kind !== 'thin');
  const each = (of: typeof grown, run: (x: number, y: number, z: number) => void): void => { for (const { m: { positions: q, vertices }, from } of of) for (let i = from; i < vertices; i++) run(q[i * 3]! - at[0], q[i * 3 + 1]!, q[i * 3 + 2]! - at[2]); };
  each(grown, (x, _, z) => { [x, -x, z, -z].forEach((v, i) => { if (v > far[i]!) far[i] = v; }); });
  // The pot stays as it is, and so does all that grows right over it.
  let low = Infinity, foot = 0; each(pots, (_, y) => { low = Math.min(low, y); }); each(pots, (x, y, z) => { if (y < low + 0.1) foot = Math.max(foot, Math.abs(x), Math.abs(z)); });
  // Past `free` the reach is pressed together, ever more until only `keep` of it is left, so that the farthest leaf ends at the wall.
  const bends = clearance(p, at, 0.3).map((d, i) => { const wall = d - 0.015; if (wall <= 0.05 || far[i]! <= wall) return null; const free = Math.min(wall - 0.02, Math.max(foot + 0.01, wall * 0.4)), room = wall - free, keep = 0.6 * room / (far[i]! - free); return { free, keep, ease: 0.4 * room / (1 - keep) }; });
  if (bends.every((o) => !o)) return;
  for (const { m: { positions, normals, tangents, indices, vertices, indexCount }, from, first } of grown) {
    const moved = new Uint8Array(vertices), sums = new Float64Array(vertices * 3);
    for (let i = from; i < vertices; i++) {
      let lift = 0;
      for (const k of [0, 2] as const) {
        const s = positions[i * 3 + k]! - at[k], way = s < 0 ? -1 : 1, reach = s * way, bend = bends[k + (s < 0 ? 1 : 0)];
        if (!bend || reach <= bend.free) continue;
        const { free, keep, ease } = bend, past = reach - free, fade = Math.exp(-past / ease), left = keep + (1 - keep) * fade, to = free + keep * past + (1 - keep) * ease * (1 - fade), slant = tangents[i * 4 + k]!;
        positions[i * 3 + k] = at[k] + way * to; lift += (reach - to) * LIFT; moved[i] = 1;
        tangents[i * 4 + k] = Math.round(slant * left); tangents[i * 4 + 1] = Math.max(-127, Math.min(127, Math.round(tangents[i * 4 + 1]! + way * slant * (1 - left) * LIFT)));
      }
      positions[i * 3 + 1] = positions[i * 3 + 1]! + lift;
    }
    // Normals follow from the faces as they now lie, each counted alike so that a fold keeps both its sides.
    const faces: { of: Vec3; n: Vec3 }[] = [], count = ({ of, n }: { of: Vec3; n: Vec3 }): void => { for (const v of of) for (let q = 0; q < 3; q++) sums[v * 3 + q] = sums[v * 3 + q]! + n[q]!; };
    for (let t = first; t < indexCount; t += 3) {
      const of: Vec3 = [indices[t]!, indices[t + 1]!, indices[t + 2]!]; if (!of.some((v) => moved[v])) continue;
      const [ux, uy, uz, vx, vy, vz] = [0, 1, 2, 0, 1, 2].map((q, i) => positions[of[i < 3 ? 1 : 2] * 3 + q]! - positions[of[0] * 3 + q]!) as [number, number, number, number, number, number], n: Vec3 = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx], size = Math.hypot(...n);
      if (size > 1e-9) { const face = { of, n: [n[0] / size, n[1] / size, n[2] / size] as Vec3 }; faces.push(face); count(face); }
    }
    const facing = ({ of, n }: { of: Vec3; n: Vec3 }): number => of.reduce((sum, v) => { const [x, y, z] = moved[v] ? sums.subarray(v * 3, v * 3 + 3) : normals.subarray(v * 4, v * 4 + 3); return sum + (x! * n[0] + y! * n[1] + z! * n[2]) / (Math.hypot(x!, y!, z!) || 1); }, 0);
    // In a sharp crease a face can look away from its own normals: it then counts for more.
    for (let round = 0; round < 12; round++) { const away = faces.filter((f) => facing(f) < 0.05); if (away.length === 0) break; away.forEach(count); }
    for (let i = from; i < vertices; i++) {
      const size = Math.hypot(sums[i * 3]!, sums[i * 3 + 1]!, sums[i * 3 + 2]!); if (!moved[i] || size < 1e-3) continue;
      const unit = [0, 1, 2].map((q) => sums[i * 3 + q]! / size), off = unit.reduce((sum, u, q) => sum + tangents[i * 4 + q]! * u, 0), flat = unit.map((u, q) => tangents[i * 4 + q]! - u * off), long = Math.hypot(...flat);
      for (let q = 0; q < 3; q++) { normals[i * 4 + q] = Math.round(unit[q]! * 32767); if (long > 1) tangents[i * 4 + q] = Math.round(flat[q]! / long * 127); }
    }
  }
};
