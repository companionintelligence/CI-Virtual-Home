import { by, opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const SHEET = '#d5d8d6', DARK = { frame: '#27313c' } as const;
/** A deep unit under a nearly flat gable of sheet: four light pipes bring the day to its middle. */
export const pipes = example('pipes', 'Light pipes', {
  asDrawn: true, lot: { w: 28, d: 30 }, palette: { wall: '#ced3d4', material: 'corrugated', roof: SHEET, trim: '#dfe3e3', door: '#20405e', interior: '#eceae4' }, styleKey: 'modern',
  hero: { level: 'l1', at: [-5, 0], rot: 90, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.8 },
  levels: [{
    id: 'l1', name: 'Unit', y: 0, height: 3.6, floor: 'concrete', footprint: [{ x: -6.5, z: -7, w: 13, d: 14 }], partitions: [{ from: [-6.5, 0], to: [6.5, 0], doors: [{ at: 6.5, w: 1.6 }] }],
    openings: [opening('S', 0, 'door', 1.1, 2.3, 0, { color: '#20405e', id: 'front' }), opening('S', -3.6, 'window', 2.4, 1.6, 0.8, DARK), opening('S', 3.6, 'window', 2.4, 1.6, 0.8, DARK)],
    rooms: [
      room('01', 'Workshop', [-6.5, -7, 6.5, 0], { floor: { kind: 'concrete' } }, [put('dining-table', [-2, -3.6]), by('N', -7, 3, 'open-shelving'), put('writing-desk', [4.6, -2.4])]),
      room('02', 'Desks', [-6.5, 0, 6.5, 7], { floor: { kind: 'concrete' }, ceiling: { kind: 'vault' } }, [put('writing-desk', [-3, 3.4]), put('writing-desk', [3, 3.4]), put('lounge-chair', [0.4, 4.6], 180)]),
    ],
  }],
  roofs: [{ over: { x: -6.5, z: -7, w: 13, d: 14 }, y: 3.6, type: 'gable', ridge: 'x', pitch: 6, overhang: 0.2, finish: 'seam', color: SHEET, skylights: [{ at: [-3, -3.4], pipe: true }, { at: [3, -3.4], pipe: true }, { at: [-3, 2.6], pipe: true }, { at: [3, 2.6], pipe: true }] }],
  entry: { level: 'l1', side: 'S', at: 0 },
});
