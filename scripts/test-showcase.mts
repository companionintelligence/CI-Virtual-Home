// @check-house node-test
// @check-house quick
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { ROOT, houseIds } from './portal-lib.mts';
import { showcase } from '../assets/showcase.js';

test('the public build removes every unlisted home, including leftovers from --all-homes', t => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'home-gallery-'));
  t.after(() => fs.rmSync(out, { recursive: true, force: true }));
  const read = (file: string) => fs.readFileSync(path.join(out, file), 'utf8');
  const json = (file: string) => JSON.parse(read(file));
  const files = (dir: string) => fs.readdirSync(path.join(out, dir)).sort();
  const library = houseIds();
  const picks = showcase.map(h => h.id);
  assert.equal(new Set(picks).size, 5);
  assert.ok(library.length > picks.length);
  for (const all of [true, false]) {
    execFileSync(process.execPath, ['--experimental-strip-types', 'scripts/build-portal.mts', '--out', out, '--strict-families', ...(all ? ['--all-homes'] : [])], { cwd: ROOT });
    const ids = all ? library : picks;
    const gallery = read('index.html');
    const manifest = json('story/manifest.json');
    const slugs = Object.keys(manifest.byFamily);
    assert.deepEqual(json('content/houses/index.json').houses.map(h => h.id), ids);
    assert.deepEqual([...gallery.matchAll(/<li class="home-card" data-id="([^"]+)"/g)].map(m => m[1]).sort(), [...ids].sort());
    assert.equal(gallery.includes('data-showcase'), !all);
    assert.deepEqual(files('homes'), ids.map(id => id + '.html').sort());
    assert.deepEqual(files('content/houses'), ['index.json', ...ids.map(id => id + '.json')].sort());
    assert.deepEqual(files('portal/thumbs'), ids.map(id => id + '.webp').sort());
    assert.deepEqual(files('portal/previews'), ids.map(id => id + '.jpg').sort());
    assert.deepEqual(files('family'), slugs.map(s => s + '.html').sort());
    assert.deepEqual(json(manifest.families).families.map(f => f.slug), slugs);
    assert.deepEqual(slugs.map(s => manifest.byFamily[s].house).sort(), [...ids].sort());
    const urls = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname);
    assert.deepEqual(urls.sort(), ['/', ...ids.map(id => '/homes/' + id), ...slugs.map(s => '/family/' + s)].sort());
    if (all) {
      assert.ok(!gallery.includes('data-film='));
      assert.ok(!fs.existsSync(path.join(out, 'portal/uncloud')));
      continue;
    }
    assert.deepEqual(files('portal/uncloud'), ids.map(id => id + '.mp4').sort());
    assert.deepEqual(slugs, showcase.map(f => f.slug));
    const demoCss = json(manifest.byFamily[slugs[0]].story).demoCss;
    assert.match(demoCss, /^story\/demos\.[a-f0-9]{10}\.css$/);
    assert.match(read(demoCss), /\.st-demo-pin/);
    assert.deepEqual(files('story'), ['manifest.json', demoCss, manifest.families, ...slugs.map(s => manifest.byFamily[s].story)].map(f => path.basename(f)).sort());
    assert.deepEqual(files('portal/showcase'), ids.flatMap(id => [id + '.webp', id + '-inside.webp', id + '-small.webp']).sort());
    for (const { id, slug, beat } of showcase) {
      assert.ok(gallery.includes(`data-film="./portal/uncloud/${id}.mp4"`));
      const clip = fs.readFileSync(path.join(out, 'portal/uncloud', id + '.mp4'));
      assert.equal(clip.toString('ascii', 4, 8), 'ftyp');
      assert.ok(clip.length <= 2200000, 'Gallery clip exceeds 2.2 MB');
      const story = json(manifest.byFamily[slug].story);
      assert.equal(story.demoCss, demoCss);
      assert.equal(story.beats.filter(b => b.id === beat).length, 1);
      assert.ok(gallery.includes(`house=${id}&amp;family=${slug}&amp;beat=${beat}&amp;entry=gallery`));
    }
  }
});
