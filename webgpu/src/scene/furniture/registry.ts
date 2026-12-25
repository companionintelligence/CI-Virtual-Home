import { PART, type MeshBuilder, type Part, type Surface, type Vec3, type Zone } from '../geometry/MeshBuilder';
import { seeded } from '../noise';
import type { Luminaire, PlanItem } from '../plan';
import type { Piece, PieceDef, PieceSet, PlacedItem, RoomPalette } from './kit';
import { architecture } from './architecture';
import { bathroom } from './bathroom';
import { beds } from './beds';
import { decor } from './decor';
import { hobby } from './hobby';
import { kids } from './kids';
import { kitchen } from './kitchen';
import { lamps } from './lamps';
import { office } from './office';
import { outdoor } from './outdoor';
import { greenery } from './greenery';
import { seating } from './seating';
import { storage } from './storage';
import { tables } from './tables';
import { textiles } from './textiles';
import { wallArt } from './wallArt';
import { core } from './core';
import { staged } from './staged';

/** Every object a home or office can hold, by type. */
export const PIECES: PieceSet = { ...seating, ...tables, ...beds, ...textiles, ...storage, ...kitchen, ...bathroom, ...lamps, ...decor, ...wallArt, ...greenery, ...kids, ...hobby, ...office, ...outdoor, ...core, ...architecture, ...staged };

/** FNV-1a, so a name always gives the same variation. */
export function hashOf(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return h >>> 0;
}

/** Share of the light that whites begin to be dulled at, and that the whitest of all throws back: fresh paint, paper and glazes stay below what a color on a screen can say. */
const WHITE = 0.68, WHITEST = 0.8;
const whites = new Map<string, string>();
/** A color as paint, cloth or glaze can have it. */
export function paintable(color: string): string {
  let known = whites.get(color);
  if (known === undefined) {
    const full = color.length === 4 ? `#${color[1]}${color[1]}${color[2]}${color[2]}${color[3]}${color[3]}` : color, share = [1, 3, 5].map((i) => { const c = Number.parseInt(full.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }), most = Math.max(...share);
    const k = most > WHITE ? (WHITE + (most - WHITE) * (WHITEST - WHITE) / (1 - WHITE)) / most : 1;
    whites.set(color, known = k === 1 ? color : `#${share.map((c) => { const v = c * k; return Math.round((v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055) * 255).toString(16).padStart(2, '0'); }).join('')}`);
  }
  return known;
}
const painted = (surface: Surface): Surface => { const color = surface.color && paintable(surface.color); return color === surface.color ? surface : { ...surface, color }; };

export interface PlaceItem {
  b: MeshBuilder; zone: Zone; level: string; item: PlacedItem; at: readonly [number, number]; /** Height of the floor or surface it stands on. */ floor: number; turn: number; palette: RoomPalette;
  /** Height of the ceiling above `floor`. */ ceiling: number; seed: string; luminaires: Luminaire[]; items: PlanItem[];
  /** The wall behind it; without one, what is fixed to a wall goes with whichever wall each bit of it is part of. */ wall?: Part;
  /** What all of it leaves with where the home is shown opened, when that is not the wall of a piece for walls. */ part?: Part;
}

/** Metres: smaller things are not drawn from across the street. */
const SMALL = 0.62;
const number = (value: unknown): number | undefined => (typeof value === 'number' && value > 0 ? value : undefined);

/** Builds one object and records it. Returns false when the type is unknown. */
export function placeItem({ b, zone, level, item, at, floor, turn, palette, ceiling, seed, luminaires, items, wall = PART.wall, part: own }: PlaceItem): boolean {
  const def: PieceDef | undefined = PIECES[item.type];
  if (!def) return false;
  const r = number(item.r), w = number(item.w) ?? (r ? r * 2 : def.size[0]), h = number(item.h) ?? def.size[1], d = number(item.d) ?? (r ? r * 2 : def.size[2]);
  const raise = typeof item.y === 'number' ? item.y : def.mount === 'wall' ? def.mountY ?? 1.2 : 0, base = def.mount === 'ceiling' ? 0 : raise, random = seeded(hashOf(seed)), wasSmall = b.small, { part } = b;
  b.small = Math.max(w, h, d) < SMALL;
  b.part = own ?? (def.mount === 'wall' ? wall : PART.loose);
  try {
    b.place([at[0], floor + base, at[1]], turn, () => {
      const piece: Piece = {
        b, zone, w, h, d, item, palette, random, ceiling: ceiling - base, wall, paint: (surface, kind) => { const solid = kind === undefined || kind === 'surface' || kind === 'thin'; return b.batch(zone, solid ? painted(surface) : surface, kind, solid || kind === 'shade'); },
        own: (finish, fallback) => ({ finish, color: item.color ?? fallback }), print: (name, colors, aspect, finish) => b.print(zone, { name, colors, aspect, seed: hashOf(seed) % 9973 }, finish),
        lamp: (position, lumens, shape = 'pendant') => { luminaires.push({ zone, kind: shape, position: b.toWorld(position), lumens, facing: b.directionToWorld([0, -1, 0]) }); },
      };
      def.build(piece);
      const solid = def.solid?.({ w, h, d }) ?? (def.mount === undefined || def.mount === 'floor' ? [{ min: [-w / 2, 0, -d / 2] as Vec3, max: [w / 2, h, d / 2] as Vec3 }] : []);
      for (const { min, max } of solid) b.collider(min, max);
    });
  } finally { b.small = wasSmall; b.part = part; }
  items.push({ type: item.type, zone, level, at: [at[0], floor + base, at[1]], turn, size: [w, h, d] });
  return true;
}
