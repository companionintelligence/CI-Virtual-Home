import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { planHome } from '../src/scene/homePlan';
import { coastalHillside } from '../src/scene/homes/coastalHillside';
import { planHouse } from '../src/scene/house/planHouse';
import { OFFICES, planOffice } from '../src/scene/office/index';
import type { HomePlan } from '../src/scene/plan';
import { LOOSE } from '../src/scene/portals';
import { parseHomeSpec } from '../src/scene/schema/HomeSpec';
import { seeded } from '../src/scene/noise';
import { missing, viewsOf } from './support/views';

const homes = readdirSync('public/homes').filter((f) => f.endsWith('.json') && f !== 'index.json').map((f) => f.slice(0, -5));
const places: [string, () => HomePlan][] = [
  ...homes.map((id): [string, () => HomePlan] => [id, () => planHouse(JSON.parse(readFileSync(`public/homes/${id}.json`, 'utf8')), { quality: 0.5 })]),
  ...OFFICES.map(({ id }): [string, () => HomePlan] => [id, () => planOffice(id, { quality: 0.5 })]),
  ['the coastal home', () => planHome(parseHomeSpec(coastalHillside), undefined, 0.5)],
];

describe.concurrent.each(places)('what is drawn of %s', (_, plan) => {
  const home = plan();
  it('holds everything that can be seen, directly and in the floor', { timeout: 60_000 }, () => {
    const random = seeded(5), views = viewsOf(home, 4, 14, random), rays = 1500, { misses, drawn, all } = missing(home, views, rays, random), sum = (list: number[]): number => list.reduce((a, b) => a + b, 0);
    // A slit in the shell a few millimetres wide may show a line of the next room to one ray in ten thousand.
    expect(misses.slice(0, 5).map(({ view, mirrored, zone, at }) => `${view.from?.name ?? 'garden'}${mirrored ? ', in the floor,' : ''} at ${view.eye.map((v) => v.toFixed(2))} misses ${home.rooms[zone]?.name ?? 'the land'} at ${at.map((v) => v.toFixed(2))}`).slice(0, misses.length > views.length * rays * 1e-4 ? 5 : 0)).toEqual([]);
    expect(sum(drawn)).toBeLessThan(sum(all));
  });
  it('sorts each batch into parts that follow one another', () => {
    for (const { ranges, indices } of home.batches) {
      let at = 0;
      for (const range of ranges) { expect(range.start).toBe(at); expect(range.count).toBeGreaterThan(0); at += range.count; }
      expect(at).toBe(indices.length);
      const loose = ranges.map((r) => r.part === LOOSE);
      expect(loose.lastIndexOf(true)).toBeLessThan(loose.includes(false) ? loose.indexOf(false) : ranges.length);
    }
  });
});
