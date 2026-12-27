import type { House } from './context';
import { buildBalconies } from './features/balcony';
import { buildBays } from './features/bay';
import { buildBuiltins } from './features/builtin';
import { fitColumns } from './features/columns';
import { buildFireplaces } from './features/fireplaces';
import { buildParts } from './features/parts';
import { buildPorches } from './features/porch';
import { Outside } from './shell/outside';

/** Porches, balconies, terraces, loggias, bays, fireplaces with their chimneys, built-in furniture, and the parts of parts.ts. */
export function buildFeatures(house: House): void {
  const outside = new Outside(house);
  fitColumns(house); buildPorches(house); buildBalconies(house); buildBays(house, outside); buildFireplaces(house); buildBuiltins(house); buildParts(house);
}
