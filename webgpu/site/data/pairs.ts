// "What do you rent today?": which app stands beside which service, and which of those pairs a page may show.
import { countLine, featuredOf, placeTypes, proofOf, readPlan } from '../../../scripts/story/lib/lander.mts';
import type { FamilyLite, Proof, StoryFull } from '../../../scripts/story/lib/lander.mts';
import { buildPairIndex, findOf, pairKey, stripOf } from '../../../scripts/story/lib/pairs.mts';
import type { AppLite, Pair, ServiceLite, StripChip } from '../../../scripts/story/lib/pairs.mts';
import { loadCategories } from '../../../scripts/story/lib/categories.mts';
import type { Category } from '../../../scripts/story/lib/categories.mts';
import { appName } from './apps.ts';
import { bans } from './claims.ts';
import { homes } from './homes.ts';
import type { Family } from './homes.ts';
import { ROOT, readJson } from './repo.ts';

export type { Category, Pair, StripChip };
const plan = readPlan(ROOT);
const services = readJson<{ services: ServiceLite[] }>('content/story/services.json').services;
const apps = readJson<{ apps: AppLite[] }>('content/story/catalog-apps.json').apps;
const stories = homes.map(h => h.family.file as unknown as StoryFull);

export const pairs = buildPairIndex({ stories, services, apps, plan, bans });
const held = new Set(plan.hold), named = new Map(services.flatMap(s => [s.name, ...s.aliases].map((n): [string, string] => [n.toLowerCase(), s.id])));
/** May a page set this app beside this service? Not when counsel has not cleared the pair (the plan's `hold`), nor when a copy rule stops the words: `how` is what the page is about to say. The list of apps prints the store's own comparisons and does not ask. */
export const mayCompare = (app: string, service: string, how: 'alternative to' | 'replaces' = 'alternative to'): boolean =>
  !held.has(pairKey(named.get(service.replace(/\s*\(.*?\)\s*/g, ' ').trim().toLowerCase()) ?? '', app)) && !bans.some(ban => ban.test(`${appName(app)} ${how} ${service}`));
/** The first of an app's alternatives a page may name. */
export const besides = (app: string, alternatives: readonly string[]): string | undefined => alternatives.find(a => mayCompare(app, a));
/** The ten rows of the ledger: the services most families did without. */
export const strip: StripChip[] = stripOf(pairs, plan);
export const categories: Category[] = loadCategories(ROOT).categories;
export const categoriesOf = (f: Family): string[] =>
  categories.filter(c => f.people.some(p => c.personas.includes(p.archetype))).map(c => c.id);

const lite: FamilyLite[] = homes.map(h => ({
  slug: h.family.slug, house: h.id, surname: h.family.surname, title: h.family.label, personas: h.family.people.map(p => p.archetype).filter(Boolean),
}));
const lighting = Object.fromEntries(homes.map(h => [h.id, readJson<{ lighting?: { preset?: string } }>(`content/houses/${h.id}.json`).lighting?.preset ?? 'unknown']));
export const featured: string[] = featuredOf({ families: lite, stories, index: pairs, plan, categories, services, apps, lighting }).slugs;

const found = proofOf(plan, stories, pairs).proof;
if (!found) throw new Error('No moment in content/story/lander.json may be shown as the front page proof');
export const proof: Proof = found;
/** "Thirty-six homes, each with a fictional family." */
export const count: string = countLine(homes.length, homes.length);
export const kinds: Record<string, string> = placeTypes(homes, plan).of;
/** The words a search finds a family by, through its pairs. */
export const searchWords = (f: Family): string => findOf(pairs, f.slug);
export const familyPairs = (f: Family): Pair[] => pairs.byFamily.get(f.slug) ?? [];
