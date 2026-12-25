/** Everything the atlas can paint, as plain data for planning code. */
export const ART = [
  'contour-hills', 'botanical-branch', 'colour-arches', 'tidal-lines', 'stone-balance', 'sun-study', 'paper-cut', 'city-blocks', 'orbital', 'woven-grid',
  'abstract', 'geometric', 'line', 'landscape', 'botanical', 'seascape', 'sunset', 'sunburst', 'map', 'mountains', 'floral', 'arches', 'colourfield', 'skyline', 'lemons', 'motif-0', 'motif-1', 'motif-2',
  'animal', 'story-moon', 'story-whale', 'story-balloon', 'story-frog', 'story-frog-rana',
] as const;
export const RUG_PRINTS = ['rug-diamond', 'rug-solid', 'rug-border', 'rug-kilim', 'rug-medallion', 'rug-stripe', 'rug-check', 'rug-dots', 'rug-play', 'rug-flatweave', 'rug-abstract', 'rug-hide'] as const;
export const WALLPAPERS = ['paper-plain', 'paper-stripe', 'paper-dot', 'paper-botanical', 'paper-grid'] as const;
/** The perforated lid of a Companion Core. */
export const LID_PRINTS = ['core-top', 'core-side'] as const;
/** What stands on an easel. */
export const SKETCHES = ['dragon', 'fern', 'house'] as const;
/** Small drawings that a page, a card or a cover carries; a thing's number `n` counts them from 1. As a print: `pages:letter/bread`, a layout of `layouts/pages.ts` with the drawing in it. */
export const DRAWINGS = [
  'bread', 'wheat', 'pot', 'spaghetti', 'cake', 'fish', 'vegetables', 'drop', 'tap', 'flame', 'boiler', 'pump', 'router', 'wifi', 'guitar', 'piano', 'recorder', 'stage', 'headphones',
  'pencil', 'ink-dots', 'magnifier', 'month', 'bars', 'branches', 'web-page', 'buttons', 'phone', 'three-circles', 'bus', 'car', 'van', 'train', 'bicycle', 'airplane', 'rowboat',
  'sailboat', 'shop', 'hall', 'bridge', 'courtyard', 'garage-door', 'garden-wall', 'arched-door', 'window-bench', 'skylights', 'roof', 'shelter', 'flower-arch', 'tent', 'marble-run',
  'windmill', 'old-street', 'chest', 'corner-joint', 'wave-handle', 'strap', 'hinge', 'gear', 'lantern', 'sundial', 'compass', 'planter', 'rings', 'tulip', 'columbine', 'seedlings', 'fern',
  'cat', 'fox', 'fox-scarf', 'bee', 'heron', 'otter', 'dinosaur', 'sun', 'moon', 'moons', 'rain-cycle', 'wave', 'hills', 'river', 'volcano', 'balloons', 'kite', 'tooth', 'table', 'seats',
  'molecule', 'figure', 'canopy', 'ampersand', 'rising-line', 'trim-line',
] as const;
export type ArtName = (typeof ART)[number];
export type DrawingName = (typeof DRAWINGS)[number];

const art = new Set<string>(ART);
export const isArt = (name: string): name is ArtName => art.has(name);
