import { Vector3 } from 'three/webgpu';
import type { Cutaway, Slice } from '../../rendering/tsl/cutaway';
import type { HomeViewMode, Piece } from '../OpenHome';
import type { Aabb } from '../geometry/MeshBuilder';
import type { HomePlan } from '../plan';
import type { Standing } from './PlantField';
import { speciesInfo } from './species';

/** A home that opens, as far as its plants are concerned. */
export interface Opened { readonly mode: HomeViewMode; /** The piece of the home that something at a place goes with. */ partAt(at: { x: number; y: number; z: number }): Readonly<Piece>;
  /** Whether a plant at a place has lost its ground, where the hill before the rooms is cut away, and how many cuts there have been. */ uprooted?(x: number, z: number): boolean; readonly cuts?: number;
  /** Buildings around the lot that are out of the way, by their place in the plan. */ readonly cleared?: readonly number[] }

/** What is left of a tree that stands before an open room. */
export const THINNED = 0;
/** Seconds it takes a tree to make way. */
const EASE = 0.45;
/** Share of a crown's radius that counts when it is asked whether the tree hides a room: while it stands there whole, and while it makes way. */
const WHOLE = 0.6, ASIDE = 0.85;
/** Metres from the rooms up to which a climber or a window box hangs on their wall, and metres above the floor from where on a plant there stands in such a box. */
const AT_WALL = 0.45, IN_BOX = 0.5;
/** Metres over which something fades as the plane passes it. */
const EDGE = 0.2;
/** Metres over the foot of a building beside the lot from which on a plant stands on it, and how far it may stand out from it. */
const ON_IT = 1, BESIDE = 0.4;

/** The building beside the lot on whose gallery or roof something stands, by its place in the plan, or -1. */
export const hostOf = (neighbours: readonly Aabb[], { x, y, z }: { x: number; y: number; z: number }): number => neighbours.findIndex(({ min, max }) => y > min[1] + ON_IT && y < max[1] && x > min[0] - BESIDE && x < max[0] + BESIDE && z > min[2] - BESIDE && z < max[2] + BESIDE);

interface Rider { plant: number; at: Vector3; height: number; piece: Readonly<Piece>; /** The outside wall it hangs on, as `Cutaway.walls` counts them, or -1. */ wall: number; /** Goes with what a plane cuts off. */ hung: boolean }
interface Tree { plant: number; middle: Vector3; radius: number; aside: boolean; /** How far it has made way, 0 to 1. */ now: number }
interface Room { min: Vector3; max: Vector3; piece: Readonly<Piece> }

const clamp = (v: number): number => Math.min(1, Math.max(0, v)), smooth = (v: number): number => { const t = clamp(v); return t * t * (3 - 2 * t); }, AXES = ['x', 'y', 'z'] as const;

/** Whether something round hides part of a box from the viewer. */
export function hides(eye: Vector3, middle: Vector3, radius: number, min: Vector3, max: Vector3): boolean {
  let beyond = 0, away = 0, apart = 0;
  for (const k of AXES) { const step = middle[k] - eye[k]; beyond += (Math.min(max[k], Math.max(min[k], middle[k])) - middle[k]) * step; away += step * step; apart += ((min[k] + max[k]) / 2 - eye[k]) ** 2; }
  if (away < radius * radius) return true;
  if (beyond <= 0) return false;
  // The way on from its middle has to meet the box, or to pass no farther from it than the thing is wide, as the viewer sees it at that distance.
  const grown = radius * Math.max(1, Math.sqrt(apart / away));
  let from = 1, to = Infinity;
  for (const k of AXES) {
    const step = middle[k] - eye[k], a = min[k] - grown - eye[k], b = max[k] + grown - eye[k];
    if (Math.abs(step) < 1e-6) { if (a > 0 || b < 0) return false; continue; }
    from = Math.max(from, Math.min(a / step, b / step)); to = Math.min(to, Math.max(a / step, b / step));
  }
  return from <= to;
}

/** How plants follow a home that opens. What stands on it or hangs on its walls goes with them, and trees before its open rooms fade away, so that one sees in. */
export class Aside {
  /** Metres each plant is lifted, and how much of it is there, 0 to 1. */
  readonly lift: Float32Array;
  readonly there: Float32Array;
  /** The same as if no ground were gone. */
  private readonly wanted: Float32Array;
  /** Plants whose numbers changed in the last update. */
  readonly changed: number[] = [];
  /** Some trees are still on their way. */
  moving = false;
  private home: Opened | null = null;
  private riders: Rider[] = [];
  /** Plants on the galleries and roofs of buildings around the lot, each with its building. */
  private lodgers: { plant: number; host: number }[] = [];
  private rooms: Room[] = [];
  /** Which plants have no ground under them now. */
  private readonly dug = new Set<number>();
  private cuts = 0;
  private roof: { above: number; piece: Room['piece'] } | null = null;
  private readonly trees: Tree[];
  private readonly seen = { min: new Vector3(), max: new Vector3() };
  /** Around all rooms on show. */
  private readonly all = { min: new Vector3(), max: new Vector3() };
  /** What the last update was worked out for. */
  private slices: Slice[] = [];
  private known: number[] = [];

  constructor(private readonly plants: readonly Standing[], private readonly plan: Pick<HomePlan, 'storeys' | 'grass' | 'neighbours'>, private readonly cut: Pick<Cutaway, 'walls' | 'region' | 'plane' | 'cutting'>) {
    this.lift = new Float32Array(plants.length);
    this.there = new Float32Array(plants.length).fill(1);
    this.wanted = new Float32Array(plants.length).fill(1);
    this.trees = plants.flatMap(({ species, x, y, z, height, spread }, plant) => (speciesInfo(species).kind === 'tree' ? [{ plant, middle: new Vector3(x, y + height * 0.6, z), radius: speciesInfo(species).spread * spread / 2, aside: false, now: 0 }] : []));
  }

  /** Whether the home is open, or still on its way to or from there. */
  get opened(): boolean { return this.home !== null; }

  /** Where the tall grass on a roof goes: everything higher than `above`, in the numbers that plants have. */
  get meadow(): { above: number; lift: number; there: number } | null { const { home, roof } = this; return roof && { above: roof.above, lift: home ? roof.piece.slice.lift : 0, there: home ? roof.piece.slice.shown : 1 }; }

  /** Follows the home, or with null goes back to where everything stands in a closed one. */
  update(eye: Vector3 | null, home: Opened | null, seconds: number, atOnce = false): void {
    this.changed.length = 0;
    if (!home && !this.home) return;
    if (home && home !== this.home) this.sort(home);
    const { cut: { walls: { value: walls }, plane: { value: plane }, cutting } } = this, reach = [walls.x, walls.y, walls.z, walls.w], cleared = home?.cleared ?? [];
    const now = home ? [eye?.x ?? NaN, eye?.y ?? 0, eye?.z ?? 0, home.mode === 'whole' ? 0 : 1, cutting.value, plane.x, plane.y, plane.z, plane.w, home.cuts ?? 0, ...reach, ...this.slices.flatMap(({ lift, shown }) => [lift, shown]), ...cleared] : [];
    if (!this.moving && home && now.length === this.known.length && now.every((v, i) => v === this.known[i])) return;
    this.known = now;
    this.uproot(home);
    for (const { plant, at, height, piece: { slice }, wall, hung } of this.riders) {
      let there = home ? slice.shown : 1;
      if (home && wall >= 0) there *= smooth(((slice.floor + reach[wall]! - at.y) / height - 0.25) / 0.35);
      if (home && hung && cutting.value > 0.5) there *= clamp((plane.w - (plane.x * at.x + plane.y * at.y + plane.z * at.z)) / EDGE + 0.5);
      this.set(plant, home ? slice.lift : 0, there);
    }
    for (const { plant, host } of this.lodgers) this.set(plant, 0, cleared.includes(host) ? 0 : 1);
    const open = home !== null && home.mode !== 'whole' && eye !== null, step = atOnce ? 1 : seconds / EASE, { min, max } = this.all;
    min.setScalar(Infinity); max.setScalar(-Infinity);
    for (const { min: a, max: b, piece: { slice: { lift, shown } } } of this.rooms) if (shown >= 0.5) { min.set(Math.min(min.x, a.x), Math.min(min.y, a.y + lift), Math.min(min.z, a.z)); max.set(Math.max(max.x, b.x), Math.max(max.y, b.y + lift), Math.max(max.z, b.z)); }
    this.moving = false;
    for (const tree of this.trees) {
      tree.aside = open && hides(eye, tree.middle, tree.radius, this.all.min, this.all.max) && this.rooms.some((room) => this.before(eye, tree, room));
      const target = tree.aside ? 1 : 0;
      if (tree.now !== target) { tree.now = target > tree.now ? Math.min(target, tree.now + step) : Math.max(target, tree.now - step); this.set(tree.plant, this.lift[tree.plant]!, 1 - (1 - THINNED) * smooth(tree.now)); }
      this.moving ||= tree.now !== target;
    }
    if (!home && !this.moving) this.home = null;
  }

  /** Takes away what grew on the earth that is gone, and puts back what has its ground again. */
  private uproot(home: Opened | null): void {
    const cuts = home?.cuts ?? 0;
    if (cuts === this.cuts && (home || this.dug.size === 0)) return;
    this.cuts = cuts;
    this.plants.forEach(({ x, z }, plant) => {
      const gone = home?.uprooted?.(x, z) ?? false;
      if (gone === this.dug.has(plant)) return;
      if (gone) this.dug.add(plant); else this.dug.delete(plant);
      this.set(plant, this.lift[plant]!, this.wanted[plant]!);
    });
  }

  /** Finds out what every plant on or at the home goes with. */
  private sort(home: Opened): void {
    const { x: x0, y: z0, z: x1, w: z1 } = this.cut.region.value, { storeys, grass } = this.plan;
    this.home = home;
    const roof = grass.filter(({ kind, y, outline: [[x, z] = [NaN, NaN]] }) => kind !== 'lawn' && y !== undefined && y > storeys[0]!.ceiling - 0.1 && x > x0 && x < x1 && z > z0 && z < z1).map(({ y, outline }) => new Vector3(outline.reduce((sum, p) => sum + p[0], 0) / outline.length, y, outline.reduce((sum, p) => sum + p[1], 0) / outline.length));
    this.roof = roof[0] ? { above: Math.min(...roof.map((at) => at.y)) - 0.3, piece: home.partAt(roof[0]) } : null;
    this.riders = this.plants.flatMap(({ species, x, y, z, height, yaw, hung = false }, plant): Rider[] => {
      if (x < x0 || x > x1 || z < z0 || z > z1) return [];
      const at = new Vector3(x, y, z), piece = home.partAt(at), wall = piece.lid ? -1 : this.wallAt(piece.storey, at, speciesInfo(species).kind === 'climber' ? yaw : null);
      return piece.storey > 0 || piece.lid || wall >= 0 || hung ? [{ plant, at, height, piece, wall, hung }] : [];
    });
    const { neighbours = [] } = this.plan;
    this.lodgers = this.plants.flatMap(({ species, x, y, z }, plant) => {
      if (speciesInfo(species).kind === 'tree') return [];
      const host = hostOf(neighbours, { x, y, z });
      return host >= 0 && !this.riders.some((r) => r.plant === plant) ? [{ plant, host }] : [];
    });
    this.rooms = storeys.flatMap(({ outline, floor, ceiling, empty }) => (empty ? [] : outline.map((r) => { const min = new Vector3(r.x, floor, r.z), max = new Vector3(r.x + r.w, ceiling, r.z + r.d); return { min, max, piece: home.partAt(min.clone().add(max).divideScalar(2)) }; })));
    this.slices = [...new Set([...this.riders, ...this.rooms, ...(this.roof ? [this.roof] : [])].map(({ piece }) => piece.slice))];
    this.known = [];
  }

  /** The side of a storey, south, east, north or west, on whose outside wall something hangs, or -1. A climber faces away from its wall. */
  private wallAt(storey: number, { x, y, z }: Vector3, yaw: number | null): number {
    const { outline, floor } = this.plan.storeys[storey]!;
    if ((yaw === null && y - floor < IN_BOX) || outline.some((r) => x > r.x && x < r.x + r.w && z > r.z && z < r.z + r.d)) return -1;
    const faces = yaw === null ? -1 : (Math.round(yaw / (Math.PI / 2)) % 4 + 4) % 4;
    let nearest = AT_WALL, wall = -1;
    for (const r of outline) [z - r.z - r.d, x - r.x - r.w, r.z - z, r.x - x].forEach((away, side) => {
      const beside = side % 2 === 0 ? x > r.x - AT_WALL && x < r.x + r.w + AT_WALL : z > r.z - AT_WALL && z < r.z + r.d + AT_WALL;
      if (beside && away >= 0 && away < nearest && (faces < 0 || faces === side)) { nearest = away; wall = side; }
    });
    return wall;
  }

  /** Whether a tree hides what is left of a room. */
  private before(eye: Vector3, { middle, radius, aside }: Tree, { min, max, piece: { slice } }: Room): boolean {
    if (slice.shown < 0.5) return false;
    const { seen, cut: { plane: { value: plane }, cutting } } = this;
    seen.min.copy(min); seen.max.copy(max);
    if (cutting.value > 0.5) for (const k of AXES) { if (plane[k] > 0) seen.max[k] = Math.min(seen.max[k], plane.w); else if (plane[k] < 0) seen.min[k] = Math.max(seen.min[k], -plane.w); if (seen.min[k] >= seen.max[k]) return false; }
    seen.min.y += slice.lift; seen.max.y += slice.lift;
    return hides(eye, middle, radius * (aside ? ASIDE : WHOLE), seen.min, seen.max);
  }

  private set(plant: number, lift: number, share: number): void {
    this.wanted[plant] = share;
    const there = this.dug.has(plant) ? 0 : share;
    if (this.lift[plant] === Math.fround(lift) && this.there[plant] === Math.fround(there)) return;
    this.lift[plant] = lift; this.there[plant] = there;
    this.changed.push(plant);
  }
}
