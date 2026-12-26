import { PART } from '../geometry/MeshBuilder';
import type { House, HouseRoom } from './context';
import { coverSeams, edgingOf, hangBeams, hangEdging } from './shell/ceilings';
import { hangInside } from './shell/doorways';
import { closeWells, hangCeilings, layFloors, layGround } from './shell/floors';
import { paintWalls } from './shell/inside';
import { coverJoints } from './shell/meetings';
import { Interior } from './shell/interior';
import { panelRooms } from './shell/panelling';
import { closeOutside, divideBays, raisePartitions } from './shell/partitions';
import { buildLookout } from './shell/lookout';
import { Outside } from './shell/outside';
import { trimRooms } from './shell/mouldings';
import { raiseScreens } from './shell/screens';
import { linkRooms, openOutside, reachRoofs } from './shell/ways';
import { fillHole } from './shell/windows';

/** Walls inside and out, partitions, floors, ceilings, windows and doors. */
export function buildShell(house: House): void {
  const outside = new Outside(house);
  outside.build();
  const storeys = house.levels.map((level) => new Interior(house, level)), lit = new Set<HouseRoom>();
  for (const interior of storeys) {
    const { level } = interior;
    const edging = edgingOf(house, interior);
    for (const { room } of edging.slots) lit.add(room);
    const walls = paintWalls(house, interior);
    if (level.spec.lookout) buildLookout(house, level, level.spec.lookout); else layFloors(house, interior);
    closeWells(house, interior, storeys);
    house.b.part = PART.lid;
    if (!level.spec.lookout) hangCeilings(house, interior, edging); hangEdging(house, interior, edging); hangBeams(house, interior); coverSeams(house, interior);
    house.b.part = PART.wall;
    raisePartitions(house, interior); divideBays(house, interior); raiseScreens(house, interior); hangInside(house, interior); coverJoints(house, interior, walls); trimRooms(house, interior, edging); panelRooms(house, interior); linkRooms(house, interior);
    layGround(house, interior, edging);
  }
  closeOutside(house, [...lit]); openOutside(house); reachRoofs(house);
  for (const hole of house.holes) fillHole(house, outside, hole);
}
