/**
 * Shade in the open. At noon a table under a deep porch gets a thirtieth of the light on the lawn before it: black on a film set for the lawn, though eyes, which take in
 * one part of a view after the other, see both. So light that falls short of open shade is shown brighter, by the root of what it lacks.
 */

/** Open shade, under the sky but out of the sun, as a share of the daylight on open level ground. */
export const OPEN_SHADE = 0.24;
/** The most that deeper shade is made up for. */
export const MOST_MADE_UP = 4.5;

/** What light is multiplied by that is `share` of open shade; `wanted`, from 0 to 1, is how much of that is asked for. */
export const madeUp = (share: number, wanted = 1): number => (share >= 1 ? 1 : 1 + wanted * (Math.min(MOST_MADE_UP, 1 / Math.sqrt(share)) - 1));
