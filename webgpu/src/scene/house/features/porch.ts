import { PART, type Surface, type Vec2, type Vec3 } from '../../geometry/MeshBuilder';
import type { Rect, Side } from '../../schema/HomeSpec';
import type { House, HouseLevel } from '../context';
import { WALL_OUT } from '../metric';
import { buildEnds } from '../roofs/ends';
import { buildFlat } from '../roofs/flat';
import { boundsOf, OPPOSITE, planRoofs, roofsOf, SLAB_ROOF, within } from '../roofs/model';
import { freeEdges, type Kit } from '../roofs/parts';
import { buildSlopes } from '../roofs/slopes';
import { Outside } from '../shell/outside';
import { acrossOf, less, railEdges, type RailEdge, type Span } from '../stairs/edges';
import { framing, railLook } from '../stairs/looks';
import type { RailLook } from '../stairs/rails';
import { blend } from '../surfaces';
import type { PorchFeature, Roof } from '../types';
import { FACING, OUTWARD, volumeAt, wallTop } from '../walls';
import { buildPlatform, buildSteps, clearOf, deckOf, wallsAt, footOf, under, type Deck } from './platform';
import { bracket, buildPost, type PostStyle } from './posts';

export interface Porch {
  spec: PorchFeature; level: HouseLevel; side: Side; /** The wall's line. */ line: number; from: number; to: number; /** From the line to the front edge. */ depth: number;
  /** Top of its floor. */ y: number; deck: Deck; /** Where one steps off it. */ way: { at: number; w: number } | null;
  posts: { x: number; z: number; /** Along the front. */ at: number }[]; size: number; style: PostStyle; surface: Surface; rail: RailLook | null;
  /** Heads of the openings behind it. */ heads: number[]; /** Underside and top of the beam on the posts. */ under: number; plate: number; roof: Roof | null; /** Whether the beam goes on into a neighbor's. */ runsOn: { from: boolean; to: boolean };
  /** Where it meets another at a corner of the house: how far back its end beam goes, past the wall, or how far on its ceiling. */ back: Partial<Record<'from' | 'to', number>>; on: Partial<Record<'from' | 'to', number>>;
}
const RISE = 0.2, BEAM = 0.2, PITCH = { shed: 12, hip: 22, gable: 32, flat: 0, none: 0 } as const, LEAST = { shed: 5, hip: 12, gable: 16, flat: 0, none: 0 } as const;
const tan = (degrees: number): number => Math.tan(degrees * Math.PI / 180), kindOf = (p: Porch): NonNullable<PorchFeature['roof']> => p.spec.roof ?? 'shed', outward = (side: Side): number => (acrossOf(side) ? OUTWARD[side][2] : OUTWARD[side][0]);

/** Half the width of the beam on the posts, and how far its middle lies from the edges of the porch. */
const halfOf = ({ size }: Porch): number => Math.min(0.09, size / 2 - 0.005), insetOf = ({ size }: Porch): number => size / 2 + 0.05;

const known = new WeakMap<House, Porch[]>();
export function porchesOf(house: House): Porch[] {
  let list = known.get(house);
  if (list) return list;
  list = (house.spec.features ?? []).filter((f) => f.type === 'porch').flatMap((f) => { const p = planPorch(house, f); if (!p) house.problem(`porch: no ${f.side} wall between ${f.from} and ${f.to}`); return p ? [p] : []; });
  for (const group of groupsOf(list)) settle(house, group);
  turnCorners(list);
  known.set(house, list);
  return list;
}
/** Porches side by side at one height, which share a floor. */
function groupsOf(porches: readonly Porch[]): Porch[][] {
  const groups: Porch[][] = [];
  for (const p of [...porches].sort((q, r) => q.from - r.from)) { const g = groups.find((o) => o[0]!.side === p.side && o[0]!.level === p.level && Math.abs(o[0]!.y - p.y) < 0.02 && o.some((q) => p.from < q.to + 0.05 && p.to > q.from - 0.05)); if (g) g.push(p); else groups.push([p]); }
  return groups;
}
/** The roofing the house wears, for a roof whose spec names none. */
export const usualFinish = (house: House): NonNullable<Roof['finish']> => (house.spec.roofs ?? []).find((r) => r.type !== 'flat')?.finish ?? ({ mediterranean: 'tile', modern: 'seam', industrial: 'seam', tropical: 'shake' } as Partial<Record<string, NonNullable<Roof['finish']>>>)[house.palette.style.key] ?? 'shingle';

function planPorch(house: House, spec: PorchFeature): Porch | null {
  const { side, depth } = spec, level = house.level(spec.level ?? house.spec.entry.level), across = acrossOf(side), out = outward(side), { entry } = house.spec;
  let from = Math.min(spec.from, spec.to), to = Math.max(spec.from, spec.to);
  const runs = house.runs.filter((r) => r.level === level && r.side === side && r.to > from + 0.05 && r.from < to - 0.05);
  if (runs.length === 0) return null;
  const line = out > 0 ? Math.max(...runs.map((r) => r.line)) : Math.min(...runs.map((r) => r.line));
  const behind = house.holes.filter((h) => h.run.level === level && h.run.side === side && Math.abs(h.run.line - line) < 0.4 && h.at + h.w / 2 > from && h.at - h.w / 2 < to), doors = behind.filter((h) => h.kind !== 'window' && h.kind !== 'glass' && h.kind !== 'bay');
  // Nobody steps up out of a door.
  const y = Math.min(spec.floorY ?? (level.floor < 0.1 ? 0.12 : level.floor), ...doors.map((h) => h.sill));
  // Walls that stand out beside it take the place of its ends.
  for (const w of wallsAt(house, y)) {
    const [w0, w1, d0, d1] = across ? [w.x, w.x + w.w, w.z, w.z + w.d] : [w.z, w.z + w.d, w.x, w.x + w.w], front = line + out * (depth - 0.1);
    if (front < d0 || front > d1) continue;
    if (w0 < from + 0.02 && w1 > from && w1 < to - 0.6) from = w1; else if (w1 > to - 0.02 && w0 < to && w0 > from + 0.6) to = w0;
  }
  const own = typeof spec.steps === 'object' ? spec.steps : {}, here = entry.level === level.id && entry.side === side && entry.at > from && entry.at < to, w = Math.min(own.w ?? 1.5, to - from - 0.1);
  const way = spec.steps === false ? null : { at: Math.min(to - w / 2, Math.max(from + w / 2, own.at ?? (here ? entry.at : doors[0]?.at ?? (from + to) / 2))), w };
  const style: PostStyle = spec.posts?.style ?? 'square', size = spec.posts?.size ?? (style === 'steel' ? 0.09 : 0.16), color = spec.posts?.color ?? (style === 'steel' ? '#1f2226' : '#f2efe9');
  // Posts stand evenly along the front, clear of the doors and the steps.
  const n = spec.posts?.n ? Math.max(2, spec.posts.n) : Math.max(2, Math.round((to - from) / (spec.posts?.spacing ?? 2.4)) + 1), inset = size / 2 + 0.05, first = from + inset, last = to - inset;
  const busy = [...doors.map((h): Span => [h.at - h.w / 2 - 0.12 - size / 2, h.at + h.w / 2 + 0.12 + size / 2]), ...(way ? [[way.at - way.w / 2 - size / 2 - 0.02, way.at + way.w / 2 + size / 2 + 0.02] as Span] : [])];
  const evenly = Array.from({ length: n }, (_, i) => first + (last - first) * i / (n - 1)).map((t, i) => { const k = busy.find(([p, q]) => t > p && t < q); return !k || i === 0 || i === n - 1 ? t : Math.min(last, Math.max(first, t - k[0] < k[1] - t ? k[0] : k[1])); });
  const placed = evenly.filter((t, i) => evenly.findIndex((o) => Math.abs(o - t) < size + 0.15) === i && (t === first || t === last || !busy.some(([p, q]) => t > p + 0.02 && t < q - 0.02)));
  const wanted = spec.rail === false || (spec.rail === undefined && y - house.landAround(across ? { x: from, z: Math.min(line, line + out * depth), w: to - from, d: depth } : { x: Math.min(line, line + out * depth), z: from, w: depth, d: to - from }, 0.3).low <= 0.6) ? null : typeof spec.rail === 'object' ? spec.rail : {};
  const rail = wanted ? railLook(house, wanted.style === 'glass' ? 'glass' : wanted.style === 'metal' ? 'metal' : wanted.style === 'spindle' && (style === 'turned' || house.palette.style.key === 'cottage') ? 'colonial' : 'timber', wanted.color ?? (style === 'steel' ? undefined : color), wanted.h ?? 0.92) : null;
  const row = line + out * (depth - inset), posts = (spec.roof ?? 'shed') !== 'none' || spec.posts ? placed.map((at) => (across ? { x: at, z: row, at } : { x: row, z: at, at })) : [];
  return { spec, level, side, line, from, to, depth, y, deck: deckOf(house, spec.floorColor, true), way, posts, size, style, surface: framing(color, style === 'steel'), rail, heads: behind.map((h) => h.head), under: y + 2.5, plate: y + 2.7, roof: null, runsOn: { from: false, to: false }, back: {}, on: {} };
}

/** Fits the roofs of neighbors together: one plate, so that beams run on from one to the next, and one post where they meet. */
function settle(house: House, group: readonly Porch[]): void {
  const fits = new Map(group.filter((p) => kindOf(p) !== 'none').map((p) => [p, fitRoof(house, p)])), pairs = group.flatMap((p) => group.filter((q) => Math.abs(p.to - q.from) < 0.05 && Math.abs(p.depth - q.depth) < 0.02).map((q) => [p, q] as const));
  for (const [p, q] of pairs) {
    const one = fits.get(p), two = fits.get(q);
    if (one && two) {
      const plate = Math.max(Math.min(one.plate, two.plate), one.least, two.least), a = fitRoof(house, p, plate), c = fitRoof(house, q, plate);
      if (a.pitch > 1.9 && c.pitch > 1.9) { fits.set(p, a); fits.set(q, c); p.runsOn.to = q.runsOn.from = true; } else continue;
    }
    if (p.posts.length === 0 || q.posts.length === 0) continue;
    // The one with a roof to carry keeps the post, or the one with the stouter posts.
    const keeps = one && !two ? p : two && !one ? q : p.size >= q.size ? p : q, end = p.posts.at(-1)!, start = q.posts[0]!, post = keeps === p ? end : start;
    if (Boolean(one) === Boolean(two)) { post.at = p.to; if (acrossOf(p.side)) post.x = p.to; else post.z = p.to; }
    if (keeps === p) q.posts.shift(); else p.posts.pop();
  }
  for (const [p, { plate, pitch }] of fits) {
    const { spec, side, line, from, to, runsOn } = p, kind = kindOf(p), across = acrossOf(side), half = halfOf(p), edge = insetOf(p) - half, front = line + outward(side) * (p.depth - edge), a = runsOn.from ? from : from + edge, e = runsOn.to ? to : to - edge, near = Math.min(line, front), deep = Math.abs(front - line), color = p.surface.color ?? '#f2efe9';
    p.plate = plate; p.under = plate - BEAM;
    p.roof = { type: kind as 'shed', over: across ? { x: a, z: near, w: e - a, d: deep } : { x: near, z: a, w: deep, d: e - a }, y: plate, pitch, overhang: 0.26, ridge: (kind === 'gable') === across ? 'z' : 'x', high: ({ N: 'S', S: 'N', E: 'W', W: 'E' } as const)[side], color: spec.roofColor ?? house.palette.roof, trim: color, parapet: 0, ...(kind === 'flat' ? {} : { finish: spec.finish ?? usualFinish(house) }), ...(kind === 'gable' ? { gableCladding: { material: 'siding' as const, color } } : {}) };
  }
}

/** Where two porches meet at a corner of the house, their roofs get one pitch and one line of posts, and the hipped one runs on into the other. */
function turnCorners(porches: readonly Porch[]): void {
  for (const p of porches) for (const q of porches) {
    const one = p.roof, two = q.roof, far = outward(q.side) > 0, on = outward(p.side) > 0, across = acrossOf(p.side);
    if (!one || !two || kindOf(p) !== 'hip' || across === acrossOf(q.side) || Math.abs(one.y - two.y) > 0.02 || Math.abs(q.line + outward(q.side) * q.depth - (far ? p.to : p.from)) > 0.1 || Math.abs((on ? q.to : q.from) - p.line) > 0.1) continue;
    const [r, t] = [boundsOf(one.over), boundsOf(two.over)], ends = across ? { r: far ? 'x1' : 'x0', t: on ? 'z1' : 'z0' } as const : { r: far ? 'z1' : 'z0', t: on ? 'x1' : 'x0' } as const;
    r[ends.r] = t[ends.r]; t[ends.t] = p.line;
    one.over = { x: r.x0, z: r.z0, w: r.x1 - r.x0, d: r.z1 - r.z0 }; two.over = { x: t.x0, z: t.z0, w: t.x1 - t.x0, d: t.z1 - t.z0 };
    one.pitch = two.pitch = Math.min(one.pitch ?? 0, two.pitch ?? 0);
    one.ends = { ...one.ends, [OPPOSITE[p.side]]: 'abut' }; two.ends = { ...two.ends, [p.side]: 'abut' };
    const end = on ? 'to' : 'from', sign = outward(p.side);
    p.back[far ? 'to' : 'from'] = q[end] - sign * (insetOf(q) - halfOf(q)); q.on[end] = p.line + sign * (WALL_OUT - 0.01);
  }
}

/** Finds a roof between the heads of the doors under it and the sills and eaves above it, with its plate at `set` if that is given. */
function fitRoof(house: House, p: Porch, set?: number): { plate: number; pitch: number; /** The lowest its plate may lie. */ least: number } {
  const { level, side, line, from, to, y, heads, depth, spec: { pitch } } = p, kind = kindOf(p), across = acrossOf(side), out = outward(side), spot = (t: number, d: number): Vec2 => (across ? [t, line + out * d] : [line + out * d, t]), span = depth - WALL_OUT, mid = (from + to) / 2, thick = kind === 'flat' ? SLAB_ROOF + 0.03 : RISE;
  /** How far the slopes rise at a point for each metre of run. */
  const rise = (u: number, d: number): number => { const beside = Math.max(0, Math.min(u - from, to - u)), front = Math.max(0, span - d); return kind === 'flat' ? 0 : kind === 'shed' ? front : kind === 'gable' ? beside : Math.min(front, beside); };
  const taller = house.levels.some((l) => l !== level && l.floor > level.floor + 1 && l.spec.footprint.some((r) => { const [x, z] = spot(mid, -0.3); return within({ x0: r.x, z0: r.z, x1: r.x + r.w, z1: r.z + r.d }, x, z); }));
  const limits: { u: number; d: number; y: number }[] = [{ u: mid, d: 0, y: taller ? level.top + 1.1 : Math.min(level.top, wallTop(level, volumeAt(level, ...spot(mid, -0.3)))) - 0.04 }];
  for (const h of house.holes) if (h.run.level !== level && h.run.side === side && Math.abs(h.run.line - line) < 1 && h.sill > level.ceiling - 0.4) for (const u of [h.at - h.w / 2, h.at, h.at + h.w / 2]) if (u > from - 0.2 && u < to + 0.2) limits.push({ u, d: 0, y: h.sill - 0.08 });
  for (const m of roofsOf(house)) if (m.plate > y + 2.2) for (const u of [from + 0.3, mid, to - 0.3]) for (const d of [0.06, 0.3, 0.6]) { const [x, z] = spot(u, WALL_OUT + d); if (within(m.over, x, z)) limits.push({ u, d, y: m.under(x, z) - 0.02 }); }
  const least = Math.max(y + 2.45, ...heads.map((h) => h + 0.08)), room = (plate: number): number => Math.min(...limits.map((l) => { const r = rise(l.u, l.d); return l.y < y + 2.4 ? Infinity : r < 0.02 ? (l.y >= plate + thick ? Infinity : 0) : (l.y - thick - plate) / r; }));
  const want = tan(pitch ?? PITCH[kind]), low = tan(LEAST[kind]), degrees = (t: number): number => (kind === 'flat' ? 0 : Math.atan(t) * 180 / Math.PI);
  if (set !== undefined) return { plate: set, pitch: kind === 'flat' ? (room(set) > 0 ? 2 : 0) : degrees(Math.min(want, room(set))), least };
  let plate = Math.max(least, y + 2.85), t = Math.min(want, room(plate));
  while (t < (kind === 'flat' ? 0 : Math.min(want, low)) - 1e-6 && plate > least + 1e-6) { plate = Math.max(least, plate - 0.05); t = Math.min(want, room(plate)); }
  while (kind === 'flat' && room(plate) <= 0 && plate > y + 2.3) plate -= 0.02;
  if (kind !== 'flat') while (t < 0.035 && plate > y + 2.3) { plate -= 0.03; t = Math.min(want, room(plate)); }
  return { plate, pitch: degrees(Math.max(0.035, t)), least };
}

export function buildPorches(house: House): void {
  const { b } = house, porches = porchesOf(house);
  for (const group of groupsOf(porches)) {
    const { side, y, deck } = group[0]!, across = acrossOf(side), out = outward(side), rectOf = (p: Porch): Rect => (across ? { x: p.from, z: Math.min(p.line, p.line + out * p.depth), w: p.to - p.from, d: p.depth } : { x: Math.min(p.line, p.line + out * p.depth), z: p.from, w: p.depth, d: p.to - p.from });
    const { rects, edges } = clearOf(house, group.map(rectOf), y), posts = group.flatMap((q) => q.posts.map((o) => ({ x: o.x, z: o.z, size: q.size })));
    buildPlatform(house, rects, edges, y, deck, { base: under(house, rects), upright: across });
    for (const p of group) {
      const front = p.line + out * p.depth, mine = rectOf(p);
      const at: Vec3 | null = p.way && (across ? [p.way.at, y, front] : [front, y, p.way.at]), base = at ? footOf(house, side, at) : y;
      if (p.way && at && y - base > 0.2) buildSteps(house, { side, at, w: p.way.w, base, deck });
      if (p.rail) railEdges(b, edges.flatMap((e): RailEdge[] => {
        // The stretch of the shared edge that belongs to this porch.
        const along = acrossOf(e.side), [lo, hi, near] = along ? [mine.x, mine.x + mine.w, Math.min(Math.abs(e.line - mine.z), Math.abs(e.line - mine.z - mine.d))] : [mine.z, mine.z + mine.d, Math.min(Math.abs(e.line - mine.x), Math.abs(e.line - mine.x - mine.w))], from = Math.max(e.from, lo), to = Math.min(e.to, hi);
        if (to - from < 0.1 || near > 0.02) return [];
        const ways = e.side === side ? group.flatMap(({ way }): Span[] => (way ? [[way.at - way.w / 2 - 0.02, way.at + way.w / 2 + 0.02]] : [])) : [];
        let rails: Span[] = [[from, to]];
        for (const [s, t] of ways) rails = less(rails, s, t);
        for (const o of posts) if (Math.abs((along ? o.z : o.x) - e.line) < o.size + 0.12) rails = less(rails, (along ? o.x : o.z) - o.size / 2, (along ? o.x : o.z) + o.size / 2);
        // A short piece between a post and the steps only narrows the way down.
        return [{ ...e, from, to, rails: rails.filter(([s, t]) => t - s > (ways.some(([p, q]) => Math.abs(t - p) < 0.03 || Math.abs(s - q) < 0.03) ? 0.7 : 0.14)) }];
      }), p.rail, y, (x, z) => house.yardAt(x, z), { out: -(p.size / 2 + 0.05), posts: posts.map((o) => ({ x: o.x, z: o.z, r: o.size / 2 + 0.04 })), outdoors: true });
      holdUp(house, p);
    }
  }
  buildCanopies(house, porches.flatMap((p) => (p.roof ? [p.roof] : [])), true);
}
/** Roofs that no storey carries. They cut into each other where they meet, but not into the main roofs. */
export function buildCanopies(house: House, roofs: readonly Roof[], ceiled = false): void {
  const models = planRoofs(house, roofs), { b } = house, { part } = b, kit: Kit = { house, b, models, outside: new Outside(house), free: freeEdges(models), ceiled };
  b.part = PART.lid;
  for (const m of models) { if (m.type === 'flat') buildFlat(kit, m); else buildSlopes(kit, m); buildEnds(kit, m); }
  b.part = part;
}

/** Posts, the beam on them and the ceiling. */
function holdUp(house: House, p: Porch): void {
  const { b } = house, { side, line, depth, y, under, plate, size, surface, posts, from, to, runsOn } = p, across = acrossOf(side), out = outward(side), middle: Vec2 = across ? [(from + to) / 2, line + out * depth] : [line + out * depth, (from + to) / 2], zone = house.yardAt(...middle);
  if (!p.roof) {
    for (const o of posts) b.place([o.x, y, o.z], FACING[side], () => { buildPost(b, zone, 1.12, { style: p.style === 'turned' ? 'square' : p.style, size, surface, plain: true }); b.box(b.batch(zone, surface), [-size / 2 - 0.03, 1.12, -size / 2 - 0.03], [size / 2 + 0.03, 1.15, size / 2 + 0.03], { bevel: 0.009, bake: false, occlude: false }); });
    return;
  }
  const { key } = house.palette.style, plain = key === 'modern' || key === 'scandi' || key === 'mid-century' || p.style === 'steel', sign = side === 'S' || side === 'W' ? 1 : -1;
  for (const o of posts) b.place([o.x, y, o.z], FACING[side], () => {
    buildPost(b, zone, under - y, { style: p.style, size, surface, plain, pier: { finish: 'stoneWall' } });
    if (p.style === 'turned') for (const way of [1, -1] as const) if (way * sign > 0 ? runsOn.to || to - o.at > 0.4 : runsOn.from || o.at - from > 0.4) b.place([way * size * 0.46, under - y, 0], 0, () => bracket(b, zone, surface, way));
  });
  // The beam and what lies on it come off with the roof.
  const { part } = b;
  b.part = PART.lid;
  const half = halfOf(p), inset = insetOf(p), wide = plate - under, front = line + out * (depth - inset), wall = line + out * (WALL_OUT - 0.01), point = (t: number, d: number): Vec3 => (across ? [t, under, d] : [d, under, t]);
  const a = runsOn.from ? from : from + inset, c = runsOn.to ? to : to - inset, path: Vec3[] = [...(runsOn.from ? [] : [point(a, p.back.from ?? wall)]), point(a, front), point(c, front), ...(runsOn.to ? [] : [point(c, p.back.to ?? wall)])];
  b.sweep(b.batch(zone, surface), [[-half, 0], [-half, wide], [half, wide], [half, 0]], side === 'S' || side === 'W' ? path : path.reverse(), { occlude: false });
  const l0 = p.on.from ?? a, l1 = p.on.to ?? c, lid: Rect = across ? { x: l0, z: Math.min(wall, front), w: l1 - l0, d: Math.abs(front - wall) } : { x: Math.min(wall, front), z: l0, w: Math.abs(front - wall), d: l1 - l0 }, up = plate - 0.03;
  b.quad(b.batch(zone, { finish: 'shiplap', color: p.spec.ceiling ?? blend(surface.color ?? '#f2efe9', '#ffffff', 0.3) }), [lid.x, up, lid.z], [lid.w, 0, 0], [0, 0, lid.d], { upright: across });
  b.part = part;
  b.occluder([lid.x - 0.1, plate, lid.z], [lid.x + lid.w + 0.1, plate + 0.08, lid.z + lid.d]);
}
