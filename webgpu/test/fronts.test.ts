import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { bring } from '../src/scene/furniture/things';
import { planHouse } from '../src/scene/house/planHouse';
import type { HouseSpec } from '../src/scene/house/types';

it('hangs what a design lists for the front of a fridge on its door', async () => {
  const spec = JSON.parse(readFileSync(new URL('../public/homes/epiphany.json', import.meta.url), 'utf8')) as HouseSpec;
  await bring(spec);
  const { items } = planHouse(spec, { texelsPerMetre: 2 }), [sheet] = items.filter((i) => i.type === 'fridge-sheet'), [fridge] = items.filter((i) => i.type === 'fridge');
  // The fridge looks east. The sheet lies on the door, below its top and above the drawer.
  expect(sheet && fridge && sheet.at[0] - fridge.at[0]).toBeGreaterThan(fridge!.size[2] / 2 - 0.08);
  expect(sheet!.at[0] - fridge!.at[0]).toBeLessThan(fridge!.size[2] / 2 + 0.01);
  expect(Math.abs(sheet!.at[2] - fridge!.at[2])).toBeLessThan(fridge!.size[0] / 2);
  expect(sheet!.at[1]).toBeGreaterThan(0.7);
  expect(sheet!.at[1] + sheet!.size[1]).toBeLessThan(fridge!.size[1]);
});
