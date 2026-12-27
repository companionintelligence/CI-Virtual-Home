import { wintered } from '../foliage/species';
import type { House } from './context';
import { buildBarriers } from './site/barriers';
import { boatsOn, launch } from './site/boat';
import { buildQuays, closeLot } from './site/bounds';
import { openCaptures } from './site/captures';
import { Garden } from './site/garden';
import { buildClimb, planClimbs } from './site/gardenStairs';
import { digStoreys } from './site/groundwork';
import { buildNeighbours, plantLand } from './site/neighbours';
import { placeObjects } from './site/objects';
import { buildParts } from './site/parts';
import { buildWaterside, clearWaterside } from './site/parts/waterside';
import { buildPaving } from './site/paving';
import { Planting } from './site/planting';
import { buildDecks, buildFlights, buildStairFlights, buildStilts, buildTerraces, layEarth, planFlights, planTops } from './site/raised';
import { buildRetaining } from './site/retaining';
import { offsetLoop } from './site/shapes';
import { buildStreet } from './site/street';
import { buildStructures } from './site/structures';
import { buildWaters, planWaters, spillStrip } from './site/water';
import { World } from './site/world';

/** Everything outside a home's walls: the garden its spec lists, and the street and land around it. Returns what the garden has taken up. */
export function buildSite(house: House): Garden {
  const g = new Garden(house), boats = boatsOn(g);
  planTops(g, (entry) => boats.some((boat) => boat.parts.has(entry)));
  g.claimHouse();
  planClimbs(g);
  layEarth(g);
  house.walkable.push({ rect: g.lot, y: g.grade, ...(house.spec.lot.land && { ground: true as const }) });
  const waters = planWaters(g), flights = planFlights(g), world = new World(g);
  house.lakeAt = (x, z) => world.waterAt(x, z);
  world.dig();
  digStoreys(g);
  buildRetaining(g, g.climbs, waters.flatMap((w) => { const strip = spillStrip(w); return strip ? [strip] : []; }));
  for (const climb of g.climbs) buildClimb(g, climb);
  // A hot tub's staves stand outside its water, and need the room.
  const basins = waters.map((w) => (w.kind === 'hottub' ? { ...w, outline: offsetLoop(w.outline, 0.19) } : w));
  buildTerraces(g, basins);
  buildDecks(g, basins);
  buildStilts(g);
  buildPaving(g, basins);
  buildFlights(g, flights);
  buildStairFlights(g);
  launch(g, boats, waters);
  buildWaters(g, waters);
  buildQuays(world);
  buildBarriers(g);
  buildParts(g);
  buildWaterside(world, waters);
  closeLot(world);
  const troughs = buildStructures(g);
  placeObjects(g, waters);
  new Planting(g, world, troughs).build();
  buildStreet(world, buildNeighbours(world));
  plantLand(world);
  clearWaterside(g);
  openCaptures(world);
  if (house.spec.lot.winter) {
    house.trodden.push(...g.hard.filter((h) => h.kind === 'path' || h.kind === 'steps' || h.kind === 'door').map((h) => h.outline));
    house.plants.splice(0, Infinity, ...house.plants.flatMap((plant) => wintered(plant) ?? []));
  }
  return g;
}
