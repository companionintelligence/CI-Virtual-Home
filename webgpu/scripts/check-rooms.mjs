// Looks around in every room of every home and lists holes and surfaces lit as if outdoors: node scripts/check-rooms.mjs [home]...
import { execFile } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { createServer } from 'vite';

const root = new URL('..', import.meta.url).pathname, homes = process.argv.slice(2), all = readdirSync(`${root}public/homes`).filter((f) => f !== 'index.json').map((f) => f.slice(0, -5));
if (homes.length === 0) {
  // Many homes are shared out over processes.
  const groups = Array.from({ length: 9 }, (_, i) => all.filter((_, k) => k % 9 === i)), run = (group) => new Promise((done) => execFile(process.execPath, ['--no-warnings', new URL(import.meta.url).pathname, ...group], { maxBuffer: 1e8 }, (error, out, err) => { if (error) process.exitCode = 1; done(out + err); }));
  console.log((await Promise.all(groups.map(run))).join('').trimEnd());
  process.exit();
}
const server = await createServer({ root, configFile: false, cacheDir: `${process.env.TMPDIR ?? '/tmp'}/check-rooms-vite-${homes[0]}`, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, resolve: { alias: [{ find: /^three$/, replacement: 'three/webgpu' }] }, optimizeDeps: { noDiscovery: true, include: [] } });
try {
  const [{ planHouse }, { Solid, faultsOf }] = await Promise.all([server.ssrLoadModule('/src/scene/house/planHouse.ts'), server.ssrLoadModule('/test/support/inspect.ts')]);
  let total = 0;
  for (const id of homes) {
    const plan = planHouse(JSON.parse(readFileSync(`${root}public/homes/${id}.json`, 'utf8'))), faults = faultsOf(new Solid(plan));
    total += faults.length;
    console.log(`${id}: ${plan.rooms.filter((r) => r.indoor).length} rooms, ${faults.length} faults`);
    const f = (v) => (v ? v.map((x) => x.toFixed(2)).join(',') : '-');
    for (const { room, kind, share, from, toward, at, what } of faults.slice(0, 40)) console.log(`  ${(share * 100).toFixed(1).padStart(5)}% ${kind} in ${room}: ${what} at ${f(at)} from ${f(from)} toward ${f(toward)}`);
  }
  if (total > 0) process.exitCode = 1;
} finally { await server.close(); }
