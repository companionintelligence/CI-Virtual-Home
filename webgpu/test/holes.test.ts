import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MeshBuilder } from '../src/scene/geometry/MeshBuilder';
import { createHouse, type House } from '../src/scene/house/context';
import { buildFacade } from '../src/scene/house/facade';
import { buildFeatures } from '../src/scene/house/features';
import { fitToMetric } from '../src/scene/house/metric';
import { buildRoofs } from '../src/scene/house/roofs';
import { buildShell } from '../src/scene/house/shell';
import { buildStairs } from '../src/scene/house/stairs';
import type { HouseSpec } from '../src/scene/house/types';
import { OFFICES, officeOf } from '../src/scene/office/index';
import { holesOf, type Hole } from './support/holes';

const homes = readdirSync('public/homes').filter((f) => f.endsWith('.json') && f !== 'index.json').map((f) => f.slice(0, -5));
const places: [string, () => HouseSpec][] = [
  ...homes.map((id): [string, () => HouseSpec] => [id, () => JSON.parse(readFileSync(`public/homes/${id}.json`, 'utf8')) as HouseSpec]),
  ...OFFICES.map(({ id }): [string, () => HouseSpec] => [id, () => officeOf(id)!.spec as HouseSpec]),
];

/** The building alone: no garden, no furniture. */
function shellOf(spec: HouseSpec): House {
  const house = createHouse(fitToMetric(spec), new MeshBuilder(0.5));
  for (const build of [buildShell, buildStairs, buildFacade, buildRoofs, buildFeatures]) build(house);
  return house;
}

/** Places left as they are, each within half a metre of a point, and why nobody minds them. */
const LEFT: Readonly<Record<string, readonly (readonly [x: number, y: number, z: number, why: string])[]>> = {
  asymmetry: [[5.45, 3.43, 0.24, 'a casing 2.5 mm off the wall, seen along it through the glass']],
  lakecabin: [[1.54, 0.85, -3.56, 'a casing 2.5 mm off the wall, seen along it through the glass']],
  mediterranean: [[1.45, 6.75, 8.07, 'tiles cut along a hip, under its caps'], [5.89, 3.69, 8.94, 'tiles cut along a hip, under its caps'], [3.31, 6.84, -6.05, 'tiles cut along a hip, under its caps']],
  mesamariposa: [[-10.89, 3.38, 3.51, 'the end of a glass roof, against a wall'], [-5.61, 7.35, 3.98, 'tiles at the corner of two roofs, against a wall']],
  neweco: [[4.22, 7.13, 6.49, 'the foot of a board, 2 cm below the boards it closes']],
  onestory: [[-0.99, 2.57, 4.4, 'the end of a gutter in a corner, against a wall']],
  riverbend: ([[-10.99, 6.45, 5.49], [-6, 6.43, 5.51], [-1.99, 6.43, 5.51], [1.95, 6.46, 5.47], [5.69, 6.44, 5.51]] as const).map((at) => [...at, 'boards at the foot of a gable, against a wall'] as const),
};

const told = ({ at, size, gap, eye, from }: Hole): string => `${from}: ${Math.round(size * 1e4)} cm2 at ${at.map((v) => v.toFixed(2))}, open for ${gap.toFixed(2)} m, seen from ${eye.map((v) => v.toFixed(2))}`;

describe('no home shows sky or another room through its own walls and roofs', () => {
  it.each(places)('%s', (id, spec) => {
    const left = LEFT[id] ?? [], holes = holesOf(shellOf(spec())), near = ({ at }: Hole, [x, y, z]: readonly [number, number, number, string]): boolean => Math.hypot(at[0] - x, at[1] - y, at[2] - z) < 0.5;
    expect(holes.filter((h) => !left.some((l) => near(h, l))).map(told)).toEqual([]);
  }, 30_000);

  it('would notice one triangle of a roof that is drawn from behind', () => {
    const house = shellOf(places.find(([id]) => id === 'payorote')![1]());
    let most = 0, middle = [0, 0, 0], turn = (): void => {};
    for (const { positions, indices, indexCount, kind } of house.b.batches.values()) if (kind === 'surface') for (let i = 0; i < indexCount; i += 3) {
      const [a, b, c] = [0, 1, 2].map((k) => [0, 1, 2].map((n) => positions[indices[i + k]! * 3 + n]!)) as [number[], number[], number[]], up = (b[2]! - a[2]!) * (c[0]! - a[0]!) - (b[0]! - a[0]!) * (c[2]! - a[2]!);
      if (up < most || Math.min(a[1]!, b[1]!, c[1]!) < 2.5) continue;
      most = up; middle = [0, 1, 2].map((n) => (a[n]! + b[n]! + c[n]!) / 3); turn = () => { const last = indices[i + 1]!; indices[i + 1] = indices[i + 2]!; indices[i + 2] = last; };
    }
    expect(holesOf(house)).toEqual([]);
    turn();
    expect(holesOf(house).some(({ at }) => Math.hypot(...at.map((v, n) => v - middle[n]!)) < Math.sqrt(most))).toBe(true);
  }, 30_000);
});
