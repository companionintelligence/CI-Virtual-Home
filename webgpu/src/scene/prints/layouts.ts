import type { Drawing } from './drawings';
import { LAYOUTS as boards } from './layouts/boards';
import { LAYOUTS as books } from './layouts/books';
import { LAYOUTS as cartons } from './layouts/cartons';
import { LAYOUTS as pages } from './layouts/pages';
import { LAYOUTS as samples } from './layouts/samples';
import { LAYOUTS as sheets } from './layouts/sheets';
import { LAYOUTS as walls } from './layouts/walls';
import type { Sheet } from './sheet';

/** Paints a printed or written page, with the drawing it carries, if it carries one, set into it through `Sheet.within`. */
export type Layout = (s: Sheet, drawing: Drawing | null) => void;
/** By the file they are in. */
export const LAYOUTS: Readonly<Record<string, Readonly<Record<string, Layout>>>> = { boards, books, cartons, pages, samples, sheets, walls };
