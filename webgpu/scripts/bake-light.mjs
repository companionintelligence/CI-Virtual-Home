// Bakes the light of homes and offices to public/light: pnpm bake:light [id]... (all of them without one). Run it again after a change to a home, its
// furniture, its lamps or a finish's color. Options: --rays=4096 for the last look around of every point, --kept=384 and --bounces=10 for the light between surfaces.
import './help.mjs';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url)), folder = mkdtempSync(join(tmpdir(), 'light-'));
try {
  await build({ root, configFile: false, publicDir: false, logLevel: 'error', ssr: { noExternal: true }, build: { ssr: 'scripts/light/main.ts', outDir: folder, emptyOutDir: true, minify: false, target: 'node22', rolldownOptions: { output: { entryFileNames: 'main.mjs' } } } });
  process.argv.splice(1, 1, join(folder, 'main.mjs'), root);
  await import(pathToFileURL(join(folder, 'main.mjs')).href);
} finally { rmSync(folder, { recursive: true, force: true }); }
