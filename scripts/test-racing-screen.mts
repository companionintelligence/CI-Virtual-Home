// @check-house node-test
// @check-house quick
// CPU only. Exercise the real wall-TV factory, viewer batching, authored Iyer
// track and THREE geometry; no derived build, browser or GPU is needed.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import * as THREE from '../assets/vendor/three/three.module.min.js';
import { mountRacingScreen, racingScreenPose, RACING_STOP } from '../assets/story/racing-screen.ts';
import { bakeStatic, restoreStatic } from '../assets/viewer-batch.ts';
import { trackFrameAt } from '../assets/story/track.js';

const read = (rel: string) => fs.readFileSync(new URL(rel,import.meta.url),'utf8');
const story = JSON.parse(read('../content/families/iyer.json'));
const bake = JSON.parse(read('../content/families/iyer.bake.json'));
const scripted = story.beats.find(b => b.id === RACING_STOP.beat);
const beat = { ...scripted, ...bake.timeline.beats.find(b => b.id === scripted.id), rest: bake.track.beats[scripted.id].rest };
const page = read('../room-creator.html'), start = page.indexOf('      createWallTV('), end = page.indexOf('      // 53.',start);
assert(start >= 0 && end > start, 'use the actual TV factory');
const factory = vm.runInNewContext(`({${page.slice(start,end)}})`,{ THREE });
class DocumentStub extends EventTarget {
  hidden = false; listeners = 0;
  addEventListener(...args: Parameters<EventTarget['addEventListener']>) { this.listeners++; super.addEventListener(...args); }
  removeEventListener(...args: Parameters<EventTarget['removeEventListener']>) { this.listeners--; super.removeEventListener(...args); }
}
function setup(batch = false) {
  const scene = new THREE.Scene();
  const texture = new THREE.CanvasTexture({ width: 1024, height: 576 }); texture.colorSpace = THREE.SRGBColorSpace;
  const tv = factory.createWallTV(1.36,.79,texture);
  Object.assign(tv.userData,{ itemType: 'wall-tv', room: RACING_STOP.room, generated: true });
  tv.position.set(2.295,4.77,3.105); tv.rotation.y = .31; tv.scale.set(1.1,.9,1);
  scene.add(tv); scene.updateMatrixWorld(true);
  if (batch) bakeStatic(THREE,scene);
  let face: any;
  tv.traverse(o => { if (o.isMesh && o.material.map === texture) face = o; });
  assert(face);
  const authored = { geometry: face.geometry, material: face.material, visible: face.visible, matrix: face.matrix.toArray() };
  const camera = new THREE.PerspectiveCamera(54,16/9,.01,200);
  camera.position.set(1.8,4.7,5.4); camera.lookAt(2.295,4.77,3.105); camera.updateMatrixWorld(true);
  const document = new DocumentStub();
  let draws = 0;
  const options = { THREE, scene, camera, house: RACING_STOP.house, family: RACING_STOP.family, beat,
    reduced: false, document: document as unknown as Document, requestDraw: () => { draws++; } };
  const mount = (overrides: any = {}) => mountRacingScreen({ ...options,...overrides });
  const original = () => { assert.equal(face.geometry,authored.geometry); assert.equal(face.material,authored.material); };
  return { scene,tv,face,texture,authored,camera,document,options,mount,original,get draws() { return draws; } };
}
const frame = (seconds: number, extra: any = {}) => ({ seconds, clock: beat.rest, playing: false, active: true, ...extra });
function settle(r: ReturnType<typeof mountRacingScreen>, start = 0) { r!.tick(frame(start)); r!.tick(frame(start+.02)); }
function advance(r: ReturnType<typeof mountRacingScreen>, start: number, end: number) {
  for (let t = start; t <= end + 1e-8; t += .02) r!.tick(frame(t));
}
function pose(h: ReturnType<typeof setup>) {
  const u = h.face.material.uniforms;
  return { roadPhase: u.uRoadPhase.value, sunDrop: u.uSunDrop.value };
}

test('the hook binds only Iyer\'s existing Steam Headless guest-room racing screen', () => {
  assert.equal(scripted.popup.title,'One more lap upstairs');
  assert.equal(scripted.app.id,'steam-headless');
  const house = JSON.parse(read('../content/houses/mesamariposa.json'));
  const rooms = house.levels.flatMap(l => l.rooms || []);
  const screens = rooms.flatMap(r => (r.items || []).filter(i => i.display === 'racing').map(i => ({ room: r.name, ...i })));
  assert.equal(screens.length,1); assert.equal(screens[0].room,RACING_STOP.room); assert.equal(screens[0].type,'wall-tv');
  const h = setup();
  for (const overrides of [{ house: 'aurora' },{ family: 'halvorsen' },{ beat: { ...beat,id: 'guest-vault' } },{ beat: { ...beat,app: { id: 'audiomass' } } },{ reduced: true }]) {
    assert.equal(h.mount(overrides),null); h.original(); assert.equal(h.document.listeners,0);
  }
  h.tv.userData.room = 'Living'; assert.equal(h.mount(),null); h.tv.userData.room = RACING_STOP.room;
  const other = h.tv.clone(); h.scene.add(other); assert.equal(h.mount(),null,'an ambiguous TV is never guessed'); other.removeFromParent();
  const r = h.mount()!; assert(r); h.original(); assert.equal(h.draws,0,'no active geometry or draw before settlement');
  r.dispose(); assert.equal(h.document.listeners,0);
});

test('the paused, settled stop visibly moves the road and lowers the sun at capped draw frequency', () => {
  const h = setup(), r = h.mount()!;
  r.tick(frame(0,{ clock: beat.rest-.2 })); h.original();
  r.tick(frame(.02,{ clock: beat.rest-.2 })); h.original();
  r.tick(frame(.04)); h.original(); // the clock change is a seek
  settle(r,.06);
  assert.notEqual(h.face.material,h.authored.material);
  assert.deepEqual(pose(h),racingScreenPose(0));
  const draws = h.draws;
  for (let i = 1; i <= 120; i++) r.tick(frame(.08+i/120));
  assert(pose(h).roadPhase > .4); assert(pose(h).sunDrop > 1);
  assert(h.draws-draws <= 31,'120 Hz must not trigger 120 home renders per second');
  assert.equal(h.face.material.uniforms.uRacingMap.value,h.texture,'reuse the authored map without uploading/replacing it');
  r.dispose(); h.original();
});

for (const batch of [false,true]) test(`one cheap, bounded geometry works with ${batch ? 'batched' : 'original'} TV placement and restores exactly`, () => {
  const h = setup(batch), r = h.mount()!; settle(r);
  const g = h.face.geometry, m = h.face.material, points = g.attributes.racingPoint, p = g.attributes.position;
  assert(p.count/3 < 650,`triangle budget: ${p.count/3}`);
  const bytes = Object.values<any>(g.attributes).reduce((sum,a) => sum+a.array.byteLength,0);
  assert(bytes < 100000,`geometry bytes: ${bytes}`);
  assert.equal(m.uniforms.uRacingMap.value,h.texture); assert.equal(h.face.children.length,0,'no extra meshes/draw calls');
  assert.equal(m.depthWrite,false);
  const n = m.uniforms.uNormal.value, U = m.uniforms.uU.value, V = m.uniforms.uV.value, origin = m.uniforms.uOrigin.value;
  for (let i = 0; i < p.count; i++) {
    const expected = origin.clone().addScaledVector(U,points.getX(i)/1024).addScaledVector(V,1-points.getY(i)/576).addScaledVector(n,.0001);
    assert(expected.distanceTo(new THREE.Vector3().fromBufferAttribute(p,i)) < 1e-6);
  }
  for (let i = 0; i < p.count; i += 3) {
    const a = new THREE.Vector3().fromBufferAttribute(p,i), b = new THREE.Vector3().fromBufferAttribute(p,i+1), c = new THREE.Vector3().fromBufferAttribute(p,i+2);
    assert(b.sub(a).cross(c.sub(a)).dot(n) >= -1e-7,`front-facing triangle ${i/3}, including both sides of the road`);
  }
  const initial = new Float32Array(p.array); advance(r,.04,1);
  assert.equal(h.face.geometry,g); assert.deepEqual(p.array,initial,'animation changes only two uniforms; no per-frame buffers');
  assert.deepEqual(h.face.matrix.toArray(),h.authored.matrix); assert.equal(h.face.visible,h.authored.visible);
  let geometryDisposed = 0, materialDisposed = 0, mapDisposed = 0, originalDisposed = 0;
  g.addEventListener('dispose',() => geometryDisposed++); m.addEventListener('dispose',() => materialDisposed++);
  h.texture.addEventListener('dispose',() => mapDisposed++); h.authored.material.addEventListener('dispose',() => originalDisposed++);
  r.dispose(); r.dispose(); r.tick(frame(10)); h.original();
  assert.equal(geometryDisposed,1); assert.equal(materialDisposed,1); assert.equal(mapDisposed,0); assert.equal(originalDisposed,0);
  assert.equal(h.document.listeners,0);
  if (batch) restoreStatic();
});

test('any camera translation, rotation or phone projection change freezes immediately, then resumes without a time jump', () => {
  for (const change of [
    (c: any) => { c.position.x += .0001; },
    (c: any) => { c.rotateY(.0001); },
    (c: any) => { c.setViewOffset(390,844,0,120,390,844); c.updateProjectionMatrix(); },
  ]) {
    const h = setup(), r = h.mount()!; settle(r); advance(r,.04,.5);
    const frozen = pose(h), beforeDraws = h.draws;
    change(h.camera); r.tick(frame(.52));
    assert.deepEqual(pose(h),frozen); assert.equal(h.draws,beforeDraws);
    r.tick(frame(.54)); assert.deepEqual(pose(h),frozen);
    advance(r,.56,.8); assert.notDeepEqual(pose(h),frozen);
    r.dispose();
  }
});

test('the real authored camera drift cannot animate; pausing at that same view can', () => {
  const h = setup(), r = h.mount()!;
  for (let i = 0; i < 60; i++) {
    const f = trackFrameAt(bake.track,beat.rest+i/60,16/9);
    h.camera.position.fromArray(f.eye); h.camera.lookAt(new THREE.Vector3().fromArray(f.target));
    r.tick(frame(i/60,{ clock: beat.rest+i/60,playing: true }));
  }
  h.original(); assert.equal(h.draws,0,'do not mistake a slowly drifting hold for a stationary camera');
  const paused = { clock: beat.rest+59/60,playing: false };
  r.tick(frame(1,paused)); r.tick(frame(1.02,paused));
  for (let i = 0; i < 30; i++) r.tick(frame(1.04+i/60,paused));
  assert(pose(h).roadPhase > 0); r.dispose();
});

test('free camera, travel, inactivity, hidden props and tab suspension freeze without catch-up', () => {
  for (const extra of [{ flying: true },{ active: false },{ hidden: true }]) {
    const h = setup(), r = h.mount()!; settle(r); advance(r,.04,.5);
    const frozen = pose(h), beforeDraws = h.draws;
    advance(r,.52,.54); // obtain a fresh state immediately before the boundary
    const boundary = pose(h), boundaryDraws = h.draws;
    for (let i = 1; i <= 20; i++) r.tick(frame(.54+i*.1,extra));
    assert.deepEqual(pose(h),boundary); assert.equal(h.draws,boundaryDraws);
    r.tick(frame(2.56)); assert.deepEqual(pose(h),boundary);
    advance(r,2.58,2.8); assert.notDeepEqual(pose(h),frozen); assert(h.draws > beforeDraws);
    h.tv.visible = false; const hidden = pose(h); advance(r,2.82,3); assert.deepEqual(pose(h),hidden);
    r.dispose();
  }
  const h = setup(), r = h.mount()!; settle(r); advance(r,.04,.5);
  const frozen = pose(h);
  h.document.hidden = true; h.document.dispatchEvent(new Event('visibilitychange'));
  // There are no rAF callbacks while the tab is hidden.
  h.document.hidden = false; h.document.dispatchEvent(new Event('visibilitychange'));
  r.tick(frame(3600)); r.tick(frame(3600.02)); assert.deepEqual(pose(h),frozen);
  advance(r,3600.04,3600.4); assert.notDeepEqual(pose(h),frozen); r.dispose();
});

test('forward/back seeks and replay restore the exact authored face, reset sunset and cannot run in travel', () => {
  for (const extra of [{ seeking: true },{ clock: beat.rest+.3 },{ clock: beat.rest-.3 }]) {
    const h = setup(), r = h.mount()!; settle(r); advance(r,.04,.5);
    r.tick(frame(.52,extra)); h.original();
    const next = extra.clock ?? beat.rest;
    r.tick(frame(.54,{ clock: next }));
    if (next < beat.rest) h.original(); else assert.deepEqual(pose(h),racingScreenPose(0));
    r.reset(); h.original(); settle(r,1); assert.deepEqual(pose(h),racingScreenPose(0));
    r.dispose();
  }
});

test('absolute screen poses are random-access deterministic and the sun never jumps upward', () => {
  const samples = [0,200/30,719/30,4.3,1e6,NaN,-1];
  const first = samples.map(t => racingScreenPose(t));
  for (let i = samples.length-1; i >= 0; i--) assert.deepEqual(racingScreenPose(samples[i]),first[i]);
  let previous = 0;
  for (let t = 0; t < 60; t += .01) { const p = racingScreenPose(t); assert(p.sunDrop >= previous); assert(p.roadPhase >= 0 && p.roadPhase < 1); previous = p.sunDrop; }
  assert.equal(racingScreenPose(12).sunDrop,120); assert.equal(racingScreenPose(1000).sunDrop,120);
});
