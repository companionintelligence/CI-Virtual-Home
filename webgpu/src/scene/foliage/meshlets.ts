import type { Vec3 } from '../geometry/MeshBuilder';

/**
 * Plants are drawn from one shared pool of quads. Every model is a run of fixed-size clusters, so all plants of a home go to the GPU as
 * one instanced draw whose instances are (cluster, plant) pairs; the vertex shader reads the rest from textures.
 */
export const CLUSTER_QUADS = 32, CLUSTER_VERTICES = CLUSTER_QUADS * 4;
const CLUSTER_WORDS = CLUSTER_VERTICES * 4;
/** Vertices are stored in 16-bit steps of a cube this many metres wide, whose lowest corner is `SPACE_MIN`. */
export const SPACE = 16, SPACE_MIN: Vec3 = [-8, -2, -8];
/** Metres of wind a vertex can store. */
export const SWAY_MAX = 0.2;
export const TEXELS_WIDE = 2048;

/** What colors a vertex: itself, the plant's leaf color or its bloom color. `SKIN` has the leaf color on a solid body, a cactus or the inside of a clipped hedge, and on cards. */
export type Role = 0 | 1 | 2 | 3;
export const FIXED = 0, LEAF = 1, BLOOM = 2, SKIN = 3;
/** Surface of a `FIXED` vertex, stored where leaves keep how much light they let through. */
export const BARK = { plain: 0, fissured: 1, banded: 2, ringed: 3 } as const;
export type Bark = keyof typeof BARK;
/** Surface of a `SKIN` vertex, stored in the same place: smooth, or a picture of dense small leaves. */
export const SKINS = { smooth: 0, leafy: 1 } as const;
export type Skin = keyof typeof SKINS;
/** From this value on, the same place names the picture that a card shows, see `PICTURES`: which one of `BANK`. The two upper bits of the gloss tell of which, and the lower one whether it is glossy. */
export const CARD = 2, BANK = 6;
/** A card is glossy from this much gloss on, and either shines this much or that. */
const GLOSSY = 0.6;
export const SHEENS = [0.33, 0.8] as const;
/** Metres across the picture of leaves, and how many of them `u` (0 to 1) and `v` span. */
export const LEAFY_TILE = 0.5, LEAFY_U = 4, LEAFY_V = 8;

const byte = (v: number): number => (v <= 0 ? 0 : v >= 1 ? 255 : Math.round(v * 255)), steps = (v: number, n: number): number => (v <= 0 ? 0 : v >= 1 ? n : Math.round(v * n));

/** The lowest byte of a vertex's last word. */
export const lastWord = (role: Role, gloss: number, through: number): number => role | steps(gloss, 7) << 2 | steps(through, 7) << 5;

/** The same byte for a card. */
export const cardWord = (picture: number, gloss: number): number => SKIN | (gloss < GLOSSY ? 0 : 1) << 2 | Math.floor(picture / BANK) << 3 | CARD + picture % BANK << 5;

/** Collects quads in the packed form the shader reads: four 32-bit words a vertex. */
export class QuadMesh {
  private words = new Uint32Array(4096);
  private used = 0;

  /** First cluster whose quads show pictures, and so have holes. */
  private pictured: number | null = null;

  get quads(): number { return this.used / 16; }

  /** Linear color; leaf and bloom vertices hold a factor from 0 to 4 on the plant's own color instead. `u` runs -1 to 1, `v` 0 to 1; along bark, `v` counts in 16 m. */
  vertex(x: number, y: number, z: number, nx: number, ny: number, nz: number, r: number, g: number, b: number, role: Role, sway: number, shade: number, gloss: number, through: number, u: number, v: number): void {
    if (this.used + 4 > this.words.length) { const grown = new Uint32Array(this.words.length * 2); grown.set(this.words); this.words = grown; }
    const k = 65535 / SPACE, w = this.words, o = this.used, span = role === FIXED ? 1 : 4;
    const px = Math.min(65535, Math.max(0, Math.round((x - SPACE_MIN[0]) * k))), py = Math.min(65535, Math.max(0, Math.round((y - SPACE_MIN[1]) * k))), pz = Math.min(65535, Math.max(0, Math.round((z - SPACE_MIN[2]) * k)));
    // Octahedral normal, folded over the diagonal for the lower half.
    const l = Math.abs(nx) + Math.abs(ny) + Math.abs(nz) || 1, ax = nx / l, az = nz / l, low = ny < 0, ox = low ? (1 - Math.abs(az)) * (ax < 0 ? -1 : 1) : ax, oz = low ? (1 - Math.abs(ax)) * (az < 0 ? -1 : 1) : az;
    w[o] = px | py << 16;
    w[o + 1] = pz | byte(ox * 0.5 + 0.5) << 16 | byte(oz * 0.5 + 0.5) << 24;
    w[o + 2] = byte(Math.sqrt(Math.max(0, r) / span)) | byte(Math.sqrt(Math.max(0, g) / span)) << 8 | byte(Math.sqrt(Math.max(0, b) / span)) << 16 | byte(sway / SWAY_MAX) << 24;
    w[o + 3] = lastWord(role, gloss, through) | byte(shade) << 8 | byte(u * 0.5 + 0.5) << 16 | byte(v) << 24;
    this.used += 4;
  }

  /** Takes quads that are packed already. */
  add(words: Uint32Array): void {
    if (this.used + words.length > this.words.length) { const grown = new Uint32Array(this.words.length + words.length); grown.set(this.words); this.words = grown; }
    this.words.set(words, this.used);
    this.used += words.length;
  }

  /** From here on quads may show pictures. What came before is filled up to whole clusters. */
  startCards(): void {
    this.pictured = Math.ceil(this.used / CLUSTER_WORDS);
    this.add(new Uint32Array(this.pictured * CLUSTER_WORDS - this.used));
  }

  /** The quads as whole clusters, none more than `most` metres from the stem. */
  finish(most = Infinity): Clusters {
    const clusters = Math.ceil(this.used / CLUSTER_WORDS), words = new Uint32Array(clusters * CLUSTER_WORDS);
    words.set(this.words.subarray(0, this.used));
    keepWithin(words, most);
    return { words, clusters, cards: clusters - (this.pictured ?? clusters), quads: this.quads, spheres: spheresOf(words) };
  }
}

/** Quads, filled up with empty ones to whole clusters, of which the last `cards` hold pictures. */
export interface Clusters { words: Uint32Array<ArrayBuffer>; clusters: number; cards: number; quads: number; /** Middle and radius of each cluster. */ spheres: Float32Array }
function spheresOf(words: Uint32Array): Float32Array {
  const k = SPACE / 65535, out = new Float32Array(words.length / CLUSTER_WORDS * 4), low = [0, 0, 0], high = [0, 0, 0];
  for (let c = 0; c * CLUSTER_WORDS < words.length; c++) {
    const from = c * CLUSTER_WORDS, each = (visit: (x: number, y: number, z: number) => void): void => { for (let i = from; i < from + CLUSTER_WORDS; i += 4) { const a = words[i]!; if (a !== 0) visit(a & 65535, a >>> 16, words[i + 1]! & 65535); } };
    low.fill(65535); high.fill(0);
    each((x, y, z) => { if (x < low[0]!) low[0] = x; if (y < low[1]!) low[1] = y; if (z < low[2]!) low[2] = z; if (x > high[0]!) high[0] = x; if (y > high[1]!) high[1] = y; if (z > high[2]!) high[2] = z; });
    const mx = (low[0]! + high[0]!) / 2, my = (low[1]! + high[1]!) / 2, mz = (low[2]! + high[2]!) / 2;
    let far = 0;
    each((x, y, z) => { far = Math.max(far, (x - mx) ** 2 + (y - my) ** 2 + (z - mz) ** 2); });
    out.set([mx * k + SPACE_MIN[0], my * k + SPACE_MIN[1], mz * k + SPACE_MIN[2], Math.sqrt(far) * k], c * 4);
  }
  return out;
}

/** Where the leaves of a level are, in the steps they are stored in: the box around them, and how far they reach from the stem at each height and in each direction. */
export interface Hull { low: readonly number[]; high: readonly number[]; reach: Float32Array }
const BANDS = 16, WAYS = 16, STEM = 32767.5;
/** One of `WAYS` directions, by the diamond that stands in for a circle. */
const wayOf = (x: number, z: number): number => { const ax = Math.abs(x), az = Math.abs(z), t = az > ax ? 2 - ax / az : ax > 0 ? az / ax : 0; return (z < 0 ? (x < 0 ? 0 : 4) : x < 0 ? 12 : 8) + Math.min(3, Math.floor((x < 0 === z < 0 ? t : 2 - t) * 2)); };
export function hullOf(parts: readonly Uint32Array[]): Hull {
  const low = [65535, 65535, 65535], high = [0, 0, 0], own = new Float32Array(BANDS * WAYS), reach = new Float32Array(BANDS * WAYS), put = (k: number, v: number): void => { if (v < low[k]!) low[k] = v; if (v > high[k]!) high[k] = v; };
  for (const words of parts) for (let i = 0; i < words.length; i += 4) { const a = words[i]!; put(0, a & 65535); put(1, a >>> 16); put(2, words[i + 1]! & 65535); }
  const band = BANDS / Math.max(1, high[1]! - low[1]! + 1);
  for (const words of parts) for (let i = 0; i < words.length; i += 4) { const a = words[i]!, x = (a & 65535) - STEM, z = (words[i + 1]! & 65535) - STEM, k = Math.floor(((a >>> 16) - low[1]!) * band) * WAYS + wayOf(x, z), r = x * x + z * z; if (r > own[k]!) own[k] = r; }
  // A leaf is wider than a cell, so each allows what those around it hold.
  for (let b = 0; b < BANDS; b++) for (let w = 0; w < WAYS; w++) { let most = 0; for (let i = Math.max(0, b - 1); i <= Math.min(BANDS - 1, b + 1); i++) for (let j = WAYS - 1; j <= WAYS + 1; j++) most = Math.max(most, own[i * WAYS + (w + j) % WAYS]!); reach[b * WAYS + w] = Math.sqrt(most); }
  return { low, high, reach };
}
/** Moves what reaches out of a hull back to its edge, each leaf as a whole, so that a level whose leaves are few and large ends where the plant does. */
export function fitWithin(parts: readonly Uint32Array[], { low, high, reach }: Hull): void {
  const band = BANDS / Math.max(1, high[1]! - low[1]! + 1), move = [0, 0, 0], most = [0, 0, 0], least = [0, 0, 0], held = (v: number, k: number): number => Math.min(high[k]!, Math.max(low[k]!, Math.round(v + move[k]!)));
  for (const words of parts) for (let from = 0, to = 0; from < words.length; from = to) {
    // A folded or a long leaf is more than one quad, each with a corner of the one before.
    for (to = from + 16; to < words.length && [0, 4, 8, 12].some((k) => words[to]! === words[to - 16 + k]! && (words[to + 1]! & 65535) === (words[to - 15 + k]! & 65535)); to += 16);
    if (words[from] === 0) continue;
    move.fill(0);
    let out = false;
    for (let turn = 0; turn < 2; turn++) {
      let worst = 0, mx = 0, mz = 0;
      most.fill(-Infinity); least.fill(Infinity);
      for (let i = from; i < to; i += 4) { const a = words[i]!, p = [(a & 65535) + move[0]!, (a >>> 16) + move[1]!, (words[i + 1]! & 65535) + move[2]!]; for (let k = 0; k < 3; k++) { most[k] = Math.max(most[k]!, p[k]!); least[k] = Math.min(least[k]!, p[k]!); } }
      for (let k = 0; k < 3; k++) { const under = low[k]! - least[k]!, over = most[k]! - high[k]!; if (under > 0 || over > 0) { out = true; move[k]! += under > 0 && over > 0 ? (under - over) / 2 : Math.max(0, under) - Math.max(0, over); } }
      for (let i = from; i < to; i += 4) {
        const a = words[i]!, x = (a & 65535) + move[0]! - STEM, z = (words[i + 1]! & 65535) + move[2]! - STEM, r = Math.sqrt(x * x + z * z), over = r - reach[Math.min(BANDS - 1, Math.max(0, Math.floor(((a >>> 16) + move[1]! - low[1]!) * band))) * WAYS + wayOf(x, z)]!;
        if (over > worst) { worst = over; mx = -x / r * over; mz = -z / r * over; }
      }
      if (worst > 0) { out = true; move[0]! += mx; move[2]! += mz; }
    }
    if (out) for (let i = from; i < to; i += 4) { const a = words[i]!, b = words[i + 1]!; words[i] = (held(a & 65535, 0) | held(a >>> 16, 1) << 16) >>> 0; words[i + 1] = (b & 0xffff0000 | held(b & 65535, 2)) >>> 0; }
  }
}

/** Moves leaves that reach more than `most` metres from the stem back to that, each as a whole. */
function keepWithin(words: Uint32Array, most: number): void {
  const far = most * 65535 / SPACE;
  for (let i = 0; i < words.length; i += 4) {
    const a = words[i]!, x = (a & 65535) - STEM, z = (words[i + 1]! & 65535) - STEM;
    if (a !== 0 && x * x + z * z > far * far) { fitWithin([words], { low: [0, 0, 0], high: [65535, 65535, 65535], reach: new Float32Array(BANDS * WAYS).fill(far) }); return; }
  }
}

export interface PlantVertex { p: Vec3; n: Vec3; color: Vec3; role: Role; sway: number; shade: number; gloss: number; through: number; u: number; v: number; /** Number of the picture on a card, or -1. */ picture: number }
/** Reads one packed vertex back, for the offline bake and the tests. */
export function readVertex(words: Uint32Array, i: number): PlantVertex {
  const a = words[i * 4]!, b = words[i * 4 + 1]!, c = words[i * 4 + 2]!, d = words[i * 4 + 3]!, k = SPACE / 65535, role = (d & 3) as Role, card = role === SKIN && (d >>> 5 & 7) >= CARD, span = role === FIXED ? 1 : 4;
  const ox = (b >>> 16 & 255) / 127.5 - 1, oz = (b >>> 24) / 127.5 - 1, y = 1 - Math.abs(ox) - Math.abs(oz), t = Math.max(0, -y), x = ox + (ox < 0 ? t : -t), z = oz + (oz < 0 ? t : -t), l = Math.hypot(x, y, z) || 1;
  const channel = (shift: number): number => ((c >>> shift & 255) / 255) ** 2 * span;
  return {
    p: [(a & 65535) * k + SPACE_MIN[0], (a >>> 16) * k + SPACE_MIN[1], (b & 65535) * k + SPACE_MIN[2]], n: [x / l, y / l, z / l], color: [channel(0), channel(8), channel(16)], role, sway: (c >>> 24) / 255 * SWAY_MAX,
    shade: (d >>> 8 & 255) / 255, gloss: card ? SHEENS[d >>> 2 & 1]! : (d >>> 2 & 7) / 7, through: (d >>> 5 & 7) / 7, u: (d >>> 16 & 255) / 127.5 - 1, v: (d >>> 24) / 255, picture: card ? (d >>> 5 & 7) - CARD + (d >>> 3 & 3) * BANK : -1,
  };
}
