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
import { hubAlternatives, stories } from '../assets/story/uncloud.js';

test('the full gallery ships all stories and --featured-only removes all other homes and offices', t => {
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
    execFileSync(process.execPath, ['--experimental-strip-types', 'scripts/build-portal.mts', '--out', out, '--strict-families', ...(all ? [] : ['--featured-only'])], { cwd: ROOT });
    const ids = all ? library : picks;
    const gallery = read('index.html');
    const manifest = json('story/manifest.json');
    const slugs = Object.keys(manifest.byFamily);
    assert.deepEqual(json('content/houses/index.json').houses.map(h => h.id), ids);
    assert.deepEqual([...gallery.matchAll(/<li class="home-card" data-id="([^"]+)"/g)].map(m => m[1]).sort(), [...ids].sort());
    assert.ok(gallery.includes('data-showcase'));
    for (const file of ['apps.html','workplace.html','story/directory.json','app-links.tsv']) assert.equal(fs.existsSync(path.join(out,file)), all);
    assert.deepEqual(files('homes'), ids.map(id => id + '.html').sort());
    assert.deepEqual(files('content/houses'), ['index.json', ...ids.map(id => id + '.json')].sort());
    assert.deepEqual(files('portal/thumbs'), ids.map(id => id + '.webp').sort());
    assert.deepEqual(files('portal/previews'), ids.map(id => id + '.jpg').sort());
    assert.deepEqual(files('family'), slugs.map(s => s + '.html').sort());
    assert.deepEqual(json(manifest.families).families.map(f => f.slug), slugs);
    assert.deepEqual(slugs.map(s => manifest.byFamily[s].house).sort(), [...ids].sort());
    const urls = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname);
    assert.deepEqual(urls.sort(), ['/', ...ids.map(id => '/homes/' + id), ...slugs.map(s => '/family/' + s)].sort());
    assert.equal([...gallery.matchAll(/data-sample=/g)].length, ids.length - picks.length);
    if (all) {
      const directory = json('story/directory.json');
      for (const [, tag, app] of gallery.matchAll(/(<li class="home-card"[^>]*data-sample="([^"]+)"[^>]*>)/g)) {
        const sample = directory.stories.find(s => s.id === app);
        const family = json(manifest.byFamily[sample.family].story);
        const beat = family.beats.find(b => b.id === sample.beat);
        const member = family.members.find(m => m.id === beat.member);
        assert.ok(member && tag.includes(`data-person="${member.name}"`), sample.place);
        assert.ok(tag.includes(`data-label="${sample.name}"`), sample.place);
        assert.ok(sample.alternatives.length && tag.includes(`data-alternative="${sample.alternatives[0]}"`), sample.place);
      }
    }
    assert.deepEqual(files('portal/uncloud'), picks.map(id => id + '.mp4').sort());
    assert.deepEqual(slugs.slice(0,picks.length), showcase.map(f => f.slug));
    assert.equal(hubAlternatives, 'https://hub.ci.computer/store?category=alternatives');
    const listings = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/story/hub-listings.json'), 'utf8')).apps;
    for (const slug of slugs) {
      const family = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/families', slug + '.json'), 'utf8'));
      const apps = family.beats.filter(b => b.app?.replaces.length);
      for (const { app } of apps) {
        const listing = listings.find(a => a.id === app.id);
        assert.ok(listing && app.replaces.every(r => listing.alternatives.includes(r)), slug + '/' + app.id);
      }
      assert.ok(apps.some(b => b.film && b.app.replaces.some(r => b.popup.body.includes(r))), slug + ' needs a spoken comparison in its film');
      assert.ok(read('family/' + slug + '.html').includes('href="' + hubAlternatives + '"'));
    }
    const demoCss = json(manifest.byFamily[slugs[0]].story).demoCss;
    assert.match(demoCss, /^story\/demos\.[a-f0-9]{10}\.css$/);
    assert.match(read(demoCss), /\.st-demo-pin/);
    assert.deepEqual(files('story'), ['manifest.json', 'episodes.json', ...(all ? ['directory.json'] : []), demoCss, manifest.families, ...slugs.map(s => manifest.byFamily[s].story)].map(f => path.basename(f)).sort());
    assert.deepEqual(files('portal/showcase'), picks.flatMap(id => [id + '.webp', id + '-inside.webp', id + '-small.webp']).sort());
    for (const { id, slug, beat } of showcase) {
      assert.ok(gallery.includes(`data-film="./portal/uncloud/${id}.mp4"`));
      const clip = fs.readFileSync(path.join(out, 'portal/uncloud', id + '.mp4'));
      assert.equal(clip.toString('ascii', 4, 8), 'ftyp');
      assert.ok(clip.length <= 2200000, 'Gallery clip exceeds 2.2 MB');
      const story = json(manifest.byFamily[slug].story);
      assert.equal(story.demoCss, demoCss);
      assert.equal(story.beats.filter(b => b.id === beat).length, 1);
      const stop = story.beats.find(b => b.id === beat);
      const demo = stories[id];
      assert.equal(stop.app.id, demo.slug);
      const film = json('story/episodes.json')[id + '-01-' + demo.slug];
      assert.equal(stop.app.replaces[0], demo.alternative);
      assert.equal(film.alternative, demo.alternative);
      assert.ok(stop.popup.body.includes(demo.alternative) && stop.popup.body.includes(demo.app), id);
      assert.ok(story.members.some(m => m.name === demo.person && (!stop.member || m.id === stop.member)));
      assert.ok(gallery.includes(`house=${id}&amp;family=${slug}&amp;beat=${beat}&amp;entry=gallery`));
    }
  }
});
