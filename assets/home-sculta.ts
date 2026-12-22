// One-time source integration: call after native surface enrichment, before bakeStatic.
// Keeps native roots/material objects. No loader, authoring engine or render callback.
import { addSurfaceTangents } from './surface-tangents.js';
import { compactModelGeometry, nativeFaceSearch, weldHomeModel } from './home-model-geometry.js';

export const HOME_SCULTA_HOMES = new Set(['lakecabin', 'mesamariposa', 'aurora', 'seraphine', 'studio-loft']);
let HOME_SCULTA_DATA:Record<string,any>={},HOME_SCULTA_META:any={status:'not-loaded'},dataReady:Promise<void>|null=null;
/** Fetch the cooked payload only for the five featured homes, before their build. */
export async function ensureHomeScultaData(id:string,search=''){
  if(!HOME_SCULTA_HOMES.has(id)||new URLSearchParams(search).get('homeModels')==='native')return false;
  if(!dataReady)dataReady=import('./home-sculta-data.js').then(module=>{HOME_SCULTA_DATA=module.HOME_SCULTA_DATA;HOME_SCULTA_META=module.HOME_SCULTA_META;}).catch(error=>{dataReady=null;throw error;});
  await dataReady;return true;
}
const prepared = new WeakMap<any, any>(), replacements = new WeakMap<any, any>();
const dynamicKeys = ['core', 'screen', 'animate', 'door', 'world', 'fixture', 'windowGlow'];
const meshesOf = (root: any) => { const meshes: any[] = []; root.traverse((m: any) => { if (m.isMesh) meshes.push(m); }); return meshes; };
const materialsOf = (m: any): any[] => Array.isArray(m.material) ? m.material : [m.material];
const near = (a: number, b: number) => Math.abs(a - b) < 1e-7;

function itemRoots(roots: any[]) {
  const items: any[] = [], seen = new Set<any>();
  function visit(root: any) {
    if (seen.has(root) || root.userData?.world) return; seen.add(root);
    if (HOME_SCULTA_DATA[root.userData?.itemType]) { items.push(root); return; }
    for (const child of root.children || []) visit(child);
  }
  for (const root of roots) visit(root);
  return items;
}

/** Uses native, pre-enrichment role/material structure. Numeric bed roughness
 * selectors are deliberately never evaluated after surface normalization. */
function bindRoles(root: any, type: string) {
  const all = meshesOf(root), roles = new Map<string, any[]>(), materials = [...new Set(all.flatMap(materialsOf))];
  const add = (role: string, meshes: any[]) => { if (!meshes.length) throw new Error(`Missing native role: ${role}`); roles.set(role, meshes); };
  const named = (role: string) => all.filter(m => m.userData.role === role);
  const mat = (material: any) => all.filter(m => materialsOf(m).includes(material));
  if (['trestle-table', 'round-coffee-table'].includes(type)) add('wood', all);
  else if (type === 'ladderback-chair') { add('wood', mat(materials[0])); add('wood_rush', mat(materials[1])); }
  else if (type === 'rocking-chair') { add('wood', named('frame')); add('fabric_seat', named('cushion')); }
  else if (type === 'mission-armchair') { add('wood', named('frame')); add('fabric_seat', named('cushion')); add('fabric_back', named('backpad')); }
  else if (type === 'barrel-chair') { add('fabric_shell', named('upholstery')); add('fabric_cushion', named('cushion')); add('wood', named('plinth')); }
  else if (type === 'rattan-armchair') { add('wood_cane', named('cane')); add('linen_seat', named('cushion')); }
  else if (type === 'nesting-tables') {
    all.filter(m => materialsOf(m).every(m => m.metalness < .5)).forEach((m, i) => add(`wood_top_${i}`, [m]));
    add('metal', all.filter(m => materialsOf(m).some(m => m.metalness >= .5)));
  } else if (type === 'sleigh-bed') {
    const statics = all.filter(m => !m.userData.role);
    add('wood', statics.filter(m => near(m.material.roughness, .45))); add('wood_deck', statics.filter(m => near(m.material.roughness, .7)));
  } else if (type === 'canopy-bed') {
    const statics = all.filter(m => !m.userData.role), linen = statics.find(m => near(m.material.roughness, .95))?.material;
    add('metal', statics.filter(m => m.material.metalness > .5)); add('wood', statics.filter(m => near(m.material.roughness, .5)));
    add('fabric_headboard', statics.filter(m => near(m.material.roughness, .9))); add('linen_canopy', statics.filter(m => m.material === linen));
    add('linen_drapes', statics.filter(m => near(m.material.roughness, .95) && m.material !== linen));
  } else if (type === 'bird-of-paradise') { add('ceramic', named('pot')); add('soil', named('pot')); }
  else throw new Error(`Native role binding not implemented: ${type}`);
  for (const role of HOME_SCULTA_DATA[type].roles) if (!roles.has(role)) throw new Error(`Missing authored role: ${role}`);
  return roles;
}

/** Call BEFORE applyFeaturedSurfaces; references survive bevel geometry swaps.
 * Shared by full homes and isolated review, including beds with retained linen.
 * Returns an explicit snapshot and also stores it by native root identity. */
export function prepareHomeBindings({ roots = [], id, search = '' }: any) {
  const bindings = new Map<any, any>();
  if (!HOME_SCULTA_HOMES.has(id) || new URLSearchParams(search).get('homeModels') === 'native') return bindings;
  for (const root of itemRoots(roots)) {
    const existing = prepared.get(root);
    if (existing) { bindings.set(root, existing); continue; }
    const type = root.userData.itemType;
    let binding: any;
    try { binding = { id, type, root, roles: bindRoles(root, type) }; }
    catch (error) { binding = { id, type, root, error: String(error.message || error) }; }
    prepared.set(root, binding); bindings.set(root, binding);
  }
  return bindings;
}

/** Source/test-home approval is separate from production/deployment approval.
 * Only an explicit byHome[id].sourceEnabled opts in; an audit gate can be
 * inherited from the artifact or tightened/overridden for the selected home.
 * Review mode never writes or promotes either source or production flags. */
export function homeScultaAccepted(artifact: any, id: string) {
  if (!HOME_SCULTA_HOMES.has(id) || !artifact?.homes?.includes(id)) return false;
  const a = artifact.acceptance?.byHome?.[id];
  return a?.sourceEnabled === true && ['materialBindingsVerified', 'boundsComparedToNative', 'interactionsVerified', 'performanceMeasured', 'retainedPartsVerified'].every(k => (a[k] ?? artifact.acceptance[k]) === true);
}

function artifactFor(root: any, id: string, item?: any) {
  const model = HOME_SCULTA_DATA[root.userData.itemType];
  const placements = model.placements.filter(p => p.home === id && p.room === root.userData.room && Math.abs(p.at[0] - root.position.x) < .001 && Math.abs(p.at[1] - root.position.z) < .001);
  // Explicit item is for isolated roots left at the origin. Match exact authored
  // parameters, never infer size by stretching the nearest available export.
  const params = item && Object.fromEntries(Object.entries(model.defaults).map(([k, v]) => [k, item[k] ?? v]));
  const candidates = params ? model.artifacts.filter(a => a.homes.includes(id) && Object.keys(params).every(k => near(params[k], a.params[k]))) : model.artifacts.filter(a => placements.some(p => p.artifact === a.id));
  if (candidates.length !== 1) throw new Error('Exact-size placement is missing or ambiguous; supply item for isolated review');
  return { artifact: candidates[0], placement: placements[0] || null };
}

function trianglesOf(THREE: any, root: any, meshes: any[], role: string) {
  const triangles: any[] = [], inverse = root.matrixWorld.clone().invert();
  for (const mesh of meshes) {
    const g = mesh.geometry, p = g.attributes.position, index = g.index, count = index?.count ?? p.count;
    const matrix = inverse.clone().multiply(mesh.matrixWorld), directions = new THREE.Matrix3().setFromMatrix4(matrix);
    const attributes = Object.entries<any>(g.attributes).filter(([name]) => !['position', 'normal', 'surfaceTangent'].includes(name));
    for (let i = 0; i < count; i += 3) {
      const ids = [0, 1, 2].map(k => index ? index.getX(i + k) : i + k);
      if (['soil', 'ceramic'].includes(role)) {
        const colour = g.attributes.color, soil = colour && ids.every(id => colour.getX(id) < .4);
        if ((role === 'soil') !== !!soil) continue;
      }
      const tri = new THREE.Triangle(...ids.map(id => new THREE.Vector3().fromBufferAttribute(p, id).applyMatrix4(matrix)));
      if (tri.getArea() < 1e-14) continue;
      const material = Array.isArray(mesh.material) ? mesh.material[g.groups.find(group => i >= group.start && i < group.start + group.count)?.materialIndex ?? 0] : mesh.material;
      if (!material) throw new Error('Native triangle has no material');
      const attrs = Object.fromEntries(attributes.map(([name, attr]) => [name, ids.map(id => {
        const values = Array.from({ length: attr.itemSize }, (_, k) => attr.getComponent(id, k));
        if (name === 'tangent') {
          const t = new THREE.Vector3(...values).applyMatrix3(directions).normalize(); t.toArray(values);
          values[3] *= Math.sign(matrix.determinant());
        }
        return values;
      })]));
      triangles.push({ tri, normal: tri.getNormal(new THREE.Vector3()), mesh, material, attrs });
    }
  }
  if (!triangles.length) throw new Error(`Missing native transfer faces: ${role}`);
  return triangles;
}

function decode(THREE: any, part: any) {
  const array = (text: string, Type: any) => new Type(Uint8Array.from(atob(text), c => c.charCodeAt(0)).buffer);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(array(part.positions, Float32Array), 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(array(part.normals, Float32Array), 3));
  geometry.setIndex(new THREE.BufferAttribute(array(part.indices, part.indexType === 'u16' ? Uint16Array : Uint32Array), 1));
  return geometry;
}

function transferPart(THREE: any, part: any, templates: any[], artifact: any, detailState?: any) {
  const indexed = decode(THREE, part), g = indexed.toNonIndexed(); indexed.dispose();
  const p = g.attributes.position, n = g.attributes.normal, buckets = new Map<string, any>();
  const tri = new THREE.Triangle(), centre = new THREE.Vector3(), normal = centre.clone(), closest = centre.clone(), point = centre.clone(), bary = centre.clone();
  const built: any[] = [],colourCache=new Map<string,any>();
  const nearest=nativeFaceSearch(templates);
  g.computeBoundingBox();const radius=Math.max(Math.abs(g.boundingBox.min.x),Math.abs(g.boundingBox.max.x),Math.abs(g.boundingBox.min.z),Math.abs(g.boundingBox.max.z));
  const pottery=part.role==='ceramic'||part.role==='soil';
  // Unpatterned upholstery has no authored image to preserve. Its continuous
  // physical wrap avoids extrapolating a thin native crown triangle across a
  // new fillet (which can produce tens of metres of UV on a 78 cm chair).
  const circular=pottery||artifact.id.startsWith('barrel-chair')&&['fabric_shell','fabric_cushion'].includes(part.role);
  try {
    for (let i = 0; i < p.count; i += 3) {
      tri.a.fromBufferAttribute(p, i); tri.b.fromBufferAttribute(p, i + 1); tri.c.fromBufferAttribute(p, i + 2); tri.getMidpoint(centre); tri.getNormal(normal);
      // Broad caps retain a planar normal; the narrow authored fillets keep
      // their exported normals, avoiding interpolation wedges over whole tops.
      if (Math.abs(normal.y) > .995) for (let k = 0; k < 3; k++) n.setXYZ(i + k, 0, Math.sign(normal.y), 0);
      const best=nearest(centre,normal,closest);
      const mesh = best.mesh, key = [best.material.uuid, mesh.castShadow, mesh.receiveShadow, mesh.renderOrder, mesh.layers.mask, mesh.userData.role || '', Object.keys(best.attrs).sort().join(',')].join('/');
      if (!buckets.has(key)) buckets.set(key, { source: best, position: [], normal: [], attrs: Object.fromEntries(Object.keys(best.attrs).map(k => [k, []])) });
      const out = buckets.get(key);
      const potPeriod=best.material.userData.surfaceNoise?.period?.[0]||.06;
      const circumference=Math.max(potPeriod,Math.round(2*Math.PI*radius/potPeriod)*potPeriod);
      const potU=circular?[0,1,2].map(k=>Math.atan2(p.getX(i+k),p.getZ(i+k))*circumference/(2*Math.PI)):[];
      if(circular&&Math.max(...potU)-Math.min(...potU)>circumference/2)for(let k=0;k<3;k++)if(potU[k]<0)potU[k]+=circumference;
      for (let k = 0; k < 3; k++) {
        const v = i + k; point.fromBufferAttribute(p, v); best.tri.getBarycoord(point, bary);
        out.position.push(p.getX(v), p.getY(v), p.getZ(v)); out.normal.push(n.getX(v), n.getY(v), n.getZ(v));
        let shadeFace=best,shadeBary=bary;
        if(best.material.vertexColors&&best.attrs.color){
          const colourKey=[best.material.uuid,...[point.x,point.y,point.z,n.getX(v),n.getY(v),n.getZ(v)].map(value=>Math.round(value*1e7))].join(',');
          let cached=colourCache.get(colourKey);
          if(!cached){const direction=new THREE.Vector3().fromBufferAttribute(n,v);shadeFace=nearest(point,direction,closest,best.material);shadeBary=new THREE.Vector3();shadeFace.tri.closestPointToPoint(point,closest);shadeFace.tri.getBarycoord(closest,shadeBary);cached={face:shadeFace,bary:shadeBary};colourCache.set(colourKey,cached);}
          shadeFace=cached.face;shadeBary=cached.bary;
        }
        // Unclamped affine extension preserves the original face's UV metric
        // at newly rounded edges; only colour shade multipliers are bounded.
        for (const [name, attr] of Object.entries<any>(best.attrs)) for (let c = 0; c < attr[0].length; c++) {
          let value = bary.x * attr[0][c] + bary.y * attr[1][c] + bary.z * attr[2][c];
          if(name==='color'&&shadeFace.attrs.color){const colours=shadeFace.attrs.color;value=shadeBary.x*colours[0][c]+shadeBary.y*colours[1][c]+shadeBary.z*colours[2][c];}
          if(name==='surfaceUv'&&circular&&!best.material.map)value=Math.abs(normal.y)>.8?(c===0?point.x:-point.z):(c===0?potU[k]:point.y);
          if(name==='surfaceUv'&&part.role==='metal'&&!best.material.map){const ax=Math.abs(normal.x),ay=Math.abs(normal.y),az=Math.abs(normal.z);value=ay>=ax&&ay>=az?(c===0?point.x:-point.z):ax>=az?(c===0?-point.z*Math.sign(normal.x||1):point.y):(c===0?point.x*Math.sign(normal.z||1):point.y);}
          out.attrs[name].push(name === 'color' ? Math.max(0, Math.min(1, value)) : value);
        }
      }
    }
    for (const b of buckets.values()) {
      const material = b.source.material, source = b.source.mesh, geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(b.position, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(b.normal, 3));
      for (const [name, values] of Object.entries<any>(b.attrs)) geo.setAttribute(name, new THREE.Float32BufferAttribute(values, b.source.attrs[name][0].length));
      if (!material.vertexColors) geo.deleteAttribute('color');
      const hasUvMap = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'alphaMap', 'aoMap', 'emissiveMap', 'bumpMap', 'lightMap'].some(k => material[k]);
      const otherUvMap = ['alphaMap', 'aoMap', 'emissiveMap', 'bumpMap', 'lightMap'].some(k => material[k]);
      if ((material.userData.worldUV?.mode === 'physical' && !otherUvMap) || (!hasUvMap && material.userData.surfaceNoise?.baseShaderSafe)) geo.deleteAttribute('uv');
      if (!material.userData.surfaceNoise && material.userData.worldUV?.mode !== 'physical') geo.deleteAttribute('surfaceUv');
      for (const attr of Object.values<any>(geo.attributes)) for (const value of attr.array) if (!Number.isFinite(value)) { geo.dispose(); throw new Error('Nonfinite native attribute transfer'); }
      // Ordering matters: triangle tangents prevent tuple welding and create
      // TBN seams. Weld all retained attributes FIRST, then derive indexed TBN.
      const packed = weldHomeModel(THREE,geo,1e-7); geo.dispose();
      if (material.userData.surfaceNoise && packed.attributes.surfaceUv) addSurfaceTangents(THREE, packed);
      const compact = compactModelGeometry(THREE, packed, material, { detailState: detailState?.(material) });
      const geometry = compact.geometry;
      geometry.userData.homeSculta = { artifact: artifact.id, role: part.role, sourceSha: artifact.sourceSha, strict: artifact.strict, compaction: compact.stats };
      geometry.computeBoundingBox(); geometry.computeBoundingSphere();
      const mesh = new THREE.Mesh(geometry, material); mesh.name = source.name || `Sculta ${part.role}`;
      mesh.userData = { ...source.userData, homeSculta: { artifact: artifact.id, role: part.role } };
      mesh.castShadow = source.castShadow; mesh.receiveShadow = source.receiveShadow; mesh.renderOrder = source.renderOrder; mesh.layers.mask = source.layers.mask;
      mesh.visible = source.visible; mesh.frustumCulled = source.frustumCulled; built.push(mesh);
    }
    return built;
  } catch (error) { for (const mesh of built) mesh.geometry.dispose(); throw error; }
  finally { g.dispose(); }
}

function boundsInRoot(THREE: any, root: any, meshes: any[], local = false) {
  const bounds = new THREE.Box3(), inverse = root.matrixWorld.clone().invert(), point = new THREE.Vector3();
  for (const mesh of meshes) {
    const p = mesh.geometry.attributes.position, matrix = local ? mesh.matrix : inverse.clone().multiply(mesh.matrixWorld);
    for (let i = 0; i < p.count; i++) bounds.expandByPoint(point.fromBufferAttribute(p, i).applyMatrix4(matrix));
  }
  return bounds;
}

function refineItem(THREE: any, binding: any, artifact: any, detailState?: any) {
  const { root, roles } = binding, original = meshesOf(root), selected = new Set<any>([...roles.values()].flat());
  for (const mesh of selected) {
    if (mesh.children.length || mesh.isSkinnedMesh || mesh.isInstancedMesh || mesh.geometry.morphAttributes && Object.keys(mesh.geometry.morphAttributes).length || mesh.customDepthMaterial || mesh.customDistanceMaterial || Object.hasOwn(mesh, 'onBeforeRender') || Object.hasOwn(mesh, 'onAfterRender')) throw new Error('Refusing an interactive/custom native child');
    for (let node = mesh; node; node = node.parent) if (dynamicKeys.some(k => node.userData?.[k])) throw new Error('Refusing a dynamic native subtree');
  }
  root.updateWorldMatrix(true, true);
  if (Math.abs(root.matrixWorld.determinant()) < 1e-12) throw new Error('Singular item root transform');
  const templates = new Map([...roles].map(([role, meshes]) => [role, trianglesOf(THREE, root, meshes, role)]));
  const staged: any[] = [];
  try {
    for (const part of artifact.parts) staged.push(...transferPart(THREE, part, templates.get(part.role), artifact, detailState));
    const before = boundsInRoot(THREE, root, original), retained = original.filter(m => !selected.has(m));
    const after = boundsInRoot(THREE, root, staged, true).union(boundsInRoot(THREE, root, retained));
    const expansion = Math.max(0, ...['x', 'y', 'z'].flatMap(k => [before.min[k] - after.min[k], after.max[k] - before.max[k]]));
    if (expansion > .00501) throw new Error(`Candidate expands native envelope by ${expansion} m`);
    const removed = [...selected].map(mesh => ({ mesh, parent: mesh.parent, index: mesh.parent.children.indexOf(mesh) }));
    for (const { mesh } of removed) mesh.removeFromParent();
    for (const mesh of staged) root.add(mesh);
    replacements.set(root, { removed, added: staged, originalGeometry: new Set(original.map(m => m.geometry)), originalMeshGeometry: new Map(original.map(m => [m,m.geometry])), compactedClones: new Set<any>(), artifact: artifact.id });
    root.updateWorldMatrix(true, true);
    return { rootId: root.id, uuid: root.uuid, type: binding.type, artifact: artifact.id, sourceSha: artifact.sourceSha, removed: removed.length, added: staged.length, retained: retained.length, outwardExpansion: expansion };
  } catch (error) { for (const mesh of staged) mesh.geometry.dispose(); throw error; }
}

/** Shared entry point for the canonical surface pass and an isolated full-home
 * review. review:true explicitly selects unauthorised candidates for auditing;
 * normal use is gated by the cooked artifact's audited acceptance metadata.
 * A query of ?homeModels=native always keeps the native tree. This performs
 * initialization only and never calls bakeStatic or installs a frame callback.
 * Native roots must already be enriched; prepareHomeBindings runs beforehand.
 * Pass itemFor(root) for origin-centred isolated props. Pass reindex() when
 * swapping an already registered review tree outside the canonical pass. */
export function applyHomeSculta({ THREE, scene, roots = [], id, search = '', review = false, bindings, itemFor, detailState, reindex, types, throwOnError = false }: any) {
  const begin=performance.now();
  const report: any = { house: id, review, replaced: [], skipped: [], errors: [], metadata: HOME_SCULTA_META, ms:0, setupAlgorithm:'exact-face-bvh' };
  if (!HOME_SCULTA_HOMES.has(id)) return { ...report, enabled: false, reason: 'outside-test-homes' };
  if (new URLSearchParams(search).get('homeModels') === 'native') return { ...report, enabled: false, reason: 'native-switch' };
  for (const root of itemRoots(roots)) {
    const type = root.userData.itemType;
    if (types && !types.includes(type)) continue;
    if (replacements.has(root)) { report.skipped.push({ rootId: root.id, type, reason: 'already-applied' }); continue; }
    try {
      const { artifact, placement } = artifactFor(root, id, itemFor?.(root));
      if (!review && !homeScultaAccepted(artifact, id)) { report.skipped.push({ rootId: root.id, type, artifact: artifact.id, reason: 'acceptance-pending' }); continue; }
      const binding = bindings?.get(root) || prepared.get(root);
      if (!binding || binding.id !== id) throw new Error('Call prepareHomeBindings before native surface enrichment');
      if (binding.error) throw new Error(binding.error);
      report.replaced.push({ ...refineItem(THREE, binding, artifact, detailState), auditedPlacementMatches: placement?.auditedPlacementMatches ?? false, acceptance: artifact.acceptance });
    } catch (error) {
      report.errors.push({ rootId: root.id, type, reason: String(error.message || error) });
      if (throwOnError) { if (report.replaced.length) reindex?.(); throw error; }
    }
  }
  if (report.replaced.length) reindex?.();
  return { ...report, ms:performance.now()-begin, enabled: report.replaced.length > 0, reason: report.replaced.length ? review ? 'explicit-review' : 'audited-acceptance' : 'no-accepted-replacements' };
}

/** Optional isolated-review step AFTER real bakeStatic. Batching expands packed
 * attributes to Float32. Clone any still-shared native geometry before packing.
 * This is never a per-frame operation. */
export function compactHomeSculta({ THREE, roots = [], detailState }: any) {
  const report: any[] = [];
  for (const root of itemRoots(roots)) {
    const state = replacements.get(root); if (!state) continue;
    for (const mesh of meshesOf(root)) {
      if (Array.isArray(mesh.material)) continue;
      const compact = compactModelGeometry(THREE, mesh.geometry, mesh.material, { copy: state.originalGeometry.has(mesh.geometry), detailState: detailState?.(mesh.material) });
      if(compact.geometry!==mesh.geometry)state.compactedClones.add(compact.geometry);
      mesh.geometry = compact.geometry; report.push({ rootId: root.id, meshId: mesh.id, ...compact.stats });
    }
  }
  return report;
}

/** Review rollback: call before batching, or after restoreStatic(). Original
 * mesh/material/geometry objects and sibling ordering are restored exactly. */
export function restoreHomeSculta({ roots = [], reindex }: any) {
  let restored = 0;
  for (const root of itemRoots(roots)) {
    const state = replacements.get(root); if (!state) continue;
    for (const mesh of state.added) { mesh.removeFromParent(); mesh.geometry.dispose(); }
    for(const [mesh,geometry]of state.originalMeshGeometry)mesh.geometry=geometry;
    for(const geometry of state.compactedClones)geometry.dispose();
    for (const { mesh, parent, index } of [...state.removed].sort((a, b) => a.index - b.index)) {
      parent.add(mesh); parent.children.splice(parent.children.indexOf(mesh), 1); parent.children.splice(index, 0, mesh);
    }
    replacements.delete(root); restored++;
  }
  if (restored) reindex?.();
  return restored;
}
