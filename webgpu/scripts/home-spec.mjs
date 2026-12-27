// The JSON Schema of a home, for language models and forms: node scripts/home-spec.mjs > home.schema.json
// What is wrong with homes written to it (`default` is the built-in one): node scripts/home-spec.mjs <home.json>...
import './help.mjs';
import { readFileSync } from 'node:fs';
import { createServer } from 'vite';

const files = process.argv.slice(2), root = new URL('..', import.meta.url).pathname, load = (path) => server.ssrLoadModule(path);
const server = await createServer({ root, configFile: false, cacheDir: `${process.env.TMPDIR ?? '/tmp'}/home-spec-vite`, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, resolve: { alias: [{ find: /^three$/, replacement: 'three/webgpu' }] }, optimizeDeps: { noDiscovery: true, include: [] } });
try {
  const { homeSpecJsonSchema, parseHomeSpec, HomeSpecError } = await load('/src/scene/schema/HomeSpec.ts');
  if (files.length === 0) console.log(JSON.stringify(homeSpecJsonSchema(), null, 2));
  for (const file of files) {
    const { planHome } = await load('/src/scene/homePlan.ts'), { Solid, faultsOf } = await load('/test/support/inspect.ts'), at = (v) => (v ? v.map((x) => x.toFixed(2)).join(',') : '-');
    try {
      const plan = planHome(parseHomeSpec(file === 'default' ? (await load('/src/scene/homes/coastalHillside.ts')).coastalHillside : JSON.parse(readFileSync(file, 'utf8')))), faults = faultsOf(new Solid(plan));
      console.log(`${file}: ${plan.rooms.length} rooms, ${plan.items.length} pieces, ${plan.batches.reduce((sum, m) => sum + m.indices.length / 3, 0)} triangles, ${faults.length} faults`);
      for (const f of faults) console.log(`  ${(f.share * 100).toFixed(1).padStart(5)}% ${f.kind} in ${f.room}: ${f.what} at ${at(f.at)} from ${at(f.from)} toward ${at(f.toward)}`);
      if (faults.length > 0) process.exitCode = 1;
    } catch (error) {
      if (!(error instanceof HomeSpecError)) throw error;
      console.log(`${file}: ${error.message}`); process.exitCode = 1;
    }
  }
} finally { await server.close(); }
