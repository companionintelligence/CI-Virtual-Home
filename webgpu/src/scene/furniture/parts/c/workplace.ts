import type { Brush, MeshBuilder, Surface, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { keyboard, mouse, post } from '../o/common';
import { INK, LOOSE, lightnessOf, rounded, slab, timber, times } from './common';
import { dunes } from './television';

const IRON: Surface = { finish: 'blackMetal' }, RUBBER: Surface = { finish: 'rubber', color: '#17181b' };
const STYLES: Record<string, string> = { walnut: '#5d3f2a', oak: '#b08a60', white: '#e9e7e1', black: '#222326' };

/** Where cables go down through a desk's top, from the middle of its back edge. */
export const HOLE: Vec2 = [0, 0.075];

/** A top whose underside is cut back all round, so that it looks thinner than it is. */
function undercut(b: MeshBuilder, brush: Brush, w: number, d: number, r: number, y0: number, y1: number): void {
  const steps = b.segments(4, 2), at = (inset: number): Vec2[] => rounded(w - 2 * inset, d - 2 * inset, Math.max(0.001, r - inset), steps), n = at(0).length;
  const rings = ([[0.034, y0], [0, y1 - 0.013], [0, y1 - 0.003], [0.003, y1]] as const).map(([inset, y]) => at(inset).map(([x, z]): Vec3 => [x, y, z]).reverse());
  for (let i = 0; i < 3; i++) b.grid(brush, n / b.quality, 1 / b.quality, (u, v) => rings[i + Math.round(v)]![Math.round(u * n) % n]!, { closed: true });
  b.polygon(brush, rings[3]!); b.polygon(brush, [...rings[0]!].reverse(), { bake: false });
}

/** A ring in the top that cables go down through. */
function grommet(p: Piece, x: number, z: number): void {
  const { b, h } = p;
  b.lathe(p.paint(IRON), [x, h, z], [[0.032, 0], [0.031, 0.0022], [0.026, 0.0022], [0.0255, 0.0004]], 22, 50); b.lathe(p.paint({ finish: 'rubber', color: '#0c0c0d' }), [x, h, z], [[0.0258, 0.0004], [0, 0.0004]], 16);
}

/** The desk a Core stands on. Wood on splayed legs with two slim drawers, or a pale or black board on a steel frame. */
export function desk(p: Piece): void {
  const { b, w, h, d, item, palette } = p, style = typeof item.style === 'string' && item.style in STYLES ? item.style : 'walnut', color = item.color ?? STYLES[style]!, wood = timber(color), z = d / 2;
  grommet(p, HOLE[0], -z + HOLE[1]);
  if (wood.finish === 'paintedWood') {
    const thick = 0.024, under = h - thick, metal = p.paint(lightnessOf(color) > 0.6 ? { finish: 'steel', color: '#c9cac8' } : IRON), s = 0.032, x = w / 2 - 0.05;
    // Laminate over ply: the edge shows its layers.
    slab(b, p.paint({ finish: 'paintedWood', color }), [0, 0], w, d, 0.01, h - 0.0016, h, { ease: 0.0007, corners: 4 });
    slab(b, p.paint(lightnessOf(color) > 0.6 ? { finish: 'plywood', color: '#d6b98f' } : { finish: 'paintedWood', color }), [0, 0], w, d, 0.01, under, h - 0.0016, { ease: 0.0008, corners: 4, bottom: true });
    for (const e of [-1, 1]) {
      for (const f of [-1, 1]) { post(b, metal, [e * x, 0.008, f * (z - 0.05)], [e * x, under, f * (z - 0.11)], s, s, 0.004); b.cylinder(p.paint(RUBBER), [e * x, 0, f * (z - 0.05)], [e * x, 0.0085, f * (z - 0.05)], 0.013, { segments: 10, bevel: 0.0015 }); }
      b.box(metal, [e * x - s / 2, under - 0.03, -z + 0.09], [e * x + s / 2, under, z - 0.09], { ...LOOSE, bevel: 0.003 });
    }
    b.box(metal, [-x, under - 0.05, -z + 0.2], [x, under - 0.02, -z + 0.23], { ...LOOSE, bevel: 0.003 });
    // A folded steel tray keeps the cables off the floor.
    b.grid(p.paint(IRON, 'thin'), 5 / b.quality, 1 / b.quality, (u, v) => { const path = [[-0.012, 0], [0, 0], [0.012, -0.075], [0.112, -0.075], [0.126, 0], [0.138, 0]] as const, [a, c] = path[Math.round(u * 5)]!; return [(0.5 - v) * w * 0.55, under - 0.001 + c, -z + 0.05 + a]; });
    b.box(p.paint(wood), [x - 0.42, under - 0.07, -0.05], [x - 0.04, under - 0.001, z - 0.06], { bevel: 0.002, skip: ['T', 'S'] }); b.box(p.paint(wood), [x - 0.4185, under - 0.0685, z - 0.0615], [x - 0.0415, under - 0.004, z - 0.043], { ...LOOSE, bevel: 0.002 });
    b.box(metal, [x - 0.27, under - 0.0695, z - 0.046], [x - 0.19, under - 0.0655, z - 0.031], { ...LOOSE, bevel: 0.0012 });
    b.occluder([-w / 2, under, -z], [w / 2, h, z]);
    return;
  }
  const body = p.paint(wood), under = h - 0.03, tall = 0.092, x = w / 2 - 0.06, deep = z - 0.055, leg = 0.0235;
  undercut(b, body, w, d, 0.026, under, h);
  for (const [z0, z1] of [[-deep, -deep + 0.02], [deep - 0.034, deep - 0.014]] as const) b.box(body, [-x + 0.03, under - tall, z0], [x - 0.03, under, z1], { bevel: 0.0015, skip: ['T'] });
  for (const e of [-1, 1]) {
    b.box(body, [e * x - 0.01, under - tall, -deep + 0.03], [e * x + 0.01, under, deep - 0.044], { bevel: 0.0015, skip: ['T'] });
    for (const f of [-1, 1]) {
      const top: Vec3 = [e * x, under, f * (deep - 0.012)], foot: Vec3 = [e * (x + 0.035), 0.004, f * (deep + 0.02)];
      b.tube(body, [top, [e * (x + 0.004), under - tall, f * (deep - 0.008)], foot], leg, { segments: 14, taper: (t) => (t < 0.15 ? 1 : 1 - 0.42 * (t - 0.15) / 0.85) });
      b.cylinder(p.paint(RUBBER), [foot[0], 0, foot[2]], [foot[0], 0.0045, foot[2]], 0.011, { segments: 10, bevel: 0 });
    }
  }
  // Two drawers with a hairline round each, pulled by a turned knob.
  const metal = p.paint(palette.metal), span = (2 * x - 0.075) / 2;
  for (const e of [-1, 1]) {
    const c = e * (span / 2 + 0.003);
    b.box(p.paint({ finish: 'plastic', color: '#120d0a' }), [c - span / 2 + 0.002, under - tall + 0.011, deep - 0.0145], [c + span / 2 - 0.002, under - 0.007, deep - 0.0134], { ...LOOSE, skip: ['N'] });
    b.box(body, [c - span / 2 + 0.004, under - tall + 0.013, deep - 0.0135], [c + span / 2 - 0.004, under - 0.009, deep + 0.0015], { ...LOOSE, bevel: 0.0022, skip: ['N'] });
    b.place([c, under - tall / 2, deep + 0.0015], 0, () => b.lathe(metal, [0, 0, 0], [[0.006, 0], [0.0048, 0.004], [0.0048, 0.012], [0.0098, 0.016], [0.0104, 0.021], [0.0072, 0.0245], [0, 0.025]], 16, 50), { pitch: 90 });
  }
  b.occluder([-w / 2, under - 0.05, -z], [w / 2, h, z]);
}

/** Metres to the center of a curved screen's bow. */
const BOW = 1.7;
/** The screen beside the Core, on, with its keyboard and mouse in front of it. It faces +Z, its picture's middle over z = 0. */
export function screen(p: Piece): void {
  const { b, w, h, item } = p, curved = item.shape !== 'flat', tall = curved ? w * 0.448 : w * 0.592, foot = h - tall, rim = 0.007, chin = 0.011, thin = 0.009, dark = p.paint(INK), slate = p.paint({ finish: 'aluminium', color: '#3b3d40' });
  /** A place on the screen: across it, and out toward the sitter. */
  const on = (x: number, out: number): Vec2 => (curved ? [Math.sin(x / BOW) * (BOW - out), BOW - Math.cos(x / BOW) * (BOW - out)] : [x, out]);
  // The case: a thin rim all round, and a back that swells toward the stand.
  const nx = curved ? b.segments(14, 8) : 1, outline = [[0, 0.0015], [-0.0015, 0], [-thin, 0.001], [-thin - 0.001, 0.05], [-0.042, 0.115]] as const, col = (u: number): number => (u - 0.5) * w;
  for (const side of [1, -1]) b.grid(dark, nx / b.quality, (outline.length - 1) / b.quality, (u, v) => { const [out, up] = outline[Math.round(v * (outline.length - 1))]!, x = col(side > 0 ? 1 - u : u), swell = out < -thin ? Math.max(0, 1 - Math.pow(Math.abs(x) / (w * 0.47), 4)) : 1, [px, pz] = on(x, out < -thin ? -thin - (-out - thin) * swell : out); return [px, side > 0 ? h - up : foot + up, pz]; });
  b.grid(dark, nx / b.quality, 1 / b.quality, (u, v) => { const x = col(1 - u), swell = Math.max(0, 1 - Math.pow(Math.abs(x) / (w * 0.47), 4)), [px, pz] = on(x, -thin - (0.042 - thin) * swell); return [px, foot + 0.115 + v * (tall - 0.23), pz]; });
  for (const e of [-1, 1]) { const [x0, z0] = on(e * w / 2, 0), [x1, z1] = on(e * w / 2, -thin); b.quad(dark, e > 0 ? [x0, foot, z0] : [x1, foot, z1], e > 0 ? [x1 - x0, 0, z1 - z0] : [x0 - x1, 0, z0 - z1], [0, tall, 0], { bake: false }); }
  b.grid(p.paint({ finish: 'gloss', color: '#08090a' }), nx / b.quality, 1 / b.quality, (u, v) => { const [px, pz] = on(col(u) * 0.995, 0.0003); return [px, foot + 0.0015 + v * (tall - 0.003), pz]; });
  b.place([0, foot + chin, 0], 0, () => dunes(p, { w: w - 2 * rim, h: tall - rim - chin, z: 0.0009, bend: on }, { tones: ['#14323f', '#88b5ab', '#0a433f'], sun: false, hills: 5, steps: curved ? 18 : 14 }));
  b.box(p.paint({ finish: 'plastic', color: '#c5e8dc' }, 'screen'), [w * 0.44, foot + 0.0045, on(w * 0.44, 0)[1] + 0.0002], [w * 0.44 + 0.006, foot + 0.0061, on(w * 0.44, 0)[1] + 0.0009], LOOSE);
  // Its stand: a plate, a flat neck and the hinge behind the case.
  const z = -0.092, mid = foot + tall * 0.48;
  slab(b, slate, [0, z + 0.055], 0.27, 0.2, 0.03, 0.001, 0.0075, { ease: 0.0016, corners: 5 });
  slab(b, slate, [0, z], 0.062, 0.022, 0.01, 0.007, mid + 0.04, { ease: 0.003, corners: 4 });
  b.box(slate, [-0.045, mid - 0.045, z + 0.008], [0.045, mid + 0.045, -0.038], { ...LOOSE, bevel: 0.004 });
  b.occluder([-w * 0.45, foot, -0.03], [w * 0.45, h, 0]);
  b.place([0.02, 0, 0.29], 0, () => keyboard(p, { keys: { finish: 'plastic', color: '#3b3e42' } })); b.place([0.3, 0, 0.295], -8, () => mouse(p));
}

/** A plank on hidden pins, a hair off the wall. */
export function shelf(p: Piece): void {
  const { b, w, h, d, item, palette } = p, brush = p.paint(item.color ? timber(item.color) : palette.wood);
  slab(b, brush, [0, 0.001], w, d - 0.002, 0.005, 0, h, { ease: 0.0025, corners: 3, bottom: true });
  for (const x of times(3, (_, t) => (t - 0.5) * w * 0.8)) b.box(p.paint({ finish: 'steel' }), [x - 0.006, h * 0.3, -d / 2], [x + 0.006, h * 0.7, -d / 2 + 0.003], LOOSE);
}
