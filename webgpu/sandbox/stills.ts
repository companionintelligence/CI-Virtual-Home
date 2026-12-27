// Stills of a home or an office. ?place=<id>&still=wide|tall|inside|above|apart takes what scripts/stills.json describes, the same every time, and leaves it in
// `window.pictures` for scripts/render-stills.mjs: one picture, or from above the home closed and opened, alike to the pixel around it, and in `window.places` where its rooms
// are then. &light=<preset> takes them in another light. `window.take(still, width, height, frames)` takes any other picture; scripts/look.mjs does. ?live works the light out while drawing, ?webgl draws with WebGL 2.
// ?propose=<count> leaves small pictures from the best cameras the plan has for the still in `window.offers` instead.
import { setMonth } from '../src/scene/atmosphere';
import { shaftsOf } from '../src/rendering/pipeline/RenderPipeline';
import { Vector3, WebGPURenderer, type PassNode, type Texture } from 'three/webgpu';
import { textureLimits } from '../src/core/detect';
import { loadLight, type LightField } from '../src/light/LightField';
import { loadImpostorAtlas } from '../src/scene/FoliageImpostorSystem';
import { axesOf, lensTan, projector, VIEWS, type Shot, type View } from '../src/scene/framing';
import type { Vec2, Vec3 } from '../src/scene/geometry/MeshBuilder';
import { coastalHillside } from '../src/scene/homes/coastalHillside';
import { OFFICES } from '../src/scene/office';
import type { HomeViewMode, OpenHome } from '../src/scene/OpenHome';
import type { PlanRoom } from '../src/scene/plan';
import { bring } from '../src/scene/furniture/things';
import { planPlace } from '../src/scene/planPlace';
import { LIGHTING_PRESETS, type LightingPreset } from '../src/scene/SkyAndLightingSystem';
import stills from '../scripts/stills.json';
import { photographerOf } from '../test/support/photographer';
import { Lab, query } from './stage';

await bring('all');

/** A picture to take: the camera, the weather of a preset at an hour of its own, the moment on the clock, and stops brighter than the meter says. */
export interface Still extends Shot {
  weather: LightingPreset; hour?: number; t?: number; ev?: number;
  /** How bright it is on average, from 0 to 1 on the screen, whatever the meter says. A camera on a stand is set for what it sees, a meter for where it stands. */ bright?: number;
  /** The highest storey its dollhouse shows, counted from the lowest one; those the family lives on when left out. */ storey?: number;
  /** Whether it is taken in the light of every preset as well. */ lights?: boolean;
}

if (query.has('month')) setMonth(Number(query.get('month')));
const place = query.get('place') ?? '', view = (query.get('still') ?? 'wide') as View, stored = (stills as unknown as Record<string, Partial<Record<View, Still>>>)[place]?.[view];
/** The same camera in the light of a preset, at its own hour. */
const under = ({ hour: _hour, ev: _ev, bright: _bright, ...still }: Still, weather: LightingPreset): Still => ({ ...still, weather });
const chosen = stored && query.has('light') ? under(stored, query.get('light') as LightingPreset) : stored;
if (!query.has('tier')) query.set('tier', '2');
// Nothing in them that would look another way a moment later, but for ?living.
if (!query.has('living')) query.set('off', [query.get('off'), 'living'].filter(Boolean).join());
if (!query.has('t')) query.set('t', String(chosen?.t ?? 2));

const planned = planPlace(place === coastalHillside.id ? { kind: 'coastal', options: {} } : !query.has('draft') && OFFICES.some((o) => o.id === place) ? { kind: 'office', source: place, options: {} } : { kind: 'house', source: await (await fetch(`../homes/${place}.json`)).json(), options: {} });
if (!planned.ok) throw new Error(planned.message);
const { plan } = planned;
/** The light computed beforehand for this very state of the place, if there is any. */
async function fetchLight(): Promise<LightField | null> {
  if (query.has('live')) return null;
  const { homes } = await fetch('../light/index.json').then((r) => r.json(), () => ({ homes: {} })) as { homes: Record<string, string> }, file = homes[plan.id];
  return file ? loadLight(`../light/${file}`, plan) : null;
}
const baked = await fetchLight(), renderer = new WebGPURenderer({ antialias: true, reversedDepthBuffer: !query.has('forward'), forceWebGL: query.has('webgl'), requiredLimits: query.has('webgl') ? {} : await textureLimits() });
await renderer.init(); renderer.setClearColor(0x000000, 1);
const lab = new Lab(renderer, await loadImpostorAtlas(renderer), chosen?.weather ?? 'bright-midday'), { camera, lighting, exposure } = lab, project = camera.updateProjectionMatrix.bind(camera);
let rise = 0, light = '';
// The lens is moved up or down behind a level camera.
camera.updateProjectionMatrix = () => { project(); camera.projectionMatrix.elements[9] = rise; camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert(); };

/** Screen values as light, so that averaging edges is what an eye does with them. */
const LINEAR = Float32Array.from({ length: 256 }, (_, i) => (i <= 10 ? i / 255 / 12.92 : ((i / 255 + 0.055) / 1.055) ** 2.4)), screen = (v: number): number => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055) * 255;

/** Draws `count` frames, each as soon as the last one is on the screen. */
async function rest(count: number): Promise<void> { for (let i = 0; i < count; i++) { lab.frame(); await new Promise(requestAnimationFrame); } }

/** The height of the sun, in radians, under which the hour and not the weather says how bright the picture is. */
const LOW_SUN = 0.2;

/** Stands the camera there in the light it asks for, and waits until the picture rests. */
async function aim(still: Still, width: number, height: number): Promise<void> {
  const { eye, lens, weather, hour = LIGHTING_PRESETS[weather].weather.hour, ev = 0 } = still, { ahead } = axesOf(still), now = JSON.stringify([weather, hour, width, height]);
  renderer.setPixelRatio(1);
  renderer.setSize(width, height);
  rise = still.rise;
  camera.aspect = width / height;
  camera.fov = 2 * Math.atan(lensTan(lens, camera.aspect)) * 180 / Math.PI;
  camera.updateProjectionMatrix();
  const at: [number, number, number] = [eye[0] + ahead[0], eye[1] + ahead[1], eye[2] + ahead[2]];
  if (light !== now) {
    light = now;
    lighting.applyPreset(weather);
    if (hour !== LIGHTING_PRESETS[weather].weather.hour) { lighting.setHour(hour); lighting.update(9); lighting.update(9); }
    // Whatever the weather, dusk is never shown as bright as day.
    exposure.setCompensation(Math.min(LIGHTING_PRESETS[weather].weather.compensation, lighting.sunPosition.elevation < LOW_SUN ? lighting.compensation : Infinity));
    lab.pipeline.shafts.value = shaftsOf(lighting.sunPosition.elevation);
    await lab.visit(plan, { eye: [...eye], at }, baked);
    while (lab['generator'].current!.gathering) await rest(1);
  } else {
    // The same light: only the camera moves.
    camera.position.set(...eye);
    camera.lookAt(...at);
    exposure.setIndoorness(plan.rooms.some(({ indoor, box: { min, max } }) => indoor && eye.every((v, i) => v > min[i]! && v < max[i]!)) ? 1 : 0);
  }
  // Set last: a visit goes back to the stops of the address.
  exposure.trim = ev;
  await rest(14);
}

/** The picture as a PNG in base64. Every frame shifts the pixels by a part of one, so the mean of `frames` has clean edges. */
async function develop(width: number, height: number, frames: number): Promise<string> {
  const sheet = new OffscreenCanvas(width, height), pen = sheet.getContext('2d', { willReadFrequently: true })!, sum = new Float32Array(width * height * 3);
  let picture = pen.createImageData(width, height);
  for (let k = 0; k < frames; k++) {
    lab.frame();
    pen.drawImage(renderer.domElement, 0, 0);
    picture = pen.getImageData(0, 0, width, height);
    for (let i = 0, j = 0; j < sum.length; i += 4, j += 3) { sum[j]! += LINEAR[picture.data[i]!]!; sum[j + 1]! += LINEAR[picture.data[i + 1]!]!; sum[j + 2]! += LINEAR[picture.data[i + 2]!]!; }
    await new Promise(requestAnimationFrame);
  }
  for (let i = 0, j = 0; j < sum.length; i += 4, j += 3) for (let c = 0; c < 3; c++) picture.data[i + c] = Math.round(screen(sum[j + c]! / frames));
  pen.putImageData(picture, 0, 0);
  const bytes = new Uint8Array(await (await sheet.convertToBlob({ type: 'image/png' })).arrayBuffer());
  let text = '';
  for (let i = 0; i < bytes.length; i += 0x8000) text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(text);
}

/** Frames that make a picture new, those it is taken from among them: the passes that build on earlier ones forget what was before, and the sub-pixel shifts come round, which are 32. */
const ROUND = Number(query.get('round') ?? 64);
const counter = (renderer as unknown as { _nodes: { nodeFrame: { frameId: number } } })._nodes.nodeFrame;
/** Sets the clock and the count of frames back, so that all that moves is where it was, and draws up to the frames of the next picture. */
async function again({ time, count }: { time: number; count: number }, frames: number): Promise<void> { lab['advance'](time - lab['time']); counter.frameId = count; await rest(ROUND - frames); }

/** Halvings between the least and the most stops over the meter, frames for each, and the pixels across by which it is judged. */
const TRIES = 9, LEAST = -3, MOST = 5, GLANCE = 160;
/** Sets the camera so that the picture is as bright as it should be on average, and returns by how many stops that is over the meter. */
async function expose({ bright = 0 }: Still): Promise<number> {
  const { width, height } = renderer.domElement, across = GLANCE, down = Math.round(GLANCE * height / width), pen = new OffscreenCanvas(across, down).getContext('2d', { willReadFrequently: true })!;
  let least = LEAST, most = MOST, ev = 0;
  for (let i = 0; i < TRIES; i++) {
    ev = (least + most) / 2;
    exposure.trim = ev;
    await rest(4);
    lab.frame();
    pen.drawImage(renderer.domElement, 0, 0, across, down);
    const { data } = pen.getImageData(0, 0, across, down);
    let sum = 0;
    for (let k = 0; k < data.length; k += 4) sum += 0.299 * data[k]! + 0.587 * data[k + 1]! + 0.114 * data[k + 2]!;
    if (sum / 255 / across / down < bright) least = ev; else most = ev;
  }
  return ev;
}

/** One picture, and by how many stops it was exposed over the meter. */
async function photograph(still: Still, width: number, height: number, frames: number): Promise<{ picture: string; stops: number }> {
  await aim(still, width, height);
  if (still.bright === undefined) return { picture: await develop(width, height, frames), stops: still.ev ?? 0 };
  const start = { time: lab['time'], count: counter.frameId }, stops = await expose(still);
  await again(start, frames);
  return { picture: await develop(width, height, frames), stops };
}
const take = async (still: Still, width: number, height: number, frames = 16): Promise<string> => (await photograph(still, width, height, frames)).picture;

/** Where rooms and the Companion Core are in a picture, as shares of its width and height from the left and the top. What is out of sight is left out. */
interface Places { rooms: Record<string, [number, number]>; core?: [number, number] }
/** Looks at the floor of a room, each way, and the share of them that has to end in that room. */
const LOOKS = 9, SEEN = 0.2;
/** The room a surface belongs to is the one this far before it: the other face of a thin wall is as near to both. And how far a surface of the Core may lie from its middle, metres. */
const HAND = 0.1, BODY = 0.4;
const share = (v: number): number => Math.round(v * 1000) / 1000;
/** Goes by what the last frame drew at each pixel: roofs, walls, trees and the storeys above hide what they hide in the picture. */
async function placesIn(opened: OpenHome): Promise<Places> {
  const { width, height } = renderer.domElement, surfaces = [...lab.pipeline['graph']!.scope['releases'].keys()].find((own) => (own as PassNode).name === 'surfaces') as PassNode;
  const depths = await (renderer.backend as unknown as { copyTextureToBuffer(texture: Texture, x: number, y: number, width: number, height: number, face: number): Promise<Float32Array> }).copyTextureToBuffer(surfaces.renderTarget.depthTexture!, 0, 0, width, height, 0);
  const at = (p: Vector3): [number, number] => { const { x, y } = p.clone().project(camera); return [(1 + x) / 2, (1 - y) / 2]; };
  const shown = opened.rooms().map(({ room, storey }) => ({ room, lift: opened['parts'][storey * 2]!.slice.lift })), area = ({ box: { min, max } }: PlanRoom): number => (max[0] - min[0]) * (max[2] - min[2]);
  const bySize = [...shown].sort((a, b) => area(a.room) - area(b.room));
  // Where two rooms overlap, the smaller one is let into the larger.
  const owner = ({ x, y, z }: Vector3): PlanRoom | undefined => bySize.find(({ room: { box: { min, max } }, lift }) => x >= min[0] && x <= max[0] && y >= min[1] + lift && y <= max[1] + lift && z >= min[2] && z <= max[2])?.room;
  /** Where a look at a point ends, if it is a surface of that room. */
  const meets = (p: Vector3, room: PlanRoom): Vector3 | null => {
    const [x, y] = at(p);
    if (!(x > 0 && x < 1 && y > 0 && y < 1)) return null;
    const end = new Vector3(x * 2 - 1, 1 - y * 2, depths[Math.floor(y * height) * width + Math.floor(x * width)]!).unproject(camera);
    return owner(end.clone().lerp(camera.position, HAND / end.distanceTo(camera.position))) === room ? end : null;
  };
  const rooms = shown.flatMap(({ room, lift }) => {
    const { min, max } = room.box, along = (axis: 0 | 2, i: number): number => min[axis] + (max[axis] - min[axis]) * (i + 0.5) / LOOKS;
    const own = Array.from({ length: LOOKS ** 2 }, (_, i) => new Vector3(along(0, i % LOOKS), min[1] + lift, along(2, Math.floor(i / LOOKS)))).filter((p) => owner(p) === room), seen = own.filter((p) => meets(p, room));
    if (seen.length < SEEN * own.length || seen.length === 0) return [];
    // The one with all the others around it: what is seen of a room may have a hole in its middle.
    const spread = seen.map((p) => seen.reduce((sum, q) => sum + p.distanceTo(q), 0));
    return [[room.id, at(seen[spread.indexOf(Math.min(...spread))]!).map(share)] as const];
  });
  const anchor = plan.anchors.find(({ id }) => id === 'core'), its = shown.find(({ room }) => room.id === anchor?.zone), stands = anchor && its && new Vector3(...anchor.at).add(new Vector3(0, its.lift, 0));
  const core = stands && (meets(stands, its.room)?.distanceTo(stands) ?? Infinity) < BODY ? at(stands).map(share) as [number, number] : null;
  return { rooms: Object.fromEntries(rooms) as Places['rooms'], ...(core && { core }) };
}

/** The home from one camera in each of its states, by their names. The clock and the count of frames start at the same moment for all of them, so nothing around it moves. */
async function states(still: Still, width: number, height: number, modes: readonly HomeViewMode[], frames = 16): Promise<Shown> {
  const pictures: Shown['pictures'] = {}, places: Shown['places'] = {};
  await aim(still, width, height);
  const start = { time: lab['time'], count: counter.frameId }, home = lab['generator'].current!;
  for (const mode of modes) {
    const name = mode === 'whole' ? 'closed' : mode;
    if (mode !== 'whole' || home.opened) home.open({ mode, storey: still.storey }, true, camera.position);
    await again(start, frames);
    pictures[name] = await develop(width, height, frames);
    if (home.opened) places[name] = await placesIn(home.opened);
  }
  home.open({ mode: 'whole' }, true, camera.position);
  return { pictures, places, stops: still.ev ?? 0 };
}
interface Shown { pictures: Record<string, string>; places: Record<string, Places>; stops: number }
/** What is shown of a home from above. */
const STATES: Partial<Record<View, readonly HomeViewMode[]>> = { above: ['whole', 'dollhouse'], apart: ['whole', 'dollhouse', 'floors'] };

/** Everything the view shows from a camera. */
async function shoot(still: Still, scale = 1, frames = 16): Promise<Shown> {
  const [width, height] = VIEWS[view].map((v) => v * scale) as [number, number], modes = STATES[view];
  if (modes) return states(still, width, height, modes, frames);
  const { picture, stops } = await photograph(still, width, height, frames);
  return { pictures: { [view]: picture }, places: {}, stops };
}

/** The best cameras for the view at the hours that suit them, each with small pictures, and in which of those the Companion Core is seen. */
async function propose(count: number): Promise<{ still: Still; room: string | null; score: number; pictures: string[]; core: string[] }[]> {
  const offers = [];
  for (const { hour, room, score, why: _, ...shot } of photographerOf(plan).propose(view, count)) {
    const still: Still = { ...shot, weather: 'bright-midday', hour, ...(stored?.storey !== undefined && { storey: stored.storey }) }, { pictures, places } = await shoot(still, 0.4, 4);
    offers.push({ still, room, score, pictures: Object.values(pictures), core: Object.keys(places).filter((state) => places[state]!.core) });
  }
  return offers;
}

const offers = query.has('propose') ? await propose(Number(query.get('propose'))) : [], { pictures, places, stops }: Shown = chosen && !query.has('propose') ? await shoot(chosen) : { pictures: {}, places: {}, stops: 0 }, [width, height] = VIEWS[view] ?? VIEWS.wide;
/** Where the closed home is in a picture from above. */
function outline(shot: Shot): object {
  const eyes = photographerOf(plan), aspect = width / height, { top, foot, wall, storeys, lifts } = eyes.shapeOf(shot, aspect), line = (points: readonly (Vec2 | Vec3)[]): number[][] => points.map((p) => p.map(share));
  return { box: eyes.frameOf(shot, aspect).map(share), shape: { top: line(top), foot: line(foot), wall: share(wall), ...(view === 'apart' && { storeys: storeys.map(line), lifts: line(lifts) }) } };
}
Object.assign(window, { lab, plan, projector, take, states, pictures, places, offers, ready: { place, view, chosen: chosen !== undefined, stops: Math.round(stops * 100) / 100, outline: chosen?.pitch ? outline(chosen) : null, light: baked ? 'computed beforehand' : 'live', draws: renderer.info.render.drawCalls } });
