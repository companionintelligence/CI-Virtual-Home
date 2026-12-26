import { bakePlain, CHART, CURVE, GROUP, LAMP, SAMPLES, WORK, type BakeInput } from '../../wasm/bake';
import { bakeFast } from '../../wasm/fastBake';
import type { Luminaire, LuminaireKind } from '../plan';
import { cross, length, unit, type Aabb, type Chart, type Vec3 } from './MeshBuilder';

/**
 * Baked shading of a home's flat surfaces, packed into one small texture read through UV2. The first byte of a texel is how open that point is to
 * its surroundings, the second how much of its own zone's lamplight gets past everything that stands in the way.
 */
export interface OcclusionAtlas { width: number; height: number; /** Bytes a texel. */ channels: 2; data: Uint8Array<ArrayBuffer>; /** Per chart: x, y, width, height in texels. */ slots: Int32Array<ArrayBuffer>; /** First of four rows running from dark to open, for parts that carry their own shade. */ shadeRow: number }
export interface OcclusionOptions { texelsPerMetre: number; rays: number; reach: number; width: number }

export const OCCLUSION_DEFAULTS: OcclusionOptions = { texelsPerMetre: 8, rays: 24, reach: 1.1, width: 1024 };
/** Metres a point is held off its own surface. */
const LIFT = 0.006;

/** A recessed downlight's candela over the angle from its axis, as rendering/tsl/zoneLighting.ts draws it. */
export const downlightCurve = (cosine: number): number => {
  const t = Math.max(0, 1 - cosine), squared = 2 * t * (1 + t / 6) * 3282.8, edge = Math.min(1, Math.max(0, (52 - Math.sqrt(squared)) / 14));
  return (0.72 * Math.exp(-squared / 441) + 0.28 * cosine) * edge * edge * (3 - 2 * edge);
};
const ease = (from: number, to: number, v: number): number => { const t = Math.min(1, Math.max(0, (v - from) / (to - from))); return t * t * (3 - 2 * t); };
/** What leaves a cloth shade: the glow of the cloth, and the open end within about 52 degrees. Nothing at a right angle, where the other end takes over. */
const shadeCurve = (cosine: number): number => (cosine > 0 ? 0.3 + 0.7 * ease(0.5, 0.72, cosine) : 0);
/** An opaque hood, white inside, that hides the bulb from about 65 degrees on. */
const domeCurve = (cosine: number): number => (0.35 + 0.65 * cosine) * ease(0.31, 0.53, cosine);
/** Lumens on one side of a lamp that shines with one candela straight ahead. */
const lumensOf = (curve: (cosine: number) => number): number => Array.from({ length: 512 }, (_, i) => (i + 0.5) / 512 * Math.PI / 2).reduce((sum, tilt) => sum + curve(Math.cos(tilt)) * 2 * Math.PI * Math.sin(tilt) * Math.PI / 1024, 0);
/** How each kind of lamp shines over the cosine to the way it faces (`both`: and the opposite way), the lumens that make one candela, and the radius in metres that softens its shadows. */
export const LAMP_KINDS: Record<LuminaireKind, { curve(cosine: number): number; both?: true; lumens: number; reach: number; soft: number; radius: number }> = {
  downlight: { curve: downlightCurve, lumens: lumensOf(downlightCurve), reach: 9, soft: 0.01, radius: 0.12 },
  pendant: { curve: () => 1, lumens: 4 * Math.PI, reach: 6, soft: 0.01, radius: 0.12 },
  shade: { curve: shadeCurve, both: true, lumens: 2 * lumensOf(shadeCurve), reach: 6, soft: 0.01, radius: 0.12 },
  dome: { curve: domeCurve, lumens: lumensOf(domeCurve), reach: 7, soft: 0.01, radius: 0.1 },
  fire: { curve: (cosine) => cosine, lumens: Math.PI, reach: 8, soft: 0.3, radius: 0.4 },
};
const KIND_ORDER = Object.keys(LAMP_KINDS) as LuminaireKind[];

const GOLDEN = 2.399963229728653;
/** Cosine-weighted directions around +Z, on a spiral so any count is evenly spread, and turned so that none runs right along a wall. */
const hemisphere = (count: number): Float32Array => Float32Array.from({ length: count * 3 }, (_, n) => { const i = Math.floor(n / 3), r = Math.sqrt((i + 0.5) / count), a = i * GOLDEN + 0.085; return n % 3 === 0 ? r * Math.cos(a) : n % 3 === 1 ? r * Math.sin(a) : Math.sqrt(1 - r * r); });

/** Places the charts on shelves across the atlas, tallest first. Narrow strips show little of how light changes along them and get fewer texels a metre. */
function arrange(charts: readonly Chart[], { texelsPerMetre, width }: OcclusionOptions): { slots: Int32Array<ArrayBuffer>; rows: number } {
  const slots = new Int32Array(charts.length * 4), order = new Float64Array(charts.length), size = (metres: number, perMetre: number): number => Math.min(width, Math.max(2, Math.ceil(metres * perMetre - 1e-6) + 1));
  charts.forEach(({ du, dv }, i) => {
    const wide = length(du), tall = length(dv), slim = Math.min(wide, tall), perMetre = texelsPerMetre * (slim < 0.03 ? 0.25 : slim < 0.1 ? 0.5 : 1);
    slots[i * 4 + 2] = size(wide, perMetre); order[i] = (width - (slots[i * 4 + 3] = size(tall, perMetre))) * 2 ** 24 + i;
  });
  let x = 0, y = 0, shelf = 0;
  for (const key of order.sort()) {
    const at = key % 2 ** 24 * 4, w = slots[at + 2]!;
    if (x + w > width) { x = 0; y += shelf; shelf = 0; }
    slots[at] = x; slots[at + 1] = y;
    x += w;
    shelf = Math.max(shelf, slots[at + 3]!);
  }
  return { slots, rows: y + shelf };
}

/** Spreads the bits of a number so that three of them interleave: points with close results lie close together. */
const spaced = (v: number): number => { let n = Math.min(1023, Math.max(0, v)) | 0; n = (n | n << 16) & 0x30000ff; n = (n | n << 8) & 0x300f00f; n = (n | n << 4) & 0x30c30c3; return (n | n << 2) & 0x9249249; };

/** Solids in fours, neighbors together, and a box around every four fours. Walls and slabs come last, where they do not stretch the boxes around furniture. */
function group(solids: readonly Aabb[]): Pick<BakeInput, 'boxes' | 'blocks'> {
  const keys = new Float64Array(solids.length), count = Math.ceil(solids.length / 16);
  for (let i = 0; i < keys.length; i++) {
    const { min, max } = solids[i]!;
    let place = 0, large = 0;
    for (let k = 0; k < 3; k++) { place |= spaced(min[k]! + max[k]! + 512) << k; if (max[k]! - min[k]! > 2.5) large = 2 ** 30; }
    keys[i] = (large + place) * 2 ** 20 + i;
  }
  // Nothing meets what is left over in the last four.
  const boxes = new Float32Array(count * 4 * GROUP).fill(1e9), blocks = new Float32Array(Math.ceil(count / 4) * GROUP).fill(1e9);
  keys.sort().forEach((key, n) => {
    const { min, max } = solids[key % 2 ** 20]!, at = (n >> 2) * GROUP + (n & 3), around = (n >> 6) * GROUP + (n >> 4 & 3), first = (n & 15) === 0;
    for (let k = 0; k < 12; k += 4) {
      const low = Math.fround(min[k >> 2]!), high = Math.fround(max[k >> 2]!);
      boxes[at + k] = low; boxes[at + k + 12] = high;
      if (first || low < blocks[around + k]!) blocks[around + k] = low;
      if (first || high > blocks[around + k + 12]!) blocks[around + k + 12] = high;
    }
  });
  return { boxes, blocks };
}

const holds = ({ min, max }: Aabb, [x, y, z]: Vec3): boolean => x >= min[0] && x <= max[0] && y >= min[1] && y <= max[1] && z >= min[2] && z <= max[2];

/** Lamps by zone, each with points spread over it that no solid holds. */
function lampTable(lamps: readonly Luminaire[], solids: readonly Aabb[]): { lamps: Float32Array; curves: Float32Array; places: Map<string, readonly [first: number, count: number]> } {
  const places = new Map<string, readonly [number, number]>(), table = new Float32Array(lamps.length * 2 * LAMP), length = CURVE + 2;
  const curves = Float32Array.from({ length: KIND_ORDER.length * length }, (_, i) => LAMP_KINDS[KIND_ORDER[Math.floor(i / length)]!].curve(Math.min(1, i % length / CURVE)));
  let n = 0;
  for (const zone of new Set(lamps.map((l) => l.zone))) {
    const here = lamps.filter((l) => l.zone === zone), first = n;
    for (const { kind, position, facing, lumens } of here) {
      const { lumens: full, both, reach, soft, radius } = LAMP_KINDS[kind], round = kind === 'pendant' || kind === 'shade', u = unit(cross(Math.abs(facing[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], facing)), v = cross(facing, u), [x, y, z] = position, points: number[] = [];
      // What holds the lamp itself, such as its shade, does not count.
      const near = solids.filter(({ min, max }) => x + radius > min[0] && x - radius < max[0] && y + radius > min[1] && y - radius < max[1] && z + radius > min[2] && z - radius < max[2]).filter((s) => !holds(s, position));
      for (let i = 0; i < SAMPLES; i++) {
        const a = i * GOLDEN, up = round ? 1 - (2 * i + 1) / SAMPLES : 0, r = radius * (round ? Math.sqrt(1 - up * up) : Math.sqrt((i + 0.5) / SAMPLES)), at = (share: number): Vec3 => [0, 1, 2].map((k) => position[k]! + (u[k]! * r * Math.cos(a) + v[k]! * r * Math.sin(a) + facing[k]! * radius * up) * share) as unknown as Vec3;
        points.push(...([1, 0.5, 0.25].map(at).find((p) => !near.some((s) => holds(s, p))) ?? position));
      }
      for (const way of both ? [facing, facing.map((v) => -v)] : [facing]) table.set([...position, ...way, lumens / full, 1 / Math.pow(reach, 2), soft, KIND_ORDER.indexOf(kind) * length, radius, ...points], n++ * LAMP);
    }
    places.set(zone, [first, n - first]);
  }
  return { lamps: table.subarray(0, n * LAMP), curves, places };
}

/** Lays out the atlas and everything the bake needs to know, in the form it works on. */
export function prepareBake(charts: readonly Chart[], solids: readonly Aabb[], options: OcclusionOptions, luminaires: readonly Luminaire[]): { input: BakeInput; slots: Int32Array<ArrayBuffer>; shadeRow: number } {
  const { width, reach } = options, { slots, rows: shadeRow } = arrange(charts, options), { lamps, curves, places } = lampTable(luminaires, solids);
  const work = new Int32Array(charts.length * WORK), numbers = new Float32Array(charts.length * CHART);
  let n = 0;
  for (let c = 1; c < charts.length; c++) {
    const { zone, origin, du, dv, normal, shade } = charts[c]!, w = slots[c * 4 + 2]! - 1, h = slots[c * 4 + 3]! - 1, overU = cross(dv, normal), overV = cross(normal, du), area = du[0] * overU[0] + du[1] * overU[1] + du[2] * overU[2];
    // Without an area there is nothing to see.
    if (shade !== undefined || !(Math.abs(area) > 1e-9)) continue;
    const place = places.get(zone), tangent = unit(du), side = cross(normal, tangent), at = n * CHART;
    for (let k = 0; k < 3; k++) {
      const up = normal[k]!, u = du[k]!, v = dv[k]!, start = origin[k]! + up * LIFT, low = start + Math.min(0, u) + Math.min(0, v), high = start + Math.max(0, u) + Math.max(0, v), aside = reach * Math.sqrt(Math.max(0, 1 - up * up));
      numbers[at + k] = start; numbers[at + 3 + k] = u / w; numbers[at + 6 + k] = v / h; numbers[at + 9 + k] = up; numbers[at + 12 + k] = tangent[k]!; numbers[at + 15 + k] = side[k]!;
      numbers[at + 18 + k] = overU[k]! * w / area; numbers[at + 21 + k] = overV[k]! * h / area;
      numbers[at + 24 + k] = low; numbers[at + 27 + k] = high; numbers[at + 30 + k] = low - (up <= 0 ? reach : aside); numbers[at + 33 + k] = high + (up >= 0 ? reach : aside);
    }
    for (let k = 0; k < 4; k++) work[n * WORK + k] = slots[c * 4 + k]!;
    if (place) { work[n * WORK + 4] = place[0]; work[n * WORK + 5] = place[1]; }
    n++;
  }
  return { slots, shadeRow, input: { width, height: Math.ceil((shadeRow + 4) / 4) * 4, work: work.subarray(0, n * WORK), charts: numbers.subarray(0, n * CHART), ...group(solids), rays: hemisphere(options.rays), reach, lamps, curves } };
}

/** Bakes the contact shading of every chart and the soft shadows that lamps throw inside their own zone. */
export function bakeOcclusion(charts: readonly Chart[], solids: readonly Aabb[], options: OcclusionOptions = OCCLUSION_DEFAULTS, luminaires: readonly Luminaire[] = []): OcclusionAtlas {
  const { input, slots, shadeRow } = prepareBake(charts, solids, options, luminaires), { width, height } = input, data = bakeFast(input) ?? bakePlain(input);
  for (let row = shadeRow; row < shadeRow + 4; row++) for (let i = 0; i < 256; i++) data[(row * width + i) * 2] = i;
  charts.forEach(({ shade }, c) => { if (shade === undefined) return; const [x, y, w, h] = slots.subarray(c * 4) as unknown as [number, number, number, number]; for (let row = y; row < y + h; row++) for (let i = x; i < x + w; i++) data[(row * width + i) * 2] = shade; });
  return { width, height, channels: 2, data, slots, shadeRow };
}
