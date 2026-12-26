import type { Texture, TextureNode } from 'three/webgpu';
import { texture, vec2 } from 'three/tsl';

/**
 * A picture that is only ever read at places that are named, with `sample` or `load`. One without coordinates of its own three.js takes for a picture that lies on an object by its
 * matrix, and brings that matrix up to date for every object of every frame, whether a shader has a use for it or not.
 */
export const placed = (map: Texture): TextureNode => texture(map, vec2(0)) as unknown as TextureNode;
