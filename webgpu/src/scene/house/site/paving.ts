import { LAWN_COLOR } from '../../foliage/species';
import type { Brush, MeshBuilder, Surface, Vec2, Vec3, Zone } from '../../geometry/MeshBuilder';
import { distanceToOutline, insideOutline } from '../../landscape/outline';
import { contains } from '../context';
import { lengthwise, OUTWARD, wallPoint } from '../walls';
import { blend, lightnessOf, woodFinish } from '../surfaces';
import { driveLine, steepest } from './earthworks';
import { isRaised, lineOf, outlineOf, OPEN_BELOW, THRESHOLD, type Entry, type Foot, type Garden } from './garden';
import { along, area, bands, besideLine, box, centroid, clamp, coverWithRects, difference, gap, halfPlane, lengthOf, lineDistance, mix, offsetLine, offsetLoop, outlineOfTrack, overlap, partsWhere, resample, ribbon, scatter, sizable, smoothLine, touching, toward, trackOf, union, wound, type Outline, type Region, type Track } from './shapes';
import { simplified } from './soil';
import { withHouse } from './structures';

/** What a paved area is laid with, by the name a spec uses. */
export function pavingOf(kind: string, color: string | undefined, plain: boolean): Surface {
  switch (kind) {
    case 'soil': return { finish: 'soil', color: color ?? '#4b3b2a' };
    case 'gravel': return { finish: 'gravel', color: color ?? '#a89c88' };
    case 'brick': return { finish: 'brickPaver', color: color ?? '#96604c' };
    case 'terracotta': return { finish: 'terracotta', color: color ?? '#b06a45' };
    case 'decking': case 'timber': return { finish: 'decking', color: color ?? '#8a6a4a' };
    case 'stone': case 'flagstone': return { finish: plain ? 'stoneFloor' : 'flagstone', color: color ?? '#aaa394' };
    case 'pavers': return { finish: 'pavers', color: color ?? '#a8a096' };
    case 'asphalt': return { finish: 'asphalt', color };
    case 'setts': return { finish: 'cobble', color: color ?? '#8d8880' };
    case 'slate': return { finish: 'slate', color };
    case 'lawn': return { finish: 'lawn', color: color ?? LAWN_COLOR };
    case 'meadow': case 'sand': return { finish: kind, color };
    case 'stucco': case 'render': return { finish: 'concrete', color: color ?? '#d8d3c8' };
    default: return { finish: 'sidewalk', color: color ?? '#b5b2aa' };
  }
}

/** A flat piece with chamfered rims, lying on the ground: a flagstone, a slab, a tread. */
export function flag(b: MeshBuilder, brush: Brush, outline: readonly Vec2[], y0: number, y1: number, chamfer = 0.008): void {
  const ring = wound(outline), n = ring.length;
  if (n < 3 || Math.abs(area(ring)) < 1e-4) return;
  const inner = offsetLoop(ring, -chamfer, 1.6), rim = Math.max(y0 + 0.002, y1 - chamfer), sides = rim - y0 > 0.012, points: Vec3[] = [], triangles: [number, number, number][] = [], push = (o: Outline, y: number): number => { const at = points.length; for (const [x, z] of o) points.push([x, y, z]); return at; };
  const top = push(inner, y1), edge = push(ring, rim), foot = sides ? push(ring, y0) : edge, m = centroid(inner), middle = points.push([m[0], y1, m[1]]) - 1;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    // Positive winding has its inside on the right of travel, so faces up are listed backward.
    triangles.push([middle, top + j, top + i], [top + i, top + j, edge + j], [top + i, edge + j, edge + i]);
    if (sides) triangles.push([edge + i, edge + j, foot + j], [edge + i, foot + j, foot + i]);
  }
  b.mesh(brush, points, triangles, 38);
}

/** A course laid around a paved area, `width` metres to the inside of its rim. */
export function course(b: MeshBuilder, brush: Brush, outline: readonly Vec2[], y: number, width: number, { proud = 0.006, down = 0.1, chamfer = 0.006, edged }: { proud?: number; down?: number; chamfer?: number; /** Where there is an edge at all. */ edged?: ((p: Vec2) => boolean) | undefined } = {}): void {
  const h = proud, c = Math.min(chamfer, width / 3);
  for (const part of edged ? partsWhere(wound(outline), true, edged) : [{ line: wound(outline), closed: true }]) for (const run of bands(part.line, 0, width, part.closed)) b.sweep(brush, [[0, -down], [0, h - c], [c, h], [width - c, h], [width, h - c], [width, -0.02]], run.line.map(([x, z]): Vec3 => [x, y, z]), { closed: run.closed });
}

/** A paved field with the rim its material asks for. */
export function paveRegion(g: Garden, zone: Zone, region: Region, y: number, kind: string, surface: Surface, { rim = true, bake = true, edged }: { rim?: boolean; bake?: boolean; edged?: (p: Vec2) => boolean } = {}): void {
  const { b } = g, size = Math.abs(area(region.outline)), modern = plainStyle(g), lay = b.batch(zone, surface, 'surface', false);
  b.polygon(lay, wound(region.outline).reverse().map(([x, z]): Vec3 => [x, y, z]), { bake: bake && size < 160, holes: region.holes.filter((h) => h.length > 2).map((h) => wound(h).reverse().map(([x, z]): Vec3 => [x, y, z])) });
  if (!rim) return;
  const tone = surface.color ?? '#a8a296';
  // Dug earth ends in a low ridge.
  if (kind === 'soil') course(b, lay, region.outline, y, 0.16, { proud: 0.022, chamfer: 0.02, edged });
  else if (kind === 'gravel') course(b, b.batch(zone, gravelEdge(tone, modern), 'surface', false), region.outline, y, modern ? 0.07 : 0.11, { proud: modern ? 0.012 : 0.018, chamfer: 0.012, edged });
  else if (kind === 'brick') course(b, b.batch(zone, { finish: 'brickPaver', color: blend(tone, '#2a1c16', 0.16) }, 'surface', false), region.outline, y, 0.21, { edged });
  else if (kind === 'asphalt' || kind === 'setts') course(b, b.batch(zone, { finish: 'cobble', color: kind === 'setts' ? blend(tone, '#4e4a44', 0.3) : '#8d8880' }, 'surface', false), region.outline, y, 0.12, { proud: 0.01, chamfer: 0.012, edged });
  else if (kind === 'stone' || kind === 'flagstone' || kind === 'terracotta') course(b, b.batch(zone, { finish: kind === 'terracotta' ? 'terracotta' : 'stoneFloor', color: blend(tone, lightnessOf(tone) > 0.5 ? '#8a847a' : '#c4beb2', 0.18) }, 'surface', false), region.outline, y, 0.24, { edged });
  else if (kind === 'decking') course(b, b.batch(zone, { finish: woodFinish(tone), color: tone }, 'surface', false), region.outline, y, 0.14, { proud: 0.004, down: 0.12, edged });
  else if (kind !== 'lawn' && kind !== 'meadow' && kind !== 'sand') course(b, b.batch(zone, { finish: 'concrete', color: tone }, 'surface', false), region.outline, y, 0.05, { proud: 0.001, chamfer: 0.012, edged });
}
/** What holds gravel in: a curb of pale stone, or setts. */
const gravelEdge = (tone: string, modern: boolean): Surface => (modern ? { finish: 'concrete', color: blend(tone, '#a7a196', 0.55) } : { finish: 'cobble', color: blend(tone, '#77736b', 0.6) });
export const plainStyle = (g: Garden): boolean => ['modern', 'industrial', 'scandi', 'mid-century'].includes(g.house.palette.style.key);

/** Lets visitors walk on a level area. What lies over sloping ground needs nothing: one walks on the ground there. */
export const stand = (g: Garden, region: Region, y: number, step = 0.5): void => { if (!g.lying) for (const rect of coverWithRects(region, step)) if (rect.w > 0.05 && rect.d > 0.05) g.house.walkable.push({ rect, y }); };

/** Flagged walks of one color at one height, laid as one where they meet. */
interface Flags { /** They follow the ground. */ lies: boolean; ids: number[]; outlines: Outline[]; y: number; color: string; zone: Zone; random: () => number; size: number }
interface Laid { raw: Outline; /** As the spec has it, up to the sidewalk: what is planted beside it goes by this. */ drawn: Outline; /** As it is walked. */ line: Outline; /** As it is laid. */ laid: Outline; closed: boolean }
/** What the walks of a garden share. */
interface Walks { /** Where the sidewalk begins. */ front: number; lines: Map<number, Laid>; flags: Flags[]; /** What a path ends against: paving, decks, steps and the house. */ solids: Outline[]; /** Whether another area of the same paving goes on at a point, so that no edging runs across it. */ goesOn(i: number, kind: string, p: Vec2): boolean }
/** Metres before the sidewalk within which a path that heads for it is drawn on to it, before steps within which it bends round to their foot, and before anything else straight ahead. */
const SHORT = 3.2, ROUND = 2.7, AHEAD = 1.7;

/** A path's line as it is walked, up to the sidewalk, and as it is laid: a little over it where it ends there, so that both its sides reach it. */
function toStreet(line: Outline, width: number, front: number): { line: Outline; laid: Outline } {
  const end = (l: Outline): [line: Outline, after: Outline] => {
    const n = l.length, inside = l.findLastIndex(([, z]) => z < front - 0.01), over = inside < n - 1, p = l[over ? inside : n - 2], q = l[over ? inside + 1 : n - 1]!;
    if (inside < 0 || !p || l[n - 1]![1] > front + SHORT) return [l, []];
    const dx = q[0] - p[0], dz = (q[1] - p[1]) / (gap(p, q) || 1), slope = dx / (gap(p, q) || 1) / Math.max(dz, 0.4), from = over ? p : q, on = width * 0.6 + 0.1;
    if (!over && (front - q[1] > SHORT || dz < 0.5)) return [l, []];
    const foot: Vec2 = [from[0] + slope * (front - from[1]), front], kept = l.slice(0, inside + 1);
    if (kept.length > 1 && gap(kept[inside]!, foot) < 0.05) kept.pop();
    return [[...kept, foot], [[foot[0] + slope * on, front + on]]];
  };
  const [tail, after] = end(line), [head, before] = end([...tail].reverse()), whole = [...head].reverse();
  return { line: whole, laid: [...before, ...whole, ...after] };
}
/** The line of a path as its spec draws it. A ring has no ends and closes on itself. */
function pathLine(g: Garden, { item, i }: Entry): Laid {
  const raw = lineOf(item, g.random(i, ':line'), (item.w ?? 1) < 0.3 ? 0.12 : 0.25), closed = raw.length > 3 && gap(raw[0]!, raw[raw.length - 1]!) < 0.02, line = closed ? raw.slice(0, -1) : raw;
  return { raw, drawn: line, line, laid: line, closed };
}

/** A path led on from an end that leads nowhere: round to the foot of steps beside it, or straight on to what lies just ahead. */
function ledOn(g: Garden, line: Outline, width: number, front: number, solids: readonly Outline[], walks: readonly { line: Outline; outline: Outline }[]): Outline {
  const on = (list: readonly Outline[], [x, z]: Vec2, slack = 0): Outline | undefined => list.find((o) => insideOutline(o, x, z) || (slack > 0 && distanceToOutline(o, x, z) < slack)), paths = walks.map((w) => w.outline);
  // Steps that paving or this path already lead to need no other way.
  const before = (f: Foot, d: number, s = 0): Vec2 => [f.at[0] - f.up[0] * d - f.up[1] * s, f.at[1] - f.up[1] * d + f.up[0] * s], feet = g.feet.filter((f) => !on(solids, before(f, 0.5)) && !on(paths, before(f, 0.4)) && lineDistance(...before(f, 0.4), line) > width / 2);
  const end = (l: Outline): Outline => {
    const p = l[l.length - 1]!, back = along([...l].reverse(), Math.min(0.4, lengthOf(l))).at, r = gap(back, p) || 1, d: Vec2 = [(p[0] - back[0]) / r, (p[1] - back[1]) / r];
    if ((front - p[1] < SHORT && d[1] > 0.5) || front - p[1] < 0.05 || on(solids, p, 0.06) || on(paths, p)) return l;
    const foot = feet.map((f) => { const x = p[0] - f.at[0], z = p[1] - f.at[1], out = -(x * f.up[0] + z * f.up[1]), side = z * f.up[0] - x * f.up[1]; return { f, out, side, away: Math.hypot(out, Math.max(0, Math.abs(side) - f.w / 2)) }; }).filter((c) => c.out > -0.3 && c.away < ROUND).sort((a, b) => a.away - b.away)[0];
    if (foot) {
      const { f, out, side } = foot, s = Math.sign(side) || 1, half = f.w / 2, free = Math.max(0, half - width / 2), facing = d[0] * f.up[0] + d[1] * f.up[1] > 0.5 || Math.abs(side) < half;
      if (foot.away < 0.06) return l;
      // Coming from the side it runs along the lowest step, so that this is reached all along.
      const to = facing ? [...(Math.abs(side) > free + 0.1 && out > 0.7 ? [before(f, out * 0.45, clamp(side * 0.35, -free, free))] : []), before(f, -0.1, clamp(side, -free, free))] : [before(f, width / 2 + 0.03, s * half), before(f, width / 2 + 0.03, -s * half * 0.9)], led = [to, to.slice(-1)].map((way) => { const bent = smoothLine([along([...l].reverse(), Math.min(0.9, lengthOf(l))).at, p, ...way], 0.25, 0.2), from = bent.reduce((m, q, k) => (gap(q, p) < gap(bent[m]!, p) ? k : m), 0); return [...l, ...bent.slice(from + 1)]; });
      return led.find((way) => !tight(way, width / 2)) ?? l;
    }
    for (let s = 0.05; s < AHEAD; s += 0.05) {
      const at = (t: number): Vec2 => [p[0] + d[0] * t, p[1] + d[1] * t];
      if (on(solids, at(s))) return [...l, at(s + width * 0.6 + 0.1)];
      const path = on(paths, at(s));
      if (path) { let t = s; while (t < s + 4 && insideOutline(path, ...at(t))) t += 0.05; return [...l, at((s + t) / 2)]; }
    }
    return l;
  };
  return end([...end([...line].reverse())].reverse());
}

/** Whether a line turns so sharply that a track of this half width would fold over itself. */
function tight(line: Outline, half: number): boolean {
  return line.some((p, k) => {
    const a = line[k - 1], c = line[k + 1];
    if (!a || !c) return false;
    const l = gap(a, p), m = gap(p, c), turn = Math.abs(Math.atan2((p[0] - a[0]) * (c[1] - p[1]) - (p[1] - a[1]) * (c[0] - p[0]), (p[0] - a[0]) * (c[0] - p[0]) + (p[1] - a[1]) * (c[1] - p[1])));
    return Math.min(l, m) < half * 2 * Math.tan(turn / 2) * 1.1;
  });
}

/** What of a track is left where its ends run over something else: each side is cut where it gets there. */
function endingAt(track: Track, over: (p: Vec2) => boolean): Track {
  const turn = ({ left, right }: Track): Track => ({ left: [...left].reverse(), right: [...right].reverse() }), cut = (t: Track): Track => {
    const clear = (o: Outline): number => { let k = o.length; while (k > 0 && over(o[k - 1]!)) k--; return k; }, [a, c] = [clear(t.left), clear(t.right)], n = Math.min(a, c), m = t.left.length;
    // What lies on other paving for most of its length was meant to.
    if ((a === m && c === m) || n < m * 0.35 || n < 2) return t;
    const meet = (o: Outline, k: number): Vec2 => { if (k >= m) return o[m - 1]!; let lo = 0, hi = 1; for (let i = 0; i < 9; i++) { const mid = (lo + hi) / 2; if (over(toward(o[k - 1]!, o[k]!, mid))) hi = mid; else lo = mid; } return toward(o[k - 1]!, o[k]!, hi); };
    return { left: [...t.left.slice(0, n), meet(t.left, a)], right: [...t.right.slice(0, n), meet(t.right, c)] };
  };
  return turn(cut(turn(cut(track))));
}

/** An area whose straight sides go on to whatever runs along them a hand's breadth away: no strip of lawn is left between two pavings, or before a wall. */
function closedUp(outline: Outline, others: readonly Outline[]): Outline {
  const out = wound(outline), n = out.length, level = (a: Vec2, b: Vec2): 0 | 1 | null => (Math.abs(a[0] - b[0]) < 0.02 ? 0 : Math.abs(a[1] - b[1]) < 0.02 ? 1 : null);
  for (let k = 0; k < n; k++) {
    const p = out[k]!, q = out[(k + 1) % n]!, axis = level(p, q), long = gap(p, q);
    if (axis === null || long < 1) continue;
    // The inside lies to the right of travel.
    const along = axis === 0 ? 1 : 0, way = axis === 0 ? Math.sign(q[1] - p[1]) : -Math.sign(q[0] - p[0]), lo = Math.min(p[along], q[along]), hi = Math.max(p[along], q[along]);
    let by = 0;
    for (const o of others) for (let m = 0; m < o.length; m++) {
      const a = o[m]!, b = o[(m + 1) % o.length]!;
      if (level(a, b) !== axis) continue;
      const off = (a[axis] - p[axis]) * way, shared = Math.min(hi, Math.max(a[along], b[along])) - Math.max(lo, Math.min(a[along], b[along]));
      if (off > 0.012 && off < 0.42 && shared > long * 0.5) by = Math.max(by, off);
    }
    if (by > 0) for (const j of [k, (k + 1) % n]) { const [x, z] = out[j]!; out[j] = axis === 0 ? [x + way * by, z] : [x, z + way * by]; }
  }
  return out;
}

/** Neither gravel nor flags hold a sharp point: such corners are drawn round. */
function blunted(outline: Outline, but?: (p: Vec2) => boolean): Outline {
  const ring = wound(outline), n = ring.length;
  return ring.flatMap((p, k) => {
    if (but?.(p)) return [p];
    const a = ring[(k + n - 1) % n]!, c = ring[(k + 1) % n]!, l = gap(a, p), m = gap(p, c), bend = ((a[0] - p[0]) * (c[0] - p[0]) + (a[1] - p[1]) * (c[1] - p[1])) / (l * m || 1), r = Math.min(0.7, l * 0.45, m * 0.45);
    if (bend < 0.2 || r < 0.05) return [p];
    const from = toward(p, a, r / l), to = toward(p, c, r / m);
    return Array.from({ length: 6 }, (_, i): Vec2 => toward(toward(from, p, i / 5), toward(p, to, i / 5), i / 5));
  });
}

/** Paths, patios, driveways and turf, in the order the spec lists them; each lies a hair over those before it. */
export function buildPaving(g: Garden, water: readonly { outline: Outline; rim: number }[]): void {
  const front = g.house.spec.lot.street === 'none' ? Infinity : g.lot.z + g.lot.d, areas: { i: number; kind: string; outline: Outline }[] = [], laidWith = ({ item }: Entry): string => (item.type === 'turf' ? 'lawn' : typeof item.surface === 'string' ? item.surface : 'concrete');
  const built = g.hard.filter((h) => (h.kind === 'house' && h.i !== THRESHOLD && h.i !== OPEN_BELOW) || h.kind === 'terrace' || h.kind === 'deck').map((h) => h.outline);
  for (const entry of g.entries) {
    const { item, i } = entry, kind = laidWith(entry);
    if (item.type !== 'patio' && item.type !== 'driveway' && item.type !== 'turf') continue;
    // Drives that stop just short of the street, or run past it, end at the sidewalk.
    const outline = outlineOf(item).map(([x, z]): Vec2 => [x, item.type === 'driveway' && Math.abs(z - front) < 1.25 ? front : z]);
    areas.push({ i, kind, outline: isRaised(g, item) ? outline : kind === 'gravel' ? blunted(outline) : closedUp(outline, [...built, ...areas.map((a) => a.outline)]) });
  }
  const raised = new Set(g.entries.filter(({ item }) => isRaised(g, item)).map(({ i }) => i)), loose = ['lawn', 'meadow', 'sand', 'soil', 'gravel'], solids = [...built, ...areas.filter((a) => !raised.has(a.i) && !loose.includes(a.kind)).map((a) => a.outline), ...g.feet.map(({ at, up, w, deep }): Outline => [[-1, 0], [1, 0], [1, deep], [-1, deep]].map(([s, d]): Vec2 => [at[0] - up[1] * s! * w / 2 + up[0] * d!, at[1] + up[0] * s! * w / 2 + up[1] * d!]))];
  // A path that turns into stairs on its way is laid in pieces, each up to the next of them.
  const entries = g.entries.flatMap((entry): Entry[] => { const pieces = g.broken.get(entry.i); return pieces ? pieces.map((line, k) => ({ item: { ...entry.item, path: line.map(([x, z]): [number, number] => [x, z]), smooth: undefined, meander: undefined, from: undefined, to: undefined }, i: entry.i + k / 64 })) : [entry]; });
  const lines = new Map<number, Laid>(), drawn = entries.filter(({ item }) => item.type === 'path').map((entry) => ({ entry, laid: pathLine(g, entry), width: entry.item.w ?? 1 })), walked = drawn.filter(({ entry: { item }, laid, width }) => item.y === undefined && width >= 0.45 && !laid.closed && laid.line.length > 1 && lengthOf(laid.line) > 0.06).map((w) => ({ ...w, line: w.laid.line, outline: outlineOfTrack(trackOf(w.laid.line, w.width)) }));
  for (const { entry, laid, width } of drawn) {
    const own = walked.find((w) => w.entry === entry), on = own ? ledOn(g, laid.line, width, front, solids, walked.filter((w) => w !== own)) : laid.line, turns = own && [laid.line[0], laid.line[laid.line.length - 1]].some((p) => p && p[1] < front && front - p[1] < SHORT && walked.some((w) => w !== own && distanceToOutline(w.outline, p[0], p[1]) < 0.25)), reach = (l: Outline): { line: Outline; laid: Outline } => (own && !turns && width >= 0.5 && front !== Infinity ? toStreet(l, width, front) : { line: l, laid: l }), whole = reach(on);
    lines.set(entry.i, { ...laid, drawn: reach(laid.line).line, ...whole });
    if (own && laidWith(entry) !== 'stepping') areas.push({ i: entry.i, kind: laidWith(entry), outline: outlineOfTrack(trackOf(whole.laid, width, front)) });
  }
  const walks: Walks = { front, lines, flags: [], solids, goesOn: (i, kind, [x, z]) => areas.some((a) => a.i !== i && a.kind === kind && insideOutline(a.outline, x, z)) };
  for (const entry of entries) {
    const { item, i } = entry, outline = areas.find((a) => a.i === i)?.outline, kind = laidWith(entry);
    if (item.type === 'path') { const line = lines.get(i)!.line, middle = line.length > 1 ? along(line, lengthOf(line) / 2).at : null, lay = (): void => withHouse(g, item, () => buildPath(g, entry, walks)); if (item.y === undefined && middle && g.slopes(...middle, g.standAt(...middle))) g.over(lay); else lay(); }
    if ((item.type !== 'patio' && item.type !== 'driveway' && item.type !== 'turf') || !outline || isRaised(g, item)) continue;
    const drive = item.type === 'driveway', [cx, cz] = centroid(outline), real = g.standAt(cx, cz, item.y), lies = item.type !== 'patio' && g.slopes(cx, cz, g.standAt(cx, cz)), base = lies ? 0 : real;
    const y = lift(g, outline, base + (item.type === 'turf' ? 0.022 : drive ? 0.04 : 0.05)), zone = g.zoneOf(outline), surface = item.type === 'turf' ? { finish: 'lawn' as const, color: item.color ?? '#4f7a3a' } : pavingOf(kind, item.color ?? (drive && kind !== 'asphalt' && kind !== 'setts' ? '#a2a19d' : undefined), plainStyle(g));
    for (const laid of drive && kind === 'strips' ? stripsOf(g, item) : [outline]) {
      for (const region of difference(laid, water.filter((w) => w.rim < y - base + real + 0.4 && w.rim > y - base + real - 0.6).map((w) => w.outline))) {
        if (!sizable(region)) continue;
        const lay = (): void => { paveRegion(g, zone, region, y, kind, surface, { edged: (p) => !walks.goesOn(i, kind, p) }); stand(g, region, y); };
        if (lies) g.over(lay); else lay();
      }
      g.paved.push({ outline: laid, y, lies });
      if (real - g.groundAt(cx, cz) < 0.5) g.take('paving', laid, i);
    }
    if (drive && lies) drained(g, item);
  }
  for (const flags of walks.flags) { if (flags.lies) g.over(() => crazyPaving(g, flags, walks)); else crazyPaving(g, flags, walks); }
  garageAprons(g);
}

/** Two strips for the wheels of each car, with grass between them: the lightest a drive can lie on a lawn. */
function stripsOf(g: Garden, item: Entry['item']): Outline[] {
  const { street = null } = g.house.spec.lot, { from, to, w } = driveLine(item, street === 'none' ? null : street ?? g.house.spec.entry.side), cars = Math.max(1, Math.floor(w / 2.5)), long = gap(from, to), across: Vec2 = [(from[1] - to[1]) / long, (to[0] - from[0]) / long];
  return Array.from({ length: cars * 2 }, (_, k) => { const s = w * ((Math.floor(k / 2) + 0.5) / cars - 0.5) + (k % 2 ? 0.74 : -0.74), at = (p: Vec2): Vec2 => [p[0] + across[0] * s, p[1] + across[1] * s]; return ribbon([at(from), at(to)], 0.62); });
}

/** A drive that falls toward the house or the street has a channel with a grate across its lower end, and tells when a car would scrape. */
function drained(g: Garden, item: Entry['item']): void {
  const { house, b } = g, { street, entry } = { street: house.spec.lot.street, entry: house.spec.entry }, { from, to, w } = driveLine(item, street === 'none' ? null : street ?? entry.side), long = gap(from, to), n = Math.max(2, Math.ceil(long)), line = Array.from({ length: n + 1 }, (_, k): [number, number, number] => { const [x, z] = toward(from, to, k / n); return [x, z, house.landAt(x, z)]; }), steep = steepest(line);
  if (steep > 1 / 5.4) g.problem(`the drive climbs 1 in ${(1 / steep).toFixed(1)}: no car likes more than 1 in 6`);
  const [low, high] = line[0]![2] < line[n]![2] ? [from, to] : [to, from], end = low === from ? line[0]! : line[n]!;
  if (Math.abs(line[0]![2] - line[n]![2]) < 0.3 || house.landAt(...toward(low, high, Math.min(1, 1.5 / long))) - end[2] < -0.02) return;
  const [x, z] = toward(low, high, 0.35 / long), zone = house.yardAt(x, z), iron = b.batch(zone, { finish: 'blackMetal', color: '#3a3b3c' }, 'surface', false), dark = b.batch(zone, { finish: 'rubber', color: '#191a1b' }, 'surface', false), half = w / 2 - 0.08, bars = Math.round(half * 2 / 0.09);
  b.place([x, house.landAt(x, z) + 0.043, z], Math.atan2(high[0] - low[0], high[1] - low[1]) * 180 / Math.PI, () => {
    b.quad(dark, [-half, 0.001, 0.07], [2 * half, 0, 0], [0, 0, -0.14], { bake: false });
    for (const s of [-1, 1]) b.box(iron, [-half, 0, s * 0.075 - 0.01], [half, 0.008, s * 0.075 + 0.01], { bake: false, occlude: false, skip: ['B'] });
    for (let k = 0; k <= bars; k++) { const u = -half + 2 * half * k / bars; b.quad(iron, [u - 0.022, 0.006, 0.066], [0.03, 0, 0], [0, 0, -0.132], { bake: false }); }
  });
}

/** The height that puts paving over whatever paving it overlaps. */
function lift(g: Garden, outline: Outline, y: number, but: readonly Outline[] = []): number {
  let top = y;
  // Heights over the ground compare with each other, and so do heights in the world.
  const lies = y < 0.4 && g.house.land !== undefined && (g.lying || Math.abs(y - g.house.landAt(...centroid(outline))) > 0.3);
  for (const p of g.paved) if ((p.lies ?? false) === lies && p.y >= top - 0.004 && p.y < y + 0.12 && !but.includes(p.outline) && touching(p.outline, outline)) top = p.y + 0.006;
  return top;
}

/** A short ramp from the drive up to each garage's floor. */
function garageAprons(g: Garden): void {
  const { b, house } = g;
  for (const hole of house.holes) {
    if (hole.kind !== 'garage') continue;
    const floor = hole.run.level.floor - 0.012, out = OUTWARD[hole.run.side], wide = hole.w + 0.24, [mx, , mz] = wallPoint(hole.run, hole.at, 0, 1.6), low = g.standAt(mx, mz), rise = floor - low;
    if (rise < 0.03 || rise > 0.6) continue;
    const run = Math.max(1.1, rise * 9), drive = g.entries.find((e) => (e.item.type === 'driveway' || e.item.type === 'patio') && insideOutline(outlineOf(e.item), mx, mz))?.item, x = lengthwise(hole.run.side) === 'x', zone = house.yardAt(mx, mz), surface = pavingOf(typeof drive?.surface === 'string' ? drive.surface : 'concrete', drive?.color ?? '#a2a19d', plainStyle(g)), brush = b.batch(zone, surface, 'surface', false);
    b.place(wallPoint(hole.run, hole.at, 0, 0.05), { S: 0, E: 90, N: 180, W: 270 }[hole.run.side], () => {
      const a: Vec3 = [-wide / 2, low + 0.004, run], c: Vec3 = [wide / 2, low + 0.004, run], d: Vec3 = [wide / 2, floor, 0], e: Vec3 = [-wide / 2, floor, 0];
      b.polygon(brush, [a, c, d, e], { bake: false });
      b.polygon(brush, [[-wide / 2, low - 0.02, run], a, e, [-wide / 2, low - 0.02, 0]], { bake: false });
      b.polygon(brush, [c, [wide / 2, low - 0.02, run], [wide / 2, low - 0.02, 0], d], { bake: false });
    });
    const near = hole.run.line + (out[0] + out[2]) * 0.05, far = near + (out[0] + out[2]) * run, lo = Math.min(near, far), up = near < far;
    house.walkable.push({ rect: x ? { x: hole.at - wide / 2, z: lo, w: wide, d: run } : { x: lo, z: hole.at - wide / 2, w: run, d: wide }, y: up ? floor : low, rise: { axis: x ? 'z' : 'x', y1: up ? low : floor } });
  }
}

function buildPath(g: Garden, entry: Entry, walks: Walks): void {
  const { b, house } = g, { item, i } = entry, random = g.random(i), width = item.w ?? 1, { front, goesOn, solids } = walks, { raw, drawn, line, laid, closed } = walks.lines.get(i)!, long = lengthOf(raw);
  // Where it arrives at steps it ends in line with their foot, however wide it is.
  const at = (f: Foot, [x, z]: Vec2): Vec2 => [(z - f.at[1]) * f.up[0] - (x - f.at[0]) * f.up[1], (x - f.at[0]) * f.up[0] + (z - f.at[1]) * f.up[1]], within = (f: Foot, p: Vec2, side: number, from: number): boolean => { const [s, d] = at(f, p); return Math.abs(s) < side && d > from && d < f.deep + 0.6; }, feet = g.feet.filter((f) => [laid[0], laid[laid.length - 1]].some((p) => p && within(f, p, f.w / 2 + 0.2, -0.05))), over = (p: Vec2): boolean => solids.some((o) => insideOutline(o, p[0], p[1])) || feet.some((f) => within(f, p, f.w / 2 + width, 0));
  // A walk wider than the steps draws in to them.
  const drawnIn = (p: Vec2): Vec2 => feet.reduce((q, f): Vec2 => { const [s, d] = at(f, q), most = f.w / 2 + 0.1 + Math.max(0, -d) * 0.7; return width < f.w + 0.3 || d > f.deep || Math.abs(s) <= most || Math.abs(s) > f.w / 2 + width ? q : [f.at[0] + f.up[0] * d - f.up[1] * most * Math.sign(s), f.at[1] + f.up[1] * d + f.up[0] * most * Math.sign(s)]; }, p), narrowed = ({ left, right }: Track): Track => ({ left: left.map(drawnIn), right: right.map(drawnIn) });
  if (raw.length < 2) { g.problem(`path ${i} has no line`); return; }
  const middle = along(raw, long / 2).at, zone = house.yardAt(middle[0], middle[1]), color = item.color ?? '#c9c4bb';
  const storey = item.y === undefined ? undefined : house.levels.find((l) => Math.abs(l.floor - g.up(item.y!)) < 0.3 && line.every(([x, z]) => house.covers(l.id, x, z)));
  if (storey) { nosing(g, line, width, Math.max(storey.floor, ...storey.rooms.filter((r) => r.indoor && contains(r.bounds, ...middle, 0.1)).map((r) => r.floor)), color, house.zoneAt(storey.id, ...middle)); return; }
  if (item.y !== undefined && item.y > 0.3) { batten(g, line, width, g.up(item.y), color, zone); return; }
  const ground = g.standAt(middle[0], middle[1], item.y);
  if (long < 0.06) { groundLight(b, zone, middle, ground, width); return; }
  const kind = typeof item.surface === 'string' ? item.surface : 'concrete';
  // Pieces of one path go by its name with the line that all of it has.
  const number = Math.floor(i), whole = g.broken.has(number) ? lineOf(g.entries.find((e) => e.i === number)!.item, g.random(number, ':line')) : drawn;
  for (const name of [String(number), item.id]) if (name) g.paths.set(name, { line: whole, width, i });
  // Painted lines, inlaid bands and rings lie flush in whatever is under them.
  if (width < 0.45 && kind !== 'gravel') {
    const top = lift(g, ribbon(line, width), ground + 0.004), brush = b.batch(zone, width < 0.12 ? { finish: 'paint', color } : { finish: 'concrete', color }, 'surface', false);
    b.sweep(brush, [[-width / 2, -0.01], [-width / 2, top - ground], [width / 2, top - ground], [width / 2, -0.01]], line.map(([x, z]): Vec3 => [x, ground, z]), { closed });
    return;
  }
  const fine = closed ? laid : resample(laid, 0.25), track = endingAt(narrowed(trackOf(fine, width, front)), over), outline = closed ? offsetLoop(line, width / 2) : outlineOfTrack(track), surface = pavingOf(kind === 'stepping' ? 'flagstone' : kind, color, false);
  g.take('path', outline, i);
  if (kind === 'stepping') { steppingStones(g, line, width, ground, surface, zone, random, over); return; }
  if (kind === 'flagstone' && !closed) {
    const near = walks.flags.filter((f) => f.lies === g.lying && f.color === color && Math.abs(f.y - ground - 0.034) < 0.06 && f.outlines.some((o) => touching(o, outline))), y = Math.max(lift(g, outline, ground + 0.034, near.flatMap((f) => f.outlines)), ...near.map((f) => f.y));
    // Where a wide walk comes to steps aslant, a landing as wide as they are lies before them: at the end of the steps where it arrives, not at the other one, which lies higher or lower.
    const landings = width < 1.2 ? [] : feet.filter((f) => { const [p, q] = within(f, laid[0]!, f.w / 2 + 0.2, -0.05) ? [laid[0]!, laid[1]!] : [laid[laid.length - 1]!, laid[laid.length - 2]!], l = gap(p, q) || 1; return at(f, p)[1] < f.deep / 2 && ((p[0] - q[0]) * f.up[0] + (p[1] - q[1]) * f.up[1]) / l < 0.85; }).map((f): Outline => [[-1, -1.2], [1, -1.2], [1, 0], [-1, 0]].map(([s, d]): Vec2 => [f.at[0] + f.up[0] * d! - f.up[1] * s! * (f.w / 2 + 0.12), f.at[1] + f.up[1] * d! + f.up[0] * s! * (f.w / 2 + 0.12)]));
    for (const o of landings) { g.take('path', o, i); g.paved.push({ outline: o, y, lies: g.lying }); }
    walks.flags = [...walks.flags.filter((f) => !near.includes(f)), { lies: g.lying, ids: [...near.flatMap((f) => f.ids), i], outlines: [...near.flatMap((f) => f.outlines), outline, ...landings], y, color, zone: near[0]?.zone ?? zone, random: near[0]?.random ?? random, size: Math.max(...near.map((f) => f.size), Math.min(0.62, 0.36 + width * 0.09)) }];
    g.paved.push({ outline, y, lies: g.lying });
    stand(g, { outline, holes: [] }, y);
    return;
  }
  const y = lift(g, outline, ground + (kind === 'gravel' ? 0.024 : 0.034));
  g.paved.push({ outline, y, lies: g.lying });
  if (closed) {
    const inner = offsetLoop(line, -width / 2), region: Region = { outline, holes: area(inner) > 0.02 && width / 2 < Math.sqrt(area(wound(line)) / Math.PI) ? [inner] : [] };
    paveRegion(g, zone, region, y, kind, surface);
    stand(g, region, y);
    return;
  }
  if (kind === 'decking') boardwalk(g, line, width, y, color, zone, random, item.woods as readonly string[] | undefined);
  else if (kind === 'concrete') slabs(g, track, ground, y, surface, zone, width);
  else {
    const laying = b.batch(zone, surface, 'surface', false);
    strip(b, laying, track, y);
    // It shows its edge where it ends at the sidewalk, which lies a little lower.
    for (const k of [0, track.left.length - 1]) { const p = track.left[k]!, q = track.right[k]!, x0 = Math.min(p[0], q[0]), x1 = Math.max(p[0], q[0]); if (Math.min(p[1], q[1]) > front - 0.01) b.quad(laying, [x0, y - 0.08, front], [x1 - x0, 0, 0], [0, 0.08, 0], { bake: false }); }
    const tone = surface.color ?? '#a8a296', curb = kind === 'gravel' && plainStyle(g);
    const edge = b.batch(zone, kind === 'gravel' ? gravelEdge(tone, curb) : { finish: 'brickPaver', color: blend(tone, '#2a1c16', 0.18) }, 'surface', false), w = curb ? 0.07 : 0.1, h = curb ? 0.012 : kind === 'gravel' ? 0.02 : 0.005, c = Math.min(0.01, w / 3);
    if (width > 0.3) for (const side of [-1, 1]) for (const part of partsWhere(besideLine(fine, side * (width / 2 - w / 2)), false, (p) => p[1] < front && !goesOn(i, kind, p) && !over(p))) for (const run of bands(part.line, -w / 2, w / 2)) b.sweep(edge, [[-w / 2, -0.06], [-w / 2, h - c], [-w / 2 + c, h], [w / 2 - c, h], [w / 2, h - c], [w / 2, -0.06]], run.line.map(([x, z]): Vec3 => [x, y, z]));
  }
  stand(g, { outline, holes: [] }, y);
}

/** A flat strip whose pattern follows its line. */
function strip(b: MeshBuilder, brush: Brush, { left, right }: Track, y: number): void {
  const n = left.length, points: Vec3[] = [], triangles: [number, number, number][] = [];
  for (let i = 0; i < n; i++) points.push([right[i]![0], y, right[i]![1]], [left[i]![0], y, left[i]![1]]);
  if (n === 2 || lengthOf(left) < 0.5) { for (let i = 0; i + 1 < n; i++) triangles.push([i * 2, i * 2 + 2, i * 2 + 3], [i * 2, i * 2 + 3, i * 2 + 1]); b.mesh(brush, points, triangles); return; }
  const at = (u: number, v: number): Vec3 => { const f = u * (n - 1), i = Math.min(n - 2, Math.floor(f)), t = f - i, p = (e: Outline, k: 0 | 1): number => mix(e[i]![k], e[i + 1]![k], t); return [mix(p(right, 0), p(left, 0), v), y, mix(p(right, 1), p(left, 1), v)]; };
  b.grid(brush, Math.ceil((n - 1) / b.quality), 1, at, { shade: () => 1 });
}

/** A poured walk, cut into slabs. */
function slabs({ b }: Garden, { left, right }: Track, ground: number, y: number, surface: Surface, zone: Zone, width: number): void {
  const m = left.length - 1, n = Math.min(m, Math.max(1, Math.round((lengthOf(left) + lengthOf(right)) / 2 / Math.min(1.6, width * 1.15)))), brush = b.batch(zone, { finish: 'concrete', color: surface.color }, 'surface', false);
  const cut = (side: Outline, from: number, to: number): Outline => {
    const all = side.slice(from, to + 1), piece = lineOut(all) < 0.004 ? [all[0]!, all[all.length - 1]!] : all, last = piece.length - 1, joint = (p: Vec2, q: Vec2): Vec2 => toward(p, q, Math.min(0.2, 0.004 / Math.max(gap(p, q), 0.01)));
    return piece.map((p, k) => (k === 0 && from > 0 ? joint(p, piece[1]!) : k === last && to < m ? joint(p, piece[last - 1]!) : p));
  };
  for (let k = 0; k < n; k++) { const from = Math.round(m * k / n), to = Math.round(m * (k + 1) / n); flag(b, brush, outlineOfTrack({ left: cut(left, from, to), right: cut(right, from, to) }), ground - 0.03, y, 0.009); }
}
const lineOut = (line: Outline): number => { const a = line[0]!, c = line[line.length - 1]!, l = gap(a, c) || 1; return Math.max(...line.map((p) => Math.abs((c[0] - a[0]) * (p[1] - a[1]) - (c[1] - a[1]) * (p[0] - a[0])) / l)); };

/** Irregular flags of split stone fitted together on the ground, across every walk that meets here. Each keeps to the line of the walk in its own way, and grass grows in to them. */
function crazyPaving(g: Garden, { ids, outlines, y, color, zone, random, size }: Flags, { front, solids }: Walks): void {
  const { b } = g, tone = muted(color), low = y - 0.03, bed = b.batch(zone, { finish: 'soil', color: blend(tone, '#4a4438', 0.74) }, 'surface', false), stone = [0, 0.13, -0.12, 0.05, -0.05].map((k, j) => b.batch(zone, { finish: 'concrete', color: blend(k >= 0 ? blend(tone, '#efe9dc', k) : blend(tone, '#3e3a33', -k), j % 2 ? '#8d8f8c' : '#94826a', 0.14) }, 'surface', false));
  for (const h of g.hard) if (h.kind === 'path' && ids.includes(h.i)) h.ragged = true;
  for (const whole of union(outlines)) for (const { outline, holes } of difference(whole.outline, [...whole.holes, ...solids.filter((o) => touching(o, whole.outline))])) {
    // Where it ends at the sidewalk, at steps or at other paving it is cut to them.
    const flush = (p: Vec2): boolean => p[1] > front - 0.03 || solids.some((o) => distanceToOutline(o, p[0], p[1]) < 0.03);
    const chords = (loop: Outline): Outline => {
      const ring = wound(loop), n = ring.length, out: Outline = [];
      let run = Infinity;
      ring.forEach((p, k) => {
        const a = ring[(k + n - 1) % n]!, c = ring[(k + 1) % n]!, l = gap(a, p), m = gap(p, c);
        run += l;
        if (run > size * 0.9 || ((p[0] - a[0]) * (c[0] - p[0]) + (p[1] - a[1]) * (c[1] - p[1])) / (l * m || 1) < 0.75 || flush(p) !== flush(a) || flush(p) !== flush(c)) { out.push(p); run = 0; }
      });
      return out;
    };
    const drawnIn = (loop: Outline, by: number): Outline => { const inner = offsetLoop(loop, -by, 1.5); return loop.map((p, k) => (flush(p) ? p : inner[k]!)); }, rims = [blunted(simplified(outline, 0.02), flush), ...holes].map(chords), regions = [0, 0.03, 0.065].map((by): Region => ({ outline: drawnIn(rims[0]!, by), holes: rims.slice(1).map((h) => drawnIn(h, -by)) })), edges = rims, inner = regions[2]!;
    b.polygon(bed, wound(inner.outline).reverse().map(([x, z]): Vec3 => [x, low + 0.008, z]), { bake: false, holes: inner.holes.map((h) => wound(h).reverse().map(([x, z]): Vec3 => [x, low + 0.008, z])) });
    g.bare.push(...(holes.length > 0 ? [outline] : [inner.outline]));
    const seeds = scatter(random, box(outline), size, (x, z) => insideOutline(rims[0]!, x, z) && !rims.slice(1).some((h) => insideOutline(h, x, z)));
    for (const [x, z] of seeds) {
      let cell: Outline = [[x - 1, z - 1], [x + 1, z - 1], [x + 1, z + 1], [x - 1, z + 1]];
      for (const [ox, oz] of seeds) { const dx = ox - x, dz = oz - z, d = Math.hypot(dx, dz); if (d > 1e-6 && d < 1.9) cell = halfPlane(cell, dx / d, dz / d, (dx * (x + ox) / 2 + dz * (z + oz) / 2) / d - 0.012); }
      if (cell.length < 3) continue;
      const far = Math.max(...cell.map((p) => gap(p, [x, z]))) + 0.07, within = edges.every((e) => lineDistance(x, z, e, true) > far), region = regions[Math.floor(random() * 3)]!;
      for (const piece of within ? [cell] : overlap(cell, region)) { const flat = simplified(piece, 0.012); if (flat.length > 2 && Math.abs(area(flat)) > 0.02) flag(b, stone[Math.floor(random() * 5)]!, flat, flat.some((p) => p[1] > front - 0.02) ? y - 0.12 : low, y + (random() - 0.5) * 0.007, 0.011); }
    }
  }
}
/** Stone outdoors is never as pale as a color on paper. */
const muted = (color: string): string => (lightnessOf(color) > 0.6 ? blend(color, '#7d766a', 0.3) : color);

/** Stones a stride apart, set into the ground. */
function steppingStones(g: Garden, line: Outline, width: number, ground: number, surface: Surface, zone: Zone, random: () => number, over: (p: Vec2) => boolean): void {
  const { b } = g, long = lengthOf(line), stride = 0.63, n = Math.max(1, Math.round(long / stride)), tone = muted(surface.color ?? '#a39b8b'), soil = b.batch(zone, { finish: 'soil', color: blend(tone, '#4a4438', 0.74) }, 'surface', false), stone = [0, 0.1, -0.1].map((k) => b.batch(zone, { finish: 'concrete', color: k >= 0 ? blend(tone, '#efe9dc', k) : blend(tone, '#3e3a33', -k) }, 'surface', false));
  for (let k = 0; k < n; k++) {
    const { at, dir } = along(line, long * (k + 0.5) / n), wide = Math.min(1.1, width) * (0.86 + random() * 0.14), deep = Math.min(0.5, long / n * 0.8) * (0.9 + random() * 0.14), turn = (random() - 0.5) * 0.24, count = 9, cx = dir[0] * Math.cos(turn) - dir[1] * Math.sin(turn), cz = dir[0] * Math.sin(turn) + dir[1] * Math.cos(turn), shift = (random() - 0.5) * 0.06;
    const outline = Array.from({ length: count }, (_, j): Vec2 => {
      // Between an ellipse and a block, with each corner knocked about.
      const a = (j + random() * 0.45) / count * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), q = 1 / Math.pow(Math.pow(Math.abs(c), 3.2) + Math.pow(Math.abs(s), 3.2), 1 / 3.2), u = c * q * deep / 2 * (0.94 + random() * 0.1), v = s * q * wide / 2 * (0.94 + random() * 0.1) + shift;
      return [at[0] + cx * u + cz * v, at[1] + cz * u - cx * v];
    });
    const laid = stone[Math.floor(random() * 3)]!, top = ground + 0.038 + random() * 0.01;
    if (outline.some(over)) continue;
    b.polygon(soil, offsetLoop(outline, 0.035).reverse().map(([x, z]): Vec3 => [x, ground + 0.008, z]), { bake: false });
    flag(b, laid, outline, ground - 0.01, top, 0.014);
    g.bare.push(offsetLoop(outline, 0.015));
  }
}

/** Boards across two bearers. With several `woods` each board is an offcut: another wood than the one before, a width of its own, and ends that do not line up. */
function boardwalk(g: Garden, line: Outline, width: number, y: number, color: string, zone: Zone, random: () => number, woods: readonly string[] = []): void {
  const { b } = g, long = lengthOf(line), n = Math.max(2, Math.round(long / 0.148)), top = y + 0.012, offcuts = woods.length > 1, shares = Array.from({ length: n }, () => (offcuts ? 0.72 + random() * 0.56 : 1)), unit = long / shares.reduce((sum, share) => sum + share, 0);
  const tones = offcuts ? woods.map((wood) => b.batch(zone, { finish: woodFinish(wood), color: wood }, 'surface', false)) : [0, 0.08, -0.09].map((k) => b.batch(zone, { finish: woodFinish(color), color: k >= 0 ? blend(color, '#d8c7a8', k) : blend(color, '#1f1812', -k) }, 'surface', false));
  let from = 0, last = -1;
  for (const share of shares) {
    const pitch = share * unit, { at, dir } = along(line, from + pitch / 2), loose = (offcuts ? 0.09 : 0.012) * (random() - 0.5), drawn = Math.floor(random() * tones.length), tone = offcuts && drawn === last ? (drawn + 1) % tones.length : drawn;
    b.place([at[0], top, at[1]], Math.atan2(dir[0], dir[1]) * 180 / Math.PI, () => b.box(tones[tone]!, [-width / 2 + loose, -0.028, -pitch / 2 + 0.003], [width / 2 + loose, 0, pitch / 2 - 0.003], { bevel: 0.004, bake: false, occlude: false, skip: ['B'] }));
    from += pitch; last = tone;
  }
  const dark = b.batch(zone, { finish: woodFinish(color), color: blend(color, '#1a1410', 0.4) }, 'surface', false);
  for (const side of [-1, 1]) b.sweep(dark, [[-0.03, -0.1], [-0.03, 0], [0.03, 0], [0.03, -0.1]], offsetLine(line, side * (width / 2 - 0.09)).map(([x, z]): Vec3 => [x, top - 0.029, z]));
}

/** A timber batten fixed across a facade. */
function batten({ b }: Garden, line: Outline, width: number, y: number, color: string, zone: Zone): void {
  b.sweep(b.batch(zone, { finish: woodFinish(color), color }), [[-width / 2, 0], [-width / 2, 0.055], [width / 2, 0.055], [width / 2, 0]], line.map(([x, z]): Vec3 => [x, y, z]));
}

/** The wooden edge of a step indoors, let into its floor. */
function nosing({ b }: Garden, line: Outline, width: number, y: number, color: string, zone: Zone): void {
  const w = width / 2, c = 0.004;
  b.sweep(b.batch(zone, { finish: woodFinish(color), color }), [[-w, -0.036], [-w, 0], [-w + c, c], [w - c, c], [w, 0], [w, -0.036], [-w, -0.036]], line.map(([x, z]): Vec3 => [x, y, z]));
}

/** A lamp set flush in the ground: a steel ring around a glass that glows after dark. */
function groundLight(b: MeshBuilder, zone: Zone, [x, z]: Vec2, y: number, size: number): void {
  const r = size / 2;
  b.lathe(b.batch(zone, { finish: 'brushedSteel' }, 'surface', false), [x, y, z], [[r, -0.01], [r, 0.006], [r - 0.004, 0.01], [r * 0.72, 0.01], [r * 0.7, 0.005]], 20);
  b.lathe(b.batch(zone, { finish: 'gloss', color: '#f4f1e6' }, 'lens', false), [x, y, z], [[r * 0.71, 0.006], [r * 0.4, 0.009], [0, 0.0095]], 16);
}

