import { expect, test } from 'vitest';
import { placeLabels, type Pin } from '../client/mapLabels.ts';

function pin(x: number, y: number): Pin {
  return {
    building: { x, y, width: 62, height: 46 },
    name: { x: x - 19, y: y + 42, width: 100, height: 22 },
  };
}

test('retain clear labels and shift clipped names inboard without moving any links', () => {
  const regular = pin(165, 20), west = pin(12, 75), east = pin(250, 75), south = pin(90, 235);
  const result = placeLabels([regular, west, east, south], 320, 290);
  expect(result[0]).toBe(regular.name);
  expect(result[1]?.x).toBe(6);
  expect(result[2]?.x).toBe(214);
  expect(result[3]?.y).toBeLessThan(south.building.y);
  expect(west.building.x).toBe(12);
});

test('relocated names yield to buildings and never label a place outside the viewport', () => {
  const west = pin(0, 100), neighbour = pin(64, 148), north = pin(135, -32);
  const [shifted, fixed, hidden] = placeLabels([west, neighbour, north], 390, 340);
  expect(shifted?.y).toBeLessThan(west.building.y);
  expect(fixed).toBe(neighbour.name);
  expect(hidden).toBeNull();
});
