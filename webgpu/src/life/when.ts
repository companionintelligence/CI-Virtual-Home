// What the hour of a scene in content/lives looks like: "07:20 on the first Monday in January" has the light of that hour in that month. The sky of the homes knows one day of the year,
// so the sun is put where it stands at that moment of the real year: as high, and on the same side of noon.
import { sunAt } from '../scene/atmosphere';
import type { Weather } from '../scene/SkyAndLightingSystem';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] as const;
/** Days that people name without their month. */
const NAMED: readonly (readonly [RegExp, number])[] = [[/\bNew Year.s Day\b/i, 0], [/\bhalf-term\b/i, 1], [/\bgale\b/i, 2], [/\b(Easter|Good Friday)\b/i, 3], [/\belection\b/i, 4], [/\bsummer holidays\b|\bwet day\b/i, 6], [/\bChristmas\b|\blast (night|day|evening) of the year\b|\bNew Year.s Eve\b/i, 11]];

export interface When { /** On the clock, 7.33 for 07:20. */ hour: number; /** 0 to 11, or null when the words name none. */ month: number | null }
export function readWhen(words: string): When {
  const [, h, m] = /^(\d\d):(\d\d)\b/.exec(words) ?? [];
  if (h === undefined) throw new Error(`"${words}" does not begin with an hour like 07:20`);
  const named = NAMED.find(([word]) => word.test(words)), at = MONTHS.findIndex((month) => new RegExp(`\\b${month}\\b`).test(words));
  return { hour: Number(h) + Number(m) / 60, month: at >= 0 ? at : named ? named[1] : null };
}
export const monthName = (month: number): string => MONTHS[month]!;

const DEG = Math.PI / 180;
/** The lives are set in a county about this far north, where it is dark at five in December and light at ten in June. */
const NORTH = 51.5 * DEG;
/** How high the sun stands at an hour of the clock in the middle of a month, in radians. */
export function heightAt(month: number, hour: number): number {
  const sun = -23.44 * DEG * Math.cos(2 * Math.PI * (month + 0.82) / 12), angle = (solar(month, hour) - 12) * 15 * DEG;
  return Math.asin(Math.sin(NORTH) * Math.sin(sun) + Math.cos(NORTH) * Math.cos(sun) * Math.cos(angle));
}
/** The clocks are an hour ahead from April to October. */
const solar = (month: number, hour: number): number => hour - (month >= 3 && month <= 9 ? 1 : 0);

/** The hour at which the sky of the homes has the sun as high as it stands at that moment. In summer it climbs higher than that sky knows; then it is close to noon. */
export function skyHour(month: number, hour: number): number {
  const high = heightAt(month, hour), late = solar(month, hour) >= 12;
  let low = late ? 12 : 0, up = late ? 24 : 12;
  for (let i = 0; i < 24; i++) { const middle = (low + up) / 2, above = sunAt(middle).elevation > high; if (above === late) low = middle; else up = middle; }
  return Math.round((low + up) * 50) / 100;
}

/** Overcast, by words in the time of a scene, or else by what the calendar of the lives says of the month. */
const SKIES: readonly (readonly [RegExp, number])[] = [[/\b(clear|bright|hot|dry|golden|warm|sultry|frost|frosty|still)\b/i, 0], [/\b(wet|rain|rainy|streaming|thunder|thundery|thunderstorm|gale|grey|dark|snowy|fog|foggy)\b/i, 0.95], [/\b(windy|mild)\b/i, 0.45]];
const USUAL = [0.1, 0.7, 0.55, 0.1, 0.1, 0, 0.9, 0, 0.05, 0.6, 0.85, 0.9] as const;
const soft = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** The sky over a scene. */
export function skyOf(words: string, before: number | null = null): Weather & { month: number } {
  const { hour, month: named } = readWhen(words), month = named ?? before;
  if (month === null) throw new Error(`"${words}" names no month, and neither does a scene before it`);
  const at = skyHour(month, hour), overcast = SKIES.find(([word]) => word.test(words))?.[1] ?? USUAL[month]!, high = sunAt(at).elevation, mist = /\bfog/i.test(words);
  // The higher the sun, the brighter a day is shown; under cloud it never gets glaring, and dusk stays dark.
  const clear = 1.2 * soft(0.22, 0.6, high), dull = 1.05 * soft(0.02, 0.2, high), dusk = 1.2 * soft(0.06, -0.08, high);
  return { month, hour: at, overcast, cloudCover: overcast > 0.8 ? 0 : 0.3, cirrus: overcast > 0.8 ? 0 : 0.35, haze: mist ? 3 : 1 + overcast * 0.8, compensation: Math.round((clear + (dull - clear) * overcast - dusk) * 100) / 100 };
}
