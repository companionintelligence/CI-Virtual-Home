import type { Brush, MeshBuilder, Surface, Vec2, Vec3, Zone } from '../../geometry/MeshBuilder';
import { hedgeAlong } from '../../foliage/species';
import { foliage } from './planting';
import { hashOf } from '../../furniture/registry';
import { distanceToOutline, insideOutline } from '../../landscape/outline';
import { storeyFenced } from '../stairs/guards';
import { COURSED, blend, lightnessOf, woodFinish } from '../surfaces';
import { LAID } from './earthworks';
import { lineOf, outlineOf, type Entry, type Garden, type Item } from './garden';
import { facing } from './raised';
import { buildRail } from './rails';
import { along, gap, lengthOf, offsetLine, offsetLoop, resample, ribbon, toward, type Outline } from './shapes';
import { withHouse } from './structures';

/** Thick walls are solid blocks people can stand on. */
export const isBlock = (item: Item): boolean => item.type === 'wall-low' && (item.t ?? 0.25) >= 0.9;
/** Top of a wall. One drawn as tall as a storey grows with it. */
export const wallTopOf = (g: Garden, item: Item, base: number): number => { const h = item.h ?? 0.6; return item.y === undefined && h >= 2.45 ? g.house.spec.lift(h) : base + h; };

/** Whether an item keeps people out: a hedge, a fence or a wall above the hip. */
export const closes = (item: Item): boolean => item.type === 'garden-wall' || (item.type as string) === 'railings' || ((item.type as string) === 'field-wall' && (item.h ?? 1) > 0.75) || (item.type === 'hedge' ? (item.h ?? 1) > 0.7 : item.type === 'fence' ? (item.h ?? FENCE[item.style ?? 'picket']?.[0] ?? 1) > 0.6 : item.type === 'wall-low' && (item.h ?? 0.6) > 0.75);

export function buildBarriers(g: Garden): void {
  // A fence drawn on an upper floor is the railing of its stairwell.
  for (const entry of cornered(g.entries.filter(({ item }) => !storeyFenced(g.house, item) && !inPool(g, item))).flatMap((e) => parted(g, e))) withHouse(g, entry.item, () => { raiseBarrier(g, entry); });
}
/** Builds a barrier on the ground as it lies: stepped, or along the slope. */
export function raiseBarrier(g: Garden, whole: Entry): void {
  for (const entry of stepped(g, whole)) if (follows(g, entry)) g.over(() => { buildBarrier(g, entry); }); else buildBarrier(g, entry);
}

/** What goes down a slope in level pieces, and how much one may lie over the next: brick and boarded fences do, whatever is rendered, laid dry, clipped or railed goes along with the slope. */
const STEPS: Readonly<Record<string, number>> = { privacy: 2, 'slat-h': 2, glass: 1.8, brick: 2.4, ashlar: 2.4, timber: 2 };
const stepOf = (item: Item): number | undefined => (item.type === 'fence' ? STEPS[item.style ?? 'picket'] : item.type === 'wall-low' ? STEPS[item.surface as string | undefined ?? 'stucco'] : undefined);
/** Whether a barrier stands on the open ground of a sloping lot, for most of its way: one place alone, a terrace it crosses in the middle say, tells nothing about the rest. */
const onLand = (g: Garden, item: Item): boolean => {
  if (item.y !== undefined || !g.house.land || g.lying) return false;
  const line = lineOf({ ...item, meander: undefined }), long = line.length > 1 ? lengthOf(line) : 0, n = Math.max(2, Math.min(24, Math.ceil(long)));
  return long > 0.02 && Array.from({ length: n }, (_, k) => along(line, long * (k + 0.5) / n).at).filter(([x, z]) => Math.abs(g.standAt(x, z) - g.house.landAt(x, z)) < LAID + 0.03).length * 2 > n;
};
/** Whether a barrier is built as on level ground and then laid over the slope. */
const follows = (g: Garden, { item }: Entry): boolean => !isBlock(item) && stepOf(item) === undefined && onLand(g, item);
/** A barrier that steps, as one level piece for each bay: every one stands on the highest ground under it, and its foot closes the gap below. */
function stepped(g: Garden, entry: Entry): Entry[] {
  const { item, i } = entry, bay = stepOf(item);
  if (bay === undefined || !onLand(g, item)) return [entry];
  const line = lineOf(item, g.random(i)), out: Entry[] = [];
  for (let k = 0; k + 1 < line.length; k++) {
    const p = line[k]!, q = line[k + 1]!, l = gap(p, q), n = Math.max(1, Math.round(l / bay));
    let from = 0;
    for (let m = 1; m <= n; m++) {
      const highest = (a: number, c: number): number => Math.max(...[0, 0.25, 0.5, 0.75, 1].map((t) => g.standAt(...toward(p, q, (a + (c - a) * t) / n))));
      // Bays at one height stay one piece.
      if (m < n && Math.abs(highest(from, m) - highest(m, m + 1)) < 0.03) continue;
      const y = highest(from, m);
      out.push({ item: { ...item, path: [toward(p, q, from / n), toward(p, q, m / n)].map(([x, z]): [number, number] => [x, z]), from: undefined, to: undefined, smooth: undefined, meander: undefined, y }, i: i + out.length / 64 });
      from = m;
    }
  }
  return out;
}
/** The lowest ground under a line. */
const lowest = (g: Garden, line: Outline): number => Math.min(...line.flatMap((p, k) => { const q = line[k + 1] ?? p; return [0, 0.5].map((t) => g.groundAt(...toward(p, q, t))); }));


/** A hedge drawn across a drive leaves room for the car, and one with `gaps` a way through at each of them. */
function parted(g: Garden, entry: Entry): Entry[] {
  const { item, i } = entry, path = item.type === 'hedge' && item.path?.map((p): Vec2 => [p[0]!, p[1]!]);
  if (!path || path.length < 2) return [entry];
  const drives = g.entries.filter((e) => e.item.type === 'driveway').map((e) => outlineOf(e.item)), points = resample(path, 0.1), free = points.map((p) => !drives.some((o) => insideOutline(o, p[0], p[1])));
  const { gaps = [] } = item as { gaps?: { at: number; w: number }[] }, long = lengthOf(path);
  for (const { at, w } of gaps) { if (at < 0 || at > long) g.problem(`hedge ${i}: the gap at ${at} lies outside its ${long.toFixed(1)} m`); points.forEach((_, k) => { if (Math.abs(long * k / (points.length - 1) - at) < w / 2 - 0.2) free[k] = false; }); }
  if (free.every(Boolean)) return [entry];
  const runs: Vec2[][] = [];
  free.forEach((yes, k) => { if (!yes) return; if (k === 0 || !free[k - 1]) runs.push([]); runs.at(-1)!.push(points[k]!); });
  // It ends a hand's breadth beside the drive.
  return runs.map((run) => run.slice(run[0] === points[0] ? 0 : 3, run.at(-1) === points.at(-1) ? undefined : -3)).filter((run) => run.length > 6).map((run) => ({ item: { ...item, path: drawnAs([run[0]!, ...path.filter((p) => run.some((q) => gap(p, q) < 0.051) && gap(p, run[0]!) > 0.1 && gap(p, run.at(-1)!) > 0.1), run.at(-1)!]) }, i }));
}

const endsOf = ({ type, path, from, to, smooth, meander }: Item): Outline | null => { const line = path && path.length > 1 ? path : from && to ? [from, to] : null; return type !== 'wall-low' || !line || smooth || meander ? null : line.map((p): Vec2 => [p[0]!, p[1]!]); };
/** Where a low wall drawn as a short block stands in a pool, or null: that is part of its fountain. */
export function inPool(g: Garden, item: Item): Vec2 | null {
  const line = endsOf(item);
  if (!line || line.length !== 2 || gap(line[0]!, line[1]!) > 1 || (item.t ?? 0.25) < 0.2 || (item.h ?? 0.6) < 0.4) return null;
  const at = toward(line[0]!, line[1]!, 0.5);
  return g.hard.some((h) => h.kind === 'water' && insideOutline(h.outline, at[0], at[1])) ? at : null;
}
const drawnAs = (line: Outline): NonNullable<Item['path']> => line.map(([x, z]): [number, number] => [x, z]);
/** Garden walls that meet end to end turn the corner together: those alike become one wall, and of two unlike ones the taller stands in the corner. */
function cornered(entries: readonly Entry[]): Entry[] {
  const MEET = 0.12, open = (line: Outline): boolean => gap(line[0]!, line[line.length - 1]!) > MEET, like = ({ item: { h, t, y, surface, color, cap } }: Entry): string => JSON.stringify([h, t, y, surface, color, cap]), out = [...entries];
  for (let i = 0; i < out.length; i++) for (let j = i + 1; j < out.length; j++) {
    const a = endsOf(out[i]!.item), c = endsOf(out[j]!.item);
    if (!a || !c || !open(a) || !open(c) || out[i]!.item.y !== undefined || like(out[i]!) !== like(out[j]!)) continue;
    const turned = [[a, c], [a, [...c].reverse()], [[...a].reverse(), c], [[...a].reverse(), [...c].reverse()]].find(([p, q]) => gap(p![p!.length - 1]!, q![0]!) < MEET);
    if (!turned) continue;
    const { from: _, to: __, ...rest } = out[i]!.item;
    out[i] = { item: { ...rest, path: drawnAs([...turned[0]!, ...turned[1]!.slice(1)]) }, i: out[i]!.i };
    out.splice(j, 1); j = i;
  }
  return out.map((entry) => {
    const { item, i } = entry, line = endsOf(item);
    if (!line || !open(line) || item.y !== undefined) return entry;
    const tall = item.h ?? 0.6, long = [0, line.length - 1].map((k) => {
      const p = line[k]!, q = line[k === 0 ? 1 : k - 1]!, other = out.find((o) => { const l = o.i !== i && o.item.y === undefined ? endsOf(o.item) : null, r = l && [l, [...l].reverse()].find(([e]) => gap(e!, p) < MEET), u = o.item.h ?? 0.6; return r ? Math.abs((r[1]![0] - p[0]) * (q[0] - p[0]) + (r[1]![1] - p[1]) * (q[1] - p[1])) < 0.5 * gap(r[1]!, p) * gap(q, p) && (tall > u || (tall === u && i < o.i)) : false; })?.item;
      return other ? toward(p, q, -((other.t ?? 0.25) / 2 + 0.045) / gap(p, q)) : p;
    });
    const { from: _, to: __, ...rest } = item;
    return { item: { ...rest, path: drawnAs([long[0]!, ...line.slice(1, -1), long[1]!]) }, i };
  });
}
export function buildBarrier(g: Garden, entry: Entry): void {
  const { item } = entry;
  if (item.type === 'wall-low') gardenWall(g, entry, item.surface as string | undefined ?? 'stucco', item.t ?? 0.25, item.cap);
  else if (item.type === 'fence') { if (item.style === 'stone-wall') gardenWall(g, { ...entry, item: { ...item, h: item.h ?? 0.9 } }, 'stone', 0.45, item.cap ?? '#a8a196'); else fence(g, entry); }
  else if (item.type === 'hedge') hedge(g, entry);
}

function lineFor(g: Garden, { item, i }: Entry, spacing: number): { line: Outline; closed: boolean } | null {
  const raw = lineOf(item, g.random(i), spacing);
  if (raw.length < 2 || lengthOf(raw) < 0.02) { g.problem(`${item.type} ${i} has no line`); return null; }
  const closed = raw.length > 3 && gap(raw[0]!, raw[raw.length - 1]!) < 0.03;
  return { line: closed ? raw.slice(0, -1) : raw, closed };
}

function gardenWall(g: Garden, entry: Entry, material: string, t: number, cap?: string): void {
  const { b, house } = g, { item, i } = entry, found = lineFor(g, entry, 0.4);
  if (!found) return;
  const { line, closed } = found, long = lengthOf(line, closed), middle = along(line, long / 2).at, zone = house.yardAt(middle[0], middle[1]), base = g.standAt(middle[0], middle[1], item.y), top = Math.max(base + 0.05, wallTopOf(g, item, base)), h = top - base;
  // Lifted off the ground it is a beam, and shows its underside.
  const beam = base - g.groundAt(middle[0], middle[1]) > 0.4 && !g.tops.some((p) => Math.abs(p.y - base) < 0.03), low = beam ? base : (g.slopes(...middle, base) || (house.land && !g.lying) ? Math.min(base, lowest(g, line)) : base) - 0.12, color = item.color, slim = t <= 0.16 || (long < 0.5 && t < 0.5);
  const surface: Surface = material === 'timber' ? { finish: woodFinish(color ?? '#7a5a40'), color: color ?? '#7a5a40' } : color && slim && lightnessOf(color) < 0.2 ? { finish: 'blackMetal', color } : material === 'concrete' ? { finish: 'concrete', color: color ?? '#a5a4a0' } : facing(material, color);
  if (slim || (long < 0.9 && h > 1.2)) {
    // A post, a lintel, a fin.
    for (let k = 0; k + 1 < line.length; k++) {
      const p = line[k]!, q = line[k + 1]!, l = gap(p, q);
      b.place([p[0], 0, p[1]], Math.atan2(-(q[1] - p[1]), q[0] - p[0]) * 180 / Math.PI, () => b.box(b.batch(zone, surface), [0, low, -t / 2], [l, top, t / 2], { bevel: Math.min(0.008, t / 6), bake: h > 0.5, collide: !beam && h > 0.4, upright: surface.finish !== 'blackMetal' && !COURSED.has(surface.finish) && h > l, skip: beam ? [] : ['B'] }));
      if (cap && cap !== color && h > 0.6 && !beam) b.place([p[0], top, p[1]], Math.atan2(-(q[1] - p[1]), q[0] - p[0]) * 180 / Math.PI, () => b.box(b.batch(zone, { finish: 'concrete', color: cap }), [-0.03, 0, -t / 2 - 0.03], [l + 0.03, 0.05, t / 2 + 0.03], { bevel: 0.008, bake: false }));
    }
    if (!beam) g.take('wall', ribbon(line, t + 0.06), i);
    return;
  }
  const coping = cap ?? '#d8d3c8', tile = material === 'stucco' && cap !== undefined && lightnessOf(cap) < 0.45, over = item.y !== undefined && h < 0.35 ? 0.02 : 0.03, crown = Math.min(0.055, h * 0.3), body = top - (isBlock(item) ? 0 : crown), brush = b.batch(zone, surface);
  const left = closed ? offsetLoop(line, t / 2) : offsetLine(line, t / 2), right = closed ? offsetLoop(line, -t / 2) : offsetLine(line, -t / 2), n = left.length, spans = closed ? n : n - 1, bake = n < 14;
  // `left` lies to the left of travel, or outside a loop, where travel runs with the inside on its right.
  for (let k = 0; k < spans; k++) {
    const j = (k + 1) % n, a = left[k]!, c = left[j]!, d = right[k]!, e = right[j]!;
    b.quad(brush, [c[0], low, c[1]], [a[0] - c[0], 0, a[1] - c[1]], [0, body - low, 0], { bake });
    b.quad(brush, [d[0], low, d[1]], [e[0] - d[0], 0, e[1] - d[1]], [0, body - low, 0], { bake });
    if (beam) b.polygon(brush, [[a[0], low, a[1]], [c[0], low, c[1]], [e[0], low, e[1]], [d[0], low, d[1]]], { bake: false });
    if (isBlock(item)) b.polygon(b.batch(zone, { finish: 'concrete', color: coping }, 'surface', false), [[d[0], top, d[1]], [e[0], top, e[1]], [c[0], top, c[1]], [a[0], top, a[1]]]);
  }
  if (!closed) for (const [p, q] of [[left[0]!, right[0]!], [right[n - 1]!, left[n - 1]!]] as const) b.quad(brush, [p[0], low, p[1]], [q[0] - p[0], 0, q[1] - p[1]], [0, body - low, 0], { bake: h > 0.8 && t > 0.2 });
  const ring = closed ? offsetLoop(line, 0) : line, half = t / 2 + over;
  if (!isBlock(item)) {
    const stone = b.batch(zone, { finish: 'concrete', color: coping });
    const ends = closed ? ring : [toward(ring[0]!, ring[1]!, -over / Math.max(0.05, gap(ring[0]!, ring[1]!))), ...ring.slice(1, -1), toward(ring[n - 1]!, ring[n - 2]!, -over / Math.max(0.05, gap(ring[n - 1]!, ring[n - 2]!)))];
    // Dark caps on a rendered wall are rounded tiles; others are slabs that shed water to both sides.
    const profile: Vec2[] = tile ? [[-half, 0], [-half, 0.02], ...Array.from({ length: 7 }, (_, k): Vec2 => { const a = Math.PI * (1 - (k + 0.5) / 7); return [Math.cos(a) * (half - 0.012), 0.02 + Math.sin(a) * 0.075]; }), [half, 0.02], [half, 0]] : [[-half, 0], [-half, crown - 0.02], [-half + 0.008, crown - 0.01], [0, crown], [half - 0.008, crown - 0.01], [half, crown - 0.02], [half, 0]];
    b.sweep(tile ? b.batch(zone, { finish: 'clay', color: coping }) : stone, profile, ends.map(([x, z]): Vec3 => [x, body, z]), { closed });
    // An end that meets nothing is finished with a pier.
    if (!closed && !beam && h > 0.6 && t < 0.5 && long > 2.4) for (const [at, next] of [[line[0]!, line[1]!], [line[n - 1]!, line[n - 2]!]] as const) {
      if (g.hard.some((o) => o.i !== i && (o.kind === 'house' || o.kind === 'wall') && distanceToOutline(o.outline, at[0], at[1]) < 0.35)) continue;
      const r = t / 2 + 0.07;
      b.place([at[0], 0, at[1]], Math.atan2(-(next[1] - at[1]), next[0] - at[0]) * 180 / Math.PI, () => {
        b.box(brush, [-0.02, low, -r], [2 * r - 0.02, top + 0.05, r], { bevel: 0.01, skip: ['B'], occlude: false, bake: h > 0.8 });
        b.box(stone, [-0.055, top + 0.05, -r - 0.035], [2 * r + 0.015, top + 0.105, r + 0.035], { bevel: 0.012, bake: false, occlude: false });
      });
    }
  }
  for (let k = 0; k < spans; k++) {
    const p = ring[k]!, q = ring[(k + 1) % n]!, l = gap(p, q);
    b.place([p[0], 0, p[1]], Math.atan2(-(q[1] - p[1]), q[0] - p[0]) * 180 / Math.PI, () => { if (h > 0.25 && !beam) b.collider([-t / 2 * 0.9, base, -t / 2], [l + t / 2 * 0.9, isBlock(item) ? top - 0.03 : top, t / 2]); if (h > 0.4) b.occluder([0, low, -t / 2], [l, top, t / 2]); });
    if (isBlock(item)) { const x0 = Math.min(p[0], q[0]), z0 = Math.min(p[1], q[1]), alongX = Math.abs(q[0] - p[0]) > Math.abs(q[1] - p[1]); house.walkable.push({ rect: alongX ? { x: x0, z: p[1] - t / 2, w: l, d: t } : { x: p[0] - t / 2, z: z0, w: t, d: l }, y: top }); }
  }
  if (!beam && base - g.groundAt(middle[0], middle[1]) < 0.5) for (let k = 0; k < spans; k++) g.take('wall', ribbon([ring[k]!, ring[(k + 1) % n]!], t + 0.08), i);
}

const FENCE: Readonly<Record<string, readonly [height: number, color: string, bay: number]>> = { picket: [1, '#f8fafc', 2], privacy: [1.8, '#8a6a4e', 2], 'slat-h': [1.6, '#7a5a40', 2], 'post-rail': [1.1, '#6b5440', 2.4], metal: [1.2, '#24262a', 2], glass: [1.1, '#2b2d30', 1.8] };
function fence(g: Garden, entry: Entry): void {
  const { b, house } = g, { item, i } = entry, found = lineFor(g, entry, 1.2), style = FENCE[item.style ?? 'picket'] ? item.style ?? 'picket' : 'picket', [tall, tone, bay] = FENCE[style]!;
  if (!found) return;
  const { line, closed } = found, h = item.h ?? tall, color = item.color ?? tone, ring = closed ? [...line, line[0]!] : line, random = g.random(i, 'fence'), first = along(ring, 0.4).at;
  // One height for the whole of it, unless its ground steps.
  const heights = ring.slice(1).map((q, k) => { const [x, z] = toward(ring[k]!, q, 0.5); return g.standAt(x, z, item.y); });
  if (style === 'metal' || style === 'glass') {
    if (h < 0.4) edging(g, ring, heights[0]!, h, color);
    else ring.slice(1).forEach((q, k) => { const p = ring[k]!, y = heights[k]!; buildRail(g, house.yardAt(p[0], p[1]), [[p[0], y, p[1]], [q[0], y, q[1]]], { style, color }, { height: h, ends: k === ring.length - 2 }); });
  } else {
    const zone = house.yardAt(first[0], first[1]), painted = lightnessOf(color) > 0.62, wood: Surface = painted ? { finish: 'paintedWood', color } : { finish: woodFinish(color), color }, spread = painted ? 0.015 : 0.1, shades = [0, spread, -spread].map((k) => b.batch(zone, { ...wood, color: k >= 0 ? blend(color, '#f0e2c8', k) : blend(color, '#20180f', -k) })), pick = (): Brush => shades[Math.floor(random() * 3)]!;
    ring.slice(1).forEach((q, s) => {
      footing(g, zone, p0(ring, s), q, heights[s]!, wood);
      const p = ring[s]!, l = gap(p, q), y = heights[s]!, n = Math.max(1, Math.round(l / bay)), last = s === ring.length - 2;
      if (l < 0.05) return;
      b.place([p[0], y, p[1]], Math.atan2(-(q[1] - p[1]), q[0] - p[0]) * 180 / Math.PI, () => {
        for (let k = 0; k < (last && !closed ? n + 1 : n); k++) post(b, shades[0]!, style, l * k / n, h, random, !closed && ((s === 0 && k === 0) || (last && k === n)));
        for (let k = 0; k < n; k++) panel(b, pick, shades[0]!, style, l * k / n, l * (k + 1) / n, h, random);
        if (h > 0.4) b.collider([0, 0, -0.05], [l, h, 0.05]);
      });
    });
  }
  if ((heights[0] ?? 0) - g.groundAt(first[0], first[1]) < 0.4) g.take('wall', ribbon(line, 0.16), i);
}

const p0 = (ring: Outline, s: number): Vec2 => ring[s]!;
/** A board on edge that closes the gap between a level bay and the ground falling away under it. */
function footing(g: Garden, zone: Zone, p: Vec2, q: Vec2, y: number, wood: Surface): void {
  if (!g.house.land || g.lying) return;
  const low = lowest(g, [p, q]), { b } = g;
  if (y - low < 0.05 || y - low > 1.6) return;
  b.place([p[0], y, p[1]], Math.atan2(-(q[1] - p[1]), q[0] - p[0]) * 180 / Math.PI, () => b.box(b.batch(zone, wood), [0, low - y - 0.08, -0.03], [gap(p, q), 0.05, 0.012], { bake: false, occlude: false, skip: ['B'] }));
}

/** A post of a fence; the one it ends at is stouter. */
function post(b: MeshBuilder, brush: Brush, style: string, x: number, h: number, random: () => number, end: boolean): void {
  if (style === 'post-rail') { b.cylinder(brush, [x, -0.3, 0], [x + (random() - 0.5) * 0.03, h + 0.04, (random() - 0.5) * 0.03], 0.062, { top: 0.055, segments: 9, bevel: 0.01 }); return; }
  const r = end ? 0.066 : 0.045, top = h + (style === 'slat-h' ? 0.01 : 0.05);
  b.box(brush, [x - r, -0.3, -r], [x + r, top, r], { bevel: 0.006, bake: false, occlude: false, skip: ['B'], upright: true });
  if (style === 'slat-h') return;
  // A four-sided cap.
  const c = r + 0.018;
  b.box(brush, [x - c, top, -c], [x + c, top + 0.018, c], { bevel: 0.004, bake: false, occlude: false });
  const a: Vec3 = [x, top + 0.052, 0], s: Vec3[] = [[x - c + 0.006, top + 0.018, c - 0.006], [x + c - 0.006, top + 0.018, c - 0.006], [x + c - 0.006, top + 0.018, -c + 0.006], [x - c + 0.006, top + 0.018, -c + 0.006]];
  s.forEach((p, k) => b.polygon(brush, [p, s[(k + 1) % 4]!, a], { bake: false }));
}

function panel(b: MeshBuilder, pick: () => Brush, frame: Brush, style: string, x0: number, x1: number, h: number, random: () => number): void {
  const a = x0 + 0.045, z = x1 - 0.045, wide = z - a, board = (brush: Brush, min: Vec3, max: Vec3, upright: boolean, skip: ('T' | 'B' | 'E' | 'W')[] = []): void => b.box(brush, min, max, { bake: false, occlude: false, upright, skip });
  if (wide < 0.03) return;
  if (style === 'picket') {
    for (const y of [0.18, h - 0.24]) board(frame, [a, y, -0.052], [z, y + 0.085, -0.014], false, ['E', 'W']);
    const n = Math.max(1, Math.round(wide / 0.115));
    for (let k = 0; k < n; k++) {
      const c = a + wide * (k + 0.5) / n, w = 0.036, y1 = h - 0.03, t0 = -0.014, t1 = 0.006, brush = pick(), front: Vec3[] = [[c - w, 0.05, t1], [c + w, 0.05, t1], [c + w, y1 - 0.05, t1], [c, y1, t1], [c - w, y1 - 0.05, t1]];
      b.polygon(brush, front, { bake: false, upright: true }); b.polygon(brush, front.map(([px, py]): Vec3 => [px, py, t0]).reverse(), { bake: false, upright: true });
      for (const j of [1, 2, 3, 4]) { const p = front[j]!, q = front[(j + 1) % 5]!; b.polygon(brush, [p, [p[0], p[1], t0], [q[0], q[1], t0], q], { bake: false, upright: true }); }
    }
  } else if (style === 'privacy') {
    for (const y of [0.25, h - 0.35]) board(frame, [a, y, -0.055], [z, y + 0.09, -0.017], false, ['E', 'W']);
    const n = Math.max(1, Math.round(wide / 0.145));
    for (let k = 0; k < n; k++) { const s0 = a + wide * k / n + 0.003, s1 = a + wide * (k + 1) / n - 0.003, out = (random() - 0.5) * 0.004 + (k % 2) * 0.014, brush = pick(); board(brush, [s0, 0.04, -0.017 + out], [s1, h - 0.02, 0.004 + out], true, ['T', 'B']); }
    b.sweep(frame, [[-0.055, 0], [-0.055, 0.022], [-0.049, 0.028], [0.049, 0.028], [0.055, 0.022], [0.055, 0]], [[x0, h - 0.02, 0], [x1, h - 0.02, 0]], { caps: true });
  } else if (style === 'slat-h') {
    const n = Math.max(2, Math.round((h - 0.04) / 0.108)), pitch = (h - 0.04) / n;
    for (let k = 0; k < n; k++) { const y = 0.04 + k * pitch; board(pick(), [a - 0.045, y, 0.045], [z + 0.045, y + pitch - 0.016, 0.066], false, ['E', 'W']); }
  } else {
    const rails = h > 0.95 ? 3 : 2;
    for (let k = 0; k < rails; k++) { const y = h * (0.3 + 0.6 * k / (rails - 1)), sag = (random() - 0.5) * 0.05; b.tube(pick(), [[x0, y + (random() - 0.5) * 0.03, 0.02], [(x0 + x1) / 2, y + sag, 0.02], [x1, y + (random() - 0.5) * 0.03, 0.02]], 0.043, { segments: 7, smooth: 3 }); }
  }
}

/** A knee-high rail along a bed or a walk. */
function edging(g: Garden, ring: Outline, y: number, h: number, color: string): void {
  const { b } = g, zone = g.house.yardAt(ring[0]![0], ring[0]![1]), bar = b.batch(zone, { finish: 'blackMetal', color }, 'surface', false), path = ring.map(([x, z]): Vec3 => [x, y + h, z]);
  b.tube(bar, path, 0.011, { segments: 6 });
  b.tube(bar, path.map(([x, , z]): Vec3 => [x, y + h * 0.42, z]), 0.007, { segments: 5 });
  for (const [x, z] of resample(ring, 1.1)) b.cylinder(bar, [x, y - 0.1, z], [x, y + h + 0.02, z], 0.012, { segments: 6 });
}

/** A hedge cut at its sharp corners: each stretch runs on to the far face of the next, so no corner stands open. */
function straightened(ring: Outline, closed: boolean, w: number): Outline[] {
  const n = ring.length, sharp = (k: number): boolean => {
    const p = ring[k === 0 ? n - 2 : k - 1]!, q = ring[k]!, r = ring[k === n - 1 ? 1 : k + 1]!, l = gap(p, q) * gap(q, r);
    return (closed || (k > 0 && k < n - 1)) && l > 1e-6 && ((q[0] - p[0]) * (r[0] - q[0]) + (q[1] - p[1]) * (r[1] - q[1])) / l < 0.82;
  };
  const first = closed ? ring.findIndex((_, k) => sharp(k)) : 0;
  if (first < 0) return [[...ring]];
  const line = closed ? [...ring.slice(first, -1), ...ring.slice(0, first), ring[first]!] : ring, out: Vec2[][] = [[line[0]!]];
  for (let k = 1; k < n; k++) {
    const p = line[k - 1]!, q = line[k]!, turns = sharp(closed ? (first + k) % (n - 1) : k);
    out.at(-1)!.push(turns ? toward(p, q, 1 + w / 2 / gap(p, q)) : q);
    if (turns && k < n - 1) out.push([q]);
  }
  return out;
}

function hedge(g: Garden, entry: Entry): void {
  const { b, house } = g, { item, i } = entry, found = lineFor(g, entry, 0.5);
  if (!found) return;
  const { line, closed } = found, h = item.h ?? 1, w = item.w ?? 0.6, ring = closed ? [...line, line[0]!] : line, middle = along(ring, lengthOf(ring) / 2).at, y = g.standAt(middle[0], middle[1], item.y);
  for (const [k, stretch] of straightened(ring, closed, w).entries()) house.plants.push(...hedgeAlong(stretch, { height: h, width: w, y, leaf: item.color && foliage(item.color), seed: hashOf(`${house.spec.id}:hedge:${i}`) + k }).map((p) => (g.lying ? { ...p, y: house.landAt(p.x, p.z) } : p)));
  const strip = ribbon(ring, w + 0.16);
  g.beds.push({ outline: strip, y, tone: undefined, lies: g.lying });
  g.take('wall', ribbon(ring, w + 0.05), i);
  ring.slice(1).forEach((q, k) => { const p = ring[k]!, l = gap(p, q); if (l > 0.02) b.place([p[0], y, p[1]], Math.atan2(-(q[1] - p[1]), q[0] - p[0]) * 180 / Math.PI, () => { b.collider([-w * 0.3, 0, -w * 0.42], [l + w * 0.3, h, w * 0.42]); b.occluder([0, 0.1, -w * 0.35], [l, h * 0.9, w * 0.35]); }); });
}
