// Which of the apps that we name the store offers: content/story/store-now.json. What may be shown today is decided by assets/story/store-now.mjs, which
// reads this list. Only yes or no goes into it, with the commit and its day; whatever else the store says about an app stays in the store. The catalogue
// (content/story/catalog-apps.json) carries the same answer for its own apps as `inLiveStore`, so both are written here and cannot disagree.
//
//   pnpm run story:store                        reads the store, writes both and says what changed for us
//   pnpm run story:store --check                is every app that we name in the list, do both files agree, and do they say what the store says?
//                                               Exits 1 if not. Without a checkout of the store beside this one, the last is not asked
//   ... --repo <dir>, or $CI_MARKETPLACE_DIR    the CI-Marketplace checkout; --ref <ref>: which commit of it (origin/main)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { XR_APPS } from '../../assets/story/store-now.mjs';
import { applyDiff, countsOf, diffCatalog, renderDiff } from './lib/catalog-diff.mts';
import { ROOT, type CatalogFile } from './lib/context.mts';
import { findStore, isOffered, readStore } from './lib/marketplace.mts';

const LIST = 'content/story/store-now.json', CATALOG = 'content/story/catalog-apps.json', LISTINGS = 'content/story/hub-listings.json', SERVICES = 'content/story/services.json';
const NOTE = 'Whether the store offers each app that we name. Written by scripts/story/store-now.mts (pnpm run story:store) and read through assets/story/store-now.mjs: a scene, a user story or an app that is not offered stays written and is shown nowhere.';
export interface StoreNow { v: 1; note: string; /** The day of the store. */ day: string; /** Its commit. */ store: string; apps: Record<string, boolean> }

const read = <T,>(file: string): T => JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8'));
const write = (file: string, what: unknown): void => fs.writeFileSync(path.join(ROOT, file), `${JSON.stringify(what, null, 1)}\n`);

/** Every app that a page, a walk or a story can name: the catalogue, which holds the lives, the families and the casts, the listings with an example each, and what stands beside a service. */
export function namedApps(): string[] {
  const ids = (file: string): string[] => read<{ apps: { id: string }[] }>(file).apps.map((a) => a.id);
  return [...new Set([...ids(CATALOG), ...ids(LISTINGS), ...read<{ services: { apps: string[] }[] }>(SERVICES).services.flatMap((s) => s.apps), ...Object.values(XR_APPS)])].sort();
}

/** What is wrong with the two files as they are, without looking at the store. */
export function faultsOf(list: StoreNow, catalog: CatalogFile): string[] {
  const missing = namedApps().filter((id) => typeof list.apps[id] !== 'boolean'), apart = [...catalog.apps, ...(catalog.excluded ?? [])].filter((a) => a.id in list.apps && (a.inLiveStore !== false) !== list.apps[a.id]).map((a) => a.id);
  return [
    ...(missing.length ? [`${LIST} does not know ${missing.join(', ')}`] : []), ...(apart.length ? [`${LIST} and ${CATALOG} disagree about ${apart.join(', ')}`] : []),
    ...(JSON.stringify(catalog.meta?.counts) === JSON.stringify(countsOf(catalog)) ? [] : [`the counts of ${CATALOG} are not those of its lists`]),
  ];
}

function main(): void {
  const args = process.argv.slice(2), value = (name: string): string | undefined => { const i = args.indexOf(name); return i < 0 ? undefined : args[i + 1]; };
  const check = args.includes('--check'), repo = findStore(value('--repo')), named = namedApps(), catalog = read<CatalogFile>(CATALOG);
  const list = fs.existsSync(path.join(ROOT, LIST)) ? read<StoreNow>(LIST) : null, store = repo ? readStore(repo, value('--ref')) : null;
  const now = store && Object.fromEntries(named.map((id) => [id, isOffered(store.manifests.get(id))]));
  if (check) {
    const faults = list ? faultsOf(list, catalog) : [`there is no ${LIST}`];
    for (const [id, offered] of Object.entries(now ?? {})) if (list && id in list.apps && list.apps[id] !== offered) faults.push(`${id} is ${offered ? 'offered' : 'not offered'} by the store of ${store!.day} (${store!.commit})`);
    if (faults.length) { console.error(`${faults.join('\n')}\nRun pnpm run story:store.`); process.exit(1); }
  } else {
    if (!store) { console.error('There is no CI-Marketplace checkout beside this one. Name it with --repo <dir>.'); process.exit(2); }
    const live = [...store.manifests.values()].filter(isOffered);
    write(LIST, { v: 1, note: NOTE, day: store.day, store: store.commit, apps: now! } satisfies StoreNow);
    write(CATALOG, applyDiff(catalog, live, store.day));
    console.log(renderDiff(diffCatalog(catalog, live, store.manifests)));
    for (const [id, offered] of Object.entries(now!)) if (list && id in list.apps && list.apps[id] !== offered) console.log(`${id} is ${offered ? 'offered again' : 'no longer offered'}`);
  }
  const waiting = named.filter((id) => !(now ?? list!.apps)[id]);
  console.log(`${named.length} apps${store ? ` in the store of ${store.day} (${store.commit})` : `, as the store had them on ${list!.day}; it is not on this computer, so nobody asked it today`}. ${waiting.length ? `Not offered: ${waiting.join(', ')}` : 'All are offered.'}`);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
