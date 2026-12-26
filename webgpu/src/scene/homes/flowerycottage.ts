import { part } from '../house/parts';
import { at, bath, bed, companionCore, dining, end, garden, home, kitchen, mid, pad, shelves, wardrobe } from './kit';

// A roof as low as the hollyhocks: from the lane it is all flowers and thatch, and behind it the house drops a whole floor to the lake.
// One walks in at the height of the lane. The dining room is open to the rafters, because a banner of four metres hangs in it; a glass room leans against the lake side; and one goes down to bed, to a room beside the reeds that was a boat store.
// Outside walls from west to east, and from the lake to the lane.
const W = -6.3, E = 6.2, N = -1.5, S = 5.7;
/** Sitting room and study end here, the kitchen side begins there, larder. */ const A = -2.55, C = 2.55, L = 4.95;
/** The glass room and the bedroom under it. */ const GW = -1.3, GE = 3.4, GN = -5.2;
/** Fronts of study, porch, kitchen and larder. */ const Q = 2.8, P = 3.85, K = 2.1, H = -0.3, /** Between the small toilet and the larder. */ T = 0.15, PW = -0.45;
const BOARD = '#4e8580', WHITE = '#f5f2e9', REED = '#9b8763', STONE = '#87857c', LIME = '#efeadd';
const LANE = 2.45, LAKE = -0.85;

const lot = { w: 28, d: 36, street: 'S', ground: 'meadow', context: 'rural' } as const;
const h = home({
  id: 'flowerycottage', name: 'Flowery Cottage', styleKey: 'cottage', style: 'A thatched cottage as low as its hollyhocks, with a whole second floor behind it on the lake',
  people: [
    { id: 'malia', name: 'Malia', age: 44, does: 'draws the plants of the county, from life', room: 'Bedroom' },
    { id: 'sione', name: 'Sione', age: 46, does: 'mends banners at home and textiles in the county museum', room: 'Bedroom' },
  ],
  lot: {
    ...lot, water: { y: LAKE } as never, land: {
      uneven: 0.1, street: { y: LANE + 0.02, climb: 0 },
      heights: [[-14, 18, LANE], [0, 18, LANE], [14, 18, LANE], [-14, 12, LANE + 0.05], [0, 12, LANE], [14, 12, LANE], [-14, 6, LANE - 0.05], [14, 6, LANE - 0.1], [-5, 8, LANE], [5, 8, LANE], [-14, 4.2, 2.35], [14, 4.2, 2.3], [-9, 4.4, 2.42], [9, 4.4, 2.42], [-14, 2, 1.6], [14, 2, 1.5], [-14, -2, 0.15], [14, -2, 0.1], [-8.5, -2.3, -0.02], [8.3, -2.3, -0.02], [-8.5, -4, -0.1], [8.3, -4, -0.12], [-14, -7, -0.25], [14, -7, -0.3], [-14, -10, -0.7], [0, -10.4, -0.7], [14, -9.6, -0.7], [-14, -13, -1.5], [0, -13.4, -1.6], [14, -13, -1.5], [0, -20, -2.6]],
      country: { kind: 'lakeside', opens: 0, drop: 0.85, rise: 40, water: 'lake', shore: 'grass', woods: 0.6, rock: 'slate', settled: 'farms' },
      pads: [pad([W - 0.4, 2.6, E + 0.4, S + 1.6], LANE), pad([W - 0.4, GN - 1.2, E + 0.4, 0.9], -0.1)],
    },
  } as never,
  palette: { wall: BOARD, trim: WHITE, roof: REED, accent: '#c9564b', door: BOARD, interior: LIME, material: 'timber', fittings: 'old-brass', keep: ['wall', 'door', 'roof', 'trim'] },
  because: {
    'reach: Boat things and tools': 'It is a boat store: one comes to it wet, from the jetty.',
    'through: Toilet by the wash room': 'It is for hands full of wet silk. Guests go down to the lake, where there is a window with ivy in it.',
    'spare-rooms': 'Two trades live here: the banner takes the dining room and the plants take the glass room.',
    'kitchen-garden': 'The front door, two steps from the kitchen, opens into the garden that matters here; on the lake side the kitchen is a storey up.',
    long: 'It is one room round a corner, with the tub under the round window at its end.',
    'view: Kitchen': 'Whoever cooks looks over the flowers and at who comes up the path; the lake belongs to the table and the glass room.',
    'small-windows: Glass room': 'Its panes stand side by side in thin posts, wall to wall on three sides.',
  },
  window: { w: 1.5, h: 1, sill: 0.85, grid: '2x2', frame: WHITE }, doors: { color: '#dfe3d6', h: 2 },
});

const low = h.storey('l1', { name: 'By the lake', ceiling: 2.35, floor: 'oak', material: 'stone', wallColor: STONE, trimColor: WHITE, outline: [[W, N, A, 1.75], [A, N, H, 0.6], [A, 0.6, -1.5, 5.6], [GW, GN, GE, N], [GE, N, E, 0.9]] });
const top = h.storey('l2', { name: 'By the lane', over: low, knee: 2.4, ceiling: 2.4, floor: 'oak', material: 'timber', trimColor: WHITE, outline: [[W, N, E, S], { box: [GW, GN, GE, N], h: 2.4 }] });
h.roof([W, N, E, S], { from: top, y: top.y + 2.4, type: 'gable', ridge: 'x', pitch: 50, overhang: 0.42, finish: 'thatch', color: REED, ends: { E: 'half-hip', W: 'half-hip' }, halfHip: 0.45, gableWindow: false,
  dormers: [{ side: 'N', at: 0.7, w: 3, h: 1.35, style: 'eyebrow' }, { side: 'S', at: 0.35, w: 1.7, h: 1, style: 'eyebrow' }],
  chimney: { at: [-4.4, 2.4], w: 0.95, d: 0.75, h: 1.2, material: 'stucco', color: '#efeae0' } } as never);
h.roof([GW, GN, GE, N], { from: top, type: 'aframe-glass', ridge: 'z', pitch: 13, overhang: 0.05, ends: { S: 'abut' } } as never);

/** Lamps that somebody has hung, and none sunk into a ceiling of 1800. */
const BARE = { fixtures: { ceiling: 'none', pendants: 0 } } as object;
// Rooms ---------------------------------------------------------------------------------------------------------
const lobby = low.room('Lobby', [A, N, H, 0.6], { ...BARE, walls: { kind: 'plaster', color: '#e9e3d3' }, use: 'hall', floor: 'stone' }), shaft = low.room('Stairs', [A, 0.6, -1.5, 5.6], { ...BARE, walls: { kind: 'shiplap', color: '#e3e4d6' }, use: 'hall' });
const sleep = low.room('Bedroom', [GW, GN, GE, N], { ...BARE, walls: { kind: 'plaster', color: '#dbe3de' }, use: 'bed-primary', for: ['malia', 'sione'] });
const tub = low.room('Bathroom, by the window', [W, N, -4.3, 0.1], { ...BARE, walls: { kind: 'wainscot', color: '#eef0ea', lower: '#8fb0ad', h: 1.1 }, use: 'bath', floor: 'slate' }), wash = low.room('Bathroom', [W, 0.1, A, 1.75], { ...BARE, walls: { kind: 'wainscot', color: '#eef0ea', lower: '#8fb0ad', h: 1.1 }, use: 'bath', floor: 'slate' });
const wc = low.room('Guest toilet', [-4.3, N, A, 0.1], { ...BARE, walls: { kind: 'wainscot', color: '#efe9da', lower: '#8fb0ad', h: 1.1 }, use: 'powder', floor: 'slate' }), store = low.room('Boat things and tools', [GE, N, E, 0.9], { ...BARE, walls: { kind: 'stone', color: '#b9b3a4' }, floor: 'stone' });
const table = top.room('Dining room', [A, N, C, P], { ...BARE, walls: { kind: 'plaster', color: '#ece2cc' }, use: 'dining', for: ['malia', 'sione'], ceiling: { kind: 'vault', rise: 4 } });
const head = top.room('Head of the stairs', [A, P, PW, S], { ...BARE, walls: { kind: 'plaster', color: '#ece2cc' }, use: 'hall' }), porch = top.room('Porch', [PW, P, C, S], { ...BARE, walls: { kind: 'shiplap', color: '#cfdad2' }, use: 'foyer', floor: 'slate', ceiling: { kind: 'vault', rise: 1.6 } });
const glass = top.room('Glass room', [GW, GN, GE, N], { ...BARE, use: 'sunroom', for: ['malia'], floor: 'pavers', ceiling: { kind: 'glass' } });
const sitting = top.room('Sitting room', [W, N, A, Q], { ...BARE, walls: { kind: 'wainscot', color: '#eadfc6', lower: '#a9b79f', h: 0.95 }, use: 'living', for: ['malia', 'sione'], ceiling: { kind: 'timber', color: '#e4dcc6' } }), study = top.room('Study', [W, Q, A, S], { ...BARE, walls: { kind: 'wainscot', color: '#d9cfae', lower: '#8f7a55', h: 0.95 }, use: 'study', for: ['malia', 'sione'] });
const cook = top.room('Kitchen', [C, K, E, S], { ...BARE, walls: { kind: 'plaster', color: '#f0e8d4' }, use: 'kitchen', for: ['malia', 'sione'], floor: 'slate' });
const dye = top.room('Wash room', [C, N, L, K], { ...BARE, walls: { kind: 'tile', color: '#e6ebe6', h: 1.5 }, use: 'laundry', for: ['sione'], floor: 'slate' }), small = top.room('Toilet by the wash room', [L, N, E, T], { ...BARE, use: 'powder', walls: { kind: 'wainscot', color: '#efe9da', lower: '#8fb0ad', h: 1.1 }, floor: 'slate' }), larder = top.room('Larder', [L, T, E, K], { ...BARE, walls: { kind: 'plaster', color: '#f2efe4' }, floor: 'slate' });
lobby.open(shaft); tub.open(wash); table.open(head);

// Doors and windows ---------------------------------------------------------------------------------------------
const front = porch.frontDoor('S', at(0.3), { w: 0.95, h: 2, leaf: 'glazed', color: BOARD });
porch.window('S', at(1.65), { w: 1.5, h: 1.25, sill: 0.7 });
porch.door(table, 0.1, { style: 'glazed', w: 0.9 }); head.door(study, mid(0.1), { w: 0.8 });
table.door(sitting, 0.35, { w: 0.85 }); table.door(cook, 0.3, { w: 0.85, swing: 'out' }); cook.door(dye, 0.6, { w: 0.8 }); small.door(dye, at(-0.34), { w: 0.68, swing: 'out' }); cook.door(larder, at(5.72), { w: 0.7 });
table.door(glass, 0.35, { style: 'french', w: 1.5 }); table.window('N', 0.12, { w: 0.85, h: 1.9, sill: 0.25, grid: '2x2' });
sitting.window('N', at(-4.4), { w: 2.3, h: 1.6, sill: 0.5, grid: '2x2' });
sitting.window('W', at(0.6), { h: 1.2, sill: 0.65 }); study.window('S', at(-4.5)); study.window('W', at(4.3), { w: 1 });
cook.window('S', at(4.4), { sill: 0.95, h: 0.95 }); cook.window('E', at(3.65), { w: 0.9, sill: 1.05, h: 0.95 }); dye.window('N', at(4.3), { w: 1 }); small.window('N', at(5.24), { w: 0.4, h: 0.6, sill: 1.3, grid: 'none' }); larder.window('E', at(1.15), { w: 0.5, h: 0.5, sill: 1.3, grid: 'none' });
for (const x of [-0.65, 0.49, 1.63, 2.77]) glass.window('N', at(x), { type: 'glass', w: 1.08, h: 1.75, sill: 0.45, grid: 'vertical' });
for (const z of [-4.5, -3.35]) glass.window('W', at(z), { type: 'glass', w: 1.05, h: 1.75, sill: 0.45, grid: 'vertical' });
for (const z of [-4.5, -3.35]) glass.window('E', at(z), { type: 'glass', w: 1.05, h: 1.75, sill: 0.45, grid: 'vertical' });
const lake = sleep.outside('N', at(-0.75), { leaf: 'glazed', w: 0.9, h: 2 }); sleep.window('N', at(1.2), { w: 2.1, h: 1.3, sill: 0.6 }); sleep.window('E', at(-2.35), { w: 0.9, h: 1, sill: 0.9 });
lobby.outside('N', at(-2.05), { leaf: 'glazed', w: 0.75, h: 2 }); lobby.door(sleep, end(0.02), { w: 0.76 }); lobby.door(wc, 0.3, { w: 0.7 });
shaft.door(wash, 0.05, { w: 0.75 });
tub.window('N', mid(), { w: 0.8, h: 0.8, sill: 0.9, head: 'round' as never, grid: 'none' }); wc.window('N', mid(), { w: 0.35, h: 0.8, sill: 1.2, grid: 'none' });
store.outside('N', at(4.5), { w: 0.95, h: 2 });
shaft.stairs(top, 'W', 0.85, 'S', { w: 0.86, going: 0.25 }); shaft.hang('E', at(1), 'wall-sconce', 1.75);

// Dining room: ten chairs and, over them, four metres of somebody's banner --------------------------------------
const MX = 0.75, MZ = 0.95;
const board = dining(table, [MX, MZ], { seats: 10, rot: 90, w: 2.6, d: 1, table: 'farmhouse-table', color: '#b99468', chair: 'dining-chair', chairs: { color: '#6d7f74' }, pendant: false, on: 'flower-jug' });
const banner = table.put('banner-frame', [MX, MZ], 90, { w: 4, d: 3, h: 1.3, down: 0.05, hung: 3.06, tears: 3, beams: [2.47 + MX, 2.47 - MX], color: '#3f6f9f', gold: '#c49a45', text: ['Lower Lake', '^Sunday school', 'Band of friends'] });
const side = table.by('S', at(1.2), 'sideboard', { w: 1.05, d: 0.3, color: '#efe9da' }), flora = table.on(side, 'closed-book', 0.32), pins = table.on(side, 'pin-cushion', -0.05, 0.02, { look: 'loaf', n: 50, w: 0.17, h: 0.1, d: 0.12 }); table.on(side, 'posy', -0.38, 0, { n: 2, color: '#a4569b' });
const silk = table.by('N', at(1.85), 'drawer-wall', { w: 1.15, h: 1.2, d: 0.34, columns: 6, rows: 10, color: '#a9855c' }); table.hang('W', at(2.4), 'plate-set', 1.5, { color: '#6f9a7a' });
for (const z of [-0.95, 3.6]) table.hang('E', at(z), 'wall-sconce', 1.75);
// Eight lines, eight cleats at the height of a hand: before supper the silk goes up. A ribbon says where nobody sits just now, as in a museum; the free chairs are those nearest the kitchen.
table.hang('E', at(1.35), 'cleat-rail', 0.95, { h: 2.1 });
table.things.filter((t) => t.item.type === 'dining-chair' && t.p[0] < MX && t.p[1] < 1.5).forEach((chair) => table.on(chair, 'seat-ribbon', 0, 0.02, { y: 0.52 })); head.hang('S', mid(), 'certificates', 1.3, { w: 0.5, h: 0.64, n: 1, text: ['^The garden is to be\nneglected properly\nBotanical society'] });
{ const down = head.by('E', at(4.55), 'storage-bench', { w: 0.95, d: 0.36 }); head.on(down, 'towel-stack', -0.24, 0, { d: 0.26 }); head.on(down, 'book-stack', 0.24, 0, { d: 0.2 }); } // What goes down waits here until somebody does.
head.hang('E', mid(), 'wall-sconce', 1.75);

// Porch: everything that stains is eaten here -------------------------------------------------------------------
const bench = porch.by('S', at(1.68), 'garden-bench', { w: 1.5, color: '#b7a68a' }), rug = porch.on(bench, 'throw-blanket', 0.35, -0.02, { y: 0.47, color: '#7a3a36' }), hooks = porch.by('N', at(1.5), 'on-hooks', { w: 1.15, wears: ['oilskin', 'work-jacket', 'hat', 'bag'], colors: ['#c9a23c', '#4f6271', '#b99a63', '#6b7f55'] });
const shelf = porch.hang('E', at(4.35), 'plain-shelf', 0.85, { w: 0.5, h: 0.18, d: 0.26 }), tin = porch.on(shelf, 'tin', 0, 0, { w: 0.3, h: 0.24, d: 0.2, color: '#5c7d52' }), boots = porch.by('N', at(1.7), 'shoe-row', { w: 0.9 }), flask = porch.by('N', at(1.05), 'flask', { y: 0, text: '41' }); porch.put('door-mat', [0.3, 5.25]); porch.over([1.2, 4.75], 'pendant-lamp', { drop: 1.1 }); void rug;

// Glass room: what the county has found, and a table that turns ---------------------------------------------------
const jars = glass.by('N', at(0.3), 'jar-bench', { w: 3, h: 1.3, d: 0.78, color: '#eeece2' }), wheel = glass.put('turning-table', [2.56, -4.42], 0, { w: 1.2, d: 1.2 }); glass.put('work-stool', [2.5, -3.45], 180);
const stack = glass.by('E', at(-3.3), 'plate-stack', { y: 0.5, d: 0.2, gap: -0.05 }), sheet = glass.on(wheel, 'printed-sheet', -0.3, -0.25, { y: 0.77 }), card = glass.hang('S', at(1.4), 'pinned-card', 1.45, { w: 0.18, h: 0.12, text: ['Lady’s tresses, 14', 'by the water, usual place', 'E. L., September 1978'] });
glass.put('rattan-armchair', [-0.45, -2.95], 80); glass.hang('S', at(2.2), 'wall-sconce', 1.75); glass.by('S', at(2.7), 'watering-can', { n: 3 });

// Kitchen, larder, wash room -------------------------------------------------------------------------------------
const kit = kitchen(cook, { walls: [{ side: 'S', units: 'fridge . sink dish' }, { side: 'E', units: '. hob', from: 0.9 }], island: { w: 0.9, d: 0.55, stools: 0, away: 1.05, along: at(3.95) }, color: '#7f9a8c', top: 'butcher', uppers: 'none', fridge: { color: '#ece6d6' }, things: ['kettle-and-mug', 'bread-bin', 'utensil-crock', 'cutting-board-set', 'oil-pair'] }); cook.over([4.4, 3.8], 'enamel-lamp', { color: '#efe9da' });
const pale = larder.hang('W', at(1.15), 'plain-shelf', 1.5, { w: 1.6, d: 0.27, wood: 'white' }), stains = larder.by('N', at(5.75), 'bedside-cabinet', { w: 0.6, h: 0.85, d: 0.42, color: '#7d4a3a' }); larder.on(stains, 'crate', -0.1, 0, { w: 0.34, h: 0.3, d: 0.34, n: 5 }); larder.hang('N', at(5.75), 'sign', 1.35, { look: 'board', w: 0.34, h: 0.14, text: 'Outdoors only' }); larder.over([5.7, 1], 'ceiling-light');
for (const y of [0.35, 0.92]) { const s = larder.hang('W', at(1.15), 'plain-shelf', y, { w: 1.6, d: 0.27, wood: 'white' }); for (const [k, type] of (y < 0.5 ? ['food-bowl', 'crate', 'canister-trio'] : ['bread-bin', 'jar', 'plate-stack']).entries()) larder.on(s, type, (k - 1) * 0.52, 0, type === 'crate' ? { w: 0.42, h: 0.24, d: 0.24 } : type === 'food-bowl' ? { n: 6, d: 0.24 } : { d: 0.22 }); }
for (const [k, type] of ['canister-trio', 'ceramic-bowl', 'jar', 'canister-trio'].entries()) larder.on(pale, type, (k - 1.5) * 0.42, 0, { d: 0.2, color: '#efe8d6' });
const tray = dye.by('W', at(-0.38), 'wash-tray', { w: 2, d: 0.86 }); dye.over([3.5, -0.38], 'enamel-lamp', { color: '#f4f2ec', drop: 0.9 }); dye.by('W', at(1.45), 'laundry-hamper');
// On Mondays it is an ordinary laundry, with ordinary shirts, which drip into the tray of the silk.
const drum = dye.by('E', at(1), 'washing-machine'), over = dye.hang('E', at(1), 'plain-shelf', 1.45, { w: 1 }); dye.on(over, 'canister-trio', -0.24, 0, { d: 0.18 }); dye.on(over, 'towel-stack', 0.22, 0, { d: 0.19 }); dye.on(drum, 'iron', 0.12, 0); dye.by('E', at(1.75), 'ironing-board', { leaning: true });
dye.put('washing-line', [2.98, 0.3], 90, { w: 3.4, on: 'walls', washing: ['shirt', 'shirt', 'tee', 'shirt'], colors: ['#c9d2c4', '#8fa3ad', '#e8e2d0', '#b7b08e'] });
small.by('N', at(5.24), 'toilet'); small.by('N', at(5.82), 'pedestal-sink', { w: 0.44, d: 0.38 }); small.hang('S', at(5.4), 'wall-hooks', 1.4, { w: 0.4 }); small.hang('E', at(-0.4), 'framed-print', 1.35, { w: 0.4, h: 0.52, artStyle: 'botanical' }); small.over(small.middle(0, -0.18), 'ceiling-light');

// Sitting room, study ------------------------------------------------------------------------------------------
h.feature({ type: 'stove', level: 'l2', at: [-4.4, 2.2], rot: 180, style: 'box', color: '#2d3230' }); sitting.ghost('stove', [-4.4, 2.2], 180, [0.6, 0.9, 0.5]);
const sofa = sitting.by('E', at(1.7), 'slipcover-sofa', { w: 1.95, color: '#c9bfa8' }), holes = sitting.on(sofa, 'throw-blanket', 0.62, 0.05, { y: 0.55, color: '#8b8f92' }); sitting.put('patterned-rug', [-4.55, 0.65], 0, { w: 2.1, d: 1.6, pattern: 'stripe', color: '#6d7f74' }); const low1 = sitting.put('round-coffee-table', [-4.45, 1], 0, { r: 0.36 }); sitting.on(low1, 'open-book', 0.1);
sitting.put('wingback-armchair', [-5.55, 1.75], 115, { color: '#4f6f78' }); { const pressed = sitting.put('mission-armchair', [-4.95, -0.55], 12, { color: '#a65f49' }); sitting.on(pressed, 'seat-ribbon', 0, 0.12, { look: 'arms', w: 0.66, h: 0.2, d: 0.05, y: 0.56 }); sitting.on(pressed, 'printed-sheet', 0, 0.02, { y: 0.52, w: 0.3, d: 0.4 }); } // Something lies there to be pressed.
 sitting.put('floor-lamp', [-5.85, 1]); sitting.by('W', at(-0.92), 'low-bookshelf', { w: 0.85 }); sitting.over([-4.3, 0.8], 'pendant-lamp', { drop: 0.6 });
const work = study.by('S', at(-4.4), 'writing-desk', { w: 1.8, d: 0.68, color: '#a9855c' }), core = companionCore(study, work, { side: 0.62 }); study.put('windsor-chair', [-4.4, 4.38], 180, { color: '#5b4a3a' }); study.on(work, 'laptop', 0); study.on(work, 'desk-lamp', -0.65);
const press = study.by('W', at(5.2), 'copying-press', { w: 0.6, h: 1.1 }), cards = study.by('N', at(-3.15), 'drawer-wall', { w: 0.95, h: 1.4, d: 0.42, columns: 3, rows: 8, color: '#8a6a48' }); shelves(study, 'N', at(-5.2), 1.6); study.over([-4.4, 4.2], 'pendant-lamp', { drop: 0.55 });

// Down by the lake -----------------------------------------------------------------------------------------------
bed(sleep, 'S', at(1.05), 'headboard-bed', { w: 1.6, color: '#d8cdb6', quilt: 'stripe', rug: { color: '#7f9a9c' } }); wardrobe(sleep, 'E', at(-4.2), 1.7, { h: 2.1, color: '#e9e4d6' }); sleep.by('N', at(-0.02), 'peace-lily'); const trunk = sleep.by('W', at(-3.6), 'storage-bench', { w: 1.1, d: 0.36 }); sleep.on(trunk, 'closed-book', -0.35); sleep.on(trunk, 'aloe-pot', 0.02); // No plants down here, that was agreed. So far there are two.
 sleep.on(trunk, 'tin', 0.32, 0, { w: 0.24, h: 0.14, d: 0.17, color: '#b06a4e' }); sleep.hang('W', at(-3.6), 'framed-print', 1.4, { w: 0.55, h: 0.7, artStyle: 'botanical' });
const three = sleep.hang('S', at(2.35), 'pinned-card', 1.4, { w: 0.18, h: 0.12, text: ['Three leaves', 'Usual place', 'M. T., August'] }); sleep.place('loveday-card', three, { y: 1.45, seen: 'N' }); // The second card, on the same kind of pin.
tub.by('N', mid(), 'clawfoot-tub', { w: 1.6 }); const basins = wash.by('S', at(-5), 'double-vanity', { w: 1.5 }); wash.by('S', at(-3.6), 'laundry-hamper'); wash.put('bath-runner', [-5, 0.85], 90); wash.hang('N', at(-3.4), 'heated-towel-rail', 0.8); wash.over([-4.6, 0.9], 'ceiling-light'); tub.over([-5.3, -0.6], 'ceiling-light'); void basins;
bath(wc, { with: ['toilet', 'basin'] }); wc.over(wc.middle(), 'ceiling-light'); wc.hang('N', at(-3.94), 'sign', 1.4, { look: 'board', w: 0.4, h: 0.24, text: 'Please touch nothing\nthat is growing' }); wc.hang('S', at(-3.35), 'wall-hooks', 1.55, { w: 0.4 });
tub.on(tub.things.find((t) => t.item.type === 'clawfoot-tub')!, 'reed-bundle', -0.58, 0, { y: 0.14, w: 0.46, d: 0.46, h: 1.4 }); // From Sunday to Tuesday the reeds have the tub.
// Down instead of up: the plates that did not turn out hang along the stairs, one step lower each.
for (const [z, y, w] of [[1.52, 1.4, 0.38], [2.12, 1.7, 0.42]] as const) shaft.hang('E', at(z), 'framed-print', y, { w, h: w * 1.3, artStyle: 'botanical' });
lobby.by('S', at(-0.85), 'chest', { w: 0.95 }); lobby.by('W', at(0.04), 'on-hooks', { w: 0.8, wears: ['oilskin', 'jacket', 'hat'], colors: ['#c9a23c', '#5b6d5a', '#b99a63'] }); lobby.by('E', at(-0.3), 'shoe-line', { w: 0.52, pairs: ['wellingtons', 'wellingtons'] }); lobby.over(lobby.middle(), 'ceiling-light'); lobby.hang('S', at(-0.85), 'framed-print', 1.3, { w: 0.5, h: 0.7, artStyle: 'botanical' });
store.by('E', at(-0.3), 'steel-shelving', { w: 1.6 }); store.by('S', at(4.6), 'potting-bench', { w: 1.2 }); store.by('W', at(-0.2), 'garden-gear', { n: 2 }); store.over(store.middle(), 'ceiling-light');

// Outside: nothing may be weeded here before it has been drawn. Hence a path between shoulders of flowers, and below the house one mown strip, as wide as a scythe --------------------------
const g = garden(h), WILD = { kinds: ['daisy', 'salvia', 'fountain-grass', 'rose', 'allium', 'zinnia', 'lavender', 'fern'], weights: [4, 3, 3, 2, 2, 2, 2, 1] }, TALL = { kinds: ['delphinium', 'hollyhock', 'rose', 'daisy', 'fern', 'salvia'], weights: [4, 4, 2, 2, 1, 1] }, WET = { kinds: ['iris', 'fescue', 'dry-grass', 'daisy', 'salvia', 'miscanthus'], weights: [2, 4, 4, 2, 1, 1] }, REEDS = { kinds: ['bulrush', 'dry-reed'], weights: [3, 2] };
const GATE = -1.1, LINE = 17.3, stick = (x: number, z: number, text: string, w = 0.1, tall = 0.62): void => { g.put('slip-on-stake', [x, z], 0, { w, h: tall, text }); };
g.way({ via: [[0.4, 8.2], [-0.2, 11], [-1.3, 14], [GATE, 16.4]], w: 1.2, surface: 'gravel', smooth: true, color: '#b3a88f' });
for (const [x0, x1] of [[-14, GATE - 0.75], [GATE + 0.75, 9.1], [12.3, 14]] as const) g.wall([[x0, LINE], [x1, LINE]], 0.85, { surface: 'stone', color: STONE, cap: '#9a968a', t: 0.4 });
stick(GATE + 1.15, 16.75, 'Botanical society', 0.34, 1.15);
// Beds as deep as a room; what grows tallest stands under the thatch, and in a few drifts beside the path.
for (const [from, to] of [[-6.2, -0.75], [1.4, 6.1]] as const) g.border([[from, S + 0.5], [to, S + 0.5]], 1.4, { mix: TALL, layers: 3, side: 'right', bloom: ['#c77f9f', '#f1ede4', '#8590c8', '#b06a94'] });
for (const [x, z] of [[-3.4, 14.6], [4.3, 14.9], [-5.6, 10.6]] as const) g.bed([[x - 0.9, z - 0.7], [x + 0.9, z - 0.6], [x + 1, z + 0.6], [x - 0.8, z + 0.8]], { mix: TALL, layers: 2, bloom: ['#c77f9f', '#8590c8', '#f1ede4'] });
g.bed([[-6.2, 8.2], [-0.8, 8.2], [-0.95, 10.4], [-2.1, 13.6], [-2.5, 16.6], [-7.5, 16.6], [-8.2, 11], [-7, 8.6]], { mix: WILD, layers: 3 });
g.bed([[1.35, 8.2], [6.4, 8.2], [7.2, 9], [7.8, 12], [7.2, 16.6], [0.1, 16.6], [0, 14.4], [0.95, 11.4]], { mix: WILD, layers: 3 });
h.site.push({ type: 'climber', species: 'honeysuckle', from: [0.95, S + 0.22], to: [2.6, S + 0.22], h: 2.3 } as never, { type: 'climber', species: 'rose', from: [2.75, S + 0.22], to: [3.5, S + 0.22], h: 2.1, color: '#f4e3e6' } as never, { type: 'climber', species: 'rose', from: [-3.3, S + 0.22], to: [-0.6, S + 0.22], h: 2.1, color: '#f0a0bd' } as never);
for (const [x, z, n] of [[-1.7, 8.6, '611'], [1.75, 9.4, '612'], [-3, 12.2, '613'], [1.1, 13.4, '614']] as const) stick(x, z, n);
g.tree('elder', [7.3, 13.6], 3.2); stick(5.9, 13, 'It is a mushroom. M. T.', 0.17, 1.05); g.tree('birch', [-11.2, 12.4], 8); g.tree('birch', [-12.2, 15.6], 6); g.tree('oak', [11.2, 7.6], 7); g.tree('round', [-11.4, 4.6], 6);
for (const x of [-13.6, 13.6]) g.hedge([[x, 16.8], [x, -8.5]], 2.1, 0.8);
// Steps down both sides between ferns.
for (const x of [-8.5, 8.3]) { g.steps([x, -2], 'S', 15, { w: 1.1, style: 'stone', rail: false, color: STONE }); for (const s of [-1, 1]) g.border(s < 0 ? [[x - 1, 3.2], [x - 1, -0.6]] : [[x + 1, -0.6], [x + 1, 3.2]], 0.8, { mix: { kinds: ['fern', 'hosta', 'vinca'], weights: [5, 1, 1] } }); g.path([[x, 4], [x * 0.93, 6.9], [x < 0 ? -0.2 : 0.6, 7.75]], { w: 0.8, surface: 'gravel', color: '#b3a88f', smooth: true }); }
// By the lake: a paved corner out of the wind, the mown strip, a line for wet silk in the shade.
g.terrace([-6.3, -4.9, -1.75, -1.8], { surface: 'flagstone', color: '#8f8c82' }); g.put('bistro-table', [-4.4, -3.6]); g.put('bentwood-chair', [-5.1, -3.6], 90, { color: '#f2f0e8' }); g.put('bentwood-chair', [-3.7, -3.6], 270, { color: '#f2f0e8' });
for (const z of [-4.3, -5.6]) g.put('vegetable-bed', [-7.6, z], 0, { n: 3 });
const MOWN = { w: 0.95, surface: 'gravel', color: '#8d9a5c' }; g.path([[-8.5, -2.3], [-8.2, -2.75], [-6.4, -2.9]], { ...MOWN, smooth: true }); g.path([[-0.75, -5.5], [-0.75, -9.3]], MOWN); g.path([[-4, -5], [-3, -6.4], [-0.8, -7]], { ...MOWN, smooth: true }); g.path([[4.5, -1.9], [4.6, -6], [2.6, -7], [-0.7, -7.1]], { ...MOWN, smooth: true }); g.path([[8.3, -2.3], [7.6, -2.8], [4.7, -2.7]], { ...MOWN, smooth: true });
g.bed([[-13, -6.4], [-6, -6.9], [-3.4, -7], [-1.5, -7.7], [-1.5, -10.4], [-13, -10.4]], { kind: 'meadow', mix: WET }); g.bed([[0, -7.9], [3, -7.9], [5.6, -6.6], [13, -5.8], [13, -10.4], [0, -10.4]], { kind: 'meadow', mix: WET }); stick(-2.4, -9.2, 'Walk round');
for (const [x0, x1] of [[-12.6, -3.4], [3, 12.6]] as const) g.bed([[x0, -9.7], [x1, -9.7], [x1, -10.7], [x0, -10.7]], { mix: REEDS, layers: 2 });
h.site.push(part({ type: 'jetty', from: [-0.75, -9.3], to: [-0.75, -17], w: 1.4, ropes: true }) as never, part({ type: 'boat', at: [-2.45, -14.8], rot: 90, kind: 'rowing', lies: 'water', oars: true, patch: '#a59f88', bailer: true, color: '#2f5f93', seats: '#b98a4e' }) as never);
// Banners come and go in the museum's van; the rest of the year grass grows in the gravel.
g.drive([9.3, 11.8, 12.1, 17.9], { car: false, color: '#a79f86' }); g.bins([8.55, 15.9], 2, 90);

// Where stories can be told --------------------------------------------------------------------------------------
table.place('banner-frame', banner, { y: 2.6 }); table.place('ribbon-chair', [MX - 0.85, MZ], { y: 0.7 }); table.place('needle-cushion', pins, { y: 1, seen: 'N' }); table.place('hair-silk', silk, { y: 0.9, seen: 'S' }); table.place('flora', flora, { y: 0.9, seen: 'N' }); void board;
glass.place('jam-jars', jars, { y: 1, seen: 'S' }); glass.place('nineteen', [0.05, -4.95], { y: 1.1, seen: 'S' }); glass.place('drawing-table', wheel, { y: 0.9 }); glass.place('green-saucers', stack, { y: 0.9, seen: 'W' }); glass.place('empty-sheet', sheet, { y: 0.87, seen: 'W' }); glass.place('loveday-card', card, { y: 1.5, seen: 'N' });
porch.place('porch-bench', bench, { y: 0.6, seen: 'N' }); porch.place('collecting-tin', tin, { y: 1.15, seen: 'W' }); porch.place('big-flask', flask, { y: 0.3, seen: 'S' }); void hooks; void boots;
larder.place('white-shelf', pale, { y: 1.7, seen: 'E' }); larder.place('stain-cupboard', stains, { y: 0.6, seen: 'S' }); dye.place('wash-table', tray, { y: 0.85, seen: 'E' }); if (kit.island) cook.place('latin-drawer', cook.on(kit.island, 'herb-drawer', -0.18, 0.02, { turn: 90, text: ['Rumex', 'Heracleum', 'Do not eat, S.'] }), { y: 1.05, seen: 'E' });
study.place('core', core, { y: 0.85, seen: 'N' }); study.place('wheel-press', press, { y: 0.9, seen: 'E' }); study.place('card-cabinet', cards, { y: 1.1, seen: 'S' }); g.place('lettuce-bed', [-3.4, 12.4], { y: 0.5, seen: 'E' }); g.place('elder-stake', [5.9, 13], { y: 0.95 }); g.place('jetty', [-0.75, -16.2], { y: 0.5 }); g.place('blue-boat', [-2.4, -14.8], { y: 0.4, seen: 'E' });
sitting.place('hole-blanket', holes, { y: 0.7, seen: 'W' });
void front; void lake;
export const flowerycottage = h.done();
