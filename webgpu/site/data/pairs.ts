// "What do you rent today?": which app stands beside which service, and which of those pairs a page may show.
import { houseFile } from './designs.ts';
import { countLine, featuredOf, placeTypes, proofOf, readPlan } from '../../../scripts/story/lib/lander.mts';
import type { FamilyLite, Proof, StoryFull } from '../../../scripts/story/lib/lander.mts';
import { buildPairIndex, findOf, stripOf } from '../../../scripts/story/lib/pairs.mts';
import type { AppLite, Pair, ServiceLite, StripChip } from '../../../scripts/story/lib/pairs.mts';
import { loadCategories } from '../../../scripts/story/lib/categories.mts';
import type { Category } from '../../../scripts/story/lib/categories.mts';
import { bans } from './claims.ts';
import { mayCompare } from './held.ts';
import { homes } from './homes.ts';
import type { Family } from './homes.ts';
import { ROOT, readJson } from './repo.ts';

export type { Category, Pair, StripChip };
export { mayCompare };
const plan = readPlan(ROOT);
const services = readJson<{ services: ServiceLite[] }>('content/story/services.json').services;
const apps = readJson<{ apps: AppLite[] }>('content/story/catalog-apps.json').apps;
const stories = homes.map(h => h.family.file as unknown as StoryFull);

export const pairs = buildPairIndex({ stories, services, apps, plan, bans });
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
const lighting = Object.fromEntries(homes.map(h => [h.id, readJson<{ lighting?: { preset?: string } }>(houseFile(h.id)).lighting?.preset ?? 'unknown']));
export const featured: string[] = featuredOf({ families: lite, stories, index: pairs, plan, categories, services, apps, lighting }).slugs;

/** Once every candidate of the plan belongs to a home that shows its life, the first service of the ledger has the place. Its scene says for itself what was before and after. */
function fromLives(): Proof | null {
  for (const chip of strip) for (const slug of pairs.byService.get(chip.service.id)?.find(p => p.app.id === chip.app.id)?.families ?? []) {
    const pair = pairs.byFamily.get(slug)?.find(p => p.service.id === chip.service.id && p.app.id === chip.app.id), beat = pair && stories.find(s => s.slug === slug)?.beats.find(b => b.id === pair.beats[slug]);
    if (pair && beat?.popup?.title) return { slug, beat: beat.id, title: beat.popup.title, before: '', after: '', chips: [], note: '', service: pair.service, app: pair.app };
  }
  return null;
}
const found = proofOf(plan, stories, pairs).proof ?? fromLives();
if (!found) throw new Error('No moment in content/story/lander.json may be shown as the front page proof');
export const proof: Proof = found;
/** "Thirty-six homes, each with a fictional family." */
export const count: string = countLine(homes.length, homes.length);
export const kinds: Record<string, string> = placeTypes(homes, plan).of;
/** The words a search finds a family by, through its pairs. */
export const searchWords = (f: Family): string => findOf(pairs, f.slug);
export const familyPairs = (f: Family): Pair[] => pairs.byFamily.get(f.slug) ?? [];
