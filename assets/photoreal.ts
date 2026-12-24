// The photoreal layer of the live player, for the two homes that open the front page (scripts/photoreal/, README → Photoreal homes).
//
//   light     each room's bounced light and reflections, path-traced offline (scripts/photoreal/bake-light.mts) and read back here
//             as one small 3D texture and one octahedral map a room: real light transport for a few texture reads a fragment
//   surfaces  assets/photoreal/surfaces.ts: high-resolution maps drawn on the GPU while the home loads, so they cost no download
//   foliage   assets/photoreal/foliage.ts: leaves in place of the faceted crowns
//
// Live player only (viewer.ts, ?mode=view), after the static batching, like viewer-daylight.ts, which it stands in for: the editor,
// the films and the goldens never load it. `?no=photoreal` is the kill switch. The Companion Core keeps its stylised surfaces.
import { createSurfaces } from './photoreal/surfaces.js';
import { createFoliage } from './photoreal/foliage.js';
export { applyModels, loadModels } from './photoreal/models.js';

export const PHOTOREAL_HOMES = new Set(['lakecabin', 'mesamariposa']);

// literal specifiers: portal:build follows them, and a home loads only its own light
const LIGHT: Record<string, () => Promise<any>> = {
  'lakecabin:day': () => import('./photoreal/light-lakecabin-day.js'),
  'lakecabin:golden': () => import('./photoreal/light-lakecabin-golden.js'),
  'mesamariposa:day': () => import('./photoreal/light-mesamariposa-day.js'),
  'mesamariposa:golden': () => import('./photoreal/light-mesamariposa-golden.js'),
};
// What a camera set for each room would do: the irradiance a room is brought toward, how far it is brought there (1 = all rooms
// equally bright), and a tint. The bake holds daylight; after dark the lamps are the page's own lights and the bake only shapes what
// they leave in the air, so it is greyed and dimmed.
const EXPOSURE: Record<string, { bake: string; level: number; even: number; tint: number[]; grey: number }> = {
  day: { bake: 'day', level: 2.25, even: .84, tint: [1, 1, 1], grey: .3 },
  golden: { bake: 'golden', level: 2.0, even: .84, tint: [1, 1, 1], grey: .08 },
  dusk: { bake: 'golden', level: .95, even: .9, tint: [1.06, .98, .92], grey: .7 },
  night: { bake: 'day', level: .5, even: .95, tint: [1.08, .97, .86], grey: 1 },
};

const bytesOf = (s: string) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < u.length; i++) u[i] = b.charCodeAt(i); return u; };
const cache = new Map<string, Promise<any>>();
/** the bake for an hour, or null (no bake, or it did not arrive: the player falls back to viewer-daylight.ts) */
export function loadLight(house: string, hour: string): Promise<any> {
  const key = `${house}:${(EXPOSURE[hour] || EXPOSURE.day).bake}`;
  if (!LIGHT[key]) return Promise.resolve(null);
  if (!cache.has(key)) cache.set(key, LIGHT[key]().catch(() => { cache.delete(key); return null; }));
  return cache.get(key)!;
}

const HEAD = (rooms: number, levels: number) => /* glsl */`
#define PR_ROOMS ${rooms}
#define PR_LEVELS ${levels}
precision highp sampler3D;
precision highp sampler2DArray;
uniform sampler3D prVolume;
uniform sampler2DArray prViews;
uniform samplerCube prLive;
uniform vec2 prLiveAt;
uniform sampler2D prRooms;
uniform vec4 prPlan, prSize, prTable[PR_ROOMS * 4];
#define prA(i) prTable[(i) * 4]
#define prB(i) prTable[(i) * 4 + 1]
#define prC(i) prTable[(i) * 4 + 2]
#define prEye(i) prTable[(i) * 4 + 3]
uniform vec2 prFloors[PR_LEVELS];
uniform vec4 prTint;
float prInside, prMix; int prRoom, prNext; vec3 prWorld, prNormal;
void prFind(vec3 view, vec3 flatNormal, vec3 bent) {
  prWorld = cameraPosition - view * mat3(viewMatrix);
  vec3 n = flatNormal * mat3(viewMatrix); prNormal = bent * mat3(viewMatrix);
  vec3 p = prWorld + n * .13; prInside = 0.; prMix = 0.; prRoom = prNext = 0;
  vec2 at = (p.xz - prPlan.xy) * prPlan.zw;
  if (min(at.x, at.y) <= 0. || max(at.x, at.y) >= 1.) return;
  for (int i = 0; i < PR_LEVELS; ++i) if (p.y > prFloors[i].x - .06 && p.y < prFloors[i].y) {
    vec4 id = textureLod(prRooms, vec2(at.x, (at.y + float(i)) / float(PR_LEVELS)), 0.) * 255. + .5;
    if (id.r >= 1.) { prRoom = int(id.r) - 1; prNext = int(id.g); prMix = id.b / 255.; prInside = 1.; }
  }
}
vec3 prToned(vec3 c) { return mix(c, vec3(dot(c, vec3(.2126, .7152, .0722))), prTint.w) * prTint.rgb; }
vec3 prIrradianceOf(int room, vec3 n) {
  vec4 a = prA(room), b = prB(room), c = prC(room); vec3 p = prWorld + n * .1;
  vec3 t = clamp(vec3((p.x - a.x) * a.z, (p.y - b.x) * b.y, (p.z - a.y) * a.w), 0., 1.);
  vec3 uv = vec3((b.z + t.x * c.x + .5) / prSize.x, (t.y * (prSize.y - 1.) + .5) / (prSize.y * 3.), (b.w + t.z * c.y + .5) / prSize.z);
  vec4 R = textureLod(prVolume, uv, 0.), G = textureLod(prVolume, uv + vec3(0., 1. / 3., 0.), 0.), B = textureLod(prVolume, uv + vec3(0., 2. / 3., 0.), 0.);
  vec3 flatLight = vec3(R.x, G.x, B.x);
  vec3 facing = max(flatLight + vec3(dot(R.yzw, n), dot(G.yzw, n), dot(B.yzw, n)), flatLight * .12);
  // the direction is mostly the brightness's: channel by channel, blue runs out first on a face turned from the window, and it goes orange
  const vec3 lum = vec3(.2126, .7152, .0722); vec3 even = flatLight * dot(facing, lum) / max(dot(flatLight, lum), 1e-5);
  return prToned(mix(even, facing, .35) * c.z);
}
vec3 prIrradiance(vec3 n) { return prIrradianceOf(prRoom, n); }
vec3 prReflectionOf(int room, vec3 dir, float rough) {
  vec3 seen = vec3(0.);
  vec4 a = prA(room), b = prB(room), c = prC(room);
  // the view was taken from one point: meet the room's box first, so a reflection slides over the floor as it should
  vec3 lo = vec3(a.x - .1, b.x - .08, a.y - .1), hi = vec3(a.x + 1. / a.z + .1, b.x + 1. / b.y + .08, a.y + 1. / a.w + .1), eye = prEye(room).xyz;
  vec3 k = max((hi - prWorld) / dir, (lo - prWorld) / dir); float s = max(min(k.x, min(k.y, k.z)), 0.);
  vec3 d = normalize(mix(prWorld + dir * s - eye, dir, rough * rough * .5));
  // the room the visitor stands in has a sharp view of its own, taken as they came in: for glaze, glass, polish and mirrors
  float sharp = room == int(prLiveAt.x) ? prLiveAt.y * (1. - smoothstep(.35, .55, rough)) : 0.; vec3 live = vec3(0.);
  if (sharp > 0.) { live = textureLod(prLive, d, max(0., 8.6 + 2. * log2(max(rough, .03)))).rgb; seen = live; }
  d /= abs(d.x) + abs(d.y) + abs(d.z);
  vec2 o = d.y >= 0. ? d.xz : (1. - abs(d.zx)) * vec2(d.x < 0. ? -1. : 1., d.z < 0. ? -1. : 1.);
  vec4 v = textureLod(prViews, vec3(o * .5 + .5, float(room)), sqrt(rough) * 4.6);
  return mix(prToned(v.rgb * mix(1., c.z, v.a)), seen, sharp);
}
vec3 prReflection(vec3 dir, float rough) { vec3 e = prReflectionOf(prRoom, dir, rough); return prMix > .01 ? mix(e, prReflectionOf(prNext, dir, rough), prMix) : e; }
`;
// Before the lights: indoors, the sun's shadow is a whole shadow (outside a fifth of it is let through, which indoors is sun
// through the walls) and the unshadowed fill opposite the sun stays out of the house.
const lightsBegin = (THREE: any) => 'prFind(vViewPosition, nonPerturbedNormal, normal);\n' + THREE.ShaderChunk.lights_fragment_begin
  .replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight );\n#if UNROLLED_LOOP_INDEX > 0\ndirectLight.color *= 1. - prInside;\n#endif')
  .replace('directionalLightShadow.shadowIntensity', 'mix( directionalLightShadow.shadowIntensity, 1., prInside )');
const lightsEnd = /* glsl */`
#if defined( RE_IndirectDiffuse )
if (prInside > .5) {
  irradiance = prIrradiance(prNormal);
  #if defined( RE_IndirectSpecular )
    vec3 prV = normalize(vViewPosition) * mat3(viewMatrix);
    float prOpen = clamp(dot(irradiance, vec3(.3333)) / prTint3, .25, 1.4);
    // a reflection follows the form more than the grain: fine relief is roughness to it, or polished wood glitters
    vec3 prForm = normalize(mix(nonPerturbedNormal * mat3(viewMatrix), prNormal, .35)); float prGrain = min(length(fwidth(prNormal)) * .6 + (1. - dot(nonPerturbedNormal, normal)) * 6., .25);
    radiance = prReflection(reflect(-prV, prForm), min(1., material.roughness + prGrain)) * mix(1., prOpen, material.roughness);
    iblIrradiance = irradiance;
    irradiance = vec3(0.);
    irradiance += iblIrradiance;
  #endif
}
#endif
#include <lights_fragment_end>`;

/** a phone, or graphics that share the computer's memory: maps at half size (a quarter of the memory) and the baked reflections only */
function modest(renderer: any) {
  if (matchMedia('(pointer:coarse)').matches || renderer.capabilities.maxTextureSize < 8192) return true;
  const gl = renderer.getContext(), info = gl.getExtension('WEBGL_debug_renderer_info'), name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
  return /Intel\(R\) (U?HD|Iris)|Intel.*(UHD|Iris|HD) Graphics|Radeon\(TM\) (Vega \d+ )?Graphics|SwiftShader|llvmpipe|Mali|Adreno|PowerVR/i.test(name);
}

export type Photoreal = ReturnType<typeof createPhotoreal>;
export function createPhotoreal(THREE: any, renderer: any, scene: any, spec: any, first: any, hour: string) {
  const no = new Set((new URLSearchParams(location.search).get('no') || '').split(','));
  const meta = first.LIGHT_META, rooms = meta.rooms, [W, NY, D] = meta.size, levels = spec.levels.length;
  // four rows a room, flat: an array of Vector4 is unrolled again for every material of every frame
  const table = new Float32Array(rooms.length * 16);
  const uniforms: Record<string, any> = {
    prVolume: { value: null }, prViews: { value: null }, prRooms: { value: null }, prPlan: { value: new THREE.Vector4() },
    prTable: { value: table }, prSize: { value: new THREE.Vector4(W, NY, D, 0) },
    prFloors: { value: spec.levels.map((l: any, i: number) => new THREE.Vector2(l.y || 0, (l.y || 0) + (l.height || 2.8) + Math.max(0, ...rooms.filter((r: any) => r.level === i).map((r: any) => r.h - l.height + .2)))) },
    prTint: { value: new THREE.Vector4(1, 1, 1, 0) }, prTint3: { value: 1 }, prLive: { value: null }, prLiveAt: { value: new THREE.Vector2(-1, 0) },
  };

  // ---- which room a point is in: a plan drawn at 5 cm, one strip a storey, each room grown to the middle of its walls
  const xs = rooms.flatMap((r: any) => [r.x, r.x + r.w]), zs = rooms.flatMap((r: any) => [r.z, r.z + r.d]);
  const x0 = Math.min(...xs) - 1, z0 = Math.min(...zs) - 1, sx = Math.max(...xs) + 1 - x0, sz = Math.max(...zs) + 1 - z0, nx = Math.ceil(sx / .05), nz = Math.ceil(sz / .05);
  const ids = new Uint8Array(nx * nz * levels * 4), near = new Float32Array(nx * nz * levels).fill(.3);
  rooms.forEach((r: any, n: number) => {
    const i0 = Math.max(0, Math.floor((r.x - .4 - x0) / .05)), i1 = Math.min(nx, Math.ceil((r.x + r.w + .4 - x0) / .05)), j0 = Math.max(0, Math.floor((r.z - .4 - z0) / .05)), j1 = Math.min(nz, Math.ceil((r.z + r.d + .4 - z0) / .05));
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
      const x = x0 + (i + .5) * .05, z = z0 + (j + .5) * .05, dx = Math.max(r.x - x, x - r.x - r.w, 0), dz = Math.max(r.z - z, z - r.z - r.d, 0), d = Math.hypot(dx, dz), k = (r.level * nz + j) * nx + i;
      if (d < near[k] && spec.levels[r.level].footprint.some((f: any) => x > f.x && x < f.x + f.w && z > f.z && z < f.z + f.d)) { near[k] = d; ids[k * 4] = n + 1; }
    }
  });
  // across an opening the two rooms' light is blended, half and half on the line between them
  // An opening's blend fades toward a jamb (there is wall beyond it) but not toward an end where the rooms themselves stop.
  const openings = meta.doors.map(([a, b, axis, line, from, to]: number[]) => {
    const p = axis ? 'x' : 'z', s = axis ? 'w' : 'd', A = rooms[a], B = rooms[b], lo = Math.max(A[p], B[p]) - .1, hi = Math.min(A[p] + A[s], B[p] + B[s]) + .1;
    const start = from - lo < .35 ? -1e3 : from, end = hi - to < .35 ? 1e3 : to, side = Math.min(.3, (to - from) * .25);
    return { a, b, axis, line, from: start < -1e2 ? Math.min(from, lo) : from, to: end > 1e2 ? Math.max(to, hi) : to, reach: Math.min(.9, (to - from) * .7), gate: (v: number) => Math.max(0, Math.min(1, Math.min(v - start, end - v) / side)) };
  });
  for (const { a, b, axis, line, from, to, reach, gate } of openings) {
    const n = Math.ceil(reach / .05), row = rooms[a].level * nz;
    for (let s = Math.floor(from / .05); s < to / .05; s++) for (let k = -n; k < n; k++) {
      const u = line + (k + .5) * .05, v = (s + .5) * .05, i = Math.floor(((axis ? v : u) - x0) / .05), j = Math.floor(((axis ? u : v) - z0) / .05), o = ((row + j) * nx + i) * 4, id = ids[o] - 1; if (id !== a && id !== b) continue;
      const t = 1 - Math.abs(u - line) / reach, w = .5 * t * t * (3 - 2 * t) * gate(v) * 255; if (w > ids[o + 2]) { ids[o + 1] = id === a ? b : a; ids[o + 2] = w; }
    }
  }
  const plan = new THREE.DataTexture(ids, nx, nz * levels, THREE.RGBAFormat); plan.minFilter = plan.magFilter = THREE.NearestFilter; plan.needsUpdate = true;
  uniforms.prRooms.value = plan; uniforms.prPlan.value.set(x0, z0, 1 / (nx * .05), 1 / (nz * .05));

  const loaded = new Map<string, any>();
  /** Where two rooms are open to each other their light must meet. The probes near an opening are blended here, once, with every room
   *  they can see across it (each at its own exposure), so the light is one surface even where three rooms share a corner. */
  function stitch(data: Uint16Array, list: any[], even: number) {
    const from = data.slice(), half = THREE.DataUtils.fromHalfFloat, e = list.map((r: any) => Math.max(r.mean, .004) ** -even), at = [0, 0, 0, 0];
    const sample = (r: any, x: number, y: number, z: number, ch: number, k: number, out: number[]) => {
      const f = [[(x - r.x) / r.w, r.nx], [(y - r.y) / r.h, NY], [(z - r.z) / r.d, r.nz]].map(([t, n]) => { const v = Math.max(0, Math.min(1, t)) * (n - 1), i = Math.min(n - 2, Math.floor(v)); return [i, v - i]; });
      for (let c = 0; c < 8; c++) { const i = c & 1, j = c >> 1 & 1, l = c >> 2, w = (i ? f[0][1] : 1 - f[0][1]) * (j ? f[1][1] : 1 - f[1][1]) * (l ? f[2][1] : 1 - f[2][1]) * k; if (!w) continue;
        const o = (((r.az + f[2][0] + l) * NY * 3 + ch * NY + f[1][0] + j) * W + r.ax + f[0][0] + i) * 4; for (let q = 0; q < 4; q++) out[q] += half(from[o + q]) * w; }
    };
    list.forEach((r: any, n: number) => {
      const open = openings.filter(o => o.a === n || o.b === n); if (!open.length) return;
      for (let k = 0; k < r.nz; k++) for (let i = 0; i < r.nx; i++) {
        const x = r.x + r.w * i / (r.nx - 1), z = r.z + r.d * k / (r.nz - 1), near = new Map<number, number>(); let sum = 1;
        for (const o of open) { const v = o.axis ? x : z, u = Math.hypot(Math.max(0, Math.abs((o.axis ? z : x) - o.line) - .1), Math.max(0, o.from - .1 - v, v - o.to - .1)) / o.reach; if (u >= 1) continue; const w = (1 - u) ** 2 * o.gate(v), other = o.a === n ? o.b : o.a; if (w > (near.get(other) || 0)) near.set(other, w); }
        if (!near.size) continue; for (const w of near.values()) sum += w;
        for (let j = 0; j < NY; j++) for (let ch = 0; ch < 3; ch++) {
          at.fill(0); const y = r.y + r.h * j / (NY - 1); sample(r, x, y, z, ch, 1 / sum, at); for (const [b, w] of near) sample(list[b], x, y, z, ch, w / sum * e[b] / e[n], at);
          const o = (((r.az + k) * NY * 3 + ch * NY + j) * W + r.ax + i) * 4; for (let q = 0; q < 4; q++) data[o + q] = THREE.DataUtils.toHalfFloat(at[q]);
        }
      }
    });
    return data;
  }
  function textures(m: any) {
    const k = m.LIGHT_META.hour; if (loaded.has(k)) return loaded.get(k);
    const vol = new THREE.Data3DTexture(stitch(new Uint16Array(bytesOf(m.LIGHT_VOLUME).buffer), m.LIGHT_META.rooms, EXPOSURE[k]?.even || .84), W, NY * 3, D);
    const S = m.LIGHT_META.octa, views = new THREE.DataArrayTexture(new Uint16Array(bytesOf(m.LIGHT_ROOMS).buffer), S, S, rooms.length);
    for (const t of [vol, views]) { t.format = THREE.RGBAFormat; t.type = THREE.HalfFloatType; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; }
    views.minFilter = THREE.LinearMipmapLinearFilter; views.generateMipmaps = true;
    const out = { vol, views, rooms: m.LIGHT_META.rooms }; loaded.set(k, out); return out;
  }
  let at = '';
  function show(m: any, name: string) {
    const e = EXPOSURE[name] || EXPOSURE.day, t = textures(m); at = name;
    uniforms.prVolume.value = t.vol; uniforms.prViews.value = t.views;
    t.rooms.forEach((r: any, i: number) => {
      table.set([r.x, r.z, 1 / r.w, 1 / r.d, r.y, 1 / r.h, r.ax, r.az, r.nx - 1, r.nz - 1, Math.min(90, (e.level / Math.max(r.mean, .004)) ** e.even), 0, ...r.eye, 0], i * 16);
    });
    uniforms.prTint.value.set(...e.tint, e.grey); uniforms.prTint3.value = e.level;
  }
  show(first, hour);

  // ---- every lit material of the house reads that light. Patched after batching, on top of whatever the kit patched before.
  const roots = scene.children.filter((o: any) => o.userData.generated && !o.userData.isHelper), small = no.has('fullres') || modest(renderer);
  const surfaces = no.has('surfaces') ? null : createSurfaces(THREE, renderer, roots, { small });
  const foliage = no.has('foliage') ? null : createFoliage(THREE, scene, { small });
  const saved = new Map<any, { compile: any; key: any }>();
  const head = HEAD(rooms.length, levels).replace('uniform vec4 prTint;', 'uniform vec4 prTint; uniform float prTint3;');
  const begin = lightsBegin(THREE);
  const packed = (s: any) => { s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness * texture2D(normalMap, vNormalMapUv).a;'); };
  function patch(m: any, indoors: boolean) {
    if (saved.has(m)) return;
    const compile = m.onBeforeCompile, key = m.customProgramCacheKey, base = key.call(m), ceiling = !!m.userData.bounce;
    saved.set(m, { compile, key });
    const own = !!m.userData.packedRoughness;
    m.customProgramCacheKey = () => `${base}:pr${indoors ? 'i' : ''}${ceiling ? 'c' : ''}${own ? 'p' : ''}`;
    m.onBeforeCompile = function (s: any, r: any) {
      if (own) packed(s);
      compile.call(m, s, r); if (!indoors) return; Object.assign(s.uniforms, uniforms);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + head)
        .replace('#include <lights_fragment_begin>', begin + (ceiling ? '\ntotalEmissiveRadiance *= 1. - prInside;' : '')).replace('#include <lights_fragment_end>', lightsEnd);
    };
    m.needsUpdate = true;
  }
  const outside = (u: any) => u.world || u.role === 'site' || u.role === 'ground';
  // the house first: a material it shares with the grounds must know the rooms
  for (const o of [...roots].sort((a: any, b: any) => +outside(a.userData) - +outside(b.userData))) {
    const indoors = !outside(o.userData);
    o.traverse((n: any) => { if (n.isMesh) for (const m of [].concat(n.material) as any[]) if (m?.isMeshStandardMaterial && !m.transparent && m.userData.surface !== 'water' && (indoors || m.userData.packedRoughness)) patch(m, indoors); });
  }
  let asked = hour;

  // ---- the sun's shadow map is redrawn when something that casts has moved, not on every frame. It was the largest single cost of
  // a frame, and in a still house nothing moves. A part that never stops (the Core's fan) is left out after a second of it.
  const casters: any[] = []; scene.traverse((o: any) => { if (o.isMesh && o.castShadow) casters.push(o); });
  const last = new Float64Array(casters.length), busy = new Uint16Array(casters.length), suns = scene.children.filter((o: any) => o.isDirectionalLight && o.castShadow); let lit = '', frames = 0;
  function shadowsDue() {
    let due = frames++ < 3;
    for (let i = 0; i < casters.length; i++) {
      const o = casters[i], e = o.matrixWorld.elements; let seen = o.visible ? 1 : 0; for (let n = o.parent; n && seen; n = n.parent) if (!n.visible) seen = 0;
      const m = o.material, v = seen * (1 + e[12] * 3.1 + e[13] * 7.7 + e[14] * 13.3 + e[0] * 1.7 + e[2] * 2.3 + e[5] * 5.9 + e[8] * 4.1 + (m.isMaterial ? (m.visible ? 1 : 0) + (m.clippingPlanes?.length || 0) * 3 : 0));
      if (v !== last[i]) { last[i] = v; if (busy[i] < 60) { busy[i]++; due = true; } }
    }
    const sun = suns.map((s: any) => [...s.position.toArray(), ...s.shadow.camera.projectionMatrix.elements, s.shadow.mapSize.x].map(v => v.toFixed(4)).join()).join(';'); if (sun !== lit) { lit = sun; due = true; }
    return due;
  }
  // ---- the sharp view: one cube of the room the camera is in, a face a frame, taken again when the room, the hour or the dressing changes
  const live = small || no.has('reflections') ? null : new THREE.WebGLCubeRenderTarget(384, { type: THREE.HalfFloatType, generateMipmaps: false, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
  const cube = live && new THREE.CubeCamera(.08, 400, live); let taken = '', face = 0, wait = 0;
  if (cube) { cube.coordinateSystem = renderer.coordinateSystem; cube.updateCoordinateSystem(); }
  const roomAt = (p: any) => {
    const i = Math.floor((p.x - x0) / .05), j = Math.floor((p.z - z0) / .05); if (i < 0 || j < 0 || i >= nx || j >= nz) return -1;
    for (let l = 0; l < levels; l++) { const f = uniforms.prFloors.value[l]; if (p.y > f.x && p.y < f.y) return ids[((l * nz + j) * nx + i) * 4] - 1; } return -1;
  };
  /** draws at most one face; true while there is more to do (the player keeps drawing) */
  function reflect(camera: any) {
    if (!live || !camera) return false;
    const room = roomAt(camera.getWorldPosition(new THREE.Vector3())), want = `${room}:${at}`, on = uniforms.prLiveAt.value;
    if (want !== taken) { taken = want; face = 0; wait = 4; on.set(-1, 0); }   // (a few frames first: the shot's dressing settles)
    if (room < 0) return false;
    if (wait) { wait--; return true; }
    if (face < 6) {
      const target = renderer.getRenderTarget(), cubeFace = renderer.getActiveCubeFace(), level = renderer.getActiveMipmapLevel(), auto = renderer.shadowMap.autoUpdate, xr = renderer.xr.enabled;
      uniforms.prLive.value = null;   // (a texture may not be read while it is drawn into: the walls would be dropped)
      cube.position.fromArray(rooms[room].eye); cube.updateMatrixWorld(true);
      renderer.xr.enabled = renderer.shadowMap.autoUpdate = false; live.texture.generateMipmaps = face === 5;
      try { renderer.setRenderTarget(live, face); renderer.clear(); renderer.render(scene, cube.children[face]); } finally { renderer.setRenderTarget(target, cubeFace, level); renderer.shadowMap.autoUpdate = auto; renderer.xr.enabled = xr; }
      if (++face === 6) { uniforms.prLive.value = live.texture; on.set(room, .02); }
      return true;
    }
    if (on.y < 1) { on.y = Math.min(1, on.y + .06); return true; }
    return false;
  }
  // ---- what cannot be seen is not drawn. Two things: a part under two pixels across, and a part of a room that no line of sight reaches
  // from the room the visitor is in (LIGHT_META.sees, traced by the baker past open doors and windows, so it errs toward drawing). The
  // second holds only while the house is whole: a shot that cuts a wall away draws everything. Never on a frame that draws the shadows.
  const parts: { o: any; mask: number; x: number; y: number; z: number; r: number; rooms: number }[] = [], gone: typeof parts = [], sees: number[] = meta.sees || [], eye = new THREE.Vector3();
  const solid = roots.filter((o: any) => /^(wall|floor|ceiling|finish)$/.test(o.userData.role) || o.userData.isWall).map((o: any) => o.userData.fullGroup ? [o, o.userData.fullGroup] : [o]).flat();
  if (!no.has('cull')) {
    const box = new THREE.Box3(), c = new THREE.Vector3(); scene.updateMatrixWorld(true);
    const boxes = rooms.map((r: any) => [r.x - .12, r.y - .3, r.z - .12, r.x + r.w + .12, r.y + r.h + .3, r.z + r.d + .12]), holds = (b: number[], x: number, y: number, z: number) => x > b[0] && x < b[3] && y > b[1] && y < b[4] && z > b[2] && z < b[5];
    for (const root of roots) if (!outside(root.userData)) root.traverse((o: any) => {
      if (!o.isMesh || !o.geometry.attributes.position) return;
      for (let n = o; n && n !== root; n = n.parent) if (n.userData.door) return;   // (a door swings)
      if (o.isInstancedMesh) { o.computeBoundingBox(); box.copy(o.boundingBox); } else { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); box.copy(o.geometry.boundingBox); } box.applyMatrix4(o.matrixWorld); if (box.isEmpty()) return;
      box.getCenter(c); const { min: a, max: b } = box; let mask = 0, within = true;
      for (let k = 0; k < 8 && within; k++) within = boxes.some((q: number[]) => holds(q, k & 1 ? a.x : b.x, k & 2 ? a.y : b.y, k & 4 ? a.z : b.z));
      if (within) boxes.forEach((q: number[], i: number) => { if (a.x < q[3] && b.x > q[0] && a.y < q[4] && b.y > q[1] && a.z < q[5] && b.z > q[2]) mask |= 1 << i; });
      parts.push({ o, mask: o.layers.mask, x: c.x, y: c.y, z: c.z, r: a.distanceTo(b) / 2, rooms: mask });
    });
  }
  function cull(camera: any) {
    if (!parts.length) return;
    camera.getWorldPosition(eye); const k = camera.projectionMatrix.elements[5] * renderer.domElement.height / 2, room = roomAt(eye);
    const q = rooms[room];
    // (in the thickness of a wall, on the way through a doorway or flying through, everything is drawn)
    const inside = q && eye.x > q.x && eye.x < q.x + q.w && eye.z > q.z && eye.z < q.z + q.d, hidden = inside && sees.length && solid.every((o: any) => o.visible) ? ~sees[room] : 0;
    for (const p of parts) if ((p.rooms && !(p.rooms & ~hidden)) || p.r * k < Math.hypot(p.x - eye.x, p.y - eye.y, p.z - eye.z)) { p.o.layers.mask = 0; gone.push(p); }
  }
  /** everything back as it was: the pointer, the walk and the next pass read the same layers */
  function uncull() { for (const p of gone) p.o.layers.mask = p.mask; gone.length = 0; }
  return {
    cull, uncull, count: saved.size, ready: true, tier: small ? 'modest' : 'full', surfaces: surfaces?.report, foliage: foliage?.report, shadowsDue: no.has('shadowcache') ? null : shadowsDue, reflect,
    update(name: string) {
      if (name === at || name === asked && name !== hour && !loaded.has(EXPOSURE[name]?.bake)) return;
      asked = name; loadLight(meta.house, name).then(m => { if (m && asked === name) show(m, name); });
    },
    dispose() {
      for (const [m, s] of saved) { m.onBeforeCompile = s.compile; m.customProgramCacheKey = s.key; m.needsUpdate = true; }
      saved.clear(); live?.dispose(); surfaces?.dispose(); foliage?.dispose(); for (const t of loaded.values()) { t.vol.dispose(); t.views.dispose(); } plan.dispose();
    },
  };
}
