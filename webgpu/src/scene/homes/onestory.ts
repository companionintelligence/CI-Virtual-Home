import { part } from '../house/parts';
import { at, bath, companionCore, curtains, desk, dining, end, fireplace, garden, home, kitchen, mid, pad, pictures, wardrobe } from './kit';

// A bank keeper's house of 1790 behind the flood bank of the Sedge: a roof far too big for its house, and in it one blue dormer, the only eye tall enough to look over the bank at the river.
// The old people live on the ground without a step; the boy and the river are upstairs. Windows on the garden side stand 3 m apart, and the dormer sits over the garden door.
const X = -7.4, N = -12.2, E = X + 12.8, S = N + 8;
/** Lines from west to east: kitchen, wash-room, hall and chimney, stair, bedroom. */ const KITCHEN = X + 3.5, HALL = X + 6.4, HEARTH = X + 7.25, BED = X + 9.3;
/** Lines from north to south: behind the wash-room and the bath, the bench in the hall, the foot of the stair's landing. */ const WET = N + 2.3, BENCH = N + 3.8, NOOK = N + 6.6;
/** Upstairs: where a floor begins to be of use, the west end that stays empty, the wall with the chalk goal, the head of the stair. */ const LN = N + 0.5, LS = S - 0.5, WEST = X + 2.4, CHALK = N + 3.2, GAP = N + 2.85, SHOWER = E - 1.5;
/** One bay of the garden front, and the middle of the dormer. */ const BAY = 3, EYE = X + 4.4;
/** Porch, barn. */ const PORCH = [HALL + 0.35, N - 1.5, HALL + 2.55, N] as const, BARN = [11.2, -12.4, 15.8, -7] as const;
const TAR = '#35302b', TILE = '#93361c', BRICK = '#94503a', BLUE = '#2f5590', CREAM = '#f1e8cf', LIME = '#ecdfbd', BOARDS = { kind: 'oak', color: '#a67c50' } as const;
/** Floor of the loft; garden, crest of the bank and river over the floor of the house. */ const LOFT = 2.72, LAWN = -0.12, CREST = 2.15, RIVER = 0.65, FAR = 300;

const lot = { w: 36, d: 34, street: 'N', ground: 'lawn', context: 'rural' } as const;
const h = home({
  id: 'onestory', name: 'Blue Dormer Cottage', styleKey: 'farmhouse', number: 11, style: 'A low tarred house under a roof of red pantiles far too big for it, with one blue dormer that looks over the flood bank at the river',
  people: [
    { id: 'willem', name: 'Willem', age: 71, does: 'retired tax inspector, grows pumpkins, explains forms on Mondays', room: 'Bedroom' }, { id: 'greet', name: 'Greet', age: 69, does: 'football referee in her last season', room: 'Bedroom' },
    { id: 'joris', name: 'Joris', age: 10, does: 'goalkeeper, here from Wednesday to Sunday', room: 'Dormer cabin' },
  ],
  lot: {
    ...lot, apart: 55, water: { kind: 'river', sides: ['S'], width: 54, farBank: 'none', y: RIVER } as never,
    land: {
      heights: [-18, 0, 18].flatMap((x) => [-17, -4, 6, 17].map((z) => [x, z, LAWN - 0.03] as const)), uneven: 0.05, country: { kind: 'plain', opens: 180, rise: 6, woods: 0.12, fields: 'open', settled: 'farms' },
      // The land between the two banks belongs to the river; then the crests, as straight as touchlines, and the ground under the house.
      pads: [
        pad([-FAR, 14.5, FAR, 75], 1.1, { soft: 3 }), pad([-FAR, 10, FAR, 13], CREST, { soft: 5 }), pad([-FAR, 76, FAR, 79], CREST - 0.4, { soft: 5 }), pad([X - 0.6, N - 1.9, E + 0.6, S + 3.4], LAWN),
      ],
    },
  },
  palette: { wall: TAR, trim: CREAM, roof: TILE, accent: BLUE, door: CREAM, interior: LIME, fittings: 'china', keep: ['wall', 'door', 'roof', 'trim', 'accent'] },
  because: {
    'door-covered': 'The porch is the shelter: its door is never locked, and behind the glass there is a dry floor and a notice board.',
    reach: 'A barn is entered from the yard.', 'little-glass: Barn': 'One works there with the double doors open.', 'one-side: Barn': 'The double doors open to the north, and the small door to the west.', 'spare-rooms': 'A barn and a loft under a roof that was built for hay are a third of it; the rooms people live in are small.',
    'empty-room: Stair': 'It is the well of the stair and nothing else.', halls: 'The hall is the changing room of this house and the landing its reading corner.', headroom: 'The roof comes down to the floor there on purpose; one kneels to the trunk.', small: 'The nook is a corner of the big room, one rocking chair wide.',
    'unused-terrace': 'It is the flood bank across the river.',
  },
  window: { w: 1.5, h: 1.15, sill: 0.8, grid: '4x2' as never, frame: CREAM }, doors: { color: CREAM, h: 2 },
});

const ground = h.storey('l1', { name: 'Ground floor', outline: [[X, N, E, S], { box: PORCH, h: 2.3 }, { box: BARN, h: 2.35 }], ceiling: 2.5, floor: 'terracotta', trimColor: CREAM, material: 'timber', plinth: { h: 0.35, material: 'brick', color: BRICK } });
const loft = h.storey('l2', { name: 'Loft', over: ground, outline: [[WEST, LN, E, LS], [EYE - 1.55, LS, EYE + 1.55, S]], knee: 0.6, ceiling: 2.6, floor: 'honey-oak', trimColor: CREAM, material: 'timber' });
const great = h.roof([X, N, E, S], { from: ground, y: LOFT, type: 'gable', ridge: 'x', pitch: 50, overhang: 0.5, finish: 'tile', color: TILE, ends: { E: 'half-hip', W: 'half-hip' }, halfHip: 0.45, gableWindow: false, skylights: [{ at: [X + 7.9, N + 1.75], w: 0.75, d: 0.95 }] } as never);
h.roof(PORCH, { from: ground, type: 'gable', ridge: 'z', pitch: 50, overhang: 0.4, finish: 'tile', color: TILE, gableWindow: false });
h.roof(BARN, { from: ground, type: 'gable', ridge: 'z', pitch: 42, overhang: 0.3, finish: 'tile', color: '#8d3a22', gableWindow: false });

// Rooms --------------------------------------------------------------------------------------------------------
const all = ['willem', 'greet', 'joris'], lime = { kind: 'plaster', color: LIME } as const, white = { kind: 'tile', color: '#f1f1ea' } as const;
const big = ground.room('Big room', [X, WET, HALL, S], { use: 'living', for: all, floor: BOARDS, fixtures: { ceiling: 'none', pendants: 0 } as never, walls: lime, ceiling: { kind: 'beams' } as never }), cook = ground.room('Kitchen end', [X, N, KITCHEN, WET], { use: 'kitchen', for: all, walls: lime, ceiling: { kind: 'beams' } as never });
const hearth = ground.room('Fireside', [HALL, BENCH, HEARTH, NOOK], { use: 'living', floor: BOARDS, fixtures: { ceiling: 'none' } as never, ceiling: { kind: 'beams' } as never, walls: lime }), nook = ground.room('Nook behind the chimney', [HALL, NOOK, BED, S], { use: 'study', for: ['greet'], floor: BOARDS, ceiling: { kind: 'beams' } as never, walls: lime });
const wash = ground.room('Wash-room', [KITCHEN, N, HALL, WET], { use: 'laundry', for: ['greet'], floor: { kind: 'tile', color: '#a9a89c' }, walls: lime });
const hall = ground.room('Hall with the boot bench', [HALL, N, BED, BENCH], { use: 'hall', for: all, floor: { kind: 'tile', color: '#8d5540' }, walls: lime }), porch = ground.room('Porch', PORCH, { use: 'foyer', floor: { kind: 'tile', color: '#8d5540' }, walls: lime });
const well = ground.room('Stair', [HEARTH, BENCH, BED, NOOK], { use: 'hall', walls: lime });
const bathroom = ground.room('Bath with a level shower', [BED, N, E, WET], { use: 'bath', floor: { kind: 'hex-tile', color: '#c9cdc4' }, walls: white }), sleep = ground.room('Bedroom', [BED, WET, E, S], { use: 'bed-primary', for: ['willem', 'greet'], floor: BOARDS, walls: { kind: 'paint', color: '#e4e6d6' } });
const barn = ground.room('Barn', BARN, { use: 'workspace', for: all, floor: 'concrete', walls: { kind: 'timber', color: '#7d6549' } });
const landing = loft.room('Loft landing', [HALL, LN, BED, NOOK], { use: 'hall', floor: BOARDS, for: all, ceiling: { kind: 'vault', rise: 5 } }), low = loft.room('Low end over the nook', [HALL, NOOK, BED, LS], { floor: BOARDS }), under = loft.room('Kit loft and storage', [BED, GAP, E, LS], { floor: BOARDS, ceiling: { kind: 'vault', rise: 5 } });
const joris = loft.room('Dormer cabin', [WEST, CHALK, HALL, LS], { floor: BOARDS, use: 'bed-kid', for: ['joris'], walls: { kind: 'shiplap', color: '#e9e6da', feature: { side: 'N', kind: 'paint', color: '#23272a' } } as never });
/** The floor reaches out under the dormer, so that one stands at its window. */ const eye = loft.room('Window in the dormer', [EYE - 1.55, LS, EYE + 1.55, S], { floor: BOARDS, use: 'bed-kid', for: ['joris'], walls: { kind: 'shiplap', color: '#e9e6da' } });
const guest = loft.room('Guest cabin', [WEST, LN, HALL, CHALK], { floor: BOARDS, use: 'bed-guest', for: ['willem'], walls: { kind: 'shiplap', color: '#e6e2d2' } }), spray = loft.room('Loft shower', [BED, LN, SHOWER, GAP], { use: 'bath', for: ['joris'], floor: { kind: 'hex-tile', color: '#c9cdc4' }, walls: white }), eaves = loft.room('Store under the eaves', [SHOWER, LN, E, GAP], { floor: BOARDS });

// Ways ---------------------------------------------------------------------------------------------------------
porch.frontDoor('N', mid(), { leaf: 'glazed', w: 1.05, h: 2.1, head: 'arch', color: CREAM } as never);
big.open(cook); big.open(hearth); big.open(nook); hall.open(well); landing.open(under); under.open(low); hall.open(porch);
hall.door(big, at(N + 2.85), { w: 0.9 }); hall.door(wash, at(N + 1.08), { w: 0.85 }); hall.door(bathroom, at(N + 1.2), { w: 0.85 }); hall.door(sleep, at(N + 2.9), { w: 0.85 });
wash.door(cook, end(0.12), { w: 0.8 }); bathroom.door(sleep, 0.3, { w: 0.8 }); wash.outside('N', end(0.35), { leaf: 'glazed', w: 0.9, h: 2, color: CREAM });
big.outside('S', at(EYE), { leaf: 'french', w: 1.6, h: 2.05, color: CREAM });
barn.outside('N', at(13.5), { leaf: 'double', w: 2.4, h: 2.3, color: TAR } as never); barn.outside('W', at(-8.4), { w: 1, h: 2, color: TAR });
well.stairs(loft, 'E', 0, 'S', { kind: 'U', turn: 'right', w: 0.92, going: 0.26 });
joris.open(eye); landing.door(joris, at(N + 3.68), { w: 0.76, h: 1.95 }); landing.door(guest, at(N + 2.5), { w: 0.76, h: 1.95 }); landing.door(spray, at(N + 2.3), { w: 0.76, h: 1.95 }); under.open(eaves);

// Windows ------------------------------------------------------------------------------------------------------
const south = big.window('S', at(EYE - BAY)), read = nook.window('S', at(EYE + BAY)), sun = sleep.window('S', at(EYE + 2 * BAY)); cook.window('W', at(N + 1.45), { w: 1, sill: 1.02, h: 0.95 }); big.window('W', at(N + 5.6)); cook.window('N', at(X + 1.85), { w: 1, sill: 1.02, h: 0.95 });
sleep.window('E', at(N + 4.3), { sill: 0.55, h: 1.4 }); wash.window('N', at(KITCHEN + 0.95), { w: 1, sill: 1.02, h: 0.95 }); bathroom.window('N', at(BED + 1.75), { w: 1, sill: 1.02, h: 0.95 }); porch.window('E', at(N - 0.82), { w: 1, sill: 0.8, h: 1.15 });
eye.dormer('S', at(EYE), 3.6, 'flat'); Object.assign(great.dormers!.at(-1)!, { h: 2.6, glass: 1.35, color: BLUE });
for (const [room, x] of [[guest, 4.4], [spray, 10.35]] as const) { room.dormer('N', at(X + x), 1.3, 'eyebrow'); Object.assign(great.dormers!.at(-1)!, { h: 1 }); }
under.window('E', at(N + 4.6), { w: 1, h: 1.15, sill: 0.8 });
ground.wall([HEARTH, BENCH], [HEARTH + 1.03, BENCH]);

// Things -------------------------------------------------------------------------------------------------------
const OLD = '#a98453', PINE = '#c39a62', PITCH = '#2f7a4a';
kitchen(cook, { walls: [{ side: 'W', units: '. sink .' }, { side: 'N', units: 'hob . fridge' }], color: '#dfd6bd', top: 'butcher', uppers: 'none', sink: 0.95, things: ['kettle-and-mug', 'cutting-board-set', 'bread-bin', 'utensil-crock', 'oil-pair'] });

// The long table: his end pale and toward the window, hers toward the kitchen, the bowl on the border.
big.put('flatweave-rug', [X + 1.62, N + 5.5], 90, { w: 3.5, d: 2.3, color: '#56707a', pattern: 'stripe' });
const T = X + 1.16, oak = dining(big, [T, N + 5.5], { seats: 7, table: 'farmhouse-table', w: 2.6, d: 0.88, rot: 90, bench: 'W', chair: 'windsor-chair', chairs: { color: '#7a5a3a' }, pendant: '', on: '', color: OLD }), TABLE = 0.76;
Object.assign(oak.item, { id: 'form-table' }); big.over([T, N + 6.1], 'enamel-lamp', { pulley: true, drop: 1.02, w: 0.46, color: '#2f5f4c' });
big.on(oak, 'fruit-bowl-cards', 0, 0, { id: 'booking-bowl' }); big.put('pencil-row', [T + 0.27, N + 6.62], 90, { y: TABLE, id: 'pencil-row' }); big.put('folder', [T - 0.17, N + 6.55], 88, { y: TABLE }); big.put('typed-page', [T + 0.08, N + 6.15], 93, { y: TABLE });
big.put('coffee-for-two', [T + 0.05, N + 4.75], 90, { y: TABLE });
for (let k = 0; k < 6; k++) big.put('tin', [T - 0.7, N + 4.6 + k * 0.36], 90, { y: 0, w: 0.24, d: 0.22, h: 0.12, shape: k % 3 === 1 ? 'round' : 'square', color: ['#8c3b32', '#2f4f63', '#b08a3a', '#4c6a4b', '#7a5a78', '#a4552f'][k]!, text: `${1970 + k * 6}`, ...(k === 4 && { id: 'biscuit-tins' }) }, oak.group);

// Between the salt and the radio leans the photograph; the nail it came from is still over the table.
const buffet = big.by('N', at(X + 4.35), 'sideboard', { w: 1.7, d: 0.45, color: '#6d5238' });
big.on(buffet, 'jar', 0.62, 0.05); const cup = big.on(buffet, 'framed-print', 0.12, -0.14, { w: 0.62, h: 0.46, art: 'photo' }); big.on(buffet, 'old-radio', -0.56, 0.02, { look: 'set', color: '#7a5a3a' }); big.hang('N', at(X + 4.35), 'crockery-shelf', 1.5, { w: 1.3 });

fireplace(hearth, 'E', at(N + 5), { style: 'mantel', w: 1.25, d: 0.36, color: CREAM, chimney: { w: 0.95, d: 0.8, h: 0.95, material: 'brick', color: BRICK } as never });
const plank = hearth.hang('E', end(0.06), 'core-shelf', 1.12, { w: 0.86, d: 0.26 }); const core = companionCore(hearth, plank, { side: -0.24 });
// The big room looks at the Core over the arm of a chair; on Boxing Day the photograph is played again before the barn.
big.place('companion-core', core, { seen: 'W' }); big.place('cup-final-print', cup);
hearth.on(plank, 'volumes', 0.14, 0, { w: 0.5, h: 0.2, d: 0.14, n: 39, color: '#7a3a36', back: '#5f6670', id: 'rule-books' });
hearth.hang('N', mid(), 'wall-sconce', 1.7); hearth.put('laundry-basket', [HEARTH - 0.32, N + 6.18], 270, { w: 0.5, h: 0.42, d: 0.4 }); hearth.put('record-sleeves', [HEARTH - 0.56, N + 5.98], 270, { y: 0.02, w: 0.32, d: 0.32, id: 'choir-record' });
big.put('slipcover-sofa', [X + 4.45, N + 5], 90, { w: 2, color: '#6f7d6a' }); big.put('wingback-armchair', [X + 5.72, N + 6.2], 150, { color: '#a4623e' }); big.put('area-rug', [X + 5.55, N + 5], 90, { w: 2.2, d: 1.5, color: '#8e3f38' });
const behind = big.put('sofa-table', [X + 3.78, N + 5], 270, { w: 1.5, d: 0.32, color: OLD }); big.on(behind, 'book-stack', -0.45, 0); big.on(behind, 'table-lamp', 0.5, 0, { w: 0.26, h: 0.44, d: 0.26 }); big.on(behind, 'photo-album', 0.02, 0);
pictures(big, 'W', at(N + 3.7), 'framed-print', { w: 0.8, h: 0.6, artStyle: 'map' }); big.put('floor-lamp', [X + 4.3, N + 6.32], 90); big.put('ottoman', [X + 5.45, N + 4.7], 90, { color: '#8a6a48', w: 0.6, d: 0.45 });
const shelf = nook.by('N', at(X + 7.55), 'low-bookshelf', { w: 1.1, d: 0.3, color: OLD }); nook.put('rocking-chair', [BED - 0.6, N + 7.4], 280, { color: '#6d5238' }); nook.put('floor-lamp', [X + 8.3, NOOK + 0.3], 270); nook.put('record-player', [X + 7.3, NOOK + 0.26], 0, { y: 0.77 }, shelf.group); nook.hang('N', at(X + 7.5), 'gallery-wall', 1.25, { w: 1.3, motifs: ['seascape', 'map', 'landscape', 'floral'] } as never);
big.hang('S', at(X + 2.88), 'wall-clock', 1.6, { w: 0.34, h: 0.34 }); pictures(big, 'S', at(X + 5.95), 'framed-print', { w: 0.6, h: 0.48, artStyle: 'seascape' }); big.on(buffet, 'photo-prints', 0.36, 0.1);

// Up to here mud is allowed.
const bench = hall.by('S', at(HALL + 1), 'number-bench', { w: 1.72, d: 0.38, whistle: true, spoon: true, color: '#b98f58', id: 'boot-bench' }); hall.hang('W', at(N + 1.96), 'coat-hooks', 0.68, { w: 0.8, wears: ['parka', 'raincoat', 'small puffer'] }); hall.put('door-mat', [HALL + 1.45, N + 0.45], 0, { w: 1, d: 0.6 });
hall.put('shoe-line', [HALL + 1.3, N + 3.3], 180, { w: 0.95, pairs: ['boots', 'trainers', 'boots', 'small trainers'] }, bench.group);
hall.place('brass-whistle', [HALL + 0.23, BENCH - 0.3], { y: 1.32, seen: 'N' }); hall.place('stud-spoon', [HALL + 1, BENCH - 0.3], { y: 1.5, seen: 'N' });
const board = porch.hang('W', at(N - 0.72), 'notice-board', 0.95, { w: 0.8, h: 0.62, id: 'notice-board', holds: ['letter:^Fixtures\n\nSat 10  home\nSat 17  away\nWed 21  cup', 'photo:landscape', 'note:Oranges\nMilo\nAnouk\nJoris', 'card:Whistle is\nin the hall', 'ticket:Row 1', 'drawing:sailboat'] });
porch.put('shoe-line', [PORCH[0] + 0.3, N - 0.72], 90, { w: 0.95, pairs: ['wellingtons', 'wellingtons', 'small wellingtons'], colors: ['#3f5a3c', '#23272a', '#c8a02f'] }); porch.by('E', at(N - 0.82), 'cushioned-bench', { w: 0.95, d: 0.36, h: 0.44, color: '#5e6b62' }); hall.hang('N', at(HALL + 0.22), 'on-nail', 1.35, { what: 'oranges' });
void board;

// Two machines, a tub, and fourteen jerseys between the back door and the boiler.
wash.put('peg-line', [KITCHEN + 1.85, N + 1.9], 180, { w: 1.9, h: 1.3, color: PITCH, n: 14, id: 'number-line' });
wash.put('vessel', [KITCHEN + 0.95, N + 0.42], 0, { kind: 'tub', w: 0.75, h: 0.34, d: 0.5, y: 0.04, id: 'zinc-tub' }); wash.by('S', at(KITCHEN + 1.35), 'washing-machine'); wash.by('S', at(KITCHEN + 1.98), 'dryer'); wash.hang('E', at(N + 0.34), 'wall-boiler', 1.25, { w: 0.42 }); wash.by('S', end(0.02), 'laundry-basket', { w: 0.4, d: 0.4 });

// One floor from the bed to the drain, a stool for studs that will not come off, and the hook at the height of a whistle.
bathroom.by('E', at(N + 0.78), 'walk-in-shower', { w: 1.4, d: 0.95, floor: 'tiles' }); bath(bathroom, { with: ['toilet', 'basin'], at: { toilet: ['N', BED + 1.2], basin: ['S', BED + 2.0] }, towel: '#5f7f88' }); bathroom.put('shower-stool', [E - 0.38, N + 1.86], 300); bathroom.hang('E', at(N + 1.9), 'on-hooks', 1.25, { w: 0.24, wears: ['robe'] });

// His side tidy, hers not; the third drawer has the bright knob.
sleep.by('E', at(N + 6.62), 'headboard-bed', { w: 1.6, d: 2.05, color: '#8a6a48' });
for (const [n, book] of [[5.56, 'closed-book'], [7.66, 'book-stack']] as const) { const t = sleep.by('E', at(N + n), 'bedside-table', { w: 0.42, d: 0.38, color: n < 6 ? OLD : '#d8cfb8' }); sleep.on(t, 'table-lamp', 0.08, -0.05, { w: 0.24, h: 0.42, d: 0.24 }); sleep.on(t, book, -0.1, 0.07, { w: 0.14, d: 0.18 }); }
sleep.by('W', at(N + 6.6), 'chest-of-drawers', { w: 0.9, h: 0.95, d: 0.44, color: PINE, id: 'third-drawer' }); wardrobe(sleep, 'W', at(N + 4.6), 1.8, { color: '#d9d4c2' }); sleep.put('windsor-chair', [E - 0.45, N + 2.82], 305, { color: '#3b3a38' }); sleep.hang('N', at(E - 1.2), 'on-hooks', 0.82, { w: 0.5, wears: ['jacket'], colors: ['#1d1d20'] }); sleep.put('flatweave-rug', [E - 0.9, N + 4.5], 90, { w: 1.4, d: 1, color: '#7f8f86' }); pictures(sleep, 'W', at(N + 6.6), 'framed-print', { w: 0.5, h: 0.4 });

barn.by('E', at(-9.4), 'workbench', { w: 1.8 }); barn.window('E', at(-7.85), { w: 1, sill: 1.02, h: 0.95 }); barn.by('S', at(11.9), 'steel-shelving', { w: 0.9, h: 1.7 }); barn.by('W', at(-11.75), 'crate', { w: 0.6 }); barn.by('W', at(-10.75), 'folding-table', { w: 0.9, d: 0.5 }); barn.put('peg-line', [13.6, -10.4], 0, { kind: 'jerseys', w: 2, h: 0.95, n: 5, color: '#b5483a' }); barn.put('wheelbarrow', [12.9, -9.3], 30); barn.put('bicycle', [14.2, -7.6], 90, { color: BLUE }); barn.put('garden-gear', [15.4, -11.6], 270);
barn.by('W', at(-10.1), 'wall-ladder', { y: 1.35, look: 'wood', w: 2.2 }); barn.by('E', at(-10.9), 'pole', { end: 'figures' }); barn.hang('S', at(14.9), 'tool-board', 1.15, { w: 1.2, look: 'planks' });

// Upstairs: the boy at the wheel of his ship.
joris.put('single-bed', [WEST + 1.09, LS - 0.72], 90, { color: OLD, w: 0.95, d: 1.98 }); joris.by('N', at(X + 3.85), 'goal', { w: 2.6, h: 1.75, d: 0.02, painted: true, crosses: 22, id: 'chalk-goal' });
joris.put('peg-line', [EYE, LS - 0.45], 0, { kind: 'gloves', w: 3.2, h: 0.95, id: 'glove-string' });
desk(joris, 'W', at(N + 4.75), { w: 1.1, set: 'school', chair: 'wood-stool', type: 'writing-desk', color: OLD }); joris.by('E', at(N + 5.2), 'chest-of-drawers', { w: 0.8, h: 0.9, d: 0.42, color: BLUE }); joris.put('area-rug', [EYE - 0.1, N + 4.9], 0, { w: 2, d: 1.4, color: PITCH }); joris.by('E', at(N + 6.05), 'toy-box', { w: 0.7, d: 0.42 });

// The bed for whoever is in the wrong, with the harvest under it.
const cot = guest.put('single-bed', [X + 4.4, N + 1.62], 0, { look: 'iron', w: 0.92, d: 1.95, h: 1.02, color: '#85888a', id: 'apple-bed' }); for (const v of [1.1, 1.75]) guest.put('apple-rows', [X + 4.4, N + v], 90, { y: 0.01, w: 0.56, d: 0.76 }, cot.group);
guest.by('S', at(X + 3.5), 'bentwood-chair'); guest.by('W', at(N + 2.15), 'chest', { w: 0.9, h: 0.5, d: 0.42, color: '#5e6b62' }); const night = guest.put('wood-stool', [X + 5.2, N + 1.35], 0, { h: 0.5 }); guest.on(night, 'table-lamp', 0, 0, { w: 0.22, h: 0.36, d: 0.22 });

landing.by('N', at(X + 7.42), 'low-bookshelf', { w: 1.8, h: 0.62, d: 0.3, gap: 0.35, color: OLD }); low.put('carton-stack', [X + 8.6, N + 6.92], 180, { w: 0.8, h: 0.5, d: 0.4 }); landing.put('slipper-chair', [X + 8.84, N + 1.42], 0, { color: '#6f7d6a' }); low.hang('W', at(N + 6.95), 'wall-sconce', 0.78); low.put('laundry-basket', [X + 7.95, N + 6.95], 0, { w: 0.4, d: 0.36, h: 0.4 }); low.put('chest', [X + 6.98, N + 6.95], 180, { w: 0.95, d: 0.45, color: '#5e6b62' }); landing.put('runner-rug', [X + 7.7, N + 2.3], 90, { w: 0.7, d: 1.8, color: '#7a4a3c' });
bath(spray, { with: ['toilet'], towel: PITCH }); spray.by('E', end(0.06), 'tray-shower', { side: 'right', drawn: 0.4, cloth: '#dfe6da' }); spray.by('W', at(N + 1.58), 'pedestal-sink', { w: 0.5, h: 1.52, d: 0.42 });
under.by('S', at(E - 1.05), 'crates', { gap: 0.5, w: 0.9, n: 2, with: 'bottles' }); under.by('N', at(BED + 1.42), 'steel-shelving', { w: 1, h: 1.5, d: 0.4 }); desk(under, 'E', at(N + 4.6), { w: 1.2, set: 'paper', chair: 'windsor-chair', type: 'writing-desk', color: OLD }); eaves.put('carton-stack', [SHOWER + 0.45, LN + 0.75], 0, { w: 0.6, h: 0.6 }); eaves.put('crates', [SHOWER + 1.05, LN + 0.6], 90, { w: 0.62, n: 1, with: 'apples' }); eaves.put('bag', [SHOWER + 0.5, LN + 1.45], 90, { n: 4 }); eaves.put('pole', [E - 0.32, N + 2.3], 270, { end: 'net', h: 1.9 }); under.put('bag', [E - 0.4, N + 6.2], 260); under.put('peg-line', [BED + 1.65, N + 6.1], 0, { kind: 'jerseys', w: 2.2, h: 0.95, n: 6, color: PITCH }); under.put('pool-gear', [BED + 0.55, N + 5.05], 90, { n: 3 }); under.put('bag', [BED + 1.55, N + 6.8], 10, { n: 2 }); under.put('area-rug', [E - 1.75, N + 4.6], 90, { w: 1.5, d: 1.1, color: '#7a4a3c' }); under.put('carton-stack', [BED + 0.8, N + 6.6], 170, { h: 0.7 });
for (const w of [south, read, sun]) curtains(w.room, w, { short: true, color: '#efe8d6' });

// Garden -------------------------------------------------------------------------------------------------------
const g = garden(h), GATE = 1.6;
g.way({ w: 1.4, surface: 'brick', color: '#a5694f' }); g.terrace([X + 1.2, S + 0.25, X + 8.4, S + 3.2], { surface: 'brick', color: '#a5694f' });
g.put('outdoor-table', [X + 2.9, S + 1.8], 0, { w: 1.6, d: 0.8 }); g.put('garden-bench', [X + 2.9, S + 0.62], 0, { w: 1.6 }); for (const [u, turn] of [[-0.45, 175], [0.5, 190]] as const) g.put('windsor-chair', [X + 2.9 + u, S + 2.65], turn, { color: CREAM });
g.drive([-14.6, -17, -11.8, -9.7], { surface: 'gravel', car: '#6d7f86' }); g.path([[-11.8, N - 1], [X + 5.5, N - 1]], { w: 1.2, surface: 'brick', color: '#a5694f' });
g.path([[X + 8.4, S + 1.6], [GATE, S + 1.6], [GATE, 5]], { w: 1.2, surface: 'brick', color: '#a5694f' });
g.hedge([[-11.6, -16.7], [-0.6, -16.7]], 0.9, 0.5); g.hedge([[1.5, -16.7], [17.5, -16.7]], 0.9, 0.5);

// The goal on the barn, its grass, the two chairs back to back, the pumpkin out of range.
g.terrace([12.3, -16.9, 14.7, BARN[1] - 0.25], { surface: 'gravel' }); g.terrace([-12.4, -0.5, -6.6, 4.1], { surface: 'soil' });
g.put('goal', [13.5, BARN[3] + 0.31], 0, { w: 3, h: 1.95, d: 0.02, painted: true, twice: 'left', id: 'painted-goal', y: LAWN });
g.put('sign', [-0.75, 1.32], 0, { y: -0.55, look: 'board', text: 'CHECKED' }); g.put('deckchair', [3.6, 1.7], 90, { color: PITCH, id: 'two-deckchairs' }); g.put('deckchair', [2.4, 1.7], 270, { color: '#f0e6cf', stripe: '#b5483a' });

// Up the bank by steps in the grass, over it, and down to the boat.
g.fence([[-17.6, 5], [17.6, 5]], { style: 'post-rail', gates: [[GATE, 5]], gate: 1.3, h: 1 });
g.steps([GATE, 5.4], 'S', 13, { w: 1.3, style: 'grass', rail: 'none' }); g.path([[GATE, 10], [GATE, 16.2]], { w: 1.2, surface: 'lawn', color: '#8f9a58', style: 'grass' }); g.path([[-60, 11.5], [60, 11.5]], { w: 1.8, surface: 'lawn', color: '#8f9a58' });
for (const [x, z, tall] of [[-16, -6.4, 4.4], [-16, -2.2, 4], [-16.1, 2, 4.6]] as const) g.tree('apple', [x, z], tall);

h.site.push(
  // The board of the pool on its post.
  { type: 'pole', at: [-0.75, 1.2], h: 1.35, d: 0.12, end: 'nothing' } as never,
  { type: 'pool', poly: Array.from({ length: 28 }, (_, k) => [-2.6 + 1.5 * Math.cos(k * Math.PI / 14), 1.9 + 1.5 * Math.sin(k * Math.PI / 14)] as const), depth: 1.15, id: 'round-pool', lamps: false, cover: '#a98d66' } as never,
  part({ type: 'pumpkin', at: [-9, 1.9], w: 1.25, color: '#d9822b', vines: 1.9, id: 'pumpkin-bed' } as never), part({ type: 'pumpkin', at: [-11, 0.3], w: 0.6, cloth: 'none', vines: 1 }),
  part({ type: 'sunflowers', from: [-6.9, N - 0.75], to: [-4.2, N - 0.75], rot: 180 }), part({ type: 'sunflowers', from: [2.4, N - 0.75], to: [5, N - 0.75], rot: 180, h: 1.9 }),
  part({ type: 'sheep', at: [9, 11], w: 14, d: 4, n: 6, rot: 200 }), part({ type: 'rain-tank', at: [X - 0.62, S - 0.7], style: 'butt' }),
  part({ type: 'jetty', from: [GATE, 16.2], to: [GATE, 24], w: 1.6, head: { w: 4, d: 2 }, boat: 'left', boatColor: BLUE }),
  // Ducks by the jetty, whose house floats, and two that come over the bank for what falls from the table.
  part({ type: 'birds', kind: 'duck', at: [5.6, 14.2], rot: 200, n: 5, w: 4, d: 1.6 }), part({ type: 'birds', kind: 'duck', at: [-0.2, 3.9], rot: 30, n: 2, w: 1.6, d: 0.8 }), part({ type: 'duck-house', at: [7.2, 21.4], rot: 205, raft: true, y: RIVER } as never),
  part({ type: 'sailboat', at: [-14, 46], rot: 8 }), part({ type: 'sailboat', at: [34, 58], rot: 172, l: 13, sail: '#d9cba6' }),
);
g.place('cup-final-print', [13.5, BARN[3] + 1.2], { y: 0.4, seen: 'S' });
export const onestory = h.done();
