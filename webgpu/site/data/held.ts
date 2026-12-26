// Which app may stand beside which service. On its own, so that the homes and the lives can both ask without needing each other.
import { readPlan } from '../../../scripts/story/lib/lander.mts';
import { pairKey } from '../../../scripts/story/lib/pairs.mts';
import type { ServiceLite } from '../../../scripts/story/lib/pairs.mts';
import { appName } from './apps.ts';
import { bans } from './claims.ts';
import { ROOT, readJson } from './repo.ts';

const services = readJson<{ services: ServiceLite[] }>('content/story/services.json').services;
const held = new Set(readPlan(ROOT).hold), named = new Map(services.flatMap(s => [s.name, ...s.aliases].map((n): [string, string] => [n.toLowerCase(), s.id])));
/** May a page set this app beside this service? Not when the plan puts the pair on hold (`hold`), nor when a copy rule stops the words: `how` is what the page is about to say. The list of apps prints the store's own comparisons and does not ask. */
export const mayCompare = (app: string, service: string, how: 'alternative to' | 'replaces' = 'alternative to'): boolean =>
  !held.has(pairKey(named.get(service.replace(/\s*\(.*?\)\s*/g, ' ').trim().toLowerCase()) ?? '', app)) && !bans.some(ban => ban.test(`${appName(app)} ${how} ${service}`));
