import { cross, dot, scale, subtract, unit, type Brush, type MeshBuilder, type Vec3, type Zone } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { BEHIND, glaze, glazeSheet } from '../../../house/site/windows';
import { LOOSE, TAU, add, bar, clamp, limb, mirror, spread } from './shapes';

export type Line = readonly (readonly [z: number, value: number])[];
/** A smooth line through its points that never overshoots them; z falls from nose to tail. */
export function through(line: Line): (z: number) => number {
  const n = line.length, slope = line.slice(1).map(([z, v], i) => (v - line[i]![1]) / (z - line[i]![0])), m = line.map((_, i) => { const a = slope[i - 1], c = slope[i]; return a === undefined ? c! : c === undefined ? a : a * c <= 0 ? 0 : 2 * a * c / (a + c); });
  return (z) => { if (z >= line[0]![0]) return line[0]![1]; if (z <= line[n - 1]![0]) return line[n - 1]![1]; const i = line.findIndex(([q]) => q <= z) - 1, [z0, v0] = line[i]!, [z1, v1] = line[i + 1]!, h = z1 - z0, t = (z - z0) / h; return v0 * (1 + 2 * t) * Math.pow(1 - t, 2) + m[i]! * h * t * Math.pow(1 - t, 2) + v1 * t * t * (3 - 2 * t) + m[i + 1]! * h * t * t * (t - 1); };
}

export interface Style {
  length: number; width: number; axles: readonly [front: number, rear: number]; tyre: number; ground: number;
  /** Middle of the bonnet, windscreen, roof and tail, seen from the side. */ top: Line; belt: Line; /** Half the width at the belt. */ plan: Line; /** Half the width where glass meets roof. */ rail: Line;
  /** Where the windscreen starts and ends, then the rear window. */ screen: readonly [number, number]; back: readonly [number, number]; /** Side windows, from front to back, with the pillars between them. */ sides: readonly (readonly [number, number])[];
  /** Shut lines of the doors. */ doors: readonly number[]; handles: readonly number[];
}
const STYLES: readonly Style[] = [
  { // compact hatchback
    length: 4, width: 1.77, axles: [1.27, -1.27], tyre: 0.32, ground: 0.19,
    top: [[2, 0.64], [1.985, 0.715], [1.94, 0.775], [1.82, 0.83], [1.6, 0.88], [1.2, 0.945], [0.9, 0.985], [0.62, 1.155], [0.3, 1.345], [0.08, 1.43], [-0.2, 1.482], [-0.6, 1.5], [-1.05, 1.485], [-1.42, 1.435], [-1.62, 1.245], [-1.8, 1.02], [-1.86, 0.93], [-1.9, 0.76], [-1.93, 0.655], [-1.985, 0.635], [-2, 0.575]],
    belt: [[2, 0.55], [1.97, 0.63], [1.86, 0.71], [1.6, 0.795], [1.1, 0.875], [0.6, 0.912], [0, 0.935], [-0.8, 0.965], [-1.35, 1], [-1.7, 0.985], [-1.84, 0.88], [-1.91, 0.66], [-1.93, 0.63], [-1.985, 0.6], [-2, 0.52]],
    plan: [[2, 0.5], [1.98, 0.6], [1.92, 0.7], [1.78, 0.79], [1.5, 0.855], [1.15, 0.88], [0.4, 0.885], [-0.6, 0.885], [-1.25, 0.88], [-1.6, 0.85], [-1.83, 0.79], [-1.95, 0.72], [-2, 0.62]],
    rail: [[2, 0.44], [1.92, 0.62], [1.6, 0.74], [1.2, 0.765], [0.9, 0.765], [0.5, 0.69], [0.08, 0.605], [-0.6, 0.6], [-1.2, 0.585], [-1.42, 0.57], [-1.7, 0.62], [-1.88, 0.67], [-1.95, 0.68], [-2, 0.56]],
    screen: [0.86, 0.12], back: [-1.45, -1.76], sides: [[0.72, -0.27], [-0.34, -1.08], [-1.13, -1.42]], doors: [0.78, -0.305, -1.1], handles: [-0.12, -0.94],
  },
  { // estate
    length: 4.5, width: 1.81, axles: [1.36, -1.36], tyre: 0.325, ground: 0.175,
    top: [[2.25, 0.62], [2.235, 0.695], [2.18, 0.755], [2.04, 0.81], [1.8, 0.86], [1.35, 0.92], [0.98, 0.955], [0.66, 1.125], [0.3, 1.31], [0.02, 1.4], [-0.4, 1.448], [-0.9, 1.455], [-1.5, 1.425], [-1.83, 1.375], [-1.98, 1.19], [-2.09, 0.99], [-2.13, 0.89], [-2.16, 0.74], [-2.18, 0.645], [-2.235, 0.625], [-2.25, 0.56]],
    belt: [[2.25, 0.53], [2.22, 0.61], [2.09, 0.695], [1.75, 0.775], [1.2, 0.845], [0.6, 0.887], [-0.2, 0.91], [-1.2, 0.945], [-1.75, 0.965], [-1.98, 0.955], [-2.11, 0.86], [-2.165, 0.65], [-2.185, 0.62], [-2.235, 0.59], [-2.25, 0.51]],
    plan: [[2.25, 0.52], [2.23, 0.62], [2.16, 0.725], [2, 0.815], [1.7, 0.873], [1.25, 0.9], [0.4, 0.905], [-0.8, 0.905], [-1.4, 0.9], [-1.85, 0.87], [-2.08, 0.81], [-2.2, 0.74], [-2.25, 0.64]],
    rail: [[2.25, 0.46], [2.14, 0.66], [1.75, 0.76], [1.3, 0.78], [0.98, 0.78], [0.5, 0.69], [0.02, 0.61], [-0.8, 0.6], [-1.6, 0.58], [-1.83, 0.575], [-2.05, 0.65], [-2.16, 0.69], [-2.2, 0.7], [-2.25, 0.58]],
    screen: [0.94, 0.06], back: [-1.86, -2.07], sides: [[0.78, -0.33], [-0.4, -1.2], [-1.26, -1.8]], doors: [0.84, -0.365, -1.23], handles: [-0.18, -1.05],
  },
  { // small electric van
    length: 4.3, width: 1.82, axles: [1.42, -1.38], tyre: 0.325, ground: 0.2,
    top: [[2.15, 0.76], [2.135, 0.86], [2.08, 0.94], [1.93, 1.01], [1.65, 1.09], [1.42, 1.17], [1.15, 1.4], [0.9, 1.6], [0.7, 1.72], [0.4, 1.81], [-0.1, 1.85], [-1.2, 1.86], [-1.85, 1.845], [-1.98, 1.8], [-2.045, 1.68], [-2.06, 1.4], [-2.075, 1], [-2.085, 0.6], [-2.135, 0.575], [-2.15, 0.52]],
    belt: [[2.15, 0.62], [2.11, 0.75], [1.98, 0.86], [1.65, 0.955], [1.3, 1.005], [0.8, 1.02], [0, 1.03], [-1.2, 1.03], [-1.9, 1.03], [-2.045, 1.02], [-2.07, 0.95], [-2.085, 0.56], [-2.135, 0.53], [-2.15, 0.46]],
    plan: [[2.15, 0.56], [2.13, 0.68], [2.05, 0.785], [1.88, 0.855], [1.55, 0.897], [1.2, 0.908], [0, 0.91], [-1.5, 0.91], [-1.95, 0.9], [-2.05, 0.875], [-2.12, 0.84], [-2.15, 0.76]],
    rail: [[2.15, 0.5], [2.03, 0.67], [1.72, 0.77], [1.42, 0.79], [1, 0.755], [0.7, 0.735], [0, 0.74], [-1.2, 0.745], [-1.9, 0.74], [-2.04, 0.745], [-2.08, 0.8], [-2.15, 0.7]],
    screen: [1.4, 0.74], back: [-2.047, -2.0725], sides: [[1.16, 0.2]], doors: [1.16, 0.15, -0.72], handles: [0.32, 0],
  },
  { // panel van
    length: 5.2, width: 1.96, axles: [1.72, -1.66], tyre: 0.34, ground: 0.25,
    top: [[2.6, 0.82], [2.585, 0.94], [2.53, 1.04], [2.36, 1.12], [2.1, 1.19], [1.86, 1.26], [1.6, 1.49], [1.3, 1.77], [1.08, 1.95], [0.85, 2.07], [0.5, 2.14], [-0.4, 2.17], [-2, 2.17], [-2.42, 2.15], [-2.5, 2.1], [-2.545, 1.98], [-2.56, 1.62], [-2.572, 1.1], [-2.58, 0.66], [-2.59, 0.62], [-2.6, 0.56]],
    belt: [[2.6, 0.68], [2.56, 0.82], [2.44, 0.95], [2.1, 1.07], [1.75, 1.14], [1.2, 1.17], [0, 1.18], [-2.3, 1.18], [-2.52, 1.17], [-2.565, 1.1], [-2.58, 0.62], [-2.59, 0.58], [-2.6, 0.5]],
    plan: [[2.6, 0.62], [2.58, 0.74], [2.5, 0.85], [2.32, 0.925], [2, 0.965], [1.6, 0.975], [0, 0.98], [-2, 0.98], [-2.42, 0.97], [-2.54, 0.945], [-2.59, 0.9], [-2.6, 0.84]],
    rail: [[2.6, 0.55], [2.48, 0.74], [2.15, 0.84], [1.86, 0.86], [1.4, 0.84], [1.08, 0.83], [0.5, 0.84], [-1.5, 0.845], [-2.4, 0.84], [-2.54, 0.84], [-2.58, 0.88], [-2.6, 0.78]],
    screen: [1.84, 1.1], back: [-2.5465, -2.5725], sides: [[1.6, 0.62]], doors: [1.6, 0.57, -0.7], handles: [0.74, 0.42],
  },
];

/** Places on half a section, from the sill (0) over the shoulder (2), the belt (3) and the edge of the roof (6) to the middle (8). Glass begins and ends at 3.22, 5.82 and 6.25. */
const NEAR = [0, 1, 1.94, 2.06, 2.55, 3, 3.22, 4.5, 5.82, 6.25, 6.62, 6.78, 7.4, 8] as const, FAR = [0, 1.6, 3.22, 5.82, 6.25, 8] as const;
type Row = Vec3[];
/** The outline of a body: `at` cuts it across at `z`, the points of the cut running from the right sill over the roof to the left one. */
export function shape(style: Style, places: readonly number[]): { readonly places: readonly number[]; readonly arch: number; sill(z: number, out: boolean): number; at(z: number, out?: boolean): Row } {
  const { axles, tyre, ground, length } = style, half = length / 2, top = through(style.top), belt = through(style.belt), plan = through(style.plan), rail = through(style.rail), arch = tyre + 0.058, all = [...places, ...places.slice(0, -1).reverse().map((t) => 16 - t)];
  const foot = (z: number): number => { const end = clamp((Math.abs(z) - half + 0.3) / 0.3); return ground + 0.06 * end * end; };
  const sill = (z: number, out: boolean): number => { for (const a of axles) { const d = Math.abs(z - a); if (d < arch - 1e-6 || (d < arch + 1e-6 && !out)) return tyre + Math.sqrt(Math.max(0, arch * arch - d * d)); } return foot(z); };
  return { places: all, arch, sill, at: (z, out = true) => {
    const y0 = foot(z), yb = Math.max(belt(z), y0 + 0.02), yt = top(z), w = plan(z), r = Math.min(rail(z), w * 0.93), roof = clamp((yt - yb - 0.08) / 0.3), ye = yt - 0.028 - 0.03 * roof, bulge = 0.018 * roof, base = w * 0.958, fade = clamp((half - Math.abs(z)) / 0.5);
    // The flank leans in under a shoulder that runs from lamp to lamp, and the sill lies back a little.
    const right = [[w * (0.972 - 0.012 * fade), y0], [w * (0.994 - 0.01 * fade), y0 + (yb - y0) * 0.32], [w * (1 - 0.009 * fade), y0 + (yb - y0) * 0.74], [w * 0.966, yb], [base + (r - base) * 0.33 + bulge, yb + (ye - yb) * 0.33], [base + (r - base) * 0.68 + bulge, yb + (ye - yb) * 0.68], [r, ye], [r * 0.62, ye + (yt - ye) * 0.72], [0, yt]] as const, p = [...right, ...right.slice(0, -1).reverse().map(([x, y]) => [-x, y] as const)];
    // A curve through them, so shoulders and the edge of the roof are round.
    const slope = (j: number, k: 0 | 1): number => (p[Math.min(16, j + 1)]![k] - p[Math.max(0, j - 1)]![k]) / (j === 0 || j === 16 ? 1 : 2);
    const on = (t: number, k: 0 | 1): number => { const j = Math.min(15, Math.floor(t)), f = t - j; return p[j]![k] * (1 + 2 * f) * Math.pow(1 - f, 2) + slope(j, k) * f * Math.pow(1 - f, 2) + p[j + 1]![k] * f * f * (3 - 2 * f) + slope(j + 1, k) * f * f * (f - 1); };
    // Two folds in the sheet: the shoulder, and one each side of the bonnet.
    const fold = (t: number, at: number, reach: number): number => Math.max(0, 1 - Math.abs(t - at) / reach);
    // Above a wheel the arch cuts the flank off; its shape stays what it is before and behind.
    const cut = sill(z, out);
    let from = 0;
    if (cut > y0 + 1e-4) { let lo = 0, hi = 3; for (let i = 0; i < 22; i++) { const mid = (lo + hi) / 2; if (on(mid, 1) < cut) lo = mid; else hi = mid; } from = hi; }
    const knee = from < 1.8 ? 1.94 : 3;
    return all.map((place): Vec3 => {
      const s = place > 8 ? 16 - place : place, t = from > 0 && s < knee ? from + s * (knee - from) / knee : s, side = place > 8 ? -1 : 1;
      return [t === 8 ? 0 : side * (on(t, 0) + 0.009 * fade * fold(t, 2, 0.7)), on(t, 1) + 0.007 * fade * (1 - roof) * fold(t, 6.7, 0.42), z];
    });
  } };
}

/** What stands along the streets. */
export const CAR_COLORS: readonly string[] = ['#d9dbdc', '#e9e8e4', '#24272b', '#5d646b', '#7d2320', '#26405c', '#8b9196', '#33443a', '#b9b2a4'];
/** The same cars from some way off, with their arches, glass, lamps and wheels in far fewer faces. Nose toward +Z. */
export function distantCar(b: MeshBuilder, zone: Zone, variant: number, color: string, /** Metres to the middle of the lot: the round of the arches, the depth of the wheels and the doors show close by only. */ distance: number): void {
  const near = distance < 28, far = distance > 46;
  const style = STYLES[variant % 3]!, { length, axles, tyre, ground, screen, back, sides } = style, half = length / 2, plan = through(style.plan), { places, arch, sill, at } = shape(style, near ? FAR : FAR.filter((t) => t !== 6.25 && t !== 1.6)), van = variant % 3 === 2, edge = near ? 6.25 : 5.82;
  const of = (finish: 'gloss' | 'rubber' | 'aluminium', tone: string): Brush => b.batch(zone, { finish, color: tone }, 'surface', false), paint = of('gloss', color), tread = of('rubber', '#1c1c1c'), metal = of('aluminium', '#a4a9ad'), clear = of('gloss', '#e9eeee'), red = of('gloss', '#8f1712'), panes = b.batch(zone, { finish: 'gloss', color: '#0c0e10' }, 'window', false);
  const glass: (readonly [number, number, number, number])[] = [[screen[0], screen[1], edge, 16 - edge], ...(van ? [] : [[back[0], back[1], edge, 16 - edge] as const]), ...[[sides[0]![0], sides.at(-1)![1]]].flatMap(([z0, z1]) => [[z0!, z1!, 3.22, 5.82], [z0!, z1!, 10.18, 12.78]] as const)];
  const cuts = [...(far ? [] : axles.flatMap((a) => [...(near ? [-1, -0.55, 0.55, 1] : [-1, 0, 1]).map((c) => ({ z: a + c * arch, out: false })), ...[-1, 1].map((s) => ({ z: a + s * (arch + 1e-4), out: true }))])), ...[-half, -half + (near ? 0.05 : 0.1), -half + (near ? 0.13 : 0.2), half - 0.2, ...(near ? [half - 0.05] : []), half].map((z) => ({ z, out: true })), ...glass.flatMap(([z0, z1]) => [z0, z1]).map((z) => ({ z, out: far || axles.every((a) => Math.abs(z - a) > arch) }))].sort((q, r) => q.z - r.z).filter((c, i, list) => i === 0 || c.z - list[i - 1]!.z > 5e-5);
  const rows = cuts.map(({ z, out }) => at(z, out)), n = places.length, body: [number, number, number][] = [], points = rows.flat();
  const hole = (z: number, t: number): boolean => glass.some(([z0, z1, t0, t1]) => z < z0 && z > z1 && t > t0 && t < t1);
  for (let i = 0; i + 1 < rows.length; i++) for (let j = 0; j + 1 < n; j++) { const q = i * n + j; if (!hole((cuts[i]!.z + cuts[i + 1]!.z) / 2, (places[j]! + places[j + 1]!) / 2)) body.push([q, q + 1, q + n + 1], [q, q + n + 1, q + n]); }
  const last = (rows.length - 1) * n;
  for (let j = 1; j + 1 < n; j++) { body.push([0, j + 1, j]); body.push([last, last + j, last + j + 1]); }
  b.mesh(paint, points, body, 48);
  // Each pane is one sheet for the shader that draws what is behind it, whatever number of faces it has.
  glass.forEach(([z0, z1, t0, t1], k) => {
    const is = cuts.flatMap(({ z }, i) => (z <= z0 && z >= z1 && !(i > 0 && z - cuts[i - 1]!.z < 1e-3) ? [i] : [])), js = places.flatMap((t, j) => (t >= t0 && t <= t1 ? [j] : [])), side = k > (van ? 0 : 1), across = side ? is : js, rise = side ? js : is, p = (i: number, j: number): Vec3 => rows[i]![j]!;
    // Seen from outside its first edge runs to the right and its second one up.
    const right = side ? t0 > 8 ? across : [...across].reverse() : k === 0 ? [...across].reverse() : across, up = side ? (t0 > 8 ? [...rise].reverse() : rise) : k === 0 ? [...rise].reverse() : rise, of = (r: number, u: number): Vec3 => (side ? p(right[r]!, up[u]!) : p(up[u]!, right[r]!));
    glazeSheet(b, panes, right.map((_, r) => up.map((__, u) => of(r, u))), { columns: side && !van ? 2 : 1, rows: 1, behind: BEHIND.car, seed: 0.37 });
  });
  // A van has two panes in its rear doors.
  if (van) for (const s of [-1, 1]) { const x0 = s > 0 ? -0.62 : 0.05, foot = 1.12, head = 1.62; glaze(b, panes, [-x0, foot, back[1] - 0.012], [-0.57, 0, 0], [0, head - foot, 0.02], { columns: 1, rows: 1, behind: BEHIND.car, seed: 0.37 }); }
  // The seams of the doors, and their handles.
  if (near) for (const s of [1, -1] as const) {
    for (const z of style.doors.slice(0, 2)) { const [p, q] = [at(z)[s > 0 ? 1 : n - 2]!, at(z)[s > 0 ? 2 : n - 3]!], line: Vec3[] = [[p[0] + s * 0.004, p[1] - 0.12, z + 0.005], [p[0] + s * 0.004, p[1] - 0.12, z - 0.005], [q[0] + s * 0.004, q[1], z - 0.005], [q[0] + s * 0.004, q[1], z + 0.005]]; b.polygon(tread, s > 0 ? line : line.reverse(), { bake: false }); }
    for (const z of style.handles) { const [x, y] = at(z)[s > 0 ? 1 : n - 2]!, grip: Vec3[] = [[x + s * 0.02, y + 0.1, z + 0.09], [x + s * 0.02, y + 0.1, z - 0.09], [x + s * 0.02, y + 0.125, z - 0.09], [x + s * 0.02, y + 0.125, z + 0.09]]; b.polygon(tread, s > 0 ? grip : grip.reverse(), { bake: false }); }
  }
  for (const s of [1, -1] as const) {
    const nose = half + 0.006, tail = -half - 0.006, w = plan(half) * 0.98, v = plan(-half) * 0.98, hood = through(style.belt)(half), boot = van ? 0.95 : through(style.belt)(-half + 0.1);
    for (const [to, z, x, y, tall] of [[clear, nose, w, hood + 0.06, 0.1], [red, tail - (van ? -0.06 : 0), v, boot, van ? 0.36 : 0.13]] as const) { const inner = x * (z > 0 || !van ? 0.56 : 0.86), quad: Vec3[] = [[s * inner, y - tall, z], [s * x, y - tall, z], [s * x, y, z], [s * inner, y, z]]; b.polygon(to, s * z > 0 ? quad : [...quad].reverse(), { bake: false }); }
    const [z0, z1] = [axles[1] + arch, axles[0] - arch], x = s * (plan(0) + 0.006), skirt: Vec3[] = [[x, ground, z1], [x, ground, z0], [x, ground + 0.1, z0], [x, ground + 0.1, z1]];
    b.polygon(tread, s > 0 ? skirt : [...skirt].reverse(), { bake: false });
  }
  for (const [z, y] of [[half + 0.004, sill(half, true)], [-half - 0.004, sill(-half, true)]] as const) { const w = plan(z) * 0.8, low: Vec3[] = [[-w, y + 0.01, z], [w, y + 0.01, z], [w * 0.92, y + 0.13, z], [-w * 0.92, y + 0.13, z]], plate: Vec3[] = [[-0.26, y + 0.17, z], [0.26, y + 0.17, z], [0.26, y + 0.27, z], [-0.26, y + 0.27, z]]; for (const [to, line] of [[tread, low], [clear, plate]] as const) b.polygon(to, z > 0 ? line : [...line].reverse(), { bake: false }); }
  const round = near ? 9 : far ? 6 : 8;
  for (const z of axles) for (const s of [1, -1] as const) {
    if (far) {
      // Tyre and wheel as two disks on the flank.
      const disk = (r: number, out: number): Vec3[] => Array.from({ length: round }, (_, k): Vec3 => [s * (plan(z) + out), Math.max(0.01, tyre + Math.sin(k / round * TAU) * r), z - s * Math.cos(k / round * TAU) * r]);
      b.polygon(tread, disk(arch, 0.004), { bake: false }); b.polygon(metal, disk(tyre * 0.62, 0.014), { bake: false });
      continue;
    }
    const x = s * (plan(z) - 0.012), ring = (r: number, at: number): Vec3[] => Array.from({ length: round }, (_, k): Vec3 => [at, tyre + Math.sin(k / round * TAU) * r, z - s * Math.cos(k / round * TAU) * r]), rim = ring(tyre * 0.66, x - s * 0.004);
    // The dark of the wheel house behind the tyre, the tyre, and a cast wheel with gaps between its spokes.
    b.polygon(tread, ring(arch, x - s * 0.21), { bake: false });
    b.polygon(tread, ring(tyre, x), { bake: false }); b.polygon(metal, rim.map(([q, y, d]): Vec3 => [q + s * 0.01, y, d]), { bake: false });
    if (near) for (let k = 0; k < 5; k++) { const a = (k + 0.5) / 5 * TAU, p = (r: number, off: number): Vec3 => [x + s * 0.012, tyre + Math.sin(a + off) * r, z - s * Math.cos(a + off) * r]; b.polygon(tread, [p(tyre * 0.2, 0), p(tyre * 0.58, -0.36), p(tyre * 0.58, 0.36)], { bake: false }); }
    const outer = ring(tyre, x), inner = ring(tyre, x - s * 0.2);
    if (near) for (let k = 0; k < round; k++) { const m = (k + 1) % round; if (outer[k]![1] < tyre * 0.6 || outer[m]![1] < tyre * 0.6) b.polygon(tread, [outer[k]!, inner[k]!, inner[m]!, outer[m]!], { bake: false }); }
  }
  if (!far) for (const s of [1, -1] as const) { const o = at(sides[0]![0] - 0.05)[s > 0 ? 2 : n - 3]!; b.box(paint, [s > 0 ? o[0] : o[0] - 0.17, o[1] + 0.01, o[2] - 0.05], [s > 0 ? o[0] + 0.17 : o[0], o[1] + 0.12, o[2] + 0.04], { bake: false, occlude: false, skip: ['B', s > 0 ? 'W' : 'E'] }); }
}

/** One tyre on a cast wheel, its outer face toward `side`: spokes in pairs before a brake disc, or single ones. Closed at the back, which shows under the nose of a van. */
function roadWheel(p: Piece, at: Vec3, side: 1 | -1, r: number, spokes: number, pairs: boolean, metal: Brush): void {
  const { b } = p, rim = r * 0.7, dark = p.paint({ finish: 'blackMetal' }), n = b.segments(30, 20);
  b.place(at, 0, () => {
    // Side walls that swell between bead and shoulder.
    b.lathe(p.paint({ finish: 'rubber', color: '#202021' }), [0, 0, 0], [[rim - 0.002, -0.088], [r - 0.024, -0.1], [r, -0.07], [r, 0.058], [r - 0.024, 0.094], [rim + 0.034, 0.097], [rim + 0.001, 0.08]], n, 44);
    b.lathe(metal, [0, 0, 0], [[rim + 0.004, 0.083], [rim - 0.004, 0.09], [rim - 0.014, 0.08], [rim - 0.024, -0.045]], n, 40);
    b.lathe(dark, [0, 0, 0], [[rim - 0.022, -0.044], [0, -0.055]], n >> 1, 40); b.lathe(dark, [0, 0, 0], [[0, -0.088], [rim, -0.086]], n >> 1, 40);
    b.lathe(p.paint({ finish: 'brushedSteel' }), [0, 0, 0], [[r * 0.47, -0.012], [r * 0.24, -0.012], [r * 0.23, 0.012]], b.segments(20, 12), 30);
    b.box(p.paint({ finish: 'gloss', color: '#5d6266' }), [r * 0.27, -0.045, -0.075], [r * 0.54, 0.012, 0.075], { ...LOOSE, skip: ['B'] });
    // Spokes taper outward from the hub and fall away from a flat face with broken edges.
    const points: Vec3[] = [], faces: [number, number, number][] = [], heads = pairs ? 2 : 1, ends = pairs ? [[0.04, 0.052, 0.012, 0.018, 0.1], [rim * 0.56, 0.052, 0.0105, 0.017, 0.145], [rim - 0.012, 0.081, 0.0145, 0.024, 0.185]] as const : [[0.036, 0.056, 0.02, 0.031, 0], [rim * 0.56, 0.057, 0.0145, 0.026, 0], [rim - 0.012, 0.081, 0.023, 0.036, 0]] as const;
    for (let i = 0; i < spokes * heads; i++) {
      const hub = Math.floor(i / heads) / spokes * TAU, lean = heads > 1 ? (i % 2 ? 1 : -1) : 0, o = points.length;
      for (const [q, y, face, foot, wide] of ends) { const a = hub + lean * wide, c = Math.cos(a), s = Math.sin(a); for (const [x, h] of [[-foot, y - 0.045], [-face - 0.0035, y - 0.005], [-face, y], [face, y], [face + 0.0035, y - 0.005], [foot, y - 0.045]] as const) points.push([c * q - s * x, h, s * q + c * x]); }
      for (let k = 0; k + 1 < ends.length; k++) for (let j = 0; j < 5; j++) { const m = o + k * 6 + j; faces.push([m, m + 1, m + 7], [m, m + 7, m + 6]); }
    }
    b.mesh(metal, points, faces, 36);
    // Hub, five nuts and a cap.
    b.lathe(metal, [0, 0, 0], [[0.074, 0.018], [0.069, 0.053], [0.036, 0.055], [0.032, 0.061], [0, 0.063]], b.segments(12, 10), 40);
    for (let i = 0; i < 5; i++) { const a = (i + 0.5) / 5 * TAU; b.lathe(dark, [Math.cos(a) * 0.05, 0.0555, Math.sin(a) * 0.05], [[0.0075, 0], [0, 0.0008]], 6); }
  }, { roll: -90 * side });
}

/**
 * Strokes on a number plate, as segments of a figure eight: top, upper left and right, middle, lower left and right, foot. Upright ones that meet are one, 7 and 8.
 * Letters come first, F, L and P, then figures: none is its own mirror image, so a plate reads one way only.
 */
const LETTERS: readonly (readonly number[])[] = [[0, 3, 7], [6, 7], [0, 2, 3, 7]], FIGURES: readonly (readonly number[])[] = [[0, 2, 3, 4, 6], [0, 3, 6, 8], [1, 3, 8], [0, 1, 3, 5, 6], [0, 3, 5, 6, 7], [0, 8], [0, 1, 3, 6, 8]];

/** A parked car, nose toward +Z. `variant` picks a hatchback, an estate or a small van; none is any maker's. */
export const car = (p: Piece): void => { const kind = Math.abs(Math.round(p.item.variant ?? Math.floor(p.random() * 3))) % 3; parked(p, kind); if (p.item.rack === true || typeof p.item.rack === 'string') roofRack(p, kind); };

/** A rack over the roof: two bars on feet, a basket of tube, and what rides in it: `empty`, `cases` (two old suitcases and a rolled blanket under a cord) or `boat` (a canoe upside down). */
function roofRack(p: Piece, kind: number): void {
  const { b } = p, load = p.item.rack === true ? 'empty' : p.item.rack; if (!['empty', 'cases', 'boat'].includes(load as string)) throw new Error(`car: rack is ${JSON.stringify(load)}, but can only be empty, cases, boat`);
  const style = STYLES[kind]!, top = through(style.top), rail = through(style.rail), z0 = kind === 0 ? -0.95 : -1.45, z1 = style.screen[1] - 0.22, y = Math.max(top(z0), top(z1), top((z0 + z1) / 2)) + 0.085, wide = rail((z0 + z1) / 2) - 0.02, iron = p.paint({ finish: 'blackMetal', color: '#2b2d2f' }), alloy = p.paint({ finish: 'aluminium', color: '#a9adae' });
  for (const z of [z0 + 0.2, (z0 + z1) / 2, z1 - 0.2]) { b.tube(alloy, [[-wide, y, z], [wide, y, z]], 0.0125, { segments: 8 }); for (const s of [-1, 1]) b.box(iron, [s * (wide - 0.03) - 0.022, top(z) - 0.05, z - 0.03], [s * (wide - 0.03) + 0.022, y + 0.012, z + 0.03], { ...LOOSE, bevel: 0.007 }); }
  for (const lift of [0.018, 0.12]) b.tube(alloy, [[-wide, y + lift, z0], [wide, y + lift, z0], [wide, y + lift, z1], [-wide, y + lift, z1]], 0.0095, { segments: 7, closed: true });
  for (const s of [-1, 1]) for (const t of [0, 0.25, 0.5, 0.75, 1]) b.cylinder(alloy, [s * wide, y + 0.018, z0 + (z1 - z0) * t], [s * wide, y + 0.12, z0 + (z1 - z0) * t], 0.006, { segments: 6, caps: false }); for (let z = z0 + 0.13; z < z1 - 0.05; z += 0.13) b.cylinder(alloy, [-wide, y + 0.018, z], [wide, y + 0.018, z], 0.005, { segments: 5, caps: false });
  if (load === 'cases') {
    const deck = y + 0.026, brown = p.paint({ finish: 'leather', color: '#7a4c2c' }), green = p.paint({ finish: 'canvas', color: '#4e5b45' }), brass = p.paint({ finish: 'brass' }), wool = p.paint({ finish: 'wool', color: '#7d2f2a' }), strap = p.paint({ finish: 'leather', color: '#3d2618' }), mid = (z0 + z1) / 2;
    for (const [paint, x0, x1, za, zb, h] of [[brown, -wide + 0.05, 0.12, mid - 0.02, z1 - 0.06, 0.21], [green, -wide + 0.08, wide - 0.1, z0 + 0.06, mid - 0.06, 0.24]] as const) { b.box(paint, [x0, deck, za], [x1, deck + h, zb], { bevel: 0.022 }); b.box(strap, [x0 - 0.002, deck + h * 0.62, za - 0.002], [x1 + 0.002, deck + h * 0.62 + 0.006, zb + 0.002], LOOSE); for (const t of [0.25, 0.75]) { const x = x0 + (x1 - x0) * t; b.box(strap, [x - 0.014, deck, za - 0.004], [x + 0.014, deck + h + 0.004, zb + 0.004], { ...LOOSE, bevel: 0.003 }); b.box(brass, [x - 0.018, deck + h * 0.55, zb + 0.003], [x + 0.018, deck + h * 0.72, zb + 0.008], { ...LOOSE, bevel: 0.002 }); } }
    b.place([wide - 0.14, deck + 0.105, z1 - 0.38], 0, () => { b.cylinder(wool, [0, 0, -0.3], [0, 0, 0.3], 0.105, { segments: b.segments(16, 10), bevel: 0.02 }); for (const z of [-0.16, 0.16]) b.tube(strap, Array.from({ length: 13 }, (_, k): Vec3 => [Math.cos(k / 13 * TAU) * 0.107, Math.sin(k / 13 * TAU) * 0.107, z]), 0.006, { segments: 4, closed: true }); });
  } else if (load === 'boat') {
    const deck = y + 0.03, half = 1.85, mid = Math.max((z0 + z1) / 2, half - 2.15), skin = p.paint({ finish: 'gloss', color: '#5b3521' }), n = b.segments(26, 14), hull = (u: number, v: number): Vec3 => { const t = u * 2 - 1, w = 0.4 * Math.pow(Math.max(0.0005, 1 - t * t), 0.62), a = v * Math.PI; return [Math.cos(a) * w, deck + 0.05 * t * t * t * t * -1 + Math.sin(a) * (0.29 - 0.05 * (1 - t * t)) * Math.pow(Math.max(0.02, 1 - Math.pow(Math.abs(t), 6)), 0.5), mid - t * half]; };
    b.grid(skin, n, 10, hull); b.grid(p.paint({ finish: 'pine', color: '#b98f5a' }), n, 8, (u, v) => { const q = hull(u, 1 - v); return [q[0] * 0.97, q[1] - 0.012, q[2]]; }); for (const v of [0, 1]) b.tube(p.paint({ finish: 'oak', color: '#8a6238' }), Array.from({ length: n + 1 }, (_, k) => hull(k / n, v)), 0.013, { segments: 5 });
    for (const z of [z0 + 0.2, z1 - 0.2]) b.tube(p.paint({ finish: 'canvas', color: '#b9b4a3' }), [[-wide, y, z], [-0.34, deck + 0.2, z], [0, deck + 0.262, z], [0.34, deck + 0.2, z], [wide, y, z]], 0.007, { segments: 5, smooth: 2 });
  }
}


/** A plain panel van with a ladder on its roof, no lettering. It points to +Z. */
export function workVan(p: Piece): void {
  parked(p, 3);
  const { b } = p, iron = p.paint({ finish: 'blackMetal', color: '#3a3d3f' }), alloy = p.paint({ finish: 'aluminium', color: '#b9bdc0' }), roof = 2.17, wide = 0.72;
  for (const z of [-1.95, -0.75, 0.45]) { b.box(iron, [-wide, roof + 0.07, z - 0.02], [wide, roof + 0.105, z + 0.02], { bevel: 0.006, ...LOOSE }); for (const s of [-1, 1]) b.box(iron, [s * (wide - 0.05) - 0.02, roof - 0.06, z - 0.02], [s * (wide - 0.05) + 0.02, roof + 0.07, z + 0.02], LOOSE); }
  if (p.item.ladder === false) return;
  for (const x of [0.12, 0.5]) b.box(alloy, [x - 0.014, roof + 0.106, -2.3], [x + 0.014, roof + 0.17, 0.75], LOOSE);
  for (let z = -2.1; z < 0.7; z += 0.3) b.box(alloy, [0.12, roof + 0.126, z - 0.013], [0.5, roof + 0.15, z + 0.013], { ...LOOSE, skip: ['E', 'W'] });
}

function parked(p: Piece, kind: number): void {
  const { b } = p, style = STYLES[kind]!, { axles, tyre, ground, screen, back } = style, half = style.length / 2, color = p.item.color ?? ['#8d1f22', '#5c6b78', '#e9e8e3', '#e6e6e0'][kind]!, van = kind > 1, fine = b.quality > 0.7;
  const paint = p.paint({ finish: 'lacquer', color }), glass = p.paint({ finish: 'gloss', color: '#1d2322' }, 'glass'), black = p.paint({ finish: 'gloss', color: '#0b0c0e' }), trim = p.paint({ finish: 'plastic', color: '#1f2123' }), gap = p.paint({ finish: 'rubber', color: '#121212' }), metal = p.paint({ finish: 'aluminium', color: '#a9aeb2' }), chrome = p.paint({ finish: 'chrome' });
  const top = through(style.top), belt = through(style.belt), plan = through(style.plan), dense = fine ? NEAR : NEAR.filter((t) => ![2.06, 6.62, 7.4].includes(t)), { places, arch, sill, at } = shape(style, van ? [...dense.slice(0, -1), 7.86, 8] : dense), n = places.length;
  // Where the glass is, along the car from the nose, across it from the right sill. One looks in at the front; behind the front seats it is black, as privacy glass is.
  const [first, ...others] = style.sides, both2 = ([z0, z1]: readonly [number, number]): readonly (readonly [number, number, number, number])[] => [[z0, z1, 3.22, 5.82], [z0, z1, 10.18, 12.78]];
  const holes: (readonly [number, number, number, number])[] = [[screen[0], screen[1], 6.25, 9.75], ...both2(first!)], dimmed: (readonly [number, number, number, number])[] = [...(van ? [[back[0], back[1], 6.25, 7.86], [back[0], back[1], 8.14, 9.75]] as const : [[back[0], back[1], 6.25, 9.75]] as const), ...others.flatMap(both2)];
  const within = (list: typeof holes, z: number, t: number): boolean => list.some(([z0, z1, t0, t1]) => z < z0 && z > z1 && t > t0 && t < t1), open = (z: number, t: number): boolean => within(holes, z, t);
  // Stations crowd where the shape turns quickly: round the wheels, at both ends and at the glass.
  const off = (z: number): boolean => axles.every((a) => Math.abs(z - a) > arch), marks = [...[0, 0.012, 0.035, 0.07, 0.12, 0.2, 0.32].map((d) => half - d), ...[0, 0.012, 0.04, 0.065, 0.07, 0.085, 0.11, 0.16, 0.24, 0.34].map((d) => -half + d), ...spread(screen[0], screen[1], 4), ...spread(screen[1], back[0], 5)].filter((z) => axles.every((a) => Math.abs(z - a) > arch + 0.012)).map((z) => ({ z, out: true, whole: true }));
  for (const z of [...screen, ...back, ...style.sides.flat()]) marks.push({ z, out: off(z), whole: true });
  const bow = b.segments(16, 10);
  for (const a of axles) { for (let i = 0; i <= bow; i++) marks.push({ z: a + Math.cos(i / bow * Math.PI) * arch, out: false, whole: i % (bow >> 2) === 0 }); for (const s of [1, -1]) marks.push({ z: a + s * (arch + 1e-4), out: true, whole: true }); }
  marks.sort((q, r) => q.z - r.z);
  const stations = marks.filter((m, i) => i === 0 || m.z - marks[i - 1]!.z > 5e-5), rows = stations.map(({ z, out }) => at(z, out));
  const faces: [number, number, number][] = [], panes: [number, number, number][] = [], points = rows.flat();
  const long = stations.flatMap(({ whole }, i) => (whole || i === 0 || i === rows.length - 1 ? [i] : [])), knee = places.indexOf(2.55), skin = (i0: number, i1: number, j: number): void => { const a = i0 * n + j, c = i1 * n + j, z = (stations[i0]!.z + stations[i1]!.z) / 2, t = (places[j]! + places[j + 1]!) / 2; if (!open(z, t)) (within(dimmed, z, t) ? panes : faces).push([a, a + 1, c + 1], [a, c + 1, c]); };
  for (let i = 0; i + 1 < rows.length; i++) for (let j = 0; j < knee; j++) { skin(i, i + 1, j); skin(i, i + 1, n - 2 - j); }
  // Only the flanks follow the arches closely; under the belt the fine rows meet the coarse ones.
  long.slice(1).forEach((i1, k) => {
    const i0 = long[k]!, mid = (i0 + i1) >> 1;
    for (let j = knee + 1; j < n - 2 - knee; j++) skin(i0, i1, j);
    for (const [low, high, turn] of [[knee, knee + 1, false], [n - 1 - knee, n - 2 - knee, true]] as const) { const put = (u: number, v: number, w: number): void => { faces.push(turn ? [u, w, v] : [u, v, w]); }; for (let i = i0; i < i1; i++) put((i < mid ? i0 : i1) * n + high, (i + 1) * n + low, i * n + low); put(i0 * n + high, i1 * n + high, mid * n + low); }
  });
  { const row = rows[0]!, o = points.push([0, (row[0]![1] + row[n >> 1]![1]) / 2, row[0]![2]]) - 1; for (let j = 0; j < n; j++) faces.push([o, (j + 1) % n, j]); }
  // Openings in the nose: a wide intake in the bumper and a grille between the lamps, both with a dark duct behind them.
  const wide = plan(half), low = sill(half, true), high = top(half), edge = (y: number): number => { const row = rows.at(-1)!, i = row.findIndex((_, j) => j + 1 < row.length && row[j + 1]![1] >= y), [x0, y0] = row[Math.max(0, i)]!, [x1, y1] = row[Math.max(0, i) + 1]!; return x0 + (x1 - x0) * clamp((y - y0) / Math.max(1e-6, y1 - y0)) - 0.016; }, inset = (corners: readonly (readonly [number, number])[]): (readonly [number, number])[] => corners.map(([x, y]) => [Math.min(x, edge(y)), y] as const), across = (corners: readonly (readonly [number, number])[]): Vec3[] => [...corners.map(([x, y]): Vec3 => [x, y, half]), ...[...corners].reverse().map(([x, y]): Vec3 => [-x, y, half])];
  const intake = inset([[wide * 0.62, low + 0.03], [wide * 0.8, low + 0.036], [wide * 0.885, low + 0.062], [wide * 0.87, low + 0.128], [wide * 0.79, low + 0.168], [wide * 0.62, low + 0.183]]), grille = inset(van ? [[wide * 0.86, high - 0.192], [wide * 0.93, high - 0.176], [wide * 0.9, high - 0.092], [wide * 0.83, high - 0.076]] : [[wide * 0.88, high - 0.12], [wide * 0.955, high - 0.104], [wide * 0.955, high - 0.052], [wide * 0.86, high - 0.036]]);
  b.polygon(paint, rows.at(-1)!, { bake: false, holes: [across(intake), across(grille)] });
  for (const [corners, slats, shine] of [[intake, 5, -1], [grille, van ? 4 : 3, 1]] as const) {
    const ring = across(corners), count = ring.length, deep = 0.07, y0 = corners[0]![1], y1 = corners.at(-1)![1], reach = (y: number): number => { for (let i = 1; i < corners.length; i++) { const [x2, y2] = corners[i]!, [x3, y3] = corners[i - 1]!; if (y <= y2) return x3 + (x2 - x3) * (y - y3) / (y2 - y3); } return corners.at(-1)![0]; };
    b.mesh(gap, [...ring, ...ring.map(([x, y]): Vec3 => [x, y, half - deep])], ring.flatMap((_, i): [number, number, number][] => { const j = (i + 1) % count; return [[i, i + count, j + count], [i, j + count, j]]; }), 30, { bake: false });
    b.polygon(gap, ring.map(([x, y]): Vec3 => [x, y, half - deep]), { bake: false });
    for (let i = 0; i < slats; i++) { const y = y0 + (y1 - y0) * (i + 1) / (slats + 1), x = reach(y) - 0.002; b.box(i === shine ? chrome : trim, [-x, y - 0.0045, half - 0.03], [x, y + 0.0045, half - 0.008], { ...LOOSE, skip: ['E', 'W'] }); }
    if (shine >= 0) b.tube(van ? trim : chrome, ring.map(([x, y]): Vec3 => [x, y, half + 0.001]), 0.004, { segments: 4, closed: true });
  }
  b.mesh(paint, points, faces, 52); b.mesh(black, points, panes, 52);
  b.occluder([-style.width / 2 + 0.06, ground + 0.02, -half + 0.1], [style.width / 2 - 0.06, 0.8, half - 0.1]);

  /** A place on the skin: `t` runs over the car from its right sill (0) to its left (16), 8 being the middle. */
  const on = (z: number, t: number): Vec3 => { const i = z >= half ? rows.length - 2 : clamp(stations.findIndex((s) => s.z > z) - 1, 0, rows.length - 2), k = clamp((z - stations[i]!.z) / (stations[i + 1]!.z - stations[i]!.z)), j = t >= 16 ? n - 2 : clamp(places.findIndex((q) => q > t) - 1, 0, n - 2), f = clamp((t - places[j]!) / (places[j + 1]! - places[j]!)), mix = (a: Vec3, c: Vec3, q: number): Vec3 => [a[0] + (c[0] - a[0]) * q, a[1] + (c[1] - a[1]) * q, a[2] + (c[2] - a[2]) * q]; return mix(mix(rows[i]![j]!, rows[i]![j + 1]!, f), mix(rows[i + 1]![j]!, rows[i + 1]![j + 1]!, f), k); };
  const normal = (z: number, t: number): Vec3 => unit(cross(subtract(on(z, Math.min(16, t + 0.3)), on(z, Math.max(0, t - 0.3))), subtract(on(Math.min(half, z + 0.03), t), on(Math.max(-half, z - 0.03), t))));
  /** Lays something thin on the skin, following it exactly. */
  const patch = (brush: Brush, z0: number, z1: number, t0: number, t1: number, lift = 0.004): void => {
    const lo = Math.min(z0, z1), hi = Math.max(z0, z1), zs = [lo, ...stations.flatMap(({ z, whole }) => ((whole || t0 < 2.55 || t1 > 13.45) && z > lo + 0.004 && z < hi - 0.004 ? [z] : [])), hi], ts = [t0, ...places.filter((t) => t > t0 + 0.02 && t < t1 - 0.02), t1], sheet = zs.flatMap((z) => ts.map((t) => add(on(z, t), scale(normal(z, t), lift)))), m = ts.length, tris: [number, number, number][] = [];
    for (let i = 0; i + 1 < zs.length; i++) for (let j = 0; j + 1 < m; j++) { const q = i * m + j; tris.push([q, q + 1, q + m + 1], [q, q + m + 1, q + m]); }
    b.mesh(brush, sheet, tris, 48);
  };
  const both = (brush: Brush, z0: number, z1: number, t0: number, t1: number, lift?: number): void => { patch(brush, z0, z1, t0, t1, lift); patch(brush, z0, z1, 16 - t1, 16 - t0, lift); };
  holes.forEach(([z0, z1, t0, t1]) => patch(glass, z0, z1, t0, t1, -0.002));
  // The panes in front and behind are glued onto a black edge.
  for (const [z0, z1, t0, t1] of [holes[0]!, ...(van ? [] : [dimmed[0]!])]) { patch(black, z0, z0 - 0.03, t0, t1, 0.0006); patch(black, z1 + 0.05, z1, t0, t1, 0.0006); patch(black, z0 - 0.03, z1 + 0.05, t0, t0 + 0.14, 0.0006); patch(black, z0 - 0.03, z1 + 0.05, t1 - 0.14, t1, 0.0006); }
  // Pillars between the side windows, and the rubber that holds the glass.
  others.forEach(([z0], i) => both(black, style.sides[i]![1], z0, 3.22, 5.82, 0.0012));
  const [glassed, ends] = [first![0], style.sides.at(-1)![1]]; both(gap, glassed, ends, 5.8, 5.88, 0.003);
  others.forEach(([z0], i) => { const z = (style.sides[i]![1] + z0) / 2; both(gap, z + 0.004, z - 0.004, 3.22, 5.82, 0.0045); });
  if (kind === 1) both(chrome, glassed + 0.02, ends, 3.12, 3.21, 0.006); both(trim, glassed + 0.02, ends, 3.03, kind === 1 ? 3.12 : 3.21, 0.005);
  cabin();
  // Shut lines: doors, bonnet, tailgate, bumpers, and the skirts.
  const ledge = -half + 0.0675, seam = (z: number, t0: number, t1: number): void => both(gap, z - 0.0025, z + 0.0025, t0, t1, 0.0022), over = (z: number, t0: number, wide = 0.006): void => patch(gap, z, z - wide, t0, 16 - t0, 0.0022);
  for (const z of style.doors) seam(z, 0.12, van && z < 0 ? 5.9 : 3.03);
  both(gap, style.doors[0]!, style.doors.at(-1)!, 0.12, 0.15, 0.0022); both(gap, screen[0] + 0.05, half - 0.13, 5.72, 5.76, 0.0022); patch(trim, screen[0] + 0.03, screen[0] + 0.075, 5.6, 10.4, 0.003); over(half - 0.13, 5.74); if (!van) over(ledge, 1.9, 0.005); seam(axles[0] + arch + 0.09, 0.2, 2); seam(axles[1] - arch - 0.07, 0.2, 1.9);
  if (van) { both(trim, style.doors[1]! - 0.05, -half + 0.3, 3.02, 3.12, 0.007); both(gap, -half + 0.15, -half + 0.146, 1.9, 5.9, 0.0022); }
  both(trim, axles[0] - arch - 0.001, axles[1] + arch + 0.001, 0, 0.3, 0.006); both(trim, half, axles[0] + arch + 0.012, 0, 0.42, 0.006); both(trim, -half, axles[1] - arch - 0.012, 0, 0.8, 0.006);

  /**
   * A lamp let into a corner of the body: `f` is 1 at the nose and -1 at the tail, `s` the side, `slant` tells how far round the corner one stands to see it square on. Its outline
   * runs outward from `u0` over `span`, `mid` and `wide` being its middle line and half its height. All its layers follow one grid that is cast onto the skin, so none cuts another.
   */
  const lamp = (c: Vec3, s: 1 | -1, f: 1 | -1, slant: number, u0: number, span: number, mid: (a: number) => number, wide: (a: number) => number) => {
    const into: Vec3 = [-s * Math.sin(slant), 0, -f * Math.cos(slant)], away: Vec3 = [s * Math.cos(slant), 0, -f * Math.sin(slant)], near = faces.filter((t) => t.some((k) => { const q = points[k]!; return Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2]) < 0.75; })), nu = b.segments(12, 8), nv = 4;
    // Those faces, made ready for the rays below: a corner of each, two of its sides, and what of the crossing is the same for every ray.
    const ready = new Float64Array(near.length * 13), [ix, iy, iz] = into;
    let end = 0;
    for (const [i, j, k] of near) { const a = points[i]!, e1 = subtract(points[j]!, a), e2 = subtract(points[k]!, a), h = cross(into, e2), d = dot(e1, h); if (Math.abs(d) < 1e-9) continue; ready.set([...a, ...e1, ...e2, ...h, d], end); end += 13; }
    const skin = (u: number, v: number): Vec3 => {
      const from = add(add(c, add(scale(away, u), [0, v, 0])), scale(into, -1)), [x, y, z] = from;
      let far = 1;
      for (let k = 0; k < end; k += 13) {
        const ox = x - ready[k]!, oy = y - ready[k + 1]!, oz = z - ready[k + 2]!, d = ready[k + 12]!, q = (ox * ready[k + 9]! + oy * ready[k + 10]! + oz * ready[k + 11]!) / d;
        if (q < -1e-4) continue;
        const ax = ready[k + 3]!, ay = ready[k + 4]!, az = ready[k + 5]!, wx = oy * az - oz * ay, wy = oz * ax - ox * az, wz = ox * ay - oy * ax, r = (ix * wx + iy * wy + iz * wz) / d;
        if (r < -1e-4 || q + r > 1.0001) continue;
        const t = (ready[k + 6]! * wx + ready[k + 7]! * wy + ready[k + 8]! * wz) / d;
        if (t > 0.2 && t < 1.8 && (far === 1 || t < far)) far = t;
      }
      return add(from, scale(into, far));
    };
    const up = (a: number, j: number): number => mid(a) + wide(a) * (2 * j / nv - 1);
    /** Where along a row the body has its edge, from 0 to 1; -1 where it runs on smoothly. */
    const bend = (j: number): number => {
      const fine = 40, deep = Array.from({ length: fine + 1 }, (_, i) => dot(subtract(skin(u0 + span * i / fine, up(i / fine, j)), c), into));
      let at = 0, most = span * 0.004;
      for (let i = 2; i < fine - 1; i++) { const turn = deep[i - 1]! - 2 * deep[i]! + deep[i + 1]!; if (turn > most) { most = turn; at = i; } }
      if (at === 0) return -1;
      const before = deep[at - 1]! - deep[at - 2]!, after = deep[at + 2]! - deep[at + 1]!;
      return clamp((deep[at + 1]! - (at + 1) * after - deep[at - 1]! + (at - 1) * before) / (before - after), at - 1, at + 1) / fine;
    };
    // One column of the grid runs down that edge, so no layer cuts the corner off.
    const bends = Array.from({ length: nv + 1 }, (_, j) => bend(j)), core = bends[nv / 2]!, turn = clamp(Math.round(core * nu), 1, nu - 1);
    const column = (i: number, j: number): number => { if (core < 0) return i / nu; const at = Math.abs(bends[j]! - core) > 0.15 ? core : bends[j]!; return i <= turn ? at * i / turn : at + (1 - at) * (i - turn) / (nu - turn); };
    const cast = Array.from({ length: nv + 1 }, (_, j) => Array.from({ length: nu + 1 }, (_, i) => { const a = column(i, j); return skin(u0 + span * a, up(a, j)); })), proud = cast.map((row) => row.map(() => 0));
    // Where the skin bulges between the points, those around the bulge stand off as far.
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = column(i, j), e = column(i + 1, j + 1), at = skin(u0 + span * (a + e) / 2, (up(a, j) + up(e, j + 1)) / 2), sunk = dot(subtract(scale(add(cast[j]![i]!, cast[j + 1]![i + 1]!), 0.5), at), into);
      for (const [q, k] of [[j, i], [j, i + 1], [j + 1, i], [j + 1, i + 1]] as const) proud[q]![k] = Math.max(proud[q]![k]!, sunk);
    }
    cast.forEach((row, j) => row.forEach((at, i) => { row[i] = add(at, scale(into, -proud[j]![i]!)); }));
    /** A point of the lamp, `a` outward and `e` upward from 0 to 1, `lift` above the skin. */
    const on = (a: number, e: number, lift: number): Vec3 => { const x = clamp(a) * nu, y = clamp(e) * nv, i = Math.min(nu - 1, Math.floor(x)), j = Math.min(nv - 1, Math.floor(y)), p = x - i, q = y - j, [k, l, m, o] = [cast[j]![i]!, cast[j]![i + 1]!, cast[j + 1]![i]!, cast[j + 1]![i + 1]!]; return [0, 1, 2].map((n) => (k[n]! * (1 - p) + l[n]! * p) * (1 - q) + (m[n]! * (1 - p) + o[n]! * p) * q - into[n]! * lift) as unknown as Vec3; };
    const sheet = (brush: Brush, [a0, a1, e0, e1]: readonly [number, number, number, number], lift: (a: number, e: number) => number): void => {
      // Every layer has its points on the lines of the grid, and so keeps its distance from the others.
      const lines = (from: number, to: number, n: number): number[] => [from, ...Array.from({ length: n - 1 }, (_, i) => (i + 1) / n).filter((q) => q > from + 0.2 / n && q < to - 0.2 / n), to], over = lines(a0, a1, nu), along = lines(e0, e1, nv), columns = over.length - 1, layers = along.length - 1;
      const dots: Vec3[] = [], tris: [number, number, number][] = [];
      for (const e of along) for (const a of over) dots.push(on(a, e, lift(a, e)));
      for (let j = 0; j < layers; j++) for (let i = 0; i < columns; i++) { const q = j * (columns + 1) + i, m = q + columns + 1; tris.push(...(s * f > 0 ? [[q, q + 1, m + 1], [q, m + 1, m]] : [[q, m + 1, q + 1], [q, m, m + 1]]) as [number, number, number][]); }
      b.mesh(brush, dots, tris, 70);
    };
    /** Something round that looks out of it. */
    const facing = (a: number, e: number, lift: number, build: () => void): void => { const o = on(a, e, lift); b.along(o, add(o, scale(into, -0.1)), build); };
    return { sheet, facing };
  };
  const bright = p.paint({ finish: 'gloss', color: '#eef2f3' }), red = p.paint({ finish: 'gloss', color: '#b3150f' }), deep = p.paint({ finish: 'gloss', color: '#4d0808' }), lens = p.paint({ finish: 'gloss', color: '#59646b' }), swell = (a: number, e: number): number => (1 - Math.pow(clamp(Math.abs(2 * a - 1)), 6)) * (1 - Math.pow(clamp(Math.abs(2 * e - 1)), 4)), arc = (a: number, from: number, over: number, k: number): number => Math.pow(Math.sin(Math.PI * clamp(from + a * over)), k);
  mirror((s) => {
    // Head lamps: two units with chrome bowls in a black bay that sweeps back round the corner, a light that runs along its foot, and a clear cover that swells over all of it.
    const long = van ? 0.375 : 0.455, tall = van ? 0.184 : 0.132, eye = lamp(on(half - (van ? 0.15 : 0.13), s > 0 ? 2.72 : 13.28), s, 1, van ? 0.62 : 0.7, -long * 0.54, long, (a) => (van ? -0.075 + 0.13 * a : -0.032 + 0.085 * a), (a) => tall / 2 * arc(a, 0.1, 0.84, 0.55)), unit2 = (a: number, e: number, r: number): void => eye.facing(a, e, 0.0095, () => {
      b.lathe(chrome, [0, 0, 0], [[r, -0.005], [r * 0.97, 0.006], [r * 0.85, 0.002], [r * 0.62, -0.0025]], b.segments(18, 12), 32); b.lathe(lens, [0, 0, 0], [[r * 0.64, -0.003], [r * 0.52, 0.0065], [0, 0.011]], b.segments(14, 10), 60);
    });
    eye.sheet(black, [0, 1, 0, 1], (a, e) => 0.0035 + 0.0025 * swell(a, e)); unit2(0.34, 0.53, van ? 0.052 : 0.04); unit2(0.61, 0.53, van ? 0.048 : 0.037);
    eye.sheet(bright, [0.08, 0.95, 0.09, 0.155], () => 0.0085); eye.sheet(metal, [0.76, 0.92, 0.36, 0.7], () => 0.0085); eye.sheet(glass, [0.012, 0.988, 0.05, 0.95], (a, e) => 0.006 + 0.021 * swell(a, e));
    // Fog lamp in its own dark niche low in the bumper.
    const low = lamp(on(half - 0.1, s > 0 ? 1.05 : 14.95), s, 1, 0.55, -0.085, 0.17, () => 0, (a) => 0.047 - 0.014 * a); low.sheet(trim, [0, 1, 0, 1], (a, e) => 0.003 + 0.004 * swell(a, e));
    low.facing(0.5, 0.52, 0.0095, () => { b.lathe(chrome, [0, 0, 0], [[0.031, -0.005], [0.029, 0.004], [0.024, 0]], b.segments(14, 9), 32); b.lathe(bright, [0, 0, 0], [[0.0245, -0.001], [0.017, 0.004], [0, 0.006]], b.segments(12, 9), 60); });
    // Tail lamps: a shell of red plastic that swells out of a black joint, darker inside, with brighter bars and a clear reversing light.
    const c = on(-half + (van ? 0.1 : 0.19), van ? (s > 0 ? 2.35 : 13.65) : s > 0 ? 2.72 : 13.28), h = kind === 3 ? 0.276 : 0.216, up = kind === 3 ? 0.06 : 0.02, tail = van ? lamp(c, s, -1, 0.72, -0.081, 0.162, () => up, () => h) : lamp(c, s, -1, 0.62, -0.212, 0.476, (a) => -0.03 + 0.075 * a, (a) => 0.074 * arc(a, 0.16, 0.76, 0.5));
    const shell = (a: number, e: number): number => 0.0045 + (van ? 0.012 * (1 - Math.pow(2 * a - 1, 4)) * (1 - Math.pow(2 * e - 1, 10)) : 0.011 * swell(a, e)), bar2 = (brush: Brush, a0: number, a1: number, e0: number, e1: number): void => tail.sheet(brush, [a0, a1, e0, e1], (a, e) => shell(a, e) + (van ? 0.003 : 0.0075));
    tail.sheet(black, [0, 1, 0, 1], () => 0.003); tail.sheet(deep, van ? [0.045, 0.955, 0.014, 0.986] : [0.015, 0.985, 0.05, 0.95], shell);
    if (van) { bar2(red, 0.1, 0.9, 0.64, 0.96); bar2(p.paint({ finish: 'gloss', color: '#b5530f' }), 0.1, 0.9, 0.51, 0.62); bar2(bright, 0.1, 0.9, 0.37, 0.49); bar2(red, 0.1, 0.9, 0.04, 0.35); }
    else { bar2(red, 0.09, 0.93, 0.58, 0.8); bar2(red, 0.4, 0.9, 0.2, 0.38); bar2(bright, 0.11, 0.35, 0.21, 0.37); }
  });
  if (van) for (const a of axles) both(trim, a - arch + 0.004, a + arch - 0.004, 0, 0.35, 0.006);
  for (const a of axles) mirror((s) => {
    // Wheel house, the rolled edge of the arch, and the wheel.
    const rolled = Array.from({ length: bow + 1 }, (_, i): Vec3 => { const q = i / bow * Math.PI, [x, y, z] = at(a + Math.cos(q) * arch, false)[0]!; return [s * (x - 0.002), y, z]; }), down = ([x, , z]: Vec3): Vec3 => [x - s * 0.012, ground + 0.02, z], edge = [down(rolled[0]!), ...rolled, down(rolled.at(-1)!)], m = edge.length, inside = edge.map(([x, y, z]): Vec3 => [x - s * 0.32, y, z]), strip: [number, number, number][] = [];
    for (let i = 0; i + 1 < m; i++) strip.push(...(s > 0 ? [[i, i + m + 1, i + 1], [i, i + m, i + m + 1]] : [[i, i + 1, i + m + 1], [i, i + m + 1, i + m]]) as [number, number, number][]);
    b.mesh(gap, [...edge, ...inside], strip, 60);
    b.polygon(gap, s > 0 ? [...inside].reverse() : inside, { bake: false });
    b.tube(van ? trim : paint, rolled.map(([x, y, z]): Vec3 => [x - s * 0.004, y, z]), van ? 0.011 : 0.0075, { segments: 3, caps: false });
    roadWheel(p, [s * (at(a, true).at(-1)![0] * -1 - 0.108), tyre, a], s, tyre, van ? 6 : 5, !van, van ? p.paint({ finish: 'aluminium', color: '#989da0' }) : metal);
  });
  // A dark belly between the wheels, and what hangs from it.
  b.quad(gap, [-style.width / 2 + 0.12, ground + 0.045, -half + 0.16], [style.width - 0.24, 0, 0], [0, 0, style.length - 0.32], { bake: false });
  // Nose and tail: the lip under the bumper, and the plates.
  const nose = half + 0.004, tail = -half - 0.004, aft = sill(-half, true);
  /** A flat panel on the nose or the tail, given by its right-hand corners. */
  const front = (brush: Brush, z: number, corners: readonly (readonly [number, number])[]): void => { const s = Math.sign(z), line = [...corners.map(([x, y]): Vec3 => [s * x, y, z]), ...[...corners].reverse().map(([x, y]): Vec3 => [-s * x, y, z])]; b.polygon(brush, line, { bake: false }); };
  { const [q0, q1] = [on(half, 0), on(half, 0.42)]; front(trim, nose + 0.001, [[q0[0] + 0.004, q0[1] - 0.001], [q1[0] + 0.005, q1[1] + 0.001]]); }
  const plate = p.paint({ finish: 'gloss', color: '#e8e6da' }), ink = p.paint({ finish: 'gloss', color: '#1d2733' }), figures = Array.from({ length: 6 }, (_, i) => { const from = i < 3 ? LETTERS : FIGURES; return from[Math.floor(p.random() * from.length)]!; }), number = (z: number, y: number): void => {
    const s = Math.sign(z), face = z + s * 0.0105, w = 0.036, h = 0.062, line = 0.0095, foot = y + 0.021;
    b.box(gap, [-0.268, y - 0.008, z - 0.006], [0.268, y + 0.112, z + 0.006], LOOSE); b.box(plate, [-0.26, y, z + s * 0.007 - 0.002], [0.26, y + 0.104, z + s * 0.007 + 0.002], LOOSE);
    // Read from outside, so from the left of whoever stands before it.
    figures.forEach((strokes, i) => { const left = -0.2 + i * 0.062 + (i > 2 ? 0.035 : 0); for (const k of strokes) { const [u0, u1, v0, v1] = ([[0, w, h - line, h], [0, line, h / 2, h], [w - line, w, h / 2, h], [0, w, (h - line) / 2, (h + line) / 2], [0, line, 0, h / 2], [w - line, w, 0, h / 2], [0, w, 0, line], [0, line, 0, h], [w - line, w, 0, h]] as const)[k]!; b.quad(ink, [s * (left + u0), foot + v0, face], [s * (u1 - u0), 0, 0], [0, v1 - v0, 0], LOOSE); } });
  };
  number(nose - 0.003, low + 0.205);
  // Tail: a dark lower valance with reflectors, the plate, a grip for the hatch and its high stop light.
  const [v0, v1] = [on(-half, 0), on(-half, 0.8)]; front(trim, tail + 0.001, [[v0[0] + 0.004, v0[1] - 0.001], [v1[0] + 0.005, v1[1] + 0.001], [v1[0] * 0.74, v1[1] + 0.022]]); mirror((s) => b.box(red, [s * plan(-half) * 0.8 - 0.055, aft + 0.165, tail - 0.002], [s * plan(-half) * 0.8 + 0.055, aft + 0.195, tail + 0.004], LOOSE)); number(tail + 0.004, van ? aft + 0.15 : aft + 0.17);
  const hatch = belt(ledge) + 0.115, face = van ? back[1] : -half + 0.1, bumper = belt(-half + 0.0675) + 0.02;
  b.box(van ? gap : chrome, [van ? 0.03 : -0.17, van ? bumper + 0.34 : hatch, face - 0.028], [van ? 0.16 : 0.17, van ? bumper + 0.37 : hatch + 0.018, face + 0.03], { bevel: 0.003, ...LOOSE });
  if (van) {
    for (const [z0, z1, t0, t1] of dimmed.slice(0, 2)) { const w = (z0 - z1) * 0.045; patch(gap, z0 + w, z0 - w * 0.5, t0, t1, 0.0035); patch(gap, z1 + w * 0.5, z1 - w, t0, t1, 0.0035); const e = 0.035; patch(gap, z0 + w, z1 - w, t0 - e, t0 + 0.02, 0.0035); patch(gap, z0 + w, z1 - w, t1 - 0.02, t1 + e, 0.0035); }
    patch(gap, -half + 0.19, back[1] - 0.006, 7.994, 8.006, 0.0025); b.box(gap, [-plan(back[1]) * 0.94, through(style.top)(-half + 0.05) + 0.004, back[1] - 0.016], [plan(back[1]) * 0.94, through(style.top)(-half + 0.05) + 0.01, back[1] + 0.003], LOOSE);
  } else patch(red, back[0] + 0.055, back[0] + 0.03, 7.6, 8.4, 0.006);
  // Mirrors, handles, wipers and an aerial.
  const [mz] = style.sides[0]!;
  mirror((s) => {
    const t = s > 0 ? 3.35 : 12.65, o = on(mz - 0.05, t), shell = add(o, [s * 0.115, 0.055, 0.02]);
    bar(b, trim, add(o, [0, 0.005, 0]), add(shell, [-s * 0.05, -0.03, 0]), 0.03, 0.022, { bevel: 0.004 }); limb(b, paint, [{ at: add(shell, [-s * 0.07, 0, 0]), wide: 0.03, deep: 0.05 }, { at: shell, wide: 0.036, deep: 0.062 }, { at: add(shell, [s * 0.065, 0.004, -0.012]), wide: 0.028, deep: 0.048 }], { side: [0, 0, 1], segments: 10, spans: 1, rings: 1, dome: 0.5, square: 0.8 });
    b.place(add(shell, [0, 0, -0.034]), 180 + s * 6, () => { b.box(trim, [-0.074, -0.051, -0.004], [0.074, 0.051, 0.007], { bevel: 0.004, ...LOOSE }); b.box(p.paint({ finish: 'chrome' }, 'mirror'), [-0.066, -0.043, 0.004], [0.066, 0.043, 0.0085], LOOSE); });
    for (const z of style.handles) { const h = on(z, s > 0 ? 2.55 : 13.45); b.tube(kind === 1 ? chrome : paint, [add(h, [0, 0, 0.09]), add(h, [s * 0.026, 0.004, 0.072]), add(h, [s * 0.026, 0.004, -0.072]), add(h, [0, 0, -0.09])], 0.0095, { segments: 4 }); }
  });
  const wiper = (x: number, long: number): void => { const from = add(on(screen[0] + 0.02, 8 - x * 2), [0, 0.012, 0]), to = add(on(screen[0] - 0.13, 8 - (x + long) * 2), [0, 0.014, 0.008]); b.tube(gap, [from, add(scale(add(from, to), 0.5), [0, 0.012, 0.012]), to], 0.005, { segments: 5 }); };
  wiper(-0.5, 0.75); wiper(0.12, 0.62);
  if (!van) { const [, y, z] = on(back[0] + 0.16, 8); b.mesh(black, [[0, y - 0.004, z + 0.09], [0.017, y - 0.006, z - 0.02], [0.013, y - 0.004, z - 0.075], [-0.013, y - 0.004, z - 0.075], [-0.017, y - 0.006, z - 0.02], [0, y + 0.052, z - 0.066]], [[0, 5, 4], [0, 1, 5], [1, 2, 5], [2, 3, 5], [3, 4, 5]], 40); }
  if (kind === 1) mirror((s) => { const at = (z: number, up = 0.034): Vec3 => add(on(z, s > 0 ? 6.25 : 9.75), [0, up, 0]), [z0, z1] = [-0.14, -1.72]; b.tube(metal, Array.from({ length: 9 }, (_, i): Vec3 => { const k = i / 8; return at(z0 + (z1 - z0) * k, 0.036 * Math.pow(Math.sin(Math.PI * clamp(k * 0.96 + 0.02)), 0.3)); }), 0.0115, { segments: 4 }); });
  if (!van) { const w0 = on(back[1] + 0.02, 8), w1 = on(back[1] + 0.13, 7.35); b.tube(gap, [add(w0, [0, 0.012, -0.012]), add(w1, [0, 0.012, -0.014])], 0.005, { segments: 5 }); b.cylinder(gap, add(w0, [0, 0, 0]), add(w0, [0, 0.012, -0.02]), 0.018, { segments: 12 }); }

  /** Lining, dashboard, wheel and front seats, dark as they look through glass by day. */
  function cabin(): void {
    const rear = first![1] - (van ? 0.12 : 0.55), lining = p.paint({ finish: 'linen', color: '#38393a' }), board = p.paint({ finish: 'plastic', color: '#17181a' }), cloth = p.paint({ finish: 'linen', color: '#232528' }), floor = ground + 0.2;
    const zs = [...new Set([...screen, rear, ...first!, (screen[0] + screen[1]) / 2])].filter((z) => z >= rear - 1e-6).sort((q, r) => q - r), ts = [3, 3.22, 4.5, 5.82, 6.25, 8, 9.75, 10.18, 11.5, 12.78, 13], m = ts.length, sheet = zs.flatMap((z) => ts.map((t) => add(on(z, t), scale(normal(z, t), -0.02)))), tris: [number, number, number][] = [];
    for (let i = 0; i + 1 < zs.length; i++) for (let j = 0; j + 1 < m; j++) { const q = i * m + j; if (!open((zs[i]! + zs[i + 1]!) / 2, (ts[j]! + ts[j + 1]!) / 2)) tris.push([q, q + m + 1, q + 1], [q, q + m, q + m + 1]); }
    b.mesh(lining, sheet, tris, 60);
    const wide = plan(0) * 0.94, z0 = screen[0] + 0.02, high = belt(screen[0]), tail = plan(rear) * 0.94;
    b.polygon(board, [[-wide, floor, z0], [wide, floor, z0], [tail, floor, rear], [-tail, floor, rear]], { bake: false });
    for (const s of [1, -1] as const) b.polygon(board, ((line: Vec3[]) => (s > 0 ? line.reverse() : line))([[s * wide, floor, z0], [s * tail, floor, rear], [s * tail, belt(rear), rear], [s * wide, high, z0]]), { bake: false });
    // Behind the seats it is dark, in the outline of the body.
    const line = [3, 4.5, 5.82, 6.25, 8, 9.75, 10.18, 11.5, 13].map((t): Vec3 => { const [x, y] = on(rear, t); return [x * 0.985, y - 0.012, rear]; }); b.polygon(board, [[-tail, floor, rear], [tail, floor, rear], ...line], { bake: false });
    b.box(board, [-wide + 0.02, high - 0.32, screen[0] - 0.5], [wide - 0.02, high + 0.01, z0], { bevel: 0.05, ...LOOSE });
    const at = first![1] + (van ? 0.16 : 0.12), seat = belt(at) - 0.36;
    for (const x of [-0.37, 0.37]) {
      b.place([x, seat, at], 0, () => {
        limb(b, cloth, [{ at: [0, 0.03, 0], wide: 0.225, deep: 0.06 }, { at: [0, 0.32, 0], wide: 0.24, deep: 0.068 }, { at: [0, 0.57, 0], wide: 0.175, deep: 0.05 }], { segments: 10, spans: 1, square: 0.55, dome: 0.7 }); b.ellipsoid(cloth, [0, 0.725, 0], [0.135, 0.088, 0.048], { segments: 9 });
        for (const q of [-0.05, 0.05]) b.cylinder(chrome, [q, 0.58, 0], [q, 0.67, 0], 0.006, { segments: 4, bevel: 0, caps: false });
      }, { pitch: -12 });
      b.box(cloth, [x - 0.24, seat - 0.1, at], [x + 0.24, seat + 0.05, at + 0.5], { ...LOOSE, bevel: 0.03, skip: ['B', 'N'] });
    }
    const hoop = b.segments(22, 12);
    b.place([0.37, high + 0.02, screen[0] - 0.62], 0, () => { b.tube(board, Array.from({ length: hoop }, (_, i): Vec3 => [Math.cos(i / hoop * TAU) * 0.18, Math.sin(i / hoop * TAU) * 0.18, 0]), 0.014, { segments: 6, closed: true }); b.box(board, [-0.17, -0.03, -0.012], [0.17, 0.03, 0.02], { bevel: 0.01, ...LOOSE }); }, { pitch: -24 });
  }
}
