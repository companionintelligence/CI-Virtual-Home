import type { Piece, PlacedItem } from '../../furniture/kit';
import type { House, HouseRoom } from '../context';

/** What furniture is built with, for things that belong to the house but are made like furniture. */
export function pieceIn(house: House, room: HouseRoom, name: string, size: Pick<Piece, 'w' | 'h' | 'd'>, item: PlacedItem, ceiling: number): Piece {
  const { b } = house, { zone, palette } = room, random = house.random(name), seed = Math.floor(house.random(`${name} print`)() * 9973);
  return {
    b, zone, ...size, item, palette, random, ceiling, paint: (surface, kind) => b.batch(zone, surface, kind, kind === undefined || kind === 'surface' || kind === 'thin'), own: (finish, fallback) => ({ finish, color: item.color ?? fallback }),
    print: (picture, colors, aspect, finish) => b.print(zone, { name: picture, colors, aspect, seed }, finish), lamp: (position, lumens, kind = 'pendant') => { house.luminaires.push({ zone, kind, position: b.toWorld(position), lumens, facing: [0, -1, 0] }); },
  };
}
