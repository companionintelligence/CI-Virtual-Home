import type { Builders } from '../things';
import { kinds as animals } from './animals';
import { kinds as care } from './care';
import { kinds as chores } from './chores';
import { kinds as hall } from './hall';
import { kinds as heat } from './heat';
import { kinds as laundry } from './laundry';
import { kinds as sleep } from './sleep';
import { kinds as wet } from './wet';

/** What stands and hangs in the rooms, fetched as one file: a home that names one of them mostly names several. */
export const kinds: Builders = { ...animals, ...care, ...chores, ...hall, ...heat, ...laundry, ...sleep, ...wet };
