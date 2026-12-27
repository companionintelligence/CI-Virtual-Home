import { cross, dot, subtract, unit, type Vec3 } from '../../src/scene/geometry/MeshBuilder';
import type { PackedBatch } from '../../src/scene/plan';

/**
 * Meshes have light at their corners alone, and a corner of a cushion lies in its darkest seam: drawn from corner to corner, that dark, or the glow of a patch of sun, would lie across
 * the whole face as a triangle. So light is worked out at places within the larger faces too, and each corner then takes what makes the faces around it look right rather than what
 * reaches that one point (L. Kavan et al., Least squares vertex baking, 2011).
 */
export interface Within { /** Its first point; the others follow. */ from: number; count: number; /** Per place the points at the corners of its face, how near it is to each, and the square metres it stands for. */ corners: Int32Array; shares: Float32Array; areas: Float32Array; /** Pairs of faces that share a side, four points each: the side's two, then one across it in either face; what each of the four counts for in how sharply light bends over that side; and the square metres it matters for. */ hinges?: Int32Array; bends?: Float32Array; weights?: Float32Array }

/** Square metres of a face from which on it has places within, and how many: near its corners and in between, so that both a dark rim and a bright middle are found. */
const FINE = 0.0009, PLACES: readonly (readonly [area: number, places: readonly Vec3[]])[] = [
  [0.002, [[1 / 3, 1 / 3, 1 / 3]]],
  [0.008, [[2 / 3, 1 / 6, 1 / 6], [1 / 6, 2 / 3, 1 / 6], [1 / 6, 1 / 6, 2 / 3]]],
  [Infinity, [[0.816, 0.092, 0.092], [0.092, 0.816, 0.092], [0.092, 0.092, 0.816], [0.108, 0.446, 0.446], [0.446, 0.108, 0.446], [0.446, 0.446, 0.108]]],
];

/** Finds the places within the faces of meshes; `add` makes a point of each and tells its number. */
export function placesWithin(batches: readonly PackedBatch[], vertices: readonly Int32Array[], add: (batch: number, vertex: number, at: Vec3, normal: Vec3) => number): Within {
  const corners: number[] = [], shares: number[] = [], areas: number[] = [];
  const hinges: number[] = [], bends: number[] = [], weights: number[] = [];
  let from = -1;
  batches.forEach(({ kind, positions, normals, indices }, b) => {
    // What glows shows no light of others.
    if (kind === 'flame') return;
    const own = vertices[b]!, sides = new Map<number, Side>();
    for (let i = 0; i < indices.length; i += 3) {
      const t = [indices[i]!, indices[i + 1]!, indices[i + 2]!] as const, points = t.map((v) => own[v]!);
      if (points.some((p) => p < 0)) continue;
      const [p, q, r] = t.map((v) => [positions[v * 3]!, positions[v * 3 + 1]!, positions[v * 3 + 2]!]) as unknown as [Vec3, Vec3, Vec3], area = Math.hypot(...cross([q[0] - p[0], q[1] - p[1], q[2] - p[2]], [r[0] - p[0], r[1] - p[1], r[2] - p[2]])) / 2;
      if (area > 1e-9) for (const [a, c, o] of [[0, 1, 2], [1, 2, 0], [2, 0, 1]] as const) {
        const [i0, i1] = points[a]! < points[c]! ? [a, c] as const : [c, a] as const, key = points[i0]! * 2 ** 26 + points[i1]!, [from, to, over] = [i0, i1, o].map((v) => [p, q, r][v]!) as [Vec3, Vec3, Vec3], other = sides.get(key), mine = sideOf(points[o]!, area, from, to, over);
        if (!other) { sides.set(key, mine); continue; }
        sides.delete(key);
        // Over an edge or a fold light may change at once.
        const flat = Math.max(0, -dot(mine.normal, other.normal)) ** 3, both = area + other.area;
        if (flat < 0.05 || both < FINE || other.point === points[o]!) continue;
        const near = mine.high * other.high / (mine.high + other.high), [g, h] = [near / mine.high, near / other.high];
        hinges.push(points[i0]!, points[i1]!, points[o]!, other.point); bends.push(-(1 - mine.along) * g - (1 - other.along) * h, -mine.along * g - other.along * h, g, h); weights.push(both * flat);
      }
      if (area < FINE) continue;
      const places = PLACES.find(([most]) => area < most)![1];
      for (const place of places) {
        const mean = (list: ArrayLike<number>, size: number): Vec3 => [0, 1, 2].map((a) => t.reduce((sum, v, j) => sum + list[v * size + a]! * place[j]!, 0)) as unknown as Vec3, point = add(b, t[0], mean(positions, 3), unit(mean(normals, 4)));
        if (from < 0) from = point;
        corners.push(...points); shares.push(...place); areas.push(area / places.length);
      }
    }
  });
  return { from: Math.max(0, from), count: areas.length, corners: Int32Array.from(corners), shares: Float32Array.from(shares), areas: Float32Array.from(areas), hinges: Int32Array.from(hinges), bends: Float32Array.from(bends), weights: Float32Array.from(weights) };
}

/** A face seen from one of its sides: the point across, how high it stands over the side, and above which share of its length. On level ground the normals of two such faces are opposite. */
interface Side { point: number; area: number; high: number; along: number; normal: Vec3 }
function sideOf(point: number, area: number, a: Vec3, c: Vec3, over: Vec3): Side {
  const e = subtract(c, a), o = subtract(over, a), long = Math.hypot(...e), up = cross(e, o), turned = dot(up, up) > 0 ? unit(up) : up;
  return { point, area, high: Math.max(1e-6, 2 * area / long), along: dot(e, o) / (long * long), normal: turned };
}

/**
 * What a corner's own light counts for beside the places around it, how strongly neighbors on one smooth surface are drawn together, how strongly light keeps its slope from face to face, or the
 * eye would see the faces themselves as wedges and stars, and rounds until all agree.
 */
const OWN = 0.12, EVEN = 0.03, SMOOTH = 0.3, ROUNDS = 24;
export interface Meshes { /** Per point, the end of its list of neighbors is the start of the next one's. */ starts: Uint32Array; near: Uint32Array }

/**
 * Gives the corners the light with which the faces between them come closest to `light` (`parts` numbers a point) at the places within. `trust`: from 0 to 1, how far a point counts at all; nobody
 * sees those that lie under or inside of something. No corner gets brighter or darker than everything around it.
 */
export function fitCorners({ from, count, corners, shares, areas, hinges = new Int32Array(0), bends = new Float32Array(0), weights: matters = new Float32Array(0) }: Within, { starts, near }: Meshes, light: Float32Array, parts: number, trust: (point: number) => number, facing: Float32Array): void {
  const points = starts.length - 1, ends = new Uint32Array(points + 1), rows: number[] = [];
  for (let s = 0; s < count * 3; s++) ends[corners[s]! + 1]!++;
  for (let p = 0; p < points; p++) { if (ends[p + 1]! > 0) rows.push(p); ends[p + 1]! += ends[p]!; }
  const lists = new Uint32Array(count * 3), fill = ends.slice(), weights = new Float32Array(count), given = new Float32Array(points), all = new Float32Array(points), pull = new Float32Array(near.length);
  for (let s = 0; s < count * 3; s++) lists[fill[corners[s]!]!++] = s;
  for (let s = 0; s < count; s++) weights[s] = areas[s]! * trust(from + s);
  for (const p of rows) {
    let area = 0, sum = 0;
    for (let i = ends[p]!; i < ends[p + 1]!; i++) { const s = lists[i]!, k = Math.floor(s / 3), share = shares[s]!; area += areas[k]! * share; sum += weights[k]! * share * share; }
    given[p] = area * Math.max(1e-3, OWN * trust(p));
    for (let i = starts[p]!; i < starts[p + 1]!; i++) {
      const q = near[i]!, alike = Math.max(0, facing[p * 3]! * facing[q * 3]! + facing[p * 3 + 1]! * facing[q * 3 + 1]! + facing[p * 3 + 2]! * facing[q * 3 + 2]!);
      sum += pull[i] = area * EVEN * alike ** 4 / (starts[p + 1]! - starts[p]!);
    }
    all[p] = sum + given[p]!;
  }
  // The same lists for the pairs of faces each corner has a part in.
  const pairs = matters.length, begins = new Uint32Array(points + 1), bent = new Float32Array(pairs), stiff = matters.map((m) => m * SMOOTH);
  for (let e = 0; e < pairs * 4; e++) begins[hinges[e]! + 1]!++;
  for (let p = 0; p < points; p++) begins[p + 1]! += begins[p]!;
  const joints = new Uint32Array(pairs * 4), next = begins.slice();
  for (let e = 0; e < pairs * 4; e++) { const p = hinges[e]!; joints[next[p]!++] = e; all[p]! += stiff[e >> 2]! * bends[e]! ** 2; }
  const now = new Float32Array(points), own = new Float32Array(points), low = new Float32Array(points), high = new Float32Array(points), shown = new Float32Array(count);
  for (let part = 0; part < parts; part++) {
    for (let p = 0; p < points; p++) now[p] = own[p] = light[p * parts + part]!;
    for (const p of rows) {
      let least = trust(p) > 0.5 ? own[p]! : Infinity, most = trust(p) > 0.5 ? own[p]! : -Infinity;
      for (let i = ends[p]!; i < ends[p + 1]!; i++) { const k = Math.floor(lists[i]! / 3); if (weights[k]! < areas[k]! * 0.5) continue; const v = light[(from + k) * parts + part]!; if (v < least) least = v; if (v > most) most = v; }
      low[p] = least === Infinity ? own[p]! : least; high[p] = most === -Infinity ? own[p]! : most;
    }
    for (let s = 0; s < count; s++) shown[s] = now[corners[s * 3]!]! * shares[s * 3]! + now[corners[s * 3 + 1]!]! * shares[s * 3 + 1]! + now[corners[s * 3 + 2]!]! * shares[s * 3 + 2]!;
    for (let h = 0; h < pairs; h++) bent[h] = now[hinges[h * 4]!]! * bends[h * 4]! + now[hinges[h * 4 + 1]!]! * bends[h * 4 + 1]! + now[hinges[h * 4 + 2]!]! * bends[h * 4 + 2]! + now[hinges[h * 4 + 3]!]! * bends[h * 4 + 3]!;
    for (let round = 0; round < ROUNDS; round++) for (const p of rows) {
      const before = now[p]!;
      let sum = given[p]! * own[p]!;
      for (let i = ends[p]!; i < ends[p + 1]!; i++) { const s = lists[i]!, k = Math.floor(s / 3), share = shares[s]!; sum += weights[k]! * share * (light[(from + k) * parts + part]! - shown[k]! + share * before); }
      for (let i = starts[p]!; i < starts[p + 1]!; i++) sum += pull[i]! * now[near[i]!]!;
      for (let i = begins[p]!; i < begins[p + 1]!; i++) { const e = joints[i]!, h = e >> 2, bend = bends[e]!; sum -= stiff[h]! * bend * (bent[h]! - bend * before); }
      const value = Math.min(high[p]!, Math.max(low[p]!, sum / all[p]!)), change = value - before;
      if (change === 0) continue;
      now[p] = value;
      for (let i = begins[p]!; i < begins[p + 1]!; i++) { const e = joints[i]!; bent[e >> 2]! += change * bends[e]!; }
      for (let i = ends[p]!; i < ends[p + 1]!; i++) { const s = lists[i]!; shown[Math.floor(s / 3)]! += change * shares[s]!; }
    }
    for (const p of rows) light[p * parts + part] = now[p]!;
  }
}
