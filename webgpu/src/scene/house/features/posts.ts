import type { MeshBuilder, Surface, Vec2, Vec3, Zone } from '../../geometry/MeshBuilder';
import { COURSED } from '../surfaces';

export type PostStyle = 'square' | 'round' | 'turned' | 'tapered' | 'steel';
export interface PostOptions { style: PostStyle; /** Width of its shaft. */ size: number; surface: Surface; /** Stone or brick under a tapered shaft. */ pier?: Surface | undefined; /** Plain boxes, without base or capital. */ plain?: boolean }
type Ring = readonly [Vec3, Vec3, Vec3, Vec3];

/** A post from local y = 0 to `h`. */
export function buildPost(b: MeshBuilder, zone: Zone, h: number, { style, size, surface, pier, plain = false }: PostOptions): void {
  const body = b.batch(zone, surface), r = size / 2;
  const block = (half: number, y0: number, y1: number, bevel = 0.006): void => b.box(body, [-half, y0, -half], [half, y1, half], { skip: y0 <= 0.001 ? ['B'] : [], bevel, occlude: false, upright: !COURSED.has(surface.finish) });
  b.occluder([-r, 0, -r], [r, h, r]);
  b.collider([-r - 0.01, 0, -r - 0.01], [r + 0.01, h, r + 0.01]);
  if (style === 'steel') {
    b.box(body, [-r, 0, -r], [r, h, r], { skip: ['B', 'T'], bevel: 0.004, occlude: false });
    for (const y of [0, h - 0.012]) b.box(body, [-r - 0.045, y, -r - 0.045], [r + 0.045, y + 0.012, r + 0.045], { bevel: 0.002, bake: false, occlude: false });
    for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) b.cylinder(body, [x * (r + 0.024), 0.012, z * (r + 0.024)], [x * (r + 0.024), 0.022, z * (r + 0.024)], 0.009, { segments: 6, bevel: 0 });
    return;
  }
  if (style === 'square' && plain) { block(r, 0, h, 0.008); return; }
  if (style === 'square') {
    block(r + 0.03, 0, 0.15, 0.008); block(r + 0.014, 0.148, 0.172);
    const plainFrom = size > 0.17 ? h - 0.2 : 0.17;
    if (size > 0.17) panelled(b, zone, surface, r, 0.17, plainFrom);
    b.box(body, [-r, plainFrom, -r], [r, h - 0.1, r], { skip: ['T', 'B'], bevel: size > 0.17 ? 0 : 0.007, upright: true, occlude: false });
    block(r + 0.014, h - 0.21, h - 0.188, 0.005); block(r + 0.012, h - 0.1, h - 0.07, 0.005); block(r + 0.034, h - 0.072, h, 0.008);
    return;
  }
  if (style === 'tapered') {
    const base = Math.min(0.92, h * 0.4), wide = Math.max(size * 1.7, 0.36) / 2, stone = b.batch(zone, pier ?? surface), low = Math.max(size, 0.2) / 2 + 0.03, high = Math.max(0.07, low * 0.68);
    b.box(stone, [-wide, 0, -wide], [wide, base, wide], { skip: ['B', 'T'], bevel: 0.01, occlude: false });
    b.box(b.batch(zone, { finish: 'honedStone', color: '#c9c2b4' }), [-wide - 0.035, base, -wide - 0.035], [wide + 0.035, base + 0.06, wide + 0.035], { bevel: 0.01, occlude: false });
    b.collider([-wide, 0, -wide], [wide, base, wide]);
    const ring = (half: number, y: number): Ring => [[-half, y, half], [half, y, half], [half, y, -half], [-half, y, -half]], a = ring(low, base + 0.06), c = ring(high, h - 0.09);
    for (let i = 0; i < 4; i++) b.polygon(body, [a[i]!, a[(i + 1) % 4]!, c[(i + 1) % 4]!, c[i]!], { upright: true });
    b.box(body, [-low - 0.02, base + 0.06, -low - 0.02], [low + 0.02, base + 0.13, low + 0.02], { skip: ['B'], bevel: 0.007, occlude: false });
    block(high + 0.02, h - 0.11, h - 0.08, 0.005); block(high + 0.05, h - 0.08, h, 0.008);
    return;
  }
  if (style === 'round') {
    const t = r * 0.86;
    block(r + 0.05, 0, 0.06, 0.008);
    b.lathe(body, [0, 0, 0], [[r + 0.045, 0.06], [r + 0.052, 0.078], [r + 0.045, 0.1], [r + 0.018, 0.108], [r + 0.008, 0.125], [r, 0.15], [r * 1.005, h * 0.33], [r * 0.95, h * 0.66], [t, h - 0.2], [t + 0.014, h - 0.192], [t + 0.014, h - 0.176], [t, h - 0.168], [t, h - 0.12], [t + 0.03, h - 0.075]], 22, 50);
    block(r + 0.045, h - 0.076, h, 0.008);
    return;
  }
  // Turned: square where rails and beams meet it, round between.
  const s = r * 0.92, low = Math.min(1.02, h * 0.42), high = h - Math.min(0.5, h * 0.18), span = high - low;
  block(s + 0.018, 0, 0.12, 0.008);
  b.box(body, [-s, 0.12, -s], [s, low, s], { bevel: 0.01, upright: true, occlude: false, skip: ['B'] });
  b.box(body, [-s, high, -s], [s, h, s], { bevel: 0.01, upright: true, occlude: false, skip: ['T'] });
  const at = (t: number): number => low + span * t;
  b.lathe(body, [0, 0, 0], ([[s * 0.8, 0], [s * 0.98, 0.02], [s * 0.98, 0.045], [s * 0.66, 0.065], [s * 0.6, 0.085], [s * 0.94, 0.13], [s, 0.18], [s * 0.93, 0.27], [s * 0.72, 0.56], [s * 0.62, 0.82], [s * 0.6, 0.88], [s * 0.86, 0.905], [s * 0.86, 0.925], [s * 0.64, 0.945], [s * 0.94, 0.985], [s * 0.8, 1]] as Vec2[]).map(([x, t]): Vec2 => [x, at(t)]), 18, 55);
}

/** A boxed column with a sunk panel in each face. */
function panelled(b: MeshBuilder, zone: Zone, surface: Surface, r: number, y0: number, y1: number): void {
  const body = b.batch(zone, surface), m = Math.min(0.045, r * 0.4), d = 0.011;
  for (const turn of [0, 90, 180, 270]) b.place([0, 0, 0], turn, () => {
    const outer: Vec3[] = [[-r, y0, r], [r, y0, r], [r, y1, r], [-r, y1, r]], inner: Vec3[] = [[-r + m, y0 + m * 1.3, r], [r - m, y0 + m * 1.3, r], [r - m, y1 - m * 1.3, r], [-r + m, y1 - m * 1.3, r]], sunk = inner.map(([x, y], i): Vec3 => [x + (i === 0 || i === 3 ? d : -d), y + (i < 2 ? d : -d), r - d]);
    b.polygon(body, outer, { upright: true, holes: [inner] });
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; b.polygon(body, [inner[i]!, inner[j]!, sunk[j]!, sunk[i]!], { bake: false }); }
    b.polygon(body, sunk, { upright: true, bake: false });
  });
}

/** A sawn bracket in the corner between a post and a beam, in the plane x (along the beam) and y (down from 0). `way` 1 reaches toward +X. */
export function bracket(b: MeshBuilder, zone: Zone, surface: Surface, way: 1 | -1, size = 0.3): void {
  const body = b.batch(zone, surface), n = b.segments(6, 3), t = 0.018, curve = Array.from({ length: n + 1 }, (_, i): Vec2 => { const a = Math.PI / 2 * i / n, r = size * (0.78 - 0.08 * Math.cos(4 * a)); return [size - r * Math.sin(a), -size + r * Math.cos(a)]; });
  const outline: Vec2[] = [[0, 0], [0, -size], ...curve.slice(1, -1), [size, 0]], ring = way > 0 ? outline : outline.map(([x, y]): Vec2 => [-x, y]).reverse();
  b.polygon(body, ring.map(([x, y]): Vec3 => [x, y, t]), { bake: false });
  b.polygon(body, [...ring].reverse().map(([x, y]): Vec3 => [x, y, -t]), { bake: false });
  ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length]!; b.quad(body, [p[0], p[1], -t], [q[0] - p[0], q[1] - p[1], 0], [0, 0, 2 * t], { bake: false }); });
}
