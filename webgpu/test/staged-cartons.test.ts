import { describe, expect, it } from 'vitest';
import type { PlacedItem } from '../src/scene/furniture/kit';
import { cartons } from '../src/scene/furniture/parts/s/cartons';
import { placeItem } from '../src/scene/furniture/registry';
import { MeshBuilder } from '../src/scene/geometry/MeshBuilder';
import { housePalette, roomPalette } from '../src/scene/house/surfaces';
import type { HouseSpec, Room } from '../src/scene/house/types';
import { packBatches, type PlanRoom } from '../src/scene/plan';
import { canPaint } from '../src/scene/prints/paint';
import { flaws } from './support/flaws';

const room: PlanRoom = { id: 'room', name: 'Room', indoor: true, level: 0, box: { min: [-6, 0, -6], max: [6, 3, 6] }, capture: [0, 1.6, 0] }, spec = { id: 'test', styleKey: 'cottage', palette: {} } as unknown as HouseSpec, palette = roomPalette(spec, housePalette(spec), { name: 'Room', bounds: { x: 0, z: 0, w: 1, d: 1 } } as Room);
/** How many looks each thing has. */
const LOOKS = { 'core-carton': 1, 'core-kit': 1, 'core-guide': 1, parcel: 1, 'open-carton': 8, 'small-box': 8, crate: 5, 'paper-bag': 3, savings: 4, keys: 3, 'shopping-basket': 1 } as const;
const every = Object.entries(LOOKS).flatMap(([type, count]) => Array.from({ length: count }, (_, i) => [type, i + 1] as const));

function built(type: string, n: number | undefined, quality: number, seed = 'a', color?: string): MeshBuilder {
  const b = new MeshBuilder(quality);
  if (!placeItem({ b, zone: 'room', level: 'l1', item: { type, y: 0, ...(n && { n }), ...(color && { color }) } as unknown as PlacedItem, at: [0, 0], floor: 0, turn: 0, palette, ceiling: 3, seed, luminaires: [], items: [] })) throw new Error(`nothing builds ${type}`);
  return b;
}
const triangles = (b: MeshBuilder): number => [...b.batches.values()].reduce((sum, m) => sum + m.indexCount / 3, 0);
const flawed = (b: MeshBuilder): string[] => packBatches(b, [room]).batches.filter((m) => flaws(m) > 0).map((m) => `${m.kind}: ${flaws(m)}`);
function box(b: MeshBuilder): { min: number[]; max: number[] } {
  const min = [9, 9, 9], max = [-9, -9, -9];
  for (const { positions, vertices } of b.batches.values()) for (let i = 0; i < vertices * 3; i++) { min[i % 3] = Math.min(min[i % 3]!, positions[i]!); max[i % 3] = Math.max(max[i % 3]!, positions[i]!); }
  return { min, max };
}
const shape = (b: MeshBuilder): string => [...b.batches].map(([key, m]) => `${key} ${m.indexCount} ${Array.from(m.positions.subarray(0, m.vertices * 3)).reduce((sum, v, i) => (sum * 31 + Math.round(v * 1e5) + i) % 1e9, 7)}`).join('; ');

describe('cartons, boxes, bags and baskets', () => {
  it('builds every thing of the list', () => { expect(Object.keys(cartons).sort()).toEqual(Object.keys(LOOKS).sort()); });
  it.each(every)('%s %i is sound, keeps to its size and its budget', (type, n) => {
    const [w, h, d] = cartons[type]!.size, budget = Math.max(w, h, d) > 0.4 ? 1500 : 700;
    for (const seed of ['a', 'b', 'c', 'd']) for (const [quality, most] of [[1, budget], [0.5, budget * 0.56]] as const) {
      const b = built(type, n, quality, seed), { min, max } = box(b);
      expect(flawed(b)).toEqual([]);
      expect(triangles(b), `triangles at ${quality}`).toBeLessThanOrEqual(most);
      expect(Math.abs(min[1]!), 'rests on what it stands on').toBeLessThan(0.003);
      expect(max[1]!).toBeLessThan(h + 0.005);
      for (const [axis, half] of [[0, w / 2], [2, d / 2]] as const) { expect(min[axis]!, `axis ${axis}`).toBeGreaterThan(-half - 0.005); expect(max[axis]!, `axis ${axis}`).toBeLessThan(half + 0.005); }
      for (const { name } of b.prints) expect(canPaint(name), name).toBe(true);
    }
  });
  it('is itself every time, and never two alike', () => {
    for (const [type, n] of every) expect(shape(built(type, n, 1)), `${type} ${n}`).toBe(shape(built(type, n, 1)));
    expect(new Set(every.map(([type, n]) => shape(built(type, n, 1)))).size).toBe(every.length);
  });
  it('shows its first look without a number', () => { for (const type of Object.keys(LOOKS)) expect(shape(built(type, undefined, 1))).toBe(shape(built(type, 1, 1))); });
  it.each([['open-carton', 6], ['small-box', 2], ['small-box', 6]] as const)('%s %i takes a color', (type, n) => {
    const plain = built(type, n, 1), tinted = built(type, n, 1, 'a', '#3f7a5c'), tints = (b: MeshBuilder): string => [...b.batches.values()].map((m) => m.tints.subarray(0, m.vertices).join()).join();
    expect(flawed(tinted)).toEqual([]);
    expect(tints(tinted)).not.toBe(tints(plain));
  });
});
