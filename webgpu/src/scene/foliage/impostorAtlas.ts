import { linear } from './color';
import { speciesInfo, type SpeciesName } from './species';

/** The plants that have pictures for the distance. Each has two files in public/impostors, so that a home fetches those of its own trees only: brightness and outline, and in fewer texels normals above hues. */
export const PICTURED = ['oak', 'linden', 'maple', 'birch', 'willow', 'cherry', 'weeping-cherry', 'apple', 'citrus', 'olive', 'spruce', 'pine', 'cypress', 'palm', 'fan-palm', 'viburnum', 'bare-oak', 'bare-linden', 'bare-birch', 'bare-apple', 'bare-viburnum', 'wind-palm', 'old-oak'] as const satisfies readonly SpeciesName[];
export type Pictured = (typeof PICTURED)[number];
export const isPictured = (species: SpeciesName): species is Pictured => (PICTURED as readonly SpeciesName[]).includes(species);

/** The layout of a species' pictures, shared by the offline bake and the shader: a column for every heading, a row for every height it is seen from. */
export const ATLAS = {
  /** Headings, over half a circle: from behind, a plant has the outline it has in front, the other way round. */
  headings: 4,
  /** Degrees above the horizon. */
  tilts: [4, 32],
  /** Texels across a picture. */
  cell: 192,
  /** Empty texels around each picture, so smaller mips do not pick up the neighbour. */
  margin: 6,
  /** The pictures of normals and of hues have these shares of the texels along each side. */
  normals: 1 / 3, hues: 1 / 2,
  /** How far the numbers of `flatten` go that a texel can hold. */
  reach: 1.6,
  /** Brightness of a white texel, against that of the color it stands for. */
  brightest: 2,
} as const;
export const SHEET_WIDTH = ATLAS.headings * ATLAS.cell, SHEET_HEIGHT = ATLAS.tilts.length * ATLAS.cell;
/** The sheet with the normals and, below them, the hues. */
export const SHAPE_WIDTH = SHEET_WIDTH * ATLAS.hues, SHAPE_HEIGHT = Math.round(SHEET_HEIGHT * (ATLAS.normals + ATLAS.hues));
/** Memory of one species' pictures on the GPU: one byte a texel in every format the loader picks, and a third more for the mips. */
export const SHEET_BYTES = (SHEET_WIDTH * SHEET_HEIGHT + SHAPE_WIDTH * SHAPE_HEIGHT) * 4 / 3;

/**
 * A direction as two numbers: where the line to it from straight below crosses the horizontal plane. Block compression keeps gray and alpha apart and each of them well;
 * a direction written as a color came out up to half a turn wrong, a dark block in the crown.
 */
export const flatten = (x: number, y: number, z: number): readonly [number, number] => { const q = (1 + Math.max(-0.75, y)) * ATLAS.reach; return [x / q, z / q]; };

/** Half the width and height, in metres, of the rectangle a species is pictured in at its usual size. It holds the plant from every baked angle; `room` is what its margins take. */
export function frameOf(species: SpeciesName): { across: number; up: number; middle: number; room: number } {
  const { height, spread } = speciesInfo(species), top = height * 1.07, radius = spread * 0.66, room = 1 / (1 - 2 * ATLAS.margin / ATLAS.cell), up = Math.max(...ATLAS.tilts.map((t) => { const a = t * Math.PI / 180; return top / 2 * Math.cos(a) + radius * Math.sin(a); }));
  return { across: radius * room, up: up * room, middle: top / 2, room };
}
/** How tall a plant may be on screen, in pixels, for its picture to look as sharp as the models beside it: a texel may not quite cover a pixel. The long shoots of a spruce run together into flat pieces before that. */
export const sharpUpTo = (species: SpeciesName): number => (species === 'spruce' ? 1.25 : 0.9) * ATLAS.cell * speciesInfo(species).height / (2 * frameOf(species).up);

export type Rgb = readonly [number, number, number];
/** What a plant is colored with, in linear light: its wood, what covers its crown, and the fruit between the leaves, or the leaves between blossoms. */
export type Hues = readonly [wood: Rgb, crown: Rgb, fruit: Rgb];
/** Mean color of the wood of each model. */
export const WOOD: Readonly<Record<Pictured, string>> = {
  oak: '#716960', 'old-oak': '#716960', 'wind-palm': '#7d7468', linden: '#726a60', maple: '#64584d', birch: '#c6c3bb', willow: '#70685e', cherry: '#5f4d46', 'weeping-cherry': '#665a53', apple: '#71685f', citrus: '#6f675e', olive: '#78726a', spruce: '#5a5044', pine: '#7c604b', cypress: '#615446', palm: '#7d7468', 'fan-palm': '#776c5e', viburnum: '#65594b', 'bare-oak': '#716960', 'bare-linden': '#726a60', 'bare-birch': '#c6c3bb', 'bare-apple': '#71685f', 'bare-viburnum': '#70685f',
};
/** What covers a crown differs a little from the color its species is known by: leaves are warmer, fronds redder and petals pinker. */
const TWIG: Rgb = [0.98, 1, 0.87], FROND: Rgb = [1.1, 1, 1.03], PETAL: Rgb = [1.15, 0.96, 0.99], BARK: Rgb = [1, 1, 1], RIPE: Partial<Record<Pictured, Rgb>> = { palm: FROND, 'wind-palm': FROND, 'fan-palm': FROND, cherry: PETAL, 'weeping-cherry': PETAL, 'bare-oak': BARK, 'bare-linden': BARK, 'bare-birch': BARK, 'bare-apple': BARK, 'bare-viburnum': BARK };
/** Whether the crown of a species is all blossom. */
export const blossoms = (species: SpeciesName): boolean => species === 'cherry' || species === 'weeping-cherry';
/** The hues of a plant with this leaf and bloom color. */
export function huesOf(species: Pictured, leaf: Rgb, bloom: Rgb): Hues {
  const wear = (color: Rgb, by: Rgb): Rgb => [color[0] * by[0], color[1] * by[1], color[2] * by[2]], covered = blossoms(species), crown = wear(covered ? bloom : leaf, RIPE[species] ?? TWIG);
  return [linear(WOOD[species]), crown, covered ? wear(leaf, TWIG) : speciesInfo(species).bloom ? bloom : crown];
}
/** The color of a place on the way from wood (0) over the crown (0.5) to fruit (1). */
export const hueAt = ([wood, crown, fruit]: Hues, at: number): Rgb => { const [a, b, t] = at < 0.5 ? [wood, crown, at * 2] as const : [crown, fruit, at * 2 - 1] as const; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
const luminance = (c: Rgb): number => c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;
/**
 * The place on that way whose hue comes closest to a color, and how bright the color is against it. Pictures hold these two in channels of their own: block compression
 * shifts the hue of colors, which shows as gray patches in a crown, and every plant gets to wear its own.
 */
export function split(color: Rgb, hues: Hues): { at: number; bright: number } {
  const y = Math.max(1e-6, luminance(color));
  let at = 0, bright = 1, least = Infinity;
  for (let i = 0; i <= 64; i++) {
    // Of two that are about as close, the one that is about as bright.
    const c = hueAt(hues, i / 64), l = luminance(c), d = Math.hypot(c[0] / l - color[0] / y, c[1] / l - color[1] / y, c[2] / l - color[2] / y) + 0.12 * Math.abs(Math.log(y / l));
    if (d < least - 1e-6) { least = d; at = i / 64; bright = y / l; }
  }
  return { at, bright };
}
