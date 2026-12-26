// Works out every scene of content/acts in its own home and fails where a home cannot give what is written: node scripts/check-acts.mjs [place]... [--times]
import './help.mjs';
import { execFile } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { createServer } from 'vite';

const root = new URL('..', import.meta.url).pathname, content = new URL('../../content/', import.meta.url).pathname, args = process.argv.slice(2), places = args.filter((a) => !a.startsWith('--')), json = (file) => JSON.parse(readFileSync(file, 'utf8'));
if (places.length === 0) {
  const all = readdirSync(`${content}acts`).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)), began = performance.now(), groups = Array.from({ length: 11 }, (_, i) => all.filter((_, k) => k % 11 === i)).filter((g) => g.length > 0);
  let failed = false;
  const run = (group) => new Promise((done) => execFile(process.execPath, ['--no-warnings', new URL(import.meta.url).pathname, ...group, ...args], { maxBuffer: 1e8 }, (error, out, err) => { failed ||= error !== null; done(out + (error && !out ? err : '')); }));
  const lines = (await Promise.all(groups.map(run))).join('').trimEnd();
  console.log(lines);
  console.log(`${all.length} places, ${(lines.match(/^  \S.* s\b/gm) ?? []).length} scenes, ${(lines.match(/^      /gm) ?? []).length} replacements, ${Math.round((performance.now() - began) / 1000)} s`);
  process.exit(failed ? 1 : 0);
}
const server = await createServer({ root, configFile: false, cacheDir: `${process.env.TMPDIR ?? tmpdir()}/check-acts-vite-${places[0]}`, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, resolve: { alias: [{ find: /^three$/, replacement: 'three/webgpu' }] }, optimizeDeps: { noDiscovery: true } });
try {
  const [{ planPlace }, { Site }, { placesIn }, { problemsOf }, { block }] = await Promise.all(['scene/planPlace', 'navigation/Site', 'people/places', 'acts/act', 'acts/blocking'].map((m) => server.ssrLoadModule(`/src/${m}.ts`)));
  const homes = new Set(readdirSync(`${root}public/homes`)), apps = new Set(['catalog-apps', 'hub-listings'].flatMap((f) => json(`${content}story/${f}.json`).apps.map((a) => a.id)));
  for (const id of places) {
    const act = json(`${content}acts/${id}.json`), problems = problemsOf(act);
    if (act.place !== id) problems.push(`place is ${act.place}, the file is ${id}.json.`);
    for (const s of act.scenes ?? []) if (s.app && !apps.has(s.app)) problems.push(`${s.id}: there is no app "${s.app}" in the catalog.`);
    if (/[\u2013\u2014!]|\bbeta\b/.test(JSON.stringify(act))) problems.push('A dash, an exclamation mark or the word beta is in the text.');
    console.log(id);
    if (problems.length > 0) { process.exitCode = 1; for (const p of problems) console.log(`    PROBLEM ${p}`); continue; }
    const options = { texelsPerMetre: 2 }, { plan } = planPlace(homes.has(`${id}.json`) ? { kind: 'house', source: json(`${root}public/homes/${id}.json`), options } : { kind: 'office', source: id, options }), { space } = new Site(plan, () => 0), own = await placesIn(plan, space);
    for (const scene of act.scenes) {
      const { seconds, endings, notes, room } = block(act, scene, { plan, space, places: own });
      console.log(`  ${scene.id}: ${room.name}, ${Math.round(seconds + Math.max(...endings.map((e) => e.seconds)))} s`);
      for (const note of notes) { process.exitCode = 1; console.log(`      ${note}`); }
      if (args.includes('--times')) for (const e of endings) console.log(`    ${Math.round(e.seconds)} s ${e.answer}`);
    }
  }
} finally { await server.close(); }
