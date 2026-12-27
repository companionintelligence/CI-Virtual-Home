// One house of a terrace of 1796 that falls down its hill, and in it the practice that bought it for its staircase.
// The stair is the plan. It turns round an open well on the axis of the front door, from the hall to a lantern on the ridge, and every room of three floors and the attic has its door on it;
// there is no corridor. Under the half landing stands the Companion Core. A second stair, for boots, goes down behind the kitchen to the garden, one storey below the street.
import { part } from '../house/parts';
import { at, curtains, deskFor, desks, type Room, fireplace, garden, home, kitchen, meeting, pad, porch, reception, shelves, toolBench } from './kit';

/** The outside walls, the two walls of the stair, and the lines between front and back. */
const W = -4.5, E = 4.5, N = 5, S = 14.2, A = -1, B = 1.95, MID = 9.95, ARCH = 10.2, DESK = 10.3, COOK = 9.5, BATH = 11.2;
/** The wing in the garden: boots below, W 1 above them. */ const WING = 2.1, END = 2, WC = 3.9;
/** Where the cupboard under the half landing begins. */ const CUP = 6.31;
/** The bays of the front, those of the garden side, and the axis of the stair. */ const BAY = 2.9, PAIR = [-3.6, -1.9] as const, WELL = 0.475;
/** The sisters: each house stands so much further along, and so much lower to the east. */ const STEP = 9.44, FALL = 0.5;

const CREAM = '#e9dfc6', BUFF = '#c1a171', STONE = '#d9d0bd', SLATE = '#565e66', GREEN = '#22402f', WHITE = '#f3efe4', WALNUT = '#6b4a33', RUST = '#a4552f';
const lot = { w: 26, d: 34, street: 'S', ground: 'lawn', context: 'suburb' } as const;
/** The ground follows the street down to the east. */ const fall = (x: number, y: number): number => Math.round((y - x * FALL / STEP) * 1000) / 1000;

const h = home({
  id: 'practice-townhouse', name: 'Architecture practice', number: 9, styleKey: 'cottage', style: 'One Georgian house in a falling terrace, whose staircase you can see all the way up from the open front door',
  people: [
    { id: 'gideon', name: 'Gideon', age: 64, does: 'founded the practice and resigns once a year', room: "Gideon's room" }, { id: 'hira', name: 'Hira', age: 35, does: 'looks after the old buildings', room: 'Drawing office' },
    { id: 'reuben', name: 'Reuben', age: 42, does: 'is on the building sites', room: 'Drawing office' }, { id: 'delphine', name: 'Delphine', age: 50, does: 'runs the practice and keeps the Core', room: 'Back office' },
    { id: 'oskar', name: 'Oskar', age: 58, does: 'reads what nobody else reads', room: 'Reception' }, { id: 'rhys', name: 'Rhys', age: 27, does: 'builds the models', room: 'Model shop' },
  ],
  office: { headcount: 11, company: 'lintel-and-sill' },
  because: {
    halls: 'The practice bought the house for its stair, and the stair is where all eleven meet.',
    'two-exits': 'The garden floor has two doors of its own to the garden, and the lane gate lies behind it.',
    'office-rooms': 'They eat at the long table in the meeting room, next to the kitchen; the round table in the stair hall carries the model of the house and nothing else.',
    long: 'The front rooms take the whole width of the house, as the best room of such a house did.',
    'little-glass': 'The windows of 1796 keep their size. Whoever draws sits next to one, and an archive wants little light.',
    dark: 'The hall is lit through the fanlight and by the tall windows over the half landings; the shower lies against the street, under the ground.',
    materials: 'Smooth stucco and cut stone in one cream to the street, brick to the garden, and one painted lantern: a house that was repaired in stages.',
    'window-sizes': 'The windows grow smaller from floor to floor, as the rules of 1796 wanted it, and each half landing cuts a tall arched one in two.',
    'empty-room': 'An empty white floor is what this room is for; it has to be defended every month.',
  },
  lot: {
    ...lot, sidewalk: { material: 'stone', width: 2 }, streetFurniture: 'none',
    land: {
      heights: [-13, 0, 13].flatMap((x) => [[x, 17, fall(x, -0.46)], [x, 14.42, fall(x, -0.46)], [x, 4.6, fall(x, -2.97)], [x, -17, fall(x, -3.75)]] as [number, number, number][]), uneven: 0.04,
      pads: [pad([W - 0.2, -0.6, E + 0.2, 5.4], -2.95, { soft: 1.2 })],
      street: { y: -0.5, climb: -FALL / STEP }, country: { kind: 'cityhill', opens: 0, drop: 25, rise: 20, water: 'river', woods: 0.12, settled: 'town' },
    },
  } as never,
  palette: { wall: CREAM, material: 'stucco', trim: WHITE, roof: SLATE, accent: GREEN, door: GREEN, interior: '#efe8d8', fittings: 'old-brass', keep: ['wall', 'door', 'roof', 'trim'] } as never,
  facade: {
    zones: [
      ...(['l1', 'l2', 'l3', 'l4'] as const).flatMap((level) => (['N', 'E', 'W'] as const).map((side) => ({ level, side, material: 'brick', color: BUFF }))), { level: 'l0', material: 'brick', color: BUFF }, { level: 'l5', material: 'timber', color: GREEN },
      { level: 'l1', side: 'N', from: WELL - 0.74, to: WELL + 0.74, yFrom: 3.1, material: 'ashlar', color: STONE }, { level: 'l2', side: 'N', from: WELL - 0.74, to: WELL + 0.74, yFrom: 0, yTo: 0.14, material: 'ashlar', color: STONE },
      { level: 'l2', side: 'N', from: WELL - 0.74, to: WELL + 0.74, yFrom: 3.13, material: 'ashlar', color: STONE }, { level: 'l3', side: 'N', from: WELL - 0.74, to: WELL + 0.74, yFrom: 0, yTo: 0.14, material: 'ashlar', color: STONE },
      { level: 'l1', side: 'S', material: 'ashlar', color: CREAM }, { level: 'l1', side: 'S', yFrom: 0, yTo: 0.24, material: 'ashlar', color: STONE },
    ],
    bands: [{ y: 3.75, h: 0.16, material: 'stone', color: STONE, proud: 0.07, sides: ['S'] }, { y: 7.2, h: 0.12, material: 'stone', color: STONE, proud: 0.05, sides: ['S'] }, { y: 10.12, h: 0.18, material: 'stone', color: STONE, proud: 0.1, sides: ['S'] }, { y: 10.3, h: 0.16, material: 'stone', color: STONE, proud: 0.18, sides: ['S'] }],
  } as never,
  window: { w: 1.2, h: 2.1, sill: 0.75, grid: '2x4', frame: WHITE, surround: { kind: 'stone', color: STONE, w: 0.14 } }, doors: { color: WHITE, w: 0.86, h: 2.1 },
});

// Five floors, and the lantern ------------------------------------------------------------------------------------
const cellar = h.storey('l0', { name: 'Garden floor', y: -2.82, outline: [[W, N, E, MID], [B, MID, E, BATH], [WING, END, E, N]], ceiling: 2.6, floor: 'stone' });
const ground = h.storey('l1', { name: 'Ground floor', over: cellar, outline: [[W, N, E, S], { box: [WING, END, E, N], h: 2.7 }], ceiling: 3.2, floor: 'stone' });
const first = h.storey('l2', { name: 'First floor', over: ground, outline: [[W, N, E, S]], ceiling: 3.2, floor: 'oak' });
const second = h.storey('l3', { name: 'Second floor', over: first, outline: [[W, N, E, S]], ceiling: 2.7, floor: 'oak' });
const attic = h.storey('l4', { name: 'Attic', over: second, outline: [[W, N, E, S]], ceiling: 2.95, knee: 0.8, floor: 'oak' });
const lantern = h.storey('l5', { name: 'Lantern', y: 13.2, aloft: true, outline: [[-0.45, 7.4, 1.4, 9.6]], ceiling: 2.8, floor: 'oak' });
h.roof(attic, { type: 'gable', ridge: 'x', pitch: 35, pitches: { S: 35, N: 46.85 }, overhang: 0.28, finish: 'slate', color: SLATE, gutters: true, gableWindow: false, chimney: { at: [E - 0.35, 8.6], w: 0.8, d: 1.9, h: 1.3, material: 'brick', color: BUFF, cap: 'pots' } } as never);
h.roof(lantern, { type: 'hip', ridge: 'z', pitch: 24, overhang: 0.16, finish: 'zinc', color: '#6d757a', tops: [{ kind: 'ball' }] } as never);
h.roof([WING, END, E, N], { from: ground, type: 'shed', pitch: 9, high: 'S', overhang: 0.2, finish: 'zinc', color: '#6d757a', gutters: true } as never);

// The rooms ---------------------------------------------------------------------------------------------------------
const everybody = ['gideon', 'hira', 'reuben', 'delphine', 'oskar', 'rhys'];
const flags = { kind: 'checker', color: '#ddd4c0', color2: '#6f7472' } as never, slabs = { kind: 'stone', color: '#b3aa97' } as never, boards = { kind: 'oak', color: '#a98058' } as never, tiles = { kind: 'tile', color: '#d9d5c6' } as never;
/** The stair keeps one color from the street to the lantern: cream over a dado of sage. */ const well = { kind: 'wainscot', color: '#efe6cf', lower: '#a9b19a', h: 0.95 } as never;
const plain = (color: string): never => ({ kind: 'paint', color }) as never, quietly = { fixtures: { fan: false, ceiling: 'none', pendants: 0 } } as never as object;
const samples = cellar.room('Sample room', [W, N, B, MID], { use: 'workspace', for: everybody, floor: slabs, walls: { kind: 'painted-brick', color: '#ece7da' } as never, ceiling: { kind: 'beams', color: '#8a6f52' } as never, ...quietly });
const below = cellar.room('Foot of the back stairs', [B, N, E, 8.8], { use: 'hall', floor: slabs, walls: { kind: 'painted-brick', color: '#c4ccb4' } as never });
const boots = cellar.room('Boot room', [WING, END, E, N], { use: 'foyer', for: ['reuben', 'hira'], floor: slabs, walls: { kind: 'painted-brick', color: '#c4ccb4' } as never });
const shower = cellar.room('Shower and toilet', [B, 8.8, E, BATH], { use: 'bath', for: everybody, floor: tiles, walls: { kind: 'tile', color: '#e8e6dc' } as never });

const entrance = ground.room('Entrance hall', [A, ARCH, B, S], { use: 'foyer', for: everybody, floor: flags, walls: well, ...quietly });
const stairs = ground.room('Stair hall', [A, CUP, B, ARCH], { use: 'hall', for: everybody, floor: flags, walls: well, ...quietly });
const cupboard = ground.room('Cupboard under the stairs', [A, N, B, CUP], { use: 'laundry', for: ['delphine'], floor: slabs, walls: plain('#e4dcc6'), bare: true, ...quietly });
const reading = ground.room('Reception', [W, DESK, A, S], { use: 'study', for: ['oskar'], floor: boards, walls: plain('#d9c7a3') });
const table = ground.room('Meeting room with the long table', [W, N, A, DESK], { use: 'meeting', for: everybody, floor: boards, walls: { kind: 'wainscot', color: '#3a5548', lower: '#2c4338', h: 0.9 } as never, ...quietly });
const cook = ground.room('Kitchen', [B, COOK, E, S], { use: 'kitchen', for: everybody, floor: tiles, walls: plain('#e9e2cf') });
const back = ground.room('Back stairs', [B, N, E, COOK], { use: 'hall', for: everybody, floor: slabs, walls: { kind: 'wainscot', color: '#e2dcc6', lower: '#a9b19a', h: 0.95 } as never });
const nook = ground.room('Passage with the lockers', [WING, WC, E, N], { use: 'hall', for: everybody, floor: slabs, walls: { kind: 'wainscot', color: '#e2dcc6', lower: '#a9b19a', h: 0.95 } as never });
const w1 = ground.room('Toilet W 1', [WING, END, E, WC], { use: 'powder', for: everybody, floor: tiles, walls: { kind: 'wainscot', color: '#e6e2d2', lower: '#7f9a8c', h: 1.1 } as never });

const office = first.room('Drawing office', [W, MID, E, S], { use: 'workspace', for: ['hira', 'reuben'], floor: { kind: 'oak', color: '#b98e62' } as never, walls: { kind: 'wainscot', color: '#e4dfca', lower: '#7f9484', h: 0.9 } as never, ...quietly });
const study = first.room("Gideon's room", [W, N, A, MID], { use: 'study', for: ['gideon'], floor: boards, walls: plain('#cfc6ad') });
const landing = first.room('First landing', [A, N, B, MID], { use: 'hall', for: everybody, floor: boards, walls: well, ...quietly });
const books = first.room('Back office', [B, N, E, MID], { use: 'study', for: ['delphine'], floor: boards, walls: plain('#dfe2d9') });

const models = second.room('Model shop', [W, MID, 1.2, S], { use: 'studio', for: ['rhys'], floor: { kind: 'linoleum', color: '#8d9a8c' } as never, walls: plain('#efeade'), ...quietly });
const quiet = second.room('Quiet room', [1.2, MID, E, S], { use: 'library', for: everybody, floor: boards, walls: plain('#b98a6a'), ...quietly });
const archive = second.room('Drawing archive', [W, N, A, MID], { use: 'library', for: ['hira'], floor: boards, walls: plain('#e2dccb'), ceiling: { kind: 'beams', color: '#7d6448' } as never, ...quietly });
const upper = second.room('Second landing', [A, N, B, MID], { use: 'hall', for: everybody, floor: boards, walls: well, ...quietly });
const plots = second.room('Plotter bay', [B, 7.2, E, MID], { use: 'hall', for: everybody, floor: boards, walls: well });
const w2 = second.room('Toilet W 2', [B, N, E, 7.2], { use: 'powder', for: everybody, floor: tiles, walls: { kind: 'wainscot', color: '#e6e2d2', lower: '#7f9a8c', h: 1.1 } as never });

const white = { kind: 'oak', color: '#e6e2d8' } as never, chalk = plain('#efece2'), collars = { kind: 'beams', color: '#8a6d4e' } as never;
/** The party walls were never plastered up here: brick of 1796. */ const bare = (side: 'W' | 'E'): never => ({ kind: 'paint', color: '#efece2', feature: { side, kind: 'brick', color: '#b98a6c' } }) as never;
const full = attic.room('Room at one to one', [W, MID, E, S], { use: 'studio', for: everybody, floor: white, walls: bare('W'), ceiling: collars, ...quietly });
const west = attic.room('Room at one to one, garden side', [W, N, A, MID], { use: 'studio', for: everybody, floor: white, walls: bare('W'), ceiling: collars, ...quietly });
const top = attic.room('Top landing', [A, N, B, MID], { use: 'hall', for: everybody, floor: white, walls: chalk, ...quietly });
const laths = attic.room('Lath store', [B, N, E, MID], { for: everybody, floor: white, walls: bare('E'), ceiling: collars, ...quietly });
const glass = lantern.room('Lantern', [-0.45, 7.4, 1.4, 9.6], { whose: 'others', bare: true });
lantern.void([-0.37, 7.48, 1.32, 9.52]);

// The stair, three times round the same well; and the way down to the boots -------------------------------------------
const turning = { kind: 'U', turn: 'right', w: 0.95, gap: 0.86, going: 0.27, landing: 1.3, style: 'timber', riser: 'closed', stringer: WHITE } as const;
stairs.stairs(first, 'W', at(6.81), 'N', turning);
landing.stairs(second, 'W', at(6.81), 'N', turning);
upper.stairs(attic, 'W', at(6.675), 'N', turning);
below.stairs(ground, 'E', at(6.9), 'S', { w: 0.86, going: 0.25, style: 'closed' });

// Doors -------------------------------------------------------------------------------------------------------------
entrance.door(stairs, at(WELL), { w: 1.9, h: 2.7, style: 'cased' });
// The cupboard is as high as the half landing over it: low walls under the flights, and its little door between them, at the foot of the well.
stairs.open(cupboard);
ground.wall([A, CUP], [0.02, CUP], { height: 1.5 }); ground.wall([0.93, CUP], [B, CUP], { height: 1.5 });
ground.wall([0.04, 6.45], [0.86, 6.45], { height: 1.7, doors: [{ at: 0.41, w: 0.66, h: 1.45 }], doorColor: GREEN } as never);
entrance.door(reading, at(12.6)); stairs.door(table, at(9.3)); entrance.door(cook, at(11)); stairs.door(back, at(9.0), { w: 0.8 });
back.open(nook); nook.door(w1, at(2.75), { w: 0.8 });
below.open(boots); below.door(samples, at(6.2)); below.door(shower, at(2.85));
landing.door(office, at(WELL), { w: 1.5, h: 2.4, style: 'double' }); landing.door(study, at(9.3)); landing.door(books, at(9.3));
upper.door(models, at(0.1), { w: 0.9 }); upper.door(archive, at(9.3)); upper.open(plots); plots.door(quiet, at(2.7)); plots.door(w2, at(2.7), { w: 0.8 });
full.open(west); full.open(laths); full.open(top); top.open(west); top.open(laths);

// Windows -----------------------------------------------------------------------------------------------------------
const front = entrance.frontDoor('S', at(0), { w: 1.1, ajar: 84, h: 2.75, head: 'arch', color: GREEN, surround: { kind: 'stone', color: STONE, w: 0.18 }, stoop: { w: 2.2, depth: 1.3, material: 'stone', color: STONE } } as never);
reading.window('S', at(-BAY)); cook.window('S', at(BAY));
for (const x of PAIR) { table.window('N', at(x), { w: 1.1, h: 2.1, sill: 0.7 }); study.window('N', at(x), { w: 1.1, h: 2.1, sill: 0.7 }); }
for (const x of [-BAY, 0, BAY]) office.window('S', at(x), { w: 1.25, h: 2.45, sill: 0.4, ...(x === 0 && { head: 'pediment' }) });
models.windows('S', [at(-BAY), at(0)], { w: 1.2, h: 1.65, sill: 0.8 }); quiet.window('S', at(BAY), { w: 1.2, h: 1.65, sill: 0.8 });
books.window('N', at(3.2), { w: 1.1, h: 2.1, sill: 0.7 }); archive.window('N', at(-2.75), { w: 1.1, h: 1.65, sill: 0.8 }); w2.window('N', at(3.2), { w: 0.75, head: 'round', sill: 1.25 });
// Two tall arched windows light the half landings; the floor of a storey crosses each of them.
const lit = (storey: typeof ground, sill: number, tall: number, head?: 'arch'): void => { storey.openings.push({ side: 'N', at: WELL, type: 'window', w: 1.2, h: tall, sill, grid: '2x2', frame: WHITE, surround: { kind: 'stone', color: STONE, w: 0.14 }, ...(head && { head }) } as never); };
lit(ground, 2.3, 0.82); lit(first, 0.13, 1.35, 'arch'); lit(first, 2.33, 0.82); lit(second, 0.13, 1.3, 'arch');
nook.window('W', at(4.45), { w: 0.75, h: 1.1, sill: 1.1, grid: '2x2' }); w1.window('N', at(3.3), { w: 0.8, head: 'round', sill: 1.3 });
samples.window('N', at(PAIR[0]), { w: 1.1, h: 1.65, sill: 0.7 }); samples.outside('N', at(PAIR[1]), { type: 'door', w: 1.2, h: 2.3, leaf: 'french', color: GREEN } as never); samples.window('N', at(WELL), { w: 1.1, h: 1.65, sill: 0.7 });
boots.outside('W', at(3.2), { w: 0.95, h: 2.05, color: GREEN }); boots.window('N', at(3.3), { w: 0.75, h: 1.1, sill: 1, grid: '2x2' });
for (const x of [-BAY, BAY]) full.dormer('S', at(x), 1.35); west.dormer('N', at(-2.75), 1.35); laths.dormer('N', at(3.2), 1.35);
for (const side of ['S', 'N', 'E', 'W'] as const) { const long = side === 'E' || side === 'W'; lantern.openings.push({ side, at: long ? 8.5 : WELL, type: 'window', w: long ? 1.9 : 1.55, h: long ? 1.1 : 1.55, sill: long ? 1.52 : 1.05, grid: '2x2', frame: WHITE, surround: { kind: 'none' } } as never); }

/** A toilet and a basin as an office has them: paper within reach, a small basin with a mirror over it, one towel on its ring, a basket. */
function toilet(room: Room, side: 'E', v: number, across: 'W', u: number, ring = u + 0.5): void {
  room.by(side, at(v), 'toilet'); room.hang(side, at(v + 0.45), 'towel-ring-set', 0.62, { w: 0.13, h: 0.2 }); room.by(side, at(v + 0.32), 'toilet-brush');
  room.hang(across, at(u), 'low-basin', 0.42); room.hang(across, at(u), 'round-mirror', 1.3, { w: 0.42, h: 0.42 }); room.hang(across, at(ring), 'towel-ring-set', 1); room.by(across, at(u - 0.45), 'paper-basket', { w: 0.24, d: 0.24, h: 0.28 });
}

// Garden floor: where samples are laid out and boots come off --------------------------------------------------------
const samplesTable = samples.put('trestle-table', [-1.5, 7.55], 0, { w: 2.8, d: 0.95, laid: 'own', color: '#b99466' });
samples.on(samplesTable, 'material-samples', 0.95, 0); samples.on(samplesTable, 'wood-samples', 0.45, 0.12, { turn: 14 }); samples.on(samplesTable, 'drawing-spread', -0.35, 0, { w: 0.9, d: 0.6 }); samples.on(samplesTable, 'kettle-and-mug', -1.1, -0.1);
for (const x of [-2.3, -1.5, -0.7]) samples.put('wood-stool', [x, 8.35], 180); samples.put('work-bench-seat', [-1.5, 6.8], 0, { w: 2.2 });
for (const x of [-1.9, -0.9]) samples.over([x, 7.55], 'enamel-lamp', { drop: 0.85, color: GREEN });
samples.by('W', at(8.6), 'steel-shelving', { w: 1.3, h: 2, color: '#6d7a70' }); samples.by('W', at(7.2), 'open-shelving', { w: 1.2, h: 1.9 }); samples.by('S', at(-3.0), 'lumber-rack', { w: 2, h: 1.7, d: 0.55, color: '#6b6a66' });
samples.by('S', at(-0.9), 'drawer-bench', { w: 1.7, color: '#7f8f80' }); samples.hang('S', at(-0.9), 'tool-board', 1.15); samples.by('S', at(0.75), 'leaning-sash', { w: 0.9, h: 1.5 }); samples.by('E', at(7.6), 'paper-basket');
samples.put('door-mat', [-1.9, 5.45], 0); samples.by('E', at(8.75), 'moving-boxes', {}); samples.hang('E', at(8.7), 'pin-board', 1.2, { w: 1.1, h: 0.75 });

// Four sites, four muds: grey, red, yellow, black, and over each pair the name of its village.
boots.by('N', at(2.6), 'shoe-rack', { w: 0.62 }); const rack = boots.by('E', at(3.0), 'shoe-line', { w: 1.44, d: 0.36, pairs: ['big wellingtons', 'wellingtons', 'big wellingtons', 'wellingtons'], colors: ['#8b8f8a', '#9a4632', '#c79a4c', '#2d2c2a'], tidy: 1, tray: true });
['Little Averby', 'Marl End', 'Quenby Fen', 'Saltry'].forEach((text, i) => boots.hang('E', at(2.46 + i * 0.36), 'sign', 0.62, { text, w: 0.28, h: 0.1, look: 'enamel' }));
const ledge = boots.hang('E', at(3.0), 'plain-shelf', 1.2, { w: 1.4, d: 0.24, color: WALNUT }); boots.on(ledge, 'flask', 0.4, 0, { lids: 2, dot: '#b3342c' }); boots.on(ledge, 'headgear', -0.1, 0); boots.on(ledge, 'headgear', -0.5, 0);
boots.hang('E', at(4.35), 'on-hooks', 0.85, { wears: ['oilskin', 'work-jacket'], w: 0.7 }); const bowl = boots.put('food-bowl', [2.45, 4.35], 0, { color: '#c9d3cf' }); boots.put('door-mat', [2.62, 3.2], 90);
below.by('W', at(7.35), 'broom-cupboard', { w: 0.6, color: '#5f7466' }); below.hang('S', at(4.05), 'on-hooks', 0.95, { wears: ['work-jacket', 'hat'], w: 0.6 }); below.by('W', at(5.35), 'umbrella-stand'); 
shower.by('S', at(3.65), 'level-shower', { w: 1.5 }); toilet(shower, 'E', 9.14, 'W', 9.72); shower.hang('S', at(2.42), 'named-towels', 0.95, { w: 0.72, text: ['Hira', 'Reuben', 'Rhys'], colors: ['#a4552f', '#5f7466', '#3f5f86'] }); shower.put('wood-stool', [2.3, 10.72], 0);

// Ground floor --------------------------------------------------------------------------------------------------------
entrance.put('door-mat', [0, 13.55], 0, { w: 0.9 }); entrance.by('E', at(12.75), 'work-bench-seat', { w: 1.5, color: WALNUT }); entrance.by('E', at(13.8), 'umbrella-stand'); entrance.hang('E', at(12.75), 'coat-hooks', 1.0, { w: 1.3 }); entrance.hang('W', at(13.62), 'certificates', 1.4, { text: ['1796', 'bought for its stair'], n: 2, w: 0.7 });
entrance.hang('W', at(11.3), 'hen-drawing', 1.12, { look: 'house', w: 0.86, h: 1.12, text: '' }); entrance.over([0.475, 12.2], 'pendant-lamp', { drop: 0.8, color: '#f2ead8', w: 0.34 });
// The model of the house stands in the light at the foot of the well.
const round = stairs.put('pedestal-dining-table', [0.45, 7.98], 0, { w: 0.82, d: 0.82, seats: 0, laid: 'own', color: WALNUT }), house = stairs.on(round, 'house-model', 0, 0);
const nail = stairs.hang('E', at(7.75), 'hen-drawing', 1.12);
// Up the stair hang the houses that they mended, a drawing for each, with their numbers.
const framed = (room: Room, side: 'W' | 'E', z: number, y: number, look: string, text: string, size: readonly [number, number] = [0.38, 0.5]): unknown => room.hang(side, at(z), 'hen-drawing', y, { look, text, w: size[0], h: size[1], color: '#4a3627' });
framed(stairs, 'W', 7.95, 1.75, 'front', '12'); framed(stairs, 'W', 7.3, 2.15, 'roof', '40');

const counter = reception(reading, [-3.0, 12.35], 90, { w: 1.8, panel: GREEN, color: '#8a5f3c' });
const page = reading.on(counter, 'brass-semicolon', 0.1, 0.22); reading.on(counter, 'desk-lamp', -0.6, 0.24); reading.on(counter, 'bell', 0.7, 0.12);
const drawers = reading.by('W', at(13.55), 'desk-pedestal', { color: '#6f7f72' }); reading.on(drawers, 'folder', 0, 0, { color: '#a8322b' });
const card = reading.hang('W', at(12.75), 'gym-card', 1.45); reading.hang('W', at(12.05), 'certificates', 1.35, { w: 0.8, h: 0.44, n: 2, text: ['1998', 'Registered'] }); shelves(reading, 'N', at(-3.5), 1.7); reading.by('N', at(-1.95), 'loveseat', { w: 1.3, color: RUST }); reading.put('side-table', [-2.35, 11.6], 0, { w: 0.42, d: 0.42 }); reading.put('barrel-chair', [-1.72, 13.58], 215, { color: '#4e6455' }); reading.hang('E', at(10.95), 'wall-clock', 1.75); reading.hang('N', at(-1.95), 'hen-drawing', 1.35, { look: 'front', text: '5', w: 0.62, h: 0.5 }); reading.over([-3.0, 12.35], 'pendant-lamp', { drop: 1.2, color: GREEN }); reading.put('flatweave-rug', [-1.95, 12.6], 90, { w: 2, d: 1.1, color: '#a4552f' });
curtains(reading, reading.holes[0]!, { color: '#b9a57c' });

const long = meeting(table, [-2.85, 7.7], { rot: 90, seats: 10, w: 3.3, d: 1.05, lamp: false, chair: 'bentwood-chair', chairs: { color: '#4a3325' }, look: { color: '#7d5535', laid: 'own' }, set: false }); table.put('ladderback-chair', [-2.85, 5.68], 0, { color: '#2f4a3e' });
for (const z of [6.8, 8.6]) table.over([-2.85, z], 'pendant-lamp', { drop: 1.25, color: RUST });
const meter = table.on(long, 'taximeter', 0, 0, { turn: 90 }); table.on(long, 'drawing-spread', -0.95, 0, { w: 0.9, d: 0.6 }); table.on(long, 'kettle-and-mug', 0.85, 0.1); table.on(long, 'desk-cup', 0.45, -0.2); table.hang('E', at(6.75), 'pinned-drawings', 1.0, { w: 2.9, h: 1.3 }); table.hang('S', at(-2.85), 'hen-drawing', 1.15, { look: 'front', text: '61', w: 1.1, h: 0.8 }); table.hang('W', at(6.4), 'line-plan', 1.5); table.hang('W', at(8.0), 'hen-drawing', 1.2, { look: 'stair', text: '9', w: 0.8, h: 0.62 }); table.by('W', at(9.6), 'column-radiator', { w: 0.7 });
for (const w of table.holes) curtains(table, w, { color: '#a4552f' });

kitchen(cook, { walls: [{ side: 'E', units: 'fridge . sink dish . hob .' }], color: '#7f9a8c', top: 'butcher', uppers: 'none', things: ['toaster', 'canister-trio', 'dish-rack'], sink: 0.8 });
const small = cook.put('bistro-table', [2.42, 13.1], 0); cook.put('wood-stool', [2.42, 12.45], 0); cook.put('wood-stool', [2.42, 13.75], 180); cook.on(small, 'fruit-bowl');
const kettle = cook.put('numbered-kettle', [4.12, 12.97], 200, { y: 0.93 }), mugs = cook.hang('E', at(11.4), 'hook-board', 1.25, { w: 1.9, h: 0.75, holds: 'mugs', slips: true, full: 0.18 }); cook.by('W', at(9.95), 'recycling-boxes'); cook.hang('N', at(2.75), 'notice-board', 1.2, { w: 0.9 }); const jars = cook.hang('W', at(13.3), 'plain-shelf', 1.45, { w: 1.1, d: 0.2, color: WALNUT }); cook.on(jars, 'canister-trio', -0.2, 0); cook.on(jars, 'desk-cup', 0.36, 0); cook.hang('W', at(10.0), 'wall-clock', 1.8); cook.put('flatweave-rug', [3.15, 11.6], 90, { w: 1.7, d: 0.7, color: '#6f8f7d' });

back.by('W', at(7.62), 'coat-hooks', { w: 1.2 }); back.by('W', at(6.4), 'coat-hooks', { w: 1.2 }); back.hang('S', at(2.45), 'arch-mirror', 0.75, { w: 0.45, h: 1.1 }); back.hang('S', at(3.5), 'hen-drawing', 1.3, { look: 'plan', text: '30', w: 0.72, h: 0.56 }); back.hang('E', at(6.9), 'pinned-drawings', 1.35, { w: 2.6, h: 0.55 }); nook.by('E', at(4.45), 'lockers', { w: 0.9, h: 1.5, color: '#5f7466' }); 
toilet(w1, 'E', 2.75, 'W', 2.75); w1.hang('E', at(2.75), 'sign', 1.42, { text: 'This one rattles', w: 0.5, h: 0.1, look: 'enamel' });
// Under the half landing: the Companion Core on its walnut shelf, between the fuses and the vacuum.
const plank = cupboard.hang('N', at(-0.1), 'plain-shelf', 0.84, { w: 0.8, d: 0.3, color: WALNUT }), core = cupboard.on(plank, 'companion-core', 0, 0.02, { y: 0.87 });
h.core = core; cupboard.hang('N', at(-0.1), 'wall-sconce', 1.18); cupboard.hang('N', at(-0.74), 'fuse-box', 0.8); cupboard.by('N', at(0.62), 'vacuum', { h: 0.95 });

// First floor -----------------------------------------------------------------------------------------------------------
const four = desks(office, [-2.85, 12.34], 90, 2, { w: 1.42, d: 0.72 }); desks(office, [3.55, 12.2], 0, 1, { w: 1.5, d: 0.72 });
const light = office.put('light-table', [0.3, 12.2], 90);
const barre = office.hang('N', at(-2.42), 'barre', 0.42, { w: 3.9, sheets: 6, gone: [4] }); office.hang('N', at(2.95), 'barre', 0.42, { w: 2.8, sheets: 4 }); office.hang('N', at(-2.42), 'pinned-drawings', 1.42, { w: 3.9, h: 0.62 }); office.hang('N', at(2.95), 'pinned-drawings', 1.42, { w: 2.8, h: 0.62 }); office.hang('W', at(12.3), 'hen-drawing', 1.4, { look: 'house', w: 0.72, h: 0.94, text: '' }); office.by('E', at(13.9), 'tube-bin'); office.hang('E', at(12.2), 'hen-drawing', 1.4, { look: 'front', text: '144', w: 1.05, h: 0.78 }); const plumb = office.on(four[0]!, 'plumb-bob', 0.27, -0.2, { in: 'case' });
for (const x of [-2.85, 0.25, 3.55]) office.over([x, 12.3], 'bar-light', { w: 1.7, drop: 1.35, rot: 90 });

const board = study.put('column-board', [-3.35, 5.87], 0, { w: 1.5, d: 0.92 }), cut = study.put('card-corridor', [-1.95, 5.16], 0, { y: 0.76, h: 0.115 }); study.put('work-stool', [-3.4, 6.74], 180, {}, board.group);
study.put('wingback-armchair', [-1.75, 7.35], 300, { color: RUST }); shelves(study, 'W', at(8.4), 2.2); const plans = study.by('S', at(-2.85), 'flat-file', { w: 1.25, color: '#7a6a50' }); study.on(plans, 'small-model', -0.3, 0); study.on(plans, 'book-stack', 0.4, 0); study.hang('S', at(-2.85), 'pinned-drawings', 1.2, { w: 1.9, h: 1.05 }); study.by('W', at(6.55), 'column-radiator', { w: 0.7 }); study.hang('E', at(6.4), 'hen-drawing', 1.35, { look: 'stair', text: '18', w: 0.5, h: 0.62 }); study.over([-2.9, 7.4], 'pendant-lamp', { drop: 0.9, color: '#e9dfc6' }); study.put('flatweave-rug', [-2.9, 7.6], 90, { w: 2.2, d: 1.6 });

const her = deskFor(books, [2.85, 7.9], 90, { w: 1.5, d: 0.75 }); books.by('E', at(5.9), 'filing-cabinet'); books.by('E', at(6.4), 'filing-cabinet'); books.by('W', at(6.6), 'low-bookshelf', { w: 1.2 }); books.hang('W', at(6.6), 'hen-drawing', 1.3, { look: 'stair', text: '21', w: 0.66, h: 0.5 }); books.by('S', at(3.6), 'bookshelf', { w: 1.18 });
const register = books.by('N', at(2.35), 'plinth', { w: 0.55, d: 0.45, h: 1.02, color: WALNUT }), ledger = books.on(register, 'line-book', 0, 0, { text: ['kettle, red'], hands: 4 }); books.hang('E', at(7.9), 'key-board', 1.35, { w: 0.6, h: 0.42 }); books.hang('N', at(4.12), 'wall-clock', 1.75); books.on(her, 'printer', 0.5, -0.12); books.hang('E', at(9.1), 'hen-drawing', 1.4, { look: 'plan', text: '75', w: 0.6, h: 0.48 }); books.over([3.05, 7.9], 'pendant-lamp', { drop: 1.0, color: GREEN });
framed(landing, 'W', 7.45, 1.75, 'stair', '88'); framed(landing, 'W', 6.85, 2.15, 'plan', '131'); framed(landing, 'E', 7.0, 0.2, 'front', '97'); framed(upper, 'W', 7.45, 1.7, 'plan', '203'); framed(upper, 'W', 6.85, 2.0, 'front', '218'); framed(upper, 'E', 7.0, 0.2, 'roof', '240');


// Five paper lamps hang on long cords from the lantern down the open well, one for each floor; after dark one sees from the street how high the stair goes.
const hangs = 13.2 + 2.74; for (const [room, y, x, z, low, w] of [[stairs, 0, WELL, 7.98, 2.35, 0.44], [landing, 3.42, 0.36, 8.4, 2.1, 0.4], [upper, 6.84, 0.6, 7.75, 1.95, 0.39], [top, 9.76, 0.4, 8.2, 2.0, 0.37]] as const) room.put('pendant-lamp', [x, z], 0, { y: Math.round((hangs - y) * 1000) / 1000, drop: Math.round((hangs - y - low) * 1000) / 1000, w, color: '#f2ead8' });
glass.over([0.56, 8.7], 'pendant-lamp', { drop: 1.5, w: 0.36, color: '#f2ead8' });

// Second floor -----------------------------------------------------------------------------------------------------------
const bench = toolBench(models, 'S', at(-3.05), { w: 2.6, tools: false, stools: 1, color: '#7f8f80' }), bench2 = toolBench(models, 'S', at(-0.3), { w: 2.6, tools: false, stools: 1, color: '#7f8f80' });
models.on(bench, 'desk-lamp', 0.9, -0.1); models.on(bench2, 'desk-lamp', -0.9, -0.1); models.on(bench, 'cutting-kit', 0, 0.04, { w: 1, d: 0.5 }); models.on(bench2, 'small-model', 0.4, 0);
const trestles = models.put('trestle-table', [-1.35, 12.12], 0, { w: 1.5, d: 0.8, laid: 'own', color: '#c8a877' }), school = models.on(trestles, 'school-model', 0, 0); models.by('W', at(11.1), 'table-saw', { w: 1.1 }); models.hang('W', at(12.7), 'tool-wall', 1.15, { w: 1.2, h: 0.9 }); const trees = models.over([-1.6, 11.15], 'tree-line', { w: 5.4, drop: 1.0 });
const nest = models.by('N', at(-2.2), 'flat-file', { w: 1.25, color: '#8b9299' }); models.on(nest, 'small-model', -0.25, 0); models.on(nest, 'desk-cup', 0.42, -0.2); models.by('N', at(-3.6), 'open-shelving', { w: 1.2, h: 1.9 }); models.hang('N', at(-2.2), 'pinned-drawings', 1.35, { w: 1.5, h: 0.6 }); models.by('E', at(11.7), 'timber-stack', { w: 1.3, h: 0.4, d: 0.34 }); models.hang('E', at(11.7), 'plain-shelf', 1.4, { w: 1.4, d: 0.24, color: '#b99466' }); for (const x of [-2.9, 0]) models.over([x, 12.6], 'enamel-lamp', { drop: 0.7, color: GREEN });
fireplace(quiet, 'E', at(12.2), {} as never); quiet.put('club-chair', [2.35, 11.35], 60, { color: '#7a4a33' }); quiet.put('club-chair', [2.35, 12.95], 110, { color: '#7a4a33' }); const low = quiet.put('side-table', [2.0, 12.15], 0); quiet.on(low, 'table-lamp', -0.08, -0.05, { h: 0.42 }); quiet.put('flatweave-rug', [2.7, 12.15], 90, { w: 2.3, d: 1.5, color: '#8c3f2c' }); shelves(quiet, 'W', at(13.2), 1.2); curtains(quiet, quiet.holes[0]!, { color: '#d9c7a3' });
const chests = [6.5, 7.8, 9.1].map((z) => archive.put('flat-file', [-3.2, z], 270, { w: 1.25, color: '#3f6a52' })); for (const z of [6.5, 7.8]) archive.put('flat-file', [-2.32, z], 90, { w: 1.25, color: '#3f6a52' });
archive.on(chests[1]!, 'drawing-spread', 0.1, 0.04, { w: 0.85, d: 0.6, turn: 6 }); archive.on(chests[0]!, 'book-stack', -0.3, 0.1); archive.on(chests[2]!, 'drawing-spread', 0, 0, { w: 0.7, d: 0.5, turn: -8 });
const pane = archive.put('leaning-sash', [-2.3, 8.85], 90, { w: 0.62, h: 1.25 }); archive.by('N', at(-3.6), 'folding-table', { w: 1.1, d: 0.6 }); archive.by('N', at(-1.6), 'tube-bin'); archive.hang('E', at(6.4), 'line-plan', 1.5); framed(archive, 'E', 7.4, 1.35, 'plan', '6218', [0.6, 0.48]); framed(archive, 'W', 6.6, 1.35, 'roof', '512'); framed(archive, 'W', 7.3, 1.35, 'stair', '877'); framed(archive, 'W', 8.0, 1.35, 'front', '1304'); archive.over([-2.75, 7.4], 'enamel-lamp', { drop: 0.7, color: GREEN });
plots.by('E', at(8.5), 'plotter', { w: 1.6, colors: ['#f3f0e6', '#3b444b', '#ece0b4', '#f3f0e6'] }); plots.hang('E', at(8.5), 'pinned-drawings', 1.5, { w: 1.7, h: 0.6 }); plots.by('N', at(3.9), 'tube-bin'); plots.by('S', at(3.9), 'waste-bins');
toilet(w2, 'E', 5.9, 'W', 6.1, 5.6); w2.hang('E', at(5.9), 'sign', 1.42, { text: 'Not this one', w: 0.36, h: 0.1, look: 'enamel' }); w2.hang('S', at(4.05), 'hen-drawing', 1.3, { w: 0.34, h: 0.44, look: 'roof' });

// Attic -----------------------------------------------------------------------------------------------------------------
const stand = top.put('drum-table', [0.2, 9.68], 0, { color: WALNUT }), punch = top.on(stand, 'punch-bowl', 0, 0);
const laid = full.put('lath-room', [-0.8, 12.0], 0, { w: 6.6, d: 3.3 }); full.put('sawhorse-set', [3.5, 11.3], 90, { w: 1.8 }); west.put('sawhorse-set', [-3.3, 7.6], 90, { w: 2.2 }); west.by('W', at(9.4), 'ladder', {}); west.put('ladderback-chair', [-1.9, 6.6], 150, { color: '#4a5a50' }); laths.by('E', at(7.4), 'timber-stack', { w: 2.4 }); laths.by('S', at(4.0), 'broom'); laths.by('S', at(3.2), 'mop-bucket'); laths.hang('E', at(8.9), 'tool-board', 1.1, { w: 0.9 });

// Where the stories stop -------------------------------------------------------------------------------------------------
books.place('desk', her, { y: 0.95, seen: 'E' }); table.place('table', long, { y: 0.95, seen: 'S' }); office.place('studio', light, { y: 0.95, seen: 'E' }); cupboard.place('server', core, { y: 1.0, seen: 'S' }); cupboard.place('companion-core', core, { y: 1.05, seen: 'S' });
stairs.place('house-model', house, { y: 1.0, seen: 'S' }); stairs.place('blue-scarf-figure', house, { y: 0.92, seen: 'S' }); stairs.place('hen-house-drawing', nail, { y: 1.38, seen: 'W' });
reading.place('brass-semicolon', page, { y: 0.95, seen: 'W' }); reading.place('red-folder', drawers, { y: 0.6, seen: 'E' }); reading.place('gym-card', card, { y: 1.55, seen: 'E' }); table.place('taximeter', meter, { y: 0.95, seen: 'E' });
cook.place('numbered-kettle', kettle, { y: 1.05, seen: 'W' }); cook.place('mug-board', mugs, { y: 1.6, seen: 'W' });
boots.place('boot-rack', rack, { y: 0.45, seen: 'W' }); boots.place('two-lid-flask', ledge, { y: 1.2, seen: 'W' }); boots.place('dog-bowl', bowl, { y: 0.12, seen: 'S' });
office.place('light-table', light, { y: 0.95, seen: 'S' }); office.place('dance-barre', barre, { y: 0.95, seen: 'S' }); office.place('plumb-bob', plumb, { y: 0.85, seen: 'E' });
study.place('gideon-board', board, { y: 1.0, seen: 'S' }); study.place('cut-out-corridor', cut, { y: 0.88, seen: 'S' }); books.place('number-register', ledger, { y: 1.15, seen: 'S' });
models.place('school-model', school, { y: 0.9, seen: 'N' }); models.place('tree-line', trees, { y: 1.62, seen: 'N' }); models.place('tissue-drawer', nest, { y: 0.6, seen: 'S' });
archive.place('drawing-chests', chests[1]!, { y: 0.95, seen: 'W' }); archive.place('outside-handle-window', pane, { y: 0.8, seen: 'E' }); full.place('lath-classroom', laid, { y: 0.3, seen: 'S' }); top.place('punch-bowl', punch, { y: 0.75, seen: 'S' });

// The row, and what stands outside ----------------------------------------------------------------------------------
h.feature({ type: 'row', left: 1, right: 1, climb: -FALL, party: 'brick', partyColor: BUFF, walls: ['#d2c4a4', '#c0ba9f'], doors: ['#3d5a45', '#51705c'], dormer: 1.3 } as never);
porch(front, 1.35, { w: 2.2, roof: 'flat', posts: { n: 2, style: 'round', size: 0.16, color: STONE }, rail: false, floorColor: STONE } as never);
const g = garden(h), IRONWORK = '#25382f', FENCE = 14.42 + 2.42, AT = [-9.05, 0, 9.05], BRICKS = '#b48f68';
g.path([[-12.9, 15.66], [12.9, 15.66]], { w: 2.3, surface: 'pavers', color: '#cfc7b4' }); g.way({ w: 1.6, surface: 'pavers', color: '#cfc7b4' });
// Railings along the whole terrace, with a gate before each door; on a March morning their shadows lie on the pale stone.
h.site.push(part({ type: 'railings', path: [[-12.8, FENCE], [12.8, FENCE]], h: 1.05, color: IRONWORK, kerb: true, gates: AT.map((x) => ({ at: x + 12.8, w: 1.3, ajar: x === 0 ? 96 : 0 })) } as never));
g.put('sign', [1.04, 14.48], 0, { y: 1.42, w: 0.44, h: 0.32, look: 'brass', text: 'Lintel & Sill\nGideon\nHira\n ' }); g.place('brass-plate', [1.02, 14.5], { y: 1.9, seen: 'S' });

// Somebody came by bicycle, and somebody has watered the two pots.
g.bicycles([3.0, 15.35], 1, 90, ['#a4552f']); g.put('flower-pots', [-1.75, 14.95], 0); g.put('flower-pots', [-3.9, 14.95], 0);

// Behind the house: a terrace, a walled garden, a gate to the lane. The sisters' gardens lie on both sides behind the same bricks.
g.terrace([-4.45, -0.6, 1.72, 4.72], { surface: 'pavers', color: '#bdb4a0' });
const wall = (path: readonly (readonly [number, number])[], more: object = {}): unknown => h.site.push(part({ type: 'garden-wall', path, h: 2.1, t: 0.3, material: 'brick', coping: 'stone', copingColor: STONE, color: BRICKS, ...more } as never));
wall([[-4.72, 4.3], [-4.72, -16.4]]); wall([[4.72, 1.5], [4.72, -16.4]]); wall([[-12.9, -16.55], [12.9, -16.55]], { gates: [{ at: 4.1, w: 1.05, h: 1.85, color: '#3d5a45', ajar: 0 }, { at: 16.0, w: 1.15, h: 1.85, color: GREEN, ajar: 70 }, { at: 21.8, w: 1.05, h: 1.85, color: '#51705c', ajar: 0 }] });
g.path([[1.72, 1.4], [3.1, 0.2], [3.1, -16.4]], { w: 1.15, surface: 'brick', color: '#a5744f' });
g.put('gutter-wall', [-4.46, -4.6], 90, { w: 3.4, h: 1.75, d: 0.18 }); g.place('gutter-wall', [-4.4, -4.6], { y: 1.1, seen: 'E' }); g.put('horse-trough', [-4.05, -6.9], 90, { w: 0.9, h: 0.6, d: 0.42 }); g.put('garden-bench', [1.95, -4.6], 270); g.put('kettle-and-mug', [1.95, -4.05], 250, { y: 0.49 }); g.put('watering-can', [-3.9, -2.6], 30);
// A piece of roof on the ground: here they try what a slate, a valley and a gutter do in the rain.
h.site.push(part({ type: 'canopy', at: [-0.9, -9.4], w: 2.0, d: 1.7, rot: 90, h: 0.34, roof: 'gable', pitch: 35, finish: 'shingle', roofColor: SLATE, posts: 'both', post: 'timber', color: '#9a7a52', drain: 'pipe' } as never));
h.site.push(part({ type: 'espalier', from: [4.5, -11.8], to: [4.5, -4.2], h: 1.9, shape: 'fan', tree: 'pear', old: 0.6 } as never)); g.tree('apple', [-2.6, -12.6], 4.6); g.tree('pear', [-9, -7.5], 5.2); g.tree('apple', [9.2, -9.5], 4.8);
g.border([[-4.5, -8.2], [-4.5, -15.9]], 1.1, { mix: 'cottage', side: 'right' }); g.border([[4.5, -1.2], [4.5, -3.8]], 0.75, { mix: 'cottage', side: 'left' });
g.bicycles([0.6, -15.5], 4, 0); g.bins([-1.6, -15.9], 2, 0, { color: '#6b6a66' });
g.put('umbrella-table', [-2.7, 1.7], 0, { color: '#e9e2cf' }); g.put('kettle-and-mug', [-2.7, 1.7], 40, { y: 0.74 });
g.put('flower-pots', [0.9, 4.2], 0); g.put('flower-pots', [-4.0, 4.1], 90);
// The gardens of the sisters: one grows vegetables, the other dries its washing.
g.kitchenGarden([6.2, -15.6, 11.8, -11.6], { tools: true }); h.site.push({ type: 'washing-line', at: [-8.9, -2.6], w: 5, h: 2.1 } as never); g.border([[-12.6, -16.2], [-5.4, -16.2]], 1.1, { mix: 'cottage', side: 'right' });

export const practiceTownhouse = h.done();
