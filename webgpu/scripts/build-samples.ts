// Writes the sample models beside samples/garden-studio.json: pnpm build:samples. They show what a home's file may bring along: a stool with pictures packed as KTX2, and a paper
// lantern with paint in its vertices that gives light. Both are drawn here from nothing but numbers.
import './help.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
import { encodeToKTX2 } from 'ktx2-encoder';
import { glb, type Part } from './samples/glb.ts';

type V3 = [number, number, number];
interface Mesh { positions: number[]; normals: number[]; uvs: number[]; colors: number[]; indices: number[] }
const empty = (): Mesh => ({ positions: [], normals: [], uvs: [], colors: [], indices: [] });
const unit = ([x, y, z]: V3): V3 => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };

/** Turns a profile of [radius, height] about an axis from `foot` to `head`. The heights run from 0 to 1 along it. `paint` gives each ring its color. */
function turned(out: Mesh, profile: readonly (readonly [number, number])[], foot: V3, head: V3, around: number, uv: (angle: number, radius: number, along: number) => [number, number], paint: (along: number) => V3 = () => [1, 1, 1]): void {
  const axis = unit([head[0] - foot[0], head[1] - foot[1], head[2] - foot[2]]), long = Math.hypot(head[0] - foot[0], head[1] - foot[1], head[2] - foot[2]), side = unit([axis[1], -axis[0], 0]), other: V3 = [side[1] * axis[2] - side[2] * axis[1], side[2] * axis[0] - side[0] * axis[2], side[0] * axis[1] - side[1] * axis[0]], first = out.positions.length / 3;
  profile.forEach(([r, t], i) => {
    const [r0, t0] = profile[Math.max(0, i - 1)]!, [r1, t1] = profile[Math.min(profile.length - 1, i + 1)]!, [nr, na] = ((l) => [(t1 - t0) * long / l, (r0 - r1) / l] as const)(Math.hypot((t1 - t0) * long, r0 - r1) || 1);
    for (let k = 0; k <= around; k++) {
      const a = k / around * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), out3 = (v: number): V3 => [side[0] * c * v + other[0] * s * v, side[1] * c * v + other[1] * s * v, side[2] * c * v + other[2] * s * v], [x, y, z] = out3(r), [nx, ny, nz] = out3(nr);
      out.positions.push(foot[0] + axis[0] * t * long + x, foot[1] + axis[1] * t * long + y, foot[2] + axis[2] * t * long + z);
      out.normals.push(...unit([nx + axis[0] * na, ny + axis[1] * na, nz + axis[2] * na]));
      out.uvs.push(...uv(a, r, t));
      out.colors.push(...paint(t));
    }
  });
  const wide = around + 1;
  for (let i = 0; i < profile.length - 1; i++) for (let k = 0; k < around; k++) { const a = first + i * wide + k, b = a + wide; out.indices.push(a, b, a + 1, a + 1, b, b + 1); }
}

function ring(out: Mesh, y: number, radius: number, thick: number, around: number, sides: number): void {
  const first = out.positions.length / 3;
  for (let i = 0; i <= around; i++) for (let k = 0; k <= sides; k++) {
    const a = i / around * Math.PI * 2, b = k / sides * Math.PI * 2, r = radius + Math.cos(b) * thick;
    out.positions.push(Math.cos(a) * r, y + Math.sin(b) * thick, Math.sin(a) * r);
    out.normals.push(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b));
    out.uvs.push(i / around, k / sides);
    out.colors.push(1, 1, 1);
  }
  for (let i = 0; i < around; i++) for (let k = 0; k < sides; k++) { const a = first + i * (sides + 1) + k, b = a + sides + 1; out.indices.push(a, a + 1, b, a + 1, b + 1, b); }
}

// ---- pictures ----

const SIDE = 512;
/** Smooth noise that repeats after `nx` and `ny` cells. */
const noise = (seed: number) => {
  const at = (x: number, y: number): number => { let v = Math.imul(x * 374761393 + y * 668265263 + seed * 69069, 1274126177); v = Math.imul(v ^ (v >>> 13), 1103515245); return ((v ^ (v >>> 16)) >>> 0) / 2 ** 32; }, ease = (t: number): number => t * t * (3 - 2 * t);
  return (u: number, v: number, nx: number, ny: number): number => {
    const x = u * nx, y = v * ny, i = Math.floor(x), j = Math.floor(y), s = ease(x - i), t = ease(y - j), p = (a: number, b: number): number => at(((a % nx) + nx) % nx, ((b % ny) + ny) % ny);
    return (p(i, j) * (1 - s) + p(i + 1, j) * s) * (1 - t) + (p(i, j + 1) * (1 - s) + p(i + 1, j + 1) * s) * t;
  };
};
const draw = (color: (u: number, v: number) => V3): Uint8Array => {
  const out = new Uint8Array(SIDE * SIDE * 4);
  for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) out.set([...color((x + 0.5) / SIDE, (y + 0.5) / SIDE).map((c) => Math.round(Math.min(1, Math.max(0, c)) * 255)), 255], (y * SIDE + x) * 4);
  return out;
};
const pack = async (data: Uint8Array, srgb: boolean): Promise<{ bytes: Uint8Array; type: 'image/ktx2' }> => ({
  bytes: await encodeToKTX2(data, { generateMipmap: true, isKTX2File: true, isUASTC: !srgb, qualityLevel: 128, compressionLevel: 4, isPerceptual: srgb, isSetKTX2SRGBTransferFunc: srgb, needSupercompression: false, imageDecoder: async () => ({ width: SIDE, height: SIDE, data }) }), type: 'image/ktx2',
});

/** Cord wound in rings around the middle of the picture: how high it stands, 0 to 1, and how far its strands have turned. */
const PITCH = 1 / 45;
const cord = (u: number, v: number): { high: number; strand: number } => {
  const x = u - 0.5, y = v - 0.5, r = Math.hypot(x, y), turn = Math.floor(r / PITCH), across = (r / PITCH) % 1 - 0.5, around = Math.atan2(y, x) * Math.max(6, Math.round((turn + 0.5) * 4.2)) / (Math.PI * 2) + turn * 0.382, strand = Math.abs((((around + across * 0.9) % 1) + 1) % 1 - 0.5) * 2;
  return { high: Math.sqrt(Math.max(0, 1 - (across * 2) ** 2)) * (0.86 + 0.14 * strand), strand };
};

const grain = noise(3), wool = noise(8);
const wood = draw((u, v) => { const wave = grain(u, v, 5, 2) * 0.7, line = grain(u + wave * 0.08, v, 48, 3) * 0.6 + grain(u, v, 160, 10) * 0.4, k = 0.8 + 0.3 * line; return [0.74 * k, 0.56 * k, 0.37 * k]; });
const seat = draw((u, v) => { const { high, strand } = cord(u, v), k = (0.7 + 0.3 * high) * (0.9 + 0.1 * strand) * (0.95 + 0.1 * wool(u, v, 90, 90)); return [0.93 * k, 0.86 * k, 0.72 * k]; });
const bumps = draw((u, v) => { const e = 1 / SIDE, slope = (a: number, b: number): number => (cord(u - a, v - b).high - cord(u + a, v + b).high) * 1.1, [x, y, z] = unit([slope(e, 0), -slope(0, e), 1]); return [x / 2 + 0.5, y / 2 + 0.5, z / 2 + 0.5]; });

// ---- a stool of ash with a seat of cord and a foot ring of brass ----

const legs = empty(), pad = empty(), brass = empty(), TOP = 0.46, HIGH = 0.425;
const leg: [number, number][] = [[0, 0], [0.0095, 0.0005], [0.0115, 0.006], [0.0125, 0.05], [0.0165, 0.32], [0.0178, 0.42], [0.0178, 0.5], [0.0165, 0.62], [0.013, 0.94], [0.0125, 1], [0, 1.0005]];
for (let i = 0; i < 3; i++) { const a = Math.PI / 2 + i * Math.PI * 2 / 3, out = (r: number, y: number): V3 => [Math.cos(a) * r, y, Math.sin(a) * r]; turned(legs, leg, out(0.185, 0), out(0.118, HIGH), 20, (angle, _r, along) => [angle / (Math.PI * 2) * 0.22 + i * 0.3, along * 1.1]); }
const rim: [number, number][] = [[0, 0], [0.165, 0], [0.18, 0.12], [0.187, 0.4], [0.1855, 0.7], [0.177, 0.92], [0.166, 1], [0.13, 1.015], [0.06, 0.99], [0, 0.98]];
turned(pad, rim, [0, TOP - 0.042, 0], [0, TOP, 0], 72, (angle, r) => [0.5 + Math.cos(angle) * r / 0.4, 0.5 + Math.sin(angle) * r / 0.4]);
ring(brass, 0.15, 0.1625, 0.0055, 72, 10);

// ---- a lantern of paper on a wooden foot ----

const paper = empty(), foot = empty(), RIBS = 11, belly: [number, number][] = [], shade: V3[] = [];
for (let i = 0; i <= RIBS * 4; i++) { const t = i / (RIBS * 4), between = (i % 4) / 4, sag = between === 0 ? 0 : Math.sin(between * Math.PI) * 0.0035; belly.push([0.052 + Math.sin(Math.acos(1 - 2 * (0.04 + t * 0.92))) * 0.092 - sag, t]); shade.push(between === 0 ? [0.62, 0.55, 0.46] : [1, 0.97, 0.92]); }
turned(paper, belly, [0, 0.05, 0], [0, 0.35, 0], 40, (angle, _r, along) => [angle / (Math.PI * 2), along], (along) => shade[Math.round(along * RIBS * 4)]!);
turned(foot, [[0, 0], [0.066, 0], [0.071, 0.1], [0.071, 0.75], [0.066, 0.95], [0.06, 1], [0, 1]], [0, 0, 0], [0, 0.05, 0], 40, (angle, r) => [0.5 + Math.cos(angle) * r * 3, 0.5 + Math.sin(angle) * r * 3]);
turned(foot, [[0.052, 0], [0.06, 0.1], [0.06, 0.9], [0.052, 1], [0.045, 0.9], [0.045, 0.1], [0.052, 0]], [0, 0.345, 0], [0, 0.36, 0], 40, (angle, r) => [0.5 + Math.cos(angle) * r * 3, 0.5 + Math.sin(angle) * r * 3]);

const part = (name: string, material: number, { positions, normals, uvs, colors, indices }: Mesh, painted = false): Part => ({ name, material, positions, normals, uvs, indices, ...(painted && { colors }) });
const folder = new URL('../samples/', import.meta.url), plain = (name: string, color: V3, roughness: number, metallic = 0): Record<string, unknown> => ({ name, pbrMetallicRoughness: { baseColorFactor: [...color, 1], roughnessFactor: roughness, metallicFactor: metallic } });
mkdirSync(folder, { recursive: true });
const files: Record<string, Uint8Array> = {
  'stool.glb': glb([part('legs', 0, legs), part('seat', 1, pad), part('ring', 2, brass)], [
    { name: 'ash', pbrMetallicRoughness: { baseColorTexture: { index: 0 }, roughnessFactor: 0.52, metallicFactor: 0 } },
    { name: 'cord', pbrMetallicRoughness: { baseColorTexture: { index: 1 }, roughnessFactor: 0.9, metallicFactor: 0 }, normalTexture: { index: 2 } },
    plain('brass', [0.78, 0.57, 0.27], 0.28, 1),
  ], await Promise.all([pack(wood, true), pack(seat, true), pack(bumps, false)])),
  'lantern.glb': glb([part('paper', 0, paper, true), part('foot', 1, foot)], [
    { ...plain('paper', [0.62, 0.57, 0.48], 0.95), emissiveFactor: [1, 0.5, 0.2], extensions: { KHR_materials_emissive_strength: { emissiveStrength: 1 } }, doubleSided: true },
    plain('oak', [0.42, 0.27, 0.15], 0.6),
  ]),
};
for (const [name, bytes] of Object.entries(files)) { writeFileSync(new URL(name, folder), bytes); console.log(`${name} ${(bytes.length / 1000).toFixed(0)} kB`); }
