import type { MeshBuilder, Vec2, Zone } from '../../geometry/MeshBuilder';
import { bears, flowering, mixFor, MIXES, speciesFor, speciesInfo, weeps, type SpeciesName } from '../../foliage/species';
import { distanceToOutline, insideOutline } from '../../landscape/outline';
import { WALL_OUT } from '../metric';
import { roofTopAt } from '../roofs';
import { OUTWARD, wallPoint } from '../walls';
import { lineOf, num, outlineOf, type Entry, type Garden, type Hard, type Item } from './garden';
import { Nursery, type Growth } from './nursery';
import { area, box, centroid, clamp, cornersOf, difference, disc, gap, grownRect, knotted, lengthOf, lineDistance, mix, nearer, noisyLoop, offsetLine, offsetLoop, resample, scatter, segmentDistance, smoothLine, smoothLoop, tensionOf, toward, unlooped, wobble, wound, type Outline } from './shapes';
import { beddingOf, Field, heap, pot, potFinish, rim, type Rim } from './soil';
import { boulder } from './water';
import type { World } from './world';

/** A box of soil above the ground: a planter or a raised vegetable bed. `y` is the top of its soil. */
export interface Trough { outline: Outline; y: number; /** Where the spec drew it, and how far it stands from there to clear the walls. */ drawn?: { outline: Outline; by: Vec2 }; planted: boolean; /** Plants it when nothing in the spec stands in it. */ fill: ((nursery: Nursery) => void) | null }
type Random = () => number;
/** What a plant stands on: soil that is already dug, lawn or bare ground, laid paving, or a floor. */
type Footing = 'soil' | 'ground' | 'paving' | 'floor';
interface Kind { species: SpeciesName | 'rock'; weight: number; size?: Growth }
interface Blend { back: readonly Kind[]; mid: readonly Kind[]; front: readonly Kind[]; fill: readonly Kind[]; trees: readonly Kind[]; bloom?: readonly string[] | undefined }
/** A bed to fill. `tall` runs from 0 where its plants are lowest to 1 where they are tallest. */
interface Plot {
  i: number; outline: Outline; /** Top of the soil, and the ground around it. */ y: number; ground: number; /** It follows the ground of a slope, and both are heights over that. */ lies: boolean; tall: (x: number, z: number) => number; blend: Blend; layers: number; density: number; bloom: readonly string[] | null;
  /** Color of what covers the soil, or null for none. */ tone: string | null; rim: Rim | null; on: 'ground' | 'paving'; kind: 'bed' | 'meadow' | 'grove'; item: Item; random: Random;
}
/** Dug or covered ground that joins up where plantings meet. */
interface Patch { /** Over the ground of a slope. */ lies: boolean; y: number; tone: string; on: 'ground' | 'paving'; rim: Rim | null; ground: number; shapes: Outline[] }

type Style = keyof typeof MIXES;
const MULCH: Readonly<Record<Style, string>> = { cottage: '#42372e', modern: '#2f2b28', formal: '#2f2b28', mediterranean: '#b9ad98', desert: '#c2b39a', woodland: '#3a3028', tropical: '#3a3028', meadow: '#4a3f33' };
const DESERT_ROCK = ['#a98565', '#94714f', '#b6967b', '#8c7a6a'] as const, DESERT_PLANTS = ['fescue', 'echeveria', 'agave', 'dry-grass', 'fescue'] as const satisfies readonly SpeciesName[];
const EARTH = '#4b4034', DEPTH: Readonly<Record<string, number>> = { foundation: 1.8, border: 1.7, walk: 1, terrace: 1.1 };
/** Kinds that keep to a size of their own. */
const SIZED: Readonly<Record<string, Growth>> = { 'box-edging': { height: 0.36, radius: 0.27 }, spreading: { height: 0.45, radius: 0.62 }, 'grass-low': { height: 0.3, radius: 0.22 }, mound: { height: 0.7, radius: 0.55 } };
const BANDS: readonly (Readonly<Partial<Record<'back' | 'mid' | 'front', readonly [number, number]>>>)[] = [{ mid: [-1, 2] }, { mid: [-1, 2] }, { back: [0.5, 2], front: [-1, 0.5] }, { back: [0.6, 2], mid: [0.28, 0.6], front: [-1, 0.28] }];

/** A cast-iron grate around the foot of a tree in paving: two halves of ribs in a frame, over bare soil. */
function grate(b: MeshBuilder, zone: Zone, [x, z]: Vec2, y: number): void {
  const iron = b.batch(zone, { finish: 'blackMetal', color: '#4a443d' }, 'surface', false), half = 0.58, eye = 0.24, top = 0.022, ribs = 11, pitch = (2 * half - 0.08) / ribs;
  b.place([x, y, z], 0, () => {
    b.polygon(b.batch(zone, { finish: 'soil', color: EARTH }, 'surface', false), [[-half, 0.006, half], [half, 0.006, half], [half, 0.006, -half], [-half, 0.006, -half]], { bake: false });
    const bar = (x0: number, z0: number, x1: number, z1: number): void => b.box(iron, [x0, 0, z0], [x1, top, z1], { bake: false, occlude: false, collide: false, skip: ['B'] });
    for (const s of [-1, 1]) { bar(-half, s < 0 ? -half : half - 0.04, half, s < 0 ? -half + 0.04 : half); bar(s < 0 ? -half : half - 0.04, -half + 0.04, s < 0 ? -half + 0.04 : half, half - 0.04); }
    for (let k = 0; k < ribs; k++) {
      const at = -half + 0.04 + (k + 0.5) * pitch, open = Math.sqrt(Math.max(0, Math.pow(eye, 2) - Math.pow(at, 2)));
      for (const s of [-1, 1]) { const from = Math.max(open, 0.012), to = half - 0.04; bar(at - pitch * 0.32, s < 0 ? -to : from, at + pitch * 0.32, s < 0 ? -from : to); }
    }
    b.lathe(iron, [0, 0, 0], [[eye + 0.03, 0], [eye + 0.03, top + 0.004], [eye, top + 0.004], [eye, 0]], 20);
  });
}

const kindsOf = (layer: readonly (readonly [SpeciesName, number])[]): Kind[] => layer.map(([species, weight]) => ({ species, weight }));
/** What stays low enough to leave the stones of a rockery in sight. */
const lowOf = (kinds: readonly Kind[]): readonly Kind[] => { const low = kinds.filter((k) => heightOf(k) < 0.75); return low.length > 0 ? low : kinds; };
const widthOf = ({ species, size }: Kind): number => (species === 'rock' ? 0.3 : size?.radius ?? speciesInfo(species).spread / 2);
const heightOf = ({ species, size }: Kind): number => (species === 'rock' ? 0.25 : size?.height ?? speciesInfo(species).height);
/** Seeded points of a circle, spread evenly. */
const spots = (random: Random, [x, z]: Vec2, r: number, apart: number, most: number): Vec2[] => scatter(random, { x: x - r, z: z - r, w: 2 * r, d: 2 * r }, apart, (px, pz) => Math.hypot(px - x, pz - z) <= r, { max: most });

function pick<T extends { weight: number }>(list: readonly T[], at: number): T {
  let left = at * list.reduce((sum, k) => sum + k.weight, 0);
  for (const k of list) { left -= k.weight; if (left <= 0) return k; }
  return list[list.length - 1]!;
}
/** A slow field over the garden, spread evenly over 0-1, so that one kind grows in sweeps. */
function drifts(random: Random, wave: number): (x: number, z: number) => number {
  const a = wobble(random, wave, 2), b = wobble(random, wave * 1.3, 2);
  return (x, z) => clamp(1 / (1 + Math.exp(-3.4 * (a(x + z * 0.4) + b(z - x * 0.4)) / 1.3)));
}
/** The smallest convex outline around some points. */
function hull(points: readonly Vec2[]): Outline {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]), side = (list: readonly Vec2[]): Vec2[] => {
    const out: Vec2[] = [];
    for (const q of list) { while (out.length > 1) { const [a, b] = [out[out.length - 2]!, out[out.length - 1]!]; if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) > 0) break; out.pop(); } out.push(q); }
    return out.slice(0, -1);
  };
  return [...side(p), ...side(p.reverse())];
}

/** Whether a color is that of leaves. */
export const leafy = (color: string): boolean => { const n = parseInt(color.slice(1), 16), green = n >> 8 & 255; return green >= (n >> 16 & 255) * 0.94 && green > (n & 255) * 1.12; };
/** The color of living leaves nearest to a spec's green, which leans to yellow where the spec's is pure. */
export function foliage(color: string): string {
  const n = parseInt(color.slice(1), 16), r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255, low = Math.min(r, b);
  if (g - low < g * 0.3 || g < r) return color;
  return `#${[Math.max(r, g - (g - low) * 0.56), g, low].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
}
/** Which part of a plant a spec's color is meant for: greens and straws are leaves, anything else is in flower. */
function colored(species: SpeciesName, color: string | undefined): { species: SpeciesName; leaf?: string; bloom?: string } {
  if (!color) return { species };
  const { kind, bloom } = speciesInfo(species);
  if (leafy(color) || kind === 'grass') return { species, leaf: foliage(color) };
  if (kind === 'tree' && !bloom) return species === 'maple' ? { species, leaf: color } : { species: weeps(species) ? 'weeping-cherry' : 'cherry', bloom: color };
  return bloom ? { species: flowering(species, color), bloom: color } : { species, leaf: color };
}

export class Planting {
  readonly nursery: Nursery;
  private readonly plots: Plot[] = [];
  private readonly patches = new Map<string, Patch>();
  /** Ground under grass that is taller than the lawn. */
  private readonly swards: Outline[] = [];
  private readonly style: Style;
  private readonly pots: ReturnType<typeof potFinish>;
  /** Lots whose own ground plants stand in as they are, without a dug bed. */
  private readonly wild: boolean;

  private readonly troughs: Trough[];

  constructor(private readonly g: Garden, private readonly world: World, troughs: readonly Trough[]) {
    const { lot } = g.house.spec, water = world.shores[0]?.kind;
    this.nursery = new Nursery(g);
    this.style = ({ desert: 'desert', forest: 'woodland', city: 'modern', hillside: 'mediterranean', rural: 'cottage', waterfront: water === 'sea' ? 'tropical' : water === 'canal' ? 'modern' : 'woodland', suburb: 'cottage' } as const)[world.context];
    this.wild = lot.ground === 'desert' || lot.ground === 'forest';
    this.pots = potFinish(g.house.random('pots'));
    this.troughs = [...troughs, ...this.roofs()];
  }

  /** Lays out and plants everything the spec lists, and returns the ground that grass must leave free. */
  build(): void {
    const { g } = this;
    // Whatever stands in the garden keeps its footing free of plants.
    for (const { kind, outline, around: r } of g.hard) if (kind === 'object') { const [x, z] = centroid(outline), size = Math.sqrt(Math.abs(area(outline))), n = Math.ceil(Math.max(r.w, r.d) / Math.max(0.3, Math.min(r.w, r.d))); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n - 0.5; this.nursery.claim(x + (r.w >= r.d ? t * r.w : 0), z + (r.w >= r.d ? 0 : t * r.d), Math.min(size, r.w, r.d) * 0.55 + 0.04); } }
    const bowls = new Set(g.entries.map((entry) => this.bowlFor(entry)));
    for (const entry of g.entries) if (entry.item.type === 'rock' && !bowls.has(entry)) this.rock(entry);
    for (const entry of g.entries) if (entry.item.type === 'bed') this.bed(entry); else if (entry.item.type === 'planting') this.planting(entry);
    this.singles();
    this.screens();
    for (const entry of g.entries) if (entry.item.type === 'grove') this.grove(entry); else if (entry.item.type === 'scatter') this.scattered(entry);
    for (const plot of this.plots) this.fill(plot);
    for (const t of this.troughs) if (!t.planted) t.fill?.(this.nursery);
    this.slopes();
    for (const { outline, y, tone, lies } of g.beds) this.patch(y, 'ground', tone ?? MULCH[this.style], undefined, lies).shapes.push(outline);
    this.dig();
    this.strew();
    this.sow();
  }

  /** Roofs planted as a meadow or with stonecrop. */
  private roofs(): Trough[] {
    const { house } = this.g;
    return (house.spec.roofs ?? []).flatMap((r, k): Trough[] => {
      const { x, z, w, d } = r.over, top = r.planted ? roofTopAt(house, x + w / 2, z + d / 2) : null, outline = cornersOf(r.over), random = house.random(`roof:${k}`);
      if (top === null) return [];
      if (r.planted === 'meadow') house.grass.push({ outline, holes: [], y: top, height: 0.26, density: 0.85, kind: 'meadow' });
      return [{ outline: cornersOf(grownRect(r.over, -0.22)), y: top, planted: false, fill: (nursery) => {
        const list = kindsOf(r.planted === 'sedum' ? [['sedum', 6], ['echeveria', 1], ['fescue', 1]] : [['daisy', 3], ['fescue', 3], ['allium', 1], ['sedum', 2]]), drift = drifts(random, 2);
        for (const [px, pz] of scatter(random, grownRect(r.over, -0.2), r.planted === 'sedum' ? 0.34 : 0.5, () => true)) { const kind = pick(list, clamp(drift(px, pz) + (random() - 0.5) * 0.4)); if (kind.species !== 'rock') nursery.grow(kind.species, px, pz, top, random, { height: Math.min(0.4, heightOf(kind)) }); }
      } }];
    });
  }

  /** Shrubs of differing heights before a tall hedge that fills the view from a window. */
  private screens(): void {
    const { g, nursery } = this, windows = g.house.holes.filter((h) => { if (h.kind === 'garage' || h.beyond) return false; const [x, , z] = wallPoint(h.run, h.at, 0, 1); return g.aboveAt(h.run.level.floor, x, z) < 1.5; }).map((h) => ({ half: h.w / 2, at: wallPoint(h.run, h.at, 0, WALL_OUT), out: OUTWARD[h.run.side] }));
    for (const { item, i } of g.entries) {
      const h = item.h ?? 1, half = (item.w ?? 0.6) / 2;
      if (item.type !== 'hedge' || h < 1.5) continue;
      const random = g.random(i, ':screen'), line = resample(lineOf(item), 0.7), kinds = kindsOf([['viburnum', 3], ['laurel', 3], ['hydrangea', 2], ['rhododendron', 2]]), bed = this.ground(...line[0]!, g.groundAt(...line[0]!));
      let before: Vec2 | null = null;
      line.forEach((p, k) => {
        const q = line[k + 1] ?? p, o = k + 1 < line.length ? p : line[k - 1] ?? p, l = gap(o, q) || 1, left: Vec2 = [-(q[1] - o[1]) / l, (q[0] - o[0]) / l];
        const pane = windows.find(({ at, out, half: w }) => { const dx = p[0] - at[0], dz = p[1] - at[2], ahead = dx * out[0] + dz * out[2]; return ahead > 1 && ahead < 7 && Math.abs(dx * out[2] - dz * out[0]) < w + ahead * 0.6; }), side = pane && Math.sign((pane.at[0] - p[0]) * left[0] + (pane.at[2] - p[1]) * left[1]);
        const spot = !side ? undefined : [0.42, 0.34, 0.26].map((off): Vec2 => [p[0] + left[0] * side * (half + off), p[1] + left[1] * side * (half + off)]).find(([x, z]) => g.room(x, z, 0.22, (hard) => hard.i === i) >= 0.22 && (bed.lies ? g.slopes(x, z, g.groundAt(x, z)) : Math.abs(g.groundAt(x, z) - bed.y) < 0.02) && !nursery.shaded(x, z, 0.5) && !this.plots.some((plot) => insideOutline(plot.outline, x, z)));
        if (!spot) { before = null; return; }
        const kind = pick(kinds, random());
        if (kind.species === 'rock' || !nursery.grow(kind.species, ...spot, this.rise(bed, ...spot), random, { height: h * (0.34 + random() * 0.36), radius: 0.4 + random() * 0.16 })) return;
        bed.shapes.push(before ? hull([...disc(before, 0.36, 0.36, 10), ...disc(spot, 0.36, 0.36, 10)]) : disc(spot, 0.36, 0.36, 12));
        before = spot;
      });
    }
  }

  /** The bed that soil of one kind at one height belongs to. */
  private patch(y: number, on: 'ground' | 'paving', tone: string, own?: { key: string; rim: Rim | null; ground: number }, lies = false): Patch {
    const key = `${own ? own.key : `${y.toFixed(2)} ${on} ${tone}`}${lies ? ' lies' : ''}`, known = this.patches.get(key);
    if (known) return known;
    const made: Patch = { lies, y, tone, on, rim: own?.rim ?? (on === 'paving' ? { color: '#8f887c', h: 0.03, w: 0.07 } : null), ground: own?.ground ?? y, shapes: [] };
    this.patches.set(key, made);
    return made;
  }

  /** The bed that the usual soil at a place on the ground belongs to: on a slope one for all of it, which follows the ground. */
  private ground(x: number, z: number, y: number): Patch { const lies = this.g.slopes(x, z, y); return this.patch(lies ? 0 : y, 'ground', MULCH[this.style], undefined, lies); }
  /** Height of the soil of a bed at a point. */
  private rise({ y, lies }: Pick<Plot, 'y' | 'lies'>, x: number, z: number): number { return lies ? y + this.g.house.landAt(x, z) : y; }

  /** What a spot is made of, and its height. */
  private footing(x: number, z: number, want: number | undefined): { y: number; on: Footing; trough?: Trough } {
    const { g } = this, height = want === undefined ? undefined : g.up(want), trough = this.troughs.find((t) => insideOutline(t.outline, x, z) && (height === undefined ? t.y - g.standAt(x, z) < 1.2 : Math.abs(height - t.y) < 0.62));
    if (trough) return { y: trough.y, on: 'soil', trough };
    const plot = this.plots.find((p) => p.kind !== 'meadow' && insideOutline(p.outline, x, z) && (height === undefined || Math.abs(height - this.rise(p, x, z)) < 0.45));
    if (plot) return { y: this.rise(plot, x, z), on: 'soil' };
    const y = g.standAt(x, z, want), floor = g.tops.some((t) => t.kind !== 'terrace' && Math.abs(t.y - y) < 0.03 && insideOutline(t.outline, x, z)), laid = g.paved.some((p) => Math.abs(p.y + (p.lies ? g.house.landAt(x, z) : 0) - y) < 0.02 && insideOutline(p.outline, x, z));
    const flat = floor || laid || want !== undefined || y > g.house.landAt(x, z) + 0.02 || g.hard.some((h) => h.kind === 'water' && insideOutline(h.outline, x, z));
    return { y: flat ? y : this.world.ground(x, z), on: floor ? 'floor' : laid ? 'paving' : 'ground' };
  }
  /** Ground that keeps a plant with this footing out. */
  private readonly barring = (on: Footing) => (h: Hard): boolean => (on === 'paving' ? h.kind === 'paving' || h.kind === 'terrace' : on === 'floor' ? h.kind === 'paving' || h.kind === 'terrace' || h.kind === 'deck' || h.kind === 'house' : false);

  /** The nearest spot to a point where a plant has room for its foot, with the same thing under it. */
  private spot(x: number, z: number, need: number, want: number | undefined): { x: number; z: number; y: number; on: Footing; trough?: Trough } | null {
    const { g, world } = this, here = this.footing(x, z, want);
    if (here.on === 'soil' || g.aboveAt(here.y, x, z) > 1.3) return { x, z, ...here };
    const skip = this.barring(here.on), fits = (px: number, pz: number, r: number, kerbs = true): boolean => g.room(px, pz, r, skip) >= r && !world.wet([px, pz], 0.1) && !(kerbs && this.plots.some((p) => p.rim && distanceToOutline(p.outline, px, pz) < p.rim.w + r));
    if (fits(x, z, need)) return { x, z, ...here };
    for (const share of [1, 0.5]) for (let d = 0.12; d < 3.2; d += 0.14) for (let k = 0, n = Math.round(8 + d * 8); k < n; k++) {
      const a = (k + (Math.round(d / 0.14) % 2) / 2) / n * 2 * Math.PI, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d;
      if (!g.onLot(px, pz, 0.15) || !fits(px, pz, need * share, share === 1)) continue;
      const there = this.footing(px, pz, want);
      if (Math.abs(g.aboveAt(there.y, px, pz) - g.aboveAt(here.y, x, z)) < 0.3 && (!g.house.land || Math.abs(there.y - here.y) < 0.3 + d * 0.6)) return { x: px, z: pz, ...there };
    }
    return null;
  }

  private rock({ item, i }: Entry): void {
    const { g } = this, r = item.r ?? 0.4, at = item.at ?? [0, 0], [x, z] = this.beside([at[0], at[1]], 0.9, (px, pz) => Math.min(0, ...this.troughs.map((t) => distanceToOutline(t.outline, px, pz) - r * 0.85))), y = item.y === undefined ? this.footing(x, z, undefined).y : g.standAt(x, z, item.y);
    boulder(g.b, g.house.yardAt(x, z), [x, z], y, r, g.random(i), item.color);
    this.nursery.claim(x, z, r * 0.9);
    if (g.aboveAt(y, x, z) < 0.3) g.bare.push(disc([x, z], r * 0.8, r * 0.8, 10));
  }

  /** The nearest place to a point, at most `reach` metres away, where `room` is largest. */
  private beside(at: Vec2, reach: number, room: (x: number, z: number) => number): Vec2 {
    let best = at, most = room(...at);
    for (let d = 0.08; d <= reach; d += 0.08) for (let k = 0; k < 16; k++) { const x = at[0] + Math.cos(k / 8 * Math.PI) * d, z = at[1] + Math.sin(k / 8 * Math.PI) * d, wide = room(x, z); if (wide > most + 0.02 && this.g.onLot(x, z, 0.2)) { best = [x, z]; most = wide; } }
    return best;
  }

  /** The stone a spec sets a plant on top of. It is hollowed out as a bowl for that plant. */
  private bowlFor({ item: { type, at, y } }: Entry): Entry | undefined { return at && y !== undefined && y > 0.15 && (type === 'shrub' || type === 'flowers') && !this.troughs.some((t) => insideOutline(t.outline, at[0], at[1])) ? this.g.entries.find(({ item: o }) => o.type === 'rock' && o.at && o.y === undefined && gap([o.at[0], o.at[1]], [at[0], at[1]]) < (o.r ?? 0.4) * 0.5) : undefined; }

  // Single plants -------------------------------------------------------------------------------------------------

  /** Trees, shrubs and flowers that the spec places one by one. Those close together share a bed. */
  private singles(): void {
    const { g, nursery } = this, placed: { x: number; z: number; r: number; y: number; on: Footing; tree: boolean; bowl: Item | undefined; grow: (x: number, z: number, y: number, inPot: number) => void; random: Random }[] = [];
    for (const entry of g.entries) {
      const { item, i } = entry, random = g.random(i), [x, z] = this.carried(item), bowl = this.bowlFor(entry)?.item, wide = item.r ?? 0.5, by = bowl ? this.beside([x, z], 0.3, (px, pz) => Math.min(wide, nursery.wallGap(px, pz, g.house.landAt(px, pz), g.house.landAt(px, pz) + 1.5))) : null, own = by ? { x: by[0], z: by[1], y: this.footing(by[0], by[1], undefined).y, on: 'floor' as const } : null;
      const one = (species: SpeciesName, tree: boolean, r: number, growth: Growth): void => {
        const at: ReturnType<Planting['spot']> = own ?? this.spot(...(tree && item.y === undefined ? this.world.aside([x, z], r) : [x, z] as const), tree ? 0.28 : Math.min(0.3, r * 0.6), item.y);
        if (!at) { g.problem(`${item.type} ${i} has nowhere to grow`); return; }
        if (at.trough) at.trough.planted = true;
        // A tree set close to a wall stands off it as far as its crown needs, when the garden has the room. An old oak stays: the house was built around it, and a limb of it may go in.
        const base = species === 'old-oak' ? at : tree && !this.welled(x, z) ? this.offStone(this.stoodOff(at, r, growth.height ?? speciesInfo(species).height), at.on) : at;
        placed.push({ ...base, r: tree ? clamp(0.32 + (growth.height ?? 5) * 0.035, 0.4, 0.72) : Math.min(r + 0.1, 1.1), y: at.y, on: at.on, tree, bowl, random, grow: (px, pz, y) => { if (!nursery.grow(species, px, pz, y, random, growth, true)) g.problem(`${item.type} ${i} has no room`); } });
      };
      if (item.type === 'tree' || item.type === 'cypress' || item.type === 'palm') {
        const name = item.type === 'tree' ? (item.species as string | undefined) ?? 'shade' : item.type, known = speciesFor(name, 'tree');
        if (!known) { g.problem(`no tree is called ${name}`); continue; }
        // Where a tree comes up through a deck beside the house, only one that carries its crown above the roof has room.
        const { species, ...paint } = colored(this.welled(x, z) && known !== 'old-oak' ? 'pine' : known, item.color), info = speciesInfo(species), usual = item.type === 'cypress' ? 4.2 : item.type === 'palm' ? 6 : info.height, h = Math.max((item.h ?? usual) * (item.jitter === false || item.h !== undefined ? 1 : 0.9 + random() * 0.2), this.welled(x, z) && known !== 'old-oak' ? nursery.overRoof(x, z) : 0), spread = num(item.spread) ?? 1;
        one(species, true, info.spread / 2 * h / info.height * spread, { height: h, spread, ...(species === 'wind-palm' ? { lean: (item.rot ?? 90) + (random() - 0.5) * 16 } : {}), ...paint });
      } else if (item.type === 'shrub' || item.type === 'cactus') {
        const name = item.type === 'cactus' ? 'cactus' : item.form ?? 'mound', known = speciesFor(name, 'shrub');
        if (!known) { g.problem(`no shrub is called ${name}`); continue; }
        const { species, ...paint } = colored(known, item.color), info = speciesInfo(species), r = item.type === 'cactus' && item.r === undefined ? info.spread / 2 : (item.r ?? 0.6) * (item.jitter === false ? 1 : 0.92 + random() * 0.16);
        // Upright and clipped forms keep the slenderness of their kind when only a radius is given.
        one(species, false, r, { radius: r, height: item.h ?? (item.type === 'cactus' ? 1.9 + random() * 0.7 : info.height / (info.spread / 2) * r * (r > 0.8 ? 0.8 : 1)), ...paint });
      } else if (item.type === 'flowers') {
        const name = item.kind ?? 'bloom', named = speciesFor(name, 'flower'), r = item.r ?? 0.5;
        if (!named) { g.problem(`no flower is called ${name}`); continue; }
        const known = item.color ? flowering(named, item.color) : named, info = speciesInfo(known), half = info.spread / 2 * (item.h ? clamp(item.h / info.height, 0.6, 1.5) : 1), at: ReturnType<Planting['spot']> = own ?? this.spot(x, z, Math.min(0.25, r * 0.6), item.y), bloom = item.color ?? info.bloom?.[Math.floor(random() * (info.bloom?.length ?? 1))];
        if (!at) { g.problem(`flowers ${i} have nowhere to grow`); continue; }
        if (at.trough) at.trough.planted = true;
        const skip = this.barring(at.on), trough = at.trough;
        placed.push({ ...at, r: r + 0.06, tree: false, bowl, random, grow: (px, pz, y, inPot) => {
          const wide = inPot > 0 ? inPot : Math.max(0.05, r - half * 0.5), list = wide < half * 0.75 ? [[px, pz] as Vec2] : spots(random, [px, pz], wide, half * 1.15, 40);
          for (const [fx, fz] of list) if (inPot > 0 || (trough ? insideOutline(trough.outline, fx, fz) : at.on === 'soil' || g.room(fx, fz, 0.08, skip) >= 0.08)) nursery.grow(known, fx, fz, y, random, { height: item.h ? item.h * (0.88 + random() * 0.24) : undefined, radius: half * (0.88 + random() * 0.24), bloom }, true);
        } });
      }
    }
    for (const s of placed) {
      if (s.on === 'soil') { s.grow(s.x, s.z, s.y, 0); continue; }
      const beside = placed.filter((o) => o !== s && o.on === s.on && (Math.abs(o.y - s.y) < 0.05 || (g.slopes(o.x, o.z, o.y) && g.slopes(s.x, s.z, s.y))) && gap([o.x, o.z], [s.x, s.z]) < o.r + s.r + (s.on === 'paving' ? 0.3 : 0.55));
      if (s.on === 'floor' || (s.on === 'paving' && !s.tree && beside.length === 0)) {
        // Off the ground, and alone on a terrace, plants stand in pots.
        const r = s.bowl ? (s.bowl.r ?? 0.4) * 1.08 : clamp(s.tree ? 0.36 : s.r * 0.62, 0.13, 0.42), h = r * (s.bowl ? 1.1 : s.tree ? 1.5 : 1.25 + s.random() * 0.35), made = s.bowl ? { finish: 'concrete' as const, color: s.bowl.color ?? '#a39b8d' } : this.pots[Math.floor(s.random() * this.pots.length)]!;
        s.grow(s.x, s.z, pot(g.b, g.house.yardAt(s.x, s.z), [s.x, s.z], s.y, r, h, made, s.random), r * 0.62);
        if (s.bowl) g.bare.push(disc([s.x, s.z], r * 0.8, r * 0.8, 14));
        continue;
      }
      s.grow(s.x, s.z, s.y, 0);
      if (this.wild && s.on === 'ground') continue;
      if (s.on === 'paving' && s.tree && beside.length === 0) { grate(g.b, g.house.yardAt(s.x, s.z), [s.x, s.z], s.y); continue; }
      const bed = s.on === 'paving' ? this.patch(s.y, 'paving', MULCH[this.style]) : this.ground(s.x, s.z, s.y);
      bed.shapes.push(disc([s.x, s.z], s.r, s.r, 18));
      for (const o of beside) if (o.x > s.x || (o.x === s.x && o.z > s.z)) bed.shapes.push(hull([...disc([s.x, s.z], s.r * 0.85, s.r * 0.85, 14), ...disc([o.x, o.z], o.r * 0.85, o.r * 0.85, 14)]));
    }
  }

  /** Where a single plant stands: a planter that had to move takes its plants along. */
  private carried({ at, y }: Item): Vec2 {
    const [x, z] = at ?? [0, 0], by = this.troughs.find((t) => t.drawn && insideOutline(t.drawn.outline, x, z) && (y === undefined || Math.abs(this.g.up(y) - t.y) < 0.62))?.drawn?.by ?? [0, 0];
    return [x + by[0], z + by[1]];
  }
  private welled(x: number, z: number): boolean { return this.g.wells.some((w) => gap(w, [x, z]) < 0.01); }

  /** Moves a tree away from the house until its crown fits, at most 1.4 m. */
  private stoodOff(at: { x: number; z: number; y: number; on: Footing }, r: number, h: number): { x: number; z: number } {
    const { g, nursery, world } = this, skip = this.barring(at.on), clear = (x: number, z: number): number => nursery.wallGap(x, z, at.y + h * 0.35, at.y + h);
    let best = { x: at.x, z: at.z }, room = clear(at.x, at.z);
    if (room >= r || at.on === 'soil' || at.on === 'floor') return best;
    for (let d = 0.2; d <= 1.4 && room < r; d += 0.2) for (let k = 0; k < 16; k++) {
      const x = at.x + Math.cos(k / 8 * Math.PI) * d, z = at.z + Math.sin(k / 8 * Math.PI) * d, wide = clear(x, z);
      if (wide > room + 0.12 && g.onLot(x, z, 0.4) && g.room(x, z, 0.3, skip) >= 0.3 && !world.wet([x, z], 0.3) && Math.abs(g.aboveAt(this.footing(x, z, undefined).y, x, z) - g.aboveAt(at.y, at.x, at.z)) < 0.05) { best = { x, z }; room = wide; }
    }
    return best;
  }

  /** A tree does not grow up through a boulder or out of a garden wall: the nearest place beside those that stand where it was drawn. */
  private offStone(at: { x: number; z: number }, on: Footing): { x: number; z: number } {
    const { g, world } = this, rocks = on === 'ground' ? g.entries.filter(({ item }) => item.type === 'rock' && item.at && item.y === undefined).map(({ item }) => ({ x: item.at![0], z: item.at![1], r: (item.r ?? 0.4) * 0.95 + 0.3 })) : [], walls = on === 'ground' ? g.hard.filter((h) => (h.kind === 'terrace' || (h.kind === 'wall' && g.entries.some(({ item, i }) => i === h.i && item.type === 'wall-low'))) && distanceToOutline(h.outline, at.x, at.z) < 2) : [], clear = (x: number, z: number): number => Math.min(0, ...rocks.map((o) => gap([o.x, o.z], [x, z]) - o.r), ...walls.map((h) => distanceToOutline(h.outline, x, z) - 0.36));
    if (clear(at.x, at.z) >= 0) return at;
    const [x, z] = this.beside([at.x, at.z], 1.6, (px, pz) => (g.room(px, pz, 0.3) < 0.3 || world.wet([px, pz], 0.2) ? -9 : clear(px, pz)));
    return { x, z };
  }

  // Beds and borders -----------------------------------------------------------------------------------------------

  /** Species of a planting by layer: a style's own, or the kinds a spec lists sorted by their height. */
  private blendOf(name: unknown, i: number): { blend: Blend; tone: string } {
    const custom = name as { kinds?: readonly string[]; weights?: readonly number[] } | undefined;
    if (typeof name === 'object' && custom?.kinds && custom.kinds.length > 0) {
      const kinds: Kind[] = [];
      custom.kinds.forEach((k, n) => {
        const species = k === 'rock' ? 'rock' : speciesFor(k);
        if (species) kinds.push({ species, weight: custom.weights?.[n] ?? 1, ...(SIZED[k] ? { size: SIZED[k]! } : {}) }); else this.g.problem(`planting ${i} asks for ${k}, which nothing grows as`);
      });
      const layer = (from: number, to: number): Kind[] => { const own = kinds.filter((k) => heightOf(k) >= from && heightOf(k) < to); return own.length > 0 ? own : kinds; };
      const low = kinds.filter((k) => k.species !== 'rock' && heightOf(k) < 0.7).map((k) => ({ ...k, weight: Math.sqrt(k.weight) }));
      return { blend: { back: layer(1.05, 9), mid: layer(0.5, 1.05), front: layer(0, 0.5), fill: low.length > 0 ? low : kindsOf(MIXES.cottage.fill), trees: kindsOf(MIXES.woodland.trees) }, tone: MULCH[this.style] };
    }
    const style = typeof name === 'string' ? name : this.style, own = mixFor(style);
    if (!own) { this.g.problem(`planting ${i} asks for a mix called ${style}`); return { blend: { back: [], mid: [], front: [], fill: [], trees: [] }, tone: EARTH }; }
    return { blend: { back: kindsOf(own.back), mid: kindsOf(own.mid), front: kindsOf(own.front), fill: kindsOf(own.fill), trees: kindsOf(own.trees), bloom: own.bloom }, tone: MULCH[style as Style] ?? MULCH[this.style] };
  }

  private bed(entry: Entry): void {
    const { g } = this, { item, i } = entry, whole = wound(outlineOf(item)), [cx, cz] = centroid(whole), ground = g.standAt(cx, cz, item.y), random = g.random(i), plants = typeof item.plants === 'string' ? item.plants : 'mixed', { tone } = this.blendOf(undefined, i), context = this.blendOf(undefined, i).blend;
    // Up on a roof the soil needs a box of its own.
    const lies = g.slopes(cx, cz, ground), high = g.aboveAt(ground, cx, cz) > 1.3, edge = item.edge as { color?: string; h?: number; w?: number } | string | undefined, own = typeof edge === 'object' ? edge : {}, kerb: Rim | null = high ? { color: own.color ?? '#77736b', h: 0.36, w: 0.07 } : edge === 'none' || edge === false as unknown ? null : { color: own.color ?? '#9b958a', h: own.h ?? 0.02, w: own.w ?? 0.1 };
    const floors = kindsOf([['zinnia', 2], ['daisy', 2], ['lavender', 1], ['tulip', 1]]), shrubs = context.back.concat(context.mid).filter((k) => k.species !== 'rock' && speciesInfo(k.species).kind === 'shrub');
    const blooms: Kind[] = [0, 1].map(() => pick(floors, random())), grasses = kindsOf([['fountain-grass', 2], ['miscanthus', 1], ['fescue', 1]]), low = context.fill;
    const blend: Blend = plants === 'flowers' ? { ...context, back: blooms, mid: blooms, front: blooms, fill: blooms } : plants === 'shrubs' ? { ...context, back: shrubs, mid: [...shrubs, { species: 'fountain-grass', weight: 1 }], front: [...shrubs.filter((k) => heightOf(k) < 1), ...low], fill: low }
      : plants === 'grass' ? { ...context, back: grasses, mid: grasses, front: kindsOf([['fescue', 3], ['daisy', 1]]), fill: kindsOf([['fescue', 2], ['sedum', 1]]) } : context;
    const regions = difference(whole, high ? this.rooms(ground) : g.hard.filter((h) => h.kind === 'house' || h.kind === 'path' || h.kind === 'steps' || h.kind === 'water').map((h) => h.outline)).filter((r) => area(r.outline) > 0.08), raised = kerb && kerb.h > 0.16 ? kerb.h - 0.05 : 0;
    if (regions.length === 0) { g.problem(`bed ${i} lies under something else`); return; }
    for (const { outline } of regions) this.plots.push({ i, outline, y: (lies ? 0 : ground) + raised, ground: lies ? 0 : ground, lies, tall: this.rising(outline), blend, layers: Math.min(box(outline).w, box(outline).d) < 0.9 ? 1 : 3, density: (num(item.density) ?? 1.2) / 1.2, bloom: item.color ? [item.color] : null, tone: item.mulch === 'none' ? EARTH : tone, rim: kerb, on: 'ground', kind: 'bed', item, random });
  }

  /** The outlines of the rooms that stand at some height above the ground. */
  private rooms(y: number): Outline[] { return this.g.house.levels.filter((l) => l.floor < y + 1 && l.top > y + 0.4).flatMap((l) => l.spec.footprint.map((r) => cornersOf(grownRect(r, WALL_OUT)))); }

  /** How plants rise over a bed from its open edges to whatever stands behind it, or to its middle. */
  private rising(outline: Outline): (x: number, z: number) => number {
    const { g } = this, open: [Vec2, Vec2][] = [], closed: [Vec2, Vec2][] = [], n = outline.length;
    outline.forEach((a, k) => { const c = outline[(k + 1) % n]!, m = toward(a, c, 0.5); (g.room(m[0], m[1], 0.5, (h) => h.kind !== 'house' && h.kind !== 'wall') < 0.5 || !g.onLot(m[0], m[1], 0.4) ? closed : open).push([a, c]); });
    const near = (edges: readonly [Vec2, Vec2][], x: number, z: number): number => edges.reduce((d, [a, c]) => nearer(d, x, z, a, c), 99), half = Math.max(0.3, 0.85 * Math.abs(area(outline)) / lengthOf(outline, true) * 2);
    if (open.length === 0) return () => 0.6;
    return closed.length === 0 ? (x, z) => clamp(near(open, x, z) / half) : (x, z) => { const a = near(open, x, z), c = near(closed, x, z); return a / (a + c + 1e-6); };
  }

  private planting(entry: Entry): void {
    const { g } = this, { item, i } = entry, kind = item.kind ?? 'border', random = g.random(i, `:planting${item.seed ?? ''}`), shape = g.random(i, ':outline'), { blend, tone } = this.blendOf(item.mix, i), layers = clamp(Math.round(num(item.layers) ?? 3), 1, 3), density = clamp(num(item.density) ?? 1, 0.3, 3);
    const edge = item.edge as { color?: string; h?: number; w?: number } | string | undefined, kerb: Rim | null = typeof edge === 'object' ? { color: edge.color ?? '#9b958a', h: edge.h ?? 0.08, w: edge.w ?? 0.1 } : null, raised = kerb && kerb.h > 0.16 ? kerb.h - 0.05 : 0;
    const bloom = Array.isArray(item.bloom) && item.bloom.length > 0 ? item.bloom as string[] : null, soil = item.mulch === 'none' ? EARTH : typeof item.mulch === 'string' && item.mulch.startsWith('#') ? item.mulch : tone;
    const add = (outline: Outline, tall: Plot['tall'], what: Plot['kind'], y: number, on: Plot['on'], deep: number): void => { const [cx, cz] = centroid(outline), lies = on === 'ground' && g.slopes(cx, cz, g.groundAt(cx, cz)) && Math.abs(y - g.groundAt(cx, cz)) < 1.5, base = lies ? 0 : y; this.plots.push({ i, outline, y: base + raised, ground: base, lies, tall, blend, layers: deep < 0.75 ? Math.min(layers, 2) : layers, density, bloom, tone: what === 'meadow' || (item.mulch === 'none' && this.wild) ? null : soil, rim: kerb, on, kind: what, item, random }); };
    if (item.poly && item.poly.length > 2 && (kind === 'meadow' || kind === 'grove' || !item.along)) {
      const tension = tensionOf(item.smooth ?? true), whole = wound(tension === null ? outlineOf(item) : noisyLoop(smoothLoop(item.poly.map(([x, z]): Vec2 => [x, z]), tension, 0.3), shape, kind === 'meadow' ? 0.18 : 0.25, 3.5, 0.3)), { x, z, w, d } = g.lot;
      const inside = [[x + 0.06, z + 0.06], [x + w - 0.06, z + 0.06], [x + w - 0.06, z + d - 0.06], [x + 0.06, z + d - 0.06]] as Outline, clipped = whole.map(([px, pz]): Vec2 => [clamp(px, inside[0]![0], inside[2]![0]), clamp(pz, inside[0]![1], inside[2]![1])]);
      const regions = difference(clipped, g.hard.filter((h) => h.kind !== 'wall' && h.kind !== 'object').map((h) => h.outline)).filter((r) => area(r.outline) > 0.5);
      if (regions.length === 0) { g.problem(`planting ${i} has no open ground`); return; }
      for (const { outline } of regions) { const [cx, cz] = centroid(outline); add(outline, this.rising(outline), kind === 'meadow' || kind === 'grove' ? kind : 'bed', g.groundAt(cx, cz), 'ground', 2); }
      return;
    }
    // An edging is laid in long, calm curves.
    const depth = num(item.depth) ?? DEPTH[kind] ?? 1.6, sway = kerb ? wobble(shape, 7, 2) : wobble(shape, 3.3, 3), swing = kerb ? Math.min(0.3, 0.34 / depth) : 0.3, found = this.lines(entry, kind, depth).map((line) => this.beforeHedge(line));
    let planted = 0;
    // Where a line is broken up into short pieces, those are planted too.
    for (const share of [1, 0.45]) for (const { base, into, tall, wall, own, least } of planted > 0 ? [] : found) {
      const n = Math.floor(base.length / 2), mid: Vec2 = [base[n]![0] + into[n]![0] * depth * 0.5, base[n]![1] + into[n]![1] * depth * 0.5], y = g.standAt(mid[0], mid[1], item.y), laid = g.paved.some((p) => Math.abs(p.y - y) < 0.02 && insideOutline(p.outline, mid[0], mid[1]));
      // A wall or fence that the line runs along stands at the bed's back.
      const behind = new Set(g.hard.filter((h) => h.kind === 'wall' && base.filter((p) => distanceToOutline(h.outline, p[0], p[1]) < 0.12).length * 0.25 > Math.min(base.length * 0.08, Math.max(h.around.w, h.around.d) * 0.5)));
      const skip = (h: Hard): boolean => h === own || h.kind === 'object' || behind.has(h) || (laid && (h.kind === 'paving' || h.kind === 'terrace'));
      const blocked = (x: number, z: number): boolean => !g.onLot(x, z, 0.05) || g.room(x, z, 0.06, (h) => skip(h) || h.kind === 'wall') < 0.05 || !g.free(x, z, 0, skip) || this.world.wet([x, z], 0.1) || (!laid && g.slopes(...mid, y) ? !g.slopes(x, z, g.groundAt(x, z)) : Math.abs(g.groundAt(x, z) - (laid ? g.groundAt(mid[0], mid[1]) : y)) > 0.06);
      for (const s of strips(base, into, (along) => depth * (0.82 + swing * sway(along + base[0]![0] + base[0]![1])), tall, wall ? 0.42 : behind.size > 0 ? 0.25 : 0, blocked, least * share)) { add(s.outline, s.tall, 'bed', y, laid ? 'paving' : 'ground', depth); planted++; }
    }
    if (planted === 0) g.problem(`planting ${i} has no open ground`);
  }

  /** A border whose line runs through a hedge grows along that side of the hedge which the garden sees. */
  private beforeHedge(line: ReturnType<Planting['lines']>[number]): typeof line {
    const { g } = this, hedges = g.hard.filter((h) => h.kind === 'wall' && g.entries.some(({ item, i }) => i === h.i && item.type === 'hedge')).map((h) => h.outline);
    const out = (p: Vec2, d: Vec2): number => { let t = 0; while (t < 2.4 && hedges.some((h) => distanceToOutline(h, p[0] + d[0] * t, p[1] + d[1] * t) < 0.03)) t += 0.08; return t; };
    const ways = line.base.map((p, k) => { const d = line.into[k]!; return [out(p, d), out(p, [-d[0], -d[1]])] as const; }), inside = ways.filter(([a, c]) => a > 0 && c > 0);
    if (inside.length < line.base.length * 0.2) return line;
    const back = inside.filter(([a, c]) => c < a).length > inside.length / 2, into = back ? line.into.map(([x, z]): Vec2 => [-x, -z]) : line.into;
    return { ...line, into, base: line.base.map((p, k): Vec2 => { const t = ways[k]![back ? 1 : 0]; return [p[0] + into[k]![0] * t, p[1] + into[k]![1] * t]; }), least: 0.8 };
  }

  /** The lines a planting follows, with the way into the bed from each and the side its tall plants stand on. */
  private lines({ item, i }: Entry, kind: string, depth: number): { base: Outline; into: Outline; tall: 'base' | 'far'; wall: boolean; own?: Hard | undefined; least: number }[] {
    const { g } = this, along = item.along, where = typeof along === 'string' ? along : '', ref = where.slice(where.indexOf(':') + 1);
    const beside = (line: Outline, away: number, side: 1 | -1, tall: 'base' | 'far', own?: Hard): ReturnType<Planting['lines']>[number] => { const base = away === 0 ? line : offsetLine(line, away * side), next = offsetLine(line, away * side + side); return { base, into: base.map((p, k): Vec2 => { const q = next[k]!, l = gap(p, q) || 1; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; }), tall, wall: false, own, least: 1.2 }; };
    if (kind === 'foundation' || where.startsWith('facade')) {
      const sides = !where || ref === 'all' ? (where ? ['S', 'N', 'E', 'W'] : ['S']) : ref.split(',').map((s) => s.trim().toUpperCase());
      return g.house.runs.filter((r) => sides.includes(r.side) && ((over) => over < 1.5 && over > -0.6)(g.aboveAt(r.level.floor, ...((p): [number, number] => [p[0], p[2]])(wallPoint(r, (r.from + r.to) / 2, 0, 0.6))))).flatMap((r) => {
        const [ox, , oz] = OUTWARD[r.side], out: Vec2 = [ox, oz], level = r.side === 'N' || r.side === 'S', line = r.line + (out[0] + out[1]) * 0.18, ends: [Vec2, Vec2] = level ? [[r.from, line], [r.to, line]] : [[line, r.from], [line, r.to]], base = resample(ends, 0.25);
        return base.length < 3 ? [] : [{ base, into: base.map((): Vec2 => [out[0], out[1]]), tall: 'base' as const, wall: true, least: 0.9 }];
      });
    }
    if (where.startsWith('path:')) {
      const path = g.paths.get(ref);
      if (!path) { g.problem(`planting ${i} follows a path called ${ref}`); return []; }
      const line = resample(path.line, 0.25), own = g.hard.find((h) => h.kind === 'path' && h.i === path.i);
      return [beside(line, path.width / 2, 1, 'far', own), beside(line, path.width / 2, -1, 'far', own)];
    }
    if (where.startsWith('terrace:')) {
      const top = g.terraces.get(ref);
      if (!top) { g.problem(`planting ${i} follows a terrace called ${ref}`); return []; }
      const ring = wound(resample(top, 0.25, true)), line = [...ring, ring[0]!], own = g.hard.find((h) => h.kind === 'terrace' && h.outline === top);
      return [beside(line, 0.3, -1, 'far', own)];
    }
    if (!Array.isArray(along) || along.length < 2) { g.problem(`planting ${i} follows no line`); return []; }
    const tension = tensionOf(item.smooth ?? true), points = (along as [number, number][]).map((p): Vec2 => [p[0], p[1]]), line = tension === null || points.length < 3 ? resample(points, 0.25) : smoothLine(points, tension, 0.25), side = item.side ?? (kind === 'walk' ? 'both' : 'left');
    if (kind === 'walk') { const half = (item.w ?? 1) / 2; return [beside(line, half, 1, 'far'), beside(line, half, -1, 'far')]; }
    const tall = kind === 'terrace' ? 'far' : 'base', away = kind === 'terrace' ? Math.min(0.12, depth * 0.1) : 0;
    return [...(side !== 'right' ? [beside(line, away, 1, tall)] : []), ...(side !== 'left' ? [beside(line, away, -1, tall)] : [])];
  }

  /** Plants a bed: its tallest first, then the ground between them. */
  private fill(plot: Plot): void {
    const { g, nursery } = this, { outline, blend, random, kind, density } = plot, around = grownRect(box(outline), 0.1), blooms = new Map<string, string | undefined>(), size = Math.abs(area(outline));
    const palette = plot.bloom ?? blend.bloom ?? [], kin = (s: SpeciesName): SpeciesName => (palette.length > 0 && !palette.some((c) => bears(s, c)) ? flowering(s, palette[0]!) : s);
    // Each species flowers in one of the bed's colors, if it has any of them.
    const bloomOf = (s: SpeciesName): string | undefined => { if (!blooms.has(s)) { const usual = speciesInfo(s).bloom, own = palette.filter((c) => bears(s, c)), list = own.length > 0 ? own : usual; blooms.set(s, list && usual ? list[(Math.floor(random() * list.length) + blooms.size) % list.length] : undefined); } return blooms.get(s); };
    const put = (k: Kind, x: number, z: number, low = 1): void => {
      const y = this.rise(plot, x, z);
      if (k.species === 'rock') { const r = 0.16 + random() * 0.2; boulder(g.b, g.house.yardAt(x, z), [x, z], y, r, random, undefined, 0.8); nursery.claim(x, z, r); return; }
      const species = kin(k.species), info = speciesInfo(species), own = k.size, edge = lineDistance(x, z, outline, true) + 0.16, height = (own?.height ?? info.height) * (0.86 + random() * 0.28) * low, r = Math.min(edge, (own?.radius ?? info.spread / 2) * (0.88 + random() * 0.24) * (0.4 + low * 0.6));
      nursery.grow(species, x, z, y, random, { height: Math.min(height, r * 6 + 0.3), radius: r, bloom: bloomOf(species) });
    };
    // Where a path, a wall or the frame of another bed cuts into a bed, its rim lies inside the bed.
    const kerb = plot.rim ? plot.rim.w + 0.06 : 0, frames = this.plots.filter((o) => o.i !== plot.i && o.rim && o.on === 'ground' && o.lies === plot.lies && Math.abs(o.ground - plot.ground) < 0.06), clear = (x: number, z: number): boolean => !frames.some((o) => distanceToOutline(o.outline, x, z) < o.rim!.w + 0.03) && (kerb === 0 || g.room(x, z, kerb, (h) => h.kind === 'object' || h.kind === 'wall' || h.kind === 'door' || h.kind === 'edge' || h.kind === 'terrace' || h.kind === 'deck') >= kerb);
    const open = (margin: number) => (x: number, z: number): boolean => insideOutline(outline, x, z) && lineDistance(x, z, outline, true) > margin && (kind === 'bed' ? clear(x, z) : g.free(x, z, 0.05, (h) => h.kind === 'object'));
    if (kind === 'meadow') {
      const all = [...blend.back, ...blend.mid, ...blend.front], drift = drifts(random, 5.5), apart = all.reduce((sum, k) => sum + widthOf(k) * k.weight, 0) / all.reduce((sum, k) => sum + k.weight, 0) * 1.5 / Math.sqrt(density);
      for (const [x, z] of scatter(random, around, apart, open(0.15), { blockers: nursery.around(around, apart * 0.6), max: Math.ceil(size * 6) })) put(pick(all, clamp(drift(x, z) + (random() - 0.5) * 0.3)), x, z);
      this.swards.push(outline);
      return;
    }
    if (plot.item.rocks) this.outcrops(plot, open(0.3));
    if (kind === 'grove') this.trees(plot, open(0.35));
    const rocky = Boolean(plot.item.rocks), bands: (typeof BANDS)[number] = rocky ? { mid: [-1, 2], front: [-1, 2] } : BANDS[plot.layers]!, sway = wobble(random, 4.5, 2), layers = (['back', 'mid', 'front'] as const).filter((l) => bands[l] && blend[l].length > 0);
    for (const layer of layers) {
      const list = rocky ? lowOf(blend[layer]) : blend[layer], [from, to] = bands[layer]!, apart = list.reduce((sum, k) => sum + widthOf(k) * k.weight, 0) / list.reduce((sum, k) => sum + k.weight, 0) * (kind === 'grove' ? 1.9 : rocky ? (layer === 'mid' ? 3.4 : 2.2) : 1.45) / Math.sqrt(density), drift = drifts(random, layer === 'back' ? 5 : layer === 'mid' ? 3.8 : 3), inside = open(layer === 'back' ? Math.min(0.32, apart * 0.45) : 0.1);
      const fits = (x: number, z: number): boolean => { const t = plot.tall(x, z) + sway(x + z * 0.7) * 0.08; return t >= from && t < to && inside(x, z); };
      for (const [x, z] of scatter(random, around, apart, fits, { blockers: nursery.around(around, apart / 1.45), max: Math.ceil(size * 9) })) put(pick(list, clamp(drift(x, z) + (random() - 0.5) * 0.24)), x, z);
    }
    if (density < 0.55 || rocky || blend.fill.length === 0) return;
    const drift = drifts(random, 2.2), apart = 0.4 / Math.sqrt(Math.min(1.6, density)), inside = open(0.09);
    for (const [x, z] of scatter(random, around, apart, (px, pz) => !nursery.shaded(px, pz, 0.85) && inside(px, pz), { max: Math.ceil(size * 6) })) put(pick(blend.fill, clamp(drift(x, z) + (random() - 0.5) * 0.4)), x, z, 0.8);
  }

  /** Stones of a rockery. They break out of a slope in rows, as the edges of the layers that lie in the hill, and sit deep in the soil. */
  private outcrops(plot: Plot, open: (x: number, z: number) => boolean): void {
    const { g, nursery } = this, { outline, random, item } = plot, [mx, mz] = centroid(outline), e = 0.8, land = g.house.landAt, fall: Vec2 = [land(mx + e, mz) - land(mx - e, mz), land(mx, mz + e) - land(mx, mz - e)], steep = Math.hypot(...fall), [ux, uz] = steep > 0.05 ? [fall[0] / steep, fall[1] / steep] : [0.26, 0.97], r = Math.hypot(...outline.reduce(([x, z], p): Vec2 => [Math.max(x, Math.abs(p[0] - mx)), Math.max(z, Math.abs(p[1] - mz))], [0, 0] as Vec2));
    for (let row = -r + 0.4; row < r; row += 1.15 + random() * 0.5) for (let s = -r, gap = 0; s < r;) {
      const size = 0.26 + Math.pow(random(), 1.5) * 0.46, off = (random() - 0.5) * 0.3, x = mx + ux * (row + off) - uz * (s + size), z = mz + uz * (row + off) + ux * (s + size);
      s += size * 1.9;
      // A few stones lie close together, then the earth covers the layer for a while.
      if (random() < 0.24) gap = 0.7 + random() * 1.2; else if (open(x, z)) { boulder(g.b, g.house.yardAt(x, z), [x, z], this.rise(plot, x, z) - size * 0.2, size, random, typeof item.rocks === 'string' ? item.rocks : undefined, 0.8); nursery.claim(x, z, size * 0.9); }
      s += gap; gap = 0;
    }
  }

  /** The trees of a planted grove, by their crowns. */
  private trees(plot: Plot, open: (x: number, z: number) => boolean): void {
    const { g, nursery } = this, { item, random, blend, i } = plot, names = (Array.isArray(item.species) ? item.species : item.species ? [item.species] : []) as string[], kinds = names.flatMap((n): Kind[] => { const species = speciesFor(n, 'tree'); if (!species) g.problem(`no tree is called ${n}`); return species ? [{ species, weight: 1 }] : []; }), list = kinds.length > 0 ? kinds : blend.trees;
    const spread = num(item.spread) ?? 1, tall = (k: Kind): number => (item.h ?? 6.2) * (heightOf(k) > 7 ? 1.12 : heightOf(k) < 5 ? 0.86 : 1), crown = (k: Kind): number => widthOf(k) * tall(k) / heightOf(k) * spread, mean = list.reduce((sum, k) => sum + crown(k) * k.weight, 0) / list.reduce((sum, k) => sum + k.weight, 0), size = Math.abs(area(plot.outline)), most = num(item.n) ?? 99, apart = Math.min(mean * 1.35, item.n ? Math.sqrt(size / most) * 0.92 : 99);
    const sown = (roomy: boolean): Vec2[] => scatter(random, box(plot.outline), Math.max(1.1, apart), (x, z) => open(x, z) && nursery.wallGap(x, z, 0, 99) > Math.min(1.6, mean * 0.6) && !(roomy && nursery.crowded(x, z, mean)), { max: most }), clear = sown(true), stand = clear.length > 0 ? clear : sown(false);
    if (stand.length === 0) g.problem(`planting ${i} has no room for trees`);
    for (const [x, z] of stand) { const k = pick(list, random()); if (k.species !== 'rock') nursery.grow(k.species, x, z, this.rise(plot, x, z), random, { height: tall(k) * (0.84 + random() * 0.32), spread: spread * Math.min(1, apart / mean * 0.9) }); }
  }

  private grove({ item, i }: Entry): void {
    const { g, nursery } = this, random = g.random(i), at = item.at ?? [0, 0], r = item.r ?? 3, n = num(item.n) ?? 4, names = (Array.isArray(item.species) ? item.species : [item.species ?? 'broad']) as string[], grown: Vec2[] = [], y = this.footing(at[0], at[1], item.y).y;
    const stand = spots(random, [at[0], at[1]], r, Math.max(0.9, r * Math.sqrt(Math.PI / n) * 0.8), n);
    for (let k = 0; stand.length < n && k < 40; k++) { const a = random() * 6.28, d = r * Math.sqrt(random()), p: Vec2 = [at[0] + Math.cos(a) * d, at[1] + Math.sin(a) * d]; if (stand.every((q) => gap(p, q) > 0.8)) stand.push(p); }
    for (const [k, [px, pz]] of stand.entries()) {
      const species = speciesFor(names[k % names.length]!, 'tree'), spot = this.spot(px, pz, 0.3, item.y);
      if (!species) { g.problem(`no tree is called ${names[k % names.length]}`); continue; }
      if (!spot) continue;
      if (nursery.grow(species, spot.x, spot.z, spot.y, random, { height: (item.h ?? 6) * (0.82 + random() * 0.32), spread: 0.82, ...(item.color ? { leaf: item.color } : {}) }, true)) grown.push([spot.x, spot.z]);
    }
    if (grown.length < Math.min(n, 2)) g.problem(`grove ${i} has room for ${grown.length} of ${n} trees`);
    if (grown.length === 0) return;
    // Under the trees grows what likes their shade.
    const floor = wound(noisyLoop(smoothLoop(hull(grown.flatMap((p) => disc(p, 0.95, 0.95, 10))), 0, 0.3), random, 0.14, 2.4, 0.3)), { blend, tone } = this.blendOf(this.wild ? undefined : 'woodland', i);
    for (const { outline } of difference(floor, g.hard.filter((h) => h.kind !== 'object').map((h) => h.outline)).filter((q) => area(q.outline) > 0.6 && q.outline.every(([x, z]) => g.onLot(x, z, -0.3)))) { const lies = g.slopes(at[0], at[1], y) || (g.house.land !== undefined && Math.abs(g.aboveAt(y, at[0], at[1])) < 0.1), base = lies ? 0 : y; this.plots.push({ i, outline, y: base, ground: base, lies, tall: this.rising(outline), blend, layers: 2, density: 0.75, bloom: null, tone: this.wild ? null : tone, rim: null, on: 'ground', kind: 'bed', item, random }); }
  }

  /** A loose group of stones, shrubs and flowers. */
  private scattered({ item, i }: Entry): void {
    const { g, nursery } = this, random = g.random(i), at = item.at ?? [0, 0], r = item.r ?? 2, n = num(item.n) ?? 6, kinds = (Array.isArray(item.species) ? item.species : ['shrub', 'rock', 'flowers']) as string[], { blend } = this.blendOf(undefined, i), shrubs = [...blend.back, ...blend.mid].filter((k) => k.species !== 'rock' && speciesInfo(k.species).kind !== 'flower'), beds: { x: number; z: number; r: number; y: number }[] = [];
    for (const [px, pz] of spots(random, [at[0], at[1]], r, r * Math.sqrt(Math.PI / Math.max(1, n)) * 0.78, n)) {
      const name = kinds[Math.floor(random() * kinds.length)]!, need = name === 'rock' ? 0.3 : 0.25, spot = this.spot(px, pz, need, item.y);
      if (!spot || !g.onLot(spot.x, spot.z, 0.2)) continue;
      if (name === 'rock') { const size = 0.22 + random() * 0.3; boulder(g.b, g.house.yardAt(spot.x, spot.z), [spot.x, spot.z], spot.y, size, random); nursery.claim(spot.x, spot.z, size); g.bare.push(disc([spot.x, spot.z], size * 0.8, size * 0.8, 10)); beds.push({ x: spot.x, z: spot.z, r: size + 0.12, y: spot.y }); continue; }
      const flower = name === 'flowers' ? pick(blend.front.concat(blend.mid).filter((k) => k.species !== 'rock' && speciesInfo(k.species).bloom), random()) : null, species = flower ? flower.species as SpeciesName : name === 'shrub' ? pick(shrubs, random()).species as SpeciesName : speciesFor(name);
      if (!species) { g.problem(`scatter ${i} asks for ${name}, which nothing grows as`); continue; }
      const own = speciesInfo(species), wide = flower ? 0.3 + random() * 0.22 : 0.3 + random() * 0.32;
      if (own.kind === 'tree') nursery.grow(species, spot.x, spot.z, spot.y, random, { height: 3 + random() * 2 }, true);
      else if (flower) for (const [fx, fz] of spots(random, [spot.x, spot.z], wide, own.spread * 0.55, 12)) nursery.grow(species, fx, fz, spot.y, random);
      else nursery.grow(species, spot.x, spot.z, spot.y, random, { radius: Math.min(wide, own.spread * 0.7) }, true);
      beds.push({ x: spot.x, z: spot.z, r: wide + 0.1, y: spot.y });
    }
    if (this.wild) return;
    beds.forEach((s, k) => {
      const bed = this.ground(s.x, s.z, s.y);
      bed.shapes.push(disc([s.x, s.z], s.r, s.r, 16));
      for (const o of beds.slice(k + 1)) if ((Math.abs(o.y - s.y) < 0.02 || (bed.lies && g.slopes(o.x, o.z, o.y))) && gap([o.x, o.z], [s.x, s.z]) < o.r + s.r + 0.7) bed.shapes.push(hull([...disc([s.x, s.z], s.r * 0.8, s.r * 0.8, 12), ...disc([o.x, o.z], o.r * 0.8, o.r * 0.8, 12)]));
    });
  }

  /** Low plants that hold the slopes around raised ground. */
  private slopes(): void {
    const { g, nursery } = this;
    for (const { outline, y, mix: name, i } of g.banks) {
      const random = g.random(i, ':slope'), dry = name === 'desert' || this.style === 'desert', list: Kind[] = kindsOf(dry ? [['echeveria', 3], ['agave', 1], ['fescue', 2], ['sedum', 2]] : [['vinca', 3], ['juniper', 1], ['fescue', 2], ['lavender', 2], ['sedum', 1]]), drift = drifts(random, 2.8), ring = wound(outline), low = g.house.land ? Math.min(...outline.map(([x, z]) => g.house.landAt(x, z))) : g.grade, wide = (y - low) * 1.7;
      if (wide < 0.15) continue;
      const outer = offsetLoop(ring, wide * 0.94);
      for (const [x, z] of scatter(random, box(outer), 0.42, (px, pz) => insideOutline(outer, px, pz) && !insideOutline(ring, px, pz) && g.room(px, pz, 0.12) >= 0.12 && g.onLot(px, pz), { blockers: nursery.around(box(outer), 0.2) })) {
        const k = pick(list, clamp(drift(x, z) + (random() - 0.5) * 0.3)), t = clamp(lineDistance(x, z, ring, true) / wide), s = t * t * (3 - 2 * t);
        if (k.species !== 'rock') nursery.grow(k.species, x, z, Math.max(mix(y, low, s), g.house.land ? g.house.landAt(x, z) : -99) - 0.02, random, { ...k.size, height: Math.min(0.55, heightOf(k)) * (0.85 + random() * 0.3) });
      }
      g.bare.push(offsetLoop(ring, wide));
    }
  }

  // Ground ---------------------------------------------------------------------------------------------------------

  /** Lays soil under all beds. Those that meet at one height become one. */
  private dig(): void {
    const { g } = this, { b, house } = g;
    for (const p of this.plots) if (p.tone && p.kind !== 'meadow') this.patch(p.y, p.on, p.tone, p.rim || p.item.type === 'bed' ? { key: `${p.i} ${p.y.toFixed(2)}`, rim: p.rim, ground: p.ground } : undefined, p.lies).shapes.push(p.outline);
    const own = [...this.patches.values()].filter((p) => p.shapes.length > 0), framed = own.filter((p) => p.rim && p.on === 'ground');
    for (const patch of own) {
      const { shapes, y, ground, tone, on, lies } = patch, around = shapes.map(box), x = Math.min(...around.map((r) => r.x)), z = Math.min(...around.map((r) => r.z)), field = new Field({ x, z, w: Math.max(...around.map((r) => r.x + r.w)) - x, d: Math.max(...around.map((r) => r.z + r.d)) - z }, 0.12);
      for (const s of shapes) field.add(s);
      const { lot } = g;
      field.keep([[lot.x - 0.02, lot.z - 0.02], [lot.x + lot.w + 0.02, lot.z - 0.02], [lot.x + lot.w + 0.02, lot.z + lot.d + 0.02], [lot.x - 0.02, lot.z + lot.d + 0.02]]);
      const over = lies ? 0 : g.aboveAt(ground, ...centroid(shapes[0]!)), high = over > 1.3, decks = g.tops.filter((t) => t.kind === 'deck' && !lies && Math.abs(t.y - ground) < 0.08).map((t) => t.outline);
      if (high) for (const room of this.rooms(ground)) field.cut(room, 0.02);
      for (const h of high ? [] : g.hard) {
        if (h.kind === 'wall' || h.kind === 'object' || h.kind === 'edge' || decks.includes(h.outline) || (on === 'paving' && (h.kind === 'paving' || h.kind === 'terrace')) || (over > 0.5 && (h.kind === 'paving' || h.kind === 'path'))) continue;
        field.cut(h.outline, h.kind === 'water' ? -0.02 : h.kind === 'house' ? 0.06 : patch.rim ? -patch.rim.w : 0.035);
      }
      for (const t of g.tops) if (t.kind === 'terrace') { if (lies || t.y > ground + 0.05) field.cut(t.outline, 0.04); else if (Math.abs(t.y - ground) < 0.06 && t.y > g.house.landAt(...centroid(t.outline)) + 0.03 && insideOutline(t.outline, ...centroid(shapes[0]!))) field.keep(t.outline, 0.1); }
      for (const f of framed) if (f !== patch && f.lies === lies && Math.abs(f.ground - ground) < 0.06) for (const s of f.shapes) field.cut(offsetLoop(s, f.rim!.w), 0.01);
      for (const region of field.regions()) {
        const zone = house.yardAt(...centroid(region.outline)), raised = y - ground;
        const lay = (): void => {
          heap(b, zone, beddingOf(tone), region, raised > 0 ? y - 0.05 : ground, raised > 0 ? 0.05 : on === 'paving' ? 0.035 : 0.05, on === 'paving' ? 0.012 : 0.006);
          if (patch.rim) for (const loop of [region.outline, ...region.holes]) rim(b, zone, loop, ground, patch.rim, house.random(`rim ${loop[0]![0].toFixed(2)}`), (px, pz) => this.nursery.wallGap(px, pz, this.rise({ y: ground, lies }, px, pz), this.rise({ y: ground, lies }, px, pz) + 0.6) < 0.16);
        };
        if (lies) g.over(lay); else lay();
        if (on === 'ground' && !high) g.bare.push(joined(patch.rim ? offsetLoop(region.outline, patch.rim.w) : region.outline, region.holes));
      }
    }
  }

  /** Stones on the bare ground of a desert yard, in loose groups of a larger one with a few beside it and now and then a small plant. They lie closer together near the house. */
  private strew(): void {
    const { g, nursery, world } = this, random = g.house.random('stones');
    if (g.house.spec.lot.ground !== 'desert') return;
    const walls = (x: number, z: number): number => nursery.wallGap(x, z, g.house.landAt(x, z), g.house.landAt(x, z) + 1);
    const open = (x: number, z: number, need: number): boolean => g.onLot(x, z, 0.4) && g.room(x, z, need) >= need && walls(x, z) >= need && !nursery.shaded(x, z, 1) && !world.wet([x, z], 0.3) && !this.plots.some((plot) => insideOutline(plot.outline, x, z)) && !g.bare.some((outline) => insideOutline(outline, x, z));
    const lay = (x: number, z: number, r: number, detail: number): void => boulder(g.b, g.house.yardAt(x, z), [x, z], world.ground(x, z) - r * 0.18, r, random, DESERT_ROCK[Math.floor(random() * DESERT_ROCK.length)]!, detail);
    for (const [apart, from, to] of [[1.15, 0, 5], [2.4, 5, Infinity]] as const) for (const [x, z] of scatter(random, g.lot, apart, (px, pz) => { const d = walls(px, pz); return d >= from && d < to && open(px, pz, 0.3); })) {
      const r = 0.07 + Math.pow(random(), 1.6) * 0.17, turn = random() * 2 * Math.PI;
      lay(x, z, r, 0.8);
      for (let k = 0, n = 3 + Math.floor(random() * 4); k < n; k++) { const a = turn + (random() - 0.5) * 3.6, size = 0.022 + Math.pow(random(), 1.5) * 0.055, d = r * 1.3 + size + Math.pow(random(), 1.6) * 0.5, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (open(px, pz, size + 0.05)) lay(px, pz, size, 0.5); }
      const a = turn + Math.PI + (random() - 0.5), px = x + Math.cos(a) * (r + 0.2), pz = z + Math.sin(a) * (r + 0.2);
      if (random() < 0.4 && open(px, pz, 0.22)) nursery.grow(DESERT_PLANTS[Math.floor(random() * DESERT_PLANTS.length)]!, px, pz, world.ground(px, pz) - 0.01, random, { radius: 0.13 + random() * 0.09 });
      nursery.claim(x, z, r + 0.1);
    }
  }

  /** Grass wherever nothing is built or dug. */
  private sow(): void {
    const { g, world } = this, { house, lot } = g, cover = house.spec.lot.ground ?? 'lawn', taken = [...g.hard.filter((h) => h.kind !== 'door' && h.kind !== 'object' && !h.ragged).map((h) => h.outline), ...g.bare, ...g.tops.filter((t) => t.kind === 'terrace').map((t) => t.outline)];
    const shore = world.shores.map((s) => [...s.line, ...[...s.far].reverse()]);
    for (const outline of this.swards) house.grass.push({ outline, holes: taken, height: cover === 'desert' ? 0.24 : 0.42, density: cover === 'desert' ? 0.35 : 0.8, kind: cover === 'desert' ? 'ornamental' : 'meadow' });
    if (cover === 'urban' || cover === 'gravel' || cover === 'desert') return;
    const outline: Outline = [[lot.x, lot.z], [lot.x + lot.w, lot.z], [lot.x + lot.w, lot.z + lot.d], [lot.x, lot.z + lot.d]];
    house.grass.push({ outline, holes: [...taken, ...this.swards, ...shore], height: cover === 'forest' ? 0.16 : 0.05, density: cover === 'forest' ? 0.4 : 1, kind: cover === 'forest' ? 'meadow' : 'lawn' });
  }
}

/** An outline and its holes as one line, for whatever fills by the even-odd rule. */
const joined = (outline: Outline, holes: readonly Outline[]): Outline => (holes.length === 0 ? outline : [...outline, outline[0]!, ...holes.flatMap((h) => [...h, h[0]!, outline[0]!])]);

/** The ground between a line and the far side of a bed along it, as one outline that never crosses itself. */
function beddedAlong(near: Outline, far: Outline): Outline {
  const plain = wound([...near, ...[...far].reverse()]);
  if (!knotted(plain)) return plain;
  const field = new Field(box(plain), 0.1);
  for (let k = 0; k + 1 < near.length; k++) { const to = Math.min(near.length, k + 3); field.add(wound([...near.slice(k, to), ...far.slice(k, to).reverse()])); }
  const most = field.regions().sort((p, q) => area(q.outline) - area(p.outline))[0];
  return most ? joined(most.outline, most.holes) : plain;
}

/** Cuts the ground along a line into beds wherever something blocks it. Where only the far side is blocked the bed narrows toward it, and its ends are round. */
function strips(base: Outline, into: Outline, depth: (along: number) => number, tall: 'base' | 'far', foot: number, blocked: (x: number, z: number) => boolean, least: number): { outline: Outline; tall: Plot['tall'] }[] {
  const s = [0], out: ReturnType<typeof strips> = [];
  for (let i = 1; i < base.length; i++) s.push(s[i - 1]! + gap(base[i - 1]!, base[i]!));
  const at = (i: number, t: number): Vec2 => [base[i]![0] + into[i]![0] * t, base[i]![1] + into[i]![1] * t], want = s.map(depth);
  const limit = want.map((d, i) => { if (blocked(...at(i, 0.14))) return 0; for (let t = 0.22; t <= d; t += 0.1) if (blocked(...at(i, t))) return Math.max(0, t - 0.15); return blocked(...at(i, d)) ? Math.max(0, d - 0.15) : d; });
  const deep = limit.map((l, i) => { let d = l; if (l > 0) for (let j = Math.max(0, i - 10); j <= Math.min(limit.length - 1, i + 10); j++) if (limit[j]! > 0) d = Math.min(d, limit[j]! + 0.8 * Math.abs(s[j]! - s[i]!)); return d; });
  for (let i = 0; i < deep.length; i++) {
    if (deep[i]! < Math.min(0.42, want[i]! * 0.8)) continue;
    let j = i;
    while (j + 1 < deep.length && deep[j + 1]! >= Math.min(0.42, want[j + 1]! * 0.8)) j++;
    const long = s[j]! - s[i]!, from = i, to = j;
    i = j;
    if (long < least) continue;
    const width = Array.from({ length: to - from + 1 }, (_, k) => { const e = clamp(Math.min(s[from + k]! - s[from]!, s[to]! - s[from + k]!) / Math.min(0.8, long / 2)); return deep[from + k]! * (0.12 + 0.88 * Math.sqrt(1 - Math.pow(1 - e, 2))); }), near = base.slice(from, to + 1);
    const outline = beddedAlong(near, unlooped(near, width.map((w, k) => at(from + k, w)), (k) => width[k]!));
    out.push({ outline, tall: (x, z) => {
      let best = Infinity, w = width[0]!;
      for (let k = 0; k + 1 < near.length; k++) { const d = segmentDistance(x, z, near[k]!, near[k + 1]!); if (d < best) { best = d; w = Math.max(width[k]!, width[k + 1]!); } }
      const t = clamp((best - foot) / Math.max(0.2, w - foot));
      return tall === 'base' ? 1 - t : t;
    } });
  }
  return out;
}
