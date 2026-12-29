// Optional artwork refresh from a local CI-App-Store clone. Normal builds use
// the checked-in files. Keep existing tour art and only fill the catalog gaps.
// Run node scripts/hub-icons.mjs /path/to/CI-App-Store with FFmpeg on PATH.
import './help.mjs';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
const store = resolve(process.argv[2] || '../../CI-App-Store');
process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const pin = 'aa4a5385e45613c8dbce6de13c30964198ece714';
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const existing = read('../content/story/app-media.json').apps;
const ids = new Set();
function collect(v) {
  if (!v || typeof v !== 'object') return;
  if (v.app?.id) ids.add(v.app.id);
  if (Array.isArray(v.apps)) {
    for (const a of v.apps) if (a.id) ids.add(a.id);
  }
  // Each acted scene instead has a dictionary keyed by listing ID.
  if (v.apps && !Array.isArray(v.apps)) for (const id of Object.keys(v.apps)) ids.add(id);
  for (const child of Object.values(v)) collect(child);
}
for (const folder of ['acts', 'quay-tools', 'stories']) {
  for (const f of readdirSync('public/' + folder)) if (f.endsWith('.json')) collect(read('public/' + folder + '/' + f));
}
const logos = {};
mkdirSync('public/app-icons', { recursive: true });
const git = (...args) => execFileSync('git', ['-C',store,...args], { maxBuffer: 24*1024**2 });
const files = new Set(git('ls-tree','-r','--name-only',pin,'apps').toString().split('\n'));
for (const id of [...ids].sort()) {
  if (!/^[\w-]+$/.test(id)) throw Error('Unexpected app id ' + id);
  if (existing[id]?.logo) { logos[id] = existing[id].logo.file; continue; }
  const path = ['png','jpg'].map(ext => 'apps/' + id + '/metadata/logo.' + ext).find(path => files.has(path));
  if (!path) throw Error('Missing source artwork for ' + id);
  const input = git('cat-file', 'blob', pin + ':' + path);
  const output = execFileSync('ffmpeg', ['-loglevel','error','-threads','1','-i','pipe:0','-vf','scale=80:80:force_original_aspect_ratio=decrease:flags=lanczos,format=rgba,pad=80:80:(ow-iw)/2:(oh-ih)/2:color=white@0','-frames:v','1','-quality','90','-threads','1','-f','webp','pipe:1'], { input });
  if (output.toString('ascii', 8, 12) !== 'WEBP') throw Error('Could not encode ' + id);
  logos[id] = 'app-icons/' + id + '.webp';
  writeFileSync('public/' + logos[id], output);
}
writeFileSync('src/ui/hubLogos.json', JSON.stringify(logos, null, 2) + '\n');
console.log(ids.size, 'Hub apps');
