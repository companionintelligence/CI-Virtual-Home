import { PART, type Finish, type Part, type Surface } from '../../geometry/MeshBuilder';
import type { Side } from '../../schema/HomeSpec';
import type { House, HouseRoom } from '../context';
import { WALL_IN } from '../metric';
import { floorSurface, wallSurface } from '../surfaces';
import type { Partition, WallKind } from '../types';
import { OUTWARD, lengthwise, type WallHole } from '../walls';
import { doorSurface } from './doors';
import { markOf } from './outside';
import type { Backing, Cell, Interior, Panel, Screen } from './interior';
import { cuts, face, regions, type Patch, type Plane } from './regions';
import { floorsOf } from './scheme';

/** How a stretch of wall is finished. `band` is the height over the floor of a lower part in the color `lower`, which alone has the panelling or the tiles; 0 where the wall is one from floor to ceiling. */
export interface WallLook { kind: WallKind; color: string | undefined; lower: string | undefined; band: number }
const WOODS: ReadonlySet<Finish> = new Set(['oak', 'whiteOak', 'walnut', 'cherry', 'ebony']);
export const OPPOSITE: Record<Side, Side> = { N: 'S', S: 'N', E: 'W', W: 'E' };

export function lookOf(house: House, { cell: { room }, facing, at, behind }: Pick<Panel, 'facing' | 'at' | 'behind'> & { cell: Pick<Cell, 'room'> }): WallLook {
  const own = room.spec.walls, { bounds: b } = room, side = OPPOSITE[facing], edge = side === 'N' ? b.z : side === 'S' ? b.z + b.d : side === 'W' ? b.x : b.x + b.w, screen = behind.kind === 'screen' ? behind.screen : null, f = own?.feature;
  const isFeature = f !== undefined && (f.partition !== undefined ? screen !== null && standsOn(screen, room.level.spec.partitions?.[f.partition]) : f.side === side && Math.abs(edge - at) < 0.3);
  const kind = (isFeature ? f.kind : undefined) ?? own?.kind ?? 'paint', plain = kind === 'paint' || kind === 'wainscot' || kind === 'board-and-batten' || kind === 'plaster' || kind === 'shiplap' || kind === 'wallpaper';
  const color = (isFeature ? f.color : undefined) ?? own?.color ?? (own ? undefined : screen?.spec.color) ?? (plain ? room.level.spec.interior ?? house.palette.interior : undefined);
  const band = kind === 'wainscot' ? own?.h ?? 0.95 : kind === 'board-and-batten' || kind === 'tile' ? own?.h ?? 0 : 0;
  return { kind, color, lower: band > 0 ? own?.lower ?? (kind === 'wainscot' ? '#e9e4da' : color) : color, band };
}
/** Boards on a wall: painted, or wood where their color is a wood's. */
export const boardSurface = (color: string | undefined): Surface => (color === undefined ? { finish: 'paintedWood' } : doorSurface(color));

/** Whether a wall is the partition of a spec, or runs on above it past a room of double height. */
const standsOn = ({ spec, axis, line }: Screen, p: Partition | undefined): boolean => p !== undefined && (spec === p || [p.from, p.to].every((q) => Math.abs(q[axis === 'x' ? 1 : 0] - line) < 0.05));

/** The plain finish of a wall a room looks at: what its reveals and arches are made of. */
export function skinOf(house: House, room: HouseRoom, facing: Side, at: number, behind: Backing = { kind: 'outer' }): Surface {
  const look = lookOf(house, { cell: { room }, facing, at, behind });
  return look.kind === 'board-and-batten' || look.kind === 'wainscot' || look.kind === 'wallpaper' || look.band > 0 ? { finish: 'paint', color: look.color } : wallSurface(look.kind, look.color);
}

/** The narrow sides of an opening in a wall: its own finish, but boards without their joints. */
export const sidesOf = (skin: Surface): Surface => (skin.finish === 'shiplap' ? { ...skin, finish: 'paintedWood' } : skin);

/** The holes in the outside wall behind a face. */
export function holesIn(holes: readonly WallHole[], { facing, at }: Plane): WallHole[] {
  const n = OUTWARD[facing], line = at - (n[0] + n[2]) * WALL_IN;
  return holes.filter((h) => lengthwise(h.run.side) === lengthwise(facing) && Math.abs(h.run.line - line) < 0.02 && (h.beyond !== null || h.run.side === OPPOSITE[facing]));
}

/** One wall of a storey as seen from its rooms, with what every point of it is. */
export interface WallFace { plane: Plane; us: number[]; ys: number[]; holes: WallHole[]; at(u: number, y: number): Panel | null; patches: (Patch & { panel: Panel })[] }

/** The mark of what lies on a face between two heights. The inside of an outside wall goes with that wall, which its place alone would not tell in a corner or over a bay; the side of a lower ceiling goes with the ceilings. */
export function markOn(house: House, { facing, at, behind }: Pick<Panel, 'facing' | 'at' | 'behind'>, span: readonly [number, number], y0: number, y1: number): Part {
  const n = OUTWARD[facing];
  return behind.kind === 'drop' ? PART.lid : behind.kind === 'outer' ? markOf(house, OPPOSITE[facing], at - (n[0] + n[2]) * WALL_IN, span, y0, y1) : PART.wall;
}

/** Paints the walls of a storey's rooms, and returns them for the panelling and trim. */
export function paintWalls(house: House, interior: Interior): WallFace[] {
  const { b } = house, planes = new Map<string, Panel[]>(), holes = interior.holes(), floors = floorsOf(house, interior.level), faces: WallFace[] = [];
  for (const p of interior.panels()) {
    // Partitions under a roof end along its slope and are built with it in mind; beside a stair that goes on up they end at the next floor.
    if (interior.attic && p.behind.kind === 'screen' && !p.cell.well) continue;
    const key = `${p.facing}${p.at.toFixed(4)}`, list = planes.get(key);
    if (list) list.push(p); else planes.set(key, [p]);
  }
  for (const panels of planes.values()) {
    const { facing, at } = panels[0]!, plane: Plane = { facing, at }, own = holesIn(holes, plane);
    const us = cuts(panels.flatMap((p) => [p.u0, p.u1, ...own.flatMap((h) => [h.at - h.w / 2, h.at + h.w / 2]).filter((v) => v > p.u0 && v < p.u1)])), bands = panels.map((p) => lookOf(house, p).band);
    const ys = cuts([...panels.flatMap((p, i) => [p.y0, p.y1, ...(bands[i]! > 0 ? [p.cell.room.floor + bands[i]!] : [])]), ...own.flatMap((h) => [h.sill, h.head])]);
    let column = NaN, here: Panel[] = [];
    const find = (u: number, y: number): Panel | null => {
      if (u !== column) { column = u; here = panels.filter((p) => u > p.u0 && u < p.u1); }
      const panel = here.find((p) => y > p.y0 && y < p.y1);
      return panel && !(panel.behind.kind === 'outer' && own.some((h) => Math.abs(u - h.at) < h.w / 2 && y > h.sill && y < h.head)) ? panel : null;
    };
    const surfaces = new Map<string, { surface: Surface; panel: Panel }>();
    const patches = regions(us, ys, (u, y) => {
      const panel = find(u, y);
      if (!panel) return '';
      const surface = surfaceOf(house, floors, panel, y), key = `${panel.cell.room.zone}|${panel.behind.kind}|${surface.finish}|${surface.color}`;
      if (!surfaces.has(key)) surfaces.set(key, { surface, panel });
      return key;
    }).map((p) => ({ ...p, panel: surfaces.get(p.key)!.panel }));
    for (const p of patches) {
      const { surface } = surfaces.get(p.key)!, along = p.outline.map((c) => c[0]), up = p.outline.map((c) => c[1]), [u0, u1] = [Math.min(...along), Math.max(...along)], { part } = b;
      b.part = markOn(house, p.panel, [u0, u1], Math.min(...up), Math.max(...up));
      face(b, b.batch(p.panel.cell.room.zone, surface), plane, p, { upright: WOODS.has(surface.finish) });
      b.part = part;
    }
    faces.push({ plane, us, ys, holes: own, at: find, patches });
  }
  return faces;
}

/** What a wall wears at a height. */
export function surfaceOf(house: House, floors: ReturnType<typeof floorsOf>, panel: Panel, y: number): Surface {
  const { behind, cell: { room } } = panel;
  // A small step between two ceilings is part of them.
  if (behind.kind === 'slab' || (behind.kind === 'drop' && panel.y1 - panel.y0 < 0.2)) return { finish: 'paint', color: house.palette.ceiling };
  if (behind.kind === 'step') { const raised = raisedBeside(room, panel), f = floors.get(raised)!; return floorSurface(f.kind, f.color); }
  const look = lookOf(house, panel);
  if (look.band > 0 && y > room.floor + look.band) return { finish: 'paint', color: look.color };
  if (look.kind === 'wainscot' || look.kind === 'board-and-batten') return boardSurface(look.lower);
  return wallSurface(look.kind, look.lower);
}
/** The room whose raised floor a riser belongs to. */
function raisedBeside(room: HouseRoom, { facing, at, u0, u1 }: Panel): HouseRoom {
  const n = OUTWARD[facing], u = (u0 + u1) / 2, [x, z] = lengthwise(facing) === 'x' ? [u, at - n[2] * 0.05] : [at - n[0] * 0.05, u];
  return room.level.rooms.find((r) => r.floor > room.floor + 1e-3 && x > r.bounds.x && x < r.bounds.x + r.bounds.w && z > r.bounds.z && z < r.bounds.z + r.bounds.d) ?? room;
}
