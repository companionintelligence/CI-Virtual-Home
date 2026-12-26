import type { Brush, Surface, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import { blend } from '../../../prints/color';
import { LID_FAN, LID_TOP, holes } from '../../../prints/lid';
import type { Piece } from '../../kit';
import { LOOSE, TAU, outOfWall, rounded, slab, times } from './common';

/** The Companion Core lying down: width, height and depth of its case, without the feet. */
export const CASE: Vec3 = [0.232, 0.09, 0.205];
export const FEET = 0.004;
export type CoreFinish = 'chalk' | 'charcoal' | 'strix';
export type CorePose = 'prone' | 'upright';
export const isFinish = (value: unknown): value is CoreFinish => value === 'chalk' || value === 'charcoal' || value === 'strix';

const [W, H, D] = CASE, MINT = '#c5e8dc';
/** Where the power button and the inlet sit on the case, lying down. */
const BUTTON: Vec2 = [W * 0.36, H * 0.78];
export const INLET: Vec3 = [-W / 2 + 0.028, 0.024, -D / 2];
/** The socket its screen is plugged into. */
export const DISPLAY: Vec3 = [W / 2 - 0.0321, 0.018, -D / 2];
/** A point of the case, lying or standing on its left side, in the piece's own space. */
export const onCase = ([x, y, z]: Vec3, pose: CorePose): Vec3 => (pose === 'upright' ? [H / 2 - y, W / 2 + x, z] : [x, y + FEET, z]);

/** A loop around a center, counter-clockwise from the front. */
const ring = (n: number, r: number, [x, y]: Vec2): Vec2[] => times(n, (i): Vec2 => [x + Math.cos(i / n * TAU) * r, y + Math.sin(i / n * TAU) * r]);
const frame = (w: number, h: number, [x, y]: Vec2): Vec2[] => [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]];

/** The plain front: a pressed plate with its ports cut out and the lit button in its corner. */
function front(p: Piece, shell: Brush, color: string): void {
  const { b } = p, z = D / 2, ease = 0.0009, steps = b.segments(3, 2), n = b.segments(24, 12), edge = (inset: number, depth: number): Vec3[] => rounded(W - 2 * inset, H - 2 * inset, 0.0024 - inset, steps).map(([x, y]): Vec3 => [x, H / 2 + y, depth]);
  const ports = [W * 0.045, W * 0.125], jacks = [W * 0.205, W * 0.255], y = BUTTON[1], inner = edge(ease, z), middle = edge(0, z - ease), outer = edge(0, z - 0.0032), count = inner.length;
  const cut: Vec2[][] = [...ports.map((x) => frame(0.0134, 0.006, [x, y])), ...jacks.map((x) => ring(n / 2, 0.0036, [x, y])), ring(n, 0.0077, BUTTON)];
  b.polygon(shell, inner, { holes: cut.map((loop) => loop.map(([u, v]): Vec3 => [u, v, z])) });
  const rings = [outer, middle, inner];
  b.grid(shell, count / b.quality, 2 / b.quality, (u, v) => rings[Math.round(v * 2)]![Math.round(u * count) % count]!, { closed: true });
  const dark = p.paint({ finish: 'plastic', color: '#0b0d10' }), black = p.paint({ finish: 'plastic', color: '#1a1c20' });
  /** The sides of a cut, seen through it. */
  const well = (loop: readonly Vec2[], deep: number, brush: Brush): void => loop.forEach((a, i) => { const c = loop[(i + 1) % loop.length]!; b.quad(brush, [c[0], c[1], z], [a[0] - c[0], a[1] - c[1], 0], [0, 0, -deep], { bake: false }); });
  for (const [i, x] of ports.entries()) {
    well(cut[i]!, 0.007, p.paint({ finish: 'plastic', color: blend(color, '#1a1c20', 0.9) }));
    b.quad(dark, [x - 0.0068, y - 0.0031, z - 0.007], [0.0136, 0, 0], [0, 0.0062, 0], { bake: false });
    b.box(p.paint({ finish: 'plastic', color: '#8f9196' }), [x - 0.0052, y + 0.0004, z - 0.007], [x + 0.0052, y + 0.0014, z - 0.0024], { ...LOOSE, skip: ['N'] });
  }
  for (const [i, x] of jacks.entries()) {
    well(cut[2 + i]!, 0.0009, black);
    outOfWall(b, [x, y, z], () => { b.lathe(black, [0, 0, 0], [[0.0037, -0.0008], [0.0024, -0.0004], [0.0019, -0.0009]], n / 2, 60); b.lathe(dark, [0, 0, 0], [[0.0021, -0.0012], [0, -0.0012]], n / 2); });
  }
  outOfWall(b, [BUTTON[0], BUTTON[1], z], () => {
    const chrome = p.paint({ finish: 'chrome' });
    b.lathe(chrome, [0, 0, 0], [[0.0079, 0], [0.0077, 0.0007], [0.0071, 0.0009], [0.0066, 0.0004], [0.0066, -0.0008]], n, 70);
    b.lathe(p.paint({ finish: 'plastic', color: MINT }, 'led'), [0, 0, 0], [[0.0067, 0.0001], [0.0055, 0.0001]], n);
    b.lathe(chrome, [0, 0, 0], [[0.0055, -0.0004], [0.0055, 0.0012], [0.0051, 0.0017], [0.0044, 0.0017], [0.0024, 0.0012], [0, 0.0011]], n, 40);
  });
}

/** One bent sheet over top and sides, its perforated fields showing the fan and the fins below. */
function lid(p: Piece, shell: Brush, color: string, dark: string): void {
  const { b } = p, r = 0.0026, back = -D / 2 + 0.0012, stop = D / 2 - 0.0042, long = stop - back, foot = 0.0012, colors = [color, dark, '#80868e', '#80868e', MINT] as const;
  b.quad(p.print('core-top', colors, W / D, 'plastic'), [-W / 2 + r, H, stop], [W - 2 * r, 0, 0], [0, 0, -long]);
  const side = p.print('core-side', colors.slice(0, 3), D / (H - r), 'plastic');
  b.quad(side, [W / 2, foot, stop], [0, 0, -long], [0, H - r - foot, 0]); b.quad(side, [-W / 2, foot, back], [0, 0, long], [0, H - r - foot, 0]);
  for (const s of [-1, 1]) b.grid(shell, 1 / b.quality, 4, (u, v) => { const a = v * Math.PI / 2; return [s * (W / 2 - r + Math.cos(a) * r), H - r + Math.sin(a) * r, s > 0 ? stop - long * u : back + long * u]; });
  // The gap where the lid meets the front, and the tray under it all.
  const seam = p.paint({ finish: 'plastic', color: blend(color, '#101114', 0.62) }), k = 0.0013;
  b.box(seam, [-W / 2 + k, foot * 0.5, back + 0.0002], [W / 2 - k, H - k, D / 2 - 0.0031], { ...LOOSE, skip: ['S', 'N'] });
  b.quad(shell, [W / 2 - 0.0004, foot, stop], [0, H - r - foot, 0], [-0.0011, 0, 0], { bake: false }); b.quad(shell, [-W / 2 + 0.0015, foot, stop], [0, H - r - foot, 0], [-0.0011, 0, 0], { bake: false });
  // The hub's status ring, as far as the holes above it let it through.
  const glow = p.paint({ finish: 'plastic', color: MINT }, 'screen'), scale = (W - 2 * r) / LID_TOP.across, dots = b.quality > 0.7 ? 6 : 4;
  b.mark('core', p.zone, [-W / 2 + r + LID_FAN[0] * scale, H + 0.004, back + LID_FAN[1] * long / LID_TOP.deep], 0.036);
  for (const [u, v] of holes(LID_TOP)) {
    const away = Math.hypot(u - LID_FAN[0], v - LID_FAN[1]);
    if (away < 13.8 || away > 18.2) continue;
    const x = -W / 2 + r + u * scale, z = back + v * long / LID_TOP.deep;
    b.polygon(glow, times(dots, (i): Vec3 => [x + Math.cos(i / dots * TAU) * 0.00072, H + 0.00012, z - Math.sin(i / dots * TAU) * 0.00072]), { bake: false });
  }
}

/** Its back, plugs out: the board's own sockets, a slot, the supply's fan and inlet. */
function rear(p: Piece, shell: Brush): void {
  const { b } = p, z = -D / 2, dark = p.paint({ finish: 'plastic', color: '#0c0e11' }), steel = p.paint({ finish: 'aluminium' }), slate = p.paint({ finish: 'plastic', color: '#2a2d31' }), quiet = { bake: false };
  /** A flat part on the back, `lift` tenths of a millimetre out, centered on x and y. */
  const plate = (brush: Brush, x: number, y: number, w: number, h: number, lift: number): void => b.quad(brush, [x + w / 2, y - h / 2, z - lift * 1e-4], [-w, 0, 0], [0, h, 0], quiet);
  const disc = (brush: Brush, x: number, y: number, r: number, lift: number, inner = 0): void => b.place([x, y, z - lift * 1e-4], 0, () => { b.lathe(brush, [0, 0, 0], inner ? [[r, 0], [inner, 0]] : [[r, 0], [0, 0]], 16); }, { pitch: -90 });
  b.quad(shell, [W / 2, 0, z], [-W, 0, 0], [0, H, 0]);
  const x0 = W / 2 - 0.013;
  plate(steel, W / 2 - 0.0885, 0.032, 0.159, 0.044, 4);
  for (const [at, y, w, h] of [[19.1, 0.018, 0.015, 0.0056], [43.5, 0.017, 0.009, 0.0032], [63.8, 0.017, 0.009, 0.0032], [89, 0.0215, 0.016, 0.013], [89, 0.032, 0.0132, 0.0056], [89, 0.039, 0.0132, 0.0056], [116.1, 0.0181, 0.0162, 0.0062], [116.1, 0.0251, 0.0162, 0.0062]] as const) plate(dark, x0 - at / 1000, y, w, h, 7);
  disc(dark, x0 - 0.1402, 0.0182, 0.0034, 7);
  plate(steel, W / 2 - 0.115, 0.07, 0.114, 0.012, 4);
  for (let i = 0; i < 9; i++) plate(dark, W / 2 - 0.068 - i * 0.0112, 0.07, 0.0034, 0.007, 7);
  const [bay] = INLET;
  plate(slate, bay, 0.045, 0.044, 0.082, 4); plate(dark, bay, INLET[1], 0.02, 0.027, 7);
  disc(dark, bay, 0.062, 0.019, 7); for (const r of [0.0065, 0.0125, 0.0185]) disc(steel, bay, 0.062, r, 10, r - 0.0014);
  for (const x of [0.016, 0.028]) disc(dark, W / 2 - x, 0.061, 0.0035, 4);
  for (const [x, y] of [[0.006, 0.006], [0.226, 0.006], [0.006, 0.084], [0.226, 0.084]] as const) disc(steel, W / 2 - x, y, 0.0026, 4);
}

/** The Companion Core, drawn from its own sheet: 232 x 205 x 90 mm of powder-coated steel, lying on its feet or standing on its left side. */
export function companion(p: Piece, finish: 'chalk' | 'charcoal', pose: CorePose): void {
  const { b } = p, color = finish === 'chalk' ? '#f3f3f1' : '#1c1d20', dark = finish === 'chalk' ? '#23262b' : '#0b0c0f', coat: Surface = { finish: 'plastic', color };
  const build = (): void => {
    const shell = p.paint(coat);
    front(p, shell, color); lid(p, shell, color, dark); rear(p, shell);
    b.quad(shell, [-W / 2, 0, -D / 2], [W, 0, 0], [0, 0, D], { bake: false });
    b.occluder([-W / 2, 0, -D / 2], [W / 2, H, D / 2]);
  };
  if (pose === 'upright') { b.place([H / 2, W / 2, 0], 0, build, { roll: 90 }); return; }
  b.place([0, FEET, 0], 0, build);
  const rubber = p.paint({ finish: 'rubber', color: '#17181b' });
  for (const x of [-1, 1]) for (const z of [-1, 1]) b.cylinder(rubber, [x * (W / 2 - 0.02), 0, z * (D / 2 - 0.02)], [x * (W / 2 - 0.02), FEET + 0.0002, z * (D / 2 - 0.02)], 0.007, { segments: 12, bevel: 0.0008 });
}

/** The small reference computer that can stand in for it: a graphite block under a finned lid. */
export function finned(p: Piece): void {
  const { b, w, h, d } = p, body = p.paint({ finish: 'aluminium', color: '#2a313d' }), fins = p.paint({ finish: 'aluminium', color: '#161d2e' }), top = h * 0.8, n = b.segments(34, 16), pitch = (w - 0.02) / n;
  slab(b, body, [0, 0], w, d, 0.012, 0.004, top, { ease: 0.0025, corners: 4 });
  for (const x of [-1, 1]) for (const z of [-1, 1]) b.cylinder(p.paint({ finish: 'rubber', color: '#17181b' }), [x * (w / 2 - 0.024), 0, z * (d / 2 - 0.024)], [x * (w / 2 - 0.024), 0.005, z * (d / 2 - 0.024)], 0.009, { segments: 10, bevel: 0.001 });
  for (let i = 0; i < n; i++) { const x = -w / 2 + 0.01 + (i + 0.5) * pitch; b.box(fins, [x - pitch * 0.24, top - 0.001, -d / 2 + 0.01], [x + pitch * 0.24, h, d / 2 - 0.01], { ...LOOSE, skip: ['B'] }); }
  b.box(p.paint({ finish: 'plastic', color: '#0c0f15' }), [-w * 0.36, h * 0.2, d / 2 - 0.001], [w * 0.14, h * 0.26, d / 2 + 0.0004], LOOSE);
  outOfWall(b, [w * 0.34, h * 0.42, d / 2], () => {
    b.lathe(p.paint({ finish: 'chrome' }), [0, 0, 0], [[0.008, 0], [0.0078, 0.0009], [0.0068, 0.0009], [0.0064, 0.0002]], 20, 60);
    b.lathe(p.paint({ finish: 'plastic', color: '#10b981' }, 'led'), [0, 0, 0], [[0.0064, 0.0003], [0.0052, 0.0003]], 20);
    b.lathe(body, [0, 0, 0], [[0.0052, 0], [0.0052, 0.001], [0.0048, 0.0014], [0, 0.0014]], 20);
  });
  b.occluder([-w / 2, 0, -d / 2], [w / 2, h, d / 2]);
}
