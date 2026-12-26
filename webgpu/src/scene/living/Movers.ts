import { BufferAttribute, Quaternion, Vector3, type Mesh } from 'three/webgpu';
import type { Move, MoveKind } from './marks';

/** Metres from which a part of its kind is still seen to move. */
export const REACH: Record<MoveKind, number> = { hour: 9, minute: 9, second: 5, fan: 14, flame: 8, still: 0 };
/** Turns a second. */
const FAN = 0.55;
const TAU = Math.PI * 2;

export interface Moment { /** Seconds. */ t: number; /** The scene's own time of day. */ hour: number; viewer: Vector3; /** How fast the viewer walks, metres a second. */ pace: Vector3; /** Only what shows the time goes on. */ calm: boolean; /** How high candles burn, 0 to 1. */ burning?: number }

/** How far a hand of a clock has gone round, in turns. */
export function handAt(kind: 'hour' | 'minute' | 'second', hour: number, t: number): number {
  if (kind === 'hour') return hour / 12 % 1;
  if (kind === 'minute') return hour % 1;
  return Math.floor(t) % 60 / 60;
}

/** How a candle's flame leans, in radians toward x and z: a little by itself, and away from somebody who walks past. */
export function leanAt([x, y, z]: readonly [number, number, number], { t, viewer, pace }: Pick<Moment, 't' | 'viewer' | 'pace'>): [number, number] {
  const phase = x * 7.1 + z * 4.3, away = Math.hypot(x - viewer.x, (y - viewer.y) * 0.5, z - viewer.z), push = Math.max(0, 1 - away / 2.6) * 0.42;
  const clamp = (v: number): number => Math.max(-0.7, Math.min(0.7, v));
  return [clamp(0.07 * Math.sin(t * 2.3 + phase) + 0.04 * Math.sin(t * 5.1 + phase * 2) + pace.x * push), clamp(0.06 * Math.sin(t * 1.9 + phase * 1.7) + pace.z * push)];
}

interface Part { move: Move; pivot: Vector3; axis: Vector3; pieces: { position: BufferAttribute; normal: BufferAttribute; from: number; still: Float32Array; facing: Float32Array }[]; key: number }

/** Turns the parts of a home that turn. They stay where they are in its batches, so they cost no draw; only the corners of those near the viewer are sent again. */
export class Movers {
  private readonly parts: Part[];
  private readonly turn = new Quaternion();
  private readonly at = new Vector3();
  private readonly tilt = new Vector3();
  private burning = 1;

  constructor(moves: readonly Move[], meshes: readonly Mesh[]) {
    this.parts = moves.map((move) => ({
      move, pivot: new Vector3(...move.pivot), axis: new Vector3(...move.axis).normalize(), key: NaN,
      pieces: move.corners.flatMap(({ batch, from, to }) => {
        const { position, normal } = meshes[batch]!.geometry.attributes as Record<string, BufferAttribute>, cut = (a: BufferAttribute, width: number): Float32Array => Float32Array.from((a.array as Float32Array).subarray(from * width, to * width));
        return [{ position: position!, normal: normal!, from, still: cut(position!, 3), facing: cut(normal!, 4) }];
      }),
    }));
  }

  update(moment: Moment): void {
    const { t, hour, viewer, calm, burning = 1 } = moment, relit = burning !== this.burning;
    this.burning = burning;
    for (const part of this.parts) {
      const { move: { kind, rest, pivot } } = part, near = part.pivot.distanceTo(viewer) < REACH[kind];
      if (kind === 'still') { const shown = calm ? 1 : 0; if (part.key !== shown) { part.key = shown; this.turn.identity(); this.move(part, shown); } continue; }
      // From afar one still sees whether a candle burns.
      if (!near && !(relit && kind === 'flame')) continue;
      if (kind === 'flame') {
        const [x, z] = calm || burning === 0 ? [0, 0] : leanAt(pivot, moment), key = (Math.round(x * 400) * 1000 + Math.round(z * 400)) * 10 + burning;
        if (key === part.key) continue;
        part.key = key;
        this.turn.setFromAxisAngle(this.tilt.set(z, 0, -x).normalize(), Math.hypot(x, z));
        this.move(part, burning, calm ? 1 : 1 + 0.12 * Math.sin(t * 3.1 + pivot[0] * 9));
        continue;
      }
      if (calm && kind === 'fan') continue;
      const turns = kind === 'fan' ? t * FAN : handAt(kind, hour, t) - rest / 360;
      if (turns === part.key) continue;
      part.key = turns;
      this.turn.setFromAxisAngle(part.axis, turns % 1 * TAU);
      this.move(part);
    }
  }

  /** Puts everything back as it was planned: the plan outlives the home. */
  dispose(): void { this.turn.identity(); for (const part of this.parts) if (!Number.isNaN(part.key)) this.move(part); }

  private move({ pivot, pieces }: Part, size = 1, tall = 1): void {
    for (const { position, normal, from, still, facing } of pieces) {
      const p = position.array as Float32Array, n = normal.array as Int8Array, count = still.length / 3;
      for (let i = 0; i < count; i++) {
        this.at.fromArray(still, i * 3).sub(pivot).multiplyScalar(size);
        this.at.y *= tall;
        this.at.applyQuaternion(this.turn).add(pivot).toArray(p, (from + i) * 3);
        this.at.fromArray(facing, i * 4).applyQuaternion(this.turn);
        for (let k = 0; k < 3; k++) n[(from + i) * 4 + k] = Math.round(this.at.getComponent(k));
      }
      // What is not drawn is not sent, and would note down the same stretch at every step.
      if (!position.updateRanges.some(({ start }) => start === from * 3)) { position.addUpdateRange(from * 3, count * 3); normal.addUpdateRange(from * 4, count * 4); }
      position.needsUpdate = normal.needsUpdate = true;
    }
  }
}
