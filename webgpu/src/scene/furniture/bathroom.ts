import type { PieceSet } from './kit';
import { linen } from './parts/b/linen';
import { sanitary } from './parts/b/sanitary';

export const bathroom: PieceSet = { ...sanitary, ...linen };
