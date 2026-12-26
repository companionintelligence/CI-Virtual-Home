import { execFile } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { join, resolve } from 'node:path';
import { promisify } from 'node:util';
import { Worker } from 'node:worker_threads';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PIECES } from '../src/scene/furniture/registry';
import { OFFICES } from '../src/scene/office';
import type { PlanRequest } from '../src/scene/planSite';
import type { Asked, Came, Task } from './support/worker';

/**
 * What the site sends to a browser is not what the other tests run: most of the workers' code is in files that only some places fetch (scripts/shares). So the site is built here, once as it is served and
 * once with all code in one piece, and both plan and paint every place, and every kind of piece there is.
 */
const APP = resolve(import.meta.dirname, '..'), SERVED = join(APP, `node_modules/.cache/served-${process.pid}`), WHOLE = join(APP, `node_modules/.cache/whole-${process.pid}`);
const homes = readdirSync(join(APP, 'public/homes')).filter((file) => file.endsWith('.json') && file !== 'index.json').map((file) => file.slice(0, -5)), sourceOf = (id: string): unknown => JSON.parse(readFileSync(join(APP, `public/homes/${id}.json`), 'utf8'));
const PLACES: { place: string; request: PlanRequest }[] = [
  ...homes.map((id) => ({ place: id, request: { kind: 'house' as const, source: sourceOf(id), options: {}, land: 1 } })),
  ...OFFICES.map(({ id }) => ({ place: id, request: { kind: 'office' as const, source: id, options: {} } })),
  { place: 'coastal-hillside', request: { kind: 'coastal', options: {} } },
];

/** A house of one large room, with pieces in rows. What hangs on the face of a fridge is there for a story, so it is set there as such. */
function houseWith(kinds: readonly string[], id: string): unknown {
  const hung = kinds.filter((kind) => PIECES[kind]!.mount === 'front'), all = [...kinds.filter((kind) => !hung.includes(kind)), 'companion-core', 'fridge'], n = Math.ceil(Math.sqrt(all.length)), side = n * 6, whole = { x: -side / 2, z: -side / 2, w: side, d: side };
  const items = all.map((type, i) => ({ type, at: [i % n, Math.floor(i / n)].map((k) => k * 6 + 3 - side / 2), rot: 0 }));
  return {
    id, name: 'All there is', styleKey: 'modern', asDrawn: true, defaults: 2, lot: { w: side + 20, d: side + 20, ground: 'lawn' }, palette: { wall: '#ffffff', trim: '#222222', roof: '#333333', accent: '#336699' }, site: [], entry: { level: 'l1', side: 'S', at: 0 },
    levels: [{ id: 'l1', name: 'Hall', y: 0, height: 11, footprint: [whole], openings: [{ side: 'S', at: 0, type: 'door', w: 1, h: 2.1, style: 'entry' }], rooms: [{ no: '01', name: 'Hall', bounds: whole, program: 'living', style: 'modern', items }] }],
    roofs: [{ type: 'flat', over: whole, y: 11, overhang: 0.3 }], stage: hung.map((thing) => ({ id: thing, at: `fridge@${items.at(-1)!.at.join()},0`, set: [{ thing }] })),
  };
}

let running = 0;
const waiting: (() => void)[] = [], AT_ONCE = Math.max(2, Math.min(8, availableParallelism() >> 1));
/** Has a built site plan and paint places, one after the other in one thread. A few threads at a time. */
async function made(site: string, ...asked: Asked[]): Promise<Came[]> {
  while (running >= AT_ONCE) await new Promise<void>((next) => { waiting.push(next); });
  running++;
  try {
    return await new Promise((done, fail) => {
      const thread = new Worker(join(APP, 'test/support/worker.ts'), { workerData: { site, asked } satisfies Task, execArgv: ['--experimental-strip-types', '--no-warnings'] }), all: Came[] = [];
      thread.on('message', (came: Came) => { if (all.push(came) === asked.length) { done(all); void thread.terminate(); } }).once('error', fail);
    });
  } finally { running--; waiting.shift()?.(); }
}
/**
 * What both sites make of places. As it is served, each of them has a thread of its own, or it could do with what another one has fetched. The site in a single piece is what the other has to come up to; it
 * fetches nothing, so it can do them one after the other, which takes half the time.
 */
async function both(asked: readonly Asked[]): Promise<{ served: Came; whole: Came }[]> {
  const [served, whole] = await Promise.all([Promise.all(asked.map((one) => made(SERVED, one))), Promise.all(Array.from({ length: Math.min(AT_ONCE, asked.length) }, (_, k) => made(WHOLE, ...asked.filter((_, i) => i % AT_ONCE === k))))]);
  return served.map(([own]) => ({ served: own!, whole: whole.flat().find(({ place }) => place === own!.place)! }));
}

/** What the page of the player says of the places. */
let known: Record<string, { code?: string[] }> = {};
/** The share of a place in the code of a worker, and that which has all of it. */
const shareOf = (worker: string, place: string): string => readdirSync(join(SERVED, 'assets')).find((file) => file.startsWith(`${worker}-${place}-`))!;
const everything = (worker: string): string => shareOf(worker, 'all');

beforeAll(async () => {
  // Not from here, where Vite would build for a test, nor by its command line, which refuses to while somebody else builds the site.
  const { NODE_ENV: _, VITEST: __, ...env } = process.env, run = promisify(execFile), build = (outDir: string, more: object = {}) => run(process.execPath, ['--input-type=module', '-e', `import { build } from 'vite'; await build(${JSON.stringify({ logLevel: 'warn', build: { outDir, ...more } })});`], { cwd: APP, env, maxBuffer: 1e8 });
  const [{ stderr }] = (await Promise.allSettled([build(SERVED), build(WHOLE, { sourcemap: 'hidden' })])).map((done) => { if (done.status === 'rejected') throw done.reason; return done.value; }) as [{ stderr: string }, unknown];
  // A place that could not be planned while the site was built would fetch everything.
  expect(stderr).not.toMatch(/could not be planned/);
  known = JSON.parse(/<script[^>]*id="places"[^>]*>(.*?)<\/script>/s.exec(readFileSync(join(SERVED, 'tour.html'), 'utf8'))![1]!) as typeof known;
}, 1_200_000);
afterAll(() => { for (const site of [SERVED, WHOLE]) rmSync(site, { recursive: true, force: true }); });

describe('the code that a place fetches', () => {
  it('is all it takes, and makes of every home and office what the whole code makes of it', async () => {
    const wrong: Record<string, unknown> = {};
    for (const { served, whole } of await both(PLACES)) {
      const { place } = served, own = [`plan-${place}-`, ...(whole.pictures ? [`paint-${place}-`] : [])];
      expect.soft(whole, place).toMatchObject({ failed: null, fetched: [] });
      if (served.failed || served.plan !== whole.plan || served.pictures !== whole.pictures || served.fetched.length !== own.length || !own.every((name, i) => served.fetched[i]!.startsWith(name))) wrong[place] = { ...served, whole };
    }
    expect(wrong).toEqual({});
  }, 1_200_000);

  it('is known to the page beforehand', () => {
    const page = PLACES.filter(({ place }) => known[place]).map(({ place }) => place);
    expect(page.length).toBeGreaterThan(40);
    // A list in another order at every build would give the workers and the page new names, and everybody would fetch them again.
    for (const [worker, name] of [['plan.worker', 'plan'], ['worker', 'paint']] as const) {
      const text = readFileSync(join(SERVED, 'assets', readdirSync(join(SERVED, 'assets')).find((file) => file.startsWith(`${worker}-`))!), 'utf8');
      expect([...text.matchAll(new RegExp(`\\b${name}-([\\w-]+)-[0-9a-f]{8}\\.js`, 'g'))].map(([, place]) => place), worker).toEqual([...homes.sort(), ...OFFICES.map(({ id }) => id), 'coastal-hillside', 'all']);
    }
    for (const place of page) { expect(known[place]!.code?.map((file) => file.replace(/-[0-9a-f]{8}\.js$/, '')), place).toEqual([`assets/plan-${place}`, `assets/paint-${place}`]); for (const file of known[place]!.code!) expect(existsSync(join(SERVED, file)), file).toBe(true); }
  });

  it('is all of it for a file that a visitor brings along, and builds every kind of piece there is', async () => {
    const kinds = Object.keys(PIECES);
    /** Builds houses with these kinds in them, and returns those that do not stand in theirs. */
    const build = async (rows: readonly (readonly string[])[]): Promise<string[]> => {
      const all = await both(rows.map((row, i) => ({ place: `mine-${i}`, request: { kind: 'custom', source: houseWith(row, `mine-${i}`), options: { texelsPerMetre: 1 } } satisfies PlanRequest })));
      return all.flatMap(({ served, whole }, i) => {
        expect.soft(served, rows[i]![0]).toEqual({ ...whole, fetched: [everything('plan'), ...(whole.pictures ? [everything('paint')] : [])] });
        expect.soft(served, rows[i]![0]).toMatchObject({ failed: null, problems: [] });
        return rows[i]!.filter((kind) => !served.kinds.includes(kind));
      });
    };
    // Some pieces are not put up next to certain others.
    const alone = await build(Array.from({ length: Math.ceil(kinds.length / 50) }, (_, i) => kinds.slice(i * 50, i * 50 + 50)));
    expect(alone.length > 0 ? await build(alone.map((kind) => [kind])) : []).toEqual([]);
  }, 1_200_000);

  it('is missed aloud: no home stands without a part of it', async () => {
    const fresh = async (asked: Asked): Promise<Came> => (await made(SERVED, asked))[0]!, { request } = PLACES.find(({ place }) => place === 'aurora')!, lacks = { plan: '', failed: expect.stringMatching(/A share of the code lacks something|This part of the program has not been fetched/) as unknown };
    // A share that does not know every piece of its home. The planner itself only reports a piece that it cannot build.
    expect(await fresh({ place: 'aurora', request: { ...request, source: houseWith(['sofa', 'worn-piano', 'crack-gauge'], 'aurora') } })).toMatchObject(lacks);
    expect(await fresh({ place: 'aurora', request, instead: { plan: shareOf('plan', 'garden-flat'), paint: shareOf('paint', 'aurora') } })).toMatchObject(lacks);
    expect(await fresh({ place: 'aurora', request, instead: { plan: 'gone.js', paint: 'gone.js' } })).toMatchObject({ plan: '', failed: expect.stringContaining('gone.js') as unknown });
    // Nor does one with a damaged part.
    writeFileSync(join(SERVED, 'assets/damaged.js'), 'export default () => { throw new Error("damaged"); };');
    expect(await fresh({ place: 'aurora', request, instead: { plan: 'damaged.js', paint: 'damaged.js' } })).toMatchObject({ plan: '', failed: 'Error: damaged' });
  }, 120_000);
});
