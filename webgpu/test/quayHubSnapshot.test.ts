import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { checkedOn, listings, privacyLabel } from '../site/data/apps';
import { mayCompare } from '../site/data/held';
import { jobs } from '../src/harbour/uncloud';

const dir = join(import.meta.dirname, '../public/quay-tools');
const read = (name: string): unknown => JSON.parse(readFileSync(join(dir, name), 'utf8'));
const tasks = Object.values(jobs);

it('publishes exactly two independent Hub reads for each of the six resident tasks', () => {
  expect(tasks).toHaveLength(6);
  const files = tasks.flatMap(({ slug }) => [slug + '-privacy.json', slug + '-alternatives.json']);
  expect(readdirSync(dir).sort()).toEqual(files.sort());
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
