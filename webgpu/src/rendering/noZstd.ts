/** Stands in for the zstd decoder that three's loader of KTX2 textures brings along, 33 kB on the line. The pictures here are packed as Basis, which has a decoder of its own. */
export class ZSTDDecoder {
  init(): Promise<void> { return Promise.reject(new Error('This picture is packed with zstd. Pack it as Basis, or take the alias out of vite.config.ts')); }
}
