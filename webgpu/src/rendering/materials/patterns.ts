import type { Tone } from './patterns/noise';
import { SPECS, type Finish, type FinishSpec } from './finishes';

export type { F, V2, V3, V4, SurfaceNodes, Family } from './patterns/noise';

/** Every finish as data; patterns/ holds the shaders that draw them. MaterialLibrary renders each into textures once, on the GPU: the noise is far too heavy to run per pixel on a headset, and textures get mipmaps, so detail does not shimmer with distance. */
export type SurfacePattern = FinishSpec;
export type PatternName = Finish;

/** A finish laid another way: `look` joins what its shader is told. */
const laid = (name: Finish, { look, ...rest }: Partial<Omit<FinishSpec, 'family' | 'look'>> & { look: object }): FinishSpec => { const own = SPECS[name]; return { ...own, ...rest, look: { ...own.look, ...look } } as FinishSpec; };
const shade = ([r, g, b]: Tone, k: number): Tone => [r * k, g * k, b * k];
const { brick: { color: BRICK }, roofShingle: { color: SHINGLE }, roofSlate: { color: SLATE } } = SPECS;

/** Masonry and roofing are what one sees of a home from the street, where a joint is thinner than a pixel. What still draws the courses there is the shade in and under them, so that is as wide and as dark as the depth of the relief makes it, and single units stand out less than the courses do. */
export const PATTERNS: Record<Finish, SurfacePattern> = {
  ...SPECS,
  brick: laid('brick', { depth: 0.014, tone: 0.13, look: { joint: 0.011, sunk: 0.011, mortar: [0.34, 0.32, 0.285], covered: 0.12, low: shade(BRICK, 0.84), high: shade(BRICK, 1.14), accent: [BRICK[0] * 0.52, BRICK[1] * 0.58, BRICK[2] * 0.68], accents: 0.17, hued: 0.09, grime: 0.42 } }),
  stoneWall: laid('stoneWall', { depth: 0.032, look: { joint: 0.013, sunk: 0.018, mortar: [0.3, 0.28, 0.245], covered: 0.2, corner: 0.008, arris: 0.005, pillow: [0.03, 0.004], proud: 0.009, hued: 0.05, grime: 0.62 } }),
  roofShingle: laid('roofShingle', { depth: 0.016, tone: 0.12, fine: -0.42, look: { joint: 0.004, sunk: 0.004, mortar: [0.04, 0.039, 0.038], lap: 0.011, proud: 0.003, low: shade(SHINGLE, 0.9), high: shade(SHINGLE, 1.1), accent: [0.121, 0.116, 0.109], accents: 0.1, grime: 0.4 } }),
  roofTile: { ...SPECS.roofTile, tone: 0.12, fine: -0.14 },
  shake: { ...SPECS.shake, fine: -0.24 },
  // Rolled out in strips a metre wide that lap each other, sealed along the laps, with the marks of standing water.
  membrane: { ...laid('membrane', { depth: 0.006, tone: 0.09, look: { units: [1, 4], band: [0, 1], joint: 0.034, sunk: 0.0012, mortar: [0.27, 0.27, 0.262], covered: 1, lap: 0.003, arris: 0.001, low: [0.47, 0.47, 0.46], high: [0.53, 0.53, 0.52], cloud: [1.4, 1], cloudTone: 0.13, stain: [0.36, 0.35, 0.33], stainSize: [1.6, 1.2], stained: 0.42, grime: 0.2 } }), size: [4, 4], swap: [0, 4, -1] },
  // Weathered in blotches and split by clefts no longer than a boulder is wide.
  rock: laid('rock', { depth: 0.07, steep: 2.4, look: { cloud: [0.24, 0.17], cloudTone: 0.36, stain: [0.2, 0.185, 0.155], stainSize: [0.2, 0.12], stained: 0.6, relief: [0.3, 0.2], reliefDepth: 0.06, cleft: 0.85, grain: [0.009, 0.009], grainTone: 0.2, grainDepth: 0.002, specked: 0.3 } }),
  roofSlate: laid('roofSlate', { depth: 0.016, tone: 0.12, fine: -0.34, look: { lap: 0.01, low: shade(SLATE, 0.88), high: shade(SLATE, 1.12), accent: [0.142, 0.133, 0.142], accents: 0.14, grime: 0.5 } }),
};
export const patternOf = (name: PatternName): SurfacePattern => PATTERNS[name];
