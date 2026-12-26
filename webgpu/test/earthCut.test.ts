import { float, vec3 } from 'three/tsl';
import { BufferGeometry, Group, Mesh, MeshStandardNodeMaterial, Vector3, type Material } from 'three/webgpu';
import { describe, expect, it } from 'vitest';
import { beyond, EarthCut, type Opening } from '../src/scene/earthCut';
import { onGround, thingsIn } from '../src/scene/looseThings';
import { Pit } from '../src/scene/Pit';
import type { HomePlan } from '../src/scene/plan';
import type { Storey } from '../src/scene/walls';
import { openHome } from './support/opened';

const LOT = { x: -15, z: -15, w: 30, d: 30 }, ALL = [1, 1, 1, 1] as const;
const storey = (floor: number, ceiling: number, levels: number[]): Storey => ({ name: `at ${floor}`, names: [], levels, floor, ceiling, outline: [{ x: -5, z: -4, w: 10, d: 8 }] });
/** A street storey over one that lies in the hill and opens to the north, and a hill that rises by 3 m from there to the street. */
const STOREYS = [storey(-3, -0.2, [0]), storey(0, 2.6, [1])], hill = (_: number, z: number): number => Math.min(0, Math.max(-3.2, z - 1));
const from = (more: Partial<Opening>): Opening => ({ sides: ALL, top: 1, plane: null, ...more });

describe('the cut in the hill around an open home', () => {
  const earth = EarthCut.of(STOREYS, LOT, hill)!;

  it('is only there where a storey lies in the hill', () => {
    expect(EarthCut.of(STOREYS, LOT, () => -3.2)).toBeNull();
    expect(EarthCut.of([storey(0, 2.6, [0])], LOT, (x) => (x > 12 ? 1 : -0.15))).toBeNull();
    expect(earth).not.toBeNull();
    expect(earth.x0).toBeGreaterThanOrEqual(LOT.x); expect(earth.z1).toBeLessThanOrEqual(LOT.z + LOT.d);
  });

  it('frees the rooms on the open sides and meets the ground again, never above it', () => {
    const open = from({});
    expect(earth.at(0, 4.3, open)).toBeCloseTo(-3.12 + 0.07 * 0.5, 1);
    for (let z = 4.3, last = -Infinity; z < 15; z += 0.1) { const y = earth.at(0, z, open); expect(y).toBeLessThanOrEqual(hill(0, z)); expect(y).toBeGreaterThanOrEqual(last); last = y; }
    expect(earth.at(0, 14, open)).toBe(hill(0, 14));
    // Whoever looks down at 27 degrees sees the floor along the front of the rooms.
    for (let out = 0; out < 8; out += 0.2) expect(earth.at(0, 4.23 + out, open)).toBeLessThanOrEqual(-3 + out * 0.51);
  });

  it('leaves the earth behind the sides that stay closed', () => {
    const north = from({ sides: [0, 0, 1, 0] });
    for (const [x, z] of [[0, 5], [6, 3], [-6, 3]] as const) expect(earth.at(x, z, north)).toBe(hill(x, z));
    earth.dig(north);
    expect(earth.gone(0, 5, north)).toBe(false); expect(earth.gone(0, 3, north)).toBe(true);
  });

  it('ends upright along a plane, and lies level with one that cuts the home like a plan', () => {
    const east = from({ plane: { axis: 'x', at: 1, flip: false } });
    expect(beyond(east, 2, 0)).toBe(true); expect(earth.at(0.9, 6, east)).toBe(hill(0.9, 6)); expect(earth.at(1.1, 6, east)).toBeLessThan(-2);
    const west = from({ plane: { axis: 'x', at: 1, flip: true } });
    expect(earth.at(1.1, 6, west)).toBe(hill(1.1, 6)); expect(earth.at(0.9, 6, west)).toBeLessThan(-2);
    const plan = from({ plane: { axis: 'y', at: -1.8, flip: false } });
    expect(earth.at(0, 4.3, plan)).toBeCloseTo(-1.8, 1); expect(earth.floor(0, 0, plan)).toEqual({ y: -3.12, inside: true });
  });

  it('is worked out again only when something has changed, and fast', () => {
    const open = from({ sides: [0.5, 1, 1, 1] });
    expect(earth.dig(open)).toBe(true); expect(earth.dig(open)).toBe(false);
    const start = performance.now();
    for (let i = 0; i < 50; i++) earth.dig(from({ sides: [i / 50, 1, 1, 1] }));
    expect((performance.now() - start) / 50).toBeLessThan(5);
  });

  it('lets an orbiting camera look over what is left, and the ground of a level home alone', () => {
    const room = (level: number, y: number) => ({ id: `r${level}`, name: '', level, indoor: true, box: { min: [-5, y, -4], max: [5, y + 2.6, 4] } });
    const plan = { storeys: STOREYS, rooms: [room(0, -3), room(1, 0)], batches: [], walkable: [{ rect: LOT, y: 0, ground: true }], ground: { kind: 'lot', seed: 1, context: 'suburb', cover: 'lawn', w: 30, d: 30, street: null, grade: 0, cuts: [], land: { heights: [[0, -4, -3.2], [0, 4, 0]], uneven: 0 } } } as unknown as HomePlan;
    const home = openHome(plan, { mode: 'dollhouse', storey: 0 }, new Vector3(0, 8, 20));
    expect(home.earth).not.toBeNull(); expect(home.opening.sides[0]).toBeGreaterThan(0.9); expect(home.opening.sides[2]).toBe(0);
    expect(home.before(0, 5)!).toBeLessThan(-2.4); expect(home.uprooted(0, 5)).toBe(true); expect(home.uprooted(0, -5)).toBe(false);
    home.show({ mode: 'whole' }, true); home.update(0, null, true);
    expect(home.before(0, 5)).toBeNull(); expect(home.uprooted(0, 5)).toBe(false);
    const level = openHome({ ...plan, ground: { ...plan.ground, land: undefined } } as unknown as HomePlan, { mode: 'dollhouse', storey: 0 });
    expect(level.earth).toBeNull(); expect(level.before(0, 5)).toBeNull();
  });
});

it('draws the cut land with a copy of its material that still has the nodes of the other', () => {
  const far = float(1), material = new MeshStandardNodeMaterial(), mesh = new Mesh<BufferGeometry, Material>(new BufferGeometry(), material), land = new Group(), earth = EarthCut.of(STOREYS, LOT, hill)!;
  material.userData.far = far; mesh.name = 'terrain:near'; land.add(mesh); earth.dig(from({}));
  const pit = new Pit(earth, land, { library: { surface: () => new MeshStandardNodeMaterial(), albedo: () => vec3(1) }, lights: null } as unknown as ConstructorParameters<typeof Pit>[2]);
  pit.show(from({}), true);
  expect(mesh.material).not.toBe(material); expect(mesh.material.userData.far).toBe(far);
  pit.dispose();
  expect(mesh.material).toBe(material);
});

describe('things that stand on the ground', () => {
  /** Boxes as a batch holds them, with corners of their own for each side. */
  const batch = (...boxes: [number, number, number, number, number, number][]) => {
    const positions: number[] = [], indices: number[] = [];
    for (const [x0, y0, z0, x1, y1, z1] of boxes) for (const axis of [0, 1, 2]) for (const end of [0, 1]) {
      const low = [x0, y0, z0], high = [x1, y1, z1], [u, v] = [(axis + 1) % 3, (axis + 2) % 3], first = positions.length / 3;
      for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const p = [0, 0, 0]; p[axis] = (end ? high : low)[axis]!; p[u] = (a ? high : low)[u]!; p[v] = (b ? high : low)[v]!; positions.push(...p); }
      indices.push(first, first + 1, first + 2, first, first + 2, first + 3);
    }
    return { positions: Float32Array.from(positions), normals: new Int16Array(positions.length / 3 * 4), indices: Uint32Array.from(indices) };
  };
  const everywhere = (): boolean => true;

  it('are whole, whatever they are made of', () => {
    const body = batch([0, 0.3, 0, 2, 1.4, 4.5]), wheels = batch([-0.1, 0, 0.4, 0.2, 0.6, 1], [-0.1, 0, 3.4, 0.2, 0.6, 4]), plate = batch([0.7, 0.5, 4.51, 1.2, 0.6, 4.53]), far = batch([8, 0, 0, 9, 1, 1]);
    const things = thingsIn([body, wheels, plate, null, far], everywhere);
    expect(things).toHaveLength(2); expect([...things.find((t) => t.x0 < 1)!.triangles.keys()].sort()).toEqual([0, 1, 2]);
  });

  it('are neither paving nor a fence', () => {
    expect(thingsIn([batch([0, 0, 0, 3, 0.05, 3])], everywhere)).toHaveLength(0);
    expect(thingsIn([batch([0, 0.5, 0, 20, 0.7, 0.1])], everywhere)).toHaveLength(0);
    const posts = Array.from({ length: 11 }, (_, i): [number, number, number, number, number, number] => [i * 2, 0, 0, i * 2 + 0.1, 1, 0.1]), rails = Array.from({ length: 10 }, (_, i): [number, number, number, number, number, number] => [i * 2, 0.5, 0, i * 2 + 2.05, 0.7, 0.1]);
    // Taken apart into its parts, so that it can end at the cut.
    expect(thingsIn([batch(...posts, ...rails)], everywhere).length).toBeGreaterThan(10);
  });

  /** A path of flagstones that runs down a slope, with a flight of steps in it: risers with treads on them, between two walls. */
  const slope = (_: number, z: number): number => (z < 4 ? 0 : z > 7 ? -1.5 : (4 - z) / 2), step = (k: number): number => -k * 0.3;
  const stones = Array.from({ length: 24 }, (_, i) => i * 0.5).filter((z) => z < 3.9 || z > 7.1).map((z): [number, number, number, number, number, number] => [0, slope(0, z), z, 1.2, slope(0, z) + 0.05, z + 0.48]);
  const risers = [1, 2, 3, 4].map((k): [number, number, number, number, number, number] => [0, -1.6, 3.5 + k * 0.6, 1.2, step(k), 4.1 + k * 0.6]), treads = [1, 2, 3, 4].map((k): [number, number, number, number, number, number] => [-0.05, step(k), 3.45 + k * 0.6, 1.25, step(k) + 0.05, 4.13 + k * 0.6]);
  const kerbs = [-0.2, 1.2].map((x): [number, number, number, number, number, number] => [x, -1.6, 3.9, x + 0.2, 0.1, 7.4]);

  it('are flights of garden steps with their treads, whatever path they lie in', () => {
    const things = thingsIn([batch(...stones), batch(...risers, ...treads, ...kerbs)], everywhere, slope);
    expect(things).toHaveLength(1); expect([...things[0]!.triangles.keys()]).toEqual([1]);
    expect(things[0]!.triangles.get(1)).toHaveLength((risers.length + treads.length + kerbs.length) * 12);
    expect(things[0]!.z0).toBeGreaterThan(3.8); expect(things[0]!.z1).toBeLessThan(7.5);
  });

  it('take the snow on them along, and leave that around them', () => {
    const bench = batch([4, 0, 1, 5.6, 0.45, 1.5]), snow = { ...batch([4.02, 0.451, 1.02, 5.58, 0.52, 1.48], [3.4, 0, 0.6, 6, 0.04, 2]), kind: 'snow' as const }, things = thingsIn([bench, snow], everywhere, () => 0);
    expect(things).toHaveLength(1); expect(things[0]!.triangles.get(1)).toEqual(Array.from({ length: 12 }, (_, i) => i * 3));
  });

  it('stand on the ground, unlike what hangs on a wall', () => {
    const [marks] = onGround([batch([0, 0, 0, 3, 0.05, 3], [1, 0.05, 1, 2, 0.8, 1.4], [6, 1.9, 0, 6.2, 2.2, 0.2], [8, -1.4, 0, 9, -1, 1])], everywhere, (x) => (x > 7 ? -1.5 : 0));
    const of = (box: number): number[] => [...marks!.slice(box * 12, box * 12 + 12)];
    for (const box of [0, 1, 3]) expect(of(box).every((m) => m === 1)).toBe(true);
    expect(of(2).some((m) => m === 1)).toBe(false);
  });
});
