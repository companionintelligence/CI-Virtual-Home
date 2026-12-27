import type { Disposable } from '../core/ResourceScope';
import type { Unpacked } from '../light/mixer';
import type { Sown } from './house/planHouse';
import type { HomePlan } from './plan';
import type { Hint, Job, PlanAnswer, Planned, PlanRequest } from './planSite';

/** A home that cannot be planned, with everything that is wrong with its file. */
export class PlanError extends Error {
  constructor(message: string, readonly problems: readonly string[], /** There is nothing of that name. */ readonly missing = false) { super(message); this.name = 'PlanError'; }
}
/** A part of the page itself could not be fetched. Browsers remember that for as long as the page is open, so only opening it again helps. */
export class PartError extends Error { constructor(cause: unknown) { super('A part of this page could not be loaded. Check the connection and try again.', { cause }); this.name = 'PartError'; } }
/** Another home was asked for in the meantime. */
export class PlanCanceled extends Error { constructor() { super('Planning was canceled'); this.name = 'PlanCanceled'; } }

/** Plans homes in a worker, one at a time: asking for another one drops what is under way. Where workers are not allowed, all of it is done on the page itself. */
export class HomePlanner implements Disposable {
  private worker: Worker | null = null;
  private pending: { reject: (error: Error) => void; /** Does the job on the page itself. */ here: () => void } | null = null;
  private blocked = false;

  /** `codeOf`: the files with what only one place takes, where there are any (scripts/shares). */
  constructor(private readonly codeOf: (place: string) => readonly string[] = () => []) {}

  /** `sown` hears of the plants while the rest is still being planned, if that is done in the worker. */
  async plan(request: PlanRequest, sown?: (sown: Sown) => void): Promise<Planned> {
    this.cancel();
    const answer = await this.ask<PlanAnswer>({ request }, sown);
    if (!answer.ok) throw new PlanError(answer.message, answer.problems, answer.missing);
    return answer;
  }

  /** Unpacks the light of a home that was planned here. Null when it does not fit, or another home is under way. */
  async unpack(light: Blob, { batches, atlas, luminaires, rooms, glazing, ground }: HomePlan): Promise<Unpacked | null> { return this.pending ? null : this.ask({ light, home: { batches, atlas, luminaires, rooms, glazing, ground } }); }

  /** Starts the worker ahead of its first use, and has it fetch what a place takes that will be asked for soon. */
  warm(place: string | null = null): void {
    const worker = this.blocked ? null : this.open();
    if (!worker || place === null) return;
    // The worker can ask only once it is there itself. Until then its files are on their way already.
    for (const href of this.codeOf(place)) if (!document.head.querySelector(`link[href="${href}"]`)) document.head.append(Object.assign(document.createElement('link'), { rel: 'modulepreload', href }));
    worker.postMessage({ expect: place } satisfies Hint);
  }

  cancel(): void {
    const { pending } = this;
    if (!pending) return;
    // A plan under way cannot be interrupted, so its worker goes with it.
    this.pending = null;
    this.worker?.terminate();
    this.worker = null;
    pending.reject(new PlanCanceled());
  }

  dispose(): void { this.cancel(); this.worker?.terminate(); this.worker = null; }

  private open(): Worker | null {
    if (this.worker) return this.worker;
    try {
      const worker = this.worker = new Worker(new URL('./plan.worker.ts', import.meta.url), { type: 'module', name: 'planner' });
      // What is wrong with a home comes as an answer, so this is a worker that did not load, or not all of it. That may be known before anything is asked of it.
      worker.onerror = (event) => {
        event.preventDefault();
        if (this.worker !== worker) return;
        const { pending } = this;
        this.pending = this.worker = null; this.blocked = true;
        worker.terminate();
        pending?.here();
      };
      return worker;
    } catch { this.blocked = true; return null; }
  }

  private ask<Answer extends PlanAnswer | Unpacked | null>(job: Job, sown?: (sown: Sown) => void): Promise<Answer> {
    const worker = this.blocked ? null : this.open();
    if (!worker) return this.here(job);
    return new Promise((resolve, reject) => {
      const pending = this.pending = { reject, here: () => { this.here<Answer>(job).then(resolve, reject); } };
      worker.onmessage = ({ data }: MessageEvent<Answer | { sown: Sown }>) => {
        if (this.pending !== pending) return;
        if (data && 'sown' in data) { sown?.(data.sown); return; }
        this.pending = null;
        resolve(data);
      };
      worker.postMessage(job);
    });
  }

  private async here<Answer extends PlanAnswer | Unpacked | null>(job: Job): Promise<Answer> {
    const { openLight, planPlace } = await Promise.all([import('./planPlace'), import('./furniture/things')]).then(async ([all, { bring }]) => { if ('request' in job) await bring(all.sourceOf(job.request)); return all; }).catch((error: unknown) => { throw new PartError(error); });
    return ('light' in job ? await openLight(job.light, job.home) : planPlace(job.request)) as Answer;
  }
}
