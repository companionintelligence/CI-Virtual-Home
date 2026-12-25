import type { PlacedItem } from '../../furniture/kit';
import type { House } from '../context';
import type { RoomItem } from '../types';
import { lidsOver } from './overhead';

/**
 * Stands every listed column up to what it carries. Homes list their height for the storey as it was drawn; the underside nearest
 * to that, a ceiling, a gallery's edge, a bay or a roof, is what it now meets. Gate posts and lamp posts keep their own height.
 */
export function fitColumns(house: House): void {
  for (const room of house.rooms) for (const item of room.spec.items ?? []) {
    if (item.type !== 'column' || (item as PlacedItem).built === true) continue;
    const { at: [x, z], h } = item as RoomItem, half = columnSize(item as PlacedItem) / 2, y = room.floor + (typeof item.y === 'number' ? item.y : 0), listed = typeof h === 'number' ? h : null;
    if (!room.indoor) (item as PlacedItem).outside = true;
    if (listed !== null && (listed < 1.6 || half < 0.06)) {
      // A lantern on a lamp post stands on a plate of its own width.
      const lamp = room.spec.items!.find((o) => o !== item && Math.hypot(o.at[0] - x, o.at[1] - z) < 0.05 && typeof o.y === 'number' && Math.abs(o.y - listed) < 0.2);
      if (lamp) { item.h = lamp.y; (item as PlacedItem).plate = typeof lamp.w === 'number' ? lamp.w : 0.22; }
      continue;
    }
    const goal = listed === null ? null : y + house.spec.lift(room.level.floor - house.levels[0]!.floor + listed) - house.spec.lift(room.level.floor - house.levels[0]!.floor);
    const over = (r: number): number[][] => [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([i, k]) => lidsOver(house, x + i! * r, z + k! * r, y + 0.9)), here = lidsOver(house, x, z, y + 0.9), nearest = (list: readonly number[], to: number, reach: number): number | undefined => list.filter((v) => Math.abs(v - to) < reach).sort((p, q) => Math.abs(p - to) - Math.abs(q - to))[0];
    const top = goal === null ? here[0] ?? over(half + 0.14).flat()[0] : nearest([...here, ...over(half + 0.14).flat()], goal, 0.55);
    if (top === undefined) { if (goal !== null) (item as PlacedItem).h = goal - y; continue; }
    // A sloping underside is met at its highest corner.
    (item as PlacedItem).h = Math.max(top, ...over(half).map((s) => nearest(s, top, half + 0.1) ?? top)) - y;
  }
}
export function columnSize(item: PlacedItem): number { return typeof item.r === 'number' ? item.r * 2 : typeof item.size === 'number' ? item.size : typeof item.w === 'number' ? item.w : 0.3; }
