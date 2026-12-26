import { part } from '../house/parts';
import { at, bath, bed, coats, desk, garden, home, kitchen, mid, pad, pictures, wardrobe } from './kit';

// The pavilion of a county garden show of 1964, meant to stand for one summer: a paper-thin white roof folded five times, set down level between two brick walls of a nursery of 1870, while the dune climbs four steps under it.
// From the gate one line runs through the mustard door, over a strip of paper with 22 footprints, to the round table at which one can be married, and on to the water. Glue and shavings live in the old potting house behind the west wall.
const W = -8, N = -7.5, E = 8, S = 0.5;
/** One fold, and one field of the front: posts stand on the first, glass or a panel fills the second. */ const FOLD = 3.2, FIELD = 1.6, GLASS = 1.42;
/** Lines from west to east: toilet, way in, the edge of the upper floor, room of the lamps, passage, bath, bedroom. */ const WC = W + FIELD - 0.05, WAY = W + 2 * FIELD, EDGE = W + 2 * FOLD, LAMPS = EDGE + FOLD, PASS = LAMPS + FIELD, BATH = PASS + FOLD, BED = E - FOLD - 0.05;
/** Lines from north to south: behind the small rooms, between hall and kitchen. */ const BACK = N + 2.8, HALL = N + 4.6;
/** Middle of the way from the gate to the table. */ const AISLE = W + 2.62;
/** Floors: the brick room, the upper half; the gutter in the folds, over the lower floor; the step from the grass to a floor. */ const LOW = -0.51, UP = 0.68, GUTTER = 3.18;
/** The two walls of the nursery, and how far the roof reaches out to north and south. */ const WALL_W = -9.2, WALL_E = 9.2, HANG = 1.15;
/** The potting house, its wood store, the door in the wall. */ const B = [-14.4, -4.5, WALL_W, 4.7] as const, STORE = 3.1, ARCH = 2.4;
const WHITE = '#f6f6f2', MUSTARD = '#d9a92e', SLATE = '#5e7484', BRICK = '#8c4f3a', TILE = '#8a4a33', ASH = '#d9c6a0', CHERRY = '#9a5b3c', LIME = '#e8dfcf', GREEN = '#5f7f6a';

const lot = { w: 34, d: 28, street: 'N', ground: 'forest', context: 'rural' } as const;
const h = home({
  id: 'modernhouse-nora', name: 'Modern Pavilion', styleKey: 'modern', number: 8, style: 'A garden show pavilion of 1964 under a white roof folded five times, set down between two old brick walls for one summer that never ended',
  people: [
    { id: 'parisa', name: 'Parisa', age: 41, does: 'registrar of births, deaths and weddings', room: 'Bedroom' },
    { id: 'kian', name: 'Kian', age: 43, does: 'builds and mends violins and guitars', room: 'Bedroom' },
  ],
  lot: {
    ...lot, open: true, apart: 40,
    // From the garden: the pool, the glass and the five folds.
    shows: { eye: [-9.6, 4.4, 18.4], target: [0.9, 1.3, 0] },
    land: {
      heights: [
        [-17, -14, -0.3], [-5.6, -14, -0.12], [6, -14, 0.5], [17, -14, 1.2], [-17, -4, -0.6], [17, -2, 1.05], [-17, 6, -0.75], [17, 6, 0.8], [-17, 14, -1], [-5, 14, -0.62], [5, 14, -0.15], [17, 14, 0.5],
      ], uneven: 0.1, country: { kind: 'rolling', opens: 225, drop: 6, rise: 10, woods: 0.6, fields: 'none', settled: 'village' },
      pads: [
        pad([EDGE - 0.1, N - 0.9, E + 0.7, S + 1.3], UP - 0.13, { soft: 2.4 }), pad([W - 0.6, N - 1.5, EDGE - 0.9, N - 0.3], -0.12, { soft: 1.4 }), pad([W - 0.4, S - 0.2, EDGE + 0.12, S + 4.1], -0.12, { soft: 0.9, wall: { kind: 'brick', color: BRICK, cap: '#9a6a55' } }),
        pad([B[0] - 0.7, B[1] - 1.6, B[2], B[3] + 0.6], LOW - 0.1, { soft: 1.2 }), pad([W - 0.2, S + 4, EDGE + 0.7, 8.2], -0.12, { soft: 1.6 }),
      ],
    },
  } as never,
  palette: { wall: WHITE, trim: WHITE, roof: WHITE, accent: SLATE, door: MUSTARD, interior: '#f7f6f1', fittings: 'chrome', keep: ['wall', 'door', 'roof', 'trim', 'accent'] } as never,
  because: {
    'spare-rooms': 'The third bed is for Lionel when he practises late, and for eleven months of the year the room belongs to lamps on approval, which stand there lit until somebody has chosen.',
    reach: 'The brick room is a workshop of its own behind an old wall: three covered steps and an arched door keep glue and shavings out of the pavilion.',
    through: 'Two people without children live here, and the pavilion is one white hall; the door to the bed is as far from the front door as the house allows.',
    crossing: 'The upper half is one room under three folds with four small ones along its north side, as the exhibition hall was: a passage beside it would have taken the fourth fold.',
    'toilets: Potting house': 'The toilet by the front door is fourteen steps away, by the covered steps and the deck.',
    life: 'The covered steps are out of doors, between the pavilion and the old wall: a pane of glass overhead, wisteria on it, and three steps down to the arched door.',
    roofs: 'Five of the six are one white roof with five folds; the sixth is the tiled lean-to of the potting house, a hundred years older.',
    'lined-up': 'The two floors stand beside each other and not one over the other: all windows keep to one row of posts, a field of 1.6 m each.',
    car: 'The car stands at the potting house, where wood comes in and guitars go out; nobody here would build a roof for it.',
    stair: 'Two floors of one hall meet there: the four steps are as wide as a bench and open on both sides, and one arrives beside the sofa and not in front of it.',
  },
  mouldings: 'plain', joinery: WHITE, window: { w: GLASS, h: 2.2, sill: 0.9, grid: 'none', frame: WHITE }, doors: { color: WHITE, h: 2.05 },
});

const old = h.storey('l3', { name: 'Potting house', outline: [B], y: LOW, ceiling: 2.2, floor: 'terracotta', material: 'brick', wallColor: BRICK, trimColor: '#e9e4d6' });
const low = h.storey('l1', { name: 'Lower half', outline: [[W, N, EDGE, S]], y: 0, ceiling: GUTTER, floor: 'terrazzo', material: 'stucco', wallColor: WHITE, trimColor: WHITE });
const high = h.storey('l2', { name: 'Upper half', outline: [[EDGE, N, E, S]], y: UP, split: true, ceiling: GUTTER - UP, floor: 'oak', material: 'stucco', wallColor: WHITE, trimColor: WHITE });
for (let i = 0; i < 5; i++) h.roof([W + i * FOLD, N, W + (i + 1) * FOLD, S], { from: i < 2 ? low : high, y: GUTTER, type: 'gable', ridge: 'z', pitch: 25, overhang: 0.7, rake: HANG, thick: 0.06, finish: 'seam', color: WHITE, soffit: WHITE, gableGlass: ['N', 'S'], ...(i === 4 && { skylights: [{ at: [5.6, N + 0.75], w: 0.7, d: 1.1 }] }) } as never);
h.roof(B, { from: old, type: 'shed', high: 'E', pitch: 17, finish: 'tile', color: TILE, overhang: 0.3, chimney: { at: [-13.9, -0.95], w: 0.6, d: 0.6, h: 0.9, material: 'brick', color: BRICK }, skylights: [{ at: [-11.2, -2.6], w: 0.9, d: 1.2 }, { at: [-11.2, 0.9], w: 0.9, d: 1.2 }] } as never);

// Rooms --------------------------------------------------------------------------------------------------------
const two = ['parisa', 'kian'], fold = { kind: 'vault', color: WHITE } as const, stone = { kind: 'terrazzo', color: '#dcd8cd' } as const, ash = { kind: 'oak', color: '#d8c39c' } as const, limed = { kind: 'painted-brick', color: LIME } as const, unlit = { fixtures: { ceiling: 'none', pendants: 0 } as never };
// White sheets between white posts, as they were bolted together in 1964, and three rooms of one color each: the passage mustard, the bath blue, the room of the lamps so dark that one sees what a lamp can do.
const sheet = { kind: 'paint', color: '#f4f2ec' } as const, blue = { side: 'N', kind: 'paint', color: '#728a98' } as const;
const wc = low.room('Guest toilet', [W, N, WC, BACK], { use: 'powder', ceiling: fold, floor: stone, walls: { kind: 'paint', color: '#dbe5e9' } }), way = low.room('Way in', [WC, N, WAY, BACK], { use: 'foyer', for: two, ceiling: fold, floor: stone, walls: sheet, ...unlit }), files = low.room('Files', [WAY, N, EDGE, BACK], { use: 'study', for: ['parisa'], ceiling: fold, floor: stone, walls: sheet, ...unlit });
const hall = low.room('Hall', [W, BACK, EDGE, HALL], { use: 'hall', for: two, ceiling: fold, floor: stone, walls: { ...sheet, feature: blue }, ...unlit }), cook = low.room('Kitchen', [W, HALL, EDGE, S], { use: 'kitchen', for: two, ceiling: fold, floor: stone, walls: sheet, ...unlit });
const living = high.room('Living room under the folds', [EDGE, BACK, BED, S], { use: 'living', for: two, ceiling: fold, floor: ash, walls: { ...sheet, feature: blue }, ...unlit }), sleep = high.room('Bedroom', [BED, BACK, E, S], { use: 'bed-primary', for: two, ceiling: fold, floor: ash, walls: sheet, ...unlit });
const lamps = high.room('Room of the lamps', [EDGE, N, LAMPS, BACK], { use: 'bed-guest', ceiling: { kind: 'vault', color: '#e9e6dc' }, floor: ash, walls: { kind: 'paint', color: '#465962' }, ...unlit }), pass = high.room('Passage', [LAMPS, N, PASS, BACK], { use: 'hall', ceiling: fold, floor: ash, walls: { kind: 'paint', color: '#dbb04c' }, ...unlit });
const wash = high.room('Bathroom', [PASS, N, BATH, BACK], { use: 'bath', for: two, ceiling: fold, floor: stone, walls: { kind: 'tile', color: '#a9bcc6' } }), dress = high.room('Dressing corner', [BATH, N, E, BACK], { use: 'hall', for: two, ceiling: fold, floor: ash, walls: sheet, ...unlit });
const shop = old.room('Brick room', [B[0], B[1], B[2], STORE], { use: 'workspace', for: ['kian'], ceiling: { kind: 'vault', color: '#e9e2d4' }, floor: { kind: 'brick-paver', color: '#a5694c' }, walls: limed, ...unlit }), wood = old.room('Wood store', [B[0], STORE, B[2], B[3]], { for: ['kian'], floor: { kind: 'brick-paver', color: '#a5694c' }, walls: limed, ...unlit });

// Ways ---------------------------------------------------------------------------------------------------------
way.frontDoor('N', at(AISLE), { leaf: 'single', w: 1, h: 2.3, color: MUSTARD, frame: WHITE } as never);
way.open(hall); hall.open(cook); sleep.open(dress);
// Hall and kitchen are one room under two folds. White screens as high as a door stand between them, and beside the steps only a low one: from the third step one sees through to the deck.
for (const [from, to, height] of [[W, AISLE - 0.92, 2.2], [AISLE + 0.75, EDGE - 1.2, 2.2], [EDGE - 1.2, EDGE, 0.85]] as const) low.wall([from, HALL], [to, HALL], { style: 'half', height, color: WHITE, cap: WHITE });
way.door(wc, at(N + 1.5), { w: 0.8 }); way.door(files, at(N + 1.85), { w: 0.85, style: 'glazed' });
hall.stairs(high, 'N', at(EDGE - 0.54), 'E', { w: 1.3, going: 0.36, style: 'closed', treads: 'white-oak', stringer: WHITE, rail: 'none' } as never);
living.outside('W', at(BACK + 0.78), { type: 'door', style: 'cased', leaf: 'none', w: 1.4, h: 2.4 } as never);
living.outside('W', at((HALL + S) / 2 + 0.1), { type: 'door', style: 'cased', leaf: 'none', w: 2.9, h: 1.7, sill: 0.7 } as never);
living.door(sleep, at(BACK + 1.3), { w: 0.9, style: 'pocket' }); living.door(pass, mid(), { w: 0.95, h: 2.2, style: 'cased' }); pass.door(lamps, at(N + 1.3), { w: 0.85 }); pass.door(wash, at(N + 1.3), { w: 0.85 });
cook.outside('S', at(W + 3.5 * FIELD), { type: 'slider', w: GLASS, h: 2.9, frame: WHITE } as never);
shop.outside('E', at(ARCH), { leaf: 'single', w: 1.05, h: 2.05, head: 'arch', color: GREEN } as never); shop.outside('N', at(-13.65), { leaf: 'single', w: 1.05, h: 2, color: GREEN } as never);
shop.door(wood, at(-13.5), { w: 0.85, color: GREEN });

// Windows ------------------------------------------------------------------------------------------------------
const pane = { type: 'glass', w: GLASS, sill: 0 } as const, f = (i: number): ReturnType<typeof at> => at(W + (i - 0.5) * FIELD), old4 = { grid: '4x2' as never, frame: '#e9e4d6' };
cook.window('S', f(1), { h: 1.85, sill: 1.05 }); cook.window('S', f(2), { ...pane, h: 2.9 }); cook.window('S', f(3), { ...pane, h: 2.9 });
living.window('S', f(5), { ...pane, h: 2.28 }); [f(6), f(7), at(BED - 0.08 - GLASS / 2 - 0.01)].forEach((x) => living.window('S', x, { ...pane, sill: 0.44, h: 1.84 })); sleep.window('S', at(BED + 0.05 + FIELD / 2), { h: 1.6, sill: 0.75 }); sleep.window('E', at(BACK + 1.9), { h: 1.6, sill: 0.75 });
wc.window('N', mid(), { w: 1.2, h: 0.9, sill: 1.45 }); way.window('N', at(WC + 0.28), { type: 'glass', w: 0.3, h: 2.3, sill: 0 }); [3, 4].forEach((i) => files.window('N', f(i), { h: 1.6, sill: 0.75, blinds: { color: '#ded8c8', drop: i === 3 ? 0.5 : 0.28 } }));
lamps.window('N', f(5), { h: 1.6, sill: 0.75 }); pass.window('N', f(7), { ...pane, h: 2.28 }); wash.window('N', f(8), { w: 1.2, h: 0.9, sill: 1.45 });
hall.window('W', mid(), { w: 1.2, h: 0.9, sill: 2.1 });
shop.window('N', at(-11.05), { w: 2.8, h: 1.4, sill: 0.7, ...old4 }); shop.window('W', at(-2.8), { w: 2.8, h: 1.4, sill: 0.7, ...old4 });

// White posts before every wall, and between them glass, white sheet or enamel: every fourth field mustard, a cool blue-grey between.
const enamel = { w: { material: 'enamel', color: WHITE }, m: { material: 'enamel', color: MUSTARD }, g: { material: 'enamel', color: SLATE } } as const, front = (level: string, side: 'N' | 'S', from: number, to: number, fields: string[], rows?: number[]): void => { h.feature({ type: 'framed-wall', level, side, from, to, columns: Math.round((to - from) / FIELD), material: 'steel', color: WHITE, w: 0.07, out: 0.06, fields, fills: enamel, ...(rows && { rows }) } as never); };
front('l1', 'N', W, EDGE, ['wwmg']); front('l1', 'S', W, EDGE, ['g...']); front('l2', 'N', EDGE, E, ['mwg.mw']); front('l2', 'S', EDGE, E, ['....gm', '.ggggm'], [0.44]);

// The lower half -----------------------------------------------------------------------------------------------
// Telephone where one sees the weather; opposite, the door that keeps shavings out of the files.
const phone = way.hang('W', at(N + 0.45), 'telephone', 1.25, { color: '#efe6cf' }); way.place('weather-phone', phone); way.hang('W', at(N + 0.86), 'barometer', 1.2, { look: 'banjo' });
way.hang('E', at(N + 0.72), 'notice-board', 1.2, { w: 0.8, h: 0.6, look: 'felt', holds: ['postcard:seascape', 'card:Sat 11.30', 'photo:sunset', 'key:8', 'note:Bread', 'letter:Lionel'] });
way.put('door-mat', [AISLE, N + 0.5], 0, { w: 0.95, d: 0.55, color: '#6d665a' });
hall.put('step-strip', [AISLE, N + 3.55], 180, { w: 0.56, d: 5.1 });
bath(wc, { with: ['toilet', 'basin'], at: { toilet: ['N', W + 0.6], basin: ['W', N + 1.75] }, towel: SLATE }); wc.by('S', at(WC - 0.37), 'broom-cupboard', { color: WHITE }); wc.on(wc.hang('S', at(W + 0.42), 'plain-shelf', 1.15, { w: 0.5, h: 0.16, d: 0.2, color: ASH }), 'jar', 0, 0);
// Files: a table in the north light, volumes and boxes by month, everything at right angles.
const table = files.by('N', at(WAY + 0.95), 'writing-desk', { w: 1.3, d: 0.6, color: ASH }); files.put('bentwood-chair', [WAY + 0.95, N + 1.05], 180, { color: '#3b3a38' });
files.place('ink-bottle', files.on(table, 'ink-set', 0.42, 0.04)); files.place('middle-names', files.on(table, 'line-book', -0.12, 0.04, { w: 0.42, d: 0.3, h: 0.2 })); files.on(table, 'desk-lamp', -0.52, -0.08, { color: '#e9e4d6' });
for (const [y, look] of [[0.3, ['#5d6f63', '#5d6f63']], [0.78, ['#7a3a36', '#33363a']], [1.26, ['#33363a', '#5d6f63']], [1.74, ['#8a7a5e', '#8a7a5e']]] as const) {
  const shelf = files.hang('E', at(N + 1.55), 'plain-shelf', y, { w: 2.3, h: 0.16, d: 0.3, color: WHITE, on: 'wood' });
  look.forEach((color, k) => files.on(shelf, y > 1.6 ? 'small-box' : 'volumes', k ? 0.52 : -0.6, 0, y > 1.6 ? { w: 0.9, d: 0.26, h: 0.2 } : { w: 0.92, h: 0.28, d: 0.2, n: 17, color }));
}
files.by('N', at(EDGE - 0.85), 'panel-radiator', { w: 1, h: 0.5 }); files.hang('S', at(EDGE - 1.1), 'pigeonholes', 1, { look: 'wood', full: 0.7 }); files.hang('S', at(WAY + 0.55), 'wall-calendar', 1.2);
way.hang('W', at(N + 0.5), 'wall-sconce', 1.65); hall.hang('N', at(EDGE - 1), 'wall-sconce', 1.65);
// The hall: her desk and his songs under the high strip of glass, coats against the kitchen, and the third step.
const { desk: songs } = desk(hall, 'W', mid(), { w: 1.3, d: 0.5, core: { side: -0.42 }, chair: 'bentwood-chair', lamp: false, type: 'writing-desk', color: ASH }); hall.place('song-desk', songs); hall.place('core', hall.things.find((t) => t.item.type === 'companion-core')!); hall.place('odd-key', hall.on(songs, 'keys', 0.24, 0.12)); hall.on(songs, 'headphones', 0.45, 0.02); hall.hang('N', at(EDGE - 2.35), 'framed-poster', 1.05, { w: 0.6, h: 0.86, artStyle: 'paper-cut' }); hall.hang('N', at(W + 0.75), 'wall-clock', 1.75);
coats(hall, 'S', at(EDGE - 2.36), { w: 1.25, wears: ['trench', 'raincoat', 'cardigan', 'umbrella'], pairs: ['brogues', 'slippers', 'boots'], color: WHITE });
hall.place('third-step', hall.put('floor-cushion', [EDGE - 0.24, BACK + 1.02], 90, { w: 0.42, d: 0.32, h: 0.06, y: 0.51, color: '#3f63a0' }));
// The kitchen: a stove one reaches from the table, and the table at the end of the aisle.
const { hob } = kitchen(cook, { walls: [{ side: 'S', units: 'sink', to: 1.55 }, { side: 'W', units: '. hob .' }, { side: 'N', units: 'fridge .', from: 3.42, to: 5.18 }], color: '#8598a6', top: 'butcher', uppers: 'none', sink: 0.8, fridge: { color: '#efece2' }, things: ['kettle-and-mug', 'cutting-board-set', 'bread-bin', 'utensil-crock', 'oil-pair', 'herb-pots'] });
// Nobody sits on the side of the aisle: there two people stand who want to be married.
const T = [AISLE + 0.2, HALL + 1.75] as const, round = cook.put('round-dining-table', T, 0, { w: 1.2, color: CHERRY }); cook.place('round-table', round); cook.place('salt-ring', cook.on(round, 'salt-ring'));
for (const [a, color] of [[78, '#3b3a38'], [14, ASH], [322, '#8a5a3c'], [262, ASH]] as const) cook.put('bentwood-chair', [T[0] - Math.sin(a * Math.PI / 180) * 0.74, T[1] + Math.cos(a * Math.PI / 180) * -0.74 * -1], a + 180, { color }, round.group);
const glassy = cook.hang('N', at(EDGE - 1.7), 'plain-shelf', 1.36, { w: 0.92, h: 0.16, d: 0.26, color: ASH });
cook.place('tuned-glasses', cook.on(glassy, 'tuned-glasses', -0.16, 0));
cook.place('clamp-lamp', cook.on(glassy, 'desk-lamp', 0.33, 0, { d: 0.26, color: '#b9bcb8' }));
if (hob) cook.place('stew-pot', cook.on(hob, 'cooking-pot', -0.11, -0.035)); cook.hang('N', at(W + 0.95), 'crockery-shelf', 1.25, { color: ASH });
cook.by('E', at(HALL + 1.25), 'bench', { w: 1.8, d: 0.42, color: ASH });

// The upper half -----------------------------------------------------------------------------------------------
const settee = living.put('sofa', [LAMPS + 0.1, BACK + 2.25], 0, { w: 2.2, color: '#c9c3b2' }); living.on(settee, 'throw-blanket', 0.7, 0.05, { color: '#d9a92e' }); living.put('loveseat', [EDGE + 0.62, S - 1.7], 90, { w: 1.6, color: '#7d8f86' });
living.put('area-rug', [1.05, S - 1.5], 0, { w: 2.9, d: 2, color: '#d8cdb8' }); const tea = living.put('coffee-table', [0.72, S - 1.42], 0, { w: 1.1, d: 0.6, color: CHERRY }); living.on(tea, 'book-stack', 0.3, 0); living.on(tea, 'coffee-for-two', -0.2, 0.05);
living.put('rubber-plant', [BED - 0.48, S - 0.5]); living.put('club-chair', [2.45, S - 1.05], 245, { color: MUSTARD }); living.put('floor-lamp', [EDGE + 0.5, S - 0.42], 45);
const music = living.by('N', at(EDGE + 1.75), 'low-bookshelf', { w: 1.7, color: WHITE }); living.on(music, 'record-player', -0.45, 0); living.by('N', at(PASS + 0.8), 'low-bookshelf', { w: 1.2, color: WHITE }); pictures(living, 'N', at(EDGE + 1.75), 'framed-print', { w: 0.9, h: 0.6 });
living.put('numbered-beam', [LAMPS, (BACK + S) / 2], 90, { w: 5.02, y: 2.3, h: 0.18, text: '12', n: 2 }); living.place('numbered-beams', [LAMPS, S - 1.6], { y: 2.4, seen: 'W' });
const stool = living.put('wood-stool', [BED - 1.5, BACK + 2.55], 0, { h: 0.45, color: ASH }); living.on(stool, 'mushroom-lamp', 0, 0, { color: '#c8553d' });
for (const x of [EDGE + 0.4, 0, FIELD, LAMPS + FIELD]) living.by('S', at(x), 'curtains', { w: 0.62, h: 2.42, y: 0.02, color: '#efece2' });
// The bed he built, her table all at right angles, and number 14 over his side.
bed(sleep, 'W', at(S - 1.75), 'single-bed', { w: 1.6, d: 2.05, tables: 0, color: ASH, quilt: 'stripe' });
for (const [z, thing] of [[S - 2.86, 'closed-book'], [S - 0.62, 'book-stack']] as const) { const t = sleep.by('W', at(z), 'bedside-table', { w: 0.44, d: 0.4, color: ASH }); sleep.on(t, 'table-lamp', 0.08, -0.06, { w: 0.22, h: 0.4, d: 0.22 }); sleep.on(t, thing, -0.12, 0.06, { w: 0.15, d: 0.2 }); }
sleep.put('numbered-beam', [BED + 0.16, S - 2.4], 90, { w: 4.5, y: 2.32, h: 0.16, text: '14' }); sleep.by('N', at(BED + 0.85), 'chest-of-drawers', { w: 1.1, h: 0.85, d: 0.46, color: WHITE }); sleep.put('flatweave-rug', [E - 0.75, S - 1.75], 90, { w: 1.7, d: 0.9, color: '#c9b48a' });
sleep.by('S', at(BED + 1.07), 'curtains', { w: 1.94, h: 2.42, y: 0.02, color: '#efece2' }); sleep.by('E', at(BACK + 1.9), 'curtains', { w: 2, h: 2.42, y: 0.02, color: '#efece2' }); sleep.by('E', at(BACK + 1.9), 'panel-radiator', { w: 1.1, h: 0.5 }); sleep.put('ladderback-chair', [E - 0.5, S - 0.46], 215, { color: ASH }); pictures(sleep, 'N', at(BED + 0.85), 'framed-print', { w: 0.7, h: 0.5 }); pictures(sleep, 'E', at(S - 1.1), 'framed-poster', { w: 0.6, h: 0.86 }); wardrobe(dress, 'E', mid(), 2.5, { color: '#c3cfd4', d: 0.55 }); dress.by('W', at(N + 1.6), 'arch-mirror', { w: 0.6, h: 1.5, y: 0.35 });
// Lamps on approval: one lights them all at once to choose.
lamps.put('single-bed', [EDGE + 0.62, BACK - 1.12], 180, { w: 0.92, d: 1.98, color: ASH, quilt: 'check' }); const row = lamps.by('S', at(LAMPS - 0.82), 'plain-shelf', { y: 0.72, w: 1.3, d: 0.34, color: ASH }), more = lamps.by('N', at(LAMPS - 0.72), 'chest-of-drawers', { w: 1.25, h: 0.74, d: 0.42, color: ASH });
lamps.put('flatweave-rug', [0.35, BACK - 1.35], 0, { w: 1.3, d: 0.8, color: '#b9a37c' }); lamps.place('lamps-on-approval', row); lamps.hang('E', at(BACK - 0.6), 'notice-board', 1.15, { w: 0.62, h: 0.5, look: 'cork', holds: ['note:Back 28 May', 'card:Two of three', 'ticket:41', 'note:Not this one', 'card:Lent'] }); (['ginger-lamp', 'globe-lamp', 'column-lamp'] as const).forEach((type, i) => lamps.on(row, type, 0.42 - i * 0.42, 0, { color: ['#4f7a74', '#e9e4d6', '#c8a03a'][i]! })); (['tripod-table-lamp', 'table-lamp'] as const).forEach((type, i) => lamps.on(more, type, 0.35 - i * 0.62, 0));
for (const [k, color] of ['#2c2a2b', '#5a2f28'].entries()) lamps.put('offcut-case', [EDGE + 0.55, N + 0.3], 0, { open: false, w: 0.8, h: 0.13, d: 0.26, y: k * 0.135, color }, more.group);
// Passage: her suit and his apron hang as far apart as four metres allow.
pass.hang('E', at(BACK - 0.5), 'on-hooks', 0.86, { wears: ['jacket'], colors: ['#7c8085'] }); pass.hang('W', at(BACK - 0.5), 'on-hooks', 0.86, { wears: ['overall'], colors: ['#c9b893'] });
pass.hang('W', at(N + 0.42), 'wall-sconce', 1.65); dress.hang('W', at(N + 2.15), 'wall-sconce', 1.65);
// Bath: a tub on feet out of a house that was pulled down, under the skylight.
bath(wash, { with: ['toilet', 'basin', 'clawfoot'], at: { toilet: ['E', N + 1.75], basin: ['S', PASS + 1.05], clawfoot: ['N', BATH - 1] }, towel: SLATE }); wash.by('S', at(BATH - 1.15), 'washing-machine'); wash.put('wood-stool', [BATH - 2.1, N + 0.45], 0, { h: 0.45, color: ASH }); wash.on(wash.things.find((t) => t.item.type === 'washing-machine')!, 'towel-stack');

// The brick room ------------------------------------------------------------------------------------------------
const bench = shop.put('workbench', [-11.35, -1.35], 90, { w: 2.1, h: 0.92, d: 0.8, color: '#b98f58' }); shop.on(bench, 'drawing-spread', 0.45, 0); shop.on(bench, 'wood-samples', -0.55, 0.12); shop.on(bench, 'desk-lamp', -0.88, -0.2, { color: '#8f2f2a' }); shop.put('enamel-lamp', [-11.35, -1.35], 0, { w: 0.5, color: GREEN }); shop.place('work-bench', bench); shop.put('work-stool', [-12.2, -1.7], 90);
for (const z of [-2.55, -1.3]) shop.hang('E', at(z), 'clamp-rail', 1.02, { n: 13, ...(z > -2 && { gone: [4, 9] }) }); shop.place('clamps', [-9.45, -1.9], { y: 1.4, seen: 'W' });
const long = shop.by('E', at(-1.95), 'trestle-bench', { w: 2.6, d: 0.55 }); shop.on(long, 'small-box', -0.95, 0, { n: 2 }); shop.on(long, 'jar', 0.2, 0); shop.hang('S', at(-11.2), 'tool-wall', 0.95); shop.hang('W', at(1.1), 'plain-shelf', 1.4, { w: 1.4, h: 0.16, d: 0.24, color: '#b98f58' });
const sill = shop.hang('N', at(-12.79), 'plain-shelf', 1.25, { w: 0.44, h: 0.16, d: 0.2, color: '#b98f58' }); shop.place('damp-dial', shop.on(sill, 'damp-dial', 0, 0, { points: 54 }));
shop.put('small-stove', [-13.9, -0.95], 90, { look: 'round' }); const water = shop.by('W', at(0.9), 'sink-run', { w: 1.5, bare: true, color: GREEN, top: '#b98f58' }); shop.place('glue-cup', shop.on(water, 'glue-cup', -0.52, 0));
 shop.place('door-offcuts', shop.put('offcut-case', [-11.35, -0.72], 90, { w: 0.8 }, bench.group));
// Three beams under the tiles. From the third, over the chest with his patterns, the guitar hangs that was a front door.
for (const [x, y] of [[-10.35, 3.12], [-13.1, 2.28], [-12, 2.62]] as const) shop.put('old-beam', [x, (B[1] + STORE) / 2], 90, { w: STORE - B[1] - 0.18, y, ...(x === -12 && { holds: 'guitar', along: -2.55, turn: 28 }) });
shop.put('chest', [-12, 1.85], 90, { w: 0.9, h: 0.5, d: 0.45, color: '#6b5440' }); shop.place('door-guitar', [-12, 1.85], { y: 1.75, seen: 'N' });
shop.put('sawhorse-set', [-10.72, 1.2], 90, { w: 1.7, d: 0.62 }); shop.put('bentwood-chair', [-9.72, 0.1], 270, { color: '#3b3a38' }); shop.put('violin-line', [-11.6, 2.62], 0, { w: 2.4, n: 5, gone: [2], y: 1.75 } as never);
wood.by('S', at(-11.1), 'lumber-rack', { w: 3.2, d: 0.5, h: 2, color: '#6b6a66' }); wood.by('S', at(-13.55), 'timber-stack', { w: 1.3, h: 0.5, d: 0.42 }); wood.hang('N', at(-11.6), 'hook-board', 1.2, { w: 0.8 }); wood.hang('N', at(-10.2), 'wall-sconce', 1.6); wood.hang('N', at(-12.5), 'sign', 1.2, { look: 'slate', text: 'Spruce\n2016 ripe\n2019 nearly\n2023 not yet', w: 0.5, h: 0.4 });

// The land -----------------------------------------------------------------------------------------------------
const g = garden(h), WOODS = ['#a98a62', '#8f6446', '#c0a577', '#7a6450', '#c9b48c'], BLOOM = ['#7c5a9e', '#a585c4', '#8d6bb0'];
// The way in is made of offcuts, each of another wood. One walks under a line on which violins dry from wall to wall, and between two of them.
g.way({ w: 1.3, surface: 'decking', color: WOODS[0]!, woods: WOODS }); g.put('tuning-fork', [WAY, N - 0.33], 180, { y: 0.12 }); g.path([[-13.4, -9.2], [AISLE - 0.65, -9.2]], { w: 1.2, surface: 'gravel' });
const deck = low.room('Pool deck', [W, S + 0.23, EDGE + 0.2, S + 3.9], { use: 'outdoor', for: two } as never), dry = low.room('Covered steps', [WALL_W + 0.17, S + 0.23, W - 0.02, S + 3.9], { use: 'outdoor', for: two } as never);
g.terrace([W, S + 0.23, EDGE + 0.2, S + 3.9], { surface: 'decking', color: '#b79468' });
g.steps([WALL_W + 0.3, ARCH], 'E', 3, { w: 1.4, style: 'brick', color: '#96604c' }); h.site.push(part({ type: 'canopy', at: [(WALL_W + W) / 2, ARCH - 0.2], w: 2.8, d: 1.25, rot: 90, h: 2.3, roof: 'flat', posts: 'none', finish: 'glass', color: WHITE, drain: 'none' } as never)); dry.place('garden-stair', [(WALL_W + W) / 2, ARCH], { y: 0.3, seen: 'E' });
g.drive([-16.2, -13.9, -13.4, -8.1], { surface: 'gravel', car: '#7d8f86' }); g.bins([-14.95, -0.35], 2, 270, { color: '#6b6a66' });
const brick = (path: readonly (readonly [number, number])[], tall = 2.6, more = {}): number => h.site.push(part({ type: 'garden-wall', path, h: tall, t: 0.33, material: 'brick', coping: 'brick', color: BRICK, ...more } as never));
brick([[WALL_W, -13], [WALL_W, B[1] - 0.2]], 2.6, { gates: [{ at: 3.8, w: 1.2, head: 'segmental', kind: 'open' }] }); brick([[WALL_W, B[3] + 0.2], [WALL_W, 9]]);
brick([[WALL_E, -13], [WALL_E, 9]], 2.6, { gates: [{ at: 9.7, w: 2.2, head: 'segmental', kind: 'open' }] });
// Of the wall along the lane only a stump is left, and in it the gate that somebody oiled too well.
for (const [from, to] of [[WALL_W + 0.2, AISLE - 0.72], [AISLE + 0.72, WALL_E - 0.2]] as const) brick([[from, -12.85], [to, -12.85]], 0.75, { piers: 0 });
g.fence([[AISLE - 0.66, -12.75], [AISLE - 0.66, -11.6]], { style: 'slat-v', h: 0.95, color: '#5f7f6a' });
h.site.push({ type: 'washing-line', on: 'walls', washing: ['violin', 'violin', 'violin', 'violin', 'violin', 'violin'], at: [0, -10.2], w: 18.06, h: 2.45, d: 0.4, prop: false } as never); g.place('violin-line', [1, -10.2], { y: 2, seen: 'N' });
// Six white posts under the valleys; the corner post hangs a hand above the ground in its wisteria, and nobody dares to cut it.
h.site.push({ type: 'pool', at: [-4.6, S + 5.5], w: 6.6, d: 2.9, depth: 1.2, lamps: false } as never);
for (let i = 0; i < 6; i++) h.site.push({ type: 'pole', at: [W + i * FOLD, S + HANG - 0.05], h: GUTTER - (i < 3 ? -0.1 : UP - 0.1), d: 0.07, color: WHITE, end: 'nothing' } as never);
const vine = (from: readonly [number, number], to: readonly [number, number], y: number, tall: number): unknown => g.put('climber', [0, 0], 0, { species: 'wisteria', from, to, y, h: tall, bloom: ['#9f86cf'] } as never);
vine([W + FOLD, S + HANG - 0.05], [W - 0.1, S + HANG - 0.05], 2.3, 0.9); vine([W + 0.16, S + HANG], [W - 0.16, S + HANG], 0, 2.6); vine([WALL_E - 0.2, -1.7], [WALL_E - 0.2, -5.1], 0, 2.75); g.place('wisteria', [W, S + HANG], { y: 2.3 });
deck.place('playing-stool', [-2.9, 3.6], { y: 0.45, seen: 'N' }); g.put('wood-stool', [-2.9, 3.6], 0, { h: 0.45, color: '#8a6a4a' }); g.put('bentwood-chair', [-1.95, 2.9], 300, { color: '#3b3a38' }); g.put('umbrella-table', [-5.6, 3.1], 0, { color: '#f1ede1' });
// Sand, heather and a purple bed at the foot of the east wall; ferns where only the drip of the roof comes.
g.bed([[-0.9, 5.4], [0.6, 3.6], [3.6, 2.7], [8.7, 2.5], [8.7, 7.8], [5.8, 8.6], [2.6, 7.2], [0.4, 7.4]], { mix: 'mediterranean', bloom: BLOOM, layers: 1 }); g.bed([8.32, -4.4, 8.98, 0.3], { mix: 'mediterranean', bloom: BLOOM }); g.bed([-9, -7.2, -8.32, 0.3], { mix: 'woodland' });
g.bed([[-3.9, -9.4], [-1, -8.9], [3.4, -8.8], [7.6, -9], [8.8, -10.4], [8.7, -11.9], [2.5, -11.9], [-3.9, -11.9]], { mix: 'mediterranean', bloom: BLOOM, layers: 1 });
// Dune grass comes back wherever nobody walks.
for (const [x, z, r, n] of [[-9.2, 10.9, 1.7, 6], [2.2, 10.2, 2.6, 11], [-2.4, 11.6, 1.6, 5], [7.4, 10.6, 2, 6], [-13, -11.7, 1.6, 6], [12, 4.6, 2.4, 7], [2.5, -13.5, 2, 5]] as const) h.site.push({ type: 'scatter', at: [x, z], r, n, species: ['fountain-grass', 'fescue', 'fescue'] } as never);
g.put('wood-pile', [-12.4, B[3] + 0.62], 0, { w: 2, h: 1.1, d: 0.45 }); for (const [x, z, turn] of [[WALL_W + 0.24, ARCH - 0.95, 90], [EDGE - 0.02, S + 0.3, 0], [WC + 0.05, N - 0.42, 180]] as const) g.put('wall-sconce', [x, z], turn, { y: 0.4 }); g.put('lantern', [EDGE - 0.1, S + 3.55], 0);
g.put('lumber-rack', [-14.95, 2.2], 270, { w: 2.8, h: 1.6, d: 0.6, color: '#6b6a66' });
for (const [x, z, t] of [[13, -10, 12], [12, -3, 11], [14.5, 2, 12.5], [11.6, 8, 11.5], [7.7, -9.3, 11], [-15.6, 8.5, 12], [-12.4, 11.4, 11], [6.5, 10.6, 12], [15.6, 11.4, 11], [1.5, -24.5, 12.5], [8.5, -27, 12], [14.5, -24, 12.5], [-4.5, -28, 11.5], [21, -12, 12], [20.5, 3, 11.5], [-9.5, -25, 12]] as const) g.tree('old-pine', [x, z], t);
export const modernhouseNora = h.done();
