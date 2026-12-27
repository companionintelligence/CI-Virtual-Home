import { at, companionCore, home } from '../../../src/scene/homes/kit';

// A second small house for looking at things: a passage, a workshop, a larder and a washroom, each door and tap of a plain range. Nobody lives here.
const W = -5.4, E = 5.4, N = -3.8, S = 3.8, A = -1.2, B = 1.3;
const h = home({
  id: 'trades', name: 'Trades', styleKey: 'cottage', style: 'Rooms full of what people work with', people: [{ id: 'a', name: 'A', age: 40, room: 'Workshop' }],
  lot: { w: 26, d: 30, street: 'S', ground: 'lawn', context: 'suburb' }, palette: { wall: '#d3cdbf', trim: '#f1eee4', roof: '#5f5a52', accent: '#7b4a3a', door: '#54483c', fittings: 'china' }, window: { w: 1.1, h: 1.3, sill: 0.9 },
});
const ground = h.storey('l1', { name: 'Ground floor', outline: [[W, N, E, S]], ceiling: 2.7, floor: 'oak', material: 'brick', plinth: { h: 0.4, material: 'stone' } });
h.roof(ground, { type: 'gable', ridge: 'x', pitch: 35, finish: 'tile', overhang: 0.3 });
const shop = ground.room('Workshop', [W, N, A, S], { use: 'living' }), hall = ground.room('Passage', [A, N, B, S], { use: 'hall' }), larder = ground.room('Kitchen', [B, N, E, 0.9], { use: 'kitchen' }), wash = ground.room('Washroom', [B, 0.9, E, S], { use: 'bath', palette: { fittings: 'chrome' } });
hall.frontDoor('S', at(0)); hall.door(shop, at(1.4), { w: 0.85 }); hall.door(larder, at(-1.2), { w: 0.85 }); hall.door(wash, at(2.2), { w: 0.8 });
for (const x of [-4.2, -2.4]) shop.window('S', at(x)); shop.window('W', at(1.6)); larder.window('E', at(-1.4)); wash.window('E', at(2.4), { w: 0.7, h: 0.9, sill: 1.2 });

// The workshop: a stove, a bench with the small things, walls that hold the rest.
shop.by('N', at(-1.95), 'small-stove', { kettle: 'blue', lit: true, sock: true }); shop.hang('N', at(-3.7), 'rope-coils', 1.45, { w: 1.5, text: ['60 m', '40 m', 'Old'] }); shop.by('N', at(-3), 'driver-seat', { turn: 20 });
const bench = shop.by('W', at(-0.6), 'writing-desk', { w: 2, d: 0.7 }); shop.on(bench, 'metronome', -0.75); shop.on(bench, 'brass-scales', -0.3); shop.on(bench, 'stamps', 0.25); shop.on(bench, 'damp-dial', 0.6); shop.on(bench, 'glue-cup', 0.83);
shop.hang('W', at(-0.6), 'clamp-rail', 1.35, { w: 1.6 }); shop.by('W', at(3.1), 'tenor-horn'); shop.put('handprints', [-2.2, 2.9]); shop.hang('N', at(-2.7), 'boathook-outline', 2.15, { w: 2.2 }); shop.over([-3.2, 1.5], 'violin-line', { w: 2.4 }); shop.put('paper-kitchen', [-3.3, 2.6], 180); shop.hang('E', at(-1.4), 'notice-board', 1.25); shop.hang('E', at(2.7), 'barometer', 1.35, { look: 'banjo', w: 0.26, h: 0.92 });
// The passage: coats that hang flat, keys, the line of the bus, somebody's drawings.
hall.hang('W', at(-1.2), 'coat-hooks', 0.62, { narrow: true, w: 1.4, wears: ['parka', 'scarf', 'small raincoat', 'tweed', 'bag'] }); hall.hang('E', at(0.6), 'hook-board', 1.3, { holds: 'keys' }); hall.hang('E', at(-2.7), 'child-drawings', 1.15); hall.hang('W', at(2.8), 'line-plan', 1.45); hall.hang('N', at(0), 'blind-mirror', 1.15); hall.hang('W', at(0.3), 'certificates', 1.4);
// The kitchen and the washroom.
larder.by('N', at(2.3), 'sink-run', { w: 1.2 }); larder.by('N', at(4.4), 'pantry-shelves'); larder.by('S', at(4.4), 'flour-bin', { scoop: true }); larder.by('S', at(3), 'bread-peel', { n: 2, w: 0.62 }); larder.hang('N', at(3.4), 'knife-rack', 1.35);
wash.by('N', at(4.6), 'tray-shower'); wash.by('N', at(3), 'pedestal-sink'); wash.by('S', at(2), 'ladder', { look: 'steps' });
companionCore(shop, bench, { side: 0.95 });
export const trades = h.done();
