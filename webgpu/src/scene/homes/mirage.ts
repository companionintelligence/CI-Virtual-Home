import { at, bath, bed, companionCore, desk, dining, end, garden, home, kitchen, mid, pad, type Thing, wardrobe } from './kit';
import { part } from '../house/parts';

// Four boxes of concrete that three brothers poured with one mixer, a storey for every good spell of summers: each roof is the terrace of the storey above it, and on calm mornings the whole stair stands on its head in the lake.
// Inside, the same thing once more: from the front door one straight line of forty-four steps goes down through the house to the doors of the boat house.
const W = -7.9, E = 6.5, N = -15, S = -7;
/** On the floor one lives on: where the front part begins in the west, its back, and the line between hall and kitchen. */ const FRONT = -3.9, BACK = -12.6, LINE = -11.6;
/** The long stair, on every storey, in line with the front door. */ const SW = -1.3, SE = 0;
/** Floors of the bedrooms, of Selam's storey and of the boat house, and the lake. */ const BEDS = -2.7, LOW = -5.4, BOAT = -8.04, LAKE = -8.4;
/** South walls of those three, each a terrace further out. */ const S3 = -3.6, S2 = 0.9, S1 = 6.4;
/** Ends of the three lower boxes from west to east. */ const W3 = -4.5, E3 = 7.7, W2 = -3.5, E2 = 3.9, W1 = -4.4, E1 = 2;
const CREAM = '#e6dcc0', GREEN = '#1f4a3d', BARE = '#aaa69b', LEAD = '#b5432e';

const lot = { w: 30, d: 40, street: 'N', ground: 'lawn', context: 'rural' } as const;
const h = home({
  id: 'mirage', name: 'The Mirage', styleKey: 'modern', number: 12, style: 'A stair of concrete terraces, one for every good spell of summers, that stands on its head in the lake on calm mornings',
  people: [
    { id: 'hana', name: 'Hana', age: 49, does: 'finds a theatre, a surgeon and a driver for a heart, by telephone', room: 'Bedroom' }, { id: 'dawit', name: 'Dawit', age: 51, does: 'skipper of the ferry, until the bridge opens', room: 'Bedroom' },
    { id: 'selam', name: 'Selam', age: 15, does: 'year ten, and deckhand on Saturdays', room: 'Selam’s room' }, { id: 'bruk', name: 'Bruk', age: 19, does: 'shows films at night and prints photographs by day', room: 'Bruk’s room' },
  ],
  lot: { ...lot, open: true, water: { y: LAKE, sides: ['S'] } as never, shows: { eye: [11, -4, 34], target: [0.7, -3.5, 1] }, land: {
    heights: [
      ...[-15, -9, 0, 9, 15].flatMap((x) => [[x, -20, 0], [x, -13, -0.05]] as const),
      [-15, -8, -0.3], [-9, -8, -0.3], [-15, -3.4, -2.6], [-6, -3.4, -2.7], [-15, 1, -5], [-4.7, -1.6, -4.3], [-5, 1, -5.25], [-15, 6.4, -7.7], [-6, 6.4, -8],
      [8.2, -7.4, -0.12], [10.2, -7.9, -0.26], [15, -8, -0.4], [8.4, -3.4, -2.8], [12, -3.4, -2.8], [15, -3.4, -2.9], [4.6, 1, -5], [8, 1, -4.9], [15, 1, -5.1], [6, 3, -5.6], [2.7, 5.9, -7.5], [6, 6.2, -7.65], [9.6, 6.2, -7.6], [15, 4, -6.4], [5, 8.1, -8.1], [15, 8.4, -8],
      [-15, 9.6, -8.25], [-7, 10, -8.35], [7, 10, -8.35], [15, 10.4, -8.3], [-15, 13, -9.4], [0, 13, -9.6], [15, 13, -9.4], [-15, 20, -12], [0, 20, -12.4], [15, 20, -12],
    ], uneven: 0.12,
    pads: [
      pad([-9, -20, E + 3, N], -0.06), pad([-5.4, S1, 9.7, 10], BOAT - 0.06, { wall: { kind: 'concrete', color: BARE } }),
      pad([E2 + 0.25, S3 + 0.2, 10.95, -2.1], -2.82, { wall: { kind: 'concrete', color: BARE, rail: { style: 'metal', color: LEAD } } } as never), pad([E1 + 0.25, 2.4, 6, 3.5], -5.38, { wall: { kind: 'concrete', color: BARE, rail: { style: 'metal', color: LEAD } } } as never),
    ],
    country: { kind: 'lakeside', opens: 180, drop: 8, rise: 70, water: 'lake', calm: true, woods: 0.45, rock: 'granite', settled: 'village' },
  } },
  palette: { wall: CREAM, trim: BARE, roof: BARE, accent: LEAD, door: GREEN, interior: '#efe9d8', fittings: 'chrome', keep: ['wall', 'trim', 'roof', 'accent', 'door', 'interior'] } as never,
  because: {
    halls: 'The long stair is the idea of the house: one straight line from the front door to the boat, with a window at every landing.', 'stair: Boat house': 'The stair ends where the boat lies; nobody goes down there for anything else.',
    'toilets: Water level': 'The nearest one is fourteen steps up, beside the shower.', 'sofa-view': 'The bench faces the white wall, because that is where the films are shown.',
    roofs: 'Four flat roofs are the four steps of the stair, and each is the terrace of the storey above it.', 'window-sizes': 'They are squares, alone or in pairs; the ribbon over the counter, the slits of the stair and the doors of the boat house are the exceptions one is meant to see.',
    'empty-room: Boat house': 'The green boat lies in it.', 'empty-room': 'It is the stair and nothing else.', through: 'The chart room and the kitchen share a stove, and he likes to hear the others while he copies.',
  },
  window: { w: 1.1, h: 1.1, sill: 0.95, grid: 'none', frame: GREEN }, doors: { color: CREAM, h: 2 }, mouldings: 'plain',
  facade: { zones: (['l3', 'l2', 'l1'] as const).map((level) => ({ level, yFrom: 2.24, material: 'stucco', color: GREEN })) } as never,
});

const boat = h.storey('l1', { name: 'Water level', y: BOAT, ceiling: 2.42, floor: 'concrete', material: 'stucco', outline: [[W1, S2, E1, S1], [SW, -2.4, SE, S2]] });
const low = h.storey('l2', { name: 'Selam’s level', y: LOW, ceiling: 2.48, floor: 'concrete', material: 'stucco', outline: [[W2, S3, E2, S2], [SW, -7, SE, S3]] });
const beds = h.storey('l3', { name: 'Bedroom level', y: BEDS, ceiling: 2.48, floor: 'concrete', material: 'stucco', outline: [[W3, -7.9, E3, S3], [SW, LINE, SE, -7.9], [SE, -10.4, 4.2, -7.9]] });
const top = h.storey('l4', { name: 'Lane level', y: 0, ceiling: 2.5, floor: 'concrete', material: 'stucco', outline: [[W, BACK, E, S], [FRONT, N, E, BACK]] });
for (const box of [[W, BACK, E, S], [FRONT, N, E, BACK]] as const) h.roof(box as never, { from: top, type: 'flat', parapet: 0, overhang: 0, finish: 'membrane', color: '#8f8c84', trim: BARE, bare: true });
h.roof([W3, -7.9, E3, S3], { from: beds, type: 'flat', parapet: 0.5, overhang: 0, finish: 'membrane', color: BARE, trim: BARE, skylights: [{ at: [1, -5.1], w: 0.9, d: 0.9 }] });
h.roof([W2, S3, E2, S2], { from: low, type: 'flat', parapet: 0.5, overhang: 0, finish: 'membrane', color: BARE, trim: BARE });
h.roof([W1, S2, E1, S1], { from: boat, type: 'flat', parapet: 0.5, overhang: 0, finish: 'membrane', color: BARE, trim: BARE });

// Rooms --------------------------------------------------------------------------------------------------------
/** No lamps but those that somebody screwed there. */ const own = { fixtures: { ceiling: 'none', pendants: 0 } as never }, bare = { ...own, bare: true };
const all = ['hana', 'dawit', 'selam', 'bruk'], worn = 'concrete' as const, lime = { kind: 'plaster', color: '#f1ead8' } as const;
const hall = top.room('Upper hall', [SW, N, 1.6, LINE], { ...bare, use: 'foyer', for: all, floor: worn, walls: lime });
const coatsNook = top.room('Coats', [1.6, -13.1, 3.2, LINE], { ...bare, use: 'foyer', for: all, floor: worn, walls: lime });
const cabin = top.room('The cabin', [FRONT, N, SW, BACK], { ...bare, use: 'study', for: ['hana'], floor: 'oak', walls: { kind: 'timber', color: '#8a5a34' } });
const wc = top.room('Guest toilet', [1.6, N, 3.2, -13.1], { ...bare, use: 'powder', floor: { kind: 'tile', color: '#5f7f74' }, walls: lime });
const chart = top.room('Chart room', [3.2, N, E, LINE], { ...bare, use: 'study', for: ['dawit', 'selam'], floor: 'oak', walls: lime });
const cook = top.room('Kitchen', [SE, LINE, E, S], { ...own, use: 'kitchen', for: all, floor: worn, walls: lime });
const sit = top.room('Sitting room', [W, BACK, SW, S], { ...own, use: 'living', for: all, floor: 'oak', walls: lime });
const head = top.room('Stairhead', [SW, LINE, SE, S], { ...bare, use: 'hall', for: all, floor: worn, walls: lime });

const stair3 = beds.room('The long stair', [SW, LINE, SE, S3], { ...bare, use: 'hall', for: all, floor: worn, walls: lime });
const pass = beds.room('Passage', [SE, -7.9, 3.2, -6.75], { ...bare, use: 'hall', for: all, floor: worn, walls: lime });
const dark = beds.room('Darkroom', [SE, -10.4, 4.2, -7.9], { ...bare, use: 'studio', for: ['bruk'], floor: worn, walls: { kind: 'plaster', color: '#7c2f26' } });
const tub = beds.room('Bathroom', [SE, -6.75, 3.2, S3], { ...own, use: 'bath', for: all, floor: { kind: 'tile', color: '#7f9c8f' }, walls: { kind: 'tile', color: '#8fb3a0' } });
const sleep = beds.room('Bedroom', [3.2, -7.9, E3, S3], { ...own, use: 'bed-primary', for: ['hana', 'dawit'], floor: 'oak', walls: lime });
const bruk = beds.room('Bruk’s room', [W3, -7.9, SW, S3], { ...own, use: 'bed-kid', for: ['bruk'], floor: 'oak', walls: { kind: 'paint', color: '#4b5557' } });

const stair2 = low.room('Stair, by Selam', [SW, -7, SE, S2], { ...bare, use: 'hall', for: all, floor: worn, walls: lime });
const selam = low.room('Selam’s room', [SE, S3, E2, S2], { ...own, use: 'bed-kid', for: ['selam'], floor: 'oak', walls: lime });
const wash = low.room('Laundry', [W2, S3, SW, -1.1], { ...bare, use: 'laundry', for: all, floor: { kind: 'tile', color: '#8d8a80' }, walls: lime });
const splash = low.room('Shower room', [W2, -1.1, SW, S2], { ...own, use: 'bath', for: ['selam', 'dawit'], floor: { kind: 'tile', color: '#8d8a80' }, walls: { kind: 'tile', color: '#e4e0d2' } });

const stair1 = boat.room('Stair, by the water', [SW, -2.4, SE, S2], { ...bare, use: 'hall', for: all, floor: worn, walls: lime });
const shed = boat.room('Boat house', [W1, S2, E1, S1], { ...bare, use: 'workspace', for: all, floor: worn, walls: lime });

// Ways ---------------------------------------------------------------------------------------------------------
const front = hall.frontDoor('N', at(-0.65), { leaf: 'single', w: 0.95, h: 2, color: GREEN, porthole: true, transom: 0.24, canopy: { kind: 'flat', depth: 1.1, extend: 0.7, color: BARE, supports: 'none' } } as never);
hall.open(head); hall.open(coatsNook); hall.door(cabin, at(-13.75), { w: 0.8 }); hall.door(sit, at(-12.1), { w: 0.85 }); hall.door(cook, at(1.08), { w: 0.85 }); coatsNook.door(wc, at(2.45), { w: 0.75 });
cook.door(chart, at(4.85), { w: 0.85 }); head.door(cook, at(-7.66), { style: 'cased', w: 1 }); head.door(sit, at(-7.66), { style: 'glazed', w: 0.9 });
const out = head.outside('S', at(-0.65), { leaf: 'glazed', w: 0.95, h: 2.05, color: GREEN });
stair3.open(pass); stair3.door(bruk, at(-7.31), { w: 0.8 }); pass.door(dark, at(1.6), { w: 0.8 }); pass.door(tub, at(1.6), { w: 0.8 }); pass.door(sleep, at(-7.32), { w: 0.85 });
const dawn = sleep.outside('S', at(4.58), { leaf: 'glazed', w: 0.85, h: 2.05, color: GREEN });
stair2.door(selam, at(-2.7), { w: 0.85 }); stair2.door(wash, at(-2.7), { w: 0.85 }); wash.door(splash, at(-2.92), { w: 0.75 }); const deck = selam.outside('S', at(0.75), { leaf: 'glazed', w: 0.9, h: 2.05, color: GREEN });
stair1.open(shed);
/** Glazed leaves that fold away to both sides: from May to October they stand open. */ const gates = shed.outside('S', at(-1.9), { type: 'slider', w: 3.6, h: 2.2, color: GREEN, frame: GREEN, grid: '2x4', folding: { to: 'both', leaves: 4, open: 1 } } as never);
void [front, out, dawn, deck, gates];

const flight = { kind: 'straight', w: 1.1, going: 0.26, style: 'closed', treads: 'concrete' as never, stringer: '#a29d92' } as const;
stair3.stairs(top, 'W', at(-9.78), 'N', flight); stair2.stairs(beds, 'W', at(-5.02), 'N', flight); stair1.stairs(low, 'W', at(-0.51), 'N', flight);
/** The rails of the stair are painted like all the others. */ for (const [y, a, b] of [[0, -7.93, -7.93], [BEDS, -6, -5], [LOW, -1.6, -0.6]] as const) h.site.push({ type: 'fence', y, path: [[SW + 0.1, a], [SE - 0.1, b]], style: 'metal', color: LEAD } as never);

// Windows ------------------------------------------------------------------------------------------------------
/** Square ones like those of a ship, alone or two in one frame; and one ribbon, over the counter and round the corner. */ const two = { w: 2.2, grid: '2x1' } as const;
cook.window('S', end(0), { w: 5.2, h: 1.1, sill: 1.02, around: { side: 'E', w: 1.7 } } as never);
sit.window('S', at(-6.3), two as never); sit.window('S', at(-3.2), two as never); sit.window('W', at(-11.3)); sit.window('W', at(-8.3)); chart.window('N', at(4.95), two as never);
wc.window('N', mid(), { w: 0.55, h: 0.55, sill: 1.35, head: 'round', grid: 'none' } as never); cabin.window('N', at(-2.6), { w: 0.9, h: 0.22, sill: 1.5 });
sleep.window('S', at(6.3)); sleep.window('E', at(-4.6)); bruk.window('S', at(-3)); bruk.window('W', at(-4.6));
for (const [room, h2] of [[stair3, 2], [stair2, 2]] as const) room.window('S', mid(), { w: 0.4, h: h2, sill: 0.2 });
selam.window('S', at(2.6), { ...two, sill: 0.78 } as never); /** Glass bricks, or as near to them as a window with small panes comes. */ wash.window('W', at(-1.8), { w: 1.2, h: 0.6, sill: 1.5, grid: '6x3', frame: BARE } as never); splash.window('W', at(0.05), { w: 1.1, h: 0.4, sill: 1.65 });
shed.window('W', at(4.9)); shed.window('S', at(1.05)); shed.window('E', at(5.2));

// Things -------------------------------------------------------------------------------------------------------
// What hangs in this house hangs before its own outline, painted in grey.
const GREY = '#858b8d', lamp = (room: typeof hall, p: readonly [number, number], color = LEAD, drop = 0.6): void => { room.over(p as [number, number], 'enamel-lamp', { h: drop, color }); };
hall.by('E', at(-14.62), 'on-hooks', { w: 0.56, wears: ['oilskin', 'jacket'], colors: ['#d9a62e', '#3c4a57'], hook: 'iron' });
hall.hang('E', at(-13.7), 'outline-wall', 1.5, { id: 'hook-wall', w: 1.15, h: 0.36, d: 0.1, color: GREY, holds: ['cap', 'flask', 'torch', 'cap', 'key', 'key'], gone: ['4', '6'] }); hall.hang('E', at(-13.7), 'outline-wall', 0.68, { w: 1.15, h: 0.76, d: 0.1, color: GREY, holds: ['umbrella', 'bag', 'clarinet', 'umbrella', 'rope'], gone: ['4'] });
hall.by('N', at(0.78), 'bench', { w: 1.3, d: 0.36, h: 0.45, color: '#7a4a26' }); hall.hang('N', at(0.78), 'sign', 0.98, { id: 'tariff-board', look: 'enamel', w: 0.66, h: 0.48, color: '#f1eee4', ink: '#23497f', text: 'Sheep, per score\nPerambulators\nMotor cars\nElephants by arrangement' });
hall.hang('W', at(-14.55), 'on-nail', 1.35, { id: 'wheelhouse-key', what: 'key', outline: true, color: '#b58a3c' }); hall.by('W', at(-12.95), 'shoe-row', { id: 'call-shoes', w: 0.34, n: 1 }); hall.put('door-mat', [-0.65, -14.5]); hall.over([-0.1, -13.2], 'ceiling-light', { w: 0.3, d: 0.3 });
coatsNook.by('S', at(2.35), 'coat-hooks', { w: 1.3, wears: ['parka', 'raincoat', 'scarf', 'bag', 'cap'] }); coatsNook.over([2.4, -12.35], 'ceiling-light');

// The cabin: two telephones on a folded towel, squared paper, one chair, and a clock that is right.
const call = desk(cabin, 'N', at(-2.6), { id: 'call-table', w: 1.5, d: 0.6, chair: 'windsor-chair', lamp: false, set: 'clear', color: '#7a4a28' });
for (const [x, color] of [[-0.28, '#26282b'], [0.08, '#b5432e']] as const) cabin.on(call.desk, 'desk-device', x, 0, { n: 3, color }); cabin.on(call.desk, 'desk-lamp', 0.6, 0.02, { color: '#2f6b4f' }); cabin.on(call.desk, 'notepad', 0.36, 0.1); cabin.on(call.desk, 'jar', -0.6, -0.1, { n: 1 });
cabin.hang('W', at(-13.8), 'wall-sheet', 1.15, { w: 1.1, h: 0.8, n: 1 }); cabin.hang('N', at(-3.45), 'wall-clock', 1.6); cabin.by('S', at(-3.2), 'low-bookshelf', { w: 1, h: 1.1 }); cabin.over([-2.5, -13.5], 'ceiling-light');

wc.by('N', at(2.4), 'toilet'); wc.by('E', at(-14.2), 'low-basin'); wc.by('E', at(-14.7), 'towel-ring-set', { y: 1.1 }); wc.hang('W', at(-14.1), 'wall-sheet', 1.05, { w: 0.42, h: 0.6, n: 2 }); wc.over([2.4, -13.7], 'ceiling-light');

// Chart room: the table under the north light, sixty-three logbooks lying flat, and a stove that stands back to back with the one in the kitchen.
const copy = desk(chart, 'N', at(4.95), { id: 'copy-desk', w: 1.9, d: 0.72, chair: 'windsor-chair', set: 'paper', color: '#7a4a26' }); chart.on(copy.desk, 'hand-lens', -0.2, 0.18); chart.on(copy.desk, 'field-glasses', 0.74, 0.02);
for (const [i, y] of [0.06, 0.54, 1.02].entries()) { const board = chart.hang('E', at(-13.32), 'plain-shelf', y, { w: 1.36, d: 0.3, h: 0.16 }); chart.on(board, 'volumes', 0, 0, { ...(i === 1 && { id: 'logbooks', gap: 11 }), n: 21, flat: true, w: 1.2, h: 0.29, d: 0.26, color: '#8d8c82', back: '#7b796c', text: Array.from({ length: 21 }, (_, k) => String(1885 + (i * 21 + k) * 2)) }); }
chart.hang('E', at(-13.3), 'wall-sheet', 1.55, { w: 1.1, h: 0.66, n: 3 }); chart.hang('N', at(3.55), 'framed-print', 1.25, { id: 'elephant-picture', w: 0.44, h: 0.4, print: 'animal' });
const ledge = chart.hang('W', at(-13.2), 'core-shelf', 1.12, { w: 1.1, d: 0.26 }); companionCore(chart, ledge, { id: 'core', side: 0.05 }); chart.on(ledge, 'lantern', -0.42, 0, { h: 0.34, w: 0.15, d: 0.15 }); chart.hang('W', at(-14.1), 'barometer', 1.45);
chart.hang('W', at(-12.15), 'on-hooks', 0.9, { w: 0.5, wears: ['jacket', 'hat'], colors: ['#2b3a4a', '#22282e'] }); chart.by('S', at(5.98), 'small-stove', { id: 'cabin-stove', look: 'round', lit: true, sock: true, pipe: 0 });
// Light the copy desk without hanging the shade between the visitor and a guide.
chart.over([4.95, -14.38], 'enamel-lamp', { h: 0.42, drop: 0.42, color: GREEN });

// Kitchen: the counter ends at the window, and the telegraph is bolted to the end of it.
const fronts = { color: '#3b6353', top: 'concrete' } as const, made = kitchen(cook, { walls: [{ side: 'S', units: 'dish sink . .', from: 1.45, to: 6.3 }], ...fronts, uppers: 'none', things: ['kettle-and-mug', 'dish-rack', 'bread-bin', 'tin-cups'] });
const last = made.things.filter((t) => /counter|run|worktop/.test(t.item.type)).reduce((a: Thing, b: Thing) => (b.p[0] + b.w / 2 > a.p[0] + a.w / 2 ? b : a)); cook.on(last, 'telegraph', -(last.w / 2 - 0.3), 0, { id: 'telegraph', order: 'Stand by', other: 'Slow ahead', w: 0.44, h: 0.76 });
cook.by('W', at(-11.05), 'pantry', { w: 0.9, d: 0.5, color: '#3b6353' }); cook.by('W', at(-10.28), 'range', { w: 0.6 }); cook.by('W', at(-10.28), 'range-hood', { y: 1.6 });
const run = cook.by('W', at(-9.47), 'counter-run', { w: 1, ...fronts }); cook.on(run, 'utensil-crock', 0.28, -0.1); cook.on(run, 'oil-pair', 0.02, -0.14); cook.by('W', at(-8.6), 'fridge', { w: 0.72, color: '#e6e0cf' }); cook.hang('W', at(-9.47), 'crockery-shelf', 1.4, { w: 0.92 });
dining(cook, [3.35, -9.7], { seats: 6, table: 'farmhouse-table', w: 2, d: 0.95, rot: 90, chair: 'bentwood-chair', pendant: false, on: 'fruit-bowl', color: '#7d5a38' }).item.id = 'kitchen-table'; for (const z of [-10.3, -9.1]) lamp(cook, [3.35, z], LEAD, 0.85); lamp(cook, [4.9, -7.75], LEAD, 0.4);
cook.hang('N', at(2.43), 'outline-wall', 1.35, { w: 1.3, h: 0.5, color: GREY, holds: ['pan', 'small-pan', 'lid', 'sieve', 'ladle'] }); cook.hang('N', at(3.58), 'outline-wall', 1.35, { w: 0.68, h: 0.5, color: GREY, holds: ['string', 'spoon', 'board'] }); cook.hang('N', at(3.16), 'on-nail', 1.57, { id: 'kitchen-scissors', what: 'scissors', outline: true });
cook.by('N', at(5.95), 'small-stove', { look: 'box', kettle: 'blue', lit: true, pipe: 0, w: 0.6 });

// Sitting room: seven sit in a row and look the same way, at a wall that is white enough for a film.
sit.put('ferry-bench', [-4.75, -9.1], 180, { id: 'ferry-bench', text: 'Keep clear', color: '#7f4c26' }); sit.put('patterned-rug', [-4.75, -10.6], 0, { w: 3.4, d: 2, pattern: 'stripe', color: '#8b3a2c' }); const chest = sit.put('trunk-coffee-table', [-4.75, -10.45], 0, { laid: 'own' }); sit.on(chest, 'tablet', -0.22, 0.06); sit.on(chest, 'coffee-for-two', 0.2, 0);
sit.by('E', at(-9.9), 'upright-piano', { id: 'piano', color: '#6d4a30' }); sit.by('W', at(-9.8), 'bookshelf', { w: 1.2, h: 1.9 }); sit.put('film-projector', [-4.75, -8.1], 180);
for (const [x, turn] of [[-7.1, 40], [-3.35, -30]] as const) sit.put('mission-armchair', [x, -7.8], 180 + turn, { color: '#5b6b52' }); sit.put('floor-lamp', [-7.5, -8.75], 0); sit.put('side-table', [-6.2, -7.45], 0); sit.over([-4.6, -11.2], 'ceiling-light'); lamp(sit, [-2.9, -9.9], LEAD, 0.5);

// The long stair, and the passage beside it.
for (const [room, z] of [[head, -7.5], [stair3, -7.4], [stair2, -2.7], [stair1, 0.3]] as const) room.over([-0.65, z], 'ceiling-light', { w: 0.26, d: 0.26 });
/** Storeys are counted from the water, as decks are, and in the order in which they were poured. */ for (const [room, z, text] of [[hall, -12.3, '4'], [stair3, -7.38, '3'], [stair2, -2.72, '2'], [shed, 1.95, '1']] as const) room.put('deck-number', [-0.65, z], 180, { text, color: LEAD });
pass.put('shoes', [0.75, -7.66], 90); pass.over([1.6, -7.35], 'ceiling-light', { w: 0.26, d: 0.26 }); pass.hang('S', at(2.6), 'framed-poster', 1.2, { w: 0.5, h: 0.7 });

// Bedroom: two lamps for two nights that do not begin at the same time.
bed(sleep, 'N', at(5.72), 'headboard-bed', { w: 1.7, tables: 0, color: '#6b4a30', quilt: 'check', rug: false }); for (const [i, x] of [4.58, 6.86].entries()) { const stand = sleep.by('N', at(x), 'nightstand', { color: '#8a5a34' }); sleep.on(stand, 'table-lamp', i ? 0.08 : -0.08, -0.04); if (i) sleep.on(stand, 'table-clock', -0.14, 0.08); } wardrobe(sleep, 'W', at(-5.4), 2, { d: 0.6 }); sleep.put('flatweave-rug', [5.72, -5.3], 0, { w: 2.4, d: 1.5, color: '#8b3a2c' });
sleep.put('bentwood-chair', [7.2, -4.1], 225); sleep.over([4.9, -5.2], 'ceiling-light');

// Bruk: dark until half past eight.
bruk.by('N', at(-3.88), 'single-bed', { w: 1.05, d: 2.15, color: '#30383b' }); bruk.put('tin', [-3.24, -5.95], 20, { id: 'leader-tin', y: 0 });
desk(bruk, 'W', at(-4.55), { w: 1.3, d: 0.6, chair: 'work-stool', set: 'clear' }); wardrobe(bruk, 'E', at(-5.5), 1.2, { d: 0.58 }); bruk.by('E', at(-4.2), 'open-shelving', { w: 0.9, d: 0.32 }); bruk.over([-2.9, -5.6], 'ceiling-light');
bruk.hang('N', at(-2.4), 'framed-poster', 1.25, { variant: 2 }); bruk.hang('W', at(-6.7), 'framed-poster', 1.3, { variant: 3, w: 0.8, h: 0.6 }); bruk.put('floor-files', [-2.35, -3.9], 180, { n: 2 });

// Bathroom: green tiles from a swimming bath that was pulled down, and a light in the terrace above.
tub.by('E', at(-5.42), 'pedestal-sink'); bath(tub, { with: ['clawfoot', 'basin', 'toilet'], at: { clawfoot: ['S'], basin: ['E', -6.2], toilet: ['W', -4.6] } }); tub.hang('S', at(2.2), 'sign', 1.5, { look: 'enamel', w: 0.7, h: 0.2, text: 'Deep end' }); tub.over([1.6, -6.2], 'ceiling-light');

// Darkroom: a stone sink with three trays, the enlarger, and a string from wall to wall.
dark.by('N', at(1.35), 'sink-run', { w: 2.3, color: '#6f6c66', top: 'concrete', bare: true, laid: 'own' }); const dry = dark.by('N', at(3.3), 'counter-run', { w: 1.6, color: '#6f6c66', top: 'concrete', bare: true, laid: 'own' }); dark.on(dry, 'enlarger', -0.35, 0, { id: 'enlarger' }); dark.on(dry, 'dark-trays', 0.4, 0);
dark.by('S', at(3.55), 'open-shelving', { w: 1, d: 0.3 }); dark.hang('S', at(2.75), 'page-line', 1.72, { id: 'waiting-prints', d: 2.3, prints: ['seascape', 'landscape', 'skyline', 'mountains', 'tidal-lines', 'contour-hills'] }); dark.put('room-curtain', [0.72, -8.12], 0, { w: 0.85, h: 2.05, color: '#3a2422' });
dark.over([1.6, -9.3], 'ceiling-light', { color: '#c2261c' });

// Laundry: oilskins that drip, a uniform that must not, and a shower for whoever comes home as wet as the oilskins.
wash.by('N', at(-3.1), 'washing-machine'); const dryer = wash.by('N', at(-2.48), 'dryer'); wash.hang('N', at(-2.8), 'plain-shelf', 1.45, { w: 1.2 }); wash.by('S', at(-1.92), 'on-hooks', { w: 0.9, wears: ['oilskin', 'oilskin'], colors: ['#d9a62e', '#c9772b'] });
wash.by('E', at(-1.95), 'on-hooks', { id: 'band-jacket', w: 0.4, h: 0.76, y: 1.02, wears: ['uniform'], colors: ['#7a1f2b'], buttons: ['#c9ccd0', '#c9ccd0', '#c9ccd0', '#c9ccd0'] }); wash.over([-2.5, -1.95], 'peg-line', { w: 1.7, h: 0.42, kind: 'nothing' }); wash.over([-2.4, -2.3], 'ceiling-light'); wash.on(dryer, 'laundry-basket', 0, 0);
bath(splash, { with: ['shower', 'basin', 'toilet'] }); splash.over([-2.2, 0], 'ceiling-light');

// Selam: half packed.
desk(selam, 'S', at(2.6), { w: 2.3, d: 0.55, chair: 'windsor-chair', set: 'school' }); selam.by('N', at(3.28), 'single-bed', { w: 1, d: 2, color: '#d8cfb8', quilt: 'stripe' }); wardrobe(selam, 'N', at(1.5), 1.5, { d: 0.58 });
selam.hang('W', at(-0.33), 'pin-map', 0.95, { id: 'far-bank-map', w: 2.1, h: 1.25 }); selam.put('open-carton', [0.42, -1.5], 90); selam.put('carton-stack', [3.55, -1.16], 270, { w: 0.6, d: 0.45, h: 0.7 }); selam.put('bag', [1.9, -1.4], 30); selam.put('runner-rug', [2.3, -2.2], 0, { w: 0.8, d: 1.8, pattern: 'stripe' }); selam.over([1.8, -1.2], 'ceiling-light');

// Boat house: the boat with its bow to the doors, a bench to work at, and a woman with a horn.
h.site.push(part({ type: 'boat', kind: 'rowing', at: [-2.5, 4.3], y: BOAT, rot: 0, lies: 'bank', oars: true, color: '#2f5a49', inside: '#e4dcc4', patch: '#c79f68' } as never) as never);
shed.place('rowing-boat', [-2.5, 4.3], { y: 0.5, seen: 'E' }); shed.by('N', at(-2.9), 'drawer-bench', { w: 2.4, d: 0.62 }); shed.hang('N', at(-2.9), 'boathook-outline', 1.62, { id: 'boathook-outline', color: GREY }); shed.put('tenor-horn', [1, 4.6], 200, { id: 'tenor-horn', stand: true, oar: true }); shed.put('wood-stool', [0.75, 3.85], 20, { h: 0.48 });
shed.by('E', at(2.2), 'steel-shelving', { w: 1.4 }); shed.hang('E', at(3.55), 'life-jackets', 0.35, { n: 4 }); shed.hang('N', at(1.4), 'rope-coils', 1.5, { w: 0.9 }); shed.hang('W', at(2.7), 'outline-wall', 1.3, { w: 1.6, h: 0.5, color: GREY, holds: ['hammer', 'saw', 'wrench', 'wrench', 'rope', 'torch'], gone: ['4'] });
shed.put('rope-heap', [1.55, 5.95], 0); shed.by('W', at(3.3), 'crates', { look: 'solid', with: 'bottles', n: 2, w: 0.9 }); shed.put('ladder', [-3.9, 2.25], 90, { look: 'steps', w: 0.46, h: 1.25, d: 0.8 }); shed.put('vessel', [0.35, 5.95], 0);
for (const [x, z] of [[-0.7, 4.2], [0.9, 2.1]] as const) lamp(shed, [x, z], LEAD, 0.45);

// Terraces -----------------------------------------------------------------------------------------------------
for (const [level, x, z, x1, z1, gate] of [['l4', W3 - 0.2, S + 0.22, E3 + 0.2, S3 + 0.2, -6.1], ['l3', W2 - 0.2, S3 + 0.22, E2 + 0.2, S2 + 0.2, -2.72], ['l2', W1 - 0.2, S2 + 0.22, E1 + 0.2, S1 + 0.2, 2.95]] as const) {
  h.feature({ type: 'terrace', level, rect: { x, z, w: x1 - x, d: z1 - z }, rail: 'metal', railColor: LEAD, floorColor: BARE, gates: [{ side: 'E', at: gate, w: 1.1 }] } as never);
}

// What they do out there: on the first one eat and look across, on the second one sit in the sun, on the third one Selam has her peace.
const outside = (storey: typeof top, name: string, x: number, z: number, x1: number, z1: number) => storey.room(name, [x, z, x1, z1], { use: 'outdoor', for: all, floor: worn } as never);
const deck1 = outside(top, 'The terrace', W3 - 0.2, S + 0.22, E3 + 0.2, S3 + 0.2), deck2 = outside(beds, 'Middle terrace', W2 - 0.2, S3 + 0.22, E2 + 0.2, S2 + 0.2), deck3 = outside(low, 'Lower terrace', W1 - 0.2, S2 + 0.22, E1 + 0.2, S1 + 0.2);
deck1.put('telescope', [7.2, -4.05], 0, { id: 'telescope' }); deck1.put('crates', [3.2, -6.48], 0, { id: 'fish-boxes', look: 'fish', with: 'herbs', n: 5, w: 2.9, h: 0.44, d: 0.38, text: ['PARSLEY', 'THYME', 'CHIVES', 'MINT', 'NOT KNOWN'] });
deck1.put('picnic-table', [4.6, -4.6], 0, { w: 1.9, color: '#a08158' }); deck1.put('garden-bench', [-3.2, -6.45], 0, { w: 1.5, color: '#8a6a48' });
deck2.put('deckchair', [1.1, -0.75], 0, { color: '#8a6a48', stripe: LEAD }); deck2.put('deckchair', [2.1, -0.75], 0, { color: '#8a6a48', stripe: '#3a5f7a' }); deck2.put('vegetable-bed', [1.55, -2.95], 0, { w: 2.6, d: 0.6 });
deck3.put('hammock', [-2.3, 4.7], 0, { color: '#c9b48a' }); deck3.put('garden-bench', [-1.95, 1.5], 0, { w: 1.4, color: '#8a6a48' }); deck3.put('rope-heap', [1.3, 5.9], 0); deck3.put('trough-planter', [-3.55, 1.45], 0, { w: 1.2 });

// Garden -------------------------------------------------------------------------------------------------------
const g = garden(h);
g.way({ w: 1.6, surface: 'concrete', color: BARE } as never);
/** Forty-six steps from the lane to the water, in three flights. The rail of the last one has been under discussion since 2014. */
for (const [i, [x, foot, long, n]] of ([[10.25, -3.4, 4.5, 15], [5.3, 2.4, 4.5, 15], [3.35, 8.1, 4.6, 16]] as const).entries()) Object.assign(g.steps([x, foot], 'N', n, { w: 1.3, style: 'concrete', color: BARE, rail: i < 2 ? { style: 'metal', color: LEAD } : 'none' } as never), { to: [x, foot - long] });
h.site.push(part({ type: 'jetty', from: [-0.6, 9.8], to: [-0.6, 18.4], w: 1.6, y: -7.98, ladder: true, tyres: true } as never) as never);
// Hands in the concrete at the head of every flight, a size larger each time.
for (const [i, [x, z, text, hands]] of ([[10.25, -8.28, '2009', [0.09, 0.12, 0.15, 0.17]], [5.3, -2.6, '2012', [0.11, 0.14, 0.17, 0.19]], [3.35, 2.95, '2017', [0.14, 0.17, 0.18, 0.2]]] as const).entries()) g.put('handprints', [x, z], 180, { ...(i === 0 && { id: 'handprints' }), text, hands });
g.path([[9.4, -19.6], [9.4, -10.4], [10.25, -8.6]], { w: 1.1, surface: 'concrete', color: BARE } as never);
h.site.push(part({ type: 'espalier', from: [E + 0.52, -10.6], to: [E + 0.52, -14.6], h: 2, tree: 'pear', fruit: '#b9a14a' } as never) as never);
g.put('concrete-mixer', [7.6, 7.4], 215, { id: 'concrete-mixer', cover: '#3f5b41' }); g.put('washing-line', [7.1, 9.2], 0, { id: 'scarf-line', w: 4.6, h: 1.85, washing: ['scarf', 'scarf', 'scarf', 'scarf', 'scarf', 'scarf', 'scarf', 'scarf', 'scarf', 'scarf'], steel: true, prop: false });
h.site.push(part({ type: 'string-line', path: [[-12.4, 7.2], [-6.6, 7.2], [-6.6, 9.7], [-12.4, 9.7]] }), part({ type: 'starter-bars', at: [5.6, -7.9], y: 2.74, h: 1.15 }));
h.site.push(part({ type: 'landing-stage', from: [21, 9.6], to: [21, 18], shelter: true, board: GREEN, tyres: true } as never) as never, part({ type: 'ferry', at: [21, 26.4], rot: 0, open: true } as never) as never, part({ type: 'high-bridge', from: [-146, -36], to: [-30, 205] }));
/** What was left over of every pour lies at the foot of the steps. */ for (const box of [[E2 + 0.4, S3 + 0.35, 10.8, -2.25], [E1 + 0.4, 2.55, 5.85, 3.35], [-5.2, S1 + 0.75, 9.5, 9.8]] as const) g.terrace(box, { surface: 'concrete', color: BARE });
// Beans on poles and hydrangeas beside the steps, and one car's length of gravel at the lane.
g.drive([-7.7, -20, -4.7, -13.1], { surface: 'gravel', car: '#5d7480' }); g.bed([-3.9, -16.1, -1.5, -15.3], { mix: 'woodland' }); g.bed([0.4, -16.1, 6.5, -15.3], { mix: 'woodland' });
g.bed([11.1, -7.6, 12.6, -3.2], { mix: 'woodland' }); g.bed([6.8, -10.2, 8.9, -8.1], { mix: 'woodland' }); g.bed([[-6.4, -2.6], [-5.2, 0.4], [-5.3, 4.6], [-7.6, 5.4], [-8.6, 1.4], [-8.2, -2.2]], { mix: 'woodland', rocks: true, smooth: true }); g.bed([6.2, -2, 7.8, 2.2], { mix: 'woodland' }); g.bed([4.2, 3.7, 6, 5.9], { mix: 'woodland' }); g.bed([[10.4, -0.4], [12.2, -1.2], [13.9, 1.2], [14.1, 5.2], [12.6, 6.6], [11.3, 3.4]], { mix: 'woodland', rocks: true, smooth: true });
h.site.push(part({ type: 'crop-rows', at: [-11.7, -12.2], rot: 0, w: 4.4, crops: ['beans', 'beans', 'tomatoes', 'leeks', 'lettuce'] } as never) as never); g.put('garden-bench', [-4.75, 6.98], 0, { w: 1.3, color: '#8a6a48' });
g.tree('birch', [12.6, -11], 9); g.tree('birch', [13.6, -9.4], 7.5); g.tree('oval', [-11.5, -5], 8.5); g.tree('birch', [-9.5, 3], 7); g.tree('willow', [-13.4, 6.2], 7);

export const mirage = h.done();
