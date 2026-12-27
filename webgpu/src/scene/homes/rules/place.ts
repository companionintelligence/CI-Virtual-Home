import { entry as meets, WalkSpace } from '../../../navigation/WalkSpace';
import type { Aabb, Vec2, Vec3 } from '../../geometry/MeshBuilder';
import type { House } from '../../house/context';
import { createGround } from '../../terrain';
import { light } from '../../../navigation/Site';
import { planStairs, riserOf, runOf } from '../../house/stairs/plan';
import type { Partition } from '../../house/types';
import { LANDABLE, type GroundPlan, type HomePlan, type PlanItem, type PlanRoom, type Plant, type WaterPlan } from './sources';
import type { Rect, Side } from '../../schema/HomeSpec';
import type { People } from './people';
import { IS } from './things';
import { usesOf, type Use } from './uses';

/** Something that stands, hangs or lies in a room. `ahead` is the way it faces. */
export interface Thing { type: string; at: Vec2; y: number; w: number; h: number; d: number; turn: number; ahead: Vec2; room: Room | null; /** It belongs to somebody by name: the design names it for the stories. */ own: boolean }
/** What one sees from a window: open water, a valley, the garden, the street, or a wall that stands near. `far` is how far in metres, 60 at most. */
export interface Outlook { what: 'water' | 'valley' | 'garden' | 'street' | 'wall'; far: number }
export interface Pane { at: Vec2; side: Side; out: Vec2; w: number; h: number; /** Above the floor of its room. */ sill: number; head: number; area: number; room: Room; /** A door as well. */ door: boolean; see: Outlook }
/** A way from a room to another, or to the open. */
export interface Link { rooms: readonly [Room, Room | null]; at: Vec2; w: number; /** A door that can be shut, a doorway without one, or no wall at all. */ kind: 'door' | 'gap' | 'open'; /** Out of the house: its side. */ out: Side | null; /** The house's front door. */ front: boolean }
export interface Room {
  id: string; name: string; level: number; uses: ReadonlySet<Use>; /** What it is first of all. */ use: Use; rect: Rect; /** Square metres that no smaller room takes from it. */ area: number; wide: number; long: number; floor: number; high: number;
  things: Thing[]; panes: Pane[]; links: Link[]; /** Not the household's: a neighbor's or everybody's. */ foreign: boolean;
  /** The room that a niche or a bay without use of its own belongs to. */ niche: Room | null;
}
export interface Stair { from: number; to: number; foot: Room | null; head: Room | null; footAt: Vec2; headAt: Vec2; w: number; rise: number; run: number; /** Degrees. */ steep: number; risers: number; winding: boolean; straight: boolean; trouble: number; boxes: readonly Rect[] }
export interface Storey { level: number; name: string; floor: number; high: number }

/** A home or an office as its rules read it: planned like the site plans it, and measured. */
export interface Place {
  id: string; name: string; office: boolean; /** A flat in a building with others. */ flat: boolean; people: People;
  storeys: readonly Storey[]; /** Indoors, the household's own. */ rooms: readonly Room[]; /** With the neighbors' and the shared ones. */ all: readonly Room[]; /** Terraces, porches and balconies that are listed as rooms. */ open: readonly PlanRoom[];
  links: readonly Link[]; panes: readonly Pane[]; things: readonly Thing[]; stairs: readonly Stair[]; outside: readonly Thing[]; plants: readonly Plant[]; waters: readonly WaterPlan[]; ground: GroundPlan;
  /** Where one comes in: the front door of the house, and the first room that is the household's own. */ front: Link | null; entry: Room | null;
  street: Side | null; /** The sides of the lot worth looking at: water or a valley, or else the garden; none for a flat in a town. */ best: ReadonlySet<Side>; /** Whether that is more than a garden. */ prospect: 'water' | 'valley' | null;
  area: number; bounds: Rect; walk: Walk; house: House | null; plan: Pick<HomePlan, 'colliders' | 'walkable'>;
  roomAt(level: number, x: number, z: number): Room | null;
}

export const OUTWARD: Readonly<Record<Side, Vec2>> = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] };
export const OPPOSITE: Readonly<Record<Side, Side>> = { N: 'S', S: 'N', E: 'W', W: 'E' };
export const SIDES: readonly Side[] = ['N', 'E', 'S', 'W'];
export const COMPASS: Readonly<Record<Side, string>> = { N: 'north', E: 'east', S: 'south', W: 'west' };
export const apart = (a: Vec2, b: Vec2): number => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const middle = (r: Rect): Vec2 => [r.x + r.w / 2, r.z + r.d / 2];
export const holds = (r: Rect, [x, z]: Vec2, by = 0): boolean => x > r.x - by && x < r.x + r.w + by && z > r.z - by && z < r.z + r.d + by;
export const sum = (list: Iterable<number>): number => { let s = 0; for (const v of list) s += v; return s; };
/** Metres between a point and a rectangle. */
export const beside = (r: Rect, [x, z]: Vec2): number => Math.hypot(Math.max(r.x - x, 0, x - r.x - r.w), Math.max(r.z - z, 0, z - r.z - r.d));
/** The ground a thing covers, upright to the walls. */
export function boxOf({ at: [x, z], w, d, turn }: Pick<Thing, 'at' | 'w' | 'd' | 'turn'>): Rect {
  const a = turn * Math.PI / 180, s = Math.abs(Math.sin(a)), c = Math.abs(Math.cos(a)), bw = w * c + d * s, bd = w * s + d * c;
  return { x: x - bw / 2, z: z - bd / 2, w: bw, d: bd };
}
const pointIn = (ring: readonly Vec2[], x: number, z: number): boolean => { let odd = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [ax, az] = ring[i]!, [bx, bz] = ring[j]!; if (az > z !== bz > z && x < (bx - ax) * (z - az) / (bz - az) + ax) odd = !odd; } return odd; };

/** Ways on foot through a place, and what stands between two points. */
export class Walk {
  private readonly spaces: [WalkSpace?, WalkSpace?] = [];
  constructor(private readonly plan: Pick<HomePlan, 'colliders' | 'walkable' | 'waters' | 'items' | 'ground'>, private readonly lot: Rect, private readonly tall: readonly Aabb[]) {}
  /** `aside`: chairs and plants may be pushed out of the way, as visitors of the site do. */
  private on(aside = false): WalkSpace {
    // The street and the neighbors' lots would only take time.
    const { x, z, w, d } = this.lot, clip = (r: Rect): Rect => { const x0 = Math.max(r.x, x - 3), z0 = Math.max(r.z, z - 3); return { x: x0, z: z0, w: Math.min(r.x + r.w, x + w + 3) - x0, d: Math.min(r.z + r.d, z + d + 3) - z0 }; };
    const colliders = this.plan.colliders.filter((c) => c.max[0] > x - 3 && c.min[0] < x + w + 3 && c.max[2] > z - 3 && c.min[2] < z + d + 3);
    return this.spaces[+aside] ??= new WalkSpace({ colliders, ...(this.plan.ground.kind === 'lot' && this.plan.ground.land && { land: createGround(this.plan.ground) }), ...(aside && { light: light({ items: this.plan.items, colliders }) }), waters: this.plan.waters, walkable: this.plan.walkable.map((f) => (f.rise ? f : { ...f, rect: clip(f.rect) })).filter((f) => f.rect.w > 0 && f.rect.d > 0) });
  }
  /** The way between two places as points a hand's breadth apart, or null where there is none. Its ends are where one can stand nearest to them. */
  way(from: Vec3, to: Vec3, within = 1.6): Vec3[] | null { return this.free(from, to, within) ?? this.free(from, to, within, true); }
  /** The same with nothing pushed aside, or with it. */
  free(from: Vec3, to: Vec3, within = 1.6, aside = false): Vec3[] | null {
    const { grid } = this.on(aside), a = grid.nearest(from, within), b = grid.nearest(to, within, a ?? undefined);
    if (!a || !b) return null;
    const path = grid.path(a, b);
    return path && path.flatMap((p, i): Vec3[] => { const q = path[i + 1]; if (!q) return [p]; const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[2] - p[2]) / 0.15)); return Array.from({ length: n }, (_, k): Vec3 => [p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n, p[2] + (q[2] - p[2]) * k / n]); });
  }
  /** Half the room there is around a place, up to `most`. */
  room([x, y, z]: Vec3, most = 0.6): number { for (let r = 0.26; r < most; r += 0.04) if (this.on().blocked(x, z, y, r)) return r - 0.04; return most; }
  /** The free floor from side to side across a way that leads in a direction, `most` metres on each side at the farthest. */
  across([x, y, z]: Vec3, [dx, dz]: Vec2, most = 0.6): number { return sum([1, -1].map((side) => { for (let t = 0.05; t < most; t += 0.05) if (this.on().blocked(x - dz * t * side, z + dx * t * side, y, 0.04)) return t; return most; })); }
  /** Metres along a level ray to the first thing taller than its own height. */
  far(from: Vec3, dir: Vec2, most = 60): number { let near = most; const d: Vec3 = [dir[0], 0, dir[1]]; for (const c of this.tall) near = Math.min(near, meets(c, from, d)); return near; }
  sees(from: Vec3, to: Vec2): boolean { const run = Math.hypot(to[0] - from[0], to[1] - from[2]); return run < 0.05 || this.far(from, [(to[0] - from[0]) / run, (to[1] - from[2]) / run], run) >= run - 0.45; }
}
export const lengthOf = (way: readonly Vec3[]): number => sum(way.slice(1).map((p, i) => Math.hypot(p[0] - way[i]![0], p[1] - way[i]![1], p[2] - way[i]![2])));
/** The rooms a way leads through, in order, each once, with the metres walked in it. */
export function roomsOn(place: Place, way: readonly Vec3[]): Map<Room, number> {
  const out = new Map<Room, number>();
  way.forEach(([x, y, z], i) => { const room = place.all.filter((r) => y > r.floor - 0.5 && y < r.floor + r.high - 0.8 && holds(r.rect, [x, z], 0.02)).sort((p, q) => p.area - q.area)[0]; if (room) out.set(room, (out.get(room) ?? 0) + (i > 0 ? Math.hypot(x - way[i - 1]![0], z - way[i - 1]![2]) : 0)); });
  return out;
}

/** What the rules read of a plan. */
export type Planned = Pick<HomePlan, 'id' | 'name' | 'rooms' | 'openings' | 'glazing' | 'colliders' | 'walkable' | 'waters' | 'plants' | 'ground' | 'items' | 'neighbours'>;
export interface Source { plan: Planned; house: House | null; people: People; office: boolean }

/** Measures a planned place. */
export function readPlace({ plan, house, people, office }: Source): Place {
  const { ground } = plan, waters = [...plan.waters.filter((w) => LANDABLE.has(w.kind)), ...(ground.kind === 'lot' ? ground.cuts.filter((c) => c.water) : [])], levels = [...new Set(plan.rooms.filter((r) => r.indoor).map((r) => r.level))].sort((a, b) => a - b);
  const street: Side | null = ground.kind === 'lot' ? ground.street : 'N', lot: Rect = ground.kind === 'lot' ? { x: -ground.w / 2, z: -ground.d / 2, w: ground.w, d: ground.d } : ground.plot;
  const airy = new Map<string, string>(), rectOf = ({ box: { min, max } }: PlanRoom): Rect => ({ x: min[0], z: min[2], w: max[0] - min[0], d: max[2] - min[2] }), size = (r: Rect): number => r.w * r.d, indoors = plan.rooms.filter((r) => r.indoor && !airOver(r));
  // Of a gallery that looks into a tall room only what has a floor counts.
  function floorOf(r: PlanRoom): Rect {
    let { x, z, w, d } = rectOf(r);
    for (const v of house?.levels.find((l) => l.index === r.level)?.spec.voids ?? []) {
      if (v.x > x + w - 0.05 || v.x + v.w < x + 0.05 || v.z > z + d - 0.05 || v.z + v.d < z + 0.05) continue;
      if (v.x < x + 0.05 && v.x + v.w > x + w - 0.05) { if (v.z < z + 0.05 && v.z + v.d < z + d - 0.8) { d = z + d - v.z - v.d; z = v.z + v.d; } else if (v.z + v.d > z + d - 0.05 && v.z > z + 0.8) d = v.z - z; }
      else if (v.z < z + 0.05 && v.z + v.d > z + d - 0.05) { if (v.x < x + 0.05 && v.x + v.w < x + w - 0.8) { w = x + w - v.x - v.w; x = v.x + v.w; } else if (v.x + v.w > x + w - 0.05 && v.x > x + 0.8) w = v.x - x; }
    }
    return { x, z, w, d };
  }
  // A room that is nothing but the air over a tall one below is no room of its own: its windows light the one below.
  function airOver(r: PlanRoom): boolean {
    const { min, max } = r.box, level = house?.levels.find((l) => l.index === r.level), open = sum((level?.spec.voids ?? []).map((v) => Math.max(0, Math.min(v.x + v.w, max[0]) - Math.max(v.x, min[0])) * Math.max(0, Math.min(v.z + v.d, max[2]) - Math.max(v.z, min[2]))));
    if (open < 0.85 * (max[0] - min[0]) * (max[2] - min[2])) return false;
    const x = (min[0] + max[0]) / 2, z = (min[2] + max[2]) / 2, below = plan.rooms.filter((o) => o.indoor && o.level < r.level && holds(rectOf(o), [x, z], 0)).sort((p, q) => q.level - p.level)[0];
    if (below) airy.set(r.id, below.id);
    return !!below;
  }
  const all: Room[] = indoors.map((r): Room => {
    const rect = floorOf(r), inner = indoors.filter((o) => o !== r && o.level === r.level && size(rectOf(o)) < size(rect)).map(rectOf), taken = inner.map((o) => Math.max(0, Math.min(o.x + o.w, rect.x + rect.w) - Math.max(o.x, rect.x)) * Math.max(0, Math.min(o.z + o.d, rect.z + rect.d) - Math.max(o.z, rect.z)));
    return { id: r.id, name: r.name, level: r.level, uses: new Set(), use: 'other', rect, area: Math.max(0.5, size(rect) - sum(taken)), wide: Math.min(rect.w, rect.d), long: Math.max(rect.w, rect.d), floor: r.box.min[1], high: r.box.max[1] - r.box.min[1], things: [], panes: [], links: [], foreign: !!r.whose || (office && /neighbou?r/i.test(r.name)), niche: null };
  });
  const byId = new Map(all.map((r) => [r.id, r])), roomAt = (level: number, x: number, z: number): Room | null => all.filter((r) => r.level === level && holds(r.rect, [x, z], 0.01)).sort((p, q) => size(p.rect) - size(q.rect))[0] ?? null;
  // What the stories of a design are told at, except the Core, which is in every home.
  const told = (house?.spec.places ?? []).filter((q) => q.id !== 'companion-core').map((q) => [q.at[0], q.at[1], q.room] as const);
  const things = plan.items.map((i: PlanItem): Thing => { const a = i.turn * Math.PI / 180, room = byId.get(i.zone) ?? null; return { type: i.type, at: [i.at[0], i.at[2]], y: i.at[1] - (room?.floor ?? 0), w: i.size[0], h: i.size[1], d: i.size[2], turn: i.turn, ahead: [Math.sin(a), Math.cos(a)], room, own: told.some((t) => Math.hypot(t[0] - i.at[0], t[1] - i.at[2]) < 0.2 && room?.name === t[2]) }; });
  for (const f of house?.spec.features ?? []) if (f.type === 'fireplace') { const l = house!.levels.find((o) => o.id === f.level), room = l ? roomAt(l.index, f.at[0], f.at[1]) : null; if (room) things.push({ type: 'fireplace', at: [f.at[0], f.at[1]], y: 0, w: f.w ?? 1.4, h: 1.2, d: 0.4, turn: f.rot ?? 0, ahead: [Math.sin((f.rot ?? 0) * Math.PI / 180), Math.cos((f.rot ?? 0) * Math.PI / 180)], room, own: false }); }
  for (const t of things) t.room?.things.push(t);
  const programs = new Map(house?.rooms.map((r) => [r.zone, r.spec.program]) ?? []);
  for (const r of all) { const { uses, use } = usesOf(r.name, programs.get(r.id), r.things.map((t) => t.type)); Object.assign(r, { uses, use }); }

  const links = linksOf({ ...plan, openings: plan.openings.filter((o) => !o.rooms.some((r) => airy.has(r))) }, house, byId);
  for (const l of links) { l.rooms[0].links.push(l); if (l.rooms[1] && l.rooms[1] !== l.rooms[0]) l.rooms[1].links.push(l); }
  const tall = [...plan.colliders, ...plan.neighbours ?? []].filter((c) => c.max[1] - c.min[1] > 0.05), walk = new Walk(plan, lot, tall);
  const country = ground.kind === 'lot' ? ground.land?.country : { opens: 180, kind: 'bluff' as const, water: 'sea' as const };
  const panes = plan.glazing.flatMap((g): Pane[] => {
    const room = byId.get(airy.get(g.zone) ?? g.zone);
    if (!room) return [];
    const [ox, , oz] = g.outward, side: Side = Math.abs(ox) > Math.abs(oz) ? (ox > 0 ? 'E' : 'W') : oz > 0 ? 'S' : 'N', at: Vec2 = [g.center[0], g.center[2]], sill = g.center[1] - g.height / 2 - room.floor;
    return [{ at, side, out: [ox, oz], w: g.width, h: g.height, sill, head: sill + g.height, area: g.width * g.height, room, door: links.some((l) => l.out && l.rooms[0] === room && apart(l.at, at) < 0.5), see: outlook([g.center[0], Math.max(g.center[1], room.floor + 1.3), g.center[2]], [ox, oz], side, { walk, waters, street, country }) }];
  });
  for (const p of panes) p.room.panes.push(p);
  for (const r of all) r.niche = nicheOf(r);
  for (const r of all) if (r.niche) r.niche.panes.push(...r.panes);

  const wet = SIDES.filter((s) => panes.some((p) => p.side === s && p.see.what === 'water')), listed = house?.spec.lot.water, sides = typeof listed === 'object' ? listed.sides ?? ['N'] : listed ? ['N' as const] : ground.kind === 'hillside' ? ['S' as const] : [];
  // A flat looks at the street or the square; what lies behind the building is a yard.
  const flat = all.some((r) => r.foreign);
  const open = country?.opens === undefined || country.kind === 'plain' ? [] : SIDES.filter((s) => Math.cos((country.opens! - { N: 0, E: 90, S: 180, W: 270 }[s]) * Math.PI / 180) > 0.6);
  const prospect = sides.length > 0 || wet.length > 0 ? 'water' : open.length > 0 ? 'valley' : null, best = new Set<Side>(prospect === 'water' ? (sides.length > 0 ? sides : wet) : prospect === 'valley' ? open : street && !flat ? [OPPOSITE[street]] : []);
  const own = all.filter((r) => !r.foreign), front = frontOf(links, street), stairs = stairsOf(house, roomAt), xs = own.flatMap((r) => [r.rect.x, r.rect.x + r.rect.w]), zs = own.flatMap((r) => [r.rect.z, r.rect.z + r.rect.d]);
  const place: Place = {
    id: plan.id, name: plan.name, office, flat, people, all, rooms: own, open: plan.rooms.filter((r) => !r.indoor && !/^yard-|^court$/.test(r.id)), links, panes: panes.filter((p) => !p.room.foreign), things: things.filter((t) => t.room && !t.room.foreign), outside: things.filter((t) => !t.room), stairs, plants: plan.plants, waters: plan.waters, ground,
    storeys: levels.filter((l) => own.some((r) => r.level === l)).map((level) => { const l = house?.levels.find((o) => o.index === level); return { level, name: l?.spec.name ?? `storey ${level + 1}`, floor: Math.min(...own.filter((r) => r.level === level).map((r) => r.floor)), high: l ? l.ceiling - l.floor : Math.max(...own.filter((r) => r.level === level).map((r) => r.high)) }; }),
    front, entry: null, street, best, prospect, area: sum(own.map((r) => r.area)), bounds: { x: Math.min(...xs), z: Math.min(...zs), w: Math.max(...xs) - Math.min(...xs), d: Math.max(...zs) - Math.min(...zs) }, walk, house, plan, roomAt,
  };
  place.entry = firstOwn(place);
  return place;
}

/** The door that people come in by: the one the file calls the entrance, unless that lies at the back and another leads from the street into a hall. */
function frontOf(links: readonly Link[], street: Side | null): Link | null {
  const told = links.find((l) => l.front) ?? null, better = told && street && told.out !== street ? links.find((l) => l.out === street && l.rooms[0].use === 'entry' && l.rooms[0].level === told.rooms[0].level && l.w < 2.2) : undefined;
  if (!better) return told;
  told!.front = false; better.front = true;
  return better;
}
/** A bay, a nook or a window seat: small, open to one room for most of its length, with no way on and no pipes. */
function nicheOf(r: Room): Room | null {
  const ways = r.links.filter((l) => l.rooms[1]), wide = ways.filter((l) => l.kind === 'open' && l.w > r.long * 0.55), next = wide[0] && other(wide[0], r);
  return next && (r.area < 7 || r.area < next.area * 0.35) && next.area > r.area && ways.every((l) => other(l, r) === next) && !r.things.some((t) => IS.toilet.test(t.type) || IS.bed.test(t.type) || IS.counter.test(t.type)) && !r.links.some((l) => l.front) ? next : null;
}
export const other = (l: Link, r: Room): Room | null => (l.rooms[0] === r ? l.rooms[1] : l.rooms[0]);

/** Every way from room to room and into the open, with what can be shut in it. */
function linksOf(plan: Planned, house: House | null, byId: ReadonlyMap<string, Room>): Link[] {
  const front = house?.holes.find((h) => h.entry), out: Link[] = [];
  for (const { rooms: [a, b], center: [x, , z], normal, halfWidth } of plan.openings) {
    const inner = [byId.get(a), byId.get(b)].filter((r) => r !== undefined), at: Vec2 = [x, z];
    if (inner.length === 0) continue;
    if (inner.length === 1) {
      const sign = byId.has(a) ? 1 : -1, nx = normal[0] * sign, nz = normal[2] * sign, side: Side = Math.abs(nx) > Math.abs(nz) ? (nx > 0 ? 'E' : 'W') : nz > 0 ? 'S' : 'N';
      out.push({ rooms: [inner[0]!, null], at, w: halfWidth * 2, kind: 'door', out: side, front: front ? front.run.side === side && Math.abs((side === 'N' || side === 'S' ? x : z) - front.at) < 0.4 && Math.abs(front.sill - inner[0]!.floor) < 0.6 : false });
      continue;
    }
    const level = house?.levels.find((l) => l.index === inner[0]!.level), wall: Partition | undefined = level?.spec.partitions?.find((p) => on(p, at)), w = halfWidth * 2, style = wall?.style ?? 'solid';
    // Without a file to ask, a narrow way is a door.
    const kind: Link['kind'] = !house ? (w < 1.3 ? 'door' : 'gap') : !wall || !hasDoor(wall, at) ? 'open' : (style === 'solid' || style === 'glass') && (wall.doorSlides || wall.doorStyle ? wall.doorStyle !== 'cased' && wall.doorStyle !== 'none' : w <= 1.1) ? 'door' : 'gap';
    out.push({ rooms: [inner[0]!, inner[1]!], at, w, kind, out: null, front: false });
  }
  return out;
}
const on = ({ from: [ax, az], to: [bx, bz] }: Partition, [x, z]: Vec2): boolean => (Math.abs(ax - bx) < Math.abs(az - bz) ? Math.abs(x - (ax + bx) / 2) < 0.12 && z > Math.min(az, bz) - 0.05 && z < Math.max(az, bz) + 0.05 : Math.abs(z - (az + bz) / 2) < 0.12 && x > Math.min(ax, bx) - 0.05 && x < Math.max(ax, bx) + 0.05);
const hasDoor = (p: Partition, at: Vec2): boolean => { const run = Math.hypot(p.to[0] - p.from[0], p.to[1] - p.from[1]) || 1, u = ((at[0] - p.from[0]) * (p.to[0] - p.from[0]) + (at[1] - p.from[1]) * (p.to[1] - p.from[1])) / run; return [...(typeof p.door === 'number' ? [p.door] : []), ...(p.doors ?? []).map((d) => d.at)].some((d) => Math.abs(d - u) < 0.25); };

/** What lies before a window: five rays as far as something taller than the eye. */
function outlook(from: Vec3, out: Vec2, side: Side, { walk, waters, street, country }: { walk: Walk; waters: readonly { outline: readonly Vec2[]; holes?: readonly Vec2[][] }[]; street: Side | null; country: { opens?: number; kind: string; water?: string } | undefined }): Outlook {
  const start: Vec3 = [from[0] + out[0] * 0.45, from[1], from[2] + out[1] * 0.45], turned = (deg: number): Vec2 => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [out[0] * c - out[1] * s, out[0] * s + out[1] * c]; };
  const rays = [-35, -18, 0, 18, 35].map((deg) => { const dir = turned(deg); return { dir, far: walk.far(start, dir) }; }), far = [...rays].sort((a, b) => a.far - b.far)[2]!.far;
  const wet = rays.filter(({ dir, far: f }) => { for (let t = 1; t < f; t += 1) if (waters.some((w) => pointIn(w.outline, start[0] + dir[0] * t, start[2] + dir[1] * t) && !(w.holes ?? []).some((h) => pointIn(h, start[0] + dir[0] * t, start[2] + dir[1] * t)))) return true; return false; }).length;
  if (wet >= 2) return { what: 'water', far };
  if (far < 5) return { what: 'wall', far };
  const opens = country?.opens, toward = opens !== undefined && country!.kind !== 'plain' && out[0] * Math.sin(opens * Math.PI / 180) - out[1] * Math.cos(opens * Math.PI / 180) > 0.6;
  if (toward && far > 20) return { what: country!.water && country!.water !== 'none' ? 'water' : 'valley', far };
  return { what: side === street ? 'street' : 'garden', far };
}

function stairsOf(house: House | null, roomAt: Place['roomAt']): Stair[] {
  if (!house) return [];
  return planStairs(house).map((s): Stair => {
    const { foot, head, winding, flights, landings } = s, step = (p: typeof foot, out: number): Vec2 => { const a = p.rot * Math.PI / 180; return [p.at[0] + Math.sin(a) * out, p.at[1] + Math.cos(a) * out]; }, footAt = step(foot, -0.45), headAt = step(head, 0.45), first = flights[0];
    const run = sum(flights.map(runOf)), going = first?.going ?? 0.24, riser = first ? riserOf(first) : winding ? riserOf(winding) : 0.18;
    return { from: s.from.index, to: s.to.index, foot: roomAt(s.from.index, ...footAt), head: roomAt(s.to.index, ...headAt), footAt, headAt, w: first?.w ?? (winding ? winding.radius : 0.8), rise: s.top - s.base, run, steep: Math.atan2(riser, going) * 180 / Math.PI, risers: sum(flights.map((f) => f.risers)) + (winding?.risers ?? 0), winding: !!winding, straight: flights.length === 1 && landings.length === 0, trouble: s.trouble, boxes: s.opening };
  });
}

/** Rooms that one can come to from others, on foot and by the stairs. `without` are shut. */
export function reached(place: Pick<Place, 'stairs'>, from: Iterable<Room>, without: ReadonlySet<Room> = new Set()): Set<Room> {
  const seen = new Set([...from].filter((r) => !without.has(r))), queue = [...seen], go = (r: Room | null): void => { if (r && !seen.has(r) && !without.has(r)) { seen.add(r); queue.push(r); } };
  for (let r = queue.shift(); r; r = queue.shift()) { for (const l of r.links) go(other(l, r)); for (const s of place.stairs) if (s.foot === r) go(s.head); else if (s.head === r) go(s.foot); }
  return seen;
}
/** The household's own first room behind the front door; in a building with others that is their own door upstairs. */
function firstOwn(place: Place): Room | null {
  const start = place.front?.rooms[0] ?? place.rooms.find((r) => r.uses.has('entry')) ?? null;
  if (!start || !start.foreign) return start;
  const seen = new Set([start]), queue = [start];
  for (let r = queue.shift(); r; r = queue.shift()) { if (!r.foreign) return r; for (const n of [...r.links.map((l) => other(l, r!)), ...place.stairs.flatMap((s) => (s.foot === r ? [s.head] : s.head === r ? [s.foot] : []))]) if (n && !seen.has(n)) { seen.add(n); queue.push(n); } }
  return place.rooms.find((r) => r.uses.has('entry')) ?? null;
}
