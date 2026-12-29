import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import { shares } from './scripts/shares/plugin.ts';
import { site } from './site/plugin.ts';
import { harbourChat } from './harbourChat.ts';

/**
 * three builds shaders for 8 ms and then waits for the next frame, so more than half of the time goes by unused. A home is built behind a cover, whose bar needs no more than a step now and then.
 * Only in what is built: a server for development serves three as it is.
 */
const longerSlices = (): Plugin => ({
  name: 'longer-slices',
  apply: 'build',
  transform(code, id) {
    if (!id.endsWith('/three.webgpu.js')) return null;
    const was = 'const _compileYieldInterval = 8;';
    if (!code.includes(was)) this.error(`three no longer says "${was}"`);
    return { code: code.replace(was, 'const _compileYieldInterval = 28;'), map: null };
  },
});

export default defineConfig({
  base: './',
  // The pages around the player: written by site/ from the repository's own data.
  plugins: [harbourChat(), longerSlices(), site()],
  // Addons import 'three', which is a second, WebGL-only build of the library; everything here uses the WebGPU one.
  resolve: { alias: [
    { find: /^three$/, replacement: 'three/webgpu' },
    // Only pictures packed with zstd need this decoder, and there are none.
    { find: /^\.\.\/libs\/zstddec\.module\.js$/, replacement: fileURLToPath(new URL('./src/rendering/noZstd.ts', import.meta.url)) },
  ] },
  build: { target: 'es2023', chunkSizeWarningLimit: 1600 },
  // Workers load what few visits need only when it is asked for, and of the rest what the place itself takes.
  worker: { format: 'es', plugins: shares },
  server: { port: 5199, strictPort: true },
});
