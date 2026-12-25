import type { HouseSpec as Filed, Partition as FiledPartition } from '../../../../assets/spec/index';
import type { ModelSpec } from '../models/placing';
import type { HomePlan } from '../plan';
import type { SKETCHES } from '../prints/names';

/** The site's own house format (reference/HOUSE-SPEC.md), types only. */
export type {
  Level, Opening, Room, RoomItem, Roof, SiteItem, Stairs, Hero, Entry, Lot, Palette, FootprintRect, Balustrade, Rect, Side, Vec2 as PlanPoint,
} from '../../../../assets/spec/index';
export type { BayFeature, BalconyFeature, BuiltinFeature, Canopy, CeilingKind, Chimney, CladdingKind, Dormer, FacadeBand, FacadeZone, Feature, FireplaceFeature, FloorKind, Plinth, PorchFeature, RoomCeiling, RoomFloor, RoomWalls, Shutters, Stoop, Surround, WallKind, WindowBox } from '../../../../assets/spec/arch';
export type { RoomProgram, StyleKey } from '../../../../assets/spec/compose';

/** What a family filmed, as its television shows it. */
export type Film = 'rowboat' | 'fox' | 'canvas' | 'lake' | 'greenhouse';
/** What stands on an easel, where it is no landscape. */
export type Sketch = (typeof SKETCHES)[number];
/** What a home asks of a piece beyond its kind, size and color. */
export interface Told {
  /** On a television, an easel or a whiteboard. */ picture?: Film | Sketch | 'week';
  /** Nobody eats at this table: it holds what is listed on it and no places for a meal. */ laid?: false;
  /** How far below level a telescope looks, in degrees. */ tilt?: number;
}
export interface Partition extends FiledPartition { /** Its door stands closed. */ doorShut?: true }

/** Something a story brings along: a kind of piece, with `n` and `color` as that kind reads them. It goes where the stop is told, or `on` another place. */
export interface StageThing { thing: string; on?: string; n?: number; color?: string; /** The room it needs, where that is less than its kind may take. */ w?: number; d?: number }
/** A stop of the tour: the place it is told at, as `type@x,z,storey`, and what is put there. `passing`: it is there only while the home is being set up. */
export interface StageStop { id: string; at: string; set: readonly StageThing[]; passing?: true }
export interface HouseSpec extends Filed { /** From stage/<id>.json. */ stage?: readonly StageStop[]; /** From scripts/landings.json. */ landings?: HomePlan['landings']; /** glTF models that stand beside the furniture drawn here. */ models?: readonly ModelSpec[] }
