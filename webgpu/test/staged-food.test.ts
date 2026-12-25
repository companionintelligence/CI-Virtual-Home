import { describe, expect, it } from 'vitest';
import type { PlacedItem } from '../src/scene/furniture/kit';
import { food } from '../src/scene/furniture/parts/s/food';
import { placeItem } from '../src/scene/furniture/registry';
import { MeshBuilder } from '../src/scene/geometry/MeshBuilder';
import { housePalette, roomPalette } from '../src/scene/house/surfaces';
import type { HouseSpec, Room } from '../src/scene/house/types';
import { packBatches, type PlanRoom } from '../src/scene/plan';
import { flaws } from './support/flaws';

const room: PlanRoom = { id: 'room', name: 'Room', indoor: true, level: 0, box: { min: [-6, 0, -6], max: [6, 3, 6] }, capture: [0, 1.6, 0] }, test = { id: 'test', styleKey: 'cottage', palette: {} } as unknown as HouseSpec, palette = roomPalette(test, housePalette(test), { name: 'Room', bounds: { x: 0, z: 0, w: 1, d: 1 } } as Room);
const LOOKS: Record<string, number> = { jar: 4, bottle: 5, 'food-board': 10, 'food-bowl': 9, 'cooking-pot': 2, produce: 7 };

function built(type: string, n: number, quality: number, seed = 'a'): MeshBuilder {
  const b = new MeshBuilder(quality);
  if (!placeItem({ b, zone: 'room', level: 'l1', item: { type, n, y: 0 } as unknown as PlacedItem, at: [0, 0], floor: 0, turn: 0, palette, ceiling: 3, seed, luminaires: [], items: [] })) throw new Error(`nothing builds ${type}`);
  return b;
}
const triangles = (b: MeshBuilder): number => [...b.batches.values()].reduce((sum, m) => sum + m.indexCount / 3, 0);

describe('food', () => {
  it('has every look', () => { expect(Object.keys(food).sort()).toEqual(Object.keys(LOOKS).sort()); });
  it.each(Object.entries(LOOKS).flatMap(([type, count]) => Array.from({ length: count }, (_, i) => [type, i + 1] as const)))('%s %i stands sound within its size', (type, n) => {
    const [w, h, d] = food[type]!.size, off = 0.005;
    for (const [quality, most] of [[1, 700], [0.5, 400]] as const) for (const seed of ['a', 'b', 'c']) {
      const b = built(type, n, quality, seed), lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
      for (const m of b.batches.values()) for (let i = 0; i < m.vertices * 3; i++) { lo[i % 3] = Math.min(lo[i % 3]!, m.positions[i]!); hi[i % 3] = Math.max(hi[i % 3]!, m.positions[i]!); }
      expect(packBatches(b, [room]).batches.filter((m) => flaws(m) > 0).map((m) => `${m.kind} ${m.finishes.join()}: ${flaws(m)}`), `flaws at ${quality}`).toEqual([]);
      expect(triangles(b), `triangles at ${quality}`).toBeLessThanOrEqual(most);
      expect(Math.abs(lo[1]!), 'rests').toBeLessThan(0.0015);
      expect(Math.max(-lo[0]! - w / 2, hi[0]! - w / 2), 'wide').toBeLessThanOrEqual(off);
      expect(hi[1]! - h, 'high').toBeLessThanOrEqual(off);
      expect(Math.max(-lo[2]! - d / 2, hi[2]! - d / 2), 'deep').toBeLessThanOrEqual(off);
    }
  });
});
