import { describe, expect, it } from 'vitest';
import type { PlacedItem } from '../src/scene/furniture/kit';
import { gadgets } from '../src/scene/furniture/parts/s/gadgets';
import { placeItem } from '../src/scene/furniture/registry';
import { MeshBuilder } from '../src/scene/geometry/MeshBuilder';
import { housePalette, roomPalette } from '../src/scene/house/surfaces';
import type { HouseSpec, Room } from '../src/scene/house/types';
import { packBatches, type PlanRoom } from '../src/scene/plan';
import { flaws } from './support/flaws';

const room: PlanRoom = { id: 'room', name: 'Room', indoor: true, level: 0, box: { min: [-6, 0, -6], max: [6, 3, 6] }, capture: [0, 1.6, 0] }, spec = { id: 'test', styleKey: 'cottage', palette: {} } as unknown as HouseSpec, palette = roomPalette(spec, housePalette(spec), { name: 'Room', bounds: { x: 0, z: 0, w: 1, d: 1 } } as Room);
function built(item: PlacedItem, quality = 1, seed = 'a'): MeshBuilder {
  const b = new MeshBuilder(quality);
  if (!placeItem({ b, zone: 'room', level: 'l1', item, at: [0, 0], floor: 0, turn: 0, palette, ceiling: 3, seed, luminaires: [], items: [] })) throw new Error(`nothing builds ${item.type}`);
  return b;
}
const triangles = (b: MeshBuilder): number => [...b.batches.values()].reduce((sum, m) => sum + m.indexCount / 3, 0);
const shape = (b: MeshBuilder): string => [...b.batches.values()].map((m) => `${m.kind} ${m.finish} ${m.indexCount} ${m.positions.slice(0, m.vertices * 3).reduce((sum, v, i) => sum + v * (i % 7 + 1), 0).toFixed(5)}`).sort().join('\n');
/** How many looks each thing has. */
const LOOKS: Record<string, number> = { glasses: 4, phone: 1, tablet: 5, 'pocket-calculator': 1, headphones: 1, 'backup-disk': 1, 'game-controller': 1, camera: 2, timer: 3, 'small-device': 11 };
const all = Object.entries(LOOKS).flatMap(([type, count]) => Array.from({ length: count }, (_, i) => [type, i + 1] as const));

describe('small electronics and glasses', () => {
  it('are all here', () => { expect(Object.keys(gadgets).sort()).toEqual(Object.keys(LOOKS).sort()); });
  it.each(all)('%s %s is sound, within its size and its budget', (type, n) => {
    const [w, h, d] = gadgets[type]!.size;
    for (const seed of ['a', 'b', 'c']) for (const [quality, most] of [[1, 700], [0.5, 400]] as const) {
      const b = built({ type, n }, quality, seed), min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
      for (const { positions, vertices } of b.batches.values()) for (let i = 0; i < vertices * 3; i++) { min[i % 3] = Math.min(min[i % 3]!, positions[i]!); max[i % 3] = Math.max(max[i % 3]!, positions[i]!); }
      expect(packBatches(b, [room]).batches.filter((m) => flaws(m) > 0).map((m) => `${m.kind}: ${flaws(m)}`)).toEqual([]);
      expect(triangles(b), `triangles at ${quality}`).toBeLessThanOrEqual(most);
      expect(min[1]).toBeGreaterThan(-5e-4); expect(min[1]).toBeLessThan(0.002); expect(max[1]).toBeLessThanOrEqual(h + 0.005);
      for (const [k, size] of [[0, w], [2, d]] as const) { expect(min[k]).toBeGreaterThanOrEqual(-size / 2 - 0.005); expect(max[k]).toBeLessThanOrEqual(size / 2 + 0.005); }
    }
  });
  it('look different in every variant, and like the first without a number', () => {
    for (const [type, count] of Object.entries(LOOKS)) { expect(new Set(Array.from({ length: count }, (_, i) => shape(built({ type, n: i + 1 })))).size, type).toBe(count); expect(shape(built({ type })), type).toBe(shape(built({ type, n: 1 }))); }
  });
  it('headphones take the color a home names on their shells and band, and keep their pads', () => {
    const tints = (color?: string): number[] => [...built({ type: 'headphones', ...(color && { color }) }).batches.values()].flatMap((m) => [...m.tints.slice(0, m.vertices)]);
    const plain = tints(), yellow = tints('#e8c02f'), changed = yellow.filter((t, i) => t !== plain[i]);
    expect(yellow.length).toBe(plain.length); expect(changed.length).toBeGreaterThan(100); expect(changed.length).toBeLessThan(plain.length * 0.7);
    for (const t of changed) expect(t & 255).toBeGreaterThan(1.5 * (t >> 16 & 255));
  });
});
