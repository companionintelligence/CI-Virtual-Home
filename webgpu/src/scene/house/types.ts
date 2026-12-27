import type { HouseSpec as Filed, Level as FiledLevel, Opening as FiledOpening, Partition as FiledPartition, Roof as FiledRoof, Side } from '../../../../assets/spec/index';
import type { BalconyFeature as FiledBalcony, Dormer as FiledDormer, Feature as FiledFeature, RoofEnd } from '../../../../assets/spec/arch';
import type { LandSpec } from '../landscape/land';
import type { Square } from './site/square';
import type { ModelSpec } from '../models/placing';
import type { HomePlan } from '../plan';
import type { SKETCHES } from '../prints/names';
import type { Cowl, HousePart, Lantern, LargeDormer, MissingSlates, RoofTop, Solar } from './parts';

/** The site's own house format (reference/HOUSE-SPEC.md), types only. */
export type {
  Room, RoomItem, SiteItem, Stairs, Hero, Entry, Lot, Palette, FootprintRect, Balustrade, Rect, Side, Vec2 as PlanPoint,
} from '../../../../assets/spec/index';
export type { BayFeature, BuiltinFeature, Canopy, CeilingKind, Chimney, CladdingKind, FacadeBand, FacadeZone, FireplaceFeature, FloorKind, Plinth, PorchFeature, RoomCeiling, RoomFloor, RoomWalls, Shutters, Stoop, Surround, WallKind, WindowBox } from '../../../../assets/spec/arch';
export type { RoomProgram, StyleKey } from '../../../../assets/spec/compose';

/** What a family filmed, as its television shows it. */
export type Film = 'rowboat' | 'fox' | 'canvas' | 'lake' | 'greenhouse';
/** What stands on an easel, where it is no landscape. */
export type Sketch = (typeof SKETCHES)[number];
/** What a home asks of a piece beyond its kind, size and color. */
export interface Told {
  /** On a television, an easel or a whiteboard. */ picture?: Film | Sketch | 'week';
  /** `false`: nobody eats at this table, it holds what is listed on it and no places for a meal. `own`: nothing is laid on it but what is listed. */ laid?: false | 'own';
  /** How far below level a telescope looks, in degrees. */ tilt?: number;
}
export interface Partition extends FiledPartition { /** Its door stands closed. */ doorShut?: true; /** Its door is padded with felt and brass studs on both faces, as in a cinema. */ doorPadded?: true; /** Its door does not swing: it runs on a rail before the wall, or into the wall. */ doorSlides?: 'sliding' | 'pocket'; /** Paint of the board on a half wall, where it is not of the wood of the house. */ cap?: string }

/** Something a story brings along: a kind of piece, with `n` and `color` as that kind reads them. It goes where the stop is told, or `on` another place. */
export interface StageThing { thing: string; on?: string; n?: number; color?: string; /** The room it needs, where that is less than its kind may take. */ w?: number; d?: number }
/** A stop of the tour: the place it is told at, as `type@x,z,storey`, and what is put there. `passing`: it is there only while the home is being set up. */
export interface StageStop { id: string; at: string; set: readonly StageThing[]; passing?: true }
export interface Dormer extends FiledDormer, LargeDormer {}
/** A roof with the parts that docs/PARTS.md adds to it. */
export interface Roof extends Omit<FiledRoof, 'skylights' | 'dormers' | 'ends' | 'finish'> { /** Nothing stands on a flat roof but what the design puts there: no hatch, no pipes, no unit for the air. */ bare?: true; finish?: FiledRoof['finish'] | 'corrugated'; /** A `gable` roof bent to a segment of a circle, which rises so many metres over its eaves; `pitch` has no say. */ arch?: number; /** `half-hip`: a gable whose top is cut off by a slope of its own. */ ends?: Partial<Record<Side, RoofEnd | 'half-hip'>>; /** How much of a gable's height a half hip takes from the top, 0.15 to 0.8; default 0.4. */ halfHip?: number; /** How thick its boards and rafters are at the edge, 0.05 to 0.2, in place of 0.15. */ thick?: number; /** `false`: no soil pipe, vents or fans on its slopes, for a roof that is looked at from everywhere. */ vents?: false; /** The overhang of single sides, where it differs: narrow over a court, wide over a path. */ overhangs?: Partial<Record<Side, number>>; /** How far it hangs out past its gables, where that is to be more than the usual 0.3 at most. */ rake?: number; /** The valley between two lean-tos that fall to each other ends in spouts, out past the edge of the roof, instead of pipes down the wall; `basin` puts a trough of stone under each. */ spouts?: 'free' | 'basin'; dormers?: Dormer[]; skylights?: { at: [x: number, z: number]; w?: number; d?: number; /** A round tube of bright metal from a small dome on the roof to a round pane in the ceiling, `w` across, default 0.55. */ pipe?: true; lantern?: Lantern }[]; solar?: Solar | Solar[]; cowl?: Cowl; /** What stands on its ridge or lies on its slopes. */ tops?: RoofTop[]; /** Slates that are gone, on a slope of `finish: 'slate'`. */ missing?: MissingSlates }
/** A floor in the open on a wall or on a roof. */
export interface BalconyFeature extends FiledBalcony { /** Ways through the rail of a terrace, and through the parapet of the roof it lies on, to steps or to ground beside it: the middle of each along its side, and how wide it is, 1.1 when left out. */ gates?: readonly { side: Side; at: number; w?: number }[] }
export type Feature = FiledFeature | BalconyFeature | HousePart;
/** A window, a door or an archway. */
export interface Opening extends Omit<FiledOpening, 'head' | 'grid'> { /** `round`: a full circle, `w` across; `h` is the same as `w`. It may reach up into a gable over a room with a vault. */ head?: FiledOpening['head'] | 'round'; /** `rose`: nineteen panes of a round window, one, six and twelve; a round one has them unless told otherwise. `none` leaves it clear. */ grid?: FiledOpening['grid'] | 'rose'; /** A window that goes on around the corner of the house without a post, for `w` metres along the wall of that side. `w` of its own is measured from the corner, too, and `at` only names the wall. */ around?: { side: Side; w: number }; /** A round light in a brass ring in the leaf of a `single` door: how wide it is, 0.3 when left out, and how high its middle. */ porthole?: true | { d?: number; y?: number }; /** Degrees a single leaf to the outside stands open into the room, as on a day when people come and go; left out, it is shut. */ ajar?: number; /** A door in an arch whose leaf is itself round at the top, with no light over it. The arch starts 1.85 m over the floor or higher. */ roundTop?: boolean }
/** A room of glass with eight sides: panes that lean outward over a low wall, a gallery round it and a cap of metal over it. */
export interface LookoutSpec {
  /** Degrees the panes lean out, default 12. */ lean?: number; /** Height of the low wall, default 0.85. */ sill?: number; /** Panes on each side, default 2. */ panes?: 1 | 2 | 3;
  /** Of its frames. */ frame?: string;
  /** How far the gallery reaches; left out, just past the corners of the walls below. 0 for none. */ gallery?: number; /** Of its deck and brackets. */ deck?: string; /** Of its rail. */ rail?: string;
  /** Of the cap, whose slope is `pitch` degrees, default 14. */ roof?: string; pitch?: number; /** How far the cap reaches past the glass, default 0.35. */ overhang?: number;
}
/** A storey. */
export interface Level extends Omit<FiledLevel, 'openings'> {
  openings?: Opening[];
  /** It stands on the roof of the storey below, whose walls and ceiling do not go up to it: a lantern room, a lookout. Its well and its stairs come up through a shaft. */ aloft?: true;
  /** Its footprint, one square, has its corners cut off and glass all round; no roof of `roofs` lies over it. Its only `openings` are doors to the gallery. */ lookout?: LookoutSpec;
  /** What carries it where the ground falls away under it: walls down to the ground, or posts with beams and braces, or round steel piles as over a lake. Left out, it is walls wherever some of the ground around it is within reach. */ stands?: 'walls' | 'posts' | 'piles';
}
/** A point of a home with a name: `y` metres over the storey's floor, `turn` the side it is best seen from, 0 = from the south, counter-clockwise. */
export interface PlaceSpec { id: string; level: string; /** `Garden` for one outside, where `y` counts from the ground, or from the water over it. */ room: string; at: readonly [number, number]; y: number; turn: number }
export interface HouseSpec extends Omit<Filed, 'levels' | 'lot' | 'roofs' | 'features'> { levels: Level[]; roofs?: Roof[]; features?: Feature[]; /** Where it stands; `water` may say at which height its surface lies. */ lot: Filed['lot'] & { land?: LandSpec; /** No fence, hedge or wall on the lines between the plots, where the site would draw one: land that nobody closed. */ open?: boolean; /** From where the home is seen first, when its best side is not the one to the street, and what one looks at there, both as [x, y, z]. */ shows?: { eye: [number, number, number]; target: [number, number, number] }; winter?: Winter; /** In a `city`: the houses next door stand wall to wall with this one, their fronts in line with its own. As seen from the street. */ row?: 'both' | 'left' | 'right'; /** In a `city`: a public square across the street, with fronts on its other three sides. */ square?: Square; /** Metres of open land between the lot and the first houses beside it; left out, they stand next door. */ apart?: number; water?: Filed['lot']['water'] | { y?: number } }; /** From stage/<id>.json. */ stage?: readonly StageStop[]; /** From scripts/landings.json. */ landings?: HomePlan['landings']; /** Color of casings, skirtings, rails and cornices indoors, in place of its style's: a brown one is stained wood, any other is paint. */ joinery?: string; /** `plain` leaves out cornices and picture rails and draws narrow, flat casings, as in a house built for little money. */ mouldings?: 'plain'; /** Rails of the stairs inside, whatever the style would choose. */ rails?: 'metal' | 'timber' | 'glass' | 'colonial' | 'slats'; /** The number by its door; left out, one is drawn for it. */ number?: number | string; /** Its heights are real ones and are built as they are; without it storeys are stretched to rooms of 3 m and doors of 2.4 m. */ asDrawn?: true; /** Rules of scripts/check-design.mjs that this design breaks on purpose, by their id, each with the reason. */ because?: Readonly<Record<string, string>>; /** Points its stories may use, beside the things in it. */ places?: readonly PlaceSpec[]; /** glTF models that stand beside the furniture drawn here. */ models?: readonly ModelSpec[] }
/** The state of a winter day; everything outdoors shows it. */
export interface Winter {
  /** Metres that have fallen: 0.03 is a dusting, 0.12 a good fall, 0.3 the most that still looks like weather. */ snow?: number;
  /** How hard it froze, 0 to 1: white on whatever sees the sky, except where the morning sun has been. */ frost?: number;
  /** Lines that feet have trodden through the snow besides the paths and steps of the garden, each as [x, z] places. */ trodden?: [number, number][][];
}
