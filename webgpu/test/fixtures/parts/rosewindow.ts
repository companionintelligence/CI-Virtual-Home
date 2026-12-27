import { by, opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const OAK = '#8a6b45', tall = { frame: '#e8e2d2', grid: '2x2', surround: { kind: 'stone', color: '#cfc4ae', w: 0.2, sill: 0.04 } } as const;
/** A hall with a white vault and, high in its south gable, the round hole of a clock: the disc of sun wanders over the floor and the walls. */
export const rosewindow = example('rosewindow', 'Round window', {
  asDrawn: true, lot: { w: 30, d: 34 }, palette: { wall: '#6a2c2a', material: 'brick', roof: '#5a4334', trim: '#cfc4ae', door: '#a9c6d6', interior: '#f3f0e8' }, styleKey: 'cottage',
  hero: { level: 'l1', at: [-1.2, -6.4], rot: 180, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.8 },
  levels: [{
    id: 'l1', name: 'Hall', y: 0, height: 5.2, floor: 'oak', footprint: [{ x: -4.2, z: -7, w: 8.4, d: 14 }],
    openings: [
      opening('S', 0, 'window', 1.9, 1.9, 5.05, { head: 'round', grid: 'rose', frame: OAK, surround: { kind: 'stone', color: '#cfc4ae', w: 0.26 } }), opening('S', 0, 'door', 1.6, 2.5, 0, { style: 'entry', leaf: 'double', color: '#a9c6d6', id: 'front' }),
      opening('N', 0, 'window', 1.2, 1.2, 6.2, { head: 'round', grid: '2x2', frame: OAK }), opening('N', 2.4, 'window', 0.9, 0.9, 1.4, { head: 'round', grid: 'none', frame: OAK }),
      ...[-4.6, -1.4, 1.8, 5].flatMap((z) => [opening('E', z, 'window', 0.8, 2.6, 1.1, tall), opening('W', z, 'window', 0.8, 2.6, 1.1, tall)]),
    ],
    rooms: [room('01', 'Hall', [-4.2, -7, 4.2, 7], { floor: { kind: 'oak' }, ceiling: { kind: 'vault', rise: 2.8 } }, [put('dining-table', [0.6, 1.2], 90), put('sofa', [1.8, -4.2], 180), put('lounge-chair', [-1.6, -2.6], 40), by('W', -4.2, -3, 'open-shelving'), put('writing-desk', [-3.2, 3.4], 90)])],
  }],
  roofs: [{ over: { x: -4.2, z: -7, w: 8.4, d: 14 }, y: 5.2, type: 'gable', ridge: 'z', pitch: 52, overhang: 0.25, finish: 'tile', color: '#5a4334' }],
  entry: { level: 'l1', side: 'S', at: 0 },
});
