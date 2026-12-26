// Every print of the atlas, flat. ?names=botanical,rug-kilim or ?set=styles|motifs|stories|rugs|round|papers &aspect=0.75 &seed=3 or 1,2,3 &size=1024 &colors=%23f1ebdd,%23b8603a,... &gap=8 &webgl
// ?lit hangs them on a wall in daylight with the relief of a finish: how a material takes a print and a finish together.
import { BufferAttribute, BufferGeometry, Color, Mesh, MeshBasicNodeMaterial, MeshStandardNodeMaterial, OrthographicCamera, PerspectiveCamera, Scene, WebGPURenderer } from 'three/webgpu';
import { texture, vec4 } from 'three/tsl';
import { textureLimits } from '../src/core/detect';
import { ExposureController } from '../src/core/ExposureController';
import { MaterialLibrary } from '../src/rendering/materials/ArchitecturalMaterials';
import { finishIndex, type Finish } from '../src/rendering/materials/finishes';
import type { V4 } from '../src/rendering/materials/finishSurface';
import { installToneMapping, toneMappingFor } from '../src/rendering/toneMapping';
import { HeightFog } from '../src/rendering/tsl/heightFogNode';
import { createPrintAtlas, metresOnSurface, printColor } from '../src/scene/prints';
import { DRAWINGS } from '../src/scene/prints/names';
import { inAtlas, placePrints } from '../src/scene/prints/places';
import { SkyAndLightingSystem, type LightingPreset } from '../src/scene/SkyAndLightingSystem';

const SETS: Record<string, string[]> = {
  styles: ['contour-hills', 'botanical-branch', 'colour-arches', 'tidal-lines', 'stone-balance', 'sun-study', 'paper-cut', 'city-blocks', 'orbital', 'woven-grid'],
  motifs: ['abstract', 'geometric', 'line', 'landscape', 'botanical', 'seascape', 'sunset', 'sunburst', 'map', 'mountains', 'floral', 'arches', 'colourfield', 'skyline', 'lemons', 'motif-0', 'motif-1', 'motif-2'],
  stories: ['animal', 'story-moon', 'story-whale', 'story-balloon', 'story-frog', 'story-frog-rana'],
  rugs: ['diamond', 'solid', 'border', 'kilim', 'medallion', 'stripe', 'check', 'dots', 'play', 'flatweave', 'abstract', 'hide'].map((name) => `rug-${name}`),
  round: ['border', 'medallion', 'diamond', 'solid', 'dots', 'play'].map((name) => `rug-${name}-round`),
  papers: ['stripe', 'dot', 'botanical', 'grid'].map((name) => `paper-${name}`),
  lids: ['core-top', 'core-side'],
  // ?set=drawings&from=0&to=32 shows the small drawings by themselves, with &layout=pages:letter on that page.
  drawings: DRAWINGS.slice(Number(new URLSearchParams(location.search).get('from') ?? 0), Number(new URLSearchParams(location.search).get('to') ?? 200)).map((name) => { const layout = new URLSearchParams(location.search).get('layout'); return layout ? `${layout}/${name}` : `drawing:${name}`; }),
};
const query = new URLSearchParams(location.search), size = Number(query.get('size') ?? 1024), webgl = query.has('webgl'), lit = query.has('lit');
const names = query.get('names')?.split(',') ?? (query.get('set') ?? 'styles').split(',').flatMap((key) => SETS[key]!), seeds = (query.get('seed') ?? '3').split(',').map(Number);
const colors = query.get('colors')?.split(',') ?? ['#efe8d9', '#b8603a', '#4f7a80', '#d3a148', '#2c3136'], aspect = Number(query.get('aspect') ?? (names.every((n) => n.startsWith('rug-')) ? 1.45 : 1.3));
const asked = names.flatMap((name) => seeds.map((seed) => ({ name, colors, seed, aspect: name.endsWith('-round') || SETS.papers!.includes(name) ? 1 : aspect })));
// &metres=0.5: how large the pictures would hang; small ones share a layer.
const prints = placePrints(asked, asked.map(() => Number(query.get('metres') ?? 2)));

const renderer = new WebGPURenderer({ antialias: true, forceWebGL: webgl, requiredLimits: webgl ? {} : await textureLimits() });
await renderer.init();
renderer.setSize(innerWidth, innerHeight); document.body.append(renderer.domElement);

const t0 = performance.now(), atlas = createPrintAtlas(prints, { size, renderer });
/** One node for all homes: point its `value` at the next home's atlas. */
const map = texture(atlas.texture);

const gap = Number(query.get('gap') ?? 8), n = prints.length, W = innerWidth, H = innerHeight;
let columns = 1, unit = 0;
const widest = Math.max(...prints.map((p) => p.aspect));
for (let c = 1; c <= n; c++) { const u = Math.min(W / c - gap, (H / Math.ceil(n / c) - gap) * widest); if (u > unit) { unit = u; columns = c; } }
const rows = Math.ceil(n / columns), position: number[] = [], uvs: number[] = [], index: number[] = [], normals: number[] = [];
prints.forEach((p, i) => {
  const wide = unit * p.aspect / widest, tall = unit / widest, x = (W - columns * (unit + gap)) / 2 + (i % columns + 0.5) * (unit + gap), y = H - (H - rows * (unit / widest + gap)) / 2 - (Math.floor(i / columns) + 0.5) * (unit / widest + gap), o = i * 4;
  // As MeshBuilder writes it: 0.002..0.998 across and up.
  for (const [s, t] of [[0, 0], [1, 0], [1, 1], [0, 1]] as const) { position.push(x + (s - 0.5) * wide, y + (t - 0.5) * tall, 0); uvs.push(...inAtlas(p, 0.002 + 0.996 * s, 0.002 + 0.996 * t)); normals.push(0, 0, 1); }
  index.push(o, o + 1, o + 2, o, o + 2, o + 3);
});
const geometry = new BufferGeometry(), scene = new Scene();
geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3)); geometry.setAttribute('normal', new BufferAttribute(new Float32Array(normals), 3)); geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uvs), 2)); geometry.setIndex(index);
if (lit) {
  // Pixels become millimetres, so the wall is as wide in metres as the window is in thousands of pixels.
  geometry.scale(0.001, 0.001, 0.001);
  installToneMapping(renderer); renderer.toneMapping = toneMappingFor('agx');
  const library = new MaterialLibrary(renderer, { textureSize: 1024, parallaxSteps: 5, parallaxFadeEnd: 10, anisotropy: 8 }), exposure = new ExposureController({ outdoorLux: 1000, indoorLux: 100 }), finish = (query.get('finish') ?? 'paper') as Finish;
  await library.use([finish]);
  // The print holds the color, so the finish must average white: paint it an absolute #ffffff. Its relief needs metres, which come from the world since `uv` is taken by the print.
  const surface = library.finishSurface({ finish: finishIndex(finish), uv: metresOnSurface(), paint: vec4(0.5, 0.5, 0.5, 64 / 255) as unknown as V4 });
  const material = new MeshStandardNodeMaterial();
  Object.assign(material, { colorNode: surface.color.mul(printColor(map)), normalNode: surface.normal, roughnessNode: surface.roughness, metalnessNode: surface.metalness, aoNode: surface.cavity });
  scene.add(new Mesh(geometry, material));
  const lighting = new SkyAndLightingSystem(renderer, scene, new HeightFog(), exposure, { shadowMapSize: 1024, skySize: 256, clouds: false }, (query.get('preset') ?? 'bright-midday') as LightingPreset);
  lighting.update(0.016); lighting.sun.castShadow = false; renderer.toneMappingExposure = exposure.settle();
} else {
  const material = new MeshBasicNodeMaterial();
  material.colorNode = printColor(map);
  scene.background = new Color('#8c8880'); scene.add(new Mesh(geometry, material));
}
const camera = lit ? new PerspectiveCamera(50, W / H, 0.05, 4000) : new OrthographicCamera(0, W, H, 0, -1, 1);
if (lit) { const far = Number(query.get('far') ?? 0.8); camera.position.set(W / 2000 + Number(query.get('side') ?? -0.5), H / 2000, far); camera.lookAt(W / 2000, H / 2000, 0); }
renderer.render(scene, camera);
await atlas.ready;
const painted = Math.round(performance.now() - t0);
for (let i = 0; i < 3; i++) { await new Promise(requestAnimationFrame); renderer.render(scene, camera); }
Object.assign(window, { ready: { prints: atlas.count, size, painted, freed: (atlas.texture.image as { data: unknown }).data === null } });
