import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { loadDesign } from './load-design.mjs';

/** The design of a home or an office that is made with the kit: src/scene/homes/<id>.ts. Where there is one, it is what counts, and the file published for that id may still be an older home. */
export function designFile(app, id) {
  const file = join(app, 'src/scene/homes', `${id}.ts`);
  return /^[\w-]+$/.test(id) && existsSync(file) && /from '\.\/kit'/.test(readFileSync(file, 'utf8')) ? file : null;
}

/**
 * What a word on the command line stands for: a house file (.json), a module that exports house files or designs (.ts, .mjs), or the id of a home or an office. An id means its
 * design if it has one, and `say` is told so; the published file of such a home is tested by its path. `server` is the Vite server that modules are loaded with.
 * Gives the house files, each with the people of its design.
 */
export async function housesOf(server, app, asked, say = console.log) {
  const out = [], read = (file) => ({ spec: JSON.parse(readFileSync(file, 'utf8')) });
  const inside = async (file, name) => {
    const found = Object.values(await loadDesign(server, file)).map((v) => ({ spec: v?.spec ?? v, people: v?.spec && v.people })).filter((v) => Array.isArray(v.spec?.levels));
    if (found.length === 0) throw new Error(`${name} holds no home`);
    return found;
  };
  for (const name of asked) {
    const design = designFile(app, name), published = join(app, 'public/homes', `${name}.json`);
    if (name.endsWith('.json')) out.push(read(resolve(name)));
    else if (/\.(ts|mjs)$/.test(name)) out.push(...await inside(resolve(name), name));
    else if (design) {
      say(`${name}: tested as it is designed, in src/scene/homes/${name}.ts${existsSync(published) ? ` (as it is published: public/homes/${name}.json)` : ''}`);
      out.push(...await inside(design, name));
    } else if (existsSync(published)) out.push(read(published));
    else {
      const office = (await server.ssrLoadModule('/src/scene/office/index.ts')).officeOf(name);
      if (!office) throw new Error(`There is no design, home or office called ${name}`);
      out.push({ spec: office.spec });
    }
  }
  return out;
}
