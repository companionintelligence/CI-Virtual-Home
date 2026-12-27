import type { Node } from 'three/webgpu';
import { dFdx, dFdy, float, Fn, If, max, mix, mx_noise_float, normalize, smoothstep, vec2, vec3 } from 'three/tsl';
import type { CountryView } from './countryNodes';
import type { LandPictures } from './landPictures';
import type { F, V3 } from './landNodes';
import type { Rock } from './rockFace';

type Rgb = readonly [number, number, number];
/** How each rock looks: its tones from dark to pale, what water leaves on it, and how far its beds lean, in metres per metre. */
const ROCKS: Readonly<Record<Rock, { tones: readonly [Rgb, Rgb, Rgb, Rgb]; stain: Rgb; lean: number }>> = {
  granite: { tones: [[0.075, 0.074, 0.076], [0.158, 0.154, 0.15], [0.262, 0.254, 0.242], [0.4, 0.38, 0.35]], stain: [0.052, 0.052, 0.05], lean: 0.05 },
  limestone: { tones: [[0.16, 0.142, 0.112], [0.27, 0.247, 0.2], [0.4, 0.372, 0.31], [0.54, 0.505, 0.43]], stain: [0.105, 0.102, 0.092], lean: 0.03 },
  sandstone: { tones: [[0.165, 0.055, 0.028], [0.315, 0.115, 0.05], [0.465, 0.2, 0.09], [0.59, 0.355, 0.195]], stain: [0.08, 0.042, 0.03], lean: 0.008 },
  slate: { tones: [[0.075, 0.08, 0.092], [0.142, 0.148, 0.168], [0.22, 0.226, 0.248], [0.31, 0.305, 0.3]], stain: [0.06, 0.056, 0.05], lean: 0.45 },
  basalt: { tones: [[0.045, 0.043, 0.043], [0.088, 0.084, 0.081], [0.145, 0.137, 0.13], [0.21, 0.18, 0.155]], stain: [0.1, 0.075, 0.045], lean: 0.02 },
};
/** The light and the dark tone of a rock. */
export const rockTones = (rock: Rock): readonly [Rgb, Rgb] => [ROCKS[rock].tones[2], ROCKS[rock].tones[1]];

/** The color of a rock by its tone, 0 dark to 1 pale. */
export const rockColor = (rock: Rock, tone: Node): V3 => { const [a, b, c, d] = ROCKS[rock].tones.map((t) => vec3(...t)) as unknown as [V3, V3, V3, V3], t = (tone as F).mul(3).toVar(); return mix(mix(mix(a, b, t.clamp(0, 1)), c, t.sub(1).clamp(0, 1)), d, t.sub(2).clamp(0, 1)) as unknown as V3; };

/** How strongly the relief of a wall turns its light, how much of the sky its cracks lose, and how strong its stains are. */
const RELIEF = 0.85, CLOSED = 0.6, STAINED = 0.8;
/** From how steep on, in metres per metre, joints stand open. */
const UPRIGHT = [1.2, 2.8] as const;
/** How much of the play of tones is left where hard rock does not stand upright but lies as a slope, and how much of its cracks: water and ice have worn that smooth. */
const SLAB = 0.5, BEDS = 0.08;
/** Grain of the rock that only shows close by: metres from one spot to the next, how much it changes the tone, and how it turns the light. */
const GRAIN = { metres: 0.42, tone: 0.16, turn: 0.5 };
/** From how far off, in metres, mountains show larger forms, and how many times larger. */
const VAST = { from: 2100, times: 5.5 };
/** How much the tone of a wall goes with the kind of place, over a few hundred metres. */
const STRAYS = 0.12;

/** What a wall of rock shows in this pixel: its color, what its relief adds to the way it faces, the share of the sun that comes past its ledges and pillars, and that of the sky. */
export interface RockSeen { color: V3; lean: V3; lit: F; open: F; /** 0 dark to 1 pale. */ tone: F }

/**
 * Bare rock. The picture of its wall is laid against the land from two sides, east and south, whichever it faces more, with its beds level all over the country. `toward` is where the sun
 * stands: what of the wall it reaches past the ledges above and the pillars beside is known from the picture.
 */
export function rockAt({ at, up, normal, steep, span, noise }: CountryView, rock: Rock, pictures: LandPictures, toward: V3, vast: boolean): RockSeen {
  const { lean, stain } = ROCKS[rock], high = up.add(at.x.mul(lean)).add(at.y.mul(lean * 0.6)).toVar(), east = normal.x.mul(normal.x), south = normal.z.mul(normal.z), share = smoothstep(0.36, 0.64, east.div(east.add(south).max(1e-5))).toVar() as unknown as F;
  // The faces of high mountains are built as walls are, only larger. Where the one passes into the other no rock shows, and how fast the picture runs is told apart from the jump.
  const size = vast ? at.length().greaterThan(VAST.from).select(float(1 / VAST.times), float(1)).toVar() : null, wall = (along: F): ReturnType<LandPictures['wall']> => pictures.wall(size ? along.mul(size) : along, size ? high.mul(size) : high, size ? [vec2(dFdx(along), dFdx(high)).mul(size), vec2(dFdy(along), dFdy(high)).mul(size)] : undefined);
  const a = wall(at.y as unknown as F), b = wall(at.x as unknown as F), of = (k: 'tone' | 'stain' | 'over' | 'before' | 'after' | 'open'): F => mix(b[k], a[k], share).toVar() as unknown as F;
  const level = float(1).sub(normal.y.mul(normal.y)).max(0.02).sqrt().toVar(), front = toward.dot(normal).toVar(), climbs = toward.y.sub(front.mul(normal.y)).div(level).max(0.02), across = mix(toward.x, toward.z, share).toVar(), past = (tangent: Node, ratio: Node): F => smoothstep((tangent as F).mul(0.72), (tangent as F).mul(1.2).add(0.07), ratio as F) as unknown as F;
  const beside = mix(of('before'), of('after'), smoothstep(-0.04, 0.04, across)), lit = past(of('over'), front.div(climbs)).mul(past(beside, front.div(across.abs().max(0.02)))).toVar() as unknown as F;
  // Joints part a wall into pillars; a slope between them shows its beds alone.
  const stands = smoothstep(...UPRIGHT, steep).toVar(), slab = rock === 'sandstone' ? float(1) : stands;
  const close = smoothstep(GRAIN.metres * 0.7, GRAIN.metres * 0.15, span), grain = Fn(() => { const found = float(0).toVar(); If(close.greaterThan(0), () => { found.assign(mx_noise_float(vec3(at.x, up.mul(1.6), at.y).div(GRAIN.metres)).mul(close)); }); return found; })().toVar();
  const tone = mix(of('tone').sub(0.5).mul(SLAB).add(0.5), of('tone'), slab).add(noise(310, 41).mul(STRAYS)).add(grain.mul(GRAIN.tone)).toVar() as unknown as F, fold = mix(vec3(b.slope.x.negate(), b.slope.y.negate(), 0), vec3(0, a.slope.y.negate(), a.slope.x.negate()), share).mul(vec3(stands, slab.mul(1 - BEDS).add(BEDS), stands)).toVar();
  return { color: mix(rockColor(rock, tone), vec3(...stain), of('stain').mul(slab.mul(0.6).add(0.4)).mul(STAINED)) as unknown as V3, lean: fold.mul(RELIEF).add(vec3(grain, grain.mul(-0.6), grain.negate()).mul(GRAIN.turn)) as unknown as V3, lit: mix(float(1), lit, slab) as unknown as F, open: mix(float(1), of('open').mul(CLOSED).add(1 - CLOSED), slab.mul(1 - BEDS).add(BEDS)) as unknown as F, tone };
}

/** The way a wall faces with its relief on it, as far as it is `bare`. */
export const rockNormal = (normal: V3, lean: V3, bare: Node): V3 => normalize(normal.add(lean.mul(max(bare as F, 0)))) as unknown as V3;
