import { HomeSpecError } from './HomeSpecError';
import { z } from 'zod';
import { findMetricViolations, METRIC } from '../../core/units';
import { SPECIES, type SpeciesName } from '../foliage/species';
import { ART, RUG_PRINTS } from '../prints/names';
import { FURNITURE_KINDS, furnishing, furnitureGuide, type Wish } from './furnishings';

/**
 * The typed description of a home: plain JSON, in metres, +X east, +Y up, +Z south. Ids are lower-case words. An LLM or a form can
 * write one from `homeSpecJsonSchema()`; `parseHomeSpec` explains every problem it finds, not only the first.
 */
const metres = (min: number, max: number) => z.number().min(min).max(max);
const id = z.string().regex(/^[a-z][a-z0-9-]*$/, 'use lower-case letters, digits and dashes');
const color = z.string().regex(/^#[0-9a-f]{6}$/i, 'use a #rrggbb color').meta({ id: 'color' });
const point = z.tuple([metres(-200, 200), metres(-200, 200)]).meta({ id: 'point', description: '[x, z]' });
const place = z.tuple([metres(-200, 200), metres(-60, 60), metres(-200, 200)]).meta({ id: 'place', description: '[x, y, z]' });
const rect = z.object({ x: metres(-200, 200), z: metres(-200, 200), w: metres(0.2, 200), d: metres(0.2, 200) }).strict().meta({ id: 'rect', description: 'x and z are the north-west corner; w runs east, d runs south' });

const finish = z.enum([
  'boardConcrete', 'concrete', 'stucco', 'plaster', 'limewash', 'brick', 'fieldstone', 'travertine', 'travertinePaver', 'honedStone', 'stoneFloor', 'slate', 'terrazzo', 'tile', 'squareTile', 'poolTile', 'pavers', 'flagstone', 'gravel', 'mulch',
  'cedar', 'oak', 'whiteOak', 'walnut', 'hardwood', 'decking', 'paintedWood', 'steel', 'blackMetal', 'bronze', 'brass', 'chrome', 'brushedSteel', 'aluminium', 'ceramic', 'gloss', 'linen', 'boucle', 'wool', 'velvet', 'leather', 'cotton', 'canvas',
  'handBrick', 'ashlar', 'flint', 'rammedEarth', 'larch', 'charredWood', 'zinc', 'patina', 'thatch', 'encaustic', 'linoleum', 'cork', 'plywood', 'brickPaver', 'cobble',
]).describe('handBrick: uneven, pressed by hand; ashlar: sawn limestone blocks; larch: gone silver in the rain; zinc and patina: sheet with standing seams; encaustic: patterned cement tiles, leave them their own color; travertinePaver: large sawn slabs with open joints, for terraces; boardConcrete: cast against boards, with tie holes; tile: small, for bathrooms; poolTile: mosaic; hardwood: floors; cedar: soffits and cladding');
const surface = z.object({ finish, color: color.optional().describe('its average color as seen; omit for the material\'s own'), tint: color.optional().describe('multiplies the material\'s own color, #ffffff changes nothing') }).strict().meta({ id: 'surface' });
const side = z.enum(['N', 'S', 'E', 'W']).meta({ id: 'side' });
const landing = z.tuple([metres(-200, 200), metres(-200, 200), z.number(), z.number()]).meta({ id: 'landing', description: '[x, z, yaw, pitch]' });

const room = z.object({
  id, name: z.string().min(1).max(60), rect,
  floor: surface, walls: surface, ceiling: surface.default({ finish: 'plaster' }),
  accents: z.array(z.object({ side, surface }).strict()).default([]).describe('walls that differ from the rest, by side of the room'),
  cove: z.boolean().default(false).describe('a dropped ceiling with warm indirect light around its edge'),
  downlights: z.object({ columns: z.int().min(1).max(5), rows: z.int().min(1).max(4), lumens: z.number().min(100).max(3000) }).strict().nullable().default(null),
  cantilever: z.boolean().default(false).describe('the hill goes on falling under it, and its floor is boarded below'),
}).strict();

const openingBase = { at: point.describe('center of the opening, on the wall line'), width: metres(0.5, 14) };
const opening = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('door'), ...openingBase, height: z.number().default(METRIC.doorHeight), leaf: surface.nullable().default(null).describe('null leaves a cased opening') }).strict(),
  z.object({ kind: z.literal('slider'), ...openingBase, height: z.number().default(METRIC.doorHeight), panels: z.int().min(2).max(10), open: z.number().min(0).max(1).describe('share of the panels slid away'), transom: z.boolean().default(true).describe('fixed glass from the door head to the ceiling') }).strict(),
  z.object({ kind: z.literal('window'), ...openingBase, sill: metres(0, 3), height: metres(0.3, 3.5), panels: z.int().min(1).max(10).default(1) }).strict(),
]);

const furniture = z.object({
  kind: z.enum(FURNITURE_KINDS).describe(`each with its width x height x depth in metres (only: it comes in no other size), the material that its \`surface\` replaces if it has one, and in brackets what \`options\` it knows besides color (plain: not even color); ${furnitureGuide()}`), at: point,
  turn: metres(-360, 360).optional().describe('degrees counter-clockwise from above; 0 faces south, 90 east. A piece on a wall faces the room by itself'),
  y: metres(-1, 4).optional().describe('height of its base above the floor; omit to stand on the floor, on whatever is under it, or at the usual height on a wall'),
  size: z.tuple([metres(0.05, 8), metres(0.005, 4), metres(0.02, 8)]).optional().describe('[width, height, depth]; omit for the usual size'),
  surface: surface.optional().describe('its fabric, wood, counter or metal instead of the palette\'s'),
  options: z.object({
    variant: z.int().min(0).max(9), color, motif: z.enum(ART).describe('what a picture shows'), pattern: z.enum(RUG_PRINTS.map((n) => n.slice(4)) as [string, ...string[]]).describe('of a rug'), hand: z.enum(['left', 'right']).describe('the end of a sectional that is a chaise'),
    drop: metres(0.1, 3).describe('how far a pendant hangs down from 2.65 m'), seats: z.int().min(2).max(12), lamp: z.enum(['globe', 'cone', 'mushroom']).describe('its shade'),
  } satisfies Record<Wish, z.ZodType>).partial().strict().default({}),
}).strict();

const fitting = z.object({ kind: z.enum(['sink', 'hob', 'oven', 'fridge']).describe('sink and hob go into a counter, oven and fridge into tall cabinets'), at: metres(-5, 5).default(0).describe('metres from the middle, to the right as seen from its front') }).strict();
const joined = { rect, front: side, body: surface, slatted: z.boolean().default(true), fittings: z.array(fitting).max(3).default([]) }, counter = { counterHeight: z.number().default(METRIC.counterHeight), counter: surface };
const cabinetry = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('run'), ...joined, ...counter }).strict(),
  z.object({ kind: z.literal('tall'), ...joined, height: metres(1.8, 3.6) }).strict(),
  z.object({ kind: z.literal('island'), ...joined, ...counter }).strict().describe('its front is where the cook stands; guests sit at the back'),
]);

type Growing = Exclude<SpeciesName, 'hedge-end' | 'ivy' | 'wisteria' | 'climbing-rose' | 'vine' | 'vine-row'> | 'grass' | 'boulder';
const growing = z.enum(['grass', 'boulder', ...(Object.keys(SPECIES) as SpeciesName[]).filter((n): n is Exclude<Growing, 'grass' | 'boulder'> => !['hedge-end', 'ivy', 'wisteria', 'climbing-rose', 'vine', 'vine-row'].includes(n))] as [Growing, ...Growing[]])
  .meta({ id: 'growing', description: 'grass is a field of blades; dry-grass, fountain-grass and miscanthus are single clumps; for a dry coast: olive, agave, yucca, rosemary, lavender, artemisia, dry-grass, boulder' });
const plant = z.object({
  kind: growing, at: point, height: metres(0.1, 12).optional().describe('omit for its usual height'), spread: metres(0.2, 60).default(1).describe('radius of a drift, or length of a hedge'), count: z.int().min(1).max(4000).default(1).describe('plants in the drift; for grass, its clumps, of which 12 to a square metre hide the soil'),
  wide: metres(0.2, 14).optional().describe('width of a single plant'), turn: metres(-360, 360).optional().describe('which way a hedge runs; 0 is east to west'),
}).strict();

const walkway = z.object({ rect, y: metres(-20, 6), surface }).strict();
/** Models of someone's own. Both kinds of home files may have them. */
export const modelList = z.array(z.object({
  url: z.string().min(1).max(2000).describe('a .glb or .gltf file, as seen from this file; pictures as KTX2 (Basis), WebP, PNG or JPEG, geometry plain or packed with meshopt'), at: point.describe('the middle of its foot'),
  size: z.tuple([metres(0.02, 20), metres(0.005, 12), metres(0.02, 20)]).describe('[width, height, depth] in metres; the model is fitted in there and keeps its proportions'),
  turn: metres(-360, 360).optional().describe('degrees counter-clockwise from above; 0 faces south, 90 east'), y: metres(-1, 12).optional().describe('height of its base above the floor'),
  level: z.string().max(40).optional().describe('the id of the storey it stands on, in a home with several'), solid: z.boolean().optional().describe('false lets visitors walk through it'),
}).strict()).max(60).describe('glTF models that stand beside the furniture drawn here');
const shape = z.object({
  version: z.literal(1), id, name: z.string().min(1).max(80), seed: z.int().min(0).max(2 ** 31 - 1),
  ceilingHeight: z.number(),
  palette: z.object({
    style: z.enum(['modern', 'farmhouse', 'cottage', 'mediterranean', 'mid-century', 'industrial', 'scandi', 'tropical', 'craftsman']).default('modern'),
    wood: surface.default({ finish: 'oak' }), cabinet: surface.default({ finish: 'paintedWood', color: '#e8e4da' }), counter: surface.default({ finish: 'honedStone' }), fabric: surface.default({ finish: 'linen' }), fabric2: surface.default({ finish: 'linen', color: '#b9a88c' }).describe('cushions, throws, a second chair'),
    metal: surface.default({ finish: 'blackMetal' }).describe('handles, taps, lamps'), accent: color.default('#a8583a'), rug: z.enum(RUG_PRINTS.map((n) => n.slice(4)) as [string, ...string[]]).default('diamond'), concrete: color.optional().describe('of retaining walls'),
  }).strict().prefault({}).describe('what the furniture agrees on'),
  exterior: surface.describe('finish of outside walls'),
  exteriorAccents: z.array(z.object({ from: point, to: point, surface }).strict()).default([]).describe('outside walls along these lines take another finish'),
  steel: surface.default({ finish: 'steel' }).describe('beams, posts, roof edges and the frames of windows and sliders'),
  glassTint: color.default('#0d1c18'),
  rooms: z.array(room).min(1).max(24),
  openings: z.array(opening).max(80),
  roofs: z.array(z.object({
    rect, overhang: z.object({ N: metres(0, 6), S: metres(0, 6), E: metres(0, 6), W: metres(0, 6) }).strict(), thickness: metres(0.15, 0.8).default(0.34), raise: metres(0, 1.2).default(0), soffit: surface,
    lights: z.object({ every: metres(0.8, 6), lumens: z.number().min(100).max(2000) }).strict().nullable().default({ every: 2.4, lumens: 500 }).describe('lamps set into the soffit where it reaches over 1.1 m beyond the walls'), gutter: side.optional(),
  }).strict()).min(1).max(8),
  beams: z.array(z.object({ from: point, to: point, top: metres(-6, 8), depth: metres(0.12, 0.8) }).strict()).default([]).describe('exposed steel I-beams'),
  posts: z.array(z.object({ at: point, base: metres(-20, 4), top: metres(-4, 8), size: metres(0.08, 0.5) }).strict()).default([]),
  cabinetry: z.array(cabinetry).default([]),
  fireplaces: z.array(z.object({ at: point.describe('center of the hearth, on the wall line'), side: side.describe('the side of the room it stands on'), width: metres(0.8, 3), lumens: z.number().min(200).max(8000) }).strict()).max(3).default([]),
  furniture: z.array(furniture).max(260).default([]),
  models: modelList.default([]),
  terraces: z.array(z.object({ rect, y: metres(-6, 2).default(0), surface, drop: metres(0.1, 8).describe('depth of the retaining wall below it') }).strict()).default([]),
  pool: z.object({ rect, depth: metres(0.6, 3), infinityEdge: side.describe('water runs over this side into a channel; leave 1.2 m free beyond it'), lights: z.int().min(0).max(8), tile: surface.default({ finish: 'poolTile' }) }).strict().nullable().default(null),
  grounds: z.array(walkway.extend({ soft: metres(0.5, 12).default(3).describe('metres over which the hill comes to meet it') }).strict()).max(12).default([]).describe('level places outdoors, such as a drive, a court or a gravel garden'),
  beds: z.array(z.object({
    rect, y: metres(-20, 4).describe('height of the soil'), rim: metres(0, 1).default(0.1).describe('height of its walls above the soil'), drop: metres(0.1, 4).default(1).describe('and how far they reach below it'), walls: z.array(side).max(4).default(['S']).describe('the sides with a wall'),
    surface: surface.default({ finish: 'boardConcrete' }), soil: surface.default({ finish: 'gravel', color: '#b8a98f' }), plants: z.array(z.object({ kind: growing, count: z.int().min(1).max(4000), height: metres(0.1, 9).optional() }).strict()).max(12).default([]),
  }).strict()).max(16).default([]).describe('planted terraces held by low walls'),
  steps: z.array(z.object({ rect, side: side.describe('the way they go down'), top: metres(-20, 6), bottom: metres(-20, 6), surface }).strict()).max(12).default([]),
  paths: z.array(z.object({ kind: z.enum(['stones', 'slabs', 'gravel']).describe('loose stepping stones, sawn slabs in line, or a gravel way'), points: z.array(point).min(2).max(24), width: metres(0.3, 6), surface }).strict()).max(12).default([]).describe('they follow the lie of the land'),
  walls: z.array(z.object({ from: point, to: point, base: metres(-20, 6), top: metres(-20, 8), thickness: metres(0.1, 0.6).default(0.2), surface, gate: z.object({ at: metres(0, 60).describe('metres from `from` to its middle'), width: metres(0.8, 6), leaf: surface }).strict().nullable().default(null) }).strict()).max(16).default([]).describe('free-standing garden walls'),
  terrain: z.object({
    slope: metres(0, 1.2).describe('fall per metre toward the south'), seaLevel: metres(-200, -3).describe('height of the sea; the floor of the home is at 0'), hills: metres(0, 120).describe('height of the hills behind the home'),
    brow: z.array(point).min(2).max(10).optional().describe('from west to east, where the level ground ends and the hill begins to fall; omit to let it start below the terraces'),
    shore: metres(40, 400).default(95).describe('distance from the home to the edge of the cliffs below it'),
    capes: z.array(z.object({ at: metres(-1300, 1300).describe('metres east of the home'), reach: metres(-60, 700).describe('how far it stands out to sea; negative cuts a bay'), width: metres(20, 400).describe('half its width'), height: metres(4, 90).describe('height of its cliffs') }).strict()).max(8)
      .default([{ at: -1150, reach: 400, width: 260, height: 54 }, { at: -400, reach: 120, width: 90, height: 27 }, { at: 148, reach: -28, width: 62, height: 11 }, { at: 292, reach: 58, width: 48, height: 24 }, { at: 850, reach: 430, width: 165, height: 46 }]).describe('capes and bays along the shore'),
  }).strict(),
  planting: z.array(plant).max(200).default([]),
  viewpoint: z.object({ eye: place, target: place }).strict().describe('where the exterior overview starts: at eye height above the ground it stands on, with the home in the middle distance'),
  views: z.array(z.object({ id, name: z.string().min(1).max(60), eye: place, target: place }).strict()).max(12).default([]).describe('more places worth a picture'),
  landings: z.record(z.string(), z.tuple([landing, landing])).optional().describe('by the id of a room, where somebody stands who asks for it, on a wide and on an upright screen: east, south, and the way they look, in radians to the left of north and up; without one a place is looked for'),
}).strict();

export type HomeSpec = z.output<typeof shape>;
/** What an author writes: fields with defaults may be left out. */
export type HomeSpecInput = z.input<typeof shape>;
export type Rect = HomeSpec['rooms'][number]['rect'];
export type Surface = z.output<typeof surface>;
export type Side = z.output<typeof side>;
export type RoomSpec = HomeSpec['rooms'][number];
export type OpeningSpec = HomeSpec['openings'][number];
export type FurnitureSpec = HomeSpec['furniture'][number];
export type { FurnitureKind } from './furnishings';
export type PlantSpec = HomeSpec['planting'][number];

export { HomeSpecError };

/** JSON Schema (draft 2020-12) of the input, for LLM structured output or a generated form. */
export const homeSpecJsonSchema = (): Record<string, unknown> => z.toJSONSchema(shape, { io: 'input' }) as Record<string, unknown>;

export function parseHomeSpec(input: unknown): HomeSpec {
  const parsed = shape.safeParse(input);
  if (!parsed.success) throw new HomeSpecError(parsed.error.issues.map((i) => `${i.path.join('.') || 'home'}: ${i.message}`));
  const problems = findProblems(parsed.data);
  if (problems.length > 0) throw new HomeSpecError(problems);
  return parsed.data;
}

const TOUCH = 1e-3;
export const right = (r: Rect): number => r.x + r.w;
export const bottom = (r: Rect): number => r.z + r.d;
const overlaps = (a: Rect, b: Rect): boolean => a.x < right(b) - TOUCH && right(a) > b.x + TOUCH && a.z < bottom(b) - TOUCH && bottom(a) > b.z + TOUCH;
const containsPoint = (r: Rect, x: number, zed: number, slack = 0): boolean => x >= r.x - slack && x <= right(r) + slack && zed >= r.z - slack && zed <= bottom(r) + slack;

/** The room wall an opening sits in: along which axis it runs, and how much solid wall there is around it. */
export function wallUnder(spec: Pick<HomeSpec, 'rooms'>, at: readonly [number, number]): { axis: 'x' | 'z'; from: number; to: number } | null {
  let best: { axis: 'x' | 'z'; from: number; to: number } | null = null;
  const consider = (axis: 'x' | 'z', from: number, to: number, along: number): void => {
    if (along <= from + TOUCH || along >= to - TOUCH) return;
    // Where rooms on both sides share a line, the opening must fit the stretch both of them cover.
    best = best === null || best.axis !== axis ? { axis, from, to } : { axis, from: Math.max(best.from, from), to: Math.min(best.to, to) };
  };
  for (const { rect: r } of spec.rooms) {
    if (Math.abs(at[1] - r.z) < TOUCH || Math.abs(at[1] - bottom(r)) < TOUCH) consider('x', r.x, right(r), at[0]);
    if (Math.abs(at[0] - r.x) < TOUCH || Math.abs(at[0] - right(r)) < TOUCH) consider('z', r.z, bottom(r), at[1]);
  }
  return best;
}

function findProblems(spec: HomeSpec): string[] {
  const out: string[] = [];
  const counters = spec.cabinetry.flatMap((c) => (c.kind === 'tall' ? [] : [c.counterHeight]));
  out.push(...findMetricViolations({ name: spec.id, ceilingHeight: spec.ceilingHeight, doorHeights: spec.openings.flatMap((o) => (o.kind === 'window' ? [] : [o.height])), counterHeights: counters }));

  const ids = new Set<string>();
  spec.rooms.forEach((a, i) => {
    if (ids.has(a.id)) out.push(`rooms.${i}: the id "${a.id}" is used twice`);
    if (a.id === 'exterior') out.push(`rooms.${i}: the id "exterior" is reserved`);
    ids.add(a.id);
    for (const b of spec.rooms.slice(i + 1)) if (overlaps(a.rect, b.rect)) out.push(`rooms "${a.id}" and "${b.id}" overlap`);
  });

  spec.openings.forEach((o, i) => {
    const name = `openings.${i} (${o.kind} at ${o.at.join(', ')})`, wall = wallUnder(spec, o.at);
    if (!wall) { out.push(`${name}: not on the wall of any room`); return; }
    const along = wall.axis === 'x' ? o.at[0] : o.at[1];
    if (along - o.width / 2 < wall.from + 0.05 || along + o.width / 2 > wall.to - 0.05) out.push(`${name}: ${o.width} m does not fit the wall, which runs from ${wall.from} to ${wall.to}`);
    if (o.kind === 'window' && o.sill + o.height > spec.ceilingHeight - 0.05) out.push(`${name}: reaches above the ceiling`);
    spec.openings.slice(i + 1).forEach((p, j) => {
      const other = wallUnder(spec, p.at);
      if (other?.axis !== wall.axis) return;
      const [line, otherLine, center] = wall.axis === 'x' ? [o.at[1], p.at[1], p.at[0]] : [o.at[0], p.at[0], p.at[1]];
      if (Math.abs(line - otherLine) < TOUCH && Math.abs(center - along) < (o.width + p.width) / 2 + 0.05) out.push(`${name} overlaps openings.${i + 1 + j}`);
    });
  });

  // Everything indoors must be reachable on foot, starting from any room with a way outside.
  const links = new Map<string, Set<string>>();
  const link = (a: string, b: string): void => { if (!links.has(a)) links.set(a, new Set()); links.get(a)!.add(b); };
  for (const o of spec.openings) {
    if (o.kind === 'window') continue;
    const near = spec.rooms.filter((r) => containsPoint(r.rect, ...o.at, TOUCH)).map((r) => r.id);
    const [a, b = 'exterior'] = near;
    if (a) { link(a, b); link(b, a); }
  }
  const seen = new Set(['exterior']), queue = ['exterior'];
  while (queue.length > 0) for (const next of links.get(queue.pop()!) ?? []) if (!seen.has(next)) { seen.add(next); queue.push(next); }
  for (const r of spec.rooms) if (!seen.has(r.id)) out.push(`room "${r.id}" has no door or slider leading to it`);

  const indoors = (x: number, zed: number): boolean => spec.rooms.some((r) => containsPoint(r.rect, x, zed));
  spec.cabinetry.forEach((c, i) => { if (!spec.rooms.some((r) => containsPoint(r.rect, c.rect.x, c.rect.z, 0.01) && containsPoint(r.rect, right(c.rect), bottom(c.rect), 0.01))) out.push(`cabinetry.${i}: not inside one room`); });
  spec.fireplaces.forEach((f, i) => { if (!wallUnder(spec, f.at)) out.push(`fireplaces.${i}: not on the wall of any room`); });
  spec.furniture.forEach((f, i) => {
    const { takes, wishes, fixed } = furnishing(f.kind), name = `furniture.${i} (${f.kind})`, known = wishes.length > 0 ? `; it knows ${wishes.join(', ')}` : '';
    for (const wish of Object.keys(f.options) as Wish[]) if (!wishes.includes(wish)) out.push(`${name}: has no option "${wish}"${known}`);
    if (f.surface && !takes) out.push(`${name}: takes no surface${wishes.includes('color') ? '; give it options.color' : ''}`);
    if (f.size && fixed) out.push(`${name}: comes in one size, ${furnishing(f.kind).size.join(' x ')}`);
  });
  spec.furniture.forEach((f, i) => { if (!indoors(...f.at) && ![...spec.terraces, ...spec.grounds].some((t) => containsPoint(t.rect, ...f.at))) out.push(`furniture.${i} (${f.kind}): stands neither in a room nor on a terrace`); });
  spec.cabinetry.forEach((c, i) => { for (const f of c.fittings) if ((c.kind === 'tall') !== (f.kind === 'oven' || f.kind === 'fridge')) out.push(`cabinetry.${i}: a ${f.kind} does not go into a ${c.kind === 'tall' ? 'tall cabinet' : 'counter'}`); });
  spec.steps.forEach((s, i) => { if (s.top <= s.bottom) out.push(`steps.${i}: the top must be higher than the bottom`); });
  spec.walls.forEach((w, i) => { const long = Math.hypot(w.to[0] - w.from[0], w.to[1] - w.from[1]); if (w.top <= w.base) out.push(`walls.${i}: the top must be higher than the base`); if (w.gate && (w.gate.at - w.gate.width / 2 < 0 || w.gate.at + w.gate.width / 2 > long)) out.push(`walls.${i}: its gate does not fit into ${long.toFixed(2)} m`); });
  if (spec.pool) {
    const pool = spec.pool.rect;
    for (const r of spec.rooms) if (overlaps(pool, r.rect)) out.push(`the pool overlaps room "${r.id}"`);
    spec.terraces.forEach((t, i) => { if (overlaps(pool, t.rect)) out.push(`terraces.${i} covers the pool; lay terraces around it`); });
  }
  return out;
}
