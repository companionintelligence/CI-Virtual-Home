// Offline source-data cook only. Consumes existing strict authored exports; it
// never invokes Sculta, GLTFLoader, an application build, a renderer or a GPU.
// node --experimental-strip-types scripts/cook-home-sculta.mts [--write|--check]
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { createHash } from 'node:crypto';
import * as THREE from '../assets/vendor/three/three.module.min.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const { values } = parseArgs({ options: { write: { type: 'boolean' }, check: { type: 'boolean' }, help: { type: 'boolean' } } });
if (values.help) {
  console.log('Offline authored geometry → assets/home-sculta-data.ts. Default: validate/plan; --write: cook data; --check: verify exact source freshness. No website build, renderer or GPU.');
  process.exit(0);
}
if (values.write && values.check) throw new Error('Choose --write or --check');
const SOURCE = 'assets/models/home-sculta/manifest.json';
const GENERATED = 'reference/design/home-sculta-pilot-2026-12-21/generated/manifest.json';
const TARGET = path.join(ROOT, 'assets/home-sculta-data.ts');
const inputs: Record<string, string> = {};
const sha = (b: Buffer | string) => createHash('sha256').update(b).digest('hex');
function read(file: string) {
  if (!/^[a-zA-Z0-9_./-]+$/.test(file) || path.isAbsolute(file) || file.split('/').some(s => !s || s === '.' || s === '..')) throw new Error(`Invalid input path: ${file}`);
  const bytes = fs.readFileSync(path.join(ROOT, file)); inputs[file] = sha(bytes); return bytes;
}
const source = JSON.parse(read(SOURCE).toString()), generated = JSON.parse(read(GENERATED).toString());
for (const manifest of [source, generated]) if (manifest.schemaVersion !== 1 || !Array.isArray(manifest.models)) throw new Error('Invalid home model manifest');
const HOMES: string[] = source.homes;
if (!Array.isArray(HOMES) || !HOMES.length || new Set(HOMES).size !== HOMES.length || HOMES.some(h => !/^[a-z0-9-]+$/.test(h))) throw new Error('Invalid authoritative source home list');
if (generated.version !== '0.4.7' || generated.reviewOnly !== true || JSON.stringify(generated.homes) !== JSON.stringify(HOMES) || generated.models.length !== source.models.length) throw new Error('Expected complete review-only Sculta 0.4.7 exports for the source homes');
const specs = Object.fromEntries(HOMES.map(home => [home, JSON.parse(read(`content/houses/${home}.json`).toString())]));
for (const home of HOMES) if (source.sourceSnapshotsSha256?.[`content/houses/${home}.json`] !== inputs[`content/houses/${home}.json`]) throw new Error(`${home}: missing/stale source snapshot; refresh the inventory`);
for (const [file, hash] of Object.entries(source.sourceSnapshotsSha256 || {})) if (sha(read(file)) !== hash) throw new Error(`${file}: stale source snapshot; run prepare-home-sculta.mts --refresh-instances`);
const tables = read('assets/props/tables.ts').toString();
const compactLiteral = tables.match(/const compactNests = new Set\(\[([\s\S]*?)\]\);/)?.[1].replace(/\/\/[^\n]*/g, '');
if (!compactLiteral || !tables.includes("it.src === 'compose@1' && compactNests.has(tableKey(it))")) throw new Error('Native compact nesting-table rule changed; review the resolver');
const compactKeys = new Set([...compactLiteral.matchAll(/'([-\d.,/]+)'/g)].map(m => m[1]));
if (compactLiteral.replace(/'[-\d.,/]+'/g, '').replace(/[,\s]/g, '')) throw new Error('Unsupported native compact-table keys');
const paramsFor = (model: any, item: any) => Object.fromEntries(Object.entries<any>(model.params || {}).map(([key, p]) => [key,
  p.internal === true && key === 'compact' && model.type === 'nesting-tables' ? Number(item.src === 'compose@1' && compactKeys.has(`${item.at}/${item.rot || 0}`)) : item[key] ?? p.default]));
const encode = (a: Float32Array | Uint16Array | Uint32Array) => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64');
const near = (a: number, b: number) => Math.abs(a - b) < 1e-7;

function geometry(entry: any, model: any) {
  if (!entry.file?.startsWith('reference/design/home-sculta-pilot-2026-12-21/generated/') || !entry.file.endsWith('.glb')) throw new Error(`${entry.id}: unexpected authored export path`);
  const bytes = read(entry.file);
  if (bytes.length < 28 || bytes.readUInt32LE(0) !== 0x46546c67 || bytes.readUInt32LE(4) !== 2 || bytes.readUInt32LE(8) !== bytes.length) throw new Error(`${entry.id}: invalid GLB`);
  let doc: any, binary: Buffer | undefined;
  for (let offset = 12; offset < bytes.length;) {
    const size = bytes.readUInt32LE(offset), type = bytes.readUInt32LE(offset + 4), start = offset + 8;
    if (size % 4 || start + size > bytes.length) throw new Error('Invalid GLB chunk');
    if (type === 0x4e4f534a) doc = JSON.parse(bytes.subarray(start, start + size).toString());
    else if (type === 0x004e4942) binary = bytes.subarray(start, start + size);
    else throw new Error('Unexpected GLB chunk');
    offset = start + size;
  }
  if (!doc || !binary || doc.asset.extras?.sculta_unit !== 'm' || doc.asset.extras?.sculta_yup !== true || doc.buffers?.length !== 1 || doc.buffers[0].uri || doc.extensionsRequired?.length) throw new Error(`${entry.id}: unsupported export units, axes or extensions`);
  function accessor(id: number, kind: string) {
    const a = doc.accessors?.[id], view = doc.bufferViews?.[a?.bufferView];
    const components = kind === 'VEC3' ? 3 : 1, width = a?.componentType === 5123 ? 2 : 4;
    if (!a || !view || view.buffer !== 0 || a.sparse || a.normalized || view.byteStride || a.type !== kind || !Number.isSafeInteger(a.count) || a.count <= 0 || ![5126, 5123, 5125].includes(a.componentType) || (kind === 'VEC3') !== (a.componentType === 5126)) throw new Error('Unsupported geometry accessor');
    const offset = (view.byteOffset || 0) + (a.byteOffset || 0), length = a.count * components * width;
    if (offset < 0 || offset + length > binary!.length || (a.byteOffset || 0) + length > view.byteLength) throw new Error('Geometry accessor exceeds its buffer');
    const out: number[] = [];
    for (let i = 0; i < a.count * components; i++) out.push(a.componentType === 5126 ? binary!.readFloatLE(offset + i * width) : width === 2 ? binary!.readUInt16LE(offset + i * width) : binary!.readUInt32LE(offset + i * width));
    if (!out.every(Number.isFinite)) throw new Error('Nonfinite geometry');
    return out;
  }
  const parts: any[] = [], topology: any[] = [], visited = new Set<number>(), roles = new Set<string>(), bounds = new THREE.Box3();
  let triangles = 0;
  // glTF Y-up → authored native Y-up coordinates, exactly once. Item at/rot/y
  // are deliberately absent: these buffers live in the native item root frame.
  const undoExport = new THREE.Matrix4().makeRotationX(Math.PI / 2);
  function visit(id: number, parent: any) {
    if (visited.has(id)) throw new Error('Cyclic/shared export node'); visited.add(id);
    const node = doc.nodes?.[id]; if (!node) throw new Error('Missing export node');
    const local = new THREE.Matrix4();
    if (node.matrix) local.fromArray(node.matrix);
    else local.compose(new THREE.Vector3(...(node.translation || [0, 0, 0])), new THREE.Quaternion(...(node.rotation || [0, 0, 0, 1])), new THREE.Vector3(...(node.scale || [1, 1, 1])));
    const world = parent.clone().multiply(local), normalMatrix = new THREE.Matrix3().getNormalMatrix(world);
    if (!world.elements.every(Number.isFinite) || world.determinant() <= 0) throw new Error('Invalid export transform');
    if (node.mesh !== undefined) {
      const proof = node.extras?.sculta;
      if (proof?.watertight !== true || proof.non_manifold_edges !== 0) throw new Error(`${entry.id}/${node.name}: missing strict node proof`);
      const role = model.roles.find((r: string) => node.name === r) || [...model.roles].sort((a: string, b: string) => b.length - a.length).find((r: string) => node.name?.startsWith(r + '_'));
      if (!role || entry.materialRoles?.[node.name] !== role) throw new Error(`${entry.id}/${node.name}: unknown/mismatched native role`);
      roles.add(role);
      for (const primitive of doc.meshes[node.mesh].primitives) {
        if ((primitive.mode ?? 4) !== 4) throw new Error('Expected indexed triangles');
        const pos = accessor(primitive.attributes.POSITION, 'VEC3'), normals = accessor(primitive.attributes.NORMAL, 'VEC3'), indices = accessor(primitive.indices, 'SCALAR');
        if (normals.length !== pos.length || indices.length % 3 || indices.some(i => i < 0 || i >= pos.length / 3)) throw new Error('Invalid geometry counts/indices');
        // Independent positional welding checks every authored solid's edges.
        // Attribute/normal seams do not create false open-edge reports.
        const welded = new Map<string, number>(), ids: number[] = [], edges = new Map<string, { count: number; direction: number }>();
        const links = new Map<number, Map<number, number[]>>();
        for (let i = 0; i < pos.length; i += 3) {
          const key = pos.slice(i, i + 3).map(v => Math.round(v * 1e7)).join(',');
          if (!welded.has(key)) welded.set(key, welded.size); ids.push(welded.get(key)!);
          if (Math.abs(Math.hypot(...normals.slice(i, i + 3)) - 1) > 1e-4) throw new Error('Nonunit exported normal');
        }
        for (let i = 0; i < indices.length; i += 3) {
          const face = indices.slice(i, i + 3).map(j => ids[j]);
          if (new Set(face).size !== 3) throw new Error('Degenerate exported triangle');
          for (let k = 0; k < 3; k++) {
            const a = face[k], b = face[(k + 1) % 3], key = a < b ? `${a}:${b}` : `${b}:${a}`, edge = edges.get(key) || { count: 0, direction: 0 };
            edge.count++; edge.direction += a < b ? 1 : -1; edges.set(key, edge);
            const c = face[(k + 2) % 3], link = links.get(a) || new Map<number, number[]>();
            link.set(b, [...(link.get(b) || []), c]); link.set(c, [...(link.get(c) || []), b]); links.set(a, link);
          }
        }
        if ([...edges.values()].some(e => e.count !== 2 || e.direction !== 0)) throw new Error(`${entry.id}/${node.name}: open, nonmanifold or miswound authored mesh`);
        for (const link of links.values()) {
          if ([...link.values()].some(neighbours => neighbours.length !== 2)) throw new Error(`${entry.id}/${node.name}: nonmanifold vertex link`);
          const seen = new Set<number>(), pending = [link.keys().next().value!];
          while (pending.length) { const vertex = pending.pop()!; if (seen.has(vertex)) continue; seen.add(vertex); pending.push(...link.get(vertex)!); }
          if (seen.size !== link.size) throw new Error(`${entry.id}/${node.name}: disconnected vertex link`);
        }
        topology.push({ node: node.name, weldedVertices: welded.size, edges: edges.size, triangles: indices.length / 3,
          boundaryEdges: 0, nonManifoldEdges: 0, miswoundEdges: 0, nonManifoldVertices: 0 });
        const point = new THREE.Vector3(), normal = new THREE.Vector3();
        for (let i = 0; i < pos.length; i += 3) {
          point.fromArray(pos, i).applyMatrix4(world); normal.fromArray(normals, i).applyMatrix3(normalMatrix).normalize();
          bounds.expandByPoint(point); point.toArray(pos, i); normal.toArray(normals, i);
        }
        const Index = pos.length / 3 <= 65535 ? Uint16Array : Uint32Array;
        parts.push({ name: node.name, role, positions: encode(new Float32Array(pos)), normals: encode(new Float32Array(normals)), indices: encode(new Index(indices)), indexType: Index === Uint16Array ? 'u16' : 'u32', vertices: pos.length / 3, triangles: indices.length / 3 });
        triangles += indices.length / 3;
      }
    }
    for (const child of node.children || []) visit(child, world);
  }
  for (const id of doc.scenes?.[doc.scene ?? 0]?.nodes || []) visit(id, undoExport);
  if (bounds.isEmpty() || model.roles.some((r: string) => !roles.has(r)) || triangles > model.budgets.trianglesMax || parts.length > model.budgets.drawCallsMax || triangles !== entry.measured?.triangles) throw new Error(`${entry.id}: incomplete or over-budget authored geometry`);
  const measured = [...bounds.min.toArray(), ...bounds.max.toArray()];
  if (!entry.measured?.boundsNative?.every((v: number, i: number) => near(v, measured[i]))) throw new Error(`${entry.id}: stale measured envelope`);
  const independentTopology = { method: 'position-weld-1e-7m-edge-incidence-orientation-and-single-cycle-vertex-links', primitives: topology };
  if (JSON.stringify(entry.independentTopology) !== JSON.stringify(independentTopology)) throw new Error(`${entry.id}: independent topology receipt differs`);
  return { parts, triangles, bounds: measured, fileSha: inputs[entry.file], independentTopology };
}

const data: Record<string, any> = {};
for (const model of source.models) {
  if (!/^[a-z0-9-]+$/.test(model.type) || data[model.type] || !model.source?.startsWith('assets/models/home-sculta/') || !model.source.endsWith('.sculta') || !model.roles?.length) throw new Error('Invalid/duplicate authored model');
  const recipe = read(model.source).toString(), sourceSha = sha(recipe);
  if (!recipe.includes('units("m")') || /\bload\s*\(/.test(recipe)) throw new Error('Only authored metre geometry may be cooked');
  const base = generated.models.find((m: any) => m.type === model.type);
  if (!base || base.id !== model.id) throw new Error(`${model.type}: generated export is pending`);
  const defaults = Object.fromEntries(Object.entries<any>(model.params || {}).map(([k, v]) => [k, v.default]));
  if (!Array.isArray(model.parameterGroups) || model.parameterGroups.length !== 1 + (base.variants || []).length) throw new Error(`${model.type}: exact parameter groups differ`);
  const artifacts = [base, ...(base.variants || [])].map(entry => {
    if (entry.sourceSha !== sourceSha || entry.strict?.watertight !== true || entry.strict.nonManifoldEdges !== 0 || entry.strict.exportedTopologyChecked !== true || entry.strict.unitNormalsChecked !== true) throw new Error(`${entry.id}: stale source or strict proof`);
    const group = model.parameterGroups.find((g: any) => g.id === entry.id), params = { ...defaults, ...entry.params };
    if (!group || !Array.isArray(entry.homes) || entry.homes.some((h: string) => !HOMES.includes(h)) || JSON.stringify(entry.homes) !== JSON.stringify(group.homes) || JSON.stringify(params) !== JSON.stringify(group.params) || (entry.id !== model.id && !entry.homes.length)) throw new Error(`${entry.id}: default/variant eligibility differs from source`);
    let evaluated = recipe;
    for (const [k, value] of Object.entries<any>(entry.params || {})) {
      const scalar = model.params?.[k]?.scalar;
      const internal = model.type === 'nesting-tables' && k === 'compact' && scalar === 'compact' && model.params[k].internal === true;
      if (!(internal ? [0, 1].includes(value) : /^[A-Z][A-Z0-9_]*$/.test(scalar) && Number.isFinite(value) && value > 0)) throw new Error('Invalid exact-size parameter');
      const pattern = new RegExp(`^${scalar}\\s*=\\s*[-+\\d.eE]+\\s*$`, 'm');
      if (!pattern.test(evaluated)) throw new Error(`${entry.id}: missing exact-size declaration`);
      evaluated = evaluated.replace(pattern, `${scalar} = ${value}`);
    }
    if (sha(evaluated) !== entry.evaluatedSourceSha || sha(read(entry.file.replace(/\.glb$/, '.sculta'))) !== entry.evaluatedSourceSha) throw new Error(`${entry.id}: evaluated recipe is stale`);
    if (sha(read(entry.file)) !== entry.fileSha256) throw new Error(`${entry.id}: authored export hash differs`);
    return { id: entry.id, params, homes: entry.homes, sourceSha, evaluatedSourceSha: entry.evaluatedSourceSha, strict: entry.strict, acceptance: entry.acceptance || {}, ...geometry(entry, model) };
  });
  const placements: any[] = [];
  for (const home of HOMES) for (const [levelIndex, level] of specs[home].levels.entries()) for (const [roomIndex, room] of (level.rooms || []).entries()) for (const [itemIndex, actual] of (room.items || []).entries()) {
    if (actual.type !== model.type) continue;
    const params = paramsFor(model, actual), matches = artifacts.filter(a => a.homes.includes(home) && Object.keys(params).every(k => near(a.params[k], params[k])));
    if (matches.length !== 1) throw new Error(`${home}/${model.type}: unique exact-size export missing; stretching is forbidden`);
    const sourcePointer = `/levels/${levelIndex}/rooms/${roomIndex}/items/${itemIndex}`, sourceItemSha256 = sha(JSON.stringify(actual));
    const audited = model.instances?.[home]?.find((i: any) => i.sourcePointer === sourcePointer && i.sourceItemSha256 === sourceItemSha256 && i.levelIndex === levelIndex && i.room === room.name && near(i.at[0], actual.at[0]) && near(i.at[1], actual.at[1]) && near(i.rot || 0, actual.rot || 0) && Object.keys(defaults).every(k => near(i[k] ?? defaults[k], params[k])));
    if (!audited) throw new Error(`${home}/${model.type}: source instance hash/placement differs; refresh the inventory`);
    placements.push({ home, ...actual, ...(model.type === 'nesting-tables' ? { compact: params.compact } : {}), room: room.name, levelIndex, itemIndex, sourcePointer, sourceItemSha256, resolvedParams: params, artifact: matches[0].id, auditedPlacementMatches: true });
  }
  for (const artifact of artifacts) if (JSON.stringify(artifact.homes) !== JSON.stringify(HOMES.filter(home => placements.some(p => p.home === home && p.artifact === artifact.id)))) throw new Error(`${artifact.id}: export is enabled for an unused home`);
  for (const home of HOMES) if (placements.filter(p => p.home === home).length !== model.instanceCounts?.[home] || model.instances?.[home]?.length !== model.instanceCounts[home]) throw new Error(`${home}/${model.type}: stale inventory count`);
  for (const group of model.parameterGroups) if (placements.filter(p => p.artifact === group.id).length !== group.instances) throw new Error(`${group.id}: stale exact-parameter group count`);
  if (placements.length !== model.instanceCounts.total) throw new Error(`${model.type}: stale total instance count`);
  data[model.type] = { roles: model.roles, defaults, placements, artifacts };
}
const inventory = { modelTypes: Object.keys(data).length, instances: Object.values<any>(data).reduce((n, m) => n + m.placements.length, 0),
  byHome: Object.fromEntries(HOMES.map(home => [home, Object.values<any>(data).reduce((n, m) => n + m.placements.filter((p: any) => p.home === home).length, 0)])),
  homeTypePairs: Object.values<any>(data).reduce((n, m) => n + HOMES.filter(home => m.placements.some((p: any) => p.home === home)).length, 0),
  exactSizeExports: Object.values<any>(data).reduce((n, m) => n + m.artifacts.length, 0) };
for (const [key, value] of Object.entries(inventory)) if (JSON.stringify(source.inventoryTotals?.[key]) !== JSON.stringify(value)) throw new Error(`Stale source inventory total: ${key}`);
const metadata = { schemaVersion: 1, status: 'cooked', version: generated.version, homes: HOMES, inventoryTotals: source.inventoryTotals, coordinates: 'native-item-root-local', sourceManifest: SOURCE, acceptanceManifest: GENERATED, inputs, note: 'Acceptance is copied without promotion. Parent full-home audits remain authoritative.' };
const output = `// Generated by scripts/cook-home-sculta.mts --write from strict authored exports.\n// No runtime authoring engine, loader, materials or textures are included.\n// Do not edit; acceptance is copied verbatim from the current generated manifest.\nexport const HOME_SCULTA_META = ${JSON.stringify(metadata, null, 2)};\nexport const HOME_SCULTA_DATA: Record<string, any> = ${JSON.stringify(data, null, 2)};\n`;
// Catch a concurrent parent export/acceptance edit instead of publishing a mixed cook.
for (const [file, hash] of Object.entries(inputs)) if (sha(fs.readFileSync(path.join(ROOT, file))) !== hash) throw new Error(`${file} changed during cook; rerun`);
if (values.check) {
  if (!fs.existsSync(TARGET) || fs.readFileSync(TARGET, 'utf8') !== output) throw new Error('Home Sculta data is stale; run scripts/cook-home-sculta.mts --write');
} else if (values.write) fs.writeFileSync(TARGET, output);
console.log(JSON.stringify({ mode: values.check ? 'verified' : values.write ? 'cooked' : 'source-only-plan', homes: HOMES, types: inventory.modelTypes, artifacts: inventory.exactSizeExports, placements: inventory.instances, byHome: inventory.byHome, sourceInventoryMismatches: [], bytes: Buffer.byteLength(output), applicationBuilt: false }, null, 2));
