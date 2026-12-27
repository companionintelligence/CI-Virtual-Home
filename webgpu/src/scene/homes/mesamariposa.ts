import { at, bath, bed, coats, companionCore, desk, end, garden, home, kitchen, laundry, mid, pad, shelves, wardrobe, windowSeat } from './kit';

// A butterfly on dry table land, built in 1957 by a botanist: one long floor of banded earth under a roof that folds down to a valley and lifts at both ends.
// Under the valley the hall runs from two front doors to the terrace, and on to the ridge. East of it everybody is awake, west of it, behind felt, somebody sleeps. No step anywhere: a tortoise lives here.
const W = -15.2, E = 7.4, N = -4.2, S = 4.5, FOLD = (W + E) / 2;
/** Hall between the wings, the deep porch before both doors, and the glass room at the east end. */ const HW = -6.3, HE = -4.2, IN = 3, LIV = -1.4, GE = 12.7, GN = -1.3, GS = 3.2;
/** The sleepers: north rooms, passage, south rooms. */ const PN = -0.3, PS = 0.9, NOOK = -12.9;
/** The kitchen and what is cut out of it; the way from the hall past the toilet. */ const COOK = 0.1, COLD = -2.2, PAN = -1.6, LAU = 0.4, LINK = 1.3;
/** The way: gate, big door, hall, terrace, ridge on one line. */ const AXIS = -5.1;
const EARTH = '#bd7b32', BASE = '#a88a66', STEEL = '#6a3d2c', PINE = '#c99a63', PLUM = '#7a2f3f', LIME = '#aeb665', CLAY = '#a4513c', CREAM = '#efe4d2', SAND = '#d2b48c', FRAME = '#4a342a';

const lot = { w: 38, d: 34, street: 'S', ground: 'desert', context: 'desert' } as const;
const h = home({
  id: 'mesamariposa', name: 'Villa Mesa Mariposa', styleKey: 'modern', style: 'A butterfly: two wings of banded earth under a roof that lifts at both ends, with a second front door for a tortoise',
  people: [
    { id: 'meenakshi', name: 'Meenakshi', age: 45, does: 'translates patents from five in the morning', room: 'Dark bedroom' }, { id: 'ravi', name: 'Ravi', age: 47, does: 'telescope operator, sleeps by day', room: 'Dark bedroom' },
    { id: 'arjun', name: 'Arjun', age: 15, does: 'counts birds for the county atlas', room: "Arjun's room" }, { id: 'kavya', name: 'Kavya', age: 10, does: 'edits a weekly paper about a tortoise', room: "Kavya's room, editorial office below" },
  ],
  lot: {
    ...lot, land: {
      // The street, the house and the terrace lie on one level; north of the terrace the table falls to the wash.
      uneven: 0.05, heights: [[-19, 17, -0.02], [-5, 17, -0.02], [6, 17, -0.02], [19, 17, -0.02], [-19, 7, -0.05], [-5, 9, -0.03], [6, 8, -0.04], [19, 7, -0.06], [-19, -3, -0.35], [19, -3, -0.7], [-19, -8.5, -1.2], [0, -8.5, -1.3], [19, -8.5, -1.4], [-19, -17, -2.5], [19, -17, -2.65]],
      country: { kind: 'canyon', opens: 0, drop: 30, rise: 140, water: 'none', woods: 0.05, fields: 'none', rock: 'sandstone', settled: 'farms' },
      pads: [
        pad([W - 0.06, N - 0.06, E + 0.06, S + 3.2], -0.03, { soft: 1.6 }),
        { poly: [[-7, -8], [13.7, -8], [13.7, GN - 1], [15.2, GN - 1], [15.2, 4], [E, 4], [E, N], [-7, N]], y: -0.05, wall: { kind: 'dry-stone', color: BASE, cap: SAND, over: 0.45 } }, pad([14.4, -7.2, 18.8, -2.5], -0.62, { soft: 0.9 }),
        // Before the glass room the terrace runs out into the garden without a wall or a step, on the way to the five sticks. This is its edge, not one more terrace.
        pad([14.9, -1, 15.9, 4.3], -0.05, { soft: 1.3, graded: true }),
      ],
    },
  },
  because: {
    view: 'The wall toward the ridge holds 2,300 records, and no sun may reach them. The ridge belongs to the kitchen, the hall and the terrace.',
    'best-side': 'The hall ends in glass, and the green table has the better half. Pantry and laundry have it because they want to be cold.',
    'dark: Sleeping passage behind felt': 'It is meant to be dark: somebody sleeps here at noon.',
    'blank-wall: west front': 'No glass to the west: behind this wall somebody sleeps at noon, and wardrobes keep out the heat. The slats of the car shelter shade it.',
    'window-sizes': 'One family of steel boxes, each as large as what one does behind it.',
    'walls-too-high': 'The wall holds the terrace on one level with the hall, because a tortoise climbs no steps. It has a rail.',
    kitchen: 'The sideboard on the way to the pantry has the missing metre, and dough is rolled out on the green table.',
    'long: Shower for the children': 'A toilet, a basin and a shower behind one another, on the way to the light.',
  },
  number: 9,
  palette: { wall: EARTH, trim: STEEL, roof: '#8b8a84', accent: PLUM, door: PLUM, interior: CREAM, fittings: 'chrome', keep: ['wall', 'door', 'roof', 'trim'] },
  window: { w: 0.4, h: 1.7, sill: 0.6, grid: 'none', frame: FRAME, surround: { kind: 'box-reveal', color: STEEL } as never }, doors: { color: PINE, h: 2.1 },
});

const main = h.storey('l1', { name: 'Ground floor', outline: [[W, N, HW, S], [HW, N, LIV, IN], [LIV, N, E, S], { box: [E, GN, GE, GS], h: 2.75 }], ceiling: 2.5, knee: 2.5, floor: 'concrete', material: 'rammed-earth' as never });
for (const side of ['S', 'E'] as const) h.feature({ type: 'screen', level: 'l1', side, edge: side === 'S' ? GS : GE, at: side === 'S' ? (E + GE) / 2 + 0.1 : (GN + 1) / 2 - 0.1, w: side === 'S' ? GE - E - 0.3 : 2.3, y: 0, h: 2.6, style: 'slats', color: PINE, gap: 0.12 } as never);
const wing = (x0: number, x1: number, high: 'E' | 'W') => h.roof([x0, N, x1, S], { type: 'shed', high, ridge: 'z', pitch: 9, overhang: 1.4, rake: 1.4, finish: 'seam', color: '#8b8a84', trim: STEEL, soffit: PINE, spouts: 'basin', gutters: false, gableGlass: ['N'] } as never);
wing(W, FOLD, 'W'); wing(FOLD, E, 'E');
h.roof([E, GN, GE, GS], { type: 'flat', overhang: 0.55, parapet: 0, trim: STEEL, soffit: PINE } as never);

// Rooms --------------------------------------------------------------------------------------------------------
const BOARDS = { ceiling: { kind: 'vault', rise: 2, color: PINE } } as const, TILES = { kind: 'terracotta', color: '#b5714f' } as const, WET = { kind: 'hex-tile', color: '#c9c4b4' } as const;
const hall = main.room('Hall with two front doors', [HW, N, HE, IN], { ...BOARDS, use: 'hall', floor: TILES } as never);
const cook = main.room('Kitchen with the green table', [LAU, N, E, COOK], { ...BOARDS, fixtures: { ceiling: 'none' }, use: 'kitchen-dining', for: ['meenakshi', 'ravi', 'arjun', 'kavya'], floor: TILES } as never);
const arm = main.room('Way past the pantry', [HE, COLD, LAU, COOK], { ...BOARDS, use: 'hall', floor: TILES } as never);
const cold = main.room('Cold pantry', [HE, N, PAN, COLD], { ...BOARDS, fixtures: { ceiling: 'none' }, for: ['kavya', 'arjun'], floor: 'stone', walls: { kind: 'limewash', color: '#e6dccb' } } as never), wash = main.room('Laundry', [PAN, N, LAU, COLD], { ...BOARDS, use: 'laundry', floor: TILES } as never);
const living = main.room('Living room with the records', [LIV, COOK, E, S], { ...BOARDS, use: 'living', for: ['ravi', 'kavya', 'arjun', 'meenakshi'], walls: { kind: 'plaster', color: CLAY } } as never), link = main.room('Way to the records', [HE, COOK, LIV, LINK], { ...BOARDS, use: 'hall', floor: TILES, walls: { kind: 'plaster', color: CLAY } } as never);
const wc = main.room('Toilet off the hall', [HE, LINK, LIV, IN], { ...BOARDS, use: 'powder', floor: WET, walls: { kind: 'tile', color: '#9db39a' } } as never);
const glass = main.room('Conservatory with the long table', [E, GN, GE, GS], { use: 'study', for: ['meenakshi'], floor: { kind: 'pavers', color: '#b79a7c' }, ceiling: { kind: 'timber', color: PINE } } as never);
const passage = main.room('Sleeping passage behind felt', [NOOK, PN, HW, PS], { ...BOARDS, use: 'hall', floor: { kind: 'carpet', color: '#6f6a66' }, walls: { kind: 'paint', color: '#8d8782' } } as never);
const DUSK = { kind: 'paint', color: '#4d4a57' } as const, SOFT = { kind: 'carpet', color: '#5e5a60' } as const;
const dark = main.room('Dark bedroom', [W, PS, -10.2, S], { ...BOARDS, fixtures: { ceiling: 'none' }, use: 'bed-primary', for: ['ravi', 'meenakshi'], floor: SOFT, walls: DUSK } as never), nook = main.room('Dark bedroom, wardrobes', [W, PN, NOOK, PS], { ...BOARDS, fixtures: { ceiling: 'none' }, floor: SOFT, walls: DUSK } as never);
const kavya = main.room("Kavya's room, editorial office below", [-10.2, PS, HW, S], { ...BOARDS, use: 'bed-kid', for: ['kavya'], walls: { kind: 'paint', color: '#e9d9a8' } } as never), arjun = main.room("Arjun's room", [W, N, -11.5, PN], { ...BOARDS, use: 'bed-kid', for: ['arjun'], walls: { kind: 'paint', color: '#aab39c' } } as never);
const tub = main.room('Bathroom', [-11.5, N, -9.45, PN], { ...BOARDS, use: 'bath', floor: WET, walls: { kind: 'tile', color: '#d9d5c6' } } as never), shower = main.room('Shower for the children', [-9.45, N, -7.6, PN], { ...BOARDS, use: 'bath', floor: WET, walls: { kind: 'tile', color: '#c9b27f' } } as never);
const store = main.room('Store', [-7.6, N, HW, PN], BOARDS as never);

// Ways ---------------------------------------------------------------------------------------------------------
const front = hall.frontDoor('S', at(AXIS), { leaf: 'glazed', w: 1, h: 2.2, color: PLUM });
const back = hall.outside('N', mid(), { type: 'slider', w: 1.8, h: 2.35, frame: FRAME });
hall.door(arm, at(-1.1), { style: 'cased', w: 1.3, h: 2.3 }); hall.door(link, at(0.7), { style: 'cased', w: 1, h: 2.3 }); hall.door(wc, end(0.25), { w: 0.8 });
const felt = hall.door(passage, at(0.3), { w: 0.95, color: '#77736f', padded: true }); hall.door(store, at(-2.6), { w: 0.8 });
arm.open(cook); living.open(link); dark.open(nook);
cold.door(arm, end(0.35), { w: 0.8 }); wash.door(arm, at(-0.3), { w: 0.8 });
living.door(arm, at(-0.5), { style: 'cased', w: 1.4, h: 2.3 }); glass.door(cook, 0.25, { style: 'glazed', w: 0.95, color: FRAME }); glass.door(living, at(1.2), { style: 'double', w: 1.4, color: FRAME });
passage.door(arjun, 0.15, { w: 0.8 }); passage.door(tub, at(-10.4), { w: 0.8 }); passage.door(shower, at(-8.2), { w: 0.76 }); passage.door(kavya, at(-9.3), { w: 0.8 }); passage.door(dark, at(-12.25), { w: 0.85 });
const terraceDoor = cook.outside('N', end(0.25), { leaf: 'glazed', w: 1.1, h: 2.3, color: FRAME });
const ajar = glass.outside('E', at(1.6), { leaf: 'glazed', w: 0.95, h: 2.3, color: FRAME });
void front; void back; void felt; void terraceDoor; void ajar;

// Windows ------------------------------------------------------------------------------------------------------
const SMALL_ONE = { w: 0.8, h: 0.8 } as const;
const sun = cook.window('E', at(-2.75), { w: 2, h: 2.1, sill: 0.3 }), sink = cook.window('N', at(2.9), { w: 2.2, h: 1.25, sill: 1.05 });
const wide = [at(0.6), at(5.4)].map((w) => living.window('S', w, { w: 2.2, h: 1.7, sill: 0.45 }));
wash.window('N', mid(), { ...SMALL_ONE, sill: 1.45 }); wc.window('S', at(-2.4), { w: 0.5, h: 1.7, sill: 0.5 }); tub.window('N', mid(), { ...SMALL_ONE, sill: 1.45 });
const perch = arjun.window('N', at(-13.4), { w: 2.2, h: 1.7, sill: 0.5 }); kavya.window('S', at(-8.4), { w: 1.6, h: 1.7, sill: 0.3 }); kavya.window('E', at(3.75), { ...SMALL_ONE, sill: 0.35 });
living.window('E', at(3.84), { w: 0.5, h: 1.7, sill: 0.45 }); dark.window('S', at(-12.6), { w: 1.6, h: 1.7, sill: 0.5, blinds: { drop: 1, color: '#17161a' } });
// Glass from wall to wall over a low wall of earth.
const PANE = { type: 'glass', surround: undefined as never } as const;
glass.group('N', mid(), 4, { ...PANE, w: 1.2, h: 1.78, sill: 0.77, gap: 0.06 }); glass.group('S', mid(), 4, { ...PANE, w: 1.2, h: 1.78, sill: 0.77, gap: 0.06 }); glass.window('E', at(-0.1), { ...PANE, w: 1.95, h: 1.78, sill: 0.77 }); glass.window('E', at(2.66), { ...PANE, w: 0.75, h: 1.78, sill: 0.77 });

// Hall ---------------------------------------------------------------------------------------------------------
const LAMP = 'wall-sconce', SMALL = -5.88;
const [bench] = coats(hall, 'W', at(1.78), { w: 1.08, wears: ['puffer', 'raincoat', 'denim', 'small fleece', 'hat', 'bag'] });
hall.hang('W', at(2.6), LAMP, 1.8); hall.hang('E', at(-3), LAMP, 1.7); hall.put('door-mat', [AXIS + 0.1, IN - 0.5]); hall.hang('E', at(1.57), 'pin-board', 1.4, { w: 0.6 }); const nine = hall.hang('S', at(SMALL), 'tortoise-door', 0);
const box = hall.put('small-box', [-5.95, 2.5], 90, { color: '#b3261e', y: 0 }); hall.hang('W', at(-1.4), 'framed-print', 1.6, { w: 0.6, h: 0.8, artStyle: 'botanical' }); const posters = hall.by('W', at(1.01), 'run-posters', { w: 0.4, h: 0.52 });
hall.by('W', at(-1.4), 'shoe-line', { w: 0.8, pairs: ['boots', 'plimsolls', 'trainers'] });

// Kitchen: the green table with two and a half metres clear at each end ------------------------------------------
const kit = kitchen(cook, { walls: [{ side: 'N', units: 'fridge . sink dish . hob . .', to: 5.75 }], color: LIME, top: 'terrazzo', uppers: 'none' });
const TT = [3.6, -1.6] as const, green = cook.put('tennis-table', [...TT], 0);
for (const x of [2.7, 4.2]) cook.over([x, TT[1]], 'enamel-lamp', { drop: 1.3, color: '#2f5f45' });
cook.hang('W', at(-2.85), 'wall-clock', 1.85); for (const [x, w, h1, artStyle] of [[1.5, 0.5, 0.7, 'botanical'], [2.3, 0.5, 0.7, 'botanical'], [3.1, 0.5, 0.7, 'botanical'], [5.3, 1.2, 0.8, 'landscape']] as const) cook.hang('S', at(x), 'framed-print', 1.55, { w, h: h1, artStyle }); const toast = cook.on(green, 'toast-rack', 0, 0, { turn: 90 }), bat = cook.hang('E', at(-1.43), 'bat-on-nail', 1.35);
for (const [x, rot] of [[TT[0] + 1.7, 270], [TT[0] - 1.7, 90]] as const) for (const z of [-0.36, 0.4]) cook.put('shell-chair', [x, TT[1] + z], rot, { color: '#d8a03a' });
// Whoever waits here plays the winner, and whoever comes to tea on the second Sunday finds two places more.
cook.by('S', at(3.6), 'bench', { w: 2.3, d: 0.32, h: 0.44, color: PINE }); cook.on(green, 'named-mugs', 0.86, -0.38, { w: 0.2, text: ['Kavya', 'Arjun'] }); cook.on(green, 'open-book', -0.95, 0.34);
const board = arm.by('S', at(-2.9), 'sideboard', { w: 1.8, d: 0.42 }); arm.on(board, 'bread-bin', -0.5); arm.on(board, 'table-lamp', 0.6); arm.hang('S', at(-2.9), 'task-board', 1.35); arm.by('N', at(-1.05), 'bentwood-chair'); arm.hang('N', at(-1.05), LAMP, 1.85);
const winter = cold.by('N', at(-3.5), 'pantry-shelves', { w: 1.22, h: 2.05, d: 0.36, boards: ['jars', 'tins', 'baskets', 'sacks', 'empty'], text: ['Lentils and rice', 'Beans, tomatoes', 'Apples, Fenn', 'Potatoes', 'Sleeping, please'] }); cold.by('N', at(-2.26), 'pantry-shelves', { w: 1.2, h: 2.05, d: 0.36, boards: ['packets', 'jars', 'bottles', 'mixed', 'sacks'] });
const crate = cold.on(winter, 'crate', -0.24, 0.02, { y: 0.1, w: 0.6, h: 0.27, d: 0.36, color: '#b08b5a' }); cold.hang('W', at(-3.4), 'barometer', 1.2, { look: 'banjo', w: 0.2, h: 0.6 }); cold.by('E', at(-3.4), 'crate', { n: 2 }); cold.hang('E', at(-3.4), LAMP, 1.8); laundry(wash, 'N', end(0.12), { dryer: false, shelf: false }); wash.hang('E', at(-3.1), LAMP, 1.8); wash.put('washing-line', [PAN + 0.28, (N + COLD) / 2], 90, { w: COLD - N - 0.16, on: 'walls', washing: ['sheet', 'pillowcase', 'sheet', 'socks'], colors: ['#33343c', '#4b3a46', '#2b3440'] }); wash.hang('E', at(-2.7), 'plain-shelf', 1.45, { w: 0.7 });

// Living room: the wall of records, and what plays them --------------------------------------------------------
const CARDS = ['15:00', '16:30', '21:00', 'after rain', '4:00', 'thin cloud'], records = living.by('N', at(1.98), 'record-wall', { w: 2.05, h: 2.27, cards: CARDS }); living.by('N', at(5.72), 'record-wall', { w: 1.45, h: 2.27, cards: CARDS.slice(2) });
const hifi = living.by('N', at(4), 'media-credenza', { w: 1.8 }), core = companionCore(living, hifi, { side: -0.6 }), player = living.on(hifi, 'record-player', 0.05); living.on(hifi, 'fern', 0.66); living.hang('N', at(4), 'sign', 1.42, { w: 0.62, h: 0.3, look: 'slate', text: 'Open from three.\nClosed for clouds.' });
const sofa = living.by('S', at(3), 'mid-century-sofa', { w: 2.4, color: '#5c6b4a' }); living.put('patterned-rug', [3.3, 2.7], 0, { w: 3.2, d: 1.9, color: '#8f3f30' }); const low = living.put('round-coffee-table', [3.1, 2.75], 0, { r: 0.42 }), single = living.on(low, 'record-sleeves', 0, 0, { turn: 20 });
living.put('lounge-chair', [0.3, 3.3], 60, { color: '#b9863c' }); living.put('lounge-chair', [5.5, 3.2], 300, { color: '#b9863c' }); living.beside(sofa, 0.12, 'floor-lamp'); living.put('rubber-plant', [6.9, 4]); living.hang('W', at(3.7), LAMP, 1.7); living.hang('E', at(2.75), 'framed-print', 1.5, { w: 0.8, h: 0.6, artStyle: 'map' });
link.hang('S', at(-3), LAMP, 1.8); for (const [u, motif] of [[-3.75, 'sunburst'], [-3.35, 'geometric'], [-2.25, 'line'], [-1.85, 'abstract']] as const) link.hang('S', at(u), 'framed-print', 1.42, { w: 0.34, h: 0.34, artStyle: motif, frame: '#1b1a1e' }); link.put('runner-rug', [(HE + LIV) / 2, (COOK + LINK) / 2], 90, { w: 0.65, d: 2.2, color: '#8f3f30' });

// Conservatory: four metres of table before black glass, and dictionaries round the chair like chimneys ---------------
const long = glass.by('N', at(10.4), 'trestle-table', { w: 4, d: 0.85, gap: 0.08, color: '#9a6a3e' }); glass.put('task-chair', [10.5, 0.3], 180); glass.on(long, 'desk-lamp', 0.75); glass.on(long, 'laptop', 0.1); for (const u of [-1.7, -1.2, -0.75]) glass.on(long, 'typed-page', u);
const towers = [[9.55, 0.5, 0.9, 'saucer'], [9.45, 1, 0.72, 'nothing'], [11.4, 0.55, 0.95, 'nothing'], [11.5, 1.05, 0.8, 'nothing'], [10.4, 1.5, 0.5, 'cushion']].map(([x, z, h1, top]) => glass.put('book-tower', [x as number, z as number], (x as number) * 40, { h: h1, top }));
const claim = glass.put('lever-pushchair', [11.25, 2.1], 235);
glass.put('olive-tree-pot', [7.94, 2.7]); glass.put('rattan-armchair', [9.9, 2.6], 165); glass.put('floor-lamp', [9.1, 2.85]);

/** The tray between two basins does not fit; each has its own shelf. */ const tidy = (set: ReturnType<typeof bath>): void => { const { things } = set[0]!.room, i = things.findIndex((t) => t.item.type === 'vanity-set'); if (i >= 0) things.splice(i, 1); };
// West of the felt: a green lamp over the door says that somebody sleeps ------------------------------------------
passage.hang('S', at(-10.8), LAMP, 1.7); hall.hang('W', at(0.3), LAMP, 2.15, { color: '#3f7a4c' });
passage.put('runner-rug', [-9.75, (PN + PS) / 2], 90, { w: 0.66, d: 5.4, color: '#4a3f52' }); passage.hang('N', at(-9.28), 'on-hooks', 0.84, { wears: ['robe'], colors: ['#5b3a34'], w: 0.42 }); passage.by('S', at(-7.55), 'shoe-line', { w: 0.8, pairs: ['slippers', 'slippers', 'slippers'] });
for (const [u, artStyle] of [[-8.25, 'orbital'], [-7.55, 'story-moon'], [-6.85, 'colourfield']] as const) passage.hang('S', at(u), 'framed-print', 1.35, { w: 0.42, h: 0.54, artStyle, frame: '#1b1a1e' }); passage.hang('S', at(-11.4), 'sign', 1.42, { look: 'slate', w: 0.4, h: 0.26, text: 'Asleep until\nhalf past two' });
// What two people drop who go to bed at opposite ends of the same night.
nook.hang('N', at(-13.65), 'on-hooks', 0.84, { wears: ['jacket', 'work-jacket'], colors: ['#2f3646', '#7c6a4c'], w: 0.86 }); nook.by('N', at(-13.65), 'shoe-line', { w: 0.8, pairs: ['boots', 'trainers', 'loafers'] }); nook.by('E', at(0.62), 'laundry-sack'); nook.hang('E', at(0.1), LAMP, 1.7);
bath(wc, { with: ['toilet', 'basin'] }); wc.hang('N', at(-3.35), 'card-rack', 0.95, { look: 'wood', w: 0.46, h: 0.66, columns: 2, n: 5, title: 'Back issues' }); wc.hang('E', at(2.2), LAMP, 1.8); tidy(bath(tub, { with: ['double', 'toilet', 'bath'] })); bath(shower, { with: ['toilet', 'basin', 'shower'] });
// Two people wash here who are never without a pencil.
const ledge = shower.hang('W', at(-2.2), 'plain-shelf', 1.25, { w: 0.62 }); shower.on(ledge, 'pencil-jars', -0.04, 0, { w: 0.46, n: 4, text: ['B', 'HB', '2H', '3H'] }); shower.hang('W', at(-2.2), 'child-drawings', 1.55, { w: 0.7, h: 0.4, names: ['sun', 'cat'] }); tub.hang('E', at(-1.7), 'on-hooks', 0.9, { wears: ['robe'], colors: ['#3f5a66'], w: 0.42 });
bed(dark, 'E', at(2.7), 'upholstered-bed', { w: 1.8, color: '#6f5a52' }); wardrobe(dark, 'W', 0.1, 3.2);
// Around one o'clock three holes in the blind draw the sun on the boards, three times.
dark.over([-12.55, 2.2], 'pinhole-suns', { ground: PINE, rise: -Math.tan(9 * Math.PI / 180) }); dark.hang('E', at(2.7), 'framed-print', 1.45, { w: 1.2, h: 0.7, artStyle: 'orbital', frame: '#1b1a1e' }); const foot = dark.put('bench', [-12.74, 2.7], 90, { w: 1.3, d: 0.36, h: 0.44, color: '#3b3238' }); dark.on(foot, 'bag', -0.3); dark.on(foot, 'towel-stack', 0.36, 0, { color: '#e8e4da' }); dark.hang('N', at(-10.72), 'framed-print', 1.4, { w: 0.5, h: 0.7, artStyle: 'story-moon', frame: '#1b1a1e' });
// The office lies under the bunk; from the cushion at the low window beside it one sees who comes to which door.
const bunk = kavya.by('E', at(2.12), 'loft-bed', {}), type = kavya.on(bunk, 'portable-typewriter', 0, -0.68, { y: 0.745 }), line = kavya.hang('W', at(2.66), 'page-line', 1.42, { d: 1.75 });
kavya.put('wood-stool', [-7.72, 2.12], 90, { h: 0.45 }, bunk.group); kavya.put('floor-cushion', [-6.85, 3.75], 270, { color: '#c4573a' }); kavya.by('W', at(2.25), 'easel'); wardrobe(kavya, 'W', at(3.75), 1.2, { h: 2.1 }); kavya.put('circular-rug', [-8.6, 3.2], 0, { r: 0.75 });
const seat = windowSeat(arjun, perch)!, comb = arjun.on(seat, 'comb-and-feather', 0.72, 0.02), glasses = arjun.on(seat, 'field-glasses', 0.3, 0.02, { look: 'black' }), books = arjun.by('W', at(-3.7), 'nightstand'), black = arjun.on(books, 'volumes', 0, 0, { n: 6, w: 0.3, back: '#17181a' }); arjun.by('W', end(0.05), 'single-bed', {}); const bird = desk(arjun, 'E', at(-3.3), { w: 1.2, set: 'paper' }); wardrobe(arjun, 'E', at(-1.95), 1.2, { h: 2.1 }); arjun.hang('W', at(-1.45), 'notice-board', 1.25, { w: 1.3, h: 0.85, holds: ['photo:animal', 'drawing:fern', 'card:14 species before seven', 'note:Wind from the west', 'postcard:landscape', 'ticket:County museum', 'photo:botanical-branch'] });
shelves(store, 'W', at(-2.7), 2, { type: 'open-shelving' }); store.hang('E', at(-1.25), LAMP, 1.8); store.by('S', at(-6.62), 'ladder', { look: 'aluminium', h: 2.2 }); store.by('W', at(-1.05), 'moving-boxes', { w: 0.95, n: 3, text: 'From the flat' }); store.by('N', at(-6.72), 'vacuum');

// Garden -------------------------------------------------------------------------------------------------------
// The way, the doors, the terrace and the ridge lie on one line. Before the warm wall the gravel of the botanist, with paths as wide as a tortoise.
const g = garden(h), WALL = 16.45, FOOT = -11.4;
g.way({ w: 1.4, surface: 'flagstone' });
for (const path of [[[-13.2, WALL], [AXIS - 0.95, WALL]], [[AXIS + 0.95, WALL], [18.6, WALL]]] as [number, number][][]) h.site.push({ type: 'garden-wall', path, h: 0.95, t: 0.33, material: 'earth', color: EARTH, coping: 'none' } as never);
g.put('sign', [AXIS + 1.75, WALL + 0.18], 0, { y: -0.97, w: 0.62, h: 0.36, look: 'board', text: 'Please shut the gate\nBitte das Tor zu\nMon o shimete kudasai' });
g.put('tortoise-door', [SMALL, IN + 0.33], 0, { y: 0 });
h.site.push({ type: 'gate', at: [AXIS, WALL], rot: 0, kind: 'boarded', w: 1.66, h: 1.08, double: true, ajar: 78, posts: 'wood', color: PINE } as never);
const PATHS: [number, number][][] = [[[AXIS - 0.8, 6.1], [-8.6, 6.4], [-10.6, 7.4], [-12.6, 7]], [[AXIS + 0.8, 7], [-1.6, 7.6], [2, 6.9], [6, 7.6], [10.4, 6.6], [16.9, 5.4], [17.1, 1]]];
for (const path of PATHS) g.path(path, { w: 0.55, surface: 'gravel' });
g.bed([-13.6, 7.9, -6.6, 10.6], { mix: 'desert' }); g.bed([-3.4, 8.4, 4.6, 11.2], { mix: 'desert' }); g.bed([6.4, 8.2, 12.8, 10.6], { mix: 'desert' }); g.bed([0, 5.1, 6.8, 6.2], { mix: 'desert' }); g.bed([-14.6, 5.1, -7.2, 5.9], { mix: 'desert' });
for (const [x, z, w, n] of [[-10, 7.75, 5, 7], [0.5, 8.25, 6, 9], [9.4, 8.05, 5, 7], [3.4, 6.3, 5.6, 8], [-10.6, 5.95, 5, 6]] as const) g.put('zinc-labels', [x, z], 0, { w, d: 0.12, n });
for (const p of [[-9, 6.95], [3.9, 7.75], [12.4, 6.7]] as const) g.put('stone-basin', p);
g.terrace([-6.65, -7.65, 13.35, N - 0.35], { surface: 'stone' }); g.terrace([E + 0.35, N - 0.35, 13.35, GN - 0.35], { surface: 'stone' }); g.terrace([GE + 0.35, GN - 0.35, 14.85, 3.65], { surface: 'stone' });
g.steps([AXIS, FOOT], 'S', 9, { w: 1.5 }); g.path([[AXIS, FOOT - 0.2], [-3.4, -13.2], [1.6, -14.2]], { w: 0.9, surface: 'gravel' });
g.put('garden-bench', [1, -7.35], 0, { w: 1.8 }); g.put('garden-bench', [3.2, -7.35], 0, { w: 1.8 }); g.put('outdoor-table', [9.6, -5.9]); for (const [x, z, rot] of [[9.1, -6.65, 0], [10.1, -6.65, 0], [9.1, -5.15, 180], [10.1, -5.15, 180]] as const) g.put('bentwood-chair', [x, z], rot);
g.put('low-umbrella', [2.4, -12.4], 180); g.put('pool', [16.7, -4.6], 0, { shape: 'round', w: 3.5, d: 3.5 });
g.put('five-sticks', [16.6, 2.4]); g.tree('olive', [16.7, 0.2], 2.6);
// The agave that has begun to send up its stalk, and the hole that nobody dug on purpose: both are in the botanist's list, the second one as what it is.
const AGAVE = [-2.2, -9.3] as const, BURROW = [-9.4, 9.3] as const; g.tree('agave-bloom', AGAVE, 5); g.put('burrow', BURROW, 20, { w: 1.3, h: 0.33 }); g.put('zinc-labels', [BURROW[0] + 0.75, BURROW[1] + 0.55], 10, { n: 1, w: 0.09, d: 0.05, text: ['Not planted\nwas here before me'] });
g.bed([-12.6, -8.4, -8.6, -5.6], { mix: 'desert' }); g.bed([4.6, -12.3, 11.8, -10.2], { mix: 'desert' }); g.path([[1.6, -14.2], [7.6, -13], [14.2, -9.6], [16.7, -7.4]], { w: 0.7, surface: 'gravel' });
g.drive([-18.6, 9, -14, 17], { surface: 'gravel', car: '#6c7f86' }); h.site.push({ type: 'canopy', at: [-16.3, 11.6], w: 4.4, d: 5.4, h: 2.35, roof: 'flat', posts: 'both', post: 'steel', color: STEEL, finish: 'slats', roofColor: PINE } as never);
g.put('washing-line', [-17.3, 0.6], 90, { w: 3.4 }); g.path([[-16.3, 8.9], [-17, 5.2], [-16.4, 2.6]], { w: 0.9, surface: 'gravel' });
g.bicycles([-16.4, 7.4], 3, 90); g.bins([-14.9, 7.3], 2, 180);

// Where the scenes of the life can happen and be seen --------------------------------------------------------------
hall.place('tortoise-door', nine, { y: 0.25, seen: 'N' }); if (bench) hall.place('down-coat', bench, { y: 1.4, seen: 'E' }); hall.place('correction-box', box, { y: 0.15, seen: 'E' }); hall.place('wet-posters', posters, { y: 0.4, seen: 'E' });
cook.place('green-table', green, { y: 0.78, seen: 'S' }); cook.place('toast-rack', toast, { y: 0.85, seen: 'W' }); cook.place('tennis-bat', bat, { y: 1.5, seen: 'W' }); cold.place('sleeping-crate', crate, { y: 0.35, seen: 'S' });
living.place('record-wall', records, { y: 1.3, seen: 'S' }); living.place('record-player', player, { y: 0.85, seen: 'S' }); living.place('scratched-single', single, { y: 0.45, seen: 'E' }); living.place('companion-core', core, { y: 0.85, seen: 'S' }); living.place('deed-folder', hifi, { y: 0.45, seen: 'S' });
glass.place('long-table', long, { y: 0.8, seen: 'S' }); glass.place('dictionary-towers', towers[0]!, { y: 0.7, seen: 'S' }); glass.place('pushchair', claim, { y: 0.6, seen: 'W' });
passage.place('felt-door', [HW + 0.02, 0.3], { y: 1.3, seen: 'W' }); dark.place('pinhole-blind', [-12.6, S - 0.15], { y: 1.5, seen: 'N' });
arjun.place('black-books', black, { y: 0.7, seen: 'E' }); arjun.place('new-comb', comb, { y: 0.55, seen: 'S' }); kavya.place('blue-typewriter', type, { y: 0.85, seen: 'W' }); kavya.place('page-line', line, { y: 1.5, seen: 'N' });
const yard = (name: string, box: [number, number, number, number]) => main.room(name, box, { use: 'outdoor', for: ['kavya', 'arjun', 'ravi', 'meenakshi'] } as never);
const dry = yard('Dry garden of the botanist', [-14.8, 5, 13, 12.4]), quiet = yard('Terrace and the slope to the wash', [-6.6, -15, 13.3, -4.8]), fig = yard('Round the five sticks', [15, -1.4, 18.4, 4]);
dry.place('zinc-labels', [0.5, 8.25], { y: 0.3, seen: 'S' }); dry.place('stone-basins', [3.9, 7.75], { y: 0.1, seen: 'S' }); dry.place('burrow', BURROW, { y: 0.25, seen: 'S' });
quiet.place('grey-agave', AGAVE, { y: -0.5, seen: 'N' }); quiet.place('green-umbrella', [2.4, -12.4], { y: -0.9, seen: 'N' }); fig.place('fig-tree', [16.65, 1.6], { y: 0.5, seen: 'S' });
void kit; void sun; void sink; void wide; void bird; void glasses;
export const mesamariposa = h.done();
