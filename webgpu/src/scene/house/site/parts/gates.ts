import type { Brush, MeshBuilder, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { Bollards, FieldWall, Gate, Railings, Stile } from '../../parts';
import { blend, woodFinish } from '../../surfaces';
import { PlaneNoise } from '../../../noise';
import type { Entry, Garden } from '../garden';
import { along, gap, lengthOf, mix, resample, ribbon, slab, toward } from '../shapes';
import { ironRail } from './fronts';
import { alongLine, boarded, framed, isWood, LOOSE, mixed } from './kit';

const PLAIN = { bake: false } as const, HARD = { finish: 'blackMetal', color: '#2c2e2f' } as const;
type Random = () => number;

/** A strap hinge on the face of a gate at z, from its post along +x or -x: a long blade that ends in a leaf, bolts, and the pin it turns on. */
function strap(b: MeshBuilder, iron: Brush, x: number, y: number, z: number, long: number, way: number): void {
  const p = (u: number): number => x + way * u, blade: Vec2[] = [[0, -0.021], [long * 0.8, -0.012], [long * 0.86, -0.02], [long, 0], [long * 0.86, 0.02], [long * 0.8, 0.012], [0, 0.021]], face: Vec3[] = blade.map(([u, v]): Vec3 => [p(u), y + v, z + 0.006]);
  b.polygon(iron, way > 0 ? face : face.reverse(), PLAIN);
  for (const s of [-1, 1]) b.quad(iron, s * way > 0 ? [p(0), y + s * 0.021, z + 0.006] : [p(long * 0.8), y + s * 0.012, z + 0.006], s * way > 0 ? [way * long * 0.8, -s * 0.009, 0] : [-way * long * 0.8, s * 0.009, 0], [0, 0, -0.006], PLAIN);
  for (const u of [0.12, 0.42, 0.7]) b.ellipsoid(iron, [p(long * u), y, z + 0.006], [0.008, 0.008, 0.005], { segments: 6 });
  b.cylinder(iron, [p(-0.012), y - 0.045, z + 0.004], [p(-0.012), y + 0.045, z + 0.004], 0.011, { segments: 8 });
}
/** A post beside a gate, from under the ground up to `top`: turned caps on wood, a rough stone, brick with a slab on it, or an iron one with a ball. */
function gatepost(b: MeshBuilder, zone: string, kind: NonNullable<Gate['posts']>, color: string, x: number, foot: number, top: number, r: number, random: Random): void {
  if (kind === 'stone') {
    // One stone set on end, never quite square, its head worn round.
    const stone = b.batch(zone, { finish: 'rock', color: '#a09b90' }), lean = (random() - 0.5) * 0.02, w = [1, 0.97, 0.94, 0.9, 0.78, 0.5, 0].map((k) => k * r * 1.12), ys = [0, 0.3, 0.6, 0.86, 0.95, 0.99, 1].map((t) => mix(foot, top, t)), bump = Array.from({ length: 8 }, () => 0.93 + random() * 0.14);
    b.grid(stone, 16, 6, (u, v): Vec3 => { const k = Math.min(5, Math.floor(v * 6)), f = v * 6 - k, a = u * 2 * Math.PI, wide = mix(w[k]!, w[k + 1]!, f), sq = 1 / Math.pow(Math.pow(Math.abs(Math.cos(a)), 5) + Math.pow(Math.abs(Math.sin(a)), 5), 0.2), q = wide * sq * mix(bump[Math.floor(u * 8) % 8]!, bump[(Math.floor(u * 8) + 1) % 8]!, u * 8 % 1); return [x + Math.cos(a) * q + lean * v, mix(ys[k]!, ys[k + 1]!, f), -Math.sin(a) * q]; }, { closed: true });
  } else if (kind === 'brick') {
    b.box(b.batch(zone, { finish: 'brick', color: '#8f5b45' }), [x - r, foot, -r], [x + r, top - 0.06, r], { skip: ['B', 'T'] }); b.box(b.batch(zone, { finish: 'concrete', color: '#b3aea2' }), [x - r - 0.035, top - 0.06, -r - 0.035], [x + r + 0.035, top, r + 0.035], { bevel: 0.012 });
  } else if (kind === 'iron') {
    const iron = b.batch(zone, framed(color)); b.box(iron, [x - r, foot, -r], [x + r, top, r], { bevel: 0.004, skip: ['B'] }); b.lathe(iron, [x, top, 0], [[r * 1.15, 0], [r * 1.15, 0.012], [r * 0.5, 0.03], [r * 0.95, 0.055], [r * 1.05, 0.08], [r * 0.7, 0.115], [0, 0.128]], b.segments(14, 8));
  } else {
    const wood = b.batch(zone, boarded(color));
    b.box(wood, [x - r, foot, -r], [x + r, top, r], { bevel: 0.008, upright: true, skip: ['B', 'T'] });
    // Its top is cut to shed the rain, over a small groove.
    const e = r + 0.012, y = top - 0.001; b.box(wood, [x - e, y, -e], [x + e, y + 0.022, e], { ...LOOSE, bevel: 0.006 });
    for (const [p, q] of [[[-r, -r], [-r, r]], [[-r, r], [r, r]], [[r, r], [r, -r]], [[r, -r], [-r, -r]]] as const) b.polygon(wood, [[x + p[0], y + 0.02, p[1]], [x + q[0], y + 0.02, q[1]], [x, y + 0.02 + r * 0.62, 0]], PLAIN);
  }
}

/** Draws the leaf of a gate from its hinges at x = 0 to `w`, its foot at y = 0, its face toward +z. */
function leafOf(b: MeshBuilder, zone: string, kind: NonNullable<Gate['kind']>, w: number, h: number, color: string, random: Random): void {
  const iron = b.batch(zone, HARD), worn = b.batch(zone, { finish: 'steel', color: '#8d8c86' });
  if (kind === 'iron') {
    const bar = b.batch(zone, framed(color)), n = Math.max(4, Math.round(w / 0.1)), arch = (x: number): number => h - 0.12 + 0.12 * Math.sin(Math.PI * x / w);
    for (const x of [0.012, w - 0.012]) b.box(bar, [x - 0.013, 0, -0.013], [x + 0.013, h - 0.08, 0.013], { ...LOOSE, bevel: 0.002 });
    for (const y of [0.09, h * 0.5]) b.box(bar, [0.012, y - 0.006, -0.017], [w - 0.012, y + 0.006, 0.017], LOOSE);
    b.sweep(bar, [[-0.017, -0.006], [0.017, -0.006], [0.017, 0.006], [-0.017, 0.006]], Array.from({ length: b.segments(12, 7) + 1 }, (_, k, all = b.segments(12, 7)): Vec3 => { const x = mix(0.012, w - 0.012, k / all); return [x, arch(x), 0]; }));
    for (let k = 1; k < n; k++) {
      const x = w * k / n, top = arch(x) + 0.05; b.box(bar, [x - 0.0065, 0.04, -0.0065], [x + 0.0065, top, 0.0065], { ...LOOSE, skip: ['T'] }); b.lathe(bar, [x, top - 0.001, 0], [[0.007, 0], [0.016, 0.018], [0.01, 0.045], [0, 0.08]], 6, 20);
      // Short bars between the long ones keep a dog out.
      if (k < n) { const d = x - w / n / 2; b.box(bar, [d - 0.005, 0.04, -0.005], [d + 0.005, h * 0.5 - 0.005, 0.005], LOOSE); }
    }
    // Two scrolls below the middle bar... one to each side of the lock.
    for (const s of [-1, 1]) b.tube(bar, Array.from({ length: b.segments(44, 16) + 1 }, (_, k, all = b.segments(44, 16)): Vec3 => { const a = k / all * 1.6 * 2 * Math.PI, r = mix(0.085, 0.016, k / all); return [w / 2 + s * (0.095 + Math.cos(a) * -r), h * 0.5 + 0.1 + Math.sin(a) * r, 0.012]; }), 0.006, { segments: 5 });
    b.box(bar, [w - 0.13, h * 0.5 - 0.075, -0.02], [w - 0.02, h * 0.5 + 0.075, 0.02], { ...LOOSE, bevel: 0.004 }); for (const s of [-1, 1]) { b.cylinder(worn, [w - 0.075, h * 0.5 + 0.02, s * 0.02], [w - 0.075, h * 0.5 + 0.02, s * 0.052], 0.008, { segments: 7 }); b.tube(worn, [[w - 0.075, h * 0.5 + 0.02, s * 0.05], [w - 0.125, h * 0.5 + 0.018, s * 0.055], [w - 0.175, h * 0.5 + 0.005, s * 0.052]], 0.0075, { segments: 7, smooth: 2 }); }
    for (const y of [0.16, h - 0.24]) b.cylinder(iron, [-0.022, y - 0.03, 0], [-0.022, y + 0.03, 0], 0.013, { segments: 8 });
    return;
  }
  if (kind === 'farm') {
    if (!isWood(color)) {
      // Tubes of zinc or paint, welded: seven bars, closer together near the ground.
      const tube = b.batch(zone, framed(color)), ys = [0.05, 0.2, 0.36, 0.54, 0.74, 0.95, h - 0.02], r = 0.021;
      for (const x of [r, w - r]) b.cylinder(tube, [x, 0.03, 0], [x, h, 0], r, { segments: b.segments(12, 7) });
      for (const y of ys) b.tube(tube, [[r, y * h / 1.15 + (y > 1 ? h - 0.02 - y * h / 1.15 : 0), 0], [w - r, y * h / 1.15 + (y > 1 ? h - 0.02 - y * h / 1.15 : 0), 0]], r * 0.9, { segments: 9, caps: false });
      for (const x of [w * 0.36, w * 0.68]) b.box(tube, [x - 0.022, 0.04, -0.004], [x + 0.022, h - 0.03, 0.004], LOOSE);
      b.box(tube, [w - 0.14, h * 0.62, 0.012], [w + 0.05, h * 0.62 + 0.028, 0.03], { ...LOOSE, bevel: 0.005 }); b.tube(worn, [[w - 0.1, h * 0.62 + 0.02, 0.022], [w - 0.1, h * 0.62 + 0.12, 0.022], [w - 0.07, h * 0.62 + 0.15, 0.022]], 0.008, { segments: 6 });
      for (const y of [0.14, h - 0.16]) { b.cylinder(iron, [-0.03, y - 0.04, 0], [-0.03, y + 0.05, 0], 0.014, { segments: 8 }); b.box(iron, [-0.035, y - 0.02, -0.01], [0.03, y + 0.02, 0.01], LOOSE); }
      return;
    }
    // Five bars of split oak: the head stands taller at the hinges, the top bar tapers away from them, a long brace carries the free end.
    const wood = mixed(b, zone, { finish: woodFinish(color), color }, random, 0.1), z = 0.032;
    b.box(wood(), [0, 0, -0.04], [0.085, h + 0.16, 0.04], { bevel: 0.01, upright: true }); b.box(wood(), [w - 0.075, 0, -0.036], [w, h + 0.03, 0.036], { bevel: 0.01, upright: true });
    b.along([0.04, h - 0.035, 0], [w - 0.03, h - 0.025, 0], (l) => { const t = wood(), n = 4; for (let k = 0; k < n; k++) b.box(t, [-0.034, l * k / n, -0.06 + 0.02 * k / n], [0.034, l * (k + 1) / n + 0.001, 0.06 - 0.02 * k / n], { ...LOOSE, upright: true }); });
    const bars = [0.08, 0.235, 0.415, 0.63]; for (const v of bars) { const y = v * h / 1.12; b.box(wood(), [0.03, y - 0.042, -0.014], [w - 0.02, y + 0.042, 0.012], { ...LOOSE, bevel: 0.006 }); }
    const brace = (x0: number, y0: number, x1: number, y1: number, zz: number): void => b.along([x0, y0, zz], [x1, y1, zz], (l) => b.box(wood(), [-0.011, 0, -0.038], [0.011, l, 0.038], { ...LOOSE, bevel: 0.004, upright: true }));
    brace(0.1, 0.05, w * 0.52, h - 0.07, 0.026); brace(w * 0.52, h - 0.07, w - 0.07, 0.06, 0.026); b.box(wood(), [w * 0.52 - 0.038, 0.03, -0.037], [w * 0.52 + 0.038, h - 0.05, -0.015], { ...LOOSE, bevel: 0.004, upright: true });
    for (const v of [...bars.map((q) => q * h / 1.12)]) for (const x of [0.04, w * 0.52, w - 0.04]) b.ellipsoid(iron, [x, v, x > 0.1 && x < w - 0.1 ? 0.012 : 0.041], [0.009, 0.009, 0.005], { segments: 6 });
    strap(b, iron, 0.0, h - 0.035, z + 0.004, 0.62, 1); strap(b, iron, 0.0, 0.08 * h / 1.12, z + 0.012, 0.34, 1);
    // The spring latch, bright where hands pull it.
    b.box(iron, [w - 0.006, h * 0.72, -0.02], [w + 0.05, h * 0.72 + 0.03, 0.02], { ...LOOSE, bevel: 0.004 }); b.tube(worn, [[w - 0.03, h * 0.72, 0.036], [w - 0.035, h * 0.86, 0.044], [w - 0.04, h + 0.12, 0.034], [w - 0.04, h + 0.16, 0.05]], 0.009, { segments: 6, smooth: 2 });
    return;
  }
  const board = mixed(b, zone, boarded(color) as { finish: ReturnType<typeof woodFinish>; color: string }, random, 0.05), back = b.batch(zone, boarded(color)), picket = kind === 'picket', n = Math.max(3, Math.round(w / (picket ? 0.125 : 0.115))), step = w / n, half = picket ? step * 0.29 : step / 2 - 0.0016, crown = (x: number): number => h - (picket ? 0.07 : 0.14) * (1 - Math.sin(Math.PI * x / w));
  for (let k = 0; k < n; k++) {
    const x = (k + 0.5) * step, top = crown(x), t = board();
    if (picket) { const o: Vec2[] = [[x - half, 0.03], [x + half, 0.03], [x + half, top - half * 1.1], [x, top], [x - half, top - half * 1.1]]; b.polygon(t, o.map(([u, v]): Vec3 => [u, v, 0.02]), { ...PLAIN, upright: true }); b.polygon(t, o.map(([u, v]): Vec3 => [u, v, 0]).reverse(), { ...PLAIN, upright: true }); o.forEach((p, i) => { const q = o[(i + 1) % 5]!; b.polygon(t, [[p[0], p[1], 0.02], [p[0], p[1], 0], [q[0], q[1], 0], [q[0], q[1], 0.02]], PLAIN); }); }
    else b.box(t, [x - half, 0.03, 0], [x + half, top, 0.021], { ...LOOSE, bevel: 0.003, upright: true });
  }
  for (const y of [0.2, h - 0.34]) { b.box(back, [0.01, y - 0.045, -0.026], [w - 0.01, y + 0.045, 0], { ...LOOSE, bevel: 0.006 }); strap(b, iron, 0.0, y, 0.021, Math.min(0.42, w * 0.42), 1); for (let k = 0; k < n; k++) b.ellipsoid(iron, [(k + 0.5) * step, y + 0.02, 0.0205], [0.004, 0.004, 0.002], { segments: 5 }); }
  b.along([0.07, 0.24, -0.013], [w - 0.07, h - 0.38, -0.013], (l) => b.box(back, [-0.012, 0, -0.045], [0.012, l, 0.045], { ...LOOSE, bevel: 0.005, upright: true }));
  // A thumb latch: the plate and its worn thumb piece in front, the bar behind.
  const y = Math.min(h - 0.42, 0.92); b.box(iron, [w - 0.075, y - 0.1, 0.021], [w - 0.035, y + 0.1, 0.026], { ...LOOSE, bevel: 0.002 }); b.tube(worn, [[w - 0.055, y - 0.075, 0.026], [w - 0.055, y - 0.05, 0.062], [w - 0.055, y + 0.03, 0.062], [w - 0.055, y + 0.05, 0.026]], 0.008, { segments: 6, smooth: 2 }); b.box(worn, [w - 0.072, y + 0.07, 0.026], [w - 0.038, y + 0.082, 0.062], { ...LOOSE, bevel: 0.003 });
  b.box(iron, [w - 0.2, y + 0.068, -0.012], [w + 0.045, y + 0.09, -0.002], LOOSE);
}

/** A gate between its two posts, wherever a wall, a hedge or a fence leaves room for one. */
export function buildGate(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, { at, rot = 0, kind = 'boarded', ajar = 0, hinge = 'left', color = kind === 'iron' ? '#23282a' : kind === 'farm' ? '#8d7a60' : '#6f7f70', double = false } = item as unknown as Gate, w = item.w ?? (kind === 'farm' ? 3.3 : 1), h = item.h ?? (kind === 'boarded' ? 1.5 : kind === 'farm' ? 1.12 : 1.05), posts = (item as unknown as Gate).posts ?? (kind === 'iron' ? 'iron' : 'wood'), postColor = (item as unknown as Gate).postColor ?? color, r = posts === 'iron' ? 0.03 : posts === 'stone' ? 0.14 : posts === 'brick' ? 0.17 : kind === 'farm' ? 0.09 : 0.055;
  if (w < 0.6 || w > 6 || h < 0.6 || h > 2.6) { g.problem(`gate ${i} is ${w} by ${h} m, it can be 0.6 to 6 wide and 0.6 to 2.6 high`); return; }
  const zone = house.yardAt(...at), a = rot * Math.PI / 180, on = (x: number, z = 0): number => g.standAt(at[0] + x * Math.cos(a) + z * Math.sin(a), at[1] - x * Math.sin(a) + z * Math.cos(a), item.y), random = g.random(i, 'gate'), ends = [on(-w / 2 - r), on(w / 2 + r)] as const, y = Math.max(...ends, on(0)) + 0.05, way = ajar * Math.PI / 180;
  b.place([at[0], 0, at[1]], rot, () => {
    if (posts !== 'none') ([-1, 1] as const).forEach((s, k) => { gatepost(b, zone, posts, postColor, s * (w / 2 + r + 0.02), ends[k]! - 0.4, y + h + (posts === 'stone' ? 0.12 : kind === 'farm' ? 0.24 : 0.1), r, random); b.collider([s * (w / 2 + r) - r, ends[k]!, -r], [s * (w / 2 + r) + r, y + h, r]); });
    const leaf = (s: number, wide: number): void => {
      // It opens away from whoever comes from the front, toward -z.
      b.place([s * w / 2, y, 0], s < 0 ? ajar : 180 - ajar, () => { if (s < 0) leafOf(b, zone, kind, wide - 0.012, h, color, random); else b.place([wide - 0.012, 0, 0], 180, () => mirrored(b, zone, kind, wide - 0.012, h, color, random)); });
      const n = Math.max(1, Math.ceil(wide / 0.4)); for (let k = 0; k < n; k++) { const p = [k / n, (k + 1) / n].map((t): Vec2 => [s * w / 2 - s * Math.cos(way) * wide * t, -Math.sin(way) * wide * t]) as [Vec2, Vec2]; b.collider([Math.min(p[0][0], p[1][0]) - 0.02, y - 0.05, Math.min(p[0][1], p[1][1]) - 0.02], [Math.max(p[0][0], p[1][0]) + 0.02, y + h, Math.max(p[0][1], p[1][1]) + 0.02]); }
    };
    if (double) { leaf(-1, w / 2); leaf(1, w / 2); } else leaf(hinge === 'left' ? -1 : 1, w);
    if (double && ajar === 0) b.tube(b.batch(zone, HARD), [[0.04, y - 0.1, -0.03], [0.04, y + 0.5, -0.03], [0.1, y + 0.5, -0.03]], 0.008, { segments: 6 });
  });
  g.take('object', slab(at, w + 4 * r, 0.3, rot), i);
  if (ajar > 20) for (const s of double ? [-1, 1] : [hinge === 'left' ? -1 : 1]) { const wide = double ? w / 2 : w, mid = s * w / 2 - s * Math.cos(way) * wide / 2, back = -Math.sin(way) * wide / 2; g.take('object', slab([at[0] + mid * Math.cos(a) + back * Math.sin(a), at[1] - mid * Math.sin(a) + back * Math.cos(a)], wide, 0.16, rot + (s < 0 ? ajar : -ajar)), i); }
}
/** The same leaf hung on the other side: its hinges at `w`, its latch at 0, its face still toward +z. */
function mirrored(b: MeshBuilder, zone: string, kind: NonNullable<Gate['kind']>, w: number, h: number, color: string, random: Random): void { b.place([w, 0, 0], 180, () => leafOf(b, zone, kind, w, h, color, random)); }

/** Steps over a fence or a wall: two boards through it, and a tall post to hold on to. */
export function buildStile(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, { at, rot = 0, w = 0.9, h = 1.05, color = '#8b7c66', rails = true } = item as unknown as Stile, zone = house.yardAt(...at), random = g.random(i, 'stile'), wood = mixed(b, zone, { finish: woodFinish(color), color }, random, 0.1), iron = b.batch(zone, HARD), pale = b.batch(zone, { finish: woodFinish(color), color: blend(color, '#d9c9a8', 0.35) }), a = rot * Math.PI / 180, on = (x: number, z: number): number => g.standAt(at[0] + x * Math.cos(a) + z * Math.sin(a), at[1] - x * Math.sin(a) + z * Math.cos(a), item.y), y = on(0, 0);
  b.place([at[0], 0, at[1]], rot, () => {
    for (const s of [-1, 1]) { const tall = s > 0 ? h + 0.55 : h + 0.08, x = s * (w / 2 + 0.05); b.box(wood(), [x - 0.05, on(x, 0) - 0.4, -0.05], [x + 0.05, y + tall, 0.05], { bevel: 0.012, upright: true }); if (s > 0) b.box(pale, [x - 0.051, y + tall - 0.24, -0.051], [x + 0.051, y + tall + 0.002, 0.051], { bevel: 0.014, upright: true }); b.collider([x - 0.05, y, -0.05], [x + 0.05, y + tall, 0.05]); }
    if (rails) for (const v of [0.66, h - 0.04]) { b.box(wood(), [-w / 2, y + v - 0.05, -0.022], [w / 2, y + v + 0.05, 0.022], { ...LOOSE, bevel: 0.008 }); for (const s of [-1, 1]) b.ellipsoid(iron, [s * (w / 2 - 0.03), y + v, 0.022], [0.009, 0.009, 0.005], { segments: 6 }); }
    // The lower step goes one way, the upper crosses it, both worn pale and hollow in the middle.
    for (const [lift, x, turn, long] of [[0.3, -0.1, 0, 0.95], [0.56, 0.12, 0, 0.8]] as const) b.place([x, y + lift, 0], turn, () => {
      b.grid(pale, 8, 12, (u, v): Vec3 => [mix(-0.119, 0.119, u), 0.0245 + 0.0135 * Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.18) * Math.pow(Math.max(0, Math.sin(Math.PI * v)), 0.12) - 0.009 * Math.exp(-Math.pow((Math.abs(v - 0.5) - 0.32) / 0.12, 2)) * Math.sin(Math.PI * u), mix(long / 2, -long / 2, v)]); b.box(wood(), [-0.12, 0, -long / 2], [0.12, 0.028, long / 2], { ...LOOSE, bevel: 0.006 });
      for (const e of [-1, 1]) { const z = e * (long / 2 - 0.1), foot = on(x, z) - y - lift; b.box(wood(), [-0.045, foot - 0.3, z - 0.045], [0.045, 0.001, z + 0.045], { ...LOOSE, bevel: 0.008, upright: true }); }
    });
    b.collider([-0.22, y, -0.47], [0.24, y + 0.58, 0.47]);
  });
  g.take('object', slab(at, w + 0.2, 1, rot), i);
}

/** Posts in a row that keep wheels away: cast iron, timber, stone or steel, with a chain between them if wanted. */
export function buildBollards(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, { path, kind = 'iron', apart = 1.5, h = kind === 'timber' ? 0.75 : kind === 'stone' ? 0.7 : 0.95, color, chain = false, band = kind === 'iron' || kind === 'steel' } = item as unknown as Bollards, long = path.length > 1 ? lengthOf(path) : 0, random = g.random(i, 'bollards');
  if (path.length < 1 || apart < 0.6) { g.problem(`bollards ${i} need a path, and 0.6 m between two of them`); return; }
  const n = long > 0 ? Math.max(1, Math.round(long / apart)) : 0, spots = Array.from({ length: n + 1 }, (_, k): Vec2 => (n === 0 ? path[0]! : along(path, long * k / n).at)), tops: Vec3[] = [];
  for (const p of spots) {
    const y = g.standAt(p[0], p[1], item.y), zone = house.yardAt(...p), body = b.batch(zone, kind === 'iron' ? { finish: 'gloss', color: color ?? '#1f2426' } : kind === 'steel' ? { finish: 'brushedSteel', color: color ?? '#a4a8a8' } : kind === 'timber' ? { finish: woodFinish(color ?? '#8a7559'), color: color ?? '#8a7559' } : { finish: 'concrete', color: color ?? '#b0aa9c' }), pale = b.batch(zone, { finish: 'gloss', color: '#ded9cb' });
    b.place([p[0], y, p[1]], kind === 'timber' || kind === 'stone' ? (random() - 0.5) * 8 : 0, () => {
      const m = b.segments(18, 10);
      if (kind === 'iron') b.lathe(body, [0, -0.2, 0], [[0.105, 0], [0.105, 0.29], [0.1, 0.31], [0.075, 0.34], [0.072, 0.37], [0.066, 0.4], [0.055, h - 0.06], [0.072, h - 0.045], [0.075, h - 0.02], [0.056, h], [0.052, h + 0.03], [0.07, h + 0.07], [0.078, h + 0.12], [0.066, h + 0.165], [0.034, h + 0.195], [0, h + 0.2]], m, 30);
      else if (kind === 'steel') b.lathe(body, [0, -0.2, 0], [[0.055, 0], [0.055, h + 0.14], [0.05, h + 0.17], [0.03, h + 0.192], [0, h + 0.2]], m, 30);
      else if (kind === 'timber') { b.box(body, [-0.09, -0.3, -0.09], [0.09, h - 0.05, 0.09], { bevel: 0.014, upright: true, skip: ['T'] }); const gone = b.batch(zone, { finish: 'soil', color: '#2b241b' }), worn = b.batch(zone, { finish: woodFinish(color ?? '#8a7559'), color: blend(color ?? '#8a7559', '#e6dcc8', 0.38) }); b.box(gone, [-0.0912, h - 0.178, -0.0912], [0.0912, h - 0.164, 0.0912], { ...LOOSE, bevel: 0.012 }); for (let q = 0; q < 2; q++) if (random() < 0.7) { const m = 0.34 + random() * 0.1; b.box(worn, [-0.058 + random() * 0.02, m, q ? -0.0908 : 0.085], [0.05 + random() * 0.02, m + 0.05 + random() * 0.04, q ? -0.085 : 0.0908], { ...LOOSE, bevel: 0.002, upright: true }); } b.place([0, h * 0.72, 0.0905], 0, () => b.cylinder(pale, [0, 0, 0], [0, 0, 0.004], 0.026, { segments: 14, bevel: 0.0015 })); for (let q = 0; q < 4; q++) b.place([0, 0, 0], q * 90, () => b.polygon(body, [[-0.078, h - 0.05, 0.078], [0.078, h - 0.05, 0.078], [0, h, 0]], { ...PLAIN, upright: true })); b.box(body, [-0.082, h - 0.052, -0.082], [0.082, h - 0.049, 0.082], LOOSE); }
      else b.lathe(body, [0, -0.2, 0], [[0.17, 0], [0.16, 0.24], [0.145, h - 0.02], [0.135, h + 0.08], [0.1, h + 0.16], [0.05, h + 0.195], [0, h + 0.2]], m, 30);
      if (band) b.lathe(pale, [0, h - 0.3, 0], [[kind === 'iron' ? 0.0605 : 0.0562, 0], [kind === 'iron' ? 0.0585 : 0.0562, 0.075]], m);
      const r = kind === 'stone' ? 0.17 : 0.09; b.collider([-r, 0, -r], [r, h, r]); b.occluder([-r * 0.7, 0, -r * 0.7], [r * 0.7, h, r * 0.7]);
    });
    tops.push([p[0], y + h - 0.13, p[1]]); g.take('object', slab(p, 0.3, 0.3), i);
  }
  if (chain) for (let k = 0; k + 1 < tops.length; k++) {
    // Links that hang: each a flat ring, every other one turned on edge.
    const p = tops[k]!, q = tops[k + 1]!, run = Math.hypot(q[0] - p[0], q[2] - p[2]), links = Math.max(6, Math.round(run / (b.quality < 0.75 ? 0.12 : 0.062))), sag = Math.min(0.22, run * 0.13), spot = (t: number): Vec3 => [mix(p[0], q[0], t), mix(p[1], q[1], t) - sag * 4 * t * (1 - t), mix(p[2], q[2], t)], iron = b.batch(house.yardAt(p[0], p[2]), HARD);
    for (let m = 0; m < links; m++) b.along(spot(m / links), spot((m + 1) / links), (l) => b.place([0, l / 2, 0], m % 2 ? 90 : 0, () => b.tube(iron, Array.from({ length: 8 }, (_, e): Vec3 => { const t = e / 8 * 2 * Math.PI; return [Math.cos(t) * 0.017, Math.sin(t) * (l * 0.62), 0]; }), 0.0055, { segments: 5, closed: true })));
  }
}

/** Iron railings on a kerb of stone along a line that may climb, with gates of the same iron. */
export function buildRailings(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, { path, h = 1.1, color = '#1f2426', gates = [], kerb = true } = item as unknown as Railings, long = lengthOf(path), random = g.random(i, 'railings');
  if (path.length < 2 || long < 0.6) { g.problem(`railings ${i} need a line of 0.6 m or more`); return; }
  const ways = gates.map((q) => ({ w: 1, ajar: 0, ...q })).sort((p, q) => p.at - q.at);
  for (const q of ways) if (q.at - q.w / 2 < -0.01 || q.at + q.w / 2 > long + 0.01) { g.problem(`railings ${i}: the gate at ${q.at} lies outside the line of ${long.toFixed(1)} m`); return; }
  let from = 0;
  const stretch = (s0: number, s1: number): void => {
    if (s1 - s0 < 0.12) return;
    // From corner to corner, in pieces that follow the ground.
    let walked = 0; const cuts = [s0, ...path.slice(1).map((p, k) => (walked += gap(path[k]!, p))).filter((s) => s > s0 + 0.05 && s < s1 - 0.05), s1];
    for (let c = 0; c + 1 < cuts.length; c++) {
      const a = along(path, cuts[c]! + 1e-4).at, z = along(path, cuts[c + 1]! - 1e-4).at, l = gap(a, z), n = house.land && !g.lying ? Math.max(1, Math.round(l / 1.9)) : 1;
      for (let k = 0; k < n; k++) {
        const p = toward(a, z, k / n), q = toward(a, z, (k + 1) / n), zone = house.yardAt(...p), y0 = g.standAt(p[0], p[1], item.y), y1 = g.standAt(q[0], q[1], item.y), up = kerb ? 0.12 : 0.02, run = gap(p, q), climb = y1 - y0;
        if (kerb) b.place([p[0], y0, p[1]], alongLine(p, q), () => b.sweep(b.batch(zone, { finish: 'concrete', color: '#a9a397' }), [[-0.1, -0.3], [0.1, -0.3], [0.1, up - 0.015], [0.085, up], [-0.085, up], [-0.1, up - 0.015]], [[-0.002, 0, 0], [run + 0.002, climb, 0]]));
        ironRail(b, zone, color, [p[0], y0 + up - 0.01, p[1]], [q[0], y1 + up - 0.01, q[1]], { tall: h - up, ends: [k === 0, k === n - 1] });
      }
      g.take('wall', ribbon([a, z], 0.24), i);
    }
  };
  for (const { at, w, ajar } of ways) {
    stretch(from, at - w / 2); from = at + w / 2;
    const p = along(path, at - w / 2 + 1e-4).at, q = along(path, at + w / 2 - 1e-4).at, zone = house.yardAt(...p), y = Math.max(g.standAt(p[0], p[1], item.y), g.standAt(q[0], q[1], item.y)) + 0.04, turn = alongLine(p, q);
    b.place([p[0], y, p[1]], turn + ajar, () => { ironRail(b, zone, color, [0.03, 0, 0], [w - 0.03, 0, 0], { tall: h - 0.06 }); b.box(b.batch(zone, framed(color)), [w - 0.14, h * 0.52, -0.016], [w - 0.04, h * 0.52 + 0.12, 0.016], { ...LOOSE, bevel: 0.003 }); b.tube(b.batch(zone, { finish: 'brass', color: '#a98a4e' }), [[w - 0.09, h * 0.52 + 0.06, 0.016], [w - 0.09, h * 0.52 + 0.06, 0.05], [w - 0.17, h * 0.52 + 0.055, 0.05]], 0.008, { segments: 6 }); });
    void random;
  }
  stretch(from, long);
}

const STONE = 'concrete';
/** The two faces of a wall laid dry: every stone for itself, bigger ones below, no joint over another, and dark between them. */
function dryStone(b: MeshBuilder, brush: () => Brush, { run, foot, h, head, at, random }: { run: number; foot: number; h: number; head: (s: number) => number; at: (s: number, y: number, side: number, off: number) => Vec3; random: () => number }): void {
  const low = b.quality < 0.75, big = (low ? 1.5 : 1.2) * Math.max(1, Math.sqrt(run / 14)), rows: number[] = [foot];
  while (rows.at(-1)! < h - 0.06) rows.push(rows.at(-1)! + (0.17 - 0.075 * Math.max(0, rows.at(-1)!) / h) * big * (0.8 + random() * 0.45));
  for (const side of [1, -1]) {
    // The beds wander: each is a line of its own through the stones over and under it.
    const waves = rows.map((_, k) => (k ? [random() * 6, 0.9 + random() * 1.6, 0.012 + random() * 0.012] as const : [0, 1, 0] as const)), bed = (k: number, s: number): number => { const [p, f, a] = waves[k]!, last = k === rows.length - 1; return last ? head(s) - 0.004 : Math.min(head(s) - 0.02, rows[k]! + a * (Math.sin(s * f * 2 + p) + 0.6 * Math.sin(s * f * 5.3 + p * 2))); };
    let before: number[] = [];
    for (let k = 0; k + 1 < rows.length; k++) {
      const ends: number[] = [], tall = rows[k + 1]! - rows[k]!; let s = 0;
      while (s < run - 0.02) {
        let long = tall * (0.9 + 2 * random() * random() + 0.6 * random()) + 0.05; const e = s + long; if (before.some((q) => Math.abs(q - e) < 0.03)) long += 0.055; if (run - s - long < 0.09) long = run - s;
        const s1 = Math.min(run, s + long), gapS = 0.003 + random() * 0.005, gapY = 0.002 + random() * 0.004, proud = 0.004 + random() * 0.026, tip = (random() - 0.5) * 0.016, slant = (random() - 0.5) * 0.02, r = Math.min(0.034, tall * 0.26) * (0.7 + random() * 0.6);
        const L = s + gapS, R = s1 - gapS, corner = (): number => r * (0.4 + random()), y0 = (q: number): number => bed(k, q) + gapY, y1 = (q: number): number => bed(k + 1, q) - gapY;
        if (y1((L + R) / 2) - y0((L + R) / 2) > 0.025) {
          const [a, c, d, f] = [corner(), corner(), corner(), corner()], rim: Vec2[] = [[L + a, y0(L + a)], [R - c, y0(R - c)], [R, y0(R) + c * 0.8], [R - slant, y1(R) - d * 0.8], [R - d, y1(R - d)], [L + f, y1(L + f)], [L + slant, y1(L) - f * 0.8], [L, y0(L) + a * 0.8]], m = rim.length, mx = (L + R) / 2, my = (y0(mx) + y1(mx)) / 2, ease = r * 0.55;
          const inner = rim.map(([x, y]): Vec2 => [x + Math.sign(mx - x) * Math.min(ease, Math.abs(mx - x) * 0.5), y + Math.sign(my - y) * Math.min(ease, Math.abs(my - y) * 0.6)]), face = ([x]: Vec2): number => proud + tip * (x - mx) / Math.max(0.05, R - L) * 2 + (random() - 0.5) * 0.004;
          // One rounded edge that runs back into the joint; what lies deeper is dark anyway.
          const points: Vec3[] = [...rim.map(([x, y]) => at(x, y, side, proud - ease - 0.022)), ...inner.map((q) => at(q[0], q[1], side, face(q)))], tris: [number, number, number][] = [], put = (i: number, j: number, l: number): void => { tris.push(side > 0 ? [i, j, l] : [i, l, j]); };
          for (let i = 0; i < m; i++) { const j = (i + 1) % m; put(i, j, m + j); put(i, m + j, m + i); } for (let i = 1; i + 1 < m; i++) put(m, m + i, m + i + 1);
          b.mesh(brush(), points, tris, 42);
        }
        ends.push(s1); s = s1;
      }
      before = ends;
    }
  }
}

/** A low wall as it stands between fields: stones laid dry, thicker at its foot than at its head, with a row of stones on edge on top; or earth beaten and rounded by rain. It goes up and down with the ground. */
export function buildFieldWall(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, { path, material = 'stone', h = material === 'earth' ? 0.55 : 1, t = material === 'earth' ? 0.42 : 0.5, color = material === 'earth' ? '#8d7350' : '#9d978a', cope = material === 'earth' ? 'round' : 'edge', gaps = [], moss = material === 'earth' ? 0 : 0.3, steps = [], fallen = false } = item as unknown as FieldWall, long = lengthOf(path), random = g.random(i, 'field-wall'), rough = new PlaneNoise(Math.floor(random() * 9999));
  if (path.length < 2 || long < 0.5) { g.problem(`field-wall ${i} needs a line of half a metre or more`); return; }
  if (h < 0.25 || h > 1.8) { g.problem(`field-wall ${i} is ${h} m high, it can be 0.25 to 1.8`); return; }
  const lying = house.land !== undefined && item.y === undefined && !g.lying, middle = along(path, long / 2).at, base = lying ? 0 : g.standAt(middle[0], middle[1], item.y), ways = [...gaps].sort((p, q) => p.at - q.at), stretches: [number, number][] = [];
  let from = 0;
  for (const q of ways) { if (q.at - q.w / 2 > from + 0.3) stretches.push([from, q.at - q.w / 2]); from = q.at + q.w / 2; }
  if (long - from > 0.3) stretches.push([from, long]);
  const build = (): void => { for (const [s0, s1] of stretches) piece(s0, s1); };
  const piece = (s0: number, s1: number): void => {
    let walked = 0; const corners = path.slice(1).map((p, k) => (walked += gap(path[k]!, p))).filter((s) => s > s0 + 0.05 && s < s1 - 0.05), line = resample([along(path, s0 + 1e-4).at, ...corners.map((s) => along(path, s).at), along(path, s1 - 1e-4).at], 0.3), run = lengthOf(line), n = Math.max(2, Math.round(run / (b.quality < 0.75 ? 0.45 : 0.22))), zone = house.yardAt(...along(line, run / 2).at);
    const skin = b.batch(zone, material === 'earth' ? { finish: 'soil', color } : { finish: material === 'flint' ? 'flint' : 'soil', color: material === 'flint' ? color : blend(color, '#14110d', 0.8) }), sod = b.batch(zone, { finish: 'lawn', color: '#5b6b26' }), stones = mixed(b, zone, { finish: STONE, color }, random, 0.2), green = b.batch(zone, { finish: 'moss', color: '#5f6b34' });
    // `side` 1 and -1 are its faces; the top of the body wanders a little.
    const head = (s: number): number => h - (cope === 'edge' ? 0.17 : cope === 'flat' ? 0.07 : 0) + 0.05 * (rough.fbm(s * 0.9 + s0, 3, 2) - 0.5), across = (s: number): { at: Vec2; n: Vec2 } => { const { at, dir } = along(line, Math.min(run - 1e-4, Math.max(1e-4, s))), q = along(line, Math.min(run - 1e-4, s + 0.12)).dir, p = along(line, Math.max(1e-4, s - 0.12)).dir, x = p[0] + q[0], z = p[1] + q[1], l = Math.hypot(x, z) || 1; void dir; return { at, n: [-z / l, x / l] }; };
    const wide = (v: number): number => (material === 'earth' ? t / 2 * (1 + 0.35 * Math.pow(1 - v, 3)) : t / 2 * mix(1.16, 0.84, v)), out = (s: number, y: number, side: number): number => (material === 'earth' ? 0.085 : 0.036) * (rough.fbm(s * 2.6 + side * 40, y * 4.2, 3) - 0.5) * 2;
    const spot = (s: number, y: number, side: number, off: number): Vec3 => { const { at, n: q } = across(s), k = side * off; return [at[0] + q[0] * k, base + y, at[1] + q[1] * k]; }, dome = (v: number): Vec2 => [Math.cos(v * Math.PI / 2), Math.sin(v * Math.PI / 2)];
    const laid = material === 'stone';
    if (laid) dryStone(b, stones, { run, foot: -0.12, h, head: (q) => head(q) + (cope === 'round' ? 0.02 : 0), at: (q, y, side, off) => spot(q, y, side, wide(Math.max(0, y / h)) + out(q, y, side) * 0.6 + off), random });
    for (const side of [1, -1]) {
      b.grid(skin, material === 'earth' ? n * 2 : n, material === 'earth' ? 6 : laid ? 1 : 4, (u, v): Vec3 => { const s = run * (side > 0 ? u : 1 - u), top = head(s) - (cope === 'round' ? t * 0.3 : 0), y = mix(-0.25, top, v); return spot(s, y, side, wide(Math.max(0, y / h)) + out(s, y, side) * (laid ? 0.6 : 1) - (laid ? 0.05 : 0)); });
      if (cope === 'round') b.grid(material === 'earth' ? sod : skin, material === 'earth' ? n * 2 : n, material === 'earth' ? 4 : 3, (u, v0): Vec3 => { const s = run * (side > 0 ? u : 1 - u), top = head(s), v = material === 'earth' ? Math.max(0, (v0 - 0.2) / 0.8) : v0, [c, e] = dome(v); if (material === 'earth' && v0 < 0.12) { const y = top - t * 0.3 - 0.012 - 0.1 * Math.max(0, rough.fbm(s * 5, side * 9, 3) - 0.35); return spot(s, y, side, wide(y / h) + out(s, y, side) + 0.004); } return spot(s, top - t * 0.3 * (1 - e), side, (wide((top - t * 0.3) / h) + out(s, top - t * 0.3, side) + (material === 'earth' ? 0.016 : 0)) * c); });
    }
    if (cope !== 'round') b.grid(skin, n, 1, (u, v): Vec3 => { const s = run * u; return spot(s, head(s) - 0.004, 1, mix(wide(1) + 0.01, -wide(1) - 0.01, v)); });
    // Ends: larger stones, one on the other, or earth worn round.
    for (const e of [0, 1]) {
      const s = e ? run : 0, { at, n: q } = across(s), d = along(line, e ? run - 1e-4 : 1e-4).dir, way = e ? 1 : -1, turn = Math.atan2(-d[1], d[0]) * 180 / Math.PI;
      if (material === 'earth') { b.grid(skin, 8, 4, (u, v): Vec3 => { const a = mix(-Math.PI / 2, Math.PI / 2, u) * -way * -1, top = head(s), y = v < 0.7 ? mix(-0.25, top - t * 0.3, v / 0.7) : top - t * 0.3 * (1 - Math.sin((v - 0.7) / 0.3 * Math.PI / 2)), r = (wide(Math.max(0, Math.min(y, top - t * 0.3) / h)) + 0.004) * (v < 0.7 ? 1 : Math.cos((v - 0.7) / 0.3 * Math.PI / 2)); return [at[0] + q[0] * Math.sin(a) * r + d[0] * way * Math.cos(a) * r * 0.55, base + y, at[1] + q[1] * Math.sin(a) * r + d[1] * way * Math.cos(a) * r * 0.55]; }); continue; }
      let y = -0.2; for (let k = 0; y < head(s) - 0.04; k++) { const tall = Math.min(0.13 + random() * 0.09, head(s) - y), w = wide(Math.max(0, (y + tall / 2) / h)) + 0.012, deep = k % 2 ? 0.34 : 0.2; b.place([at[0] - d[0] * way * (deep / 2 - 0.035), base + y, at[1] - d[1] * way * (deep / 2 - 0.035)], turn + (random() - 0.5) * 3, () => b.box(stones(), [-deep / 2, 0.004, -w], [deep / 2, tall - 0.004, w], { ...LOOSE, bevel: 0.016 })); y += tall; }
    }
    if (cope === 'edge') {
      // Stones on edge, side by side and leaning on each other, no two as tall.
      for (let s = 0.01; s < run - 0.05;) { const w = Math.min(0.08 + random() * 0.095, run - s), tall = 0.17 + random() * 0.09, deep = wide(1) * (0.9 + random() * 0.24), { at } = across(s + w / 2), d = along(line, Math.min(run - 1e-4, s + w / 2)).dir, lean = 7 + (random() - 0.5) * 8; b.place([at[0], base + head(s + w / 2) - 0.02, at[1]], Math.atan2(-d[1], d[0]) * 180 / Math.PI + (random() - 0.5) * 7, () => b.box(stones(), [-w / 2 + 0.003, -0.01, -deep], [w / 2 - 0.003, tall - 0.02, deep * (0.88 + random() * 0.2)], { ...LOOSE, bevel: 0.018, skip: ['B'] }), { roll: -lean }); s += w; }
    } else if (cope === 'flat') for (let s = 0; s < run - 0.05;) { const w = Math.min(0.34 + random() * 0.36, run - s), { at } = across(s + w / 2), d = along(line, Math.min(run - 1e-4, s + w / 2)).dir, deep = wide(1) + 0.03 + random() * 0.03; b.place([at[0], base + head(s + w / 2) - 0.012, at[1]], Math.atan2(-d[1], d[0]) * 180 / Math.PI + (random() - 0.5) * 2, () => b.box(stones(), [-w / 2 + 0.004, 0, -deep], [w / 2 - 0.004, 0.07 + random() * 0.025, deep], { ...LOOSE, bevel: 0.014 })); s += w; }
    if (material === 'earth') {
      // Turf on its back, grass that hangs over the edge and stands along its foot, and stones that rain has washed free.
      const blades = ['#93a24c', '#a9a55c', '#7a8c3c'].map((c) => b.batch(zone, { finish: 'leaf', color: c }, 'thin', false)), low = b.quality < 0.75, tuft = (p: Vec3, over: Vec2, tall: number, hang: number): void => { const count = low ? 4 : 7, brush = blades[Math.floor(random() * 3)]!; for (let k = 0; k < count; k++) { const a = random() * 6.28, r = random() * 0.05, l = tall * (0.6 + random() * 0.7), w = 0.0018 + random() * 0.0016, x = p[0] + Math.cos(a) * r, z = p[2] + Math.sin(a) * r, lx = over[0] * hang * l + Math.cos(a) * l * 0.28, lz = over[1] * hang * l + Math.sin(a) * l * 0.28, up = l * (1 - hang * 0.45), c = Math.cos(a + 1.3) * w, e = Math.sin(a + 1.3) * w, blade: Vec3[] = [[x - c, p[1] - 0.01, z - e], [x + c, p[1] - 0.01, z + e], [x + lx, p[1] + up * (hang > 0.6 ? 0.35 : 1), z + lz]]; b.polygon(brush, blade, { bake: false }); } };
      for (let k = 0, m = Math.round(Math.min(run, 12 + run * 0.3) * (low ? 9 : 22)); k < m; k++) { const s = random() * run, { at, n: q } = across(s), v = (random() - 0.5) * 2, off = v * wide(1) * 0.98, y = head(s) - t * 0.3 * (1 - Math.sqrt(Math.max(0, 1 - v * v))); tuft([at[0] + q[0] * off, base + y, at[1] + q[1] * off], [q[0] * Math.sign(v), q[1] * Math.sign(v)], 0.035 + random() * 0.06, Math.abs(v)); }
      for (let k = 0, m = Math.round(Math.min(run, 12 + run * 0.3) * (low ? 4 : 10)); k < m; k++) { const s = random() * run, { at, n: q } = across(s), side = random() < 0.5 ? 1 : -1, off = side * (wide(0) + 0.01 + random() * 0.03); tuft([at[0] + q[0] * off, base, at[1] + q[1] * off], [q[0] * side, q[1] * side], 0.07 + random() * 0.09, 0.2); }
      for (let k = 0, m = Math.round(run * (low ? 2 : 3)); k < m; k++) { const s = random() * run, side = random() < 0.5 ? 1 : -1, y = 0.03 + random() * (h - t * 0.3 - 0.08), r = 0.015 + random() * random() * 0.045, p = spot(s, y, side, wide(y / h) + out(s, y, side) - r * 0.35); b.ellipsoid(stones(), p, [r * (0.9 + random() * 0.5), r * 0.75, r], { segments: low ? 5 : 8 }); }
    }
    if (material === 'flint') {
      // Stones that stand proud of the faces, and long ones that go right through.
      for (let k = 0, m = Math.round(run * (b.quality < 0.75 ? 2 : 5)); k < m; k++) { const s = random() * run, y = random() * (head(s) - 0.1), side = random() < 0.5 ? 1 : -1, w = 0.09 + random() * 0.16, tall = 0.05 + random() * 0.07, { at, n: q } = across(s), d = along(line, Math.min(run - 1e-4, Math.max(1e-4, s))).dir, off = wide(y / h) + out(s, y, side) - 0.02; if (s < w || s > run - w) continue; b.place([at[0] + q[0] * side * off, base + y, at[1] + q[1] * side * off], Math.atan2(-d[1], d[0]) * 180 / Math.PI, () => b.box(stones(), [-w, 0, -0.05], [w, tall, 0.05], { ...LOOSE, bevel: 0.015 })); }
    }
    for (const at0 of steps) if (at0 > s0 + 0.5 && at0 < s1 - 0.5) for (const side of [1, -1]) for (let k = 0; k < Math.floor(h / 0.3); k++) { const { at, n: q } = across(at0 - s0 + k * 0.32 - 0.3), d = along(line, at0 - s0 + 1e-3).dir, y = 0.22 + k * 0.27; if (y < h - 0.2) b.place([at[0] + q[0] * side * (wide(y / h) + 0.09), base + y, at[1] + q[1] * side * (wide(y / h) + 0.09)], Math.atan2(-d[1], d[0]) * 180 / Math.PI, () => b.box(stones(), [-0.17, 0, -0.14], [0.17, 0.075, 0.14], { ...LOOSE, bevel: 0.014 })); }
    // Moss sits in the joints of the top and creeps over the edge of a stone.
    if (moss > 0) for (let k = 0, m = Math.round(run * 5 * moss * (b.quality < 0.75 ? 0.5 : 1)); k < m; k++) { const s = random() * run, { at, n: q } = across(s), v = (random() - 0.5) * t * 0.62, y = head(s) + (cope === 'edge' ? 0.12 : cope === 'flat' ? 0.055 : -0.012), r = 0.03 + random() * 0.05; b.ellipsoid(green, [at[0] + q[0] * v, base + y, at[1] + q[1] * v], [r * (1 + random()), 0.022 + random() * 0.018, r], { segments: b.quality < 0.75 ? 14 : 8, from: 0.4 }); }
    if (fallen) for (let k = 0; k < Math.min(9, run * 1.4); k++) { const s = random() * run, side = random() < 0.5 ? 1 : -1, { at, n: q } = across(s), off = t * 0.6 + 0.1 + random() * 0.35, w = 0.08 + random() * 0.09; b.place([at[0] + q[0] * side * off, base - 0.03, at[1] + q[1] * side * off], random() * 360, () => b.box(stones(), [-w, 0, -w * 0.7], [w, 0.09 + random() * 0.05, w * 0.7], { ...LOOSE, bevel: 0.02 }), { roll: (random() - 0.5) * 20 }); }
    const parts = Math.max(1, Math.ceil(run / 0.8)); for (let k = 0; k < parts; k++) { const p = along(line, Math.max(1e-4, run * k / parts)).at, q = along(line, Math.min(run - 1e-4, run * (k + 1) / parts)).at; b.collider([Math.min(p[0], q[0]) - t * 0.4, base, Math.min(p[1], q[1]) - t * 0.4], [Math.max(p[0], q[0]) + t * 0.4, base + h, Math.max(p[1], q[1]) + t * 0.4]); b.place([p[0], base, p[1]], alongLine(p, q), () => b.occluder([0, 0, -t * 0.36], [gap(p, q), h * 0.86, t * 0.36])); }
    g.take('wall', ribbon(line, t * 1.2), i);
  };
  if (lying) g.over(build); else build();
}
