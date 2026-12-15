// @check-house quick
// @check-house node-test
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { showcase } from '../assets/showcase.js';
import { validate } from './validate-house-spec.mts';

const read = (id: string) => JSON.parse(fs.readFileSync(new URL('../content/houses/' + id + '.json', import.meta.url), 'utf8'));
const exterior = (spec, name) => spec.levels.flatMap(l => l.rooms).find(r => r.name === name);

test('every showcase spec validates cleanly, with outdoor anchors inside the measured rectangles', () => {
  for (const { id } of showcase) {
    const spec = read(id);
    assert.deepEqual(validate(spec), { errors: [], warnings: [] }, id);
    for (const r of spec.levels.flatMap(l => l.rooms).filter(r => r.program === 'outdoor')) {
      assert.equal(r.lock, true);
      const { x, z, w, d } = r.bounds;
      for (const it of r.items) {
        const [px, pz] = it.at;
        assert.ok(px >= x - .001 && px <= x + w + .001 && pz >= z - .001 && pz <= z + d + .001,
          id + ' ' + r.name + ' ' + it.type);
      }
    }
  }
});

test('outdoor still checks lot and item bounds, indoor still checks the footprint', () => {
  const spec = read('mesamariposa'), porch = exterior(spec, 'Porch');
  assert.equal(porch.items.length, 4);
  assert.equal(exterior(spec, 'Garage Apron').items.length, 4);
  porch.items[0].at = [8, 8.08];
  assert.match(validate(spec).warnings.join('\n'), /outside room "Porch"/);
  porch.bounds.w = 30;
  assert.match(validate(spec).warnings.join('\n'), /"Porch" bounds extend outside lot/);
  delete porch.program;
  assert.match(validate(spec).warnings.join('\n'), /"Porch" bounds extend outside footprint/);
});

test('a ground deck needs the right dimensions, rotation and elevation', () => {
  for (const patch of [{ w: 5 }, { rot: 90 }, { h: .15 }]) {
    const spec = read('lakecabin');
    Object.assign(spec.site.find(s => s.id === 'deck'), patch);
    assert.match(validate(spec).warnings.join('\n'), /"Lake Deck" bounds extend outside supporting/);
  }
});

test('an upper terrace or balcony cannot hang past its slab or use a slab on another level', () => {
  const villa = read('aurora'), loft = read('studio-loft');
  exterior(villa, 'Roof Terrace').bounds.w += .2;
  assert.match(validate(villa).warnings.join('\n'), /"Roof Terrace" bounds extend outside supporting/);
  loft.features.find(f => f.type === 'balcony').level = 'l1';
  assert.match(validate(loft).warnings.join('\n'), /"Back Balcony" bounds extend outside supporting/);
});
