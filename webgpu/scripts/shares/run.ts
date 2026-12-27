/**
 * Has the workers of the page do for one place what they do for a visitor, and tells which of their functions that took. plugin.ts bundles this with a mark in each of them and starts it in a thread for
 * every place, so that nothing is left over from another one.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parentPort, workerData } from 'node:worker_threads';
import { page, workers } from './self';
import '../../src/scene/plan.worker';
import '../../src/scene/prints/worker';
import { OFFICES } from '../../src/scene/office';
import type { PlanAnswer, PlanRequest } from '../../src/scene/planSite';

/** What a thread is started for: a place, or without one the list of those that have no file of their own. `files`: the folder of what is sent as it is. */
export interface Asked { place: string | null; files: string }
/** Numbers of the functions that ran: when the workers started or unpacked light, for the plan of the place, and for its pictures. */
export interface Ran { always: number[]; plan: number[]; paint: number[]; /** Why the place could not be planned. */ failed: string | null }

const { place, files } = workerData as Asked, [plan, paint] = workers, marks = (globalThis as unknown as { $marks: Uint8Array }).$marks;
const taken = (): number[] => { const out: number[] = []; marks.forEach((on, i) => { if (on) out.push(i); }); marks.fill(0); return out; };
/** Sends a worker a message, and waits until it has said `times` things that count. */
const said = <T>(worker: typeof plan, data: unknown, counts: (message: T) => boolean = () => true, times = 1): Promise<T> => new Promise((resolve) => { let left = times; page.hear = (message) => { if (counts(message as T) && --left === 0) resolve(message as T); }; worker!({ data }); });

function requestFor(id: string): PlanRequest {
  const file = join(files, 'homes', `${id}.json`);
  if (existsSync(file)) return { kind: 'house', source: JSON.parse(readFileSync(file, 'utf8')) as unknown, options: {}, land: 0.5 };
  return OFFICES.some((o) => o.id === id) ? { kind: 'office', source: id, options: {}, land: 0.5 } : { kind: 'coastal', options: {} };
}

if (place === null) parentPort!.postMessage([...OFFICES.map((o) => o.id), 'coastal-hillside']);
else {
  const ran: Ran = { always: taken(), plan: [], paint: [], failed: null };
  const answer = await said<PlanAnswer>(plan, { request: requestFor(place) }, (m) => !('sown' in m));
  ran.plan = taken();
  if (answer.ok) {
    const { prints } = answer.plan, list = join(files, 'light/index.json'), light = existsSync(list) ? (JSON.parse(readFileSync(list, 'utf8')) as { homes: Record<string, string> }).homes[place] : undefined;
    // Light is unpacked in the same way for all, and may be worked out for this place later.
    if (light) { await said(plan, { light: new Blob([readFileSync(join(files, 'light', light))]), home: answer.plan }); ran.always.push(...taken()); }
    if (prints.length > 0) { await said(paint, { place, pictures: prints.map((print, index) => ({ index, print, size: 32 })) }, () => true, prints.length); ran.paint = taken(); }
  } else ran.failed = answer.message;
  parentPort!.postMessage(ran);
}
