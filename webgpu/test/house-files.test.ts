import { resolve } from 'node:path';
import { expect, it } from 'vitest';
// @ts-expect-error scripts carry no types
import { designFile, housesOf } from '../scripts/house-files.mjs';

const app = resolve(import.meta.dirname, '..'), asked: string[] = [], said: string[] = [];
/** Loads nothing, and remembers what it was asked for. */
const server = { ssrLoadModule: async (file: string) => { asked.push(file); return file.endsWith('office/index.ts') ? { officeOf: (id: string) => (id === 'an-office' ? { spec: { id, levels: [] } } : undefined) } : { design: { spec: { id: 'made', levels: [] }, people: ['somebody'] }, other: 3 }; }, ssrFixStacktrace: () => {} };
const housesFor = (...names: string[]): Promise<{ spec: { id: string }; people?: unknown }[]> => housesOf(server, app, names, (text: string) => said.push(text)) as Promise<{ spec: { id: string }; people?: unknown }[]>;

it('takes the design of a home by its id and says so, though an older one is published under that id', async () => {
  expect(designFile(app, 'epiphany')).toBe(resolve(app, 'src/scene/homes/epiphany.ts'));
  expect(await housesFor('epiphany')).toEqual([{ spec: { id: 'made', levels: [] }, people: ['somebody'] }]);
  expect(asked).toEqual([resolve(app, 'src/scene/homes/epiphany.ts')]);
  expect(said[0]).toMatch(/^epiphany: tested as it is designed, in src\/scene\/homes\/epiphany\.ts/);
});

it('takes what is published for a home without a design, or by its path', async () => {
  // A module that is not made with the kit is no design, and neither is a path that leads out of the folder.
  expect(designFile(app, 'coastalHillside')).toBeNull(); expect(designFile(app, '../homes/epiphany')).toBeNull();
  asked.length = said.length = 0;
  const [home, same] = await housesFor('seraphine', 'public/homes/seraphine.json');
  expect(home!.spec.id).toBe('seraphine'); expect(same).toEqual(home); expect(asked).toEqual([]); expect(said).toEqual([]);
});

it('finds an office by its id, and says what does not exist', async () => {
  expect((await housesFor('an-office'))[0]!.spec.id).toBe('an-office');
  await expect(housesFor('nowhere')).rejects.toThrow('There is no design, home or office called nowhere');
});
