// The dev harness for sky and light. Query: preset, hour, look=azimuth,elevation in degrees (azimuth from south toward east), fov, webgl, small (the map of phones),
// t (seconds on the clock), frames (how many to draw from there, 60 to the second), light=hours (measures what falls on the ground), time (measures the redrawing).
import { Box3, BoxGeometry, DataUtils, Mesh, MeshStandardNodeMaterial, PerspectiveCamera, PlaneGeometry, Scene, SphereGeometry, Vector3, WebGPURenderer } from 'three/webgpu';
import { ExposureController } from '../src/core/ExposureController';
import { installToneMapping, toneMappingFor } from '../src/rendering/toneMapping';
import { HeightFog } from '../src/rendering/tsl/heightFogNode';
import { SkyAndLightingSystem, type LightingPreset } from '../src/scene/SkyAndLightingSystem';

const query = new URLSearchParams(location.search), look = query.get('look')?.split(',').map((v) => Number(v) * Math.PI / 180);
const renderer = new WebGPURenderer({ antialias: true, forceWebGL: query.has('webgl') });
await renderer.init();
renderer.frameAutoUpdate = false;
renderer.updateFrame(Number(query.get('t') ?? 2));
renderer.setSize(innerWidth, innerHeight); installToneMapping(renderer); renderer.toneMapping = toneMappingFor('agx'); renderer.shadowMap.enabled = true; document.body.append(renderer.domElement);
const scene = new Scene(), camera = new PerspectiveCamera(Number(query.get('fov') ?? 65), innerWidth / innerHeight, 0.05, 4000), fog = new HeightFog(), exposure = new ExposureController({ outdoorLux: 1000, indoorLux: 100 });
scene.fogNode = fog.node;
const add = (g: PlaneGeometry | BoxGeometry | SphereGeometry, color: number, roughness: number, metalness: number, x: number, y: number, z: number) => { const m = new Mesh(g, new MeshStandardNodeMaterial({ color, roughness, metalness })); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
add(new PlaneGeometry(3000, 3000), 0x8a857a, 0.9, 0, 0, 0, 0).rotation.x = -Math.PI / 2;
if (!look) { add(new BoxGeometry(3, 3.2, 3), 0xe8e4da, 0.8, 0, -3.5, 1.6, 0); add(new SphereGeometry(1, 48, 32), 0xffffff, 0.05, 1, 0, 1, 0); add(new SphereGeometry(1, 48, 32), 0x777777, 0.5, 0, 2.6, 1, 0); }
const settled = async (): Promise<number> => { await (renderer.backend as unknown as { device?: GPUDevice }).device?.queue.onSubmittedWorkDone(); return performance.now(); };
const before = await settled();
const lighting = new SkyAndLightingSystem(renderer, scene, fog, exposure, { shadowMapSize: 2048, skySize: 256, clouds: !query.has('small') }, (query.get('preset') ?? 'bright-midday') as LightingPreset);
if (query.has('hour')) { lighting.setHour(Number(query.get('hour'))); lighting.update(9); lighting.update(9); }
lighting.setShadowBounds(new Box3(new Vector3(-6, 0, -3), new Vector3(5, 3.5, 3)));
exposure.settle();
lighting.update(0.016);
renderer.toneMappingExposure = exposure.exposure;
if (look) { camera.position.set(0, 1.65, 0); camera.lookAt(Math.sin(look[0]!) * Math.cos(look[1]!), 1.65 + Math.sin(look[1]!), Math.cos(look[0]!) * Math.cos(look[1]!)); }
else { camera.position.set(4, 1.65, -7); camera.lookAt(-3.5, 2.2, 2); }
for (let i = 0; i < 3; i++) { lighting.update(0.001); renderer.render(scene, camera); await new Promise(requestAnimationFrame); }
const made = await settled() - before;
for (let i = 0; i < Number(query.get('frames') ?? 0); i++) { renderer.updateFrame(1 / 60); lighting.update(1 / 60); renderer.render(scene, camera); if (i % 8 === 0) await new Promise(requestAnimationFrame); }
/** Milliseconds from start to finish on the GPU: a rough sky as the slider moves, and a rough and a fine one. */
async function time(delta: number, count = 6): Promise<number> {
  let best = Infinity;
  for (let i = 0; i < count; i++) {
    const t0 = await settled();
    lighting.setHour(lighting.hour + 0.001 * i); lighting.update(delta);
    best = Math.min(best, await settled() - t0);
  }
  return Math.round(best * 10) / 10;
}
/** Lux on open level ground from a cube of the sky, per channel. */
async function falling(name: 'clear' | 'target'): Promise<number[]> {
  const cube = (lighting as unknown as Record<string, { width: number }>)[name]!, n = cube.width, sum = [0, 0, 0];
  for (let face = 0; face < 6; face++) {
    if (face === 3) continue;
    const px = await renderer.readRenderTargetPixelsAsync(cube as never, 0, 0, n, n, 0, face) as Uint16Array;
    const row = px.length / 4 / n;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n * 2 - 1, v = 1 - (j + 0.5) / n * 2, r2 = 1 + u * u + v * v, y = face === 2 ? 1 : v;
      if (y <= 0) continue;
      const w = y / (r2 * r2) * 4 / (n * n) * 1000;
      for (let c = 0; c < 3; c++) sum[c]! += DataUtils.fromHalfFloat(px[(j * row + i) * 4 + c]!) * w;
    }
  }
  return sum.map(Math.round);
}
const light: Record<string, unknown> = {};
if (query.has('light')) for (const hour of (query.get('light') || String(lighting.hour)).split(',').map(Number)) {
  lighting.setHour(hour); lighting.update(9); lighting.update(9);
  const { low, high, above, below } = (lighting as unknown as { clouds: Record<string, { value: { r: number; g: number; b: number } }> }).clouds, lux = (c: typeof low) => [c!.value.r, c!.value.g, c!.value.b].map((v) => Math.round(v * 1000));
  light[hour] = { clear: await falling('clear'), cloudy: await falling('target'), said: lighting.daylight.sky.map(Math.round), low: lux(low), high: lux(high), above: lux(above), below: lux(below) };
}
Object.assign(window, { lighting, ready: { ...light, ev: exposure.ev100, elevation: lighting.sunPosition.elevation * 57.3, ...(query.has('time') ? { made: Math.round(made), rough: await time(0.13), whole: await time(9) } : {}) } });
