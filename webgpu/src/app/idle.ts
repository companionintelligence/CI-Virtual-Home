/** What decides whether the next frame has to be drawn. */
export interface Activity {
  /** Something the visitor did or that runs on its own has changed the picture: the camera, the light, a room's reflections, a lens. */ changed: boolean;
  /** Water, leaves, clouds or a fire are in view of the visitor and move on their own. */ alive: boolean;
  /** Frames the picture needs after its last change to come to rest: temporal effects collect them. */ settling: number;
  /** A headset takes every frame. */ immersive: boolean;
}

/** Frames a second for a view in which only the leaves and the water move. */
const AMBIENT = 30;

/** Seconds after which a phone that nobody has touched may let its picture stand, or leaves in the wind would warm it for as long as the page is open. */
const UNTOUCHED = 45;
/** Whether all that moves by itself should come to rest. */
export const mayRest = ({ mobile, headset }: { mobile: boolean; headset: boolean }, quiet: number): boolean => mobile && !headset && quiet > UNTOUCHED;

/**
 * Draws only what is worth drawing: every frame while something changes, about thirty a second where the garden moves in front of a
 * resting camera, and none at all in a room where nothing does. The canvas keeps its last picture in between.
 */
export class IdlePolicy {
  /** The last frame that was asked for was left out, or the ones before it. */
  resting = false;
  private left = 0;
  private since = Infinity;

  /** Asks for the next frames whatever happens, as after a resize that cleared the canvas. */
  wake(frames = 1): void { this.left = Math.max(this.left, frames); }

  /** Whether to draw this frame. */
  next(delta: number, { changed, alive, settling, immersive }: Activity): boolean {
    this.since += delta;
    if (changed) this.left = Math.max(this.left, settling);
    // Half a refresh of slack keeps an even beat on displays of 60, 90 and 120 Hz.
    const draw = immersive || this.left > 0 || (alive && this.since >= 1 / AMBIENT - 0.004);
    if (!draw) { this.resting = !alive; return false; }
    if (this.left > 0) this.left--;
    this.since = 0;
    this.resting = false;
    return true;
  }
}
