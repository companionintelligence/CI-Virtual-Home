import { describe, expect, it } from 'vitest';
import { shutOff, shutRooms } from '../src/navigation/reach';
import { Site } from '../src/navigation/Site';
import type { Aabb } from '../src/scene/geometry/MeshBuilder';
import type { HomePlan, LotPlan, PlanRoom, Walkable } from '../src/scene/plan';

const room = (id: string, name: string, min: [number, number, number], max: [number, number, number]): PlanRoom => ({ id, name, indoor: true, level: 0, box: { min, max } }) as unknown as PlanRoom;
const wall = (x0: number, z0: number, x1: number, z1: number, y0 = 0, y1 = 3): Aabb => ({ min: [x0, y0, z0], max: [x1, y1, z1] });

/** Two rooms in a row and a deck behind them over a garden 2.5 m below. `inner`: a door between the rooms. `rail`: one before the door to the deck. `steps`: from the deck to the garden. `loft`: a room under the roof, with a stair or without. `dug`: a hole under the steps, between the walls that carry them. */
function home({ inner = true, rail = false, steps = true, loft = '' as '' | 'stair' | 'none', dug = false } = {}): [HomePlan, Site] {
  const walkable: Walkable[] = [
    { rect: { x: -12, z: -12, w: 24, d: 24 }, y: 0, ground: true }, { rect: { x: -4, z: 0, w: 4, d: 4 }, y: 0.1 }, { rect: { x: 0, z: 0, w: 4, d: 4 }, y: 0.1 }, { rect: { x: -4, z: -3, w: 8, d: 3 }, y: 0.05 },
    ...(steps ? [{ rect: { x: 2, z: -7, w: dug ? 1.4 : 1.2, d: 4 }, y: -2.5, rise: { axis: 'z' as const, y1: 0.05 } }] : []),
    ...(loft ? [{ rect: { x: 0, z: 0, w: 3, d: 4 }, y: 2.9 }, { rect: { x: 3, z: 0, w: 1, d: 0.5 }, y: 2.9 }] : []), ...(loft === 'stair' ? [{ rect: { x: 3, z: 0.5, w: 1, d: 3 }, y: 2.9, rise: { axis: 'z' as const, y1: 0.1 } }] : []),
  ];
  const colliders = [
    wall(-4.2, 0, -4, 4), wall(4, 0, 4.2, 4), wall(-4.2, 4, -2.6, 4.2), wall(-1.6, 4, 4.2, 4.2), ...(inner ? [wall(-0.1, 0, 0.1, 1.4), wall(-0.1, 2.4, 0.1, 4)] : [wall(-0.1, 0, 0.1, 4)]),
    wall(-4.2, -0.2, 1.4, 0), wall(2.6, -0.2, 4.2, 0), ...(rail ? [wall(-4, -0.4, 4, -0.3, 0, 1)] : []), ...(dug ? [wall(1.95, -7, 2.2, -3, -5, -2.9), wall(3.2, -7, 3.45, -3, -5, -2.9)] : []),
  ];
  const ground = (x: number, z: number): number => (dug && x > 2 && x < 3.4 && z > -7 && z < -3 ? -5 : z > 4 ? 0 : z < 3.8 ? -2.5 : (z - 4) * 12.5);
  const plan = {
    rooms: [room('a', 'Hall', [-4, 0.1, 0], [0, 2.8, 4]), room('b', 'Study', [0, 0.1, 0], [4, 2.8, 4]), ...(loft ? [{ ...room('c', 'Loft', [0, 2.9, 0], [4, 5, 4]), level: 1 }] : [])], walkable, colliders, occluders: colliders, openings: [{ rooms: ['a', 'yard'], kind: 'door', center: [-2.1, 1.1, 4.1], normal: [0, 0, 1], halfWidth: 0.5 }],
    waters: [], plants: [], items: [], storeys: [], bounds: { min: [-4, 0, -3], max: [4, 3, 4] }, viewpoint: { eye: [-2, 1.7, 9], target: [0, 1, 0] }, ground: { kind: 'lot', w: 24, d: 24, cuts: [], land: { heights: [[0, 0, 0]] } },
  } as unknown as HomePlan;
  return [plan, new Site(plan, ground)];
}

describe('what nobody can walk to', () => {
  it('is nothing in a home with doors and steps', () => { expect(shutOff(...home()).filter((s) => s.kind !== 'garden')).toEqual([]); });

  it('is a room without a door, and what lies behind it', () => {
    const shut = shutOff(...home({ inner: false, steps: false }));
    expect(shut.some((s) => s.kind === 'room' && s.name === 'Study' && s.size > 5)).toBe(true);
    expect(shut.some((s) => s.kind === 'terrace' && s.size > 10)).toBe(true);
  });

  it('is a deck with a railing before its door, and the garden below that only it leads to', () => {
    const shut = shutOff(...home({ rail: true }));
    expect(shut.map((s) => s.kind)).not.toContain('room'); expect(shut.length).toBeGreaterThan(0);
    expect(shut[0]!.at[2]).toBeLessThan(0);
  });

  it('is not the hollow under a storey', () => {
    const [plan, site] = home({ rail: true, steps: false }), low = (): number => shutOff(plan, site).filter((s) => s.kind === 'garden' && s.at[1] < -1).length;
    expect(low()).toBe(1);
    plan.rooms.push(room('d', 'Gallery', [-12, 0.1, -12], [12, 2.8, 4.2]));
    expect(low()).toBe(0);
  });
});

it('is not the hole that is dug for garden steps, which are solid', () => {
  const [plan, site] = home({ dug: true }), low = (): number => shutOff(plan, site).filter((s) => s.at[1] < -4).length;
  expect(low()).toBe(1);
  (plan.ground as LotPlan).cuts.push({ outline: [[2, -7], [3.4, -7], [3.4, -3], [2, -3]], y: -5, bank: 0 });
  expect(low()).toBe(0);
});

describe('what a design is told about it', () => {
  const STOREYS = ['Ground floor', 'Under the roof'];
  it('is nothing where all of the rooms can be walked to', () => { expect(shutRooms(...home(), STOREYS)).toEqual([]); expect(shutRooms(...home({ loft: 'stair' }), STOREYS)).toEqual([]); });
  it('is a storey in one sentence that no stair leads to', () => {
    const said = shutRooms(...home({ loft: 'none' }), STOREYS);
    expect(said).toHaveLength(1); expect(said[0]).toMatch(/^nobody can walk to the storey Under the roof/);
  });
  it('is a room by its name, and not the flat of a neighbor', () => {
    const [plan, site] = home({ inner: false }), said = shutRooms(plan, site, STOREYS);
    expect(said).toHaveLength(1); expect(said[0]).toMatch(/^nobody can walk to Study \(Ground floor\)/);
    plan.rooms[1]!.whose = 'others';
    expect(shutRooms(plan, site, STOREYS)).toEqual([]);
  });
});
