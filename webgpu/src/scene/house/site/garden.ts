import type { MeshBuilder, Vec2, Zone } from '../../geometry/MeshBuilder';
import { distanceToOutline, insideOutline } from '../../landscape/outline';
import type { RoomPalette } from '../../furniture/kit';
import type { Rect } from '../../schema/HomeSpec';
import { carried, type House } from '../context';
import { buttressPlots } from '../features/parts/buttress';
import { footOf } from '../features/platform';
import type { Climb } from './gardenStairs';
import { porchesOf } from '../features/porch';
import { WALL_OUT } from '../metric';
import { lengthwise, OUTWARD, wallPoint } from '../walls';
import { outlineOf, type Item } from './items';
import { rowPlots } from './row';
import { box, centroid, cornersOf, grownRect, slab, type Outline } from './shapes';

export { num, type Item } from './items';
/** One entry of the site list. `i` is its place in the list, which seeds it. */
export interface Entry { item: Item; i: number }
/** A raised place to stand on: a terrace, a deck, a porch or a storey's floor. */
export interface Top { kind: 'terrace' | 'deck' | 'porch' | 'floor'; outline: Outline; y: number; entry?: Entry }
/** Ground that is taken, so nothing grows there. */
export interface Hard { kind: 'house' | 'terrace' | 'deck' | 'paving' | 'path' | 'steps' | 'water' | 'wall' | 'object' | 'door' | 'edge'; outline: Outline; around: Rect; i: number; /** Its rim is ragged and grass grows in from it: what stays bare is listed with `bare`. */ ragged?: boolean }
export interface PathLine { line: Outline; width: number; i: number }
/** Where steps, a stoop or a porch let one down to the ground. */
export interface Foot { at: Vec2; /** Unit vector toward what they lead up to. */ up: Vec2; w: number; /** Metres they reach back from there. */ deep: number }
/** Number of the ground that is kept free before the front door. */
export const THRESHOLD = -2;
/** Marks a storey on stilts: things keep out from under it, but the ground of the lot runs on. */
export const OPEN_BELOW = -3;

/** What the builders of a garden share: its list of items, its heights, and the ground that is already taken. */
export class Garden {
  readonly b: MeshBuilder;
  readonly entries: readonly Entry[];
  readonly tops: Top[] = [];
  /** Flat paving on the ground or on a terrace: things placed on it stand on its top. */
  readonly paved: { outline: Outline; y: number; /** It follows the ground, and `y` is how far over that it lies. */ lies?: boolean }[] = [];
  readonly hard: Hard[] = [];
  /** More ground without grass, where plants may still stand: mulch, single stones. */
  readonly bare: Outline[] = [];
  /** Dug ground under plants: soil or mulch, laid once everything else has its place. */
  readonly beds: { outline: Outline; y: number; /** It follows the ground, `y` over it. */ lies?: boolean; /** Color of the mulch; soil when null. */ tone: string | null | undefined }[] = [];
  /** Where steps and stairs arrive, so rails leave them open. */
  readonly landings: { at: Vec2; w: number; y: number }[] = [];
  /** Where paths arrive. */
  readonly feet: Foot[] = [];
  /** Terraces with planted slopes around them. */
  readonly banks: { outline: Outline; y: number; mix?: string | undefined; i: number }[] = [];
  /** Trees that grow up through a deck. */
  readonly wells: Vec2[] = [];
  /** Stairs on the ground of a sloping garden, and what is left of the paths that turn into some: their pieces, by the number of the path. */
  readonly climbs: Climb[] = [];
  readonly broken = new Map<number, Outline[]>();
  readonly paths = new Map<string, PathLine>();
  readonly terraces = new Map<string, Outline>();
  /** The lot, corner to corner. */
  readonly lot: Rect;

  constructor(readonly house: House) {
    this.b = house.b;
    this.entries = (house.spec.site ?? []).map((item, i) => ({ item, i })).filter(({ item }) => item.enabled !== false);
    const { w, d } = house.spec.lot;
    this.lot = { x: -w / 2, z: -d / 2, w, d };
    for (const level of house.levels) for (const r of level.spec.footprint) this.tops.push({ kind: 'floor', outline: cornersOf(r), y: level.floor });
    for (const { side, line, from, to, depth, y } of porchesOf(house)) {
      const o = OUTWARD[side], out = line + (o[0] + o[2]) * depth, [lo, hi] = [Math.min(line, out), Math.max(line, out)];
      this.tops.push({ kind: 'porch', outline: cornersOf(lengthwise(side) === 'x' ? { x: from, z: lo, w: to - from, d: hi - lo } : { x: lo, z: from, w: hi - lo, d: to - from }), y });
    }
  }

  get grade(): number { return this.house.grade; }
  /** Colors for what stands outside: those of the main room. */
  get palette(): RoomPalette { const { rooms } = this.house; return (rooms.find((r) => /living|lounge|family/i.test(r.name)) ?? rooms[0]!).palette; }
  random(i: number, what = ''): () => number { return this.house.random(`site:${i}${what}`); }
  problem(message: string): void { this.house.problem(`site: ${message}`); }

  /** A spec height in the world. Low ones count from the lot; ones a storey up meet the storey they were drawn for. */
  up(y: number): number {
    // Where the land has heights of its own, so has everything on it: they are meant as they are written.
    const at = this.house.land ? y : y + this.grade * Math.max(0, 1 - Math.max(0, y) / 1.5);
    if (y < 1.2 && !this.house.land) return at;
    const near = this.house.levels.map((l) => l.floor).filter((f) => Math.abs(f - at) < 0.36).sort((p, q) => Math.abs(p - at) - Math.abs(q - at))[0];
    return near ?? at;
  }

  /** The ground at a point: the highest terrace there, or the lot. */
  groundAt(x: number, z: number, but?: Entry): number {
    if (this.lying) return 0;
    let y = this.house.landAt(x, z);
    for (const t of this.tops) if (t.kind === 'terrace' && t.entry !== but && t.y > y && insideOutline(t.outline, x, z)) y = t.y;
    return y;
  }

  /** Where something at a point stands: on the paving, deck, porch or floor nearest the height its spec gives, or on what lies there. */
  standAt(x: number, z: number, y?: number): number {
    if (this.lying) return Math.max(0, ...this.paved.filter((p) => p.lies && insideOutline(p.outline, x, z)).map((p) => p.y));
    const ground = this.groundAt(x, z), here = [ground, ...this.tops.filter((t) => (y !== undefined || t.kind !== 'floor') && insideOutline(t.outline, x, z)).map((t) => t.y), ...this.paved.filter((p) => insideOutline(p.outline, x, z)).map((p) => (p.lies ? this.house.landAt(x, z) + p.y : p.y))];
    if (y === undefined) return Math.max(...here.filter((h) => h <= ground + 1));
    const want = this.up(y), best = here.sort((p, q) => Math.abs(p - want) - Math.abs(q - want) || q - p)[0]!;
    return Math.abs(best - want) <= 0.3 ? Math.max(best, ...here.filter((h) => h > best && h - best < 0.12)) : want;
  }

  /** How far a height lies above the highest ground around a rectangle: what is near the ground anywhere stands on it. */
  above(y: number, r: Rect): number { return y - this.house.landAround(r, 0.3).high; }
  /** The same at one place. */
  aboveAt(y: number, x: number, z: number): number { return y - this.house.landAt(x, z); }
  /** Lays something that is built as if on level ground at height 0 over the ground as it is. */
  over(build: () => void): void { const was = this.lying; this.lying = true; try { this.b.drape((x, z) => this.house.landAt(x, z), build); } finally { this.lying = was; } }
  /** Whether what is built just now is laid over the ground afterwards: that counts as 0 until then. */
  lying = false;
  /** Whether something that stands on a point at some height stands on the open ground of a sloping lot, and so has to follow it. */
  slopes(x: number, z: number, y: number): boolean { return this.house.land !== undefined && !this.lying && Math.abs(y - this.house.landAt(x, z)) < 0.02; }

  /** The outlines of the storeys whose rooms a surface at some height would lie in, with the hand's breadth that lawn stands above it. */
  indoors(y: number): Outline[] { return this.house.levels.filter((l) => Math.min(l.floor, ...l.rooms.map((r) => r.floor)) < y + 0.1 && l.ceiling > y).flatMap((l) => l.spec.footprint.map((r) => cornersOf(r))); }

  zoneOf(outline: readonly Vec2[]): Zone { const [x, z] = centroid(outline); return this.house.yardAt(x, z); }

  take(kind: Hard['kind'], outline: Outline, i = -1): void { if (outline.length > 2) this.hard.push({ kind, outline, around: box(outline), i }); }
  /** Whether a circle is clear of everything built on the ground. */
  free(x: number, z: number, r: number, except?: (h: Hard) => boolean): boolean {
    for (const h of this.hard) {
      if (x < h.around.x - r || x > h.around.x + h.around.w + r || z < h.around.z - r || z > h.around.z + h.around.d + r || except?.(h)) continue;
      if (insideOutline(h.outline, x, z)) return false;
      for (let i = 0; r > 0 && i < h.outline.length; i++) {
        const a = h.outline[i]!, b = h.outline[(i + 1) % h.outline.length]!, dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
        if (Math.pow(x - a[0] - dx * t, 2) + Math.pow(z - a[1] - dz * t, 2) < r * r) return false;
      }
    }
    return true;
  }
  /** Metres from a point to the nearest ground that is taken: 0 on it, and never more than `most`. */
  room(x: number, z: number, most: number, except?: (h: Hard) => boolean): number {
    let near = most;
    for (const h of this.hard) {
      if (x < h.around.x - near || x > h.around.x + h.around.w + near || z < h.around.z - near || z > h.around.z + h.around.d + near || except?.(h)) continue;
      near = Math.min(near, Math.max(0, distanceToOutline(h.outline, x, z)));
      if (near === 0) return 0;
    }
    return near;
  }
  onLot(x: number, z: number, margin = 0): boolean { const { x: lx, z: lz, w, d } = this.lot; return x >= lx + margin && x <= lx + w - margin && z >= lz + margin && z <= lz + d - margin; }

  /** The house, its doors and the ground in front of them. */
  claimHouse(): void {
    const { house } = this;
    for (const level of house.levels) for (const r of level.spec.footprint) if (this.above(level.floor, r) < 2.1) this.take('house', cornersOf(grownRect(r, WALL_OUT)), carried(house.spec, level.id) ? OPEN_BELOW : -1);
    for (const plot of rowPlots(house)) this.take('house', cornersOf(plot));
    for (const t of this.tops) if (t.kind === 'porch' && this.above(t.y, box(t.outline)) < 2.1) this.take('house', t.outline);
    for (const f of house.spec.features ?? []) if (f.type === 'bay') {
      const hole = house.holes.find((h) => h.bay === f);
      if (hole) { const [x, , z] = wallPoint(hole.run, hole.at, 0, f.depth / 2); if (this.aboveAt(house.level(f.level).floor, x, z) >= 2.1) continue; const long = lengthwise(f.side) === 'x'; this.take('house', slab([x, z], (long ? f.w : f.depth) + 0.5, (long ? f.depth : f.w) + 0.5)); }
    }
    for (const r of buttressPlots(house)) this.take('house', cornersOf(r));
    for (const h of house.holes) {
      if (h.kind === 'window' || h.kind === 'glass' || h.kind === 'bay') continue;
      const deep = h.kind === 'garage' ? 5 : 1.7, [x, , z] = wallPoint(h.run, h.at, 0, deep / 2); if (this.aboveAt(h.run.level.floor, x, z) > 1.4) continue; const long = lengthwise(h.run.side) === 'x', w = h.w + (h.kind === 'garage' ? 0.2 : 0.5);
      this.take('door', slab([x, z], long ? w : deep, long ? deep : w));
    }
    const { stoop } = house.spec.entry, door = house.holes.find((h) => h.entry);
    const lets = (run: Parameters<typeof wallPoint>[0], at: number, out: number, w: number, y: number): void => { const o = OUTWARD[run.side], [ex, , ez] = wallPoint(run, at, 0, out), rise = y - footOf(house, run.side, [ex, y, ez]), deep = out + (rise > 0.2 ? (Math.max(2, Math.round(rise / 0.17)) - 1) * 0.3 : 0), [x, , z] = wallPoint(run, at, 0, deep); this.feet.push({ at: [x, z], up: [-o[0], -o[2]], w, deep }); };
    const porches = porchesOf(house).filter((p) => { const [x, , z] = wallPoint(p, (p.from + p.to) / 2, 0, p.depth + 0.3); return p.way && this.aboveAt(p.y, x, z) < 2.1; });
    for (const p of porches) lets(p, p.way!.at, p.depth, p.way!.w, p.y);
    const before = door && wallPoint(door.run, door.at, 0, 0.8), sill = door && before ? this.aboveAt(door.sill, before[0], before[2]) : Infinity;
    if (door && sill < 2.1 && !porches.some((p) => p.side === door.run.side && Math.abs(p.line - door.run.line) < 0.5 && door.at > p.from && door.at < p.to)) { if (stoop) lets(door.run, door.at, Math.max(stoop.depth ?? 1.2, WALL_OUT + 0.45), stoop.w ?? door.w + 0.9, door.sill); else if (sill < 0.35) lets(door.run, door.at, WALL_OUT + 0.6, door.w, door.sill - sill); }
    if (stoop && door) { const deep = (stoop.depth ?? 1.2) + (stoop.steps ?? 2) * 0.32 + 0.3, wide = (stoop.w ?? door.w + 0.9) + 0.3, [x, , z] = wallPoint(door.run, door.at, 0, deep / 2), long = lengthwise(door.run.side) === 'x'; this.take('house', slab([x, z], long ? wide : deep, long ? deep : wide), THRESHOLD); }
  }
}

/** Whether a paved area is a slab up on a storey instead of paving on the ground. */
export const isRaised = (g: Garden, item: Item): boolean => item.type === 'patio' && item.y !== undefined && g.up(item.y) - g.house.landAt(...centroid(outlineOf(item))) > 0.3;

export { DEFAULT_SIZE, lineOf, outlineOf, placed } from './items';
