import { waterfront } from '../harbour/waterfront';
import { skylineOf } from '../app/skyline';
import { namedPlaces } from '../player/places';
import { planHome } from './homePlan';
import { coastalHillside } from './homes/coastalHillside';
import type { Sown } from './house/planHouse';
import type { HouseSpec } from './house/types';
import { officeOf, planOffice } from './office';
import { answered, isHouse, planSite, type PlanAnswer, type Planned, type PlanRequest } from './planSite';
import { HomeSpecError, modelList, parseHomeSpec } from './schema/HomeSpec';

/** The file a request is about, an office's as well. */
export const sourceOf = ({ kind, source }: PlanRequest): unknown => (kind === 'office' ? officeOf(String(source))?.spec : source);

export { openLight, type Job, type PlanAnswer, type Planned, type PlanRequest } from './planSite';

function plan({ kind, source, options, land }: PlanRequest, sown?: (sown: Sown) => void): Planned {
  if (kind === 'coastal' || (kind === 'custom' && !isHouse(source))) {
    const own = kind === 'coastal' && (source === 'city' || source === 'village') ? waterfront(source, options.texelsPerMetre) : planHome(parseHomeSpec(kind === 'coastal' ? coastalHillside : source), options.texelsPerMetre);
    return { plan: own, places: namedPlaces(own), skyline: skylineOf(own), problems: [] };
  }
  if (kind === 'office') {
    const { problems, ...office } = planOffice(String(source), options, sown);
    return { plan: office, places: namedPlaces(office), skyline: skylineOf(office), problems };
  }
  if (kind === 'custom') checkHouse(source as HouseSpec);
  return planSite(source, options, sown, land);
}

/** The least a house file needs to be read at all; what it asks for beyond that is reported by the planner. */
function checkHouse(source: HouseSpec): void {
  const problems: string[] = [];
  if (typeof source.id !== 'string') problems.push('id: a home needs an id');
  if (!(source.lot?.w > 0) || !(source.lot?.d > 0)) problems.push('lot: w and d, the size of the lot in metres, are missing');
  source.levels.forEach((level, i) => { if (!(level?.height > 0)) problems.push(`levels.${i}: height is missing`); if (!Array.isArray(level?.footprint) || level.footprint.length === 0) problems.push(`levels.${i}: footprint needs at least one rectangle`); });
  if (source.levels.length === 0) problems.push('levels: a home needs at least one storey');
  if (!source.entry) problems.push('entry: where the front door is, is missing');
  if (!source.hero && !source.levels.some((l) => l.rooms?.some((r) => r.items?.some((i) => i.type === 'companion-core')))) problems.push('hero: where the Companion Core stands, is missing');
  if (source.models !== undefined) problems.push(...modelList.safeParse(source.models).error?.issues.map((i) => `${['models', ...i.path].join('.')}: ${i.message}`) ?? []);
  if (problems.length > 0) throw new HomeSpecError(problems);
}

/** Never throws: a file that cannot be planned is an answer too. `sown` hears of the plants ahead of the rest. */
export const planPlace = (request: PlanRequest, sown?: (sown: Sown) => void): PlanAnswer =>
  (request.kind === 'office' && !officeOf(String(request.source)) ? { ok: false, missing: true, message: 'There is no office of this name.', problems: [] } : answered(() => plan(request, sown)));
