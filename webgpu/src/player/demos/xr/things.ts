import type { PlanItem } from '../../../scene/plan';

/** What a vision model would call the things of a home, read from the first that fits. What is not here gets no tag. */
const NAMES: readonly (readonly [name: string, types: RegExp])[] = [
  ['Lamp', /lamp|chandelier|sconce|lantern/], ['Sofa', /sofa|loveseat|sectional|daybed/], ['Desk', /desk$/], ['Coffee table', /coffee-table|nesting-tables|drum-table|side-table/], ['Table', /table$|table-set|patio-set/], ['Chair', /chair|bar-stool|low-seat|glider/], ['Bench', /bench$/], ['Workbench', /^workbench|drawer-bench/],
  ['Bookshelf', /bookshelf|ladder-shelf|open-shelving|cube-storage/], ['Sideboard', /sideboard|credenza|console|dresser|tv-stand/], ['Shelving', /shelving|lockers|rack$/], ['Plant', /plant|palm|monstera|fern|lily|fiddle-leaf|paradise|cactus|aloe|bonsai/], ['Rug', /rug$/], ['Mirror', /mirror/], ['Clock', /clock/],
  ['Picture', /wall-art|canvas-art|framed|triptych|gallery-wall|poster/], ['Piano', /piano/], ['Guitar', /guitar/], ['Record player', /record-player/], ['Laptop', /laptop/], ['Screen', /monitor|wall-tv/], ['Fireplace', /fireplace/], ['Fridge', /fridge$/], ['Oven', /^range$/], ['Curtain', /curtain/], ['Bicycle', /bicycle/], ['Vase', /vase|jug/], ['Books', /book-stack/], ['Companion Core', /^companion-core$/],
];
export const nameOf = ({ type }: Pick<PlanItem, 'type'>): string | null => (/^kids-|toy|crib|bed-/.test(type) ? null : NAMES.find(([, types]) => types.test(type))?.[0] ?? null);

/** The things that can be asked for afterwards, the most likely to be looked for first. */
export const ASKED = ['Lamp', 'Plant', 'Clock', 'Bookshelf', 'Picture', 'Chair', 'Table', 'Desk'] as const;
