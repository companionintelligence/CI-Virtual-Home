// A stair from the rooms it stands in: its steps, its landing, the hole above it, and the room to step on and off. The numbers are those of house/stairs/plan.ts, so that the planner builds it as it is drawn.
import { STAIR } from '../../house/stairs/plan';
import type { Side, Stairs as Filed } from '../../house/types';
import { NAMES, type Room, SLAB, type Storey } from './home';
import { ahead, along, around, type Box, corners, cross, inBox, lengthwise, lineOf, mm, OPPOSITE, outline, type P, spanOf, STEP, TOWARD, type Where } from './measure';

export interface StairLook {
  /** `straight`; `L` with a quarter landing; `U` that turns back beside itself; `spiral`, for a second way up only. */ kind?: 'straight' | 'L' | 'U' | 'spiral';
  w?: number; /** Depth of a tread: 0.25 is the least, 0.28 is comfortable. */ going?: number; /** Which way it turns, for someone who climbs. */ turn?: 'left' | 'right';
  /** The share of the steps before the landing of an L. */ split?: number; /** Depth of the landing of an L or a U; as deep as the stair is wide when left out, and never less than 0.85. */ landing?: number;
  /** Metres between the two flights of a U, 0.1 when left out. From 0.6 on it is an open well: light falls through it, and a table stands at its foot. */ gap?: number;
  style?: 'timber' | 'colonial' | 'closed'; /** Boards between the treads; `timber` leaves them open when it says nothing. */ riser?: Filed['riser']; treads?: Filed['treadWood']; stringer?: string; rail?: Filed['handrailSide']; /** The color of the rail that a hand holds. */ handrail?: string;
}
interface Run { at: P; rot: number; risers: number; y: number }

/** Free floor before the lowest and after the highest step. */
const WAY = 0.8;

export class Stairs {
  readonly w: number; readonly risers: number; readonly riser: number; readonly going: number; readonly foot: P; readonly rot: number;
  readonly runs: readonly Run[]; readonly landing: { box: readonly P[]; y: number } | null;
  /** Everything it covers on its own storey. */ readonly box: Box;
  /** What it leaves open in the floor above. */ readonly hole: Box;
  /** Where one stands before it, and after it above. */ readonly before: Box; readonly after: Box;
  constructor(readonly from: Room, readonly to: Storey, readonly side: Side, where: Where, readonly climbs: Side, readonly look: StairLook) {
    const { kind = 'straight', w = 0.95, going = 0.26, turn = 'left', split = 0.5, landing = w, gap = 0.1 } = look, rise = to.y - from.storey.y, n = Math.max(2, Math.ceil(rise / STAIR.riser - 1e-6)), rot = TOWARD[climbs], [ix, iz] = STEP[OPPOSITE[side]], line = lineOf(from.inner, side);
    if (lengthwise(side) === lengthwise(climbs)) from.problem(`a stair along the ${NAMES[side]} wall climbs ${lengthwise(side) ? 'E or W' : 'N or S'}, not ${climbs}`);
    if (going < STAIR.going) from.problem(`treads of ${going} m are too shallow; ${STAIR.going} is the least`);
    if (landing < Math.min(w, 0.85)) from.problem(`a landing of ${landing} m is too short to turn on; ${Math.min(w, 0.85)} is the least`);
    this.w = w; this.risers = n; this.riser = rise / n; this.going = going; this.rot = rot;
    const first = kind === 'U' ? Math.ceil(n / 2) : kind === 'L' ? Math.min(n - 2, Math.max(2, Math.round(n * split))) : n, run = (first - 1) * going, deep = kind === 'straight' ? 0 : landing, long = kind === 'spiral' ? 1.9 : run + deep;
    const middle = along(where, spanOf(from.inner, side), long), back = climbs === 'E' || climbs === 'S' ? -1 : 1, foot0 = middle + back * long / 2, across = line + (ix + iz) * (kind === 'spiral' ? 0.98 : w / 2), at: P = lengthwise(side) ? [mm(kind === 'spiral' ? middle : foot0), mm(across)] : [mm(across), mm(kind === 'spiral' ? middle : foot0)];
    this.foot = at;
    const sign = turn === 'right' ? -1 : 1, y1 = rise * first / n;
    if (kind === 'spiral') {
      this.runs = []; this.landing = null; this.box = this.hole = { x0: at[0] - 0.95, z0: at[1] - 0.95, x1: at[0] + 0.95, z1: at[1] + 0.95 }; this.before = this.after = this.box;
      return;
    }
    this.runs = kind === 'straight' ? [{ at, rot, risers: n, y: 0 }] : [{ at, rot, risers: first, y: 0 }, kind === 'L' ? { at: ahead(at, rot, run + deep / 2, sign * w / 2), rot: rot + sign * 90, risers: n - first, y: y1 } : { at: ahead(at, rot, run, sign * (w + gap)), rot: rot + 180, risers: n - first, y: y1 }];
    this.landing = kind === 'straight' ? null : { y: y1, box: kind === 'L' ? outline(ahead(at, rot, run + deep / 2), rot, w, deep) : outline(ahead(at, rot, run + deep / 2, sign * (w + gap) / 2), rot, 2 * w + gap, deep) };
    const last = this.runs[this.runs.length - 1]!, head = ahead(last.at, last.rot, (last.risers - 1) * going), covered = [...this.runs.flatMap((r) => this.shape(r, 0, r.risers - 1)), ...(this.landing?.box ?? [])];
    this.box = around(covered);
    // Open above every tread from which one would knock one's head on the floor above.
    const low = (y: number): boolean => y + STAIR.headroom > rise - SLAB, open = this.runs.flatMap((r) => { const k = Array.from({ length: r.risers - 1 }, (_, i) => i + 1).find((i) => low(r.y + i * this.riser)); return k ? this.shape(r, k - 1, r.risers - 1) : []; });
    this.hole = around([...open, ...(this.landing && low(this.landing.y) ? this.landing.box : [])]);
    this.before = around(outline(ahead(at, rot, -WAY / 2), rot, w, WAY)); this.after = around(outline(ahead(head, last.rot, WAY / 2), last.rot, w, WAY));
  }
  private shape(r: Run, from: number, to: number): P[] { return outline(ahead(r.at, r.rot, (from + to) / 2 * this.going), r.rot, this.w, (to - from) * this.going); }

  /** The outlines of its flights and its landing. */
  covers(): (readonly P[])[] { return this.runs.length === 0 ? [corners(this.box)] : [...this.runs.map((r) => this.shape(r, 0, r.risers - 1)), ...(this.landing ? [this.landing.box] : [])]; }
  /** Height of its underside over the floor it starts from, at a point; Infinity where it does not pass. */
  over(x: number, z: number): number {
    const inside = (shape: readonly P[]): boolean => cross(shape, outline([x, z], 0, 0.01, 0.01), 0);
    if (this.runs.length === 0) return inBox(this.box, x, z) ? 0 : Infinity;
    let best = this.landing && inside(this.landing.box) ? this.landing.y - 0.2 : Infinity;
    for (const r of this.runs) for (let k = 1; k < r.risers; k++) if (inside(this.shape(r, k - 1, k))) best = Math.min(best, r.y + (k - 1) * this.riser - 0.2);
    return best;
  }
  /** The part under it that is at least `high` metres high: for a cupboard, a desk, a bench. */
  under(high: number): Box | null {
    const { x0, z0, x1, z1 } = this.box, good: P[] = [];
    for (let x = x0 + 0.025; x < x1; x += 0.05) for (let z = z0 + 0.025; z < z1; z += 0.05) { const up = this.over(x, z); if (up >= high && up < Infinity) good.push([x, z]); }
    if (good.length === 0) return null;
    const b = around(good); return { x0: mm(b.x0 - 0.025), z0: mm(b.z0 - 0.025), x1: mm(b.x1 + 0.025), z1: mm(b.z1 + 0.025) };
  }
  filed(): Filed {
    const { kind = 'straight', style = 'timber', turn, split, riser, treads, stringer, rail, handrail } = this.look, first = this.runs[0]?.risers ?? this.risers;
    return {
      type: kind === 'straight' ? style : kind, at: [this.foot[0], this.foot[1]], rot: this.rot, to: this.to.id, w: this.w, autoVoid: true, run: mm((kind === 'straight' ? 1 : 2) * (first - 1) * this.going),
      ...(kind !== 'straight' && kind !== 'spiral' && { style, landing: this.look.landing ?? this.w, turn: turn ?? 'left' }), ...(kind === 'U' && this.look.gap !== undefined && { gap: this.look.gap }), ...(kind === 'L' && { split: split ?? 0.5 }), ...(riser && { riser }), ...(treads && { treadWood: treads }), ...(stringer && { stringer }), ...(rail && { handrailSide: rail }), ...(handrail && { handrail }),
    } as Filed;
  }
}
