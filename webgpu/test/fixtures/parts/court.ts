import { by, opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const SHINGLE = '#8b8377', TEAL = '#1f7d7a', STONE = '#8b8478', FRAME = { frame: TEAL } as const, vault = { kind: 'vault', rise: 1.6 } as const;
/** A low house round a court that opens south, under one hipped skin of shingles, with a head at its corner where the same roof starts higher. */
export const court = example('court', 'House round a court', {
  asDrawn: true, lot: { w: 34, d: 32, street: 'N' }, palette: { wall: SHINGLE, material: 'timber', roof: SHINGLE, trim: '#7a7266', door: TEAL }, styleKey: 'craftsman',
  hero: { level: 'l1', at: [-7.6, 4], rot: 90, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.8 },
  levels: [
    {
      id: 'l1', name: 'Ground floor', y: 0, height: 2.75, floor: 'oak', footprint: [{ x: -8.2, z: -6.2, w: 7, d: 6.6 }, { x: -1.2, z: -6.2, w: 9.4, d: 5.4, h: 2.6 }, { x: -8.2, z: 0.4, w: 5.4, d: 5.8, h: 2.6 }, { x: 2.8, z: -0.8, w: 5.4, d: 7, h: 2.6 }],
      stairs: { type: 'timber', at: [-4.2, -5.4], rot: 270, to: 'l2', w: 0.9, run: 3, autoVoid: true },
      openings: [
        opening('N', 0, 'door', 1, 2.1, 0, { color: TEAL, id: 'front' }), opening('N', 4.4, 'window', 0.9, 1.1, 0.8, FRAME), opening('N', -7, 'window', 0.9, 1.1, 0.8, FRAME), opening('W', 2, 'window', 0.9, 1.1, 0.8, { ...FRAME, edgeZ: -8.2 }), opening('E', 2, 'window', 0.9, 1.1, 0.8, { ...FRAME, edgeZ: 8.2 }), opening('E', -3.4, 'window', 0.9, 1.1, 0.8, { ...FRAME, edgeZ: 8.2 }),
        opening('S', 0.8, 'slider', 3, 2.4, 0, { ...FRAME, edgeZ: -0.8 }), opening('E', 3, 'slider', 2.4, 2.4, 0, { ...FRAME, edgeZ: -2.8 }), opening('W', 3, 'slider', 2.4, 2.4, 0, { ...FRAME, edgeZ: 2.8 }), opening('S', 5.5, 'window', 0.9, 1.1, 0.8, FRAME), opening('S', -5.5, 'window', 0.9, 1.1, 0.8, FRAME),
      ],
      partitions: [{ from: [-8.2, 0.4], to: [-2.8, 0.4], door: 4 }],
      rooms: [
        room('01', 'Hearth room', [-8.2, -6.2, 8.2, -0.8], { floor: { kind: 'oak' } }, [put('sofa', [3.4, -3.6], 270), put('lounge-chair', [1.4, -4.8], 160), by('E', 8.2, -4.8, 'open-shelving'), put('round-dining-table', [5.8, -2.6])]),
        room('05', 'Passage', [-8.2, -0.8, -1.2, 0.4], { floor: { kind: 'oak' } }, []),
        room('02', 'West wing', [-8.2, 0.4, -2.8, 6.2], { floor: { kind: 'oak' }, ceiling: vault }, [put('platform-bed', [-5.4, 4.4], 180), put('lounge-chair', [-4, 1.4], 120), by('W', -8.2, 1.2, 'open-shelving'), put('writing-desk', [-7.4, 3.2], 90)]),
        room('03', 'East wing', [2.8, -0.8, 8.2, 6.2], { floor: { kind: 'oak' }, ceiling: vault }, [put('platform-bed', [5.6, 4.4], 180), put('lounge-chair', [4.2, 1], 240), by('E', 8.2, 0.4, 'open-shelving'), put('writing-desk', [7.4, 3.2], 270)]),
      ],
    },
    {
      id: 'l2', name: 'Room under the roof', y: 2.75, height: 3, knee: 0.55, floor: 'oak', footprint: [{ x: -8.2, z: -6.2, w: 7, d: 6.6 }], openings: [],
      rooms: [room('04', 'Room under the roof', [-8.2, -6.2, -1.2, 0.4], { floor: { kind: 'oak' } }, [put('platform-bed', [-5.6, -1.6], 0), put('lounge-chair', [-3, -2.2], 220), put('writing-desk', [-3.4, -0.9], 0), by('W', -8, -3, 'open-shelving', { h: 0.9 })])],
    },
  ],
  roofs: [
    { over: { x: -4.7, z: -6.2, w: 12.9, d: 5.4 }, y: 2.6, type: 'hip', ridge: 'x', pitch: 40, overhang: 0.5, overhangs: { S: 0.1 }, sweep: ['N', 'E', 'S', 'W'], finish: 'shake', color: SHINGLE },
    { over: { x: -8.2, z: -3, w: 5.4, d: 9.2 }, y: 2.6, type: 'hip', ridge: 'z', pitch: 40, overhang: 0.5, overhangs: { E: 0.1 }, sweep: ['N', 'E', 'S', 'W'], finish: 'shake', color: SHINGLE },
    { over: { x: 2.8, z: -6.2, w: 5.4, d: 12.4 }, y: 2.6, type: 'hip', ridge: 'z', pitch: 40, overhang: 0.5, overhangs: { W: 0.1 }, sweep: ['N', 'E', 'S', 'W'], finish: 'shake', color: SHINGLE },
    { over: { x: -8.2, z: -6.2, w: 7, d: 6.6 }, y: 3.3, type: 'hip', ridge: 'x', pitch: 45, overhang: 0.4, finish: 'shake', color: SHINGLE, dormers: [{ side: 'W', at: -2.9, w: 1.4, style: 'gable' }], chimney: { at: [-0.4, -3.4], w: 1.3, d: 1, h: 1.6, material: 'stone', color: STONE } },
  ],
  site: [{ type: 'patio', at: [0, 2.7], w: 5.4, d: 6.8, surface: 'gravel' }, { type: 'tree', at: [0.4, 2.8], species: 'birch', h: 7 }, { type: 'path', path: [[0, -6.6], [0, -16]], w: 1.2, surface: 'gravel' }],
  entry: { level: 'l1', side: 'N', at: 0 },
});
