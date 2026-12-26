import type { Surface, Vec2, Vec3 } from '../../geometry/MeshBuilder';
import { SKY } from '../context';
import type { Lantern } from '../parts';
import { GLASS } from '../shell/windows';
import { blend } from '../surfaces';
import type { Kit } from './parts';
import type { Skylight } from './placed';

/** Height of the curb under the glass, clear of standing water and of snow; metres between bars. */
const CURB = 0.2, BAY = 0.75;
const LOOSE = { bake: false, occlude: false } as const;

/** A box of glass over an opening in a flat roof, in the opening's own space: y up from the roof. */
export function buildLantern({ b, house }: Kit, s: Skylight, { h = 0.6, roof = 'cap', color = '#2f3336', blades }: Lantern, flashing: Surface): void {
  const x = s.w / 2, z = s.d / 2, zone = s.room?.zone ?? SKY, metal: Surface = { finish: 'aluminium', color }, frame = b.batch(SKY, metal), sheet = b.batch(SKY, flashing), pane = b.batch(SKY, GLASS, 'glass', false), inner = b.batch(zone, { finish: 'paintedWood', color: blend(house.palette.ceiling, '#ffffff', 0.4) }), eave = CURB + h, inX = x - 0.05, inZ = z - 0.05;
  const loop = (w: number, d: number): Vec2[] => [[-w, d], [w, d], [w, -d], [-w, -d]], walls = (ring: readonly Vec2[], y0: number, y1: number, brush: typeof frame, inside: boolean): void => ring.forEach((p, i) => { const q = ring[(i + 1) % 4]!, face: Vec3[] = [[p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]]]; b.polygon(brush, inside ? face.reverse() : face, { bake: false }); });
  const band = (a: readonly Vec2[], ya: number, c: readonly Vec2[], yc: number, brush: typeof frame): void => a.forEach((_, n) => { const k = (n + 1) % 4; b.polygon(brush, [[a[n]![0], ya, a[n]![1]], [a[k]![0], ya, a[k]![1]], [c[k]![0], yc, c[k]![1]], [c[n]![0], yc, c[n]![1]]], { bake: false }); });
  // The curb: roofing dressed up it outside, boards inside, a sill on top.
  band(loop(x + 0.16, z + 0.16), 0.006, loop(x + 0.02, z + 0.02), 0.05, sheet); walls(loop(x + 0.02, z + 0.02), 0.05, CURB, sheet, false); walls(loop(inX, inZ), 0, CURB + 0.002, inner, true);
  band(loop(x + 0.045, z + 0.045), CURB - 0.02, loop(x + 0.045, z + 0.045), CURB + 0.012, frame); band(loop(x + 0.045, z + 0.045), CURB + 0.012, loop(inX, inZ), CURB + 0.012, frame); band(loop(x + 0.02, z + 0.02), CURB - 0.02, loop(x + 0.045, z + 0.045), CURB - 0.02, frame);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(frame, [sx * (x - 0.03) - 0.03, CURB + 0.01, sz * (z - 0.03) - 0.03], [sx * (x - 0.03) + 0.03, eave, sz * (z - 0.03) + 0.03], { ...LOOSE, bevel: 0.004 });
  // Panes between bars on all four sides.
  for (const [turn, long, out] of [[0, x, z], [90, z, x], [180, x, z], [270, z, x]] as const) b.place([0, 0, 0], turn, () => {
    const n = Math.max(1, Math.round((2 * long - 0.12) / BAY)), a = long - 0.06, at = out - 0.03;
    b.quad(pane, [-a, CURB + 0.012, at], [2 * a, 0, 0], [0, h - 0.012, 0], LOOSE);
    for (let k = 1; k < n; k++) { const u = -a + 2 * a * k / n; b.box(frame, [u - 0.015, CURB + 0.012, at - 0.025], [u + 0.015, eave, at + 0.02], { ...LOOSE, bevel: 0.003, skip: ['T', 'B'] }); }
    b.box(frame, [-long, eave - 0.07, at - 0.03], [long, eave, at + 0.03], { ...LOOSE, bevel: 0.004 });
    if (blades) for (let y = CURB + 0.08, m = b.batch(SKY, { finish: 'aluminium', color: blades }); y < eave - 0.08; y += 0.1) b.place([0, y, out + 0.06], 0, () => b.box(m, [-long - 0.05, -0.006, -0.045], [long + 0.05, 0.006, 0.045], { ...LOOSE, bevel: 0.002 }), { pitch: 38 });
  });
  if (roof === 'cap') {
    // A thin lid that shades the glass, its underside bright.
    const over = 0.22, w = x + over, d = z + over;
    b.box(frame, [-w, eave + 0.012, -d], [w, eave + 0.12, d], { bevel: 0.008, bake: false, skip: ['B'] });
    b.polygon(b.batch(SKY, { finish: 'membrane', color: blend(color, '#8b8f8f', 0.5) }), loop(w - 0.05, d - 0.05).map(([u, v]): Vec3 => [u, eave + 0.124, v]), { bake: false });
    band(loop(x, z), eave + 0.012, loop(w, d), eave + 0.012, frame); b.polygon(inner, loop(x, z).map(([u, v]): Vec3 => [u, eave + 0.004, v]).reverse(), { bake: false });
    b.occluder([-w, eave + 0.01, -d], [w, eave + 0.12, d]);
    return;
  }
  // Four slopes of glass up to a short ridge.
  const along = x >= z, short = Math.min(x, z) - 0.02, rise = short * 0.45, ridge = Math.abs(x - z), top = eave + rise, ends: readonly [Vec3, Vec3] = along ? [[-ridge, top, 0], [ridge, top, 0]] : [[0, top, -ridge], [0, top, ridge]], corner = (sx: number, sz: number): Vec3 => [sx * (x - 0.02), eave, sz * (z - 0.02)];
  const [p, q] = ends, faces: Vec3[][] = along ? [[corner(-1, 1), corner(1, 1), q, p], [corner(1, 1), corner(1, -1), q], [corner(1, -1), corner(-1, -1), p, q], [corner(-1, -1), corner(-1, 1), p]] : [[corner(-1, 1), corner(1, 1), q], [corner(1, 1), corner(1, -1), p, q], [corner(1, -1), corner(-1, -1), p], [corner(-1, -1), corner(-1, 1), q, p]];
  for (const face of faces) b.polygon(pane, face.filter((v, k) => { const o = face[(k + 1) % face.length]!; return Math.hypot(v[0] - o[0], v[2] - o[2]) > 0.01; }), { bake: false });
  const rod = (from: Vec3, to: Vec3, r: number): void => b.cylinder(frame, from, to, r, { segments: 8, bevel: 0 });
  for (const [sx, sz] of [[-1, 1], [1, 1], [1, -1], [-1, -1]] as const) rod(corner(sx, sz), along ? (sx < 0 ? p : q) : sz < 0 ? p : q, 0.018);
  if (ridge > 0.01) rod(p, q, 0.024);
  for (let k = 1, n = Math.max(1, Math.round(2 * ridge / BAY)); k < n; k++) for (const sz of [-1, 1]) { const u = -ridge + 2 * ridge * k / n; rod(along ? [u, top, 0] : [0, top, u], along ? [u, eave, sz * (z - 0.02)] : [sz * (x - 0.02), eave, u], 0.012); }
}
