// @check-house node-test
// @check-house quick
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { showcase } from '../assets/showcase.ts';
import { assertCampaignHomes } from './check-campaign-homes.mts';
import { BrandStudioHttpTransport, discoverVideos, main, publishBatch, type ExportOptions } from './export-brand-studio.mts';

const root = path.resolve(import.meta.dirname, '..');
const hidden = { cutId: 'adeniran-folake', family: 'adeniran', house: 'asymmetry' };
const visible = { cutId: 'brennan-steve', family: 'brennan', house: 'seraphine' };

test('the showcase accepts family, home and featured tour links with campaign tags', () => {
  assertCampaignHomes(showcase.map(({ slug, id, beat }) => ({
    cutId: slug, family: slug, house: id,
    campaignLinks: [
      `https://homes.ci.computer/family/${slug}?utm_source=meta#tour`,
      `./homes/${id}.html`,
      `../room-creator?mode=view&house=${id}&family=${slug}&beat=${beat}&entry=gallery`,
      'https://ci.computer/core', 'https://ci.computer/download',
    ],
  })), { root });
});

test('only the exact Server on a Stick store route accepts campaign links', () => {
  const product = 'https://ci.computer/store/p/server-on-a-stick';
  const check = (link: string) => assertCampaignHomes([{ ...visible, campaignLinks: [link] }], { root });
  check(product);
  check(product + '?utm_source=uncloud&utm_campaign=seraphine#details');
  for (const link of [
    'http://ci.computer/store/p/server-on-a-stick', '//ci.computer/store/p/server-on-a-stick',
    'https://shop.ci.computer/store/p/server-on-a-stick', 'https://ci.computer.example/store/p/server-on-a-stick',
    'https://ci.computer@other.example/store/p/server-on-a-stick', 'https://other.example@ci.computer/store/p/server-on-a-stick',
    'https://ci.computer:444/store/p/server-on-a-stick', '/store/p/server-on-a-stick',
    'https://ci.computer/store', 'https://ci.computer/store/p/core', 'https://ci.computer/store/p/Server-on-a-stick',
    'https://ci.computer/store/other/../p/server-on-a-stick', 'https://ci.computer/store/p/%73erver-on-a-stick',
    product + '/', product + '/extra', product + '-bundle', product + '%2Fextra',
  ]) assert.throws(() => check(link), /Unknown campaign destination/, link);
});

test('full-catalogue opt-in still checks family/home pairs', () => {
  assert.throws(() => assertCampaignHomes([hidden], { root }), /adeniran-folake.*--all-homes/);
  assertCampaignHomes([hidden], { root, allHomes: true });
  for (const allHomes of [false, true]) {
    for (const house of ['aurora', 'unknown', '']) {
      assert.throws(() => assertCampaignHomes([{ ...visible, house }], { root, allHomes }), /brennan-steve/);
    }
  }
});

test('a published cut cannot point to a hidden or mismatched destination', () => {
  for (const link of [
    '/family/adeniran', '/homes/asymmetry.html', '/family/%61deniran?family=brennan',
    '/room-creator?house=aurora&family=brennan', '/room-creator.html?house=seraphine&house=asymmetry',
    '/family/brennan?beat=missing', '/family/brennan?member=missing',
  ]) assert.throws(() => assertCampaignHomes([{ ...visible, campaignLinks: [link] }], { root }), /campaign/);
});

test('discovery stays library-wide, dry runs check only the selection, and a bad batch makes no requests', async t => {
  const adsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ci-campaign-homes-'));
  t.after(() => fs.rmSync(adsDir, { recursive: true, force: true }));
  const options: ExportOptions = {
    root, adsDir, manifestPath: path.join(adsDir, 'manifest.json'), apply: true,
    brandId: 'CI0', campaign: 'Test', platforms: [], baseUrl: 'https://example.invalid',
  };
  function add(cut: string, plan?: object) {
    fs.writeFileSync(path.join(adsDir, cut + '.mp4'), 'video');
    fs.writeFileSync(path.join(adsDir, cut + '.report.json'), JSON.stringify({ cut, plan, record: {}, gates: { errors: [] } }));
  }
  add(visible.cutId);
  add(hidden.cutId);
  const items = discoverVideos(options);
  assert.deepEqual(items.map(i => i.family), [hidden.family, visible.family]);
  const transport = new BrandStudioHttpTransport(options.baseUrl);
  const list = t.mock.method(transport, 'listCampaigns', async () => { throw new Error('unexpected request'); });
  await assert.rejects(publishBatch(options, items.reverse(), transport), /adeniran-folake/);
  assert.equal(list.mock.callCount(), 0);
  assert.ok(!fs.existsSync(options.manifestPath));

  const dryRun = (...args: string[]) => main(['--ads-dir', adsDir, '--manifest', options.manifestPath, '--dry-run', ...args]);
  assert.equal(await dryRun('--family', visible.family), 0);
  await assert.rejects(dryRun('--max', '1'), /adeniran-folake/);
  assert.equal(await dryRun('--all-homes'), 0);
  add('brennan-scene-01', { slug: 'brennan', cta: { url: '/family/adeniran' } });
  await assert.rejects(dryRun('--cut', 'brennan-scene-01'), /family\/adeniran/);
  assert.ok(!fs.existsSync(options.manifestPath));
});
