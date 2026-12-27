// Looks around in every room of every home and lists holes and surfaces lit as if outdoors, and on a slope what does not go with its ground: earth in rooms, gaps under
// walls, things in the air or buried, rooms and terraces that nobody can walk to: node scripts/check-rooms.mjs [id or file.json or file.ts]...
// An id means the home as it is designed, src/scene/homes/<id>.ts, where it has a design, and else as it is published. All of them without one.
import './help.mjs';
import { execFile } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { createServer } from 'vite';
import { housesOf } from './house-files.mjs';

const root = new URL('..', import.meta.url).pathname, homes = process.argv.slice(2), all = readdirSync(`${root}public/homes`).filter((f) => f !== 'index.json').map((f) => f.slice(0, -5));
if (homes.length === 0) {
  // Many homes are shared out over processes.
  const groups = Array.from({ length: 9 }, (_, i) => all.filter((_, k) => k % 9 === i)), run = (group) => new Promise((done) => execFile(process.execPath, ['--no-warnings', new URL(import.meta.url).pathname, ...group], { maxBuffer: 1e8 }, (error, out, err) => { if (error) process.exitCode = 1; done(out + err); }));
  console.log((await Promise.all(groups.map(run))).join('').trimEnd());
  process.exit();
}
const server = await createServer({ root, configFile: false, cacheDir: `${process.env.TMPDIR ?? '/tmp'}/check-rooms-vite-${homes[0].replace(/\W/g, '-')}`, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, resolve: { alias: [{ find: /^three$/, replacement: 'three/webgpu' }] }, optimizeDeps: { noDiscovery: true, include: [] } });
try {
  const [{ planHouse }, { Solid, faultsOf }, { misfitsOf }, { shutOff }, { Site }, { createGround }] = await Promise.all(['/src/scene/house/planHouse.ts', '/test/support/inspect.ts', '/test/support/slopes.ts', '/src/navigation/reach.ts', '/src/navigation/Site.ts', '/src/scene/terrain.ts'].map((file) => server.ssrLoadModule(file)));
  let total = 0;
  for (const { spec } of await housesOf(server, root, homes)) {
    const plan = planHouse(spec), solid = new Solid(plan), faults = faultsOf(solid), misfits = spec.lot.land ? misfitsOf(plan, spec, solid) : [], shut = spec.lot.land ? shutOff(plan, new Site(plan, createGround(plan.ground))) : [];
    total += faults.length + misfits.length + shut.filter((s) => s.kind === 'room').length;
    console.log(`${spec.id}: ${plan.rooms.filter((r) => r.indoor).length} rooms, ${faults.length} faults${spec.lot.land ? `, ${misfits.length} things that do not go with the ground, ${shut.length} places out of reach` : ''}`);
    const f = (v) => (v ? v.map((x) => x.toFixed(2)).join(',') : '-');
    for (const { room, kind, share, from, toward, at, what } of faults.slice(0, 40)) console.log(`  ${(share * 100).toFixed(1).padStart(5)}% ${kind} in ${room}: ${what} at ${f(at)} from ${f(from)} toward ${f(toward)}`);
    for (const { kind, name, at, size } of shut) console.log(`  out of reach: ${kind} ${name}, ${size.toFixed(1)} m2 around ${f(at)}`);
    for (const { kind, what, at, by } of misfits.slice(0, 40)) console.log(`  ${kind}: ${what} at ${f(at)} by ${by.toFixed(2)} m`);
  }
  if (total > 0) process.exitCode = 1;
} finally { await server.close(); }
