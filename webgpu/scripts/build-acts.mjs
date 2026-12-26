// Writes public/acts/: for each home and office the scenes of content/acts, the names of their apps, and who is at home between them by the hours of content/lives.
// Usage: node --no-warnings scripts/build-acts.mjs [--check]
import './help.mjs';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { runnerImport } from 'vite';
import { comparing } from './comparing.mjs';
import { mayShow } from '../../assets/story/store-now.mjs';

const APP = resolve(import.meta.dirname, '..'), REPO = resolve(APP, '..'), OUT = join(APP, 'public/acts');
const load = async (file) => (await runnerImport(join(APP, file), { configFile: false, root: APP, logLevel: 'error' })).module, json = (file) => JSON.parse(readFileSync(join(REPO, file), 'utf8'));
const { appName, appMedia } = await load('site/data/apps.ts'), { errorBans } = await load('site/data/claims.ts'), { offices } = await load('site/data/directory.ts'), { homes } = await load('site/data/homes.ts');
const { hoursWith } = await load('src/people/lives.ts'), { readAct } = await load('src/acts/act.ts'), mayCompare = comparing(json, appName, errorBans);

const slugs = new Map([...homes.map((h) => [h.id, h.family.slug]), ...offices.map((o) => [o.id, o.id])]), office = new Set(offices.map((o) => o.id)), written = new Map();
const lifeOf = (slug) => ['', 'companies/'].map((d) => `content/lives/${d}${slug}.json`).filter((f) => existsSync(join(REPO, f))).map(json)[0] ?? null;
for (const [place, slug] of slugs) {
  const { about, cast, scenes: all, ...act } = readAct(json(`content/acts/${place}.json`)), scenes = all.filter((s) => mayShow(s)), life = lifeOf(slug);
  const services = (s) => { const { service, ...rest } = s, may = service?.split(' or ').filter((name) => mayCompare(s.app, name)).join(' or '); return { ...rest, ...(may && { service: may }) }; };
  written.set(`${place}.json`, JSON.stringify({
    ...act, kind: office.has(place) ? 'office' : 'home', cast: Object.fromEntries(Object.entries(cast).map(([id, { about: _, body, ...role }]) => [id, { ...role, ...(body && { body: `rb-${body}` }) }])), scenes: scenes.map(services),
    apps: Object.fromEntries([...new Set(scenes.flatMap((s) => s.app ?? []))].map((id) => [id, { name: appName(id), ...(appMedia(id)?.logo?.file && { logo: appMedia(id).logo.file }) }])),
    residents: Object.entries(cast).filter(([, r]) => r.body).map(([id, { name, body }]) => { const hours = life?.people.some((p) => p.id === id) ? hoursWith(life, id) : []; return { id, name, body: `rb-${body}`, ...(hours.length > 0 && { hours }) }; }),
  }));
}
if (process.argv.includes('--check')) {
  const stale = [...written].filter(([name, data]) => !existsSync(join(OUT, name)) || readFileSync(join(OUT, name), 'utf8') !== data).map(([name]) => name);
  if (stale.length) { console.error(`Stale: ${stale.join(', ')}. Run scripts/build-acts.mjs.`); process.exit(1); }
  console.log(`${written.size} files are current`);
} else {
  mkdirSync(OUT, { recursive: true });
  for (const name of readdirSync(OUT)) if (!written.has(name)) rmSync(join(OUT, name));
  for (const [name, data] of written) writeFileSync(join(OUT, name), data);
  console.log(`${written.size} places in public/acts, ${Math.round([...written.values()].reduce((n, d) => n + d.length, 0) / 1024)} kB`);
}
