// Gives companions their new names: carries content/story/companion-names.json out in every file that holds a name.
//
//   pnpm run story:names               writes the new names; running it again changes nothing
//   pnpm run story:names --list        shows every place it would change, with the words around it, and writes nothing
//   pnpm run story:names --check       writes nothing and exits 1 while an old name still stands somewhere
//   ... --root <folder>                works on another checkout than this one
//
// Several of the old names are ordinary words, and other households use them as such: a recipe service is called Paprika,
// and a child in class two is nicknamed Quince. So a name is only ever changed inside its own household. Which household a
// piece of text belongs to is told by the path (content/lives/voss.json, content/acts/corner-penthouse.json) or, in a file
// about many of them, by the entry around the text (its slug, home, house or place, or a key such as "voss/takumi").
// Only whole words with a capital letter change, possessives with them. Ids such as living-marlow are addresses and stay.
//
// The files it knows: content/{story,lives,people,acts,families}, webgpu/public/{stories,companions,acts}, and the table of
// colors in webgpu/src/people/character.ts, which is keyed by name: a companion keeps its color when its name changes.
// Folders that a branch does not have are passed over. Some of these files are built from others and have to be built again
// afterwards, because a greeting, for one, is drawn from the name. The script says which builders to run.
import fs from 'node:fs';
import path from 'node:path';

export interface NewName { home: string; person: string; old: string; new: string; why: string }
interface Change { file: string; where: string; from: number; old: string; new: string; around: string }
type Path = (string | number)[];

const args = process.argv.slice(2), rootAt = args.indexOf('--root');
const ROOT = rootAt >= 0 ? path.resolve(args[rootAt + 1] ?? '.') : path.resolve(import.meta.dirname, '..', '..');
const LIST = args.includes('--list'), CHECK = args.includes('--check');
const read = (file: string): string => fs.readFileSync(path.join(ROOT, file), 'utf8');

const NAMES: NewName[] = JSON.parse(read('content/story/companion-names.json')).names;

/** Every word that stands for a household as a whole (its slug, the id of its place), and every companion, with the slug. */
const homes = new Map<string, string>(), ofCompanion = new Map<string, string>();
{
  const plan = JSON.parse(read('content/story/cast-plan.json')), offices = JSON.parse(read('content/story/office-cast-plan.json'));
  for (const home of [...plan.families, ...(plan.apart ?? []), ...offices.companies] as { slug: string; house: string; members: { companion?: string }[] }[]) {
    homes.set(home.slug, home.slug).set(home.house, home.slug);
    for (const member of home.members) if (member.companion) ofCompanion.set(member.companion, home.slug);
  }
  for (const name of NAMES) {
    if (!homes.has(name.home)) throw new Error(`companion-names.json: no household "${name.home}" in the cast plans`);
    ofCompanion.set(name.old, name.home).set(name.new, name.home);
  }
}

/** The changes that a piece of text of one household needs. `at` is where the text begins in its file. */
function changesIn(text: string, home: string | undefined, file: string, where: string, at: number): Change[] {
  return NAMES.filter((name) => name.home === home).flatMap((name) => [...text.matchAll(new RegExp(`(?<![\\w-])${name.old}(?![\\w-])`, 'g'))].map((hit) => ({
    file, where, from: at + hit.index, old: name.old, new: name.new, around: text.slice(Math.max(0, hit.index - 60), hit.index + name.old.length + 50).replaceAll('\n', ' '),
  })));
}

/** Where the texts of a JSON file stand, and the way to each. Keys are left out. The file itself is never written anew, so its lines stay as they are. */
function textsOf(json: string): { from: number; to: number; way: Path }[] {
  const found: { from: number; to: number; way: Path }[] = [];
  let i = 0;
  const space = (): void => { while (/\s/.test(json[i] ?? '')) i++; };
  const text = (): [number, number] => { const from = ++i; while (json[i] !== '"') i += json[i] === '\\' ? 2 : 1; return [from, i++]; };
  const value = (way: Path): void => {
    space();
    if (json[i] === '"') { const [from, to] = text(); found.push({ from, to, way }); }
    else if (json[i] === '{' || json[i] === '[') {
      const list = json[i++] === '[';
      for (let n = 0; ; n++) {
        space();
        if (json[i] === ',') { i++; space(); }
        if (json[i] === ']' || json[i] === '}') { i++; break; }
        let step: string | number = n;
        if (!list) { const [from, to] = text(); step = JSON.parse(`"${json.slice(from, to)}"`) as string; space(); i++; }
        value([...way, step]);
      }
    } else while (i < json.length && !/[\s,\]}]/.test(json[i]!)) i++;
  };
  value([]);
  return found;
}

/** The household of the entry that lies closest around one text. */
function homeAround(data: unknown, way: Path): string | undefined {
  let home: string | undefined, at = data as Record<string | number, unknown>;
  for (const step of way) {
    if (!Array.isArray(at)) for (const key of ['place', 'house', 'home', 'family', 'household', 'slug']) if (typeof at[key] === 'string') home = homes.get(at[key]) ?? home;
    if (typeof step === 'string') home = homes.get(step.split('/')[0]!) ?? home;
    at = at[step] as typeof at;
  }
  return home;
}

/** The household that a file is about, if it is about one. */
function homeOfFile(file: string): string | undefined {
  const own = /^(?:content\/(?:lives|lives\/companies|acts|families)|webgpu\/public\/(?:stories|companions|acts))\/([\w-]+)(?:\.json$|\/)/.exec(file);
  return own ? homes.get(own[1]!) : undefined;
}

function changesOf(file: string): Change[] {
  const text = read(file), home = homeOfFile(file);
  if (!NAMES.some((name) => text.includes(name.old))) return [];
  if (file.endsWith('.json')) {
    const data: unknown = JSON.parse(text);
    return textsOf(text).flatMap(({ from, to, way }) => changesIn(text.slice(from, to), home ?? homeAround(data, way), file, way.join('.'), from));
  }
  if (home) return changesIn(text, home, file, '', 0);
  // content/people/said.txt: a line "<home> / <companion>", and under it what that companion says.
  let at = 0, now: string | undefined;
  return text.split('\n').flatMap((line, n) => {
    const head = /^\S.* \/ ([A-Z][a-z]+)$/.exec(line), from = at;
    if (head) now = ofCompanion.get(head[1]!);
    at += line.length + 1;
    return changesIn(line, now, file, `line ${n + 1}`, from);
  });
}

/** The colors of the companions on the walk: each keeps its own under the new name, and the table stays in the order of the alphabet. */
function recolored(code: string): string {
  return code
    .replace(/(const HUES: Record<string, number> = \{\n)([\s\S]*?)(\n\};)/, (all, open: string, table: string, close: string) => {
      const hues = [...table.matchAll(/([A-Z][a-z]+): (\d+)/g)].map((hit) => ({ was: hit[1]!, name: NAMES.find((name) => name.old === hit[1])?.new ?? hit[1]!, hue: hit[2]! }));
      if (hues.every((entry) => entry.was === entry.name)) return all;
      const lines: string[] = [''];
      for (const entry of hues.sort((a, b) => (a.name < b.name ? -1 : 1))) {
        if (lines.at(-1)!.length > 280) lines.push('');
        lines[lines.length - 1] += `${lines.at(-1) ? ' ' : '  '}${entry.name}: ${entry.hue},`;
      }
      return open + lines.join('\n') + close;
    })
    .replace('/** Families name their companions after what grows, what is baked and what rolls about in a drawer. Each has the color of that thing:', '/** The color of each companion\'s light. Many have the color of the thing they are named after; one that got another name has kept its color:');
}

const files: string[] = [];
const collect = (folder: string): void => {
  for (const entry of fs.existsSync(path.join(ROOT, folder)) ? fs.readdirSync(path.join(ROOT, folder), { withFileTypes: true }) : []) {
    const file = `${folder}/${entry.name}`;
    if (entry.isDirectory()) collect(file);
    else if (/\.(?:json|txt|vtt)$/.test(entry.name) && file !== 'content/story/companion-names.json') files.push(file);
  }
};
for (const folder of ['content/story', 'content/lives', 'content/people', 'content/acts', 'content/families', 'webgpu/public/stories', 'webgpu/public/companions', 'webgpu/public/acts']) collect(folder);

let places = 0, touched = 0;
for (const file of files.sort()) {
  const changes = changesOf(file);
  if (!changes.length) continue;
  places += changes.length; touched++;
  if (LIST) for (const change of changes) console.log(`${file}  ${change.where}\n    ${change.old} -> ${change.new}: ${change.around}`);
  else console.log(`${String(changes.length).padStart(5)}  ${file}`);
  if (LIST || CHECK) continue;
  let text = read(file);
  for (const change of changes.sort((a, b) => b.from - a.from)) text = text.slice(0, change.from) + change.new + text.slice(change.from + change.old.length);
  if (file.endsWith('.json')) JSON.parse(text);
  fs.writeFileSync(path.join(ROOT, file), text);
}
const colors = 'webgpu/src/people/character.ts';
if (fs.existsSync(path.join(ROOT, colors))) {
  const code = read(colors), next = recolored(code);
  if (next !== code) {
    places++; touched++;
    console.log(`       ${colors} (the table of colors)`);
    if (!LIST && !CHECK) fs.writeFileSync(path.join(ROOT, colors), next);
  }
}
/** What is built from the files above, on the branches that have it. */
const BUILDERS = ['scripts/story/build-casting.mts', 'webgpu/scripts/build-stories.mjs', 'webgpu/scripts/build-companions.mjs', 'webgpu/scripts/build-acts.mjs'].filter((file) => fs.existsSync(path.join(ROOT, file)));
if (places && !LIST && !CHECK && BUILDERS.length) console.log(`Now build again, in this order: ${BUILDERS.join(', ')}`);
console.log(places === 0 ? 'Every companion has its new name.' : LIST || CHECK ? `${places} places in ${touched} files still have an old name.` : `${places} places in ${touched} files changed.`);
if (CHECK && places) process.exitCode = 1;
