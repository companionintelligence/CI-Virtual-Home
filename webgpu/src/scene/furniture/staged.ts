import type { PieceSet } from './kit';
import { boards } from './parts/s/boards';
import { books } from './parts/s/books';
import { cartons } from './parts/s/cartons';
import { equipment } from './parts/s/equipment';
import { floorgear } from './parts/s/floorgear';
import { food } from './parts/s/food';
import { gadgets } from './parts/s/gadgets';
import { garden } from './parts/s/garden';
import { models } from './parts/s/models';
import { pages } from './parts/s/pages';
import { samples } from './parts/s/samples';
import { seats } from './parts/s/seats';
import { sheets } from './parts/s/sheets';
import { toys } from './parts/s/toys';
import { walls } from './parts/s/walls';

/** What the homes' stories talk about: things put where a tour stops. */
export const staged: PieceSet = { ...boards, ...books, ...cartons, ...equipment, ...floorgear, ...food, ...gadgets, ...garden, ...models, ...pages, ...samples, ...seats, ...sheets, ...toys, ...walls };
