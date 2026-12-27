/**
 * Small props, plants and impostors: drawn by the viewer's camera and in looking glasses, skipped by the images in floors and water.
 * Layers 1 and 2 are taken: three.js uses them for the left and right eye.
 */
export const DETAIL_LAYER = 3;

/** Room floors. A floor cannot appear in its own mirror image, and must not read that image while it is being drawn. */
export const FLOOR_LAYER = 4;

/** The closed home while its opened copy is shown: it still throws its shadows and lights its rooms, and no viewer sees it. */
export const CLOSED_LAYER = 5;

/** What throws the shadows of plants: in the sun's shadow maps only. */
export const SHADE_LAYER = 6;

/** Whoever moves about and throws a shadow is on this one as well, so that the shadows of all that stands need not be drawn again for him. */
export const MOVING_LAYER = 7;
