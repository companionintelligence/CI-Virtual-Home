import { describe, expect, it } from 'vitest';
import { lampsByDay } from '../src/scene/lamplit';
import type { Glazing, PlanRoom } from '../src/scene/plan';

const room = (id: string, indoor = true): PlanRoom => ({ id, name: id, indoor, level: 0, box: { min: [0, 0, 0], max: [5, 3, 4] }, capture: [2, 1.5, 2] });
const window = (zone: string, width: number, height: number): Glazing => ({ center: [0, 1, 0], width, height, outward: [0, 0, 1], zone });

describe('lamps by day', () => {
  it('burn where no window lights the room, or only a slit does', () => {
    expect(lampsByDay({ rooms: [room('bath'), room('living'), room('store'), room('garden', false)], glazing: [window('living', 2, 1.2), window('store', 0.6, 0.6), window('living', 1, 1.2)] })).toEqual([true, false, true, false]);
  });
});
