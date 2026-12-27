import { lotHeight } from '../scene/landscape/lotGround';
import type { Grid, Lit } from './layout';
import type { Fineness } from './planes';

/** Whole numbers per octave of light, in every plane of a file that holds brightness. */
export const OCTAVE = 256;
/** On a clear day the sun is this many times as bright as the sky: what it adds is kept as the octaves by which the daylight then grows. */
export const CLEAR = 6;
/** Steps of a direction, from its middle to one end. */
export const TILTS = 127;

/**
 * A home's light as a file: this, as JSON, and then its planes, coded one after the other: brightness, half of red against blue, and red and blue together against green,
 * of a clear sky's light and of lamplight, firelight, the light of an overcast sky against that of a clear one, the parts of the sun's hours, and the ways that
 * daylight and lamplight come from.
 */
export interface LightHeader {
  version: 5; /** Tells the home it was made for. */ plan: number[]; /** With the rows of all `FIELDS`. */ grid: Grid; hours: number[];
  /** Daylight, lamplight and firelight that hardly differs from darkness. */ dark: [number, number, number];
  /** Octaves that the sun adds at each hour on average, and how much each part of it changes them. */ mean: number[]; parts: number[][];
  planes: Fineness[]; /** Follows each plane, to tell that it was read as it was written. */ mark: number;
}

/** Metres from the middle of a lot at which the lie of the land is measured: closely where it is walked on, and farther apart where only hills count. */
const MEASURED = Array.from({ length: 31 }, (_, i) => Math.sign(i - 15) * (Math.abs(i - 15) * 1.7 + Math.pow(Math.max(0, Math.abs(i - 15) - 9), 3) * 0.9));

/** Numbers that tell one plan from another, steady against the last digits of a curve that browsers work out differently. */
export function fingerprint({ atlas, batches, luminaires, ground }: Lit): number[] {
  const weight = (i: number): number => 1 + (Math.imul(i, 0x9e3779b1) >>> 24) / 256;
  let slots = 0;
  for (const v of atlas.slots) slots = Math.imul(slots ^ v, 0x01000193) >>> 0;
  const out = [atlas.width, atlas.height, atlas.shadeRow, slots, batches.length];
  for (const { positions, tints, indices } of batches) {
    let place = 0, tint = 0, joined = 0;
    for (let i = 0; i < positions.length; i++) place += positions[i]! * weight(i);
    for (let i = 0; i < tints.length; i++) tint += tints[i]!;
    for (let i = 0; i < indices.length; i++) joined = Math.imul(joined ^ indices[i]!, 0x01000193) >>> 0;
    out.push(positions.length / 3, indices.length, joined, place, tint / 256);
  }
  for (const { position: [x, y, z], lumens } of luminaires) out.push(x + y * 1.7 + z * 2.3, lumens);
  // Level lots are told apart by what stands on them. On a slope the ground throws light into the rooms, or keeps it out.
  if (ground.kind === 'lot' && ground.land) {
    const height = lotHeight(ground);
    for (const z of MEASURED) { let sum = 0; MEASURED.forEach((x, i) => { sum += height(x, z) * weight(i); }); out.push(sum); }
  }
  return out;
}

export const isSame = (a: readonly number[], b: readonly number[]): boolean => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]!) < 0.03);
