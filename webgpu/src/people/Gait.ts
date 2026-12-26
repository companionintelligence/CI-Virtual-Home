import type { Vec3 } from '../scene/geometry/MeshBuilder';
import type { Measures } from './Body';
import type { ClipName, Motions } from './Motion';
import { about, between, clamp, LEGS, Pose, Rig, smooth, times, turned, wrap, type Quat } from './rig';
import type { Footing, Walker } from './Walker';

/** Pictures of a round of walking that are looked at beforehand. */
const PHASES = 60;
/** Where between touching down and lifting off a foot stands flat: share of the time it stands. */
const FLAT = 0.38;
/** Seconds of a single step in place, and how far a foot may be from where it belongs before it takes one: metres, radians. */
const STEP_TIME = 0.42, OFF = 0.09, OFF_TURN = 0.42;
/** Metres that two treads of a stair rise: on a stair each foot goes from one tread to the next but one. */
const TWO_TREADS = 0.38;
type Side = 0 | 1;

/** How the feet of one body go through a walk: of the ankle, in the frame of the body, with how far it has come since the round began. */
class Steps {
  readonly travel: number;
  readonly seconds: number;
  readonly stands: readonly [readonly [number, number], readonly [number, number]];
  private readonly at: readonly [Float32Array, Float32Array];
  private readonly turns: readonly [Quat[], Quat[]];

  constructor(motions: Motions, readonly clip: ClipName, scratch: Rig, ratio: number) {
    const { travel, seconds, stands } = motions.clip(clip), pose = scratch.pose;
    this.travel = travel * ratio; this.seconds = seconds; this.stands = stands;
    this.at = [new Float32Array((PHASES + 1) * 3), new Float32Array((PHASES + 1) * 3)]; this.turns = [[], []];
    for (let k = 0; k <= PHASES; k++) {
      motions.clip(clip).sample(k === PHASES ? 0 : seconds * k / PHASES, pose);
      scratch.stand([0, 0, 0], 0, [pose.hips[0]! * ratio, pose.hips[1]! * ratio, pose.hips[2]! * ratio]);
      for (const side of [0, 1] as const) { this.at[side].set(scratch.place(LEGS[side].end), k * 3); this.turns[side].push(scratch.turn(LEGS[side].end)); }
    }
  }

  /** The ankle against the body. */
  place(side: Side, phase: number): Vec3 { const p = (phase - Math.floor(phase)) * PHASES, k = Math.min(PHASES - 1, Math.floor(p)), t = p - k, a = this.at[side], v = (c: number): number => a[k * 3 + c]! + (a[k * 3 + 3 + c]! - a[k * 3 + c]!) * t; return [v(0), v(1), v(2)]; }
  /** The ankle on ground that lies still. */
  ground(side: Side, phase: number): Vec3 { const [x, y, z] = this.place(side, phase); return [x, y, z + phase * this.travel]; }
  turn(side: Side, phase: number): Quat { const p = (phase - Math.floor(phase)) * PHASES, k = Math.min(PHASES - 1, Math.floor(p)); return between(this.turns[side][k]!, this.turns[side][k + 1]!, p - k); }
  flat(side: Side): number { const [a, b] = this.stands[side]; return a + (b - a) * FLAT; }
}

interface Foot {
  /** Where the ankle is when the foot stands flat, at the height of the ground, and which way the toes point. */ at: Vec3; yaw: number;
  /** In the air: how far through its step, and where it began. */ swing: number | null; from: Vec3; fromTurn: Quat; to: Vec3; toYaw: number; /** Seconds of a step in place; 0 for one of a walk. */ own: number; high: number; /** Share of its way through the air that it does not take: the first step from standing is half a step. */ skip: number;
  /** What it does now. */ ankle: Vec3; turn: Quat;
}

/**
 * Puts one foot before the other. A foot that has touched down stays exactly where it is and only rolls from the heel to the toes, whatever the body above it does, and the next one goes to where
 * the body will be by then. So nothing slides, on level ground, in a curve, on a stair, or when somebody stops, turns or takes a step back.
 */
export class Gait {
  /** How far through a round of walking, for the rest of the body. */
  phase = 0;
  /** From standing, 0, to walking, 1. */
  walking = 0;
  readonly feet: readonly [Foot, Foot];
  private readonly walks: Readonly<Record<'walk' | 'stroll', Steps>>;
  private steps: Steps;
  private drop = 0;
  private readonly ankle: number;
  private readonly heel: number;
  private readonly tip: number;
  /** Turn of each foot where it stands flat, against the body. */
  private readonly level: readonly [Quat, Quat];
  /** Half the width at which feet stand. */
  private readonly half: number;

  constructor(motions: Motions, rig: Rig, measures: Measures, private readonly footing: Footing, walker: Pick<Walker, 'at' | 'yaw'>) {
    const scratch = Object.create(rig) as Rig, ratio = rig.hipHeight / motions.hipHeight;
    // The same body, held for a moment to be measured.
    Object.assign(scratch, { at: new Float32Array(rig.at.length), turns: new Float32Array(rig.turns.length), pose: new Pose() });
    this.walks = { walk: new Steps(motions, 'walk', scratch, ratio), stroll: new Steps(motions, 'stroll', scratch, ratio) };
    this.steps = this.walks.stroll;
    this.ankle = measures.ankle * rig.scale; this.heel = measures.heel * rig.scale; this.tip = measures.tip * rig.scale;
    motions.clip('stand').sample(0, scratch.pose); scratch.stand([0, 0, 0], 0, [0, rig.hipHeight, 0]);
    this.level = [this.steps.turn(0, this.steps.flat(0)), this.steps.turn(1, this.steps.flat(1))];
    this.half = clamp(Math.abs(scratch.place(LEGS[0].end)[0] - scratch.place(LEGS[1].end)[0]) / 2, 0.08, 0.12);
    this.feet = [0, 1].map((side): Foot => { const at = this.home(side as Side, walker.at, walker.yaw); return { at, yaw: walker.yaw, swing: null, from: at, fromTurn: [0, 0, 0, 1], to: at, toYaw: walker.yaw, own: 0, high: 0, skip: 0, ankle: at, turn: [0, 0, 0, 1] }; }) as unknown as [Foot, Foot];
    this.plant(walker);
  }

  /** Seconds into the recorded walk. */
  get seconds(): number { return (this.phase - Math.floor(this.phase)) * this.steps.seconds; }
  get clip(): ClipName { return this.steps.clip; }
  /** Both feet are on the ground. */
  get still(): boolean { return this.feet[0].swing === null && this.feet[1].swing === null; }

  /** Stands both feet beside each other under the body at once. */
  plant({ at, yaw }: Pick<Walker, 'at' | 'yaw'>): void {
    this.walking = 0; this.drop = 0;
    this.feet.forEach((foot, side) => { foot.at = this.home(side as Side, at, yaw); foot.yaw = yaw; foot.swing = null; this.rest(foot, side as Side, 0); });
  }

  update(seconds: number, walker: Walker): void {
    const { feet } = this, cruise = this.steps.travel / this.steps.seconds, wants = !walker.shuffling && walker.speed > 0.03 && (walker.left > 0.06 || walker.speed > 0.2);
    // A step in place that is under way is finished before the walk begins, or the feet would come out of time with it.
    const going = wants && (this.walking > 0 || this.still);
    if (going && this.walking === 0 && this.still) {
      this.steps = walker.left > 5 && walker.pace > 0.95 ? this.walks.walk : this.walks.stroll;
      // The foot that is farther behind goes first.
      const [sx, sz] = [Math.sin(walker.yaw), Math.cos(walker.yaw)], along = feet.map((f) => (f.at[0] - walker.at[0]) * sx + (f.at[2] - walker.at[2]) * sz), first = along[0]! <= along[1]! ? 0 : 1, other = (1 - first) as Side, { steps } = this, [down, up] = steps.stands[other], lifts = steps.stands[first][1], air = steps.stands[first][0] + 1 - lifts;
      // The other foot bears the body meanwhile, so the walk begins at the moment at which it stands like that.
      let best = Infinity, from = lifts;
      for (let k = 0; k <= 24; k++) { const phase = down + (up - down) * k / 24, through = phase - lifts - Math.floor(phase - lifts), off = Math.abs(steps.place(other, phase)[2] - along[other]!); if (through < air * 0.7 && off < best) { best = off; from = phase - Math.floor(phase - lifts); } }
      this.phase = from; this.lift(feet[first], 0, clamp((from - lifts - Math.floor(from - lifts)) / air, 0, 0.7));
    }
    const share = clamp(walker.speed / cruise, 0, 1.15), stairs = this.slope(walker), stride = Math.min(this.steps.travel * (0.42 + 0.58 * Math.min(1, share)), stairs > 0.25 ? TWO_TREADS / stairs : Infinity), open = feet.some((f) => f.swing !== null && f.own === 0);
    // A step that has begun is brought to its end, even when the body stops.
    let rate = going || open ? Math.max(walker.speed / stride, open ? 0.62 / this.steps.seconds : 0) : 0;
    // Quicker steps when the body gets ahead of the foot that bears it, as after a sharp turn or a sudden start.
    if (going) feet.forEach((f) => { if (f.swing !== null) return; const late = Math.hypot(f.at[0] - walker.at[0], f.at[2] - walker.at[2]) - 0.36 * this.steps.travel; if (late > 0 && (f.at[0] - walker.at[0]) * Math.sin(walker.yaw) + (f.at[2] - walker.at[2]) * Math.cos(walker.yaw) < 0) rate *= 1 + Math.min(1.5, late * 10); });
    const before = this.phase;
    this.phase += rate * seconds;
    this.walking = clamp(this.walking + clamp((going ? smooth(0, 0.55, walker.speed) : 0) - this.walking, -2.6 * seconds, 3.4 * seconds), 0, 1);
    for (const side of [0, 1] as const) {
      const foot = feet[side], [down, up] = this.steps.stands[side], air = down + 1 - up;
      if (foot.swing === null) {
        const off = this.phase - up, was = before - up;
        if (going && Math.floor(off) > Math.floor(was) && feet[1 - side]!.swing === null) this.lift(foot, 0);
        else if (!going && !open && feet[1 - side]!.swing === null) this.settle(foot, side, walker);
      }
      if (foot.swing === null) { const from = Math.floor(this.phase - down) + down; this.rest(foot, side, clamp(this.phase - from, 0, up - down) + down); continue; }
      const step = foot.own > 0 ? seconds / foot.own : rate * seconds / (air * (1 - foot.skip));
      foot.swing = Math.min(1, foot.swing + step);
      if (foot.swing < 0.86) this.aim(foot, side, walker, stride, rate, air);
      this.fly(foot, side, up, air);
      if (foot.swing >= 1) { foot.at = foot.to; foot.yaw = foot.toYaw; foot.swing = null; if (foot.own === 0) this.rest(foot, side, down); else { foot.own = 0; this.rest(foot, side, this.steps.flat(side)); } }
    }
  }

  /** Metres that the hips have to come down so that both feet reach the ground. */
  sink(rig: Rig, seconds: number): number {
    const long = (rig.legs[0] + rig.legs[1]) * 0.988;
    let need = 0;
    this.feet.forEach(({ ankle, swing }, side) => {
      const [x, y, z] = rig.place(LEGS[side as Side].root), wide = Math.hypot(ankle[0] - x, ankle[2] - z), room = Math.sqrt(Math.max(0.01, long * long - wide * wide));
      need = Math.max(need, (y - ankle[1] - room) * (swing === null ? 1 : smooth(0.55, 1, swing)));
    });
    // Down as fast as it takes, up again gently.
    this.drop = need > this.drop ? this.drop + (need - this.drop) * Math.min(1, seconds * 24) : Math.max(need, this.drop - seconds * 0.35);
    return this.drop;
  }

  /** How steep the way is around the body: metres up or down for each metre along. */
  private slope(walker: Walker): number { return walker.moving ? Math.max(...[0.1, 0.35].map((s) => Math.abs(walker.ahead(s + 0.25).at[1] - walker.ahead(s).at[1]) / 0.25)) : 0; }

  private home(side: Side, at: Readonly<Vec3>, yaw: number): Vec3 {
    const out = side === 0 ? 1 : -1, x = at[0] + Math.cos(yaw) * this.half * out, z = at[2] - Math.sin(yaw) * this.half * out;
    return this.footing.find([x, at[1], z], yaw, this.heel, this.tip);
  }

  private lift(foot: Foot, own: number, skip = 0): void { foot.swing = 0; foot.skip = skip; foot.own = own; foot.from = [...foot.ankle]; foot.fromTurn = [...foot.turn]; }

  /** Takes a step in place when the foot is not where it belongs. */
  private settle(foot: Foot, side: Side, walker: Walker): void {
    const lead = 0.3, at: Vec3 = [walker.at[0] + walker.drift[0] * lead, walker.at[1], walker.at[2] + walker.drift[1] * lead], other = this.feet[1 - side]!, off = (f: Foot, s: Side): number => { const h = this.home(s, at, walker.yaw); return Math.hypot(h[0] - f.at[0], h[2] - f.at[2]) / OFF + Math.abs(wrap(walker.yaw - f.yaw)) / OFF_TURN; }, own = off(foot, side), moving = walker.moving;
    if (own < (moving ? 1 : 0.5) || off(other, (1 - side) as Side) > own + 1e-6) return;
    this.lift(foot, STEP_TIME);
    foot.to = this.home(side, at, walker.yaw); foot.toYaw = walker.yaw; foot.high = 0.05;
  }

  /** Where the step will end: under where the body will be then. */
  private aim(foot: Foot, side: Side, walker: Walker, stride: number, rate: number, air: number): void {
    const [down] = this.steps.stands[side];
    if (foot.own > 0) {
      const lead = foot.own * (1 - foot.swing!) + 0.15, { yaw } = walker.moving ? walker.ahead(0) : walker, by = clamp(wrap(yaw - walker.yaw), -0.5, 0.5);
      foot.to = this.home(side, [walker.at[0] + walker.drift[0] * lead, walker.at[1], walker.at[2] + walker.drift[1] * lead], walker.yaw + by); foot.toYaw = walker.yaw + by;
      return;
    }
    // The body goes on for the rest of the step, and is then as far behind the foot as in the recorded walk.
    const rest = air * (1 - foot.skip) * (1 - foot.swing!) * stride, { at, yaw, left } = walker.ahead(rate > 0 ? rest : 0), flat = this.steps.flat(side), [x] = this.steps.place(side, flat), [, , z] = this.steps.place(side, down), [, , rolled] = this.steps.ground(side, flat), [, , struck] = this.steps.ground(side, down);
    const ahead = (z + rolled - struck) * stride / this.steps.travel * clamp(left / 0.45, 0, 1), out = Math.sign(x) * Math.max(Math.abs(x), this.half * 0.8), s = Math.sin(yaw), c = Math.cos(yaw);
    const to = walker.ahead(rest + ahead), level = to.left > 0 ? to.at[1] : at[1];
    foot.to = this.footing.find([at[0] + c * out + s * ahead, level, at[2] - s * out + c * ahead], yaw, this.heel, this.tip); foot.toYaw = yaw;
    const over = this.footing.over(foot.at, foot.to);
    const climb = foot.to[1] - foot.at[1];
    foot.high = Math.max(0, over - Math.max(foot.at[1], foot.to[1])) + (climb > 0 ? climb * 0.3 : -climb * 0.1);
  }

  /** On the ground: it rolls over heel and toes about a point that stays. */
  private rest(foot: Foot, side: Side, phase: number): void {
    const { steps } = this, flat = steps.flat(side), g = steps.ground(side, phase), f = steps.ground(side, flat), k = this.walking, s = Math.sin(foot.yaw), c = Math.cos(foot.yaw), dx = (g[0] - f[0]) * k, dz = (g[2] - f[2]) * k;
    foot.ankle = [foot.at[0] + c * dx + s * dz, foot.at[1] + this.ankle + (g[1] - f[1]) * k, foot.at[2] - s * dx + c * dz];
    foot.turn = times(about([0, 1, 0], foot.yaw), between(this.level[side], steps.turn(side, phase), k));
  }

  /** In the air. */
  private fly(foot: Foot, side: Side, up: number, air: number): void {
    const { steps } = this, t = foot.swing!, first = up + air * foot.skip, phase = first + (up + air - first) * t, a = steps.ground(side, first), b = steps.ground(side, up + air), g = steps.ground(side, phase), flat = steps.ground(side, steps.flat(side)), strike = steps.ground(side, up + air - 1);
    const own = foot.own > 0, u = own ? smooth(0, 1, t) : clamp((g[2] - a[2]) / Math.max(0.01, b[2] - a[2]), 0, 1), k = own ? 0 : this.walking, s = Math.sin(foot.toYaw), c = Math.cos(foot.toYaw), dx = (strike[0] - flat[0]) * k, dz = (strike[2] - flat[2]) * k;
    const end: Vec3 = [foot.to[0] + c * dx + s * dz, foot.to[1] + this.ankle + (strike[1] - flat[1]) * k, foot.to[2] - s * dx + c * dz], rises = end[1] > foot.from[1] + 0.05, falls = end[1] < foot.from[1] - 0.05;
    // Up a stair the foot is over the tread before it goes forward, and down it leaves the edge behind first.
    const uy = rises ? smooth(0, 0.7, t) : falls ? smooth(0.35, 1, t) : u, forward = rises ? smooth(0.12, 1, t) : falls ? smooth(0, 0.8, t) : u, bump = own ? foot.high * Math.sin(Math.PI * t) : Math.max(0, g[1] - (a[1] + (b[1] - a[1]) * u)) * (rises ? 0.55 : falls ? 0.3 : Math.max(0.5, k)) + foot.high * Math.sin(Math.PI * Math.min(1, t * 1.15)) ;
    foot.ankle = [foot.from[0] + (end[0] - foot.from[0]) * forward, foot.from[1] + (end[1] - foot.from[1]) * uy + bump, foot.from[2] + (end[2] - foot.from[2]) * forward];
    const recorded = times(about([0, 1, 0], foot.toYaw), between(this.level[side], steps.turn(side, phase), rises || falls ? k * 0.6 : k));
    foot.turn = between(foot.fromTurn, recorded, smooth(0, own ? 1 : 0.35, t));
  }
}
/** Where the toes of a foot point to. */
export const toes = (turn: Readonly<Quat>): Vec3 => turned(turn, [0, 0, 1]);
