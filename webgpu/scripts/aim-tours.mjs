// Works out where the camera stands at every stop of the tours, against what is really built: pnpm aim:tours [story]... (all of them without one).
// Run it again after a change to a home, its furniture or its garden, or to a story. It writes scripts/cameras.json, from which build-stories.mjs takes them; with --check it only says whether that is up to date.
import './help.mjs';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url)), folder = mkdtempSync(join(tmpdir(), 'aim-')), check = process.argv.includes('--check');
const stories = () => execFileSync(process.execPath, ['--no-warnings', join(root, 'scripts/build-stories.mjs'), ...(check ? ['--check'] : [])], { stdio: 'inherit' });
try {
  stories();
  await build({ root, configFile: false, publicDir: false, logLevel: 'error', ssr: { noExternal: true }, build: { ssr: 'scripts/aim/main.ts', outDir: folder, emptyOutDir: true, minify: false, target: 'node22', rolldownOptions: { output: { entryFileNames: 'main.mjs' } } } });
  process.argv.splice(1, 1, join(folder, 'main.mjs'), root);
  await (await import(pathToFileURL(join(folder, 'main.mjs')).href)).done;
  if (!check) stories();
} catch (error) {
  // A step of its own has said what is wrong already.
  if (typeof error?.status !== 'number') console.error(error);
  process.exitCode = 1;
} finally { rmSync(folder, { recursive: true, force: true }); }
