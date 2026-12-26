import { RenderTarget, type Texture, type WebGPURenderer } from 'three/webgpu';
import { expect, it } from 'vitest';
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
