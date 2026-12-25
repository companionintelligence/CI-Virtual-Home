// The test house in an emulated headset, on the WebGL2 backend. ?mono shows one eye across the page, ?framebuffer draws without projection layers, ?webgpu uses the
// WebGPU backend, ?device=quest2|questPro is another headset, ?late one that wants more frames than it gets, ?none a computer without one, ?computer a headset on a
// computer, which draws with a reversed depth buffer, ?unbound one that cannot show what WebGPU draws, ?caption a story that is playing.
import { metaQuest2, metaQuest3, metaQuestPro, XRDevice } from 'iwer';
import { Box3, Mesh, MeshBasicNodeMaterial, SphereGeometry } from 'three/webgpu';
import { vec3 } from 'three/tsl';
import { Engine } from '../src/core/Engine';
import { exposureFromEV100, ev100FromLux } from '../src/core/photometry';
import { NavigationController } from '../src/navigation/NavigationController';
import type { HomeView } from '../src/scene/OpenHome';
import { displayed } from '../src/xr/display';
import { Fade } from '../src/xr/Fade';
import type { PanelContent } from '../src/xr/panelLayout';
import { StereoView } from '../src/xr/StereoView';
import { XRManager } from '../src/xr/XRManager';
import { completeHeadset } from './headset';
import { openFixture, STOREY } from './navigate.fixture';
import { drawTestHouse } from './navigate.scene';

const query = new URLSearchParams(location.search), configs = { quest2: metaQuest2, quest3: metaQuest3, questPro: metaQuestPro };
// The page runs at 60 frames a second. A headset that wants 90, as with ?late, gets every frame late.
const rate = query.has('late') ? 90 : 60, config = { ...(configs[query.get('device') as keyof typeof configs] ?? metaQuest3), supportedFrameRates: [rate], internalNominalFrameRate: rate };
const { userAgent } = navigator, device = new XRDevice(config, { stereoEnabled: !query.has('mono') });
// The browser of this computer may know headsets as well; the emulated one takes its place.
if (!query.has('none')) { device.installRuntime({ forceInstall: true }); if (!query.has('webgpu')) completeHeadset(device, !query.has('framebuffer')); }
if (query.has('unbound')) delete (globalThis as { XRGPUBinding?: unknown }).XRGPUBinding;
if (query.has('unbound') || query.has('computer')) Object.defineProperty(navigator, 'userAgent', { value: userAgent, configurable: true });
const app = document.querySelector<HTMLElement>('#app')!, ui = document.querySelector<HTMLElement>('#ui')!, bar = document.querySelector<HTMLElement>('#bar')!;
const engine = await Engine.create({ container: app, forceWebGL: !query.has('webgpu'), store: null });
engine.setExposure(exposureFromEV100(ev100FromLux(20_000)));
const { scene, camera, renderer, quality } = engine, home = drawTestHouse(scene), log: string[] = [];
const fade = new Fade(ui), navigation = new NavigationController({ camera, element: app, overlay: ui, veil: fade });
navigation.setHome(home);
/** Takes the test house apart: what stands on a storey goes up with it, or away. */
const parts = home.group.children.filter((o): o is Mesh => o instanceof Mesh).map((mesh) => ({ mesh, level: Math.max(0, Math.floor((new Box3().setFromObject(mesh).min.y + 0.1) / STOREY)) }));
const show = (view: HomeView): void => {
  const open = view.mode === 'whole' ? null : openFixture(home.plan, view), lifts = new Map(open?.rooms().map(({ storey, at }) => [storey, at.y - 1.1 - storey * STOREY]));
  for (const { mesh, level } of parts) { mesh.visible = level <= (open?.top ?? 2); mesh.position.y = lifts.get(level) ?? 0; }
  navigation.setOpened(open);
};
navigation.onRoom((room, how) => { log.push(`${how ?? 'left'} ${room?.id ?? ''}`.trim()); if (room && how === 'tap') void navigation.flyInto(room, () => { log.push('inside'); show({ mode: 'whole' }); }); });
/** Seen wherever nothing stands before it. */
const mark = new Mesh(new SphereGeometry(0.25), new MeshBasicNodeMaterial({ fog: false, colorNode: displayed(vec3(0.9, 0.05, 0.9) as never) }));
mark.visible = false; scene.add(mark);
let light = 'noon';
const panel = (): PanelContent => ({
  title: 'Test house',
  rows: [
    { title: 'Light', items: ['Noon', 'Golden hour', 'Blue hour', 'Night'].map((label) => ({ id: `light:${label.toLowerCase()}`, label, active: light === label.toLowerCase() })) },
    { title: 'Homes', items: [{ id: 'home:previous', label: 'Previous' }, { id: 'home:next', label: 'Next' }] },
    { title: 'Story', items: [{ id: 'story:play', label: 'A quiet morning' }] },
  ],
  ...(query.has('caption') ? { caption: 'The blinds open a little at seven. The kettle is on before anyone is downstairs, and the house has already looked at the weather.', dock: [{ id: 'story:next', label: 'Next' }] } : {}),
});
const xr = new XRManager({
  renderer, scene, camera, navigation, fade,
  hooks: {
    start: (mode) => { log.push(`start ${mode}`); quality.setPresenting(true); },
    end: (mode) => { log.push(`end ${mode}`); quality.setPresenting(false); },
    passthrough: (on) => { log.push(`passthrough ${on}`); home.landscape.children.forEach((o) => { if ((o as { isMesh?: boolean }).isMesh) o.visible = !on; }); },
    panel, press: (id) => { log.push(id); if (id.startsWith('light:')) light = id.slice(6); if (id === 'story:play') void navigation.flyTo([13, 4.85, 3.2], [11, 4, 1]); },
    relieve: (step) => { log.push(`relieve ${step}`); }, open: (view, atOnce) => { log.push(`open ${view.mode}${atOnce ? ' at once' : ''}`); show(view); },
  },
});
for (const mode of ['vr', 'ar'] as const) { const b = document.createElement('button'); b.textContent = mode; b.id = mode; b.onclick = async () => { log.push(await xr.enter(mode)); }; xr.onChange(() => { b.hidden = xr.support[mode] === 'unsupported' || xr.state !== 'idle'; }); b.hidden = true; bar.append(b); }
const probe = { frames: 0, views: 0, calls: 0 };
engine.onUpdate(({ delta, xrFrame }) => { fade.update(delta); xr.update(delta, xrFrame); navigation.update(delta); probe.frames++; });
const stereo = new StereoView(renderer);
engine.setDraw(() => { if (renderer.xr.isPresenting) stereo.render(scene, camera); else renderer.render(scene, camera); probe.views = renderer.xr.isPresenting ? renderer.xr.getCamera().cameras.length : 1; probe.calls = renderer.info.render.drawCalls; if (probe.frames === 3) Object.assign(window, { ready: true }); });
engine.start();
Object.assign(window, { device, engine, navigation, xr, fade, home, log, probe, mark });
