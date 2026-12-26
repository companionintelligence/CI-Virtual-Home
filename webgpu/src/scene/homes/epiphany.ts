import { at, bath, bed, coats, companionCore, desk, dining, end, garden, home, kitchen, laundry, mid, pad, shelves, slope, wardrobe } from './kit';

// The parish hall of the Epiphany, 1904: one long brick room on buttresses, its gable to the street, and in the gable a round hole where the clock had been. The sun walks through it across a white wall.
// Six bays of BAY. The southern three stay a hall, open to the roof; the northern three have two floors: below kitchen and Yasmin, above, behind two doors, somebody who sleeps at noon.
const BAY = 2.7, W = 0, E = 8.4, S = 9, N = S - 6 * BAY, MID = (W + E) / 2;
const bay = (n: number): number => S - (n - 0.5) * BAY, pier = (n: number): number => S - n * BAY;
/** Between the white room and what lies behind it, on both floors. */ const M = pier(3);
/** The lean-to on the west side, and the garage beside it, once the bicycle shed of the Sunday school. */ const L = -2.6, G = -8.5, BACK = -6.3, FRONT = 0.9;
/** Stair and back passage. */ const STAIR = -1, WAY = -2.2, FOOT = 3.2, K = 4.9, Y = 4;
/** Upstairs: before the gallery, and between bed and bath. */ const LAND = -1.75, BED = 4.55, TUB = -4.2;
const BRICK = '#6a2c2a', STONE = '#cfc4ae', TILE = '#5a4334', /** Flat tiles of fired clay. */ CLAY = '#8e4a33', BLUE = '#a9c6d6', WHITE = '#f3f1ea', OAK = '#6d5337', CORK = '#9a8262';

const lot = { w: 28, d: 34, street: 'S', ground: 'lawn', context: 'suburb' } as const;
const h = home({
  id: 'epiphany', name: 'Epiphany', styleKey: 'craftsman', style: 'A brick parish hall with a round hole where its clock had been, and the sun walks through it across a white wall',
  people: [
    { id: 'dalia', name: 'Dalia', age: 46, does: 'air traffic controller, sleeps by day after nights', room: 'Quiet bedroom' }, { id: 'samir', name: 'Samir', age: 48, does: 'keeps nine public clocks, mends clocks in the garage', room: 'Quiet bedroom' },
    { id: 'yasmin', name: 'Yasmin', age: 20, does: 'studies hydrology', room: "Yasmin's room" },
  ],
  lot: {
    ...lot, land: {
      ...slope(lot, [-0.9, -0.75, -0.05, 1.25], { house: [N, S + 2.5] }), country: { kind: 'rolling', opens: 180, drop: 25, rise: 45, woods: 0.3, fields: 'hedged', settled: 'town' },
      pads: [
        pad([G - 0.4, BACK - 0.4, W, FRONT + 0.4], -0.06), pad([W - 0.4, N - 0.4, E + 0.4, S + 0.2], -0.06),
        pad([-3, S + 0.2, 11.6, 16.4], -0.88), pad([W, -10.4, 9.6, N], -0.04, { wall: { kind: 'brick', color: BRICK, cap: STONE } }), pad([G, FRONT, L, 4.6], -0.04), pad([-9.4, -16.6, 13.4, -10.7], 1.2, { wall: { kind: 'dry-stone' } }),
      ],
    },
  },
  palette: { wall: BRICK, trim: STONE, roof: TILE, accent: BLUE, door: BLUE, interior: WHITE, fittings: 'china', keep: ['wall', 'door', 'roof', 'trim'] },
  window: { w: 0.7, h: 2.6, sill: 0.45, grid: '2x4', frame: OAK, surround: { kind: 'stone', color: STONE } }, doors: { color: '#e9e6dc', h: 2.1 }, joinery: '#e6e2d6',
  because: {
    'blank-wall: west front': 'The nine clocks hang on the inside of it, and the sun of the morning needs a white wall to walk across.',
    view: 'The hall looks at the valley through the round window, high over the heads: the light comes in and the street does not.', 'sofa-view': 'The table stands in the light from the side; what it looks at is the wall with the clocks.',
    crossing: 'The hall was built for two hundred; three people and a table for eight leave it wide enough to cross.', long: 'It is a gallery along the hall and takes its breadth from the air before it.', stair: 'The stair ends at the rail, beside the desk, where one sees who has come in.',
    'wall-view': 'The garden lies behind the wall at the height of her eyes; the rain gauge stands in the middle of the picture.', 'sink-window': 'Over the low wall of the well one looks up into the lime tree and the beds.',
  },
});

const ground = h.storey('l1', { name: 'Hall', outline: [[W, N, E, S], { box: [MID - 1.5, S, MID + 1.5, S + 2.5], h: 2.6 }, { box: [G, BACK, W, FRONT], h: 2.7 }], ceiling: 3.1, floor: 'oak', trimColor: '#efece2', material: 'brick', plinth: { h: 0.5, material: 'stone', color: STONE } });
const upper = h.storey('l2', { name: 'Gallery', over: ground, outline: [[W, N, E, S]], knee: 2, ceiling: 2.6, trimColor: '#efece2', floor: 'oak', material: 'brick' });
h.roof(upper, { type: 'gable', ridge: 'z', pitch: 52, finish: 'shingle', color: CLAY, overhang: 0.2, gableWindow: false });
h.roof([MID - 1.5, S, MID + 1.5, S + 2.5], { from: ground, type: 'gable', ridge: 'z', pitch: 38, finish: 'shingle', color: CLAY, overhang: 0.15 });
h.roof([G, BACK, W, FRONT], { from: ground, type: 'shed', high: 'E', pitch: 9, finish: 'seam', color: TILE, overhang: 0.2, skylights: [{ at: [-1.3, -1.65], w: 0.8, d: 0.8 }] });
for (const side of ['E', 'W'] as const) h.feature({ type: 'buttresses', level: 'l1', side, at: (side === 'E' ? [0, 1, 2, 3, 4, 5, 6] : [0, 1, 2, 6]).map((n) => pier(n) + (n === 0 ? -0.06 : n === 6 ? 0.06 : 0)), h: 4.5, cap: '#b9ae98' });

// Rooms --------------------------------------------------------------------------------------------------------
const porch = ground.room('Porch', [MID - 1.5, S, MID + 1.5, S + 2.5], { use: 'foyer', floor: 'slate' });
const white = ground.room('White room with the clocks', [W, M, E, S], { use: 'living', for: ['dalia', 'samir', 'yasmin'], ceiling: { kind: 'double' }, walls: { kind: 'paint', color: WHITE }, fixtures: { ceiling: 'none' } });
const table = ground.room('Kitchen', [K, WAY, E, M], { use: 'kitchen-dining', for: ['dalia'], floor: { kind: 'checker', color: '#e8e4d8', color2: '#8f8a80' }, walls: { kind: 'tile', color: '#eef0ea' } });
const cook = ground.room('Kitchen, garden side', [Y, N, E, WAY], { use: 'kitchen', for: ['dalia'], floor: { kind: 'checker', color: '#e8e4d8', color2: '#8f8a80' }, walls: { kind: 'tile', color: '#eef0ea' } });
const lobby = ground.room('Foot of the stair', [FOOT, WAY, K, M], { use: 'hall' }), well = ground.room('Stair', [W, STAIR, FOOT, M], { use: 'hall' }), passage = ground.room('Way to the back', [W, WAY, FOOT, STAIR], { use: 'hall' });
const yasmin = ground.room("Yasmin's room", [W, N, Y, WAY], { use: 'bed-kid', for: ['yasmin'], fixtures: { ceiling: 'none', fan: false } });
const shower = ground.room('Shower', [L, BACK, W, -3.7], { use: 'bath', floor: { kind: 'hex-tile', color: '#c9d3d6' }, walls: { kind: 'tile', color: '#9fbccb' } }), wash = ground.room('Back passage with the laundry', [L, -3.7, W, FRONT], { use: 'hall', floor: { kind: 'tile', color: '#b9b6aa' } });
const garage = ground.room('Garage with the clock bench', [G, BACK, L, FRONT], { use: 'garage', for: ['samir', 'dalia'], floor: 'concrete', walls: { kind: 'painted-brick', color: '#dcd5c5', feature: { side: 'N', kind: 'brick', color: '#8d4b3c' } } });
const gallery = upper.room('Gallery with the desk', [W, LAND, E, S], { use: 'study', for: ['dalia', 'samir', 'yasmin'], ceiling: { kind: 'vault', rise: 5 }, fixtures: { ceiling: 'none' }, walls: { kind: 'paint', color: WHITE, feature: { side: 'N', kind: 'paint', color: '#7a332f' } } });
upper.void([W, M, E, S]);
const landing = upper.room('Landing', [BED, TUB, E, LAND], { use: 'hall' }), quiet = upper.room('Quiet bedroom', [W, N, BED, LAND], { use: 'bed-primary', for: ['dalia', 'samir'], walls: { kind: 'paint', color: '#a08a6e', feature: { side: 'E', kind: 'cork', color: CORK } }, floor: { kind: 'carpet', color: '#8d7a62' } }), tub = upper.room('Bath', [BED, N, E, TUB], { use: 'bath', floor: { kind: 'hex-tile', color: '#d9dcd6' }, walls: { kind: 'wainscot', color: WHITE, lower: '#c2d0d4', h: 1.1 } });

// Ways ---------------------------------------------------------------------------------------------------------
const front = porch.frontDoor('S', mid(), { leaf: 'double', w: 1.5, h: 2.35, color: BLUE, transom: 0.3 });
white.door(porch, mid(), { style: 'double', w: 1.4, h: 2.2, color: BLUE });
white.door(lobby, mid(), { w: 0.9 }); white.door(table, at(5.8), { style: 'glazed', w: 1.3, h: 2.2, color: OAK });
cook.open(table); lobby.open(well); lobby.open(passage); lobby.door(table, mid(0.6), { w: 0.85 });
passage.door(yasmin, 0.3); passage.door(wash, mid(), { w: 0.85, style: 'glazed' }); wash.door(shower, end(0.2), { w: 0.76 }); wash.door(garage, end(0.9), { w: 0.85 });
well.stairs(upper, 'S', 0, 'W', { kind: 'U', turn: 'right', w: 0.85, going: 0.25 });
gallery.door(landing, at(5.6), { w: 0.85 }); landing.door(quiet, mid(), { w: 0.85 }); landing.door(tub, at(7.2), { w: 0.8 });
cook.outside('N', at(MID + 1), { leaf: 'glazed', w: 0.95, color: BLUE }); yasmin.outside('N', at(MID - 1), { leaf: 'glazed', w: 0.95, color: BLUE });
garage.outside('S', at(-6.8), { type: 'garage', w: 2.6, h: 2.2, color: BLUE });

// Windows: between the buttresses tall pairs, and over each a short pair that belongs to it. The west wall stays bare for the clocks and the sun. -------------------
const PAIR = [-0.5, 0.5], SHORT = { h: 1.1, sill: 0.4, grid: '2x2' } as const, two = (room: typeof white, side: 'N' | 'E' | 'W' | 'S', middle: number, look = {}) => PAIR.map((d) => room.window(side, at(middle + d), look));
for (const n of [1, 2, 3]) { two(white, 'E', bay(n)); two(gallery, 'E', bay(n), SHORT); }
two(white, 'W', bay(1)); two(gallery, 'W', bay(1), SHORT);
two(table, 'E', bay(4)); two(cook, 'E', bay(5)); two(cook, 'E', bay(6), { sill: 1.05, h: 2 }); two(gallery, 'E', bay(4), SHORT); two(tub, 'E', bay(6), SHORT); two(landing, 'E', bay(5), SHORT);
two(quiet, 'W', bay(5), { ...SHORT, sill: 0.86, blinds: { drop: 0.5, color: '#5b4a3a' } });
const bank = { sill: 1.05, h: 2.05 }, sills = two(yasmin, 'N', MID - 2.45, bank), sink = two(cook, 'N', MID + 2.45, bank);
two(quiet, 'N', MID - 1.8, { ...SHORT, sill: 0.86, blinds: { drop: 0.5, color: '#5b4a3a' } }); two(tub, 'N', MID + 1.8, { ...SHORT, sill: 0.86 });
gallery.window('S', at(MID), { w: 1.9, h: 1.9, sill: 1.75, head: 'round', grid: '2x2', surround: { kind: 'stone', color: STONE, w: 0.24 } });
const light = two(garage, 'S', -4.2, { ...SHORT, sill: 1 }); shower.window('N', mid(), { h: 0.6, sill: 1.7, grid: 'none' });
void sills; void sink; void light; void front;

// White room ---------------------------------------------------------------------------------------------------
const TABLE = 3;
dining(white, [MID + 0.1, TABLE], { seats: 6, w: 2.6, d: 1, table: 'trestle-table', color: '#f0eee6', chair: 'windsor-chair', chairs: { color: '#f0eee6' }, pendant: 'pendant-lamp', on: 'fruit-bowl' });
// The chair with its back to the clocks is Dalia's, and stands as she left it.
const hers = white.put('windsor-chair', [MID - 1.72, TABLE + 0.04], 84, { color: '#f0eee6' }); white.put('windsor-chair', [MID + 1.64, TABLE], 270, { color: '#f0eee6' });
// Each stands for a public clock, and is wrong by what is chalked under it. Tarnmouth and Quillhaven are the two that the story names.
const clocks = white.hang('W', at(TABLE + 1), 'clock-wall', 0.85, { w: 2.3, h: 2.1, text: ['-1 min 0', '+0 min 50', '-4 min 0', '+2 min 15', '-0 min 40', '+1 min 5', '-7 min 30', '+0 min 25', '-2 min 10'] });
h.feature({ type: 'stove', level: 'l1', at: [W + 0.75, pier(1)], rot: 90, style: 'round', color: '#26282a' }); white.ghost('stove', [W + 0.75, pier(1)], 90, [0.6, 1.2, 0.6]);
const sofa = white.by('S', at(1.75), 'tuxedo-sofa', { w: 2, color: '#3b3f45' }); white.put('trunk-coffee-table', [1.75, S - 1.75], 0, { w: 1 }); white.put('patterned-rug', [1.9, S - 1.25], 0, { w: 2.6, d: 1.9, pattern: 'check', color: '#7a3a36' });
white.put('club-chair', [3, pier(1) - 0.1], 250, { color: '#3b3f45' }); white.beside(sofa, 0.12, 'floor-lamp');
h.feature({ type: 'trusses', level: 'l2', at: [MID, (M + S) / 2], along: [pier(1), pier(2)], style: 'collar' });
// In the south bay the last thing that is not finished, and at its foot what the parish left behind.
white.by('E', at(S - 1.38), 'scaffold', { id: 'scaffold', w: 2.5, lifts: 3, with: true }); const chest = white.by('S', at(6.1), 'chest', { w: 1.05 });
// Two benches of the parish under the windows, and the one chair that looks the other way.
for (const n of [2, 3]) white.by('E', at(bay(n)), 'bench', { w: 1.7, d: 0.36, h: 0.43, color: OAK });
white.put('circular-rug', [6.9, 5.2], 0, { r: 0.85, color: '#7a3a36' }); const other = white.put('wingback-armchair', [6.8, 5.15], 65, { color: '#7d8f8a' }); white.beside(other, 0.1, 'side-table', { w: 0.42 });

white.on(chest, 'tea-urn', -0.2); white.on(chest, 'volumes', 0.29, 0.02, { n: 5, w: 0.26, h: 0.2, d: 0.14, back: '#5b2b2a', text: ['Hymns'] }); white.put('rubber-plant', [E - 0.55, pier(2)]); white.by('N', at(1.5), 'low-bookshelf', { w: 1.8 }); white.hang('N', at(1.5), 'pin-board', 1.35);
// Porch, kitchen -----------------------------------------------------------------------------------------------
coats(porch, 'W', 0.45, { w: 1.7, bench: false, wears: ['raincoat', 'trench', 'scarf', 'raincoat', 'tweed', 'cap'], pairs: ['wellingtons', 'brogues', 'trainers', 'sandals'] }); porch.by('E', at(S + 0.7), 'umbrella-stand'); porch.hang('E', at(S + 0.95), 'on-nail', 1.3, { id: 'iron-crank', what: 'crank', w: 0.62, h: 0.3, d: 0.09 }); porch.put('door-mat', [MID, S + 2.05]);
porch.hang('S', at(MID + 1.12), 'on-nail', 1.4, { id: 'sleep-napkin', what: 'napkin', w: 0.26, h: 0.36 }); porch.hang('N', at(MID - 1.1), 'notice-board', 1.2, { w: 0.6, h: 0.62, holds: ['letter:Please return the hymn books', 'note:Choir on Tuesday', 'card:Jumble sale', 'photo:faces:3x2'] }); porch.by('E', at(S + 1.85), 'bench', { w: 0.9, d: 0.3, h: 0.43, color: OAK });
const kit = kitchen(cook, { walls: [{ side: 'N', units: '. sink dish .', from: 1.75 }, { side: 'W', units: 'fridge . hob .', from: 0.9 }], color: '#f1f0ea', top: 'butcher', uppers: 'open', island: { w: 1.6, d: 0.8, stools: 2, turn: 90, along: at(6.4), away: 1.15 } });
dining(table, [E - 1.25, bay(4) - 0.1], { seats: 4, rot: 90, w: 1.5, table: 'farmhouse-table', chair: 'ladderback-chair', pendant: false });
// Its lower edge at 1.75 m (a drop counts from 2.65 m): here somebody stands and talks to somebody who sits.
table.over([E - 1.25, bay(4) - 0.1], 'pendant-lamp', { drop: 0.9 });

// Yasmin, back passage -----------------------------------------------------------------------------------------
yasmin.put('single-bed', yasmin.at(1.08, 0.52), 90, { color: '#5f7f8c', quilt: 'stripe' }); yasmin.put('circular-rug', yasmin.middle(0, 0.2), 0, { r: 0.8 });
const study = desk(yasmin, 'E', at(-4.6), { w: 2.2, set: 'paper' }); yasmin.hang('E', at(-5.1), 'pin-board', 1.3); const green = yasmin.on(study.desk, 'tin', -0.82, 0.12, { id: 'pencil-tin', shape: 'square', color: '#4c7a4a', w: 0.2, d: 0.1, h: 0.05 }); yasmin.over([1.75, -5.75], 'river-map', { id: 'river-map', w: 3.1, d: 2.1 }); yasmin.hang('W', at(-5.55), 'wall-sconce', 1.45); yasmin.hang('N', at(MID - 0.36), 'on-nail', 0.86, { id: 'numbered-oranges', what: 'oranges', w: 0.2, h: 0.4, d: 0.16 }); wardrobe(yasmin, 'S', end(0.8), 1.6, { h: 2.2 }); shelves(yasmin, 'W', at(-3.6), 1.2, { type: 'low-bookshelf' });
bath(shower, { with: ['toilet', 'basin', 'shower'] }); shower.hang('E', at(-5.2), 'on-hooks', 0.95, { wears: ['overall', 'oilskin'], colors: ['#5c6e4c', '#d8a51f'], hook: 'iron' }); shower.by('E', at(-5.2), 'sea-boots', { color: '#4e5f45', trousers: '#5c6e4c' }); laundry(wash, 'S', 0.1, { dryer: false }); shelves(wash, 'W', 0.1, 1.2, { type: 'open-shelving' }); wash.hang('E', 0.4, 'wall-hooks', 1.5); wash.by('W', at(-1.75), 'pedestal-sink'); wash.put('laundry-basket', [-0.35, -0.35]);
const mirror = lobby.by('N', at(4.2), 'demilune-console', { w: 0.9, d: 0.34 }); lobby.hang('N', at(4.2), 'round-mirror', 1.35); lobby.on(mirror, 'table-clock', 0.2); passage.hang('N', at(2.5), 'framed-print', 1.4, { w: 0.5, h: 0.65 }); passage.by('S', at(1.75), 'coat-hooks', { w: 1.4, y: 0.68, narrow: true, wears: ['fleece', 'rucksack', 'cardigan', 'scarf', 'beanie'] }); passage.by('S', at(1.75), 'shoe-line', { w: 0.82, pairs: ['boots', 'plimsolls', 'slippers'] }); passage.put('runner-rug', [1.5, (WAY + STAIR) / 2 - 0.05], 90, { w: 0.62, d: 2.4, color: '#7a3a36' });
// The parish hung its good years up the stair, and nobody has had the heart to take them down.
well.hang('W', mid(), 'certificates', 2.5, { w: 1.3, h: 0.56, n: 3, text: ['Parish choir\n1931', 'Sunday school\n1954', 'For the bell\n1904'] }); well.hang('S', at(1.5), 'certificates', 2.6, { w: 1.5, h: 0.5, n: 4, text: ['Harvest\n1922', 'Football\n1938', 'Handbells\n1961', 'Whist drive\n1949'], colors: ['#4a3424', '#7a5a3a', '#26221f'] }); well.by('N', at(2.72), 'moving-boxes', { w: 0.8, h: 0.75, d: 0.42, n: 3, text: 'Hymn books' });
yasmin.hang('W', at(-4.9), 'notice-board', 1.2, { w: 1.15, h: 0.8, holds: ['photo:sunset', 'note:4.3 mm', 'postcard:landscape', 'letter:Dear reader of gauges', 'drawing:', 'card:Tide table'] });

// Garage -------------------------------------------------------------------------------------------------------
// Nose to the door, tail to the wall that has moved a metre since August; four of its bricks remember why.
const CAR = [-6.9, -3.1] as const; garage.put('two-seater', CAR, 0, { id: 'red-car', color: '#a3262a' }); garage.hang('N', at(CAR[0]), 'scraped-bricks', 0.36, { id: 'moved-wall' });
const bench = garage.by('S', at(-4.2), 'trestle-table', { w: 2.2, d: 0.8, color: '#4f6b50' }); garage.put('work-stool', [-4.2, FRONT - 1.15], 180); garage.on(bench, 'movement', 0.05, 0.05); garage.on(bench, 'desk-lamp', -0.88); const notes = garage.on(bench, 'volumes', 0.84, -0.12, { id: 'nine-notebooks', n: 9, w: 0.4, h: 0.24, d: 0.17, back: '#17181a' }); garage.on(bench, 'letter', -0.62, 0.2, { id: 'sixth-letter' }); garage.on(bench, 'bottle', -0.5, -0.1);
garage.by('N', end(0.1), 'steel-shelving', { w: 1.6 }); garage.hang('E', at(-3.4), 'tool-wall', 0.9, { w: 1.6 }); garage.hang('E', at(-1.6), 'on-hooks', 0.86, { wears: ['lab-coat'], colors: ['#7b5a39'], w: 0.42 }); const oils = garage.hang('E', at(-5.05), 'plain-shelf', 1.35, { w: 0.9 }); garage.on(oils, 'bottle', -0.3); garage.on(oils, 'bottle', -0.12, 0, { n: 3 }); garage.on(oils, 'tin', 0.24, 0, { text: 'Hands', color: '#3b5a6b' }); garage.hang('W', at(-4.6), 'clock-wall', 0.95, { w: 2, h: 1.4, variant: 4, text: ['Mill', 'School', 'Station', 'Bank', 'Baths', 'Exchange', 'Library', 'Pier', 'Dairy'] }); garage.hang('W', at(-1.9), 'clock-wall', 1.1, { w: 1.4, h: 1, columns: 3, variant: 7, text: ['Mrs Orr', 'Vicarage', 'Post', 'Tram', 'Market', 'No. 9'] });

// Upstairs -----------------------------------------------------------------------------------------------------
const both = gallery.put('writing-desk', [6.5, M - 0.45], 180, { w: 1.8 }); gallery.put('task-chair', [6.5, M - 1.4], 0); gallery.on(both, 'laptop', 0.1); gallery.on(both, 'desk-lamp', -0.7); gallery.over([5.4, -0.6], 'pendant-lamp', { drop: 3.6 }); const low = gallery.by('N', at(7.2), 'low-bookshelf', { w: 1.6 }); companionCore(gallery, low, { finish: 'charcoal' }); shelves(gallery, 'N', at(4.3), 1.4);
bed(quiet, 'E', at(-5.4), 'upholstered-bed', { w: 1.8, color: '#8a6a4a', rug: { color: '#b89a76' } }); const [near, far] = quiet.things.filter((t) => t.item.type === 'nightstand'); if (near) quiet.on(near, 'headphones', 0.02, 0.1); if (far) quiet.on(far, 'hand-lens', 0.04, 0.1); wardrobe(quiet, 'S', 0.7, 2.4, { h: 2.1 });
bath(tub, { with: ['clawfoot', 'double', 'toilet'] }); tub.by('S', at(6.45), 'tall-cabinet', { w: 0.5, d: 0.36 }); landing.by('N', 0.1, 'chest-of-drawers', { w: 0.9 }); landing.by('E', mid(), 'cushioned-bench', { w: 1.3 }); landing.put('runner-rug', [6.2, -2.9], 90, { w: 0.7, d: 2.2, color: '#8d7a62' }); landing.by('S', at(7), 'shoe-line', { w: 0.54, pairs: ['slippers', 'slippers'] }); landing.hang('W', at(-3.75), 'sign', 1.45, { look: 'slate', text: 'Asleep\nuntil four', w: 0.24, h: 0.2 }); landing.hang('S', at(7.1), 'framed-print', 1.35, { w: 0.6, h: 0.8 }); tub.hang('S', at(7.95), 'watch-hook', 1.4);
const glass = gallery.on(both, 'field-glasses', 0.62, 0.02, { look: 'black' }); /* A chest of the old hymn books, low enough to look over. */ gallery.put('chest', [4.5, 0.25], 180);
gallery.put('runner-rug', [5.2, -1.1], 90, { w: 0.8, d: 2.6 }); quiet.put('lounge-chair', [0.9, -6.35], 130, { color: '#6f5a48' }); quiet.put('floor-lamp', [0.4, -5.7]); landing.hang('E', at(-3), 'framed-print', 1.4, { w: 0.4, h: 0.5 });

// Outside ------------------------------------------------------------------------------------------------------
// Setts and six steps before the blue doors with a bench in the sun beside them and lavender on both sides, gravel for a car that turns early, a paved well behind the kitchen, and seven steps up into the garden.
const g = garden(h), DOOR = 14.35, WELL = -9.6, UP = -11.1;
g.terrace([MID - 2.6, S + 2.6, MID + 2.6, 16.6], { surface: 'cobble', color: '#8b867b' }); g.terrace([MID + 2, S + 0.7, 9.6, S + 2.9], { surface: 'cobble', color: '#8b867b' });
for (const s of [-1, 1]) g.bed(s < 0 ? [MID - 4.6, 12.2, MID - 2.7, 16.2] : [MID + 2.7, 12.2, MID + 4.6, 16.2], { mix: 'mediterranean' }); g.steps([MID, DOOR], 'N', 6, { w: 2.4 }); g.way({ via: [[MID, DOOR + 0.4]], w: 2, surface: 'flagstone' });
for (const x of [MID - 2.1, MID + 2.1]) g.put('topiary', [x, 12.6], 0, { shape: 'cone', w: 1.1, h: 2 });
g.drive([-8.3, FRONT + 0.3, -5.1, 17], { surface: 'gravel', car: false }); g.terrace([-5.1, FRONT + 0.3, L + 0.2, 5], { surface: 'gravel' });
g.terrace([W + 0.1, WELL + 0.1, 9.4, N - 0.25], { surface: 'brick', color: '#7f5a4b' }); g.steps([8.4, WELL + 0.9], 'N', 7, { w: 1.4 });
g.put('bistro-table', [6.1, -8.55]); g.put('bentwood-chair', [6.1, -9.2], 0); g.put('bentwood-chair', [6.75, -8.55], 270); g.put('rain-tank', [0.7, N - 0.55], 0, { style: 'butt' });
g.tree('broad', [-4.6, -14], 7.5); g.put('garden-bench', [-4.4, -12.4], 0, { w: 1.6 }); g.put('topiary', [-1.9, -13], 0, { shape: 'ball', w: 1.2 });
g.path([[8.4, UP - 0.2], [8.4, -12], [-3, -11.7]], { w: 1, surface: 'gravel' }); g.kitchenGarden([2.8, -16, 10.6, -12.8]); g.put('rain-post', [0.6, -13.4], 0, { id: 'rain-gauge', mm: 4.3 }); g.put('espalier', [-9.5, -16.3], 0, { tree: 'apple', from: [-12, -16.35], to: [1.6, -16.35], h: 1.9 });
g.put('garden-bench', [7.6, S + 1.1], 0, { w: 1.5 }); g.bins([-9.3, -1], 2, 270);
g.border([[W - 0.35, 8.9], [W - 0.35, 3]], 1, { mix: 'cottage' }); g.border([[E + 0.35, N], [E + 0.35, S]], 0.9, { mix: 'woodland' });
g.tree('birch', [12, 5.5], 7); g.tree('round', [-11.5, 8], 6); g.tree('cherry', [12, -11.4], 4);
g.wall([[-14, 16.9], [-8.6, 16.9]], 0.8, { surface: 'brick', color: BRICK, cap: STONE }); g.wall([[-4.8, 16.9], [MID - 1.6, 16.9]], 0.8, { surface: 'brick', color: BRICK, cap: STONE }); g.wall([[MID + 1.6, 16.9], [14, 16.9]], 0.8, { surface: 'brick', color: BRICK, cap: STONE });
g.hedge([[-13.7, 16.5], [-13.7, -16.6]], 1.6); g.hedge([[13.7, 16.5], [13.7, -16.6]], 1.6); g.wall([[-13.6, -16.9], [13.6, -16.9]], 1.3, { surface: 'stone' });

// Where stories can be told.
white.place('nine-clocks', clocks, { y: 2, seen: 'E' }); white.place('white-table', [MID + 0.1, TABLE], { y: 0.78 }); white.place('parish-urn', chest, { y: 0.7, seen: 'W' });
white.place('back-chair', hers, { y: 0.8 }); white.place('school-timetables', clocks, { y: 1.9, seen: 'E' });
if (kit.hob) cook.on(kit.hob, 'pegged-towel', 0, kit.hob.d / 2 - 0.022, { id: 'oven-towel', y: 0.72, w: 0.27, h: 0.205 }); cook.put('souffle-dish', [4.34, -4.36], 90, { id: 'souffle-dish', y: 0.92 }); const cold = kit.things.find((t) => t.item.type === 'fridge'); if (cold) cook.place('fridge-rota', cook.on(cold, 'fridge-sheet', 0, cold.d / 2 + 0.007, { n: 3, y: 1.22, w: 0.34, h: 0.44 }), { y: 1.44, seen: 'E' });
gallery.place('companion-core', low, { y: 0.95, seen: 'S' }); quiet.place('cork-wall', [BED - 0.12, -4], { y: 1.5, seen: 'W' }); 
garage.place('nine-notebooks', notes, { y: 0.85, seen: 'N' }); garage.place('clock-bench', bench, { y: 0.9, seen: 'N' }); yasmin.place('pencil-tin', green, { y: 0.8, seen: 'W' }); gallery.place('field-glasses', glass, { y: 0.8, seen: 'N' });
// Told about in another room than their own, and in the garden.
gallery.place('pencil-tin', both, { y: 0.8, seen: 'N' }); gallery.place('nine-notebooks', both, { y: 0.85, seen: 'N' }); g.place('lime-bench', [-4.4, -12.4], { y: 0.5, seen: 'S' });

export const epiphany = h.done();
