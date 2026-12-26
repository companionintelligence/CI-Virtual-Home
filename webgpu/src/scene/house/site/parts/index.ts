import type { Entry, Garden } from '../garden';
import { buildRiverBank } from './bank';
import { buildFloodlight, buildPitch, buildScoreboard } from './pitch';
import { buildCarried, buildRakingPosts } from './legs';
import { withHouse } from '../structures';
import { buildArcade, buildCanopy } from './canopy';
import { buildArea, buildCornerEntrance, buildSteppedLane } from './fronts';
import { buildBirds } from './birds';
import { buildCropRows } from './rows';
import { buildStarterBars, buildStringLine } from './crossing';
import { buildBollards, buildFieldWall, buildGate, buildRailings, buildStile } from './gates';
import { buildGalleryBlock } from './gallery';
import { buildGlasshouse } from './glasshouse';
import { buildBusShelter, buildFlagpole, buildWeathercock } from './landmarks';
import { buildEspalier, buildOrchard, buildPleached, buildTerraceBeds, buildTopiary } from './trained';
import { buildRainChain, buildRainTank } from './rain';
import { buildPumpkin, buildSheep, buildSunflowers } from './riverside';
import { buildDockCrane, buildQuay } from './harbour';
import { buildFootbridge, buildLoadingDock, buildSittingSteps } from './walks';
import { buildGardenWall } from './walls';
import { isAfloat } from './waterside';

/** The builders of the parts that `../../parts` describes, by type. */
const BUILDERS: Readonly<Record<string, (g: Garden, entry: Entry) => void>> = {
  'garden-wall': buildGardenWall, glasshouse: buildGlasshouse, canopy: buildCanopy, arcade: buildArcade, footbridge: buildFootbridge, 'sitting-steps': buildSittingSteps, 'loading-dock': buildLoadingDock,
  'dock-crane': buildDockCrane, 'river-bank': buildRiverBank, stilts: buildCarried, pitch: buildPitch, floodlight: buildFloodlight, scoreboard: buildScoreboard, 'raking-posts': buildRakingPosts, quay: buildQuay, area: buildArea, 'stepped-lane': buildSteppedLane, 'corner-entrance': buildCornerEntrance, 'gallery-block': buildGalleryBlock,
  'bus-shelter': buildBusShelter, weathercock: buildWeathercock, flagpole: buildFlagpole,
  'string-line': buildStringLine, 'starter-bars': buildStarterBars,
  sheep: buildSheep, pumpkin: buildPumpkin, sunflowers: buildSunflowers,
  birds: buildBirds, 'crop-rows': buildCropRows, gate: buildGate, stile: buildStile, bollards: buildBollards, railings: buildRailings, 'field-wall': buildFieldWall,
  'rain-tank': buildRainTank, 'rain-chain': buildRainChain,
  espalier: buildEspalier, pleached: buildPleached, topiary: buildTopiary, orchard: buildOrchard, 'terrace-beds': buildTerraceBeds,
};
/** Those whose leaves grow on wires and stems, clear of the ground. */
const TRAINED: ReadonlySet<string> = new Set(['espalier', 'pleached', 'topiary']);
export const isPart = (type: string): boolean => Object.hasOwn(BUILDERS, type) || isAfloat(type);

/** Walls with gates, glasshouses, canopies, bridges and whatever else of a garden is built rather than set down. */
export function buildParts(g: Garden): void {
  for (const entry of g.entries) if (Object.hasOwn(BUILDERS, entry.item.type)) {
    const { plants } = g.house, from = plants.length;
    // One part with a wrong field goes without the rest of the garden and the street going with it.
    try { withHouse(g, entry.item, () => BUILDERS[entry.item.type]!(g, entry)); } catch (error) { g.problem(`${entry.item.type} ${entry.i} cannot be built: ${error instanceof Error ? error.message : String(error)}`); }
    if (TRAINED.has(entry.item.type)) for (const p of plants.slice(from)) if (p.y !== undefined && p.y > g.groundAt(p.x, p.z) + 0.13) p.held = true;
  }
}
