import { describe, expect, it } from 'vitest';
import { models } from '../src/scene/furniture/parts/s/models';
import { placeItem } from '../src/scene/furniture/registry';
import { MeshBuilder } from '../src/scene/geometry/MeshBuilder';
import { housePalette, roomPalette } from '../src/scene/house/surfaces';
import type { HouseSpec, Room } from '../src/scene/house/types';
import { packBatches, type PlanRoom } from '../src/scene/plan';
import { flaws } from './support/flaws';

const room: PlanRoom = { id: 'room', name: 'Room', indoor: true, level: 0, box: { min: [-6, 0, -6], max: [6, 3, 6] }, capture: [0, 1.6, 0] };
const spec = { id: 'test', styleKey: 'cottage', palette: {} } as unknown as HouseSpec, palette = roomPalette(spec, housePalette(spec), { name: 'Room', bounds: { x: 0, z: 0, w: 1, d: 1 } } as Room);
function built(type: string, n: number | undefined, quality = 1, color?: string): { b: MeshBuilder; triangles: number; min: number[]; max: number[] } {
  const b = new MeshBuilder(quality), min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  if (!placeItem({ b, zone: 'room', level: 'l1', item: { type, n, color }, at: [0, 0], floor: 0, turn: 0, palette, ceiling: 3, seed: 'a', luminaires: [], items: [] })) throw new Error(`nothing builds ${type}`);
  let triangles = 0;
  for (const { positions, indices, indexCount } of b.batches.values()) { triangles += indexCount / 3; for (let i = 0; i < indexCount; i++) for (let k = 0; k < 3; k++) { const v = positions[indices[i]! * 3 + k]!; min[k] = Math.min(min[k]!, v); max[k] = Math.max(max[k]!, v); } }
  return { b, triangles, min, max };
}

const VARIANTS = { 'small-model': 14, 'floor-model': 9, 'wood-samples': 7 } as const;
describe('models and joinery', () => {
  for (const [type, count] of Object.entries(VARIANTS)) for (let n = 1; n <= count; n++) it(`${type} ${n}`, () => {
    const [w, h, d] = models[type]!.size, budget = type === 'floor-model' && n === 7 ? 2500 : Math.max(w, h, d) > 0.4 ? 1500 : 700, slack = 0.005, { b, triangles, min, max } = built(type, n), light = built(type, n, 0.5);
    expect([b, light.b].map((m) => packBatches(m, [room]).batches.filter((batch) => flaws(batch) > 0).map((batch) => `${batch.kind}: ${flaws(batch)}`))).toEqual([[], []]);
    expect({ left: min[0]! >= -w / 2 - slack, right: max[0]! <= w / 2 + slack, back: min[2]! >= -d / 2 - slack, front: max[2]! <= d / 2 + slack, top: max[1]! <= h + slack, rests: Math.abs(min[1]!) < 0.001 }, `${min.map((v) => v.toFixed(3)).join(' ')} to ${max.map((v) => v.toFixed(3)).join(' ')}`).toEqual({ left: true, right: true, back: true, front: true, top: true, rests: true });
    expect(triangles).toBeGreaterThan(60); expect(triangles).toBeLessThanOrEqual(budget); expect(light.triangles, `of ${triangles}`).toBeLessThanOrEqual(budget * 0.6);
  });
  it('builds the first variant for an item that names none, and another shape for every number', () => {
    const shape = (type: string, n?: number): string => { const { triangles, min, max } = built(type, n); return [triangles, ...min, ...max].map((v) => v.toFixed(4)).join(' '); };
    for (const [type, count] of Object.entries(VARIANTS)) { const shapes = Array.from({ length: count }, (_, i) => shape(type, i + 1)); expect(shape(type)).toBe(shapes[0]); expect(new Set(shapes).size).toBe(count); }
  });
  it('glazes the urns in the color their item names', () => {
    const tints = (color?: string): number[][] => packBatches(built('floor-model', 7, 1, color).b, [room]).batches.map((m) => [...m.tints]);
    expect(tints('#2743a6')).not.toEqual(tints('#a63227')); expect(tints('#2a4796')).toEqual(tints());
  });
});
