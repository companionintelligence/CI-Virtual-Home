import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import type { Team } from './bake';
import { baker, type Pass } from './passes';
import type { Hall } from './rays';

interface Job { pass: Pass; count: number; turn: number }
/** Points a thread takes at a time. */
const BUNDLE = 256;

/** What a thread does: whatever pass it is told, taking bundles of points until none are left. */
export function serve(): void {
  const { hall, thread, taken } = workerData as { hall: Hall; thread: number; taken: Int32Array }, run = baker(hall, thread);
  parentPort!.on('message', ({ pass, count, turn }: Job) => {
    for (;;) { const from = Atomics.add(taken, 0, BUNDLE); if (from >= count) break; run(pass, from, Math.min(count, from + BUNDLE), turn); }
    parentPort!.postMessage(null);
  });
}

/** Runs passes on `threads` threads of `script`, which has to call `serve` in each. */
export const threaded = (script: URL, threads: number): Team & { stop(): Promise<void> } => {
  let workers: Worker[] = [];
  const stop = async (): Promise<void> => { const all = workers; workers = []; await Promise.all(all.map((w) => w.terminate())); };
  return {
    threads, stop,
    start: (hall) => {
      const taken = new Int32Array(new SharedArrayBuffer(4));
      workers = Array.from({ length: threads }, (_, thread) => new Worker(script, { workerData: { hall, thread, taken } }));
      return async (pass, count, turn) => {
        taken[0] = 0;
        await Promise.all(workers.map((worker) => new Promise<void>((resolve, reject) => {
          const done = (): void => { worker.off('error', reject); resolve(); };
          worker.once('error', reject); worker.once('message', done);
          worker.postMessage({ pass, count, turn } satisfies Job);
        })));
      };
    },
  };
};

export { isMainThread };
