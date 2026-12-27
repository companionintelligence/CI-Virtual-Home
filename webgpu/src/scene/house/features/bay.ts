import { PART, type Brush, type MeshBuilder, type Surface, type Vec2, type Vec3 } from '../../geometry/MeshBuilder';
import type { House, HouseRoom } from '../context';
import { WALL_IN, WALL_OUT } from '../metric';
import { roofsOf, within } from '../roofs/model';
import { minus, keep, side as leftOf, type Convex, type Linear } from '../roofs/polygon';
import { lookOf } from '../shell/inside';
import { trimOf, trimSurface } from '../shell/joinery';
import { BOARDED, markOf, type Outside } from '../shell/outside';
import { floorsOf } from '../shell/scheme';
import { fillHole } from '../shell/windows';
import { blend, claddingSurface, floorSurface, roofSurface, wallSurface } from '../surfaces';
import type { BayFeature, BuiltinFeature } from '../types';
import { FACING, onWall, volumeAt, wallPoint, type WallHole } from '../walls';
import { benchFront, cushions } from './bench';
import { pieceIn } from './piece';
import { usualFinish } from './porch';

/**
 * A bay in its wall's frame: +X to the right as seen from outside, +Z out from the wall's line. Its walls are as thick as the
 * house's own, so `inner` and `outer` run from the left to the right end of the opening, one stretch longer than there are walls.
 */
export interface Bay {
  hole: WallHole; spec: BayFeature; half: number; /** Depth of the room it adds, from the wall's line. */ deep: number;
  floor: number; /** Underside of its ceiling. */ lid: number; inner: Vec2[];
  /** A bench along its windows, on its own or as a built-in asks for one. */ seat: BuiltinFeature | true | null;
  /** The bay right above or below it. */ above: boolean; below: boolean;
}
const THICK = WALL_IN + WALL_OUT, SEAT = 0.45;
/** The line a facet's wall is drawn on, far from every footprint, so nothing mistakes it for a wall of the house. */
const FAR = 1000;

const known = new WeakMap<House, Bay[]>();
export function baysOf(house: House): Bay[] {
  let list = known.get(house);
  if (list) return list;
  const holes = house.holes.filter((h) => h.kind === 'bay' && h.bay), stacked = (h: WallHole, way: 1 | -1): boolean => holes.some((o) => o !== h && o.run.side === h.run.side && Math.abs(o.run.line - h.run.line) < 0.3 && Math.abs(o.at - h.at) < 0.4 && o.run.level.index === h.run.level.index + way);
  list = holes.map((hole): Bay => {
    const spec = hole.bay!, { level, side, line } = hole.run, half = hole.w / 2, deep = Math.max(0.35, spec.depth - WALL_IN), lid = Math.min(hole.head, level.ceiling - 0.2), slant = spec.form === 'canted' ? Math.min(deep, half - 0.3) : 0;
    const inner: Vec2[] = spec.form === 'bow' ? [[-half, 0], [0, deep], [half, 0]] : [[-half, 0], [-half + slant, deep], [half - slant, deep], [half, 0]], across = side === 'N' || side === 'S', out = side === 'N' || side === 'W' ? -1 : 1;
    const asked = (house.spec.features ?? []).find((f): f is BuiltinFeature => f.type === 'builtin' && f.kind === 'window-seat' && f.level === level.id && [f.from, f.to].every((p) => Math.abs((across ? p[1] : p[0]) - line) < 0.35 && Math.abs((across ? p[0] : p[1]) - hole.at) < half + 0.3));
    const used = level.rooms.some((r) => (r.spec.items ?? []).some((i) => { const u = (across ? i.at[0] : i.at[1]) - hole.at, d = ((across ? i.at[1] : i.at[0]) - line) * out; return Math.abs(u) < half + 0.1 && d > -0.3 && d < deep + 0.2; })), sill = spec.sill ?? 0.45;
    return { hole, spec, half, deep, floor: level.floor, lid, inner, seat: asked ?? (!used && spec.depth > 0.7 && hole.w < 4.5 && sill > 0.3 && sill < 0.65 ? true : null), above: stacked(hole, 1), below: stacked(hole, -1) };
  });
  known.set(house, list);
  return list;
}

/** The air in the bays, as the plan keeps it: from the inner face of the wall they stand before to their windows. */
export const nooksOf = (house: House): { outline: Vec2[]; bottom: number; top: number }[] => baysOf(house).map(({ hole: { run, at }, half, inner, floor, lid }) => ({
  outline: [...inner, [half, -WALL_IN] as Vec2, [-half, -WALL_IN] as Vec2].map(([u, out]) => { const [x, , z] = wallPoint(run, at + u, 0, out); return [x, z] as Vec2; }), bottom: floor, top: lid,
}));

type Skirt = 'grade' | 'bay' | 'oriel' | 'none';
/** The lowest and the highest ground before the wall that a bay stands on. */
const footing = (house: House, run: WallHole['run'], at: number): { low: number; high: number } => { const [x, , z] = wallPoint(run, at, 0, 0.8); return house.landAround({ x: x - 0.6, z: z - 0.6, w: 1.2, d: 1.2 }); };
/** How its foot is finished, and how far under its floor the walls end. */
const skirtOf = (house: House, { below, spec, hole: { run, at }, floor }: Bay): Skirt => (below ? 'bay' : (spec.skirt as Skirt | undefined) ?? (run.level.index === 0 && !house.land || floor - footing(house, run, at).high < 0.9 ? 'grade' : 'oriel')), DROP: Record<Skirt, number> = { grade: 0.02, bay: 0.03, oriel: 0.3, none: 0.24 };
/** Height of the underside of a bay that hangs over a point, or null. */
export function underBay(house: House, x: number, z: number): number | null {
  for (const bay of baysOf(house)) {
    const { hole: { run, at }, half, deep, floor } = bay, skirt = skirtOf(house, bay), along = run.side === 'N' || run.side === 'S', out = ((along ? z : x) - run.line) * (run.side === 'N' || run.side === 'W' ? -1 : 1);
    if ((skirt === 'none' || skirt === 'oriel') && Math.abs((along ? x : z) - at) < half + THICK && out > 0 && out < deep + THICK) return floor - DROP[skirt] - (skirt === 'oriel' ? 0.34 : 0);
  }
  return null;
}

/** A line of points moved out by `by`, ending at a wall whose face lies at `z`. */
export function moved(points: readonly Vec2[], by: number, z: number): Vec2[] {
  const lines = points.slice(1).map((q, i) => { const p = points[i]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]), u: Vec2 = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; return { p: [p[0] - u[1] * by, p[1] + u[0] * by] as Vec2, u }; });
  const meet = (a: { p: Vec2; u: Vec2 }, b: { p: Vec2; u: Vec2 }): Vec2 => { const det = a.u[0] * b.u[1] - a.u[1] * b.u[0], t = ((b.p[0] - a.p[0]) * b.u[1] - (b.p[1] - a.p[1]) * b.u[0]) / det; return [a.p[0] + a.u[0] * t, a.p[1] + a.u[1] * t]; }, wall = { p: [0, z] as Vec2, u: [1, 0] as Vec2 };
  return [meet(lines[0]!, wall), ...lines.slice(1).map((l, i) => meet(lines[i]!, l)), meet(lines[lines.length - 1]!, wall)];
}

/** What a bay opens in the outside of its wall beside its hole: as far as its own walls stand there, up to its ceiling. */
export function besideBay(house: House, hole: WallHole): { half: number; top: number } | null {
  const bay = hole.kind === 'bay' && baysOf(house).find((v) => v.hole === hole);
  return bay ? { half: moved(bay.inner, THICK, WALL_OUT).at(-1)![0] - 0.005, top: bay.lid } : null;
}

export function buildBays(house: House, outside: Outside): void {
  const { b } = house;
  for (const bay of baysOf(house)) {
    const { hole: { run, at }, half, floor, lid } = bay, { part } = b;
    b.part = markOf(house, run.side, run.line, [at - half, at + half], floor, lid);
    onWall(b, run, at, 0, 0, () => buildBay(house, outside, bay)); lining(house, bay); drape(bay);
    b.part = part;
  }
}

/** Curtains listed deep inside a bay that is narrower there than they are hang in front of its opening instead. */
function drape({ hole: { run, at }, half, deep, inner }: Bay): void {
  const across = run.side === 'N' || run.side === 'S', out = run.side === 'N' || run.side === 'W' ? -1 : 1, slant = half - (inner.length > 3 ? inner[2]![0] : 0);
  for (const item of run.level.rooms.flatMap((r) => r.spec.items ?? [])) {
    const u = (across ? item.at[0] : item.at[1]) - at, d = ((across ? item.at[1] : item.at[0]) - run.line) * out;
    if (item.type !== 'curtains' || Math.abs(u) > half || d < 0 || d > deep || (item.w ?? 2.1) <= 2 * (half - slant * d / deep)) continue;
    const [x, , z] = wallPoint(run, at, 0, -WALL_IN - 0.065);
    Object.assign(item, { at: [x, z], rot: (FACING[run.side] + 180) % 360, w: 2 * half + 0.24 });
  }
}

function buildBay(house: House, outside: Outside, bay: Bay): void {
  const { b, palette } = house, { hole, spec, deep, floor, lid, inner, half, above } = bay, { run, yard } = hole, { level } = run, room = hole.room ?? level.rooms[0]!, zone = room.zone, ring = (by: number): Vec2[] => moved(inner, THICK + by, WALL_OUT);
  const roof = spec.roof ?? 'hip', high = roof === 'none' ? level.top : lid + 0.1, [px, , pz] = wallPoint(run, hole.at, 0, -0.3), volume = volumeAt(level, px, pz) ?? level.spec.footprint[0]!, clad = outside.cladding({ level, volume }, run.side, run.line, hole.at, floor + 1), trim: Surface = { finish: 'paintedWood', color: level.spec.trimColor ?? palette.trim }, boarded = BOARDED.has(clad.finish);
  /** Runs a profile of [out from the walls, height] around the bay, listed so that its outside is seen from outside: upward on faces, inward on tops. */
  const course = (surface: Surface, profile: readonly Vec2[], bake = false): void => { const brush = b.batch(yard, surface); profile.slice(1).forEach(([o1, y1], k) => { const [o0, y0] = profile[k]!, p = ring(o0), q = ring(o1); for (let i = 0; i + 1 < p.length; i++) b.polygon(brush, [[p[i]![0], y0, p[i]![1]], [p[i + 1]![0], y0, p[i + 1]![1]], [q[i + 1]![0], y1, q[i + 1]![1]], [q[i]![0], y1, q[i]![1]]], { bake }); }); };
  // What it stands on.
  const skirt = skirtOf(house, bay), low = floor - DROP[skirt];
  if (skirt === 'grade') {
    const { plinth } = level.spec, stone = plinth ? claddingSurface(plinth.material ?? 'stone', plinth.color ?? '#a39c90') : /brick/i.test(clad.finish) ? clad : claddingSurface('stone', '#a39c90');
    course(stone, [[0.035, footing(house, run, hole.at).low - 0.15], [0.035, low]], true); course({ finish: 'honedStone', color: '#c9c2b4' }, [[0.035, low], [0.06, low], [0.06, low + 0.035], [0, low + 0.05]]);
  } else if (skirt === 'oriel') { course(trim, [[-0.34, low - 0.34], [-0.3, low - 0.26], [-0.12, low - 0.14], [-0.05, low - 0.1], [0.025, low - 0.05], [0.025, low], [0, low + 0.012]]); under(b, b.batch(yard, trim), ring(-0.34), low - 0.34); }
  else if (skirt === 'none') under(b, b.batch(yard, trim), ring(0), low);
  else course(trim, [[0, low - 0.14], [0.03, low - 0.13], [0.03, low - 0.01], [0.012, low], [0, low]]);
  // Its walls, each with a window.
  const outer = ring(0), like = house.holes.find((h) => h.kind === 'window' && h.run.level === level && h.run.side === run.side)?.opening ?? house.holes.find((h) => h.kind === 'window')?.opening, plain = plainOf(house, bay);
  const sill = floor + (spec.sill ?? 0.45), head = Math.min(floor + (spec.head ?? lid - floor - 0.3), lid - 0.14), style = trimOf(house), margin = style.windows ? 2 * style.casing.w + 0.02 : 0.24;
  for (let i = 0; i + 1 < inner.length; i++) {
    const p = inner[i]!, q = inner[i + 1]!, len = Math.hypot(q[0] - p[0], q[1] - p[1]), u: Vec2 = [(q[0] - p[0]) / len, (q[1] - p[1]) / len], mid: Vec2 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], along = (v: Vec2): number => (v[0] - mid[0]) * u[0] + (v[1] - mid[1]) * u[1], x0 = along(outer[i]!), x1 = along(outer[i + 1]!);
    // A window lies between the corners inside, and clear of the house's own wall outside.
    const from = Math.max((margin - len) / 2, x0 + 0.06), to = Math.min((len - margin) / 2, x1 - 0.06), w = to - from >= 0.3 ? to - from : 0, c = (from + to) / 2;
    b.place([mid[0], 0, mid[1]], Math.atan2(-u[1], u[0]) * 180 / Math.PI, () => {
      const cut = (z: number, back: boolean): Vec3[][] => { if (w === 0) return []; const r: Vec3[] = [[from, sill, z], [to, sill, z], [to, head, z], [from, head, z]]; return [back ? r.reverse() : r]; };
      b.polygon(b.batch(yard, clad), [[x0, low, THICK], [x1, low, THICK], [x1, high, THICK], [x0, high, THICK]], { holes: cut(THICK, false) });
      b.polygon(b.batch(zone, plain), [[len / 2, floor, 0], [-len / 2, floor, 0], [-len / 2, lid, 0], [len / 2, lid, 0]], { holes: cut(0, true) });
      const pieces = Math.max(1, Math.round((x1 - x0) / 0.4));
      for (let k = 0; k < pieces; k++) for (const [y0, y1] of w > 0 ? [[floor - 0.2, sill], [head, high]] as const : [[floor - 0.2, high]] as const) b.occluder([x0 + (x1 - x0) * k / pieces, y0, 0.02], [x0 + (x1 - x0) * (k + 1) / pieces, y1, THICK - 0.02]);
      b.collider([-len / 2 - 0.05, floor, 0], [len / 2 + 0.05, high, THICK]);
      if (boarded) for (const [x, way] of [[x0, 1], [x1, -1]] as const) b.box(b.batch(yard, trim), [Math.min(x, x + way * 0.1), low, THICK - 0.01], [Math.max(x, x + way * 0.1), high, THICK + 0.022], { skip: ['N'], bevel: 0.003, upright: true, occlude: false });
      if (w > 0) b.place([c, 0, WALL_IN - FAR], 0, () => {
        const type = sill - floor < 0.2 ? 'glass' as const : 'window' as const;
        fillHole(house, outside, { kind: type, run: { level, side: 'S', line: FAR, from: -len / 2 - c, to: len / 2 - c }, at: 0, w, sill, head, room, yard, entry: false, beyond: null, opening: { ...(like?.grid ? { grid: like.grid } : {}), ...(like?.frame ? { frame: like.frame } : {}), type, side: 'S', at: 0, w } });
      });
      if (w > 0) house.glazing.push({ center: b.toWorld([c, (sill + head) / 2, WALL_IN + 0.1]), width: w - 0.12, height: head - sill - 0.12, outward: b.directionToWorld([0, 0, 1]), zone });
      if (style.base.h > 0 && !bay.seat && !(w > 0 && sill - floor < 0.2)) b.place([0, floor, 0], 180, () => b.box(b.batch(zone, trimSurface(house)), [-len / 2, 0, 0], [len / 2, style.base.h, style.base.t], { skip: ['N', 'B', 'E', 'W'], bevel: 0.003, occlude: false, bake: false }));
    });
  }
  if (bay.seat) seat(house, bay, room);
  else { const point = inner.length === 3, slant = point ? half : half - inner[2]![0], [a, z] = [wallPoint(run, hole.at - half + slant / 2, 0, -0.1), wallPoint(run, hole.at + half - slant / 2, 0, point ? deep / 2 : deep - 0.05)]; house.walkable.push({ rect: { x: Math.min(a[0], z[0]), z: Math.min(a[2], z[2]), w: Math.abs(a[0] - z[0]), d: Math.abs(a[2] - z[2]) }, y: floor }); }
  // Its roof.
  if (roof === 'none') { if (!above) { course(trim, [[0, high - 0.1], [0.03, high - 0.09], [0.03, high + 0.01], [-0.1, high + 0.012]]); over(b, b.batch(yard, { finish: 'aluminium', color: '#8f9193' }), ring(-0.1), high + 0.012); } return; }
  const sunk = Math.max(0, hole.head - high), { part } = b;
  b.part = PART.lid;
  if (roof === 'flat') {
    const own = (house.spec.roofs ?? []).find((r) => r.type === 'flat')?.trim, edge: Surface = own ? { finish: 'paintedWood', color: own } : trim;
    course(edge, [[0, high], [0.07, high], [0.07, high + 0.16 + sunk], [0.085, high + 0.16 + sunk], [0.085, high + 0.2 + sunk], [-0.02, high + 0.2 + sunk], [-0.02, high + 0.17 + sunk]]);
    over(b, b.batch(yard, roofSurface('membrane', spec.roofColor ?? palette.roof)), ring(-0.02), high + 0.17 + sunk);
  } else {
    course(trim, [[0, high - 0.13], [0.022, high - 0.12], [0.022, high - 0.03], [0.06, high + 0.02]]);
    crown(house, bay, ring(0.2), high, roof === 'shed' ? 18 : 26);
  }
  b.part = part;
}
/** A level plate over or under a ring that ends at a wall. */
const over = (b: MeshBuilder, brush: Brush, ring: readonly Vec2[], y: number): void => b.polygon(brush, ring.map(([x, z]): Vec3 => [x, y, z]), { bake: false });
const under = (b: MeshBuilder, brush: Brush, ring: readonly Vec2[], y: number): void => b.polygon(brush, [...ring].reverse().map(([x, z]): Vec3 => [x, y, z]));

/** The finish of the room's wall that the bay opens, without its panels or paper. */
function plainOf(house: House, { hole: { run, room } }: Bay): Surface {
  const look = lookOf(house, { cell: { room: room ?? run.level.rooms[0]! }, facing: run.side, at: run.line, behind: { kind: 'outer' } });
  return wallSurface(look.kind === 'board-and-batten' || look.kind === 'wainscot' || look.kind === 'wallpaper' ? 'paint' : look.kind, look.color);
}
/** Floor, ceiling and the sides of the opening, in world coordinates so that boards run on from the room. */
function lining(house: House, bay: Bay): void {
  const { b, palette } = house, { hole, inner, lid, half, floor } = bay, { run, at } = hole, room = hole.room ?? run.level.rooms[0]!, sign = run.side === 'S' || run.side === 'W' ? 1 : -1, world = ([x, z]: Vec2, y: number): Vec3 => wallPoint(run, at + sign * x, y, z), outline: Vec2[] = [[-half, -WALL_IN], ...inner, [half, -WALL_IN]];
  const { kind, color, run: boards } = floorsOf(house, run.level).get(room) ?? { kind: 'oak' as const }, { w, d } = room.bounds, wall = b.batch(room.zone, plainOf(house, bay));
  b.polygon(b.batch(room.zone, floorSurface(kind, color), 'floor'), outline.map(([x, z]) => world([x, z < 0 ? z - 0.006 : z], floor + 0.002)), { upright: (boards ?? (w >= d ? 'x' : 'z')) === 'z' });
  const { part } = b;
  b.part = PART.lid;
  b.polygon(b.batch(room.zone, { finish: 'paint', color: room.spec.ceiling?.color ?? palette.ceiling }), [...outline].reverse().map((p) => world(p, lid)));
  b.part = part;
  for (const s of [-1, 1] as const) { const ring = [world([s * half, 0], floor), world([s * half, -WALL_IN], floor), world([s * half, -WALL_IN], lid), world([s * half, 0], lid)]; b.polygon(wall, s < 0 ? ring : ring.reverse(), { bake: false }); }
  if (hole.head - lid > 0.01) b.polygon(wall, [world([half, -WALL_IN], lid), world([-half, -WALL_IN], lid), world([-half, -WALL_IN], hole.head), world([half, -WALL_IN], hole.head)]);
}

/** A bench that fills the bay, with a cushion cut to its shape. */
function seat(house: House, { hole, inner, half, floor, lid, deep, seat: asked }: Bay, room: HouseRoom): void {
  const { b } = house, zone = room.zone, spec = typeof asked === 'object' ? asked : null, paint: Surface = spec?.color ? { finish: 'paintedWood', color: spec.color } : trimSurface(house), front = -0.02, top = floor + (spec?.h ?? SEAT);
  const outline: Vec2[] = [[-half + 0.001, front], ...inner, [half - 0.001, front]];
  b.place([0, floor, front], 180, () => benchFront(b, zone, paint, 2 * half, top - floor - 0.03));
  b.polygon(b.batch(zone, paint), outline.map(([x, z]): Vec3 => [x, top, z]));
  b.box(b.batch(zone, paint), [-half, top - 0.03, front - 0.03], [half, top, front + 0.02], { skip: ['E', 'W'], bevel: 0.006, occlude: false });
  cushions(pieceIn(house, room, `bay:${hole.run.level.id}:${hole.at}`, { w: 2 * half, h: top - floor, d: deep }, { type: 'window-seat' }, lid - floor), outline, top);
  b.occluder([-half, floor, front], [half, top, deep * 0.7]); b.collider([-half, floor, front], [half, top + 0.1, deep]);
}

/** The rise of a bay's roof: as steep as asked for, or as much less as keeps it `under` a roof of the house that passes over it. */
function riseUnder(house: House, { run, at }: WallHole, eave: readonly Vec2[], lines: readonly Linear[], high: number, asked: number, under: number): number {
  const sign = run.side === 'S' || run.side === 'W' ? 1 : -1, roofs = roofsOf(house).filter((m) => !m.beam), x1 = eave[eave.length - 1]![0], z1 = Math.max(...eave.map((p) => p[1]));
  let rise = asked;
  for (let x = eave[0]![0]; x <= x1; x += 0.1) for (let z = WALL_OUT; z <= z1; z += 0.1) {
    const far = Math.min(...lines.map((l) => l.a * x + l.b * z + l.c)), [wx, , wz] = wallPoint(run, at + sign * x, 0, z);
    if (far > 0.1) for (const m of roofs) if (within(m.over, wx, wz) && m.top(wx, wz) > high) rise = Math.min(rise, Math.max(0.07, (m.top(wx, wz) - under - high) / far));
  }
  return rise;
}
/** A roof whose slopes each follow a wall of the bay and end at the house. */
function crown(house: House, { spec, hole }: Bay, eave: readonly Vec2[], plate: number, pitch: number): void {
  const { b, palette } = house, color = spec.roofColor ?? palette.roof, finish = usualFinish(house), surface = roofSurface(finish, color), zone = hole.yard, low = plate + 0.02, skin = 0.12, n = eave.length - 1, shape: Convex<string> = { points: [eave[0]!, eave[n]!, ...eave.slice(1, n).reverse()], tags: Array<string>(n + 1).fill('') };
  const lines = Array.from({ length: n }, (_, i) => leftOf(eave[i + 1]!, eave[i]!)), tan = riseUnder(house, hole, eave, lines, low + skin, Math.tan(pitch * Math.PI / 180), finish === 'tile' ? 0.13 : 0.05);
  const planes = lines.map((f): Linear => ({ a: f.a * tan, b: f.b * tan, c: f.c * tan + low + skin })), brush = b.batch(zone, surface), height = (i: number, [x, z]: Vec2): number => planes[i]!.a * x + planes[i]!.b * z + planes[i]!.c, ends: Vec3[] = [];
  planes.forEach((f, i) => {
    let part: Convex<string> | null = shape;
    planes.forEach((g, k) => { if (k !== i && part) part = keep(part, minus(g, f), `fold ${k}`); });
    if (!part) return;
    const { points, tags } = part as Convex<string>;
    b.polygon(brush, [...points].reverse().map((p): Vec3 => [p[0], height(i, p), p[1]]));
    points.forEach((p, k) => {
      const q = points[(k + 1) % points.length]!, tag = tags[k]!;
      if (tag.startsWith('fold') && Number(tag.slice(5)) > i) hip(b, surface, finish === 'tile', [p[0], height(i, p), p[1]], [q[0], height(i, q), q[1]], f);
      // Where it meets the wall it is flashed.
      if (Math.abs(p[1] - WALL_OUT) < 1e-3 && Math.abs(q[1] - WALL_OUT) < 1e-3) ends.push([p[0], height(i, p), WALL_OUT], [q[0], height(i, q), WALL_OUT]);
    });
  });
  const metal = b.batch(zone, { finish: 'aluminium', color: blend(color, '#6f7377', 0.55) });
  for (let i = 0; i + 1 < ends.length; i += 2) { const [p, q] = ends[i]![0] < ends[i + 1]![0] ? [ends[i]!, ends[i + 1]!] : [ends[i + 1]!, ends[i]!]; b.polygon(metal, [[p[0], p[1], WALL_OUT + 0.006], [q[0], q[1], WALL_OUT + 0.006], [q[0], q[1] + 0.06, WALL_OUT + 0.004], [p[0], p[1] + 0.06, WALL_OUT + 0.004]], { bake: false }); }
  // Boards along the eaves, and a flat soffit back to the walls.
  const line = eave.map(([x, z]): Vec3 => [x, low, z]), trim = b.batch(zone, { finish: 'paintedWood', color: hole.run.level.spec.trimColor ?? palette.trim });
  b.sweep(trim, [[-0.045, -0.02], [-0.045, skin - 0.016], [-0.02, skin - 0.016], [-0.02, -0.02]], line, { caps: false });
  b.sweep(brush, [[-0.05, skin - 0.022], [-0.05, skin], [0.0, skin], [0.0, skin - 0.022]], line, { caps: false });
  b.polygon(trim, [...eave].reverse().map(([x, z]): Vec3 => [x, low - 0.004, z]));
}
/** The cap over the edge between two slopes, from its lower to its upper end. */
function hip(b: MeshBuilder, surface: Surface, round: boolean, p: Vec3, q: Vec3, f: Linear): void {
  const brush = b.batch('sky', surface), [from, to] = p[1] < q[1] ? [p, q] : [q, p], l = Math.hypot(to[0] - from[0], to[2] - from[2]);
  if (l < 0.05) return;
  if (round) { b.tube(brush, [[from[0], from[1] + 0.012, from[2]], [to[0], to[1] + 0.012, to[2]]], 0.085, { segments: 9 }); return; }
  const fall = Math.abs(f.a * (to[2] - from[2]) / l - f.b * (to[0] - from[0]) / l), w = 0.1;
  b.sweep(brush, [[-w, -w * fall - 0.004], [-w, -w * fall + 0.012], [0, 0.016], [w, -w * fall + 0.012], [w, -w * fall - 0.004]], [from, to]);
}
