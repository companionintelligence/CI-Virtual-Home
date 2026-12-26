import { METRIC } from '../core/units';

/** A visitor's body, in metres. */
export const EYE = METRIC.eyeHeight;
/** Half its width at the shoulders, for walls, doorways and tall things. */
export const RADIUS = 0.25;
/** How much less it takes up going sideways: past a table or a railing, and on a winding stair between the pole and the rail. */
export const SIDEWAYS = 0.1;
/** Things no taller than this are passed that way. */
export const HIPS = 1.4;
/** The highest step it takes, up or down. The same both ways, so nobody can drop into a place they cannot leave. */
export const STEP = 0.45;
/** Clear height it needs above its feet. */
export const HEADROOM = 1.8;
