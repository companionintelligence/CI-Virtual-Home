import type { Vec3 } from '../scene/geometry/MeshBuilder';

/** Metres over the floor at which a companion's light goes from place to place. */
export const CRUISE = 1.4;
/** Metres a second it goes at by itself, the most when somebody is close behind, and on stairs. */
const STROLL = 0.8, MOST = 2.2, STAIRS = 0.75;
/** Metres behind it at which a visitor has it hurry on, and at which it waits for them. */
const CLOSE = 1.3, FAR = 3.2;
/** Rate at which it follows the point that runs along the way: corners become curves, a hand's breadth inside of them. */
const SMOOTH = 6;
/** Metres before the end over which it goes to the height it stays at. */
const LANDING = 1.2;
/** A stretch climbs when it rises by more than this share. */
const STEEP = 0.12;

/** A companion's light on its way: along a path over the floor, at the height of a chest, to where it hangs. */
export class Flight {
  readonly at: [number, number, number];
  /** The point of the floor it is over. */
  readonly floor: [number, number, number];
  private readonly lengths: number[] = [];
  private readonly total: number;
  private gone = 0;
  private pace = 0;
  private landed = false;

  /** `way` leads over the floor; `from` and `to` are where the light is and will be; `alone` is how fast it goes when nobody is led. */
  constructor(private readonly way: readonly Vec3[], from: Vec3, readonly to: Vec3, private readonly alone = STROLL) {
    this.at = [...from];
    this.floor = [...way[0]!];
    let sum = 0;
    way.forEach((p, i) => { if (i > 0) sum += Math.hypot(p[0] - way[i - 1]![0], p[1] - way[i - 1]![1], p[2] - way[i - 1]![2]); this.lengths.push(sum); });
    this.total = sum;
  }

  get done(): boolean { return this.landed; }
  /** Metres still to go. */
  get left(): number { return this.total - this.gone; }

  /** Goes on by some seconds. `behind`: how far whoever is being led is from it, over the floor; null when it goes by itself. */
  step(seconds: number, behind: number | null = null): void {
    const { way, at, to, total } = this, before = this.on(this.gone), wanted = behind === null ? this.alone : MOST * Math.min(1, Math.max(0, (FAR - behind) / (FAR - CLOSE)));
    const slower = Math.min(wanted, before.steep ? STAIRS : Infinity, 0.25 + this.left * 1.6);
    this.pace += (slower - this.pace) * (1 - Math.exp(-5 * seconds));
    this.gone = Math.min(total, this.gone + this.pace * seconds);
    const { point } = this.on(this.gone), near = Math.min(1, Math.max(0, 1 - this.left / LANDING)), share = near * near * (3 - 2 * near), ease = 1 - Math.exp(-SMOOTH * seconds);
    const goal: Vec3 = [point[0] + (to[0] - way.at(-1)![0]) * share, point[1] + CRUISE + (to[1] - way.at(-1)![1] - CRUISE) * share, point[2] + (to[2] - way.at(-1)![2]) * share];
    for (let k = 0; k < 3; k++) { at[k as 0]! += (goal[k]! - at[k]!) * ease; this.floor[k as 0] = point[k]!; }
    this.landed = this.gone >= total - 0.005 && Math.hypot(at[0] - to[0], at[1] - to[1], at[2] - to[2]) < 0.015;
  }

  /** Where the way ends on the floor. */
  get end(): Vec3 { return this.way.at(-1)!; }
  /** The point of the way so many metres behind where it is, at most its beginning. */
  trail(metres: number): Vec3 { return this.on(Math.max(0, this.gone - metres)).point; }
  /** Metres it has come. */
  get come(): number { return this.gone; }
  /** Goes on because a body carries it, which finds its own way and pace. */
  carry(feet: Readonly<Vec3>): void {
    let least = Infinity, gone = this.gone;
    for (let g = this.gone, most = Math.min(this.total, this.gone + 1.5); ; g = Math.min(most, g + 0.1)) { const { point: p } = this.on(g), off = Math.hypot(p[0] - feet[0], p[1] - feet[1], p[2] - feet[2]); if (off <= least) { least = off; gone = g; } if (g >= most) break; }
    this.gone = gone; this.pace = 0;
    for (const k of [0, 1, 2] as const) { this.floor[k] = feet[k]; this.at[k] = feet[k] + (k === 1 ? CRUISE : 0); }
    this.landed = Math.hypot(this.end[0] - feet[0], this.end[2] - feet[2]) < 0.35 && Math.abs(this.end[1] - feet[1]) < 0.6;
    if (this.landed) for (const k of [0, 1, 2] as const) this.at[k] = this.to[k];
  }

  private on(gone: number): { point: Vec3; steep: boolean } {
    const { way, lengths } = this, i = Math.max(1, lengths.findIndex((l) => l >= gone)), a = way[i - 1]!, b = way[i];
    if (!b) return { point: [...a], steep: false };
    const long = lengths[i]! - lengths[i - 1]!, t = long > 0 ? (gone - lengths[i - 1]!) / long : 1;
    return { point: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], steep: long > 0 && Math.abs(b[1] - a[1]) / long > STEEP };
  }
}

/** Where on a way somebody stops who is led to something: far enough from it to see it, on its storey, and where it `fits`. Null when the way is too short for that. */
export function before(way: readonly Vec3[], thing: Vec3, metres: number, fits: (p: Vec3) => boolean = () => true): Vec3 | null {
  for (let i = way.length - 1; i > 0; i--) {
    const a = way[i]!, b = way[i - 1]!, steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.1));
    for (let k = 0; k <= steps; k++) { const p: Vec3 = [a[0] + (b[0] - a[0]) * k / steps, a[1] + (b[1] - a[1]) * k / steps, a[2] + (b[2] - a[2]) * k / steps]; if (Math.hypot(p[0] - thing[0], p[2] - thing[2]) >= metres && Math.abs(p[1] - way.at(-1)![1]) < 0.3 && fits(p)) return p; }
  }
  return null;
}
