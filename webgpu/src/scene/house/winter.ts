import { PART, type Batch, type Part, type Vec3 } from '../geometry/MeshBuilder';
import { createGround } from '../terrain';
import { distanceToOutline } from '../landscape/outline';
import { sunAt } from '../atmosphere';
import { speciesFor, speciesInfo } from '../foliage/species';
import { PlaneNoise } from '../noise';
import type { LotPlan, WinterPlan } from '../plan';
import type { House } from './context';
import type { Winter } from './types';
import { SKY } from './sky';

/** Metres from one place of the map to the next, how far it reaches past the lot, and how many places it may have along a side. */
const STEP = 0.06, AROUND = 1.5, MOST = 1100;
/** The map that shaders read is coarser. */
const COARSE = 4;
/** Lower than any ground. */
const BELOW = -1000;
/** What lies this close under the open sky is what the sky sees. */
const CLOSE = 0.08;
/** Metres over a slab from which on an edge above it lets snow drift in. */
const HIGH = 1.2;
/** What is laid in one piece longer than this, such as the deck of a porch, keeps clear under its roof. */
const STONE = 2;
/** Steeper than this nothing stays: the least share of `up` in the normal. */
const STEEP = 0.4;
/** Metres: snow thinner than this is only a color. */
const THIN = 0.006;
/** Triangles of the snow on the ground, before they are parted where its depth changes. */
const GROUND_STEP = 0.75;
/** Metres above the ground, on average, up to which something lies on it as paving does: its snow is part of the snow on the ground. */
const LIES = 0.1;
/** Metres to which edges are parted where snow ends: around the hole under garden steps, and where it lies too thin to be seen as a coat. */
const HEM = 0.12;
const GOLDEN = 2.399963;
const ease = (a: number, b: number, v: number): number => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

/** A height for every place, seen from above. */
interface Tops { x: number; z: number; step: number; w: number; h: number; y: Float32Array }
const at = ({ x, z, step, w, h, y }: Tops, px: number, pz: number): number => { const i = Math.floor((px - x) / step), j = Math.floor((pz - z) / step); return i < 0 || j < 0 || i >= w || j >= h ? BELOW : y[j * w + i]!; };

/** The flat top of a piece of clipped hedge. Plants are grown elsewhere; here they are only what snow lies on. */
type Quad = readonly [Vec3, Vec3, Vec3, Vec3];
const hedgesOf = (house: House, ground: (x: number, z: number) => number): Quad[] => house.plants.filter((plant) => plant.species === 'hedge').map(({ x, y, z, turn, height, spread = 1 }): Quad => {
  const a = turn * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), long = 0.262, wide = 0.35 * spread - 0.035, top = (y ?? ground(x, z)) + height - 0.045, corner = (u: number, v: number): Vec3 => [x + c * u + s * v, top, z - s * u + c * v];
  return [corner(-long, -wide), corner(-long, wide), corner(long, wide), corner(long, -wide)];
});

/** What the sky sees of the lot: its ground, and the highest thing over each place. */
function topsOf(house: House, ground: (x: number, z: number) => number, hedges: readonly Quad[]): Tops {
  const { w: lw, d: ld } = house.spec.lot, step = Math.max(STEP, (Math.max(lw, ld) + 2 * AROUND) / MOST), x = -lw / 2 - AROUND, z = -ld / 2 - AROUND, w = Math.ceil((lw + 2 * AROUND) / step), h = Math.ceil((ld + 2 * AROUND) / step), y = new Float32Array(w * h);
  // The ground is smooth: every fourth place is enough, with what lies between them, or a bank would be a stair on which every other step passes for something built.
  const n = 4, gw = Math.ceil(w / n) + 1, coarse = Float32Array.from({ length: gw * (Math.ceil(h / n) + 1) }, (_, i) => ground(x + (i % gw * n + 0.5) * step, z + (Math.floor(i / gw) * n + 0.5) * step));
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = Math.floor(j / n) * gw + Math.floor(i / n), u = i % n / n, v = j % n / n, below = k + gw < coarse.length ? k + gw : k; y[j * w + i] = (coarse[k]! * (1 - u) + coarse[k + 1]! * u) * (1 - v) + (coarse[below]! * (1 - u) + coarse[below + 1]! * u) * v; }
  const clipped = { kind: 'surface', positions: hedges.flat(2), indices: hedges.flatMap((_, i) => [0, 1, 2, 0, 2, 3].map((k) => i * 4 + k)), indexCount: hedges.length * 6 };
  for (const { kind, positions: p, indices, indexCount } of [...house.b.batches.values(), clipped]) {
    if (kind === 'flame' || kind === 'glow' || kind === 'lens') continue;
    for (let t = 0; t < indexCount; t += 3) {
      const a = indices[t]! * 3, b = indices[t + 1]! * 3, c = indices[t + 2]! * 3, ax = p[a]!, az = p[a + 2]!, bx = p[b]!, bz = p[b + 2]!, cx = p[c]!, cz = p[c + 2]!, area = (bx - ax) * (cz - az) - (bz - az) * (cx - ax);
      if (Math.abs(area) < 1e-7) continue;
      const i0 = Math.max(0, Math.floor((Math.min(ax, bx, cx) - x) / step)), i1 = Math.min(w - 1, Math.floor((Math.max(ax, bx, cx) - x) / step)), j0 = Math.max(0, Math.floor((Math.min(az, bz, cz) - z) / step)), j1 = Math.min(h - 1, Math.floor((Math.max(az, bz, cz) - z) / step)), slim = i1 - i0 < 2 || j1 - j0 < 2;
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const px = x + (i + 0.5) * step, pz = z + (j + 0.5) * step;
        let u = ((px - ax) * (cz - az) - (pz - az) * (cx - ax)) / area, v = ((bx - ax) * (pz - az) - (bz - az) * (px - ax)) / area;
        // What is as narrow as a place of the map still hides what lies under it.
        if (u < 0 || v < 0 || u + v > 1) { if (!slim) continue; u = Math.min(1, Math.max(0, u)); v = Math.min(1 - u, Math.max(0, v)); }
        const top = p[a + 1]! + (p[b + 1]! - p[a + 1]!) * u + (p[c + 1]! - p[a + 1]!) * v, k = j * w + i;
        if (top > y[k]!) y[k] = top;
      }
    }
  }
  return { x, z, step, w, h, y };
}

/** Where feet have trodden, 0 to 1. */
function treadOf(house: House, { trodden = [] }: Winter, ragged: PlaneNoise, ground: (x: number, z: number) => number): Depth {
  const ways = [...house.trodden.map((outline) => ({ outline, line: false })), ...trodden.map((outline) => ({ outline, line: true }))].map(({ outline, line }) => { const xs = outline.map((p) => p[0]), zs = outline.map((p) => p[1]); return { outline, line, x0: Math.min(...xs) - 0.7, x1: Math.max(...xs) + 0.7, z0: Math.min(...zs) - 0.7, z1: Math.max(...zs) + 0.7 }; });
  return (x, y, z) => {
    // Not on the roof over a path.
    if (y - ground(x, z) > 1.4) return 0;
    let most = 0;
    const rough = (ragged.fbm(x * 2.6, z * 2.6, 2) - 0.5) * 0.36;
    for (const { outline, line, x0, x1, z0, z1 } of ways) {
      if (x < x0 || x > x1 || z < z0 || z > z1 || most === 1) continue;
      if (!line) { most = Math.max(most, ease(-0.02, 0.2, rough - distanceToOutline(outline, x, z))); continue; }
      let near = Infinity;
      for (let i = 1; i < outline.length; i++) { const [ax, az] = outline[i - 1]!, [bx, bz] = outline[i]!, dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); near = Math.min(near, Math.hypot(x - ax - dx * t, z - az - dz * t)); }
      most = Math.max(most, ease(0.42, 0.2, near - rough));
    }
    return most;
  };
}

/** One connected piece of surface that snow lies on. */
interface Patch { points: Vec3[]; triangles: number[]; part: Part }
const cross = (a: Vec3, b: Vec3, c: Vec3): Vec3 => { const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], u = c[0] - a[0], v = c[1] - a[1], w = c[2] - a[2]; return [y * w - z * v, z * u - x * w, x * v - y * u]; };
const apart = (a: Vec3, b: Vec3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** Everything outdoors that faces up under the open sky, in pieces that hang together. */
function patchesOf(house: House, tops: Tops, outdoors: (zone: string) => boolean): Patch[] {
  const out: Patch[] = [];
  for (const batch of [...house.b.batches.values()] as Batch[]) {
    const { kind, zone, positions: p, normals, indices, indexCount } = batch;
    if (kind !== 'surface' || !outdoors(zone)) continue;
    const welded = new Map<string, number>(), points: Vec3[] = [], parts: number[] = [], triangles: number[] = [], root: number[] = [], of = (i: number): number => { while (root[i] !== i) i = root[i] = root[root[i]!]!; return i; };
    const weld = (v: number): number => { const part = normals[v * 4 + 3]!, key = `${Math.round(p[v * 3]! * 500)},${Math.round(p[v * 3 + 1]! * 500)},${Math.round(p[v * 3 + 2]! * 500)},${part}`; let i = welded.get(key); if (i === undefined) { welded.set(key, i = points.length); points.push([p[v * 3]!, p[v * 3 + 1]!, p[v * 3 + 2]!]); parts.push(part); root.push(i); } return i; };
    for (let t = 0; t < indexCount; t += 3) {
      const v = [indices[t]!, indices[t + 1]!, indices[t + 2]!] as const, [a, b, c] = v.map((i): Vec3 => [p[i * 3]!, p[i * 3 + 1]!, p[i * 3 + 2]!]) as [Vec3, Vec3, Vec3], n = cross(a, b, c), long = Math.hypot(...n);
      if (long < 1e-7 || n[1] / long < STEEP || normals[v[0] * 4 + 3]! >= PART.building || long / Math.max(apart(a, b), apart(b, c), apart(c, a)) < 0.003) continue;
      const seen = (x: number, y: number, z: number): boolean => at(tops, x, z) < y + CLOSE, mx = (a[0] + b[0] + c[0]) / 3, my = (a[1] + b[1] + c[1]) / 3, mz = (a[2] + b[2] + c[2]) / 3;
      // The wind carries snow in under a high edge. A slab that lies half under the eaves is made of large triangles: left out as a whole they would show as bare ones.
      const blown = (x: number, y: number, z: number): boolean => { if (at(tops, x, z) < y + HIGH) return false; for (let i = 0; i < 8; i++) if (seen(x + 0.75 * Math.cos(i * Math.PI / 4), y, z + 0.75 * Math.sin(i * Math.PI / 4))) return true; return false; };
      const spots = [[mx, my, mz] as const, ...[a, b, c].map((q) => [q[0] + (mx - q[0]) * 0.1, q[1], q[2] + (mz - q[2]) * 0.1] as const)];
      if (at(tops, mx, mz) === BELOW || !(spots.some((q) => seen(...q)) || (long > 0.02 && Math.max(apart(a, b), apart(b, c), apart(c, a)) < STONE && spots.some((q) => blown(...q))))) continue;
      const k = v.map(weld) as [number, number, number];
      if (k[0] === k[1] || k[1] === k[2] || k[2] === k[0]) continue;
      triangles.push(...k); root[of(k[0])] = of(k[1]); root[of(k[1])] = of(k[2]);
    }
    const found = new Map<number, Patch & { own: Map<number, number> }>();
    for (let t = 0; t < triangles.length; t += 3) {
      const r = of(triangles[t]!);
      let patch = found.get(r);
      if (!patch) { found.set(r, patch = { points: [], triangles: [], part: parts[r]! as Part, own: new Map() }); out.push(patch); }
      for (let k = 0; k < 3; k++) { const v = triangles[t + k]!; let i = patch.own.get(v); if (i === undefined) { patch.own.set(v, i = patch.points.length); patch.points.push(points[v]!); } patch.triangles.push(i); }
    }
  }
  return out;
}

/** Parts the edges of a mesh in the middle while `wanted` says so. Both triangles at an edge part it alike, so nothing gapes. */
function part(points: Vec3[], triangles: number[], wanted: (a: Vec3, b: Vec3) => boolean, rounds: number): number[] {
  for (let round = 0; round < rounds; round++) {
    const middles = new Map<number, number>(), next: number[] = [], middle = (i: number, j: number): number => {
      const key = Math.min(i, j) * 2 ** 26 + Math.max(i, j);
      let m = middles.get(key);
      if (m === undefined) { const a = points[i]!, b = points[j]!; m = wanted(a, b) ? points.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]) - 1 : -1; middles.set(key, m); }
      return m;
    };
    let changed = false;
    for (let t = 0; t < triangles.length; t += 3) {
      const [a, b, c] = [triangles[t]!, triangles[t + 1]!, triangles[t + 2]!], x = middle(a, b), y = middle(b, c), z = middle(c, a), count = (x >= 0 ? 1 : 0) + (y >= 0 ? 1 : 0) + (z >= 0 ? 1 : 0);
      changed ||= count > 0;
      if (count === 0) next.push(a, b, c);
      else if (count === 3) next.push(a, x, z, x, b, y, z, y, c, x, y, z);
      else {
        // Turned so that the first edge is parted, and with two of them the last is not.
        const [i, j, k, m, q] = count === 1 ? (x >= 0 ? [a, b, c, x, -1] : y >= 0 ? [b, c, a, y, -1] : [c, a, b, z, -1]) : z < 0 ? [a, b, c, x, y] : x < 0 ? [b, c, a, y, z] : [c, a, b, z, x];
        if (q! < 0) next.push(i!, m!, k!, m!, j!, k!); else next.push(m!, j!, q!, i!, m!, q!, i!, q!, k!);
      }
    }
    triangles = next;
    if (!changed) break;
  }
  return triangles;
}

/**
 * Lays snow on everything the open sky sees, and works out where it lies thin: under eaves and trees, and where people walk. It is geometry of its own, a coat with a round edge on
 * roofs, walls, steps, posts and rails and a field of it on the lawn, so that it has a thickness; what is farther off and what is too small only turns white. Returns what the shaders need to know.
 */
export function layWinter(house: House, land: LotPlan, winter: Winter): WinterPlan {
  const { snow = 0, frost = 0 } = winter, { b } = house, ground = createGround(land), drift = new PlaneNoise(land.seed + 71), hedges = hedgesOf(house, ground), tops = topsOf(house, ground, hedges), tread = treadOf(house, winter, drift, ground);
  const trees = house.plants.flatMap((plant) => { const species = speciesFor(plant.species), { kind, spread, height } = speciesInfo(species ?? 'viburnum'); return kind === 'tree' ? [{ x: plant.x, z: plant.z, wide: spread / 2 * (plant.spread ?? plant.height / height), foot: plant.y ?? ground(plant.x, plant.z), holds: plant.species.startsWith('bare-') ? 0.3 : 0.72 }] : []; });
  /** The share of the full depth that has fallen on a point, and what feet have left of it. */
  const fallen = (x: number, y: number, z: number): number => {
    let open = 0, beside = 0;
    // Close by anything higher covers the point; a little farther off only what stands well above it, as eaves do. A step or a deck beside it keeps no snow away.
    for (let i = 0; i < 12; i++) { const r = 0.4 * Math.sqrt((i + 0.5) / 12), a = i * GOLDEN; if (at(tops, x + r * Math.cos(a), z + r * Math.sin(a)) < y + CLOSE + (r < 0.13 ? r * 1.8 : 1.7)) open++; }
    // The wind carries some in under an edge, a little of it as far as the foot of a wall.
    if (open < 12) for (let i = 0; i < 16; i++) { const r = i < 8 ? 0.75 : 1.25; if (at(tops, x + r * Math.cos(i * Math.PI / 4), z + r * Math.sin(i * Math.PI / 4)) < y + 0.3) beside += i < 8 ? 1 : 0.6; }
    let share = Math.max(open / 12, Math.min(1, beside / 4) * 0.34);
    for (const { x: tx, z: tz, wide, foot, holds } of trees) if (y < foot + 2) { const far = Math.hypot(x - tx, z - tz) / wide; if (far < 1.1) share *= 1 - holds * ease(1.1, 0.55, far); }
    return share * (0.72 + 0.56 * drift.fbm(x / 1.7 + 3, z / 1.7, 3));
  }, lies: Depth = (x, y, z) => fallen(x, y, z) * (1 - 0.86 * tread(x, y, z));
  if (snow > 0) { layCoat(house, ground, tops, hedges, snow, lies, tread); layField(house, land, ground, tops, snow, lies, tread); }

  // What shaders read: how much lies there, how far it is trodden, the height of what the sky sees, and how much of a winter morning the place spends in the shade.
  const step = tops.step * COARSE, w = Math.floor(tops.w / COARSE), h = Math.floor(tops.h / COARSE), data = new Float32Array(w * h * 4);
  const suns = [8, 8.75, 9.5].map((hour) => { const [sx, sy, sz] = sunAt(hour).direction, flat = Math.hypot(sx, sz); return [sx / flat, sz / flat, sy / flat * 0.7] as const; });
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = tops.x + (i + 0.5) * step, z = tops.z + (j + 0.5) * step, o = (j * w + i) * 4, y = at(tops, x, z), rim = i === 0 || j === 0 || i === w - 1 || j === h - 1;
    let dark = 0, low = y;
    // The rail of a fence or the beam of a pergola covers no ground: what counts is the lowest thing the sky sees there.
    for (let v = 0; v < COARSE; v++) for (let u = 0; u < COARSE; u++) low = Math.min(low, tops.y[(j * COARSE + v) * tops.w + i * COARSE + u]!);
    // Past its rim the map repeats its last row, which therefore says that all is open.
    if (!rim) for (const [sx, sz, rise] of suns) for (let r = 0.3; r < 26; r += 0.3 + r * 0.05) if (at(tops, x + sx * r, z + sz * r) > y + 0.05 + r * rise) { dark++; break; }
    data[o] = rim ? 1 : fallen(x, y, z); data[o + 1] = rim ? 0 : tread(x, y, z); data[o + 2] = rim ? BELOW : low; data[o + 3] = rim ? 0.25 : dark / suns.length;
  }
  b.part = 0;
  return { snow, frost, map: { x: tops.x, z: tops.z, step, w, h, data } };
}

const WHITE = { finish: 'stucco', color: '#eef0f3' } as const;
/** All snow takes its light from the open sky, as the land does. With the light of the garden that it lies in, an edge would show wherever one garden meets the next. */
const fresh = (b: House['b']): ReturnType<House['b']['batch']> => b.batch(SKY, WHITE, 'snow', false);
type Depth = (x: number, y: number, z: number) => number;

/** The coat on what is built. */
function layCoat(house: House, ground: (x: number, z: number) => number, tops: Tops, hedges: readonly Quad[], snow: number, lies: Depth, tread: Depth): void {
  const { b } = house, indoor = new Set(house.zones.filter((zone) => zone.indoor).map((zone) => zone.id)), was = b.part, small = b.small;
  for (const { points, triangles: whole, part: mark } of [...patchesOf(house, tops, (id) => !indoor.has(id)), ...hedges.map((quad): Patch => ({ points: [...quad], triangles: [0, 1, 2, 0, 2, 3], part: 0 }))]) {
    let area = 0;
    const count = new Map<number, number>(), keyOf = (i: number, j: number): number => i * 2 ** 26 + j;
    for (let t = 0; t < whole.length; t += 3) { area += Math.hypot(...cross(points[whole[t]!]!, points[whole[t + 1]!]!, points[whole[t + 2]!]!)) / 2; for (let k = 0; k < 3; k++) count.set(keyOf(whole[t + k]!, whole[t + (k + 1) % 3]!), 1); }
    let around = 0;
    for (const key of count.keys()) { const i = Math.floor(key / 2 ** 26), j = key % 2 ** 26; if (!count.has(keyOf(j, i))) around += apart(points[i]!, points[j]!); }
    // Twice the area over the outline is the width of a strip. On a narrow top snow heaps up no higher than it is wide.
    const wide = 2 * area / Math.max(1e-3, around);
    if (area < 0.0012 || wide < 0.011) continue;
    const full = Math.min(snow, wide * 0.85 + 0.004), deep = (p: Vec3): number => full * lies(p[0], p[1], p[2]);
    // Where the snow runs out it is parted down to a hand's breadth, or bare triangles would show on a slab under the eaves.
    const triangles = part(points, whole.slice(), (p, q) => { const long = apart(p, q); if (long > 0.15) { const bare = [0.02, 0.5, 0.98].map((t) => deep([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]) <= THIN * 1.6); if (bare[0] !== bare[1] || bare[1] !== bare[2]) return true; } if (long < 0.34) return false; if (long > 3.2) return true; const d = [0.03, 0.27, 0.5, 0.73, 0.97].map((t) => deep([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t])); return Math.max(...d) - Math.min(...d) > full * 0.34; }, 6);
    const few = Math.ceil(whole.length / 12), over = mark === PART.loose ? whole.filter((_, i) => i % few === 0).reduce((sum, i, _, all) => sum + (points[i]![1] - ground(points[i]![0], points[i]![2])) / all.length, 0) : Infinity;
    coat(house, tops, { points, triangles, part: over < LIES ? PART.ground : mark }, deep, tread, area < 0.06);
  }
  b.part = was; b.small = small;
}

/** One piece of it: the surface lifted by the depth of the snow, drawn in along the edges where it ends in the air, and round there. */
function coat({ b }: House, tops: Tops, { points, triangles, part: mark }: Patch, deep: (p: Vec3) => number, tread: Depth, small: boolean): void {
  const n = points.length, up = new Float64Array(n * 3), slim = new Float64Array(n).fill(Infinity), inward = new Float64Array(n * 3), rims = new Uint8Array(n), edges = new Map<number, number>(), open: [number, number][] = [], joins: [i: number, j: number, out: Vec3][] = [], keyOf = (i: number, j: number): number => i * 2 ** 26 + j;
  for (let t = 0; t < triangles.length; t += 3) {
    const v = [triangles[t]!, triangles[t + 1]!, triangles[t + 2]!] as const, [p, q, r] = v.map((i) => points[i]!) as [Vec3, Vec3, Vec3], c = cross(p, q, r), low = Math.hypot(...c) / Math.max(apart(p, q), apart(q, r), apart(r, p));
    for (let k = 0; k < 3; k++) { for (let a = 0; a < 3; a++) up[v[k]! * 3 + a]! += c[a]!; slim[v[k]!] = Math.min(slim[v[k]!]!, low); edges.set(keyOf(v[k]!, v[(k + 1) % 3]!), t); }
  }
  for (let i = 0; i < n; i++) { const l = Math.hypot(up[i * 3]!, up[i * 3 + 1]!, up[i * 3 + 2]!) || 1; for (let a = 0; a < 3; a++) up[i * 3 + a]! /= l; }
  for (const [key, t] of edges) {
    const i = Math.floor(key / 2 ** 26), j = key % 2 ** 26;
    if (edges.has(keyOf(j, i))) continue;
    const p = points[i]!, q = points[j]!, c = cross(points[triangles[t]!]!, points[triangles[t + 1]!]!, points[triangles[t + 2]!]!), l = Math.hypot(...c), e: Vec3 = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], s = Math.hypot(...e);
    // Into the surface, square to the edge.
    const into: Vec3 = [(c[1] * e[2] - c[2] * e[1]) / l / s, (c[2] * e[0] - c[0] * e[2]) / l / s, (c[0] * e[1] - c[1] * e[0]) / l / s], flat = Math.hypot(into[0], into[2]) || 1;
    // Beside it something goes on at the same height, or stands higher: there the snow runs on.
    const goes = [0.2, 0.5, 0.8].filter((f) => [0.045, 0.085].some((r) => at(tops, p[0] + e[0] * f - into[0] / flat * r, p[2] + e[2] * f - into[2] / flat * r) > p[1] + e[1] * f - 0.03 - r * Math.abs(into[1]) * 1.5)).length > 1;
    if (goes) { joins.push([i, j, [-into[0], -into[1], -into[2]]]); continue; }
    open.push([i, j]);
    for (const v of [i, j]) {
      if (rims[v]) { const d = inward[v * 3]! * into[0] + inward[v * 3 + 1]! * into[1] + inward[v * 3 + 2]! * into[2], k = 1 / Math.max(0.35, 1 + d); for (let a = 0; a < 3; a++) inward[v * 3 + a] = (inward[v * 3 + a]! + into[a]!) * k; } else inward.set(into, v * 3);
      rims[v] = 1;
    }
  }
  b.part = mark; b.small = small;
  const { batch, tint } = fresh(b), high = points.map(deep), put = (x: number, y: number, z: number, nx: number, ny: number, nz: number, thick: number, i: number): number => { const l = Math.hypot(nx, ny, nz) || 1, p = points[i]!; return batch.vertex(x, y, z, nx / l, ny / l, nz / l, 1, 0, 0, 1, thick, tread(p[0], p[1], p[2]), tint, -1 - 255, 0, 0); };
  const top = new Int32Array(n).fill(-1), foot = new Int32Array(n).fill(-1), side = new Int32Array(n).fill(-1);
  const lift = (i: number): number => {
    if (top[i]! >= 0) return top[i]!;
    const [x, y, z] = points[i]!, h = high[i]!, d = rims[i] ? Math.min(h * 0.8, slim[i]! * 0.36) : 0;
    return top[i] = put(x + inward[i * 3]! * d, y + inward[i * 3 + 1]! * d + h - THIN / 2, z + inward[i * 3 + 2]! * d, up[i * 3]! - inward[i * 3]! * (rims[i] ? 0.35 : 0), up[i * 3 + 1]!, up[i * 3 + 2]! - inward[i * 3 + 2]! * (rims[i] ? 0.35 : 0), h, i);
  };
  /** Slivers at the tip of a sharp corner may turn over; nobody would see them. */
  const face = (...v: [number, number, number]): void => {
    const [p, q, r] = v.map((i): Vec3 => [batch.positions[i * 3]!, batch.positions[i * 3 + 1]!, batch.positions[i * 3 + 2]!]) as [Vec3, Vec3, Vec3], c = cross(p, q, r);
    if (v.reduce((sum, i) => sum + c[0] * batch.normals[i * 4]! + c[1] * batch.normals[i * 4 + 1]! + c[2] * batch.normals[i * 4 + 2]!, 0) > 0) batch.triangle(...v);
  };
  for (let t = 0; t < triangles.length; t += 3) { const v = [triangles[t]!, triangles[t + 1]!, triangles[t + 2]!] as const; if (Math.max(high[v[0]]!, high[v[1]]!, high[v[2]]!) > THIN) face(lift(v[0]), lift(v[1]), lift(v[2])); }
  const low = (i: number): number => { if (foot[i]! >= 0) return foot[i]!; const [x, y, z] = points[i]!, u = inward[i * 3]!, w = inward[i * 3 + 2]!; return foot[i] = put(x - u * 0.004, y - 0.004, z - w * 0.004, -u, -0.15, -w, 0, i); };
  const belly = (i: number): number => { if (side[i]! >= 0) return side[i]!; const [x, y, z] = points[i]!, h = high[i]!, u = inward[i * 3]!, w = inward[i * 3 + 2]!, d = Math.min(h * 0.8, slim[i]! * 0.36) * 0.22 - Math.min(0.012, h * 0.16); return side[i] = put(x + u * d, y + h * 0.62, z + w * d, -u, 0.45, -w, h * 0.62, i); };
  for (const [i, j] of open) {
    if (Math.max(high[i]!, high[j]!) <= THIN) continue;
    const [a, c, e, g, k, m] = [low(i), low(j), belly(i), belly(j), lift(i), lift(j)];
    // The edge runs with the surface on its left, so outside is on its right.
    face(a, c, e); face(c, g, e); face(e, g, k); face(g, m, k);
  }
  // What goes on beside it may carry less, as a gutter does under its eave: the coat comes down to its bed there, or one would look in under it.
  for (const [i, j, [u, , w]] of joins) {
    if (Math.max(high[i]!, high[j]!) <= THIN) continue;
    const [a, c, e, g] = ([[i, 0], [j, 0], [i, 1], [j, 1]] as const).map(([v, t]) => { const [x, y, z] = points[v]!; return put(x, y + (t ? high[v]! - THIN / 2 : -0.004), z, u, t ? 0.7 : 0.1, w, high[v]! * t, v); }) as [number, number, number, number];
    face(a, c, e); face(c, g, e);
  }
}

/** The holes that the land has under garden steps and storeys, for snow that lies as if there were none. */
class Holes {
  private readonly all: readonly { outline: LotPlan['cuts'][number]['outline']; x0: number; x1: number; z0: number; z1: number }[];
  constructor({ cuts }: LotPlan, private readonly broken: (x: number, z: number) => number) {
    this.all = cuts.filter(({ bank, water }) => bank === 0 && !water).map(({ outline }) => { const xs = outline.map((p) => p[0]), zs = outline.map((p) => p[1]); return { outline, x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) }; });
  }

  /** Metres from a place to the edge of a hole, below 0 inside, and which way out is; null where none is as near as `near`. */
  private edge(x: number, z: number, near = 0): { away: number; u: number; v: number } | null {
    let away = near, hole: LotPlan['cuts'][number]['outline'] | null = null;
    // Where two of them overlap, the one that a place lies deeper in counts.
    for (const { outline, x0, x1, z0, z1 } of this.all) if (x > x0 - near && x < x1 + near && z > z0 - near && z < z1 + near) { const own = distanceToOutline(outline, x, z); if (own < away) { away = own; hole = outline; } }
    if (!hole) return null;
    const e = 0.01, u = distanceToOutline(hole, x + e, z) - distanceToOutline(hole, x - e, z), v = distanceToOutline(hole, x, z + e) - distanceToOutline(hole, x, z - e), l = Math.hypot(u, v) || 1;
    return { away, u: u / l, v: v / l };
  }

  has(x: number, z: number): boolean { return this.all.some(({ outline, x0, x1, z0, z1 }) => x > x0 && x < x1 && z > z0 && z < z1 && distanceToOutline(outline, x, z) < 0); }

  /** The height of the ground, and over a hole that of its edge next to a place. */
  readonly ground = (x: number, z: number): number => { for (let k = 0; k < 3; k++) { const own = this.edge(x, z); if (!own) break; x += own.u * (0.04 - own.away); z += own.v * (0.04 - own.away); } return this.broken(x, z); };

  /** A place this close to the edge of a hole lies on it, so that the snow ends in a line there. */
  drawn(x: number, z: number, near: number): [number, number] { const own = this.edge(x, z, near); return own && own.away > -near ? [x - own.u * own.away, z - own.v * own.away] : [x, z]; }
}

/** The snow on the ground of the lot. It runs up to the walls of garden steps as if the land had no hole under them. */
function layField(house: House, land: LotPlan, broken: (x: number, z: number) => number, tops: Tops, snow: number, lies: Depth, tread: Depth): void {
  const { w, d } = land, holes = new Holes(land, broken), { ground } = holes, inside = ([x, , z]: Vec3): boolean => holes.has(x, z);
  const nx = Math.ceil(w / GROUND_STEP), nz = Math.ceil(d / GROUND_STEP), points: Vec3[] = [], triangles: number[] = [], covered = (x: number, z: number): boolean => at(tops, x, z) > ground(x, z) + 0.6;
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = -w / 2 + w * i / nx, z = -d / 2 + d * j / nz; points.push([x, ground(x, z), z]); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, c = a + nx + 1; if ((i + j) % 2) triangles.push(a, c, a + 1, a + 1, c, c + 1); else triangles.push(a, c, c + 1, a, c + 1, a + 1); }
  const depth = (p: Vec3): number => snow * lies(p[0], p[1], p[2]) * ease(0, 0.3, Math.min(w / 2 - Math.abs(p[0]), d / 2 - Math.abs(p[2])) + 0.05);
  // What is built has a coat of its own, and nothing lies under a roof or where a cellar has been dug.
  // The map has the ground in the middle of each of its places: on a bank that is higher or lower than the ground here, which is not something built.
  const middle = (v: number, from: number): number => from + (Math.floor((v - from) / tops.step) + 0.5) * tops.step;
  const paved = (x: number, z: number): boolean => { const over = at(tops, x, z) - broken(middle(x, tops.x), middle(z, tops.z)); return over > 0.012 && over < 0.3; }, none = (p: Vec3): boolean => paved(p[0], p[2]) || (covered(p[0], p[2]) && depth(p) < snow * 0.06);
  const wide = (p: Vec3, q: Vec3): number => Math.hypot(p[0] - q[0], p[2] - q[2]);
  const even = part(points, triangles, (p, q) => {
    const long = wide(p, q);
    // Where it ends it is parted down to a hand's breadth: whole triangles would leave teeth in the snow and in its shadow.
    if (long > 0.13) { let was = none(p), ends = false; for (const t of [0.33, 0.67, 1]) { const x = p[0] + (q[0] - p[0]) * t, z = p[2] + (q[2] - p[2]) * t, now = none([x, ground(x, z), z]); if (now !== was) ends = true; was = now; } if (ends) return true; }
    if (long < 0.24) return false;
    const v = [0.02, 0.34, 0.66, 0.98].map((t) => depth([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]));
    return Math.max(...v) - Math.min(...v) > snow * 0.3;
  }, 4);
  // So fine that of every edge that leads into a hole one end can be drawn onto its edge.
  const fine = part(points, even, (p, q) => wide(p, q) > HEM && inside(p) !== inside(q), 6);
  // Points in the middle of an edge lie on the ground too.
  for (let i = 0; i < points.length; i++) { const [px, , pz] = points[i]!, [x, z] = holes.drawn(px, pz, HEM * 0.6); if (i >= (nx + 1) * (nz + 1) || x !== px || z !== pz) points[i] = [x, ground(x, z), z]; }
  const high = points.map((p) => depth(p)), normals = new Float64Array(points.length * 3), kept: number[] = [];
  for (let t = 0; t < fine.length; t += 3) {
    const v = [fine[t]!, fine[t + 1]!, fine[t + 2]!] as const, [p, q, r] = v.map((i): Vec3 => [points[i]![0], points[i]![1] + high[i]!, points[i]![2]]) as [Vec3, Vec3, Vec3], c = cross(p, q, r), flat = c[1] / Math.hypot(...c) >= 0.6;
    // A face as steep as the edge of a cut has no snow, and does not turn the light on the snow beside it.
    if (flat) for (const i of v) for (let a = 0; a < 3; a++) normals[i * 3 + a]! += c[a]!;
    // Nothing lies under a roof, where a cellar has been dug, or where something built has a coat of its own.
    if (Math.max(...v.map((i) => high[i]!)) <= THIN || !flat || holes.has((p[0] + q[0] + r[0]) / 3, (p[2] + q[2] + r[2]) / 3) || v.every((i) => covered(points[i]![0], points[i]![2]) && high[i]! < snow * 0.06)) continue;
    if (v.every((i) => paved(points[i]![0], points[i]![2])) && paved((p[0] + q[0] + r[0]) / 3, (p[2] + q[2] + r[2]) / 3)) continue;
    kept.push(...v);
  }
  const { b } = house, made = new Map<number, number>();
  b.part = PART.ground; b.small = false;
  const { batch, tint } = fresh(b);
  for (let t = 0; t < kept.length; t += 3) {
    const [i, j, k] = [0, 1, 2].map((a) => {
      const v = kept[t + a]!, known = made.get(v), [x, y, z] = points[v]!, l = Math.hypot(normals[v * 3]!, normals[v * 3 + 1]!, normals[v * 3 + 2]!) || 1;
      if (known !== undefined) return known;
      const own = batch.vertex(x, y + high[v]! - THIN / 2, z, normals[v * 3]! / l, normals[v * 3 + 1]! / l, normals[v * 3 + 2]! / l, 1, 0, 0, 1, high[v]!, tread(x, y, z), tint, -1 - 255, 0, 0);
      made.set(v, own);
      return own;
    }) as [number, number, number];
    batch.triangle(i, j, k);
  }
}
