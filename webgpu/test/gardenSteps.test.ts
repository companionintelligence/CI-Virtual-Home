import { describe, expect, it } from 'vitest';
import { Site } from '../src/navigation/Site';
import { MeshBuilder, type Vec3 } from '../src/scene/geometry/MeshBuilder';
import { createHouse } from '../src/scene/house/context';
import { fitToMetric } from '../src/scene/house/metric';
import { planHouse } from '../src/scene/house/planHouse';
import { buildSite } from '../src/scene/house/site';
import type { HouseSpec } from '../src/scene/house/types';
import { garden, home, mid, pad, type HomeLook } from '../src/scene/homes/kit';
import { packBatches, type HomePlan } from '../src/scene/plan';
import { createGround } from '../src/scene/terrain';
import { Solid } from './support/inspect';

const EDGE = -4, WAY = 1;
/** A house on level ground, and beside it a bank with a wall before it that three steps lead up. */
function bank(up: number): HouseSpec {
  const h = home({ id: 'try', name: 'Try', styleKey: 'cottage', style: 'A home for tests', people: [{ id: 'a', name: 'A', age: 40, does: 'tests', room: 'Living room' }], lot: { w: 30, d: 24, street: 'S', ground: 'lawn', land: { heights: [[-15, -12, up], [-15, 12, up], [15, -12, 0], [15, 12, 0]], pads: [pad([EDGE, -8, 12, 8], 0), pad([-14, -8, EDGE - 0.3, 8], up, { wall: { kind: 'dry-stone', color: '#8f8b80' } })] } }, palette: { wall: '#ddd9cc', trim: '#ffffff', roof: '#555555', accent: '#a05030', door: '#3a5a4a', interior: '#efe9dc', floor: 'oak', material: 'timber' } } as unknown as HomeLook);
  const ground = h.storey('l1', { name: 'Ground floor', ceiling: 2.5, outline: [[1, -4, 9, 4]] }), room = ground.room('Living room', [1, -4, 9, 4], { use: 'living' });
  h.roof([1, -4, 9, 4], { type: 'gable', ridge: 'x', pitch: 35, from: ground }); room.frontDoor('S', mid()); room.window('N', mid());
  garden(h).steps([EDGE + 0.72, WAY], 'W', 3, { w: 1.1, style: 'stone', color: '#8f8b80' });
  process.env.KIT_DRAFT = '1';
  try { return h.done().spec; } finally { delete process.env.KIT_DRAFT; }
}

describe('three steps up a bank', () => {
  it.each([0.32, 0.37, 0.42, 0.45, 0.48, 0.52, 0.57, 0.62])('of %s m are closed at both sides and can be walked over their whole width', (up) => {
    const spec = bank(up), { house } = buildSite(createHouse(fitToMetric(spec), new MeshBuilder(1))), solid = new Solid({ batches: packBatches(house.b, house.zones, { texelsPerMetre: 1 }).batches } as unknown as HomePlan);
    const flights = house.walkable.filter(({ rise, rect: r }) => rise && r.x < EDGE + 1.2 && r.x + r.w > EDGE - 1.2 && WAY > r.z && WAY < r.z + r.d);
    expect(flights.length).toBeGreaterThan(0);
    for (const { rect: r, y, rise } of flights) for (const side of [-1, 1]) for (const k of [0.25, 0.75]) {
      // From just inside the edge outwards, a little under the line of the steps there.
      const x = r.x + r.w * k, line = y + (rise!.y1 - y) * k, z = side < 0 ? r.z + 0.03 : r.z + r.d - 0.03;
      expect(solid.cast([x, line - 0.03, side < 0 ? r.z - 0.03 : r.z + r.d + 0.03], [0, 0, -side], 0.06).length + solid.cast([x, line - 0.03, z], [0, 0, side], 0.08).length, `open beside the step at ${x.toFixed(2)}, ${z.toFixed(2)}`).toBeGreaterThan(0);
    }
    const plan = planHouse(spec), { space } = new Site(plan, createGround(plan.ground));
    for (const off of [-0.45, -0.3, 0, 0.3, 0.45]) {
      const from: Vec3 = [EDGE + 1.6, space.floorAt(EDGE + 1.6, WAY + off, 0, 1)!, WAY + off], to: Vec3 = [EDGE - 1.7, space.floorAt(EDGE - 1.7, WAY + off, up, 1)!, WAY + off];
      let at = from;
      for (let i = 0; i < 90 && at[0] > to[0]; i++) at = space.move(at, -0.05, 0);
      expect(at[0], `stops at ${at.map((v) => v.toFixed(2)).join()}`).toBeLessThanOrEqual(to[0] + 0.01);
      expect(at[1]).toBeCloseTo(up, 1);
    }
  });
});
