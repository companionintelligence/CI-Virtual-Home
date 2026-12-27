import { by, opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const RENDER = '#e6e2d8', DARK = '#2b2f31', BODY = { x: -4.5, z: -3.6, w: 9, d: 7.2 }, frame = { frame: DARK } as const;
/** A small house of the thirties: a window goes around its south-east corner without a post, and one of glass from the floor up around its north-west one. */
export const cornerwindow = example('cornerwindow', 'House with windows around its corners', {
  asDrawn: true, styleKey: 'modern', lot: { w: 24, d: 24, street: 'S' }, palette: { wall: RENDER, material: 'stucco', roof: '#5a5d5e', trim: DARK, door: '#7a3b2c' },
  hero: { level: 'l1', at: [-4.1, 2.2], rot: 90, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.8 },
  levels: [
    { id: 'l1', name: 'Ground floor', y: 0.15, height: 2.8, floor: 'oak', footprint: [BODY],
      openings: [opening('S', 3, 'window', 2.6, 1.5, 0.75, { ...frame, around: { side: 'E', w: 2 } }), opening('N', -3, 'glass', 2.2, 2.5, 0.05, { ...frame, around: { side: 'W', w: 1.6 } }), opening('S', -1.4, 'door', 1, 2.1, 0, { color: '#7a3b2c', id: 'front' }), opening('N', 2.4, 'window', 1.4, 1.2, 1, frame)],
      rooms: [room('01', 'Living room', [-4.5, -3.6, 4.5, 3.6], { floor: { kind: 'oak' } }, [put('lounge-chair', [3.2, 2.2], 225), put('round-dining-table', [-2.8, -1.8]), put('sofa', [1, -1.4], 0), by('N', -3.6, 0.8, 'open-shelving')])] },
  ],
  roofs: [{ over: BODY, y: 2.95, type: 'hip', ridge: 'x', pitch: 24, overhang: 0.6, finish: 'tile', color: '#5a5d5e' }],
  site: [], entry: { level: 'l1', side: 'S', at: -1.4 },
});
