// @check-house node-test
// @check-house quick
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { BrandStudioHttpTransport, discoverVideos, main, publishBatch, socialCopy, planKey, type ExportOptions, type VideoExportItem } from './export-brand-studio.mts';

const item: VideoExportItem = {
  key: 'brennan-steve|brennan-steve.9x16.mp4|abc',
  filePath: '', fileName: 'brennan-steve.9x16.mp4', relativePath: 'video/ads/brennan-steve.9x16.mp4', sha256: 'abc', bytes: 4,
  cutId: 'brennan-steve', family: 'brennan', house: 'seraphine', member: 'steve', name: 'Steve', aspect: '9x16', width: 1080, height: 1920,
  durationS: 17.8, lighting: 'day', audio: 'none', hook: 'The session runs in the library', captions: ['The session runs on the Core.'], cta: 'See Companion Core', warnings: [],
};

const options: ExportOptions = {
  root: process.cwd(), adsDir: 'video/ads', manifestPath: '', brandId: 'CI0', campaign: 'Test campaign', baseUrl: 'http://brand-studio.test', platforms: ['Instagram', 'LinkedIn'], apply: true,
};

test('social copy carries the audited story and disclosure', () => {
  const copy = socialCopy(item);
  assert.match(copy, /session runs in the library/);
  assert.match(copy, /Fictional family, scripted scene, stylised 3D art/);
});

test('plan keys include the Brand Studio destination and platform set', () => {
  assert.equal(planKey(options, item), 'CI0|Test campaign|Instagram,LinkedIn|brennan-steve|brennan-steve.9x16.mp4|abc');
});

test('discovers scene-variant metadata from the render report when no ads manifest entry exists', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ci-vh-scene-export-'));
  const adsDir = path.join(dir, 'video', 'scenes');
  fs.mkdirSync(adsDir, { recursive: true });
  const fileName = 'seraphine-scene-01-library.9x16.r360.mp4';
  const filePath = path.join(adsDir, fileName);
  fs.writeFileSync(filePath, Buffer.from('scene-video'));
  fs.mkdirSync(path.join(dir, 'content', 'families'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'content', 'families', 'seraphine.json'), JSON.stringify({ house: 'seraphine' }));
  fs.writeFileSync(filePath.replace(/\.mp4$/, '.report.json'), JSON.stringify({
    cut: 'seraphine-scene-01-library',
    plan: { id: 'seraphine-scene-01-library', slug: 'seraphine', member: 'sam', name: 'Sam', hook: { text: 'A calm corner for a busy day' }, captions: ['The Core keeps the room in rhythm.'], cta: { label: 'Buy Companion Core', url: 'https://ci.computer/core' } },
    aspect: '9x16', record: { width: 360, height: 640, durationS: 17.1, lighting: 'day', audio: 'none' }, gates: { errors: [], warnings: [] },
  }));
  const found = discoverVideos({ ...options, root: dir, adsDir, manifestPath: path.join(dir, 'manifest.json') });
  assert.equal(found.length, 1);
  assert.equal(found[0].family, 'seraphine');
  assert.equal(found[0].house, 'seraphine');
  assert.equal(found[0].cta, 'Buy Companion Core');
  assert.match(socialCopy(found[0]), /Buy Companion Core/);
});

test('publishes one asset, topic, campaign tag, and one social row per platform', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ci-vh-brand-studio-'));
  const filePath = path.join(dir, item.fileName);
  fs.writeFileSync(filePath, Buffer.from('test'));
  const calls: string[] = [];
  const transport = {
    async listCampaigns() { calls.push('campaigns:list'); return []; },
    async createCampaign() { calls.push('campaigns:create'); return { id: 'campaign-1' }; },
    async uploadAsset() { calls.push('assets:upload'); return { asset: { id: 'asset-1' }, duplicateOf: null }; },
    async patchAsset(_brand: string, id: string, body: Record<string, unknown>) { calls.push(`assets:patch:${id}`); assert.equal(body.licence, 'own'); return { id }; },
    async createTopic() { calls.push('topic:create'); return { topic_id: 'topic-1' }; },
    async tagTopic(_brand: string, topicId: string, campaignId: string) { calls.push(`topic:tag:${topicId}:${campaignId}`); },
    async createSocial(_brand: string, body: Record<string, unknown>) { calls.push(`social:${body.platform}`); assert.equal(body.type, 'brand-product-news'); assert.match(String(body.image), /asset-1\/file$/); return { post_id: `${body.platform}-1` }; },
  };
  const result = await publishBatch({ ...options, root: dir, manifestPath: path.join(dir, 'manifest.json') }, [{ ...item, filePath }], transport);
  assert.equal(result.exported.length, 1);
  assert.deepEqual(calls, ['campaigns:list', 'campaigns:create', 'assets:upload', 'assets:patch:asset-1', 'topic:create', 'topic:tag:topic-1:campaign-1', 'social:Instagram', 'social:LinkedIn']);
  const saved = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
  assert.equal(saved.items[0].assetId, 'asset-1');
});

function uncloudFixture(t: test.TestContext, partial = false) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ci-uncloud-export-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const uncloud = path.join(root, 'render');
  const films = path.join(uncloud, 'films');
  const seriesPath = path.join(root, 'scripts/film/uncloud-series.json');
  fs.mkdirSync(films, { recursive: true });
  fs.mkdirSync(path.join(uncloud, 'captions'));
  fs.mkdirSync(path.dirname(seriesPath), { recursive: true });
  const series = JSON.parse(fs.readFileSync(new URL('./film/uncloud-series.json', import.meta.url), 'utf8'));
  const selected = partial ? series.filter(e => e.number === 1 && ['lakecabin', 'aurora'].includes(e.house)) : series;
  const files = selected.map(({ house, number, app }) => {
    const file = `${house}-${String(number).padStart(2, '0')}-${app}.mp4`;
    const bytes = Buffer.from('audited ' + file);
    fs.writeFileSync(path.join(films, file), bytes);
    const track = 'captions/' + file.replace(/\.mp4$/, '.vtt');
    const vtt = `WEBVTT\n\nNOTE Synthetic narration generated locally with Kokoro-82M.\n\n00:00:00.000 --> 00:00:01.000\n${app}\n`;
    fs.writeFileSync(path.join(uncloud, track), vtt);
    return {
      house, number, slug: app, file, bytes: bytes.length, anomalies: [],
      sha256: createHash('sha256').update(bytes).digest('hex'),
      captions: { file: track, sha256: createHash('sha256').update(vtt).digest('hex'), cues: 1 },
      format: { duration: '18.000000' },
      video: { decoded: true, codec_name: 'h264', width: 1080, height: 1920, duration: '18.000000', frames: 540, avg_frame_rate: '30/1' },
      audio: { decoded: true, codec_name: 'aac', sample_rate: '48000', channels: 2, duration: '18.010000' },
    };
  });
  const audit = {
    ok: true, partial, count: files.length, flagged_files: 0, anomalies: [] as unknown[], files,
    checks: { duration_s: 18, fps: 30, frames: 540, credits_seconds: [12, 18] },
  };
  const save = () => {
    fs.writeFileSync(seriesPath, JSON.stringify(series));
    fs.writeFileSync(path.join(uncloud, 'audit.json'), JSON.stringify(audit));
  };
  save();
  const config = { ...options, root, uncloud, apply: false, allowPartial: partial, manifestPath: path.join(root, 'manifest.json') };
  return { config, series, audit, films, save };
}

test('offline Uncloud manifest covers each canonical master and carries campaign copy, source and asset hashes', async t => {
  const { config, audit, films, series } = uncloudFixture(t);
  fs.writeFileSync(path.join(films, 'lakecabin-01-frigate-alternate.mp4'), 'unreviewed opening');
  const fetch = t.mock.method(globalThis, 'fetch', async () => { throw new Error('unexpected network request'); });
  const log = t.mock.method(console, 'log', () => {});
  const args = ['--uncloud', config.uncloud, '--manifest', config.manifestPath, '--dry-run', '--json'];
  assert.equal(await main(args), 0);
  const plan = JSON.parse(log.mock.calls[0].arguments[0]);
  assert.equal(plan.version, 1);
  assert.equal(plan.dryRun, true);
  assert.equal(plan.partial, false);
  assert.match(plan.source.gitSha, /^[\da-f]{40}$/);
  assert.equal(plan.source.seriesSha256, createHash('sha256').update(fs.readFileSync(new URL('./film/uncloud-series.json', import.meta.url))).digest('hex'));
  assert.equal(plan.items.length, 50);
  assert.equal(new Set(plan.items.map(i => i.cutId)).size, 50);
  const byId = (id: string) => plan.items.find(i => i.cutId === id);
  const lake = byId('lakecabin-01-frigate');
  const episode = series.find(e => e.app === 'frigate');
  assert.equal(lake.sha256, audit.files.find(f => f.slug === 'frigate').sha256);
  assert.equal(lake.family, 'chaudhry');
  assert.equal(lake.house, 'lakecabin');
  assert.equal(lake.aspect, '9x16');
  assert.equal(lake.durationS, 18);
  assert.equal(lake.hook, episode.hook);
  assert.equal(lake.caption, episode.caption ?? episode.payoff);
  assert.match(lake.captionTrack.relativePath, /captions\/lakecabin-01-frigate\.vtt$/);
  assert.equal(lake.captionTrack.sha256, audit.files.find(f => f.slug === 'frigate').captions.sha256);
  assert.ok(lake.audioVersion);
  assert.equal(lake.cta, 'Shop Core');
  assert.equal(lake.campaignUrl, 'https://ci.computer/core');
  assert.equal(lake.sceneUrl, 'https://homes.ci.computer/s/frigate');
  assert.equal(lake.storeUrl, 'https://hub.ci.computer/store/frigate');
  for (const cut of plan.items) {
    const source = series.find(e => cut.storeUrl.endsWith('/' + e.app));
    assert.equal(cut.alternative, source.alternative);
    assert.equal(cut.alternativesUrl, 'https://hub.ci.computer/store?category=alternatives');
    for (const text of [source.name, source.alternative, 'UnCloud your life.', cut.alternativesUrl, cut.sceneUrl, '$0', 'Other costs can apply.']) {
      assert.ok(cut.socialCopy.includes(text), cut.cutId + ' missing ' + text);
    }
  }
  assert.match(byId('aurora-03-stirling-pdf').socialCopy, /tracking disclosure/);
  assert.ok(lake.socialCopy.startsWith(episode.hook + '\n'));
  assert.ok(!lake.socialCopy.includes(episode.alternate));
  assert.match(lake.socialCopy, /Fictional family\. Real software\./);
  assert.match(lake.socialCopy, /Synthetic narration/);
  assert.equal(byId('aurora-01-home-assistant').family, 'halvorsen');
  assert.equal(byId('mesamariposa-01-audiomass').campaignUrl, 'https://ci.computer/download');
  assert.ok(byId('seraphine-01-paperless').socialCopy.includes('Explore Server on a Stick https://ci.computer/store/p/server-on-a-stick'));
  assert.equal(fetch.mock.callCount(), 0);
  assert.ok(!fs.existsSync(config.manifestPath));
  // A saved preview must never be mistaken for an importer receipt.
  fs.writeFileSync(config.manifestPath, JSON.stringify(plan));
  assert.equal(await main([...args, '--cut', lake.cutId]), 0);
  const rerun = JSON.parse(log.mock.calls[1].arguments[0]);
  assert.equal(rerun.items[0].key, lake.key);
  assert.equal(rerun.items[0].alreadyExported, false);
});

test('partial Uncloud audits require explicit pilot review and cannot reach the HTTP transport', async t => {
  const { config } = uncloudFixture(t, true);
  const args = ['--uncloud', config.uncloud, '--manifest', config.manifestPath];
  const fetch = t.mock.method(globalThis, 'fetch', async () => { throw new Error('unexpected request'); });
  const log = t.mock.method(console, 'log', () => {});
  await assert.rejects(main(args), /Partial Uncloud audit/);
  await assert.rejects(main([...args, '--apply', '--allow-partial']), /--apply/);
  await assert.rejects(main(['--uncloud', '--apply']), /Missing value/);
  await assert.rejects(main(['--dry-run', '--apply']), /--apply/);
  assert.equal(await main([...args, '--allow-partial', '--json', '--family', 'chaudhry']), 0);
  const plan = JSON.parse(log.mock.calls[0].arguments[0]);
  assert.equal(plan.partial, true);
  assert.deepEqual(plan.items.map(i => i.cutId), ['lakecabin-01-frigate']);
  const items = discoverVideos(config);
  assert.equal(items.length, 2);
  const transport = new BrandStudioHttpTransport(config.baseUrl);
  assert.deepEqual(await publishBatch(config, items, transport), { exported: [], skipped: [] });
  await assert.rejects(publishBatch({ ...config, apply: true }, items, transport), /offline only/);
  assert.equal(fetch.mock.callCount(), 0);
  assert.ok(!fs.existsSync(config.manifestPath));
});

test('Uncloud rejects changed masters and duplicate IDs even when a filter hides the affected cut', t => {
  const { config, audit, series, films, save } = uncloudFixture(t, true);
  const discover = () => discoverVideos({ ...config, cut: 'lakecabin-01-frigate' });
  const first = audit.files[0];
  const file = path.join(films, first.file);
  const original = fs.readFileSync(file);
  fs.writeFileSync(file, Buffer.alloc(original.length));
  assert.throws(discover, /changed since audit/);
  fs.writeFileSync(file, original);
  audit.files.push(first);
  audit.count++;
  save();
  assert.throws(discover, /Duplicate Uncloud cut ID/);
  audit.files.pop();
  audit.count--;
  series.push({ ...series[0], app: 'other-opening' });
  save();
  assert.throws(discover, /Duplicate Uncloud episode ID/);
});

test('Uncloud verifies the WebVTT sidecar for the same audited cut', t => {
  const { config, audit, save } = uncloudFixture(t, true);
  const track = audit.files[0].captions;
  fs.appendFileSync(path.join(config.uncloud, track.file), 'new copy');
  assert.throws(() => discoverVideos(config), /captions changed since audit/);
  track.file = audit.files[1].captions.file;
  save();
  assert.throws(() => discoverVideos(config), /mismatched audited captions/);
});

test('Uncloud fails closed on audit findings, noncanonical files, missing credits and invalid streams', t => {
  const { config, audit, save } = uncloudFixture(t, true);
  const original = structuredClone(audit);
  for (const [change, message] of [
    [() => audit.ok = false, /clean Uncloud/],
    [() => audit.flagged_files++, /clean Uncloud/],
    [() => audit.anomalies.push({ code: 'inventory' }), /clean Uncloud/],
    [() => audit.count++, /clean Uncloud/],
    [() => audit.partial = false, /all 50/],
    [() => audit.files[0].anomalies.push({ code: 'freeze' }), /flagged/],
    [() => audit.files[0].file = '../alternative.mp4', /Unexpected/],
    [() => audit.files[0].slug = 'other-app', /Unexpected/],
    [() => audit.files[1].sha256 = audit.files[0].sha256, /Duplicate Uncloud master/],
    [() => audit.checks.credits_seconds = [12, 15], /6s of credits/],
    [() => audit.files[0].format.duration = '21', /18s/],
    [() => audit.files[0].video.frames = 360, /18s/],
    [() => audit.files[0].video.duration = '12.000000', /18s/],
    [() => audit.files[0].video.width = 540, /1080x1920/],
    [() => audit.files[0].audio.decoded = false, /AAC/],
    [() => audit.files[0].audio.sample_rate = '44100', /48 kHz/],
  ] as const) {
    Object.assign(audit, structuredClone(original));
    change();
    save();
    assert.throws(() => discoverVideos(config), message);
  }
});

test('Uncloud preserves explicit caption and mix version and rejects missing or mismatched offers', t => {
  const { config, series, save } = uncloudFixture(t, true);
  const aurora = series.find(e => e.app === 'home-assistant');
  Object.assign(aurora, { caption: 'The lights dim.', audioVersion: 'mix-02' });
  save();
  const [item] = discoverVideos({ ...config, cut: 'aurora-01-home-assistant' });
  assert.deepEqual(item.captions, ['The lights dim.']);
  assert.equal(item.audio, 'mix-02');
  aurora.url = 'https://ci.computer/download';
  save();
  assert.throws(() => discoverVideos(config), /mismatched CTA/);
  aurora.url = 'https://ci.computer/store/p/server-on-a-stick-extra';
  save();
  assert.throws(() => discoverVideos(config), /campaign URL/);
  delete aurora.cta;
  save();
  assert.throws(() => discoverVideos(config), /missing cta/);
});
