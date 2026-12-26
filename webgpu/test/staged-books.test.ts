import { describe, expect, it } from 'vitest';
import type { PlacedItem } from '../src/scene/furniture/kit';
import { books } from '../src/scene/furniture/parts/s/books';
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
const DRAWN = ['standing-card', 'sketch', 'open-book', 'notebook', 'closed-book'] as const, LOOKS: Record<string, number> = { 'card-rows': 3, folder: 5, 'photo-prints': 8, tickets: 5, 'photo-album': 3, 'floor-files': 5 };
const all: (readonly [string, number | undefined])[] = [...DRAWN.flatMap((type) => [undefined, 1, 23].map((n) => [type, n] as const)), ...Object.entries(LOOKS).flatMap(([type, count]) => Array.from({ length: count }, (_, i) => [type, i + 1] as const))];
const item = (type: string, n?: number, color?: string): PlacedItem => ({ type, ...(n !== undefined && { n }), ...(color && { color }) });

describe('books, papers, prints and folders', () => {
  it('are all here', () => { expect(Object.keys(books).sort()).toEqual([...DRAWN, ...Object.keys(LOOKS)].sort()); });
  it.each(all)('%s %s is sound, within its size and its budget', (type, n) => {
    const [w, h, d] = books[type]!.size, large = Math.max(w, h, d) > 0.4;
    for (const seed of ['a', 'b', 'c']) for (const [quality, most] of [[1, large ? 1500 : 700], [0.5, large ? 900 : 420]] as const) {
      const b = built(item(type, n), seed, quality), min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
      for (const { positions, vertices } of b.batches.values()) for (let i = 0; i < vertices * 3; i++) { min[i % 3] = Math.min(min[i % 3]!, positions[i]!); max[i % 3] = Math.max(max[i % 3]!, positions[i]!); }
      expect(packBatches(b, [room]).batches.filter((m) => flaws(m) > 0).map((m) => `${m.kind}: ${flaws(m)}`)).toEqual([]);
      expect(triangles(b), `triangles at ${quality}`).toBeLessThanOrEqual(most);
      expect(min[1]).toBeGreaterThan(-1e-4); expect(min[1]).toBeLessThan(0.002); expect(max[1]).toBeLessThanOrEqual(h + 0.005);
      for (const [k, size] of [[0, w], [2, d]] as const) { expect(min[k], 'xyz'[k]).toBeGreaterThanOrEqual(-size / 2 - 0.005); expect(max[k], 'xyz'[k]).toBeLessThanOrEqual(size / 2 + 0.005); }
    }
  });
  it('have their layouts, and carry the drawing they name', () => {
    for (const [type, n] of all) for (const { name } of built(item(type, n)).prints) expect(canPaint(name.replace(/\/.*/, '')), name).toBe(true);
    for (const type of DRAWN) { expect(built(item(type, 23)).prints[0]!.name).toContain(`/${DRAWINGS[22]!}`); expect(built(item(type)).prints[0]!.name).not.toContain('/'); }
  });
  it('take the color a home names', () => {
    expect(built(item('closed-book', 52, '#1f3a68')).prints[0]!.colors[0]).toBe('#1f3a68');
    for (const [type, n] of [['folder', 1], ['folder', 4], ['folder', 5], ['tickets', 4]] as const) { const tints = (color?: string): string => [...built(item(type, n, color)).batches.values()].flatMap((m) => [...m.tints.slice(0, m.vertices)]).join(); expect(tints('#c04010')).not.toBe(tints()); }
  });
});
