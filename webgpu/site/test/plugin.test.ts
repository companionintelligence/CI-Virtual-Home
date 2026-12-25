// What the plugin answers in development, and what it leaves to the player and its tools without loading any of the site.
import { resolveConfig } from 'vite';
import { expect, test } from 'vitest';
import { answers, site } from '../plugin.ts';
import { files, routes, shortLinks } from '../render.ts';

test('every page, short link and file of the site is answered', () => {
  for (const path of [...routes.map(r => `/${r}`), ...shortLinks.keys(), ...Object.keys(files()).map(f => `/${f}`), '/index.html', '/homes', '/family/', '/homes/seraphine/']) expect(answers(path), path).toBe(true);
});
test('everything else is passed on', () => {
  for (const path of ['/tour', '/tour.html', '/homes/seraphine.json', '/homes/index.json', '/stories/index.json', '/story/other.json', '/impostors/oak.ktx2', '/basis/basis_transcoder.wasm', '/renders/seraphine-wide.webp', '/brand/ci-mark.svg',
    '/src/main.ts', '/src/ui', '/site/client/site.ts', '/@vite/client', '/@fs/home', '/node_modules/.vite/deps/three.js', '/sandbox/house.html', '/sandbox', '/scripts/bake/index.html', '/test', '/favicon.ico', '/anything']) expect(answers(path), path).toBe(false);
});
test('the pages alone are built into a folder of their own, or into the one that is asked for', async () => {
  const folder = async (mode: string, outDir?: string): Promise<string> => (await resolveConfig({ configFile: false, mode, plugins: [site()], ...(outDir && { build: { outDir } }) }, 'build', mode)).build.outDir;
  expect(await folder('site')).toBe('dist/site');
  expect(await folder('site', 'elsewhere')).toBe('elsewhere');
  expect(await folder('production')).toBe('dist');
});
