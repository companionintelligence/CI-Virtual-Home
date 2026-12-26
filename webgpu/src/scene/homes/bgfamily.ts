import { at, bath, bed, coats, companionCore, curtains, desk, end, fireplace, garden, home, kitchen, mid, pad, pictures, porch, shelves, wardrobe } from './kit';

// A plain village house of 1978: one long body under one long roof, five equal windows upstairs in a row like five beds, the porch under the middle one, and one gable all of field stone with a low wing before it.
// Everything hangs on MID, the line of the porch: five windows 2.4 m apart, and below them one wide window on each side.
const W = -5, E = 7.4, N = 0.8, S = 8.6, MID = 1.2, five = [-2, -1, 0, 1, 2].map((n) => MID + n * 2.4) as [number, number, number, number, number], WIDE = 3.6;
/** The hall lies between two studies; its north and south walls. */ const NORTH = 3.5, SOUTH = 5.65;
/** The stair, the larder behind it, the wall of the kitchen, and what is left of the hall beside the cellar steps. */ const STAIR = 0.2, STORE = 2.16, KIT = 3.4, FOOT = 1.2, WAY = 4.45, ARM = 2.1;
/** The lounge before the stone gable, and the changing room behind the kitchen. */ const LW = -10.8, LN = 1.3, LS = 7.9, PW = 4.6, PN = -2.1;
/** Upstairs: Steve's wall, Jean's wall, the wall between the baths, and the hole over the bench. */ const STEVE = -1.9, JEAN = 2.4, TUBS = 4.8, OPEN = -0.4;
const RENDER = '#beb8ac', FIELD = '#8f887a', TILES = '#5f4a3d', PENCIL = '#55585a', BLACK = '#26282a', PAINT = '#efebe0', GREEN = '#4f6b55', PINE = '#d9b98a', CAP = '#a29b8c', FLAT = { ceiling: { kind: 'flat', plain: true }, fixtures: { fan: false } } as const, STRAW = { ...FLAT, walls: { kind: 'paint', color: '#e2d5b8' } } as const, LIME = { ...FLAT, walls: { kind: 'painted-brick', color: '#e8e5dc' } } as const;

const lot = { w: 36, d: 38, street: 'S', ground: 'lawn', context: 'rural' } as const;
const h = home({
  id: 'bgfamily', name: 'Stone Gable House', styleKey: 'cottage', style: 'A plain village house of 1978 with five equal windows upstairs, one for each child it was built for, and one gable all of stone',
  people: [
    { id: 'sally', name: 'Sally', age: 43, does: 'reopens closed pools, halls and small theatres, from the front study', room: 'Sally and John’s bedroom' }, { id: 'john', name: 'John', age: 45, does: 'writes the software inside ticket machines, in the back study', room: 'Sally and John’s bedroom' },
    { id: 'steve', name: 'Steve', age: 16, does: 'first board, goal of the third team', room: 'Steve’s room' }, { id: 'jean', name: 'Jean', age: 14, does: 'learns one new thing a month', room: 'Jean’s room' },
  ],
  lot: {
    ...lot, land: {
      // The house and its lawn lie level, 1.2 m over the lane, on a bank of grass; twelve metres behind it the ground of the orchard rises two metres more.
      heights: [[-18, 19, -1.3], [0, 19, -1.25], [18, 19, -1.2], [-18, 14.2, -1.2], [0, 14.2, -1.15], [18, 14.2, -1.05], [-18, -0.5, -0.5], [18, -0.5, 0.1], [-18, -11.6, -0.1], [0, -11.6, 0], [18, -11.6, 0.1], [-18, -15.4, 1.95], [0, -15.4, 2], [18, -15.4, 2.1], [-18, -19, 2.25], [0, -19, 2.3], [18, -19, 2.4]], uneven: 0.06,
      country: { kind: 'valley', opens: 180, drop: 60, rise: 80, water: 'river', woods: 0.2, fields: 'pasture', rock: 'granite', settled: 'village' },
      pads: [
        pad([-12.8, -11.3, 13.9, 11], -0.12, { soft: 3 }),
        { rect: { x: 9.3, z: 8.4, w: 3.4, d: 10.6 }, y: 0, along: [[11, 19, -1.25], [11, 17.4, -1.2], [11, 9.6, -0.13], [11, 8.4, -0.12]] },
      ],
    },
    // The days between the years: a good fall of snow, and who has been where since.
    winter: { snow: 0.12, frost: 0.3, trodden: [[[1.2, 18.6], [1.2, 10.2]], [[7.8, -0.9], [8.6, -0.9], [9.2, -2.2]], [[4, 0.4], [3.4, -2.6], [-4.6, -6], [-8, -11], [-9, -15.6]], [[7.9, 9.3], [2.8, 9.6]], [[-7, -6.4], [-2.4, -5.7]]] },
  },
  palette: { wall: RENDER, trim: '#e4dfd2', roof: TILES, accent: GREEN, door: PENCIL, interior: PAINT, fittings: 'chrome', keep: ['wall', 'door', 'roof'] },
  window: { w: 1, h: 1.1, sill: 0.95, grid: 'none', frame: BLACK, surround: { kind: 'casing', color: '#e4dfd2' } }, doors: { color: '#eeeae0' },
  facade: { zones: [{ level: 'l2', side: 'W', material: 'stone', color: FIELD }, { level: 'l1', side: 'W', from: N, to: LN, material: 'stone', color: FIELD }, { level: 'l1', side: 'W', from: LS, to: S, material: 'stone', color: FIELD }] },
});

const cellar = h.storey('l0', { name: 'Cellar', y: -2.9, outline: [[-2.2, N, KIT, SOUTH]], ceiling: 2.68, floor: 'concrete' });
const ground = h.storey('l1', { name: 'Ground floor', y: 0, outline: [[W, N, E, S], { box: [LW, LN, W, LS], h: 2.5 }, { box: [PW, PN, E, N], h: 2.35 }], ceiling: 2.5, floor: 'honey-oak', material: 'stucco' });
const upper = h.storey('l2', { name: 'First floor', over: ground, outline: [[W, N, E, S]], ceiling: 2.5, floor: 'honey-oak', material: 'stucco' });
h.roof(upper, { type: 'gable', ridge: 'x', pitch: 35, finish: 'tile', color: TILES, overhang: 0.3, gableWindow: false, gutters: true, skylights: [{ at: [MID, 2.4], w: 0.9, d: 1.2 }] });
h.roof([LW, LN, W, LS], { from: ground, type: 'gable', ridge: 'x', pitch: 35, finish: 'tile', color: TILES, overhang: 0.3, gableWindow: false, gableGlass: ['W'], ends: { E: 'abut' }, gutters: true });
h.roof([PW, PN, E, N], { from: ground, type: 'shed', high: 'S', pitch: 14, finish: 'tile', color: TILES, overhang: 0.2 });

// Rooms --------------------------------------------------------------------------------------------------------
const hall = ground.room('Hall between two glass doors', [W, NORTH, FOOT, SOUTH], { use: 'hall', for: ['sally', 'john', 'steve', 'jean'], ...STRAW });
const arm = ground.room('Front door', [STAIR, SOUTH, ARM, S], { use: 'foyer', floor: 'slate', ...STRAW }), way = ground.room('Way to the kitchen', [FOOT, WAY, KIT, SOUTH], { use: 'hall', ...STRAW }), steps = ground.room('Stair', [STAIR, N, STORE, NORTH], { use: 'hall', ...STRAW });
const larder = ground.room('Larder', [STORE, N, KIT, NORTH], { floor: 'slate', ...FLAT }), head = ground.room('Cellar steps', [FOOT, NORTH, KIT, WAY], { floor: 'slate', ...STRAW });
const front = ground.room('Front study', [W, SOUTH, STAIR, S], { use: 'study', ...FLAT, for: ['sally'] }), back = ground.room('Back study', [W, N, STAIR, NORTH], { use: 'study', ...FLAT, for: ['john'], walls: { kind: 'paint', color: '#d5dad3' } });
const wc = ground.room('Guest toilet', [ARM, SOUTH, KIT, S], { use: 'powder', ...FLAT, floor: { kind: 'checker', color: '#e9e5da', color2: '#54575a' } });
const kitch = ground.room('Kitchen with the door frame', [KIT, N, E, S], { use: 'kitchen-dining', ...FLAT, for: ['sally', 'john', 'steve', 'jean'], floor: { kind: 'tile', color: '#b98b6a' } });
const lounge = ground.room('Lounge under the glass gable', [LW, LN, W, LS], { use: 'living', for: ['steve', 'sally', 'john', 'jean'], ceiling: { kind: 'vault', ridge: 'x', rise: 2.3 }, walls: { kind: 'paint', color: PAINT, feature: { side: 'E', kind: 'stone', color: FIELD } }, floor: 'honey-oak' });
const wash = ground.room('Changing room to the pool', [PW, PN, E, N], { use: 'bath', ...FLAT, for: ['sally', 'steve', 'jean'], floor: { kind: 'hex-tile', color: '#b7c7cc' }, walls: { kind: 'tile', color: '#e6ecec' } });
const store = cellar.room('Cellar', [-2.2, NORTH, KIT, SOUTH], { use: 'hall', for: ['john', 'jean'], ...LIME }), down = cellar.room('Cellar stair', [STAIR, N, STORE, NORTH], LIME), dry = cellar.room('Dry corner', [-2.2, N, STAIR, NORTH], LIME), jam = cellar.room('Jam shelves', [STORE, N, KIT, NORTH], LIME);
const landing = upper.room('Landing', [STEVE, NORTH, KIT, SOUTH], { use: 'hall', ...STRAW }), top = upper.room('Stair, above', [STAIR, N, STORE, NORTH], { use: 'hall', ...STRAW });
const linen = upper.room('Linen store', [STORE, N, KIT, NORTH], STRAW), parents = upper.room('Sally and John’s bedroom', [KIT, N, E, SOUTH], { use: 'bed-primary', for: ['sally', 'john'], ...FLAT, walls: { kind: 'paint', color: '#d3dbd2' } });
const own = upper.room('Their own bathroom', [TUBS, SOUTH, E, S], { use: 'ensuite', ...FLAT, floor: { kind: 'tile', color: '#c9cfcd' } }), tub = upper.room('Children’s bathroom', [JEAN, SOUTH, TUBS, S], { use: 'bath', ...FLAT, floor: { kind: 'checker', color: '#f2f1ec', color2: '#2b2d2f', scale: 0.7 } as never, walls: { kind: 'tile', color: '#f4f3ee' } });
const steve = upper.room('Steve’s room', [W, NORTH, STEVE, S], { use: 'bed-kid', for: ['steve'], ...FLAT, walls: { kind: 'paint', color: '#ccd3d8' } }), jean = upper.room('Jean’s room', [STEVE, SOUTH, JEAN, S], { use: 'bed-kid', for: ['jean'], ...FLAT, walls: { kind: 'paint', color: '#ecdcc0' } });
const spare = upper.room('Room that is not a study', [W, N, STAIR, NORTH], { use: 'bed-guest', for: ['john'], ...FLAT, walls: { kind: 'paint', color: '#e3ddd0' } });
upper.void([OPEN, NORTH, FOOT, WAY + 0.15]);

// Ways ---------------------------------------------------------------------------------------------------------
landing.open(linen); hall.open(way); hall.open(steps); way.open(arm); head.open(larder); steps.open(head); landing.open(top); store.open(down); store.open(dry); store.open(jam);
const door = arm.frontDoor('S', at(MID), { leaf: 'glazed', color: PENCIL });
const PAIR = at(-1.2), glass = { style: 'glazed', w: 0.92, h: 2.1, color: BLACK } as const;
hall.door(front, PAIR, glass); hall.door(back, PAIR, glass); hall.door(lounge, at(5.12), { w: 0.86, style: 'glazed', color: BLACK });
const measured = way.door(kitch, at(5.05), { style: 'cased', w: 0.95, h: 2.1, color: PINE }); head.door(kitch, at(4), { w: 0.7, color: PINE }); way.door(wc, at(2.75), { w: 0.76 }); kitch.door(wash, at(5.35), { w: 0.8 });
steps.stairs(upper, 'W', 0, 'N', { kind: 'U', turn: 'right', w: 0.85, going: 0.29, style: 'timber' }); down.stairs(ground, 'W', 0, 'N', { kind: 'U', turn: 'right', w: 0.85, going: 0.25, style: 'timber' });
landing.door(steve, at(5.1), { w: 0.8 }); landing.door(spare, at(-1.15), { w: 0.78 }); landing.door(jean, at(1.7), { w: 0.8 }); landing.door(tub, at(2.9), { w: 0.76 }); landing.door(parents, at(5.1), { w: 0.82 }); parents.door(own, at(5.3), { w: 0.78 });

// Windows ------------------------------------------------------------------------------------------------------
const wide = { w: 2.4, h: 1.35, sill: 0.8 } as const;
steve.window('S', at(five[0])); jean.window('S', at(five[1])); jean.window('S', at(five[2])); tub.window('S', at(five[3]), { blinds: { drop: 0.55, color: '#e9e4d6' } }); own.window('S', at(five[4]));
const sun = front.window('S', at(MID - WIDE), wide), table = kitch.window('S', at(MID + WIDE), wide); kitch.window('E', at(5.05), wide); wc.window('S', at(2.98), { w: 0.4, h: 1.1 });
const lawn = back.window('N', at(MID - WIDE), wide); kitch.outside('N', at(4), { leaf: 'glazed', w: 0.9, color: PENCIL }); kitch.window('E', at(2.2), { w: 2, h: 1.15, sill: 1 });
wash.outside('E', at(-0.9), { w: 0.9, leaf: 'dutch' as never, color: PENCIL }); wash.window('N', at(6), { h: 0.6, sill: 1.6 });
const lawnside = lounge.window('S', at(-8), wide); lounge.window('W', at((LN + LS) / 2), { type: 'glass', w: 4.8, h: 2.35 });
const hills = spare.window('N', at(MID - WIDE), wide), bank = parents.window('N', at(MID + WIDE + 0.6), wide); const dawn2 = parents.window('E', at(2.3), { w: 2, h: 1.15, sill: 1 }); own.window('E', at(7.84), { h: 0.6, sill: 1.35 }); steve.window('W', at(7.56)); spare.window('W', at(1.65));
top.window('N', at(MID), { sill: 0.3 }); linen.hang('E', at(2.2), 'wall-sconce', 1.6);
porch(door, 1.5, { w: 3, roof: 'shed', pitch: 14, roofColor: TILES, finish: 'tile', posts: { n: 2, style: 'square', size: 0.12, color: PENCIL } });

// Hall ---------------------------------------------------------------------------------------------------------
const green = hall.put('garden-bench', [-0.2, 4.22], 270, { w: 1.2, color: '#3f6b4a', id: 'hall-bench' }); // Mrs Garland's shopping bag, and the first of its twelve calendars.
hall.on(green, 'bag', -0.35, 0, { n: 3, w: 0.36, h: 0.42, d: 0.24 }); hall.on(green, 'week-planner', 0.2, 0, { turn: -8 }); hall.hang('N', at(-0.2), 'sign', 1.62, { look: 'enamel', text: '4', w: 0.22, h: 0.22 });
hall.hang('W', at(4.12), 'coat-hooks', 0.68, { w: 0.95, wears: ['tweed', 'scarf', 'hoodie', 'raincoat'], hooks: 'brass' }); hall.by('W', at(4.12), 'shoe-line', { w: 0.81, pairs: ['boots', 'trainers', 'trainers'] });
const machine = hall.by('N', at(-2.45), 'ticket-machine', { truck: true }); hall.place('ticket-machine', machine, { y: 1.1, seen: 'S' }); hall.place('glass-doors', [-1.2, 5.45], { y: 1.5, seen: 'N' });
hall.put('runner-rug', [-2.9, 4.95], 90, { w: 0.8, d: 2.6, color: '#7c4a3a' }); pictures(hall, 'S', at(-3.2), 'framed-print', { w: 0.5, h: 0.4, artStyle: 'seascape' }); hall.hang('S', at(-0.35), 'wall-clock', 1.75);
coats(arm, 'E', at(6.95), { w: 1.4, color: '#4f6b55', wears: ['parka', 'puffer', 'overcoat', 'cap', 'beanie', 'umbrella'] }); arm.by('S', end(0.06), 'umbrella-stand'); arm.put('door-mat', [MID, 8.05], 180);
arm.hang('W', at(7), 'round-mirror', 1.4, { w: 0.5, h: 0.5 }); const keep = arm.hang('W', at(7), 'plain-shelf', 1.02, { w: 0.6, d: 0.16 }); arm.on(keep, 'keys', 0.12); arm.on(keep, 'letter', -0.16, 0, { turn: 90, d: 0.14, w: 0.1 }); arm.put('post-pile', [1.42, 7.98], 200, { y: 0.02 });
bath(wc, { with: ['toilet', 'basin'] }); wc.hang('W', at(6.75), 'framed-print', 1.25, { w: 0.6, h: 0.75, artStyle: 'map' }); way.hang('S', at(2.2), 'sign', 1.5, { look: 'enamel', color: '#a8322a', text: 'Vacant', w: 0.16, h: 0.07 });
way.hang('N', at(2.3), 'line-plan', 1.62, { w: 1.5, h: 0.2, text: ['31', 'Hollin Cross', 'Tarnside Lane', 'Cold Ash', 'Thorpe Green', 'Nether Soling', 'Dunmere'], here: 2, color: '#4f6b55' });
head.hang('S', at(2.15), 'wall-hooks', 1.55); head.hang('S', at(1.5), 'sign', 1.42, { look: 'board', w: 0.3, h: 0.14, text: 'The switch\nis at the bottom' }); larder.by('E', at(2.05), 'open-shelving', { w: 1.9 }); larder.by('N', at(2.6), 'open-shelving', { w: 0.7 }); larder.hang('W', at(2.75), 'dustpan', 0.95);

// Front study: he who looks at the desk sees her back, he who looks through the glass her hands before the map -------
const table1 = desk(front, 'E', at(6.9), { w: 1.6, set: 'laptop', chair: false }).desk; front.put('task-chair', [-1.08, 6.91], 82);
front.hang('W', at(7), 'pin-map', 0.95, { id: 'wall-map' }); front.put('dining-chair', [-0.38, 8.12], 180, { color: '#a5793f', w: 0.42, id: 'red-pencil-chair' }); front.on(table1, 'tin', -0.62, 0.16, { text: 'commas', w: 0.11, h: 0.1, d: 0.11 }); front.on(table1, 'headphones', 0.5, 0.05); front.on(table1, 'desk-cup', 0.3, -0.2); front.on(table1, 'letter', -0.36, 0.08, { turn: 12 });
// What she knows about fourteen halls: who has the key, who has the money, who has fallen out with whom.
front.hang('E', at(6.9), 'notice-board', 1.22, { w: 1.3, h: 0.78, holds: ['photo:landscape', 'card:Cold Ash\nroof, stairs', 'note:Who has\nthe key?', 'postcard:seascape', 'card:Thorpe Green\nboiler', 'letter:', 'drawing:hall', 'note:Not\nthe bar', 'card:Nether Soling\ngutter', 'ticket:'] });
front.hang('N', at(-2.22), 'hook-board', 1.32, { holds: 'keys', full: 0.75, old: true });
const folders = front.by('N', at(-3.3), 'low-bookshelf', { w: 1.2 }); companionCore(front, folders, { side: 0.1 }); front.on(folders, 'volumes', 0.36, 0, { n: 4, w: 0.34, h: 0.3, d: 0.22, color: '#a33b2c', text: ['Thorpe', 'Skerrow', 'Hull', 'Whitby'] }); front.on(folders, 'volumes', -0.3, 0, { n: 5, w: 0.4, h: 0.3, d: 0.22, color: '#2f5d4a', text: ['Leases', 'Boilers', 'Roofs', 'Friends', 'Keys'] });
front.hang('N', at(-3.3), 'framed-print', 1.35, { w: 0.9, h: 0.6, artStyle: 'seascape' }); front.by('S', at(-4.35), 'club-chair', { color: '#8b9a7d' }); front.by('S', at(-3.6), 'floor-lamp'); front.by('S', at(sun), 'panel-radiator', { w: 1.4, h: 0.5 }); front.hang('N', at(-0.3), 'on-hooks', 0.82, { w: 0.3, wears: 'robe' });
front.put('flatweave-rug', [-2.6, 7.1], 90, { w: 1.7, d: 2.6, color: '#b8a47c' });

// Back study: quiet, grey, patient ---------------------------------------------------------------------------------
const table2 = desk(back, 'N', at(lawn), { w: 1.6 }).desk; back.on(table2, 'desk-lamp', -0.6, -0.12, { color: '#b08d4a', id: 'tie-lamp' });
const counties = back.by('N', at(-4.1), 'drawer-wall', { w: 0.96, h: 1.12, d: 0.42, columns: 3, rows: 4, id: 'bench-cards' }); back.on(counties, 'metronome', 0.3); back.on(counties, 'savings', -0.22, 0, { n: 4 });
// The gentler sentence, in as many languages as there is room for.
back.hang('S', at(-3.45), 'notice-board', 1.2, { w: 1.5, h: 0.74, holds: ['note:Please\nwait', 'note:Bitte\nwarten', 'card:Un momento,\npor favor', 'note:Odota\nhetki', 'note:Arhoswch', 'card:Attendez,\ns’il vous plaît', 'note:Vent\nlitt', 'note:Even\ngeduld', 'card:Chwileczkę', 'note:Augnablik', 'note:Vänta', 'card:not yet\ngentle enough'] }); shelves(back, 'W', at(2.75), 1.2); back.by('S', at(-3.5), 'loveseat', { color: '#6f7d84' }); back.by('S', at(-2.4), 'side-table', { w: 0.4, d: 0.4 }); back.by('S', at(-1.95), 'guitar-stand');
back.by('E', at(2.4), 'filing-cabinet', { h: 0.72 }); back.put('patterned-rug', [-2.4, 2.35], 0, { w: 2.2, d: 1.2, color: '#5d6b63' }); back.place('machine-corner', [-0.3, 1.3], { seen: 'S' }); back.place('ticket-machine', [-0.3, 1.3], { y: 0.9, seen: 'S' }); back.hang('S', at(-0.4), 'wall-clock', 1.7); back.hang('E', at(2.4), 'framed-poster', 1.3, { w: 0.5, h: 0.7 });

// Kitchen: wash, dry, move a knight ---------------------------------------------------------------------------------
const ZINC = '#aeb3b3', cupboards = '#e8e4d6';
kitchen(kitch, { walls: [{ side: 'E', units: '. hob .', to: 2.54 }, { side: 'W', units: 'fridge tall .', from: 0.95, to: 2.72 }], color: cupboards, top: 'butcher', uppers: 'open', things: ['kettle-and-mug', 'cutting-board-set', 'fruit-bowl', 'utensil-crock', 'bread-bin', 'oil-pair'] });
const sink = kitch.put('sink-run', [5.85, 3.76], 180, { w: 1.6, color: cupboards, top: 'butcher' }); kitch.put('corner-run', [6.975, 3.76], 270, { w: 0.65, d: 0.65, color: cupboards, top: 'butcher', hand: 'right' }); kitch.on(sink, 'dish-rack', 0.5); kitch.put('counter-back', [6.17, 4.1], 0, { w: 2.25, color: cupboards });
const long = kitch.put('farmhouse-table', [5.95, 5.42], 90, { w: 2.5, d: 0.95, color: '#c9a878', id: 'washing-up-table' }); kitch.put('worktop', [5.95, 4.36], 90, { w: 0.38, d: 0.97, h: 0.012, y: 0.762, color: ZINC, top: 'concrete' });
kitch.on(long, 'chess-set', 0.55, 0); kitch.on(long, 'fruit-bowl', -0.75); kitch.on(long, 'tea-towel', 0.95, 0.2);
for (const [x, z, r] of [[5.2, 5, 90], [5.2, 5.65, 90], [5.2, 6.3, 90], [6.7, 5, 270], [6.7, 5.65, 270], [6.7, 6.3, 270]] as const) kitch.put('ladderback-chair', [x, z], r, { color: '#a97c4c' });
for (const z of [4.95, 5.9]) kitch.over([5.95, z], 'enamel-lamp', { color: GREEN });
kitch.by('E', end(0.05), 'tall-cabinet', { w: 0.95, h: 2.1, color: '#3f6b4a', id: 'tall-cupboard' }); kitch.by('S', at(table), 'column-radiator', { w: 1.2 });
kitch.hang('W', at(6.35), 'sign', 1.05, { look: 'slate', w: 1.1, h: 0.8, text: 'J   Sa   S   Jo\nbins   post   cups   roof\nfeed   keys   bath   lamp\n  boots\n  bike', id: 'four-columns' });
kitch.by('W', at(measured.at + 0.535), 'height-marks', { both: false, w: 0.115, h: 2.18, d: 0.045, color: PINE, id: 'door-frame', marks: ['Hal 1981 1.21', 'Bea 1981 1.04', 'Con 1981 0.86', 'Hal 1983 1.33', 'Nell 1984 0.84', 'Bea 1984 1.24', 'Con 1985 1.12', 'Pip 1987 0.79', 'Hal 1988 1.63', 'Nell 1988 1.08', 'Con 1990 1.44', 'Hal 1991 1.79', 'Pip 1993 1.17', 'Nell 1996 1.58', 'Pip 2004 1.72'], fresh: ['Jean Jan 1.52', 'Steve Jan 1.83'] });
kitch.by('W', end(0.2), 'club-chair', { color: '#a86f45' }); const beside = kitch.by('W', at(7.2), 'side-table', { w: 0.4, d: 0.4 }); kitch.on(beside, 'desk-cup', 0.06, 0.04); kitch.hang('W', at(7.25), 'wall-calendar', 1.3); // The years with only eleven halls stand in it, and the suppers missed.

// Lounge: the fire in the stone, the screen away from the glass, two sofas at a right angle -----------------------------
fireplace(lounge, 'E', at(3.15), { style: 'stone', w: 1.5, color: FIELD, chimney: { material: 'stone', color: FIELD, w: 1.2, d: 0.62, h: 1.75 } as never });
const screen = lounge.by('N', at(-7.7), 'tv-stand', { w: 1.8, id: 'big-screen' }); lounge.by('N', at(-9.05), 'speakers', { y: 0, w: 0.3, h: 0.7, d: 0.26 }); lounge.put('bagged-disc', [-9.32, 1.52], 40, { h: 0.01, y: 0.004, id: 'demo-disc' });
lounge.put('sofa', [-7.6, 4.9], 180, { w: 2.4, color: '#77837f' }); const lying = lounge.put('sofa', [-9.85, 3.4], 90, { w: 2, color: '#a8794f' }); lounge.on(lying, 'throw-blanket', -0.55, 0.05, { y: 0.52, color: '#8c4a3f' });
const behind = lounge.put('sofa-table', [-7.6, 5.58], 0, { w: 1.7 }); lounge.on(behind, 'table-lamp', -0.62); lounge.on(behind, 'record-sleeves', 0.1); lounge.on(behind, 'book-stack', 0.6);
lounge.put('floor-toy', [-5.55, 7.2], 30, { n: 3 }); curtains(lounge, lawnside, { color: '#9aa58f' }); const low = lounge.put('coffee-table', [-8.15, 3.72], 0, { w: 1.2 });
lounge.put('area-rug', [-7.8, 3.45], 0, { w: 3.1, d: 2.3, color: '#40604c' }); lounge.put('circular-rug', [-7.7, 2.75], 0, { w: 0.2, d: 0.2, color: '#f4f1e6', y: 0.025 }); lounge.on(low, 'game-controller', 0.2, 0.05); lounge.on(low, 'game-controller', -0.05, -0.08, { turn: 25 }); lounge.on(low, 'book-stack', -0.36);
lounge.put('rocking-chair', [-9.75, 6.75], 40, { color: '#6d4a32' }); lounge.by('S', at(-8), 'low-radiator', { w: 1.6 }); lounge.by('S', at(-6.2), 'low-bookshelf', { w: 1 }); lounge.by('S', at(-9.35), 'floor-lamp'); lounge.by('E', at(4.25), 'crate', { w: 0.44 }); lounge.by('N', at(-6.15), 'rubber-plant');
lounge.hang('E', at(6.9), 'framed-print', 1.3, { w: 0.8, h: 0.6 });

// The changing room --------------------------------------------------------------------------------------------------
bath(wash, { with: ['shower', 'washer'] }); wash.hang('W', at(-0.5), 'bathing-caps', 1.5, { id: 'cap-row' }); wash.by('W', at(-0.5), 'work-bench-seat', { w: 1.1 }); wash.hang('W', at(0.35), 'on-hooks', 0.82, { w: 0.4, wears: 'robe' }); wash.hang('W', at(-1.45), 'sign', 1.3, { look: 'slate', w: 0.46, h: 0.56, text: 'Water\nMo   5\nTu   4\nWe   4\nTh   3\nSally' });
wash.by('W', at(-1.5), 'panel-radiator', { w: 0.7, h: 0.6, drying: ['towel', 'cloth'] }); wash.by('N', at(5.3), 'shoe-line', { w: 0.8, pairs: ['sandals', 'slippers', 'sandals'] });

// Cellar --------------------------------------------------------------------------------------------------------------
jam.by('E', at(1.95), 'pantry-shelves', { w: 1.9, boards: ['jars', 'jars', 'bottles', 'jars', 'baskets'], text: ['Plum', 'Pear, ginger', 'Juice', 'Quince', 'Onions'] }); dry.by('W', at(2.1), 'workbench', { w: 1.6 }); dry.by('N', at(-0.6), 'moving-boxes', { n: 3 }); dry.by('E', at(1.95), 'folding-table', { folded: true }); dry.hang('E', at(1.95), 'wall-sheet', 1.35, { n: 5, w: 0.8, h: 0.56 }); // It was John's study for some weeks in spring. Nobody has taken the drawing down. dry.hang('E', at(3.2), 'lever-switch', 1.05, { id: 'cellar-switch' });
store.by('S', at(-1.35), 'open-shelving', { w: 1.5 }); store.by('S', at(2.45), 'steel-shelving', { w: 1.6, load: ['tins', 'boxes', 'tins', 'mixed', 'tins'] }); const wait = store.by('S', at(0.55), 'folding-table', { w: 1.5, d: 0.6 }); store.on(wait, 'apple-rows', 0, 0, { w: 1.36, d: 0.52 }); store.hang('S', at(0.95), 'fuse-box', 1.45, { look: 'old' });
// From spring to autumn the machine stands here, and whoever comes down in the dark sits on the crate under its sentence.
store.hang('W', at(4.55), 'sign', 1.5, { look: 'enamel', w: 0.62, h: 0.2, text: 'Please wait', color: '#4b5a3c' }); store.by('W', at(4.55), 'crate'); store.place('ticket-machine', [-1.3, 4.55], { y: 1.3, seen: 'E' }); const lever = down.hang('E', 2.5, 'lever-switch', 1, { on: true }); store.place('cellar-switch', lever);

// Upstairs ------------------------------------------------------------------------------------------------------------
linen.by('N', mid(), 'armoire', { w: 1.04, d: 0.55, color: '#d9cfba' }); linen.by('E', at(2.6), 'laundry-basket'); pictures(landing, 'S', at(0.2), 'framed-print', { w: 0.6, h: 0.45, artStyle: 'landscape' }); landing.hang('S', at(-0.75), 'framed-print', 1.35, { w: 0.4, h: 0.5 }); top.hang('E', at(2.2), 'gallery-wall', 1.3); landing.put('runner-rug', [0.5, 5.12], 90, { w: 0.7, d: 3, color: '#7c4a3a' });
// Eleven places are open again, and she always says the other figure as well. The bathroom has two basins and a rota.
top.hang('W', at(2.05), 'certificates', 1.15, { w: 1.5, h: 0.95, n: 11, rows: 3, askew: 1.5, text: ['^Thorpe Baths\nopen again', '^Hull Road Hall\nopen again', '^Skerrow Palace\nopen again', '^Whitby Street\nopen again', '^Cold Lane Pool\nopen again', '^The Regent\nopen again', '^Miners’ Hall\nopen again', '^Quay Baths\nopen again', '^Alma Hall\nopen again', '^Station Rooms\nopen again', '^North Lido\nopen again'] });
landing.hang('N', at(-0.27), 'sign', 1.28, { look: 'slate', w: 0.36, h: 0.5, text: 'Bath\nMo  Je\nTu  St\nWe  Je\nTh  St' }); landing.hang('W', at(4.05), 'barometer', 1.45, { look: 'banjo' });
linen.by('W', at(2.62), 'ironing-board', { leaning: true }); const sheets = linen.hang('E', at(1.75), 'plain-shelf', 1.2, { w: 0.62 }); linen.on(sheets, 'towel-stack', -0.14, 0, { d: 0.19 }); linen.on(sheets, 'towel-stack', 0.16, 0, { d: 0.19, color: '#8fa3a8' });
bed(parents, 'W', at(2.5), 'headboard-bed', { w: 1.6, color: '#8a6a4a' }); wardrobe(parents, 'E', at(4.45), 1.8); parents.put('chest', [5.93, 2.5], 90, { w: 1.1, d: 0.42 }); parents.put('patterned-rug', [4.9, 2.5], 90, { w: 2.6, d: 1.9, color: '#9aa79c' }); curtains(parents, dawn2); parents.hang('W', at(2.5), 'framed-print', 1.45, { w: 0.9, h: 0.55, artStyle: 'landscape' }); parents.hang('S', at(3.85), 'framed-print', 1.35, { w: 0.4, h: 0.5 }); parents.by('N', at(bank), 'panel-radiator', { w: 1.4, h: 0.5 }); parents.hang('S', at(6.15), 'on-hooks', 0.82, { w: 0.4, wears: 'robe' });
{ const [his, hers] = parents.things.filter((t) => t.item.type === 'nightstand'); if (his && hers) { parents.on(his, 'phone', -0.15, 0.12); parents.on(hers, 'card-rows', -0.1, 0.1, { w: 0.24, d: 0.16 }); } }
bath(own, { with: ['bath', 'vanity', 'toilet'] }); bath(tub, { with: ['shower', 'double', 'toilet'] });
own.by('N', at(6.35), 'bathroom-radiator'); own.hang('W', at(6.25), 'framed-print', 1.35, { w: 0.42, h: 0.54, artStyle: 'landscape' }); own.on(own.put('shower-stool', [6.02, 7], 90), 'book-stack', 0, 0, { w: 0.2, d: 0.15 }); // Timetables read best in warm water.
tub.by('W', end(0.04), 'laundry-frame');
bed(steve, 'W', at(4.75), 'single-bed', { tables: 1 }); steve.by('E', at(6.5), 'armoire', { w: 1, d: 0.58, color: '#8b98a0' }); desk(steve, 'S', at(five[0]), { set: 'school', w: 1.2 }); const board = steve.by('W', at(7.56), 'low-bookshelf', { w: 1, h: 0.8 }); steve.on(board, 'dented-cup', 0.2, 0, { w: 0.17, h: 0.22, d: 0.12, id: 'travel-trophy' });
const cups = steve.hang('N', at(-4.1), 'plain-shelf', 1.5, { w: 1.1 }); for (const u of [-0.36, -0.08, 0.26]) steve.on(cups, 'dented-cup', u, 0, { piece: false, text: 'First', w: 0.17, h: 0.17 + Math.abs(u) * 0.2, d: 0.12 }); steve.hang('W', at(6.05), 'poster', 1.3, { w: 0.5, h: 0.7 }); steve.by('W', at(6), 'skateboard'); steve.put('flatweave-rug', [-3.1, 6.6], 0, { w: 1.5, d: 1.1, color: '#2f5d4a' }); steve.hang('E', at(7.85), 'wall-sheet', 1.25, { n: 10, w: 0.8, h: 0.52 }); steve.by('E', at(7.45), 'bag', { n: 2 }); steve.put('floor-toy', [-2.45, 8.1], 60, { n: 3 });
bed(jean, 'W', at(7.75), 'single-bed', { tables: 1, tableAt: 'left' }); const bench2 = jean.by('E', at(7.55), 'writing-desk', { w: 1.5, d: 0.65, color: '#b98d5c' }); jean.put('task-chair', [1.32, 7.45], 90, { color: '#a5392f' });
jean.hang('E', at(7.3), 'round-mirror', 1, { w: 0.32, h: 0.32, id: 'mouth-mirror' }); jean.on(bench2, 'letter', 0.45, 0.05, { color: '#b48a5a', id: 'sealed-envelope' }); jean.on(bench2, 'candle-set', -0.5, -0.12); jean.by('N', at(-0.5), 'armoire', { w: 1.1, d: 0.58, color: '#e3d3b4' }); jean.by('N', at(0.7), 'low-bookshelf', { w: 0.8 }); // She writes to people who know something, and has never had to write twice; and one thing a month since she was nine.
jean.hang('W', at(7.3), 'notice-board', 1.2, { w: 1.2, h: 0.72, holds: ['letter:', 'card:Glass eyes,\nsix pages', 'letter:', 'postcard:mountains', 'letter:', 'note:not bad, but\nyou believe\neverything', 'drawing:figure', 'letter:'] });
jean.hang('N', at(0.72), 'sign', 1.28, { look: 'slate', w: 0.46, h: 0.62, text: 'Jan lips\nFeb wax\nMar knots\nApr sorry\nMay locks\nJun bread' }); const kept = jean.hang('E', at(8.02), 'plain-shelf', 1.42, { w: 0.5 }); jean.on(kept, 'volumes', 0, 0, { n: 4, w: 0.3, h: 0.22, d: 0.16, text: ['Trades', '1911', 'A to K', 'L to Z'] }); jean.put('circular-rug', [0.6, 7.2], 0, { w: 1.3, d: 1.3, color: '#b5573f' });
const guest = bed(spare, 'W', at(2), 'single-bed', { tables: 1 }); spare.on(guest, 'ceramic-bowl', 0.12, -0.72, { y: 0.6, w: 0.12, h: 0.035, d: 0.12, id: 'earplugs' }); spare.by('E', at(1.5), 'chest-of-drawers', { w: 0.8, h: 0.9 }); spare.by('N', at(-0.9), 'slipper-chair', { color: '#7f9384' }); // Nobody may put a desk in here. That is in writing; and one of his brothers came for two nights.
spare.hang('E', at(1.5), 'certificates', 1.3, { w: 0.64, h: 0.46, n: 1, text: ['^No desk in here\nagreed and signed\nJ.  Sa.  S.  Jo.'] }); spare.by('E', at(2.4), 'bag', { n: 4 }); spare.by('N', at(hills), 'panel-radiator', { w: 1.4, h: 0.5 }); spare.hang('S', at(-0.3), 'on-hooks', 0.82, { w: 0.6, wears: ['jacket', 'hat'] }); spare.hang('S', at(-2.85), 'framed-print', 1.35, { w: 0.7, h: 0.5, artStyle: 'landscape' }); spare.put('flatweave-rug', [-2.9, 2.1], 90, { w: 1.1, d: 1.6, color: '#a6ab98' });
void screen;

// Garden --------------------------------------------------------------------------------------------------------------
const g = garden(h), GATE = 18.45;
g.steps([MID, 13.25], 'N', 7, { w: 2, rail: false }); g.way({ via: [[MID, 13.7]], w: 1.5, surface: 'flagstone' });
g.wall([[-17.6, GATE], [0.4, GATE]], 0.75, { t: 0.42, color: FIELD, cap: CAP }); g.wall([[2, GATE], [6.4, GATE]], 0.75, { t: 0.42, color: FIELD, cap: CAP }); g.fence([[6.5, GATE], [9.3, GATE]], { style: 'picket', h: 0.6, color: '#e9e6dc' }); g.wall([[13, GATE], [17.6, GATE]], 0.75, { t: 0.42, color: FIELD, cap: CAP });
for (const x of [-0.75, 3.15]) g.put('shrub', [x, 11], 0, { form: 'hydrangea', r: 0.95, h: 1.2, color: '#5f7fc0', ...(x > 0 && { id: 'hydrangea' }) });
g.drive([9.4, 3, 12.6, 19], { surface: 'gravel', car: false }); g.put('car', [11, 5.8], 0, { color: '#3f6288', variant: 1, rack: 'empty', id: 'blue-estate' }); g.path([[9.4, 9.4], [3, 9.4]], { w: 1.1, surface: 'flagstone' });
for (const [from, to, high] of [[2.35, 4.6, 3], [-3.4, -0.42, 2.9]] as const) g.put('climber', [0, 0], 0, { species: 'wisteria', from: [from, S + 0.22], to: [to, S + 0.22], h: high });
g.put('door-camera', [2.35, S + 0.3], 0, { y: 0.02, id: 'porch-camera' }); g.put('sign', [2.35, S + 0.24], 0, { y: 0.02, look: 'enamel', text: 'This camera looks\nat the steps and at\nnothing else', w: 0.34, h: 0.2 }); g.put('wreath', [MID, S + 0.3], 0, { y: 0.35, w: 0.42, h: 0.5, d: 0.12 });
g.put('pool', [11.2, -5], 0, { w: 2, d: 10, shape: 'lap', tile: '#24486b', cover: '#3a5c79', id: 'lap-pool' }); g.fence([[7.65, 1.6], [13.5, 1.6], [13.5, -11], [8.4, -11], [8.4, -2.3], [7.65, -2.3]], { gates: [[8.4, -5]], gate: 1, color: '#f1efe8', h: 1.1 }); g.path([[7.65, -0.9], [9.9, -0.9]], { w: 1.2, surface: 'flagstone' });
g.put('snow-keeper', [-5.9, 10.4], 0, { id: 'snow-keeper' }); g.put('floor-toy', [-4.45, 11.1], 40, { n: 3 }); // Steve keeps the goal of the third team, which loses in a new way every week. This one lets in less.
g.terrace([-0.2, -2.3, 4.5, 0.55], { surface: 'flagstone', color: '#a19a8c' }); g.put('picnic-table', [1.6, -1], 0);
g.tree('pear', [-7.6, -6.4], 5.6); g.tree('pear', [-1.9, -5.6], 5.2); for (const [x, z, t] of [[-14.5, -13.6, 4.6], [-4.4, -14.2, 4.8], [0.8, -16.6, 4.4], [5.2, -14.4, 5], [10.6, -16.2, 4.6], [-15.6, -17.4, 4.4]] as const) g.tree('apple', [x, z], t);
g.steps([-9, -11.5], 'N', 12, { w: 1.1, rail: false }); g.put('garden-bench', [-9, -16.7], 0, { w: 1.7, color: '#8d7a62', id: 'orchard-bench' });
g.bins([8.5, 4.1], 2, 90); g.bicycles([8.55, 7.2], 2, 0);
void KIT;
export const bgfamily = h.done();
