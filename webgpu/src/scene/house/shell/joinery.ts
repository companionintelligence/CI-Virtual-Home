import type { Brush, Face, MeshBuilder, Surface, Vec2, Vec3, Zone } from '../../geometry/MeshBuilder';
import type { House } from '../context';
import { blend, framing, woodFinish } from '../surfaces';
import type { StyleKey } from '../types';

/** Joinery shared by windows and doors. Local frames have +X to the right, +Y up and +Z toward the viewer; loops run counter-clockwise. */

/** The top edge of a hole: level, or an arc between its sides. */
export interface Head { rise: number; /** Its height at x, measured from the middle. */ at(x: number): number; /** The same edge, `by` further in. */ inset(by: number): Head; /** The circle an arc is part of, its center at x = 0. */ circle?: { y: number; radius: number } }
const level = (h: number): Head => ({ rise: 0, at: () => h, inset: (by) => level(h - by) });
const arc = (y: number, radius: number, rise: number): Head => ({ rise, at: (x) => y + Math.sqrt(Math.max(0, radius * radius - x * x)), inset: (by) => arc(y, radius - by, rise), circle: { y, radius } });
/** A head of the given rise over a hole `w` wide and `h` high; no rise makes it level. */
export const headOf = (w: number, h: number, rise: number): Head => { if (rise <= 0) return level(h); const r = (w * w / 4 + rise * rise) / (2 * rise); return arc(h - r, r, rise); };

/** Points along a head from x0 to x1, ends included. Unless told how many, chords stay within two millimetres of an arc. */
export function headPoints(b: MeshBuilder, { circle, at }: Head, x0: number, x1: number, segments?: number): Vec2[] {
  if (!circle) return [[x0, at(x0)], [x1, at(x1)]];
  const { y, radius } = circle, turn = (x: number): number => Math.asin(Math.max(-1, Math.min(1, x / radius))), from = turn(x0), sweep = turn(x1) - from, n = b.segments(segments ?? Math.ceil(Math.abs(sweep) / Math.sqrt(0.016 / radius)), 4);
  return Array.from({ length: n + 1 }, (_, i): Vec2 => { const a = from + sweep * i / n; return i === 0 ? [x0, at(x0)] : i === n ? [x1, at(x1)] : [radius * Math.sin(a), y + radius * Math.cos(a)]; });
}
/** The outline of a hole or a light in it, from y0 up to the head. */
export const loopUnder = (b: MeshBuilder, head: Head, x0: number, x1: number, y0: number, segments?: number): Vec2[] => [[x0, y0], [x1, y0], ...headPoints(b, head, x1, x0, segments)];

/** A frame along a loop: `width` in from it, between two depths, seen from +Z or from behind. Its side against the wall is hidden. `open` leaves out the loop's first stretch, for frames without a sill; they and slim ones take light between their corners too, which may see next to none, and clear of hinges. */
export function rim(b: MeshBuilder, brush: Brush, loop: readonly Vec2[], width: number, z0: number, z1: number, side: 'front' | 'back', { open = false, edge = 0.004 }: { open?: boolean; edge?: number } = {}): void {
  const profile: Vec2[] = side === 'front' ? [[-width, z0], [-width, z1 - edge], [-width + edge, z1], [0, z1]] : [[0, z0], [-width + edge, z0], [-width, z0 + edge], [-width, z1]], corners = open ? [...loop.slice(1), loop[0]!] : loop;
  const path = corners.flatMap((p, i): Vec3[] => {
    const q = corners[i + 1] ?? (open ? p : corners[0]!), here: Vec3 = [p[0], p[1], 0];
    return (open || width < 0.03) && Math.hypot(q[0] - p[0], q[1] - p[1]) > 0.5 ? [here, [p[0] + (q[0] - p[0]) * 0.6, p[1] + (q[1] - p[1]) * 0.6, 0]] : [here];
  });
  b.sweep(brush, profile, path, { closed: !open, up: [0, 0, 1], caps: false });
}
/** The path of a strip at the foot of an opening, `half` to either side of its middle. Light is taken at a sweep's corners, and the ends of this one may lie under a frame: it gets more between them. */
export const footing = (half: number): Vec3[] => [-half, -half * 0.7, half * 0.7, half].map((x): Vec3 => [x, 0, 0]);
/** A bar on one side of a pane; its ends and back are hidden. */
export function bar(b: MeshBuilder, brush: Brush, min: Vec3, max: Vec3, side: 'front' | 'back', upright: boolean): void {
  const hidden: Face[] = upright ? ['T', 'B'] : ['E', 'W'];
  if (max[0] - min[0] > 1e-3 && max[1] - min[1] > 1e-3) b.box(brush, min, max, { skip: [...hidden, side === 'front' ? 'N' : 'S'], occlude: false, bake: false, upright });
}
/** A plain part too small to shade its surroundings. */
export const part = (b: MeshBuilder, brush: Brush, min: Vec3, max: Vec3, { skip = [], bevel = 0, upright = false }: { skip?: readonly Face[]; bevel?: number; upright?: boolean } = {}): void => { b.box(brush, min, max, { skip, bevel, upright, occlude: false, bake: false }); };

export type Box2 = readonly [x0: number, y0: number, x1: number, y1: number];
const at = (z: number) => ([x0, y0, x1, y1]: Box2): Vec3[] => [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]];
const shrink = ([x0, y0, x1, y1]: Box2, by: number): Box2 => [x0 + by, y0 + by, x1 - by, y1 - by];
/** The circle in a square, seen from +Z. */
const circleIn = (b: MeshBuilder, [x0, y0, x1, y1]: Box2, z: number): Vec3[] => { const n = b.segments(28, 14), r = (x1 - x0) / 2; return Array.from({ length: n }, (_, i): Vec3 => { const a = i / n * 2 * Math.PI; return [(x0 + x1) / 2 + r * Math.cos(a), (y0 + y1) / 2 + r * Math.sin(a), z]; }); };
/** Four slopes between a rectangle at one depth and a smaller one at another, seen from +Z. */
export function slopes(b: MeshBuilder, brush: Brush, box: Box2, z0: number, inset: number, z1: number): void {
  const o = at(z0)(box), i = at(z1)(shrink(box, inset));
  for (let k = 0; k < 4; k++) b.polygon(brush, [o[k]!, o[(k + 1) % 4]!, i[(k + 1) % 4]!, i[k]!], { bake: false });
}

/** `rose` is for round windows, which divide themselves. */
export type Grid = 'none' | 'rose' | '2x2' | '2x1' | '2x4' | 'vertical' | 'prairie';
/** Where muntins cross a light: distances from its left and bottom edges. */
export function muntins(grid: Grid, w: number, h: number): { xs: number[]; ys: number[] } {
  const even = (size: number, n: number): number[] => Array.from({ length: Math.max(0, n - 1) }, (_, i) => size * (i + 1) / n);
  if (grid === '2x2' || grid === '2x1') return { xs: even(w, w < 0.34 ? 1 : 2), ys: even(h, h < 0.4 || grid === '2x1' ? 1 : 2) };
  if (grid === '2x4') return { xs: even(w, w < 0.34 ? 1 : 2), ys: even(h, 4) };
  if (grid === 'vertical') return { xs: even(w, Math.max(2, Math.round(w / 0.3))), ys: [] };
  if (grid === 'prairie') return { xs: [0.13, w - 0.13], ys: [0.13, h - 0.13] };
  return { xs: [], ys: [] };
}

/** A panel or a pane in a door leaf. */
export interface Field { box: Box2; glass?: { grid: Grid; frosted?: boolean }; /** Its middle stands forward again. */ raised?: boolean; /** Upright boards instead of a panel. */ boards?: boolean; /** A round light in a brass ring, as wide as the box. */ round?: true }
export interface LeafLook { fields: Field[]; wood: Surface; /** Joints between boards across the whole face. */ lines?: { upright: boolean; every: number }; /** The color of the felt it is padded with. */ padded?: string }

/** Felt over wadding on one face of a leaf, held in lozenges by brass studs, with a row of them along its edge. */
export function padding(b: MeshBuilder, felt: Brush, brass: Brush, w: number, h: number, t: number): void {
  const m = 0.035, columns = Math.max(2, Math.round((w - 2 * m) / 0.22)), rows = Math.round((h - 2 * m) / 0.27), dx = (w - 2 * m) / columns, dy = (h - 2 * m) / rows, stud = (x: number, y: number, z: number, r: number): void => { b.place([x, y, z], 0, () => b.lathe(brass, [0, 0, 0], [[r, 0], [r * 0.72, r * 0.5], [0, r * 0.68]], 7), { pitch: 90 }); };
  b.box(felt, [0.006, 0.006, t], [w - 0.006, h - 0.006, t + 0.009], { bevel: 0.006, bake: false, occlude: false, skip: ['N'] });
  const cushion = (corners: readonly (readonly [number, number])[]): void => {
    const n = corners.length, cx = corners.reduce((s, [x]) => s + x, 0) / n, cy = corners.reduce((s, [, y]) => s + y, 0) / n, rim = corners.flatMap(([x, y], i) => { const [x1, y1] = corners[(i + 1) % n]!; return [[x, y], [(x + x1) / 2, (y + y1) / 2]] as const; }), k = rim.length, ring = (r: number, z: number): Vec3[] => rim.map(([x, y]): Vec3 => [cx + (x - cx) * r, cy + (y - cy) * r, z]);
    b.mesh(felt, [...ring(1, t + 0.0085), ...ring(0.62, t + 0.0195), [cx, cy, t + 0.023]], Array.from({ length: k }, (_, i): [number, number, number][] => { const j = (i + 1) % k; return [[i, j, k + j], [i, k + j, k + i], [k + i, k + j, 2 * k]]; }).flat(), 75, { bake: false });
  };
  const inside = ([x, y]: readonly [number, number]): readonly [number, number] => [Math.min(w - m, Math.max(m, x)), Math.min(h - m, Math.max(m, y))];
  for (let j = 0; j <= 2 * rows; j++) for (let i = 0; i <= 2 * columns; i++) {
    if ((i + j) % 2 === 0) continue;
    // Lozenges stand on every other point of the grid; those at the edge are cut in half.
    const x = m + i * dx / 2, y = m + j * dy / 2, own = ([[0, -dy / 2], [dx / 2, 0], [0, dy / 2], [-dx / 2, 0]] as const).map(([a, c]) => inside([x + a, y + c])), all = own.filter(([a, c], q) => { const [a1, c1] = own[(q + 3) % 4]!; return Math.abs(a - a1) + Math.abs(c - c1) > 1e-6; });
    if (all.length > 2) cushion(all);
  }
  for (let j = 0; j <= 2 * rows; j++) for (let i = 0; i <= 2 * columns; i++) if ((i + j) % 2 === 0) stud(m + i * dx / 2, m + j * dy / 2, t + 0.009, 0.0085);
  for (const [x0, y0, x1, y1] of [[0.017, 0.017, w - 0.017, 0.017], [0.017, h - 0.017, w - 0.017, h - 0.017], [0.017, 0.017, 0.017, h - 0.017], [w - 0.017, 0.017, w - 0.017, h - 0.017]] as const) { const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 0.1); for (let i = 0; i < n; i++) stud(x0 + (x1 - x0) * (i + 0.5) / n, y0 + (y1 - y0) * (i + 0.5) / n, t + 0.009, 0.006); }
}

/** The largest circle in a box, at depth `z`. */
/** The brass ring of a round light on one face of a leaf at depth `t`: a flange with eight nuts, and its inner side back to the glass. */
function porthole(b: MeshBuilder, [x0, y0, x1, y1]: Box2, t: number, zone: Zone): void {
  const r = (x1 - x0) / 2, brass = b.batch(zone, { finish: 'brass', color: '#a98a4e' });
  b.place([(x0 + x1) / 2, (y0 + y1) / 2, t], 0, () => {
    b.lathe(brass, [0, 0, 0], [[r * 1.2, 0], [r * 1.19, 0.008], [r * 1.01, 0.011], [r * 0.95, -t + 0.004]], 24);
    for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * Math.PI * 2; b.lathe(brass, [Math.cos(a) * r * 1.1, 0.009, Math.sin(a) * r * 1.1], [[r * 0.05, 0], [r * 0.045, 0.006], [0, 0.007]], 4); }
  }, { pitch: 90 });
}

/** A door leaf from its hinge at x = 0 to `w`, centered on z = 0. Its two faces may lie in different zones. */
export function leaf(b: MeshBuilder, front: Brush, back: Brush, glass: Brush, frosted: Brush, w: number, h: number, { fields, lines }: LeafLook, thick = 0.044): void {
  const t = thick / 2, grain = { upright: true };
  const side = (brush: Brush, mirrored: boolean): void => {
    const own = mirrored ? fields.map((f): Field => ({ ...f, box: [w - f.box[2], f.box[1], w - f.box[0], f.box[3]] })) : fields;
    b.polygon(brush, at(t)([0, 0, w, h]), { ...grain, holes: own.map((f) => (f.round ? circleIn(b, f.box, t) : at(t)(f.box))) });
    for (const { box, glass: pane, raised, boards, round } of own) {
      if (round) { porthole(b, box, t, brush.batch.zone); continue; }
      if (pane) {
        const inner = shrink(box, 0.012), m = 0.011, { xs, ys } = muntins(pane.grid, inner[2] - inner[0], inner[3] - inner[1]);
        slopes(b, brush, box, t, 0.012, 0.004);
        for (const x of xs) bar(b, brush, [inner[0] + x - m, inner[1], 0.003], [inner[0] + x + m, inner[3], t - 0.006], 'front', true);
        for (const y of ys) bar(b, brush, [inner[0], inner[1] + y - m, 0.003], [inner[2], inner[1] + y + m, t - 0.007], 'front', false);
        continue;
      }
      const deep = t - 0.01, inner = shrink(box, 0.012), ring = shrink(inner, 0.028);
      slopes(b, brush, box, t, 0.012, deep);
      if (raised && ring[2] - ring[0] > 0.06 && ring[3] - ring[1] > 0.06) {
        b.polygon(brush, at(deep)(inner), { ...grain, bake: false, holes: [at(deep)(ring)] });
        slopes(b, brush, ring, deep, 0.024, t - 0.002);
        b.polygon(brush, at(t - 0.002)(shrink(ring, 0.024)), { ...grain, bake: false });
      } else b.polygon(brush, at(deep)(inner), { ...grain, bake: false });
      if (boards) { const n = Math.max(2, Math.round((inner[2] - inner[0]) / 0.11)); for (let i = 1; i < n; i++) groove(b, brush, inner[0] + (inner[2] - inner[0]) * i / n, inner[1], inner[3], deep, true); }
    }
    // A joint stops at a round pane.
    if (lines) for (let v = lines.every; v < (lines.upright ? w : h) - lines.every * 0.4; v += lines.every) {
      const eye = lines.upright ? own.find((f) => f.round && v > f.box[0] - 0.02 && v < f.box[2] + 0.02) : undefined;
      if (eye) { groove(b, brush, v, 0, eye.box[1], t, true); groove(b, brush, v, eye.box[3], h, t, true); } else groove(b, brush, v, 0, lines.upright ? h : w, t, lines.upright);
    }
  };
  side(front, false);
  b.place([w, 0, 0], 180, () => side(back, true));
  for (const [o, u, v] of [[[0, 0, -t], [0, 0, 2 * t], [0, h, 0]], [[w, 0, t], [0, 0, -2 * t], [0, h, 0]], [[0, h, t], [w, 0, 0], [0, 0, -2 * t]], [[0, 0, -t], [w, 0, 0], [0, 0, 2 * t]]] as const) b.quad(front, o, u, v, { bake: false });
  for (const { box: [x0, y0, x1, y1], glass: pane, round } of fields) if (pane && round) b.polygon(glass, circleIn(b, [x0, y0, x1, y1], 0), { bake: false }); else if (pane) b.quad(pane.frosted ? frosted : glass, [x0, y0, 0], [x1 - x0, 0, 0], [0, y1 - y0, 0], { bake: false });
}
/** A joint between boards: a dark line two and a half millimetres wide on a face at depth `z`. */
export function groove(b: MeshBuilder, brush: Brush, from: number, start: number, end: number, z: number, upright: boolean): void {
  const dark = b.batch(brush.batch.zone, { finish: 'rubber' }), wide = 0.0025;
  if (upright) b.quad(dark, [from - wide / 2, start, z + 6e-4], [wide, 0, 0], [0, end - start, 0], { bake: false }); else b.quad(dark, [start, from - wide / 2, z + 6e-4], [end - start, 0, 0], [0, wide, 0], { bake: false });
}

/** Builds parts that are not worth drawing from afar, in the finish of `brush`. */
export function small(b: MeshBuilder, { batch: { zone, finish, kind, castShadow }, tint, slot }: Brush, build: (brush: Brush) => void): void {
  const was = b.small;
  b.small = true;
  try { build({ batch: b.batch(zone, { finish }, kind, castShadow).batch, tint, slot }); } finally { b.small = was; }
}
/** Something turned, standing out of a face at z = 0: its outline as [radius, distance from the face]. */
const turned = (b: MeshBuilder, metal: Brush, outline: readonly Vec2[], segments: number): void => b.place([0, 0, 0], 0, () => b.lathe(metal, [0, 0, 0], outline, segments), { pitch: 90 });
/** A lever on a round rose, on a face at z = 0, pointing toward +X or -X. */
export const lever = (b: MeshBuilder, metal: Brush, way: 1 | -1): void => small(b, metal, (brush) => {
  turned(b, brush, [[0.026, 0], [0.025, 0.008], [0.008, 0.0095]], 12);
  b.tube(brush, [[0, 0, 0.008], [0, 0, 0.042], [way * 0.012, 0, 0.052], [way * 0.125, 0, 0.052]], 0.0085, { segments: 6 });
});
/** A round knob on a rose. */
export const knob = (b: MeshBuilder, metal: Brush): void => small(b, metal, (brush) => turned(b, brush, [[0.028, 0], [0.027, 0.006], [0.011, 0.009], [0.01, 0.031], [0.026, 0.04], [0.028, 0.054], [0, 0.066]], 11));
/** A knob as old houses have it, an egg rather than a ball, of china or paint or dull brass, on a rose with a rim that two screws hold. */
export const worn = (b: MeshBuilder, rose: Brush, grip: Brush): void => {
  small(b, rose, (brush) => { turned(b, brush, [[0.0265, 0], [0.0265, 0.003], [0.021, 0.0065], [0.013, 0.0075], [0.0115, 0.013], [0.0095, 0.015], [0.0095, 0.03]], 14); for (const s of [-1, 1]) b.place([s * 0.0205, 0, 0.004], 0, () => turned(b, brush, [[0.0032, 0], [0.003, 0.0032], [0, 0.0038]], 6)); });
  small(b, grip, (brush) => turned(b, brush, [[0.0105, 0.026], [0.014, 0.0275], [0.0235, 0.034], [0.028, 0.043], [0.0275, 0.05], [0.021, 0.0575], [0.011, 0.0615], [0, 0.0625]], 16));
};
/** The plate of a lock with its cylinder. */
export const lock = (b: MeshBuilder, metal: Brush): void => small(b, metal, (brush) => turned(b, brush, [[0.024, 0], [0.023, 0.008], [0.011, 0.0082], [0.0105, 0.014], [0, 0.014]], 10));
/** An upright bar handle from y0 to y1, standing off the face on two posts. */
export function pull(b: MeshBuilder, metal: Brush, y0: number, y1: number, radius = 0.012, out = 0.055): void {
  const post = Math.min(0.12, (y1 - y0) * 0.16);
  b.cylinder(metal, [0, y0, out], [0, y1, out], radius, { segments: 9, bevel: 0 });
  for (const y of [y0 + post, y1 - post]) b.cylinder(metal, [0, y, 0], [0, y, out], radius * 0.7, { segments: 6, caps: false });
}
/** The knuckles of three hinges, up the edge of a leaf of height `h`. */
export const hinges = (b: MeshBuilder, metal: Brush, h: number, z: number): void => small(b, metal, (brush) => { for (const y of [0.2, h / 2, h - 0.2]) b.cylinder(brush, [0, y - 0.045, z], [0, y + 0.045, z], 0.0065, { segments: 5, bevel: 0 }); });

/** Trim and doors as a style wants them. */
export interface TrimStyle {
  /** Height and thickness of the skirting, and how its top is shaped. */ base: { h: number; t: number; shape: Edge };
  /** Boards around doors; `head` puts a taller board and a cap over them. */ casing: { w: number; t: number; shape: Edge; head: boolean }; /** Whether windows get them too, with a stool and an apron. */ windows: boolean;
  /** Stained wood rather than paint. */ stained: boolean; handle: 'lever' | 'knob'; doors: 'flush' | 'six' | 'two' | 'plank' | 'shaker' | 'steel' | 'grooved';
}
export type Edge = 'square' | 'eased' | 'moulded' | 'cap';
export const TRIMS: Record<StyleKey, TrimStyle> = {
  modern: { base: { h: 0.09, t: 0.012, shape: 'square' }, casing: { w: 0.055, t: 0.012, shape: 'square', head: false }, windows: false, stained: false, handle: 'lever', doors: 'flush' },
  scandi: { base: { h: 0.08, t: 0.013, shape: 'eased' }, casing: { w: 0.06, t: 0.014, shape: 'eased', head: false }, windows: true, stained: false, handle: 'lever', doors: 'grooved' },
  'mid-century': { base: { h: 0.075, t: 0.013, shape: 'eased' }, casing: { w: 0.055, t: 0.014, shape: 'eased', head: false }, windows: true, stained: true, handle: 'knob', doors: 'flush' },
  industrial: { base: { h: 0.11, t: 0.012, shape: 'square' }, casing: { w: 0.045, t: 0.01, shape: 'square', head: false }, windows: false, stained: false, handle: 'lever', doors: 'steel' },
  mediterranean: { base: { h: 0.1, t: 0.014, shape: 'eased' }, casing: { w: 0.08, t: 0.02, shape: 'eased', head: false }, windows: false, stained: true, handle: 'lever', doors: 'plank' },
  tropical: { base: { h: 0.11, t: 0.015, shape: 'eased' }, casing: { w: 0.075, t: 0.016, shape: 'eased', head: false }, windows: true, stained: true, handle: 'lever', doors: 'grooved' },
  farmhouse: { base: { h: 0.15, t: 0.016, shape: 'cap' }, casing: { w: 0.095, t: 0.018, shape: 'square', head: true }, windows: true, stained: false, handle: 'knob', doors: 'shaker' },
  cottage: { base: { h: 0.16, t: 0.018, shape: 'moulded' }, casing: { w: 0.085, t: 0.02, shape: 'moulded', head: false }, windows: true, stained: false, handle: 'knob', doors: 'six' },
  craftsman: { base: { h: 0.15, t: 0.018, shape: 'cap' }, casing: { w: 0.11, t: 0.02, shape: 'square', head: true }, windows: true, stained: true, handle: 'knob', doors: 'two' },
};
const PLAIN: Pick<TrimStyle, 'base' | 'casing'> = { base: { h: 0.1, t: 0.014, shape: 'eased' }, casing: { w: 0.06, t: 0.014, shape: 'eased', head: false } };
export const trimOf = (house: House): TrimStyle => { const own = TRIMS[house.palette.style.key]; return house.spec.mouldings === 'plain' ? { ...own, ...PLAIN } : own; };
/** The paint or wood of skirtings, casings and window boards indoors. */
export function trimSurface(house: House): Surface {
  const { palette } = house, wood = palette.style.wood[0]!;
  if (house.spec.joinery) return framing(house.spec.joinery, false);
  return trimOf(house).stained ? { finish: woodFinish(wood), color: wood } : { finish: 'paintedWood', color: palette.style.key === 'industrial' ? '#4b4d50' : blend(palette.interior, '#ffffff', 0.62) };
}
/** The section of a casing board: x outward from its inner edge, y out of the wall, clockwise. */
export function casingProfile({ w, t, shape }: Pick<TrimStyle['casing'], 'w' | 't' | 'shape'>, from = 0): Vec2[] {
  const r = shape === 'square' ? 0.0015 : 0.004;
  if (shape !== 'moulded') return [[from, 0], [from, t - r], [from + r, t], [from + w - r, t], [from + w, t - r], [from + w, 0]];
  return [[from, 0], [from, t * 0.5], [from + w * 0.1, t * 0.66], [from + w * 0.2, t * 0.5], [from + w * 0.62, t * 0.6], [from + w * 0.76, t], [from + w - 0.004, t], [from + w, t - 0.004], [from + w, 0]];
}

/** Boards around an opening on a wall whose face is z = 0: up both sides from `down` under its bottom, and over its head. `half` is half its width, `lip` what they leave bare beside it. */
export function surround(b: MeshBuilder, brush: Brush, { casing: c }: Pick<TrimStyle, 'casing'>, head: Head, half: number, down = 0, lip = 0.005): void {
  const spring = head.at(half);
  if (c.head && head.rise === 0) {
    for (const side of [1, -1]) part(b, brush, [side > 0 ? half + lip : -half - lip - c.w, -down, 0], [side > 0 ? half + lip + c.w : -half - lip, spring + lip, c.t], { skip: ['N', 'T', 'B'], bevel: 0.0015, upright: true });
    const wide = half + lip + c.w + 0.012, y = spring + lip;
    part(b, brush, [-wide, y, 0], [wide, y + c.w * 1.25, c.t + 0.004], { skip: ['N'], bevel: 0.002 });
    part(b, brush, [-wide - 0.016, y + c.w * 1.25, 0], [wide + 0.016, y + c.w * 1.25 + 0.022, c.t + 0.022], { skip: ['N'], bevel: 0.003 });
    return;
  }
  const over = headPoints(b, head, half, -half).map(([u, v]): Vec3 => [u, v, 0]);
  b.sweep(brush, casingProfile(c, lip), [[half, -down, 0], ...over, [-half, -down, 0]], { up: [0, 0, 1], caps: false });
}
