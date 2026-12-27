import { ARRIVAL } from './arrival';
import { CHARACTER } from './character';
import { FURNITURE } from './furniture';
import { LAND } from './land';
import { LIFE } from './life';
import { LIGHT } from './light';
import { LIVING } from './living';
import { OUTSIDE } from './outside';
import type { Place } from './place';
import { PROPORTION } from './proportion';
import { ask, HEADINGS, type Finding, type Heading, type Rule, type Weight } from './rule';
import { WAYS } from './ways';

export { HEADINGS, type Finding, type Heading, type Rule, type Weight } from './rule';
export { readDwellers, readPeople } from './people';
export { readSpec } from './read';
export const RULES: readonly Rule[] = [...ARRIVAL, ...WAYS, ...LIVING, ...LIFE, ...PROPORTION, ...LIGHT, ...OUTSIDE, ...LAND, ...FURNITURE, ...CHARACTER];

export interface Judgement {
  id: string; name: string; findings: Finding[]; /** What the design says it does on purpose, with its reason; it costs nothing. */ aside: (Finding & { because: string })[]; /** Reasons for rules that found nothing. */ needless: string[]; marks: Record<Heading, number>; mean: number;
  /** What would help most, in one line. */ first: string; /** Rules that could not be asked: a fault of the program. */ failed: string[];
}

const COST: Record<Weight, number> = { must: 2.2, should: 1, taste: 0.35 };
/** How many usual faults bring a mark to 5, by heading: some headings have more rules than others. The level is that of the audit's marks over all 45 places. */
const HALF: Record<Heading, number> = { arrival: 3, plan: 6, proportion: 2, lightAndView: 3, outside: 4, land: 1.1, furniture: 1.7, character: 0.8 };

export const costOf = (f: Finding): number => COST[f.weight] * f.heavy;
/** 10 for a home without a fault; every further fault costs less than the one before, and so does the same fault again. */
export function markOf(findings: readonly Finding[], heading: Heading): number {
  const again = new Map<string, number>(), load = findings.filter((f) => f.heading === heading).sort((p, q) => costOf(q) - costOf(p)).reduce((n, f) => { const k = again.get(f.rule) ?? 0; again.set(f.rule, k + 1); return n + costOf(f) * 0.6 ** k; }, 0);
  return Math.round(100 / (1 + load / HALF[heading])) / 10;
}

/** Judges a place by all rules, the heaviest findings first. */
export function judge(place: Place, rules: readonly Rule[] = RULES): Judgement {
  const failed: string[] = [], because = place.house?.spec.because ?? {}, reasonOf = (f: Finding): string | undefined => (f.weight === 'must' ? undefined : because[`${f.rule}: ${f.where}`] ?? because[f.rule]), all = rules.flatMap((rule) => { try { return ask(rule, place); } catch (e) { failed.push(`${rule.id}: ${e instanceof Error ? e.message : String(e)}`); return []; } }).sort((p, q) => costOf(q) - costOf(p));
  const findings = all.filter((f) => !reasonOf(f)), aside = all.flatMap((f) => { const why = reasonOf(f); return why ? [{ ...f, because: why }] : []; }), asked = new Set(rules.map((r) => r.id)), needless = Object.keys(because).filter((key) => asked.has(key.split(':')[0]!) && !aside.some((f) => key === f.rule || key === `${f.rule}: ${f.where}`));
  const marks = Object.fromEntries(HEADINGS.map((h) => [h, markOf(findings, h)])) as Record<Heading, number>, mean = Math.round(HEADINGS.reduce((n, h) => n + marks[h], 0) / HEADINGS.length * 10) / 10;
  return { id: place.id, name: place.name, findings, aside, needless, marks, mean, first: helpsMost(findings), failed };
}
function helpsMost(findings: readonly Finding[]): string {
  const total = new Map<string, number>();
  for (const f of findings) total.set(f.rule, (total.get(f.rule) ?? 0) + costOf(f));
  const [top] = [...findings].sort((p, q) => costOf(q) * 2 + total.get(q.rule)! - costOf(p) * 2 - total.get(p.rule)!);
  return top ? `${top.where}: ${top.what}. ${top.hint}` : 'Nothing that can be measured. Look at the pictures.';
}
