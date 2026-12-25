// CPU cost of loading homes: node sandbox/bench.mjs [homes, e.g. aurora,palms] [runs]. Prints a table for Node and one for Chromium.
import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { Worker } from 'node:worker_threads';
import { chromium } from 'playwright';
import { build } from 'vite';

const root = resolve(import.meta.dirname, '..'), folder = join(root, 'public/homes'), files = readdirSync(folder).filter((f) => f !== 'index.json').map((f) => f.slice(0, -5));
const [wanted, runs = '5'] = process.argv.slice(2), homes = ['crowded', 'coastal', ...(wanted ? wanted.split(',') : files.filter((_, i) => i % 3 === 0))];
const textOf = (id) => (files.includes(id) ? readFileSync(join(folder, `${id}.json`), 'utf8') : '');

/** Functions that report their time to the bench, by file. */
const WATCHED = { 'geometry/occlusionBake.ts': 'bakeOcclusion', 'scene/plan.ts': 'packBatches', 'geometry/triangulate.ts': 'triangulate' };
const watch = {
  name: 'watch', enforce: 'pre',
  transform(code, id) {
    const name = Object.entries(WATCHED).find(([file]) => id.endsWith(file))?.[1], head = `export function ${name}(`;
    if (!name) return null;
    if (!code.includes(head)) throw new Error(`${id} has no ${name}`);
    return code.replace(head, `export function ${name}(...given: any[]): any { const t = performance.now(), out = (${name}Itself as any)(...given), times = (globalThis as any).benchTimes; if (times) times.${name} = (times.${name} ?? 0) + performance.now() - t; return out; }\nfunction ${name}Itself(`);
  },
};
const out = mkdtempSync(join(tmpdir(), 'bench-')), entry = join(root, 'sandbox/bench.ts');
await build({ root, configFile: false, logLevel: 'warn', publicDir: false, plugins: [watch], build: { outDir: out, emptyOutDir: false, target: 'es2023', lib: { entry, formats: ['es'], fileName: () => 'bench.js' } } });
const bundle = join(out, 'bench.js'), script = readFileSync(bundle, 'utf8');

/** Each home gets a new thread, so its first run is as cold as a visitor's. */
const inNode = (id) => new Promise((done, fail) => {
  const worker = new Worker(`import(${JSON.stringify(pathToFileURL(bundle).href)}).then(({ bench }) => { const { parentPort, workerData: [id, text, runs] } = require('node:worker_threads'); parentPort.postMessage(bench(id, text, runs)); })`, { eval: true, workerData: [id, textOf(id), Number(runs)] });
  worker.once('message', (result) => { done(result); void worker.terminate(); }); worker.once('error', fail);
});
const browser = await chromium.launch({ channel: 'chromium' });
const page = await browser.newPage();
await page.route('http://bench.test/**', (route) => route.fulfill(route.request().url().endsWith('.js') ? { contentType: 'text/javascript', body: script } : { contentType: 'text/html', body: '<!doctype html>' }));
await page.goto('http://bench.test/');
const inChromium = (id) => page.evaluate(([id, text, runs]) => new Promise((done, fail) => {
  const code = `import { bench } from 'http://bench.test/bench.js'; onmessage = ({ data }) => postMessage(bench(...data)); postMessage('ready');`, worker = new Worker(URL.createObjectURL(new Blob([code], { type: 'text/javascript' })), { type: 'module' });
  worker.onmessage = ({ data }) => { if (data === 'ready') worker.postMessage([id, text, runs]); else { done(data); worker.terminate(); } };
  worker.onerror = (e) => fail(new Error(e.message));
}), [id, textOf(id), Number(runs)]);

const results = {};
try {
  for (const [name, run] of [['Node', inNode], ['Chromium', inChromium]]) {
    results[name] = {};
    for (const id of homes) results[name][id] = await run(id).catch((e) => ({ error: String(e.message ?? e).slice(0, 200) }));
    const parts = [...new Set(Object.values(results[name]).flatMap((r) => Object.keys(r.cold ?? {})))];
    console.log(`\n${name}, ${availableParallelism()} threads: milliseconds, first run / median of ${runs}`);
    console.table(Object.fromEntries(Object.entries(results[name]).map(([id, r]) => [id, r.error ? { error: r.error } : { ...r.size, ...Object.fromEntries(parts.map((p) => [p, r.cold[p] === undefined ? '' : `${r.cold[p].toFixed(1)} / ${r.warm[p].toFixed(1)}`])) }])));
  }
} finally { await browser.close(); }
writeFileSync(join(out, 'results.json'), JSON.stringify(results, null, 1));
console.log(join(out, 'results.json'));
