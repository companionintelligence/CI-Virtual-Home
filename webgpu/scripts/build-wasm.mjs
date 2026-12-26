// Compiles the AssemblyScript kernels in src/wasm, and the one of the light bake, into *.generated.ts, inlined so that they load the same way in a worker, on a page
// and in tests. With --check it writes nothing and fails when a compiled file no longer matches its source.
import './help.mjs';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import asc from 'assemblyscript/asc';

const root = join(import.meta.dirname, '..'), check = process.argv.includes('--check');
/** The threads of the bake work in one memory. */
const SHARED = ['--enable', 'threads', '--importMemory', '--sharedMemory', '--maximumMemory', '65536'];
const kernels = [['src/wasm', []], ['scripts/light', SHARED]].flatMap(([folder, more]) => readdirSync(join(root, folder)).filter((f) => f.endsWith('.as.ts')).map((source) => ({ folder: join(root, folder), source, more })));
for (const { folder, source, more } of kernels) {
  let binary = null;
  const { error, stderr } = await asc.main([source, '-O3', '--noAssert', '--runtime', 'stub', '--enable', 'simd', '--enable', 'bulk-memory', '--use', 'abort=', ...more, '-o', 'out.wasm'], {
    readFile: (name) => (name === source ? readFileSync(join(folder, name), 'utf8') : null),
    writeFile: (name, contents) => { if (name === 'out.wasm') binary = contents; },
    listFiles: () => [],
  });
  if (error || !binary) { console.error(`${source}\n${stderr}\n${error?.message ?? ''}`); process.exit(1); }
  const name = source.replace('.as.ts', '.generated.ts'), text = `// Compiled from ${source} by scripts/build-wasm.mjs. Do not edit.\nexport const code = '${Buffer.from(binary).toString('base64')}';\n`;
  if (!check) { writeFileSync(join(folder, name), text); console.log(`${name}: ${binary.length} bytes`); continue; }
  if (readFileSync(join(folder, name), 'utf8') !== text) { console.error(`${name} is out of date: run node scripts/build-wasm.mjs`); process.exitCode = 1; }
}
