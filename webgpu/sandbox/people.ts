// People in a home. ?house=<id> or ?office=<id>, &body=rb-f01, &height=1.7, &doing=read, &use=sit|window|counter|sink|stove|desk|shelf|plant|core|open, &n=<which of those>, &second=<body> for another beside the
// first, &tour walks through every room; with the switches at the top anything else. &still leaves the clock to scripts, which find everything as `window.people`:
// `film(options)` lays a stretch of movement out on one sheet, `walks(count)` walks about without drawing and reports whoever comes too close to a wall. Needs what scripts/build-people.mjs writes.
import { Vector3 } from 'three/webgpu';
import { loadLight } from '../src/light/LightField';
import { Site } from '../src/navigation/Site';
import { People } from '../src/people/People';
import type { Doing } from '../src/people/types';
import type { Vec3 } from '../src/scene/geometry/MeshBuilder';
import type { Home } from '../src/scene/HomeGenerator';
import { planPlace } from '../src/scene/planPlace';
import { query, stage, type View } from './stage';

// &headset (with &webgl) hands the scene to an emulated headset, as sandbox/xr.ts does: scripts call `stand.wear()` and move `stand.device`.
const device = query.has('headset') ? await (async () => { const [{ metaQuest3, XRDevice }, { completeHeadset }] = await Promise.all([import('iwer'), import('./headset')]), d = new XRDevice({ ...metaQuest3, supportedFrameRates: [60], internalNominalFrameRate: 60 }, { stereoEnabled: true }); d.installRuntime({ forceInstall: true }); completeHeadset(d, true); return d; })() : null;

const house = query.get('house'), office = query.get('office'), answer = planPlace(house ? { kind: 'house', source: await (await fetch(`../homes/${house}.json`)).json(), options: {} } : office ? { kind: 'office', source: office, options: {} } : { kind: 'coastal', options: {} });
if (!answer.ok) throw new Error(answer.message);
const { plan } = answer, { homes } = await fetch('../light/index.json').then((r) => r.json(), () => ({ homes: {} })) as { homes: Record<string, string> }, file = query.has('live') ? undefined : homes[plan.id], light = file ? await loadLight(`../light/${file}`, plan) : null;
const view: View = { eye: plan.viewpoint.eye as [number, number, number], at: plan.viewpoint.target as [number, number, number], preset: 'bright-midday' }, lab = await stage(plan, view, {}, light), home = (lab as unknown as { generator: { current: Home } }).generator.current, { space } = new Site(plan, () => 0);
let visitor: Vec3 | null = null;
const people = await People.create({ home, space, lighting: lab.lighting, folder: '../people/', most: 3, light: query.has('mobile') || query.get('tier') === '0', visitor: () => visitor, eyes: () => visitor && [visitor[0], visitor[1] + 1.6, visitor[2]] });
if (!people) document.body.append('There are no figures here: run scripts/build-people.mjs.');

/** The place that the address or a script asks for. */
const placeOf = (use: string | null, n = 0): (typeof places)[number] | undefined => { const own = places.filter((p) => !use || p.use === use || p.id === use); return own[n % Math.max(1, own.length)]; };
const places = people?.places ?? [], { camera } = lab;
/** Looks at somebody from `az` degrees around him, 0 being straight ahead, from where nothing is in between. */
function watch(id = 'first', { az = 30, away = 2.6, high = 1.45, at = 0.95 }: { az?: number; away?: number; high?: number; at?: number } = {}): void {
  const person = people!.persons.get(id)!, { walker, figure } = person, to: Vec3 = [walker.at[0], walker.at[1] + at - figure.seated * 0.15, walker.at[2]];
  let best: Vec3 | null = null;
  for (const turn of [0, 20, -20, 40, -40, 65, -65, 90, -90, 130, -130, 180]) {
    const a = walker.yaw + (az + turn) * Math.PI / 180, d: Vec3 = [Math.sin(a) * away, walker.at[1] + high - to[1], Math.cos(a) * away], l = Math.hypot(...d), hit = space.raycast(to, [d[0] / l, d[1] / l, d[2] / l], l + 0.2), free = hit ? Math.min(l, hit.distance - 0.15) : l, eye: Vec3 = [to[0] + d[0] / l * free, to[1] + d[1] / l * free, to[2] + d[2] / l * free];
    if (free > l * 0.94 && !space.blocked(eye[0], eye[2], walker.at[1], 0.12)) { best = eye; break; }
    if (!best || free > Math.hypot(best[0] - to[0], best[1] - to[1], best[2] - to[2])) best = eye;
  }
  look(best!, to);
}
function look(eye: Vec3, at: Vec3): void { camera.position.set(...eye); camera.lookAt(new Vector3(...at)); lab.exposure.setIndoorness(plan.rooms.some(({ indoor, box: { min, max } }) => indoor && eye.every((v, i) => v > min[i]! && v < max[i]!)) ? 1 : 0); }
const step = (seconds = 1 / 60): void => { people?.update({ delta: seconds, elapsed: 0, xrFrame: null }); };

interface Film { id?: string; seconds?: number; fps?: number; across?: number; width?: number; height?: number; /** Degrees around him, metres away; `follow`: with him, else from where he was. */ az?: number; away?: number; high?: number; at?: number; follow?: boolean; eye?: Vec3; to?: Vec3; before?: number; crop?: number }
/** Pictures of a stretch of movement side by side on one sheet. */
async function film({ id = 'first', seconds = 2, fps = 12, across = 8, width = 240, height = 320, follow = true, eye, to, before = 12, crop = 1, ...from }: Film): Promise<string> {
  const { renderer } = lab, count = Math.max(1, Math.round(seconds * fps)), sheet = new OffscreenCanvas(across * width, Math.ceil(count / across) * height), ink = sheet.getContext('2d')!, steps = Math.round(60 / fps);
  renderer.setPixelRatio(1); renderer.setSize(width * crop, height * crop); camera.aspect = width / height; camera.updateProjectionMatrix();
  const person = people!.persons.get(id)!;
  if (eye && to) look(eye, to); else watch(id, from);
  const off = camera.position.clone().sub(new Vector3(...person.walker.at)), aim = (): void => { if (!follow || eye) return; const { at } = person.walker; camera.position.set(at[0] + off.x, at[1] + off.y, at[2] + off.z); };
  for (let i = 0; i < before; i++) { lab.frame(); await new Promise(requestAnimationFrame); }
  for (let i = 0; i < count; i++) {
    for (let k = 0; k < steps; k++) { step(); aim(); lab.frame(); }
    // In the same breath as the drawing: a canvas keeps its picture no longer.
    ink.drawImage(renderer.domElement, i % across * width, Math.floor(i / across) * height, width, height);
    await new Promise(requestAnimationFrame);
  }
  return dataOf(await sheet.convertToBlob({ type: 'image/jpeg', quality: 0.9 }));
}
/** One picture as large as asked for. */
async function shot(width: number, height: number, frames = 24): Promise<string> {
  const { renderer } = lab, sheet = new OffscreenCanvas(width, height);
  renderer.setPixelRatio(1); renderer.setSize(width, height); camera.aspect = width / height; camera.updateProjectionMatrix();
  for (let i = 0; i < frames; i++) { await new Promise(requestAnimationFrame); step(0); lab.frame(); }
  sheet.getContext('2d')!.drawImage(renderer.domElement, 0, 0);
  return dataOf(await sheet.convertToBlob({ type: 'image/jpeg', quality: 0.93 }));
}
const dataOf = async (blob: Blob): Promise<string> => { const bytes = new Uint8Array(await blob.arrayBuffer()); let text = ''; for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192)); return btoa(text); };
/** Goes on for so many seconds without drawing. */
const run = (seconds: number): void => { for (let t = 0; t < seconds; t += 1 / 60) step(); };
/** Puts the headset on with its wearer's feet at a place, and draws both eyes from then on. Ends with `off()`. */
async function wear(feet: Vec3, yaw: number): Promise<{ frames: () => number; off: () => Promise<void> }> {
  const { handOver } = await import('../src/xr/StereoView'), { Group } = await import('three/webgpu'), { renderer, scene } = lab, rig = new Group(), head = new Vector3(), parent = camera.parent;
  const session = await (navigator as unknown as { xr: XRSystem }).xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor', 'layers'] });
  rig.position.set(...feet); rig.rotation.y = yaw; scene.add(rig); rig.add(camera); camera.position.set(0, 0, 0); camera.quaternion.identity(); let n = 0;
  // three.js takes over the loop that runs when a session begins.
  renderer.setAnimationLoop(() => { step(); rig.updateMatrixWorld(true); renderer.updateFrame(1 / 60); renderer.info.reset(); home.update(n / 60, camera.getWorldPosition(head), null); renderer.toneMappingExposure = lab.exposure.settle(); lab.pipeline.render(); n++; });
  renderer.xr.enabled = true; renderer.xr.setReferenceSpaceType('local-floor'); await handOver(renderer, session);
  return { frames: () => n, off: async () => { renderer.setAnimationLoop(null); await session.end(); renderer.xr.enabled = false; rig.remove(camera); parent?.add(camera); scene.remove(rig); } };
}
Object.assign(window, { people, stand: { device, wear, places, lab, space, plan, home, watch, look, film, shot, run, step, placeOf, visit: (at: Vec3 | null) => { visitor = at; } } });

if (people) {
  const first = await people.add({ id: 'first', body: query.get('body') ?? 'rb-f01', ...(query.has('height') ? { height: Number(query.get('height')) } : {}) }, placeOf(query.get('use') ?? 'open', Number(query.get('n') ?? 0)), (query.get('doing') ?? 'idle') as Doing);
  if (query.has('second')) await people.add({ id: 'second', body: query.get('second')! }, placeOf(query.get('use') ?? 'open', Number(query.get('n') ?? 0) + 1), (query.get('doing') ?? 'idle') as Doing);
  if (first && !query.has('eye')) watch();
  if (!query.has('still')) {
    const form = document.createElement('form'), choice = (name: string, values: readonly string[], now: string | undefined, picked: (value: string) => void): void => { const box = document.createElement('select'); box.title = name; for (const v of values) box.add(new Option(v, v, false, v === now)); box.onchange = () => { picked(box.value); }; form.append(box); };
    const to = (key: string) => (value: string): void => { query.set(key, value); location.search = query.toString(); };
    let doing: Doing = (query.get('doing') ?? 'idle') as Doing;
    choice('home', (await (await fetch('../homes/index.json')).json() as { homes?: { id: string }[] } | { id: string }[] as { id: string }[]).map?.((h) => h.id) ?? [house ?? ''], house ?? '', to('house'));
    choice('body', people.bodies, first?.body ? query.get('body') ?? 'rb-f01' : '', to('body'));
    choice('doing', ['idle', 'read', 'cook', 'type', 'drink', 'phone', 'talk', 'water-plants', 'look-out'], doing, (v) => { doing = v as Doing; });
    choice('place', places.map((p) => p.id), first?.place?.id, (v) => { void first?.send(places.find((p) => p.id === v)!, doing); });
    const walk = document.createElement('button'); walk.type = 'button'; walk.textContent = 'Walk through the home'; walk.onclick = async () => { for (const p of places.filter((q) => q.use === 'open')) await first?.send(p, 'idle'); };
    form.append(walk); document.body.append(form);
    if (query.has('tour')) walk.click();
    let last = performance.now();
    lab.renderer.setAnimationLoop(() => { const now = performance.now(), passed = Math.min(0.1, (now - last) / 1000); last = now; step(passed); if (first && !query.has('eye')) { const { at } = first.walker; camera.lookAt(at[0], at[1] + 1, at[2]); if (Math.hypot(camera.position.x - at[0], camera.position.z - at[2]) > 4) watch(); } lab.frame(); });
  }
}
Object.assign(window, { peopleReady: true });
