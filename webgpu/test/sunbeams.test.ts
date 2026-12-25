import { describe, expect, it } from 'vitest';
import { findBeams, type Beam } from '../src/scene/Sunbeams';
import type { Aabb, Vec3 } from '../src/scene/geometry/MeshBuilder';
import type { Glazing, PlanRoom } from '../src/scene/plan';

const HIGH = 40 * Math.PI / 180, SOUTH: Vec3 = [0, Math.sin(HIGH), Math.cos(HIGH)];
const room: PlanRoom = { id: 'living', name: 'Living', indoor: true, level: 0, box: { min: [0, 0, 0], max: [5, 2.7, 4] }, capture: [2.5, 1.5, 2] };
/** In the south wall, from 1 to 2.2 m high. */
const pane: Glazing = { center: [2.5, 1.6, 4], width: 1.6, height: 1.2, outward: [0, 0, 1], zone: 'living' };
const box = (min: Vec3, max: Vec3): Aabb => ({ min, max });
const beams = (occluders: Aabb[] = [], toSun = SOUTH, glazing = [pane], limit = 6): Beam[] => findBeams({ glazing, rooms: [room], occluders }, toSun, limit);
const foot = (b: Beam): number => b.center[1] - b.halfHeight;

describe('a beam', () => {
  it('fills a free pane and goes on to the floor', () => {
    const [beam, ...rest] = beams();
    expect(rest).toEqual([]);
    expect(beam).toMatchObject({ center: [2.5, expect.closeTo(1.6, 6), 4], halfWidth: expect.closeTo(0.8, 6), halfHeight: expect.closeTo(0.6, 6), floor: 0 });
    beam!.rows.forEach((far, i) => expect(far).toBeCloseTo((1 + 1.2 * (i + 0.5) / 4) / SOUTH[1], 6));
    beam!.columns.forEach((far) => expect(far).toBeCloseTo(beam!.rows[3], 6));
  });
  it('ends on the worktop it falls on', () => {
    const top = 0.9, deep = 0.6, [beam] = beams([box([1.6, top - 0.04, 4 - deep], [3.4, top, 4])]);
    // What comes in lower lands on the worktop within a hand's breadth of the pane.
    expect(foot(beam!)).toBeGreaterThan(1.2);
    expect(foot(beam!) + 2 * beam!.halfHeight).toBeCloseTo(2.2, 6);
    expect(Math.min(...beam!.rows)).toBeGreaterThan(1);
  });
  it('stops at a cabinet across half of the pane', () => {
    const [beam] = beams([box([2.5, 0, 2], [5, 2.7, 2.2])]), [left, , , right] = beam!.columns;
    expect(Math.min(left, right)).toBeCloseTo(1.7 / SOUTH[2], 6);
    expect(Math.max(left, right)).toBeGreaterThan(3);
  });
  it('does not pass a closed blind', () => { expect(beams([box([1.6, 0.9, 3.8], [3.4, 2.3, 3.83])])).toEqual([]); });
  it('comes through the part of a pane that eaves leave in the sun', () => {
    const [beam] = beams([box([0, 2.7, 4], [5, 2.8, 5.2])]);
    expect(foot(beam!)).toBeCloseTo(1, 6);
    expect(beam!.halfHeight).toBeLessThan(0.5);
  });
  it('needs a sun in the sky, on its side of the house', () => {
    expect(beams([], [0, SOUTH[1], -SOUTH[2]])).toEqual([]);
    expect(beams([], [0, 0.01, 1])).toEqual([]);
  });
  it('is drawn for the largest panes first', () => {
    const small: Glazing = { ...pane, center: [0.6, 1.6, 4], width: 0.4 };
    expect(beams([], SOUTH, [small, pane], 1).map((b) => b.center[0])).toEqual([expect.closeTo(2.5, 6)]);
    expect(beams([], SOUTH, [small, pane])).toHaveLength(2);
  });
});
