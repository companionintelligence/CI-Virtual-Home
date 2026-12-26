import type { Rect } from '../schema/HomeSpec';
import { add, cross, dot, length, OPEN_CHART, scale, subtract, unit, type Batch, type BatchKind, type MeshBuilder, type Vec3, type Zone } from './MeshBuilder';

/** Metres. Along a longer edge, light changes more than its two ends can tell. */
const LONG = 0.4;
/** Narrower strips do without, and in the even light outdoors everything but large faces. */
const SLIM = 0.02, SLIM_OUTSIDE = 0.3;
/** Share of its chart that a part has to fill to stay whole. A border around something comes apart into its sides. */
const FULL = 0.4;
/** The same for the pieces it comes apart into, and the most triangles of one. In a part of more square metres than `BROAD` no piece goes without a chart: light would change along its edge. */
const PIECE = 0.6, MOST_FACES = 64, BROAD = 2;
/** Cosine between a face and the normals at its corners from which on it is flat. */
const FLAT = 0.998;
/** What shines, mirrors or is looked through shows little of the light that falls on it. */
const UNLIT: ReadonlySet<BatchKind> = new Set(['glass', 'frosted', 'mirror', 'flame', 'lens', 'led', 'cove', 'screen']);
/** Metres from the middle within which places are told apart. */
const RANGE = 130;
/** A corner's own shade when nothing stands around it. */
const UNSHADED = -256;

interface Flat { /** First index of each of its triangles. */ faces: number[]; normal: Vec3; u: Vec3; v: Vec3; /** Its lower corner and its size along u and v. */ box: readonly [u0: number, v0: number, wide: number, tall: number] }

/**
 * Gives a chart to the large flat parts of things that are shaded by their corners: tops of tables, skirting boards, sides of cupboards. What was built with no
 * shade at all is then shaded by its corners too: fences, trim and gutters on the home's own `lot` as well as things in its rooms. Farther out that is how the street and
 * the houses next door are told from the home.
 */
export function chartFlats(b: MeshBuilder, rooms: readonly { id: Zone; indoor: boolean }[], lot: Rect | null = null): void {
  const indoor = new Map(rooms.map((r) => [r.id, r.indoor]));
  for (const batch of b.batches.values()) {
    const inside = indoor.get(batch.zone);
    if (inside === undefined || UNLIT.has(batch.kind)) continue;
    if (!inside && lot) claim(batch, lot);
    const flats = flatsOf(batch, inside), uses = new Uint32Array(flats.length > 0 ? batch.vertices : 0);
    if (flats.length > 0) for (let i = 0; i < batch.indexCount; i++) uses[batch.indices[i]!]!++;
    for (const flat of flats) lay(b, batch, flat, uses);
    if (inside) for (let v = 0; v < batch.vertices; v++) if (batch.charts[v] === OPEN_CHART) batch.charts[v] = UNSHADED;
  }
}

/** Metres that a fence on the edge of a lot may stand over it. */
const OVER_EDGE = 0.15;

/** Has parts without any shade shaded by their corners if they stand on the lot as a whole. A part that reaches out of it belongs to what is next door. */
function claim({ charts, indices, positions, vertices, indexCount }: Batch, { x, z, w, d }: Rect): void {
  const own = new Uint8Array(vertices);
  let any = false;
  for (let v = 0; v < vertices; v++) if (charts[v] === OPEN_CHART) { const px = positions[v * 3]!, pz = positions[v * 3 + 2]!; if (px > x - OVER_EDGE && px < x + w + OVER_EDGE && pz > z - OVER_EDGE && pz < z + d + OVER_EDGE) { own[v] = 1; any = true; } }
  if (!any) return;
  // A triangle takes its light from one place, so what one corner gives up, all give up.
  for (let changed = true; changed;) {
    changed = false;
    for (let i = 0; i < indexCount; i += 3) { const p = indices[i]!, q = indices[i + 1]!, r = indices[i + 2]!, all = own[p]! + own[q]! + own[r]!; if (all === 1 || all === 2) { own[p] = own[q] = own[r] = 0; changed = true; } }
  }
  for (let v = 0; v < vertices; v++) if (own[v]) charts[v] = UNSHADED;
}

/** The flat parts with a long edge among the triangles without a chart. */
function flatsOf({ charts, indices, positions, normals, indexCount }: Batch, inside: boolean): Flat[] {
  const faces: { at: number; normal: Vec3; far: number; size: number }[] = [], last = inside ? OPEN_CHART : OPEN_CHART - 1, slim = inside ? SLIM : SLIM_OUTSIDE;
  for (let i = 0; i < indexCount; i += 3) {
    const p = indices[i]!, q = indices[i + 1]!, r = indices[i + 2]!;
    if (charts[p]! > last || Math.abs(positions[p * 3]!) > RANGE || Math.abs(positions[p * 3 + 2]!) > RANGE) continue;
    const ax = positions[q * 3]! - positions[p * 3]!, ay = positions[q * 3 + 1]! - positions[p * 3 + 1]!, az = positions[q * 3 + 2]! - positions[p * 3 + 2]!, bx = positions[r * 3]! - positions[p * 3]!, by = positions[r * 3 + 1]! - positions[p * 3 + 1]!, bz = positions[r * 3 + 2]! - positions[p * 3 + 2]!, cx = bx - ax, cy = by - ay, cz = bz - az;
    if (Math.max(ax * ax + ay * ay + az * az, bx * bx + by * by + bz * bz, cx * cx + cy * cy + cz * cz) < LONG * LONG) continue;
    const x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, size = Math.sqrt(x * x + y * y + z * z), level = (v: number): boolean => normals[v * 4]! * x + normals[v * 4 + 1]! * y + normals[v * 4 + 2]! * z > FLAT * 32767 * size;
    if (size > 1e-6 && level(p) && level(q) && level(r)) faces.push({ at: i, normal: [x / size, y / size, z / size], far: (positions[p * 3]! * x + positions[p * 3 + 1]! * y + positions[p * 3 + 2]! * z) / size, size: size / 2 });
  }
  if (faces.length === 0) return [];

  // Triangles in one plane that share an edge belong together. Corners at the same place count as one.
  const spots = new Map<number, number>(), at: Vec3[] = [], joined = faces.map((_, f) => f), root = (f: number): number => { while (joined[f] !== f) f = joined[f] = joined[joined[f]!]!; return f; };
  const spot = (v: number): number => {
    const [x, y, z] = [0, 1, 2].map((k) => positions[v * 3 + k]!) as unknown as Vec3, key = ((Math.round(x * 500) + 65536) * 131072 + Math.round(y * 500) + 65536) * 131072 + Math.round(z * 500) + 65536, known = spots.get(key) ?? at.push([x, y, z]) - 1;
    spots.set(key, known);
    return known;
  };
  const edges = new Map<number, { a: number; b: number; long: number; faces: number[] }>(), sides = faces.map(({ at: i }, f) => {
    const s = [spot(indices[i]!), spot(indices[i + 1]!), spot(indices[i + 2]!)];
    return s.map((a, k) => { const b = s[(k + 1) % 3]!, key = Math.min(a, b) * 2 ** 24 + Math.max(a, b); let edge = edges.get(key); if (edge) edge.faces.push(f); else edges.set(key, edge = { a, b, long: length(subtract(at[b]!, at[a]!)), faces: [f] }); return edge; });
  });
  const level = (f: number, g: number): boolean => dot(faces[f]!.normal, faces[g]!.normal) > 0.9999 && Math.abs(faces[f]!.far - faces[g]!.far) < 1e-3;
  for (const { faces: [first, ...rest] } of edges.values()) for (const f of rest) if (level(first!, f)) joined[root(f)] = root(first!);
  const parts = new Map<number, number[]>();
  faces.forEach((_, f) => { const r = root(f), part = parts.get(r); if (part) part.push(f); else parts.set(r, [f]); });

  const flats: Flat[] = [], measure = (part: readonly number[]): { flat: Flat; full: number } => {
    // A chart lies along the longest edge of the outline.
    const { normal } = faces[part[0]!]!, mine = new Set(part);
    let most = 0, along: Vec3 = [1, 0, 0];
    for (const f of part) for (const { a, b, long, faces: list } of sides[f]!) if (long > most && !list.some((g) => g !== f && mine.has(g))) { most = long; along = subtract(at[b]!, at[a]!); }
    const u = unit(subtract(along, scale(normal, dot(along, normal)))), v = cross(normal, u);
    let u0 = Infinity, v0 = Infinity, u1 = -Infinity, v1 = -Infinity;
    for (const f of part) for (const { a, b } of sides[f]!) for (const s of [a, b]) { const p = at[s]!, x = dot(p, u), y = dot(p, v); u0 = Math.min(u0, x); u1 = Math.max(u1, x); v0 = Math.min(v0, y); v1 = Math.max(v1, y); }
    return { flat: { faces: part.map((f) => faces[f]!.at), normal, u, v, box: [u0, v0, u1 - u0, v1 - v0] }, full: part.reduce((sum, f) => sum + faces[f]!.size, 0) / ((u1 - u0) * (v1 - v0)) };
  };
  const keep = ({ flat }: { flat: Flat }, least = slim): void => { const [, , wide, tall] = flat.box; if (Math.max(wide, tall) >= LONG && Math.min(wide, tall) >= least) flats.push(flat); };
  for (const part of parts.values()) {
    const whole = measure(part);
    if (part.length <= 2 || whole.full >= FULL) { keep(whole); continue; }
    // A curved path or a frame comes apart into pieces that each fill their chart: triangle by triangle, the one beside it that makes the fullest piece goes along.
    const left = new Set(part), broad = part.reduce((sum, f) => sum + faces[f]!.size, 0) > BROAD;
    for (const f of part) {
      if (!left.delete(f)) continue;
      const piece = [f];
      let best = measure(piece);
      while (piece.length < MOST_FACES) {
        let next = -1, most = 0, union = best;
        for (const p of piece) for (const { faces: list } of sides[p]!) for (const g of list) {
          if (!left.has(g) || !level(p, g)) continue;
          const both = measure([...piece, g]);
          if (both.full > most) { most = both.full; union = both; next = g; }
        }
        if (next < 0 || (most <= best.full && most < PIECE)) break;
        left.delete(next); piece.push(next); best = union;
      }
      keep(best, broad ? SLIM : slim);
    }
  }
  return flats;
}

function lay(b: MeshBuilder, batch: Batch, { faces, normal, u, v, box: [u0, v0, wide, tall] }: Flat, uses: Uint32Array): void {
  const corners = faces.flatMap((i) => [i, i + 1, i + 2]), own = new Map<number, number>(), made = new Map<number, number>(), place = (p: number): Vec3 => [batch.positions[p * 3]!, batch.positions[p * 3 + 1]!, batch.positions[p * 3 + 2]!];
  for (const i of corners) { const p = batch.indices[i]!; own.set(p, (own.get(p) ?? 0) + 1); }
  let shade = 0;
  for (const p of own.keys()) shade += (batch.charts[p]! < 0 ? -1 - batch.charts[p]! : 255) / own.size;
  const chart = b.charts.push({ zone: batch.zone, origin: add(scale(normal, dot(place(batch.indices[faces[0]!]!), normal)), add(scale(u, u0), scale(v, v0))), du: scale(u, wide), dv: scale(v, tall), normal, shade }) - 1;
  for (const [p, count] of own) {
    const at = place(p), s = Math.min(1, Math.max(0, (dot(at, u) - u0) / wide)), t = Math.min(1, Math.max(0, (dot(at, v) - v0) / tall));
    if (count === uses[p]) { batch.charts[p] = chart; batch.chartUvs[p * 2] = s; batch.chartUvs[p * 2 + 1] = t; continue; }
    // A corner that rounded parts beside it use too stays theirs.
    const { normals, tangents, uvs, tints } = batch, n = (k: number): number => normals[p * 4 + k]! / 32767, along = (k: number): number => tangents[p * 4 + k]! / 127;
    uses[p]! -= count;
    const copy = batch.vertex(...at, n(0), n(1), n(2), along(0), along(1), along(2), along(3) < 0 ? -1 : 1, uvs[p * 2]!, uvs[p * 2 + 1]!, tints[p]!, chart, s, t);
    batch.normals[copy * 4 + 3] = normals[p * 4 + 3]!;
    batch.twins.push(copy, p);
    made.set(p, copy);
  }
  if (made.size > 0) for (const i of corners) batch.indices[i] = made.get(batch.indices[i]!) ?? batch.indices[i]!;
}
