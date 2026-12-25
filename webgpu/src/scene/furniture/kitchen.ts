import type { PieceSet } from './kit';
import { appliances } from './parts/b/appliances';
import { cabinets } from './parts/b/cabinets';
import { worktopThings } from './parts/b/worktopThings';

export const kitchen: PieceSet = { ...cabinets, ...appliances, ...worktopThings };
