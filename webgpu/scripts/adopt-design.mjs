// Puts a new design in the place of an old home: node scripts/adopt-design.mjs <id>...
// Takes out what was measured or placed in the old one and is wrong in the new: where one stands in its rooms and at its stories, its pictures' cameras, the things its stories brought, what stood in the
// neighbours' rooms. Then builds what follows from the design, and says which stories have lost their place. What takes a browser or longer is named at the end. It takes about a minute, says what it is
// doing, and does all or nothing: a design with faults changes no file, and what is cut off or fails is put back as it was.
import './help.mjs';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { readDesigns, stopsOf } from './designs.mjs';

const ids = process.argv.slice(2), app = resolve(import.meta.dirname, '..'), at = (...p) => join(app, ...p), json = (file) => JSON.parse(readFileSync(file, 'utf8'));
if (ids.length === 0) throw new Error('Which design? node scripts/adopt-design.mjs <id>...');
/** Takes one entry out of a file of many, and leaves every other line as it is. */
function drop(file, key) {
  const text = readFileSync(file, 'utf8'), start = text.search(new RegExp(`^ {1,2}"${key}":`, 'm'));
  if (start < 0) return false;
  let end = text.indexOf('{', start), depth = 0;
  do { const c = text[end++]; if (c === '{') depth++; else if (c === '}') depth--; } while (depth > 0);
  const last = !/^\s*,/.test(text.slice(end)), before = last ? text.slice(0, start).replace(/,\s*$/, '\n') : text.slice(0, start), after = last ? text.slice(end).replace(/^\n?/, '') : text.slice(end).replace(/^\s*,\n?/, '');
  JSON.parse(before + after);
  writeFileSync(file, before + after);
  return true;
}
const { families } = json(at('../content/story/casting.json')), designs = new Map([...await readDesigns(), ...await readDesigns(undefined, 'office')]);
for (const id of ids) if (!designs.has(id)) throw new Error(`There is no src/scene/homes/${id}.ts`);

/** Every file that this program or the ones it starts may change, as it is now: whole folders, so that a file more that one of them writes some day is put back as well. */
const list = (folder, depth = 0) => (existsSync(at(folder)) ? readdirSync(at(folder), { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? (depth > 0 ? list(join(folder, f.name), depth - 1) : []) : [join(folder, f.name)])) : []);
const touched = () => [...['scripts', 'src/scene/homes'].flatMap((folder) => list(folder).filter((f) => f.endsWith('.json'))), ...list('src/scene/office'), ...list('stage', 1), ...list('public/homes'), ...list('public/stories', 2), ...list('public/brand/houses'), ...list('site/data')];
const before = new Map(touched().map((f) => [f, readFileSync(at(f))]));
let done = false, child = null;
const back = () => {
  if (done) return;
  done = true;
  for (const f of touched()) if (!before.has(f)) rmSync(at(f));
  for (const [f, was] of before) if (!existsSync(at(f)) || !readFileSync(at(f)).equals(was)) { mkdirSync(dirname(at(f)), { recursive: true }); writeFileSync(at(f), was); }
  console.log('Not finished: every file is as it was before.');
};
process.on('exit', back);
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, () => { child?.kill(); child?.once('close', () => process.exit(1)); if (!child) process.exit(1); });

for (const id of ids) {
  const design = designs.get(id);
  const office = design.spec.use === 'office', slug = office ? id : families.find((f) => f.house === id)?.slug, gone = [['landings', id], ['cameras', slug], ['stills', id]].filter(([file, key]) => key && drop(at('scripts', `${file}.json`), key)).map(([file]) => `scripts/${file}.json`);
  const stage = at('stage', `${id}.json`), { kept, lost } = stopsOf(id, design.spec);
  if (lost.length > 0) { if (kept.length > 0) writeFileSync(stage, `${JSON.stringify({ ...json(stage), stops: Object.fromEntries(kept) }, null, 2)}\n`); else rmSync(stage); gone.push(`stage/${id}.json`); }
  if (existsSync(at('stage/rooms', `${id}.json`))) { rmSync(at('stage/rooms', `${id}.json`)); gone.push(`stage/rooms/${id}.json`); }
  console.log(`${id}: ${gone.length > 0 ? `taken out of ${gone.join(', ')}` : 'nothing of the old home was left'}`);
  if (office) adopt(id);
  if (lost.length > 0) console.log(`  ${lost.length} stops of its stories have lost what they showed: ${lost.join(', ')}`);
}
/** An office is part of the program: its design is listed beside the older ones, in whose place it stands. */
function adopt(id) {
  const file = at('src/scene/office/designed.ts'), text = readFileSync(file, 'utf8'), name = /export const (\w+) = /.exec(readFileSync(at('src/scene/homes', `${id}.ts`), 'utf8'))?.[1];
  if (!name || text.includes(`'../homes/${id}'`)) return;
  writeFileSync(file, text.replace("import type { Office,", `import { ${name} } from '../homes/${id}';\nimport type { Office,`).replace(/\n\];\s*$/, `\n  fromDesign(${name}),\n];\n`));
}
const run = (what, script, ...more) => new Promise((ok, fail) => {
  const from = Date.now();
  child = spawn(process.execPath, ['--no-warnings', '--experimental-strip-types', at(script), ...more], { stdio: 'inherit', cwd: app });
  child.on('close', (code) => { child = null; if (code === 0) { console.log(`  ${what}: ${Math.round((Date.now() - from) / 1000)} s`); ok(); } else fail(new Error(`${script} ended with ${code}`)); });
});
await run('public copies of the homes', 'scripts/build-homes.mjs'); await run('stories', 'scripts/build-stories.mjs');
// The site draws no little house of an office. Without an id the program would draw them all.
const homes = ids.filter((id) => designs.get(id).spec.use !== 'office');
if (homes.length > 0) await run('little houses', 'site/scripts/houses.mjs', ...homes);
done = true;
console.log(`Then, in this order: pnpm aim:rooms ${ids.join(' ')}; pnpm aim:tours; pnpm bake:light ${ids.join(' ')}; node scripts/render-stills.mjs ${ids.join(' ')} --propose`);
