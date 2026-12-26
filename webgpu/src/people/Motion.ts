import { openGlb } from './glb';
import { COUNT, JOINTS, type Pose } from './rig';

export type ClipName = 'stand' | 'look' | 'walk' | 'stroll' | 'sit' | 'seated' | 'rise' | 'talk' | 'listen' | 'wave' | 'text' | 'call' | 'drink' | 'work';
interface ClipNote { name: ClipName; fps: number; frames: number; round: boolean; turns: number; hips: number; travel?: number; stands?: Record<'L' | 'R', [number, number]> }

/** One recorded motion. */
export class Clip {
  readonly seconds: number;
  /** Whether it goes on from its end with its beginning. */
  readonly round: boolean;
  /** Metres walked in one round, and from when to when each foot stands: shares of the round, of which the end may lie in the next. */
  readonly travel: number;
  readonly stands: readonly [readonly [number, number], readonly [number, number]];
  private readonly frames: number;
  private readonly fps: number;

  constructor({ fps, frames, round, travel = 0, stands }: ClipNote, private readonly turns: Int16Array, private readonly hips: Int16Array, private readonly metre: number) {
    this.fps = fps; this.frames = frames; this.round = round; this.travel = travel; this.seconds = (frames - 1) / fps;
    this.stands = [stands?.L ?? [0, 1], stands?.R ?? [0, 1]];
  }

  /** Writes how the body is held after so many seconds. The forward way of a walk is left out: whoever walks brings his own. */
  sample(seconds: number, into: Pose): Pose {
    const { frames, turns, hips, travel } = this, at = this.round ? seconds - Math.floor(seconds / this.seconds) * this.seconds : Math.min(this.seconds, Math.max(0, seconds)), k = Math.min(frames - 2, Math.floor(at * this.fps)), t = at * this.fps - k, out = into.turns;
    for (let j = 0; j < COUNT; j++) {
      const i = (j * frames + k) * 4, o = j * 4, s = 1 - t, x = turns[i]! * s + turns[i + 4]! * t, y = turns[i + 1]! * s + turns[i + 5]! * t, z = turns[i + 2]! * s + turns[i + 6]! * t, w = turns[i + 3]! * s + turns[i + 7]! * t, l = 1 / Math.hypot(x, y, z, w);
      out[o] = x * l; out[o + 1] = y * l; out[o + 2] = z * l; out[o + 3] = w * l;
    }
    for (let c = 0; c < 3; c++) into.hips[c] = (hips[k * 4 + c]! * (1 - t) + hips[k * 4 + 4 + c]! * t) / this.metre;
    into.hips[2] = into.hips[2]! - travel * at / this.seconds;
    return into;
  }
}

/** The motions of women or of men. */
export class Motions {
  private constructor(private readonly clips: ReadonlyMap<ClipName, Clip>, /** Height of the hips of the body they were recorded for. */ readonly hipHeight: number) {}

  static async read(file: ArrayBuffer): Promise<Motions> {
    const { json, view } = await openGlb(file), { clips, joints, metre, height } = json.extras as { clips: ClipNote[]; joints: string[]; metre: number; height: number };
    if (joints.join() !== JOINTS.join()) throw new Error('These motions were made for other joints');
    const whole = (index: number): Int16Array => { const bytes = view(index); return new Int16Array(bytes.buffer, bytes.byteOffset, bytes.length / 2); };
    return new Motions(new Map(clips.map((note) => [note.name, new Clip(note, whole(note.turns), whole(note.hips), metre)])), height);
  }
  clip(name: ClipName): Clip { return this.clips.get(name)!; }
}
