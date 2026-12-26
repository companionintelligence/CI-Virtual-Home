import type { Brush, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { Shop } from '../a/shape';
import { outward } from '../b/shapes';
import { LOOSE, about, blend, times } from '../c/common';
import { look, round, upright } from './samples2';

const VINYL = '#141416', NIGHT = '#1c1d20';
/** A flat rectangle that shows a part of a picture: [left, bottom, right, top] of it, 0-1. */
const cutting = (k: Shop, brush: Brush, [x, y, z]: Vec3, du: Vec3, dv: Vec3, [u0, v0, u1, v1]: readonly [number, number, number, number]): void =>
  k.sheet(brush, 1, 1, (u, v) => [x + du[0] * u + dv[0] * v, y + du[1] * u + dv[1] * v, z + du[2] * u + dv[2] * v], { uv: (u, v) => [u0 + (u1 - u0) * u, v0 + (v1 - v0) * v] });

/** A square card sleeve lying in the current frame, a little fuller where its record is. It opens to the right. */
function sleeve(p: Piece, picture: string, inks: readonly string[], s: number, thick = 0.0036): void {
  const { b } = p, front = p.print(`samples:${picture}`, inks, 1, 'paper'), edge = p.paint({ finish: 'paper', color: blend(inks[0]!, '#e9e2d2', 0.55) }), h = s / 2, bow = 0.0009 + 0.0005 * p.random(), ear = p.random();
  b.grid(front, 6, 6, (u, v) => [(u - 0.5) * s, thick + bow * Math.min(1, 5 * Math.min(u, 1 - u, v, 1 - v)) - 0.0008 * Math.max(0, u + v * ear - 1.5), (0.5 - v) * s]);
  b.prism(edge, [[-h, h], [h, h], [h, -h], [-h, -h]], 0, thick, { top: false, bake: false });
  b.quad(p.paint({ finish: 'paper', color: '#2a2622' }), [h + 0.0002, 0.0008, h * 0.96], [0, 0, -s * 0.96], [0, thick - 0.0014, 0], { bake: false });
}
/** The black disc by itself, its label and scratch in the picture. */
function record(p: Piece, r: number, y: number, face: Brush | null): void {
  const { b } = p, shiny = p.paint({ finish: 'gloss', color: VINYL }), dull = p.paint({ finish: 'plastic', color: '#1b1b1d' }), top = y + 0.0018;
  b.lathe(shiny, [0, 0, 0], [[r - 0.0012, y], [r, y + 0.0009], [r - 0.0012, top], ...(face ? [] : [[r * 0.955, top] as const])], 44, 70);
  if (face) { b.prism(face, round(b, 44, r - 0.0012), y, top, { sides: null, bake: false }); return; }
  for (const [a, c, brush] of [[0.955, 0.78, dull], [0.78, 0.765, shiny], [0.765, 0.6, dull], [0.6, 0.34, shiny]] as const) b.lathe(brush, [0, 0, 0], [[r * a, top], [r * c, top]], 44);
}
export function records(p: Piece): void {
  const { b } = p;
  if (look(p) === 2) {
    const s = 0.276, r = 0.134;
    b.place([-0.069, 0, 0], -3, () => { sleeve(p, 'arches', ['#e6dbc1'], s); b.place([s / 2, 0, 0.002], 0, () => { record(p, r, 0.001, p.print('samples:vinyl', [VINYL], 1, 'gloss')); }); });
    return;
  }
  const s = 0.262;
  for (const [i, [x, z, turn, picture, ground, ink]] of ([[-0.069, 0.012, 9, 'waves', '#d9dccb', '#2f6d9c'], [-0.01, -0.012, 1, 'sun', '#e6d8ba', '#bf3b2a'], [0.052, 0.012, -8, 'trumpet', '#23413f', '#e2b13a']] as const).entries()) b.place([x, i * 0.0045, z], turn + about(p, 0.8), () => {
    sleeve(p, picture, [ground, ink, 'worn'], s);
    if (i === 2) b.place([0.033, 0, -0.003], 0, () => { record(p, 0.1285, 0.001, null); });
  });
}

const CD = { w: 0.142, d: 0.125, h: 0.0102 } as const;
/** The rainbow side of a disc on its hub. */
function disc(p: Piece, at: Vec3, r = 0.06): void {
  const { b } = p;
  b.place(at, 20, () => { b.prism(p.print('samples:mirror', ['#c9ccd0'], 1, 'gloss'), round(b, 32, r), 0, 0.0012, { sides: p.paint({ finish: 'gloss', color: '#aeb3b8' }), bake: false }); b.lathe(p.paint({ finish: 'plastic', color: NIGHT }), [0, 0, 0], [[0.0085, 0.001], [0.0078, 0.0028], [0.004, 0.0028], [0, 0.0016]], 9, 40); });
}
/** A clear case, its hinge on the left, over a paper cover. */
function jewel(p: Piece, picture: string, inks: readonly string[]): void {
  const { b } = p, { w, d, h } = CD, x = w / 2, z = d / 2;
  b.box(p.paint({ finish: 'plastic', color: '#34373b' }), [-x + 0.001, 0, -z + 0.001], [x - 0.001, 0.0042, z - 0.001], { ...LOOSE, skip: ['B'] });
  b.box(p.paint({ finish: 'plastic', color: NIGHT }), [-x + 0.0012, 0.004, -z + 0.0015], [-x + 0.0125, 0.0086, z - 0.0015], { ...LOOSE, skip: ['B'] });
  b.prism(p.print(`samples:${picture}`, inks, 1, 'paper'), [[-x + 0.0145, z - 0.003], [x - 0.003, z - 0.003], [x - 0.003, -z + 0.003], [-x + 0.0145, -z + 0.003]], 0.0044, 0.0086, { sides: p.paint({ finish: 'paper', color: '#dcdad2' }), bake: false });
  b.box(p.paint({ finish: 'gloss', color: '#aeb9bd' }, 'glass'), [-x, 0.0002, -z], [x, h, z], { ...LOOSE, bevel: b.quality < 1 ? 0 : 0.0012, skip: ['B'] });
}
function discs(p: Piece): void {
  const { b } = p, { w, d, h } = CD, dark = p.paint({ finish: 'plastic', color: '#2a2c30' }), glass = p.paint({ finish: 'gloss', color: '#aeb9bd' }, 'glass');
  for (const [i, [x, z, turn, picture, ground, ink]] of ([[-0.082, 0.04, 5, 'dawn', '#2c5478', '#e9b53c'], [-0.075, 0.0, -5, 'waves', '#efe3c8', '#2f6d9c'], [-0.08, -0.04, 4, 'kite', '#b9d3dc', '#c4382c']] as const).entries()) b.place([x, i * (h + 0.0003), z], turn + about(p, 1), () => { jewel(p, picture, [ground, ink]); });
  // The open one is turned, so that its lid stands behind the disc.
  b.place([0.081, 0, 0.022], -5, () => {
    const x = d / 2, z = w / 2;
    b.box(dark, [-x, 0, -z], [x, 0.0062, z], { ...LOOSE, bevel: 0.0012, skip: ['B'] }); b.lathe(p.paint({ finish: 'plastic', color: '#1b1c1f' }), [0, 0, 0.007], [[0.0615, 0.0065], [0.0608, 0.0063], [0.058, 0.0063]], 24, 60);
    disc(p, [0, 0.0062, 0.007]);
    b.place([0, 0.0062, -z + 0.001], 0, () => {
      b.box(glass, [-x, 0, -0.0045], [x, w - 0.004, 0], { ...LOOSE, bevel: 0.0012 });
      const brim = p.paint({ finish: 'gloss', color: '#d3dcde' }), out: Vec2[] = [[-x, 0], [x, 0], [x, w - 0.004], [-x, w - 0.004]];
      b.box(p.paint({ finish: 'paper', color: '#c9a878' }), [-x + 0.007, 0.0165, -0.0024], [x - 0.007, 0.0165 + 0.11, -0.0008], LOOSE); b.box(dark, [-x + 0.004, 0.0005, -0.004], [x - 0.004, 0.0095, 0.0004], LOOSE);
      outward(b, [0, 0, -0.0045], () => { b.prism(brim, upright(out), 0, 0.0046, { holes: [upright([[-x + 0.0022, 0.0022], [x - 0.0022, 0.0022], [x - 0.0022, w - 0.0062], [0.0022 - x, w - 0.0062]])], bottom: true, bake: false }); });
    }, { pitch: -13 });
  });
}

/** Video tapes in a rack, their labels to the front. */
function tapes(p: Piece): void {
  const { b } = p, k = new Shop(p), oak = p.paint({ finish: 'oak', color: '#b98c5a' }), black = p.paint({ finish: 'plastic', color: '#202124' }), labels = p.print('samples:tapes', ['#efece2'], 1.27, 'paper'), t = 0.0245, h = 0.163, deep = 0.091, wide = 7 * (t + 0.0008), x0 = -wide / 2, y0 = 0.012, back = -0.058;
  b.box(oak, [x0 - 0.013, 0, back - 0.006], [-x0 + 0.013, y0, back + deep + 0.008], { ...LOOSE, bevel: 0.002, skip: ['B'] });
  for (const s of [-1, 1]) b.box(oak, [s > 0 ? -x0 + 0.001 : x0 - 0.013, y0, back - 0.006], [s > 0 ? -x0 + 0.013 : x0 - 0.001, 0.062, back + deep + 0.004], { ...LOOSE, bevel: 0.002, skip: ['B'], upright: true });
  b.box(oak, [x0, 0.04, back - 0.006], [-x0, 0.056, back - 0.0005], LOOSE);
  times(7, (i) => {
    const x = x0 + i * (t + 0.0008) + 0.0004, z = back + (i === 2 ? 0.046 : about(p, 0.0012) + 0.0014);
    b.box(black, [x, y0, z], [x + t, y0 + h, z + deep], { ...LOOSE, bevel: 0.0014, skip: ['B'] });
    b.box(p.paint({ finish: 'gloss', color: '#141517' }), [x + 0.002, y0 + 0.012, z + deep - 0.001], [x + t - 0.002, y0 + h - 0.01, z + deep + 0.0003], { ...LOOSE, skip: ['N', 'B', 'E', 'W', 'T'] });
    cutting(k, labels, [x + 0.0032, y0 + 0.022, z + deep + 0.0006], [t - 0.0064, 0, 0], [0, 0.125, 0], [i / 7 + 0.004, 0.0, (i + 1) / 7 - 0.004, 1]);
    // The broad side of the one pulled out shows its two hubs.
    if (i === 2) for (const f of [-1, 1]) b.quad(p.paint({ finish: 'gloss', color: '#0f1012' }), f > 0 ? [x + t + 0.0002, y0 + 0.05, z + deep - 0.012] : [x - 0.0002, y0 + 0.05, z + deep - 0.034], [0, 0, -f * 0.022], [0, 0.07, 0], { bake: false });
  });
  k.done();
}

const COVERS = ['#a8433a', '#2f5573', '#cf9f3e', '#5f7d5c', '#8a5468'] as const;
/** Film cases in a pile, the uppermost open. */
function films(p: Piece): void {
  const { b } = p, w = 0.182, d = 0.129, h = 0.0142, black = p.paint({ finish: 'plastic', color: NIGHT }), z0 = 0.037;
  const cover = (color: string): Brush => p.paint({ finish: 'gloss', color });
  for (let i = 0; i < 4; i++) b.place([about(p, 0.007), i * h, z0 + about(p, 0.004)], about(p, 5), () => {
    // Its back is to the front of the pile, the paper goes around it.
    b.box(black, [-w / 2, 0, -d / 2], [w / 2, h - 0.0002, d / 2], { ...LOOSE, bevel: 0.002, skip: ['B'] });
    b.quad(cover(COVERS[i]!), [-w / 2 + 0.003, h, d / 2 - 0.002], [w - 0.006, 0, 0], [0, 0, 0.006 - d], { bake: false }); b.quad(cover(COVERS[i]!), [-w / 2 + 0.003, 0.002, d / 2 + 0.0003], [w - 0.006, 0, 0], [0, h - 0.004, 0], { bake: false });
  });
  b.place([0.002, 4 * h, z0 - 0.003], 3, () => {
    b.box(black, [-w / 2, 0, -d / 2], [w / 2, 0.0068, d / 2], { ...LOOSE, bevel: 0.0018, skip: ['B'] });
    disc(p, [0.012, 0.0072, 0.003]);
    b.place([0, 0.0075, -d / 2 - 0.001], 0, () => {
      b.box(black, [-w / 2, 0, -0.0062], [w / 2, d, 0], { ...LOOSE, bevel: 0.0018 });
      b.quad(cover(COVERS[4]), [w / 2 - 0.003, 0.003, -0.0065], [0.006 - w, 0, 0], [0, d - 0.006, 0], { bake: false }); b.box(p.paint({ finish: 'paper', color: '#e7e2d5' }), [-w / 2 + 0.012, 0.01, -0.0002], [w / 2 - 0.05, d - 0.01, 0.0012], { ...LOOSE, skip: ['N'] });
    }, { pitch: -31 });
  });
}
export const media = (p: Piece): void => { ([discs, tapes, films][look(p) - 1] ?? discs)(p); };
