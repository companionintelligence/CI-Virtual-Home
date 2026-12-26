import type { Rgb } from '../scene/atmosphere';
import { CLEAR, OCTAVE, TILTS, type LightHeader } from './file';
import type { Layout } from './layout';

/** What shines on a home at one moment. */
export interface LightState {
  /** Lux of the sky on open level ground, linear color. */ sky: Rgb; /** The share of it that does not come from a deck of cloud: such a sky is brighter toward the horizon, the deck overhead. All of it unless said. */ clear?: number;
  /** Lux across the sun's rays. */ sun: Rgb; hour: number; /** Level of the lamps, 0-1. Where hardly any daylight reaches, they burn at 1 whatever this says. */ lamps: number;
}

/** A home's light as it comes out of its file, in plain lists that one thread can hand to another. */
export interface Unpacked { header: LightHeader; layout: Layout; planes: Int16Array<ArrayBuffer>[]; /** See `lamplitOf`. */ lamplit: Int32Array<ArrayBuffer> }

/** Where mixed light goes, see LightField. */
export interface Lights { width: number; map: Uint16Array<ArrayBuffer>; bent: Uint8Array<ArrayBuffer>; vertices: Uint16Array<ArrayBuffer>[]; ground: Uint16Array<ArrayBuffer> }

/** A moment in the terms of a file. The parts of the sun's hours, each times its share of 16384, and `usual` add up to the steps of an octave by which the sun brightens the day. */
export interface Blend { shares: Int32Array; usual: number; clear: number; sky: Rgb; sun: Rgb; lamps: number; /** Taken off each color in the end. */ rest: Rgb; /** Taken off as well where the lamps always burn. */ more: number }
export type Mixer = (blend: Blend) => void;

/** Where each kind of plane begins. */
export const DAY = 0, LAMPS = 3, FIRE = 6, DECK = 7, SUN = 8, WAYS = 16;
const PARTS = WAYS - SUN, WHOLE = 16384;
/** The least and the most steps by which the sun changes the day. */
const LEAST = -1024, MOST = 4095;

export function blendOf({ hours, mean, parts, dark }: LightHeader, { sky, clear = 1, sun, hour, lamps }: LightState): Blend {
  const next = Math.max(1, hours.findIndex((h, i) => h >= hour || i === hours.length - 1)), after = Math.min(1, Math.max(0, (hour - hours[next - 1]!) / (hours[next]! - hours[next - 1]!)));
  const at = (list: readonly number[]): number => (list[next - 1]! * (1 - after) + list[next]! * after) * WHOLE, rest = (k: number): number => dark[0] * sky[k]! + dark[1] * lamps;
  return { shares: Int32Array.from({ length: PARTS }, (_, i) => Math.round(at(parts[i]!))), usual: Math.round(at(mean) * OCTAVE) + WHOLE / 2, clear, sky, sun: [sun[0] / CLEAR, sun[1] / CLEAR, sun[2] / CLEAR], lamps, rest: [rest(0), rest(1), rest(2)], more: dark[1] * (1 - lamps) };
}

const float = new Float32Array(1), bits = new Uint32Array(float.buffer);
const half = (v: number): number => { if (!(v > 6.2e-5)) return 0; float[0] = v; const b = bits[0]!; return b >= 0x477fe000 ? 0x7bff : (b + 0x1000 >>> 13) - 0x1c000; };
const FRACTIONS = Float64Array.from({ length: OCTAVE }, (_, i) => Math.pow(2, i / OCTAVE)), OCTAVES = Float64Array.from({ length: 256 }, (_, i) => Math.pow(2, i - 128));
const grown = (steps: number): number => FRACTIONS[steps & 255]! * OCTAVES[(steps >> 8) + 128]!;
/** What the sun adds to a light of one. */
const MORE = Float32Array.from({ length: MOST - LEAST + 1 }, (_, i) => grown(LEAST + i) - 1);

/** Marks the light of lamps that always burn, by keeping it below zero. The colors of a point lie `apart`, those of the next point `step` further on. */
export function mark(glow: Float32Array, lamplit: Int32Array, step: number, apart: number): void {
  for (let s = 0; s < lamplit.length; s += 2) for (let i = lamplit[s]!, end = i + lamplit[s + 1]!; i < end; i++) for (let c = 0; c < 3; c++) glow[i * step + c * apart] = -glow[i * step + c * apart]!;
}

/** Mixes light in plain code. */
export function plainMixer({ header: { dark }, layout: { texels, vertices, charts, points }, planes, lamplit }: Unpacked, lights: Lights): Mixer {
  const count = planes[0]!.length, colored = (first: number, least: number): Float32Array => {
    const out = new Float32Array(count * 3), [grays, warms, pinks] = planes.slice(first, first + 3) as [Int16Array, Int16Array, Int16Array];
    for (let i = 0; i < count; i++) { const r = grown(pinks[i]! + warms[i]!), b = grown(pinks[i]! - warms[i]!), g = least * grown(grays[i]!) / (0.2126 * r + 0.7152 + 0.0722 * b); out[i * 3] = r * g; out[i * 3 + 1] = g; out[i * 3 + 2] = b * g; }
    return out;
  };
  const day = colored(DAY, dark[0]), glow = colored(LAMPS, dark[1]), deck = planes[DECK]!, fire = Uint16Array.from(planes[FIRE]!, (v) => half(dark[2] * (grown(v) - 1))), meshes = new Uint16Array(vertices * 4), { width, map, bent, ground } = lights;
  const [p0, p1, p2, p3, p4, p5, p6, p7, u0, u1, u2, v0, v1, v2] = planes.slice(SUN) as [Int16Array, Int16Array, Int16Array, Int16Array, Int16Array, Int16Array, Int16Array, Int16Array, Int16Array, Int16Array, Int16Array, Int16Array, Int16Array, Int16Array];
  mark(glow, lamplit, 3, 1);
  return ({ shares, usual, clear, sky: [sr, sg, sb], sun: [tr, tg, tb], lamps, rest: [dr, dg, db], more: extra }) => {
    const [w0, w1, w2, w3, w4, w5, w6, w7] = shares as unknown as [number, number, number, number, number, number, number, number];
    const run = (from: number, many: number, out: Uint16Array, to: number, leaning: boolean): void => {
      for (let i = from, o = to * 4, end = from + many; i < end; i++, o += 4) {
        const k = i * 3, s = p0[i]! * w0 + p1[i]! * w1 + p2[i]! * w2 + p3[i]! * w3 + p4[i]! * w4 + p5[i]! * w5 + p6[i]! * w6 + p7[i]! * w7 + usual >> 14, more = MORE[(s < LEAST ? LEAST : s < MOST ? s : MOST) - LEAST]!, veil = clear < 1 ? clear + (1 - clear) * grown(deck[i]!) : 1;
        const red = day[k]! * (sr * veil + tr * more), green = day[k + 1]! * (sg * veil + tg * more), blue = day[k + 2]! * (sb * veil + tb * more), always = glow[k]! < 0, level = always ? -1 : lamps, off = always ? extra : 0, lr = glow[k]! * level, lg = glow[k + 1]! * level, lb = glow[k + 2]! * level;
        out[o] = half(red + lr - dr - off); out[o + 1] = half(green + lg - dg - off); out[o + 2] = half(blue + lb - db - off); out[o + 3] = fire[i]!;
        if (!leaning) continue;
        const outdoors = 0.2126 * red + 0.7152 * green + 0.0722 * blue, lit = 0.2126 * lr + 0.7152 * lg + 0.0722 * lb, x = u0[i]! * outdoors + v0[i]! * lit, y = u1[i]! * outdoors + v1[i]! * lit, z = u2[i]! * outdoors + v2[i]! * lit, long = Math.sqrt(x * x + y * y + z * z), per = long > 0 ? 127.5 / long : 0;
        bent[o] = x * per + 128; bent[o + 1] = y * per + 128; bent[o + 2] = z * per + 128; bent[o + 3] = long > 0 ? Math.min(1, long / TILTS / (outdoors + lit)) * 255 + 0.5 : 0;
      }
    };
    for (let c = 0; c < charts.length; c += 4) for (let y = 0, w = charts[c + 1]!; y < charts[c + 2]!; y++) run(charts[c]! + y * w, w, map, charts[c + 3]! + y * width, true);
    run(texels, vertices, meshes, 0, false);
    run(texels + vertices, count - texels - vertices, ground, 0, false);
    points.forEach((own, b) => {
      const out = lights.vertices[b]!;
      for (let v = 0, o = 0; v < own.length; v++, o += 4) { const p = own[v]! * 4; if (p < 0) continue; out[o] = meshes[p]!; out[o + 1] = meshes[p + 1]!; out[o + 2] = meshes[p + 2]!; out[o + 3] = meshes[p + 3]!; }
    });
  };
}
