import { add, cross, dot, lerp, scale, subtract, unit, type Vec3 } from '../geometry/MeshBuilder';
import { seeded } from '../noise';
import { BLADE, FINE, LOOK, MASS, QUAD, type BladeInput } from '../../wasm/blades';
import { drawBlades, quadsOf } from '../../wasm/fastBlades';
import { PICTURES, type Picture } from './detail';
import { BARK, cardWord, CLUSTER_QUADS, fitWithin, FIXED, LEAF, LEAFY_TILE, LEAFY_U, LEAFY_V, hullOf, lastWord, QuadMesh, SKIN, SKINS, SWAY_MAX, type Bark, type Hull, type Role, type Skin } from './meshlets';

/** Linear color, or for leaves and blooms a factor on the plant's own color. */
export type Rgb = Vec3;
export type Shape = keyof typeof SHAPES;

/** How a kind of blade is built: a leaf, a petal, a needle or a stalk. */
export interface Look {
  shape: Shape; role?: Role;
  /** Radians it curves toward its underside from base to tip; negative curls up. */ bend?: number;
  /** Radians each half is raised from the midrib. */ fold?: number;
  /** Share of the plant's overall surface in the shading normal: a full crown shades as one volume, a single leaf as itself. */ lean?: number;
  gloss?: number; /** Share of light that passes through. */ through?: number;
  /** Metres the wind may move its base and its tip. */ sway?: readonly [number, number];
  /** Light and color at the base against the tip. */ root?: number; base?: Rgb;
  /** One of very many: coarser levels keep fewer of them and draw those larger. */ mass?: boolean;
  /** Too small to matter from afar: only the finest level has it. */ fine?: boolean;
  /** A card with this picture on it. It has the plant's leaf or bloom color, and starts at the tip of the twig, so that a larger one reaches further into the crown. */ picture?: Picture;
}

interface Limb { path: readonly Vec3[]; radii: readonly number[]; color: Rgb; sides: number; sway: number; bark: Bark; skin: Skin; ribs: number; depth: number; role: Role; shade: number; gloss: number; /** How lumpy it is, 1 for most trees. */ gnarl: number; /** How much wider the body of a plant gets, and as light as its leaves, once too few of them are left to cover it. */ bare: number; /** Whether every second point of its path is there for the curve alone, which shows up close. */ curved: boolean; /** Whether it carries something that would hover without it: too thin to be round, it becomes a ribbon. */ stalk: boolean }
interface Ball { at: Vec3; radii: Vec3; axis: Vec3; color: Rgb; role: Role; sides: number; rings: number; sway: number; gloss: number; shade: number; through: number; core: boolean; /** Metres a core comes nearer to the surface once fewer leaves are left to cover it, and then as light as they are. */ afar: number; /** The last class of `mesh` that shows it. */ until: 0 | 1 | 2 }
/** A point of a sheet: its place, the way it faces, and where it lies on the sheet in metres. */
export interface Knot { p: Vec3; n: Vec3; u: number; v: number }

/**
 * Outlines as [distance from the base, half width], both as shares. `columns` 2 folds along the midrib. `halves` fans each half from the base,
 * which saves the vertices along a straight midrib.
 */
interface Outline { rows: readonly (readonly [number, number])[]; columns: 1 | 2; halves?: true }
const SHAPES = {
  kite: { rows: [[0, 0], [0.42, 1], [1, 0]], columns: 2, halves: true },
  diamond: { rows: [[0, 0], [0.5, 1], [1, 0]], columns: 2, halves: true },
  lance: { rows: [[0, 0], [0.24, 0.86], [0.62, 0.8], [1, 0]], columns: 2, halves: true },
  leaf: { rows: [[0, 0], [0.12, 0.58], [0.34, 1], [0.64, 0.8], [0.87, 0.36], [1, 0]], columns: 2, halves: true },
  broad: { rows: [[0, 0], [0.1, 0.62], [0.34, 1], [0.66, 0.78], [0.88, 0.32], [1, 0]], columns: 2 },
  heart: { rows: [[-0.06, 0.34], [0.08, 0.82], [0.3, 1], [0.6, 0.8], [0.86, 0.3], [1, 0]], columns: 2 },
  round: { rows: [[0, 0.12], [0.18, 0.76], [0.5, 1], [0.82, 0.76], [1, 0.12]], columns: 1 },
  petal: { rows: [[0, 0.2], [0.32, 0.7], [0.64, 1], [0.88, 0.88], [1, 0.42]], columns: 1 },
  ray: { rows: [[0, 0.3], [0.5, 0.94], [0.84, 0.9], [1, 0.38]], columns: 1 },
  lobe: { rows: [[0, 0.24], [0.42, 0.82], [0.8, 1], [1, 0.5]], columns: 1 },
  strap: { rows: [[0, 0.8], [0.22, 1], [0.48, 0.94], [0.74, 0.7], [1, 0]], columns: 1 },
  gutter: { rows: [[0, 0.9], [0.24, 1], [0.5, 0.92], [0.78, 0.6], [1, 0]], columns: 2 },
  blade: { rows: [[0, 1], [0.4, 0.86], [0.74, 0.56], [1, 0]], columns: 1 },
  spine: { rows: [[0, 1], [1, 0]], columns: 1 },
  stalk: { rows: [[0, 1], [0.5, 0.85], [1, 0.7]], columns: 1 },
  pad: { rows: [[0, 0.2], [0.16, 0.62], [0.45, 1], [0.78, 0.86], [1, 0.3]], columns: 1 },
  wedge: { rows: [[0, 0], [1, 1]], columns: 1 },
  fleshy: { rows: [[0, 0.62], [0.2, 0.8], [0.5, 1], [0.76, 0.72], [0.93, 0.26], [1, 0]], columns: 2 },
  card: { rows: [[0, 1], [0.5, 1], [1, 1]], columns: 2 },
  pane: { rows: [[0, 1], [1, 1]], columns: 1 },
  fold: { rows: [[0, 1], [1, 1]], columns: 2 },
} as const satisfies Record<string, Outline>;
/** Cheaper stand-ins for the coarser levels: a quad for most, two for long blades. Thin ones end blunt, for a tip that is less than a pixel wide would break up into dots. */
const SIMPLE = { kite: SHAPES.kite, quad: { rows: [[0, 0.7], [1, 0.62]], columns: 1 }, long: { rows: [[0, 1], [0.5, 0.85], [1, 0]], columns: 1 }, thin: { rows: [[0, 1], [0.5, 0.9], [1, 0.3]], columns: 1 }, card: SHAPES.pane } as const satisfies Record<string, Outline>;
const LONG: ReadonlySet<Shape> = new Set(['strap', 'gutter', 'blade', 'stalk', 'fleshy']), THIN: ReadonlySet<Shape> = new Set(['strap', 'blade', 'stalk']), FLAT: ReadonlySet<Shape> = new Set(['petal', 'round', 'pad', 'ray', 'lobe']);

const clamp = (v: number): number => Math.min(1, Math.max(0, v));
const simple = (shape: Shape): Outline => (shape === 'wedge' || shape === 'pane' || shape === 'fold' ? SHAPES[shape] : shape === 'card' ? SIMPLE.card : THIN.has(shape) ? SIMPLE.thin : LONG.has(shape) ? SIMPLE.long : FLAT.has(shape) ? SIMPLE.quad : SIMPLE.kite);
/** The next best level still shows how wide a large leaf is. */
const middling = (shape: Shape): Outline => (shape === 'heart' || shape === 'broad' ? SHAPES.lance : simple(shape));
type Corner = readonly [distance: number, side: number, halfWidth: number, half: number];
/** The corners of an outline's quads, four each, counter-clockwise from the upper side. */
function cornersOf({ rows, columns, halves }: Outline): Corner[] {
  const last = rows.length - 1, out: Corner[] = [];
  if (halves && last === 2) { const [t, w] = rows[1]!; return [[0, 0, 0, 0], [t, 1, w, 1], [1, 0, 0, 0], [t, -1, w, -1]]; }
  if (halves) { for (const c of [1, -1]) for (let i = 1; i < last; i += 2) out.push([0, 0, 0, c], ...[i, i + 1, i + 2].map((k): Corner => [rows[k]![0], k === last ? 0 : c, rows[k]![1], c])); return out; }
  for (let i = 0; i < last; i++) {
    const [t0, w0] = rows[i]!, [t1, w1] = rows[i + 1]!;
    if (columns === 1) out.push([t0, 1, w0, 0], [t1, 1, w1, 0], [t1, -1, w1, 0], [t0, -1, w0, 0]); else for (const c of [1, -1]) out.push([t0, 0, w0, c], [t0, c, w0, c], [t1, c, w1, c], [t1, 0, w1, c]);
  }
  return out;
}
const SHAPE = 28, NUMBER = Object.fromEntries(Object.keys(SHAPES).map((shape, i) => [shape, i * 2])) as Record<Shape, number>;
/** Every shape's outline and, after it, its stand-in, as `BladeInput` has them. */
const drawn = (standIn: (shape: Shape) => Outline): Pick<BladeInput, 'quads' | 'outlines'> => {
  const all = (Object.keys(SHAPES) as Shape[]).flatMap((shape) => [SHAPES[shape], standIn(shape)].map((outline) => ({ corners: cornersOf(outline), long: LONG.has(shape) }))), quads = new Float32Array(all.reduce((n, { corners }) => n + corners.length / 4, 0) * QUAD), outlines = new Int32Array(all.length * 3);
  let first = 0;
  all.forEach(({ corners, long }, i) => {
    outlines.set([first, corners.length / 4, long ? 1 : 0], i * 3);
    corners.forEach(([t, side, width, half], c) => {
      const k = clamp(t), at = (first + (c >> 2)) * QUAD + (c & 3);
      [t, k, side * width, Math.abs(side) * width, half, Math.round(clamp(side * width * 0.5 + 0.5) * 255) + Math.round(k * 255) * 256].forEach((v, n) => { quads[at + n * 4] = v; });
    });
    first += corners.length / 4;
  });
  return { quads, outlines };
};
const MIDDLING = drawn(middling), SIMPLEST = drawn(simple);

const spaced = (v: number): number => { let x = Math.min(1023, Math.max(0, Math.round((v + 8) * 64))); x = (x | x << 16) & 0x30000ff; x = (x | x << 8) & 0x300f00f; x = (x | x << 4) & 0x30c30c3; return (x | x << 2) & 0x9249249; };
/** Where a blade's foot lies on a curve that visits space one small cube after the other, whose edges are 1/64 m. */
const curveOf = (blades: Float32Array, o: number): number => spaced(blades[o]!) + spaced(blades[o + 1]! + 2) * 2 + spaced(blades[o + 2]!) * 4;

export const WHITE: Rgb = [1, 1, 1];
const STILL = [0.01, 0.02] as const, NONE: Vec3 = [0, 0, 0], FOLIAGE: Rgb = [0.86, 0.9, 0.78], LIGHT = 0.72;
export const tinted = (a: Rgb, k: number): Rgb => [a[0] * k, a[1] * k, a[2] * k];
const across = (dir: Vec3, up: Vec3): Vec3 => { const s = cross(dir, up); return Math.hypot(...s) > 1e-3 ? unit(s) : unit(cross(dir, Math.abs(dir[0]) < 0.8 ? [1, 0, 0] : [0, 0, 1])); };
/** The shortest arc of a color toward another. */
export const blend = (a: Rgb, b: Rgb, t: number): Rgb => lerp(a, b, t);

/** Twigs for a coarser level: enlarged, one from inside the crown reaches out to where there is more light. */
const outward = (blades: Float32Array, grow: number): Float32Array => {
  const out = blades.slice();
  for (let b = 0; b < out.length; b += BLADE) if ((out[b + 31]! & MASS) !== 0) out[b + 17] = 1 - (1 - out[b + 17]!) / grow;
  return out;
};
/** What a level shows: everything, simpler shapes, or the few quads of a plant far away. */
type View = 'near' | 'far' | 'last';

/**
 * Grows one plant. A species calls `blade`, `limb` and `ball` once; `mesh` then draws the same plant at any level of detail, so its shape
 * stays put when the level changes.
 */
export class Sprout {
  readonly random: () => number;
  /** Leaves, petals and stalks as numbers, see `BladeInput`. */
  private blades = new Float32Array(BLADE * 512);
  private count = 0;
  private look: Look | null = null;
  private readonly kind = new Float32Array(BLADE);
  /** What its cards show, and how large the largest is, metres. */
  readonly pictures = new Set<Picture>();
  card = 0;
  /** Some of its cards are folded up close. Farther off, where a fold does not show, they are flat, and twice as many that are smaller take no more quads. */
  folded = false;
  /** Runs of blades that only some levels have. */
  private readonly runs: { from: number; to: number; on: readonly View[] }[] = [];
  private readonly limbs: Limb[] = [];
  private readonly balls: Ball[] = [];
  private readonly sheets: { rows: readonly (readonly Knot[])[]; color: Rgb; shade: number; afar: number }[] = [];

  /** `rich` scales how many leaves a full plant has. One that will stand `big` times its usual size gets more and smaller twigs, so that its leaves keep theirs. */
  constructor(seed: number, readonly rich: number, readonly big = 1) { this.random = seeded(seed); }

  /** Whether it is a body with a picture of leaves, on which enlarged ones would show as spots. */
  private get clipped(): boolean { return this.shorn || this.pictures.size === 0 && (this.sheets.length > 0 || this.balls.some((b) => b.core) || this.limbs.some((l) => l.skin === 'leafy')); }
  /** A number between two others. */
  span(a: number, b: number): number { return a + (b - a) * this.random(); }
  /** Its leaves end where shears went: fewer of them may not stand out farther. */
  shorn = false;
  /** A piece of something longer: its leaves reach into the next one, and it has corners that are farther out than its sides. */
  piece = false;
  /** Where the leaves of the finest level are. */
  private hull: Hull | null = null;
  /** A few of something, more on a richer model. */
  many(n: number): number { return Math.max(1, Math.round(n * this.rich)); }
  /** A unit vector in any direction. */
  way(): Vec3 { const y = this.random() * 2 - 1, a = this.random() * 2 * Math.PI, r = Math.sqrt(1 - y * y); return [r * Math.cos(a), y, r * Math.sin(a)]; }
  around(a: number, y = 0): Vec3 { return [Math.cos(a), y, Math.sin(a)]; }
  jitter(v: Vec3, by: number): Vec3 { return [v[0] + (this.random() - 0.5) * by, v[1] + (this.random() - 0.5) * by, v[2] + (this.random() - 0.5) * by]; }

  /** What `grow` adds shows up close only. */
  near(grow: () => void): void { this.run(grow, ['near']); }
  /** What `grow` adds takes the place of it in all coarser levels, or `last` does where a plant is down to its last few quads. */
  far(grow: () => void, last?: () => void): void { this.run(grow, last ? ['far'] : ['far', 'last']); if (last) this.run(last, ['last']); }
  /** What `grow` adds is too thin to be seen on a plant that is down to its last few quads. */
  slim(grow: () => void): void { this.run(grow, ['near', 'far']); }
  private run(grow: () => void, on: readonly View[]): void { const from = this.count; grow(); this.runs.push({ from, to: this.count, on }); }
  /** The blades of a view, either those with a picture or the rest. */
  private readonly lists: Partial<Record<string, { blades: Float32Array; count: number }>> = {};
  private list(view: View, cards: boolean): { blades: Float32Array; count: number } {
    return this.lists[`${view}/${cards}`] ??= (() => {
      const own: number[] = [], take = (i: number): void => { const shape = this.blades[i * BLADE + SHAPE]; if ((shape === NUMBER.card || shape === NUMBER.pane || shape === NUMBER.fold) === cards) own.push(i); };
      let at = 0;
      for (const run of [...this.runs, { from: this.count, to: this.count, on: [] as readonly View[] }]) { while (at < run.from) take(at++); if (run.on.includes(view)) while (at < run.to) take(at++); at = run.to; }
      const count = own.length, out = new Float32Array(count * BLADE), order = new Float64Array(count);
      // A coarser level keeps one blade in so many. Listed along a curve that fills space, those lie evenly all over the plant.
      own.forEach((from, i) => { order[i] = (view === 'near' ? 0 : curveOf(this.blades, from * BLADE)) * 65536 + i; });
      if (view !== 'near') order.sort();
      order.forEach((key, i) => { const o = own[key % 65536]! * BLADE; out.set(this.blades.subarray(o, o + BLADE), i * BLADE); });
      return { blades: out, count };
    })();
  }

  /** A leaf, petal or stalk from `at` toward `dir`, its upper side facing `up`. `canopy` is the outward direction of the plant's surface there. */
  blade(at: Vec3, dir: Vec3, up: Vec3, length: number, width: number, look: Look, tint: Rgb = WHITE, shade = 1, canopy: Vec3 = up): void {
    if ((this.count + 1) * BLADE > this.blades.length) { const more = new Float32Array(this.blades.length * 2); more.set(this.blades); this.blades = more; }
    const { blades: b, kind } = this, o = this.count++ * BLADE, l = 1 / (Math.sqrt(dir[0] * dir[0] + dir[1] * dir[1] + dir[2] * dir[2]) || 1);
    b[o] = at[0]; b[o + 1] = at[1]; b[o + 2] = at[2]; b[o + 3] = dir[0] * l; b[o + 4] = dir[1] * l; b[o + 5] = dir[2] * l; b[o + 6] = up[0]; b[o + 7] = up[1]; b[o + 8] = up[2];
    b[o + 9] = canopy[0]; b[o + 10] = canopy[1]; b[o + 11] = canopy[2]; b[o + 12] = tint[0]; b[o + 13] = tint[1]; b[o + 14] = tint[2]; b[o + 15] = length; b[o + 16] = width; b[o + 17] = shade;
    if (look !== this.look) this.dress(look);
    if (look.picture && length > this.card) this.card = length;
    for (let i = LOOK; i < BLADE; i++) b[o + i] = kind[i]!;
  }
  /** Works out the numbers that blades of one look share. */
  private dress(look: Look): void {
    const { shape, bend = 0, fold = 0, lean = 0.5, gloss = 0.35, through = 0.6, sway = STILL, root = 0.75, base = WHITE, role = LEAF, mass = false, fine = false, picture } = look, k = this.kind;
    if (picture) this.pictures.add(picture);
    if (shape === 'card') this.folded = true;
    this.look = look;
    k[18] = lean; k[19] = root; k[20] = base[0]; k[21] = base[1]; k[22] = base[2]; k[23] = role === FIXED ? 1 : 0.25; k[24] = bend; k[25] = fold; k[26] = sway[0] / SWAY_MAX; k[27] = sway[1] / SWAY_MAX;
    k[SHAPE] = NUMBER[shape]; k[SHAPE + 1] = NUMBER[shape] + 1; k[30] = picture ? cardWord(PICTURES.indexOf(picture), gloss) : lastWord(role, gloss, through); k[31] = (mass ? MASS : 0) + (fine ? FINE : 0);
  }

  limb(path: readonly Vec3[], radii: readonly number[], color: Rgb, { sides = 6, sway = 0, bark = 'plain', skin = 'smooth', ribs = 0, depth = 0, role = FIXED, shade = 1, gloss = 0.1, gnarl = 1, bare = 0, curved = false, stalk = false }: Partial<Omit<Limb, 'path' | 'radii' | 'color'>> = {}): void {
    this.limbs.push({ path, radii, color, sides, sway, bark, skin, ribs, depth, role, shade, gloss, gnarl, bare, curved, stalk });
  }

  /** A closed surface of small leaves, laid out as a grid of points: the body of a clipped plant, under the leaves that stand out from it. Coarser levels, which have fewer of those, show it `afar` metres farther out and as light as they are. */
  sheet(rows: readonly (readonly Knot[])[], color: Rgb, shade = 0.8, afar = 0): void { this.sheets.push({ rows, color, shade, afar }); }

  /** An ellipsoid. A `core` fills a clipped plant so no daylight shows between its leaves. */
  ball(at: Vec3, radii: Vec3 | number, color: Rgb, { axis = [0, 1, 0], role = FIXED, sides = 6, rings = 3, sway = 0, gloss = 0.3, shade = 1, through = 0, core = false, afar = 0, until = 2 }: Partial<Omit<Ball, 'at' | 'radii' | 'color'>> = {}): void {
    this.balls.push({ at, radii: typeof radii === 'number' ? [radii, radii, radii] : radii, axis: unit(axis), color, role, sides, rings, sway, gloss, shade, through, core, afar, until });
  }

  /** The plant as quads. Class 0 is everything; the coarser ones have simpler shapes and hold about `quads`. `share` is how many of its cards would cover the plant at the size they then have; twice `quads` are enough for that. */
  mesh(level: 0 | 1 | 2, quads = Infinity, share?: number): QuadMesh {
    const m = new QuadMesh(), small = this.pictures.size > 0 && quads <= 2 * CLUSTER_QUADS;
    // A plant this small is not worth a cluster of its own for what has no holes.
    if (small) m.startCards();
    const stalks = this.limbs.filter((l) => l.stalk), held = level > 0 && stalks.length <= quads * 0.2;
    for (const l of this.limbs) if (!l.stalk || !held) this.drawLimb(m, l, level);
    if (held) stalks.forEach((l, i) => this.drawRibbon(m, l, i, level === 1 ? 0.0034 : 0.0052));
    for (const b of this.balls) this.drawBall(m, b, level);
    for (const { rows, color: own, shade: dim, afar } of this.sheets) {
      const far = level > 0 && afar > 0, color = far ? FOLIAGE : own, shade = far ? LIGHT : dim, out = far ? afar : 0;
      const pick = (n: number, step: number): number[] => Array.from({ length: n }, (_, i) => i).filter((i) => i % step === 0 || i === n - 1), down = pick(rows.length, level === 2 ? 2 : 1), along = pick(rows[0]!.length, level === 0 ? 1 : 2);
      const put = ({ p, n, u, v }: Knot): void => m.vertex(p[0] + n[0] * out, p[1] + n[1] * out, p[2] + n[2] * out, n[0], n[1], n[2], color[0], color[1], color[2], SKIN, 0, shade, 0.2, SKINS.leafy / 7, u / LEAFY_TILE / LEAFY_U, v / LEAFY_TILE / LEAFY_V);
      for (let j = 0; j + 1 < down.length; j++) for (let i = 0; i + 1 < along.length; i++) { const a = rows[down[j]!]!, b = rows[down[j + 1]!]!, x = along[i]!, y = along[i + 1]!; put(a[x]!); put(a[y]!); put(b[y]!); put(b[x]!); }
    }
    const [solid, cards] = [false, true].map((pictured): BladeInput => ({ ...this.list(level === 0 ? 'near' : small ? 'last' : 'far', pictured), ...(level === 2 ? SIMPLEST : MIDDLING) })) as [BladeInput, BladeInput], counts = [solid, cards].map((input) => quadsOf(input, level > 0)), single = counts[0]!.few + counts[1]!.few, mass = counts[0]!.many + counts[1]!.many;
    const keep = share === undefined ? Math.min(1, Math.max(quads - m.quads - single, quads * 0.35) / Math.max(1, mass)) : Math.min(share, quads * 2 / Math.max(1, mass)), thin = Math.min(1, Math.max(quads - m.quads, quads * 0.4) / Math.max(1, single)), grow = Math.min(this.clipped ? 1.5 : 5, (share ?? keep) ** -0.5), widen = Math.min(3, thin ** -0.5);
    const lit = level > 0 && grow > 1 ? { ...cards, blades: outward(cards.blades, grow) } : cards, drawn = [solid, lit].map((input) => drawBlades(input, { simple: level > 0, few: thin, widen, many: keep, grow }));
    if (level === 0) { const hull = hullOf(drawn); if (this.piece) hull.reach.fill(Infinity); this.hull = hull; } else if (this.hull) fitWithin(drawn, this.hull);
    m.add(drawn[0]!);
    if (cards.count > 0 && !small) m.startCards();
    m.add(drawn[1]!);
    return m;
  }

  private drawLimb(m: QuadMesh, limb: Limb, level: 0 | 1 | 2): void {
    if (limb.bare > 0 && level === 2) { this.drawLimb(m, { ...limb, radii: limb.radii.map((r) => r * limb.bare), color: FOLIAGE, shade: LIGHT, bare: 0 }, level); return; }
    const { path, radii, color, sides, sway, bark, skin, ribs, depth, role, shade, gloss, gnarl, curved } = limb;
    const thickest = Math.max(...radii), n = level === 0 ? sides : ribs > 0 && level === 1 ? sides : Math.max(3, Math.round(sides / (level === 1 ? 1.7 : 2.6)));
    if (thickest < (level === 0 ? 0 : level === 1 ? 0.007 : 0.022) && role === FIXED && ribs === 0) return;
    const step = (level === 2 && path.length > (curved ? 6 : 3) ? 2 : 1) * (curved && level > 0 ? 2 : 1), stops = path.map((_, i) => i).filter((i) => i % step === 0 || i === path.length - 1), kind = role === FIXED ? BARK[bark] / 7 : role === SKIN ? SKINS[skin] / 7 : 0.2, leafy = role === SKIN && skin === 'leafy', turns = Math.round(2 * Math.PI * thickest / LEAFY_TILE) / 2 / LEAFY_U;
    const reached = path.reduce<number[]>((sum, p, i) => [...sum, i === 0 ? 0 : sum[i - 1]! + Math.hypot(...subtract(p, path[i - 1]!))], []);
    let frame: Vec3 = Math.abs(path[1]![0] - path[0]![0]) > Math.abs(path[1]![1] - path[0]![1]) ? [0, 0, 1] : [1, 0, 0], ring: number[] = [];
    for (const [k, i] of stops.entries()) {
      const along = unit(subtract(path[Math.min(path.length - 1, i + 1)]!, path[Math.max(0, i - 1)]!)), p = path[i]!, r = radii[i]!, next: number[] = [];
      frame = unit(subtract(frame, scale(along, dot(frame, along))));
      const other = cross(along, frame), v = i / (path.length - 1);
      for (let s = 0; s <= n; s++) {
        const a = s / n * 2 * Math.PI, wave = ribs > 0 ? 1 + depth * Math.cos(a * ribs) : 1 + (r > 0.03 ? gnarl * (0.07 * Math.sin(a * 3 + i * 0.9) + 0.045 * Math.sin(a * 5 - i * 1.3)) : 0), ca = Math.cos(a), sa = Math.sin(a);
        const nx = frame[0] * ca + other[0] * sa, ny = frame[1] * ca + other[1] * sa, nz = frame[2] * ca + other[2] * sa, lit = shade * (ribs > 0 ? 0.36 + 0.64 * (wave - 1 + depth) / (2 * depth) : 0.8 + (wave - 0.88));
        next.push(p[0] + nx * r * wave, p[1] + ny * r * wave, p[2] + nz * r * wave, nx, ny, nz, Math.min(1, lit), sway * v, leafy ? (s / n * 2 - 1) * turns : s / n * 2 - 1, leafy ? reached[i]! / LEAFY_TILE / LEAFY_V : role === FIXED ? reached[i]! / 16 : v);
      }
      const at = (from: readonly number[], s: number): Vec3 => [from[s * 10]!, from[s * 10 + 1]!, from[s * 10 + 2]!];
      const put = (from: readonly number[], s: number, flank: Vec3): void => { const o = s * 10; m.vertex(from[o]!, from[o + 1]!, from[o + 2]!, from[o + 3]! * 0.4 + flank[0], from[o + 4]! * 0.4 + flank[1], from[o + 5]! * 0.4 + flank[2], color[0], color[1], color[2], role, from[o + 7]!, from[o + 6]!, gloss, kind, from[o + 8]!, from[o + 9]!); };
      if (k > 0) for (let s = 0; s < n; s++) {
        // Both flanks of a rib face their own way; all else is round.
        const flank = ribs > 0 ? unit(cross(subtract(at(ring, s + 1), at(ring, s)), subtract(at(next, s), at(ring, s)))) : NONE;
        put(ring, s, flank); put(ring, s + 1, flank); put(next, s + 1, flank); put(next, s, flank);
      }
      ring = next;
    }
  }

  /** A stalk as one flat strip along the last part of it, which stands clear of the leaves. Each is turned another way, so that some of them face the viewer from any side. */
  private drawRibbon(m: QuadMesh, { path, radii, color, sway, role, shade, gloss }: Limb, i: number, least: number): void {
    const from = path[path.length - 2]!, to = path[path.length - 1]!, along = unit(subtract(to, from)), a = i * 2.399963, side = across(along, [Math.cos(a), 0, Math.sin(a)]), n = cross(side, along), wide = Math.max(least, radii[radii.length - 2]! * 1.6), foot = path.length > 2 ? lerp(path[0]!, from, 0.45) : from;
    for (const [p, q, u, v] of [[foot, -wide, -0.6, 0.2], [foot, wide, 0.6, 0.2], [to, wide * 0.8, 0.6, 1], [to, -wide * 0.8, -0.6, 1]] as const) m.vertex(p[0] + side[0] * q, p[1] + side[1] * q, p[2] + side[2] * q, n[0], n[1] + 0.4, n[2], color[0], color[1], color[2], role, sway * v, shade, gloss, role === FIXED ? BARK.plain / 7 : 0.2, u, v);
  }

  private drawBall(m: QuadMesh, ball: Ball, level: 0 | 1 | 2): void {
    if (ball.afar > 0 && level > 0) { this.drawBall(m, { ...ball, radii: [ball.radii[0] + ball.afar, ball.radii[1] + ball.afar, ball.radii[2] + ball.afar], color: FOLIAGE, shade: LIGHT, afar: 0 }, level); return; }
    const { at, radii, axis, color, role, sides, rings, sway, gloss, shade, through, core, until } = ball;
    const largest = Math.max(...radii);
    if (level > until || (!core && largest < [0, 0.007, 0.016][level]!)) return;
    if (!core && level === 2 && largest < 0.12) {
      // Two crossed diamonds stand in for a berry or a small fruit.
      const a = across(axis, [0, 0, 1]), b = cross(axis, a);
      for (const side of [a, b]) for (const [k, q] of [[0, -1], [1, 0], [0, 1], [-1, 0]] as const) { const n = add(scale(side, k), scale(axis, q * 0.8)); m.vertex(at[0] + side[0] * k * radii[0] * 1.1 + axis[0] * q * radii[1] * 1.1, at[1] + side[1] * k * radii[0] * 1.1 + axis[1] * q * radii[1] * 1.1, at[2] + side[2] * k * radii[0] * 1.1 + axis[2] * q * radii[1] * 1.1, n[0], n[1] + 0.3, n[2], color[0], color[1], color[2], role, sway, shade * 0.9, gloss, through, 0, 0.5); }
      return;
    }
    const n = level === 0 ? sides : Math.max(core ? 8 : 4, Math.round(sides / (core ? 1.3 : 2) / level)), h = level === 0 ? rings : Math.max(core ? 4 : 2, Math.round(rings / (core ? 1.3 : 2) / level)), around = Math.round(2 * Math.PI * Math.max(radii[0], radii[2]) / LEAFY_TILE) / 2 / LEAFY_U, side = across(axis, [0, 0, 1]), over = cross(axis, side);
    const put = (i: number, j: number): void => {
      const a = i / n * 2 * Math.PI, b = j / h * Math.PI, sb = Math.sin(b), x = Math.cos(a) * sb, y = -Math.cos(b), z = Math.sin(a) * sb;
      const at3 = (kx: number, ky: number, kz: number): Vec3 => [side[0] * kx + axis[0] * ky + over[0] * kz, side[1] * kx + axis[1] * ky + over[1] * kz, side[2] * kx + axis[2] * ky + over[2] * kz], p = at3(x * radii[0], y * radii[1], z * radii[2]), q = at3(x / radii[0], y / radii[1], z / radii[2]);
      m.vertex(at[0] + p[0], at[1] + p[1], at[2] + p[2], q[0], q[1], q[2], color[0], color[1], color[2], core ? SKIN : role, sway, shade * (core ? 1 : 0.7 + 0.3 * (p[1] / Math.max(...radii) * 0.5 + 0.5)), gloss, core ? SKINS.leafy / 7 : through, core ? (i / n * 2 - 1) * around : 0, core ? j / h * Math.PI * radii[1] / LEAFY_TILE / LEAFY_V : 0.5);
    };
    for (let j = 0; j < h; j++) for (let i = 0; i < n; i++) { put(i, j); put(i, j + 1); put(i + 1, j + 1); put(i + 1, j); }
  }
}
