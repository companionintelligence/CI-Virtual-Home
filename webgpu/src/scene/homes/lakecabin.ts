import { part } from '../house/parts';
import { at, bath, bed, coats, companionCore, desk, end, fireplace, garden, home, kitchen, mid, pad } from './kit';

// A measuring station of 1961: one long red shed that walks out of the birches into the lake on steel piles. A breezeway cuts through it under the same roof.
// Toward the land lies the work, a laboratory and a room without a window; toward the lake lies the home, and it ends in a window like the bow of a ship.
const W = -4, E = 4, N = -1.5, GAP = 2.1, HOME = 4.2, S = 17.6;
/** Lines from west to east: bath and nursery end, corridor and kitchen begin; the wall of the quiet room. */ const WET = -0.4, NURSERY = -1.4, LONG = 0.8, QUIET = 1;
/** Lines from north to south: behind the bath, the kitchen begins, behind the nursery, the lake room begins. */ const BATH = 6.3, COOK = 7.3, BEDS = 9.9, LAKE = 13.2;
/** The lake, and boards of the walks, over the floor. */ const WATER = -1.3, BOARDS = -0.06;
/** The outer walk, and where it widens to a deck. */ const WALK = 5.45, DECK = 12.6, WIDE = 6.7;
const RED = '#8a3528', WHITE = '#f0ede2', FELT = '#2f3132', STEEL = '#8c9294', PINE = '#d8bd92', GREY = '#8d8375';

const lot = { w: 34, d: 40, street: 'N', ground: 'lawn', context: 'rural' } as const;
const h = home({
  id: 'lakecabin', name: 'Lake Cabin', styleKey: 'scandi', style: 'A red measuring station of 1961 that stands with its feet in the lake, at the end of its own footbridge',
  people: [
    { id: 'noor', name: 'Noor', age: 36, does: 'lake scientist, on the water on Mondays and Thursdays', room: 'Bedroom' }, { id: 'imran', name: 'Imran', age: 38, does: 'reads audiobooks aloud in a wardrobe', room: 'Bedroom' },
    { id: 'zara', name: 'Zara', age: 1, does: 'walks, and says again', room: 'Zara’s room' },
  ],
  lot: { ...lot, open: true, water: { y: WATER, sides: ['S'] } as never, shows: { eye: [-15.5, 3.2, 33], target: [0.4, 1.3, 8] }, land: {
    heights: [
      [-17, -20, 3.7], [0, -20, 3.6], [17, -20, 3.4], [-17, -12, 2.2], [0, -12, 1.9], [17, -12, 2], [-17, -5, 0.6], [-3, -5, 0.3], [-3, -2, -0.28], [3, -2, -0.3], [5, -7, -0.1], [11, -5, 0.5], [17, -4, 1],
      [-17, 1, -0.5], [-13.5, 1, -1.35], [-9, -0.5, -1.35], [-9, 1.5, -1.9], [-9, 4, -2.2], [-12, 4, -2.1], [0, 0, -0.27], [0, 3, -1.75], [5, 1, -1.1], [10, 2, -0.7], [17, 4, 0.2], [-17, 8, -2.2], [0, 9, -2.6], [7, 9, -2], [12, 9, -1.1], [17, 12, -0.7], [17, 18, -1.6], [-17, 20, -3.3], [0, 20, -3.4], [12, 18, -2.6],
    ], uneven: 0.2,
    pads: [pad([-14, -20, -5, -14.6], 3.1, { wall: { kind: 'dry-stone' } }), pad([-14, -10, -8, -4], 0.75, { wall: { kind: 'dry-stone' } })],
    country: { kind: 'lakeside', opens: 180, drop: 2, rise: 200, snow: 130, water: 'lake', calm: true, woods: 0.7, rock: 'granite', settled: 'farms' },
  } },
  palette: { wall: RED, trim: WHITE, roof: FELT, accent: WHITE, door: WHITE, interior: PINE, fittings: 'chrome', keep: ['wall', 'trim', 'roof', 'door', 'interior'] },
  window: { w: 1.2, h: 1.3, sill: 0.8, grid: 'none', frame: WHITE }, doors: { color: WHITE, h: 2 },
  because: {
    'reach: Laboratory': 'One goes outdoors for six steps to get to work; the station was built that way in 1961.', 'reach: Quiet room with the wardrobe': 'Six steps of weather lie between him and a child who says again.',
    'desk-light: Quiet room with the wardrobe': 'The window was bricked up long ago, for instruments, and he records here because of it.', 'life: Whole home': 'Breezeway, boat bay and deck are there, outdoors: the first two under the long roof and a roof of their own.',
    'first-sight: Boot room': 'Everybody is to see at once which of its two doors it was.', 'kitchen: Kitchen': 'The metre that is missing went to the fridge with two doors and to the cupboard with the spoons.',
    'door-climb: Front steps': 'The land falls to the lake; a footbridge leads level from the bank to the door.',
  },
});
const l = h.storey('l1', { name: 'Station', outline: [[W, N, E, GAP], [W, HOME, E, S]], ceiling: 2.4, floor: { kind: 'honey-oak', color: PINE } as never, material: 'board-and-batten', stands: 'piles' });
h.roof([W, N, E, S], { from: l, y: 2.4, type: 'gable', ridge: 'z', pitch: 24, finish: 'membrane', color: FELT, overhang: 0.4, skylights: [{ at: [-1.9, 5.3], w: 0.8, d: 1.1 }, { at: [-0.9, 8.1], w: 0.7, d: 1.3 }] });

// Rooms --------------------------------------------------------------------------------------------------------
const all = ['noor', 'imran', 'zara'], pine = { kind: 'shiplap', color: PINE } as const, vault = { kind: 'vault', rise: 1.7, ridge: 'z', color: '#e6d3b0' } as const, flat = { kind: 'timber', color: PINE } as const, deal = { kind: 'honey-oak', color: '#cfae7c' } as const, soft = { fabric: '#8fa1a3', accent: '#c7973f', wood: '#b98f5f' } as const, own = { ceiling: 'none' } as const;
const lab = l.room('Laboratory', [W, N, QUIET, GAP], { use: 'study', for: ['noor'], floor: { kind: 'tile', color: '#8f968f' }, walls: { kind: 'paint', color: '#e8ebe3' } });
const quiet = l.room('Quiet room with the wardrobe', [QUIET, N, E, GAP], { use: 'studio', for: ['imran'], floor: { kind: 'carpet', color: '#6d6a5e' }, walls: { kind: 'paint', color: '#7f8a78' }, fixtures: { fan: false } });
const gap = l.room('Breezeway over the water', [W, GAP, E, HOME], { use: 'outdoor', for: all, floor: 'deck' });
const boot = l.room('Boot room', [LONG, HOME, E, COOK], { use: 'foyer', for: all, floor: { kind: 'tile', color: '#7d827c' }, walls: pine });
const wc = l.room('Guest toilet', [WET, HOME, LONG, BATH], { use: 'powder', floor: { kind: 'tile', color: '#7d827c' }, walls: { kind: 'wainscot', color: PINE, lower: '#5d7f6c', h: 1.1 } as never });
const tub = l.room('Bathroom', [W, HOME, WET, BATH], { use: 'bath', for: all, floor: { kind: 'hex-tile', color: '#c7cdc6' }, walls: { kind: 'wainscot', color: PINE, lower: '#8fa9a4', h: 1.15 } as never, ceiling: vault });
const guard = l.room('Corridor for changing the guard', [NURSERY, BATH, LONG, BEDS], { use: 'hall', for: all, floor: deal, walls: pine, ceiling: vault, fixtures: own });
const zara = l.room('Zara’s room', [W, BATH, NURSERY, BEDS], { use: 'nursery', for: ['zara'], floor: deal, palette: soft, walls: { kind: 'shiplap', color: '#e9e2cf' }, ceiling: flat });
const sleep = l.room('Bedroom', [W, BEDS, LONG, LAKE], { use: 'bed-primary', for: ['noor', 'imran'], floor: deal, palette: soft, walls: pine, ceiling: flat, fixtures: { ...own, fan: false } });
const cook = l.room('Kitchen', [LONG, COOK, E, LAKE], { use: 'kitchen', for: all, floor: deal, palette: soft, walls: pine, ceiling: vault, fixtures: own });
const lake = l.room('Lake room', [W, LAKE, E, S], { use: 'living', for: all, floor: deal, palette: soft, walls: pine, ceiling: vault, fixtures: own });

// Ways ---------------------------------------------------------------------------------------------------------
const front = boot.frontDoor('N', at(1.95), { leaf: 'glazed', w: 0.95, h: 2, color: WHITE });
const labDoor = lab.outside('S', at(-1.6), { leaf: 'glazed', w: 0.9, h: 2, color: WHITE }), padded = quiet.outside('S', at(3), { w: 0.9, h: 2, color: '#6b5a44' });
boot.door(wc, mid(-0.2), { w: 0.75 }); boot.door(guard, mid(), { w: 0.78 }); boot.door(cook, at(2), { style: 'glazed', w: 0.9 });
guard.door(tub, mid(), { w: 0.78 }); guard.door(zara, at(7.2), { w: 0.8 }); guard.door(sleep, at(0.2), { w: 0.8 }); guard.door(cook, end(0.15), { w: 0.8 });
cook.open(lake);
const out = lake.outside('E', at(LAKE + 1), { leaf: 'glazed', w: 0.95, h: 2.05, color: WHITE });

// Windows ------------------------------------------------------------------------------------------------------
lab.group('N', at(-1.9), 3, { sill: 0.95, h: 1.15 }); lab.window('W', mid());
boot.window('N', at(3.25), { w: 0.6, h: 0.6, sill: 1.35, head: 'round', grid: 'none' } as never); wc.window('N', mid(), { w: 0.5, h: 0.5, sill: 1.5 });
zara.window('W', at(8.1)); const reeds = sleep.window('W', at(11.6));
const work = [9.95, 11.2, 12.45].map((z) => cook.window('E', at(z), { sill: 1.05, h: 1.05 }));
lake.window('E', at(16.1)); lake.window('W', at(14.4)); lake.window('W', at(16.2));
const bow = lake.bay('S', mid(), { w: 4.2, depth: 1.6, form: 'bow', sill: 0.12, head: 2.1, skirt: 'oriel', roof: 'hip' } as never);

// Lake room and kitchen ----------------------------------------------------------------------------------------
const fire = fireplace(lake, 'N', at(-1.75), { style: 'stone', w: 1.5, color: '#85878a', chimney: { material: 'metal', w: 0.3, d: 0.3, h: 1.1, cap: 'metal', color: STEEL } } as never);
const fence = lake.put('fire-guard', [-1.75, LAKE + 1.2], 0, { w: 1.8, d: 0.35 }, fire.group); void fence;
const sofa = lake.by('W', at(15.5), 'slipcover-sofa', { w: 2.1, color: '#6f8791' }), chest = lake.put('trunk-coffee-table', lake.at(1.65, 2.3), 90); lake.on(chest, 'coffee-for-two', 0.22); const measure = lake.on(chest, 'soup-spoon', -0.24, 0.1, { turn: 24 }); lake.on(sofa, 'throw-blanket', 0.6, 0.05, { color: '#d9cfb8', y: 0.47 });
lake.put('floor-lamp', [-3.6, 17.2], 90); lake.by('N', 0.12, 'bookshelf', { w: 1, h: 1.9 }); lake.put('building-blocks', [0.4, 15.2], 20); lake.put('floor-toy', [-0.2, 16.2], 200, { n: 2 }); lake.put('area-rug', [-0.9, 15.6], 90, { w: 2.6, d: 2.6, pattern: 'border', color: '#b9b7a6' });
lake.hang('N', at(0.02), 'framed-print', 1.35, { artStyle: 'tidal-lines', w: 0.9, h: 0.9 }); const wing = lake.put('mission-armchair', [3.1, 15.3], 235, { color: '#a5552f' }); lake.put('tripod-floor-lamp', [3.62, 16.3], 0); void wing;
const stand = lake.by('S', at(3), 'console-table', { w: 0.8, d: 0.42, h: 0.9, color: '#8a6a45' }), book = lake.on(stand, 'line-book', 0, 0, { text: ['2023  no  N C', '2024  no  N C', '2025  no  N C'], hands: 5, color: '#8f9391' }), lead = lake.hang('S', at(2.45), 'dog-lead', 1.15);
const cold = cook.by('E', 0.01, 'lab-fridge', { w: 0.9, d: 0.68 }), spoons = cook.by('E', 4.98, 'spoon-cupboard', { w: 0.7, h: 0.92 });
kitchen(cook, { walls: [{ side: 'E', units: 'hob . . sink dish .', from: 0.92, to: 4.96 }], color: '#dfe3da', top: 'butcher', uppers: 'none', sink: 0.8, things: ['kettle', 'utensil-crock', 'bread-bin', 'dish-rack', 'herb-pots'] });
const table = cook.by('W', at(11.75), 'farmhouse-table', { w: 1.6, d: 0.8 }); cook.over([table.p[0], table.p[1]], 'pendant-lamp'); cook.on(table, 'fruit-bowl', 0.45, -0.1); for (const [x, z, r] of [[1.91, 11.4, 270], [1.91, 12.11, 266], [1.28, 10.8, 0]] as const) cook.put('windsor-chair', [x, z], r, {}, table.group); cook.put('high-chair', [1.28, 12.84], 180, {}, table.group); cook.by('W', 0.12, 'tall-cabinet', { w: 0.85, d: 0.42, color: '#b98a55' }); cook.hang('W', at(11.75), 'wall-sheet', 1.35, { n: 5, w: 0.9, h: 0.65 });

// Rest of the home ---------------------------------------------------------------------------------------------
const seat = coats(boot, 'E', at(5.45), { w: 1.6, wears: ['raincoat', 'parka', 'raincoat', 'bag'], pairs: ['big wellingtons', 'wellingtons', 'trainers', 'small wellingtons'] }), jackets = boot.hang('S', end(0.35), 'life-jackets', 0.4); boot.hang('E', at(6.75), 'wall-hooks', 0.75, { w: 0.3 }); void seat;
boot.by('W', at(5.98), 'washing-machine', { d: 0.55 }); boot.put('door-mat', [1.95, HOME + 0.6], 0); boot.hang('N', at(3.25), 'plain-shelf', 0.95, { w: 1 } as never); boot.put('jar', [3.05, HOME + 0.2], 0, { y: 1.17 }); boot.put('museum-piece', [3.45, HOME + 0.2], 0, { y: 1.17, n: 7 });
bath(tub, { with: ['bath', 'toilet', 'basin'] }); tub.hang('S', at(-3.3), 'plain-shelf', 1.3, { w: 0.6 } as never); tub.put('laundry-basket', [-2.95, 6.02], 0); tub.hang('S', at(-2.2), 'hooded-towel', 0.62); tub.put('towel-stack', [-3.44, 6.1], 0, { y: 1.52 }); tub.put('small-toy', [-3.12, 6.09], 160, { y: 1.52, n: 4 }); bath(wc, { with: ['toilet', 'basin'] }); wc.hang('W', at(5.2), 'wall-sheet', 1.35, { n: 8, w: 0.7, h: 0.5 });
const big = bed(sleep, 'N', at(-2.1), 'headboard-bed', { w: 1.6, color: '#7d8f86', rug: { color: '#b9b09a' } }); sleep.by('E', end(0.1), 'wardrobe', { w: 1.9, h: 2.25 }); sleep.by('W', end(0.08), 'low-bookshelf', { w: 0.8, h: 0.8 }); sleep.on(sleep.things.at(-1)!, 'museum-piece', 0.2); sleep.hang('S', at(-0.65), 'plain-shelf', 1.4, { w: 0.8 } as never); sleep.put('book-stack', [-0.8, 12.98], 0, { y: 1.62 }); sleep.put('small-box', [-0.45, 12.98], 0, { y: 1.62 }); sleep.hang('S', at(-0.65), 'plain-shelf', 1.86, { w: 0.8 } as never); sleep.put('volumes', [-0.65, 12.99], 0, { y: 2.08, w: 0.6, h: 0.2 }); sleep.hang('S', at(-1.75), 'framed-print', 1.35, { artStyle: 'botanical-branch' });
const chair = guard.by('E', at(8.05), 'wingback-armchair', { color: '#6b7a5c' }); guard.hang('W', at(8.1), 'wall-clock', 1.6); guard.hang('W', at(8.6), 'wall-sconce', 0.25); guard.on(chair, 'throw-blanket', 0.02, 0.05, { color: '#efe8d6', y: 0.46 }); const tray = guard.by('E', at(8.72), 'side-table', { w: 0.34, d: 0.34, h: 0.52 }); guard.on(tray, 'kettle-and-mug', 0, 0.02); guard.hang('W', at(9.3), 'on-hooks', 0.85, { wears: ['robe', 'robe'], w: 0.7 }); guard.put('runner-rug', [-0.45, 8.1], 0, { w: 0.75, d: 2.6, color: '#8d5a45' });
zara.hang('S', at(-2.1), 'framed-print', 1.62, { artStyle: 'colour-arches', w: 0.4, h: 0.5 }); const cot = zara.by('S', 0.04, 'crate-cot'), blocks = zara.by('N', 0.12, 'block-crate'); zara.put('shag-rug', [-2.9, 8.35], 0, { w: 1.5, d: 0.95, color: '#ece5d3' }); zara.by('N', 0.85, 'low-bookshelf', { w: 0.9 }); zara.put('floor-toy', [-3.45, 7.6], 140, { n: 1 }); zara.by('E', end(0.12), 'chest-of-drawers', { w: 0.75, d: 0.4, h: 0.95 });

// Work ---------------------------------------------------------------------------------------------------------
const plain = { color: '#c3c9c1', bare: true }, sinks = lab.by('N', 0.1, 'sink-run', { w: 1.8, ...plain }), bench = lab.by('N', 1.9, 'counter-run', { w: 1.6, ...plain }), stone = lab.by('N', 3.6, 'console-table', { w: 1.1, d: 0.6, h: 0.86, color: '#8b8d8a' });
const lens = lab.on(stone, 'microscope', 0.1), hut = lab.on(bench, 'weather-hut', -0.52, 0.02), core = companionCore(lab, bench, { side: -0.52, out: 0.02 }); core.item.y = 0.97; core.group = hut.group;
lab.on(sinks, 'dish-rack', 0.6); lab.on(bench, 'jar', 0.2); lab.on(bench, 'jar', 0.5, -0.1, { n: 2 }); lab.on(bench, 'notebook', 0.12, 0.14);
const rack = lab.by('E', at(0.55), 'mud-cores', { w: 1.5 }); lab.put('work-stool', [0, -0.35], 0); desk(lab, 'W', end(0.5), { set: 'laptop', type: 'writing-desk', chair: false, color: '#6a4a33', w: 1.3 }); lab.on(sinks, 'jar', -0.7); const graph = lab.hang('S', at(-0.1), 'winter-graph', 1.3); lab.hang('S', at(-3.1), 'on-hooks', 0.95, { wears: ['lab-coat', 'oilskin'], w: 0.7 }); lab.hang('W', at(1.55), 'wall-sheet', 1.3, { n: 5, w: 0.8, h: 0.6 }); void graph; lab.put('windsor-chair', [-2.97, 0.87], 270);
const ward = quiet.by('W', at(-0.1), 'reading-wardrobe'), little = desk(quiet, 'E', 0.35, { set: 'laptop', w: 1.1, d: 0.55 }), cards = quiet.on(little.desk, 'small-box', 0.38, 0.05); quiet.on(little.desk, 'headphones', -0.4, 0.08); quiet.put('room-curtain', [2.24, 1.93], 0, { w: 0.62, h: 2.15, drawn: 1, color: '#5a5348' }); quiet.by('E', at(1.3), 'low-bookshelf', { w: 0.9, h: 0.8 }); quiet.hang('E', at(0.9), 'wall-sheet', 1.35, { n: 10, w: 0.6, h: 0.45 }); quiet.put('area-rug', [2.75, 0.3], 0, { w: 1.3, d: 1.9, color: '#8c5b45' });

// Breezeway and boats ------------------------------------------------------------------------------------------
const bay = l.room('Boat bay', [-11.4, 1, -5.2, 5.3], { use: 'outdoor', for: ['noor'], floor: 'deck' });
const deck = l.room('Deck and jetty', [E + 0.22, DECK, WIDE, S], { use: 'outdoor', for: all, floor: 'deck' });
const staff = gap.put('gauge-staff', [-0.44, 2.48], 0), wave = gap.hang('N', at(3.74), 'sign', 1.35, { text: 'Do not knock\nWave', look: 'enamel', w: 0.36 }), disc = bay.put('white-disc', [-9.7, 1.13], 0, { y: 1.05 }); gap.by('S', at(-2.8), 'storage-bench', { w: 1.2 }); gap.hang('S', at(-2.8), 'on-hooks', 0.95, { wears: ['oilskin', 'overall', 'bag'], w: 1 }); gap.hang('N', at(-0.44), 'wall-sconce', 2.05);

// Outside ------------------------------------------------------------------------------------------------------
h.feature({ type: 'wall-number', level: 'l1', side: 'N', at: 2.5, y: 1.2, size: 0.8, value: 12, color: WHITE });
/** A deck names its underside, 12 cm below its boards; all of them lie level with those before the doors. */
const g = garden(h), planks = { y: BOARDS - 0.135, color: GREY, railStyle: 'metal', railColor: STEEL, posts: 'piles' };
g.put('deck', [0.11, (GAP + HOME) / 2], 0, { w: 8.22, d: HOME - GAP, ...planks, rails: 'none' }); g.put('deck', [-4.6, (GAP + HOME) / 2], 0, { w: 1.2, d: HOME - GAP, ...planks, rails: ['N', 'S'] });
g.put('deck', [(E + 0.22 + WALK) / 2, (DECK - 7) / 2], 0, { w: WALK - E - 0.22, d: DECK + 7, ...planks, rails: ['E'] });
g.put('deck', [(E + 0.22 + WIDE) / 2, (DECK + S) / 2], 0, { w: WIDE - E - 0.22, d: S - DECK, ...planks, rails: ['E'] });
g.put('jetty', [5.6, S], 0, { from: [5.6, S], to: [5.6, 26.5], w: 1.7, y: BOARDS, ladder: true });
g.put('boat-house', [-8.3, 3.15], 270, { w: 4.4, d: 6, h: 2.2, pitch: 24, y: BOARDS, color: RED, trim: WHITE, finish: 'membrane', roofColor: FELT, boat: false });
// Her one boat lies at its berth with the nest in its bow, and the two who built it lie before the bow window.
h.site.push(part({ type: 'boat', at: [-9.15, 3.15], rot: 180, kind: 'flat', l: 4, w: 1.65, color: '#8d9692' }) as never); g.put('reed-nest', [-9.55, 3.15], 0, { y: WATER + 0.36 });
g.put('swan', [-1.3, 25.2], 128, { y: WATER - 0.07 }); g.put('swan', [0.3, 26.3], 200, { y: WATER - 0.07 });
h.site.push(part({ type: 'field-wall', path: [[5.4, -18.9], [9.4, -18.6], [13.6, -18.9]], h: 0.85, material: 'stone' }) as never);
g.path([[3.2, -19.8], [3.9, -13.6], [4.85, -7.2]], { w: 1.2, surface: 'gravel', rail: { style: 'metal', color: STEEL } });
g.path([[4.3, -10.2], [-2, -9.6], [-8.2, -7]], { w: 0.9, surface: 'gravel' }); g.path([[-5, -17.6], [3.2, -18.4]], { w: 1.1, surface: 'gravel' });
g.path([[5.6, -8.2], [8.2, -4.4], [10.9, -0.6]], { w: 1, surface: 'gravel' }); g.path([[11.2, 1.2], [11, 4.6], [10.4, 7.6], [9.7, 9.8]], { w: 0.9, surface: 'gravel' }); g.terrace([10, -0.9, 12.8, 1.5], { surface: 'gravel' }); g.put('garden-bench', [12.4, 0.2], 270, { w: 1.5 }); g.put('fire-bowl', [10.9, 0.7], 0, { w: 0.7, d: 0.7 });
g.drive([-14, -20, -5, -14.7], { surface: 'gravel', car: '#5d6f6a' }); g.put('timber-stack', [-11, -15.2], 0); g.put('sandbox', [-11.4, -7.6]); g.put('garden-bench', [-9, -5], 180);
for (const [kind, x, z, tall] of [['birch', 0.4, -14.5, 8], ['birch', 11.5, -15.5, 9], ['birch', 9.6, -9.6, 7], ['birch', -2.5, -12, 7.5], ['birch', -15.4, -12, 9], ['birch', 13.6, -4, 8], ['birch', -15.6, -3, 7], ['birch', 14.4, -17, 8], ['birch', 15.6, -9, 9], ['birch', 12, -12.6, 6.5], ['birch', -15.8, 5, 6], ['conical', 15.8, -1, 6]] as const) g.tree(kind, [x, z], tall);
g.bed([6.8, -8.5, 9.4, -5.5], { mix: 'woodland' }); g.bed([-7, -13.6, -4, -11], { mix: 'woodland' });
for (const [x, z, w] of [[8, -2.2, 1.3], [8.9, 1.9, 1.6], [7.4, 0.6, 0.8], [12.4, 4.6, 1.9], [-12.6, 0.2, 1.5], [-14.4, 2.6, 1.8], [0.4, 21, 2]] as const) g.put('rock', [x, z], x * 40, { w });
const east = (type: string, p: readonly [number, number], rot: number, extra = {}) => g.put(type, p, rot, { y: BOARDS, ...extra });
east('rocking-chair', [5, 15.3], 65, { color: '#8f958f' }); east('rocking-chair', [5, 17], 55, { color: '#9ba19b' }); east('telescope', [5.75, 16.2], 60, { tilt: -8 }); 
east('rail-net', [WIDE - 0.09, (DECK + S) / 2], 90, { w: S - DECK - 0.2, h: 0.86 }); east('bell-post', [5.95, 26], 200); east('vessel', [5.15, 26.1], 0, { holds: 'stones' }); g.put('stair-gate', [4.84, -6.85], 0, { y: BOARDS, w: 1.15, open: 88, color: STEEL }); g.put('drive-lamp', [6.1, -7.1], 270, { look: 'post', h: 2.4, d: 0.3, w: 0.3 }); g.put('bell-post', [6.2, -7.9], 90, { sock: '#6b7f91', h: 1.9 }); g.put('flagpole', [6.45, 17.3], 0, { y: BOARDS, h: 5.5, color: STEEL });

// Places of the stories ----------------------------------------------------------------------------------------
lake.place('ice-book', book, { seen: 'N' }); lake.place('bow-window', [0, S + 0.7], { y: 0.7, seen: 'N' }); lake.place('stone-hearth', fire, { y: 0.8, seen: 'S' }); lake.place('red-lead', lead); lake.place('sofa', sofa);
cook.place('two-door-fridge', cold, { y: 1.2, seen: 'W' }); cook.place('spoon-cupboard', spoons, { y: 0.4, seen: 'W' }); lake.place('soup-spoon', measure); cook.place('kitchen-table', table);
boot.place('life-jackets', jackets); guard.place('guard-chair', chair); zara.place('crate-cot', cot); zara.place('block-crate', blocks); sleep.place('big-bed', big);
gap.place('gauge-staff', staff, { y: 1.2 }); lab.place('microscope', lens); lab.place('core-rack', rack); lab.place('companion-core', core);
quiet.place('reading-wardrobe', ward, { y: 1.4 }); quiet.place('voice-cards', cards); gap.place('wave-sign', wave); bay.place('measuring-boat', [-9.4, 3.15], { y: -0.7, seen: 'E' }); bay.place('white-disc', disc);
deck.place('lake-telescope', [5.75, 16.2], { y: 1.1, seen: 'N' }); deck.place('rocking-chairs', [5, 16.1], { y: 0.7, seen: 'E' }); deck.place('jetty-bell', [5.95, 26], { y: 1.4, seen: 'N' }); deck.place('stone-bucket', [5.15, 26.1], { y: 0.3, seen: 'N' });
void [front, labDoor, padded, out, bow, work, reeds];
export const lakecabin = h.done();
