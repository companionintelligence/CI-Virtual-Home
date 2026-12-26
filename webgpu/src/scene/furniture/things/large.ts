// A home with one of these has everyday things as well. Named here, those bring the helpers that both are made with, and no third file is needed.
import './everyday';
import { kinds as cycle } from './cycle';
import { kinds as house } from './house';
import { kinds as music } from './music';
import { kinds as run } from './run';

/** The rare large ones, fetched only for the homes where one stands. */
export const kinds = { ...cycle, ...house, ...music, ...run };
