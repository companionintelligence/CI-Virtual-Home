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

it('gives the rail of a porch the wood and the color that a design names', () => {
  const spec = JSON.parse(readFileSync(new URL('../public/homes/two-bed-flat.json', import.meta.url), 'utf8')) as HouseSpec;
  const colors = (rail: NonNullable<HouseSpec['entry']['stoop']>['rail']): string => planHouse({ ...spec, entry: { ...spec.entry, stoop: { ...spec.entry.stoop, rail } } } as HouseSpec, { texelsPerMetre: 2 }).batches.flatMap((m) => [...m.tints]).join();
  const iron = colors('metal'), wood = colors('timber');
  expect(colors({ style: 'metal' })).toBe(iron); expect(colors({ style: 'timber' })).toBe(wood); expect(wood).not.toBe(iron);
  const ash = colors({ style: 'timber', color: '#cdb48a' }); expect(ash.length).toBeGreaterThan(1000); expect(ash).not.toBe(wood);
});

it('gives the rail of a stair the color that a design names, round the opening above as well', () => {
  const spec = JSON.parse(readFileSync(new URL('../public/homes/flowerycottage.json', import.meta.url), 'utf8')) as HouseSpec;
  /** What each storey is painted with. */
  const colors = (handrail?: string): string[] => { const { batches } = planHouse({ ...spec, levels: spec.levels.map((l) => ({ ...l, ...(l.stairs && { stairs: [l.stairs].flat().map((s) => ({ ...s, ...(handrail && { handrail }) })) }) })) } as HouseSpec, { texelsPerMetre: 2 }); return [0, 1].map((n) => batches.filter((m) => m.level === n).flatMap((m) => [...m.tints]).join()); };
  const usual = colors(), ash = colors('#cdb48a');
  for (const n of [0, 1]) { expect(ash[n]!.length).toBeGreaterThan(1000); expect(ash[n]).not.toBe(usual[n]); }
});
