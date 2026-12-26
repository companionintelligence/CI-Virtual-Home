import type { Vec3 } from '../../geometry/MeshBuilder';
import { apart, beside, boxOf, holds, middle, other, reached, roomsOn, type Link, type Place, type Room, type Thing } from './place';
import { names, type Person } from './people';
import { IS, sleeps } from './things';

/** Questions that several rules ask of a place. */
export const things = (room: Room, what: RegExp): Thing[] => room.things.filter((t) => what.test(t.type));
export const has = (room: Room, what: RegExp): boolean => room.things.some((t) => what.test(t.type));
/** A room somebody spends time in, rather than one that is passed or serves, or one that is dark on purpose. */
export const isMain = (r: Room): boolean => !r.niche && !/booth|darkroom/i.test(r.name) && ['kitchen', 'dining', 'living', 'work', 'bed', 'play'].includes(r.use);
/** Rooms that are only passed. */
export const isHall = (r: Room): boolean => r.use === 'hall' || r.use === 'entry';
export const isBath = (r: Room): boolean => r.uses.has('bath');
export const toilets = (place: Place): Room[] => place.rooms.filter((r) => has(r, IS.toilet));
export const baths = (place: Place): Room[] => place.rooms.filter((r) => has(r, IS.wash));
export const neighbors = (r: Room): Room[] => r.links.flatMap((l) => other(l, r) ?? []);
/** A bed that is somebody's: also a daybed that is all there is. */
export const bedrooms = (place: Place): Room[] => place.rooms.filter((r) => r.uses.has('bed') && !r.niche && (r.use === 'bed' || r.things.some((t) => IS.bed.test(t.type) && !IS.crib.test(t.type))));
export const beds = (place: Place): Thing[] => place.things.filter((t) => IS.bed.test(t.type));
export const capacity = (room: Room): number => room.things.reduce((n, t) => n + sleeps(t.type, t.w), 0);

/** A place to stand in a room, near its middle. */
export const inside = (r: Room): Vec3 => { const [x, z] = middle(r.rect); return [x, r.floor, z]; };
export const spot = (t: Thing, out = 0.55): Vec3 => [t.at[0] + t.ahead[0] * (t.d / 2 + out), t.room?.floor ?? 0, t.at[1] + t.ahead[1] * (t.d / 2 + out)];
/** Just inside a door that leads into the open. */
export const threshold = (l: Link): Vec3 => { const r = l.rooms[0], [x, z] = middle(r.rect), along = l.out === 'N' || l.out === 'S'; return along ? [l.at[0], r.floor, l.at[1] + Math.sign(z - l.at[1]) * 0.6] : [l.at[0] + Math.sign(x - l.at[0]) * 0.6, r.floor, l.at[1]]; };
/** Where one stands who has just come home. */
export const doorstep = (place: Place): Vec3 | null => {
  const { entry, front } = place;
  if (!entry) return null;
  if (front && front.rooms[0] === entry) return threshold(front);
  const way = entry.links.find((l) => other(l, entry)?.foreign);
  if (!way) return inside(entry);
  const [x, z] = middle(entry.rect), run = Math.hypot(x - way.at[0], z - way.at[1]) || 1;
  return [way.at[0] + (x - way.at[0]) / run * 0.6, entry.floor, way.at[1] + (z - way.at[1]) / run * 0.6];
};
/** The rooms passed between two places, without the first and the last. */
export function between(place: Place, from: Vec3, to: Vec3): { rooms: Map<Room, number>; way: Vec3[] } | null {
  const way = place.walk.way(from, to, 2.2);
  return way && { rooms: roomsOn(place, way), way };
}

/** The rooms that nobody can avoid on the way from the entrance to a room, the farthest first. */
export function gates(place: Place, room: Room): Room[] {
  const { entry } = place;
  if (!entry || room === entry || !reached(place, [entry]).has(room)) return [];
  return place.rooms.filter((r) => r !== room && r !== entry && !reached(place, [entry], new Set([r])).has(room)).sort((p, q) => reached(place, [q], new Set([p])).has(room) ? -1 : 1);
}

/** Where each person sleeps: the room that is told, or else the beds in turn. */
export function sleepers(place: Place): Map<Person, Room | null> {
  const out = new Map<Person, Room | null>(), rooms = bedrooms(place), named = (name: string | null): Room | null => (name ? place.rooms.find((r) => r.name.toLowerCase() === name.toLowerCase()) ?? null : null);
  for (const p of place.people.persons) { const room = named(p.sleepsIn) ?? named(p.room); out.set(p, room && (rooms.includes(room) || p.sleepsIn) ? room : null); }
  const left = new Map(rooms.map((r) => [r, capacity(r) + (has(r, IS.crib) ? 1 : 0) - [...out.values()].filter((o) => o === r).length]));
  const take = (who: readonly Person[], fits: (r: Room) => boolean): void => { const room = [...rooms].filter(fits).sort((p, q) => q.area - p.area)[0]; if (room) for (const p of who) { out.set(p, room); left.set(room, (left.get(room) ?? 0) - 1); } };
  const lost = place.people.couple.filter((p) => !out.get(p));
  // Two share a bed of 1.2 m, if they have to.
  if (lost.length > 0) take(lost, (r) => (left.get(r) ?? 0) >= 2 || ((left.get(r) ?? 0) === 1 && things(r, IS.bed).some((t) => t.w >= 0.95 && !/house|loft|bunk/.test(t.type))));
  for (const p of place.people.persons) if (!out.get(p)) take([p], (r) => (left.get(r) ?? 0) >= 1 && (p.stage !== 'baby' || has(r, IS.crib)));
  return out;
}
/** Whose room it is, as words: "Tobi's". */
export const ownersOf = (place: Place, room: Room, who = sleepers(place)): string => names([...who].filter(([, r]) => r === room).map(([p]) => p));
/** Where somebody works: the room the stories name, if there is a desk or a bench in it, or else the nearest that has one. */
export function workplace(place: Place, who: Person): Room | null {
  const named = who.room ? place.rooms.find((r) => r.name.toLowerCase() === who.room!.toLowerCase()) ?? null : null;
  return named ?? place.rooms.find((r) => r.uses.has('work') && has(r, IS.desk)) ?? place.rooms.find((r) => has(r, IS.desks)) ?? null;
}
/** A room with those it runs on into that serve the same end: an L, or a kitchen drawn as two rectangles, is one room to those who live in it. */
export function space(r: Room): Room[] {
  const all = [r], same = (o: Room): boolean => o.use === r.use || (['kitchen', 'dining'].includes(o.use) && ['kitchen', 'dining'].includes(r.use));
  for (const q of all) for (const l of q.links) { const o = other(l, q); if (o && l.kind === 'open' && l.w > 1.6 && same(o) && !all.includes(o)) all.push(o); }
  return all;
}
/** A room with what belongs to it alone: the closet, bath, bay or corner that it is open to. */
export function suite(r: Room): Set<Room> {
  const all = new Set([r]), queue = [r];
  for (let q = queue.shift(); q; q = queue.shift()) for (const l of q.links) { const o = other(l, q); if (o && l.kind !== 'door' && !all.has(o) && o.area < r.area && (o.niche === q || isBath(o) || ['closet', 'other', 'play', 'store'].includes(o.use))) { all.add(o); queue.push(o); } }
  return all;
}
/** The openings without a door between a room, with all that belongs to it, and the rest of the home. */
export function gaps(r: Room): Link[] { const own = suite(r); return [...own].flatMap((q) => q.links.filter((l) => l.rooms[1] && l.kind !== 'door' && !own.has(other(l, q)!))); }
export const shuts = (r: Room): boolean => gaps(r).length === 0;

/** Seats that belong together: a sofa with the chairs and tables around it, none farther than 2.6 m from another. */
export function groups(room: Room): Thing[][] {
  const seats = things(room, IS.sofa).concat(things(room, IS.armchair)), out: Thing[][] = [];
  for (const seat of seats) { const near = out.filter((g) => g.some((t) => gap(t, seat) < 1.8)); if (near.length === 0) out.push([seat]); else { near[0]!.push(seat); for (const g of near.slice(1)) { near[0]!.push(...g); out.splice(out.indexOf(g), 1); } } }
  return out;
}
/** Metres between the outlines of two things. */
export function gap(a: Thing, b: Thing): number { const p = boxOf(a), q = boxOf(b); return Math.hypot(Math.max(0, p.x - q.x - q.w, q.x - p.x - p.w), Math.max(0, p.z - q.z - q.d, q.z - p.z - p.d)); }
/** Metres from the back of a thing to the wall of its room that is behind it. */
export function behind(t: Thing): number { const r = t.room!.rect, [ax, az] = t.ahead, back: [number, number] = [t.at[0] - ax * t.d / 2, t.at[1] - az * t.d / 2]; return Math.abs(ax) > Math.abs(az) ? (ax > 0 ? back[0] - r.x : r.x + r.w - back[0]) : az > 0 ? back[1] - r.z : r.z + r.d - back[1]; }
export { apart, beside, holds };
