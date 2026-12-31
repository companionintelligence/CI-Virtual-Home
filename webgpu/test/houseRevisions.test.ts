import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { Site } from '../src/navigation/Site';
import { doorstep, placesOf } from '../src/people/places';
import { planHouse } from '../src/scene/house/planHouse';
import type { HouseSpec } from '../src/scene/house/types';

const home = (id: string) => JSON.parse(readFileSync(join(import.meta.dirname, '../public/homes', id + '.json'), 'utf8')) as HouseSpec;
const rooms = (id: string) => home(id).levels.flatMap(level => level.rooms ?? []);
const pieces = (id: string, name: string) => rooms(id).find(r => r.name === name)?.items?.map(item => item.type) ?? [];

describe('Occupied floor plans', () => {
  it('keeps the Mirage pendant over the copy desk and clear of the two guides', () => {
    const items = rooms('mirage').find(r => r.name === 'Chart room')!.items!;
    const desk = items.find(i => i.type === 'writing-desk')!;
    const lamp = items.find(i => i.type === 'enamel-lamp')!;
    expect(Math.abs(lamp.at[0] - desk.at[0])).toBeLessThan(desk.w! / 2);
    expect(Math.abs(lamp.at[1] - desk.at[1])).toBeLessThan(desk.d! / 2);
    // The enamel shade defaults to a metre of drop when only h is supplied.
    expect(Number('drop' in lamp ? lamp.drop : 1)).toBeLessThanOrEqual(0.5);
  });

  it('starts the guide at the entrance even when the balcony is closer to the camera', () => {
    const plan = planHouse(home('payorote'), { texelsPerMetre: 2 });
    const { space } = new Site(plan, () => 0);
    const entrance = plan.openings.find(o => o.entry)!;
    const start = doorstep(plan, space)!;
    expect(Math.hypot(start[0] - entrance.center[0], start[2] - entrance.center[2])).toBeLessThan(1.4);
    expect(placesOf(plan, space, start).some(p => p.use === 'sit')).toBe(true);
  }, 60_000);

  it.each(['payorote', 'mediterranean'])('%s has an upper door to the balcony', id => {
    expect(home(id).levels[1]!.openings?.some(o => o.type === 'door' && o.side === 'S')).toBe(true);
  });

  it.each([
    ['corner-penthouse', 'Living Room', 4],
    ['studio-loft', 'Dining Nook', 2],
    ['city-one-bed', 'Breakfast Nook', 2],
  ] as const)('%s seats the household at a dining table', (id, name, seats) => {
    const items = pieces(id, name);
    expect(items.some(type => ['round-dining-table', 'bistro-table'].includes(type))).toBe(true);
    expect(items.filter(type => type === 'bentwood-chair').length).toBeGreaterThanOrEqual(seats);
  });

  it('provides shared facilities outside the suites', () => {
    expect(pieces('palms', 'Powder Room')).toContain('shower-cubicle');
    expect(pieces('asymmetry', 'Guest WC')).toEqual(expect.arrayContaining(['pedestal-sink', 'toilet']));
    expect(pieces('valleyview', 'Guest Toilet')).toEqual(expect.arrayContaining(['pedestal-sink', 'toilet']));
    expect(pieces('valleyview', 'Garden Study')).toEqual(expect.arrayContaining(['writing-desk', 'task-chair']));
  });

  it('admits daylight on three sides of the roof pavilion and leaves space to park inside the garage', () => {
    const windows = home('aurora').levels[2]!.openings?.filter(o => o.type === 'window') ?? [];
    expect(new Set(windows.map(o => o.side)).size).toBeGreaterThanOrEqual(3);
    expect(rooms('bghouse-olcia').find(r => r.name === 'Garage')!.bounds.d).toBeGreaterThanOrEqual(5);
  });
});
