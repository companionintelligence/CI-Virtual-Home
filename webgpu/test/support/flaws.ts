import { cross, dot, type Vec3 } from '../../src/scene/geometry/MeshBuilder';
import type { PackedBatch } from '../../src/scene/plan';

/** Counts vertices and faces that would light wrongly. */
export function flaws(m: PackedBatch): number {
  const n = m.positions.length / 3, at = (i: number): Vec3 => [m.positions[i * 3]!, m.positions[i * 3 + 1]!, m.positions[i * 3 + 2]!], normal = (i: number): Vec3 => [m.normals[i * 4]! / 32767, m.normals[i * 4 + 1]! / 32767, m.normals[i * 4 + 2]! / 32767];
  let bad = 0;
  if (m.normals.length !== n * 4 || m.uvs.length !== n * 2 || m.occlusion.length !== n * 2 || m.tints.length !== n * 4) bad++;
  for (const a of [m.positions, m.uvs]) for (const v of a) if (!Number.isFinite(v)) bad++;
  for (let i = 0; i < n; i++) {
    if (Math.abs(Math.hypot(...normal(i)) - 1) > 2e-3) bad++;
  }
  for (let t = 0; t < m.indices.length; t += 3) {
    const [i, j, k] = [m.indices[t]!, m.indices[t + 1]!, m.indices[t + 2]!] as const, a = at(i), b = at(j), c = at(k), face = cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]]);
    if (Math.hypot(...face) > 1e-7 && dot(face, normal(i)) + dot(face, normal(j)) + dot(face, normal(k)) <= 0) bad++;
  }
  if (m.ranges.reduce((sum, r) => sum + r.count, 0) !== m.indices.length || m.ranges.some((r, i) => r.start !== (i === 0 ? 0 : m.ranges[i - 1]!.start + m.ranges[i - 1]!.count))) bad++;
  return bad;
}

/** The zone index in each vertex. */
export const zonesOf = (m: PackedBatch): number[] => Array.from({ length: m.positions.length / 3 }, (_, i) => m.tints[i * 4 + 3]! & 63);
