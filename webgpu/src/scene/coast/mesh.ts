import { PlaneNoise, seeded } from '../noise';
import type { HillsidePlan } from '../plan';
import { sortByBearing, type Compass } from './compass';
import { BERM, beside, COAST_REACH, coastOf, distance, mix, smooth, type Coast } from './shape';

export interface CoastVertices {
  positions: Float32Array<ArrayBuffer>; normals: Float32Array<ArrayBuffer>; tangents: Float32Array<ArrayBuffer>;
  /** Metres along the surface: east and north on the hill, along the shore and up on a cliff. */ uvs: Float32Array<ArrayBuffer>;
  /** Bytes: how far it is rock and sand, the tone of a shrub's leaves (0 where nothing grows), and how much of the sky it sees. */ kinds: Uint8Array<ArrayBuffer>;
}
/** The land around a home on the coast, in one mesh. */
export interface CoastMesh extends CoastVertices { order: Compass }
/** The land that a home stands on, by itself. */
export interface PlotMesh extends CoastVertices { indices: Uint32Array<ArrayBuffer>; /** The height of its lowest place. */ lowest: number }
/** The sea from the beach to the horizon, with the metres of water at each vertex. */
export interface SeaMesh { positions: Float32Array<ArrayBuffer>; depth: Float32Array<ArrayBuffer>; indices: Uint32Array<ArrayBuffer> }

/** Half the side of the finely divided patch around the home, and where the land ends. */
const PATCH = 74, FAR = 1360;
/** Metres below the ground floor: a mirror as low as a pool's water shows nothing from here down. */
export const LOW = -0.35;

class Sheet {
  constructor(private readonly reclaimed?: HillsidePlan['reclaimed']) {}

  readonly positions: number[] = []; readonly normals: number[] = []; readonly tangents: number[] = []; readonly uvs: number[] = []; readonly kinds: number[] = []; readonly indices: number[] = [];
  get count(): number { return this.positions.length / 3; }

  put(x: number, y: number, z: number, u: number, v: number, rock = 0, sand = 0, leaf = 0, sky = 1): number {
    this.positions.push(x, y, z); this.uvs.push(u, v); this.kinds.push(rock * 255, sand * 255, leaf * 255, sky * 255);
    return this.count - 1;
  }

  /** Gives the vertices from `first` on smooth normals from their triangles from `start` on. */
  shade(first: number, start: number): void {
    const { positions: p, indices } = this, n = this.count - first, sum = new Float64Array(n * 3);
    // Sink the whole face before computing normals. Coarse triangles can cross a path with all three corners outside it.
    if (this.reclaimed) for (let t = start; t < indices.length; t += 3) {
      const a = indices[t]! * 3, b = indices[t + 1]! * 3, c = indices[t + 2]! * 3;
      const left = Math.min(p[a]!, p[b]!, p[c]!), right = Math.max(p[a]!, p[b]!, p[c]!);
      const front = Math.min(p[a + 2]!, p[b + 2]!, p[c + 2]!), back = Math.max(p[a + 2]!, p[b + 2]!, p[c + 2]!);
      for (const { rect: { x, z, w, d }, y } of this.reclaimed) {
        if (left > x + w || right < x || front > z + d || back < z) continue;
        p[a + 1] = Math.min(y, p[a + 1]!);
        p[b + 1] = Math.min(y, p[b + 1]!);
        p[c + 1] = Math.min(y, p[c + 1]!);
      }
    }
    for (let t = start; t < indices.length; t += 3) {
      const a = indices[t]! * 3, b = indices[t + 1]! * 3, c = indices[t + 2]! * 3, ux = p[b]! - p[a]!, uy = p[b + 1]! - p[a + 1]!, uz = p[b + 2]! - p[a + 2]!, vx = p[c]! - p[a]!, vy = p[c + 1]! - p[a + 1]!, vz = p[c + 2]! - p[a + 2]!;
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      for (let k = 0; k < 3; k++) { const o = (indices[t + k]! - first) * 3; sum[o]! += nx; sum[o + 1]! += ny; sum[o + 2]! += nz; }
    }
    for (let i = 0; i < n; i++) { const x = sum[i * 3]!, y = sum[i * 3 + 1]!, z = sum[i * 3 + 2]!, l = Math.hypot(x, y, z); if (l > 0) this.normals.push(x / l, y / l, z / l); else this.normals.push(0, 1, 0); }
  }

  /** Joins rows of `columns` vertices each, laid one after the other from `first` on, so that each cell faces up where its rows go south and its columns east. */
  weave(first: number, columns: number, rows: number, keep: (vertex: number) => boolean = () => true): void {
    for (let j = 0; j + 1 < rows; j++) for (let i = 0; i + 1 < columns; i++) {
      const a = first + j * columns + i, b = a + 1, c = a + columns, d = c + 1;
      if (keep(a) || keep(c) || keep(b)) this.indices.push(a, c, b);
      if (keep(b) || keep(c) || keep(d)) this.indices.push(b, c, d);
    }
  }

  finish(): CoastVertices {
    const { normals, count } = this, tangents = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      // Along the surface's own u: east on the hill, along the shore on a cliff.
      const x = normals[i * 3]!, y = normals[i * 3 + 1]!, z = normals[i * 3 + 2]!, steep = Math.abs(y) < 0.6, [tx, ty, tz] = steep ? [z, 0, -x] : [1 - x * x, -x * y, -x * z], l = Math.hypot(tx, ty, tz) || 1;
      tangents.set([tx / l, ty / l, tz / l, 1], i * 4);
    }
    const positions = new Float32Array(this.positions);
    return { positions, normals: new Float32Array(normals), tangents, uvs: new Float32Array(this.uvs), kinds: new Uint8Array(this.kinds.map((v) => Math.min(255, Math.max(0, Math.round(v))))) };
  }
}

/** Places along the shore, closer together where it is near. */
function along(coast: Coast, quality: number, to: number, share = 1): number[] {
  const out: number[] = [];
  for (let x = -to; x < to;) { out.push(x); const r = Math.hypot(x, coast.rim(x)); x += Math.max(1.8, r * 0.0088) / quality * share / Math.hypot(1, coast.lean(x)); }
  return [...out, to];
}

/** `quality` is 1 on a desktop and about 0.5 on phones and headsets. */
export function coastMesh(plan: HillsidePlan, quality: number): CoastMesh {
  const coast = coastOf(plan), s = new Sheet(plan.reclaimed), noise = new PlaneNoise(plan.seed + 5), { ground, inland } = coast, grown = 0.074 / quality ** 0.75;
  /** Metres the strip along the cliffs reaches inland, over which the coarser hill sinks under it. */
  const hem = (x: number): number => Math.max(14, Math.hypot(x, coast.rim(x)) * grown * 2.3), cut: number[] = [];
  const hill = (x: number, z: number, sunk = 0): number => {
    const d = inland(x, z), e = hem(x), under = smooth(0.8 * e, 0.3 * e, d) * (0.06 * e + 0.3), id = s.put(x, d > 0 ? ground(x, z) - under - sunk : coast.land(x, z) - under - sunk + d * 1.6, z, x, -z);
    cut[id] = d - 0.3 * e;
    return id;
  };
  const stands = (id: number): boolean => cut[id]! > 0;

  // The patch around the home.
  const n = Math.max(80, Math.round(62 * quality) * 2), warp = (i: number): number => Math.sinh((i / n * 2 - 1) * 2.1) / Math.sinh(2.1) * PATCH;
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = warp(i), z = warp(j); hill(x, z, smooth(PATCH - 15, PATCH, Math.max(Math.abs(x), Math.abs(z))) * 0.9); }
  s.weave(0, n + 1, n + 1, stands);
  s.shade(0, 0);

  // From there to the horizon, rings that widen with the distance.
  let first = s.count, start = s.indices.length;
  const around = Math.round(340 * quality ** 0.85), radii: number[] = [];
  for (let r = PATCH - 17; r < FAR; r *= 1 + grown) radii.push(r);
  for (const r of radii) for (let i = 0; i <= around; i++) { const a = -i / around * 2 * Math.PI; hill(Math.cos(a) * r, Math.sin(a) * r, (1 - smooth(PATCH - 17, PATCH - 10, r)) * 1.6); }
  s.weave(first, around + 1, radii.length, stands);
  s.shade(first, start);
  const seam = (row: number): void => { const a = first + row * (around + 1), b = a + around; for (let k = 0; k < 3; k++) { const v = s.normals[a * 3 + k]! + s.normals[b * 3 + k]!; s.normals[a * 3 + k] = s.normals[b * 3 + k] = v / 2; } };
  radii.forEach((_, row) => { seam(row); });

  /** The lowest corner of the rings' cell around a place: the hill as drawn is nowhere lower there. */
  const rings = first, lowest = (x: number, z: number): number => {
    const r = Math.hypot(x, z), row = radii.findIndex((q) => q > r) - 1, i = Math.floor((-Math.atan2(z, x) / (2 * Math.PI) + 1) % 1 * around);
    return row < 0 ? Infinity : Math.min(...[0, 1, around + 1, around + 2].map((k) => s.positions[(rings + row * (around + 1) + i + k) * 3 + 1]!));
  };

  // The cliffs: down from the hill over their edge, across the beach and under the water.
  first = s.count; start = s.indices.length;
  const xs = along(coast, quality, COAST_REACH - 20), rows = Math.max(6, Math.round(12 * quality)), hems = [1, 0.55, 0.3, 0.13, 0.04], sands = [0.12, 0.34, 0.6, 0.842, 1.05, 1.5], columns = xs.length, lines: number[][] = [];
  let run = 0;
  xs.forEach((x, c) => {
    const z = coast.rim(x), lean = coast.lean(x), k = Math.hypot(1, lean), nx = -lean / k, nz = 1 / k, high = coast.cliff(x), line: number[] = [], e = hem(x), over = coast.run(x), sand = coast.beach(x), cove = coast.cove(x), foot = coast.seaLevel + BERM;
    if (c > 0) run += Math.hypot(x - xs[c - 1]!, z - coast.rim(xs[c - 1]!));
    const lump = (at: number, y: number, size: number): number => noise.fbm(at / size, y / size + 40, 3) - 0.5, rag = Math.min(5, Math.max(1.1, high * 0.15));
    hems.forEach((h, i) => { const d = h * e, px = x - nx * d, pz = z - nz * d, near = smooth(0.35 * e, 0, d); line.push(s.put(px, (i === 0 ? Math.min(coast.land(px, pz) - 0.05 * e, lowest(px, pz)) - 0.4 : coast.land(px, pz)) + near * lump(run, d, 5) * 1.1, pz, px, -pz, near * smooth(-0.12, 0.2, lump(run + 300, d, 7)))); });
    const top = coast.land(x, z);
    for (let j = 0; j <= rows; j++) {
      const t = j / rows, y = mix(top, foot, t) + lump(run, j * 3.1 + 90, 4) * (j === 0 || j === rows ? 0.5 : 1.1), going = smooth(0, 0.14, t) * mix(1, 0.4, t);
      // Buttresses and gullies, then ledges where harder beds stand out, all a little aslant.
      const bed = (y + run * 0.13 + lump(run, y, 24) * 9) / 3.7, proud = Math.abs(bed - Math.floor(bed) - 0.5) * 2, big = lump(run, y * 0.45, 30) * 2.6 + Math.abs(lump(run + 77, y * 0.3, 11)) * -2.2 + 0.5, out = rag * (big * 0.8 + (proud - 0.5) * 0.3 + lump(run, y, 3.2) * 0.5) * going;
      const o = over * (0.3 * t + 0.7 * t ** 1.7) + out;
      line.push(s.put(x + nx * o, y, z + nz * o, run, y, 1, 0, 0, mix(0.42, 1, smooth(-0.55 * rag, 0.55 * rag, out)) * mix(1, 0.8, smooth(0.7, 1, t))));
    }
    for (const b of sands) {
      const rough = (1 - cove) * (0.35 + Math.abs(lump(run * 1.6, b * sand, 5.5)) * 4) - (1 - cove) * 0.6, o = over + sand * b, y = b > 1.2 ? -2.6 : BERM - (BERM + 0.45) * b;
      line.push(s.put(x + nx * o, coast.seaLevel + y + (b < 1.2 ? rough * 1.5 : 0) + lump(run, b * sand, 9) * 0.5 * cove, z + nz * o, run, foot - o, 1 - smooth(0.25, 0.7, cove + b * 0.15), smooth(0.2, 0.6, cove + b * 0.1), 0, 0.92));
    }
    lines.push(line);
  });
  const deep = lines[0]!.length;
  for (let j = 0; j + 1 < deep; j++) for (let c = 0; c + 1 < columns; c++) { const a = lines[c]![j]!, b = lines[c + 1]![j]!, p = lines[c]![j + 1]!, q = lines[c + 1]![j + 1]!; s.indices.push(a, p, b, b, p, q); }
  s.shade(first, start);

  rocks(s, plan, coast, quality);
  scrub(s, plan, coast, quality);
  const land = s.finish();
  return { ...land, order: sortByBearing(land.positions, s.indices, LOW) };
}

/** Metres between the points of the land that a home stands on as a model. */
const FINE = 0.6;

/** The land that a home stands on, by itself, up to straight edges. */
export function plotMesh(plan: HillsidePlan): PlotMesh {
  const { x, z, w, d } = plan.plot, { ground } = coastOf(plan), s = new Sheet(plan.reclaimed), columns = Math.ceil(w / FINE), rows = Math.ceil(d / FINE);
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= columns; i++) { const px = i === columns ? x + w : x + w * i / columns, pz = j === rows ? z + d : z + d * j / rows; s.put(px, ground(px, pz), pz, px, -pz); }
  s.weave(0, columns + 1, rows + 1);
  s.shade(0, 0);
  return { ...s.finish(), indices: new Uint32Array(s.indices), lowest: s.positions.reduce((low, y, i) => (i % 3 === 1 ? Math.min(low, y) : low), Infinity) };
}

/** A stone with broken faces: a ball cut by planes, then roughened. */
function stone(s: Sheet, random: () => number, noise: PlaneNoise, [x, y, z]: readonly [number, number, number], [rx, ry, rz]: readonly [number, number, number], segments: number, foot = -Infinity): void {
  const first = s.count, start = s.indices.length, around = segments, rings = Math.max(4, Math.round(segments * 0.62)), turn = random() * 6.3, seed = random() * 90;
  const planes = Array.from({ length: 11 }, () => { const a = random() * 6.283, up = random() * 1.7 - 0.75, l = Math.hypot(1, up); return [Math.cos(a) / l, up / l, Math.sin(a) / l, 0.66 + random() * 0.3] as const; });
  for (let j = 0; j <= rings; j++) for (let i = 0; i <= around; i++) {
    const a = i / around * 2 * Math.PI, b = (0.5 - j / rings) * Math.PI, cx = Math.cos(b) * Math.cos(a), cy = Math.sin(b), cz = Math.cos(b) * Math.sin(a);
    let r = 1;
    for (const [px, py, pz, d] of planes) { const facing = cx * px + cy * py + cz * pz; if (facing > 0) r = Math.min(r, d / facing); }
    r *= 0.96 + (noise.fbm(cx * 2.3 + seed + cz, cy * 2.3 + cz * 1.7 + seed, 3) - 0.5) * 0.34;
    const lx = cx * r * rx, lz = cz * r * rz, wx = x + lx * Math.cos(turn) - lz * Math.sin(turn), wz = z + lx * Math.sin(turn) + lz * Math.cos(turn), wy = y + cy * r * ry;
    s.put(wx, Math.max(foot, wy), wz, a * (rx + rz) / 2, wy, 1, 0, 0, mix(0.45, 1, smooth(-0.6, 0.5, cy)));
  }
  for (let j = 0; j < rings; j++) for (let i = 0; i < around; i++) { const a = first + j * (around + 1) + i, b = a + around + 1; if (j > 0) s.indices.push(a, a + 1, b); if (j + 1 < rings) s.indices.push(a + 1, b + 1, b); }
  s.shade(first, start);
  // The seam and the poles share their light.
  for (let j = 0; j <= rings; j++) { const a = (first + j * (around + 1)) * 3, b = a + around * 3; for (let k = 0; k < 3; k++) s.normals[a + k] = s.normals[b + k] = (s.normals[a + k]! + s.normals[b + k]!) / 2; }
  for (const j of [0, rings]) for (let i = 0; i <= around; i++) { const o = (first + j * (around + 1) + i) * 3; s.normals[o] = 0; s.normals[o + 1] = j === 0 ? 1 : -1; s.normals[o + 2] = 0; }
}

const built = (plan: HillsidePlan, x: number, z: number): number => Math.min(...[...plan.level, ...[...plan.paved, ...plan.pads].map((p) => p.rect)].map((r) => distance(r, x, z)), ...plan.ways.map((w) => beside(w, x, z)));

/** Outcrops on the hill, boulders at the foot of the cliffs and stacks off the capes. */
function rocks(s: Sheet, plan: HillsidePlan, coast: Coast, quality: number): void {
  const random = seeded(plan.seed + 31), noise = new PlaneNoise(plan.seed + 32), { ground, rim, lean, run, beach, seaLevel, cove } = coast;
  const span = (a: number, b: number): number => a + (b - a) * random();
  for (let made = 0, tries = 0; made < 34 && tries < 700; tries++) {
    const a = random() * 2 * Math.PI, r = 20 + random() ** 1.5 * 150, x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (built(plan, x, z) < 4 || coast.inland(x, z) < 3) continue;
    made++;
    const size = span(0.5, 1.7) * (1 + r / 170);
    for (let k = 0, many = 1 + Math.floor(random() * 4); k < many; k++) {
      const big = size * (k === 0 ? 1 : span(0.25, 0.7)), px = x + (k === 0 ? 0 : span(-1.6, 1.6) * size), pz = z + (k === 0 ? 0 : span(-1.3, 1.3) * size), wide: [number, number, number] = [big * span(0.9, 1.5), big * span(0.55, 0.95), big * span(0.8, 1.2)];
      stone(s, random, noise, [px, ground(px, pz) + wide[1] * span(-0.1, 0.25), pz], wide, Math.max(7, Math.round((k === 0 ? 13 : 9) * (0.4 + 0.6 * quality))));
    }
  }
  const shore = (x: number, o: number): [number, number] => { const l = lean(x), k = Math.hypot(1, l); return [x - l / k * o, rim(x) + o / k]; };
  for (let k = 0; k < Math.round(110 * quality); k++) {
    // Most of them where they are in view: along the bays next to the home.
    const x = (random() * 2 - 1) ** 3 * 900, near = Math.hypot(x, rim(x)), o = run(x) + beach(x) * span(0.02, 1.5 - cove(x) * 0.8), [px, pz] = shore(x, o), size = span(0.5, 1.4) * (1.6 - cove(x)) * (1 + near / 700);
    stone(s, random, noise, [px, Math.max(ground(px, pz), seaLevel - 0.7) + size * span(0, 0.4), pz], [size * span(1, 1.6), size * span(0.6, 1.1), size * span(0.8, 1.3)], Math.max(6, Math.round(9 * quality)));
  }
  for (const { at, reach } of plan.coast.capes) if (reach > 0) for (let k = 0; k < 4; k++) {
    const x = at + span(-0.5, 0.35) * 60, [px, pz] = shore(x, run(x) + beach(x) + [12, 26, 47, 70][k]! * span(0.8, 1.2)), tall = [10, 13, 6, 3.5][k]! * span(0.7, 1.2), wide = tall * span(0.4, 0.7);
    stone(s, random, noise, [px, seaLevel + tall * 0.12, pz], [wide * 1.3, tall, wide], Math.max(9, Math.round(18 * quality)), seaLevel - 1);
  }
}

/** Scrub on the hill beyond the planted ground, thick in the hollows and thin on the open slopes: bushes of a few lobes each. */
function scrub(s: Sheet, plan: HillsidePlan, coast: Coast, quality: number): void {
  const random = seeded(plan.seed + 41), drifts = new PlaneNoise(plan.seed + 42), lumps = new PlaneNoise(plan.seed + 43), { ground } = coast, wanted = Math.round(1300 * quality ** 1.4);
  for (let made = 0, tries = 0; made < wanted && tries < wanted * 9; tries++) {
    const a = random() * 2 * Math.PI, r = 95 + random() * 150, x = Math.cos(a) * r, z = Math.sin(a) * r, drift = drifts.fbm(x / 19, z / 19, 3);
    if (drift < 0.36 + random() * 0.24 || coast.inland(x, z) < 1.5 || plan.ways.some((w) => beside(w, x, z) < 1)) continue;
    made++;
    const around = 7, rings = 2, size = (0.5 + random() ** 1.6 * 1.05) * (0.8 + r / 210), high = size * (0.62 + random() * 0.6), first = s.count, start = s.indices.length, turn = random() * 6.3, y = ground(x, z) - 0.06, seed = random() * 400;
    // Tone: dark green in the hollows, gray sage, and here and there one gone to straw.
    const tone = Math.min(1, Math.max(0.12, 0.2 + (0.62 - drift) * 0.9 + random() ** 2 * 0.55)), lump = (b: number, t: number): number => 0.62 + 0.8 * lumps.fbm(Math.cos(b) * 1.3 * (0.3 + t) + seed, Math.sin(b) * 1.3 * (0.3 + t) + seed, 2);
    const crown = s.put(x, y + high * lump(0, 0) * 1.05, z, 0, 0, 0, 0, tone, 1);
    for (let j = 1; j <= rings; j++) for (let i = 0; i < around; i++) {
      const t = j / rings, b = turn + (i + (j % 2) * 0.5) / around * 2 * Math.PI, swell = lump(b, t), out = size * Math.sin(Math.min(1, t * 0.98 + 0.02) * Math.PI * 0.56) * swell, px = x + Math.cos(b) * out, pz = z + Math.sin(b) * out, up = high * Math.cos(t * Math.PI / 2) * swell;
      s.put(px, (j === rings ? ground(px, pz) - 0.1 : y) + up, pz, b * size, up, 0, 0, tone * (0.86 + random() * 0.28), mix(0.4, 1, 1 - t ** 1.7));
    }
    for (let i = 0; i < around; i++) {
      const next = (i + 1) % around;
      s.indices.push(crown, crown + 1 + next, crown + 1 + i);
      for (let j = 0; j + 1 < rings; j++) { const p = first + 1 + j * around + i, q = first + 1 + j * around + next, u = p + around, v = q + around; if (j % 2 === 0) s.indices.push(p, q, v, p, v, u); else s.indices.push(p, q, u, q, v, u); }
    }
    s.shade(first, start);
  }
}

/** The water: rows that follow the shore where it is shallow, then rings out to the horizon at `end` metres. */
export function seaMesh(plan: HillsidePlan, quality: number, rings: readonly number[]): SeaMesh {
  const coast = coastOf(plan), end = rings[rings.length - 1]!, inner = along(coast, quality, COAST_REACH - 20, 2), side = [1500, 1620, 1720, end], xs = [...side.map((x) => -x).reverse(), ...inner, ...side];
  const shallows = [-0.3, 0, 0.12, 0.3, 0.6, 1.1, 1.9, 3.2, 5.5, 9], positions: number[] = [], depth: number[] = [], indices: number[] = [], rows = shallows.length + rings.length;
  for (const x of xs) {
    const l = coast.lean(x), cove = coast.cove(x), sand = coast.beach(x), line = coast.run(x) + sand * 0.842, z = coast.rim(x), step = mix(9, 17, cove);
    let last = -Infinity;
    for (const k of shallows) {
      const o = k * step, turn = 1 - smooth(1, 4, k), lx = -l * turn, w = Math.hypot(1, lx);
      last = z + (line + o) / w;
      positions.push(x + lx / w * (line + o), coast.seaLevel, last);
      depth.push(o <= 0 ? 0 : Math.min(o / sand * 2.85, 0.45 + Math.max(0, o - sand * 0.158) * mix(0.2, 0.085, cove)));
    }
    for (const r of rings) { last = Math.max(last + 0.01, Math.sqrt(Math.max(0, r * r - x * x))); positions.push(x, coast.seaLevel, last); depth.push(40); }
  }
  for (let c = 0; c + 1 < xs.length; c++) for (let j = 0; j + 1 < rows; j++) { const a = c * rows + j, b = a + rows; indices.push(a, a + 1, b, b, a + 1, b + 1); }
  return { positions: new Float32Array(positions), depth: new Float32Array(depth), indices: new Uint32Array(indices) };
}
