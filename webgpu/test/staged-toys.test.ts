import { describe, expect, it } from 'vitest';
import type { PlacedItem } from '../src/scene/furniture/kit';
import { toys } from '../src/scene/furniture/parts/s/toys';
import { placeItem } from '../src/scene/furniture/registry';
import { MeshBuilder } from '../src/scene/geometry/MeshBuilder';
import { housePalette, roomPalette } from '../src/scene/house/surfaces';
import type { HouseSpec, Room } from '../src/scene/house/types';
import { packBatches, type PlanRoom } from '../src/scene/plan';
import { flaws } from './support/flaws';

const room: PlanRoom = { id: 'room', name: 'Room', indoor: true, level: 0, box: { min: [-6, 0, -6], max: [6, 3, 6] }, capture: [0, 1.6, 0] }, test = { id: 'test', styleKey: 'cottage', palette: {} } as unknown as HouseSpec, palette = roomPalette(test, housePalette(test), { name: 'Room', bounds: { x: 0, z: 0, w: 1, d: 1 } } as Room);
const VARIANTS = { 'small-toy': 12, 'toy-vehicle': 4, 'floor-toy': 8, headgear: 4, bell: 5 } as const, all = Object.entries(VARIANTS).flatMap(([type, count]) => Array.from({ length: count }, (_, i) => [type, i + 1] as const));
/** The variants that can be had in another color. */
const COLORED = [['toy-vehicle', 2], ['toy-vehicle', 3], ['toy-vehicle', 4], ['headgear', 1], ['headgear', 3]] as const;

function built(type: string, n: number | undefined, quality = 1, seed = 'a', more: object = {}): MeshBuilder {
  const b = new MeshBuilder(quality);
  if (!placeItem({ b, zone: 'room', level: 'l1', item: { type, ...(n === undefined ? {} : { n }), y: 0, ...more } as unknown as PlacedItem, at: [0, 0], floor: 0, turn: 0, palette, ceiling: 3, seed, luminaires: [], items: [] })) throw new Error(`nothing builds ${type}`);
  return b;
}
const triangles = (b: MeshBuilder): number => [...b.batches.values()].reduce((sum, m) => sum + m.indexCount / 3, 0);
const sound = (b: MeshBuilder): string[] => packBatches(b, [room], { texelsPerMetre: 2 }).batches.filter((m) => flaws(m) > 0).map((m) => `${m.kind}: ${flaws(m)}`);
const shape = (b: MeshBuilder): string => [...b.batches.values()].map((m) => `${m.indexCount}:${[...m.positions.slice(0, m.vertices * 3)].reduce((sum, v, i) => sum + v * (i % 7 + 1), 0).toFixed(4)}`).join();
const tints = (b: MeshBuilder): string => [...b.batches.values()].map((m) => [...new Set(m.tints.slice(0, m.vertices))].sort().join()).join('|');
function box(b: MeshBuilder): { min: number[]; max: number[] } {
  const min = [9, 9, 9], max = [-9, -9, -9];
  for (const { positions, vertices } of b.batches.values()) for (let i = 0; i < vertices * 3; i++) { min[i % 3] = Math.min(min[i % 3]!, positions[i]!); max[i % 3] = Math.max(max[i % 3]!, positions[i]!); }
  return { min, max };
}

describe('toys, vehicles, headgear and bells', () => {
  it('builds every thing of the list', () => { expect(Object.keys(toys).sort()).toEqual(Object.keys(VARIANTS).sort()); });
  it.each(all)('%s %i is sound, keeps to its size and its budget', (type, n) => {
    const [w, h, d] = toys[type]!.size, large = Math.max(w, h, d) > 0.4;
    for (const [quality, most] of [[1, large ? 1500 : 700], [0.5, large ? 800 : 380]] as const) for (const seed of ['a', 'b', 'c']) {
      const b = built(type, n, quality, seed), { min, max } = box(b);
      expect(sound(b), `flaws at ${quality}`).toEqual([]);
      expect(triangles(b), `triangles at ${quality}`).toBeLessThanOrEqual(most);
      expect(Math.abs(min[1]!), 'rests on its base').toBeLessThan(0.002);
      expect(max[1]!, 'height').toBeLessThan(h + 0.005);
      for (const [k, half] of [[0, w / 2], [2, d / 2]] as const) { expect(min[k]!, `side ${k}`).toBeGreaterThan(-half - 0.005); expect(max[k]!, `side ${k}`).toBeLessThan(half + 0.005); }
    }
  });
  it('has a model of its own for every number, and the first without one', () => {
    for (const [type, count] of Object.entries(VARIANTS)) { expect(new Set(Array.from({ length: count }, (_, i) => shape(built(type, i + 1)))).size, type).toBe(count); expect(shape(built(type, undefined)), type).toBe(shape(built(type, 1))); }
  });
  it('builds the same thing twice from one seed', () => { for (const [type, n] of all) expect(shape(built(type, n)), `${type} ${n}`).toBe(shape(built(type, n))); });
  it.each(COLORED)('%s %i takes a color', (type, n) => { const b = built(type, n, 1, 'a', { color: '#5b7d6a' }); expect(sound(b)).toEqual([]); expect(tints(b)).not.toBe(tints(built(type, n))); });
});
