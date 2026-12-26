import type { House } from './context';
import { buildBands } from './facade/bands';
import { buildWindowBox } from './facade/boxes';
import { buildCanopy } from './facade/canopies';
import { buildEntries } from './facade/entry';
import { Front, keepFronts } from './facade/front';
import { buildHead } from './facade/heads';
import { buildJoints } from './facade/joints';
import { buildLanterns } from './facade/lanterns';
import { buildShutters } from './facade/shutters';
import { buildRing } from './facade/rings';
import { buildSurround } from './facade/surrounds';
import { buildCanopies } from './features/porch';
import { Outside } from './shell/outside';
import { isRound } from './shell/rounds';
import type { Roof } from './types';

/** Everything that dresses the outside of the walls: trims, heads, shutters, planted boxes, canopies, lamps, bands and the way in. */
export function buildFacade(house: House): void {
  const outside = new Outside(house), fronts = house.holes.filter((h) => !h.beyond && h.kind !== 'bay').map((h) => new Front(house, outside, h)), roofs: Roof[] = [];
  for (const f of fronts) f.build(() => {
    // The frame of one around a corner is all it wears.
    if (f.hole.turns) return;
    if (isRound(f.hole)) { buildRing(f); return; }
    // Each part keeps clear of the ones before it.
    buildSurround(f); buildHead(f); buildShutters(f); buildWindowBox(f);
    const roof = buildCanopy(f);
    if (roof) roofs.push(roof);
    buildLanterns(f);
  });
  keepFronts(house, fronts);
  if (roofs.length > 0) buildCanopies(house, roofs);
  buildBands(house, outside);
  buildJoints(house, outside, fronts);
  buildEntries(house, fronts);
}
