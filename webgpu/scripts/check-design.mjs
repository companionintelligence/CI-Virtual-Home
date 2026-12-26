// Judges the plans of homes and offices as an architect would, in seconds and without a browser: node scripts/check-design.mjs <id | file.ts | file.json>... [--json] [--brief] [--people=<file>]
// An id means the home as it is designed, src/scene/homes/<id>.ts, where it has a design, and else as it is published. Every fault comes with its place, its measure, why it matters and what helps, and each home gets a mark from 0 to 10 for each heading of the audit. The rules are in src/scene/homes/rules,
// explained for architects in docs/RULES.md. Who lives there and sleeps where comes from the design itself, their work and wishes from content/lives, or else from content/story/casting.json; --people names a draft of either form. Ends with 1 if a must is broken.
import './help.mjs';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { createServer } from 'vite';
import { housesOf } from './house-files.mjs';

const { positionals: asked, values: { json, brief, people: draft, rule: only } } = parseArgs({ allowPositionals: true, options: { json: { type: 'boolean', default: false }, brief: { type: 'boolean', default: false }, people: { type: 'string' }, rule: { type: 'string' } } });
if (asked.length === 0) throw new Error('Which home? node scripts/check-design.mjs <id | file.ts | file.json>... [--json] [--brief] [--people=<file>], or "all"');
const app = resolve(import.meta.dirname, '..'), read = (file) => JSON.parse(readFileSync(file, 'utf8'));
const vite = await createServer({ root: app, configFile: false, cacheDir: join(process.env.VITE_CACHE ?? tmpdir(), 'check-design'), logLevel: 'silent', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true }, resolve: { alias: [{ find: /^three$/, replacement: 'three/webgpu' }] } });

/** The specs that a word on the command line stands for, each with the people of its design. What is printed for programs stays free of remarks. */
const specsOf = async (word) => (word === 'coastal-hillside' ? [{ spec: (await vite.ssrLoadModule('/src/scene/homes/coastalHillside.ts')).coastalHillside }] : housesOf(vite, app, [word], json ? () => {} : console.log));
async function everybody() {
  const { OFFICES } = await vite.ssrLoadModule('/src/scene/office/index.ts');
  return [...readdirSync(join(app, 'public/homes')).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)).filter((id) => Array.isArray(read(join(app, 'public/homes', `${id}.json`)).levels)), 'coastal-hillside', ...OFFICES.map((o) => o.id)].filter((id, i, all) => all.indexOf(id) === i);
}
const casting = read(join(app, '../content/story/casting.json'));
/** The lives that are written, and behind them their cast. */
const folder = join(app, '../content/lives'), files = existsSync(folder) ? readdirSync(folder, { recursive: true }).filter((f) => f.endsWith('.json')) : [];
const lives = [...files.filter((f) => f !== 'fleet.json').map((f) => read(join(folder, f))), ...(files.includes('fleet.json') ? read(join(folder, 'fleet.json')).families ?? [] : [])];
/** The household of a home, as its file is told. */
function householdOf(id) {
  const mine = (f) => f.house === id || f.place === id;
  const told = draft && read(draft), life = told ? told.families?.find(mine) ?? told : lives.find(mine), cast = [...casting.families, ...casting.apart ?? []].find(mine);
  if (life && (life.home || !life.people)) return life;
  // The cast of the lives has newer work for the same people, and casting.json who they are to each other.
  const work = life?.people && Object.fromEntries(life.people.map((p) => [p.name, p.job]));
  return cast && work ? { ...cast, members: cast.members.map((m) => ({ ...m, work: work[m.name] ?? m.work })) } : cast ?? life;
}

const { readSpec, readPeople, readDwellers, judge, RULES, HEADINGS } = await vite.ssrLoadModule('/src/scene/homes/rules/index.ts');
const LABEL = { arrival: 'Arrival', plan: 'Plan', proportion: 'Proportion', lightAndView: 'Light and view', outside: 'Outside', land: 'Land', furniture: 'Furniture', character: 'Character' };
const show = ({ id, name, findings, aside, needless, marks, mean, first, failed }) => {
  const line = (f) => `  ${f.weight.padEnd(6)} ${f.where}: ${f.what}${f.at ? ` [x ${f.at[0]}, z ${f.at[1]}]` : ''} (${f.rule})${brief ? '' : `\n         ${f.why} ${f.hint}`}`;
  console.log(`\n${name} (${id}): ${mean.toFixed(1)}   ${HEADINGS.map((h) => `${LABEL[h].toLowerCase()} ${marks[h].toFixed(1)}`).join('  ')}`);
  for (const h of HEADINGS) { const list = findings.filter((f) => f.heading === h && !(brief && f.weight === 'taste')); if (list.length > 0) console.log(`${LABEL[h]}\n${list.map(line).join('\n')}`); }
  if (aside.length > 0) console.log(`On purpose (because)\n${aside.map((f) => `  ${f.where}: ${f.what} (${f.rule})\n         ${f.because}`).join('\n')}`);
  if (needless.length > 0) console.log(`Reasons that are not needed any more: ${needless.join(', ')}`);
  console.log(`Would help most: ${first}`);
  for (const f of failed) console.log(`A rule failed, please report it: ${f}`);
};
let broken = false;
const all = [];
for (const word of asked.length === 1 && asked[0] === 'all' ? await everybody() : asked) for (const { spec, people } of await specsOf(word)) {
  const told = householdOf(spec.id), result = judge(readSpec(spec, people ? readDwellers(people, told) : readPeople(told)), only ? RULES.filter((r) => only.split(',').includes(r.id)) : RULES);
  broken ||= result.findings.some((f) => f.weight === 'must');
  if (json) all.push(result); else show(result);
}
if (json) console.log(JSON.stringify(all, null, 1));
await vite.close();
process.exitCode = broken ? 1 : 0;
