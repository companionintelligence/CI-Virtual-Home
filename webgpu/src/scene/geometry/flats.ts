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
const UNLIT: ReadonlySet<BatchKind> = new Set(['glass', 'frosted', 'mist', 'mirror', 'flame', 'lens', 'led', 'cove', 'screen', 'milky']);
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

/** Counts numbers in the order in which they come, each once. Those that name corners and edges are too large for the engine's own maps to find quickly. */
class Counted {
  count = 0;
  private keys = new Float64Array(512);
  private slots = new Int32Array(1024).fill(-1);

  private slot(key: number): number {
    const { keys, slots } = this, mask = slots.length - 1, mixed = Math.imul((key | 0) ^ Math.imul((key / 4294967296) | 0, 0x9e3779b1), 0x85ebca6b);
    let s = (mixed ^ (mixed >>> 15)) & mask;
    for (let k = slots[s]!; k >= 0 && keys[k] !== key; k = slots[s]!) s = (s + 1) & mask;
    return s;
  }
  /** Which one it is. For a number that has not come before that is the count so far. */
  of(key: number): number {
    const s = this.slot(key), known = this.slots[s]!;
    if (known >= 0) return known;
    const k = this.slots[s] = this.count++;
    this.keys[k] = key;
    if (this.count === this.keys.length) {
      const keys = new Float64Array(this.count * 2);
      keys.set(this.keys); this.keys = keys; this.slots = new Int32Array(this.count * 4).fill(-1);
      for (let o = 0; o < this.count; o++) this.slots[this.slot(keys[o]!)] = o;
    }
    return k;
  }
}

/** The flat parts with a long edge among the triangles without a chart. */
function flatsOf({ charts, indices, positions, normals, indexCount }: Batch, inside: boolean): Flat[] {
  // The first index of each such triangle, and its plane: where it faces, how far it lies from the middle, and its size.
  const starts: number[] = [], planes: number[] = [], last = inside ? OPEN_CHART : OPEN_CHART - 1, slim = inside ? SLIM : SLIM_OUTSIDE;
  for (let i = 0; i < indexCount; i += 3) {
    const p = indices[i]!, q = indices[i + 1]!, r = indices[i + 2]!, px = positions[p * 3]!, py = positions[p * 3 + 1]!, pz = positions[p * 3 + 2]!;
    if (charts[p]! > last || Math.abs(px) > RANGE || Math.abs(pz) > RANGE) continue;
    const ax = positions[q * 3]! - px, ay = positions[q * 3 + 1]! - py, az = positions[q * 3 + 2]! - pz, bx = positions[r * 3]! - px, by = positions[r * 3 + 1]! - py, bz = positions[r * 3 + 2]! - pz, cx = bx - ax, cy = by - ay, cz = bz - az;
    if (Math.max(ax * ax + ay * ay + az * az, bx * bx + by * by + bz * bz, cx * cx + cy * cy + cz * cz) < LONG * LONG) continue;
    const x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, size = Math.sqrt(x * x + y * y + z * z), level = (v: number): boolean => normals[v * 4]! * x + normals[v * 4 + 1]! * y + normals[v * 4 + 2]! * z > FLAT * 32767 * size;
    if (size > 1e-6 && level(p) && level(q) && level(r)) { starts.push(i); planes.push(x / size, y / size, z / size, (px * x + py * y + pz * z) / size, size / 2); }
  }
  const count = starts.length;
  if (count === 0) return [];
  const sizeOf = (f: number): number => planes[f * 5 + 4]!, facing = (f: number): Vec3 => [planes[f * 5]!, planes[f * 5 + 1]!, planes[f * 5 + 2]!];
  const level = (f: number, g: number): boolean => planes[f * 5]! * planes[g * 5]! + planes[f * 5 + 1]! * planes[g * 5 + 1]! + planes[f * 5 + 2]! * planes[g * 5 + 2]! > 0.9999 && Math.abs(planes[f * 5 + 3]! - planes[g * 5 + 3]!) < 1e-3;

  // Triangles in one plane that share an edge belong together. Corners at the same place count as one.
  const spots = new Counted(), at: number[] = [], place = (k: number): Vec3 => [at[k * 3]!, at[k * 3 + 1]!, at[k * 3 + 2]!];
  const spot = (v: number): number => {
    const x = positions[v * 3]!, y = positions[v * 3 + 1]!, z = positions[v * 3 + 2]!, met = spots.count, k = spots.of(((Math.round(x * 500) + 65536) * 131072 + Math.round(y * 500) + 65536) * 131072 + Math.round(z * 500) + 65536);
    if (k === met) at.push(x, y, z);
    return k;
  };
  // The two ends of each edge, how long it is, and the sides that lie on it: the first and the last of them, and which comes after each. Face `f` has the sides 3 f to 3 f + 2.
  const edges = new Counted(), ends: number[] = [], long: number[] = [], sides = new Int32Array(count * 3), heads: number[] = [], tails: number[] = [], next = new Int32Array(count * 3).fill(-1);
  const join = (side: number, a: number, b: number): void => {
    const met = edges.count, e = sides[side] = edges.of(Math.min(a, b) * 2 ** 24 + Math.max(a, b));
    if (e === met) { ends.push(a, b); long.push(length(subtract(place(b), place(a)))); heads.push(side); } else next[tails[e]!] = side;
    tails[e] = side;
  };
  for (let f = 0; f < count; f++) { const i = starts[f]!, p = spot(indices[i]!), q = spot(indices[i + 1]!), r = spot(indices[i + 2]!); join(f * 3, p, q); join(f * 3 + 1, q, r); join(f * 3 + 2, r, p); }
  const joined = Int32Array.from({ length: count }, (_, f) => f), root = (f: number): number => { while (joined[f] !== f) f = joined[f] = joined[joined[f]!]!; return f; }, faceOf = (side: number): number => (side / 3) | 0;
  for (const head of heads) for (let s = next[head]!, first = faceOf(head); s >= 0; s = next[s]!) if (level(first, faceOf(s))) joined[root(faceOf(s))] = root(first);
  const parts: number[][] = [], partOf = new Int32Array(count).fill(-1);
  for (let f = 0; f < count; f++) { const r = root(f); if (partOf[r]! < 0) partOf[r] = parts.push([]) - 1; parts[partOf[r]!]!.push(f); }

  const taken = new Uint32Array(count), told = new Uint32Array(spots.count);
  let round = 0;
  /** What a chart over a part would be, with one more triangle or without, and what share of it the part fills. */
  const measure = (part: readonly number[], more = -1): { box: Flat['box']; u: Vec3; v: Vec3; full: number } => {
    // A chart lies along the longest edge of the outline.
    const normal = facing(part[0]!), mine = ++round, all = part.length + (more < 0 ? 0 : 1);
    let most = 0, longest = -1, size = 0;
    for (const f of part) taken[f] = mine;
    if (more >= 0) taken[more] = mine;
    for (let k = 0; k < all; k++) {
      const f = k < part.length ? part[k]! : more;
      size += sizeOf(f);
      for (let side = f * 3; side < f * 3 + 3; side++) {
        const e = sides[side]!;
        if (!(long[e]! > most)) continue;
        let inner = false;
        for (let s = heads[e]!; s >= 0; s = next[s]!) if (faceOf(s) !== f && taken[faceOf(s)] === mine) inner = true;
        if (!inner) { most = long[e]!; longest = e; }
      }
    }
    const along: Vec3 = longest < 0 ? [1, 0, 0] : subtract(place(ends[longest * 2 + 1]!), place(ends[longest * 2]!)), u = unit(subtract(along, scale(normal, dot(along, normal)))), v = cross(normal, u);
    let u0 = Infinity, v0 = Infinity, u1 = -Infinity, v1 = -Infinity;
    // Every corner once.
    for (let k = 0; k < all; k++) for (let f = k < part.length ? part[k]! : more, side = f * 6; side < f * 6 + 6; side++) {
      const s = ends[sides[side >> 1]! * 2 + (side & 1)]!;
      if (told[s] === mine) continue;
      told[s] = mine;
      const px = at[s * 3]!, py = at[s * 3 + 1]!, pz = at[s * 3 + 2]!, x = px * u[0] + py * u[1] + pz * u[2], y = px * v[0] + py * v[1] + pz * v[2];
      if (x < u0) u0 = x; if (x > u1) u1 = x; if (y < v0) v0 = y; if (y > v1) v1 = y;
    }
    return { box: [u0, v0, u1 - u0, v1 - v0], u, v, full: size / ((u1 - u0) * (v1 - v0)) };
  };
  const flats: Flat[] = [], keep = (part: readonly number[], { box, u, v }: ReturnType<typeof measure>, least = slim): void => { if (Math.max(box[2], box[3]) >= LONG && Math.min(box[2], box[3]) >= least) flats.push({ faces: part.map((f) => starts[f]!), normal: facing(part[0]!), u, v, box }); };
  for (const part of parts) {
    const whole = measure(part);
    if (part.length <= 2 || whole.full >= FULL) { keep(part, whole); continue; }
    // A curved path or a frame comes apart into pieces that each fill their chart: triangle by triangle, the one beside it that makes the fullest piece goes along.
    const left = new Set(part), broad = part.reduce((sum, f) => sum + sizeOf(f), 0) > BROAD;
    for (const f of part) {
      if (!left.delete(f)) continue;
      const piece = [f];
      let best = measure(piece);
      while (piece.length < MOST_FACES) {
        let more = -1, most = 0, union = best;
        for (const p of piece) for (let side = p * 3; side < p * 3 + 3; side++) for (let s = heads[sides[side]!]!; s >= 0; s = next[s]!) {
          const g = faceOf(s);
          if (!left.has(g) || !level(p, g)) continue;
          const both = measure(piece, g);
          if (both.full > most) { most = both.full; union = both; more = g; }
        }
        if (more < 0 || (most <= best.full && most < PIECE)) break;
        left.delete(more); piece.push(more); best = union;
      }
      keep(piece, best, broad ? SLIM : slim);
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
