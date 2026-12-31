// Writes the public copies of the homes: node scripts/build-homes.mjs (Node 24, or --experimental-strip-types before that). They carry no credits and no filed titles, only the display name.
import './help.mjs';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { adaptHome } from './lived-in.mjs';
import { reviseHouse } from './house-revisions.mjs';
import { factsOf, readDesigns, stopsOf } from './designs.mjs';

const root = join(import.meta.dirname, '..', '..'), out = join(import.meta.dirname, '..', 'public', 'homes'), { displayName } = await import(join(root, 'assets', 'home-names.ts')), { unitOf } = await import(join(root, 'scripts', 'apartment-unit.mts'));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), fail = (id, what) => { throw new Error(`${id}: ${what} has changed. See whether a visitor can walk everywhere now, and correct or drop the entry in PASSAGES.`); };
/** Moves a window along its wall or changes its size: named by storey, side, place and width. */
const pane = (spec, storey, side, at, w, change) => Object.assign(spec.levels.find((l) => l.id === storey)?.openings.find((o) => o.type === 'window' && o.side === side && same([o.at, o.w], [at, w])) ?? fail(spec.id, `its ${side} window at ${at} on ${storey}`), change);
/** Homes where a visitor could not walk into every room, or where a window is behind something large that has no other place. Each step names what it expects to find, so that a home laid out anew is not bent as well. */
const PASSAGES = {
  // Showers that stood across the bathroom's only window.
  'corner-penthouse'(spec) { pane(spec, 'l3', 'N', 1.25, 0.7, { at: 0.84, w: 0.55 }); },
  modernhouse1(spec) { pane(spec, 'l2', 'W', -7.3, 0.7, { at: -6.65, w: 0.4 }); },
  neweco(spec) { pane(spec, 'l3', 'N', 3, 0.8, { at: 2.53, w: 0.7 }); },
  'bghouse-olcia'(spec) {
    pane(spec, 'l1', 'N', 1.75, 0.6, { at: 1.38, w: 0.42 });
    // The car stood across a drive that is shorter than it is, against the porch.
    const car = spec.site.findIndex((i) => i.type === 'car' && same(i.at, [-3.1, 6.9]));
    if (car < 0) fail(spec.id, 'its drive');
    spec.site.splice(car, 1);
  },
  'garden-flat'(spec) { pane(spec, 'l1', 'N', -1.55, 0.6, { at: -1.8 }); },
  'two-bed-flat'(spec) { pane(spec, 'l2', 'N', 2.25, 0.6, { at: 2.66, w: 0.36 }); },
  'studio-loft'(spec) { pane(spec, 'l1', 'W', 0.3, 0.7, { at: -0.1 }); },
  // The same in the canopy bath, and the kitchen's corner window was behind the fridge: it is above it now.
  payorote(spec) {
    pane(spec, 'l3', 'N', -2.6, 0.7, { at: -2.3, w: 0.38 });
    pane(spec, 'l2', 'S', 4.95, 0.45, { sill: 1.85, h: 0.6 });
  },
  // The chimney stood before the bathroom's window.
  cutestarter(spec) { pane(spec, 'l1', 'N', 5.95, 0.7, { at: 6.42, w: 0.55 }); },
  // The fridge stood before the first of three windows, whose sill was the lower one.
  asymmetry(spec) { pane(spec, 'l2', 'N', -5, 0.65, { sill: 1.98, h: 0.5 }); },
  // The hood reached over the end of the window, and in the bedroom pendants hung down onto the lamps of the nightstands.
  epiphany(spec) {
    pane(spec, 'l1', 'N', 3.1, 2.4, { at: 2.8, w: 1.8 });
    const bedroom = spec.levels.find((l) => l.id === 'l1').rooms.find((r) => r.name === 'Bedroom');
    if (bedroom?.fixtures?.pendants !== 2) fail(spec.id, 'its bedroom');
    bedroom.fixtures.pendants = 0;
  },
  bgfamily(spec) { pane(spec, 'l1', 'N', 3.2, 1.6, { at: 3.05, w: 1.4 }); },
  // A shelf hung half across the window over the sink.
  cocoon(spec) { pane(spec, 'l1', 'N', -0.6, 1.4, { at: -0.35, w: 0.9 }); },
  // The climbing frame stood under the big tree, a step from the dining room's window.
  onestory(spec) {
    const frame = spec.site.find((i) => i.type === 'monkeybars' && same(i.at, [8.8, -10.2]));
    if (!frame) fail(spec.id, 'its garden');
    frame.at = [6.4, -12.8];
  },
  // The opening over the stair from below closed the only way between the living room and the rest of the floor.
  palnknoll(spec) {
    const level = spec.levels.find((l) => l.id === 'l1'), stair = level.stairs.find((s) => same(s.at, [2.2, -0.9])), rail = level.balustrades.findIndex((b) => same([b.from, b.to], [[1.5, -3.6], [1.5, -1]]));
    if (!stair || rail < 0) fail(spec.id, 'its entry level');
    stair.at = [2.85, -0.9];
    level.balustrades.splice(rail, 1);
    // The three small windows over the sink were behind a cupboard and the hood; they lie between the worktop and the cupboard.
    for (const [at, to] of [[3.55, 3.36], [4.25, 3.9], [4.95, 4.44]]) pane(spec, 'l1', 'N', at, 0.5, { at: to, w: 0.42, sill: 1, h: 0.28 });
  },
  // The bath's door opened onto the stairwell.
  lakecabin(spec) {
    const { partitions } = spec.levels.find((l) => l.id === 'l2'), at = (...ends) => partitions.find((p) => same([p.from, p.to], ends)), hall = at([-2, 0.9], [1, 0.9]), well = at([1, 0.9], [1, 3]);
    if (!hall || !well || hall.door || !well.door) fail(spec.id, 'its upper floor');
    Object.assign(hall, { door: 2.5, doorW: 0.8, doorStyle: 'single' });
    well.door = null;
    // The bathroom's window was behind its shower.
    pane(spec, 'l1', 'S', 2.1, 0.6, { at: 0.82, w: 0.45 });
  },
  // The opening over the stair left no way past it to the window end of the landing.
  aurora(spec) {
    const [stair] = [spec.levels.find((l) => l.id === 'l1').stairs].flat();
    if (!same([stair?.at, stair?.w], [[-2.25, 1.6], 1.2])) fail(spec.id, 'its entry level');
    Object.assign(stair, { at: [-2.47, 1.6], w: 0.9 });
  },
  // The cloak lobby, and the powder room behind it, had no door at all.
  palms(spec) {
    const { partitions, rooms } = spec.levels.find((l) => l.id === 'l1'), wall = partitions.find((p) => same([p.from, p.to], [[-4.8, 3.4], [-4.8, 8.8]])), hook = rooms.find((r) => r.name === 'Cloak Lobby')?.items.find((i) => i.type === 'robe-hook'), study = rooms.find((r) => r.name === 'Stair Study');
    const picture = study?.items.findIndex((i) => i.type === 'wall-art' && same(i.at, [-4.717, 5.15])) ?? -1;
    if (!wall || wall.door || !hook || picture < 0) fail(spec.id, 'its entry level');
    Object.assign(wall, { door: 2.05, doorW: 0.8 });
    hook.at = [-4.873, 4.5];
    study.items.splice(picture, 1);
  },
  // The bed stood across the door.
  'walkup-duplex'(spec) {
    const wall = spec.levels.find((l) => l.id === 'l3').partitions.find((p) => same([p.from, p.to], [[-3.4, -1.5], [2.9, -1.5]]));
    if (!same(wall?.doors?.[0], { at: 2, w: 0.85 })) fail(spec.id, 'its top floor');
    wall.doors[0] = { at: 0.42, w: 0.7 };
    // The family bathroom's window was behind its shower.
    pane(spec, 'l3', 'S', 0.8, 0.7, { at: 1.26, w: 0.6 });
  },
};
/** Homes whose tour tells of a piece as the house file does not have it. An entry names each piece by storey, kind and place, says what is different about it, and may list more beside it; a new kind takes its place whole. */
const TOLD = {
  // Last summer's rowboat films, and Malia's drawing for the narrow frame.
  flowerycottage(piece) {
    piece('l1', 'tv-stand', [-2.72, 1.9], { picture: 'rowboat' });
    piece('l1', 'easel', [8.5, 4.9], { picture: 'fern' });
  },
  // The terrace camera caught a fox at the planters.
  'garden-flat'(piece) { piece('l1', 'tv-stand', [5, 0.16], { picture: 'fox' }); },
  // Valeria's canvas grows in a time-lapse, at its blue wash.
  payorote(piece) { piece('l2', 'wall-tv', [1.4, 1.31], { picture: 'canvas' }); },
  // John's film of the lake. Steve is sixteen and has long outgrown the rocking horse.
  seraphine(piece) {
    piece('l1', 'tv-stand', [-10.1, 4.5], { picture: 'lake' });
    piece('l2', 'rocking-horse', [8.474, 2.835], { type: 'skateboard', at: [7.35, 5.3], rot: 180 });
  },
  // The family watches its greenhouse take shape.
  vanilla(piece) { piece('l1', 'wall-tv', [5.4, -2.96], { picture: 'greenhouse' }); },
  // Mateo has finished his dragon. The chair by the window has room for legs.
  cocoon(piece) {
    piece('l2', 'easel', [-2.173, 0.958], { picture: 'dragon' });
    piece('l2', 'lounge-chair', [4.4, 3.5], { at: [5.3, 3.4], rot: 270 });
    piece('l1', 'cafe-curtain', [-0.926, -4.916], { at: [-0.5, -4.916], w: 0.8 });
  },
  // An old record and headphones lie on the couch, beside its cushions.
  asymmetry(piece) { piece('l2', 'cushion-set', [3.65, -5.05], { at: [4.2, -5.05], w: 0.9 }); },
  // Plants stand along the outer wall and leave the way to the doors free.
  aurora(piece) {
    piece('l2', 'monstera', [5.68, -2.068], { at: [5.75, -3.0] });
    piece('l2', 'zz-plant', [3.601, -1.839], { at: [3.0, -3.12], rot: 0 });
    piece('l2', 'plant-stand', [1.635, -1.692], { at: [4.0, -3.15], rot: 0 });
    // The laundry's cupboard stands beside the machines, out of its window.
    piece('l1', 'pantry', [-5.985, -3.47], { at: [-7.79, -1.62], rot: 90 });
  },
  // No bedside lamp stands between a sink and a hob.
  modernhouse1(piece) { piece('l1', 'tripod-table-lamp', [5.595, -3.04], { type: 'flower-jug', at: [5.86, -2.8], y: 0.945 }); },
  // The picture hangs above the tiles behind the worktop.
  'modernhome-nora'(piece) { piece('l1', 'wall-art', [-1.865, 0.078], { at: [-3.71, 0.48], rot: 90, y: 1.78 }); },
  // The robe hangs midway between the washstand and the shower.
  'corner-penthouse'(piece) { piece('l3', 'robe-hook', [-2.373, -6.86], { at: [-2.373, -6.98] }); },
  'studio-loft'(piece) { piece('l1', 'tripod-table-lamp', [-3.576, 0.273], { type: 'flower-jug', at: [-3.7, 0.55], y: 0.9 }); },
  // Her house painting is still on the easel.
  lakecabin(piece) { piece('l1', 'easel', [8, 2.45], { picture: 'house' }); },
  // A sleeve wiped Thursday off the family's week.
  'familyhouse-nora'(piece) {
    piece('l1', 'whiteboard', [5.2, -5.9], { picture: 'week', w: 0.9, color: '#f3f4f2' });
    piece('l1', 'bird-of-paradise', [2.25, 1.55], { at: [0.27, 2.74] });
    // The pantry is the family's store cupboard.
    piece('l1', 'cube-storage', [0.245, -4.2], { type: 'steel-shelving', at: [0.245, -4.75], rot: 90, w: 1.2, h: 2, color: '#7a5a3a', load: ['jars', 'tins', 'jars', 'boxes'] });
  },
  // Hannah works at this table all through her chapter.
  familyhome(piece) { piece('l1', 'trestle-table', [3, 2.2], { laid: false }); },
  // Willem sorts receipts and letters here.
  onestory(piece) { piece('l1', 'pedestal-dining-table', [4.9, -6.1], { laid: false }); },
  // Ruth lays label and spec sheet side by side.
  sunnyhome(piece) {
    piece('l1', 'trestle-table', [-4.3, -2.75], { laid: false });
    piece('l1', 'wall-art', [5.422, -2.6], { at: [5.422, -3.05] });
    piece('l1', 'wall-art', [5.412, 2.655], { type: 'range-hood', at: [5.17, 2.7], rot: 270, w: 0.7, y: 1.55, color: '#1c1c1c' });
  },
  // Selam counts the coots on the pond. The arc lamp reaches over the den's sofa.
  mirage(piece) {
    piece('l4', 'telescope', [4.9, 0.5], { at: [4.63, 0.54], rot: 0, h: 1.9, tilt: 30 });
    piece('l2', 'arc-floor-lamp', [-9.026, 0.125], { at: [-9.4, -4.35], rot: 270 });
  },
  // Emi keeps office hours at this desk.
  riverbend(piece) { piece('l2', 'writing-desk', [-4.5, 3], {}, { type: 'task-chair', at: [-3.95, 3], rot: 270 }); },
  // Children crawl into the tent from the room.
  starter18k(piece) { piece('l1', 'play-tent', [3, 5.2], { at: [2.95, 5.1], rot: 155 }); },
  // Long curtains hung down onto worktops and beside a hob: these windows have short ones, as the others in their kitchens.
  bgfamily(piece) {
    // Both washstands and their mirrors stand clear of the window.
    piece('l2', 'vanity-sink', [-6.2, -2.35], { at: [-6.2, -2.04], w: 0.8 });
    piece('l2', 'vanity-sink', [-6.2, -1.4], { at: [-6.2, -1.2], w: 0.8 });
    piece('l1', 'curtains', [3.2, -3.88], { type: 'cafe-curtain', at: [3.05, -3.916], w: 1.6, h: 0.955, y: 0.695, color: '#e1cdb3' });
    piece('l1', 'curtains', [1.45, -3.88], { type: 'cafe-curtain', at: [1.45, -3.916], w: 1, h: 0.955, y: 0.645, color: '#e1cdb3' });
  },
  cutestarter(piece) { piece('l1', 'curtains', [-4.88, -2.35], { type: 'cafe-curtain', at: [-4.916, -2.35], rot: 90, w: 1.2, h: 0.955, y: 0.645, color: '#e9dece' }); },
  // Each side of the bed has its lamp between the headboard and the window or the pictures.
  neweco(piece) {
    piece('l3', 'wall-sconce', [-2.917, 3.4], { at: [-2.917, 3.55] });
    piece('l3', 'wall-sconce', [-2.917, 5.68], { at: [-2.917, 5.53] });
    piece('l3', 'gallery-wall', [-2.912, 6.128], { at: [-2.912, 6.3], w: 1.1 });
  },
  // Beside the lamp there is room for what the family sets down here.
  gardennook(piece) { piece('l1', 'table-lamp', [7.35, -5.85], { at: [7.2, -5.98] }); },
  // Tamsin paints at the window; the chest goes into the corner behind her. The kitchen's lamp stands in the corner, away from the hob.
  'two-bed-flat'(piece) {
    piece('l2', 'table-lamp', [2.71, 3.41], { at: [2.7, 4.0] });
    piece('l2', 'kettle-and-mug', [2.76, 3.758], { at: [2.76, 3.45] });
    piece('l2', 'easel', [-2.442, -4.617], { at: [-1.32, -4.42], rot: 25 });
    piece('l2', 'chest', [-1.615, -4.665], { at: [-2.385, -4.665] });
  },
  // The family meets at a long table.
  'walkup-duplex'(piece) {
    const chair = (at, rot) => ({ type: 'shell-chair', at, rot, color: '#70757d' });
    piece('l2', 'oval-dining-table', [1.5, -2.3], { type: 'trestle-table', at: [1.4, -2.3], rot: 90, w: 2, d: 0.85, color: '#2b2320' });
    piece('l2', 'shell-chair', [0.946, -2.3], { at: [0.77, -2.75] }, chair([0.77, -1.85], 90));
    piece('l2', 'shell-chair', [2.053, -2.3], { at: [2.03, -2.75] }, chair([2.03, -1.85], 270));
    piece('l2', 'flatweave-rug', [1.5, -2.3], { at: [1.4, -2.3], w: 2.8 });
    for (const over of ['pendant-lamp', 'ceramic-bowl']) piece('l2', over, [1.5, -2.3], { at: [1.4, -2.3] });
  },
  // Dinner stands before the powder room's door.
  palnknoll(_, spec) {
    const wall = spec.levels.find((l) => l.id === 'l1').partitions.find((p) => same([p.from, p.to], [[7, -3.9], [8.5, -3.9]]));
    if (wall?.door !== 0.75) lost(spec.id, 'the powder room\'s door');
    wall.doorShut = true;
  },
};
/** What stands in rooms that the house file leaves bare or all but bare, such as the neighbours' flats and shops of an apartment building: stage/rooms/<home>.json, lists of things by `<level>/<room name>`. */
const furnish = (spec) => {
  const file = join(import.meta.dirname, '..', 'stage', 'rooms', `${spec.id}.json`);
  for (const [where, items] of Object.entries(existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {})) {
    const [level, name] = where.split('/'), room = spec.levels.find((l) => l.id === level)?.rooms.find((r) => r.name === name);
    if (!room) throw new Error(`${spec.id}: stage/rooms names a room "${where}" that is not there.`);
    room.items = [...room.items ?? [], ...items];
  }
};
const lost = (id, what) => { throw new Error(`${id}: ${what} is not where it was. See what its tour tells of it, and correct or drop the entry in TOLD.`); };
const pieceOf = (spec) => (storey, type, at, change, ...more) => {
  const listed = (i) => i.type === type && same(i.at, at), { items } = spec.levels.find((l) => l.id === storey)?.rooms.find((r) => r.items?.some(listed)) ?? lost(spec.id, `the ${type} at ${at}`), i = items.findIndex(listed);
  items[i] = change.type ? change : { ...items[i], ...change };
  items.push(...more);
};
/** What the stories bring along, by stop: webgpu/stage/<place>.json, without the words that only the makers of the things need. */
function stageOf(id) {
  const file = join(import.meta.dirname, '..', 'stage', `${id}.json`);
  if (!existsSync(file)) return [];
  return Object.entries(JSON.parse(readFileSync(file, 'utf8')).stops).filter(([, stop]) => stop.set?.length).map(([beat, { at, set }]) => ({ id: beat, at, set: set.map(({ thing, on, n, color, w, d }) => ({ thing, ...(on && { on }), ...(n !== undefined && { n }), ...(color && { color }), ...(w && { w }), ...(d && { d }) })) }));
}
/** The Core arrives in every home alike: a parcel at the door, and then its box and what was in it beside the Core. */
const ARRIVAL = [
  { id: 'ftue-delivery', at: 'front-door', set: [{ thing: 'parcel' }], passing: true },
  { id: 'ftue-unbox', at: 'core', set: [{ thing: 'core-kit' }, { thing: 'core-carton' }], passing: true },
];

/** Where one stands in each room, by home; see aim-rooms.mjs. */
const spots = join(import.meta.dirname, 'landings.json'), landings = existsSync(spots) ? JSON.parse(readFileSync(spots, 'utf8')) : {};

/** Marks what in an apartment building is not the family's: `whose` is `shared` for the stairs and lobbies everybody uses, and `others` for the neighbours' flats and the shops. */
function shareOut(spec) {
  const { apartment, rooms } = unitOf(spec);
  if (apartment) for (const level of spec.levels) for (const room of level.rooms) if (!rooms.has(`${level.id}/${room.name}`)) room.whose = room.program === 'hall' || /\b(landing|stair|hall|lobby|common)\b/i.test(room.name) ? 'shared' : 'others';
}

// Homes with a design of their own come from it alone: none of the corrections above are for them.
const designs = await readDesigns();
writeFileSync(join(import.meta.dirname, '..', 'site', 'data', 'designs.json'), `${JSON.stringify(Object.fromEntries([...designs].map(([id, d]) => [id, factsOf(d)])), null, 1)}\n`);
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const homes = [];
const write = (spec) => {
  if (landings[spec.id]) spec.landings = landings[spec.id];
  writeFileSync(join(out, `${spec.id}.json`), JSON.stringify(spec));
  homes.push({ id: spec.id, name: spec.name, storeys: spec.levels.length, rooms: spec.levels.reduce((n, l) => n + (l.rooms?.length ?? 0), 0) });
};
/** The same home from its design, with the things of those stories that still have their place in it. */
function writeDesign({ id, spec: { author: _author, ...spec } }) {
  const { kept, lost } = stopsOf(id, spec), stays = new Set(kept.map(([beat]) => beat));
  if (lost.length > 0) console.log(`${id}: ${lost.length} stops of its stories have lost what they showed in the old home and are left out: ${lost.join(', ')}. node scripts/adopt-design.mjs ${id} clears them away.`);
  // A design may say itself what in a building is not the family's.
  if (!spec.levels.some((l) => l.rooms.some((r) => r.whose))) shareOut(spec);
  write({ ...spec, stage: [...ARRIVAL, ...stageOf(id).filter((s) => stays.has(s.id))] });
}
for (const file of readdirSync(join(root, 'content', 'houses')).sort()) {
  if (!file.endsWith('.json') || file.endsWith('.plan.json') || file === 'index.json') continue;
  const design = designs.get(file.replace(/\.json$/, ''));
  if (design) { writeDesign(design); designs.delete(design.id); continue; }
  const { author: _author, source: _source, $schema: _schema, fixture: _fixture, ...spec } = JSON.parse(readFileSync(join(root, 'content', 'houses', file), 'utf8'));
  spec.name = displayName(spec);
  PASSAGES[spec.id]?.(spec);
  adaptHome(spec);
  furnish(spec);
  TOLD[spec.id]?.(pieceOf(spec), spec);
  reviseHouse(spec);
  shareOut(spec);
  spec.stage = [...ARRIVAL, ...stageOf(spec.id)];
  write(spec);
}
if (designs.size > 0) throw new Error(`${[...designs.keys()].join(', ')}: a design of a home that content/houses does not know. The list of homes is kept there.`);
writeFileSync(join(out, 'index.json'), JSON.stringify(homes));
// The offices are part of the program, so what their stories bring along is as well. One whose stories have lost their places still has its places to stand.
const folder = join(import.meta.dirname, '..', 'src', 'scene', 'office'), offices = [...new Set([...readdirSync(join(import.meta.dirname, '..', 'stage')).filter((f) => f.endsWith('.json')).map((f) => f.replace(/\.json$/, '')), ...Object.keys(landings)])].filter((id) => id !== 'coastal-hillside' && !homes.some((h) => h.id === id)).sort();
writeFileSync(join(folder, 'stage.json'), `${JSON.stringify(Object.fromEntries(offices.map((id) => [id, stageOf(id)])))}\n`);
writeFileSync(join(folder, 'landings.json'), `${JSON.stringify(Object.fromEntries(offices.map((id) => [id, landings[id] ?? {}])))}\n`);
console.log(`${homes.length} homes and ${offices.length} offices`);
