import { by, opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const GREY = '#9a9c99', BLACK = { frame: '#2b2d2e' } as const;
/** A workshop of the fifties under a segment arch of corrugated sheet. */
export const archroof = example('archroof', 'Arched roof', {
  asDrawn: true, lot: { w: 30, d: 34 }, palette: { wall: GREY, material: 'corrugated', roof: '#a3a6a4', trim: '#5a5f60', door: '#1f5a63', interior: '#e4e2db' }, styleKey: 'industrial',
  hero: { level: 'l1', at: [-4, 2], rot: 90, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.8 },
  levels: [{
    id: 'l1', name: 'Machine shop', y: 0, height: 3.8, floor: 'concrete', footprint: [{ x: -5, z: -9, w: 10, d: 18 }],
    openings: [opening('S', 0, 'garage', 3.4, 3, 0, { color: '#1f5a63' }), opening('S', 3.4, 'door', 1, 2.2, 0, { color: '#1f5a63', id: 'front' }), ...[-6, -2, 2, 6].flatMap((z) => [opening('E', z, 'window', 2, 1.4, 1.4, { ...BLACK, grid: '2x2' }), opening('W', z, 'window', 2, 1.4, 1.4, { ...BLACK, grid: '2x2' })]), opening('N', 0, 'window', 3, 1.4, 1.4, { ...BLACK, grid: '2x2' })],
    rooms: [room('01', 'Machine shop', [-5, -9, 5, 9], { floor: { kind: 'concrete' }, ceiling: { kind: 'vault', rise: 2.6 } }, [put('dining-table', [0, -3]), put('writing-desk', [-3.8, 5], 90), by('N', -9, 3, 'open-shelving'), put('lounge-chair', [3, 5], 200)])],
  }],
  roofs: [{ over: { x: -5, z: -9, w: 10, d: 18 }, y: 3.8, type: 'gable', ridge: 'z', arch: 2, overhang: 0.25, finish: 'corrugated', color: '#a3a6a4' }],
  features: [{ type: 'trusses', level: 'l1', at: [0, 0], count: 5, style: 'tie' }],
  entry: { level: 'l1', side: 'S', at: 3.4 },
});
