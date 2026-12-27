import type { Mineral } from './patterns/mineral';
import type { Pair, Tone } from './patterns/noise';
import type { Profile } from './patterns/profile';
import type { Scatter } from './patterns/scatter';
import type { Timber } from './patterns/timber';
import type { Weave } from './patterns/weave';

/**
 * Every finish, in a fixed order: vertices store a finish as its place in this list. New ones go at the end.
 * Plain data without three.js, so planning code in the worker can read it.
 */
export const FINISHES = [
  'boardConcrete', 'travertine', 'tile', 'poolTile', 'brick', 'cedar', 'hardwood', 'oak', 'honedStone', 'stucco', 'plaster', 'steel', 'brass', 'linen', 'rug', 'ceramic', 'ground',
  'siding', 'boardAndBatten', 'shingle', 'shake', 'stoneWall', 'fieldstone', 'corrugated', 'concrete', 'paint', 'shiplap', 'limewash',
  'roofShingle', 'roofSlate', 'roofTile', 'seamMetal', 'membrane',
  'herringbone', 'chevron', 'hexTile', 'squareTile', 'checker', 'terracotta', 'stoneFloor', 'slate', 'terrazzo', 'marble', 'carpet', 'decking', 'pavers',
  'walnut', 'cherry', 'whiteOak', 'pine', 'ebony', 'paintedWood', 'bamboo', 'wicker', 'plywood', 'cork',
  'velvet', 'wool', 'boucle', 'leather', 'cotton', 'canvas', 'knit', 'sheer', 'fur',
  'chrome', 'brushedSteel', 'blackMetal', 'copper', 'bronze', 'aluminium',
  'porcelain', 'plastic', 'gloss', 'rubber', 'paper', 'wax',
  'leaf', 'bark', 'soil', 'lawn', 'meadow', 'forestFloor', 'sand', 'desertGround', 'gravel', 'mulch', 'rock', 'moss', 'asphalt', 'sidewalk', 'flagstone', 'cobble', 'brickPaver', 'travertinePaver', 'clay', 'paintedBrick', 'terry',
  'lacquer',
  'weather',
  'handBrick', 'ashlar', 'flint', 'rammedEarth', 'larch', 'charredWood', 'zinc', 'patina', 'thatch', 'encaustic', 'linoleum',
] as const;

export type Finish = (typeof FINISHES)[number];

const PLACES = new Map<string, number>(FINISHES.map((name, place) => [name, place]));

/** A finish's place in FINISHES. */
export function finishIndex(name: Finish): number {
  const place = PLACES.get(name);
  if (place === undefined) throw new Error(`Unknown finish: ${name}`);
  return place;
}

/** The families of patterns: one shader each, whose parameters make a finish. */
export interface Families { mineral: Mineral; timber: Timber; weave: Weave; scatter: Scatter; profile: Profile }
export type FamilyName = keyof Families;
type Look = { [K in FamilyName]: { family: K; look: Partial<Families[K]> } }[FamilyName];

/** How one finish looks, in metres and linear albedos. */
export type FinishSpec = Look & {
  /** Average albedo of its face, joints left out. A paint replaces exactly this. */
  color: Tone;
  /** Metres one repeat covers, across u and v. */
  size: Pair;
  /** Metres from the face to the deepest point. */
  depth: number;
  /** The relief is deep enough to show parallax. */
  relief?: true;
  metalness?: number;
  /** A paint covers the metal instead of tinting it. */
  coated?: true;
  /** Fine enough at half the texels. */
  small?: true;
  /** The steepest slope of its relief, metres per metre; 1 when left out. */
  steep?: number;
  /**
   * Units across and up that may stand in for one another, so that no wall repeats: each place on a wall shows one picked at random. 0 across slides whole
   * courses instead. The third number shifts each course against the one below, in units; -1 shifts them at random.
   */
  swap?: readonly [number, number, number];
  /** How much such units differ in tone. */
  tone?: number;
  /** Slow change of tone over metres. */
  drift?: number;
  /** Up close its own relief shows again this many times finer, which keeps it crisp. */
  fine?: number;
  /** Light caught by the tips of fibers at grazing angles. */
  sheen?: number;
  /** Roughness gained from afar, where the relief shrinks below a pixel. */
  far?: number;
};

/**
 * What rain, dust and hands leave on a finish, from 0 to 1: `rain` out of doors, `hands` on what shines. A color stays a color of its matter: no burnt clay, stone or
 * concrete is as vivid as a paint, and `vivid` is the most that the strongest channel may stand over the weakest, as a share of it.
 */
export interface Wear { rain: number; hands: number; vivid: number }
const FIRED: Wear = { rain: 1, hands: 0, vivid: 0.7 }, STONY: Wear = { rain: 1, hands: 0, vivid: 0.42 }, WOODEN: Wear = { rain: 0.7, hands: 0.3, vivid: 0.8 }, SHEET: Wear = { rain: 0.6, hands: 0.2, vivid: 1 }, SHINY: Wear = { rain: 0.3, hands: 0.8, vivid: 1 }, GROWN: Wear = { rain: 0, hands: 0, vivid: 1 }, PLAIN: Wear = { rain: 0.5, hands: 0, vivid: 1 };
const WEAR: { readonly [name in Finish]?: Wear } = {
  ...Object.fromEntries((['brick', 'handBrick', 'roofTile', 'terracotta', 'brickPaver', 'clay'] as const).map((name) => [name, FIRED])),
  ...Object.fromEntries((['boardConcrete', 'ashlar', 'flint', 'rammedEarth', 'zinc', 'patina', 'honedStone', 'travertine', 'stoneWall', 'fieldstone', 'concrete', 'roofShingle', 'roofSlate', 'membrane', 'stoneFloor', 'slate', 'pavers', 'sidewalk', 'flagstone', 'cobble', 'travertinePaver', 'asphalt', 'gravel', 'rock'] as const).map((name) => [name, STONY])),
  ...Object.fromEntries((['cedar', 'larch', 'charredWood', 'thatch', 'shingle', 'shake', 'decking', 'bamboo', 'plywood', 'pine', 'oak', 'walnut', 'cherry', 'whiteOak'] as const).map((name) => [name, WOODEN])),
  ...Object.fromEntries((['hardwood', 'herringbone', 'chevron', 'linoleum', 'encaustic', 'marble', 'terrazzo', 'checker', 'squareTile', 'hexTile'] as const).map((name) => [name, { ...WOODEN, hands: 0.55, vivid: 0.78 }])),
  ...Object.fromEntries((['siding', 'boardAndBatten', 'seamMetal', 'corrugated', 'aluminium', 'steel', 'blackMetal', 'copper', 'bronze', 'gloss', 'paintedWood', 'plastic'] as const).map((name) => [name, SHEET])),
  ...Object.fromEntries((['brushedSteel', 'chrome', 'brass', 'lacquer', 'porcelain', 'tile'] as const).map((name) => [name, SHINY])),
  ...Object.fromEntries((['leaf', 'bark', 'soil', 'lawn', 'meadow', 'forestFloor', 'ground', 'moss', 'mulch', 'fur', 'poolTile', 'weather'] as const).map((name) => [name, GROWN])),
  stucco: { rain: 1, hands: 0, vivid: 0.7 }, limewash: { rain: 1, hands: 0, vivid: 0.7 }, plaster: { rain: 1, hands: 0, vivid: 0.75 }, paintedBrick: { rain: 0.9, hands: 0, vivid: 0.8 },
};
export const wearOf = (name: Finish): Wear => WEAR[name] ?? PLAIN;

/** Past its limit a color still grows more vivid, by this share, so that no two paints become one. */
export const YIELD = 0.3;
/** Fresh white paint, and how much of what lies above is left: nothing in a home gives back more light than paper. */
export const WHITE = { from: 0.62, most: 0.8 } as const;
/** The color that a finish takes on when it is given one, in linear light. The shader does the same (see `kept` in finishSurface.ts). */
export function kept(color: Tone, name: Finish): Tone {
  const { vivid } = wearOf(name), [r, g, b] = color, light = 0.2126 * r + 0.7152 * g + 0.0722 * b, high = Math.max(r, g, b), low = Math.min(r, g, b), own = high > 0 ? (high - low) / high : 0, least = own > vivid ? vivid + (own - vivid) * YIELD : own;
  const k = own > vivid ? least * light / (high - low - least * (high - light)) : 1, over = Math.max(0, light - WHITE.from), room = WHITE.most - WHITE.from, dim = over > 0 ? (WHITE.from + room * over / (over + room)) / light : 1;
  return color.map((c) => (light + (c - light) * k) * dim) as unknown as Tone;
}

/** Light a thin sheet of a finish lets through, tinted with its color. Below 0 for a leaf, which hangs in no folds. */
export const through = (name: Finish): number => THROUGH[name] ?? 0;
const THROUGH: { readonly [name in Finish]?: number } = { sheer: 0.42, linen: 0.17, cotton: 0.14, canvas: 0.1, knit: 0.12, paper: 0.24, leaf: -0.3, wool: 0.04 };

/**
 * `swap` and `tone` as one whole number that a 32-bit float holds exactly: units across in bits 0 to 4, up in 5 to 9, the shift in 64ths of a unit in
 * 10 to 15 with 63 for a random one, thousandths of tone from 16. 0 when nothing swaps.
 */
export function packSwap({ swap, tone = 0 }: FinishSpec): number {
  if (!swap) return 0;
  const [across, up, shift] = swap;
  return across + up * 2 ** 5 + (shift < 0 ? 63 : shift * 64) * 2 ** 10 + Math.round(tone * 1000) * 2 ** 16;
}

/** Two constants as one number, so that they take one place on the way to the pixel: `a` in 200ths before the point, `b` behind it. */
export const packPair = (a: number, b: number): number => Math.round(a * 200) + 0.25 + b;
/** The same for the drift of tone behind the point and, before it, 15ths of what rain and, times 16, of what hands leave. */
export const packWear = (name: Finish, drift: number): number => { const { rain, hands } = wearOf(name); return Math.round(rain * 15) + 16 * Math.round(hands * 15) + 0.25 + drift; };

const grey = (v: number): Tone => [v, v, v];
const times = ([r, g, b]: Tone, k: number): Tone => [r * k, g * k, b * k];

const brick = (color: Tone, mortar: Tone): FinishSpec => ({
  color, size: [0.9, 0.6], depth: 0.012, relief: true, steep: 2, swap: [4, 8, 0.5], tone: 0.2, drift: 0.05,
  family: 'mineral', look: {
    units: [4, 8], joint: 0.01, sunk: 0.008, mortar, corner: 0.003, ragged: 0.0016, chipped: 0.004, arris: 0.003, pillow: [0.02, 0.0008], proud: 0.0018, tilt: 0.012, low: times(color, 0.85), high: times(color, 1.12), accent: times(color, 0.62), accents: 0.2,
    cloud: [0.07, 0.05], cloudTone: 0.16, cloudRough: 0.04, relief: [0.03, 0.02], reliefDepth: 0.0016, grain: [0.0022, 0.0022], grainTone: 0.1, grainDepth: 0.0004, specks: [0.014, 0.014], specked: 0.16, speck: times(color, 0.5),
    pits: [0.024, 0.02], pitted: 0.4, pitDepth: 0.0025, roughness: 0.86, grime: 0.3,
  },
});
/** Fired and glazed tile, flat but for a soft edge. */
const tile = (color: Tone, across: number, up: number, joint: number, roughness: number, extra: Partial<Mineral> = {}): Look & { color: Tone } => ({
  color, family: 'mineral', look: {
    units: [across, up], joint, sunk: joint * 0.8, mortar: [0.5, 0.49, 0.46], corner: 0.0015, arris: 0.0018, proud: 0.0004, tilt: 0.008, low: times(color, 0.96), high: times(color, 1.04), cloud: [0.12, 0.12], cloudTone: 0.05, cloudRough: 0.03, roughness, grime: 0.25, ...extra,
  },
});
/** Boards glued edge to edge, as furniture and doors are made. */
const joinery = (color: Tone, dark: number, look: Partial<Timber> = {}): FinishSpec => ({
  color, size: [1.2, 0.56], depth: 0.0004, steep: 0.25, drift: 0.02, swap: [0, 4, -1],
  family: 'timber', look: { boards: [1, 4], ends: 0, light: times(color, 1.18), dark: [color[0] * dark, color[1] * dark * 0.9, color[2] * dark * 0.82], tone: 0.05, relief: 0.00012, rings: 0.0024, roughness: 0.42, ...look },
});
/** The same at half the texels, for species that show on few things. */
const smallJoinery = (color: Tone, dark: number, look: Partial<Timber> = {}): FinishSpec => ({ ...joinery(color, dark, { boards: [1, 3], ...look }), size: [0.8, 0.42], small: true, swap: [0, 3, -1] });
const cloth = (color: Tone, size: number, look: Partial<Weave>, more: Partial<Pick<FinishSpec, 'depth' | 'steep' | 'sheen' | 'swap' | 'small' | 'drift'>> = {}): FinishSpec => ({
  color, size: [size, size], depth: 0.0004, small: true, steep: 1, sheen: 0.25, drift: 0.03, ...more, family: 'weave', look: { warp: color, weft: times(color, 0.96), ...look },
});
/** Yarn or hair that stands up, strand over strand. */
const pile = (color: Tone, size: number, depth: number, look: Partial<Scatter>, more: Partial<Pick<FinishSpec, 'steep' | 'sheen' | 'drift'>> = {}): FinishSpec => ({
  color, size: [size, size], depth, small: true, steep: 1.2, sheen: 0.35, drift: 0.05, ...more, family: 'scatter', look: { low: times(color, 0.8), high: times(color, 1.15), bed: times(color, 0.4), bedHigh: times(color, 0.6), dome: 1, patch: [0.1, 0.1], patchy: 0.15, streak: 0.1, roughness: 0.95, ...look },
});
/** Matter without a pattern: paint, porcelain, plastic, metal. */
const even = (color: Tone, roughness: number, look: Partial<Mineral> = {}, more: Partial<Pick<FinishSpec, 'metalness' | 'coated' | 'depth' | 'steep' | 'drift' | 'fine' | 'size' | 'sheen'>> = {}): FinishSpec => ({
  color, size: [0.5, 0.5], depth: 0.0002, small: true, steep: 0.1, drift: 0.01, ...more, family: 'mineral', look: { low: color, high: color, cloud: [0.12, 0.12], cloudTone: 0.02, cloudRough: 0.03, roughness, ...look },
});
/** Metal worked in one direction, along u. */
const brushed = (color: Tone, roughness: number, strength = 1): FinishSpec => even(color, roughness, { grain: [0.09, 0.0011], grainTone: 0.03 * strength, grainRough: 0.07 * strength, grainDepth: 0.000006 * strength, cloud: [0.25, 0.12], cloudTone: 0.008, cloudRough: 0.015 }, { metalness: 1, steep: 0.03, size: [0.5, 0.25] });
const ground = (color: Tone, size: number, depth: number, look: Partial<Scatter>, more: Partial<Pick<FinishSpec, 'sheen' | 'small'>> = {}): FinishSpec => ({ color, size: [size, size], depth, steep: 2, drift: 0.12, ...more, family: 'scatter', look: { low: times(color, 0.7), high: times(color, 1.35), ...look } });

/** Bedded horizontally, along u, with the voids that gas left between the beds. */
const TRAVERTINE: Partial<Mineral> = {
  low: [0.57, 0.49, 0.385], high: [0.63, 0.555, 0.445], cloud: [0.8, 0.09], cloudTone: 0.15, cloudRough: 0.05, stain: [0.46, 0.37, 0.27], stainSize: [0.8, 0.06], stained: 0.75, relief: [0.05, 0.02], reliefDepth: 0.0003,
  grain: [0.012, 0.005], grainTone: 0.05, pits: [0.027, 0.0095], pitted: 0.55, pitDepth: 0.003, roughness: 0.42,
};

export const SPECS: Record<Finish, FinishSpec> = {
  // Walls and cladding
  brick: brick([0.58, 0.52, 0.44], [0.46, 0.44, 0.4]),
  boardConcrete: {
    color: [0.34, 0.33, 0.31], size: [2.4, 1.2], depth: 0.007, relief: true, steep: 1, swap: [1, 8, -1], tone: 0.1, drift: 0.1,
    family: 'timber', look: { boards: [1, 8], ends: 2, gap: 0.0016, groove: 0.003, light: [0.34, 0.33, 0.31], dark: [0.29, 0.28, 0.265], covered: 1, cast: 1, tone: 0.18, relief: 0.0009, proud: 0.0026, tilt: 0.006, rings: 0.004, knots: 0.3, knot: 0.005, roughness: 0.78 },
  },
  concrete: even([0.42, 0.41, 0.39], 0.76, {
    cloud: [0.46, 0.35], cloudTone: 0.17, cloudRough: 0.09, stain: [0.31, 0.3, 0.28], stainSize: [0.23, 0.35], stained: 0.42, relief: [0.1, 0.1], reliefDepth: 0.0005, grain: [0.0045, 0.0045], grainTone: 0.07, grainDepth: 0.0002, specks: [0.009, 0.009], specked: 0.14, speck: [0.3, 0.29, 0.27], pits: [0.0125, 0.0125], pitted: 0.34, pitDepth: 0.0012,
  }, { size: [1.4, 1.4], depth: 0.003, steep: 0.6, drift: 0.1, fine: 5.3 }),
  stucco: even([0.74, 0.72, 0.68], 0.9, {
    cloud: [0.22, 0.16], cloudTone: 0.04, cloudRough: 0.03, relief: [0.05, 0.035], reliefDepth: 0.0009, grain: [0.0042, 0.0042], grainTone: 0.05, grainDepth: 0.0013, stain: [0.66, 0.635, 0.59], stainSize: [0.48, 0.32], stained: 0.22,
  }, { size: [0.96, 0.96], depth: 0.003, steep: 1, drift: 0.045, fine: 2.7 }),
  plaster: even([0.78, 0.76, 0.72], 0.82, { cloud: [0.3, 0.24], cloudTone: 0.008, cloudRough: 0.04, relief: [0.2, 0.15], reliefDepth: 0.0002, reliefTone: 0.015, grain: [0.004, 0.004], grainTone: 0.015, grainDepth: 0.00006 }, { size: [1.2, 1.2], depth: 0.001, steep: 0.08, drift: 0.01, fine: 4.7 }),
  limewash: even([0.74, 0.72, 0.68], 0.94, { cloud: [0.12, 0.16], cloudTone: 0.075, stain: [0.84, 0.825, 0.795], stainSize: [0.11, 0.2], stained: 0.3, relief: [0.09, 0.14], reliefDepth: 0.0004, reliefTone: 0.05, grain: [0.004, 0.012], grainTone: 0.05, grainDepth: 0.0001 }, { size: [2.4, 2.4], depth: 0.0008, steep: 0.15, drift: 0.09, fine: 4.7 }),
  paint: even([0.8, 0.79, 0.76], 0.62, { cloud: [0.2, 0.2], cloudTone: 0.006, cloudRough: 0.04, relief: [0.0065, 0.009], reliefDepth: 0.0001, reliefTone: 0.05, grain: [0.0024, 0.003], grainTone: 0.006, grainDepth: 0.00002 }, { size: [0.6, 0.6], depth: 0.0002, steep: 0.05, drift: 0.022, fine: 1.9 }),
  siding: {
    color: [0.62, 0.6, 0.56], size: [2.4, 1.2], depth: 0.011, relief: true, steep: 1, swap: [1, 8, -1], tone: 0.03, drift: 0.03,
    family: 'timber', look: { boards: [1, 8], ends: 2, gap: 0, bevel: [0.0015, 0.0006], lap: 0.0095, light: [0.62, 0.6, 0.56], dark: [0.58, 0.56, 0.52], covered: 1, tone: 0.03, relief: 0.0005, tilt: 0.004, rings: 0.0045, fiber: 0.1, roughness: 0.62 },
  },
  shiplap: {
    color: [0.78, 0.76, 0.72], size: [2.4, 1.12], depth: 0.006, relief: true, steep: 1, swap: [0, 8, -1], tone: 0.02, drift: 0.015,
    family: 'timber', look: { boards: [1, 8], ends: 0, gap: 0.0032, groove: 0.0055, bevel: [0.0014, 0.0008], light: [0.78, 0.76, 0.72], dark: [0.72, 0.7, 0.66], covered: 1, tone: 0.025, relief: 0.0002, tilt: 0.003, rings: 0.004, knots: 0.3, knot: 0.008, roughness: 0.52 },
  },
  cedar: {
    color: [0.33, 0.185, 0.1], size: [2.4, 1.19], depth: 0.0075, relief: true, steep: 1, swap: [1, 9, -1], tone: 0.1, drift: 0.04,
    family: 'timber', look: { boards: [1, 9], ends: 2, gap: 0.004, groove: 0.0065, bevel: [0.0016, 0.0011], light: [0.46, 0.25, 0.125], dark: [0.24, 0.1, 0.045], contrast: 0.75, tone: 0.24, rings: 0.0021, figure: 0.4, fiber: 0.14, knots: 0.22, knot: 0.007, relief: 0.0004, proud: 0.0006, tilt: 0.006, roughness: 0.6 },
  },
  boardAndBatten: {
    color: [0.66, 0.64, 0.6], size: [1.2, 1.2], depth: 0.019, relief: true, steep: 2, drift: 0.03,
    family: 'profile', look: { shape: 3, count: [3, 1], rib: [0.045, 0.018], low: grey(0.6), high: grey(0.62), cloud: [0.14, 0.5], clouded: 0.03, streaked: 0.03, grain: [0.003, 0.05], grainTone: 0.03, grainDepth: 0.0002, roughness: 0.62 },
  },
  shingle: {
    color: [0.34, 0.26, 0.18], size: [1.2, 1], depth: 0.016, relief: true, steep: 2, swap: [2, 8, -1], tone: 0.12, drift: 0.06,
    family: 'mineral', look: { units: [8, 8], uneven: [0.7, 0.12], band: [4, 1], joint: 0.003, sunk: 0.008, mortar: [0.08, 0.062, 0.045], arris: 0.0012, lap: 0.009, proud: 0.0015, tilt: 0.02, ragged: 0.0012, low: [0.29, 0.22, 0.15], high: [0.4, 0.31, 0.22], accent: [0.3, 0.28, 0.25], accents: 0.25, cloud: [0.016, 0.3], cloudTone: 0.18, relief: [0.006, 0.2], reliefDepth: 0.001, grain: [0.0022, 0.06], grainTone: 0.26, grainDepth: 0.0006, roughness: 0.88, grime: 0.4 },
  },
  shake: {
    color: [0.27, 0.22, 0.16], size: [1.5, 1.2], depth: 0.03, relief: true, steep: 2, swap: [2, 6, -1], tone: 0.14, drift: 0.08,
    family: 'mineral', look: { units: [8, 6], uneven: [0.8, 0.2], band: [4, 1], joint: 0.005, sunk: 0.016, mortar: [0.07, 0.055, 0.04], arris: 0.002, lap: 0.017, proud: 0.004, tilt: 0.04, ragged: 0.0025, low: [0.2, 0.16, 0.12], high: [0.36, 0.3, 0.23], accent: [0.28, 0.27, 0.25], accents: 0.35, cloud: [0.04, 0.4], cloudTone: 0.2, relief: [0.012, 0.3], reliefDepth: 0.008, cleft: 0.25, grain: [0.003, 0.08], grainTone: 0.3, grainDepth: 0.0012, roughness: 0.92, grime: 0.45 },
  },
  stoneWall: {
    color: [0.38, 0.35, 0.3], size: [1.8, 1.2], depth: 0.032, relief: true, steep: 2, swap: [0, 4, -1], drift: 0.08,
    family: 'mineral', look: {
      units: [6, 12], uneven: [0.8, 0.7], band: [0, 3], joint: 0.006, sunk: 0.022, mortar: [0.16, 0.15, 0.135], corner: 0.007, ragged: 0.007, arris: 0.005, pillow: [0.024, 0.005], proud: 0.013, tilt: 0.06, low: [0.27, 0.25, 0.22], high: [0.47, 0.43, 0.37], accent: [0.36, 0.25, 0.16], accents: 0.22,
      cloud: [0.2, 0.12], cloudTone: 0.22, stain: [0.4, 0.29, 0.18], stainSize: [0.2, 0.1], stained: 0.4, relief: [0.1, 0.05], reliefDepth: 0.011, cleft: 0.45, grain: [0.003, 0.003], grainTone: 0.09, grainDepth: 0.0006, roughness: 0.88, grime: 0.35,
    },
  },
  fieldstone: {
    color: [0.33, 0.31, 0.27], size: [2.4, 2.4], depth: 0.05, relief: true, steep: 2, drift: 0.1,
    family: 'mineral', look: {
      layout: 2, units: [10, 12], uneven: [0.12, 0], joint: 0.016, corner: 0.011, sunk: 0.021, mortar: [0.4, 0.37, 0.32], covered: 0.3, ragged: 0.007, arris: 0.007, pillow: [0.07, 0.012], proud: 0.012, tilt: 0.05, hued: 0.06, low: [0.18, 0.18, 0.175], high: [0.45, 0.42, 0.37], accent: [0.34, 0.22, 0.14], accents: 0.16, cloud: [0.2, 0.2], cloudTone: 0.25, stain: [0.42, 0.33, 0.22], stainSize: [0.15, 0.15], stained: 0.35,
      relief: [0.1, 0.1], reliefDepth: 0.009, grain: [0.005, 0.005], grainTone: 0.12, grainDepth: 0.0008, specks: [0.03, 0.03], specked: 0.25, speck: [0.13, 0.13, 0.13], roughness: 0.86, grime: 0.16,
    },
  },
  travertine: { color: [0.6, 0.52, 0.41], size: [3.2, 1.6], depth: 0.004, relief: true, steep: 1.2, swap: [0, 1, -1], drift: 0.03, family: 'mineral', look: TRAVERTINE },
  tile: { ...tile([0.62, 0.69, 0.66], 4, 8, 0.0024, 0.09, { pillow: [0.03, 0.0005], tilt: 0.012, cloud: [0.06, 0.06], cloudTone: 0.07, relief: [0.05, 0.05], reliefDepth: 0.0004, accent: [0.5, 0.6, 0.57], accents: 0.12 }), size: [0.6, 0.6], depth: 0.003, relief: true, steep: 1.2, swap: [4, 8, 0.5], tone: 0.1, drift: 0.015, far: 0.12 },
  poolTile: { ...tile([0.17, 0.42, 0.46], 16, 16, 0.002, 0.14, { low: [0.1, 0.32, 0.38], high: [0.25, 0.52, 0.55], accent: [0.45, 0.66, 0.66], accents: 0.1, tilt: 0.03, corner: 0.002 }), size: [0.4, 0.4], depth: 0.002, small: true, steep: 1.2, swap: [16, 16, 0], tone: 0.2, drift: 0.02, far: 0.2 },
  // Roofs
  roofShingle: {
    color: [0.1, 0.098, 0.096], size: [1.2, 1.144], depth: 0.008, small: true, steep: 1.5, swap: [2, 8, -1], tone: 0.09, drift: 0.08,
    family: 'mineral', look: { units: [8, 8], uneven: [0.85, 0], band: [4, 1], joint: 0.0005, sunk: 0.0005, mortar: [0.085, 0.084, 0.083], arris: 0.0006, lap: 0.0035, proud: 0.004, low: [0.08, 0.079, 0.079], high: [0.12, 0.117, 0.113], accent: [0.145, 0.133, 0.12], accents: 0.12, cloud: [0.05, 0.05], cloudTone: 0.2, grain: [0.0047, 0.0047], grainTone: 0.38, grainDepth: 0.0009, roughness: 0.94, grime: 0.2 },
  },
  roofSlate: {
    color: [0.13, 0.14, 0.155], size: [1.5, 1.2], depth: 0.012, relief: true, steep: 1.5, swap: [6, 6, 0.5], tone: 0.2, drift: 0.08,
    family: 'mineral', look: { units: [6, 6], uneven: [0, 0.05], joint: 0.004, sunk: 0.007, mortar: [0.025, 0.025, 0.03], ragged: 0.0018, arris: 0.0012, lap: 0.0065, proud: 0.0015, tilt: 0.012, low: [0.1, 0.107, 0.12], high: [0.165, 0.175, 0.19], accent: [0.15, 0.13, 0.14], accents: 0.25, cloud: [0.15, 0.1], cloudTone: 0.12, cloudRough: 0.06, relief: [0.07, 0.1], reliefDepth: 0.0022, cleft: 0.75, grain: [0.003, 0.004], grainTone: 0.05, grainDepth: 0.0001, roughness: 0.6, grime: 0.3 },
  },
  roofTile: {
    color: [0.38, 0.175, 0.098], size: [1.2, 1.32], depth: 0.064, relief: true, steep: 2.5, swap: [5, 4, 0], tone: 0.24, drift: 0.08, far: 0.1,
    family: 'profile', look: { shape: 2, count: [5, 4], rib: [0.2, 0.046], lip: 0.018, low: [0.28, 0.118, 0.07], high: [0.48, 0.24, 0.14], cloud: [0.09, 0.13], clouded: 0.3, streaked: 0.16, grain: [0.004, 0.004], grainTone: 0.08, grainDepth: 0.0004, roughness: 0.82 },
  },
  seamMetal: {
    color: [0.2, 0.21, 0.22], size: [0.9, 0.9], depth: 0.027, small: true, steep: 2.5, drift: 0.05, far: 0.08,
    family: 'profile', look: { shape: 1, count: [2, 1], rib: [0.014, 0.025], dent: 0.0007, low: grey(0.4), high: grey(0.4), cloud: [0.3, 0.9], clouded: 0.04, streaked: 0.05, grain: [0.004, 0.004], grainTone: 0.02, grainRough: 0.03, roughness: 0.4 },
  },
  corrugated: {
    color: [0.42, 0.43, 0.44], size: [0.608, 0.608], depth: 0.018, small: true, steep: 1, metalness: 0.8, coated: true, drift: 0.08, far: 0.15,
    family: 'profile', look: { shape: 0, count: [8, 1], rib: [0.04, 0.018], low: grey(0.42), high: grey(0.42), cloud: [0.07, 0.09], clouded: 0.12, streaked: 0.16, grain: [0.01, 0.01], grainTone: 0.07, grainRough: 0.06, roughness: 0.42 },
  },
  membrane: even([0.5, 0.5, 0.49], 0.84, { units: [1, 1], joint: 0.004, sunk: 0.0006, mortar: [0.3, 0.3, 0.29], arris: 0.0006, cloud: [0.4, 0.4], cloudTone: 0.07, stain: [0.4, 0.39, 0.37], stainSize: [0.5, 0.5], stained: 0.3, relief: [0.1, 0.1], reliefDepth: 0.0008, grain: [0.012, 0.012], grainTone: 0.05, grainDepth: 0.0004 }, { size: [2, 2], depth: 0.002, steep: 0.4, drift: 0.12 }),
  // Floors
  hardwood: {
    color: [0.42, 0.27, 0.15], size: [2.4, 0.72], depth: 0.0016, steep: 0.6, swap: [1, 6, -1], tone: 0.06, drift: 0.02,
    family: 'timber', look: { boards: [1, 6], ends: 2, gap: 0.0009, groove: 0.0014, bevel: [0.0014, 0.0006], light: [0.5, 0.335, 0.19], dark: [0.28, 0.155, 0.075], contrast: 0.62, tone: 0.2, rings: 0.0027, figure: 0.55, fiber: 0.11, pores: 0.5, relief: 0.00016, tilt: 0.002, roughness: 0.4 },
  },
  herringbone: {
    color: [0.42, 0.27, 0.15], size: [12 * Math.SQRT2 * 0.09, 12 * Math.SQRT2 * 0.09], depth: 0.0016, steep: 0.6, drift: 0.03,
    family: 'timber', look: { layout: 1, boards: [12, 2], slender: 6, gap: 0.0009, groove: 0.0014, bevel: [0.0013, 0.0005], light: [0.5, 0.335, 0.19], dark: [0.28, 0.155, 0.075], contrast: 0.62, tone: 0.22, rings: 0.0024, figure: 0.4, fiber: 0.12, pores: 0.5, relief: 0.00014, tilt: 0.003, roughness: 0.4 },
  },
  chevron: {
    color: [0.4, 0.26, 0.15], size: [1.44, 1.4], depth: 0.0016, steep: 0.6, drift: 0.03,
    family: 'timber', look: { layout: 2, boards: [4, 11], gap: 0.0009, groove: 0.0014, bevel: [0.0013, 0.0005], light: [0.48, 0.32, 0.185], dark: [0.27, 0.15, 0.075], contrast: 0.62, tone: 0.2, rings: 0.0024, figure: 0.4, fiber: 0.12, pores: 0.5, relief: 0.00014, tilt: 0.003, roughness: 0.4 },
  },
  hexTile: { ...tile([0.74, 0.73, 0.7], 6, 6, 0.002, 0.26, { layout: 1, mortar: [0.4, 0.39, 0.37], cloud: [0.06, 0.06], cloudTone: 0.03 }), size: [0.6, 0.6 * Math.sqrt(0.75)], depth: 0.002, small: true, steep: 1, drift: 0.02, far: 0.08 },
  squareTile: { ...tile([0.71, 0.69, 0.65], 4, 4, 0.0026, 0.28, { mortar: [0.45, 0.43, 0.4], cloud: [0.2, 0.2], cloudTone: 0.05, stain: [0.64, 0.61, 0.56], stainSize: [0.12, 0.12], stained: 0.3, tilt: 0.0025 }), size: [1.2, 1.2], depth: 0.0026, small: true, steep: 1, swap: [4, 4, 0], tone: 0.05, drift: 0.02 },
  checker: { ...tile([0.42, 0.41, 0.39], 4, 4, 0.0015, 0.14, { alternate: 1, low: [0.05, 0.05, 0.052], high: [0.8, 0.78, 0.74], mortar: [0.3, 0.29, 0.28], cloud: [0.2, 0.2], cloudTone: 0.05, vein: [0.45, 0.45, 0.46], veins: [3, 5], veinWidth: 0.0006, veinBend: 0.7, veined: 0.42, smoke: 0.06, tilt: 0.0015 }), size: [1.2, 1.2], depth: 0.0015, steep: 0.8, drift: 0.02 },
  terracotta: {
    color: [0.51, 0.24, 0.13], size: [1.2, 1.2], depth: 0.005, relief: true, steep: 1.2, swap: [4, 4, 0], tone: 0.18, drift: 0.04,
    family: 'mineral', look: { units: [4, 4], joint: 0.008, sunk: 0.0035, mortar: [0.45, 0.4, 0.33], corner: 0.014, ragged: 0.003, chipped: 0.003, arris: 0.0035, pillow: [0.05, 0.0012], proud: 0.0008, tilt: 0.005, low: [0.44, 0.19, 0.1], high: [0.58, 0.29, 0.17], accent: [0.36, 0.15, 0.09], accents: 0.2, hued: 0.06, cloud: [0.12, 0.12], cloudTone: 0.16, cloudRough: 0.08, stain: [0.62, 0.36, 0.22], stainSize: [0.14, 0.14], stained: 0.4, relief: [0.05, 0.05], reliefDepth: 0.0007, grain: [0.004, 0.004], grainTone: 0.05, grainDepth: 0.0001, pits: [0.05, 0.05], pitted: 0.4, pitDepth: 0.001, roughness: 0.62, grime: 0.3 },
  },
  stoneFloor: {
    color: [0.54, 0.505, 0.45], size: [1.6, 1.2], depth: 0.003, small: true, steep: 0.8, swap: [2, 3, 0.5], tone: 0.09, drift: 0.03,
    family: 'mineral', look: { units: [2, 3], joint: 0.004, sunk: 0.0024, mortar: [0.4, 0.38, 0.34], arris: 0.002, corner: 0.002, proud: 0.0004, low: [0.49, 0.455, 0.4], high: [0.59, 0.555, 0.5], cloud: [0.3, 0.22], cloudTone: 0.1, cloudRough: 0.06, stain: [0.44, 0.385, 0.31], stainSize: [0.2, 0.12], stained: 0.35, relief: [0.08, 0.08], reliefDepth: 0.0004, grain: [0.005, 0.005], grainTone: 0.05, vein: [0.4, 0.34, 0.27], veins: [2, 4], veinWidth: 0.0012, veinBend: 0.8, veined: 0.25, pits: [0.055, 0.035], pitted: 0.4, pitDepth: 0.001, roughness: 0.52, grime: 0.25 },
  },
  slate: {
    color: [0.14, 0.145, 0.15], size: [1.2, 1.2], depth: 0.006, small: true, steep: 0.8, swap: [2, 4, 0.5], tone: 0.2, drift: 0.03,
    family: 'mineral', look: { units: [2, 4], joint: 0.005, sunk: 0.003, mortar: [0.2, 0.2, 0.19], ragged: 0.002, arris: 0.002, proud: 0.0008, low: [0.1, 0.108, 0.118], high: [0.175, 0.18, 0.185], accent: [0.2, 0.16, 0.12], accents: 0.18, hued: 0.04, cloud: [0.24, 0.16], cloudTone: 0.16, cloudRough: 0.08, stain: [0.2, 0.17, 0.13], stainSize: [0.3, 0.16], stained: 0.25, relief: [0.2, 0.12], reliefDepth: 0.0028, cleft: 0.8, grain: [0.007, 0.007], grainTone: 0.05, grainDepth: 0.0001, roughness: 0.52, grime: 0.2 },
  },
  terrazzo: {
    color: [0.68, 0.66, 0.62], size: [0.9, 0.9], depth: 0.0002, steep: 0.05, drift: 0.02,
    family: 'mineral', look: { covered: 1, layout: 2, units: [48, 48], uneven: [0.7, 0], joint: 0.0032, sunk: 0, arris: 0, mortar: [0.72, 0.7, 0.66], filled: 0.26, low: [0.42, 0.4, 0.37], high: [0.85, 0.83, 0.79], accent: [0.46, 0.27, 0.17], accents: 0.16, cloud: [0.05, 0.05], cloudTone: 0.08, specks: [0.011, 0.011], specked: 0.5, speck: [0.42, 0.38, 0.33], roughness: 0.18 },
  },
  marble: {
    color: [0.78, 0.775, 0.76], size: [2.4, 2.4], depth: 0.0002, steep: 0.05, drift: 0.02,
    family: 'mineral', look: { low: [0.82, 0.815, 0.8], high: [0.82, 0.815, 0.8], cloud: [0.6, 0.4], cloudTone: 0.03, cloudRough: 0.02, stain: [0.64, 0.65, 0.66], stainSize: [0.8, 0.27], stained: 0.4, vein: [0.33, 0.34, 0.36], veins: [2, 6], veinWidth: 0.0022, veinBend: 0.75, veined: 0.72, grain: [0.006, 0.006], grainTone: 0.02, roughness: 0.12 },
  },
  honedStone: {
    color: [0.66, 0.63, 0.58], size: [2.4, 2.4], depth: 0.0004, steep: 0.1, drift: 0.03,
    family: 'mineral', look: { low: [0.68, 0.65, 0.6], high: [0.68, 0.65, 0.6], cloud: [0.3, 0.2], cloudTone: 0.055, cloudRough: 0.05, stain: [0.55, 0.5, 0.43], stainSize: [0.35, 0.14], stained: 0.3, vein: [0.45, 0.4, 0.335], veins: [2, 5], veinWidth: 0.0013, veinBend: 0.85, veined: 0.55, grain: [0.006, 0.006], grainTone: 0.03, specks: [0.024, 0.018], specked: 0.1, speck: [0.52, 0.48, 0.42], roughness: 0.36 },
  },
  carpet: pile([0.55, 0.51, 0.45], 0.32, 0.005, { piece: [0.011, 0.0028], spread: [0.0058, 0.0058], layers: 6, differ: 0.35, stack: 0.5, tip: 0.5, curl: 1.4, grain: [0.0013, 0.0013], bed: [0.27, 0.25, 0.215], bedHigh: [0.38, 0.35, 0.3] }, { drift: 0.08 }),
  decking: {
    color: [0.34, 0.22, 0.13], size: [2.4, 1.16], depth: 0.012, relief: true, steep: 1.5, swap: [1, 8, -1], tone: 0.1, drift: 0.06,
    family: 'timber', look: { boards: [1, 8], ends: 2, gap: 0.005, groove: 0.011, bevel: [0.003, 0.0022], light: [0.41, 0.28, 0.17], dark: [0.23, 0.135, 0.075], contrast: 0.55, tone: 0.24, rings: 0.0028, figure: 0.6, fiber: 0.16, knots: 0.35, knot: 0.009, relief: 0.0006, proud: 0.0008, tilt: 0.006, screws: 0.4, roughness: 0.68 },
  },
  pavers: {
    color: [0.47, 0.45, 0.41], size: [1.6, 1.6], depth: 0.008, relief: true, steep: 1.5, swap: [4, 8, 0.5], tone: 0.14, drift: 0.08,
    family: 'mineral', look: { units: [4, 8], joint: 0.005, sunk: 0.006, mortar: [0.27, 0.24, 0.19], corner: 0.003, ragged: 0.001, arris: 0.004, proud: 0.0015, tilt: 0.005, low: [0.42, 0.4, 0.365], high: [0.53, 0.505, 0.46], hued: 0.035, cloud: [0.12, 0.12], cloudTone: 0.16, stain: [0.32, 0.3, 0.26], stainSize: [0.2, 0.2], stained: 0.3, grain: [0.0065, 0.0065], grainTone: 0.13, grainDepth: 0.0007, pits: [0.015, 0.015], pitted: 0.3, pitDepth: 0.0015, roughness: 0.88, grime: 0.35 },
  },
  // Joinery
  oak: joinery([0.4, 0.26, 0.145], 0.68, { streaks: 0.3, contrast: 0.5, fiber: 0.1, pores: 0.5, figure: 0.35 }),
  walnut: joinery([0.17, 0.095, 0.052], 0.5, { streaks: 0.5, contrast: 0.66, fiber: 0.14, pores: 0.35, figure: 0.6, rings: 0.0034, tone: 0.07 }),
  cherry: smallJoinery([0.36, 0.17, 0.085], 0.54, { streaks: 0.42, contrast: 0.66, fiber: 0.14, pores: 0.25, figure: 0.62, rings: 0.0036, tone: 0.07, roughness: 0.43 }),
  whiteOak: joinery([0.54, 0.41, 0.27], 0.72, { contrast: 0.46, fiber: 0.09, pores: 0.45, figure: 0.4, roughness: 0.48 }),
  pine: smallJoinery([0.6, 0.42, 0.23], 0.62, { contrast: 0.62, fiber: 0.05, rings: 0.0042, figure: 0.7, knots: 0.9, knot: 0.009, tone: 0.08, roughness: 0.5 }),
  ebony: smallJoinery([0.035, 0.029, 0.025], 0.55, { streaks: 0.4, contrast: 0.5, fiber: 0.16, pores: 0.2, figure: 0.3, rings: 0.0018, roughness: 0.34 }),
  plywood: { ...smallJoinery([0.6, 0.45, 0.28], 0.8, { boards: [1, 1], contrast: 0.42, fiber: 0.05, rings: 0.009, figure: 1, tone: 0, roughness: 0.62 }), swap: [0, 1, -1] },
  paintedWood: {
    color: [0.78, 0.77, 0.74], size: [0.8, 0.4], depth: 0.0003, small: true, steep: 0.12, drift: 0.01,
    family: 'timber', look: { boards: [1, 1], ends: 0, light: [0.78, 0.77, 0.74], dark: [0.74, 0.73, 0.7], covered: 1, tone: 0, relief: 0.00005, rings: 0.0045, fiber: 0.1, roughness: 0.42 },
  },
  bamboo: {
    color: [0.52, 0.39, 0.2], size: [0.6, 0.9], depth: 0.022, small: true, steep: 2.5, drift: 0.05, swap: [15, 1, 0],
    family: 'profile', look: { shape: 4, count: [15, 3], rib: [0.04, 0.018], low: [0.45, 0.33, 0.16], high: [0.6, 0.47, 0.26], cloud: [0.03, 0.2], clouded: 0.14, streaked: 0.1, grain: [0.0014, 0.02], grainTone: 0.05, roughness: 0.46 },
  },
  wicker: cloth([0.45, 0.32, 0.18], 0.24, { threads: [40, 40], warp: [0.42, 0.29, 0.16], weft: [0.48, 0.35, 0.2], full: [0.9, 0.94], crimp: 0.75, flat: 0.35, uneven: 0.2, slub: 0.08, slubSize: [0.04, 0.04], twist: 0.03, fiber: 0.12, hair: [0.0011, 0.0011], roughness: 0.6 }, { depth: 0.004, steep: 2, sheen: 0, swap: [4, 4, 0], drift: 0.04 }),
  cork: even([0.45, 0.3, 0.165], 0.86, { covered: 1, layout: 2, units: [120, 120], uneven: [0.35, 0], joint: 0.0004, sunk: 0.0003, mortar: [0.2, 0.12, 0.06], arris: 0.0002, low: [0.34, 0.21, 0.11], high: [0.57, 0.4, 0.23], accent: [0.2, 0.11, 0.055], accents: 0.14, cloud: [0.03, 0.03], cloudTone: 0.1, grain: [0.002, 0.002], grainTone: 0.07 }, { size: [0.5, 0.5], depth: 0.0006, steep: 0.5, drift: 0.04 }),
  // Textiles
  linen: cloth([0.62, 0.57, 0.49], 0.168, { threads: [140, 140], full: [0.86, 0.88], crimp: 0.45, uneven: 0.1, slub: 0.12, slubSize: [0.03, 0.03], twist: 0.05, fiber: 0.14, hair: [0.0008, 0.0008], worn: 0.03 }, { swap: [2, 2, 0], sheen: 0.1 }),
  cotton: cloth([0.78, 0.76, 0.72], 0.128, { threads: [160, 160], full: [0.95, 0.95], crimp: 0.35, uneven: 0.05, slub: 0.08, twist: 0, fiber: 0.05, worn: 0.015, roughness: 0.96 }, { depth: 0.0002, steep: 0.6, sheen: 0.08, drift: 0.015 }),
  canvas: cloth([0.68, 0.64, 0.56], 0.16, { threads: [100, 100], full: [0.96, 0.96], crimp: 0.55, uneven: 0.09, slub: 0.14, twist: 0.06, fiber: 0.1, worn: 0.02 }, { swap: [2, 2, 0], sheen: 0.12 }),
  wool: cloth([0.6, 0.55, 0.47], 0.2, { threads: [112, 112], repeat: 4, full: [1.02, 1.02], crimp: 0.5, uneven: 0.14, slub: 0.16, twist: 0.05, fiber: 0.3, hair: [0.0011, 0.0011], worn: 0.05, roughness: 0.96, warp: [0.63, 0.58, 0.5], weft: [0.52, 0.47, 0.4] }, { depth: 0.0006, steep: 0.9, swap: [2, 2, 0], sheen: 0.16 }),
  sheer: cloth([0.84, 0.83, 0.8], 0.128, { threads: [112, 112], full: [0.55, 0.55], crimp: 0.35, uneven: 0.05, slub: 0.2, twist: 0, fiber: 0.04, worn: 0.01 }, { depth: 0.0002, steep: 0.6, sheen: 0.1, drift: 0.01 }),
  rug: cloth([0.52, 0.45, 0.36], 0.4, { threads: [88, 132], warp: [0.57, 0.505, 0.415], weft: [0.505, 0.435, 0.345], full: [0.8, 1.05], crimp: 0.8, uneven: 0.12, slub: 0.1, slubSize: [0.025, 0.025], twist: 0.1, fiber: 0.3, hair: [0.0016, 0.0016], worn: 0.06 }, { depth: 0.003, steep: 1.4, swap: [2, 2, 0], sheen: 0.3 }),
  velvet: even([0.3, 0.3, 0.32], 0.94, { cloud: [0.11, 0.08], cloudTone: 0.13, grain: [0.0034, 0.0042], grainTone: 0.1, grainDepth: 0.0003, relief: [0.05, 0.04], reliefDepth: 0.0004 }, { size: [0.8, 0.8], depth: 0.0008, steep: 0.6, fine: 3.3, drift: 0.05, sheen: 0.26 }),
  boucle: pile([0.7, 0.67, 0.61], 0.24, 0.004, { piece: [0.012, 0.0024], spread: [0.0064, 0.0064], layers: 6, differ: 0.3, stack: 0.55, tip: 0.3, curl: 3.2, grain: [0.0011, 0.0011], low: [0.63, 0.6, 0.545], high: [0.76, 0.73, 0.67] }),
  knit: cloth([0.66, 0.62, 0.55], 0.24, { threads: [32, 40], repeat: 0, warp: [0.76, 0.72, 0.64], weft: [0.46, 0.42, 0.37], uneven: 0.5, twist: 0.07, fiber: 0.12, hair: [0.0011, 0.0011], worn: 0.03 }, { depth: 0.003, steep: 1.5, sheen: 0.35 }),
  fur: pile([0.72, 0.68, 0.61], 0.4, 0.0022, { piece: [0.05, 0.0026], spread: [0.027, 0.0048], layers: 10, differ: 0.35, pointed: 1, stack: 0.55, tip: 0.5, bed: [0.58, 0.53, 0.45], bedHigh: [0.65, 0.6, 0.53], turn: 0.09, curl: 2, sway: 0.02, grain: [0.002, 0.002], patch: [0.07, 0.07], patchy: 0.32 }, { steep: 0.7, sheen: 0.5 }),
  // Cotton loops standing close together: towels, robes and bath mats.
  terry: pile([0.78, 0.76, 0.72], 0.16, 0.0024, { piece: [0.0056, 0.0021], spread: [0.0034, 0.0034], layers: 6, differ: 0.2, stack: 0.5, tip: 0.24, curl: 2.6, grain: [0.0008, 0.0008], low: [0.7, 0.68, 0.645], high: [0.86, 0.84, 0.795], bed: [0.5, 0.485, 0.46], bedHigh: [0.6, 0.585, 0.555] }, { sheen: 0.4 }),
  leather: even([0.24, 0.13, 0.075], 0.64, { covered: 1, layout: 2, units: [104, 104], uneven: [0.3, 0], joint: 0.0006, sunk: 0.0004, mortar: [0.15, 0.079, 0.044], filled: 0.8, arris: 0.0004, pillow: [0.0017, 0.0003], tilt: 0.07, cloud: [0.12, 0.09], cloudTone: 0.26, cloudRough: 0.2, stain: [0.292, 0.166, 0.1], stainSize: [0.18, 0.12], stained: 0.4, relief: [0.055, 0.02], reliefDepth: 0.0013, reliefTone: 0.24 }, { size: [0.36, 0.36], depth: 0.0018, steep: 0.6, drift: 0.07 }),
  // Metals
  steel: even([0.055, 0.056, 0.06], 0.4, { cloud: [0.24, 0.4], cloudTone: 0.08, cloudRough: 0.05, stain: [0.07, 0.069, 0.07], stainSize: [0.3, 0.6], stained: 0.3, grain: [0.0045, 0.0045], grainTone: 0.02, grainRough: 0.02 }, { metalness: 0.85, coated: true, size: [1.2, 1.2], drift: 0.04 }),
  brass: brushed([0.82, 0.62, 0.33], 0.27, 0.8), brushedSteel: brushed([0.56, 0.57, 0.58], 0.3), bronze: even([0.33, 0.22, 0.12], 0.36, { cloud: [0.2, 0.25], cloudTone: 0.08, cloudRough: 0.06, stain: [0.22, 0.145, 0.083], stainSize: [0.25, 0.3], stained: 0.3, grain: [0.0045, 0.0045], grainTone: 0.03 }, { metalness: 1, size: [1, 1] }),
  copper: even([0.86, 0.47, 0.32], 0.26, { cloud: [0.25, 0.25], cloudTone: 0.04, cloudRough: 0.05 }, { metalness: 1, size: [1, 1] }), chrome: even([0.55, 0.556, 0.554], 0.06, { cloudTone: 0.005, cloudRough: 0.012 }, { metalness: 1 }),
  aluminium: { ...brushed([0.76, 0.77, 0.78], 0.36, 0.6), coated: true }, blackMetal: even([0.03, 0.03, 0.032], 0.5, { cloudTone: 0.04, cloudRough: 0.04, grain: [0.0024, 0.0024], grainDepth: 0.00004, grainRough: 0.03 }, { steep: 0.08 }),
  // Made things
  ceramic: even([0.62, 0.58, 0.51], 0.42, { cloud: [0.08, 0.05], cloudTone: 0.05, cloudRough: 0.08, relief: [0.12, 0.012], reliefDepth: 0.0003, grain: [0.0024, 0.0024], grainTone: 0.02, grainDepth: 0.00004, specks: [0.01, 0.01], specked: 0.2, speck: [0.3, 0.24, 0.18] }, { depth: 0.0006, steep: 0.15 }),
  porcelain: even([0.78, 0.77, 0.75], 0.1, { cloudTone: 0.005, cloudRough: 0.015 }), gloss: even([0.7, 0.7, 0.7], 0.12, { cloudTone: 0, cloudRough: 0.012 }), plastic: even([0.6, 0.6, 0.6], 0.44, { cloudTone: 0.005, grain: [0.0022, 0.0022], grainDepth: 0.00003, grainRough: 0.02 }, { steep: 0.06 }),
  // Car paint: flakes of metal under a clear coat, so it takes on its surroundings in its own color.
  lacquer: even([0.7, 0.7, 0.7], 0.28, { cloudTone: 0, cloudRough: 0 }, { metalness: 0.17, steep: 0.06, drift: 0 }),
  rubber: even([0.05, 0.05, 0.05], 0.82, { cloudTone: 0.08, grain: [0.0024, 0.0024], grainTone: 0.05, grainDepth: 0.00006 }, { steep: 0.12 }), paper: even([0.76, 0.74, 0.695], 0.92, { cloud: [0.03, 0.03], cloudTone: 0.02, grain: [0.0026, 0.002], grainTone: 0.03, grainDepth: 0.00005 }, { steep: 0.1 }), wax: even([0.78, 0.73, 0.63], 0.44, { cloudTone: 0.03, cloudRough: 0.08 }),
  // Plants and ground
  leaf: even([0.09, 0.17, 0.05], 0.46, { covered: 1, layout: 2, units: [90, 90], uneven: [0.1, 0], joint: 0.0005, sunk: 0.00008, mortar: [0.105, 0.19, 0.057], filled: 0.5, arris: 0.0002, pillow: [0.0016, 0.00012], low: [0.082, 0.16, 0.045], high: [0.1, 0.185, 0.055], cloud: [0.05, 0.05], cloudTone: 0.16, cloudRough: 0.05 }, { size: [0.36, 0.36], depth: 0.0008, steep: 0.5, drift: 0 }),
  bark: {
    color: [0.2, 0.155, 0.115], size: [0.8, 0.8], depth: 0.024, small: true, steep: 2, drift: 0.05,
    family: 'profile', look: { shape: 5, count: [14, 4], rib: [0.02, 0.018], low: [0.2, 0.155, 0.115], high: [0.2, 0.155, 0.115], cloud: [0.1, 0.2], clouded: 0.2, streaked: 0.1, grain: [0.0032, 0.008], grainTone: 0.16, grainDepth: 0.0014, roughness: 0.93 },
  },
  soil: ground([0.085, 0.061, 0.043], 0.8, 0.016, { piece: [0.0135, 0.0068], spread: [0.0082, 0.0082], layers: 7, share: 0.72, differ: 0.94, facets: 1, dome: 0.4, stack: 0.3, tip: 0.42, patchy: 0.75, streak: 0.14, accent: [0.2, 0.16, 0.11], accents: 0.05, bed: [0.055, 0.04, 0.028], bedHigh: [0.1, 0.073, 0.05], grain: [0.004, 0.004], patch: [0.3, 0.3], roughness: 0.96 }, { small: true }),
  ground: ground([0.15, 0.14, 0.07], 2.4, 0.03, { piece: [0.05, 0.0055], spread: [0.027, 0.027], layers: 6, curl: 3, share: 0.85, differ: 0.6, pointed: 1, dome: 0.4, stack: 0.5, tip: 0.3, rib: 0.2, low: [0.1, 0.12, 0.045], high: [0.2, 0.18, 0.085], accent: [0.27, 0.215, 0.12], accents: 0.35, bed: [0.09, 0.07, 0.045], bedHigh: [0.16, 0.125, 0.08], grain: [0.01, 0.01], patch: [0.5, 0.5], patchy: 0.7, roughness: 0.95 }),
  lawn: ground([0.085, 0.145, 0.038], 1.2, 0.024, { piece: [0.042, 0.0042], spread: [0.019, 0.019], layers: 10, curl: 2.4, differ: 0.5, pointed: 1, dome: 0.35, stack: 0.62, tip: 0.35, rib: 0.35, low: [0.055, 0.105, 0.025], high: [0.115, 0.18, 0.048], accent: [0.17, 0.17, 0.07], accents: 0.09, bed: [0.034, 0.056, 0.016], bedHigh: [0.056, 0.082, 0.026], grain: [0.006, 0.006], patch: [0.25, 0.25], patchy: 0.35, roughness: 0.72 }, { sheen: 0.2 }),
  meadow: ground([0.17, 0.175, 0.07], 2, 0.04, { piece: [0.09, 0.006], spread: [0.04, 0.04], layers: 8, curl: 4, differ: 0.5, pointed: 1, dome: 0.35, stack: 0.62, tip: 0.35, rib: 0.3, low: [0.1, 0.13, 0.04], high: [0.24, 0.22, 0.095], accent: [0.34, 0.28, 0.14], accents: 0.3, bed: [0.05, 0.05, 0.022], bedHigh: [0.09, 0.08, 0.035], grain: [0.01, 0.01], patch: [0.5, 0.5], patchy: 0.6, roughness: 0.8 }, { sheen: 0.2 }),
  forestFloor: ground([0.13, 0.092, 0.052], 1.8, 0.03, { piece: [0.062, 0.034], spread: [0.045, 0.045], layers: 6, share: 0.85, differ: 0.5, leafy: 1, dome: 0.5, stack: 0.5, tip: 0.4, rib: 0.8, streak: 0.16, low: [0.08, 0.05, 0.028], high: [0.21, 0.145, 0.08], accent: [0.27, 0.16, 0.06], accents: 0.2, bed: [0.045, 0.034, 0.022], bedHigh: [0.08, 0.06, 0.038], grain: [0.008, 0.008], patch: [0.5, 0.5], patchy: 0.4, roughness: 0.9 }),
  sand: even([0.6, 0.49, 0.35], 0.95, { cloud: [0.4, 0.3], cloudTone: 0.06, relief: [0.3, 0.09], reliefDepth: 0.012, grain: [0.003, 0.003], grainTone: 0.12, grainDepth: 0.0009, specks: [0.02, 0.02], specked: 0.12, speck: [0.3, 0.24, 0.18] }, { size: [1.4, 1.4], depth: 0.016, steep: 0.8, drift: 0.05, fine: 3.7 }),
  desertGround: ground([0.5, 0.36, 0.235], 2, 0.016, { piece: [0.017, 0.013], spread: [0.028, 0.028], layers: 3, share: 0.35, differ: 0.8, facets: 0.8, stack: 0.15, low: [0.36, 0.26, 0.18], high: [0.62, 0.48, 0.35], accent: [0.3, 0.2, 0.15], accents: 0.25, bed: [0.45, 0.31, 0.2], bedHigh: [0.56, 0.41, 0.27], grain: [0.004, 0.004], patch: [0.5, 0.5], patchy: 0.6, roughness: 0.94 }),
  gravel: ground([0.42, 0.395, 0.355], 1, 0.02, { piece: [0.024, 0.018], spread: [0.0185, 0.0185], layers: 4, differ: 0.62, facets: 0.7, dome: 1, stack: 0.5, tip: 0.35, streak: 0.06, low: [0.3, 0.28, 0.25], high: [0.55, 0.52, 0.47], accent: [0.42, 0.31, 0.22], accents: 0.2, bed: [0.12, 0.105, 0.085], bedHigh: [0.2, 0.175, 0.14], grain: [0.003, 0.003], patch: [0.3, 0.3], patchy: 0.12, roughness: 0.88 }),
  mulch: ground([0.115, 0.072, 0.044], 1.2, 0.03, { piece: [0.06, 0.017], spread: [0.037, 0.037], layers: 6, differ: 0.7, facets: 0.85, dome: 0.4, stack: 0.6, tip: 0.5, streak: 0.4, low: [0.065, 0.038, 0.023], high: [0.17, 0.11, 0.07], accent: [0.21, 0.15, 0.1], accents: 0.12, bed: [0.03, 0.02, 0.014], bedHigh: [0.05, 0.034, 0.024], grain: [0.004, 0.004], patch: [0.3, 0.3], roughness: 0.92 }),
  rock: {
    color: [0.36, 0.335, 0.3], size: [2.4, 2.4], depth: 0.05, relief: true, steep: 1.5, drift: 0.1,
    family: 'mineral', look: { low: [0.38, 0.355, 0.32], high: [0.38, 0.355, 0.32], cloud: [0.4, 0.3], cloudTone: 0.24, stain: [0.27, 0.24, 0.2], stainSize: [0.35, 0.2], stained: 0.5, relief: [0.6, 0.4], reliefDepth: 0.045, cleft: 0.4, grain: [0.006, 0.006], grainTone: 0.12, grainDepth: 0.0012, specks: [0.03, 0.03], specked: 0.2, speck: [0.16, 0.15, 0.14], roughness: 0.9 },
  },
  moss: pile([0.085, 0.125, 0.036], 0.5, 0.012, { piece: [0.009, 0.0032], spread: [0.0052, 0.0052], layers: 7, differ: 0.5, pointed: 1, stack: 0.6, tip: 0.6, rib: 0.3, grain: [0.0025, 0.0025], patch: [0.12, 0.12], patchy: 0.5, low: [0.055, 0.09, 0.022], high: [0.12, 0.165, 0.05], bed: [0.03, 0.045, 0.014], bedHigh: [0.05, 0.07, 0.022] }, { steep: 1.6 }),
  asphalt: ground([0.092, 0.091, 0.087], 1, 0.005, { piece: [0.0105, 0.0088], spread: [0.0088, 0.0088], layers: 4, share: 0.9, differ: 0.65, facets: 0.9, dome: 0.35, stack: 0.22, tip: 0.3, low: [0.07, 0.07, 0.069], high: [0.13, 0.127, 0.119], accent: [0.21, 0.195, 0.17], accents: 0.1, bed: [0.04, 0.04, 0.04], bedHigh: [0.066, 0.066, 0.065], grain: [0.0042, 0.0042], patch: [0.33, 0.33], patchy: 0.3, roughness: 0.9 }, { small: true }),
  sidewalk: {
    color: [0.41, 0.395, 0.36], size: [1.5, 1.5], depth: 0.008, small: true, steep: 1.2, swap: [1, 1, 0], tone: 0.08, drift: 0.09,
    family: 'mineral', look: { units: [1, 1], joint: 0.008, sunk: 0.007, mortar: [0.2, 0.19, 0.17], arris: 0.008, low: [0.41, 0.395, 0.36], high: [0.41, 0.395, 0.36], cloud: [0.35, 0.3], cloudTone: 0.16, stain: [0.29, 0.27, 0.235], stainSize: [0.24, 0.3], stained: 0.42, specks: [0.01, 0.01], specked: 0.16, speck: [0.27, 0.255, 0.225], grain: [0.0062, 0.05], grainTone: 0.08, grainDepth: 0.0009, pits: [0.016, 0.016], pitted: 0.2, pitDepth: 0.0015, roughness: 0.9, grime: 0.3 },
  },
  flagstone: {
    color: [0.42, 0.39, 0.34], size: [2.4, 2.4], depth: 0.016, relief: true, steep: 1.5, drift: 0.1,
    family: 'mineral', look: { layout: 2, units: [5, 6], joint: 0.026, corner: 0.012, sunk: 0.012, mortar: [0.2, 0.18, 0.14], ragged: 0.008, chipped: 0.005, arris: 0.007, proud: 0.002, tilt: 0.004, low: [0.33, 0.31, 0.28], high: [0.51, 0.47, 0.41], accent: [0.42, 0.31, 0.21], accents: 0.25, cloud: [0.35, 0.3], cloudTone: 0.17, cloudRough: 0.06, stain: [0.48, 0.38, 0.27], stainSize: [0.4, 0.25], stained: 0.4, relief: [0.3, 0.2], reliefDepth: 0.004, cleft: 0.8, grain: [0.006, 0.006], grainTone: 0.08, grainDepth: 0.0005, roughness: 0.82, grime: 0.3 },
  },
  cobble: {
    color: [0.3, 0.285, 0.265], size: [1.2, 1.2], depth: 0.026, relief: true, steep: 2, swap: [5, 10, -1], tone: 0.2, drift: 0.08,
    family: 'mineral', look: { units: [10, 10], uneven: [0.4, 0.1], band: [2, 1], joint: 0.013, sunk: 0.02, mortar: [0.14, 0.13, 0.11], corner: 0.022, ragged: 0.004, arris: 0.012, pillow: [0.045, 0.007], proud: 0.003, tilt: 0.05, low: [0.21, 0.205, 0.2], high: [0.4, 0.375, 0.345], accent: [0.34, 0.26, 0.2], accents: 0.18, hued: 0.05, cloud: [0.06, 0.06], cloudTone: 0.16, relief: [0.05, 0.05], reliefDepth: 0.003, grain: [0.004, 0.004], grainTone: 0.16, grainDepth: 0.0005, roughness: 0.78, grime: 0.35 },
  },
  brickPaver: {
    color: [0.29, 0.15, 0.105], size: [0.8, 0.8], depth: 0.007, relief: true, steep: 1.8, swap: [4, 8, 0.5], tone: 0.24, drift: 0.08,
    family: 'mineral', look: { units: [4, 8], joint: 0.004, sunk: 0.0055, mortar: [0.3, 0.26, 0.2], corner: 0.003, ragged: 0.0012, chipped: 0.004, arris: 0.0035, pillow: [0.02, 0.0006], proud: 0.0018, tilt: 0.014, low: [0.23, 0.11, 0.078], high: [0.36, 0.195, 0.135], accent: [0.16, 0.105, 0.095], accents: 0.24, hued: 0.07, cloud: [0.06, 0.05], cloudTone: 0.16, relief: [0.03, 0.03], reliefDepth: 0.001, grain: [0.0024, 0.0024], grainTone: 0.12, grainDepth: 0.0005, specks: [0.014, 0.014], specked: 0.2, speck: [0.17, 0.1, 0.08], pits: [0.03, 0.03], pitted: 0.3, pitDepth: 0.002, roughness: 0.88, grime: 0.4 },
  },
  travertinePaver: {
    color: [0.6, 0.52, 0.41], size: [2.4, 2.4], depth: 0.004, relief: true, steep: 1.2, swap: [2, 4, 0.5], tone: 0.07, drift: 0.02,
    family: 'mineral', look: { ...TRAVERTINE, units: [2, 4], joint: 0.0024, sunk: 0.0015, mortar: [0.5, 0.42, 0.32], arris: 0.0012, grime: 0.2 },
  },
  clay: even([0.51, 0.24, 0.13], 0.72, { cloud: [0.1, 0.1], cloudTone: 0.14, cloudRough: 0.08, stain: [0.62, 0.38, 0.26], stainSize: [0.12, 0.16], stained: 0.4, relief: [0.09, 0.006], reliefDepth: 0.0004, grain: [0.0022, 0.0022], grainTone: 0.05, grainDepth: 0.00008, pits: [0.03, 0.03], pitted: 0.3, pitDepth: 0.0006 }, { depth: 0.0014, steep: 0.3, drift: 0.05 }),
  // Paint fills the pores and rounds the edges, mortar and all.
  paintedBrick: (() => {
    const color: Tone = [0.76, 0.75, 0.71], bare = brick(color, color);
    return { ...bare, tone: 0.02, drift: 0.02, look: { ...bare.look, covered: 1, filled: 0.6, roughness: 0.55, low: color, high: color, accents: 0, cloudTone: 0.02, grainTone: 0.02, grainDepth: 0.00015, specked: 0, pitDepth: 0.0012, arris: 0.004, grime: 0.12 } } as FinishSpec;
  })(),
  // Pressed by hand into sanded molds: no two of one size, folded and creased, with wide joints struck flush.
  handBrick: (() => {
    const bare = brick([0.4, 0.2, 0.13], [0.42, 0.385, 0.32]);
    return { ...bare, size: [0.92, 0.544], depth: 0.013, tone: 0.2, look: { ...bare.look, uneven: [0.14, 0.12], band: [1, 1], joint: 0.013, sunk: 0.006, covered: 0.1, corner: 0.006, ragged: 0.0034, chipped: 0.002, arris: 0.0045, pillow: [0.026, 0.0016], proud: 0.0034, tilt: 0.026, low: [0.3, 0.14, 0.092], high: [0.5, 0.265, 0.175], accent: [0.15, 0.105, 0.095], accents: 0.22, hued: 0.13,
      cloud: [0.09, 0.03], cloudTone: 0.22, stain: [0.52, 0.36, 0.26], stainSize: [0.09, 0.04], stained: 0.36, relief: [0.05, 0.014], reliefDepth: 0.0034, reliefTone: 0.2, specks: [0.009, 0.009], pits: [0.014, 0.011], pitted: 0.3, grime: 0.34 } } as FinishSpec;
  })(),
  // Limestone sawn into blocks of 60 by 30 centimetres, laid with thin joints.
  ashlar: {
    color: [0.53, 0.475, 0.38], size: [2.4, 1.2], depth: 0.006, relief: true, steep: 1.2, swap: [4, 4, 0.5], tone: 0.1, drift: 0.08,
    family: 'mineral', look: { units: [4, 4], joint: 0.0045, sunk: 0.003, mortar: [0.48, 0.44, 0.36], covered: 0.5, corner: 0.002, ragged: 0.001, chipped: 0.0025, arris: 0.003, proud: 0.001, tilt: 0.002, low: [0.48, 0.43, 0.34], high: [0.58, 0.525, 0.43], hued: 0.035, cloud: [0.3, 0.12], cloudTone: 0.12, cloudRough: 0.05, stain: [0.44, 0.35, 0.23], stainSize: [0.4, 0.07], stained: 0.34, relief: [0.06, 0.03], reliefDepth: 0.0008, grain: [0.003, 0.003], grainTone: 0.08, grainDepth: 0.0003, specks: [0.016, 0.011], specked: 0.3, speck: [0.42, 0.375, 0.29], pits: [0.02, 0.014], pitted: 0.3, pitDepth: 0.0012, roughness: 0.86, grime: 0.3 },
  },
  // Nodules split to show their black glass, in a wide bed of lime, with the white rind left on some.
  flint: {
    color: [0.155, 0.156, 0.16], size: [1.6, 1.6], depth: 0.026, relief: true, steep: 2, drift: 0.08,
    family: 'mineral', look: { layout: 2, units: [15, 18], uneven: [0.06, 0], joint: 0.007, corner: 0.004, sunk: 0.012, mortar: [0.5, 0.465, 0.395], covered: 0.2, ragged: 0.006, arris: 0.005, pillow: [0.03, 0.007], proud: 0.007, tilt: 0.12, low: [0.075, 0.082, 0.095], high: [0.2, 0.2, 0.2], accent: [0.52, 0.5, 0.45], accents: 0.14, hued: 0.05, cloud: [0.05, 0.04], cloudTone: 0.35, cloudRough: 0.18, stain: [0.42, 0.4, 0.36], stainSize: [0.07, 0.05], stained: 0.26, relief: [0.05, 0.04], reliefDepth: 0.003, cleft: 0.35, grain: [0.003, 0.003], grainTone: 0.06, roughness: 0.52, grime: 0.2 },
  },
  // Damp earth stamped down in layers of a hand's breadth, each a little other in tone, with gravel in it.
  rammedEarth: even([0.41, 0.285, 0.18], 0.94, {
    low: [0.4, 0.275, 0.17], high: [0.4, 0.275, 0.17], cloud: [2.4, 0.13], cloudTone: 0.24, stain: [0.54, 0.42, 0.3], stainSize: [1.2, 0.1], stained: 0.6, relief: [0.3, 0.05], reliefDepth: 0.0035, reliefTone: 0.12, grain: [0.004, 0.003], grainTone: 0.16, grainDepth: 0.0006, specks: [0.018, 0.013], specked: 0.36, speck: [0.35, 0.3, 0.235], pits: [0.02, 0.013], pitted: 0.42, pitDepth: 0.002,
  }, { size: [2.4, 2.4], depth: 0.008, steep: 0.9, drift: 0.09, fine: 4.7 }),
  // Left to the rain: silver where it gets wet, brown where it does not.
  larch: {
    color: [0.27, 0.247, 0.217], size: [2.4, 1.19], depth: 0.0075, relief: true, steep: 1, swap: [1, 9, -1], tone: 0.18, drift: 0.09,
    family: 'timber', look: { boards: [1, 9], ends: 2, gap: 0.005, groove: 0.0068, bevel: [0.0016, 0.0011], light: [0.4, 0.375, 0.335], dark: [0.23, 0.18, 0.13], contrast: 0.62, streaks: 0.6, tone: 0.3, rings: 0.0024, figure: 0.55, fiber: 0.2, knots: 0.5, knot: 0.009, relief: 0.0008, proud: 0.0012, tilt: 0.009, roughness: 0.86 },
  },
  // Burnt on one face until it cracks, then brushed.
  charredWood: {
    color: [0.036, 0.035, 0.035], size: [2.4, 1.19], depth: 0.0075, relief: true, steep: 1.2, swap: [1, 9, -1], tone: 0.16, drift: 0.05,
    family: 'timber', look: { boards: [1, 9], ends: 2, gap: 0.004, groove: 0.0068, bevel: [0.0016, 0.0011], light: [0.052, 0.05, 0.049], dark: [0.022, 0.021, 0.021], contrast: 0.8, tone: 0.24, rings: 0.0026, figure: 0.5, fiber: 0.3, knots: 0.3, knot: 0.009, relief: 0.0015, proud: 0.0008, tilt: 0.006, roughness: 0.58 },
  },
  // Rolled zinc that has gone dull, folded into standing seams.
  zinc: {
    color: [0.3, 0.315, 0.325], size: [0.9, 0.9], depth: 0.027, small: true, steep: 2.5, drift: 0.07, far: 0.08, metalness: 0.35, coated: true,
    family: 'profile', look: { shape: 1, count: [2, 1], rib: [0.012, 0.025], dent: 0.0009, low: grey(0.32), high: grey(0.32), cloud: [0.2, 0.42], clouded: 0.14, streaked: 0.12, grain: [0.012, 0.03], grainTone: 0.05, grainRough: 0.07, roughness: 0.5 },
  },
  // Copper after thirty years of rain: green, run through with the brown it was before.
  patina: {
    color: [0.2, 0.305, 0.262], size: [0.9, 0.9], depth: 0.027, small: true, steep: 2.5, drift: 0.1, far: 0.05,
    family: 'profile', look: { shape: 1, count: [2, 1], rib: [0.012, 0.025], dent: 0.0009, low: [0.2, 0.305, 0.262], high: [0.2, 0.305, 0.262], cloud: [0.15, 0.42], clouded: 0.26, streaked: 0.42, grain: [0.008, 0.02], grainTone: 0.09, grainRough: 0.04, roughness: 0.82 },
  },
  // Water reed, its butts laid down the slope and combed level.
  thatch: ground([0.27, 0.215, 0.14], 1.2, 0.03, { piece: [0.0066, 0.17], spread: [0.0125, 0.085], layers: 8, turn: 0.035, curl: 0, differ: 0.5, facets: 0.15, dome: 0.9, stack: 0.5, tip: 0.55, streak: 0.12, low: [0.17, 0.135, 0.09], high: [0.39, 0.32, 0.215], accent: [0.13, 0.125, 0.105], accents: 0.2, bed: [0.11, 0.087, 0.057], bedHigh: [0.17, 0.135, 0.09], grain: [0.004, 0.02], patch: [0.3, 0.2], patchy: 0.35, roughness: 0.93 }),
  // Cement tiles of 20 centimetres with a pressed pattern in two pigments; a paint colors all of it, so leave them their own.
  encaustic: { ...tile([0.42, 0.42, 0.4], 6, 6, 0.0016, 0.5, { motif: 1, low: [0.62, 0.59, 0.52], high: [0.66, 0.63, 0.56], accent: [0.115, 0.165, 0.2], mortar: [0.44, 0.42, 0.38], cloud: [0.09, 0.09], cloudTone: 0.12, cloudRough: 0.08, stain: [0.5, 0.46, 0.39], stainSize: [0.2, 0.2], stained: 0.2, grain: [0.003, 0.003], grainTone: 0.05, tilt: 0.003 }), size: [1.2, 1.2], depth: 0.0018, steep: 0.8, swap: [6, 6, 0], tone: 0.09, drift: 0.03 },
  // Linseed oil and cork flour rolled out in one sheet, marbled along its length.
  linoleum: even([0.36, 0.35, 0.29], 0.44, { cloud: [0.24, 0.07], cloudTone: 0.13, cloudRough: 0.04, stain: [0.45, 0.435, 0.36], stainSize: [0.14, 0.03], stained: 0.5, grain: [0.014, 0.006], grainTone: 0.07, specks: [0.014, 0.008], specked: 0.2, speck: [0.27, 0.26, 0.21] }, { size: [1.6, 1.6], depth: 0.0003, steep: 0.05, drift: 0.02 }),
  // What the weather leaves on a wall, read by all others: soft patches as roughness, streaks along v as height.
  weather: { color: grey(0.5), size: [2.4, 2.4], depth: 1, small: true, family: 'profile', look: { shape: 6, count: [40, 1], cloud: [0.42, 0.42] } },
};
