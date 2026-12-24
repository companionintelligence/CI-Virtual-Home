// Offline geometry authoring only. Sculta/WASM is never shipped to the site.
// node --experimental-strip-types scripts/build-core-sculta.mts [--out DIR] [--check]
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { parseArgs } from 'node:util';

const ROOT = path.resolve(import.meta.dirname, '..'), VERSION = '0.4.7';
const input = path.join(ROOT, 'assets/models/core-sculta/enclosure.sculta');
const target = path.join(ROOT, 'assets/core-sculta-data.ts');
const { values } = parseArgs({ options: { out: { type: 'string' }, check: { type: 'boolean' } } });
const out = values.out ? path.resolve(values.out) : fs.mkdtempSync(path.join(os.tmpdir(), 'core-sculta-'));
fs.mkdirSync(out, { recursive: true });
const model = path.join(out, 'enclosure.glb');
const p = spawnSync('npx', ['-y', `sculta-3d@${VERSION}`, 'eval', '--strict', '--scene', '--out', model, input], { cwd: ROOT, encoding: 'utf8' });
fs.writeFileSync(path.join(out, 'sculta-build.log'), p.stdout + p.stderr);
if (p.status !== 0) throw new Error(`Sculta strict build failed:\n${p.stdout}${p.stderr}`);
for (const name of ['front', 'lid']) if (!new RegExp(`- ${name}:.*WT=ok NM=0 B=0`).test(p.stdout)) throw new Error(`Unverified Sculta part: ${name}\n${p.stdout}`);
const glb = fs.readFileSync(model);
if (glb.readUInt32LE(0) !== 0x46546c67 || glb.readUInt32LE(4) !== 2 || glb.readUInt32LE(8) !== glb.length) throw new Error('Invalid generated GLB');
const length = glb.readUInt32LE(12), doc = JSON.parse(glb.subarray(20, 20 + length).toString('utf8'));
const binary = glb.subarray(28 + length);
if (doc.asset.extras.sculta_unit !== 'm' || doc.asset.extras.sculta_yup !== true) throw new Error('Unexpected Sculta export coordinate convention');
function accessor(id: number) {
  const a = doc.accessors[id], v = doc.bufferViews[a.bufferView], n = a.type === 'VEC3' ? 3 : 1;
  if (v.byteStride || a.sparse) throw new Error('Unexpected packed geometry layout');
  const start = (v.byteOffset || 0) + (a.byteOffset || 0), width = a.componentType === 5123 ? 2 : 4;
  const result: number[] = [];
  for (let i = 0; i < a.count * n; i++) result.push(a.componentType === 5126 ? binary.readFloatLE(start + i * width) : width === 2 ? binary.readUInt16LE(start + i * width) : binary.readUInt32LE(start + i * width));
  if (!result.every(Number.isFinite)) throw new Error('Non-finite generated geometry');
  return result;
}
const data: Record<string, any> = {};
for (const name of ['front', 'lid']) {
  const node = doc.nodes.find(n => n.name === name), proof = node?.extras?.sculta;
  if (!proof?.watertight || proof.non_manifold_edges !== 0 || proof.components !== 1) throw new Error(`Invalid topology proof for ${name}`);
  const primitives = doc.meshes[node.mesh].primitives;
  if (primitives.length !== 1 || primitives[0].mode !== 4) throw new Error('Expected one indexed triangle mesh per part');
  const mesh = primitives[0], positions = accessor(mesh.attributes.POSITION), normals = accessor(mesh.attributes.NORMAL), indices = accessor(mesh.indices);
  // Sculta exports Z-up source as Y-up glTF: (x,y,z) → (x,z,-y).
  // Restore authored body coordinates so the live Core's native transforms stay exact.
  for (const values of [positions, normals]) for (let i = 0; i < values.length; i += 3) { const y = values[i + 1]; values[i + 1] = -values[i + 2]; values[i + 2] = y; }
  if (positions.length !== normals.length || indices.some(i => i >= positions.length / 3 || i < 0) || indices.length / 3 > 2000) throw new Error('Geometry exceeds the validated budget');
  const p = new Float32Array(positions), n = new Float32Array(normals), ix = new Uint16Array(indices);
  data[name] = { positions: Buffer.from(p.buffer).toString('base64'), normals: Buffer.from(n.buffer).toString('base64'), indices: Buffer.from(ix.buffer).toString('base64'), vertices: positions.length / 3, triangles: indices.length / 3 };
}
const sha = createHash('sha256').update(fs.readFileSync(input)).digest('hex');
const source = `// Generated from assets/models/core-sculta/enclosure.sculta by scripts/build-core-sculta.mts.\n// Authoring tool: Sculta ${VERSION}; both solid parts passed strict watertight/manifold checks.\n// No Sculta engine or runtime dependency is included.\nexport const CORE_SCULTA_VERSION = '${VERSION}';\nexport const CORE_SCULTA_SOURCE_SHA = '${sha}';\nexport const CORE_SCULTA_DATA = ${JSON.stringify(data, null, 2)} as const;\n`;
if (values.check) {
  if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== source) throw new Error('Core geometry is stale; run scripts/build-core-sculta.mts');
} else fs.writeFileSync(target, source);
fs.writeFileSync(path.join(out, 'geometry-summary.json'), JSON.stringify({ version: VERSION, sourceSha: sha, parts: Object.fromEntries(Object.entries(data).map(([k,v]) => [k, { vertices: v.vertices, triangles: v.triangles }])) }, null, 2) + '\n');
console.log(`${values.check ? 'verified' : 'generated'} Sculta Core geometry: ${Object.entries(data).map(([k,v]) => `${k} ${v.triangles} triangles`).join(', ')}`);
