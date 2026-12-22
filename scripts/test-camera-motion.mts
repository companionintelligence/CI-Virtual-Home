#!/usr/bin/env -S node --experimental-strip-types
// @check-house node-test
// @check-house quick
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import { cameraMotion } from '../assets/camera-motion.js';
import { cameraClock } from '../assets/camera-clock.js';
import { camera, projectBox } from '../assets/shot-probe.js';
import { trackFrameAt, type StoryTrack } from '../assets/story/track.js';

test('a short turn through north, an isolated phone zoom and two held frames', () => {
  const path = cameraMotion(8, t => {
    const angle = Math.PI + .4 * (t-.5);
    return { eye:[0,0,0], target:[Math.sin(angle),0,Math.cos(angle)], fov: t > .45 && t < .55 ? 78 : 48 };
  }, 'intro');
  let prev = path(0);
  for (let i=1; i<=480; i++) {
    const frame = path(i/480);
    assert.ok(frame.target[2] < -.97, 'took the long way around');
    assert.ok(Math.abs(frame.fov-prev.fov)*60 < 14);
    prev = frame;
  }
  assert.equal(prev.fov,48);
  const walk = cameraMotion(1,t => ({eye:[t,0,0],target:[t,0,1],fov:42}), 'walk');
  assert.deepEqual(walk(0).eye, [0,0,0]);
  assert.deepEqual(walk(1).eye, [1,0,0]);
  assert.ok(walk(.00001).eye[0] < 1e-7);
  assert.ok(1-walk(.99999).eye[0] < 1e-7);
  assert.equal(cameraMotion(0, () => prev, 'walk')(.5), prev);
});

test('a dropped frame is repaid gradually without a jump or a reversal', () => {
  const clock = cameraClock();
  let elapsed = 0;
  for (let i=0; i<240; i++) {
    const dt = clock.step(i===10 ? .08 : 1/60);
    assert.ok(dt > 0 && dt < .045);
    elapsed += dt;
  }
  assert.ok(Math.abs(elapsed-(239/60+.08)) < 1e-6);
  assert.equal(clock.step(60),0);
  assert.equal(clock.step(1/60),1/60);
  const slow = clock.step(.6);
  assert.ok(slow > 0 && slow <= .1, 'slow devices keep advancing');
});

test('desktop and portrait story paths stay continuous across every non-cut join', () => {
  const dir = path.join(import.meta.dirname, '../content/families');
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.bake.json'));
  assert.ok(files.length);
  for (const file of files) {
    const { track }: { track: StoryTrack } = JSON.parse(fs.readFileSync(path.join(dir,file),'utf8'));
    for (const aspect of [16/9,390/844]) {
      // Track changes in actual viewing direction, not movement of the
      // focus point. A different focus distance alone is invisible.
      const hz = 30, dt = 1/hz;
      let prior: number[] | undefined, rate: number[] | undefined;
      let cut = 0;
      for (let i=0; i<=track.duration*hz; i++) {
        const t = i*dt;
        if (t >= track.events.cuts[cut]) { cut++; prior = rate = undefined; }
        const {eye, target, fov} = trackFrameAt(track,t,aspect);
        const a = target[0]-eye[0], b = target[1]-eye[1], c = target[2]-eye[2];
        const angles = [Math.atan2(a,c), Math.atan2(b,Math.hypot(a,c)), fov*Math.PI/180];
        if (prior) {
          const speed = angles.map((v,k) => {
            const d = v-prior![k];
            return Math.atan2(Math.sin(d), Math.cos(d))*hz*180/Math.PI;
          });
          if (rate) {
            const pan = Math.hypot(speed[0]-rate[0],speed[1]-rate[1])*hz;
            const zoom = Math.abs(speed[2]-rate[2])*hz;
            if (!(pan < 190 && zoom < 140)) assert.fail(`${file} aspect ${aspect} at ${t}s, turn ${pan}, lens ${zoom} deg/s²`);
          }
          rate = speed;
        }
        prior = angles;
      }
    }
  }
});

test('the Core stays between the phone header and caption at each setup stop', () => {
  const dir = path.join(import.meta.dirname, '../content/families');
  for (const file of fs.readdirSync(dir).filter(f => f.endsWith('.bake.json'))) {
    const { track }: { track: StoryTrack } = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
    const intro = track.segs[0];
    if (intro.k !== 'ftue' || !track.core) continue;
    for (const aspect of [390/844, 360/780, 412/732, 320/568, 360/640]) {
      for (const id of intro.beats) {
        if (track.beats[id].role !== 'core') continue;
        const { eye, target, fov } = trackFrameAt(track, track.beats[id].rest, aspect);
        const r = projectBox(camera(eye, target, fov, aspect), track.core);
        assert.ok(r && r.minX > -1 && r.maxX < 1 && r.minY > -0.2 && r.maxY < 0.42,
          `${file} ${id} at aspect ${aspect}`);
      }
    }
  }
});
