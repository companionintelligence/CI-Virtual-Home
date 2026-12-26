import type { Plant } from '../../plan';
import { plantOf, reachOf, speciesInfo, weeps, type SpeciesName } from '../../foliage/species';
import type { Rect } from '../../schema/HomeSpec';
import { WALL_IN, WALL_OUT } from '../metric';
import { OUTWARD, wallPoint } from '../walls';
import type { Garden } from './garden';
import { grownRect, type Blocker } from './shapes';

/** How a plant should be sized, in metres; what is left out follows its species. */
export interface Growth { height?: number | undefined; radius?: number | undefined; /** Width of the crown against the usual. */ spread?: number | undefined; leaf?: string | undefined; bloom?: string | undefined; /** Where it leans to, in degrees as a piece turns. */ lean?: number | undefined }

const away = (r: Rect, x: number, z: number): number => Math.hypot(Math.max(0, r.x - x, x - r.x - r.w), Math.max(0, r.z - z, z - r.z - r.d));
/** Metres up to which an old oak may grow over a house. */
const TALLEST = 27;
/** Share of its height at which a tree's crown begins. */
const crownBase = (species: SpeciesName): number => (species === 'palm' || species === 'fan-palm' ? 0.72 : species === 'wind-palm' ? 0.6 : species === 'old-oak' ? 0.45 : species === 'cypress' || species === 'spruce' ? 0.06 : weeps(species) ? 0.18 : species === 'pine' ? 0.38 : 0.32);

/** Sets plants into the garden so that none grows into a wall, under a floor, across a door or in front of a window. */
export class Nursery {
  /** What stands so far, by the square metre. */
  private readonly standing = new Map<number, Blocker[]>();
  private readonly crowns: Blocker[] = [];
  private readonly walls: { r: Rect; y0: number; y1: number; eave?: boolean }[] = [];
  private readonly panes: { x: number; z: number; out: readonly [number, number]; half: number; y: number }[] = [];

  constructor(private readonly g: Garden) {
    const { levels, holes } = g.house;
    for (const level of levels) for (const r of level.spec.footprint) {
      const top = !levels.some((l) => l.floor > level.floor + 1 && l.spec.footprint.some((q) => away(q, r.x + r.w / 2, r.z + r.d / 2) === 0));
      this.walls.push({ r: grownRect(r, WALL_OUT), y0: level.floor - 0.35, y1: level.top });
      const flat = (g.house.spec.roofs ?? []).find((o) => o.type === 'flat' && away(o.over, r.x + r.w / 2, r.z + r.d / 2) === 0 && Math.abs(o.y - level.top) < 0.6);
      if (top) this.walls.push({ r: grownRect(r, flat ? WALL_OUT + (flat.overhang ?? 0.3) : 0.55), y0: level.top - 0.3, y1: level.top + (flat ? 0.3 + (flat.parapet ?? 0) : 1.4), eave: true });
    }
    for (const t of g.tops) if (t.kind === 'porch') { const [a, , c] = t.outline; this.walls.push({ r: { x: Math.min(a![0], c![0]), z: Math.min(a![1], c![1]), w: Math.abs(c![0] - a![0]), d: Math.abs(c![1] - a![1]) }, y0: t.y - 0.2, y1: t.y + 3 }); }
    for (const h of holes) { const [x, , z] = wallPoint(h.run, h.at, 0, WALL_OUT), o = OUTWARD[h.run.side]; if (!h.beyond && g.aboveAt(h.run.level.floor, x + o[0] * 0.6, z + o[2] * 0.6) < 2.2) this.panes.push({ x, z, out: [o[0], o[2]], half: h.w / 2, y: h.sill }); }
  }

  /** Metres to the nearest wall or eave between two heights, for a plant with its foot at `foot`: the edge of a roof it stands on is not in its way. */
  wallGap(x: number, z: number, y0: number, y1: number, foot = y0): number { let near = 99; for (const w of this.walls) if (w.y0 < y1 && w.y1 > y0 && !(w.eave && foot > w.y0 - 0.1)) near = Math.min(near, away(w.r, x, z)); return near; }
  /** Height of a pine whose crown begins above the roof beside it. */
  overRoof(x: number, z: number): number { return (Math.max(0, ...this.walls.filter((w) => w.eave && away(w.r, x, z) < 1.6).map((w) => w.y1)) - this.g.house.landAt(x, z) + 0.15) / crownBase('pine'); }
  /** The underside of the lowest floor or eave over a point. */
  roofOver(x: number, z: number, y: number): number { let low = 999; for (const w of this.walls) if (w.y0 > y + 0.3 && away(w.r, x, z) < 0.1) low = Math.min(low, w.y0); return low; }
  /** How high something may grow here and still leave the view from the windows open. */
  viewCap(x: number, z: number, r: number, y: number): number {
    let cap = 99;
    for (const p of this.panes) {
      const dx = x - p.x, dz = z - p.z, off = Math.abs(dx * p.out[1] - dz * p.out[0]), before = dx * p.out[0] + dz * p.out[1];
      if (before > -0.3 && before < 1.5 + r * 0.5 && off < p.half + r * 0.6) cap = Math.min(cap, Math.max(0.42, p.y - y + 0.1) + Math.max(0, before - 0.9) * 0.35);
    }
    return cap;
  }

  /** Whatever stands around a rectangle, no smaller than `least`. */
  around(area: Rect, least: number, share = 0.95): Blocker[] {
    const out: Blocker[] = [], r = grownRect(area, 1.5);
    for (let i = Math.floor(r.x); i <= Math.floor(r.x + r.w); i++) for (let j = Math.floor(r.z); j <= Math.floor(r.z + r.d); j++) for (const p of this.standing.get(i * 65536 + j) ?? []) out.push({ x: p.x, z: p.z, r: Math.max(p.r, least) * share });
    return out;
  }
  /** Whether a crown already covers a point. */
  shaded(x: number, z: number, share = 0.72): boolean {
    const i = Math.floor(x), j = Math.floor(z);
    for (let a = i - 1; a <= i + 1; a++) for (let c = j - 1; c <= j + 1; c++) for (const p of this.standing.get(a * 65536 + c) ?? []) if (Math.hypot(p.x - x, p.z - z) < p.r * share) return true;
    return false;
  }
  /** Whether a tree whose crown reaches `r` would grow into that of another. */
  crowded(x: number, z: number, r: number): boolean { return this.crowns.some((c) => Math.hypot(c.x - x, c.z - z) < (c.r + r) * 0.6); }
  /** Keeps a round piece of ground for something that is not a plant. */
  claim(x: number, z: number, r: number): void { const key = Math.floor(x) * 65536 + Math.floor(z), list = this.standing.get(key); if (list) list.push({ x, z, r }); else this.standing.set(key, [{ x, z, r }]); }

  /** Grows one plant, smaller where it has less room. `asked` marks one the spec names, which is kept however little room it has. */
  grow(species: SpeciesName, x: number, z: number, y: number, random: () => number, { height, radius, spread = 1, leaf, bloom, lean }: Growth = {}, asked = false): Plant | null {
    const info = speciesInfo(species), tree = info.kind === 'tree', want = height ?? (radius === undefined ? info.height * (0.88 + random() * 0.24) : info.height * Math.min(1.7, Math.max(0.45, 2 * radius / info.spread)) * (0.94 + random() * 0.12)), wide = radius ?? info.spread / 2 * (want / info.height) * spread;
    let h = want, r = wide;
    const roof = this.roofOver(x, z, y);
    if (roof - y - 0.2 < h) { if (roof - y < (asked ? 0.35 : 0.6)) return null; r *= Math.max(0.55, Math.min(1, (roof - y - 0.2) / h)); h = roof - y - 0.2; }
    // A crown ends before a wall, and even its longest shoots end inside it.
    const free = (tall: number): number => this.wallGap(x, z, y + tall * (tree ? crownBase(species) : 0.1), y + tall, y) - 0.05, gap = free(h), most = Math.min(gap, (gap + WALL_IN + WALL_OUT) / reachOf(species));
    if (r > most) {
      if (gap < (asked ? 0.02 : 0.1)) return null;
      // An old tree is what a home was built around, so a crown cut down to a bush is no answer: say what clears the walls.
      if (asked && species === 'old-oak' && most < r * 0.7) {
        let tall = Math.ceil(h * 2) / 2; while (tall < TALLEST && free(tall) < Math.min(wide * tall / want, 5)) tall += 0.5;
        this.g.problem(`the old oak at ${x.toFixed(1)}, ${z.toFixed(1)} has room for a crown of only ${most.toFixed(1)} m around its trunk beside the walls here: ${tall < TALLEST ? `with h: ${tall} it stands over them` : 'move it away from them'}`);
      }
      const k = Math.max(most, asked ? 0.14 : 0) / r, low = h * Math.max(0.6, Math.pow(k, 0.4));
      // A crown that clears a wall below it keeps its height.
      if (free(low) >= gap) h = low;
      r *= k;
    }
    if (!tree) {
      const cap = this.viewCap(x, z, r, y);
      if (cap < h) { r = Math.min(r, Math.max(0.24, r * Math.max(0.7, cap / h))); h = asked ? Math.max(cap, h * 0.6) : cap; }
    }
    const plant = plantOf(species, { x, z, y }, random, { height: h, radius: r, leaf, bloom });
    // Its own +X is where it leans.
    if (lean !== undefined) plant.turn = lean - 90;
    this.g.house.plants.push(plant);
    this.claim(x, z, tree ? Math.min(0.55, 0.22 + h * 0.03) : r);
    if (tree) this.crowns.push({ x, z, r });
    if (tree && !weeps(species)) { const t = species === 'old-oak' ? h * 0.03 : Math.min(0.22, 0.05 + h * 0.012); this.g.b.collider([x - t, y, z - t], [x + t, y + Math.max(1.9, h * 0.3), z + t]); }
    return plant;
  }
}
