import type { Unpacked } from '../light/mixer';
import { bring } from './furniture/things';
import type { Sown } from './house/planHouse';
import { transferables } from './plan';
import { answered, openLight, planSite, type Hint, type Job, type PlanAnswer, type PlanRequest } from './planSite';
import { EVERYTHING, fetchShare, withShare } from './shares';

const scope = self as unknown as { onmessage: ((event: MessageEvent<Job | Hint>) => void) | null; postMessage(answer: PlanAnswer | Unpacked | { sown: Sown } | null, transfer?: Transferable[]): void };
/** Lists change hands instead of being copied. */
const listsOf = ({ layout: { charts, points, ends, near, pull, size, turned }, planes }: Unpacked): Transferable[] => [charts, ...points, ends, near, pull, size, turned, ...planes].map((list) => list.buffer as ArrayBuffer);

async function answer(request: PlanRequest): Promise<PlanAnswer> {
  const { kind, source, options, land } = request, sown = (plants: Sown): void => { scope.postMessage({ sown: plants }); };
  if (kind === 'house') return withShare(String((source as { id?: unknown } | null)?.id), async () => { await bring(source); return answered(() => planSite(source, options, sown, land)); });
  const { planPlace, sourceOf } = await import('./planPlace');
  // What is in a visitor's own file nobody knows beforehand.
  return withShare(kind === 'office' ? String(source) : kind === 'coastal' ? 'coastal-hillside' : EVERYTHING, async () => { await bring(sourceOf(request)); return planPlace(request, sown); });
}

scope.onmessage = ({ data: job }) => {
  // Whether it comes is seen when it is needed.
  if ('expect' in job) { fetchShare(job.expect).catch(() => undefined); return; }
  const done = 'light' in job ? withShare(null, () => openLight(job.light, job.home)).then((light) => { scope.postMessage(light, light ? [...new Set(listsOf(light))] : []); })
    : answer(job.request).then((planned) => { scope.postMessage(planned, planned.ok ? [...new Set(transferables(planned.plan))] : []); });
  // The page hears only of errors, not of promises that fail: a part of this worker may not have come.
  done.catch((error: unknown) => { reportError(error); });
};
