import type { WaterKind } from '../../plan';

export type { GroundPlan, HomePlan, PlanItem, PlanRoom, Plant, WaterPlan } from '../../plan';
/** Waters that lie in the land, rather than in somebody's garden. */
export const LANDABLE: ReadonlySet<WaterKind> = new Set(['lake', 'river', 'canal', 'sea']);
