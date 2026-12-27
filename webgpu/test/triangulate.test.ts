import { describe, expect, it } from 'vitest';
import type { Vec2 } from '../src/scene/geometry/MeshBuilder';
import { triangulate } from '../src/scene/geometry/triangulate';

const area = (r: readonly Vec2[]): number => Math.abs(r.reduce((sum, p, i) => { const q = r[(i + 1) % r.length]!; return sum + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
const hole = (x0: number, x1: number, y0: number, y1: number): Vec2[] => [[x0, y0], [x0, y1], [x1, y1], [x1, y0]];

describe('a wall with holes', () => {
  // A garage door from the ground and two windows beside it.
  const wall: Vec2[] = [[-8.7, 0], [-8.1, 0], [-8.1, 2.2], [-5.5, 2.2], [-5.5, 0], [0, 0], [0, 2.7], [-8.7, 2.7]];
  it.each([1.9, 2.1, 2.2, 1.1 + 1.1, 2.2 - 1e-7, 2.4])('is covered around windows whose heads are at %d', (head) => {
    const holes = [hole(-5.05, -4.35, 1, head), hole(-4.05, -3.35, 1, head)], points = [...wall, ...holes.flat()], covered = triangulate(wall, holes).reduce((sum, t) => sum + area(t.map((i) => points[i]!)), 0);
    expect(covered).toBeCloseTo(area(wall) - holes.reduce((sum, h) => sum + area(h), 0), 6);
  });
  it('is covered around a row of level windows', () => {
    const wide: Vec2[] = [[0, 0], [12, 0], [12, 3], [0, 3]], holes = [1, 3, 5, 7, 9].map((x) => hole(x, x + 1, 1, 2)), points = [...wide, ...holes.flat()];
    expect(triangulate(wide, holes).reduce((sum, t) => sum + area(t.map((i) => points[i]!)), 0)).toBeCloseTo(31, 6);
  });
});
