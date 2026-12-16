// @check-house node-test
// @check-house quick
// node --experimental-strip-types scripts/test-immersive.mts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { setImmediate as tick } from 'node:timers/promises';
import * as THREE from '../assets/vendor/three/three.module.min.js';
import { mountImmersive } from '../assets/immersive.ts';

class Session extends EventTarget {
  ends = 0;
  async end() { this.ends++; this.dispatchEvent(new Event('end')); }
}

function fixture(mode: 'home' | 'office' = 'home') {
  const button = {
    style: {}, textContent: '', disabled: false, parentNode: null,
    addEventListener(_: string, fn: any) { this.click = fn; },
    removeEventListener() { this.click = undefined; },
    remove() { this.parentNode = null; },
    click: undefined as any,
  };
  const session = new Session();
  const system = Object.assign(new EventTarget(), {
    isSessionSupported: async () => true,
    requestSession: async () => session,
  });
  const win = Object.assign(new EventTarget(), { isSecureContext: true, navigator: { xr: system } });
  const host = {
    ownerDocument: { defaultView: win, createElement: () => button },
    append(node: typeof button) { node.parentNode = this; },
  };
  const changes: boolean[] = [];
  const camera = mode === 'home' ? new THREE.PerspectiveCamera() : new THREE.OrthographicCamera();
  const scene = new THREE.Scene();
  const xr = {
    enabled: false, isPresenting: false, loop: null as any,
    getReferenceSpace: () => ({}),
    setAnimationLoop(fn: any) { this.loop = fn; },
    async setSession(s: Session) {
      this.isPresenting = true;
      s.addEventListener('end', () => { this.isPresenting = false; this.loop = 'window RAF'; }, { once: true });
    },
  };
  const renderer = {
    xr, view: undefined as any,
    setAnimationLoop(fn: any) { xr.setAnimationLoop(fn); },
    render(_: any, view: any) { this.view = view; },
  };
  const mount = () => mountImmersive({ mode, host: host as any, camera, renderer, scene, onChange: v => changes.push(v) });
  const click = () => button.click({ isTrusted: true });
  const frame = (position = new THREE.Vector3(), orientation = new THREE.Quaternion()) =>
    xr.loop(0, { getViewerPose: () => ({ transform: { position, orientation } }) });
  return { mount, button, system, win, changes, session, xr, camera, scene, renderer, click, frame };
}

test('capability, device changes and disposal gate the control', async () => {
  const f = fixture();
  f.win.isSecureContext = false;
  f.mount();
  await tick();
  assert.equal(f.button.parentNode, null);
  f.win.isSecureContext = true;
  f.system.isSessionSupported = async () => { throw Error('policy'); };
  const vr = f.mount();
  await tick();
  assert.equal(f.button.parentNode, null);
  f.system.isSessionSupported = async () => true;
  f.system.dispatchEvent(new Event('devicechange'));
  await tick();
  assert.ok(f.button.parentNode);
  assert.equal(f.xr.loop, null);
  f.system.dispatchEvent(new Event('devicechange'));
  vr.dispose();
  await tick();
  assert.equal(f.button.parentNode, null);
});

test('only trusted clicks request VR, denial and setup failure allow retry, exit restores RAF', async () => {
  const f = fixture(), vr = f.mount();
  await tick();
  let count = 0;
  f.system.requestSession = async () => { if (++count === 1) throw Error('denied'); return new Session(); };
  await f.button.click({ isTrusted: false });
  assert.equal(count, 0);
  await f.click();
  assert.equal(vr.active, false);
  const bind = f.xr.setSession;
  f.xr.setSession = async () => { throw Error('binding'); };
  await f.click();
  assert.equal(f.xr.enabled, false);
  f.xr.setSession = bind;
  const entering = f.click();
  assert.equal(count, 3);
  await f.click();
  await entering;
  assert.equal(count, 3);
  assert.equal(f.button.textContent, 'Exit VR');
  await f.click();
  assert.deepEqual(f.changes, [true,false,true,false,true,false]);
  assert.equal(f.xr.loop, null);
  assert.equal(f.xr.enabled, false);
  assert.equal(f.button.textContent, 'Enter VR');
});

test('first pose matches elevated home shot at metre scale with yaw only, then stays fixed', async () => {
  const f = fixture(), vr = f.mount();
  f.camera.position.set(4, 5.1, -7);
  f.camera.rotation.set(-.7, 1.2, .3, 'YXZ');
  await tick();
  await f.click();
  f.xr.loop(0, { getViewerPose: () => null });
  assert.equal(f.renderer.view, undefined);
  const start = new THREE.Vector3(.2, 1.32, -.4);
  f.frame(start, new THREE.Quaternion().setFromEuler(new THREE.Euler(.1, .4, -.2, 'YXZ')));
  const rig = f.renderer.view.parent;
  assert.ok(rig.localToWorld(start.clone()).distanceTo(f.camera.position) < 1e-6);
  assert.ok(Math.abs(rig.rotation.y - .8) < 1e-6);
  assert.deepEqual([rig.rotation.x, rig.rotation.z, rig.scale.y], [0, 0, 1]);
  const fixed = rig.matrixWorld.clone();
  f.frame();
  assert.ok(rig.matrixWorld.equals(fixed));
  assert.equal(f.camera.parent, null);
  await f.session.end();
  assert.equal(vr.active, false);
  assert.equal(f.xr.loop, null);
});

test('saved home shots preserve the eye and horizontal viewing direction', async () => {
  const dir = new URL('../content/families/', import.meta.url);
  const f = fixture(), vr = f.mount();
  f.system.requestSession = async () => new Session();
  await tick();
  for (const name of readdirSync(dir).filter(n => n.endsWith('.bake.json'))) {
    const { poses } = JSON.parse(readFileSync(new URL(name, dir), 'utf8'));
    for (const key of Object.keys(poses)) {
      const { eye, target } = poses[key];
      f.camera.position.fromArray(eye);
      f.camera.lookAt(...target);
      await f.click();
      f.frame(new THREE.Vector3(0, 1.65, 0));
      const rig = f.renderer.view.parent;
      const forward = new THREE.Vector3(...target).sub(f.camera.position).setY(0).normalize();
      assert.ok(rig.localToWorld(new THREE.Vector3(0, 1.65, 0)).distanceTo(f.camera.position) < 1e-6, name);
      if (forward.lengthSq()) assert.ok(rig.getWorldDirection(new THREE.Vector3()).dot(forward) < -.9999, name);
      vr.exit();
    }
  }
  vr.dispose();
});

test('office fits a level 80° view and retains its desktop transforms', async () => {
  const f = fixture('office'), vr = f.mount();
  const model = new THREE.Mesh(new THREE.BoxGeometry(9.84, 4.37, 7.84));
  model.position.set(2, 1.68, -1);
  f.scene.add(model);
  f.camera.rotation.set(-.55, .61, 0, 'YXZ');
  await tick();
  await f.click();
  f.frame();
  const rig = f.renderer.view.parent;
  assert.ok(rig.scale.x > 10);
  const bounds = new THREE.Box3().setFromObject(model).applyMatrix4(rig.matrixWorld.clone().invert());
  assert.ok(Math.max(-bounds.min.x, bounds.max.x, -bounds.min.y) < -bounds.max.z * Math.tan(40*Math.PI/180));
  assert.equal(model.scale.x, 1);
  assert.equal(model.parent, f.scene);
  f.win.dispatchEvent(new Event('pagehide'));
  assert.equal(vr.active, false);
});

test('disposal during a permission prompt ends a late grant without binding', async () => {
  const f = fixture(), vr = f.mount();
  await tick();
  const entering = f.click();
  vr.dispose();
  await entering;
  assert.equal(f.session.ends, 1);
  assert.equal(f.xr.enabled, false);
  assert.equal(f.xr.loop, null);
  assert.equal(f.button.parentNode, null);
});
