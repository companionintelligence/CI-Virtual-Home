// What the plugin answers in development, and what it leaves to the player and its tools without loading any of the site.
import fs from 'node:fs';
import path from 'node:path';
import { resolveConfig } from 'vite';
import { expect, test } from 'vitest';
import { APP } from '../data/repo.ts';
import { answers, site } from '../plugin.ts';
import { CAMPAIGN, files, routes, shortLinks } from '../publish.ts';
import { tagsOf } from './pages.ts';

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
test('the player’s page asks for the campaign script by the address the other pages use', async () => {
  const { handler } = site().transformIndexHtml as { handler(html: string, at: { path: string }): Promise<string> };
  const page = tagsOf(await handler(fs.readFileSync(path.join(APP, 'tour.html'), 'utf8'), { path: '/tour.html' }));
  expect(page.filter(t => t.name === 'script' && t.at.src?.includes('campaign')).map(t => t.at.src)).toEqual([`./${CAMPAIGN}`]);
});
