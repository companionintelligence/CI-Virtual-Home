import { ATMOSPHERE, luminance, skyLuminance, sunAt, transmittance, type Rgb } from '../../src/scene/atmosphere';

/** Cells of the sky, around and up from the horizon. */
const AROUND = 72, UP = 20, HAZE = 1.1;
export const CELLS = AROUND * UP, SIZE = { around: AROUND, up: UP };

/** The cell that a ray going up leaves through, as in the kernel. */
export function cellOf(x: number, y: number, z: number): number {
  const up = Math.floor(Math.asin(Math.min(1, y)) / (Math.PI / 2) * UP), around = Math.floor((Math.atan2(z, x) / (2 * Math.PI) + 1) * AROUND) % AROUND;
  return Math.min(UP - 1, up) * AROUND + around;
}

/** How bright a closed deck of cloud is at a height above the horizon, given as its sine, against an even sky that lights open ground as much. */
export const deckAt = (up: number): number => (3 + 6 * up) / 7;

export interface Skies {
  /** The clear sky over a whole day, by cell and color, against an even one. */ clear: Float32Array; deck: Float32Array;
  /** By hour and cell: what the sky of that hour is brighter or dimmer than over the day, for 1 lux across the sun's rays. */ hours: Float32Array;
}

export function skiesAt(hours: readonly number[]): Skies {
  const clear = new Float32Array(CELLS * 3), deck = new Float32Array(CELLS), excess = new Float32Array(hours.length * CELLS), shares = new Float64Array(CELLS), ways: [number, number, number][] = [];
  for (let up = 0, all = 0; up < UP; up++) for (let around = 0; around < AROUND; around++) {
    const e = (up + 0.5) / UP * Math.PI / 2, a = (around + 0.5) / AROUND * 2 * Math.PI, c = up * AROUND + around, low = Math.sin(up / UP * Math.PI / 2), high = Math.sin((up + 1) / UP * Math.PI / 2);
    ways[c] = [Math.cos(e) * Math.cos(a), Math.sin(e), Math.cos(e) * Math.sin(a)];
    shares[c] = (high * high - low * low) / AROUND; all += shares[c]!; deck[c] = deckAt((low + high) / 2);
    if (c === CELLS - 1 && Math.abs(all - 1) > 1e-9) throw new Error('The sky has a hole');
  }
  hours.forEach((hour, h) => {
    const sun = sunAt(hour), light = ways.map((way) => skyLuminance(way, sun, HAZE)), level = [0, 1, 2].map((k) => light.reduce((sum, l, c) => sum + l[k]! * shares[c]!, 0)) as unknown as Rgb, beam = luminance(transmittance(ATMOSPHERE.observer, sun.direction[1], HAZE)) * ATMOSPHERE.solarLux;
    light.forEach((l, c) => { for (let k = 0; k < 3; k++) clear[c * 3 + k]! += l[k]! / level[k]! / hours.length; excess[h * CELLS + c] = luminance(l) * Math.PI / beam; });
  });
  hours.forEach((_, h) => {
    let level = 0;
    for (let c = 0; c < CELLS; c++) level += excess[h * CELLS + c]! * shares[c]!;
    for (let c = 0; c < CELLS; c++) excess[h * CELLS + c]! -= level * luminance([clear[c * 3]!, clear[c * 3 + 1]!, clear[c * 3 + 2]!]);
  });
  return { clear, deck, hours: excess };
}
