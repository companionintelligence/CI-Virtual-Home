import { Box3, Ray, Vector3 } from 'three/webgpu';
import type { Aabb, Vec3 } from '../scene/geometry/MeshBuilder';
import type { HomeCut, OpenHome } from '../scene/OpenHome';
import { fitting, type Lens } from './framing';
import { Glide } from './Glide';
import type { Mode, Steering } from './modes';
import { approach, clamp, facing, headingOf, lookingAt, turnTo, type Pose } from './pose';
import { firstView } from '../scene/firstView';
import { plotOf } from '../scene/plan';
import type { Site } from './Site';

/** From where to see the home, in degrees. What is left out stays as it is. */
export interface Outlook {
  /** 0 is the side the home is first seen from; it grows as the camera goes round to its right. */ azimuth?: number;
  /** Above the horizon. */ elevation?: number;
  /** The share of the free part of the picture that stays empty on each side. */ margin?: number;
}
/** What navigation has to know of a home that is taken apart. */
export type Opened = Pick<OpenHome, 'mode' | 'shown' | 'top' | 'bounds' | 'rest' | 'rooms' | 'pick' | 'storeyOf'> & Partial<Pick<OpenHome, 'before'>>;

interface Direction { yaw: number; pitch: number }
/** Metres the camera looks past the middle, and how much closer it is than it would have to be, as a logarithm. */
interface Reach { x: number; y: number; z: number; zoom: number }
/** The point the camera looks at, and how far from there it is. */
interface Aim { x: number; y: number; z: number; distance: number }

const DEGREE = Math.PI / 180, MIDDLE: Reach = { x: 0, y: 0, z: 0, zoom: 0 };
/** The lowest and the highest the camera goes around a closed home and around an opened one, whose rooms have to stay in sight. */
const CLOSED = [-1.45, 0.2] as const, OPENED = [-75 * DEGREE, -18 * DEGREE] as const;
/** Degrees above the horizon from which each view shows most, a home cut level like a plan among them; and how far aside of a cut one looks into it at most. */
const BEST = { dollhouse: 46, floors: 27, cut: 24, plan: 58 } as const, ASIDE = 38 * DEGREE;
/** How hard the view is pulled: by a hand that turns the home, by one that zooms, by a home that takes another shape, and while a swipe runs out. */
const HAND = 22, ZOOM = 13, SHAPE = 5, SWIPE = 2.3;
/** Seconds a move takes when nothing else is said, and how many more for each radian it goes round. */
const MOVE = 1.1, ROUND = 0.35;
const MARGIN = 0.03;
/** How much smaller than its frame the home may be made, as a logarithm, and how close one comes to a closed and an opened home, in metres. */
const SMALLEST = -0.35, NEAREST = 2, NEAREST_OPEN = 4.5;
/** Metres the camera stays away from the walls of a closed and an opened home, and metres past a closed one that one can look. */
const ROOM = 1.4, ROOM_OPEN = 0.6, PAST = 6;
/** Places at which the ground before the home is looked at, metres the line of sight stays above it there, and how steeply that may make the camera look down. */
const RISES = 24, CREST = 0.4, STEEPEST = 2.5;
/** Radians, metres and shares of the distance that nobody sees. */
const THERE = 0.012;
/** Where a plane goes when nothing else is said. */
const THROUGH: HomeCut = { axis: 'x', at: 0.5 };

/** Which side of a home is open. For another one the camera looks for its best place anew. */
const viewOf = (open: Opened | null): string => (open ? open.mode === 'cut' ? `cut ${(open.shown.cut ?? THROUGH).axis} ${open.shown.cut?.flip === true}` : open.mode : 'whole');

/**
 * Around the home from outside. One spring turns the camera and one brings it closer, so whatever comes in between, a hand or
 * another move, goes on from where the camera is and from the speed it has. An opened home always fills the free part of the picture.
 */
export class OrbitMode implements Mode {
  /** The home taken apart, or null. */
  open: Opened | null = null;
  /** Changes take effect at once instead of moving there. */
  calm = false;
  private readonly turning: Glide<keyof Direction>;
  private readonly reach = new Glide<keyof Reach>({ ...MIDDLE });
  /** The view the plan gives of the closed home. */
  private readonly first: Aim & Direction;
  private readonly farthest: number;
  /** The closed home: its rooms and some of its eaves, or all of it once it has been taken apart. */
  private closed: Aabb;
  private framed = false;
  private margin = MARGIN;
  /** The view of the home that the direction was last chosen for. */
  private posed = 'whole';
  private box: Aabb;
  /** What decides where the camera belongs, and where it was when that was last looked at. */
  private key = '';
  private last: Aim | null = null;
  /** Metres the camera is still closer than an opened home allows since it took another shape. */
  private inside = 0;
  /** A hand has the home. */
  private held = false;
  private arrival: ((there: boolean) => void) | null = null;
  private readonly bounds = new Box3();

  /** `lens`: what the camera shows now, or with `rest` once it has come to rest. */
  constructor(private readonly site: Site, private readonly lens: (rest?: boolean) => Lens) {
    const { eye, target } = firstView(site.plan), { yaw, pitch } = lookingAt(eye, target), { min, max } = site.box;
    this.first = { x: target[0], y: target[1], z: target[2], yaw, pitch, distance: Math.hypot(eye[0] - target[0], eye[1] - target[1], eye[2] - target[2]) };
    this.farthest = Math.max(this.first.distance * 1.8, Math.hypot(max[0] - min[0], max[2] - min[2]) * 2.2);
    this.closed = this.box = { min: [min[0] - 0.7, min[1], min[2] - 0.7], max: [max[0] + 0.7, site.air.top, max[2] + 0.7] };
    this.turning = new Glide<keyof Direction>({ yaw, pitch });
  }

  /** The home has its place in the free part of the picture: it is opened, or seen another way than its plan shows it. */
  get fits(): boolean { return this.framed; }
  /** The camera is on its way to where `go` sent it. */
  get carried(): boolean { return this.arrival !== null; }
  /** Radians a second at which the camera goes round. */
  get pace(): number { const { speed } = this.turning; return Math.hypot(speed.yaw, speed.pitch); }
  /** The opened home, unless it is closing. */
  get apart(): Opened | null { return this.open && this.open.mode !== 'whole' ? this.open : null; }

  enter(): Pose {
    this.look();
    this.turning.settle(); this.reach.settle();
    this.inside = 0;
    return this.view(true);
  }

  /** Someone comes back who left an opened home that has been closed since. */
  forget(): void { if (!this.apart && this.posed !== 'whole') this.aim({}); }

  /** Looks at the home the way another one did. */
  follow(other: OrbitMode): void {
    this.turning.follow(other.turning); this.reach.follow(other.reach);
    const { framed, margin, posed, key, last, box, open } = other;
    Object.assign(this, { framed, margin, posed, key, last, box, open });
  }

  /** The free part of the picture is another one: the camera goes there from where it is. */
  shift(): void { this.key = ''; }

  /** Wants to see all of the home from a side. A closed one is seen the way its plan shows it unless another side is asked for: that view was chosen with its trees and its neighbors, while an opened home is seen over them from everywhere. */
  aim({ azimuth, elevation, margin }: Outlook): void {
    const { turning: { now, goal }, first, apart } = this, posed = viewOf(apart), cut = apart?.shown.cut ?? THROUGH, shown = !apart && !azimuth && elevation === undefined && margin === undefined;
    if (azimuth !== undefined || shown) goal.yaw = now.yaw + turnTo(now.yaw, first.yaw + (azimuth ?? 0) * DEGREE);
    else if (apart?.mode === 'cut' && cut.axis !== 'y' && posed !== this.posed) {
      // Into the side the plane has opened, not at the back of what is left.
      const out = cut.flip ? 1 : -1, square = headingOf(cut.axis === 'x' ? out : 0, cut.axis === 'z' ? out : 0);
      goal.yaw = now.yaw + turnTo(now.yaw, square + clamp(turnTo(square, goal.yaw), -ASIDE, ASIDE));
    }
    if (elevation !== undefined) goal.pitch = -elevation * DEGREE;
    else if (shown || posed !== this.posed) goal.pitch = apart && apart.mode !== 'whole' ? -BEST[apart.mode === 'cut' && cut.axis === 'y' ? 'plan' : apart.mode] * DEGREE : first.pitch;
    this.framed = !shown; this.margin = margin ?? this.margin; this.posed = posed; this.held = false;
    this.limit();
    Object.assign(this.reach.goal, MIDDLE);
  }

  /** Moves to where it wants to be. False when a hand or another move came first. */
  go(seconds?: number): Promise<boolean> {
    this.interrupt();
    this.look();
    const { turning, reach } = this;
    turning.pull = reach.pull = 6.6 / Math.max(0.05, seconds ?? MOVE + Math.abs(turning.goal.yaw - turning.now.yaw) * ROUND);
    return new Promise((done) => { this.arrival = done; });
  }

  /** From where the home fills the picture of another lens the way it fills this one. Null for a closed home that is seen the way its plan shows it. */
  through(lens: Lens): Pose | null {
    if (!this.framed) return null;
    const { yaw, pitch } = this.turning.goal, at = this.at(yaw, pitch, this.reach.goal, lens), d = facing(yaw, pitch), distance = at.distance + this.overlap(at, yaw, pitch);
    return { x: at.x - d[0] * distance, y: at.y - d[1] * distance, z: at.z - d[2] * distance, yaw, pitch };
  }

  interrupt(): void { const { arrival } = this; this.arrival = null; arrival?.(false); }

  /** Whether the camera can go on around the home from a view: it is outside, has the home before it, and nothing is in the way. */
  holds(pose: Pose): boolean {
    const { min, max } = this.apart ? this.shape() : this.site.box, room = this.apart ? ROOM_OPEN : ROOM, { x, y, z, yaw, pitch } = pose;
    if (x > min[0] - room && x < max[0] + room && z > min[2] - room && z < max[2] + room && y < max[1] + room) return false;
    const base = this.base(yaw, pitch), d = facing(yaw, pitch), to = [base.x - x, base.y - y, base.z - z] as const, { yaw: around, pitch: over } = this.turning.goal, goal = this.at(around, over, this.reach.goal, this.lens(true)), f = facing(around, over);
    return to[0] * d[0] + to[1] * d[1] + to[2] * d[2] > Math.hypot(...to) * 0.8 && this.site.air.open([x, y, z], [goal.x - f[0] * goal.distance, goal.y - f[1] * goal.distance, goal.z - f[2] * goal.distance]);
  }

  /** Goes on from a view that something else has led to, with the speed it had since another one, `delta` seconds before. */
  take(pose: Pose, before: Pose = pose, delta = 0): void {
    this.look();
    const { turning, reach } = this, at = this.reading(pose), was = this.reading(before), per = delta > 0 ? 1 / delta : 0;
    turning.goal.yaw = at.yaw + turnTo(at.yaw, turning.goal.yaw);
    Object.assign(turning.now, { yaw: at.yaw, pitch: at.pitch });
    Object.assign(turning.speed, { yaw: turnTo(was.yaw, at.yaw) * per, pitch: (at.pitch - was.pitch) * per });
    for (const k of ['x', 'y', 'z', 'zoom'] as const) { reach.now[k] = at[k]; reach.speed[k] = (at[k] - was[k]) * per; }
    turning.pull = reach.pull = SHAPE;
    this.held = false;
    this.last = this.at(at.yaw, at.pitch, reach.now);
    this.inside = this.overlap(this.last, at.yaw, at.pitch);
  }

  /** A hand on the home stops it where it is. */
  press(): void { this.interrupt(); if (!this.held) { this.held = true; this.turning.coast(HAND); } }

  /** The hand lets go with a speed, in radians a second, and the home turns on by itself. */
  release(yaw: number, pitch: number): void {
    const { turning, calm } = this;
    this.held = false;
    if (calm) return;
    turning.pull = SWIPE;
    turning.goal.yaw += clamp(yaw, -7, 7) / SWIPE; turning.goal.pitch += clamp(pitch, -3, 3) / SWIPE;
    this.limit();
  }

  turn(yaw: number, pitch: number): void {
    this.press();
    this.turning.goal.yaw += yaw; this.turning.goal.pitch += pitch;
    this.limit();
  }

  /** Looks at another part of the home: over the floor of an opened one, which stays in the picture. */
  slide(right: number, down: number): void {
    const { turning: { goal: { yaw, pitch } }, reach } = this, { goal } = reach, base = this.base(yaw, pitch), wide = base.distance * Math.exp(-goal.zoom) * 2 * this.lens().tan, r = -right * wide, u = down * wide;
    this.interrupt();
    reach.pull = HAND;
    if (this.apart) {
      const run = u / Math.max(0.35, Math.sin(-pitch)), free = Math.max(0, 1 - Math.exp(-goal.zoom)) / 2, { min, max } = this.box, x = (max[0] - min[0]) * free, z = (max[2] - min[2]) * free;
      goal.x = clamp(goal.x + Math.cos(yaw) * r - Math.sin(yaw) * run, -x, x);
      goal.z = clamp(goal.z - Math.sin(yaw) * r - Math.cos(yaw) * run, -z, z);
      return;
    }
    const { min, max } = this.site.box, x = clamp(base.x + goal.x + Math.cos(yaw) * r + Math.sin(yaw) * Math.sin(pitch) * u, min[0] - PAST, max[0] + PAST), z = clamp(base.z + goal.z - Math.sin(yaw) * r + Math.cos(yaw) * Math.sin(pitch) * u, min[2] - PAST, max[2] + PAST);
    goal.x = x - base.x; goal.z = z - base.z;
    goal.y = clamp(base.y + goal.y + Math.cos(pitch) * u, this.site.ground(x, z), max[1] + 1) - base.y;
  }

  /** Comes closer to what is at a point of the picture, which stays there; the way out leads back to the middle of the home. */
  zoom(factor: number, x?: number, y?: number): void {
    const { turning: { goal: { yaw, pitch } }, reach } = this, { goal } = reach, base = this.base(yaw, pitch), from = goal.zoom, nearest = this.apart ? NEAREST_OPEN : NEAREST;
    const to = clamp(from + Math.log(factor), Math.min(from, this.framed ? SMALLEST : Math.log(base.distance / this.farthest)), Math.max(from, Math.log(base.distance / nearest)));
    this.interrupt();
    reach.pull = ZOOM;
    if (to > from) {
      const spot = to > 0 && x !== undefined && y !== undefined ? this.under(x, y) : null, k = 1 - Math.exp(Math.max(0, from) - to);
      if (spot) { goal.x += (spot[0] - base.x - goal.x) * k; goal.y += (spot[1] - base.y - goal.y) * k; goal.z += (spot[2] - base.z - goal.z) * k; }
    } else if (from > 0) {
      const k = Math.max(0, 1 - Math.exp(-to)) / (1 - Math.exp(-from));
      goal.x *= k; goal.y *= k; goal.z *= k;
    }
    goal.zoom = to;
  }

  update(delta: number, { right, up, forward }: Steering): Pose {
    const { turning, reach } = this;
    this.look();
    if (right !== 0 || up !== 0) this.turn(right * 0.9 * delta, -up * 0.6 * delta);
    if (forward !== 0) this.zoom(Math.exp(forward * 0.9 * delta));
    const turned = turning.step(delta), moved = reach.step(delta);
    // Zooming in stops at the walls, and zooming out starts from there.
    const { yaw, pitch } = turning.goal, goal = this.at(yaw, pitch, reach.goal), over = this.overlap(goal, yaw, pitch);
    if (over > 0) reach.goal.zoom -= Math.log(1 + over / goal.distance);
    if (this.arrival && ((!turned && !moved) || (turning.near(THERE) && reach.near(THERE)))) { const { arrival } = this; this.arrival = null; arrival(true); }
    this.inside = this.inside < 0.002 ? 0 : approach(this.inside, 0, SHAPE, delta);
    return this.view();
  }

  /** Where the camera belongs in a direction when nobody has come closer or looked aside. */
  private base(yaw: number, pitch: number, lens = this.lens()): Aim {
    if (!this.framed) return this.first;
    const { min, max } = this.box, { right, up, distance } = fitting(this.box, yaw, pitch, lens, this.margin);
    return {
      x: (min[0] + max[0]) / 2 + Math.cos(yaw) * right + Math.sin(yaw) * Math.sin(pitch) * up, y: (min[1] + max[1]) / 2 + Math.cos(pitch) * up,
      z: (min[2] + max[2]) / 2 - Math.sin(yaw) * right + Math.cos(yaw) * Math.sin(pitch) * up, distance,
    };
  }

  private at(yaw: number, pitch: number, { x, y, z, zoom }: Reach, lens = this.lens()): Aim { const base = this.base(yaw, pitch, lens); return { x: base.x + x, y: base.y + y, z: base.z + z, distance: base.distance * Math.exp(-zoom) }; }

  private view(rest = false): Pose {
    const { turning: { now: { yaw, pitch } }, reach, site, inside } = this, at = this.at(yaw, pitch, reach.now, this.lens(rest)), d = facing(yaw, pitch), distance = at.distance + Math.max(0, this.overlap(at, yaw, pitch) - inside), x = at.x - d[0] * distance, z = at.z - d[2] * distance;
    this.last = { ...at, distance };
    return lookingAt([x, Math.max(at.y - d[1] * distance, site.ground(x, z) + 0.8, this.crest(at, x, z)), z], [at.x, at.y, at.z]);
  }

  /** The height from which one looks over the ground between a place and what the camera looks at. Around an opened home there is only its own lot. */
  private crest({ x, y, z }: Aim, ex: number, ez: number): number {
    const { site: { space: { relief }, ground, plan }, apart } = this, run = Math.hypot(ex - x, ez - z), { min, max } = apart ? this.box : this.site.box, lot = apart && plan.ground ? plotOf(plan.ground) : null;
    let high = -Infinity;
    if (relief && run > 1) for (let i = 1; i <= RISES; i++) {
      const s = i / RISES, px = x + (ex - x) * s, pz = z + (ez - z) * s;
      if ((px > min[0] - ROOM && px < max[0] + ROOM && pz > min[2] - ROOM && pz < max[2] + ROOM) || (lot && (Math.abs(px) > lot.w / 2 || Math.abs(pz) > lot.d / 2))) continue;
      high = Math.max(high, y + ((apart?.before?.(px, pz) ?? ground(px, pz)) + CREST - y) / s);
    }
    return Math.min(high, y + run * STEEPEST);
  }

  /** A view in the numbers of the springs. */
  private reading({ x, y, z, yaw, pitch }: Pose): Direction & Reach {
    const base = this.base(yaw, pitch), d = facing(yaw, pitch), far = Math.max(1, (base.x - x) * d[0] + (base.y - y) * d[1] + (base.z - z) * d[2]);
    return { yaw, pitch, x: x + d[0] * far - base.x, y: y + d[1] * far - base.y, z: z + d[2] * far - base.z, zoom: Math.log(base.distance / far) };
  }

  private limit(): void { const { goal } = this.turning; goal.pitch = clamp(goal.pitch, ...(this.apart ? OPENED : CLOSED)); }

  /** The box to be framed. */
  private shape(): Aabb {
    const { open } = this;
    if (!open) return this.closed;
    const { min, max } = open.rest(this.bounds), box: Aabb = { min: [min.x, min.y, min.z], max: [max.x, max.y, max.z] };
    return this.apart ? box : (this.closed = box);
  }

  /** Notices when the home is shown in another way or has taken another shape. The picture stays as it is, and the camera goes on from there. */
  private look(): void {
    const { apart, last, reach, turning, calm } = this;
    if (apart) { this.framed = true; if (viewOf(apart) !== this.posed) this.aim({}); }
    this.limit();
    const box = this.framed ? this.shape() : this.box, key = `${this.framed} ${this.margin} ${[...box.min, ...box.max].map((v) => v.toFixed(2)).join()}`;
    if (key === this.key) return;
    this.key = key; this.box = box;
    if (!last) return;
    if (calm) { turning.settle(); reach.settle(); return; }
    const { yaw, pitch } = turning.now, base = this.base(yaw, pitch);
    Object.assign(reach.now, { x: last.x - base.x, y: last.y - base.y, z: last.z - base.z, zoom: Math.log(base.distance / last.distance) });
    this.inside = this.overlap(last, yaw, pitch);
    if (this.arrival) return;
    reach.pull = SHAPE;
    if (!this.held) turning.pull = SHAPE;
  }

  /** What is at a point of the picture as it will be at rest: a room of the opened home, or a place on the closed one. */
  private under(px: number, py: number): Vec3 | null {
    const lens = this.lens(true), { tan, aspect, x: mx, y: my } = lens, { goal: { yaw, pitch } } = this.turning, at = this.at(yaw, pitch, this.reach.goal, lens), f = facing(yaw, pitch), a = (px - mx) * tan * aspect, b = (py - my) * tan;
    const eye = new Vector3(at.x - f[0] * at.distance, at.y - f[1] * at.distance, at.z - f[2] * at.distance);
    const d = new Vector3(f[0] + Math.cos(yaw) * a + Math.sin(yaw) * Math.sin(pitch) * b, f[1] + Math.cos(pitch) * b, f[2] - Math.sin(yaw) * a + Math.cos(yaw) * Math.sin(pitch) * b).normalize();
    const { apart, box: { min, max } } = this;
    if (!apart) {
      const hit = this.site.air.raycast(eye.toArray(), d.toArray());
      return hit && [clamp(hit.point[0], min[0] - PAST, max[0] + PAST), clamp(hit.point[1], min[1], max[1]), clamp(hit.point[2], min[2] - PAST, max[2] + PAST)];
    }
    return this.spot(new Ray(eye, d));
  }

  /** Where a ray meets the opened home, at the height of the things in its rooms; beside the home, at the end of the home that is nearest. */
  spot(ray: Ray): Vec3 | null {
    const { apart, box } = this, { origin, direction: d } = ray;
    if (!apart || d.y > -0.05) return null;
    const room = apart.pick(ray), height = (room && apart.rooms().find((r) => r.room.id === room.id)?.at.y) ?? box.min[1] + 1.1, { min, max } = room?.box ?? box, far = (height - origin.y) / d.y;
    return far > 0 ? [clamp(origin.x + d.x * far, min[0], max[0]), height, clamp(origin.z + d.z * far, min[2], max[2])] : null;
  }

  /** How much further away the camera has to be to stay outside the home. */
  private overlap({ x, y, z, distance }: Aim, yaw: number, pitch: number): number {
    const { min, max } = this.apart ? this.box : this.site.box, room = this.apart ? ROOM_OPEN : ROOM, d = facing(yaw, pitch), eye = [x - d[0] * distance, y - d[1] * distance, z - d[2] * distance];
    let out = Infinity;
    for (let k = 0; k < 3; k++) {
      const a = min[k]! - room, b = max[k]! + room, p = eye[k]!, v = -d[k]!;
      if (p <= a || p >= b) return 0;
      if (Math.abs(v) > 1e-6) out = Math.min(out, ((v > 0 ? b : a) - p) / v);
    }
    return Number.isFinite(out) ? out : 0;
  }
}
