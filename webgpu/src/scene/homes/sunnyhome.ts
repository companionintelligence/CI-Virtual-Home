import { part } from '../house/parts';
import { at, bed, coats, companionCore, desk, garden, home, kitchen, mid, pad } from './kit';

// The yard of a removal firm in the fen: a low brick stable and a tall black van shed with glass where its doors were, and a small office wedged between.
/** The van shed (its ridge runs north to south), the tack room, the stable; the bench under glass behind, the store across the yard. */
const A = -13.2, B = -5.6, C = 0, D = 6.2, RIDGE = (A + B) / 2, ARCH = (C + D) / 2;
const N = -11, S = 1.6, FRONT = 2.6, YARD_GABLE = -1.3, BACK = -7.2;
const BENCH = [-12.2, N - 1.15, -7.4, N] as const, STORE = [11, -3.4, 15.6, 7.2] as const, STABLE = [C, BACK, D, YARD_GABLE] as const;
/** In the shed, from the glass to the back: edge of the loft, end of the table's room, the wall before the workshop; boot room beside the kitchen. */
const EDGE = -2.95, KITCHEN = -4.3, SHOP = -8.5, BOOTS = -10.6;
/** In the tack room: entry beside the office, the low passage behind it, the toilet. */
const ENTRY = -3.4, OFFICE = -1.6, PASS = -2.55, WC = -3.95;
/** Up in the loft: behind the deck, behind the bath, behind Tali's room; the way between them. */
const DECK = -5.35, BATH = -7.6, TALI = -9.2, WAY = -9.5, GUEST = -8.4;
/** Across the yard: the crews' room and the corner for blankets at the end of the store. */ const CREW = 5.2, WASH = 13.2;
/** The yard under the floors. */ const YARD = -0.15;
const TAR = '#2a2a2b', BRICK = '#6b3829', YELLOW = '#f2a71b', LIME = '#ece5d6', ROOF = '#2c2e30', SASH = '#1b1c1d', OLD_RED = '#8f2f26', GREEN = '#3d5145', ELM = '#6d5038', PINE = '#b98d57', WOOL = '#8d908f';

const lot = { w: 42, d: 36, street: 'S', ground: 'meadow', context: 'rural' } as const;
const h = home({
  id: 'sunnyhome', name: 'Sunny Home', styleKey: 'industrial', number: 11, style: 'The yard of a removal firm: a low brick stable and a tall black van shed with glass where its doors were, and a small office wedged between',
  people: [
    { id: 'ruth', name: 'Ruth', age: 39, does: 'runs Adler & Daughter, removals and storage', room: 'Bedroom' },
    { id: 'noam', name: 'Noam', age: 41, does: 'mends milking robots, also at three in the morning', room: 'Bedroom' },
  ],
  lot: {
    ...lot, apart: 60, open: true,
    land: {
      uneven: 0.08, heights: [[-21, 18, -0.6], [-6, 18, -0.2], [8, 18, -0.2], [21, 18, -0.45], [-21, 4, -0.8], [21, 2, -0.5], [-21, -9, -1.2], [21, -9, -1.1], [-21, -18, -1.7], [-6, -18, -1.6], [8, -18, -1.65], [21, -18, -1.7]],
      country: { kind: 'plain', opens: 0, drop: 1, rise: 3, water: 'river', shore: 'grass', woods: 0, fields: 'open', settled: 'farms' },
      pads: [
        pad([-20.6, -40, -19.4, 40], -1.3, { soft: 2.6 }), pad([-16.6, 2, 16.6, 17.4], YARD, { soft: 2.8 }), pad([-16.6, -9, A, 3], YARD, { soft: 2.8 }), pad([C, YARD_GABLE - 1, 12, 3], YARD, { soft: 1.6 }),
        pad([B, -12.4, 5.4, BACK + 1], -0.3, { soft: 2.6 }), pad([-14, -16.6, -3.4, N], -0.3, { soft: 1.6 }),
      ],
    },
  } as never,
  palette: { wall: TAR, trim: '#1f2021', roof: ROOF, accent: YELLOW, door: YELLOW, interior: LIME, fittings: 'chrome', keep: ['wall', 'door', 'roof', 'trim', 'accent'] },
  because: {
    through: 'The boot room is his way in at five in the morning, and the workshop behind it is his too: nobody else passes.',
    'spare-rooms': 'His sister Tali sleeps there every second month, and half of the ground floor is a trade.',
    reach: 'What stands in the store belongs to other people, and the crews never come through the house.',
    'private-door': 'The door has been on a list for four years; a removal blanket hangs on seven rings in its place.', 'blocked-door': 'The blanket is the door.',
    stair: 'It goes up the side wall of the shed as it did when boxes were carried to the loft.', large: 'It was built for two vans; the table, the hoist and the stair have it now.', long: 'The loft is a gallery: one looks down from it at the table.',
    roofs: 'A shed, a stable, a tack room between them and a store: four buildings of four ages, all under dark metal.', 'first-sight': 'The first thing one sees is the receipt that she wrote for him on the night he moved in.', 'sofa-view': 'It faces the crate that nobody may open.', 'bare-terrace': 'Vans back up to the store across it.', 'desk-light': 'He looks over the rail at the whole glass gable.',
    'window-sizes': 'Glass where the van doors were, round heads in the stable, a strip over the bench, and one sash everywhere else.',
  },
  window: { w: 1.1, h: 1.25, sill: 0.95, grid: '2x2', frame: '#1f2021' }, doors: { color: '#4d5a4c', h: 2.05 }, mouldings: 'plain',
});

const ground = h.storey('l1', {
  name: 'Ground floor', ceiling: 2.75, floor: 'concrete', material: 'board-and-batten', trimColor: '#1f2021', plinth: { h: 0.6, material: 'brick', color: BRICK },
  outline: [[A, N, B, S], { box: [B, PASS, C, FRONT], h: 2.75 }, { box: [B, WC, ENTRY, PASS], h: 2.75 }, { box: [...STABLE], h: 2.95, material: 'hand-brick', color: BRICK }, { box: [...BENCH], h: 2.1 }, { box: [...STORE], h: 2.5 }] as never,
});
const upper = h.storey('l2', { name: 'Loft', over: ground, outline: [[A, N, B, S]], knee: 2.05, ceiling: 2.5, floor: 'oak', material: 'board-and-batten', trimColor: '#1f2021' });
const zinc = { from: ground, type: 'flat', parapet: 0.14, finish: 'zinc', color: '#8d9496', overhang: 0 } as const, STOVE = [0.72, -4] as const;
h.roof(upper, { type: 'gable', ridge: 'z', pitch: 48, finish: 'seam', color: ROOF, overhang: 0.22, gableWindow: false });
h.roof([...STABLE], { from: ground, type: 'gable', ridge: 'z', pitch: 40, finish: 'seam', color: ROOF, overhang: 0.2, gableWindow: false, chimney: { at: [...STOVE], w: 0.72, d: 0.6, h: 1.5, material: 'brick', color: BRICK } } as never);
h.roof([B, PASS, C, FRONT], zinc); h.roof([B, WC, ENTRY, PASS], zinc);
h.roof([...BENCH], { from: ground, type: 'shed', high: 'S', pitch: 34, finish: 'seam', color: ROOF, overhang: 0.12, skylights: [-11, -9.8, -8.6].map((x) => ({ at: [x, N - 0.6], w: 1.05, d: 0.95 })) } as never);
h.roof([...STORE], { from: ground, type: 'shed', high: 'W', pitch: 10, finish: 'seam', color: ROOF, overhang: 0.25 });

// Rooms --------------------------------------------------------------------------------------------------------
const both = ['ruth', 'noam'], bricks = { kind: 'hand-brick', color: '#8a5340' } as const, old = { kind: 'timber', color: '#8d6f4e' } as const, white = { kind: 'shiplap', color: '#e9e2d2' } as const, lime = { kind: 'limewash', color: LIME } as const, slab = { kind: 'concrete', color: '#aaa496' } as const, unlit = { ceiling: 'none' } as never;
const hall = ground.room('Table in the van shed', [A, KITCHEN, B, S], { use: 'dining', for: both, walls: white, floor: slab, fixtures: unlit }), cook = ground.room('Kitchen', [BOOTS, SHOP, B, KITCHEN], { use: 'kitchen', for: both, walls: white, floor: slab });
const boots = ground.room('Boot room', [A, SHOP, BOOTS, KITCHEN], { use: 'laundry', for: ['noam'], walls: { kind: 'tile', color: '#e8e9e2' }, floor: { kind: 'tile', color: '#7d8280' } }), shop = ground.room('Workshop', [A, N, B, SHOP], { use: 'workspace', for: ['noam'], walls: lime, floor: slab }), bench = ground.room('Bench under the roof window', BENCH, { use: 'workspace', for: ['noam'], ceiling: { kind: 'vault' }, walls: lime, floor: slab });
const entry = ground.room('Entry between the gables', [B, PASS, ENTRY, FRONT], { use: 'foyer', for: both, walls: old, floor: slab }), pass = ground.room('Low passage', [ENTRY, PASS, C, OFFICE], { use: 'hall', walls: old, floor: slab }), office = ground.room('Tack room office', [ENTRY, OFFICE, C, FRONT], { use: 'study', for: ['ruth'], walls: { kind: 'board-and-batten', color: '#59685a' }, floor: { kind: 'oak', color: '#94714c' } });
const wc = ground.room('Guest toilet', [B, WC, ENTRY, PASS], { use: 'powder', walls: { kind: 'limewash', color: '#c9ab7c' }, floor: slab }), lounge = ground.room('Lounge in the stable', STABLE, { use: 'living', for: both, walls: bricks, floor: { kind: 'brick-paver', color: '#8b6a55' }, ceiling: { kind: 'vault', rise: 3 }, fixtures: unlit });
const store = ground.room('Store for other people’s things', [STORE[0], STORE[1], STORE[2], CREW], { walls: lime, floor: slab, bare: true }), tap = ground.room('Toilet and tap for the crews', [STORE[0], CREW, WASH, STORE[3]], { use: 'powder', walls: lime, floor: slab }), wraps = ground.room('Blankets and straps', [WASH, CREW, STORE[2], STORE[3]], { walls: lime, floor: slab, bare: true });
const loft = upper.room('Loaders’ loft', [A, DECK, B, S], { use: 'study', for: both, ceiling: { kind: 'vault', rise: 5 }, walls: white, fixtures: unlit }); upper.void([A, EDGE, B, S]);
const way = upper.room('Way between the rooms', [WAY, BATH, GUEST, DECK], { use: 'hall', walls: lime }), bath = upper.room('Bathroom', [A, BATH, WAY, DECK], { use: 'bath', for: both, walls: { kind: 'limewash', color: '#dfe3dc' }, floor: 'oak' }), sleep = upper.room('Bedroom', [A, N, GUEST, BATH], { use: 'bed-primary', for: both, walls: lime, palette: { accent: '#8f9c9f', wood: ELM } } as never), closet = upper.room('Wardrobe', [GUEST, N, B, TALI], { walls: lime }), tali = upper.room('Tali’s room', [GUEST, TALI, B, DECK], { use: 'bed-guest', for: ['noam'], walls: { kind: 'limewash', color: '#c9d3ce' } });

// Ways ---------------------------------------------------------------------------------------------------------
hall.open(cook); shop.open(bench); entry.open(pass); store.open(wraps);
entry.frontDoor('S', 0.12, { leaf: 'single', w: 1.25, h: 2.2, color: YELLOW, canopy: { kind: 'flat', depth: 1, color: '#2a2b2c' } } as never); entry.window('S', at(-3.72), { w: 0.4, h: 2.1, sill: 0.1, grid: 'none' });
entry.door(hall, at(-0.95), { style: 'cased', w: 1.15, h: 2.3 }); entry.door(office, at(-0.75), { w: 0.85 }); entry.door(wc, at(-3.94), { style: 'pocket', w: 0.75 }); pass.door(lounge, mid(), { w: 0.68, h: 1.95 });
office.outside('E', at(1.9), { leaf: 'glazed', w: 0.95, color: YELLOW }); cook.door(boots, at(-5.35), { w: 0.85 }); boots.door(shop, at(-11.3), { w: 0.8 }); cook.door(shop, at(-10.05), { style: 'glazed', w: 0.85, color: '#2b2c2d' }); boots.outside('W', at(-5.4), { leaf: 'single', w: 0.95, color: YELLOW }); cook.outside('E', at(-4.86), { leaf: 'glazed', w: 0.95, color: YELLOW });
shop.outside('E', at(-9.95), { leaf: 'double', w: 1.8, h: 2.15, color: YELLOW }); lounge.outside('N', at(5.35), { leaf: 'single', w: 0.8, h: 2, color: YELLOW });
hall.stairs(upper, 'W', 0, 'N', { w: 1, going: 0.25, style: 'timber', treads: 'oak', stringer: OLD_RED });
store.outside('W', at(-1.2), { leaf: 'double', w: 2.8, h: 2.3, color: TAR }); store.outside('W', at(2.8), { leaf: 'double', w: 2.8, h: 2.3, color: TAR }); tap.outside('W', at(6.2), { leaf: 'single', w: 0.9, color: TAR });
loft.open(way); loft.door(bath, at(-10.3), { style: 'cased', w: 0.9 }); way.door(sleep, mid(), { w: 0.8 }); way.door(tali, at(-6.3), { w: 0.8 }); sleep.door(closet, at(-9.74), { style: 'pocket', w: 0.8 });

// Windows: one size of sash, the same twice as wide, and what the old buildings had ------------------------------------
const SASHES = { w: 1.1, h: 1.2 } as const, PAIR = { w: 2.2, h: 1.05, panes: 2 } as const, ARCHED = { w: 1.1, h: 2.1, head: 'arch' } as const;
hall.window('S', at(RIDGE), { type: 'glass', w: 4, h: 2.68, sill: 0.03, panes: 2, grid: '2x4', frame: SASH } as never); loft.window('S', at(RIDGE), { w: 4, h: 2, sill: 0.02, panes: 2, grid: '2x2', frame: SASH } as never);
office.window('E', at(-0.05), { ...PAIR, sill: 0.86 }); cook.window('E', at(-7.7), { ...SASHES, sill: 1.02 }); wc.window('N', mid(), { w: 0.6, h: 0.5, sill: 1.75 }); bench.window('N', mid(), { w: 4.2, h: 0.95, sill: 1 });
lounge.window('S', at(ARCH), { w: 1.4, h: 1.4, sill: 3.08, head: 'round', grid: '2x2', surround: 'brick-soldier', frame: SASH } as never);
for (const x of [1.35, 2.95]) lounge.window('N', at(x), { ...ARCHED, sill: 0.6 } as never);
bath.window('W', at(-6.66), { ...SASHES, sill: 0.8 }); boots.window('W', at(-6.66), { ...SASHES, sill: 1.02 }); const evening = sleep.window('W', at(-9.4), { ...PAIR, sill: 0.8 }); loft.window('W', at(-4.6), { ...SASHES, sill: 0.7 }); sleep.window('N', at(RIDGE), { ...SASHES, sill: 0.75 }); tali.window('E', at(-7.7), { ...SASHES, sill: 0.7 }); loft.window('E', at(-4.72), { ...SASHES, sill: 0.7 }); hall.window('W', at(0.85), { ...SASHES });
for (const z of [-1.9, 0.9, 3.6]) store.window('E', at(z), { w: 1.1, h: 0.4, sill: 2.02, grid: 'none' });

// The van shed ---------------------------------------------------------------------------------------------------
const ramp = hall.put('ramp-table', [RIDGE, -1.6], 90, { w: 4, d: 0.95 }), beam = hall.over([RIDGE, -1.1], 'chain-hoist', { w: 0.66, h: 3.42, d: 2.9, y: 1.85 }); hall.place('ramp-table', ramp, { seen: 'E' }); hall.place('chain-hoist', beam, { y: 2, seen: 'E' });
for (const [side, z, type, color] of [[-1, -0.1, 'windsor-chair', '#2f4a3c'], [-1, -1.1, 'bentwood-chair', '#5a3b26'], [-1, -2.2, 'ladderback-chair', ELM], [1, 0, 'dining-chair', '#a9814f'], [1, -1.2, 'windsor-chair', '#7a5a3a'], [1, -2.3, 'bentwood-chair', '#2b2a29']] as const) hall.put(type, [RIDGE + side * 0.78, z], side > 0 ? 270 : 90, { color });
const four = hall.put('bentwood-chair', [RIDGE, -3.9], 180, { color: '#c49a63' }); hall.place('noams-chair', four, { seen: 'E' }); hall.put('mission-armchair', [-7.2, -0.35], 300, { w: 0.72, d: 0.76, color: '#7a4a2e' });
hall.on(ramp, 'food-board', 0.9, 0.1); hall.on(ramp, 'coffee-for-two', 1.45, -0.12, { turn: 12 }); hall.on(ramp, 'flower-jug', -0.4, 0.05, { h: 0.4 }); hall.on(ramp, 'post-pile', -1.3, 0.16, { turn: -8 });
hall.by('E', at(0.02), 'wrapped', { look: 'clock', w: 0.5, h: 2.05, d: 0.32, text: 'Okafor' }); hall.by('E', at(0.59), 'wrapped', { look: 'mirror', w: 0.62, h: 1.35, d: 0.12, text: 'Glass' });
const dresser = hall.by('E', at(-2.3), 'sideboard', { w: 1.3, d: 0.45, h: 0.9, color: GREEN }); hall.on(dresser, 'plate-stack', -0.35, 0); hall.on(dresser, 'fruit-bowl', 0.32, 0.02); hall.hang('E', at(-2.3), 'crockery-shelf', 1.35, { w: 1.3 }); hall.by('E', at(-3.6), 'broom-cupboard', { w: 0.6, d: 0.42, color: GREEN });
// Under the loft and the stair: a chest for boots, and the skirting boards that wait for the wall they are meant for.
hall.by('N', at(-11.9), 'chest', { w: 1.1, d: 0.45, h: 0.5, color: OLD_RED }); hall.hang('N', at(-12), 'pin-map', 1.02, { w: 1.1, h: 0.8 }); hall.by('N', at(-10.96), 'leaning-boards', { w: 0.56, h: 2.2, d: 0.4, n: 5 }); hall.put('sack-truck', [-6.0, 1.24], 270, {});

// The kitchen: fitted twice, the second time a hand higher. Two people work in it back to back.
const k = kitchen(cook, { walls: [{ side: 'N', units: 'tall fridge . hob . dish', from: 1.06 }, { side: 'E', units: '. sink .', to: 2.5 }], color: '#3a4742', top: 'butcher', uppers: 'open', sink: 0.9, fridge: { color: '#e4ddca' }, island: { w: 1.8, d: 0.8, away: 1.1, along: at(-8.42), color: '#c9b48c', stools: 0 }, things: ['kettle-and-mug', 'cutting-board-set', 'utensil-crock', 'bread-bin', 'oil-pair', 'herb-pots'] });
const ledge = cook.hang('W', at(-7.1), 'plain-shelf', 1.45, { w: 0.9, d: 0.22, on: 'none', color: ELM }), radio = cook.on(ledge, 'old-radio', -0.12, 0, { look: 'cab', color: '#e6dcc0' }); cook.on(ledge, 'jar', 0.24, 0, { h: 0.16, text: 'Salt' }); cook.place('cab-radio', radio);
const cup = cook.hang('E', at(-6.72), 'hook-board', 1.36, { w: 0.24, h: 0.2, holds: 'mugs', full: 1, old: true, text: ['Ben'] }); cook.place('bens-cup', cup);

// The boot room: a small milking parlour for one tired man.
boots.put('walk-in-shower', [-12.62, -7.92], 90, { w: 0.92, d: 0.95, floor: 'tiles', way: 'left' }); boots.by('W', at(-6.98), 'washing-machine'); boots.by('E', at(-7.3), 'garden-hose', { y: 0.9 });
const seat = boots.by('S', at(-11.9), 'storage-bench', { w: 1.6, d: 0.36, color: PINE }); boots.hang('S', at(-11.9), 'on-hooks', 0.86, { w: 1.6, wears: ['overall', 'oilskin', 'work-jacket'], hook: 'iron' }); boots.put('shoe-line', [-11.9, seat.p[1] - 0.36], 180, { w: 1.1, pairs: ['boots', 'wellingtons', 'trainers'] }); boots.over([-11.9, -4.85], 'enamel-lamp', { drop: 0.95, w: 0.34, color: '#d9d3c2' });
const waders = boots.by('E', at(-6.45), 'sea-boots', { color: '#3f5a3a', trousers: '#4c6644' }), tags = boots.hang('W', at(-5.98), 'ear-tags', 0.72, {}); boots.place('waders', waders); boots.place('ear-tags', tags, { y: 1.2 });

// The workshop: everything is where he will find it later.
const works = bench.by('N', mid(), 'writing-desk', { w: 4, d: 0.68, h: 0.9, color: '#a98455' }), cable = bench.on(works, 'crate', 0.9, 0, { w: 0.5, h: 0.32, d: 0.36, y: 0.02 }); bench.place('cable-crate', cable, { y: 0.3 });
bench.on(works, 'battery-kit', -1.2, 0.02); bench.on(works, 'hardware', 0.15, 0); bench.on(works, 'desk-lamp', 0.62, -0.12); bench.on(works, 'cutting-kit', 1.2, 0.02, { w: 0.9 }); bench.on(works, 'tin-cups', -0.42, -0.08); shop.put('work-stool', [-9.55, -10.75], 0);
const rover = shop.put('rover', [-7.2, -10.36], 90, {}); shop.place('rover', rover, { y: 0.8, seen: 'N' }); const lens = shop.hang('E', at(-8.8), 'inspection-camera', 1.2, {}); shop.place('inspection-camera', lens);
shop.by('S', at(-7.45), 'workbench', { w: 1.9, d: 0.6 }); shop.by('W', at(-9.75), 'steel-shelving', { w: 1.9, d: 0.42, h: 2, load: ['bins', 'parts', 'tins'] }); shop.over([-7.9, -9.9], 'bay-lamp', { drop: 0.5 });

// The entry: old boards, harness hooks, a dry place for other people's parcels.
coats(entry, 'E', at(1.2), { w: 1.7, wears: ['parka', 'denim', 'leather', 'cap', 'rucksack'], pairs: ['boots', 'big boots', 'trainers', 'brogues'], hooks: 'iron' });
const receipt = entry.hang('N', at(-4.95), 'framed-receipt', 1.3, { w: 0.34, h: 0.45 }); entry.place('receipt', receipt, { y: 1.5, seen: 'S' });
entry.by('W', at(1.25), 'firm-boxes', { columns: 2, rows: 2, w: 0.95, h: 0.66, d: 0.36, text: ['Okafor', 'Books', 'Hall', 'Sunday'] }); entry.put('door-mat', [-4.86, 2.0], 0, { w: 1.1, d: 0.6, color: '#8a744e' }); entry.hang('W', at(1.25), 'notice-board', 1.1, { w: 0.9, h: 0.6 }); entry.over([-4.5, 0.6], 'enamel-lamp', { drop: 0.4, w: 0.36, color: YELLOW });
pass.hang('N', mid(), 'framed-print', 1.2, { w: 0.5, h: 0.4, artStyle: 'animal' }); pass.hang('S', at(-1.9), 'wall-sconce', 1.5, {});
wc.by('W', mid(), 'toilet'); wc.by('N', at(-3.8), 'pedestal-sink', { w: 0.45, d: 0.34 }); wc.hang('W', mid(), 'box-labels', 0.92, { w: 1.2, h: 1.5, rows: 6, n: 3 }); wc.hang('N', at(-4.84), 'box-labels', 0.3, { w: 1.28, h: 1.32, rows: 5, n: 3 }); wc.hang('S', at(-4.93), 'box-labels', 0.3, { w: 1.12, h: 2.1, rows: 8, n: 3 }); wc.hang('E', mid(), 'tail-lamp', 1.75, {});

// The tack room: the only tidy room they have.
const long = desk(office, 'E', at(-0.05), { w: 2.3, d: 0.72, set: 'laptop', color: '#7a5a3a' }), keys = office.hang('W', at(1.05), 'hook-board', 0.85, { w: 2, h: 0.75, holds: 'keys', full: 0.95, old: true }); office.place('key-wall', keys, { y: 1.2, seen: 'E' });
for (const [y, n, from] of [[1.97, 14, 1], [2.33, 13, 15]] as const) { const shelf = office.hang('E', at(-0.05), 'plain-shelf', y, { w: 1.7, h: 0.04, d: 0.24, on: 'none', color: ELM }), row = office.on(shelf, 'volumes', 0, 0, { w: 1.45, h: 0.27, d: 0.18, n, color: '#40624c', text: Array.from({ length: n }, (_, i) => String(from + i)), y: y + 0.04 }); if (from === 15) office.place('ledgers', row, { y: 2.3 }); }
const letter = office.on(long.desk, 'letter', -0.62, 0.05), rack = office.hang('N', at(-1.5), 'plain-shelf', 1.24, { w: 0.6, h: 0.05, d: 0.3, on: 'none', color: ELM }), core = companionCore(office, rack, { side: 0 }); office.place('gone-away-letter', letter); office.place('companion-core', core);
for (const x of [-1.1, -1.6]) office.by('S', at(x), 'filing-cabinet', { color: '#8d8a7c' }); office.by('S', at(-2.75), 'windsor-chair', { color: '#a9814f' }); office.hang('S', at(-1.35), 'notice-board', 1.45, { w: 1.1, h: 0.75 }); office.put('flatweave-rug', [-1.95, 0.6], 90, { w: 2, d: 1.3, color: '#8a5a3c' });

// The lounge: everything looks at the crate.
const crate = lounge.put('held-crate', [ARCH, -2.6], 180, { w: 1.2, h: 2.2, d: 0.5, text: ['E. Marsh', 'Hold'], number: '41' }), sofa = lounge.put('chesterfield-sofa', [ARCH + 0.45, -5.45], 0, { w: 2.7, color: '#3d5a40' }), trunk = lounge.put('trunk-coffee-table', [ARCH - 1.3, -4.25], 6, { w: 1, d: 0.5, h: 0.45, color: '#232323' });
lounge.place('crate-forty-one', crate, { y: 1.3, seen: 'N' }); lounge.place('green-sofa', sofa, { seen: 'S' }); lounge.place('trunk', trunk);
h.feature({ type: 'stove', level: 'l1', at: [...STOVE], rot: 90, style: 'box', color: '#2d3230', plate: 'slate' } as never); lounge.ghost('stove', [...STOVE], 90, [0.6, 0.9, 0.5]); lounge.by('W', at(-3.1), 'log-store', { w: 0.62, h: 1.1, d: 0.34 });
const rings = lounge.hang('E', at(-4.2), 'tying-rings', 0.72, { w: 4.4, names: ['Captain', 'Duke'], lamp: 3, scarf: 4 }); lounge.place('tying-rings', rings, { y: 1.5 }); lounge.put('club-chair', [5.35, -3.6], 285, { color: '#7a4a2e' }); lounge.put('patterned-rug', [ARCH + 0.4, -4.1], 0, { w: 3, d: 1.7, color: '#6a4a3c' });
lounge.by('S', at(ARCH), 'blind-arch', { w: 2.6, h: 2.5, d: 0.07, color: BRICK, fill: '#94634c' }); lounge.by('W', at(-6.2), 'low-bookshelf', { w: 1.3, d: 0.3 }); lounge.put('floor-lamp', [1.95, -5.95], 0, { color: '#2b2a29' });

// The store and the crews' room.
store.by('E', at(-1.9), 'steel-shelving', { w: 2.4, d: 0.5, h: 1.9, load: ['bins', 'parts'] }); store.by('E', at(3.6), 'steel-shelving', { w: 2.4, d: 0.5, h: 1.9, load: ['bins', 'tins'] }); store.by('E', at(0.9), 'firm-boxes', { columns: 4, rows: 4, w: 2, h: 1.5, d: 0.44, text: ['Berg', 'Berg', 'Okafor', 'Sato', 'Books', 'Kitchen', 'Sato', 'Hall'] });
for (const [x, z, rot, look, w, tall, d, text] of [[12.2, -2.9, 0, 'wardrobe', 1.1, 1.9, 0.6, 'Berg'], [13.5, -2.9, 0, 'mirror', 0.95, 1.5, 0.14, 'Glass'], [13.2, -0.7, 90, 'table', 1.6, 0.78, 0.85, 'Sato'], [13.2, 2.3, 0, 'chair', 0.85, 0.95, 0.8, 'Okafor'], [12.2, 4.8, 180, 'wardrobe', 1.2, 1.85, 0.55, 'Lund']] as const) store.put('wrapped', [x, z], rot, { look, w, h: tall, d, text });
store.by('W', at(0.8), 'sack-truck', { with: 'boxes' }); wraps.by('S', at(14.95), 'wrapped', { look: 'blankets', w: 0.85, h: 1.05, d: 0.62 }); wraps.by('S', at(13.95), 'wrapped', { look: 'blankets', w: 0.85, h: 0.62, d: 0.62 }); wraps.hang('E', at(6.02), 'rope-coils', 1.45, { w: 1.2, color: '#d99a1c' }); const upthere = wraps.hang('S', mid(), 'plain-shelf', 1.5, { w: 2, d: 0.36, on: 'none', color: PINE }); for (const [u, tall, color] of [[-0.7, 0.34, '#7f878b'], [-0.24, 0.26, '#6e7a86'], [0.22, 0.38, '#8d8a80'], [0.68, 0.2, '#7f878b']] as const) wraps.on(upthere, 'towel-stack', u, 0, { w: 0.42, h: tall, color }); wraps.hang('W', mid(), 'task-board', 1.3, { w: 0.8, h: 0.6 }); tap.by('N', at(12.6), 'toilet'); tap.by('S', at(12.4), 'pedestal-sink'); tap.hang('E', mid(), 'on-hooks', 0.82, { w: 1, wears: ['overall', 'work-jacket'] });

// The loft: the cheap seats in a theatre.
const drawing = desk(loft, [-9.9, -3.5], 180, { w: 1.7, d: 0.7, set: 'paper', color: '#a98455', type: 'writing-desk', chair: 'task-chair', chairColor: '#4a4f4d' }), nine = loft.put('firm-boxes', [-6.55, -3.55], 180, { w: 1.5, h: 0.9, d: 0.42, text: 'R. misc' }); loft.place('nine-boxes', nine, { seen: 'N' }); loft.on(nine, 'desk-lamp', -0.55, 0); loft.on(nine, 'cushion-set', 0.3, 0, { w: 0.9 });
const looks = loft.hang('N', at(-12.12), 'empty-rooms', 1.0, { w: 1.7, h: 0.66, columns: 10, rows: 4 }); loft.place('last-looks', looks, { y: 1.4 });
loft.put('runner-rug', [-8.3, -4.75], 90, { w: 0.8, d: 3.6, color: '#7a4a3c' }); loft.over([-10.5, -4.15], 'pendant-lamp', { drop: 2.55, w: 0.34 });
const tub = bath.by('W', at(-6.66), 'clawfoot-tub', { w: 1.65, color: '#8b8d88' }), quilt = loft.over([-10.3, DECK + 0.17], 'blanket-door', { w: 0.86, h: 1.82, y: 0.2, drawn: 0.5 }); bath.place('wrong-tub', tub); loft.place('blanket-door', quilt, { y: 1.2, seen: 'S' }); bath.by('N', at(-10.25), 'pedestal-sink'); bath.by('N', at(-11.3), 'toilet');
bath.hang('S', at(-11.75), 'heated-towel-rail', 0.7, { w: 0.5, h: 0.9 }); bath.by('E', at(-7.0), 'towel-ladder', {}); bath.hang('E', at(-6.15), 'on-hooks', 0.8, { w: 0.6, wears: ['robe', 'robe'], hook: 'iron' }); const soap = bath.hang('N', at(-11.3), 'plain-shelf', 1.3, { w: 0.8, on: 'none', color: PINE }); bath.on(soap, 'towel-stack', -0.2, 0, { w: 0.26, h: 0.16 }); bath.on(soap, 'aloe-pot', 0.12, 0, { h: 0.28 }); bath.on(soap, 'jar', 0.29, 0, { h: 0.12 }); way.hang('W', at(-5.95), 'wall-sconce', 1.5, {}); bath.put('wood-stool', [-11.95, -5.75], 0, { h: 0.45, color: PINE }); bath.put('bath-mat', [-11.9, -6.55], 90, { w: 0.9, d: 0.55, color: '#8d908f' });
bed(sleep, 'S', at(-11.5), 'headboard-bed', { w: 1.75, tables: 0, color: '#ece7db', rug: { type: 'flatweave-rug', w: 2.6, d: 1.8, color: '#7f8a86' } }); const tin = sleep.put('tin', [-10.2, -8.5], 20, { w: 0.21, y: 0, text: '' }); sleep.place('on-call-tin', tin, { y: 0.1 }); sleep.by('E', at(-8.6), 'wall-hooks', { y: 1.55 });
sleep.hang('N', at(-11.75), 'framed-print', 1.15, { w: 0.7, h: 0.5, artStyle: 'landscape' }); const his = sleep.by('S', at(-10.32), 'bedside-cabinet', { w: 0.44, color: '#7d8a86' }), hers = sleep.by('S', at(-12.68), 'drum-nightstand', { w: 0.42 }); sleep.on(his, 'desk-lamp', 0.02, 0); sleep.on(hers, 'ginger-lamp', 0, 0, { h: 0.5, color: '#b8c4b4' }); sleep.by('N', at(-11.75), 'chest', { w: 1.2, d: 0.34, h: 0.46, color: '#7d8a86' });
const shut = sleep.hang('W', at(evening.at), 'van-shutters', 0.6, { w: 2.5, h: 1.4, open: 0.8, text: 'ADL|ER', color: '#24402f' }); sleep.place('van-shutters', shut, { y: 1.3 });
closet.by('N', mid(), 'wardrobe', { w: 2.3, h: 2.05, d: 0.6 }); closet.by('E', at(-9.68), 'chest-of-drawers', { w: 0.6, d: 0.45 }); closet.hang('S', at(-6.75), 'arch-mirror', 0.55, { w: 0.6, h: 1.4 });
bed(tali, 'N', at(-7.75), 'single-bed', { tables: 1, tableAt: 'left', color: '#ece6d8', quilt: 'check' }); tali.by('S', at(-7.2), 'chest-of-drawers', { w: 0.8, d: 0.45, h: 0.9, color: ELM }); tali.by('E', at(-6.35), 'club-chair', { w: 0.72, color: '#8a744e' }); tali.put('runner-rug', [-7, -7.1], 90, { w: 0.8, d: 1.9, color: '#a8623f' }); tali.hang('S', at(-7.2), 'round-mirror', 1.2, {}); tali.hang('W', at(-7.4), 'wall-hooks', 1.6, {}); tali.hang('N', at(-7.75), 'framed-poster', 1.25, { w: 0.62, h: 0.8 });

// The yard ------------------------------------------------------------------------------------------------------
const g = garden(h), SETTS = { surface: 'cobble', color: '#7d756b' } as const, APRON = 4.3, W_WALL = A - 0.24;
g.drive([-16.5, APRON, 10.7, 17.3], { surface: 'gravel', car: false, color: '#a89c86' }); g.terrace([-16.5, -8.6, W_WALL, APRON], { surface: 'gravel', color: '#a89c86' });
g.terrace([W_WALL, S + 0.24, B - 0.26, APRON], SETTS); g.terrace([B - 0.26, FRONT + 0.24, C + 0.24, APRON], SETTS); g.terrace([C + 0.24, YARD_GABLE + 0.24, 10.7, APRON], SETTS);
// Where three vans turn, their wheels have pressed the gravel dark.
const bend = (a: readonly [number, number], c: readonly [number, number], e: readonly [number, number], out: number): [number, number][] => Array.from({ length: 19 }, (_, i): [number, number] => { const t = i / 18, u = 1 - t, dx = 2 * u * (c[0] - a[0]) + 2 * t * (e[0] - c[0]), dz = 2 * u * (c[1] - a[1]) + 2 * t * (e[1] - c[1]), l = Math.hypot(dx, dz); return [u * u * a[0] + 2 * u * t * c[0] + t * t * e[0] - dz / l * out, u * u * a[1] + 2 * u * t * c[1] + t * t * e[1] + dx / l * out]; });
for (const [c, e] of [[[3.2, 7.2], [-9.4, 4.9]], [[4.4, 6.6], [9.9, 2.9]], [[-13.2, 16.2], [-15, 6]]] as const) for (const side of [-0.8, 0.8]) g.path(bend([4, 17.2], c, e, side), { w: 0.26, surface: 'gravel', color: '#968a75' });
h.site.push(part({ type: 'lorry', at: [-15, 6], rot: 10, body: 'removal', text: 'ADLER & DAUGHTER', color: YELLOW } as never), { type: 'work-van', at: [-15.1, -5.1], rot: 176, color: '#d8d6cd' } as never);
// This morning's load, brought out before the lorry was opened.
h.site.push({ type: 'firm-boxes', at: [-12.75, 2.45], rot: 0, columns: 2, rows: 3, w: 0.95, h: 1.05, d: 0.42, text: ['Sato', 'Books', 'Kitchen', 'Sato', 'Lamps', 'Hall'] } as never, { type: 'wrapped', at: [-12.45, 3.55], rot: 38, look: 'chair', w: 0.85, h: 0.95, d: 0.8, text: 'Sato' } as never, { type: 'sack-truck', at: [-13.65, 3.1], rot: 70, with: 'boxes' } as never);
h.site.push({ type: 'blind-arch', at: [ARCH, YARD_GABLE + 0.26], rot: 0, w: 2.8, h: 2.7, d: 0.08, color: '#7a4231', fill: '#835040', text: '1911' } as never);
g.put('horse-trough', [-2.05, FRONT + 0.6], 0, { with: 'daisies', tap: true, w: 1.7, flower: '#ec7a16', full: 1.8, bloom: 1.5 }); g.place('daisy-trough', [-2.05, FRONT + 0.6], { y: 0.6 }); for (const [x, z, turn] of [[-2.05, FRONT + 0.35, 0], [5.35, YARD_GABLE + 0.35, 0], [STORE[0] - 0.35, 0.8, 270]] as const) g.put('wall-sconce', [x, z], turn, { y: 0.3 });
g.put('garden-bench', [5.35, YARD_GABLE + 0.56], 0, { w: 1.4, color: ELM }); g.put('pallets', [10.35, 0.8], 90, { h: 0.6 }); g.put('sack-truck', [10.4, 4.9], 270, {}); g.bins([13.3, -4.15], 3, 180, { screen: false }); g.put('ladder', [16.28, 2.2], 90, {});
h.site.push({ type: 'yard-sign', at: [4, 17.55], rot: 0, w: 5.6, h: 4.5, text: 'ADLER & DAUGHTER', ghost: 'SON' } as never); g.place('sign', [4, 17.55], { y: 3.9, seen: 'N' });
g.tree('cypress', [-2.2, 16.5], 6); g.tree('cypress', [10.1, 16.6], 5.4); for (const run of [[[-20.6, 17.6], [1.05, 17.6]], [[6.95, 17.6], [20.6, 17.6]], [[20.6, 17.6], [20.6, -9]]] as const) g.fence(run, { style: 'post-rail', h: 1.05, color: '#4a4138' });

// Behind the houses: a court with wood and washing, a deck round the milk tank, the lawn with the diary of the rover, reeds and a pond.
h.site.push({ type: 'deck', at: [-7.5, -14.35], w: 7.8, d: 3.9, h: 0.16 } as never, { type: 'deck', at: [-4.5, -8.4], w: 1.7, d: 8, h: 0.16 } as never, { type: 'milk-tank', at: [-6.1, -14.4], rot: 0, y: 0.16 } as never); g.place('milk-tank', [-6.1, -14.4], { y: 0.5 });
for (const [x, z, turn] of [[-9.9, -14.1, 200], [-8.7, -14.9, 170]] as const) g.put('deckchair', [x, z], turn, { color: turn > 180 ? '#d99a1c' : '#5f7076' }); g.put('side-table', [-9.2, -15.6], 0, { w: 0.42, h: 0.4, color: ELM });
g.put('log-store', [-1.7, PASS - 0.5], 180, { w: 1.7, h: 1.25, d: 0.42 }); g.put('washing-line', [-1.6, -7.7], 0, { washing: ['shirt', 'trousers', 'sheet', 'towel', 'socks'], colors: ['#46586b', '#8a8d86', '#e9e4d6', '#c98a2a', '#4d5a4c'], w: 3 }); g.kitchenGarden([-3.3, -6.6, -0.6, -4.2]); g.put('wheelbarrow', [7.5, -6.3], 200, {});
const MIDDLE = [1.7, -11.9] as const; g.path(Array.from({ length: 113 }, (_, i): [number, number] => { const a = i / 16 * Math.PI * 2, r = 0.25 + i / 112 * 2.75; return [MIDDLE[0] + Math.cos(a) * r, MIDDLE[1] + Math.sin(a) * r]; }), { w: 0.17, surface: 'soil', color: '#6b5b41' }); g.place('spiral', MIDDLE, { y: 0.4 });
const REED = { kinds: ['dry-reed', 'bulrush'], weights: [8, 1] }, stand = (points: readonly (readonly [number, number])[]) => g.bed(points as never, { mix: REED, edging: 'none', layers: 1 } as never);
h.site.push({ type: 'pond', shape: 'organic', stones: false, poly: [[8.4, -12], [10.4, -10.2], [14, -9.9], [17, -11.6], [17.4, -14], [15, -15.6], [11.4, -15.4], [8.8, -14.2]] } as never, { type: 'pond', shape: 'organic', stones: false, poly: [[-20.5, -17], [-19.5, -17], [-19.5, 14], [-20.5, 14]] } as never, { type: 'pond', shape: 'organic', stones: false, poly: [[-46, -25.4], [-12, -24.6], [16, -25.2], [46, -24.4], [46, -21.6], [18, -22.2], [-12, -21.8], [-46, -22.4]] } as never, part({ type: 'jetty', from: [6.6, -12.7], to: [10.9, -12.9], w: 1.1, ladder: false }) as never);
stand([[-18.8, -17.85], [8, -17.85], [8, -16.1], [2.4, -16.4], [-3, -16.75], [-12, -16.75], [-16.2, -14.8], [-17.8, -9.6], [-18.8, -9]]); stand([[8.6, -17.85], [20.2, -17.85], [20.2, -8.6], [18.4, -9.6], [18.6, -14.2], [15.4, -16.6], [9.2, -16.4]]);
for (const [z, tall] of [[6.4, 6.3], [-2.6, 7.2], [-10.6, 6]] as const) g.tree('willow', [-18.3, z], tall);

h.feature({ type: 'wall-text', level: 'l2', side: 'S', at: RIDGE, text: 'ADLER & DAUGHTER', size: 0.42, y: 2.95, color: '#e9dcb8' } as never);
h.feature({ type: 'wall-text', level: 'l1', side: 'S', edge: STORE[3], at: 13.3, text: 'STORE', size: 0.5, y: 1.62, color: '#d9ccab' } as never);
h.feature({ type: 'trusses', level: 'l2', at: [RIDGE, -0.7], along: [0.1, -2.3], style: 'king' } as never);
h.feature({ type: 'screen', level: 'l1', side: 'S', at: RIDGE, w: 8, y: 0.03, h: 4.95, style: 'slats', color: YELLOW, sliding: { w: 2, at: [-3, 2.54] } } as never);
void [k, works, drawing, WOOL];
export const sunnyhome = h.done();
