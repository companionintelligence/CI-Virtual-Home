// @check-house node-test
// @check-house quick
// CPU only: use the actual page factory with its canvas textures stubbed.
// No asset build, server, browser or GPU is needed for these regressions.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import * as THREE from '../assets/vendor/three/three.module.min.js';
import { CORE_POWER_RING_INTENSITY, corePowerParts, previewCorePower, refineCores } from '../assets/core-enclosure.ts';
import { CORE_WAKE_IDS, CORE_WAKE_LABELS, CoreWakeInteraction, coreWakeTime, coreWakePowerAt, projectCoreWakeTarget } from '../assets/story/core-wake.ts';
import { powerOf } from '../assets/story/track.js';
import { attachSurfaceDetail } from '../assets/featured-surfaces.ts';
import { createSurfaceNoiseLibrary } from '../assets/surface-noise.ts';

const page = fs.readFileSync(new URL('../room-creator.html', import.meta.url), 'utf8');
const start = page.indexOf('      createCompanionCore('), end = page.indexOf('      // A cable:', start);
assert(start >= 0 && end > start, 'the real Core factory must be available');
const factory = vm.runInNewContext(`({${page.slice(start, end)}})`, { THREE, AssetFactory: {
  _coreMeshMaterial: () => new THREE.MeshStandardMaterial({ color: 0xf3f3f1 }),
  _coreMeshDepth: () => new THREE.MeshDepthMaterial(),
  _coreFinTexture: () => null, _coreGlowTexture: () => null,
} });
function core(finish = 'chalk', pose = 'prone') {
  const root = factory.createCompanionCore({ finish, pose }), scene = new THREE.Scene(); scene.add(root);
  const win = { __THREE: THREE, __houseDebug: () => ({ scene, renderer: { capabilities: { getMaxAnisotropy: () => 4 } } }) };
  return { root, scene, win, state: root.userData.core };
}
function near(actual: number, wanted: number, message = '') { assert(Math.abs(actual - wanted) < 1e-8, `${message}: ${actual} != ${wanted}`); }

test('native Core lights its unique outer bezel without featured refinement or geometry changes', () => {
  for (const finish of ['chalk', 'charcoal']) for (const pose of ['prone', 'upright']) {
    const h = core(finish, pose), parts = corePowerParts(h.root)!;
    const other = corePowerParts(core(finish, pose).root)!;
    const bezelMaterial = parts.bezel.material, bezelGeometry = parts.bezel.geometry, ledGeometry = parts.ring.geometry;
    const bezelPosition = parts.bezel.position.toArray(), ledPosition = parts.ring.position.toArray();
    const capZ = parts.button.position.z;
    assert.equal(h.root.userData.coreAssetRevision, undefined, 'exercise the unrefined native factory');
    assert.notEqual(bezelMaterial, parts.ring.material); assert.notEqual(bezelMaterial, parts.button.material);
    assert.notEqual(bezelMaterial, other.bezel.material, 'different devices never share the emitting bezel material');
    assert.equal(bezelMaterial.emissive.getHex(), parts.ring.material.emissive.getHex());
    for (const power of [0, .25, .5, 1, 1, 0, 1]) {
      h.state.setPower(power);
      near(h.state.power, power); near(bezelMaterial.emissiveIntensity, 3.2 * power); near(parts.ring.material.emissiveIntensity, 3.2 * power);
      assert.equal(parts.button.material.emissive.getHex(), 0);
      assert.equal(parts.bezel.material, bezelMaterial); assert.equal(parts.bezel.geometry, bezelGeometry); assert.equal(parts.ring.geometry, ledGeometry);
      assert.deepEqual(parts.bezel.position.toArray(), bezelPosition); assert.deepEqual(parts.ring.position.toArray(), ledPosition);
      near(parts.button.position.z, capZ);
    }
    h.state.setPower(1, true); near(parts.button.position.z, capZ - .0012, 'preserve native button travel');
    near(other.bezel.material.emissiveIntensity, 3.2, 'one device does not dim another');
  }
});

for (const finish of ['chalk', 'charcoal']) for (const pose of ['prone', 'upright']) {
  test(`${finish}/${pose}: the outer ring wakes and resets without changing the recessed/flush assembly`, () => {
    const h = core(finish, pose), initial = corePowerParts(h.root)!;
    assert(initial, 'the original model exposes the physical button');
    const ringMaterial = initial.ring.material;
    const report = refineCores(h.win, h.root);
    assert.equal(report.length, 1);
    const parts = corePowerParts(h.root)!, body = h.root.getObjectByName('chassis')!, bezel = body.getObjectByName('power bezel (flush)')!;
    const geometry = parts.ring.geometry, transform = body.matrix.toArray(), power = h.root.userData.corePower;
    assert.equal(parts.ring.material, ringMaterial, 'retain the native LED material');
    for (const [p, pressed] of [[0, false], [.1, true], [.5, false], [1, false], [1, false], [.5, true], [0, false], [NaN, false], [2, false], [-1, false]] as [number, boolean][]) {
      const level = Number.isFinite(p) ? Math.max(0, Math.min(1, p)) : 0;
      h.state.setPower(p, pressed);
      near(h.state.power, level); near(parts.ring.material.emissiveIntensity, CORE_POWER_RING_INTENSITY * level, 'outer ring emission');
      near(parts.bezel.material.emissiveIntensity, CORE_POWER_RING_INTENSITY * level, 'surrounding outer bezel emission');
      assert.equal(parts.button.material.emissive.getHex(), 0, 'the recessed cap itself stays unlit');
      near(parts.button.position.z + power.buttonHalfDepth, power.faceZ - power.recessMetres - (pressed ? power.travelMetres : 0), 'cap face');
      near(parts.ring.position.z, power.faceZ, 'flush status ring'); near(bezel.position.z, power.faceZ, 'flush bezel');
      assert.equal(parts.ring.geometry, geometry); assert.deepEqual(body.matrix.toArray(), transform);
    }
    let internals = 0;
    h.root.traverse(o => { if (o.userData.coreSurface === 'interior') { internals++; assert.equal(o.castShadow, false); assert.equal(o.receiveShadow, false); } });
    assert(internals > 20, 'retain the internals with no internal shadows');
    assert.equal(parts.button.geometry.parameters.radiusTop, .0056);
    assert.equal(parts.ring.geometry.parameters.innerRadius, .00575);
    assert.equal(parts.ring.geometry.parameters.outerRadius, .0061);
    assert.equal(parts.bezel.geometry.parameters.innerRadius, .0063);
    assert.equal(parts.bezel.geometry.parameters.outerRadius, .0072);
    assert.equal(h.root.getObjectByName('desk glow (not exported)')!.visible, false);
    const setter = h.state.setPower;
    assert.deepEqual(refineCores(h.win, h.root), []); assert.equal(h.state.setPower, setter, 'never wrap a refined Core twice');
    h.state.setPower(1); h.state.tick(.1);
    assert(h.root.getObjectByName('fan rotor')!.rotation.y > 0, 'the native fan state still runs');
    assert.equal(corePowerParts(new THREE.Group()), null);
  });
}

test('featured shader detail and material identity survive power ramps and repeated seeks', () => {
  const h = core(), ring = corePowerParts(h.root)!.ring, material = ring.material;
  const lib = createSurfaceNoiseLibrary({ THREE, resolution: 128 });
  try {
    attachSurfaceDetail(THREE, material, lib.get('plastic'));
    const compile = material.onBeforeCompile, key = material.customProgramCacheKey();
    refineCores(h.win, h.root);
    for (const p of [0, .25, 1, 0, 1]) h.state.setPower(p);
    assert.equal(ring.material, material); assert.equal(material.onBeforeCompile, compile); assert.equal(material.customProgramCacheKey(), key);
    near(material.emissiveIntensity, 3.2);
    const shader: any = { vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader, uniforms: {} };
    material.onBeforeCompile(shader, null); assert(shader.uniforms.uSurfaceDetail); assert(shader.fragmentShader.includes('surfaceDetail'));
  } finally { lib.dispose(); }
});

test('the authored wake window and exact native power inputs are valid in all five featured stories', () => {
  for (const family of ['halvorsen', 'chaudhry', 'brennan', 'iyer', 'valdivia']) {
    const bake = JSON.parse(fs.readFileSync(new URL(`../content/families/${family}.bake.json`, import.meta.url), 'utf8'));
    const beat = bake.timeline.beats.find(b => b.id === 'ftue-plug-in'), track = bake.track, power = powerOf(track);
    const time = coreWakeTime(beat, beat.t0, track.duration, power)!;
    assert(time > track.events.press && time < beat.t1);
    assert((time / track.duration - power.at) / power.ramp >= 1, 'click settles the same ramp the player uses');
    const later = Math.max(time, track.beats[beat.id].rest);
    assert.equal(coreWakeTime(beat, later, track.duration, power), later, 'paused and reduced-motion rest poses do not rewind');
    assert.deepEqual(coreWakePowerAt(later, track.duration, power), { power: 1, pressed: false });
    assert.deepEqual(coreWakePowerAt(power.at * track.duration + .15, track.duration, power), {
      power: Math.max(0, Math.min(1, ((power.at * track.duration + .15) / track.duration - power.at) / power.ramp)), pressed: true,
    });
    for (const clock of [beat.t0 - 1, beat.t1, NaN]) assert.equal(coreWakeTime(beat, clock, track.duration, power), null);
    assert.equal(coreWakeTime(beat, beat.t0, track.duration, { at: -1 }), null);
    assert.equal(coreWakeTime({ ...beat, id: 'ftue-join' }, beat.t0, track.duration, power), null);
    assert.equal(coreWakeTime({ ...beat, id: 'custom-wake', emphasis: { wake: true } }, beat.t0, track.duration, power), time);
  }
});

function projected(finish = 'chalk', pose = 'prone', w = 390, h = 844) {
  const model = core(finish, pose); refineCores(model.win, model.root);
  const ring = corePowerParts(model.root)!.ring;
  ring.updateWorldMatrix(true, false);
  const centre = ring.getWorldPosition(new THREE.Vector3()), normal = new THREE.Vector3(0, 0, 1).transformDirection(ring.matrixWorld);
  const camera = new THREE.PerspectiveCamera(50, w / h, .01, 100);
  camera.position.copy(centre).addScaledVector(normal, 1); camera.lookAt(centre); camera.updateMatrixWorld(true);
  return { ...model, ring, centre, normal, camera, viewport: { x: 0, y: 0, w, h }, bounds: { w, h } };
}

test('the physical button has at least a 44px desktop/touch target in every pose and with the phone projection shift', () => {
  for (const finish of ['chalk', 'charcoal']) for (const pose of ['prone', 'upright']) for (const [w, h] of [[1440, 900], [390, 844], [844, 390]]) {
    const p = projected(finish, pose, w, h);
    for (const shift of [0, h * .17]) {
      if (shift) { p.camera.setViewOffset(w, h, 0, shift, w, h); p.camera.updateProjectionMatrix(); }
      const rect = projectCoreWakeTarget(THREE, p.ring, p.camera, p.viewport, p.bounds)!;
      assert(rect && rect.w >= 44 && rect.h >= 44);
      const centre = p.centre.clone().project(p.camera);
      near(rect.x + rect.w / 2, (centre.x + 1) * w / 2); near(rect.y + rect.h / 2, (1 - centre.y) * h / 2);
      assert.equal(projectCoreWakeTarget(THREE, p.ring, p.camera, p.viewport, p.bounds, [rect]), null, 'never place a target over a card or player bar');
    }
    p.camera.clearViewOffset(); p.camera.position.copy(p.centre).addScaledVector(p.normal, -1); p.camera.lookAt(p.centre); p.camera.updateMatrixWorld(true);
    assert.equal(projectCoreWakeTarget(THREE, p.ring, p.camera, p.viewport, p.bounds), null, 'a button on the back cannot be clicked');
  }
  const p = projected();
  p.root.visible = false; assert.equal(projectCoreWakeTarget(THREE, p.ring, p.camera, p.viewport, p.bounds), null);
  p.root.visible = true; p.camera.lookAt(p.centre.clone().add(new THREE.Vector3(10, 0, 0))); p.camera.updateMatrixWorld(true);
  assert.equal(projectCoreWakeTarget(THREE, p.ring, p.camera, p.viewport, p.bounds), null, 'offscreen buttons have no hit area');
});

// The state tests need only native click events and a tiny DOM surface, not a
// layout engine. Live geometry/projection is tested with actual three.js above.
class ElementStub extends EventTarget {
  ownerDocument: any; tagName: string; id = ''; className = ''; type = ''; tabIndex = 0; hidden = false;
  textContent = ''; innerHTML = ''; dataset: any = {}; style: any = {}; children: ElementStub[] = []; parent: ElementStub | null = null;
  attrs = new Map<string, string>();
  constructor(doc: any, tag: string) { super(); this.ownerDocument = doc; this.tagName = tag.toUpperCase(); }
  append(...nodes: ElementStub[]) { for (const n of nodes) { n.parent = this; this.children.push(n); } }
  prepend(n: ElementStub) { n.parent = this; this.children.unshift(n); }
  after(n: ElementStub) { n.parent = this.parent; this.parent!.children.splice(this.parent!.children.indexOf(this) + 1, 0, n); }
  remove() { if (this.parent) this.parent.children = this.parent.children.filter(n => n !== this); this.parent = null; }
  querySelector(selector: string) { return this.children.find(n => selector === '.st-head' && n.className === 'st-head') || null; }
  setAttribute(k: string, v: string) { this.attrs.set(k, v); }
  removeAttribute(k: string) { this.attrs.delete(k); }
  getAttribute(k: string) { return this.attrs.get(k) ?? null; }
  focus() { this.ownerDocument.activeElement = this; }
  getBoundingClientRect() { return { left: 17, top: 23, width: 390, height: 844 }; }
}

test('native prompt and model target share one activation, reset on seek/back and remove all listeners on disposal', () => {
  const p = projected(); let activated = 0, changed = 0, returned = 0;
  const doc: any = { activeElement: null, defaultView: { matchMedia: () => ({ matches: true }) } };
  doc.createElement = (tag: string) => new ElementStub(doc, tag);
  const root = doc.createElement('div'), host = doc.createElement('div'), card = doc.createElement('div'), head = doc.createElement('div'), canvas = doc.createElement('canvas');
  head.className = 'st-head'; card.append(head); host.append(card); root.append(host);
  const ui = new CoreWakeInteraction({ THREE, ring: p.ring, camera: p.camera, canvas, root, host, card,
    activate: () => { activated++; return 10; }, changed: () => { changed++; }, returnFocus: () => { returned++; },
    preview: () => previewCorePower(p.root, { power: 1, pressed: false }),
    reduced: false, rampMs: 1500, now: () => 0, requestDraw() {}, complete() {},
  });
  assert.equal(ui.button.id, CORE_WAKE_IDS.button); assert.equal(ui.button.type, 'button'); assert.equal(ui.button.children[0].textContent, CORE_WAKE_LABELS.touch);
  assert.equal(ui.target.tabIndex, -1); assert.equal(ui.target.getAttribute('aria-label'), 'Wake the Core');
  assert.equal(card.children[1], ui.prompt, 'the prompt precedes the narration in the measured card');
  const click = (el: any) => el.dispatchEvent(new Event('click', { cancelable: true }));
  ui.tick(true, 10, []); assert.equal(ui.target.hidden, false);
  click(ui.button); click(ui.target); assert.equal(activated, 1); assert.equal(ui.button.getAttribute('aria-disabled'), 'true'); assert.equal(ui.target.hidden, true);
  ui.tick(true, 9, []); assert.equal(ui.button.getAttribute('aria-disabled'), null, 'rewinding resets the action');
  ui.target.focus(); click(ui.target); assert.equal(activated, 2); assert.equal(doc.activeElement, ui.button, 'a hidden physical target hands focus to the equivalent button');
  ui.tick(true, 9.1, [], true); click(ui.button); assert.equal(activated, 2, 'cannot activate while seeking');
  ui.tick(true, 9.1, []); click(ui.button); assert.equal(activated, 3, 'the action is available again after a seek');
  ui.reset(); ui.tick(false, 9.1, []); click(ui.button); assert.equal(activated, 3, 'inactive beats cannot activate');
  ui.button.focus(); ui.dispose(); ui.dispose();
  assert.equal(returned, 1); assert.equal(host.children.length, 1); assert.equal(card.children.length, 1);
  click(ui.button); click(ui.target); assert.equal(activated, 3); assert(changed >= 4, 'state changes request card remeasurement');
});

function wakeFixture(reduced = false) {
  const model = projected(), parts = corePowerParts(model.root)!, native = model.state.setPower;
  const doc: any = { activeElement: null, defaultView: { matchMedia: () => ({ matches: false }) } };
  doc.createElement = (tag: string) => new ElementStub(doc, tag);
  const root = doc.createElement('div'), host = doc.createElement('div'), card = doc.createElement('div'), canvas = doc.createElement('canvas');
  host.append(card); root.append(host);
  let now = 0, clock = 0, playing = false, completed = 0, draws = 0;
  const ui = new CoreWakeInteraction({ THREE, ring: parts.bezel, camera: model.camera, canvas, root, host, card,
    activate: () => { playing = false; return clock; },
    preview: () => previewCorePower(model.root, { power: model.state.power, pressed: false }, () => !playing),
    reduced, rampMs: 1500, now: () => now, requestDraw: () => { draws++; }, complete: () => { completed++; }, changed() {}, returnFocus() {},
  });
  return { ...model, parts, native, ui,
    get completed() { return completed; }, get draws() { return draws; }, get playing() { return playing; },
    setPlaying(on: boolean) { playing = on; },
    tick(at: number, ms = now, on = true, seeking = false) { now = ms; clock = at; ui.tick(on, clock, [], seeking, playing); },
    click() { ui.button.dispatchEvent(new Event('click', { cancelable: true })); },
  };
}

test('paused rest really transitions from off to lit at a fixed story clock in all five homes', t => {
  const readings = [];
  for (const family of ['halvorsen', 'chaudhry', 'brennan', 'iyer', 'valdivia']) {
    const bake = JSON.parse(fs.readFileSync(new URL(`../content/families/${family}.bake.json`, import.meta.url), 'utf8'));
    const rest = bake.track.beats['ftue-plug-in'].rest, power = powerOf(bake.track);
    const h = wakeFixture(), authored = coreWakePowerAt(rest, bake.track.duration, power);
    h.state.setPower(authored.power, authored.pressed);
    const nativePower = h.state.power;
    h.tick(rest);
    near(h.state.power, 0); near(h.parts.ring.material.emissiveIntensity, 0); near(h.parts.bezel.material.emissiveIntensity, 0);
    assert.equal(h.ui.prompt.dataset.state, 'waiting');
    const before = h.state.power;
    h.click(); near(h.state.power, 0); assert.equal(h.playing, false);
    h.tick(rest, 750); near(h.state.power, .5); near(h.parts.bezel.material.emissiveIntensity, 1.6);
    // A native redraw at the same story frame must not flash back to full power.
    h.state.setPower(authored.power, authored.pressed); near(h.state.power, .5);
    h.tick(rest, 1500); near(h.state.power, 1); near(h.parts.ring.material.emissiveIntensity, 3.2); near(h.parts.bezel.material.emissiveIntensity, 3.2);
    assert.equal(h.completed, 1); assert.equal(h.ui.prompt.dataset.state, 'awake'); assert(h.draws >= 3);
    readings.push({ family, rest, authoredPower: nativePower, beforeClick: before, afterClick: h.state.power,
      statusEmission: h.parts.ring.material.emissiveIntensity, outerBezelEmission: h.parts.bezel.material.emissiveIntensity });
    h.ui.dispose(); assert.equal(h.state.setPower, h.native); near(h.state.power, authored.power);
  }
  t.diagnostic(JSON.stringify(readings));
});

test('reduced motion changes from off to lit immediately without a clock move or a running animation', () => {
  const h = wakeFixture(true), clock = 23.253;
  h.tick(clock); near(h.state.power, 0); h.click(); near(h.state.power, 1); near(h.parts.bezel.material.emissiveIntensity, 3.2);
  assert.equal(h.completed, 1); assert.equal(h.playing, false);
  const draws = h.draws; h.tick(clock, 5000); assert.equal(h.draws, draws, 'no animation remains after the reduced-motion click');
  h.ui.dispose(); assert.equal(h.state.setPower, h.native);
});

test('playback keeps the authored wake, a playing click pauses in place, and Play releases the preview before the next director tick', () => {
  const h = wakeFixture(); h.setPlaying(true);
  for (const [clock, power] of [[10, 0], [11, .5], [12, 1]]) {
    h.state.setPower(power); h.tick(clock);
    near(h.state.power, power); near(h.parts.bezel.material.emissiveIntensity, power * 3.2);
    assert.equal(h.state.setPower, h.native, 'ordinary playback never installs an override');
  }
  h.click(); assert.equal(h.playing, false); near(h.state.power, 0);
  h.tick(12, 750); near(h.state.power, .5);
  h.setPlaying(true); h.state.setPower(.35, true);
  near(h.state.power, .35); assert.equal(h.state.setPower, h.native, 'Play immediately restores authored control');
  h.tick(12.1, 1000); near(h.state.power, .35); assert.equal(h.completed, 0);
  h.ui.dispose();
});

test('seek, beat exit and disposal release the latest native power and button state, including a mid-ramp cancellation', () => {
  const h = wakeFixture(); h.tick(20); h.click(); h.tick(20, 450); near(h.state.power, .3);
  h.state.setPower(.8, true); near(h.state.power, .3);
  h.tick(20.2, 500, true, true);
  near(h.state.power, .8); assert.equal(h.state.setPower, h.native); assert.equal(h.completed, 0);
  const p = h.root.userData.corePower;
  near(h.parts.button.position.z + p.buttonHalfDepth, p.faceZ - p.recessMetres - p.travelMetres, 'restore native pressed state');
  h.tick(20.2, 600); near(h.state.power, 0); h.click(); h.tick(20.2, 1100); near(h.state.power, 1 / 3);
  h.state.setPower(.6, false); h.tick(20.2, 1150, false);
  near(h.state.power, .6); assert.equal(h.state.setPower, h.native, 'leaving the beat releases the preview');
  h.tick(20.2, 1200); h.click(); h.tick(20.2, 1300);
  h.ui.dispose(); near(h.state.power, .6); assert.equal(h.state.setPower, h.native);
  h.ui.tick(true, 20.2, [], false, false); near(h.state.power, .6, 'disposed interactions cannot relight or turn off another beat');
});
