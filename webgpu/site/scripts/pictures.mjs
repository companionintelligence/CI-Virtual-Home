// Makes the narrow copies of the renders that phones and cards load: public/renders/w<width>/<name>.webp. Run it after new renders: pnpm site:pictures
// It needs ffmpeg with libwebp, and does only what is missing or older than its render.
import '../../scripts/help.mjs';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, renameSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { runnerImport } from 'vite';

const app = resolve(import.meta.dirname, '../..');
const { module: { RENDERS: renders, WIDTHS, measure } } = await runnerImport(join(app, 'site/data/pictures.ts'), { configFile: false, root: app, logLevel: 'error' });
const names = existsSync(renders) ? readdirSync(renders).filter(f => f.endsWith('.webp')) : [];
let made = 0;
for (const name of names) {
  const source = join(renders, name);
  for (const width of WIDTHS) {
    if (width >= measure(source).width) continue;
    const copy = join(renders, `w${width}`, name);
    if (existsSync(copy) && statSync(copy).mtimeMs >= statSync(source).mtimeMs) continue;
    mkdirSync(join(renders, `w${width}`), { recursive: true });
    // Under another name until it is whole: a page may be written at the same time.
    const part = `${copy}.part`;
    const run = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', source, '-vf', `scale=${width}:-2:flags=lanczos`, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '80', '-compression_level', '6', '-f', 'webp', part], { encoding: 'utf8' });
    if (run.status !== 0) throw new Error(`${name} at ${width}: ${run.error?.message ?? run.stderr}`);
    renameSync(part, copy);
    made++;
  }
}
console.log(`${names.length} renders, ${made} narrow copies made`);
