import type { LotPlan } from '../plan';
import type { Rim } from './farLand';
import { STREET_LEVEL, STREET_REACH } from './land';

/** Metres from the middle of the lot to the ends of the fine ground along its street. */
export const ALONG = STREET_REACH + 6;
/** Metres past the street, and past the other sides of a lot, to where that grid ends. */
const OVER_STREET = STREET_LEVEL + 34, BESIDE = 14;

/** The sides of the grid where a country lies around it. */
export function closeRim({ w, d, street }: Pick<LotPlan, 'w' | 'd' | 'street'>): Rim {
  const long = street === 'N' || street === 'S', [x, z] = street === null ? [w / 2 + BESIDE, d / 2 + BESIDE] : long ? [ALONG, d / 2 + BESIDE] : [w / 2 + BESIDE, ALONG];
  return { west: street === 'W' ? w / 2 + OVER_STREET : x, east: street === 'E' ? w / 2 + OVER_STREET : x, north: street === 'N' ? d / 2 + OVER_STREET : z, south: street === 'S' ? d / 2 + OVER_STREET : z };
}
