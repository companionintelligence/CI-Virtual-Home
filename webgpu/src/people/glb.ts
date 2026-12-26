/** The files that scripts/build-people.mjs writes: everything in them is packed, and nothing in them needs the large loader for models. */
export interface Packed { json: { extras: Record<string, unknown>; [key: string]: unknown }; /** The bytes of a view, unpacked. */ view(index: number): Uint8Array; /** Of an accessor. */ read(index: number): Uint8Array; picture(index: number): Blob }
interface View { byteOffset?: number; byteLength: number; extensions?: { EXT_meshopt_compression?: { byteOffset?: number; byteLength: number; count: number; byteStride: number; mode: string; filter?: string } } }

export async function openGlb(file: ArrayBuffer): Promise<Packed> {
  const { MeshoptDecoder } = await import('three/addons/libs/meshopt_decoder.module.js') as unknown as { MeshoptDecoder: { ready: Promise<void>; decodeGltfBuffer(target: Uint8Array, count: number, size: number, source: Uint8Array, mode: string, filter?: string): void } };
  await MeshoptDecoder.ready;
  const head = new DataView(file);
  if (file.byteLength < 28 || head.getUint32(0, true) !== 0x46546c67) throw new Error('This is no glTF file');
  const length = head.getUint32(12, true), json = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 20, length))) as Packed['json'], bytes = new Uint8Array(file, 28 + length), views = json.bufferViews as View[], accessors = json.accessors as { bufferView: number }[], images = json.images as { bufferView: number; mimeType: string }[];
  const view = (index: number): Uint8Array => {
    const { byteOffset = 0, byteLength, extensions } = views[index]!, packed = extensions?.EXT_meshopt_compression;
    if (!packed) return bytes.slice(byteOffset, byteOffset + byteLength);
    const out = new Uint8Array(packed.count * packed.byteStride), from = packed.byteOffset ?? 0;
    MeshoptDecoder.decodeGltfBuffer(out, packed.count, packed.byteStride, bytes.subarray(from, from + packed.byteLength), packed.mode, packed.filter);
    return out;
  };
  return { json, view, read: (index) => view(accessors[index]!.bufferView), picture: (index) => { const { bufferView, mimeType } = images[index]!, { byteOffset = 0, byteLength } = views[bufferView]!; return new Blob([bytes.slice(byteOffset, byteOffset + byteLength)], { type: mimeType }); } };
}
