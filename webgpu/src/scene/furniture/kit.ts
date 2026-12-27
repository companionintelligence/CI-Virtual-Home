import { PART, type BatchKind, type Brush, type Finish, type MeshBuilder, type Part, type Print, type Surface, type Vec3, type Zone } from '../geometry/MeshBuilder';
import type { Told } from '../house/types';
import type { Fittings } from '../../../../assets/spec/base';

/** The materials a home's furniture agrees on. Colors are #rrggbb averages, as seen. */
export interface RoomPalette {
  wood: Surface; /** Kitchen and bathroom fronts. */ cabinet: Surface; counter: Surface; fabric: Surface; /** Cushions, throws, a second chair. */ fabric2: Surface; rug: string; accent: string;
  /** Handles, taps, lamp stems, legs. */ metal: Surface; trim: string; wall: string; /** A plain range of taps, in place of what the style has. */ fittings?: Fittings;
  style: 'modern' | 'farmhouse' | 'cottage' | 'mediterranean' | 'mid-century' | 'industrial' | 'scandi' | 'tropical' | 'craftsman';
  /** What the room is called, which tells what its shelves hold. */ room?: string;
}

/** How a lamp spreads its light: all around, like a globe or a bare bulb; up and down from an open shade and softly through its cloth; or only out of an opaque hood. */
export type LampShape = 'pendant' | 'shade' | 'dome';

/** An object as its home lists it. Extra fields (variant, artStyle, motif, top, pattern, drop, n, shape, finish, hand ...) depend on the type. */
export interface PlacedItem extends Told { type: string; w?: number | undefined; d?: number | undefined; h?: number | undefined; r?: number | undefined; color?: string | undefined; variant?: number | undefined; [extra: string]: unknown }

/**
 * What a piece is built with. Local space: metres, standing on y = 0, centered on x and z, facing south (+Z), so its back is toward
 * -Z. A wall piece has the wall's face at z = -d/2 and y = 0 at its own bottom edge; a ceiling piece hangs down from `ceiling`.
 */
export interface Piece {
  readonly b: MeshBuilder; readonly zone: Zone;
  /** Size after the item's own overrides. */
  readonly w: number; readonly h: number; readonly d: number;
  readonly item: Readonly<PlacedItem>; readonly palette: RoomPalette;
  /** 0-1, the same sequence for the same item every time. */
  readonly random: () => number;
  /** Metres from the piece's base up to the ceiling. */
  readonly ceiling: number;
  /** The wall behind it, which what it fixes there leaves with where the home is shown opened. */
  readonly wall?: Part;
  paint(surface: Surface, kind?: BatchKind): Brush;
  /** A finish in the item's own color, or else in `fallback`. */
  own(finish: Finish, fallback: string): Surface;
  print(name: string, colors: readonly string[], aspect: number, finish: Finish, seed?: number): Brush;
  /**
   * A 2700 K lamp, dimmed with the home's other lamps. `position` is the bulb's: inside its shade, and 3 cm or more from anything solid. A
   * hood throws its light toward the local -Y. Shades, globes and bulbs in plain view are of kind 'shade', which shows its own paint while
   * the lamp is off; kind 'lens' is black then, and only for the front of a recessed can.
   */
  lamp(position: Vec3, lumens: number, shape?: LampShape): void;
}

export interface PieceDef {
  /** Usual width, height and depth. `r` on an item sets both width and depth to twice itself. */
  size: Vec3;
  /** Where it goes: 'top' stands on furniture, 'front' hangs on the face of a fridge or a cupboard, built like a wall piece; 'rug' lies flat. Floor pieces block walking; others do not. */
  mount?: 'floor' | 'wall' | 'ceiling' | 'top' | 'front' | 'rug';
  /** Metres above the floor for wall pieces that do not say. */
  mountY?: number;
  /** Boxes to walk around, when the outline is not simply the piece's size; [] for none. */
  solid?: (p: { w: number; h: number; d: number; /** Degrees that it stands open. */ open?: number }) => readonly { min: Vec3; max: Vec3 }[];
  build(p: Piece): void;
}
export type PieceSet = Record<string, PieceDef>;
/** Builds what a piece on the floor fixes to the wall behind it. */
export function onWall({ b, wall = PART.wall }: Piece, build: () => void): void { const { part } = b; b.part = wall; try { build(); } finally { b.part = part; } }
export type { Print };
