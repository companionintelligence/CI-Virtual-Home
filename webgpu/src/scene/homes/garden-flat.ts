import { at, bath, bed, companionCore, desk, dining, end, fireplace, garden, home, kitchen, laundry, mid, pad, wardrobe, windowSeat } from './kit';

// The dock office of 1856: grey stone below, white brick above, nine bays of BAY on the quay. The flat has the ground floor behind the first six. Everything is measured from a chair on wheels:
// the lane, the garden, the hall and the quay lie on one level, and through the door in the garden wall one looks along one straight line to crane number four across the water.
const BAY = 2.8, W = -12.9, E = 12.9, N = -8.2, S = 1.2;
/** The middle of a bay, counted from the one with the hall of the clock at 0. */ const bay = (n: number): number => Math.round(n * BAY * 100) / 100;
/** The line from the lane to the crane. */ const AXIS = bay(-1);
/** Hall, living room and kitchen, the stair of the flats above. */ const HW = -3.83, HE = -1.77, DAY = 3.7, STAIR = 6.9, COOK = -2.55;
/** The passage of the west rooms: the ones that want the crane lie north of it, the ones that want the garden south. */ const P0 = -4.05, P1 = -2.45;
const PETRA = -10.22, STUDY = -6.65, BATH = -9.95, WASH = -6.55, COATS = -0.75;
/** Edge of the quay, and the garden wall. */ const QUAY = -12.6, WALL = 9.6, LANE = 12.6;
const STONE = '#9b9d98', DRESSED = '#bdbdb4', WHITE = '#e6e1d6', SLATE = '#59616a', GREEN = '#2f7f78', CREAM = '#f3f0e8', PENCIL = '#c2c4bf', CORAL = '#c8705c';

const lot = { w: 30, d: 25.2, street: 'S', ground: 'gravel', context: 'city' } as const;
const h = home({
  id: 'garden-flat', name: 'Garden Flat', number: 31, styleKey: 'cottage', style: 'A low doorway in a long quay, and through it, without one step, a straight line to the crane across the water',
  people: [
    { id: 'wilfred', name: 'Wilfred', age: 67, does: 'draws every visitor in three minutes', room: 'Bedroom' }, { id: 'anwen', name: 'Anwen', age: 65, does: 'trains volunteers on crane number four, uses a wheelchair', room: 'Bedroom' },
    { id: 'petra', name: 'Petra', age: 9, does: 'here after school and all summer', room: "Petra's room" },
  ],
  because: {
    halls: 'The hall is the studio of the house: whoever rings is drawn there, in three minutes, and a wheelchair turns in it.', through: 'The reading window is the end of the passage, a lobby with a seat in it.', dark: 'The passage ends in the reading window and takes its light from there.',
    table: 'The gap at the round table is for Anwen, who brings her own chair.', 'sofa-view': 'One sees the crane from the table through the living room, which is open to it.', 'sofa-group': 'It is the witness chair, and it stands where light falls on a face.', helpers: 'Tools, washing and what a family keeps are on the shelves of the laundry, where a chair can turn.',
    surprise: 'It is one floor of an office for ships: every room has the same height, and the height is the surprise.', 'false-parts': 'Two floors of offices and their loft lie over the flat.', 'bare-terrace': 'It is a quay. Ropes were hauled across it, and now a wheelchair crosses it to the water.', 'flat-lot': 'A dock is level on purpose, and nobody needs a step here. The fall is at the edge of the quay: three metres down to the water.',
  },
  lot: {
    ...lot, water: { kind: 'canal', sides: ['N'], width: 24, edge: 'wall', farBank: 'docks', y: -2.8 }, sidewalk: { material: 'stone', width: 2 }, streetFurniture: 'none',
    land: { heights: [[-15, 12.6, -0.12], [15, 12.6, -0.12], [-15, -12.6, -0.12], [15, -12.6, -0.12]], uneven: 0, pads: [pad([-15, QUAY, 15, LANE], -0.12, { soft: 0.4 })], street: { y: -0.12 }, country: { kind: 'plain', opens: 0, drop: 3, rise: 22, water: 'sea', woods: 0, fields: 'none', settled: 'town' } },
  } as never,
  palette: { wall: WHITE, trim: '#d9d7cf', roof: SLATE, accent: GREEN, door: GREEN, interior: CREAM, fittings: 'chrome', keep: ['wall', 'door', 'roof', 'trim'] },
  // An office built to be looked at from ships: a plinth, a course over the stone, a sill course, corners of dressed stone and a cornice, all of it proud of the brick.
  facade: {
    zones: (['l2', 'l3'] as const).flatMap((level) => [[W, W + 0.62], [E - 0.62, E], [AXIS - 1.4, AXIS - 0.98], [AXIS + 0.98, AXIS + 1.4]].flatMap(([from, to]) => (['S', 'N'] as const).map((side) => ({ level, side, from, to, material: 'ashlar', color: DRESSED }))).concat(([[N, N + 0.62], [S - 0.62, S]] as const).flatMap(([from, to]) => (['W', 'E'] as const).map((side) => ({ level, side, from, to, material: 'ashlar', color: DRESSED }) as never)))),
    bands: [{ y: 0.42, h: 0.12, material: 'stone', color: DRESSED, proud: 0.06 }, { y: 3.32, h: 0.24, material: 'stone', color: DRESSED, proud: 0.1 }, { y: 4.02, h: 0.1, material: 'stone', color: DRESSED, proud: 0.05 }, { y: 6.93, h: 0.12, material: 'stone', color: DRESSED, proud: 0.06 }, { y: 8.5, h: 0.14, material: 'stone', color: DRESSED, proud: 0.09 }, { y: 8.72, h: 0.22, material: 'stone', color: DRESSED, proud: 0.17 }],
  } as never,
  window: { w: 1.5, h: 1.69, sill: 0.76, grid: '2x2', frame: GREEN, surround: { kind: 'stone', color: '#b9bab3' } }, doors: { color: '#e9e6dc', w: 1, h: 2.1 },
});
const ground = h.storey('l1', { name: 'Ground floor', outline: [[W, N, E, S]], ceiling: 3.1, floor: 'oak', material: 'ashlar', wallColor: STONE });
const first = h.storey('l2', { name: 'Flats, first floor', over: ground, outline: [[W, N, E, S]], ceiling: 2.7, floor: 'oak', material: 'brick', wallColor: WHITE });
const second = h.storey('l3', { name: 'Flats, second floor', over: first, outline: [[W, N, E, S]], ceiling: 2.7, floor: 'oak', material: 'brick', wallColor: WHITE });
h.roof(second, { type: 'hip', ridge: 'x', pitch: 35, finish: 'slate', color: SLATE, overhang: 0.3, gutters: true, tops: [{ kind: 'ventilator', at: AXIS, w: 1.7, d: 1.7, h: 2, top: 'pyramid', pitch: 52, color: '#d9d7cf', ball: '#b8923f', clock: [7, 40] }] } as never);

// The flat -----------------------------------------------------------------------------------------------------
const everybody = ['wilfred', 'anwen', 'petra'];
/** One floor through the whole flat, laid on one level from the bed to the bench outside; stone where wheels come in wet. */ const boards = { kind: 'oak', color: '#b08a5e' } as never, flags = { kind: 'stone', color: '#b4b2a8' } as never, tiles = { kind: 'tile', color: '#c9cfca' } as never;
const boarded = { kind: 'timber', color: '#c49a68' } as never, timber = { kind: 'beams', color: '#8a6a4a' } as never;
const hall = ground.room('Hall', [HW, N, HE, S], { use: 'hall', for: everybody, floor: flags, walls: { kind: 'paint', color: PENCIL } });
const corner = ground.room('Drawing corner', [WASH, COATS, HW, S], { use: 'foyer', for: ['wilfred'], floor: flags, walls: { kind: 'paint', color: PENCIL } });
const living = ground.room('Living room', [HE, N, DAY, COOK], { use: 'living', for: everybody, floor: boards, ceiling: timber });
const cook = ground.room('Kitchen', [HE, COOK, DAY, S], { use: 'kitchen-dining', for: everybody, floor: flags, fixtures: { pendants: 0 } as never });
const way = ground.room('Passage', [PETRA, P0, HW, P1], { use: 'hall', floor: boards });
const nook = ground.room('Reading window', [W, P0, PETRA, P1], { use: 'library', for: everybody, floor: boards, ceiling: boarded });
const study = ground.room('Study', [STUDY, N, HW, P0], { use: 'study', for: ['wilfred'], floor: boards });
const sleep = ground.room('Bedroom', [PETRA, N, STUDY, P0], { use: 'bed-primary', for: ['anwen', 'wilfred'], floor: boards, walls: { kind: 'paint', color: '#dfe3dc' }, palette: { accent: '#4b6f86', fabric: '#d9d4c6' } } as never);
const petra = ground.room("Petra's room", [W, N, PETRA, P0], { use: 'bed-kid', for: ['petra'], floor: boards, ceiling: boarded, walls: { kind: 'paint', color: '#d5e2e6' } });
const wet = ground.room('Bathroom', [W, P1, BATH, S], { use: 'bath', for: everybody, floor: tiles, walls: { kind: 'tile', color: '#dfe6e2' } });
const washing = ground.room('Laundry and chair room', [BATH, P1, WASH, S], { use: 'laundry', floor: tiles, for: ['anwen', 'wilfred'] });
const guest = ground.room('Guest toilet', [WASH, P1, HW, COATS], { use: 'powder', floor: tiles, walls: { kind: 'tile', color: '#dfe6e2' } });
// The neighbours.
const stair1 = ground.room('Stair of the flats above', [DAY, N, STAIR, S], { use: 'hall', whose: 'shared', floor: 'stone' }), next = ground.room('Ground floor neighbour', [STAIR, N, E, S], { whose: 'others' });
const west1 = first.room('First floor, west', [W, N, DAY, S], { whose: 'others' }), stair2 = first.room('First landing', [DAY, N, STAIR, S], { use: 'hall', whose: 'shared' }), east1 = first.room('First floor, east', [STAIR, N, E, S], { whose: 'others' });
const west2 = second.room('Second floor, west', [W, N, DAY, S], { whose: 'others' }), stair3 = second.room('Second landing', [DAY, N, STAIR, S], { use: 'hall', whose: 'shared' }), east2 = second.room('Second floor, east', [STAIR, N, E, S], { whose: 'others' });

hall.open(corner); hall.door(living, at(-7.3), { style: 'cased', w: 1.2, h: 2.3 }); hall.door(cook, at(-1.75)); hall.door(way, mid(), { style: 'cased', w: 1.4, h: 2.3 }); hall.door(study, at(-4.75));
living.open(cook); way.open(nook); way.door(sleep, at(-7.35)); nook.door(petra, at(-11.6)); nook.door(wet, at(-11.2)); way.door(washing, at(-8.1)); way.door(guest, at(-5));
west1.door(stair2, at(-7)); east1.door(stair2, at(-7)); west2.door(stair3, at(-7)); east2.door(stair3, at(-7));

const door = hall.frontDoor('S', at(AXIS), { w: 1.2, h: 2.45, leaf: 'glazed', color: GREEN, canopy: { kind: 'flat', depth: 0.8, extend: 0.5, color: SLATE } } as never);
const quayDoor = hall.outside('N', at(AXIS), { w: 1.3, h: 2.45, leaf: 'glazed', color: GREEN }), livingQuay = living.outside('N', at(bay(0)), { type: 'slider', w: 1.7, h: 2.45, frame: GREEN } as never), sleepQuay = sleep.outside('N', at(bay(-3)), { type: 'slider', w: 1.7, h: 2.45, frame: GREEN } as never);
const gardenDoor = cook.outside('S', at(bay(0)), { w: 1.2, h: 2.45, leaf: 'glazed', color: GREEN });
const crane = living.window('N', at(bay(1))), sink = cook.window('S', at(bay(1)), { sill: 0.95, h: 1.5 }), drawer = study.window('N', at(bay(-2)));
const porthole = petra.window('N', at(bay(-4)), { w: 0.66, h: 0.66, sill: 1.12, head: 'round', grid: 'none', frame: '#a98a4a', surround: { kind: 'stone', color: '#b9bab3' } } as never), petraWin = petra.window('W', at(-5.7)), end1 = nook.window('W', mid(), { w: 1.1 });
const drawn = corner.window('S', at(bay(-2))); washing.window('S', at(bay(-3))); wet.window('S', at(bay(-4)));
stair1.outside('S', at(bay(2)), { w: 1, h: 2.3, leaf: 'panel' as never, color: '#3c4a52', lantern: true } as never); next.window('S', at(bay(3)), { blinds: { drop: 0.4 } } as never); next.outside('S', at(bay(4)), { w: 1, h: 2.3, color: '#7c3b34' }); next.window('N', at(bay(3)), { blinds: { drop: 0.4 } } as never); next.window('N', at(bay(4)), { blinds: { drop: 0.3 } } as never);
// The first floor was the counting house and has the tall windows; nobody up there lets his blind down as far as the one next to him.
const DROPS = [0.18, 0.5, 0, 0.32, 0.62, 0.24, 0, 0.42, 0.12, 0.7, 0.3, 0, 0.2, 0.46], LINEN = ['#efe8d8', '#e3dcc9', '#dfe3df', '#e8d9b8', '#cfd8d4'];
([[west1, stair2, east1], [west2, stair3, east2]] as const).forEach(([west, stair, east], floor) => (['S', 'N'] as const).forEach((side, back) => {
  const tall = floor === 0, up = { w: 1.14, h: tall ? 1.74 : 1.42, sill: tall ? 0.78 : 0.82, grid: '2x4', head: tall ? 'keystone' : 'segmental' };
  for (let n = -4; n <= 4; n++) {
    const k = (n + 4) * 3 + floor * 5 + back * 7, drop = DROPS[k % DROPS.length]!, garden = side === 'S' && tall && [-4, -2, 1].includes(n);
    // Over the door the sacks went in and out: doors to the floor, a rail, and a beam above them.
    if (n === -1 && side === 'N') { west.window(side, at(bay(n)), { ...up, w: 1.3, h: tall ? 2.3 : 2.1, sill: 0.12, head: 'none', frame: GREEN } as never); continue; }
    (n < 2 ? west : n === 2 ? stair : east).window(side, at(bay(n)), { ...up, ...(n !== 2 && drop > 0 && { blinds: { drop, color: LINEN[k % LINEN.length] } }), ...(garden && { box: { plants: n === -2 ? 'herbs' : 'flowers' } }) } as never);
  }
}));
h.feature({ type: 'hoist', level: 'l3', side: 'N', at: AXIS, y: 2.42, out: 1.2, color: '#3a4346' } as never);
h.feature({ type: 'wall-text', level: 'l3', side: 'S', at: bay(1), text: 'DOCK OFFICE', size: 0.42, y: 0.2, color: '#7f8d92' } as never); h.feature({ type: 'wall-text', level: 'l3', side: 'N', at: bay(1), text: 'DOCK OFFICE', size: 0.42, y: 0.2, color: '#7f8d92' } as never);
for (const [room, side] of [[west1, 'W'], [west2, 'W'], [next, 'E'], [east1, 'E'], [east2, 'E']] as const) for (const z of [-5.9, -1.1]) room.window(side, at(z), { ...(room === next ? {} : { w: 1.14, h: room === west1 || room === east1 ? 1.74 : 1.42, sill: 0.8, grid: '2x4', head: 'segmental' }), ...((z < -3) === (room === west1 || room === east2) && { blinds: { drop: z < -3 ? 0.45 : 0.22, color: '#e3dcc9' } }) } as never);
stair1.stairs(first, 'E', at(-3.4), 'N', { w: 1.1 }); stair2.stairs(second, 'E', at(-3.4), 'N', { w: 1.1 });

// Things -------------------------------------------------------------------------------------------------------
// Kitchen: one worktop for standing, one for sitting with nothing under it, and the threshold that Anwen took out, now a shelf.
const kit = kitchen(cook, { walls: [{ side: 'S', units: '. sink dish', from: 2.35 }, { side: 'E', units: 'fridge . hob .', from: 0.1 }], color: '#cfd8cf', top: 'butcher', uppers: 'open', sink: 1, fridge: { w: 0.66, color: '#e9e5d9' }, range: { color: '#e9e5d9' }, things: ['kettle-and-mug', 'dish-rack', 'utensil-crock', 'toaster'] }); for (const [x, color, text] of [[1.17, '#2f5f4c', 'TEA'], [1.29, '#8c3b32', 'OATS']] as const) cook.put('tin', [x, 0.94], 180, { y: 0.9, w: 0.11, d: 0.11, h: 0.16, shape: 'round', color, text });
const seated = cook.by('W', at(0.12), 'worktop', { w: 1.8, y: 0.78, top: 'butcher' });
const threshold = cook.hang('W', at(-0.2), 'threshold-shelf', 1.12, { w: 1.1 }), book = cook.on(seated, 'line-book', 0.1, 0.02, { hands: 2, w: 0.42, text: ['Look at the load', 'Count to two', 'Lower'] }); cook.on(seated, 'bread-bin', 0.62); cook.on(seated, 'brass-scales', -0.52, -0.04); cook.on(seated, 'tin-cups', 0.38, 0.17, { n: 2, w: 0.2, colors: ['#2f5f8a'] }); cook.hang('W', at(-1.02), 'day-block', 1.35, { text: ['Thursday', '12', 'March'], left: 0.8 });
const table = dining(cook, [1.3, -1.2], { seats: 3, chair: 'ladderback-chair', table: 'round-dining-table', w: 1.3, pendant: 'enamel-lamp' });
const loading = cook.put('stowage-plan', [2.67, 0.472], 180, { y: 0.36 }), mugs = cook.put('named-mugs', [-1.6, 0.98], 90, { y: 1.12, w: 0.3 });
// Living room: the floor before the quay door stays clear, for turning, or for a cab.
const fire = fireplace(living, 'E', at(-4.4), { style: 'mantel', w: 1.3, chimney: { material: 'stone', color: STONE } });
const sofa = living.by('W', at(-5.35), 'slipcover-sofa', { w: 1.9, color: '#8fa3a0' }); living.put('area-rug', [0.5, -4.95], 90, { w: 2.5, d: 2.1, color: CORAL }); const side = living.put('drum-table', [-1.38, -4.1]); living.on(side, 'table-lamp', -0.1, 0.02);
const radios = living.on(side, 'two-radios', 0.12, 0.05, { turn: 90 }), trunk = living.put('trunk-coffee-table', [0.02, -5.3], 90); living.on(trunk, 'coffee-for-two', 0.2); living.on(trunk, 'page-fan', -0.22, 0.02, { n: 4 }); living.by('E', at(-3.14), 'bookshelf', { w: 1 }); living.by('N', at(-1.27), 'life-jackets', { y: 0.35 });
living.put('sign', [3.19, -4.4], 270, { y: 1.55, text: '4', w: 0.42, h: 0.5, color: '#3f6f8c' }); const witness = living.put('club-chair', [1.72, -6.35], 338, { color: '#8d9192' });
const war = living.by('E', at(-7.2), 'war-board', { w: 1.8 }), glasses = living.hang('N', at(1.86), 'quay-glasses', 1.02), chair = living.put('wheelchair', [2.2, -7.2], 90), lamp = living.by('N', at(2.75), 'desk-lamp', { y: 0.78, color: '#a08546' });
living.hang('N', at(1.32), 'barometer', 1.5); living.hang('E', at(-7.2), 'notice-board', 1.2, { w: 1.5, h: 0.8, holds: ['card:Crane 4\nWednesday\n10 o’clock', 'drawing:sailboat', 'note:New hands\nMark\nLuke\nJohn', 'ticket:Dock pass 31', 'photo:landscape', 'letter:^Rota\n\nMon  Anwen\nTue  Mark\nWed  all\nThu  Luke', 'postcard:seascape', 'key:'] }); living.hang('W', at(-3.2), 'certificates', 1.35, { w: 0.86, h: 0.46, n: 2, text: ['^Port Authority\n\nlicensed to drive\n^Crane No. 4\n\nA. Penhallow', '^Forty years\n\nnothing dropped\nthat mattered'] });
const cab = living.put('cab-seat', [-1.12, -3.25], 62);
// Hall: everybody who has ever come to the door, from the skirting to as high as an arm and a stick reach.
const faces = hall.hang('E', at(-4.85), 'portrait-wall', 0.16, { w: 3.3, h: 2.6, variant: 1 }); hall.hang('E', at(-0.5), 'portrait-wall', 0.16, { w: 1.25, h: 2.6, variant: 2 }); hall.hang('W', at(-6.75), 'portrait-wall', 0.16, { w: 2.6, h: 2.6, variant: 3 });
for (const z of [-6.4, -3.3, -0.3]) hall.put('enamel-lamp', [AXIS, z], 0, { drop: 0.66, w: 0.34, color: GREEN }); hall.hang('E', at(-2.72), 'notice-board', 0.95, { w: 0.74, h: 0.62, holds: ['note:Sitting\n3 minutes', 'card:Keys are\nat Ruth’s', 'photo', 'ticket:Ferry 14.05', 'note:Petra\nswims Thu'] });
const timer = hall.hang('E', at(0.93), 'egg-timer', 0.95), first1 = hall.hang('E', at(0.45), 'filed-portrait', 0.98);
const hooks = hall.by('W', at(-1.62), 'coat-hooks', { w: 1.6, y: 0.55, hooks: 'brass', wears: ['raincoat', 'bag', 'tweed', 'rucksack', 'scarf', 'fleece', 'bag'] });
corner.put('windsor-chair', [-5.9, 0.5], 90); const stool = corner.put('work-stool', [-4.35, 0.35], 270); corner.put('easel', [-4.75, -0.2], 90); corner.put('floor-lamp', [-6.2, -0.35]); corner.hang('N', at(-5.65), 'child-drawings', 1.02, { names: ['fox', 'sailboat', 'wave', 'moon', 'bridge'], w: 1, h: 0.7 }); corner.put('paper-basket', [-5.35, 0.92], 0, { look: 'wicker' }); corner.hang('W', at(0.3), 'portrait-wall', 0.16, { w: 1.6, h: 2.6, variant: 5 });
// Study: fourteen jars from hard to soft, the Core between HB and B, a drawer for every hundred faces, and the pile that Petra was always a hand smaller than.
const drawing = desk(study, 'N', at(bay(-2)), { w: 1.9, set: 'clear', lamp: 'desk-lamp', chair: 'bentwood-chair' }), core = companionCore(study, drawing.desk, { side: 0, out: -0.12 });
const jars = study.on(drawing.desk, 'pencil-jars', 0, -0.22, { w: 1.5, gap: [0.62, 0.88] }), files = study.by('W', at(-5.7), 'flat-file'), pile = study.by('E', at(-5.75), 'weekly-pile'), parcel = study.hang('N', at(-4.3), 'oilskin-parcel', 1.25); study.put('windsor-chair', [-4.5, -6.75], 215); study.by('S', at(-5.9), 'bookshelf', { w: 0.9 }); study.on(files, 'folder', -0.34, 0.02, { n: 4 }); study.on(files, 'old-radio', 0.36, -0.12, { look: 'set' }); study.on(files, 'paper-rolls', 0, -0.1);
// Sleeping.
bed(sleep, 'W', at(-5.95), 'headboard-bed', { w: 1.6, rug: false, color: '#7d8f98', art: { artStyle: 'tidal-lines', w: 0.95, h: 0.62 } }); wardrobe(sleep, 'E', 0.05, 1.3); const gloves = sleep.by('E', at(-5.95), 'chest-of-drawers', { w: 0.9, d: 0.42 }); sleep.on(gloves, 'table-clock', 0.24); sleep.on(gloves, 'photo-prints', -0.2);
// She swings over from the chair by the rail; what she wears for the crane hangs where she can reach it.
sleep.hang('W', at(-7.62), 'grab-rail', 0.72, { w: 0.6 }); sleep.by('E', at(-5.2), 'coat-hooks', { w: 0.5, y: 0.5, narrow: true, wears: ['denim', 'scarf'], colors: ['#33567c', '#b23a30'] }); sleep.hang('E', at(-5.95), 'round-mirror', 1.12, { w: 0.5 });
const berth = bed(petra, 'N', at(-10.9), 'single-bed', { tables: 0, quilt: 'stripe', color: '#4d7f94' }); petra.put('crate', [-12.5, -7.75], 90, { n: 4, w: 0.4, d: 0.32, h: 0.34 }); desk(petra, 'W', at(petraWin), { w: 1.1, set: 'school', chair: 'bentwood-chair' }); wardrobe(petra, 'E', end(0.05), 1.1, { h: 2.1 });
petra.by('S', at(-12.5), 'life-jackets', { n: 1, y: 0.75, h: 0.62 }); petra.hang('E', at(-5.75), 'sign', 1.3, { text: 'High water\n06:40\nLow water\n12:55', w: 0.36, h: 0.4 }); petra.hang('E', at(-7.1), 'wall-sheet', 1.1, { n: 8, w: 1.15, h: 0.8 });
const ledge = petra.by('W', at(-7.35), 'plain-shelf', { w: 0.95, y: 1.3 }); petra.on(ledge, 'small-model', -0.22, 0, { n: 3 }); petra.on(ledge, 'volumes', 0.24, 0, { w: 0.32 }); petra.put('area-rug', [-11.55, -5.35], 0, { w: 1.1, d: 0.75, pattern: 'stripe', color: '#4d7f94' }); petra.put('floor-toy', [-12.45, -7.1], 30, { n: 2 });
// Water and washing.
laundry(washing, 'W', end(0.3), { dryer: false }); washing.by('E', at(-0.75), 'workbench', { w: 1.4 }); washing.put('wheelchair', [-9.35, -1.85], 90, { color: '#8c2f2a' }); washing.by('E', end(0.1), 'steel-shelving', { w: 0.7 }); washing.by('N', end(0.06), 'broom-cupboard');
washing.put('clothes-horse', [-7.82, 0.55], 0, { look: 'wood', w: 0.8, h: 0.74, washing: ['shirt', 'towel', 'socks', 'cloth', 'tee'] }); washing.by('W', at(-0.85), 'coat-hooks', { w: 1, y: 0.55, wears: ['raincoat', 'fleece', 'bag'] }); washing.by('W', at(-0.03), 'laundry-sack', { y: 0.7 }); washing.by('S', at(-9.35), 'ironing-board', { leaning: true });
wet.by('W', at(0.64), 'toilet'); wet.hang('W', at(0.18), 'grab-rail', 0.72, { w: 0.4 }); const basin = wet.by('E', at(-0.75), 'pedestal-sink', { look: 'hung', w: 0.62, d: 0.5 }); for (const z of [-1.17, -0.33]) wet.hang('E', at(z), 'grab-rail', 0.72, { look: 'fold' }); wet.by('E', at(0.72), 'towel-rail', { w: 0.6, y: 1 }); wet.by('W', at(-0.42), 'towel-rail', { w: 0.5, y: 0.8 }); wet.by('W', at(-1.45), 'level-shower', { w: 1.5, screen: 'left' }); wet.hang('E', at(0.25), 'low-basin', 0); wet.by('S', at(bay(-4)), 'panel-radiator', { w: 1, h: 0.5, drying: ['towel', 'cloth'] }); wet.hang('N', at(-10.33), 'medicine-cupboard', 1.15, { look: 'steel' }); wet.put('laundry-basket', [-10.25, 0.92]); bath(guest, { with: ['toilet', 'basin'] });
// The passage: her working jackets flat against the wall, a rail at the height of an armrest, and the hundred faces that no longer found room in the hall.
way.by('S', at(-9.14), 'coat-hooks', { w: 1, y: 0.6, narrow: true, wears: ['fleece', 'cap', 'raincoat', 'none', 'bag'], colors: ['#d9772b', '#33567c', '#d8b23c', '#7a5b3c'] }); way.put('portrait-wall', [-9, P0 + 0.095], 0, { w: 1.9, h: 1.15, y: 0.75, gap: 0, variant: 9 }); way.put('portrait-wall', [-5.4, P0 + 0.095], 0, { w: 2.4, h: 1.15, y: 0.75, gap: 0, variant: 4 });
way.hang('S', at(-6.15), 'grab-rail', 0.8, { w: 1.1 }); way.hang('S', at(-6.15), 'certificates', 1.3, { w: 1.1, h: 0.46, n: 3, text: ['^Dock Office\n\nerected 1856\n\nScale 1 to 100', '^Crane No. 4\n\nLift 6 tons\nReach 24 metres', '^Lock gate\n\nKeep clear\nof the beam'] });
// Next door somebody has a studio flat; one sees it only when the house is opened from above.
next.by('W', at(-4.6), 'slipcover-sofa', { w: 1.9, color: '#8a5f52' }); next.put('area-rug', [8.75, -4.6], 90, { w: 2.4, d: 1.8, color: '#5f7078' }); next.put('drum-table', [8.7, -4.6]); next.put('floor-lamp', [7.4, -3.3]);
next.by('E', at(-4.35), 'headboard-bed', { w: 1.4, d: 2, h: 1, color: '#7c8a93', quilt: 'stripe' }); next.by('E', at(-2.6), 'bookshelf', { w: 1 }); next.by('W', at(-2.1), 'chest-of-drawers', { w: 0.9, h: 0.9, d: 0.44 });
next.put('round-dining-table', [9.9, -0.9], 0, { w: 1.1, seats: 0 }); for (const [x, z, r] of [[9.05, -0.9, 90], [10.75, -0.9, 270]] as const) next.put('bentwood-chair', [x, z], r);
// On bare walls: the dock as a chart over the sofa, sheets that are still being thought about over the drawers, and in the guest toilet the plumber who put it in.
living.hang('W', at(-5.35), 'framed-print', 1.25, { w: 1.35, h: 0.85, artStyle: 'map' }); study.put('portrait-wall', [-6.555, -5.7], 90, { w: 0.9, h: 0.72, y: 1.25, gap: 0, variant: 8 }); guest.hang('E', at(-1.6), 'filed-portrait', 1.3, { variant: 7, text: 'File 2208' }); const spare = guest.by('W', at(-1.98), 'plain-shelf', { w: 0.6, y: 1.35 }); guest.on(spare, 'towel-stack', -0.13, 0); guest.on(spare, 'volumes', 0.17, 0, { w: 0.2 });
windowSeat(nook, end1); const books = nook.by('S', at(-12.08), 'plain-shelf', { w: 0.5, y: 1.35 }); nook.on(books, 'volumes', 0, 0, { w: 0.4 }); nook.hang('N', at(-12.48), 'framed-print', 1.2, { w: 0.6, h: 0.78, artStyle: 'city-blocks' });

for (const [id, room, it, look] of [
  ['portrait-hall', hall, faces, { seen: 'W', y: 1.3 }], ['first-portrait', hall, first1, { seen: 'W' }], ['egg-timer', hall, timer, { seen: 'W' }], ['bag-hooks', hall, hooks, { seen: 'E' }],
  ['threshold-shelf', cook, threshold, { seen: 'E' }], ['tin-cups', cook, threshold, { seen: 'E', y: 1.35 }], ['handbook', cook, book, { seen: 'E' }], ['stowage-plan', cook, loading, { seen: 'N' }], ['evangelist-mugs', cook, mugs, { seen: 'E' }],
  ['quay-window', living, glasses, { seen: 'S' }], ['witness-chair', living, witness, {}], ['war-board', living, war, { seen: 'W', y: 0.8 }], ['signal-lamp', living, lamp, { seen: 'S' }], ['cab-seat', living, cab, {}],
  ['pencil-jars', study, jars, { seen: 'S' }], ['petra-pile', study, pile, { seen: 'W' }], ['core', study, core, { seen: 'S' }], ['oilskin-parcel', study, parcel, { seen: 'S' }],
  ['porthole', petra, [porthole.at, N + 0.3], { y: 1.45, seen: 'S' }], ['glove-drawer', sleep, gloves, { seen: 'W', y: 0.8 }],
] as const) room.place(id, it as never, look as never);

// Outside ------------------------------------------------------------------------------------------------------
const g = garden(h);
g.terrace([W, S + 0.25, DAY + 0.1, WALL - 0.2], { surface: 'brick', color: '#a3826e' }); g.way({ w: 1.6, surface: 'flagstone', via: [[AXIS, WALL]] });
const wall = (path: readonly (readonly [number, number])[], look: Record<string, unknown> = {}): void => { g.put('garden-wall', path[0]!, 0, { path, h: 1.75, material: 'stone', color: STONE, coping: 'stone', piers: 0, ...look }); };
wall([[W - 0.2, S + 0.25], [W - 0.2, WALL], [AXIS - 1.9, WALL]]); wall([[AXIS - 1.9, WALL], [AXIS + 1.9, WALL]], { h: 2.75, t: 0.45, gates: [{ at: 1.9, w: 2, h: 2.25, head: 'segmental', kind: 'door', color: GREEN }] }); wall([[AXIS + 1.9, WALL], [DAY + 0.2, WALL], [DAY + 0.2, S + 0.25]]);
g.terrace([-15, QUAY - 0.32, 15, N - 0.25], { surface: 'stone', color: '#8f918a' }); g.terrace([DAY + 0.5, S + 0.25, 15, LANE], { surface: 'cobble', color: '#85837c' }); g.terrace([-15, WALL + 0.2, DAY + 0.5, LANE], { surface: 'cobble', color: '#85837c' });
g.fence([[-13, QUAY + 0.45], [3.6, QUAY + 0.45]], { style: 'metal', h: 1.05, color: '#3a4346' });
// The quay: five high planters with a gap on the line to the crane, a bench against the wall, the table with the two radios, and at the blind end the frame from which the cups hang.
const stand = (x: number): ReturnType<typeof g.put> => g.put('trough-planter', [x, QUAY + 0.95], 0, { w: 1.5, d: 0.5, h: 0.64, color: '#8b8d87' }), tubs = [-6.4, -4.7, -0.9, 0.8, 2.5].map(stand);
const bench = g.put('garden-bench', [-5.6, N - 0.75], 180, { color: '#8a7a62' }), out = g.put('outdoor-table', [1.5, -10.05], 0, { w: 1.5, d: 0.85 });
g.put('two-radios', [1.75, -10.05], 180, { y: 0.75 }); g.put('rope-end', [1.15, -9.95], 25, { y: 0.75 });
g.put('pergola', [-10.98, -10.15], 0, { w: 3.4, d: 2.4, h: 2.45, color: '#4d5a5c', climber: 'none' }); const cups = g.put('string-cups', [-10.98, -10.15], 0, { w: 1.9, h: 1.75, y: 0.62 });
// Across the water the working quay; on this side a smack under Petra's porthole and two small boats below the living room. West of them the old dock gate, which the study looks at, east an iron bridge.
const boats = (from: number, to: number, z: number, hulls: string[], colors?: string[]): void => { g.put('moored', [0, z], 0, { from: [from, z], to: [to, z], hulls, y: -0.12, ...(colors && { colors }) }); };
boats(27, -14, -36.7, ['smack', 'lighter', 'tug']); boats(-15.5, -6.2, -12.7, ['smack'], ['#2f5f6d']); boats(1.4, 13, -12.7, ['launch', 'skiff'], ['#e8e2d2', '#c8705c']);
g.put('lock-gate', [-19.5, -24.6], 90, { w: 5.2, walls: 9.4, ajar: 14, color: '#4b4f4c', beam: '#e9e6dc' }); g.put('footbridge', [14, -24.6], 0, { from: [14, -11.6], to: [14, -37.6], style: 'steel', w: 1.4, rise: 1.3, y: -0.12, color: '#3a4346' });
g.put('dock-crane', [AXIS, -41], 0, { number: 4, turn: 28, y: 0, color: '#3f6f8c', hook: 0.12 }); g.put('quay', [15, -36.8], 0, { from: [-30, -36.6], to: [30, -36.6], wall: false, bollards: 9, rails: true });
g.terrace([-28, -47, 28, -37.3], { surface: 'cobble', color: '#85837c', y: 0 });
// The garden: thyme at the height of an armrest on both sides of the way, a pear along the warm wall, the table by the kitchen, a fire to sit around.
for (const x of [-4.95, -0.65]) g.put('trough-planter', [x, 5.2], 90, { w: 3.6, d: 0.7, h: 0.62, color: '#8f918b' });
g.put('espalier', [W + 0.12, 4.5], 0, { from: [W + 0.12, 2.6], to: [W + 0.12, 7.4], h: 1.7 }); g.tree('olive', [-11.4, 8], 3.4);
g.put('fire-bowl', [-8.7, 5.4]); g.put('garden-bench', [-8.7, 7.6], 180); for (const [x, turn] of [[-10.6, 100], [-6.9, 262]] as const) g.put('rattan-armchair', [x, 5.2], turn);
g.put('outdoor-table', [1.75, 4.9], 90, { w: 1.7, d: 0.9 }); for (const [x, z, turn] of [[2.6, 4.5, 270], [2.6, 5.3, 270], [0.9, 4.5, 90]] as const) g.put('windsor-chair', [x, z], turn, { color: GREEN });
g.put('string-lights', [0, 5], 0, { path: [[3.5, 2.2], [0.4, 8.9]], h: 2.7, posts: true }); g.put('drying-rack', [-8.6, 2.6], 0);
// Beds where the wall keeps the wind off: to the left of the door, along the pear, and inside the gateway; something with a scent beside every seat.
g.border([[-12.4, 9], [-5.4, 9]], 0.8, { mix: 'cottage', side: 'left' }); g.border([[-9.9, S + 0.42], [-5, S + 0.42]], 0.6, { mix: 'mediterranean', side: 'right' }); g.border([[-0.4, 9.05], [3.4, 9.05]], 0.7, { mix: 'mediterranean', side: 'left' });
// The neighbours' side: their doors, bicycles, letter boxes and bins.
g.bicycles([10.4, 9.8], 3, 0); g.bins([13.6, 5], 3, 270); g.put('mailbox', [5.4, 11.4], 0);
g.terrace([-15, N - 0.2, W - 0.25, WALL + 0.2], { surface: 'cobble', color: '#85837c' }); g.terrace([E + 0.25, N - 0.2, 15, S + 0.25], { surface: 'cobble', color: '#85837c' });
for (const [id, it, y] of [['two-radios', [1.75, -10.05], 0.8], ['rope-end', [1.15, -9.95], 0.77], ['quay-bench', [-5.6, N - 0.75], 0.5], ['planters', [-3.75, QUAY + 1], 0.65], ['hanging-cups', [-10.98, -10.15], 0.75]] as const) g.place(id, it, { y, seen: 'S' });
// In a gale at night one of the radios lies on the drum table.
living.place('two-radios', radios, { seen: 'E' });

export const gardenFlat = h.done();
void [mid, basin, quayDoor, livingQuay, sleepQuay, gardenDoor, crane, sink, drawer, drawn, kit, table, tubs, bench, out, cups, fire, sofa, files, chair, stool, berth, door];
