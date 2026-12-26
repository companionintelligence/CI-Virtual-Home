import { describe, expect, it } from 'vitest';
import type { PlacedItem } from '../src/scene/furniture/kit';
import { boards } from '../src/scene/furniture/parts/s/boards';
import { placeItem } from '../src/scene/furniture/registry';
import { MeshBuilder } from '../src/scene/geometry/MeshBuilder';
import { housePalette, roomPalette } from '../src/scene/house/surfaces';
import type { HouseSpec, Room } from '../src/scene/house/types';
import { packBatches, type PlanRoom } from '../src/scene/plan';
import { canPaint } from '../src/scene/prints/paint';
import { flaws } from './support/flaws';

const room: PlanRoom = { id: 'room', name: 'Room', indoor: true, level: 0, box: { min: [-6, 0, -6], max: [6, 3, 6] }, capture: [0, 1.6, 0] }, test = { id: 'test', styleKey: 'cottage', palette: {} } as unknown as HouseSpec, palette = roomPalette(test, housePalette(test), { name: 'Room', bounds: { x: 0, z: 0, w: 1, d: 1 } } as Room);
function built(type: string, n: number, quality: number, seed = 'a', more: object = {}): MeshBuilder {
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
const COUNT = { 'board-easel': 9, 'leaning-print': 6, 'floor-papers': 10, 'paper-rolls': 0 } as const;

describe('boards, prints and papers on the floor', () => {
  it('builds every thing of the list', () => { expect(Object.keys(boards).sort()).toEqual(Object.keys(COUNT).sort()); });
  for (const [type, count] of Object.entries(COUNT)) it.each(count ? Array.from({ length: count }, (_, i) => i + 1) : [0])(`${type} %i is sound, keeps to its size and its budget`, (n) => {
    const [w, h, d] = boards[type]!.size;
    for (const [quality, most] of [[1, 1500], [0.5, 760]] as const) for (const seed of quality === 1 ? ['a', 'b', 'c'] : ['a']) {
      const b = built(type, n, quality, seed), { min, max } = box(b);
      expect(sound(b)).toEqual([]);
      expect(triangles(b), `triangles at ${quality}`).toBeLessThanOrEqual(most);
      expect(Math.abs(min[1]!), 'stands on the floor').toBeLessThan(0.002);
      for (const [k, half] of [[0, w / 2], [2, d / 2]] as const) { expect(min[k]!, `side ${k}`).toBeGreaterThan(-half - 0.005); expect(max[k]!, `side ${k}`).toBeLessThan(half + 0.005); }
      expect(max[1]!).toBeLessThan(h + 0.005);
      expect(b.prints.length).toBeGreaterThan(0);
      for (const { name } of b.prints) expect(canPaint(name), name).toBe(true);
    }
  });
  it('shows another picture for every number', () => { for (const [type, count] of Object.entries(COUNT)) expect(new Set(Array.from({ length: count }, (_, i) => built(type, i + 1, 1).prints.map((p) => p.name).join())).size).toBe(count); });
  it('takes a color', () => { for (const [type, count] of Object.entries(COUNT)) for (let n = Math.min(1, count); n <= count; n++) expect(sound(built(type, n, 1, 'a', { color: '#5b7d6a' }))).toEqual([]); });
});
