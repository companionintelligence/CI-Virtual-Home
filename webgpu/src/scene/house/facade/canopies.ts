import { add, type Brush, type Vec3 } from '../../geometry/MeshBuilder';
import { usualFinish } from '../features/porch';
import { WALL_OUT } from '../metric';
import { part } from '../shell/joinery';
import { blend, lightnessOf } from '../surfaces';
import type { Roof } from '../types';
import { OUTWARD, lengthwise } from '../walls';
import { joinery, type Front } from './front';

/** A small roof over a door or a window. One with slopes is returned as a roof, to be built the way the others are. */
export function buildCanopy(f: Front): Roof | null {
  const { hole, half, h, room, reach, house, sleek } = f, asked = hole.opening?.canopy;
  if (!asked) return null;
  const { kind, depth = 0.9, extend = 0.25, supports = kind === 'awning' ? 'none' : 'brackets' } = asked, color = asked.color ?? (kind === 'awning' ? house.palette.accent : house.palette.trim), wide = half + extend;
  const rise = { flat: 0.12, lattice: 0.14, awning: 0.5, gable: 0.24, shed: 0.42 }[kind], y = h + Math.max(0.05, Math.min(Math.max(reach.above + 0.04, 0.14), room.above - rise));
  f.claim({ above: y + rise - h, out: depth });
  if (kind === 'flat') slab(f, y, wide, depth, color, supports);
  else if (kind === 'lattice') lattice(f, y, wide, depth, color, supports);
  else if (kind === 'awning') awning(f, y, wide, depth, color);
  else {
    const brush = f.brush(joinery(color)), rail = 0.1;
    // The roof rests on a beam along the front, carried on brackets or posts.
    part(f.b, brush, [-wide + 0.05, y - rail, depth - 0.14], [wide - 0.05, y, depth - 0.05], { bevel: 0.004 });
    for (const s of [-1, 1]) part(f.b, brush, [s * (wide - 0.095) - 0.045, y - rail, 0], [s * (wide - 0.095) + 0.045, y, depth - 0.14], { skip: ['N', 'S'], bevel: 0.003 });
    if (supports !== 'none') hold(f, y - rail, wide - 0.095, depth - 0.05, brush, supports);
    const { side } = hole.run, across = lengthwise(side) === 'x', out = OUTWARD[side][0] + OUTWARD[side][2], wall = hole.run.line + out * (WALL_OUT + 0.002), front = wall + out * depth, near = Math.min(wall, front), a = hole.at - wide, over = across ? { x: a, z: near, w: 2 * wide, d: depth } : { x: near, z: a, w: depth, d: 2 * wide };
    const trim = lightnessOf(color) < 0.4 && !sleek ? blend(house.palette.trim, '#ffffff', 0.15) : color;
    return { type: kind, over, y: hole.sill + y, pitch: kind === 'gable' ? 30 : 14, overhang: 0.09, ridge: (kind === 'gable') === across ? 'z' : 'x', high: ({ N: 'S', S: 'N', E: 'W', W: 'E' } as const)[side], color: kind === 'gable' ? color : house.palette.roof, trim, finish: usualFinish(house), gutters: false, clip: false, gableWindow: false, ends: { [({ N: 'S', S: 'N', E: 'W', W: 'E' } as const)[side]]: 'abut' }, gableCladding: { material: 'siding', color: '#f2efe9' } };
  }
  return null;
}

/** What holds a canopy at two places `x` from its middle: braces back to the wall, or posts. */
function hold(f: Front, y: number, x: number, depth: number, brush: Brush, by: 'brackets' | 'posts'): void {
  const { b, hole, house, h } = f, long = Math.min(depth * 0.72, 0.8), drop = Math.min(0.62, Math.max(0.3, long * 0.85), Math.max(0.3, y - h + 0.55));
  for (const s of [-1, 1]) {
    if (by === 'posts') {
      const [px, , pz] = f.point(s * x, 0, depth - 0.07), base = house.landAt(px, pz) - hole.sill;
      part(b, brush, [s * x - 0.05, base, depth - 0.12], [s * x + 0.05, y, depth - 0.02], { skip: ['T', 'B'], bevel: 0.005, upright: true });
      part(b, f.brush({ finish: 'concrete', color: '#a7a297' }), [s * x - 0.1, base - 0.1, depth - 0.17], [s * x + 0.1, base + 0.06, depth + 0.03], { skip: ['B'], bevel: 0.01 });
      const [p, q] = [f.point(s * x - 0.05, base, depth - 0.12), f.point(s * x + 0.05, y, depth - 0.02)];
      b.collider([Math.min(p[0], q[0]), p[1], Math.min(p[2], q[2])], [Math.max(p[0], q[0]), q[1], Math.max(p[2], q[2])]);
      continue;
    }
    // An upright on the wall, an arm, and a brace between them.
    f.braces.push({ x: s * x, foot: y - drop });
    part(b, brush, [s * x - 0.035, y - drop, 0], [s * x + 0.035, y, 0.05], { skip: ['N', 'T'], bevel: 0.004, upright: true });
    part(b, brush, [s * x - 0.035, y - 0.07, 0.05], [s * x + 0.035, y, long], { skip: ['N', 'T'], bevel: 0.004 });
    b.sweep(brush, [[-0.028, 0], [-0.028, 0.055], [0.028, 0.055], [0.028, 0]], [[s * x, y - drop + 0.05, 0.02], [s * x, y - 0.08, long - 0.09]], { caps: false });
  }
}

/** A thin slab: metal edges, boards under it. */
function slab(f: Front, y: number, wide: number, depth: number, color: string, supports: string): void {
  const { b, sleek, room, h } = f, edge = f.brush(sleek ? { finish: 'aluminium', color } : joinery(color)), thick = 0.1, t = 0.022, warm = sleek && lightnessOf(color) < 0.75;
  b.quad(f.brush(warm ? { finish: 'cedar', color: '#a87a50' } : { finish: 'shiplap', color: blend(color, '#ffffff', 0.4) }), [-wide + t, y + 0.014, 0], [2 * (wide - t), 0, 0], [0, 0, depth - t], { upright: false });
  // The lid falls a little toward the front.
  b.quad(b.batch('sky', { finish: 'membrane' }), [-wide + t, y + thick - 0.012, depth - t], [2 * (wide - t), 0, 0], [0, 0.004, -(depth - t)], { bake: false });
  part(b, edge, [-wide, y, depth - t], [wide, y + thick, depth], { bevel: 0.003 });
  for (const s of [-1, 1]) part(b, edge, [s < 0 ? -wide : wide - t, y, 0], [s < 0 ? -wide + t : wide, y + thick, depth - t], { skip: ['N', 'S'], bevel: 0.003 });
  const [p, q] = [f.point(-wide, y + 0.02, 0), f.point(wide, y + thick, depth)];
  b.occluder([Math.min(p[0], q[0]), p[1], Math.min(p[2], q[2])], [Math.max(p[0], q[0]), q[1], Math.max(p[2], q[2])]);
  if (supports === 'none') return;
  if (supports === 'posts') { hold(f, y, wide - 0.08, depth, edge, 'posts'); return; }
  const free = h + room.above - y - thick, steel = f.brush({ finish: 'blackMetal' });
  if (sleek && free > 0.35) for (const s of [-1, 1]) {
    // Rods from the wall down to the front edge.
    const x = s * (wide - 0.14), top = y + thick + Math.min(0.62, free - 0.06);
    b.cylinder(steel, [x, top, 0.012], [x, y + thick + 0.012, depth - 0.12], 0.008, { segments: 7, bevel: 0 });
    part(b, steel, [x - 0.03, top - 0.05, 0], [x + 0.03, top + 0.05, 0.01], { skip: ['N'], bevel: 0.002 }); part(b, steel, [x - 0.02, y + thick - 0.012, depth - 0.16], [x + 0.02, y + thick + 0.02, depth - 0.08], { skip: ['B'], bevel: 0.002 });
  } else hold(f, y, wide - 0.1, depth, f.brush(joinery(color)), 'brackets');
}

/** Beams from a ledger on the wall with slats across them. */
function lattice(f: Front, y: number, wide: number, depth: number, color: string, supports: string): void {
  const { b } = f, wood = f.brush(joinery(color)), high = 0.13, arms = Math.max(2, Math.round(2 * wide / 1.4) + 1), n = Math.max(3, Math.round(depth / 0.16));
  part(b, wood, [-wide, y, 0], [wide, y + high, 0.045], { skip: ['N'], bevel: 0.004 });
  for (let i = 0; i < arms; i++) { const x = -wide + 0.06 + (2 * wide - 0.12) * i / (arms - 1); part(b, wood, [x - 0.03, y, 0.045], [x + 0.03, y + high, depth], { skip: ['N'], bevel: 0.004 }); }
  part(b, wood, [-wide, y - 0.012, depth - 0.16], [wide, y + high - 0.03, depth - 0.115], { bevel: 0.004 });
  for (let i = 0; i < n; i++) { const z = 0.1 + (depth - 0.14) * i / (n - 1); part(b, wood, [-wide - 0.07, y + high, z - 0.019], [wide + 0.07, y + high + 0.055, z + 0.019], { skip: [], bevel: 0.003 }); }
  if (supports !== 'none') hold(f, y, wide - 0.06, depth - 0.1, wood, supports === 'posts' ? 'posts' : 'brackets');
}

/** Striped cloth on a folding frame, with a scalloped edge. */
function awning(f: Front, y: number, wide: number, depth: number, color: string): void {
  const { b, sleek, fit: { yard } } = f, drop = 0.45, top = y + drop - 0.02, n = Math.max(4, Math.round(2 * wide / 0.19)) | 1, stripe = 2 * wide / n, plain = sleek || lightnessOf(color) > 0.85, steel = f.brush({ finish: 'aluminium', color: '#e9e7e1' });
  const at = (x: number, t: number): Vec3 => [x, top - drop * t - 0.022 * Math.sin(Math.PI * t), 0.035 + (depth - 0.035) * t];
  for (let i = 0; i < n; i++) {
    const cloth = b.batch(yard, { finish: 'canvas', color: plain || i % 2 === 0 ? color : '#f4f1ea' }, 'thin'), x0 = -wide + i * stripe, x1 = x0 + stripe;
    b.grid(cloth, 1, 3, (u, v) => at(x0 + stripe * u, 1 - v), { shade: (_, v) => 0.82 + 0.18 * v });
    // The valance ends in a shallow curve on every stripe.
    const m = b.segments(5, 3), [, y0, z0] = at(0, 1), low = Array.from({ length: m + 1 }, (_, k): Vec3 => { const u = k / m; return [x0 + stripe * u, y0 - 0.12 - (sleek ? 0 : 0.035 * Math.sin(Math.PI * u)), z0 + 0.006]; });
    b.polygon(cloth, [...low, [x1, y0, z0], [x0, y0, z0]], { bake: false });
  }
  part(b, steel, [-wide, top - 0.02, 0], [wide, top + 0.05, 0.05], { skip: ['N'], bevel: 0.006 });
  b.cylinder(steel, add(at(-wide, 1), [0, -0.012, 0]), add(at(wide, 1), [0, -0.012, 0]), 0.011, { segments: 7, bevel: 0 });
  for (const s of [-1, 1]) { const x = s * (wide - 0.02), end = at(x, 1), low = Math.max(top - drop - 0.32, 0.4); b.tube(steel, [[x, low, 0.02], [x, end[1] - 0.012, end[2]]], 0.009, { segments: 6 }); part(b, steel, [x - 0.018, low - 0.04, 0], [x + 0.018, low + 0.04, 0.02], { skip: ['N'], bevel: 0.002 }); }
}
