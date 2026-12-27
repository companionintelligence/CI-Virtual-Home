import { by, opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const WHITE = '#f4f3ee', BLUE = '#2e6f9e', METAL = '#b9c0c2', sash = { frame: WHITE, grid: '2x2' } as const;
/** A square white tower with an eight-sided room of glass on it and a gallery round that. */
export const pilot = example('pilot', 'Lookout with eight sides', {
  asDrawn: true, lot: { w: 26, d: 26 }, palette: { wall: WHITE, trim: WHITE, roof: METAL, door: BLUE, interior: '#eef0ec' }, styleKey: 'cottage',
  hero: { level: 'l1', at: [2, -1], rot: 270, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.8 },
  levels: [
    {
      id: 'l1', name: 'Tower room', y: 0, height: 4.4, floor: 'oak', footprint: [{ x: -3.1, z: -3.1, w: 6.2, d: 6.2 }], stairs: { type: 'spiral', at: [-2, 0], rot: 0, to: 'l2', w: 1.6, run: 1.6, autoVoid: true },
      openings: [opening('S', 0.6, 'door', 1, 2.2, 0, { color: BLUE, id: 'front' }), ...(['N', 'E', 'W'] as const).flatMap((s) => [opening(s, s === 'W' ? -2 : 1.4, 'window', 0.9, 1.2, 1, sash)]), opening('S', -1.7, 'window', 0.9, 1.2, 1, sash)],
      rooms: [room('01', 'Tower room', [-3.1, -3.1, 3.1, 3.1], { floor: { kind: 'oak' } }, [put('lounge-chair', [2, 1.8], 220), by('N', -3.1, 1.6, 'open-shelving'), put('writing-desk', [-1.6, 2.5], 180), put('side-table', [2.4, 0.6])])],
    },
    {
      id: 'l2', name: 'Lookout', y: 4.4, height: 2.6, floor: 'oak', footprint: [{ x: -3.1, z: -3.1, w: 6.2, d: 6.2 }], lookout: { frame: WHITE, deck: METAL, rail: BLUE, roof: METAL },
      openings: [opening('E', 0, 'door', 0.85, 2.05, 0, { color: BLUE })],
      rooms: [room('02', 'Lookout', [-3.1, -3.1, 3.1, 3.1], { floor: { kind: 'oak' } }, [put('lounge-chair', [1.2, 1.4], 220), put('side-table', [0.4, 1.8]), put('writing-desk', [1, -1.9]), put('lounge-chair', [-0.6, 1.9], 180)])],
    },
  ],
  entry: { level: 'l1', side: 'S', at: 0.6 },
});
