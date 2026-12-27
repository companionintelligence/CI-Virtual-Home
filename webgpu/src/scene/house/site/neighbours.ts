import { PART, buildingPart, type Vec2, type Vec3 } from '../../geometry/MeshBuilder';
import { BUILDINGS } from '../../walls';
import { plantOf, type SpeciesName } from '../../foliage/species';
import { CAR_COLORS, distantCar } from '../../furniture/parts/d/car';
import { placeItem } from '../../furniture/registry';
import { HELD, type Pad } from '../../landscape/land';
import type { Rect } from '../../schema/HomeSpec';
import { WALL_OUT } from '../metric';
import { Builder, planHouse, planTown, plotOf, type Dwelling, type Fine } from './dwelling';
import { along, gap, lengthOf, offsetLine, resample } from './shapes';
import { buildBarns, fencePlots } from './bounds';
import { buildCityGround, type Park } from './city';
import { buildDocks } from './docks';
import { plotGarden, vineyards, yardOf } from './plots';
import { BACK_ROW, DEEP, FAR_ROW, LANE, PAVEMENT, buildQuarters, fillQuarters, planQuarters } from './quarters';
import { seatRow } from './row';
import { buildSquare, lineSquare, planSquare } from './square';
import { boulder } from './water';
import { REACH, SKY, type Apron, type Shore, type World } from './world';

/** How far to each side of the lot houses line the street. */
const ROW = 104;
export interface Site { plan: Dwelling; at: Vec2; /** Degrees its front is turned. */ turn: number; plot: Rect; row: 'near' | 'far' | 'back' | 'shore' | 'quarter'; /** Metres from its front to the water, on a far bank. */ ahead?: number; /** Which of its sides stands against the home, seen along the street. */ joined?: -1 | 1; /** On a square: the side of it that turns to the street, or -1. */ square?: number; /** Where the lot is not level: the height it stands at, and that of the lowest ground around its walls. */ stands?: { y: number; low: number; /** Whether its ground is made level; or else it stands on a base of stone. */ graded: boolean } }

/** The houses around the lot: beside it, across the street, behind it and over the water, or the blocks of a city. Returns the drives that cross the far walk. */
export function buildNeighbours(world: World): Apron[] {
  const { g, context, city, half, front, street } = world, { b, house } = g, random = house.random('neighbours'), sites: Site[] = [], parks: Park[] = [], aprons: Apron[] = [], dry = context === 'desert', warm = context === 'hillside' || house.palette.style.key === 'mediterranean', rural = context === 'rural', sparse = rural || context === 'forest' || dry;
  const make = (): Dwelling => (city ? planTown(random) : planHouse(random, { warm, dry, big: tall })), [setback, varies] = world.setback,
    // A storey that lies in the bank does not make a street of tall houses.
    lane = front && house.land ? world.ground(...world.at(0, front)) : 0, tall = house.levels.filter((l) => l.floor > lane - 1.2).length > 1;
  /** Puts a dwelling down with its front toward the street (1) or away from it (-1), if its plot is free. */
  const put = (plan: Dwelling, x: number, z: number, facing: 1 | -1, row: Site['row'], margin: number, joined?: -1 | 1): Rect | null => {
    const e = plotOf(plan), plot = facing > 0 ? world.rect(x + e.x0, x + e.x1, z + e.z0, z + e.z1) : world.rect(x - e.x1, x - e.x0, z - e.z1, z - e.z0), [eye] = world.sight, away = Math.hypot(Math.max(plot.x - eye[0], 0, eye[0] - plot.x - plot.w), Math.max(plot.z - eye[1], 0, eye[1] - plot.z - plot.d));
    // Across the street nothing stands between the camera and the home, nor at the edge of its picture.
    const inPicture = row === 'far' && [0, 0.5, 1].some((u) => [0, 0.5, 1].some((v) => world.framed([plot.x + plot.w * u, plot.z + plot.d * v], 0)));
    if (!joined && (!world.open(plot, margin) || away < 7 || inPicture)) return null;
    // On some slopes nobody has built; but a house that shares a wall stands there whatever the slope, or that wall would be seen bare.
    const stands = house.land ? seat(world, plan, x, z, facing, row) ?? (joined ? founded(world, { plan, at: world.at(x, z), turn: world.turn + (facing > 0 ? 0 : 180) }) : null) : undefined;
    if (stands === null) return null;
    world.built.push(plot);
    sites.push({ plan, at: world.at(x, z), turn: world.turn + (facing > 0 ? 0 : 180), plot, row, ...(joined && { joined }), ...(stands && { stands }) });
    return plot;
  };
  const joined = seatRow(world);
  if (street) for (const side of [-1, 1] as const) {
    // In open country a lot may lie by itself: `lot.apart` is how many metres of field lie between it and the first house.
    let edge = half + (house.spec.lot.apart ?? (city ? 0.6 : 3)) + (city ? 0 : random() * 2.5);
    // Past the houses of the home's own row the street goes on as it likes.
    const reach = joined ? (side < 0 ? joined.left : joined.right) : 0, wall = reach > 0 ? null : partyWall(world, side);
    if (reach > 0) edge = Math.max(edge, reach + (city ? 0.02 : 2.5 + random()));
    if (wall) edge = wall.edge;
    for (let k = 0; edge < ROW && k < (sparse ? 2 : 9); k++) {
      const plan = make(), e = plotOf(plan), z = (wall && k === 0 ? wall.front : front - setback - (random() - 0.5) * varies) - e.z1, x = side > 0 ? edge - e.x0 : -edge - e.x1, plot = put(plan, x, z, 1, 'near', city ? 0 : 2, wall && k === 0 ? (side > 0 ? -1 : 1) : undefined);
      if (plot && plan.garage) aprons.push({ from: x + plan.garage.side * (plan.w + plan.garage.w) / 2 - plan.garage.w * 0.42, to: x + plan.garage.side * (plan.w + plan.garage.w) / 2 + plan.garage.w * 0.42, near: true });
      // Where a house would stand in the way of the opening view, the plot is a small park.
      if (!plot && city) parks.push({ x0: side > 0 ? edge : -edge - e.x1 + e.x0, x1: side > 0 ? edge + e.x1 - e.x0 : -edge, z0: -front + 0.4, z1: front });
      edge += e.x1 - e.x0 + (city ? (random() < 0.18 ? 3 : 0) : sparse ? 26 + random() * 24 : 3 + random() * 4);
    }
  }
  const square = planSquare(world, FAR_ROW + LANE + DEEP);
  if (square) lineSquare(world, square, sites);
  if (street) for (let x = -ROW + random() * 8; x < ROW;) {
    // The square and its houses take the place of this row.
    if (square && x < square.x1 + LANE && x + 12.6 > square.x0 - LANE) { x = square.x1 + LANE; continue; }
    const plan = make(), e = plotOf(plan), z = front + street.end + (city ? 1.4 : 6 + random() * 1.6) + (rural ? 6 : 0) + e.z1, wide = e.x1 - e.x0, keep = random() < (rural ? 0.18 : sparse ? 0.5 : 0.96), at = x + e.x1;
    const stands = keep && put(plan, at, z, -1, 'far', city ? 0 : 2);
    if (!stands && city) parks.push({ x0: x, x1: x + wide, z0: front + street.end, z1: front + street.end + 15 });
    if (stands && plan.garage) { const c = at - plan.garage.side * (plan.w + plan.garage.w) / 2; aprons.push({ from: c - plan.garage.w * 0.42, to: c + plan.garage.w * 0.42, near: false }); }
    x += wide + (city ? (random() < 0.15 ? 3 : 0) : sparse ? 9 + random() * 14 : 3.4 + random() * 4);
  }
  const behind = !world.shores.some((s) => world.wet(world.at(0, -front - 8)) || s.sides.length > 1);
  if (behind && !rural && context !== 'forest' && context !== 'hillside') for (let x = -ROW * 0.9 + random() * 8; x < ROW * 0.9;) {
    const plan = make(), e = plotOf(plan), wide = e.x1 - e.x0;
    const stands = random() < (dry ? 0.45 : 0.94) && put(plan, x + e.x1, -front - (city ? 7 : 11) - random() * 3 + e.z0, -1, 'back', city ? 0 : 2);
    if (!stands && city) parks.push({ x0: x, x1: x + wide, z0: -front - BACK_ROW + PAVEMENT, z1: -front - 4.4, cars: true });
    x += wide + (city ? (random() < 0.15 ? 3 : 0) : 3.4 + random() * 4.5);
  }
  // Over the water, houses look back across it.
  for (const shore of world.shores) if (shore.farBank === 'houses') {
    const setback = city ? 5 + random() * 2 : 11 + random() * 3, line = offsetLine(shore.far, setback), long = lengthOf(line), beside = new Set<Rect>();
    let last: { c: Vec2; wide: number } | null = null;
    for (let s = Math.max(0, long / 2 - 130) + random() * 6; s < Math.min(long, long / 2 + 130);) {
      const plan = make(), e = plotOf(plan), { at, dir } = along(line, s + (e.x1 - e.x0) / 2), inland: Vec2 = [dir[1], -dir[0]], turn = Math.atan2(-inland[0], -inland[1]) * 180 / Math.PI, r = Math.max(plan.w, plan.d) * 0.62;
      // Where the shore bends, a house stands further back, until all of it is on dry land.
      const stands = (by: number): Vec2 => [at[0] + inland[0] * (e.z1 + by), at[1] + inland[1] * (e.z1 + by)], back = [0, 2, 4, 7, 11, 16].find((by) => { const m = stands(by); return [e.x0, 0, e.x1].every((x) => [e.z0, 0, e.z1].every((z) => !world.wet([m[0] + dir[0] * x - inland[0] * z, m[1] + dir[1] * x - inland[1] * z], city ? 2 : 3.6))); });
      s += e.x1 - e.x0 + (city ? 0.3 : 4 + random() * 8);
      if (back === undefined) continue;
      const c = stands(back), wide = e.x1 - e.x0, plot = { x: c[0] - r, z: c[1] - r, w: 2 * r, d: 2 * r };
      // Those of a city stand wall to wall.
      if (city && last && gap(last.c, c) < (last.wide + wide) / 2 + 0.1) continue;
      if (!world.built.some((q) => !(city && beside.has(q)) && gap([q.x + q.w / 2, q.z + q.d / 2], c) < (Math.max(q.w, q.d) + r) * 0.62)) { last = { c, wide }; beside.add(plot); world.built.push(plot); sites.push({ plan, at: c, turn, plot, row: 'shore', ahead: setback + back }); }
    }
  }
  buildDocks(world);
  const seats = sites.flatMap((site) => (site.stands?.graded ? [seatPad(world, site, site.stands.y)] : []));
  world.grade(seats.map(({ pad }) => pad));
  for (const place of seats) holdSeat(world, place);
  // Behind the first rows the city goes on, block after block.
  const quarters = city ? planQuarters(world, random, square) : [];
  fillQuarters(world, quarters, sites, random);
  if (city) { buildCityGround(world, sites, parks); buildQuarters(world, quarters, sites, house.random('quarters')); if (square) buildSquare(world, square); }
  fencePlots(world, sites);
  buildBarns(world);
  const builder = new Builder(b, house.random('dwellings')), [eye] = world.sight, away = ({ plot }: Site): number => Math.hypot(Math.max(plot.x - half, -plot.x - plot.w - half, 0), Math.max(plot.z - front, -plot.z - plot.d - front, 0));
  // The nearest ones can make way where the home is shown opened.
  const nearest = sites.map((site) => ({ site, far: away(site) })).sort((p, q) => p.far - q.far).slice(0, BUILDINGS - house.neighbours.length).map(({ site }) => site), first = house.neighbours.length;
  for (const site of sites) {
    const { plan, at, turn, row } = site, place = nearest.indexOf(site), n = place < 0 ? -1 : first + place;
    const base = site.stands ? site.stands.y : house.land ? (site.stands = founded(world, site)).y : row === 'quarter' ? g.grade + 0.1 : row === 'near' || row === 'far' ? g.grade : Math.max(world.ground(...at), g.grade - 0.6), y = row === 'shore' && !city ? bank(world, site, base) : base, distance = Math.min(Math.hypot(...at) - Math.max(plan.w, plan.d) / 2 - Math.min(half, front), gap(at, eye) - 8);
    // Nobody stands where a side that faces away from the lot could be seen, except on the street.
    const unseen = [0, 90, 180, 270].map((side) => { if (side === 0 && row === 'near') return false; const a = (turn + side) * Math.PI / 180; return (Math.sin(a) * at[0] + Math.cos(a) * at[1]) / Math.hypot(...at) > 0.3; });
    // The first houses beside the lot turn a whole side to it, and people look into their gardens. A phone gets one of them in full.
    const light = b.quality < 1, beside = plan.kind === 'house' && row === 'near' && place >= 0 && place < (light ? 1 : 4) && away(site) < 11, across = world.local(at)[0], flank = row === 'near' && (beside || Math.abs(across) - plan.w / 2 < half + 1) ? (across > 0 ? 3 : 1) : site.square ?? -1, fine: Fine = site.square !== undefined ? (light ? 1 : 2) : beside ? 3 : distance < (city ? 26 : 34) ? 2 : distance < (city ? 49 : 80) ? 1 : 0;
    const build = (): void => b.place([at[0], y, at[1]], turn, () => { builder.build(plan, fine, unseen, flank); if (house.land) plinth(world, site, y); });
    if (n < 0) build(); else { b.part = buildingPart(n); house.neighbours[n] = b.measured(build); b.part = PART.loose; }
    if (plan.kind !== 'house') continue;
    // Drive, walk and bins go with the house they belong to.
    if (n >= 0) b.part = buildingPart(n);
    garden(world, plan, at, turn, row, y);
    if (place >= 0 && place < (light ? 2 : 5) && away(site) < 34 && row !== 'quarter') yard(world, site, y, beside ? (flank === 1 ? 1 : -1) : 0);
    b.part = PART.loose;
    if ((row === 'near' || row === 'far') && !dry && away(site) < 16) b.place([at[0], y, at[1]], turn, () => plotGarden(b, plan, house.random(`plot:${at[0].toFixed(1)},${at[1].toFixed(1)}`)));
  }
  return aprons;
}

/** How far a house may stand over the ground behind it on a base of stone, how deep it may be set into a hill, and how far from its street it may lie above and below. */
const OVER = 4.4, INTO = 3.4, ABOVE = 1.1, BELOW = 0.35;
/** How high such a house stands between the lowest and the highest place under its walls. */
const SET = 0.36;
/** Metres from the line of the street over which a front garden comes to the height of its house, and what a house keeps around it. */
const RISES = 5, ROUND = 1.3;

/** The height a house takes on ground that is not level: near that of its street, so that a car gets in, and as near to its ground as that lets it. Null where the ground is too steep to build on, or the house would stand in the view. */
function seat(world: World, plan: Dwelling, x: number, z: number, facing: 1 | -1, row: Site['row']): NonNullable<Site['stands']> | null {
  const e = plotOf(plan), { ground, country, street } = world, heights = [e.x0, 0, e.x1].flatMap((u) => [-plan.d / 2, 0, plan.d / 2].map((v) => ground(...world.at(x + facing * u, z + facing * v)))), mean = heights.reduce((p, q) => p + q, 0) / heights.length, low = Math.min(...heights), high = Math.max(...heights);
  const beside = street && (row === 'near' || row === 'far') ? world.level(x) : null, y = beside === null ? mean + (high - mean) * 0.4 : Math.min(beside + ABOVE, Math.max(beside - BELOW, mean));
  if (y - low > OVER || high - y > INTO) return null;
  const at = world.at(x, z);
  // On a hill that a town climbs, the next streets are part of the country.
  if (row === 'back' && country && (country.made.kind === 'cityhill' || !country.clears(...at, y, plan.h + 3))) return null;
  // Where the land opens along the street, nobody has built in front of the view.
  if (row === 'near' && country && !country.clears(...at, y, plan.h)) return null;
  return world.fine(at, Math.max(e.x1 - e.x0, plan.d) / 2 + 9) ? { y, low, graded: true } : { y: low + (high - low) * SET + 0.1, low, graded: false };
}

/** How far such a place may lie over or under the ground beside it before a wall has to hold it. */
const BANK = 0.85;
interface Seat { pad: Pad; y: number; /** Its edges that a wall holds. */ held: readonly (readonly [Vec2, Vec2])[] }

/** The level place of a house: from behind it, with some garden where the hill lets it have one, to where its front garden meets the street. */
function seatPad(world: World, { plan, at, turn, row, joined, stands }: Site, y: number): Seat {
  const e = plotOf(plan), [x, z] = world.local(at), facing = turn === world.turn ? 1 : -1, { half, front, street } = world, toStreet = row === 'near' ? front - RISES - z : row === 'far' && street ? z - front - street.end - RISES : e.z1 + 1.5, falls = y - stands!.low, behind = falls > 1.3 ? -plan.d / 2 - 0.3 : e.z0 - 5.5;
  // Where it shares a wall with the home its place ends in the line of that wall, and is held there before and behind the home.
  const a = x + (facing > 0 ? e.x0 : -e.x1) - (joined === -1 ? 0 : ROUND), c = x + (facing > 0 ? e.x1 : -e.x0) + (joined === 1 ? 0 : ROUND), back = z + facing * behind, head = z + facing * Math.max(plan.d / 2 + 0.6, toStreet), z0 = Math.min(back, head), z1 = Math.max(back, head);
  // The two sides and the back, and the front where no street comes to meet it, each in the way that keeps the place on its left hand and what lies around it on its right.
  const line = (u0: number, v0: number, u1: number, v1: number): [Vec2, Vec2] => [world.at(u0, v0), world.at(u1, v1)], north = line(c, z0, a, z0), south = line(a, z1, c, z1), home = world.g.house.footprint, zs = joined ? [world.local([home.x, home.z])[1], world.local([home.x + home.w, home.z + home.d])[1]] : [0, 0], h0 = Math.min(...zs) - WALL_OUT, h1 = Math.max(...zs) + WALL_OUT, beside = (u: number): [Vec2, Vec2][] => [[z0, Math.min(h0, z1)], [Math.max(h1, z0), z1]].filter(([v0, v1]) => v1! - v0! > 0.2).map(([v0, v1]) => (joined === -1 ? line(u, v0!, u, v1!) : line(u, v1!, u, v0!))), open = row === 'near' || row === 'far';
  const edges = [...(joined === -1 ? beside(a) : [line(a, z0, a, z1)]), ...(joined === 1 ? beside(c) : [line(c, z1, c, z0)]), ...(facing > 0 || !open ? [north] : []), ...(facing < 0 || !open ? [south] : [])], lies = edges.flatMap(([p, q]) => resample([p, q], 1.6).map((v) => world.ground(...v) - y)), walled = joined !== undefined || Math.max(...lies.map(Math.abs)) > BANK;
  return { pad: { rect: world.rect(a, c, z0, z1), y, apart: true, soft: walled ? HELD : Math.max(1.8, Math.min(3, Math.abs(x) - half - Math.max(-e.x0, e.x1) - ROUND)) }, held: walled ? edges : [], y };
}

/** A wall of field stone along the edges of a level place, wherever it stands over the ground beside it or is cut into the hill. */
function holdSeat(world: World, { held, y }: Seat): void {
  const { b } = world.g, stone = b.batch(SKY, { finish: 'fieldstone', color: '#a0978a' }, 'surface', false), plain = { bake: false, occlude: false } as const;
  for (const [from, to] of held) {
    const points = resample([from, to], 1.5), far = Math.hypot((from[0] + to[0]) / 2, (from[1] + to[1]) / 2) > 90;
    if (far && b.quality < 1) continue;
    const out = (p: Vec2): Vec2 => { const l = gap(from, to) || 1; return [p[0] - (to[1] - from[1]) / l * 0.5, p[1] + (to[0] - from[0]) / l * 0.5]; };
    for (let k = 0; k + 1 < points.length; k++) {
      const p = points[k]!, q = points[k + 1]!, [y0, y1] = [world.ground(...out(p)), world.ground(...out(q))], low = Math.min(y0, y1, y), high = Math.max(y0, y1, y);
      if (high - low < 0.14) continue;
      const l = gap(p, q), turn = Math.atan2(-(q[1] - p[1]), q[0] - p[0]) * 180 / Math.PI;
      b.place([p[0], 0, p[1]], turn, () => b.box(stone, [-0.02, low - 0.4, -0.05], [l + 0.02, high + 0.12, HELD + 0.05], { ...plain, skip: ['B'] }));
    }
  }
}

/** How a house stands beyond the ground that can be made level: set into the hill behind it, with its door not far over the ground before it. */
function founded(world: World, { plan, at, turn }: Pick<Site, 'plan' | 'at' | 'turn'>): NonNullable<Site['stands']> {
  const a = turn * Math.PI / 180, e = plotOf(plan), heights = [e.x0, 0, e.x1].flatMap((x) => [-plan.d / 2, 0, plan.d / 2].map((z) => world.ground(at[0] + x * Math.cos(a) + z * Math.sin(a), at[1] - x * Math.sin(a) + z * Math.cos(a))));
  const low = Math.min(...heights), high = Math.max(...heights);
  return { y: low + (high - low) * SET + 0.1, low, graded: false };
}

/** Stone under the walls of a house, down to the lowest ground around it. */
function plinth(world: World, { plan, stands, at }: Site, y: number): void {
  const { b } = world.g, { w, d, garage } = plan, low = Math.min(stands?.low ?? y, world.ground(...at)) - y - 0.7;
  if (low > -0.78) return;
  const stone = b.batch(SKY, { finish: 'fieldstone', color: '#9a9184' }, 'surface', false), of = (x0: number, x1: number, z0: number, z1: number): void => b.box(stone, [x0, low, z0], [x1, -0.02, z1], { bake: false, occlude: false, skip: ['B', 'T'] });
  of(-w / 2 - 0.06, w / 2 + 0.06, -d / 2 - 0.06, d / 2 + 0.06);
  if (garage) { const c = garage.side * (w + garage.w) / 2; of(c - garage.w / 2 - 0.06, c + garage.w / 2 + 0.06, -d / 2 + 0.4, d / 2 - garage.back + 0.04); }
}

/** Where the house next door begins and its front stands, if it shares a wall with this one. */
function partyWall(world: World, side: -1 | 1): { edge: number; front: number } | null {
  const { g, half, city } = world, { row } = g.house.spec.lot, { x, z, w, d } = g.house.footprint;
  if (!row || (row !== 'both' && row !== (side < 0 ? 'left' : 'right'))) return null;
  const ends = [world.local([x, z]), world.local([x + w, z + d])], edge = Math.max(...ends.map((p) => p[0] * side)) + WALL_OUT + 0.005;
  if (!city || half - edge > 0.6) { if (side > 0 || row === 'left') g.problem(city ? `a row of houses needs a lot as wide as the house: ${(half - edge).toFixed(1)} m are left beside it` : 'only a lot in a city stands in a row'); return null; }
  return { edge, front: Math.max(...ends.map((p) => p[1])) + WALL_OUT };
}

/** What tells from over the water that a house stands on land: a mown rise under it, since a level lawn is a line from there, with shrubs at its foot and reeds at the edge. Returns the height of the house. */
function bank(world: World, { at, turn, plan, ahead = 0 }: Site, base: number): number {
  const { b, house } = world.g, random = house.random(`bank:${at[0].toFixed(1)},${at[1].toFixed(1)}`), a = turn * Math.PI / 180, out = (x: number, z: number): Vec2 => [at[0] + x * Math.cos(a) + z * Math.sin(a), at[1] - x * Math.sin(a) + z * Math.cos(a)], z1 = plan.d / 2 + ahead, e = plotOf(plan);
  for (let x = -plan.w / 2 - 3; x < plan.w / 2 + 3; x += 1.7 + random() * 2.6) {
    const reed = random() < 0.45, p = out(x, z1 - (reed ? 0.9 : 2.2 + random() * 2.6)); if (world.wet(p, reed ? 0.3 : 1.4)) continue;
    house.plants.push(plantOf(reed ? 'reed' : (['viburnum', 'laurel', 'juniper', 'hydrangea'] as const)[Math.floor(random() * 4)]!, { x: p[0], z: p[1], y: world.ground(...p) }, random, { height: 1.1 + random() * 1.1 }));
  }
  // On a slope it stands high enough.
  if (house.land) return base;
  const rise = 1.3 + random() * 0.5, top = base + rise - 0.02, foot = base - 0.5;
  // Steeper where the shore comes near.
  const share = [1, 0.6, 0.3].find((k) => [e.x0 - 4.2 * k, 0, e.x1 + 4.2 * k].every((x) => [e.z0 - 4.7 * k, 0, e.z1 + 5.8 * k].every((z) => !world.wet(out(x, z), 0.4))));
  if (share === undefined) return base;
  const [x0, x1, z0, front] = [e.x0 - share, e.x1 + share, e.z0 - 1.5 * share, e.z1 + 1.2 * share], [u0, u1, v0, v1] = [x0 - 3.2 * share, x1 + 3.2 * share, z0 - 3.2 * share, front + 4.6 * share];
  const lawn = b.batch(SKY, { finish: 'lawn', color: '#41531e' }, 'surface', false), sheet = (...points: Vec3[]): void => b.polygon(lawn, points, { bake: false });
  b.place([at[0], 0, at[1]], turn, () => {
    sheet([x0, top, front], [x1, top, front], [x1, top, z0], [x0, top, z0]); sheet([u0, foot, v1], [u1, foot, v1], [x1, top, front], [x0, top, front]); sheet([u1, foot, v0], [u0, foot, v0], [x0, top, z0], [x1, top, z0]);
    sheet([u1, foot, v1], [u1, foot, v0], [x1, top, z0], [x1, top, front]); sheet([u0, foot, v0], [u0, foot, v1], [x0, top, front], [x0, top, z0]);
  });
  return base + rise;
}

/** The garden of a house next door: what `yardOf` lays out, with its plants and the car on its drive. `flank` 1 or -1 is the side toward the lot, 0 none. */
function yard(world: World, { plan, at, turn, row }: Site, y: number, flank: -1 | 0 | 1): void {
  const { g, street, front, context } = world, { b, house } = g, random = house.random(`yard:${at[0].toFixed(1)},${at[1].toFixed(1)}`), a = turn * Math.PI / 180, out = (x: number, z: number): Vec2 => [at[0] + x * Math.cos(a) + z * Math.sin(a), at[1] - x * Math.sin(a) + z * Math.cos(a)], v = world.local(at)[1];
  const walk = street && (row === 'near' || row === 'far') ? (row === 'near' ? front - v : v - front - street.end) : plan.d / 2 + 5, behind = row === 'near' ? v + front - plan.d / 2 : 14;
  // As far back as the ground is dry and level.
  let deep = 0;
  while (deep < Math.min(13, behind - 0.8) && [-1, 0, 1].every((s) => { const p = out(s * plan.w / 2, -plan.d / 2 - deep - 0.5); return !world.wet(p, 2.6) && Math.abs(world.ground(...p) - y) < 0.22; })) deep += 0.5;
  const free = (x: number, z: number, r: number): boolean => { const p = out(x, z); return !house.plants.some((q) => q.height > 2 && Math.hypot(q.x - p[0], q.z - p[1]) < r); };
  b.place([at[0], y, at[1]], turn, () => yardOf(b, plan, { walk, deep, flank, dry: context === 'desert', warm: context === 'hillside', free, plant: (species, x, z, height) => { const p = out(x, z); if (!g.onLot(...p, -0.7)) house.plants.push(plantOf(species, { x: p[0], z: p[1], y: house.land ? world.ground(...p) : y }, random, { height })); } }, random));
  const { garage } = plan;
  if (!garage || row === 'back' || row === 'shore' || !street || random() < 0.2) return;
  // Cars stand before the garage, one beside the other where it is wide.
  const c = garage.side * (plan.w + garage.w) / 2, z0 = plan.d / 2 - garage.back, room = walk - z0;
  if (room > 5.3) { const x = c + (garage.w > 5 ? (random() < 0.5 ? -1 : 1) * 1.35 : 0), z = z0 + 3.1 + Math.min(1.2, random() * (room - 5.3)), p = out(x, z), way = turn + (random() < 0.7 ? 180 : 0) + (random() - 0.5) * 3, kind = Math.floor(random() * 3), color = CAR_COLORS[Math.floor(random() * CAR_COLORS.length)]!;
    // It stands on the ground that its wheels find, and nobody parks where that is too steep.
    const under = house.land ? [-1.35, 1.35].flatMap((l) => [-0.75, 0.75].map((k) => world.ground(...out(x + k, z + l)))) : [y], high = Math.max(...under);
    if (high - Math.min(...under) < 0.14) b.place([p[0], high + (house.land ? 0.05 : 0.02), p[1]], way, () => distantCar(b, SKY, kind, color, Math.hypot(...p)));
  }
}

/** What makes a house lived in: its drive and walk, shrubs along the front, a tree or two. */
function garden(world: World, plan: Dwelling, at: Vec2, turn: number, row: Site['row'], y: number): void {
  const { g, street, front } = world, { b, house } = g, random = house.random(`garden:${at[0].toFixed(1)},${at[1].toFixed(1)}`), a = turn * Math.PI / 180, out = (x: number, z: number): Vec2 => [at[0] + x * Math.cos(a) + z * Math.sin(a), at[1] - x * Math.sin(a) + z * Math.cos(a)], e = plotOf(plan);
  if (street && (row === 'near' || row === 'far')) {
    const v = world.local(at)[1] - front, reach = row === 'near' ? -v : v - street.end, paving = b.batch(SKY, { finish: 'concrete', color: '#b0ada4' }, 'surface', false), garage = plan.garage;
    // On a slope they follow the front garden down or up to the street.
    const lying = (build: (y: number, over: number) => void): void => { if (house.land) world.drape(() => build(0, 0.05)); else build(y, 0.018); };
    lying((level, over) => b.place([at[0], level, at[1]], turn, () => {
      const lay = (x0: number, x1: number, z0: number): void => { if (reach > z0 + 0.2) b.quad(paving, [x0, over, reach], [x1 - x0, 0, 0], [0, 0, z0 - reach], { bake: false }); };
      if (garage) { const c = garage.side * (plan.w + garage.w) / 2; lay(c - garage.w * 0.42, c + garage.w * 0.42, plan.d / 2 - garage.back); }
      lay(plan.door.x - 0.6, plan.door.x + 0.6, plan.d / 2 + (plan.porch ? plan.porch.d : 0.9) + 0.6);
    }));
  }
  // Wheeled bins wait beside the nearest garages, their lids toward the drive.
  if (plan.garage && row === 'near' && Math.hypot(...at) < 40) for (let k = 0, { side, w, back } = plan.garage; k < (b.quality < 1 ? 1 : 2); k++) {
    const p = out(side * (plan.w / 2 + w + 0.5), plan.d / 2 - back - 0.6 - k * 0.74);
    b.roughly(0.6, () => placeItem({ b, zone: SKY, level: '', item: { type: 'bin', color: k ? '#2f4a63' : '#33403a' }, at: p, floor: y, turn: turn + side * 90 + k * 9 - 4, palette: g.palette, ceiling: 9, seed: 'bin', luminaires: [], items: [], part: b.part }));
  }
  const dry = world.context === 'desert', shrubs: readonly SpeciesName[] = dry ? ['agave', 'yucca', 'prickly-pear'] : world.context === 'hillside' ? ['rosemary', 'boxwood', 'lavender'] : ['viburnum', 'boxwood', 'hydrangea', 'juniper', 'rhododendron'], near = Math.hypot(...at) < 62;
  if (near) for (let x = -plan.w / 2 + 0.7; x < plan.w / 2 - 0.4; x += 1.1 + random() * 0.9) {
    if (Math.abs(x - plan.door.x) < 1.4 || (plan.porch && x > plan.porch.from - 0.4 && x < plan.porch.to + 0.4) || (plan.gable && Math.abs(x - plan.gable.x) < plan.gable.w / 2 + 0.3) || random() < 0.12) continue;
    const p = out(x, plan.d / 2 + 0.62);
    house.plants.push(plantOf(shrubs[Math.floor(random() * shrubs.length)]!, { x: p[0], z: p[1], y: house.land ? world.ground(...p) : y }, random, { height: 0.7 + random() * 0.6 }));
  }
  const trees = TREES[world.context] ?? TREES.suburb!;
  for (const [x, z] of [[(random() - 0.5) * plan.w, e.z1 + 2.6 + random() * 1.4], [(random() - 0.5) * plan.w * 1.2, e.z0 - 4 - random() * 3]] as const) {
    if (random() < 0.28) continue;
    const p = out(x, z), tree = trees[Math.floor(random() * trees.length)]!, tall = TALL[tree]! * (0.7 + random() * 0.5);
    if (Math.abs(x - plan.door.x) > 1.6 && world.room(p, 2.6)) house.plants.push(plantOf(tree, { x: p[0], z: p[1], y: world.ground(...p) }, random, { height: tall }));
  }
}

const TREES: Readonly<Record<string, readonly SpeciesName[]>> = {
  suburb: ['oak', 'linden', 'maple', 'birch', 'spruce', 'oak'], city: ['linden', 'maple', 'birch'], waterfront: ['linden', 'birch', 'pine', 'oak', 'willow'], rural: ['oak', 'linden', 'birch', 'oak'], forest: ['spruce', 'pine', 'birch', 'spruce', 'oak'], hillside: ['olive', 'cypress', 'pine', 'olive'], desert: ['olive', 'fan-palm'],
};
/** Height of a grown tree of each kind, metres. */
const TALL: Readonly<Partial<Record<SpeciesName, number>>> = { oak: 11, linden: 10, maple: 7.5, birch: 10, spruce: 12, pine: 11.5, willow: 9, olive: 5, cypress: 10, 'fan-palm': 7, palm: 9 };
/** Groups of trees on open land by context: how many, how close to the lot, and how far out. */
const WOODS: Readonly<Record<string, { groups: number; from: number; to: number; near: number }>> = {
  suburb: { groups: 34, from: 34, to: 190, near: 0.7 }, city: { groups: 0, from: 30, to: 90, near: 0 }, waterfront: { groups: 34, from: 30, to: 190, near: 0.6 }, rural: { groups: 40, from: 26, to: 240, near: 0.3 }, forest: { groups: 60, from: 18, to: 170, near: 1 }, hillside: { groups: 44, from: 22, to: 190, near: 0.6 }, desert: { groups: 16, from: 26, to: 170, near: 0.1 },
};

/** What grows wild in the desert: kind, how often, and how tall at least and at most. */
const WILD: readonly (readonly [SpeciesName, share: number, low: number, high: number, leaf?: string])[] = [['rosemary', 5, 0.55, 1.15, '#787a52'], ['artemisia', 4, 0.3, 0.48, '#a0a48c'], ['dry-grass', 5, 0.35, 0.62], ['yucca', 2, 0.8, 1.4], ['prickly-pear', 1.6, 0.6, 1], ['agave', 1, 0.5, 0.85], ['saguaro', 0.7, 2.4, 4.4]];
/** Gray scrub and straw in small groups with bare ground between them, and the stones that lie about there. */
function scrub(world: World): void {
  const { g, half, front, street } = world, { b, house } = g, random = house.random('scrub'), sum = WILD.reduce((s, [, share]) => s + share, 0), near = Math.min(half, front) + 3;
  for (let k = 0; k < 96; k++) {
    const a = random() * 2 * Math.PI, r = near + random() * 58, c: Vec2 = [Math.cos(a) * r, Math.sin(a) * r], n = 1 + Math.floor(random() * 3.4);
    for (let i = 0; i < n + 1; i++) {
      const q = random() * 2 * Math.PI, d = i === 0 ? 0 : 0.7 + random() * 2.4, p: Vec2 = [c[0] + Math.cos(q) * d, c[1] + Math.sin(q) * d], v = world.local(p)[1] - front, size = 0.13 + Math.pow(random(), 2) * 0.5;
      if (g.onLot(...p, -0.8) || world.built.some((o) => p[0] > o.x - 0.7 && p[0] < o.x + o.w + 0.7 && p[1] > o.z - 0.7 && p[1] < o.z + o.d + 0.7) || (street && v > -0.7 && v < street.end + 0.7) || world.wet(p, 1)) continue;
      if (i === n) { if (random() < 0.45) boulder(b, SKY, p, world.ground(...p) - size * 0.3, size, random, ['#a98565', '#94714f', '#b6967b'][Math.floor(random() * 3)]!, 0.6); continue; }
      let pick = random() * sum;
      const [species, , low, high, leaf] = WILD.find(([, share]) => (pick -= share) <= 0) ?? WILD[0]!, tall = low + random() * (high - low);
      if (tall > 0.7 && !world.clearView(p, 0.6)) continue;
      house.plants.push(plantOf(species, { x: p[0], z: p[1], y: world.ground(...p) - 0.02 }, random, { height: tall, ...(leaf ? { leaf } : {}) }));
    }
  }
}

/** Trees that close the view: a belt behind the lot, groups farther out, and a line along every far shore. */
export function plantLand(world: World): void {
  const { g, context, front, half, country } = world, { house } = g, random = house.random('land'), trees = TREES[context]!, woods = WOODS[context]!, tropical = world.shores.some((s) => s.kind === 'sea'), stood: [number, number, number][] = [];
  const plant = (p: Vec2, kinds: readonly SpeciesName[], size: number): boolean => {
    const tree = kinds[Math.floor(random() * kinds.length)]!, tall = TALL[tree]! * size * (0.75 + random() * 0.5), crown = tree === 'cypress' ? 0.8 : tall * 0.27;
    if (!world.room(p, crown) || (country && (!country.clears(...p, world.ground(...p), tall) || (country.level !== null && world.ground(...p) < country.level + 0.8))) || stood.some(([x, z, r]) => Math.pow(x - p[0], 2) + Math.pow(z - p[1], 2) < Math.pow((r + crown) * 0.82, 2))) return false;
    stood.push([p[0], p[1], crown]);
    house.plants.push(plantOf(tree, { x: p[0], z: p[1], y: world.ground(...p) - 0.05 }, random, { height: tall }));
    return true;
  };
  if (context === 'hillside') for (const [x, z, r] of vineyards(world)) stood.push([x, z, r]);
  // Right behind the garden and along its sides.
  for (let x = -half - 14; x < half + 14; x += 3.4 + random() * 2.4) if (random() < woods.near) plant(world.at(x, -front - 3.4 - random() * 5), trees, 0.85);
  for (let k = 0; k < woods.groups; k++) {
    const a = random() * 2 * Math.PI, r = woods.from + Math.pow(random(), 1.3) * (woods.to - woods.from) + Math.min(half, front), c: Vec2 = [Math.cos(a) * r, Math.sin(a) * r], n = 2 + Math.floor(random() * 5), kinds = tropical && r < 90 ? [...trees, 'palm' as const] : trees;
    for (let i = 0; i < n; i++) { const q = random() * 2 * Math.PI, d = Math.sqrt(random()) * (3 + n * 1.7); plant([c[0] + Math.cos(q) * d, c[1] + Math.sin(q) * d], kinds, 1.05); }
  }
  // Both ends of the street run into trees.
  if (world.street && !world.city) for (const end of [-1, 1]) for (let k = 0; k < 9; k++) plant(world.at(end * (REACH + 3 + random() * 12), front + world.street.end / 2 + (k - 4) * 4.4), trees, 1.15);
  if (context === 'desert') scrub(world);
  for (const shore of world.shores) if (shore.edge === 'bank') shoreline(world, shore);
  for (const shore of world.shores) if (shore.farBank === 'trees' || (shore.farBank === 'hills' && shore.kind !== 'sea')) {
    const line = offsetLine(shore.far, 3), long = lengthOf(line), reach = Math.min(long / 2, shore.width > 60 ? 210 : 130);
    for (let s = long / 2 - reach; s < long / 2 + reach; s += (shore.width > 60 ? 6.5 : 4.2) + random() * 4) { const { at, dir } = along(line, s), inland = Math.pow(random(), 1.6) * 14; plant([at[0] + dir[1] * inland, at[1] - dir[0] * inland], context === 'city' ? [...trees, 'willow'] : [...trees, 'willow', 'pine'], 1.1); }
  }
}

/** Stones and reeds along a natural bank, in clumps with open water between them. */
function shoreline(world: World, { line, level }: Shore): void {
  const { g, half, front } = world, { b, house } = g, random = house.random(`bank:${line.length}`), long = lengthOf(line), beside = half + front;
  for (let s = random() * 4; s < long; s += 2.5 + random() * 9) {
    const { at: edge, dir } = along(line, s), at: [number, number] = [edge[0], edge[1]], far = Math.hypot(...at), over: Vec2 = [dir[1], -dir[0]];
    // Where the lot itself falls into the lake, the waterline lies that much farther in.
    for (let k = 0; k < 160 && world.flooded(at[0], at[1]) !== null; k++) { at[0] -= over[0] * 0.25; at[1] -= over[1] * 0.25; }
    const before = Math.abs(at[0]) < half + 1 && Math.abs(at[1]) < front + 1.5;
    if (far > beside + 38) continue;
    const place = (u: number, v: number): Vec2 => [at[0] + dir[0] * u + over[0] * v, at[1] + dir[1] * u + over[1] * v];
    for (let k = 0, n = 1 + Math.floor(random() * 3); k < n; k++) { const [x, z] = place((random() - 0.5) * 1.6, 0.6 + random() * 1.4), r = (0.16 + Math.pow(random(), 2) * 0.42) * (before ? 0.75 : 1); boulder(b, before ? house.yardAt(x, z) : SKY, [x, z], level - r * 0.35, r, random, undefined, 0.6); }
    // Tall reeds would close the view over the water in front of the garden.
    if (random() < (before ? 0.2 : 0.75) && g.room(at[0] + over[0] * 2, at[1] + over[1] * 2, 2.5) >= 2.5) for (let k = 0, n = 4 + Math.floor(random() * 8); k < n; k++) { const [x, z] = place((random() - 0.5) * 3.4, 1.5 + random() * 1.5); house.plants.push(plantOf('reed', { x, z, y: world.flooded(x, z) === null ? level - 0.25 : Math.min(level - 0.25, house.landAt(x, z)) }, random, { height: (before ? 0.9 : 1.5) + random() * 0.5 })); }
  }
}
