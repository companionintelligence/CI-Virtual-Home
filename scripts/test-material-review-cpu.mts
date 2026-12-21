// @check-house quick
// @check-house node-test
// CPU-only review API + persistence regressions. No server, browser or GPU.
// node --experimental-strip-types --test scripts/test-material-review-cpu.mts
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import vm from 'node:vm';
import test from 'node:test';
import * as THREE from '../assets/vendor/three/three.module.min.js';

const apiSource = stripTypeScriptTypes(fs.readFileSync(new URL('../assets/material-review.ts', import.meta.url), 'utf8'))
  .replace(/^import .*;\n/gm, '').replace('export function createMaterialReview', 'function createMaterialReview');
const uiSource = fs.readFileSync(new URL('../reference/design/featured-surfaces-2026-12-20/materials.js', import.meta.url), 'utf8');
const viewerSource = fs.readFileSync(new URL('../assets/viewer.ts', import.meta.url), 'utf8');
const previewSource = stripTypeScriptTypes(viewerSource.slice(viewerSource.indexOf('      // Material review preview callbacks:'), viewerSource.indexOf('      // End material review preview callbacks.')));
const plain = (value: any) => JSON.parse(JSON.stringify(value));
const bounds = () => ({ isEmpty: () => false, clone: bounds });
const digest = (text: string) => { let h = 2166136261; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619); return (h >>> 0).toString(16).padStart(8, '0'); };
// Frozen v1 identity input for these untextured-color / one-pixel-normal fixtures.
const legacyID = (m: any, preset: string) => digest(JSON.stringify([preset, m.type, m.color.getHex(), m.roughness, m.metalness, m.opacity, '', m.normalMap ? digest('normal""127,127;') : '', m.userData.worldUV]));
function fixture() {
  const detailStates = new Map(), uses: any[] = [], uvUpdates: any[] = [], lights: any[] = [], focuses: any[] = [];
  const THREE = { RGFormat: 2, RedFormat: 1 }, scene = { traverse(fn: any) { for (const use of uses) for (const item of use.items) fn(item.mesh); } };
  let draws = 0;
  const context = vm.createContext({
    surfaceMaterials: () => uses, surfaceDetailState: (m: any) => detailStates.get(m),
    updateWorldUV: (m: any, patch: any) => { m.userData.worldUV = { ...patch, period: [...patch.period] }; uvUpdates.push(patch); },
    updateSurfaceDetail: (m: any, patch: any) => { const state = detailStates.get(m); if (state) Object.assign(state, { lastPatch: patch, uniforms: { uSurfaceDetailParams: { value: { x: patch.strength } } } }); },
  });
  vm.runInContext(`${apiSource}\nglobalThis.createReview = createMaterialReview;`, context);
  function material({ preset = 'paint', base = false, detail = false, special = '', geometry = [] as any[] } = {}) {
    const m: any = {
      isMaterial: true, isMeshStandardMaterial: special !== 'screen', type: special === 'screen' ? 'MeshBasicMaterial' : 'MeshStandardMaterial',
      userData: {}, color: { getHex: () => 0x808080, getHexString: () => '808080' }, roughness: special === 'screen' ? undefined : 0.5, metalness: 0,
      opacity: special === 'glass' ? 0.5 : 1, transparent: special === 'glass', emissive: { getHex: () => special === 'emissive' ? 0xffffff : 0 }, emissiveIntensity: 1,
      normalScale: { x: base ? 0.6 : 1, y: base ? 0.6 : 1, set(x: number, y: number) { this.x = x; this.y = y; } },
    };
    const texture = { name: 'normal', image: { data: new Uint8Array([127, 127, 255, 255]), width: 1, height: 1 } };
    if (base) m.normalMap = texture;
    if (preset === 'wood-grain') { m.userData.surfaceRecipe = { source: 'coupled-height' }; m.userData.worldUV = { period: [0.5, 0.7], rotation: 0.2 }; }
    if (detail) detailStates.set(m, { set: { normalMap: texture, parameters: { grainScale: .00035 } }, uniforms: { uSurfaceDetailParams: { value: { x: 0.25 } } } });
    const items = (geometry.length ? geometry : [null]).map((geometryCoverage: any) => ({ asset: 'fixture', bounds: bounds(), geometryCoverage, mesh: { isMesh: true, name: 'part', visible: true, material: m, geometry: { userData: {} }, userData: {} } }));
    uses.push({ material: m, preset, items });
    return m;
  }
  const create = () => context.createReview({ THREE, scene, requestDraw: () => draws++, focus: (...args: any[]) => focuses.push(args), inspectLight: (...args: any[]) => lights.push(args) });
  return { material, create, detailStates, uvUpdates, lights, focuses, uses, draws: () => draws };
}

test('fine grain uses the primary normal control, supports legacy patches and keeps the v1 field bounded', () => {
  const f = fixture(), m = f.material({ detail: true }), api = f.create(), original = api.inventory()[0];
  assert.equal(original.normalSource, 'fine'); assert.equal(original.supports.normalStrength, true); assert.equal(original.supports.detailStrength, false);
  assert.equal(original.defaults.normalStrength, 0.25);
  let updated = api.update(original.id, { normalStrength: 1.6 });
  assert.equal(updated.controls.normalStrength, 1.6); assert.equal(updated.controls.detailStrength, 1);
  assert.equal(f.detailStates.get(m).uniforms.uSurfaceDetailParams.value.x, 1.6); assert.equal(m.normalScale.x, 1);
  updated = api.update(original.id, { detailStrength: 0.4 });
  assert.equal(updated.controls.normalStrength, 0.4); assert.equal(f.detailStates.get(m).uniforms.uSurfaceDetailParams.value.x, 0.4);
  updated = api.update(original.id, { detailStrength: 0.2, normalStrength: 1.7 });
  assert.equal(updated.controls.normalStrength, 1.7); assert.equal(updated.controls.detailStrength, 1);
  updated = api.update(original.id, { normalStrength: 0 }); assert.equal(updated.coverage.normals.applied, 1); assert.equal(updated.coverage.normals.active, 0);
  assert.deepEqual(plain(api.reset(original.id).controls), plain(original.defaults));
  assert.equal(f.detailStates.get(m).uniforms.uSurfaceDetailParams.value.x, 0.25);
});

test('base normals retain independent additional detail, stable IDs, and linked UV updates', () => {
  const f = fixture(), wood = f.material({ preset: 'wood-grain', base: true }), extra = f.material({ base: true, detail: true }), api = f.create();
  const originals = api.inventory(), w = originals.find((x: any) => x.preset === 'wood-grain'), b = originals.find((x: any) => x.id !== w.id);
  assert.equal(w.id, legacyID(wood, 'wood-grain')); assert.equal(b.id, legacyID(extra, 'paint'), 'saved v1 material IDs remain exact');
  assert.equal(w.normalSource, 'matched'); assert.equal(b.normalSource, 'authored'); assert.equal(b.supports.detailStrength, true);
  api.update(w.id, { normalStrength: 1.1, textureScale: 1.75, rotation: 37 });
  assert.equal(wood.normalScale.x, 1.1); assert.equal(wood.normalScale.y, 1.1);
  assert.deepEqual(plain(wood.userData.worldUV.period), [0.5 * 1.75, 0.7 * 1.75]);
  assert.equal(wood.userData.worldUV.rotation, 0.2 + 37 * Math.PI / 180);
  api.update(b.id, { normalStrength: 0.9, detailStrength: 0.7, textureScale: 1.2, rotation: -23 });
  assert.equal(extra.normalScale.x, 0.9); assert.equal(f.detailStates.get(extra).lastPatch.strength, 0.7);
  assert.equal(f.detailStates.get(extra).lastPatch.scale, 1.2); assert.equal(f.detailStates.get(extra).lastPatch.rotation, -23 * Math.PI / 180);
  const beforeIDs = originals.map((x: any) => x.id).sort();
  // The production identity input is unchanged: controls, coverage and source metadata never enter it.
  api.reset(w.id); api.reset(b.id);
  assert.deepEqual(plain(f.create().inventory().map((x: any) => x.id).sort()), plain(beforeIDs));
});

test('coverage counts added bevels separately from rounded, sharp and unsupported geometry; radius is world metres', () => {
  const f = fixture();
  f.material({ detail: true, geometry: [
    { bevel: 'added', radiusWorld: 0.0025, reason: 'box' },
    { bevel: 'added', radiusWorld: 0.006, reason: 'affine-box' },
    { bevel: 'existing-rounded', reason: 'round surface' },
    { bevel: 'sharp', reason: 'architecture excluded' },
    { bevel: 'unsupported', reason: 'unsupported topology' },
    null, null,
  ] });
  // A real geometry tag is evidence; a type/name containing "rounded" is not.
  f.uses[0].items[5].mesh.geometry.userData.surfaceBevel = { radiusWorld: 0.003, shape: 'box' };
  f.uses[0].items[6].mesh.name = 'rounded-looking-but-unsupported';
  const entry = f.create().inventory()[0], { normals: n, bevels: b } = entry.coverage;
  assert.equal(n.applied, 7); assert.equal(n.fine, 7);
  assert.deepEqual(plain([b.added, b.existingBeveled, b.existingRounded, b.sharp, b.unsupported, b.unknown]), [2, 1, 1, 1, 1, 1]);
  assert.equal(b.radiusWorldMin, 0.0025); assert.equal(b.radiusWorldMax, 0.006); assert.equal(b.radiusWorldCount, 3);
  assert.ok(b.reasons.some((x: any) => x.reason === 'unsupported topology' && x.count === 1));
  assert.ok(b.reasons.some((x: any) => x.reason === 'architecture excluded' && x.count === 1));
  const ui = uiHarness(); ui.renderCoverage(ui.apiItem(entry));
  const text = ui.elements.get('bevel-coverage').textContent;
  assert.match(text, /New bevels: 2.*Bevel present: 1.*Already rounded: 1.*Unsupported: 1/);
  assert.match(text, /World radius: 2\.5–6 mm \(3 uses measured\)/);
  assert.match(ui.elements.get('coverage-reasons').textContent, /unsupported topology \(1\)/);
});

test('glass, light and display surfaces have purposeful N/A reasons', () => {
  for (const special of ['glass', 'emissive', 'screen']) {
    const f = fixture(); f.material({ special }); const item = f.create().inventory()[0];
    assert.equal(item.normalSource, 'none'); assert.equal(item.supports.normalStrength, false); assert.equal(item.supports.detailStrength, false);
    assert.equal(item.coverage.normals.none, 1); assert.match(item.normalReason, /not applicable/);
    assert.equal(item.coverage.normals.reasons[0].reason, item.normalReason);
  }
});

test('whole-asset focus, detail focus and optional inspection light forward their separate contracts', () => {
  const f = fixture(); f.material({ detail: true }); const api = f.create(), id = api.inventory()[0].id;
  assert.equal(f.lights.length, 0, 'lighting is off by default');
  assert.equal(api.focus(id), true); assert.equal(f.focuses[0].length, 1, 'whole-asset focus keeps the old callback shape');
  api.focus(id, { detail: true }); assert.equal(f.focuses[1][1].detail, true); assert.equal(f.focuses[1][1].mesh, f.uses[0].items[0].mesh);
  assert.equal(f.focuses[1][1].normalSource, 'fine'); assert.equal(f.focuses[1][1].grainMetres, .00035);
  assert.equal(api.setInspectionLighting(true), true); assert.equal(f.lights[0][0], true); assert.ok(f.lights[0][1]);
  api.focus(id); assert.equal(f.lights.length, 2, 'focus updates the inspection target');
  assert.equal(api.setInspectionLighting(false), false); assert.equal(f.lights[2][0], false);
});

function uiHarness() {
  const elements = new Map();
  const element = (id: string) => { if (!elements.has(id)) elements.set(id, { dataset: {}, addEventListener() {} }); return elements.get(id); };
  const context: any = vm.createContext({
    location: { protocol: 'http:' }, document: { getElementById: element, addEventListener() {} }, window: { addEventListener() {} },
    // Stop before startup; exercise the actual whitelist and restore functions without any I/O.
  });
  vm.runInContext(uiSource.replace('  readLocal();', '  globalThis.reviewTest = { apiItem, validateReview, mergeReview, restoreInventory, readControls, renderCoverage, savedRecord }; return;\n  readLocal();'), context);
  return { ...context.reviewTest, elements };
}
function payload(record: any): any {
  return { schema: 'ci.house-material-review', version: 1, homes: { lakecabin: { selectedMaterialId: record.id, updatedAt: null, materials: { [record.id]: record } } } };
}
test('v1 restore/import promotes legacy grain strength and preserves existing notes/status and unrelated records', async () => {
  const f = fixture(); f.material({ detail: true }); const api = f.create(), fresh = plain(api.inventory()[0]), ui = uiHarness();
  const legacy: any = { ...fresh, controls: { ...fresh.controls, normalStrength: 0, detailStrength: 0.25 }, supports: { ...fresh.supports, normalStrength: false, detailStrength: true }, comment: 'Previous note: café / 木材', status: 'Needs changes', updatedAt: '2026-12-19T10:00:00.000Z' };
  delete legacy.normalSource; delete legacy.normalReason; delete legacy.coverage;
  const incoming = payload(legacy);
  incoming.homes.lakecabin.materials.other = { ...legacy, id: 'other', comment: 'Keep this other note.', status: 'Approved' };
  ui.mergeReview(ui.validateReview(incoming), true);
  // Change the actual value so migration must call the real API; do not rely on the default coincidentally matching.
  const current = api.update(fresh.id, { normalStrength: 0.8 });
  const restored = await ui.restoreInventory(api, [ui.apiItem(current)], 'lakecabin', 0);
  assert.equal(restored[0].controls.normalStrength, 0.25); assert.equal(restored[0].supports.normalStrength, true); assert.equal(restored[0].supports.detailStrength, false);
  const saved = ui.savedRecord('lakecabin', fresh.id);
  assert.equal(saved.comment, legacy.comment); assert.equal(saved.status, legacy.status); assert.equal(saved.updatedAt, legacy.updatedAt); assert.equal(saved.normalSource, 'fine');
  assert.equal(ui.savedRecord('lakecabin', 'other').comment, 'Keep this other note.'); assert.equal(ui.savedRecord('lakecabin', 'other').status, 'Approved');
  // Capability flags identify legacy records even if a producer already added source metadata.
  ui.mergeReview(ui.validateReview(payload({ ...legacy, normalSource: 'fine', controls: { ...legacy.controls, detailStrength: 0.55 } })), true);
  const taggedLegacy = await ui.restoreInventory(api, [ui.apiItem(api.inventory()[0])], 'lakecabin', 0);
  assert.equal(taggedLegacy[0].controls.normalStrength, 0.55);
  assert.equal(ui.savedRecord('lakecabin', fresh.id).comment, legacy.comment);
  // Re-import a new fine-primary record above 1. The legacy detail field stays valid and never overrides it.
  const strong = { ...saved, controls: { ...saved.controls, normalStrength: 1.65, detailStrength: 1 } };
  ui.mergeReview(ui.validateReview(payload(strong)), true);
  const again = await ui.restoreInventory(api, [ui.apiItem(api.inventory()[0])], 'lakecabin', 0);
  assert.equal(again[0].controls.normalStrength, 1.65); assert.equal(again[0].controls.detailStrength, 1);
  assert.equal(ui.savedRecord('lakecabin', fresh.id).comment, legacy.comment);
  assert.doesNotThrow(() => ui.validateReview(payload(ui.savedRecord('lakecabin', fresh.id))));
  assert.throws(() => ui.validateReview(payload({ ...strong, controls: { ...strong.controls, detailStrength: 1.65 } })), /Invalid detailStrength/);
  ui.renderCoverage(again[0]);
  assert.match(ui.elements.get('normal-coverage').textContent, /1 \/ 1 uses.*Fine grain: 1/);
});

test('a failed legacy restore retains the original saved settings and feedback for retry', async () => {
  const f = fixture(); f.material({ detail: true }); const api = f.create(), fresh = api.inventory()[0], ui = uiHarness();
  const old = { ...fresh, normalSource: null, controls: { ...fresh.controls, normalStrength: 0, detailStrength: 0.7 }, supports: { ...fresh.supports, normalStrength: false, detailStrength: true }, comment: 'Do not lose this.', status: 'Approved', updatedAt: null };
  ui.mergeReview(ui.validateReview(payload(old)), true);
  await ui.restoreInventory({ update() { throw new Error('temporary failure'); } }, [ui.apiItem(fresh)], 'lakecabin', 0);
  const retained = ui.savedRecord('lakecabin', fresh.id);
  assert.equal(retained.controls.detailStrength, 0.7); assert.equal(retained.controls.normalStrength, 0); assert.equal(retained.comment, old.comment); assert.equal(retained.status, old.status);
});

function previewHarness(scene = new THREE.Scene()) {
  const camera = new THREE.PerspectiveCamera(42, 1, .2, 160), calls: any[] = [];
  camera.position.set(4, 3, 6);
  const controls = { target: new THREE.Vector3(), minDistance: .25, update() { assert.ok(camera.position.distanceTo(this.target) >= this.minDistance - 1e-6, 'OrbitControls must allow the requested preview distance'); camera.updateMatrixWorld(true); } };
  const context: any = vm.createContext({
    THREE, camera, controls, api: { scene, houseInside: () => true }, window: {}, dirty: false, demoDirty: false,
    createMaterialReview: (options: any) => options,
    enterFly: () => calls.push('fly'), setPath: (...args: any[]) => calls.push(['path', ...args]), setCutaway: (value: boolean) => calls.push(['cutaway', value]),
  });
  vm.runInContext(previewSource, context);
  return { scene, camera, controls, calls, callbacks: context.window.__houseMaterialReview };
}
function retainedSurface(geometry = new THREE.BoxGeometry(2, .06, 1.2)) {
  const parent = new THREE.Group(), mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial());
  parent.position.set(7, 1.7, -3); parent.rotation.set(.12, .63, -.07); parent.scale.set(-1.2, .7, 1.6);
  mesh.position.set(.3, .2, -.1); mesh.rotation.set(.05, -.2, .04); parent.add(mesh); parent.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(mesh, true), matrix = mesh.matrixWorld.toArray();
  parent.remove(mesh); geometry.dispose(); // exactly the retained CPU geometry / detached transform contract
  return { mesh, box, matrix };
}
function assertSurfaceCloseup(h: any, source: any, standoff = .22) {
  const target = h.controls.target, distance = h.camera.position.distanceTo(target);
  assert.ok(Math.abs(distance - standoff) < 1e-6, `macro surface standoff ${distance}`); assert.equal(h.camera.near, .01);
  assert.equal(h.controls.minDistance, .05);
  const ray = new THREE.Raycaster(h.camera.position, target.clone().sub(h.camera.position).normalize(), 0, distance + .01);
  const hit = ray.intersectObject(source.mesh, false)[0];
  assert.ok(hit, 'camera remains outside the original surface'); assert.ok(hit.point.distanceTo(target) < 1e-6, 'target is the first actual surface, not the bounds centre');
  assert.ok(hit.distance > h.camera.near + .05, 'macro surface clears the preview near plane');
  assert.deepEqual(source.mesh.matrixWorld.toArray(), source.matrix, 'detached matrixWorld is never recomputed'); assert.equal(source.mesh.parent, null);
  return hit;
}

test('viewer keeps the original whole-asset focus path and safely falls back when no detail hit exists', () => {
  const h = previewHarness(), source = retainedSurface(), center = source.box.getCenter(new THREE.Vector3()), size = source.box.getSize(new THREE.Vector3());
  const originalPosition = center.clone().addScaledVector(new THREE.Vector3(0, .65, 1).normalize(), Math.max(.35, size.length() * 1.1));
  h.callbacks.focus(source.box);
  assert.ok(h.controls.target.distanceTo(center) < 1e-10); assert.ok(h.camera.position.distanceTo(originalPosition) < 1e-10);
  assert.deepEqual(h.calls, ['fly', ['path', false, false], ['cutaway', true]]);
  h.callbacks.focus(source.box, { detail: true, mesh: { geometry: new THREE.BufferGeometry() } });
  assert.ok(h.camera.position.distanceTo(originalPosition) < 1e-10); assert.ok(h.controls.target.distanceTo(center) < 1e-10);
  assert.equal(h.scene.children.length, 0, 'off-default inspection lighting allocates no scene lights');
});

test('preview macro uses 90 mm for fine grain and restores the native near plane on normal focus or fallback', () => {
  const h = previewHarness(), source = retainedSurface();
  h.callbacks.focus(source.box, { detail: true, mesh: source.mesh, normalSource: 'fine', grainMetres: .00035 });
  assertSurfaceCloseup(h, source, .09);
  h.callbacks.focus(source.box); assert.equal(h.camera.near, .2, 'ordinary focus restores the original public-view near plane'); assert.equal(h.controls.minDistance, .25);
  h.callbacks.focus(source.box, { detail: true, mesh: source.mesh, grainMetres: .00035 }); assertSurfaceCloseup(h, source, .09);
  h.callbacks.focus(source.box, { detail: true }); assert.equal(h.camera.near, .2, 'failed macro also restores the native near plane');
  h.callbacks.focus(source.box, { detail: true, mesh: source.mesh, normalSource: 'matched' }); assertSurfaceCloseup(h, source, .22);
  h.callbacks.focus(source.box); assert.equal(h.camera.near, .2);
});

test('viewer close-up raycasts detached, disposed CPU geometry with rotated, scaled and reflected parent transforms', () => {
  const h = previewHarness(), source = retainedSurface();
  const originalPositions = Array.from(source.mesh.geometry.attributes.position.array);
  h.callbacks.focus(source.box, { detail: true, mesh: source.mesh }); assertSurfaceCloseup(h, source);
  assert.deepEqual(Array.from(source.mesh.geometry.attributes.position.array), originalPositions, 'source vertices stay unchanged');
});

test('viewer close-up reaches a hollow surface when all centre rays pass through empty bounds', () => {
  const h = previewHarness(), geometry = new THREE.TorusGeometry(1, .06, 8, 32);
  geometry.rotateX(Math.PI / 2);
  const source = retainedSurface(geometry), center = source.box.getCenter(new THREE.Vector3());
  h.callbacks.focus(source.box);
  const centerRay = new THREE.Raycaster(h.camera.position, center.clone().sub(h.camera.position).normalize());
  assert.equal(centerRay.intersectObject(source.mesh, false).length, 0, 'bounds-centre aim really misses the hollow object');
  h.callbacks.focus(source.box, { detail: true, mesh: source.mesh }); assertSurfaceCloseup(h, source);
  assert.ok(h.controls.target.distanceTo(center) > .5);
});

test('viewer close-up chooses a clear final approach around an opaque obstruction', () => {
  const h = previewHarness(), source = retainedSurface();
  h.callbacks.focus(source.box, { detail: true, mesh: source.mesh });
  const previous = h.camera.position.clone(), obstruction = new THREE.Mesh(new THREE.SphereGeometry(.09, 12, 8), new THREE.MeshStandardMaterial());
  obstruction.position.copy(previous).lerp(h.controls.target, .25); h.scene.add(obstruction); h.scene.updateMatrixWorld(true);
  h.callbacks.focus(source.box, { detail: true, mesh: source.mesh }); assertSurfaceCloseup(h, source);
  assert.ok(previous.distanceTo(h.camera.position) > .01, 'blocked initial approach is rejected');
  const distance = h.camera.position.distanceTo(h.controls.target), ray = new THREE.Raycaster(h.camera.position, h.controls.target.clone().sub(h.camera.position).normalize(), 0, distance - .01);
  assert.equal(ray.intersectObject(obstruction, false).length, 0);
});

test('viewer inspection lights are lazy, unshadowed helpers that graze the actual focus surface and follow focus', () => {
  const h = previewHarness(), source = retainedSurface();
  h.callbacks.inspectLight(false); assert.equal(h.scene.children.length, 0);
  h.callbacks.focus(source.box, { detail: true, mesh: source.mesh });
  const hit = assertSurfaceCloseup(h, source), target = h.controls.target.clone();
  h.callbacks.inspectLight(true, source.box); // API supplies bounds again after detail focus; keep the true surface target.
  const rig = h.scene.getObjectByName('viewer: material inspection'); assert.ok(rig?.visible);
  const key = rig.children[0], fill = rig.children[2];
  rig.traverse((node: any) => assert.equal(node.userData.isHelper, true));
  assert.equal(key.isDirectionalLight, true); assert.equal(fill.isDirectionalLight, true); assert.equal(key.castShadow, false); assert.equal(fill.castShadow, false);
  assert.ok(key.target.position.distanceTo(target) < 1e-10);
  const normal = hit.face.normal.clone().applyMatrix3(new THREE.Matrix3().getNormalMatrix(source.mesh.matrixWorld)).normalize();
  const grazing = Math.abs(key.position.clone().sub(target).normalize().dot(normal)); assert.ok(grazing > .15 && grazing < .4, `grazing incidence ${grazing}`);
  h.callbacks.focus(source.box); assert.ok(key.target.position.distanceTo(source.box.getCenter(new THREE.Vector3())) < 1e-10);
  h.callbacks.inspectLight(false); assert.equal(rig.visible, false); h.callbacks.focus(source.box); assert.equal(rig.visible, false);
  h.callbacks.inspectLight(true); assert.equal(h.scene.children.filter((node: any) => node.userData.materialReviewLighting).length, 1, 'toggles reuse the helper rig');
  previewHarness(h.scene); assert.equal(h.scene.children.filter((node: any) => node.userData.materialReviewLighting).length, 0, 'new review removes previous-house inspection lights');
});
