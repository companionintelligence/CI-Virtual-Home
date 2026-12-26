import type { House } from './context';
import { buildChimney } from './roofs/chimneys';
import { buildDormers } from './roofs/dormers';
import { buildEnds } from './roofs/ends';
import { buildFlat } from './roofs/flat';
import { buildGlassRoof } from './roofs/glazing';
import { buildGutters } from './roofs/gutters';
import { buildLinings } from './roofs/lining';
import { roofsOf } from './roofs/model';
import { freeEdges, type Kit } from './roofs/parts';
import { buildSkylights } from './roofs/skylights';
import { buildSlopes } from './roofs/slopes';
import { buildVents } from './roofs/vents';
import { Outside } from './shell/outside';

export { roofTopAt } from './roofs/model';

export function buildRoofs(house: House): void {
  const models = roofsOf(house), kit: Kit = { house, b: house.b, models, outside: new Outside(house), free: freeEdges(models) };
  for (const m of models) {
    if (m.type === 'flat') buildFlat(kit, m); else if (m.type === 'glass') buildGlassRoof(kit, m); else buildSlopes(kit, m);
    buildEnds(kit, m);
    buildDormers(kit, m); buildSkylights(kit, m); buildChimney(kit, m);
  }
  buildGutters(kit);
  buildVents(kit);
  buildLinings(kit);
}
