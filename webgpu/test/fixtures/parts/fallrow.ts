import { by, opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const CREAM = '#e9dfc6', STONE = '#d9d0bd', BODY = { x: -4.6, z: -4.4, w: 9.2, d: 8.8 }, sash = { frame: '#f3efe4', grid: '2x2', surround: { kind: 'stone', color: STONE, w: 0.14 } } as const;
/** A town house in the middle of a terrace that falls down its hill, its street to the east, with stone copings between the slate roofs. */
export const fallrow = example('fallrow', 'House in a falling terrace', {
  asDrawn: true, styleKey: 'cottage', palette: { wall: CREAM, material: 'stucco', roof: '#565e66', trim: '#f3efe4', door: '#2f4f43' },
  lot: { w: 26, d: 9.6, street: 'E', ground: 'urban', context: 'city', land: { heights: [[-13, 4.8, 0.2], [13, 4.8, 0.2], [-13, -4.8, -0.32], [13, -4.8, -0.32]], uneven: 0, street: { y: -0.1, climb: 0.054 } } },
  hero: { level: 'l1', at: [-0.5, 3.9], rot: 180, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.8 },
  levels: [
    { id: 'l1', name: 'Ground floor', y: 0.45, height: 3.1, floor: 'oak', plinth: { h: 0.6, material: 'stone', color: STONE, proud: 0.05 }, footprint: [BODY], stairs: { type: 'timber', at: [-1.2, -3.7], rot: 90, to: 'l2', w: 0.95, run: 3.8, autoVoid: true },
      openings: [opening('E', -2.6, 'door', 1.1, 2.6, 0, { color: '#2f4f43', transom: 0.42, id: 'front', surround: { kind: 'stone', color: STONE, w: 0.18 } }), opening('E', 0.4, 'window', 1.15, 1.9, 0.7, sash), opening('E', 2.8, 'window', 1.15, 1.9, 0.7, sash), opening('W', 0, 'window', 1.3, 1.9, 0.7, sash), opening('W', 2.8, 'window', 1.3, 1.9, 0.7, sash)],
      rooms: [room('01', 'Living room', [-4.6, -4.4, 4.6, 4.4], { floor: { kind: 'oak' } }, [put('sofa', [1.4, 2.6], 180), put('round-dining-table', [-2.6, 1.4]), put('lounge-chair', [2.8, 0.6], 270), by('S', 4.4, -3, 'open-shelving')])] },
    { id: 'l2', name: 'First floor', y: 3.8, height: 2.9, floor: 'oak', footprint: [BODY],
      openings: [...[-2.6, 0.4, 2.8].map((z) => opening('E', z, 'window', 1.15, 1.8, 0.6, sash)), ...[-1, 2.6].map((z) => opening('W', z, 'window', 1.15, 1.7, 0.7, sash))],
      rooms: [room('02', 'Bedroom', [-4.6, -4.4, 4.6, 4.4], { floor: { kind: 'oak' } }, [put('platform-bed', [2.4, 2.2], 180), put('writing-desk', [-3.2, 1], 90), put('lounge-chair', [3.2, -1.6], 250), by('S', 4.4, -2.6, 'open-shelving')])] },
  ],
  roofs: [{ over: BODY, y: 6.7, type: 'gable', ridge: 'z', pitch: 35, overhang: 0.25, finish: 'slate', color: '#565e66', chimney: { at: [0.8, 4], w: 1.3, d: 0.7, h: 1.4, material: 'brick', color: '#c1a171' } }],
  features: [{ type: 'row', left: 1, right: 2, climb: -0.5, party: 'stone', partyColor: STONE, walls: ['#d8c39a', '#e4dccb', '#cfc4ae'], doors: ['#7c2f2a', '#23262a', '#3f5f7a'] }],
  site: [], entry: { level: 'l1', side: 'E', at: -2.6, stoop: { w: 1.6, depth: 1, material: 'stone', color: STONE } },
});
