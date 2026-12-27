import { part } from '../../../src/scene/house/parts';
import { by, opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const VIOLET = '#6a4c93', PALE = '#cfcac0', STEEL = '#eceae3';
/** A maisonette on the upper gallery of a long block, second from the stair tower. */
export const galleries = example('galleries', 'Flat on the upper gallery', {
  lot: { w: 52, d: 40, context: 'suburb' }, palette: { wall: PALE, material: 'concrete' as never, roof: '#a9a497', trim: STEEL, door: VIOLET }, styleKey: 'modern',
  hero: { level: 'l1', at: [-2.6, 0], rot: 90, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.9 },
  levels: [
    { id: 'l1', name: 'Lower floor', y: 9.14, height: 3, floor: 'oak', footprint: [{ x: -2.947, z: -5.18, w: 5.894, d: 10.36 }],
      openings: [opening('S', -2.1, 'door', 0.98, 2.15, 0, { color: VIOLET, id: 'front' }), opening('S', 1.5, 'window', 1.2, 1.2, 0.95, { frame: STEEL, grid: 'none' }), opening('N', 1.5, 'window', 2.4, 1.5, 0.8, { frame: STEEL, grid: 'none' }), opening('N', -1.5, 'door', 1, 2.28, 0, { kind: 'glass', frame: STEEL, id: 'balcony' } as never)],
      rooms: [room('01', 'Long room', [-2.947, -5.18, 2.947, 5.18], { floor: { kind: 'oak' } }, [put('sofa', [0.8, 0.4]), put('dining-table', [0.6, -3]), by('W', -2.947, 2, 'open-shelving')])] },
    { id: 'l2', name: 'Upper floor', y: 12.36, height: 3, floor: 'oak', footprint: [{ x: -2.947, z: -5.18, w: 5.894, d: 10.36 }],
      openings: [...[-1.5, 1.5].map((x) => opening('S', x, 'window', 1.2, 1.2, 0.95, { frame: STEEL, grid: 'none' })), ...[-1.5, 1.5].map((x) => opening('N', x, 'window', 2.4, 1.5, 0.8, { frame: STEEL, grid: 'none' }))],
      rooms: [room('02', 'Bedroom', [-2.947, -5.18, 2.947, 5.18], { floor: { kind: 'oak' } }, [])] },
  ],
  roofs: [{ over: { x: -2.947, z: -5.18, w: 5.894, d: 10.36 }, y: 15.36, type: 'flat', overhang: 0, color: '#a9a497' }],
  site: [part({ type: 'gallery-block', at: [9.5, 0], tower: 'left' })],
  entry: { level: 'l1', side: 'S', at: -2.1 },
});
