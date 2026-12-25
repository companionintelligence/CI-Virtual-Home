import type { Unpacked } from '../light/mixer';
import type { Sown } from './house/planHouse';
import { transferables } from './plan';
import { answered, openLight, planSite, type Job, type PlanAnswer, type PlanRequest } from './planSite';

const scope = self as unknown as { onmessage: ((event: MessageEvent<Job>) => void) | null; postMessage(answer: PlanAnswer | Unpacked | { sown: Sown } | null, transfer?: Transferable[]): void };
/** Lists change hands instead of being copied. */
const listsOf = ({ layout: { charts, points, ends, near, pull, size, turned }, planes }: Unpacked): Transferable[] => [charts, ...points, ends, near, pull, size, turned, ...planes].map((list) => list.buffer as ArrayBuffer);

async function answer(request: PlanRequest): Promise<PlanAnswer> {
  const sown = (plants: Sown): void => { scope.postMessage({ sown: plants }); };
  return request.kind === 'house' ? answered(() => planSite(request.source, request.options, sown)) : (await import('./planPlace')).planPlace(request, sown);
}

scope.onmessage = ({ data: job }) => {
  if ('light' in job) { void openLight(job.light, job.home).then((light) => { scope.postMessage(light, light ? [...new Set(listsOf(light))] : []); }); return; }
  void answer(job.request).then((planned) => { scope.postMessage(planned, planned.ok ? [...new Set(transferables(planned.plan))] : []); });
};
