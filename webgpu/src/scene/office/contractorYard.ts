import { bench, by, opening, put, rack, room, run, table, wallX, wallZ, type Office } from './layout';

const PETROL = '#3e636b', DEEP = '#1e3742', YELLOW = '#eda51c', TIMBER = '#b98d5e', PLASTER = '#ece8de', PLY = '#d3ab74', PALLET = { w: 1.2, d: 1, h: 0.14 };
/** The wall between office and workshop. Its workshop face hides the cladding of the floor above, which stands proud of the line of both. */
const WEST = -2.43;
const frame = { frame: DEEP, grid: 'none', surround: { kind: 'box-reveal', color: DEEP, w: 0.05 } } as const, glass = { style: 'glass', color: DEEP } as const, units = { top: 'butcher', color: PETROL };
const look = { style: 'industrial', palette: { wood: PLY, fabric: '#4f656a', accent: YELLOW }, floor: { kind: 'oak', color: '#b9905f' }, walls: { kind: 'paint', color: PLASTER }, fixtures: { fan: false }, lock: true } as const, slab = { kind: 'concrete', color: '#a19e96' } as const, felt = { kind: 'carpet', color: '#54666a' } as const;

/** A joinery with its workshop, stock and yard on one side and two floors of office on the other. */
export const contractorYard: Office = {
  id: 'contractor-yard', name: 'Joinery yard',
  stops: [
    { id: 'desk', level: 'l1', at: [-11.35, 2.2], y: 0.95, turn: 0 }, { id: 'table', level: 'l2', at: [-11.2, -2.8], y: 0.8, turn: 0 },
    { id: 'studio', level: 'l1', at: [1.6, 0.5], y: 0.95, turn: 0 }, { id: 'server', level: 'l1', at: [-4.4, 1.04], y: 0.98, turn: 180 },
  ],
  spec: {
    id: 'contractor-yard', name: 'Joinery yard', author: 'Companion Intelligence', use: 'office', office: { headcount: 24, company: 'hartnoll-joinery' }, defaults: 2, styleKey: 'industrial',
    lot: { w: 38, d: 28, ground: 'gravel', context: 'suburb', street: 'S', sidewalk: { material: 'concrete', width: 1.8 }, streetFurniture: ['bollard'] },
    palette: { wall: PETROL, trim: DEEP, roof: '#59666a', accent: YELLOW, material: 'corrugated', door: YELLOW, interior: PLASTER, keep: ['wall', 'trim', 'accent', 'door'] },
    lighting: { preset: 'day', sunBearing: 155 },
    levels: [
      {
        id: 'l1', name: 'Yard Level', y: 0, height: 3.52, floor: 'concrete', interior: PLASTER,
        footprint: [{ x: -14, z: -5, w: 11.4, d: 10, material: 'timber', color: TIMBER }, { x: -2.6, z: -5, w: 15, d: 10, h: 5.4, material: 'corrugated', color: PETROL }],
        openings: [
          opening('S', -5.35, 'door', 1.1, 2.4, 0, { style: 'entry', leaf: 'glazed', color: YELLOW, id: 'front', lantern: true, canopy: { kind: 'flat', depth: 1.2, color: DEEP, extend: 0.5 }, ...frame }), opening('S', -3.8, 'glass', 1.5, 2.4, 0.1, frame), opening('S', -7.3, 'window', 1.1, 2.1, 0.7, frame),
          ...[-12.5, -9.9].map((x) => opening('S', x, 'window', 2, 2.1, 0.7, frame)), ...[-12.5, -9.9].map((x) => opening('N', x, 'window', 2, 2.1, 0.7, frame)), opening('N', -4.4, 'window', 1.6, 1.75, 1.25, frame), opening('N', -6.8, 'window', 0.9, 2, 0.8, frame),
          opening('W', -2.5, 'window', 2.2, 2.1, 0.7, frame), opening('W', 2.5, 'window', 2.2, 2.1, 0.7, frame),
          opening('S', 0.6, 'garage', 3.8, 3.2, 0, { color: '#d8dad4' }), opening('S', 6, 'garage', 3.8, 3.2, 0, { color: '#d8dad4' }), opening('S', 10.9, 'window', 1.4, 1.2, 1.9, frame), ...[-0.4, 3.4, 7.2].map((x) => opening('N', x, 'window', 2.6, 1, 2.2, frame)), opening('E', 2.4, 'window', 2.2, 1.2, 1.9, frame),
        ],
        partitions: [
          wallZ(-8.4, -5, 5, [[3.2, 0.95]], { doorStyle: 'glazed', doorColor: DEEP }), wallZ(-6.2, -5, 5, [[-3.5, 0.92], [0.1, 0.92], [3.2, 1.1]], { doorColor: DEEP }), wallX(1.4, -6.2, WEST), wallX(-2.2, -6.2, WEST),
          wallZ(WEST, -5, 5, [[3.95, 1]], { doorStyle: 'glazed', doorColor: YELLOW }), wallZ(9.4, -5, 5, [[1.6, 2]], { doorStyle: 'cased' }),
        ],
        stairs: { type: 'timber', at: [-7.76, -3.85], rot: 0, to: 'l2', w: 1.05, riser: 'closed', stringer: DEEP, treadWood: 'oak', autoVoid: true },
        rooms: [
          room('01', 'Reception', [-6.2, 1.4, -2.36, 5], { ...look, program: 'foyer', floor: slab, walls: { kind: 'paint', color: PLASTER, feature: { side: 'N', kind: 'timber', color: PLY } } }, [
            put('reception-desk', [-4.0, 2.75], 0, { w: 1.7, panel: PLY }), put('task-chair', [-4.05, 2.05], 5, { color: '#4f656a' }), by('N', 1.4, -4.0, 'framed-poster', { w: 0.95, h: 0.7, y: 1.5, frame: 'oak', colors: [PETROL, '#efe6d6', YELLOW, DEEP], variant: 0 }), put('door-mat', [-5.35, 4.4], 180, { w: 1, d: 0.65 }), put('enamel-lamp', [-4, 2.9], 0, { drop: 1.05, color: YELLOW }), by('W', -6.2, 4.35, 'wall-hooks', { w: 0.9, y: 1.6 }),
          ]),
          room('02', 'Comms Room', [-6.2, -2.2, -2.36, 1.4], { ...look, floor: slab, walls: { kind: 'paint', color: '#e5e7e2', feature: { side: 'S', kind: 'paint', color: '#47636c' } } }, [
            ...rack('S', 1.4, -4.4), by('E', WEST, 0.6, 'server-cabinet'), by('E', WEST, -0.9, 'steel-shelving', { w: 1.7, load: ['boxes', 'bins', 'files', 'boxes'] }), by('N', -2.2, -4.4, 'filing-cabinet'), by('N', -2.2, -3.9, 'filing-cabinet'), by('N', -2.2, -5.1, 'carton-stack', { w: 0.6 }), put('bar-light', [-4.4, -0.4], 0, { w: 1.5, drop: 0.5 }),
          ]),
          room('03', 'Break Room', [-6.2, -5, -2.36, -2.2], { ...look, program: 'kitchen', floor: { kind: 'tile', color: '#c8c9c2' }, kitchen: { layout: 'single', island: false, sinkWall: 'N', windowOverSink: true, top: 'butcher', color: PETROL } }, [
            run('N', -5, -6.05, [['fridge', 0.7], ['counter-run', 0.3, units], ['sink-run', 1.3, units], ['dishwasher', 0.6], ['counter-run', 0.45, units]]), put('coffee-maker', [-2.95, -4.6], 0, { y: 0.9 }), table([-4.1, -3.1], 0, { w: 1.5, d: 0.7, seats: 4, chair: 'shell-chair', set: false }), put('fruit-bowl', [-4.1, -3.1], 0, { y: 0.74 }), put('enamel-lamp', [-4.1, -3.1], 0, { drop: 1.35, color: YELLOW }),
          ]),
          room('04', 'Stair Hall', [-8.4, -5, -6.2, 5], { ...look, program: 'hall', floor: slab }, [by('E', -6.2, 1.5, 'framed-poster', { colors: [YELLOW, '#efe6d6', PETROL, DEEP], variant: 1 }), put('snake-plant', [-8.05, 4.6])]),
          room('05', 'Open Office', [-14, -5, -8.4, 5], { ...look, program: 'workspace', seats: 14 }, [
            bench([-11.35, 1.55], 0, 3, { w: 1.5, color: '#4f656a' }), bench([-11.35, -2.35], 0, 3, { w: 1.5, color: '#4f656a', skip: [4] }), ...[1.55, -2.35].flatMap((z) => [-12.2, -10.5].map((x) => put('bar-light', [x, z], 0, { w: 1.4, drop: 0.8, frame: 'wood' }))), by('E', -8.4, -0.4, 'low-bookshelf', { w: 1.4 }), put('fiddle-leaf', [-8.95, 4.5], 0, { w: 0.8, d: 0.8, h: 2 }), by('E', -8.4, -3.4, 'pinup-wall', { w: 2.4, h: 1.5 }), put('monstera', [-13.4, 4.45], 0, { w: 0.8, d: 0.8, h: 1.1 }),
          ]),
          room('06', 'Workshop', [-2.36, -5, 9.33, 5], { ...look, program: 'garage', floor: slab, ceiling: { kind: 'vault', rise: 5, color: '#e3d5b8' }, walls: { kind: 'timber', color: '#cbab7b' } }, [
            by('N', -5, 0.2, 'drawer-bench', { w: 3.4, color: PETROL }), by('N', -5, 0.2, 'tool-wall', { w: 3.4, h: 1.1 }), by('N', -5, 3.9, 'drawer-bench', { w: 2.8, color: PETROL }), by('N', -5, 7.3, 'lumber-rack', { w: 3.6 }), put('sawhorse-set', [1.6, 0.5], 0, { w: 3 }), put('table-saw', [5.4, 0.2], 270), put('timber-stack', [8.6, -2.3], 90, { w: 2.6 }),
            by('W', WEST, 0.6, 'leaning-sash'), by('W', WEST, -1.6, 'steel-shelving', { w: 1.8, load: ['tins', 'bins', 'parts', 'bins'] }), put('sawhorse-set', [5.2, -2.6], 0, { w: 2.2 }), put('work-stool', [1.4, -3.75], 170), put('drawing-spread', [4.3, -4.55], 4, { y: 0.92, w: 1, d: 0.6, blue: true }), by('E', 9.4, 4.0, 'carton-stack', { w: 0.9 }),
            ...[0.4, 3.4, 6.4].map((x) => put('roof-truss', [x, 0], 90, { w: 9.8, top: 5, apex: 6.7, bay: 3 })), put('duct', [3.4, -3.3], 0, { w: 11.4, top: 5 }), ...[0.4, 3.4, 6.4].flatMap((x) => [-1.5, 2.3].map((z) => put('bay-lamp', [x, z], 0, { top: 5, drop: 1.5, color: YELLOW }))),
          ]),
          room('07', 'Stockroom', [9.33, -5, 12.4, 5], { ...look, program: 'garage', floor: slab, walls: { kind: 'timber', color: '#cbab7b' } }, [
            by('E', 12.4, -2.7, 'lumber-rack', { w: 4 }), by('N', -5, 10.4, 'steel-shelving', { w: 1.4, load: ['boxes', 'tins', 'tins', 'boxes'] }), by('S', 5, 10.2, 'steel-shelving', { w: 1.2, load: ['bins', 'parts', 'bins', 'boxes'] }), put('timber-stack', [11.8, 3.2], 90, { w: 2.4 }), put('bay-lamp', [10.7, -2.4], 0, { drop: 0.9, color: YELLOW }), put('bay-lamp', [10.7, 2.4], 0, { drop: 0.9, color: YELLOW }),
          ]),
          room('08', 'Yard', [-2.6, 5.6, 12.4, 13], { program: 'outdoor', floorOffset: -0.11, lock: true }, [put('work-van', [6.3, 9.2], -4, { color: '#e9ebe7' }), put('timber-stack', [11.5, 7.6], 90, { w: 3.2, h: 0.75 }), put('trough-planter', [-1.85, 6.0], 0, { w: 1.3 }),
            ...[0, 0.13, 0.26, 0.39].map((y) => put('timber-stack', [9.7, 6.6], 90, { ...PALLET, y })), put('timber-stack', [9.7, 8.15], 90, PALLET), put('carton-stack', [9.7, 8.15], 90, { w: 1, h: 0.75, d: 0.8, y: 0.13 }),
            put('timber-stack', [-1.75, 9.3], 90, PALLET), put('timber-stack', [-1.75, 9.3], 90, { w: 1.1, d: 0.85, h: 0.62, y: 0.13 }), put('bin', [-1.75, 11.6], 90, { w: 2, h: 1.3, d: 1.35, color: YELLOW }), put('wheelbarrow', [-0.55, 10.3], 75), put('sawhorse-set', [11.1, 10.9], 80, { w: 2.2 }),
            put('bin', [8.75, 6.05], 0), put('bin', [3.3, 6.05], 0), put('hazard-line', [3.3, 9.2], 90, { w: 5.4 }), put('hazard-line', [8.6, 9.2], 90, { w: 5.4 }), put('board-easel', [0.75, 12.45], 12, { w: 0.9, h: 1.3 }), put('street-lamp', [12.0, 5.95]), put('framed-poster', [3.3, 5.29], 0, { w: 3, h: 1, y: 3.95, colors: ['#f4ecd8', YELLOW, DEEP, PETROL], variant: 2, mount: false }),
          ]),
        ],
      },
      {
        id: 'l2', name: 'Office Level', y: 3.52, height: 3.3, floor: 'oak', interior: PLASTER,
        footprint: [{ x: -14, z: -5, w: 11.4, d: 10, material: 'timber', color: TIMBER }],
        openings: [...[-12.5, -9.9, -7.3, -4.4].map((x) => opening('S', x, 'window', x === -7.3 ? 1.1 : 2, 2, 0.65, frame)), ...[-12.5, -9.9, -4.4].map((x) => opening('N', x, 'window', 2, 2, 0.65, frame)), opening('W', -2.8, 'window', 2.2, 2, 0.65, frame), opening('W', 2.2, 'window', 2.2, 2, 0.65, frame)],
        partitions: [
          wallZ(-8.4, -5, 5, [[2.6, 0.95]], { doorStyle: 'glazed', doorColor: DEEP }), wallX(-0.6, -14, -8.4, [[-9.2, 0.95]], glass), wallZ(-6.2, -5, 5, [[-2.6, 0.92], [2.6, 0.92]], { doorColor: DEEP }), wallX(-0.6, -6.2, -2.6),
        ],
        rooms: [
          room('09', 'Estimating Office', [-14, -0.6, -8.4, 5], { ...look, program: 'workspace', seats: 5 }, [bench([-11.4, 1.9], 0, 3, { w: 1.5, color: '#4f656a', skip: [5] }), put('bar-light', [-12.2, 1.9], 0, { w: 1.4, drop: 0.8, frame: 'wood' }), put('bar-light', [-10.6, 1.9], 0, { w: 1.4, drop: 0.8, frame: 'wood' }), by('S', 5, -8.95, 'filing-cabinet', { drawers: 2, h: 0.72 }), put('snake-plant', [-13.6, 4.6])]),
          room('10', 'Meeting Room', [-14, -5, -8.4, -0.6], { ...look, program: 'meeting', seats: 8, floor: felt }, [table([-11.2, -2.8], 0, { w: 3, d: 1.2, seats: 8, chairs: { color: '#c98d2b' }, look: { wood: PLY } }), by('E', -8.4, -2.8, 'wall-screen', { w: 1.6, h: 0.92 }), put('bar-light', [-12, -2.8], 0, { w: 1.4, drop: 0.85, frame: 'wood' }), put('bar-light', [-10.4, -2.8], 0, { w: 1.4, drop: 0.85, frame: 'wood' }), put('rubber-plant', [-13.55, -4.5], 0, { w: 0.5, d: 0.5 })]),
          room('11', 'Supply Room', [-6.2, -5, -2.6, -0.6], { ...look, program: 'garage' }, [by('E', -2.6, -2.8, 'steel-shelving', { w: 2.4, load: ['paper', 'boxes', 'files', 'boxes'] }), by('W', -6.2, -4.2, 'steel-shelving', { w: 1.2, load: ['tins', 'boxes', 'paper', 'boxes'] }), by('S', -0.6, -4.2, 'filing-cabinet'), by('S', -0.6, -3.7, 'filing-cabinet')]),
          room('12', 'Sample Room', [-6.2, -0.6, -2.6, 5], { ...look, program: 'studio' }, [put('display-table', [-4.1, 2.2], 90, { w: 2, d: 0.85 }), put('drawing-spread', [-4.1, 1.9], 86, { y: 0.86, w: 0.9, d: 0.6 }), by('E', -2.6, 0.4, 'leaning-sash'), by('N', -0.6, -4.3, 'pinup-wall', { w: 2.4, h: 1.5 }), by('E', -2.6, 3.4, 'open-shelving', { w: 1.6 }), put('enamel-lamp', [-4.1, 1.7], 0, { drop: 1.1, color: YELLOW }), put('enamel-lamp', [-4.1, 2.7], 0, { drop: 1.1, color: YELLOW })]),
          room('13', 'Landing', [-8.4, -5, -6.2, 5], { ...look, program: 'hall' }, [put('rubber-plant', [-8.0, 4.55], 0, { w: 0.5, d: 0.5 })]),
        ],
      },
    ],
    roofs: [
      { over: { x: -2.6, z: -5, w: 15, d: 10 }, y: 5.4, type: 'gable', ridge: 'x', pitch: 15, overhang: 0.2, finish: 'seam', color: '#59666a', trim: DEEP, gutters: true, skylights: [{ at: [1.9, 2.45], w: 1.1, d: 1.9 }, { at: [4.9, 2.45], w: 1.1, d: 1.9 }] },
      { over: { x: -14, z: -5, w: 11.4, d: 10 }, y: 6.82, type: 'flat', parapet: 0.35, overhang: 0, color: '#4d5254', trim: DEEP, finish: 'membrane' },
    ],
    facade: { zones: [], bands: [{ y: 3.72, h: 0.7, material: 'timber', color: DEEP, proud: 0.07, sides: ['S'] }] },
    site: [
      { type: 'patio', at: [4.9, 9.58], w: 15.4, d: 8.76, surface: 'concrete', color: '#a5a39b' }, { type: 'driveway', at: [4.9, 13.2], w: 6.4, d: 2, color: '#a5a39b' }, { type: 'path', path: [[-5.35, 5.2], [-5.35, 14]], w: 1.8, surface: 'concrete', color: '#b3b0a7' },
      { type: 'planting', kind: 'foundation', along: [[-13.8, 5.7], [-7, 5.7]], depth: 0.9, layers: 2, mix: 'modern' }, { type: 'tree', at: [-13.2, 10.1], species: 'maple', h: 5.9 }, { type: 'tree', at: [-15.8, 2], species: 'birch', h: 7.2 }, { type: 'tree', at: [15.6, -6], species: 'birch', h: 7.6 },
      { type: 'fence', path: [[14.6, 13], [14.6, -9.4], [-17, -9.4], [-17, 13]], style: 'slat-h', h: 1.9, color: '#8b7a62' }, // Keep the cycle stand out of the shrubs and give it a paved link to reception.
      { type: 'patio', at: [-7.45, 8.05], w: 2.6, d: 2.7, surface: 'concrete', color: '#b3b0a7' },
      { type: 'bicycle', at: [-8.2, 8.05], rot: 0 }, { type: 'bicycle', at: [-7.3, 8.05], rot: 180 },
    ],
    entry: { level: 'l1', side: 'S', at: -5.35 },
  },
};
