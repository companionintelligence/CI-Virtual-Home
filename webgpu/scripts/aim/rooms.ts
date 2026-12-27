import type { Lens } from '../../src/navigation/framing';
import { turnTo, viewTan } from '../../src/navigation/pose';
import type { Site } from '../../src/navigation/Site';
import { subjectsOf } from '../../src/navigation/subject';
import { EYE } from '../../src/navigation/visitor';
import { crossing, growthOf, overgrown, type Growth } from '../../src/scene/foliage/crowns';
import type { Aabb, Vec3 } from '../../src/scene/geometry/MeshBuilder';
import type { HomePlan, Landing, PlanRoom } from '../../src/scene/plan';
import { SETUP } from '../../src/scene/portals';
import type { Tracer } from '../light/tracer';
import { shapesOf } from './shapes';

/** Directions all around that a place is looked at in, and the rows of them: the lowest and the highest as tangents, and the step. */
const WAYS = 144, TURN = 2 * Math.PI / WAYS, LOW = -1.5, HIGH = 1, ROW = 0.07, ROWS = Math.round((HIGH - LOW) / ROW);
/** As far as anything matters. */
const FAR = 14;
/** How far down one looks: not at all, a little, and to the feet of what is close by; in a small room further still. */
const TILTS = [0, 0.11, 0.22], DEEP = [...TILTS, 0.3];
/** Rooms of fewer square metres, or narrower than this, are also looked into from outside: from this many metres before them, at a cost and one more for each metre. */
const SMALL = 9, NARROW = 2.3, BEFORE = 1.9, STEPS_OUT = 0.3, FURTHER = 0.2;
/** Metres before the eyes in which nothing may take more than a sliver of the picture, and that share. */
const CLOSE = 0.9, SLIVER = 0.025;
/** Metres around the eyes that have to be free of everything. */
const ROOM = 0.32;

/** What a ray has met. Things of a room count from `THINGS` on. */
const NOTHING = 0, OUTSIDE = 1, FLOOR = 2, CEILING = 3, WALL = 4, STAIR = 5, DOOR = 6, LEAVES = 7, UNDER = 8, THINGS = 9;

/** The two shapes of window that a place is chosen for: one that lies and one that stands. */
export const SHAPES = { wide: 1.78, tall: 0.5 } as const;
/** How much wider a window may be than the one a place is chosen for, before what stands at the sides comes into the picture. */
const WIDER = 1.1;
export const lensFor = (aspect: number): Lens => ({ tan: viewTan(aspect, 0.6, 0.44), aspect, x: 0, y: 0, wide: 1, high: 1 });

/** Things that are no more than their background: they neither draw the eye nor may be cut off. */
const PLAIN = /rug|mat$|curtain|blind|baseboard|vent|switch|socket/;
/** Things that turn a blank back or side to those who stand behind them. */
const FACED = /television|\btv\b|(^|-)tv|monitor|wardrobe|armoire|fridge|bookcase|bookshelf|shelf|cabinet|pantry|sofa|sectional|loveseat|mirror|dresser|hutch|sideboard|buffet|vanity|range$|oven|washing-machine|dryer|fireplace|piano/;

/** What a room is looked at for, by its name: the best first, and each one after it worth a little less. */
const HERO: readonly (readonly [RegExp, readonly RegExp[]])[] = [
  [/bath|ensuite|\bspa\b|shower/i, [/tub$/, /shower/, /vanity|pedestal-sink/]], [/powder|\bwc\b|toilet|washroom|restroom/i, [/sink|vanity/, /toilet/]], [/kitchen/i, [/island|breakfast-bar|^range$/, /sink-run/]],
  [/fireside|hearth/i, [/fireplace|stove/, /loveseat|sofa|armchair/]], [/living|lounge|family room|salon|\bden\b|sitting|parlou?r/i, [/sofa|sectional|loveseat/, /fireplace/]], [/dining|breakfast/i, [/(dining|trestle|farmhouse|glass|round)-(dining-)?table/]],
  [/study|office|desk|library|booth|studio|proof/i, [/desk$|drafting/, /conference-chair/]], [/bed|suite|nursery|kids room|guest/i, [/(^|-)bed$|crib/]], [/laundry|utility/i, [/washing-machine|dryer/, /basket|hamper/]],
  [/closet|dressing|wardrobe|cloak/i, [/wardrobe|armoire|tall-cabinet|garment|clothes|drawers/, /shoe-rack|coat-rack|shel(f|v)|cube-storage|hooks|toy-box/]], [/pantry|larder|stock|store|comms|server|cellar/i, [/shelving|shelf|rack|server/, /tall-cabinet|fridge/]],
  [/mud ?room|entry|foyer|lobby|hall|landing|passage|gallery/i, [/bench|coat-rack|console/, /cube-storage|sideboard|chest|side-table|gallery-wall/]], [/garage|carport|workshop/i, [/^car$|drawer-bench|cargo-bike/, /workbench/]],
  [/window|\bbay\b|nook|prow|alcove|reading|seat/i, [/bench|cushion-set|armchair|lounge-chair|glider|daybed|loveseat/]], [/play/i, [/toy|kids-table|rocking|play/]], [/waiting|reception/i, [/sofa|loveseat|reception-desk/]], [/huddle|meeting|conference/i, [/table$/]], [/terrace|deck|balcony/i, [/chaise|lounger/]],
];
/** What a hero is worth beside the one before it. */
const LESSER = 0.8;
/** Shades that take a picture when they hang or stand near, and boards that show nothing from behind. */
const SHADES = /lamp|mirror/, BACKS = /easel|board|flip|screen|headboard|(^|-)bed$/;

interface Thing { type: string; at: Vec3; size: Vec3; s: number; c: number; /** Whether it stands in the room itself. */ own: boolean; plain: boolean; faced: boolean; /** How much it is worth, as the large things of the room are. */ worth: number; main: boolean }
/** All that is seen from a place, by direction. */
interface Around { eye: Vec3; /** What each ray met, how far off, and whether that lies in the room. */ met: Uint8Array; far: Float32Array; own: Uint8Array }

/** What a room is like: how much a flight of stairs adds to its picture, whether it holds nothing worth a look, whether one looks into it from outside, and how well the way one looks goes along it. */
interface Kind { climbs: number; bare: boolean; out: boolean; along: number }

/** What speaks for and against a picture. */
export interface Judged {
  total: number; /** Shares of the picture. */ near: number; /** Nearer than anything may be. */ close: number; blank: number; /** Walls, floor and ceiling together. */ empty: number; /** The underside of stairs. */ under: number; outside: number; elsewhere: number; leafy: number; stair: number; door: number; along: number; /** How well the things of the room show, how much of them is cut off, and how well its main thing does. */ things: number; cut: number; main: number;
  /** Shares of the width: posts in the middle, the ends of walls and doors at the sides, and the widest stretch of bare wall. */ split: number; edge: number; bare: number; /** Metres one sees. */ deep: number; /** Screens seen from the side. */ aside: number; /** Things of which hardly more than an end is in the picture, large ones seen from behind, and how many kinds of things there are to see. */ ends: number; backs: number; kinds: number;
}

export class RoomPicker {
  private readonly shapes: Tracer;
  private readonly growth: readonly Growth[];
  private readonly inside: readonly Aabb[];

  constructor(private readonly plan: HomePlan, private readonly site: Site) {
    this.shapes = shapesOf(plan, SETUP); this.growth = growthOf(plan.plants, site.ground);
    this.inside = plan.rooms.filter((r) => r.indoor).map((r) => r.box);
  }

  /** Where to stand in a room, for a window of some shape: in the room itself, in the way into a small one, between its walls where there is no more room than that, or where a flight of stairs or the like fills it, right in front of it. */
  pick(room: PlanRoom, lens: Lens): { landing: Landing; judged: Judged } | null {
    const { min, max } = room.box, w = max[0] - min[0], d = max[2] - min[2], small = w * d < SMALL || Math.min(w, d) < NARROW;
    return this.search(room, lens, small ? BEFORE : -0.04, true) ?? this.search(room, lens, -0.04, false) ?? this.search(room, lens, -0.04, false, true) ?? this.search(room, lens, 1.8, false);
  }

  private search(room: PlanRoom, lens: Lens, beyond: number, alone: boolean, tight = false): { landing: Landing; judged: Judged } | null {
    const { min: least, max: most } = room.box, min: Vec3 = [least[0] - beyond, least[1], least[2] - beyond], max: Vec3 = [most[0] + beyond, most[1], most[2] + beyond], small = alone && beyond > 0;
    const { grid } = this.site.space, see = this.see(room), step = Math.min(small ? 0.42 : Infinity, Math.max(0.24, Math.sqrt((max[0] - min[0]) * (max[2] - min[2]) / 70))), tried = new Set<string>(), tilts = small ? DEEP : TILTS;
    type Spot = { eye: Vec3; yaw: number; tilt: number; judged: Judged };
    const at = (x: number, z: number, reach: number): Spot[] => {
      // The room next door may lie a step higher or lower.
      const p = grid.nearest([x, min[1], z], reach) ?? (small ? grid.nearest([x, min[1] + 0.12, z], reach) ?? grid.nearest([x, min[1] - 0.12, z], reach) : null), key = p?.map((v) => v.toFixed(2)).join() ?? '';
      if (!p || tried.has(key) || p[0] < min[0] || p[0] > max[0] || p[2] < min[2] || p[2] > max[2]) return [];
      tried.add(key);
      const eye: Vec3 = [p[0], p[1] + EYE, p[2]], feet = this.site.footing(eye), here = this.site.roomAt(eye), out = Math.hypot(Math.max(least[0] - p[0], 0, p[0] - most[0]), Math.max(least[2] - p[2], 0, p[2] - most[2]));
      // A visitor is not put where furniture would shut them in, nor into a smaller room inside this one, nor for a look into this one onto another floor or to other people.
      if (!feet || Math.hypot(feet[0] - p[0], feet[2] - p[2]) > 0.1 || (alone && here?.id !== room.id && !(small && out > 0 && here && here.whose === room.whose && Math.abs(p[1] - least[1]) < 0.35)) || (!tight && this.hemmed(eye)) || overgrown(this.growth, eye) || (here?.id !== room.id && !this.looksInto(room, eye))) return [];
      const judge = see(eye), away = small && here?.id !== room.id ? STEPS_OUT + FURTHER * out : 0;
      let best: Spot | null = null;
      for (let k = 0; k < WAYS / 2; k++) for (const tilt of tilts) { const yaw = turnTo(0, k * 2 * TURN), judged = judge(yaw, tilt, lens); judged.total -= away; if (!best || judged.total > best.judged.total) best = { eye, yaw, tilt, judged }; }
      return best ? [best] : [];
    };
    const spots: Spot[] = [], best = (n: number): Spot[] => spots.sort((a, b) => b.judged.total - a.judged.total).slice(0, n);
    for (let x = min[0] + step / 2; x < max[0]; x += step) for (let z = min[2] + step / 2; z < max[2]; z += step) spots.push(...at(x, z, step * 0.6));
    for (let by = step / 2; by > 0.1; by /= 2) spots.push(...best(5).flatMap(({ eye: [x, , z] }) => [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]].flatMap(([i, k]) => at(x + i! * by, z + k! * by, by * 0.7))));
    const [top] = best(1);
    return top ? { landing: [top.eye[0], top.eye[2], top.yaw, -top.tilt], judged: top.judged } : null;
  }

  /** Judges one view of a room. */
  judge(room: PlanRoom, eye: Vec3, yaw: number, tilt: number, lens: Lens): Judged { return this.see(room)(eye)(yaw, tilt, lens); }

  /** From next door one looks through an opening: if a wall is between, one would see that wall and take it for the room. */
  private looksInto({ box: { min, max } }: PlanRoom, eye: Vec3): boolean {
    let free = 0;
    for (const u of [0.15, 0.5, 0.85]) for (const v of [0.15, 0.5, 0.85]) for (const y of [0.5, 1.1]) {
      const way = [min[0] + (max[0] - min[0]) * u - eye[0], min[1] + y - eye[1], min[2] + (max[2] - min[2]) * v - eye[2]] as const, d = Math.hypot(...way);
      if (!this.shapes.nearest(...eye, way[0] / d, way[1] / d, way[2] / d, d, 0)) free++;
    }
    return free >= 2;
  }

  /** Something is right before the eyes, or right behind the head. */
  private hemmed(eye: Vec3): boolean {
    for (let i = 0; i < 20; i++) { const up = 0.7 * (1 - (2 * i + 1) / 20), r = Math.sqrt(1 - up * up), a = i * 2.39996; if (this.shapes.nearest(...eye, Math.cos(a) * r, up, Math.sin(a) * r, ROOM, 0)) return true; }
    return false;
  }

  /** What has been seen in the room looked at last, by place: windows of all shapes are chosen from the same places. */
  private memory: { room: string; see: (eye: Vec3) => (yaw: number, tilt: number, lens: Lens) => Judged } | null = null;
  private see(room: PlanRoom): (eye: Vec3) => (yaw: number, tilt: number, lens: Lens) => Judged {
    if (this.memory?.room === room.id) return this.memory.see;
    const known = new Map<string, (yaw: number, tilt: number, lens: Lens) => Judged>(), look = this.looks(room), see = (eye: Vec3) => { const key = eye.map((v) => v.toFixed(3)).join(); let judge = known.get(key); if (!judge) known.set(key, judge = look(eye)); return judge; };
    this.memory = { room: room.id, see };
    return see;
  }

  private looks(room: PlanRoom): (eye: Vec3) => (yaw: number, tilt: number, lens: Lens) => Judged {
    const { plan, shapes, inside } = this, { min, max } = room.box, subjects = subjectsOf(room.box, room.name, plan.items), about = HERO.filter(([name]) => name.test(room.name)).map(([, kinds]) => kinds);
    const [wide, long] = [max[0] - min[0], max[2] - min[2]], oblong = Math.min(1.4, Math.max(wide, long) / Math.max(0.5, Math.min(wide, long)) - 1.2);
    /** The way along a room that is longer than wide, how much longer it is, and how far it goes on from a place. */
    const along = oblong > 0 ? { x: wide > long, much: oblong, ahead: (eye: Vec3, dx: number, dz: number): number => (wide > long ? dx > 0 ? max[0] - eye[0] : eye[0] - min[0] : dz > 0 ? max[2] - eye[2] : eye[2] - min[2]) / Math.max(wide, long) } : null;
    const near = plan.items.filter(({ at: [x, y, z], size: [w, h, d] }) => { const r = Math.max(w, d) / 2 + 6; return x > min[0] - r && x < max[0] + r && z > min[2] - r && z < max[2] + r && y + h > min[1] - 0.5 && y < max[1] + 0.5; });
    const lies = ([x, y, z]: Vec3, slack: number): boolean => x > min[0] - slack && x < max[0] + slack && z > min[2] - slack && z < max[2] + slack && y > min[1] - 0.4 && y < max[1] + 0.3;
    const here = near.filter(({ at, size: [, h] }) => h > 0.15 && lies([at[0], at[1] + 0.1, at[2]], 0.12)), ranks = about.map((kinds) => kinds.filter((kind) => here.some(({ type }) => kind.test(type)))), named = ranks.some((kinds) => kinds.length > 0);
    const rank = (type: string): number => Math.max(0, ...ranks.map((kinds) => { const i = kinds.findIndex((kind) => kind.test(type)); return i < 0 ? 0 : LESSER ** i; }));
    const things = near.map(({ type, at, size, turn }): Thing => {
      const hero = rank(type), subject = subjects.find((s) => Math.hypot(s.at[0] - at[0], s.at[1] - at[1], s.at[2] - at[2]) < 0.01), a = turn * Math.PI / 180, own = lies([at[0], at[1] + 0.1, at[2]], 0.12), plain = PLAIN.test(type);
      return { type, at, size, s: Math.sin(a), c: Math.cos(a), own, plain, faced: FACED.test(type), worth: plain || !own ? 0 : hero > 0 ? hero : subject ? (!named && subject === subjects[0] ? 1 : 0.6) : Math.min(0.5, 0.12 + Math.sqrt(size[0] * size[1] + size[2] * size[1] + size[0] * size[2]) * 0.22), main: own && !plain && (hero > 0 || (!named && subject === subjects[0] && subject !== undefined)) };
    }).slice(0, 246);
    /** The least box first: what stands on a table is not the table. */
    const order = things.map((_, i) => i).sort((a, b) => things[a]!.size.reduce((p, q) => p * q, 1) - things[b]!.size.reduce((p, q) => p * q, 1));
    const cells = new Map<number, number[]>(), cell = (x: number, z: number): number => Math.floor(x * 2) * 4096 + Math.floor(z * 2);
    for (const i of order) { const { at: [x, , z], size: [w, , d] } = things[i]!, r = Math.hypot(w, d) / 2 + 0.1; for (let u = Math.floor((x - r) * 2); u <= Math.floor((x + r) * 2); u++) for (let v = Math.floor((z - r) * 2); v <= Math.floor((z + r) * 2); v++) { const key = u * 4096 + v, list = cells.get(key); if (list) list.push(i); else cells.set(key, [i]); } }
    const thingAt = (x: number, y: number, z: number): number => cells.get(cell(x, z))?.find((i) => {
      const { at, size: [w, h, d], s, c } = things[i]!, dx = x - at[0], dz = z - at[2];
      return y > at[1] - 0.02 && y < at[1] + h + 0.04 && Math.abs(dx * c - dz * s) < w / 2 + 0.04 && Math.abs(dx * s + dz * c) < d / 2 + 0.04;
    }) ?? -1;
    const stairs = plan.walkable.filter((f) => f.rise), leaves = plan.leaves ?? [], plants = this.growth.filter((g) => g.x > min[0] - 5 && g.x < max[0] + 5 && g.z > min[2] - 5 && g.z < max[2] + 5 && g.y + g.ry > min[1] && g.y - g.ry < max[1]);
    const what = (x: number, y: number, z: number, up: number, [dx, dy, dz]: Vec3): number => {
      const thing = thingAt(x, y, z);
      if (thing >= 0) return THINGS + thing;
      if (!inside.some((b) => x > b.min[0] - 0.25 && x < b.max[0] + 0.25 && z > b.min[2] - 0.25 && z < b.max[2] + 0.25 && y > b.min[1] - 0.3 && y < b.max[1] + 0.3)) return OUTSIDE;
      if (leaves.some(({ from, to, y: foot, high }) => { const dx = to[0] - from[0], dz = to[1] - from[1], long = Math.hypot(dx, dz) || 1, along = ((x - from[0]) * dx + (z - from[1]) * dz) / long, aside = Math.abs((x - from[0]) * dz - (z - from[1]) * dx) / long; return y > foot - 0.05 && y < foot + high + 0.05 && along > -0.05 && along < long + 0.05 && aside < 0.07; })) return DOOR;
      let stair = 0;
      for (const { rect: r, rise, y: y0 } of stairs) {
        const { axis, y1 } = rise!, share = axis === 'x' ? (x - r.x) / r.w : (z - r.z) / r.d, tread = y0 + (y1 - y0) * share;
        if (x < r.x - 0.1 || x > r.x + r.w + 0.1 || z < r.z - 0.1 || z > r.z + r.d + 0.1 || y > tread + 1.15 || y < Math.min(y0, y1) + 0.02 || y < tread - 0.6) continue;
        // Whoever looks down a flight, and not from above, sees the backs of its treads.
        stair = y < tread + 0.2 && dy > -0.3 && (axis === 'x' ? dx : dz) * Math.sign(y1 - y0) < -0.12 ? UNDER : STAIR;
        break;
      }
      if (stair) return stair;
      return up > 0.7 ? FLOOR : up < -0.7 ? CEILING : WALL;
    };
    return (eye) => {
      const around: Around = { eye, met: new Uint8Array(WAYS * ROWS), far: new Float32Array(WAYS * ROWS).fill(FAR), own: new Uint8Array(WAYS * ROWS) }, shown = new Float32Array(things.length);
      for (let k = 0; k < WAYS; k++) {
        const yaw = k * TURN, fx = -Math.sin(yaw), fz = -Math.cos(yaw);
        for (let r = 0; r < ROWS; r++) {
          const rise = LOW + (r + 0.5) * ROW, long = Math.hypot(1, rise), d: Vec3 = [fx / long, rise / long, fz / long], i = k * ROWS + r;
          let far = FAR, met = NOTHING;
          if (shapes.nearest(...eye, ...d, FAR, 0)) {
            far = shapes.distance;
            // Which way a surface faces is told by two more rays beside this one.
            const p: Vec3 = [eye[0] + d[0] * far, eye[1] + d[1] * far, eye[2] + d[2] * far], flat = Math.abs(p[1] - min[1]) < 0.06 || inside.some((b) => p[0] > b.min[0] && p[0] < b.max[0] && p[2] > b.min[2] && p[2] < b.max[2] && Math.abs(p[1] - b.min[1]) < 0.06);
            met = what(p[0], p[1], p[2], rise < 0 && flat ? 1 : rise > 0 && Math.abs(p[1] - max[1]) < 0.08 ? -1 : 0, d);
            if (lies(p, 0.15)) around.own[i] = 1;
          }
          for (const g of plants) { const leaf = crossing(g, eye, d); if (leaf !== null && leaf < far - 0.1) { far = leaf; met = LEAVES; around.own[i] = 1; } }
          around.met[i] = met; around.far[i] = far;
          if (met >= THINGS) shown[met - THINGS] = shown[met - THINGS]! + 1 / (long * long * long);
        }
      }
      const out = eye[0] < min[0] || eye[0] > max[0] || eye[2] < min[2] || eye[2] > max[2];
      return (yaw, tilt, lens) => this.weigh(around, things, shown, { climbs: /stair|steps/i.test(room.name) ? 6 : /hall|landing/i.test(room.name) ? 2 : 0, bare: !things.some((t) => t.worth > 0.25), out, along: along ? along.much * Math.abs(along.x ? Math.sin(yaw) : Math.cos(yaw)) ** 3 * along.ahead(eye, -Math.sin(yaw), -Math.cos(yaw)) : 0 }, yaw, tilt, lens);
    };
  }

  /** Adds up a picture. */
  private weigh({ eye, met, far, own }: Around, things: readonly Thing[], shown: Float32Array, { climbs, bare: nothing, out, along }: Kind, yaw: number, tilt: number, { tan, aspect }: Lens): Judged {
    const across = tan * aspect, up = Math.tan(-tilt), sides = Math.floor(Math.atan(across) / TURN), reach = Math.floor(Math.atan(across * WIDER) / TURN), middle = Math.round(yaw / TURN), seen = new Float32Array(things.length), area = new Float32Array(things.length), low = new Float32Array(things.length), away = new Float32Array(things.length).fill(FAR), depths: number[] = [], bares: number[] = [];
    let all = 0, near = 0, close = 0, blank = 0, plain = 0, under = 0, outside = 0, elsewhere = 0, deep = 0, leafy = 0, stair = 0, door = 0;
    for (let j = -reach; j <= reach; j++) {
      const a = j * TURN, cos = Math.cos(a), k = ((middle + j) % WAYS + WAYS) % WAYS, u = -Math.tan(a) / across, wide = TURN / (cos * cos) / across / 2, inside = Math.abs(j) <= sides;
      let open = 0, column = 0, bareWall = 0, upright = 0;
      for (let r = 0; r < ROWS; r++) {
        const rise = LOW + (r + 0.5) * ROW, v = (rise / cos - up) / tan;
        if (v < -1 || v > 1) continue;
        const i = k * ROWS + r, what = met[i]!, d = far[i]!, part = wide * ROW / cos / tan / 2, weight = part * (1.25 - 0.4 * (u * u + v * v) / 2), y = rise / Math.hypot(1, rise) * d;
        if (Math.abs(v) < 0.5) { open += Math.min(d, 7) * part; column += part; }
        if (what !== FLOOR && what !== CEILING) { upright += part; if (what === WALL || what === DOOR) bareWall += part; }
        const solid = what !== FLOOR && what !== CEILING && what !== NOTHING && what !== OUTSIDE;
        if (solid && d < CLOSE) close += part * (y < -0.8 ? 0.5 : 1);
        if (!inside) continue;
        all += weight; deep += Math.min(d, 7) * weight;
        if (solid) near += weight * Math.min(1, Math.max(0, (1.35 - d) / 0.75)) * (y < -0.8 ? 0.55 : 1);
        // A flight of stairs that is not what one came for, or an open door, is in the way from further off.
        if (what === DOOR && d < 2.8) door += weight; else if (what === STAIR && climbs === 0 && d < 2.6) near += weight * Math.min(1, 2.6 - d) * 0.6;
        if (what === OUTSIDE || what === NOTHING) outside += weight; else if (!own[i]) elsewhere += weight;
        if (what === WALL || what === DOOR) blank += weight * (what === DOOR ? 1.25 : 1); else if (what === LEAVES) leafy += weight; else if (what === STAIR) stair += weight; else if (what === UNDER) under += weight; else if (what === FLOOR || what === CEILING) plain += weight;
        if (what >= THINGS) { const t = what - THINGS, long = Math.hypot(1, rise); seen[t] = seen[t]! + 1 / (long * long * long); area[t] = area[t]! + part; if (v < -0.88) low[t] = low[t]! + part; if (d < away[t]!) away[t] = d; }
      }
      depths.push(column > 0 ? open / column : 0); bares.push(upright > 0 ? bareWall / upright : 0);
    }
    let good = 0, cut = 0, main = 0, aside = 0, ends = 0, backs = 0;
    const kinds = new Set<string>();
    things.forEach((t, i) => {
      if (area[i]! <= 0 || t.plain) return;
      const dx = eye[0] - t.at[0], dz = eye[2] - t.at[2], run = Math.hypot(dx, dz) || 1, front = (dx * t.s + dz * t.c) / run, whole = seen[i]! / Math.max(1e-6, shown[i]!);
      // From behind or edge-on a thing with a front shows little of itself.
      if (t.faced && front < 0.25 && away[i]! < 3) backs += area[i]! * 0.5;
      const side = t.faced ? Math.min(1, Math.max(0.15, 0.45 + 0.8 * front)) : 1, large = Math.min(1, Math.sqrt(area[i]! / (t.worth >= 0.6 ? 0.05 : 0.02))), worth = t.worth * large * side * whole ** 1.6;
      good += worth;
      if (t.main) main = Math.max(main, worth);
      if (t.own && whole > 0.6 && area[i]! > 0.003) kinds.add(t.type);
      if (/television|(^|-)tv/.test(t.type) && front < 0.35 && t.own) aside = 1;
      if (whole < 0.9) cut += Math.min(area[i]!, 0.12) * (1 - whole) * (t.own ? 1 : 0.5);
      if (whole < 0.5 && Math.max(...t.size) > 0.4 && low[i]! > area[i]! * 0.1) ends += Math.min(1, area[i]! / 0.006) * (1 - whole);
      if (BACKS.test(t.type) && front < -0.1 && away[i]! < 3) backs += area[i]!;
      // A shade or a mirror takes the picture from further off than a table does.
      if (SHADES.test(t.type) && away[i]! < 2.5) near += area[i]! * Math.min(1, (2.5 - away[i]!) / 1.2) * (whole < 0.9 ? 4 : 2.2);
    });
    const widths = depths.map((_, i) => { const c = Math.cos((i - reach) * TURN); return TURN / (c * c) / across / 2; }), last = depths.length - 1;
    // A post, a door or the end of a wall that stands in the picture, much nearer than what is on both sides of it.
    let split = 0;
    for (let i = 2; i < last - 1; i++) {
      const here = depths[i]!;
      if (here > 4.5) continue;
      let from = i, to = i, wide = widths[i]!;
      while (from > 0 && depths[from - 1]! < here * 1.3) wide += widths[--from]!;
      while (to < last && depths[to + 1]! < here * 1.3) wide += widths[++to]!;
      if (from < 2 || to > last - 2 || wide > 0.34) continue;
      const before = Math.max(...depths.slice(Math.max(0, from - 4), from)), after = Math.max(...depths.slice(to + 1, to + 5));
      if (Math.min(before, after) > here * 1.5 && Math.min(before, after) - here > 0.9) split += widths[i]! * (here < 2.2 ? 1 : 0.3 + 0.7 * bares[i]!);
    }
    // The share of the width that stands at the sides much nearer than what is beside it.
    const end = (at: (i: number) => number): number => {
      let wide = 0, least = 0;
      for (let i = 0; i < depths.length * 0.42; i++) {
        const here = depths[at(i)]!; wide += widths[at(i)]!;
        if (bares[at(i)]! < 0.55 && here > 1.6) break;
        const inner = Math.max(depths[at(i + 1)]!, depths[at(i + 2)]!, depths[at(i + 3)]!);
        if (inner > here * 1.45 && inner - here > 0.8) least = wide;
      }
      return least;
    };
    const edge = end((i) => i) + end((i) => last - i);
    let bare = 0, run = 0;
    bares.forEach((b, i) => { run = b > 0.8 ? run + widths[i]! : 0; bare = Math.max(bare, run); });
    const share = (v: number): number => v / all;
    const judged = { near: share(near), close, blank: share(blank), empty: share(blank + plain), under: share(under), outside: share(outside), elsewhere: share(elsewhere), leafy: share(leafy), stair: share(stair), door: share(door), along, things: good, cut, main, split, edge, bare, deep: share(deep), aside, ends, backs, kinds: kinds.size };
    const { elsewhere: other, outside: open } = judged, foreign = nothing ? 0.3 : 1;
    const total = 1.5 * Math.log1p(good * 1.2) + 2.1 * main + 0.06 * Math.min(8, judged.kinds) + 0.4 * Math.min(judged.deep, 5.5) + 2 * Math.min(0.16, open) + climbs * Math.min(0.15, judged.stair) + 0.9 * along
      - 6.5 * judged.near - (close > SLIVER ? 0.6 + 9 * (close - SLIVER) : 0) - 3 * Math.max(0, judged.blank - 0.2) - 2.5 * Math.max(0, judged.empty - 0.62) - 5 * judged.under - foreign * (3.2 * Math.max(0, other - 0.18) + 3 * Math.max(0, other - 0.45)) - (out ? 5 * Math.max(0, other + 1.6 * open - 0.25) : 0)
      - 6 * Math.max(0, open - 0.36) - 5 * cut - 0.3 * Math.min(3, ends) - 4 * backs - 4.5 * split - 5 * edge - 3 * judged.door - 3.6 * Math.max(0, bare - 0.18) - 1.2 * Math.max(0, judged.leafy - 0.12) - 0.35 * aside - 0.9 * tilt;
    return { total, ...judged };
  }
}
