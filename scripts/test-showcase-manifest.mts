// @check-house node-test
// @check-house quick
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { showcase } from '../assets/showcase.ts';
import { ROOT } from './portal-lib.mts';
import { checkShowcaseManifest, recordShowcase } from './showcase-manifest.mts';

const source = path.join(ROOT, 'portal', 'showcase');
const ids = showcase.map(h => h.id);
function fixture(t: TestContext) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'showcase-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.cpSync(source, dir, { recursive: true });
  const file = path.join(dir, 'manifest.json');
  return { dir, file, original: fs.readFileSync(file, 'utf8') };
}

test('the reviewed manifest verifies and regenerates byte-for-byte without a browser', t => {
  assert.deepEqual(checkShowcaseManifest(), []);
  const { dir, file, original } = fixture(t);
  fs.writeFileSync(file, 'null');
  assert.match(checkShowcaseManifest(dir).join(), /invalid showcase manifest/);
  recordShowcase(ids, dir);
  assert.equal(fs.readFileSync(file, 'utf8'), original);
});

test('the portal checks all three copied images, even if their sizes have not changed', t => {
  const { dir } = fixture(t);
  for (const suffix of ['', '-inside', '-small']) {
    const name = ids[0] + suffix + '.webp', file = path.join(dir, name);
    const bytes = fs.readFileSync(file);
    bytes[bytes.length - 1] ^= 1;
    fs.writeFileSync(file, bytes);
    assert.ok(checkShowcaseManifest(source, dir).join().includes(name));
    fs.copyFileSync(path.join(source, name), file);
  }
  fs.writeFileSync(path.join(dir, ids[0] + '.webp'), 'truncated');
  assert.throws(() => recordShowcase(ids, dir), /invalid WebP/);
});

test('stale inputs, unknown homes and missing records are reported together', t => {
  const { dir, file, original } = fixture(t);
  const data = JSON.parse(original), saved = data.homes[ids[0]];
  saved.outside.angle++;
  saved.inside.tod = 'night';
  saved.compact.quality = 1;
  for (const key of ['beat', 'slug', 'specSha', 'bakeSha', 'rendererSha']) saved[key] = 'changed';
  delete data.homes[ids[1]];
  data.homes.extra = saved;
  fs.writeFileSync(file, JSON.stringify(data));
  const issues = checkShowcaseManifest(dir).join('\n');
  for (const key of Object.keys(saved)) if (key !== 'files') assert.ok(issues.includes(key), key);
  assert.match(issues, /unexpected home extra/);
  assert.match(issues, /missing entry/);
});

test('a compact or partial refresh cannot approve stale full-size views or other homes', t => {
  const { dir, file, original } = fixture(t);
  const [first, second] = ids;
  const swap = (suffix: string) => fs.copyFileSync(path.join(source, second + suffix), path.join(dir, first + suffix));
  swap('-small.webp');
  recordShowcase([first], dir, true);
  assert.deepEqual(checkShowcaseManifest(dir), []);
  swap('-inside.webp');
  assert.throws(() => recordShowcase([first], dir, true), /without --compact-only/);
  fs.copyFileSync(path.join(source, first + '.webp'), path.join(dir, second + '.webp'));
  recordShowcase([first], dir);
  assert.deepEqual(checkShowcaseManifest(dir), [`${second}: ${second}.webp`]);
  assert.deepEqual(JSON.parse(fs.readFileSync(file, 'utf8')).homes[second], JSON.parse(original).homes[second]);
});
