import type { House } from './context';
import { buildBalconies } from './features/balcony';
import { buildBays } from './features/bay';
import { buildBuiltins } from './features/builtin';
import { fitColumns } from './features/columns';
import { buildFireplaces } from './features/fireplaces';
import { buildPorches } from './features/porch';
import { Outside } from './shell/outside';

/** Porches, balconies, terraces, loggias, bays, fireplaces with their chimneys, and built-in furniture. */
export function buildFeatures(house: House): void {
  const outside = new Outside(house);
  fitColumns(house); buildPorches(house); buildBalconies(house); buildBays(house, outside); buildFireplaces(house); buildBuiltins(house);
}
