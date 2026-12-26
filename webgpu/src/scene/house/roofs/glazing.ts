import type { Brush, Vec2, Vec3 } from '../../geometry/MeshBuilder';
import { SKY } from '../context';
import { GLASS } from '../shell/windows';
import { top, type RoofFace, type RoofModel } from './model';
import { extrude, facingZone, lay, raised, run, sheet, trimOf, type Kit } from './parts';
import { at, holds, side, spans } from './polygon';

const PITCH = 1.05, W = 0.028;

/** A roof of glass on slim steel: rafters with cap bars over them, purlins, a ridge and a gutter beam. */
export function buildGlassRoof(kit: Kit, m: RoofModel): void {
  const { b, house } = kit, color = trimOf(house, m), steel = b.batch(SKY, { finish: 'paintedWood', color }), cx = (m.walls.x0 + m.walls.x1) / 2, cz = (m.walls.z0 + m.walls.z1) / 2;
  const below = house.levels.filter((l) => l.floor < m.plate - 1).reverse().map((l) => house.roomAt(l.id, cx, cz)).find((r) => r !== null), bars = b.batch(below?.zone ?? SKY, { finish: 'paintedWood', color }), pane = b.batch(SKY, GLASS, 'glass', false);
  for (const f of m.faces) {
    const height = top(m, f), across = f.side === 'N' || f.side === 'S', all = f.whole.points.map((p) => p[across ? 0 : 1]), from = Math.min(...all), to = Math.max(...all), sides = f.whole.points.map((p) => p[across ? 1 : 0]), down = f.side === 'S' || f.side === 'E', low = down ? Math.max(...sides) : Math.min(...sides), high = down ? Math.min(...sides) : Math.max(...sides);
    sheet(b, pane, f.region, raised(height, -0.012), true, { bake: false });
    const count = Math.max(2, Math.round((to - from) / PITCH)), length = Math.abs(high - low), point = (u: number, t: number): Vec2 => { const v = low + (high - low) * t / length; return across ? [u, v] : [v, u]; };
    const place = (p: Vec2): Vec3 => [p[0], at(height, ...p), p[1]];
    for (let i = 0; i <= count; i++) {
      const u = Math.min(to - W - 0.002, Math.max(from + W + 0.002, from + (to - from) * i / count));
      for (const [s, t] of spans(f.region, point(u, 0), point(u, length))) {
        const p = place(point(u, s)), q = place(point(u, t));
        run(b, bars, p, q, [[-W, -m.deck], [W, -m.deck], [W, -0.018], [-W, -0.018]], { bake: false });
        run(b, steel, p, q, [[W + 0.006, -0.012], [W + 0.006, 0.004], [W, 0.012], [-W, 0.012], [-W - 0.006, 0.004], [-W - 0.006, -0.012]], { bake: false });
      }
    }
    // Purlins across the rafters, set lower so the rafters run through.
    const rows = Math.floor(length / 1.25);
    for (let k = 1; k <= rows; k++) {
      const t = length * k / (rows + 1), a = point(from, t), c = point(to, t);
      for (const [s, e] of spans(f.region, a, c)) { const g = (d: number): Vec2 => [a[0] + (c[0] - a[0]) * d / (to - from), a[1] + (c[1] - a[1]) * d / (to - from)]; run(b, bars, place(g(s)), place(g(e)), [[-0.02, -m.deck * 0.72], [0.02, -m.deck * 0.72], [0.02, -0.018], [-0.02, -0.018]], { bake: false }); }
    }
    ridge(kit, m, f, bars);
  }
  for (const e of kit.free) if (e.model === m) {
    const zone = facingZone(house, e.side, (e.from[0] + e.to[0]) / 2, (e.from[2] + e.to[2]) / 2), outer = b.batch(zone, { finish: 'paintedWood', color });
    if (e.kind === 'rake') run(b, outer, e.from, e.to, [[-0.05, -m.deck - 0.01], [0.012, -m.deck - 0.01], [0.012, 0.014], [-0.05, 0.014]], { bake: false });
    else run(b, outer, e.from, e.to, [[-0.06, -m.deck - 0.03], [0.075, -m.deck - 0.03], [0.08, -m.deck - 0.025], [0.08, -0.012], [0.072, -0.012], [0.072, -m.deck * 0.6], [0.004, -m.deck * 0.6], [0.004, 0.006], [-0.06, 0.012 + 0.06 * e.face.tan]], { miter: e.miter, bake: false });
  }
  // Where it runs into a wall, a bar and a flashing against it, which ends at the top of a roof that goes on there.
  for (const f of m.faces) for (const e of f.region.edges) if (e.tag === 'wall' || e.tag.startsWith('valley') || e.tag === 'under' || (isSide(e.tag) && m.ends[e.tag] === 'abut')) {
    const height = top(m, f);
    const from: Vec3 = [e.a[0], at(height, ...e.a), e.a[1]], to: Vec3 = [e.b[0], at(height, ...e.b), e.b[1]];
    run(b, bars, from, to, [[-0.002, -m.deck], [0.05, -m.deck], [0.05, -0.014], [-0.002, -0.014]], { bake: false });
    const n = side(e.a, e.b), x = (e.a[0] + e.b[0]) / 2 - n.a * 0.05, z = (e.a[1] + e.b[1]) / 2 - n.b * 0.05, beyond = kit.models.filter((o) => o !== m && !o.beam).flatMap((o) => o.faces.filter((g) => holds(g.region, x, z)).map((g) => at(top(o, g), x, z) - at(height, x, z))), up = beyond.length > 0 ? Math.min(0.12, Math.max(0.03, ...beyond)) : 0.12;
    run(b, steel, from, to, [[0.05, -0.011], [0.05, 0.012], [0.012, 0.02], [0.006, up], [-0.002, up]], { open: true });
  }
}
const isSide = (t: string): t is 'N' | 'E' | 'S' | 'W' => t === 'N' || t === 'E' || t === 'S' || t === 'W';

function ridge({ b, house }: Kit, m: RoofModel, f: RoofFace, bars: Brush): void {
  for (const e of f.region.edges) {
    if (!e.tag.startsWith('fold ') || m.faces.indexOf(f) >= Number(e.tag.slice(5))) continue;
    const height = top(m, f), steel = b.batch(SKY, { finish: 'paintedWood', color: trimOf(house, m) }), t = f.tan;
    lay(b, [e.a[0], at(height, ...e.a), e.a[1]], [e.b[0], at(height, ...e.b), e.b[1]], (length) => {
      extrude(b, steel, [[0.09, -0.09 * t + 0.012], [0.09, -0.09 * t + 0.026], [0, 0.03], [-0.09, -0.09 * t + 0.026], [-0.09, -0.09 * t + 0.012]], () => 0, () => length, { open: true });
      extrude(b, bars, [[-0.035, -m.deck - 0.09], [0.035, -m.deck - 0.09], [0.035, -0.035 * t - 0.018], [-0.035, -0.035 * t - 0.018]], () => 0, () => length);
    });
  }
}
