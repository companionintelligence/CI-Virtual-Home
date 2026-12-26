import { WHEN, type Aabb, type Vec2, type Vec3 } from '../geometry/MeshBuilder';
import type { House, HouseRoom } from '../house/context';
import type { SiteItem, StageStop, StageThing } from '../house/types';
import { FACING, wallPoint } from '../house/walls';
import { insideOutline } from '../landscape/outline';
import { hang } from './parts/c/hanging';
import { laden, lay, topOf } from './parts/c/laying';
import { consensus } from './parts/c/probe';
import { Settler, Spot, meet, sizeOf, type Job, type Listed, type Standing } from './parts/c/settle';
import { PIECES, hashOf } from './registry';

/** Where a stop is told: at a piece, at a part of the garden, or at a spot on the floor. */
interface Place { room: HouseRoom; /** Faces where people stand. */ spot: Spot; host: Standing | null; /** At a door: half its width. */ door?: number; /** A bed or a pool, whose edge things stand at, or wider and wider rings around a plant. */ rims?: readonly (readonly Vec2[])[] }
interface Thing { type: string; item: Listed; size: Vec3; seed: string; /** Metres it may lie from what it belongs to. */ reach?: number }
interface Wanted { stop: StageStop; at: string; place: Place; thing: Thing; mount: string; /** Its place among the things of its stop. */ nth: number; done: Standing | null }

/** Nothing is ever laid on top of it. */
const CORE = 'companion-core';
const ID = /^(\*?[\w-]+)(?:@(-?[\d.]+),(-?[\d.]+),(\d+))?$/;
/** Metres a piece may have moved from where its id says it stands. */
const MOVED = 1;
/** Heights over the floor: of tops that people look down on, of the shelves that they see into, of a seat, of a table that is part of a set, and of a seat without a back. */
const LOW = 0.3, HIGH = 1.3, SHELVES = [1.2, 0.95, 1.4, 0.7, 0.45], SEAT = 0.46, TABLE = 0.74, BACKLESS = 0.65;
const SEATS = /sofa|sectional|loveseat|settee|chair|stool|chaise|daybed|bed$|bed-open$|crib|ottoman|pouf|(?<!work|drawer-)bench|lounger|hammock|window-seat/, BEDS = /(?<!sofa-|wall-)bed$|bed-open$|crib|lounger|chaise/;
/** Tables that come with their seats or a parasol. */
const SETS = /umbrella-table|picnic-table|patio-set|bistro-set|dining-set/;
/** What only fills a top, and gives way to what a story is about. */
const SPARE = /vase|book-stack|candle|bowl|plant|succulent|orchid|terrarium|sculpture|clock|tray|jug|bouquet|frame|figurine|post-pile|canister|crock|cutting-board|oil-pair|herb-pots|toaster|bread-bin|towel|desk-cup|desk-things|desk-set|plate-stack|fern|aloe|cactus|globe|trophy|side-set|dresser-set|coffee-for-two|water-set|wine-for-two|centerpiece|basket|magazine|jar|mug|^laptop$|^drawing-spread$/;
/** What comes out of the box lies right beside the Core, in a smaller make where there is little room; the box itself is not far. */
const SMALLER: Readonly<Record<string, string>> = { 'core-kit': 'core-guide' }, REACH: Readonly<Record<string, number>> = { 'core-kit': 0.42, 'core-guide': 0.6, 'core-carton': 1.25 };
/** Metres between things that belong together, and as far as another top may be when the one meant is full. */
const GAP = 0.03, TIGHT = 0.008, NEARBY = 2.6;
/** What stands in the open by itself, and is known as a piece. */
const PIECE = /tree|cypress|palm|grove|car$|bicycle|bench|lounger|set$|table$|grill|sofa/;
/** Ground that one walks on; every other part of a garden has an edge to stand at. */
const FLAT = /^(deck|patio|terrace|porch|driveway|drive|turf|path|steps|scatter|string-lights|pergola)$/;

const mountOf = (type: string): string => PIECES[type]?.mount ?? 'floor';
const inside = (o: readonly Vec2[], [x, z]: Vec2): boolean => insideOutline(o, x, z);
const covers = ({ min, max }: Aabb, [x, z]: Vec2, by = 0): boolean => x > min[0] - by && x < max[0] + by && z > min[2] - by && z < max[2] + by;
const area = ({ min, max }: Aabb): number => (max[0] - min[0]) * (max[2] - min[2]);
const thingOf = ({ thing: type, n, color, w, d }: StageThing, at: Vec2, seed: string): Thing => { const item: Listed = { type, at, ...(n !== undefined && { n }), ...(color !== undefined && { color }), ...(w !== undefined && { w }), ...(d !== undefined && { d }) }; return { type, item, size: sizeOf(item, PIECES[type]!), seed, ...(REACH[type] !== undefined && { reach: REACH[type] }) }; };

/** Puts what the stories bring along where the tour stops: each at its own place if that has room, else where what only fills it can go, else close by. What finds no room is a problem. */
export function stage(s: Settler): void {
  const { house } = s, { b, items } = house, wants: Wanted[] = [], spares = s.standing.filter((o) => mountOf(o.type) === 'top' && SPARE.test(o.type) && !house.luminaires.some(({ position: [x, y, z] }) => covers(o.box, [x, z]) && y > o.box.min[1] && y < o.box.max[1] + 0.3));
  for (const stop of house.spec.stage ?? []) stop.set.forEach((it, nth) => {
    const at = it.on ?? stop.at, type = it.thing;
    if (!PIECES[type]) { house.problem(`stage: nothing builds "${type}" (${stop.id})`); return; }
    const place = placeOf(s, at);
    if (!place) { house.problem(`stage: there is no ${at} (${stop.id})`); return; }
    // What a story is told at stays, whatever it is.
    if (place.host && spares.includes(place.host)) spares.splice(spares.indexOf(place.host), 1);
    wants.push({ stop, at, place, thing: thingOf(it, place.spot.at, `${house.spec.id}:stage:${stop.id}:${nth}`), mount: mountOf(type), nth, done: null });
  });
  const open = (): Wanted[] => wants.filter((w) => !w.done), last = (w: Wanted): Standing | null => wants.findLast((o) => o.stop === w.stop && o.nth < w.nth && o.done && o.at === w.at)?.done ?? null;
  // What lies about while the Core is set up is gone afterwards, so nothing has to make room for it.
  for (const w of wants.filter((o) => o.stop.passing)) {
    const marks = [b.colliders.length, b.occluders.length, items.length] as const;
    b.when = WHEN.setup;
    try { w.done = own(s, w, last(w)) ?? smaller(s, w, last(w)) ?? close(s, w) ?? beside(s, w.place, w.thing, last(w)); } finally { b.when = WHEN.always; }
    [b.colliders.length, b.occluders.length, items.length] = marks;
  }
  for (const { stop, done } of wants) if (stop.passing && done) { s.standing.splice(s.standing.indexOf(done), 1); s.unpacked.push(done.box); }
  for (const group of groups(wants.filter((w) => !w.stop.passing))) together(s, group);
  for (const w of open()) if (w.mount === 'top') w.done = cleared(s, w, last(w), spares);
  // What belongs at the edge of a bed or a pool goes near it at last.
  const freely = ({ rims: _rims, ...place }: Place): Place => place;
  for (const w of open()) w.done = close(s, w) ?? close(s, w, spares) ?? (w.place.host && SEATS.test(w.place.host.type) && w.mount === 'top' ? onSeat(s, w.place.host, w.thing, null, true) : null) ?? (w.place.host && w.place.host.type !== CORE && w.mount === 'top' ? onShelf(s, w.place.host, w.thing, true) : null) ?? (w.place.room.indoor ? null : inOpen(s, w.place, w.thing)) ?? (w.mount === 'top' && w.place.room.indoor ? null : beside(s, w.place, w.thing, last(w)) ?? (w.place.rims ? beside(s, freely(w.place), w.thing, last(w)) : null));
  for (const w of open()) house.problem(`stage: no room for the ${w.thing.type} at ${w.at} (${w.stop.id})`);
  for (const { stop: { id, passing }, done } of wants) if (done) { const host = hostOf(s, done); (house.staged[id] ??= []).push({ type: done.type, zone: done.room.zone, box: done.box, turn: (host ?? done).spot.turn, ...(host && { on: host.box }), ...(passing && { passing }) }); }
}

/** The piece that something lies on. It is looked at from where people sit or stand at that one. */
const hostOf = (s: Settler, { type, room, spot, box }: Standing): Standing | undefined => (mountOf(type) === 'top' ? under(s.standing.filter((o) => o.room.level === room.level && o.box.min[1] < box.min[1]), spot.at) : undefined);
/** The things of one stop that go to one place. */
function groups(wants: readonly Wanted[]): Wanted[][] {
  const by = new Map<string, Wanted[]>();
  for (const w of wants) { const key = `${w.stop.id} ${w.at}`; (by.get(key) ?? by.set(key, []).get(key)!).push(w); }
  return [...by.values()];
}
/** Sets down what belongs together, the most telling first; where not everything fits that way, the largest first. */
function together(s: Settler, group: readonly Wanted[]): void {
  const set = (list: readonly Wanted[]): number => { let last: Standing | null = null, n = 0; for (const w of list) { w.done = own(s, w, last); if (w.done) { last = w.done; n++; } } return n; };
  const clear = (): void => { for (const w of group) { if (w.done) s.remove(w.done); w.done = null; } }, n = set(group), tops = group.filter((w) => w.mount === 'top');
  if (n === group.length || n === 0 || tops.length < 2) return;
  clear();
  if (set([...group].sort((p, q) => q.thing.size[0] * q.thing.size[2] - p.thing.size[0] * p.thing.size[2])) > n) return;
  clear();
  set(group);
}

// ---- where a stop is ----

function placeOf(s: Settler, id: string): Place | null {
  const { house } = s, [, type = '', x, z, index] = ID.exec(id) ?? [];
  if (type === 'front-door') return frontDoor(house);
  if (type === 'core') { const core = s.standing.find((o) => o.type === CORE); return core ? { room: core.room, spot: core.spot, host: core } : null; }
  if (x === undefined) {
    // A place that the design of the home names.
    const own = house.spec.places?.find((p) => p.id === type), room = own && house.rooms.find((r) => r.level.id === own.level && r.name === own.room);
    if (!own || !room) return null;
    const on = under(s.standing.filter((o) => o.room.level === room.level), own.at as Vec2);
    return { room, spot: on?.spot ?? new Spot(own.at as Vec2, own.turn), host: on ?? null };
  }
  const at: Vec2 = [Number(x), Number(z)], level = house.levels.find((l) => l.index === Number(index)) ?? house.levels[0]!, far = (o: Standing): number => Math.hypot(o.spot.at[0] - at[0], o.spot.at[1] - at[1]), kin = s.standing.filter((o) => o.type === type && far(o) < MOVED).sort((p, q) => far(p) - far(q));
  // What stands in the open is always listed with the lowest storey.
  const own = kin.find((o) => o.room.level === level) ?? kin[0] ?? under(s.standing.filter((o) => o.room.level === level), at);
  if (own) return { room: own.room, spot: own.spot, host: own };
  const found = partOf(house, type, at);
  if (found) return { room: garden(house, at, found.y), spot: new Spot(at, 0), host: null, ...(found.rims && { rims: found.rims }) };
  const room = house.roomAt(level.id, ...at) ?? (house.covers(level.id, ...at) ? house.airAt(level.id, ...at) : null);
  return { room: room ?? garden(house, at), spot: new Spot(at, 0), host: null };
}
/** The piece on the floor that is found at a point, the smallest first. */
const under = (here: readonly Standing[], at: Vec2): Standing | undefined => here.filter((o) => mountOf(o.type) === 'floor' && covers(o.box, at, 0.1) && o.box.max[1] - o.room.floor > LOW).sort((p, q) => area(p.box) - area(q.box))[0];

function frontDoor(house: House): Place | null {
  const hole = house.holes.find((h) => h.entry);
  if (!hole) return null;
  const [x, , z] = wallPoint(hole.run, hole.at, 0, 0.2), porch = house.roomAt(hole.run.level.id, x, z), room = porch && !porch.indoor ? porch : garden(house, [x, z], hole.run.level.floor);
  return { room: { ...room, floor: hole.sill }, spot: new Spot([x, z], FACING[hole.run.side]), host: null, door: hole.w / 2 };
}
/** The open air around a point, as a room. */
function garden(house: House, [x, z]: Vec2, floor = house.landAt(x, z)): HouseRoom {
  const base = house.levels.flatMap((l) => l.rooms).sort((p, q) => Math.abs(p.floor - floor) - Math.abs(q.floor - floor))[0]!;
  return { ...base, zone: house.yardAt(x, z), indoor: false, floor, bounds: { x: x - 2, z: z - 2, w: 4, d: 4 } };
}

/** How high a part of the garden lies at a point: over the lot, or where the land has heights of its own, at the one written down. */
const heightOf = ({ land, grade, landAt }: House, { y }: SiteItem, at: Vec2): number => (land ? y ?? landAt(...at) : grade + (y ?? 0));
/** The part of a garden that lies at a point: how high, and its outline unless one walks on it. */
function partOf(house: House, type: string, at: Vec2): { y: number; rims?: readonly (readonly Vec2[])[] } | null {
  if (type.startsWith('*')) return { y: house.landAt(...at), rims: [0.35, 0.8, 1.3, 1.9].map((r) => circle(at, r)) };
  const away = (o: readonly Vec2[]): number => (inside(o, at) ? 0 : Math.min(...o.map(([x, z]) => Math.hypot(x - at[0], z - at[1])))), parts = (house.spec.site ?? []).filter((i) => i.type === type).flatMap((item) => { const o = outlineOf(item); return o ? [{ item, o, far: away(o) }] : []; }).sort((p, q) => p.far - q.far), found = parts[0];
  // A pool may stand on a wall of its own, with its rim high over the lawn.
  const water = found && house.waters.find((w) => inside(w.outline, found.o.reduce(([a, c], [x, z]): Vec2 => [a + x / found.o.length, c + z / found.o.length], [0, 0])));
  return found && found.far < 3 ? { y: Math.max(heightOf(house, found.item, at), water ? water.surface + 0.06 : -Infinity), ...(!FLAT.test(type) && { rims: [found.o] }) } : null;
}
const circle = ([x, z]: Vec2, r: number): Vec2[] => Array.from({ length: 12 }, (_, i): Vec2 => [x + Math.cos(i * Math.PI / 6) * r, z + Math.sin(i * Math.PI / 6) * r]);
/** The corners of a part of the garden, or null for a line. */
function outlineOf(item: SiteItem): readonly Vec2[] | null {
  if (item.poly) return item.poly as readonly Vec2[];
  if (!Array.isArray(item.at)) return null;
  const at = item.at as Vec2;
  if (typeof item.w !== 'number' || typeof item.d !== 'number') return circle(at, typeof item.r === 'number' ? item.r : 0.6);
  const spot = new Spot(at, typeof item.rot === 'number' ? item.rot : 0), w = item.w / 2, d = item.d / 2;
  return [spot.to(-w, -d), spot.to(w, -d), spot.to(w, d), spot.to(-w, d)];
}

// ---- what goes where ----

/** Where a thing belongs: on, at or beside the piece that its stop is told at. */
function own(s: Settler, { place, thing, mount }: Wanted, last: Standing | null, spares: readonly Standing[] = []): Standing | null {
  const { host } = place;
  if (mount === 'wall') return onWall(s, place, thing);
  if (mount === 'front') return (host && onFront(s, host, thing)) ?? onWall(s, place, thing);
  if (mount !== 'top') return beside(s, place, thing, last);
  if (!host) return null;
  const bar = STOOL.test(host.type) ? barAt(s, host, BAR) : UPRIGHT.test(host.type) && READ.test(thing.type) ? barAt(s, host, DINING) : null;
  if (bar) return onPiece(s, bar, thing, last, spares, host.spot.at);
  // On a thing that is itself set down somewhere: on what carries it.
  const carrier = mountOf(host.type) !== 'floor' && host.type !== 'worktop' ? (host.type === CORE && s.standing.find((o) => o.type === 'core-shelf')) || under(s.standing.filter((o) => o.room.level === host.room.level), host.spot.at) : host;
  return carrier ? onPiece(s, carrier, thing, last ?? (carrier === host ? null : host), spares) : null;
}
function smaller(s: Settler, want: Wanted, last: Standing | null): Standing | null {
  const type = SMALLER[want.thing.type];
  return type && PIECES[type] ? own(s, { ...want, thing: thingOf({ thing: type }, want.place.spot.at, want.thing.seed) }, last) : null;
}
/** The counter that a high stool stands at, or the table that a chair is drawn up to: whoever sits there has their things on it. */
const STOOL = /stool/, UPRIGHT = /^(conference|dining|shell|windsor|ladderback|bentwood|bistro|kids|cane|spindle)-chair$/, READ = /^(standing-card|sketch|card-rows|printed-sheet|page-fan)$/, BAR = [0.8, 1.2] as const, DINING = [0.6, 0.85] as const;
function barAt(s: Settler, { room, box }: Standing, [low, high]: readonly [number, number]): Standing | null {
  const reach = { min: [box.min[0], -99, box.min[2]], max: [box.max[0], 99, box.max[2]] } as Aabb;
  return s.standing.filter((o) => o.room.level === room.level && (mountOf(o.type) === 'floor' || o.type === 'worktop') && !SEATS.test(o.type) && meet(o.box, reach, -0.4)).map((o) => ({ o, top: topOf(s, o) })).filter(({ top }) => top !== null && top - room.floor > low && top - room.floor < high).sort((p, q) => area(q.o.box) - area(p.o.box))[0]?.o ?? null;
}
/** The same once what only fills the place is taken away: no more of it than has to go. */
const cleared = (s: Settler, want: Wanted, last: Standing | null, spares: Standing[]): Standing | null => own(s, want, last, spares);
/** On another top near by, in place of what only fills it with `spares`. */
function close(s: Settler, { place: { room, spot, host }, thing, mount }: Wanted, spares: readonly Standing[] = []): Standing | null {
  if (mount !== 'top') return null;
  const near = s.standing.filter((o) => o !== host && o.room.zone === room.zone && (mountOf(o.type) === 'floor' || o.type === 'worktop') && (!SEATS.test(o.type) || !room.indoor)).map((o) => ({ o, far: Math.hypot(...spot.from(o.spot.at)) })).filter(({ far }) => far < NEARBY).sort((p, q) => p.far - q.far);
  for (const { o } of near) { const found = onPiece(s, o, thing, null, spares, spot.at); if (found) return found; }
  return null;
}

/** On the top of a piece, on one of its shelves, or on its seat. */
function onPiece(s: Settler, host: Standing, thing: Thing, about: Standing | null, spares: readonly Standing[] = [], toward: Vec2 | null = null): Standing | null {
  // The back of a sofa is level too, but nobody lays things on it.
  if (SEATS.test(host.type)) return onSeat(s, host, thing, about) ?? (host.box.max[1] - host.room.floor < BACKLESS ? onTop(s, host, thing, null, spares) : null) ?? onShelf(s, host, thing);
  if (SETS.test(host.type)) return onSet(s, host, thing);
  // What stands on the machines inside a rack is in their way.
  if (/^server-cabinet$/.test(host.type)) return onTop(s, host, thing, null, spares);
  // Kitchen units have one worktop over their whole row.
  const row = s.standing.filter((o) => o.type === 'worktop' && o.room === host.room && meet(o.box, { min: [host.box.min[0], -99, host.box.min[2]], max: [host.box.max[0], 99, host.box.max[2]] }, 0.05)).sort((p, q) => area(q.box) - area(p.box))[0];
  return onTop(s, row ?? host, thing, about?.spot.at ?? toward ?? (row ? host.spot.at : null), spares) ?? onShelf(s, host, thing);
}

/** A hand does not lay things down quite straight. */
const askew = (seed: string): number => hashOf(seed) % 11 - 5;
/** Metres between the places on a top that are tried, and what it costs to have it the wrong way round or to clear something away. */
const STEP = 0.06, ACROSS = 0.35, CLEARING = 1.5;
/** On a top that people look down on, as near as it goes to `about` or else in the front half of its middle. */
function onTop(s: Settler, host: Standing, { type, item, size: [w, h, d], seed, reach = Infinity }: Thing, about: Vec2 | null = null, spares: readonly Standing[] = []): Standing | null {
  const { room, spot, size: [hw, , hd] } = host, top = [topOf(s, host), openOf(s, host)].find((y) => y !== null && y - room.floor >= LOW && y - room.floor <= HIGH);
  if (top === undefined || top === null) return null;
  const on = laden(s, host, top).map(({ o }) => o), [u0, v0] = about ? spot.from(about) : [0, hd * 0.16];
  // Closer to its neighbours where there is no other room.
  for (const gap of [GAP, TIGHT]) {
    const tries: { at: Spot; cost: number; off: Standing[] }[] = [];
    for (const quarter of [0, 90]) {
      const [tw, td] = quarter ? [d, w] : [w, d], us = (hw - tw) / 2 - 0.012, vs = (hd - td) / 2 - 0.012;
      if (us < 0 || vs < 0) continue;
      const nu = Math.ceil(us / STEP), nv = Math.ceil(vs / STEP);
      for (let i = -nu; i <= nu; i++) for (let j = -nv; j <= nv; j++) {
        const u = nu ? us * i / nu : 0, v = nv ? vs * j / nv : 0, at = new Spot(spot.to(u, v), spot.turn + quarter), box = at.box(w, d, top + 0.004, top + h, gap), hit = on.filter((o) => meet(o.box, box)), off = hit.filter((o) => spares.includes(o));
        // Toward the front, where nothing hides it, and the right way round if it can be.
        if (off.length === hit.length && (!about || Math.hypot(u - u0, v - v0) < reach)) tries.push({ at, off, cost: Math.abs(u - u0) + Math.abs(v - Math.max(v0, 0)) * 0.8 - v * 0.25 + (quarter ? ACROSS : 0) + off.length * CLEARING });
      }
    }
    for (const { at, off } of tries.sort((p, q) => p.cost - q.cost)) {
      for (const o of off) s.standing.splice(s.standing.indexOf(o), 1);
      const it = lay(s, room, type, new Spot(at.at, at.turn + askew(seed)), top, seed, 0, item) ?? lay(s, room, type, at, top, seed, 0, item);
      s.standing.push(...off);
      if (it) { for (const o of off) s.remove(o); return it; }
    }
  }
  return null;
}

/** The level that a piece has where one looks down on it, as in front of the tools on a workbench. */
function openOf(s: Settler, { room, spot, size: [w, , d], box }: Standing): number | null {
  const from = box.max[1] + 0.02, heights = [-0.42, -0.21, 0, 0.21, 0.42].flatMap((u) => [-0.2, 0, 0.2, 0.36].flatMap((v) => s.level(room, spot.to(u * w, v * d), from, from - room.floor - LOW) ?? [])).filter((y) => y - room.floor < HIGH), found = consensus(heights, 0.006, room.floor + 0.9);
  return found && found.count >= 4 ? found.value : null;
}

/** On the table of a set, off its middle, where a parasol may stand. */
function onSet(s: Settler, { room, spot }: Standing, { item, size: [w, h, d], seed }: Thing): Standing | null {
  const foot = s.footOf(room, item, seed);
  for (const r of [0.24, 0.32, 0.4, 0.16, 0]) for (const a of [90, 60, 120, 30, 150, 0, 180, 240, 300, 270]) {
    const at = spot.moved(Math.cos(a * Math.PI / 180) * r, Math.sin(a * Math.PI / 180) * r), found = s.rest(room, at, foot, h, room.floor + TABLE, { up: 0.1, down: 0.1, roam: 0 });
    if (found && found.held === foot.length && !s.struck(room, found.spot, w + 0.02, d + 0.02, found.y + 0.008, found.y + h, true)) return s.put(room, item, found.spot, found.y, seed);
  }
  return null;
}

/** Metres over a shelf that let one see what lies on it: the joint under a table top is no shelf. */
const HEADROOM = 0.09;
/** On a shelf, or on whatever level part a piece has, clear of what stands there and in sight, unless it may be `hidden`. */
function onShelf(s: Settler, host: Standing, { item, size: [w, h, d], seed, reach }: Thing, hidden = false): Standing | null {
  if (reach !== undefined) return null;
  const { room, spot, size: [hw, , hd] } = host, foot = s.footOf(room, item, seed), tall = Math.max(h, HEADROOM), slack = Math.max(0, (hd - d) / 2 - 0.025), small = s.standing.filter((o) => o !== host && mountOf(o.type) === 'top' && meet(o.box, host.box, -0.3));
  /** Whether somebody who stands in front of the piece sees it there. */
  const seen = (at: Spot, y: number): boolean => { const eye = spot.to(0, hd / 2 + 1.1); return [-0.35, 0, 0.35].filter((u) => { const [x, z] = at.to(u * w, 0); return s.sees(room, [eye[0], room.floor + 1.5, eye[1]], [x, y + h + 0.01, z]); }).length > 1; };
  /** Whether there is air over all of it: a lid lies so close on its trunk that nothing else tells the joint from a shelf. */
  const airy = (at: Spot, y: number): boolean => [[0, 0], [-0.4, -0.4], [0.4, -0.4], [0.4, 0.4], [-0.4, 0.4]].every(([u, v]) => { const [x, z] = at.to(u! * w, v! * d); return s.sees(room, [x, y + 0.001, z], [x, y + tall, z]); });
  for (const y of SEATS.test(host.type) ? [SEAT] : SHELVES) for (const v of slack > 0.12 ? [slack, slack / 2, 0, -slack / 2, -slack] : [slack]) for (const u of [0, 0.12, -0.12, 0.24, -0.24, 0.34, -0.34]) {
    if (Math.abs(u) * hw + w / 2 > hw / 2 - 0.015) continue;
    const at = spot.moved(u * hw, v), found = s.rest(room, at, foot, tall, room.floor + y, { up: 0.16, down: 0.14, roam: 0 });
    // Not on something that stands there.
    if (found && found.held === foot.length && !small.some((o) => covers(o.box, found.spot.at, 0.02) && Math.abs(o.box.max[1] - found.y) < 0.03) && !s.struck(room, found.spot, w + 0.01, d, found.y + 0.008, found.y + tall, true) && airy(found.spot, found.y) && (hidden || seen(found.spot, found.y))) return s.put(room, item, found.spot, found.y, seed);
  }
  return null;
}

/** On a seat or a bed, where cushions, pillows and the other things of the story leave room, or with `over` on top of one of those. */
function onSeat(s: Settler, host: Standing, { item, size: [w, h, d], seed }: Thing, about: Standing | null, over = false): Standing | null {
  const { room, type, spot, size: [hw, , hd], box: own } = host, bed = BEDS.test(type), tries: { at: Spot; cost: number; ahead: boolean }[] = [], others = over ? [] : s.standing.filter((o) => o !== host && mountOf(o.type) === 'top' && meet(o.box, own, 0.02)), half = about ? (about.size[0] + w) / 2 + GAP : 0, [u1, v0] = about ? spot.from(about.spot.at) : [0, bed ? hd * 0.2 : hd * 0.08], u0 = about ? u1 + (u1 > 0 ? -half : half) : 0;
  for (const quarter of [0, 90]) for (let i = -8; i <= 8; i++) for (const v of bed ? [-0.1, -0.04, 0.02, 0.08, 0.14, 0.2, 0.26, 0.32, 0.38, 0.43] : [0, 0.06, 0.12, 0.18, 0.24, 0.3, 0.36]) {
    const [tw, td] = quarter ? [d, w] : [w, d], u = i / 8 * Math.max(0, hw / 2 - tw / 2 - 0.05);
    // The front of a seat rounds off.
    const ahead = !bed && v * hd + td / 2 > hd / 2 - 0.075;
    if (v * hd + td / 2 > hd / 2 - 0.01) continue;
    const at = new Spot(spot.to(u, v * hd), spot.turn + quarter + askew(seed)), box = at.box(w, d, -99, 99, GAP / 2);
    if (!others.some((o) => meet(o.box, box))) tries.push({ at, ahead, cost: Math.abs(u - u0) + Math.abs(v * hd - v0) + (quarter ? 0.3 : 0) });
  }
  tries.sort((p, q) => p.cost - q.cost);
  // First where it lies as good as flat; on top of a cushion only there. Over the front only what has no other room.
  for (const [slope, front] of over ? [[0.012, true] as const] : [[0.03, false], [Infinity, false], [Infinity, true]] as const) for (const { at, ahead } of tries) {
    if (ahead && !front) continue;
    const level = s.sink(room, at, w * 0.9, d * 0.9, room.floor + SEAT, slope);
    // Neither under the seat nor up on its back.
    if (level === null || level - room.floor < 0.2 || (!over && !bed && level - room.floor > SEAT + 0.17)) continue;
    // `sink` gives what a soft thing goes down to; these lie on top of it, and a cushion gives way under them by a finger's breadth.
    const y = level + 0.011;
    if (!s.struck(room, at, w, d, y + 0.032, y + Math.max(h, 0.05), true)) return s.put(room, item, at, y, seed);
  }
  return null;
}

/** Outdoors, on whatever has a top near a spot: a bench, a wall, the edge of a raised bed. */
function inOpen(s: Settler, { room, spot }: Place, { item, size: [, h], seed }: Thing): Standing | null {
  const foot = s.footOf(room, item, seed), found = s.rest(room, spot, foot, h, room.floor + 0.6, { up: 0.5, down: 0.4, roam: 0.9 });
  return found && found.held === foot.length ? s.put(room, item, found.spot, found.y, seed) : null;
}

/** On the floor beside a piece, toward the open room, beside a door, or at the edge of a part of the garden. */
function beside(s: Settler, place: Place, thing: Thing, last: Standing | null): Standing | null {
  const { room, spot, host, door, rims } = place, { item, size, seed } = thing, [w, h, d] = size, [hw, hd] = host ? [host.size[0], host.size[2]] : [0, 0], flat = (o: Standing): boolean => mountOf(o.type) === 'rug';
  const grown = room.indoor ? null : growing(s.house, spot.at, s.groundUnder(room, spot, 0.3, 0.3, room.floor)), taken = (box: Aabb): boolean => s.standing.some((o) => !flat(o) && meet(o.box, box, -0.015)) || (grown?.(box) ?? false) || (!room.indoor && buried(s, room, box));
  // What is laid on a rug lies on its pile.
  const down = (at: Spot, base: number): Standing | null => s.put(room, item, at, s.rest(room, at, s.footOf(room, item, seed), h, base, { up: 0.07, down: 0.05, roam: 0 })?.y ?? base, seed);
  if (door !== undefined) {
    // On the step beside the door, whatever way people take there, and not behind what grows before it.
    const { plants, landAt } = s.house, behind = (at: Spot, y: number): boolean => plants.some((p) => { const [u, v] = at.from([p.x, p.z]); return v > 0 && v < 1.6 && Math.abs(u) < 0.5 && (p.y ?? landAt(p.x, p.z)) + p.height > y + 0.15; });
    for (const open of [true, false]) for (const [u, v] of [[door + w / 2 + 0.02, d / 2 + 0.02], [-door - w / 2 - 0.02, d / 2 + 0.02], [door - w / 2, d / 2 + 0.16], [w / 2 - door, d / 2 + 0.16], [0, d / 2 + 0.3], [0, d / 2 + 0.7]] as const) {
      const at = spot.moved(u, v), y = s.floorUnder(room, at, w, d, room.floor);
      if (y !== null && Math.abs(y - room.floor) < 0.35 && !(open && behind(at, y)) && !s.struck(room, at, w, d, y + 0.02, y + h, true)) return s.put(room, item, at, y, seed);
    }
    return null;
  }
  if (rims) {
    for (const rim of rims) for (const at of along(s, room, rim, spot.at, w, d, last)) {
      const base = s.groundUnder(room, at, 0.3, 0.3, room.floor), found = s.clear(room, at, size, base, taken, { reach: 0.24 });
      if (found) return down(found, base);
    }
    return null;
  }
  // Something thin lies on a rug or beside it, and not half under it.
  const corners = (box: Aabb): Vec2[] => [[box.min[0], box.min[2]], [box.max[0], box.min[2]], [box.max[0], box.max[2]], [box.min[0], box.max[2]], [(box.min[0] + box.max[0]) / 2, (box.min[2] + box.max[2]) / 2]];
  const uneven = (box: Aabb): boolean => { if (!room.indoor || h > THIN || !s.standing.some((o) => flat(o) && meet(o.box, box))) return false; const ys = corners(box).map((p) => s.level(room, p, room.floor + 0.09, 0.12) ?? room.floor); return Math.max(...ys) - Math.min(...ys) > 0.004; };
  const base = room.indoor ? room.floor : s.groundUnder(room, spot, 0.3, 0.3, room.floor), [x] = spot.from([room.bounds.x + room.bounds.w / 2, room.bounds.z + room.bounds.d / 2]), way = x < 0 ? -1 : 1;
  const starts: Vec2[] = host ? [[way * (hw / 2 + w / 2 + 0.06), (hd - d) / 2], [-way * (hw / 2 + w / 2 + 0.06), (hd - d) / 2], [way * (hw - w) / 2, hd / 2 + d / 2 + 0.1], [-way * (hw - w) / 2, hd / 2 + d / 2 + 0.1], [way * (hw / 2 + w / 2 + 0.06), (d - hd) / 2], [0, hd / 2 + d / 2 + 0.25], [0, -hd / 2 - d / 2 - 0.25]] : [[0, 0]];
  if (last && !flat(last) && mountOf(last.type) === 'floor') { const [u, v] = spot.from(last.spot.at); starts.unshift([u + last.size[0] / 2 + w / 2 + 0.08, v], [u - last.size[0] / 2 - w / 2 - 0.08, v]); }
  for (const free of [(box: Aabb): boolean => taken(box) || uneven(box), taken]) for (const reach of [0.12, 0.6, 1.8]) for (const start of starts) { const at = s.clear(room, spot.moved(...start), size, base, free, { reach }); if (at) return down(at, base); }
  return null;
}

/** Height up to which something on the floor would be seen to lie half under a rug. */
const THIN = 0.06;
/** Whether something on the ground would be inside of what stands there, such as a raised bed. */
function buried(s: Settler, room: HouseRoom, { min, max }: Aabb): boolean { const y = s.level(room, [(min[0] + max[0]) / 2, (min[2] + max[2]) / 2], min[1] + 1.2, 1.4); return y !== null && y > min[1] + 0.12; }

/** Degrees to both sides in which there should be room to look at a thing from. */
const FAN = [-36, -18, 0, 18, 36];
/** Spots just outside an outline, turned away from it: first those that are open before them and near where the story is told. */
function along(s: Settler, room: HouseRoom, rim: readonly Vec2[], about: Vec2, w: number, d: number, last: Standing | null): Spot[] {
  const spots: { at: Spot; cost: number }[] = [], near = last?.spot.at ?? about;
  rim.forEach(([ax, az], i) => {
    const [bx, bz] = rim[(i + 1) % rim.length]!, long = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(long / 0.4));
    if (long < 1e-3) return;
    const mid: Vec2 = [(ax + bx) / 2, (az + bz) / 2], side = inside(rim, [mid[0] + (bz - az) / long * 0.05, mid[1] - (bx - ax) / long * 0.05]) ? -1 : 1, out: Vec2 = [(bz - az) / long * side, -(bx - ax) / long * side], turn = Math.atan2(out[0], out[1]) * 180 / Math.PI;
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n, at = new Spot([ax + (bx - ax) * t + out[0] * (d / 2 + 0.1), az + (bz - az) * t + out[1] * (d / 2 + 0.1)], turn), free = FAN.reduce((sum, by) => sum + (s.behind(room, new Spot(at.at, turn + 180 + by), room.floor + 0.6, 3) ?? 3), 0) / FAN.length;
      spots.push({ at, cost: Math.hypot(at.at[0] - near[0], at.at[1] - near[1]) * (last ? 1 : 0.35) - Math.min(free, 3) * 0.5 + (w > long ? 1 : 0) });
    }
  });
  return spots.sort((p, q) => p.cost - q.cost).map(({ at }) => at);
}

/** Metres that a part of the garden may lie over or under something for the two to be in each other's way: what grows below a deck is not. */
const SAME_GROUND = 0.6;
/** Tells whether something in the garden, set down at a height, would stand in water, in a bed or in a plant. */
function growing(house: House, about: Vec2, base: number): (box: Aabb) => boolean {
  const { spec, waters, plants, landAt } = house, beds = (spec.site ?? []).filter((i) => !FLAT.test(i.type) && !PIECE.test(i.type) && Math.abs(heightOf(house, i, about) - base) < SAME_GROUND).flatMap((i) => { const o = outlineOf(i); return o ? [o] : []; }), pools = waters.filter(({ surface }) => Math.abs(surface - base) < SAME_GROUND).map((w) => w.outline as readonly Vec2[]);
  const parts = [...beds, ...pools].filter((o) => o.some(([x, z]) => Math.hypot(x - about[0], z - about[1]) < 30)), near = plants.filter(({ x, z, y = landAt(x, z), height }) => height > 0.2 && y - base < SAME_GROUND && y + height > base + 0.1 && Math.hypot(x - about[0], z - about[1]) < 8);
  return ({ min, max }) => {
    const corners: Vec2[] = [[min[0], min[2]], [max[0], min[2]], [max[0], max[2]], [min[0], max[2]], [(min[0] + max[0]) / 2, (min[2] + max[2]) / 2]];
    return parts.some((o) => corners.some((c) => inside(o, c)) || o.some((c) => covers({ min, max }, c))) || near.some((p) => covers({ min, max }, [p.x, p.z], Math.min(0.5, p.height > 2 ? 0.25 : p.height * 0.3)));
  };
}

/** On the wall behind a piece, over it, or where the room has a free one. */
function onWall(s: Settler, { room, spot, host }: Place, { type, item, size, seed }: Thing): Standing | null {
  const count = s.standing.length, def = PIECES[type]!, over = host ? Math.min(host.box.max[1] - room.floor + 0.12, 1.5) : 0;
  hang(s, [{ room, item: { ...item, at: spot.to(0, host ? -host.size[2] / 2 : 0), rot: spot.turn, ...(def.mount !== 'wall' || (def.mountY ?? 1.2) < over ? { y: Math.max(def.mountY ?? 1.2, over) + room.floor - room.level.floor } : {}) }, def, size, seed }]);
  return s.standing.length > count ? s.standing.at(-1)! : null;
}

/** Metres that a handle is wide, at least. */
const HANDLE = 0.02;
/** On the face of a fridge or a cupboard, where it is flat. */
/** Hangs what a design lists for the front of something, as a rota on a fridge: on the face of the nearest piece that it was put before, where no handle is in its way. */
export function onFronts(s: Settler, jobs: readonly Job[]): void {
  for (const { room, item: { y, ...item }, size, seed } of jobs) {
    const far = (o: Standing): number => Math.hypot(o.spot.at[0] - item.at[0], o.spot.at[1] - item.at[1]), host = s.standing.filter((o) => o.room === room && o.size[1] > (y ?? 1) && far(o) < o.size[2] / 2 + 0.3).sort((p, q) => far(p) - far(q))[0];
    if (host) onFront(s, host, { type: item.type, item, size, seed });
  }
}

function onFront(s: Settler, host: Standing, { item, size: [w, h, d], seed }: Thing): Standing | null {
  // Looked at closely enough to find a handle, with a finger's width beside the thing.
  const { room, spot, size: [hw, hh, hd] } = host, out = 0.3, wide = w + 2 * HANDLE, n = Math.ceil(wide / HANDLE);
  /** Metres to the face behind a thing in front of it, or null where something stands out of it. */
  const face = (before: Spot, y: number): number | null => {
    let least = Infinity, most = 0;
    for (const q of [0, -0.5, 0.5]) for (let i = 0; i <= n; i++) {
      const far = s.behind(room, before.moved((i / n - 0.5) * wide, 0), room.floor + y + q * h, out + 0.2) ?? Infinity;
      least = Math.min(least, far); most = Math.max(most, far);
      if (!(most - least < 0.005)) return null;
    }
    return least;
  };
  for (const y of [1.42, 1.3, 1.55, 1.15, 1, 0.8, 0.6]) if (y + h / 2 <= hh - 0.04) for (const u of [0, 0.1, -0.1, 0.2, -0.2, 0.3, -0.3]) {
    if (Math.abs(u) * hw + w / 2 > hw / 2 - 0.02) continue;
    const before = spot.moved(u * hw, hd / 2 + out), away = face(before, y);
    if (away !== null) return s.put(room, item, before.moved(0, d / 2 - away), room.floor + y - h / 2, seed);
  }
  return null;
}
