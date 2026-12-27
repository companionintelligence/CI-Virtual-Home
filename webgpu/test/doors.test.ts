import { expect, it } from 'vitest';
import { MeshBuilder } from '../src/scene/geometry/MeshBuilder';
import { createHouse } from '../src/scene/house/context';
import { fitToMetric } from '../src/scene/house/metric';
import { buildShell } from '../src/scene/house/shell';
import type { HouseSpec, Opening } from '../src/scene/house/types';
import { OUTWARD, wallPoint } from '../src/scene/house/walls';
import { packBatches, type HomePlan } from '../src/scene/plan';
import { flaws } from './support/flaws';
import { Solid } from './support/inspect';

/** One room with a door in its south wall. */
const hut = (door: Partial<Opening>): HouseSpec => ({
  id: 'hut', name: 'Hut', style: 'cottage', styleKey: 'cottage', asDrawn: true, defaults: 2, areaSqm: 20, lot: { w: 14, d: 14, street: 'S', ground: 'lawn', context: 'suburb' }, palette: { wall: '#5f7486', trim: '#f3f0e7', roof: '#5b4334', material: 'brick' },
  levels: [{ id: 'l1', name: 'Ground floor', y: 0, height: 2.62, ceiling: 2.4, footprint: [{ x: -2.5, z: -2, w: 5, d: 4 }], openings: [{ side: 'S', at: 0, type: 'door', w: 0.95, h: 2.33, leaf: 'single', ...door }], partitions: [], rooms: [{ no: '1', name: 'Room', bounds: { x: -2.5, z: -2, w: 5, d: 4 }, items: [] }] }],
  roofs: [], site: [], places: [], shots: [], entry: { level: 'l1', side: 'S', at: 0 },
} as unknown as HouseSpec);
function doorOf(door: Partial<Opening>) {
  const house = createHouse(fitToMetric(hut(door)), new MeshBuilder());
  buildShell(house);
  const { batches } = packBatches(house.b, house.zones, { texelsPerMetre: 2 }), solid = new Solid({ batches } as unknown as HomePlan), hole = house.holes.find((h) => h.kind === 'door')!, [x, , z] = OUTWARD[hole.run.side];
  /** What a look through the door meets first, `u` metres beside its middle and `y` over the floor. */
  const seen = (u: number, y: number): string => { const hit = solid.cast(wallPoint(hole.run, hole.at + u, y, 0.6), [-x, 0, -z], 1.2).filter((s) => s.front).sort((a, c) => a.t - c.t)[0]; return hit ? solid.kind(hit.triangle) : 'nothing'; };
  return { batches, seen };
}

it('fills the arch over a door with a light, or with the round top of its leaf', () => {
  const light = doorOf({ head: 'arch' }), leaf = doorOf({ head: 'arch', roundTop: true });
  expect(light.seen(0.1, 2.2)).toBe('glass');
  for (const [u, y] of [[0.1, 2.2], [-0.2, 2.1], [0.3, 1.95], [0.1, 1]] as const) expect(leaf.seen(u, y), `${u}, ${y}`).toBe('surface');
  expect(leaf.batches.reduce((n, m) => n + flaws(m), 0)).toBe(0);
});

it('sets a round pane into a leaf at the height of the eyes', () => {
  const { batches, seen } = doorOf({ head: 'arch', roundTop: true, porthole: true });
  expect(seen(0, 1.53)).toBe('glass');
  // The corners of a square of that size are boards or ring.
  for (const [u, y] of [[0.135, 1.665], [-0.135, 1.665], [0.135, 1.395], [0.25, 1.53]] as const) expect(seen(u, y), `${u}, ${y}`).toBe('surface');
  expect(batches.reduce((n, m) => n + flaws(m), 0)).toBe(0);
});
