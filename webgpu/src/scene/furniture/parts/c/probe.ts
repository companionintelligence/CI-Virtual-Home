import type { Aabb, Batch, BatchKind, MeshBuilder, Part, Vec3 } from '../../../geometry/MeshBuilder';
import type { Rect } from '../../../schema/HomeSpec';

/** Triangles of a batch, as a stretch of its index list. */
export interface Stretch { batch: Batch; from: number; to: number }
export interface Hit { /** Metres along the ray. */ away: number; /** Whether the ray meets the triangle's front. */ front: boolean }

const SOLID: ReadonlySet<BatchKind> = new Set<BatchKind>(['surface', 'floor', 'print', 'mirror', 'glass', 'frosted']);

export const solidly = ({ batch }: Pick<Stretch, 'batch'>): boolean => SOLID.has(batch.kind);
/** Everything solid built so far. */
export const soFar = (b: MeshBuilder): Stretch[] => [...b.batches.values()].filter((batch) => batch.indexCount > 0 && SOLID.has(batch.kind)).map((batch) => ({ batch, from: 0, to: batch.indexCount }));
/** Runs `build` and lists what it added. */
export function added(b: MeshBuilder, build: () => void): Stretch[] {
  // Batches keep their order, and new ones come last.
  const before = Array.from(b.batches.values(), (batch) => batch.indexCount), out: Stretch[] = [];
  build();
  let i = 0;
  for (const batch of b.batches.values()) { const from = before[i++] ?? 0; if (batch.indexCount > from) out.push({ batch, from, to: batch.indexCount }); }
  return out;
}

/** Corners in a run: triangles that were built one after the other lie close together, so whole runs of them can be passed over. */
const RUN = 24 * 3;
/** For each batch the box around all of its full runs, then the box around each. Batches only ever grow. */
const runsOf = new WeakMap<Batch, { boxes: Float32Array; count: number }>();
function boxesOf(batch: Batch): { boxes: Float32Array; count: number } {
  const { positions: p, indices } = batch, full = Math.floor(batch.indexCount / RUN);
  let runs = runsOf.get(batch);
  if (!runs) runsOf.set(batch, runs = { boxes: new Float32Array((full + 1) * 6).fill(Infinity, 0, 3).fill(-Infinity, 3, 6), count: 0 });
  if (runs.count === full) return runs;
  if (runs.boxes.length < (full + 1) * 6) { const more = new Float32Array((full + 1) * 12); more.set(runs.boxes); runs.boxes = more; }
  const { boxes } = runs;
  for (; runs.count < full; runs.count++) for (let k = 0, o = (runs.count + 1) * 6; k < 3; k++) {
    let low = Infinity, high = -Infinity;
    for (let i = runs.count * RUN, last = i + RUN; i < last; i++) { const v = p[indices[i]! * 3 + k]!; if (v < low) low = v; if (v > high) high = v; }
    boxes[o + k] = low; boxes[o + 3 + k] = high;
    if (low < boxes[k]!) boxes[k] = low;
    if (high > boxes[3 + k]!) boxes[3 + k] = high;
  }
  return runs;
}

/** Calls `visit` with the places in `positions` of the corners of every triangle that reaches into a box. */
function each(stretches: Iterable<Stretch>, { min: [x0, y0, z0], max: [x1, y1, z1] }: Aabb, visit: (positions: Float32Array, a: number, b: number, c: number) => void): void {
  for (const { batch, from, to } of stretches) {
    const { positions: p, indices } = batch, { boxes, count } = boxesOf(batch);
    const apart = (o: number): boolean => boxes[o + 3]! < x0 || boxes[o]! > x1 || boxes[o + 5]! < z0 || boxes[o + 2]! > z1 || boxes[o + 4]! < y0 || boxes[o + 1]! > y1;
    for (let i = apart(0) ? Math.max(from, count * RUN) : from; i < to;) {
      const run = Math.floor(i / RUN), end = Math.min(to, (run + 1) * RUN);
      if (run < count && apart((run + 1) * 6)) { i = end; continue; }
      for (; i < end; i += 3) {
        const a = indices[i]! * 3, b = indices[i + 1]! * 3, c = indices[i + 2]! * 3, ax = p[a]!, bx = p[b]!, cx = p[c]!;
        if ((ax < x0 && bx < x0 && cx < x0) || (ax > x1 && bx > x1 && cx > x1)) continue;
        const az = p[a + 2]!, bz = p[b + 2]!, cz = p[c + 2]!;
        if ((az < z0 && bz < z0 && cz < z0) || (az > z1 && bz > z1 && cz > z1)) continue;
        const ay = p[a + 1]!, by = p[b + 1]!, cy = p[c + 1]!;
        if ((ay < y0 && by < y0 && cy < y0) || (ay > y1 && by > y1 && cy > y1)) continue;
        visit(p, a, b, c);
      }
    }
  }
}

/** Corners of the triangles that reach into a box, nine numbers each. */
export function within(stretches: Iterable<Stretch>, box: Aabb): number[] {
  const out: number[] = [];
  each(stretches, box, (p, a, b, c) => { out.push(p[a]!, p[a + 1]!, p[a + 2]!, p[b]!, p[b + 1]!, p[b + 2]!, p[c]!, p[c + 1]!, p[c + 2]!); });
  return out;
}

/** What the first face over a point belongs to where a home is shown opened, up to `reach` metres above it; null where there is none. */
export function markOver(stretches: Iterable<Stretch>, [x, y, z]: Vec3, reach: number): Part | null {
  let least = Infinity, mark: Part | null = null;
  for (const s of stretches) each([s], { min: [x, y, z], max: [x, y + reach, z] }, (p, a, b, c) => {
    const x0 = p[a]!, z0 = p[a + 2]!, ux = p[b]! - x0, uz = p[b + 2]! - z0, vx = p[c]! - x0, vz = p[c + 2]! - z0, det = ux * vz - uz * vx;
    if (Math.abs(det) < 1e-12) return;
    const u = ((x - x0) * vz - (z - z0) * vx) / det, v = (ux * (z - z0) - uz * (x - x0)) / det;
    if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6) return;
    const at = p[a + 1]! + u * (p[b + 1]! - p[a + 1]!) + v * (p[c + 1]! - p[a + 1]!) - y;
    if (at >= 0 && at <= reach && at < least) { least = at; mark = s.batch.normals[a / 3 * 4 + 3] as Part; }
  });
  return mark;
}

/** The triangles of a list that reach into a box. */
export function clip(t: readonly number[], { min, max }: Aabb): number[] {
  const out: number[] = [];
  for (let i = 0; i < t.length; i += 9) {
    let inside = true;
    for (let k = 0; k < 3 && inside; k++) { const a = t[i + k]!, b = t[i + 3 + k]!, c = t[i + 6 + k]!; inside = !((a < min[k]! && b < min[k]! && c < min[k]!) || (a > max[k]! && b > max[k]! && c > max[k]!)); }
    if (inside) for (let k = 0; k < 9; k++) out.push(t[i + k]!);
  }
  return out;
}

/** Everything a ray passes through within `reach`, nearest first. `dir` has length 1. */
export function cast(t: readonly number[], o: Vec3, dir: Vec3, reach: number): Hit[] {
  const out: Hit[] = [];
  for (let i = 0; i < t.length; i += 9) {
    const x = t[i]!, y = t[i + 1]!, z = t[i + 2]!, e0 = t[i + 3]! - x, e1 = t[i + 4]! - y, e2 = t[i + 5]! - z, f0 = t[i + 6]! - x, f1 = t[i + 7]! - y, f2 = t[i + 8]! - z;
    const p0 = dir[1] * f2 - dir[2] * f1, p1 = dir[2] * f0 - dir[0] * f2, p2 = dir[0] * f1 - dir[1] * f0, det = e0 * p0 + e1 * p1 + e2 * p2;
    if (Math.abs(det) < 1e-12) continue;
    const s0 = o[0] - x, s1 = o[1] - y, s2 = o[2] - z, u = (s0 * p0 + s1 * p1 + s2 * p2) / det;
    if (u < -1e-6 || u > 1 + 1e-6) continue;
    const q0 = s1 * e2 - s2 * e1, q1 = s2 * e0 - s0 * e2, q2 = s0 * e1 - s1 * e0, v = (dir[0] * q0 + dir[1] * q1 + dir[2] * q2) / det;
    if (v < -1e-6 || u + v > 1 + 1e-6) continue;
    const away = (f0 * q0 + f1 * q1 + f2 * q2) / det;
    if (away >= 0 && away <= reach) out.push({ away, front: det > 0 });
  }
  return out.sort((a, b) => a.away - b.away);
}

/** The value most of a list agree on within `slack`, and how many do; among equals the one nearest `wanted`. */
export function consensus(values: readonly number[], slack: number, wanted: number): { value: number; count: number } | null {
  let value = 0, most = 0;
  for (const v of values) {
    let count = 0;
    for (const o of values) if (Math.abs(o - v) <= slack) count++;
    if (count > most || (count === most && Math.abs(v - wanted) < Math.abs(value - wanted))) { value = v; most = count; }
  }
  return most > 0 ? { value, count: most } : null;
}

/** Metres by which a ray may miss a triangle's box and still count as meeting it. */
const SLACK = 1e-4;
/** The cell of a row that a place lies in, or the one nearest to it. */
const held = (at: number, cells: number): number => (at > 0 ? (at < cells ? Math.floor(at) : cells - 1) : 0);

/** Triangles sorted into the cells of a grid over the plan, so that a ray or a box looks only at those around it. */
export class Field {
  /** Corners of the triangles, nine numbers each. */
  private readonly corners: Float32Array;
  /** The box around each triangle, six numbers. */
  private readonly boxes: Float32Array;
  private readonly x0: number; private readonly z0: number; private readonly per: number; private readonly columns: number; private readonly rows: number;
  /** Where the triangles of each cell begin in `ids`. */
  private readonly starts: Uint32Array; private readonly ids: Uint32Array;

  /**
   * `cell`: metres along a cell's side; without it there are as many cells as suit the number of triangles. `area` is what the cells cover, all of the triangles unless
   * said: what lies beyond belongs to the cells at its edge. With `box` only what reaches into that is taken in.
   */
  constructor(stretches: readonly Stretch[], { cell, area, box }: { cell?: number; area?: Rect; box?: Aabb } = {}) {
    let many = 0, corners = new Float32Array(box ? 9 * 64 : stretches.reduce((sum, { from, to }) => sum + (to - from) * 3, 0));
    const put = (p: Float32Array, a: number, b: number, c: number): void => {
      const o = many++ * 9;
      if (o === corners.length) { const more = new Float32Array(o * 4); more.set(corners); corners = more; }
      corners[o] = p[a]!; corners[o + 1] = p[a + 1]!; corners[o + 2] = p[a + 2]!; corners[o + 3] = p[b]!; corners[o + 4] = p[b + 1]!; corners[o + 5] = p[b + 2]!; corners[o + 6] = p[c]!; corners[o + 7] = p[c + 1]!; corners[o + 8] = p[c + 2]!;
    };
    if (box) each(stretches, box, put); else for (const { batch: { positions, indices }, from, to } of stretches) for (let i = from; i < to; i += 3) put(positions, indices[i]! * 3, indices[i + 1]! * 3, indices[i + 2]! * 3);
    this.corners = corners;
    const boxes = this.boxes = new Float32Array(many * 6);
    let west = Infinity, east = -Infinity, north = Infinity, south = -Infinity;
    for (let i = 0; i < many; i++) {
      const o = i * 9, q = i * 6;
      for (let k = 0; k < 3; k++) { const u = corners[o + k]!, v = corners[o + 3 + k]!, w = corners[o + 6 + k]!; boxes[q + k] = u < v ? (u < w ? u : w) : v < w ? v : w; boxes[q + 3 + k] = u > v ? (u > w ? u : w) : v > w ? v : w; }
      if (boxes[q]! < west) west = boxes[q]!;
      if (boxes[q + 3]! > east) east = boxes[q + 3]!;
      if (boxes[q + 2]! < north) north = boxes[q + 2]!;
      if (boxes[q + 5]! > south) south = boxes[q + 5]!;
    }
    if (area) { west = area.x; east = area.x + area.w; north = area.z; south = area.z + area.d; }
    const wide = many > 0 ? east - west + 2 * SLACK : 0, deep = many > 0 ? south - north + 2 * SLACK : 0, side = Math.max(cell ?? Math.sqrt(wide * deep * 4 / Math.max(1, many)), wide / 128, deep / 128, 0.02);
    this.x0 = west - SLACK; this.z0 = north - SLACK; this.per = 1 / side; this.columns = many > 0 ? Math.floor(wide / side) + 1 : 0; this.rows = many > 0 ? Math.floor(deep / side) + 1 : 0;
    const { x0, z0, per, columns, rows } = this, starts = this.starts = new Uint32Array(columns * rows + 1), spans = new Uint8Array(many * 4);
    for (let i = 0; i < many; i++) {
      const b = i * 6, c0 = held((boxes[b]! - SLACK - x0) * per, columns), r0 = held((boxes[b + 2]! - SLACK - z0) * per, rows), c1 = held((boxes[b + 3]! + SLACK - x0) * per, columns), r1 = held((boxes[b + 5]! + SLACK - z0) * per, rows);
      spans[i * 4] = c0; spans[i * 4 + 1] = r0; spans[i * 4 + 2] = c1; spans[i * 4 + 3] = r1;
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) starts[r * columns + c + 1]!++;
    }
    for (let i = 0; i < columns * rows; i++) starts[i + 1]! += starts[i]!;
    const ids = this.ids = new Uint32Array(starts[columns * rows]!), at = starts.slice();
    for (let i = 0; i < many; i++) {
      const c0 = spans[i * 4]!, c1 = spans[i * 4 + 2]!, r1 = spans[i * 4 + 3]!;
      for (let r = spans[i * 4 + 1]!; r <= r1; r++) for (let c = c0; c <= c1; c++) ids[at[r * columns + c]!++] = i;
    }
  }

  /** Metres to the first front that a ray meets within `reach`, or with `both` to the first face of any kind; Infinity where there is none. The direction has length 1. */
  ray(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, reach: number, both = false): number {
    const { corners: t, boxes, starts, ids, columns, rows, x0, z0, per } = this, ex = ox + dx * reach, ey = oy + dy * reach, ez = oz + dz * reach;
    const w = (ox < ex ? ox : ex) - SLACK, e = (ox > ex ? ox : ex) + SLACK, b = (oy < ey ? oy : ey) - SLACK, a = (oy > ey ? oy : ey) + SLACK, n = (oz < ez ? oz : ez) - SLACK, s = (oz > ez ? oz : ez) + SLACK;
    const c0 = held((w - x0) * per, columns), c1 = held((e - x0) * per, columns), r0 = held((n - z0) * per, rows), r1 = held((s - z0) * per, rows);
    let nearest = Infinity;
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) for (let j = starts[r * columns + c]!, end = starts[r * columns + c + 1]!; j < end; j++) {
      const i = ids[j]!, q = i * 6;
      if (boxes[q]! > e || boxes[q + 3]! < w || boxes[q + 1]! > a || boxes[q + 4]! < b || boxes[q + 2]! > s || boxes[q + 5]! < n) continue;
      const o = i * 9, x = t[o]!, y = t[o + 1]!, z = t[o + 2]!, e0 = t[o + 3]! - x, e1 = t[o + 4]! - y, e2 = t[o + 5]! - z, f0 = t[o + 6]! - x, f1 = t[o + 7]! - y, f2 = t[o + 8]! - z;
      const p0 = dy * f2 - dz * f1, p1 = dz * f0 - dx * f2, p2 = dx * f1 - dy * f0, det = e0 * p0 + e1 * p1 + e2 * p2;
      if (det < 1e-12 && (!both || det > -1e-12)) continue;
      const s0 = ox - x, s1 = oy - y, s2 = oz - z, u = (s0 * p0 + s1 * p1 + s2 * p2) / det;
      if (u < -1e-6 || u > 1 + 1e-6) continue;
      const q0 = s1 * e2 - s2 * e1, q1 = s2 * e0 - s0 * e2, q2 = s0 * e1 - s1 * e0, v = (dx * q0 + dy * q1 + dz * q2) / det;
      if (v < -1e-6 || u + v > 1 + 1e-6) continue;
      const away = (f0 * q0 + f1 * q1 + f2 * q2) / det;
      if (away >= 0 && away <= reach && away < nearest) nearest = away;
    }
    return nearest;
  }

  /** Adds two numbers to `out` for every face that a ray straight down meets within `reach`, in no order: metres, and 1 for a front or 0 for a back. */
  down(ox: number, oy: number, oz: number, reach: number, out: number[]): void {
    const { corners: t, boxes, starts, ids, columns, rows, x0, z0, per } = this, c = held((ox - x0) * per, columns), r = held((oz - z0) * per, rows);
    const w = ox - SLACK, e = ox + SLACK, n = oz - SLACK, s = oz + SLACK, b = oy - reach - SLACK, a = oy + SLACK;
    for (let j = starts[r * columns + c]!, end = starts[r * columns + c + 1]!; j < end; j++) {
      const i = ids[j]!, q = i * 6;
      if (boxes[q]! > e || boxes[q + 3]! < w || boxes[q + 2]! > s || boxes[q + 5]! < n || boxes[q + 1]! > a || boxes[q + 4]! < b) continue;
      const o = i * 9, x = t[o]!, y = t[o + 1]!, z = t[o + 2]!, e0 = t[o + 3]! - x, e1 = t[o + 4]! - y, e2 = t[o + 5]! - z, f0 = t[o + 6]! - x, f1 = t[o + 7]! - y, f2 = t[o + 8]! - z;
      const p0 = -f2, p2 = f0, det = e0 * p0 + e2 * p2;
      if (det < 1e-12 && det > -1e-12) continue;
      const s0 = ox - x, s1 = oy - y, s2 = oz - z, u = (s0 * p0 + s2 * p2) / det;
      if (u < -1e-6 || u > 1 + 1e-6) continue;
      const q0 = s1 * e2 - s2 * e1, q1 = s2 * e0 - s0 * e2, q2 = s0 * e1 - s1 * e0, v = -q1 / det;
      if (v < -1e-6 || u + v > 1 + 1e-6) continue;
      const away = (f0 * q0 + f1 * q1 + f2 * q2) / det;
      if (away >= 0 && away <= reach) out.push(away, det > 0 ? 1 : 0);
    }
  }

  /** How much of the view from a point is taken by what is closer than `reach`: from 0 to 1, more the closer it is, and as much as can be where a ray meets a back. */
  closeness([x, y, z]: Vec3, ways: readonly Vec3[], reach: number): number {
    // What lies in reach, each triangle once and in its own order, as a corner seen from the point and two edges.
    const places: number[] = [], near: number[] = [];
    this.some({ min: [x - reach, y - reach, z - reach], max: [x + reach, y + reach, z + reach] }, (o) => { places.push(o); return false; });
    if (places.length === 0) return 0;
    let last = -1, sum = 0;
    for (const o of places.sort((a, b) => a - b)) if (o !== last) { const t = this.corners, a = t[last = o]!, b = t[o + 1]!, c = t[o + 2]!; near.push(x - a, y - b, z - c, t[o + 3]! - a, t[o + 4]! - b, t[o + 5]! - c, t[o + 6]! - a, t[o + 7]! - b, t[o + 8]! - c); }
    for (const [dx, dy, dz] of ways) {
      let least = Infinity, front = false;
      for (let i = 0; i < near.length; i += 9) {
        const s0 = near[i]!, s1 = near[i + 1]!, s2 = near[i + 2]!, e0 = near[i + 3]!, e1 = near[i + 4]!, e2 = near[i + 5]!, f0 = near[i + 6]!, f1 = near[i + 7]!, f2 = near[i + 8]!, p0 = dy * f2 - dz * f1, p1 = dz * f0 - dx * f2, p2 = dx * f1 - dy * f0, det = e0 * p0 + e1 * p1 + e2 * p2;
        if (det < 1e-12 && det > -1e-12) continue;
        const u = (s0 * p0 + s1 * p1 + s2 * p2) / det;
        if (u < -1e-6 || u > 1 + 1e-6) continue;
        const q0 = s1 * e2 - s2 * e1, q1 = s2 * e0 - s0 * e2, q2 = s0 * e1 - s1 * e0, v = (dx * q0 + dy * q1 + dz * q2) / det;
        if (v < -1e-6 || u + v > 1 + 1e-6) continue;
        const away = (f0 * q0 + f1 * q1 + f2 * q2) / det;
        if (away >= 0 && away <= reach && away < least) { least = away; front = det > 0; }
      }
      if (least < Infinity) sum += front ? 1 - least / reach : 1;
    }
    return sum / ways.length;
  }

  /** Whether `visit` returns true for any triangle that reaches into a box, given the place of its first number in `corners`. It may see one more than once. */
  some({ min: [w, b, n], max: [e, a, s] }: Aabb, visit: (o: number, corners: Float32Array) => boolean): boolean {
    const { corners, boxes, starts, ids, columns, rows, x0, z0, per } = this, c0 = held((w - x0) * per, columns), c1 = held((e - x0) * per, columns), r0 = held((n - z0) * per, rows), r1 = held((s - z0) * per, rows);
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) for (let j = starts[r * columns + c]!, end = starts[r * columns + c + 1]!; j < end; j++) {
      const i = ids[j]!, q = i * 6;
      if (!(boxes[q]! > e || boxes[q + 3]! < w || boxes[q + 1]! > a || boxes[q + 4]! < b || boxes[q + 2]! > s || boxes[q + 5]! < n) && visit(i * 9, corners)) return true;
    }
    return false;
  }
}

/** The least of what a ray meets in several fields, as `Field.ray` tells it. */
export function nearest(fields: readonly Field[], ox: number, oy: number, oz: number, [dx, dy, dz]: Vec3, reach: number, both = false): number {
  let least = Infinity;
  for (const f of fields) { const away = f.ray(ox, oy, oz, dx, dy, dz, reach, both); if (away < least) least = away; }
  return least;
}
