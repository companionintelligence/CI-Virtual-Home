import { describe, expect, it } from 'vitest';
import type { PlacedItem } from '../src/scene/furniture/kit';
import { floorgear } from '../src/scene/furniture/parts/s/floorgear';
import { placeItem } from '../src/scene/furniture/registry';
import { MeshBuilder } from '../src/scene/geometry/MeshBuilder';
import { housePalette, roomPalette } from '../src/scene/house/surfaces';
import type { HouseSpec, Room } from '../src/scene/house/types';
import { packBatches, type PlanRoom } from '../src/scene/plan';
import { flaws } from './support/flaws';

const room: PlanRoom = { id: 'room', name: 'Room', indoor: true, level: 0, box: { min: [-6, 0, -6], max: [6, 3, 6] }, capture: [0, 1.6, 0] }, test = { id: 'test', styleKey: 'cottage', palette: {} } as unknown as HouseSpec, palette = roomPalette(test, housePalette(test), { name: 'Room', bounds: { x: 0, z: 0, w: 1, d: 1 } } as Room);
function built(type: string, n: number | undefined, { quality = 1, seed = 'a', ...more }: { quality?: number; seed?: string; color?: string } = {}): MeshBuilder {
  const b = new MeshBuilder(quality);
  if (!placeItem({ b, zone: 'room', level: 'l1', item: { type, ...(n && { n }), y: 0, ...more } as unknown as PlacedItem, at: [0, 0], floor: 0, turn: 0, palette, ceiling: 3, seed, luminaires: [], items: [] })) throw new Error(`nothing builds ${type}`);
  return b;
}
const triangles = (b: MeshBuilder): number => [...b.batches.values()].reduce((sum, m) => sum + m.indexCount / 3, 0);
function box(b: MeshBuilder): { min: number[]; max: number[] } {
  const min = [9, 9, 9], max = [-9, -9, -9];
  for (const { positions, vertices } of b.batches.values()) for (let i = 0; i < vertices * 3; i++) { min[i % 3] = Math.min(min[i % 3]!, positions[i]!); max[i % 3] = Math.max(max[i % 3]!, positions[i]!); }
  return { min, max };
}
const sound = (b: MeshBuilder): string[] => packBatches(b, [room]).batches.filter((m) => flaws(m) > 0).map((m) => `${m.kind}: ${flaws(m)}`);
/** What tells one model from another: where it ends, and how much there is of each surface. */
const shape = (b: MeshBuilder): string => { const { min, max } = box(b); return [...min, ...max].map((v) => v.toFixed(3)).join() + [...b.batches.keys()].sort().join(); };
const COUNT = { 'floor-gear': 14, 'small-furniture': 8, 'waste-bins': 3, 'pool-gear': 3 } as const, all = Object.entries(COUNT).flatMap(([type, count]) => Array.from({ length: count }, (_, i) => [type, i + 1] as const));

describe('things on their own feet, small furniture, bins and pool gear', () => {
  it('builds every thing of the list', () => { expect(Object.keys(floorgear).sort()).toEqual(Object.keys(COUNT).sort()); });
  it.each(all)('%s %i is sound, stands on the floor and keeps to its size and its budget', (type, n) => {
    const [w, h, d] = floorgear[type]!.size;
    for (const [quality, most, seeds] of [[1, 1500, 'abcd'], [0.5, 750, 'ab']] as const) for (const seed of seeds) {
      const b = built(type, n, { quality, seed }), { min, max } = box(b), where = `at ${quality} with ${seed}`;
      expect(sound(b), where).toEqual([]);
      expect(triangles(b), `triangles ${where}`).toBeLessThanOrEqual(most);
      expect(Math.abs(min[1]!), `foot ${where}`).toBeLessThan(0.0025);
      expect(max[1]!, `top ${where}`).toBeLessThan(h + 0.005);
      for (const [k, half] of [[0, w / 2], [2, d / 2]] as const) { expect(min[k]!, `side ${k} ${where}`).toBeGreaterThan(-half - 0.005); expect(max[k]!, `side ${k} ${where}`).toBeLessThan(half + 0.005); }
    }
  });
  it.each(Object.entries(COUNT))('%s has %i models of its own, the first where none is named', (type, count) => {
    expect(new Set(Array.from({ length: count }, (_, i) => shape(built(type, i + 1)))).size).toBe(count);
    expect(shape(built(type, undefined))).toBe(shape(built(type, 1)));
  });
  it.each(all)('%s %i takes a color and is the same every time', (type, n) => {
    expect(sound(built(type, n, { color: '#e07b39' }))).toEqual([]);
    const [one, two] = [built(type, n), built(type, n)].map((b) => [...b.batches.values()].map(({ positions, vertices }) => [...positions.subarray(0, vertices * 3)]));
    expect(one).toEqual(two);
  });
  it('dyes the cloth of the stroller', () => {
    const tints = (color?: string): string => [...built('floor-gear', 3, color ? { color } : {}).batches.entries()].filter(([key]) => key.includes('canvas')).map(([, m]) => [...m.tints.subarray(0, 4)].join()).join('|');
    expect(new Set([tints(), tints('#e07b39'), tints('#2f5d3a')]).size).toBe(3);
  });
});
