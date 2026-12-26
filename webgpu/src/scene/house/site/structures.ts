import { PART, type Brush, type MeshBuilder, type Surface, type Vec2, type Vec3, type Zone } from '../../geometry/MeshBuilder';
import { plantOf, speciesFor, type SpeciesName } from '../../foliage/species';
import { insideOutline } from '../../landscape/outline';
import { WALL_OUT } from '../metric';
import { roofsOf, within } from '../roofs/model';
import { markOf } from '../shell/outside';
import { blend, lightnessOf, woodFinish } from '../surfaces';
import { OUTWARD, lengthwise, wallPoint } from '../walls';
import { buildClimbers, builtOf, overgrow, type Built } from './climbers';
import { num, placed, type Entry, type Garden, type Item } from './garden';
import type { Nursery } from './nursery';
import { plainStyle, stand } from './paving';
import { foliage, leafy, type Trough } from './planting';
import { buildRail } from './rails';
import { box, clamp, disc, gap, grownRect, mix, slab, toward, turned, wound, type Outline } from './shapes';
import { heap, pot } from './soil';

type Random = () => number;
const LOOSE = { bake: false, occlude: false } as const;
const brown = (color: string): boolean => { const n = parseInt(color.slice(1), 16); return (n >> 16 & 255) - (n & 255) > 24 && lightnessOf(color) < 0.72; };
/** What a frame of a given color is made of: painted or bare timber, or coated metal. */
const frameOf = (color: string, metal: boolean): Surface => (lightnessOf(color) > 0.7 ? { finish: metal ? 'gloss' : 'paintedWood', color } : metal && !brown(color) ? { finish: 'blackMetal', color } : { finish: woodFinish(color), color });

/** A squared timber or tube between two points, its edges eased. */
export function bar(b: MeshBuilder, brush: Brush, from: Vec3, to: Vec3, w: number, h: number, { up = [0, 1, 0], ease = 0.005, caps = true }: { up?: Vec3; ease?: number; caps?: boolean } = {}): void {
  const x = w / 2, y = h / 2, c = Math.min(ease, x * 0.6, y * 0.6);
  b.sweep(brush, [[-x, c - y], [-x, y - c], [c - x, y], [x - c, y], [x, y - c], [x, c - y], [x - c, -y], [c - x, -y]], [from, to], { up, caps });
}
export const post = (b: MeshBuilder, brush: Brush, x: number, z: number, y0: number, y1: number, side: number): void => bar(b, brush, [x, y0, z], [x, y1, z], side, side, { up: [0, 0, 1], ease: 0.006 });
/** A flat board cut to a shape. `face` runs counter-clockwise, seen from +Z. */
export function cutout(b: MeshBuilder, brush: Brush, face: readonly Vec2[], thick: number): void {
  const t = thick / 2;
  b.polygon(brush, face.map(([x, y]): Vec3 => [x, y, t]), LOOSE);
  b.polygon(brush, face.map(([x, y]): Vec3 => [x, y, -t]).reverse(), LOOSE);
  face.forEach(([x, y], k) => { const [u, v] = face[(k + 1) % face.length]!; if (Math.hypot(u - x, v - y) > 1e-5) b.quad(brush, [x, y, -t], [u - x, v - y, 0], [0, 0, thick], LOOSE); });
}
/** A board on edge between two points, its lower corners cut back. */
function joist(b: MeshBuilder, brush: Brush, from: Vec3, to: Vec3, thick: number, tall: number, cut = 0.055): void {
  const l = Math.hypot(to[0] - from[0], to[2] - from[2]);
  b.place(from, Math.atan2(-(to[2] - from[2]), to[0] - from[0]) * 180 / Math.PI, () => cutout(b, brush, [[cut * 1.5, 0], [l - cut * 1.5, 0], [l, cut], [l, tall], [0, tall], [0, cut]], thick));
}

/** Everything built in a garden for plants to grow in, on or under: planters, vegetable beds, pergolas, a gazebo, a greenhouse, string lights and climbers. Returns the soil that lies above the ground. */
export function buildStructures(g: Garden): Trough[] {
  const troughs: Trough[] = [], built = builtOf(g);
  for (const entry of g.entries) switch (entry.item.type) {
    case 'planter': withHouse(g, entry.item, () => troughs.push(planter(g, entry))); break;
    case 'garden-beds': troughs.push(...vegetables(g, entry)); break;
    case 'pergola': pergola(g, entry, built); break;
    case 'gazebo': gazebo(g, entry); break;
    case 'greenhouse': greenhouse(g, entry); break;
  }
  for (const entry of g.entries) if (entry.item.type === 'string-lights') festoon(g, entry);
  buildClimbers(g, built);
  return troughs;
}

/** Metres before the face of a wall within which something narrow that reaches above the hip is part of its front. */
const BEFORE = 0.45, HIP = 1;
/** Builds something from the list of the garden that stands on a roof of the house, or as part of a front before its wall, so that it leaves with either when the home is opened. */
export function withHouse(g: Garden, item: Item, build: () => void): void {
  const { b, house } = g, { part } = b, line = (item.at ? [item.at] : item.path ?? [item.from, item.to]).filter((p): p is [number, number] => Array.isArray(p) && p.length > 1);
  if (line.length > 0) {
    const { x, z, w, d } = box(line.map(([px, pz]): Vec2 => [px, pz])), cx = x + w / 2, cz = z + d / 2, y0 = g.standAt(cx, cz, item.y), y1 = y0 + (item.h ?? 0.5), y = (y0 + y1) / 2;
    const run = line.length < 2 ? undefined : house.runs.find((r) => { const n = OUTWARD[r.side], long = lengthwise(r.side) === 'x', [u, v] = long ? [cx, cz] : [cz, cx], out = (v - r.line) * (n[0] + n[2]) - WALL_OUT; return r.level.floor < y && r.level.top > y && y1 > r.level.floor + HIP && out > -WALL_OUT && out < BEFORE && (long ? d : w) < 0.1 && u > r.from - WALL_OUT && u < r.to + WALL_OUT; });
    if (run) b.part = markOf(house, run.side, run.line, lengthwise(run.side) === 'x' ? [x, x + w] : [z, z + d], y0, y1);
    else if (roofsOf(house).some((m) => m.type === 'flat' && m.carriers.length > 0 && within(m.over, cx, cz) && Math.abs(y0 - m.top(cx, cz)) < 0.4) && !g.tops.some((t) => Math.abs(t.y - y0) < 0.2 && insideOutline(t.outline, cx, cz))) b.part = PART.lid;
  }
  try { build(); } finally { b.part = part; }
}

/** How far to move something so that it stands clear of the house's walls; nothing when it would have to go too far. */
export function clearOfWalls(g: Garden, [x, z]: Vec2, w: number, d: number, turn: number, y: number, h: number): Vec2 {
  const s = Math.abs(Math.sin(turn * Math.PI / 180)), c = Math.abs(Math.cos(turn * Math.PI / 180)), hw = (w * c + d * s) / 2, hd = (w * s + d * c) / 2;
  const walls = g.house.levels.filter((l) => l.floor < y + h - 0.05 && l.top > y + 0.3 && !l.spec.footprint.some((r) => x > r.x + 0.3 && x < r.x + r.w - 0.3 && z > r.z + 0.3 && z < r.z + r.d - 0.3)).flatMap((l) => l.spec.footprint.map((r) => grownRect(r, WALL_OUT + 0.012)));
  let dx = 0, dz = 0;
  for (let k = 0; k < 4; k++) {
    let moved = false;
    for (const r of walls) {
      const right = r.x + r.w - (x + dx - hw), left = x + dx + hw - r.x, down = r.z + r.d - (z + dz - hd), up = z + dz + hd - r.z, least = Math.min(right, left, down, up);
      if (least <= 1e-4) continue;
      if (least === right) dx += right; else if (least === left) dx -= left; else if (least === down) dz += down; else dz -= up;
      moved = true;
    }
    if (!moved) return Math.hypot(dx, dz) < 0.75 ? [dx, dz] : [0, 0];
  }
  return [0, 0];
}

// Soil above the ground -------------------------------------------------------------------------------------------

function planter(g: Garden, { item, i }: Entry): Trough {
  const { b, house } = g, w = item.w ?? 1.2, d = item.d ?? 0.5, h = item.h ?? 0.5, turn = item.rot ?? 0, at: Vec2 = item.at ? [item.at[0], item.at[1]] : [0, 0], y = g.standAt(at[0], at[1], item.y), [dx, dz] = clearOfWalls(g, at, w, d, turn, y, h), x = at[0] + dx, z = at[1] + dz, zone = house.yardAt(x, z), random = g.random(i);
  const leaf = item.color && leafy(item.color) ? foliage(item.color) : undefined, color = item.color && !leaf ? item.color : plainStyle(g) ? '#3d3b37' : '#8d857a', boarded = brown(color) && Math.max(w, d) > 1.05, square = Math.max(w, d) < 0.75, thick = boarded ? 0.034 : 0.028;
  b.place([x, y, z], turn, () => {
    if (boarded) boards(b, zone, w, d, h, color, random);
    else {
      // One cast shell, a little narrower at its foot when it is a pot, over a shadow gap.
      const surface: Surface = brown(color) ? { finish: 'clay', color } : lightnessOf(color) < 0.17 ? { finish: 'blackMetal', color } : { finish: 'concrete', color }, a = w / 2, e = d / 2, taper = square ? Math.min(w, d) * 0.08 : 0;
      // The short edges of the corners have to outlast the widest inset.
      const c = Math.max(taper, thick) * 0.62;
      const ring: Vec3[] = [[-a + c, 0, -e], [a - c, 0, -e], [a, 0, -e + c], [a, 0, e - c], [a - c, 0, e], [-a + c, 0, e], [-a, 0, e - c], [-a, 0, -e + c]];
      b.sweep(b.batch(zone, surface), [[taper, 0.028], [0, h - 0.007], [0.007, h], [thick - 0.006, h], [thick, h - 0.006], [thick, h - 0.12]], ring, { closed: true });
      b.box(b.batch(zone, { finish: 'plastic', color: '#1d1c1b' }, 'surface', false), [-a + taper + 0.03, 0, -e + taper + 0.03], [a - taper - 0.03, 0.032, e - taper - 0.03], { ...LOOSE, skip: ['T', 'B'] });
    }
    b.occluder([-w / 2, 0, -d / 2], [w / 2, h - 0.02, d / 2]);
    b.collider([-w / 2, 0, -d / 2], [w / 2, h, d / 2]);
  });
  const inner = slab([x, z], w - 2 * thick, d - 2 * thick, turn), soil = y + h - 0.045;
  heap(b, zone, { finish: 'soil' }, { outline: wound(inner), holes: [] }, soil - 0.03, 0.036, 0.006);
  if (y - g.groundAt(x, z) < 0.4) g.take('object', slab([x, z], w, d, turn), i);
  return { outline: inner, y: soil, ...(dx || dz ? { drawn: { outline: slab(at, w, d, turn), by: [dx, dz] as Vec2 } } : {}), planted: false, fill: (nursery) => fillPlanter(g, nursery, [x, z], w, d, turn, soil, random, leaf) };
}

/** A box of boards around corner posts, with a flat capping. */
export function boards(b: MeshBuilder, zone: Zone, w: number, d: number, h: number, color: string, random: Random): void {
  const tones = [0, 0.09, -0.09].map((k) => b.batch(zone, { finish: woodFinish(color), color: blend(color, k >= 0 ? '#e9d3ae' : '#1d150e', Math.abs(k)) })), any = (): Brush => tones[Math.floor(random() * 3)]!, t = 0.034, top = h - 0.026, n = Math.max(1, Math.round(top / 0.145)), a = w / 2, e = d / 2;
  for (let k = 0; k < n; k++) {
    const y = top * (k + 0.5) / n, tall = top / n - 0.004;
    for (const s of [-1, 1]) { bar(b, any(), [-a, y, s * (e - t / 2)], [a, y, s * (e - t / 2)], t, tall, { ease: 0.004 }); bar(b, any(), [s * (a - t / 2), y, -e + t], [s * (a - t / 2), y, e - t], t, tall, { ease: 0.004, caps: false }); }
  }
  for (const s of [-1, 1]) for (const r of [-1, 1]) b.box(any(), [s * (a - t - 0.03) - 0.03, 0.01, r * (e - t - 0.03) - 0.03], [s * (a - t - 0.03) + 0.03, h - 0.035, r * (e - t - 0.03) + 0.03], { ...LOOSE, skip: ['B'] });
  const wide = 0.085, y = h - 0.013, u = a + 0.012, v = e + 0.012;
  for (const s of [-1, 1]) { bar(b, any(), [-u, y, s * (v - wide / 2)], [u, y, s * (v - wide / 2)], wide, 0.026); bar(b, any(), [s * (u - wide / 2), y, wide - v], [s * (u - wide / 2), y, v - wide], wide, 0.026, { caps: false }); }
}

/** Plants for a planter the spec leaves open: one choice for all of a home's, with something trailing over the rim. */
function fillPlanter(g: Garden, nursery: Nursery, [x, z]: Vec2, w: number, d: number, turn: number, y: number, random: Random, leaf?: string): void {
  const long = Math.max(w, d), short = Math.min(w, d), crown = short / 2, single = long < 0.75, taste = g.house.random(single ? 'planters:square' : 'planters:long')(), dry = g.house.spec.lot.ground === 'desert';
  const put = (species: SpeciesName, u: number, v: number, height: number, radius: number): void => {
    const [px, pz] = turned([w >= d ? [u, v] : [v, u]], turn)[0]!;
    nursery.grow(species, x + px, z + pz, y, random, { height: height * (0.92 + random() * 0.16), radius: radius * (0.94 + random() * 0.12), leaf }, true);
  };
  if (single) {
    if (dry) put('agave', 0, 0, 0.42, crown * 1.15);
    else if (taste < 0.4) put('topiary-ball', 0, 0, crown * 2.1, crown * 1.12);
    else if (taste < 0.65) put('topiary-cone', 0, 0, 1.05, crown * 1.05);
    else if (taste < 0.85) put('fountain-grass', 0, 0, 0.72, crown * 1.5);
    else put('lavender', 0, 0, 0.5, crown * 1.35);
  } else for (let k = 0, n = Math.max(1, Math.round(long / Math.max(0.34, short * 0.86))); k < n; k++) {
    const u = ((k + 0.5) / n - 0.5) * (long - 0.06) + (random() - 0.5) * 0.05, v = (random() - 0.5) * Math.max(0, short - 0.34) * 0.8, wide = Math.min(long / n * 0.62, crown * 1.3);
    if (dry) put(k % 3 === 1 ? 'fountain-grass' : 'agave', u, v, 0.45, wide);
    else if (taste < 0.36) put('boxwood', u, v, 0.42, wide);
    else if (taste < 0.68) put(k % 2 ? 'lavender' : 'fountain-grass', u, v, k % 2 ? 0.45 : 0.7, wide);
    else put((['hydrangea', 'fern', 'boxwood'] as const)[k % 3]!, u, v, 0.55, wide);
  }
  for (let k = 0, n = Math.max(2, Math.round(long / 0.3)); k < n; k++) for (const s of [-1, 1]) if (random() < 0.8) put(dry ? 'sedum' : 'vinca', ((k + 0.5) / n - 0.5) * (long - 0.1) + (random() - 0.5) * 0.08, s * (crown - 0.075), 0.13, 0.13);
}

const PLOTS: readonly Vec2[] = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
const CROPS: readonly (readonly [species: SpeciesName, height: number, radius: number, apart: number])[] = [['lettuce', 0.17, 0.13, 0.27], ['tomato', 0.82, 0.19, 0.42], ['fern', 0.28, 0.12, 0.2], ['lettuce', 0.22, 0.15, 0.3], ['fescue', 0.26, 0.08, 0.17], ['rosemary', 0.36, 0.15, 0.32], ['zinnia', 0.3, 0.13, 0.26]];
/** Raised beds of boards with rows of vegetables. */
function vegetables(g: Garden, { item, i }: Entry): Trough[] {
  const { b, house } = g, random = g.random(i), turn = item.rot ?? 0, h = 0.29;
  return PLOTS.slice(0, clamp(Math.round(num(item.count) ?? 4), 1, 4)).map((plot, at): Trough => {
    const [x, z] = placed(item, [plot])[0]!, y = g.groundAt(x, z), zone = house.yardAt(x, z), soil = y + h - 0.045, first = Math.floor(random() * CROPS.length), inner = slab([x, z], 1.33, 0.93, turn);
    b.place([x, y, z], turn, () => { boards(b, zone, 1.4, 1, h, '#8b6242', random); b.collider([-0.7, 0, -0.5], [0.7, h, 0.5]); b.occluder([-0.7, 0, -0.5], [0.7, h - 0.03, 0.5]); });
    heap(b, zone, { finish: 'soil', color: '#3a2c20' }, { outline: wound(inner), holes: [] }, soil - 0.03, 0.036, 0.006);
    g.take('object', slab([x, z], 1.42, 1.02, turn), i);
    return { outline: inner, y: soil, planted: false, fill: (nursery) => {
      const cane = b.batch(zone, { finish: 'bamboo', color: '#b79a63' }, 'surface', false);
      for (let row = 0; row < 3; row++) {
        const [species, height, radius, apart] = CROPS[(first + at + row * 2) % CROPS.length]!, n = Math.floor(1.12 / apart);
        for (let k = 0; k < n; k++) {
          const [u, v] = turned([[(k + 0.5) / n * 1.18 - 0.59 + (random() - 0.5) * 0.03, (row - 1) * 0.28 + (random() - 0.5) * 0.03]], turn)[0]!, px = x + u, pz = z + v;
          nursery.grow(species, px, pz, soil, random, { height: height * (0.8 + random() * 0.35), radius: radius * (0.85 + random() * 0.25) }, true);
          if (species === 'tomato') b.cylinder(cane, [px + 0.03, soil - 0.05, pz], [px + 0.03 + (random() - 0.5) * 0.05, soil + 1.02, pz + (random() - 0.5) * 0.05], 0.006, { segments: 6, bevel: 0 });
        }
      }
    } };
  });
}

// Pergolas --------------------------------------------------------------------------------------------------------

/** What posts keep clear of: from and to along a side of a pergola. */
type Clear = readonly (readonly [from: number, to: number])[];
/** The nearest place to `at` that is clear, at most `most` metres away. */
const cleared = (at: number, most: number, clear: Clear): number | null => [at, ...clear.flat()].filter((v) => Math.abs(v - at) <= most && !clear.some(([from, to]) => v > from + 1e-6 && v < to - 1e-6)).sort((v, u) => Math.abs(v - at) - Math.abs(u - at))[0] ?? null;
/** Posts from `a` to `b`, evenly but for those that would stand before a window. They move beside it, or there is one less where the beam carries that far. */
function posts(a: number, b: number, bays: number, clear: Clear): number[] {
  const first = cleared(a, 0.3, clear) ?? a, last = cleared(b, 0.3, clear) ?? b, evenly = (n: number): number[] => Array.from({ length: n + 1 }, (_, k) => mix(first, last, k / n));
  for (let n = bays; n > 0; n--) {
    const at = evenly(n).map((v, k) => (k % n === 0 ? v : cleared(v, (last - first) / n * 0.35, clear))).filter((v) => v !== null);
    if (at.length === n + 1 && at.every((v, k) => k === 0 || v - at[k - 1]! < 4.3)) return at;
  }
  return evenly(bays);
}

function pergola(g: Garden, { item, i }: Entry, built: Built): void {
  const { b, house } = g, at: Vec2 = item.at ? [item.at[0], item.at[1]] : [0, 0], w = item.w ?? 4, d = item.d ?? 3, h = item.h ?? 2.6, turn = item.rot ?? 0, modern = item.style === 'modern', color = item.color ?? (modern ? '#2b2d30' : '#6b5440'), metal = modern && !brown(color), y = g.standAt(at[0], at[1], item.y), zone = house.yardAt(at[0], at[1]), random = g.random(i);
  const frame = b.batch(zone, frameOf(color, modern)), p = metal ? 0.1 : modern ? 0.12 : 0.14, over = modern ? 0 : 0.24, nx = Math.max(1, Math.ceil((w - 0.2) / 3)), walls = house.levels.filter((l) => l.floor < y + h && l.top > y + 1).flatMap((l) => l.spec.footprint.map((r) => grownRect(r, WALL_OUT + 0.004)));
  const walled = (x: number, z: number): boolean => { const [u, v] = turned([[x, z]], turn)[0]!, px = at[0] + u, pz = at[1] + v; return walls.some((r) => px > r.x && px < r.x + r.w && pz > r.z && pz < r.z + r.d); };
  // Each side reaches out as far as the house lets it.
  const reach = (sx: number, sz: number): number => {
    const full = (sx ? w : d) / 2 + over;
    for (let e = full; e > full - 1; e -= 0.02) if (![-0.47, -0.2, 0, 0.2, 0.47].some((t) => walled(sx ? sx * e : t * w, sz ? sz * e : t * d))) return e;
    return full;
  };
  const east = reach(1, 0), west = reach(-1, 0), south = reach(0, 1), north = reach(0, -1), ends = [-Math.min(west - p / 2, w / 2 - p / 2), Math.min(east - p / 2, w / 2 - p / 2), -Math.min(north - p / 2, d / 2 - p / 2), Math.min(south - p / 2, d / 2 - p / 2)] as const;
  // Windows and doors right beside it, with their shutters and the flowers under them, as seen along its long sides and its short ones.
  const before = (across: boolean): Clear => house.holes.flatMap((hole): [number, number][] => {
    const [x, , z] = wallPoint(hole.run, hole.at, 0, WALL_OUT), o = OUTWARD[hole.run.side], [[u, v], [ou, ov]] = turned([[x - at[0], z - at[1]], [o[0], o[2]]], -turn) as [Vec2, Vec2], facing = across ? ou : ov, off = across ? Math.min(...[ends[0], ends[1]].map((x) => (x - u) * ou)) : Math.min(...[ends[2], ends[3]].map((z) => (z - v) * ov)), half = hole.w / 2 + p / 2 + (hole.opening?.shutters ? 0.15 + clamp(hole.w / 2, 0.28, 0.6) : hole.opening?.box ? 0.12 : 0.05), along = across ? v : u;
    return hole.beyond || Math.abs(facing) < 0.9 || off < -0.3 || off > 1.2 || hole.sill > y + h || hole.head < y + 0.3 ? [] : [[along - half, along + half]];
  });
  const xs = posts(ends[0], ends[1], nx, before(false)), [z0, z1] = posts(ends[2], ends[3], 1, before(true)) as [number, number], x0 = xs[0]!, x1 = xs[xs.length - 1]!;
  b.place([at[0], y, at[1]], turn, () => {
    const shoe = b.batch(zone, { finish: 'blackMetal', color: '#2b2b2c' }, 'surface', false), small = b.small;
    for (const x of xs) for (const z of [z0, z1]) {
      const [px, , pz] = b.toWorld([x, 0, z]), low = Math.min(0, g.standAt(px, pz, item.y) - y);
      if (metal) { post(b, frame, x, z, low, h - 0.19, p); b.box(frame, [x - 0.085, low - 0.002, z - 0.085], [x + 0.085, low + 0.01, z + 0.085], { ...LOOSE, bevel: 0.002, skip: ['B'] }); }
      else {
        // A timber post stands off the ground on a steel shoe.
        post(b, frame, x, z, low + 0.035, h - (modern ? 0.19 : 0.012), p);
        b.box(shoe, [x - 0.02, low - 0.02, z - 0.02], [x + 0.02, low + 0.03, z + 0.02], { ...LOOSE, skip: ['T', 'B'] });
        b.box(shoe, [x - p / 2 - 0.004, low + 0.028, z - p / 2 - 0.004], [x + p / 2 + 0.004, low + 0.1, z + p / 2 + 0.004], { ...LOOSE, bevel: 0.002 });
      }
      b.collider([x - p / 2, low, z - p / 2], [x + p / 2, h, z + p / 2]);
      if (y + low - g.groundAt(px, pz) < 0.1) g.take('object', slab([px, pz], p + 0.04, p + 0.04, turn), i);
    }
    if (modern) {
      // A frame flush with the posts, and blades between its beams.
      const mid = h - 0.095, lean = metal ? 0.42 : 0;
      for (const z of [z0, z1]) bar(b, frame, [x0 - p / 2, mid, z], [x1 + p / 2, mid, z], p, 0.19);
      for (const x of xs) bar(b, frame, [x, mid, z0 + p / 2], [x, mid, z1 - p / 2], p, 0.19, { caps: false });
      for (let k = 0; k + 1 < xs.length; k++) {
        const s0 = xs[k]! + p / 2, s1 = xs[k + 1]! - p / 2, n = Math.max(1, Math.round((s1 - s0) / 0.155));
        for (let j = 0; j < n; j++) { const x = mix(s0, s1, (j + 0.5) / n); bar(b, frame, [x, h - 0.1, z0 + p / 2], [x, h - 0.1, z1 - p / 2], metal ? 0.022 : 0.036, 0.13, { up: [Math.sin(lean), Math.cos(lean), 0], ease: 0.004, caps: false }); }
      }
      return;
    }
    for (const z of [z0, z1]) for (const s of [-1, 1]) joist(b, frame, [-west, h - 0.2, z + s * (p / 2 + 0.023)], [east, h - 0.2, z + s * (p / 2 + 0.023)], 0.045, 0.19);
    for (let k = 0, n = Math.max(2, Math.round((east + west - 0.2) / 0.48)); k <= n; k++) { const x = mix(0.1 - west, east - 0.1, k / n); joist(b, frame, [x, h - 0.05, -north], [x, h - 0.05, south], 0.045, 0.14); }
    for (let k = 0, n = Math.max(2, Math.round((north + south - 0.16) / 0.42)); k <= n; k++) { const z = mix(0.08 - north, south - 0.08, k / n); bar(b, frame, [0.05 - west, h + 0.108, z], [east - 0.05, h + 0.108, z], 0.045, 0.036, { ease: 0.003 }); }
    // Braces and coach bolts tie the corners.
    const knee = Math.min(0.55, (x1 - x0) / (xs.length - 1) * 0.3);
    for (const z of [z0, z1]) for (const [x, s] of [[x0, 1], [x1, -1]] as const) bar(b, frame, [x + s * 0.045, h - 0.2 - knee, z], [x + s * (knee + 0.045), h - 0.17, z], 0.07, 0.07);
    b.small = true;
    for (const x of xs) for (const z of [z0, z1]) for (const s of [-1, 1]) for (const v of [-0.045, 0.045]) { const f = z + s * (p / 2 + 0.045); b.cylinder(shoe, [x + v * 0.6, h - 0.105 + v, f], [x + v * 0.6, h - 0.105 + v, f + s * 0.009], 0.011, { segments: 7, bevel: 0.003 }); }
    b.small = small;
  });
  if (typeof item.climber !== 'string' || item.climber === 'none') return;
  const vine = speciesFor(item.climber, 'climber');
  if (vine) overgrow(g, built, vine, i, at, turn, y, h, [x0, x1, z0, z1], p, zone, random); else g.problem(`pergola ${i} asks for ${item.climber}, which nothing grows as`);
}

// Gazebo ----------------------------------------------------------------------------------------------------------

/** Corners of an eight-sided outline with a flat side toward +Z, counter-clockwise from above. The way in lies between the last and the first. */
const octagon = (r: number, y = 0): Vec3[] => Array.from({ length: 8 }, (_, k): Vec3 => { const a = (k + 0.5) * Math.PI / 4; return [Math.sin(a) * r, y, Math.cos(a) * r]; });
function gazebo(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, at: Vec2 = item.at ? [item.at[0], item.at[1]] : [0, 0], r = item.r ?? 2.2, h = item.h ?? 3.2, turn = item.rot ?? 0, base = g.standAt(at[0], at[1], item.y), zone = house.yardAt(at[0], at[1]), trim = typeof item.trim === 'string' ? item.trim : '#f1efe9', paint = b.batch(zone, { finish: 'paintedWood', color: trim });
  const deck = g.tops.find((t) => t.kind === 'deck' && Math.abs(t.y - base) < 0.05 && insideOutline(t.outline, at[0], at[1])), y = deck ? base : base + 0.16, wood = deck?.entry?.item.color ?? '#9a7a55', eave = Math.max(2.2, h * 0.75), peak = Math.max(eave + 1, h * 1.17), column = r * 0.92, neck = eave - 0.2;
  b.place([at[0], y, at[1]], turn, () => {
    const feet = octagon(column), flat = ([x, , z]: Vec3): Vec2 => [x, z];
    if (!deck) {
      const floor = octagon(r);
      b.polygon(b.batch(zone, { finish: 'decking', color: wood }, 'surface', false), floor);
      floor.forEach((p, k) => { const q = floor[(k + 1) % 8]!; b.quad(paint, [p[0], -0.17, p[2]], [q[0] - p[0], 0, q[2] - p[2]], [0, 0.17, 0]); });
    }
    // Turned columns between square blocks.
    feet.forEach(([x, , z], k) => b.place([x, 0, z], (k + 0.5) * 45, () => {
      for (const [y0, y1, s] of [[0, 0.16, 0.062], [0.16, 0.86, 0.05], [neck - 0.42, neck, 0.05], [neck - 0.05, neck, 0.064]] as const) b.box(paint, [-s, y0, -s], [s, y1, s], { ...LOOSE, bevel: 0.006, skip: ['B'] });
      b.lathe(paint, [0, 0.86, 0], [[0.048, 0], [0.034, 0.02], [0.034, 0.03], [0.047, 0.05], [0.038, 0.075], [0.044, (neck - 1.28) * 0.5], [0.036, neck - 1.36], [0.047, neck - 1.33], [0.034, neck - 1.31], [0.048, neck - 1.28]], 12);
      b.collider([-0.06, 0, -0.06], [0.06, neck, 0.06]);
    }));
    b.sweep(paint, [[-0.045, neck], [-0.045, eave], [0.045, eave], [0.045, neck]], feet, { closed: true });
    // Curved brackets under the beam, and rails on all sides but the way in.
    feet.forEach((p, k) => {
      const q = feet[(k + 1) % 8]!, l = gap(flat(p), flat(q)), size = Math.min(0.34, l * 0.32);
      b.place(p, Math.atan2(-(q[2] - p[2]), q[0] - p[0]) * 180 / Math.PI, () => { bracket(b, paint, 0.05, neck, 1, size); bracket(b, paint, l - 0.05, neck, -1, size); });
      if (k === 7) return;
      const s = toward(flat(p), flat(q), 0.055 / l), e = toward(flat(q), flat(p), 0.055 / l);
      buildRail(g, zone, [[s[0], 0, s[1]], [e[0], 0, e[1]]], { style: 'colonial', color: trim }, { height: 0.86, ends: false });
    });
    // A seat around the far sides.
    const seat = b.batch(zone, { finish: woodFinish(wood), color: wood }), back = octagon(column - 0.08).map(flat), lip = octagon(column - 0.5).map(flat);
    for (let k = 1; k < 6; k++) {
      const [p, q, e, s] = [back[k]!, back[k + 1]!, lip[k + 1]!, lip[k]!], m = toward(s, e, 0.5), xs = [p, q, e, s].map((c) => c[0]), zs = [p, q, e, s].map((c) => c[1]);
      b.prism(seat, [p, q, e, s], 0.41, 0.445, { bottom: true, bake: false });
      post(b, paint, m[0] * 1.03, m[1] * 1.03, 0, 0.41, 0.06);
      b.collider([Math.min(...xs), 0, Math.min(...zs)], [Math.max(...xs), 0.44, Math.max(...zs)]);
    }
    dome(b, zone, paint, r * 1.2, eave, peak, item.color ?? '#3f444b', trim);
    // A lantern hangs from the peak.
    const iron = b.batch(zone, { finish: 'blackMetal', color: '#232325' }, 'surface', false), glow = eave - 0.1;
    b.cylinder(iron, [0, glow + 0.23, 0], [0, peak + 0.1, 0], 0.006, { segments: 6 });
    b.lathe(iron, [0, glow, 0], [[0, -0.02], [0.075, -0.02], [0.075, 0], [0.066, 0.004]], 10);
    b.lathe(iron, [0, glow + 0.18, 0], [[0.08, 0], [0.08, 0.01], [0.03, 0.05], [0, 0.06]], 10);
    b.lathe(b.batch(zone, { finish: 'porcelain', color: '#e8dcc2' }, 'shade', false), [0, glow, 0], [[0.062, 0.004], [0.062, 0.18]], 12);
    house.luminaires.push({ zone, kind: 'pendant', position: b.toWorld([0, glow - 0.06, 0]), lumens: 520, facing: [0, -1, 0] });
  });
  if (!deck) { const ring = turned(octagon(r).map(([x, , z]): Vec2 => [x, z]), turn).map((p): Vec2 => [p[0] + at[0], p[1] + at[1]]); g.take('object', ring, i); stand(g, { outline: wound(ring), holes: [] }, y); }
  gangway(g, i, at, turn, deck ? (deck.entry?.item.d ?? 2 * r) / 2 : r * 0.92, y, zone, wood, trim);
}

/** A quarter arch cut from a board. It reaches `size` metres along X, to the side `s` gives, and hangs as far below `y`. */
function bracket(b: MeshBuilder, brush: Brush, x: number, y: number, s: 1 | -1, size: number): void {
  const r = size - 0.035, arc = Array.from({ length: 7 }, (_, k): Vec2 => { const a = Math.PI / 2 * (1 + k / 6); return [size + Math.cos(a) * r, Math.sin(a) * r - size]; }), face = ([[0, 0], [size, 0], ...arc, [0, -size]] as Vec2[]).map(([u, v]): Vec2 => [x + s * u, y + v]);
  cutout(b, brush, s > 0 ? face.reverse() : face, 0.028);
}

/** Eight sides of shingles that flare at the eaves, with a little lantern roof on top. */
function dome(b: MeshBuilder, zone: Zone, paint: Brush, r: number, eave: number, peak: number, cover: string, trim: string): void {
  const roof = b.batch(zone, { finish: 'roofShingle', color: cover }), under = b.batch(zone, { finish: 'paintedWood', color: blend(trim, '#8d877b', 0.1) }, 'surface', false), cap = b.batch(zone, { finish: 'roofShingle', color: blend(cover, '#000000', 0.18) }), rings = [octagon(r, eave + 0.03), octagon(r * 0.6, eave + (peak - eave) * 0.37), octagon(r * 0.13, peak)], small = octagon(r * 0.12), hat = octagon(r * 0.19), top = peak + 0.2, lip = 0.13;
  for (let k = 0; k < 8; k++) {
    const j = (k + 1) % 8, p = rings[0]![k]!, q = rings[0]![j]!, s = small[k]!, t = small[j]!, u = hat[k]!, v = hat[j]!;
    for (let n = 0; n < 2; n++) {
      const [a, c, d, e] = [rings[n]![k]!, rings[n]![j]!, rings[n + 1]![j]!, rings[n + 1]![k]!];
      b.polygon(roof, [a, c, d, e]);
      b.polygon(under, [a, e, d, c].map(([x, y, z]): Vec3 => [x * 0.985, y - 0.06, z * 0.985]), LOOSE);
      bar(b, cap, a, e, 0.09, 0.022, { caps: false, ease: 0.008 });
    }
    b.quad(paint, [p[0], p[1] - lip, p[2]], [q[0] - p[0], 0, q[2] - p[2]], [0, lip, 0], LOOSE);
    b.quad(paint, [s[0], peak - 0.08, s[2]], [t[0] - s[0], 0, t[2] - s[2]], [0, top - peak + 0.08, 0], LOOSE);
    b.polygon(roof, [[u[0], top, u[2]], [v[0], top, v[2]], [0, top + r * 0.17, 0]], LOOSE);
    b.polygon(under, [[u[0], top, u[2]], [0, top, 0], [v[0], top, v[2]]], LOOSE);
  }
  b.lathe(paint, [0, top + r * 0.15, 0], [[0.05, 0], [0.03, 0.04], [0.02, 0.06], [0.05, 0.1], [0.055, 0.13], [0.04, 0.165], [0.012, 0.19], [0.006, 0.27], [0, 0.275]], 12);
}

/** A boardwalk from the way into something built over water to the shore, and steps down from there. */
function gangway(g: Garden, i: number, at: Vec2, turn: number, from: number, y: number, zone: Zone, wood: string, trim: string): void {
  const { b, house } = g, half = 0.62, going = 0.3, world = (x: number, z: number): Vec2 => { const [u, v] = turned([[x, z]], turn)[0]!; return [at[0] + u, at[1] + v]; }, wet = (z: number): boolean => [-0.5, 0, 0.5].some((x) => g.hard.some((h) => h.kind === 'water' && insideOutline(h.outline, ...world(x, z))));
  let to = from;
  if (wet(from + 0.15) || wet(from + 0.6)) while (to < from + 8 && (wet(to) || wet(to + 0.35))) to += 0.1;
  const low = g.standAt(...world(0, to + 0.5)), drop = y - low, n = Math.max(1, Math.round(drop / 0.16)), bridge = to > from + 0.3, dark = b.batch(zone, { finish: woodFinish(blend(wood, '#1c1611', 0.4)), color: blend(wood, '#1c1611', 0.4) }), boards = b.batch(zone, { finish: 'decking', color: wood }, 'surface', false), side = b.batch(zone, { finish: woodFinish(wood), color: wood });
  const region = (z0: number, z1: number): Outline => wound([world(-half, z0), world(half, z0), world(half, z1), world(-half, z1)]);
  b.place([at[0], y, at[1]], turn, () => {
    if (bridge) {
      b.quad(boards, [-half, 0, to], [2 * half, 0, 0], [0, 0, from - to]);
      for (const s of [-1, 1]) bar(b, side, [s * half, -0.09, from], [s * half, -0.09, to], 0.036, 0.19);
      bar(b, side, [-half, -0.09, to - 0.018], [half, -0.09, to - 0.018], 0.036, 0.186);
      for (let k = 0, m = Math.max(1, Math.round((to - from) / 1.5)); k <= m; k++) for (const s of [-1, 1]) post(b, dark, s * (half - 0.1), mix(from + 0.1, to - 0.12, k / m), -drop - 1.1, -0.02, 0.1);
    }
    for (let k = 0; k < n - 1; k++) {
      const top = -drop * (k + 1) / n, z = to + k * going, x = half - 0.03;
      b.quad(boards, [-x, top, z + going + 0.02], [2 * x, 0, 0], [0, 0, -going - 0.02]);
      b.quad(side, [-x, top - 0.035, z + going + 0.02], [2 * x, 0, 0], [0, 0.035, 0], LOOSE);
      b.quad(dark, [-x, top, z + 0.004], [2 * x, 0, 0], [0, drop / n - 0.036, 0], LOOSE);
      if (k === n - 2) b.quad(dark, [-x, -drop - 0.03, z + going], [2 * x, 0, 0], [0, drop / n, 0], LOOSE);
    }
    if (n > 1) for (const s of [-1, 1]) {
      // Seen from the side that +X points to, this runs clockwise.
      const end = to + (n - 1) * going + 0.03, x = s * half, face: Vec3[] = [[x, -drop - 0.05, to], [x, -drop - 0.05, end], [x, -drop + drop / n, end], [x, 0, to + 0.02], [x, 0, to]], inner = face.map(([u, v, z]): Vec3 => [u - s * 0.032, v, z]);
      b.polygon(side, s > 0 ? [...face].reverse() : face, LOOSE);
      b.polygon(side, s > 0 ? inner : [...inner].reverse(), LOOSE);
      bar(b, side, [x - s * 0.016, -0.004, to + 0.02], [x - s * 0.016, -drop + drop / n - 0.004, end], 0.034, 0.012, { ease: 0.002 });
    }
  });
  if (bridge) {
    for (const s of [-1, 1]) { const [a, c] = [world(s * (half - 0.02), from + 0.06), world(s * (half - 0.02), to - 0.06)]; buildRail(g, zone, [[a[0], y, a[1]], [c[0], y, c[1]]], { style: 'colonial', color: trim }, { height: 0.9 }); }
    stand(g, { outline: region(from - 0.05, to), holes: [] }, y);
    g.take('deck', region(from, to), i);
  }
  if (n < 2) return;
  const steps = region(to, to + (n - 1) * going), xs = steps.map((p) => p[0]), zs = steps.map((p) => p[1]), x = Math.min(...xs), z = Math.min(...zs), down = turned([[0, 1]], turn)[0]!, alongX = Math.abs(down[0]) > 0.5, falling = alongX ? down[0] > 0 : down[1] > 0;
  house.walkable.push({ rect: { x, z, w: Math.max(...xs) - x, d: Math.max(...zs) - z }, y: falling ? y : low, rise: { axis: alongX ? 'x' : 'z', y1: falling ? low : y } });
  g.take('steps', region(to, to + (n - 1) * going + 0.6), i);
}

// Greenhouse ------------------------------------------------------------------------------------------------------

/** A glasshouse on a brick curb, its ridge along the longer side and its door in the gable that a path leads to. */
function greenhouse(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, at: Vec2 = item.at ? [item.at[0], item.at[1]] : [0, 0], w = item.w ?? 3.6, d = item.d ?? 2.4, h = item.h ?? 2.7, y = g.groundAt(at[0], at[1]), zone = house.yardAt(at[0], at[1]), random = g.random(i), long = Math.max(w, d), deep = Math.min(w, d), color = item.color ?? '#eceee9';
  const ends = [...g.paths.values()].flatMap(({ line }) => [line[0]!, line[line.length - 1]!]), turn = [0, 180].map((flip) => { const t = (item.rot ?? 0) + (w >= d ? 0 : 90) + flip, [x, z] = turned([[long / 2 + 0.6, 0]], t)[0]!, end: Vec2 = [at[0] + x, at[1] + z]; return { t, far: Math.min(...ends.map((p) => gap(p, end)), 40 + gap(end, [0, 0])) }; }).sort((p, q) => p.far - q.far)[0]!.t;
  const a = long / 2, e = deep / 2, curb = 0.42, sill = curb + 0.03, eave = Math.max(1.9, h * 0.62), door = 0.46, frame = b.batch(zone, { finish: 'gloss', color }), fine = b.batch(zone, { finish: 'gloss', color }, 'surface', false), glass = b.batch(zone, { finish: 'gloss', color: '#e6f0ec' }, 'glass', false), brick = b.batch(zone, { finish: 'brick', color: '#93604a' });
  const roofAt = (z: number): number => h - (h - eave) * Math.abs(z) / e, pane = (...p: Vec3[]): void => b.polygon(glass, p, LOOSE);
  b.place([at[0], y, at[1]], turn, () => {
    // A brick curb with a sill, open at the door.
    const t = 0.11;
    for (const [x0, z0, x1, z1] of [[-a, -e, a, -e + t], [-a, e - t, a, e], [-a, -e + t, -a + t, e - t], [a - t, -e + t, a, -door - 0.03], [a - t, door + 0.03, a, e - t]] as const) {
      b.box(brick, [x0, -0.2, z0], [x1, curb, z1], { skip: ['B', 'T'] });
      b.box(frame, [x0 - 0.015, curb, z0 - 0.015], [x1 + 0.015, sill, z1 + 0.015], { ...LOOSE, bevel: 0.006 });
      b.collider([x0, 0, z0], [x1, eave, z1]);
    }
    // Posts, eaves, ridge, and a bar between every two panes. No two panes lie in quite the same plane.
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) post(b, frame, sx * (a - 0.035), sz * (e - 0.035), curb, eave, 0.07);
    const n = Math.max(2, Math.round((long - 0.1) / 0.62)), lean = (): number => (random() - 0.5) * 0.005;
    for (const s of [-1, 1]) {
      bar(b, frame, [-a, eave, s * (e - 0.03)], [a, eave, s * (e - 0.03)], 0.07, 0.07);
      b.tube(frame, [[-a - 0.03, eave + 0.012, s * (e + 0.05)], [a + 0.03, eave - 0.012, s * (e + 0.05)]], 0.034, { segments: 8 });
      bar(b, fine, [-a + 0.03, (eave + h) / 2 + 0.01, s * e / 2], [a - 0.03, (eave + h) / 2 + 0.01, s * e / 2], 0.022, 0.03, { ease: 0.003, caps: false });
      for (let k = 0; k <= n; k++) {
        const x = mix(-a + 0.05, a - 0.05, k / n), main = k % 3 === 0;
        if (k > 0 && k < n) bar(b, fine, [x, sill, s * (e - 0.03)], [x, eave, s * (e - 0.03)], 0.026, 0.04, { up: [0, 0, 1], ease: 0.003, caps: false });
        bar(b, main ? frame : fine, [x, eave + 0.02, s * (e - 0.01)], [x, h - 0.01, s * 0.02], main ? 0.045 : 0.026, main ? 0.05 : 0.036, { ease: 0.003, caps: false });
        if (k === n) continue;
        const x1 = mix(-a + 0.05, a - 0.05, (k + 1) / n), z = s * (e - 0.025), l0 = lean(), l1 = lean(), wall: Vec3[] = [[x, sill, z + l0], [x1, sill, z - l0], [x1, eave, z - l0], [x, eave, z + l0]], roof: Vec3[] = [[x, eave + 0.03 + l1, s * e], [x1, eave + 0.03 - l1, s * e], [x1, h - l1, 0], [x, h + l1, 0]];
        pane(...(s > 0 ? wall : wall.reverse())); pane(...(s > 0 ? roof : roof.reverse()));
      }
    }
    bar(b, frame, [-a - 0.02, h + 0.02, 0], [a + 0.02, h + 0.02, 0], 0.075, 0.07);
    for (const s of [-1, 1]) {
      const x = s * (a - 0.03), m = Math.max(2, Math.round(deep / 1.24) * 2), even = Array.from({ length: m + 1 }, (_, k) => mix(-e + 0.05, e - 0.05, k / m)), jamb = (z: number): boolean => s > 0 && Math.abs(Math.abs(z) - door - 0.04) < 1e-6, cuts = s > 0 ? [...even.filter((z) => Math.abs(z) > door + 0.12), -door - 0.04, door + 0.04].sort((p, q) => p - q) : even;
      for (const z of [-1, 1]) bar(b, frame, [x, eave, z * (e - 0.02)], [x, h, 0], 0.05, 0.06, { caps: false });
      bar(b, fine, [x, eave, -e + 0.05], [x, eave, e - 0.05], 0.045, 0.045, { ease: 0.003 });
      cuts.forEach((z0, k) => {
        if (k > 0 && k < cuts.length - 1) bar(b, jamb(z0) ? frame : fine, [x, jamb(z0) ? 0 : sill, z0], [x, roofAt(z0), z0], 0.04, jamb(z0) ? 0.06 : 0.026, { up: [0, 0, 1], ease: 0.003, caps: false });
        const z1 = cuts[k + 1];
        if (z1 === undefined) return;
        const low: Vec3[] = [[x, sill, z0], [x, sill, z1], [x, eave, z1], [x, eave, z0]], high: Vec3[] = [[x, eave, z0], [x, eave, z1], [x, Math.max(eave + 0.005, roofAt(z1)), z1], ...(z0 < -0.01 && z1 > 0.01 ? [[x, h, 0] as Vec3] : []), [x, Math.max(eave + 0.005, roofAt(z0)), z0]];
        if (!(jamb(z0) && jamb(z1))) pane(...(s > 0 ? low.reverse() : low));
        pane(...(s > 0 ? high.reverse() : high));
      });
    }
    // The door stands open.
    b.place([a + 0.01, 0, -door], 6, () => {
      const wide = 2 * door - 0.02, tall = eave - 0.05, kick = wide - 0.1;
      for (const x of [0.03, wide - 0.03]) post(b, frame, x, 0, 0.03, tall, 0.045);
      for (const v of [0.09, 0.75, tall - 0.03]) bar(b, frame, [0.03, v, 0], [wide - 0.03, v, 0], 0.04, v < 0.1 ? 0.12 : 0.05, { caps: false });
      b.quad(fine, [0.05, 0.12, 0.004], [kick, 0, 0], [0, 0.61, 0], LOOSE); b.quad(fine, [wide - 0.05, 0.12, -0.004], [-kick, 0, 0], [0, 0.61, 0], LOOSE);
      pane([0.05, 0.77, 0], [wide - 0.05, 0.77, 0], [wide - 0.05, tall - 0.05, 0], [0.05, tall - 0.05, 0]);
      b.tube(b.batch(zone, { finish: 'blackMetal' }, 'surface', false), [[wide - 0.055, 1, 0.02], [wide - 0.055, 1, 0.06], [wide - 0.055, 1.14, 0.06], [wide - 0.055, 1.14, 0.02]], 0.006, { segments: 6 });
      b.collider([0, 0, -0.03], [wide, tall, 0.03]);
    });
    // A brick aisle between gravel, and slatted benches with seedlings.
    b.box(b.batch(zone, { finish: 'brickPaver', color: '#9a6a54' }, 'surface', false), [-a + 0.12, -0.05, -0.5], [a + 0.05, 0.022, 0.5], { bevel: 0.004, occlude: false, skip: ['B'] });
    for (const s of [-1, 1]) b.quad(b.batch(zone, { finish: 'gravel', color: '#a39a8a' }, 'surface', false), [-a + 0.1, 0.015, s > 0 ? e - 0.1 : -0.5], [long - 0.2, 0, 0], [0, 0, -(e - 0.6)]);
    const timber = b.batch(zone, { finish: 'oak', color: '#a98a62' }), slats = b.batch(zone, { finish: 'oak', color: '#b3946b' }, 'surface', false), clay: Surface = { finish: 'clay', color: '#b2714c' }, wide = Math.min(0.62, e - 0.72), x0 = -a + 0.18, x1 = a - 0.3, top = 0.78;
    if (wide > 0.25) for (const s of [-1, 1]) {
      const near = s * (e - 0.15), far = s * (e - 0.15 - wide), lo = Math.min(near, far);
      for (const shelf of [top, 0.3]) for (let k = 0, m = Math.round(wide / 0.085); k < m; k++) { const z = lo + (k + 0.5) / m * wide; b.box(slats, [x0, shelf - 0.02, z - 0.034], [x1, shelf, z + 0.034], { ...LOOSE, bevel: 0.003 }); }
      for (const z of [near, far]) {
        bar(b, timber, [x0, top - 0.055, z], [x1, top - 0.055, z], 0.03, 0.07);
        for (let k = 0, m = Math.max(1, Math.round((x1 - x0) / 1.4)); k <= m; k++) post(b, timber, mix(x0 + 0.04, x1 - 0.04, k / m), z, 0, top - 0.02, 0.05);
      }
      b.collider([x0, 0, lo], [x1, top, lo + wide]); b.occluder([x0, top - 0.05, lo], [x1, top, lo + wide]);
      for (let x = x0 + 0.14; x < x1 - 0.1; x += 0.2 + random() * 0.16) for (const v of [0.27, 0.72]) {
        if (random() < 0.2) continue;
        const r = 0.055 + random() * 0.045, z = lo + wide * v + (random() - 0.5) * 0.05, [px, py, pz] = b.toWorld([x, pot(b, zone, [x, z], top, r, r * 1.75, clay, random), z]), kind = random();
        house.plants.push(plantOf(kind < 0.3 ? 'tomato' : kind < 0.55 ? 'lettuce' : kind < 0.75 ? 'rosemary' : kind < 0.9 ? 'fern' : 'echeveria', { x: px, z: pz, y: py }, random, { height: 0.12 + random() * 0.22, radius: r * (1.1 + random() * 0.5) }));
      }
      for (let k = 0; k < 3; k++) { const r = 0.11 + random() * 0.05; pot(b, zone, [mix(x0 + 0.3, x1 - 0.3, (k + random()) / 3), lo + wide * 0.5], 0.3, r, r * 1.5, clay, random); }
    }
  });
  g.take('object', slab(at, long + 0.1, deep + 0.1, turn), i);
}

// Lights and climbers ---------------------------------------------------------------------------------------------

/** Warm bulbs on a sagging cable, between poles or from what already stands there. */
function festoon(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, path = (item.path ?? []).map((p): Vec2 => [p[0]!, p[1]!]), first = path[0], last = path[path.length - 1];
  if (!first || !last || path.length < 2) { g.problem(`string-lights ${i} have no path`); return; }
  const h = item.h ?? 2.6, sag = num(item.sag) ?? 0.3, middle = path[path.length >> 1]!, base = g.standAt(first[0], first[1], item.y), y = base + h, zone = house.yardAt(middle[0], middle[1]), steel = b.batch(zone, { finish: 'blackMetal', color: '#26272a' }), cable = b.batch(zone, { finish: 'rubber', color: '#17181a' }, 'surface', false), glow = b.batch(zone, { finish: 'porcelain', color: '#fff3da' }, 'shade', false), closed = path.length > 3 && gap(first, last) < 0.05, small = b.small;
  if (item.posts !== false) for (const [x, z] of closed ? path.slice(0, -1) : path) {
    const low = item.y === undefined ? g.standAt(x, z) : base;
    b.cylinder(steel, [x, low, z], [x, y + 0.06, z], 0.026, { top: 0.022, segments: 12, bevel: 0.006 });
    b.cylinder(steel, [x, low - 0.002, z], [x, low + 0.014, z], 0.085, { segments: 16, bevel: 0.004 });
    b.collider([x - 0.05, low, z - 0.05], [x + 0.05, y, z + 0.05]);
    if (low - g.groundAt(x, z) < 0.1) g.take('object', disc([x, z], 0.09, 0.09, 8), i);
  }
  for (let k = 0; k + 1 < path.length; k++) {
    const p = path[k]!, q = path[k + 1]!, l = gap(p, q), n = Math.max(2, Math.round(l / 0.5)), dip = sag * Math.min(1, l / 4), at = (t: number): Vec3 => [mix(p[0], q[0], t), y - dip * 4 * t * (1 - t), mix(p[1], q[1], t)];
    b.tube(cable, Array.from({ length: n * 2 + 1 }, (_, j) => at(j / (n * 2))), 0.0042, { segments: 5, caps: false });
    b.small = true;
    for (let j = 0; j < n; j++) {
      const [x, v, z] = at((j + 0.5) / n);
      b.lathe(cable, [x, v - 0.058, z], [[0.0135, 0], [0.0145, 0.012], [0.0125, 0.034], [0.006, 0.044], [0.004, 0.058]], 8);
      b.lathe(glow, [x, v - 0.058, z], [[0, -0.062], [0.013, -0.058], [0.0245, -0.043], [0.027, -0.028], [0.021, -0.01], [0.012, 0]], 9);
    }
    b.small = small;
    for (let j = 0, m = Math.max(1, Math.round(l / 2.6)); j < m; j++) { const [x, v, z] = at((j + 0.5) / m); house.luminaires.push({ zone, kind: 'pendant', position: [x, v - 0.14, z], lumens: 58 * n / m, facing: [0, -1, 0] }); }
  }
}
