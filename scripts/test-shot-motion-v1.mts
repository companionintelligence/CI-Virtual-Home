// Node with the browser assets compiled. No scene, renderer or clock.
// @check-house node-test
// @check-house quick
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../assets/vendor/three/three.module.min.js';
import { createPresetSampler, createShotPath, timingValid } from '../assets/shot-path.js';
import { createShotPlannerV1 } from '../assets/shot-planner-v1.js';
import { trackFromV1 } from '../assets/shot-track.js';
import cottage from '../content/houses/onestory.json' with { type: 'json' };

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const points = (rows: number[][]) => rows.map(([x, y, z]) => v(x, y, z));
const close = (a: number, b: number, eps = 1e-8) => assert.ok(Math.abs(a - b) < eps, `${a} vs ${b}`);
const wrap = (x: number) => Math.atan2(Math.sin(x), Math.cos(x));

function motion(p: any, seconds: number, hz = 60) {
  const frame = createPresetSampler(THREE, p), n = seconds * hz;
  const speed = [], pan = [], acc = [], panAcc = [];
  let prev, velocity, turn;
  for (let i = 0; i <= n + (p.closed ? 2 : 0); i++) {
    const f = frame((i > n ? i - n : i) / n);
    const d = f.target.clone().sub(f.eye);
    assert.ok(d.length() > 0 && Number.isFinite(d.length()));
    const yaw = Math.atan2(d.x, d.z), pitch = Math.atan2(d.y, Math.hypot(d.x, d.z));
    if (prev) {
      const vel = f.eye.clone().sub(prev.eye).multiplyScalar(hz);
      const w = v(wrap(yaw - prev.yaw), pitch - prev.pitch, 0).multiplyScalar(hz * 180 / Math.PI);
      speed.push(vel.length()); pan.push(w.length());
      if (velocity) {
        acc.push(vel.distanceTo(velocity) * hz);
        panAcc.push(w.distanceTo(turn) * hz);
      }
      velocity = vel; turn = w;
    }
    prev = { eye: f.eye, yaw, pitch };
  }
  return { speed, peakPan: Math.max(...pan), peakAcc: Math.max(...acc), peakPanAcc: Math.max(...panAcc) };
}

test('paired times, short legs, stationary pan, composition and subject lock stay on the checked curve', () => {
  const eyePoints = points([[0, 2, 18], [0, 2, 2], [0, 2, 1.9], [0, 2, 1.9], [1, 2, 1], [1, 2, 0]]);
  const targetPoints = points([[0, 1, 1], [0, 1, -1], [-1, 1, -1], [0, 1, -0.5], [0, 1, 0], [0, 1, 0]]);
  const times = [0.05, 0.33, 0.44, 0.57, 0.81, 0.96];
  const preset = { eyePoints, targetPoints, timing: { times } };
  const frame = createPresetSampler(THREE, preset);
  const curve = new THREE.CatmullRomCurve3(eyePoints, false, 'centripetal');
  for (const [i, t] of times.entries()) {
    close(frame(t).eye.distanceTo(eyePoints[i]), 0);
    close(frame(t).target.distanceTo(targetPoints[i]), 0);
  }
  assert.deepEqual(frame(0), frame(times[0]));
  assert.deepEqual(frame(1), frame(times.at(-1)));
  let s = 0;
  for (let i = 0; i <= 2000; i++) {
    const t = i / 2000, f = frame(t);
    assert.ok(f.s >= s && f.s <= 1);
    close(f.eye.distanceTo(curve.getPoint(f.u)), 0);
    if (t >= 0.44 && t <= 0.57) close(f.eye.distanceTo(eyePoints[2]), 0);
    if (t >= 0.81) close(f.target.distanceTo(targetPoints[4]), 0);
    s = f.s;
  }
  const composed = createPresetSampler(THREE, { ...preset, compose: { weights: [0, 0, 0, 0, 1, 1], ndcX: 0.26, fov: 40 } });
  const h = 1e-6, a = composed(0.81 - h), b = composed(0.81), c = composed(0.81 + h);
  for (const channel of ['eye', 'target']) {
    const before = b[channel].clone().sub(a[channel]), after = c[channel].clone().sub(b[channel]);
    assert.ok(before.distanceTo(after) / h < 0.01, channel);
  }
  assert.equal(timingValid({ ...preset, timing: { times: [0, 0, 0.4, 0.6, 0.8, 1] } }), false);
});

test('closed orbits and tours match position and velocity across the seam, with either endpoint convention', () => {
  const eyePoints = Array.from({ length: 8 }, (_, i) => v(15 * Math.cos(i * Math.PI / 4), 7, 15 * Math.sin(i * Math.PI / 4)));
  const orbit = { closed: true, eyePoints, targetPoints: [v(0, 1, 0)] };
  const m = motion(orbit, 10);
  assert.ok(Math.max(...m.speed) - Math.min(...m.speed) < 0.001);
  assert.ok(m.peakPanAcc < 5);
  const tour = { ...orbit, targetPoints: eyePoints.map((p, i) => v(p.x / 3, i % 2, 0)) };
  const implicit = createPresetSampler(THREE, tour);
  const explicit = createPresetSampler(THREE, { ...tour, eyePoints: [...eyePoints, eyePoints[0]], targetPoints: [...tour.targetPoints, tour.targetPoints[0]] });
  for (let i = 0; i <= 100; i++) assert.deepEqual(implicit(i / 100), explicit(i / 100));
  const h = 1e-6;
  for (const key of ['eye', 'target']) {
    close(explicit(0)[key].distanceTo(explicit(1)[key]), 0);
    const incoming = explicit(1)[key].sub(explicit(1 - h)[key]), outgoing = explicit(h)[key].sub(explicit(0)[key]);
    assert.ok(incoming.distanceTo(outgoing) / h < 0.005, key);
  }
});

test('studio walkthrough and mismatched hero reveal limit angular spikes through the macro pass', () => {
  const shots = [
    { eyePoints: points([[-6.5,3.2,5.5],[-4,2.4,3.2],[-2.2,1.8,1.4],[-0.6,1.4,0.9],[0,1.2,0.45],[0.85,1.3,0.3],[2.4,2,1.8],[5.5,3.6,5.2]]),
      targetPoints: points([[0,1.4,0],[-1.2,1.2,0],[0,1,0],[0,0.8,0],[0.72,0.6,0],[0,1,0],[0,1.2,0],[0,1.2,0]]) },
    { eyePoints: points([[8,11,8],[4,5.5,4],[1.2,2.2,1.8],[-0.5,1.05,0.45],[-0.2,1.15,0.25],[0.65,1.4,0.7],[3.2,3.8,3.2]]),
      targetPoints: points([[0,1,0],[-0.65,0.78,0.05],[-0.65,0.78,0.05],[0,0.9,0],[0,1.2,0]]) }
  ];
  for (const shot of shots) {
    const m = motion(shot, 10);
    assert.ok(m.peakPan < 90 && m.peakAcc < 5 && m.peakPanAcc < 160);
    const frame = createPresetSampler(THREE, shot), a = frame(0.43);
    frame(1); frame(0.1).target.set(99, 99, 99);
    assert.deepEqual(frame(0.43), a);
    close(frame(0).target.distanceTo(shot.targetPoints[0]), 0);
    close(frame(1).target.distanceTo(shot.targetPoints.at(-1)), 0);
  }
});

test('a single target, flythrough stops and custom frameAt agree with the V1 bake', () => {
  const raw = { type: 'sunset-timelapse', eyePoints: points([[16,11,16],[13,8.5,14],[7,6.5,15],[0,7.5,16],[-7,8.5,14],[-14,10,12]]), targetPoints: [v(0,1.2,0)] };
  const frame = createPresetSampler(THREE, raw), track = trackFromV1(THREE, raw);
  for (let i = 0; i < track.samples; i++) {
    const f = frame(i / (track.samples - 1));
    assert.deepEqual(f.target, raw.targetPoints[0]);
    close(f.eye.distanceTo(v(0,0,0).fromArray(track.pos, 3 * i)), 0, 2e-6);
    close(f.s, track.s[i], 1e-7);
  }
  assert.ok(frame(1e-5).s < 1e-8 && frame(1 - 1e-5).s > 1 - 1e-8);
  const custom = { ...raw, frameAt(t: number, aspect: number) { return { ...frame(t), fov: 30 + aspect, name: this.type }; } };
  assert.equal(createPresetSampler(THREE, custom)(0.2, 2).name, raw.type);
  assert.equal(trackFromV1(THREE, custom, { aspect: 2 }).fov[100], 32);
});

test('extra target keys survive a dolly or a stationary pan and yaw takes the short way around', () => {
  const targetPoints = points([[0.1, 1, -2], [0, 1, -2], [-0.1, 1, -2]]);
  const p = { eyePoints: [v(0, 1, 1)], targetPoints, duration: 2 };
  const still = trackFromV1(THREE, p, { houseInside: () => true });
  assert.equal(still.samples, 241);
  assert.equal(still.metrics.maxSpeed, 0);
  assert.ok(still.metrics.maxYawRate < 3);
  const move = createPresetSampler(THREE, { ...p, eyePoints: [v(0, 1, 3), v(0, 1, 1)] });
  assert.deepEqual(move(0.5).target, targetPoints[1]);
  close(move(0.5).eye.z, 2, 1e-6);
  const cross = createPresetSampler(THREE, { eyePoints: [v(0,1,1), v(0,1,-1)], targetPoints: [v(0,1,0)] });
  assert.ok(cross(0.5).target.distanceTo(cross(0.5).eye) > 0.9);
});

test('the Blue Dormer orbit keeps the ridge and tall chimney in frame without zooming', () => {
  const anchors = {
    placed: [], bounds: { minX: -7.5, minZ: -8, maxX: 7.5, maxZ: 5.5 },
    arch: { features: [{ type: 'chimney', at: [-8, -1.95], top: 10.2 }] }
  };
  const shots: any = createShotPlannerV1({ THREE }).shotsForV1(cottage, anchors);
  const orbit = shots.orbit;
  const camera = new THREE.PerspectiveCamera(orbit.fov, 16 / 9, 0.1, 100);
  const landmarks = [v(-8, 10.5, -1.95), v(-7.8, 8.8, 0), v(7.8, 8.8, 0), v(2.7, 0, 5.5)];
  for (let i = 0; i <= 120; i++) {
    const f = orbit.frameAt(i / 120);
    assert.equal(f.fov, camera.fov);
    camera.position.copy(f.eye); camera.lookAt(f.target); camera.updateMatrixWorld();
    for (const p of landmarks) {
      const ndc = p.clone().project(camera);
      assert.ok(Math.max(Math.abs(ndc.x), Math.abs(ndc.y)) < 0.97);
    }
  }
});

test('V1 plans all five samplers, honors timing pins, eases into a steady Core orbit and budgets long walks', () => {
  const room = (x: number, z: number) => ({ bounds: { x, z, w: 2, d: 2 } });
  const level = { id: 'one', y: 0, height: 3, footprint: [{ x: -12, z: -10, w: 24, d: 20 }], rooms: [room(-10, -6), room(9, -5), room(-9, 4), room(8, 4)] };
  const core = new THREE.Group(); core.userData.role = 'hero';
  const anchors = { placed: [core], hero: { x: 1, y: 0.8, z: -2, level: 'one', fwd: [0,1], surface: 'desk' }, entry: { x: 1, y: 0, z: 10, level: 'one', out: [0,1] } };
  const plan = createShotPlannerV1({ THREE }).shotsForV1;
  const shots: any = plan({ levels: [level], shots: [{ type: 'door-to-core', duration: 'auto' }] }, anchors);
  for (const p of Object.values<any>(shots)) {
    assert.equal(typeof p.frameAt, 'function');
    if (p.timing) for (const [i, t] of p.timing.times.entries()) close(p.frameAt(t).eye.distanceTo(p.eyePoints[i]), 0);
  }
  const orbit = shots['core-orbit'], m = motion(orbit, orbit.duration);
  assert.ok(orbit.orbit && m.peakPanAcc < 35);
  assert.ok(m.speed[0] < m.speed[120] * 0.4 && m.speed.at(-1) < m.speed[120] * 0.4);
  assert.ok(shots.walkthrough.duration > 14);
  const fixed: any = plan({ levels: [level], shots: [{ type: 'walkthrough', duration: 12, id: 'tour' }, { type: 'door-to-core', duration: 14 }] }, anchors);
  assert.equal(fixed.tour.duration, 12);
  assert.equal(fixed['door-to-core'].duration, 14);
  assert.deepEqual(fixed.tour.frameAt(0.4), createShotPath(THREE, fixed.walkthrough).frameAt(0.4));
});
