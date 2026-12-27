// Shows a home from everywhere, for whoever designs or judges it: node scripts/look.mjs <id>... [--sets=outside,floors,rooms] [--out=<folder>] [--pages=2] [--live] [--hour=14] [--month=6] [--only=<room id>,...] [--each]
// Writes <id>-outside.jpg (from the street and the garden at eye level, and from the air), <id>-floors.jpg (every storey the household lives on from straight above, with the names and
// sizes of its rooms) and <id>-rooms.jpg (every room as a visitor lands in it). --each keeps the single pictures as well. --live works the light out while drawing: the light in
// public/light only fits the home it was baked for. After a change to a home's file run scripts/build-homes.mjs first, and pnpm aim:rooms for the places to stand. In place of an id it takes
// the file of a draft as well, a house file or a module that exports one (alone or as the `spec` of an office): node scripts/look.mjs drafts/mill.ts. Needs ffmpeg and a graphics card.
// --from="x,z,high>x,z,high[>lens];..." (east, south, and the height last) takes views of your own instead, from an eye to a point, into <id>-<name>.jpg (--name=from); with --storey=1 as an opened
// house, --mode=dollhouse, --month=1 with the sun of January, --ev=0.5 brighter, --weather=<a preset of the sky>, --tier=0 as a phone draws it (2 by itself). A height is counted from the level 0 of the plan (the floor of the ground floor); with a g after it (1.6g) from the ground at that point, as it takes on a slope.
import './help.mjs';
import { spawn } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import { build, createServer as createVite, loadConfigFromFile } from 'vite';
import { loadDesign } from './load-design.mjs';

const { positionals: asked, values: { from: views, name: called, ev, weather, mode, storey: which, sets = views ? '' : 'outside,floors,rooms', out, pages, live, hour, month, only, each, tier } } = parseArgs({ allowPositionals: true, options: { tier: { type: 'string' }, from: { type: 'string', default: '' }, name: { type: 'string', default: 'from' }, ev: { type: 'string', default: '0' }, month: { type: 'string', default: '' }, weather: { type: 'string', default: 'bright-midday' }, mode: { type: 'string' }, storey: { type: 'string' }, sets: { type: 'string' }, out: { type: 'string', default: 'look' }, pages: { type: 'string', default: '2' }, live: { type: 'boolean', default: false }, hour: { type: 'string', default: '14' }, only: { type: 'string' }, each: { type: 'boolean', default: false } } });
if (asked.length === 0) throw new Error('Which home? node scripts/look.mjs <id>...');
const app = resolve(import.meta.dirname, '..'), work = mkdtempSync(join(tmpdir(), 'look-')), bundle = join(work, 'page'), landings = JSON.parse(readFileSync(join(app, 'scripts/landings.json'), 'utf8'));
process.on('exit', () => rmSync(work, { recursive: true, force: true }));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => process.exit(1));
mkdirSync(out, { recursive: true });

/** House files that are not among the site's homes, by their id. */
const drafts = new Map(), files = asked.filter((a) => /\.(json|ts|mjs)$/.test(a));
if (files.length > 0) {
  const vite = await createVite({ root: app, configFile: false, cacheDir: join(work, 'vite'), logLevel: 'silent', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true } });
  for (const file of files) {
    const found = file.endsWith('.json') ? [JSON.parse(readFileSync(file, 'utf8'))] : Object.values(await loadDesign(vite, resolve(file))).map((v) => v?.spec ?? v).filter((v) => Array.isArray(v?.levels));
    if (found.length === 0) throw new Error(`${file} holds no home`);
    for (const spec of found) drafts.set(spec.id, spec);
  }
  await vite.close();
}
const ids = [...asked.filter((a) => !files.includes(a)), ...drafts.keys()];

const ffmpeg = (args) => new Promise((done, fail) => {
  const child = spawn('ffmpeg', ['-y', '-loglevel', 'error', ...args]), complaints = [];
  child.stderr.on('data', (c) => complaints.push(c));
  child.on('error', fail);
  child.on('close', (code) => (code === 0 ? done() : fail(new Error(`ffmpeg: ${Buffer.concat(complaints)}`))));
});
const plain = (text) => text.replace(/[\\:'%,;[\]]/g, (c) => (c === "'" ? '\u2019' : `\\${c}`));
const words = (text, x, y, size, box = 0.62) => `drawtext=text='${plain(text)}':x=${x}:y=${y}:fontsize=${size}:fontcolor=white:box=1:boxcolor=black@${box}:boxborderw=3`;

/** Lays pictures of one size out on a sheet, each with its words. */
async function sheet(file, pictures, across, width, height) {
  const inputs = [], steps = [];
  pictures.forEach(({ png, notes }, i) => {
    const single = join(work, `${file}-${i}.png`);
    writeFileSync(single, Buffer.from(png, 'base64'));
    if (each) writeFileSync(join(out, `${file}-${i}.png`), Buffer.from(png, 'base64'));
    inputs.push('-i', single);
    steps.push(`[${i}:v]scale=${width}:${height},setsar=1${notes.map((n) => `,${n}`).join('')}[p${i}]`);
  });
  const rows = Math.ceil(pictures.length / across), lay = pictures.map((_, i) => `${(i % across) * (width + 6)}_${Math.floor(i / across) * (height + 6)}`).join('|');
  await ffmpeg([...inputs, '-filter_complex', `${steps.join(';')}${pictures.length > 1 ? `;${pictures.map((_, i) => `[p${i}]`).join('')}xstack=inputs=${pictures.length}:layout=${lay}:fill=black` : ''}${pictures.length > 1 ? '' : ';[p0]null'}`, '-frames:v', '1', '-q:v', '3', join(out, `${file}.jpg`)]);
  console.log(join(out, `${file}.jpg`), `${pictures.length} pictures, ${rows} rows`);
}

/** A draft, or the file of a home of the site: also in one that has no places to stand yet, nobody is put where the roof comes down lower than their eyes and shows its inside. */
const specOf = (id) => { const file = join(app, 'public/homes', `${id}.json`); return drafts.get(id) ?? (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null); };

/** Runs in the page: what there is to look at. */
const survey = () => {
  const { plan, lab } = window, land = lab.generator, { ground } = plan;
  return { bounds: plan.bounds, storeys: plan.storeys.map(({ name, empty, levels }) => ({ name, empty: !!empty, levels })), rooms: plan.rooms.map(({ id, name, indoor, whose, level, box }) => ({ id, name, indoor, whose, level, box, things: plan.items.filter((i) => i.zone === id).map((i) => [i.at[0], i.at[2], Math.max(i.size[0], i.size[2]) / 2, i.at[1] + i.size[1] - box.min[1], i.at[1] - box.min[1]]) })), street: ground.street ?? null, plot: ground.kind === 'lot' ? [ground.w, ground.d] : null, built: !!land };
};
const yawTo = (dx, dz) => Math.atan2(-dx, -dz) * 180 / Math.PI;
const FRONT = { S: 0, E: 90, N: 180, W: 270 };

async function look(browser, id) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), problems = new Set();
  try {
    page.on('console', (m) => { if (m.type() === 'error') problems.add(m.text().slice(0, 600)); });
    const broken = new Promise((_, fail) => page.on('pageerror', (e) => fail(e)));
    broken.catch(() => {});
    await page.goto(`http://localhost:${server.address().port}/sandbox/stills.html?place=${id}&still=none&round=24${drafts.has(id) ? '&draft' : ''}${live || month || drafts.has(id) ? '&live' : ''}${month && `&month=${month}`}${tier ? `&tier=${tier}` : ''}`);
    await Promise.race([broken, page.waitForFunction(() => window.ready, null, { timeout: 300_000 })]);
    const { bounds: { min, max }, storeys, rooms, street, plot } = await page.evaluate(survey), light = { weather, hour: Number(hour) };
    const take = (still, w, h, frames = 8) => page.evaluate(([s, width, height, n]) => window.take(s, width, height, n), [{ rise: 0, ...light, ...still }, w, h, frames]);
    const inner = [min[0] + 4, min[2] + 4, max[0] - 4, max[2] - 4], cx = (inner[0] + inner[2]) / 2, cz = (inner[1] + inner[3]) / 2, size = Math.hypot(inner[2] - inner[0], inner[3] - inner[1]), tall = max[1] - 4;
    if (views) {
      const pictures = [], heightOf = (h, x, z) => (h.endsWith('g') ? page.evaluate(([px, pz]) => window.lab.generator.current?.ground(px, pz) ?? 0, [x, z]).then((y) => y + parseFloat(h)) : Number(h));
      await take({ eye: [cx, tall + 10, cz + size * 2], yaw: 0, pitch: 20, lens: 35 }, 320, 200, 1);
      for (const one of views.split(';').filter(Boolean)) {
        const [e, t, lens = '24'] = one.split('>'), [[x, z, y], [u, w, v]] = await Promise.all([e, t].map(async (point) => { const [px, pz, h = '1.6g'] = point.split(','); return [Number(px), Number(pz), await heightOf(h, Number(px), Number(pz))]; })), still = { eye: [x, y, z], yaw: yawTo(u - x, w - z), pitch: Math.atan2(y - v, Math.hypot(u - x, w - z)) * 180 / Math.PI, lens: Number(lens), ev: Number(ev), ...(which && { storey: Number(which) }) };
        pictures.push({ png: mode ? await page.evaluate(async ([s, m]) => (await window.states(s, 960, 600, [m], 6)).pictures[m], [{ rise: 0, ...light, ...still }, mode]) : await take(still, 960, 600), notes: [words(one.replaceAll('>', ' to '), 6, 6, 14)] });
      }
      const n = pictures.length;
      await sheet(`${id}-${called}`, pictures, n < 3 ? n : n === 4 ? 2 : 3, n > 2 ? 738 : 960, n > 2 ? 461 : 600);
    }
    if (sets.includes('outside')) {
      const pictures = [], front = FRONT[street ?? 'S'];
      // Whoever looks from the street walks around a parked car.
      const parked = (drafts.get(id)?.site ?? []).filter((i) => i.type === 'driveway' && i.at), inCar = (x, z) => parked.some((i) => Math.abs(x - i.at[0]) < (i.w ?? 3) / 2 + 2 && Math.abs(z - i.at[1]) < (i.d ?? 6) / 2 + 2);
      const from = async (name, asked, distance, high, pitch, lens) => {
        let bearing = asked;
        for (let k = 0; k < 6 && pitch === null && inCar(cx + Math.sin((front + bearing) * Math.PI / 180) * distance, cz + Math.cos((front + bearing) * Math.PI / 180) * distance); k++) bearing -= Math.sign(asked) * 5;
        const a = (front + bearing) * Math.PI / 180, garden = Math.abs(bearing) > 90 && pitch === null && plot, hold = (v, half) => (garden ? Math.min(half - 0.8, Math.max(0.8 - half, v)) : v), x = hold(cx + Math.sin(a) * distance, plot?.[0] / 2), z = hold(cz + Math.cos(a) * distance, plot?.[1] / 2), low = await page.evaluate(([px, pz]) => window.lab.generator.current?.ground(px, pz) ?? 0, [x, z]).catch(() => 0);
        const y = low + high, still = { eye: [x, y, z], yaw: yawTo(cx - x, cz - z), lens, ...(pitch === null ? { rise: 0.3 } : { pitch }) };
        pictures.push({ png: await take(still, 960, 600), notes: [words(`${id}\\: ${name}`, 8, 8, 20)] });
      };
      // The first picture builds the home; only then its ground is known.
      await take({ eye: [cx, tall + 10, cz + size * 2], yaw: 0, pitch: 20, lens: 35 }, 320, 200, 1);
      const near = Math.max(size * 0.62 + 9, size / 2 + tall * 1.25), far = size * 1.25 + 16;
      await from('street, left', -38, near, 1.7, null, 24); await from('street, right', 38, near, 1.7, null, 24); await from('from the air, street', -28, far, far * 0.52 + tall * 0.4, 25, 35);
      await from('garden, left', 142, near, 1.7, null, 24); await from('garden, right', -142, near, 1.7, null, 24); await from('from the air, garden', 152, far, far * 0.52 + tall * 0.4, 25, 35);
      await sheet(`${id}-outside`, pictures, 3, 720, 450);
    }
    if (sets.includes('floors')) {
      const pictures = [], lens = 170, w = 1120, h = 800, need = Math.max((inner[2] - inner[0] + 6) / (w / h), inner[3] - inner[1] + 6) / 2;
      for (const [i, storey] of storeys.entries()) {
        if (storey.empty && !drafts.has(id)) continue;
        const own = rooms.filter((r) => storey.levels.includes(r.level)), top = Math.max(0, ...own.filter((r) => r.indoor).map((r) => r.box.max[1])), y = top + need / (0.5 * 24 / lens), still = { eye: [cx, y, cz + y * Math.tan(0.4 * Math.PI / 180)], yaw: 0, pitch: 89.6, lens, storey: i, ev: 0.6 };
        const { png, spots } = await page.evaluate(async ([s, width, height, list]) => {
          const { pictures: p } = await window.states(s, width, height, ['dollhouse'], 4), at = window.projector(s, width / height);
          return { png: p.dollhouse, spots: list.map(({ box: { min: a, max: b } }) => at([(a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2])) };
        }, [{ rise: 0, ...light, ...still }, w, h, own]);
        // Names of small rooms beside each other go below one another instead of over each other.
        const taken = [], free = (x, y, half) => { while (taken.some((t) => Math.abs(t.x - x) < t.half + half && Math.abs(t.y - y) < 20)) y += 21; taken.push({ x, y, half }); return y; };
        const notes = own.flatMap((r, k) => {
          const { min: a, max: b } = r.box, [u, v] = spots[k], dx = b[0] - a[0], dz = b[2] - a[2];
          return r.indoor && u > 0 && u < 1 && v > 0 && v < 1 ? [words(`${r.name} ${dx.toFixed(1)}x${dz.toFixed(1)}`, `${Math.round(u * w)}-text_w/2`, free(Math.round(u * w), Math.round(v * h) - 8, (r.name.length + 8) * (dx * dz < 7 ? 3.2 : 4)), dx * dz < 7 ? 12 : 15, 0.5)] : [];
        });
        pictures.push({ png, notes: [words(`${id}\\: ${storey.name || `storey ${i}`} (north is up${street ? `, street ${street}` : ''}${plot ? `, lot ${plot.join('x')} m` : ''})`, 8, 8, 20), ...notes] });
      }
      await sheet(`${id}-floors`, pictures, Math.min(2, pictures.length), w, h);
    }
    if (sets.includes('rooms')) {
      const pictures = [], wanted = only?.split(',');
      for (const r of rooms) {
        if (!r.indoor || r.whose || (wanted && !wanted.includes(r.id)) || (storeys.find((s) => s.levels.includes(r.level))?.empty && !drafts.has(id))) continue;
        const { min: a, max: b } = r.box, spot = drafts.has(id) ? null : landings[id]?.[r.id]?.[0], level = specOf(id)?.levels.find((l) => r.id.startsWith(`${l.id}.`)), wide = b[0] - a[0], deep = b[2] - a[2];
        // A draft, or a home just adopted, has no places to stand yet: its rooms are seen from the two corners that show most of what is in them, from further in where the roof slopes, and a small one from the best corner alone.
        const in_ = level?.knee === undefined ? 0.4 : Math.max(0.5, Math.min(wide, deep) * 0.3), mx = Math.min(in_, wide / 2), mz = Math.min(in_, deep / 2), corners = [[a[0] + mx, b[2] - mz], [b[0] - mx, a[2] + mz], [a[0] + mx, a[2] + mz], [b[0] - mx, b[2] - mz]].map(([x, z]) => {
          const ahead = Math.atan2((a[2] + b[2]) / 2 - z, (a[0] + b[0]) / 2 - x), worth = r.things.reduce((n, [tx, tz, half, high, foot]) => { const far = Math.hypot(tx - x, tz - z), off = Math.abs(Math.atan2(Math.sin(Math.atan2(tz - z, tx - x) - ahead), Math.cos(Math.atan2(tz - z, tx - x) - ahead))); return n + (far < half + 0.3 && high > 1.2 && foot < 1.9 ? -50 : off < 0.75 && far > 0.8 ? 1 : 0); }, 0);
          return [x, z, worth];
        }).sort((p, q) => q[2] - p[2]);
        for (const [x, z] of spot ? [spot] : corners.slice(0, wide * deep > 7 ? 2 : 1)) {
          const eye = [x, a[1] + (level?.knee !== undefined && Math.min(wide, deep) < 1.7 ? Math.min(1.55, level.knee + 0.15) : 1.55), spot ? spot[1] : z], still = { eye, yaw: spot ? spot[2] * 180 / Math.PI : yawTo((a[0] + b[0]) / 2 - eye[0], (a[2] + b[2]) / 2 - eye[2]), lens: 19, rise: -0.2, ev: 0.35 };
          pictures.push({ png: await take(still, 720, 450, 6), notes: [words(`${r.id} ${r.name} ${wide.toFixed(1)}x${deep.toFixed(1)} m`, 6, 6, 17)] });
        }
      }
      if (pictures.length > 0) await sheet(`${id}-rooms`, pictures, Math.min(4, pictures.length), 560, 350);
    }
  } finally {
    for (const p of [...problems].slice(0, 5)) console.log(`  ${id}: ${p}`);
    await page.close();
  }
}

const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.wasm': 'application/wasm' };
const server = createServer((request, response) => {
  const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname), draft = drafts.get(/^\/homes\/(.+)\.json$/.exec(path)?.[1]);
  if (draft) return response.writeHead(200, { 'content-type': types['.json'] }).end(JSON.stringify(draft));
  const file = [bundle, join(app, 'public')].map((root) => join(root, path)).find((f) => existsSync(f) && statSync(f).isFile());
  if (!file) return response.writeHead(404).end();
  response.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(response);
});
let failed = 0;
try {
  const { config } = await loadConfigFromFile({ command: 'build', mode: 'production' }, join(app, 'vite.config.ts'), app, 'error');
  await build({ root: app, base: '/', configFile: false, publicDir: false, logLevel: 'warn', resolve: config.resolve, build: { ...config.build, minify: false, outDir: bundle, emptyOutDir: true, rollupOptions: { input: join(app, 'sandbox/stills.html') } } });
  await new Promise((done) => { server.listen(0, 'localhost', done); });
  const queue = [...ids];
  await Promise.all(Array.from({ length: Math.min(Number(pages), ids.length) }, async () => {
    const browser = await chromium.launch({ channel: 'chromium', args: ['--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-angle=vulkan', '--ignore-gpu-blocklist'] });
    for (let id = queue.shift(); id; id = queue.shift()) try { await look(browser, id); } catch (e) { failed++; console.log(`${id}: ${String(e.stack ?? e).slice(0, 1200)}`); }
    await browser.close();
  }));
} finally { server.close(); }
process.exit(failed > 0 ? 1 : 0);
