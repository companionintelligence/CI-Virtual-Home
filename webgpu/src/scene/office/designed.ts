import type { Design } from '../homes/kit';
import { garageLab } from '../homes/garage-lab';
import { practiceTownhouse } from '../homes/practice-townhouse';
import type { Office, OfficeSpec, StopId } from './layout';

const STOPS: readonly string[] = ['desk', 'table', 'studio', 'server'] satisfies StopId[];
/** An office that was designed with the kit for homes, as the others are listed: four of the places its design names are where its stories stop, the others stay places. */
export function fromDesign({ id, name, spec, places }: Design): Office {
  return {
    id, name, spec: { ...spec, places: places.filter((p) => !STOPS.includes(p.id)) } as OfficeSpec,
    stops: places.filter((p) => STOPS.includes(p.id)).map((p) => ({ id: p.id as StopId, level: p.level, at: [p.at[0], p.at[1]], y: p.y ?? 1, turn: p.turn ?? 0 })),
  };
}

/** The offices that have a design of their own in src/scene/homes; each stands in for the older one of its id. scripts/adopt-design.mjs adds a line here and an import above. */
export const DESIGNED: readonly Office[] = [
  fromDesign(garageLab),
  fromDesign(practiceTownhouse),
];
