import { Field } from '../furniture/parts/c/probe';
import type { Vec3 } from '../geometry/MeshBuilder';
import type { House } from './context';

/** Metres of air wanted around the point a room is seen from, and between it and the middle of a lamp. */
const AIR = 0.45, FROM_LAMP = 0.7;
/** Metres the point keeps from the walls. */
const FROM_WALL = 0.3;
/** Directions spread evenly over a sphere. */
const AROUND: readonly Vec3[] = Array.from({ length: 40 }, (_, i): Vec3 => { const y = 1 - (2 * i + 1) / 40, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r]; });

/**
 * The light and the reflections of a room are what one point in it sees, by rights its middle at eye height. Where a lamp, a plant, a canopy
 * or a stair would fill that view, the point moves to the nearest place with air around it. Call it when everything stands and hangs.
 */
export function clearCaptures(house: House): void {
  for (const { zone: id, indoor, level } of house.rooms) {
    const zone = house.zones.find((z) => z.id === id);
    if (!zone || !indoor) continue;
    const { box: { min, max }, capture: [x0, y, z0] } = zone, lamps = house.luminaires.filter((l) => l.zone === id && Math.abs(l.position[1] - y) < 0.8);
    const own = [...house.b.batches.values()].filter((batch) => batch.zone === id && batch.indexCount > 0 && batch.kind !== 'cove').map((batch) => ({ batch, from: 0, to: batch.indexCount }));
    const near = new Field(own, { cell: AIR, box: { min: [min[0], y - AIR, min[2]], max: [max[0], y + AIR, max[2]] } }), solid = house.b.colliders.filter((c) => c.min[1] < y && c.max[1] > y);
    /** How much of the view is taken by what is close: from 0 to 1, and more inside something. */
    const taken = (x: number, z: number): number => near.closeness([x, y, z], AROUND, AIR) + Number(solid.some((c) => x > c.min[0] && x < c.max[0] && z > c.min[2] && z < c.max[2]));
    let least = Infinity;
    for (let i = 0; i < 480; i++) {
      const away = 0.12 * Math.sqrt(i), a = i * 2.39996, x = x0 + Math.cos(a) * away, z = z0 + Math.sin(a) * away;
      if (away >= least) break;
      if (x < min[0] + FROM_WALL || x > max[0] - FROM_WALL || z < min[2] + FROM_WALL || z > max[2] - FROM_WALL || house.airAt(level.id, x, z)?.zone !== id) continue;
      const cost = away + 8 * taken(x, z) + lamps.reduce((sum, { position: [lx, , lz] }) => sum + 4 * Math.max(0, FROM_LAMP - Math.hypot(lx - x, lz - z)), 0);
      if (cost < least) { least = cost; zone.capture = [x, y, z]; }
    }
  }
}
