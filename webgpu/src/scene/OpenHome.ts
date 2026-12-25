import { Box3, BufferAttribute, BufferGeometry, DataTexture, Group, LinearFilter, RedFormat, Sphere, Vector3, type Camera, type Material, type Mesh, type Object3D, type Ray } from 'three/webgpu';
import { CLOSED_LAYER } from '../rendering/layers';
import { COVER_PLACES, COVER_SPAN, GROUND, OVER_FLOOR, STANDS_OUT, WALL_EDGE, type Slice } from '../rendering/tsl/cutaway';
import { Sight, ZonedMesh } from '../rendering/ZonedMesh';
import { trueLight } from '../rendering/toneMapping';
import { ResourceScope, type Disposable } from '../core/ResourceScope';
import type { HomeMaterials } from './HomeMaterials';
import type { Aabb } from './geometry/MeshBuilder';
import type { BatchRange, HomePlan, PackedBatch, PlanRoom, Storey } from './plan';
import { FINISH_BITS, OUT, WALL_SIDE, topOf, type Reach } from './walls';
import type { Rect } from './schema/HomeSpec';

/** How a home is shown. `dollhouse`: without its roof and the walls before the viewer. `floors`: every storey lifted off the one below. `cut`: sliced by a plane. */
export type HomeViewMode = 'whole' | 'dollhouse' | 'floors' | 'cut';
/** A plane through the home, across an axis. `at` runs from 0 to 1 over its length; what lies past it is gone, or with `flip` what lies before it. */
export interface HomeCut { axis: 'x' | 'y' | 'z'; at: number; flip?: boolean }
export interface HomeView {
  mode: HomeViewMode;
  /** The highest storey a dollhouse shows, counted from the lowest one; all of them when left out. */ storey?: number;
  cut?: HomeCut;
  /** The room picked out by its id; the others step back. */ room?: string | null;
}
/** A room on show, and where its name goes. */
export interface ShownRoom { room: PlanRoom; storey: number; at: Vector3 }

/** Metres below a ceiling at which the storeys part: ceilings go with what is above them. */
const SEAM = 0.02;
/** Metres a storey is lifted off the one below, how much farther the roof goes, and how high it rises while it fades. */
export const APART = 4, ROOF_APART = 1;
const AWAY = 7;
/** Metres of a wall that stay standing before the viewer, and a height above every wall. */
const STUB = 0.32, FULL = 3.4;
/** Metres around the parts of a home that still belong to it. */
const MARGIN = 0.3;
/** Metres a terrace may lie above or below the floors of its storey. */
const STEP = 0.6;
/** How far what is fixed to the walls of a storey may stand out from them, and how far a floor reaches into its own walls. */
const FIXED = 0.6, BESIDE_WALL = 0.1;
/** Metres between the places at which a long wall is held against the storey over it, and how far off the map in the shader may be. */
const EVERY = 0.4, BLUR = 0.08;
/** Metres above a floor at which the slopes over its rooms may begin, and the eaves around them, which reach so far out. */
const LOWEST_LINING = 0.1, LOWEST_LID = 0.9, LOWEST_EAVE = 1.9, EAVE = 1.3;
/** What stands so far over a roof or hangs so far under its top is part of it. */
const CHIMNEY = 3.5, LINING = 1.2;
/** Metres that something standing on a roof may sink into it. */
const ON_ROOF = 0.25, /** The soil of a planter lies no higher over what it stands on. */ LOW = 1;
/** Metres by which a room's ceiling may lie over those of its storey. */
const HIGH_CEILING = 1.5;
/** How squarely a wall has to face the viewer to sink, and by how much less it stays down. */
const FACING = 0.3, STICKY = 0.12;
/** Metres of a room that must be left for it to count. */
const LEAST_ROOM = 0.4;
/** From here on the plane has passed the home. */
const UNCUT = 1.05;
/** Metres of a home that a view of it holds at least, however little a cut leaves. */
const LEFT = 1.5;
/** Metres by which a building beside the lot counts as wider than it is when it stands in the way, how far below the ground its top goes, and seconds that the view has to be clear without it before it comes back. */
const BESIDE = 0.3, BELOW = 0.4, LINGERS = 0.35;
/** Where along each side of a home the viewer looks for it, into how many parts the picture is divided each way, and the share of them that a building nearer than the home may take before it goes and before it is back. */
const LOOKS = [0.04, 0.35, 0.65, 0.96], PARTS = [16, 12] as const, TAKES = 0.03, GIVES = 0.012;
/** Longest step of a movement, in seconds: a frame that took long must not skip it. */
const LONGEST = 0.05;
/** From this share on a fading part counts as there: the last holes would close one by one on a device that draws few frames. */
const SOLID = 0.97;

/** A number that swings to where it is sent, the same way at every frame rate. */
export class Spring {
  private speed = 0;
  constructor(public value: number, public target = value, private readonly pull = 7.5, private readonly damping = 0.82) {}

  /** Returns whether it is still moving. */
  step(seconds: number): boolean {
    const x = this.value - this.target, v = this.speed, decay = this.damping * this.pull, turn = this.pull * Math.sqrt(1 - this.damping ** 2);
    if (Math.abs(x) < 1e-4 && Math.abs(v) < 1e-3) { this.value = this.target; this.speed = 0; return false; }
    const fall = Math.exp(-decay * seconds), c = Math.cos(turn * seconds), s = Math.sin(turn * seconds);
    this.value = this.target + fall * (x * c + (v + decay * x) / turn * s);
    this.speed = fall * (v * c - (v * decay + this.pull ** 2 * x) / turn * s);
    return true;
  }
  settle(): void { this.value = this.target; this.speed = 0; }
}

/** One piece of an opened home: a storey, or, as a lid, what comes off with the roof over one: the roof itself, ceilings no storey stands on, and what is fixed to those. */
export interface Piece { /** The storey it is, or lies over. */ storey: number; lid: boolean; slice: Slice }
interface Part extends Piece { lift: Spring; shown: Spring; sight: Sight; meshes: Mesh[] }
interface Region { min: { x: number; z: number }; max: { x: number; z: number }; /** Top of the highest roof. */ top: number }

/** From the ground up: each storey, and the lid over it. A lid takes the heights of the storey above, beside which it lies. */
export const piecesOf = (storeys: readonly Storey[]): Piece[] => storeys.flatMap((s, i): Piece[] => {
  const above = storeys[i + 1], low = s.ceiling - SEAM, state = { lift: 0, shown: 1 };
  return [
    { storey: i, lid: false, slice: { ...state, low: i === 0 ? GROUND : storeys[i - 1]!.ceiling - SEAM, high: low, floor: s.floor, sunk: true, ...(i > 0 && { above: { row: i * 2 - 2, floor: s.floor, within: true } }) } },
    { storey: i, lid: true, slice: { ...state, low, high: above ? above.ceiling - SEAM : -GROUND, floor: s.ceiling, sunk: false, ...(above && { above: { row: i * 2, floor: above.floor, within: false } }) } },
  ];
});

/** The highest storey that the family of a home lives on; over a flat there may be others'. */
export const homeTop = (storeys: readonly Storey[]): number => Math.max(0, storeys.findLastIndex((s) => !s.empty));

const partOfHome = (side: number): boolean => side !== WALL_SIDE.none && side < WALL_SIDE.building;

/** The ground a home covers, with its porches and eaves. */
export function regionOf(plan: HomePlan): Region {
  const min = { x: Infinity, z: Infinity }, max = { x: -Infinity, z: -Infinity };
  let top = plan.storeys.at(-1)!.ceiling;
  const add = (x: number, z: number): void => { min.x = Math.min(min.x, x); min.z = Math.min(min.z, z); max.x = Math.max(max.x, x); max.z = Math.max(max.z, z); };
  for (const { outline } of plan.storeys) for (const r of outline) { add(r.x, r.z); add(r.x + r.w, r.z + r.d); }
  for (const { positions, normals } of plan.batches) for (let v = 0; v < positions.length / 3; v++) if (partOfHome(normals[v * 4 + 3]! >> FINISH_BITS)) { add(positions[v * 3]!, positions[v * 3 + 2]!); top = Math.max(top, positions[v * 3 + 1]!); }
  return { min: { x: min.x - MARGIN, z: min.z - MARGIN }, max: { x: max.x + MARGIN, z: max.z + MARGIN }, top };
}

/** Metres from a place to the nearest of the areas; below 0 inside one. */
function metresTo(a: readonly number[], x: number, z: number): number {
  let least = Infinity;
  for (let i = 0; i < a.length; i += 4) { const dx = Math.max(a[i]! - x, x - a[i + 2]!), dz = Math.max(a[i + 1]! - z, z - a[i + 3]!); least = Math.min(least, dx > 0 && dz > 0 ? Math.hypot(dx, dz) : Math.max(dx, dz)); }
  return least;
}

/** Where a home has rooms or terraces, storey by storey. */
export class Cover {
  /** West, north, east and south end of each area: of the rooms, and of the terraces with them. */
  private readonly rooms: number[][];
  private readonly areas: number[][];
  private readonly roofs: (readonly Reach[])[];
  private readonly floors: number[];
  private readonly ceilings: number[];
  /** The roofs over each storey, and those that end over its floor beside it, as areas. */
  private readonly covered: { own: number[]; lower: number[] }[];

  constructor({ storeys, walkable }: Pick<HomePlan, 'storeys' | 'walkable'>) {
    this.floors = storeys.map((s) => s.floor);
    this.ceilings = storeys.map((s) => s.ceiling);
    this.roofs = storeys.map((s) => s.roofs ?? []);
    const ends = (roofs: readonly Reach[]): number[] => roofs.flatMap((r) => [r.x0, r.z0, r.x1, r.z1]);
    this.covered = storeys.map(({ floor }, i) => ({ own: ends(this.roofs.slice(i).flat()), lower: ends(this.roofs.slice(0, i).flat().filter((r) => r.high > floor + OVER_FLOOR)) }));
    this.rooms = storeys.map((s) => s.outline.flatMap((r) => [r.x, r.z, r.x + r.w, r.z + r.d]));
    this.areas = storeys.map(({ floor }, i) => {
      const rooms = this.rooms[i]!;
      // A deck laid on the roof of a lower storey, away from the rooms of this one, comes off with that roof.
      const laid = (r: Rect, y: number): boolean => metresTo(rooms, r.x + r.w / 2, r.z + r.d / 2) > Math.max(r.w, r.d) / 2 + FIXED && this.roofs.slice(0, i).flat().some((o) => { const x = r.x + r.w / 2, z = r.z + r.d / 2, over = y - topOf(o, x, z); return x > o.x0 && x < o.x1 && z > o.z0 && z < o.z1 && over > 0.05 && over < ON_ROOF; });
      const terraces = walkable.filter(({ rect: r, y, rise }) => !rise && Math.abs(y - floor) < STEP && !holds(rooms, r.x + r.w / 2, r.z + r.d / 2, 0) && !laid(r, y));
      return [...rooms, ...terraces.flatMap(({ rect: r }) => [r.x, r.z, r.x + r.w, r.z + r.d])];
    });
  }

  /**
   * Metres from a place to where the walls of a storey reach; below 0 inside it. Over its floor (`over`) it also has what stands beside its rooms under its own roof, such as the
   * ends of a gable, unless a lower roof comes up there.
   */
  away(storey: number, x: number, z: number, over: boolean): number {
    const { own, lower } = this.covered[storey]!, rooms = metresTo(this.areas[storey]!, x, z);
    return over ? Math.min(rooms, Math.max(metresTo(own, x, z), -metresTo(lower, x, z))) : rooms;
  }

  /** The same for the shader, from the second storey up, once for what is under its floor and once for what is over it; null for a home of one storey. */
  map({ min, max }: Pick<Region, 'min' | 'max'>): DataTexture | null {
    const n = COVER_PLACES, rows = (this.floors.length - 1) * 2, data = new Uint8Array(n * n * rows);
    if (rows === 0) return null;
    for (let row = 0; row < rows; row++) for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) {
      const away = this.away((row >> 1) + 1, min.x + (max.x - min.x) * (i + 0.5) / n, min.z + (max.z - min.z) * (k + 0.5) / n, row % 2 === 1);
      data[(row * n + k) * n + i] = Math.round(255 * Math.min(1, Math.max(0, 0.5 - away / COVER_SPAN / 2)));
    }
    const map = new DataTexture(data, n, n * rows, RedFormat);
    map.minFilter = map.magFilter = LinearFilter;
    map.needsUpdate = true;
    return map;
  }

  /** Whether a storey reaches to a place, or to `slack` metres from it. */
  over(storey: number, x: number, z: number, slack = 0): boolean { return holds(this.areas[storey]!, x, z, slack); }

  /**
   * The storey that a place on a roof or a ceiling lies over: that of the roof it is on, or else the highest one there. `ceiling`: it is one, and level, so it belongs to the room
   * under it whatever roof comes down beside it. Eaves reach past the rooms under them, and what lies low around a terrace belongs to the terrace.
   */
  under(x: number, y: number, z: number, ceiling = false): number {
    const { floors, rooms } = this, inside = floors.findLastIndex((floor, i) => y - floor > LOWEST_LINING && holds(rooms[i]!, x, z, 0));
    // Not the bare underside of a roof far above.
    if (ceiling && inside >= 0 && y < this.ceilings[inside]! + HIGH_CEILING) return inside;
    const on = this.roofAt(x, y, z);
    if (on >= 0) return Math.max(on, inside);
    return Math.max(0, inside, floors.findLastIndex((floor, i) => (y - floor > LOWEST_LID && this.over(i, x, z)) || (y - floor > LOWEST_EAVE && this.over(i, x, z, EAVE))));
  }

  /** The storey whose roof a place is on, from `lining` metres under its top to the head of a chimney, or -1. */
  roofAt(x: number, y: number, z: number, lining = LINING): number {
    let on = -1, least = Infinity;
    this.roofs.forEach((own, i) => {
      for (const r of own) if (x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1) {
        const above = y - topOf(r, x, z), { stack } = r;
        // A chimney goes with its own roof, whatever others it stands beside.
        const away = stack && above > ON_ROOF && x > stack[0] && z > stack[1] && x < stack[2] && z < stack[3] ? 0 : Math.abs(above);
        if ((away === 0 || above < CHIMNEY) && above > -lining && away < least) { least = away; on = i; }
      }
    });
    return on;
  }
}
const holds = (areas: readonly number[], x: number, z: number, slack: number): boolean => {
  for (let i = 0; i < areas.length; i += 4) if (x >= areas[i]! - slack && z >= areas[i + 1]! - slack && x <= areas[i + 2]! + slack && z <= areas[i + 3]! + slack) return true;
  return false;
};

/** What a piece shows of a batch. */
export interface Share { indices: PackedBatch['indices']; ranges: BatchRange[] }

/**
 * Puts every face of a roof into one piece as a whole, the one that has most of it, or a slope would tear where a storey stands beside it. The triangles of a face share their
 * corners. Level faces that look down are ceilings, which part where a storey stands on them.
 */
function wholeFaces({ positions: p, normals: n, indices }: Pick<PackedBatch, 'positions' | 'normals' | 'indices'>, into: Uint16Array): void {
  const up = new Int32Array(p.length / 3).fill(-1), top = (v: number): number => { while (up[v]! >= 0) v = up[v]!; return v; }, faces = new Map<number, Map<number, number>>();
  const roof = (t: number): boolean => { const i = indices[t * 3]! * 4; return n[i + 3]! >> FINISH_BITS === WALL_SIDE.lid && n[i + 1]! > -32000; };
  for (let t = 0; t < into.length; t++) if (roof(t)) for (const k of [1, 2]) { const a = top(indices[t * 3]!), b = top(indices[t * 3 + k]!); if (a !== b) up[b] = a; }
  for (let t = 0; t < into.length; t++) if (roof(t)) {
    const a = indices[t * 3]! * 3, b = indices[t * 3 + 1]! * 3, c = indices[t * 3 + 2]! * 3, ux = p[b]! - p[a]!, uy = p[b + 1]! - p[a + 1]!, uz = p[b + 2]! - p[a + 2]!, vx = p[c]! - p[a]!, vy = p[c + 1]! - p[a + 1]!, vz = p[c + 2]! - p[a + 2]!;
    const face = top(indices[t * 3]!), sizes = faces.get(face) ?? new Map<number, number>();
    sizes.set(into[t]!, (sizes.get(into[t]!) ?? 0) + Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx));
    faces.set(face, sizes);
  }
  for (let t = 0; t < into.length; t++) if (roof(t)) { const sizes = faces.get(top(indices[t * 3]!))!; if (sizes.size > 1) into[t] = [...sizes].reduce((most, one) => (one[1] > most[1] ? one : most))[0]; }
}

/** Sorts the triangles of a batch into the pieces of a home; null for a piece that has none. Walls run on through several pieces, which each draw their own height of them; a roof or a ceiling goes to one as a whole. */
export function sortInto({ positions: p, normals: n, indices, ranges }: PackedBatch, pieces: readonly Piece[], cover: Cover, { min, max }: Region): (Share | null)[] {
  const count = indices.length / 3, into = new Uint16Array(count), sums = pieces.map(() => 0), last = pieces.length / 2 - 1;
  for (let t = 0; t < count; t++) {
    const i = indices[t * 3]!, a = i * 3, b = indices[t * 3 + 1]! * 3, c = indices[t * 3 + 2]! * 3, side = n[i * 4 + 3]! >> FINISH_BITS;
    // What is hidden inside walls would show where they are cut.
    if (side === WALL_SIDE.within) continue;
    if (side >= WALL_SIDE.building) { into[t] = 1; continue; }
    const xa = p[a]!, xb = p[b]!, xc = p[c]!, ya = p[a + 1]!, yb = p[b + 1]!, yc = p[c + 1]!, za = p[a + 2]!, zb = p[b + 2]!, zc = p[c + 2]!;
    const x0 = Math.min(xa, xb, xc), x1 = Math.max(xa, xb, xc), z0 = Math.min(za, zb, zc), z1 = Math.max(za, zb, zc), x = (xa + xb + xc) / 3, z = (za + zb + zc) / 3;
    // Around the home the lowest storey holds everything, whatever its height.
    let bits = x0 < min.x || x1 > max.x || z0 < min.z || z1 > max.z ? 1 : 0;
    if (side === WALL_SIDE.lid) {
      const under = cover.under(x, (ya + yb + yc) / 3, z, n[i * 4 + 1]! < -32000), above = under + 1;
      const covered = above <= last && cover.over(above, x, z, BESIDE_WALL) && cover.over(above, x + (xa - x) * 0.6, z + (za - z) * 0.6, BESIDE_WALL) && cover.over(above, x + (xb - x) * 0.6, z + (zb - z) * 0.6, BESIDE_WALL) && cover.over(above, x + (xc - x) * 0.6, z + (zc - z) * 0.6, BESIDE_WALL);
      bits = 1 << (covered ? above * 2 : under * 2 + 1);
    } else if (x1 >= min.x && x0 <= max.x && z1 >= min.z && z0 <= max.z) {
      const low = Math.min(ya, yb, yc), high = Math.max(ya, yb, yc), level = high - low < 0.02;
      if (low < pieces[0]!.slice.high) bits |= 1;
      for (let k = 1; k <= last + 1; k++) {
        const { slice } = pieces[k * 2 - 1]!;
        if (high <= slice.low || low >= slice.high) continue;
        if (k <= last && side !== WALL_SIDE.none) {
          // The shader parts a wall that runs on past the storey over it.
          const { floor } = slice.above!, [ox, oz] = OUT[side - 1] ?? [0, 0];
          for (const back of [0, STANDS_OUT]) {
            if (back > 0 ? high <= floor + OVER_FLOOR : low >= floor + OVER_FLOOR) continue;
            let near = Infinity, far = -Infinity;
            for (let e = 0; e < 3; e++) {
              const [px, pz, qx, qz] = e === 0 ? [xa, za, xb, zb] : e === 1 ? [xb, zb, xc, zc] : [xc, zc, xa, za], steps = Math.max(1, Math.ceil(Math.max(Math.abs(qx - px), Math.abs(qz - pz)) / EVERY));
              for (let s = 0; s < steps; s++) { const away = cover.away(k, px + (qx - px) * s / steps - ox * back, pz + (qz - pz) * s / steps - oz * back, back > 0); near = Math.min(near, away); far = Math.max(far, away); }
            }
            if (near < WALL_EDGE + BLUR) bits |= 1 << k * 2;
            if (far > WALL_EDGE - BLUR) bits |= 1 << k * 2 - 1;
          }
          continue;
        }
        // The top of what stands lower may run up to a storey without being part of it.
        const stands = k <= last && (level ? cover.over(k, x, z, BESIDE_WALL * 2) : cover.over(k, x, z, FIXED) || cover.over(k, xa, za, FIXED) || cover.over(k, xb, zb, FIXED) || cover.over(k, xc, zc, FIXED));
        bits |= 1 << (stands ? k * 2 : k * 2 - 1);
      }
    }
    into[t] = bits;
  }
  wholeFaces({ positions: p, normals: n, indices }, into);
  for (let bits of into) for (let k = 0; bits > 0; k++, bits >>= 1) if (bits & 1) sums[k]!++;
  return sums.map((sum, k) => {
    if (sum === 0) return null;
    const out = new (indices.constructor as Uint32ArrayConstructor)(sum * 3), kept: BatchRange[] = [];
    let at = 0;
    for (const { zone, part, start, count: size } of ranges) {
      const from = at, box = { min: [Infinity, Infinity, Infinity] as [number, number, number], max: [-Infinity, -Infinity, -Infinity] as [number, number, number] };
      for (let i = start; i < start + size; i += 3) if (into[i / 3]! >> k & 1) for (let j = 0; j < 3; j++) {
        const v = out[at++] = indices[i + j]!;
        for (let axis = 0; axis < 3; axis++) { const value = p[v * 3 + axis]!; if (value < box.min[axis]!) box.min[axis] = value; if (value > box.max[axis]!) box.max[axis] = value; }
      }
      if (at > from) kept.push({ zone, part, start: from, count: at - from, bounds: box });
    }
    return sum === count ? { indices, ranges } : { indices: out as PackedBatch['indices'], ranges: kept };
  });
}

/** Where on the straight way between two places a box begins that is wider by `by` metres on every side, as a share of it, or Infinity where the way leads past the box. */
function meets(a: Vector3, b: Vector3, { min, max }: Aabb, by: number): number {
  let from = 0, to = 1;
  for (let k = 0; k < 3; k++) {
    const start = a.getComponent(k), way = b.getComponent(k) - start, low = min[k]! - by - start, high = max[k]! + by - start;
    if (Math.abs(way) < 1e-9) { if (low > 0 || high < 0) return Infinity; continue; }
    from = Math.max(from, Math.min(low / way, high / way)); to = Math.min(to, Math.max(low / way, high / way));
    if (from > to) return Infinity;
  }
  return from;
}

/**
 * A home that opens: its storeys part, its roof lifts off, the walls before the viewer sink into the floor, and so do buildings beside the lot that stand in the way. It draws the home's own buffers once per slice and leaves out what
 * the slice does not hold. The closed home stays behind it for the light alone, so nothing has to be lit anew.
 */
export class OpenHome implements Disposable {
  readonly group = new Group();
  private readonly scope = new ResourceScope();
  private readonly parts: Part[];
  private readonly region: Region;
  private readonly cover: Cover;
  private readonly middle = new Vector3();
  /** Heights of the walls to the south, east, north and west. */
  private readonly walls = [0, 1, 2, 3].map(() => new Spring(FULL));
  private readonly partitions = new Spring(FULL);
  /** The buildings around the lot: how far each has gone down, 0 to 1, and for how many seconds the view has been clear without it. */
  private readonly buildings: { readonly box: Aabb; readonly down: Spring; clear: number }[];
  /** Whose picture buildings nearer than the home may not fill either. */
  camera: Camera | null = null;
  private readonly glow = new Spring(0);
  private readonly focus = new Spring(0, 0, 9, 0.95);
  /** Where the plane is, as a share of the home's length; past 1 it cuts nothing. */
  private readonly cut = new Spring(1.1, 1.1, 9, 0.95);
  private axis: HomeCut['axis'] = 'x';
  private flip = false;
  private view: HomeView = { mode: 'whole' };

  constructor(private readonly plan: HomePlan, private readonly closed: readonly { mesh: Mesh; batch: PackedBatch }[], private readonly materials: HomeMaterials, private readonly carried: readonly { object: Object3D; at: Vector3 }[] = []) {
    this.group.name = 'open';
    this.group.visible = false;
    this.region = regionOf(plan);
    this.cover = new Cover(plan);
    this.buildings = (plan.neighbours ?? []).map((box) => ({ box, down: new Spring(0, 0, 6.5, 0.95), clear: Infinity }));
    this.parts = piecesOf(plan.storeys).map((piece) => ({ ...piece, lift: new Spring(0), shown: new Spring(1, 1, 8, 0.95), sight: new Sight([]), meshes: [] }));
    const shares = closed.map(({ batch }) => sortInto(batch, this.parts, this.cover, this.region));
    this.parts.forEach((part, i) => {
      part.sight = new Sight(shares.flatMap((share) => share[i]?.ranges ?? []));
      closed.forEach(({ mesh, batch }, j) => { const own = shares[j]![i]; if (own) part.meshes.push(this.draw(mesh, batch, own, part)); });
    });
    const { min, max } = this.region, { cutaway } = materials;
    this.middle.set((min.x + max.x) / 2, (plan.storeys[0]!.floor + plan.storeys.at(-1)!.ceiling) / 2, (min.z + max.z) / 2);
    cutaway.region.value.set(min.x, min.z, max.x, max.z);
    const covers = this.cover.map(this.region);
    if (covers) {
      cutaway.covers.value = covers;
      // A map that stays bound would be sent to the graphics card again by the next home.
      this.scope.defer(() => { if (cutaway.covers.value === covers) cutaway.covers.value = cutaway.noCover; covers.dispose(); });
    }
    this.place();
  }

  get opened(): boolean { return this.group.visible; }
  get mode(): HomeViewMode { return this.view.mode; }
  /** Which buildings around the lot are out of the way, by their place in the plan: no sunlight falls on them any more, but on the ground they stood on. */
  get cleared(): number[] { return this.buildings.flatMap(({ down }, i) => (down.value > 0.5 ? [i] : [])); }
  /** Without all that lies beyond the lot, see `Home.alone`. */
  set alone(on: boolean) { for (const { sight } of this.parts) sight.alone = on; }
  /** With what lies about while the Core is being set up, see `Home.unpack`. */
  set unpacking(on: boolean) { for (const { sight } of this.parts) sight.unpacking = on; }
  /** What was asked for last. */
  get shown(): Readonly<HomeView> { return this.view; }
  /** The highest storey on show. */
  get top(): number {
    const { storeys } = this.plan, last = storeys.length - 1;
    return this.view.mode === 'dollhouse' ? Math.min(this.view.storey ?? homeTop(storeys), last) : last;
  }

  /** Sends the home toward a view, or with `atOnce` straight there. `eye`: where the viewer is; the ceilings below somebody inside stay where they belong and don't sweep through the room. */
  show(view: HomeView, atOnce = false, eye: Readonly<Vector3> | null = null): void {
    const { parts, plan, region: { min, max } } = this, last = plan.storeys.length - 1, room = view.room ? plan.rooms.findIndex((r) => r.id === view.room) : -1;
    const inside = eye && eye.x > min.x && eye.x < max.x && eye.z > min.z && eye.z < max.z ? eye.y : -Infinity;
    this.view = view;
    if (view.mode !== 'whole') this.swap(true);
    for (const { storey, lid, lift, shown } of parts) {
      const gone = view.mode === 'dollhouse' && (lid || storey > this.top), under = lid && view.mode !== 'floors' && plan.storeys[storey]!.ceiling < inside;
      lift.target = view.mode === 'floors' ? (lid ? storey + 1 : storey) * APART + (lid && storey === last ? ROOF_APART : 0) : gone && !under ? AWAY + Math.max(0, storey - this.top) * 1.5 : 0;
      shown.target = gone ? 0 : 1;
      if (under && shown.value < 0.5) lift.settle();
    }
    this.glow.target = view.mode === 'whole' ? 0 : 1;
    this.partitions.target = FULL;
    if (view.mode === 'cut') {
      const { axis, at, flip = false } = view.cut ?? { axis: 'x', at: 0.5 };
      if (axis !== this.axis || flip !== this.flip) { this.axis = axis; this.flip = flip; this.cut.value = 1.1; }
      this.cut.target = flip ? 1 - at : at;
    } else this.cut.target = 1.1;
    if (room >= 0) this.materials.cutaway.room.value = room;
    this.focus.target = room >= 0 && view.mode !== 'whole' ? 1 : 0;
    if (atOnce) {
      for (const { lift, shown } of parts) { lift.settle(); shown.settle(); }
      for (const spring of [this.glow, this.focus, this.cut, this.partitions]) spring.settle();
    }
  }

  /** `eye`: where the viewer is, for the walls that make way. Returns whether anything moves. */
  update(seconds: number, eye: Vector3 | null, atOnce = false): boolean {
    if (!this.opened) return false;
    const step = Math.min(LONGEST, Math.max(0, seconds)), { cutaway } = this.materials;
    this.turn(eye);
    let moving = this.clear(eye, atOnce ? Infinity : step);
    for (const { down } of this.buildings) { if (atOnce) down.settle(); moving = down.step(step) || moving; }
    for (const { lift, shown } of this.parts) { moving = lift.step(step) || moving; moving = shown.step(step) || moving; }
    for (const spring of [...this.walls, this.partitions, this.glow, this.focus, this.cut]) { if (atOnce) spring.settle(); moving = spring.step(step) || moving; }
    this.place();
    const reach = ({ value }: Spring): number => (value > FULL - 0.02 ? -GROUND : Math.max(0, value));
    cutaway.walls.value.set(reach(this.walls[0]!), reach(this.walls[1]!), reach(this.walls[2]!), reach(this.walls[3]!));
    cutaway.partitions.value = reach(this.partitions);
    cutaway.glow.value = Math.min(1, Math.max(0, this.glow.value));
    trueLight.value = 1 - cutaway.glow.value;
    cutaway.focus.value = Math.min(1, Math.max(0, this.focus.value));
    cutaway.cutting.value = this.cut.value > UNCUT ? 0 : 1;
    this.slice();
    // Closed again: the home's own meshes cost less.
    if (!moving && this.view.mode === 'whole') this.swap(false);
    return moving;
  }

  /** The rooms on show, with a place above the middle of what is left of each floor. */
  rooms(): ShownRoom[] {
    return this.plan.rooms.flatMap((room) => {
      const storey = this.storeyOf(room), { shown, lift } = this.parts[storey * 2]!.slice, box = room.indoor && shown >= 0.5 && this.leftOf(room, new Box3());
      return box ? [{ room, storey, at: new Vector3((box.min.x + box.max.x) / 2, Math.min(box.min.y + 1.1, box.max.y) + lift, (box.min.z + box.max.z) / 2) }] : [];
    });
  }

  /** The part of a room that the plane has left standing, or null where that is next to nothing. */
  private leftOf({ box: { min, max } }: PlanRoom, target: Box3): Box3 | null {
    const { plane: { value: plane }, cutting: { value: cutting } } = this.materials.cutaway;
    target.min.set(...min); target.max.set(...max);
    if (cutting > 0) for (const axis of ['x', 'y', 'z'] as const) {
      if (plane[axis] > 0) target.max[axis] = Math.min(target.max[axis], plane.w); else if (plane[axis] < 0) target.min[axis] = Math.max(target.min[axis], -plane.w);
      if (target.max[axis] - target.min[axis] < LEAST_ROOM) return null;
    }
    return target;
  }

  /** The room a ray meets first, through an open top or a sunken wall, and within so many metres. */
  pick(ray: Ray, within = Infinity): PlanRoom | null {
    const box = new Box3(), hit = new Vector3();
    let best: PlanRoom | null = null, nearest = within;
    for (const { room, storey } of this.rooms()) {
      const { lift } = this.parts[storey * 2]!.slice;
      if (!this.leftOf(room, box)) continue;
      box.max.y = Math.min(box.max.y, box.min.y + 2.4) + lift; box.min.y += lift;
      if (!ray.intersectBox(box, hit)) continue;
      const away = hit.distanceTo(ray.origin);
      if (away < nearest) { nearest = away; best = room; }
    }
    return best;
  }

  /** What is on show, cut or not. */
  bounds(target = new Box3()): Box3 {
    const { min, max, top } = this.region, highest = this.parts.filter(({ shown }) => shown.target > 0.5).at(-1)!;
    target.min.set(min.x, this.plan.storeys[0]!.floor, min.z);
    target.max.set(max.x, Math.min(top, highest.slice.high) + highest.lift.target, max.z);
    return target;
  }

  /** What a cut leaves of it, for framing it. */
  rest(target = new Box3()): Box3 {
    const { min, max } = this.bounds(target), { mode, cut: { axis, at, flip = false } = { axis: 'x', at: 0.5 } } = this.view;
    if (mode !== 'cut') return target;
    const [low, high] = this.span(axis), plane = low + (high - low) * at;
    if (flip) min[axis] = Math.max(min[axis], Math.min(plane, high - LEFT)); else max[axis] = Math.min(max[axis], Math.max(plane, low + LEFT));
    return target;
  }

  storeyOf(room: PlanRoom): number { return Math.max(0, this.plan.storeys.findIndex((s) => s.levels.includes(room.level))); }

  dispose(): void {
    this.swap(false);
    this.materials.cutaway.sunk.fill(0);
    trueLight.value = 1;
    this.scope.dispose();
  }

  /** Sends the walls between the viewer and the rooms down, and the others up. */
  private turn(eye: Vector3 | null): void {
    const open = eye && (this.view.mode === 'dollhouse' || this.view.mode === 'floors');
    if (!open) { for (const wall of this.walls) wall.target = FULL; return; }
    const away = eye.clone().sub(this.middle).normalize();
    [away.z, away.x, -away.z, -away.x].forEach((facing, i) => { const wall = this.walls[i]!; wall.target = facing > FACING - (wall.target < FULL ? STICKY : 0) ? STUB : FULL; });
  }

  /** Sends the buildings that stand between the viewer and what is on show, or fill the picture before it, into the ground, and the others back up. Returns whether one waits to come up. */
  private clear(eye: Vector3 | null, seconds: number): boolean {
    const { buildings } = this;
    if (!eye || this.view.mode === 'whole') { for (const o of buildings) { o.down.target = 0; o.clear = Infinity; } return false; }
    const { min, max } = this.rest(), sides = [0, 1, 2].map((k) => LOOKS.map((share) => min.getComponent(k) + (max.getComponent(k) - min.getComponent(k)) * share)), taken = this.taken(eye, min, max);
    const looks = sides[0]!.flatMap((x) => sides[1]!.flatMap((y) => sides[2]!.map((z) => new Vector3(x, y, z))));
    let waits = false;
    buildings.forEach((o, i) => {
      const goes = o.down.target > 0;
      if (taken[i]! > (goes ? GIVES : TAKES) || looks.some((place) => meets(eye, place, o.box, BESIDE) < 1)) { o.clear = 0; o.down.target = 1; return; }
      o.clear += seconds;
      if (!goes || o.clear >= LINGERS) o.down.target = 0; else waits = true;
    });
    return waits;
  }

  /** The share of the picture that each building would take before the home if it stood. */
  private taken(eye: Vector3, min: Vector3, max: Vector3): number[] {
    const { buildings, camera } = this, taken = buildings.map(() => 0);
    if (!camera) return taken;
    camera.updateMatrixWorld();
    const ahead = camera.getWorldDirection(new Vector3()), at = new Vector3(), [across, up] = PARTS;
    let front = Infinity;
    for (let i = 0; i < 8; i++) front = Math.min(front, at.set(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z).sub(eye).dot(ahead));
    if (front <= 0) return taken;
    const near = buildings.map(({ box }, i) => ({ box, i })).filter(({ box }) => Math.min(...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => at.set(k & 1 ? box.max[0] : box.min[0], k & 2 ? box.max[1] : box.min[1], k & 4 ? box.max[2] : box.min[2]).sub(eye).dot(ahead))) < front);
    for (let j = 0; near.length > 0 && j < up; j++) for (let i = 0; i < across; i++) {
      at.set((i + 0.5) / across * 2 - 1, (j + 0.5) / up * 2 - 1, 0.5).unproject(camera).sub(eye);
      at.multiplyScalar(front / at.dot(ahead)).add(eye);
      let first = -1, least = 1;
      for (const { box, i: n } of near) { const share = meets(eye, at, box, 0); if (share < least) { least = share; first = n; } }
      if (first >= 0) taken[first]! += 1 / (across * up);
    }
    return taken;
  }

  private place(): void {
    this.buildings.forEach(({ box, down }, i) => {
      const share = Math.min(1, Math.max(0, down.value)), depth = share < 1e-3 ? 0 : share * (box.max[1] - box.min[1] + BELOW);
      this.materials.cutaway.sunk[i] = down.value > 0.5 ? -depth : depth;
    });
    for (const { slice, lift, shown, sight, meshes } of this.parts) {
      slice.lift = Math.abs(lift.value) < 1e-4 ? 0 : lift.value;
      slice.shown = shown.value > SOLID ? 1 : Math.max(0, shown.value);
      sight.lift = slice.lift;
      for (const mesh of meshes) { mesh.position.y = slice.lift; mesh.visible = slice.shown > 0.01; }
    }
    for (const { object, at } of this.carried) {
      const { slice } = this.partAt(at);
      object.position.y = at.y + (this.opened ? slice.lift : 0);
      object.visible = !this.opened || slice.shown > 0.5;
    }
  }

  /** The piece that something small standing or hanging at a place goes with: what stands on a roof goes with its lid. */
  partAt({ x, y, z }: { x: number; y: number; z: number }): Readonly<Piece> {
    const { region: { min, max }, parts, cover, plan: { storeys } } = this;
    if (x < min.x || x > max.x || z < min.z || z > max.z) return parts[0]!;
    const storey = Math.max(0, storeys.findLastIndex((_, i) => i > 0 && y > storeys[i - 1]!.ceiling - SEAM && cover.over(i, x, z, FIXED))), roof = cover.roofAt(x, y, z, ON_ROOF);
    // What stands low on a lower roof before the wall of a storey, as in a planter, goes with that roof.
    if (roof >= 0 && roof < storey && !cover.over(storey, x, z, BESIDE_WALL) && cover.roofAt(x, y - LOW, z, 0) < 0) return parts[roof * 2 + 1]!;
    return parts[roof >= storey ? roof * 2 + 1 : storey * 2]!;
  }

  /** From where to where a cut across an axis can go. */
  span(axis: HomeCut['axis']): [number, number] { const { min, max, top } = this.region; return axis === 'x' ? [min.x, max.x] : axis === 'z' ? [min.z, max.z] : [this.plan.storeys[0]!.floor, top]; }

  private slice(): void {
    const { plane } = this.materials.cutaway, sign = this.flip ? -1 : 1;
    if (this.cut.value > UNCUT) { plane.value.set(0, 0, 0, 1); return; }
    const [low, high] = this.span(this.axis), at = this.flip ? high - (high - low) * this.cut.value : low + (high - low) * this.cut.value;
    plane.value.set(this.axis === 'x' ? sign : 0, this.axis === 'y' ? sign : 0, this.axis === 'z' ? sign : 0, at * sign);
  }

  /** Shows the slices in place of the closed home, or the other way round. */
  private swap(open: boolean): void {
    if (this.group.visible === open) return;
    this.group.visible = open;
    for (const { mesh } of this.closed) {
      if (open) { mesh.userData.layers = mesh.layers.mask; mesh.layers.set(CLOSED_LAYER); }
      else mesh.layers.mask = mesh.userData.layers as number;
    }
    this.place();
  }

  private draw(source: Mesh, batch: PackedBatch, { indices, ranges }: Share, { slice, sight }: Part): Mesh {
    let { geometry } = source;
    if (indices !== batch.indices) {
      geometry = this.scope.own(new BufferGeometry());
      for (const [name, attribute] of Object.entries(source.geometry.attributes)) geometry.setAttribute(name, attribute);
      geometry.setIndex(new BufferAttribute(indices, 1));
      const box = geometry.boundingBox = new Box3();
      for (const { bounds: { min, max } } of ranges) { box.expandByPoint(new Vector3(...min)); box.expandByPoint(new Vector3(...max)); }
      geometry.boundingSphere = box.getBoundingSphere(new Sphere());
    }
    // A model that came with the home's file brings its own materials along.
    const mesh = new ZonedMesh(geometry, (source.userData.opens as Material | undefined) ?? this.materials.get(batch.kind, batch.shimmer, true), ranges, sight);
    mesh.name = `open:${source.name}`;
    mesh.receiveShadow = source.receiveShadow;
    mesh.renderOrder = source.renderOrder;
    mesh.layers.mask = source.layers.mask;
    mesh.userData.slice = slice;
    this.group.add(mesh);
    return mesh;
  }
}
