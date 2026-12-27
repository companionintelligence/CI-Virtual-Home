import type { HouseSpec } from '../../../src/scene/house/types';
import { opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const GREEN = '#1f4a3d', RED = '#b5432e', FRONT = 6, DECK = 2.86;
/** A house of two concrete boxes: the roof of the lower one is the terrace of the upper one, with a parapet, a rail, and a way out at its east end onto a deck. In the door is a round light. */
export const gates: HouseSpec = example('gates', 'Two boxes and a way out', {
  asDrawn: true,
  palette: { wall: '#e6dcc0', trim: '#aaa69b', roof: '#8f8c84', accent: RED, material: 'stucco', door: GREEN }, hero: { level: 'l1', at: [-2.7, -2], rot: 90, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.9 },
  levels: [
    { id: 'l1', name: 'Below', y: 0, height: 2.6, floor: 'concrete', footprint: [{ x: -3, z: -4, w: 6, d: 8 }], openings: [opening('S', 0, 'door', 0.95, 2.05, 0, { color: GREEN, id: 'front', leaf: 'single', porthole: true } as never), opening('W', 0, 'window', 1.1, 1.1, 0.9)], rooms: [room('01', 'Below', [-3, -4, 3, 4], { floor: { kind: 'concrete' } }, [put('dining-table', [0, 0])])] },
    { id: 'l2', name: 'Above', y: 2.84, height: 2.5, floor: 'concrete', footprint: [{ x: -3, z: -4, w: 6, d: 4 }], openings: [opening('S', 0, 'door', 0.95, 2.05, 0, { leaf: 'glazed' }), opening('N', 0, 'window', 1.1, 1.1, 0.9)], rooms: [room('02', 'Above', [-3, -4, 3, 0], { floor: { kind: 'concrete' } }, [put('dining-table', [0, -2])])] },
  ],
  roofs: [{ over: { x: -3, z: -4, w: 6, d: 4 }, y: 5.34, type: 'flat', overhang: 0, parapet: 0 }, { over: { x: -3, z: 0, w: 6, d: 4 }, y: 2.6, type: 'flat', overhang: 0, parapet: 0.5 }] as never,
  features: [{ type: 'terrace', level: 'l2', rect: { x: -3.2, z: 0.22, w: 6.4, d: 3.98 }, rail: 'metal', railColor: RED, floorColor: '#aaa69b', gates: [{ side: 'E', at: 2.6, w: 1.2 }] }],
  site: [{ type: 'deck', at: [FRONT - 1.2, 2.6], w: 3.1, d: 2, y: DECK - 0.13, rails: 'none' }] as never, entry: { level: 'l1', side: 'S', at: 0 },
});
