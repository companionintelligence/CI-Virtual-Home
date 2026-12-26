// The homes that are designed in this program: src/scene/homes/<id>.ts, each exporting { id, name, people, spec, places } as kit/home.ts makes it. Where there is one it is the only source of that home;
// the others come from content/houses. See docs/DESIGN.md.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createServer } from 'vite';

const app = resolve(import.meta.dirname, '..'), folder = join(app, 'src/scene/homes');

/** Loads modules of the program in Node, and closes again. */
export async function withModules(use) {
  const vite = await createServer({ root: app, configFile: false, cacheDir: join(process.env.VITE_CACHE ?? process.env.TMPDIR ?? '/tmp', 'designs-vite'), logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] }, resolve: { alias: [{ find: /^three$/, replacement: 'three/webgpu' }] } });
  try { return await use((file) => vite.ssrLoadModule(file)); } finally { await vite.close(); }
}

/** Every design of a home by its id, or with `use: 'office'` every design of an office. One that still has faults throws and says which. */
export const readDesigns = (only, use = 'home') => withModules(async (load) => {
  const found = new Map();
  for (const file of readdirSync(folder).filter((f) => f.endsWith('.ts')).sort()) {
    const id = file.slice(0, -3);
    if (only && only !== id) continue;
    // A design is recognized by the kit it is made with, so that nothing else in the folder has to be loaded.
    if (!/from '\.\/kit'/.test(readFileSync(join(folder, file), 'utf8'))) continue;
    const design = Object.values(await load(join(folder, file))).find((v) => Array.isArray(v?.spec?.levels));
    if (!design) throw new Error(`src/scene/homes/${file} exports no design: export const ... = h.done()`);
    if ((design.spec.use ?? 'home') !== use) continue;
    if (design.id !== id) throw new Error(`src/scene/homes/${file} is the design of "${design.id}"; the file and the id must have one name`);
    found.set(id, design);
  }
  return found;
});

/** What a page tells of a designed home, beside its spec: site/data/designs.json. */
export function factsOf({ name, people, spec }) {
  const rooms = spec.levels.flatMap((l) => l.rooms.map((r) => ({ level: l.id, room: r }))), core = rooms.find(({ room }) => room.items?.some((i) => i.type === 'companion-core'));
  return {
    name, style: spec.style, areaSqm: spec.areaSqm, storeys: spec.levels.length, people: people.map((p) => { const own = rooms.find(({ room }) => room.name === p.room); return { id: p.id, ...(own && { room: p.room, level: own.level }) }; }),
    ...(core && { core: { room: core.room.name, level: core.level } }),
  };
}

const NEAR = 0.6;
/** Whether a home still has the place a stop was directed to: `core`, `front-door`, a place its design names, or `type@x,z,storey`. */
export function hasPlace({ levels, site = [], places = [] }, at) {
  const [type, where] = at.split('@');
  if (!where) return type === 'core' || type === 'front-door' || places.some((p) => p.id === type);
  const [x, z, storey] = where.split(',').map(Number), near = (i) => i.type === type && Array.isArray(i.at) && Math.hypot(i.at[0] - x, i.at[1] - z) < NEAR;
  return (levels[storey]?.rooms ?? []).some((r) => r.items?.some(near)) || (storey === 0 && site.some(near));
}

/** The stops of webgpu/stage/<id>.json that a home still has the place for, and those that have lost it. */
export function stopsOf(id, spec) {
  const file = join(app, 'stage', `${id}.json`), stops = existsSync(file) ? Object.entries(JSON.parse(readFileSync(file, 'utf8')).stops) : [];
  return { kept: stops.filter(([, s]) => hasPlace(spec, s.at)), lost: stops.filter(([, s]) => !hasPlace(spec, s.at)).map(([beat]) => beat) };
}
