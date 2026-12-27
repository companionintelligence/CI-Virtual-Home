import { part } from '../house/parts';
import { at, bed, coats, companionCore, curtains, desk, end, fireplace, garden, home, mid, pad, underStairs } from './kit';

// The smallest cottage on Pellam Green, right behind the last stop of the number fourteen: one steep brown roof, a brick gable with an arched blue door, and a bus stop in front of it full of tomatoes.
// Two rooms down, two up, and a green bell cord through all of them. Left of the door everything stands behind glass; right of it one sees only that somebody is in.
/** The door, the passage behind it and the stove at its end; the ridge. */ const X = 1.1, Z = 2.05;
const W = X - 4.65, E = X + 4.05, N = Z - 3.05, S = Z + 3.05, /** The brick gable. */ BAY = S + 1.55, BE = X + 1.75;
/** From west to east: porch, wall beside the stair, front room. */ const PORCH = X - 1.65, HALL = X - 0.68, F = X + 0.65, /** The wall over it stands further in: the bedroom is wider than the front room. */ UP = X + 0.35;
/** From north to south: kitchen and passage, landing, bath and cabin. */ const K = Z + 0.1, L = K + 0.15, BATH = Z - 0.65;
const LINE = ['14', 'Station', 'Quay', 'Mill Lane', 'School', 'Market', 'Chapel', 'Library', 'Baths', 'Hospital', 'Bridge', 'Upper End', 'Orchards', 'Surgery', 'Green'];
const SLATE = '#5f7486', BRICK = '#a0583f', WHITE = '#f3f0e7', BLUE = '#2f6fb0', BROWN = '#5b4334', YELLOW = '#f0cd6e', CREAM = '#efe9da', BUS = '#2f6b4f';
/** Heights: the green, the ground before and behind the house, the patio, the beds. */ const GREEN = -0.62, FRONT = -0.52, BACK = -0.2, PATIO = -0.36, BEDS = -0.12;

const lot = { w: 24, d: 28, street: 'S', ground: 'lawn', context: 'rural' } as const;
const h = home({
  id: 'cutestarter', name: 'Cute Starter Cottage', styleKey: 'cottage', number: 7, style: 'The slate-blue cottage with the arched door between two dormers, and a bus stop in front of it full of tomatoes',
  people: [
    { id: 'ngozi', name: 'Ngozi', age: 67, does: 'treasurer of the village credit union, on Wednesdays in the front room', room: 'Bedroom' }, { id: 'emeka', name: 'Emeka', age: 70, does: 'drove the number fourteen, drives the hospital minibus, grows tomatoes', room: 'Bedroom' },
    { id: 'chidi', name: 'Chidi', age: 8, does: 'year three, collects tickets, here from Monday to Friday', room: 'Cabin' },
  ],
  lot: {
    ...lot, apart: 26, land: {
      heights: [[-12, 14, GREEN - 0.08], [12, 14, GREEN + 0.04], [-12, 8, FRONT - 0.08], [12, 8, FRONT + 0.05], [-12, -2, BACK - 0.08], [12, -2, BACK + 0.08], [-12, -14, 0.58], [12, -14, 0.72]], uneven: 0.05,
      country: { kind: 'plain', opens: 180, rise: 12, woods: 0.25, fields: 'pasture', settled: 'village' },
      pads: [
        pad([W - 0.5, N - 0.6, E + 0.5, BAY + 0.6], FRONT, { along: [[X, N - 0.6, BACK], [X, N, BACK], [X, S, FRONT], [X, BAY + 0.6, FRONT]], soft: 2 } as never),
        pad([-8.4, 1.5, W - 0.2, 5.5], PATIO, { soft: 1.2 }), pad([-11, -4.95, W - 0.7, 0.9], BEDS, { soft: 1.2, wall: { kind: 'brick', color: BRICK, cap: '#b98468' } } as never), pad([5.4, 11.4, 9.2, 14], GREEN, { soft: 1 }),
      ],
    },
  } as never,
  palette: { wall: SLATE, trim: WHITE, roof: BROWN, accent: BLUE, door: BLUE, interior: CREAM, fittings: 'chrome', keep: ['wall', 'door', 'roof', 'trim', 'accent'] },
  window: { w: 0.78, h: 1.3, sill: 0.8, grid: '2x4', frame: WHITE }, doors: { color: CREAM, w: 0.8, h: 1.98 },
  because: {
    climbing: 'They want the window over the bus stop, and thirteen stairs are counted every evening while it is still easy.',
    'through: Back porch': 'It is the back way in: boots, wet coats and earth stay there, and it opens on the kitchen because the tomatoes go there.',
    'kitchen-garden: Yellow kitchen': 'The garden door is one step away behind the glass door of the porch, where the boots stay.',
    'narrow: Back porch': 'Nobody sits there in company: one waters fourteen pots, and passes.',
    'first-sight: Hall': 'The first look runs down the passage to the bus mirror over the stove: whoever cooks sees who has come.',
    'order: Bedroom': 'What it has more lies under the slope: there the wardrobes stand, and nobody upright.',
    'blank-wall: south front': 'Between the two dormers the brick gable stands before this wall, with its roof.',
    car: 'The last stop of the fourteen is at the gate, and the hospital minibus lives in the yard of the surgery.',
  },
});
const ground = h.storey('l1', { name: 'Ground floor', outline: [[W, N, E, S], { box: [PORCH, S, BE, BAY], h: 2.4, material: 'brick', color: BRICK }], ceiling: 2.4, floor: 'oak', material: 'timber', plinth: { h: 0.34, material: 'brick', color: BRICK } });
const upper = h.storey('l2', { name: 'Under the roof', over: ground, outline: [[W, N, E, S]], knee: 0.5, ceiling: 2.4, floor: 'oak', material: 'timber' });
h.roof(upper, { type: 'gable', ridge: 'x', pitch: 54, overhang: 0.35, finish: 'shingle', color: BROWN, gableWindow: false, gutters: true, skylights: [{ at: [X - 0.5, Z - 1.55], w: 0.7, d: 0.9 }] } as never);
h.roof([PORCH, S, BE, BAY], { from: ground, type: 'gable', ridge: 'z', pitch: 54, overhang: 0.16, rake: 0.75, finish: 'shingle', color: BROWN, gableWindow: 'louvre', gableCladding: { material: 'brick', color: BRICK } } as never);

// Rooms -----------------------------------------------------------------------------------------------------------------------------------
const all = ['ngozi', 'emeka', 'chidi'], vault = { kind: 'vault', rise: 5 } as const, boards = { kind: 'honey-oak' } as const;
const hall = ground.room('Hall', [PORCH, K, F, BAY], { use: 'foyer', for: all, floor: { kind: 'terracotta' }, walls: { kind: 'wainscot', h: 1.1, color: CREAM, lower: '#c9d2cf' } }), wc = ground.room('Guest toilet', [F, S, BE, BAY], { use: 'powder', floor: { kind: 'terracotta' }, walls: { kind: 'wainscot', h: 1.2, color: '#e6ddc6', lower: BUS } });
const front = ground.room('Front room', [F, N, E, S], { use: 'living', for: ['ngozi'], floor: boards, walls: { kind: 'paint', color: '#dfe3da' } });
const cook = ground.room('Yellow kitchen', [W, N, F, K], { use: 'kitchen-dining', for: all, floor: { kind: 'checker', color: '#efe8d6', color2: '#6d7f8c' }, walls: { kind: 'paint', color: YELLOW } }), porch = ground.room('Back porch', [W, K, PORCH, S], { use: 'sunroom', for: ['emeka'], floor: { kind: 'terracotta' }, walls: { kind: 'shiplap', color: WHITE } });
const landing = upper.room('Landing', [PORCH, N, UP, L], { use: 'hall', for: all, floor: boards, ceiling: vault }), well = upper.room('Stair', [PORCH, L, HALL, S], { use: 'hall', floor: boards, ceiling: vault });
const sleep = upper.room('Bedroom', [UP, N, E, S], { use: 'bed-primary', for: ['ngozi', 'emeka'], floor: boards, ceiling: vault, walls: { kind: 'paint', color: '#d8dfe0' } }), niche = upper.room('Under the slope', [HALL, L, UP, S], { use: 'bed-primary', for: ['ngozi'], floor: boards, ceiling: vault, walls: { kind: 'paint', color: '#d8dfe0' } });
const cabin = upper.room('Cabin', [W, BATH, PORCH, S], { use: 'bed-kid', for: ['chidi'], floor: boards, ceiling: vault, walls: { kind: 'shiplap', color: '#dbe5e2' } }), wash = upper.room('Bathroom', [W, N, PORCH, BATH], { use: 'bath', floor: { kind: 'linoleum', color: '#9fb2b4' }, ceiling: vault, walls: { kind: 'wainscot', h: 1.1, color: '#f2ecdc', lower: '#b9cbc6' } });

// Ways: straight from the blue door to the mirror over the stove; the front room first on the right; up beside the passage; and round the back through the porch ------------
landing.open(well); sleep.open(niche);
hall.frontDoor('S', at(X), { leaf: 'single', w: 0.95, h: 2.33, head: 'arch', roundTop: true, porthole: true, color: BLUE, stoop: { material: 'brick', color: BRICK, depth: 1.15, w: 2, steps: 3 } });
hall.door(cook, at(X - 0.05), { w: 0.85 }); hall.door(front, at(Z + 1.2), { style: 'glazed' }); hall.door(wc, at(BAY - 0.47), { w: 0.68, shut: true }); cook.door(porch, at(W + 1.05), { w: 0.85, style: 'glazed' });
porch.outside('W', at(K + 0.56), { leaf: 'glazed', w: 0.85, h: 2.05, color: BLUE });
const steps = hall.stairs(upper, 'W', 0.02, 'N', { w: 0.77, going: 0.25, style: 'closed' });
landing.door(cabin, mid(), { w: 0.72 }); landing.door(wash, at(BATH - 0.53), { w: 0.74 }); landing.door(sleep, at(Z - 1.35), { w: 0.78 });

// Windows: white, with small panes ------------------------------------------------------------------------------------------------------------
hall.window('S', at(X - 1.15), { w: 0.35, h: 1.15, sill: 1, grid: 'none' }); wc.window('S', at(X + 1.15), { w: 0.35, h: 1.15, sill: 1, grid: 'none' });
const PAIR = X + 2.87, twin = { gap: 0.08 }, pair = { ...front.group('S', at(PAIR), 2, twin)[0]!, at: PAIR, w: 1.64 }; const back = { ...front.group('N', at(PAIR - 0.3), 2, twin)[0]!, at: PAIR - 0.3, w: 1.64 }; front.window('E', at(Z + 1.4));
const west = cook.window('W', at(Z - 1.15)); cook.group('N', at(X - 2), 2, { sill: 1.05, h: 1.05, gap: 0.1 });
porch.group('S', mid(), 3, { sill: 0.62, h: 1.5, gap: 0.12 }); porch.group('W', end(0.03), 2, { sill: 0.62, h: 1.5, gap: 0.06 });
cabin.dormer('S', at(X - 3.1), 1.56); sleep.dormer('S', at(PAIR), 1.56);
const small = { h: 1.05, sill: 0.75 } as const; wash.window('W', at(Z - 1.15), small); cabin.window('W', at(Z + 1.15), small); sleep.window('E', at(Z - 1.4), small); sleep.window('E', at(Z + 1.4), small);

// Hall: coats on one side only, the bench for the winter under the high end of the stair --------------------------------------------------------------------
underStairs(steps, 'E', 'bench', { id: 'winter-bench', color: BUS }); coats(hall, 'E', at(Z + 2.25), { w: 0.95, bench: false, wears: ['tweed', 'raincoat', 'overcoat', 'scarf'], pairs: ['loafers', 'wellingtons', 'plimsolls'] });
hall.hang('E', at(S - 0.02), 'on-nail', 1.4, { id: 'ticket-punch', what: 'punch' }); hall.hang('E', at(S + 0.24), 'round-mirror', 1.3, { w: 0.34, h: 0.34 }); hall.hang('E', at(S + 0.53), 'on-nail', 1.35, { id: 'toilet-key', what: 'key', text: '14' });
hall.hang('E', at(K + 0.36), 'day-block', 1.5, { text: ['Sep', '19', 'Saturday'], left: 0.3 }); hall.hang('E', at(K + 0.56), 'telephone', 1.17); hall.put('runner-rug', [X + 0.05, S - 1.15], 0, { w: 0.68, d: 2.3, pattern: 'stripe', color: '#8a3b2f' });
hall.hang('W', at(BAY - 0.5), 'framed-print', 1.25, { w: 0.42, h: 0.52, artStyle: 'city-blocks', frameColor: '#4a3526' });
// Guest toilet: Emeka's drivers know where the key hangs
wc.by('N', at(X + 1.1), 'toilet', { w: 0.37, d: 0.62 }); wc.by('E', at(BAY - 0.34), 'pedestal-sink', { w: 0.42, d: 0.24 }); wc.hang('E', at(S + 0.72), 'towel-ring-set', 0.95, { color: '#c9a24a' }); wc.hang('W', at(S + 0.32), 'coat-hooks', 1, { w: 0.34, wears: ['denim'] }); wc.hang('N', at(X + 1.26), 'line-plan', 1.5, { w: 0.64, h: 0.12, text: LINE, here: 14, color: BUS }); wc.hang('S', at(X + 0.85), 'sticker', 1.5, { text: ['Line', '14'], ink: '#b5392d' });

// Yellow kitchen: whoever stands at the stove sees the whole table in the mirror ---------------------------------------------------------------------
const FRONTS = '#f1ead9', unit = { color: FRONTS, top: 'butcher', bare: true };
cook.by('N', at(X - 4.24), 'fridge', { w: 0.62, d: 0.64, h: 1.7, color: '#e3e8dc' }); const store = cook.by('N', at(X - 3.42), 'counter-run', { w: 1, ...unit }), sink = cook.by('N', at(X - 2), 'sink-run', { w: 1.8, ...unit }), side = cook.by('N', at(X - 0.72), 'counter-run', { w: 0.72, ...unit }), stove = cook.by('N', at(X - 0.05), 'range', { w: 0.6, color: '#eef0e8' }); cook.by('N', at(X + 0.41), 'counter-run', { w: 0.3, ...unit });
cook.on(store, 'bread-bin', 0.24, 0); cook.on(store, 'kettle-and-mug', -0.24, 0); cook.on(side, 'cutting-board-set', 0.05, -0.1); cook.on(stove, 'pot-on-hob', 0.13, 0.12, { color: '#a5322c' }); cook.on(sink, 'utensil-crock', 0.78, -0.1); cook.on(sink, 'dish-rack', -0.62, 0.02);
cook.hang('N', at(X - 3.36), 'crockery-shelf', 1.42, { id: 'cake-plates', w: 0.92, color: FRONTS });
const table = cook.put('farmhouse-table', [X - 1.85, K - 0.88], 0, { w: 1.3, d: 0.74, color: '#b98a55', bare: true }); cook.by('S', at(X - 1.85), 'bench', { w: 1.25, d: 0.36, h: 0.45, color: BUS }); cook.put('driver-seat', [X - 0.86, K - 0.89], 270, { id: 'driver-seat', turn: 25 }); cook.put('ladderback-chair', [X - 2.98, K - 1.12], 104, { color: '#7a5638' });
cook.on(table, 'sugar-bowl', 0.05, 0.05, { id: 'sugar-bowl', open: true }); cook.on(table, 'coin-tray', -0.36, 0.1, { id: 'coin-tray', holds: 'egg' }); cook.on(table, 'desk-cup', 0.42, -0.12);
cook.hang('N', at(X - 0.05), 'bus-mirror', 1.62, { id: 'bus-mirror', w: 0.62, h: 0.26, tilt: 12 }); cook.hang('S', at(X - 1.75), 'bell-cord', 1.86, { id: 'bell-cord', w: 2.4, bell: 'left' }); cook.hang('S', at(X - 2.82), 'wall-clock', 1.5, { w: 0.28, h: 0.28 });
const tins = cook.hang('E', at(N + 0.95), 'plain-shelf', 1.45, { w: 0.8, on: 'iron' }); cook.on(tins, 'tin', 0.12, 0, { id: 'biscuit-tin', text: 'Biscuits' }); cook.on(tins, 'canister-trio', -0.2, 0, { w: 0.3 }); cook.hang('E', at(Z - 1.42), 'wall-calendar', 1.3); cook.by('S', at(W + 0.35), 'tall-cabinet', { w: 0.5, d: 0.38, h: 1.95, color: FRONTS });
curtains(cook, west, { short: true, color: '#f3ead2' });

// Back porch: fourteen pots on the sill for the fourteen stops ----------------------------------------------------------------------------------------
const PLANK = { h: 0.58, d: 0.28, color: WHITE, bare: true }, sill = porch.by('S', mid(), 'console-table', { w: 2.76, ...PLANK }), side2 = porch.by('W', at(S - 1.02), 'console-table', { w: 1.1, ...PLANK });
for (const [i, u] of [-1.1, -0.36, 0.36, 1.1].entries()) porch.on(sill, i === 1 ? 'seedling-tray' : 'herb-pots', u, 0, { ...(i === 1 && { id: 'fourteen-stops' }) }); porch.on(side2, 'herb-pots', -0.2, 0); porch.on(side2, 'flask', 0.4, 0, { look: 'green' });
porch.by('N', at(X - 2.02), 'washing-machine'); const soap = porch.hang('N', at(X - 2.02), 'plain-shelf', 1.35, { w: 0.62, on: 'wood' }); porch.on(soap, 'canister-trio', 0, 0, { w: 0.3 });
porch.hang('E', at(S - 1.35), 'line-plan', 1.8, { w: 1.4, h: 0.2, text: LINE, here: 14, color: BUS }); porch.hang('E', at(S - 0.98), 'coat-hooks', 0.7, { w: 0.75, wears: ['raincoat', 'cap', 'fleece'] }); porch.by('E', at(S - 0.98), 'shoe-line', { w: 0.75, pairs: ['wellingtons', 'boots', 'wellingtons'] });
porch.put('wood-stool', [X - 3.1, S - 0.95], 0, { h: 0.5 });

// Front room: the bank, the ring, the fire -----------------------------------------------------------------------------------------------------------------
const bank = front.put('writing-desk', [X + 2.2, S - 1.05], 90, { w: 1.1, d: 0.7, color: '#7d5a3c', bare: true }); front.put('windsor-chair', [X + 1.28, S - 1.12], 112, { id: 'two-chairs', color: '#5b4030' }); front.put('windsor-chair', [X + 3.06, S - 1.12], 246, { color: '#5b4030' }); // the second one stands ready, turned to the door
front.on(bank, 'line-book', 0, 0.02, { id: 'ledger' }); front.on(bank, 'stamps', 0.42, 0.1, { id: 'three-stamps' }); front.on(bank, 'desk-lamp', -0.42, -0.1);
fireplace(front, 'E', at(Z), { style: 'painted-brick', w: 1.3, stack: 'outside' }); for (const [z, type, extra] of [[Z - 0.42, 'picture-stand', { w: 0.4 }], [Z + 0.02, 'table-clock', {}], [Z + 0.42, 'tin-cups', { n: 2 }]] as const) front.put(type, [E - 0.6, z], 270, { y: 1.325, ...extra }); front.by('W', at(N + 1.2), 'loveseat', { color: '#7f8f86' }); front.put('club-chair', [X + 2.4, N + 0.55], 0, { h: 0.76, color: '#9a5b3f' });
front.by('E', at(Z - 1.75), 'tall-cabinet', { id: 'television-cupboard', w: 0.95, h: 1.55, color: '#6d4c35' }); front.put('area-rug', [X + 2.2, Z - 0.85], 0, { id: 'wrestling-rug', w: 1.6, d: 2.45, color: '#6e1f23' });
const china = front.by('W', at(Z + 0.12), 'sideboard', { w: 1.05, h: 0.95, d: 0.42, color: '#7d5a3c', bare: true }); companionCore(front, china, { id: 'companion-core', side: -0.2 }); front.on(china, 'picture-stand', 0.25, 0.02);
const box = front.by('E', at(Z + 1.4), 'low-bookshelf', { w: 0.9, color: '#6d4c35', bare: true }); front.on(box, 'tin', -0.2, 0, { id: 'deed-box', shape: 'square', text: 'Credit union', w: 0.34, h: 0.2, d: 0.24 }); front.on(box, 'jade-plant', 0.28, 0);
const by = front.by('W', at(Z - 0.7), 'side-table', { w: 0.42, d: 0.42 }); front.on(by, 'table-lamp', 0, -0.04, { h: 0.46 }); for (const [z, art] of [[N + 0.9, 'landscape'], [N + 1.6, 'botanical-branch']] as const) front.hang('W', at(z), 'framed-print', 1.3, { w: 0.46, h: 0.58, artStyle: art, frameColor: '#6d4c35' });
front.hang('W', end(0.06), 'certificates', 1.3, { w: 0.42, h: 0.34, n: 1, text: ['Pellam Green\nCredit union'] }); front.by('S', at(pair.at), 'low-radiator', { w: 1.3 });
curtains(front, pair, { color: '#b7a77f' }); front.by('S', at(pair.at), 'cafe-curtain', { w: 1.58, y: 0.84, h: 0.8, color: '#f7f4ec' }); curtains(front, back, { short: true, color: '#f7f4ec' });

// Stair and landing: thirteen treads, the cord beside them -----------------------------------------------------------------------------------------------
for (const [z, y, art] of [[S - 0.75, 0.35, 'seascape'], [S - 1.5, 0.75, 'sun-study'], [S - 2.2, 1.15, 'mountains']] as const) well.hang('W', at(z), 'framed-print', y, { w: 0.34, h: 0.42, artStyle: art, frameColor: '#4a3526' });
well.hang('E', at(S - 1.6), 'wall-sconce', 1.5); landing.by('N', at(X - 0.8), 'chest', { id: 'bedding-chest', w: 0.94, color: '#7a5638' }); landing.hang('E', at(Z - 0.55), 'wall-sconce', 1.6); landing.by('E', at(Z - 2.12), 'low-bookshelf', { w: 0.64, h: 0.75, bare: true }); landing.hang('W', at(Z - 0.75), 'bell-cord', 2.1, { w: 1.8, bell: 'none' });
well.hang('E', at(L + 0.55), 'child-drawings', 0.95, { w: 0.8, h: 0.55, names: ['bus', 'cat', 'sun'] }); well.hang('W', at(L + 0.72), 'bell-cord', 1.95, { w: 1.3, bell: 'none' }); landing.put('runner-rug', [X - 0.35, Z - 0.95], 0, { w: 0.75, d: 1.9, pattern: 'stripe', color: '#5b7a86' }); landing.put('flower-pots', [X - 0.02, N + 0.33], 0, { w: 0.5 }); landing.hang('E', at(Z - 0.12), 'framed-print', 1.25, { w: 0.4, h: 0.5, artStyle: 'paper-cut', frameColor: '#4a3526' });

// Bedroom ----------------------------------------------------------------------------------------------------------------------------------------
bed(sleep, 'E', at(Z), 'sleigh-bed', { w: 1.62, d: 2.1, h: 0.95, tables: 2, table: 'bedside-table', color: '#8a6a4c', quilt: 'check', rug: { type: 'patterned-rug', pattern: 'stripe', color: '#8aa0a8' } }); sleep.hang('E', at(Z), 'wall-art', 1.35, { w: 0.74, h: 0.5, artStyle: 'landscape', frameColor: '#6d4c35' }); sleep.put('slipper-chair', [X + 2.0, S - 0.75], 145, { color: '#c07a5a' });
const lampSill = sleep.by('S', at(PAIR), 'console-table', { w: 0.95, h: 0.82, d: 0.24, color: WHITE, bare: true }); sleep.on(lampSill, 'carriage-lamp', 0.25, 0, { id: 'dormer-lamp' }); sleep.on(lampSill, 'tin-cups', -0.25, 0, { n: 1 }); const chest = sleep.by('N', at(X + 2.5), 'dresser', { w: 1.2, h: 0.66, d: 0.46, color: '#7a5638', bare: true }); sleep.on(chest, 'dresser-set', -0.2, 0);
niche.by('W', at(L + 0.42), 'armoire', { w: 0.64, h: 1.95, d: 0.58, color: '#7a5638' }); niche.by('W', at(L + 1.08), 'armoire', { w: 0.64, h: 1.8, d: 0.58, color: '#d7d2c2' }); niche.by('W', at(S - 0.55), 'chest-of-drawers', { w: 0.8, h: 0.7, d: 0.45, color: '#7a5638' }); niche.hang('N', end(0.12), 'wall-sconce', 1.7);

// Cabin: he lies under his tickets and looks along the lane --------------------------------------------------------------------------------------------------
cabin.put('single-bed', [W + 1.05, S - 0.56], 90, { w: 0.94, d: 1.94, h: 0.7, color: '#b98a55' }); const work = desk(cabin, 'W', at(Z + 1.15), { w: 0.9, d: 0.5, set: 'school', chair: 'bentwood-chair', lamp: '' }); cabin.on(work.desk, 'carriage-lamp', 0.32, -0.12, { id: 'railway-lamp', color: '#a5322c' }); const drawers = cabin.by('N', at(X - 3.45), 'chest-of-drawers', { w: 0.8, h: 0.95, d: 0.45, color: '#8fa7ad', bare: true }); cabin.on(drawers, 'toy-vehicle', 0.1, 0, { n: 3 });
for (const [x, w, id] of [[X - 4.22, 0.66, 'ticket-ceiling'], [X - 2, 0.58, '']] as const) cabin.over([x, S - 0.48], 'ticket-ceiling', { rot: 180, y: 0.885, w, h: 1.1, d: 0.8, ...(id ? { id } : { free: 0 }) });
cabin.hang('E', at(Z + 1.3), 'child-drawings', 1.05, { w: 0.9, h: 0.6, names: ['bus', 'sun', 'cat'] }); cabin.hang('E', at(Z + 1.2), 'bell-cord', 1.8, { w: 1.4, bell: 'right' }); cabin.by('E', at(S - 1.6), 'toy-box', { w: 0.7, d: 0.4, color: BLUE }); cabin.put('patterned-rug', [X - 3.1, Z + 1.15], 0, { w: 1.2, d: 0.9, pattern: 'stripe', color: BUS });
// Bathroom: the tub ends at the window with the top of the chapel in it
wash.by('S', at(W + 0.95), 'clawfoot-tub', { w: 1.62, d: 0.74, h: 0.62 }); wash.by('W', at(Z - 2.24), 'toilet'); wash.by('E', at(Z - 2.05), 'pedestal-sink', { w: 0.5, d: 0.4, h: 0.88, mirror: false }); wash.hang('E', at(Z - 2), 'round-mirror', 1.15, { w: 0.42, h: 0.42 });
wash.by('W', at(Z - 1.15), 'cafe-curtain', { w: 0.7, y: 0.79, h: 0.56, color: '#e8efec' }); wash.hang('S', at(X - 2.35), 'framed-print', 1.25, { w: 0.4, h: 0.5, artStyle: 'tidal-lines', frameColor: '#6d4c35' }); wash.put('bath-mat', [W + 1.1, Z - 1.65], 0, { w: 0.75, d: 0.42, color: '#b9cbc6' }); const low = wash.hang('N', at(X - 3.3), 'plain-shelf', 0.4, { w: 1, d: 0.2, h: 0.16, on: 'wood' }); wash.on(low, 'tin-cups', -0.2, 0, { n: 3 }); wash.hang('W', at(Z - 2.24), 'towel-rail', 0.9, { w: 0.5, color: '#c9a24a' }); wash.by('N', at(X - 2.4), 'laundry-hamper', { h: 0.55 });

// Outside: the way in, and the last stop with its tomatoes beside it --------------------------------------------------------------------------------------
const g = garden(h), PICKETS = { style: 'picket', h: 0.85, color: WHITE };
g.way({ w: 1.3, surface: 'brick', color: BRICK });
g.fence([[-11.9, 13.7], [3.1, 13.7], [3.1, 11.2], [9.7, 11.2], [9.7, 13.7], [11.9, 13.7]], { ...PICKETS, gates: [[X, 13.7]], gate: 1.3 });
h.site.push(part({ type: 'gate', at: [X, 13.7], kind: 'picket', w: 1.24, h: 0.9, ajar: 70, color: WHITE, posts: 'wood', postColor: WHITE }), part({ type: 'bus-shelter', at: [7.3, 12.5], style: 'brick', bench: false, lamp: true }));
h.site.push(part({ type: 'crop-rows', at: [7.3, 12.2], w: 2.9, y: GREEN + 0.03, box: 0.26, crops: ['tomatoes'] }));
g.put('garden-bench', [4.35, 12.55], 0, { w: 1.6, id: 'green-bench' });
g.put('shrub', [X - 1.75, BAY + 0.95], 0, { form: 'hydrangea', r: 0.55, h: 0.95, color: '#c77f95', id: 'hydrangeas' }); g.put('shrub', [X + 1.75, BAY + 0.95], 0, { form: 'hydrangea', r: 0.55, h: 0.95, color: '#6f86c4' });
g.border([[-11.5, 13.3], [X - 0.95, 13.3]], 0.8, { mix: 'cottage' }); g.border([[PORCH - 0.35, S + 0.35], [W + 0.1, S + 0.35]], 0.6, { mix: 'cottage' }); g.border([[E - 0.1, S + 0.35], [BE + 0.5, S + 0.35]], 0.6, { mix: 'cottage' });
g.path([[X - 0.7, 9.1], [-3.4, 8.3], [-6, 5.6]], { w: 0.7, surface: 'stepping' }); g.tree('apple', [-9.2, 9.4], 3.9); g.put('child-bicycle', [-1.9, 7.2], 70, { trainers: false, color: '#b5392d' });

// The evening side: a patio at the porch door, a brick step up to the rows, the gate to the field -----------------------------------------------------------------
g.terrace([-8.3, 1.6, W - 0.25, 5.4], { surface: 'brick', color: BRICK }); g.path([[-8.3, 3.4], [-11.9, 3.4]], { w: 0.9, surface: 'brick', color: BRICK });
g.put('bistro-table', [-6.7, 3.9], 0, { w: 0.7, d: 0.7 }); g.put('tin-cups', [-6.56, 3.98], 20, { n: 2, y: 0.412 }); g.put('open-book', [-6.84, 3.82], 60, { w: 0.3, d: 0.22, y: 0.412 }); g.put('bentwood-chair', [-7.35, 3.75], 80); g.put('bentwood-chair', [-6.45, 4.6], 195);
g.put('crates', [-4.6, 5.1], 0, { id: 'patio-crates', with: 'apples', n: 2, w: 0.9 }); h.site.push(part({ type: 'crop-rows', at: [-5.45, 1.98], w: 1.5, y: PATIO, box: 0.26, crops: ['tomatoes'] }));
g.put('sign', [W - 0.24, Z - 0.2], 270, { y: -0.4, w: 0.44, h: 0.5, look: 'slate', text: 'Beans 41\nRed 263\nGone 6' }); g.put('door-camera', [W - 0.3, K + 1.08], 270, { y: 0.25 }); g.put('sign', [-11.93, 3.4], 90, { y: -1.2, w: 0.3, h: 0.2, look: 'board', text: 'A camera counts\nthe tomatoes' });
g.steps([-6.9, 1.35], 'N', 1, { w: 1.1, surface: 'brick', color: BRICK });
h.site.push(part({ type: 'crop-rows', at: [-8.2, -3.9], w: 4.6, crops: ['beans', 'tomatoes'] }), part({ type: 'crop-rows', at: [-8.2, -1.3], w: 4.6, crops: ['tomatoes', 'leeks', 'lettuce'] }), part({ type: 'rain-tank', at: [W - 0.65, N + 0.3], style: 'butt' }), part({ type: 'gate', at: [-12, 3.4], rot: 90, kind: 'picket', w: 1.1, ajar: 0, color: BUS, posts: 'wood' }));
g.put('cold-frame', [-5.12, -3.85], 0, { w: 1.15, d: 0.85 }); g.put('watering-can', [W - 1.15, N + 0.75], 40);

// The bank: pear tree, bench, and the shed at the end of the path; wood for the fire on the north wall, the washing on the east side ---------------------------------
g.path([[-5.1, 0.6], [-4.8, -2.3], [-3, -5.6], [2.5, -7.4], [8, -9.2]], { w: 0.8, surface: 'gravel' });
g.tree('pear', [-1.6, -9.6], 5.2); g.put('garden-bench', [-1.4, -8], 0, { w: 1.5 }); g.put('garden-shed', [8.4, -11], 0, { roof: 'pitched' }); g.put('compost-bin', [5.6, -11.6], 0); g.put('washing-line', [8.6, -1.2], 90, { washing: ['sheet', 'pillowcase', 'tee', 'socks', 'cloth'] }); g.put('laundry-basket', [7.9, 0.4], 70, { w: 0.5 });
g.put('log-store', [X + 0.18, N - 0.55], 180, { w: 1.5 }); g.bins([E + 0.6, 0.2], 2, 90, { screen: false }); g.path([[X + 0.7, 9.1], [5.9, 8], [7.4, 4], [7.6, 0.4]], { w: 0.7, surface: 'stepping' });
g.hedge([[-11.7, -13.72], [11.7, -13.72]], 1.3, 0.56);

// Pellam Green beyond the lane, and the fourteen, which waits here until ten past -----------------------------------------------------------------------------------
h.site.push({ type: 'pond', at: [-9, 34], w: 13, d: 7 } as never, part({ type: 'birds', at: [-4, 29.5], kind: 'duck', n: 5, w: 4, d: 2 }), part({ type: 'lorry', at: [14.6, 16.9], rot: 90, body: 'bus', d: 6, h: 2.7, color: BUS } as never), { type: 'garden-bench', at: [-2.5, 27.5], rot: 160 } as never, { type: 'street-lamp', at: [10.6, 14.35] } as never);
for (const [x, z, high] of [[-20, 28, 12], [-1, 41, 11], [13, 30, 12.5], [24, 36, 11], [18, 5.5, 10], [21, -5, 11]] as const) g.tree('linden', [x, z], high);
export const cutestarter = h.done();
