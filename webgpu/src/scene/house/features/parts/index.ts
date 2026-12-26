import type { House } from '../../context';
import type { HousePart } from '../../parts';
import { buildButtresses } from './buttress';
import { buildFramedWall, buildPanelRail, buildWallNumber } from './fields';
import { buildBoxBed, buildCupboards } from './joinery';
import { buildWallText } from './lettering';
import { buildLift } from './lift';
import { buildHoist, buildScreen, buildWindowFrame } from './screens';
import { buildIndoorSteps } from './steps';
import { buildTreeLimb } from './limb';
import { buildLostRooms } from './traces';
import { buildColdWindow } from './panes';
import { buildStove } from './stove';
import { buildTrusses } from './trusses';

const BUILDERS: { [T in HousePart['type']]: (house: House, part: Extract<HousePart, { type: T }>) => void } = {
  // The row is built with the roofs.
  row: () => undefined, 'tree-limb': buildTreeLimb, 'lost-rooms': buildLostRooms, buttresses: buildButtresses, 'cold-window': buildColdWindow, 'wall-number': buildWallNumber, 'wall-text': buildWallText, 'framed-wall': buildFramedWall, 'panel-rail': buildPanelRail, screen: buildScreen, 'window-frame': buildWindowFrame, hoist: buildHoist, stove: buildStove, cupboards: buildCupboards, 'box-bed': buildBoxBed, 'indoor-steps': buildIndoorSteps, lift: buildLift, trusses: buildTrusses,
};

/** The parts of a house that parts.ts lists beside its porches, balconies, bays and fireplaces. */
export function buildParts(house: House): void {
  const { part } = house.b;
  for (const f of house.spec.features ?? []) if (f.type in BUILDERS) { (BUILDERS[f.type as HousePart['type']] as (house: House, part: unknown) => void)(house, f); house.b.part = part; }
}
