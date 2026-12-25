// Draws every home's little house (public/brand/houses/<id>.svg closed, <id>-open.svg without its roof, <id>-roof.svg the roof alone) and writes down its rooms by storey and the one each moment is told in
// (site/data/rooms.json). It takes about a minute. Run it after a change to a home, to where a story is told, or to the drawing itself: pnpm site:houses
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { runnerImport } from 'vite';

const app = resolve(import.meta.dirname, '../..'), out = join(app, 'public/brand/houses');
const load = async file => (await runnerImport(join(app, 'site', file), { configFile: false, root: app, logLevel: 'error' })).module;
const { homes, EMPTY_LOT } = await load('data/homes.ts'), { planned } = await load('scripts/plan.ts');
mkdirSync(out, { recursive: true });
const known = homes.map(({ id, family }) => {
  const { closed, open, roof, lot, ...rooms } = planned(id, family.slug);
  for (const [name, svg] of [[id, closed], [`${id}-open`, open], [`${id}-roof`, roof], ...(id === EMPTY_LOT ? [['empty-lot', lot]] : [])]) writeFileSync(join(out, `${name}.svg`), svg);
  return [id, rooms];
});
writeFileSync(join(app, 'site/data/rooms.json'), `{\n${known.map(([id, rooms]) => ` ${JSON.stringify(id)}: ${JSON.stringify(rooms)}`).join(',\n')}\n}\n`);
console.log(`${known.length} little houses, the rooms of ${known.reduce((n, [, { moments }]) => n + Object.keys(moments).length, 0)} moments`);
