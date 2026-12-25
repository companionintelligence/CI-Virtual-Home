import { MeshBuilder, PART, type Aabb, type Part } from '../geometry/MeshBuilder';
import { OCCLUSION_DEFAULTS } from '../geometry/occlusionBake';
import { packBatches, type HomePlan, type LotPlan, plotOf } from '../plan';
import { clearCaptures } from './captures';
import { createHouse, type House, whoseIs } from './context';
import { buildFacade } from './facade';
import { buildFeatures } from './features';
import { buildFixtures } from './fixtures';
import { furnish } from './furnish';
import { fitToMetric } from './metric';
import { placeModels } from './models';
import { overview } from './overview';
import { buildRoofs } from './roofs';
import { roofsOf, storeyUnder } from './roofs/model';
import { buildShell } from './shell';
import { buildSite } from './site';
import { buildStairs } from './stairs';
import type { HouseSpec } from './types';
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

/** Plans one of the site's homes from its house file. `sown` hears of the plants long before the rest is planned; a few more may be added after them. */
export function planHouse(source: HouseSpec, { quality = 1, texelsPerMetre = OCCLUSION_DEFAULTS.texelsPerMetre }: PlanOptions = {}, sown?: (sown: Sown) => void): HousePlan {
  const spec = fitToMetric(source), b = new MeshBuilder(quality), house = createHouse(spec, b);
  for (const [name, build] of BUILDERS) {
    // One part that cannot be built must not take the home down with it; the problem is reported instead.
    b.part = PARTS[name] ?? PART.loose;
    try { build(house); } catch (error) { house.problem(`${name}: ${error instanceof Error ? error.stack ?? error.message : String(error)}`); }
    if (name === 'site') sown?.({ seed: hashSeed(spec.id), plants: house.plants, grass: house.grass });
  }
  b.part = PART.loose;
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
  for (const storey of storeys) {
    const rooms = house.levels.filter((l) => storey.levels.includes(l.index)).flatMap((l) => l.rooms);
    storey.empty = rooms.reduce((n, r) => n + (r.spec.items?.length ?? 0), 0) < LIVED_IN || rooms.every((r) => whoseIs(r.spec));
  }
  const { footprint: f } = house, top = Math.max(...house.levels.map((l) => l.top)) + 4, bounds: Aabb = { min: [f.x - 4, -1, f.z - 4], max: [f.x + f.w + 4, top, f.z + f.d + 4] };
  const street = spec.lot.street === 'none' ? null : spec.lot.street ?? spec.entry.side, ground: LotPlan = {
    kind: 'lot', seed: hashSeed(spec.id), w: spec.lot.w, d: spec.lot.d, street, grade: house.grade, cuts: house.cuts, context: spec.lot.context ?? (spec.lot.ground === 'urban' ? 'city' : spec.lot.ground === 'waterfront' ? 'waterfront' : spec.lot.ground === 'desert' ? 'desert' : spec.lot.ground === 'forest' ? 'forest' : 'suburb'),
    cover: spec.lot.ground === 'waterfront' ? 'lawn' : spec.lot.ground ?? 'lawn',
  };
  return {
    id: spec.id, name: spec.name, seed: ground.seed, ...packBatches(b, house.zones, { texelsPerMetre, poolZones: house.waters.filter((w) => w.kind === 'pool').map((w) => w.zone), luminaires: house.luminaires, storeys, lot: plotOf(ground) }), storeys, rooms: house.zones, openings: house.openings, leaves: house.leaves, luminaires: house.luminaires, glazing: house.glazing, colliders: b.colliders, occluders: b.occluders, screens: b.screens,
    walkable: house.walkable, waters: house.waters, plants: house.plants, grass: house.grass, ground, items: house.items, anchors: house.anchors, ...(Object.keys(house.staged).length > 0 && { staged: house.staged }), ...(house.neighbours.length > 0 && { neighbours: house.neighbours }), ...(house.models.length > 0 && { models: house.models }), ...(spec.landings && { landings: spec.landings }), bounds, viewpoint: overview(house, street ?? spec.entry.side), problems: house.problems,
  };
}

const hashSeed = (id: string): number => [...id].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0, 0x811c9dc5);
