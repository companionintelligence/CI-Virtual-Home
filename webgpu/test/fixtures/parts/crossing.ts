import { part } from '../../../src/scene/house/parts';
import { example } from './base';
import { dock } from './dock';

/** The house at a dock with a road bridge far out over its water, a string on pegs where something is going to be built, and four bars that wait for a wall. */
export const crossing = example('crossing', 'A bridge in the view', {
  ...structuredClone(dock), id: 'crossing',
  site: [
    { type: 'path', path: [[2.6, 8.3], [2.6, 15]], w: 1.6, surface: 'stone' },
    part({ type: 'high-bridge', from: [-60, -24], to: [60, -24], h: 11, tall: 27, w: 9 }),
    part({ type: 'string-line', path: [[-14, 9.5], [-9, 9.5], [-9, 12.5], [-14, 12.5]], h: 0.3, color: '#d94a2b' }),
    part({ type: 'starter-bars', at: [8.4, 9.4], y: 0, n: 4, h: 1.1 }),
  ],
} as never);
