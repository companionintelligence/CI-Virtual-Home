import type { Vec3 } from '../scene/geometry/MeshBuilder';
import type { Body, Shape } from './Body';
import { Gait } from './Gait';
import type { ClipName, Motions } from './Motion';
import { about, ARMS, back, between, CHEST, clamp, cross, EYE_L, EYE_R, HEAD, joint, minus, NECK, plus, Pose, Rig, smooth, times, turned, unit, UPPER, wrap, type Quat } from './rig';
import type { Grip } from './Props';
import { reachArm, reachLeg } from './Reach';
import type { Footing, Walker } from './Walker';

/** What somebody does with body and hands, wherever that is. `lean`: with a hand on an edge. */
export type Act = 'none' | 'talk' | 'listen' | 'text' | 'call' | 'drink' | 'read' | 'work' | 'type' | 'lean' | 'water' | 'wave' | 'look' | 'show';
/** A thing in somebody's hands. */
export type Held = 'mug' | 'book' | 'phone' | 'can' | 'paper';
/** A place that a hand goes to, and what its palm is turned to there: down on a thing to take it, up under one that is given. */
export interface Touch { side: 0 | 1; at: Vec3; palm: 'down' | 'up' | 'ahead' | 'in' }
/** Somewhere to sit: the middle of where one sits, on top of the seat, and the way one faces. */
export interface Seat { at: Vec3; yaw: number }
/** An edge or a top that hands rest on: the point between them. */
export type Hands = Vec3;

type Place = [number, number, number];
/** Seconds in which one way of holding oneself gives way to the next. */
const FADE = 0.5;
/** Metres from the hips down to the seat, and from the feet of somebody seated back to the hips, of a body of the usual size. */
const OVER_SEAT = 0.118, FEET_AHEAD = 0.42;
/** Height of a seat from which on feet no longer stand on the floor, and where they rest then, over the floor. */
const HIGH_SEAT = 0.58, REST = 0.24;
/** How far eyes turn by themselves, and head and neck against the chest: radians. */
const EYES = 0.42, HEAD_TURN = 1.05, HEAD_DOWN = 0.5;
const CLIPS: Partial<Record<Act, ClipName>> = { talk: 'talk', listen: 'listen', text: 'text', call: 'call', drink: 'drink', work: 'work', type: 'work', wave: 'wave', look: 'look', show: 'talk' };
const CARRIES: Partial<Record<Act, Held>> = { text: 'phone', call: 'phone', drink: 'mug', read: 'book', water: 'can' };
const FINGERS = [0, 1].map((side) => ['thumb', 'index', 'middle', 'ring', 'little'].map((f) => joint(`${f}${side === 0 ? 'L' : 'R'}`))) as [number[], number[]];
const VISEMES: readonly Shape[] = ['aa', 'E', 'O', 'U', 'PP', 'FF', 'DD', 'CH', 'SS'];

/** One way of holding oneself after another, each fading into the next from wherever the last one was. */
class Layer {
  readonly pose = new Pose();
  private readonly from = new Pose();
  private readonly next = new Pose();
  private name: ClipName | null = null;
  private faded = 1;
  seconds = 0;
  constructor(private readonly motions: Motions) {}
  play(name: ClipName, at = 0): void { if (name === this.name) return; this.from.copy(this.pose); this.faded = this.name === null ? 1 : 0; this.name = name; this.seconds = at; }
  update(seconds: number): Pose {
    const clip = this.motions.clip(this.name ?? 'stand');
    this.seconds += seconds; this.faded = Math.min(1, this.faded + seconds / FADE);
    clip.sample(this.seconds, this.next);
    this.pose.copy(this.faded < 1 ? this.from : this.next);
    if (this.faded < 1) this.pose.blend(this.next, smooth(0, 1, this.faded));
    return this.pose;
  }
  get over(): boolean { return this.name !== null && !this.motions.clip(this.name).round && this.seconds >= this.motions.clip(this.name).seconds - FADE * 0.6; }
}
/** Goes to a number without a jump, fast at first. */
const ease = (now: number, to: number, rate: number, seconds: number): number => now + (to - now) * (1 - Math.exp(-rate * seconds));
const noise = (t: number, seed: number): number => Math.sin(t * 1.3 + seed * 7.1) * 0.5 + Math.sin(t * 0.71 + seed * 3.7) * 0.5;

/**
 * Has a body do what somebody does: stand and shift its weight, walk with its walker, sit down and get up, reach for a counter, hold things, look at something, speak. Every frame it works out one
 * way of holding itself from the recorded motions, then puts feet, hands and eyes where they belong.
 */
export class Figure {
  readonly rig: Rig;
  readonly gait: Gait;
  /** From standing, 0, to sitting, 1. */
  seated = 0;
  act: Act = 'none';
  /** What the hands are about, in the frame of the home. */
  hands: Hands | null = null;
  /** What the eyes are on. */
  gaze: Vec3 | null = null;
  /** Speaks. */
  speaking = false;
  /** How glad it looks: 0 to 1. */
  glad = 0.34;
  /** Carried while walking. */
  carries: Held | null = null;
  /** Holds a thing of a scene, which is drawn by whoever tells it. `wide`: metres between the palms. */
  bears: { grip: Grip; wide: number } | null = null;
  /** Holds it up, to read it or for somebody else to see. */
  shows = false;
  /** Eyes that a sheet is held up to, beside its own. */
  meets: Readonly<Vec3> | null = null;
  /** Where one hand, or for a box both, go now. */
  touch: Touch | null = null;
  /** What it points at. */
  points: Vec3 | null = null;
  private sign: { kind: 'nod' | 'shake'; seconds: number } | null = null;
  private readonly ratio: number;
  private readonly base: Layer;
  private readonly over: Layer;
  private readonly walk = new Pose();
  private readonly ends: { sit: [Vec3, Vec3]; rise: [Vec3, Vec3]; seated: Vec3; stand: Vec3 };
  private seat: Seat | null = null;
  private stage: 'up' | 'sitting' | 'down' | 'rising' = 'up';
  private arms = 0;
  private hold = [0, 0];
  private grip = [0, 0];
  private aimed = { yaw: 0, pitch: 0, eyes: 0, lids: 0 };
  private lean = 0;
  private time: number;
  private blink = 2;
  private mouth = new Map<Shape, number>();
  private syllable = 0;
  private spoken: Shape = 'aa';
  private readonly forward: readonly Quat[];
  private bob = 0;
  private glances = false;

  constructor(readonly body: Body, private readonly motions: Motions, readonly walker: Walker, footing: Footing, scale = 1, private readonly seed = 0.5) {
    this.rig = new Rig(body.offsets, scale);
    this.ratio = this.rig.hipHeight / motions.hipHeight;
    this.time = seed * 40; this.blink = 1 + seed * 3;
    this.base = new Layer(motions); this.over = new Layer(motions);
    this.base.play('stand', seed * 9); this.over.play('stand', seed * 9);
    this.gait = new Gait(motions, this.rig, body.measures, footing, walker);
    const pose = new Pose(), at = (name: ClipName, seconds: number): Vec3 => { motions.clip(name).sample(seconds, pose); return [pose.hips[0]!, pose.hips[1]!, pose.hips[2]!]; };
    this.ends = { sit: [at('sit', 0), at('sit', 99)], rise: [at('rise', 0), at('rise', 99)], seated: at('seated', 0), stand: at('stand', 0) };
    this.forward = body.rest;
    this.update(1e-3);
  }

  /** Metres of a body that stands. */
  get height(): number { return this.body.measures.height * this.rig.scale; }
  /** Metres in front of the middle of a seat where the feet of this body belong. */
  get before(): number { return FEET_AHEAD * this.rig.hipHeight / 0.92; }
  get sitting(): boolean { return this.stage !== 'up'; }
  /** It sits, and has come to rest. */
  get settled(): boolean { return this.stage === 'down'; }
  /** What is in the hands now. */
  get held(): Held | null { return this.bears ? null : CARRIES[this.act] ?? this.carries; }
  /** Where the eyes are. */
  get eye(): Vec3 { const a = this.rig.place(EYE_L), b = this.rig.place(EYE_R); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; }

  /** Sits down. The walker has to stand before the seat, with its back to it. */
  sit(seat: Seat): void { if (this.stage !== 'up') return; this.seat = seat; this.stage = 'sitting'; this.base.play('sit'); }
  /** Gets up again. */
  rise(): void { if (this.stage !== 'down') return; this.stage = 'rising'; this.base.play('rise'); }
  /** Yes or no, with the head. */
  signal(kind: 'nod' | 'shake'): void { this.sign = { kind, seconds: 0 }; }
  /** Metres that a hand is still away from where it goes. */
  get short(): number { const { touch } = this; return touch ? Math.hypot(...minus(this.rig.point(ARMS[touch.side].end, [0.09, 0.02, 0]), touch.at)) : 0; }
  /** Stands or sits at once, for a picture that begins in the middle. */
  settle(seat: Seat | null): void {
    this.seat = seat; this.stage = seat ? 'down' : 'up'; this.seated = seat ? 1 : 0;
    this.base.play(seat ? 'seated' : 'stand', this.seed * 6); this.base.update(9); this.gait.plant(this.walker);
    for (let i = 0; i < 90; i++) this.update(1 / 30);
  }

  update(seconds: number): void {
    const { rig, walker, gait, base, over, ratio, seat, act } = this, { pose } = rig;
    this.time += seconds;
    const clip = CLIPS[act], standing = this.stage === 'up';
    if (this.stage === 'sitting' && base.over) { this.stage = 'down'; base.play('seated', this.seed * 8); }
    if (this.stage === 'rising' && base.over) { this.stage = 'up'; this.seat = null; base.play('stand', this.seed * 9); }
    // A whole body moves with what its hands do, as long as it stands still.
    if (standing) base.play(clip && gait.walking < 0.05 ? clip : 'stand', act === 'work' || act === 'type' ? this.seed * 5 : 0);
    if (clip && !standing) over.play(clip);
    if (act === 'wave' && base.over) this.act = 'none';
    gait.update(seconds, walker);
    pose.copy(base.update(seconds));
    this.arms = ease(this.arms, clip && this.stage === 'down' ? 1 : 0, 5, seconds);
    const upper = over.update(seconds);
    if (this.arms > 0.01) pose.blend(upper, this.arms, CHEST, 36);
    // Where the hips are above the feet.
    const hips: Place = [(pose.hips[0]! - this.ends.stand[0]) * ratio, pose.hips[1]! * ratio, (pose.hips[2]! - this.ends.stand[2]) * ratio];
    if (seat && !standing) this.lower(hips, seat);
    if (gait.walking > 0) {
      this.motions.clip(gait.clip).sample(gait.seconds, this.walk);
      pose.blend(this.walk, gait.walking);
      const w = gait.walking, own = this.walk.hips;
      hips[0] += (own[0]! * ratio - hips[0]) * w; hips[1] += (own[1]! * ratio - hips[1]) * w; hips[2] += (own[2]! * ratio * 0.7 - hips[2]) * w;
    }
    // On a stair and over a threshold the ground comes up at once, and a body does not.
    this.bob = ease(this.bob, walker.at[1], gait.walking > 0.1 || walker.moving ? 14 : 30, seconds);
    if (Math.abs(this.bob - walker.at[1]) > 0.35) this.bob = walker.at[1];
    rig.stand([walker.at[0], this.bob, walker.at[2]], walker.yaw, hips);
    this.bend(seconds);
    if (standing) rig.shift([0, -gait.sink(rig, seconds), 0]);
    this.legs();
    this.handle(seconds);
    this.look(seconds);
    this.face(seconds);
    this.body.wear(rig);
  }

  /** Brings the recorded way down to a chair onto this one. */
  private lower(hips: Place, seat: Seat): void {
    const { walker, ratio, ends, stage, base } = this, size = this.rig.hipHeight / 0.92, s = Math.sin(walker.yaw), c = Math.cos(walker.yaw), dx = seat.at[0] - walker.at[0], dz = seat.at[2] - walker.at[2], pose = this.rig.pose;
    // In the frame of the body: left, up, ahead.
    const goal: Vec3 = [dx * c - dz * s, seat.at[1] - walker.at[1] + OVER_SEAT * size, dx * s + dz * c], own: Vec3 = [pose.hips[0]! * ratio, pose.hips[1]! * ratio, pose.hips[2]! * ratio];
    if (stage === 'down') { for (const k of [0, 1, 2] as const) hips[k] = goal[k] + (own[k] - ends.seated[k] * ratio) * 0.6; this.seated = 1; return; }
    const [from, to] = stage === 'sitting' ? ends.sit : [ends.rise[1], ends.rise[0]], total = this.motions.clip(stage === 'sitting' ? 'sit' : 'rise').seconds, done = clamp(base.seconds / total, 0, 1);
    // How far down it is, by the recorded height of the hips.
    const share = clamp((from[1] - pose.hips[1]!) / (from[1] - to[1]), 0, 1.15), back = clamp((from[2] - pose.hips[2]!) / (from[2] - to[2]), 0, 1.15);
    this.seated = clamp(stage === 'sitting' ? Math.max(share, done > 0.9 ? 1 : 0) : share, 0, 1);
    hips[0] = own[0] - from[0] * ratio + goal[0] * this.seated;
    hips[1] = from[1] * ratio + (goal[1] - from[1] * ratio) * share;
    hips[2] = goal[2] * back;
  }

  /** Leans over what the hands are about. */
  private bend(seconds: number): void {
    const { rig, walker, touch } = this, goal = touch?.at ?? (this.act === 'work' || this.act === 'lean' || this.act === 'type' ? this.hands : null), far = goal ? Math.hypot(goal[0] - walker.at[0], goal[2] - walker.at[2]) - (touch ? 0.5 : 0.36) : 0;
    // Down to a low table one goes with the back; a palm on an edge needs a little of it.
    const low = touch ? clamp((walker.at[1] + rig.hipHeight * (1 - this.seated * 0.5) - 0.12 - touch.at[1]) * 0.9, 0, 0.5) : 0;
    this.lean = ease(this.lean, clamp(far * 0.9, 0, touch ? 0.45 : 0.24) + low + (this.act === 'lean' && !touch ? 0.09 : 0), 4, seconds);
    if (this.lean < 0.003) return;
    const across: Vec3 = [Math.cos(walker.yaw), 0, -Math.sin(walker.yaw)];
    for (const j of [CHEST, UPPER]) rig.add(j, about(across, this.lean / 2));
  }

  private legs(): void {
    const { rig, gait, seat, walker } = this, high = seat && this.seated > 0 ? smooth(HIGH_SEAT - 0.1, HIGH_SEAT + 0.05, seat.at[1] - walker.at[1]) * smooth(0.5, 1, this.seated) : 0;
    for (const side of [0, 1] as const) {
      const { ankle, turn } = gait.feet[side];
      if (high === 0) { reachLeg(rig, side, ankle, turn); continue; }
      // On a high stool the heels are on its rest.
      const s = Math.sin(walker.yaw), c = Math.cos(walker.yaw), out = side === 0 ? 0.09 : -0.09, ahead = 0.24, up: Vec3 = [seat!.at[0] + s * ahead + c * out, walker.at[1] + REST + (side === 0 ? 0.03 : 0) + this.body.measures.ankle, seat!.at[2] + c * ahead - s * out];
      reachLeg(rig, side, plus(ankle, minus(up, ankle), high), times(about([c, 0, -s], 0.25 * high), turn));
    }
  }

  /** Puts the hands where they belong: on a counter, on keys, around what they hold. */
  private handle(seconds: number): void {
    const { rig, walker, act, hands, hold } = this, yaw = walker.yaw, s = Math.sin(yaw), c = Math.cos(yaw), held = this.held, chest = rig.place(UPPER);
    const from = (left: number, up: number, ahead: number): Vec3 => [chest[0] + c * left + s * ahead, chest[1] + up, chest[2] - s * left + c * ahead], way = (left: number, up: number, ahead: number): Vec3 => unit([c * left + s * ahead, up, -s * left + c * ahead]), size = rig.scale;
    const goals: ({ at: Vec3; turn: Quat; pole?: Vec3 } | null)[] = [null, null];
    for (const side of [0, 1] as const) {
      const out = side === 0 ? 1 : -1, wrist = rig.place(ARMS[side].end), shoulder = rig.place(ARMS[side].root), { touch, bears, points } = this;
      if (touch && (touch.side === side || bears?.grip === 'box')) {
        const wide = bears?.grip === 'box' ? out * bears.wide / 2 : 0, to: Vec3 = [touch.at[0] + c * wide, touch.at[1], touch.at[2] - s * wide], d = minus(to, shoulder), flat = Math.hypot(d[0], d[2]) || 1, level: Vec3 = [d[0] / flat, 0, d[2] / flat];
        const fingers = unit(plus(level, [0, 1, 0], touch.palm === 'down' ? -0.35 : touch.palm === 'ahead' ? 0.9 : 0.05)), inner: Vec3 = wide || touch.palm === 'in' ? way(-out, 0.15, 0) : touch.palm === 'down' ? [level[0] * 0.2, -1, level[2] * 0.2] : touch.palm === 'up' ? [-level[0] * 0.25, 1, -level[2] * 0.25] : [level[0], 0.1, level[2]];
        goals[side] = { at: plus(plus(to, fingers, -0.09), unit(inner), -0.02), turn: palm(fingers, inner), pole: way(out * 0.7, -1, -0.3) };
      } else if (points && side === this.pointing) {
        const d = unit(minus(points, shoulder)), long = (rig.arms[0] + rig.arms[1]) * 0.86;
        goals[side] = { at: plus(shoulder, d, long), turn: palm(d, unit([-out * c * 0.6, -0.8, out * s * 0.6])), pole: way(out * 0.6, -1, -0.2) };
      } else if (bears?.grip === 'cup' && this.act === 'drink') { /* The recorded arm lifts it. */ }
      else if (bears?.grip === 'box') goals[side] = { at: from(out * (bears.wide / 2 + 0.02), -0.3 * size + this.seated * 0.06, 0.27 * size), turn: palm(way(-out * 0.12, -0.05, 1), way(-out, 0.12, 0)), pole: way(out * 0.6, -1, -0.6) };
      else if (bears?.grip === 'sheet' && this.shows) goals[side] = { at: from(out * (bears.wide / 2 - 0.02) * size, -0.12 * size + 0.006 * noise(this.time, 1), 0.31 * size), turn: palm(way(-out * 0.45, 0.35, 0.75), way(-out * 0.35, 0.6, -0.55)), pole: way(out * 0.5, -1, -0.3) };
      else if (bears && side === 1) goals[side] = { at: from(-0.17 * size, (bears.grip === 'stick' ? -0.27 : -0.21) * size + (this.shows ? 0.09 : 0) + 0.005 * noise(this.time * 0.7, 2), (this.shows ? 0.34 : 0.27) * size), turn: bears.grip === 'sheet' ? palm(way(0.55, 0.15, 0.8), way(0.1, 0.75, -0.6)) : palm(way(0.3, 0.1, 1), way(1, 0, 0)), pole: way(-0.45, -1, -0.35) };
      else if (hands && (act === 'work' || act === 'type')) {
        // The recorded hands work at a table; theirs is moved to where this one is.
        const calm = act === 'type' ? 0.25 : 0.7, width = act === 'type' ? 0.1 : 0.15, reachy = act === 'type' ? 0.035 : 0.055, mid = { left: out * (side === 0 ? 0.075 : 0.17), up: 1, ahead: 0.31 }, w = this.local(wrist), swing: Vec3 = [(w[0] - mid.left) * calm, Math.max(0, w[1] - (this.rig.hipHeight + 0.07)) * calm, (w[2] - mid.ahead) * calm];
        const at: Vec3 = [hands[0] + c * (out * width + clamp(swing[0], -0.1, 0.1)) + s * clamp(swing[2], -0.1, 0.1) - s * 0.1, hands[1] + reachy + clamp(swing[1], 0, 0.16) + (act === 'type' ? 0.006 * noise(this.time * 9, side) : 0), hands[2] - s * (out * width + clamp(swing[0], -0.1, 0.1)) + c * clamp(swing[2], -0.1, 0.1) - c * 0.1];
        goals[side] = { at, turn: palm(way(-out * 0.35, -0.12, 1), way(-out * 0.12, -1, 0)) };
      } else if (hands && act === 'lean' && this.sitting) goals[side] = { at: [hands[0] + c * out * (side === 0 ? 0.13 : 0.05) - s * (side === 0 ? 0.13 : 0.08), hands[1] + 0.035, hands[2] - s * out * (side === 0 ? 0.13 : 0.05) - c * (side === 0 ? 0.13 : 0.08)], turn: palm(way(-out * 0.75, -0.08, 0.7), way(-out * 0.1, -1, 0)), pole: way(out * 0.8, -1, -0.3) };
      else if (hands && act === 'lean' && side === 0) goals[side] = { at: [hands[0] + c * 0.2 - s * 0.13, hands[1] + 0.03, hands[2] - s * 0.2 - c * 0.13], turn: palm(way(-0.25, -0.15, 1), way(0, -1, 0)) };
      else if (act === 'read') goals[side] = { at: from(out * 0.115 * size, -0.13 * size + 0.006 * noise(this.time, 1), 0.3 * size), turn: palm(way(-out * 0.45, 0.35, 0.75), way(-out * 0.35, 0.6, -0.55)), pole: way(out * 0.5, -1, -0.3) };
      else if (side === 1 && held === 'can') { const tilt = act === 'water' ? 0.62 : 0; goals[side] = act === 'water' ? { at: from(-0.14, -0.02, 0.4), turn: palm(way(0.1, -0.35 - tilt * 0.4, 0.9), way(1, 0, 0)), pole: way(-0.8, -0.6, -0.2) } : null; }
      else if (side === 1 && held === 'mug' && act !== 'drink') goals[side] = { at: from(-0.16 * size, -0.22 * size, 0.27 * size), turn: palm(way(0.3, 0.1, 1), way(1, 0, 0)), pole: way(-0.45, -1, -0.35) };
      else if (side === 1 && held === 'phone' && act === 'none') goals[side] = null;
      // A page is held up for whoever listens, while the other hand goes on talking.
      else if (side === 0 && held === 'paper') goals[side] = { at: from(0.17 * size, (this.glances ? -0.02 : -0.09) * size + 0.008 * noise(this.time * 1.6, 2), 0.31 * size), turn: palm(way(-0.55, 0.5, 0.65), way(-0.45, 0.35, -0.8)), pole: way(0.6, -1, -0.3) };
      hold[side] = ease(hold[side]!, goals[side] ? 1 : 0, 6, seconds);
      const before = this.last[side], goal = goals[side] ?? (before && { at: this.global(before.at), turn: times(about([0, 1, 0], yaw), before.turn) });
      if (goals[side]) {
        // From one thing to the next a hand goes at its own pace; one that works keeps up with what is recorded.
        const { at, turn, pole } = goals[side]!, before = this.last[side], k = before && hold[side]! > 0.06 && (!hands || this.touch || this.bears) ? 1 - Math.exp(-9 * seconds) : 1, was = before ? this.global(before.at) : at, now = plus(was, minus(at, was), k);
        this.last[side] = { at: this.local(now), turn: before && k < 1 ? between(times(about([0, 1, 0], yaw), before.turn), turn, k) : turn, ...(pole && { pole }) };
        goals[side] = { at: now, turn: this.last[side]!.turn, ...(pole && { pole }) };
        this.last[side]!.turn = times(about([0, 1, 0], -yaw), goals[side]!.turn);
      }
      if (goal && hold[side]! > 0.01) {
        const k = smooth(0, 1, hold[side]!), turn = rig.turn(ARMS[side].end);
        reachArm(rig, side, plus(wrist, minus(goal.at, wrist), k), between(turn, goal.turn, k), (goal as { pole?: Vec3 }).pole ?? way(out * 0.4, -1, -0.5));
      }
      // Fingers close around what they hold.
      const grip = this.bears?.grip, closes = this.points && side === this.pointing ? 0.9 : this.touch && !this.bears ? 0.2 : grip === 'box' ? 0.12 : grip === 'sheet' ? (side === 1 || this.shows ? 0.4 : 0) : grip && side === 1 ? (grip === 'stick' ? 1 : clamp(1.15 - this.bears!.wide * 3.4, 0.35, 0.9)) : (held === 'mug' && side === 1) || (held === 'can' && side === 1) ? 1 : held === 'phone' && side === 1 ? 0.55 : held === 'book' || (held === 'paper' && side === 0) ? 0.35 : 0;
      this.grip[side] = ease(this.grip[side]!, closes, 8, seconds);
      if (this.grip[side]! > 0.02) this.close(side, this.grip[side]!, this.points !== null && side === this.pointing);
    }
  }
  private readonly last: ({ at: Vec3; turn: Quat; pole?: Vec3 } | null)[] = [null, null];

  /** The hand that points: the one on the side of what it points at, unless it is full. */
  private get pointing(): 0 | 1 { const { points, bears } = this; return points && (bears || this.local(points)[0] > 0.1) ? 0 : 1; }
  private global([left, up, ahead]: Readonly<Vec3>): Vec3 { const { at: o, yaw } = this.walker, s = Math.sin(yaw), c = Math.cos(yaw); return [o[0] + c * left + s * ahead, o[1] + up, o[2] - s * left + c * ahead]; }
  /** A place in the frame of the body: left, up, ahead. */
  private local(at: Readonly<Vec3>): Vec3 { const { at: o, yaw } = this.walker, s = Math.sin(yaw), c = Math.cos(yaw), dx = at[0] - o[0], dz = at[2] - o[2]; return [dx * c - dz * s, at[1] - o[1], dx * s + dz * c]; }

  private close(side: 0 | 1, share: number, pointing = false): void {
    const { rig } = this;
    FINGERS[side].forEach((root, i) => {
      if (pointing && i === 1) return;
      // A finger bends toward the palm, about the axis across it; a thumb comes over to meet the others.
      const axis: Vec3 = i === 0 ? [0.4, side === 0 ? -0.6 : 0.6, 0] : [0, 0, 1], bend = i === 0 ? 0.45 : 0.75 + i * 0.05, far = i === 0 ? 0.4 : 1.05;
      const now = rig.pose.turn(root), next = rig.pose.turn(root + 1), a = unit(axis);
      rig.pose.turns.set(between(now, about(a, bend), share * (i === 0 ? 0 : 1)), root * 4); rig.pose.turns.set(between(next, about(a, far), share), (root + 1) * 4);
    });
    const hand = ARMS[side].end; rig.set(hand, rig.turn(hand));
  }

  /** Turns the eyes to what they are on, then the head, then the chest. */
  private look(seconds: number): void {
    // Whoever tells from a page looks up from it, and down again.
    this.glances = this.act === 'show' && this.held === 'paper' && this.time % 7.4 < 1.5;
    const { rig, aimed, walker } = this, eye = this.eye, ahead = turned(times(rig.turn(HEAD), back(this.forward[HEAD]!)), [0, 0, 1]), yawNow = Math.atan2(ahead[0], ahead[2]), pitchNow = Math.asin(clamp(ahead[1], -1, 1));
    let yaw = 0, pitch = 0, eyes = 0, lids = 0;
    const at = (this.glances ? plus(rig.place(ARMS[0].end), [0, 0.06, 0]) : this.gaze) ?? (this.bears?.grip === 'sheet' && this.shows ? this.reading() : this.act === 'read' || this.act === 'text' ? this.reading() : (this.act === 'work' || this.act === 'type') && this.hands ? plus(this.hands, [0, 0.05, 0]) : null);
    if (at) {
      const d = minus(at, eye), wantYaw = clamp(wrap(Math.atan2(d[0], d[2]) - walker.yaw), -1.5, 1.5), wantPitch = Math.atan2(d[1], Math.hypot(d[0], d[2])), headYaw = clamp(wantYaw, -HEAD_TURN, HEAD_TURN), headPitch = clamp(wantPitch, -HEAD_DOWN, 0.4);
      // A head stops a little short of what it looks at, and the eyes do the rest.
      yaw = wrap(headYaw * 0.88 - wrap(yawNow - walker.yaw)); pitch = headPitch * 0.8 - pitchNow;
      eyes = clamp(wrap(wantYaw - wrap(yawNow + aimed.yaw - walker.yaw)), -EYES, EYES); lids = clamp(wantPitch - pitchNow - aimed.pitch, -0.4, 0.25);
    } else { eyes = 0.1 * noise(this.time * 0.8, this.seed) ; lids = -0.03; }
    // Eyes are there in a tenth of a second, heads take their time.
    const turn = 4.2; aimed.yaw = ease(aimed.yaw, yaw, turn, seconds); aimed.pitch = ease(aimed.pitch, pitch, turn, seconds); aimed.eyes = ease(aimed.eyes, eyes, 22, seconds); aimed.lids = ease(aimed.lids, lids, 22, seconds);
    let turns = aimed.yaw, tips = aimed.pitch;
    if (this.sign) {
      const { sign } = this, long = sign.kind === 'nod' ? 0.9 : 1.15, t = (sign.seconds += seconds) / long, swing = Math.sin(Math.PI * clamp(t, 0, 1));
      if (sign.kind === 'nod') tips -= 0.17 * swing * (0.5 - 0.5 * Math.cos(t * 4 * Math.PI)); else turns += 0.22 * swing * Math.sin(t * 5 * Math.PI);
      if (t >= 1) this.sign = null;
    }
    for (const [j, share] of [[UPPER, 0.12], [NECK, 0.33], [HEAD, 0.55]] as const) {
      const facingYaw = yawNow + aimed.yaw * share, across: Vec3 = [Math.cos(facingYaw), 0, -Math.sin(facingYaw)];
      // The chest only takes part when somebody stands or sits with free hands.
      if (j === UPPER && (this.hold[0]! > 0.1 || this.hold[1]! > 0.1)) continue;
      rig.add(j, times(about([0, 1, 0], (j === UPPER ? aimed.yaw : turns) * share), about(across, -tips * (j === UPPER ? 0 : j === NECK ? 0.35 : 0.65))));
    }
    const h = turned(times(rig.turn(HEAD), back(this.forward[HEAD]!)), [1, 0, 0]), up = turned(times(rig.turn(HEAD), back(this.forward[HEAD]!)), [0, 1, 0]);
    for (const j of [EYE_L, EYE_R]) rig.add(j, times(about(up, aimed.eyes), about(h, -aimed.lids)));
  }
  /** What a reader has in his hands. */
  private reading(): Vec3 { const a = this.rig.place(ARMS[0].end), b = this.rig.place(ARMS[1].end); return this.act === 'read' || this.shows ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.1, (a[2] + b[2]) / 2] : plus(b, [0, 0.08, 0]); }

  private face(seconds: number): void {
    const { body, aimed } = this, t = this.time;
    this.blink -= seconds;
    const lid = this.blink < 0.16 ? Math.sin(Math.PI * clamp(1 - this.blink / 0.16, 0, 1)) : 0, down = clamp(-aimed.lids * 1.6, 0, 0.6);
    if (this.blink < 0) this.blink = 1.6 + 2.6 * (0.5 + 0.5 * Math.sin(t * 12.9898 + this.seed * 78.2));
    body.shape('blinkL', Math.min(1, lid + down * 0.25)); body.shape('blinkR', Math.min(1, lid + down * 0.25)); body.shape('lower', down);
    const warm = this.glad + (this.speaking ? 0.08 : 0);
    body.shape('smile', warm); body.shape('cheek', warm * 0.5); body.shape('raise', this.speaking ? clamp(0.2 * noise(t * 1.4, this.seed), 0, 1) : 0.02); body.shape('frown', this.act === 'read' || this.act === 'type' || this.act === 'text' ? 0.12 : 0);
    if (this.speaking) {
      this.syllable -= seconds;
      if (this.syllable <= 0) { const r = Math.abs(Math.sin(t * 91.7 + this.seed * 13)); this.syllable = 0.09 + r * 0.1; this.spoken = r > 0.86 ? 'PP' : VISEMES[Math.floor(r * 97) % VISEMES.length]!; }
    }
    for (const v of VISEMES) { const now = ease(this.mouth.get(v) ?? 0, this.speaking && v === this.spoken ? 0.62 : 0, 20, seconds); if (now > 0.004 || (this.mouth.get(v) ?? 0) > 0) { this.mouth.set(v, now < 0.004 ? 0 : now); body.shape(v, now < 0.004 ? 0 : now); } }
    body.face();
  }
}
/** The turn of a hand whose fingers point one way and whose palm faces another. */
export function palm(fingers: Readonly<Vec3>, inside: Readonly<Vec3>): Quat {
  const x = unit(fingers), z = unit(cross(x, inside)), y = cross(z, x), m = [x, y, z], [a, e, i] = [x[0], y[1], z[2]], w = Math.sqrt(Math.max(0, 1 + a + e + i)) / 2;
  if (w > 0.05) return [(y[2] - z[1]) / (4 * w), (z[0] - x[2]) / (4 * w), (x[1] - y[0]) / (4 * w), w];
  const k = a > e && a > i ? 0 : e > i ? 1 : 2, n = (k + 1) % 3, l = (k + 2) % 3, r = Math.sqrt(Math.max(1e-9, 1 + m[k]![k]! - m[n]![n]! - m[l]![l]!)), q: Quat = [0, 0, 0, (m[n]![l]! - m[l]![n]!) / (2 * r)];
  q[k] = r / 2; q[n] = (m[k]![n]! + m[n]![k]!) / (2 * r); q[l] = (m[k]![l]! + m[l]![k]!) / (2 * r);
  return q;
}
