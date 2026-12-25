import type { Brush, Vec2, Vec3 } from '../../geometry/MeshBuilder';
import { groove, part, slopes, type Box2 } from '../shell/joinery';
import { blend } from '../surfaces';
import { joinery, type Front } from './front';

const THICK = 0.034, OFF = 0.012;

/** A pair of shutters folded back against the wall. */
export function buildShutters(f: Front): void {
  const { b, half, foot, room, reach, house, fit: { walk, head, hole } } = f, asked = hole.opening?.shutters;
  if (!asked) return;
  const { color = house.palette.accent, style = 'louvre' } = typeof asked === 'object' ? asked : {}, wanted = Math.min(0.6, Math.max(0.28, half)), y0 = Math.max(foot, 0) + (walk ? 0.03 : 0.012), y1 = head.at(half) - 0.004;
  const face = reach.out, brush = f.brush(joinery(color)), iron = f.brush({ finish: 'blackMetal' });
  for (const side of [-1, 1] as const) {
    // Where the wall beside the trim is short they hang on the trim itself, folded in two when that leaves less than half of a leaf.
    const wall = side < 0 ? room.left : room.right, trim = side < 0 ? reach.left : reach.right, on = wall - trim - 0.02 < 0.2, beside = on ? 0 : trim, w = Math.min(wanted, wall - beside - 0.02), folded = w < wanted * 0.72;
    if (w < 0.09) { house.problem(`facade: no wall for the shutters of the window at ${hole.at.toFixed(1)} on ${hole.run.level.id} ${hole.run.side}`); continue; }
    const x = side < 0 ? -half - beside - 0.012 - w : half + beside + 0.012, z = OFF + (on ? face : 0);
    if (folded) b.place([x, y0, z], 0, () => part(b, brush, [0.004, 0.002, 0], [w - 0.004, y1 - y0 - 0.002, THICK - 0.003], { skip: ['N'], bevel: 0.0025, upright: true }));
    b.place([x, y0, z + (folded ? THICK : 0)], 0, () => {
      if (style === 'board') planks(f, brush, w, y1 - y0, color, side); else framed(f, brush, w, y1 - y0, style === 'louvre');
      const was = b.small; b.small = true;
      // Pintles at the edge of the window, and a hook that holds the leaf open.
      for (const y of [0.16, y1 - y0 - 0.16]) { const inner = side < 0 ? w : 0; part(b, iron, [inner - 0.05, y - 0.014, THICK], [inner + 0.05, y + 0.014, THICK + 0.004], { skip: ['N'] }); b.cylinder(iron, [inner + side * -0.006, y - 0.03, THICK * 0.7], [inner + side * -0.006, y + 0.03, THICK * 0.7], 0.007, { segments: 6, bevel: 0 }); }
      const outer = side < 0 ? 0.06 : w - 0.06;
      b.tube(iron, [[outer, -0.03, -0.012], [outer, -0.03, THICK + 0.012], [outer, 0.02, THICK + 0.014]], 0.005, { segments: 5 });
      b.small = was;
    });
    f.claim({ ...(side < 0 ? { left: beside + 0.012 + w } : { right: beside + 0.012 + w }), out: z + THICK * (folded ? 2 : 1) });
  }
}

/** Stiles and rails around slats or raised panels. */
function framed(f: Front, brush: Brush, w: number, h: number, louvres: boolean): void {
  const { b } = f, stile = Math.min(0.05, w * 0.18), foot = 0.085, top = 0.06, mid = h > 1.1 ? [h * 0.46, h * 0.46 + 0.06] as const : null, t = THICK;
  for (const x of [0, w - stile]) part(b, brush, [x, 0, 0], [x + stile, h, t], { skip: ['N'], bevel: 0.0025, upright: true });
  for (const [y0, y1] of [[0, foot], ...(mid ? [mid] : []), [h - top, h]] as const) part(b, brush, [stile, y0, 0], [w - stile, y1, t - 0.002], { skip: ['N', 'E', 'W'] });
  const fields: Box2[] = mid ? [[stile, foot, w - stile, mid[0]], [stile, mid[1], w - stile, h - top]] : [[stile, foot, w - stile, h - top]];
  for (const [x0, y0, x1, y1] of fields) {
    if (!louvres) {
      const ring: Box2 = [x0 + 0.03, y0 + 0.03, x1 - 0.03, y1 - 0.03];
      b.quad(brush, [x0, y0, t - 0.018], [x1 - x0, 0, 0], [0, y1 - y0, 0], { bake: false, upright: true });
      if (ring[2] > ring[0] + 0.05) { slopes(b, brush, ring, t - 0.0175, 0.022, t - 0.006); b.quad(brush, [ring[0] + 0.022, ring[1] + 0.022, t - 0.006], [ring[2] - ring[0] - 0.044, 0, 0], [0, ring[3] - ring[1] - 0.044, 0], { bake: false, upright: true }); }
      continue;
    }
    // Each slat falls forward; the underside of the next one closes the gap behind it.
    const n = b.segments(Math.max(2, Math.round((y1 - y0) / 0.052)), 4), pitch = (y1 - y0) / n, wide = x1 - x0, front = t - 0.005, back = 0.004, rise = pitch - 0.013;
    for (let i = 0; i < n; i++) {
      const y = y0 + i * pitch;
      b.polygon(brush, [[x0, y, front], [x0 + wide, y, front], [x0 + wide, y + rise, back], [x0, y + rise, back]], { bake: false });
      b.polygon(brush, [[x0, y + rise, back], [x0 + wide, y + rise, back], [x0 + wide, y + pitch, front], [x0, y + pitch, front]], { bake: false });
    }
  }
}

/** Upright boards on two battens with a brace. */
function planks(f: Front, brush: Brush, w: number, h: number, color: string, side: 1 | -1): void {
  const { b } = f, n = Math.max(2, Math.round(w / 0.12)), t = 0.022, dark = f.brush(joinery(blend(color, '#101214', 0.12)));
  part(b, brush, [0, 0, 0], [w, h, t], { skip: ['N'], bevel: 0.0025, upright: true });
  for (let i = 1; i < n; i++) groove(b, brush, w * i / n, 0.002, h - 0.002, t, true);
  const [y0, y1] = [h * 0.16, h * 0.84];
  for (const y of [y0, y1]) part(b, dark, [0.02, y - 0.045, t], [w - 0.02, y + 0.045, t + 0.02], { skip: ['N'], bevel: 0.0025 });
  const a: Vec2 = side < 0 ? [w - 0.05, y0 + 0.045] : [0.05, y0 + 0.045], c: Vec2 = side < 0 ? [0.05, y1 - 0.045] : [w - 0.05, y1 - 0.045];
  b.sweep(dark, [[-0.04, 0], [-0.04, 0.018], [0.04, 0.018], [0.04, 0]], [[a[0], a[1], t], [c[0], c[1], t]] as Vec3[], { up: [0, 0, 1], caps: false });
}
