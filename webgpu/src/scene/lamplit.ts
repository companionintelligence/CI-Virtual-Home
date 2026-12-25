import type { Glazing, PlanRoom } from './plan';

/** Share of a room's floor that its windows must measure to light it by day, as building codes ask of a room to live in. */
const DAYLIT = 0.1;
/** Which rooms keep their lamps on by day because little daylight reaches them: inner baths and halls, cellars, stores, and deep rooms with a small window. */
export function lampsByDay({ rooms, glazing }: { rooms: readonly PlanRoom[]; glazing: readonly Glazing[] }): boolean[] {
  return rooms.map(({ id, indoor, box: { min, max } }) => indoor && glazing.reduce((sum, g) => (g.zone === id ? sum + g.width * g.height : sum), 0) < (max[0] - min[0]) * (max[2] - min[2]) * DAYLIT);
}
