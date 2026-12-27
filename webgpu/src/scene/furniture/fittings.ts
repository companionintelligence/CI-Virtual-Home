import type { Fittings } from '../../../../assets/spec/base';
import type { Surface } from '../geometry/MeshBuilder';
import type { PlacedItem, RoomPalette } from './kit';

/** A range of taps and door knobs as ordinary homes have them. `metal` is everything of metal, `knob` what a hand holds on a door, `rose` what that is fixed on; `taps` says how water comes: one small mixer, or two taps on pillars. */
export interface Range { metal: Surface; knob: Surface; rose: Surface; handle: 'lever' | 'knob'; taps: 'mixer' | 'pillars'; /** The button in the middle of a tap's handle, or all of the handle. */ grip: 'metal' | 'china' }
const CHROME: Surface = { finish: 'chrome' }, OLD: Surface = { finish: 'brass', color: '#8a7447' }, CHINA: Surface = { finish: 'porcelain', color: '#f3f0e7' };
const RANGES: Readonly<Record<Fittings, Range>> = {
  chrome: { metal: CHROME, knob: CHROME, rose: CHROME, handle: 'lever', taps: 'mixer', grip: 'metal' },
  'old-brass': { metal: OLD, knob: OLD, rose: OLD, handle: 'knob', taps: 'pillars', grip: 'metal' },
  china: { metal: CHROME, knob: CHINA, rose: OLD, handle: 'knob', taps: 'pillars', grip: 'china' },
  painted: { metal: CHROME, knob: { finish: 'gloss', color: '#e9e4d6' }, rose: { finish: 'gloss', color: '#e9e4d6' }, handle: 'knob', taps: 'pillars', grip: 'metal' },
};
export function fitted(name: Fittings): Range {
  const found = RANGES[name];
  if (!found) throw new Error(`fittings: there is no "${name}", only ${Object.keys(RANGES).join(', ')}`);
  return found;
}
/** The palette of a single piece that says `fittings` itself. */
export const ranged = (palette: RoomPalette, { fittings }: PlacedItem): RoomPalette => (fittings === undefined ? palette : { ...palette, fittings: fittings as Fittings, metal: fitted(fittings as Fittings).metal });
