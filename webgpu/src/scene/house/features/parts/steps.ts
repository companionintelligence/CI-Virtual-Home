import type { House } from '../../context';
import type { IndoorSteps } from '../../parts';
import { layTiers } from '../../site/parts/walks';

/** Broad steps to sit on, from a room's floor up to a gallery or a raised floor. */
export function buildIndoorSteps(house: House, { level: id, ...steps }: IndoorSteps): void {
  const level = house.level(id), room = house.roomAt(level.id, ...steps.at);
  if (!room) { house.problem(`indoor steps at ${steps.at}: no room there`); return; }
  layTiers(house, room.zone, { ...steps, type: 'sitting-steps' }, room.floor, false);
}
