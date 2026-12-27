// Works out from where a place is seen first, and where somebody stands who comes into one of its rooms and which way they look, against what is really built: pnpm aim:rooms [place]... (homes, offices and the coastal residence; all of them without one).
// Run it again after a change to a home, its garden or its furniture. It writes scripts/landings.json, from which build-homes.mjs takes them, and src/scene/homes/landings.json; with --check it only says whether that is up to date.
import './help.mjs';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url)), folder = mkdtempSync(join(tmpdir(), 'rooms-')), check = process.argv.includes('--check');
const homes = () => execFileSync(process.execPath, ['--no-warnings', '--experimental-strip-types', join(root, 'scripts/build-homes.mjs')], { stdio: 'inherit' });
try {
  if (!check) homes();
  await build({ root, configFile: false, publicDir: false, logLevel: 'error', ssr: { noExternal: true }, build: { ssr: 'scripts/aim/landings.ts', outDir: folder, emptyOutDir: true, minify: false, target: 'node22', rolldownOptions: { output: { entryFileNames: 'main.mjs' } } } });
  process.argv.splice(1, 1, join(folder, 'main.mjs'), root);
  await (await import(pathToFileURL(join(folder, 'main.mjs')).href)).done;
  if (!check) homes();
} catch (error) {
  // A step of its own has said what is wrong already.
  if (typeof error?.status !== 'number') console.error(error);
  process.exitCode = 1;
} finally { rmSync(folder, { recursive: true, force: true }); }
