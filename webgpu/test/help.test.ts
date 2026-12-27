import { execFile } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { describe, expect, it } from 'vitest';

const app = join(import.meta.dirname, '..'), run = promisify(execFile);
/** The scripts that are run; the others only lend something to them. */
const scripts = ['scripts', 'site/scripts'].flatMap((folder) => readdirSync(join(app, folder)).filter((f) => /\.(mjs|ts)$/.test(f)).map((f) => join(folder, f))).filter((f) => { const text = readFileSync(join(app, f), 'utf8'); return !/^export /m.test(text); });

describe('the help of a script', () => {
  it('comes before anything else that the script loads', () => {
    expect(scripts.length).toBeGreaterThan(20);
    for (const file of scripts) { const text = readFileSync(join(app, file), 'utf8'); expect(text, file).toMatch(/^\/\/ /); expect(/^import .*$/m.exec(text)?.[0], file).toMatch(/^import '(\.|\.\.\/\.\.\/scripts)\/help\.mjs';$/); }
  });
  // Asked for its help, bake-light once baked every home.
  it('is all that --help does', async () => {
    await Promise.all(scripts.map(async (file) => {
      const text = readFileSync(join(app, file), 'utf8'), { stdout } = await run(process.execPath, ['--no-warnings', '--experimental-strip-types', join(app, file), 'epiphany', '--help'], { cwd: app });
      expect(stdout.split('\n')[0], file).toBe(text.split('\n')[0]!.slice(3));
      expect(stdout.trimEnd().split('\n').length, file).toBe(text.split('\n').findIndex((l) => !l.startsWith('//')));
    }));
  }, 60_000);
});
