import { describe, expect, it } from 'vitest';
import type { PlacedItem } from '../src/scene/furniture/kit';
import { equipment } from '../src/scene/furniture/parts/s/equipment';
import { placeItem } from '../src/scene/furniture/registry';
import { MeshBuilder } from '../src/scene/geometry/MeshBuilder';
import { housePalette, roomPalette } from '../src/scene/house/surfaces';
import type { HouseSpec, Room } from '../src/scene/house/types';
import { packBatches, type PlanRoom } from '../src/scene/plan';
import { flaws } from './support/flaws';

const room: PlanRoom = { id: 'room', name: 'Room', indoor: true, level: 0, box: { min: [-6, 0, -6], max: [6, 3, 6] }, capture: [0, 1.6, 0] }, home = { id: 'test', styleKey: 'cottage', palette: {} } as unknown as HouseSpec, palette = roomPalette(home, housePalette(home), { name: 'Room', bounds: { x: 0, z: 0, w: 1, d: 1 } } as Room);
const COUNT: Record<string, number> = { 'desk-device': 11, 'workshop-gear': 8, 'wall-boiler': 1, hardware: 9 };
const every = Object.entries(COUNT).flatMap(([type, count]) => Array.from({ length: count }, (_, i) => [type, i + 1] as const));

function made(type: string, n: number, quality: number) {
  const b = new MeshBuilder(quality), min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  placeItem({ b, zone: 'room', level: 'l1', item: { type, n, y: 0 } as unknown as PlacedItem, at: [0, 0], floor: 0, turn: 0, palette, ceiling: 3, seed: 'a', luminaires: [], items: [] });
  let triangles = 0;
  for (const m of b.batches.values()) {
    triangles += m.indexCount / 3;
    for (let i = 0; i < m.vertices * 3; i++) { const axis = i % 3, v = m.positions[i]!; min[axis] = Math.min(min[axis]!, v); max[axis] = Math.max(max[axis]!, v); }
  }
  return { b, triangles, min, max };
}

describe('staged equipment', () => {
  it('lists what the tours ask for', () => expect(Object.keys(equipment).sort()).toEqual(Object.keys(COUNT).sort()));
  it.each(every)('%s %i keeps its size, its place and its budget', (type, n) => {
    const { size: [w, h, d], mount } = equipment[type]!, budget = Math.max(w, h, d) > 0.4 ? 1500 : 700;
    for (const [quality, most] of [[1, budget], [0.5, budget * 0.55]] as const) {
      const { b, triangles, min, max } = made(type, n, quality), slack = 0.005;
      expect(triangles, `triangles at ${quality}`).toBeLessThanOrEqual(most);
      expect(triangles).toBeGreaterThan(40);
      for (const [axis, half] of [[0, w / 2], [2, d / 2]] as const) { expect(min[axis]!, `low side of axis ${axis}`).toBeGreaterThanOrEqual(-half - slack); expect(max[axis]!, `high side of axis ${axis}`).toBeLessThanOrEqual(half + slack); }
      expect(max[1]!, 'height').toBeLessThanOrEqual(h + slack);
      expect(min[1]!, 'foot').toBeGreaterThanOrEqual(-0.0015);
      if (mount !== 'wall') expect(min[1]!, 'foot').toBeLessThanOrEqual(0.002);
      expect(packBatches(b, [room]).batches.reduce((sum, m) => sum + flaws(m), 0), `flaws at ${quality}`).toBe(0);
    }
  });
  it('never repeats a variant', () => {
    for (const [type, count] of Object.entries(COUNT)) expect(new Set(Array.from({ length: count }, (_, i) => made(type, i + 1, 1).triangles)).size, type).toBeGreaterThan(count * 0.8);
  });
});
