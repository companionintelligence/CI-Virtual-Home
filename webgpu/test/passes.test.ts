import { RenderTarget, type Texture, type WebGPURenderer } from 'three/webgpu';
import { expect, it } from 'vitest';
import { GRAIN_SIZE, grainPixels } from '../src/rendering/tsl/lensNode';
import { freeCopies } from '../src/rendering/pipeline/RenderPipeline';

it('frees what three.js forgets: a copy of what a pass draws into', () => {
  const freed: Texture[] = [], renderer = { _textures: { _destroyTexture: (texture: Texture) => { freed.push(texture); } } } as unknown as WebGPURenderer, { texture } = new RenderTarget(1440, 900);
  freeCopies(texture, renderer);
  // One for each size the picture has had. This is why nobody else frees them: they say that a pass will.
  const [first, second] = [texture.clone(), texture.clone()];
  expect([first, second].map((copy) => copy.isRenderTargetTexture && copy !== texture)).toEqual([true, true]);
  first!.dispose();
  expect(freed).toEqual([first]);
  texture.dispose();
  expect(freed).toEqual([first]);
});

it('has grain that is the same every time, darkens nothing, and is too fine to show clumps', () => {
  const grain = grainPixels(), n = GRAIN_SIZE, at = (x: number, y: number): number => grain[(y % n) * n + x % n]! / 255 - 0.5, over = (size: number): number => {
    let squares = 0;
    for (let y = 0; y < n; y += size) for (let x = 0; x < n; x += size) { let sum = 0; for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) sum += at(x + i, y + j); squares += (sum / size ** 2) ** 2; }
    return Math.sqrt(squares / (n / size) ** 2);
  };
  expect(grainPixels()).toEqual(grain);
  expect(Math.abs(grain.reduce((sum, v) => sum + v, 0) / grain.length - 127.5)).toBeLessThan(1);
  // Of numbers drawn blindly, the mean over four times four still differs by a quarter as much as each of them: here by less than half of that.
  expect(over(4)).toBeLessThan(over(1) / 8);
});
