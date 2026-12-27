import type { Vec2, Vec3 } from '../../geometry/MeshBuilder';
import { contains, type House, type HouseLevel, type HouseRoom } from '../context';
import { WALL_IN, WALL_OUT } from '../metric';
import type { Lantern } from '../parts';
import type { Chimney, Dormer as DormerSpec, Rect, Side } from '../types';
import { SIDES, boundsOf, edgeOf, grown, planOf, roofsOf, standsIn, top, volumesOf, within, type Bounds, type EdgeKind, type RoofFace, type RoofModel } from './model';
import { at, inside, rectangle, type Convex } from './polygon';
import { goesOn, type WallHole } from '../walls';

const acrossX = (s: Side): boolean => s === 'N' || s === 'S';

/** A dormer. Distances run inward from the line where its slope starts; heights are world heights. */
export interface Dormer {
  face: RoofFace; side: Side; style: NonNullable<DormerSpec['style']>; /** Middle along the wall. */ u: number; w: number;
  /** Where the slope starts, and how far in the front stands. */ line: number; front: number;
  /** The roof at its front, and the tops of its cheeks there. */ base: number; eave: number;
  /** How steeply its own roof falls: to the sides, or for sheds and flats to the front. */ tan: number;
  /** The room it opens into, under a sloping ceiling. */ room: HouseRoom | null;
  /** A room nobody enters lies behind it, of which only its window tells. */ lived?: true;
  /** Of one with a height of its own: its window's height. */ glass?: number; color?: string;
}
/** A roof window: its middle, its width along the eave and its length up the slope. */
export interface Skylight { face: RoofFace; x: number; z: number; w: number; d: number; /** The room it lights, and the storey whose flat ceiling its light well goes through. */ room: HouseRoom | null; through: HouseLevel | null; lantern?: Lantern; /** A light pipe. */ pipe?: true }
export interface Stack { x: number; z: number; w: number; d: number; base: number; top: number; spec: Chimney; /** Up to here it is part of the outside wall behind it. */ eaves?: number }
export interface Placed { dormers: Dormer[]; skylights: Skylight[]; stack: Stack | null; /** Where solar panels lie, seen from above. */ panels?: Bounds[] }

/** Rooms whose ceiling is the roof itself. */
export const underRoof = (r: HouseRoom): boolean => r.level.spec.knee !== undefined || r.spec.ceiling?.kind === 'vault' || r.spec.ceiling?.kind === 'glass';
/** The height such a ceiling stops at: flat across the top of a tall roof. */
export const capOf = (r: HouseRoom): number => (r.spec.ceiling?.kind === 'glass' ? Infinity : r.level.spec.knee !== undefined ? r.ceiling + (r.spec.ceiling?.kind === 'vault' ? r.spec.ceiling.rise ?? 0 : 0) : r.ceiling + (r.spec.ceiling?.rise ?? 1.1));
/** The room whose air fills a point, up to its ceiling or the roof in its place. */
export const roomIn = (house: House, [x, y, z]: Vec3): HouseRoom | null => house.rooms.find((r) => r.indoor && y > r.floor && contains(r.bounds, x, z) && y < (underRoof(r) ? Math.min(capOf(r), Math.max(r.ceiling, ...roofsOf(house).filter((m) => m.plate > r.floor + 0.3 && within(m.over, x, z)).map((m) => m.under(x, z)))) : r.ceiling)) ?? null;
/** Whether a point lies in the thickness of a roof or in the loft under it. */
export const inLoft = (house: House, [x, y, z]: Vec3): boolean => roofsOf(house).some((m) => !m.beam && m.type !== 'glass' && y < m.top(x, z) && y > (m.carriers.length > 0 ? m.plate - 0.05 : m.under(x, z)) && within(planOf(m), x, z));
const storeyUnder = (house: House, m: RoofModel, x: number, z: number): HouseLevel | null => house.levels.filter((l) => l.top > m.plate - 3.2 && l.floor < m.under(x, z) - 1 && l.spec.footprint.some((r) => contains(r, x, z))).sort((p, q) => q.floor - p.floor)[0] ?? null;
/** The room under a point of a roof: of the storey below its own, one of double height. */
const roomUnder = (house: House, m: RoofModel, x: number, z: number): HouseRoom | null => {
  const over = storeyUnder(house, m, x, z), least = (rooms: readonly HouseRoom[]): HouseRoom | null => rooms.filter((r) => r.indoor && contains(r.bounds, x, z)).sort((p, q) => p.bounds.w * p.bounds.d - q.bounds.w * q.bounds.d)[0] ?? null;
  return over && (least(over.rooms) ?? least(house.rooms.filter((r) => r.level.index === over.index - 1 && r.spec.ceiling?.kind === 'double')));
};

/** The room just inside one end of a roof, `k` of the way along it. */
const roomBehind = (house: House, m: RoofModel, s: Side, k = 0.5): HouseRoom | null => { const line = edgeOf(m.walls, s) + (s === 'S' || s === 'E' ? -0.6 : 0.6), { x0, x1, z0, z1 } = m.walls; return acrossX(s) ? roomUnder(house, m, x0 + (x1 - x0) * k, line) : roomUnder(house, m, line, z0 + (z1 - z0) * k); };
/** The end of glass that shows the loft of a roof, where the rooms under it have ceilings of their own. */
export const loftOf = (house: House, m: RoofModel): Side | null => m.type === 'glass' ? null : m.roof.gableGlass?.find((s) => { const room = roomBehind(house, m, s); return (m.ends[s] === 'gable' || m.ends[s] === 'high') && !(room && underRoof(room)); }) ?? null;
/** Whether an end of a roof is a wall of the rooms under it: of those in an attic with knee walls. */
export const livedIn = (house: House, m: RoofModel, s: Side): boolean => [0.2, 0.5, 0.8].some((k) => roomBehind(house, m, s, k)?.level.spec.knee !== undefined);

export function placeOn(house: House, m: RoofModel, models: readonly RoofModel[]): Placed {
  const { roof } = m, out: Placed = { dormers: [], skylights: [], stack: null };
  if (m.beam || m.lidded) return out;
  check(house, m);
  for (const d of roof.dormers ?? []) { const placed = dormer(house, m, d); if (placed) out.dormers.push(placed); else house.problem(`roof ${m.index} has no room for its dormer at ${d.at}`); }
  piercing(house, m, out.dormers);
  for (const { at, pipe, w = pipe ? 0.55 : 0.8, d = pipe ? w : 1.1, lantern } of roof.skylights ?? []) {
    if (pipe) { out.skylights.push({ ...skylight(house, m, at, w + 0.14, w + 0.14, models), pipe }); if (w < 0.25 || w > 0.9 || lantern || m.type === 'flat') house.problem(`roof ${m.index}: the light pipe at ${at} is a tube 0.25 to 0.9 across on a slope; a flat roof takes a skylight or a lantern`); continue; }
    // One longer than its slope is laid along the eave.
    const [spot, turned] = [skylight(house, m, at, w, d, models), skylight(house, m, at, d, w, models)];
    const best = turned.w * turned.d > spot.w * spot.d * 1.2 ? turned : spot;
    if (lantern && best.face.side !== null) house.problem(`roof ${m.index}: a lantern stands on a flat roof`);
    out.skylights.push(lantern && best.face.side === null ? { ...best, lantern } : best);
  }
  if (roof.chimney) out.stack = stack(m, roof.chimney);
  return out;
}
/** Says what no roofer would build. */
function check(house: House, m: RoofModel): void {
  const { roof } = m, half = SIDES.filter((s) => roof.ends?.[s] === 'half-hip');
  if (half.some((s) => m.type !== 'gable' || acrossX(s) === (m.ridge === 'x'))) house.problem(`roof ${m.index}: a half hip cuts off the top of a gable, at an end of the ridge of a gable roof`);
  if (m.finish === 'thatch' && m.faces.some((f) => f.tan < 0.83)) house.problem(`roof ${m.index}: thatch keeps the rain out from 40 degrees on, better 45 to 55`);
}
/** Height over the floor at which the front of a dormer with a height of its own stands on the roof: one sees out sitting down. */
const SKIRT = 0.45;
/** What stands higher right beside a point of a roof: walls that rise past it, an attic's too, and roofs that end over it. */
function beside(house: House, m: RoofModel, models: readonly RoofModel[], x: number, z: number, wide: number, long: number): Bounds[] {
  const volumes = volumesOf(house), h = m.top(x, z), here = volumes.filter((v) => within(v.bounds, x, z)), steps = [-0.5, -0.25, 0, 0.25, 0.5];
  const rising = volumes.filter((v) => !here.includes(v) && v.floor < h && (v.level.spec.knee !== undefined && v.rect.h === undefined ? !here.some((o) => o.level === v.level) : v.top > h)).map((v) => grown(v.bounds, WALL_OUT));
  const close = models.filter((o) => o !== m && !o.beam && o.type !== 'glass' && !within(o.over, x, z) && steps.some((i) => steps.some((k) => { const px = x + i * wide, pz = z + k * long; return within(o.over, px, pz) && o.top(px, pz) > m.top(px, pz) - 0.02 && o.under(px, pz) < m.top(px, pz) + 0.3; }))).map((o) => o.over);
  return [...rising, ...close].map((r) => grown(r, 0.06)).filter((r) => r.x0 < x + wide / 2 && r.x1 > x - wide / 2 && r.z0 < z + long / 2 && r.z1 > z - long / 2);
}
/** A roof window as near to what was asked for as its slope, the walls under and beside it and other roofs leave room. */
function skylight(house: House, m: RoofModel, asked: Vec2, w: number, d: number, models: readonly RoofModel[]): Skylight {
  const { x: x0, z: z0, k } = clearSpot(m, asked, w, d, models), face = m.faceAt(x0, z0), room = roomUnder(house, m, x0, z0), lean = Math.hypot(1, face.tan), alongX = acrossX(face.side ?? 'S');
  // Kept off the eave and the ridge.
  let long = d * k / lean;
  while (long > 0.5 && [-1, 1].some((s) => { const t = s * (long / 2 + 0.1); return !inside(face.whole, alongX ? x0 : x0 + t, alongX ? z0 + t : z0, 0); })) long -= 0.05;
  const plan = planOf(m), off = (s: Side): number => (m.outside[s] ? WALL_IN : WALL_OUT) + 0.06, fit = (p: number, size: number, lo: number, hi: number): [number, number] => { const s = Math.min(size, hi - lo); return [Math.min(hi - s / 2, Math.max(lo + s / 2, p)), s]; };
  // Its well through a flat ceiling stays between the walls of the room.
  const through = room && !underRoof(room) ? storeyUnder(house, m, x0, z0) : null, flat = through !== null, b = flat ? room!.bounds : { x: -Infinity, z: -Infinity, w: Infinity, d: Infinity }, wall = WALL_IN + 0.06, [bx, bz] = flat ? [b.x + b.w, b.z + b.d] : [Infinity, Infinity];
  const fitted = ([x, z]: Vec2, size: number): { x: number; z: number; sx: number; sz: number } => {
    const [wide, deep] = alongX ? [w * k * size, long * size] : [long * size, w * k * size], free: Bounds = { x0: Math.max(b.x + wall, plan.x0 + off('W')), z0: Math.max(b.z + wall, plan.z0 + off('N')), x1: Math.min(bx - wall, plan.x1 - off('E')), z1: Math.min(bz - wall, plan.z1 - off('S')) };
    for (const o of beside(house, m, models, x, z, wide, deep)) {
      if (o.x0 > x && o.x0 > free.x0 + 0.4) free.x1 = Math.min(free.x1, o.x0); else if (o.x1 < x && o.x1 < free.x1 - 0.4) free.x0 = Math.max(free.x0, o.x1); else if (o.z0 > z && o.z0 > free.z0 + 0.4) free.z1 = Math.min(free.z1, o.z0); else if (o.z1 < z && o.z1 < free.z1 - 0.4) free.z0 = Math.max(free.z0, o.z1);
    }
    const [fx, sx] = fit(x, wide, free.x0, free.x1), [fz, sz] = fit(z, deep, free.z0, free.z1);
    return { x: fx, z: fz, sx, sz };
  };
  // Beside a hip it moves along the slope, or gets smaller, until all of it lies on its own face.
  const lies = (p: { x: number; z: number; sx: number; sz: number }): boolean => [-1, 1].every((i) => [-1, 1].every((j) => inside(face.whole, p.x + i * (p.sx / 2 + 0.08), p.z + j * (p.sz / 2 + 0.08), 0)));
  let spot = fitted([x0, z0], 1);
  for (let size = 1; size > 0.45 && !lies(spot); size -= 0.1) spot = nearby([x0, z0], alongX, 10).filter((p) => roomUnder(house, m, ...p) === room).map((p) => fitted(p, size)).find(lies) ?? spot;
  return { face, x: spot.x, z: spot.z, w: alongX ? spot.sx : spot.sz, d: (alongX ? spot.sz : spot.sx) * lean, room, through };
}
/** Places around a point of a slope, the nearest first: up and down it, and a little to the sides. */
const nearby = ([x, z]: Vec2, alongX: boolean, wide = 3): Vec2[] => Array.from({ length: (wide * 2 + 1) * 61 }, (_, i): Vec2 => { const p = (i % (wide * 2 + 1) - wide) * 0.1, q = (Math.floor(i / (wide * 2 + 1)) - 30) * 0.05; return alongX ? [x + p, z + q] : [x + q, z + p]; }).sort((p, q) => Math.hypot(p[0] - x, p[1] - z) - Math.hypot(q[0] - x, q[1] - z));
/** Corners of a storey with knee walls that are higher than the slopes over them, beside a dormer or too near the eaves: they would cut the roof open. */
function piercing(house: House, m: RoofModel, dormers: readonly Dormer[]): void {
  if (!house.spec.asDrawn || m.type === 'flat' || m.type === 'glass') return;
  for (const { spec, floor } of house.levels) if (spec.knee !== undefined && !spec.aloft && standsIn(m, floor, spec.footprint)) for (const f of spec.footprint) {
    if (f.h !== undefined || !within(planOf(m), f.x + f.w / 2, f.z + f.d / 2)) continue;
    const r = grown(boundsOf(f), WALL_OUT), out = [[r.x0, r.z0], [r.x1, r.z0], [r.x1, r.z1], [r.x0, r.z1]].find(([x, z]) => within(m.over, x!, z!) && m.under(x!, z!) < floor + spec.knee! - 0.02 && !dormers.some((d) => Math.abs((acrossX(d.side) ? x! : z!) - d.u) < d.w / 2 + 0.02));
    if (out) { house.problem(`roof ${m.index}: the wall of ${spec.name} comes up through it at ${out.map((v) => v!.toFixed(1)).join(', ')}, where there is room for a knee of ${Math.max(0, m.under(out[0]!, out[1]!) - floor).toFixed(1)}; lower the knee or stand the storey farther in, and keep a bay under a dormer 0.5 narrower than the dormer`); return; }
  }
}
/** Where a roof window lies and how much smaller it is made: at the place asked for, or as near to it as it is clear of a higher roof. */
function clearSpot(m: RoofModel, [x, z]: Vec2, w: number, d: number, models: readonly RoofModel[]): { x: number; z: number; k: number } {
  const face = m.faceAt(x, z), alongX = acrossX(face.side ?? 'S'), others = models.filter((o) => o !== m && !o.beam && o.type !== 'glass');
  const corners = (cx: number, cz: number, k: number): Vec2[] => [-1, 0, 1].flatMap((i) => [-1, 0, 1].map((j): Vec2 => { const p = i * (w * k / 2 + 0.08), q = j * (d * k / Math.hypot(1, face.tan) / 2 + 0.08); return alongX ? [cx + p, cz + q] : [cx + q, cz + p]; }));
  const covered = (list: readonly Vec2[]): boolean => list.some(([px, pz]) => others.some((o) => within(o.over, px, pz) && o.top(px, pz) > m.top(px, pz) - 0.02));
  if (!covered(corners(x, z, 1))) return { x, z, k: 1 };
  const spots = nearby([x, z], alongX);
  for (const k of [1, 0.8, 0.65, 0.5]) { const spot = spots.find((s) => { const list = corners(...s, k); return list.every((c) => inside(face.whole, ...c, 0)) && !covered(list); }); if (spot) return { x: spot[0], z: spot[1], k }; }
  return { x, z, k: 1 };
}
function dormer(house: House, m: RoofModel, spec: DormerSpec): Dormer | null {
  const side = spec.side ?? (m.ridge === 'x' ? 'S' : 'E'), face = m.faces.find((f) => f.side === side);
  if (!face) return null;
  const { style = 'gable', w } = spec, along = acrossX(side), lo = along ? m.walls.x0 : m.walls.z0, hi = along ? m.walls.x1 : m.walls.z1, u = Math.min(hi - w / 2 - 0.3, Math.max(lo + w / 2 + 0.3, spec.at));
  const start = m.plate + m.heel[side], line = (start - face.under.c) / (along ? face.under.b : face.under.a), inward = side === 'S' || side === 'E' ? -1 : 1, point = (t: number): Vec2 => (along ? [u, line + inward * t] : [line + inward * t, u]);
  let half = 0;
  while (half < 20 && inside(face.whole, ...point(half + 0.05), 1e-6)) half += 0.05;
  const roofing = top(m, face), room = ((r) => (r && underRoof(r) ? r : null))(roomUnder(house, m, ...point(half * 0.4)));
  // In a room the sill stands at a height one can look out from; elsewhere the dormer sits in the middle of the slope.
  let front = room ? Math.min(half * 0.4, Math.max(0.05, (room.floor + (spec.h ? SKIRT : 0.72) - at(roofing, ...point(0))) / face.tan)) : half * 0.3;
  // A large one stands on the wall of its room, where that stands in from the wall that carries the roof.
  const wall = room ? Math.min(...room.level.spec.footprint.map(boundsOf).filter((r) => (along ? u > r.x0 && u < r.x1 : u > r.z0 && u < r.z1)).map((r) => (edgeOf(r, side) - line) * inward)) : 0;
  if (spec.h && wall > WALL_OUT + 0.05) front = Math.max(front, wall - 0.02);
  while (front < half && [-w / 2, 0, w / 2].some((k) => { const [x, z] = point(front), q: Vec2 = along ? [x + k, z] : [x, z + k]; return m.rising.some((v) => within(grown(v.bounds, WALL_OUT + 0.06), ...q)); })) front += 0.05;
  const base = at(roofing, ...point(front)), ridge = at(roofing, ...point(half)), pitch = style === 'shed' ? 14 : style === 'flat' ? 2 : style === 'eyebrow' ? 0 : 40, tan = Math.tan(pitch * Math.PI / 180);
  const rise = style === 'gable' || style === 'glazed' ? w / 2 * tan + 0.1 : style === 'eyebrow' ? 0.24 : (ridge - base) / face.tan * tan * 0.6 + 0.12, high = Math.min(spec.h ? spec.h - (style === 'gable' || style === 'glazed' ? w / 2 * tan : 0) - 0.07 : style === 'eyebrow' ? 0.72 : room ? 1.45 : 1.25, ridge - base - rise - 0.1);
  if (spec.h && high < spec.h - (style === 'gable' || style === 'glazed' ? w / 2 * tan : 0) - 0.3) house.problem(`roof ${m.index}: its dormer at ${spec.at} is as high as the roof lets it, ${(high + 0.07).toFixed(1)} m instead of ${spec.h}`);
  if (spec.h && room && style !== 'eyebrow' && front > 0.3 && base - room.floor > 1.25) house.problem(`roof ${m.index}: its dormer at ${spec.at} stands on the wall of ${room.name}, where the roof is ${(base - room.floor).toFixed(1)} m over the floor, too high to look out over; the storey has to reach nearer to the eaves there`);
  // A lean-to ends at the ridge at the latest.
  const fall = style === 'shed' ? Math.min(tan, Math.max(0.07, (ridge - base - high - 0.09) * face.tan / (ridge - base))) : tan;
  // One that stands above the room's flat ceiling lights the loft over it.
  return high < (style === 'eyebrow' ? 0.4 : 0.6) ? null : { face, side, style, u, w, line, front, base, eave: base + high, tan: fall, room: room && capOf(room) - base > 0.8 ? room : null, ...(spec.h && { glass: spec.glass ?? Math.min(1.7, Math.max(1.35, Math.min(high, room ? capOf(room) - base : Infinity) - 0.35)) }), ...(spec.color && { color: spec.color }) };
}

function stack(m: RoofModel, spec: Chimney): Stack {
  const w = spec.w ?? 0.7, d = spec.d ?? w, { walls: r, over: o } = m, cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2, asked = spec.at ?? [m.type === 'hip' ? cx + (r.x1 - r.x0) * 0.2 : cx, cz];
  const x = Math.min(o.x1 - w / 2 - 0.1, Math.max(o.x0 + w / 2 + 0.1, asked[0])), z = Math.min(o.z1 - d / 2 - 0.1, Math.max(o.z0 + d / 2 + 0.1, asked[1])), corners = [-1, 1].flatMap((i) => [-1, 1].map((k) => m.top(x + i * w / 2, z + k * d / 2))), high = Math.max(...corners), peak = m.top(cx, cz);
  const height = spec.h !== undefined ? high + spec.h : m.type === 'flat' ? high + (m.roof.parapet ?? 0.35) + 0.9 : Math.max(high + 0.9, Math.min(peak + 0.45, high + 1.8));
  return { x, z, w, d, base: Math.min(...corners) - 0.25, top: height, spec };
}

/** Plan of the opening under a dormer or roof window, cut out of the roof where a room is lit through it. */
export function curbsOf(m: RoofModel): Convex<EdgeKind>[] {
  const tags: [EdgeKind, EdgeKind, EdgeKind, EdgeKind] = ['curb', 'curb', 'curb', 'curb'], { dormers, skylights } = m.placed;
  return [...dormers.filter((d) => d.room).map((d) => { const r = dormerWell(d), box = rectangle(r.x, r.z, r.x + r.w, r.z + r.d, tags); return peaked(d, r) ?? box; }), ...skylights.filter((s) => s.room).map((s) => { const r = wellOf(s); return rectangle(r.x, r.z, r.x + r.w, r.z + r.d, tags); })];
}
/** Under a gable the ceiling of a dormer rises to its peak or to the lid of the room, and so the hole runs on to a point. */
function peaked({ side, u, w, line, front, base, eave, tan, style, face, room }: Dormer, r: Rect): Convex<EdgeKind> | null {
  const flat = eave - base - 0.03, lid = capOf(room!) - base, half = w / 2 - 0.09, peak = flat + w / 2 * tan, high = Math.min(peak, lid);
  if ((style !== 'gable' && style !== 'glazed') || high < flat + 0.02) return null;
  const cut = half * (peak - high) / (peak - flat), way = side === 'S' || side === 'E' ? -1 : 1, along = acrossX(side), far = line + way * (front + high / face.tan), at = (p: number, q: number): Vec2 => (along ? [p, q] : [q, p]);
  const near = way > 0 ? (along ? r.z : r.x) : along ? r.z + r.d : r.x + r.w, eaves = way > 0 ? (along ? r.z + r.d : r.x + r.w) : along ? r.z : r.x;
  const points = [at(u - half, near), at(u + half, near), at(u + half, eaves), ...(cut > 0.01 ? [at(u + cut, far), at(u - cut, far)] : [at(u, far)]), at(u - half, eaves)];
  // Turned the way rectangles are.
  if ((way > 0) !== along) points.reverse();
  return { points, tags: points.map((): EdgeKind => 'curb') };
}
/** The hole a dormer leaves in its slope, seen from above. */
export function dormerWell({ side, u, w, line, front, base, eave, face }: Dormer): Rect {
  // As far as the ceiling inside it lies over the roofing.
  const deep = (eave - base - 0.03) / face.tan, near = front + 0.06, far = front + deep, half = w / 2 - 0.09, inward = side === 'S' || side === 'E' ? -1 : 1, a = line + inward * near, b = line + inward * far, lo = Math.min(a, b), size = Math.abs(a - b);
  return acrossX(side) ? { x: u - half, z: lo, w: half * 2, d: size } : { x: lo, z: u - half, w: size, d: half * 2 };
}
/** The light well of a roof window, seen from above. */
export function wellOf({ face, x, z, w, d }: Skylight): Rect {
  const along = w - 0.1, run = (d - 0.1) / Math.hypot(1, face.tan), flip = face.side === 'E' || face.side === 'W', sx = flip ? run : along, sz = flip ? along : run;
  return { x: x - sx / 2, z: z - sz / 2, w: sx, d: sz };
}
/** Light wells that go through the flat ceilings of a storey: the ceiling stays open there. */
export const ceilingWells = (models: readonly RoofModel[], level: HouseLevel): Rect[] => models.flatMap((m) => m.placed.skylights.filter((s) => s.through === level).map((s) => {
  const r = wellOf(s), b = s.room!.bounds, x0 = Math.max(r.x, b.x + WALL_IN + 0.05), z0 = Math.max(r.z, b.z + WALL_IN + 0.05), x1 = Math.min(r.x + r.w, b.x + b.w - WALL_IN - 0.05), z1 = Math.min(r.z + r.d, b.z + b.d - WALL_IN - 0.05);
  return { x: x0, z: z0, w: Math.max(0.1, x1 - x0), d: Math.max(0.1, z1 - z0) };
}));

/** Openings that stand in a wall and go on past a height, as the sheets of glass of a hall do into its gable. */
export const tallPanes = (house: House, side: Side, line: number, over: number): WallHole[] => house.holes.filter((h) => goesOn(house, h) && h.run.side === side && Math.abs(h.run.line - line) < 0.24 && h.head > over + 0.01 && h.sill < over + 6);
