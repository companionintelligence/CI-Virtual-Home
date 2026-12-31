import type { Stairs } from '../house/types';
import { bench, by, opening, put, rack, room, run, table, wallX, wallZ, type Office } from './layout';

const LARCH = '#bb8a5a', DEEP = '#174b46', TEAL = '#169775', AMBER = '#eda437', PLASTER = '#edeae0', STONE = '#a7a193', ASH = '#d7ae79';
const frame = { frame: DEEP, grid: 'none', surround: { kind: 'box-reveal', color: DEEP, w: 0.05 } } as const, court = { frame: DEEP, grid: 'none', surround: { kind: 'none' } } as const, glass = { style: 'glass', color: DEEP } as const, units = { top: 'terrazzo', color: DEEP };
const look = { style: 'scandi', palette: { wood: ASH, fabric: '#5c7a6b', accent: AMBER }, floor: { kind: 'white-oak', color: '#c8a878' }, walls: { kind: 'paint', color: PLASTER }, fixtures: { fan: false }, lock: true } as const, flags = { kind: 'terrazzo' } as const, felt = { kind: 'carpet', color: '#5f7467' } as const;
const up: Stairs = { type: 'U', style: 'timber', at: [-6.75, -5.15], rot: 180, turn: 'right', w: 1.05, to: 'l2', autoVoid: true, riser: 'closed', stringer: DEEP, treadWood: 'oak' };

/** Three wings around a planted court. The team builds probes that read the soil, and tests them in trays and in the beds outside. */
export const hubCourtyard: Office = {
  id: 'hub-courtyard', name: 'Soil sensor lab',
  stops: [
    { id: 'desk', level: 'l1', at: [-1.6, -6.4], y: 0.95, turn: 90 }, { id: 'table', level: 'l1', at: [-8.45, 2.6], y: 0.8, turn: 0 },
    { id: 'studio', level: 'l1', at: [10.4, -0.2], y: 1.05, turn: 270 }, { id: 'server', level: 'l1', at: [-10.64, -4.3], y: 0.98, turn: 90 },
  ],
  spec: {
    id: 'hub-courtyard', name: 'Soil sensor lab', author: 'Companion Intelligence', use: 'office', office: { headcount: 30, company: 'loamfield' }, defaults: 2, styleKey: 'scandi',
    lot: { w: 34, d: 30, ground: 'lawn', context: 'suburb', street: 'S', sidewalk: { material: 'concrete', width: 1.8 }, streetFurniture: ['bench', 'bike-rack'] },
    palette: { wall: LARCH, trim: DEEP, roof: '#5b6660', accent: TEAL, material: 'timber', door: TEAL, interior: PLASTER, keep: ['wall', 'trim', 'accent', 'door'] },
    lighting: { preset: 'day', sunBearing: 190 },
    levels: [
      {
        id: 'l1', name: 'Court Level', y: 0, height: 3.52, floor: 'white-oak', interior: PLASTER, plinth: { h: 0.45, material: 'stone', color: STONE, proud: 0.05 },
        footprint: [{ x: -11, z: -9, w: 22, d: 6.5, material: 'timber', color: LARCH }, { x: -11, z: -2.5, w: 6.5, d: 9.2, material: 'timber', color: LARCH }, { x: 6, z: -2.5, w: 5, d: 9.2, material: 'timber', color: LARCH }],
        openings: [
          opening('E', -0.75, 'door', 1.9, 2.4, 0, { style: 'entry', leaf: 'french', color: TEAL, id: 'front', edgeZ: -4.5, canopy: { kind: 'flat', depth: 1.4, color: DEEP, extend: 0.4 }, ...court }), opening('E', 2.75, 'glass', 2.2, 2.7, 0.08, { edgeZ: -4.5, ...court }), opening('E', 5.3, 'glass', 2, 2.7, 0.08, { edgeZ: -4.5, ...court }),
          ...[-2.9, 0.75, 4.4].map((x) => opening('S', x, 'slider', 2.9, 2.5, 0, court)), opening('W', -0.4, 'slider', 2.6, 2.5, 0, { edgeZ: 6, ...court }), opening('W', 4.5, 'slider', 2.8, 2.5, 0, { edgeZ: 6, ...court }),
          ...[-2.9, 0.75, 4.4, 8.1].map((x) => opening('N', x, 'window', 2.3, 2, 0.75, frame)), opening('S', -8.4, 'window', 2.4, 2.1, 0.65, frame), opening('S', -5.2, 'window', 0.9, 2.3, 0.45, frame), opening('S', 8.5, 'window', 2.6, 2.1, 0.65, frame),
          opening('W', -0.7, 'window', 1.8, 2.1, 0.65, { edgeZ: -11, ...frame }), opening('W', 2.6, 'window', 1.6, 2.1, 0.65, { edgeZ: -11, ...frame }), opening('W', 5.35, 'window', 1.4, 2.1, 0.65, { edgeZ: -11, ...frame }), opening('E', -5.8, 'window', 2.6, 2, 0.75, { edgeZ: 11, ...frame }), opening('E', -0.1, 'window', 2.6, 1.5, 1.3, { edgeZ: 11, ...frame }), opening('E', 4.5, 'window', 1.8, 1.8, 1.15, { edgeZ: 11, ...frame }),
        ],
        partitions: [
          wallX(-2.5, -11, -4.5, [[-8.6, 0.95], [-6, 1.3]], { doorColor: DEEP }), wallZ(-7.4, -9, -2.5), wallX(-6.1, -11, -7.4, [[-8.0, 0.88]], { doorColor: DEEP }), wallZ(-5, -9, -2.5, [[-3.55, 1.3]], { doorStyle: 'cased' }),
          wallX(1.2, -11, -5.9), wallZ(-5.9, 1.2, 6.7, [[1.8, 0.92], [4.6, 0.92]], glass), wallX(4, -11, -5.9), wallX(-2.5, 6, 11, [[6.72, 1]], { doorStyle: 'cased' }), wallZ(7.4, -2.5, 2.3, [[-1.7, 0.95]], glass), wallX(2.3, 6, 11, [[6.72, 1]], { doorStyle: 'cased' }),
        ],
        stairs: up,
        rooms: [
          room('01', 'Reception', [-11, -2.5, -4.5, 1.2], { ...look, program: 'foyer', floor: flags, walls: { kind: 'paint', color: PLASTER, feature: { side: 'W', kind: 'timber', color: ASH } } }, [
            put('reception-desk', [-8.9, -0.55], 90, { w: 2, panel: DEEP }), put('task-chair', [-9.65, -0.6], 95, { color: '#5c7a6b' }), by('S', 1.2, -8.2, 'mural', { w: 3.4, h: 2.2, y: 0.5, colors: ['#e9dfc6', '#8a5a36', DEEP, AMBER, '#7f9a5b', '#c98d4d'] }), put('trough-planter', [-6.75, 0.85], 0, { w: 1.4 }), put('door-mat', [-5.15, -0.75], 270, { w: 1.7, d: 0.8 }), put('enamel-lamp', [-8.9, -1.0], 0, { drop: 1, color: TEAL }), put('enamel-lamp', [-8.9, -0.1], 0, { drop: 1, color: TEAL }),
          ]),
          room('02', 'Cloister', [-5.9, 1.2, -4.5, 6.7], { ...look, program: 'hall', floor: flags }, [put('snake-plant', [-4.85, 6.35]), put('snake-plant', [-4.85, 4.05])]),
          room('03', 'Meeting Room A', [-11, 1.2, -5.9, 4], { ...look, program: 'meeting', seats: 8, floor: felt }, [table([-8.45, 2.6], 0, { w: 2.8, d: 1.05, seats: 8, chairs: { color: '#c9892f' }, look: { wood: ASH } }), by('W', -11, 1.55, 'filing-cabinet', { drawers: 2, h: 0.72, w: 0.4, d: 0.4 }), by('N', 1.2, -8.45, 'wall-screen', { w: 1.5 }), put('bar-light', [-9.2, 2.6], 0, { w: 1.2, drop: 0.85, frame: 'wood' }), put('bar-light', [-7.7, 2.6], 0, { w: 1.2, drop: 0.85, frame: 'wood' })]),
          room('04', 'Meeting Room B', [-11, 4, -5.9, 6.7], { ...look, program: 'meeting', seats: 4, floor: felt }, [table([-8.3, 5.35], 0, { w: 1.7, d: 0.9, seats: 4, chairs: { color: '#5c7a6b' }, look: { wood: ASH } }), by('N', 4, -8.3, 'whiteboard', { w: 2, h: 1.15 }), put('rubber-plant', [-10.5, 6.2], 0, { w: 0.5, d: 0.5 }), put('enamel-lamp', [-8.3, 5.35], 0, { drop: 1, color: AMBER })]),
          room('05', 'Comms Room', [-11, -6.1, -7.4, -2.5], { ...look, floor: { kind: 'concrete', color: '#a19e95' }, walls: { kind: 'paint', color: '#e8e8df', feature: { side: 'W', kind: 'paint', color: '#4b6e66' } } }, [
            ...rack('W', -11, -4.3), by('E', -7.4, -4.65, 'server-cabinet'), by('E', -7.4, -3.4, 'steel-shelving', { w: 1.3, load: ['boxes', 'bins', 'files', 'boxes'] }), by('N', -6.1, -9.7, 'steel-shelving', { w: 1.3, load: ['bins', 'parts', 'bins', 'boxes'] }), put('bar-light', [-9.2, -4.3], 90, { w: 1.5, drop: 0.5 }),
          ]),
          room('06', 'Supply Room', [-11, -9, -7.4, -6.1], { ...look, program: 'garage', floor: { kind: 'concrete', color: '#a19e95' } }, [by('N', -9, -9.4, 'steel-shelving', { w: 2.4, load: ['boxes', 'tins', 'boxes', 'jars'] }), by('W', -11, -7.2, 'steel-shelving', { w: 1.4, load: ['jars', 'bins', 'boxes', 'paper'] }), by('E', -7.4, -8.2, 'carton-stack')]),
          room('07', 'Stair Hall', [-7.4, -9, -5, -2.5], { ...look, program: 'hall', floor: flags }, [by('W', -7.4, -3.6, 'framed-poster', { w: 0.8, h: 1.05, y: 1.08, frame: 'oak', colors: [DEEP, '#efe6d2', AMBER, '#7f9a5b'], variant: 0 })]),
          room('08', 'Open Office', [-5, -9, 11, -2.5], { ...look, program: 'workspace', seats: 16 }, [
            bench([-2.4, -6.35], 90, 3, { w: 1.45, color: '#5c7a6b' }), bench([1.35, -6.35], 90, 3, { w: 1.45, color: '#5c7a6b' }), bench([5.1, -6.35], 90, 3, { w: 1.45, color: '#5c7a6b', skip: [3, 5] }), ...[-2.4, 1.35, 5.1].flatMap((x) => [-7.1, -5.6].map((z) => put('bar-light', [x, z], 90, { w: 1.3, drop: 0.85, frame: 'wood' }))),
            put('sofa', [9.4, -8.35], 0, { w: 2.1, color: '#5c7a6b' }), put('coffee-table', [9.3, -7.1], 0, { w: 1.1, d: 0.6 }), put('area-rug', [9.3, -7.2], 0, { w: 2.6, d: 2, color: '#d9cba9' }), put('lounge-chair', [8.0, -6.0], 130, { color: '#c9892f' }), put('fiddle-leaf', [10.4, -4.0], 0, { w: 0.85, d: 0.85, h: 2.1 }), put('monstera', [10.35, -3.05], 0, { w: 0.8, d: 0.8, h: 1.1 }), put('trough-planter', [2.57, -3.25], 90, { w: 1.2, d: 0.36 }), put('trough-planter', [-1.07, -3.25], 90, { w: 1.2, d: 0.36 }),
          ]),
          room('09', 'Lab Passage', [6, -2.5, 7.4, 2.3], { ...look, program: 'hall', floor: flags }, [put('snake-plant', [7.12, 0.4])]),
          room('10', 'Test Lab', [7.4, -2.5, 11, 2.3], { ...look, program: 'studio', floor: { kind: 'concrete', color: '#b4b1a6' }, walls: { kind: 'tile', color: '#ece9dd', h: 2.2 } }, [
            by('E', 11, -0.3, 'drawer-bench', { w: 3.6, vise: false, color: DEEP }), put('soil-trays', [10.55, -1.1], 270, { y: 0.92, w: 1.6 }), put('soil-trays', [10.55, 0.4], 270, { y: 0.92, w: 1.1 }), put('laptop', [10.45, 1.2], 262, { y: 0.92 }), put('work-stool', [9.8, 0.6], 95), put('work-stool', [9.75, -1.1], 85),
            by('N', -2.5, 9.3, 'sink-run', { w: 1.6, ...units }), by('S', 2.3, 9.55, 'steel-shelving', { w: 1.9, load: ['jars', 'parts', 'bins', 'jars'] }), put('bar-light', [10.3, -0.1], 90, { w: 2.8, drop: 0.8 }), put('test-rig', [7.98, 1.3], 90, { w: 0.95 }),
          ]),
          room('11', 'Kitchen', [6, 2.3, 11, 6.7], { ...look, program: 'kitchen', floor: flags, kitchen: { layout: 'single', island: false, sinkWall: 'E', windowOverSink: true, top: 'terrazzo', color: DEEP } }, [
            run('E', 11, 2.42, [['fridge', 0.8], ['counter-run', 0.6, units], ['sink-run', 1.5, units], ['dishwasher', 0.6], ['counter-run', 0.65, units]]), put('coffee-maker', [10.6, 3.55], 270, { y: 0.9 }), put('kettle', [10.6, 6.2], 270, { y: 0.9 }), put('microwave', [10.62, 5.85], 270, { y: 0.9 }),
            table([8.2, 4.7], 90, { w: 2.6, d: 0.9, seats: 8, chair: 'shell-chair', set: false, look: { wood: ASH } }), put('fruit-bowl', [8.2, 4.4], 0, { y: 0.74 }), put('water-set', [8.2, 5.2], 60, { y: 0.74 }), ...[3.9, 4.7, 5.5].map((z) => put('enamel-lamp', [8.2, z], 0, { drop: 1.4, color: AMBER })), put('monstera', [6.5, 6.15], 0, { w: 0.7, d: 0.7, h: 1.1 }),
          ]),
          room('12', 'Courtyard', [-4.5, -2.5, 6, 6.7], { program: 'outdoor', floorOffset: -0.1, lock: true }, [
            put('trough-planter', [-1.07, -1.55], 90, { w: 1.5, h: 1 }), put('trough-planter', [2.57, -1.55], 90, { w: 1.5, h: 1 }), put('picnic-table', [2.9, 1.1], 0, { w: 1.9 }), put('garden-bench', [-1.2, 4.9], 90), put('soil-trays', [4.75, 3.4], 270, { y: 0.52, w: 1.6 }), put('work-bench-seat', [4.75, 3.4], 90, { w: 1.7, d: 0.6, h: 0.52 }), put('street-lamp', [-3.6, 6.1], 0, { h: 3 }),
          ]),
        ],
      },
      {
        id: 'l2', name: 'Gallery Level', y: 3.52, height: 3.3, floor: 'white-oak', interior: PLASTER,
        footprint: [{ x: -7.4, z: -9, w: 13.4, d: 6.5, material: 'timber', color: LARCH }],
        openings: [...[-6.2, -3.3, -0.4, 2.5, 4.8].map((x) => opening('S', x, 'window', x === -6.2 ? 1.2 : 1.9, 2.1, 0.55, frame)), ...[-3.3, -0.4, 2.5, 4.8].map((x) => opening('N', x, 'window', 1.6, 1.8, 0.85, frame)), opening('E', -7.4, 'window', 1.6, 1.8, 0.85, frame), opening('E', -4.1, 'window', 1.6, 1.8, 0.85, frame)],
        partitions: [wallZ(-5, -9, -2.5, [[-3.5, 1.2]], { doorStyle: 'cased' }), wallZ(1.2, -9, -2.5, [[-6.4, 0.92], [-3.2, 0.92]], glass), wallX(-5.75, 1.2, 6)],
        rooms: [
          room('13', 'Open Office Gallery', [-5, -9, 1.2, -2.5], { ...look, program: 'workspace', seats: 8 }, [bench([-2.2, -6.55], 0, 4, { w: 1.3, color: '#5c7a6b' }), put('bar-light', [-3.2, -6.55], 0, { w: 1.6, drop: 0.7, frame: 'wood' }), put('bar-light', [-0.7, -6.55], 0, { w: 1.6, drop: 0.7, frame: 'wood' }), put('low-bookshelf', [-3.3, -2.85], 180, { w: 1.4 }), put('rubber-plant', [-4.55, -8.45], 0, { w: 0.5, d: 0.5 })]),
          room('14', 'Team Room One', [1.2, -9, 6, -5.75], { ...look, program: 'meeting', seats: 4, floor: felt }, [table([3.7, -7.35], 0, { w: 1.9, d: 0.95, seats: 4, chairs: { color: '#5c7a6b' }, look: { wood: ASH } }), by('S', -5.75, 3.9, 'whiteboard', { w: 2, h: 1.15 }), put('enamel-lamp', [3.7, -7.35], 0, { drop: 0.95, color: TEAL }), put('snake-plant', [5.6, -8.6])]),
          room('15', 'Team Room Two', [1.2, -5.75, 6, -2.5], { ...look, program: 'meeting', seats: 4, floor: felt }, [table([3.7, -4.2], 0, { w: 1.9, d: 0.95, seats: 4, chairs: { color: '#c9892f' }, look: { wood: ASH } }), by('N', -5.75, 3.7, 'wall-screen', { w: 1.4 }), put('enamel-lamp', [3.7, -4.2], 0, { drop: 0.95, color: AMBER }), put('snake-plant', [5.6, -2.95])]),
          room('16', 'Landing', [-7.4, -9, -5, -2.5], { ...look, program: 'hall' }, [put('snake-plant', [-7.05, -2.9])]),
        ],
      },
    ],
    roofs: [
      { over: { x: -7.4, z: -9, w: 13.4, d: 6.5 }, y: 6.82, type: 'shed', high: 'S', ridge: 'x', pitch: 9, overhang: 0.45, finish: 'seam', color: '#5b6660', trim: DEEP, gutters: true },
      { over: { x: -11, z: -9, w: 3.6, d: 6.5 }, y: 3.52, type: 'flat', parapet: 0.28, overhang: 0, color: '#5b6660', trim: DEEP, finish: 'membrane', planted: 'sedum' }, { over: { x: 6, z: -9, w: 5, d: 6.5 }, y: 3.52, type: 'flat', parapet: 0.28, overhang: 0, color: '#5b6660', trim: DEEP, finish: 'membrane', planted: 'sedum' },
      { over: { x: -11, z: -2.5, w: 6.5, d: 9.2 }, y: 3.52, type: 'flat', parapet: 0.28, overhang: 0, color: '#5b6660', trim: DEEP, finish: 'membrane', planted: 'sedum' }, { over: { x: 6, z: -2.5, w: 5, d: 9.2 }, y: 3.52, type: 'flat', parapet: 0.28, overhang: 0, color: '#5b6660', trim: DEEP, finish: 'membrane', planted: 'sedum' },
    ],
    site: [
      { type: 'patio', at: [0.75, 2.1], w: 10.3, d: 9.1, surface: 'stone', color: '#b5ae9e' }, { type: 'path', path: [[0.6, 6.55], [0.6, 15]], w: 2.2, surface: 'stone', color: '#b5ae9e' }, { type: 'pergola', at: [2.9, 1.1], w: 3.6, d: 3.4, h: 2.6, color: LARCH },
      { type: 'tree', at: [-2.7, 2.9], species: 'birch', h: 4.6 }, { type: 'bed', at: [-2.7, 2.4], w: 2.2, d: 3, plants: 'grass', density: 5 }, { type: 'bed', at: [4.6, 5.9], w: 2, d: 1.2, plants: 'mixed', density: 6 },
      { type: 'planting', kind: 'foundation', along: [[-10.8, 7.4], [-4.7, 7.4]], depth: 1, layers: 2, mix: 'meadow' }, { type: 'planting', kind: 'foundation', along: [[6.2, 7.4], [10.8, 7.4]], depth: 1, layers: 2, mix: 'meadow' },
      { type: 'tree', at: [-13.4, 9.4], species: 'maple', h: 6.8 }, { type: 'tree', at: [13.6, 9], species: 'birch', h: 7 }, { type: 'tree', at: [13.6, -6], species: 'maple', h: 7.4 }, { type: 'tree', at: [-13.6, -8], species: 'birch', h: 7.8 }, { type: 'hedge', path: [[-16, -12.6], [16, -12.6]], h: 1.5, w: 0.8 },
      // The courtyard walk widens into a cycle bay. The demonstration plots flank
      // the path so the crops can be checked on the way to the soil bench.
      { type: 'patio', at: [3.65, 8.25], w: 4.1, d: 3.1, surface: 'stone', color: '#b5ae9e' },
      { type: 'bed', at: [4.55, 11.55], w: 3.6, d: 1.5, plants: 'mixed', density: 6 },
      { type: 'bed', at: [-3.35, 11.55], w: 3.6, d: 1.5, plants: 'grass', density: 6 },
      { type: 'bicycle', at: [5.2, 8.4], rot: 0 }, { type: 'bicycle', at: [4.5, 8.4], rot: 0 }, { type: 'bicycle', at: [3.8, 8.4], rot: 0 },
    ],
    entry: { level: 'l1', side: 'E', at: -0.75 },
  },
};
