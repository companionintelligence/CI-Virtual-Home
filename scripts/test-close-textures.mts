// @check-house node-test
// @check-house quick
// Exercise the generators directly, including the texels that reach the sampler.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as T from '../assets/vendor/three/three.module.min.js';
import { motifTexture, patternTexture } from '../assets/props/patterns.ts';
import { createTextureLibrary } from '../assets/textures.ts';

const palette = [0xffffff, 0x000000, 0xcc4422, 0x2266aa];
const rug = (name: string, w: number, d: number) => patternTexture(T, name, palette, { w, d });
const art = (name: string, w: number, h: number) => motifTexture(T, name, palette, { w, h });

function checkMap(tex: any, minW: number, minH: number, maxPixels: number) {
  const { width, height, data } = tex.image;
  assert.ok(width >= minW && height >= minH, `${width}×${height} loses close detail`);
  assert.ok(Math.max(width, height) <= 512 && width * height <= maxPixels);
  assert.equal(data.byteLength, width * height * 4);
  assert.equal(tex.colorSpace, T.SRGBColorSpace);
  assert.equal(tex.magFilter, T.LinearFilter);
  assert.equal(tex.minFilter, T.LinearMipmapLinearFilter);
  assert.ok(tex.generateMipmaps && tex.anisotropy >= 4);
}

// Painter coordinates start at the top. The DataTexture is uploaded bottom row first.
function red(tex: any, u: number, v: number) {
  const { width, height, data } = tex.image;
  return data[4 * ((height - 1 - Math.floor(v * height)) * width + Math.floor(u * width))];
}

test('Mirage trellis and Cocoon play rug resolve their thin lines in close shots', () => {
  const diamond = rug('diamond', 3.4, 2.6);
  checkMap(diamond, 384, 288, 512 * 256);
  // The first diagonal crosses the middle row near x=5. A 64² map blurs this to one sample.
  const line = Array.from({ length: 16 }, (_, x) => red(diamond, (x + 0.5) / diamond.image.width, 0.5));
  assert.ok(line.filter(r => r === 0).length >= 4, 'solid core of the ink stroke');
  assert.ok(line.some(r => r > 0 && r < 230), 'antialiased edge');
  const play = rug('play', 1.8, 1.74);
  checkMap(play, 256, 256, 512 * 256);
  assert.ok(red(play, 0.20, 0.19) > 215 && red(play, 0.27, 0.19) < 110, 'dash and gap on the road');
  checkMap(rug('check', 0.9, 1.16), 144, 176, 512 * 256);
});

test('one-piece maps scale with metres, including portrait art and narrow runners', () => {
  const mat = rug('shag', 0.7, 0.7);
  assert.ok(mat.image.width <= 128 && mat.image.height <= 128);
  checkMap(rug('flatweave', 0.65, 6), 96, 480, 512 * 256);
  checkMap(rug('border', 8, 8), 320, 320, 512 * 256);
  const panel = art('colourfield', 0.6, 0.9);
  checkMap(panel, 192, 256, 384 * 256);
  assert.ok(red(panel, 0.5, 0.25) === 0 && red(panel, 0.5, 0.75) > 195, 'art stays upright');
  checkMap(art('line', 4, 2), 384, 192, 384 * 256);
  checkMap(art('story-frog-rana', 0.38, 0.44), 256, 256, 384 * 256);
});

test('cache shares repeats, separates nearby aspects and releases old entries without disposing live maps', () => {
  const first = rug('diamond', 1, 1);
  assert.equal(first, rug('diamond', 1, 1));
  assert.notDeepEqual(first.image.data, rug('diamond', 1.004, 1).image.data);
  let disposed = false;
  first.addEventListener('dispose', () => { disposed = true; });
  // Sixteen 512×256 RGBA maps fill the 8 MiB cache.
  for (let i = 0; i < 16; i++) patternTexture(T, 'solid', [i, ...palette.slice(1)], { w: 3.2, d: 1.6 });
  const again = rug('diamond', 1, 1);
  assert.notEqual(again, first);
  assert.equal(disposed, false);
  assert.deepEqual(again.image.data, first.image.data);
});

test('oak and carpet retain physical detail with two bytes per roughness texel', () => {
  const lib = createTextureLibrary({ THREE: T, rngFor: () => () => 0.5 });
  for (const kind of ['oak', 'carpet']) {
    const { map, normalMap, roughnessMap, period } = lib.set(kind);
    const { width, height, data } = roughnessMap.image;
    assert.ok(width / period[0] >= 350 && height / period[1] >= 350);
    assert.equal(map.image.data.byteLength + normalMap.image.data.byteLength, width * height * 8);
    assert.equal(roughnessMap.format, T.RGFormat);
    assert.equal(roughnessMap.colorSpace, T.NoColorSpace);
    assert.equal(data.byteLength, width * height * 2);
    assert.ok(roughnessMap.generateMipmaps && roughnessMap.anisotropy === 8);
    const green = data.filter((_, i) => i % 2 === 1);
    if (kind === 'carpet') assert.ok(green.every(v => v === Math.round(0.97 * 255)));
    else assert.ok(green.some(v => v < 125) && green.some(v => v > 145), 'board and seam roughness');
  }
});
