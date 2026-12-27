import type { Vec3 } from '../scene/geometry/MeshBuilder';
import type { HomePlan, PlanRoom } from '../scene/plan';
import type { Place as Own } from './places';
import type { Spot } from './types';

/** What a room is there for. */
export type RoomUse = 'kitchen' | 'dining' | 'living' | 'work' | 'hall' | 'garden' | 'utility' | 'bed' | 'bath' | 'child' | 'other';
/** What one does at a thing. */
export type ThingUse = 'core' | 'counter' | 'table' | 'desk' | 'sofa' | 'chair' | 'shelf' | 'window' | 'bench' | 'plants' | 'door';
/** A place of a home with what its room is there for, so that a day can ask for "a window in the living room" in whatever home it is told. */
export interface Place extends Spot { use: RoomUse; thing: ThingUse; /** Index of the room. */ zone: number; /** The place it is, for whoever has a body. */ own: Own }

type SpotPlan = Pick<HomePlan, 'rooms'>;

/** Read from the first that fits, so "Kids' Bath" is a bath and "Garden Lounge" a place to sit. */
const ROOMS: readonly (readonly [RoomUse, RegExp])[] = [
  ['bath', /bath|shower|powder|ensuite|\bwc\b|toilet|washroom|spa/i], ['child', /kid|child|nursery|play|girl|boy|toy/i], ['bed', /bed|sleep|suite|dressing|closet|wardrobe|guest room/i], ['utility', /laundry|utility|garage|stor|mud|pantry|cellar|carport|plant room|scullery|bin |comms|server/i],
  ['kitchen', /kitchen|pantry bar|tea point/i], ['work', /study|office|desk|workshop|studio|craft|bench|lab|meeting|bay|counter|reception|packing|yard|shop|print|consult|treatment|board/i], ['dining', /dining|breakfast|canteen/i], ['living', /living|lounge|family|great|sitting|salon|den|library|sunroom|sun room|garden room|reading|fireside|loft|tv room|common|break/i],
  ['hall', /hall|foyer|entry|landing|stair|vestibule|lobby|passage|gallery|entrance|corridor/i],
];
/** The same from what a home designed here says itself: "Petra's room" is a child's, and "White room with the clocks" one to live in. */
const PROGRAMS: Readonly<Record<string, RoomUse>> = {
  living: 'living', den: 'living', media: 'living', library: 'living', sunroom: 'living', bar: 'living', kitchen: 'kitchen', 'kitchen-dining': 'kitchen', dining: 'dining',
  study: 'work', studio: 'work', workspace: 'work', meeting: 'work', foyer: 'hall', hall: 'hall', 'bed-kid': 'child', nursery: 'child', playroom: 'child', 'bed-primary': 'bed', 'bed-guest': 'bed',
  bath: 'bath', ensuite: 'bath', powder: 'bath', laundry: 'utility', garage: 'utility', outdoor: 'garden',
};
export const useOf = (room: Pick<PlanRoom, 'name' | 'indoor' | 'program'>): RoomUse => { const found = PROGRAMS[room.program ?? ''] ?? ROOMS.find(([, name]) => name.test(room.name))?.[0]; return found === 'bath' || room.indoor ? found ?? 'other' : 'garden'; };

/** Nobody is met here: neither where people wash, sleep or keep to themselves, nor in a child's room. */
export const CLOSED: ReadonlySet<RoomUse> = new Set(['bath', 'bed', 'child', 'utility']);

/** What one is at there, for a place that people use. */
function thingOf({ use, item }: Own): ThingUse | null {
  if (use === 'sit') return /sofa|loveseat|sectional|settee|couch|daybed/.test(item) ? 'sofa' : /bench|swing|lounger/.test(item) ? 'bench' : 'chair';
  return use === 'open' ? null : use === 'plant' ? 'plants' : use === 'sink' || use === 'stove' ? 'counter' : use;
}

/** The places of a home for whoever is met in it: those of `placesOf`, but for rooms where people keep to themselves, and always those by the Core. */
export function spotsOf(plan: SpotPlan, places: readonly Own[]): Place[] {
  const rooms = new Map(plan.rooms.map((room, zone) => [room.id, { zone, use: useOf(room), eats: room.program === 'kitchen-dining' }]));
  // Where one room is for cooking and for eating, people dine at its table and on its chairs.
  return places.flatMap((own): Place[] => { const { zone, use, eats } = rooms.get(own.room)!, thing = thingOf(own); return thing === null || (CLOSED.has(use) && thing !== 'core') ? [] : [{ ...own, use: eats && (thing === 'table' || thing === 'chair' || thing === 'sofa') ? 'dining' : use, thing, zone, own }]; });
}

/** What a day asks for: the uses and things that would do, the best first, and a room by its name when a person has one of their own. */
export interface Wish { room?: string | null; uses?: readonly RoomUse[]; things?: readonly ThingUse[] }

/** The spots that fit a wish, the best first. A room that is asked for by name goes before all others, and in it the things in their order; then the uses, likewise. */
export function fitting(spots: readonly Place[], { room = null, uses = [], things = [] }: Wish): Place[] {
  const order = (list: readonly string[], value: string): number => { const at = list.indexOf(value); return at < 0 ? list.length : at; };
  return spots.filter((s) => (room !== null && s.room === room) || uses.includes(s.use)).filter((s) => things.length === 0 || things.includes(s.thing) || (room !== null && s.room === room))
    .map((s) => ({ s, rank: (room !== null && s.room === room ? 0 : 100 + order(uses, s.use) * 10) + order(things, s.thing) })).sort((a, b) => a.rank - b.rank).map(({ s }) => s);
}

/** Where the light hangs when its companion is at a spot: over what one's hands are at, before the chest of somebody seated, or at the height of the eyes in a window. */
export function hover(spot: Place): Vec3 {
  if (spot.thing === 'core') return [spot.hands![0], spot.hands![1] + 0.16, spot.hands![2]];
  if (spot.hands) return [spot.hands[0], Math.min(spot.hands[1] + 0.42, spot.approach[1] + 1.5), spot.hands[2]];
  const rad = Math.PI / 180, s = Math.sin(spot.turn * rad), c = Math.cos(spot.turn * rad), out = spot.thing === 'window' ? 0.12 : 0.1;
  return [spot.at[0] + s * out, spot.approach[1] + (spot.kind === 'seat' ? 1.05 : 1.45), spot.at[2] + c * out];
}
