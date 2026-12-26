/** Has the workers of a built site plan and paint places one after the other, in a thread of its own, and tells what came of each (shares.test.ts). */
import { createHash } from 'node:crypto';
import { readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parentPort, workerData } from 'node:worker_threads';
import { page, workers } from '../../scripts/shares/self.ts';

/** `instead`: files that come in place of the shares of the place. */
export interface Asked { place: string; request: object; instead?: { plan: string; paint: string } }
/** `site`: the folder it was built into. */
export interface Task { site: string; asked: readonly Asked[] }
export interface Came {
  place: string;
  /** What the plan and the pictures are, in short, or that something in the workers failed. */ plan: string; pictures: string; failed: string | null;
  /** The things that stand in the home, by their kinds. */ kinds: string[]; problems: string[];
  /** Files with shares of the code that were fetched. */ fetched: string[];
}
interface Shares { files: Record<string, string>; load(file: string): Promise<unknown> }

const { site, asked } = workerData as Task;
let came: Came, done: () => void;
Object.assign(globalThis, { reportError: (error: unknown) => { came.failed = String(error); done(); } });

/** Everything in a value, in few letters. */
function digest(value: unknown): string {
  const hash = createHash('sha256'), add = (v: unknown): void => {
    if (ArrayBuffer.isView(v)) hash.update(v.constructor.name).update(new Uint8Array(v.buffer, v.byteOffset, v.byteLength));
    else if (typeof v === 'object' && v !== null) { hash.update(Array.isArray(v) ? '[' : '{'); for (const [key, own] of v instanceof Map ? v : Object.entries(v)) { hash.update(`${String(key)}:`); add(own); } hash.update('}'); }
    else hash.update(`${typeof v} ${String(v)};`);
  };
  add(value);
  return hash.digest('hex').slice(0, 16);
}
/** Nothing can be seen on the canvas in Node, so what counts is what is done to it. */
let strokes = createHash('sha256');
const Canvas = (globalThis as unknown as { OffscreenCanvas: new (width: number, height: number) => { getContext(): object } }).OffscreenCanvas;
Object.assign(globalThis, { OffscreenCanvas: class extends Canvas {
  override getContext(): object {
    return new Proxy(super.getContext(), {
      get: (own, key) => { const value: unknown = Reflect.get(own, key); return typeof value === 'function' ? (...given: unknown[]): unknown => { strokes.update(`${String(key)}(${given.map((v) => (typeof v === 'object' || typeof v === 'function' ? '' : String(v))).join()})`); return (value as (...all: unknown[]) => unknown)(...given); } : value; },
      set: (_, key, value) => { strokes.update(`${String(key)}=${typeof value === 'function' ? '' : String(value)};`); return true; },
    });
  }
} });

/** Starts a worker of the site, and keeps a list of what it fetches. Returns the names of the files with its shares. */
async function start(name: RegExp): Promise<Record<string, string>> {
  await import(pathToFileURL(`${site}/assets/${readdirSync(`${site}/assets`).find((file) => name.test(file))}`).href);
  const all = globalThis as { $shares?: Shares }, own = all.$shares;
  delete all.$shares;
  if (!own) return {};
  const { load } = own;
  own.load = (file) => { came.fetched.push(file); return load(file); };
  return own.files;
}
const plans = await start(/^plan\.worker-[\w-]+\.js$/), paints = await start(/^worker-[\w-]+\.js$/);

interface Answer { ok: boolean; message?: string; problems: string[]; plan: { prints: object[]; items: { type: string }[] } }
for (const { place, request, instead } of asked) {
  came = { place, plan: '', pictures: '', failed: null, kinds: [], problems: [], fetched: [] };
  strokes = createHash('sha256');
  if (instead) { plans[place] = instead.plan; paints[place] = instead.paint; }
  await new Promise<void>((resolve) => {
    done = resolve;
    page.hear = (message) => {
      if ('sown' in (message as object)) return;
      const answer = message as Answer;
      came.plan = digest(answer);
      came.problems = answer.problems;
      if (!answer.ok) { came.failed = answer.message ?? 'no plan'; done(); return; }
      const { prints, items } = answer.plan, pixels: Uint8ClampedArray[] = [];
      came.kinds = [...new Set(items.map((i) => i.type))];
      if (prints.length === 0) { done(); return; }
      page.hear = (picture) => {
        pixels.push((picture as { pixels: Uint8ClampedArray }).pixels);
        if (pixels.length === prints.length) { came.pictures = digest([pixels, strokes.digest('hex')]); done(); }
      };
      workers[1]!({ data: { place, pictures: prints.map((print, index) => ({ index, print, size: 32 })) } });
    };
    workers[0]!({ data: { request } });
  });
  parentPort!.postMessage(came);
}
