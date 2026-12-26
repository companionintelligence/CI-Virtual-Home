// Says within seconds what is wrong with a design, before any picture is drawn: node scripts/try-design.mjs starter18k [...] (or the path of a draft) [--json=<file>]
// Prints the rooms with their sizes and window areas, everything the kit objects to, what the planner could not build, every thing the planner had to move or leave out, the storeys and rooms that nobody
// can walk to from the front door, and the places where one looks through a wall or a roof at the back of something. Exit code 1 while something is wrong.
import './help.mjs';
import { existsSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { createServer } from 'vite';
import { loadDesign } from './load-design.mjs';

const { positionals: asked, values: { json } } = parseArgs({ allowPositionals: true, options: { json: { type: 'string' } } }), app = resolve(import.meta.dirname, '..');
if (asked.length === 0) throw new Error('Which design? node scripts/try-design.mjs <id or file>...');
process.env.KIT_DRAFT = '1';
const vite = await createServer({ root: app, configFile: false, cacheDir: join(process.env.TMPDIR ?? '/tmp', 'try-design-vite'), logLevel: 'silent', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true }, resolve: { alias: [{ find: /^three$/, replacement: 'three/webgpu' }] } });
let wrong = 0;
const m = (v) => v.toFixed(2).replace(/\.?0+$/, '');
/** How far the planner may shift a thing without being asked about it: it eases chairs from tables, and pushes things to their wall. */
const EASED = 0.16;
// The planner leaves some chairs as people do who got up from them: up to 0.25 m drawn out and 0.02 m aside (`gotUpFrom` in furniture/parts/c/standing.ts).
const DRAWN_OUT = 0.26;
try {
  const [{ planHouse }, { shutRooms }, { Site }, { createGround }, { holesOf, shellOf }] = await Promise.all(['src/scene/house/planHouse', 'src/navigation/reach', 'src/navigation/Site', 'src/scene/terrain', 'test/support/holes'].map((file) => vite.ssrLoadModule(`/${file}.ts`)));
  for (const name of asked) {
    const file = existsSync(name) ? resolve(name) : join(app, 'src/scene/homes', `${name}.ts`), design = Object.values(await loadDesign(vite, file)).find((v) => Array.isArray(v?.spec?.levels));
    if (!design) throw new Error(`${file} exports no design: export const ... = h.done()`);
    const { spec, problems = [] } = design, plan = planHouse(spec), say = (text) => { wrong++; console.log(`  ! ${text}`); };
    if (json) writeFileSync(json, JSON.stringify(spec, null, 1));
    console.log(`${spec.id} "${spec.name}", ${spec.areaSqm} m2, ${spec.levels.length} storeys`);
    for (const level of spec.levels) {
      console.log(` ${level.name}: floor at ${m(level.y)}, ${m(level.height)} m high`);
      level.rooms.forEach((r, i) => {
        const zone = `${level.id}.${i}`, b = r.bounds, pane = plan.glazing.filter((g) => g.zone === zone).reduce((n, g) => n + g.width * g.height, 0);
        console.log(`  ${zone.padEnd(6)} ${r.name.padEnd(24)} ${m(b.w)} x ${m(b.d)} m = ${m(b.w * b.d)} m2${pane ? `, glass ${m(pane)} m2 (1/${m(b.w * b.d / pane)})` : ''}`);
      });
    }
    for (const p of problems) say(p);
    for (const p of plan.problems) say(`planner: ${p}`);
    // Every thing asked for, and the nearest of its kind that was built.
    for (const level of spec.levels) level.rooms.forEach((r, i) => {
      const built = plan.items.filter((p) => p.zone.startsWith(`${level.id}.`));
      for (const it of r.items) {
        const near = built.filter((p) => p.type === it.type).map((p) => ({ p, far: Math.hypot(p.at[0] - it.at[0], p.at[2] - it.at[1]) })).sort((a, b) => a.far - b.far)[0], where = `${level.id}.${i} ${r.name}: ${it.type} at ${it.at.join(', ')}`;
        if (!near) say(`${where} was left out by the planner`);
        else if (near.far > (/chair$|stool$/.test(it.type) ? DRAWN_OUT : EASED) && !(/curtain|cushion|towel|vanity-set/.test(it.type) || (it.type === 'wall-hooks' && near.far < 0.25))) say(`${where} was moved ${m(near.far)} m by the planner, to ${m(near.p.at[0])}, ${m(near.p.at[2])}`);
      }
    });
    for (const level of spec.levels) for (const s of [level.stairs ?? []].flat()) { const w = plan.walkable.filter((q) => q.rise).length; if (w === 0) say(`the stair to ${s.to} was not built`); else if (s.type !== 'spiral') {
        const a = (s.rot ?? 0) * Math.PI / 180, sx = Math.round(Math.sin(a)), sz = Math.round(Math.cos(a)), floor = level.y;
        const far = Math.min(...plan.walkable.filter((q) => q.rise && Math.min(q.y, q.rise.y1) < floor + 0.3).map(({ rect: r }) => Math.hypot((sx > 0 ? r.x : sx < 0 ? r.x + r.w : r.x + r.w / 2) - s.at[0], (sz > 0 ? r.z : sz < 0 ? r.z + r.d : r.z + r.d / 2) - s.at[1])));
        if (far > 0.35) say(`the planner moved the stair to ${s.to} by ${m(far)} m; its lowest step belongs at ${m(s.at[0])}, ${m(s.at[1])}, and something is in its way`);
      } }
    // Walked, not read from the plan: a stair may be built and still end before a wall, a chest or a beam at the height of a head.
    for (const text of shutRooms(plan, new Site(plan, createGround(plan.ground)), spec.levels.map((l) => l.name))) say(text);
    // The back of a wall or a roof is not drawn: where one sees it, one sees through it.
    for (const { at, size, gap, from } of holesOf(shellOf(spec))) say(`the shell is open at ${at.map(m).join(', ')} (east, height, south), ${Math.round(size * 1e4)} cm2, and ${gap > 29 ? 'the sky or the ground' : `something ${m(gap)} m behind it`} shows through; seen from ${from}`);
  }
} finally { await vite.close(); }
console.log(wrong ? `${wrong} things to look at` : 'nothing to object to');
process.exit(wrong ? 1 : 0);
