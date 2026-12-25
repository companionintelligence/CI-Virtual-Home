import type { Aabb, MeshBuilder, Surface, Vec3, Zone } from '../geometry/MeshBuilder';
import type { RoomPalette } from '../furniture/kit';
import type { PlacedModel } from '../models/placing';
import { seeded } from '../noise';
import type { Anchor, Glazing, GrassPatch, Leaf, LotPlan, Luminaire, PlanItem, PlanOpening, PlanRoom, Plant, Staged, Walkable, WaterPlan } from '../plan';
import type { Rect, Side } from '../schema/HomeSpec';
import { PARTITION, WALL_OUT, type FittedLevel, type FittedSpec } from './metric';
import { housePalette, roomPalette, type HousePalette } from './surfaces';
import type { Room } from './types';
import { perimeter, runAt, volumeAt, wallPoint, wallTop, type WallHole, type WallRun } from './walls';

export interface HouseLevel {
  id: string; /** From the lowest storey. */ index: number; spec: FittedLevel;
  /** Top of its floor, underside of its ceiling, and top of its walls (the next floor, or the eaves). */
  floor: number; ceiling: number; top: number; rooms: HouseRoom[];
}
export interface HouseRoom {
  zone: Zone; name: string; spec: Room; level: HouseLevel; bounds: Rect;
  /** Top of its floor, with a sunken or raised floor counted in, and underside of its ceiling. */
  floor: number; ceiling: number; palette: RoomPalette;
  /** Inside the walls or in a bay. Porches, decks and balconies are listed as rooms too, but stand in the open. */
  indoor: boolean;
}

/** Whose a room of an apartment building is, when it is not the family's own; scripts/build-homes.mjs marks them. */
export const whoseIs = (room: Room & Pick<PlanRoom, 'whose'>): PlanRoom['whose'] => room.whose;

/** The outdoor zones: one for the garden on each side of the house. Anything else outdoors, such as roofs, uses `SKY`. */
export const YARD: Record<Side, Zone> = { N: 'yard-n', S: 'yard-s', E: 'yard-e', W: 'yard-w' };
export { SKY } from './sky';

/** What the builders of a house share. They read the spec and the rooms, and add to `b` and to the lists. */
export interface House {
  readonly b: MeshBuilder; readonly spec: FittedSpec; readonly palette: HousePalette;
  readonly levels: readonly HouseLevel[]; readonly rooms: readonly HouseRoom[];
  /** Plan rectangle around every storey. */
  readonly footprint: Rect;
  /** Height of the lot around the house. Floors are drawn from 0 up, so a home whose floor is at 0 gets a lot a step lower. */
  readonly grade: number;
  /** Every storey's outside walls, and the holes in them. */
  readonly runs: readonly WallRun[]; readonly holes: readonly WallHole[];
  /** Seeded by the house and a name, so one builder's changes never re-roll another's. */
  random(name: string): () => number;
  level(id: string): HouseLevel;
  /** The room at a point of a storey; the smallest one where rooms overlap. */
  roomAt(level: string, x: number, z: number): HouseRoom | null;
  /** The room whose air fills a point inside a storey's walls: the one drawn there, the tall room below that reaches up into it, or else the nearest on this side of the partitions. */
  airAt(level: string, x: number, z: number): HouseRoom | null;
  /** The garden zone a point lies in, by the side of the house it is on. */
  yardAt(x: number, z: number): Zone;
  /** The zone of a point at a storey's height: of its air, of the storey beside it in a split level, or of the garden. */
  zoneAt(level: string, x: number, z: number): Zone;
  /** Whether a storey's footprint covers the point. */
  covers(level: string, x: number, z: number): boolean;
  /** Notes something a spec asked for that could not be built. Tests fail on these. */
  problem(message: string): void;

  readonly zones: PlanRoom[]; readonly openings: PlanOpening[]; readonly leaves: Leaf[]; readonly luminaires: Luminaire[]; readonly glazing: Glazing[]; readonly walkable: Walkable[];
  readonly waters: WaterPlan[]; readonly plants: Plant[]; readonly grass: GrassPatch[]; readonly items: PlanItem[]; readonly anchors: Anchor[]; readonly staged: Record<string, Staged[]>; readonly neighbours: Aabb[]; readonly models: PlacedModel[]; readonly cuts: LotPlan['cuts'];
  readonly problems: string[];
  /** Where the camera that opens the home stands and what it looks at, on the ground; set with the land around it. */
  sight?: readonly [readonly [number, number], readonly [number, number]];
}

/** Finds the room on the far side of each hole in a wall that two storeys of a split level share, and makes one hole of two drawn from either side. */
function shareWalls(levels: readonly HouseLevel[], holes: WallHole[], airAt: House['airAt']): void {
  for (const h of holes) {
    const [x, , z] = wallPoint(h.run, h.at, 0, 0.3), other = levels.find((l) => l !== h.run.level && l.floor < h.head - 0.3 && l.top > h.sill + 0.3 && l.spec.footprint.some((r) => contains(r, x, z)));
    if (!other) continue;
    h.beyond = airAt(other.id, x, z);
    if (h.beyond) h.yard = h.beyond.zone;
    h.head = Math.min(h.head, other.ceiling - 0.06);
  }
  for (const h of [...holes]) {
    const twin = holes.find((o) => o !== h && h.beyond?.level === o.run.level && o.beyond?.level === h.run.level && Math.abs(o.run.line - h.run.line) < 0.05 && Math.abs(o.at - h.at) < (o.w + h.w) / 2 - 0.3);
    // The one drawn from the higher floor stays: the steps up to it end at its threshold.
    if (twin && h.run.level.floor <= twin.run.level.floor && holes.includes(h)) holes.splice(holes.indexOf(h), 1);
  }
}

/** A hole drawn across the end of a partition would open into a sliver of the next room. It moves to the side most of it lies on, and gets narrower where the wall has no space left. */
function besidePartitions(holes: readonly WallHole[]): void {
  for (const h of holes) {
    if (h.kind === 'bay') continue;
    const { run } = h, k = run.side === 'N' || run.side === 'S' ? 0 : 1, away = PARTITION + 0.06;
    for (const { from, to } of run.level.spec.partitions ?? []) {
      const u = from[k]!, lo = h.at - h.w / 2, hi = h.at + h.w / 2;
      if (Math.abs(to[k]! - u) > 0.05 || Math.min(from[1 - k]!, to[1 - k]!) > run.line + 0.3 || Math.max(from[1 - k]!, to[1 - k]!) < run.line - 0.3 || u + away <= lo || u - away >= hi || Math.min(u - lo, hi - u) > 0.5) continue;
      const beside = holes.filter((o) => o !== h && o.run === run && o.sill < h.head && o.head > h.sill), after = u - lo < hi - u;
      const a = after ? u + away : Math.max(Math.min(lo, u - away - h.w), run.from + 0.12, ...beside.filter((o) => o.at < h.at).map((o) => Math.min(lo, o.at + o.w / 2 + 0.15)));
      const b = after ? Math.min(Math.max(hi, u + away + h.w), run.to - 0.12, ...beside.filter((o) => o.at > h.at).map((o) => Math.max(hi, o.at - o.w / 2 - 0.15))) : u - away;
      h.at = (a + b) / 2; h.w = b - a;
    }
  }
}

/** The room closest to a point of a storey, before any that a partition stands in front of. */
function nearest({ spec: { partitions = [] } }: HouseLevel, rooms: readonly HouseRoom[], x: number, z: number): HouseRoom | null {
  const reach = rooms.map((room) => {
    const { bounds: b } = room, dx = Math.max(b.x, Math.min(b.x + b.w, x)) - x, dz = Math.max(b.z, Math.min(b.z + b.d, z)) - z, away = Math.hypot(dx, dz), on = 1 + 0.02 / Math.max(away, 1e-6), tx = x + dx * on, tz = z + dz * on;
    const behind = partitions.some(({ from: [ax, az], to: [bx, bz] }) => {
      const flat = Math.abs(bx - ax) >= Math.abs(bz - az), [line, p0, p1, u, v, tu, tv] = flat ? [(az + bz) / 2, ax, bx, x, z, tx, tz] : [(ax + bx) / 2, az, bz, z, x, tz, tx];
      if ((v - line) * (tv - line) >= 0) return false;
      const at = u + (tu - u) * (line - v) / (tv - v);
      return at > Math.min(p0, p1) - 0.02 && at < Math.max(p0, p1) + 0.02;
    });
    return { room, away, behind };
  });
  return reach.sort((p, q) => Number(p.behind) - Number(q.behind) || p.away - q.away)[0]?.room ?? null;
}

/** Whether half of a room lies on its storey's floor or in a bay. */
function isIndoor(spec: FittedSpec, level: FittedLevel, r: Rect): boolean {
  const bays = (spec.features ?? []).flatMap((f): Rect[] => {
    if (f.type !== 'bay' || f.level !== level.id) return [];
    const deep = f.depth + 0.2, near = perimeter(level.footprint).filter((e) => e.side === f.side && f.at >= e.from && f.at <= e.to);
    return near.map((e) => (f.side === 'N' || f.side === 'S' ? { x: f.at - f.w / 2, z: e.line - (f.side === 'N' ? deep : 0), w: f.w, d: deep } : { x: e.line - (f.side === 'W' ? deep : 0), z: f.at - f.w / 2, w: deep, d: f.w }));
  });
  const at = [0.1, 0.3, 0.5, 0.7, 0.9], points = at.flatMap((u) => at.map((v): [number, number] => [r.x + r.w * u, r.z + r.d * v]));
  return points.filter(([x, z]) => [...level.footprint, ...bays].some((q) => contains(q, x, z))).length * 2 >= points.length;
}

/**
 * The boxes of a storey's rooms, from the rectangles they were drawn with. Whoever stands in a room's air has to be in its box, beside a stair and
 * in a bay too. So a box grows for as long as it gains more of that air than it takes of the open, above all where people walk, and of wider
 * rooms: where two overlap, the narrower one counts.
 */
function aroundAir(l: HouseLevel, drawn: ReadonlyMap<HouseRoom, Rect>, airAt: House['airAt']): Map<HouseRoom, Rect> {
  const boxes = new Map(drawn), { footprint, partitions = [], knee } = l.spec;
  // What the rooms under a roof leave is too low to stand in.
  if (knee !== undefined) return boxes;
  const cuts = (start: 'x' | 'z', size: 'w' | 'd', k: 0 | 1): number[] => [...new Set([...[...footprint, ...drawn.values()].flatMap((r) => [r[start], r[start] + r[size]]), ...partitions.flatMap(({ from, to }) => [from[k]!, to[k]!])])].sort((p, q) => p - q), xs = cuts('x', 'w', 0), zs = cuts('z', 'd', 1);
  const cells = xs.slice(1).flatMap((x1, i) => zs.slice(1).map((z1, j) => {
    const rect: Rect = { x: xs[i]!, z: zs[j]!, w: x1 - xs[i]!, d: z1 - zs[j]! }, x = rect.x + rect.w / 2, z = rect.z + rect.d / 2, on = [...drawn].filter(([, r]) => contains(r, x, z)).map(([room]) => room), room = on.find((r) => r.indoor), inside = footprint.some((r) => contains(r, x, z));
    return { rect, x, z, area: rect.w * rect.d, left: inside && !room, room: room ?? (inside ? airAt(l.id, x, z) : null), walked: l.floor < 1.6 || on.length > 0 };
  }));
  for (const room of drawn.keys()) for (const own = cells.filter((c) => c.left && c.room === room); ;) {
    const box = boxes.get(room)!, choices = own.filter((c) => !contains(box, c.x, c.z)).map(({ rect: r }) => {
      const x = Math.min(box.x, r.x), z = Math.min(box.z, r.z), grown: Rect = { x, z, w: Math.max(box.x + box.w, r.x + r.w) - x, d: Math.max(box.z + box.d, r.z + r.d) - z };
      const taken = cells.filter((c) => contains(grown, c.x, c.z) && !contains(box, c.x, c.z)), share = (c: typeof cells[number]): number => (c.room === room ? 1 : !c.room ? (c.walked ? -1 : -0.3) : (boxes.get(c.room)?.w ?? 0) > grown.w ? -0.5 : 0);
      return { grown, worth: taken.reduce((sum, c) => sum + c.area * share(c), 0) };
    }).sort((p, q) => q.worth - p.worth);
    if (!choices[0] || choices[0].worth < 0.1) break;
    boxes.set(room, choices[0].grown);
  }
  return boxes;
}

export const contains = (r: Rect, x: number, z: number, slack = 0): boolean => x >= r.x - slack && x <= r.x + r.w + slack && z >= r.z - slack && z <= r.z + r.d + slack;

/** Kept here, so that planning a house's walls never needs its furniture. */
const hashOf = (text: string): number => [...text].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0, 0x811c9dc5);

export function createHouse(spec: FittedSpec, b: MeshBuilder): House {
  const ordered = [...spec.levels].sort((p, q) => p.y - q.y), rects = spec.levels.flatMap((l) => l.footprint), x0 = Math.min(...rects.map((r) => r.x)), z0 = Math.min(...rects.map((r) => r.z)), footprint: Rect = { x: x0, z: z0, w: Math.max(...rects.map((r) => r.x + r.w)) - x0, d: Math.max(...rects.map((r) => r.z + r.d)) - z0 };
  const palette = housePalette(spec), problems: string[] = [];
  const levels = spec.levels.map((l): HouseLevel => {
    const level: HouseLevel = { id: l.id, index: ordered.indexOf(l), spec: l, floor: l.y, ceiling: l.y + l.clear, top: l.y + l.height, rooms: [] };
    level.rooms = (l.rooms ?? []).map((room, i): HouseRoom => ({
      zone: `${l.id}.${i}`, name: room.name, spec: room, level, bounds: room.bounds, floor: l.y + (room.floorOffset ?? 0), ceiling: level.ceiling, palette: roomPalette(spec, palette, room), indoor: isIndoor(spec, l, room.bounds),
    }));
    return level;
  });
  const byId = new Map(levels.map((l) => [l.id, l])), level = (id: string): HouseLevel => byId.get(id) ?? levels[0]!;
  const roomAt = (id: string, x: number, z: number): HouseRoom | null => level(id).rooms.filter((r) => contains(r.bounds, x, z, 1e-6)).sort((p, q) => p.bounds.w * p.bounds.d - q.bounds.w * q.bounds.d)[0] ?? null;
  const covers = (l: HouseLevel, x: number, z: number, slack = 1e-6): boolean => l.spec.footprint.some((r) => contains(r, x, z, slack));
  const airAt = (id: string, x: number, z: number): HouseRoom | null => {
    const l = level(id), indoors = l.rooms.filter((r) => r.indoor), area = (r: HouseRoom): number => r.bounds.w * r.bounds.d, here = indoors.filter((r) => contains(r.bounds, x, z, 1e-6)).sort((p, q) => area(p) - area(q))[0];
    if (here) return here;
    const tall = levels.filter((o) => o.index === l.index - 1).flatMap((o) => o.rooms).find((r) => r.indoor && r.spec.ceiling?.kind === 'double' && contains(r.bounds, x, z, 1e-6));
    return tall ?? nearest(l, indoors, x, z);
  };
  const yardAt = (x: number, z: number): Zone => {
    const out: [Side, number][] = [['N', footprint.z - z], ['S', z - footprint.z - footprint.d], ['W', footprint.x - x], ['E', x - footprint.x - footprint.w]];
    return YARD[out.sort((p, q) => q[1] - p[1])[0]![0]];
  };
  // A room takes its light from its middle, so one drawn thinner than the wall it stands at reaches a pace out into the air before it.
  const lit = (l: HouseLevel, { x, z, w, d }: Rect): Rect => (Math.min(w, d) > 0.3 ? { x, z, w, d } : w < d ? { x: covers(l, x - 1, z + d / 2) ? x - 1 : x, z, w: w + 1, d } : { x, z: covers(l, x + w / 2, z - 1) ? z - 1 : z, w, d: d + 1 });
  // Plans may end a room a little short of the wall it stands at; it goes on to there.
  const upToWalls = (r: HouseRoom): Rect => {
    const { x, z, w, d } = r.bounds, past = (at: (out: number, t: number) => readonly [number, number]): number => {
      const far = [0.1, 0.3, 0.5, 0.7, 0.9].map((t) => { let out = 0; for (; out < 0.26; out += 0.02) { const [px, pz] = at(out + 0.02, t); if (!covers(r.level, px, pz) || airAt(r.level.id, px, pz) !== r) break; } return out; });
      return Math.max(Math.min(...far), ...far.filter((v) => v < 0.25));
    };
    if (!r.indoor) return r.bounds;
    const west = past((o, t) => [x - o, z + d * t]), east = past((o, t) => [x + w + o, z + d * t]), north = past((o, t) => [x + w * t, z - o]), south = past((o, t) => [x + w * t, z + d + o]);
    return { x: x - west, z: z - north, w: w + west + east, d: d + north + south };
  };
  const zones: PlanRoom[] = levels.flatMap((l) => {
    const drawn = new Map(l.rooms.map((r) => [r, lit(l, upToWalls(r))])), boxes = aroundAir(l, drawn, airAt), over = levels.find((o) => o.index === l.index + 1);
    return l.rooms.map((r): PlanRoom => {
      const { x, z, w, d } = boxes.get(r)!, middle = drawn.get(r)!, top = r.spec.ceiling?.kind === 'double' && over ? over.ceiling : r.ceiling;
      return { id: r.zone, name: r.name, indoor: r.indoor, ...(whoseIs(r.spec) && { whose: whoseIs(r.spec)! }), level: l.index, box: { min: [x, r.floor, z], max: [x + w, top, z + d] }, capture: [middle.x + middle.w / 2, r.floor + 1.55, middle.z + middle.d / 2] };
    });
  });
  for (const side of ['S', 'N', 'E', 'W'] as const) {
    const cx = footprint.x + footprint.w / 2, cz = footprint.z + footprint.d / 2, reach = 5, at: Vec3 = [side === 'E' ? footprint.x + footprint.w + reach : side === 'W' ? footprint.x - reach : cx, 1.7, side === 'S' ? footprint.z + footprint.d + reach : side === 'N' ? footprint.z - reach : cz];
    zones.push({ id: YARD[side], name: { N: 'North garden', S: 'South garden', E: 'East garden', W: 'West garden' }[side], indoor: false, level: 0, box: { min: [side === 'E' ? footprint.x + footprint.w : -90, -2, side === 'S' ? footprint.z + footprint.d : -90], max: [side === 'W' ? footprint.x : 90, 60, side === 'N' ? footprint.z : 90] }, capture: at });
  }
  const runs = levels.flatMap((l) => perimeter(l.spec.footprint).map((e): WallRun => ({ level: l, ...e }))), holes: WallHole[] = [];
  for (const l of levels) {
    const cut = (side: Side, at: number, w: number, edge: number | undefined, what: string): Pick<WallHole, 'run' | 'at' | 'w' | 'room' | 'yard'> | null => {
      const run = runAt(runs, l, side, at, edge);
      if (!run) { problems.push(`walls: no ${side} wall of ${l.id} at ${at} for a ${what}`); return null; }
      // Held off the corners.
      const from = Math.max(run.from + 0.12, at - w / 2), to = Math.min(run.to - 0.12, at + w / 2), middle = (from + to) / 2, inward = side === 'N' || side === 'W' ? 0.3 : -0.3, across = side === 'N' || side === 'S';
      return { run, at: middle, w: to - from, room: across ? airAt(l.id, middle, run.line + inward) : airAt(l.id, run.line + inward, middle), yard: across ? yardAt(middle, run.line - inward * 3) : yardAt(run.line - inward * 3, middle) };
    };
    for (const o of l.spec.openings ?? []) {
      const hole = cut(o.side, o.at, o.w, o.edgeZ, o.type), sill = o.sill ?? (o.type === 'window' ? 0.9 : 0);
      if (hole) holes.push({ kind: o.type, ...hole, sill: l.floor + sill, head: l.floor + sill + (o.h ?? 2.4) + (o.transom ?? 0), opening: o, entry: false, beyond: null });
    }
    for (const f of spec.features ?? []) if (f.type === 'bay' && f.level === l.id) {
      const hole = cut(f.side, f.at, f.w, undefined, 'bay');
      if (hole) holes.push({ kind: 'bay', ...hole, sill: l.floor, head: Math.min(l.ceiling, l.floor + (f.h ?? l.spec.clear)), bay: f, entry: false, beyond: null });
    }
  }
  // Heads stay below the ceilings behind them; a window hung higher comes down as a whole.
  for (const h of holes) {
    const { level: l } = h.run, kind = h.room?.spec.ceiling?.kind, [x, , z] = wallPoint(h.run, h.at, 0, -0.3), limit = kind === 'vault' || kind === 'glass' || kind === 'double' ? Infinity : Math.min(l.ceiling, wallTop(l, volumeAt(l, x, z))) - (h.kind === 'bay' ? 0 : 0.05), by = h.head - limit;
    if (by > 0) { h.head = limit; h.sill = Math.max(l.floor, h.sill - by); }
  }
  besidePartitions(holes);
  shareWalls(levels, holes, airAt);
  const { entry } = spec, front = holes.filter((o) => o.kind !== 'window' && o.kind !== 'garage' && o.run.level.id === entry.level && o.run.side === entry.side).sort((p, q) => Math.abs(p.at - entry.at) - Math.abs(q.at - entry.at))[0];
  if (front) front.entry = true;
  return {
    b, spec, palette, grade: Math.min(...levels.map((l) => l.floor)) < 0.15 ? -0.15 : 0, runs, holes, levels, rooms: levels.flatMap((l) => l.rooms), footprint, level, roomAt, airAt, yardAt, random: (name) => seeded(hashOf(`${spec.id}:${name}`)),
    zoneAt: (id, x, z) => {
      const l = level(id), beside = [l, ...levels.filter((o) => o !== l && Math.min(o.ceiling, l.ceiling) - Math.max(o.floor, l.floor) > 1)].find((o) => covers(o, x, z, WALL_OUT));
      return (roomAt(id, x, z) ?? (beside ? airAt(beside.id, x, z) : null))?.zone ?? yardAt(x, z);
    },
    covers: (id, x, z) => covers(level(id), x, z),
    problem: (message) => { problems.push(message); }, zones, openings: [], leaves: [], luminaires: [], glazing: [], walkable: [], waters: [], plants: [], grass: [], items: [], anchors: [], staged: {}, neighbours: [], models: [], cuts: [], problems,
  };
}

export const white: Surface = { finish: 'paint', color: '#f4f2ec' };
