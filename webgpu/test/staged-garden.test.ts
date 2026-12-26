import { describe, expect, it } from 'vitest';
import type { PlacedItem } from '../src/scene/furniture/kit';
import { garden } from '../src/scene/furniture/parts/s/garden';
import { placeItem } from '../src/scene/furniture/registry';
import { MeshBuilder } from '../src/scene/geometry/MeshBuilder';
import { housePalette, roomPalette } from '../src/scene/house/surfaces';
import type { HouseSpec, Room } from '../src/scene/house/types';
import { packBatches, type PlanRoom } from '../src/scene/plan';
import { flaws } from './support/flaws';

const VARIANTS = { 'watering-can': 3, 'seedling-tray': 8, 'vegetable-bed': 4, 'flower-pots': 4, 'garden-gear': 3, 'rain-gauge': 3 } as const;
const room: PlanRoom = { id: 'room', name: 'Room', indoor: true, level: 0, box: { min: [-6, 0, -6], max: [6, 3, 6] }, capture: [0, 1.6, 0] }, spec = { id: 'test', styleKey: 'cottage', palette: {} } as unknown as HouseSpec, palette = roomPalette(spec, housePalette(spec), { name: 'Room', bounds: { x: 0, z: 0, w: 1, d: 1 } } as Room);
function built(item: Omit<PlacedItem, 'at'>, quality = 1, seed = 'a'): MeshBuilder {
  const b = new MeshBuilder(quality);
  if (!placeItem({ b, zone: 'room', level: 'l1', item: { ...item, y: 0 } as unknown as PlacedItem, at: [0, 0], floor: 0, turn: 0, palette, ceiling: 3, seed, luminaires: [], items: [] })) throw new Error(`nothing builds ${item.type}`);
  return b;
}
const triangles = (b: MeshBuilder): number => [...b.batches.values()].reduce((sum, m) => sum + m.indexCount / 3, 0);
function bounds(b: MeshBuilder): { min: number[]; max: number[] } {
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (const { positions, vertices } of b.batches.values()) for (let i = 0; i < vertices * 3; i++) { min[i % 3] = Math.min(min[i % 3]!, positions[i]!); max[i % 3] = Math.max(max[i % 3]!, positions[i]!); }
  return { min, max };
}

describe('what the stories grow and garden with', () => {
  it('knows every thing and variant of the list', () => { expect(Object.keys(garden).sort()).toEqual(Object.keys(VARIANTS).sort()); });
  it.each(Object.entries(VARIANTS).flatMap(([type, n]) => Array.from({ length: n }, (_, i) => [type, i + 1] as const)))('%s %i stands in its size and keeps its budget', (type, n) => {
    const { size: [w, h, d] } = garden[type]!, budget = Math.max(w, h, d) > 0.4 ? 1500 : 700, slack = 0.005;
    for (const seed of ['a', 'b', 'c']) for (const quality of [1, 0.5]) {
      const b = built({ type, n }, quality, seed), { min, max } = bounds(b), count = triangles(b);
      expect(packBatches(b, [room]).batches.filter((m) => flaws(m) > 0).map((m) => `${m.kind} ${m.finishes.join()}: ${flaws(m)}`)).toEqual([]);
      expect(count, `triangles at ${quality}`).toBeLessThanOrEqual(budget * (quality < 1 ? 0.55 : 1));
      expect(Math.abs(min[1]!), 'it stands on the ground').toBeLessThan(0.001);
      for (const [k, reach] of [[0, w / 2], [2, d / 2]] as const) { expect(min[k], `axis ${k}`).toBeGreaterThan(-reach - slack); expect(max[k], `axis ${k}`).toBeLessThan(reach + slack); }
      expect(max[1], 'height').toBeLessThan(h + slack);
    }
  });
  it('takes its color from the home', () => {
    for (const [type, n] of [['watering-can', 3], ['garden-gear', 1]] as const) {
      const tints = (color?: string): string => [...built({ type, n, ...(color && { color }) }).batches.values()].map((m) => new Set(m.tints.slice(0, m.vertices)).size + ':' + m.tints.slice(0, m.vertices).join()).join();
      expect(tints('#6f9a4c')).not.toBe(tints());
    }
  });
});
