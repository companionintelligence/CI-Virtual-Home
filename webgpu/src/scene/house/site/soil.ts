import type { MeshBuilder, Surface, Vec2, Vec3, Zone } from '../../geometry/MeshBuilder';
import { triangulate } from '../../geometry/triangulate';
import { insideOutline } from '../../landscape/outline';
import type { Rect } from '../../schema/HomeSpec';
import { blend, lightnessOf, woodFinish } from '../surfaces';
import { flag } from './paving';
import { area, box, clamp, gap, grownRect, lengthOf, offsetLine, resample, segmentDistance, toward, type Outline, type Region } from './shapes';
import { copingStones } from './water';

/** Metres from an edge within which a field still tells the distance to it. */
const REACH = 0.4;

/** Ground made of overlapping patches, as distances from its edge on a grid: positive inside. */
export class Field {
  private readonly data: Float32Array;
  private readonly w: number;
  private readonly h: number;
  private readonly x: number;
  private readonly z: number;
  constructor(over: Rect, private readonly cell = 0.125) {
    const r = grownRect(over, cell * 2.5);
    this.x = r.x; this.z = r.z; this.w = Math.ceil(r.w / cell) + 1; this.h = Math.ceil(r.d / cell) + 1;
    this.data = new Float32Array(this.w * this.h).fill(-REACH);
  }

  /** Distances from an outline's edge for the nodes in and around it. */
  private each(outline: readonly Vec2[], visit: (node: number, distance: number) => void): void {
    const { x, z, cell } = this, r = box(outline), low = (v: number, o: number): number => Math.max(0, Math.floor((v - REACH - o) / cell)), i0 = low(r.x, x), j0 = low(r.z, z);
    const w = Math.min(this.w, Math.ceil((r.x + r.w + REACH - x) / cell) + 1) - i0, h = Math.min(this.h, Math.ceil((r.z + r.d + REACH - z) / cell) + 1) - j0;
    if (w <= 0 || h <= 0) return;
    const near = new Float32Array(w * h).fill(REACH * REACH), inside = new Uint8Array(w * h);
    outline.forEach((a, k) => {
      const b = outline[(k + 1) % outline.length]!, dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz || 1;
      const ia = Math.max(0, Math.floor((Math.min(a[0], b[0]) - REACH - x) / cell) - i0), ib = Math.min(w - 1, Math.ceil((Math.max(a[0], b[0]) + REACH - x) / cell) - i0), ja = Math.max(0, Math.floor((Math.min(a[1], b[1]) - REACH - z) / cell) - j0), jb = Math.min(h - 1, Math.ceil((Math.max(a[1], b[1]) + REACH - z) / cell) - j0);
      for (let j = ja; j <= jb; j++) for (let i = ia; i <= ib; i++) {
        const px = x + (i + i0) * cell - a[0], pz = z + (j + j0) * cell - a[1], t = clamp((px * dx + pz * dz) / l2), d = Math.pow(px - dx * t, 2) + Math.pow(pz - dz * t, 2);
        if (d < near[j * w + i]!) near[j * w + i] = d;
      }
    });
    for (let j = 0; j < h; j++) {
      const line = z + (j + j0) * cell, cuts: number[] = [];
      outline.forEach((a, k) => { const b = outline[(k + 1) % outline.length]!; if (a[1] > line !== b[1] > line) cuts.push((a[0] + (b[0] - a[0]) * (line - a[1]) / (b[1] - a[1]) - x) / cell - i0); });
      cuts.sort((p, q) => p - q);
      for (let c = 0; c + 1 < cuts.length; c += 2) for (let i = Math.max(0, Math.ceil(cuts[c]!)); i <= Math.min(w - 1, Math.floor(cuts[c + 1]!)); i++) inside[j * w + i] = 1;
    }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) visit((j + j0) * this.w + i + i0, (inside[j * w + i] ? 1 : -1) * Math.sqrt(near[j * w + i]!));
  }

  add(outline: readonly Vec2[]): this { this.each(outline, (k, d) => { if (d > this.data[k]!) this.data[k] = d; }); return this; }
  /** Takes an outline away, all but its outermost `tuck` metres. */
  cut(outline: readonly Vec2[], tuck = 0): this { this.each(outline, (k, d) => { if (tuck - d < this.data[k]!) this.data[k] = tuck - d; }); return this; }
  /** Keeps only what lies inside an outline, `inset` metres clear of its edge. */
  keep(outline: readonly Vec2[], inset = 0): this {
    const kept = new Float32Array(this.data.length).fill(-REACH);
    this.each(outline, (k, d) => { kept[k] = Math.min(this.data[k]!, d - inset); });
    this.data.set(kept);
    return this;
  }

  /** Metres from the edge at a point, negative outside. */
  at(x: number, z: number): number {
    const u = clamp((x - this.x) / this.cell, 0, this.w - 1.001), v = clamp((z - this.z) / this.cell, 0, this.h - 1.001), i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j, o = j * this.w + i, { data, w } = this;
    return (data[o]! * (1 - s) + data[o + 1]! * s) * (1 - t) + (data[o + w]! * (1 - s) + data[o + w + 1]! * s) * t;
  }

  /** The lines along which the ground lies `level` metres from its edge, with the inside on their left as `wound` outlines have it. */
  loops(level = 0): Outline[] {
    const { data, w, h, cell } = this, next = new Map<number, number>(), points = new Map<number, Vec2>(), value = (i: number, j: number): number => data[j * w + i]! - level;
    const crossing = (i: number, j: number, upright: boolean): number => {
      const id = (j * w + i) * 2 + (upright ? 1 : 0);
      if (!points.has(id)) { const a = value(i, j), t = clamp(a / (a - (upright ? value(i, j + 1) : value(i + 1, j))), 0.001, 0.999); points.set(id, [this.x + (i + (upright ? 0 : t)) * cell, this.z + (j + (upright ? t : 0)) * cell]); }
      return id;
    };
    for (let j = 0; j + 1 < h; j++) for (let i = 0; i + 1 < w; i++) {
      const c = [value(i, j) >= 0, value(i + 1, j) >= 0, value(i + 1, j + 1) >= 0, value(i, j + 1) >= 0] as const;
      if (c[0] === c[1] && c[1] === c[2] && c[2] === c[3]) continue;
      const edge = (k: number): number => (k === 0 ? crossing(i, j, false) : k === 1 ? crossing(i + 1, j, true) : k === 2 ? crossing(i, j + 1, false) : crossing(i, j, true));
      for (let k = 0; k < 4; k++) if (c[k] && !c[(k + 1) % 4]) { let m = k + 1; while (!(!c[m % 4] && c[(m + 1) % 4])) m++; next.set(edge(k), edge(m % 4)); }
    }
    const out: Outline[] = [];
    while (next.size > 0) {
      const loop: Outline = [], first = next.keys().next().value!;
      for (let at: number | undefined = first; at !== undefined;) { loop.push(points.get(at)!); const to: number | undefined = next.get(at); next.delete(at); at = to === first ? undefined : to; }
      const slim = simplified(loop, 0.009);
      if (slim.length > 2 && Math.abs(area(slim)) > 0.01) out.push(slim);
    }
    return out;
  }
  regions(level = 0): Region[] { return regionsOf(this.loops(level)); }
}

/** Leaves out the points of a closed outline that lie within `slack` of a line between others. */
export function simplified(loop: Outline, slack: number): Outline {
  if (loop.length < 5) return loop;
  let far = 0;
  loop.forEach((p, i) => { if (gap(p, loop[0]!) > gap(loop[far]!, loop[0]!)) far = i; });
  const kept = new Set([0, far]), ring = [...loop, loop[0]!], open: [number, number][] = [[0, far], [far, loop.length]];
  while (open.length > 0) {
    const [a, b] = open.pop()!;
    let worst = slack, at = -1;
    for (let i = a + 1; i < b; i++) { const d = segmentDistance(ring[i]![0], ring[i]![1], ring[a]!, ring[b]!); if (d > worst) { worst = d; at = i; } }
    if (at >= 0) { kept.add(at); open.push([a, at], [at, b]); }
  }
  return loop.filter((_, i) => kept.has(i));
}

/** Sorts outlines and the holes among them into regions. */
export function regionsOf(loops: readonly Outline[]): Region[] {
  const solid = loops.filter((l) => area(l) > 0).map((outline) => ({ outline, holes: [] as Outline[], size: area(outline) }));
  for (const l of loops) if (area(l) < 0) solid.filter((s) => insideOutline(s.outline, l[0]![0], l[0]![1])).sort((p, q) => p.size - q.size)[0]?.holes.push(l);
  return solid;
}

/** Loose ground over a region, thin along its edge and heaped `rise` metres high inside it. */
export function heap(b: MeshBuilder, zone: Zone, surface: Surface, { outline, holes }: Region, y: number, rise = 0.05, lip = 0.006): void {
  const around = box(outline), field = new Field(around, clamp(Math.sqrt(around.w * around.d) / 60, 0.07, 0.16)).add(outline);
  for (const hole of holes) field.cut(hole);
  const inner = field.loops(0.13), edges = [area(outline) < 0 ? [...outline].reverse() : outline, ...holes.map((l) => (area(l) > 0 ? [...l].reverse() : l))], points: Vec3[] = [], ids = new Map<Vec2, number>(), triangles: [number, number, number][] = [];
  for (const [loops, up] of [[edges, lip], [inner, rise]] as const) for (const l of loops) for (const p of l) { ids.set(p, points.length); points.push([p[0], y + up, p[1]]); }
  for (const { outline: whole, holes: cuts } of [...regionsOf([...edges, ...inner.map((l) => [...l].reverse())]), ...regionsOf(inner)]) {
    const all = [...whole, ...cuts.flat()].map((p) => ids.get(p)!);
    for (const [a, c, d] of triangulate(whole, cuts)) {
      const [p, q, r] = [points[all[a]!]!, points[all[d]!]!, points[all[c]!]!];
      // Where the two edges touch, a sliver could face down.
      if ((q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2]) > 1e-6) triangles.push([all[a]!, all[d]!, all[c]!]);
    }
  }
  if (triangles.length > 0) b.mesh(b.batch(zone, surface, 'surface', false), points, triangles, 70);
}

/** What lies on the ground under plants: pale tones are gravel, others bark or compost. */
export const beddingOf = (tone: string): Surface => ({ finish: lightnessOf(tone) > 0.5 ? 'gravel' : 'mulch', color: tone });

/** A soil bed's rim. `h` and `w` in metres. */
export interface Rim { color: string; h: number; w: number }
/** A rim along the edge of a region, standing outside it: steel, boards or stones by its color and size. It is left out where something built already closes the edge. */
export function rim(b: MeshBuilder, zone: Zone, loop: readonly Vec2[], y: number, { color, h, w }: Rim, random: () => number, against: (x: number, z: number) => boolean = () => false): void {
  const ring = [...loop], sharp = ring.length < 9, points = sharp ? ring : resample(ring, 0.3, true), [r, , bl] = channels(color), brown = r - bl > 0.09 && lightnessOf(color) < 0.62;
  const free = points.map((p, k) => { const q = points[(k + 1) % points.length]!; return !against((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }), open = free.every(Boolean), start = open ? 0 : free.findIndex((f, k) => f && !free[(k + free.length - 1) % free.length]), runs: Outline[] = [];
  if (!open && start < 0) return;
  for (let k = 0; k < points.length; k++) {
    const i = (start + k) % points.length;
    if (!free[i]) continue;
    const p = points[i]!, q = points[(i + 1) % points.length]!, last = runs[runs.length - 1];
    if (last && last[last.length - 1] === p) last.push(q); else runs.push([p, q]);
  }
  const steel = !brown && (w < 0.05 || (lightnessOf(color) < 0.25 && w < 0.13)), stone = !steel && !brown;
  if (stone && open && area(ring) > 0) { copingStones(b, [0, 0.1, -0.08].map((k) => b.batch(zone, { finish: 'concrete', color: blend(color, k > 0 ? '#fff6e4' : '#3a3630', Math.abs(k)) }, 'surface', h > 0.1)), ring, 0, w, y - 0.06, y + h, h > 0.2 ? 0.48 : 0.62, random); return; }
  const thick = steel ? Math.min(w, 0.012) : w, brush = b.batch(zone, steel ? { finish: 'blackMetal', color } : brown ? { finish: woodFinish(color), color } : { finish: 'concrete', color }, 'surface', h > 0.1), c = Math.min(0.01, thick / 3);
  for (const line of runs) {
    const closed = open && gap(line[0]!, line[line.length - 1]!) < 1e-6, path = closed ? line.slice(0, -1) : line;
    if (lengthOf(path) < 0.1) continue;
    // The bed lies on the right of the way around its edge, and the rim on the left.
    if (stone) {
      const n = Math.max(1, Math.round(lengthOf(path) / 0.6)), fine = resample(path, 0.2), m = fine.length - 1;
      for (let k = 0; k < n; k++) { const cut = fine.slice(Math.round(m * k / n), Math.round(m * (k + 1) / n) + 1); if (cut.length < 2) continue; const e = 0.004 / Math.max(0.02, gap(cut[0]!, cut[1]!)); cut[0] = toward(cut[0]!, cut[1]!, Math.min(0.3, e)); flag(b, brush, [...cut, ...offsetLine(cut, w).reverse()], y - 0.06, y + h, 0.012); }
    } else b.sweep(brush, [[0, -0.05], [0, h - c], [c, h], [thick - c, h], [thick, h - c], [thick, -0.05]].map(([u, v]): Vec2 => [-u!, v!]).reverse(), path.map(([x, z]): Vec3 => [x, y, z]), { closed, occlude: h > 0.2 });
  }
}
const channels = (hex: string): [number, number, number] => { const n = parseInt(hex.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };

/** Pots of one family, so those of a home belong together. */
export function potFinish(random: () => number): readonly Surface[] {
  const sets: readonly (readonly Surface[])[] = [
    [{ finish: 'clay', color: '#b4694a' }, { finish: 'clay', color: '#a65f42' }], [{ finish: 'concrete', color: '#55544f' }, { finish: 'concrete', color: '#6d6a63' }],
    [{ finish: 'concrete', color: '#d9d4c8' }, { finish: 'concrete', color: '#b9b2a4' }], [{ finish: 'gloss', color: '#3f5560' }, { finish: 'gloss', color: '#54696b' }],
  ];
  return sets[Math.floor(random() * sets.length)]!;
}
/** A turned pot full of soil. Returns the height plants stand at. */
export function pot(b: MeshBuilder, zone: Zone, [x, z]: Vec2, y: number, r: number, h: number, surface: Surface, random: () => number): number {
  const lean = 0.68 + random() * 0.14, lip = Math.min(0.045, h * 0.12), thick = Math.max(0.014, r * 0.08), soil = h - lip * 0.8 - 0.01;
  b.lathe(b.batch(zone, surface), [x, y, z], [[r * lean - 0.01, 0], [r * lean, 0.01], [r * 0.93, h - lip - 0.012], [r * 0.985, h - lip], [r, h - lip + 0.006], [r, h - 0.007], [r - 0.007, h], [r - thick, h], [r - thick - 0.004, h - 0.008], [r - thick - 0.008, soil - 0.01]], r > 0.2 ? 26 : 18, 32);
  b.lathe(b.batch(zone, { finish: 'soil' }, 'surface', false), [x, y, z], [[r - thick, soil - 0.012], [r * 0.6, soil + 0.004], [0, soil + 0.012]], 12);
  b.collider([x - r * 0.75, y, z - r * 0.75], [x + r * 0.75, y + h, z + r * 0.75]);
  return y + soil;
}
