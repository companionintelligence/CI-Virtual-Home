import { describe, expect, it } from 'vitest';
import type { PlacedItem } from '../src/scene/furniture/kit';
import { sheets } from '../src/scene/furniture/parts/s/sheets';
import { placeItem } from '../src/scene/furniture/registry';
import { MeshBuilder } from '../src/scene/geometry/MeshBuilder';
import { housePalette, roomPalette } from '../src/scene/house/surfaces';
import type { HouseSpec, Room } from '../src/scene/house/types';
import { packBatches, type PlanRoom } from '../src/scene/plan';
import { DRAWINGS, type DrawingName } from '../src/scene/prints/names';
import { canPaint } from '../src/scene/prints/paint';
import { flaws } from './support/flaws';

const room: PlanRoom = { id: 'room', name: 'Room', indoor: true, level: 0, box: { min: [-6, 0, -6], max: [6, 3, 6] }, capture: [0, 1.6, 0] }, spec = { id: 'test', styleKey: 'cottage', palette: {} } as unknown as HouseSpec, palette = roomPalette(spec, housePalette(spec), { name: 'Room', bounds: { x: 0, z: 0, w: 1, d: 1 } } as Room);
function built(item: PlacedItem, seed = 'a', quality = 1): MeshBuilder {
  const b = new MeshBuilder(quality);
  if (!placeItem({ b, zone: 'room', level: 'l1', item: { ...item, y: 0 }, at: [0, 0], floor: 0, turn: 0, palette, ceiling: 3, seed, luminaires: [], items: [] })) throw new Error(`nothing builds ${item.type}`);
  return b;
}
const triangles = (b: MeshBuilder): number => [...b.batches.values()].reduce((sum, m) => sum + m.indexCount / 3, 0);
/** How many looks each thing has; a note on the fridge has one for every drawing. */
const LOOKS: Record<string, number> = { 'page-fan': 10, 'printed-sheet': 12, 'week-planner': 5, 'wall-calendar': 2, 'fridge-sheet': 6, 'fridge-note': DRAWINGS.length };
const all = Object.entries(LOOKS).flatMap(([type, count]) => [undefined, ...Array.from({ length: count }, (_, i) => i + 1)].map((n): PlacedItem => ({ type, ...(n !== undefined && { n }) })));
const look = (item: PlacedItem): string => JSON.stringify(built(item).prints.map((p) => p.name).sort());

describe('sheets of paper', () => {
  it('are all here', () => { expect(Object.keys(sheets).sort()).toEqual(Object.keys(LOOKS).sort()); });
  it.each(all)('$type $n is sound, within its size and its budget', (item) => {
    const { size: [w, h, d], mount } = sheets[item.type]!, budget = Math.max(w, h, d) > 0.4 ? 1500 : 700;
    for (const seed of item.type === 'fridge-note' && Number(item.n) > 2 ? ['a'] : ['a', 'b', 'c', 'd']) for (const [quality, most] of [[1, budget], [0.5, budget * 0.55]] as const) {
      const b = built(item, seed, quality), min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
      for (const { positions, vertices } of b.batches.values()) for (let i = 0; i < vertices * 3; i++) { min[i % 3] = Math.min(min[i % 3]!, positions[i]!); max[i % 3] = Math.max(max[i % 3]!, positions[i]!); }
      expect(packBatches(b, [room]).batches.filter((m) => flaws(m) > 0).map((m) => `${m.kind}: ${flaws(m)}`)).toEqual([]);
      expect(triangles(b), `triangles at ${quality}`).toBeLessThanOrEqual(most);
      expect(min[1], 'its lowest point').toBeGreaterThan(-1e-4); expect(max[1], 'its highest point').toBeLessThanOrEqual(h + 0.005);
      if (mount === 'top') expect(min[1], 'its lowest point').toBeLessThan(0.002);
      else expect(min[2], 'its distance from the wall').toBeGreaterThan(-d / 2 - 1e-4);
      for (const [k, size] of [[0, w], [2, d]] as const) { expect(min[k]).toBeGreaterThanOrEqual(-size / 2 - 0.005); expect(max[k]).toBeLessThanOrEqual(size / 2 + 0.005); }
    }
  });
  it('have their layouts, and looks of their own', () => {
    for (const item of all) for (const { name } of built(item).prints) { const [layout, drawing] = name.split('/') as [string, string?]; expect(canPaint(layout), name).toBe(true); if (drawing !== undefined) expect(DRAWINGS).toContain(drawing as DrawingName); }
    for (const [type, count] of Object.entries(LOOKS)) expect(new Set(all.filter((item) => item.type === type && item.n !== undefined).map(look)).size, type).toBe(count);
    expect(look({ type: 'fridge-note' })).toBe('["sheets:note"]');
  });
  it('take the color a home names', () => {
    const colors = (item: PlacedItem): string => { const b = built(item); return JSON.stringify([b.prints.map((p) => p.colors), packBatches(b, [room]).batches.map((m) => [...m.tints])]); };
    for (const item of [{ type: 'printed-sheet', n: 1 }, { type: 'wall-calendar', n: 1 }, { type: 'fridge-sheet', n: 1 }, { type: 'fridge-note', n: 7 }]) expect(colors({ ...item, color: '#2f7f6f' }), item.type).not.toBe(colors(item));
  });
});
