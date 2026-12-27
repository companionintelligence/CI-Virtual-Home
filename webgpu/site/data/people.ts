// Every grown-up of the site by what they do all day, when, whom they live with and what they rented. The page "Find somebody like you" sorts by it.
// What somebody does is read from the words of their job; the archetype decides only where the words do not.
import { leadOf, placeOf } from './county.ts';
import { homeById, homes } from './homes.ts';
import { ANSWERS, appOf, colourOf, initialOf, lifeAt, minutes, shownLives } from './lives.ts';
import type { Life, LifePerson } from './lives.ts';
import { momentsOf } from './moments.ts';

export const DOES = {
  mends: 'mend and build things', drives: 'drive or deliver', cares: 'look after people', teaches: 'teach or examine', screen: 'sit at a screen and build', words: 'work with words', draws: 'draw, print or play',
  sells: 'keep a shop or a firm', runs: 'organise other people', counts: 'count, check and sign', finds: 'measure and find out', house: 'keep the house and garden', learns: 'learn', retired: 'nothing, officially',
} as const;
export type Does = keyof typeof DOES;
export const WHEN = { early: 'before it gets light', night: 'at night', turns: 'at different hours every week', calls: 'when the telephone rings', home: 'at home', out: 'out of the house, by day' } as const;
export type When = keyof typeof WHEN;
export const WITH = { alone: 'by myself', two: 'with one other person', small: 'with small children', teens: 'with teenagers', old: 'with three generations', grown: 'with other grown-ups' } as const;
export type With = keyof typeof WITH;

/** The same said of somebody else. */
export const THIRD: Record<Does | When | With, string> = {
  mends: 'mends and builds things', drives: 'drives or delivers', cares: 'looks after people', teaches: 'teaches or examines', screen: 'sits at a screen and builds', words: 'works with words', draws: 'draws, prints or plays', sells: 'keeps a shop or a firm', runs: 'organises other people',
  counts: 'counts, checks and signs', finds: 'measures and finds out', house: 'keeps the house and garden', learns: 'learns', retired: 'does nothing, officially', early: 'starts before it gets light', night: 'works at night', turns: 'works at different hours every week', calls: 'goes when the telephone rings',
  home: 'is at home', out: 'is out of the house by day', alone: 'lives alone', two: 'lives with one other person', small: 'lives with small children', teens: 'lives with teenagers', old: 'lives with three generations', grown: 'lives with other grown-ups',
};
const JOBS: readonly (readonly [Does, RegExp])[] = [
  ['retired', /\bretired\b|\bonce an?\b|last season/i],
  ['drives', /\bdriv(?:er|es)\b(?!.{0,12}examiner)|postman|skipper|\bpilot\b|courier|\btram driver|lorry|deliver(?:s|y)|removals|with a van\b/i],
  ['mends', /(?<!backend )engineer|mechanic|technician|steeplejack|\bdiver\b|sharpen|clocks|joiner|carpent|electrician|upholster|\bmaker\b|\bmends?\b|repair|fitter|welder|\bbuilds? (?:a|the|boats|stages)|plumb|restor(?:er|es)|bicycle|bike/i],
  ['cares', /midwife|audiologist|emergency line|nurse|\bcarer|\bporter|transplant|funeral|doctor|pharmacist|physio|\bvet\b|hospital|paramedic|social work|dentist|\bcharity/i],
  ['teaches', /teach|examiner|referee|coach|lectur|professor|trains the|instructor/i],
  ['screen', /software|developer|programmer|\bdevops|(?:cloud|backend) engineer|systems? (?:engineer|administrator)|\bapps?\b|game design/i],
  ['words', /translat|copywriter|crossword|journalist|reporter|librar|\beditor|\bedits\b|writer|writes|obituar|solicitor|narrat|publisher|bookseller/i],
  ['draws', /illustrat|printer|printmaker|photograph|musician|guitar|painter|\bdesign|composer|\bsound\b|creative director|art director|ceramic|potter|\bpiano|projection/i],
  ['sells', /\bstall\b|\bowner|\bbaker|auctioneer|\bshop|\bstore\b|florist|\bfounder|market stall|\bsells\b|dealer|with a firm|\bbrewer|\bchef|cook\b|restaurant|\bagency\b|practice of|own practice|runs an?\b/i],
  ['runs', /manager|reopen|campaign|coordinat|organis|\bchair\b|director|planner|\bhead of|\bproducer|administrator|caretaker|warden/i],
  ['counts', /tax|bookkeep|accountant|auditor|treasurer|\blaw|solicitor|contracts|insurance|\bbank|payroll|finance|estimator|controller|inspector|elections|claims/i],
  ['finds', /research|scientist|hydrolog|telescope|observatory|surveyor|survey|laborator|archaeolog|geolog|archiv|botan|\bmeasures|ornitholog|lost property/i],
  ['learns', /student|trainee|apprentice|\bstud(?:y|ies)\b|college|between two/i],
  ['house', /at home with|keeps the garden|vegetables|grows|\bgrower|cooks/i],
];
const BY_TYPE: Record<string, Does> = { organiser: 'runs', builder: 'screen', gamer: 'screen', learner: 'learns', maker: 'mends', host: 'house', 'tech-family': 'screen', 'business-owner': 'sells', creative: 'draws', contractor: 'mends', marketer: 'words', lawyer: 'counts', journalist: 'words', educator: 'teaches', 'money-keeper': 'counts', housemate: 'runs', carer: 'cares', 'community-lead': 'runs', researcher: 'finds', seller: 'sells', translator: 'words', archivist: 'finds', traveller: 'drives', athlete: 'teaches', collector: 'finds', 'shift-worker': 'cares' };
/** The title of a job says it best, and the first thing it says is the main one; what else is said of somebody counts only where the title says nothing. */
export function doesOf(job: string, archetype: string | null, more = ''): Does[] {
  const read = (text: string): Does[] => JOBS.flatMap(([id, words]) => (words.test(text) ? [id] : [])), own = read(job), found = own.length ? own : read(more);
  return found.length ? found.slice(0, 3) : [BY_TYPE[archetype ?? ''] ?? 'house'];
}
/** Whose work is at night, and who is only fetched out of bed: a word like "night" anywhere in a week says neither ("a night porter depends on the lift"). */
const NIGHTS = /^night porter\b|\bnights on\b|\btwo nights from\b|\bthen two nights\b|\bten at night until\b|\bgets up at twenty to two\b/i, FETCHED = /every third night|two nights a week|on any night|nights in seven/i;
/** From the words of the job's week, and from where the weekday finds them. What is most of it comes first: client/people.ts counts the first more than the others. */
export function whenOfPerson(life: Life, p: LifePerson): When[] {
  const text = `${p.job?.title ?? ''} ${p.job?.week ?? ''}`, out: When[] = [], own = life.hours.weekday.filter(h => h.who.includes(p.id));
  const day = own.filter(h => minutes(h.from) < 16 * 60 && minutes(h.to) > 9 * 60), at = (away: boolean): number => day.filter(h => (h.room === 'away') === away).reduce((s, h) => s + Math.min(minutes(h.to), 960) - Math.max(minutes(h.from), 540), 0);
  if (own.some(h => minutes(h.from) < 330 && !/\b(?:sleep|asleep|dream)/i.test(h.doing)) || /\bfirst tram|\bfirst boat|from five\b|\bat five\b|twenty to (?:two|five)|four in the morning/i.test(text)) out.push('early');
  if (/one week|every second week|three off|two earlies|\bshifts?\b|whatever the calendar/i.test(text)) out.push('turns');
  if (/on call|telephone rings|none of them keeps/i.test(text)) out.push('calls');
  if (life.kind === 'family' && at(false) > at(true) && at(false) > 60) out.push('home'); else if (at(true) > 180) out.push('out');
  if (NIGHTS.test(text)) out.unshift('night'); else if (FETCHED.test(text)) out.push('night');
  return out;
}
export function withOf(people: readonly { age: number }[], self: { age: number }): With[] {
  const others = people.filter(p => p !== self), ages = people.map(p => p.age), out: With[] = [];
  if (!others.length) return ['alone'];
  if (others.length === 1 && others[0].age >= 18) out.push('two');
  if (others.some(p => p.age < 13)) out.push('small');
  if (others.some(p => p.age >= 13 && p.age < 18)) out.push('teens');
  if (Math.max(...ages) - Math.min(...ages) >= 52 && ages.some(a => a >= 25 && a < Math.max(...ages) - 18)) out.push('old');
  if (others.filter(p => p.age >= 18).length > 1) out.push('grown');
  return out;
}
export interface Somebody { path: string; name: string; age: number; job: string; says?: string; initial: string; colour: string; house: string; town: string; does: Does[]; when: When[]; with: With[]; /** What they rented, and the scene in which something else does it. */ rents: { service: string; app: string; path: string }[]; company?: true; /** The same person as in another home: one family lives in three (ANSWERS). */ same?: string }
const capital = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);
const fromLife = (life: Life): Somebody[] => {
  const lead = leadOf(life.place), town = placeOf(life.slug)?.town ?? '';
  if (!lead || lead.life !== life.slug) return [];
  return life.people.filter(p => p.age >= 18).map((p) => {
    const rents = new Map<string, { service: string; app: string; path: string }>();
    for (const s of life.scenes) { const app = s.who.includes(p.id) ? appOf(s) : undefined; if (app?.against && !rents.has(app.against)) rents.set(app.against, { service: app.against, app: app.name, path: `${lead.path}#b-${s.id}` }); }
    return { path: `${lead.path}#${p.id}`, name: p.name, age: p.age, job: p.job?.title ?? p.role, says: p.says[0], initial: initialOf(life, p.id), colour: colourOf(life, p.id), house: lead.name, town, does: doesOf(p.job?.title ?? '', p.archetype, p.role), when: whenOfPerson(life, p), with: life.kind === 'company' ? [] : withOf(life.people, p), rents: [...rents.values()], ...(ANSWERS.some(([slug]) => slug === life.slug) && { same: p.id }), ...(life.kind === 'company' && { company: true as const }) };
  });
};
function fromHome(id: string): Somebody[] {
  const f = homeById.get(id)!.family, lead = leadOf(id)!, moments = momentsOf(f);
  return f.people.filter(p => p.age >= 18).map((p) => {
    const rents = new Map<string, { service: string; app: string; path: string }>();
    for (const m of moments) if (m.person?.id === p.id && m.appId) for (const service of m.against) if (!rents.has(service)) rents.set(service, { service, app: m.apps.find(a => a.id === m.appId)?.label ?? m.appId, path: `${lead.path}#b-${m.id}` });
    return { path: `${lead.path}#${p.id}`, name: p.name, age: p.age, job: capital(p.work), initial: Array.from(p.name)[0], colour: p.colour, house: lead.name, town: placeOf(f.slug)?.town ?? '', does: doesOf(p.work, p.archetype), when: [], with: withOf(f.people, p), rents: [...rents.values()], ...(ANSWERS.some(([slug]) => slug === f.slug) && { same: p.id }) };
  });
}
export const somebodies: readonly Somebody[] = [...homes.flatMap((h) => { const life = lifeAt(h.id); return life ? fromLife(life) : fromHome(h.id); }), ...shownLives.filter(l => !homeById.has(l.place)).flatMap(fromLife)];
