import { describe, expect, it } from 'vitest';
import type { HouseSpec, Opening, Partition, Room, RoomItem, SiteItem } from '../../src/scene/house/types';
import { judge, readPeople, readSpec, RULES, type Finding } from '../../src/scene/homes/rules';
import { boundsOf, HOUSEHOLD, put, room, soundHome, soundHouse, wall, type Box } from './soundHome';

type Household = typeof HOUSEHOLD & { home?: unknown };
/** What a test may do to a sound home. */
class Change {
  constructor(readonly spec: HouseSpec, readonly people: Household) {}
  get level() { return this.spec.levels[0]!; }
  get walls(): Partition[] { return this.level.partitions as Partition[]; }
  set walls(list: Partition[]) { this.level.partitions = list; }
  get site(): SiteItem[] { return this.spec.site!; }
  set site(list: SiteItem[]) { this.spec.site = list; }
  room(name: string): Room { return this.spec.levels.flatMap((l) => l.rooms ?? []).find((r) => r.name === name)!; }
  items(name: string, keep: (i: RoomItem) => boolean, ...more: RoomItem[]): void { const r = this.room(name); r.items = [...(r.items ?? []).filter(keep), ...more]; }
  without(name: string, ...types: string[]): void { this.items(name, (i) => !types.includes(i.type)); }
  call(name: string, other: string, program?: Room['program']): void { Object.assign(this.room(name), { name: other, program }); }
  openings(keep: (o: Opening) => boolean, ...more: Record<string, unknown>[]): void { this.level.openings = [...this.level.openings!.filter(keep), ...more as unknown as Opening[]]; }
  /** Takes the windows of one side away, or those at one place of it. */
  shut(side: string, at?: number): void { this.openings((o) => o.side !== side || o.type === 'door' || (at !== undefined && o.at !== at)); }
  office(headcount = 12): void { Object.assign(this.spec, { use: 'office', office: { headcount } }); }
  garage(box: Box = [2.4, -4.5, 8, -0.5]): void {
    this.walls = this.walls.filter((w) => !(w.from[0] === 5.2)); this.level.rooms = [...this.level.rooms!.filter((r) => r.name !== 'Study' && r.name !== 'Laundry and Store'), room('Garage', box, 'garage', [])];
    this.openings((o) => !(o.side === 'N' && o.at > 2), { side: 'N', at: 5.2, type: 'door', style: 'garage', w: 2.6, h: 2.3 }); this.spec.hero = { ...this.spec.hero!, at: [-2.5, 3.9] };
  }
}
const water = (c: Change): void => { Object.assign(c.spec.lot, { water: { kind: 'lake', sides: ['S'] } }); };
const window = (side: string, at: number, w: number, sill = 0.95): Record<string, unknown> => ({ side, at, type: 'window', w, h: 2.3 - sill, sill });

const judged = (spec: HouseSpec, people: unknown = HOUSEHOLD, rule?: string) => judge(readSpec(spec, readPeople(people)), rule ? RULES.filter((r) => r.id === rule) : RULES);
const words = (list: readonly Finding[]): string[] => list.map((f) => `${f.weight} ${f.where}: ${f.what}`);
/** What in the sound home tells of the people in it. */
const TELLING = /piano|chess|record|book$|easel|toy|telescope|guitar/;

/** A rule, what is done to the home, and what the rule must say then. `house` is the one with two storeys. */
const BROKEN: [rule: string, fault: string, change: (c: Change) => void, says: RegExp, house?: 'house'][] = [
  ['front-door', 'the entrance lies where no door is', (c) => { c.openings((o) => o.type !== 'door'); }, /^must .*no door where/],
  ['door-seen', 'the door turns its back to the street', (c) => { c.spec.lot.street = 'S'; }, /away from the street in the south/],
  ['door-covered', 'no canopy', (c) => { delete (c.level.openings![0] as { canopy?: unknown }).canopy; }, /no roof over it/],
  ['door-climb', 'a floor 1.4 m above the ground', (c) => { c.level.y = 1.4; }, /1\.\d m up to the front door/],
  ['entry-room', 'the door opens into the living room', (c) => { c.call('Entry Hall', 'Lounge', 'living'); }, /opens straight into the Lounge/],
  ['coats', 'no hooks and no closet', (c) => { c.without('Entry Hall', 'wall-hooks'); c.call('Coats', 'Alcove', 'hall'); c.without('Alcove', 'wardrobe'); }, /no wardrobe, no hooks/],
  ['first-sight', 'the refrigerator stands opposite the door', (c) => { c.items('Entry Hall', () => true, put('fridge', -0.15, 0.3, 180)); }, /one looks at the refrigerator/],
  ['guest-toilet', 'the only toilet lies behind the bedroom', (c) => { bathBehindBedroom(c); }, /^must .*every guest walks through the Bedroom/],
  ['path', 'a winding path', (c) => { c.site = [{ type: 'path', path: [[-0.15, -5.2], [-12, -8], [-12, -14], [0, -18]], w: 1.4 } as unknown as SiteItem, ...c.site.filter((s) => s.type !== 'path')]; }, /the path winds/],
  ['tree-before-door', 'a tree before the door', (c) => { c.site.push({ type: 'tree', at: [0, -9], species: 'oval', h: 7 } as unknown as SiteItem); }, /before the front door/],
  ['car', 'nowhere to park', (c) => { c.site = c.site.filter((s) => s.type !== 'driveway' && s.type !== 'carport'); }, /no place for a car/],
  ['garage-front', 'a garage over a third of the front', (c) => { c.garage(); }, /the garage takes 3\d percent of the front/],
  ['shopping', 'the kitchen is reached only through the far door of the living room', (c) => { c.walls[1] = wall([-1.5, -4.5], [-1.5, 4.5], 4.75); c.openings((o) => o.type !== 'slider'); c.walls[0] = wall([-8, -0.3], [-1.5, -0.3], 0.6); }, /to the kitchen one walks \d+ m, through the Living Room/],
  ['waiting', 'visitors arrive in the dark', (c) => { c.office(); c.shut('N', 0.8); }, /without daylight where visitors arrive/],
  ['reach', 'a study without a door', (c) => { noDoor(c, 4, 2); }, /^must Study: .*no door leads into it/],
  ['through', 'a study behind the laundry', (c) => { noDoor(c, 4, 2); c.walls[7] = wall([5.2, -4.5], [5.2, -0.5], 3.2); }, /Study: reached only through the Laundry and Store/],
  ['crossing', 'every room lies behind the sofa', (c) => { loungeInTheMiddle(c); }, /are reached only through it|ways from the front door cross it/],
  ['halls', 'a hall as large as a living room', (c) => { c.call('Living Room', 'Great Hall', 'hall'); }, /m2 of hall/],
  ['private-door', 'openings instead of doors', (c) => { c.walls[3] = { ...c.walls[3]!, doorStyle: 'cased' } as Partition; }, /Bedroom: no door/],
  ['bath-doors', 'a toilet with two doors', (c) => { c.walls[2] = { ...c.walls[2]!, doors: [{ at: 3.1, w: 0.8 }] } as Partition; }, /Guest Toilet: a way through/],
  ['stair', 'a stair 0.6 m wide', (c) => { Object.assign(c.level.stairs as object[] | object, {}); (c.level.stairs as unknown as { w: number }[])[0]!.w = 0.6; }, /a ladder/, 'house'],
  ['dead-end', 'a mudroom without a door to the garden', (c) => { c.call('Study', 'Mudroom', 'hall'); }, /without a door to the outside/],
  ['two-exits', 'an office with one door', (c) => { c.office(); c.openings((o) => o.type !== 'slider'); }, /one door to the outside/],
  ['toilets', 'no toilet', (c) => { c.without('Guest Toilet', 'toilet'); c.without('Bathroom', 'toilet'); }, /^must Whole home: no toilet/],
  ['baths', 'no bathtub', (c) => { c.without('Bathroom', 'bathtub'); }, /^must Whole home: no shower and no bath/],
  ['baths', 'the child walks through the bedroom of the parents', (c) => { bathBehindBedroom(c); }, /^must .*walks past that bed/],
  ['beds', 'no bed for the child', (c) => { c.without("Cleo's Room", 'single-bed'); }, /^must .*Cleo/],
  ['spare-rooms', 'a bedroom for nobody', (c) => { c.people.members.pop(); }, /1 bedroom without anybody/],
  ['climbing', 'a woman of eighty sleeps upstairs', (c) => { c.people.members[0]!.age = 80; }, /Ada, 80, climbs 1 stair to bed/, 'house'],
  ['near-parents', 'a child of four sleeps on another floor', (c) => { Object.assign(c.people.members[2]!, { age: 4, sleepsIn: 'Living Room' }); }, /Cleo, 4, sleeps on another floor/, 'house'],
  ['wardrobe', 'nothing to hang clothes in', (c) => { c.without("Cleo's Room", 'wardrobe'); }, /Cleo's Room: nowhere to hang/],
  ['school-desk', 'no desk for the child', (c) => { c.without("Cleo's Room", 'kids-desk'); }, /no desk for Cleo/],
  ['home-work', 'work in the corridor', (c) => { c.people.members[0]!.room = 'Corridor'; c.items('Corridor', () => true, put('writing-desk', 3, 0.3, 180, { w: 1.2 })); }, /works on a landing or in a hall/],
  ['helpers', 'no washing machine', (c) => { c.call('Laundry and Store', 'Storage', 'hall'); c.without('Storage', 'washing-machine', 'dryer'); }, /no washing machine/],
  ['table', 'no table', (c) => { c.without('Kitchen', 'dining-table'); }, /^must Whole home: no table/],
  ['kitchen', 'no stove', (c) => { c.without('Kitchen', 'range'); }, /^must Kitchen: no stove/],
  ['kitchen', 'too little worktop', (c) => { c.without('Kitchen', 'counter-run'); }, /1\.3 m of worktop for 3 people/],
  ['kitchen-garden', 'no way out of the kitchen', (c) => { c.openings((o) => o.type !== 'slider'); }, /no door to the garden from the kitchen/],
  ['office-rooms', 'nowhere to eat together', (c) => { c.office(); c.without('Kitchen', 'dining-table'); }, /no table where 12 people can eat together/],
  ['life', 'a room that the life of the household asks for', (c) => { c.people.home = { rooms: [{ id: 'bells', name: 'Bell loft', for: ['ben'], m2: 16, beside: ['kitchen'], needs: 'A bench.' }, { id: 'kitchen', name: 'Kitchen', for: ['ben'], m2: 24, beside: ['bells'], needs: '' }] }; }, /no room that could be the Bell loft of 16 m2 \("A bench\."\)/],
  ['narrow', 'a bedroom 2.1 m wide', (c) => { smallRoom(c); }, /Cleo's Room: 2\.1 x 3\.8 m: 2\.1 m is too narrow/],
  ['long', 'a study 2.5 times as long as wide', (c) => { c.walls[6] = wall([4, -4.5], [4, -0.5]); c.walls[7] = wall([5.6, -4.5], [5.6, -0.5]); c.room('Study').bounds = boundsOf([4, -4.5, 5.6, -0.5]); c.room('Laundry and Store').bounds = boundsOf([5.6, -4.5, 8, -0.5]); }, /Study: 1\.6 x 4\.0 m: 2\.5 times/],
  ['small', 'a bedroom of 8 m2', (c) => { smallRoom(c); }, /Cleo's Room: 8\.0 m2, where 8\.5 m2/],
  ['large', 'a bath of 13 m2', (c) => { smallRoom(c); }, /a bath as large as a bedroom/],
  ['order', 'a bath larger than a bedroom', (c) => { smallRoom(c); }, /Bathroom: 13 m2, larger than the Cleo's Room/],
  ['open-floor', 'four rooms without a wall', (c) => { c.walls = c.walls.filter((_, i) => ![0, 1, 3].includes(i)); }, /are one open floor/],
  ['headroom', 'a bedroom under the slope', (c) => { Object.assign(c.spec.levels[1]!, { knee: 0.6 }); c.spec.roofs![0]!.y = 4; }, /one stands upright on/, 'house'],
  ['surprise', 'the same ceiling everywhere', (c) => { delete c.room('Living Room').ceiling; }, /have the same flat ceiling/],
  ['dark', 'a study without a window', (c) => { c.shut('N', 3.8); }, /^must Study: .*without a window/],
  ['little-glass', 'a study with a slit', (c) => { c.shut('N', 3.8); c.openings(() => true, window('N', 3.8, 0.6)); }, /Study: 0\.6 m2 of glass for 11 m2/],
  ['one-side', 'a living room with windows in one wall', (c) => { c.shut('W', 2); c.walls[0] = wall([-8, -0.3], [-1.5, -0.3], 5); }, /Living Room: daylight only from the south/],
  ['view', 'a living room that turns away from the garden', (c) => { c.shut('S', -5.6); c.shut('S', -3); }, /one lives in looks at the garden/],
  ['best-side', 'a store on the side of the lake', (c) => { water(c); c.call('Living Room', 'Storage', 'hall'); }, /percent of the side toward the water belongs to the Storage/],
  ['sofa-view', 'a sofa with its back to the lake', (c) => { water(c); c.items('Living Room', (i) => i.type !== 'sofa', put('sofa', -5.4, 2.9, 180, { w: 2.2 })); }, /its back to the water/],
  ['sink-window', 'a wall before the sink', (c) => { c.shut('N', -5.6); }, /no window before the sink/],
  ['desk-light', 'a desk far from any window', (c) => { c.shut('N', 3.8); }, /more than 4\.5 m from any window/],
  ['blocked-window', 'a television before the window', (c) => { c.items('Living Room', (i) => i.type !== 'daybed', put('tv-stand', -5.6, 4.15, 180, { w: 1.6 })); }, /a tv stand .* before the window in the south/],
  ['wall-view', 'a hedge 2 m before the window', (c) => { c.site.push({ type: 'hedge', path: [[1.6, -7], [9.5, -7]], h: 3.4, w: 0.8 } as unknown as SiteItem); }, /Study: every window looks at a wall/],
  ['small-windows', 'peepholes toward the lake', (c) => { water(c); c.shut('S', -5.6); c.shut('S', -3); c.openings(() => true, window('S', -5.6, 0.6), window('S', -3, 0.6)); }, /2 small windows toward the water/],
  ['street-glass', 'glass down to the floor near the street', (c) => { c.spec.lot.d = 26; c.spec.site = []; c.call('Study', 'Playroom', 'playroom'); c.shut('N', 3.8); c.openings(() => true, { side: 'N', at: 3.8, type: 'glass', w: 2.8, h: 2.4 }); }, /Playroom: 2\.7 m of glass down to the floor faces the street/],
  ['long-look', 'no look through the house', (c) => { c.shut('N', -3); c.shut('N', 0.8); }, /look/],
  ['roofs', 'four roofs of four kinds', (c) => { c.spec.roofs = ['gable', 'hip', 'shed', 'flat'].map((type, i) => ({ over: { x: i * 4 - 8, z: -4.5, w: 4, d: 9 }, y: 3.2, type, pitch: 20 + i * 8 })) as unknown as HouseSpec['roofs']; }, /4 roofs of 4 kinds/],
  ['false-parts', 'a chimney without a fire', (c) => { Object.assign(c.spec.roofs![0]!, { chimney: { at: [4, -2] } }); }, /1 chimney and no fireplace/],
  ['materials', 'four walls of four materials', (c) => { c.level.material = 'brick'; c.level.footprint = [{ ...c.level.footprint[0]!, material: 'timber' }] as typeof c.level.footprint; c.spec.facade = { zones: [{ side: 'N', from: 2, to: 8, material: 'stone' }] } as unknown as HouseSpec['facade']; }, /4 materials/],
  ['window-sizes', 'no window like another', (c) => { let n = 0; for (const o of c.level.openings!) if (o.type === 'window') o.w = 0.7 + 0.2 * n++; }, /\d sizes among/],
  ['lined-up', 'windows beside those below', (c) => { for (const o of c.spec.levels[1]!.openings!) if (o.side !== 'W') o.at = o.at + 0.9; }, /beside, not over/, 'house'],
  ['blank-wall', 'a front without windows', (c) => { c.shut('N'); }, /north front: \d\.\d m of wall without an opening/],
  ['terrace-door', 'a terrace behind the bedroom, which has no door', (c) => { c.site.push(...[{ type: 'patio', at: [4, 6.6], w: 5, d: 3.6 }, { type: 'patio-set', at: [4, 6.6] }] as unknown as SiteItem[]); }, /the patio on the south side has no door/],
  ['pool', 'a pool before the front door', (c) => { c.site.push({ type: 'pool', at: [-6, -8], w: 6, d: 3 } as unknown as SiteItem); }, /between the house and the street/],
  ['outdoor-place', 'nowhere to sit outside', (c) => { c.site = c.site.filter((s) => s.type !== 'patio-set' && s.type !== 'bench'); }, /nowhere outside to sit/],
  ['sunny-seat', 'seats only in the shade', (c) => { c.site = [...c.site.filter((s) => s.type !== 'patio-set' && s.type !== 'bench'), { type: 'patio-set', at: [-5, -6.6] } as unknown as SiteItem]; }, /north of a house/],
  ['bare-terrace', 'an empty terrace of 90 m2', (c) => { c.site.push({ type: 'patio', at: [0, 11], w: 12, d: 7.5 } as unknown as SiteItem); }, /90 m2 with \d things? on it/],
  ['same-height', 'a flat box', (c) => { c.spec.roofs = [{ over: boundsOf([-8, -4.5, 8, 4.5]), y: 3.2, type: 'flat' }] as unknown as HouseSpec['roofs']; }, /a plain box/],
  ['flat-lot', 'a level lot', (c) => { delete c.spec.lot.land; }, /level from edge to edge/],
  ['walls-too-high', 'a wall of 2 m', (c) => { pad(c, { rect: { x: 4, z: 11, w: 8, d: 5 }, y: 1.6, wall: {} }); }, /its wall holds 2\.\d m/],
  ['unused-terrace', 'a level place for nothing', (c) => { pad(c, { rect: { x: 2, z: 12, w: 5, d: 4 }, y: -0.4 }); }, /on which nothing stands/],
  // On a slope the front door gets steps by itself; a door to the garden does not.
  ['door-in-air', 'a door 1.4 m above the ground', (c) => { c.level.y = 1.4; }, /^must Kitchen: its door to the outside ends 1\.\d m above the ground/],
  ['to-the-water', 'no way to the lake', (c) => { water(c); }, /no path, steps or seat lead to the water/],
  ['lot-places', 'a lot with nothing on it', (c) => { c.site = c.site.filter((s) => ['path', 'driveway', 'carport', 'hedge', 'tree'].includes(s.type)); }, /nothing to do or to stay for/],
  ['lot-share', 'lawn up to the walls', (c) => { c.site = c.site.filter((s) => !['hedge', 'tree', 'garden-beds'].includes(s.type)); }, /lawn up to the walls/],
  ['empty-room', 'an empty bedroom', (c) => { c.items('Bedroom', () => false); }, /Bedroom: 15 m2 and nothing in it/],
  ['bare-floor', 'a living room with a sofa in one corner', (c) => { c.items('Living Room', (i) => i.type === 'sofa'); }, /of bare floor/],
  ['sofa-group', 'a table out of reach', (c) => { c.items('Living Room', (i) => i.type !== 'coffee-table', put('coffee-table', -5.4, 2.4, 0, { w: 1.1, d: 0.6 })); }, /a cup is out of reach/],
  ['bed-sides', 'a double bed in the corner', (c) => { c.items('Bedroom', (i) => i.type !== 'platform-bed' && i.type !== 'nightstand', put('platform-bed', 5.1, 3.55, 90, { w: 1.6 })); }, /beside the bed on one side/],
  ['in-front', 'a wardrobe that does not open', (c) => { c.items('Study', () => true, put('wardrobe', 4.6, -2.4, 0, { w: 1 }), put('bookshelf', 4.6, -1.7, 180, { w: 1 })); }, /free between the wardrobe and the bookshelf/],
  ['blocked-door', 'a sofa behind the door', (c) => { c.items('Bedroom', () => true, put('sofa', 4.9, 1.2, 0, { w: 1.6 })); }, /the sofa stands in the way of the door to the Corridor/],
  ['passage', 'cupboards in the corridor', (c) => { c.items('Corridor', () => true, put('dresser', 2.6, 0.4, 180, { w: 1, d: 0.55 })); }, /narrows to about 0\.[2-6] m beside the dresser/],
  ['wrong-age', 'a rocking horse for somebody of fifteen', (c) => { c.people.members[2]!.age = 15; c.items("Cleo's Room", () => true, put('rocking-horse', 0.5, 1.6), put('toy-box', 0.2, 4.1, 180)); }, /in the room of Cleo, 15/],
  ['television', 'a television behind the sofa', (c) => { c.items('Living Room', (i) => i.type !== 'sofa', put('sofa', -5.4, 1, 0, { w: 2.2 }), put('tv-stand', -5.4, -0.05, 0, { w: 1.4 })); }, /television|screen/i],
  ['alike', 'two bedrooms with the same things', (c) => { c.items("Cleo's Room", () => false, ...['platform-bed', 'club-chair', 'dresser', 'guitar-stand'].map((t, i) => put(t, 0, 1.4 + i * 0.8))); }, /furnished like the/],
  ['personal', 'nothing that tells of anybody', (c) => { for (const r of c.level.rooms!) r.items = r.items!.filter((i) => !TELLING.test(i.type)); }, /0 things in all the house/],
  ['personal', 'a household without anything of its own', (c) => { for (const r of c.level.rooms!) r.items = r.items!.filter((i) => !TELLING.test(i.type)); c.level.rooms![0]!.items!.push(put('column-radiator', 0, 0), put('broom', 0, 0), put('router', 0, 0), put('step-stool', 0, 0), put('level-shower', 0, 0)); }, /0 things in all the house/],
  ['whose-room', 'bedrooms like in a hotel', (c) => { c.without('Bedroom', 'guitar-stand', 'open-book'); c.without("Cleo's Room", 'small-toy', 'telescope'); }, /nothing of their own/],
  ['purpose', 'a room for nothing', (c) => { c.call('Study', 'Bonus Room'); c.people.members[0]!.room = 'Bedroom'; }, /Bonus Room: 11 m2 that has no clear use/],
];

/** Takes the door at one place of a wall away; the first door of a wall is `door`, the others are in `doors`. */
function noDoor(c: Change, n: number, at: number): void { const w = c.walls[n]! as Partition & { doors?: { at: number }[] }; c.walls[n] = { ...w, ...(w.door === at && { door: null }), ...(w.doors && { doors: w.doors.filter((d) => d.at !== at) }) } as Partition; }
function bathBehindBedroom(c: Change): void { c.without('Guest Toilet', 'toilet'); noDoor(c, 3, 4.5); c.walls[10] = wall([4, 0.7], [4, 4.5], 0.6); }
function smallRoom(c: Change): void { noDoor(c, 3, 4.5); c.walls[3] = { ...c.walls[3]!, doors: [...(c.walls[3] as unknown as { doors: object[] }).doors, { at: 4.2, w: 0.85 }] } as unknown as Partition; c.walls[9] = wall([0.6, 0.7], [0.6, 4.5]); c.room("Cleo's Room").bounds = boundsOf([-1.5, 0.7, 0.6, 4.5]); c.room('Bathroom').bounds = boundsOf([0.6, 0.7, 4, 4.5]); }
function loungeInTheMiddle(c: Change): void {
  c.call('Coats', 'Entrance', 'foyer'); c.call('Entry Hall', 'Lounge', 'living'); c.items('Lounge', () => false, put('sofa', -0.9, -2.8, 90, { w: 1.8 }));
  c.openings((o) => o.type !== 'door', { side: 'N', at: 1.8, type: 'door', style: 'entry', w: 0.95, h: 2.2, id: 'front' }); c.spec.entry = { level: 'l1', side: 'N', at: 1.8 } as HouseSpec['entry'];
}
function pad(c: Change, more: object): void { const { land } = c.spec.lot; c.spec.lot.land = { ...land!, pads: [...land!.pads!, more as never] }; }

describe('what is no fault', () => {
  const free = (change: (c: Change) => void): string => { const c = new Change(soundHome(), structuredClone(HOUSEHOLD)); change(c); return words(judged(c.spec, c.people, 'door-covered').findings).join(); };
  it('a front door under a canopy that stands on its own posts', () => {
    const bare = (c: Change): void => { delete (c.level.openings![0] as { canopy?: unknown }).canopy; };
    expect(free(bare)).toMatch(/no roof over it/); expect(free((c) => { bare(c); c.site.push({ type: 'canopy', at: [0, -6], w: 5, d: 3 } as unknown as SiteItem); })).toBe('');
  });
  it('a beam under the ceiling over a door', () => {
    const over = (type: string): string => { const c = new Change(soundHome(), structuredClone(HOUSEHOLD)); c.items('Bedroom', () => true, put(type, 4.9, 1.2, 0, { w: 1.6 })); return words(judged(c.spec, c.people, 'blocked-door').findings).join(); };
    expect(over('sofa')).toMatch(/in the way of the door/); expect(over('old-beam')).toBe('');
  });
});

describe('a sound home', () => {
  const { findings, marks, failed } = judged(soundHome());
  it('breaks no rule that is more than a matter of taste', () => { expect(failed).toEqual([]); expect(words(findings.filter((f) => f.weight !== 'taste'))).toEqual([]); });
  it('has high marks', () => { for (const [heading, mark] of Object.entries(marks)) expect(mark, heading).toBeGreaterThan(8.5); });
});

describe('each rule', () => {
  const sound = { home: words(judged(soundHome()).findings), house: words(judged(soundHouse()).findings) };
  it.each<typeof BROKEN[number]>(BROKEN)('%s: %s', (rule, _fault, change, says, house) => {
    expect(sound[house ?? 'home'].filter((w) => says.test(w)), 'before').toEqual([]);
    const c = new Change(house ? soundHouse() : soundHome(), structuredClone(HOUSEHOLD));
    change(c);
    const { findings, failed } = judged(c.spec, c.people, rule);
    expect(failed).toEqual([]); expect(words(findings).join('\n')).toMatch(says);
  });
  it('is tried', () => { expect(RULES.map((r) => r.id).filter((id) => !BROKEN.some(([rule]) => rule === id))).toEqual([]); });
  it('says why it matters and what to do', () => { for (const r of RULES) { expect(r.why, r.id).toMatch(/\.$/); expect(r.hint, r.id).toMatch(/[.?]$/); } expect(new Set(RULES.map((r) => r.id)).size).toBe(RULES.length); });
});
