import { part } from '../../../src/scene/house/parts';
import { by, opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const TAR = '#211f1e', OLD = '#a39a8a', SAGE = '#8ba58c';
/** A tarred shed on piles over shingle, with a white roof before it on posts that lean out. */
export const pier = example('pier', 'Shed on piles', {
  lot: { w: 30, d: 28, ground: 'gravel', context: 'rural', street: 'N' }, palette: { wall: TAR, material: 'timber', roof: TAR, trim: OLD, door: SAGE },
  hero: { level: 'l1', at: [0, 0], rot: 0, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.9 },
  levels: [{
    id: 'l1', name: 'Shed', y: 0.7, height: 2.8, floor: 'oak', footprint: [{ x: -4.5, z: -3, w: 9, d: 5.4 }],
    openings: [opening('N', 0, 'door', 1, 2.1, 0, { color: SAGE, id: 'front' }), opening('S', -2.2, 'window', 1.6, 1.3, 0.8, { frame: SAGE, grid: '2x2' } as never), opening('S', 2.2, 'window', 1.6, 1.3, 0.8, { frame: SAGE, grid: '2x2' } as never), opening('E', 0, 'window', 1, 1.2, 0.9, { frame: SAGE })],
    rooms: [room('01', 'Living room', [-4.5, -3, 4.5, 2.4], { floor: { kind: 'oak' } }, [put('sofa', [0, 0.6], 180), by('W', -4.5, -0.6, 'open-shelving')])],
  }],
  roofs: [{ over: { x: -4.5, z: -3, w: 9, d: 5.4 }, y: 3.5, type: 'gable', ridge: 'x', pitch: 40, overhang: 0.25, finish: 'seam', color: '#2b2a29' }, { over: { x: -5, z: 2.4, w: 10, d: 7 }, y: 2.85, type: 'shed', high: 'S', pitch: 5, overhang: 0.1, finish: 'seam', color: '#eceae4' }],
  site: [part({ type: 'stilts', style: 'piles' }), part({ type: 'raking-posts', from: [-4.6, 8], to: [4.6, 8] })],
  entry: { level: 'l1', side: 'N', at: 0 },
});
