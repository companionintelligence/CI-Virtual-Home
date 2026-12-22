// CPU tests against unbuilt source. Resolves browser .js imports to their .ts
// counterparts in memory; emits no website/runtime files.
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root = new URL('../', import.meta.url).href;
export async function resolve(specifier, context, nextResolve) {
  if (specifier === 'three') return nextResolve(new URL('../assets/vendor/three/three.module.min.js', import.meta.url).href, context);
  if (specifier.startsWith('.') && specifier.endsWith('.js') && context.parentURL?.startsWith(root)) {
    const candidate = fileURLToPath(new URL(specifier, context.parentURL)).replace(/\.js$/, '.ts');
    if (fs.existsSync(candidate)) return nextResolve(pathToFileURL(candidate).href, context);
  }
  return nextResolve(specifier, context);
}
