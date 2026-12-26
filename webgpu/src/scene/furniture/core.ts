import type { PieceSet } from './kit';
import { CASE, FEET, companion, finned, isFinish } from './parts/c/companion';
import { desk, screen, shelf } from './parts/c/workplace';

/** The home's Companion Core and what stands with it. */
export const core: PieceSet = {
  'companion-core': { size: [CASE[0], CASE[1] + FEET, CASE[2]], mount: 'top', build: (p) => { const finish = isFinish(p.item.finish) ? p.item.finish : 'chalk'; if (finish === 'strix') finned(p); else companion(p, finish, p.item.pose === 'upright' ? 'upright' : 'prone'); } },
  'core-desk': { size: [1.6, 0.75, 0.8], build: desk },
  'core-monitor': { size: [0.82, 0.5, 0.24], mount: 'top', build: screen },
  'core-shelf': { size: [0.9, 0.032, 0.26], mount: 'wall', mountY: 0.8, build: shelf },
};
