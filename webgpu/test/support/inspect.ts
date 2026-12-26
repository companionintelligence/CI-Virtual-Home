import { FINISHES, type Finish } from '../../src/rendering/materials/finishes';
import type { HomePlan, PlanRoom } from '../../src/scene/plan';
import { finishPart } from '../../src/scene/walls';

type Vec3 = readonly [number, number, number];
export interface Hit { t: number; triangle: number; front: boolean }

const CLEAR = new Set(['glass', 'frosted', 'mist']), TWO_SIDED = new Set(['thin', 'shade', 'flame']);
const SEEN_THROUGH = new Set(['glass', 'frosted', 'mist', 'shade', 'lens', 'flame', 'pool', 'milky']);
const LEAF = 6;

/** Every triangle of a planned home, for casting rays through it on the CPU. */
export class Solid {
  /** Per triangle: batch, zone. */
  readonly batch: Uint16Array;
  readonly zone: Uint8Array;
  private readonly finishes: Uint8Array;
  private readonly corners: Float32Array;
  private readonly order: Uint32Array;
  /** Per node: min, max, then either the first triangle and its count or the right child and zero. */
  private readonly boxes: Float32Array;
  private readonly links: Uint32Array;
  private nodes = 0;

  constructor(readonly plan: HomePlan) {
    const count = plan.batches.reduce((sum, b) => sum + b.indices.length / 3, 0), corners = new Float32Array(count * 9), centers = new Float32Array(count * 3);
    this.batch = new Uint16Array(count); this.zone = new Uint8Array(count); this.finishes = new Uint8Array(count); this.corners = corners;
    let at = 0;
    plan.batches.forEach((batch, b) => {
      for (const { zone, start, count: n } of batch.ranges) for (let i = start; i < start + n; i += 3, at++) {
        this.batch[at] = b; this.zone[at] = zone; this.finishes[at] = finishPart(batch.normals[batch.indices[i]! * 4 + 3]!);
        for (let k = 0; k < 3; k++) for (let c = 0; c < 3; c++) { const v = batch.positions[batch.indices[i + k]! * 3 + c]!; corners[at * 9 + k * 3 + c] = v; centers[at * 3 + c]! += v / 3; }
      }
    });
    this.order = Uint32Array.from({ length: count }, (_, i) => i);
    this.boxes = new Float32Array(Math.max(1, count) * 2 * 6); this.links = new Uint32Array(Math.max(1, count) * 2 * 2);
    this.split(centers, 0, count);
  }

  /** The middle of a triangle. */
  point(triangle: number): [number, number, number] { const { corners } = this, o = triangle * 9; return [0, 1, 2].map((k) => (corners[o + k]! + corners[o + 3 + k]! + corners[o + 6 + k]!) / 3) as [number, number, number]; }
  kind(triangle: number): string { return this.plan.batches[this.batch[triangle]!]!.kind; }
  finish(triangle: number): Finish { return FINISHES[this.finishes[triangle]!]!; }

  private split(centers: Float32Array, from: number, to: number): number {
    const node = this.nodes++, { boxes, corners, order } = this, box = node * 6, lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (let c = 0; c < 3; c++) { boxes[box + c] = Infinity; boxes[box + 3 + c] = -Infinity; }
    for (let i = from; i < to; i++) for (let c = 0; c < 3; c++) {
      const t = order[i]!, m = centers[t * 3 + c]!;
      lo[c] = Math.min(lo[c]!, m); hi[c] = Math.max(hi[c]!, m);
      for (let k = 0; k < 3; k++) { const v = corners[t * 9 + k * 3 + c]!; if (v < boxes[box + c]!) boxes[box + c] = v; if (v > boxes[box + 3 + c]!) boxes[box + 3 + c] = v; }
    }
    const axis = [0, 1, 2].reduce((best, c) => (hi[c]! - lo[c]! > hi[best]! - lo[best]! ? c : best), 0);
    if (to - from <= LEAF || !(hi[axis]! > lo[axis]!)) { this.links[node * 2] = from; this.links[node * 2 + 1] = to - from; return node; }
    order.subarray(from, to).sort((a, b) => centers[a * 3 + axis]! - centers[b * 3 + axis]!);
    const middle = (from + to) >> 1;
    this.split(centers, from, middle);
    this.links[node * 2] = this.split(centers, middle, to); this.links[node * 2 + 1] = 0;
    return node;
  }

  /** The nearest thing a ray meets that cannot be seen through, from either side. */
  first([x, y, z]: Vec3, [dx, dy, dz]: Vec3, from = 1e-4): { t: number; triangle: number } | null {
    const { boxes, links, corners, order } = this, stack = [0], ix = 1 / (dx || 1e-12), iy = 1 / (dy || 1e-12), iz = 1 / (dz || 1e-12);
    let best = Infinity, met = -1;
    while (stack.length > 0) {
      const node = stack.pop()!, b = node * 6;
      const x0 = (boxes[b]! - x) * ix, x1 = (boxes[b + 3]! - x) * ix, y0 = (boxes[b + 1]! - y) * iy, y1 = (boxes[b + 4]! - y) * iy, z0 = (boxes[b + 2]! - z) * iz, z1 = (boxes[b + 5]! - z) * iz;
      const near = Math.max(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), far = Math.min(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1));
      if (far < Math.max(near, 0) - 1e-6 || near > best) continue;
      const count = links[node * 2 + 1]!;
      if (count === 0) { stack.push(node + 1, links[node * 2]!); continue; }
      for (let i = links[node * 2]!; i < links[node * 2]! + count; i++) {
        const triangle = order[i]!, o = triangle * 9, px = corners[o]!, py = corners[o + 1]!, pz = corners[o + 2]!;
        const ax = corners[o + 3]! - px, ay = corners[o + 4]! - py, az = corners[o + 5]! - pz, bx = corners[o + 6]! - px, by = corners[o + 7]! - py, bz = corners[o + 8]! - pz;
        const hx = dy * bz - dz * by, hy = dz * bx - dx * bz, hz = dx * by - dy * bx, det = ax * hx + ay * hy + az * hz;
        if (Math.abs(det) < 1e-12) continue;
        const sx = x - px, sy = y - py, sz = z - pz, u = (sx * hx + sy * hy + sz * hz) / det;
        if (u < 0 || u > 1) continue;
        const qx = sy * az - sz * ay, qy = sz * ax - sx * az, qz = sx * ay - sy * ax, v = (dx * qx + dy * qy + dz * qz) / det;
        if (v < 0 || u + v > 1) continue;
        const t = (bx * qx + by * qy + bz * qz) / det;
        if (t > from && t < best && !SEEN_THROUGH.has(this.kind(triangle))) { best = t; met = triangle; }
      }
    }
    return met < 0 ? null : { t: best, triangle: met };
  }

  /** Everything a ray meets, nearest first. */
  cast([x, y, z]: Vec3, [dx, dy, dz]: Vec3, reach = Infinity): Hit[] {
    const hits: Hit[] = [], stack = [0], { boxes, links, corners, order } = this, ix = 1 / (dx || 1e-12), iy = 1 / (dy || 1e-12), iz = 1 / (dz || 1e-12);
    while (stack.length > 0) {
      const node = stack.pop()!, b = node * 6;
      const x0 = (boxes[b]! - x) * ix, x1 = (boxes[b + 3]! - x) * ix, y0 = (boxes[b + 1]! - y) * iy, y1 = (boxes[b + 4]! - y) * iy, z0 = (boxes[b + 2]! - z) * iz, z1 = (boxes[b + 5]! - z) * iz;
      const near = Math.max(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), far = Math.min(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1));
      if (far < Math.max(near, 0) - 1e-6 || near > reach) continue;
      const count = links[node * 2 + 1]!;
      if (count === 0) { stack.push(node + 1, links[node * 2]!); continue; }
      for (let i = links[node * 2]!; i < links[node * 2]! + count; i++) {
        const triangle = order[i]!, o = triangle * 9, px = corners[o]!, py = corners[o + 1]!, pz = corners[o + 2]!;
        const ax = corners[o + 3]! - px, ay = corners[o + 4]! - py, az = corners[o + 5]! - pz, bx = corners[o + 6]! - px, by = corners[o + 7]! - py, bz = corners[o + 8]! - pz;
        const hx = dy * bz - dz * by, hy = dz * bx - dx * bz, hz = dx * by - dy * bx, det = ax * hx + ay * hy + az * hz;
        if (Math.abs(det) < 1e-12) continue;
        const sx = x - px, sy = y - py, sz = z - pz, u = (sx * hx + sy * hy + sz * hz) / det;
        if (u < -1e-6 || u > 1 + 1e-6) continue;
        const qx = sy * az - sz * ay, qy = sz * ax - sx * az, qz = sx * ay - sy * ax, v = (dx * qx + dy * qy + dz * qz) / det;
        if (v < -1e-6 || u + v > 1 + 1e-6) continue;
        const t = (bx * qx + by * qy + bz * qz) / det;
        if (t > 1e-4 && t < reach) hits.push({ t, triangle, front: det > 0 });
      }
    }
    return hits.sort((p, q) => p.t - q.t);
  }
}

export interface Fault { room: string; kind: 'hole' | 'outdoor light'; share: number; from: Vec3; toward: Vec3; at: Vec3 | null; what: string }

/** Directions spread evenly over the sphere. */
const spread = (n: number): Vec3[] => Array.from({ length: n }, (_, i) => { const y = 1 - (2 * i + 1) / n, r = Math.sqrt(1 - y * y), a = i * 2.399963; return [r * Math.cos(a), y, r * Math.sin(a)]; });

/**
 * Looks around in every room and reports what should not be seen: the outdoors where there is neither glass nor an opening, and surfaces inside the
 * room that are lit as if they stood in the garden.
 */
export function faultsOf(solid: Solid, rays = 500): Fault[] {
  const { plan } = solid, faults: Fault[] = [], outdoors = plan.rooms.map((r) => !r.indoor), directions = spread(rays);
  const isOutside = (zone: number): boolean => outdoors[zone] ?? true;
  const inside = ({ box }: PlanRoom, p: Vec3, by: number): boolean => p.every((v, i) => v > box.min[i]! - by && v < box.max[i]! + by);
  for (const room of plan.rooms) {
    if (!room.indoor) continue;
    const ways = plan.openings.filter((o) => o.rooms.includes(room.id)), found = new Map<string, { n: number; fault: Fault }>();
    const crosses = (from: Vec3, d: Vec3): boolean => ways.some(({ center, normal, halfWidth }) => {
      const along = d[0] * normal[0] + d[2] * normal[2];
      if (Math.abs(along) < 1e-6) return false;
      const t = ((center[0] - from[0]) * normal[0] + (center[2] - from[2]) * normal[2]) / along, x = from[0] + d[0] * t - center[0], z = from[2] + d[2] * t - center[2];
      return t > 0 && Math.hypot(x, z) < halfWidth + 0.35;
    });
    for (const d of directions) {
      const from = room.capture as Vec3, hits = solid.cast(from, d);
      let clear = false, seen: Hit | null = null;
      for (const hit of hits) {
        const kind = solid.kind(hit.triangle);
        if (CLEAR.has(kind)) { clear = true; continue; }
        if (!hit.front && !TWO_SIDED.has(kind)) continue;
        seen = hit;
        break;
      }
      // A room under a glass roof reaches up to its ridge. What lies on the panes, or is seen through one overhead, is outdoors.
      const last = seen?.t ?? 0;
      if (d[1] > 0.3 && hits.some((h) => h.t < last + 0.02 && CLEAR.has(solid.kind(h.triangle)))) continue;
      const at = seen ? d.map((v, i) => from[i]! + v * seen!.t) as unknown as Vec3 : null, zone = seen ? solid.zone[seen.triangle]! : 255;
      const batch = seen ? plan.batches[solid.batch[seen.triangle]!]! : null, what = batch ? `${batch.level}/${batch.kind} ${solid.finish(seen!.triangle)} zone ${plan.rooms[zone]?.id ?? 'open'}` : 'the sky';
      let kind: Fault['kind'] | null = null;
      if (at && isOutside(zone) && inside(room, at, 0.02)) kind = 'outdoor light';
      else if (isOutside(zone) && !clear && !crosses(from, d)) kind = 'hole';
      if (!kind) continue;
      const key = `${kind} ${what}`, entry = found.get(key);
      if (entry) entry.n++; else found.set(key, { n: 1, fault: { room: `${room.id} ${room.name}`, kind, share: 0, from, toward: d, at, what } });
    }
    for (const { n, fault } of found.values()) if (n / rays > 0.002) faults.push({ ...fault, share: n / rays });
  }
  return faults.sort((a, b) => b.share - a.share);
}
