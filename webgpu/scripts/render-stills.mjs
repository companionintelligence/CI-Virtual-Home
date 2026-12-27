// Renders the pictures scripts/stills.json describes into public/renders: node scripts/render-stills.mjs [id]... [--only=wide,tall,inside,above,apart] [--pages=4] [--live] [--compare | --propose]
// They are <id>-wide, -tall and -inside; from above <id>-closed and -dollhouse, one camera; and for some homes <id>-apart-closed, -apart-dollhouse and -apart-floors, another
// one, with room for the lifted floors, and those in every light: <id>-apart-<state>-<light>. public/renders/index.json names them, and says where in the pictures from above
// the closed home is (`box`: left, top, right, lower end; `shape`: the outline by which its roof can be cut out, see `Shape` in src/scene/framing.ts) and where the rooms and
// the Companion Core of the opened one are that can be seen, all from 0 to 1.
// --compare leaves them alone, renders beside them and says which pictures moved and how far, with a sheet of those that moved most: before, after, difference.
// --live works the light out while drawing, though it may have been computed beforehand.
// --propose shows the best cameras the plan has for each of these pictures on a sheet, with their lines for scripts/stills.json.
// Every picture gets a page of its own from one bundle of the sources, so it depends on nothing but the tree. GPU_SLOTS names a folder of lock files by which
// programs on this machine take turns with the GPU: one is held for every picture in the making. Meanwhile test/framing.test.ts looks through the cameras: a tree
// may have been planted before one of them since it was chosen. Needs ffmpeg with libwebp.
import './help.mjs';
import { spawn, spawnSync } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { setTimeout as pause } from 'node:timers/promises';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import { build, loadConfigFromFile } from 'vite';

const { positionals: ids, values: { only, pages, live, compare, propose } } = parseArgs({ allowPositionals: true, options: { only: { type: 'string', default: 'wide,tall,inside,above,apart' }, pages: { type: 'string', default: '4' }, live: { type: 'boolean', default: false }, compare: { type: 'boolean', default: false }, propose: { type: 'boolean', default: false } } });
const app = resolve(import.meta.dirname, '..'), renders = join(app, 'public/renders'), work = mkdtempSync(join(tmpdir(), 'stills-')), bundle = join(work, 'page'), out = compare ? join(work, 'renders') : renders;
process.on('exit', () => rmSync(compare || propose ? bundle : work, { recursive: true, force: true }));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => process.exit(1));
/** Bytes a picture may weigh. */
const HEAVIEST = 180 * 1024;
/** The same for an upright one, which phones load before anything else of a home. */
const HEAVIEST_TALL = 110 * 1024;
/** Pixels along the side of the tiles two pictures are compared by, and pictures on the sheet. */
const TILE = 50, SHOWN = 8;
/** Levels a tile may be off though nothing moved: the GPU repeats itself but for some ten pixels a picture, and WebP spreads those. */
const NOISE = 4;
/** Between which a picture is on average, how bright its whites are at least, both from 0 to 1, and the share of it that may be burnt out. One outside them is named at the end: `ev` in scripts/stills.json is there to lift or lower it. */
const MEAN = [0.36, 0.74], WHITE = 0.74, BURNT = 0.05;
/** Stops the picture of a room may be off the light meter to be as bright as scripts/stills.json asks. One further off is named at the end too: whoever stands there sees the room that much darker or brighter. */
const ASTRAY = 1;
/** Cameras to propose. */
const OFFERS = 12;

const stills = JSON.parse(readFileSync(join(app, 'scripts/stills.json'), 'utf8'));
// A new design has no cameras yet: they are proposed from its plan.
if (propose) for (const id of ids) if (['public/homes', 'src/scene/homes'].some((dir, n) => existsSync(join(app, dir, `${id}.${n ? 'ts' : 'json'}`)))) stills[id] ??= {};
const unknown = ids.filter((id) => !stills[id]);
if (unknown.length > 0) throw new Error(`No stills are chosen for ${unknown.join(', ')}`);
/** What is taken of a home from above, and the lights some are taken in besides their own: the presets of src/scene/SkyAndLightingSystem.ts. */
const STATES = { above: ['closed', 'dollhouse'], apart: ['closed', 'dollhouse', 'floors'] }, LIGHTS = ['overcast-morning', 'bright-midday', 'golden-hour', 'blue-hour'];
const jobs = Object.keys(stills).filter((id) => ids.length === 0 || ids.includes(id)).flatMap((id) => only.split(',').filter((view) => propose || stills[id][view]).flatMap((view) => [{ id, view }, ...(!propose && stills[id][view].lights ? LIGHTS.map((light) => ({ id, view, light })) : [])]));
/** What a picture is called: those with a camera of their own by their view, those from above by the state of the home. */
const nameOf = ({ id, view, light }, state) => `${id}-${view === 'above' || view === state ? state : `${view}-${state}`}${light ? `-${light}` : ''}.webp`;

/** Runs ffmpeg and returns what it writes to its output. */
const ffmpeg = (args, input) => new Promise((done, fail) => {
  const child = spawn('ffmpeg', ['-y', '-loglevel', 'error', ...args]), chunks = [], complaints = [];
  child.stdout.on('data', (c) => chunks.push(c));
  child.stderr.on('data', (c) => complaints.push(c));
  child.on('error', fail);
  child.on('close', (code) => (code === 0 ? done(Buffer.concat(chunks)) : fail(new Error(`ffmpeg: ${Buffer.concat(complaints)}`))));
  child.stdin.on('error', () => {});
  child.stdin.end(input);
});

/** Waits for a free GPU slot and returns what gives it back. */
async function turn() {
  if (!process.env.GPU_SLOTS) return () => {};
  for (;;) {
    for (const file of readdirSync(process.env.GPU_SLOTS)) {
      const child = spawn('flock', ['-n', join(process.env.GPU_SLOTS, file), '-c', 'echo held; cat'], { stdio: ['pipe', 'pipe', 'inherit'] });
      if (await new Promise((done, fail) => { child.stdout.once('data', () => done(true)); child.once('close', () => done(false)); child.once('error', fail); })) return () => child.stdin.end();
    }
    await pause(1000);
  }
}

/** The page and the public files on one origin. */
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.wasm': 'application/wasm' };
const server = createServer((request, response) => {
  const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname), file = [bundle, join(app, 'public')].map((root) => join(root, path)).find((f) => existsSync(f) && statSync(f).isFile());
  if (!file) return response.writeHead(404).end();
  response.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(response);
});

/** Opens the page of a picture and returns what `read` finds there, with the errors and warnings of the page. */
async function visit(browser, { id, view, light }, read) {
  const page = await browser.newPage(), problems = new Set();
  try {
    const broken = new Promise((_, fail) => page.on('pageerror', (e) => fail(e)));
    broken.catch(() => {});
    page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') problems.add(m.text().slice(0, 1500)); });
    await page.goto(`http://localhost:${server.address().port}/sandbox/stills.html?place=${id}&still=${view}${light ? `&light=${light}` : ''}${live ? '&live' : ''}${propose ? `&propose=${OFFERS}` : ''}`);
    await Promise.race([broken, page.waitForFunction(() => window.ready, null, { timeout: 300_000 })]);
    return { ...await page.evaluate(read), problems: [...problems] };
  } catch (e) { throw new Error([e.stack ?? e, ...problems].join('\n').slice(0, 3000)); } finally { await page.close(); }
}

/** The cameras that something stands before, or that show no home or room any more. */
function blocked() {
  const places = [...new Set(jobs.map(({ id }) => id))].join('|'), file = join(work, 'cameras.json');
  const child = spawn(process.execPath, [join(app, 'node_modules/vitest/vitest.mjs'), 'run', 'test/framing.test.ts', '--reporter=json', `--outputFile=${file}`, '-t', `^shows (${places}) from `], { cwd: app, stdio: 'ignore' });
  return new Promise((done, fail) => {
    child.on('error', fail);
    child.on('close', () => done(!existsSync(file) ? ['test/framing.test.ts did not run'] : JSON.parse(readFileSync(file, 'utf8')).testResults.flatMap(({ message, assertionResults: all }) => (all.length === 0 ? [message] : all.filter(({ status }) => status === 'failed').map(({ title, failureMessages }) => `${title.split(' ')[1]}: ${failureMessages[0].split('\n')[0]}`)))));
  });
}

/** Lays the cameras a plan offers for a picture out on a sheet and prints them in the same order. */
async function present({ id, view }, offers) {
  if (offers.length === 0) return console.log(`${id} ${view}: no camera shows enough of it`);
  const name = join(work, `${id}-${view}`);
  const all = offers.flatMap(({ pictures }) => pictures), across = offers[0].pictures.length === 2 ? 4 : 3;
  all.forEach((picture, i) => writeFileSync(`${name}-${i}.png`, Buffer.from(picture, 'base64')));
  await ffmpeg(['-i', `${name}-%d.png`, '-vf', `tile=${across}x${Math.ceil(all.length / across)}:padding=6`, '-frames:v', '1', `${name}.png`]);
  console.log([`${id} ${view}, by rows, on ${name}.png`, ...offers.map(({ still, room, score, core }) => `${JSON.stringify(still)}  ${[room ?? 'outside', score.toFixed(1), ...core.map((state) => `Core in ${state}`)].join(', ')}`)].join('\n  '));
}

/** Writes the pictures from one camera as WebP, as good as their weight allows, but all alike, so that they stay the same where they show the same. */
async function encode(pictures, most) {
  for (let quality = 88; ; quality -= 5) {
    await Promise.all(pictures.map(({ png, file }) => ffmpeg(['-f', 'image2pipe', '-c:v', 'png', '-i', '-', '-c:v', 'libwebp', '-preset', 'photo', '-quality', String(quality), '-compression_level', '6', file], png)));
    const sizes = pictures.map(({ file }) => statSync(file).size);
    if (Math.max(...sizes) <= most || quality < 50) return { quality, sizes };
  }
}

/** How bright a picture is on the screen, from 0 to 1: on average, its whites, which one pixel in a hundred is above, and the share of it that shows nothing but white. */
async function brightness(png) {
  const levels = (await ffmpeg(['-f', 'image2pipe', '-c:v', 'png', '-i', '-', '-vf', 'format=gray', '-f', 'rawvideo', '-'], png)).sort(), burnt = levels.findIndex((v) => v >= 250);
  return { mean: levels.reduce((sum, v) => sum + v, 0) / levels.length / 255, white: levels[Math.floor(levels.length * 0.99)] / 255, burnt: burnt < 0 ? 0 : 1 - burnt / levels.length };
}

/** How far two pictures are apart in levels of 255: over all, and in the tile that moved most. */
async function distance(before, after) {
  const [a, b] = await Promise.all([before, after].map((file) => ffmpeg(['-i', file, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']))), width = after.includes('-tall.') ? 900 : 1600, tiles = new Map();
  if (a.length !== b.length) return { mean: 255, worst: 255 };
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    const off = Math.abs(a[i] - b[i]);
    if (off === 0) continue;
    const pixel = Math.floor(i / 3), tile = Math.floor(pixel / width / TILE) * width + Math.floor(pixel % width / TILE);
    tiles.set(tile, (tiles.get(tile) ?? 0) + off);
    sum += off;
  }
  return { mean: sum / a.length, worst: Math.max(0, ...tiles.values()) / (TILE * TILE * 3) };
}

/** A row for each picture: as it was, as it is, and the difference six times as strong. */
async function sheet(moved, file) {
  const rows = moved.map(({ view }, i) => {
    const size = `scale=${view === 'tall' ? 226 : view === 'above' || view === 'apart' ? 480 : 534}:300,format=gbrp,split`;
    return `[${2 * i}]${size}[b${i}][c${i}];[${2 * i + 1}]${size}[a${i}][d${i}];[c${i}][d${i}]blend=all_mode=difference,lutrgb=r=val*6:g=val*6:b=val*6[e${i}];[b${i}][a${i}][e${i}]hstack=3,pad=1602:300[r${i}]`;
  });
  await ffmpeg([...moved.flatMap(({ name }) => ['-i', join(renders, name), '-i', join(out, name)]), '-filter_complex', `${rows.join(';')};${moved.map((_, i) => `[r${i}]`).join('')}${moved.length > 1 ? `vstack=inputs=${moved.length}` : 'null'}`, '-frames:v', '1', file]);
}

/** Names every picture there is. What was not taken now keeps its place; `facts` say where things are in the pictures from above that were. */
function list(facts) {
  const file = join(renders, 'index.json'), before = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')).homes : {}, there = (name) => (existsSync(join(renders, name)) ? name : undefined);
  const every = (pairs) => (pairs.every(([, value]) => value) ? Object.fromEntries(pairs) : undefined), taken = (job) => every(STATES[job.view].map((state) => [state, there(nameOf(job, state))]));
  const homes = Object.entries(stills).map(([id, own]) => [id, Object.entries(own).map(([view, { lights }]) => {
    if (!STATES[view]) return [view, there(nameOf({ id, view }, view))];
    const pictures = taken({ id, view }), { box, shape, rooms, core } = facts.get(`${id} ${view}`) ?? before[id]?.[view] ?? {};
    return [view, pictures && { ...pictures, box, shape, rooms, core, lights: lights && every(LIGHTS.map((light) => [light, taken({ id, view, light })])) }];
  }).filter(([, value]) => value)]).filter(([, views]) => views.length > 0);
  writeFileSync(file, `{ "version": 1, "homes": {\n${homes.map(([id, views]) => ` ${JSON.stringify(id)}: ${JSON.stringify(Object.fromEntries(views))}`).join(',\n')}\n} }\n`);
}

const started = performance.now(), seeing = propose ? [] : blocked(), failed = [], done = [], moved = [], unlit = [], astray = [], facts = new Map(), since = (t) => `${((performance.now() - t) / 1000).toFixed(1)} s`;
if (!propose) mkdirSync(out, { recursive: true });
try {
  const { config } = await loadConfigFromFile({ command: 'build', mode: 'production' }, join(app, 'vite.config.ts'), app, 'error');
  await build({ root: app, base: '/', configFile: false, publicDir: false, logLevel: 'warn', resolve: config.resolve, build: { ...config.build, minify: false, outDir: bundle, emptyOutDir: true, rollupOptions: { input: join(app, 'sandbox/stills.html') } } });
  await new Promise((done) => { server.listen(0, 'localhost', done); });
  const queue = [...jobs];
  await Promise.all(Array.from({ length: Math.min(Number(pages), jobs.length) }, async () => {
    const browser = await chromium.launch({ channel: 'chromium', args: ['--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-angle=vulkan', '--ignore-gpu-blocklist'] });
    for (let job = queue.shift(); job; job = queue.shift()) {
      const release = await turn(), t = performance.now();
      try {
        const { ready: { light, stops, outline }, pictures, places, offers, problems } = await visit(browser, job, () => ({ ready: window.ready, pictures: window.pictures, places: window.places, offers: window.offers })).finally(release);
        if (propose) { await present(job, offers); continue; }
        if (outline && !job.light) {
          const by = (what) => (job.view === 'above' ? places.dollhouse[what] : Object.fromEntries(Object.entries(places).map(([state, own]) => [state, own[what]])));
          facts.set(`${job.id} ${job.view}`, { ...outline, rooms: by('rooms'), core: by('core') });
        }
        const lines = [`${job.id} ${job.view}${job.light ? ` in ${job.light}` : ''}, light ${light}, ${stops > 0 ? '+' : ''}${stops.toFixed(1)} stops, ${since(t)}`, ...problems];
        const names = Object.keys(pictures).map((state) => nameOf(job, state)), pngs = Object.values(pictures).map((picture) => Buffer.from(picture, 'base64')), { quality, sizes } = await encode(pngs.map((png, i) => ({ png, file: join(out, names[i]) })), job.view === 'tall' ? HEAVIEST_TALL : HEAVIEST);
        if (stills[job.id][job.view].bright !== undefined && Math.abs(stops) > ASTRAY) astray.push(`${names[0]}  ${stops > 0 ? '+' : ''}${stops.toFixed(1)} stops`);
        for (const [i, name] of names.entries()) {
          const file = join(out, name), before = join(renders, name), { mean, white, burnt } = await brightness(pngs[i]), lit = `white ${white.toFixed(2)}, mean ${mean.toFixed(2)}, ${(100 * burnt).toFixed(1)} percent burnt`;
          lines.push(`${name}  ${Math.round(sizes[i] / 1024)} KB at quality ${quality}, ${lit}`);
          if (!job.light && (mean < MEAN[0] || mean > MEAN[1] || white < WHITE || burnt > BURNT)) unlit.push(`${name}  ${lit}`);
          done.push(name);
          if (compare && !(existsSync(before) && readFileSync(before).equals(readFileSync(file)))) moved.push({ ...job, name, ...(existsSync(before) ? await distance(before, file) : { mean: NaN, worst: NaN }) });
        }
        console.log(lines.join('\n  '));
      } catch (e) { failed.push(job); console.error(`${job.id} ${job.view} ${job.light ?? ''}  FAILED\n${e.stack ?? e}`); }
    }
    await browser.close();
  }));
} finally { server.close(); }

if (compare) {
  const known = moved.filter(({ worst }) => worst >= NOISE).sort((a, b) => b.worst - a.worst), fresh = moved.filter(({ worst }) => Number.isNaN(worst)), near = moved.length - known.length - fresh.length;
  console.log(`\n${done.length - moved.length} pictures are the same to the byte, ${near} within ${NOISE} levels in every tile, ${known.length} moved, ${fresh.length} are new.`);
  if (known.length > 0) {
    console.log(`Levels of 255, on average and in the tile of ${TILE} pixels that moved most:`);
    for (const { name, mean, worst } of known) console.log(`${mean.toFixed(2).padStart(7)} ${worst.toFixed(1).padStart(6)}  ${name}`);
    await sheet(known.slice(0, SHOWN), join(work, 'moved.png'));
    console.log(`Up to ${SHOWN} of them, before, after and the difference: ${join(work, 'moved.png')}`);
  }
  console.log(`The new pictures are in ${out}`);
} else if (done.length > 0) {
  list(facts);
  spawnSync(process.execPath, [join(app, 'site/scripts/pictures.mjs')], { stdio: 'inherit' });
}
if (unlit.length > 0) console.log(`Dark or pale:\n  ${unlit.join('\n  ')}`);
if (astray.length > 0) console.log(`Far from what the light meter says:\n  ${astray.join('\n  ')}`);
const blind = await seeing;
if (blind.length > 0) console.error(`Cameras to choose again:\n  ${blind.join('\n  ')}`);
console.log(`${propose ? `${jobs.length - failed.length} of ${jobs.length} sheets` : `${done.length} pictures`}${failed.length > 0 ? `, ${failed.length} cameras failed` : ''} in ${since(started)}`);
process.exit(failed.length + blind.length > 0 ? 1 : 0);
