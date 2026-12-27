import { contains, type House, type HouseLevel, type HouseRoom } from '../context';
import { SLAB } from '../metric';
import { dropOf } from '../roofs/lining';
import { roofsOf, within } from '../roofs/model';
import { capOf, underRoof } from '../roofs/placed';
import { Interior } from '../shell/interior';
import { underBay } from './bay';

const air = new WeakMap<HouseLevel, Interior>();
/** Height of the ceiling over a point of a room: its own, the slope of the roof, or the ceiling of the storey above where the floor between is open. */
export function ceilingOver(house: House, room: HouseRoom, x: number, z: number): number {
  const { level } = room;
  if (underRoof(room)) {
    // The roof of a taller part of the house, whose wall and eaves reach over a wing beside it, is not the ceiling there.
    const over = roofsOf(house).filter((m) => within(m.over, x, z, 1e-6) && m.plate > room.floor + 0.3), low = Math.min(...over.map((m) => m.plate)), under = over.filter((m) => m.plate < low + 1.5).map((m) => m.top(x, z) - dropOf(m));
    if (under.length > 0) return Math.min(Math.max(...under), capOf(room));
  }
  let inside = air.get(level);
  if (!inside) { inside = new Interior(house, level); air.set(level, inside); }
  const cell = inside.cellAt(x, z);
  if (!cell?.well) return cell?.y1 ?? room.ceiling;
  const above = house.levels.filter((l) => l.floor > level.floor + 1 && house.covers(l.id, x, z)).sort((p, q) => p.floor - q.floor)[0], open = above && house.roomAt(above.id, x, z);
  return open ? ceilingOver(house, open, x, z) : above?.ceiling ?? room.ceiling;
}

/** Undersides of everything over a point that lie above `y`, from the lowest: ceilings, floors and bays that jut out, and roofs. */
export function lidsOver(house: House, x: number, z: number, y: number): number[] {
  const { levels } = house, lids: number[] = [];
  for (const l of levels) {
    if (!l.spec.footprint.some((r) => contains(r, x, z))) continue;
    const below = levels.some((o) => o.floor < l.floor - 1 && o.top > l.floor - 1 && o.spec.footprint.some((r) => contains(r, x, z))), room = house.roomAt(l.id, x, z);
    if (!below) lids.push(l.floor - SLAB - 0.1);
    lids.push(room?.indoor ? ceilingOver(house, room, x, z) : l.ceiling);
  }
  for (const m of roofsOf(house)) if (within(m.over, x, z)) lids.push(m.under(x, z));
  const bay = underBay(house, x, z);
  if (bay !== null) lids.push(bay);
  return lids.filter((h) => h > y + 0.3).sort((p, q) => p - q);
}
