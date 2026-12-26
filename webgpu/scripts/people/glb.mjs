// Reads and writes the binary form of glTF, as far as scripts/build-people.mjs needs it. Everything it reads becomes plain numbers.
import { readFileSync, realpathSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const app = resolve(import.meta.dirname, '../..');
/** The package comes along with the types of three.js; the site itself only ships the decoder. */
const at = createRequire(realpathSync(join(app, 'node_modules/@types/three/build/three.module.d.ts'))).resolve('meshoptimizer');
const { MeshoptDecoder, MeshoptEncoder } = await import(pathToFileURL(at).href);
await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready]);
export { MeshoptEncoder };

const ARRAYS = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }, READ = { 5120: 'getInt8', 5121: 'getUint8', 5122: 'getInt16', 5123: 'getUint16', 5125: 'getUint32', 5126: 'getFloat32' };
const SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }, FULL = { 5120: 127, 5121: 255, 5122: 32767, 5123: 65535 };

export function readGlb(path) {
  const file = readFileSync(path), length = file.readUInt32LE(12), json = JSON.parse(file.subarray(20, 20 + length)), bin = file.subarray(28 + length), views = new Map();
  const view = (i) => {
    if (!views.has(i)) {
      const v = json.bufferViews[i], packed = v.extensions?.EXT_meshopt_compression;
      let out;
      if (packed) { out = new Uint8Array(packed.count * packed.byteStride); MeshoptDecoder.decodeGltfBuffer(out, packed.count, packed.byteStride, bin.subarray(packed.byteOffset ?? 0, (packed.byteOffset ?? 0) + packed.byteLength), packed.mode, packed.filter); }
      else out = Uint8Array.from(bin.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength));
      views.set(i, out);
    }
    return views.get(i);
  };
  /** Fills `out` from a part of a view: `where` names the element that each value belongs to. */
  const fill = (out, { bufferView, byteOffset = 0, componentType, normalized }, n, count, where) => {
    const bytes = view(bufferView), data = new DataView(bytes.buffer, bytes.byteOffset), step = ARRAYS[componentType].BYTES_PER_ELEMENT, stride = json.bufferViews[bufferView].byteStride ?? step * n, get = READ[componentType];
    for (let i = 0; i < count; i++) for (let c = 0; c < n; c++) { const value = data[get](byteOffset + i * stride + c * step, true); out[where(i) * n + c] = normalized ? Math.max(-1, value / FULL[componentType]) : value; }
  };
  const read = (i) => {
    const a = json.accessors[i], n = SIZE[a.type], out = new Float32Array(a.count * n);
    if (a.bufferView !== undefined) fill(out, a, n, a.count, (k) => k);
    if (a.sparse) {
      const { count, indices, values } = a.sparse, places = new Float32Array(count);
      fill(places, indices, 1, count, (k) => k);
      fill(out, { ...values, componentType: a.componentType, normalized: a.normalized }, n, count, (k) => places[k]);
    }
    return out;
  };
  return { json, read, picture: (i) => { const v = json.bufferViews[json.images[json.textures[i].extensions?.EXT_texture_webp?.source ?? json.textures[i].source].bufferView]; return bin.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength); } };
}

/** Collects the parts of a file. */
export class Writer {
  views = []; accessors = []; parts = []; at = 0; plain = 0;

  bytes(data) {
    const byteOffset = this.at;
    this.parts.push(data); this.at += data.length;
    while (this.at % 4) { this.parts.push(new Uint8Array(1)); this.at++; }
    return { buffer: 0, byteOffset, byteLength: data.length };
  }
  raw(data) { return this.views.push(this.bytes(data)) - 1; }
  /** `size` elements of `stride` bytes, packed. */
  packed(data, count, stride, mode = 'ATTRIBUTES', filter) {
    const small = MeshoptEncoder.encodeGltfBuffer(new Uint8Array(data.buffer, data.byteOffset, data.byteLength), count, stride, mode);
    // Without the extension there is nothing to read: the second buffer only has a length.
    const view = { buffer: 1, byteOffset: this.plain, byteLength: count * stride, ...(mode === 'ATTRIBUTES' && { byteStride: stride }), extensions: { EXT_meshopt_compression: { ...this.bytes(small), byteStride: stride, count, mode, ...(filter && { filter }) } } };
    this.plain += count * stride + (4 - (count * stride) % 4) % 4;
    return this.views.push(view) - 1;
  }
  accessor(bufferView, componentType, type, count, more = {}) { return this.accessors.push({ bufferView, componentType, type, count, ...more }) - 1; }

  file(json) {
    const packed = this.plain > 0, bin = Buffer.concat(this.parts), all = {
      ...json, ...(packed && { extensionsUsed: [...new Set([...json.extensionsUsed ?? [], 'EXT_meshopt_compression'])], extensionsRequired: [...new Set([...json.extensionsRequired ?? [], 'EXT_meshopt_compression'])] }),
      ...(this.accessors.length > 0 && { accessors: this.accessors }), bufferViews: this.views, buffers: [{ byteLength: bin.length }, ...(packed ? [{ byteLength: this.plain, extensions: { EXT_meshopt_compression: { fallback: true } } }] : [])],
    };
    let text = Buffer.from(JSON.stringify(all));
    text = Buffer.concat([text, Buffer.alloc((4 - text.length % 4) % 4, 0x20)]);
    const head = Buffer.alloc(20), mid = Buffer.alloc(8);
    head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(28 + text.length + bin.length, 8); head.writeUInt32LE(text.length, 12); head.writeUInt32LE(0x4e4f534a, 16);
    mid.writeUInt32LE(bin.length, 0); mid.writeUInt32LE(0x004e4942, 4);
    return Buffer.concat([head, text, mid, bin]);
  }
}
