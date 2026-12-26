import type { House } from './context';
import { buildBarriers } from './site/barriers';
import { boatsOn, launch } from './site/boat';
import { buildQuays, closeLot } from './site/bounds';
import { openCaptures } from './site/captures';
import { Garden } from './site/garden';
import { buildNeighbours, plantLand } from './site/neighbours';
import { placeObjects } from './site/objects';
import { buildPaving } from './site/paving';
import { Planting } from './site/planting';
import { buildDecks, buildFlights, buildStairFlights, buildStilts, buildTerraces, layEarth, planFlights, planTops } from './site/raised';
import { offsetLoop } from './site/shapes';
import { buildStreet } from './site/street';
import { buildStructures } from './site/structures';
import { buildWaters, planWaters } from './site/water';
import { World } from './site/world';

/** Everything outside a home's walls: the garden its spec lists, and the street and land around it. Returns what the garden has taken up. */
export function buildSite(house: House): Garden {
  const g = new Garden(house), boats = boatsOn(g);
  planTops(g, (entry) => boats.some((boat) => boat.parts.has(entry)));
  g.claimHouse();
  layEarth(g);
  house.walkable.push({ rect: g.lot, y: g.grade });
  const waters = planWaters(g), flights = planFlights(g), world = new World(g);
  world.dig();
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
  closeLot(world);
  const troughs = buildStructures(g);
  placeObjects(g, waters);
  new Planting(g, world, troughs).build();
  buildStreet(world, buildNeighbours(world));
  plantLand(world);
  openCaptures(world);
  return g;
}
