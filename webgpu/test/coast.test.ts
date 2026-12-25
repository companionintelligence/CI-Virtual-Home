import { PerspectiveCamera } from 'three/webgpu';
import { describe, expect, it } from 'vitest';
import { NEAR, stretch } from '../src/scene/coast/compass';
import { coastMesh, LOW, plotMesh, seaMesh } from '../src/scene/coast/mesh';
import { beside, coastOf } from '../src/scene/coast/shape';
import { scatterDistant } from '../src/scene/FoliageImpostorSystem';
import { planHome } from '../src/scene/homePlan';
import { coastalHillside } from '../src/scene/homes/coastalHillside';
import { seeded } from '../src/scene/noise';
import { plateSides } from '../src/scene/landscape/plate';
import { PLAN_LIMITS, plotOf, type HillsidePlan } from '../src/scene/plan';
import { LOT } from '../src/scene/portals';
import { parseHomeSpec } from '../src/scene/schema/HomeSpec';

const home = planHome(parseHomeSpec(coastalHillside), 2), ground = home.ground as HillsidePlan, mesh = coastMesh(ground, 0.5), { positions, order } = mesh, coast = coastOf(ground);
const corner = (index: number): [number, number, number] => [positions[index * 3]!, positions[index * 3 + 1]!, positions[index * 3 + 2]!];

describe('the coast', () => {
  it('has whole numbers everywhere and faces up on the hill', () => {
    for (const list of [positions, mesh.normals, mesh.tangents, mesh.uvs]) expect(list.every(Number.isFinite)).toBe(true);
    let down = 0; for (let v = 0; v < positions.length / 3; v++) if (mesh.kinds[v * 4]! === 0 && mesh.normals[v * 3 + 1]! < -0.2) down++;
    expect(down / (positions.length / 3)).toBeLessThan(0.01);
  });

  it('spends fewer triangles on a phone', () => {
    const count = ({ near, all }: typeof order): number => (near.length + all[all.length - 1]! / 2) / 3;
    expect(count(order)).toBeLessThan(60_000); expect(count(coastMesh(ground, 1).order)).toBeLessThan(150_000);
  });

  it('has no blades on its skyline', () => {
    // How high the land beyond 250 m reaches in each quarter of a degree, from the opening viewpoint: nothing may stand out by half a degree from both of its sides.
    const [ex, ey, ez] = home.viewpoint.eye, bins = 1440;
    for (const quality of [1, 0.79]) {
      const { positions: p, order: { far } } = coastMesh(ground, quality), top = new Float64Array(bins).fill(-90);
      const look = (v: number): [number, number] => { const x = p[v * 3]! - ex, z = p[v * 3 + 2]! - ez, away = Math.hypot(x, z); return away < 250 ? [NaN, 0] : [(Math.atan2(z, x) / Math.PI / 2 + 0.5) * bins, Math.atan2(p[v * 3 + 1]! - ey, away) * 57.2958]; };
      for (let t = 0; t < far.length; t++) {
        const [a, high] = look(far[t]!), [b, other] = look(far[t - t % 3 + (t + 1) % 3]!);
        if (Math.abs(a - b) < bins / 4) for (let q = Math.ceil(Math.min(a, b)); q <= Math.max(a, b); q++) top[q % bins] = Math.max(top[q % bins]!, a === b ? Math.max(high, other) : high + (other - high) * (q - a) / (b - a));
      }
      const beside = (q: number, side: number): number => Math.min(...[1, 2, 3, 4, 5, 6].map((k) => top[(q + side * k + bins) % bins]!));
      top.forEach((high, q) => { if (high > 0.6) expect(high - Math.max(beside(q, -1), beside(q, 1)), `${q / 4 - 180} degrees from east`).toBeLessThan(0.5); });
    }
  });

  it('shows the drive on top of the land, all along, and keeps it clear', () => {
    type Triangle = readonly (readonly [number, number, number])[];
    const spec = parseHomeSpec(coastalHillside), way = ground.ways[spec.paths.findIndex((p) => p.kind === 'gravel')]!, [xs, zs] = [0, 1].map((k) => way.line.map((p) => p[k]!)) as [number[], number[]], west = Math.min(...xs) - 12, north = Math.min(...zs) - 12, south = Math.max(...zs) + 12;
    const near = (p: ArrayLike<number>, list: ArrayLike<number>): Triangle[] => {
      const out: Triangle[] = [];
      for (let t = 0; t < list.length; t += 3) if ([0, 1, 2].some((k) => p[list[t + k]! * 3]! > west && p[list[t + k]! * 3 + 2]! > north && p[list[t + k]! * 3 + 2]! < south)) out.push([0, 1, 2].map((k) => [p[list[t + k]! * 3]!, p[list[t + k]! * 3 + 1]!, p[list[t + k]! * 3 + 2]!] as const));
      return out;
    };
    // The highest place over a spot that faces up.
    const top = (triangles: Triangle[], x: number, z: number): number => {
      let high = -Infinity;
      for (const [a, b, c] of triangles as unknown as [number, number, number][][]) {
        const area = (b![0] - a![0]) * (c![2] - a![2]) - (c![0] - a![0]) * (b![2] - a![2]);
        if (area > -1e-9) continue;
        const u = ((x - a![0]) * (c![2] - a![2]) - (c![0] - a![0]) * (z - a![2])) / area, v = ((b![0] - a![0]) * (z - a![2]) - (x - a![0]) * (b![2] - a![2])) / area;
        if (u >= 0 && v >= 0 && u + v <= 1) high = Math.max(high, a![1] + u * (b![1] - a![1]) + v * (c![1] - a![1]));
      }
      return high;
    };
    for (const quality of [1, 0.5]) {
      const plan = planHome(spec, 2, quality), { positions: p, order: { near: close, far, all } } = coastMesh(plan.ground as HillsidePlan, quality), land = [...near(p, close), ...near(p, far.subarray(0, all[all.length - 1]! / 2))], built = plan.batches.filter((m) => m.kind === 'surface').flatMap((m) => near(m.positions, m.indices));
      for (let i = 2; i + 1 < way.line.length; i++) {
        const [ax, az] = way.line[i]!, [bx, bz] = way.line[i + 1]!, l = Math.hypot(bx - ax, bz - az);
        for (const side of [-1.8, 0, 1.8]) for (const t of [0, 0.5]) { const x = ax + (bx - ax) * t - (bz - az) / l * side, z = az + (bz - az) * t + (bx - ax) / l * side; expect(top(built, x, z), `${x.toFixed(1)}, ${z.toFixed(1)} at quality ${quality}`).toBeGreaterThan(top(land, x, z)); }
      }
    }
    const trees = scatterDistant(home, coast.ground, 400);
    expect(trees.length).toBeGreaterThan(100);
    for (const { x, z } of trees) expect(beside(way, x, z)).toBeGreaterThan(0.5);
    for (const { x, z } of home.plants) expect(beside(way, x, z)).toBeGreaterThan(0);
  });

  it('keeps high land for mirrors', () => {
    const top = (list: Uint32Array, t: number): number => Math.max(corner(list[t]!)[1], corner(list[t + 1]!)[1], corner(list[t + 2]!)[1]);
    for (let t = 0; t < order.near.length; t += 3) expect(top(order.near, t) >= LOW).toBe(t >= order.nearHigh);
    for (let t = order.high[0]!; t < order.far.length; t += 3) expect(top(order.far, t)).toBeGreaterThanOrEqual(LOW);
  });

  it('draws all the land a camera sees, and seldom much more', () => {
    const random = seeded(5), camera = new PerspectiveCamera(55, 16 / 9, 0.05, 4000), half = order.all[order.all.length - 1]! / 2;
    let drawn = 0;
    for (let i = 0; i < 60; i++) {
      const a = random() * 6.3, r = random() * 32;
      camera.position.set(Math.cos(a) * r, 1 + random() * 3, Math.sin(a) * r); camera.rotation.set((random() - 0.5) * 0.7, random() * 6.3, 0, 'YXZ'); camera.aspect = random() < 0.3 ? 0.46 : 16 / 9; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
      const [from, count] = stretch(order.all, camera.matrixWorld.elements, camera.projectionMatrix.elements), chosen = new Set<string>(), m = camera.matrixWorldInverse.elements, p = camera.projectionMatrix.elements;
      const key = (t: number): string => `${order.far[t]},${order.far[t + 1]},${order.far[t + 2]}`;
      for (let t = from; t < from + count; t += 3) chosen.add(key(t));
      drawn += count / half / 60;
      for (let t = 0; t < half; t += 3) {
        const seen = [0, 1, 2].some((k) => { const [x, y, z] = corner(order.far[t + k]!), deep = -(m[2]! * x + m[6]! * y + m[10]! * z + m[14]!); return deep > 0 && Math.abs(p[0]! * (m[0]! * x + m[4]! * y + m[8]! * z + m[12]!)) < deep && Math.abs(p[5]! * (m[1]! * x + m[5]! * y + m[9]! * z + m[13]!)) < deep; });
        if (seen && !chosen.has(key(t))) throw new Error(`${key(t)} is in view and left out from ${camera.position.toArray().map((v) => v.toFixed(1)).join()}`);
      }
    }
    expect(drawn).toBeLessThan(0.55);
  });

  it('shows everything to a camera that looks straight down, and to one far out', () => {
    const camera = new PerspectiveCamera(90, 1, 0.1, 4000), all = [0, order.all[order.all.length - 1]! / 2];
    camera.position.set(0, 1.6, 0); camera.rotation.set(-Math.PI / 2, 0, 0); camera.updateMatrixWorld();
    expect(stretch(order.all, camera.matrixWorld.elements, camera.projectionMatrix.elements)).toEqual(all);
    camera.position.set(NEAR + 1, 1.6, 0); camera.rotation.set(0, 0, 0); camera.updateMatrixWorld();
    expect(stretch(order.all, camera.matrixWorld.elements, camera.projectionMatrix.elements)).toEqual(all);
  });

  it('lies on the ground that plants and visitors stand on', () => {
    for (const p of home.plants) if (p.y === undefined) expect(coast.ground(p.x, p.z)).toBeGreaterThan(ground.seaLevel);
    const { depth, positions: water } = seaMesh(ground, 0.5, [420, 700, 1050, 2000]);
    expect(depth.every((d) => d >= 0)).toBe(true); for (let v = 1; v < water.length; v += 3) expect(water[v]).toBeCloseTo(ground.seaLevel, 3);
  });
});

describe('the home on a table', () => {
  const plot = plotOf(ground), sheet = plotMesh(ground), inside = (x: number, z: number, by = 0.001): boolean => x > plot.x - by && x < plot.x + plot.w + by && z > plot.z - by && z < plot.z + plot.d + by;

  it('brings along the land under everything that was built', () => {
    for (const { min, max } of home.rooms.filter((r) => r.indoor).map((r) => r.box)) { expect(inside(min[0], min[2], -1)).toBe(true); expect(inside(max[0], max[2], -1)).toBe(true); }
    for (const { rect: r } of ground.paved) { expect(inside(r.x, r.z, -1)).toBe(true); expect(inside(r.x + r.w, r.z + r.d, -1)).toBe(true); }
    let own = 0;
    for (const { ranges, positions: p, indices } of home.batches) for (const { zone, part, start, count } of ranges) if (zone === PLAN_LIMITS.zones && part === LOT) for (let i = start; i < start + count; i += 3) {
      own++;
      expect(inside(...([0, 2].map((k) => [0, 1, 2].reduce((sum, c) => sum + p[indices[i + c]! * 3 + k]! / 3, 0)) as [number, number]), 0.03)).toBe(true);
    }
    expect(own).toBeGreaterThan(100);
  });

  it('is cut along straight edges, down to below its lowest place', () => {
    const { positions: p, normals, indices, lowest } = sheet, xs = [...p].filter((_, i) => i % 3 === 0), zs = [...p].filter((_, i) => i % 3 === 2);
    expect([Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)].map((v) => Math.round(v * 1000) / 1000)).toEqual([plot.x, plot.x + plot.w, plot.z, plot.z + plot.d].map((v) => Math.round(v * 1000) / 1000));
    expect(indices.length / 3).toBeLessThan(12_000);
    for (let i = 1; i < normals.length; i += 3) expect(normals[i]).toBeGreaterThan(0);
    const sides = plateSides(p, indices, plot, lowest), at = sides.getAttribute('position').array, foot = Math.min(...[...at].filter((_, i) => i % 3 === 1));
    expect(foot).toBeCloseTo(lowest - 0.7, 3);
    expect(at.length / 3 / 4 - 1).toBe(2 * (Math.ceil(plot.w / 0.6) + Math.ceil(plot.d / 0.6)));
    sides.dispose();
  });
});
