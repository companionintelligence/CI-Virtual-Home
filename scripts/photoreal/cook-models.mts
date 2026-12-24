#!/usr/bin/env node
// Cook the photoreal homes' Sculta models into assets/photoreal/models-<home>.ts.
//
//   node --experimental-strip-types scripts/photoreal/cook-models.mts
//
// The sources are assets/models/photoreal-sculta/*.sculta. Sculta (sculta-3d, GPL-3.0-or-later) runs here, offline, as a
// command; nothing of it is shipped. Each part keeps the role its variable names (fabric, wood, metal ...), which is how
// assets/photoreal/models.ts gives it the home's own material. A size is authored, never stretched: SIZES sets W, D, H, N.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '../..'), SRC = path.join(ROOT, 'assets/models/photoreal-sculta'), OUT = path.join(ROOT, 'assets/photoreal');
const SCULTA = 'sculta-3d@0.4.7';
type Cook = [id: string, source: string, params?: Record<string, number>];
const door = (w: number, h: number): Cook => [`door-${Math.round(w * 1000)}x${Math.round(h * 1000)}`, 'door', { W: w, H: h }];
const sofa = (w: number, d: number, n: number): Cook => [`sofa-${Math.round(w * 1000)}`, 'sofa', { W: w, D: d, N: n }];
const HOMES: Record<string, Cook[]> = {
  lakecabin: [sofa(2.1, .95, 3), sofa(1.7, .85, 2), ['pillow', 'pillow'], ['fiddle-leaf', 'fiddle-leaf'], ['armoire', 'armoire'], ['lowboy-dresser', 'lowboy-dresser'], ['tv-stand', 'tv-stand'], ['door-handle', 'door-handle'], door(.7, 2.04), door(.8, 2.04)],
  mesamariposa: [['chesterfield', 'chesterfield'], sofa(2, .85, 3), sofa(1.76, .85, 2), ['pillow', 'pillow'], ['coffee-table', 'coffee-table'], ['lowboy-dresser', 'lowboy-dresser'], ['clawfoot-tub', 'clawfoot-tub'], ['door-handle', 'door-handle'], door(.646, 2.34), door(.7, 2.04), door(.8, 2.04), door(.9, 2.04)],
};

const run = (args: string[]) => new Promise<string>((done, fail) => {
  const p = spawn('npx', ['-y', SCULTA, ...args], { shell: process.platform === 'win32' }); let out = '';
  p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d); p.on('close', code => code ? fail(new Error(out.slice(0, 800))) : done(out));
});

function readGlb(file: string) {
  const b = fs.readFileSync(file), jl = b.readUInt32LE(12), j = JSON.parse(b.toString('utf8', 20, 20 + jl)), bin = b.subarray(28 + jl);
  const at = (i: number) => { const a = j.accessors[i], v = j.bufferViews[a.bufferView], n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type as string]!, s = { 5126: 4, 5125: 4, 5123: 2, 5121: 1 }[a.componentType as number]!, step = v.byteStride || n * s, out: number[] = [];
    for (let k = 0; k < a.count; k++) for (let c = 0; c < n; c++) { const o = (v.byteOffset || 0) + (a.byteOffset || 0) + k * step + c * s; out.push(a.componentType === 5126 ? bin.readFloatLE(o) : a.componentType === 5125 ? bin.readUInt32LE(o) : a.componentType === 5123 ? bin.readUInt16LE(o) : bin[o]); } return out; };
  const parts: { role: string; p: number[]; n: number[]; i: number[] }[] = [];
  const mul = (a: number[], c: number[]) => { const r = Array(16).fill(0); for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) for (let k = 0; k < 4; k++) r[x * 4 + y] += c[x * 4 + k] * a[k * 4 + y]; return r; };
  const local = (o: any) => { if (o.matrix) return o.matrix; const [x, y, z, w] = o.rotation || [0, 0, 0, 1], [a, b2, c] = o.scale || [1, 1, 1], t = o.translation || [0, 0, 0];
    return [(1 - 2 * (y * y + z * z)) * a, 2 * (x * y + z * w) * a, 2 * (x * z - y * w) * a, 0, 2 * (x * y - z * w) * b2, (1 - 2 * (x * x + z * z)) * b2, 2 * (y * z + x * w) * b2, 0, 2 * (x * z + y * w) * c, 2 * (y * z - x * w) * c, (1 - 2 * (x * x + y * y)) * c, 0, ...t, 1]; };
  const walk = (id: number, m: number[], name: string) => { const o = j.nodes[id], w = mul(m, local(o)), nm = o.name || name;
    if (o.mesh !== undefined) for (const pr of j.meshes[o.mesh].primitives) { const p = at(pr.attributes.POSITION), n = at(pr.attributes.NORMAL), q: number[] = [], r: number[] = [];
      for (let k = 0; k < p.length; k += 3) { for (let c = 0; c < 3; c++) q.push(p[k] * w[c] + p[k + 1] * w[4 + c] + p[k + 2] * w[8 + c] + w[12 + c]); const v = [0, 1, 2].map(c => n[k] * w[c] + n[k + 1] * w[4 + c] + n[k + 2] * w[8 + c]), l = Math.hypot(...v) || 1; r.push(...v.map(x => x / l)); }
      parts.push({ role: nm.replace(/^.*\//, ''), p: q, n: r, i: at(pr.indices) }); }
    for (const c of o.children || []) walk(c, w, nm); };
  const I = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  for (const id of j.scenes[j.scene || 0].nodes) walk(id, I, 'part');
  return parts;
}

/** Physical UVs in metres: each face is projected along its dominant axis, and wood is turned so v runs with the grain (the longest side of the board it is on). */
function withUv(part: { role: string; p: number[]; n: number[]; i: number[] }) {
  const { p, n, i } = part, V = p.length / 3, weld = new Map<string, number>(), root = Array.from({ length: V }, (_, k) => k);
  const find = (a: number): number => { while (root[a] !== a) a = root[a] = root[root[a]]; return a; };
  for (let k = 0; k < V; k++) { const key = [0, 1, 2].map(c => Math.round(p[k * 3 + c] * 2e4)).join(), at = weld.get(key); if (at === undefined) weld.set(key, k); else root[find(k)] = find(at); }
  for (let t = 0; t < i.length; t += 3) { root[find(i[t])] = find(i[t + 1]); root[find(i[t + 1])] = find(i[t + 2]); }
  const box = new Map<number, number[]>();
  for (let k = 0; k < V; k++) { const r = find(k), b = box.get(r) || [9, 9, 9, -9, -9, -9]; for (let c = 0; c < 3; c++) { b[c] = Math.min(b[c], p[k * 3 + c]); b[3 + c] = Math.max(b[3 + c], p[k * 3 + c]); } box.set(r, b); }
  const wood = part.role.startsWith('wood') || part.role.startsWith('paint'), ids = new Map<string, number>(), P: number[] = [], N: number[] = [], U: number[] = [], I: number[] = [];
  for (let t = 0; t < i.length; t += 3) {
    const v = [i[t], i[t + 1], i[t + 2]], e = [1, 2].map(k => [0, 1, 2].map(c => p[v[k] * 3 + c] - p[v[0] * 3 + c]));
    const f = [e[0][1] * e[1][2] - e[0][2] * e[1][1], e[0][2] * e[1][0] - e[0][0] * e[1][2], e[0][0] * e[1][1] - e[0][1] * e[1][0]].map(Math.abs); if (f[0] + f[1] + f[2] < 1e-12) continue;
    const ax = f.indexOf(Math.max(...f)), b = box.get(find(v[0]))!, size = [0, 1, 2].map(c => b[3 + c] - b[c]), rest = [0, 1, 2].filter(c => c !== ax);
    let [u, w] = ax === 1 ? [0, 2] : [rest.find(c => c !== 1)!, 1]; if (wood && size[u] > size[w]) [u, w] = [w, u];
    for (const k of v) { const key = `${k}/${u}${w}`; let id = ids.get(key); if (id === undefined) { ids.set(key, id = P.length / 3); P.push(p[k * 3], p[k * 3 + 1], p[k * 3 + 2]); N.push(n[k * 3], n[k * 3 + 1], n[k * 3 + 2]); U.push(p[k * 3 + u], p[k * 3 + w]); } I.push(id); }
  }
  return { P, N, U, I };
}
const b64 = (a: ArrayBufferView) => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64');
function pack(part: { role: string; p: number[]; n: number[]; i: number[] }) {
  const { P, N, U, I } = withUv(part), lo = [0, 1, 2].map(c => { let m = 1e9; for (let k = c; k < P.length; k += 3) m = Math.min(m, P[k]); return m; }), hi = [0, 1, 2].map(c => { let m = -1e9; for (let k = c; k < P.length; k += 3) m = Math.max(m, P[k]); return m; });
  const oct: number[] = []; for (let k = 0; k < N.length; k += 3) { const s = Math.abs(N[k]) + Math.abs(N[k + 1]) + Math.abs(N[k + 2]) || 1; let x = N[k] / s, z = N[k + 2] / s; if (N[k + 1] < 0) [x, z] = [(1 - Math.abs(z)) * (x < 0 ? -1 : 1), (1 - Math.abs(x)) * (z < 0 ? -1 : 1)]; oct.push(Math.round(x * 32767), Math.round(z * 32767)); }
  const r = (v: number) => +v.toFixed(6);
  return { role: part.role, lo: lo.map(r), size: hi.map((h, c) => r(h - lo[c])), p: b64(Uint16Array.from(P, (v, k) => Math.round((v - lo[k % 3]) / Math.max(1e-9, hi[k % 3] - lo[k % 3]) * 65535))), n: b64(Int16Array.from(oct)), u: b64(Int16Array.from(U, v => Math.round(v * 1e4))), i: b64(P.length / 3 > 65535 ? Uint32Array.from(I) : Uint16Array.from(I)), wide: P.length / 3 > 65535 || undefined, tris: I.length / 3 };
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ci-sculta-')), cooks = new Map<string, Cook>(Object.values(HOMES).flat().map(c => [c[0], c])), done = new Map<string, any[]>();
const queue = [...cooks.values()];
await Promise.all(Array.from({ length: 8 }, async () => { for (let c = queue.shift(); c; c = queue.shift()) {
  const [id, source, params] = c, text = fs.readFileSync(path.join(SRC, source + '.sculta'), 'utf8').replace(/^units\("m"\)$/m, u => [u, ...Object.entries(params || {}).map(([k, v]) => `${k} = ${v}`)].join('\n'));
  const file = path.join(tmp, id + '.sculta'), glb = path.join(tmp, id + '.glb'); fs.writeFileSync(file, text);
  await run(['eval', '--strict', '--scene', '--out', glb, file]).catch(e => { throw new Error(`${id}: ${e.message}`); });
  done.set(id, readGlb(glb).filter(p => !p.role.startsWith('_')).sort((a, b) => a.role < b.role ? -1 : 1).map(pack));
} }));
for (const [home, list] of Object.entries(HOMES)) {
  const file = path.join(OUT, `models-${home}.ts`), body = list.map(([id]) => `  ${JSON.stringify(id)}: ${JSON.stringify(done.get(id))},`).join('\n');
  fs.writeFileSync(file, `// Generated by scripts/photoreal/cook-models.mts from assets/models/photoreal-sculta (authored in Sculta, offline). Do not edit.\nexport const MODELS: Record<string, any[]> = {\n${body}\n};\n`);
  console.log(`${home}: ${list.length} models, ${list.reduce((s, [id]) => s + done.get(id)!.reduce((t, p) => t + p.tris, 0), 0)} triangles, ${(fs.statSync(file).size / 1e6).toFixed(2)} MB`);
}
for (const [id, parts] of done) console.log(`  ${id}: ${parts.map(p => `${p.role} ${p.tris}`).join(', ')}`);
fs.rmSync(tmp, { recursive: true, force: true });
