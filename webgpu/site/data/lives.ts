// The lives: who lives and works in the county, from content/lives (its README.md is the format). This is the one place that reads them.
// A place shows its life once its home has a design in which every scene finds its thing; until then it keeps the story of before (content/families).
// LIVES=all shows every life that can be read, whatever its home: for work on the pages, and for tests.
import fs from 'node:fs';
import path from 'node:path';
import { HERMES_NOTE, OPENCLAW_WEB_NOTE } from '../../../assets/story/types.ts';
import type { Archetype, Runtime } from '../../../assets/story/types.ts';
import { asOffered } from '../../../assets/story/store-now.mjs';
import { appName, catalog } from './apps.ts';
import { designs, houseFile } from './designs.ts';
import { mayCompare } from './held.ts';
import { ROOT, exists, readJson } from './repo.ts';

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] as const;
export type Month = (typeof MONTHS)[number];
export type Kind = 'family' | 'company';
export type XrProduct = 'Companion Scan' | 'Compass' | 'Atlas' | 'Photo Time Machine' | 'Companion Spatial' | 'Avatar';

export interface Look { build: string; hair: string; clothes: string; carries: string; moves: string }
export interface Job { title: string; at: string; since: string; week: string; tools: string[]; people: string; hard: string; proud: string }
/** `dialogue` is written as "Name: line", by the person and the companion. */
export interface Companion { name: string; runtime: Runtime; character: string; does: string; never: string; dialogue: string[] }
export interface LifePerson {
  id: string; name: string; age: number; role: string; archetype: Archetype | null;
  look: Look; past: string; job: Job | null; loves: string[]; avoids: string[]; habits: string[]; worry: string | null; wish: string | null;
  with: { id: string; how: string }[]; says: string[]; /** What they rented, and the day it stopped being all right. */ before: string | null; companion: Companion | null;
}
export interface LifeRoom { id: string; name: string; for: string[]; m2: number; beside: string[]; light: string; needs: string; feel: string }
/** `room` is a room or "garden", `whose` a person, "all" or "guest". */
export interface Thing { id: string; thing: string; room: string; at: string; whose: string; why: string; use: string; carried?: boolean }
/** `room` is a room, "garden" or "away"; `at` the id of a thing or words. What is said is said by the first of `who`. */
export interface Hour { from: string; to: string; who: string[]; room: string; at: string; doing: string; says?: string }
export interface Scene {
  id: string; title: string; when: string; who: string[]; room: string; /** The thing it happens at. */ at: string; happens: string;
  app: string | null; service: string | null; why: string | null; agent: string | null; approval: string | null; xr: { product: XrProduct; sees: string } | null;
}
export interface ThreadBeat { month: Month; what: string; turn?: 'wrong' | 'funny' }
export interface UserStory { as: string; situation: string; want: string; 'so that': string; app: string; good: string }
export interface Life {
  v: 1; slug: string; place: string; kind: Kind; logline: string; /** Paragraphs, with an empty line between them. */ story: string;
  object: { thing: string; room: string; why: string }; thread: { question: string; beats: ThreadBeat[] };
  people: LifePerson[];
  home: { rooms: LifeRoom[]; outside: string; arrival: string; changed: string; rituals: string[]; sounds: string[]; unfinished: string[] };
  /** The first of them is the object. */ things: Thing[];
  /** A household has a weekday and a weekend, a company a weekday and a Friday. */ hours: { weekday: Hour[]; weekend?: Hour[]; friday?: Hour[] };
  scenes: Scene[]; userStories: UserStory[];
}

/** The cast of every place, whether its life is written yet or not. What fleet.json says to the writers alone is not here. */
export interface CastEntry {
  slug: string; place: string; displayName: string; tone: string; house: string; thread: string; object: string;
  people: { id: string; name: string; age: number; archetype: Archetype | null; job: string; passion: string; contradiction: string; tie: string }[];
}
export interface Crossing { who: string[]; fact: string }
export interface CountyMonth { month: Month; weather: string; dates: string[] }
interface Fleet { families: CastEntry[]; companies: CastEntry[]; crossings: Crossing[]; calendar: CountyMonth[] }

const FOLDER = 'content/lives', fleet = readJson<Fleet>(`${FOLDER}/fleet.json`);
const kindOf = new Map<string, Kind>([...fleet.families.map((f): [string, Kind] => [f.slug, 'family']), ...fleet.companies.map((c): [string, Kind] => [c.slug, 'company'])]);
export const cast: ReadonlyMap<string, CastEntry> = new Map([...fleet.families, ...fleet.companies].map(({ slug, place, displayName, tone, house, thread, object, people }) => [slug, { slug, place, displayName, tone, house, thread, object, people }]));
export const crossings: readonly Crossing[] = fleet.crossings;
export const county: readonly CountyMonth[] = fleet.calendar;

// ---- reading and checking ---------------------------------------------------------------------------------------------
const clock = /^([01]\d|2[0-4]):([0-5]\d)$/;
/** "07:20" as minutes after midnight. */
export const minutes = (time: string): number => { const [, h, m] = clock.exec(time) ?? []; return h === undefined ? NaN : Number(h) * 60 + Number(m); };

/** What would break a page. The words, their number and their tone are the business of scripts/check-lives.mjs. */
export function faultsOf(life: Life, entry?: CastEntry): string[] {
  const out: string[] = [], object = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
  if (!object(life)) return ['is not an object'];
  const lists: [string, unknown][] = [['people', life.people], ['things', life.things], ['scenes', life.scenes], ['userStories', life.userStories], ['home.rooms', life.home?.rooms], ['thread.beats', life.thread?.beats], ['hours.weekday', life.hours?.weekday]];
  for (const [name, list] of lists) if (!Array.isArray(list) || list.length === 0 || !list.every(object)) out.push(`${name} is missing`);
  for (const [name, list] of [['home.rituals', life.home?.rituals], ['home.sounds', life.home?.sounds], ['home.unfinished', life.home?.unfinished]] as const) if (!Array.isArray(list)) out.push(`${name} is missing`);
  for (const [name, text] of [['logline', life.logline], ['story', life.story], ['object', life.object?.thing], ['object.why', life.object?.why], ['thread.question', life.thread?.question]] as const) if (!text) out.push(`${name} is missing`);
  if (out.length > 0) return out;
  if (entry && (life.slug !== entry.slug || life.place !== entry.place)) out.push(`is ${life.slug} in ${life.place}, fleet.json has ${entry.slug} in ${entry.place}`);
  const people = new Set(life.people.map(p => p.id)), rooms = new Set([...life.home.rooms.map(r => r.id), 'garden']), things = new Set(life.things.map(t => t.id));
  const known = (where: string, ids: readonly string[] | undefined, among: ReadonlySet<string>): void => { if (!Array.isArray(ids)) out.push(`${where} is missing`); else for (const id of ids) if (!among.has(id)) out.push(`${where}: ${id} is unknown`); };
  for (const p of life.people) {
    if (!p.name || !p.look || !p.past || !Array.isArray(p.says) || !Array.isArray(p.habits) || !Array.isArray(p.loves) || !Array.isArray(p.avoids)) out.push(`people.${p.id} is not finished`);
    known(`people.${p.id}.with`, p.with?.map(w => w.id), people);
    if (p.companion && !Array.isArray(p.companion.dialogue)) out.push(`people.${p.id}.companion is not finished`);
  }
  for (const r of life.home.rooms) { known(`home.rooms.${r.id}.beside`, r.beside, rooms); known(`home.rooms.${r.id}.for`, r.for, people); if (!(r.m2 > 0)) out.push(`home.rooms.${r.id} has no size`); }
  for (const t of life.things) known(`things.${t.id}`, [t.room], rooms);
  for (const [day, rows] of daysOf(life)) for (const h of rows) {
    if (!(minutes(h.from) < minutes(h.to))) out.push(`hours.${day}.${h.from} is not a stretch of time`);
    known(`hours.${day}.${h.from}`, h.who, people); if (h.room !== 'away') known(`hours.${day}.${h.from}`, [h.room], rooms);
  }
  for (const s of life.scenes) { known(`scenes.${s.id}`, s.who, people); known(`scenes.${s.id}`, [s.room], rooms); known(`scenes.${s.id}`, [s.at], things); known(`scenes.${s.id}`, [s.agent, s.approval].filter(x => x !== null), people); if (s.app && !catalog.has(s.app)) out.push(`scenes.${s.id}: the app ${s.app} is unknown`); }
  for (const b of life.thread.beats) if (!MONTHS.includes(b.month)) out.push(`thread: ${b.month} is no month`);
  return out;
}

/** The days a life tells by the hour, with the words for them. */
export type Day = 'weekday' | 'weekend' | 'friday';
export const dayNames: Record<Day, string> = { weekday: 'A weekday', weekend: 'The weekend', friday: 'A Friday' };
export const daysOf = (life: Life): [Day, Hour[]][] => (['weekday', 'weekend', 'friday'] as const).flatMap((d): [Day, Hour[]][] => (life.hours[d]?.length ? [[d, life.hours[d]!]] : []));

/** Lives that are there and cannot be shown, with the reason: several people write them at once, and half a file is normal. */
export const broken = new Map<string, string[]>();
function load(): Map<string, Life> {
  const out = new Map<string, Life>();
  for (const [slug, kind] of kindOf) {
    const file = path.join(ROOT, FOLDER, kind === 'company' ? 'companies' : '', `${slug}.json`);
    if (!fs.existsSync(file)) continue;
    let life: Life;
    try { life = JSON.parse(fs.readFileSync(file, 'utf8')) as Life; } catch (error) { broken.set(slug, [`is not JSON: ${(error as Error).message}`]); continue; }
    const faults = faultsOf(life, cast.get(slug));
    if (faults.length > 0) broken.set(slug, faults); else out.set(slug, asOffered(life));
  }
  return out;
}
/** Every life that is written, by its slug, in the order of the cast. A page asks for `shownLife` instead. */
export const lives: ReadonlyMap<string, Life> = load();
const byPlace = new Map([...lives.values()].map(l => [l.place, l]));

// ---- which place shows its life ----------------------------------------------------------------------------------------
export const everyLife: boolean = process.env.LIVES === 'all';
/** The things of its life that a design has a place for: those it names a place for, what carries their name in the garden, and the Core wherever it stands. Undefined while the home has no design. */
export function namedIn(place: string): ReadonlySet<string> | undefined {
  if (!designs[place] || !exists(houseFile(place))) return undefined;
  const { places = [], site = [] } = readJson<{ places?: { id: string }[]; site?: { id?: unknown }[] }>(houseFile(place));
  return new Set([...places, ...site].map(p => p.id).filter(id => typeof id === 'string').concat(designs[place].core ? ['core', 'companion-core'] : []));
}
/** The things a scene happens at that the design has no place for. Undefined: there is no design yet. */
export function lacking(life: Life): string[] | undefined {
  const there = namedIn(life.place);
  return there && [...new Set(life.scenes.map(s => s.at))].filter(id => !there.has(id));
}
/** Every scene of the life can be told in the home as it is designed today. */
export const fits = (life: Life): boolean => lacking(life)?.length === 0;
const shown = (life: Life | undefined): Life | undefined => (life && (everyLife || fits(life)) ? life : undefined);
/** The life a place shows today, by the id of its home or office. */
export const lifeAt = (place: string): Life | undefined => shown(byPlace.get(place));
/** The same by the slug of the household or company. */
export const shownLife = (slug: string): Life | undefined => shown(lives.get(slug));
export const shownLives: readonly Life[] = [...lives.values()].filter(l => shown(l));

// ---- names -------------------------------------------------------------------------------------------------------------
/** The households of the cast, and those that stand apart: they have no story of the old homes. */
const casting = readJson<{ families: { slug: string; surname?: string }[]; apart?: { slug: string; surname?: string; address: { line: string; place: string } }[] }>('content/story/casting.json');
const surnames = new Map([...casting.families, ...casting.apart ?? []].map(f => [f.slug, f.surname]));
export const surnameOf = (slug: string): string => surnames.get(slug) ?? slug.charAt(0).toUpperCase() + slug.slice(1);
/** "The Haddads" are a household, "Reelwick" is a company. */
export const calledOf = (slug: string): string => (kindOf.get(slug) === 'company' ? cast.get(slug)!.displayName : `The ${surnameOf(slug)}${/(?:s|x|z|ch|sh)$/.test(surnameOf(slug)) ? 'es' : 's'}`);
/** One family and one letter: three homes that show what they did with the farmhouse. A page where they stand together says so, or a reader meets the same four people three times and does not know why. */
export const ANSWERS: readonly (readonly [slug: string, did: string])[] = [['brennan', 'they said yes'], ['brennan-hollin', 'they sold it and bought a house that fits'], ['brennan-merrow', 'they gave it to the parish and stayed']];
export const ANSWER = 'One family, one letter about a farmhouse, and three answers to it.';
/** The same, told apart where several households share a surname: "The Brennans of Wrenfield". */
export const labelOf = (slug: string): string => (kindOf.get(slug) === 'family' && [...kindOf].filter(([s, k]) => k === 'family' && surnameOf(s) === surnameOf(slug)).length > 1 && addressOf(slug) ? `${calledOf(slug)} of ${addressOf(slug)!.town}` : calledOf(slug));
/** Where a household's or company's page is, from the root. */
export const pathOf = (slug: string): string => `${kindOf.get(slug) === 'company' ? 'company' : 'family'}/${slug}`;
export const kindOfSlug = (slug: string): Kind | undefined => kindOf.get(slug);
export const personIn = (life: Life, id: string): LifePerson | undefined => life.people.find(p => p.id === id);
export const thingIn = (life: Life, id: string): Thing | undefined => life.things.find(t => t.id === id);
/** "The garden", "Away", or the name the household has for a room. */
export const roomNameIn = (life: Life, id: string): string => (id === 'garden' ? 'Outside' : id === 'away' ? 'Away' : life.home.rooms.find(r => r.id === id)?.name ?? id);
interface AuthoredFamily { family: { address: { line: string; place: string } }; members: { id: string; colour?: string }[] }
const authored = (slug: string): AuthoredFamily | undefined => (exists(`content/families/${slug}.json`) ? readJson<AuthoredFamily>(`content/families/${slug}.json`) : undefined);
const officePlan = new Map(readJson<{ companies: { slug: string; address: string; place: string }[] }>('content/story/office-cast-plan.json').companies.map(c => [c.slug, c]));
/** The street and the town, from the household's or the company's own file; a new household has them once its file is written. */
export function addressOf(slug: string): { line: string; town: string } | undefined {
  const own = authored(slug)?.family.address ?? casting.apart?.find(f => f.slug === slug)?.address, office = officePlan.get(slug);
  return own ? { line: own.line, town: own.place } : office && { line: office.address, town: office.place };
}
/** The colour of a person's disc: the one they have in the walk, or one by their place in the household. */
export function colourOf(life: Life, id: string): string {
  return authored(life.slug)?.members.find(m => m.id === id)?.colour ?? `chart-${life.people.findIndex(p => p.id === id) % 5 + 1}`;
}
/** What a person's disc says: the first letter of the name, or two where somebody else here has the same one. */
export function initialOf(life: Life, id: string): string {
  const name = Array.from(personIn(life, id)?.name ?? id);
  return name.slice(0, life.people.some(p => p.id !== id && Array.from(p.name)[0] === name[0]) ? 2 : 1).join('');
}
export const paragraphs = (text: string): string[] => text.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);

// ---- when --------------------------------------------------------------------------------------------------------------
/** The scenes by month, in the order of the year. One that names no month belongs to the one before it: a life tells them in order. */
export function scenesByMonth(life: Life): Map<Month, Scene[]> {
  const out = new Map<Month, Scene[]>();
  let last: Month = 'January';
  for (const s of life.scenes) { last = whenOf(s.when).month ?? last; out.set(last, [...(out.get(last) ?? []), s]); }
  return out;
}
export interface When { /** Minutes after midnight. */ minutes: number; month?: Month }
/** "07:20 on the first Monday in January". Three gales and a half-term name no month: the gale is the one of March. */
export function whenOf(text: string): When {
  const time = /\b(?:[01]\d|2[0-3]):[0-5]\d\b/.exec(text)?.[0] ?? '12:00', month = MONTHS.find(m => new RegExp(`\\b${m}\\b`).test(text)) ?? (/\bgale\b/.test(text) ? 'March' : undefined);
  return { minutes: minutes(time), ...(month && { month }) };
}
export type CountyEvent = { slug: string; kind: 'thread'; text: string; turn?: 'wrong' | 'funny' } | { slug: string; kind: 'scene'; scene: Scene; minutes: number };
export interface MonthOfCounty extends CountyMonth { events: CountyEvent[]; crossings: Crossing[] }
/** What happens in which month in which house, among the lives given, and the crossings that name the month. Those without one are in `timeless`. */
export function calendarOf(among: readonly Life[] = shownLives): { months: MonthOfCounty[]; timeless: Crossing[] } {
  const here = new Set(among.map(l => l.slug)), met = crossings.filter(c => c.who.some(slug => here.has(slug))), monthOf = (c: Crossing): Month | undefined => whenOf(c.fact).month;
  return {
    months: county.map(m => ({
      ...m, crossings: met.filter(c => monthOf(c) === m.month),
      events: among.flatMap((l): CountyEvent[] => [
        ...l.thread.beats.filter(b => b.month === m.month).map((b): CountyEvent => ({ slug: l.slug, kind: 'thread', text: b.what, ...(b.turn && { turn: b.turn }) })),
        ...l.scenes.flatMap((s): CountyEvent[] => { const when = whenOf(s.when); return when.month === m.month ? [{ slug: l.slug, kind: 'scene', scene: s, minutes: when.minutes }] : []; }),
      ]),
    })),
    timeless: met.filter(c => !monthOf(c)),
  };
}
/** The other places a place meets, with the fact that joins them. */
export const crossingsOf = (slug: string): { with: string[]; fact: string }[] => crossings.filter(c => c.who.includes(slug)).map(c => ({ with: c.who.filter(w => w !== slug), fact: c.fact }));

// ---- software in a scene -----------------------------------------------------------------------------------------------
const serviceNames = new Map(readJson<{ services: { id: string; name: string }[] }>('content/story/services.json').services.map(s => [s.id, s.name]));
export const serviceName = (id: string): string => serviceNames.get(id) ?? id;
/** What a scene runs on, in the words a page may print: the app and, where the two may stand side by side, the service it is an alternative to. */
export interface SceneApp { id: string; name: string; /** A page writes "<name>, alternative to <against>". */ against?: string }
export function appOf(scene: Pick<Scene, 'app' | 'service'>): SceneApp | undefined {
  if (!scene.app) return undefined;
  const against = scene.service && mayCompare(scene.app, serviceName(scene.service)) ? serviceName(scene.service) : undefined;
  return { id: scene.app, name: appName(scene.app), ...(against && { against }) };
}
/** The companion that prepares a scene, with its person. */
export function agentOf(life: Life, scene: Scene): { name: string; runtime: Runtime; person: LifePerson } | undefined {
  const person = scene.agent ? personIn(life, scene.agent) : undefined;
  return person?.companion ? { name: person.companion.name, runtime: person.companion.runtime, person } : undefined;
}
export type Print = 'hermes' | 'openclaw' | 'names' | 'drawn';
/** The sentences that belong beside a scene. "names" stands in the footer of every page (names-logos-owners); the others stand at the scene. */
export function printOf(life: Life, scene: Scene): Print[] {
  const runtime = agentOf(life, scene)?.runtime, out: Print[] = [];
  if (scene.app === 'ci-hermes' || runtime === 'Hermes') out.push('hermes');
  if (scene.app === 'ci-openclaw' || runtime === 'OpenClaw') out.push('openclaw');
  if (appOf(scene)?.against) out.push('names');
  if (scene.xr) out.push('drawn');
  return out;
}
export const printText: Record<Exclude<Print, 'names'>, string> = { hermes: HERMES_NOTE, openclaw: OPENCLAW_WEB_NOTE, drawn: 'A drawing, not a recording.' };
