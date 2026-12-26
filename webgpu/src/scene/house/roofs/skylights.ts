import type { Vec2, Vec3 } from '../../geometry/MeshBuilder';
import { SKY } from '../context';
import { GLASS } from '../shell/windows';
import { blend } from '../surfaces';
import { top, type RoofModel } from './model';
import { metalOf, type Kit } from './parts';
import { dropOf, lightWell } from './lining';
import { at, type Linear } from './polygon';
import type { Skylight } from './placed';

const CURB = 0.1, WIDE = 0.055;
const TURN = { S: 0, E: 90, N: 180, W: 270 } as const;

/** Roof windows: a curb with its flashing, a sash and glass, over a light well into the room. */
export function buildSkylights(kit: Kit, m: RoofModel): void { for (const s of m.placed.skylights) skylight(kit, m, s); }

function skylight(kit: Kit, m: RoofModel, s: Skylight): void {
  const { b, house } = kit, height = top(m, s.face), y = at(height, s.x, s.z), turn = TURN[s.face.side ?? 'S'], lean = Math.atan(s.face.tan) * 180 / Math.PI, x = s.w / 2, z = s.d / 2;
  const dark = b.batch(SKY, { finish: 'aluminium', color: '#2f3336' }), flashing = b.batch(SKY, metalOf(m)), pane = b.batch(SKY, GLASS, 'glass', false), inner = b.batch(s.room?.zone ?? SKY, { finish: 'paintedWood', color: blend(house.palette.ceiling, '#ffffff', 0.4) });
  // Its own frame lies in the slope: +X along the eave, +Z down the slope, +Y out of the roof.
  b.place([s.x, y, s.z], turn, () => {
    const ring = (w: number, d: number): Vec2[] => [[-w, d], [w, d], [w, -d], [-w, -d]];
    // Flashing: an apron over the roofing below, and what the roofing leaves of it above and at the sides.
    const flat = (x0: number, z0: number, x1: number, z1: number, up: number): void => { b.polygon(flashing, [[x0, up, z1], [x1, up, z1], [x1, up, z0], [x0, up, z0]], { bake: false }); };
    flat(-x - 0.08, z - 0.01, x + 0.08, z + 0.13, 0.007); flat(-x - 0.07, -z - 0.05, x + 0.07, -z + 0.01, 0.007); flat(-x - 0.06, -z, -x + 0.01, z, 0.006); flat(x - 0.01, -z, x + 0.06, z, 0.006);
    // The curb, seen from outside, then the sash that overhangs it.
    const walls = (loop: readonly Vec2[], y0: number, y1: number, brush: typeof dark, inside: boolean): void => loop.forEach((p, i) => { const q = loop[(i + 1) % loop.length]!, points: Vec3[] = [[p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]]]; b.polygon(brush, inside ? points.reverse() : points, { bake: false }); });
    walls(ring(x, z), -0.02, CURB, flashing, false);
    const o = x + 0.02, p = z + 0.02, i = x - WIDE, k = z - WIDE, high = CURB + 0.045, edge = 0.008;
    walls(ring(o, p), CURB - 0.03, high - edge, dark, false);
    // Bevel, the sash's top, and the step down to the glass.
    const band = (a: readonly Vec2[], ya: number, c: readonly Vec2[], yc: number, brush: typeof dark): void => a.forEach((_, n) => { const m2 = (n + 1) % 4; b.polygon(brush, [[a[n]![0], ya, a[n]![1]], [a[m2]![0], ya, a[m2]![1]], [c[m2]![0], yc, c[m2]![1]], [c[n]![0], yc, c[n]![1]]], { bake: false }); });
    band(ring(o, p), high - edge, ring(o - edge, p - edge), high, dark); band(ring(o - edge, p - edge), high, ring(i, k), high, dark); band(ring(i, k), high, ring(i, k), high - 0.012, dark);
    b.polygon(pane, ring(i, k).map(([u, v]): Vec3 => [u, high - 0.012, v]), { bake: false });
    // Bars across a wide one.
    const bars = Math.max(1, Math.round(s.w / 1.1));
    for (let n = 1; n < bars; n++) { const u = -i + 2 * i * n / bars; b.box(dark, [u - 0.022, high - 0.012, -k], [u + 0.022, high + 0.004, k], { skip: ['N', 'S', 'B'], occlude: false, bake: false }); b.box(inner, [u - 0.022, CURB - 0.02, -k], [u + 0.022, high - 0.012, k], { skip: ['N', 'S', 'T'], occlude: false, bake: false }); }
    // Seen from the room: the sash's underside and the sides of the curb.
    band(ring(i, k), high - 0.012, ring(x - 0.03, z - 0.03), CURB - 0.02, inner);
    walls(ring(x - 0.045, z - 0.045), 0, CURB + 0.016, inner, true);
  }, { pitch: lean });
  if (s.room) lightWell(kit, m, s, s.through ? { a: 0, b: 0, c: s.through.ceiling } : shifted(height, -dropOf(m)), s.room);
  else {
    // No room below: a short shaft, closed at the bottom.
    const w = s.w / 2 - 0.05, d = (s.d / 2 - 0.05) / Math.hypot(1, s.face.tan), along = s.face.side === 'N' || s.face.side === 'S', [dx, dz] = along ? [w, d] : [d, w], grey = b.batch(SKY, { finish: 'paint', color: '#8d8c88' });
    const low = shifted(height, -0.35), points = ([[-dx, dz], [dx, dz], [dx, -dz], [-dx, -dz]] as Vec2[]).map(([u, v]): Vec3 => [s.x + u, at(low, s.x + u, s.z + v), s.z + v]);
    b.polygon(grey, points, { bake: false });
    points.forEach((p0, n) => { const p1 = points[(n + 1) % 4]!; b.polygon(grey, [p1, p0, [p0[0], p0[1] + 0.36, p0[2]], [p1[0], p1[1] + 0.36, p1[2]]], { bake: false }); });
  }
}
const shifted = (f: Linear, by: number): Linear => ({ ...f, c: f.c + by });
