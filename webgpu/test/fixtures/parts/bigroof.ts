import { by, opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const TAR = '#35302b', CREAM = '#f1e8cf', BLUE = '#2f5590', BRICK = '#94503a', FRAME = { frame: CREAM };
/** A low house under a very large half-hipped roof of pantiles, with one wide dormer to the garden and two small brows to the lane. */
export const bigroof = example('bigroof', 'House under a great roof', {
  asDrawn: true, lot: { w: 30, d: 30, street: 'N' }, palette: { wall: TAR, material: 'timber', roof: '#b1512f', trim: CREAM, door: CREAM }, styleKey: 'farmhouse',
  hero: { level: 'l1', at: [-4.4, 0.6], rot: 90, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.9 },
  levels: [
    {
      id: 'l1', name: 'Ground floor', y: 0, height: 2.7, floor: 'oak', footprint: [{ x: -6.4, z: -4, w: 12.8, d: 8 }],
      stairs: { type: 'timber', at: [-1.2, -1.4], rot: 90, to: 'l2', w: 0.9, run: 3.2, autoVoid: true },
      openings: [opening('N', 0, 'door', 1.1, 2.1, 0, { color: CREAM, id: 'front' }), opening('N', -3.6, 'window', 1.5, 1.1, 0.8, FRAME), opening('N', 3.6, 'window', 1.5, 1.1, 0.8, FRAME), opening('S', -3.6, 'window', 1.5, 1.1, 0.8, FRAME), opening('S', 1.4, 'slider', 1.8, 2.1, 0, FRAME), opening('S', 4.6, 'window', 1.5, 1.1, 0.8, FRAME), opening('E', 0, 'window', 1.5, 1.1, 0.8, FRAME), opening('W', 1, 'window', 1.5, 1.1, 0.8, FRAME)],
      rooms: [room('01', 'Living room', [-6.4, -4, 6.4, 4], { floor: { kind: 'oak' } }, [put('sofa', [-3.8, -1.8], 0), put('round-dining-table', [3.4, 0.8]), by('W', -6.4, -1.8, 'open-shelving'), put('lounge-chair', [-3.4, 1.6], 200)])],
    },
    {
      id: 'l2', name: 'Loft', y: 2.7, height: 2.8, knee: 0.35, floor: 'oak', footprint: [{ x: -6.4, z: -4, w: 12.8, d: 8 }],
      openings: [opening('E', 0, 'window', 1.1, 1.1, 0.7, FRAME), opening('W', 0, 'window', 1.1, 1.1, 0.7, FRAME)],
      rooms: [room('02', 'Room under the roof', [-6.4, -4, 6.4, 4], { floor: { kind: 'oak' } }, [put('platform-bed', [-3.8, 0.2], 90), by('W', -6.4, -1.8, 'open-shelving'), put('lounge-chair', [0.6, 1.4], 180), put('sofa', [3.8, 0.2], 270)])],
    },
  ],
  roofs: [{
    over: { x: -6.4, z: -4, w: 12.8, d: 8 }, y: 2.7, type: 'gable', ridge: 'x', pitch: 50, overhang: 0.6, finish: 'tile', ends: { E: 'half-hip', W: 'half-hip' }, halfHip: 0.45, chimney: { at: [3, -0.4], w: 1, d: 0.8, h: 0.9, material: 'brick', color: BRICK },
    dormers: [{ side: 'S', at: 0.4, w: 3.6, h: 2.6, style: 'flat', color: BLUE }, { side: 'N', at: -3.4, w: 1.3, h: 1, style: 'eyebrow' }, { side: 'N', at: 3.4, w: 1.3, h: 1, style: 'eyebrow' }],
  }],
  site: [{ type: 'path', path: [[0, -4.4], [0, -15]], w: 1.2, surface: 'gravel' }],
  entry: { level: 'l1', side: 'N', at: 0 },
});
