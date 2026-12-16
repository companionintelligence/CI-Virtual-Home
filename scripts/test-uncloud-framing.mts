// @check-house node-test
// @check-house quick
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { showcase } from '../assets/showcase.ts';
import { beatRestFrame } from '../assets/story/track.js';
import { PerspectiveCamera, Vector3 } from '../assets/vendor/three/three.module.min.js';
import { fitPlate } from './uncloud-framing.mts';

const read = (file: string) => JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8'));
const shots = read('./film/uncloud-shots.json');
const fitted = Object.keys(shots).flatMap(id =>
  Object.keys(shots[id]).filter(key => shots[id][key].fitSubject).map(key => ({ id, key })));

test('only the six reviewed moving plates opt in', () => {
  assert.deepEqual(fitted.map(({ id, key }) => id + '/' + key).sort(), [
    'aurora/outro-street', 'lakecabin/outro-street', 'mesamariposa/guest-session',
    'mesamariposa/outro-street', 'seraphine/outro-street', 'studio-loft/shelf-playbook',
  ]);
});

for (const { id, key } of fitted) test(`${id}/${key} holds all eight corners through the move`, () => {
  const { slug } = showcase.find(home => home.id === id)!;
  const { track } = read('../content/families/' + slug + '.bake.json');
  const { box, focus } = track.beats[key];
  const eye = shots[id][key].eye ?? beatRestFrame(track, key, 9 / 16)!.eye;
  const outside = key === 'outro-street';
  const fit = fitPlate(eye, focus, box, outside);
  assert.ok(fit.fov >= 45 && fit.fov <= (outside ? 66 : 75));
  const cam = new PerspectiveCamera(fit.fov, 9 / 16, .05, 500);
  const start = new Vector3(...fit.eye), end = new Vector3(...fit.end);
  assert.ok(start.distanceTo(end) > .1);
  let extent = 0;
  for (let i = 0; i < 55; i++) {
    const t = i / 54, u = .68 * t + .32 * t * t * (3 - 2 * t);
    const p = cam.position.lerpVectors(start, end, u);
    cam.lookAt(p.clone().add(new Vector3(...fit.direction)));
    cam.updateMatrixWorld();
    // Interior room bounds with clearance from walls, floor and ceiling.
    if (key === 'guest-session') assert.ok(p.x > -1.1 && p.x < 3.1 && p.z > 3.3 && p.z < 5.7 && p.y > 3.5 && p.y < 5.7);
    if (key === 'shelf-playbook') assert.ok(p.x > -7.7 && p.x < -4.3 && p.z > 1.8 && p.z < 6.2 && p.y > .3 && p.y < 2.6);
    for (const x of [box[0], box[3]]) for (const y of [box[1], box[4]]) for (const z of [box[2], box[5]]) {
      const q = new Vector3(x, y, z).project(cam);
      assert.ok(q.z > -1 && q.z < 1);
      extent = Math.max(extent, Math.abs(q.x), Math.abs(q.y));
    }
  }
  assert.ok(extent > .89 && extent <= .900001, `projected extent ${extent}`);
});
