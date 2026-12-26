import type { Rect } from '../../schema/HomeSpec';
import { contains, standsOn, type House, type HouseRoom } from '../context';
import { SLAB, WALL_IN, WALL_OUT } from '../metric';
import { roofsOf } from '../roofs/model';
import { ceilingWells } from '../roofs/placed';
import { floorSurface } from '../surfaces';
import { volumeAt, wallPoint, wallTop } from '../walls';
import { ceilingSurface, lidRoom, type Edging } from './ceilings';
import { skinOf } from './inside';
import { wellsOf, type Cell, type Interior } from './interior';
import { shadeWithin } from './partitions';
import { blocks, cuts, level as flat, regions } from './regions';
import { floorsOf } from './scheme';

const edges = (rects: readonly Rect[], axis: 'x' | 'z', by: readonly number[] = [0]): number[] => cuts(rects.flatMap((r) => (axis === 'x' ? [r.x, r.x + r.w] : [r.z, r.z + r.d]).flatMap((v) => by.map((d) => v + d))));

/** The room a doorway's floor belongs to: the one that lies lower, or the larger. */
export const floorRoom = ({ door, room }: Cell): HouseRoom => (door ? [...door.rooms].sort((p, q) => p.floor - q.floor || q.bounds.w * q.bounds.d - p.bounds.w * p.bounds.d)[0]! : room);

export function layFloors(house: House, interior: Interior): void {
  const { b } = house, { xs, zs, level } = interior, floors = floorsOf(house, level), looks = new Map<string, { room: HouseRoom; y: number }>();
  const patches = regions(xs, zs, (x, z) => {
    const cell = interior.cellAt(x, z);
    if (!cell?.floored) return '';
    const room = floorRoom(cell), key = `${room.zone}|${cell.y0}`;
    if (!looks.has(key)) looks.set(key, { room, y: cell.y0 });
    return key;
  });
  for (const p of patches) {
    const { room, y } = looks.get(p.key)!, floor = floors.get(room)!, { w, d } = room.bounds;
    flat(b, b.batch(room.zone, floorSurface(floor.kind, floor.color), 'floor'), y, p, true, { upright: (floor.run ?? (w >= d ? 'x' : 'z')) === 'z' });
  }
}

export function hangCeilings(house: House, interior: Interior, { open }: Edging): void {
  const { b } = house, { level } = interior, wells = ceilingWells(roofsOf(house), level), gaps = [...wells, ...open], looks = new Map<string, { room: HouseRoom; y: number }>();
  // They part where the storey above ends: with that one off, the rest comes off with the roof beside it.
  const upper = house.levels.filter((o) => o !== level && Math.abs(o.floor - level.top) < 0.4).flatMap((o) => o.spec.footprint), xs = cuts([...interior.xs, ...edges([...gaps, ...upper], 'x')]), zs = cuts([...interior.zs, ...edges([...gaps, ...upper], 'z')]);
  const patches = regions(xs, zs, (x, z) => {
    const here = interior.cellAt(x, z), cell = here?.above ?? here;
    if (!cell?.lidded || gaps.some((r) => contains(r, x, z))) return '';
    const room = lidRoom(interior, cell), key = `${room.zone}|${cell.y1}|${upper.some((r) => contains(r, x, z))}`;
    if (!looks.has(key)) looks.set(key, { room, y: cell.y1 });
    return key;
  });
  // Nothing hangs where the light comes down.
  for (const r of wells) { const x = r.x + r.w / 2, z = r.z + r.d / 2; house.items.push({ type: 'light-well', zone: interior.owner(x, z).zone, level: level.id, at: [x, level.ceiling, z], turn: 0, size: [r.w, 0.02, r.d] }); }
  for (const p of patches) {
    const { room, y } = looks.get(p.key)!, { w, d } = room.bounds;
    flat(b, b.batch(room.zone, ceilingSurface(house, room)), y, p, false, { upright: d > w });
  }
}

/** In a stairwell the walls of two storeys rarely lie right over each other: what stands out below gets a top there, and what stands out above an underside. */
export function closeWells(house: House, interior: Interior, storeys: readonly Interior[]): void {
  const { b } = house, { level } = interior, wells = wellsOf(house, level), below = storeys.filter((o) => o !== interior && Math.abs(o.level.top - level.floor) < 0.4);
  if (wells.length === 0 || below.length === 0) return;
  const grid = (axis: 'x' | 'z'): number[] => cuts([...edges(wells, axis), ...[interior, ...below].flatMap((o) => (axis === 'x' ? o.xs : o.zs))]), xs = grid('x'), zs = grid('z'), looks = new Map<string, HouseRoom>();
  for (const up of [true, false]) {
    const patches = regions(xs, zs, (x, z) => {
      if (!wells.some((r) => contains(r, x, z))) return '';
      const over = interior.cellAt(x, z), under = below.map((o) => o.cellAt(x, z)).find((c) => c !== null) ?? null, seen = up ? over : under;
      if (!seen || (up ? under : over)) return '';
      looks.set(seen.room.zone, seen.room);
      return seen.room.zone;
    });
    for (const p of patches) { const room = looks.get(p.key)!; flat(b, b.batch(room.zone, skinOf(house, room, 'N', NaN)), level.floor, p, up); }
  }
}

/** Where people can walk, and the slabs that keep light in: plain boxes, coarser than what is seen. */
export function layGround(house: House, interior: Interior, { slots }: Edging): void {
  const { b, walkable } = house, { level } = interior, { footprint } = level.spec, wells = wellsOf(house, level), raised = level.rooms.filter((r) => r.indoor && r.floor !== level.floor), rects = [...footprint, ...wells, ...raised.map((r) => r.bounds)];
  const xs = edges(rects, 'x'), zs = edges(rects, 'z'), on = (x: number, z: number): boolean => footprint.some((r) => contains(r, x, z)) && !wells.some((r) => contains(r, x, z)), heightAt = (x: number, z: number): number => raised.find((r) => contains(r.bounds, x, z))?.floor ?? level.floor;
  for (const y of cuts([level.floor, ...raised.map((r) => r.floor)])) for (const { u0, u1, v0, v1 } of blocks(xs, zs, (x, z) => on(x, z) && Math.abs(heightAt(x, z) - y) < 1e-3)) {
    walkable.push({ rect: { x: u0, z: v0, w: u1 - u0, d: v1 - v0 }, y });
    b.occluder([u0, level.floor - SLAB, v0], [u1, y, v1]); shadeWithin(house, [u0, level.floor - SLAB, v0], [u1, level.floor, v1], 'y');
  }
  for (const h of house.holes) if (h.run.level === level && !h.beyond && h.sill < level.floor + 0.1 && h.kind !== 'window' && h.kind !== 'bay') {
    const a = wallPoint(h.run, h.at - h.w / 2, 0, 0), z = wallPoint(h.run, h.at + h.w / 2, 0, WALL_OUT + 0.05);
    walkable.push({ rect: { x: Math.min(a[0], z[0]), z: Math.min(a[2], z[2]), w: Math.abs(z[0] - a[0]), d: Math.abs(z[2] - a[2]) }, y: h.sill });
  }
  if (level.spec.lookout) return;
  // Ceilings with no storey over them, or one that stands on the roof.
  const light = ceilingWells(roofsOf(house), level), over = house.levels.filter((o) => standsOn(o, level)).flatMap((o) => (o.spec.aloft ? wellsOf(house, o) : o.spec.footprint)), all = [...footprint, ...over, ...light, ...level.rooms.map((r) => r.bounds)];
  // Where one room has no ceiling, those beside it end at the walls between them.
  const uneven = level.rooms.some((r) => r.indoor && /vault|glass|double/.test(r.spec.ceiling?.kind ?? '')), ux = cuts([...edges(all, 'x', [-WALL_IN, 0, WALL_IN]), ...(uneven ? interior.xs : [])]), uz = cuts([...edges(all, 'z', [-WALL_IN, 0, WALL_IN]), ...(uneven ? interior.zs : [])]);
  const lid = (x: number, z: number): number => { const v = volumeAt(level, x, z), room = house.airAt(level.id, x, z), kind = room?.spec.ceiling?.kind; return !v || level.spec.knee !== undefined || kind === 'vault' || kind === 'glass' || (kind === 'double' && room!.level === level) || [...over, ...light].some((r) => contains(r, x, z)) ? -1 : Math.min(level.ceiling, wallTop(level, v)); };
  // Light hidden along the walls takes up some of the space over a ceiling.
  const lit = new Set(slots.map((s) => s.room)), high = (x: number, z: number): boolean => lit.has(interior.owner(x, z));
  for (const y of cuts(footprint.map((r) => Math.min(level.ceiling, wallTop(level, r))))) for (const [deep, tall] of [[0.12, false], [0.22, true]] as const) for (const { u0, u1, v0, v1 } of blocks(ux, uz, (x, z) => Math.abs(lid(x, z) - y) < 1e-3 && high(x, z) === tall)) { b.occluder([u0, y, v0], [u1, y + 0.12, v1]); shadeWithin(house, [u0, y, v0], [u1, y + deep, v1], 'y'); }
}
