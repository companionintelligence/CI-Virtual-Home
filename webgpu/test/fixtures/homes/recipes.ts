import { at, bath, bed, coats, companionCore, desk, dining, end, fireplace, garden, home, kitchen, lounge, mid, pantry, pictures, porch, shelves, underStairs, wardrobe, windowSeat } from '../../../src/scene/homes/kit';

// The ten recipes of docs/DESIGN.md in one house, so that they are built and tested. Not a home for anybody: a sampler.
const W = -7, E = 7, N = -4.5, S = 4.5, /** East of the kitchen. */ K = -1.4, /** East of the hall. */ H = 2, M = 0.2;
const h = home({
  id: 'recipes', name: 'Recipes', styleKey: 'cottage', style: 'A sampler of ten recipes', people: [{ id: 'a', name: 'A', age: 40, room: 'Room in the roof' }, { id: 'b', name: 'B', age: 41, room: 'Room in the roof' }],
  lot: { w: 30, d: 34, street: 'S', ground: 'lawn', context: 'rural' }, palette: { wall: '#d9d2c0', trim: '#f4f1e8', roof: '#6b4a3a', accent: '#3f6b5c', door: '#3f6b5c', keep: ['wall', 'roof', 'door'] },
  window: { w: 1, h: 1.3, sill: 0.9, grid: '2x2' },
});
const ground = h.storey('l1', { name: 'Ground floor', outline: [[W, N, E, S]], ceiling: 2.6, floor: 'oak', material: 'brick', plinth: { h: 0.4, material: 'stone' } });
const upper = h.storey('l2', { name: 'Under the roof', over: ground, outline: [[W, N, E, S]], knee: 1.2, ceiling: 2.6, floor: 'oak' });
h.roof(upper, { type: 'gable', ridge: 'x', pitch: 42, finish: 'tile', overhang: 0.35, gableWindow: false });
const kitch = ground.room('Kitchen', [W, N, K, M], { use: 'kitchen-dining' }), living = ground.room('Living room', [H, N, E, S], { use: 'living' }), hall = ground.room('Hall', [K, M, H, S], { use: 'hall' }), store = ground.room('Pantry', [W, M, W + 2.2, S]), boot = ground.room('Boot room', [W + 2.2, M, K, S], { use: 'laundry', floor: 'slate' }), back = ground.room('Garden hall', [K, N, H, M], { use: 'hall' });
const sleep = upper.room('Room in the roof', [H, N, E, S], { use: 'bed-primary' }), gallery = upper.room('Gallery', [W + 5.6, N, H, S], { use: 'hall' }), tub = upper.room('Bath', [W, M, W + 5.6, S], { use: 'bath' }), work = upper.room('Workroom', [W, N, W + 5.6, M], { use: 'study' });
hall.open(back); hall.door(living, 0.3, { style: 'cased', w: 1.2 }); hall.door(boot, 0.4); boot.door(store, 0.3, { w: 0.76 }); back.door(kitch, end(0.5), { style: 'cased', w: 1.2 }); gallery.door(sleep, at(2.6)); gallery.door(tub, at(2.4)); gallery.door(work, at(-2.6));
const stair = back.stairs(upper, 'E', 0.78, 'S', { going: 0.25 });

// 1. A porch to sit on.
const door = hall.frontDoor('S', mid()), g = garden(h);
porch(door, 1.8, { w: 4.6, posts: { n: 3, style: 'square' }, rail: { style: 'timber' } });
g.put('garden-bench', g.before(door, 0.45, -1.55), 0, { w: 1.2, y: 0 });
// 2. A window seat.
const south = living.window('S', at(4.5), { w: 2, h: 1.6, sill: 0.45 });
windowSeat(living, south, { color: '#c9b48c' });
// 3. A fire between books.
const fire = fireplace(living, 'E', at(0.4), { w: 1.4, style: 'mantel', stack: 'outside' });
shelves(living, 'E', at(fire.at - 1.4), 1.2); shelves(living, 'E', at(fire.at + 1.4), 1.2);
lounge(living, { looks: 'E', along: at(0.4), away: 0.9, w: 2, chairs: 'none' });
// 4. A table in a bay.
const bay = kitch.bay('W', at(-2.1), { w: 2.6, depth: 0.9, form: 'canted' });
dining(kitch, [W + 1.15, bay.at], { seats: 4, rot: 90, w: 1.4, chair: 'windsor-chair' });
// 5. A sink that looks into the garden.
kitch.window('N', at(-3.1), { w: 1.6, sill: 1.05, h: 1.1 });
kitchen(kitch, { walls: [{ side: 'N', units: '. sink dish . hob .', from: 1.6 }, { side: 'S', units: 'fridge pantry .', from: 2.6, to: 4.6 }], color: '#7f9486', top: 'butcher', uppers: 'open' });
// 6. Things to do under the stairs.
underStairs(stair, 'W', 'shelves');
// 7. A pantry and a boot room between the car and the kitchen.
pantry(store, ['W', 'S']); coats(boot, 'E', 1.4, { w: 1.4, children: true, mirror: false }); boot.outside('S', at(-3.4), { w: 0.95 });
// 8. Windows over each other.
for (const v of [-2.9, 2.9]) { living.window('E', at(v), { w: 0.8 }); sleep.window('E', at(v), { w: 0.8, h: 1.1, sill: 0.8 }); }
// 9. A bed under the ridge, wardrobes under the slope, a desk in a dormer.
bed(sleep, 'E', mid(), 'headboard-bed', { w: 1.6 }); wardrobe(sleep, 'W', 0.9, 1.8, { h: 1.9 });
work.dormer('N', at(-4.2), 1.9, 'shed'); desk(work, 'N', at(-4.2), { w: 1.4, core: false }); bath(tub, { with: ['toilet', 'basin', 'bath'] }); tub.window('W', at(1.4), { w: 0.7, h: 0.9 });
// 10. A kitchen garden outside the kitchen door.
g.kitchenGarden([-6.6, -12.6, -0.6, -9.4]); g.path([[0.3, N - 0.6], [0.3, -8.9]], { w: 1.2, surface: 'brick' }); back.outside('N', at(0.3), { leaf: 'french', w: 1.5 });
const side = back.by('W', 0.5, 'console-table', { w: 0.9 }); companionCore(back, side); pictures(back, 'W', at(side.at)); gallery.dormer('N', at(0.3), 1.6, 'shed');
export const recipes = h.done();
