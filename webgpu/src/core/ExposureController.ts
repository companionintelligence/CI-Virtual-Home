import { kelvinToLinear } from '../scene/atmosphere';
import { ev100FromLux, exposureFromEV100 } from './photometry';

export interface ExposureScene {
  /** Illuminance the outdoor camera is exposed for, in lux. */
  outdoorLux: number;
  /** Illuminance a typical room receives, in lux. */
  indoorLux: number;
}

type Rgb = readonly [number, number, number];
/** The light measured in the room the viewer is in, and its color. */
export interface RoomLight { lux: number; color: Rgb }

export interface ExposureOptions {
  /** How far the view outside is held back while the camera is set for a darker room, as a photographer's film on the panes would: 1 shows it as if from outside. */
  windowFilm: number;
  /** The most stops a window may outshine what a camera set for the open would show: sunlit white in it, or on the floor before it, then still has structure. */
  windowStops: number;
  /** How far the view outside is developed with the white of daylight, not with that of the room: 0 has a garden as blue behind a lamplit room as its light is beside the lamps, 1 as gray as a visitor in it sees it. */
  windowWhite: number;
  /** How far the camera is set to the temperature of the room's light, from daylight. */
  whiteAdaptation: number;
  /** How far it takes out the green or pink that colored walls and lawns throw into a room. */
  tintAdaptation: number;
  /** Seconds to cover 63% of a change toward a brighter scene; eyes adapt to light faster than to dark. */
  brightenSeconds: number;
  darkenSeconds: number;
  minEV: number;
  maxEV: number;
}

/** How long eyes take to get used to a brighter place. */
export const EYE_SECONDS = 0.35;
const DEFAULTS: ExposureOptions = { windowFilm: 0.4, windowStops: 1.7, windowWhite: 0.75, whiteAdaptation: 0.92, tintAdaptation: 0.7, brightenSeconds: EYE_SECONDS, darkenSeconds: 1.1, minEV: 1, maxEV: 16 };

/**
 * Calibrated exposure that adapts between indoors and outdoors. It is driven by where the viewer stands, never by reading the
 * frame back: no GPU stall, no pumping, and both XR eyes always share one value.
 */
export class ExposureController {
  private readonly options: ExposureOptions;
  private scene: ExposureScene;
  private indoorness = 0;
  private compensation = 0;
  private room: RoomLight | null = null;
  /** Stops of the photographer's own, in the open and in rooms alike; positive is brighter. */
  trim = 0;
  /** Color temperatures as mired (a million over kelvin), in which equal steps look equal. */
  private outdoorMired = DAYLIGHT;
  private ev: number;
  private mired = DAYLIGHT;
  /** Green against red and blue, as the logarithm of how much more than a black body's. */
  private tint = 0;

  constructor(scene: ExposureScene, options: Partial<ExposureOptions> = {}) {
    this.options = { ...DEFAULTS, ...options };
    this.scene = { ...scene };
    this.ev = this.targetEV;
  }

  get ev100(): number { return this.ev; }
  get exposure(): number { return exposureFromEV100(this.ev); }

  get targetEV(): number {
    const outdoor = ev100FromLux(this.scene.outdoorLux), metered = outdoor + (ev100FromLux(this.room?.lux ?? this.scene.indoorLux) - outdoor) * this.indoorness;
    return Math.min(this.options.maxEV, Math.max(this.options.minEV, metered - this.bias));
  }

  /** The look of an hour, a bright noon or a night that is one, is for the open. Rooms are set by what is measured in them. */
  private get bias(): number { return this.compensation * (1 - this.indoorness) + this.trim; }

  /** How bright daylight is shown while the camera is set for a room, the view through a window and the sun on the floor alike; 1 outside. */
  get film(): number { const { over } = this; return 2 ** -Math.max(over * this.options.windowFilm, over - this.options.windowStops); }
  /** Stops by which it is brighter outside than the camera is set for. */
  private get over(): number { return Math.max(0, ev100FromLux(this.scene.outdoorLux) - Math.max(this.compensation, 0) - this.trim - this.ev); }
  /** The color of that film, gains per channel: whoever looks out of a warm room sees brick and trees, not the blue that the room's white balance would make of them. */
  get filmWhite(): Rgb { const inside = this.balance, open = gainsFor(this.outdoorMired, 0), share = this.options.windowWhite * this.indoorness * (DUSK + (1 - DUSK) * Math.min(1, this.over / BY_DAY)); return inside.map((gain, i) => (open[i]! / gain) ** share) as unknown as Rgb; }
  /** How much of the light in another room, of so many lux, is shown while the camera is set for this one. A little brighter looks natural; behind the doorway of a dark room a sunny one would burn out, so it is held back like the view through a window. */
  heldBack(lux: number): number { return 2 ** (-NEXT_ROOM * this.indoorness * Math.max(0, ev100FromLux(lux) - this.trim - this.ev - BRIGHTER)); }
  /** How far inside the viewer is, 0 to 1. */
  get indoors(): number { return this.indoorness; }
  /** White balance as gains per channel that keep the luminance of white. */
  get balance(): Rgb { return gainsFor(this.mired, this.tint); }

  /** What a camera standing in a room would be set to, for rooms seen from outside: its exposure value, and its white balance as `balance` gives it. */
  settingsFor({ lux, color }: RoomLight): { ev: number; balance: Rgb } {
    const { whiteAdaptation, tintAdaptation, minEV, maxEV } = this.options;
    return { ev: Math.min(maxEV, Math.max(minEV, ev100FromLux(lux) - this.trim)), balance: gainsFor(whiteFor(color, whiteAdaptation), tintOf(color) * tintAdaptation) };
  }

  /** The light of another hour, which is shown `brighter` by so many stops outdoors than the one before. Eyes keep up with the hour; only another place takes them time. */
  setScene(scene: ExposureScene, brighter = 0): void {
    this.keepUp(() => { this.scene = { ...scene }; });
    this.ev -= brighter * (1 - this.indoorness);
  }

  /** The temperature of light that counts as white outdoors, in kelvin. */
  setOutdoorWhite(kelvin: number): void { this.outdoorMired = 1e6 / kelvin; }

  /** What was measured in the viewer's room; without it the scene's estimate counts. The first measurement applies at once, as part of loading, and so does one after which it is only the `hour` that differs. */
  setRoom(room: RoomLight | null, hour = false): void {
    if (room && !this.room && this.indoorness > 0.99) { this.room = room; this.settle(); }
    else if (room && this.room && hour) this.keepUp(() => { this.room = room; });
    else this.room = room;
  }

  /** What has been reached so far goes along with a change of the target. */
  private keepUp(change: () => void): void {
    const { targetEV, targetMired, targetTint } = this;
    change();
    this.ev += this.targetEV - targetEV;
    this.mired += this.targetMired - targetMired;
    this.tint += this.targetTint - targetTint;
  }

  /** 0 = in the open, 1 = deep inside a room, a half or so in the doorway between and as close to a wall as a lens can stand. The camera is set for a room up to there. */
  setIndoorness(value: number): void { const t = Math.min(1, Math.max(0, value / DOORWAY)); this.indoorness = t * t * (3 - 2 * t); }

  /** How much brighter than metered, in stops, the hour is shown outdoors. */
  setCompensation(stops: number): void { this.compensation = stops; }

  /** Moves toward the target. Frame-rate independent: many short steps land where one long step does. */
  update(deltaSeconds: number): number {
    const target = this.targetEV;
    const seconds = target > this.ev ? this.options.brightenSeconds : this.options.darkenSeconds;
    const share = 1 - Math.exp(-Math.max(0, deltaSeconds) / seconds);
    this.ev += (target - this.ev) * share;
    this.mired += (this.targetMired - this.mired) * share;
    this.tint += (this.targetTint - this.tint) * share;
    return this.exposure;
  }

  /** Jumps to the target, for teleports, cuts and the first frame. */
  settle(): number {
    this.ev = this.targetEV;
    this.mired = this.targetMired;
    this.tint = this.targetTint;
    return this.exposure;
  }

  private get targetMired(): number {
    const { room, outdoorMired, options } = this;
    if (!room) return outdoorMired;
    return outdoorMired + (whiteFor(room.color, options.whiteAdaptation) - outdoorMired) * this.indoorness;
  }

  private get targetTint(): number { return this.room ? tintOf(this.room.color) * this.options.tintAdaptation * this.indoorness : 0; }
}

/** The share of its own white that is left to the view outside after dark, when blue windows are what makes lamps look warm, and stops over the room from which on it is day. */
const DUSK = 0.7, BY_DAY = 3;
/** Stops by which the next room may be brighter without being held back, and the share taken off all beyond. */
const BRIGHTER = 0.5, NEXT_ROOM = 0.8;
/** How far inside whoever stands on a threshold is. */
const DOORWAY = 0.5;
const DAYLIGHT = 1e6 / 6500;
const WHITE = kelvinToLinear(6500);
/** How far from daylight, in mired, a camera's white never gets. */
const WARMEST = 620;
/** As far as a camera's tint control reaches; a room greener than that is meant to be green. */
const TINT_LIMIT = 0.25;

/** What counts as white in a room, as mired. Cameras and eyes follow the light of a day all the way, and lamps the less the warmer they are: an evening stays golden. */
function whiteFor(color: Rgb, share: number): number { const off = (miredOf(color) - DAYLIGHT) * share; return DAYLIGHT + (off > 0 ? WARMEST * (1 - Math.exp(-off / WARMEST)) : off); }

/** Gains that make light of a color white, against daylight, whose white is a little greener than a black body's. */
function gainsFor(mired: number, tint: number): Rgb {
  const [r, green, b] = kelvinToLinear(1e6 / mired).map((c, i) => c / WHITE[i]!) as unknown as Rgb, g = green * Math.exp(tint), gray = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return [gray / r, gray / g, gray / b];
}

/** The temperature of the black body whose light has the same balance of red and blue. */
export function miredOf([r, , b]: Rgb): number {
  let low = 1e6 / 15_000, high = 1e6 / 1500;
  for (let i = 0; i < 16; i++) {
    const middle = (low + high) / 2, [red, , blue] = kelvinToLinear(1e6 / middle);
    // Warmer light has more red for its blue, and more mired.
    if (red / Math.max(blue, 1e-6) < r / Math.max(b, 1e-6)) low = middle; else high = middle;
  }
  return (low + high) / 2;
}

/** How much greener light is than the black body of its temperature, as a logarithm; negative is pinker. */
export function tintOf(color: Rgb): number {
  const [r, g, b] = color.map((c) => Math.max(c, 1e-6)) as unknown as Rgb, body = kelvinToLinear(1e6 / miredOf(color));
  return Math.min(TINT_LIMIT, Math.max(-TINT_LIMIT, Math.log(g / Math.sqrt(r * b) / (body[1] / Math.sqrt(body[0] * body[2])))));
}
