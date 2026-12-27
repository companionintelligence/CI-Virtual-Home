import { describe, expect, it } from 'vitest';
import type { HomePlan, PlanRoom } from '../src/scene/plan';
import { sectionOf } from '../src/navigation/section';

type Aabb = HomePlan['colliders'][number];
const room = (name: string, x0: number, z0: number, x1: number, z1: number, level = 0): PlanRoom => ({ id: level, name, level, indoor: true, box: { min: [x0, level * 2.7, z0], max: [x1, level * 2.7 + 2.4, z1] } }) as unknown as PlanRoom;
const reach = { min: { x: -4, z: -4 }, max: { x: 4, z: 4 } }, cut = (rooms: PlanRoom[], colliders: Aabb[] = [], axis: 'x' | 'z' = 'x', flip = false): number => sectionOf({ rooms, colliders } as unknown as HomePlan, reach, axis, flip).at * 8 - 4;

describe('Where a home is cut open', () => {
  it('is in the middle of a room, and past a wall that lies there', () => {
    expect(cut([room('One', -3.8, -3.8, 3.8, 3.8)])).toBeCloseTo(0);
    // Seen from the right, the wall at 0.2 closes a strip of the room on the left; the cut goes on until one looks far enough into the other.
    for (const axis of ['x', 'z'] as const) { const two = axis === 'x' ? [room('Left', -3.8, -3.8, 0.2, 3.8), room('Right', 0.3, -3.8, 3.8, 3.8)] : [room('Back', -3.8, -3.8, 3.8, 0.2), room('Front', -3.8, 0.3, 3.8, 3.8)]; expect(cut(two, [], axis)).toBeLessThan(0.05); expect(cut(two, [], axis, true)).toSatisfy((at: number) => at > 0.3 || at < -1.5); }
  });

  it('goes past a curtain or a wardrobe that stands lengthwise in the middle of a room, and not past a table', () => {
    const one = [room('Under the roof', -3.8, -3.8, 3.8, 3.8)], thing = (x0: number, x1: number, high: number): Aabb[] => [{ min: [x0, 0, -3], max: [x1, high, 3] }];
    for (const flip of [false, true]) {
      const k = flip ? 1 : -1, near = k * 0.3, far = k * 0.5, box = (high: number): Aabb[] => thing(Math.min(near, far), Math.max(near, far), high), at = cut(one, box(2), 'x', flip);
      // One stands behind it, or so far before it that there is a room to be seen.
      expect(k * (at - near) > 0.15 || k * (near - at) > 1, `cut at ${at.toFixed(2)}, with a curtain from ${near} to ${far}`).toBe(true);
      expect(cut(one, box(0.8), 'x', flip)).toBeCloseTo(0);
    }
  });
});
