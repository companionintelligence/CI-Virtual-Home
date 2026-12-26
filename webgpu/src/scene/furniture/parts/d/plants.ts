import { dot, unit, type Brush, type MeshBuilder, type Surface, type Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { TAU, between, blend, clamp, limb, pick, ring, roundedRect, loft, varied } from './shapes';

/** The curved surface a leaf lies on. */
export interface Sheet {
  at: Vec3; heading: number; /** Radians from upright at the base. */ tilt: number; length: number;
  /** Radians it bends over by the tip. */ droop?: number; /** Radians each half is raised from the midrib. */ fold?: number; /** Radians it is turned about its midrib. */ roll?: number; /** Radians it turns further by the tip. */ twist?: number;
}
export type OnSheet = (across: number, along: number, over?: number) => Vec3;

/** Maps metres across the midrib, 0-1 along it and metres above it onto the leaf's own curve. */
export function sheet({ at, heading, tilt, length, droop = 0, fold = 0, roll: turned = 0, twist = 0 }: Sheet): OnSheet {
  const sh = Math.sin(heading), ch = Math.cos(heading), cf = Math.cos(fold), sf = Math.sin(fold), straight = Math.abs(droop) < 1e-3;
  return (x, v, over = 0) => {
    const a = tilt + droop * v, sa = Math.sin(a), ca = Math.cos(a), out = straight ? sa * length * v : length / droop * (Math.cos(tilt) - ca), up = straight ? ca * length * v : length / droop * (sa - Math.sin(tilt));
    const flat = x * cf, lift = Math.abs(x) * sf + over, roll = turned + twist * v, side = flat * Math.cos(roll) - lift * Math.sin(roll), rise = flat * Math.sin(roll) + lift * Math.cos(roll);
    const reach = out - rise * ca;
    return [at[0] + sh * reach + ch * side, at[1] + up + rise * sa, at[2] + ch * reach - sh * side];
  };
}

/** How a leaflet pointing along `dir` must turn to lie in one plane with its `stem`, its upper face toward `up`. */
export function lying(dir: Vec3, stem: Vec3, up: Vec3): { heading: number; tilt: number; roll: number } {
  const d = unit(dir), heading = Math.atan2(d[0], d[2]), tilt = Math.acos(clamp(d[1], -1, 1)), sh = Math.sin(heading), ch = Math.cos(heading), ca = Math.cos(tilt), across: Vec3 = [ch, 0, -sh], face: Vec3 = [-sh * ca, Math.sin(tilt), -ch * ca], roll = Math.atan2(dot(stem, face), dot(stem, across));
  return { heading, tilt, roll: Math.cos(roll) * dot(up, face) < Math.sin(roll) * dot(up, across) ? roll + Math.PI : roll };
}

/** The longest a blade may be to stay within `out` metres sideways and `up` metres above its base. */
export function lengthWithin(tilt: number, droop: number, out: number, up: number): number {
  const end = tilt + droop, d = Math.max(1e-3, droop), side = (Math.cos(tilt) - Math.cos(Math.max(tilt + 1e-3, end))) / d, rise = ((end > Math.PI / 2 ? 1 : Math.sin(end)) - Math.sin(tilt)) / d;
  return Math.min(out / Math.max(0.02, side), rise > 0.02 ? up / rise : Infinity);
}

const IVY = [0.3, 0.86, 0.6, 1, 0.46, 0.3, 0] as const;
/** Half-widths along a blade, 0-1. */
export const SHAPES = {
  oval: (v: number): number => Math.pow(Math.sin(Math.PI * Math.pow(v, 0.86)), 0.72),
  /** Broad near the base, drawn out to a point. */
  lance: (v: number): number => Math.sin(Math.PI * Math.pow(v, 0.62)) * (1 - 0.22 * v),
  paddle: (v: number): number => Math.min(1, Math.pow(Math.sin(Math.PI * Math.pow(v, 0.8)), 0.52)),
  /** Narrow waist, broad rounded end. */
  violin: (v: number): number => (v < 0.45 ? 0.44 + 0.2 * Math.sin(Math.PI * Math.min(1, v / 0.4)) * (1 - v) + 0.32 * v : 0.62 + 0.38 * Math.sin((v - 0.45) / 0.3 * Math.PI / 2)) * Math.min(1, Math.pow(v / 0.06, 0.5)) * (v > 0.75 ? Math.sqrt(Math.max(0, 1 - Math.pow((v - 0.75) / 0.25, 2.4))) : 1),
  strap: (v: number): number => (v < 0.72 ? 0.72 + 0.28 * Math.min(1, v / 0.3) : Math.pow(Math.max(0, (1 - v) / 0.28), 0.8)),
  needle: (v: number): number => Math.pow(Math.max(0, 1 - v), 0.55),
  round: (v: number): number => Math.sqrt(Math.max(0, 1 - Math.pow(2 * v - 1, 2))),
  /** Five lobes; give it six rows. */
  ivy: (v: number): number => { const q = Math.min(5, Math.floor(v * 6)); return IVY[q]! + (IVY[q + 1]! - IVY[q]!) * (v * 6 - q); },
  heart: (v: number): number => Math.min(1, 0.5 + v * 3.2) * Math.pow(Math.cos(Math.max(0, v - 0.16) / 0.84 * Math.PI / 2), 0.85),
} as const;
export type LeafShape = (v: number) => number;
const STEPS = 48, outlines = new WeakMap<LeafShape, readonly number[]>();
/** Where along a blade a row lies that is `share` of the way along its outline: rows crowd where the outline turns, which rounds a blunt end. */
function rowAt(shape: LeafShape, share: number): number {
  let run = outlines.get(shape);
  if (!run) { const sums = [0]; for (let i = 1; i <= STEPS; i++) sums.push(sums[i - 1]! + 1 / STEPS + Math.abs(shape(i / STEPS) - shape((i - 1) / STEPS))); outlines.set(shape, run = sums); }
  const want = share * run[STEPS]!; let i = 1;
  while (i < STEPS && run[i]! < want) i++;
  return Math.min(1, (i - 1 + (want - run[i - 1]!) / (run[i]! - run[i - 1]!)) / STEPS);
}

/**
 * Lays the cells of the leaf finish out as veins: `build` draws a grid whose u runs across the leaf, and its cells are drawn out from the midrib to the edge, `lean` metres toward the tip for each metre outward.
 * The midrib lies `middle` of the way across.
 */
export function veined(brush: Brush, build: () => void, { lean = 0.5, middle = 0.5, size = 2 }: { lean?: number; middle?: number; /** How many times wider apart than the cells of the finish. */ size?: number } = {}): void {
  const { batch } = brush, first = batch.vertices;
  build();
  let last = first;
  while (last + 1 < batch.vertices && batch.uvs[(last + 1) * 2]! > batch.uvs[last * 2]!) last++;
  const rib = batch.uvs[last * 2]! * middle;
  for (let i = first; i < batch.vertices; i++) { const x = batch.uvs[i * 2]! - rib; batch.uvs[i * 2] = x / (size * 11); batch.uvs[i * 2 + 1] = (batch.uvs[i * 2 + 1]! - Math.abs(x) * lean) / size; }
}

export interface Blade extends Sheet { width: number; shape: LeafShape; columns?: number; rows?: number; /** Metres the edge waves. */ ripple?: number; /** How dark the base is, deep in the plant. */ depth?: number; /** Paints the midrib. */ rib?: Brush }
/** One leaf. Its upper side faces up, or toward the stem while it stands. */
export function blade(b: MeshBuilder, brush: Brush, { width, shape, columns = 2, rows = 4, ripple = 0, depth = 0.6, rib, ...on }: Blade): OnSheet {
  const put = sheet(on), row = (v: number): number => (shape === SHAPES.ivy ? v : rowAt(shape, v)), phase = on.heading * 5 + on.length * 40, light = (_: number, v: number): number => depth + (1 - depth) * Math.min(1, v * 1.7);
  veined(brush, () => b.grid(brush, columns, Math.max(rows, Math.min(rows, 3) / b.quality), (u, at) => { const v = row(at), s = 1 - 2 * u, half = width / 2 * shape(v); return put(s * half, v, ripple * s * s * Math.sin(v * 13 + phase + (s > 0 ? 1.7 : 0)) * shape(v)); }, { shade: light }), { size: Math.min(2.4, Math.max(0.6, width * 16)) });
  if (rib) b.grid(rib, 1, Math.max(3, Math.round(rows * 0.6)), (u, v) => put((0.5 - u) * Math.max(0.0022, width * 0.045 * (1 - v * 0.8)), v * 0.94, 0.0024), { shade: light });
  return put;
}

/** A stalk that leaves `from` at `tilt` from upright and bends by `droop`; returns the points it passes. */
export function stalk(b: MeshBuilder, brush: Brush, on: Sheet, radius: number, tip = 0.6, spans = 4, segments = 5): Vec3[] {
  const put = sheet(on), points = Array.from({ length: spans + 1 }, (_, i) => put(0, i / spans));
  b.tube(brush, points, radius, { segments, caps: false, taper: (t) => 1 - (1 - tip) * t });
  return points;
}

/** A rachis with pairs of leaflets: palms and ferns. */
export interface Frond extends Sheet { leaflet: number; width: number; pairs: number; /** Share of the length left bare at the base. */ bare?: number; /** Radians from the rachis toward its sides at the base; the tip's point ahead. */ spread?: number; /** How much the leaflets hang. */ hang?: number; rows?: number; radius: number; depth?: number }
export function frond(b: MeshBuilder, leaf: Brush | readonly Brush[], stem: Brush, { leaflet, width, pairs, bare = 0.2, spread = 1.1, hang = 0.5, rows = 2, radius, depth = 0.55, ...on }: Frond): void {
  const put = sheet(on), brushes = Array.isArray(leaf) ? leaf as readonly Brush[] : [leaf as Brush], sh = Math.sin(on.heading), ch = Math.cos(on.heading);
  b.tube(stem, Array.from({ length: 8 }, (_, i) => put(0, i / 7)), radius, { segments: 5, caps: false, taper: (t) => 1 - 0.75 * t });
  for (let i = 0; i < pairs; i++) {
    const t = (i + 0.5) / pairs, v = bare + (1 - bare) * t, bend = on.tilt + (on.droop ?? 0) * v, along: Vec3 = [sh * Math.sin(bend), Math.cos(bend), ch * Math.sin(bend)], up: Vec3 = [-sh * Math.cos(bend), Math.sin(bend), -ch * Math.cos(bend)];
    const a = spread * (1 - 0.62 * t * t), size = leaflet * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, 0.22 + t * 0.62))) * (t > 0.8 ? 1.25 - t * 0.55 : 1), out = Math.sin(a), on1 = Math.cos(a);
    for (const side of [1, -1]) {
      const dir: Vec3 = [along[0] * on1 + ch * side * out + up[0] * 0.22, along[1] * on1 + up[1] * 0.22, along[2] * on1 - sh * side * out + up[2] * 0.22];
      blade(b, brushes[(i * 2 + (side > 0 ? 1 : 0)) % brushes.length]!, { at: put(0, v), ...lying(dir, along, up), length: size, width, shape: SHAPES.lance, droop: hang, columns: 1, rows, depth: depth + (1 - depth) * v });
    }
  }
}

/** A woody stem through `points`, its bark running along it. */
export function trunk(b: MeshBuilder, brush: Brush, points: readonly Vec3[], from: number, to: number, { segments = 8, spans = 2, knots = 0 }: { segments?: number; spans?: number; /** Share of the radius it swells and narrows by. */ knots?: number } = {}): void {
  const n = points.length - 1;
  limb(b, brush, points.map((at, i) => { const r = (from + (to - from) * Math.pow(i / n, 0.8)) * (1 + knots * Math.sin(i * 2.6 + 1)); return { at, wide: r, deep: r * (1 - knots * 0.6 * Math.cos(i * 1.7)) }; }), { segments, spans, rings: 1, dome: 0.4, side: Math.abs(points[n]![0] - points[0]![0]) > Math.abs(points[n]![1] - points[0]![1]) ? [0, 0, 1] : [1, 0, 0] });
}

export type PotForm = 'clay' | 'cylinder' | 'taper' | 'belly' | 'ribbed' | 'basket' | 'square' | 'legs' | 'bowl';
const FORMS: Record<Piece['palette']['style'], readonly PotForm[]> = {
  modern: ['cylinder', 'taper', 'ribbed', 'legs'], farmhouse: ['clay', 'basket', 'belly', 'taper'], cottage: ['clay', 'belly', 'basket'], mediterranean: ['clay', 'belly', 'taper'], 'mid-century': ['legs', 'cylinder', 'ribbed'],
  industrial: ['taper', 'cylinder', 'square'], scandi: ['legs', 'basket', 'cylinder', 'ribbed'], tropical: ['basket', 'belly', 'ribbed'], craftsman: ['belly', 'clay', 'taper'],
};
const CLAY = '#b26f4e';

/** A planted pot. Returns where the stems come up: the soil's height and the radius inside the rim. */
export function pot(p: Piece, { r, h, forms, at = [0, 0, 0], saucer = true, soil = true, segments = 28 }: { r: number; h: number; forms?: readonly PotForm[]; at?: Vec3; saucer?: boolean; soil?: boolean; segments?: number }): { y: number; r: number } {
  const { b, palette, item } = p, options = (forms ?? FORMS[palette.style]).filter((f) => !(f === 'basket' && item.color)), form = pick(p, options.length > 0 ? options : ['clay' as const]);
  const own = item.color ?? (form === 'clay' ? varied(p, CLAY, 0.1) : pick(p, [palette.accent, '#e8e3d8', '#d5cdbf', '#3d3e3e', blend(palette.accent, '#e8e3d8', 0.55), palette.style === 'industrial' ? '#8d8c88' : '#efece4'])), rough = form === 'clay' || (palette.style === 'industrial' && !item.color);
  const glaze: Surface = { finish: rough ? 'plaster' : 'ceramic', color: own }, brush = p.paint(glaze), [x, y0, z] = at, tall = Math.max(h, 0.06), wall = clampWall(r);
  const below = Math.min(0.035, tall * 0.18);
  let y = y0, inside = r - wall;
  if (form === 'basket') {
    const weave = p.paint({ finish: 'wicker', color: varied(p, '#b08c5a', 0.1) }), n = 26;
    b.lathe(weave, [x, y, z], [[r * 0.8, 0], [r * 0.86, 0.004], [r * 1.02, tall * 0.4], [r, tall * 0.78], [r * 0.95, tall - 0.012], [r * 0.965, tall - 0.003], [r * 0.93, tall], [r * 0.9, tall - 0.01], [r * 0.88, tall - 0.06]], n, 70);
    for (const s of [1, -1]) b.tube(weave, [[x + s * r * 0.96, y + tall - 0.035, z - r * 0.28], [x + s * r * 1.06, y + tall + 0.03, z - r * 0.18], [x + s * r * 1.08, y + tall + 0.045, z], [x + s * r * 1.06, y + tall + 0.03, z + r * 0.18], [x + s * r * 0.96, y + tall - 0.035, z + r * 0.28]], 0.008, { segments: 6, smooth: 2 });
    inside = r * 0.88;
  } else if (form === 'square') {
    const w = r * 1.8, foot = 0.018, ringAt = (k: number, yy: number, inset = 0): Vec3[] => roundedRect(w * k - inset * 2, w * k - inset * 2, 0.02, 2).map(([a, c]) => [x + a, y + yy, z + c]);
    for (const sx of [1, -1]) for (const sz of [1, -1]) b.box(p.paint({ finish: 'blackMetal' }), [x + sx * w * 0.36 - 0.02, y, z + sz * w * 0.36 - 0.02], [x + sx * w * 0.36 + 0.02, y + foot, z + sz * w * 0.36 + 0.02], { bake: false, occlude: false, skip: ['T', 'B'] });
    loft(b, brush, [ringAt(0.86, foot), ringAt(1, tall - 0.004), ringAt(1, tall, 0.004), ringAt(1, tall, wall), ringAt(1, tall - 0.05, wall)], { crease: 30 });
    inside = r * 0.9 - wall;
  } else {
    if (form === 'legs') {
      const wood = p.paint(palette.wood), lift = Math.min(0.16, tall * 0.42), ringY = lift * 0.82;
      for (let i = 0; i < 4; i++) { const a = (i + 0.5) / 4 * TAU; b.cylinder(wood, [x + Math.sin(a) * r * 1.1, y, z + Math.cos(a) * r * 1.1], [x + Math.sin(a) * r * 1.04, y + lift + tall * 0.34, z + Math.cos(a) * r * 1.04], 0.009, { top: 0.012, segments: 8 }); }
      for (const a of [Math.PI / 4, -Math.PI / 4]) b.along([x - Math.sin(a) * r * 1.05, y + ringY, z - Math.cos(a) * r * 1.05], [x + Math.sin(a) * r * 1.05, y + ringY, z + Math.cos(a) * r * 1.05], (l) => b.box(wood, [-0.012, 0, -0.009], [0.012, l, 0.009], { bake: false, occlude: false, upright: true }));
      y += lift;
    } else if (saucer && form !== 'bowl' && (form === 'clay' || p.random() < 0.55)) {
      b.lathe(brush, [x, y, z], [[r * 0.86, 0], [r * 1.02, 0.006], [r * 1.1, 0.022], [r * 1.085, 0.025], [r * 1.0, 0.01], [r * 0.5, 0.008]], segments, 40);
      y += 0.008;
    }
    const t = tall, w = wall, lip = Math.min(0.045, t * 0.16);
    if (form === 'ribbed') {
      const n = 60;
      b.grid(brush, n, 4, (u, v) => { const a = u * TAU, k = v < 0.05 ? 0.965 : v > 0.93 ? 0.985 : 1, q = r * (0.9 + 0.1 * Math.min(1, v * 1.4)) * k * (Math.round(u * n) % 3 === 0 ? 0.955 : 1); return [x + Math.cos(a) * q, y + t * v, z - Math.sin(a) * q]; }, { closed: true });
      b.lathe(brush, [x, y, z], [[r * 0.975, t - 0.001], [r * 0.95, t + 0.003], [r - w, t], [r - w, t - 0.05]], segments, 40);
    } else {
      const outside: Record<'clay' | 'cylinder' | 'taper' | 'belly' | 'legs' | 'bowl', [number, number][]> = {
        clay: [[r * 0.66, 0], [r * 0.68, 0.004], [r * 0.9, t - lip], [r * 0.985, t - lip], [r, t - lip + 0.005], [r, t - 0.005], [r - 0.004, t]],
        cylinder: [[r - 0.012, 0], [r - 0.003, 0.004], [r, 0.013], [r, t - 0.005], [r - 0.003, t]],
        legs: [[r * 0.8, 0], [r * 0.95, 0.012], [r, 0.04], [r, t - 0.005], [r - 0.003, t]],
        taper: [[r * 0.7, 0], [r * 0.72, 0.006], [r * 0.98, t * 0.94], [r, t - 0.005], [r - 0.003, t]],
        belly: [[r * 0.6, 0], [r * 0.64, 0.005], [r * 0.9, t * 0.24], [r * 1.02, t * 0.5], [r * 0.98, t * 0.76], [r * 0.86, t * 0.92], [r * 0.88, t - 0.004], [r * 0.86, t]],
        bowl: [[r * 0.45, 0], [r * 0.48, 0.006], [r * 0.8, t * 0.4], [r, t * 0.9], [r, t - 0.003], [r - 0.004, t]],
      }, skin = outside[form], deep = t - below - 0.012, k = skin.findIndex(([, q]) => q > deep), [r0, q0] = skin[k - 1]!, [r1, q1] = skin[k]!, mouth = skin.at(-1)![0] - w;
      inside = Math.min(mouth, r0 + (r1 - r0) * (deep - q0) / (q1 - q0) - w);
      b.lathe(brush, [x, y, z], [...skin, [mouth, t - 0.001], [inside, deep]], segments, 42);
    }
  }
  b.occluder([x - r * 0.75, y, z - r * 0.75], [x + r * 0.75, y + tall, z + r * 0.75]);
  const level = y + tall - below;
  if (soil) earth(p, [x, level, z], inside + 0.001, form === 'square');
  return { y: level, r: inside };
}
/** The top of the soil: flat at the rim, with a few crumbs on it where the pot is wide enough to show them. */
export function earth(p: Piece, at: Vec3, r: number, square = false): void {
  const brush = p.paint({ finish: 'soil' });
  p.b.polygon(brush, square ? [[at[0] - r, at[1], at[2] + r], [at[0] + r, at[1], at[2] + r], [at[0] + r, at[1], at[2] - r], [at[0] - r, at[1], at[2] - r]] : ring(at, r, [1, 0, 0], [0, 0, -1], 16), { bake: false });
  if (r > 0.075) for (let i = 0; i < 7; i++) { const a = i * GOLDEN + p.random(), q = between(p, 0.3, 0.86) * r, s = between(p, 0.05, 0.1) * r; p.b.ellipsoid(brush, [at[0] + Math.sin(a) * q, at[1], at[2] + Math.cos(a) * q], [s * 1.4, s * 0.55, s], { segments: 6, from: 0.4 }); }
}
const clampWall = (r: number): number => Math.min(0.014, Math.max(0.004, r * 0.08));

/** Leaves of one plant, each a slightly different green. */
export const greens = (p: Piece, color: string, n = 5, range = 0.13): Brush[] => Array.from({ length: n }, () => p.paint({ finish: 'leaf', color: varied(p, color, range) }, 'thin'));
export const thinLeaf = (p: Piece, color: string): Brush => p.paint({ finish: 'leaf', color }, 'thin');
/** Headings that never line up, as leaves grow around a stem. */
export const GOLDEN = 2.39996;
