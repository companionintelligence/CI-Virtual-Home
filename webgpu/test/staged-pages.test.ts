import { describe, expect, it } from 'vitest';
import type { PlacedItem } from '../src/scene/furniture/kit';
import { pages } from '../src/scene/furniture/parts/s/pages';
import { placeItem } from '../src/scene/furniture/registry';
import { MeshBuilder } from '../src/scene/geometry/MeshBuilder';
import { housePalette, roomPalette } from '../src/scene/house/surfaces';
import type { HouseSpec, Room } from '../src/scene/house/types';
import { packBatches, type PlanRoom } from '../src/scene/plan';
import { DRAWINGS } from '../src/scene/prints/names';
import { canPaint } from '../src/scene/prints/paint';
import { flaws } from './support/flaws';

const room: PlanRoom = { id: 'room', name: 'Room', indoor: true, level: 0, box: { min: [-6, 0, -6], max: [6, 3, 6] }, capture: [0, 1.6, 0] }, spec = { id: 'test', styleKey: 'cottage', palette: {} } as unknown as HouseSpec, palette = roomPalette(spec, housePalette(spec), { name: 'Room', bounds: { x: 0, z: 0, w: 1, d: 1 } } as Room);
function built(item: PlacedItem, seed = 'a', quality = 1): MeshBuilder {
  const b = new MeshBuilder(quality);
  if (!placeItem({ b, zone: 'room', level: 'l1', item, at: [0, 0], floor: 0, turn: 0, palette, ceiling: 3, seed, luminaires: [], items: [] })) throw new Error(`nothing builds ${item.type}`);
  return b;
}
const triangles = (b: MeshBuilder): number => [...b.batches.values()].reduce((sum, m) => sum + m.indexCount / 3, 0);
/** How many looks each thing has; a letter and a bill have one for every drawing and one without. */
const LOOKS: Record<string, number> = { letter: DRAWINGS.length, bill: DRAWINGS.length, 'typed-page': 15, receipts: 2, notepad: 6, clipboard: 2 };
const all = Object.entries(LOOKS).flatMap(([type, count]) => [undefined, ...Array.from({ length: count }, (_, i) => i + 1)].map((n) => [type, n] as const));

describe('single pages', () => {
  it('are all here', () => { expect(Object.keys(pages).sort()).toEqual(Object.keys(LOOKS).sort()); });
  it.each(all)('%s %s is sound, within its size and its budget', (type, n) => {
    const [w, h, d] = pages[type]!.size, item: PlacedItem = { type, ...(n !== undefined && { n }) };
    for (const seed of n !== undefined && type in { letter: 0, bill: 0 } && n > 3 ? ['a'] : ['a', 'b', 'c', 'd']) for (const [quality, most] of [[1, 700], [0.5, 350]] as const) {
      const b = built(item, seed, quality), min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
      for (const { positions, vertices } of b.batches.values()) for (let i = 0; i < vertices * 3; i++) { min[i % 3] = Math.min(min[i % 3]!, positions[i]!); max[i % 3] = Math.max(max[i % 3]!, positions[i]!); }
      expect(packBatches(b, [room]).batches.filter((m) => flaws(m) > 0).map((m) => `${m.kind}: ${flaws(m)}`)).toEqual([]);
      expect(triangles(b), `triangles at ${quality}`).toBeLessThanOrEqual(most);
      expect(min[1]).toBeGreaterThan(-1e-4); expect(min[1]).toBeLessThan(0.002); expect(max[1]).toBeLessThanOrEqual(h + 0.005);
      for (const [k, size] of [[0, w], [2, d]] as const) { expect(min[k]).toBeGreaterThanOrEqual(-size / 2 - 0.005); expect(max[k]).toBeLessThanOrEqual(size / 2 + 0.005); }
    }
  });
  it('have their layouts, and looks of their own', () => {
    const names = all.map(([type, n]) => built({ type, ...(n !== undefined && { n }) }).prints.map((p) => p.name));
    for (const name of names.flat()) expect(canPaint(name.replace(/\/.*/, '')), name).toBe(true);
    for (const type of ['letter', 'bill']) expect(new Set(all.flatMap(([t], i) => (t === type ? names[i]! : []))).size).toBe(DRAWINGS.length + 1);
    expect(new Set(all.flatMap(([t], i) => (t === 'typed-page' ? names[i]! : []))).size).toBe(15);
  });
  it('take the color a home names', () => { for (const [type, n] of [['typed-page', 14], ['notepad', 5]] as const) expect(built({ type, n, color: '#aabbcc' }).prints[0]!.colors[0]).toBe('#aabbcc'); });
});
