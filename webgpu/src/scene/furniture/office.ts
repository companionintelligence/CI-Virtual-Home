import type { PieceSet } from './kit';
import { boards } from './parts/o/boards';
import { chairs } from './parts/o/chairs';
import { desks } from './parts/o/desks';
import { devices } from './parts/o/devices';
import { displays } from './parts/o/displays';
import { storage } from './parts/o/storage';
import { workshop } from './parts/o/workshop';

/** Desks, chairs, screens and boards that homes and offices share, and what only a workplace holds. */
export const office: PieceSet = { ...desks, ...chairs, ...devices, ...boards, ...storage, ...workshop, ...displays };
