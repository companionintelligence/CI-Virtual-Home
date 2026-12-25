// A small house for trying out walking: three storeys, a straight stair, a spiral, 0.8 m doors, a terrace, garden steps, a pool and a pond.
import { Box3, Vector3, type Ray } from 'three/webgpu';
import type { Opened } from '../src/navigation/OrbitMode';
import type { Aabb, Vec2, Vec3 } from '../src/scene/geometry/MeshBuilder';
import type { HomeView } from '../src/scene/OpenHome';
import type { PlanRoom, Walkable } from '../src/scene/plan';

export interface Fixture {
  id: string; colliders: Aabb[]; walkable: Walkable[]; waters: { outline: Vec2[]; surface: number }[];
  rooms: { id: string; name: string; level: number; indoor: boolean; box: Aabb }[]; storeys: { levels: number[] }[]; bounds: Aabb; viewpoint: { eye: Vec3; target: Vec3 };
}

export const STOREY = 3.2;
const floor = (x: number, z: number, w: number, d: number, y: number): Walkable => ({ rect: { x, z, w, d }, y });
const stair = (x: number, z: number, w: number, d: number, y: number, axis: 'x' | 'z', y1: number): Walkable => ({ rect: { x, z, w, d }, y, rise: { axis, y1 } });
const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): Aabb => ({ min: [x0, y0, z0], max: [x1, y1, z1] });

/** A wall along an axis, with door openings given as [center, width]. */
function wall(axis: 'x' | 'z', line: number, from: number, to: number, y: number, doors: [number, number][] = [], thick = 0.14): Aabb[] {
  const out: Aabb[] = [], part = (a: number, b: number, y0: number, y1: number): void => { if (b - a > 1e-6) out.push(axis === 'x' ? box(a, y0, line - thick / 2, b, y1, line + thick / 2) : box(line - thick / 2, y0, a, line + thick / 2, y1, b)); };
  let at = from;
  for (const [center, width] of [...doors].sort((a, b) => a[0] - b[0])) { part(at, center - width / 2, y, y + 3); part(center - width / 2, center + width / 2, y + 2.4, y + 3); at = center + width / 2; }
  part(at, to, y, y + 3);
  return out;
}

/** `dx`, `dz` move the whole house, so tests can check that nothing depends on how it lines up with the net. */
export function testHouse(dx = 0, dz = 0): Fixture {
  const top = STOREY * 2, colliders: Aabb[] = [
    // Ground floor: living room, hall and kitchen side by side, 6 m deep.
    ...wall('x', 0, 0, 14, 0, [], 0.3), ...wall('x', 6, 0, 14, 0, [[4, 2.4], [9.2, 0.8]], 0.3), ...wall('z', 0, 0, 6, 0, [], 0.3), ...wall('z', 14, 0, 6, 0, [], 0.3),
    ...wall('z', 7.5, 0, 6, 0, [[4.6, 0.8]]), ...wall('z', 10, 0, 6, 0, [[1.3, 0.8]]),
    // First floor: a landing with a bedroom on either side.
    ...wall('x', 0, 0, 14, STOREY, [], 0.3), ...wall('x', 6, 0, 14, STOREY, [[3.6, 1]], 0.3), ...wall('z', 0, 0, 6, STOREY, [], 0.3), ...wall('z', 14, 0, 6, STOREY, [], 0.3),
    ...wall('z', 7.5, 0, 6, STOREY, [[5.3, 0.8]]), ...wall('z', 10, 0, 6, STOREY, [[1.3, 0.8]]),
    // Attic studio over the east half, opening onto a flat roof without a railing.
    ...wall('x', 0, 7.5, 14, top, [], 0.3), ...wall('x', 6, 7.5, 14, top, [], 0.3), ...wall('z', 14, 0, 6, top, [], 0.3), ...wall('z', 7.5, 0, 6, top, [[3, 0.8]], 0.3),
    // Treads of the straight stair, and its railing on the open side.
    ...Array.from({ length: 16 }, (_, i) => box(7.65, i * 0.2, 0.7 + i * 0.26, 8.6, (i + 1) * 0.2, 0.7 + (i + 1) * 0.26)), box(8.6, 0, 1.6, 8.65, STOREY + 0.9, 4.86),
    // Around the spiral: its column, and rails where the landing opens.
    box(12.2, 0, 1.4, 12.4, top + 1, 1.6),
    // Furniture.
    box(1, 0, 1, 3.2, 0.8, 2), box(4.4, 0, 2.4, 5.6, 0.42, 3.1), box(11, 0, 4.4, 12.6, 0.9, 5.3), box(1, STOREY, 0.4, 3, STOREY + 0.6, 2.4), box(12.6, STOREY, 4, 13.8, STOREY + 0.75, 5.6), box(8.6, top, 4.2, 10, top + 0.74, 5),
  ];
  const walkable: Walkable[] = [
    floor(0, 0, 7.5, 6, 0), floor(7.5, 0, 2.5, 6, 0), floor(10, 0, 4, 6, 0),
    stair(7.6, 0.7, 1, 4.16, 0, 'z', STOREY),
    // Drawn right across the stairwells, as a careless plan would.
    floor(0, 0, 7.5, 6, STOREY), floor(7.5, 0, 2.5, 6, STOREY), floor(10, 0, 4, 6, STOREY),
    // One turn of a spiral in four quarters, from the first floor to the attic.
    stair(11.3, 1.6, 1, 0.9, STOREY, 'z', STOREY), stair(12.3, 1.6, 1, 0.9, STOREY, 'x', STOREY + 0.8), stair(12.4, 0.6, 0.9, 1, STOREY + 1.6, 'z', STOREY + 0.8), stair(11.4, 0.6, 1, 0.9, STOREY + 2.4, 'x', STOREY + 1.6), stair(11.3, 1.5, 0.9, 1, STOREY + 2.4, 'z', top),
    floor(7.5, 0, 3.8, 6, top), floor(11.3, 2.5, 2.7, 3.5, top), floor(0, 0, 7.5, 6, top),
    // Outside: terrace two steps above a lawn that runs under it, and a balcony over it.
    floor(-1, 6.15, 13, 3, -0.05), stair(3, 9.15, 2, 1, -0.05, 'z', -0.8), floor(-6, 6.15, 26, 12, -0.8), floor(2, 6, 4, 1.4, STOREY),
  ];
  const outline: Vec2[] = [[-4, 12], [-1, 11.4], [0, 13.5], [-2, 15.6], [-4.4, 14.6]], pool: Vec2[] = [[8, 6.9], [11.6, 6.9], [11.6, 8.7], [8, 8.7]];
  const rooms = ([['living', 0, 7.5, 0], ['hall', 7.5, 10, 0], ['kitchen', 10, 14, 0], ['bedroom', 0, 7.5, STOREY], ['landing', 7.5, 10, STOREY], ['study', 10, 14, STOREY], ['studio', 7.5, 14, top]] as const).map(([id, x0, x1, y]) => ({ id, name: `The ${id}`, level: Math.round(y / STOREY), indoor: true, box: box(x0, y, 0, x1, y + 3, 6) }));
  const v = ([x, y, z]: Vec3): Vec3 => [x + dx, y, z + dz], b = (a: Aabb): Aabb => ({ min: v(a.min), max: v(a.max) }), p = ([x, z]: Vec2): Vec2 => [x + dx, z + dz];
  return {
    id: 'test-house', colliders: colliders.map(b), walkable: walkable.map((w) => ({ ...w, rect: { ...w.rect, x: w.rect.x + dx, z: w.rect.z + dz } })), waters: [{ outline: outline.map(p), surface: -0.85 }, { outline: pool.map(p), surface: -0.12 }],
    rooms: [...rooms.map((r) => ({ ...r, box: b(r.box) })), { id: 'garden', name: 'Garden', level: 0, indoor: false, box: b(box(-60, -5, 6, 60, 40, 60)) }], storeys: [{ levels: [0] }, { levels: [1] }, { levels: [2] }], bounds: b(box(-1, -0.8, -0.15, 14.15, top + 3.2, 9.15)), viewpoint: { eye: v([-9, 6, 22]), target: v([7, 3, 3]) },
  };
}

/** The test house taken apart as a view wants it, as far as navigation has to know: a storey each for its three levels, 4 m from one to the next where its floors are apart. */
export function openFixture({ rooms }: Pick<Fixture, 'rooms'>, shown: HomeView): Opened {
  const { mode } = shown, top = mode === 'dollhouse' ? shown.storey ?? 2 : 2, all = rooms.filter((r) => r.indoor && r.level <= top) as unknown as PlanRoom[], lift = (level: number): number => (mode === 'floors' ? level * 4 : 0);
  const boxOf = ({ box: { min, max }, level }: PlanRoom): Box3 => new Box3(new Vector3(...min), new Vector3(...max)).translate(new Vector3(0, lift(level), 0));
  const bounds = (target = new Box3()): Box3 => { target.makeEmpty(); for (const room of all) target.union(boxOf(room)); if (mode === 'floors') target.max.y += 5; return target; };
  return {
    mode, shown, top, storeyOf: ({ level }) => level, bounds,
    rest: (target = new Box3()) => {
      const { min, max } = bounds(target), { axis, at, flip } = shown.cut ?? { axis: 'x', at: 0.5 }, plane = min[axis] + (max[axis] - min[axis]) * at;
      if (mode === 'cut') { if (flip) min[axis] = plane; else max[axis] = plane; }
      return target;
    },
    rooms: () => all.map((room) => { const { min, max } = boxOf(room); return { room, storey: room.level, at: new Vector3((min.x + max.x) / 2, min.y + 1.1, (min.z + max.z) / 2) }; }),
    pick: (ray: Ray) => all.flatMap((room) => { const hit = ray.intersectBox(boxOf(room), new Vector3()); return hit ? [{ room, far: hit.distanceTo(ray.origin) }] : []; }).sort((a, b) => a.far - b.far)[0]?.room ?? null,
  };
}
