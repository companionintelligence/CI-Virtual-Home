import { by, put, room, run, table } from '../../../src/scene/office/layout';
import type { HouseSpec } from '../../../src/scene/house/types';

type Room = NonNullable<HouseSpec['levels'][number]['rooms']>[number];
type Box = [x0: number, z0: number, x1: number, z1: number];
export interface Taste { style: string; wood: string; fabric: string; accent: string; wall: string; floor: string; tone: string }

/** Rooms furnished in one taste, for houses that are about the ground they stand on: each a few good things where they belong. */
export function rooms({ style, wood, fabric, accent, wall, floor, tone }: Taste) {
  const look = { style, palette: { wood, fabric, accent }, floor: { kind: floor, color: tone }, walls: { kind: 'paint', color: wall }, fixtures: { fan: false }, lock: true } as Parameters<typeof room>[3], wet = { ...look, floor: { kind: 'tile', color: '#c9ccc7' } } as typeof look, units = { top: 'butcher', color: accent };
  const mid = ([x0, z0, x1, z1]: Box): [number, number] => [(x0 + x1) / 2, (z0 + z1) / 2];
  return {
    look,
    /** A bed with its head to a wall, and a rug. */
    bed: (id: string, name: string, r: Box, side: 'N' | 'S' | 'E' | 'W', w = 1.6): Room => { const [cx, cz] = mid(r), long = side === 'N' || side === 'S', line = side === 'N' ? r[1] : side === 'S' ? r[3] : side === 'W' ? r[0] : r[2]; return room(id, name, r, { ...look, program: 'bed-guest' }, [put('patterned-rug', [cx, cz], long ? 0 : 90, { w: 2.2, d: 1.7 }), by(side, line, long ? cx : cz, 'upholstered-bed', { w })]); },
    /** A sofa that looks at the view on side `to`, with a rug, a table and a chair, in the middle of the room or around `about`. */
    living: (id: string, name: string, r: Box, to: 'N' | 'S' | 'E' | 'W', about = mid(r)): Room => {
      const [cx, cz] = about, turn = { S: 0, E: 90, N: 180, W: 270 }[to], a = turn * Math.PI / 180, at = (side: number, ahead: number): [number, number] => [cx + Math.cos(a) * side + Math.sin(a) * ahead, cz - Math.sin(a) * side + Math.cos(a) * ahead];
      return room(id, name, r, { ...look, program: 'living' }, [put('patterned-rug', at(0, 0), turn, { w: 2.9, d: 2.1 }), put('sofa', at(0, -1.15), turn, { w: 2.1, color: fabric }), put('round-coffee-table', at(0, 0.1), 0, { r: 0.42 }), put('club-chair', at(1.55, 0.35), turn + 250, { color: accent })]);
    },
    /** A run of kitchen units along a wall from `from` on, and a table where given. */
    kitchen: (id: string, name: string, r: Box, side: 'N' | 'S' | 'E' | 'W', from: number, eat?: [number, number], seats = 4, turn = 0): Room => {
      const line = side === 'N' ? r[1] : side === 'S' ? r[3] : side === 'W' ? r[0] : r[2];
      return room(id, name, r, { ...look, program: 'kitchen', kitchen: { layout: 'single', island: false, sinkWall: side, top: 'butcher', color: accent } }, [run(side, line, from, [['fridge', 0.7], ['counter-run', 0.6, units], ['range', 0.6], ['sink-run', 1.35, units], ['dishwasher', 0.6]]), ...(eat ? [table(eat, turn, { w: seats > 4 ? 1.9 : 1.4, d: 0.9, seats, chair: 'shell-chair', set: false })] : [])]);
    },
    /** A shower, a toilet and a basin with its mirror along one wall. `back` begins with the basin. */
    bath: (id: string, name: string, r: Box, side: 'N' | 'S' | 'E' | 'W' = 'N', back = false): Room => {
      const long = side === 'N' || side === 'S', line = side === 'N' ? r[1] : side === 'S' ? r[3] : side === 'W' ? r[0] : r[2], [u0, u1] = long ? [r[0], r[2]] : [r[1], r[3]], w = Math.min(1.1, (u1 - u0) * 0.33), spots = [0.52, Math.min(1.4, (u1 - u0) / 2), Math.min(2.5, u1 - u0 - w / 2 - 0.15)], at = (k: number): number => (back ? u1 - spots[k]! : u0 + spots[k]!);
      return room(id, name, r, { ...wet, program: 'bath' }, [by(side, line, at(0), 'shower-cubicle', { w: 0.85, d: 0.85 }), by(side, line, at(1), 'toilet'), by(side, line, at(2), 'vanity-sink', { w, color: wood })]);
    },
    plain: (id: string, name: string, r: Box, program: 'hall' | 'foyer' | 'laundry' = 'hall', stone = false): Room => room(id, name, r, { ...(stone ? wet : look), program }, []),
  };
}
