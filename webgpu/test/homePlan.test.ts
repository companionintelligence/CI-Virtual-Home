import { describe, expect, it } from 'vitest';
import { coastOf } from '../src/scene/coast/shape';
import { MeshBuilder, type Vec3 } from '../src/scene/geometry/MeshBuilder';
import { coastalHillside } from '../src/scene/homes/coastalHillside';
import { findWalls, planHome } from '../src/scene/homePlan';
import type { HillsidePlan } from '../src/scene/plan';
import { parseHomeSpec } from '../src/scene/schema/HomeSpec';
import { createGround } from '../src/scene/terrain';
import { flaws, zonesOf } from './support/flaws';

const spec = parseHomeSpec(coastalHillside), started = performance.now(), plan = planHome(spec), took = performance.now() - started;

describe('planHome', () => {
  it('builds valid geometry: finite, unit normals, faces wound with their normals', () => {
    let triangles = 0;
    for (const m of plan.batches) { expect(flaws(m), `${m.level} ${m.kind}`).toBe(0); triangles += m.indices.length / 3; }
    console.log(`${plan.batches.length} batches, ${triangles} triangles, atlas ${plan.atlas.width}x${plan.atlas.height}, ${took.toFixed(0)} ms`);
    expect(triangles).toBeLessThan(156_000); expect(plan.batches.length).toBeLessThan(30); expect(plan.atlas.height).toBeLessThanOrEqual(2048);
  });
  it('shares each wall once and leaves openings clear to walk through', () => {
    const between = findWalls(spec.rooms).filter((w) => w.axis === 'z' && w.line === 3 && w.sides[0] && w.sides[1]);
    expect(between).toHaveLength(1);
    const blocked = (x: number, z: number) => plan.colliders.some(({ min, max }) => x > min[0] - 0.2 && x < max[0] + 0.2 && z > min[2] - 0.2 && z < max[2] + 0.2 && min[1] < 1.6 && max[1] > 0.3);
    for (const [x, z] of [[3, 1.6], [7.5, -2.5], [7.5, 1.8], [6.75, 4], [-3.6, 4], [6, 7.6], [5.25, -4.5]] as const) expect(blocked(x, z), `${x}, ${z}`).toBe(false);
    for (const [x, z] of [[3, -2], [-10, -3], [10, 4], [-9.5, 4]] as const) expect(blocked(x, z), `${x}, ${z}`).toBe(true);
  });
  it('links every room to its neighbours, and the living spaces to the court', () => {
    expect(plan.openings.map((o) => o.rooms.join('>')).sort()).toEqual(['bedroom>exterior', 'gallery>bath', 'gallery>bedroom', 'gallery>study', 'great-room>exterior', 'great-room>gallery']);
  });
  it('bakes darker corners than open floor', () => {
    const study = plan.rooms.findIndex((r) => r.id === 'study'), floor = plan.batches.find((m) => m.kind === 'floor' && zonesOf(m).includes(study))!, first = zonesOf(floor).indexOf(study), uv = [...floor.occlusion.subarray(first * 2)].map((v) => v / 65535);
    const read = (u: number, v: number) => plan.atlas.data[(Math.floor(v * plan.atlas.height) * plan.atlas.width + Math.floor(u * plan.atlas.width)) * plan.atlas.channels]!;
    // Furniture stands on part of it, so the open floor is wherever it is brightest.
    const [u0, v0, , , u1, v1] = uv, across = [0.1, 0.3, 0.5, 0.7, 0.9], open = Math.max(...across.flatMap((x) => across.map((y) => read(u0! + (u1! - u0!) * x, v0! + (v1! - v0!) * y))));
    expect(read(u0!, v0!)).toBeLessThan(open - 40); expect(open).toBeGreaterThan(230);
  });
  it('takes its pictures from where someone can stand', () => {
    const ground = createGround(plan.ground), floors = [...spec.rooms.map((r) => ({ rect: r.rect, y: 0 })), ...spec.terraces, ...spec.grounds], names = [spec.viewpoint, ...spec.views];
    expect(spec.views.length).toBeGreaterThanOrEqual(3); expect(plan.views).toEqual(spec.views);
    for (const { eye: [x, y, z] } of names) {
      const floor = floors.find(({ rect: r }) => x > r.x && x < r.x + r.w && z > r.z && z < r.z + r.d)?.y ?? ground(x, z);
      expect(y - floor, `${x}, ${z}`).toBeGreaterThan(0.9); expect(y - floor, `${x}, ${z}`).toBeLessThan(3.6);
      expect(plan.colliders.some(({ min, max }) => x > min[0] - 0.2 && x < max[0] + 0.2 && z > min[2] - 0.2 && z < max[2] + 0.2 && y > min[1] && y < max[1]), `${x}, ${z}`).toBe(false);
    }
  });
  it('is deterministic', () => { expect(planHome(spec).atlas.data).toEqual(plan.atlas.data); });
  it('turns counter-clockwise from south', () => {
    const b = new MeshBuilder(); let facing: Vec3 = [0, 0, 0]; b.place([0, 0, 0], 90, () => { facing = b.directionToWorld([0, 0, 1]); });
    expect(facing.map((v) => v + 0)).toEqual([1, 0, 0]);
  });
});

it('keeps the hill under the floors, and falling to the sea', () => {
  const { ground } = coastOf(plan.ground as HillsidePlan);
  for (const { rect } of spec.rooms) for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) expect(ground(rect.x + rect.w * i / 8, rect.z + rect.d * j / 8)).toBeLessThan(-0.36);
  expect(ground(9, 13)).toBeLessThan(-0.8); expect(ground(0, 60)).toBeLessThan(-12); expect(ground(0, 220)).toBeLessThan(spec.terrain.seaLevel);
});

it('stands plants and visitors on what covers the hill', () => {
  const ground = createGround(plan.ground);
  for (const { rect: r, y } of [...spec.terraces, ...spec.beds, ...spec.grounds]) expect(ground(r.x + r.w / 2, r.z + r.d / 2)).toBeGreaterThanOrEqual(y);
  for (const p of plan.plants) if (p.y !== undefined) expect(Math.abs(ground(p.x, p.z) - p.y), `${p.species} at ${p.x.toFixed(1)}, ${p.z.toFixed(1)}`).toBeLessThan(0.5);
});
