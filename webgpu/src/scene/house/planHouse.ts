import { hashSeed } from '../noise';
import { MeshBuilder, PART, type Aabb, type Part } from '../geometry/MeshBuilder';
import { OCCLUSION_DEFAULTS } from '../geometry/occlusionBake';
import { packBatches, type HomePlan, type LotPlan, plotOf } from '../plan';
import { clearCaptures } from './captures';
import { createHouse, type House, whoseIs } from './context';
import { buildFacade } from './facade';
import { buildFeatures } from './features';
import { nooksOf } from './features/bay';
import { buildFixtures } from './fixtures';
import { furnish } from './furnish';
import { fitToMetric } from './metric';
import { placeModels } from './models';
import { overview } from './overview';
import { buildRoofs } from './roofs';
import { roofsOf, storeyUnder } from './roofs/model';
import { buildShell } from './shell';
import { capOver } from './shell/lookout';
import { buildSite } from './site';
import { checkOpenings } from './site/groundwork';
import { buildStairs } from './stairs';
import type { HouseSpec } from './types';
import { layWinter } from './winter';
import { REACH_STEPS, storeysOf } from '../walls';

export interface PlanOptions { /** 1 on desktop, about 0.5 on phones and headsets: scales the segments of curves. */ quality?: number; texelsPerMetre?: number }
/** A plan, and what in its spec could not be built. */
export interface HousePlan extends HomePlan { problems: string[] }

const BUILDERS: readonly (readonly [string, (house: House) => void])[] = [
  ['site', buildSite], ['shell', buildShell], ['stairs', buildStairs], ['facade', buildFacade], ['roofs', buildRoofs], ['features', buildFeatures], ['furniture', furnish], ['models', placeModels], ['fixtures', buildFixtures], ['captures', clearCaptures],
];

/** What they build, where a home is shown opened; the rest is loose. */
const PARTS: Readonly<Record<string, Part>> = { shell: PART.wall, facade: PART.wall, features: PART.wall, roofs: PART.lid };

/** Metres the gutters reach past a roof. */
const GUTTER = 0.16;
/** Metres by which the crown of a chimney, or the flashing around its foot, is wider than its stack. */
const CROWN = 0.2;
/** Pieces of furniture on a storey that somebody lives on; the landing between empty flats has fewer. */
const LIVED_IN = 4;

/** What grows around a home, as far as its lot has been laid out. */
export type Sown = Pick<HomePlan, 'seed' | 'plants' | 'grass'>;

/** The name a design gives as the room of a place that lies outside the house. */
const GARDEN = 'Garden';
/** Marks the points that a design names for its stories, and the Core where it stands among the things of a room and not on a piece of its own. It is seen from where the design says, as one that stands on its side may show its lid, and from its front otherwise. */
function markPlaces(house: House): void {
  const core = house.spec.asDrawn && !house.anchors.some((a) => a.id === 'core') && house.items.find((i) => i.type === 'companion-core'), way = core ? (house.spec.places?.find((p) => p.id === 'companion-core')?.turn ?? core.turn) * Math.PI / 180 : 0;
  if (core) house.anchors.push({ id: 'core', zone: core.zone, at: [core.at[0], core.at[1] + core.size[1] / 2, core.at[2]], facing: [Math.sin(way), 0, Math.cos(way)] });
  for (const { id, level, room: name, at: [x, z], y, turn } of house.spec.places ?? []) {
    const room = house.rooms.find((r) => r.level.id === level && r.name === name), a = turn * Math.PI / 180;
    if (room) house.anchors.push({ id, zone: room.zone, at: [x, room.floor + y, z], facing: [Math.sin(a), 0, Math.cos(a)] });
    // Outside, heights count from the ground, or from the water that stands over it.
    else if (name === GARDEN) house.anchors.push({ id, zone: house.yardAt(x, z), at: [x, Math.max(house.landAt(x, z), house.lakeAt?.(x, z) ?? -Infinity) + y, z], facing: [Math.sin(a), 0, Math.cos(a)] });
    else house.problem(`the place "${id}" is in "${name}" of ${level}, which is no room`);
  }
}

/** Builds all of a home without packing it for drawing: what it takes to measure one, in a fraction of the time. */
export function buildHouse(source: HouseSpec, quality = 1, sown?: (sown: Sown) => void): House {
  const spec = fitToMetric(source), b = new MeshBuilder(quality), house = createHouse(spec, b);
  for (const [name, build] of BUILDERS) {
    // One part that cannot be built must not take the home down with it; the problem is reported instead.
    b.part = PARTS[name] ?? PART.loose; b.near = name !== 'site';
    try { build(house); } catch (error) { house.problem(`${name}: ${error instanceof Error ? error.stack ?? error.message : String(error)}`); }
    if (name === 'site') sown?.({ seed: hashSeed(spec.id), plants: house.plants, grass: house.grass });
  }
  b.part = PART.loose;
  checkOpenings(house);
  markPlaces(house);
  return house;
}

/** The lot of a home as the land around it is drawn from. */
export function lotOf({ spec, grade, cuts, afloat }: House): LotPlan {
  const street = spec.lot.street === 'none' ? null : spec.lot.street ?? spec.entry.side;
  return {
    kind: 'lot', seed: hashSeed(spec.id), w: spec.lot.w, d: spec.lot.d, street, grade, cuts, ...(spec.lot.land && { land: spec.lot.land }), context: spec.lot.context ?? (spec.lot.ground === 'urban' ? 'city' : spec.lot.ground === 'waterfront' ? 'waterfront' : spec.lot.ground === 'desert' ? 'desert' : spec.lot.ground === 'forest' ? 'forest' : 'suburb'),
    cover: spec.lot.ground === 'waterfront' ? 'lawn' : spec.lot.ground ?? 'lawn', ...(afloat && { afloat }),
  };
}

/** Plans one of the site's homes from its house file. `sown` hears of the plants long before the rest is planned; a few more may be added after them. */
export function planHouse(source: HouseSpec, { quality = 1, texelsPerMetre = OCCLUSION_DEFAULTS.texelsPerMetre }: PlanOptions = {}, sown?: (sown: Sown) => void): HousePlan {
  const house = buildHouse(source, quality, sown), { b, spec } = house;
  b.tidy();
  const storeys = storeysOf(house.levels.map((l) => ({ name: l.spec.name ?? '', index: l.index, floor: l.floor, ceiling: l.ceiling, outline: l.spec.footprint })));
  for (const roof of roofsOf(house)) {
    // One that lies on two storeys comes off with the upper one.
    const { over, top, carriers, placed: { stack } } = roof, under = [storeyUnder(house, roof), ...carriers.map((c) => c.level)].map((level) => storeys.findIndex((s) => level && s.levels.includes(level.index))), storey = storeys[Math.max(...under)], steps = [...Array(REACH_STEPS + 1).keys()];
    if (!storey) continue;
    const x0 = over.x0 - GUTTER, z0 = over.z0 - GUTTER, x1 = over.x1 + GUTTER, z1 = over.z1 + GUTTER;
    const tops = steps.flatMap((k) => steps.map((n) => top(x0 + (x1 - x0) * n / REACH_STEPS, z0 + (z1 - z0) * k / REACH_STEPS)));
    storey.roofs = [...storey.roofs ?? [], { x0, z0, x1, z1, low: Math.min(...tops), high: Math.max(...tops), tops, ...(stack && { stack: [stack.x - stack.w / 2 - CROWN, stack.z - stack.d / 2 - CROWN, stack.x + stack.w / 2 + CROWN, stack.z + stack.d / 2 + CROWN] as const }) }];
  }
  for (const level of house.levels) {
    const storey = storeys.find((s) => s.levels.includes(level.index)), { lookout } = level.spec;
    if (!lookout || !storey) continue;
    const { x, z, eave, low, tip } = capOver(level, lookout), steps = Array.from({ length: REACH_STEPS + 1 }, (_, k) => 2 * k / REACH_STEPS - 1);
    storey.roofs = [...storey.roofs ?? [], { x0: x - eave, z0: z - eave, x1: x + eave, z1: z + eave, low, high: tip, tops: steps.flatMap((v) => steps.map((u) => tip - (tip - low) * Math.max(Math.abs(u), Math.abs(v)))) }];
  }
  for (const storey of storeys) {
    const levels = house.levels.filter((l) => storey.levels.includes(l.index)), rooms = levels.flatMap((l) => l.rooms);
    // A lantern room or a lookout is small, and one chair makes it a place to be.
    storey.empty = rooms.reduce((n, r) => n + (r.spec.items?.length ?? 0), 0) < (levels.some((l) => l.spec.aloft || l.spec.lookout) ? 1 : LIVED_IN) || rooms.every((r) => whoseIs(r.spec));
  }
  const { footprint: f } = house, top = Math.max(...house.levels.map((l) => l.top)) + 4, bounds: Aabb = { min: [f.x - 4, Math.min(-1, house.landAround(f, 4).low - 0.5), f.z - 4], max: [f.x + f.w + 4, top, f.z + f.d + 4] };
  const ground = lotOf(house), { winter } = spec.lot;
  if (winter) for (const [what, value, most] of [['snow', winter.snow ?? 0, 0.4], ['frost', winter.frost ?? 0, 1]] as const) if (!(value >= 0 && value <= most)) house.problem(`winter: ${what} is ${value}, it goes from 0 to ${most}${what === 'snow' ? ' (metres)' : ''}`);
  if (winter && ((winter.snow ?? 0) > 0 || (winter.frost ?? 0) > 0)) ground.winter = layWinter(house, ground, winter);
  const nooks = nooksOf(house);
  return {
    id: spec.id, name: spec.name, seed: ground.seed, ...packBatches(b, house.zones, { texelsPerMetre, poolZones: house.waters.filter((w) => w.kind === 'pool').map((w) => w.zone), luminaires: house.luminaires, storeys, lot: plotOf(ground) }), storeys, rooms: house.zones, ...(nooks.length > 0 && { nooks }), openings: house.openings, leaves: house.leaves, luminaires: house.luminaires, glazing: house.glazing, colliders: b.colliders, occluders: b.occluders, screens: b.screens,
    walkable: house.walkable, waters: house.waters, plants: house.plants, grass: house.grass, ground, items: house.items, anchors: house.anchors, ...(Object.keys(house.staged).length > 0 && { staged: house.staged }), ...(house.neighbours.length > 0 && { neighbours: house.neighbours }), ...(house.models.length > 0 && { models: house.models }), ...(spec.landings && { landings: spec.landings }), bounds, viewpoint: overview(house, ground.street ?? spec.entry.side), ...(spec.lot.shows && { shown: spec.lot.shows }), problems: house.problems,
  };
}
