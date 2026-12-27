import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, utimesSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { Worker } from 'node:worker_threads';
import { build, minify, type AliasOptions, type Plugin } from 'vite';
import { cut, marked } from './cut.ts';
import type { Asked, Ran } from './run.ts';

/**
 * Shares out the code of the workers that plan and paint a place: what most places run stays in the worker's own file, and every place has a file with whatever else it takes (cut.ts, src/scene/shares.ts).
 * Nobody keeps a list for that. While the site is built, every place is planned and painted once in Node (run.ts), and what ran then is its share. So a new piece of furniture, a new part of a house and a
 * new home need nothing here. What was found out is kept in node_modules/.cache until something changes that it depends on.
 */
const APP = resolve(import.meta.dirname, '../..'), PUBLIC = join(APP, 'public'), CACHE = join(APP, 'node_modules/.cache/shares');
/** The workers, and what their shares are called. */
const WORKERS = [{ entry: 'src/scene/plan.worker.ts', name: 'plan', ran: 'plan' }, { entry: 'src/scene/prints/worker.ts', name: 'paint', ran: 'paint' }] as const;
type Name = (typeof WORKERS)[number]['name'];
/** Of each worker, the places that run a function, by the function's id. `failed`: what is to be said of places that are not among them. */
interface Runs { places: string[]; runs: Record<Name, Record<string, number[]>>; failed: string[] }

const hash = (...parts: (string | Uint8Array)[]): string => { const h = createHash('sha256'); for (const part of parts) h.update(part).update('\0'); return h.digest('hex'); };

/** Something that takes long to find out, kept under a name that changes with whatever it depends on, if it is worth keeping. */
async function kept<T>(key: string, find: () => Promise<T>, worth: (found: T) => boolean = () => true): Promise<T> {
  const file = join(CACHE, `${key.slice(0, 24)}.json`), half = `${file}.${process.pid}`;
  if (existsSync(file)) { utimesSync(file, new Date(), new Date()); return JSON.parse(readFileSync(file, 'utf8')) as T; }
  const found = await find();
  if (!worth(found)) return found;
  mkdirSync(CACHE, { recursive: true });
  // In its place only when it is whole: a build may be stopped at any moment.
  writeFileSync(half, JSON.stringify(found));
  renameSync(half, file);
  for (const old of readdirSync(CACHE).map((name) => ({ name, at: statSync(join(CACHE, name), { throwIfNoEntry: false })?.mtimeMs ?? 0 })).sort((a, b) => b.at - a.at).slice(12)) rmSync(join(CACHE, old.name), { force: true });
  return found;
}

/** The files of things, which are fetched one by one elsewhere: here every thing goes to the places that have it. */
const THINGS = /\/furniture\/(?:things|household)\/index\.ts$/;
/** What some files fetch only when it is asked for is taken along at once. */
const whole = (...some: RegExp[]): Plugin => ({
  name: 'shares-whole',
  transform(code, id) {
    if (!some.some((file) => file.test(id))) return null;
    const files: string[] = [], written = code.replace(/\bimport\((["'])(\.\/[\w./-]+)\1\)/g, (_, _quote, file: string) => `Promise.resolve(whole${files.push(file) - 1})`);
    if (files.length === 0) this.error(`${id} no longer fetches its files as import('./file')`);
    return { code: `${files.map((file, i) => `import * as whole${i} from '${file}';`).join('')}${written}`, map: null };
  },
});

/** Plans and paints every place in a thread of its own, with a mark in every function. */
async function everyPlace(alias: AliasOptions): Promise<Runs> {
  let bundle = '';
  await build({
    root: APP, configFile: false, publicDir: false, logLevel: 'error', resolve: { alias },
    // Read at the same moment as the workers' own code below: later on the bundler leaves out some of what it says about where things come from.
    plugins: [whole(THINGS, /\/src\/scene\/plan\.worker\.ts$/), { name: 'shares-read', renderChunk(code) { bundle = code; return null; } }],
    build: { write: false, minify: false, target: 'es2023', modulePreload: false, rolldownOptions: { input: join(APP, 'scripts/shares/run.ts'), external: /^node:/, output: { codeSplitting: false }, experimental: { attachDebugInfo: 'simple' } } },
  });
  // Which light there is counts too: what it takes to unpack it is only seen where one fits.
  const homes = readdirSync(join(PUBLIC, 'homes')).filter((f) => f.endsWith('.json') && f !== 'index.json').sort(), given = [...homes.map((f) => `homes/${f}`), 'light/index.json'].map((f) => join(PUBLIC, f)).filter((f) => existsSync(f));
  return kept(hash('runs', bundle, ...given.map((f) => readFileSync(f))), async () => {
    const { code, ids } = marked(bundle), file = join(CACHE, `run-${process.pid}-${hash(code).slice(0, 8)}.mjs`);
    mkdirSync(CACHE, { recursive: true });
    writeFileSync(file, code);
    const ask = <T>(place: string | null): Promise<T> => new Promise((done, fail) => {
      const thread = new Worker(pathToFileURL(file), { execArgv: [], workerData: { place, files: PUBLIC } satisfies Asked });
      thread.once('message', (answer: T) => { done(answer); void thread.terminate(); }).once('error', fail).once('exit', () => { fail(new Error('ended without an answer')); });
    });
    try {
      const places = [...homes.map((f) => f.slice(0, -5)), ...await ask<string[]>(null)], waiting = places.map((_, i) => i), found = new Map<number, Ran>(), failed: string[] = [];
      await Promise.all(Array.from({ length: Math.min(24, Math.max(2, availableParallelism() >> 1)) }, async () => {
        for (let i = waiting.shift(); i !== undefined; i = waiting.shift()) {
          const ran = await ask<Ran>(places[i]!).catch((error: unknown): Ran => ({ always: [], plan: [], paint: [], failed: String(error) }));
          if (ran.failed === null) found.set(i, ran); else failed.push(`${places[i]} could not be planned while the site was built, so it will fetch all of the code: ${ran.failed}`);
        }
      }));
      const own = [...found.keys()].sort((a, b) => a - b), always = new Set([...found.values()].flatMap((ran) => ran.always)), table = (name: Name): Record<string, number[]> => {
        const out: Record<string, number[]> = Object.fromEntries(ids.map((id) => [id, []]));
        own.forEach((place, k) => { for (const i of new Set([...found.get(place)![name], ...always])) out[ids[i]!]!.push(k); });
        return out;
      };
      return { places: own.map((i) => places[i]!), runs: { plan: table('plan'), paint: table('paint') }, failed };
    } finally { rmSync(file); }
  }, ({ failed }) => failed.length === 0);
}

/** What a build has made so far: the shares of each worker, by the ids of the places. */
const made = new Map<Name, Record<string, string>>();
/** The files with a place's share of the workers' code, once these have been built: written into the page, so that they load together with the workers. */
export const codeOf = (place: string): string[] => WORKERS.flatMap(({ name }) => { const file = made.get(name)?.[place]; return file ? [`assets/${file}`] : []; });

let runs: Promise<Runs> | null = null;
/** Goes among the plugins of the workers. With source maps the code stays whole: they would not fit what is left of it. */
export function shares(): Plugin[] {
  let alias: AliasOptions = [];
  return [whole(THINGS), {
    name: 'shares',
    apply: 'build',
    configResolved: (config) => { alias = config.resolve.alias; },
    options: (options) => ({ ...options, experimental: { ...options.experimental, attachDebugInfo: 'simple' } }),
    async renderChunk(code, { facadeModuleId }, { sourcemap }) {
      const worker = WORKERS.find(({ entry }) => facadeModuleId === join(APP, entry));
      if (!worker || sourcemap) return null;
      const { places, runs: ran, failed } = await (runs ??= everyPlace(alias).finally(() => { runs = null; }));
      for (const text of failed) this.warn(text);
      const table = ran[worker.name], { base, files, names } = await kept(hash('cut', code, JSON.stringify([places, table]), ...['cut.ts', 'plugin.ts'].map((file) => readFileSync(join(APP, 'scripts/shares', file)))), async () => {
        const { base, shares } = cut(code, new Map(Object.entries(table).map(([id, by]) => [id, new Set(by.map((i) => places[i]!))])), places), files: Record<string, string> = {}, names: Record<string, string> = {};
        const small = await Promise.all([...shares].map(async ([place, text]) => {
          const { code: own, errors } = await minify('share.js', text, { module: true, mangle: { toplevel: true }, compress: { target: 'es2023' }, codegen: { removeWhitespace: true } });
          if (errors[0]) throw new Error(`The share of ${place} cannot be made smaller: ${errors[0].message}`);
          return [place, own] as const;
        }));
        // In the order of the places, not in that in which they were done: the same sources have to give the same files, or everybody would fetch them again.
        for (const [place, own] of small) files[names[place] = `${worker.name}-${/^[\w-]+$/.test(place) ? place : 'all'}-${hash(own).slice(0, 8)}.js`] = own;
        return { base: base(names), files, names };
      });
      made.set(worker.name, names);
      for (const [name, source] of Object.entries(files)) this.emitFile({ type: 'asset', fileName: `assets/${name}`, source });
      return { code: base, map: null };
    },
  }];
}
