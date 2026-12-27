// Finishes up close and from afar. ?set=brick,oak (all when left out) &view=0.5,3,20,ball,floor,wall &color=%23c9bfae &preset=overcast-morning &size=512 &steps=0-6 &lamp (by one warm lamp) &from=0&count=6 &all (bakes every finish) &webgl
// One row per finish, one column per view, each at the pixel density of a 1080p screen. A number is a wall seen from that many metres.
import { BufferAttribute, BufferGeometry, Color, Mesh, MeshStandardNodeMaterial, PerspectiveCamera, PlaneGeometry, PointLight, Scene, SphereGeometry, Vector3, WebGPURenderer } from 'three/webgpu';
import { attribute } from 'three/tsl';
import { textureLimits } from '../src/core/detect';
import { ExposureController } from '../src/core/ExposureController';
import { FINISHES, finishIndex, type Finish } from '../src/rendering/materials/finishes';
import { MaterialLibrary } from '../src/rendering/materials/ArchitecturalMaterials';
import type { V4 } from '../src/rendering/materials/finishSurface';
import { HeightFog } from '../src/rendering/tsl/heightFogNode';
import { installToneMapping, toneMappingFor } from '../src/rendering/toneMapping';
import { SkyAndLightingSystem, type LightingPreset } from '../src/scene/SkyAndLightingSystem';

const query = new URLSearchParams(location.search), webgl = query.has('webgl');
const from = Number(query.get('from') ?? 0), set = (query.get('set')?.split(',') ?? FINISHES).slice(from, from + Number(query.get('count') ?? 999)) as Finish[], views = (query.get('view') ?? '0.5,3,20,ball').split(',');

let pipelines = 0;
const device = GPUDevice.prototype, create = device.createRenderPipeline, createAsync = device.createRenderPipelineAsync;
device.createRenderPipeline = function (d) { pipelines++; return create.call(this, d); };
device.createRenderPipelineAsync = function (d) { pipelines++; return createAsync.call(this, d); };

const renderer = new WebGPURenderer({ antialias: true, forceWebGL: webgl, requiredLimits: webgl ? {} : await textureLimits() });
await renderer.init();
renderer.setSize(innerWidth, innerHeight); installToneMapping(renderer); renderer.toneMapping = toneMappingFor('agx'); renderer.autoClear = false; document.body.append(renderer.domElement);
const settled = async (): Promise<void> => { const { backend } = renderer as unknown as { backend: { device?: GPUDevice; gl?: WebGL2RenderingContext } }; if (backend.device) await backend.device.queue.onSubmittedWorkDone(); else backend.gl?.finish(); };

await settled();
const start = performance.now();
const library = new MaterialLibrary(renderer, { textureSize: Number(query.get('size') ?? 1024), parallaxSteps: Number(query.get('steps') ?? 5), parallaxFadeEnd: 10, anisotropy: 8 }), constructed = performance.now() - start;
await settled();
const warmed = performance.now() - start, t0 = performance.now();
await library.use(query.has('all') ? FINISHES : set);
const submitted = performance.now() - t0;
await settled();
const baked = performance.now() - t0, bakePipelines = pipelines;

const scene = new Scene(), exposure = new ExposureController({ outdoorLux: 1000, indoorLux: 100 }), lighting = new SkyAndLightingSystem(renderer, scene, new HeightFog(), exposure, { shadowMapSize: 1024, skySize: 256, clouds: false }, (query.get('preset') ?? 'bright-midday') as LightingPreset);
if (query.has('hour')) { lighting.setHour(Number(query.get('hour'))); lighting.update(9); }
lighting.update(0.016);
lighting.sun.castShadow = false;
const lamp = query.has('lamp');
if (lamp) { const bulb = new PointLight(new Color(1, 0.62, 0.3), 40); bulb.position.set(1.6, 2.4, 3.2); lighting.sun.visible = false; scene.add(bulb); scene.environment = null; scene.environmentIntensity = 0; }
renderer.toneMappingExposure = lamp ? 0.35 : exposure.settle();

/** One material shows every finish: each vertex names its own in the fourth part of its normal, as a home's batches do. */
const material = new MeshStandardNodeMaterial(), surface = library.finishSurface({ finish: attribute<'vec4'>('normal', 'vec4').w.mul(32767).round().toInt() as never, ...(query.has('color') ? { paint: attribute<'vec4'>('paint', 'vec4') as unknown as V4 } : {}) });
Object.assign(material, { colorNode: surface.color, normalNode: surface.normal, roughnessNode: surface.roughness, metalnessNode: surface.metalness });
const tint = new Color(query.get('color') ?? '#ffffff'), paint = [tint.r, tint.g, tint.b].map((c) => Math.round(Math.sqrt(c / 4) * 255));
/** Turns a three.js shape of w by h metres into one of ours. */
const shaped = (g: BufferGeometry, finish: Finish, w: number, h: number): BufferGeometry => {
  const n = g.getAttribute('position').count, normal = g.getAttribute('normal'), uv = g.getAttribute('uv'), packed = new Int16Array(n * 4), paints = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    packed.set([normal.getX(i) * 32767, normal.getY(i) * 32767, normal.getZ(i) * 32767, finishIndex(finish)], i * 4);
    paints.set([...paint, 64], i * 4);
    uv.setXY(i, uv.getX(i) * w, uv.getY(i) * h);
  }
  g.setAttribute('normal', new BufferAttribute(packed, 4, true)); g.setAttribute('paint', new BufferAttribute(paints, 4, true));
  return g;
};
const floor = (finish: Finish): Mesh => { const mesh = new Mesh(shaped(new PlaneGeometry(12, 12), finish, 12, 12), material); mesh.rotation.x = -Math.PI / 2; mesh.position.set(0, 0, 6); return mesh; };
const wall = (finish: Finish): Mesh => { const mesh = new Mesh(shaped(new PlaneGeometry(12, 3), finish, 12, 3), material); mesh.position.set(0, 1.5, 0); return mesh; };
const ball = (finish: Finish): Mesh => { const mesh = new Mesh(shaped(new SphereGeometry(0.25, 64, 48), finish, Math.PI / 2, Math.PI / 4), material); mesh.position.set(0, 1.5, 1); return mesh; };

const camera = new PerspectiveCamera(), density = 1080 / (2 * Math.tan(30 * Math.PI / 180)), w = innerWidth / views.length, h = innerHeight / set.length;
const turn = Number(query.get('turn') ?? 20) * Math.PI / 180;
renderer.clear();
renderer.setScissorTest(true);
for (let pass = 0; pass < 2; pass++) for (const [row, finish] of set.entries()) for (const [column, view] of views.entries()) {
  const away = Number(view), mesh = view === 'floor' || view === 'path' ? floor(finish) : view === 'ball' ? ball(finish) : wall(finish), at = new Vector3(0.35, 1.5, 0), eye = new Vector3();
  if (view === 'floor') { at.set(0, 0, 4.5); eye.set(0, 1.6, 7.5); } else if (view === 'path') { at.set(0, 0, 3); eye.set(0, 1.6, 11.5); } else if (view === 'ball') { at.set(0, 1.5, 1); eye.set(0.2, 1.65, 1.95); } else if (view === 'wall') { at.set(0, 1.5, 0); eye.set(0, 1.6, 9); } else eye.set(at.x + Math.sin(turn) * away, 1.5 + away * 0.02, Math.cos(turn) * away);
  // A wall and a floor are shown whole; the rest are crops of what a 1080p screen would show.
  camera.fov = 2 * Math.atan(view === 'wall' ? 6.2 / 9 * h / w : view === 'floor' ? 0.75 : h / 2 / density) * 180 / Math.PI;
  camera.aspect = w / h; camera.near = 0.02; camera.far = 4000; camera.updateProjectionMatrix();
  camera.position.copy(eye); camera.lookAt(at);
  scene.add(mesh);
  renderer.setViewport(column * w, row * h, w - 2, h - 2); renderer.setScissor(column * w, row * h, w - 2, h - 2);
  renderer.clear(); renderer.render(scene, camera);
  scene.remove(mesh);
  if (pass > 0) document.body.append(Object.assign(document.createElement('div'), { textContent: `${finish} ${Number.isNaN(away) ? view : `${view} m`}`, style: `position:absolute;left:${column * w + 6}px;top:${row * h + 4}px;font:12px sans-serif;color:#fff;text-shadow:0 0 3px #000,0 0 3px #000` }));
}
await settled();
Object.assign(window, { ready: { finishes: query.has('all') ? FINISHES.length : set.length, constructed: Math.round(constructed), warmed: Math.round(warmed), submitted: Math.round(submitted), baked: Math.round(baked), pipelines: bakePipelines, megabytes: Math.round(library.bytes / 1e6) } });
