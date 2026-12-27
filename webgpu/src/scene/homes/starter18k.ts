import { part } from '../house/parts';
import { at, bath, companionCore, end, garden, home, kitchen, mid, pad, pictures, slope } from './kit';

// The top house of a climbing row of four council cottages of 1952: one room down, one room up, and one yellow door.
// Four times the same house, each STEP lower than the last. The family has the north end, the highest, with the old wash-house against its gable.
const W = 4.02, E = 10.18, N = -11.78, S = -5.62, /** Outer width of one house. */ WIDE = 6.6, STEP = 0.3;
/** Between kitchen end and front room; the porch; the wash-house. */ const K = 6.75, PW = 8.5, PN = -7.75, WN = -13.98, WE = 7.4;
/** Front door, porch door and the window over the sink lie in one line. */ const LOOK = -6.95;
const GREY = '#a3a5a3', BRICK = '#4c4a4d', ROOF = '#45474a', WHITE = '#eeeeea', YELLOW = '#fbd000', CREAM = '#efeadc', STONE = '#8f8c84', BOARDS = { kind: 'oak', color: '#a9825a' } as const;
/** The street, the front strip, the back terrace, the play grass, the top bed; where the first two end and all begin in the north. */
const STREET = 15, FRONT = -0.5, BACK = -0.12, PLAY = 0.48, TOP = 1.08, T1 = -0.4, T2 = -4.6, T3 = -8.9, /** The allotments behind the wall with the snail. */ PLOTS = 1.56, FN = -15.5, FS = -5.6, /** The way up through the garden, in line with the garden door. */ WAY = -10.92;

const lot = { w: 30, d: 32, street: 'E', ground: 'lawn', context: 'suburb' } as const;
const h = home({
  id: 'starter18k', name: 'Grey Starter Cottage', styleKey: 'cottage', joinery: '#e8e4d8', mouldings: 'plain', number: 7, style: 'The top house of a climbing row of four grey cottages: one room down, one room up, and one yellow door',
  people: [
    { id: 'beatriz', name: 'Beatriz', age: 33, does: 'drives the paper and glass lorry from five to one', room: 'Bedroom under the roof' }, { id: 'tiago', name: 'Tiago', age: 35, does: 'printer without a press, writes applications at the dormer desk', room: 'Bedroom under the roof' },
    { id: 'leo', name: 'Leo', age: 6, does: 'year one, keeps his office in the tent, employs a snail', room: 'Bedroom under the roof' },
  ],
  because: {
    'guest-toilet': 'There is one, and everybody comes past the kitchen to it: the house has one room down.', through: 'It is the old wash-house, which one always entered from the kitchen.',
    toilets: 'The row was built with one wash-house for each family, and nobody has added a second.', baths: 'The row was built with one wash-house for each family, and nobody has added a second.',
    'private-door': 'There is one room under the roof, and all three sleep in it; a curtain parts the bed from the desk.', large: 'It is bedroom, office and Leo\'s corner in one, parted by a curtain.', 'school-desk': 'Leo is six and writes at the yellow table, beside whoever cooks.',
    long: 'It is the garden side of the one room, and open to the other side along most of its length.', 'little-glass': 'Two dormers are what a council roof of 1952 has; the desk stands in the larger one.',
    'false-parts': 'The row was built with a range in every house and its stacks over the walls that two houses share. The ranges are gone; the stacks belong to both sides and stay.',
    'blank-wall: south front': 'The next house of the row stands against it.',
    'door-climb': 'The house stands at the top of its street, and the five steps are what one remembers of it.', 'sofa-group': 'The sofa was short enough to leave room for the tent.', view: 'The front looks at its street like every house of the row; the wide window over the sink and the desk look up the garden.',
  },
  lot: {
    ...lot, winter: { frost: 0.35 }, land: {
      ...slope(lot, [-0.95, -0.5, -0.1, 1.5], { house: [3.8, 10.4], across: -1.35, uneven: 0.04 }), street: { climb: -STEP / WIDE },
      country: { kind: 'cityhill', opens: 90, drop: 30, rise: 25, woods: 0.15, settled: 'town' },
      pads: [
        pad([10.4, N - 0.2, 14.3, FS + 0.05], FRONT), ...[1, 2, 3].map((n) => pad([10.4, -5.35 + (n - 1) * WIDE, 14.3, -5.45 + n * WIDE], FRONT - n * STEP)), pad([9.4, -15.45, STREET, N - 0.6], -0.72),
        pad([T1, FN, 3.8, FS], BACK), ...[1, 2, 3].map((n) => pad([1.6, -5.35 + (n - 1) * WIDE, 3.8, -5.45 + n * WIDE], BACK - n * STEP, { graded: true })), pad([T2, FN, T1 - 0.3, FS], PLAY, { wall: { kind: 'brick', color: BRICK, cap: '#8b8985' } }), pad([T3, FN, T2 - 0.3, FS], TOP, { wall: { kind: 'brick', color: BRICK, cap: '#8b8985' } }), pad([-14.9, -15.9, T3 - 0.3, 15.9], PLOTS, { wall: { kind: 'dry-stone', color: STONE, over: 0.36 } }),
      ],
    },
  } as never,
  palette: { wall: GREY, trim: WHITE, roof: ROOF, accent: YELLOW, door: YELLOW, interior: CREAM, fittings: 'chrome', keep: ['wall', 'door', 'roof', 'trim'] },
  window: { w: 1.2, h: 1.2, sill: 0.9, grid: '2x2', frame: WHITE }, doors: { color: '#e9e4d6', w: 0.8, h: 2 },
});
const ground = h.storey('l1', { name: 'Ground floor', outline: [[W, N, E, S], { box: [W, WN, WE, N], h: 2.3, material: 'brick', color: BRICK }], ceiling: 2.4, floor: 'oak', material: 'stucco', plinth: { h: 0.6, material: 'brick', color: BRICK } });
const upper = h.storey('l2', { name: 'Under the roof', over: ground, outline: [[W, N, E, S]], knee: 0.9, ceiling: 2.4, floor: 'oak', material: 'stucco' });
// The eaves are in the rectangle, so that the roof ends at the party wall and at the gable.
h.roof([W - 0.2, N, E + 0.2, S], { from: upper, type: 'gable', ridge: 'z', pitch: 45, finish: 'slate', color: ROOF, overhang: 0.06, gableWindow: false, gutters: true, chimney: { at: [7.1, S - 0.42], w: 0.68, d: 1.05, h: 1.25, material: 'brick', color: BRICK } });
h.roof([W, WN, WE, N], { from: ground, type: 'shed', high: 'S', pitch: 12, finish: 'slate', color: ROOF, overhang: 0.12, gutters: true });

const porch = ground.room('Porch', [PW, PN, E, S], { use: 'foyer', for: ['beatriz', 'tiago', 'leo'], floor: { kind: 'tile', color: '#7d5a4b' } });
const stairs = ground.room('Stairs with the library', [K, N, E, N + 1.24], { use: 'hall', for: ['beatriz'], floor: BOARDS, ceiling: { kind: 'flat' } });
const front = ground.room('Front room with the tent', [K, N + 1.24, E, PN], { use: 'living', for: ['beatriz', 'tiago', 'leo'], floor: BOARDS, ceiling: { kind: 'flat' } });
const way = ground.room('Way in', [K, PN, PW, S], { use: 'living', floor: BOARDS, ceiling: { kind: 'flat' } });
const kitch = ground.room('Kitchen end with the folding table', [W, N, K, S], { use: 'kitchen-dining', for: ['tiago', 'beatriz'], floor: { kind: 'linoleum', color: '#8a9a8c' } });
const wash = ground.room('Wash-house with shower', [W, WN, WE, N], { use: 'bath', for: ['beatriz'], floor: { kind: 'tile', color: '#9aa09c' }, walls: { kind: 'painted-brick', color: '#e6e7e0' } });
const loft = upper.room('Bedroom under the roof', [W, N, E, S], { use: 'bed-primary', for: ['beatriz', 'tiago', 'leo'], ceiling: { kind: 'vault', rise: 3 }, floor: { kind: 'oak', color: '#c9bda6' }, palette: { accent: '#c79a3a', fabric: '#7c8a93' } });
front.open(stairs); front.open(way); front.open(kitch); way.open(kitch); stairs.open(kitch);
const stair = stairs.stairs(upper, 'E', 0, 'N', { kind: 'L', turn: 'left', split: 0.214, w: 0.9, going: 0.25, style: 'timber' });
// Square bars, as the council had them made by the hundred.
Object.assign(upper.look, { balustrades: [{ from: [stair.hole.x0, stair.hole.z1], to: [stair.hole.x1, stair.hole.z1], style: 'timber' }] });

porch.frontDoor('E', at(LOOK), { leaf: 'single', color: YELLOW, stoop: { w: 1.5, depth: 0.6, steps: 3, material: 'concrete', color: '#a19f9a', rail: { style: 'timber', color: '#75644f' } }, canopy: { kind: 'flat', depth: 0.8, extend: 0.5, supports: 'brackets', color: WHITE } } as never);
porch.window('E', end(0.12), { w: 0.35, h: 1.5, sill: 0.6, grid: 'none' });
const inner = porch.door(way, at(LOOK), { style: 'glazed', w: 0.84 }), scullery = kitch.door(wash, end(0.14), { color: '#7d8a80' });
const east = front.window('E', at(-8.95)); kitch.outside('W', at(-10.92), { leaf: 'glazed', w: 0.85, color: WHITE }); wash.outside('W', mid(), { leaf: 'single', w: 0.8, color: '#7d8a80' });
kitch.window('W', at(-9.22)); kitch.window('W', at(-7.3), { w: 1.8, h: 1.05, sill: 1.05 });
stairs.window('N', at(9.6), { w: 0.32, h: 0.46, sill: 1.7, grid: 'none' }); wash.window('N', mid(), { w: 0.6, h: 0.45, sill: 1.55, grid: 'none' });
const street = loft.dormer('E', at(east), 1.7), back = loft.dormer('W', at(-8.7), 2.5, 'flat');

// Porch: two hooks, one shelf, the runner cut from a conveyor belt.
porch.put('patterned-rug', [9.3, LOOK], 90, { w: 0.7, d: 1.3, pattern: 'solid', color: '#3a3c3d' });
porch.by('S', at(9.08), 'coat-hooks', { w: 0.92, wears: ['parka', 'denim', 'small raincoat', 'scarf'], colors: ['#5a5f3f', '#5f86ad', '#d5482c', '#8c2f2d'], hooks: 'iron' }); porch.by('S', at(9.3), 'shoe-line', { w: 0.9, pairs: ['boots', 'trainers', 'small wellingtons'], colors: ['#7a5a34', '#3b3d42', '#c8a02f'] }); porch.by('N', at(9.6), 'key-board', { w: 0.34, y: 1.45 });
const keys = porch.by('N', at(8.98), 'plain-shelf', { w: 0.62, y: 1.22 }); porch.on(keys, 'lunch-tin', -0.1, 0, { color: '#c2532f' }); porch.on(keys, 'small-toy', 0.2, 0, { n: 5 });

// Front room: the sofa from the depot under the type case, the tent roped to its leg, to the radiator and to the third stair.
const sofa = front.by('S', end(0.04), 'loveseat', { w: 1.5, color: '#6b4a34' }), drawer = front.by('S', end(0.22), 'type-drawer', { w: 1.1, y: 1.12 }), warm = front.by('E', at(-9.14), 'panel-radiator', { w: 0.76, h: 0.6 });
const tent = front.put('ridge-tent', [7.62, -9.55], 90, { color: '#3a7a34', lumens: 16, ropes: [[-0.75, 0.32, 1.35], [0.55, 0.5, 2.25], [0.62, 0.6, 1.75]] }), snail = front.put('snail-box', [8.86, -9.95], 80, {});
front.put('toy-cows', [8.75, -9.1], 25, { n: 4, lying: 2, fence: true }); front.hang('E', at(-10.05), 'child-drawings', 1.0, { names: ['tent', 'bus', 'sun', 'fish'], w: 0.8, h: 0.62 });
const jacket = way.by('E', end(0.12), 'on-hooks', { w: 0.45, y: 0.82, wears: ['jacket'], colors: ['#3b3d42'], buttons: ['#8c8f92', '#8c8f92', '#8c8f92', '#8c8f92', '#1f3566'], mended: 'left', hook: 'brass' });

way.by('N', 0.15, 'floor-lamp', { h: 1.5 }); way.by('S', at(7.6), 'low-bookshelf', { w: 1, h: 0.75, d: 0.28 }); way.by('S', at(7.6), 'wall-sheet', { w: 0.6, h: 0.42, y: 1.35 });
// One novel lies on each step, against the wall; the fourteenth is being read.
const books = stairs.by('N', at(8.0), 'step-books', { w: 2.4, h: 1.6, n: 10, y: 0.75 }); stairs.by('E', at(-10.8), 'step-books', { w: 0.5, h: 0.38, n: 2, y: 0.374 });
const map = stairs.by('E', at(-11.25), 'wall-sheet', { w: 0.5, h: 0.36, y: 1.95, n: 6 });

// Kitchen end: the sink looks up the garden; everything else is within three steps.
kitchen(kitch, { walls: [{ side: 'W', units: '. sink .', from: 3.12 }, { side: 'S', units: '. hob . fridge', to: 2.5 }], color: '#dfe2d8', top: 'butcher', uppers: 'open', sink: 1, fridge: { w: 0.6, h: 1.5, color: '#e9e8e0' }, range: { color: '#e9e8e0' }, things: ['kettle-and-mug', 'dish-rack'] }).things.filter((t) => t.item.type === 'range-hood').forEach((t) => Object.assign(t.item, { finish: 'steel', color: '#e4e3da' }));
const toaster = kitch.put('toaster', [4.86, -5.98], 180, { y: 0.9, label: '#2f8a46' }); kitch.put('bread-bin', [4.3, -6.62], 90, { y: 0.9 });
const table = kitch.by('W', at(-9.22), 'folding-table', { w: 1.2, d: 0.75, color: '#f0c832' });
for (const [p, r] of [[[5.26, -9.54], 270], [[5.26, -8.94], 270], [[4.5, -10.12], 0]] as const) kitch.put('bentwood-chair', p, r, { color: '#6e4d33' });
const shelf = kitch.by('N', at(4.98), 'plain-shelf', { w: 0.76, y: 1.52, color: '#c9a876' }), jars = kitch.on(shelf, 'coin-jars', 0, 0, { w: 0.74, text: ['Rent', 'Food', 'Light', 'Shoes', 'Sea', 'Stamps', ''], fill: [0.7, 0.5, 0.35, 0.3, 0.55, 0.15, 0] }), yellow = kitch.by('N', at(5.0), 'tester', { text: '_PROPERTY OF\n_THE COLLEGE' });
kitch.on(table, 'page-fan', -0.3, 0.02, { n: 4 }); kitch.on(table, 'hand-lens', 0.06, 0.12); kitch.on(table, 'food-bowl', 0.34, -0.06, { n: 3 });
const ironing = kitch.by('N', at(5.58), 'ironing-board', { leaning: true, w: 0.34 });

const tray = wash.by('E', 0.02, 'tray-shower', { side: 'left', w: 0.76, drawn: 0.4, cloth: '#e3e0c8' }), wet = bath(wash, { with: ['toilet', 'basin', 'washer'], at: { washer: ['S', 4.55], basin: ['N', 4.86] } });
const sign = wash.by('E', at(-12.68), 'sign', { look: 'enamel', text: 'WET. DO\nNOT TOUCH', color: '#1f4e8c', ink: '#f4f2ea', y: 2.02, w: 0.34, h: 0.22 });
const orange = wash.by('S', at(5.44), 'on-hooks', { w: 0.5, wears: ['work-jacket'], colors: ['#e0702a'] }); wash.by('S', at(5.44), 'shoe-line', { w: 0.36, pairs: ['boots'], colors: ['#8a6a3a'] });
const high = wash.by('S', at(4.5), 'plain-shelf', { w: 0.74, y: 1.36 }); wash.on(high, 'towel-stack', -0.16); wash.put('mop-bucket', [5.66, -13.57], 30);

// Upstairs a curtain hangs along the ridge: sleep to the street, work to the garden, Leo's bed under the slope.
const sleep = loft.by('S', at(8.65), 'headboard-bed', { w: 1.4, d: 2, h: 1, color: '#7c8a93', quilt: 'stripe' }), wedding = pictures(loft, 'S', at(9.05), 'framed-print', { w: 0.3, h: 0.4, eye: 1.45 });
const [hers, his] = [9.58, 7.72].map((x) => loft.by('S', at(x), 'nightstand', { w: 0.36, d: 0.34, h: 0.5 })) as [ReturnType<typeof loft.by>, ReturnType<typeof loft.by>];
loft.on(hers, 'open-book', 0, 0.02); loft.on(his, 'table-lamp', 0, 0, { h: 0.36 });
const sill = loft.by('E', at(street), 'core-shelf', { w: 1, d: 0.24, y: 1 }), core = companionCore(loft, sill), card = loft.on(sill, 'standing-card', 0.3, 0, { text: '^SNAIL\nIS WORKING', color: '#f4efe0' }), bench = loft.put('trestle-bench', [5.0, -9.05], 0, { w: 1.5, d: 0.7 });
loft.put('dining-chair', [5.05, -8.4], 180, { color: '#7a5a3c' }); loft.on(bench, 'desk-lamp', -0.55, -0.15); loft.on(bench, 'laptop', 0.05, 0);
const file = loft.put('volumes', [5.95, -9.05], 90, { n: 1, w: 0.09, h: 0.32, d: 0.26, text: 'Later', color: '#8b8e90', y: 0 });
loft.put('room-curtain', [7.12, -7.5], 90, { w: 3.5, h: 2.15, drawn: 0.42, color: '#b9694a' });
loft.by('S', at(6.25), 'wardrobe', { w: 1.2, h: 2, d: 0.58, color: '#d9d4c6' }); loft.put('single-bed', [4.58, -6.62], 180, { w: 0.8, d: 1.7, h: 0.6, quilt: 'check' });
loft.put('patterned-rug', [8.65, -9.2], 90, { w: 0.8, d: 1.6, pattern: 'stripe', color: '#8f6a4a' }); loft.put('patterned-rug', [5.9, -7.6], 0, { w: 1.3, d: 1.7, pattern: 'flatweave' }); loft.put('toy-box', [5.0, -11.4], 180, { w: 0.8 }); const cases = loft.put('low-bookshelf', [8.7, -10.45], 0, { w: 1.6, h: 0.7, d: 0.28 }); loft.on(cases, 'material-samples', -0.45, 0, { n: 5 }); loft.on(cases, 'small-toy', 0.5, 0, { n: 12 });
loft.hang('S', at(5.12), 'child-drawings', 1.0, { names: ['wave', 'kite'], w: 0.6, h: 0.45, rows: 1 });

const g = garden(h);
/** The south walls of the houses of the row, and the ways to their doors. */
const party = [0, 1, 2, 3].map((n) => -5.4 + n * WIDE), gates = [0, 1, 2, 3].map((n) => LOOK + n * WIDE);
h.feature({ type: 'row', left: 3, climb: STEP, pairs: true, dormer: 1.5, partyColor: BRICK, doors: ['#8fa492', '#6b4a35', '#80858a'] });

// Before the houses: a strip each behind a grey wall as high as a knee, two steps up from the pavement and three to the door.
const knee = { surface: 'stucco', color: '#9b9d9b', cap: '#8b8985', t: 0.22 };
gates.forEach((z, n) => {
  g.steps([14.98, z], 'W', 2, { w: 1.3, style: 'concrete', color: '#a19f9a' }); g.path([[11.9, z], [14.1, z]], { w: 1.2, surface: 'concrete' });
  g.wall([[14.55, z - 0.75], [14.55, n === 0 ? N - 0.1 : party[n - 1]! + 0.12]], 0.36, knee); g.wall([[14.55, z + 0.75], [14.55, party[n]! - 0.12]], 0.36, knee); g.wall([[10.6, party[n]!], [14.66, party[n]!]], 0.36, knee);
});
g.wall([[10.6, N - 0.2], [14.66, N - 0.2]], 0.36, knee);
g.bed([10.55, -9.9, 11.15, -8], { mix: 'cottage' }); const bins = g.put('labelled-bins', [13.8, -10.8], 90);
g.drive([9.8, -15.3, STREET, -12.7], { surface: 'concrete', car: false });
g.path([[9.8, -14.95], [3.6, -14.95], [2.4, -13.6]], { w: 1, surface: 'concrete' });

// The lowest step of the garden: slabs before both doors, a table, one chair where the evening sun comes past the wash-house.
g.terrace([0.9, -14.1, 3.75, -5.9], { surface: 'concrete' }); g.put('picnic-table', [2.1, -7.6], 90, { w: 1.6, d: 1.35 }); g.put('ladderback-chair', [3.2, -14.05], 270, { color: '#7a5a3c' });
// The second: beans in the sun, a fern where there is none, a line with somebody's orange trousers. The third: the wall with the snail and a way out to the allotments.
g.steps([T1 + 0.75, WAY], 'W', 4, { w: 1.2, style: 'brick', color: BRICK }); g.steps([T2 + 0.75, WAY], 'W', 4, { w: 1.2, style: 'brick', color: BRICK });
g.path([[0.9, WAY], [T1 + 0.85, WAY]], { w: 1, surface: 'concrete' }); g.path([[-1.8, WAY], [T2 + 0.85, WAY]], { w: 0.8, surface: 'flagstone' }); g.path([[-6.3, WAY], [T3 + 1, WAY]], { w: 0.8, surface: 'flagstone' }); g.steps([T3 + 0.72, WAY], 'W', 3, { w: 1.1, style: 'stone', color: STONE });
g.put('washing-line', [-2.6, -8.1], 90, { w: 4, washing: ['trousers', 'shirt', 'sheet', 'socks'], colors: ['#e0702a', '#8fa5b5', '#efeadc', '#c8432f'] });
h.site.push(part({ type: 'crop-rows', at: [-2.65, -13.6], rot: 180, w: 3.4, crops: ['beans', 'tomatoes', 'leeks', 'lettuce'] } as never)); g.bed([-1.9, -6.7, -0.9, -5.8], { mix: 'woodland' });
g.put('chalk-arrow', [T3 + 0.095, -9.6], 90, { y: 1.34 });
g.put('garden-bench', [-6.6, -14.9], 0, { w: 1.4 }); g.tree('apple', [-7, -7.4], 3.2);
g.path([[-10.4, -16], [-10.4, 16]], { w: 1.2, surface: 'gravel' }); for (const z of [-13, -7.6, -1.5, 4.5, 10.5]) g.kitchenGarden([-14.6, z - 1.7, -11.4, z + 1.7], { tools: z === 4.5, ground: false });

// What the others keep behind their houses.
g.put('greenhouse', [-6.4, -3.4], 0, { w: 2.6, d: 1.9 }); g.put('sandbox', [-3, 4.4], 0); g.put('swing-set', [-6, 4.6], 90); g.put('washing-line', [-1.6, 11.3], 90, { w: 3.6, washing: ['sheet', 'towel', 'shirt'] });

// The house at the lower end has its gutter mended.
g.put('scaffold', [11.3, 9.6], 90, { w: 3, h: 4.6, lifts: 2, ladder: false });

// Fences: boards to the north, pales one can talk over between the gardens of the row.
g.fence([[3.6, -15.75], [T3 - 0.3, -15.75]], { style: 'privacy', h: 1.6, color: '#7f7567' });
for (const z of party) g.fence([[3.5, z], [T3 - 0.3, z]], { style: 'picket', h: 1, color: '#8d8474' });

for (const [id, it] of [['green-tent', tent], ['type-drawer', drawer], ['snail-office', snail], ['depot-sofa', sofa]] as const) front.place(id, it);
way.place('interview-jacket', jacket, { y: 1.5 });
for (const [id, it] of [['folding-table', table], ['six-jars', jars], ['yellow-tester', yellow], ['ironing-board', ironing]] as const) kitch.place(id, it);
kitch.place('green-toaster', toaster, { seen: 'N' }); kitch.place('snail-office', [4.75, -10.9], { y: 0.1, seen: 'E' }); front.place('yellow-tester', [8.35, -9.35], { y: 0.3, seen: 'S' }); g.place('joint-wall', [T3 + 0.05, -9.6], { y: 0.34, seen: 'E' }); g.place('four-bins', [13.8, -10.8], { y: 0.9, seen: 'E' });
for (const [id, it] of [['stair-library', books], ['bus-map', map]] as const) stairs.place(id, it);
for (const [id, it] of [['wet-sign', sign], ['orange-gear', orange]] as const) wash.place(id, it);
for (const [id, it] of [['dormer-desk', bench], ['refusal-file', file], ['companion-core', core], ['wedding-photo', wedding]] as const) loft.place(id, it);
void tray; void inner; void scullery; void back; void warm; void wet; void sleep; void bins; void card;
export const starter18k = h.done();
