import { Vector3, type Node } from 'three/webgpu';
import { cos, float, sin, smoothstep, time, uniform, vec3 } from 'three/tsl';

type F = Node<'float'>; type V3 = Node<'vec3'>;

/** What everything outside shares. A picture taken without the living things has the values given here. */
export const weather = {
  /** How strongly the wind blows: 1 on a fair day, more before rain, 0 while a phone rests. */ wind: uniform(1),
  /** 0 to 1. */ rain: uniform(0),
  /** How far the evening has gone since the lamps came on: the windows around light up one after the other on the way to 1. */ evening: uniform(1),
  /** 1 while things live, 0 in a picture that has to be the same whenever it is taken. */ alive: uniform(0),
  /** The air a visitor pushes along, in metres a second, and where they are. */ draft: uniform(new Vector3()), visitor: uniform(new Vector3(0, -99, 0)),
};

/** Where the wind goes. */
export const WIND = [0.82, 0.57] as const;

/** A gust at a place, 0 to 1. It travels, so that a tree bends before the one behind it. */
export const gustAt = (x: number, z: number, t: number): number => { const front = x * 0.21 + z * 0.15 - t * 0.9; return Math.sin(front) * (Math.sin(front * 0.37 + 1.3) * 0.35 + 0.65) * 0.42 + 0.5; };
/** The same in a shader. */
export const gust = (at: V3, t: F = time as unknown as F): F => { const front = at.x.mul(0.21).add(at.z.mul(0.15)).sub(t.mul(0.9)); return sin(front).mul(sin(front.mul(0.37).add(1.3)).mul(0.35).add(0.65)).mul(0.42).add(0.5) as unknown as F; };

/** The way something light is moved: the gust, and a flutter that does not travel. `amount` is how far the point may move, in metres. */
export const breeze = (at: V3, amount: F, t: F): V3 => {
  const front = gust(at, t);
  const flutter = vec3(sin(t.mul(2.2).add(at.x.mul(1.9)).add(at.y.mul(1.1))), sin(t.mul(2.9).add(at.z.mul(2.3)).add(at.x)).mul(0.4), cos(t.mul(1.8).add(at.z.mul(1.7)).add(at.y.mul(0.9))));
  return vec3(WIND[0], -0.1, WIND[1]).mul(front).add(flutter.mul(front.mul(0.5).add(0.12))).mul(amount).mul(weather.wind) as unknown as V3;
};

/** What the evening does to the lamps of a window: each comes on at a time of its own, a shop's burn from the start, and the blue light of a screen on the wall changes slowly. */
export const dusk = (own: F, more: F, shop: F): F => smoothstep(own.mul(0.98).sub(0.012), own.mul(0.98).add(0.004), weather.evening).max(shop)
  .mul(more.greaterThan(0.94).select(sin(time.mul(1.7).add(own.mul(40))).mul(sin(time.mul(0.73).add(own.mul(90)))).mul(0.3).add(0.9), float(1))) as unknown as F;

const bump = (hour: number, middle: number, half: number): number => { const t = Math.max(0, 1 - Math.abs(hour - middle) / half); return t * t * (3 - 2 * t); };
/** How much is on the stove at an hour, 0 to 1. */
export const cooking = (hour: number): number => Math.min(1, 0.5 + bump(hour, 7.8, 1.6) + bump(hour, 12.7, 1.8) + bump(hour, 18.2, 2.4));
/** How much wood lies on the fires of the neighbourhood: some in the morning, most in the evening, and where it is `freezing` as much at any hour. */
export const heating = (hour: number, overcast: number, freezing = false): number => Math.min(1, Math.max(freezing ? 1 : 0, bump(hour, 7.6, 2.6) + bump(hour, 19, 3.6)) + overcast * 0.6);
