import { describe, expect, it } from 'vitest';
import type { PlacedItem } from '../src/scene/furniture/kit';
import { samples } from '../src/scene/furniture/parts/s/samples';
import { placeItem } from '../src/scene/furniture/registry';
import { MeshBuilder } from '../src/scene/geometry/MeshBuilder';
import { housePalette, roomPalette } from '../src/scene/house/surfaces';
import type { HouseSpec, Room } from '../src/scene/house/types';
import { packBatches, type PlanRoom } from '../src/scene/plan';
import { canPaint } from '../src/scene/prints/paint';
import { flaws } from './support/flaws';

const room: PlanRoom = { id: 'room', name: 'Room', indoor: true, level: 0, box: { min: [-6, 0, -6], max: [6, 3, 6] }, capture: [0, 1.6, 0] }, spec = { id: 'test', styleKey: 'cottage', palette: {} } as unknown as HouseSpec, palette = roomPalette(spec, housePalette(spec), { name: 'Room', bounds: { x: 0, z: 0, w: 1, d: 1 } } as Room);
function built(item: PlacedItem, seed = 'a', quality = 1): MeshBuilder {
  const b = new MeshBuilder(quality);
  if (!placeItem({ b, zone: 'room', level: 'l1', item, at: [0, 0], floor: 0, turn: 0, palette, ceiling: 3, seed, luminaires: [], items: [] })) throw new Error(`nothing builds ${item.type}`);
  return b;
}
const triangles = (b: MeshBuilder): number => [...b.batches.values()].reduce((sum, m) => sum + m.indexCount / 3, 0);
const COUNTS: Record<string, number> = { 'material-samples': 11, 'museum-piece': 14, 'record-sleeves': 2, 'disc-cases': 3 };
const all = Object.entries(COUNTS).flatMap(([type, count]) => [undefined, ...Array.from({ length: count }, (_, i) => i + 1)].map((n) => [type, n] as const));

describe('samples and small museum pieces', () => {
  it('are all here', () => { expect(Object.keys(samples).sort()).toEqual(Object.keys(COUNTS).sort()); });
  it.each(all)('%s %s is sound, within its size and its budget', (type, n) => {
    const [w, h, d] = samples[type]!.size, most = Math.max(w, d) > 0.4 ? 1500 : 700, item: PlacedItem = { type, ...(n !== undefined && { n }) };
    for (const seed of ['a', 'b', 'c']) for (const [quality, share] of [[1, 1], [0.5, 0.6]] as const) {
      const b = built(item, seed, quality), min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
      for (const { positions, vertices } of b.batches.values()) for (let i = 0; i < vertices * 3; i++) { min[i % 3] = Math.min(min[i % 3]!, positions[i]!); max[i % 3] = Math.max(max[i % 3]!, positions[i]!); }
      expect(packBatches(b, [room]).batches.filter((m) => flaws(m) > 0).map((m) => `${m.kind}: ${flaws(m)}`)).toEqual([]);
      expect(triangles(b), `triangles at ${quality}`).toBeLessThanOrEqual(most * share);
      expect(min[1]).toBeGreaterThan(-1e-3); expect(min[1]).toBeLessThan(0.002); expect(max[1]).toBeLessThanOrEqual(h + 0.005);
      for (const [k, size] of [[0, w], [2, d]] as const) { expect(min[k], `axis ${k}`).toBeGreaterThanOrEqual(-size / 2 - 0.005); expect(max[k], `axis ${k}`).toBeLessThanOrEqual(size / 2 + 0.005); }
    }
  });
  it('have their layouts', () => { for (const [type, n] of all) for (const { name } of built({ type, ...(n !== undefined && { n }) }).prints) expect(canPaint(name.replace(/\/.*/, '')), name).toBe(true); });
  it('take the color a home names', () => {
    for (const [type, n] of [['material-samples', 1], ['material-samples', 2], ['material-samples', 3], ['museum-piece', 1], ['museum-piece', 2]] as const) {
      const tints = (color?: string): string => { const b = built({ type, n, ...(color && { color }) }); return JSON.stringify([b.prints, [...b.batches.values()].map((m) => [m.vertices, [...m.tints.slice(0, m.vertices * 4)].reduce((sum, v) => sum + v, 0)])]); };
      expect(tints('#2f5c8a'), `${type} ${n}`).not.toBe(tints());
    }
  });
});
