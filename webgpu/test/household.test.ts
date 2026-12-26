import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { HouseSpec } from '../src/scene/house/types';

const read = (file: string) => JSON.parse(readFileSync(join(import.meta.dirname, '..', file), 'utf8'));
type Resident = { id: string; age: number; sleepsIn?: string };
/** Who sleeps elsewhere than the older story data says. */
const MOVED: Record<string, string> = { 'bgfamily/steve': 'Steve’s Room', 'flowerycottage/malia': 'Garden Bedroom', 'flowerycottage/sione': 'Garden Bedroom' };
/** In a newly designed home the design says who sleeps where. */
const designs: Record<string, { people: { id: string; room?: string }[] }> = read('site/data/designs.json');
const cast: { house: string; members: Resident[] }[] = read('../content/story/casting.json').families;

describe.each(cast)('$house', ({ house, members }) => {
  const spec: HouseSpec = read('public/homes/' + house + '.json');
  const rooms = spec.levels.flatMap(level => level.rooms ?? []).filter(room => !('whose' in room));
  it('has a full length bed for every grown resident and a separate place for each child', () => {
    const assigned = members.map(m => ({ ...m, sleepsIn: designs[house]?.people.find(p => p.id === m.id)?.room ?? MOVED[`${house}/${m.id}`] ?? m.sleepsIn }));
    for (const name of new Set(assigned.map(m => m.sleepsIn))) {
      expect(name).toBeTruthy();
      const people = assigned.filter(m => m.sleepsIn === name);
      // A plain wooden bed of 1.4 m or more is one for two, whatever its kind is called.
      const beds = rooms.filter(r => r.name === name).flatMap(r => r.items ?? []).map(i => (i.type === 'single-bed' && Number(i.w ?? 0) >= 1.4 ? 'platform-bed' : i.type));
      const cribs = beds.filter(t => t === 'crib' || t === 'crate-cot').length;
      const singles = beds.filter(t => ['single-bed', 'loft-bed', 'house-bed', 'daybed'].includes(t)).length;
      const bunks = beds.filter(t => t === 'bunk-bed').length;
      const doubles = beds.filter(t => /^(platform|headboard|sleigh|upholstered|four-poster|canopy)-bed$/.test(t)).length;
      const babies = people.filter(m => m.age < 2).length;
      // In the first year a child lies between bars. One who climbs over them has a cot without sides, a hand above the floor.
      const low = beds.filter(t => t === 'toddler-bed').length;
      expect(cribs, name).toBeGreaterThanOrEqual(people.filter(m => m.age < 1).length);
      expect(cribs + low, name).toBeGreaterThanOrEqual(babies);
      expect(singles + 2 * (bunks + doubles), name).toBeGreaterThanOrEqual(people.length - babies);
    }
  });
});
