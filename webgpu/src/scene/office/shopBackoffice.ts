import { around, by, opening, put, room, run, wallX, wallZ, type Office } from './layout';

const BRICK = '#c08a72', NAVY = '#277758', CORAL = '#e0664f', BLUSH = '#f6e2cf', SAGE = '#74a68a', PINE = '#d3a670', CREAM = '#f6efe2', LAKE = '#2f6f7c', OCHER = '#dca03c';
const wood = { frame: CREAM, grid: 'none', surround: { kind: 'casing', color: CREAM, w: 0.12, sill: 0.06 } } as const, shop = { frame: NAVY, grid: 'vertical', surround: { kind: 'casing', color: NAVY, w: 0.16 } } as const;
const look = { style: 'cottage', palette: { wood: PINE, fabric: '#8fae9b', accent: CORAL }, floor: { kind: 'oak', color: '#b98f62' }, walls: { kind: 'wainscot', color: BLUSH, lower: CREAM }, fixtures: { fan: false, pendants: 0 }, lock: true } as const, units = { top: 'butcher', color: SAGE };
const tiles = { kind: 'checker', color: '#efe7d8', color2: '#8aa692', scale: 0.4 } as const;

/** A florist's shop in a brick terrace, with the rooms behind it where weddings are planned, tied and billed. */
export const shopBackoffice: Office = {
  id: 'shop-backoffice', name: 'Wedding florist',
  stops: [
    { id: 'desk', level: 'l1', at: [-7.05, -1.72], y: 0.95, turn: 90 }, { id: 'table', level: 'l1', at: [-2.3, -0.75], y: 0.8, turn: 0 },
    { id: 'studio', level: 'l1', at: [2.6, -2.3], y: 1, turn: 270 }, { id: 'server', level: 'l1', at: [-7.13, -0.92], y: 0.83, turn: 90 },
  ],
  spec: {
    id: 'shop-backoffice', name: 'Wedding florist', author: 'Companion Intelligence', use: 'office', office: { headcount: 10, company: 'posy-and-pail' }, defaults: 2, styleKey: 'cottage',
    lot: { w: 21, d: 19, ground: 'urban', context: 'city', street: 'S', sidewalk: { material: 'pavers', width: 2.6 }, streetFurniture: ['bench', 'bollard'] },
    palette: { wall: BRICK, trim: CREAM, roof: '#5b5450', accent: NAVY, material: 'brick', door: NAVY, interior: BLUSH, keep: ['wall', 'trim', 'accent', 'door'] },
    lighting: { preset: 'day', sunBearing: 165 },
    levels: [{
      id: 'l1', name: 'Shop', y: 0, height: 3.8, floor: 'oak', interior: BLUSH,
      footprint: [{ x: -7.6, z: -5.75, w: 11, d: 11.5, material: 'brick', color: BRICK }, { x: 3.4, z: -5.75, w: 4.2, d: 11.5, material: 'brick', color: '#a5735f' }],
      openings: [
        ...[-5.4, 1.2].map((x) => opening('S', x, 'glass', 3.4, 2.55, 0.42, { ...shop, transom: 0.45, canopy: { kind: 'awning', depth: 1.15, color: NAVY, extend: 0.12 } })), opening('S', -2.1, 'door', 1.8, 2.4, 0, { style: 'entry', leaf: 'french', transom: 0.5, color: NAVY, id: 'front', ...shop }),
        // The ceramics shop has its own street entrance. The party wall stays intact.
        opening('S', 4.4, 'door', 1.05, 2.4, 0, { leaf: 'glazed', color: LAKE, transom: 0.52, frame: LAKE }),
        opening('S', 6.2, 'glass', 1.95, 2.55, 0.42, { frame: LAKE, grid: 'vertical', blinds: { color: '#d8cfbd', drop: 0.18 } }),
        opening('N', -5.8, 'window', 1.4, 1.75, 1.25, wood), opening('N', 1.4, 'window', 2.4, 1.9, 1.15, wood), opening('N', 5.5, 'window', 1.6, 1.8, 1, { ...wood, blinds: { color: '#d8cfbd', drop: 0.96 } }), opening('N', -1.15, 'door', 0.95, 2.4, 0, { leaf: 'single', color: NAVY }), opening('W', 3.4, 'window', 1.6, 2.1, 0.8, wood),
      ],
      partitions: [
        wallZ(3.4, -5.75, 5.75), wallX(0.95, -7.6, -4, [[-4.7, 0.92]], { doorColor: SAGE }), wallX(0.95, -4, -0.6, [[-1.25, 0.95]], { style: 'glass', color: NAVY }), wallX(0.95, -0.6, 3.4, [[1.3, 1.3]], { doorStyle: 'cased' }),
        wallZ(-4, -5.75, 0.95), wallZ(-0.6, -5.75, 0.95, [[-3.6, 0.92]], { doorColor: SAGE }), wallX(-2.65, -7.6, -4, [[-4.65, 0.88]], { doorColor: SAGE }), wallX(-2.65, -4, -0.6),
      ],
      rooms: [
        room('01', 'Shop Floor', [-7.6, 0.95, 3.4, 5.75], { ...look, program: 'studio', floor: tiles }, [
          put('flower-stand', [-6.0, 4.75], 180, { w: 1.9 }), put('flower-stand', [1.25, 4.8], 180, { w: 2.2 }), put('flower-buckets', [-4.3, 5.0], 180, { w: 1 }), put('display-table', [-4.3, 2.9], 0, { w: 1.7, d: 0.8 }), put('bouquet', [-4.75, 2.9], 20, { y: 0.86 }), put('bouquet', [-4.15, 2.8], 80, { y: 0.86, lay: true }), put('bouquet', [-3.75, 3.05], 200, { y: 0.86, jar: 'zinc' }),
          put('cash-desk', [1.6, 2.25], 0, { w: 1.7 }), put('work-stool', [2.3, 1.62], 20), by('N', 0.95, 2.7, 'open-shelving', { w: 1.1, h: 2 }), by('W', -7.6, 1.75, 'open-shelving', { w: 1.2, h: 2 }), by('E', 3.4, 3.1, 'wreath'), by('E', 3.4, 4.3, 'flower-buckets', { w: 1.3 }), by('N', 0.95, -6.2, 'wreath', { y: 1.15 }),
          put('door-mat', [-2.1, 5.15], 180, { w: 1.6, d: 0.8 }), ...[-5.4, -3.2, -1, 1.2].map((x) => put('pendant-lamp', [x, 3.3], 0, { drop: 0.95, color: NAVY })), put('olive-tree-pot', [-3.3, 5.25], 0, { w: 0.65, d: 0.65, h: 1.4 }), by('N', 0.95, -6.2, 'console-table', { w: 1.4 }), put('vase', [-6.55, 1.24], 0, { y: 0.8 }), put('bouquet', [-5.9, 1.24], 60, { y: 0.8, jar: 'zinc' }),
        ]),
        room('02', 'Back Office', [-7.6, -2.65, -4, 0.95], { ...look, program: 'study' }, [
          put('writing-desk', [-7.13, -1.35], 90, { w: 1.9, d: 0.68 }), put('companion-core', [-7.13, -0.92], 90, { y: 0.75 }), put('desk-set', [-7.13, -1.72], 90, { y: 0.75, w: 1, d: 0.58, screens: 1 }), put('task-chair', [-6.38, -1.55], 262, { color: '#8fae9b' }), by('N', -2.65, -6.3, 'filing-cabinet', { color: SAGE }), by('N', -2.65, -5.82, 'filing-cabinet', { color: SAGE, drawers: 2, h: 0.72 }), put('printer', [-5.82, -2.26], 0, { y: 0.72 }),
          by('W', -7.6, 0.3, 'bookshelf', { w: 0.9 }), by('W', -7.6, -1.5, 'pin-board', { w: 1.5, h: 0.85, y: 1.75 }), by('E', -4, -0.6, 'steel-shelving', { w: 1.5, load: ['files', 'boxes', 'files', 'boxes'] }), put('enamel-lamp', [-5.8, -0.9], 0, { drop: 1.1, color: CORAL }), put('desk-lamp', [-7.3, -0.55], 100, { y: 0.75 }), put('area-rug', [-5.7, -0.9], 0, { w: 1.9, d: 1.6, color: '#c9d6c7' }),
        ]),
        room('03', 'Consultation Room', [-4, -2.65, -0.6, 0.95], { ...look, program: 'meeting', seats: 4, walls: { kind: 'wainscot', color: '#dfe7d8', lower: CREAM } }, [
          put('round-dining-table', [-2.3, -0.75], 0, { r: 0.58 }), around([-2.3, -0.75], 0.58, 4, 'shell-chair', { turn: 45, chairs: { color: '#f0e0d0' } }), put('bouquet', [-2.5, -0.92], 0, { y: 0.75 }), put('drawing-spread', [-1.98, -0.58], 24, { y: 0.75, w: 0.44, d: 0.3, weights: false }), by('N', -2.65, -2.3, 'pinup-wall', { w: 2.4, h: 1.2, y: 1 }), put('enamel-lamp', [-2.3, -0.75], 0, { drop: 1.35, color: CORAL }), put('circular-rug', [-2.3, -0.75], 0, { r: 1.3, color: '#e9d3bf' }),
        ]),
        room('04', 'Workroom', [-0.6, -5.75, 3.4, 0.95], { ...look, program: 'studio', floor: { kind: 'concrete', color: '#b3aea3' }, walls: { kind: 'tile', color: '#f1ebdf', h: 2 } }, [
          by('E', 3.4, -2.3, 'drawer-bench', { w: 3.2, vise: false, color: SAGE }), put('ribbon-rack', [3.14, -3.3], 270, { y: 0.92, w: 0.9 }), put('bouquet', [2.85, -2.45], 90, { y: 0.92, lay: true }), put('bouquet', [2.9, -1.75], 10, { y: 0.92 }), put('flower-buckets', [2.85, -1.15], 270, { y: 0.92, w: 0.4 }), by('E', 3.4, -2.3, 'pin-board', { w: 1.6, h: 0.8, y: 1.85 }), put('work-stool', [2.25, -2.7], 100),
          by('N', -5.75, 1.0, 'sink-run', { w: 1.6, ...units }), by('N', -5.75, 2.55, 'counter-run', { w: 1.5, ...units }), by('W', -0.6, -1.85, 'flower-buckets', { w: 1.9 }), by('W', -0.6, -5.05, 'flower-buckets', { w: 0.95 }), by('W', -0.6, -0.1, 'steel-shelving', { w: 1.2, load: ['jars', 'jars', 'boxes', 'jars'] }), ...[-4, -1.4].map((z) => put('bar-light', [2.2, z], 90, { w: 1.6, drop: 0.9, frame: 'white' })),
        ]),
        room('05', 'Stockroom', [-4, -5.75, -0.6, -2.65], { ...look, floor: { kind: 'concrete', color: '#aaa59b' }, walls: { kind: 'paint', color: '#ece4d6' } }, [by('W', -4, -4.6, 'steel-shelving', { w: 1.8, load: ['jars', 'boxes', 'jars', 'boxes'] }), by('S', -2.65, -2.8, 'steel-shelving', { w: 1.6, load: ['tins', 'jars', 'boxes', 'paper'] }), by('N', -5.75, -2.5, 'carton-stack')]),
        room('06', 'Staff Kitchenette', [-7.6, -5.75, -4, -2.65], { ...look, program: 'kitchen', floor: tiles, kitchen: { layout: 'single', island: false, sinkWall: 'N', windowOverSink: true, top: 'butcher', color: SAGE } }, [
          run('N', -5.75, -7.48, [['fridge', 0.72, { color: '#e9ddc6' }], ['sink-run', 1.6, units], ['counter-run', 1.0, units]]), put('coffee-maker', [-4.5, -5.35], 0, { y: 0.9 }), put('kettle', [-4.95, -5.35], 0, { y: 0.9 }), put('bistro-table', [-6.6, -3.75], 0, { r: 0.36 }), around([-6.6, -3.75], 0.36, 2, 'bentwood-chair', { turn: 90 }), by('W', -7.6, -3.75, 'framed-poster', { colors: [CORAL, '#f3e6d2', SAGE, '#e2b14a'], variant: 2 }),
        ]),
        room('07', 'Neighbor Unit', [3.4, -5.75, 7.6, 5.75], { ...look, palette: { wood: '#c79a68', fabric: LAKE, accent: OCHER }, floor: { kind: 'concrete', color: '#c4b8a6' }, walls: { kind: 'paint', color: '#e3ebe6' } }, [
          put('cash-desk', [5.75, -1.1], 0, { w: 1.6, color: LAKE }), put('pendant-lamp', [5.75, -1.1], 0, { drop: 1.2, color: OCHER }), by('E', 7.6, -2.55, 'steel-shelving', { w: 1.6, color: '#efe9dc', load: ['jars', 'boxes', 'jars', 'boxes'] }), by('W', 3.4, -2.3, 'steel-shelving', { w: 1.2, color: '#efe9dc', load: ['paper', 'jars', 'boxes', 'boxes'] }),
          by('N', -5.75, 5.5, 'display-table', { w: 2, d: 0.8 }), put('wood-stool', [5.35, -4.45], 190), put('cooking-pot', [5.0, -5.3], 0, { y: 0.86 }), put('vase', [5.95, -5.35], 0, { y: 0.86, color: OCHER }), by('E', 7.6, -4.5, 'potting-bench', { w: 1.1 }), by('W', 3.4, -4.4, 'framed-poster', { colors: ['#f3ead8', LAKE, OCHER, '#c4553d'], variant: 0, w: 0.8, h: 1.1 }),
          by('W', 3.4, 4.0, 'mural', { w: 3, h: 2.4, colors: ['#f0e6d2', OCHER, LAKE, '#c4553d', '#8fb5a8', '#2c4a52'] }), by('W', 3.4, 1.3, 'display-table', { w: 1.8, d: 0.6 }), ...[0.65, 1.3, 1.95].map((z, i) => put('vase', [3.8, z], 0, { y: 0.86, color: [LAKE, '#c4553d', OCHER][i] })),
          put('display-table', [5.85, 2.1], 90, { w: 1.8, d: 0.9 }), put('ceramic-bowl', [5.7, 1.55], 0, { y: 0.86, color: '#c4553d' }), put('ceramic-bowl', [6.05, 1.95], 0, { y: 0.86, color: LAKE }), put('ceramic-bowl', [5.7, 2.35], 0, { y: 0.86, color: OCHER }), put('plate-stack', [5.95, 2.75], 90, { y: 0.86 }),
          put('patterned-rug', [5.8, 2.1], 0, { w: 2.2, d: 2.9, pattern: 'stripe', color: LAKE }), put('door-mat', [4.4, 5.12], 180, { w: 1.1, d: 0.7 }), put('plinth', [5.8, 5.0], 0, { h: 1.2, show: 'amphora' }), put('plinth', [6.8, 5.0], 0, { h: 1, show: 'column' }), by('E', 7.6, 0.4, 'olive-tree-pot'), by('E', 7.6, 3.6, 'framed-print', { w: 0.7, h: 0.9, motif: 'botanical' }),
          ...[1.1, 3.1].map((z) => put('enamel-lamp', [5.85, z], 0, { drop: 1.2, color: LAKE })),
        ]),
        room('08', 'Shop Front', [-7.6, 6, 7.6, 8.4], { program: 'outdoor', floorOffset: -0.11, lock: true }, [
          put('framed-poster', [-2.1, 6.13], 0, { w: 1.7, h: 0.42, y: 3.375, colors: ['#f3ead6', CORAL, SAGE, NAVY], variant: 2, mount: false }), put('framed-poster', [5.5, 6.13], 0, { w: 2.3, h: 0.42, y: 3.375, colors: ['#f3ead8', LAKE, OCHER, '#c4553d'], variant: 1, mount: false }),
        ]),
      ],
    }],
    roofs: [{ over: { x: -7.6, z: -5.75, w: 15.2, d: 11.5 }, y: 3.8, type: 'flat', parapet: 0.8, overhang: 0, color: '#5b5450', trim: '#e6dcc8', finish: 'membrane' }],
    facade: { zones: [], bands: [{ y: 3.2, h: 0.55, material: 'timber', color: NAVY, proud: 0.09, sides: ['S'] }, { y: 3.95, h: 0.16, material: 'concrete', color: '#e6dcc8', proud: 0.08 }] },
    site: [
      { type: 'planter', at: [-7.2, 6.35], w: 0.7, d: 0.6, color: NAVY }, { type: 'planter', at: [-3.45, 6.3], w: 0.7, d: 0.5, color: NAVY }, { type: 'planter', at: [-0.75, 6.3], w: 0.7, d: 0.5, color: NAVY }, { type: 'path', path: [[-2.1, 6], [-2.1, 9.5]], w: 2, surface: 'brick', color: '#a98a76' }, { type: 'path', path: [[4.4, 6], [4.4, 9.5]], w: 1.5, surface: 'brick', color: '#a98a76' }, { type: 'tree', at: [-9.2, 7.3], species: 'cherry', h: 4.6 }, { type: 'tree', at: [8.9, 7.3], species: 'cherry', h: 4.8 },
      { type: 'patio', at: [-2, -7.4], w: 8, d: 3, surface: 'brick', color: '#a98a76' }, { type: 'wall-low', path: [[-9.6, 5], [-9.6, -9], [9.6, -9], [9.6, 5]], t: 0.28, h: 2, surface: 'brick', color: BRICK, cap: '#e6dcc8' }, { type: 'bicycle', at: [0.8, -6.5], rot: 90 },
    ],
    entry: { level: 'l1', side: 'S', at: -2.1 },
  },
};
