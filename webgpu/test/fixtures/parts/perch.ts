import { part } from '../../../src/scene/house/parts';
import { by, opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const BARK = '#5b4534', LARCH = '#c58a4c';
/** A cabin on a slope: level with the lane at its back, and three to five metres in the air before the view. */
export const perch = example('perch', 'Cabin on splayed stilts', {
  lot: { w: 34, d: 34, ground: 'meadow', context: 'rural', street: 'N', land: { heights: [[0, -17, 3], [0, -8, 2.9], [0, 0, 0.2], [0, 17, -2.6], [-17, 0, 0.4], [17, 0, 0]] } } as never,
  palette: { wall: BARK, material: 'timber', roof: '#7a4630', trim: '#4a3829', door: '#c98a2d', interior: LARCH },
  hero: { level: 'l1', at: [0, 0], rot: 0, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.9 },
  levels: [{
    id: 'l1', name: 'Cabin', y: 3.2, height: 2.7, floor: 'oak', footprint: [{ x: -3.3, z: -4, w: 6.6, d: 8 }],
    openings: [opening('N', 0, 'door', 1, 2.1, 0, { color: '#c98a2d', id: 'front' }), opening('S', 0, 'window', 3.6, 1.5, 0.7, { frame: '#4a3829' }), opening('E', 1, 'window', 1.4, 1.2, 0.9, { frame: '#4a3829' })],
    rooms: [room('01', 'Living room', [-3.3, -4, 3.3, 4], { floor: { kind: 'oak' }, walls: { kind: 'timber', color: LARCH } }, [put('sofa', [0, 1], 180), by('W', -3.3, -1.6, 'open-shelving')])],
  }],
  roofs: [{ over: { x: -3.3, z: -4, w: 6.6, d: 8 }, y: 5.9, type: 'gable', ridge: 'z', pitch: 24, overhang: 0.4, finish: 'seam', color: '#7a4630' }],
  site: [part({ type: 'stilts' }), part({ type: 'footbridge', from: [0, -9.6], to: [0, -4.3], y: 3.2, style: 'steel', w: 1.3 })],
  entry: { level: 'l1', side: 'N', at: 0 },
});
