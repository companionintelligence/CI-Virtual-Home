import { DRAWN as a } from './drawings/a';
import { DRAWN as b } from './drawings/b';
import { DRAWN as c } from './drawings/c';
import type { DrawingName } from './names';
import type { Sheet } from './sheet';

/** Paints itself over whatever lies on the sheet, in the middle of it and filling about nine tenths of its shorter side. It leaves the paper around it as it is. */
export type Drawing = (s: Sheet) => void;
export const DRAWN: Readonly<Partial<Record<DrawingName, Drawing>>> = { ...a, ...b, ...c };
