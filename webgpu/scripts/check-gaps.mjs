// Lists cracks in the shell of every home, where daylight gets into a room without passing glass: node scripts/check-gaps.mjs [id or file.json or file.ts]...
// An id means the home as it is designed, src/scene/homes/<id>.ts, where it has a design, and else as it is published. All of them without one.
import './help.mjs';
import { execFile } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { createServer } from 'vite';
import { housesOf } from './house-files.mjs';

const root = new URL('..', import.meta.url).pathname, homes = process.argv.slice(2), all = readdirSync(`${root}public/homes`).filter((f) => f !== 'index.json').map((f) => f.slice(0, -5));
if (homes.length === 0) {
  // Many homes are shared out over processes.
  const groups = Array.from({ length: 18 }, (_, i) => all.filter((_, k) => k % 18 === i)), run = (group) => new Promise((done) => execFile(process.execPath, ['--no-warnings', new URL(import.meta.url).pathname, ...group], { maxBuffer: 1e8 }, (error, out, err) => { if (error) process.exitCode = 1; done(out + err); }));
  console.log((await Promise.all(groups.map(run))).join('').trimEnd());
  process.exit();
}
const server = await createServer({ root, configFile: false, cacheDir: `${process.env.TMPDIR ?? '/tmp'}/check-gaps-vite-${homes[0].replace(/\W/g, '-')}`, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, resolve: { alias: [{ find: /^three$/, replacement: 'three/webgpu' }] }, optimizeDeps: { noDiscovery: true, include: [] } });
try {
  const [{ planHouse }, { gapsOf }] = await Promise.all([server.ssrLoadModule('/src/scene/house/planHouse.ts'), server.ssrLoadModule('/test/support/gaps.ts')]);
  for (const { spec } of await housesOf(server, root, homes)) {
    const gaps = gapsOf(planHouse(spec)), f = (v) => v.toFixed(2);
    console.log(`${spec.id}: ${gaps.length} gaps`);
    for (const { room, side, min, max, rays, sun, on } of gaps.slice(0, 25)) console.log(`  ${String(rays).padStart(6)} rays (${sun} of the sun) through the ${side} of ${room}: ${min.map((v, k) => `${'xyz'[k]} ${f(v)}..${f(max[k])}`).join('  ')}, shines on ${on.map(f).join(',')}`);
    if (gaps.length > 0) process.exitCode = 1;
  }
} finally { await server.close(); }
