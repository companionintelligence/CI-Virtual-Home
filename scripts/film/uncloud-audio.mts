// Original 12-second UnCloud score. All times are picture seconds, including
// the pickups before a cut. A shorter export trims the cue without retiming it.
import { writeFileSync } from 'node:fs';

const rate = 48_000;
const tau = 2 * Math.PI;
const { sin, exp } = Math;
const ease = (x: number) => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);

/** Render locally, with the same sample sequence on every take. */
export function writeSoundtrack(path: string, id: string, seconds: number): void {
  const frames = Math.round(seconds * rate);
  if (!Number.isSafeInteger(frames) || frames < 1 || frames * 4 + 36 > 0xffffffff)
    throw new RangeError('Duration must fit a non-empty PCM WAV');
  const left = new Float32Array(frames), right = new Float32Array(frames);
  let seed = 0x5eed4321;
  function noise() {
    seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5;
    return seed / 0x80000000;
  }

  function voice(at: number, length: number, level: number, pan: number, sample: (t: number) => number) {
    const start = Math.round(at * rate), n = Math.min(frames - start, Math.round(length * rate));
    const l = level * Math.sqrt(1 - pan), r = level * Math.sqrt(1 + pan);
    for (let i = 0; i < n; i++) {
      const t = i / rate, x = sample(t) * ease((length - t) / 0.025);
      left[start + i] += l * x;
      right[start + i] += r * x;
    }
  }

  // Felt hammers, slightly stretched upper partials and two beating strings.
  // The upper harmonics die away first. Keep the bass centred and audible on phones.
  function key(at: number, midi: number, level: number, pan = 0, decay = 0.57) {
    const w = tau * 440 * 2 ** ((midi - 69) / 12);
    const bass = midi < 48;
    brush(at, 0.069, bass ? 950 : 1950, level * 0.22, pan, 0.09);
    voice(at, 5 * decay, level, pan, t => {
      const p = t * w, e = exp(-t / decay);
      const body = 0.64 * sin(p) + 0.36 * sin(p * 1.0021);
      const felt = (bass ? 0.55 : 0.39) * sin(2.001 * p) + 0.21 * sin(3.006 * p);
      const strike = t < 0.8 ? exp(-9 * t) *
        (0.17 * sin(4.014 * p) + 0.12 * sin(5.026 * p) + 0.08 * sin(6.045 * p)) : 0;
      return ease(t / (bass ? 0.024 : 0.009)) * e *
        (body + e * felt + strike);
    });
  }

  // A soft stereo bed blooms through the spaces between the keys.
  function chord(at: number, duration: number, bass: number, notes: number[], gain = 1) {
    key(at, bass, 0.32 * gain, 0, 0.84);
    notes.forEach((midi, i) => {
      const pan = [-0.39, 0.24, -0.17, 0.46][i];
      key(at + 0.017 * (i + 1), midi, gain * (0.15 - 0.014 * i), pan, 0.67);
      const w = tau * 440 * 2 ** ((midi - 69) / 12);
      voice(at, duration + 0.48, 0.062 * gain, -pan, t => {
        const p = w * t + 0.19 * sin(3.4 * t + i);
        return ease(t / 0.52) * ease((duration + 0.48 - t) / 0.82) *
          (sin(p * 0.997) + 0.55 * sin(p * 1.004 + i) + 0.21 * sin(2 * p));
      });
    });
  }

  // A band of brushed noise. Two low-pass stages soften the top, and the
  // slower follower removes rumble. Use a long attack for fabric and water.
  function brush(at: number, length: number, hz: number, level: number, pan: number, attack = 0.18) {
    let a = 0, b = 0, low = 0;
    const k = 1 - exp(-tau * hz / rate);
    voice(at, length, level / Math.sqrt(k), pan, t => {
      a += k * (noise() - a);
      b += k * (a - b);
      low += k * 0.35 * (b - low);
      const x = t / length;
      return (b - low) * ease(x / attack) * ease((1 - x) / (1 - attack));
    });
  }
  function tap(at: number, hz: number, level: number, pan: number) {
    brush(at, 0.048, 3150, level * 0.7, pan, 0.05);
    voice(at, 0.15, level, pan, t => ease(t / 0.002) * exp(-48 * t) *
      (sin(tau * hz * t) + 0.42 * sin(tau * hz * 1.63 * t)));
  }

  // Half-time pulse. Leave the question hanging on E, answer with a leap to A,
  // then resolve to D on the product. Slightly late offbeats keep it human.
  chord(0.03, 2.4, 35, [50, 57, 61, 64], 0.72); // Bm11
  chord(2.5, 2, 43, [54, 57, 59, 62]);         // Gmaj9
  chord(4.5, 1, 40, [50, 55, 59, 66], 0.88);  // Em9
  chord(5.5, 1, 45, [52, 55, 59, 62], 0.86);  // A9sus
  chord(6.5, 2.2, 42, [50, 57, 61, 64], 1.08); // Dmaj9/F#
  chord(9, 2.15, 38, [54, 57, 59, 64], 1.04); // D6/9
  for (const [at, midi, gain] of [
    [0.53, 66, 0.17], [1.29, 64, 0.14],
    [2.54, 66, 0.22], [3.28, 64, 0.16], [3.53, 69, 0.19], [4.29, 71, 0.12],
    [4.8, 67, 0.15], [5.53, 64, 0.17], [6.27, 61, 0.12],
    [6.53, 62, 0.23], [7.28, 66, 0.17], [7.53, 69, 0.16], [8.28, 71, 0.12],
    [9.04, 66, 0.22], [9.79, 64, 0.16], [10.04, 69, 0.18], [10.53, 62, 0.2],
  ]) key(at, midi, gain, (midi - 66) * 0.036);

  for (const at of [2.5, 3.77, 4.5, 5.51, 6.5, 7.76, 9]) {
    voice(at, 0.34, 0.15, 0, t => ease(t / 0.005) * exp(-16 * t) *
      sin(tau * (66 * t + 1.6 * (1 - exp(-42 * t)))));
  }
  for (const at of [3.03, 4.04, 5.02, 6.04, 7.03, 8.04]) {
    brush(at, 0.17, 2800, 0.038, -0.24);
    brush(at + 0.24, 0.09, 4500, 0.019, 0.32);
  }
  for (const at of [2.5, 6.5, 9]) {
    brush(at - 0.47, 0.72, 1000, 0.047, -0.38, 0.65);
    brush(at - 0.36, 0.74, 1600, 0.036, 0.38, 0.54);
  }

  switch (id) {
    case 'aurora': // Remote, relay, two heavy curtains drawing together.
      tap(2.5, 385, 0.16, 0.18);
      tap(2.59, 205, 0.08, -0.22);
      for (const side of [-1, 1]) {
        brush(2.68, 1.86, 540, 0.105, side * 0.64, 0.36);
        brush(3.26, 1.38, 1320, 0.046, side * 0.24, 0.56);
      }
      key(6.59, 45, 0.16, 0, 0.92);
      break;
    case 'mesamariposa': // Count-in and groove dust disappear with the edit.
      tap(0.27, 470, 0.11, -0.17);
      tap(0.77, 470, 0.085, -0.17);
      brush(0, 2.5, 3300, 0.033, 0.16, 0.07);
      for (let i = 0; i < 36; i++) {
        brush(0.07 + i * 0.066 + noise() * 0.029, 0.012, 5100, 0.085, noise() * 0.54);
      }
      tap(2.5, 230, 0.15, 0.12);
      for (const [i, note] of [59, 62, 66, 69].entries()) key(6.57 + i * 0.13, note, 0.135, -0.27 + i * 0.18, 0.38);
      break;
    case 'lakecabin': // Deck camera and the gentle wake behind two swimming swans.
      tap(2.5, 285, 0.13, 0.08);
      tap(2.565, 350, 0.066, 0.1);
      for (const [at, pan] of [[0.14, -0.35], [2.65, 0.38], [4.1, -0.48], [6.4, 0.5], [7.3, -0.27]]) {
        brush(at, 1.51, 760, 0.091, pan, 0.43);
        for (let i = 0; i < 13; i++) brush(at + 0.35 + i * 0.061 + 0.04 * noise(),
          0.13, 1700 + 950 * noise(), 0.042, pan + 0.2 * noise());
      }
      break;
    case 'studio-loft': // Three different paper stocks pulled across the print bed.
      for (const [i, hz] of [2400, 860, 1530].entries()) {
        const at = [2.5, 4.5, 6.5][i];
        tap(at, 165, 0.12, -0.28);
        brush(at, 0.48, hz, 0.11, -0.45, 0.38);
        brush(at + 0.2, 0.38, hz * 1.3, 0.094, 0.45, 0.61);
        tap(at + 0.55, 280, 0.055, 0.22);
      }
      break;
    case 'seraphine': // Receipt shuffle, typing, then a piano octave rings in tune.
      brush(0.25, 0.46, 2150, 0.079, -0.35);
      brush(0.61, 0.28, 3350, 0.07, 0.25);
      for (const [i, at] of [2.5, 2.66, 2.77, 3.05, 3.19, 3.43].entries())
        tap(at, 295 + noise() * 65, 0.12, (i % 2 ? 1 : -1) * 0.18);
      key(6.5, 57, 0.19, -0.18, 1.04);
      key(6.55, 69, 0.14, 0.18, 0.92);
      break;
    default: throw new Error(`Unknown UnCloud home: ${id}`);
  }

  // Diffuse room tail using four unequal delays and an orthogonal feedback mix.
  const lines = [1663, 2029, 2543, 3023].map(n => new Float32Array(n));
  const damp = [0, 0, 0, 0];
  let peak = 0, energy = 0;
  for (let i = 0; i < frames; i++) {
    for (let j = 0; j < 4; j++) {
      const line = lines[j];
      damp[j] += 0.29 * (line[i % line.length] - damp[j]);
    }
    const [a, b, c, d] = damp, l = left[i], r = right[i];
    lines[0][i % lines[0].length] = l + 0.36 * (a + b + c + d);
    lines[1][i % lines[1].length] = r + 0.36 * (a - b + c - d);
    lines[2][i % lines[2].length] = l + 0.36 * (a + b - c - d);
    lines[3][i % lines[3].length] = r + 0.36 * (a - b - c + d);
    const fade = ease(i / (0.015 * rate)) * ease((frames - 1 - i) / (0.41 * rate));
    const x = left[i] = (l + 0.115 * (a + d)) * fade;
    const y = right[i] = (r + 0.115 * (b + c)) * fade;
    peak = Math.max(peak, Math.abs(x), Math.abs(y));
    energy += x * x + y * y;
  }

  // Keep the transients intact and leave headroom for AAC. Ignore any trailing
  // padding when setting the gain. Triangular dither at 16-bit quantisation.
  const rms = Math.sqrt(energy / (2 * Math.min(frames, 12 * rate)));
  const gain = Math.min(0.105 / rms, 0.68 / peak, 1) * 32767;
  const data = frames * 4, wav = Buffer.alloc(44 + data);
  wav.write('RIFF', 0); wav.writeUInt32LE(36 + data, 4); wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(2, 22);
  wav.writeUInt32LE(rate, 24); wav.writeUInt32LE(rate * 4, 28);
  wav.writeUInt16LE(4, 32); wav.writeUInt16LE(16, 34);
  wav.write('data', 36); wav.writeUInt32LE(data, 40);
  for (let i = 1; i < frames - 1; i++) {
    wav.writeInt16LE(Math.round(left[i] * gain + (noise() + noise()) * 0.5), 44 + i * 4);
    wav.writeInt16LE(Math.round(right[i] * gain + (noise() + noise()) * 0.5), 46 + i * 4);
  }
  writeFileSync(path, wav);
}
