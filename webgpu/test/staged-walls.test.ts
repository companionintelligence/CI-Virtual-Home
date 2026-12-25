import { describe, expect, it } from 'vitest';
import type { PlacedItem } from '../src/scene/furniture/kit';
import { PIECES, placeItem } from '../src/scene/furniture/registry';
import { MeshBuilder } from '../src/scene/geometry/MeshBuilder';
import { housePalette, roomPalette } from '../src/scene/house/surfaces';
import type { HouseSpec, Room } from '../src/scene/house/types';
import { packBatches, type PlanRoom } from '../src/scene/plan';
import { canPaint } from '../src/scene/prints/paint';
import { flaws } from './support/flaws';

const VARIANTS = { 'wall-sheet': 12, poster: 10, 'task-board': 3, 'key-board': 1, 'picture-stand': 3 } as const;
const room: PlanRoom = { id: 'room', name: 'Room', indoor: true, level: 0, box: { min: [-6, 0, -6], max: [6, 3, 6] }, capture: [0, 1.6, 0] };
const spec = { id: 'test', styleKey: 'cottage', palette: {} } as unknown as HouseSpec, palette = roomPalette(spec, housePalette(spec), { name: 'Room', bounds: { x: 0, z: 0, w: 1, d: 1 } } as Room);

function built(type: string, n: number | undefined, quality: number, seed = 'a') {
  const b = new MeshBuilder(quality), item = { type, y: 0, ...(n === undefined ? {} : { n }) } as unknown as PlacedItem;
  let min = [0, 0, 0] as readonly number[], max = min;
  const ok = (() => { let placed = false; ({ min, max } = b.measured(() => { placed = placeItem({ b, zone: 'room', level: 'l1', item, at: [0, 0], floor: 0, turn: 0, palette, ceiling: 3, seed, luminaires: [], items: [] }); })); return placed; })();
  return { b, ok, min, max, triangles: [...b.batches.values()].reduce((sum, m) => sum + m.indexCount / 3, 0), flawed: packBatches(b, [room]).batches.filter((m) => flaws(m) > 0).map((m) => m.kind) };
}

describe('things that hang on walls', () => {
  for (const [type, count] of Object.entries(VARIANTS)) for (let n = 1; n <= count; n++) it(`${type} ${n}`, () => {
    const [w, h, d] = PIECES[type]!.size, budget = Math.max(w, h, d) <= 0.4 ? 700 : 1500;
    for (const seed of ['a', 'b', 'c']) {
      const { b, ok, min, max, triangles, flawed } = built(type, n, 1, seed);
      expect(ok).toBe(true);
      expect(flawed).toEqual([]);
      [w / 2, h, d / 2].forEach((reach, k) => { expect(max[k], `far side ${k}`).toBeLessThan(reach + 0.005); expect(min[k], `near side ${k}`).toBeGreaterThan((k === 1 ? 0 : -reach) - 0.005); });
      if (PIECES[type]!.mount === 'top') expect(Math.abs(min[1]!)).toBeLessThan(0.002);
      expect(triangles).toBeGreaterThan(20);
      expect(triangles).toBeLessThanOrEqual(budget);
      expect(b.prints.filter((print) => !canPaint(print.name)).map((print) => print.name)).toEqual([]);
    }
    expect(built(type, n, 0.5).triangles).toBeLessThanOrEqual(budget * 0.55);
    expect(built(type, n, 0.5).flawed).toEqual([]);
  });

  it('gives every variant a model of its own, and the first where none is asked for', () => {
    const looks = (type: string, n?: number): string => { const { b, triangles } = built(type, n, 1); return `${triangles} ${b.prints.map((print) => print.name).join()} ${[...b.batches.keys()].sort().join()}`; };
    for (const [type, count] of Object.entries(VARIANTS)) {
      const all = Array.from({ length: count }, (_, i) => looks(type, i + 1));
      expect(new Set(all).size).toBe(count);
      expect(looks(type)).toBe(all[0]);
    }
  });
});
