import type { Vec3 } from '../scene/geometry/MeshBuilder';

/** The joints of every figure, parents before their children, in the order in which scripts/people/rig.mjs writes them. */
const SIDES = ['L', 'R'] as const, FINGERS = ['thumb', 'index', 'middle', 'ring', 'little'] as const;
const TREE: readonly (readonly [name: string, parent: string])[] = [
  ['hips', ''], ['spine', 'hips'], ['chest', 'spine'], ['upper', 'chest'], ['neck', 'upper'], ['head', 'neck'], ['eyeL', 'head'], ['eyeR', 'head'],
  ...SIDES.flatMap((s) => [[`shoulder${s}`, 'neck'], [`arm${s}`, `shoulder${s}`], [`fore${s}`, `arm${s}`], [`hand${s}`, `fore${s}`], ...FINGERS.flatMap((f) => [[`${f}${s}`, `hand${s}`], [`${f}${s}2`, `${f}${s}`]] as [string, string][])] as [string, string][]),
  ...SIDES.flatMap((s) => [[`thigh${s}`, 'spine'], [`shin${s}`, `thigh${s}`], [`foot${s}`, `shin${s}`], [`toe${s}`, `foot${s}`]] as [string, string][]),
];
export const JOINTS = TREE.map(([name]) => name);
export const COUNT = JOINTS.length;
export const joint = (name: string): number => { const i = JOINTS.indexOf(name); if (i < 0) throw new Error(`no joint ${name}`); return i; };
export const PARENT = Int8Array.from(TREE, ([, parent]) => JOINTS.indexOf(parent));
/** Where the joints that move together with one end, itself among them: they follow each other. */
const END = JOINTS.map((_, i) => { let end = i + 1; const under = (j: number): boolean => { for (let k = j; k >= 0; k = PARENT[k]!) if (k === i) return true; return false; }; while (end < JOINTS.length && under(end)) end++; return end; });

export const [HIPS, SPINE, CHEST, UPPER, NECK, HEAD, EYE_L, EYE_R] = [0, 1, 2, 3, 4, 5, 6, 7] as const;
export interface Limb { root: number; middle: number; end: number; /** The next joint after the end: the toes, or the first finger. */ tip: number }
/** Left and right. */
export const LEGS: readonly [Limb, Limb] = ['L', 'R'].map((s) => ({ root: joint(`thigh${s}`), middle: joint(`shin${s}`), end: joint(`foot${s}`), tip: joint(`toe${s}`) })) as [Limb, Limb];
export const ARMS: readonly [Limb, Limb] = ['L', 'R'].map((s) => ({ root: joint(`arm${s}`), middle: joint(`fore${s}`), end: joint(`hand${s}`), tip: joint(`middle${s}`) })) as [Limb, Limb];

export type Quat = [number, number, number, number];
export const times = ([ax, ay, az, aw]: Readonly<Quat>, [bx, by, bz, bw]: Readonly<Quat>): Quat => [aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx, aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz];
export const back = ([x, y, z, w]: Readonly<Quat>): Quat => [-x, -y, -z, w];
export function turned([x, y, z, w]: Readonly<Quat>, [vx, vy, vz]: Readonly<Vec3>): Vec3 {
  const tx = 2 * (y * vz - z * vy), ty = 2 * (z * vx - x * vz), tz = 2 * (x * vy - y * vx);
  return [vx + w * tx + y * tz - z * ty, vy + w * ty + z * tx - x * tz, vz + w * tz + x * ty - y * tx];
}
/** A turn about an axis of length 1. */
export const about = ([x, y, z]: Readonly<Vec3>, angle: number): Quat => { const s = Math.sin(angle / 2); return [x * s, y * s, z * s, Math.cos(angle / 2)]; };
/** The shortest turn from one direction to another, both of length 1. */
export function toward(a: Readonly<Vec3>, b: Readonly<Vec3>): Quat {
  const w = 1 + a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  if (w < 1e-6) { const side: Vec3 = Math.abs(a[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0]; return about(unit(cross(a, side)), Math.PI); }
  const [x, y, z] = cross(a, b), l = Math.hypot(x, y, z, w);
  return [x / l, y / l, z / l, w / l];
}
export const cross = (a: Readonly<Vec3>, b: Readonly<Vec3>): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const minus = (a: Readonly<Vec3>, b: Readonly<Vec3>): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const plus = (a: Readonly<Vec3>, b: Readonly<Vec3>, k = 1): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const dot = (a: Readonly<Vec3>, b: Readonly<Vec3>): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const unit = (v: Readonly<Vec3>): Vec3 => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
export const clamp = (x: number, a: number, b: number): number => Math.min(b, Math.max(a, x));
export const smooth = (a: number, b: number, x: number): number => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** The same angle between half a turn left and right. */
export const wrap = (a: number): number => a - Math.round(a / (2 * Math.PI)) * 2 * Math.PI;
/** Part of the way between two turns. */
export function between(a: Readonly<Quat>, b: Readonly<Quat>, t: number): Quat {
  const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -t : t, k = 1 - t, q: Quat = [a[0] * k + b[0] * s, a[1] * k + b[1] * s, a[2] * k + b[2] * s, a[3] * k + b[3] * s], l = Math.hypot(...q) || 1;
  return [q[0] / l, q[1] / l, q[2] / l, q[3] / l];
}

/** How a figure holds itself: the turn of each joint against the one before it, and where the hips are above its place, in metres of the motion's own body. */
export class Pose {
  readonly turns = new Float32Array(COUNT * 4);
  readonly hips = new Float32Array(3);
  copy({ turns, hips }: Pose): this { this.turns.set(turns); this.hips.set(hips); return this; }
  turn(j: number): Quat { const t = this.turns, i = j * 4; return [t[i]!, t[i + 1]!, t[i + 2]!, t[i + 3]!]; }

  /** Goes part of the way to another, wholly or from one joint to another. */
  blend(other: Pose, share: number, from = 0, to = COUNT): this {
    if (share <= 0) return this;
    const { turns: a, hips } = this, b = other.turns;
    if (from === 0) for (let k = 0; k < 3; k++) hips[k] = hips[k]! + (other.hips[k]! - hips[k]!) * share;
    for (let i = from * 4; i < to * 4; i += 4) {
      const s = a[i]! * b[i]! + a[i + 1]! * b[i + 1]! + a[i + 2]! * b[i + 2]! + a[i + 3]! * b[i + 3]! < 0 ? -share : share, k = 1 - share;
      const x = a[i]! * k + b[i]! * s, y = a[i + 1]! * k + b[i + 1]! * s, z = a[i + 2]! * k + b[i + 2]! * s, w = a[i + 3]! * k + b[i + 3]! * s, l = 1 / Math.hypot(x, y, z, w);
      a[i] = x * l; a[i + 1] = y * l; a[i + 2] = z * l; a[i + 3] = w * l;
    }
    return this;
  }
}

/** Where the joints of one body are. Everything is in the frame of the home, in metres. */
export class Rig {
  readonly at = new Float32Array(COUNT * 3);
  readonly turns = new Float32Array(COUNT * 4);
  readonly pose = new Pose();
  /** From joint to joint at rest. */
  private readonly offsets: Float32Array;
  readonly legs: readonly [number, number];
  readonly arms: readonly [number, number];
  /** Metres from the ground to the hips at rest. */
  readonly hipHeight: number;

  constructor(offsets: Float32Array, readonly scale: number) {
    this.offsets = offsets.map((v) => v * scale);
    const length = (j: number): number => Math.hypot(this.offsets[j * 3]!, this.offsets[j * 3 + 1]!, this.offsets[j * 3 + 2]!);
    this.legs = [length(LEGS[0].middle), length(LEGS[0].end)];
    this.arms = [length(ARMS[0].middle), length(ARMS[0].end)];
    this.hipHeight = this.offsets[1]!;
  }

  place(j: number): Vec3 { const a = this.at, i = j * 3; return [a[i]!, a[i + 1]!, a[i + 2]!]; }
  turn(j: number): Quat { const t = this.turns, i = j * 4; return [t[i]!, t[i + 1]!, t[i + 2]!, t[i + 3]!]; }
  /** A point that is fixed to a joint. */
  point(j: number, own: Readonly<Vec3>): Vec3 { return plus(this.place(j), turned(this.turn(j), own)); }

  /** Works out every joint for a body whose place is `root`, that faces `yaw` (0 to the south, a quarter turn to the east) and whose hips are at `hips` in its own frame. */
  stand(root: Readonly<Vec3>, yaw: number, hips: Readonly<Vec3>): void {
    const q = about([0, 1, 0], yaw), p = plus(root, turned(q, hips));
    this.at.set(p, 0); this.turns.set(times(q, this.pose.turn(0)), 0);
    this.follow(1, COUNT);
  }
  /** Moves the whole body as it is. */
  shift(by: Readonly<Vec3>): void { for (let i = 0; i < COUNT * 3; i++) this.at[i] = this.at[i]! + by[i % 3]!; }

  /** Gives a joint another turn in the frame of the home, and takes along what hangs on it. */
  set(j: number, turn: Readonly<Quat>): void {
    const up = PARENT[j]!;
    this.turns.set(turn, j * 4);
    if (up >= 0) this.pose.turns.set(times(back(this.turn(up)), turn), j * 4);
    this.follow(j + 1, END[j]!);
  }
  /** Turns a joint further in the frame of the home. */
  add(j: number, by: Readonly<Quat>): void { this.set(j, times(by, this.turn(j))); }

  private follow(from: number, to: number): void {
    const { at, turns, offsets } = this, own = this.pose.turns;
    for (let j = from; j < to; j++) {
      const p = PARENT[j]! * 4, x = turns[p]!, y = turns[p + 1]!, z = turns[p + 2]!, w = turns[p + 3]!, i = j * 4, k = j * 3, u = PARENT[j]! * 3;
      const ox = offsets[k]!, oy = offsets[k + 1]!, oz = offsets[k + 2]!, tx = 2 * (y * oz - z * oy), ty = 2 * (z * ox - x * oz), tz = 2 * (x * oy - y * ox);
      at[k] = at[u]! + ox + w * tx + y * tz - z * ty; at[k + 1] = at[u + 1]! + oy + w * ty + z * tx - x * tz; at[k + 2] = at[u + 2]! + oz + w * tz + x * ty - y * tx;
      const a = own[i]!, b = own[i + 1]!, c = own[i + 2]!, d = own[i + 3]!;
      turns[i] = w * a + x * d + y * c - z * b; turns[i + 1] = w * b - x * c + y * d + z * a; turns[i + 2] = w * c + x * b - y * a + z * d; turns[i + 3] = w * d - x * a - y * b - z * c;
    }
  }
}
