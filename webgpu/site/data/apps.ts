// The apps: their name in our catalogue, the store's own label for them, and their real logo and screenshot.
import { costNote, disclosure as privacyLabel, listing, priceLine } from '../../../assets/story/app-stories.ts';
import type { Listing } from '../../../assets/story/app-stories.ts';
import { mayShow } from '../../../assets/story/store-now.mjs';
import type { AppMedia, CiShot, MediaManifest, MediaShot } from '../../../scripts/story/lib/media.mts';
import { readJson } from './repo.ts';

export { costNote, listing, priceLine, privacyLabel };
export type { Listing, MediaShot, CiShot };
interface CatalogApp { id: string; name: string; kind?: string; replaces?: string[]; storySafe?: string; inLiveStore?: boolean }

export const catalog: ReadonlyMap<string, CatalogApp> =
  new Map(readJson<{ apps: CatalogApp[] }>('content/story/catalog-apps.json').apps.map(a => [a.id, a]));
const feed = readJson<{ checked: string; apps: Listing[] }>('content/story/hub-listings.json');
export const listings: ReadonlyMap<string, Listing> = new Map(feed.apps.filter(a => mayShow(a.id)).map(a => [a.id, a]));
export const checked: string = feed.checked;
export const media = readJson<MediaManifest>('content/story/app-media.json');

export const appName = (id: string): string => catalog.get(id)?.name ?? listings.get(id)?.name ?? id;
export const appMedia = (id: string): AppMedia | undefined => media.apps[id];
export const hubShot = (id: string): CiShot => {
  const found = media.ci.hub.find(s => s.id === id);
  if (!found) throw new Error(`app-media.json has no Companion Hub screenshot ${id}`);
  return found;
};
export const accountShot = (id: string): CiShot => {
  const found = media.ci.portal.find(s => s.id === id);
  if (!found) throw new Error(`app-media.json has no account screenshot ${id}`);
  return found;
};
/** Two apps are packaged by us and made by someone else: the credit claims.json asks for. */
const UPSTREAM: Record<string, string> = { 'ci-hermes': 'From Nous Research', 'ci-openclaw': 'From the OpenClaw Foundation' };
export const makerNote = (id: string): string =>
  UPSTREAM[id] ?? (catalog.get(id)?.kind === 'first-party' ? 'By Companion Intelligence' : '');
export const checkedOn: string = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
  .format(new Date(`${feed.checked}T00:00:00Z`));
