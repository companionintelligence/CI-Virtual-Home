// Check with node --experimental-strip-types scripts/showcase-manifest.mts.
// Only after verifying existing images against the current inputs, add --adopt-reviewed [--house id,id].
// A normal portal:thumbs -- --showcase render records its own outputs.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { isDeepStrictEqual, parseArgs } from 'node:util';
import { showcase } from '../assets/showcase.ts';
import { ROOT } from './portal-lib.mts';

type Home = typeof showcase[number];
const directory = path.join(ROOT, 'portal', 'showcase');
const families = path.join(ROOT, 'content', 'families');
const sha = (bytes: Buffer | string) => createHash('sha256').update(bytes).digest('hex');

// These are also the actual shot arguments in build-thumbs. Gallery copy, player UI,
// demos and voice files never enter the standard tour's resting frame.
const exterior = {
  lakecabin: { angle: -32, elevation: 14, tod: 'golden', tight: 1.02 },
  mesamariposa: { angle: 32, elevation: 20, tod: 'day', tight: 1.02 },
  'studio-loft': { angle: -32, elevation: 16, tod: 'golden', tight: 1.19, lookY: 3.2 },
  aurora: { angle: 32, elevation: 18, tod: 'day', tight: 1.03 },
  seraphine: { angle: 32, elevation: 15, tod: 'golden', tight: 1.07, lookY: 1.5 },
};
const size = { res: '720', w: 1280, h: 720, maxKb: 150 };
export const compactSize = { w: 720, h: 405, quality: 0.8 };
export function showcaseShots(id: Home['id']) {
  return { outside: { ...size, ...exterior[id] }, inside: { ...size, tod: 'day' } };
}

// Bump for changes to the offline capture/encode recipe or scene code outside
// this stable set. A player bootstrap edit or a new Git HEAD cannot age a still.
const rendererRevision = 2;
function rendererSha() {
  const sources = ['house-builder.ts', 'hero-build.ts', 'rooms-build.ts', 'stairs.ts', 'floor-junctions.ts', 'featured-surfaces.ts', 'props/office.ts', 'props/soft.ts', 'props/procedural-art.ts', 'environment.ts', 'visibility.ts', 'shot-doors.ts',
    'story/runtime.ts', 'story/track.ts', 'vendor/three/three.module.min.js'];
  const page = fs.readFileSync(path.join(ROOT, 'room-creator.html'), 'utf8');
  const bootstrap = page.match(/result = houseBuilder\.build\(spec\);[\s\S]*?\} finally \{/);
  if (!bootstrap) throw new Error('Missing house geometry bootstrap for capture provenance');
  return sha(JSON.stringify([rendererRevision, ...sources.map(f => [f, sha(fs.readFileSync(path.join(ROOT, 'assets', f)))]),
    ['room-creator:geometry-bootstrap', sha(bootstrap[0])],
    ['scripts/build-thumbs.mts', sha(fs.readFileSync(path.join(ROOT, 'scripts/build-thumbs.mts')))]]));
}

function entry({ id, slug, beat }: Home, renderer: string, dir: string, familyDir: string) {
  const specSha = sha(fs.readFileSync(path.join(ROOT, 'content', 'houses', id + '.json')));
  const story = JSON.parse(fs.readFileSync(path.join(familyDir, slug + '.json'), 'utf8'));
  const lock = fs.readFileSync(path.join(familyDir, slug + '.bake.json'));
  const bake = JSON.parse(lock.toString());
  if (story.house !== id || story.slug !== slug || bake.slug !== slug || !story.beats.some(b => b.id === beat)
      || !Number.isFinite(bake.track?.beats?.[beat]?.rest)) throw new Error(`missing tour stop ${slug}/${beat} for ${id}`);
  if (bake.specSha !== specSha) throw new Error(`stale camera lock for ${slug}, run pnpm run story:bake first`);
  const files = Object.fromEntries(['', '-inside', '-small'].map(suffix => {
    const file = id + suffix + '.webp';
    const bytes = fs.readFileSync(path.join(dir, file));
    if (bytes.toString('ascii', 0, 4) !== 'RIFF' || bytes.toString('ascii', 8, 12) !== 'WEBP'
        || bytes.readUInt32LE(4) + 8 !== bytes.length) throw new Error(`invalid WebP: ${file}`);
    return [file, sha(bytes)];
  }));
  return { slug, beat, specSha, bakeSha: sha(lock), rendererSha: renderer, ...showcaseShots(id), compact: compactSize, files };
}

type Entry = ReturnType<typeof entry>;
type Manifest = { version: 1; homes: Record<string, Entry> };
function read(dir: string): Manifest {
  const data = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
  if (data?.version !== 1 || !data.homes || typeof data.homes !== 'object' || Array.isArray(data.homes))
    throw new Error('invalid showcase manifest');
  return data;
}

function differences(saved: Entry, current: Entry): string[] {
  if (!saved) return ['missing entry'];
  const { files, ...inputs } = current;
  const changes = Object.keys(inputs).filter(k => !isDeepStrictEqual(saved[k], inputs[k]));
  for (const file of Object.keys(files)) if (saved.files?.[file] !== files[file]) changes.push(file);
  return changes;
}

// The portal checks the bytes it actually copied, against the source manifest.
export function checkShowcaseManifest(dir = directory, images = dir, familyDir = families): string[] {
  const issues: string[] = [];
  try {
    const { homes } = read(dir), renderer = rendererSha();
    for (const id of Object.keys(homes)) if (!showcase.some(h => h.id === id)) issues.push(`unexpected home ${id}`);
    for (const home of showcase) {
      try {
        const changed = differences(homes[home.id], entry(home, renderer, images, familyDir));
        if (changed.length) issues.push(`${home.id}: ${changed.join(', ')}`);
      } catch (err) { issues.push(`${home.id}: ${(err as Error).message}`); }
    }
  } catch (err) { issues.push((err as Error).message); }
  return issues;
}

// A partial render must never sign off other homes. Resizing alone must also
// preserve the existing proof for both full-size views and their inputs.
export function recordShowcase(ids: string[], dir = directory, compactOnly = false): void {
  const selected = showcase.filter(h => ids.includes(h.id));
  if (!selected.length || selected.length !== new Set(ids).size) throw new Error(`Unknown showcase selection: ${ids}`);
  const file = path.join(dir, 'manifest.json');
  // A fresh --out can start with one house. Validation still requires the full published set.
  const preserve = compactOnly || (selected.length < showcase.length && fs.existsSync(file));
  const manifest: Manifest = preserve ? read(dir) : { version: 1, homes: {} };
  const renderer = rendererSha();
  for (const home of selected) {
    const current = entry(home, renderer, dir, families);
    if (compactOnly) {
      const stale = differences(manifest.homes[home.id], current).filter(k => k !== 'compact' && k !== home.id + '-small.webp');
      if (stale.length) throw new Error(`${home.id}: rerender without --compact-only (${stale.join(', ')})`);
    }
    manifest.homes[home.id] = current;
  }
  fs.writeFileSync(file, JSON.stringify(manifest, null, 2) + '\n');
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  const { values } = parseArgs({ options: { 'adopt-reviewed': { type: 'boolean' }, house: { type: 'string' } } });
  if (values['adopt-reviewed']) recordShowcase(values.house?.split(',') ?? showcase.map(h => h.id));
  const issues = checkShowcaseManifest();
  if (issues.length) { console.error('Stale showcase previews:\n' + issues.join('\n')); process.exitCode = 1; }
  else console.log(`Showcase previews verified for ${showcase.length} homes`);
}
