import type { Brush, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import { contains } from '../../context';
import { SLAB } from '../../metric';
import { roofsOf, within } from '../../roofs/model';
import type { RakingPosts, Stilts } from '../../parts';
import { blend } from '../../surfaces';
import type { Entry, Garden } from '../garden';
import { gap, mix, slab } from '../shapes';
import { bar } from '../structures';
import { alongLine, framed, LOOSE } from './kit';

/** Metres between the footings of splayed stilts, and between piles. */
const FEET = 4.8, PILES = 2.7;
/** The ground as it lies, on level lots and on slopes. */
export const lies = (g: Garden) => (x: number, z: number): number => (g.house.land ? g.house.landAt(x, z) : g.groundAt(x, z));
const even = (from: number, to: number, most: number): number[] => { const n = Math.max(1, Math.ceil((to - from) / most - 1e-6)); return Array.from({ length: n + 1 }, (_, k) => from + (to - from) * k / n); };
/** A round tube that is thickest at its middle, as a strut that only carries along its length can be. */
function strut(g: Garden, brush: Brush, from: Vec3, to: Vec3, r: number, slim = 0.62): void {
  const n = 8; g.b.tube(brush, Array.from({ length: n + 1 }, (_, k): Vec3 => [mix(from[0], to[0], k / n), mix(from[1], to[1], k / n), mix(from[2], to[2], k / n)]), r, { segments: 12, taper: (t) => slim + (1 - slim) * Math.pow(Math.sin(Math.PI * t), 0.7) });
}
/** What one walks against of a leaning strut, up to the height of a head. */
function guard(g: Garden, from: Vec3, to: Vec3, r: number): void {
  const high = to[1] - from[1], top = Math.min(1, 2 / Math.max(0.1, high)), n = Math.max(1, Math.ceil(Math.hypot(to[0] - from[0], to[2] - from[2]) * top / 0.25));
  for (let k = 0; k < n; k++) { const at = (t: number): Vec3 => [mix(from[0], to[0], t), mix(from[1], to[1], t), mix(from[2], to[2], t)], [p, q] = [at(top * k / n), at(top * (k + 1) / n)]; g.b.collider([Math.min(p[0], q[0]) - r * 0.6, p[1], Math.min(p[2], q[2]) - r * 0.6], [Math.max(p[0], q[0]) + r * 0.6, q[1], Math.max(p[2], q[2]) + r * 0.6]); }
}

export function buildCarried(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, { style = 'splayed', level: only, color = style === 'piles' ? '#a39a8a' : '#3d4244' } = item as unknown as Stilts, ground = lies(g), random = g.random(i, 'stilts');
  if (only !== undefined && !house.levels.some((l) => l.id === only)) { g.problem(`stilts ${i}: there is no storey ${only}`); return; }
  let built = 0;
  for (const level of house.levels) {
    if (only !== undefined && level.id !== only) continue;
    const lower = house.levels.filter((o) => o.floor < level.floor - 0.6), under = level.floor - SLAB - 0.1;
    for (const r of level.spec.footprint) {
      if (r.w * r.d < 2 || lower.some((o) => o.spec.footprint.some((q) => contains(q, r.x + r.w / 2, r.z + r.d / 2)))) continue;
      const corners = [[r.x, r.z], [r.x + r.w, r.z], [r.x, r.z + r.d], [r.x + r.w, r.z + r.d], [r.x + r.w / 2, r.z + r.d / 2]].map(([x, z]) => ground(x!, z!)), clear = under - Math.max(...corners), zone = house.yardAt(r.x + r.w / 2, r.z + r.d + 1);
      if (clear < (style === 'splayed' ? 1.3 : 0.3)) { g.problem(`stilts ${i}: only ${clear.toFixed(1)} m are free under ${level.id}, ${style} ones need ${style === 'splayed' ? '1.3' : '0.3'} m`); continue; }
      built++;
      if (style === 'splayed') {
        const alongX = r.w >= r.d, long = alongX ? r.w : r.d, wide = alongX ? r.d : r.w, at = (u: number, v: number, y: number): Vec3 => (alongX ? [r.x + u, y, r.z + v] : [r.x + v, y, r.z + u]), steel = b.batch(zone, framed(color)), fine = b.batch(zone, framed(color), 'surface', false), concrete = b.batch(zone, { finish: 'concrete', color: '#a5a199' }), zinc = b.batch(zone, { finish: 'seamMetal', color: '#a3a8aa' }, 'surface', false), deep = 0.22;
        // Two main beams of rolled steel along the cabin, held apart by cross pieces, a hand's breadth inside its ends.
        const rows = [wide * 0.2, wide * 0.8], beam = (p: Vec3, q: Vec3, h: number, w: number): void => { for (const [y, t] of [[-0.006, 0.012], [-h + 0.006, 0.012]] as const) bar(b, steel, [p[0], p[1] + y, p[2]], [q[0], q[1] + y, q[2]], w, t, { ease: 0.002 }); bar(b, steel, [p[0], p[1] - h / 2, p[2]], [q[0], q[1] - h / 2, q[2]], 0.009, h - 0.02, { ease: 0.001 }); };
        for (const v of rows) beam(at(0.12, v, under), at(long - 0.12, v, under), deep, 0.12);
        for (const u of even(0.2, long - 0.2, 2.2)) beam(at(u, rows[0]! + 0.01, under), at(u, rows[1]! - 0.01, under), 0.16, 0.09);
        for (const u of even(0.2, long - 0.2, 2.2)) for (const [v0, v1] of [[0.06, rows[0]! - 0.01], [rows[1]! + 0.01, wide - 0.06]] as const) beam(at(u, v0, under), at(u, v1, under), 0.13, 0.07);
        const feet = Math.max(1, Math.round(long / FEET)), bay = long / feet;
        for (let k = 0; k < feet; k++) {
          const u = bay * (k + 0.5), [x, , z] = at(u, wide / 2, 0), y = ground(x, z), foot: Vec3 = [x, y + 0.3, z];
          b.lathe(concrete, [x, y - 0.5, z], [[0.36, 0], [0.36, 0.5], [0.33, 0.68], [0.315, 0.7], [0, 0.7]], 24);
          // A cast shoe into which the four tubes are pinned.
          b.cylinder(zinc, [x, y + 0.2, z], [x, y + 0.222, z], 0.25, { segments: 20, bevel: 0.003 });
          for (let q = 0; q < 6; q++) { const a = q / 6 * 2 * Math.PI, [bx, bz] = [x + 0.205 * Math.cos(a), z + 0.205 * Math.sin(a)]; b.cylinder(zinc, [bx, y + 0.222, bz], [bx, y + 0.25, bz], 0.017, { segments: 6, bevel: 0 }); }
          b.lathe(steel, [x, y + 0.222, z], [[0.15, 0], [0.13, 0.03], [0.085, 0.1], [0.075, 0.17], [0, 0.2]], 18);
          b.collider([x - 0.24, y, z - 0.24], [x + 0.24, y + 0.35, z + 0.24]);
          for (const su of [-1, 1]) for (const v of rows) {
            const end = at(u + su * bay * 0.34, v, under - deep - 0.05), l = gap([foot[0], foot[2]], [end[0], end[2]]) || 1, start: Vec3 = [foot[0] + (end[0] - foot[0]) / l * 0.05, foot[1] + 0.03, foot[2] + (end[2] - foot[2]) / l * 0.05];
            strut(g, steel, start, end, 0.068); guard(g, start, end, 0.07);
            // A fork plate and its pin under the beam.
            const [ex, ey, ez] = end, across = alongX; b.box(fine, [ex - (across ? 0.09 : 0.012), ey - 0.05, ez - (across ? 0.012 : 0.09)], [ex + (across ? 0.09 : 0.012), ey + 0.05, ez + (across ? 0.012 : 0.09)], { ...LOOSE, bevel: 0.002 });
            b.cylinder(zinc, across ? [ex, ey - 0.01, ez - 0.05] : [ex - 0.05, ey - 0.01, ez], across ? [ex, ey - 0.01, ez + 0.05] : [ex + 0.05, ey - 0.01, ez], 0.018, { segments: 8, bevel: 0.002 });
          }
          g.take('object', slab([x, z], 0.75, 0.75), i);
        }
        continue;
      }
      const xs = even(r.x + 0.25, r.x + r.w - 0.25, PILES), zs = even(r.z + 0.25, r.z + r.d - 0.25, PILES), old = b.batch(zone, { finish: 'oak', color }), dark = b.batch(zone, { finish: 'oak', color: blend(color, '#2f2b25', 0.55) }), iron = b.batch(zone, { finish: 'blackMetal', color: '#3b302a' }, 'surface', false), stones = b.batch(zone, { finish: 'rock', color: '#9b9489' }, 'surface', false), sill = clear < 0.7 ? 0.15 : 0.24;
      for (const z of zs) {
        // Two old planks on edge clasp the heads of each row; bolts go through all three.
        for (const s of [-1, 1]) b.box(old, [r.x + 0.03, under - sill, z + s * 0.155 - 0.035], [r.x + r.w - 0.03, under, z + s * 0.155 + 0.035], { bevel: 0.008, occlude: false, skip: ['T'] });
        for (const x of xs) {
          const y = ground(x, z), rad = 0.12 + random() * 0.02, tip: Vec2 = [(random() - 0.5) * 0.02, (random() - 0.5) * 0.02], high = under - 0.02 - y, wet = Math.min(high * 0.45, 0.26 + random() * 0.14), p = (t: number, h: number): Vec3 => [x + tip[0] * (1 - t) * high, h, z + tip[1] * (1 - t) * high];
          b.tube(dark, [p(0, y - 0.4), p(0, y), p(wet / high, y + wet)], rad + 0.002, { segments: 14, caps: false }); b.tube(old, [p(wet / high, y + wet), p(0.7, y + high * 0.7), p(1, under - 0.02)], rad, { segments: 14 });
          b.collider([x - rad * 0.8, y, z - rad * 0.8], [x + rad * 0.8, under - 0.05, z + rad * 0.8]);
          for (const s of [-1, 1]) for (const d of [-0.045, 0.045]) b.cylinder(iron, [x + d, under - sill * (d < 0 ? 0.3 : 0.7), z + s * 0.19], [x + d, under - sill * (d < 0 ? 0.3 : 0.7), z + s * 0.207], 0.019, { segments: 6, bevel: 0 });
          // The sea has scoured round its foot and left the larger stones there.
          for (let k = 0, n = 7 + Math.floor(random() * 5); k < n; k++) { const a = random() * 7, d = rad + 0.05 + random() * 0.2, s = 0.025 + Math.pow(random(), 2) * 0.06, [sx, sz] = [x + d * Math.cos(a), z + d * Math.sin(a)]; b.place([sx, ground(sx, sz) + s * 0.2, sz], random() * 360, () => b.ellipsoid(stones, [0, 0, 0], [s * 1.4, s * 0.6, s], { segments: 8 })); }
          g.take('object', slab([x, z], 0.4, 0.4), i);
        }
      }
      for (const x of even(r.x + 0.1, r.x + r.w - 0.1, 0.9)) b.box(old, [x - 0.035, under - 0.012, r.z + 0.03], [x + 0.035, under + 0.02, r.z + r.d - 0.03], { bevel: 0.004, occlude: false, bake: false, skip: ['T'] });
      // Higher ones are tied with crossed rods in the end bays.
      if (clear > 1.5) for (const z of [zs[0]!, zs.at(-1)!]) for (const k of new Set([0, xs.length - 2])) for (const flip of [0, 1]) { const [x0, x1] = flip ? [xs[k + 1]!, xs[k]!] : [xs[k]!, xs[k + 1]!]; b.cylinder(iron, [x0, ground(x0, z) + 0.35, z + (flip ? 0.02 : -0.02)], [x1, under - sill - 0.08, z + (flip ? 0.02 : -0.02)], 0.011, { segments: 6, bevel: 0 }); }
    }
  }
  if (!built && !house.problems.some((p) => p.includes(`stilts ${i}`))) g.problem(`stilts ${i} have nothing to carry`);
}

export function buildRakingPosts(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, { from, to, h: asked, lean = 0.9, every = 3.2, color = '#f8f8f4' } = item as unknown as RakingPosts, long = gap(from, to), ground = lies(g), mid: Vec2 = [mix(from[0], to[0], 0.5), mix(from[1], to[1], 0.5)], y = item.y === undefined ? (house.spec.lot.land ? ground(mid[0], mid[1]) : g.standAt(mid[0], mid[1])) : g.standAt(mid[0], mid[1], item.y), zone = house.yardAt(mid[0], mid[1]);
  // Left to itself its beam lies against the roof over the heads, where that is lowest.
  const [ax, az] = [(to[0] - from[0]) / (long || 1), (to[1] - from[1]) / (long || 1)], heads = [0, 0.5, 1].flatMap((t) => [-0.05, 0.05].map((e): Vec2 => [mix(from[0], to[0], t) - az * (lean + e), mix(from[1], to[1], t) + ax * (lean + e)]));
  const roofs = roofsOf(house).filter((m) => !m.beam && heads.every(([px, pz]) => within(m.over, px, pz, 0.6))).map((m) => Math.min(...heads.map(([px, pz]) => m.under(px, pz))) - y).filter((v) => v > 1.8), h = asked ?? (roofs.length > 0 ? Math.min(...roofs) : 2.7);
  if (long < 1) { g.problem(`raking posts ${i} need a line of 1 m or more`); return; }
  if (Math.abs(lean) > h * 0.7) { g.problem(`raking posts ${i} lean out ${lean} m over a height of ${h} m, which is too flat to carry`); return; }
  const metal = b.batch(zone, framed(color)), zinc = b.batch(zone, { finish: 'seamMetal', color: '#a3a8aa' }, 'surface', false), spots = even(0.12, long - 0.12, every);
  b.place([from[0], y, from[1]], alongLine(from, to), () => {
    // The beam under the edge, a flat tube that also carries sideways.
    b.box(metal, [0, h - 0.12, lean - 0.04], [long, h, lean + 0.04], { bevel: 0.006, occlude: false });
    for (const x of spots) {
      b.box(zinc, [x - 0.09, 0, -0.09], [x + 0.09, 0.014, 0.09], { ...LOOSE, bevel: 0.003, skip: ['B'] });
      for (const [dx, dz] of [[-0.065, -0.065], [0.065, -0.065], [-0.065, 0.065], [0.065, 0.065]] as const) b.cylinder(zinc, [x + dx, 0.014, dz], [x + dx, 0.03, dz], 0.011, { segments: 6, bevel: 0 });
      for (const s of [-1, 1]) b.box(metal, [x + s * 0.03 - 0.005, 0.012, -0.05], [x + s * 0.03 + 0.005, 0.13, 0.055], { ...LOOSE, bevel: 0.002 });
      b.cylinder(zinc, [x - 0.045, 0.085, 0], [x + 0.045, 0.085, 0], 0.013, { segments: 8, bevel: 0.002 });
      const foot: Vec3 = [x, 0.08, 0], head: Vec3 = [x, h - 0.13, lean]; strut(g, metal, foot, head, 0.05, 0.5); guard(g, foot, head, 0.05);
      b.box(metal, [x - 0.05, h - 0.15, lean - 0.035], [x + 0.05, h - 0.118, lean + 0.035], { ...LOOSE, bevel: 0.003 });
    }
  });
  g.take('object', slab([mid[0], mid[1]], long, 0.2, alongLine(from, to)), i);
}
