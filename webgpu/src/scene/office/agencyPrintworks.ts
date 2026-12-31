import { bench, by, opening, put, room, run, seat, table, around, wallX, wallZ, type Office } from './layout';

const BRICK = '#5d5052', INK = '#172737', PINK = '#d9436a', TEAL = '#1f9c92', PLASTER = '#ece8e0', OAK = '#c79a68';
const steel = { frame: INK, grid: 'vertical', head: 'flat', surround: { kind: 'brick-soldier', color: '#463c3e', sill: 0.06 } } as const;
const plain = { style: 'industrial', palette: { wood: OAK, fabric: '#4d5964', accent: PINK }, floor: { kind: 'oak', color: '#b08a60' }, walls: { kind: 'painted-brick', color: PLASTER }, fixtures: { fan: false, pendants: 0 }, lock: true } as const;
const units = { top: 'concrete', color: INK }, glass = { style: 'glass', color: INK } as const;

/** A former printworks with a gallery. A design agency pins its work to the wall and still inks a press by hand. */
export const agencyPrintworks: Office = {
  id: 'agency-printworks', name: 'Print workshop',
  stops: [
    { id: 'desk', level: 'l1', at: [0.2, 2.35], y: 0.95, turn: 0 }, { id: 'table', level: 'l1', at: [6, -0.2], y: 0.8, turn: 90 },
    { id: 'studio', level: 'l1', at: [1.3, -1.5], y: 1.05, turn: 0 }, { id: 'server', level: 'l1', at: [-6.2, -5.28], y: 1.08, turn: 0 },
  ],
  spec: {
    id: 'agency-printworks', name: 'Print workshop', author: 'Companion Intelligence', use: 'office', office: { headcount: 14, company: 'gutterfold' }, defaults: 2, styleKey: 'industrial',
    lot: { w: 25, d: 19, ground: 'urban', context: 'city', street: 'S', sidewalk: { material: 'concrete', width: 2.2 }, streetFurniture: ['bollard', 'bike-rack'] },
    palette: { wall: BRICK, trim: INK, roof: '#3f4244', accent: PINK, material: 'brick', door: INK, interior: PLASTER, keep: ['wall', 'trim', 'accent', 'door'] },
    lighting: { preset: 'day', sunBearing: 200 },
    levels: [
      {
        id: 'l1', name: 'Studio', y: 0, height: 3.52, floor: 'oak', interior: PLASTER, trimColor: INK,
        footprint: [{ x: -8, z: -5.5, w: 3.6, d: 11, material: 'brick', color: '#6a5a58' }, { x: -4.4, z: -5.5, w: 12.4, d: 11, material: 'brick', color: BRICK }],
        openings: [
          opening('S', -6.2, 'door', 2, 2.4, 0, { style: 'entry', leaf: 'french', transom: 0.62, color: INK, id: 'front', lantern: true, canopy: { kind: 'awning', depth: 1.3, color: PINK, extend: 0.4 }, ...steel }),
          ...[-2.3, 1.9].map((x) => opening('S', x, 'window', 2.8, 2.5, 0.55, steel)), opening('S', 6, 'window', 2.2, 2.3, 0.75, steel),
          opening('E', 3.5, 'window', 2, 2.1, 0.95, steel), opening('E', -0.2, 'window', 2, 2.3, 0.75, steel), opening('E', -3.8, 'window', 1.6, 1.4, 1.65, steel),
          opening('N', 6, 'window', 1.8, 1.4, 1.65, steel), opening('N', 2.6, 'window', 1.6, 2.2, 0.85, steel), opening('W', 3.6, 'window', 1.7, 2.1, 0.85, steel), opening('W', 0.6, 'window', 1, 1.75, 1.2, steel),
        ],
        partitions: [
          wallX(1.6, -8, -4.4), wallZ(-4.4, 1.6, 5.5, [[3.1, 1.9]], { doorStyle: 'cased' }), wallZ(-6, -0.4, 1.6, [[0.65, 0.88]], { doorStyle: 'glazed', doorColor: INK }), wallX(-0.4, -8, -6),
          wallX(-1.9, -8, -4.4, [[-5.05, 0.92]], { doorColor: INK }), wallZ(-4.4, -5.5, -1.9), wallX(-2, -1.1, 4), wallX(-2, 4, 8), wallX(1.6, 4, 8),
          wallZ(4, -5.5, -2, [[-2.75, 0.95]], { doorStyle: 'glazed', doorColor: INK }), wallZ(4, -2, 1.6, [[1, 0.95]], glass), wallZ(4, 1.6, 5.5, [[3.75, 1.9]], { doorStyle: 'cased' }),
        ],
        stairs: { type: 'timber', at: [-3.9, -4.75], rot: 90, to: 'l2', w: 1.2, riser: 'open', stringer: INK, treadWood: 'oak', autoVoid: true },
        rooms: [
          room('01', 'Reception', [-8, 1.6, -4.4, 5.5], { ...plain, program: 'foyer', floor: { kind: 'concrete', color: '#96928b' }, walls: { kind: 'painted-brick', color: PLASTER, feature: { side: 'N', kind: 'paint', color: TEAL } } }, [
            put('reception-desk', [-6.75, 3], 0, { w: 1.9, panel: INK }), put('task-chair', [-6.8, 2.25], 6, { color: '#3d4a55' }), by('N', 1.6, -7.2, 'framed-poster', { colors: [PINK, '#efe6d8', INK, TEAL], variant: 1, y: 1.36 }), by('N', 1.6, -6.35, 'framed-poster', { colors: ['#e8b23a', '#efe6d8', PINK, INK], variant: 2, y: 1.36 }),
            put('door-mat', [-6.2, 4.85], 180, { w: 1.8, d: 0.9 }), put('fiddle-leaf', [-7.53, 5.05], 0, { w: 0.66, d: 0.66, h: 1.9 }), put('pendant-lamp', [-7.2, 3], 0, { drop: 1, color: INK }), put('pendant-lamp', [-6.3, 3], 0, { drop: 1, color: INK }),
          ]),
          room('02', 'Phone Booth', [-8, -0.4, -6, 1.6], { ...plain, program: 'study', floor: { kind: 'carpet', color: '#6b7078' }, walls: { kind: 'paint', color: '#a3bcb8' } }, [by('N', -0.4, -7.1, 'writing-desk', { w: 1.1, d: 0.55 }), put('laptop', [-7.1, 0], 4, { y: 0.75 }), put('conference-chair', [-7.05, 0.75], 186, { color: PINK }), by('N', -0.4, -7.1, 'pin-board', { w: 1.1, h: 0.7, y: 1.5 })]),
          room('03', 'Comms Room', [-8, -5.5, -4.4, -1.9], { ...plain, floor: { kind: 'concrete', color: '#8d8a84' }, walls: { kind: 'paint', color: '#e2e2de', feature: { side: 'N', kind: 'paint', color: '#3c5566' } } }, [
            by('W', -8, -4.4, 'server-cabinet'), by('W', -8, -3, 'steel-shelving', { w: 1.4, load: ['paper', 'boxes', 'tins', 'boxes'] }), by('E', -4.4, -4.2, 'steel-shelving', { w: 1.8, load: ['files', 'paper', 'boxes', 'bins'] }), put('bar-light', [-6.2, -3.6], 0, { w: 1.5, drop: 0.5 }),
          ]),
          room('04', 'Proof Nook', [-8, -1.9, -4.4, 1.6], { ...plain, program: 'hall' }, [by('W', -8, -1.15, 'lockers', { w: 1.1 }), by('N', -1.9, -6.6, 'framed-poster', { colors: [INK, '#efe6d8', '#e8b23a', PINK], variant: 0 }), put('snake-plant', [-5.65, 1.3])]),
          room('05', 'Studio Floor', [-4.4, -2, 4, 5.5], { ...plain, program: 'workspace', seats: 8, ceiling: { kind: 'double' }, walls: { kind: 'painted-brick', color: PLASTER, feature: { side: 'S', kind: 'brick', color: '#7a5f59' } } }, [
            bench([0.2, 2], 0, 4, { w: 1.4, color: '#4d5964' }), by('N', -2, 1.45, 'pinup-wall', { w: 4.4, y: 1.03 }), by('N', -2, 0.6, 'flat-file', { w: 1.25, color: TEAL }), by('N', -2, 1.95, 'flat-file', { w: 1.25, color: TEAL }), by('N', -2, 3.2, 'tube-bin'), put('cutting-kit', [0.6, -1.46], 0, { y: 0.92, w: 1.05 }), put('paper-piles', [1.95, -1.46], 0, { y: 0.92, w: 1 }),
            put('platen-press', [-3.35, 4.78], 90, { color: '#2f3c48', ink: PINK }), put('drying-rack', [-3.9, 0.1], 90), put('work-stool', [-0.3, -0.75], 20), put('fiddle-leaf', [3.5, 5.02], 0, { w: 0.7, d: 0.7, h: 2.1 }), ...[-1.9, -0.5, 0.9, 2.3].map((x) => put('bar-light', [x, 2], 0, { w: 1.25, top: 6.82, drop: 4.1 })),
          ]),
          room('06', 'Stair Hall', [-4.4, -5.5, 4, -2], { ...plain, program: 'hall' }, [by('S', -2, 0.6, 'low-bookshelf', { w: 1.6 }), by('S', -2, 2.3, 'framed-poster', { colors: [TEAL, '#efe6d8', INK, PINK], variant: 1 }), put('snake-plant', [3.55, -5.0])]),
          room('07', 'Print Room', [4, -5.5, 8, -2], { ...plain, program: 'studio', floor: { kind: 'concrete', color: '#96928b' } }, [
            by('N', -5.5, 5.65, 'plotter', { colors: [PINK, '#efe6d8', TEAL, '#e8b23a'] }), by('E', 8, -3.85, 'flat-file', { w: 1.5, color: '#8b9299' }), put('drawing-spread', [7.45, -3.85], 270, { y: 0.92, w: 1.1, d: 0.6 }), by('S', -2, 6.7, 'steel-shelving', { w: 1.6, load: ['paper', 'paper', 'boxes', 'paper'] }), by('N', -5.5, 7.35, 'tube-bin'), put('bar-light', [6, -3.8], 0, { w: 1.5, drop: 0.5 }),
          ]),
          room('08', 'Pitch Room', [4, -2, 8, 1.6], { ...plain, program: 'meeting', seats: 8, floor: { kind: 'carpet', color: '#565d68' } }, [
            table([6.05, -0.2], 90, { w: 2.5, d: 1.1, seats: 6, chairs: { color: '#c44a68' } }), by('N', -2, 6.05, 'wall-screen', { w: 1.6, h: 0.92 }), by('S', 1.6, 6, 'pin-board', { w: 2.4, h: 1.15 }), put('bar-light', [6.05, -0.2], 90, { w: 1.8, drop: 0.9 }),
          ]),
          room('09', 'Studio Kitchen', [4, 1.6, 8, 5.5], { ...plain, program: 'kitchen', floor: { kind: 'checker', color: '#e3dfd6', color2: '#4b5358' }, walls: { kind: 'tile', color: '#e8e4da', h: 2.2 }, kitchen: { layout: 'single', island: false, sinkWall: 'N', windowOverSink: false, top: 'concrete', color: INK } }, [
            run('N', 1.6, 4.15, [['fridge', 0.75], ['counter-run', 0.6, units], ['sink-run', 1.2, units], ['dishwasher', 0.6], ['counter-run', 0.55, units]]), by('N', 1.6, 6.5, 'upper-cabinets', { w: 1.8, y: 1.45, color: INK }), put('coffee-maker', [5.2, 2.02], 0, { y: 0.9 }), put('microwave', [7.55, 2.0], 0, { y: 0.9 }),
            put('round-dining-table', [6, 4.1], 0, { r: 0.6 }), around([6, 4.1], 0.6, 5, 'bentwood-chair', { turn: 20 }), put('fruit-bowl', [6, 4.1], 0, { y: 0.75 }), put('enamel-lamp', [6, 4.1], 0, { drop: 1.35, color: PINK }), put('monstera', [7.45, 5], 0, { w: 0.75, d: 0.75, h: 1.1 }),
          ]),
        ],
      },
      {
        id: 'l2', name: 'Gallery', y: 3.52, height: 3.3, floor: 'oak', interior: PLASTER, trimColor: INK,
        footprint: [{ x: -4.4, z: -5.5, w: 12.4, d: 11, material: 'brick', color: BRICK }],
        openings: [
          ...[-2.3, 1.9].map((x) => opening('S', x, 'window', 2.8, 2.1, 0.5, steel)), opening('S', 6, 'window', 2.2, 2, 0.6, steel), ...[-3.3, 0.6, 4].map((z) => opening('E', z, 'window', 1.9, 2, 0.6, steel)),
          opening('N', 6, 'window', 1.8, 1.9, 0.7, steel), opening('N', 2.6, 'window', 1.6, 1.9, 0.7, steel), opening('N', -1.4, 'window', 2.2, 1.9, 0.7, steel), opening('W', 1.6, 'window', 2.4, 1.7, 0.9, steel),
        ],
        partitions: [wallZ(4, -5.5, -3.2, [[-3.85, 0.92]], { doorStyle: 'glazed', doorColor: INK }), wallX(-3.2, 4, 8, [], glass)],
        balustrades: [{ from: [4, -2], to: [4, 5.5], style: 'metal' }, { from: [-4.4, -2], to: [4, -2], style: 'metal' }],
        rooms: [
          room('10', 'Gallery Landing', [-4.4, -5.5, 4, -2], { ...plain, program: 'hall' }, [
            by('W', -4.4, -3.45, 'framed-poster', { colors: [PINK, INK, '#efe6d8', '#e8b23a'], variant: 2, w: 0.8, h: 1.1, y: 1.0 }), by('W', -4.4, -2.5, 'framed-poster', { colors: [TEAL, '#e8b23a', '#efe6d8', INK], variant: 0, w: 0.8, h: 1.1, y: 1.0 }), by('W', -4.4, -2.95, 'bench', { w: 1.5, color: PINK }), put('patterned-rug', [-2.9, -3.0], 90, { w: 1.5, d: 1.9, pattern: 'abstract', color: TEAL }),
            by('N', -5.5, 0.45, 'framed-poster', { colors: ['#efe6d8', INK, PINK, TEAL], variant: 1, w: 1.05, h: 1.45, y: 0.8 }), by('N', -5.5, 2.45, 'cushioned-bench', { w: 1.6, color: TEAL }), put('patterned-rug', [2.35, -4.3], 0, { w: 1.9, d: 1.3, pattern: 'stripe', color: PINK }), put('rubber-plant', [3.65, -5.1]),
            put('plinth', [1.36, -5.22], 0, { h: 0.95, w: 0.4, d: 0.4, show: 'column' }), put('snake-plant', [-4.05, -3.95]), put('track-lights', [-2.4, -2.95], 0, { w: 2.1 }), put('track-lights', [1.6, -4.3], 0, { w: 1.5 }),
          ]),
          room('11', 'Producer Office', [4, -5.5, 8, -3.2], { ...plain, program: 'study' }, [seat([6.6, -4.7], 0, { w: 1.5, color: '#3d4a55' }), by('E', 8, -4.1, 'filing-cabinet', { drawers: 2, h: 0.72 }), by('N', -5.5, 4.75, 'framed-poster', { colors: [TEAL, '#e8b23a', '#efe6d8', INK], variant: 1, w: 0.5, h: 0.7 })]),
          room('12', 'Open Office Mezzanine', [4, -3.2, 8, 5.5], { ...plain, program: 'workspace', seats: 8 }, [
            bench([6.05, 1.8], 90, 4, { w: 1.4, color: '#4d5964' }), by('N', -3.2, 7.2, 'low-bookshelf', { w: 1.2 }), ...[-0.2, 1.8, 3.8].map((z) => put('bar-light', [6.05, z], 90, { w: 1.4, drop: 0.9 })), put('snake-plant', [7.6, 5.05]),
          ]),
        ],
      },
    ],
    roofs: [
      { over: { x: -8, z: -5.5, w: 3.6, d: 11 }, y: 3.52, type: 'flat', parapet: 0.5, overhang: 0, color: '#3f4244', trim: '#8d8882', finish: 'membrane' },
      { over: { x: -4.4, z: -5.5, w: 12.4, d: 11 }, y: 6.82, type: 'flat', parapet: 0.7, overhang: 0, color: '#3f4244', trim: '#8d8882', finish: 'membrane', skylights: [{ at: [-1.8, 1.6], w: 2.6, d: 1.3 }, { at: [2, 1.6], w: 2.6, d: 1.3 }] },
    ],
    facade: { zones: [], bands: [{ y: 3.42, h: 0.22, material: 'concrete', color: '#a7a198', proud: 0.05 }, { y: 6.6, h: 0.18, material: 'concrete', color: '#a7a198', proud: 0.05 }] },
    features: [{ type: 'wall-text', level: 'l2', side: 'S', at: 1.9, text: 'PRINT WORKS', size: 0.23, y: 2.89, color: '#fff3d2' }],
    site: [
      { type: 'path', path: [[-6.2, 5.6], [-6.2, 9.5]], w: 2.4, surface: 'concrete', color: '#a19c92' }, { type: 'planter', at: [-2.3, 6.3], w: 2.2, d: 0.6, color: INK }, { type: 'planter', at: [1.9, 6.3], w: 2.2, d: 0.6, color: INK }, { type: 'bicycle', at: [5.4, 6.9], rot: 0 }, { type: 'bicycle', at: [6.3, 6.9], rot: 180 },
      { type: 'tree', at: [-9.9, 7], species: 'birch', h: 6.4 }, { type: 'tree', at: [10, 7], species: 'birch', h: 7 }, { type: 'wall-low', path: [[-11.4, -8.6], [11.4, -8.6]], t: 0.3, h: 2.4, surface: 'brick', color: BRICK, cap: '#a7a198' }, { type: 'patio', at: [0, -7.1], w: 16, d: 2.6, surface: 'concrete', color: '#a7a39a' }, { type: 'bench', at: [2, -7.9], rot: 0 },
    ],
    hero: { level: 'l1', at: [-6.2, -5.28], rot: 0, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 1.3, surfaceColor: OAK },
    entry: { level: 'l1', side: 'S', at: -6.2 },
  },
};
