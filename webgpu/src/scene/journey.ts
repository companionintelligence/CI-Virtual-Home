import { sunAt } from './atmosphere';
import type { Weather } from './SkyAndLightingSystem';

/** Seconds: at least, for every hour in between, and at most. Dusk and dawn, when the light changes a thousandfold, take as long as `dusk` hours of day. */
const TRAVEL = { least: 0.8, hour: 0.16, most: 2.4, dusk: 3 };
/** Even steps between the two hours, for each of which its share of the way is known. */
const STEPS = 32;

const smooth = (t: number): number => t * t * (3 - 2 * t);
/** How much of the day has gone: 0 with the sun well up, 1 in full twilight. */
const darkness = (hour: number): number => smooth(Math.min(1, Math.max(0, (0.12 - sunAt(hour).elevation) / 0.28)));

/** The sun's way from one time of day to another, with the weather changing as it goes. */
export class Journey {
  readonly seconds: number;
  /** The most cumulus there is on the way: clouds that come or go keep their shapes and thin out. */
  readonly cover: number;
  private readonly way = [0];
  private past = 0;

  constructor(private readonly from: Weather, private readonly to: Weather) {
    const hours = to.hour - from.hour;
    for (let i = 1, before = darkness(from.hour); i <= STEPS; i++) {
      const now = darkness(from.hour + hours * i / STEPS);
      this.way.push(this.way[i - 1]! + Math.abs(hours) / STEPS + TRAVEL.dusk * Math.abs(now - before) + 1e-6);
      before = now;
    }
    this.seconds = Math.min(TRAVEL.most, TRAVEL.least + TRAVEL.hour * this.way[STEPS]!);
    this.cover = Math.max(from.cloudCover, to.cloudCover);
  }

  get done(): boolean { return this.past >= this.seconds; }

  /** The weather `delta` seconds later. */
  advance(delta: number): Weather {
    this.past += delta;
    const { from, to, way } = this;
    if (this.done) return { ...to };
    const covered = smooth(this.past / this.seconds) * way[STEPS]!, next = Math.max(1, way.findIndex((w) => w >= covered));
    const on = (next - 1 + (covered - way[next - 1]!) / (way[next]! - way[next - 1]!)) / STEPS, between = (name: keyof Weather): number => (from[name] ?? 0) + ((to[name] ?? 0) - (from[name] ?? 0)) * on;
    return { hour: between('hour'), overcast: between('overcast'), cloudCover: between('cloudCover'), cirrus: between('cirrus'), haze: between('haze'), rain: between('rain'), compensation: between('compensation') };
  }
}
