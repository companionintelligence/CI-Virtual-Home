import { planHouse, type HousePlan, type PlanOptions, type Sown } from '../house/planHouse';
import type { Vec3 } from '../geometry/MeshBuilder';
import type { HouseSpec } from '../house/types';
import type { Anchor, HomePlan } from '../plan';
import type { Office } from './layout';
import type { StageStop } from '../house/types';
import { agencyPrintworks } from './agencyPrintworks';
import { contractorYard } from './contractorYard';
import { DESIGNED } from './designed';
import { devShopUnit } from './devShopUnit';
import { garageLab } from './garageLab';
import { hubCourtyard } from './hubCourtyard';
import { practiceTownhouse } from './practiceTownhouse';
import { shopBackoffice } from './shopBackoffice';
import { startupLoft } from './startupLoft';
/** Written by scripts/build-homes.mjs from stage/ and scripts/landings.json. */
import stage from './stage.json';
import landings from './landings.json';

const DRAWN: readonly Office[] = [agencyPrintworks, contractorYard, devShopUnit, garageLab, hubCourtyard, practiceTownhouse, shopBackoffice, startupLoft];
/** An office that has been designed anew stands in the place of the older one. */
const ALL = DRAWN.map((o) => DESIGNED.find((d) => d.id === o.id) ?? o);
const BY_ID = new Map(ALL.map((o) => [o.id, o]));

/** The offices there are, with the names they go by. */
export const OFFICES: readonly { id: string; name: string }[] = ALL.map(({ id, name }) => ({ id, name }));

/** The office of that id as its spec lists it, or undefined. */
export const officeOf = (id: string): Office | undefined => BY_ID.get(id);

/** Plans an office like a home of the site, and marks where its stories stop: `desk`, `table`, `studio`, `server`, and `core` for the Companion Core itself. */
export function planOffice(id: string, options: PlanOptions = {}, sown?: (sown: Sown) => void): HousePlan {
  const office = BY_ID.get(id);
  if (!office) throw new Error(`There is no office called "${id}"`);
  const plan = planHouse({ ...office.spec as HouseSpec, stage: (stage as Record<string, readonly StageStop[]>)[id] ?? [], landings: (landings as unknown as Record<string, HomePlan['landings']>)[id] ?? {} }, options, sown), stops = office.stops.map((s): Anchor => { const zone = roomAt(plan, s.level, s.at); return { id: s.id, zone: zone.id, at: [s.at[0], zone.box.min[1] + s.y, s.at[1]], facing: toward(s.turn) }; });
  // The planner marks a Core that has a shelf of its own.
  const cores = plan.anchors.some((a) => a.id === 'core') ? [] : plan.items.filter((i) => i.type === 'companion-core').map(({ zone, at: [x, y, z], turn, size }): Anchor => ({ id: 'core', zone, at: [x, y + size[1] / 2, z], facing: toward(turn) }));
  return { ...plan, anchors: [...plan.anchors, ...stops, ...cores] };
}

const toward = (turn: number): Vec3 => [Math.sin(turn * Math.PI / 180), 0, Math.cos(turn * Math.PI / 180)];

function roomAt(plan: HomePlan, level: string, [x, z]: readonly [number, number]): HomePlan['rooms'][number] {
  const size = ({ box: { min, max } }: HomePlan['rooms'][number]): number => (max[0] - min[0]) * (max[2] - min[2]);
  const found = plan.rooms.filter((r) => r.id.startsWith(`${level}.`) && x >= r.box.min[0] && x <= r.box.max[0] && z >= r.box.min[2] && z <= r.box.max[2]).sort((p, q) => size(p) - size(q))[0];
  if (!found) throw new Error(`${plan.id}: no room of ${level} is at ${x}, ${z}`);
  return found;
}
