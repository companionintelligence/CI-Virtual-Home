import { describe, expect, it } from 'vitest';
import { CELLS, RoomMeter, cellDirection } from '../src/rendering/pipeline/roomMeter';
import type { Aabb, Vec3 } from '../src/scene/geometry/MeshBuilder';

const box: Aabb = { min: [0, 0, 0], max: [8, 3, 5] }, middle: Vec3 = [4, 1.5, 2.5], meter = new RoomMeter(box, middle);
const of = (value: (d: Vec3) => number): number[] => Array.from({ length: CELLS }, (_, i) => value(cellDirection(i)));
/** A window fills the wall at the end of the x axis, four stops over the rest. */
const window = of(([x, y, z]) => (x > 0 && x * 1.5 > Math.abs(y) * 4 && x * 2.5 > Math.abs(z) * 4 ? 4 : 0));

describe('the light meter of a room', () => {
  it('looks everywhere alike', () => {
    const mean = [0, 1, 2].map((k) => of((d) => d[k]!).reduce((p, q) => p + q, 0) / CELLS);
    for (const m of mean) expect(Math.abs(m)).toBeLessThan(0.02);
  });
  it('gives an evenly lit room one brightness, from every place and in every direction', () => {
    for (const eye of [null, middle, [0.2, 1.6, 0.2], [9, 1.6, 2]] as const) for (const toward of [null, [1, 0, 0], [0, 0, -1], [0, -1, 0]] as const) expect(meter.mean(of(() => 3), eye, toward)).toBeCloseTo(3, 5);
  });
  it('is brightest toward the window and darkest away from it', () => {
    const [to, along, from] = ([[1, 0, 0], [0, 0, 1], [-1, 0, 0]] as const).map((d) => meter.mean(window, [4, 1.6, 2.5], d)) as [number, number, number];
    expect(to).toBeGreaterThan(along + 0.5);
    expect(along).toBeGreaterThan(from - 0.05);
    expect(from).toBeLessThan(0.5);
  });
  it('sees more of a window from close by than from the far end of the room', () => {
    expect(meter.mean(window, [6.5, 1.6, 2.5], [1, 0, 0])).toBeGreaterThan(meter.mean(window, [0.6, 1.6, 2.5], [1, 0, 0]) + 0.3);
  });
  it('changes little when the head turns a little', () => {
    let last = meter.mean(window, [2, 1.6, 2], [1, 0, 0]);
    for (let a = 2; a <= 360; a += 2) { const r = a * Math.PI / 180, now = meter.mean(window, [2, 1.6, 2], [Math.cos(r), 0, Math.sin(r)]); expect(Math.abs(now - last)).toBeLessThan(0.25); last = now; }
  });
});
