import type { Builders } from '../things';
import { kinds as outdoors } from './outdoors';
import { kinds as young } from './young';

/** What stands in gardens and drives, with all that small children ride and climb on. */
export const kinds: Builders = { ...outdoors, ...young };
