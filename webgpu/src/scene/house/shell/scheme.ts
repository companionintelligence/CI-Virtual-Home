import type { House, HouseLevel, HouseRoom } from '../context';
import type { CeilingKind, FloorKind, HouseSpec, Room, RoomFloor, StyleKey } from '../types';
import { styleKeyOf } from '../styles';

export type RoomKind = 'service' | 'bath' | 'bed' | 'kitchen' | 'dining' | 'living' | 'work' | 'hall' | 'outdoor' | 'room';
const PROGRAMS: Record<string, RoomKind> = {
  living: 'living', den: 'living', media: 'living', playroom: 'living', sunroom: 'living', bar: 'living', kitchen: 'kitchen', 'kitchen-dining': 'kitchen', dining: 'dining',
  'bed-primary': 'bed', 'bed-kid': 'bed', 'bed-guest': 'bed', nursery: 'bed', bath: 'bath', ensuite: 'bath', powder: 'bath', study: 'work', library: 'work', studio: 'work', workspace: 'work', meeting: 'work',
  foyer: 'hall', hall: 'hall', laundry: 'service', garage: 'service', gym: 'service', greenhouse: 'service', outdoor: 'outdoor',
};
const NAMES: readonly (readonly [RoomKind, RegExp])[] = [
  ['service', /garage|parking|carport|workshop|store\b|storage|cellar|gym|utility|laundry|mudroom|trunk/i], ['bath', /bath|ensuite|en-suite|powder|\bwc\b|shower/i],
  ['bed', /bed|suite|nursery|kids|guest|sleeping|teen|dressing|master/i], ['kitchen', /kitchen|galley/i], ['dining', /dining|breakfast/i],
  ['living', /living|lounge|salon|family|great room|\bden\b|media|\btv\b|sitting|sunroom|solarium|conservatory|playroom|garden room|bar\b/i],
  ['work', /study|office|studio|atelier|library|console|pod\b|loft/i], ['hall', /hall|landing|entry|entrance|foyer|vestibule|stair|passage|lobby|common|access/i],
];
/** What a room is for, from its program or else its name. */
export const roomKind = (room: Pick<Room, 'name' | 'program'>): RoomKind => PROGRAMS[room.program ?? ''] ?? NAMES.find(([, words]) => words.test(room.name))?.[0] ?? 'room';

/** What a style asks of a house beyond its colors: ceilings, trim and tile. Heights in metres. */
export interface Scheme {
  ceiling: { default: CeilingKind } & Partial<Record<RoomKind, CeilingKind>>;
  trim: { crown: number; rail: boolean; cove: boolean };
  tile: { format: 'square' | 'subway' | 'zellige' | 'penny' | 'stack'; bond: 'grid' | 'running' | 'stack' };
}
const plain = { crown: 0, rail: false, cove: false };
export const SCHEMES: Record<StyleKey, Scheme> = {
  modern: { ceiling: { default: 'flat' }, trim: { crown: 0, rail: false, cove: true }, tile: { format: 'square', bond: 'grid' } },
  cottage: { ceiling: { default: 'flat' }, trim: { crown: 0.13, rail: true, cove: false }, tile: { format: 'subway', bond: 'running' } },
  'mid-century': { ceiling: { default: 'flat', living: 'timber' }, trim: { crown: 0.04, rail: false, cove: true }, tile: { format: 'square', bond: 'grid' } },
  craftsman: { ceiling: { default: 'flat', dining: 'beams', living: 'tray' }, trim: { crown: 0.08, rail: true, cove: false }, tile: { format: 'subway', bond: 'stack' } },
  farmhouse: { ceiling: { default: 'flat', living: 'timber', kitchen: 'timber' }, trim: { crown: 0.1, rail: false, cove: false }, tile: { format: 'subway', bond: 'running' } },
  mediterranean: { ceiling: { default: 'flat', living: 'beams', dining: 'beams' }, trim: plain, tile: { format: 'zellige', bond: 'grid' } },
  tropical: { ceiling: { default: 'flat', living: 'timber' }, trim: plain, tile: { format: 'penny', bond: 'grid' } },
  industrial: { ceiling: { default: 'flat' }, trim: plain, tile: { format: 'stack', bond: 'stack' } },
  scandi: { ceiling: { default: 'flat', bed: 'timber' }, trim: plain, tile: { format: 'subway', bond: 'running' } },
};
export const schemeOf = (spec: HouseSpec): Scheme => { const own = SCHEMES[styleKeyOf(spec)]; return spec.mouldings === 'plain' ? { ...own, trim: { ...own.trim, crown: 0, rail: false } } : own; };

/** The ceiling a room has: its own, or its style's. */
export const ceilingOf = (house: House, room: HouseRoom): CeilingKind => room.spec.ceiling?.kind ?? (({ ceiling }) => ceiling[roomKind(room.spec)] ?? ceiling.default)(schemeOf(house.spec as unknown as HouseSpec));

const FLOORS: Record<RoomKind, readonly FloorKind[]> = {
  kitchen: ['tile', 'checker', 'terracotta', 'stone'], bath: ['hex-tile', 'tile', 'marble'], living: ['honey-oak', 'walnut', 'herringbone', 'oak'], dining: ['herringbone', 'oak', 'walnut'], bed: ['oak', 'white-oak', 'carpet', 'grey-wash'],
  work: ['walnut', 'oak', 'cherry'], hall: ['stone', 'herringbone', 'pavers'], service: ['concrete'], outdoor: ['deck'], room: ['oak', 'white-oak'],
};
/** The floor of every room of a storey: its own, or a seeded one that suits what the room is for and, where there is a choice, differs from its neighbors'. */
export function floorsOf(house: House, level: HouseLevel): Map<HouseRoom, RoomFloor> {
  const out = new Map<HouseRoom, RoomFloor>();
  const touch = ({ bounds: a }: HouseRoom, { bounds: b }: HouseRoom): boolean => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > -0.2 && Math.min(a.z + a.d, b.z + b.d) - Math.max(a.z, b.z) > -0.2;
  for (const room of level.rooms) {
    const own = room.spec.floor;
    if (own) { out.set(room, typeof own === 'string' ? { kind: own } : own); continue; }
    const kinds = FLOORS[roomKind({ name: room.name })], taken = new Set([...out].filter(([o]) => touch(o, room)).map(([, f]) => f.kind)), start = Math.floor(house.random(`${level.id}:${room.name}:floor`)() * kinds.length);
    const free = kinds.length === 1 ? kinds[0] : [...kinds.slice(start), ...kinds.slice(0, start), ...(['oak', 'walnut', 'tile', 'herringbone', 'carpet'] as const)].find((k) => !taken.has(k));
    out.set(room, { kind: free ?? kinds[start]! });
  }
  return out;
}
