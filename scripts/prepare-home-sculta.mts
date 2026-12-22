// Default is a source-only plan. --generate is an explicit, isolated authoring
// step; this script never runs an application build, portal build or render.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { parseArgs } from 'node:util';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import * as THREE from '../assets/vendor/three/three.module.min.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const VERSION = '0.4.7';
const MANIFEST = 'assets/models/home-sculta/manifest.json';
const OUTPUT = 'reference/design/home-sculta-pilot-2026-12-21/generated';
const { values } = parseArgs({ options: { plan: { type: 'boolean' }, generate: { type: 'boolean' }, 'refresh-instances': { type: 'boolean' }, only: { type: 'string' }, out: { type: 'string' } } });
if (values.plan && values.generate) throw new Error('Choose --plan or --generate');
if (values['refresh-instances'] && (values.generate || values.only || values.out)) throw new Error('Refresh the complete source inventory separately from generation');
const sha = (bytes: Buffer | string) => createHash('sha256').update(bytes).digest('hex');
const inputs: Record<string, string> = {};
const read = (file: string) => { const bytes = fs.readFileSync(path.join(ROOT, file)); inputs[file] = sha(bytes); return bytes; };
const manifest = JSON.parse(read(MANIFEST).toString());
if (manifest.schemaVersion !== 1 || !Array.isArray(manifest.models)) throw new Error('Invalid model source manifest');
const HOMES: string[] = manifest.homes;
if (!Array.isArray(HOMES) || !HOMES.length || new Set(HOMES).size !== HOMES.length || HOMES.some(h => !/^[a-z0-9-]+$/.test(h))) throw new Error('Invalid authoritative home list');
const specs = Object.fromEntries(HOMES.map(home => [home, JSON.parse(read(`content/houses/${home}.json`).toString())]));
// Read the existing private native size rule; never add a public house parameter.
const tables = read('assets/props/tables.ts').toString();
const compactLiteral = tables.match(/const compactNests = new Set\(\[([\s\S]*?)\]\);/)?.[1].replace(/\/\/[^\n]*/g, '');
if (!compactLiteral || !tables.includes("it.src === 'compose@1' && compactNests.has(tableKey(it))")) throw new Error('Native compact nesting-table rule changed; review the resolver');
const compactKeys = new Set([...compactLiteral.matchAll(/'([-\d.,/]+)'/g)].map(m => m[1]));
if (compactLiteral.replace(/'[-\d.,/]+'/g, '').replace(/[,\s]/g, '')) throw new Error('Unsupported native compact-table keys');
const paramsFor = (model: any, item: any) => Object.fromEntries(Object.entries<any>(model.params || {}).map(([key, p]) => [key,
  p.internal === true && key === 'compact' && model.type === 'nesting-tables' ? Number(item.src === 'compose@1' && compactKeys.has(`${item.at}/${item.rot || 0}`)) : item[key] ?? p.default]));
const defaultsFor = (model: any) => Object.fromEntries(Object.entries<any>(model.params || {}).map(([key, p]) => [key, p.default]));
const priorPath = path.join(ROOT, OUTPUT, 'manifest.json');
const priorBytes = fs.existsSync(priorPath) ? fs.readFileSync(priorPath) : null;
const priorManifestSha = priorBytes ? sha(priorBytes) : null;
const prior = priorBytes ? JSON.parse(priorBytes.toString()) : { models: [] };
const inventories = new Map<string, any>();
for (const model of manifest.models) {
  const defaults = defaultsFor(model), instances: Record<string, any[]> = {}, groups = new Map<string, any>();
  const old = prior.models.find((m: any) => m.id === model.id);
  const known = [...(old?.variants || []), ...(model.parameterGroups || []).filter((g: any) => g.id !== model.id)];
  let serial = Math.max(0, ...known.map((g: any) => Number(g.id.match(/--v(\d+)$/)?.[1] || 0)));
  groups.set(JSON.stringify(defaults), { id: model.id, params: defaults, homes: [], instances: 0 });
  for (const home of HOMES) {
    instances[home] = [];
    for (const [levelIndex, level] of specs[home].levels.entries()) for (const [roomIndex, room] of (level.rooms || []).entries()) for (const [itemIndex, item] of (room.items || []).entries()) {
      if (item.type !== model.type) continue;
      const params = paramsFor(model, item), { type, ...placement } = item;
      instances[home].push({ ...placement, rot: item.rot ?? 0, room: room.name, levelIndex, itemIndex,
        sourcePointer: `/levels/${levelIndex}/rooms/${roomIndex}/items/${itemIndex}`, sourceItemSha256: sha(JSON.stringify(item)),
        ...(model.type === 'nesting-tables' ? { compact: params.compact } : {}) });
      const key = JSON.stringify(params);
      if (!groups.has(key)) {
        const previous = known.find((g: any) => JSON.stringify({ ...defaults, ...g.params }) === key);
        groups.set(key, { id: previous?.id || `${model.id}--v${++serial}`, params, homes: [], instances: 0 });
      }
      const group = groups.get(key); group.instances++;
      if (!group.homes.includes(home)) group.homes.push(home);
    }
  }
  const parameterGroups = [...groups.values()], instanceCounts = Object.fromEntries(HOMES.map(home => [home, instances[home].length]));
  inventories.set(model.id, { instances, instanceCounts: { ...instanceCounts, total: Object.values(instanceCounts).reduce((a, b) => a + b, 0) },
    homes: HOMES.filter(home => instanceCounts[home] > 0), defaultHomes: parameterGroups[0].homes, parameterGroups });
}
if (values['refresh-instances']) {
  for (const model of manifest.models) {
    Object.assign(model, inventories.get(model.id));
    if (model.internalParitySwitch) model.internalParitySwitch.currentFeaturedMatches = Object.values<any[]>(model.instances).flat().filter(i => i.compact === 1).length;
  }
  for (const file of new Set([...Object.keys(manifest.sourceSnapshotsSha256 || {}), ...HOMES.map(home => `content/houses/${home}.json`)])) manifest.sourceSnapshotsSha256[file] = sha(read(file));
  const byHome = Object.fromEntries(HOMES.map(home => [home, manifest.models.reduce((n: number, m: any) => n + m.instanceCounts[home], 0)]));
  manifest.inventoryTotals = { modelTypes: manifest.models.length, instances: Object.values(byHome).reduce((a, b) => a + b, 0), byHome,
    homeTypePairs: manifest.models.reduce((n: number, m: any) => n + m.homes.length, 0),
    exactSizeExports: manifest.models.reduce((n: number, m: any) => n + m.parameterGroups.length, 0), basis: 'current authored HouseSpec item inventory; no scene was built' };
  manifest.sourceInstanceHashBasis = 'SHA-256 of JSON.stringify(original parsed HouseSpec item, including type and original key order); sourcePointer addresses the untouched source item';
  for (const [file, hash] of Object.entries(inputs)) if (sha(fs.readFileSync(path.join(ROOT, file))) !== hash) throw new Error(`${file} changed during inventory refresh; rerun`);
  fs.writeFileSync(path.join(ROOT, MANIFEST), JSON.stringify(manifest, null, 2) + '\n');
  console.log(JSON.stringify({ mode: 'source-inventory-refreshed', ...manifest.inventoryTotals, applicationBuilt: false }, null, 2));
  process.exit(0);
}
for (const home of HOMES) if (manifest.sourceSnapshotsSha256?.[`content/houses/${home}.json`] !== inputs[`content/houses/${home}.json`]) throw new Error(`${home}: stale source snapshot; run --refresh-instances before generation`);
const only = values.only?.split(',');
const selected = manifest.models.filter(m => !only || only.includes(m.id));
if (!selected.length || only?.some(id => !selected.some(m => m.id === id))) throw new Error('Unknown or empty model selection');
const checked = selected.map(m => {
  if (!/^[a-z0-9-]+$/.test(m.id) || !/^[a-z0-9-]+$/.test(m.type)) throw new Error('Invalid model identifier');
  if (typeof m.source !== 'string' || !m.source.startsWith('assets/models/home-sculta/') || !m.source.endsWith('.sculta') || m.source.split('/').includes('..')) throw new Error('Model source must stay in the pilot directory');
  const sourcePath = path.join(ROOT, m.source), source = read(m.source).toString();
  if (!source.includes('units("m")') || /\bload\s*\(/.test(source)) throw new Error(`${m.id}: use metres and authored geometry only`);
  if (!Array.isArray(m.roles) || !m.roles.length || m.roles.some(r => !/^[a-z][a-z0-9_-]*$/.test(r))) throw new Error(`${m.id}: invalid material roles`);
  if (!(m.budgets?.trianglesMax > 0 && m.budgets?.drawCallsMax > 0)) throw new Error(`${m.id}: missing explicit geometry budgets`);
  const inventory = inventories.get(m.id);
  if (JSON.stringify(m.instances) !== JSON.stringify(inventory.instances) || JSON.stringify(m.parameterGroups) !== JSON.stringify(inventory.parameterGroups)) throw new Error(`${m.id}: stale source inventory; run --refresh-instances`);
  return { ...m, ...inventory, sourcePath, sourceSha: sha(source) };
});
if (!values.generate) {
  console.log(JSON.stringify({ mode: 'source-only', geometryGenerated: false, applicationBuilt: false, version: VERSION,
    generatedManifest: `${OUTPUT}/manifest.json`, models: checked.map(({ sourcePath, ...m }) => m),
    nextStep: 'After generation is requested: node --experimental-strip-types scripts/prepare-home-sculta.mts --generate' }, null, 2));
  process.exit(0);
}

const destination = path.resolve(values.out || path.join(ROOT, OUTPUT));
if (!destination.startsWith(ROOT + path.sep)) throw new Error('Keep browser review artifacts within the repository so their URLs remain valid');
const staging = fs.mkdtempSync(path.join(os.tmpdir(), 'home-sculta-review-'));
const generated: any[] = [];
const outputs: string[] = [];
function readGeometry(file: string, model: any) {
  const bytes = fs.readFileSync(file);
  if (bytes.readUInt32LE(0) !== 0x46546c67 || bytes.readUInt32LE(4) !== 2 || bytes.readUInt32LE(8) !== bytes.length) throw new Error('Invalid GLB');
  const length = bytes.readUInt32LE(12), doc = JSON.parse(bytes.subarray(20, 20 + length).toString());
  const binary = bytes.subarray(28 + length);
  if (doc.asset.extras?.sculta_unit !== 'm' || doc.asset.extras?.sculta_yup !== true) throw new Error('Unexpected export units or axes');
  const access = (id: number) => {
    const a = doc.accessors[id], view = doc.bufferViews[a.bufferView], count = a.type === 'VEC3' ? 3 : a.type === 'VEC2' ? 2 : 1;
    if (a.sparse || view.byteStride) throw new Error('Unsupported packed geometry');
    const start = (view.byteOffset || 0) + (a.byteOffset || 0), width = a.componentType === 5123 ? 2 : 4;
    const out: number[] = [];
    for (let i = 0; i < a.count * count; i++) out.push(a.componentType === 5126 ? binary.readFloatLE(start + i * width) : width === 2 ? binary.readUInt16LE(start + i * width) : binary.readUInt32LE(start + i * width));
    if (!out.every(Number.isFinite)) throw new Error('Nonfinite geometry');
    return out;
  };
  const native = new THREE.Matrix4().makeRotationX(Math.PI / 2), bounds = new THREE.Box3(), point = new THREE.Vector3();
  let triangles = 0, drawCalls = 0, geometryBytes = 0; const uniqueAccessors = new Set<number>();
  const roles: Record<string, string> = {}, topology: any[] = [];
  const visit = (index: number, parent: any) => {
    const node = doc.nodes[index], local = new THREE.Matrix4();
    if (node.matrix) local.fromArray(node.matrix);
    else local.compose(new THREE.Vector3(...(node.translation || [0,0,0])), new THREE.Quaternion(...(node.rotation || [0,0,0,1])), new THREE.Vector3(...(node.scale || [1,1,1])));
    const world = parent.clone().multiply(local);
    if (node.mesh !== undefined) {
      const proof = node.extras?.sculta;
      if (!proof?.watertight || proof.non_manifold_edges !== 0) throw new Error(`${model.id}/${node.name}: missing strict topology proof`);
      const role = model.roles.find(r => node.name === r) || [...model.roles].sort((a,b) => b.length-a.length).find(r => node.name.startsWith(r + '_'));
      if (!role) throw new Error(`${model.id}: no canonical material role for ${node.name}`);
      roles[node.name] = role;
      for (const primitive of doc.meshes[node.mesh].primitives) {
        if (primitive.mode !== 4) throw new Error('Expected indexed triangles');
        const pos = access(primitive.attributes.POSITION), indices = access(primitive.indices);
        if (indices.length % 3 || indices.some(i => i < 0 || i >= pos.length / 3)) throw new Error('Invalid triangle indices');
        const normals=access(primitive.attributes.NORMAL);
        if(normals.length!==pos.length)throw new Error(`${model.id}: missing exported normals`);
        const vertices=new Map<string,number>(),ids:number[]=[],edges=new Map<string,{count:number;direction:number}>();
        const links = new Map<number, Map<number, number[]>>();
        for(let i=0;i<pos.length;i+=3){
          if(Math.abs(Math.hypot(normals[i],normals[i+1],normals[i+2])-1)>1e-4)throw new Error(`${model.id}: nonunit exported normal`);
          const key=pos.slice(i,i+3).map(n=>Math.round(n*1e7)).join(',');
          if(!vertices.has(key))vertices.set(key,vertices.size);ids.push(vertices.get(key)!);
        }
        for(let i=0;i<indices.length;i+=3){
          const face=indices.slice(i,i+3).map(n=>ids[n]);
          if(new Set(face).size!==3)throw new Error(`${model.id}: degenerate exported triangle`);
          for(let j=0;j<3;j++){const a=face[j],b=face[(j+1)%3],key=a<b?`${a}:${b}`:`${b}:${a}`,edge=edges.get(key)||{count:0,direction:0};edge.count++;edge.direction+=a<b?1:-1;edges.set(key,edge);}
          for (let j=0;j<3;j++) {
            const a=face[j],b=face[(j+1)%3],c=face[(j+2)%3],link=links.get(a)||new Map<number,number[]>();
            link.set(b,[...(link.get(b)||[]),c]);link.set(c,[...(link.get(c)||[]),b]);links.set(a,link);
          }
        }
        if([...edges.values()].some(edge=>edge.count!==2||edge.direction!==0))throw new Error(`${model.id}: exported welded topology has an open, nonmanifold or miswound edge`);
        for (const link of links.values()) {
          if ([...link.values()].some(neighbours=>neighbours.length!==2)) throw new Error(`${model.id}: nonmanifold vertex link`);
          const seen=new Set<number>(),pending=[link.keys().next().value!];
          while(pending.length){const vertex=pending.pop()!;if(seen.has(vertex))continue;seen.add(vertex);pending.push(...link.get(vertex)!);}
          if(seen.size!==link.size)throw new Error(`${model.id}: disconnected vertex link`);
        }
        topology.push({ node: node.name, weldedVertices: vertices.size, edges: edges.size, triangles: indices.length/3,
          boundaryEdges: 0, nonManifoldEdges: 0, miswoundEdges: 0, nonManifoldVertices: 0 });
        triangles += indices.length / 3; drawCalls++;
        for (let i = 0; i < pos.length; i += 3) { point.set(pos[i],pos[i+1],pos[i+2]).applyMatrix4(world); bounds.expandByPoint(point); }
        for (const id of [primitive.indices, ...Object.values<number>(primitive.attributes)]) if (!uniqueAccessors.has(id)) { uniqueAccessors.add(id); const a=doc.accessors[id], n=a.type==='VEC3'?3:a.type==='VEC2'?2:1; geometryBytes+=a.count*n*(a.componentType===5123?2:4); }
      }
    }
    for (const child of node.children || []) visit(child,world);
  };
  for (const index of doc.scenes[doc.scene || 0].nodes) visit(index,native);
  if (bounds.isEmpty() || triangles > model.budgets.trianglesMax || drawCalls > model.budgets.drawCallsMax) throw new Error(`${model.id}: exceeds its declared review budget (${triangles} triangles, ${drawCalls} draws)`);
  return { measured: { triangles, drawCalls, geometryBytes, boundsNative: [...bounds.min.toArray(), ...bounds.max.toArray()] }, materialRoles: roles,
    independentTopology: { method: 'position-weld-1e-7m-edge-incidence-orientation-and-single-cycle-vertex-links', primitives: topology } };
}
function generate(model: any, id: string, parameters: Record<string, number>, homes: string[]) {
  let source = fs.readFileSync(model.sourcePath, 'utf8');
  if(createHash('sha256').update(source).digest('hex')!==model.sourceSha)throw new Error(`${id}: authoring source changed during generation; restart with the new source`);
  for (const [key, value] of Object.entries(parameters)) {
    const scalar = model.params?.[key]?.scalar;
    const internal = model.type === 'nesting-tables' && key === 'compact' && scalar === 'compact' && model.params[key].internal === true;
    if (!(internal ? [0,1].includes(value) : /^[A-Z][A-Z0-9_]*$/.test(scalar) && Number.isFinite(value) && value > 0)) throw new Error(`${id}: invalid authored parameter`);
    const pattern = new RegExp(`^${scalar}\\s*=\\s*[-+\\d.eE]+\\s*$`, 'm');
    if (!pattern.test(source)) throw new Error(`${id}: missing parameter declaration ${scalar}`);
    source = source.replace(pattern, `${scalar} = ${value}`);
  }
  const sourcePath = path.join(staging, id + '.sculta'); fs.writeFileSync(sourcePath,source);
  const file = path.join(staging, id + '.glb');
  const started = performance.now();
  const run = spawnSync('npx', ['--offline', '-y', `sculta-3d@${VERSION}`, 'eval', '--strict', '--scene', '--out', file, sourcePath], { cwd: ROOT, encoding: 'utf8' });
  const generationWallMs = performance.now() - started;
  fs.writeFileSync(path.join(staging, id + '.log'), run.stdout + run.stderr);
  if (run.status !== 0) throw new Error(`${model.id}: strict generation stopped\n${run.stdout}${run.stderr}`);
  const report = readGeometry(file, model);
  const oldModel = prior.models.find((m: any) => m.id === model.id), old = [oldModel, ...(oldModel?.variants || [])].find(e => e?.id === id);
  const oldFile = old?.file && path.join(ROOT, old.file), fileSha256 = sha(fs.readFileSync(file));
  const sameProof = old?.sourceSha === model.sourceSha && old.evaluatedSourceSha === sha(source) && oldFile && fs.existsSync(oldFile) && sha(fs.readFileSync(oldFile)) === fileSha256;
  const pending = { materialBindingsVerified: false, boundsComparedToNative: false, interactionsVerified: false, performanceMeasured: false, retainedPartsVerified: false, sourceEnabled: false, productionEnabled: false };
  const acceptance = sameProof ? structuredClone(old.acceptance || {}) : { ...pending };
  for (const home of homes) if (!(manifest.pilotEvidence?.homes || []).includes(home)) {
    acceptance.byHome ||= {};
    acceptance.byHome[home] ||= { ...pending };
  }
  outputs.push(id);
  return { id, type: model.type, status: 'generated', sourceSha: model.sourceSha,
    evaluatedSourceSha: createHash('sha256').update(source).digest('hex'), params: parameters,
    generation: { wallMs: generationWallMs, includesProcessStartup: true, strict: true },
    file: path.relative(ROOT, path.join(destination, id + '.glb')).split(path.sep).join('/'),
    glbToNativeRotation: [Math.PI / 2, 0, 0], strict: { watertight: true, nonManifoldEdges: 0, exportedTopologyChecked: true, unitNormalsChecked: true }, ...report,
    fileSha256, homes, acceptance };
}
for (const model of checked) {
  const [base, ...variants] = model.parameterGroups;
  generated.push({ ...generate(model, model.id, {}, base.homes),
    variants: variants.map((group: any) => generate(model, group.id, group.params, group.homes)) });
}
for (const [file, hash] of Object.entries(inputs)) if (sha(fs.readFileSync(path.join(ROOT, file))) !== hash) throw new Error(`${file} changed during generation; refresh inventory before retrying`);
if (priorManifestSha !== (fs.existsSync(priorPath) ? sha(fs.readFileSync(priorPath)) : null)) throw new Error('Review acceptance changed during generation; refusing to overwrite it');
fs.mkdirSync(destination, { recursive: true });
for (const id of outputs) for (const ext of ['glb','log','sculta']) fs.copyFileSync(path.join(staging, `${id}.${ext}`), path.join(destination, `${id}.${ext}`));
fs.writeFileSync(path.join(destination, 'manifest.json'), JSON.stringify({ schemaVersion: 1, status: 'generated', version: VERSION,
  reviewOnly: true, homes: HOMES, sourceInputsSha256: inputs, models: generated, note: 'Strict geometry proof is not visual, material, interaction or performance approval.' }, null, 2) + '\n');
console.log(`Generated ${generated.length} isolated review model types (${outputs.length} exact-size exports). No application build or render ran. Review staging: ${staging}`);
