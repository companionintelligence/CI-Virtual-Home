import { CLEAR, fingerprint, OCTAVE, TILTS, type LightHeader } from '../../src/light/file';
import { FIELDS, layoutOf, type Grid } from '../../src/light/layout';
import { PlaneCoder, type Fineness } from '../../src/light/planes';
import type { HomePlan } from '../../src/scene/plan';
import type { Baked } from './bake';
import { DAY, DECK, FIRE, HOURS, LAMPS, PARTS, SUN } from './scene';
import { Writer } from './writer';

/** How finely each kind of plane is told; errors on small triangles hide in their detail. A bare wall shows how warm its light is before how bright. */
const BRIGHT: Fineness = { charts: [20, 15, 10, 7], mesh: [80, 60, 48, 34, 24, 20] }, TONE: Fineness = { charts: [12, 9, 6, 5], mesh: [48, 36, 29, 21, 16, 13] }, FLAME: Fineness = { charts: [32, 24, 16, 12], mesh: [160, 120, 96, 68, 48, 40] }, OVERCAST: Fineness = { charts: [32, 24, 16, 12], mesh: [96, 72, 58, 42, 32, 26] }, SUNNY: Fineness = { charts: [30, 20, 14, 10], mesh: [160, 120, 95, 70, 52, 42] }, WAY: Fineness = { charts: [0, 0, 24, 16], mesh: [] };
const DARK: LightHeader['dark'] = [3e-4, 0.1, 0.1];
/** An hour whose sky is dimmer than usual where a point looks takes some light away, but never this near to all of it. */
const LEAST = 0.15, MARK = 5;

/** The main directions of a cloud of points around its middle, the longest first, by Jacobi's turns. */
function directions(cloud: readonly Float32Array[]): { mean: number[]; axes: number[][] } {
  const n = cloud.length, count = cloud[0]!.length, mean = cloud.map((c) => c.reduce((a, b) => a + b, 0) / count), spread = cloud.map((a, i) => cloud.map((b, j) => { let sum = 0; for (let k = 0; k < count; k += 3) sum += (a[k]! - mean[i]!) * (b[k]! - mean[j]!); return sum * 3 / count; })), axes: number[][] = cloud.map((_, i) => cloud.map((__, j) => (i === j ? 1 : 0)));
  for (let round = 0; round < 40; round++) for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
    const off = spread[p]![q]!;
    if (Math.abs(off) < 1e-12) continue;
    const half = (spread[q]![q]! - spread[p]![p]!) / (2 * off), t = (half < 0 ? -1 : 1) / (Math.abs(half) + Math.sqrt(half * half + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
    for (let k = 0; k < n; k++) { const x = spread[k]![p]!, y = spread[k]![q]!; spread[k]![p] = c * x - s * y; spread[k]![q] = s * x + c * y; }
    for (let k = 0; k < n; k++) { const x = spread[p]![k]!, y = spread[q]![k]!; spread[p]![k] = c * x - s * y; spread[q]![k] = s * x + c * y; }
    for (let k = 0; k < n; k++) { const x = axes[p]![k]!, y = axes[q]![k]!; axes[p]![k] = c * x - s * y; axes[q]![k] = s * x + c * y; }
  }
  return { mean, axes: axes.map((axis, i) => ({ axis, long: spread[i]![i]! })).sort((a, b) => b.long - a.long).map(({ axis }) => axis) };
}

const rounded = (v: number): number => Math.round(v * 1e4) / 1e4;

const coarser = ({ charts: [near, two, four, far], mesh }: Fineness, by: number): Fineness => { const step = (s: number): number => Math.round(s * by); return { charts: [step(near), step(two), step(four), step(far)], mesh: mesh.map(step) }; };

/** Puts a home's light in the order and the bytes of its file. `by`: how many times coarser than usual it is told. */
export function packLight(plan: HomePlan, { texels, vertices, ways, ground, grid: field }: Baked, by = 1, sizes: Record<string, number> = {}): Uint8Array {
  const grid: Grid = { ...field, rows: field.rows * FIELDS }, layout = layoutOf(plan), { charts, points, texels: onCharts, vertices: onMeshes } = layout, { width } = plan.atlas, count = onCharts + onMeshes + grid.columns * grid.rows, light = new Float32Array(count * PARTS), lean = new Float32Array(onCharts * 8);
  for (let c = 0; c < charts.length; c += 4) for (let y = 0, w = charts[c + 1]!, h = charts[c + 2]!; y < h; y++) {
    const from = charts[c + 3]! + y * width, to = charts[c]! + y * w;
    light.set(texels.subarray(from * PARTS, (from + w) * PARTS), to * PARTS);
    // Relief does not show on a strip two texels wide.
    if (w > 2 && h > 2) lean.set(ways.subarray(from * 8, (from + w) * 8), to * 8);
  }
  const told = new Uint8Array(onMeshes);
  points.forEach((own, b) => { own.forEach((p, v) => { if (p >= 0 && !told[p]) { told[p] = 1; light.set(vertices[b]!.subarray(v * PARTS, (v + 1) * PARTS), (onCharts + p) * PARTS); } }); });
  light.set(ground, (onCharts + onMeshes) * PARTS);

  const plane = (read: (o: number) => number): Int16Array => Int16Array.from({ length: count }, (_, i) => Math.max(-32000, Math.min(32000, Math.round(read(i * PARTS))))), gray = (o: number): number => 0.2126 * light[o]! + 0.7152 * light[o + 1]! + 0.0722 * light[o + 2]!;
  const colored = (part: number, least: number): Int16Array[] => { const tone = (o: number, c: number): number => Math.log2((light[o + part + c]! + least) / (light[o + part + 1]! + least)) * OCTAVE / 2; return [plane((o) => Math.log2(1 + gray(o + part) / least) * OCTAVE), plane((o) => tone(o, 0) - tone(o, 2)), plane((o) => tone(o, 0) + tone(o, 2))]; };
  const sunny = HOURS.map((_, h) => Float32Array.from({ length: count }, (__, i) => Math.log2(Math.max(LEAST, 1 + CLEAR * light[i * PARTS + SUN + h]! / (gray(i * PARTS + DAY) + DARK[0]))))), { mean, axes } = directions(sunny), parts = HOURS.map((_, h) => h).map((k) => axes[k]!.map(rounded)), usual = mean.map(rounded);
  const planes: [string, Fineness, Int16Array][] = [];
  for (const [name, part, least] of [['day', DAY, DARK[0]], ['lamps', LAMPS, DARK[1]]] as const) colored(part, least).forEach((p, i) => planes.push([i === 0 ? name : `${name} color`, i === 0 ? BRIGHT : TONE, p]));
  planes.push(['fire', FLAME, plane((o) => Math.log2(1 + light[o + FIRE]! / DARK[2]) * OCTAVE)]);
  planes.push(['deck', OVERCAST, plane((o) => Math.log2((light[o + DECK]! + DARK[0]) / (gray(o + DAY) + DARK[0])) * OCTAVE)]);
  parts.forEach((axis) => planes.push(['sun', SUNNY, Int16Array.from({ length: count }, (_, i) => { let sum = 0; for (let h = 0; h < axis.length; h++) sum += (sunny[h]![i]! - usual[h]!) * axis[h]!; return Math.round(sum * OCTAVE); })]));
  for (const part of [0, 4]) for (let k = 0; k < 3; k++) planes.push(['ways', WAY, Int16Array.from({ length: count }, (_, i) => (i < onCharts ? Math.round(lean[i * 8 + part + k]! * lean[i * 8 + part + 3]! * TILTS) : 0))]);

  for (const plane of planes) plane[1] = coarser(plane[1], by);
  const header: LightHeader = { version: 5, plan: fingerprint(plan).map(rounded), grid, hours: [...HOURS], dark: DARK, mean: usual, parts: HOURS.map((_, h) => h).map((k) => parts[k]!), planes: planes.map(([, fineness]) => fineness), mark: MARK };
  const writer = new Writer(), coder = new PlaneCoder(writer, layout, grid, (model, off) => writer.pick(model, off));
  for (const [name, fineness, values] of planes) { const before = writer.length; coder.plane(fineness, values); writer.number(0, MARK); sizes[name] = (sizes[name] ?? 0) + writer.length - before; }
  const words = new TextEncoder().encode(JSON.stringify(header)), body = writer.finish(), out = new Uint8Array(4 + words.length + body.length);
  sizes['header'] = words.length;
  new DataView(out.buffer).setUint32(0, words.length, true);
  out.set(words, 4); out.set(body, 4 + words.length);
  return out;
}
