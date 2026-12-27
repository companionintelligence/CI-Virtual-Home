import { planHome } from '../../homePlan';
import type { House } from '../../house/context';
import { buildHouse, lotOf } from '../../house/planHouse';
import type { HouseSpec } from '../../house/types';
import { parseHomeSpec, type HomeSpecInput } from '../../schema/HomeSpec';
import { NOBODY, readStaff, type People } from './people';
import { readPlace, type Place, type Planned } from './place';

/** What the rules need of a plan, without the drawing of it. */
const planned = (house: House): Planned => ({
  id: house.spec.id, name: house.spec.name, rooms: house.zones, openings: house.openings, glazing: house.glazing, colliders: house.b.colliders, walkable: house.walkable, waters: house.waters, plants: house.plants, ground: lotOf(house), items: house.items, neighbours: house.neighbours,
});

const isHouse = (spec: HouseSpec | HomeSpecInput): spec is HouseSpec => 'levels' in spec;

/** Plans a home, an office or the hillside home from its file and measures it. Half the facets on round things are enough for that. */
export function readSpec(spec: HouseSpec | HomeSpecInput, people: People = NOBODY): Place {
  if (!isHouse(spec)) return readPlace({ plan: planHome(parseHomeSpec(spec), 4, 0.3), house: null, people, office: false });
  const house = buildHouse(spec, 0.3), told = spec as HouseSpec & { use?: string; office?: { headcount?: number } }, office = told.use === 'office';
  return readPlace({ plan: planned(house), house, people: office && people.staff === 0 ? { ...readStaff(told.office?.headcount ?? 0), wants: people.wants } : people, office });
}
