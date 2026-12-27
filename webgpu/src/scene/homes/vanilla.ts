import { part } from '../house/parts';
import { at, bath, bed, coats, companionCore, curtains, dining, garden, home, kitchen, mid, pad } from './kit';

// A cow house the color of vanilla on a lane that runs under it, and along its whole south side a house of glass, green and steaming in the frost: three generations of cows left it to a vine.
// The old farmhouse stands in the row like a tooth, one gable to the lane. On its ground floor somebody decides about foundations and handrails; a glass door and three steps lead from his desk to her orchids.
/** Lines from west to east: byre, potting room and laundry, dairy, the joint of byre and farmhouse, hall, the cart shed beyond. */ const W = -15.1, POT = -11.8, DAIRY = -7.3, JOINT = 1.2, HALL = 6.2, E = 8.8, FAR = 14.2;
/** Lines from north to south: farmhouse, byre, cart shed, larder and office, potting room; the south front. */ const N = -6.8, BYRE = -6.2, SHED = -6.6, DESK = -4.1, BOIL = -3.9, S = -0.6, BACK = -1;
/** The three openings of the gable, one over the other on both floors. */ const LEFT = 2.8, MID = 5, RIGHT = 7.2;
/** Glass: its ends, its back at the wall, how deep it is, its floor; the ground before it, the yard, the lane. */ const G0 = -14.3, G1 = 4, GB = S + 0.22, DEEP = 4.6, LOW = -0.54, YARD = -0.12, LANE = -1.4;
const VANILLA = '#f0e2b6', TILE = '#a64e2c', BRICK = '#9c5840', IRON = '#eef0ec', GREEN = '#2d5a3c', ASH = '#cdb48a', RED = '#a4553a', CHALK = '#f6f1e2', DOOR = '#dcd5ba', SAGE = '#8d9f88', OAK = '#8a6440', PINE = '#b98f5e', LAMP = 'enamel-lamp';

const h = home({
  id: 'vanilla', name: 'Vanilla House', styleKey: 'farmhouse', number: 6, style: 'A long cow house the color of vanilla with a house of glass along its whole south side, green and steaming in the frost',
  people: [
    { id: 'thandi', name: 'Thandi', age: 44, does: 'grows vanilla and orchids under glass', room: 'Bedroom' },
    { id: 'sipho', name: 'Sipho', age: 46, does: 'building inspector for foundations, stairs and handrails', room: 'Bedroom' },
  ],
  lot: {
    w: 46, d: 32, street: 'S', ground: 'lawn', context: 'rural', open: true, apart: 60, winter: { frost: 0.5 },
    land: {
      heights: [[-23, -16, 0], [0, -16, 0.1], [23, -16, 0.35], [-23, -4, -0.25], [23, -4, 0.05], [-23, 5.5, -0.68], [0, 5.5, -0.6], [23, 5.5, -0.5], [-23, 16, LANE - 0.08], [0, 16, LANE], [23, 16, LANE + 0.08]], uneven: 0.07,
      country: { kind: 'rolling', opens: 180, drop: 8, rise: 20, woods: 0.25, fields: 'pasture', settled: 'farms' },
      pads: [pad([-21.6, -15, 15, -7.1], YARD, { soft: 1.6 }), pad([G0 - 0.5, GB, 10.7, GB + DEEP + 0.6], LOW, { soft: 1.8 }), pad([E, BACK + 0.2, 10.7, GB + DEEP + 0.6], LOW, { soft: 1.8 }), pad([9.6, 6.7, 15, 9.7], -0.74, { soft: 1.2 }), pad([-14.6, 7, -9.8, 9.6], -0.82, { soft: 1.2 })],
    },
  } as never,
  palette: { wall: VANILLA, trim: IRON, roof: TILE, accent: BRICK, door: GREEN, interior: CHALK, fittings: 'china', keep: ['wall', 'door', 'roof', 'trim', 'accent'] } as never,
  because: {
    'shopping': 'Shopping comes across the yard, not through the shed: from the open tail of the car it is twelve steps to the stable door of the dairy and eight more to the table.',
    'purpose: Larder': 'It is the way from the hall to the great room, and its one long wall is the larder; the stair rises on the other side.',
    'through: Potting room': 'One work leads into the next, as the cows went: from the glass to the bench, from the bench to the jars; and each of these rooms has a door of its own to the outside.',
    'through: Laundry and boiler': 'It holds the boiler of the glass house, the washing machine and a line for seven blankets; nobody comes here but from the dairy, where the blankets are used.',
    life: 'The greenhouse is built against the house and not into it: 84 square metres of glass with a floor of its own, three steps below the office and the potting room.',
    'little-glass: Bedroom': 'Two people who get up at half past two for a thermometer sleep behind small windows; the third one looks into the top of the vine.',
  },
  mouldings: 'plain', joinery: '#e9e4d2', window: { w: 1.05, h: 1.28, sill: 0.82, grid: '2x2', frame: IRON }, doors: { color: DOOR, h: 2 },
});

const ground = h.storey('l1', { name: 'Ground floor', outline: [[JOINT, N, E, S], { box: [W, BYRE, JOINT, S], h: 3 }, { box: [E, SHED, FAR, BACK], h: 2.5 }], ceiling: 2.4, floor: 'terracotta', material: 'limewash', plinth: { h: 0.3, material: 'brick', color: BRICK } });
const upper = h.storey('l2', { name: 'Upper floor', over: ground, outline: [[JOINT, N, E, S]], knee: 2.35, ceiling: 2.75, floor: 'oak', material: 'limewash' });
const pantiles = { finish: 'tile', color: TILE, trim: '#e3d6ab', rake: 0.08 } as const;
h.roof(upper, { type: 'gable', ridge: 'z', pitch: 50, overhang: 0.24, gableWindow: 'window', ...pantiles } as never);
h.roof([W, BYRE, JOINT, S], { from: ground, y: 3, type: 'gable', ridge: 'x', pitch: 45, overhang: 0.28, overhangs: { S: 0.07, E: 0 }, gableWindow: 'vent', chimney: { at: [0.55, -3.1], w: 1, d: 0.75, h: 3, material: 'brick', color: BRICK }, ...pantiles } as never);
h.roof([E, SHED, FAR, BACK], { from: ground, y: 2.5, type: 'gable', ridge: 'x', pitch: 45, overhang: 0.24, overhangs: { W: 0 }, gableWindow: 'vent', ...pantiles } as never);
h.feature({ type: 'wall-text', level: 'l2', side: 'S', at: MID, text: '1836', size: 0.42, y: 2.55, color: '#4a4a48' } as never);

// Rooms --------------------------------------------------------------------------------------------------------
const two = ['thandi', 'sipho'], tiles = { kind: 'brick-paver', color: RED } as const, lime = { kind: 'limewash', color: CHALK } as const, open = { kind: 'vault', rise: 2.7, color: '#efe8d4' } as const, low = { kind: 'vault', rise: 2, color: '#efe8d4' } as const, white = { kind: 'tile', color: CHALK, lower: '#eef0ea', h: 1.5 } as const, board = { kind: 'oak', color: '#c39a68' } as const, bare = { kind: 'concrete', color: '#b9b2a4' } as const, dado = { kind: 'board-and-batten', color: CHALK, lower: SAGE, h: 1.2 } as const, dark = { fixtures: { ceiling: 'none', pendants: 0, fan: false } } as const, still = { fixtures: { fan: false } } as const;
const hall = ground.room('Hall', [HALL, N, E, S], { use: 'foyer', for: two, floor: tiles, walls: dado, ...dark } as never), larder = ground.room('Larder', [JOINT, N, HALL, DESK], { floor: tiles, walls: dado, ...dark } as never);
const office = ground.room('Office', [JOINT, DESK, HALL, S], { use: 'study', for: ['sipho'], floor: tiles, walls: { ...lime, feature: { side: 'N', kind: 'paint', color: '#5f7562' } }, ceiling: { kind: 'beams', color: '#efe8d4' }, ...dark } as never);
const great = ground.room('Great room', [DAIRY, BYRE, JOINT, S], { use: 'kitchen-dining', for: two, floor: tiles, walls: { ...lime, feature: { side: 'E', kind: 'hand-brick', color: BRICK } }, ceiling: open, ...dark } as never);
const dairy = ground.room('Dairy', [POT, BYRE, DAIRY, S], { use: 'workspace', for: ['thandi'], floor: tiles, walls: white, ceiling: open, ...dark } as never), potting = ground.room('Potting room', [W, BOIL, POT, S], { use: 'workspace', for: ['thandi'], floor: tiles, walls: dado, ceiling: open, ...dark } as never);
const boiler = ground.room('Laundry and boiler', [W, BYRE, POT, BOIL], { use: 'laundry', floor: tiles, walls: dado, ceiling: open, ...dark } as never);
const coat = ground.room('Coats and toilet', [E, SHED, 10.7, -4.7], { use: 'powder', floor: tiles, walls: dado }), shed = ground.room('Cart shed', [10.7, SHED, FAR, BACK], { use: 'garage', floor: bare, walls: lime, ceiling: low, ...dark } as never), logs = ground.room('Log store', [E, -4.7, 10.7, BACK], { floor: bare, walls: lime, ceiling: low, ...dark } as never);
const landing = upper.room('Landing', [JOINT, N, 6.6, -4.7], { use: 'hall', floor: board, walls: { kind: 'limewash', color: '#ecdfb4' }, ...dark } as never), sleep = upper.room('Bedroom', [JOINT, -4.7, 5.75, S], { use: 'bed-primary', for: two, floor: board, walls: { kind: 'limewash', color: '#d5dac6' }, ...still } as never);
const wash = upper.room('Bathroom', [6.6, N, E, -3.8], { use: 'bath', for: two, floor: { kind: 'linoleum', color: '#7d9484' }, walls: { kind: 'wainscot', color: CHALK, lower: '#dfe5dc', h: 1.1 } }), guest = upper.room('Guest room', [5.75, -3.8, E, S], { use: 'bed-guest', floor: board, walls: { kind: 'limewash', color: '#e6cdb4' }, ...still } as never), corner = upper.room('Landing corner', [5.75, -4.7, 6.6, -3.8], { use: 'hall', floor: board, walls: { kind: 'limewash', color: '#ecdfb4' }, ...dark } as never);

// Ways ---------------------------------------------------------------------------------------------------------
const stable = { leaf: 'dutch', w: 0.95, h: 2.05, color: GREEN } as never;
const front = hall.frontDoor('S', at(RIGHT), { leaf: 'dutch', w: 1.05, h: 2.1, color: GREEN, canopy: { kind: 'shed', depth: 0.9 }, stoop: { depth: 1.3, w: 2.1, material: 'brick', color: BRICK, rail: { style: 'timber', color: ASH } } } as never);
hall.outside('N', at(RIGHT), stable); hall.open(larder); larder.door(great, at(-5.1), { style: 'cased', w: 1.05, h: 2.1 }); hall.door(office, at(-1.5), { w: 0.85 });
hall.door(coat, at(-5.9), { w: 0.8 }); hall.door(logs, at(-2.6), { w: 0.9 }); logs.open(shed);
great.door(dairy, at(-3.65), { w: 0.95 }); dairy.door(potting, at(-2), { w: 0.9 }); dairy.door(boiler, at(-5), { w: 0.85 }); dairy.outside('N', at(-8.15), stable);
const flight = larder.stairs(upper, 'N', at(3.95), 'W', { w: 0.95, going: 0.25, treads: 'oak', stringer: '#e9e4d2', rail: 'both', handrail: ASH } as never);
landing.door(sleep, at(5), { w: 0.85 }); landing.open(corner); corner.door(guest, at(6.17), { w: 0.7 }); landing.door(wash, at(-5.25), { w: 0.75 });
// Out into the glass: from the desk through a glass door, from the potting room through a stable door.
const glassDoor = office.outside('S', at(LEFT), { leaf: 'glazed', w: 1, h: 2.1, color: IRON } as never), warm = potting.outside('S', at(-12.45), stable); potting.outside('W', at(-1.9), stable);
shed.outside('N', at(12.45), { type: 'garage', w: 2.7, h: 2.2, color: GREEN } as never); shed.outside('E', at(-3.8), { leaf: 'double', w: 1.9, h: 2.1, color: GREEN, shut: true } as never);

// Light --------------------------------------------------------------------------------------------------------
const cow = { w: 0.95, h: 0.85, sill: 1.15 } as const, pane = { w: 2.28, grid: 'vertical' } as const;
great.windows('S', [at(-5.7), at(-3.05), at(-0.4)], { ...pane, h: 1.5, sill: 0.6 }); great.windows('N', [at(-6.3), at(-3.6), at(-1.3)], cow);
dairy.windows('N', [at(-11.25), at(-9.3)], { ...cow, sill: 1.5 }); dairy.windows('S', [at(-10.6), at(-8.95)], { ...cow, sill: 1.25 }); potting.window('S', at(-13.85), { ...cow, sill: 1.25 });
const watch = office.window('S', at(MID)); coat.window('N', at(9.3), { w: 0.4, h: 0.7, sill: 1.35, grid: 'none' }); logs.window('S', at(9.75), { ...cow, sill: 1.25 });
const night = sleep.window('S', at(LEFT), { w: 0.8, h: 0.52, sill: 0.85, grid: 'none' }), south = sleep.window('S', at(MID)), east = guest.window('S', at(RIGHT)); sleep.window('W', at(-1.02), { w: 0.58, h: 0.58, sill: 1.72, head: 'round' });
wash.window('N', at(7.3), { h: 1, sill: 1.1 }); landing.window('N', at(MID)); larder.window('N', at(5.4), cow);

// The great room: brick at the warm end, a white wall for films at the other, and one long table before the green -------------------------
h.feature({ type: 'trusses', level: 'l1', at: [-3, -3.4], along: [-4.38, -1.72], style: 'king', color: OAK } as never);
kitchen(great, { walls: [{ side: 'N', units: '. dish sink . hob . fridge', from: 1.88, to: 7.3 }], color: '#efe9da', top: 'butcher', uppers: 'none', sink: 1.2, things: ['kettle-and-mug', 'cutting-board-set', 'utensil-crock', 'bread-bin', 'dish-rack', 'herb-pots'], fridge: { color: '#ece5d0' }, range: { color: '#efe9da' } });
for (const z of [-4.05, -2.15]) ground.wall([JOINT, z], [JOINT - 0.6, z], { style: 'half', height: 1.5, color: BRICK, cap: '#7a5634' });
const stove = great.by('E', at(-3.1), 'small-stove', { look: 'box', w: 0.92, h: 0.74, d: 0.72, lit: true, gap: 0.05 }); great.put('old-beam', [0.62, -3.1], 270, { w: 2.1, h: 0.18, d: 0.24, y: 1.5 }, stove.group);
great.place('egg-pan', great.on(stove, 'cooking-pot', 0.2, 0.06, { w: 0.3, h: 0.1, d: 0.26, color: '#2b2c2d' }));
// The beam on which the west wall of the farmhouse stands since the byre was opened to it.
great.put('old-beam', [1.02, -3.4], 270, { w: 5.44, h: 0.4, d: 0.24, y: 2.6 });
for (const [type, z, turn] of [['clay-pipe', -2.7, 268], ['table-clock', -3.45, 270], ['jar', -3.8, 270], ['jar', -3.92, 270]] as const) { const thing = great.put(type, [0.62, z], turn, { y: 1.68 }, stove.group); if (type === 'clay-pipe') great.place('piece-of-pipe', thing, { seen: 'W' }); }
great.place('camera-bucket', great.put('vessel', [0.72, -2.42], 270, { w: 0.34, h: 0.34, d: 0.34, holds: 'nothing' }), { seen: 'W' }); great.by('E', at(-3.8), 'wood-pile', { w: 0.42, h: 0.5, d: 0.34 });
great.place('pencil-lane', great.put('pencil-lane', [-3.3, -3.35], 180, { w: 6.4, ground: RED }), { seen: 'S' });
const table = dining(great, [-4.85, -2.05], { seats: 8, table: 'farmhouse-table', w: 2.7, d: 0.95, bench: 'S', chair: 'windsor-chair', pendant: LAMP, pendants: 2, on: false, color: PINE, chairs: { color: OAK } });
great.on(table, 'flower-jug', -0.55, 0); great.on(table, 'open-book', 0.6, 0.1); great.on(table, 'fruit-bowl', 0.1, -0.05);
great.put('flatweave-rug', [-0.85, -1.75], 0, { w: 2.2, d: 1.7, color: '#8f9a78' }); great.put('wingback-armchair', [-0.3, -1.85], 142, { color: '#5f7a5c' }); great.put('wingback-armchair', [-1.75, -2.05], 110, { color: '#b98a54' });
const small = great.put('side-table', [-1.15, -1.15], 0, { w: 0.42, d: 0.42 }); great.on(small, 'coffee-for-two', 0, 0); great.put('floor-lamp', [0.8, -1], 0);
const china = great.by('N', at(-6.3), 'sideboard', { w: 1.6, h: 0.9, d: 0.46, color: OAK }); great.on(china, 'jar', -0.6, -0.05); great.on(china, 'post-pile', 0.5, 0); great.by('W', at(-1.7), 'low-bookshelf', { w: 1.6, h: 0.6, d: 0.32, color: OAK });

// The dairy: white tiles, a floor that falls to its drain, and twelve months of pods -----------------------------------------
const long = dairy.put('farmhouse-table', [-9.55, -3.45], 0, { w: 2.8, d: 1, color: PINE }); dairy.place('wool-crate', dairy.on(long, 'sweating-crate', -0.75, 0), { seen: 'S' }); dairy.on(long, 'brass-scales', 0.35, -0.1); dairy.on(long, 'paper-bag', 0.85, 0.12); dairy.on(long, 'notebook', 0.35, 0.28);
dairy.by('W', at(-3.5), 'heating-pipes', { w: 1.7 }); const grey = ['#8c8e8b', '#7b7e7c', '#9b9a94'];
const shelf = [0.95, 1.4].map((y) => dairy.hang('W', at(-3.5), 'plain-shelf', y, { w: 1.7, d: 0.38, color: PINE })); for (const [at, x, tint] of [[0, -0.5, 0], [0, 0.05, 1]] as const) dairy.put('towel-stack', [-11.5, -3.5 - x], 90, { y: at ? 1.42 : 0.97, w: 0.46, h: 0.3, d: 0.34, color: grey[tint]! }, shelf[at]!.group); dairy.put('towel-stack', [-11.5, -3.95], 90, { y: 1.42, w: 0.44, h: 0.14, d: 0.34, color: grey[2]! }, shelf[1]!.group); dairy.on(shelf[1]!, 'jar', -0.4, 0); dairy.on(shelf[1]!, 'jar', -0.55, 0.03);
dairy.place('wool-blankets', shelf[0]!, { y: 1.1, seen: 'E' });
const months = dairy.hang('N', at(-10.27), 'plain-shelf', 1.45, { w: 1, d: 0.18, color: PINE }); dairy.place('twelve-jars', dairy.on(months, 'pod-jars', 0, 0, { w: 0.92 }), { seen: 'S' });
dairy.by('E', at(-1.9), 'sink-run', { w: 1.9, bare: true, color: '#e9e6da', top: 'steel' }); const pack = dairy.by('S', at(-10.1), 'drawer-bench', { w: 2.2, h: 0.92, d: 0.66, color: '#d8cba8' }); dairy.on(pack, 'parcel', 0.7, 0); dairy.on(pack, 'paper-rolls', 0.1, -0.08); dairy.on(pack, 'small-box', -0.6, 0); dairy.put('wood-stool', [-9.3, -2.55], 0, { h: 0.6 }); dairy.put('wood-stool', [-10.4, -4.3], 0, { h: 0.6 }); dairy.hang('E', at(-4.75), 'pigeonholes', 1.05, { w: 1, h: 0.75, d: 0.28 });
dairy.by('N', at(-10.9), 'carton-stack', { w: 0.8 }); dairy.put('floor-grate', [-9.55, -4.35], 0); for (const x of [-10.2, -8.9]) dairy.over([x, -3.45], LAMP, { color: GREEN });

// Potting room, boiler -------------------------------------------------------------------------------------------
const bench = potting.by('N', at(-13.35), 'potting-bench', { w: 1.6, d: 0.6, h: 1.5, color: PINE }); potting.on(bench, 'seedling-tray', -0.5, 0.05); potting.on(bench, 'herb-drawer', 0.55, 0); potting.on(bench, 'orchid', 0.05, 0.05);
potting.place('bark-sack', potting.put('bark-sack', [-13.45, -1.15], 20), { seen: 'N' }); potting.by('W', at(-3.1), 'stone-trough', { w: 0.7 }); potting.put('flower-pots', [-12.25, -3.25], 270); potting.put('watering-can', [-14.6, -1.05], 60); potting.over([-13.5, -2.4], LAMP, { color: GREEN });
potting.on(bench, 'post-pile', 0.2, 0.1);
boiler.put('glasshouse-stove', [-14.55, -5.6], 90, { h: 2.6 }); boiler.by('N', at(-13.35), 'washing-machine'); boiler.by('N', at(-12.7), 'laundry-basket', { color: '#c7b48c' }); boiler.put('washing-line', [-13.6, -4.25], 0, { w: 2.5 }); boiler.hang('N', at(-13.9), 'fuse-box', 1.4); boiler.over([-12.8, -4.75], LAMP, { color: GREEN });

// Hall, coats, the passage with its shelves -------------------------------------------------------------------------
coats(hall, 'E', at(-4.25), { w: 1.7, bench: true, shoes: true, hooks: 'iron', color: OAK, wears: ['parka', 'scarf', 'overcoat', 'cap', 'bag'] }); hall.put('door-mat', [RIGHT, -1.25], 0, { w: 1 }); hall.put('door-mat', [RIGHT, -6.2], 0, { w: 0.9 }); const post = hall.by('W', at(-3.15), 'console-table', { w: 1.1, d: 0.32, color: OAK }); hall.on(post, 'post-pile', 0.2, 0);
hall.hang('W', at(-3.15), 'notice-board', 1.25, { w: 0.9 }); hall.put('umbrella-stand', [6.55, -0.95], 0); for (const z of [-1.9, -4.9]) hall.over([RIGHT + 0.25, z], LAMP, { color: GREEN, drop: 0.52, w: 0.34, d: 0.34 });
coat.by('E', at(-5.2), 'toilet'); coat.by('N', at(9.95), 'pedestal-sink', { w: 0.46, d: 0.38 }); coat.hang('E', at(-6.15), 'towel-rail', 1.05, { w: 0.4 }); coat.hang('E', at(-5.75), 'roll-holder', 0.7); coat.place('framed-letter', coat.hang('E', at(-5.2), 'certificates', 1.3, { w: 0.42, h: 0.54, n: 1, askew: 0, colors: [OAK], text: ['It has come to\nour attention, that\na house of glass\n18 metres long'] }), { seen: 'W' }); coat.by('S', at(9.45), 'coat-hooks', { w: 1.1, narrow: true });
larder.by('S', at(3), 'pantry-shelves', { w: 2 }); const flour = larder.by('S', at(5.1), 'flour-bin', { w: 0.7, color: PINE }); larder.put('crates', [2, -6.5], 0, { with: 'apples', w: 1.2 }); larder.put('step-stool', [3.1, -6.45], 0); larder.put('broom', [4.45, -4.4], 180); larder.by('S', at(5.85), 'chest', { w: 0.5, h: 0.5, d: 0.4, color: OAK }); larder.over([5.4, -4.95], LAMP, { color: GREEN, drop: 0.52, w: 0.34, d: 0.34 });

// Office: two sides of one desk, and a dark wall behind it --------------------------------------------------------------
const chest = office.by('N', at(2.15), 'flat-file', { w: 1.25, d: 0.8, h: 0.85, color: '#8a5a34' }), core = companionCore(office, chest, { side: 0.36, out: 0.1 }); office.place('companion-core', core, { seen: 'S' });
const desk = office.put('writing-desk', [4, -2.55], 180, { w: 1.6, d: 0.8, color: '#8a5a34' }); office.put('task-chair', [4, -3.27], 0, { color: '#4d4338' }); office.place('applicants-chair', office.put('ladderback-chair', [4, -1.77], 180, { color: '#5b4632' }), { y: 0.9, seen: 'E' });
office.on(desk, 'desk-lamp', -0.6, 0.2); office.on(desk, 'laptop', 0.05, 0.1); office.place('own-case', office.on(desk, 'volumes', 0.45, -0.2, { n: 1, w: 0.1, h: 0.32, color: '#8d9092' }), { seen: 'S' }); office.place('green-marble', office.on(desk, 'glass-marble', -0.2, -0.22), { seen: 'S' });
const sill = office.by('S', at(MID), 'low-bookshelf', { w: 1.3, h: 0.78, d: 0.3, color: '#e9e4d2' }); office.place('two-stamps', office.on(sill, 'stamps', 0.3, 0, { text: ['Refused', 'Approved'], n: 2, stand: 'pad', worn: 1, bottle: false }), { seen: 'N' }); office.place('jade-plant', office.on(sill, 'jade-plant', -0.35, 0, { h: 0.42 }), { seen: 'N' });
office.place('shoe-brush', office.put('boot-brush', [LEFT, -1], 0, { w: 1.05 }), { y: 0.1, seen: 'N' }); office.by('W', at(-2.2), 'bookshelf', { w: 1.9, h: 2, d: 0.32, color: OAK });
office.hang('N', at(4.1), 'certificates', 1.4, { n: 2, text: ['Diploma\nBuilding\ninspection\n2003', 'Foundations,\nstairs and\nhandrails\n2009'] }); office.on(chest, 'plumb-bob', -0.4, 0.05); office.hang('E', at(-3.35), 'framed-print', 1.35, { w: 0.9, h: 0.65, motif: 'map' }); office.put('flatweave-rug', [4, -2.5], 0, { w: 2.5, d: 1.9, color: '#a8a68c' }); office.over([4, -2.55], LAMP, { color: GREEN, drop: 0.8 });

// Car, wood and wheels -----------------------------------------------------------------------------------------------
shed.put('car', [12.45, -4.1], 0, { color: '#4f6b58' }); shed.hang('S', at(12.4), 'tool-board', 1.05, { w: 1.8, h: 0.9 }); shed.over([12.45, -3], LAMP, { color: GREEN });
logs.by('N', at(9.75), 'wood-pile', { w: 1.7, h: 1.2, d: 0.36 }); logs.put('bicycle', [9.8, -1.42], 90); logs.over([9.75, -2.7], LAMP, { color: GREEN });

// Upstairs ------------------------------------------------------------------------------------------------------
const rest = bed(sleep, 'S', at(LEFT), 'headboard-bed', { w: 1.6, d: 2, h: 0.8, tables: 0, color: '#cdb48a', quilt: 'check' }); sleep.put('flatweave-rug', [LEFT, -2.1], 0, { w: 2.7, d: 1.5, color: '#a8a68c' }, rest.group);
// Sipho sleeps more lightly: the lamp that turns red below 18 degrees stands on his side. An alarm clock on both.
for (const [x, shade] of [[LEFT - 1.1, '#b03a2c'], [LEFT + 1.1, '#e9e2cf']] as const) { const stand = sleep.by('S', at(x), 'nightstand', {}, rest.group), lamp = sleep.on(stand, 'table-lamp', x < LEFT ? 0.08 : -0.08, -0.05, { color: shade }); sleep.on(stand, 'table-clock', x < LEFT ? -0.13 : 0.13, 0.06, { w: 0.12, h: 0.12, d: 0.06 }); if (x < LEFT) sleep.place('red-lamp', lamp, { seen: 'N' }); }
sleep.place('night-window', [LEFT, -0.75], { y: 1.1, seen: 'N' });
sleep.by('N', at(2.6), 'wardrobe', { w: 2.4, h: 2.1, d: 0.6, color: '#e3dcc2' }); const drawers = sleep.by('E', at(-2.9), 'chest-of-drawers', { w: 0.9, h: 0.95, d: 0.46, color: OAK }); sleep.on(drawers, 'picture-stand', 0.15, 0.02); sleep.place('last-tester', sleep.on(drawers, 'perfume-tester', 0.2, -0.13), { seen: 'W' }); curtains(sleep, south, { short: true, color: '#e8dfc4' });
sleep.hang('E', at(-2.9), 'framed-print', 1.35, { w: 0.6, h: 0.75 }); sleep.hang('W', at(-3.1), 'framed-print', 1.3, { w: 0.8, h: 0.6, motif: 'landscape' }); sleep.by('W', at(-3.1), 'column-radiator', { w: 0.9 }); sleep.put('ladderback-chair', [5.25, -1.45], 250, { color: OAK });
bath(wash, { with: ['toilet', 'basin', 'clawfoot'], at: { clawfoot: ['E', -5.86], basin: ['S', 8.36], toilet: ['W', -4.35] } }); wash.hang('E', at(-5.7), 'framed-print', 1.5, { w: 0.6, h: 0.45, motif: 'seascape' }); wash.by('N', at(7.4), 'shower-stool', { look: 'teak' });
const spare = guest.put('platform-bed', [7.2, -1.95], 180, { w: 1.5, d: 2, color: '#d6c49a', quilt: 'stripe' }); guest.place('pod-bed', guest.put('pod-frame', [7.2, -2.25], 180, { w: 1.4, h: 0.67, d: 1.3 }, spare.group), { seen: 'N' }); curtains(guest, east, { short: true, color: '#e8dfc4' });
guest.by('N', at(8.2), 'chest', { w: 0.9, color: OAK }); guest.hang('E', at(-1.7), 'framed-print', 1.35, { w: 0.55, h: 0.75, motif: 'botanical' }); guest.hang('W', at(-1.6), 'wall-hooks', 1.5, { w: 0.6 }); landing.by('N', at(6.05), 'chest', { w: 0.8, color: OAK }); landing.put('runner-rug', [4.6, -5.25], 90, { w: 0.7, d: 2.6, color: '#7f8f6d' }); landing.over([5.6, -5.3], LAMP, { color: GREEN, drop: 0.6, w: 0.34, d: 0.34 }); corner.over([6.17, -4.25], LAMP, { color: GREEN, drop: 0.4, w: 0.26, d: 0.26 }); landing.hang('W', at(-5.75), 'gallery-wall', 1.05, { w: 1.5, h: 1.1 }); landing.hang('S', at(3.2), 'framed-print', 1.35, { w: 0.5, h: 0.65 });

// Glass and land ---------------------------------------------------------------------------------------------------
const g = garden(h), put = (type: string, x: number, z: number, rot = 0, extra: Record<string, unknown> = {}): void => { g.put(type, [x, z], rot, extra); }, FACE = GB + DEEP;
h.site.push(part({ type: 'glasshouse', at: [(G0 + G1) / 2, GB + DEEP / 2], w: G1 - G0, d: DEEP, h: 4.64, eave: 1.85, color: IRON, base: { material: 'brick', color: BRICK, h: 0.6 }, door: 'right', inside: 'empty', steam: 0.24, back: { h: 3.62, to: JOINT - (G0 + G1) / 2 } }));
const ash = { style: 'timber', color: ASH };
g.steps([LEFT, GB + 1.3], 'N', 3, { w: 1.2, style: 'brick', color: BRICK, rail: ash }); g.steps([-12.45, GB + 1.3], 'N', 3, { w: 1.2, style: 'brick', color: BRICK, rail: ash });
// Benches and vanilla on posts along the front with a way behind them, the long vine under the ridge, big leaves at the wall, a table for two in the middle of it all.
['orchids', '', 'seedlings', 'mixed', '', 'orchids'].forEach((load, i) => { const x = -12.9 + i * 2.72; if (load) put('staging', x, FACE - 0.56, 180, { w: 2.5, d: 0.72, h: load === 'orchids' ? 1.25 : 1.05, load, metal: true }); else put('vanilla-posts', x, FACE - 0.62, 180, { h: 1.75 }); });
for (const x of [-10.6, -7.9, -0.15]) put('vanilla-posts', x, GB + 2.42, 0, { h: 2.1 });
for (const x of [-11, -5.2, 0.6]) put('vanilla-vine', x, GB + 0.42, 0, { y: 1.1, w: 5.8, flowers: 0, beans: 8 }); put('vanilla-vine', 3.2, GB + 0.16, 0, { y: 0.72, w: 1.7, d: 0.24, flowers: 0, beans: 4 }); for (const x of [-10.4, -6.2, -1.8]) put('hung-pots', x, GB + 2.5, 0, { y: 0.35 }); put('heating-pipes', -7.5, GB + 0.13, 0, { w: 6.6 }); put('heating-pipes', -1, GB + 0.13, 0, { w: 3.6 });
put('ladder', 1.1, GB + 0.75, 0, { h: 3.4, jar: true, look: 'ash' }); put('monstera', -9.9, GB + 0.65, 0, { h: 2.1 }); put('bird-of-paradise', -7.4, GB + 0.7, 40, { h: 2.9 }); put('indoor-palm', -4.85, GB + 2.5, 80, { h: 3 }); put('monstera', -1.6, GB + 0.65, 120, { h: 1.9 }); put('fern', -11.1, GB + 0.5, 0); put('bird-of-paradise', -0.3, GB + 0.65, 200, { h: 2.8 }); put('fiddle-leaf', -13.75, GB + 0.7, 0, { h: 2.9 }); put('indoor-palm', 3.35, FACE - 1.15, 30, { h: 2.3 });
for (const x of [-11.6, -7.2, -2.9, 1.4]) put('enamel-lamp', x, GB + 1.75, 0, { y: 0.8, drop: 0.7, color: GREEN }); put('bistro-table', -2.9, GB + 2.1, 0); put('bentwood-chair', -3.55, GB + 2, 95, { color: OAK }); put('bentwood-chair', -2.25, GB + 2.2, 265, { color: OAK });
// What the family tells about under glass: the ladder that always stands, the pod with a guest on its label, a marble where the floor stops.
put('pod-label', 1.75, GB + 0.62, 0, { y: 2.55, text: ['31', 'D. Frith', '7.20'] }); put('glass-marble', -4.4, GB + 1.2, 0); put('floor-grate', -5.05, GB + 1.28, 0); put('watering-can', -5.9, GB + 1.2, 30); put('crates', 2.55, FACE - 0.5, 180, { w: 0.9, with: 'pots', n: 2 });
g.place('vanilla-vine', [-5.2, GB + 0.45], { y: 3.6 }); g.place('ash-ladder', [1.1, GB + 0.9], { y: 1.4 }); g.place('toothpick-jar', [1.1, GB + 0.6], { y: 2.9 }); g.place('tag-thirty-one', [1.75, GB + 0.62], { y: 2.6 });

// Before the glass and before the door
g.terrace([G1 + 0.1, GB, 10.6, FACE], { surface: 'brick', color: BRICK }); g.terrace([G0, FACE + 0.24, G1, FACE + 1.95], { surface: 'gravel', color: '#b3a68c' });
g.path([[RIGHT, FACE + 0.12], [RIGHT, 16]], { w: 1.4, surface: 'brick', color: BRICK }); for (const x of [-11.6, -9.3, -7]) put('cold-frame', x, FACE + 1.05, 0, { with: x < -8 ? 'lettuce' : 'pots', of: 'brick', ...(x === -9.3 && { open: 24 }) });
put('wheelbarrow', 5.1, FACE - 1.1, 205, { color: '#3f6fa8' }); g.place('blue-wheelbarrow', [5.1, FACE - 1.1], { y: 0.6 }); put('shoe-line', 6.1, GB + 0.32, 0, { w: 0.4, pairs: ['wellingtons'] });
h.site.push(part({ type: 'espalier', from: [11.2, BACK + 0.45], to: [14, BACK + 0.45], tree: 'fig', shape: 'fan', h: 2, old: 0.8 })); put('bench', 10.05, BACK + 0.6, 0, { w: 1.5 }); 
h.site.push(part({ type: 'crop-rows', at: [-12.2, 8.3], w: 4.4, crops: ['leeks', 'leeks', 'lettuce'] } as never), part({ type: 'crop-rows', at: [12.3, 8.2], w: 5, crops: ['leeks', 'herbs', 'leeks', 'lettuce'] } as never));
g.fence([[-17.6, 15.6], [6.2, 15.6]], { style: 'post-rail', h: 0.95, color: '#8f8a7c' });
h.site.push({ type: 'pond', at: [-3.6, 10.6], w: 7.6, d: 4.4 } as never); h.site.push(part({ type: 'birds', at: [-2.4, 8.1], kind: 'duck', n: 4, w: 3, d: 1.4 } as never)); put('duck-house', -8.2, 11.6, 60);
for (const [x, z] of [[-7.6, 10], [-7, 12.4], [0.6, 11.6]] as const) g.tree('dry-reed', [x, z], 1.7);

// The yard behind: churns once, parcels now; a pump, wood, and seven rails to hold on to.
g.terrace([-21.6, -15, 15, -7.2], { surface: 'setts', color: '#9a9184' }); g.drive([-21.4, -7.2, -18.4, 16], { surface: 'gravel', car: false });
put('trial-rails', -0.6, -11.6, 0); g.place('trial-handrails', [-0.6, -11.6], { y: 0.95 }); put('milk-ramp', -15.8, -8.3, 0); g.place('milk-ramp', [-15.8, -8.3], { y: 0.9, seen: 'N' }); put('carton-stack', -15.3, -8.2, 0, { y: 0.7, w: 0.7, h: 0.5, d: 0.5 });
put('hand-pump', -6.2, -7.1, 180); put('floor-grate', -6.2, -7.75, 0, { w: 0.4, d: 0.4 }); put('horse-trough', -5, -7.1, 180); put('wood-pile', -13.2, -6.75, 180, { w: 2.6, cover: true, fallen: 3 }); put('garden-bench', 3.4, -7.5, 180, { w: 1.5 }); put('flower-pots', 4.7, -7.3, 180); g.bicycles([1.9, -8], 2, 180, ['#2f5d50', '#b8472f']); g.bins([15.4, -5.6], 2, 90);
h.site.push(part({ type: 'gate', at: [-19.9, -7.6], kind: 'farm', w: 3.2, ajar: 88, color: '#8f8a7c' }));
for (const [x, z, tall] of [[19.6, -12.5, 9], [20.2, -3, 10.5], [19.8, 6, 8.5]] as const) g.tree('old-oak', [x, z], tall); g.hedge([[22, -15.4], [22, 13.5]], 1.5, 0.9); g.hedge([[-22, -15.6], [21.4, -15.6]], 1.4, 0.9); g.hedge([[-22.6, -6.4], [-22.6, 14.8]], 1.7, 0.9);
// A neighbour's sheep in the next field.
h.site.push(part({ type: 'sheep', at: [-34, 5], w: 12, d: 9, n: 7 } as never));

export default h.done();
void [front, flight, glassDoor, warm, mid, watch, night, china, flour];
