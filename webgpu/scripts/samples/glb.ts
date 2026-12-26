/** A piece of a model: triangles of one material. Whatever may be left out is left out of the file too. */
export interface Part { name: string; /** Index in the materials. */ material: number; positions: readonly number[]; normals?: readonly number[]; uvs?: readonly number[]; colors?: readonly number[]; indices?: readonly number[]; /** By columns. */ matrix?: readonly number[] }
export interface Picture { bytes: Uint8Array; type: 'image/ktx2' | 'image/png' }

const FLOAT = 5126, UINT = 5125, ARRAY = 34962, ELEMENTS = 34963;

/** Writes parts, glTF materials and the pictures they name by index to one binary glTF file. */
export function glb(parts: readonly Part[], materials: readonly Record<string, unknown>[], pictures: readonly Picture[] = []): Uint8Array<ArrayBuffer> {
  const chunks: Uint8Array[] = [], bufferViews: Record<string, number>[] = [], accessors: Record<string, unknown>[] = [];
  let size = 0;
  const keep = (bytes: Uint8Array, target?: number): number => {
    const padded = new Uint8Array(Math.ceil(bytes.length / 4) * 4);
    padded.set(bytes);
    chunks.push(padded);
    bufferViews.push({ buffer: 0, byteOffset: size, byteLength: bytes.length, ...(target && { target }) });
    size += padded.length;
    return bufferViews.length - 1;
  };
  const list = (values: readonly number[], wide: number, type: string): number => {
    const rows = Array.from({ length: values.length / wide }, (_, i) => values.slice(i * wide, i * wide + wide)), edge = (pick: (...v: number[]) => number): number[] => Array.from({ length: wide }, (_, k) => rows.reduce((best, row) => pick(best, Math.fround(row[k]!)), Math.fround(rows[0]![k]!)));
    accessors.push({ bufferView: keep(new Uint8Array(Float32Array.from(values).buffer), ARRAY), componentType: FLOAT, count: rows.length, type, min: edge(Math.min), max: edge(Math.max) });
    return accessors.length - 1;
  };
  const meshes = parts.map(({ name, material, positions, normals, uvs, colors, indices }) => {
    const attributes = { POSITION: list(positions, 3, 'VEC3'), ...(normals && { NORMAL: list(normals, 3, 'VEC3') }), ...(uvs && { TEXCOORD_0: list(uvs, 2, 'VEC2') }), ...(colors && { COLOR_0: list(colors, 3, 'VEC3') }) };
    if (!indices) return { name, primitives: [{ attributes, material }] };
    accessors.push({ bufferView: keep(new Uint8Array(Uint32Array.from(indices).buffer), ELEMENTS), componentType: UINT, count: indices.length, type: 'SCALAR' });
    return { name, primitives: [{ attributes, indices: accessors.length - 1, material }] };
  });
  const images = pictures.map(({ bytes, type }) => ({ bufferView: keep(bytes), mimeType: type })), packed = pictures.some((p) => p.type === 'image/ktx2'), used = [...new Set([...packed ? ['KHR_texture_basisu'] : [], ...materials.flatMap((m) => Object.keys(m.extensions ?? {}))])];
  const json = {
    asset: { version: '2.0', generator: 'webgpu/scripts/samples' }, ...(used.length > 0 && { extensionsUsed: used }), ...(packed && { extensionsRequired: ['KHR_texture_basisu'] }),
    scene: 0, scenes: [{ nodes: parts.map((_, i) => i) }], nodes: parts.map(({ name, matrix }, i) => ({ name, mesh: i, ...(matrix && { matrix }) })), meshes, materials, accessors, bufferViews, buffers: [{ byteLength: size }],
    ...(images.length > 0 && { images, samplers: [{ magFilter: 9729, minFilter: 9987, wrapS: 10497, wrapT: 10497 }], textures: pictures.map(({ type }, source) => (type === 'image/ktx2' ? { sampler: 0, extensions: { KHR_texture_basisu: { source } } } : { sampler: 0, source })) }),
  };
  const text = new TextEncoder().encode(JSON.stringify(json)), head = new Uint8Array(Math.ceil(text.length / 4) * 4).fill(0x20), out = new Uint8Array(28 + head.length + size), words = new DataView(out.buffer);
  head.set(text);
  [0x46546c67, 2, out.length, head.length, 0x4e4f534a].forEach((v, i) => words.setUint32(i * 4, v, true));
  out.set(head, 20);
  [size, 0x004e4942].forEach((v, i) => words.setUint32(20 + head.length + i * 4, v, true));
  let at = 28 + head.length;
  for (const chunk of chunks) { out.set(chunk, at); at += chunk.length; }
  return out;
}
