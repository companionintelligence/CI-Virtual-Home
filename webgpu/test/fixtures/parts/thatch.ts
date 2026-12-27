import { by, opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const BOARD = '#4e8580', WHITE = '#f5f2e9', FRAME = { frame: WHITE };
/** A low cottage under reed: half hips at both ends, a small window under a brow to the lane and a wide one to the garden, a white chimney. */
export const thatch = example('thatch', 'Cottage under reed', {
  asDrawn: true, lot: { w: 28, d: 28 }, palette: { wall: BOARD, material: 'timber', roof: '#9b8763', trim: WHITE, door: BOARD }, styleKey: 'cottage',
  hero: { level: 'l1', at: [-3.9, 0.6], rot: 90, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.9 },
  levels: [
    {
      id: 'l1', name: 'Ground floor', y: 0, height: 2.6, floor: 'oak', footprint: [{ x: -5.7, z: -3.8, w: 11.4, d: 7.6 }],
      stairs: { type: 'timber', at: [0.4, 0.4], rot: 90, to: 'l2', w: 0.9, run: 3.2, autoVoid: true },
      openings: [opening('S', 0.4, 'door', 1, 2, 0, { color: BOARD, id: 'front' }), opening('S', -3, 'window', 1.5, 1, 0.8, FRAME), opening('S', 3.4, 'window', 1.5, 1, 0.8, FRAME), opening('N', -3, 'window', 1.5, 1.2, 0.8, FRAME), opening('N', 2.6, 'slider', 1.8, 2, 0, FRAME), opening('E', 0, 'window', 1.2, 1.1, 0.8, FRAME), opening('W', 0.8, 'window', 1.2, 1.1, 0.8, FRAME)],
      rooms: [room('01', 'Living room', [-5.7, -3.8, 5.7, 3.8], { floor: { kind: 'oak' } }, [put('sofa', [-3.4, -1.6], 0), put('round-dining-table', [2.6, -1.2]), by('W', -5.7, -1.8, 'open-shelving'), put('lounge-chair', [-3.2, 1.4], 200)])],
    },
    {
      id: 'l2', name: 'Loft', y: 2.6, height: 2.6, knee: 0.55, floor: 'oak', footprint: [{ x: -5.7, z: -3.3, w: 11.4, d: 6.6 }],
      openings: [opening('E', 0, 'window', 1, 1.1, 0.6, FRAME), opening('W', 0, 'window', 1, 1.1, 0.6, FRAME)],
      rooms: [room('02', 'Bedroom', [-5.7, -3.3, 5.7, 3.3], { floor: { kind: 'oak' } }, [put('platform-bed', [3.6, 0], 90), put('lounge-chair', [-0.4, 1.6], 180), put('lounge-chair', [1.4, -1.5], 20), by('W', -5.7, 1.4, 'open-shelving')])],
    },
  ],
  roofs: [{ over: { x: -5.7, z: -3.8, w: 11.4, d: 7.6 }, y: 2.6, type: 'gable', ridge: 'x', pitch: 50, overhang: 0.5, finish: 'thatch', ends: { E: 'half-hip', W: 'half-hip' }, dormers: [{ side: 'S', at: -0.6, w: 1.5, h: 1.1, style: 'eyebrow' }, { side: 'N', at: 1.4, w: 3, h: 1.4, style: 'eyebrow' }], chimney: { at: [-2.6, 0], w: 0.9, d: 0.7, h: 1.1, material: 'stucco', color: '#efeae0' } }],
  site: [{ type: 'path', path: [[0.4, 4.2], [0.4, 14]], w: 1, surface: 'gravel' }],
  entry: { level: 'l1', side: 'S', at: 0.4 },
});
