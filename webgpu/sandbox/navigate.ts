// Walks, orbits and photographs the test house: ?webgl for the WebGL2 backend, ?mode=walk|photo to start in a mode. With ?house=<id> it is one of the site's homes, see navigate.house.ts.
import { NeutralToneMapping, PerspectiveCamera, Scene, WebGPURenderer } from 'three/webgpu';
import { exposureFromEV100, ev100FromLux } from '../src/core/photometry';
import { NavigationController, type NavigationMode } from '../src/navigation/NavigationController';
import { Fade } from '../src/xr/Fade';
import { drawTestHouse } from './navigate.scene';

const query = new URLSearchParams(location.search), app = document.querySelector<HTMLElement>('#app')!, ui = document.querySelector<HTMLElement>('#ui')!, bar = document.querySelector<HTMLElement>('#bar')!;

if (query.has('house')) await (await import('./navigate.house')).openHouse(query.get('house')!, app, ui, bar); else await openTestHouse();

async function openTestHouse(): Promise<void> {
  const renderer = new WebGPURenderer({ antialias: true, forceWebGL: query.has('webgl') });
  await renderer.init();
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = exposureFromEV100(ev100FromLux(20_000));
  app.append(renderer.domElement);
  const scene = new Scene(), camera = new PerspectiveCamera(50, 1, 0.05, 4000), home = drawTestHouse(scene), fade = new Fade(ui), nav = new NavigationController({ camera, element: app, overlay: ui, veil: fade });
  const resize = (): void => { renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); };
  addEventListener('resize', resize);
  resize();
  nav.setHome(home);
  for (const mode of ['orbit', 'walk', 'photo'] as NavigationMode[]) { const b = document.createElement('button'); b.textContent = mode; b.onclick = () => nav.setMode(mode); nav.onMode((m) => b.setAttribute('aria-pressed', String(m === mode))); bar.append(b); }
  if (query.has('mode')) nav.setMode(query.get('mode') as NavigationMode);
  let last = performance.now(), frames = 0;
  const motions: Record<string, number> = {};
  nav.onMove((m) => { motions[m] = (motions[m] ?? 0) + 1; });
  await renderer.setAnimationLoop((time: number) => {
    const delta = Math.min(0.1, Math.max(0, (time - last) / 1000));
    last = time;
    fade.update(delta);
    nav.update(delta);
    renderer.render(scene, camera);
    if (++frames === 3) Object.assign(window, { ready: true });
  });
  Object.assign(window, { nav, camera, motions });
}
