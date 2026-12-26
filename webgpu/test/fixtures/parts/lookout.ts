import { by, opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const ROSE = '#d9a08c', STONE = '#ece6da', sash = { frame: STONE, grid: '2x2', surround: { kind: 'stone', color: STONE, w: 0.16 } } as const, WELL = { x: -0.8, z: -0.8, w: 1.6, d: 1.6 };
/** A square villa whose low hipped roof carries a room of glass; a well goes from the hall floor up to it. */
export const lookout = example('lookout', 'Lantern room', {
  asDrawn: true, lot: { w: 30, d: 30 }, palette: { wall: ROSE, trim: STONE, roof: '#9aa3a6', door: '#e0674f', interior: '#efe9dd' }, styleKey: 'cottage',
  hero: { level: 'l1', at: [3, 0], rot: 270, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.8 },
  levels: [
    {
      id: 'l1', name: 'Ground floor', y: 0, height: 3.2, floor: 'oak', footprint: [{ x: -4.6, z: -4.6, w: 9.2, d: 9.2 }], stairs: { type: 'closed', at: [-3.6, 1.6], rot: 180, to: 'l2', w: 0.9, run: 3.6, autoVoid: true },
      openings: [opening('S', 0, 'door', 1.1, 2.4, 0, { color: '#e0674f', id: 'front' }), ...[-3, 3].map((u) => opening('S', u, 'window', 1.1, 2.1, 0.7, sash)), ...(['N', 'E', 'W'] as const).flatMap((s) => [-3, 0, 3].map((u) => opening(s, u, 'window', 1.1, 2.1, 0.7, sash)))],
      rooms: [room('01', 'Hall', [-4.6, -4.6, 4.6, 4.6], { floor: { kind: 'oak' } }, [put('sofa', [2.6, 3.2], 180), put('lounge-chair', [3.2, -2.6], 220), by('N', -4.6, 1.5, 'open-shelving'), put('writing-desk', [-1.6, -3.6])])],
    },
    {
      id: 'l2', name: 'Upper floor', y: 3.2, height: 2.9, floor: 'oak', footprint: [{ x: -4.6, z: -4.6, w: 9.2, d: 9.2 }], voids: [WELL], stairs: { type: 'spiral', at: [1.6, 0], rot: 0, to: 'l3', w: 1.5, run: 1.5, autoVoid: true },
      openings: (['N', 'E', 'S', 'W'] as const).flatMap((s) => [-3, 0, 3].map((u) => opening(s, u, 'window', 1.1, 1.9, 0.6, sash))),
      rooms: [room('02', 'Gallery', [-4.6, -4.6, 4.6, 4.6], { floor: { kind: 'oak' } }, [put('platform-bed', [2.8, -3], 270), put('lounge-chair', [3, 3], 200), by('N', -4.6, -1.5, 'open-shelving'), put('writing-desk', [-1.4, 3.9], 180)])],
    },
    {
      id: 'l3', name: 'Lantern', y: 7.1, aloft: true, height: 3.1, floor: 'oak', footprint: [{ x: -2, z: -2, w: 4, d: 4 }], voids: [WELL],
      openings: (['N', 'E', 'S', 'W'] as const).flatMap((s) => [opening(s, 0, 'window', 3.6, 2, 0.75, { frame: STONE })]),
      rooms: [room('03', 'Lantern', [-2, -2, 2, 2], { floor: { kind: 'oak' } }, [put('lounge-chair', [-1.4, -1.4], 45), put('side-table', [-1.4, -0.4]), put('floor-lamp', [-1.6, 1.6])])],
    },
  ],
  roofs: [
    { over: { x: -4.6, z: -4.6, w: 9.2, d: 9.2 }, y: 6.1, type: 'hip', ridge: 'x', pitch: 18, overhang: 0.7, finish: 'zinc', color: '#9aa3a6', soffit: STONE },
    { over: { x: -2, z: -2, w: 4, d: 4 }, y: 10.2, type: 'hip', ridge: 'x', pitch: 14, overhang: 0.25, finish: 'zinc', color: '#9aa3a6', soffit: STONE, tops: [{ kind: 'ball' }] },
  ],
  entry: { level: 'l1', side: 'S', at: 0 },
});
