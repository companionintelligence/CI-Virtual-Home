import { Box3, Ray, Vector3 } from 'three/webgpu';
import { Glide } from '../navigation/Glide';
import type { Opened } from '../navigation/OrbitMode';
import type { Site } from '../navigation/Site';
import { clamp, facing, headingOf } from '../navigation/pose';
import type { Vec3 } from '../scene/geometry/MeshBuilder';
import type { HomeViewMode } from '../scene/OpenHome';
import { plotOf, type PlanRoom } from '../scene/plan';
import type { Pointer } from './Pointers';
import type { Rig } from './Rig';

/** How wide the home is at first and the land it stands on at most, how far ahead it is and how high, in metres of the real room. */
const WIDE = 0.9, LOT = 1.7, AHEAD = 1.2, HIGH = 0.95;
/** The smallest and the largest it gets, in metres across. */
const SMALLEST = 0.35, LARGEST = 3;
/** Metres by which a ray may miss the model, and those a hand moves before it is clear what it is about. */
const NEARLY = 0.05, CLEAR = 0.025;
/** Metres a hand has to rise for the roof to come off, how many more for each step after that, and the play on the way back. */
const LIFT = 0.05, NEXT = 0.12, PLAY = 0.01;
/** Seconds after which a hold is no tap any more. */
const TAP = 0.45;
/** The share of its height from which on the model is held by its roof. */
const ROOF = 0.55;
/** Metres that the highest rooms of an opened home stay below the eyes, and how low it stands with its floors apart, as a share of the height of the eyes. */
const BELOW = 0.2, LOW = 0.36;

/** What opens the model: how the home is taken apart now, null while it is closed, and a way to show it another way. */
export interface Lid { readonly opened: Opened | null; open(mode: HomeViewMode): void }
/** What a pointer is directed at: a place on the model in the real room, the room of the opened home there, and whether it is the upper part, by which the home is opened. */
export interface Spot { at: Vector3; room: PlanRoom | null; roof: boolean }
interface Hold {
  pointer: Pointer; spot: Spot;
  /** Metres along the ray to where it holds the model, where that was at first and last, and what the model still lags behind. */
  distance: number; from: Vector3; last: Vector3; lag: Vector3;
  seconds: number; does: 'wait' | 'carry' | 'lift';
  /** The ways to show the home from closed to all apart, the one it began with, and how many steps up the hand is. */
  ladder: readonly HomeViewMode[]; start: number; steps: number;
}

/** The lowest ground around the home on a lot that is not level, or the water there: the model stands on the table with it. */
function lowest({ rooms, space, plan: { ground } }: Site): number {
  const { relief } = space;
  if (!relief || ground?.kind !== 'lot') return Infinity;
  let low = Infinity;
  for (let i = 0; i <= 24; i++) for (let j = 0; j <= 24; j++) {
    const x = (i / 24 - 0.5) * ground.w, z = (j / 24 - 0.5) * ground.d;
    if (!rooms.some(({ min, max }) => x > min[0] - 0.5 && x < max[0] + 0.5 && z > min[2] - 0.5 && z < max[2] + 0.5)) low = Math.min(low, space.water(x, z) ?? relief.at(x, z));
  }
  return low;
}

/** The home as a model in the real room: it can be taken along, turned, made larger or smaller, and opened by lifting its roof. */
export class Tabletop {
  /** The middle of the home, at ground level, and where in the room that is. */
  private readonly middle: Vec3;
  private readonly at = new Vector3();
  private readonly box: Box3;
  private readonly size: number;
  private yaw = 0;
  /** Metres of the home for each metre of the room, as the wearer wants it. */
  private scale: number;
  /** How much smaller than that an opened home is, as a logarithm, and how many metres lower it stands. */
  private readonly shrunk = new Glide({ by: 0, down: 0 });
  /** The view that this was last chosen for, and the height there is for its rooms. */
  private view = '';
  private free = Infinity;
  /** The wearer has put the model somewhere, perhaps on a table. */
  private placed = false;
  private held: Hold | null = null;

  constructor(private readonly rig: Rig, private readonly site: Site, private readonly lid: Lid | null = null, private readonly calm = false) {
    const { min, max } = site.box, x = (min[0] + max[0]) / 2, z = (min[2] + max[2]) / 2, ground = Math.min(min[1], site.ground(x, z), lowest(site));
    this.middle = [x, ground, z];
    this.box = new Box3(new Vector3(min[0], ground, min[2]), new Vector3(max[0], site.air.top, max[2]));
    this.size = Math.max(max[0] - min[0], max[2] - min[2], 4);
    const { ground: land } = site.plan;
    this.scale = Math.min(Math.max(this.size / WIDE, land ? Math.max(plotOf(land).w, plotOf(land).d) / LOT : 0), this.size / SMALLEST);
  }

  /** Stands the model in front of the wearer, its best side towards them. */
  set(): void {
    const { rig, site: { plan: { viewpoint: { eye, target } } } } = this, d = facing(rig.facing), floor = rig.local.y - rig.height;
    this.at.set(rig.local.x + d[0] * AHEAD, floor + Math.min(HIGH, rig.height * 0.6), rig.local.z + d[2] * AHEAD);
    this.yaw = headingOf(target[0] - eye[0], target[2] - eye[2]) - rig.facing;
    this.placed = false; this.view = '';
    this.apply();
  }

  /** What a pointer is directed at, or nearly, and null beside the model. */
  spot(pointer: Pointer): Spot | null {
    const { held, rig, site, lid } = this, opened = lid?.opened ?? null;
    if (held?.pointer === pointer) return { ...held.spot, at: held.last.clone() };
    const box = opened ? opened.bounds() : this.box, ray = new Ray(rig.toWorld(pointer.origin.clone()), rig.directionToWorld(pointer.direction.clone())), hit = enter(ray, box, NEARLY * rig.scale);
    if (!hit) return null;
    const room = opened?.pick(ray) ?? null, roof = hit.y > box.min.y + (box.max.y - box.min.y) * ROOF, { origin: o, direction: d } = ray;
    if (room && d.y < -0.05) {
      // On the floor of the room, wherever that is by now.
      const { min, max } = room.box, floor = opened!.rooms().find((r) => r.room.id === room.id)!.at.y - 1.1, p = ray.at((floor - o.y) / d.y, new Vector3());
      hit.set(clamp(p.x, min[0], max[0]), floor, clamp(p.z, min[2], max[2]));
    } else if (!opened) hit.set(...(site.air.raycast([o.x, o.y, o.z], [d.x, d.y, d.z])?.point ?? hit.toArray()));
    return { at: rig.toRoom(hit), room, roof };
  }

  /** Takes hold of the model with a ray that meets it, or nearly, or with a hand that reaches into it. */
  grab(pointer: Pointer): boolean {
    const { rig, lid, site } = this, opened = lid?.opened ?? null, spot = this.spot(pointer);
    if (!spot) return false;
    const ray = new Ray(rig.toWorld(pointer.origin.clone()), rig.directionToWorld(pointer.direction.clone())), distance = enter(ray, opened ? opened.bounds() : this.box, NEARLY * rig.scale)!.distanceTo(ray.origin) / rig.scale;
    const from = reach(pointer, distance), mode = opened?.mode ?? 'whole', ladder = (['whole', 'cut', 'dollhouse', 'floors'] as const).filter((m) => (m !== 'cut' || mode === 'cut') && (m !== 'floors' || (site.plan.storeys?.length ?? 1) > 1));
    this.held = { pointer, spot, distance, from, last: from.clone(), lag: new Vector3(), seconds: 0, does: 'wait', ladder, start: ladder.indexOf(mode), steps: 0 };
    return true;
  }
  get grabbed(): Pointer | null { return this.held?.pointer ?? null; }
  /** Lets go of it. Returns the room that was tapped, if that is all that was done. */
  drop(pointer: Pointer): PlanRoom | null {
    const { held } = this;
    if (held?.pointer !== pointer) return null;
    this.held = null;
    return held.does === 'wait' && held.seconds < TAP ? held.spot.room : null;
  }

  turn(angle: number): void { this.yaw -= angle; }
  /** Makes it so many times as large. Whoever does has the last word, also about an opened home. */
  resize(factor: number): void {
    const { size, shrunk: { now, goal } } = this, drawn = this.scale * Math.exp(now.by);
    this.scale = clamp(this.scale * Math.exp(goal.by) / factor, size / LARGEST, size / SMALLEST);
    now.by = Math.log(drawn / this.scale); goal.by = 0;
    this.free = Infinity;
  }

  /** Follows the hand that holds the model. The stick turns it and changes its size. */
  update(delta: number, pointers: readonly Pointer[]): void {
    const { held, at, rig: { local, height } } = this, floor = local.y - height;
    if (held?.pointer.tracked) this.follow(held, delta);
    for (const { stick } of pointers) if (stick) { this.turn(stick.x * 1.6 * delta); if (stick.y !== 0) this.resize(Math.exp(stick.y * 0.9 * delta)); }
    this.fit(delta);
    // Within reach, and never in the floor.
    const dx = at.x - local.x, dz = at.z - local.z, far = Math.hypot(dx, dz), k = far > 4 ? 4 / far : 1;
    at.set(local.x + dx * k, clamp(at.y, floor + 0.02, floor + 1.9), local.z + dz * k);
    this.apply();
  }

  /** A hand that holds the roof and goes up opens the home, one storey of the way after another, and closes it on the way down. Every other one takes the model along. */
  private follow(held: Hold, delta: number): void {
    const { at, lid } = this, now = reach(held.pointer, held.distance), moved = now.clone().sub(held.from), { ladder, start, last, lag } = held;
    held.seconds += delta;
    if (held.does === 'wait' && moved.length() > CLEAR) {
      held.does = lid && held.spot.roof && Math.abs(moved.y) > Math.hypot(moved.x, moved.z) * 1.2 && ladder[start + Math.sign(moved.y)] !== undefined ? 'lift' : 'carry';
      lag.copy(moved); last.copy(now);
      if (held.does === 'carry') { const { now: is, goal, speed } = this.shrunk; at.y -= is.down; is.down = goal.down = speed.down = 0; this.placed = true; }
    }
    if (held.does === 'carry') {
      const rest = this.calm ? 0 : Math.exp(-18 * delta);
      at.add(now).sub(last).addScaledVector(lag, 1 - rest);
      lag.multiplyScalar(rest);
    } else if (held.does === 'lift') {
      const step = (steps: number): HomeViewMode => ladder[clamp(start + steps, 0, ladder.length - 1)]!, edge = (k: number): number => (k >= 0 ? LIFT + k * NEXT : (k + 1) * NEXT - LIFT), before = step(held.steps);
      while (moved.y > edge(held.steps) + PLAY) held.steps++;
      while (moved.y < edge(held.steps - 1) - PLAY) held.steps--;
      if (step(held.steps) !== before) lid!.open(step(held.steps));
      lag.set(0, 0, 0);
    }
    last.copy(now);
  }

  /** Makes the model of an opened home small enough to look down into its highest rooms, and lets one stand lower that nobody has put anywhere. */
  private fit(delta: number): void {
    const { lid, rig: { local, height }, at, shrunk, scale } = this, { goal } = shrunk, opened = lid?.opened ?? null, view = opened ? `${opened.mode} ${opened.top}` : 'whole';
    if (view !== this.view) {
      this.view = view;
      goal.down = opened?.mode === 'floors' && !this.placed ? Math.max(0, at.y - local.y + height * (1 - LOW)) : 0;
      this.free = opened && opened.mode !== 'cut' ? Math.max(0.2, local.y - at.y + goal.down - BELOW) : Infinity;
    }
    const high = opened && this.free < Infinity ? Math.max(...opened.rooms().map((r) => r.at.y)) - this.middle[1] : 0;
    goal.by = Math.log(clamp(high / this.free, scale, Math.max(scale, this.size / SMALLEST)) / scale);
    if (this.calm) shrunk.settle(); else shrunk.step(delta);
  }

  private apply(): void { const { rig, middle, at, yaw, scale, shrunk: { now } } = this; rig.hold(middle, new Vector3(at.x, at.y - now.down, at.z), yaw, scale * Math.exp(now.by)); }
}

/** The place in the real room at a distance along a pointer's ray. */
const reach = ({ origin, direction }: Pointer, distance: number): Vector3 => origin.clone().addScaledVector(direction, distance);

/** Where a ray comes into a box, with some room around it, or where it starts when that is inside. */
function enter(ray: Ray, box: Box3, around: number): Vector3 | null {
  const wide = box.clone().expandByScalar(around);
  return wide.containsPoint(ray.origin) ? ray.origin.clone() : ray.intersectBox(wide, new Vector3());
}
