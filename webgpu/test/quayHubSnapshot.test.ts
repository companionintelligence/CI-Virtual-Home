import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { checkedOn, costNote, listings, priceLine, privacyLabel } from '../site/data/apps';
import { mayCompare } from '../site/data/held';
import { jobs } from '../src/harbour/uncloud';

const dir = join(import.meta.dirname, '../public/quay-tools');
const read = (name: string): unknown => JSON.parse(readFileSync(join(dir, name), 'utf8'));
const tasks = Object.values(jobs);

it('publishes exactly four independent Hub reads for each of the six resident tasks', () => {
  expect(tasks).toHaveLength(6);
  const files = tasks.flatMap(({ slug }) => ['privacy', 'alternatives', 'costs', 'setup'].map(tool => slug + '-' + tool + '.json'));
  expect(readdirSync(dir).sort()).toEqual(files.sort());
});

const catalog = JSON.parse(readFileSync(join(import.meta.dirname, '../../content/story/catalog-apps.json'), 'utf8')) as {
  meta: { generated: string };
  apps: { id: string; name: string; version: string; archs: string[]; caveats: { kind: string; text: string }[] }[];
};
it.each(tasks)('isolates the $app Hub price and package fields and retains each source date', ({ slug: id, app }) => {
  expect(listings.get(id)).toMatchObject({ name: app, price: 0, model: 'free' });
  expect(read(id + '-costs.json')).toStrictEqual({ id, checkedOn, priceLine, costNote });
  const item = catalog.apps.find(a => a.id === id)!;
  expect(item.name).toBe(app);
  expect(read(id + '-setup.json')).toStrictEqual({
    id, checkedOn: new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(catalog.meta.generated)),
    version: item.version, archs: item.archs, hardware: item.caveats.filter(c => c.kind === 'hardware').map(c => c.text),
  });
});

it.each(tasks)('keeps the $app label separate from its approved $service alternatives', ({ slug: id, app, service }) => {
  const current = listings.get(id)!;
  expect(current.name).toBe(app);
  expect(current.deprecated).toBeFalsy();
  expect(current.alternatives).toContain(service);
  expect(mayCompare(id, service)).toBe(true);
  expect(read(id + '-privacy.json')).toStrictEqual({ id, checkedOn, privacy: privacyLabel(current) });

  const peers = [...listings.values()].filter((peer) => peer.id !== id && !peer.deprecated &&
    peer.alternatives.includes(service) && mayCompare(peer.id, service));
  expect(read(id + '-alternatives.json')).toStrictEqual({
    id, checkedOn, service, apps: peers.slice(0, 6).map(({ id, name }) => ({ id, name })),
  });
});
