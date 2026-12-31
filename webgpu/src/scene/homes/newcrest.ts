import { part } from '../house/parts';
import { at, companionCore, end, fireplace, garden, home, kitchen, mid, pad } from './kit';

// A toll and bake house of 1788 on the crest above a crossroads: two low storeys of limed rubble and on them a roof that is taller than the walls. Bread below, life above it, sleep above that, ropes and chimneys at the top.
// Everything hangs on the ridge. Two flights lie side by side beside it, because only there one can stand upright on every floor; hatch, garden door, bedroom window, tall window and hen are on its line.
/** Wall lines of the body. */ const W = -3.6, E = 3.6, N = -3.6, S = 5.7;
/** From west to east: the west side of the two flights, the wall between hall and kitchen, which carries on upstairs as the side of the flights. */ const LANE = -2.42, SPINE = -0.5;
/** From north to south: the flour store ends, the flights begin and end. */ const STORE = 0, HEAD = 1.4, FLIGHT = { w: 0.86, going: 0.26, style: 'timber', stringer: '#33363a', treads: 'oak' } as const, RUN = at(2.96);
/** The lean-to. */ const LEAN = -6.15, PORCH = -1.05, WASH = 1.9, WASHED = 4.65;
/** First floor: garden corner, breast of the chimney, cupboard, toilet. */ const CORNER = 0.15, HEARTH = -0.28, WC = 3.5;
/** Under the eaves: where a floor begins to be of use; bath; landing. */ const LOW = 3.05, BATH = -1.1, HUB = 0.2;
/** Roof room. */ const BOAT = 1.9;
/** One bay of the lane gable; door and kitchen window; the chimney. */ const BAY = 1.25, WIDE = 2.35, STACK = 0.9;
const PITCH = 63;
/** Ground: terrace and yard, walled garden, lane. */ const YARD = -0.14, LAWN = -1.42, ROAD = -1.2;
const HARL = '#e9e6dc', RUBBLE = '#7f7b72', CAP = '#98948a', SLATE = '#5b6670', OAK = '#a08a68', BLUE = '#2c62a0', LIME = '#ece6d8', BOARDS = { kind: 'oak', color: '#a88a62' } as const;

const lot = { w: 26, d: 28, street: 'S', ground: 'lawn', context: 'rural', open: true } as const;
const h = home({
  id: 'newcrest', name: 'Newcrest House', styleKey: 'cottage', joinery: '#ded5c2', mouldings: 'plain', rails: 'metal', number: 6, style: 'A small stone bakery wearing the steepest roof in the county',
  people: [
    { id: 'elena', name: 'Elena', age: 34, does: 'steeplejack with a firm of three', room: 'Bedroom to the north' }, { id: 'nikolai', name: 'Nikolai', age: 36, does: 'bakes ninety loaves a night and sells them through the hatch', room: 'Bedroom to the north' },
    { id: 'mila', name: 'Mila', age: 1, does: 'climbs', room: 'Mila’s room' },
  ],
  lot: {
    ...lot, apart: 40, winter: { frost: 0.45 },
    land: {
      heights: [[-13, 14.3, -1.5], [0, 14.3, -1.2], [13, 14.3, -0.95], [-13, 9.7, -0.95], [-4, 9.7, -0.86], [4, 9.7, -0.8], [13, 9.7, -0.7], [-13, 4, -0.4], [6, 3, -0.45], [13, 2, -0.7], [-13, -1, -0.3], [5, -3, -1.25], [13, -4, -1.35], [-13, -6, -1.4], [0, -8, LAWN], [-13, -14, -1.7], [0, -14, -1.7], [13, -14, -1.8]], uneven: 0.04,
      street: { y: ROAD, climb: 0.025 }, country: { kind: 'mountains', opens: 0, drop: 120, rise: 60, water: 'lake', woods: 0.08, fields: 'pasture', rock: 'slate', snow: 140, settled: 'farms' },
      pads: [
        pad([-12.5, -13.5, 12.5, -3.9], LAWN, { soft: 0.6 }),
        pad([-12.3, -3.6, W, 5.9], YARD, { wall: { kind: 'ashlar', color: RUBBLE, cap: CAP, over: 0.86 } }),
        pad([W + 0.1, N + 0.1, E - 0.1, S], -0.06, { soft: 0.3, graded: true }),
        pad([-7.2, 5.5, 4.7, 9.3], YARD, { wall: { kind: 'ashlar', color: RUBBLE, cap: CAP } }),
      ],
    },
  },
  palette: { fittings: 'chrome', wall: HARL, trim: '#dcd8cc', roof: SLATE, accent: OAK, door: OAK, interior: LIME, keep: ['wall', 'door', 'roof', 'trim', 'accent'] },
  because: {
    'door-covered': 'The front door sticks and is used twice a year. The door of every day lies dry under the roof of the lean-to.',
    toilets: 'The roof room is her desk. The bed in it is for Josie when she has missed the bus, and bath and toilet are one flight below.', baths: 'The same.', 'private-door': 'It is a study first; the bed is for one night in ten.', stair: 'A stair in this roof has to come up beside the ridge, where one can walk upright.',
    'spare-rooms': 'One living floor with three places in it, a study with a guest bed, and a bake house below: more rooms than people, because two trades live here too.', 'sofa-group': 'Three places in one room: the table, the deep chair by the garden door, the sofa before the stove.',
    halls: 'Four floors with two flights side by side: the stair is the spine of the house, and in it the ropes hang to dry.', dark: 'Light falls into it down the stair, from the north, and through the panes at the top of the door.',
    table: 'They cook where the bread is baked and carry the pot up one flight. A second kitchen upstairs would be one more thing to climb.',
    long: 'An oven at one end, the hatch at the other and three metres of table between them; and a roof room as long as the roof, like the inside of a boat.', large: 'It is the whole length of the roof.',
    headroom: 'Two low storeys of 1788. What they own hangs from the ceiling and from one shelf round the wall, within a grown reach and out of Mila’s.', 'little-glass': 'Small sashes in thick walls. He sleeps by day and wants the bedroom dark, and the kitchen lives by its lamps from two until seven.',
    view: 'The kitchen looks at the lane it bakes for.', 'small-windows': 'Two sashes on each side since 1788; the tall window at the top of the house has the whole moor.', 'blank-wall': 'East and west are roof: slate from the ridge down to the eaves, with one dormer and one roof window in it.',
  },
  window: { w: 0.9, h: 1.2, sill: 0.75, grid: '2x3' as never, frame: OAK }, doors: { color: '#d9cfb8', h: 1.98 },
});

const ground = h.storey('l1', { name: 'Ground floor', outline: [[W, N, E, S], { box: [LEAN, PORCH, W, WASHED], h: 2.25, material: 'stone', color: RUBBLE }], ceiling: 2.24, floor: 'stone', material: 'limewash', plinth: { h: 0.3, material: 'stone', color: RUBBLE } });
const first = h.storey('l2', { name: 'First floor', over: ground, outline: [[W, N, E, S]], ceiling: 2.24, floor: 'oak', material: 'limewash' });
const eaves = h.storey('l3', { name: 'Under the eaves', over: first, outline: [[-LOW, N, LOW, S]], ceiling: 2.24, knee: 0.75, floor: 'oak', material: 'limewash' });
const boat = h.storey('l4', { name: 'Roof room', over: eaves, outline: [[-BOAT, N, BOAT, S]], ceiling: 2.7, knee: 0.45, floor: 'oak', material: 'limewash' });
const roof = h.roof([W, N, E, S], { from: first, y: eaves.y, type: 'gable', ridge: 'z', pitch: PITCH, overhang: 0.22, rake: 0.05, finish: 'slate', color: SLATE, gableWindow: false, vents: false, skylights: [{ at: [-2.45, -1], w: 0.75, d: 1 }] } as never);
h.roof([LEAN, PORCH, W, WASHED], { from: ground, type: 'shed', high: 'E', pitch: 20, overhang: 0.18, finish: 'slate', color: SLATE });

// Rooms --------------------------------------------------------------------------------------------------------
// Since Mila climbs, whatever can be reached is empty: below runs a band of boards or tiles that can be wiped, and all they own hangs or stands above it.
const all = ['elena', 'nikolai', 'mila'], own = { fixtures: { ceiling: 'none', fan: false, pendants: 0 }, palette: { fabric: '#bd9a58', accent: '#ab563d', wood: '#8f6f4c' } } as const, FLAGS = { kind: 'flagstone', color: '#8b857a' } as const, SAGE = '#8d998e';
/** The wall behind the chimney breast is of its brick on every side: the fourth one drawn on that floor. */ const STACKED = { partition: 3, kind: 'painted-brick', color: LIME } as const;
const lime = { kind: 'limewash', color: LIME } as const, boards = (lower: string, h = 1.16, color = LIME) => ({ kind: 'wainscot', color, lower, h }) as const, tiles = (h: number, color = LIME) => ({ kind: 'tile', color, lower: '#eeebe0', h }) as const;
const kitch = ground.room('Stone kitchen with the bread oven', [SPINE, N, E, S], { ...own, use: 'kitchen', for: ['nikolai', 'mila'], floor: FLAGS, walls: tiles(1.62, '#dccfb4') });
// The flour settles as high as a man reaches; over that line the lime has kept its old color, and there the ropes begin.
const flour = ground.room('Flour store', [W, N, SPINE, STORE], { ...own, floor: FLAGS, walls: lime }), hall = ground.room('Hall with pram and ropes', [W, STORE, SPINE, S], { ...own, use: 'hall', for: all, floor: FLAGS, walls: boards('#f0ece1', 1.44, '#c6b99c') });
const wash = ground.room('Washroom', [LEAN, WASH, W, WASHED], { ...own, use: 'bath', for: ['nikolai', 'elena'], floor: FLAGS, walls: tiles(1.5) }), porch = ground.room('Back porch', [LEAN, PORCH, W, WASH], { ...own, floor: FLAGS, walls: { kind: 'stone', color: RUBBLE }, ceiling: { kind: 'timber', color: '#b89a6e' } });
const corner = first.room('Corner by the garden door', [W, N, SPINE, CORNER], { ...own, use: 'living', for: all, floor: BOARDS, walls: boards(SAGE) }), table = first.room('Table with three high chairs', [SPINE, N, E, HEARTH], { ...own, use: 'living', for: all, floor: BOARDS, walls: { ...boards(SAGE), feature: STACKED } });
const sofa = first.room('Stove and grey sofa', [SPINE, HEARTH, E, S], { ...own, use: 'living', for: all, floor: BOARDS, walls: { ...boards(SAGE), feature: STACKED } }), nook = first.room('Under the stair', [LANE, CORNER, SPINE, HEAD], { ...own, use: 'living', floor: BOARDS, walls: boards(SAGE) });
const flights = first.room('Stair', [LANE, HEAD, SPINE, S], { ...own, use: 'hall', floor: BOARDS, walls: boards(SAGE) }), locked = first.room('Store that locks', [W, CORNER, LANE, WC], { floor: BOARDS, walls: lime }), wc = first.room('Toilet', [W, WC, LANE, S], { ...own, use: 'powder', for: ['elena', 'nikolai'], floor: { kind: 'terracotta', color: '#8f6f5c' }, walls: boards(SAGE) });
// He sleeps by day: a room the color of dusk, with shutters.
const bath3 = eaves.room('Bathroom', [-LOW, N, BATH, HUB], { ...own, use: 'bath', for: all, floor: { kind: 'hex-tile', color: '#7b827d' }, walls: tiles(1.3) }), bed = eaves.room('Bedroom to the north', [BATH, N, LOW, HUB], { ...own, use: 'bed-primary', for: ['elena', 'nikolai'], floor: BOARDS, walls: { kind: 'limewash', color: '#8e9a98' } });
const landing = eaves.room('Landing under the bell rope', [-LOW, HUB, LOW, HEAD], { ...own, use: 'hall', for: all, floor: BOARDS, walls: boards(SAGE) }), upper = eaves.room('Stair, above', [-LOW, HEAD, SPINE, S], { ...own, use: 'hall', floor: BOARDS, walls: boards(SAGE) }), mila = eaves.room('Mila’s room', [SPINE, HEAD, LOW, S], { ...own, use: 'bed-kid', for: ['mila'], floor: BOARDS, walls: boards('#e0c585', 0.98) });
const desk4 = boat.room('Roof room with the tall window', [-BOAT, N, BOAT, S], { ...own, use: 'study', for: ['elena'], floor: BOARDS, walls: lime, ceiling: { kind: 'beams', color: '#8f6f4a', between: '#e9e3d3' } });
eaves.void([LANE + 0.09, 4.6, SPINE - 0.09, S - 0.1]);

// Ways ---------------------------------------------------------------------------------------------------------
hall.frontDoor('S', at(-WIDE), { w: 0.95, h: 1.98, color: BLUE, frame: OAK, canopy: { kind: 'shed', depth: 0.86, extend: 0.26, supports: 'brackets', color: SLATE } } as never);
hall.door(kitch, at(0.65), { w: 0.86 }); kitch.door(flour, at(-0.85), { w: 0.8 }); hall.door(wash, at(2.75), { w: 0.76 }); hall.door(porch, at(0.65), { w: 0.92 });
porch.outside('W', at(0.45), { type: 'door', leaf: 'none', w: 1.9, h: 2.02 } as never);
hall.stairs(first, 'E', RUN, 'S', FLIGHT); flights.stairs(eaves, 'W', RUN, 'N', FLIGHT); upper.stairs(boat, 'E', RUN, 'S', FLIGHT);
corner.open(table); table.open(sofa); corner.open(nook); corner.open(sofa); nook.open(sofa); nook.open(flights); flights.open(sofa); landing.open(upper);
flights.door(wc, at(5.1), { w: 0.7 }); corner.door(locked, at(-2.98), { w: 0.7 });
table.outside('N', at(0.1), { leaf: 'glazed', w: 0.9, h: 1.98, color: OAK, frame: OAK } as never);
landing.door(bath3, at(-1.75), { w: 0.76, h: 1.9 }); landing.door(bed, at(0.02), { w: 0.76, h: 1.9 }); landing.door(mila, at(0.1), { w: 0.76, h: 1.9 });

// Windows ------------------------------------------------------------------------------------------------------
kitch.window('S', at(0), { w: 0.6, h: 0.45, sill: 1, grid: 'none', frame: BLUE, shutters: { style: 'board', color: BLUE }, lantern: 'gooseneck' }); kitch.window('S', at(WIDE), { sill: 0.92, h: 1.1, shutters: { style: 'board', color: BLUE } });
kitch.window('N', at(2.4), { w: 0.8, h: 0.95, sill: 1 }); kitch.window('E', at(0.2), { sill: 0.95, h: 1.1 }); kitch.window('E', at(3), { sill: 0.95, h: 1.1 }); wash.window('S', at(-4.9), { w: 0.5, h: 0.6, sill: 1.3 });
flights.window('S', at(-BAY)); sofa.window('S', at(BAY)); table.window('N', at(2.4)); table.window('E', at(-1.9)); sofa.window('E', at(3)); corner.window('W', at(-2.3), { sill: 0.98, h: 1.05 });
const dark = bed.window('N', at(0), { h: 1.15, shutters: { style: 'board', color: OAK } }); upper.window('S', at(-BAY), { w: 0.8, h: 1.05, sill: 0.8, shutters: { style: 'board', color: BLUE } }); mila.window('S', at(BAY), { w: 0.8, h: 1.05, sill: 0.8, shutters: { style: 'board', color: BLUE } }); mila.dormer('E', at(3.4), 1.75, 'gable');
desk4.window('N', at(0), { w: 1, h: 2, sill: 0.3, grid: '2x5' as never });

// The hearth in the middle of the house ------------------------------------------------------------------------
// One stack from the stone kitchen to two metres over the ridge: a stove stands before it here, the oven's pipe joins it from below, bedroom and roof room have its warmth.
// Three rooms became one, and what stood between them is now carried by the chimney and a girder that once belonged to a gasometer.
table.put('iron-beam', [STACK, (N + 0.08 + HEARTH - 0.06) / 2], 90, { w: HEARTH - 0.06 - N - 0.08, h: 0.18, text: 'LOT 41' }); sofa.put('iron-beam', [STACK, (HEARTH + 0.52 + S - 0.08) / 2], 90, { w: S - 0.08 - HEARTH - 0.52, h: 0.18 });
const breast = fireplace(sofa, 'N', at(STACK), { style: 'painted-brick', w: 1.1, d: 0.46, color: LIME, fire: false, chimney: { w: 0.75, d: 0.7, h: 3, material: 'brick', color: '#94503a', bare: ['l4'] }, stack: 'inside' });
first.wall([STACK - 0.55, HEARTH], [STACK + 0.55, HEARTH]);
const core = companionCore(sofa, breast, { out: 0.27, y: 1.325 }); sofa.put('small-stove', [STACK, HEARTH + 0.75], 0, { w: 0.5, h: 0.58, d: 0.46, y: 0.2, lit: true, kettle: 'blue', sock: true, slate: false, pipe: 0.8, kept: true });

// The stone kitchen: he works here from two to nine -----------------------------------------------------------
const oven = kitch.put('bread-oven', [0.68, N + 0.08 + 1.05], 0, { h: 2.24, flue: 1.35, flueX: 0.25, open: 62 });
const stool = kitch.put('wood-stool', [3.1, -2.95], 0, { h: 0.6, color: '#9b7a50' }), jar = kitch.on(stool, 'jar', 0, 0, { n: 3, color: '#3f5f86', w: 0.24, h: 0.3, d: 0.24 });
kitchen(kitch, { walls: [{ side: 'E', units: 'fridge . sink dish . hob . .', from: 1.62, to: 7.6 }], color: '#7f8f8a', top: 'butcher', uppers: 'none', things: ['kettle', 'dish-rack', 'utensil-crock', 'canister-trio', 'oil-pair', 'cutting-board-set'], fridge: { w: 0.62, h: 1.5, color: '#e6e1d4' } });
const table3 = kitch.put('farmhouse-table', [1.42, 1.75], 90, { w: 3, d: 0.95, h: 0.86, color: '#c9ab7c' });
const scales = kitch.on(table3, 'brass-scales', -1.2, 0, { last: 'berry', load: 'flour' }), lamp = kitch.on(table3, 'desk-lamp', -1.36, -0.24, { color: '#2f5a43', turn: 20 });
kitch.on(table3, 'food-board', 0.25, 0.08, { n: 2 }); kitch.on(table3, 'tea-towel', 0.72, -0.2, { color: '#c9d3d6' }); kitch.on(table3, 'canister-trio', -0.66, -0.26, { color: '#d9d2c2' }); kitch.on(table3, 'ceramic-bowl', 1.05, 0.05, { color: '#e8e4da', w: 0.4, h: 0.16, d: 0.4 });
const hatch = kitch.hang('S', at(0), 'bread-hatch', 0.99, { color: BLUE, open: 104, through: true, kept: true }), slate = kitch.hang('S', at(0.82), 'sign', 1.12, { look: 'slate', w: 0.34, h: 0.56, text: 'NW 5\nAMOS III\nBO II\nROUX I' });
const bin = kitch.by('S', at(WIDE), 'flour-bin', { w: 0.8 });
kitch.by('W', at(2.25), 'bread-rack', { w: 1.4, h: 1.8 }); kitch.by('W', at(3.68), 'bread-rack', { w: 1.4, h: 1.8, full: 0.55 });
const peel = kitch.hang('W', at(1.35), 'bread-peel', 0.04, { w: 0.3, h: 2.12, d: 0.1 });
kitch.over([1.42, 2.7], 'enamel-lamp', { drop: 0.62, color: '#3c5b4c' }); kitch.over([1.42, 0.9], 'enamel-lamp', { drop: 0.62, color: '#3c5b4c' }); kitch.over([0.5, -0.75], 'enamel-lamp', { drop: 0.5, color: '#3c5b4c' });

// Flour: no window, nothing on the stone floor
flour.by('N', at(-2.72), 'flour-sacks', { n: 12 }); flour.by('N', at(-1.24), 'flour-sacks', { n: 5, w: 0.66, text: 'SPELT', color: '#8a4a3a' }); flour.by('W', at(-1.35), 'pantry-shelves', { w: 1.5, boards: ['tins', 'jars', 'packets', 'baskets', 'sacks'], wood: 'pine' });
flour.by('S', at(-2.1), 'crates', { look: 'slatted', with: 'nothing', n: 4, w: 1.3 }); flour.by('E', at(-2.2), 'broom', { look: 'soft' }); flour.over([-1.9, -1.5], 'enamel-lamp', { drop: 0.5, color: '#c9c3b2' });

// The hall belongs to the ropes above and to the pram below ---------------------------------------------------
const ropes = hall.hang('N', at(-2.05), 'rope-coils', 1.52, { w: 2.7, n: 13, rows: 1 }); hall.hang('W', at(4.35), 'rope-coils', 1.52, { w: 2.2, n: 10, rows: 1 });
const pram = hall.put('pushchair', [-3.1, 4.1], 180, { look: 'pram', color: '#1f2022' }), harness = hall.hang('W', at(1.4), 'climbing-harness', 1.02, { color: '#b8483a', text: '08', kept: true });
hall.hang('W', at(1.95), 'coat-hooks', 0.68, { w: 0.62, wears: ['parka', 'tweed'], kept: true } as never); const pail = hall.put('rope-heap', [-3.24, 1.36], 90, { look: 'pail', thread: '#3f8a56' });
const shelf = hall.hang('N', at(-1.95), 'plain-shelf', 1.18, { w: 0.9, d: 0.2 }), tin = hall.on(shelf, 'lunch-tin', 0.2, 0, { y: 1.215, text: 'E.' }); hall.on(shelf, 'flask', -0.15, 0, { y: 1.215, look: 'green' });
// Sacking keeps the flour in the kitchen; under the stair stands the trunk with everything that is of iron.
kitch.hang('W', at(0.65), 'curtains', 0.02, { w: 1.12, h: 2.1, color: '#cdbf9f', sheer: false, kept: true, through: true }); hall.put('chest', [-0.95, 4.75], 270, { w: 0.95, h: 0.46, d: 0.46, color: '#5c6b62' });
hall.over([-2.35, 2.3], 'enamel-lamp', { drop: 0.3, w: 0.3, color: '#c9c3b2' }); hall.put('door-mat', [-WIDE, 5.2], 0, { color: '#8a7a5c' });

// Washing: aprons in, pullovers out
wash.by('N', at(-4.82), 'washing-machine'); wash.put('tray-shower', [-5.63, 2.42], 0, { side: 'left' }); wash.by('S', at(-4.12), 'toilet'); wash.by('W', at(3.7), 'pedestal-sink', { w: 0.5 }); wash.by('S', at(-4.95), 'laundry-hamper', { w: 0.4 });
wash.hang('N', at(-4.2), 'on-hooks', 0.86, { w: 0.46, wears: ['robe', 'overall'], colors: ['#ece7da', '#d9d3c4'] }); wash.hang('E', at(4.15), 'bathroom-radiator', 0.5, { w: 0.5, h: 1.1, drying: ['cloth', 'towel'] }); wash.over([-4.8, 3.3], 'ceiling-light', { w: 0.28, d: 0.28 });
// The porch: boots, wood, and iron that waits for its paint
porch.by('N', at(-5.2), 'wood-pile', { w: 1.5, h: 1.2 }); porch.by('S', at(-4.4), 'bench', { w: 1.2, d: 0.36, color: '#8b7a62' }); porch.by('S', at(-5.55), 'shoe-line', { pairs: ['wellingtons', 'boots', 'boots'], w: 0.85 } as never);
porch.hang('S', at(-4.4), 'on-hooks', 0.95, { w: 0.9, wears: ['overall', 'work-jacket', 'hat'], colors: ['#7d4a38', '#3d4a52'] }); porch.hang('N', at(-3.98), 'wall-sconce', 1.6);

// Where they live ---------------------------------------------------------------------------------------------
// One shelf runs round the floor at 1.46 m, over the boards: whatever Mila must not have has moved up there.
const HIGH = 1.46, ledge = (room: typeof table, side: 'N' | 'E' | 'S' | 'W', where: number, w: number): ReturnType<typeof table.hang> => room.hang(side, at(where), 'plain-shelf', HIGH, { w, d: 0.2, on: 'wood', color: '#a88a62' } as never), up = HIGH + 0.03;
const board = table.put('farmhouse-table', [2.12, -1.95], 0, { w: 1.9, d: 0.92, color: '#a8845a' }), bowl = table.on(board, 'ceramic-bowl', 0, 0, { color: '#f1eee4', w: 0.3, h: 0.1, d: 0.3 });
for (const [x, look, color] of [[1.4, 'wood', '#b48a57'], [2.12, 'plastic', '#d8d4c8'], [2.84, 'wood', '#7b9aa8']] as const) table.put('high-chair', [x, -2.78], 0, { look, color }); for (const x of [1.55, 2.12, 2.7]) table.put('windsor-chair', [x, -1.12], 180, { color: '#6f5a42' });
table.over([2.12, -1.95], 'enamel-lamp', { drop: 0.72, w: 0.42, color: '#3c5b4c' }); table.on(board, 'tin-cups', -0.55, 0.1, { n: 2 }); table.put('door-mat', [0.1, -3.05], 0, { color: '#8a7a5c' });
const cups = ledge(table, 'E', -0.88, 0.95); table.on(cups, 'tin-cups', 0.22, 0, { y: up, n: 4 }); table.on(cups, 'jar', -0.12, 0, { y: up, n: 2, color: '#c98a4a', w: 0.2, h: 0.2, d: 0.13 }); table.on(cups, 'ceramic-bowl', -0.36, 0, { y: up, w: 0.2, h: 0.08, d: 0.18, color: '#5f7f86' });
table.hang('N', at(1.2), 'wall-clock', 1.55); table.hang('N', at(3.2), 'day-block', 1.5, { text: ['January', '9', 'Saturday'] });

const couch = sofa.put('sofa', [1.42, 3.72], 180, { color: '#8f918f', w: 2.15 }); sofa.on(couch, 'throw-blanket', 0.6, 0.1, { color: '#b9553f' }); sofa.put('flatweave-rug', [1.2, 2.1], 90, { w: 1.5, d: 2.3, color: '#b7a98c' });
const drum = sofa.put('crust-drum', [0.75, 1.75], 30, { y: 0.012 }), cases = sofa.by('S', at(0.18), 'bookshelf', { w: 1.18, h: 2, color: '#a3805a', clear: 3 }), tapes = sofa.on(cases, 'small-box', -0.25, 0.02, { y: 1.52, n: 2, w: 0.26, h: 0.15, d: 0.2 });
sofa.put('rocking-chair', [2.95, 1.25], 250, { color: '#6f5a42' }); sofa.put('floor-lamp', [3.25, 4.5], 180, { h: 1.55 }); sofa.put('stair-gate', [SPINE + 0.05, 5.1], 90, { w: 0.98, look: 'wood', open: -88 });
sofa.hang('E', at(0.62), 'wall-tv', 1.3, { w: 0.92, h: 0.54 }); const plants = ledge(sofa, 'S', 2.66, 1.5); sofa.on(plants, 'jade-plant', 0.5, 0, { y: up, w: 0.2, h: 0.24, d: 0.2 }); sofa.on(plants, 'old-radio', -0.1, 0, { y: up, w: 0.3, h: 0.19, d: 0.15 }); sofa.on(plants, 'small-toy', -0.52, 0, { y: up });
const drums = ledge(sofa, 'E', 1.85, 1); sofa.on(drums, 'candle-set', 0.25, 0, { y: up, w: 0.22, h: 0.2, d: 0.13 }); sofa.on(drums, 'book-stack', -0.2, 0, { y: up });
nook.put('floor-cushion', [-1.95, 0.62], 0, { color: '#c7a24d' }); nook.put('floor-cushion', [-1.2, 0.72], 20, { color: '#5f7f86' }); nook.hang('W', at(0.78), 'child-drawings', 1.25, { w: 0.8, h: 0.55, names: ['cat', 'sun', 'sailboat'] });

// By the door to the garden one sits down with her, late: a deep chair, the box of toys, coats for the stair outside.
corner.put('nursery-glider', [-2.86, -2.8], 40, { color: '#a9a493' }); corner.by('W', at(-1.2), 'toy-box', { w: 0.8, h: 0.5, open: false }); corner.put('flatweave-rug', [-2.1, -1.75], 0, { w: 1.9, d: 1.35, color: '#9a8f7c' });
corner.hang('N', at(-1.15), 'coat-hooks', 0.72, { w: 0.9, wears: ['fleece', 'raincoat', 'scarf'], kept: true } as never); corner.by('N', at(-1.15), 'shoe-line', { pairs: ['boots', 'trainers', 'slippers'], w: 0.8 } as never);
const songs = ledge(corner, 'W', -0.95, 1.5); corner.on(songs, 'record-player', 0.4, 0, { y: up, w: 0.36, h: 0.12, d: 0.19 }); corner.on(songs, 'teddy-bear', -0.1, 0, { y: up, w: 0.2, h: 0.26, d: 0.16 }); corner.on(songs, 'book-stack', -0.45, 0, { y: up });
corner.hang('N', at(-2.3), 'framed-print', 1.38, { w: 0.5, h: 0.62, artStyle: 'contour-hills' }); corner.over([-2.1, -1.7], 'enamel-lamp', { drop: 0.42, w: 0.32, color: '#c9c3b2' });
// A lamp for whoever looks at the drawings, and one at the foot of the next flight.
nook.over([-1.5, 0.75], 'enamel-lamp', { drop: 0.34, w: 0.28, color: '#c79f55' }); flights.hang('W', at(4.42), 'wall-sconce', 1.85, { color: '#c9c3b2' });
wc.by('N', at(-3.0), 'toilet'); wc.by('W', at(4.85), 'pedestal-sink', { w: 0.42, d: 0.32 }); wc.over([-3, 4.6], 'ceiling-light', { w: 0.24, d: 0.24 });
locked.by('W', at(2.2), 'pantry-shelves', { w: 1.6, boards: ['mixed', 'tins', 'baskets', 'mixed', 'empty'] }); locked.over([-3, 1.6], 'ceiling-light', { w: 0.24, d: 0.24 });

// Under the eaves ---------------------------------------------------------------------------------------------
bath3.by('W', at(-0.76), 'clawfoot-tub', { w: 1.6, d: 0.76, color: '#5d6b70' }); bath3.by('N', at(-1.52), 'toilet'); bath3.by('E', at(-1.92), 'pedestal-sink', { w: 0.5 }); bath3.put('bath-mat', [-1.85, -1.05], 90, { w: 0.7, d: 0.45, color: '#c9b58c' });
// Three hooks at three heights, one for each of them, up the slope of the roof. They stay where they are put, right on the tiles, which lie 12 mm behind where the kit takes a wall to begin.
for (const [x, y, cloth] of [[-2.56, 0.8, 'child'], [-2.26, 1.14, 'robe'], [-1.96, 1.42, 'robe']] as const) bath3.hang('N', at(x), 'on-hooks', y - 0.5, { w: 0.26, h: 0.62, wears: [cloth], kept: true, gap: -0.012 });
bath3.put('step-stool', [-2.52, -1.84], 180, { color: '#a88a62' }); bath3.over([-1.7, -1.2], 'ceiling-light', { w: 0.28, d: 0.28 });
const big = bed.by('W', at(-2), 'headboard-bed', { w: 1.65, d: 2.05, h: 1, color: '#8d7a60', quilt: 'stripe' }), his = bed.put('wood-stool', [-0.8, -0.95], 90, { h: 0.5 }), hers = bed.put('wood-stool', [-0.8, -3.1], 90, { h: 0.5 });
const jar3 = bed.on(his, 'jar', 0, 0, { n: 1, color: '#3f5f86', w: 0.15, h: 0.2, d: 0.15 }); bed.on(hers, 'table-clock', 0, 0, { w: 0.14, h: 0.16, d: 0.07 }); for (const z of [-0.95, -3.1]) bed.hang('W', at(z), 'wall-sconce', 1.18, { color: '#c9c3b2' });
bed.by('S', at(1.95), 'armoire', { w: 1, h: 1.7, d: 0.55, color: '#8d7a60' }); bed.by('E', at(-2.3), 'low-bookshelf', { h: 0.62 }); bed.put('flatweave-rug', [1.35, -1.9], 90, { w: 1.7, d: 1.1, color: '#a39a88' }); bed.put('ladderback-chair', [2.1, -0.95], 300, { color: '#6f5a42' });
bed.hang('W', at(-2), 'framed-print', 1.32, { w: 0.72, h: 0.5, artStyle: 'mountains' });
// It is night for him at a quarter past nine in the morning: two shutters outside, a heavy cloth inside.
bed.by(dark.side, at(dark.at), 'curtains', { w: 1.42, h: 2.06, y: 0.02, color: '#46555f', sheer: false });
const linen = landing.hang('N', at(1.95), 'plain-shelf', 1.2, { w: 1.1, d: 0.26, on: 'wood', color: '#a88a62' } as never); for (const u of [0.36, 0.02, -0.33]) landing.on(linen, 'towel-stack', u, 0, { y: 1.23 });
landing.by('N', at(1.95), 'laundry-basket', { w: 0.42 }); landing.put('stair-gate', [SPINE, (HUB + HEAD) / 2], 270, { w: 1.02, look: 'wood', open: 88 }); landing.over([0.6, 0.8], 'ceiling-light', { w: 0.28, d: 0.28 }); landing.put('bell-rope', [1.02, 1.2], 0, { h: 1.7 }); upper.hang('S', at(-2.02), 'wall-sconce', 1.5, { color: '#c9c3b2' });
// Mila's: a mattress low on the floor in the middle, one ladder she may climb, and not much else.
const cot = mila.put('toddler-bed', [1.05, 3.6], 0, { color: '#cdb58e', quilt: 'check' }); mila.by('N', at(1.3), 'chest-of-drawers', { w: 0.8, h: 0.9 }); mila.put('play-rug', [1.05, 4.3], 0, { w: 1.6, d: 1.2 }); mila.by('W', at(4.9), 'toy-box', { w: 0.8, h: 0.5, open: false });
mila.over([0.25, 3.6], 'rope-ladder', { h: 2.05, w: 0.5, turn: 90 }); mila.over([1, 2.4], 'enamel-lamp', { drop: 0.35, w: 0.3, color: '#c79f55' });

// The roof room: what she has climbed ---------------------------------------------------------------------------
const slab = desk4.put('writing-desk', [0, N + 0.75], 0, { w: 1.5, d: 0.7, color: '#7d6a4f' }); desk4.put('windsor-chair', [0, N + 1.4], 180, { color: '#4d4238' });
// One brick from each stack she liked, and a swept place for the ninth.
desk4.on(slab, 'kept-bricks', -0.1, -0.22);
const glasses = desk4.on(slab, 'field-glasses', -0.42, 0.05, { look: 'brass' }), day = desk4.on(slab, 'folder', 0.12, 0.1); desk4.on(slab, 'desk-lamp', 0.55, -0.12, { color: '#2b2d30' });
desk4.put('single-bed', [1.36, S - 0.08 - 0.98], 180, { w: 0.85, h: 0.6, d: 1.95, color: '#8d7a60', quilt: 'stripe' });
const hens = desk4.hang('S', at(0), 'portrait-wall', 0.95, { w: 1.7, h: 1.35 });
desk4.put('flatweave-rug', [-0.3, 0.6], 0, { w: 1.3, d: 1.9, color: '#a5654b' }); desk4.put('low-bookshelf', [-1.6, -2.1], 90, { w: 1.5, h: 0.62, d: 0.3 }); desk4.put('paper-rolls', [-1.55, -0.9], 90, { w: 0.6 }); desk4.put('slipper-chair', [-1.15, 0.35], 65, { color: '#b9553f' }); desk4.put('crates', [1.55, -2.3], 270, { look: 'slatted', with: 'nothing', n: 2, w: 0.9 }); desk4.put('floor-lamp', [-1.2, -0.35], 0, { h: 1.35 });
desk4.put('chest', [1.5, 2.95], 270, { w: 0.95, h: 0.46, d: 0.46, color: '#5c6b62' });

// Outside ------------------------------------------------------------------------------------------------------
const g = garden(h);
g.terrace([-6.8, 5.95, 4.3, 8.95], { surface: 'setts' }); g.terrace([-11.9, -3.2, LEAN - 0.25, 5.5], { surface: 'setts' });
g.drive([-11, 4.8, -7.5, 14], { surface: 'setts', car: false }); g.steps([-WIDE, 11], 'N', 4, { w: 1.5, rail: { style: 'timber', color: '#574534' } }); g.path([[-WIDE, 11.1], [-WIDE, 14]], { w: 1.5, surface: 'setts' });
// Twenty-two steps from the walled garden to the living floor, and the rope that Elena spliced for them.
h.site.push({ type: 'stair', from: [-6.9, -4.45, LAWN], to: [-0.55, -4.45, 2.44], w: 1.1, style: 'stone', rail: { style: 'rope', side: 'left' }, color: RUBBLE } as never, { type: 'terrace', poly: [[-0.55, -5], [0.75, -5], [0.75, -3.84], [-0.55, -3.84]], y: 2.44, surface: 'flagstone', edge: { kind: 'rail', material: 'stone', rail: 'rope', railColor: '#ece6d8' } } as never);
h.site.push(part({ type: 'weathercock', at: [0, 5.2], bird: 'hen', rot: 135, h: 1.7, color: '#8a5a3c', west: '#74a896' } as never));
g.wall([[-12.76, -3.9], [-12.76, -13.76], [12.76, -13.76], [12.76, -3.6], [5.2, -3.6]], 1.25, { t: 0.45, color: RUBBLE, cap: CAP });

// The house stands where two lanes meet.
g.put('finger-post', [5.1, 12.1], 0, { w: 0.2, d: 0.2, arms: [{ text: 'THORNHAM 2', to: 84 }, { text: 'GANT 5', to: 262 }] });
// The lane side: a bench under the hatch, with the last loaf of the week in its bag for whoever forgot to come.
g.put('garden-bench', [1.12, 6.22], 0, { w: 1.35, d: 0.42, color: '#8b7a62' }); g.put('paper-bag', [1.5, 6.22], 20, { y: YARD + 0.46 });
// The yard: a pump, and iron on blocks. A church's cock waits there for its new tail, and every ladder lies.
g.put('hand-pump', [-7.05, 4.35], 270, { trough: true }); g.put('pallets', [-10.9, -1.2], 90, { n: 2, on: 'slates' }); g.put('pallets', [-10.9, 0.9], 90, { n: 1, on: 'nothing' });
h.site.push(part({ type: 'weathercock', at: [-10.9, 0.9], bird: 'cock', rot: 60, h: 0.5, y: YARD + 0.2, color: '#c79a3e' } as never));
g.put('ladder', [-6.85, -1.2], 90, { look: 'aluminium', pose: 'lying' }); g.put('wood-pile', [4.12, -0.6], 90, { w: 2.4, cover: true });
// The walled garden: grass that Mila will not touch, a rowan, a ladder to walk on over the grass, and from December a small birch.
g.tree('bare-apple', [-10.4, -7.2], 4.2); g.put('ladder', [-8.35, -5.75], 60, { look: 'ash', pose: 'lying', polished: 6 });
g.tree('birch', [10.9, -9], 1.9); g.put('flour-sacks', [10.75, -8.6], 0, { n: 1, w: 0.5, d: 0.4 }); g.put('garden-bench', [-1.5, -12.8], 0, { w: 1.6, color: '#8b7a62' }); g.put('outdoor-table', [-1.5, -11.95], 0, { w: 1.4, d: 0.7, color: '#8b7a62' });
g.kitchenGarden([5.6, -12.9, 11.2, -10.6]);
g.path([[-7.5, -5.6], [-5.6, -7.6], [-2.6, -9.6], [-1.5, -10.9]], { w: 0.75, surface: 'stepping' }); g.path([[-3, -9.4], [1.6, -10], [5.2, -11.7]], { w: 0.75, surface: 'stepping' });
// What a wall on a moor is for: apples trained along its sunny side, and something green at the foot of the others.
for (const [x0, x1] of [[-11.4, -3.2], [0.2, 5.2]] as const) h.site.push(part({ type: 'espalier', from: [x0, -13.24], to: [x1, -13.24], h: 1.3, shape: 'tiers', tree: 'apple', old: 0.6 } as never));
g.border([[-12.4, -4.05], [-8.6, -4.05]], 0.8, { mix: { kinds: ['fern', 'vinca', 'dry-grass'], weights: [3, 2, 2] } }); g.border([[12.45, -4.4], [12.45, -8.2]], 0.9, { mix: { kinds: ['bare-viburnum', 'artemisia', 'dry-grass', 'lavender'], weights: [2, 2, 3, 2] } }); g.put('wheelbarrow', [11.75, -11.9], 200);
// A windbreak beyond the bakehouse, clear of the flour delivery apron.
g.tree('conical', [8.7, 3.5], 6.8); g.tree('conical', [10.9, 5.6], 4.9); g.tree('conical', [6.8, 6], 3.4);
// Along the lane the plants lean on the terrace wall, out of the wind.
const moor = { kinds: ['lavender', 'artemisia', 'dry-grass', 'fescue', 'rosemary'], weights: [4, 3, 3, 2, 1] };
g.border([[4.5, 9.4], [-1.45, 9.4]], 0.7, { mix: moor }); g.border([[-3.3, 9.4], [-6.9, 9.4]], 0.7, { mix: moor }); g.border([[-11.1, 13.4], [-11.1, 6.4]], 0.8, { mix: moor });
// Aprons, frozen as stiff as boards since he hung them out at four.
g.put('washing-line', [4.2, -7.6], 0, { on: 'posts', washing: ['sheet', 'cloth', 'cloth', 'tee', 'cloth'], w: 5 });

// Places for the life ------------------------------------------------------------------------------------------
kitch.place('bread-hatch', hatch, { seen: 'N' }); kitch.place('bread-oven', oven, { y: 1.15, seen: 'S' }); kitch.place('blue-jar', jar, { seen: 'W' }); kitch.place('flour-bin', bin, { seen: 'N' }); kitch.place('bread-table', table3, { seen: 'W' }); kitch.place('slate', slate, { seen: 'N' });
kitch.place('prompt-lamp', lamp, { seen: 'W' }); kitch.place('brass-scales', scales, { seen: 'W' }); kitch.place('bread-peel', peel, { y: 1.6, seen: 'E' }); flour.place('flour-store', [-2.72, -2.7], { y: 0.7, seen: 'S' });
hall.place('rope-wall', ropes, { seen: 'S' }); hall.place('amos-rope', pail, { seen: 'E' }); hall.place('black-pram', pram, { seen: 'N' }); hall.place('harness', harness, { seen: 'E' }); hall.place('sandwich-tin', tin, { seen: 'S' }); wash.place('washroom', [-5.6, 2.6], { y: 1.2, seen: 'E' });
sofa.place('grey-sofa', couch, { seen: 'N' }); sofa.place('climbing-bookcase', cases, { y: 1.2, seen: 'N' }); sofa.place('companion-core', core, { seen: 'S' }); sofa.place('tape-box', tapes, { seen: 'N' }); sofa.place('crust-drum', drum, { seen: 'S' }); table.place('lemon-bowl', bowl, { seen: 'S' });
wc.place('wc', [-3, 4.5], { y: 1, seen: 'E' }); landing.place('landing', linen, { seen: 'S' }); bed.place('bedroom', big, { y: 0.7, seen: 'E' }); bed.place('blue-jar', jar3, { seen: 'E' }); bath3.place('bathroom', [-2.4, -0.8], { y: 0.6, seen: 'E' }); mila.place('low-bed', cot, { seen: 'E' });
desk4.place('weathercock-wall', hens, { seen: 'N' }); desk4.place('chimney-desk', slab, { seen: 'S' }); desk4.place('field-glasses', glasses, { seen: 'S' }); desk4.place('daybook', day, { seen: 'S' });
g.place('practice-ladder', [-8.35, -5.75], { y: 0.1, seen: 'E' }); g.place('weathercock', [0, 5.2], { y: 13.2, seen: 'S' }); g.place('gable-stair', [-3.6, -5], { y: 2.6, seen: 'N' }); g.place('birch', [10.9, -9], { y: 1.1, seen: 'W' });
void end; void mid; void roof;

export const newcrest = h.done();
