// The approved words: content/story/claims.json. A page never retypes one of these sentences, it asks for it by id.
import { bansOf } from '../../../scripts/story/lib/lander.mts';
import type { ClaimsLite } from '../../../scripts/story/lib/lander.mts';
import { readJson } from './repo.ts';

export interface Claims extends ClaimsLite {
  allowedClaims: { id: string; text: string; status?: string }[];
}
export const claims = readJson<Claims>('content/story/claims.json');
export function claim(id: string): string {
  const found = claims.allowedClaims.find(c => c.id === id);
  if (!found) throw new Error(`claims.json has no claim ${id}`);
  if (found.status === 'hold') throw new Error(`The claim ${id} is on hold and may not be printed`);
  return found.text;
}
export function disclosure(id: string): string {
  const found = claims.disclosures.find(d => d.id === id);
  if (!found) throw new Error(`claims.json has no disclosure ${id}`);
  return found.text;
}
/** The phrases that stop a sentence (error and review). */
export const bans = bansOf(claims);
/** Only the phrases that are always wrong: what an authored comparison is held to on a family's page. */
export const errorBans = claims.bannedPhrases.filter(b => b.severity === 'error').map(b => new RegExp(b.pattern, b.flags ?? 'i'));
