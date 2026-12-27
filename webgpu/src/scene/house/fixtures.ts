import { PART, type Vec2 } from '../geometry/MeshBuilder';
import { speciesInfo, type SpeciesName } from '../foliage/species';
import { finishKitchens } from '../furniture/parts/b/fitted';
import { can } from '../furniture/parts/b/fittings';
import { cast, clip, soFar, within } from '../furniture/parts/c/probe';
import { Spot, hungFrom, type Listed } from '../furniture/parts/c/settle';
import { placeItem } from '../furniture/registry';
import type { PlanItem } from '../plan';
import type { Rect } from '../schema/HomeSpec';
import { contains, standsOn, type House, type HouseRoom } from './context';
import { WALL_IN } from './metric';
import { roomKind, type RoomKind } from './shell/scheme';
import { floorHoles } from './stairs';
import { flightBox, landingBox, planStairs } from './stairs/plan';
import { volumeAt, wallTop } from './walls';

/** Downlights in a room, at the most. */
export const MAX_CANS = 6;
/** Metres under a ceiling from which on the boards of a slope are looked for. */
const LINED = 0.3;
const HUNG: ReadonlySet<string> = new Set(['pendant-lamp', 'chandelier', 'ceiling-light', 'ceiling-fan']);
const ISLANDS: ReadonlySet<string> = new Set(['kitchen-island', 'breakfast-bar']), TABLES = /^(dining-set|farmhouse-table|trestle-table)$|dining-table$/, BEDS = /^(?!pet).*bed$/;
/** What people stand at, and want light over its front edge. */
const WORKTOPS: ReadonlySet<string> = new Set(['counter-run', 'sink-run', 'corner-run', 'range', 'dishwasher', 'washing-machine', 'dryer', 'vanity-sink', 'double-vanity', 'pedestal-sink', 'vanity-desk']);
const WET: ReadonlySet<string> = new Set(['shower-cubicle', 'level-shower', 'walk-in-shower', 'bathtub', 'soaking-tub', 'clawfoot-tub']);
/** What a room's own light is centered on. */
const FOCUS = /coffee-table$|dining-table$|^(dining-set|farmhouse-table|trestle-table|pool-table|kitchen-island)$|^(?!pet).*bed$/;
/** Lumens per square metre that all lamps of a room together aim for, so that rooms seen through each other's doors match. */
const LUX: Record<RoomKind, number> = { kitchen: 300, bath: 270, service: 240, work: 200, hall: 150, living: 150, room: 150, dining: 140, bed: 110, outdoor: 80 };
const FAN_ROOMS: ReadonlySet<RoomKind> = new Set(['living', 'bed', 'room', 'work']);
/** Radius a fan sweeps. */
const FAN = 0.71;
/** How near a pendant beside a bed a lamp stands on the same bedside, in metres. */
const BY_LAMP = 0.5;

/** The outline of a placed object from above. */
function outlineOf({ at, size, turn }: PlanItem): Rect {
  const a = turn * Math.PI / 180, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)), w = size[0] * c + size[2] * s, d = size[0] * s + size[2] * c;
  return { x: at[0] - w / 2, z: at[2] - d / 2, w, d };
}
/** A point `u` to an object's right and `v` in front of its middle. */
function beside({ at, turn }: PlanItem, u: number, v: number): Vec2 {
  const a = turn * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  return [at[0] + u * c + v * s, at[2] - u * s + v * c];
}
const reach = (r: Rect, [x, z]: Vec2): number => Math.hypot(Math.max(0, r.x - x, x - r.x - r.w), Math.max(0, r.z - z, z - r.z - r.d));
const limit = (v: number, from: number, to: number): number => Math.min(to, Math.max(from, v));

/** The ceiling of a room, and what already takes up space on it. */
class Overhead {
  readonly items: readonly PlanItem[]; readonly kind: RoomKind; readonly area: number;
  /** What hangs there: its middle and radius. */ readonly hung: { at: Vec2; r: number }[];
  private readonly wells: readonly Rect[]; private readonly screens: readonly Rect[]; private readonly stairs: readonly Rect[]; private flat: number[] | null = null; private roof: number[] | null = null;

  constructor(readonly house: House, readonly room: HouseRoom) {
    const { level, bounds } = room;
    this.items = house.items.filter((i) => i.zone === room.zone);
    this.kind = roomKind(room.spec); this.area = bounds.w * bounds.d;
    this.hung = this.items.filter((i) => HUNG.has(i.type)).map(({ at, size }) => ({ at: [at[0], at[2]], r: size[0] / 2 }));
    this.wells = house.levels.filter((o) => standsOn(o, level)).flatMap((o) => floorHoles(house, o));
    this.screens = (level.spec.partitions ?? []).map(({ from: [ax, az], to: [bx, bz] }) => ({ x: Math.min(ax, bx), z: Math.min(az, bz), w: Math.abs(bx - ax), d: Math.abs(bz - az) }));
    this.stairs = planStairs(house).filter((p) => p.from === level || p.to === level).flatMap(({ flights, landings, winding: o }) => [...flights.map((f) => flightBox(f)), ...landings.map((l) => landingBox(l)), ...(o ? [{ x: o.at[0] - o.radius, z: o.at[1] - o.radius, w: 2 * o.radius, d: 2 * o.radius }] : [])]);
  }

  /** Whether the room has a vault, glass or a second storey of air over it instead of a ceiling. */
  get open(): boolean { const kind = this.room.spec.ceiling?.kind; return kind === 'vault' || kind === 'glass' || kind === 'double'; }
  /** Lumens this room should have, and how many of them its lamps so far leave out. */
  get wanted(): number { return LUX[this.kind] * this.area; }
  get missing(): number { return this.house.luminaires.reduce((n, l) => (l.zone === this.room.zone && l.kind !== 'fire' ? n - l.lumens : n), this.wanted); }

  /** Underside of the flat ceiling over a point; null where there is none. */
  lid([x, z]: Vec2): number | null {
    const { level, ceiling, bounds } = this.room, volume = volumeAt(level, x, z);
    if (this.open || !volume || this.wells.some((r) => contains(r, x, z, 0.12))) return null;
    if (level.spec.knee === undefined) return Math.min(level.ceiling, wallTop(level, volume));
    // Under a roof it is flat between the slopes only. Behind the boards of a slope the roof itself goes on up past the height of the ceiling.
    this.flat ??= within(soFar(this.house.b), { min: [bounds.x, ceiling - 0.01, bounds.z], max: [bounds.x + bounds.w, ceiling + 0.01, bounds.z + bounds.d] });
    const first = cast(this.flat, [x, ceiling - LINED, z], [0, 1, 0], LINED + 0.01).find((h) => h.front);
    return first && Math.abs(first.away - LINED) < 0.004 ? ceiling : null;
  }
  /** Where a cord can be tied over a point: the flat ceiling, or in an open room the beam or the roof that spans it, less what a rose needs to fit under a ridge. Null at the edge of a beam. */
  tie(at: Vec2): number | null {
    const lid = this.lid(at), { floor, bounds: { x, z, w, d } } = this.room, from = floor + 1.9;
    if (lid !== null || !this.open) return lid;
    this.roof ??= within(soFar(this.house.b), { min: [x, from, z], max: [x + w, from + 12, z + d] });
    const near = clip(this.roof, { min: [at[0] - 0.09, from, at[1] - 0.09], max: [at[0] + 0.09, from + 12, at[1] + 0.09] }), up = (u: number, v: number): number => { const hit = cast(near, [at[0] + u, from, at[1] + v], [0, 1, 0], 12).find((h) => h.front); return hit ? from + hit.away : Infinity; };
    const y = up(0, 0), around = [up(0.08, 0), up(-0.08, 0), up(0, 0.08), up(0, -0.08)];
    return y > floor + 2.7 && around.every((v) => Math.abs(v - y) < 0.12) ? y + around.reduce((sum, v) => sum + v - y, 0) / 3 : null;
  }

  /** Whether a fixture of radius `r` fits there, `wall` metres or more from any wall and `gap` from its neighbors. */
  clear(at: Vec2, r: number, wall: number, gap: number, low = 0.4): boolean {
    const { bounds, level } = this.room, [x, z] = at, lid = this.lid(at);
    if (lid === null || !contains(bounds, x, z, -wall) || this.house.roomAt(level.id, x, z) !== this.room) return false;
    // Its bounds may reach past the outside walls, as they do over a row of bays.
    const rim = WALL_IN + r + 0.03;
    if ([[rim, 0], [-rim, 0], [0, rim], [0, -rim]].some(([u, v]) => this.lid([x + u!, z + v!]) !== lid)) return false;
    return this.screens.every((s) => reach(s, at) >= wall) && this.hung.every((o) => Math.hypot(o.at[0] - x, o.at[1] - z) >= o.r + r + gap)
      && this.items.every((i) => HUNG.has(i.type) || i.at[1] + i.size[1] < lid - low || reach(outlineOf(i), at) >= r + 0.05);
  }

  /** Whether a lamp of radius `r` can hang there from high up, clear of stairs, walls, rails and whatever is taller than people. */
  airy(at: Vec2, r: number): boolean {
    const { room, house } = this;
    return contains(room.bounds, at[0], at[1], -0.5) && house.roomAt(room.level.id, at[0], at[1]) === room && this.stairs.every((s) => reach(s, at) > r + 0.3) && this.screens.every((s) => reach(s, at) > r + 0.2)
      && this.hung.every((o) => Math.hypot(o.at[0] - at[0], o.at[1] - at[1]) > 0.9) && this.items.every((i) => HUNG.has(i.type) || i.at[1] + i.size[1] < room.floor + 1.9 || reach(outlineOf(i), at) > r + 0.12) && (this.tie(at) ?? 0) > room.floor + 2.9;
  }

  /** Whether a lamp of radius `r` there is out of the way of whoever walks a stair. */
  offStairs(at: Vec2, r: number): boolean { return this.stairs.every((s) => reach(s, at) > r + 0.1); }

  /** The nearest place that fits, at most three steps away. */
  near(at: Vec2, fits: (p: Vec2) => boolean, step = 0.15): Vec2 | null {
    for (let k = 0; k <= 3; k++) for (let i = 0; i < (k ? 8 : 1); i++) { const a = i * Math.PI / 4, spot: Vec2 = [at[0] + Math.cos(a) * k * step, at[1] + Math.sin(a) * k * step]; if (fits(spot)) return spot; }
    return null;
  }
  get middle(): Vec2 { const { x, z, w, d } = this.room.bounds; return [x + w / 2, z + d / 2]; }

  /** Hangs one of the catalog's lamps, with its lower edge at `low` over the floor when given. */
  hang(type: string, at: Vec2, { w, low }: { w?: number; low?: number }, name: string, turn = 0): void {
    const { b, spec, luminaires, items } = this.house, { room } = this, top = this.tie(at) ?? room.ceiling;
    placeItem({ b, zone: room.zone, level: room.level.id, item: { type, w, ...(low === undefined ? {} : { drop: 0.85, y: low + 0.85 }) }, at, floor: room.floor, turn, palette: room.palette, ceiling: top - room.floor, seed: `${spec.id}:${room.zone}:${name}`, luminaires, items, part: hungFrom(this.house, room, at, top) });
    this.hung.push({ at, r: type === 'ceiling-fan' ? FAN : (w ?? 0.4) / 2 });
  }
}

const largest = (items: readonly PlanItem[], size: (i: PlanItem) => number): PlanItem | undefined => [...items].sort((p, q) => size(q) - size(p))[0];

/** Pendants in a row over the island and over the dining table, or beside the bed where a bedroom asks for them. */
function hangPendants(over: Overhead): void {
  const { room, items, house } = over, wish = room.spec.fixtures?.pendants, chandelier = room.spec.fixtures?.ceiling === 'chandelier';
  if (wish === 0) return;
  const island = largest(items.filter((i) => ISLANDS.has(i.type)), (i) => i.size[0]), table = largest(items.filter((i) => TABLES.test(i.type)), (i) => i.size[0] * i.size[2]), bed = largest(items.filter((i) => BEDS.test(i.type)), (i) => i.size[0] * i.size[2]);
  let left = wish === undefined ? null : Math.min(6, wish);
  const row = (target: PlanItem, usual: number, spread: number, w: number, low: number, name: string): void => {
    const lengthwise = target.size[0] * 1.25 >= target.size[2], long = lengthwise ? target.size[0] : target.size[2], near = over.hung.filter((o) => Math.hypot(o.at[0] - target.at[0], o.at[1] - target.at[2]) < 1.3 + long / 4).length, n = left ?? usual;
    left = null;
    if (near > 0) return;
    const step = n > 1 ? Math.min(spread, (long - 0.5) / (n - 1)) : 0, spots = Array.from({ length: n }, (_, i): Vec2 => { const u = (i - (n - 1) / 2) * step; return lengthwise ? beside(target, u, 0) : beside(target, 0, u); });
    if (spots.every((at) => over.tie(at) !== null)) for (const at of spots) over.hang('pendant-lamp', at, { w, low }, name, target.turn); else if (wish) house.problem(`fixtures: no ceiling over the ${target.type} of ${room.name}`);
  };
  if (island) row(island, island.size[0] >= 2.1 ? 3 : 2, 0.78, 0.27, 1.8, 'island');
  if (table && !chandelier) { const usual = table.size[0] >= 2.3 ? 2 : 1; row(table, usual, 0.95, (left ?? usual) === 1 ? 0.46 : 0.34, 1.6, 'table'); }
  if (left === null || left === 0) return;
  // Asked for, with neither island nor table to hang them over.
  const spots = bed && left === 2 ? [beside(bed, -bed.size[0] / 2 - 0.3, -bed.size[2] / 2 + 0.3), beside(bed, bed.size[0] / 2 + 0.3, -bed.size[2] / 2 + 0.3)] : Array.from({ length: left }, (_, i): Vec2 => { const u = (i - (left! - 1) / 2) * 0.9, [x, z] = over.middle; return room.bounds.w >= room.bounds.d ? [x + u, z] : [x, z + u]; });
  if (over.hung.length >= left) return;
  /** Whether a lamp stands on the bedside there, over which a pendant hangs clear of its shade. */
  const lit = ([x, z]: Vec2): boolean => items.some(({ type, at }) => type.endsWith('lamp') && !HUNG.has(type) && Math.hypot(at[0] - x, at[2] - z) < BY_LAMP);
  if (spots.every((at) => over.tie(at) !== null)) for (const at of spots) over.hang('pendant-lamp', at, bed ? { w: 0.22, low: lit(at) ? 1.85 : 1.25 } : { w: 0.34, low: 1.95 }, 'pendants'); else house.problem(`fixtures: no ceiling for the pendants of ${room.name}`);
}

/** A chandelier over the table, or in the middle of the room. */
function hangChandelier(over: Overhead): void {
  const { room, house, items } = over, table = items.find((i) => TABLES.test(i.type)), at = table ? [table.at[0], table.at[2]] as const : over.open ? over.near(over.middle, (p) => over.airy(p, 0.35), 0.3) : over.near(over.middle, (p) => over.clear(p, 0.35, 0.6, 0.2) && over.offStairs(p, 0.35), 0.4) ?? over.near(over.middle, (p) => over.clear(p, 0.35, 0.6, 0.2));
  if (over.hung.some((o) => at && Math.hypot(o.at[0] - at[0], o.at[1] - at[1]) < 0.8)) return;
  if (!at || over.tie(at) === null) { house.problem(`fixtures: no place for a chandelier in ${room.name}`); return; }
  over.hang('chandelier', at, { w: Math.min(0.9, Math.min(room.bounds.w, room.bounds.d) * 0.26), low: table ? 1.55 : 2.05 }, 'chandelier');
}

/** Under a vault or two storeys of air, pendants on long cords where the other lamps leave the room dim. */
function hangHigh(over: Overhead): void {
  const { room: { spec: { fixtures, ceiling }, bounds: { w, d } }, missing } = over, [x, z] = over.middle, alongX = ceiling?.ridge ? ceiling.ridge === 'x' : w >= d;
  if (!over.open || fixtures?.pendants === 0 || fixtures?.ceiling === 'none' || missing < over.wanted / 2 || missing < 500) return;
  // In a row down the room, moved a little as one where a beam's edge or a stair is in the way.
  for (let n = limit(Math.round(missing / 1100), 1, 3); n > 0; n--) for (const across of [0, 0.2, -0.2, 0.5, -0.5, 0.9, -0.9]) for (const along of [0, 0.2, -0.2, 0.4, -0.4]) {
    const spots = Array.from({ length: n }, (_, i): Vec2 => { const u = ((i + 0.5) / n - 0.5) * (alongX ? w : d) + along; return alongX ? [x + u, z + across] : [x + across, z + u]; });
    if (spots.every((at) => over.airy(at, 0.21))) { for (const at of spots) over.hang('pendant-lamp', at, { w: 0.42, low: 2.15 }, 'high'); return; }
  }
}

/** Where a fan can hang: over the middle of the room, or as little along or across it as it takes. */
function fanSpot(over: Overhead): Vec2 | null {
  const { w, d } = over.room.bounds, [x, z] = over.middle, long = w >= d;
  if (over.room.spec.fixtures?.ceiling === 'chandelier') return null;
  for (const across of [0, 0.12, -0.12, 0.2, -0.2]) for (const along of [0, -0.1, 0.1, -0.18, 0.18, -0.3, 0.3]) { const at: Vec2 = long ? [x + along * w, z + across * d] : [x + across * w, z + along * d]; if (over.clear(at, FAN, FAN + 0.15, 0.12, 0.85)) return at; }
  return null;
}
/** The rooms with a ceiling fan: those that ask for one, and about a quarter of the living rooms, bedrooms and studies that leave it open. */
function fansOf(house: House, rooms: readonly Overhead[]): Map<Overhead, Vec2> {
  const out = new Map<Overhead, Vec2>(), open: { over: Overhead; at: Vec2; score: number }[] = [], { hero } = house.spec;
  for (const over of rooms) {
    const { room, area, kind } = over, wish = room.spec.fixtures?.fan, { w, d } = room.bounds;
    if (wish === false) continue;
    const star = hero?.level === room.level.id && contains(room.bounds, hero.at[0], hero.at[1], 0.01);
    if (!wish && (star || !FAN_ROOMS.has(kind) || area < 8 || Math.min(w, d) < 2.6)) continue;
    const at = fanSpot(over);
    if (at && wish) out.set(over, at); else if (at) open.push({ over, at, score: house.random(`fan:${room.zone}`)() }); else if (wish) house.problem(`fixtures: no place for a fan in ${room.name}`);
  }
  const share = open.length * 0.25, n = open.length >= 4 ? Math.floor(share) : house.random('fans')() < share ? 1 : 0;
  for (const { over, at } of open.sort((p, q) => p.score - q.score).slice(0, n)) out.set(over, at);
  return out;
}

/** Runs of worktops against one wall: the line of their fronts, and where they start and end along it. */
function runsOf(items: readonly PlanItem[]): { front: (u: number, v: number) => Vec2; from: number; to: number }[] {
  const runs: { host: PlanItem; from: number; to: number }[] = [];
  for (const item of items.filter((i) => WORKTOPS.has(i.type))) {
    const along = ({ at, turn }: PlanItem, p: Vec2): Vec2 => { const a = turn * Math.PI / 180, x = p[0] - at[0], z = p[1] - at[2]; return [x * Math.cos(a) - z * Math.sin(a), x * Math.sin(a) + z * Math.cos(a)]; };
    const run = runs.find((r) => Math.abs(((r.host.turn - item.turn) % 360 + 540) % 360 - 180) < 1 && Math.abs(along(r.host, [item.at[0], item.at[2]])[1]) < 0.2 && (() => { const u = along(r.host, [item.at[0], item.at[2]])[0]; return u - item.size[0] / 2 < r.to + 0.75 && u + item.size[0] / 2 > r.from - 0.75; })());
    if (!run) { runs.push({ host: item, from: -item.size[0] / 2, to: item.size[0] / 2 }); continue; }
    const u = along(run.host, [item.at[0], item.at[2]])[0]; run.from = Math.min(run.from, u - item.size[0] / 2); run.to = Math.max(run.to, u + item.size[0] / 2);
  }
  return runs.sort((p, q) => q.to - q.from - p.to + p.from).map(({ host, from, to }) => ({ front: (u, v) => beside(host, u, host.size[2] / 2 + v), from, to }));
}

/** Where a room's downlights go: over the fronts of worktops and basins, over showers and tubs, then on an even grid that lines up with its bed, table or seats. */
function spotsOf(over: Overhead): Vec2[] {
  const { room: { bounds: { x, z, w, d } }, items, kind, area } = over, wall = limit(Math.min(w, d) / 2 - 0.1, 0.08, 0.28), out: Vec2[] = [], most = area < 3.2 ? 1 : area < 8 ? 2 : area < 15 ? 4 : MAX_CANS;
  const add = (at: Vec2, apart: number, slide = true): void => { const fits = (p: Vec2): boolean => over.clear(p, 0.06, wall, 0.35), spot = slide ? over.near(at, fits) : fits(at) ? at : null; if (spot && out.length < most && out.every((o) => Math.hypot(o[0] - spot[0], o[1] - spot[1]) >= apart)) out.push(spot); };
  if (kind === 'kitchen' || kind === 'bath' || kind === 'service') {
    for (const { front, from, to } of runsOf(items)) { const n = limit(Math.round((to - from) / 1.35), 1, 4); for (let i = 0; i < n; i++) add(front(from + (to - from) * (i + 0.5) / n, -0.04), 0.7); }
    for (const i of items) if (WET.has(i.type)) add([i.at[0], i.at[2]], 0.7);
  }
  if (out.length >= most) return out;
  // The rest of the room, evenly: half a step from the walls, a whole one between lamps.
  let nx = limit(Math.round(w / 2.3), 1, 4), nz = limit(Math.round(d / 2.3), 1, 4);
  while (nx * nz > most) { if (w / nx < d / nz ? nx > 1 : nz <= 1) nx--; else nz--; }
  const focus = items.find((i) => FOCUS.test(i.type)), [cx, cz] = over.middle, shift = (to: number, from: number, step: number): number => (Math.abs(to - from) < Math.min(0.45, step * 0.3) ? to - from : 0), dx = focus ? shift(focus.at[0], cx, w / nx) : 0, dz = focus ? shift(focus.at[2], cz, d / nz) : 0;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) add([x + w * (i + 0.5) / nx + dx, z + d * (j + 0.5) / nz + dz], 1.05);
  return out;
}

function setCans(over: Overhead): void {
  const { room, house } = over, { b, luminaires } = house, spots = spotsOf(over);
  if (spots.length === 0) return;
  const dark = room.palette.style === 'industrial' || room.spec.ceiling?.kind === 'timber', trim = b.batch(room.zone, dark ? { finish: 'blackMetal' } : { finish: 'gloss', color: '#f3f0e8' }, 'surface', false), baffle = b.batch(room.zone, { finish: 'plastic', color: '#4a4642' }, 'surface', false), lens = b.batch(room.zone, { finish: 'paper' }, 'lens', false);
  const lumens = Math.round(limit(over.missing / spots.length, 260, 900) / 10) * 10, wasSmall = b.small;
  b.small = true;
  // They come off with the ceiling where a home is shown without its roof.
  for (const [x, z] of spots) { const y = over.lid([x, z])!, { part } = b; b.part = PART.lid; can(b, trim, baffle, lens, [x, y, z]); b.part = part; luminaires.push({ zone: room.zone, kind: 'downlight', position: [x, y - 0.02, z], lumens, facing: [0, -1, 0] }); }
  b.small = wasSmall;
}

/**
 * A lamp as its home lists it. One that hangs outdoors where no crown reaches over it gets the foot of an iron crook to hold it, seen
 * from the lamp: on the boards around it, as close to a rail or a wall as the crook can stand.
 */
export function propped(house: House, room: HouseRoom, item: Listed): Listed {
  const { type, y, at: [x, z], w = 0.4 } = item, { floor } = room;
  if (type !== 'pendant-lamp' || room.indoor || y === undefined || y < room.ceiling - floor + 0.35) return item;
  if (house.plants.some((q) => { const { kind, spread, height } = speciesInfo(q.species as SpeciesName); return kind === 'tree' && (q.y ?? 0) + q.height > floor + y && Math.hypot(q.x - x, q.z - z) < spread * (q.spread ?? q.height / height) * 0.45; })) return item;
  const near = within(soFar(house.b), { min: [x - 1.8, floor - 0.1, z - 1.8], max: [x + 1.8, floor + y + 0.4, z + 1.8] }), round = (n: number): Vec2[] => Array.from({ length: n }, (_, i): Vec2 => [Math.cos(i / n * 2 * Math.PI), Math.sin(i / n * 2 * Math.PI)]);
  const stands = (px: number, pz: number): boolean => cast(near, [px, floor + 0.1, pz], [0, -1, 0], 0.13).some((h) => h.front && h.away > 0.07) && cast(near, [px, floor + 0.05, pz], [0, 1, 0], y + 0.35).length === 0;
  let best: Vec2 | null = null, least = Infinity;
  for (const reach of [0.5, 0.65, 0.8, 0.95]) for (const [u, v] of round(16)) {
    const px = x + u * reach, pz = z + v * reach;
    if (reach < w / 2 + 0.24 || !stands(px, pz) || !round(6).every(([a, c]) => stands(px + a * 0.08, pz + c * 0.08))) continue;
    const open = Math.min(...round(8).map(([a, c]) => [0.15, 0.25, 0.4, 0.6].find((k) => !stands(px + a * k, pz + c * k)) ?? 1)), worth = open + reach * 0.3;
    if (worth < least - 1e-6) { least = worth; best = [px, pz]; }
  }
  if (!best) { house.problem(`fixtures: nothing holds a hanging lamp of ${room.name}`); return item; }
  return { ...item, crook: new Spot([x, z], item.rot ?? 0).from(best) };
}

/** What is fitted once the furniture stands: fillers and tiles in the kitchens, then the lamps built into the house: pendants over islands and tables, chandeliers, ceiling fans, recessed downlights, and a lamp for every room that would have none. */
export function buildFixtures(house: House): void {
  finishKitchens(house);
  const rooms = house.rooms.filter((r) => r.indoor).map((r) => new Overhead(house, r));
  for (const over of rooms) { hangPendants(over); if (over.room.spec.fixtures?.ceiling === 'chandelier') hangChandelier(over); }
  for (const [over, at] of fansOf(house, rooms)) over.hang('ceiling-fan', at, {}, 'fan');
  for (const over of rooms) {
    const { room } = over;
    // A room drawn by hand that wants no lamps of its own from above gets none, not on long cords either.
    if (house.spec.asDrawn && room.spec.fixtures?.ceiling === 'none') continue;
    hangHigh(over);
    if (room.spec.fixtures?.ceiling !== 'none') setCans(over);
    if (house.luminaires.some((l) => l.zone === room.zone && l.kind !== 'fire')) continue;
    const at = over.near(over.middle, (p) => over.clear(p, 0.16, 0.3, 0.2)) ?? over.near(over.middle, (p) => over.airy(p, 0.2), 0.3) ?? over.middle;
    // Under the slope of a roof nothing can hang where people walk; whoever draws the home puts a lamp on a wall.
    if (house.spec.asDrawn && room.level.spec.knee !== undefined && over.tie(at) === null) { house.problem(`fixtures: ${room.name} has no lamp, and the roof is too low to hang one: put a wall-sconce on a wall`); continue; }
    if (over.lid(at) !== null) over.hang('ceiling-light', at, { w: limit(0.14 * Math.sqrt(over.area), 0.2, 0.38) }, 'light'); else over.hang('pendant-lamp', at, { w: 0.4, low: 2.2 }, 'light');
  }
}
