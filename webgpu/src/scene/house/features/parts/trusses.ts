import type { Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { House } from '../../context';
import { WALL_IN } from '../../metric';
import type { Trusses } from '../../parts';
import { roofsOf, within } from '../../roofs/model';
import { bar } from '../../site/structures';
import { framed, LOOSE } from '../../site/parts/kit';
import { ceilingOver } from '../overhead';

/** Trusses across a room under a gable roof, at the height of its plates and up to its ceiling. */
export function buildTrusses(house: House, { level: id, at, count, along, style = 'king', color = style === 'tie' ? '#2b2f31' : '#8a6a48' }: Trusses): void {
  const { b } = house, level = house.level(id), room = house.roomAt(level.id, ...at), roof = roofsOf(house).find((m) => m.type === 'gable' && within(m.over, ...at) && m.plate > level.floor + 1);
  if (!room || !roof) { house.problem(`trusses at ${at}: no room under a gable roof there`); return; }
  const { x, z, w, d } = room.bounds, alongX = roof.ridge === 'x', from = alongX ? x : z, long = alongX ? w : d, side = alongX ? z : x, wide = alongX ? d : w, n = count ?? Math.max(1, Math.round(long / 2.4) - 1), middle = side + wide / 2;
  const plate = roof.plate - 0.04, place = (u: number, v: number, y: number): Vec3 => (alongX ? [u, y, v] : [v, y, u]), brush = b.batch(room.zone, framed(color)), top = (u: number, v: number): number => (alongX ? ceilingOver(house, room, u, v) : ceilingOver(house, room, v, u));
  if (top(from + long / 2, middle) < plate + 0.7) { house.problem(`trusses at ${at}: the ceiling is flat; give the room a vault`); return; }
  for (const u of along ?? Array.from({ length: n }, (_, k) => from + long * (k + 0.5) / n)) {
    const peak = top(u, middle), lo = side + WALL_IN, hi = side + wide - WALL_IN, foot = (v: number): number => Math.min(peak, top(u, v));
    if (roof.roof.arch) {
      // Under an arch a bow follows the ceiling, of steel or of boards laid up; rods hang the tie from it.
      const steps = b.segments(20, 12), deep = style === 'king' ? 0.26 : 0.18, thick = style === 'king' ? 0.12 : 0.09, path = Array.from({ length: steps + 1 }, (_, i): Vec3 => { const v = lo + (hi - lo) * i / steps; return place(u, v, foot(Math.min(hi - 0.01, Math.max(lo + 0.01, v))) - 0.012); });
      b.sweep(brush, [[-thick / 2, -deep], [-thick / 2, 0], [thick / 2, 0], [thick / 2, -deep]], path, { smooth: true, caps: false });
      for (const s of [-0.25, 0, 0.25]) b.tube(brush, [place(u, middle + s * wide, plate), place(u, middle + s * wide, foot(middle + s * wide) - deep + 0.01)], 0.009, { segments: 8 });
      if (style === 'king') { bar(b, brush, place(u, lo - 0.05, plate), place(u, hi + 0.05, plate), 0.12, 0.16); continue; }
    }
    if (style === 'tie') {
      b.tube(brush, [place(u, lo, plate), place(u, hi, plate)], 0.011, { segments: 8 }); b.tube(brush, [place(u, middle, plate), place(u, middle, peak - 0.02)], 0.009, { segments: 8 });
      // A turnbuckle in the middle, and plates where it meets the walls.
      const steel = b.batch(room.zone, { finish: 'brushedSteel', color: '#9a9ea0' });
      b.tube(steel, [place(u, middle - 0.09, plate), place(u, middle + 0.09, plate)], 0.02, { segments: 10 });
      for (const v of [lo, hi]) b.tube(brush, [place(u, v + (v === lo ? 0.001 : -0.014), plate), place(u, v + (v === lo ? 0.014 : -0.001), plate)], 0.06, { segments: 16 });
      continue;
    }
    // Rafters lie close under the ceiling; the tie holds their feet, the post hangs from their top.
    const thick = 0.14, under = (v: number): number => foot(v) - thick / 2 - 0.012, near = lo + 0.02, far = hi - 0.02;
    for (const v of [near, far]) bar(b, brush, place(u, v, under(v)), place(u, middle, under(middle)), 0.12, thick);
    if (style === 'collar') {
      // The beam lies a little above the middle; braces under it bend toward the walls, and the feet stand on stones that stick out of them.
      const y = plate + (peak - plate) * 0.5, reach = (v0: number, v1: number): number => { let [p, q] = [v0, v1]; for (let i = 0; i < 24; i++) { const v = (p + q) / 2; if (under(v) > y) q = v; else p = v; } return (p + q) / 2; }, left = reach(near, middle), right = reach(far, middle);
      bar(b, brush, place(u, left, y), place(u, right, y), 0.11, 0.2);
      const stone = b.batch(room.zone, { finish: 'concrete', color: '#cfc4ae' });
      for (const [v, x] of [[near, left], [far, right]] as const) {
        const way = Math.sign(middle - v), arc = [0, 0.25, 0.5, 0.75, 1].map((t): Vec2 => { const from: Vec2 = [v + way * 0.07, plate - 0.55], over: Vec2 = [v + way * 0.35, y - 0.75], to: Vec2 = [x + way * wide * 0.16, y - 0.1], s = 1 - t; return [s * s * from[0] + 2 * s * t * over[0] + t * t * to[0], s * s * from[1] + 2 * s * t * over[1] + t * t * to[1]]; });
        arc.slice(1).forEach((p, i) => bar(b, brush, place(u, ...arc[i]!), place(u, ...p), 0.09, 0.13));
        const [p, q] = [v - way * 0.03, v + way * 0.17], [x0, , z0] = place(u - 0.09, Math.min(p, q), 0), [x1, , z1] = place(u + 0.09, Math.max(p, q), 0);
        b.box(stone, [Math.min(x0, x1), plate - 0.78, Math.min(z0, z1)], [Math.max(x0, x1), plate - 0.55, Math.max(z0, z1)], { ...LOOSE, bevel: 0.012 });
      }
      continue;
    }
    bar(b, brush, place(u, lo - 0.05, plate), place(u, hi + 0.05, plate), 0.13, 0.2);
    const [px, , pz] = place(u, middle, 0); b.box(brush, [px - 0.065, plate, pz - 0.065], [px + 0.065, peak - 0.03, pz + 0.065], { ...LOOSE, bevel: 0.004, upright: true });
    for (const s of [-1, 1]) bar(b, brush, place(u, middle + s * 0.05, plate + 0.16), place(u, middle + s * wide * 0.25, under(middle + s * wide * 0.25)), 0.1, 0.1);
    // A strap of iron around the post's foot.
    const c = place(u, middle, plate - 0.02), iron = b.batch(room.zone, { finish: 'blackMetal', color: '#2c2d2e' }), [a, e] = alongX ? [0.071, 0.03] : [0.03, 0.071];
    b.box(iron, [c[0] - a, c[1] - 0.089, c[2] - e], [c[0] + a, c[1] + 0.32, c[2] + e], { ...LOOSE, bevel: 0.002 });
  }
}
