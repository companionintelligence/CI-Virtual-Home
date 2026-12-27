import { at, companionCore, end, home } from '../../../src/scene/homes/kit';

// A small house for looking at things where they would stand: on the floor, on a table, on walls, under the ceiling and in the garden. Nobody lives here.
const W = -5, E = 5, N = -3.6, S = 3.6, LINE = 0.6;
const h = home({
  id: 'things', name: 'Things', styleKey: 'cottage', style: 'A room full of what people own', people: [{ id: 'a', name: 'A', age: 40, room: 'Room' }],
  lot: { w: 26, d: 30, street: 'S', ground: 'lawn', context: 'suburb' }, palette: { wall: '#d9d2c0', trim: '#f4f1e8', roof: '#6b4a3a', accent: '#3f6b5c', door: '#3f6b5c' }, window: { w: 1.1, h: 1.3, sill: 0.9 },
});
const ground = h.storey('l1', { name: 'Ground floor', outline: [[W, N, E, S]], ceiling: 2.7, floor: 'oak', material: 'brick', plinth: { h: 0.4, material: 'stone' } });
h.roof(ground, { type: 'gable', ridge: 'x', pitch: 35, finish: 'tile', overhang: 0.3 });
const room = ground.room('Room', [W, N, LINE, S], { use: 'living' }), hall = ground.room('Hall', [LINE, N, E, S], { use: 'hall' });
hall.door(room, end(0.4), { style: 'cased', w: 1.4 }); hall.frontDoor('S', at(2.2)); for (const x of [-3.6, -1]) room.window('S', at(x)); hall.window('E', at(1.4)); hall.outside('N', at(3.6), { leaf: 'glazed' });

const board = room.by('N', at(-0.8), 'sideboard', { w: 1.8 });
room.on(board, 'telegraph', 0.6, 0, { id: 'telegraph', order: 'Half ahead', other: 'Stand by', h: 0.7 });
room.on(board, 'fruit-bowl-cards', 0); room.on(board, 'volumes', -0.62, 0, { w: 0.4, n: 9, gap: 4 });
room.hang('N', at(-0.8), 'clock-wall', 1.62, { w: 1.6, h: 0.8, columns: 4, text: ['+4 min 10', '-11 min 0', '+0 min 40', '-2 min 30', '+7 min 5', '-0 min 50', '+19 min 0', '-3 min 15'] });
room.by('W', at(-2.1), 'marble-run', { id: 'marble-run', w: 1.5, h: 2.5, run: true }); room.hang('W', at(1.4), 'pad-frames', 1.4);
room.by('N', at(-3), 'glass-hive', { curtain: 0.3 }); room.put('gym-table', [-2.4, 0.8], 0, { w: 2.6, d: 0.9 }); room.over([-4.2, 2.6], 'rope-ladder', { h: 2.4 });
hall.hang('W', at(-1.5), 'on-hooks', 0.86, { w: 1.6, wears: ['jacket', 'work-jacket', 'child', 'hat'] }); hall.by('W', at(-0.3), 'sea-boots', { id: 'sea-boots' });
hall.by('N', at(1.9), 'dumbwaiter', { h: 2.6, gate: 1 }); hall.by('E', at(-1.2), 'grindstone'); hall.hang('E', at(2.9), 'telephone', 1.35, { off: true }); hall.hang('E', at(0.3), 'sign', 1.5, { text: 'Mind the\ntortoise' });
companionCore(room, board, { side: 0.3 });
export const things = h.done();
