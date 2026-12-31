import { at, bath, coats, dining, end, garden, home, mid, pad, toolBench } from './kit';

// A coachbuilder's garage of 1934 with a long thin canopy on two orange posts, under which bicycles now charge.
// One line runs through it: from the road through the orange doors to the white bench, up the seven dented steps, through the desks to the green hill.
/** The garage, its lower range in the east, the cut with the steps, and the back range half a storey up. */
const W = -5.6, E = 5.8, S = 8.6, N = -0.4, FAR = 10.2, LOW = 1.2, BACK = -4.4, HILL = -9.2, END = 8.4, UP = 1.25;
/** The line through everything; entrance and wash room in the west; the stores in the corner by the steps; between casting and test room. */
const AXIS = -0.7, L = -2.8, ST = 2.1, SH = 3.2, MID = 4.8;
/** Upstairs: between tea corner and desks, and before back room and booth. */
const TEA = -2.3, BR = 4.7, BOOTH = 6.7, NOOK = -7;
const WHITE = '#ece9e2', SLATE = '#4a637a', STEEL = '#8f9699', ORANGE = '#e8702a', BLACK = '#23272a', INNER = '#eceae3';

const h = home({
  id: 'garage-lab', name: 'Cargo bike lab', styleKey: 'industrial', style: 'A coachbuilder’s garage of the thirties with a long thin canopy on two orange posts, under which bicycles now charge',
  office: { headcount: 5, company: 'pannierwell' },
  people: [
    { id: 'haldis', name: 'Haldis', age: 46, does: 'draws the circuits, signs the orders, keeps the Core', room: 'Back room' }, { id: 'teodor', name: 'Teodor', age: 31, does: 'writes the program inside the battery', room: 'Desk room' },
    { id: 'saoirse', name: 'Saoirse', age: 37, does: 'designs the cases and casts the first of each', room: 'Casting room' }, { id: 'lior', name: 'Lior', age: 44, does: 'buys everything', room: 'Stores' },
    { id: 'quentin', name: 'Quentin', age: 55, does: 'breaks batteries and answers the telephone', room: 'Test room' },
  ],
  lot: {
    w: 28, d: 28, street: 'S', ground: 'meadow' as never, context: 'rural',
    land: {
      uneven: 0.08,
      heights: [[-14, 14, 0.3], [-14, 4, 1.9], [-14, -5, 2.2], [-14, -14, 3], [-6, 14, -0.4], [-6, 5, 0], [-6, -5, 1.3], [-6, -14, 2.5], [2, 14, -0.4], [2, 8.6, -0.1], [2, -9, 1.5], [2, -14, 2.4], [14, 14, -0.6], [14, 4, -0.3], [14, -8, 1], [14, -14, 1.9]],
      country: { kind: 'rolling', opens: 180, drop: 15, rise: 55, woods: 0.35, fields: 'hedged', settled: 'village' },
      pads: [
        pad([W - 0.3, -0.7, FAR + 0.3, S + 0.5], -0.08), pad([-7.6, HILL - 3.2, 9.4, -2.9], UP - 0.1), pad([1, -3.6, 9.4, N - 0.3], UP - 0.1), pad([9.2, -13.7, 13.7, -8.8], UP - 0.1),
        pad([9, -3.4, 12, -1.8], UP - 0.1), pad([11.4, -3.4, 13, 9.6], 0.4, { along: [[12.2, -3.2, UP - 0.1], [12.2, -2.4, UP - 0.1], [12.2, 8.6, -0.08], [12.2, 9.6, -0.08]], soft: 1 }),
        // The test track: up beside the garage to the level of the desks, around the bend, and back along the bank.
        pad([-9.4, -3.6, -7.4, 11], 0.5, { along: [[-8.4, 11, -0.2], [-8.4, -3.4, UP - 0.1]], soft: 1 }), pad([-13.1, -8.2, -7.4, -3.4], 1.3, { along: [[-8.4, -5, UP - 0.1], [-12.1, -5, 1.5]], soft: 1 }),
        pad([-13.1, -3.6, -11.1, 1.8], 1.55, { along: [[-12.1, -3.6, 1.5], [-12.1, 1.8, 1.65]], soft: 1, wall: { kind: 'brick', color: '#8d8478', cap: '#a9a499' } }),
        // From the bend of the track a path goes on up to the gap in the hedge, and through it to the hill.
        pad([-11.2, -13.9, -9.6, -7.6], 2, { along: [[-10.4, -7.6, 1.32], [-10.4, -13.7, 2.62]], soft: 1.1 }),
        pad([W - 0.2, -2.6, 0.8, N], -0.08, { wall: { kind: 'brick', color: '#8d8478', cap: '#a9a499', rail: 'metal' } }),
      ],
    },
  },
  palette: { fittings: 'chrome', wall: WHITE, trim: SLATE, roof: STEEL, accent: ORANGE, door: ORANGE, interior: INNER, keep: ['wall', 'door', 'roof', 'trim', 'accent'] },
  window: { w: 1.5, h: 1.8, sill: 1, grid: '3x3' as never, frame: BLACK }, doors: { color: SLATE, h: 2.2, w: 0.95 },
  because: {
    reach: 'It is two houses, a workshop and an office half a storey higher, and the seven steps between them under a glass roof are what everybody remembers.',
    life: 'The desks, the tea corner and the back room lie across the steps, so that nobody eats or answers the telephone where batteries are tested.',
    view: 'The desks look north to the green hill, without sun on the screens; the workshop looks over the road and the valley.',
    roofs: 'A garage of the thirties with its lower side range; the stepped parapets belong to it.',
    'window-sizes': 'All of them are made of the same steel panes, half a metre by sixty centimetres, more of them where more light is needed.',
  },
  facade: { bands: [{ y: 0.35, h: 0.5, material: 'brick', color: SLATE, sides: ['S', 'W', 'E'] }] } as never,
});
const shop = h.storey('l1', { name: 'Workshop floor', outline: [{ box: [W, N, E, S], h: 4.2 }, { box: [E, LOW, FAR, S], h: 3 }], ceiling: 4.2, floor: 'concrete', material: 'brick' });
const range = h.storey('l2', { name: 'Seven steps up', y: UP, outline: [[W, HILL, END, BACK], { box: [10.7, -13.3, 13.3, -10.7], h: 2.4, material: 'brick', color: WHITE }], ceiling: 2.6, knee: 2.6, floor: 'oak', material: 'board-and-batten', wallColor: SLATE });
h.roof([W, N, E, S], { from: shop, type: 'flat', parapet: 0.7, finish: 'membrane', color: '#8b8f8f', skylights: [{ at: [1.25, 4.1], w: 1.2, d: 5.6, lantern: { h: 0.6, roof: 'glass' } } as never] });
h.roof([E, LOW, FAR, S], { from: shop, type: 'flat', parapet: 0.35, finish: 'membrane', color: '#8b8f8f', skylights: [{ at: [8, 2.6], w: 1.2, d: 1 }] });
h.roof([W, HILL, END, BACK], { from: range, type: 'shed', high: 'N', pitch: 12, finish: 'seam', color: STEEL, overhang: 0.35, gutters: true });
h.roof([10.7, -13.3, 13.3, -10.7], { from: range, type: 'flat', parapet: 0.15, finish: 'membrane', color: STEEL });

// Rooms -----------------------------------------------------------------------------------------------------------------------------------
const bare = { kind: 'concrete', color: '#a3a5a2' } as const, painted = { kind: 'painted-brick', color: '#efede6' } as const;
const entry = shop.room('Entrance', [W, MID, L, S], { use: 'foyer', floor: bare, walls: painted }), lockers = shop.room('Lockers', [W, 2.4, L, MID], { use: 'hall', floor: bare, walls: painted }), wash = shop.room('Toilet and wash room', [W, N, L, 2.4], { use: 'bath', floor: { kind: 'tile' } });
const bay = shop.room('Workshop bay', [L, N, ST, S], { use: 'workspace', for: ['haldis', 'saoirse', 'quentin', 'lior', 'teodor'], fixtures: { fan: false } as never, floor: bare, walls: painted }), bikes = shop.room('Bike bay', [ST, SH, E, S], { use: 'garage', floor: bare, walls: painted });
const stores = shop.room('Stores', [ST, N, E, SH], { for: ['lior'], fixtures: { fan: false } as never, floor: bare }), casting = shop.room('Casting room', [E, LOW, FAR, MID], { use: 'studio', for: ['saoirse'], fixtures: { fan: false } as never, floor: bare }), test = shop.room('Test room', [E, MID, FAR, S], { use: 'workspace', fixtures: { fan: false } as never, for: ['quentin'], floor: bare, walls: painted });
const vault = { kind: 'vault' } as const, tea = range.room('Tea corner', [W, HILL, TEA, BACK], { use: 'kitchen-dining', ceiling: vault }), desk = range.room('Desk room', [TEA, HILL, BR, BACK], { use: 'workspace', for: ['teodor', 'lior', 'haldis'], ceiling: vault }), nook = range.room('Paper corner', [BR, HILL, BOOTH, NOOK], { use: 'workspace', ceiling: vault });
const booth = range.room('Telephone booth', [BOOTH, HILL, END, NOOK], { use: 'study', for: ['quentin'], walls: { kind: 'paint', color: '#6e2b2b' }, floor: { kind: 'carpet', color: '#3c2a2c' } }), back = range.room('Back room', [BR, NOOK, END, BACK], { use: 'study', for: ['haldis'], floor: { kind: 'oak' }, fixtures: { fan: false } as never }), cube = range.room('Battery store', [10.7, -13.3, 13.3, -10.7], { floor: bare, walls: painted });


// Ways ------------------------------------------------------------------------------------------------------------------------------------
const fold = (to: 'left' | 'right', open: number) => ({ type: 'slider', w: 3.2, h: 3, color: ORANGE, frame: ORANGE, grid: '2x4', folding: { to, leaves: 4, open } }) as never;
bikes.open(bay); desk.open(nook);
entry.frontDoor('S', 0.25, { leaf: 'glazed', w: 1, h: 2.3, color: ORANGE, lantern: true });
bay.outside('S', at(AXIS), fold('left', 0)); bikes.outside('S', at(3.8), fold('right', 0));
bay.outside('N', at(AXIS), { ...fold('right', 0) as object, w: 3 } as never);
entry.door(bay, at(5.4), { style: 'glazed' }); entry.door(lockers, at(-3.95)); lockers.door(wash, at(-3.95)); lockers.door(bay, at(3.5));
bay.door(stores, at(2.55), { w: 1 }); bikes.door(casting, end(0.35)); bikes.door(test, at(7.4), { w: 1.1 }); casting.outside('E', at(3.9), { leaf: 'single', color: SLATE }); test.outside('E', at(7.6), { lantern: true, leaf: 'single', w: 1.1, color: SLATE });
tea.outside('S', at(-3.4), { leaf: 'glazed', w: 1, color: ORANGE }); desk.outside('S', at(AXIS), { lantern: true, leaf: 'french', w: 1.8, h: 2.2, color: ORANGE }); desk.outside('S', at(3.9), { leaf: 'glazed', w: 0.95, color: ORANGE });
tea.outside('W', end(0.5), { lantern: true, leaf: 'glazed', w: 0.95, color: ORANGE }); desk.door(back, end(0.3)); nook.door(booth, 0.3, { w: 0.8, color: '#6e2b2b', padded: true }); tea.door(desk, at(-5.2), { style: 'glazed' }); cube.outside('S', at(12), { lantern: true, leaf: 'single', w: 1.1, color: STEEL });

// Windows: black steel in panes of 0.5 by 0.6 m --------------------------------------------------------------------------------------------
const pane = (n: number, m: number, sill: number) => ({ w: n * 0.5, h: m * 0.6, sill, grid: `${n}x${m}` as never });
entry.window('S', end(0.15), pane(2, 3, 1.15)); wash.window('N', mid(), pane(3, 1, 1.95)); stores.window('N', mid(), pane(3, 2, 2.4)); test.window('S', at(8), pane(5, 2, 1.45)); test.window('E', at(5.8), pane(3, 2, 1.45)); lockers.window('W', at(3.6), pane(3, 1, 1.95)); casting.window('N', at(8.9), pane(3, 3, 0.95)); casting.window('E', at(2.3), pane(3, 2, 1.45));
tea.window('N', mid(), pane(3, 3, 1.05)); tea.window('W', at(-7.6), pane(3, 3, 0.9)); desk.outside('N', at(AXIS), { lantern: true, leaf: 'french', w: 1.8, h: 2.2, color: ORANGE }); desk.window('N', at(2.5), pane(7, 4, 0.75)); desk.window('S', at(2.1), pane(3, 2, 0.9)); booth.window('N', mid(), pane(2, 2, 1.05)); booth.window('E', mid(), pane(2, 2, 1.05));

// The workshop ---------------------------------------------------------------------------------------------------------------------------------
const bench = bay.put('conference-table', [AXIS, 3.9], 0, { w: 2.5, d: 0.95, h: 0.92, color: '#f4f3ee', id: 'clean-bench' });
bay.on(bench, 'battery-kit', -0.55, 0); bay.on(bench, 'cutting-kit', 0.6, 0.04, { w: 1, d: 0.5 }); for (const z of [3.72, 4.08]) bay.over([AXIS, z], 'bar-light', { w: 2.3, drop: 2.2 });
bay.over([AXIS, 3.2], 'hung-sign', { id: 'yes-no-sign', h: 1.75, w: 0.62, text: ['Yes', 'No'] }); bay.put('work-stool', [AXIS + 1.6, 3.5], 200);
const welder = bay.by('W', at(1.35), 'spot-welder', { id: 'cell-welder', w: 0.75 }); bay.hang('W', at(1.35), 'range-hood', 1.95, { w: 0.7 });
const tools = toolBench(bay, 'W', at(6.88), { w: 1.8, color: '#a8302a', stools: 1 }); bay.by('W', at(0.45), 'waste-bins');
bay.hang('W', at(1.98), 'ring-on-nail', 1.52, { id: 'red-ring' }); const lampShelf = bay.hang('E', at(1.1), 'plain-shelf', 1.72, { w: 0.4, on: 'none', h: 0.05, d: 0.24 }); bay.on(lampShelf, 'carriage-lamp', 0, 0, { id: 'carriage-lamp' });
const seat = bay.by('E', at(0.36), 'coach-seat', { id: 'coach-seat' }); bay.hang('E', at(1.62), 'bread-hatch', 1, { open: 70, w: 0.8, h: 0.62, color: SLATE }); void welder; void tools; void seat;
for (const z of [2.75, 5.35]) bay.put('hazard-line', [AXIS, z], 0, { w: 3.9 });
const orange = bikes.put('cargo-bike', [3.05, 6.35], 188, { color: ORANGE }), done = bikes.by('N', at(3.95), 'chalk-door', { id: 'chalk-door', w: 2.9, h: 3 }); bikes.by('E', at(5.35), 'steel-shelving', { w: 1.1 });
for (const x of [2.45, 3.65]) bikes.put('hazard-line', [x, 6.35], 90, { w: 2.9 }); for (const p of [[3.1, 5], [3.1, 7.3], [AXIS, 6.9], [AXIS, 1.2]] as const) (p[0] > ST ? bikes : bay).over([...p], 'bay-lamp', { drop: 1.1 }); void orange; void done;

// Entrance, lockers, wash room
entry.put('cargo-bike', [-3.28, 7.24], 0, { color: SLATE }); coats(entry, 'W', at(6.3), { w: 1.2, wears: ['denim', 'trench', 'fleece'], pairs: ['slippers', 'slippers', 'chelseas'] }); entry.put('door-mat', [-4.75, 7.95], 0);
lockers.by('W', at(3.6), 'lockers', { w: 2, color: SLATE }); lockers.hang('N', at(-5.05), 'round-mirror', 1.35, { w: 0.5, h: 0.5 }); lockers.by('S', at(-4.74), 'shoe-line', { w: 0.54, pairs: ['boots', 'sandals'] }); bath(wash, { with: ['toilet', 'shower'] });
wash.by('E', at(0.16), 'stone-trough', { id: 'stone-trough' }); wash.hang('E', at(0.16), 'round-mirror', 1.45, { w: 0.45, h: 0.45 }); wash.hang('E', at(1.42), 'named-towels', 0.95, { id: 'named-towels', w: 1.25 });

// Stores, casting, test
stores.by('E', at(1.4), 'drawer-wall', { id: 'drawer-wall', w: 2.6 }); stores.by('N', at(3.7), 'steel-shelving', { w: 2 }); const counter = stores.by('W', at(1.5), 'writing-desk', { w: 1.1, d: 0.5, h: 0.95 }); stores.on(counter, 'notebook', 0.2, 0); stores.on(counter, 'desk-cup', -0.35, 0); stores.put('work-stool', [3.1, 1.5], 270);
stores.hang('W', at(1.5), 'pinned-glove', 1.7, { id: 'left-glove' }); stores.by('S', at(4.6), 'carton-stack', { w: 0.95 });
const table = casting.put('drawer-bench', [8, 2.86], 0, { w: 1.9, d: 0.85, color: '#c9ccc9' }); casting.on(table, 'small-model', 0.4, 0); casting.on(table, 'material-samples', -0.5, 0.05); casting.by('N', at(6.85), 'mould-rack', { id: 'hull-moulds' });  casting.put('tin', [8.65, 1.335], 0, { id: 'screw-tin', y: 0.965, lid: 'off', d: 0.1, w: 0.18, h: 0.03 }); casting.over([8, 3.2], 'bay-lamp', { drop: 0.7 });
const resin = casting.by('S', at(7.38), 'counter-run', { w: 1.3, d: 0.6, color: '#dfe2de' }); casting.hang('S', at(7.38), 'range-hood', 1.75, { w: 1.1, flue: 1.22 }); casting.on(resin, 'brass-scales', -0.36, 0.02, { w: 0.4, h: 0.4, d: 0.22 }); casting.on(resin, 'tin', 0.12, 0.04, { text: 'Wax', color: '#d9b25a' }); casting.on(resin, 'glue-cup', 0.4, 0.05); casting.on(resin, 'tin', 0.54, -0.1, { text: 'Resin', color: '#7d8a8f', h: 0.16, w: 0.16, d: 0.16 });
casting.hang('W', at(3.05), 'hung-mask', 1.4); casting.hang('W', at(2.45), 'on-hooks', 0.84, { wears: ['lab-coat', 'work-jacket'], colors: ['#cdbf9d', '#5e6b63'], w: 0.7 });
casting.by('E', at(2.3), 'timber-stack', { w: 1.4, d: 0.45 }); casting.by('S', at(8.72), 'steel-shelving', { w: 1, h: 1.6, d: 0.4 });
const ices = test.by('N', at(8.95), 'ices-chest', { id: 'ices-chest' }), rig = test.by('N', at(7.1), 'test-rig'); test.put('cobble-drum', [8.5, 6.95], 0, { id: 'cobble-drum' }); test.by('S', at(7.3), 'vessel', { id: 'salt-bath', kind: 'tub', w: 1, h: 0.5, d: 0.62 }); test.hang('N', at(8), 'wall-clock', 1.8); test.over([8, 6.7], 'bay-lamp', { drop: 0.7 }); test.on(ices, 'clipboard', 0.4, 0); void rig;

// Upstairs -------------------------------------------------------------------------------------------------------------------------------------
const sink = tea.by('N', at(-4), 'sink-run', { w: 1.8, color: SLATE }), side = tea.beside(sink, 0, 'counter-run', { w: 0.72, color: SLATE }); tea.on(side, 'coffee-maker', 0, 0); tea.by('N', at(-5.2), 'fridge', { w: 0.6, d: 0.62 }); tea.on(sink, 'kettle-and-mug', -0.6, 0); tea.put('chalk-outline', [-3.75, -8.1], 0, { id: 'mug-outline' });
const meal = dining(tea, [-4.1, -6.6], { seats: 5, w: 1.5, d: 0.8, rot: 90, chair: 'bentwood-chair', pendant: 'enamel-lamp', on: 'food-board' }); tea.on(meal, 'lunch-tin', 0.45, 0, { id: 'lunch-tin', storeys: 3, open: true, forks: 5, w: 0.32, h: 0.2, d: 0.2 });
const van = desk.put('van-table', [2.5, -8.62], 0, { id: 'van-table' }); for (const [i, x] of [1.35, 2.5, 3.65].entries()) { desk.on(van, 'laptop', x - 2.5, 0.02 + i * 0.03, { turn: 0 }); desk.put('task-chair', [x, -7.72 + i * 0.05], 180 + (i - 1) * 14); }
desk.put('music-stand', [0.35, -7.9], 20, { id: 'music-stand' }); desk.put('bell', [3.95, -9.02], 0, { id: 'clever-bell', y: 0.79, w: 0.16, h: 0.1, d: 0.12 });
desk.by('W', at(-8.3), 'bookshelf', { w: 1.2 }); desk.hang('W', at(-6.8), 'whiteboard', 1, { w: 1.6 }); const own = desk.by('S', at(2.1), 'writing-desk', { w: 1.5, d: 0.65 }); desk.on(own, 'desk-set', 0, 0, { w: 1.2, d: 0.5 }); desk.put('task-chair', [2.1, -5.95], 8);
for (const [x, z] of [[2.5, -8.2], [-0.7, -6.8], [2.1, -4.95]] as const) desk.over([x, z], 'enamel-lamp', { drop: 0.7 });
const cups = tea.hang('S', at(-4.75), 'plain-shelf', 1.45, { w: 1 }); tea.on(cups, 'named-mugs', -0.2, 0, { text: ['Haldis', 'Teo', 'Sersh', 'Lior', 'Q'], w: 0.5 }); tea.on(cups, 'tin', 0.32, 0, { text: 'Cake', color: '#b8442f' }); tea.hang('E', at(-7.6), 'pin-board', 1.15, { w: 1.1 });
desk.put('rubber-plant', [0.75, -4.9], 0); desk.put('runner-rug', [AXIS, -6.8], 90, { w: 2.6, d: 0.9, color: '#8b4a35' }); desk.by('E', at(-7.45), 'low-bookshelf', { w: 0.7 });
nook.by('N', at(5.7), 'filing-cabinet'); nook.by('S', at(5.3), 'on-hooks', { id: 'thursday-tie', wears: ['jacket'], colors: ['#27344f'] }); nook.hang('E', at(-7.54), 'ghost-hatch', 0.82, { id: 'ghost-hatch', text: ['Ghost Train', 'One Ride'] }); booth.hang('W', at(-7.54), 'bread-hatch', 0.98, { open: 78, w: 0.66, h: 0.5 }); nook.hang('S', at(5.98), 'pin-board', 1.2, { w: 0.68 }); nook.over([5.7, -8.2], 'enamel-lamp', { drop: 0.7 });
booth.by('S', at(7.9), 'telephone', { color: '#7d2f2a' }); booth.put('work-stool', [7.9, -8.4], 180); booth.by('S', at(7.4), 'ticket-roll', { id: 'name-roll' }); booth.over([7.55, -8.1], 'enamel-lamp', { drop: 0.8 });
const rack = back.by('E', at(-6), 'rack-shelf'); back.on(rack, 'paper-hand', 0, 0.02, { y: 0.9, id: 'paper-hand' }); back.home.core = back.on(rack, 'companion-core', 0, 0.02, { y: 0.91, pose: 'upright', turn: 90 }); back.on(rack, 'volumes', 0.3, 0, { id: 'stamped-files', y: 1.35, n: 4, w: 0.4, h: 0.3, color: '#8a8f8f' }); const quiet = back.by('N', at(6.1), 'console-table', { w: 1.3, d: 0.55, h: 0.75 }); back.on(quiet, 'desk-lamp', -0.45, -0.05, { color: '#2f6a4b' }); back.on(quiet, 'folder', 0.1, 0); back.on(quiet, 'letter', 0.12, 0.02); back.on(quiet, 'date-stamp', 0.46, 0.02, { id: 'date-stamp' }); back.hang('N', at(6.1), 'day-block', 1.42); back.hang('S', at(5.95), 'notice-board', 1.2, { w: 0.9, h: 0.6, look: 'felt', holds: ['letter:Approval No. 1', 'letter:Dear Sirs', 'ticket:Hearing', 'card:Ring back', 'note:By Friday'] }); back.put('patterned-rug', [6.2, -5.65], 0, { w: 2, d: 1.2, color: '#6b3a35' }); back.put('dining-chair', [6.1, -6], 180); back.by('S', at(7.2), 'filing-cabinet'); back.over([6.6, -5.5], 'enamel-lamp', { drop: 0.7 });
cube.by('N', at(12.1), 'steel-shelving', { w: 1.6, load: ['bins', 'parts'] }); cube.by('W', at(-12), 'steel-shelving', { w: 1.4, load: ['parts', 'bins', 'tins'] }); cube.over([12, -12], 'bay-lamp', { drop: 0.5 });
desk.place('desk', van); bay.place('table', bench); bikes.place('studio', orange); back.place('server', rack); back.place('companion-core', rack, { y: 1.1, seen: 'W' });

// Outside ---------------------------------------------------------------------------------------------------------------------------------
h.feature({ type: 'wall-text', level: 'l1', side: 'W', at: 3.2, text: 'TREADGOLD & SON', size: 0.6, y: 3.55, color: '#8596a4' } as never);
h.feature({ type: 'wall-text', level: 'l1', side: 'W', at: 1.75, text: 'COACHBUILDERS', size: 0.38, y: 2.82, color: '#95a3ae' } as never);
const g = garden(h);
g.put('canopy', [AXIS + 0.8, S + 0.24 + 2.4], 0, { w: 12, d: 4.8, h: 3.35, roof: 'flat', posts: 'front', apart: 11.3, post: 'round', color: ORANGE, roofColor: STEEL, soffit: '#f3f1ea', finish: 'membrane', lamps: 5 });
g.drive([W - 0.4, S + 0.3, FAR + 0.4, 14], { surface: 'concrete', color: '#a9a8a2', car: false });
// The test track joins the forecourt to the west of the canopy. Keep the queue for
// charging clear of the marked pedestrian lane from the road to the orange door.
g.path([[-8.4, 11.6], [-5.9, 11.6]], { w: 1.7, surface: 'concrete', color: '#8f908c' });
for (const x of [-5.4, -4.1]) g.path([[x, 9.05], [x, 13.85]], { w: 0.08, surface: 'concrete', color: '#fff4d6' });
Object.assign(g.steps([AXIS, -1.35], 'N', 7, { w: 3, style: 'stone', color: '#9a958b' }), { from: [AXIS, -1.35], to: [AXIS, -3.45] });
g.put('canopy', [AXIS, -2.4], 0, { w: 6.4, d: 4, h: 2.9, roof: 'mono', pitch: 5, posts: 'none', finish: 'glass', color: BLACK });
g.path([[-8.4, 11.6], [-8.4, 4], [-8.4, -3.6], [-9.2, -5.9], [-10.3, -6.7], [-11.4, -5.9], [-12.1, -3.6], [-12.1, -1], [-12.1, 1.5]], { w: 1.7, surface: 'concrete', color: '#8f908c', smooth: true });
for (const [i, z] of [8, 3, -2].entries()) g.put('track-mark', [-8.4, z], 0, { text: `${i * 5 + 5} m` });
g.tree('birch', [2.6, -12], 7); g.wall([[0.93, -1.3], [0.93, -0.55]], 1.24, { surface: 'brick', color: '#8d8478', cap: '#a9a499', t: 0.24 }); g.hedge([[-13.4, -13.75], [10.2, -13.75]], 0.75, 0.6, { gaps: [{ at: 3, w: 1.3 }] }); g.path([[-10.35, -6.8], [-10.5, -9.6], [-10.4, -13.6]], { w: 0.9, surface: 'gravel' }); h.site.push({ type: 'gate', at: [-10.4, -13.75], rot: 0, kind: 'farm', w: 1.05, h: 0.95, ajar: 40, posts: 'wood' } as never); g.terrace([W - 0.1, -1.42, 0.8, -0.45], { surface: 'concrete', color: '#a9a8a2' }); g.terrace([W - 0.1, -2.6, -2.5, -1.42], { surface: 'gravel' });

h.site.push({ type: 'step-edges', at: [AXIS, -2.4], y: -0.08, text: ['3 May', '8 Jan', '12 Mar', '19 Jun', '2 Sep', '8 Nov', '1 Jul'] } as never);
for (const x of [1.2, 2.4, 3.6, 4.8]) g.put('charge-post', [x, 13.05], 180);
// Under the canopy, the lean-to, the yard with its crates, and the table under the birch
g.put('canopy', [-6.65, 7.05], 270, { w: 2.7, d: 1.5, h: 2.15, roof: 'mono', pitch: 8, posts: 'front', finish: 'seam', color: BLACK, roofColor: STEEL }); g.put('cargo-bike', [-6.6, 6.9], 180, { id: 'test-bike', color: '#6d5a41' });
g.put('cargo-bike', [3.9, 11.4], 8, { color: '#ece9e2' }); g.put('cargo-bike', [5.1, 11.5], 4, { color: SLATE }); g.bicycles?.([1.8, 11.3], 2);
g.terrace([1.05, -3.9, 9, -0.75], { surface: 'brick' }); g.put('sand-crates', [4.6, -1.32], 180, { id: 'sand-crates', w: 3.6 }); g.put('vessel', [7.6, -3.5], 0, { kind: 'tub', w: 1.3, h: 0.5, d: 0.6 });
g.terrace([-2.4, -12.2, 4.6, -9.5], { surface: 'brick' }); g.put('picnic-table', [1.1, -11], 0); g.put('garden-bench', [-1.6, -11.6], 20); g.kitchenGarden([-7.2, -12.2, -3, -9.8], { tools: false }); g.put('garden-bench', [7.6, -1.2], 180);
g.path([[9, -2.6], [11.6, -2.6], [12.2, -2], [12.2, 5], [12.2, 8.5], [11.7, 9], [10.5, 9]], { w: 1.2, surface: 'gravel' }); g.bins([8.9, 9.6], 2, 0); g.path([[4, -9.6], [9.5, -9.7], [12, -10.4]], { w: 1.2, surface: 'gravel' });
bay.place('seven-steps', [AXIS, -2.4], { y: 0.7, seen: 'S' }); bay.place('test-bike', [-6.6, 6.9], { y: 0.7, seen: 'W' }); stores.place('sand-crates', [4.6, -1.32], { y: 0.7 + UP, seen: 'N' });

export const garageLab = h.done();
