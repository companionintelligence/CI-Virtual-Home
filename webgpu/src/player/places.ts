import type { Aabb, Vec2, Vec3, Zone } from '../scene/geometry/MeshBuilder';
import type { FittedSpec } from '../scene/house/metric';
import type { SiteItem } from '../scene/house/types';
import { landHeight } from '../scene/landscape/land';
import { speciesFor, speciesInfo } from '../scene/foliage/species';
import type { HomePlan, PlanItem, Staged } from '../scene/plan';
import type { Side } from '../scene/schema/HomeSpec';
import { HomeSpecError } from '../scene/schema/HomeSpecError';
import type { AnchorLeaf, AnchorRef, Beat } from './story';

/** A piece of a home that a story can be told at. */
export interface StoryPlace {
  /** What it is in the house file, or `core`, `front-door`, `street` or `room`. */ type: string;
  /** The room it is in; null on the lot. */ zone: Zone | null; room: string | null; /** Index of its storey. */ level: number; /** In the open air, on the lot or on a balcony. */ outdoors: boolean;
  box: Aabb; /** The way it faces, in plan. */ facing: readonly [number, number] | null;
  /** What one looks at there, when that is not simply the box: the table on a terrace, the desk around the Core. */ look?: Aabb;
  /** The thing meant, when more than that is looked at. */ body?: Aabb;
  /** What was put there for a stop, and what each of them lies on. */ things?: readonly { readonly box: Aabb; readonly on?: Aabb }[];
  /** The plan itself calls it by the name of the role, so nothing else is meant. */ named?: true;
}

/** Which pieces answer to a role in the stories, and which rooms are which: content/story/roles.json. */
export interface RoleTable {
  items: Record<string, string[]>; siteItems: Record<string, string[]>; zones: Record<string, string[]>; zoneRooms: Record<string, string>;
  rooms: Record<string, { kinds?: string[]; names?: string }>; kindNames: Record<string, string>; home: Record<string, string[]>;
}

const OUT: Record<Side, readonly [number, number]> = { N: [0, -1], S: [0, 1], W: [-1, 0], E: [1, 0] };
/** Heights of things on the lot whose file gives none, and the size of those that only have a point. */
const TALL: Record<string, number> = { deck: 0.3, patio: 0.1, terrace: 0.1, porch: 0.4, pool: 0.1, pond: 0.1, driveway: 0.05, hottub: 0.8, bench: 0.9, loungers: 0.9, 'lounger-set': 0.9, firepit: 0.5, gazebo: 2.6, bed: 0.6, planter: 0.8, flowers: 0.4, 'garden-beds': 0.6, greenhouse: 2.2, monkeybars: 2, shrub: 1, bicycle: 1 };
const WIDE: Record<string, readonly [number, number]> = { loungers: [2.2, 1], 'lounger-set': [2.4, 2], bench: [1.4, 0.5], firepit: [1.6, 1.6], hottub: [2.4, 2.4], monkeybars: [2.4, 1.8], 'garden-beds': [3, 1.2], bicycle: [1.7, 0.6] };
/** A driveway is told at a stretch of it, not at all of it; so is a bed, and what stands on a terrace. */
const REACH = 6, STRETCH = 4.2;
/** Level ground, where one looks at what stands on it. */
const FLAT = /^(deck|patio|terrace|porch|driveway|drive|pool|pond|turf)$/;
/** What stands in the open but tells nothing of a place. */
const PLAIN = /column|sconce|lamp|lantern|curtain|mailbox/;
/** The parts of the lot around a home, as zones. */
const YARD = /^yard-/;
/** What is looked at together with the Core, in metres: wide enough for the edge of its screen, and no more of the desk. */
const CORE_LOOK: Vec3 = [0.46, 0.3, 0.3];

/** Height of the ground at a point of the lot. */
type Land = (x: number, z: number) => number;
const facingOf = (turn: number): readonly [number, number] => [Math.sin(turn * Math.PI / 180), Math.cos(turn * Math.PI / 180)];
const box = (x: number, z: number, w: number, d: number, y: number, h: number): Aabb => ({ min: [x - w / 2, y, z - d / 2], max: [x + w / 2, y + h, z + d / 2] });
/** The upright box around a piece that is turned. */
function turned([x, y, z]: Vec3, [w, h, d]: Vec3, turn: number): Aabb {
  const c = Math.abs(Math.cos(turn * Math.PI / 180)), s = Math.abs(Math.sin(turn * Math.PI / 180));
  return box(x, z, w * c + d * s, w * s + d * c, y, h);
}

/** Every place of a house that a story may name. `problems`: what could not be built, for whoever has to find out why the Core is missing. */
export function storyPlaces(spec: FittedSpec, plan: HomePlan, problems: readonly string[] = []): StoryPlace[] {
  const rooms = new Map(plan.rooms.map((r) => [r.id, r])), lot = plan.ground.kind === 'lot' ? plan.ground : null, land: Land = lot ? landHeight(lot) : () => 0, out: StoryPlace[] = [];
  // What a story brings along does not change what stood there before.
  const brought = Object.values(plan.staged ?? {}).flat(), isBrought = (p: PlanItem): boolean => brought.some((s) => s.type === p.type && within(s.box, p.at[0], p.at[2]));
  for (const r of plan.rooms) if (r.indoor) out.push({ type: 'room', zone: r.id, room: r.name, level: r.level, outdoors: false, box: { min: r.box.min, max: [r.box.max[0], Math.min(r.box.max[1], r.box.min[1] + 1.4), r.box.max[2]] }, facing: null });
  for (const level of spec.levels) (level.rooms ?? []).forEach((room, i) => {
    const zone = `${level.id}.${i}`, at = rooms.get(zone), left = plan.items.filter((p) => p.zone === zone && !isBrought(p)), stands = new Map<unknown, PlanItem>();
    if (!at) return;
    const listed = (room.items ?? []).flatMap((item) => (typeof item.type === 'string' && Array.isArray(item.at) ? [{ item, type: item.type, at: item.at as [number, number] }] : []));
    // Each is the piece of its kind that stands nearest to where the file has it; for one that was moved farther than usual, that is one of those left over.
    for (const most of [NEAR, Infinity]) for (const { item, type, at: [x, z] } of listed) {
      const it = stands.has(item) ? undefined : nearest(left.filter((p) => p.type === type), x, z, most);
      if (it) { stands.set(item, it); left.splice(left.indexOf(it), 1); }
    }
    for (const { item, type, at: [x, z] } of listed) {
      const own = stands.get(item), turn = own?.turn ?? (typeof item.rot === 'number' ? item.rot : 0);
      out.push({ type, zone, room: room.name, level: at.level, outdoors: !at.indoor, box: own ? turned(own.at, own.size, turn) : turned([x, at.box.min[1], z], [1.2, 0.9, 0.9], turn), facing: facingOf(turn) });
    }
  });
  // The points a design names for its stories. One that lies in the garden belongs to no room, as everything else out there.
  for (const [i, { id }] of (spec.places ?? []).entries()) {
    // One id may name a point in several rooms: what it stands for is carried about.
    const nth = spec.places!.slice(0, i).filter((p) => p.id === id).length, a = plan.anchors.filter((p) => p.id === id)[nth], at = a && rooms.get(a.zone), room = at && !YARD.test(at.id) ? at : null;
    if (a && at) out.push({ type: id, named: true, zone: room?.id ?? null, room: room?.name ?? null, level: room?.level ?? 0, outdoors: !at.indoor, box: box(a.at[0], a.at[2], 1.2, 1.2, a.at[1] - 0.3, 0.8), facing: [a.facing[0], a.facing[2]], body: { min: a.at, max: a.at } });
  }
  const { hero, entry } = spec, core = coreOf(plan);
  if (core) out.push({ type: 'core', ...core });
  // A designed home gives the Core no second place.
  else if (hero === undefined) throw new HomeSpecError(['core: the Companion Core could not be set up anywhere in this home', ...problems]);
  else {
    // It could not be set up: the place the file gives it.
    const base = spec.levels.find((l) => l.id === hero.level) ?? spec.levels[0]!, [cx, cz] = hero.at as [number, number], home = plan.rooms.find((r) => r.indoor && r.id.startsWith(`${base.id}.`) && within(r.box, cx, cz));
    out.push({ type: 'core', zone: home?.id ?? null, room: home?.name ?? null, level: home?.level ?? 0, outdoors: false, box: turned([cx, (home?.box.min[1] ?? base.y) + 0.5, cz], [1.1, 0.75, 0.6], hero.rot ?? 0), facing: facingOf(hero.rot ?? 0) });
  }
  const door = frontDoor(spec), [ox, oz] = OUT[entry.side], floor = spec.levels.find((l) => l.id === entry.level)?.y ?? 0;
  out.push({ type: 'front-door', zone: null, room: null, level: 0, outdoors: true, box: box(door[0], door[1], 1.2 * Math.abs(oz) + 0.3, 1.2 * Math.abs(ox) + 0.3, floor, 2.4), facing: [ox, oz] });
  // The street is where the walk to the door leaves the lot, and one stands there to look at the home.
  const edge = ox !== 0 ? spec.lot.w / 2 - door[0] * ox : spec.lot.d / 2 - door[1] * oz, far = Math.max(2, edge);
  const street = [door[0] + ox * far, door[1] + oz * far] as const;
  out.push({ type: 'street', zone: null, room: null, level: 0, outdoors: true, box: box(...street, 5, 5, land(...street), 1.2), facing: [ox, oz] });
  const open = plan.items.filter((p) => rooms.get(p.zone)?.indoor === false && !PLAIN.test(p.type) && !isBrought(p)), { w, d } = spec.lot, plants = plan.plants.filter((p) => Math.abs(p.x) < w / 2 && Math.abs(p.z) < d / 2);
  for (const item of spec.site ?? []) {
    const area = ground(item);
    if (!area) continue;
    // A pool may stand on a wall of its own, with its water high over the lawn.
    const mx = (area[0] + area[2]) / 2, mz = (area[1] + area[3]) / 2, water = plan.waters.find((q) => Math.hypot(mx - middleOf(q.outline)[0], mz - middleOf(q.outline)[1]) < 0.5);
    // Where the land has heights of its own, one that is written down is meant as it is.
    const y = Math.max(lot?.land ? item.y ?? land(mx, mz) : land(mx, mz) + (item.y ?? 0), water ? water.surface + COPING : -Infinity);
    const at: Aabb = { min: [area[0], y, area[1]], max: [area[2], y + (typeof item.h === 'number' ? item.h : TALL[item.type] ?? 0.5), area[3]] }, own = open.filter((p) => p.type === item.type || p.type === `garden-${item.type}`), it = nearest(own, mx, mz);
    out.push({ type: item.type, zone: null, room: null, level: 0, outdoors: true, box: it ? turned(it.at, it.size, it.turn) : at, facing: it ? facingOf(it.turn) : typeof item.rot === 'number' ? facingOf(item.rot) : null, ...(it ? {} : { look: lookOf(item.type, at, open, plants, land) }) });
    // One that carries the id of a life is a place its stories can go to, as indoors.
    const { id } = item as { id?: unknown };
    if (typeof id === 'string' && !out.some((p) => p.named && p.type === id)) out.push({ ...out[out.length - 1]!, type: id, named: true });
  }
  return [...out, ...together(plants, land)];
}

/** The Core that stands nearest to one of a plan's own places: with the desk around it, and by itself. */
function coreOf(plan: HomePlan, near = plan.anchors.find((a) => a.id === 'core')): Omit<StoryPlace, 'type'> | null {
  const it = near && plan.items.filter((p) => p.type === 'companion-core' && Math.hypot(p.at[0] - near.at[0], p.at[1] - near.at[1], p.at[2] - near.at[2]) < 0.5)[0], room = plan.rooms.find((r) => r.id === near?.zone);
  if (!it || !room) return null;
  const [x, y, z] = it.at;
  return { zone: room.id, room: room.name, level: room.level, outdoors: !room.indoor, box: turned([x, y - 0.25, z], [1.1, 0.75, 0.6], it.turn), facing: facingOf(it.turn), look: turned([x, y - 0.02, z], CORE_LOOK, it.turn), body: turned(it.at, it.size, it.turn) };
}

/** What one looks at in a part of the garden: the furniture on it, what grows there, or a stretch of it. */
function lookOf(type: string, { min, max }: Aabb, open: readonly PlanItem[], plants: HomePlan['plants'], land: Land): Aabb {
  const on = (x: number, z: number, more: number): boolean => x > min[0] - more && x < max[0] + more && z > min[2] - more && z < max[2] + more, flat = FLAT.test(type);
  const pieces = flat ? open.filter((p) => on(p.at[0], p.at[2], 0.1) && Math.abs(p.at[1] - min[1]) < 0.8).map((p) => turned(p.at, p.size, p.turn)).sort((a, b) => bulk(b) - bulk(a)) : [];
  if (pieces.length > 0) return pieces.reduce((all, p) => { const both = union(all, p); return both.max[0] - both.min[0] > STRETCH || both.max[2] - both.min[2] > STRETCH ? all : both; });
  const x = (min[0] + max[0]) / 2, z = (min[2] + max[2]) / 2, w = Math.min(max[0] - min[0], STRETCH) / 2, d = Math.min(max[2] - min[2], STRETCH) / 2, here: Aabb = { min: [x - w, min[1], z - d], max: [x + w, max[1], z + d] };
  if (flat) return { min: here.min, max: [here.max[0], min[1] + 0.5, here.max[2]] };
  // Nobody looks at a bed without what grows in it.
  return { min: here.min, max: [here.max[0], plants.reduce((top, p) => (p.height < 2 && p.x > here.min[0] && p.x < here.max[0] && p.z > here.min[2] && p.z < here.max[2] && Math.abs((p.y ?? land(p.x, p.z)) - min[1]) < 1.2 ? Math.max(top, (p.y ?? land(p.x, p.z)) + p.height * 0.9) : top), max[1]), here.max[2]] };
}
/** Metres from the water of a pool up to its rim. */
const COPING = 0.06;
const middleOf = (o: readonly Vec2[]): Vec2 => [0, 1].map((k) => (Math.min(...o.map((p) => p[k]!)) + Math.max(...o.map((p) => p[k]!))) / 2) as unknown as Vec2;
const bulk = ({ min, max }: Aabb): number => (max[0] - min[0]) * (max[1] - min[1]) * (max[2] - min[2]);
const union = (a: Aabb, b: Aabb): Aabb => ({ min: [Math.min(a.min[0], b.min[0]), Math.min(a.min[1], b.min[1]), Math.min(a.min[2], b.min[2])], max: [Math.max(a.max[0], b.max[0]), Math.max(a.max[1], b.max[1]), Math.max(a.max[2], b.max[2])] });

/** Metres within which plants of a kind are seen as one group, and the most groups of a kind that are kept. */
const GROUP = 0.95, GROUPS = 8;
/** The plants that the stories name, each kind where most of it stands together. */
function together(plants: HomePlan['plants'], land: Land): StoryPlace[] {
  return [...PLANTS].flatMap((kind): StoryPlace[] => {
    const groups: { box: Aabb; count: number }[] = [];
    let left = plants.filter((p) => speciesFor(p.species) === kind);
    while (left.length > 0 && groups.length < GROUPS) {
      const near = (p: HomePlan['plants'][number]): typeof left => left.filter((q) => Math.hypot(q.x - p.x, q.z - p.z) < GROUP), group = left.map(near).reduce((most, g) => (g.length > most.length ? g : most)), { height, spread } = speciesInfo(kind);
      groups.push({ count: group.length, box: group.map((p): Aabb => { const r = spread * (p.spread ?? p.height / height) / 2, y = p.y ?? land(p.x, p.z); return { min: [p.x - r, y, p.z - r], max: [p.x + r, y + p.height, p.z + r] }; }).reduce(union) });
      left = left.filter((p) => !group.includes(p));
    }
    // A single one at the edge of a bed is nothing to show when there are drifts of it.
    return groups.filter((g) => g.count >= groups[0]!.count * 0.4).map(({ box: at }) => ({ type: `*${kind}`, zone: null, room: null, level: 0, outdoors: true, box: at, facing: null, look: at }));
  });
}

/** What serves as well as a named place when several stories are told at one: the other desks, the other tables. */
const LIKE: Record<string, RegExp> = { desk: /desk$/, table: /table$|^kitchen-island$/ };
/** Metres from the anchor to one that is not the one it marks, and between two of the others. */
const OWN = 0.5, APART = 1.2;

/** The places of an office or any other plan that names its own: its anchors with others like them, its pieces and its rooms. */
export function namedPlaces(plan: HomePlan): StoryPlace[] {
  const level = new Map(plan.rooms.map((r) => [r.id, r])), away = (p: Vec3, q: Vec3): number => Math.hypot(p[0] - q[0], (p[1] - q[1]) * 3, p[2] - q[2]);
  const others = plan.anchors.flatMap(({ id, at }): StoryPlace[] => {
    const like = LIKE[id], taken: Vec3[] = [], own = like ? plan.items.filter((p) => like.test(p.type) && level.get(p.zone)?.indoor !== false).sort((a, b) => away(a.at, at) - away(b.at, at)) : [];
    return own.flatMap((p): StoryPlace[] => {
      if (taken.length > 3 || away([at[0], p.at[1], at[2]], p.at) < OWN || taken.some((q) => away(q, p.at) < APART)) return [];
      taken.push(p.at);
      // With what stands on it.
      return [{ type: id, named: true, zone: p.zone, room: level.get(p.zone)?.name ?? null, level: level.get(p.zone)?.level ?? 0, outdoors: false, box: turned(p.at, [p.size[0], p.size[1] + 0.35, p.size[2]], p.turn), facing: facingOf(p.turn), body: { min: [p.at[0], p.at[1] + p.size[1], p.at[2]], max: [p.at[0], p.at[1] + p.size[1], p.at[2]] } }];
    });
  });
  return [
    ...plan.anchors.map((a): StoryPlace => {
      const core = coreOf(plan, a);
      if (core) return { type: a.id, named: true, ...core };
      // A pin touches the top it stands for, not the air over it.
      const [x, y, z] = a.at, top = plan.items.filter((p) => p.zone === a.zone && TOPS.test(p.type) && within(turned(p.at, p.size, p.turn), x, z) && p.at[1] + p.size[1] < y + 0.05).reduce((most, p) => Math.max(most, p.at[1] + p.size[1]), -Infinity), at = Number.isFinite(top) ? top : y;
      return { type: a.id, named: true, zone: a.zone, room: level.get(a.zone)?.name ?? null, level: level.get(a.zone)?.level ?? 0, outdoors: level.get(a.zone)?.indoor === false, box: turned([x, y - 0.3, z], [1.2, 0.8, 1.2], 0), facing: [a.facing[0], a.facing[2]], body: { min: [x, at, z], max: [x, at, z] } };
    }),
    ...others,
    ...plan.items.map((p): StoryPlace => ({ type: p.type, zone: p.zone, room: level.get(p.zone)?.name ?? null, level: level.get(p.zone)?.level ?? 0, outdoors: level.get(p.zone)?.indoor === false, box: turned(p.at, p.size, p.turn), facing: facingOf(p.turn) })),
    ...plan.rooms.filter((r) => r.indoor).map((r): StoryPlace => ({ type: 'room', zone: r.id, room: r.name, level: r.level, outdoors: false, box: { min: r.box.min, max: [r.box.max[0], r.box.min[1] + 1.4, r.box.max[2]] }, facing: null })),
  ];
}

const within = (b: Aabb, x: number, z: number): boolean => x >= b.min[0] - 0.05 && x <= b.max[0] + 0.05 && z >= b.min[2] - 0.05 && z <= b.max[2] + 0.05;
/** Metres that a piece usually stands at most from where the file of its home has it. */
const NEAR = 1.2;
const nearest = (items: readonly PlanItem[], x: number, z: number, most = NEAR): PlanItem | undefined => {
  const near = items.map((p) => ({ p, far: Math.hypot(p.at[0] - x, p.at[2] - z) })).sort((a, b) => a.far - b.far)[0];
  return near && near.far < most ? near.p : undefined;
};

/** Where the front door stands: on the outermost wall of its storey on the entry's side. */
function frontDoor({ levels, entry }: FittedSpec): readonly [number, number] {
  const rects = (levels.find((l) => l.id === entry.level) ?? levels[0]!).footprint, along = entry.side === 'N' || entry.side === 'S';
  const lines = rects.filter((r) => (along ? entry.at >= r.x - 0.01 && entry.at <= r.x + r.w + 0.01 : entry.at >= r.z - 0.01 && entry.at <= r.z + r.d + 0.01)).map((r) => ({ N: r.z, S: r.z + r.d, W: r.x, E: r.x + r.w })[entry.side]);
  const line = entry.side === 'N' || entry.side === 'W' ? Math.min(...lines) : Math.max(...lines), at = Number.isFinite(line) ? line : 0;
  return along ? [entry.at, at] : [at, entry.at];
}

/** The plan rectangle [x0, z0, x1, z1] of something on the lot, or null for what has no place of its own. */
function ground(item: SiteItem): readonly [number, number, number, number] | null {
  const points = (item.poly ?? item.path ?? (item.from && item.to ? [item.from, item.to] : null)) as [number, number][] | null, half = item.path && typeof item.w === 'number' ? item.w / 2 : item.from ? 0.15 : 0;
  if (points?.length) return [Math.min(...points.map((p) => p[0])) - half, Math.min(...points.map((p) => p[1])) - half, Math.max(...points.map((p) => p[0])) + half, Math.max(...points.map((p) => p[1])) + half];
  if (!Array.isArray(item.at)) return null;
  const [x, z] = item.at as [number, number], usual = WIDE[item.type] ?? [1.2, 1.2], r = typeof item.r === 'number' ? item.r * 2 : 0;
  let w = typeof item.w === 'number' ? item.w : r || usual[0], d = typeof item.d === 'number' ? item.d : r || usual[1];
  if (typeof item.rot === 'number' && Math.abs(Math.sin(item.rot * Math.PI / 180)) > 0.7) [w, d] = [d, w];
  return [x - w / 2, z - d / 2, x + w / 2, z + d / 2];
}

// ---- which place a role means ----

const patterns = new Map<string, RegExp>();
const matches = (source: string, name: string): boolean => {
  let re = patterns.get(source);
  if (!re) patterns.set(source, re = new RegExp(source, 'i'));
  return re.test(name);
};
/** Whether a room of this name is, say, a `kitchen`. A room can be several things. */
export function isRoom(table: RoleTable, name: string, role: string): boolean {
  const { names, kinds = [] } = table.rooms[role] ?? {};
  return (names !== undefined && matches(names, name)) || kinds.some((kind) => table.kindNames[kind] !== undefined && matches(table.kindNames[kind]!, name));
}
const areaOf = ({ min, max }: Aabb): number => (max[0] - min[0]) * (max[2] - min[2]);

/** Every place a role can mean, the best first: the type it names first, then the room the piece belongs in, then the lower storey. */
export function placesFor(places: readonly StoryPlace[], table: RoleTable, { role, room }: AnchorLeaf): StoryPlace[] {
  const own = places.filter((p) => p.type === role);
  if (own.some((p) => p.named)) return own.filter((p) => p.named);
  if (role === 'core' || role === 'front-door' || role === 'street') return own;
  if (role === 'room') return room === undefined ? [] : own.filter((p) => p.room !== null && isRoom(table, p.room, room)).sort((a, b) => areaOf(b.box) - areaOf(a.box) || a.level - b.level);
  const outdoors = room === undefined || room === 'garden' || room === 'patio' || room === 'street', items = table.items[role] ?? [], lot = [...(table.siteItems[role] ?? []), ...(table.zones[role] ?? [])], homes = table.home[role] ?? [];
  // On the lot a seat is a lounger before it is a chair; indoors it is the other way round.
  const lead = role === 'patio-seat' || items.length === 0 ? 0 : 200;
  const ranked = places.flatMap((p, order): { p: StoryPlace; key: number[] }[] => {
    if (p.zone === null) return outdoors && lot.includes(p.type) ? [{ p, key: [lead + lot.indexOf(p.type), 0, -areaOf(p.box), order] }] : [];
    if (p.type === 'room') return outdoors && table.zoneRooms[role] !== undefined && matches(table.zoneRooms[role]!, p.room ?? '') ? [{ p, key: [300, 0, p.level, order] }] : [];
    if (!items.includes(p.type) || (room !== undefined && !isRoom(table, p.room ?? '', room))) return [];
    const at = homes.findIndex((h) => isRoom(table, p.room ?? '', h));
    return [{ p, key: [100 + items.indexOf(p.type), at < 0 ? 99 : at, p.level, order] }];
  });
  const found = ranked.sort((a, b) => { for (let i = 0; i < 4; i++) if (a.key[i] !== b.key[i]) return a.key[i]! - b.key[i]!; return 0; }).map(({ p }) => p);
  return found.length > 0 ? found : own;
}

/** What a card may name that is found in a garden, the most telling words first. A plant has a star. */
const NAMED: readonly (readonly [RegExp, readonly string[]])[] = [
  [/\bgreenhouse\b/i, ['greenhouse']], [/\bhydrangeas?\b/i, ['*hydrangea']], [/\blavender\b/i, ['*lavender']], [/\bwillow\b/i, ['*willow']], [/\btopiary\b/i, ['*topiary-ball', '*topiary-cone']], [/\bdais(y|ies)\b/i, ['*daisy', '*zinnia']],
  [/\balliums?\b/i, ['*allium']], [/\bferns?\b/i, ['*fern']], [/\btomato(es)?\b/i, ['*tomato']], [/\brosemary\b/i, ['*rosemary', 'planter']], [/\bthyme\b|\bherbs?\b/i, ['*rosemary', 'planter', 'garden-beds']],
  [/\bbeans\b|\b(raised|garden) beds?\b|\bseedlings?\b/i, ['garden-beds']], [/\bfountain\b/i, ['garden-fountain']], [/\bpergola\b/i, ['pergola']], [/\bplanters?\b|\bpots?\b/i, ['planter']], [/\bbench\b/i, ['bench']],
  [/\bloungers?\b/i, ['lounger-set', 'loungers']], [/\bpool(side)?\b/i, ['pool']], [/\bflowers\b|\bflower beds?\b/i, ['flowers', 'bed']],
];
const PLANTS = new Set(NAMED.flatMap(([, types]) => types.flatMap((t) => (t.startsWith('*') ? [speciesFor(t.slice(1))!] : []))));
/** Roles that only say "somewhere outside"; there the words tell which part of it. */
const VAGUE = new Set(['garden', 'deck', 'patio-seat']);

/** What the words of a card name in the garden, the nearest to the place it would be told at first. */
function named(places: readonly StoryPlace[], words: string, { box: { min, max } }: StoryPlace): StoryPlace[] {
  const x = (min[0] + max[0]) / 2, y = min[1], z = (min[2] + max[2]) / 2, away = ({ box: { min: a, max: b } }: StoryPlace): number => Math.hypot(Math.max(0, a[0] - x, x - b[0]), (a[1] - y) * 2, Math.max(0, a[2] - z, z - b[2]));
  for (const [name, types] of NAMED) {
    if (!name.test(words)) continue;
    const found = places.filter((p) => p.zone === null && types.includes(p.type)).map((p) => ({ p, far: away(p) })).sort((a, b) => a.far - b.far);
    if (found.length > 0) return found.slice(0, 4).map(({ p }) => p);
  }
  return [];
}

/** The place a stop is told at, and others it could be told at, in order. `words` are those of its card. Empty when the home has nothing the story names. */
export function anchorsFor(places: readonly StoryPlace[], table: RoleTable, ref: AnchorRef, words = ''): StoryPlace[] {
  const out: StoryPlace[] = [];
  for (const leaf of [ref, ...(ref.fallback ?? [])]) {
    const found = placesFor(places, table, leaf), own = found[leaf.nth ?? 0];
    if (own) out.push(own, ...found.filter((p) => p !== own).slice(0, 3));
  }
  // Fewer of them than the story counts: it is told at one of those there are.
  if (out.length === 0) for (const leaf of [ref, ...(ref.fallback ?? [])]) { const found = placesFor(places, table, leaf); if (found.length > 0) { out.push(found[(leaf.nth ?? 0) % found.length]!, ...found); break; } }
  if (out[0] && out[0].zone === null && VAGUE.has(ref.role)) out.unshift(...named(places, words, out[0]));
  return [...new Set(out)];
}

const DIRECTED = /^(\*?[\w-]+)(?:@(-?[\d.]+),(-?[\d.]+),(\d+))?$/;
/** Metres that a place may have moved since a stop was directed to it, and that the things of a stop may lie apart to be one picture. */
const MOVED = 1.2, ONE_PICTURE = 1.1;
/** How much of a front door is shown with what stands before it, from its middle and up. */
const DOORWAY: readonly [number, number] = [0.45, 1.3];
/** The place that a stop was directed to, `type@x,z,storey`: first with the things that were put there for it, then by itself. Empty when the home has no such place any more. */
export function directedPlaces(places: readonly StoryPlace[], id: string, staged: readonly Staged[] = []): StoryPlace[] {
  const [, type, x, z, level] = DIRECTED.exec(id) ?? [], kin = places.filter((p) => p.type === type), far = (p: StoryPlace): number => { const { focus } = aimOf(p); return Math.hypot(focus[0] - Number(x), focus[2] - Number(z)); };
  const near = x === undefined ? kin.slice(0, 1) : kin.filter((p) => far(p) < MOVED).sort((a, b) => Number(b.level === Number(level)) - Number(a.level === Number(level)) || far(a) - far(b)), [own] = near, [first] = staged;
  if (!own || !first) return own ? [own] : [];
  const apart = ({ min, max }: Aabb): number => Math.hypot(...[0, 1, 2].map((k) => (min[k]! + max[k]! - first.box.min[k]! - first.box.max[k]!) / 2)), things = staged.filter(({ box: at }) => apart(at) < ONE_PICTURE), all = things.map(({ box: at }) => at).reduce(union);
  // The Core comes out of its box, and a parcel stands at a door.
  const { body, box: { min, max } } = own, door: Aabb = { min: [(min[0] + max[0]) / 2 - DOORWAY[0], min[1], (min[2] + max[2]) / 2 - DOORWAY[0]], max: [(min[0] + max[0]) / 2 + DOORWAY[0], min[1] + DOORWAY[1], (min[2] + max[2]) / 2 + DOORWAY[0]] };
  const look = type === 'core' && body && apart(body) < ONE_PICTURE ? union(all, body) : type === 'front-door' ? union(all, door) : all, room = own.zone === null ? undefined : places.find((p) => p.type === 'room' && p.zone === first.zone);
  return [{ ...own, ...(room && { zone: room.zone, room: room.room, level: room.level }), look, body: first.box, things, facing: facingOf(first.turn) }, own];
}

/** Where a stop can be told, the best first: where it was directed to, or else at what its role means in this home. */
export function tellingPlaces(places: readonly StoryPlace[], roles: RoleTable, { id, place, anchor, title, body }: Pick<Beat, 'id' | 'place' | 'anchor' | 'title' | 'body'>, staged: HomePlan['staged'] = {}): StoryPlace[] {
  const own = place === undefined ? [] : directedPlaces(places, place, staged[id]);
  return [...own, ...anchorsFor(places, roles, anchor, `${title} ${body}`).filter((p) => p.box !== own[0]?.box)];
}

/** What the camera looks at: the piece, at the height people look at it, and no more than a stretch of a long one. */
export function aimOf({ box: whole, look, type }: StoryPlace): { focus: Vec3; box: Aabb } {
  const { min, max } = look ?? whole, x = (min[0] + max[0]) / 2, z = (min[2] + max[2]) / 2, w = Math.min(max[0] - min[0], REACH), d = Math.min(max[2] - min[2], REACH), y = (min[1] + max[1]) / 2;
  return { focus: [x, look ? y : Math.min(min[1] + 1.4, Math.max(min[1] + (type === 'room' ? 0.9 : 0.3), y)), z], box: { min: [x - w / 2, min[1], z - d / 2], max: [x + w / 2, max[1], z + d / 2] } };
}

/** What has a top that one sees, and stands on legs or is hollow under it. */
const TOPS = /table|desk|island|counter|credenza|console|sideboard|bench|dresser|vanity|nightstand|sink|range|stove|deck|patio|terrace|pool|pond/;
/** What a pin touches: the Core, the top of a table, the middle of anything else. */
export function markOf(place: StoryPlace): Aabb {
  if (place.body) return place.body;
  const { focus: [x, , z], box: { min, max } } = aimOf(place), high = max[1] - min[1], y = min[1] + high * (TOPS.test(place.type) && !place.look ? 1 : high < 1.3 ? 0.6 : 0.5);
  return { min: [x, y, z], max: [x, y, z] };
}
