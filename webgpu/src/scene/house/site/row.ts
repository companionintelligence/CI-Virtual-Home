import { PART, buildingPart, type Surface, type Vec2, type Vec3, type Zone } from '../../geometry/MeshBuilder';
import type { Rect, Side } from '../../schema/HomeSpec';
import { SKY, type House } from '../context';
import { buildCanopy } from '../facade/canopies';
import { deckFor } from '../facade/entry';
import { buildHead } from '../facade/heads';
import { Front } from '../facade/front';
import { LAMPS, buildLanterns } from '../facade/lanterns';
import { buildShutters } from '../facade/shutters';
import { buildSurround } from '../facade/surrounds';
import { buildCanopies } from '../features/porch';
import { WALL_OUT } from '../metric';
import type { Row } from '../parts';
import { buildChimney } from '../roofs/chimneys';
import { buildDormers } from '../roofs/dormers';
import { buildEnds } from '../roofs/ends';
import { buildFlat } from '../roofs/flat';
import { buildGutters } from '../roofs/gutters';
import { planRoofs, roofsOf, type RoofModel } from '../roofs/model';
import { freeEdges, type Kit } from '../roofs/parts';
import { buildSkylights } from '../roofs/skylights';
import { buildSlopes } from '../roofs/slopes';
import { doorSurface, hang, leafOf, solidLook } from '../shell/doors';
import { onFace } from '../shell/holes';
import { courseTop, Outside } from '../shell/outside';
import { isRound } from '../shell/rounds';
import { claddingSurface } from '../surfaces';
import type { Roof } from '../types';
import { OUTWARD, lengthwise, type WallHole } from '../walls';
import { bodyOf, joins, rightOf, rowOf } from '../joined';
import { lamplight } from './lamplight';
import type { World } from './world';
import { BEHIND, glaze } from './windows';

/** One of the houses that stand wall to wall with the home and are built like it: how far it is moved from the home's own place. */
export interface Sister { by: Vec3; /** Its place in the row, the home's being 0, and in the lists of colors. */ n: number; k: number; /** Its walls from outside. */ rect: Rect; /** The ground from its front to the street's edge, if the lot has a street there. */ yard: Rect | null; /** Which building it is in the home's plan. */ building: number; ground: (x: number, z: number) => number }
/** Thickness of the wall between two houses where it rises over their roofs, and how far a window stands back. */
const PARTY = 0.3, REVEAL = 0.11;
const RISER = 0.175, GOING = 0.29;

/** Where the other houses of the row stand. */
function places(house: House): Omit<Sister, 'building' | 'ground' | 'yard'>[] {
  const row = rowOf(house);
  if (!row) return [];
  const [rx, rz] = rightOf(house), { x, z, w, d } = bodyOf(house), long = (rx !== 0 ? w : d) + 2 * WALL_OUT, { left = 0, right = 0, climb = 0 } = row;
  return Array.from({ length: left + right + 1 }, (_, i) => i - left).filter((n) => n !== 0).map((n) => {
    const by: Vec3 = [rx * n * long, n * climb, rz * n * long];
    return { by, n, k: n < 0 ? n + left : n + left - 1, rect: { x: x + by[0] - WALL_OUT, z: z + by[2] - WALL_OUT, w: w + 2 * WALL_OUT, d: d + 2 * WALL_OUT } };
  });
}
/** The ground they take, for a garden to keep clear of. */
export const rowPlots = (house: House): Rect[] => places(house).map(({ rect }) => rect);

const standing = new WeakMap<House, Sister[]>();
/** Gives each of them its ground and its number among the buildings around the lot. Returns how far the row reaches to the left and the right in the street's frame. */
export function seatRow(world: World): { left: number; right: number } | null {
  const { house } = world.g, row = rowOf(house), all = places(house);
  if (!row || all.length === 0) return null;
  const { left = 0, right = 0, climb = 0 } = row, { ground } = world, ends = all.flatMap(({ rect }) => [world.local([rect.x, rect.z])[0], world.local([rect.x + rect.w, rect.z + rect.d])[0]]);
  if (left + right > 6 || Math.abs(climb) > 1.2) house.problem(`a row has up to six more houses, each up to 1.2 m higher than the one before; this one has ${left + right} and climbs ${climb}`);
  for (const { run, at } of house.holes) if (joins(house, run.side, run.line)) house.problem(`the ${run.side} wall is shared with the next house of the row: it has no opening at ${at}`);
  const floor = house.level(house.spec.entry.level).floor;
  for (const { n, by, rect } of all) {
    const deep = Math.max(...[0, 1].flatMap((u) => [0, 1].map((v) => ground(rect.x + rect.w * u, rect.z + rect.d * v)))) - floor - by[1];
    if (deep > 0.25) house.problem(`house ${n} of the row stands ${deep.toFixed(1)} m deep in the ground: its lot has to climb with it, \`lot.land\``);
  }
  // The nearest get the numbers by which a house can make way where the home is shown opened.
  const first = house.neighbours.length;
  const [ox, oz] = world.at(0, 1), side = house.spec.entry.side as Side, faces = world.street !== null && OUTWARD[side][0] === ox && OUTWARD[side][2] === oz;
  const yardOf = ({ x, z, w, d }: Rect): Rect | null => { const deep = world.front - (ox + oz) * (ox !== 0 ? (ox > 0 ? x + w : x) : oz > 0 ? z + d : z); return !faces || deep < 0.5 ? null : ox !== 0 ? { x: ox > 0 ? x + w : x - deep, z, w: deep, d } : { x, z: oz > 0 ? z + d : z - deep, w, d: deep }; };
  standing.set(house, all.map((s, i) => ({ ...s, yard: yardOf(s.rect), building: first + i, ground: (x, z) => world.ground(x, z) })));
  house.neighbours.length = first + all.length;
  for (const { rect } of all) world.built.push(rect);
  return { left: left > 0 ? -Math.min(...ends) : 0, right: right > 0 ? Math.max(...ends) : 0 };
}

/** Builds the other houses of a row with the home's own roof, windows and doors, and the walls that part the roofs. */
export function buildRow(house: House): void {
  const row = rowOf(house), sisters = standing.get(house), { b } = house;
  if (!row || !sisters) return;
  // A lantern on the roof is the home's own; over the others the slopes run through.
  const body = bodyOf(house), whole: House = house.levels.some((l) => l.spec.aloft) ? Object.assign(Object.create(house) as House, { levels: house.levels.filter((l) => !l.spec.aloft) }) : house;
  const own = roofsOf(house).filter((m) => m.type !== 'glass' && !m.beam && covers(m, body) && !m.carriers.some((c) => c.level.spec.aloft)).map((m) => m.roof);
  if (own.length === 0) {
    // Their numbers are taken already, so each of them stays as the empty place it has.
    for (const { rect: { x, z, w, d }, by, building } of sisters) house.neighbours[building] = { min: [x, by[1], z], max: [x + w, by[1], z + d] };
    house.problem('a row repeats the roof over the home’s largest volume, and there is none');
    return;
  }
  const entry = house.level(house.spec.entry.level), levels = house.levels.filter((l) => l.floor >= entry.floor - 0.01 && l.spec.footprint.some((r) => Math.abs(r.x - body.x) + Math.abs(r.z - body.z) + Math.abs(r.w - body.w) + Math.abs(r.d - body.d) < 0.4)), outside = new Outside(house);
  const holes = house.holes.filter((h) => !h.beyond && h.kind !== 'bay' && h.kind !== 'garage' && levels.includes(h.run.level) && onFrontOrBack(house, h, body));
  for (const s of sisters) {
    // What lies on the ground before them stays there where the home is shown opened, and does not count as part of it.
    if (s.yard) { const { part } = b; b.part = PART.loose; frontYard(house, s, s.yard, holes); b.part = part; }
    const chimney = !row.pairs || s.n % 2 === 0, theirs = (roof: Roof): Roof['dormers'] => roof.dormers?.map((d) => ({ ...d, w: Math.min(d.w, row.dormer ?? d.w) })), models = planRoofs(whole, own.map(({ chimney: stack, ...roof }) => ({ ...roof, ...(roof.dormers && { dormers: theirs(roof) }), ...(stack && chimney && { chimney: stack }) }))).map(bare),
      // What dresses a hole keeps count of how far it reaches, and starts anew at every house.
      fronts = holes.map((h) => new Front(house, outside, h)), canopies: Roof[] = [], kit: Kit = { house, b, models, outside, free: freeEdges(models) };
    house.neighbours[s.building] = b.measured(() => b.marked(buildingPart(s.building), () => b.place(s.by, 0, () => {
      walls(house, row, s, body, models, fronts);
      for (const m of models) { if (m.type === 'flat') buildFlat(kit, m); else { buildSlopes(kit, m); if (m.type === 'hip') buildEnds(kit, m); } buildDormers(kit, m); buildSkylights(kit, m); buildChimney(kit, m); }
      buildGutters(kit);
      for (const f of fronts) onFace(f.fit, 'out', () => {
        fill(house, row, s, f);
        if (isRound(f.hole)) return;
        buildSurround(f); buildHead(f); buildShutters(f);
        const canopy = buildCanopy(f);
        if (canopy) canopies.push(canopy);
        // Their lamps light nothing by themselves: what they throw on the wall and before the door is painted there.
        buildLanterns(f, (model) => { LAMPS[model](b, f.fit.yard); lamplight(b, [0, -0.06, 0.03], [0.55, 0, 0], [0, 0.7, 0], '#d8d8d8'); });
        if (f.lamps.length > 0) { const { wide, deep } = landingOf(house, f); lamplight(b, [0, -0.014, 0.05], [1, 0, 0], [0, 0, -1], '#6e6e6e', deep - 0.06, wide - 0.01); }
      });
      if (canopies.length > 0) buildCanopies(house, canopies);
    })));
  }
  // The walls between them, each over the higher of its two roofs.
  const heights = planRoofs(whole, own), step: Vec3 = [sisters[0]!.by[0] / sisters[0]!.n, row.climb ?? 0, sisters[0]!.by[2] / sisters[0]!.n];
  if ((row.upstand ?? 0.22) > 0 && heights.some((m) => m.type !== 'flat')) for (const n of [...new Set(sisters.flatMap((s) => [s.n > 0 ? s.n - 1 : s.n]))]) {
    const near = sisters.find((s) => s.n === n || s.n === n + 1)!, joined = n === 0 || n === -1, build = (): void => b.place([step[0] * n, step[1] * n, step[2] * n], 0, () => upstand(house, row, body, heights, step));
    if (joined) { const { part } = b; b.part = PART.lid; build(); b.part = part; } else b.marked(buildingPart(near.building), build);
  }
}
const covers = (m: RoofModel, r: Rect): boolean => { const x = (m.walls.x0 + m.walls.x1) / 2, z = (m.walls.z0 + m.walls.z1) / 2; return x > r.x - 0.1 && x < r.x + r.w + 0.1 && z > r.z - 0.1 && z < r.z + r.d + 0.1; };
/** A roof over rooms that nobody enters: what lets light into them ends in the loft. */
const bare = (m: RoofModel): RoofModel => { m.placed = { ...m.placed, dormers: m.placed.dormers.map((d) => ({ ...d, room: null, lived: true })), skylights: m.placed.skylights.map((s) => ({ ...s, room: null, through: null })) }; return m; };
function onFrontOrBack(house: House, { run }: WallHole, body: Rect): boolean {
  const n = OUTWARD[house.spec.entry.side as Side], o = OUTWARD[run.side];
  return Math.abs(n[0] * o[0] + n[2] * o[2]) > 0.9 && Math.abs(run.line - (o[2] > 0 ? body.z + body.d : o[2] < 0 ? body.z : o[0] > 0 ? body.x + body.w : body.x)) < 0.1;
}

/** Heights of the roof's underside along a line, with its bends. */
function profile(from: Vec2, to: Vec2, height: (x: number, z: number) => number): Vec3[] {
  const n = 96, all = Array.from({ length: n + 1 }, (_, i): Vec3 => { const x = from[0] + (to[0] - from[0]) * i / n, z = from[1] + (to[1] - from[1]) * i / n; return [x, height(x, z), z]; });
  return all.filter((p, i) => i === 0 || i === n || Math.abs(all[i - 1]![1] + all[i + 1]![1] - 2 * p[1]) > 1e-4);
}
const highest = (models: readonly RoofModel[], x: number, z: number, what: 'under' | 'top'): number => Math.max(...models.filter(({ over: o }) => x > o.x0 - 0.01 && x < o.x1 + 0.01 && z > o.z0 - 0.01 && z < o.z1 + 0.01).map((m) => m[what](x, z)));

/** The four walls from under the ground up to the roof, with a hole for each window and door, and a base like the home's. */
function walls(house: House, row: Row, s: Sister, body: Rect, models: readonly RoofModel[], fronts: readonly Front[]): void {
  const { b, spec } = house, entry = house.level(spec.entry.level), color = row.walls?.[s.k % row.walls.length], material = body as { material?: string; color?: string }, clad = claddingSurface((material.material ?? entry.spec.material ?? house.palette.cladding) as never, color ?? material.color ?? house.palette.wall), { plinth } = entry.spec;
  const x0 = body.x - WALL_OUT, x1 = body.x + body.w + WALL_OUT, z0 = body.z - WALL_OUT, z1 = body.z + body.d + WALL_OUT, corners: readonly (readonly [Side, Vec2, Vec2])[] = [['S', [x0, z1], [x1, z1]], ['E', [x1, z1], [x1, z0]], ['N', [x1, z0], [x0, z0]], ['W', [x0, z0], [x0, z1]]];
  const low = Math.min(...corners.map(([, [x, z]]) => s.ground(x + s.by[0], z + s.by[2]))) - s.by[1] - 0.4, yard = (side: Side, from: Vec2, to: Vec2): Zone => { const n = OUTWARD[side]; return house.yardAt((from[0] + to[0]) / 2 + n[0] * 0.3, (from[1] + to[1]) / 2 + n[2] * 0.3); };
  for (const [side, from, to] of corners) {
    const top = profile(from, to, (x, z) => highest(models, x, z, 'under') + 0.02), holes = fronts.filter((f) => f.hole.run.side === side).map((f) => { const h = f.half; return ([[-h, 0], [h, 0], [h, f.h], [-h, f.h]] as const).map(([x, y]) => f.point(x, y, 0)); });
    b.polygon(b.batch(yard(side, from, to), clad), [[from[0], low, from[1]], [to[0], low, to[1]], ...top.reverse()], { holes });
  }
  const lid = Math.min(...models.map((m) => m.plate));
  b.occluder([x0, low, z0], [x1, lid, z1]); b.collider([x0, low, z0], [x1, lid, z1]);
  if (plinth) {
    // As high as the home's own, under every sill and cut by whatever begins lower.
    const p = plinth.proud ?? 0.04, foot = claddingSurface((plinth.material ?? 'stone') as never, plinth.color ?? '#a8a294'), up = Math.max(entry.floor + 0.02, courseTop(house, entry));
    for (const [side, from, to] of corners) {
      const base = b.batch(yard(side, from, to), foot), n = OUTWARD[side], cuts = fronts.filter((f) => f.hole.run.side === side && f.hole.sill < up - 0.03).map((f) => f.hole), rail = lengthwise(side) === 'x' ? 0 : 1, way = Math.sign(to[rail] - from[rail]);
      const point = (t: number, y: number, out: number): Vec3 => (rail === 0 ? [t, y, from[1] + n[2] * out] : [from[0] + n[0] * out, y, t]), band = (a: number, c: number, top: number): void => {
        if (way * (c - a) < 0.02 || top - low < 0.02) return;
        b.polygon(base, [point(a, low, p), point(c, low, p), point(c, top, p), point(a, top, p)], { bake: false }); b.polygon(base, [point(a, top, p), point(c, top, p), point(c, top, 0), point(a, top, 0)], { bake: false });
      };
      const stops = [from[rail] - way * p, ...cuts.sort((q, r) => way * (q.at - r.at)).flatMap((h) => [h.at - way * h.w / 2, h.at + way * h.w / 2]), to[rail] + way * p];
      for (let i = 0; i + 1 < stops.length; i++) band(stops[i]!, stops[i + 1]!, i % 2 === 0 ? up : cuts[(i - 1) / 2]!.sill);
    }
  }
}

/** What fills a hole of theirs, in the frame of its front: panes with a room behind them, or a door with its steps. */
function fill(house: House, row: Row, s: Sister, f: Front): void {
  const { b } = house, { hole, half, h, fit } = f, { opening, sill } = hole, kind = leafOf(hole), solid = hole.kind === 'door' && (kind === 'single' || kind === 'double'), edge = f.brush(fit.boarded ? fit.board : f.wall), r = REVEAL, w = 2 * half, plain = { bake: false } as const, seed = house.random(`row ${s.n} ${hole.run.level.id} ${hole.run.side} ${hole.at}`);
  b.quad(edge, [-half, 0, 0], [0, 0, -r], [0, h, 0], plain); b.quad(edge, [half, 0, -r], [0, 0, r], [0, h, 0], plain); b.quad(edge, [-half, h, -r], [w, 0, 0], [0, 0, r], plain); b.quad(edge, [-half, 0, 0], [w, 0, 0], [0, 0, -r], plain);
  const sash = b.batch(fit.yard, { finish: 'gloss', color: fit.frame.color ?? '#e9e6de' }, 'window', false), panes = (x: number, y: number, wide: number, tall: number): void => glaze(b, sash, [x, y, -r], [wide, 0, 0], [0, tall, 0], { columns: opening?.grid === '2x2' ? 2 : Math.max(1, Math.round(wide / 0.8)), rows: opening?.grid === '2x2' ? 2 : 1, seed: seed(), behind: BEHIND.near });
  if (!solid) panes(-half, 0, w, h);
  else {
    const over = opening?.transom ?? 0, tall = h - (over > 0.12 ? over : 0), frame = f.brush(fit.frame), wood = doorSurface(row.doors?.[s.k % row.doors.length] ?? opening?.color ?? house.spec.palette.door ?? '#3c4a50'), t = 0.05, flat = { occlude: false, bake: false } as const;
    if (over > 0.12) panes(-half, tall, w, over);
    b.box(frame, [-half, 0, -r - 0.03], [-half + t, tall, -r + 0.03], { ...flat, upright: true }); b.box(frame, [half - t, 0, -r - 0.03], [half, tall, -r + 0.03], { ...flat, upright: true }); b.box(frame, [-half + t, tall - t, -r - 0.03], [half - t, tall, -r + 0.03], flat);
    b.quad(b.batch(fit.yard, { finish: 'gloss', color: '#20262b' }), [-half, 0, -r - 0.06], [w, 0, 0], [0, tall, 0], plain);
    const n = kind === 'double' ? 2 : 1, wide = (w - 2 * t) / n - 0.006;
    for (let i = 0; i < n; i++) b.place([-half + t + 0.003 + i * (wide + 0.006), 0.02, -r - 0.01], 0, () => hang(house, { front: fit.yard, back: fit.yard, pane: fit.yard }, wide, tall - t - 0.026, solidLook(fit.style.doors, wide, tall - t - 0.026, wood, true, 0), { front: fit.style.handle, back: 'none', locked: true, pin: -0.026 }));
  }
  if (hole.kind === 'window') b.box(f.brush(house.palette.cladding === 'timber' ? fit.board : { finish: 'honedStone', color: '#cfc8b8' }), [-half - 0.06, -0.07, -r], [half + 0.06, -0.001, 0.05], { occlude: false, bake: false, bevel: 0.004 });
  else if (hole.kind !== 'glass') steps(house, f, s, sill);
}

/** What lies before one of them: in a city the slabs of the home's own forecourt with a kerb between the houses, elsewhere a path from the pavement to each front door. */
function frontYard(house: House, { by, ground }: Sister, yard: Rect, holes: readonly WallHole[]): void {
  const { b, spec: { lot, entry } } = house, along = lengthwise(entry.side as Side) === 'x', options = { bake: false, occlude: false } as const;
  const lay = (surface: Surface, r: Rect, over: number): void => { const nx = Math.max(1, Math.ceil(r.w / 0.5)), nz = Math.max(1, Math.ceil(r.d / 0.5)); b.drape(ground, () => b.grid(b.batch(SKY, surface, 'surface', false), nx, nz, (u, v) => [r.x + r.w * u, over, r.z + r.d * (1 - v)], { shade: () => 1 })); };
  const curb = (r: Rect): void => { const n = Math.max(1, Math.ceil(Math.max(r.w, r.d) / 1)), stone = b.batch(SKY, { finish: 'concrete', color: '#a7a299' }); for (let i = 0; i < n; i++) { const [x0, x1, z0, z1] = r.w > r.d ? [r.x + r.w * i / n, r.x + r.w * (i + 1) / n, r.z, r.z + r.d] : [r.x, r.x + r.w, r.z + r.d * i / n, r.z + r.d * (i + 1) / n]; b.drape(ground, () => b.box(stone, [x0, -0.1, z0], [x1, 0.06, z1], { ...options, skip: ['B'] })); } };
  if ((lot.context ?? (lot.ground === 'urban' ? 'city' : '')) === 'city') {
    lay({ finish: 'pavers', color: '#b9b5ad' }, yard, 0.022);
    for (const far of [0, 1]) curb(along ? { x: yard.x + far * (yard.w - 0.14), z: yard.z, w: 0.14, d: yard.d } : { x: yard.x, z: yard.z + far * (yard.d - 0.14), w: yard.w, d: 0.14 });
    return;
  }
  for (const hole of holes) if (hole.kind === 'door' && hole.run.side === entry.side) {
    const u = hole.at + (along ? by[0] : by[2]), path = along ? { ...yard, x: u - 0.55, w: 1.1 } : { ...yard, z: u - 0.55, d: 1.1 };
    lay({ finish: 'pavers', color: '#aaa597' }, path, 0.022);
    for (const s of [-1, 1]) curb(along ? { ...path, x: u + s * 0.58 - 0.03, w: 0.06 } : { ...path, z: u + s * 0.58 - 0.03, d: 0.06 });
  }
}

/** Half the width and the depth of the stone before a door. */
function landingOf(house: House, f: Front): { wide: number; deep: number } {
  const own = f.hole.entry ? house.spec.entry.stoop : undefined;
  return { wide: own?.w ? own.w / 2 : f.half + 0.2, deep: own ? Math.max(own.depth ?? 1.2, WALL_OUT + 0.45) - WALL_OUT : 0.95 };
}
/** A flight of stone from the ground up to a door; before the front door as wide, as deep and of the same stuff as the home's own. */
function steps(house: House, f: Front, s: Sister, sill: number): void {
  const { b } = house, own = f.hole.entry ? house.spec.entry.stoop : undefined, [x, , z] = f.point(0, 0, 1.2), rise = sill + s.by[1] - s.ground(x + s.by[0], z + s.by[2]), stone: Surface = own ? deckFor(house, own.material, own.color).deck.edge : { finish: 'honedStone', color: '#b9b2a4' }, brush = f.brush(stone), { wide, deep } = landingOf(house, f), options = { occlude: false, bake: false, bevel: 0.008 } as const;
  if (rise < 0.06 || rise > 2.6) return;
  const n = Math.max(1, Math.round(rise / RISER)), h = rise / n;
  b.box(brush, [-wide, -rise - 0.3, 0], [wide, -0.02, n === 1 ? 0.4 : deep], options);
  for (let i = 1; i < n; i++) b.box(brush, [-wide, -rise - 0.3, deep + (i - 1) * GOING], [wide, -0.02 - i * h, deep + i * GOING], { ...options, skip: ['N'] });
  if (rise < 0.55) return;
  // A rail to each side, from the wall down to the last step.
  const metal = f.brush({ finish: 'blackMetal', color: '#26292b' }), end = deep + (n - 1) * GOING - 0.1, foot = -0.02 - (n - 1) * h, r = 0.016;
  for (const e of [-1, 1]) { const u = e * (wide - 0.06); b.tube(metal, [[u, 0.9, 0.02], [u, 0.9, deep - 0.05], [u, foot + 0.9, end], [u, foot, end]], r, { segments: 6 } as never); b.cylinder(metal, [u, -0.02, deep - 0.05], [u, 0.9, deep - 0.05], r * 0.8, { segments: 6, caps: false }); }
}

/** The wall between a house and the next one to the right where it rises over both roofs, in the frame of the first. */
function upstand(house: House, row: Row, body: Rect, models: readonly RoofModel[], step: Vec3): void {
  const { b } = house, [rx, rz] = rightOf(house), high = row.upstand ?? 0.22, x = body.x + body.w / 2 + rx * (body.w / 2 + WALL_OUT), z = body.z + body.d / 2 + rz * (body.d / 2 + WALL_OUT);
  // Along it, from the eaves over the street to those at the back; what it is measured on lies just inside each of the two houses.
  const past = models.some((m) => (m.roof.gutters ?? m.finish !== 'tile') && m.finish !== 'thatch') ? 0.17 : 0.07, reach = (way: 1 | -1): number => way * past + (rx !== 0 ? (way > 0 ? Math.max(...models.map((m) => m.over.z1)) : Math.min(...models.map((m) => m.over.z0))) : way > 0 ? Math.max(...models.map((m) => m.over.x1)) : Math.min(...models.map((m) => m.over.x0))), from: Vec2 = rx !== 0 ? [x, reach(1)] : [reach(-1), z], to: Vec2 = rx !== 0 ? [x, reach(-1)] : [reach(1), z];
  /** Tiles and gutters reach past the edge of the roof, and the wall past them. */
  const inside = (px: number, pz: number): Vec2 => (rx !== 0 ? [px, Math.max(reach(-1) + past, Math.min(reach(1) - past, pz))] : [Math.max(reach(-1) + past, Math.min(reach(1) - past, px)), pz]);
  const here = (what: 'under' | 'top', px: number, pz: number): number => highest(models, ...inside(px - rx * 0.4, pz - rz * 0.4), what), there = (what: 'under' | 'top', px: number, pz: number): number => highest(models, ...inside(px - step[0] + rx * 0.4, pz - step[2] + rz * 0.4), what) + step[1];
  const tops = profile(from, to, (px, pz) => Math.max(here('top', px, pz), there('top', px, pz)) + high), feet = profile(from, to, (px, pz) => Math.min(here('under', px, pz), there('under', px, pz)) - 0.12);
  const material = body as { material?: string; color?: string }, brick = b.batch(SKY, claddingSurface((row.party ?? 'brick') as never, row.partyColor ?? (house.palette.cladding === 'brick' ? material.color ?? house.palette.wall : '#8d5a44'))), stone = b.batch(SKY, { finish: 'concrete', color: '#a7a299' }), half = PARTY / 2;
  const off = (p: Vec3, by: number): Vec3 => [p[0] + rx * by, p[1], p[2] + rz * by], ring = [...feet, ...[...tops].reverse()], turned = rx !== 0 ? rx > 0 : rz > 0;
  // Walked from the first eave, the side to the right of the row is seen counter-clockwise where the row runs east.
  const right = ring.map((p) => off(p, half)), left = ring.map((p) => off(p, -half));
  b.polygon(brick, turned ? right : [...right].reverse(), { bake: false }); b.polygon(brick, turned ? [...left].reverse() : left, { bake: false });
  const band = (p: Vec3, q: Vec3): void => { const quad = [off(p, -half), off(p, half), off(q, half), off(q, -half)]; b.polygon(brick, turned ? quad : quad.reverse(), { bake: false }); };
  band(feet[0]!, tops[0]!); band(tops.at(-1)!, feet.at(-1)!);
  for (let i = 0; i + 1 < feet.length; i++) band(feet[i + 1]!, feet[i]!);
  // Coping stones over it, a little wider, with their ends out over the wall's.
  const run = tops.map((p): Vec3 => [p[0], p[1] - 0.004, p[2]]);
  b.sweep(stone, [[-half - 0.045, 0], [-half - 0.045, 0.055], [0, 0.075], [half + 0.045, 0.055], [half + 0.045, 0]], run, { occlude: false });
}
