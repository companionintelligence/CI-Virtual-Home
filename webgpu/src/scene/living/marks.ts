import type { Batch, Vec3, When, Zone } from '../geometry/MeshBuilder';

/**
 * What a piece of a home may say about the life in it, while it is built. Plain numbers, as everything a worker plans. None of it changes what is built, so the light worked out
 * beforehand for a home still fits when a piece learns to live.
 */

/** Where something rises, burns or falls. `cup`, `pot` and `kettle` steam, each in its own way; `smoke` leaves a chimney; `flame` is a candle's; `core` is the light of a Companion Core; `spray` is water that falls from a rim, `jet` water that shoots up. */
export type MarkKind = 'cup' | 'pot' | 'kettle' | 'smoke' | 'flame' | 'core' | 'spray' | 'jet';
export interface Mark { kind: MarkKind; at: Vec3; /** Metres: across a cup, a pot or a flue; for spray, from the middle to where it lands. */ size: number; /** Metres that spray falls, or a jet rises. */ high?: number; zone: Zone; when: When }

/**
 * Parts that turn. `hour`, `minute` and `second` are the hands of a clock and show the scene's own time; a `fan` keeps turning; `flame` leans and
 * trembles where it stands. `still` stands for something that moves, such as the foam of a fountain, where nothing lives, and is gone where the thing itself is drawn.
 */
export type MoveKind = 'hour' | 'minute' | 'second' | 'fan' | 'flame' | 'still';
/** Corners `from` to `to` of one packed batch. */
export interface MovedCorners { batch: number; from: number; to: number }
export interface Move { kind: MoveKind; pivot: Vec3; axis: Vec3; /** Degrees by which it stands turned as it was built: where a hand points. */ rest: number; zone: Zone; when: When; corners: MovedCorners[] }
/** Cloth that hangs, from its head to its hem. */
export interface Sway { top: number; bottom: number; zone: Zone; corners: MovedCorners[] }

export interface Living { marks: Mark[]; moves: Move[]; sways: Sway[] }

/** The same while a home is built, when its corners still lie in batches of their own. */
export interface GrowingCorners { batch: Batch; from: number; to: number }
export type Growing<T extends { corners: MovedCorners[] }> = Omit<T, 'corners' | 'zone' | 'when'> & { corners: GrowingCorners[] };

/** Follows corners into the packed batches. `placed` says where each batch went. */
export function settle({ marks, moves, sways }: { marks: readonly Mark[]; moves: readonly Growing<Move>[]; sways: readonly Growing<Sway>[] }, placed: ReadonlyMap<Batch, { batch: number; first: number }>): Living {
  const follow = (corners: readonly GrowingCorners[]): MovedCorners[] => corners.flatMap(({ batch, from, to }) => { const at = placed.get(batch); return at ? [{ batch: at.batch, from: at.first + from, to: at.first + to }] : []; });
  return {
    marks: [...marks],
    moves: moves.flatMap(({ corners, ...move }) => { const own = follow(corners), { zone, when } = corners[0]?.batch ?? { zone: '', when: 0 as const }; return own.length > 0 ? [{ ...move, zone, when, corners: own }] : []; }),
    sways: sways.flatMap(({ corners, ...sway }) => { const own = follow(corners); return own.length > 0 ? [{ ...sway, zone: corners[0]!.batch.zone, corners: own }] : []; }),
  };
}
