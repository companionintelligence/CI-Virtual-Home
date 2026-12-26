import { liftsOf } from './walls';
import { facing, photoTan } from '../navigation/pose';
import type { Site } from '../navigation/Site';
import { LENS } from '../navigation/WalkSpace';
import { sunAt } from './atmosphere';
import { crossing, growthOf, overgrown, type Growth } from './foliage/crowns';
import type { Vec2, Vec3 } from './geometry/MeshBuilder';
import type { HomePlan, PlanItem, PlanRoom, Storey } from './plan';

/** The pictures a place is shown with: the outside, an upright one, the best room, and the home from above, closed and opened; `apart` leaves room for its floors one above the other. */
export type View = 'wide' | 'tall' | 'inside' | 'above' | 'apart';
export const VIEWS: Record<View, readonly [width: number, height: number]> = { wide: [1600, 900], tall: [900, 1200], inside: [1600, 900], above: [1600, 1000], apart: [1600, 1000] };

/** A camera for a still. But from above it stays level, and `rise` moves the picture up behind it as a shift lens does, so uprights stay upright. */
export interface Shot {
  eye: Vec3;
  /** Degrees: 0 looks north, 90 west. */ yaw: number;
  /** Degrees it looks down; level when left out. */ pitch?: number;
  /** Focal length on 36 x 24 mm film, turned upright for upright pictures. */ lens: number;
  /** Half picture heights. */ rise: number;
}
/** A shot worth looking at: when its light is best, how good it promises to be, and why. */
export interface Framing extends Shot { hour: number; room: string | null; score: number; why: Record<string, number> }

/** Half the picture's height at one metre. */
export const lensTan = (lens: number, aspect: number): number => photoTan(aspect) * 24 / lens;

/** The way a camera looks, and what is right and up in its picture. */
export function axesOf({ yaw, pitch = 0 }: Pick<Shot, 'yaw' | 'pitch'>): { ahead: Vec3; right: Vec3; up: Vec3 } {
  const [x, , z] = facing(yaw * Math.PI / 180), c = Math.cos(pitch * Math.PI / 180), s = Math.sin(pitch * Math.PI / 180);
  return { ahead: [x * c, -s, z * c], right: [-z, 0, x], up: [x * s, c, z * s] };
}

/** Tells where a point is in a picture, as shares of its width and height from the left and the top. */
export function projector({ eye, lens, rise, ...way }: Shot, aspect: number): (point: Vec3) => Vec2 {
  const tall = lensTan(lens, aspect), { ahead, right, up } = axesOf(way);
  return ([x, y, z]) => {
    const p: Vec3 = [x - eye[0], y - eye[1], z - eye[2]], depth = Math.max(0.8, dot(p, ahead));
    return [(1 + dot(p, right) / depth / tall / aspect) / 2, (1 - dot(p, up) / depth / tall + rise) / 2];
  };
}

/** The outline of a closed home in a picture from above, by which its roof can be cut out. Points are shares of the picture, lines run from the left to the right. */
export interface Shape {
  /** The line over its roofs, down to the ends of the lowest floor. */ top: Vec2[];
  /** The line under the lowest floor. */ foot: Vec2[];
  /** How far above the lowest point of `foot` the walls end. */ wall: number;
  /** Around each storey, from its floor to its ceiling, from the lowest up. */ storeys: Vec2[][];
  /** How far the middle of each storey, and last of the highest roof, moves across and down when the floors part, and by how much it grows. */ lifts: Vec3[];
}

/** The convex line around points in a picture: over them, and under them. */
function around(points: readonly Vec2[]): { over: Vec2[]; under: Vec2[] } {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const line = (side: 1 | -1): Vec2[] => sorted.reduce<Vec2[]>((out, p) => {
    for (let a = out.at(-2), b = out.at(-1); a && b && ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) * side <= 0; a = out.at(-2), b = out.at(-1)) out.pop();
    return [...out, p];
  }, []);
  return { over: line(1), under: line(-1) };
}

/** Every surface of a home, for rays. Triangles are numbered; `zone` gives each one's place in `HomePlan.rooms`. */
export interface Solids {
  readonly zone: ArrayLike<number>;
  cast(from: Vec3, direction: Vec3, reach?: number): readonly { t: number; triangle: number; front: boolean }[];
  kind(triangle: number): string;
  finish(triangle: number): string;
  /** Unit normal. */
  normal(triangle: number): Vec3;
}

const SKY = 0, LAND = 1, HOME = 2, ROOM = 3, YARD = 4, PLANT = 5;
const CLEAR = new Set(['glass', 'frosted', 'mist']), TWO_SIDED = new Set(['thin', 'shade', 'flame']);
const EYE = 1.55;
const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, x: number): number => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** 1 between `b` and `c`, falling to 0 at `a` and `d`. */
const band = (a: number, b: number, c: number, d: number, x: number): number => smooth(a, b, x) * (1 - smooth(c, d, x));
const round = (v: number, places: number): number => Math.round(v * 10 ** places) / 10 ** places;

/** From above: the share of the picture the home takes, closed and with its floors apart, the lens, and the turns away from its front at which two of its sides make way when it opens. */
const FILL = 0.76, FILL_APART = 0.9, FAR_LENS = 45, TURNS = [-50, -43, -36, -29, 29, 36, 43, 50], PITCHES = [31, 35, 39];
/** Metres that OpenHome puts between floors, and on top of that under the roof. */
export const APART = 4, ROOF_APART = 1;
/** Metres the corners of two storeys may be apart and still be one corner of the home. */
const SAME_CORNER = 0.3;
const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** How much a piece adds to a picture of the room it stands in. The first that fits counts. */
const WORTH: readonly (readonly [RegExp, number])[] = [
  [/toilet|litter|hamper|laundry-basket|washing|dryer|roll-holder|robe-hook|bin|hazard|carton/, -0.4],
  [/sofa|sectional|chesterfield|loveseat|grand-piano|kitchen-island|clawfoot|canopy-bed|four-poster/, 1],
  [/headboard-bed|sleigh-bed|platform-bed|upholstered-bed|fireplace|dining-table|farmhouse-table|trestle-table|pedestal-dining|conference-table|meeting-set|upright-piano|platen-press|daybed/, 0.9],
  [/armchair|lounge-chair|club-chair|barrel-chair|shell-chair|chaise|coffee-table|breakfast-bar|counter-run|range$|sink-run|desk-set|core-desk|office-desk|standing-desk|workbench|display-table|flower-stand|bathtub|soaking-tub/, 0.6],
  [/chandelier|pendant|arc-floor|floor-lamp|table-lamp|bookshelf|sideboard|credenza|telescope|easel|play-tent|indoor-palm|fiddle|bird-of|olive-tree|monstera|rubber|companion-core|flower|bouquet|pampas/, 0.45],
  [/chair|stool|table|bench|shelf|shelving|cabinet|console|dresser|chest|armoire|rug|plant|lily|palm|gallery-wall|triptych|canvas|wall-art|mirror|curtain/, 0.3],
];
const worthOf = (type: string): number => WORTH.find(([name]) => name.test(type))?.[1] ?? 0.12;

/** Rooms a picture of a home is about, and rooms it is not. */
const PROUD = /living|great|family|kitchen|dining|salon|lounge|sunroom|sun room|conservatory|garden room|library|open office|studio|shop floor|reception|hearth|lake hall/i;
const HUMBLE = /bath|powder|wc|toilet|garage|utility|laundry|closet|pantry|stor|mud|parking|bike|flat (one|two|three|four|five|west|east|centre)|neighbour|comms|archive|dressing|undercroft|wine|spa/i;

/** The hours a picture may be taken at: from two hours after sunrise to golden light, with the way to the sun. */
const HOURS = [8, 9, 10, 11.5, 13, 14.5, 15.5, 16.3, 16.8].map((hour) => ({ hour, sun: sunAt(hour).direction as unknown as Vec3 }));

/** What is seen all around one place, on a grid of headings and slopes. A picture taken from there is a window onto it. */
interface Panorama { eye: Vec3; yaw: number; turn: number; columns: number; low: number; step: number; rows: number; far: Float32Array; what: Uint8Array; glass: Uint8Array; item: Int16Array; plane: Int32Array; side: Uint8Array; paved: Uint8Array }

/** Whether a point lies within an outline. */
const holds = (outline: readonly Readonly<Vec2>[], x: number, z: number): boolean => outline.reduce((odd, [ax, az], i) => { const [bx, bz] = outline[(i + 1) % outline.length]!; return (az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax ? !odd : odd; }, false);

interface Placed { item: PlanItem; index: number; c: number; s: number; size: number }

/** Finds good places for a camera in and around a home, by looking at what it would see from hundreds of them. */
export class Photographer {
  private readonly items = new Map<number, Placed[]>();
  private readonly plants: Growth[];
  private readonly zones: Map<string, number>;
  /** The height of its ridge, or of a chimney. */
  private readonly top: number;
  /** Points all over its roofs. */
  private readonly roofs: Vec3[] = [];

  constructor(private readonly plan: HomePlan, private readonly site: Site, private readonly solids: Solids) {
    this.zones = new Map(plan.rooms.map((r, i) => [r.id, i]));
    plan.items.forEach((item, index) => {
      const zone = this.zones.get(item.zone), a = item.turn * Math.PI / 180;
      if (zone === undefined) return;
      const list = this.items.get(zone) ?? [];
      list.push({ item, index, c: Math.cos(a), s: Math.sin(a), size: item.size[0] * Math.max(0.05, item.size[1]) * item.size[2] });
      this.items.set(zone, list);
    });
    for (const list of this.items.values()) list.sort((a, b) => a.size - b.size);
    this.plants = growthOf(plan.plants, site.ground);
    const { min, max } = site.box, sky = plan.bounds.max[1] + 20;
    for (let i = 0; i < 24; i++) for (let j = 0; j < 24; j++) {
      const x = min[0] + (max[0] - min[0]) * (i + 0.5) / 24, z = min[2] + (max[2] - min[2]) * (j + 0.5) / 24, hit = solids.cast([x, sky, z], [0, -1, 0], 200)[0];
      if (hit && sky - hit.t > min[1] + 2) this.roofs.push([x, sky - hit.t, z]);
    }
    this.top = Math.max(min[1] + 2, ...this.roofs.map(([, y]) => y));
  }

  /** The most promising cameras for a picture, best first, no two alike. */
  propose(view: View, count: number): Framing[] {
    const [w, h] = VIEWS[view], aspect = w / h;
    if (view === 'inside') return this.pick(this.indoors(aspect), count);
    if (view === 'wide') return this.pick(this.outdoors(aspect), count);
    if (view === 'above') return this.pick(this.aloft(aspect, FILL, 0), count);
    if (view === 'apart') return this.pick(this.aloft(aspect, FILL_APART, this.raised), count);
    const rooms = this.pick(this.indoors(aspect), Math.ceil(count * 0.6));
    return [...rooms, ...this.pick(this.outdoors(aspect), count - rooms.length)];
  }

  /** What one camera sees, and whether anything speaks against it. */
  inspect(shot: Shot, aspect: number): { faults: string[]; why: Record<string, number> } {
    if (shot.pitch) return this.inspectAloft(shot, aspect);
    const { eye } = shot, room = this.roomAt(eye), faults: string[] = [], { space, air } = this.site;
    const floor = Math.max(space.floorBelow(eye[0], eye[2], eye[1]) ?? this.site.ground(eye[0], eye[2]), this.lake(eye[0], eye[2])), high = eye[1] - floor;
    if (high < 1.2 || high > (room ? 1.75 : 2.6)) faults.push(`eyes ${high.toFixed(2)} m above the floor`);
    if (space.blocked(eye[0], eye[2], eye[1], 0.18, LENS)) faults.push('something touches the lens');
    if (!room && !air.indoors(eye) && overgrown(this.plants, eye)) faults.push('stands in a plant');
    if (shot.lens < 20 || shot.lens > 40) faults.push(`a ${shot.lens} mm lens`);
    if (Math.abs(shot.rise) > 0.8) faults.push(`a shift of ${shot.rise}`);
    const around = room ? this.look(eye, { yaw: 0, half: Math.PI, low: -1.6, high: 1.5 }) : this.look(eye, { yaw: shot.yaw * Math.PI / 180, half: 1.05, low: -1, high: 1.7 });
    const why = room ? this.judgeRoom(around, shot, aspect) : this.judgeHome(around, shot, aspect);
    const most = (share: string, limit: number, what: string): void => { if ((why[share] ?? 0) > limit) faults.push(`${what} ${Math.round(why[share]! * 100)} percent`); };
    most('close', 0.12, 'something at the lens fills');
    most('middle', 0.12, 'something close in the middle fills');
    most('wall', 0.42, 'a bare wall fills');
    // A crown is taken for solid here, while a camera looks through it.
    most('hidden', 0.6, 'plants hide');
    if (!room && why.home! < 0.06) faults.push(`the home fills ${Math.round(why.home! * 100)} percent`);
    return { faults, why };
  }

  private inspectAloft(shot: Shot, aspect: number): { faults: string[]; why: Record<string, number> } {
    const why = this.judgeAloft(shot, aspect), [left, top, right, bottom] = this.frameOf(shot, aspect), faults: string[] = [];
    if (shot.pitch! < 28 || shot.pitch! > 42) faults.push(`looks down by ${shot.pitch} degrees`);
    if (Math.min(left, top) < 0.02 || Math.max(right, bottom) > 0.98) faults.push('the home is cut off');
    if (Math.max(right - left, bottom - top) < 0.4) faults.push('the home is small');
    if (why.hidden! > 0.3) faults.push(`plants or neighbors hide ${Math.round(why.hidden! * 100)} percent`);
    return { faults, why };
  }

  /** Metres the roof rises when the floors part. */
  get raised(): number { return liftsOf(this.plan.storeys).at(-1)! * APART + ROOF_APART; }

  /** Where the home is in a picture: its left, top, right and lower end as shares of width and height. `raised`: by how much its roof is lifted. */
  frameOf(shot: Shot, aspect: number, raised = 0): [number, number, number, number] {
    const at = projector(shot, aspect), points = this.roofs.flatMap(([x, y, z]) => [at([x, this.site.box.min[1], z]), at([x, y + raised, z])]), across = points.map(([x]) => x), down = points.map(([, y]) => y);
    return [Math.min(...across), Math.min(...down), Math.max(...across), Math.max(...down)];
  }

  /** The outline of the closed home in a picture from above. */
  shapeOf(shot: Shot, aspect: number): Shape {
    const at = projector(shot, aspect), { storeys } = this.plan, corners = (s: Storey, y: number): Vec3[] => s.outline.flatMap(({ x, z, w, d }): Vec3[] => [[x, y, z], [x + w, y, z], [x, y, z + d], [x + w, y, z + d]]);
    const lowest = storeys[0]!, floor = corners(lowest, lowest.floor), base = floor.map(at), foot = around(base).under;
    const ends = ({ roofs = [] }: Storey): Vec3[] => roofs.flatMap(({ x0, z0, x1, z1, low, high }) => [low, high].flatMap((y): Vec3[] => [[x0, y, z0], [x1, y, z0], [x0, y, z1], [x1, y, z1]])), eaves = storeys.flatMap(ends);
    const nearest = base.reduce((low, p, i) => (p[1] > base[low]![1] ? i : low), 0), [x, , z] = floor[nearest]!, highest = storeys.findLast((s) => corners(s, 0).some((c) => Math.hypot(c[0] - x, c[2] - z) < SAME_CORNER))!;
    const boxes = storeys.map((s) => [...corners(s, s.floor), ...corners(s, s.ceiling)]), ridge = ends(storeys.at(-1)!);
    const lifted = (points: readonly Vec3[], by: number): Vec3 => {
      const [closed, apart] = [0, by].map((rise) => {
        const seen = points.map(([px, py, pz]) => at([px, py + rise, pz])), middle = seen.reduce<Vec2>((sum, p) => [sum[0] + p[0] / seen.length, sum[1] + p[1] / seen.length], [0, 0]);
        return { middle, size: seen.reduce((sum, p) => sum + Math.hypot((p[0] - middle[0]) * aspect, p[1] - middle[1]), 0) };
      }) as [{ middle: Vec2; size: number }, { middle: Vec2; size: number }];
      return [apart.middle[0] - closed.middle[0], apart.middle[1] - closed.middle[1], apart.size / closed.size];
    };
    return {
      top: around([...(eaves.length > 0 ? eaves : this.roofs).map(at), ...base]).over, foot, wall: base[nearest]![1] - at([x, highest.ceiling, z])[1],
      storeys: boxes.map((points) => { const { over, under } = around(points.map(at)); return [...over, ...under.slice(1, -1).reverse()]; }),
      lifts: [...boxes.map((points, i) => lifted(points, liftsOf(this.plan.storeys)[i]! * APART)), lifted(ridge.length > 0 ? ridge : this.roofs, this.raised)],
    };
  }

  // ---- where to stand ----

  private indoors(aspect: number): Framing[] {
    const { plan, site: { space } } = this, worth = plan.rooms.map((r, i) => this.appeal(r, i)), most = Math.max(...worth), out: Framing[] = [];
    const chosen = plan.rooms.map((room, i) => ({ room, i })).filter(({ room, i }) => room.indoor && worth[i]! > most * 0.5).sort((a, b) => worth[b.i]! - worth[a.i]!).slice(0, 4);
    const tried = new Set<string>();
    for (const { room, i } of chosen) {
      const { min, max } = room.box, floor = min[1], step = Math.max(0.4, Math.sqrt((max[0] - min[0]) * (max[2] - min[2]) / 110)), spots: [number, number][] = [];
      for (let x = min[0] + 0.32; x <= max[0] - 0.3; x += step) for (let z = min[2] + 0.32; z <= max[2] - 0.3; z += step) spots.push([x, z]);
      // From the next room, with the door frame in the picture.
      for (const { rooms, center: [x, , z], normal } of plan.openings) for (const back of [0.45, 0.9, 1.5]) {
        const sign = rooms[0] === room.id ? 1 : rooms[1] === room.id ? -1 : 0;
        if (sign !== 0) spots.push([x + normal[0] * sign * back, z + normal[2] * sign * back]);
      }
      for (const [x, z] of spots) {
        const at = space.floorAt(x, z, floor, 0.35), key = `${Math.round(x * 5)},${Math.round(floor)},${Math.round(z * 5)}`;
        if (at === null || tried.has(key) || space.blocked(x, z, at, 0.24)) continue;
        const eye: Vec3 = [round(x, 2), round(at + EYE, 2), round(z, 2)];
        if (space.blocked(x, z, eye[1], 0.32, LENS) || !this.roomAt(eye)) continue;
        tried.add(key);
        const around = this.look(eye, { yaw: 0, half: Math.PI, low: -1.6, high: 1.5 }), bonus = worth[i]! / most - 1;
        for (const lens of aspect > 1 ? [24, 28, 35] : [24, 30]) for (let yaw = 0; yaw < 360; yaw += 7.5) for (const rise of [-0.22, 0]) {
          const shot = { eye, yaw, lens, rise }, why = this.judgeRoom(around, shot, aspect);
          if (why.score! > 0.6) out.push({ ...shot, hour: 0, room: room.name, score: why.score! + bonus, why });
        }
      }
    }
    return out;
  }

  private outdoors(aspect: number): Framing[] {
    const { site } = this, { min, max } = site.box, out: Framing[] = [], cx = (min[0] + max[0]) / 2, cz = (min[2] + max[2]) / 2, { top } = this, corners = [[min[0], min[2]], [max[0], min[2]], [min[0], max[2]], [max[0], max[2]]] as const;
    for (let turn = 0; turn < 360; turn += 7.5) for (const away of [4.5, 7, 10, 13.5, 17.5, 22, 27]) {
      const d = facing(turn * Math.PI / 180), wall = Math.min((max[0] - min[0]) / 2 / Math.max(1e-6, Math.abs(d[0])), (max[2] - min[2]) / 2 / Math.max(1e-6, Math.abs(d[2]))), x = cx - d[0] * (wall + away), z = cz - d[2] * (wall + away), land = site.ground(x, z);
      const floor = Math.max(land, site.space.floorBelow(x, z, land + 1.2) ?? -Infinity);
      if (site.air.indoors([x, floor + 1.7, z]) || site.space.blocked(x, z, floor + 1.7, 0.5, LENS) || this.wet(x, z)) continue;
      // From a visitor's eyes, or from as high as a photographer's stand goes, over the hedge.
      for (const high of [1.7, 2.35]) {
        const eye: Vec3 = [round(x, 2), round(floor + high, 2), round(z, 2)];
        if (overgrown(this.plants, eye) || this.enclosed(eye)) continue;
        const around = this.look(eye, { yaw: turn * Math.PI / 180, half: 1.05, low: -1, high: 1.7 }), depths = corners.map(([px, pz]) => Math.max(2, (px - x) * d[0] + (pz - z) * d[2])), steep = Math.max(...depths.map((depth) => (top - eye[1]) / depth));
        const posts = this.posts(eye, turn * Math.PI / 180);
        for (const lens of aspect > 1 ? [24, 28, 35] : [24, 30, 35]) for (const off of aspect > 1 ? [-9, 0, 9] : [-18, -9, 0, 9, 18]) {
          // The ridge stays a little under the edge of the picture, but never at the cost of the ground the home stands on.
          const tall = lensTan(lens, aspect), rise = round(clamp(Math.min(steep / tall - 0.78, 0.72 - high / Math.min(...depths) / tall), -0.1, 0.6), 2), shot = { eye, yaw: (turn + off + 360) % 360, lens, rise }, why = this.judgeHome(around, shot, aspect), wide = tall * aspect;
          for (const { side, far } of posts) { const u = -Math.tan(Math.atan(side) - off * Math.PI / 180) / wide; if (Math.abs(u) < 1.02) why.score! -= clamp(5 / far, 0.12, 0.6) * (Math.abs(u) < 0.7 ? 1.4 : 0.6); }
          if (why.score! > 0.4) out.push({ ...shot, hour: 0, room: null, score: why.score!, why });
        }
      }
    }
    return out;
  }

  /** From above and before the home, at two of its corners. */
  private aloft(aspect: number, fill: number, raised: number): Framing[] {
    const { ground } = this.plan, front = ground.kind === 'lot' ? { S: 0, W: -90, N: 180, E: 90 }[ground.street ?? 'S'] : 0, out: Framing[] = [];
    for (const turn of TURNS) for (const pitch of PITCHES) {
      const shot = this.fitted({ yaw: (front + turn + 360) % 360, pitch, lens: FAR_LENS }, aspect, fill, raised), why = this.judgeAloft(shot, aspect);
      out.push({ ...shot, hour: 0, room: null, score: why.score!, why });
    }
    return out;
  }

  /** Stands a camera that looks a certain way where the home fills its share of the picture, in the middle. */
  private fitted(way: { yaw: number; pitch: number; lens: number }, aspect: number, fill: number, raised: number): Shot {
    const { min, max } = this.site.box, { ahead, right, up } = axesOf(way), tall = lensTan(way.lens, aspect);
    let away = 60, eye: Vec3 = [(min[0] + max[0]) / 2 - ahead[0] * away, (min[1] + this.top) / 2 - ahead[1] * away, (min[2] + max[2]) / 2 - ahead[2] * away];
    for (let k = 0; k < 12; k++) {
      const [left, top, end, low] = this.frameOf({ ...way, eye, rise: 0 }, aspect, raised), across = (left + end - 1) * tall * aspect * away, down = (top + low - 1) * tall * away, farther = away * (Math.max(end - left, low - top) / fill - 1);
      eye = eye.map((v, i) => v + right[i]! * across - up[i]! * down - ahead[i]! * farther) as unknown as Vec3;
      away += farther;
    }
    return { eye: [round(eye[0], 2), round(eye[1], 2), round(eye[2], 2)], yaw: way.yaw, pitch: way.pitch, lens: way.lens, rise: 0 };
  }

  /** The best of many, with the hour that lights each one best, and none close to a better one. */
  private pick(all: Framing[], count: number): Framing[] {
    const best = this.apart(all.sort((a, b) => b.score - a.score), count * 5, 0.5, 13).map((f): Framing => {
      const light = HOURS.map(({ hour, sun }) => ({ hour, ...this.lit(f, sun, f.why.aspect!) })).sort((a, b) => b.score - a.score)[0]!;
      return { ...f, hour: light.hour, score: f.score + light.score, why: { ...f.why, sun: light.share } };
    });
    return this.apart(best.sort((a, b) => b.score - a.score), count, 1.3, 24);
  }

  private apart(sorted: readonly Framing[], count: number, metres: number, degrees: number): Framing[] {
    const out: Framing[] = [], from = new Map<string, number>(), { min, max } = this.site.box;
    // From several rooms, and from several sides of the home.
    const place = ({ room, eye: [x, , z] }: Framing): string => room ?? (z > max[2] ? 'S' : z < min[2] ? 'N' : x > max[0] ? 'E' : 'W');
    for (const f of sorted) {
      if (out.length >= count) break;
      const same = (g: Framing): boolean => Math.hypot(f.eye[0] - g.eye[0], f.eye[1] - g.eye[1], f.eye[2] - g.eye[2]) < metres * (f.room ? 1 : 3) && Math.abs(((f.yaw - g.yaw + 540) % 360) - 180) < degrees;
      if (out.some(same) || (!f.pitch && (from.get(place(f)) ?? 0) >= Math.ceil(count / 2))) continue;
      from.set(place(f), (from.get(place(f)) ?? 0) + 1);
      out.push(f);
    }
    return out;
  }

  /** How much a room has to show. */
  private appeal({ indoor, name, box: { min, max } }: PlanRoom, i: number): number {
    if (!indoor) return 0;
    const things = [...new Set((this.items.get(i) ?? []).map(({ item }) => item.type))].reduce((sum, type) => sum + Math.max(0, worthOf(type)), 0), area = (max[0] - min[0]) * (max[2] - min[2]);
    return (things + Math.min(area, 50) * 0.06 + (PROUD.test(name) ? 2.5 : 0)) * (HUMBLE.test(name) || things < 1 ? 0.15 : 1);
  }

  // ---- what makes a picture ----

  /** A picture of a room: furniture in the middle distance, a frame close by, depth, daylight; no bare walls, nothing cut in half. */
  private judgeRoom(p: Panorama, shot: Shot, aspect: number): Record<string, number> {
    const columns = aspect > 1 ? 26 : 16, rows = aspect > 1 ? 15 : 21, n = columns * rows, planes = new Map<number, number>(), seen = new Map<number, { n: number; u: number; far: number; edge: boolean }>();
    let close = 0, left = 0, right = 0, middle = 0, outside = 0, deep = 0, ceiling = 0, floor = 0;
    this.each(p, shot, aspect, columns, rows, (i, u, v) => {
      const far = p.far[i]!, what = p.what[i]!, item = p.item[i]!, plane = p.plane[i]!;
      if (far < 0.85) close++;
      if (far < 2) { if (u < -0.5) left++; else if (u > 0.5) right++; else if (v > -0.75) middle++; }
      if (p.glass[i] || what === SKY || what === LAND || what === YARD || what === PLANT) outside++;
      else if (far > 5.5) deep++;
      if (plane !== 0) planes.set(plane, (planes.get(plane) ?? 0) + 1);
      if (item < 0) { if (p.side[i] === 0 && what === ROOM) floor++; if (p.side[i] === 1) ceiling++; return; }
      const s = seen.get(item), edge = Math.abs(u) > 1 - 2.2 / columns;
      if (s) { s.n++; s.u += u; s.far += far; s.edge ||= edge; } else seen.set(item, { n: 1, u, far, edge });
    });
    close /= n; left /= n; right /= n; middle /= n; outside /= n; deep /= n; ceiling /= n; floor /= n;
    const wall = Math.max(0, ...planes.values()) / n;
    if (close > 0.1 || middle > 0.12 || wall > 0.45) return { score: -Infinity, close, middle, wall };
    let subject = 0, cut = 0, kinds = 0;
    const types = new Map<string, number>();
    for (const [index, { n: count, u, far, edge }] of seen) {
      const item = this.plan.items[index]!, worth = worthOf(item.type), share = count / n, big = Math.max(item.size[0], item.size[2]) > 1.1, away = far / count;
      const value = worth * Math.min(1, share / (big ? 0.05 : 0.018)) * band(0.9, 1.9, 6, 11, away) * (1 - 0.35 * (u / count) ** 2), before = types.get(item.type) ?? 0;
      // Four chairs of a kind are one thing to look at.
      types.set(item.type, Math.max(before, value) + Math.min(before, value) * 0.25);
      if (count >= 2) kinds++;
      if (edge && share > 0.012 && away > 1.9) { const whole = this.around(p, index), part = clamp(share / Math.max(whole, 1e-6), 0, 1); cut += Math.min(1, share / 0.05) * band(0.1, 0.3, 0.72, 0.92, part); }
    }
    for (const value of types.values()) subject += value;
    const frame = Math.max(band(0.015, 0.045, 0.13, 0.22, left), band(0.015, 0.045, 0.13, 0.22, right)), slant = Math.abs(((shot.yaw + 45) % 90) - 45), square = slant < 1 ? 0.12 : slant < 9 ? -0.12 : 0;
    const score = Math.min(subject, 4.2) * 0.75 + Math.min(kinds, 10) * 0.05 + frame * 0.5 + band(0.015, 0.07, 0.24, 0.42, outside) * 0.7 + Math.min(1, deep / 0.2) * 0.45 + square
      - Math.max(0, wall - 0.15) * 4 - Math.max(0, ceiling - 0.2) * 2.5 - Math.max(0, floor - 0.26) * 2 - cut * 0.8 - middle * 5 - Math.max(0, left + right - 0.24) * 3;
    return { score, subject: round(subject, 2), frame: round(frame, 2), outside: round(outside, 2), deep: round(deep, 2), wall: round(wall, 2), cut: round(cut, 2), aspect };
  }

  /** A picture of a home from outside: two of its sides in full, the sky over it, something growing at an edge, little road. */
  private judgeHome(p: Panorama, shot: Shot, aspect: number): Record<string, number> {
    const columns = aspect > 1 ? 30 : 18, rows = aspect > 1 ? 17 : 24, n = columns * rows, sides = [0, 0, 0, 0, 0, 0], { min, max } = this.site.box, tall = lensTan(shot.lens, aspect), wide = tall * aspect;
    const forward = facing(shot.yaw * Math.PI / 180), { top } = this, planes = new Map<number, number>();
    let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity, nearest = Infinity;
    for (let i = 0; i < 8; i++) {
      const x = (i & 1 ? max[0] : min[0]) - shot.eye[0], y = (i & 2 ? top : min[1]) - shot.eye[1], z = (i & 4 ? max[2] : min[2]) - shot.eye[2], depth = Math.max(0.8, x * forward[0] + z * forward[2]), u = (x * -forward[2] + z * forward[0]) / depth / wide, v = y / depth / tall - shot.rise;
      u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); nearest = Math.min(nearest, depth);
    }
    let home = 0, sky = 0, road = 0, hidden = 0, within = 0, left = 0, right = 0, glass = 0, water = 0, close = 0;
    this.each(p, shot, aspect, columns, rows, (i, u, v) => {
      const what = p.what[i]!, far = p.far[i]!, over = u > u0 && u < u1 && v > v0 && v < v1;
      if (over) within++;
      if (what === SKY) sky++;
      if (what === HOME || what === ROOM) { home++; sides[p.side[i]!]!++; if (p.glass[i]) glass++; const plane = p.plane[i]!; if (what === HOME && plane !== 0) planes.set(plane, (planes.get(plane) ?? 0) + 1); }
      if ((what === PLANT || what === YARD) && over && far < nearest) hidden++;
      if (p.paved[i] === 1) road++;
      if (p.paved[i] === 2) water++;
      if (far < 1.2) close++;
      if (far < 9 && what !== LAND && v > -0.6) { if (u < -0.55) left++; else if (u > 0.55) right++; }
    });
    home /= n; sky /= n; road /= n; hidden /= Math.max(1, within); left /= n; right /= n; glass /= n; water /= n; close /= n;
    if (home < 0.12 || close > 0.12 || hidden > 0.5) return { score: -Infinity, home, close, hidden };
    // A gable without windows says nothing.
    const plain = Math.max(0, ...planes.values()) / n * (1 - Math.min(1, glass / home / 0.12));
    const upright = [...sides.slice(2)].sort((a, b) => b - a), second = upright[1]! / Math.max(1, upright[0]!), framed = (Math.min(u1, 1) - Math.max(u0, -1)) / Math.max(0.01, u1 - u0), front = this.plan.ground.kind === 'lot' && this.plan.ground.street !== null ? this.fromStreet(shot.eye) : 0;
    const frame = Math.max(band(0.01, 0.03, 0.1, 0.18, left), band(0.01, 0.03, 0.1, 0.18, right)), whole = aspect > 1 ? (water > 0.03 ? 0.6 : 1.3) : 0.3;
    const score = band(0.15, 0.32, 0.55, 0.78, home) * 1.2 + Math.min(1, second / 0.4) * 0.45 + band(0.05, 0.14, 0.38, 0.6, sky) * 0.3 + frame * 0.45 + Math.min(1, glass / 0.05) * 0.3 + Math.min(1, water / 0.05) * 0.45 + front * 0.3
      - Math.max(0, -0.72 - v0) * 1.5 - (1 - framed) * whole - Math.max(0, v1 - 0.93) * (aspect > 1 ? 2.5 : 1.2) - Math.max(0, road - 0.1) * 2.2 - Math.max(0, hidden - 0.1) * 3 - Math.max(0, left + right - 0.22) * 3 - Math.max(0, plain - 0.08) * 4;
    return { score, home: round(home, 2), framed: round(framed, 2), sky: round(sky, 2), road: round(road, 2), hidden: round(hidden, 2), frame: round(frame, 2), water: round(water, 2), plain: round(plain, 2), aspect };
  }

  /** A picture of a home from above: nothing before it, little road around it. */
  private judgeAloft(shot: Shot, aspect: number): Record<string, number> {
    const columns = 40, rows = 25, n = columns * rows, { eye } = shot, [left, top, right, bottom] = this.frameOf(shot, aspect), tall = [...this.plants].filter((g) => g.y + g.ry - g.foot > 1.2);
    let home = 0, hidden = 0, road = 0, water = 0;
    for (let c = 0; c < columns; c++) for (let r = 0; r < rows; r++) {
      const x = (c + 0.5) / columns, y = (r + 0.5) / rows, d = this.ray(shot, x * 2 - 1, 1 - y * 2, aspect), hit = this.first(eye, d);
      if (!hit) continue;
      if (this.ofHome(hit.at)) {
        home++;
        if (tall.some((g) => { const t = crossing(g, eye, d); return t !== null && t < hit.t - 1; })) hidden++;
      } else if (this.solids.finish(hit.triangle) === 'asphalt') road++;
      else if (this.wet(hit.at[0], hit.at[2])) water++;
      // Not the land itself: beside a home with a cellar that lies high over its lowest floor.
      else if (x > left && x < right && y > top && y < bottom && hit.at[1] > Math.max(this.site.box.min[1], this.site.ground(hit.at[0], hit.at[2])) + 2.5) hidden++;
    }
    home /= n; road /= n; water /= n; hidden /= n * Math.max(0.05, home);
    const turn = Math.abs(((shot.yaw + 45) % 90) - 45), score = 2 - hidden * 5 - Math.max(0, road - 0.08) * 2 + Math.min(1, water / 0.08) * 0.35 + band(18, 30, 45, 60, turn) * 0.2 + band(28, 34, 38, 44, shot.pitch!) * 0.2;
    return { score, home: round(home, 2), hidden: round(hidden, 2), road: round(road, 2), water: round(water, 2), aspect };
  }

  /** What the sun does for a picture at one hour: a patch of it on the floor or the furniture of a room, and most of a home's face. */
  private lit(shot: Framing, sun: Vec3, aspect: number): { score: number; share: number } {
    const columns = aspect > 1 ? 18 : 11, rows = aspect > 1 ? 10 : 14;
    let bright = 0, all = 0;
    for (let c = 0; c < columns; c++) for (let r = 0; r < rows; r++) {
      const hit = this.first(shot.eye, this.ray(shot, (c + 0.5) / columns * 2 - 1, 1 - (r + 0.5) / rows * 2, aspect));
      if (!hit || (shot.room ? !hit.indoor : !this.ofHome(hit.at))) continue;
      all++;
      if (hit.normal[0] * sun[0] + hit.normal[1] * sun[1] + hit.normal[2] * sun[2] > 0.06 && this.sunny(hit.at.map((v, k) => v + hit.normal[k]! * 0.02) as unknown as Vec3, sun)) bright++;
    }
    const share = round(bright / Math.max(1, all), 2);
    return { share, score: shot.room ? band(0.005, 0.04, 0.2, 0.45, share) * 0.9 : band(0.1, 0.4, 0.8, 1.2, share) * 0.9 + (sun[1] < 0.34 ? 0.12 : 0) };
  }

  // ---- seeing ----

  /** The way to a place in a picture, -1 to 1 across and up. */
  private ray(shot: Shot, u: number, v: number, aspect: number): Vec3 {
    const tall = lensTan(shot.lens, aspect), { ahead, right, up } = axesOf(shot), x = u * tall * aspect, y = (v + shot.rise) * tall, l = Math.hypot(1, x, y);
    return [(ahead[0] + right[0] * x + up[0] * y) / l, (ahead[1] + right[1] * x + up[1] * y) / l, (ahead[2] + right[2] * x + up[2] * y) / l];
  }

  /** Calls `visit` for every sample of a picture with its place in the panorama and in the picture, -1 to 1 across and up. */
  private each(p: Panorama, { yaw, lens, rise }: Shot, aspect: number, columns: number, rows: number, visit: (i: number, u: number, v: number) => void): void {
    const tall = lensTan(lens, aspect), wide = tall * aspect;
    for (let c = 0; c < columns; c++) {
      const u = (c + 0.5) / columns * 2 - 1, side = u * wide, heading = yaw * Math.PI / 180 - Math.atan(side), stretch = Math.hypot(1, side);
      let column = Math.round((heading - p.yaw) / p.turn);
      if (p.columns * p.turn > 6.2) column = ((column % p.columns) + p.columns) % p.columns; else column = clamp(column + (p.columns >> 1), 0, p.columns - 1);
      for (let r = 0; r < rows; r++) {
        const v = 1 - (r + 0.5) / rows * 2, row = clamp(Math.round(((v + rise) * tall / stretch - p.low) / p.step), 0, p.rows - 1);
        visit(column * p.rows + row, u, v);
      }
    }
  }

  /** The share of the whole view around that a piece takes, in samples of a picture of the usual size. */
  private around(p: Panorama, item: number): number {
    let n = 0;
    for (let i = 0; i < p.item.length; i++) if (p.item[i] === item) n++;
    return n * p.turn * p.step / (2 * 0.42 * 2 * 0.75) * 0.8;
  }

  private look(eye: Vec3, { yaw, half, low, high }: { yaw: number; half: number; low: number; high: number }): Panorama {
    const all = half > 3, turn = all ? Math.PI / 60 : Math.PI / 100, columns = all ? 120 : 2 * Math.round(half / turn) + 1, step = all ? 0.1 : 0.07, rows = Math.round((high - low) / step) + 1, n = columns * rows;
    const p: Panorama = { eye, yaw, turn, columns, low, step, rows, far: new Float32Array(n), what: new Uint8Array(n), glass: new Uint8Array(n), item: new Int16Array(n).fill(-1), plane: new Int32Array(n), side: new Uint8Array(n), paved: new Uint8Array(n) };
    for (let c = 0; c < columns; c++) {
      const heading = yaw + (all ? c : c - (columns >> 1)) * turn, d = facing(heading);
      for (let r = 0; r < rows; r++) {
        const m = low + r * step, l = Math.hypot(1, m), i = c * rows + r, ray: Vec3 = [d[0] / l, m / l, d[2] / l], hit = this.first(eye, ray), slope = this.site.space.relief?.meets(eye, ray, Math.min(300, hit?.t ?? Infinity)) ?? Infinity;
        if (slope < (hit?.t ?? Infinity)) { p.far[i] = slope; p.what[i] = LAND; if (this.wet(eye[0] + ray[0] * slope, eye[2] + ray[2] * slope)) p.paved[i] = 2; continue; }
        if (!hit) {
          const down = m < -0.01 ? (eye[1] - this.site.ground(eye[0] + d[0] * 12, eye[2] + d[2] * 12)) / -m : Infinity;
          p.far[i] = down < 300 ? down * l : 1000; p.what[i] = down < 300 ? LAND : SKY;
          if (down < 60 && this.wet(eye[0] + d[0] * down, eye[2] + d[2] * down)) p.paved[i] = 2;
          continue;
        }
        const { at, normal, triangle } = hit, [x, y, z] = normal, finish = this.solids.finish(triangle), kind = this.solids.kind(triangle);
        p.far[i] = hit.t; p.glass[i] = hit.glass ? 1 : 0;
        p.what[i] = hit.indoor ? ROOM : this.ofHome(at) ? HOME : YARD;
        p.side[i] = y > 0.7 ? 0 : y < -0.7 ? 1 : Math.abs(z) > Math.abs(x) ? (z < 0 ? 2 : 4) : x > 0 ? 3 : 5;
        p.paved[i] = finish === 'asphalt' ? 1 : this.wet(at[0], at[2]) && y > 0.7 ? 2 : 0;
        if (hit.indoor) p.item[i] = this.itemAt(at, this.solids.zone[triangle]!);
        // Curtains, pictures and the like break a wall up; so does the grid of a window.
        if (p.item[i] === -1 && kind === 'surface' && Math.abs(y) < 0.1) p.plane[i] = 1 + Math.round((Math.atan2(z, x) + 4) * 20) * 65536 + (Math.round((at[0] * x + at[2] * z) * 12) & 0xffff);
      }
    }
    this.grow(p, all ? 25 : 200);
    return p;
  }

  /** Lamp posts, signs and the like between the camera and the home: too thin for the panorama, but not for a picture. Tangents left of the middle, with their distance. */
  private posts(eye: Vec3, yaw: number): { side: number; far: number }[] {
    const out: { side: number; far: number }[] = [], step = 0.0045, slopes = [0.16, 0.34];
    for (const m of slopes) {
      let from = 0, near = 0;
      for (let i = -230; i <= 230; i++) {
        const d = facing(yaw + i * step), l = Math.hypot(1, m), hit = this.first(eye, [d[0] / l, m / l, d[2] / l]), far = hit && !this.ofHome(hit.at) ? hit.t : Infinity;
        if (near > 0 && Math.abs(far - near) > 0.4) {
          const side = Math.tan((from + i - 1) / 2 * step);
          if ((i - from) * step * near < 0.5 && !out.some((p) => Math.abs(p.side - side) < 0.02)) out.push({ side, far: near });
          near = 0;
        }
        if (near === 0 && far < 40) { near = far; from = i; }
      }
    }
    return out;
  }

  /** Lays the plants over a panorama; they are too many for rays. */
  private grow(p: Panorama, reach: number): void {
    const [ex, ey, ez] = p.eye, all = p.columns * p.turn > 6.2, put = (heading: number, row: number, far: number): void => {
      let c = Math.round((heading - p.yaw) / p.turn);
      if (all) c = ((c % p.columns) + p.columns) % p.columns; else { c = ((c + (p.columns >> 1)) % 200 + 200) % 200; if (c >= p.columns) return; }
      const i = c * p.rows + row;
      if (row < 0 || row >= p.rows || far >= p.far[i]! || (all && p.what[i] !== SKY && p.what[i] !== LAND)) return;
      p.far[i] = far; p.what[i] = PLANT; p.item[i] = -1; p.plane[i] = 0; p.paved[i] = 0;
    };
    for (const g of this.plants) {
      const dx = g.x - ex, dz = g.z - ez, run = Math.hypot(dx, dz);
      if (run > reach) continue;
      if (run < g.rx * 1.1) {
        // Under its crown: every ray for itself.
        for (let c = 0; c < p.columns; c++) for (let row = 0; row < p.rows; row++) {
          const turn = p.yaw + (all ? c : c - (p.columns >> 1)) * p.turn, m = p.low + row * p.step, d = facing(turn), far = crossing(g, p.eye, [d[0], m, d[2]]);
          if (far !== null) put(turn, row, far * Math.hypot(1, m));
        }
        if (g.tree) for (let row = 0; row < p.rows; row++) put(Math.atan2(-dx, -dz), row, run - g.trunk);
        continue;
      }
      const heading = Math.atan2(-dx, -dz), spread = Math.asin(Math.min(1, g.rx / run)), across = Math.max(1, Math.round(spread / p.turn));
      for (let c = -across; c <= across; c++) {
        const part = Math.min(1, Math.abs(c) / across), up = g.ry * Math.sqrt(1 - part * part), far = Math.max(0.3, run - g.rx * Math.sqrt(1 - part * part)), from = Math.round(((g.y - up - ey) / run - p.low) / p.step), to = Math.round(((g.y + up - ey) / run - p.low) / p.step);
        for (let row = from; row <= to; row++) put(heading + c * p.turn, row, far);
      }
      if (g.tree) for (let row = Math.round(((g.foot - ey) / run - p.low) / p.step), to = Math.round(((g.y - ey) / run - p.low) / p.step); row <= to; row++) put(heading, row, run - g.trunk);
    }
  }

  /** The first surface that is not a window. */
  private first(from: Vec3, d: Vec3): { t: number; triangle: number; at: Vec3; normal: Vec3; glass: boolean; indoor: boolean } | null {
    let glass = false;
    for (const hit of this.solids.cast(from, d, 400)) {
      const kind = this.solids.kind(hit.triangle);
      if (CLEAR.has(kind)) { glass = true; continue; }
      if (!hit.front && !TWO_SIDED.has(kind)) continue;
      return { t: hit.t, triangle: hit.triangle, at: [from[0] + d[0] * hit.t, from[1] + d[1] * hit.t, from[2] + d[2] * hit.t], normal: this.normalOf(hit.triangle, d), glass, indoor: this.plan.rooms[this.solids.zone[hit.triangle]!]?.indoor === true };
    }
    return null;
  }

  private normalOf(triangle: number, d: Vec3): Vec3 {
    const [x, y, z] = this.solids.normal(triangle), way = x * d[0] + y * d[1] + z * d[2] > 0 ? -1 : 1;
    return [x * way, y * way, z * way];
  }

  private sunny(at: Vec3, sun: Vec3): boolean {
    for (const hit of this.solids.cast(at, sun, 120)) if (!CLEAR.has(this.solids.kind(hit.triangle))) return false;
    return !this.plants.some((g) => g.tree && crossing(g, at, sun) !== null);
  }

  private itemAt([x, y, z]: Vec3, zone: number): number {
    for (const { item: { at, size }, index, c, s } of this.items.get(zone) ?? []) {
      const dx = x - at[0], dz = z - at[2], dy = y - at[1];
      if (dy > -0.04 && dy < size[1] + 0.06 && Math.abs(dx * c - dz * s) < size[0] / 2 + 0.04 && Math.abs(dx * s + dz * c) < size[2] / 2 + 0.04) return index;
    }
    return -1;
  }

  private roomAt([x, y, z]: Vec3): PlanRoom | null {
    return this.plan.rooms.find(({ indoor, box: { min, max } }) => indoor && x > min[0] && x < max[0] && y > min[1] && y < max[1] + 0.3 && z > min[2] && z < max[2]) ?? null;
  }

  private ofHome([x, y, z]: Vec3): boolean {
    const { min, max } = this.site.box;
    return x > min[0] - 1.6 && x < max[0] + 1.6 && z > min[2] - 1.6 && z < max[2] + 1.6 && y > min[1] - 0.6;
  }

  private wet(x: number, z: number): boolean { return this.plan.waters.some(({ outline }) => holds(outline, x, z)); }
  /** The surface of open water beside the home, where one looks from a boat; elsewhere under everything. */
  private lake(x: number, z: number): number {
    const { ground } = this.plan;
    return Math.max(-Infinity, ...(ground.kind === 'lot' ? ground.cuts : []).flatMap(({ water, outline }) => (water && holds(outline, x, z) ? [water.level] : [])));
  }

  /** Inside a neighbor's house, a wall or a parked car: most of what is around shows its back. */
  private enclosed(eye: Vec3): boolean {
    const directions: Vec3[] = [[0, 1, 0], [0.7, 0.7, 0], [-0.7, 0.7, 0], [0, 0.7, 0.7], [0, 0.7, -0.7], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]];
    return directions.filter((d) => { const hit = this.solids.cast(eye, d, 40)[0]; return hit !== undefined && !hit.front; }).length > 3;
  }

  /** 1 for a camera in front of the home, seen from its street. */
  private fromStreet([x, , z]: Vec3): number {
    const { ground } = this.plan, { min, max } = this.site.box;
    if (ground.kind !== 'lot') return 0;
    return ground.street === 'S' ? (z > max[2] ? 1 : 0) : ground.street === 'N' ? (z < min[2] ? 1 : 0) : ground.street === 'E' ? (x > max[0] ? 1 : 0) : x < min[0] ? 1 : 0;
  }
}
