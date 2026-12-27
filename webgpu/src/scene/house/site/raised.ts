import type { Brush, Surface, Vec2, Vec3, Zone } from '../../geometry/MeshBuilder';
import { distanceToOutline, insideOutline } from '../../landscape/outline';
import type { Rect } from '../../schema/HomeSpec';
import { carried as onStilts } from '../context';
import { SLAB, WALL_OUT } from '../metric';
import { blend, woodFinish } from '../surfaces';
import { lengthwise, wallPoint } from '../walls';
import { isRaised, num, outlineOf, placed, type Entry, type Garden, type Item, type Top } from './garden';
import { course, flag, paveRegion, pavingOf, plainStyle, stand } from './paving';
import { buildRail, railOf, type RailSpec } from './rails';
import { climbs } from './gardenStairs';
import { overlapping, bands, box, centroid, clamp, cornersOf, coverWithRects, difference, gap, grownRect, lengthOf, mix, offsetLoop, sizable, slab, touching, toward, turned, wound, type Outline } from './shapes';

/** Holes that pools and ponds need in whatever they are set into. */
export interface Basin { outline: Outline; rim: number; floor: number }
const FLUSH = 0.015;

/** Finds the height of every terrace, deck and raised slab, other than those in `but`. Ones a door opens onto lie flush with its floor. */
export function planTops(g: Garden, but: (entry: Entry) => boolean): void {
  const mine: Top[] = [];
  /** On a slope, the floor that boards were drawn level with. */
  const level = (top: number): number | undefined => (g.house.land ? g.house.levels.map((l) => l.floor).find((f) => Math.abs(f - top) < 0.08) : undefined);
  for (const entry of g.entries) {
    const { item, i } = entry;
    if (item.type === 'terrace' && typeof item.y === 'number' && item.y > 0.1) {
      const outline = outlineOf(item), top: Top = { kind: 'terrace', outline, y: g.up(item.y), entry };
      g.tops.push(top); mine.push(top);
      for (const name of [String(i), item.id]) if (name) g.terraces.set(name, outline);
    }
  }
  for (const entry of g.entries) {
    const { item } = entry;
    if (but(entry) || (item.type !== 'deck' && !isRaised(g, item))) continue;
    const outline = outlineOf(item), [x, z] = centroid(outline), h = item.h ?? 0.12, y = item.type === 'patio' ? g.up(item.y!) : item.y !== undefined ? level(item.y + h) ?? g.up(item.y) + h : g.house.land || g.groundAt(x, z) > g.grade ? g.groundAt(x, z) + h : g.up(h);
    const top: Top = { kind: 'deck', outline, y, entry };
    g.tops.push(top); mine.push(top);
  }
  for (const hole of g.house.holes) {
    if (hole.kind === 'window' || hole.kind === 'bay') continue;
    const floor = hole.run.level.floor, [x, , z] = wallPoint(hole.run, hole.at, 0, WALL_OUT + 0.12), near = mine.filter((t) => t.y - floor < 0.75 && floor - t.y < 0.3 && insideOutline(t.outline, x, z)).sort((p, q) => Math.abs(p.y - floor) - Math.abs(q.y - floor))[0];
    if (!near) continue;
    // What stands on it at the same height comes along, and the uppermost of them meets the door.
    const layers = mine.filter((t) => t === near || (Math.abs(t.y - near.y) < 0.12 && insideOutline(near.outline, ...centroid(t.outline)))), shift = floor - FLUSH - Math.max(near.y, ...layers.filter((t) => insideOutline(t.outline, x, z)).map((t) => t.y));
    for (const t of layers) t.y += shift;
  }
  // One that runs on beside or under a floor at its own height would flicker through it.
  for (const { floor, spec } of g.house.levels) for (const t of mine) if (Math.abs(t.y - floor) < FLUSH && spec.footprint.some((r) => touching(cornersOf(grownRect(r, WALL_OUT)), t.outline))) t.y = floor - FLUSH;
}

/** What is left of a rectangle around another one. */
function around(r: Rect, o: Rect): Rect[] {
  const x0 = Math.max(r.x, o.x), x1 = Math.min(r.x + r.w, o.x + o.w), z0 = Math.max(r.z, o.z), z1 = Math.min(r.z + r.d, o.z + o.d);
  if (x0 >= x1 || z0 >= z1) return [r];
  return [{ x: r.x, z: r.z, w: r.w, d: z0 - r.z }, { x: r.x, z: z1, w: r.w, d: r.z + r.d - z1 }, { x: r.x, z: z0, w: x0 - r.x, d: z1 - z0 }, { x: x1, z: z0, w: r.x + r.w - x1, d: z1 - z0 }].filter((p) => p.w > 0.05 && p.d > 0.05);
}

/** Nothing grows under a raised floor or its steps: an opened home shows bare earth there, but not over the rooms of a cellar. */
export function layEarth(g: Garden): void {
  const { b, house } = g, low = (y: number, r?: Rect): boolean => { const over = r ? g.above(y, r) : y - g.grade; return over > 0.2 && over < 1.6; }, dug = (r: Rect): boolean => !house.land && house.levels.some((c) => c.spec.footprint.some((q) => g.above(c.floor, q) < -1 && overlapping(q, r, -0.2))), under = [...house.levels.filter((l) => !onStilts(house.spec, l.id)).flatMap((l) => l.spec.footprint.filter((r) => low(l.floor, r) && !dug(r)).map((r) => grownRect(r, 0.12))), ...house.walkable.filter((w) => low(w.y, w.rect)).map((w) => w.rect)], { stoop } = house.spec.entry, door = house.holes.find((h) => h.entry);
  if (stoop && door && low(door.sill)) {
    const deep = (stoop.depth ?? 1.2) + Math.max(0, (door.sill - g.grade) / 0.18 - 2) * 0.28, [x, , z] = wallPoint(door.run, door.at, 0, deep / 2), w = stoop.w ?? door.w + 0.9, [sx, sz] = lengthwise(door.run.side) === 'x' ? [w, deep] : [deep, w];
    under.push({ x: x - sx / 2, z: z - sz / 2, w: sx, d: sz });
  }
  // On a slope there may be a cellar under a raised floor: nothing lies in the air of its rooms.
  const rooms = house.levels.flatMap((l) => l.spec.footprint.map((r) => ({ ...grownRect(r, 0.12), floor: l.floor }))), open = (r: Rect): Rect[] => rooms.filter((o) => g.above(o.floor, o) < -0.4).reduce<Rect[]>((left, o) => left.flatMap((p) => around(p, o)), [r]);
  // Under a house on posts it is dry and pale, and the light reaches in.
  const posts = house.levels.some((l) => l.spec.stands === 'posts');
  if (house.land) { g.over(() => { for (const { x, z, w, d } of under.flatMap(open)) b.quad(b.batch(house.yardAt(x + w / 2, z + d / 2), { finish: 'soil', color: posts ? '#94826a' : '#4b4035' }, 'surface', false), [x, 0.012, z + d], [w, 0, 0], [0, 0, -d], { bake: false }); }); return; }
  for (const { x, z, w, d } of under) b.quad(b.batch(house.yardAt(x + w / 2, z + d / 2), { finish: 'soil', color: '#4b4035' }, 'surface', false), [x, g.grade + 0.012, z + d], [w, 0, 0], [0, 0, -d], { bake: false });
}

export function buildTerraces(g: Garden, basins: readonly Basin[]): void {
  for (const top of g.tops) if (top.kind === 'terrace' && top.entry) terrace(g, top, top.entry, basins);
}

interface Edge { kind: string; material: string; color?: string | undefined; coping?: string | undefined; rail?: RailSpec | null; mix?: string | undefined }
function edgeOf(item: Item): Edge {
  const e = item.edge, own = typeof e === 'object' && e !== null ? e as Record<string, unknown> : {}, extra = item as Record<string, unknown>, text = (v: unknown): string | undefined => (typeof v === 'string' ? v : undefined);
  const kind = typeof e === 'string' && e !== 'none' ? e : text(own.kind) ?? 'retaining', color = text(own.color) ?? (typeof e === 'string' && typeof extra.material === 'string' ? item.color : undefined);
  return { kind, material: text(own.material) ?? text(extra.material) ?? 'stone', color, coping: text(own.coping), mix: text(own.mix), rail: kind === 'rail' ? railOf({ style: own.rail ?? 'glass', color: own.railColor }) : null };
}

const FACE: Readonly<Record<string, { finish: Surface['finish']; color: string }>> = {
  stone: { finish: 'stoneWall', color: '#9d968a' }, brick: { finish: 'brick', color: '#8e5a48' }, stucco: { finish: 'stucco', color: '#e8e4dc' }, render: { finish: 'stucco', color: '#e8e4dc' }, concrete: { finish: 'boardConcrete', color: '#a5a4a0' }, timber: { finish: 'cedar', color: '#5a4636' },
};
/** The face of a garden wall, by the material a spec names. */
export const facing = (material: string, color?: string): Surface => { const f = FACE[material] ?? FACE.stucco!; return { finish: f.finish, color: color ?? f.color }; };

/** The stretches of an edge that no house wall stands on. */
function clearOf(rects: readonly Rect[], a: Vec2, b: Vec2): [number, number][] {
  const cuts: [number, number][] = [], long = gap(a, b) || 1;
  for (const r of rects) {
    let t0 = 0, t1 = 1;
    for (const [d, room] of [[a[0] - b[0], a[0] - r.x], [b[0] - a[0], r.x + r.w - a[0]], [a[1] - b[1], a[1] - r.z], [b[1] - a[1], r.z + r.d - a[1]]] as const) {
      if (Math.abs(d) < 1e-12) { if (room < 0) t1 = -1; continue; }
      if (d < 0) t0 = Math.max(t0, room / d); else t1 = Math.min(t1, room / d);
    }
    if (t0 < t1) cuts.push([t0, t1]);
  }
  const out: [number, number][] = [];
  let at = 0;
  for (const [c0, c1] of cuts.sort((p, q) => p[0] - q[0])) { if (c0 > at) out.push([at, c0]); at = Math.max(at, c1); }
  if (at < 1) out.push([at, 1]);
  return out.filter(([t0, t1]) => (t1 - t0) * long >= 0.12);
}

/** The open stretches of an outline as lines, joined around its corners. */
export function openRuns(outline: readonly Vec2[], rects: readonly Rect[]): { line: Outline; closed: boolean }[] {
  const ring = wound(outline), pieces = ring.flatMap((a, i) => { const b = ring[(i + 1) % ring.length]!; return clearOf(rects, a, b).map(([t0, t1]): [Vec2, Vec2] => [toward(a, b, t0), toward(a, b, t1)]); }), runs: Outline[] = [];
  for (const [p, q] of pieces) { const last = runs[runs.length - 1]; if (last && gap(last[last.length - 1]!, p) < 1e-4) last.push(q); else runs.push([p, q]); }
  if (runs.length === 1 && gap(runs[0]![0]!, runs[0]![runs[0]!.length - 1]!) < 1e-4) return [{ line: runs[0]!.slice(0, -1), closed: true }];
  if (runs.length > 1 && gap(runs[runs.length - 1]![runs[runs.length - 1]!.length - 1]!, runs[0]![0]!) < 1e-4) { const tail = runs.pop()!; runs[0] = [...tail, ...runs[0]!.slice(1)]; }
  return runs.map((line) => ({ line, closed: false }));
}

const wallsBelow = (g: Garden, y: number): Rect[] => g.house.levels.filter((l) => l.floor <= y + 0.08).flatMap((l) => l.spec.footprint.map((r) => ({ x: r.x - WALL_OUT - 0.03, z: r.z - WALL_OUT - 0.03, w: r.w + 2 * WALL_OUT + 0.06, d: r.d + 2 * WALL_OUT + 0.06 })));
const at3 = (y: number) => ([x, z]: Vec2): Vec3 => [x, y, z];

function terrace(g: Garden, top: Top, entry: Entry, basins: readonly Basin[]): void {
  const { b, house } = g, { item, i } = entry, { outline, y } = top, zone = g.zoneOf(outline), edge = edgeOf(item), cover = house.spec.lot.ground ?? 'lawn', laid = typeof item.surface === 'string', kind = laid ? item.surface! : cover === 'desert' ? 'sand' : cover === 'gravel' ? 'gravel' : cover === 'urban' ? 'concrete' : 'lawn';
  const regions = difference(outline, [...basins.filter((w) => w.rim >= y - 0.35 && w.floor < y).map((w) => w.outline), ...g.indoors(y)]).filter((region) => sizable(region)), runs = openRuns(outline, wallsBelow(g, y)), base = (p: Vec2): number => g.groundAt(p[0], p[1], entry) < y - 0.01 ? g.groundAt(p[0], p[1], entry) : house.land ? Math.min(y, house.landAt(p[0], p[1])) : g.grade;
  const surface = laid ? pavingOf(kind, item.color, plainStyle(g)) : pavingOf(kind, kind === 'lawn' ? undefined : item.color, false), coped = edge.kind === 'retaining' || edge.kind === 'rail';
  for (const region of regions) {
    paveRegion(g, zone, region, y, kind, surface, { rim: false });
    stand(g, region, y);
    for (const r of coverWithRects(region, 1)) if (r.w > 0.2 && r.d > 0.2) { const low = Math.min(base([r.x + 0.05, r.z + 0.05]), base([r.x + r.w - 0.05, r.z + r.d - 0.05])); if (y - low > 0.3) { b.occluder([r.x, low, r.z], [r.x + r.w, y - 0.03, r.z + r.d]); b.collider([r.x, low, r.z], [r.x + r.w, y - 0.03, r.z + r.d]); } }
    if (!laid && kind === 'lawn') house.grass.push({ outline: region.outline.map((p) => [p[0], p[1]]), holes: region.holes, y, height: 0.055, density: 0.9, kind: 'lawn' });
  }
  if (laid) g.paved.push({ outline, y });
  g.take(laid ? 'terrace' : 'edge', laid ? outline : [], i);
  if (edge.kind === 'slope' || edge.kind === 'planted') { for (const { line, closed } of runs) bank(g, zone, line, closed, y, base, edge.kind === 'planted' ? { finish: 'mulch' } : surface); if (edge.kind === 'planted') g.banks.push({ outline, y, mix: edge.mix, i }); return; }
  const wall = facing(edge.material, edge.color), face = b.batch(zone, wall), dark = edge.material === 'timber';
  for (const { line, closed } of runs) {
    const count = closed ? line.length : line.length - 1;
    for (let k = 0; k < count; k++) {
      const p = line[k]!, q = line[(k + 1) % line.length]!, long = gap(p, q);
      if (long < 0.02) continue;
      // Below, the ground can change along an edge: it is faced down to the lowest of its ends.
      const out: Vec2 = [(q[1] - p[1]) / long * 0.06, -(q[0] - p[0]) / long * 0.06], low = Math.min(...[0.1, 0.5, 0.9].map((t) => { const [x, z] = toward(p, q, t); return base([x + out[0], z + out[1]]); }));
      if (y - low < 0.03) continue;
      b.quad(face, [q[0], low - 0.12, q[1]], [p[0] - q[0], 0, p[1] - q[1]], [0, y - low + 0.09, 0], { bake: long * (y - low) > 0.3 });
      if (dark && y - low > 0.3) for (let s = 0.2; s < long; s += 1.4) { const [x, z] = toward(p, q, s / long); b.place([x + out[0] * 0.6, low - 0.1, z + out[1] * 0.6], Math.atan2(-(q[1] - p[1]), q[0] - p[0]) * 180 / Math.PI, () => b.box(face, [-0.05, 0, -0.035], [0.05, y - low + 0.05, 0.035], { bevel: 0.006, bake: false, occlude: false, skip: ['B', 'T'] })); }
    }
    if (coped) {
      const stone: Surface = dark ? { finish: woodFinish(edge.coping ?? '#6b5440'), color: edge.coping ?? '#6b5440' } : edge.material === 'brick' ? { finish: 'brick', color: edge.coping ?? '#cfc9bd' } : { finish: 'concrete', color: edge.coping ?? '#cfc9bd' }, tall = dark ? 0.045 : 0.06, wide = 0.27, c = dark ? 0.006 : 0.012, up = laid ? 0.004 : 0.03;
      for (const run of bands(line, -0.045, wide, closed)) b.sweep(b.batch(zone, dark ? stone : { finish: 'concrete', color: stone.color }), [[-0.045, up - tall], [-0.045, up - c], [-0.045 + c, up], [wide - c, up], [wide, up - c], [wide, up - tall]], run.line.map(at3(y)), { closed: run.closed });
    }
    if (edge.rail) for (const run of splitForSteps(g, line, closed, y)) buildRail(g, zone, run.map(([x, z]): Vec3 => [x, y, z]), edge.rail, { height: 1.02 });
  }
}

/** A rail's line, set 12 cm in from the edge and open where steps arrive. */
function splitForSteps(g: Garden, line: Outline, closed: boolean, y: number): Outline[] {
  const ring = closed ? [...line, line[0]!] : line, inset = ring.map((p, k): Vec2 => {
    const before = ring[Math.max(0, k - 1)]!, after = ring[Math.min(ring.length - 1, k + 1)]!, a = k === 0 ? (closed ? ring[ring.length - 2]! : p) : before, c = k === ring.length - 1 ? (closed ? ring[1]! : p) : after, n = (u: Vec2, v: Vec2): Vec2 => { const l = gap(u, v); return l < 1e-6 ? [0, 0] : [-(v[1] - u[1]) / l, (v[0] - u[0]) / l]; }, na = n(a, p), nc = n(p, c), x = na[0] + nc[0], z = na[1] + nc[1], l2 = x * x + z * z || 1, ends = (na[0] === 0 && na[1] === 0) || (nc[0] === 0 && nc[1] === 0);
    return [p[0] + x / l2 * (ends ? 0.12 : 0.24), p[1] + z / l2 * (ends ? 0.12 : 0.24)];
  });
  const gates = g.landings.filter((s) => Math.abs(s.y - y) < 0.12), out: Outline[] = [];
  let run: Outline = [];
  for (let k = 0; k + 1 < inset.length; k++) {
    const a = inset[k]!, b = inset[k + 1]!, long = gap(a, b), dir: Vec2 = [(b[0] - a[0]) / (long || 1), (b[1] - a[1]) / (long || 1)], cuts: [number, number][] = [];
    for (const s of gates) { const t = (s.at[0] - a[0]) * dir[0] + (s.at[1] - a[1]) * dir[1], off = Math.abs((s.at[0] - a[0]) * dir[1] - (s.at[1] - a[1]) * dir[0]); if (off < 0.5 && t > -s.w / 2 && t < long + s.w / 2) cuts.push([Math.max(0, t - s.w / 2 - 0.03), Math.min(long, t + s.w / 2 + 0.03)]); }
    let at = 0;
    if (run.length === 0) run.push(a);
    for (const [c0, c1] of cuts.sort((p, q) => p[0] - q[0])) { if (c0 > at + 0.05) run.push(toward(a, b, c0 / long)); if (run.length > 1) out.push(run); run = [toward(a, b, c1 / long)]; at = c1; }
    if (long - at > 0.05) run.push(b);
  }
  if (run.length > 1) out.push(run);
  return out;
}

/** Ground falling away from an edge to what lies below, two metres out for each metre down. */
function bank(g: Garden, zone: Zone, line: Outline, closed: boolean, y: number, base: (p: Vec2) => number, surface: Surface): void {
  const { b } = g, n = line.length, points: Vec3[] = [], triangles: [number, number, number][] = [], rows = 4;
  const outward = (k: number): Vec2 => { const p = line[closed ? (k - 1 + n) % n : Math.max(0, k - 1)]!, q = line[closed ? (k + 1) % n : Math.min(n - 1, k + 1)]!, l = gap(p, q) || 1; return [(q[1] - p[1]) / l, -(q[0] - p[0]) / l]; };
  line.forEach((p, k) => { const [ox, oz] = outward(k), low = base([p[0] + ox * 0.3, p[1] + oz * 0.3]), rise = Math.max(0, y - low); for (let r = 0; r <= rows; r++) { const t = r / rows, s = t * t * (3 - 2 * t); points.push([p[0] + ox * rise * 1.7 * t, mix(y, low - 0.03, s), p[1] + oz * rise * 1.7 * t]); } });
  for (let k = 0; k < (closed ? n : n - 1); k++) for (let r = 0; r < rows; r++) { const a = k * (rows + 1) + r, c = (k + 1) % n * (rows + 1) + r; triangles.push([a, a + 1, c + 1], [a, c + 1, c]); }
  b.mesh(b.batch(zone, surface, 'surface', false), points, triangles, 60);
}

/** Boards on a frame: near the ground on a skirt, higher up on posts, or held by the house. */
export function buildDecks(g: Garden, basins: readonly Basin[]): void {
  for (const top of g.tops) {
    if (top.kind !== 'deck' || !top.entry) continue;
    const { item, i } = top.entry, { b, house } = g, { outline, y } = top, zone = g.zoneOf(outline), [cx, cz] = centroid(outline), ground = Math.min(y - 0.02, g.groundAt(cx, cz), ...(house.land ? outline.map(([x, z]) => g.groundAt(x, z, top.entry)) : [])), over = y - ground;
    const wells = over < 1 ? [] : g.entries.filter(({ item: t }) => (t.type === 'tree' || t.type === 'palm') && t.at && t.y === undefined && distanceToOutline(outline, t.at[0], t.at[1]) < -0.5).map(({ item: t }) => slab(t.at!, 0.9, 0.9, item.rot ?? 0));
    const regions = difference(outline, [...basins.filter((w) => w.rim >= y - 0.2 && w.floor < y).map((w) => w.outline), ...wells]).filter((region) => sizable(region));
    if (item.type === 'patio') {
      const kind = typeof item.surface === 'string' ? item.surface : 'concrete', surface = pavingOf(kind, item.color, plainStyle(g));
      for (const region of regions) { paveRegion(g, zone, region, y, kind, surface, { rim: false }); course(b, b.batch(zone, { finish: 'concrete', color: blend(surface.color ?? '#b0aca2', '#6a665e', 0.12) }), region.outline, y, 0.2, { down: 0.16, proud: 0.003, chamfer: 0.01 }); stand(g, region, y); }
      continue;
    }
    const w = item.w ?? 4, d = item.d ?? 3, color = item.color ?? '#8a6a4a', boards = b.batch(zone, { finish: 'decking', color }, 'surface', false), trim: Surface = { finish: woodFinish(color), color }, solid = b.batch(zone, trim), frame = b.batch(zone, { finish: woodFinish(blend(color, '#1c1611', 0.45)), color: blend(color, '#1c1611', 0.45) }), thick = clamp(item.h ?? 0.12, 0.05, 0.16);
    for (const region of regions) stand(g, region, y);
    if (over < 1.2) g.take('deck', outline, i);
    if (Math.min(w, d) < 0.3) { flag(b, solid, outline, y - thick, y, 0.005); continue; }
    const whole = regions.length === 1 && regions[0]!.holes.length === 0 && regions[0]!.outline.length === 4;
    b.place([item.at?.[0] ?? 0, y, item.at?.[1] ?? 0], item.rot ?? 0, () => {
      // Boards run the long way; a frame of boards closes their ends and lies on their edge, so that no light comes up beside it.
      const long = w >= d, inset = Math.min(w, d) > 1 ? 0.128 : 0, edge = 0.002, seen = over > 0.9;
      if (whole) {
        const field = Math.max(0, inset - 0.003);
        b.quad(boards, [-w / 2 + field, 0, d / 2 - field], [w - 2 * field, 0, 0], [0, 0, -(d - 2 * field)], { upright: !long });
        if (inset > 0) for (const [x0, z0, x1, z1] of [[-w / 2 + edge, d / 2 - inset, w / 2 - edge, d / 2 - edge], [-w / 2 + edge, -d / 2 + edge, w / 2 - edge, -d / 2 + inset], [-w / 2 + edge, -d / 2 + inset, -w / 2 + inset, d / 2 - inset], [w / 2 - inset, -d / 2 + inset, w / 2 - edge, d / 2 - inset]] as const) b.box(solid, [x0, -0.028, z0], [x1, edge, z1], { bevel: 0.004, bake: false, occlude: false, skip: seen ? [] : ['B'] });
      }
      const skirt = Math.min(thick, 0.17), rim = 0.026;
      for (const [x0, z0, x1, z1] of [[-w / 2 + 0.012, d / 2 - rim - 0.012, w / 2 - 0.012, d / 2 - 0.012], [-w / 2 + 0.012, -d / 2 + 0.012, w / 2 - 0.012, -d / 2 + rim + 0.012], [-w / 2 + 0.012, -d / 2 + 0.04, -w / 2 + rim + 0.012, d / 2 - 0.04], [w / 2 - rim - 0.012, -d / 2 + 0.04, w / 2 - 0.012, d / 2 - 0.04]] as const) b.box(solid, [x0, -skirt - 0.028, z0], [x1, -0.03, z1], { bake: false, occlude: false });
      if (over > 0.14) b.occluder([-w / 2, -skirt, -d / 2], [w / 2, -0.03, d / 2]);
      if (seen) {
        b.quad(frame, [-w / 2 + 0.03, -0.03, -d / 2 + 0.03], [w - 0.06, 0, 0], [0, 0, d - 0.06], { bake: false });
        const n = Math.max(1, Math.round((long ? w : d) / 0.5));
        for (let k = 1; k < n; k++) { const s = (long ? w : d) * (k / n - 0.5); if (long) b.box(frame, [s - 0.022, -skirt - 0.02, -d / 2 + 0.05], [s + 0.022, -0.03, d / 2 - 0.05], { bake: false, occlude: false, skip: ['T'] }); else b.box(frame, [-w / 2 + 0.05, -skirt - 0.02, s - 0.022], [w / 2 - 0.05, -0.03, s + 0.022], { bake: false, occlude: false, skip: ['T'] }); }
      } else if (over > skirt + 0.05) for (const [x0, z0, x1, z1] of [[-w / 2 + 0.09, -d / 2 + 0.09, w / 2 - 0.09, d / 2 - 0.09]] as const) b.box(b.batch(zone, { finish: 'soil', color: '#2a2622' }, 'surface', false), [x0, -over - 0.05, z0], [x1, -skirt - 0.03, z1], { bake: false, occlude: false, skip: ['T', 'B'] });
      const posts = item.posts === false ? false : item.posts !== undefined || over > 0.35;
      if (posts && over > 0.35) {
        const nx = Math.max(1, Math.ceil((w - 0.2) / 2.5)), nz = Math.max(1, Math.ceil((d - 0.2) / 2.5)), h = 0.07;
        for (let a = 0; a <= nx; a++) for (let c = 0; c <= nz; c++) {
          if (!house.land && a > 0 && a < nx && c > 0 && c < nz) continue;
          const x = (a / nx - 0.5) * (w - 0.24), z = (c / nz - 0.5) * (d - 0.24), p = b.toWorld([x, 0, z]), low = g.groundAt(p[0], p[2], top.entry) - y;
          if (house.levels.some((l) => l.floor < y - 0.5 && l.spec.footprint.some((r) => p[0] > r.x && p[0] < r.x + r.w && p[2] > r.z && p[2] < r.z + r.d))) continue;
          if (house.land && low > -skirt - 0.12) continue;
          if ((item.posts as unknown) === 'piles') { b.place([x, 0, z], 0, () => driven(g, zone, 0.07, low - 0.4, -skirt - 0.02, y)); continue; }
          b.box(solid, [x - h, low + 0.06, z - h], [x + h, -skirt - 0.02, z + h], { bevel: 0.006, bake: false, collide: over > 1, skip: ['T', 'B'] });
          if (house.land && low < -1.5) carried(b, solid, [x, z], -skirt - 0.02, long, long ? [a > 0, a < nx] : [c > 0, c < nz]);
          b.box(b.batch(zone, { finish: 'concrete', color: '#a5a29a' }), [x - 0.13, low - 0.1, z - 0.13], [x + 0.13, low + 0.07, z + 0.13], { bevel: 0.012, bake: false, occlude: false, skip: ['B'] });
        }
      }
    });
    for (const well of wells) {
      // Trimmed joists frame the way through.
      const at = centroid(well);
      g.wells.push(at);
      b.place([at[0], y, at[1]], item.rot ?? 0, () => { for (const s of [-1, 1]) { b.box(solid, [-0.49, -0.2, s * 0.47 - 0.022], [0.49, 0.006, s * 0.47 + 0.022], { bevel: 0.004, bake: false, occlude: false }); b.box(solid, [s * 0.47 - 0.022, -0.2, -0.448], [s * 0.47 + 0.022, 0.006, 0.448], { bevel: 0.004, bake: false, occlude: false }); } });
    }
    if (!whole) for (const region of regions) { b.polygon(boards, wound(region.outline).reverse().map(at3(y)), { holes: region.holes.map((h) => wound(h).reverse().map(at3(y))) }); course(b, solid, region.outline, y, 0.13, { proud: 0.003, down: 0.03, chamfer: 0.004 }); }
    deckRails(g, top, item, zone, over);
  }
}

/** The head of a post under a high deck: the beam that it carries, half way to its neighbours, and a brace toward each. */
function carried(b: Garden['b'], wood: Brush, [x, z]: Vec2, top: number, long: boolean, sides: readonly [boolean, boolean]): void {
  const reach = 1.32, at = (s: number, y: number): Vec3 => (long ? [x + s, y, z] : [x, y, z + s]);
  sides.forEach((on, k) => {
    if (!on) return;
    const way = k === 0 ? -1 : 1, p = at(way * reach, top - 0.2), q = at(0, top);
    b.box(wood, [Math.min(p[0], q[0]) - (long ? 0 : 0.045), top - 0.2, Math.min(p[2], q[2]) - (long ? 0.045 : 0)], [Math.max(p[0], q[0]) + (long ? 0 : 0.045), top, Math.max(p[2], q[2]) + (long ? 0.045 : 0)], { bake: false, occlude: false, skip: ['T'] });
    b.along(at(way * 0.05, top - 0.85), at(way * 0.66, top - 0.19), (l) => b.box(wood, [-0.04, 0, -0.04], [0.04, l, 0.04], { bake: false, occlude: false, upright: true, skip: ['T', 'B'] }));
  });
}

/** Nobody goes without a rail on a deck this high, whatever its spec says. */
const STOREY = 2.2;
function deckRails(g: Garden, { y }: Top, item: Item, zone: Zone, over: number): void {
  const r = item.rails, own = typeof r === 'object' && r !== null && !Array.isArray(r) ? r : null, all = ['N', 'E', 'S', 'W'] as const, sides = r === 'none' || r === false ? [] : r === 'all' ? all : Array.isArray(r) ? r : own?.sides ?? (r === undefined && over > 0.35 && item.posts !== false ? ['S', 'E'] : []);
  // All around means where one could fall, not along the house, where a rail would stand before its windows.
  const inset = r === 'all' ? 0.14 : 0;
  if (r === 'all' || (sides.length === 0 && r !== undefined && over > STOREY && Math.min(item.w ?? 4, item.d ?? 3) > 2)) {
    const walls = g.house.levels.filter((l) => l.floor < y + 0.3 && l.ceiling > y + 0.3).flatMap((l) => l.spec.footprint.map((f) => ({ x: f.x - WALL_OUT - 0.1, z: f.z - WALL_OUT - 0.1, w: f.w + 2 * WALL_OUT + 0.2, d: f.d + 2 * WALL_OUT + 0.2 })));
    for (const { line, closed } of openRuns(wound(slab(item.at ?? [0, 0], (item.w ?? 4) - inset, (item.d ?? 3) - inset, item.rot ?? 0)), walls)) for (const open of splitForSteps(g, line, closed, y)) if (lengthOf(open) > 0.3) buildRail(g, zone, open.map(at3(y)), { style: item.railStyle ?? (plainStyle(g) ? 'metal' : 'colonial'), color: item.railColor }, { height: 1.02 });
  }
  if (sides.length === 0 || r === 'all') return;
  const w = (item.w ?? 4) / 2 - 0.07, d = (item.d ?? 3) / 2 - 0.07, spec: RailSpec = { style: own?.style ?? item.railStyle ?? 'colonial', color: own?.color ?? item.railColor }, corner: Record<string, [Vec2, Vec2]> = { N: [[w, -d], [-w, -d]], W: [[-w, -d], [-w, d]], S: [[-w, d], [w, d]], E: [[w, d], [w, -d]] }, order = ['N', 'W', 'S', 'E'];
  // Neighbouring sides share their corner post.
  const start = Math.max(0, order.findIndex((s, k) => sides.includes(s as 'N') && !sides.includes(order[(k + 3) % 4] as 'N'))), runs: Outline[] = [];
  for (let k = 0; k < 4; k++) { const s = order[(start + k) % 4]!; if (!sides.includes(s as 'N')) continue; const [p, q] = corner[s]!, last = runs[runs.length - 1]; if (last && gap(last[last.length - 1]!, p) < 1e-6) last.push(q); else runs.push([p, q]); }
  for (const run of runs) for (const open of splitForSteps(g, placed(item, run), false, y).map((line) => line)) buildRail(g, zone, open.map(at3(y)), spec, { height: 1.02 });
}

/** A flight of steps that rises to a terrace, a deck, a porch or a door. */
interface Flight { entry: Entry; /** Middle of the top edge. */ at: Vec2; /** Unit vector up the flight. */ up: Vec2; w: number; n: number; tread: number; base: number; top: number; rot: number; reaches: boolean }

function flightOf(g: Garden, entry: Entry): Flight | null {
  const { item } = entry, at = item.at, rot = item.rot ?? 0, count = num(item.n);
  if (!at) return null;
  const up = turned([[0, -1]], rot)[0]!, w = item.w ?? 1.6, foot: Vec2 = [at[0] - up[0] * 0.4, at[1] - up[1] * 0.4], base = g.standAt(foot[0], foot[1], item.y), expected = item.h !== undefined ? item.h : count !== undefined && count > 4 ? count * 0.166 : undefined, reach = Math.max(item.d ?? 0, (count ?? 3) * 0.3, item.h === undefined && count === undefined ? 5 : 0) + 1.6;
  let best: { y: number; d: number; score: number } | null = null;
  const seen = new Set<object>();
  for (let s = -0.3; s < reach; s += 0.04) {
    const x = at[0] + up[0] * s, z = at[1] + up[1] * s;
    for (const t of g.tops) {
      if (seen.has(t) || t.y < base + 0.07 || !insideOutline(t.outline, x, z)) continue;
      seen.add(t);
      const d = t.kind === 'floor' ? s - WALL_OUT : s, score = expected === undefined ? d + (t.y - base) * 0.2 : Math.abs(t.y - base - expected) * 1.5 + Math.abs(d - (item.d ?? expected / 0.166 * 0.28)) * 0.2;
      if (expected !== undefined && t.y - base > expected * 1.6 + 0.35) continue;
      if (!best || score < best.score) best = { y: t.y, d, score };
    }
  }
  const rise = best ? best.y - base : (expected ?? (count ?? 3) * 0.16), top = base + rise, wanted = count ?? 0, n = Math.max(rise > 0.24 ? 2 : 1, wanted > 0 && rise / wanted > 0.12 && rise / wanted < 0.195 ? wanted : Math.round(rise / 0.17)), going = Math.max(1, n - 1), room = best ? best.d + 0.16 : (item.d ?? n * 0.32);
  const tread = clamp((item.d ?? room) / (best ? going : n), 0.28, 0.42), depth = best ? best.d : room - 0.16;
  return { entry, at: [at[0] + up[0] * depth, at[1] + up[1] * depth], up, w, n, tread, base, top, rot, reaches: best !== null };
}

/** Resolves steps and stairs first, so rails can leave room where they arrive. */
export function planFlights(g: Garden): Flight[] {
  const flights: Flight[] = [];
  for (const entry of g.entries) {
    const turned = entry.item.type === 'stair' ? turnedStair(g, entry.item) : null;
    if (turned) g.tops.push({ kind: 'deck', outline: turned.rest, y: g.up(turned.to[2]) });
    if (entry.item.type === 'steps' && !climbs(g, entry.item)) { const f = flightOf(g, entry); if (f) flights.push(f); else g.problem(`steps ${entry.i} have no place`); }
    if (entry.item.type === 'stair' && entry.item.to) { const [x, z, y] = turned?.to ?? entry.item.to as number[]; g.landings.push({ at: [x!, z!], w: (entry.item.w ?? 1.2) + 0.05, y: g.standAt(x!, z!, y ?? 0) }); }
  }
  for (const f of flights) if (f.reaches) g.landings.push({ at: f.at, w: f.w, y: f.top });
  for (const { at, up, w, n, tread, reaches, base } of flights) if (base - g.house.landAt(at[0] - up[0] * tread, at[1] - up[1] * tread) < 0.3) { const run = Math.max(1, reaches ? n - 1 : n) * tread; g.feet.push({ at: [at[0] - up[0] * run, at[1] - up[1] * run], up, w, deep: run }); }
  return flights;
}

/** Metres of climb from which a flight has a rail even where the spec names none. */
const HIGH = 0.6;
const STEP_COLOR: Readonly<Record<string, string>> = { timber: '#7a5a40', brick: '#8e5a48', stone: '#a39c90', concrete: '#a9a8a3', steel: '#2b2d30' };
export function buildFlights(g: Garden, flights: readonly Flight[]): void {
  for (const f of flights) {
    const { item, i } = f.entry, { b } = g, zone = g.house.yardAt(f.at[0], f.at[1]), style = item.style ?? 'stone', color = item.color ?? STEP_COLOR[style] ?? STEP_COLOR.stone!, count = f.reaches ? f.n - 1 : f.n, rise = (f.top - f.base) / f.n, run = Math.max(1, count) * f.tread, rail = railOf(item.rail ?? (f.top - f.base > HIGH ? true : undefined), style === 'timber' ? 'timber' : 'metal');
    b.place([f.at[0], f.base, f.at[1]], f.rot, () => solidFlight(g, zone, f.w, Math.max(1, count), f.n === 1 ? f.top - f.base - 0.008 : rise, f.tread, style, color));
    const low: Vec2 = [f.at[0] - f.up[0] * run, f.at[1] - f.up[1] * run], alongX = Math.abs(f.up[0]) > 0.5, x0 = Math.min(low[0], f.at[0]), z0 = Math.min(low[1], f.at[1]), rect: Rect = alongX ? { x: x0, z: f.at[1] - f.w / 2, w: run, d: f.w } : { x: f.at[0] - f.w / 2, z: z0, w: f.w, d: run }, upward = alongX ? f.up[0] > 0 : f.up[1] > 0;
    g.house.walkable.push(f.n === 1 ? { rect, y: f.top } : { rect, y: upward ? f.base : f.top, rise: { axis: alongX ? 'x' : 'z', y1: upward ? f.top : f.base } });
    const across: Vec2 = [-f.up[1], f.up[0]];
    if (rail) for (const side of rail.side === 'left' ? [-1] : rail.side === 'right' ? [1] : [-1, 1]) {
      const s = side * (f.w / 2 - 0.06), foot: Vec3 = [low[0] + across[0] * s + f.up[0] * 0.1, f.base + rise, low[1] + across[1] * s + f.up[1] * 0.1], head: Vec3 = [f.at[0] + across[0] * s - f.up[0] * 0.06, f.top, f.at[1] + across[1] * s - f.up[1] * 0.06];
      buildRail(g, zone, [foot, head], rail, { height: 0.95 });
    }
    if (f.base - g.groundAt(low[0], low[1]) < 0.6) g.take('steps', turned([[-f.w / 2 - 0.05, -0.1], [f.w / 2 + 0.05, -0.1], [f.w / 2 + 0.05, run + 0.5], [-f.w / 2 - 0.05, run + 0.5]], f.rot).map((p): Vec2 => [p[0] + f.at[0], p[1] + f.at[1]]), i);
  }
}

/** Steps on solid ground, in their own frame: they rise toward -Z and their top edge lies on z = 0. Where that end stands `free` it has a back. */
function solidFlight({ b }: Garden, zone: Zone, w: number, count: number, rise: number, tread: number, style: string, color: string, free = false): void {
  const wood = style === 'timber', steel = style === 'steel', face: Surface = wood ? { finish: woodFinish(color), color } : style === 'brick' ? { finish: 'brick', color } : style === 'stone' ? { finish: 'stoneWall', color: blend(color, '#5c574f', 0.18) } : steel ? { finish: 'blackMetal', color } : { finish: 'concrete', color };
  const body = b.batch(zone, face), flank = wood ? b.batch(zone, facing('timber', color)) : body, top = b.batch(zone, wood ? { finish: 'decking', color } : style === 'brick' ? { finish: 'brickPaver', color } : style === 'stone' ? { finish: 'concrete', color } : { finish: 'concrete', color }), nose = wood ? 0.025 : 0.018, slab = wood ? 0.036 : style === 'concrete' ? 0 : 0.05, x = w / 2;
  const profile: Vec2[] = [[0, -0.12]];
  for (let k = count; k > 0; k--) {
    const y = rise * k, back = -(count - k) * -tread, front = back + tread;
    // Treads count from the top: the highest one meets the landing.
    profile.push([back, y - slab], [front, y - slab]);
    b.quad(body, [-x, y - rise - (k === 1 ? 0.12 : 0), front], [w, 0, 0], [0, rise - slab + (k === 1 ? 0.12 : 0), 0], { bake: count < 12 });
    if (slab > 0) b.box(top, [-x - (wood ? 0 : 0.015), y - slab, back], [x + (wood ? 0 : 0.015), y, front + nose], { bevel: wood ? 0.006 : 0.01, bake: false, occlude: false, skip: ['N'] });
    else { b.quad(top, [-x, y, front - 0.012], [w, 0, 0], [0, 0, -tread + 0.012]); b.quad(top, [-x, y - 0.012, front], [w, 0, 0], [0, 0.012, -0.012], { bake: false }); }
    b.occluder([-x, y - rise, back], [x, y - 0.02, front]);
  }
  profile.push([count * tread, -0.12]);
  const side = (at: number, east: boolean): void => { const points = profile.map(([z, y]): Vec3 => [at, y, z]); b.polygon(flank, east ? points : [...points].reverse(), { bake: false }); };
  // Listed from the top landing down to the foot: seen from the east that runs counter-clockwise.
  side(x, true); side(-x, false);
  if (free) b.quad(flank, [x, -0.12, 0], [-w, 0, 0], [0, rise * count + 0.12, 0], { bake: false });
}

/** A stair drawn so long that its foot would stand on the sidewalk turns at its head instead and runs down along the front: from a landing, toward the side with more room. */
function turnedStair(g: Garden, { from, to, w: wide = 1.2 }: Item): { from: [number, number, number]; to: [number, number, number]; w: number; rest: Outline } | null {
  const [x, z, y] = (to ?? []) as number[], foot = (from ?? []) as number[], front = g.lot.z + g.lot.d;
  if (g.house.spec.lot.street === 'none' || x === undefined || z === undefined || !y || foot[1] === undefined || foot[1] < front - 0.2 || z > front - 1.2 || Math.abs(foot[0]! - x) > Math.abs(foot[1] - z)) return null;
  const w = Math.max(0.9, wide), n = Math.ceil(y / 0.18), run = (n - 1) * 0.27, mid = z + w / 2, room = (s: number): number => { let d = 0; while (d < run + 1.4 && g.onLot(x + s * (w / 2 + d), mid, 0.4) && !g.hard.some((h) => h.kind === 'house' && distanceToOutline(h.outline, x + s * (w / 2 + d), mid) < w / 2)) d += 0.2; return d; }, s = room(-1) >= room(1) ? -1 : 1;
  return { from: [x + s * (w / 2 + run), mid, 0], to: [x + s * w / 2, mid, y], w, rest: cornersOf({ x: x - w / 2, z, w, d: w }) };
}

/** A stair between two given points, with a landing half way up a long one. */
export function buildStairFlights(g: Garden): void {
  for (const { item, i } of g.entries) {
    if (item.type !== 'stair') continue;
    const turned = turnedStair(g, item), from = turned?.from ?? item.from as number[] | undefined, to = turned?.to ?? item.to as number[] | undefined;
    if (!from || !to) { g.problem(`stair ${i} has no ends`); continue; }
    const { b } = g, a: Vec2 = [from[0]!, from[1]!], c: Vec2 = [to[0]!, to[1]!], run = gap(a, c), up: Vec2 = [(c[0] - a[0]) / run, (c[1] - a[1]) / run], base = from[2] === undefined ? g.groundAt(a[0], a[1]) : g.standAt(a[0], a[1], from[2]), ahead: Vec2 = [c[0] + up[0] * 0.3, c[1] + up[1] * 0.3], y = to[2] ?? 0, top = [g.standAt(ahead[0], ahead[1], y), g.standAt(c[0], c[1], y)].sort((p, q) => Math.abs(p - g.up(y)) - Math.abs(q - g.up(y)))[0]!, rise = top - base, w = turned?.w ?? item.w ?? 1.2;
    if (run < 0.3 || rise < 0.1) { g.problem(`stair ${i} does not climb`); continue; }
    const n = Math.max(2, Math.ceil(rise / 0.18)), rest = item.landing !== false && n > 16 && run > (n - 1) * 0.24 + 1 ? 1 : 0, tread = Math.min(0.34, (run - rest) / (n - 1)), style = item.style ?? 'stone', color = item.color ?? STEP_COLOR[style] ?? STEP_COLOR.stone!, zone = g.house.yardAt((a[0] + c[0]) / 2, (a[1] + c[1]) / 2), half = rest > 0 ? Math.floor(n / 2) : n, rot = Math.atan2(-up[0], -up[1]) * 180 / Math.PI, h = rise / n;
    const rail = railOf(item.rail ?? (rise > HIGH ? true : undefined), style === 'timber' ? 'timber' : 'metal', style === 'timber' ? blend(color, '#1c1611', 0.3) : undefined), open = style === 'timber' || style === 'steel', along = (d: number): Vec2 => [c[0] - up[0] * d, c[1] - up[1] * d], sideways: Vec2 = [-up[1], up[0]];
    // The upper flight has its last riser at `to`; the lower one ends at the landing.
    const upper = rest > 0 ? n - half : n, parts = [{ count: upper - 1, foot: top - upper * h, head: 0 }, ...(rest > 0 ? [{ count: half - 1, foot: base, head: (upper - 1) * tread + rest }] : [])];
    for (const part of parts) {
      const at = along(part.head), long = part.count * tread, foot = along(part.head + long);
      b.place([at[0], part.foot, at[1]], rot, () => (open ? openFlight(g, zone, w, part.count, h, tread, style, color) : solidFlight(g, zone, w, part.count, h, tread, style, color, true)));
      if (!open && part.foot - base > 0.05) { b.place([at[0], base, at[1]], rot, () => b.box(b.batch(zone, facing(style, color)), [-w / 2, -0.1, 0], [w / 2, part.foot - base - 0.1, long], { skip: ['T', 'B'], collide: false })); }
      const rect: Rect = Math.abs(up[0]) > 0.5 ? { x: Math.min(at[0], foot[0]), z: at[1] - w / 2, w: long, d: w } : { x: at[0] - w / 2, z: Math.min(at[1], foot[1]), w, d: long }, upward = Math.abs(up[0]) > 0.5 ? up[0] > 0 : up[1] > 0, y0 = part.foot, y1 = part.foot + (part.count + 1) * h;
      g.house.walkable.push({ rect, y: upward ? y0 : y1, rise: { axis: Math.abs(up[0]) > 0.5 ? 'x' : 'z', y1: upward ? y1 : y0 } });
      if (rail) for (const side of rail.side === 'left' ? [-1] : rail.side === 'right' ? [1] : [-1, 1]) { const s = side * (w / 2 - 0.05); buildRail(g, zone, [[foot[0] + sideways[0] * s + up[0] * 0.08, y0 + h, foot[1] + sideways[1] * s + up[1] * 0.08], [at[0] + sideways[0] * s - up[0] * 0.05, y1, at[1] + sideways[1] * s - up[1] * 0.05]], rail, { height: 0.95 }); }
    }
    if (turned) headOf(g, zone, turned.rest, up, top, { style, color, rail });
    if (rest > 0) {
      const y1 = top - upper * h, [p, q] = [along((upper - 1) * tread), along((upper - 1) * tread + rest)], middle: Vec2 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], solid = b.batch(zone, open ? { finish: style === 'steel' ? 'blackMetal' : woodFinish(color), color } : facing(style, color));
      b.place([middle[0], y1, middle[1]], rot, () => {
        flag(b, b.batch(zone, open && style === 'timber' ? { finish: 'decking', color } : { finish: 'concrete', color: style === 'steel' ? '#5c5a55' : color }), [[-w / 2, -rest / 2 - 0.02], [w / 2, -rest / 2 - 0.02], [w / 2, rest / 2 + 0.02], [-w / 2, rest / 2 + 0.02]], -0.06, 0, 0.006);
        if (open) for (const x of [-w / 2 + 0.05, w / 2 - 0.05]) for (const z of [-rest / 2 + 0.05, rest / 2 - 0.05]) b.box(solid, [x - 0.045, base - y1, z - 0.045], [x + 0.045, -0.06, z + 0.045], { bevel: 0.005, bake: false, skip: ['T', 'B'] });
        else b.box(solid, [-w / 2, base - y1 - 0.1, -rest / 2], [w / 2, -0.06, rest / 2], { skip: ['T', 'B'] });
      });
      if (rail) for (const side of rail.side === 'left' ? [-1] : rail.side === 'right' ? [1] : [-1, 1]) { const s = side * (w / 2 - 0.05); buildRail(g, zone, [[q[0] + sideways[0] * s, y1, q[1] + sideways[1] * s], [p[0] + sideways[0] * s, y1, p[1] + sideways[1] * s]], rail, { height: 0.95, ends: false }); }
      const r = box([[p[0] - Math.abs(sideways[0]) * w / 2, p[1] - Math.abs(sideways[1]) * w / 2], [q[0] + Math.abs(sideways[0]) * w / 2, q[1] + Math.abs(sideways[1]) * w / 2], [q[0] - Math.abs(sideways[0]) * w / 2, q[1] - Math.abs(sideways[1]) * w / 2], [p[0] + Math.abs(sideways[0]) * w / 2, p[1] + Math.abs(sideways[1]) * w / 2]]);
      g.house.walkable.push({ rect: r, y: y1 });
    }
    const foot = along((n - 1) * tread + rest);
    g.take('steps', offsetLoop([[c[0] + sideways[0] * w / 2, c[1] + sideways[1] * w / 2], [c[0] - sideways[0] * w / 2, c[1] - sideways[1] * w / 2], [foot[0] - sideways[0] * w / 2 - up[0] * 0.5, foot[1] - sideways[1] * w / 2 - up[1] * 0.5], [foot[0] + sideways[0] * w / 2 - up[0] * 0.5, foot[1] + sideways[1] * w / 2 - up[1] * 0.5]], 0.06), i);
  }
}

/** The landing at the head of a turned stair, on posts, with rails on the two sides that nothing joins. `up` points the way the stair climbs to it. */
function headOf(g: Garden, zone: Zone, rest: Outline, up: Vec2, y: number, { style, color, rail }: { style: string; color: string; rail: RailSpec | null }): void {
  const { b } = g, r = box(rest), wood = style === 'timber', frame = b.batch(zone, wood ? { finish: woodFinish(color), color } : facing(style, color)), n = Math.max(3, Math.round(r.d / 0.14)), low = g.groundAt(r.x + r.w / 2, r.z + r.d / 2);
  b.box(frame, [r.x, y - 0.24, r.z], [r.x + r.w, y - 0.034, r.z + r.d], { bevel: 0.006, bake: false });
  const board = b.batch(zone, wood ? { finish: 'decking', color } : { finish: 'concrete', color });
  for (let k = 0; k < n; k++) b.box(board, [r.x - 0.015, y - 0.034, r.z + r.d * k / n + 0.003], [r.x + r.w + 0.015, y, r.z + r.d * (k + 1) / n - 0.003], { bevel: 0.004, bake: false, occlude: false, skip: ['B'] });
  for (const x of [r.x + 0.06, r.x + r.w - 0.06]) for (const z of [r.z + 0.06, r.z + r.d - 0.06]) b.box(frame, [x - 0.05, low - 0.1, z - 0.05], [x + 0.05, y - 0.24, z + 0.05], { bevel: 0.006, upright: true, bake: false, skip: ['T', 'B'], collide: true });
  g.house.walkable.push({ rect: r, y });
  const far = up[0] > 0 ? r.x + r.w - 0.05 : r.x + 0.05, near = up[0] > 0 ? r.x + 0.05 : r.x + r.w - 0.05;
  if (rail) buildRail(g, zone, [[near, y, r.z + r.d - 0.05], [far, y, r.z + r.d - 0.05], [far, y, r.z + 0.04]], rail, { height: 0.95 });
}

/** Treads on two stringers, open behind. Same frame as `solidFlight`. */
function openFlight({ b }: Garden, zone: Zone, w: number, count: number, rise: number, tread: number, style: string, color: string): void {
  const steel = style === 'steel', metal: Surface = steel ? { finish: 'blackMetal', color } : { finish: woodFinish(color), color }, frame = b.batch(zone, metal), step = b.batch(zone, steel ? { finish: woodFinish('#8a7358'), color: '#8a7358' } : { finish: woodFinish(color), color: blend(color, '#e8d8bc', 0.08) }), run = count * tread, x = w / 2;
  for (let k = 1; k <= count; k++) { const y = rise * k, back = (count - k) * tread; b.box(step, [-x + 0.035, y - 0.042, back - 0.02], [x - 0.035, y, back + tread], { bevel: 0.005, bake: false, occlude: false }); }
  b.occluder([-x, 0, 0], [x, rise * count * 0.5, run * 0.5]);
  const thick = steel ? 0.014 : 0.045, deep = steel ? 0.22 : 0.27;
  for (const s of [-1, 1]) {
    const x0 = s * (x - 0.035) - (s < 0 ? thick : 0), top: Vec2 = [-0.02, rise * (count + 1) - 0.02], foot: Vec2 = [run + 0.02, rise - 0.02], drop = deep * Math.hypot(1, rise / tread) * 0.75, line: Vec2[] = [top, foot, [run + 0.02, 0], [run - Math.max(0, drop - rise) * tread / rise, 0], [-0.02, rise * (count + 1) - drop - 0.02]];
    const ring = line.map(([z, y]): Vec3 => [x0 + thick, y, z]), other = line.map(([z, y]): Vec3 => [x0, y, z]);
    b.polygon(frame, ring, { bake: false }); b.polygon(frame, [...other].reverse(), { bake: false });
    line.forEach((_, k) => { const j = (k + 1) % line.length; b.polygon(frame, [other[k]!, ring[k]!, ring[j]!, other[j]!].reverse(), { bake: false }); });
  }
}

/** A driven steel tube at the middle of its place, galvanized above and dark where the lake keeps it wet; `base` is the height that `foot` and `top` are measured from. */
function driven({ b, house }: Garden, zone: Zone, r: number, foot: number, top: number, base: number): void {
  const water = house.spec.lot.water, level = typeof water === 'object' && 'y' in water && water.y !== undefined ? water.y + 0.14 - base : null, line = level !== null && level > foot + 0.4 ? Math.min(top - 0.04, level) : foot, segments = b.segments(16, 8);
  b.cylinder(b.batch(zone, { finish: 'brushedSteel', color: '#8c9294' }), [0, line, 0], [0, top, 0], r, { segments, bevel: 0 });
  if (line > foot) {
    b.cylinder(b.batch(zone, { finish: 'blackMetal', color: '#5a3b2a' }, 'surface', false), [0, line - 0.05, 0], [0, line + 0.03, 0], r + 0.002, { segments, bevel: 0, caps: false });
    b.cylinder(b.batch(zone, { finish: 'blackMetal', color: '#2b322c' }), [0, foot, 0], [0, line - 0.04, 0], r + 0.003, { segments, bevel: 0 });
  }
  b.collider([-r, foot, -r], [r, top, r]);
}

/** Two or three rows of driven steel tubes with girders on them: what stands in a lake. Zinc above, dark where the water keeps them wet. */
function buildPiles(g: Garden, under: number, r: Rect): void {
  const { b, house } = g, zone = house.yardAt(r.x + r.w / 2, r.z + r.d + 1), zinc = b.batch(zone, { finish: 'brushedSteel', color: '#8c9294' });
  const even = (from: number, to: number, apart: number): number[] => { const n = Math.max(1, Math.round((to - from) / apart)); return Array.from({ length: n + 1 }, (_, k) => from + (to - from) * k / n); };
  const xs = even(r.x + 0.55, r.x + r.w - 0.55, 3.4), zs = even(r.z + 0.5, r.z + r.d - 0.5, 3.2), H = 0.26, R = 0.11;
  // Girders lie along the house, with flanges; lighter ones cross them over every row of piles.
  for (const x of xs) {
    b.box(zinc, [x - 0.018, under - H, r.z + 0.06], [x + 0.018, under, r.z + r.d - 0.06], { bake: false, occlude: false });
    for (const y of [under - H, under - 0.02]) b.box(zinc, [x - 0.075, y, r.z + 0.06], [x + 0.075, y + 0.02, r.z + r.d - 0.06], { bake: false, occlude: false });
  }
  for (const z of zs) {
    b.box(zinc, [r.x + 0.1, under - H - 0.12, z - 0.06], [r.x + r.w - 0.1, under - H, z + 0.06], { bevel: 0.006, bake: false, occlude: false });
    for (const x of xs) {
      const top = under - H - 0.12, foot = house.landAt(x, z) - 0.5;
      if (top - foot < 0.55) continue;
      b.place([x, 0, z], 0, () => driven(g, zone, R, foot, top, 0));
      b.box(zinc, [x - 0.15, top - 0.02, z - 0.15], [x + 0.15, top, z + 0.15], { bevel: 0.003, bake: false, occlude: false });
    }
  }
}

/** Parts that carry the house themselves. */
const HOLDS: ReadonlySet<string> = new Set(['gallery-block', 'stilts']);
/** Posts, beams and braces under every storey that stands clear of the ground, or that is said to stand on posts. */
export function buildStilts(g: Garden): void {
  if (g.entries.some(({ item }) => HOLDS.has(item.type))) return;
  const { b, house } = g, color = '#4a382a', wood: Surface = { finish: woodFinish(color), color }, even = (from: number, to: number): number[] => { const n = Math.max(1, Math.ceil((to - from) / 3.6)); return Array.from({ length: n + 1 }, (_, k) => from + (to - from) * k / n); };
  for (const low of house.levels) {
    if (low.spec.stands === 'piles') { for (const r of low.spec.footprint) buildPiles(g, low.floor - SLAB - 0.02, r); continue; }
    const asked = low.spec.stands === 'posts', under = low.floor - SLAB - 0.1;
    if (low !== house.levels[0] && !asked) continue;
    for (const r of low.spec.footprint) {
      if (low.spec.stands === 'walls' || (!asked && (low.spec.plinth || under - house.landAround(r, WALL_OUT + 0.1).high < 1.4)) || r.w * r.d < 8) continue;
      const xs = even(r.x + 0.4, r.x + r.w - 0.4), zs = even(r.z + 0.4, r.z + r.d - 0.4), zone = house.yardAt(r.x + r.w / 2, r.z + r.d + 1), timber = b.batch(zone, wood), pier = b.batch(zone, { finish: 'concrete', color: '#a09c94' }), iron = b.batch(zone, { finish: 'blackMetal', color: '#2c2a28' }, 'surface', false);
      const below = (x: number, z: number): boolean => house.levels.some((l) => l.floor < low.floor - 1 && l.spec.footprint.some((q) => x > q.x - 0.3 && x < q.x + q.w + 0.3 && z > q.z - 0.3 && z < q.z + q.d + 0.3));
      for (const z of zs) {
        b.box(timber, [r.x + 0.02, under - 0.3, z - 0.11], [r.x + r.w - 0.02, under, z + 0.11], { bevel: 0.008, occlude: false, skip: ['T'] });
        const feet = xs.map((x) => ({ x, ground: house.landAt(x, z), high: under - house.landAt(x, z) })).filter(({ x, high }) => high > 0.5 && !(house.land && below(x, z)));
        feet.forEach(({ x, ground, high }, k) => {
          b.place([x, ground, z], 0, () => {
            // On a slope the footing reaches down to where the ground lies lowest around it.
            b.box(pier, [-0.21, -0.3, -0.21], [0.21, 0.16, 0.21], { bevel: 0.014, skip: ['B'], bake: false });
            b.box(iron, [-0.135, 0.16, -0.135], [0.135, 0.19, 0.135], { bevel: 0.003, skip: ['B'], bake: false, occlude: false });
            b.box(timber, [-0.12, 0.19, -0.12], [0.12, high - 0.3, 0.12], { bevel: 0.01, upright: true, skip: ['T', 'B'], collide: true });
            // Knee braces to the beam, and across under the floor.
            for (const [dx, dz] of [[1, 0], [-1, 0]] as const) if (high > 1.4 && (dx < 0 ? x - r.x : r.x + r.w - x) > 0.9) b.along([dx * 0.1, high - 1.12, dz], [dx * 0.86, high - 0.28, dz], (l) => b.box(timber, [-0.06, 0, -0.06], [0.06, l, 0.06], { bevel: 0.006, upright: true, bake: false, occlude: false, skip: ['T', 'B'] }));
          });
          // Long posts are tied to their neighbours by crossed rods.
          const next = feet[k + 1];
          if (house.land && next && Math.min(high, next.high) > 2.4 && (z === zs[0] || z === zs.at(-1))) for (const [p, q] of [[feet[k]!, next], [next, feet[k]!]] as const) b.cylinder(iron, [p.x, p.ground + 0.35, z], [q.x, under - 0.45, z], 0.012, { segments: 6, caps: false });
          g.take('object', slab([x, z], 0.44, 0.44), -1);
        });
      }
      for (const x of xs) b.box(timber, [x - 0.08, under - 0.2, r.z + 0.02], [x + 0.08, under, r.z + r.d - 0.02], { bevel: 0.006, occlude: false, bake: false, skip: ['T'] });
    }
  }
}
