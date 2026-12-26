import { skylineOf, type Skyline } from '../app/skyline';
import type { Lit } from '../light/layout';
import { unpackLight } from '../light/LightField';
import type { Unpacked } from '../light/mixer';
import { storyPlaces, type StoryPlace } from '../player/places';
import { steadily } from './geometry/steadyMath';
import { fitToMetric } from './house/metric';
import { planHouse, type PlanOptions, type Sown } from './house/planHouse';
import type { HouseSpec } from './house/types';
import { lotMesh } from './landscape/lotMesh';
import type { HomePlan } from './plan';
import { HomeSpecError } from './schema/HomeSpecError';

/** What to plan: one of the site's homes from its file, an office, a file someone brought along, or the coastal residence. */
export interface PlanRequest { kind: 'house' | 'office' | 'custom' | 'coastal'; /** The file's contents, or an office's id. */ source?: unknown; options: PlanOptions; /** How finely the land will be drawn, see `lotMesh`: that of a home on a slope is then laid out here, not on the page. */ land?: number }
export interface Planned { plan: HomePlan; /** Where its stories can be told. */ places: StoryPlace[]; /** What stands around it. */ skyline: Skyline; /** Parts of its file that could not be built. */ problems: string[] }
export type PlanAnswer = ({ ok: true } & Planned) | { ok: false; /** There is nothing of that name. */ missing: boolean; message: string; problems: string[] };

/** What is done away from the page: a place is planned, or the light of a planned one unpacked. */
export type Job = { request: PlanRequest } | { light: Blob; home: Lit };
/** The id of a place that will be asked for soon. */
export interface Hint { expect: string }

export const isHouse = (source: unknown): source is HouseSpec => typeof source === 'object' && source !== null && Array.isArray((source as HouseSpec).levels) && 'lot' in source;

/** One of the site's homes. This is all that nearly every visit plans, so what other places need is loaded with `planPlace` when somebody asks for one. */
export function planSite(source: unknown, options: PlanOptions, sown?: (sown: Sown) => void, land?: number): Planned {
  if (!isHouse(source)) throw new HomeSpecError(['home: this is not the file of a house']);
  const { problems, ...house } = planHouse(source, options, sown);
  if (land !== undefined && house.ground.kind === 'lot' && house.ground.land) house.laid = { detail: land, mesh: lotMesh(house.ground, land) };
  return { plan: house, places: storyPlaces(fitToMetric(source), house, problems), skyline: skylineOf(house), problems };
}

/** Never throws: a file that cannot be planned is an answer too. */
export function answered(make: () => Planned): PlanAnswer {
  try { return { ok: true, ...steadily(make) }; } catch (error) {
    const problems = error instanceof HomeSpecError ? [...error.problems] : [];
    return { ok: false, missing: false, message: problems.length > 0 ? 'It cannot be built as it is described.' : error instanceof Error ? error.message : String(error), problems };
  }
}

/** Unpacks the file of a home's light. Null when the light was worked out for another state of the home, and when the file is damaged. */
export async function openLight(file: Blob, home: Lit): Promise<Unpacked | null> {
  try { return unpackLight(new Uint8Array(await new Response(file.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), home); } catch { return null; }
}
