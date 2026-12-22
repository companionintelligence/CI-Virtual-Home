// Six bars at 120 BPM, phrased in 5 + 8 + 5 + 6 beats to follow the picture.
// Original synthesis only. No samples, runtime audio tools or ambient randomness.
import { writeFileSync } from 'node:fs';

const rate = 48_000, frames = 12 * rate, tau = Math.PI * 2;
const { sin, exp, sqrt } = Math;
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
const ramp = (x: number) => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const scale = [0, 2, 4, 5, 7, 9, 11];
const homes = ['aurora', 'lakecabin', 'mesamariposa', 'studio-loft', 'seraphine'];
const kinds = ['music', 'photo', 'schedule', 'search', 'tasks', 'edit',
  'chart', 'message', 'file', 'toggle', 'design', 'money'];

// Each line is a five-beat question. Pairs are eighth-note position and scale
// degree above the tonic. The reprise answers the question in the upper voice.
const hooks = [
  [[0, 2], [1, 4], [3, 8], [5, 7], [6, 4], [9, 5]],
  [[0, 7], [2, 5], [3, 4], [5, 2], [7, 1], [8, 4]],
  [[0, 4], [1, 5], [2, 7], [4, 9], [7, 8], [8, 5]],
  [[0, 2], [2, 1], [3, 2], [4, 4], [6, 7], [9, 8]],
  [[0, 5], [1, 7], [3, 5], [4, 4], [5, 2], [8, 4]],
  [[0, 4], [2, 2], [3, 4], [5, 5], [7, 9], [9, 8]],
  [[0, 7], [1, 8], [2, 9], [5, 4], [6, 2], [8, 1]],
  [[0, 2], [1, 1], [3, 4], [6, 5], [7, 4], [9, 7]],
  [[0, 5], [2, 9], [4, 8], [5, 7], [6, 5], [8, 2]],
  [[0, 4], [1, 7], [3, 8], [4, 4], [7, 5], [8, 7]],
];
// Bass degree followed by close voices. The lowest notes stay out of the lead.
const harmony = [
  [0, -5, -3, -2, 1],  // I 6/9
  [1, -4, -2, 0, 2],   // ii 9
  [2, -3, -1, 1, 4],   // iii 7
  [3, -2, 0, 2, 4],    // IV maj9
  [4, -4, -2, 0, 1],   // V 9sus
  [5, -3, 0, 1, 2],    // vi 9
];
const changes = [
  [0, 3, 5, 4], [3, 2, 1, 4], [5, 1, 3, 4], [0, 5, 3, 4], [3, 0, 1, 4],
  [5, 3, 1, 4], [0, 1, 2, 4], [0, 3, 2, 4], [5, 2, 3, 4], [3, 5, 1, 4],
];

// BS.1770 K weighting at 48 kHz, then overlapping 400 ms windows with the
// absolute and relative gates. Measure both channels after bus processing.
function loudness(left: Float32Array, right: Float32Array) {
  const step = rate / 10, blocks = new Float64Array(frames / step);
  for (const channel of [left, right]) {
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0, z1 = 0, z2 = 0;
    for (let b = 0; b < blocks.length; b++) {
      let sum = 0;
      for (let i = b * step; i < (b + 1) * step; i++) {
        const x = channel[i];
        const y = 1.53512486 * x - 2.69169619 * x1 + 1.19839281 * x2 + 1.69065929 * y1 - .73248077 * y2;
        const z = y - 2 * y1 + y2 + 1.990047455 * z1 - .99007225 * z2;
        x2 = x1; x1 = x; y2 = y1; y1 = y; z2 = z1; z1 = z;
        sum += z * z;
      }
      blocks[b] += sum / (4 * step);
    }
  }
  const windows: number[] = [];
  for (let i = 3; i < blocks.length; i++)
    windows.push(blocks[i] + blocks[i - 1] + blocks[i - 2] + blocks[i - 3]);
  const mean = (floor: number) => {
    const active = windows.filter(x => x > floor);
    return active.reduce((s, x) => s + x, 0) / active.length;
  };
  const absolute = 10 ** ((-70 + .691) / 10);
  return -.691 + 10 * Math.log10(mean(Math.max(absolute, mean(absolute) / 10)));
}

function master(path: string, l: Float32Array, r: Float32Array) {
  let gain = 10 ** ((-18 - loudness(l, r)) / 20);
  const left = new Float32Array(frames), right = new Float32Array(frames);
  // Unity through the body of the mix, smooth knee on transients, -2 dBFS ceiling.
  const limit = (x: number) => Math.abs(x) < .56 ? x :
    Math.sign(x) * (.56 + .23 * Math.tanh((Math.abs(x) - .56) / .23));
  for (let pass = 0; pass < 3; pass++) {
    for (let i = 0; i < frames; i++) {
      left[i] = limit(l[i] * gain);
      right[i] = limit(r[i] * gain);
    }
    const error = -18 - loudness(left, right);
    if (Math.abs(error) < .03) break;
    gain *= 10 ** (error / 20);
  }
  const wav = Buffer.alloc(44 + frames * 4);
  wav.write('RIFF', 0); wav.writeUInt32LE(wav.length - 8, 4);
  wav.write('WAVEfmt ', 8); wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20); wav.writeUInt16LE(2, 22);
  wav.writeUInt32LE(rate, 24); wav.writeUInt32LE(rate * 4, 28);
  wav.writeUInt16LE(4, 32); wav.writeUInt16LE(16, 34);
  wav.write('data', 36); wav.writeUInt32LE(frames * 4, 40);
  for (let i = 0; i < frames; i++) {
    wav.writeInt16LE(Math.round(left[i] * 32767), 44 + 4 * i);
    wav.writeInt16LE(Math.round(right[i] * 32767), 46 + 4 * i);
  }
  writeFileSync(path, wav);
}

export function writeScore(path: string, home: string, index: number, kind: string): void {
  const h = homes.indexOf(home), k = kinds.indexOf(kind), take = index - 1;
  if (h < 0 || k < 0 || !Number.isInteger(index) || index < 1 || index > hooks.length)
    throw new RangeError(`Unknown Uncloud cue: ${home} / ${index} / ${kind}`);

  let seed = Math.imul(1 + (h * 10 + take) * kinds.length + k, 0x9e3779b1);
  function noise() {
    seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5;
    return seed / 0x80000000;
  }
  const l = new Float32Array(frames), r = new Float32Array(frames);
  // A separate dry bus keeps the transients close and the low end mono.
  const dryL = new Float32Array(frames), dryR = new Float32Array(frames);
  function play(at: number, length: number, gain: number, pan: number, sample: (t: number) => number, dry = false) {
    const start = Math.round(at * rate), n = Math.min(Math.round(length * rate), frames - start);
    const a = dry ? dryL : l, b = dry ? dryR : r;
    const gl = gain * sqrt(1 - pan), gr = gain * sqrt(1 + pan);
    const release = 1 / Math.min(.035 * rate, n * .25);
    for (let i = 0; i < n; i++) {
      const x = sample(i / rate) * ramp((n - i - 1) * release);
      a[start + i] += gl * x; b[start + i] += gr * x;
    }
  }
  const tonic = 60 + ([2, 5, 9, 0, 7][h] + [0, 3, 7, 2, 5, 9, 4, 10, 1, 8][take]) % 12;
  const note = (degree: number) => tonic + 12 * Math.floor(degree / 7) + scale[(degree % 7 + 7) % 7];
  const swing = [.007, .016, .021, .012, .027][h];
  const off = (eighth: number) => eighth * .25 + (eighth % 2 ? swing : 0);

  // The same contour wears a different instrument in each room. A fast
  // modulator decay lets the attack sparkle without masking the next note.
  function lead(at: number, degree: number, level: number, pan: number, length = .6) {
    const w = tau * hz(note(degree)), attack = [.009, .002, .004, .006, .005][h];
    const decay = [1.9, 3.3, 2.7, 2.3, 2.1][h] / length;
    play(at, length, level, pan, t => {
      const env = ramp(t / attack) * exp(-decay * t);
      const p = w * t + .08 * sin(31 * t) * ramp(t * 4);
      switch (h) {
        case 0: return env * (.58 * sin(p + .74 * exp(-7 * t) * sin(2 * p)) + .42 * sin(p * 1.004) + .16 * sin(2 * p));
        case 1: return env * (sin(p) + exp(-13 * t) * (.5 * sin(3.99 * p) + .19 * sin(6.03 * p)));
        case 2: return env * (.82 * sin(p + .9 * exp(-12 * t) * sin(p)) + .36 * sin(2 * p) + .13 * sin(3.01 * p));
        case 3: return env * (.7 * sin(p + 1.3 * exp(-9 * t) * sin(2 * p)) + .32 * sin(1.006 * p) + .22 * sin(2 * p));
        default: return env * (.65 * sin(p) + .35 * sin(.997 * p) + .32 * sin(2.002 * p) + .24 * exp(-9 * t) * sin(4.018 * p));
      }
    });
  }
  function bass(at: number, midi: number, length: number, gain: number) {
    const w = tau * hz(midi);
    play(at, length, gain, 0, t => {
      const p = w * t + .23 * (1 - exp(-42 * t));
      return ramp(t / .01) * exp(-2 * t) * ramp((length - t) / .075) *
        (sin(p) + .46 * sin(2 * p) + .2 * exp(-6 * t) * sin(3 * p));
    }, true);
  }
  function air(at: number, length: number, cutoff: number, gain: number, pan: number, rise = .06) {
    const a = 1 - exp(-tau * cutoff / rate);
    let lo = 0, mid = 0, hi = 0;
    play(at, length, gain / sqrt(a), pan, t => {
      lo += a * (noise() - lo);
      mid += a * (lo - mid);
      hi += .4 * a * (mid - hi);
      const x = t / length;
      return (mid - hi) * ramp(x / rise) * ramp((1 - x) / (1 - rise));
    }, true);
  }
  function glide(at: number, from: number, to: number, duration: number, gain: number, pan: number) {
    const speed = 6 / duration;
    play(at, duration, gain, pan, t => {
      const p = tau * (to * t + (from - to) * (1 - exp(-speed * t)) / speed);
      return ramp(t / .002) * exp(-.65 * speed * t) * (sin(p) + .2 * sin(2 * p));
    }, true);
  }
  function click(at: number, pitch: number, pan: number, level = .16) {
    glide(at, pitch * 1.65, pitch, .074, level, pan);
    air(at, .038, pitch * 5, level * 1.18, pan);
  }

  // Syncopated electric keys over a held, gently detuned chord. Move bass
  // roots into the 49–93 Hz range and answer longer holds with an octave.
  const progression = changes[take];
  const chords = [progression[0], progression[1], progression[2], progression[3], 0, 3, 4, 0];
  const cuts = [0, 2.5, 3.5, 5, 6.5, 7.5, 8.5, 9, 11.9];
  chords.forEach((id, j) => {
    const at = cuts[j], len = cuts[j + 1] - at;
    const [root, ...upper] = harmony[id];
    const bottom = 31 + (note(root) - 31) % 12;
    const end = j === chords.length - 1;
    bass(at + .023, bottom, Math.min(len - .05, end ? 1.72 : .69), .31);
    if (len >= 1 && !end) bass(at + len - .248, bottom + 12, .217, .155);
    if (j === 0) bass(1.26, bottom + 7, .46, .18);
    upper.forEach((d, i) => {
      const w = tau * hz(note(d)), pan = [-.53, .31, -.21, .59][i];
      const sustain = len + .19;
      play(at, sustain, end ? .062 : .047, pan, t => {
        const p = w * t;
        return ramp(t / .15) * ramp((sustain - t) / (end ? 1.46 : .36)) *
          (sin(.998 * p) + .49 * sin(1.003 * p + i) + .19 * sin(2 * p));
      });
      for (const delay of len >= 1.5 && !end ? [0, .75 + swing] : [0]) {
        const ring = end ? 1.94 : Math.min(.71, len - delay + .05);
        play(at + delay + i * .009, ring, (delay ? .062 : .097) * (1 - .08 * i), -pan, t => {
          const p = w * t;
          return ramp(t / .006) * exp(-3.2 * t / ring) *
            (sin(p + .86 * exp(-9 * t) * sin(2 * p)) + .27 * sin(2 * p));
        });
      }
    });
  });

  // Call, space for the object, then a bright answering phrase.
  const phrase = hooks[take];
  for (const [i, [pos, degree]] of phrase.entries()) {
    const span = (phrase[i + 1]?.[0] ?? 10) - pos;
    lead(.014 + off(pos), degree, i === 0 ? .26 : .194 + noise() * .024,
      .19 * sin(i * 2.2), Math.min(.91, .28 + .23 * span));
    const answer = i === 0 ? 7 : i === 5 ? 8 : degree;
    lead(6.517 + off(pos), answer, .214 + noise() * .02, -.18 * sin(i * 2.2), .37 + .15 * span);
  }
  for (const [j, pos] of [1, 3, 5, 7, 9, 11, 12, 14].entries()) {
    const bar = pos < 4 ? 1 : pos < 10 ? 2 : 3;
    const chord = harmony[chords[bar]];
    const d = chord[1 + (take + j + h) % 4];
    lead(2.5 + off(pos), d < 0 ? d + 7 : d, j % 2 ? .105 : .133, .26 * sin(j * 2), .38);
  }
  // The same three-note Core signature in the key and colour of each film.
  for (const [i, d] of [2, 4, 7].entries()) {
    const at = [9.04, 9.415, 9.79][i];
    lead(at, d, .223, (i - 1) * .18, i === 2 ? 1.62 : .62);
    glide(at, hz(note(d)) * .97, hz(note(d)), .31, .077, .12 - i * .12);
  }
  lead(10.526, 0, .153, -.09, 1.37);

  // Interrupted backbeat, wood rim and two slightly offset handclaps.
  const pickup = [1.25, 1.5, 1.75, 1.375, 1.5][h];
  const kicks = [0, pickup, 2.5, 3.5, take % 2 ? 4.125 : 4.25, 4.5, 5.75, 6.5, 7.5, 8.25, 9, 10.5];
  for (const at of kicks) {
    glide(at, 164, 53, .345, at === 9 ? .44 : .36, 0);
    air(at, .026, 2500, .112, 0);
  }
  for (const at of [.5, 1.5, 3, 4, 5, 6, 7, 8, 9.5]) {
    const strength = at < 2 || at > 9 ? .63 : 1;
    glide(at, 328, 188, .125, .148 * strength, -.08);
    for (const [j, delay] of [0, .012, .024].entries())
      air(at + delay, j === 2 ? .139 : .026, 3550 + j * 390, strength * .164, (j - 1) * .31);
  }
  for (let i = 0; i < 40; i++) {
    const at = off(i);
    if (i % 2 === 0 && (at < 2.5 || (i + take) % 4 === 0)) continue;
    const gain = (.076 + .011 * noise()) * (i % 2 ? 1 : .54);
    air(at, i % 8 === 7 ? .153 : .062, 10700, gain, i % 4 === 1 ? -.44 : .36);
    if ((i + take + h) % 7 === 0) air(at + .113, .053, 8700, gain * .53, -.24);
  }
  for (const at of [2.5, 6.5, 9]) {
    air(at - .395, .438, 1270, .123, -.43, .88);
    air(at - .255, .45, 3620, .087, .44, .57);
    air(at, .56, 6800, .068, .18);
  }

  // The three physical gestures line up with entry, progress and completion.
  // Pitched effects follow the chord under the gesture, never an arbitrary key.
  for (const [i, at] of [2.5, 3.5, 5].entries()) {
    const pan = [-.24, .18, .04][i];
    const chord = harmony[chords[i + 1]];
    const f = hz(note(chord[i + 1] + 7));
    const pop = (delay: number, pitch: number, level = .15) =>
      glide(at + delay, pitch * .58, pitch, .19, level, pan);
    switch (kind) {
      case 'music': // Pick hitting a string, then a muted strum.
        for (let j = 0; j < 4; j++) {
          air(at + .026 * j, .033, 4900, .093, pan);
          lead(at + .026 * j, chord[j + 1] + 7, .139, pan + .08 * j, .39);
        }
        break;
      case 'photo': // Shutter blades and spring return.
        click(at, 416, pan, .216);
        air(at + .015, .073, 4150, .255, pan);
        click(at + .086, 810, -pan, .15);
        if (i === 2) pop(.18, f * 2, .09);
        break;
      case 'schedule': // Clock escapement and a two-note reminder.
        for (let j = 0; j < 4; j++) click(at + j * .125, j % 2 ? 820 : 1250, j % 2 ? .23 : -.23, j ? .074 : .15);
        if (i === 2) { pop(.55, f); pop(.72, f * 1.5); }
        break;
      case 'search': // Uneven keyboard strokes, then a return key.
        for (const [j, delay] of (i < 2 ? [0, .092, .218, .284] : [0, .154]).entries())
          click(at + delay, i === 2 ? 270 : 540 + 150 * noise(), (j - 1.5) * .17, .172);
        if (i === 2) glide(at + .23, f / 2, f, .29, .145, pan);
        break;
      case 'tasks': // Pencil stroke and a rising check.
        air(at, .078, 2860, .172, -.24);
        air(at + .074, .147, 4700, .152, .28);
        pop(.063, f); pop(.157, 1.5 * f, .093);
        break;
      case 'edit': // Tape scrub into a scissor closure.
        glide(at - .123, 140, 686, .175, .108, -pan);
        air(at - .079, .136, 4950, .197, pan, .56);
        click(at, 1180, pan, .135); click(at + .043, 328, pan);
        break;
      case 'chart': // Tuned bars accumulate from left to right.
        for (let j = 0; j <= i + 1; j++)
          glide(at + j * .106, f * .7, hz(note(chord[j + 1] + 7)), .24, .137, -.38 + .24 * j);
        break;
      case 'message': // Incoming bubble pair and outgoing sweep.
        if (i < 2) { pop(0, f * .75, .166); pop(.118, f, .144); }
        else { glide(at, f / 3, f * 1.5, .35, .17, .29); air(at, .29, 2150, .134, -.19, .34); }
        break;
      case 'file': // Folder flap, page shuffle, latch.
        click(at, 239, pan);
        air(at, .27, 1410, .214, -.48, .34);
        air(at + .101, .23, 3240, .154, .47, .44);
        click(at + .288, 389, -pan, .116);
        break;
      case 'toggle': // Mechanical relay with a polarity change.
        click(at, i === 1 ? 326 : 675, pan, .201);
        click(at + .046, 221, -pan, .165);
        glide(at + .08, i === 1 ? f * 2 : f / 2, f, .196, .097, pan);
        break;
      case 'design': // Brush over textured paper, alternating direction.
        for (let j = 0; j < 9; j++) {
          const x = j / 8;
          air(at + .037 * j, .118, 1300 + 2100 * x + noise() * 420, .104, (i === 1 ? -1 : 1) * (x - .5), .23);
        }
        click(at + .341, 724, pan, .124);
        break;
      case 'money': // Inharmonic brass coin, with a shorter second bounce.
        for (const [j, delay] of [0, .16, .254].entries()) {
          click(at + delay, 915, pan, .122 / (j + 1));
          play(at + delay, .37, .125 / (j + 1), pan, t => {
            const p = tau * 2 * f * t;
            return ramp(t / .001) * exp(-14 * t) * (sin(p) + .44 * sin(2.39 * p) + .27 * sin(3.62 * p));
          });
        }
        break;
    }
  }
  // A little lift at the payoff, then a stereo tail behind the Core signature.
  for (const [i, d] of [0, 2, 4].entries()) {
    const f = hz(note(d + 7));
    glide(6.5 + .069 * i, f * .92, f, .39, .116 - i * .019, (i - 1) * .28);
  }
  let echoL = 0, echoR = 0;
  for (let i = 0; i < frames; i++) {
    const tail = ramp((frames - 1 - i) / (rate * .59));
    echoL += .29 * ((i >= 18000 ? r[i - 18000] : 0) - echoL);
    echoR += .29 * ((i >= 12000 ? l[i - 12000] : 0) - echoR);
    l[i] = (l[i] + .182 * echoL + dryL[i]) * tail;
    r[i] = (r[i] + .151 * echoR + dryR[i]) * tail;
  }
  master(path, l, r);
}
