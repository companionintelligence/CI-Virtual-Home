import { DataArrayTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat, UnsignedByteType } from 'three/webgpu';
import { LAYERS, pictureLayer, pictureTexels, SIZE, surfaceTexels, type Picture } from './detail';

/** All layers. The pictures that no plant here shows stay empty. */
export function createDetailTexture(pictures: Iterable<Picture>): DataArrayTexture {
  const data = new Uint8Array(SIZE * SIZE * 4 * LAYERS);
  data.set(surfaceTexels());
  for (const picture of pictures) for (const far of [false, true]) data.set(pictureTexels(picture, far), pictureLayer(picture, far) * SIZE * SIZE * 4);
  const map = new DataArrayTexture(data, SIZE, SIZE, LAYERS);
  map.name = 'plants.detail';
  map.format = RGBAFormat; map.type = UnsignedByteType;
  map.wrapS = map.wrapT = RepeatWrapping;
  map.minFilter = LinearMipmapLinearFilter; map.magFilter = LinearFilter;
  map.generateMipmaps = true;
  map.anisotropy = 4;
  map.needsUpdate = true;
  return map;
}
