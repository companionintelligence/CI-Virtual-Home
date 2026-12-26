import type { Vec2 } from '../../geometry/MeshBuilder';
import type { Place } from './place';

/** The headings of the audit. */
export const HEADINGS = ['arrival', 'plan', 'proportion', 'lightAndView', 'outside', 'land', 'furniture', 'character'] as const;
export type Heading = (typeof HEADINGS)[number];
/** must: a fact that makes a place fail. should: a measure of PRINCIPLES.md that is missed. taste: worth a thought. */
export type Weight = 'must' | 'should' | 'taste';
export interface Finding { rule: string; heading: Heading; weight: Weight; /** The room or the part of the house. */ where: string; /** What is there, with its number. */ what: string; why: string; hint: string; /** x and z. */ at?: Vec2; /** How much it takes from the mark, against the usual for its weight. */ heavy: number }
export type Say = (weight: Weight, where: string, what: string, more?: { at?: Vec2; hint?: string; heavy?: number }) => void;
export interface Rule { id: string; heading: Heading; why: string; hint: string; /** Homes or offices only. */ only?: 'home' | 'office'; look(place: Place, say: Say): void }

/** Asks one rule. */
export function ask(rule: Rule, place: Place): Finding[] {
  const out: Finding[] = [];
  if (rule.only && (rule.only === 'office') !== place.office) return out;
  rule.look(place, (weight, where, what, { at, hint = rule.hint, heavy = 1 } = {}) => out.push({ rule: rule.id, heading: rule.heading, weight, where, what, why: rule.why, hint, ...(at && { at: [Math.round(at[0] * 10) / 10, Math.round(at[1] * 10) / 10] }), heavy }));
  return out;
}

/** 3.25 as "3.3 m". */
export const m = (v: number, digits = 1): string => `${v.toFixed(digits)} m`;
export const m2 = (v: number): string => `${v.toFixed(v < 10 ? 1 : 0)} m2`;
export const percent = (v: number): string => `${Math.round(v * 100)} percent`;
export const deg = (v: number): string => `${Math.round(v)} degrees`;
/** "3.5 x 2.4 m", from west to east and from north to south. */
export const size = ({ w, d }: { w: number; d: number }): string => `${w.toFixed(1)} x ${d.toFixed(1)} m`;
export const several = (n: number, one: string, many = `${one}s`): string => `${n} ${n === 1 ? one : many}`;
