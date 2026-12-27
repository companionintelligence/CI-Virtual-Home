import type { Brush, Surface, Vec3 } from '../../../geometry/MeshBuilder';
import { blend, lightnessOf } from '../../../house/surfaces';
import { onWall, type Piece, type PieceSet } from '../../kit';
import { baseCabinets, drawer, FRONT, isWood, joinery, joinerySurface, worktop, type Joinery } from './joinery';
import { arch, barMixer, basinTap, classic, crossHandle, drain } from './metalwork';
import { ease, made, roundRect, spread } from '../a/shape';
import { ball, between, drape, folded, loft, onRing, outward, rounded, type Ring } from './shapes';

const white = '#f3f2ee', clay = (p: Piece, color = p.item.color ?? white): Brush => p.paint({ finish: 'porcelain', color });
/** Closes a loft at `y`, a hair from its axis. */
const shut = (r: Ring, y = r.y): Ring => ({ ...r, y, x: 0.0001, z: 0.0001, n: 2, back: 2 });
const glassOf = (p: Piece): Brush => p.paint({ finish: 'steel', color: '#cfdfda' }, 'glass');
/** Stone for a bathroom's tops: marble in old houses, a quiet one elsewhere, and dark where the home's counters are. */
const stoneOf = (p: Piece): Surface => (p.palette.counter.color && lightnessOf(p.palette.counter.color) < 0.45 ? { finish: 'honedStone', color: p.palette.counter.color } : classic(p) || p.palette.counter.finish === 'marble' ? { finish: 'marble' } : { finish: 'honedStone', color: '#d9d5cc' });

/** `count` points evenly along a ring, so that its shading runs on without waves. */
function evenly(r: Ring, count: number): Vec3[] {
  const fine = count * 8, at = Array.from({ length: fine + 1 }, (_, i) => onRing(r, i / fine)), run = [0];
  for (let i = 1; i <= fine; i++) run.push(run[i - 1]! + Math.hypot(at[i]![0] - at[i - 1]![0], at[i]![1] - at[i - 1]![1]));
  let k = 1;
  return Array.from({ length: count }, (_, i) => {
    const want = run[fine]! * i / count; while (run[k]! < want) k++;
    const t = (want - run[k - 1]!) / Math.max(1e-9, run[k]! - run[k - 1]!), p = at[k - 1]!, q = at[k]!;
    return [p[0] + (q[0] - p[0]) * t, r.y, p[1] + (q[1] - p[1]) * t];
  });
}

/** One piece of china from the foot to the rim, a seat and lid of its outline, and a tank with a lid that overhangs it. */
const toilet = made((k, p) => {
  const { b } = k, china = clay(p), seat = p.paint({ finish: 'gloss', color: blend(p.item.color ?? white, '#d8d6d0', 0.12) }), chrome = p.paint({ finish: 'chrome' }), back = -0.36, count = b.segments(30, 16), middle = back + 0.0925;
  const pan = (y: number, by = 0): Vec3[] => { const front = 0.172 + 0.148 * ease(0.1, 0.39, y) - by; return evenly({ y, x: 0.114 + 0.074 * ease(0.12, 0.385, y) - by, z: (front - back) / 2, cz: (front + back) / 2, n: 2.3, back: 5 }, count); };
  k.loft(china, [pan(0, 0.005), pan(0.006), ...spread(8, 0.07, 0.365).map((y) => pan(y)), pan(0.392), pan(0.402, 0.004), pan(0.407, 0.014)], { last: 'hard', tone: [0.6, 0.72, 0.85] });
  const oval = (y: number, by: number): Vec3[] => evenly({ y, x: 0.189 - by, z: 0.247 - by, cz: 0.077, n: 2.25, back: 3.4 }, count);
  k.loft(seat, [oval(0.4085, 0.012), oval(0.41, 0.003), oval(0.415, 0), oval(0.421, 0), oval(0.4255, 0.004), oval(0.4265, 0.014)], { tone: [0.35, 0.7] });
  k.loft(seat, [oval(0.4285, 0.014), oval(0.4295, 0.004), oval(0.434, 0), oval(0.441, 0), oval(0.4465, 0.0035), oval(0.45, 0.012), oval(0.4535, 0.04), oval(0.4555, 0.09)], { last: 'soft', tone: [0.35, 0.7] });
  for (const s of [-1, 1]) b.cylinder(chrome, [s * 0.075 - 0.022, 0.434, -0.168], [s * 0.075 + 0.022, 0.434, -0.168], 0.0085, { segments: 8 });
  const tank = (y: number, x: number, z: number, r = 0.034): Vec3[] => roundRect(2 * x, 2 * z, r, b.segments(4, 2), [3, 2]).map(([u, v]) => [u, y, v + middle]);
  k.loft(china, [tank(0.4, 0.16, 0.074), tank(0.412, 0.173, 0.084), tank(0.59, 0.181, 0.088), tank(0.768, 0.188, 0.0915)], { tone: [0.6, 0.85] });
  k.loft(china, [tank(0.766, 0.186, 0.09), tank(0.768, 0.1935, 0.0955, 0.036), tank(0.772, 0.195, 0.097, 0.037), tank(0.79, 0.195, 0.097, 0.037), tank(0.798, 0.1925, 0.0945, 0.036), tank(0.803, 0.184, 0.086, 0.032), tank(0.8055, 0.14, 0.05, 0.02)], { last: 'soft', tone: [0.45, 0.8] });
  b.lathe(chrome, [0.04, 0.8045, middle], [[0.019, 0], [0.0185, 0.004], [0.016, 0.0055], [0, 0.0055]], 16); b.box(p.paint({ finish: 'steel', color: '#3b3d3f' }), [0.0394, 0.8095, middle - 0.015], [0.0406, 0.8106, middle + 0.015], { bake: false, occlude: false, skip: ['B'] });
  // Its stop valve and hose.
  outward(b, [-0.215, 0.17, back - 0.006], () => b.lathe(chrome, [0, 0, 0], [[0.022, 0], [0.02, 0.005], [0.009, 0.008], [0.009, 0.04]], 12)); b.cylinder(chrome, [-0.215, 0.158, back + 0.035], [-0.215, 0.2, back + 0.035], 0.0105, { segments: 8 });
  b.tube(p.paint({ finish: 'brushedSteel' }), [[-0.215, 0.198, back + 0.035], [-0.222, 0.29, back + 0.045], [-0.165, 0.36, back + 0.06], [-0.14, 0.418, back + 0.07]], 0.0058, { segments: 6, smooth: 3, caps: false });
  k.block([-0.165, 0.43, back + 0.02], [0.165, 0.76, back + 0.165]);
  // Clear of the wall, or the light there would end in a dark patch beside the tank.
  b.occluder([-0.1, 0, back + 0.1], [0.1, 0.3, 0.15]); b.occluder([-0.15, 0.3, -0.24], [0.15, 0.4, 0.26]); b.occluder([-0.13, 0.43, back + 0.07], [0.13, 0.72, back + 0.15]);
});

/** A mirror on the wall behind a basin, `z` the wall's face, thick enough to clear an uneven one. */
function wallMirror(p: Piece, frame: Brush, y: number, z: number, w: number, h: number, x = 0): void {
  const { b } = p, face = z + 0.04, rail = classic(p) ? 0.045 : 0.014, path: Vec3[] = [[x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z]];
  b.sweep(frame, classic(p) ? [[-rail, 0.032], [-rail + 0.004, 0.04], [-0.02, 0.044], [-0.012, 0.05], [-0.002, 0.05], [0, 0.047], [0, 0]] : [[-rail, 0.036], [-rail, 0.043], [-0.002, 0.043], [0, 0.041], [0, 0]], path, { closed: true, up: [0, 0, 1] });
  b.quad(p.paint({ finish: 'chrome' }, 'mirror'), [x - w / 2 + rail - 0.002, y - h / 2 + rail - 0.002, face - 0.004], [w - 2 * rail + 0.004, 0, 0], [0, h - 2 * rail + 0.004, 0], { bake: false });
}
function roundMirror(p: Piece, frame: Brush, y: number, z: number, r: number): void {
  const { b } = p;
  outward(b, [0, y, z], () => { b.lathe(frame, [0, 0, 0], [[r + 0.005, 0], [r + 0.005, 0.038], [r, 0.045], [r - 0.008, 0.045], [r - 0.013, 0.036]], 36, 40); b.lathe(p.paint({ finish: 'chrome' }, 'mirror'), [0, 0, 0], [[r - 0.012, 0.037], [0, 0.037]], 36); });
}

/** An oval bowl standing on a counter. */
function vessel(p: Piece, [x, y, z]: Vec3, rx = 0.21, rz = 0.16, h = 0.12): void {
  const ring = (k: number, up: number, light: number): Ring => ({ y: y + up, x: rx * k, z: rz * k, cx: x, cz: z, n: 2.3, light });
  loft(p.b, clay(p, white), [ring(0.52, 0, 0.55), ring(0.6, 0.004, 0.62), ring(0.8, h * 0.36, 0.85), ring(0.94, h * 0.74, 0.96), ring(1, h - 0.004, 1), ring(0.995, h, 1), ring(0.965, h, 1), ring(0.95, h - 0.005, 0.95), ring(0.87, h * 0.62, 0.84), ring(0.66, h * 0.28, 0.74), ring(0.34, h * 0.15, 0.7), { ...ring(0, h * 0.13, 0.7), x: 0.0001, z: 0.0001 }], 30);
  drain(p, p.paint({ finish: 'chrome' }), [x, y + h * 0.14, z], 0.022);
}

/** A pump bottle of soap. */
export function soap(p: Piece, [x, y, z]: Vec3, color: string, h = 0.15, r = 0.031): void {
  const { b } = p, metal = p.paint(p.palette.metal);
  b.lathe(p.paint({ finish: 'gloss', color }), [x, y, z], [[r * 0.94, 0], [r, 0.004], [r, h * 0.62], [r * 0.9, h * 0.7], [r * 0.4, h * 0.755]], 18);
  b.lathe(metal, [x, y + h * 0.75, z], [[r * 0.42, 0], [r * 0.42, h * 0.08], [0.0045, h * 0.09], [0.0045, h * 0.17], [0.0095, h * 0.175], [0.0095, h * 0.215], [0, h * 0.22]], 12, 60); b.tube(metal, [[x, y + h * 0.945, z], [x + 0.012, y + h * 0.95, z + 0.028], [x + 0.014, y + h * 0.92, z + 0.034]], 0.0035, { segments: 6, caps: false });
}

/** Cabinet, stone top, bowls, taps and mirror of a vanity with `bowls` basins. */
function vanity(p: Piece, bowls: 1 | 2): void {
  const { b, w, d, palette } = p, j = joinery(p), stone = stoneOf(p), z = d / 2 - 0.02, back = -d / 2 - 0.012, y1 = 0.85, top = 0.89, hung = !classic(p), x = w / 2, towels = ['#e9e4d8', palette.fabric2.color ?? '#8fa39a'];
  if (hung) hungDrawers(j, w, back, z, 0.3, y1, bowls);
  else baseCabinets(j, { x0: -x, x1: x, front: z, back, y1, bays: bowls === 2 ? [{ w: 1.15, kind: 'sink' }, { w: 0.8, kind: 'drawers' }, { w: 1.15, kind: 'sink' }] : w > 0.74 ? [{ w: 1.6, kind: 'sink' }, { w: 1, kind: 'drawers' }] : [{ w: 1, kind: 'sink' }] });
  worktop(p, stone, [-x - 0.008, back, x + 0.008, d / 2], top, { thick: 0.032 }); b.box(p.paint(stone), [-x - 0.008, top - 0.001, back], [x + 0.008, top + 0.075, back + 0.016], { bevel: 0.002, skip: ['N', 'B'], occlude: false });
  for (const s of bowls === 2 ? [-1, 1] : [0]) { const cx = s * w / 4; vessel(p, [cx, top, 0.025]); basinTap(p, j.metal, [cx, top, back + 0.075], classic(p) ? 0.235 : 0.25, 0.15, 0.085); }
  if (p.item.mirror !== false) onWall(p, () => { if (bowls === 2 && classic(p)) for (const s of [-1, 1]) wallMirror(p, j.metal, 1.53, back, w * 0.4, 0.74, s * w / 4); else wallMirror(p, isWood(j.color) ? j.face : j.metal, 1.53, back, w * (bowls === 2 ? 0.9 : 0.8), 0.72); });
  if (bowls === 1) {
    if (w >= 0.8) { const wide = Math.min(0.2, x - 0.235); for (let i = 0; i < 2; i++) folded(b, p.paint({ finish: 'terry', color: towels[i]! }), [x - 0.02 - wide / 2, top + i * 0.032, 0.09], [wide, 0.032, 0.16], 2, between(p, -3, 3)); }
    soap(p, [Math.max(-0.262, -x + 0.045), top, 0.05], blend(palette.accent, '#e8e2d4', 0.25));
  }
}
/** Two wide drawers hung from the wall, or a pair of them side by side. */
function hungDrawers(j: Joinery, w: number, back: number, z: number, y0: number, y1: number, bowls: number): void {
  const { p: { b } } = j, x = w / 2, body = z - FRONT - 0.001, pull = j.drawer === 'none' ? 0.017 : 0, top = y1 - pull - 0.006, mid = y0 + (top - y0) * 0.5;
  b.box(j.face, [-x, y0, back], [x, y1, body], { skip: ['S', 'T'] }); b.quad(j.dark, [-x, y0, body], [w, 0, 0], [0, y1 - y0, 0]);
  for (let i = 0; i < bowls; i++) { const a = -x + w * i / bowls, c = -x + w * (i + 1) / bowls; drawer(j, [a, mid, c, top], z); drawer(j, [a, y0 - 0.002, c, mid - pull], z); }
}

/** A basin that hangs on the wall with nothing below it: its bowl is shallow in front and the trap lies back against the wall, so that the knees of somebody who sits go under it. Its mirror hangs low enough for both. */
function hung(p: Piece): void {
  const { b, w, d } = p, body = clay(p), back = -d / 2 - 0.01, front = d / 2, x = w / 2, rim = 0.8, mid = front - 0.178, pipe = p.paint({ finish: 'plastic', color: '#e7e6e1' }), chrome = p.paint({ finish: 'chrome' });
  const bowl = (y: number, half: number, at: number, light = 1): Ring => ({ y: rim + y, x: half, z: (at - back) / 2, cz: (at + back) / 2, n: 3.4, back: 12, light }), inner = (y: number, half: number, z: number, light: number): Ring => ({ y: rim + y, x: half, z, cz: mid, n: 2.7, light });
  loft(b, body, [shut(bowl(-0.132, 0.1, 0, 0.6)), bowl(-0.132, x * 0.46, mid + 0.02, 0.6), bowl(-0.118, x * 0.7, front - 0.1, 0.7), bowl(-0.075, x * 0.93, front - 0.024, 0.86), bowl(-0.05, x - 0.003, front - 0.002), bowl(-0.014, x, front), bowl(-0.004, x - 0.003, front - 0.003), bowl(0, x - 0.012, front - 0.012), inner(-0.0005, x * 0.76, 0.15, 0.98), inner(-0.007, x * 0.735, 0.143, 0.94), inner(-0.055, x * 0.67, 0.126, 0.84), inner(-0.088, x * 0.5, 0.092, 0.76), inner(-0.099, 0.07, 0.045, 0.72), shut(inner(-0.1015, 0, 0, 0.72))], 32);
  drain(p, chrome, [0, rim - 0.1005, mid], 0.022); basinTap(p, p.paint(p.palette.metal), [0, rim - 0.001, back + 0.075], 0.15, 0.125, 0.09); soap(p, [x - 0.07, rim - 0.001, back + 0.075], blend(p.palette.accent, '#e8e2d4', 0.3), 0.14, 0.028);
  // The waste runs straight back, and its bottle hangs at the wall between two stop valves.
  b.tube(pipe, [[0, rim - 0.125, mid], [0, rim - 0.146, mid - 0.016], [0, rim - 0.153, mid - 0.06], [0, rim - 0.163, back + 0.12], [0, rim - 0.186, back + 0.064], [0, rim - 0.25, back + 0.058]], 0.016, { segments: 9, smooth: 3 });
  b.lathe(pipe, [0, rim - 0.37, back + 0.058], [[0, 0], [0.024, 0], [0.03, 0.004], [0.03, 0.045], [0.027, 0.05], [0.027, 0.1], [0.03, 0.104], [0.03, 0.118], [0.018, 0.124]], 14); b.cylinder(pipe, [0, rim - 0.29, back + 0.058], [0, rim - 0.29, back], 0.016, { segments: 10, caps: false });
  outward(b, [0, rim - 0.29, back], () => b.lathe(pipe, [0, 0, 0], [[0.032, 0], [0.03, 0.006], [0.017, 0.009]], 14));
  for (const s of [-1, 1]) { outward(b, [s * 0.1, rim - 0.29, back], () => b.lathe(chrome, [0, 0, 0], [[0.022, 0], [0.02, 0.005], [0.009, 0.008], [0.009, 0.036]], 10)); b.tube(chrome, [[s * 0.1, rim - 0.29, back + 0.03], [s * 0.092, rim - 0.2, back + 0.035], [s * 0.03, rim - 0.125, back + 0.06]], 0.0055, { segments: 6, smooth: 2, caps: false }); }
  if (p.item.mirror !== false) onWall(p, () => roundMirror(p, p.paint(p.palette.metal), 1.36, back, 0.27));
  b.occluder([-x * 0.66, rim - 0.1, back + 0.1], [x * 0.66, rim - 0.02, front - 0.07]);
}

function pedestal(p: Piece): void {
  if (p.item.look === 'hung') return hung(p);
  const { b, d } = p, body = clay(p), back = -d / 2 - 0.01, foot = (y: number, x: number, z = x * 0.88): Ring => ({ y, x, z, cz: -0.075, n: 2.5 });
  loft(b, body, [foot(0, 0.128), foot(0.006, 0.133), foot(0.03, 0.131), foot(0.06, 0.112), foot(0.14, 0.09), foot(0.34, 0.078), foot(0.56, 0.082), foot(0.68, 0.105)], 22);
  const bowl = (y: number, x: number, frontAt: number, light = 1): Ring => ({ y, x, z: (frontAt - back) / 2, cz: (frontAt + back) / 2, n: 2.9, back: 12, light }), inner = (y: number, x: number, z: number, light: number): Ring => ({ y, x, z, cz: 0.045, n: 2.5, light });
  loft(b, body, [shut({ ...foot(0.655, 0.1) }), { ...foot(0.655, 0.1), light: 0.6 }, bowl(0.735, 0.19, 0.12, 0.72), bowl(0.795, 0.252, 0.195, 0.9), bowl(0.828, 0.276, 0.219), bowl(0.848, 0.28, 0.225), bowl(0.857, 0.277, 0.222), bowl(0.86, 0.268, 0.213), inner(0.8595, 0.212, 0.144, 0.98), inner(0.853, 0.204, 0.137, 0.94), inner(0.8, 0.186, 0.122, 0.84), inner(0.755, 0.14, 0.09, 0.76), inner(0.742, 0.08, 0.05, 0.72), shut(inner(0.7395, 0, 0, 0.72))], 32);
  drain(p, p.paint({ finish: 'chrome' }), [0, 0.7405, 0.045], 0.022); basinTap(p, p.paint(p.palette.metal), [0, 0.859, back + 0.075], 0.15, 0.125, 0.09);
  if (p.item.mirror !== false) onWall(p, () => roundMirror(p, p.paint(p.palette.metal), 1.5, back, 0.235)); soap(p, [0.205, 0.859, back + 0.075], blend(p.palette.accent, '#e8e2d4', 0.3), 0.14, 0.028);
  b.occluder([-0.19, 0.76, back + 0.1], [0.19, 0.84, 0.15]); b.occluder([-0.08, 0, -0.12], [0.08, 0.72, 0.02]);
}

function shower(p: Piece): void {
  const { b, w, h, d } = p, metal = p.paint(p.palette.metal), glass = glassOf(p), x = w / 2, z = d / 2, back = -z, tray = 0.055, y0 = tray + 0.002, y1 = h, tile = p.paint(classic(p) ? { finish: 'tile' } : { finish: 'squareTile', color: '#e4e3dd' }), t = 0.011;
  const base = (y: number, inset: number, light = 1, n = 40): Ring => ({ y, x: x - inset, z: z - inset, n, light });
  loft(b, clay(p, white), [base(0, 0.002), base(tray - 0.004, 0), base(tray, 0.004), base(tray, 0.036), base(tray - 0.004, 0.042, 0.9, 26), base(0.036, 0.055, 0.8, 20), { ...base(0.031, 0, 0.8), x: 0.05, z: 0.05, n: 2, cz: back + 0.3 }, { ...base(0.031, 0, 0.8), x: 0.0001, z: 0.0001, n: 2, cz: back + 0.3 }], 40); b.occluder([-x, 0, -z], [x, 0.03, z]);
  drain(p, p.paint({ finish: 'chrome' }), [0, 0.0315, back + 0.3], 0.055);
  b.box(tile, [-x, tray, back], [x, y1 + 0.02, back + 0.014], { skip: ['B'] });
  // Frame: channels on the wall, posts at the front corners, rails top and bottom.
  const post = 0.014, bar = (from: Vec3, to: Vec3): void => b.box(metal, from, to, { bevel: 0.002, occlude: false, bake: false });
  for (const s of [-1, 1]) { const c = s * (x - post); bar([c - post / 2 - 0.004, y0, back + 0.014], [c + post / 2 + 0.004, y1, back + 0.04]); bar([c - post, y0, z - 2 * post], [c + post, y1, z]); bar([c - 0.009, y0, back + 0.04], [c + 0.009, y0 + 0.022, z - 2 * post]); bar([c - 0.009, y1 - 0.024, back + 0.04], [c + 0.009, y1, z - 2 * post]); b.box(glass, [c - t / 4, y0 + 0.01, back + 0.03], [c + t / 4, y1 - 0.01, z - post], { skip: ['N', 'S', 'T', 'B', s > 0 ? 'W' : 'E'], bake: false, occlude: false }); }
  const front = z - post, inside = x - 2 * post;
  bar([-inside, y0, front - 0.018], [inside, y0 + 0.024, front + 0.012]); bar([-inside, y1 - 0.04, front - 0.018], [inside, y1, front + 0.012]);
  const split = -inside + 2 * inside * 0.46, slide = front - 0.012, pane = (a: number, c: number, at: number): void => b.quad(glass, [a, y0 + 0.02, at], [c - a, 0, 0], [0, y1 - y0 - 0.055, 0], { bake: false });
  pane(-inside, split + 0.03, front + 0.004); pane(split - 0.03, inside - 0.004, slide); bar([split + 0.022, y0 + 0.02, front - 0.001], [split + 0.034, y1 - 0.036, front + 0.009]); bar([split - 0.034, y0 + 0.02, slide - 0.005], [split - 0.022, y1 - 0.036, slide + 0.005]);
  for (const a of [split + 0.09, inside - 0.09]) b.cylinder(metal, [a, y1 - 0.062, slide - 0.012], [a, y1 - 0.062, slide + 0.012], 0.019, { segments: 14, bevel: 0.003 });
  const grab = split + 0.025; for (const s of [-1, 1]) { b.cylinder(metal, [grab, 0.93, slide + s * 0.034], [grab, 1.3, slide + s * 0.034], 0.0085, { segments: 9 }); for (const y of [0.97, 1.26]) b.cylinder(metal, [grab, y, slide], [grab, y, slide + s * 0.034], 0.006, { segments: 7, caps: false }); }
  // Bar mixer, riser and rain head, and a hand shower on its hose.
  const wall = back + 0.014, my = 1.06, out = wall + 0.055, head = Math.min(h + 0.06, 2.08);
  barMixer(b, metal, [0, my, wall]); b.tube(metal, [[0, my, out], [0, head - 0.05, out], [0, head - 0.012, out + 0.02], [0, head, out + 0.055], [0, head, out + 0.3]], 0.0105, { segments: 9, caps: false });
  outward(b, [0, head - 0.16, wall], () => b.lathe(metal, [0, 0, 0], [[0.02, 0], [0.019, 0.006], [0.009, 0.01], [0.009, 0.055]], 12));
  b.lathe(metal, [0, head - 0.062, out + 0.29], [[0, 0], [0.108, 0], [0.111, 0.003], [0.109, 0.009], [0.03, 0.016], [0.014, 0.036], [0.013, 0.062]], 24, 40); b.lathe(p.paint({ finish: 'rubber', color: '#4b4d4f' }), [0, head - 0.0624, out + 0.29], [[0, 0], [0.098, 0.0002]].map(([r, y]) => [r!, y!] as const), 26);
  const hy = my + 0.46; b.box(metal, [-0.02, hy - 0.02, out - 0.012], [0.02, hy + 0.02, out + 0.03], { bevel: 0.005, occlude: false, bake: false });
  b.tube(metal, [[0.0, hy - 0.05, out + 0.03], [0, hy + 0.04, out + 0.045], [0, hy + 0.105, out + 0.075]], 0.0095, { segments: 8 }); b.place([0, hy + 0.115, out + 0.085], 0, () => b.lathe(metal, [0, 0, 0], [[0, -0.012], [0.041, -0.012], [0.043, -0.006], [0.03, 0.008], [0, 0.012]], 18), { pitch: -52 });
  b.tube(p.paint({ finish: 'brushedSteel' }), [[0, hy - 0.05, out + 0.03], [0.008, hy - 0.2, out + 0.055], [0.03, my - 0.3, out + 0.065], [0.075, my - 0.41, out + 0.055], [0.12, my - 0.3, out + 0.03], [0.1, my - 0.02, out]], 0.0062, { segments: 6, smooth: 4, caps: false });
  // A wire shelf in the corner with two bottles.
  const sy = 1.2, cx = x - 0.05; b.tube(metal, [[cx, sy, wall + 0.005], [cx, sy, wall + 0.13], [cx - 0.05, sy, wall + 0.17], [cx - 0.2, sy, wall + 0.005]], 0.004, { segments: 6, smooth: 2 }); b.mesh(glass, [[cx, sy, wall], [cx - 0.19, sy, wall], [cx - 0.045, sy, wall + 0.16], [cx, sy, wall + 0.12]], [[0, 1, 2], [0, 2, 3]]);
  soap(p, [cx - 0.035, sy + 0.004, wall + 0.05], blend(p.palette.accent, '#e8e2d4', 0.35), 0.17, 0.027); soap(p, [cx - 0.1, sy + 0.004, wall + 0.045], '#e9e5da', 0.15, 0.027);
}

/** The shell of a freestanding tub: `out` up its outside, a rolled rim, then the inside down to its waste. */
function tub(p: Piece, outside: Brush, inside: Brush, out: readonly Ring[], rim: Ring, wall: number, floorAt: number, roll: number): void {
  const { b } = p, turn: Ring[] = [];
  for (let i = 0; i <= 5; i++) { const a = Math.PI * (i / 5), c = Math.cos(a), s = Math.sin(a); turn.push({ ...rim, y: rim.y + s * roll, x: rim.x - wall / 2 + c * wall / 2, z: rim.z - wall / 2 + c * wall / 2, light: 1 }); }
  loft(b, outside, [...out, turn[0]!], 44);
  const edge = turn[5]!, drop = rim.y - floorAt, side = (k: number, inset: number, light: number): Ring => ({ ...edge, y: rim.y - drop * k, x: edge.x - inset, z: edge.z - inset * 0.72, light }), low = side(0.78, 0.13, 0.76), floor: Ring = { ...low, y: floorAt, x: low.x - 0.11, z: low.z - 0.085, light: 0.7 };
  loft(b, inside, [...turn, side(0.12, 0.012, 0.93), side(0.42, 0.055, 0.84), low, ...rounded(low, floor, 3), shut(floor, floorAt - 0.006)], 44);
  drain(p, p.paint({ finish: 'chrome' }), [floor.x * 0.55, floorAt - 0.003, 0], 0.032);
  b.place([(rim.cx ?? 0) + rim.x - wall - 0.022, rim.y - 0.11, 0], -90, () => outward(b, [0, 0, 0], () => b.lathe(p.paint({ finish: 'chrome' }), [0, 0, 0], [[0.03, 0], [0.029, 0.006], [0.021, 0.009], [0, 0.009]], 16)), { pitch: -14 });
}

/** The shadow of an oval shell: two crossed boxes for each stretch of its height, given as from, to, half its width and half its depth. */
function shaded({ b }: Piece, stretches: readonly (readonly [number, number, number, number])[], cx = 0): void {
  for (const [y0, y1, x, z] of stretches) for (const [u, v] of [[0.6, 0.86], [0.88, 0.56]] as const) b.occluder([cx - x * u, y0, -z * v], [cx + x * u, y1, z * v]);
}

/** A floor-standing tub filler facing +Z: riser, arched spout, lever and a hand shower. */
function filler(p: Piece, at: Vec3, turn: number, high: number, reach: number): void {
  const { b } = p, metal = p.paint(p.palette.metal);
  b.place(at, turn, () => {
    b.lathe(metal, [0, 0, 0], [[0.05, 0], [0.05, 0.006], [0.046, 0.01], [0.019, 0.013]], 20); b.tube(metal, arch([0, 0.01, 0], high - 0.01, reach, 0.05, b.segments(12, 7)), 0.0155, { segments: b.quality < 0.75 ? 10 : 11 });
    const y = high * 0.72; b.cylinder(metal, [-0.055, y, 0], [0.055, y, 0], 0.0185, { segments: 12 }); b.tube(metal, [[0.05, y, 0], [0.066, y + 0.012, 0], [0.07, y + 0.07, 0.012]], 0.005, { segments: 6 });
    b.tube(metal, [[-0.062, y + 0.03, 0.012], [-0.062, y + 0.16, 0.012], [-0.062, y + 0.205, 0.03]], 0.0105, { segments: 8, taper: (t) => 1 + 0.35 * t }); b.tube(p.paint({ finish: 'brushedSteel' }), [[-0.062, y + 0.03, 0.012], [-0.084, y - 0.14, 0.02], [-0.08, y - 0.29, 0.03], [-0.046, y - 0.335, 0.032], [-0.014, y - 0.28, 0.026], [-0.016, y - 0.02, 0.012]], 0.0055, { segments: 6, smooth: 3, caps: false });
  });
}

export const sanitary: PieceSet = {
  toilet: { size: [0.39, 0.81, 0.67], build: toilet },
  'pedestal-sink': { size: [0.56, 1.74, 0.45], build: pedestal, solid: () => [{ min: [-0.27, 0, -0.23], max: [0.27, 0.86, 0.22] }] },
  'vanity-sink': { size: [0.9, 1.9, 0.5], build: (p) => vanity(p, 1), solid: ({ w, d }) => [{ min: [-w / 2, 0, -d / 2], max: [w / 2, 1, d / 2] }] },
  'double-vanity': { size: [1.5, 1.9, 0.52], build: (p) => vanity(p, 2), solid: ({ w, d }) => [{ min: [-w / 2, 0, -d / 2], max: [w / 2, 1, d / 2] }] },
  'vanity-desk': { size: [1.1, 1.45, 0.5], build(p) {
    const { b, w, d } = p, j = joinery(p), top = 0.75, x = w / 2, z = d / 2, leg = j.face, y0 = 0.6;
    b.box(p.paint(joinerySurface(j.color)), [-x, top - 0.024, -z], [x, top, z], { bevel: 0.005 }); b.box(leg, [-x + 0.03, y0, -z + 0.03], [x - 0.03, top - 0.024, z - 0.042], { skip: ['T', 'S'], occlude: false }); b.quad(j.dark, [-x + 0.03, y0, z - 0.042], [w - 0.06, 0, 0], [0, top - 0.024 - y0, 0]);
    for (const s of [-1, 1]) drawer(j, [s < 0 ? -x + 0.03 : 0, y0, s < 0 ? 0 : x - 0.03, top - 0.026], z - 0.02);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const at: Vec3 = [sx * (x - 0.055), 0, sz * (z - 0.06)]; if (classic(p)) b.lathe(leg, at, [[0.011, 0], [0.015, 0.012], [0.012, 0.03], [0.015, 0.05], [0.024, 0.47], [0.017, 0.5], [0.026, 0.52], [0.026, 0.54], [0.022, 0.6]], 10); else b.cylinder(leg, at, [at[0] * 0.985, y0 + 0.001, at[2] * 0.97], 0.0115, { top: 0.019, segments: 10, caps: false }); }
    // A swinging round mirror between two posts.
    const metal = j.metal, cy = 1.13, r = Math.min(0.29, w * 0.3); b.place([0, cy, -z + 0.05], 0, () => outward(b, [0, 0, -0.012], () => { b.lathe(metal, [0, 0, 0], [[r + 0.004, 0], [r + 0.007, 0.004], [r + 0.007, 0.016], [r - 0.002, 0.02], [r - 0.008, 0.015]], 32); b.lathe(p.paint({ finish: 'chrome' }, 'mirror'), [0, 0, 0], [[r - 0.006, 0.0155], [0, 0.0155]], 40); b.lathe(leg, [0, 0, 0], [[0, 0.001], [r + 0.002, 0]], 32); }), { pitch: -5 });
    for (const s of [-1, 1]) { b.tube(metal, [[s * (r + 0.024), top, -z + 0.05], [s * (r + 0.024), cy, -z + 0.05]], 0.007, { segments: 7 }); b.cylinder(metal, [s * (r + 0.004), cy, -z + 0.05], [s * (r + 0.036), cy, -z + 0.05], 0.0075, { segments: 8 }); b.lathe(metal, [s * (r + 0.024), top, -z + 0.05], [[0.03, 0], [0.028, 0.006], [0.009, 0.012]], 14); }
    soap(p, [x - 0.12, top, 0.02], blend(p.palette.accent, '#e8d8c8', 0.4), 0.14, 0.026); b.lathe(p.paint({ finish: 'gloss', color: '#efe6da' }), [-x + 0.13, top, 0.03], [[0.038, 0], [0.041, 0.004], [0.041, 0.04]], 20); b.lathe(metal, [-x + 0.13, top + 0.04, 0.03], [[0.0425, 0], [0.0425, 0.014], [0.04, 0.017], [0, 0.0175]], 20);
  }, solid: ({ w, d }) => [{ min: [-w / 2, 0, -d / 2], max: [w / 2, 0.75, d / 2] }] },
  'mirror-cabinet': { size: [0.6, 0.7, 0.14], mount: 'wall', mountY: 1.35, build(p) {
    const { b, w, h, d } = p, body = p.paint(p.item.color ? joinerySurface(p.item.color) : { finish: 'gloss', color: '#eceae5' }), glass = p.paint({ finish: 'chrome' }, 'mirror'), z = d / 2, n = w > 0.5 ? 2 : 1;
    b.box(body, [-w / 2, 0.02, -z], [w / 2, h, z - 0.018], { bevel: 0.002, skip: ['N'] });
    for (let i = 0; i < n; i++) { const a = -w / 2 + w * i / n + 0.0015, c = -w / 2 + w * (i + 1) / n - 0.0015; b.box(body, [a, 0.02, z - 0.017], [c, h, z - 0.002], { bevel: 0.0015, skip: ['N'], occlude: false, bake: false }); b.quad(glass, [a + 0.002, 0.022, z - 0.0005], [c - a - 0.004, 0, 0], [0, h - 0.024, 0], { bake: false }); }
    b.box(p.paint({ finish: 'aluminium' }), [-w / 2, 0, -z], [w / 2, 0.02, z - 0.03], { bevel: 0.002, skip: ['N', 'T', 'B'], occlude: false }); b.quad(p.paint({ finish: 'gloss', color: '#f6f2ea' }, 'cove'), [w / 2 - 0.003, 0.001, z - 0.032], [-(w - 0.006), 0, 0], [0, 0, -(d - 0.036)], { unitUv: true, bake: false });
  } },
  'shower-cubicle': { size: [0.9, 2, 0.95], build: shower },
  bathtub: { size: [1.7, 0.82, 0.8], build(p) {
    const { b, w, d } = p, x = Math.min(w, 1.7) / 2, z = Math.min(d, 0.8) / 2 - 0.02, rim: Ring = { y: 0.575, x, z, n: 2.7 }, ring = (y: number, k: number, light = 1): Ring => ({ ...rim, y, x: x * k - (1 - k) * 0.06, z: z * k, light }), color = p.item.color ?? white;
    tub(p, p.paint({ finish: 'porcelain', color }), clay(p, white), [ring(0, 0.78, 0.5), ring(0.014, 0.78, 0.55), ring(0.016, 0.81, 0.6), ring(0.1, 0.835, 0.82), ring(0.3, 0.9), ring(0.47, 0.965), ring(0.555, 0.993)], rim, 0.034, 0.13, 0.009);
    filler(p, [-x + 0.2, 0, -z - 0.01], 0, 0.86, 0.2);
    const cut = z * 0.985; drape(b, p.paint({ finish: 'terry', color: p.palette.fabric2.color ?? '#9aa79c' }), { path: [[0.2, cut + 0.018], [0.42, cut + 0.014], [0.575, cut + 0.012], [0.594, cut - 0.014], [0.57, cut - 0.045], [0.42, cut - 0.072]], width: 0.4, thickness: 0.014, folds: 0.011, waves: 1.5, phase: p.random() * 6 }); shaded(p, [[0.01, 0.28, x * 0.86, z * 0.86], [0.28, 0.56, x * 0.96, z * 0.96]]);
  }, solid: ({ w }) => [{ min: [-w / 2, 0, -0.38], max: [w / 2, 0.59, 0.38] }] },
  'clawfoot-tub': { size: [1.65, 0.92, 0.76], build(p) {
    const { b } = p, w = Math.min(p.w, 1.5), x = w / 2, cx = -(p.w - w) / 2 + 0.02, z = p.d / 2 - 0.01, rim: Ring = { y: 0.685, x, z, n: 2.5, cx }, ring = (y: number, k: number, light = 1): Ring => ({ ...rim, y, x: x * k - (1 - k) * 0.08, z: z * k, light }), metal = p.paint(p.palette.metal);
    tub(p, p.paint({ finish: 'gloss', color: p.item.color ?? '#f1efe9' }), clay(p, white), [shut({ ...rim, light: 0.45 }, 0.155), ring(0.155, 0.35, 0.45), ring(0.17, 0.58, 0.5), ring(0.23, 0.74, 0.62), ring(0.36, 0.86, 0.85), ring(0.53, 0.925), ring(0.655, 0.945)], rim, 0.052, 0.21, 0.022);
    // Cast feet: a scroll under the shell, a curved leg and a ball in a claw.
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const fx = cx + sx * x * 0.62, fz = sz * z * 0.62; b.tube(metal, [[fx - sx * x * 0.12, 0.262, fz * 0.84], [fx + sx * 0.012, 0.215, fz + sz * 0.03], [fx + sx * 0.035, 0.115, fz + sz * 0.052], [fx + sx * 0.022, 0.055, fz + sz * 0.034]], 0.021, { segments: 8, smooth: 3, taper: (t) => 1.3 - 0.75 * t + 0.35 * Math.pow(t, 4) }); ball(b, metal, [fx + sx * 0.024, 0.029, fz + sz * 0.037], 0.029, 12); for (const a of [-40, 0, 40]) b.place([fx + sx * 0.024, 0.029, fz + sz * 0.037], (sx > 0 ? 0 : 180) + (sz * sx > 0 ? -45 : 45) + 90 + a, () => b.tube(metal, [[0, 0.03, 0.004], [0, 0.022, 0.024], [0, -0.004, 0.033], [0, -0.022, 0.026]], 0.0055, { segments: 5, smooth: 2 })); }
    // Standing pipes at the foot end, a bridge with two cross handles, a spout over the rim and a cradle for the hand shower.
    const tx = cx + x + 0.075, porcelain = p.paint({ finish: 'porcelain', color: white });
    for (const s of [-1, 1]) { b.lathe(metal, [tx, 0, s * 0.09], [[0.034, 0], [0.032, 0.008], [0.0125, 0.014]], 14); b.tube(metal, [[tx, 0.01, s * 0.09], [tx, 0.79, s * 0.09]], 0.0115, { segments: 8 }); b.place([tx, 0.79, s * 0.09], s > 0 ? 0 : 180, () => outward(b, [0, 0, 0.006], () => crossHandle(b, metal, porcelain, [0, 0.026, 0], 22))); b.lathe(metal, [tx, 0.762, s * 0.09], [[0.0125, 0], [0.02, 0.012], [0.02, 0.044], [0.0125, 0.056], [0, 0.057]], 12); }
    b.tube(metal, [[tx, 0.79, -0.09], [tx, 0.79, 0.09]], 0.0125, { segments: 8, caps: false }); b.place([tx, 0.79, 0], -90, () => b.tube(metal, [[0, 0, 0], [0, 0.012, 0.06], [0, 0.004, 0.135], [0, -0.035, 0.155]], 0.0125, { segments: 9, smooth: 3 }));
    b.tube(metal, [[tx, 0.8, 0], [tx, 0.862, 0]], 0.0075, { segments: 7 }); b.tube(porcelain, [[tx, 0.872, -0.075], [tx, 0.872, 0.05]], 0.0125, { segments: 9 }); b.tube(metal, [[tx, 0.872, 0.05], [tx - 0.01, 0.885, 0.1], [tx - 0.03, 0.872, 0.13]], 0.0085, { segments: 7, smooth: 2 }); b.place([tx - 0.04, 0.862, 0.14], 0, () => b.lathe(metal, [0, 0, 0], [[0, -0.01], [0.034, -0.01], [0.032, 0], [0.01, 0.018], [0, 0.02]], 16), { roll: 24, pitch: 14 });
    shaded(p, [[0.18, 0.4, x * 0.78, z * 0.78], [0.4, 0.67, x * 0.95, z * 0.95]], cx);
  }, solid: ({ w, d }) => [{ min: [-w / 2, 0, -d / 2], max: [w / 2, 0.7, d / 2] }] },
  'soaking-tub': { size: [1.62, 0.95, 0.85], build(p) {
    const { w, d } = p, x = w / 2, z = d / 2 - 0.02, color = p.item.color ?? '#ebe7df', shell = p.paint({ finish: 'ceramic', color }), rim: Ring = { y: 0.572, x, z, n: 2.25 }, ring = (y: number, k: number, light = 1): Ring => ({ ...rim, y, x: x * k, z: z * k, light });
    tub(p, shell, shell, [ring(0, 0.9, 0.5), ring(0.012, 0.9, 0.55), ring(0.014, 0.935, 0.6), ring(0.12, 0.962, 0.85), ring(0.3, 0.98), ring(0.5, 0.996)], rim, 0.062, 0.12, 0.008);
    filler(p, [x - 0.1, 0, z - 0.02], 212, 0.95, 0.21); shaded(p, [[0.01, 0.56, x * 0.97, z * 0.97]]);
  }, solid: ({ w, d }) => [{ min: [-w / 2, 0, -d / 2], max: [w / 2, 0.58, d / 2] }] },
};
