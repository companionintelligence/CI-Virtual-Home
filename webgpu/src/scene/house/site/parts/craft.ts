import type { Brush, MeshBuilder, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { Boat } from '../../parts';
import { blend, woodFinish } from '../../surfaces';
import { DRAUGHT, rowboat } from '../boat';
import type { Entry, Garden } from '../garden';
import { clamp, mix, slab } from '../shapes';
import { boarded, LOOSE } from './kit';

/** Rubber, rope and zinc that all things around the water share. */
export const RUBBER = { finish: 'plastic', color: '#26272a' } as const, HEMP = { finish: 'linen', color: '#b7a27a' } as const, ZINC = { finish: 'zinc', color: '#9ba1a3' } as const, IRON = { finish: 'blackMetal', color: '#3b3d3e' } as const;

/** A tyre that stands on its tread, its axle along z: walls that bulge, a tread with a groove, open in the middle. */
export function tyre(b: MeshBuilder, rubber: Brush, [x, y, z]: Vec3, r: number, wide: number, fine = 22): void {
  const h = wide / 2;
  b.place([x, y, z], 0, () => b.lathe(rubber, [0, 0, 0], [[r * 0.62, -h * 0.72], [r * 0.66, -h * 0.86], [r * 0.82, -h], [r * 0.95, -h * 0.82], [r, -h * 0.5], [r, -h * 0.08], [r * 0.975, 0], [r, h * 0.08], [r, h * 0.5], [r * 0.95, h * 0.82], [r * 0.82, h], [r * 0.66, h * 0.86], [r * 0.62, h * 0.72], [r * 0.7, 0], [r * 0.62, -h * 0.72]], b.segments(fine, 12)), { pitch: 90 });
}
/** A rope that hangs slack between two places, given in the same measure as the call. */
export function rope(b: MeshBuilder, brush: Brush, from: Vec3, to: Vec3, slack: number, r = 0.011): void {
  b.tube(brush, Array.from({ length: 10 }, (_, k): Vec3 => { const t = k / 9; return [mix(from[0], to[0], t), mix(from[1], to[1], t) - slack * 4 * t * (1 - t), mix(from[2], to[2], t)]; }), r, { segments: 5 });
}
/** A few turns of it laid down flat. */
export function coil(b: MeshBuilder, brush: Brush, [x, y, z]: Vec3, r: number, turns = 4, thick = 0.011): void {
  const n = Math.round(turns * 14);
  b.tube(brush, Array.from({ length: n + 1 }, (_, k): Vec3 => { const a = k / 14 * 2 * Math.PI, q = r * mix(1, 0.5, k / n) + 0.006 * Math.sin(k * 1.7); return [x + Math.cos(a) * q, y + thick + 0.012 * (k / n) + 0.004 * Math.sin(k * 2.3), z + Math.sin(a) * q]; }), thick, { segments: 5 });
}

/** A boathook: an ash pole with a spike and a hook of iron at its end. It lies from one place to another, the iron at the second. */
function boathook(b: MeshBuilder, zone: string, from: Vec3, to: Vec3): void {
  const ash = b.batch(zone, { finish: 'pine', color: '#c09a63' }), iron = b.batch(zone, IRON);
  b.along(from, to, (long) => {
    b.cylinder(ash, [0, 0, 0], [0, long - 0.09, 0], 0.017, { segments: 9, bevel: 0.004 });
    b.cylinder(iron, [0, long - 0.2, 0], [0, long - 0.06, 0], 0.021, { top: 0.014, segments: 9 });
    b.tube(iron, [[0, long - 0.08, 0], [0, long - 0.01, 0], [0, long + 0.05, 0]], 0.009, { segments: 6, taper: (t) => 1.2 - 0.9 * t });
    b.tube(iron, [[0, long - 0.07, 0], [0.03, long - 0.03, 0], [0.062, long - 0.045, 0], [0.066, long - 0.09, 0], [0.056, long - 0.115, 0]], 0.0075, { segments: 6, smooth: 2, taper: (t) => 1.1 - 0.5 * t });
  });
}
/** A bailer cut from a tin, with a wooden grip. */
function bailer(b: MeshBuilder, zone: string, at: Vec3): void {
  const tin = b.batch(zone, { finish: 'zinc', color: '#a5a7a4' }), wood = b.batch(zone, { finish: 'pine', color: '#a9804e' });
  b.place(at, 24, () => {
    b.lathe(tin, [0, 0, 0], [[0, 0.002], [0.07, 0.002], [0.074, 0.006], [0.078, 0.11], [0.08, 0.112], [0.078, 0.114], [0.073, 0.11], [0.069, 0.008], [0, 0.007]], b.segments(16, 9));
    b.cylinder(wood, [0.074, 0.08, 0], [0.19, 0.1, 0], 0.012, { segments: 8 });
  });
}

/** Lines of a flat work boat: `t` runs from the stern to the bow, both of which are cut off square and rise out of the water. */
const flatLines = (l: number, w: number): { wide(t: number): number; keel(t: number): number; x(t: number, up: number): number; top: number } => ({
  wide: (t) => w / 2 * (t > 0.72 ? 1 - 0.2 * Math.pow((t - 0.72) / 0.28, 2) : 1), keel: (t) => -0.16 + 0.34 * Math.pow(clamp((t - 0.74) / 0.26), 1.6) + 0.2 * Math.pow(clamp((0.12 - t) / 0.12), 1.5), x: (t) => (t - 0.5) * l, top: 0.42,
});
/** A flat boat of sheet metal or tarred boards for work on the water: an open floor, two benches, and over its bow a roller with a hand winch behind it. */
function flatboat(b: MeshBuilder, zone: string, { l, w, color, inside, winch, oars }: { l: number; w: number; color: string; inside: string; winch: boolean; oars: boolean }): void {
  const { wide, keel, x, top } = flatLines(l, w), metal = !woodFinish(color) || !['pine', 'oak', 'walnut', 'cherry', 'whiteOak'].includes(woodFinish(color)), hull = b.batch(zone, metal ? { finish: 'brushedSteel', color } : boarded(color)), inner = b.batch(zone, { finish: 'paintedWood', color: inside }), board = b.batch(zone, { finish: 'decking', color: '#9c8462' }), rub = b.batch(zone, { finish: woodFinish('#6d5a43'), color: '#6d5a43' }), iron = b.batch(zone, IRON), zinc = b.batch(zone, ZINC);
  const n = b.segments(16, 9), low = 0.035;
  for (const s of [1, -1]) {
    b.grid(hull, n, 1, (u, v): Vec3 => { const t = s > 0 ? u : 1 - u; return [x(t, v), mix(keel(t), top, v), s * (wide(t) - (1 - v) * 0.06)]; });
    b.grid(inner, n, 1, (u, v): Vec3 => { const t = mix(0.012, 0.988, s > 0 ? 1 - u : u), y = mix(Math.max(low - 0.02, keel(t) + 0.02), top, v); return [x(t, v), y, s * (wide(t) - 0.03 - (top - y) / (top + 0.16) * 0.06)]; });
    // A rubbing strake of oak outside, and a rim over the edge of the sheet.
    b.sweep(rub, s > 0 ? [[-0.036, -0.035], [0.03, -0.035], [0.03, 0.022], [-0.036, 0.022]] : [[-0.03, -0.035], [0.036, -0.035], [0.036, 0.022], [-0.03, 0.022]], Array.from({ length: n + 1 }, (_, k): Vec3 => [x(k / n, 1), top, s * wide(k / n)]));
    for (const t of [0.14, 0.27, 0.4, 0.53, 0.66, 0.79]) b.box(zinc, [x(t, 0) - 0.018, Math.max(low, keel(t) + 0.02), s * (wide(t) - 0.06) - 0.022], [x(t, 0) + 0.018, top - 0.04, s * (wide(t) - 0.06) + 0.022], LOOSE);
    b.box(iron, [x(0.42, 1) - 0.07, top + 0.02, s * wide(0.42) - 0.022], [x(0.42, 1) + 0.07, top + 0.04, s * wide(0.42) + 0.022], { ...LOOSE, bevel: 0.004 });
    b.tube(iron, [[-0.034, 0.12], [-0.036, 0.07], [-0.02, 0.045], [0.02, 0.045], [0.036, 0.07], [0.034, 0.12]].map(([dx, dy]): Vec3 => [x(0.42, 1) + dx!, top + dy!, s * wide(0.42)]), 0.007, { segments: 5, smooth: 2 });
  }
  b.grid(hull, n, 1, (u, v): Vec3 => { const t = 1 - u; return [x(t, 0), keel(t), mix(wide(t) - 0.06, -wide(t) + 0.06, v)]; });
  for (const [t, s] of [[0, -1], [1, 1]] as const) {
    const o = wide(t), y = keel(t), px = x(t, 0), face: Vec3[] = [[px, y, o - 0.06], [px, y, -o + 0.06], [px, top, -o], [px, top, o]], back = face.map(([, v, z]): Vec3 => [px - s * 0.035, v, z]);
    b.polygon(hull, s > 0 ? face : [...face].reverse()); b.polygon(inner, s > 0 ? back.reverse() : back);
    b.box(rub, [px - 0.045, top - 0.035, -o - 0.03], [px + 0.045, top + 0.024, o + 0.03], { bevel: 0.006 });
  }
  // The bottom shows between slats, always a little wet.
  b.grid(b.batch(zone, { finish: 'paintedWood', color: blend(inside, '#23282a', 0.4) }), n, 1, (u, v): Vec3 => { const t = mix(0.03, 0.97, u); return [x(t, 0), Math.max(0.012, keel(t) + 0.022), mix(wide(t) - 0.07, -wide(t) + 0.07, v)]; });
  // Slats over the wet bottom, a locker across the stern, a bench amidships.
  const slats = 9;
  for (let k = 0; k < slats; k++) { const z = mix(-w / 2 + 0.14, w / 2 - 0.14, k / (slats - 1)); b.box(board, [x(0.1, 0), low - 0.02, z - 0.05], [x(0.8, 0), low, z + 0.05], { ...LOOSE, bevel: 0.004 }); }
  for (const t of [0.2, 0.45, 0.7]) b.box(board, [x(t, 0) - 0.03, low, -w / 2 + 0.12], [x(t, 0) + 0.03, low + 0.012, w / 2 - 0.12], LOOSE);
  b.box(inner, [x(0.02, 0), low - 0.05, -wide(0) + 0.07], [x(0.13, 0), top - 0.1, wide(0) - 0.07], { bevel: 0.008 }); b.box(board, [x(0.018, 0), top - 0.1, -wide(0) + 0.06], [x(0.135, 0), top - 0.075, wide(0) - 0.06], { bevel: 0.006 });
  b.box(board, [x(0.5, 0) - 0.13, top - 0.13, -w / 2 + 0.05], [x(0.5, 0) + 0.13, top - 0.1, w / 2 - 0.05], { bevel: 0.006 }); for (const s of [-1, 1]) b.box(zinc, [x(0.5, 0) - 0.02, low, s * w * 0.28 - 0.02], [x(0.5, 0) + 0.02, top - 0.13, s * w * 0.28 + 0.02], LOOSE);
  b.box(board, [x(0.84, 0), top - 0.05, -wide(0.9) + 0.045], [x(0.985, 0), top - 0.02, wide(0.9) - 0.045], { bevel: 0.006 });
  if (winch) {
    // Two cheeks with a drum of wire between them, a large wheel driven by a small one, and a crank on each side with a grip worn pale.
    const c = x(0.72, 0), y = top + 0.2, wire = b.batch(zone, { finish: 'steel', color: '#8b8f90' }), green = b.batch(zone, { finish: 'gloss', color: '#3f5b4c' }), grip = b.batch(zone, { finish: 'pine', color: '#c39a62' });
    b.box(rub, [c - 0.24, top - 0.02, -w / 2 + 0.04], [c - 0.14, top + 0.05, w / 2 - 0.04], { bevel: 0.006 }); b.box(rub, [c + 0.14, top - 0.02, -w / 2 + 0.05], [c + 0.24, top + 0.05, w / 2 - 0.05], { bevel: 0.006 });
    for (const s of [-1, 1]) {
      const cheek: Vec2[] = [[c - 0.22, top + 0.05], [c + 0.22, top + 0.05], [c + 0.07, y + 0.08], [c - 0.07, y + 0.08]], z = s * 0.2, at = (o: number): Vec3[] => cheek.map(([px, py]): Vec3 => [px, py, z + o]);
      b.polygon(green, at(0.012)); b.polygon(green, at(-0.012).reverse());
      cheek.forEach((p, k) => { const q = cheek[(k + 1) % 4]!; b.polygon(green, [[p[0], p[1], z + 0.012], [p[0], p[1], z - 0.012], [q[0], q[1], z - 0.012], [q[0], q[1], z + 0.012]], { bake: false }); });
      b.tube(iron, [[c, y, s * 0.21], [c, y, s * 0.3], [c + 0.16 * s, y + 0.19, s * 0.3]], 0.012, { segments: 7 });
      b.cylinder(grip, [c + 0.16 * s, y + 0.19, s * 0.295], [c + 0.16 * s, y + 0.19, s * 0.42], 0.017, { segments: 9 });
    }
    b.cylinder(iron, [c, y, -0.24], [c, y, 0.24], 0.016, { segments: 8 });
    b.cylinder(wire, [c, y, -0.13], [c, y, 0.15], 0.07, { segments: b.segments(16, 9) });
    for (let k = 0; k < 9; k++) b.cylinder(wire, [c, y, -0.12 + k * 0.03], [c, y, -0.098 + k * 0.03], 0.0745, { segments: b.segments(16, 9), bevel: 0.006 });
    for (const [z, r] of [[-0.14, 0.11], [0.16, 0.11], [0.178, 0.135]] as const) b.cylinder(green, [c, y, z - 0.006], [c, y, z + 0.006], r, { segments: b.segments(24, 12), bevel: 0.002 });
    for (let k = 0, m = 26; k < m; k++) { const a = k / m * 2 * Math.PI; b.place([c + Math.cos(a) * 0.138, y + Math.sin(a) * 0.138, 0.178], 0, () => b.box(green, [-0.006, -0.006, -0.006], [0.006, 0.006, 0.006], LOOSE), { roll: a * 180 / Math.PI }); }
    // The wire runs over a roller at the bow and down to a weight that is wound up under it.
    const px = x(1, 1) + 0.13, py = top + 0.16;
    for (const s of [-1, 1]) b.sweep(iron, [[-0.02, -0.006], [0.02, -0.006], [0.02, 0.006], [-0.02, 0.006]], [[x(0.9, 1), top + 0.02, s * 0.07], [x(1, 1) + 0.02, top + 0.03, s * 0.07], [px + 0.04, py + 0.02, s * 0.07]]);
    b.cylinder(zinc, [px, py, -0.075], [px, py, 0.075], 0.042, { segments: b.segments(14, 8) });
    b.tube(wire, [[c, y + 0.074, 0.01], [px, py + 0.045, 0]], 0.0045, { segments: 5, caps: false }); b.tube(wire, [[px + 0.044, py, 0], [px + 0.044, 0.29, 0]], 0.0045, { segments: 5, caps: false });
    b.lathe(b.batch(zone, { finish: 'blackMetal', color: '#55565a' }), [px + 0.044, 0.06, 0], [[0, 0], [0.05, 0.005], [0.064, 0.03], [0.05, 0.14], [0.02, 0.2], [0.012, 0.235], [0, 0.236]], b.segments(12, 7));
  }
  if (oars) for (const s of [1, -1]) {
    const pale = b.batch(zone, { finish: 'pine', color: '#b9935c' }), y = top - 0.085, a: Vec3 = [x(0.14, 0), y, s * w * 0.3], c: Vec3 = [x(0.68, 0), y + 0.01, s * w * 0.22];
    b.tube(pale, [a, c], 0.018, { segments: 7 }); b.along(a, [a[0] - 0.44, a[1] - 0.004, a[2] + s * 0.02], (long) => b.box(pale, [-0.062, -0.05, -0.006], [0.062, long, 0.006], { bevel: 0.004 }));
  }
  b.collider([-l / 2, 0, -w / 2], [l / 2, top, w / 2]);
}

/** A road trailer of zinc for a boat of that length: a frame that runs together at the coupling, rollers under the keel, two wheels in mudguards, a small wheel in front and a board with lamps behind. `y` 0 is the ground. */
function trailer(b: MeshBuilder, zone: string, l: number, w: number, bed: number): void {
  const zinc = b.batch(zone, ZINC), rubber = b.batch(zone, RUBBER), black = b.batch(zone, IRON), red = b.batch(zone, { finish: 'plastic', color: '#a32a22' }), hub = b.batch(zone, { finish: 'gloss', color: '#d5d3cb' }), y = bed - 0.17, half = w * 0.42, front = l / 2 + 0.75, back = -l * 0.42, axle = -l * 0.12, r = 0.26;
  const profile: Vec2[] = [[-0.022, -0.04], [0.022, -0.04], [0.022, 0.04], [-0.022, 0.04]];
  for (const s of [-1, 1]) {
    b.sweep(zinc, profile, [[back, y, s * half], [l * 0.18, y, s * half], [front - 0.25, y, s * 0.045]]);
    tyre(b, rubber, [axle, r, s * (half + 0.24)], r, 0.15);
    b.cylinder(hub, [axle, r, s * (half + 0.24) - 0.055], [axle, r, s * (half + 0.24) + 0.055], r * 0.63, { segments: b.segments(18, 10), bevel: 0.012 });
    b.cylinder(black, [axle, r, s * (half + 0.24) - 0.064], [axle, r, s * (half + 0.24) + 0.064], 0.036, { segments: 9 });
    b.grid(black, 10, 1, (u, v): Vec3 => { const a = Math.PI * (s > 0 ? 1 - u : u) * 0.94 + 0.09; return [axle + Math.cos(a) * (r + 0.07), r + Math.sin(a) * (r + 0.07), s * (half + 0.24) + (v - 0.5) * 0.2 * s]; });
    b.grid(black, 10, 1, (u, v): Vec3 => { const a = Math.PI * (s > 0 ? u : 1 - u) * 0.94 + 0.09; return [axle + Math.cos(a) * (r + 0.064), r + Math.sin(a) * (r + 0.064), s * (half + 0.24) + (v - 0.5) * 0.2 * s]; });
    b.box(zinc, [axle - 0.02, y - 0.02, Math.min(s * half, s * (half + 0.12))], [axle + 0.02, r + 0.35, Math.max(s * half, s * (half + 0.12))], LOOSE);
    b.box(red, [back - 0.075, y - 0.02, s * (half + 0.1) - 0.09], [back - 0.05, y + 0.06, s * (half + 0.1) + 0.09], { ...LOOSE, bevel: 0.006 });
    // Padded arms that hold its bilge.
    for (const px of [back + 0.35, l * 0.12]) { b.tube(zinc, [[px, y, s * half * 0.8], [px, bed + 0.02, s * half * 0.94]], 0.016, { segments: 7 }); b.box(black, [px - 0.16, bed + 0.01, s * half * 0.94 - 0.03], [px + 0.16, bed + 0.04, s * half * 0.94 + 0.03], { ...LOOSE, bevel: 0.008 }); }
  }
  b.box(black, [back - 0.05, y - 0.035, -half - 0.24], [back - 0.03, y + 0.075, half + 0.24], { ...LOOSE, bevel: 0.004 });
  b.box(b.batch(zone, { finish: 'gloss', color: '#d9d4c2' }), [back - 0.056, y - 0.02, -0.24], [back - 0.05, y + 0.07, 0.24], LOOSE);
  b.box(zinc, [axle - 0.028, r - 0.028, -half - 0.2], [axle + 0.028, r + 0.028, half + 0.2], LOOSE);
  for (const px of [back + 0.04, back + l * 0.27, l * 0.18]) { b.box(zinc, [px - 0.022, y - 0.035, -half], [px + 0.022, y + 0.035, half], LOOSE); b.lathe(black, [px, y + 0.035, 0], [[0.02, 0], [0.02, 0.03]], 8); b.place([px, bed - 0.045, 0], 0, () => b.lathe(rubber, [0, -0.09, 0], [[0, 0], [0.045, 0], [0.034, 0.09], [0.045, 0.18], [0, 0.18]], b.segments(12, 7)), { pitch: 90 }); }
  b.box(zinc, [l * 0.1, y - 0.03, -0.03], [front, y + 0.03, 0.03], LOOSE);
  b.box(black, [front - 0.05, y - 0.02, -0.035], [front + 0.17, y + 0.05, 0.035], { bevel: 0.012 }); b.tube(black, [[front - 0.02, y + 0.05, 0], [front + 0.06, y + 0.1, 0], [front + 0.15, y + 0.095, 0]], 0.012, { segments: 6 });
  // The post for the strap, and the jockey wheel it stands on while no car holds it.
  b.box(zinc, [l * 0.5 + 0.06, y, -0.025], [l * 0.5 + 0.11, bed + 0.42, 0.025], LOOSE); b.box(rubber, [l * 0.5 - 0.03, bed + 0.32, -0.06], [l * 0.5 + 0.06, bed + 0.4, 0.06], { ...LOOSE, bevel: 0.012 }); b.cylinder(black, [l * 0.5 + 0.085, bed + 0.24, -0.06], [l * 0.5 + 0.085, bed + 0.24, 0.06], 0.04, { segments: 10 });
  b.cylinder(zinc, [front - 0.3, 0.16, 0.09], [front - 0.3, y + 0.42, 0.09], 0.022, { segments: 9 }); b.tube(zinc, [[front - 0.3, y + 0.42, 0.09], [front - 0.3, y + 0.45, 0.09], [front - 0.17, y + 0.45, 0.09], [front - 0.17, y + 0.52, 0.09]], 0.008, { segments: 6 });
  tyre(b, rubber, [front - 0.3, 0.1, 0.09], 0.1, 0.06, 14); b.cylinder(zinc, [front - 0.3, 0.1, 0.04], [front - 0.3, 0.1, 0.14], 0.063, { segments: 10 });
  b.collider([back - 0.1, 0, -half - 0.32], [front + 0.15, bed, half + 0.32]);
}

/** A boat as one owns it: in the water, on baulks on the bank, turned over for the winter, or on its trailer. */
export function buildBoat(g: Garden, { item, i }: Entry, surface: number | null): void {
  const { b, house } = g, spec = item as unknown as Boat, { at, rot = 0, kind = 'rowing', lies = surface === null ? 'bank' : 'water', oars = lies !== 'over', hook = kind === 'flat', winch = kind === 'flat', color = kind === 'flat' ? '#8d9698' : '#4f6f8c', inside = kind === 'flat' ? '#8a8f8c' : color, seats = '#a98a62' } = spec, l = spec.l ?? (kind === 'flat' ? 5 : 3.8), w = spec.w ?? (kind === 'flat' ? 1.8 : 1.36);
  if (lies === 'water' && surface === null) { g.problem(`boat ${i} lies on no water`); return; }
  if (lies !== 'water' && surface !== null) { g.problem(`boat ${i} lies in the water and is told to lie on ${lies === 'trailer' ? 'its trailer' : 'the bank'}`); return; }
  if (l < 2.4 || l > (kind === 'flat' ? 8 : 5.2)) { g.problem(`boat ${i} is ${l} m long, ${kind === 'flat' ? 'a flat one can be 2.4 to 8' : 'a rowing boat can be 2.4 to 5.2'}`); return; }
  // One that lies in a room has the light of that room.
  const low = g.standAt(at[0], at[1], item.y), shed = house.levels.map((l) => (Math.abs(l.floor - low) < 0.3 ? house.roomAt(l.id, ...at) : null)).find((r) => r?.indoor);
  const zone = shed?.zone ?? house.yardAt(...at), a = rot * Math.PI / 180, on = (x: number, z: number): number => g.standAt(at[0] + x * Math.cos(a) + z * Math.sin(a), at[1] - x * Math.sin(a) + z * Math.cos(a), item.y), hemp = b.batch(zone, HEMP, 'surface', false), random = g.random(i, 'boat');
  const draw = (): void => { if (kind === 'flat') flatboat(b, zone, { l, w, color, inside, winch: winch && lies !== 'over', oars }); else rowboat(b, zone, { length: l, beam: w, color, inside, oars, bare: lies === 'over', seats: [-0.27, 0.03, 0.27].map((v) => ({ at: v * l, color: seats })), ...(spec.patch && { patch: spec.patch }) }); };
  /** What lies loose in it. */
  const loose = (): void => {
    const deck = kind === 'flat' ? 0.34 : 0.27;
    if (hook) boathook(b, zone, [-l * 0.36, deck + 0.02, -w * 0.12], [Math.min(l * 0.42, -l * 0.36 + 2.3), deck + 0.05, -w * 0.05]);
    if (spec.bailer) bailer(b, zone, [-l * 0.4, kind === 'flat' ? 0.34 : 0.03, w * 0.1]);
    coil(b, hemp, [l * 0.31, kind === 'flat' ? 0.4 : 0.05, 0], 0.13);
  };
  if (lies === 'water') { b.place([at[0], surface!, at[1]], rot, () => { draw(); loose(); }); g.take('object', slab(at, l, w, rot), i); return; }
  const front = on(l * 0.3, 0), back = on(-l * 0.3, 0), left = on(0, w * 0.4), right = on(0, -w * 0.4), climb = Math.atan2(front - back, l * 0.6) * 180 / Math.PI, lean = Math.atan2(right - left, w * 0.8) * 180 / Math.PI, y = (front + back) / 2;
  // What lies on a slope lies as the slope does: along it and across.
  b.place([at[0], y, at[1]], rot, () => {
    if (lies === 'trailer') { const bed = 0.52; trailer(b, zone, l, w, bed); b.place([0, bed + (kind === 'flat' ? 0.16 : DRAUGHT) + 0.005, 0], 0, () => { draw(); loose(); }); return; }
    const oak = b.batch(zone, { finish: woodFinish('#7b684f'), color: '#7b684f' });
    if (lies === 'over') {
      const rest = kind === 'flat' ? 0.44 : 0.36;
      for (const x of [-l * 0.33, l * 0.3]) b.box(oak, [x - 0.07, -0.06, -w * 0.62], [x + 0.07, 0.12, w * 0.62], { bevel: 0.012 });
      b.place([0, 0.12 + rest, 0], 0, draw, { pitch: 180, roll: kind === 'flat' ? 0 : 1.6 });
      return;
    }
    const sink = kind === 'flat' ? 0.16 : DRAUGHT;
    for (const x of [-l * 0.27, l * 0.17]) b.box(oak, [x - 0.06, -0.08, -w * 0.46], [x + 0.06, 0.09, w * 0.46], { bevel: 0.012 });
    // It never stands quite upright on them.
    b.place([0, 0.092 + sink, 0], 0, () => { draw(); loose(); }, { pitch: (random() - 0.5) * 1.6 });
    const bow = kind === 'flat' ? 0.4 : 0.36, peg: Vec3 = [l / 2 + 1.1, on(l / 2 + 1.1, 0.3) - y, 0.3];
    if (Math.abs(climb) < 14) { b.cylinder(oak, [peg[0], peg[1] - 0.2, peg[2]], [peg[0] + 0.03, peg[1] + 0.26, peg[2]], 0.025, { segments: 8 }); rope(b, hemp, [l / 2 + 0.02, bow + 0.1, 0], [peg[0] + 0.02, peg[1] + 0.12, peg[2]], 0.1); }
  }, { roll: climb, pitch: lean });
  g.take('object', slab(at, l + (lies === 'trailer' ? 1.6 : 0.2), w + 0.3, rot), i);
}

/** The color of the paint under a hull's waterline. */
export const boot = (color: string): string => blend(color, '#5e2a22', 0.72);
