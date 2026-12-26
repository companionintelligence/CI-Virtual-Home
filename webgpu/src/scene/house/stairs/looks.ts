import type { Surface } from '../../geometry/MeshBuilder';
import type { House } from '../context';
import { floorSurface, lightnessOf, stained, woodFinish } from '../surfaces';
import type { FloorKind } from '../types';
import type { StairPlan } from './plan';
import type { RailLook, RailStyle } from './rails';

const WOODS: Partial<Record<FloorKind, Surface>> = {
  oak: { finish: 'oak', color: '#b18a5e' }, 'honey-oak': { finish: 'oak', color: '#b98548' }, walnut: { finish: 'walnut', color: '#6b4a34' }, cherry: { finish: 'cherry', color: stained('#8a4f33') }, 'white-oak': { finish: 'whiteOak', color: '#cdb594' }, 'grey-wash': { finish: 'whiteOak', color: '#a49c90' },
};
/** Treads cut from one board, or from the stone a floor is laid with. */
export const boardSurface = (kind: FloorKind): Surface => WOODS[kind] ?? floorSurface(kind);

const warmth = (hex: string): number => { const n = Number.parseInt(hex.slice(1), 16); return ((n >> 16) - (n & 255)) / 255; };
/** What a color stands for on a string, a post or a beam: steel, stained wood or paint. */
export function framing(color: string, steel: boolean): Surface {
  const light = lightnessOf(color), warm = warmth(color);
  if (warm > 0.1 && light < 0.68) return { finish: woodFinish(color), color };
  if (steel && light < 0.7) return { finish: light < 0.32 ? 'blackMetal' : 'brushedSteel', color };
  return { finish: 'paintedWood', color };
}

const PAINT: Surface = { finish: 'paintedWood', color: '#f1eee7' };
/** The railings round a hole in a floor: their height, and how far outside its edge they stand. */
export const GUARD = { h: 1.02, out: 0.03 } as const;
const RAILS: Record<House['palette']['style']['key'], RailStyle> = { modern: 'glass', scandi: 'glass', 'mid-century': 'glass', industrial: 'metal', mediterranean: 'metal', tropical: 'timber', craftsman: 'timber', farmhouse: 'timber', cottage: 'colonial' };
/** The railing a home would have where its spec names none, and how each kind is made there. */
export const usualRail = (house: House): RailStyle => RAILS[house.palette.style.key];
export function railLook(house: House, style: RailStyle, color?: string, h = 1): RailLook {
  const { style: { key, wood }, metal } = house.palette, warm = key === 'scandi' || key === 'mid-century' || key === 'tropical', timber: Surface = { finish: woodFinish(wood[0]!), color: wood[0]! }, dark: Surface = { finish: 'walnut', color: '#5f3f2a' };
  const plain: Surface = metal.finish === 'brass' || metal.finish === 'bronze' ? { finish: 'blackMetal' } : metal;
  switch (style) {
    case 'glass': return { style, h, body: color ? framing(color, true) : plain, hand: color ? framing(color, true) : warm ? timber : plain };
    case 'metal': return { style, h, body: color ? framing(color, true) : { finish: 'blackMetal' }, hand: color ? framing(color, true) : { finish: 'blackMetal' } };
    case 'timber': return color ? { style, h, body: framing(color, false), hand: framing(color, false) } : key === 'farmhouse' || key === 'cottage' ? { style, h, body: PAINT, hand: dark } : { style, h, body: timber, hand: timber };
    case 'colonial': return { style, h, body: color ? framing(color, false) : PAINT, hand: dark };
    case 'slats': return { style, h, body: color ? framing(color, false) : timber, hand: color ? framing(color, false) : timber };
    case 'parapet': return { style, h, body: { finish: 'stucco', color: color ?? house.palette.wall }, hand: { finish: 'honedStone', color: '#cfc8ba' } };
  }
}

export interface StairLook { tread: Surface; /** Boards between the treads; null leaves them open. */ riser: Surface | null; string: Surface; /** Plate thickness of the strings. */ plate: number; thick: number; rail: RailLook }
export function stairLook({ spec, style }: StairPlan, rail: RailLook): StairLook {
  const steel = style === 'timber' || style === 'spiral', stone = spec.treadWood !== undefined && !WOODS[spec.treadWood], string = spec.stringer ? framing(spec.stringer, steel) : steel ? { finish: 'blackMetal', color: '#2f3235' } as const : PAINT;
  const tread = boardSurface(spec.treadWood ?? (style === 'colonial' ? 'walnut' : 'oak')), closed = spec.riser ? spec.riser === 'closed' : !steel;
  return { tread, string, riser: closed ? (steel ? (stone ? tread : PAINT) : string.finish === 'paintedWood' ? string : PAINT) : null, plate: string.finish === 'blackMetal' || string.finish === 'brushedSteel' ? 0.014 : 0.036, thick: stone ? 0.04 : steel ? 0.05 : 0.032, rail };
}
