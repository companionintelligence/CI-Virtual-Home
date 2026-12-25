import { PART, buildingPart, type Vec2, type Vec3 } from '../../geometry/MeshBuilder';
import { BUILDINGS } from '../../walls';
import { plantOf, type SpeciesName } from '../../foliage/species';
import { CAR_COLORS, distantCar } from '../../furniture/parts/d/car';
import { placeItem } from '../../furniture/registry';
import type { Rect } from '../../schema/HomeSpec';
import { Builder, planHouse, planTown, plotOf, type Dwelling, type Fine } from './dwelling';
import { along, gap, lengthOf, offsetLine } from './shapes';
import { buildBarns, fencePlots } from './bounds';
import { buildCityGround, type Park } from './city';
import { plotGarden, vineyards, yardOf } from './plots';
import { BACK_ROW, PAVEMENT, buildQuarters, fillQuarters, planQuarters } from './quarters';
import { boulder } from './water';
import { REACH, SKY, type Apron, type Shore, type World } from './world';

/** How far to each side of the lot houses line the street. */
const ROW = 104;
export interface Site { plan: Dwelling; at: Vec2; /** Degrees its front is turned. */ turn: number; plot: Rect; row: 'near' | 'far' | 'back' | 'shore' | 'quarter'; /** Metres from its front to the water, on a far bank. */ ahead?: number }

/** The houses around the lot: beside it, across the street, behind it and over the water, or the blocks of a city. Returns the drives that cross the far walk. */
export function buildNeighbours(world: World): Apron[] {
  const { g, context, city, half, front, street } = world, { b, house } = g, random = house.random('neighbours'), sites: Site[] = [], parks: Park[] = [], aprons: Apron[] = [], dry = context === 'desert', warm = context === 'hillside' || house.palette.style.key === 'mediterranean', rural = context === 'rural', sparse = rural || context === 'forest' || dry;
  const make = (): Dwelling => (city ? planTown(random) : planHouse(random, { warm, dry, big: house.levels.length > 1 })), [setback, varies] = world.setback;
  /** Puts a dwelling down with its front toward the street (1) or away from it (-1), if its plot is free. */
  const put = (plan: Dwelling, x: number, z: number, facing: 1 | -1, row: Site['row'], margin: number): Rect | null => {
    const e = plotOf(plan), plot = facing > 0 ? world.rect(x + e.x0, x + e.x1, z + e.z0, z + e.z1) : world.rect(x - e.x1, x - e.x0, z - e.z1, z - e.z0), [eye] = world.sight, away = Math.hypot(Math.max(plot.x - eye[0], 0, eye[0] - plot.x - plot.w), Math.max(plot.z - eye[1], 0, eye[1] - plot.z - plot.d));
    // Across the street nothing stands between the camera and the home, nor at the edge of its picture.
    const inPicture = row === 'far' && [0, 0.5, 1].some((u) => [0, 0.5, 1].some((v) => world.framed([plot.x + plot.w * u, plot.z + plot.d * v], 0)));
    if (!world.open(plot, margin) || away < 7 || inPicture) return null;
    world.built.push(plot);
    sites.push({ plan, at: world.at(x, z), turn: world.turn + (facing > 0 ? 0 : 180), plot, row });
    return plot;
  };
  if (street) for (const side of [-1, 1] as const) {
    let edge = half + (city ? 0.6 : 3 + random() * 2.5);
    for (let k = 0; edge < ROW && k < (sparse ? 2 : 9); k++) {
      const plan = make(), e = plotOf(plan), z = front - setback - (random() - 0.5) * varies - e.z1, x = side > 0 ? edge - e.x0 : -edge - e.x1, plot = put(plan, x, z, 1, 'near', city ? 0 : 2);
      if (plot && plan.garage) aprons.push({ from: x + plan.garage.side * (plan.w + plan.garage.w) / 2 - plan.garage.w * 0.42, to: x + plan.garage.side * (plan.w + plan.garage.w) / 2 + plan.garage.w * 0.42, near: true });
      // Where a house would stand in the way of the opening view, the plot is a small park.
      if (!plot && city) parks.push({ x0: side > 0 ? edge : -edge - e.x1 + e.x0, x1: side > 0 ? edge + e.x1 - e.x0 : -edge, z0: -front + 0.4, z1: front });
      edge += e.x1 - e.x0 + (city ? (random() < 0.18 ? 3 : 0) : sparse ? 26 + random() * 24 : 3 + random() * 4);
    }
  }
  if (street) for (let x = -ROW + random() * 8; x < ROW;) {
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
  // Behind the first rows the city goes on, block after block.
  const quarters = city ? planQuarters(world, random) : [];
  fillQuarters(world, quarters, sites, random);
  if (city) { buildCityGround(world, sites, parks); buildQuarters(world, quarters, sites, house.random('quarters')); }
  fencePlots(world, sites);
  buildBarns(world);
  const builder = new Builder(b, house.random('dwellings')), [eye] = world.sight, away = ({ plot }: Site): number => Math.hypot(Math.max(plot.x - half, -plot.x - plot.w - half, 0), Math.max(plot.z - front, -plot.z - plot.d - front, 0));
  // The nearest ones can make way where the home is shown opened.
  const nearest = sites.map((site) => ({ site, far: away(site) })).sort((p, q) => p.far - q.far).slice(0, BUILDINGS).map(({ site }) => site);
  for (const site of sites) {
    const { plan, at, turn, row } = site, n = nearest.indexOf(site);
    const base = row === 'quarter' ? g.grade + 0.1 : row === 'near' || row === 'far' ? g.grade : Math.max(world.ground(...at), g.grade - 0.6), y = row === 'shore' && !city ? bank(world, site, base) : base, distance = Math.min(Math.hypot(...at) - Math.max(plan.w, plan.d) / 2 - Math.min(half, front), gap(at, eye) - 8);
    // Nobody stands where a side that faces away from the lot could be seen, except on the street.
    const unseen = [0, 90, 180, 270].map((side) => { if (side === 0 && row === 'near') return false; const a = (turn + side) * Math.PI / 180; return (Math.sin(a) * at[0] + Math.cos(a) * at[1]) / Math.hypot(...at) > 0.3; });
    // The first houses beside the lot turn a whole side to it, and people look into their gardens. A phone gets one of them in full.
    const light = b.quality < 1, beside = plan.kind === 'house' && row === 'near' && n >= 0 && n < (light ? 1 : 4) && away(site) < 11, across = world.local(at)[0], flank = row === 'near' && (beside || Math.abs(across) - plan.w / 2 < half + 1) ? (across > 0 ? 3 : 1) : -1, fine: Fine = beside ? 3 : distance < (city ? 26 : 34) ? 2 : distance < (city ? 49 : 80) ? 1 : 0;
    const build = (): void => b.place([at[0], y, at[1]], turn, () => builder.build(plan, fine, unseen, flank));
    if (n < 0) build(); else { b.part = buildingPart(n); house.neighbours[n] = b.measured(build); b.part = PART.loose; }
    if (plan.kind !== 'house') continue;
    // Drive, walk and bins go with the house they belong to.
    if (n >= 0) b.part = buildingPart(n);
    garden(world, plan, at, turn, row, y);
    if (n >= 0 && n < (light ? 2 : 5) && away(site) < 34 && row !== 'quarter') yard(world, site, y, beside ? (flank === 1 ? 1 : -1) : 0);
    b.part = PART.loose;
    if ((row === 'near' || row === 'far') && !dry && away(site) < 16) b.place([at[0], y, at[1]], turn, () => plotGarden(b, plan, house.random(`plot:${at[0].toFixed(1)},${at[1].toFixed(1)}`)));
  }
  return aprons;
}

/** What tells from over the water that a house stands on land: a mown rise under it, since a level lawn is a line from there, with shrubs at its foot and reeds at the edge. Returns the height of the house. */
function bank(world: World, { at, turn, plan, ahead = 0 }: Site, base: number): number {
  const { b, house } = world.g, random = house.random(`bank:${at[0].toFixed(1)},${at[1].toFixed(1)}`), a = turn * Math.PI / 180, out = (x: number, z: number): Vec2 => [at[0] + x * Math.cos(a) + z * Math.sin(a), at[1] - x * Math.sin(a) + z * Math.cos(a)], z1 = plan.d / 2 + ahead, e = plotOf(plan);
  for (let x = -plan.w / 2 - 3; x < plan.w / 2 + 3; x += 1.7 + random() * 2.6) {
    const reed = random() < 0.45, p = out(x, z1 - (reed ? 0.9 : 2.2 + random() * 2.6)); if (world.wet(p, reed ? 0.3 : 1.4)) continue;
    house.plants.push(plantOf(reed ? 'reed' : (['viburnum', 'laurel', 'juniper', 'hydrangea'] as const)[Math.floor(random() * 4)]!, { x: p[0], z: p[1], y: world.ground(...p) }, random, { height: 1.1 + random() * 1.1 }));
  }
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
  b.place([at[0], y, at[1]], turn, () => yardOf(b, plan, { walk, deep, flank, dry: context === 'desert', warm: context === 'hillside', free, plant: (species, x, z, height) => { const p = out(x, z); if (!g.onLot(...p, -0.7)) house.plants.push(plantOf(species, { x: p[0], z: p[1], y }, random, { height })); } }, random));
  const { garage } = plan;
  if (!garage || row === 'back' || row === 'shore' || !street || random() < 0.2) return;
  // Cars stand before the garage, one beside the other where it is wide.
  const c = garage.side * (plan.w + garage.w) / 2, z0 = plan.d / 2 - garage.back, room = walk - z0;
  if (room > 5.3) { const x = c + (garage.w > 5 ? (random() < 0.5 ? -1 : 1) * 1.35 : 0), p = out(x, z0 + 3.1 + Math.min(1.2, random() * (room - 5.3))); b.place([p[0], y + 0.02, p[1]], turn + (random() < 0.7 ? 180 : 0) + (random() - 0.5) * 3, () => distantCar(b, SKY, Math.floor(random() * 3), CAR_COLORS[Math.floor(random() * CAR_COLORS.length)]!, Math.hypot(...p))); }
}

/** What makes a house lived in: its drive and walk, shrubs along the front, a tree or two. */
function garden(world: World, plan: Dwelling, at: Vec2, turn: number, row: Site['row'], y: number): void {
  const { g, street, front } = world, { b, house } = g, random = house.random(`garden:${at[0].toFixed(1)},${at[1].toFixed(1)}`), a = turn * Math.PI / 180, out = (x: number, z: number): Vec2 => [at[0] + x * Math.cos(a) + z * Math.sin(a), at[1] - x * Math.sin(a) + z * Math.cos(a)], e = plotOf(plan);
  if (street && (row === 'near' || row === 'far')) {
    const v = world.local(at)[1] - front, reach = row === 'near' ? -v : v - street.end, paving = b.batch(SKY, { finish: 'concrete', color: '#b0ada4' }, 'surface', false), garage = plan.garage;
    b.place([at[0], y, at[1]], turn, () => {
      const lay = (x0: number, x1: number, z0: number): void => { if (reach > z0 + 0.2) b.quad(paving, [x0, 0.018, reach], [x1 - x0, 0, 0], [0, 0, z0 - reach], { bake: false }); };
      if (garage) { const c = garage.side * (plan.w + garage.w) / 2; lay(c - garage.w * 0.42, c + garage.w * 0.42, plan.d / 2 - garage.back); }
      lay(plan.door.x - 0.6, plan.door.x + 0.6, plan.d / 2 + (plan.porch ? plan.porch.d : 0.9) + 0.6);
    });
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
    house.plants.push(plantOf(shrubs[Math.floor(random() * shrubs.length)]!, { x: p[0], z: p[1], y }, random, { height: 0.7 + random() * 0.6 }));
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
  const { g, context, front, half } = world, { house } = g, random = house.random('land'), trees = TREES[context]!, woods = WOODS[context]!, tropical = world.shores.some((s) => s.kind === 'sea'), stood: [number, number, number][] = [];
  const plant = (p: Vec2, kinds: readonly SpeciesName[], size: number): boolean => {
    const tree = kinds[Math.floor(random() * kinds.length)]!, tall = TALL[tree]! * size * (0.75 + random() * 0.5), crown = tree === 'cypress' ? 0.8 : tall * 0.27;
    if (!world.room(p, crown) || stood.some(([x, z, r]) => Math.pow(x - p[0], 2) + Math.pow(z - p[1], 2) < Math.pow((r + crown) * 0.82, 2))) return false;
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
function shoreline({ g, half, front }: World, { line, level }: Shore): void {
  const { b, house } = g, random = house.random(`bank:${line.length}`), long = lengthOf(line), beside = half + front;
  for (let s = random() * 4; s < long; s += 2.5 + random() * 9) {
    const { at, dir } = along(line, s), far = Math.hypot(...at), over: Vec2 = [dir[1], -dir[0]], before = Math.abs(at[0]) < half + 1 && Math.abs(at[1]) < front + 1.5;
    if (far > beside + 38) continue;
    const place = (u: number, v: number): Vec2 => [at[0] + dir[0] * u + over[0] * v, at[1] + dir[1] * u + over[1] * v];
    for (let k = 0, n = 1 + Math.floor(random() * 3); k < n; k++) { const [x, z] = place((random() - 0.5) * 1.6, 0.6 + random() * 1.4), r = (0.16 + Math.pow(random(), 2) * 0.42) * (before ? 0.75 : 1); boulder(b, before ? house.yardAt(x, z) : SKY, [x, z], level - r * 0.35, r, random, undefined, 0.6); }
    // Tall reeds would close the view over the water in front of the garden.
    if (random() < (before ? 0.2 : 0.75)) for (let k = 0, n = 4 + Math.floor(random() * 8); k < n; k++) { const [x, z] = place((random() - 0.5) * 3.4, 1.5 + random() * 1.5); house.plants.push(plantOf('reed', { x, z, y: level - 0.25 }, random, { height: (before ? 0.9 : 1.5) + random() * 0.5 })); }
  }
}
