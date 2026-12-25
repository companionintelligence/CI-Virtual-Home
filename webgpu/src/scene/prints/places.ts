import type { Print } from '../geometry/MeshBuilder';

/** A print and its square in the atlas: its corner in the layer, and its side, as shares of a layer's side. */
export interface PlacedPrint extends Print { layer: number; x: number; y: number; span: number }

/** Metres across a picture up to which a quarter or half of a layer's side is enough for it: about 700 texels a metre on a desktop. */
const SMALL = [[0.36, 0.25], [0.72, 0.5]] as const;
/** Pages have thin lines and are read from close by, so all but the smallest get half a side: about 1,700 texels a metre. */
const PAGE = [[0.16, 0.25], [0.72, 0.5]] as const;
/** The share of a smaller square, on each side, in which its picture's edge goes on, so that neighbors never show in its mipmaps. */
export const PRINT_MARGIN = 1 / 64;
export const marginOf = (span: number): number => (span < 1 ? PRINT_MARGIN : 0);

/** Gives large pictures a layer each and lets smaller ones share. `metres`: how large each one is where it hangs or lies. */
export function placePrints(prints: readonly Print[], metres: readonly number[]): PlacedPrint[] {
  // The Core is looked at from close by.
  const spans = prints.map(({ name }, i) => (name.startsWith('core') ? 0.5 : (name.includes(':') ? PAGE : SMALL).find(([most]) => metres[i]! <= most)?.[1] ?? 1)), out: PlacedPrint[] = [];
  let filled = 0;
  // Largest first, so every square starts at a multiple of its own side. A layer holds sixteen of the smallest, counted in twos and fours.
  for (const i of prints.map((_, i) => i).sort((p, q) => spans[q]! - spans[p]! || p - q)) {
    const span = spans[i]!, at = filled % 16;
    out[i] = { ...prints[i]!, layer: Math.floor(filled / 16), x: ((at & 1) + (at >> 1 & 2)) / 4, y: ((at >> 1 & 1) + (at >> 2 & 2)) / 4, span };
    filled += span * span * 16;
  }
  return out;
}

/** Where a place in a picture is in the atlas: layer + across, up. */
export function inAtlas({ layer, x, y, span }: PlacedPrint, u: number, v: number): [number, number] {
  const m = marginOf(span);
  return [layer + x + span * (m + u * (1 - 2 * m)), y + span * (m + v * (1 - 2 * m))];
}

/** The print whose square holds a place in the atlas. */
export function printAt(prints: readonly PlacedPrint[], u: number, v: number): PlacedPrint | undefined {
  const layer = Math.floor(u), across = u - layer;
  return prints.find((p) => p.layer === layer && across >= p.x && across <= p.x + p.span && v >= p.y && v <= p.y + p.span);
}
