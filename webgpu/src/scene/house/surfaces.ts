import type { Finish, Surface } from '../geometry/MeshBuilder';
import type { PlacedItem, RoomPalette } from '../furniture/kit';
import { STYLES, styleKeyOf, type StyleBundle } from './styles';
import type { CladdingKind, HouseSpec, Room } from './types';
import type { FloorKind, WallKind } from './types';

/** The home's own colors, resolved. */
export interface HousePalette { style: StyleBundle; wall: string; trim: string; roof: string; accent: string; /** Walls indoors. */ interior: string; ceiling: string; metal: Surface; cladding: CladdingKind }

const channels = (hex: string): [number, number, number] => { const n = Number.parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const toHex = (c: readonly number[]): string => `#${c.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('')}`;
/** Blends two sRGB colors; `t` 0 gives the first. */
export const blend = (a: string, b: string, t: number): string => { const p = channels(a), q = channels(b); return toHex(p.map((v, i) => v + (q[i]! - v) * t)); };
export const lightnessOf = (hex: string): number => { const [r, g, b] = channels(hex); return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; };

const METALS: Record<StyleBundle['metal'], Surface> = { black: { finish: 'blackMetal' }, brass: { finish: 'brass' }, chrome: { finish: 'chrome' }, bronze: { finish: 'bronze' }, steel: { finish: 'brushedSteel' } };

export function housePalette(spec: HouseSpec): HousePalette {
  const p = spec.palette, wall = p.wall ?? '#e8e2d6', cladding = (p.material === 'glass' ? 'stucco' : p.material ?? 'stucco') as CladdingKind;
  const interior = p.interior ?? (lightnessOf(wall) < 0.72 ? blend(wall, '#f3efe7', 0.82) : blend(wall, '#f6f3ec', 0.5)), style = STYLES[styleKeyOf(spec)];
  return { style, wall, trim: p.trim ?? '#f2efe8', roof: p.roof ?? '#4a4844', accent: p.accent ?? style.accent[0]!, interior, ceiling: '#f6f4ef', metal: METALS[style.metal], cladding };
}

const pick = (list: readonly string[], seed: number): string => list[seed % list.length]!;
export function roomPalette(spec: HouseSpec, house: HousePalette, room: Room): RoomPalette {
  const style = room.style ? STYLES[room.style] : house.style, n = [...(room.no ?? room.name)].reduce((sum, c) => sum + c.charCodeAt(0), 0), own = room.palette ?? {};
  const woodColor = own.wood ?? pick(style.wood, [...spec.id].reduce((sum, c) => sum + c.charCodeAt(0), 0)), units = (room.items ?? []).filter((i) => /^(counter|sink|corner)-run$/.test(i.type)) as readonly PlacedItem[], top = room.kitchen?.top ?? units.map((i) => i.top).find((t) => typeof t === 'string') ?? style.finish.kitchenTop;
  const tops: Record<string, Surface> = { stone: { finish: 'honedStone' }, marble: { finish: 'marble' }, butcher: { finish: 'oak' }, concrete: { finish: 'concrete' }, quartz: { finish: 'terrazzo', color: '#4a4a4c' }, terrazzo: { finish: 'terrazzo' } };
  return {
    wood: { finish: woodFinish(woodColor), color: woodColor }, cabinet: { finish: 'paintedWood', color: room.kitchen?.color ?? units.find((i) => i.color)?.color ?? pick(style.finish.cabinet, n) }, counter: tops[top] ?? { finish: 'honedStone' },
    fabric: { finish: 'linen', color: own.fabric ?? pick(style.fabric, n) }, fabric2: { finish: 'cotton', color: own.accent ?? pick(style.accent, n) }, rug: pick(style.rugs, n), accent: own.accent ?? pick(style.accent, n), metal: METALS[style.metal],
    trim: '#f2efe8', wall: house.interior, style: style.key, room: room.name,
  };
}

/** The grain that suits a wood of this color. */
export function woodFinish(color: string): Finish {
  const [r, , b] = channels(color), light = lightnessOf(color);
  return light < 0.14 ? 'ebony' : light < 0.3 ? 'walnut' : light < 0.42 && r - b > 60 ? 'cherry' : light > 0.62 ? 'whiteOak' : 'oak';
}

const CLADDING: Record<CladdingKind, Finish> = { stucco: 'stucco', siding: 'siding', brick: 'brick', stone: 'stoneWall', timber: 'cedar', corrugated: 'corrugated', 'board-and-batten': 'boardAndBatten', concrete: 'concrete', shingle: 'shingle' };
/** Whether a color is one that bricks come out of the kiln with; any other is paint. */
export const fired = (color: string): boolean => { const [r, g, b] = channels(color); return r > g * 1.3 && r > b * 1.4; };
/** Whether a brick has its color from paint: clay burns to reds, browns and yellows, or at most to a dark gray. */
const painted = (color: string): boolean => { const [r, , b] = channels(color); return r - b < 14 && lightnessOf(color) > 0.34; };
/** Finishes laid in level courses, which run round a pier or a post as well. */
export const COURSED: ReadonlySet<string> = new Set(['brick', 'paintedBrick', 'stoneWall', 'fieldstone']);
/** An outside wall. */
export const claddingSurface = (kind: CladdingKind, color?: string): Surface => ({ finish: kind === 'brick' && color !== undefined && painted(color) ? 'paintedBrick' : CLADDING[kind], color });

const FLOORS: Record<FloorKind, Surface> = {
  oak: { finish: 'hardwood', color: '#b18a5e' }, 'honey-oak': { finish: 'hardwood', color: '#b98548' }, walnut: { finish: 'hardwood', color: '#6b4a34' }, cherry: { finish: 'hardwood', color: '#8a4f33' }, 'white-oak': { finish: 'hardwood', color: '#cdb594' }, 'grey-wash': { finish: 'hardwood', color: '#a49c90' },
  herringbone: { finish: 'herringbone' }, chevron: { finish: 'chevron' }, tile: { finish: 'squareTile' }, 'hex-tile': { finish: 'hexTile' }, checker: { finish: 'checker' }, terracotta: { finish: 'terracotta' }, stone: { finish: 'stoneFloor' }, pavers: { finish: 'travertinePaver' }, slate: { finish: 'slate' }, concrete: { finish: 'concrete' }, carpet: { finish: 'carpet' },
  marble: { finish: 'marble' }, terrazzo: { finish: 'terrazzo' }, 'phthalo-terrazzo': { finish: 'terrazzo', color: '#2f5a52' }, 'charcoal-terrazzo': { finish: 'terrazzo', color: '#3c3d40' }, deck: { finish: 'decking' },
};
/** The least share of green and of blue that light from a board has for its red: from pale oak to cherry no wood is redder, whatever it is oiled with. */
const RUDDY = [0.44, 0.19] as const;
/** The color wood has once it is stained with another: as light as asked for, and no redder than wood gets. */
export function stained(color: string): string {
  const [r, g, b] = channels(color).map((v) => Math.pow(v / 255, 2.2)) as [number, number, number], light = 0.2126 * r + 0.7152 * g + 0.0722 * b, held = [r, Math.max(g, r * RUDDY[0]), Math.max(b, r * RUDDY[1])] as const;
  const k = light / (0.2126 * held[0] + 0.7152 * held[1] + 0.0722 * held[2]);
  return toHex(held.map((v) => Math.pow(v * k, 1 / 2.2) * 255));
}
const BOARDS: ReadonlySet<Finish> = new Set(['hardwood', 'herringbone', 'chevron', 'decking']);
export const floorSurface = (kind: FloorKind, color?: string): Surface => { const own = FLOORS[kind], tint = color ?? own.color; return tint !== undefined && BOARDS.has(own.finish) ? { finish: own.finish, color: stained(tint) } : color ? { finish: own.finish, color } : own; };

const WALLS: Record<WallKind, Finish> = { paint: 'paint', plaster: 'plaster', 'painted-brick': 'paintedBrick', brick: 'brick', stone: 'stoneWall', concrete: 'concrete', wallpaper: 'paint', wainscot: 'paint', 'board-and-batten': 'boardAndBatten', shiplap: 'shiplap', timber: 'cedar', tile: 'tile' };
/** The plain part of an inside wall; panelling and wallpaper prints are the shell's to add. */
export const wallSurface = (kind: WallKind, color?: string): Surface => ({ finish: kind === 'painted-brick' && color !== undefined && fired(color) ? 'brick' : WALLS[kind], color });

const ROOFS = { shingle: 'roofShingle', seam: 'seamMetal', tile: 'roofTile', slate: 'roofSlate', shake: 'shake', membrane: 'membrane' } as const satisfies Record<string, Finish>;
export const roofSurface = (finish: keyof typeof ROOFS, color?: string): Surface => ({ finish: ROOFS[finish], color });
