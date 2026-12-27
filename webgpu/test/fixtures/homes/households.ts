import { at, bath, desk, end, home, mid, type Home, type HomeLook, type Room } from '../../../src/scene/homes/kit';

// Three rough rooms for three households of content/lives, furnished only with ordinary things: to see whether a designer gets on with them, and whether the rooms look lived in.
// node scripts/look.mjs test/fixtures/homes/households.ts --out=<folder> --from="..."
const look = (id: string, name: string, people: HomeLook['people'], palette: Record<string, string>): HomeLook => ({
  id, name, styleKey: 'cottage', style: `A test of ordinary things: ${name.toLowerCase()}`, people, lot: { w: 20, d: 24, street: 'S', ground: 'lawn', context: 'suburb' },
  palette: { wall: '#c9c2b2', trim: '#ecebe4', roof: '#4b4b4d', accent: '#3f6b8c', door: '#3f6b8c', interior: '#eeeae0', ...palette }, window: { w: 0.9, h: 1.2, sill: 0.95 },
}) as HomeLook;
/** The room next door, so that the house has a place for its Core. */
const beside = (room: Room): void => { desk(room, 'N', mid(), { core: true }); };
const done = (h: Home): ReturnType<Home['done']> => { h.roof(h.storeys[0]!, { type: 'gable', ridge: 'x', pitch: 32 }); return h.done(); };

/** Nikolai gets up at three, Elena leaves at seven with her ropes, Mila goes wherever one of them goes. A hall 1.7 m wide with two doors, and flour up to the height of a man. */
function hallOfThree() {
  const h = home(look('try-hall', 'Hall of three hours', [{ id: 'elena', name: 'Elena', age: 34, room: 'Living room' }, { id: 'nikolai', name: 'Nikolai', age: 36, room: 'Living room' }, { id: 'mila', name: 'Mila', age: 1, room: 'Living room' }], { door: '#4d7391' }));
  const g = h.storey('l1', { name: 'Ground floor', outline: [[-4, -3, 4.5, 3]], ceiling: 2.6, floor: 'oak' });
  const wash = g.room('Washroom', [-4, -3, -0.9, 3], { use: 'bath', floor: 'tile' }), hall = g.room('Hall', [-0.9, -3, 0.9, 3], { use: 'hall', floor: 'slate', walls: { kind: 'wainscot', color: '#8fa3ad', lower: '#ece9df', h: 1.75 } as never }), living = g.room('Living room', [0.9, -3, 4.5, 3], { use: 'living' });
  hall.frontDoor('S', mid()); hall.outside('N', mid(), { leaf: 'glazed' }); hall.door(living, at(-0.6)); hall.door(wash, at(-1.2), { style: 'sliding', w: 0.8 });
  wash.window('W', mid()); living.window('E', mid());
  hall.by('W', at(1.55), 'coat-hooks', { w: 1.5, y: 0.78, wears: ['raincoat', 'overcoat', 'small puffer+scarf', 'cardigan', 'bag'], colors: ['#b0604f', '#50555a', '#7a5a3e', '#cfc8b8', '#c9bfa6'], used: 0.8, shelf: true });
  hall.by('W', at(1.5), 'shoe-line', { w: 1.2, pairs: ['boots', 'slippers', 'small boots', 'wellingtons'], used: 0.8, tidy: 0.3 });
  hall.by('E', at(1.6), 'column-radiator', { w: 0.6, h: 0.9, drying: ['gloves'], used: 0.7 }); hall.put('pushchair', hall.at(-0.34, 1.32), 180, { look: 'pram', color: '#24262a', used: 0.6 });
  hall.hang('E', at(2.55), 'fuse-box', 1.75, { look: 'old', used: 0.8 }); hall.hang('W', at(2.65), 'meter-cupboard', 0.4, { look: 'wood', w: 0.36 }); hall.hang('E', at(-2.3), 'plain-shelf', 1.6, { w: 0.9, on: 'cast' });
  hall.by('E', at(0.35), 'broom', { look: 'yard' });
  bath(wash, { with: ['toilet', 'basin', 'shower', 'washer'] }); beside(living);
  return done(h);
}

/** Beatriz comes in orange, Tiago irons one shirt for each application, Leo is six. Six square metres that were stuck on to the house later. */
function washHouse() {
  const h = home(look('try-wash', 'Wash-house', [{ id: 'beatriz', name: 'Beatriz', age: 33, room: 'Front room' }, { id: 'tiago', name: 'Tiago', age: 35, room: 'Front room' }, { id: 'leo', name: 'Leo', age: 6, room: 'Front room' }], { door: '#e0b23a' }));
  const g = h.storey('l1', { name: 'Ground floor', outline: [[-2.6, -1.5, 3, 1.5]], ceiling: 2.3, floor: 'concrete' });
  const wash = g.room('Wash-house', [-2.6, -1.5, -0.4, 1.5], { use: 'laundry', floor: 'concrete', walls: { kind: 'painted-brick', color: '#e4e2d8' } }), front = g.room('Front room', [-0.4, -1.5, 3, 1.5], { use: 'living', floor: 'oak' });
  wash.door(front, at(0.95), { w: 0.76 }); wash.window('W', at(0.35), { w: 0.6, h: 0.6, sill: 1.35 }); front.frontDoor('S', at(1.6)); front.window('E', mid());
  wash.by('W', 0, 'walk-in-shower', { w: 0.85, d: 0.85, used: 0.8, plain: true }); wash.by('N', end(0.12), 'toilet'); wash.by('N', end(0.02), 'toilet-brush');
  wash.by('W', at(0.35), 'washing-machine'); wash.by('E', at(-0.95), 'laundry-sack', { y: 0.95 }); wash.by('W', at(0.98), 'coat-hooks', { w: 0.6, y: 0.75, wears: ['raincoat', 'small hoodie'], colors: ['#d9702e', '#a83a34'], used: 0.7 });
  wash.put('washing-line', wash.middle(0, 0.3), 0, { w: wash.w, h: 2.05, on: 'walls', washing: ['trousers', 'shirt', 'tee', 'socks'], colors: ['#d9702e', '#e9e6dc', '#a83a34', '#4a5560'] });
  wash.by('S', 0.36, 'ironing-board', { leaning: true, used: 0.7 }); wash.by('S', 0.78, 'mop-bucket', { used: 0.8 });
  beside(front); return done(h);
}

/** Anwen comes in on wheels and gets under the basin; Wilfred looks after his moustache; Petra's low basin is for brushes now. */
function bathOnWheels() {
  const h = home(look('try-bath', 'Bath on wheels', [{ id: 'wilfred', name: 'Wilfred', age: 67, room: 'Bedroom' }, { id: 'anwen', name: 'Anwen', age: 65, room: 'Bedroom' }, { id: 'petra', name: 'Petra', age: 9, room: 'Bedroom' }], { wall: '#b58a45', door: '#3d6b4f' }));
  const g = h.storey('l1', { name: 'Ground floor', outline: [[-3, -1.6, 3.6, 1.6]], ceiling: 2.5, floor: 'oak' });
  const wet = g.room('Bathroom', [-3, -1.6, 0, 1.6], { use: 'bath', floor: 'tile' }), room = g.room('Bedroom', [0, -1.6, 3.6, 1.6], { use: 'bed-primary' });
  wet.door(room, at(1), { style: 'sliding', w: 0.95 }); wet.window('W', at(0.5), { w: 0.9, h: 0.8, sill: 1.3 }); room.frontDoor('S', at(2.6)); room.window('E', mid());
  wet.by('N', 0, 'walk-in-shower', { w: 1.3, d: 1, floor: 'tiles', way: 'right', finish: 'chrome', used: 0.5 }); wet.put('shower-stool', wet.at(0.45, 0.45), 0, { look: 'teak' });
  wet.by('N', at(-0.75), 'toilet'); wet.by('N', at(-0.35), 'toilet-brush', { look: 'china' }); wet.by('N', at(-1.12), 'grab-rail', { look: 'fold', y: 0.7 }); wet.by('E', at(-0.9), 'grab-rail', { look: 'bent' });
  wet.by('S', at(-1.5), 'pedestal-sink'); wet.by('S', at(-2.2), 'medicine-cupboard', { look: 'mirror' }); wet.by('S', at(-1.05), 'razor-socket', { look: 'light' }); wet.by('W', at(0.5), 'low-radiator', { w: 0.8, h: 0.5, drying: ['towel'] });
  wet.by('E', at(0.1), 'bathroom-radiator'); wet.put('walking-frame', wet.at(0.62, -0.3), 90, { look: 'rollator' });
  beside(room); return done(h);
}
export const hall = hallOfThree(), wash = washHouse(), tub = bathOnWheels();
