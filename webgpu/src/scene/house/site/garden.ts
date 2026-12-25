import type { MeshBuilder, Vec2, Zone } from '../../geometry/MeshBuilder';
import { distanceToOutline, insideOutline } from '../../landscape/outline';
import type { RoomPalette } from '../../furniture/kit';
import type { Rect } from '../../schema/HomeSpec';
import type { House } from '../context';
import { porchesOf } from '../features/porch';
import type { SiteItem } from '../types';
import { WALL_OUT } from '../metric';
import { lengthwise, OUTWARD, wallPoint } from '../walls';
import { box, centroid, cornersOf, grownRect, offsetLine, slab, smoothLine, smoothLoop, tensionOf, turned, wobble, resample, gap, lengthOf, type Outline } from './shapes';

export type Item = SiteItem;
/** A number from a field the spec's types leave open. */
export const num = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);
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

/** What the builders of a garden share: its list of items, its heights, and the ground that is already taken. */
export class Garden {
  readonly b: MeshBuilder;
  readonly entries: readonly Entry[];
  readonly tops: Top[] = [];
  /** Flat paving on the ground or on a terrace: things placed on it stand on its top. */
  readonly paved: { outline: Outline; y: number }[] = [];
  readonly hard: Hard[] = [];
  /** More ground without grass, where plants may still stand: mulch, single stones. */
  readonly bare: Outline[] = [];
  /** Dug ground under plants: soil or mulch, laid once everything else has its place. */
  readonly beds: { outline: Outline; y: number; /** Color of the mulch; soil when null. */ tone: string | null | undefined }[] = [];
  /** Where steps and stairs arrive, so rails leave them open. */
  readonly landings: { at: Vec2; w: number; y: number }[] = [];
  /** Where paths arrive. */
  readonly feet: Foot[] = [];
  /** Terraces with planted slopes around them. */
  readonly banks: { outline: Outline; y: number; mix?: string | undefined; i: number }[] = [];
  /** Trees that grow up through a deck. */
  readonly wells: Vec2[] = [];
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
    const at = y + this.grade * Math.max(0, 1 - Math.max(0, y) / 1.5);
    if (y < 1.2) return at;
    const near = this.house.levels.map((l) => l.floor).filter((f) => Math.abs(f - at) < 0.36).sort((p, q) => Math.abs(p - at) - Math.abs(q - at))[0];
    return near ?? at;
  }

  /** The ground at a point: the highest terrace there, or the lot. */
  groundAt(x: number, z: number, but?: Entry): number {
    let y = this.grade;
    for (const t of this.tops) if (t.kind === 'terrace' && t.entry !== but && t.y > y && insideOutline(t.outline, x, z)) y = t.y;
    return y;
  }

  /** Where something at a point stands: on the paving, deck, porch or floor nearest the height its spec gives, or on what lies there. */
  standAt(x: number, z: number, y?: number): number {
    const ground = this.groundAt(x, z), here = [ground, ...this.tops.filter((t) => (y !== undefined || t.kind !== 'floor') && insideOutline(t.outline, x, z)).map((t) => t.y), ...this.paved.filter((p) => insideOutline(p.outline, x, z)).map((p) => p.y)];
    if (y === undefined) return Math.max(...here.filter((h) => h <= ground + 1));
    const want = this.up(y), best = here.sort((p, q) => Math.abs(p - want) - Math.abs(q - want) || q - p)[0]!;
    return Math.abs(best - want) <= 0.3 ? Math.max(best, ...here.filter((h) => h > best && h - best < 0.12)) : want;
  }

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
    for (const level of house.levels) if (level.floor - this.grade < 2.1) for (const r of level.spec.footprint) this.take('house', cornersOf(grownRect(r, WALL_OUT)));
    for (const t of this.tops) if (t.kind === 'porch' && t.y - this.grade < 2.1) this.take('house', t.outline);
    for (const f of house.spec.features ?? []) if (f.type === 'bay' && house.level(f.level).floor - this.grade < 2.1) {
      const hole = house.holes.find((h) => h.bay === f);
      if (hole) { const [x, , z] = wallPoint(hole.run, hole.at, 0, f.depth / 2), long = lengthwise(f.side) === 'x'; this.take('house', slab([x, z], (long ? f.w : f.depth) + 0.5, (long ? f.depth : f.w) + 0.5)); }
    }
    for (const h of house.holes) {
      if (h.kind === 'window' || h.kind === 'glass' || h.kind === 'bay' || h.run.level.floor - this.grade > 1.4) continue;
      const deep = h.kind === 'garage' ? 5 : 1.7, [x, , z] = wallPoint(h.run, h.at, 0, deep / 2), long = lengthwise(h.run.side) === 'x', w = h.w + (h.kind === 'garage' ? 0.2 : 0.5);
      this.take('door', slab([x, z], long ? w : deep, long ? deep : w));
    }
    const { stoop } = house.spec.entry, door = house.holes.find((h) => h.entry);
    const lets = (run: Parameters<typeof wallPoint>[0], at: number, out: number, w: number, y: number): void => { const deep = out + (y - this.grade > 0.2 ? (Math.max(2, Math.round((y - this.grade) / 0.17)) - 1) * 0.3 : 0), [x, , z] = wallPoint(run, at, 0, deep), o = OUTWARD[run.side]; this.feet.push({ at: [x, z], up: [-o[0], -o[2]], w, deep }); };
    const porches = porchesOf(house).filter((p) => p.way && p.y - this.grade < 2.1);
    for (const p of porches) lets(p, p.way!.at, p.depth, p.way!.w, p.y);
    if (door && door.sill - this.grade < 2.1 && !porches.some((p) => p.side === door.run.side && Math.abs(p.line - door.run.line) < 0.5 && door.at > p.from && door.at < p.to)) { if (stoop) lets(door.run, door.at, Math.max(stoop.depth ?? 1.2, WALL_OUT + 0.45), stoop.w ?? door.w + 0.9, door.sill); else if (door.sill - this.grade < 0.35) lets(door.run, door.at, WALL_OUT + 0.6, door.w, this.grade); }
    if (stoop && door) { const deep = (stoop.depth ?? 1.2) + (stoop.steps ?? 2) * 0.32 + 0.3, wide = (stoop.w ?? door.w + 0.9) + 0.3, [x, , z] = wallPoint(door.run, door.at, 0, deep / 2), long = lengthwise(door.run.side) === 'x'; this.take('house', slab([x, z], long ? wide : deep, long ? deep : wide), THRESHOLD); }
  }
}

/** Whether a paved area is a slab up on a storey instead of paving on the ground. */
export const isRaised = (g: Garden, item: Item): boolean => item.type === 'patio' && item.y !== undefined && g.up(item.y) - g.grade > 0.3;

export const DEFAULT_SIZE: Readonly<Record<string, readonly [number, number]>> = { patio: [4, 3], driveway: [3.4, 6], deck: [4, 3], bed: [3, 1.2], turf: [6, 4], pond: [4, 3], terrace: [4, 3] };
/** The outline of an area item: its polygon, curved when it says so, or its rectangle or ellipse. */
export function outlineOf(item: Item, spacing = 0.25): Outline {
  if (item.poly && item.poly.length > 2) { const t = tensionOf(item.smooth); return t === null ? item.poly.map(([x, z]): Vec2 => [x, z]) : smoothLoop(item.poly, t, spacing); }
  const [w, d] = DEFAULT_SIZE[item.type] ?? [2, 2];
  return slab(item.at ?? [0, 0], item.w ?? w, item.d ?? d, item.rot ?? 0);
}

/** The middle line of a path, wall, fence or hedge. */
export function lineOf(item: Item, random?: () => number, spacing = 0.25): Outline {
  const raw = (item.path && item.path.length > 1 ? item.path : item.from && item.to ? [item.from, item.to] : []).map((p): Vec2 => [p[0]!, p[1]!]), t = tensionOf(item.smooth);
  const long = lengthOf(raw), ring = raw.length > 3 && gap(raw[0]!, raw[raw.length - 1]!) < 0.02;
  // A small ring needs its points close together to stay round.
  let line = t === null ? raw : ring ? smoothLoop(raw.slice(0, -1), t, Math.min(spacing, long / 40)) : smoothLine(raw, t, spacing);
  if (ring && t !== null) line = [...line, line[0]!];
  if (item.meander && random && line.length > 1) {
    line = resample(line, spacing);
    const sway = wobble(random, 5, 2), left = offsetLine(line, 1);
    let s = 0;
    const total = line.reduce((sum, p, i) => sum + (i > 0 ? gap(line[i - 1]!, p) : 0), 0);
    line = line.map((p, i): Vec2 => { if (i > 0) s += gap(line[i - 1]!, line[i]!); const k = item.meander! * sway(s) * Math.min(1, s / 1.2, (total - s) / 1.2); return [p[0] + (left[i]![0] - p[0]) * k, p[1] + (left[i]![1] - p[1]) * k]; });
  }
  return line;
}

/** Local plan points of an item, turned and moved to where it stands. */
export const placed = (item: Item, points: readonly Vec2[]): Outline => { const [x, z] = item.at ?? [0, 0]; return turned(points, item.rot ?? 0).map((p): Vec2 => [p[0] + x, p[1] + z]); };
