import { BufferAttribute, BufferGeometry, Mesh, MeshStandardNodeMaterial, Sphere, Vector3, type Camera, type DataTexture, type LightsNode, type Object3D } from 'three/webgpu';
import { Fn, If, attribute, cameraPosition, cross, exp, float, int, length, max, mix, mx_noise_float, normalize, normalWorldGeometry, positionWorld, pow, select, sin, smoothstep, struct, texture, time, transformNormalToView, varying, vec2, vec3, vec4 } from 'three/tsl';
import type { TierFeatures } from '../../core/features';
import type { ResourceScope } from '../../core/ResourceScope';
import { FLOOR_LAYER } from '../../rendering/layers';
import type { MaterialLibrary } from '../../rendering/materials/ArchitecturalMaterials';
import { finishIndex, type Finish } from '../../rendering/materials/finishes';
import type { V4 } from '../../rendering/materials/finishSurface';
import { windowLight } from '../../rendering/toneMapping';
import { HORIZON, openWaterMaterial } from '../../rendering/tsl/waterNode';
import { CLUMPS, type Clumps } from '../landscape/landPictures';
import { grow, landView, TREETOPS, type F, type Ground, type V2, type V3 } from '../landscape/landNodes';
import type { HillsidePlan } from '../plan';
import type { SkyAndLightingSystem } from '../SkyAndLightingSystem';
import { stretch } from './compass';
import { coastMesh, LOW, seaMesh, type CoastVertices } from './mesh';
import { BERM } from './shape';

export interface CoastContext { ground: HillsidePlan; features: TierFeatures; library: MaterialLibrary; lighting: SkyAndLightingSystem; /** Sun and open sky. */ lights: LightsNode; /** Scrolling water normals. */ ripples: DataTexture; clumps: Clumps }

/** The finishes that give the land its grain up close. */
const GRAINS = ['ground', 'gravel', 'rock', 'sand'] as const satisfies readonly Finish[];
/** A ball as large as the world, whose top is the plane at LOW: what it holds is left out of every mirror image, for a mirror sees only what is above it. */
const UNDER = 1e8;

const verticesOf = (land: CoastVertices): Record<string, BufferAttribute> => ({ position: new BufferAttribute(land.positions, 3), normal: new BufferAttribute(land.normals, 3), tangent: new BufferAttribute(land.tangents, 4), uv: new BufferAttribute(land.uvs, 2), kinds: new BufferAttribute(land.kinds, 4, true) });
/** A piece of the hill by itself, for the hill's own material. */
export function coastGeometry(land: CoastVertices & { indices: Uint32Array<ArrayBuffer> }): BufferGeometry {
  const geometry = new BufferGeometry();
  for (const [key, value] of Object.entries(verticesOf(land))) geometry.setAttribute(key, value);
  return geometry.setIndex(new BufferAttribute(land.indices, 1));
}

/** The hill, its cliffs and the sea below them. The hill's mesh comes first. */
export function buildCoast(context: CoastContext, scope: ResourceScope): [Mesh, ...Object3D[]] {
  const { ground, features } = context, quality = features.terrainDetail / 224, land = coastMesh(ground, quality), material = landMaterial(context, scope);
  const shared = verticesOf(land);
  const { order } = land;
  // A mirror sees only what is above it. Its camera is the one that sees no floors.
  const part = (name: string, indices: Uint32Array<ArrayBuffer>, needs: (mirrored: boolean, camera: Camera) => readonly [number, number]): Mesh => {
    const geometry = scope.own(new BufferGeometry()), mesh = new Mesh(geometry, material);
    for (const [key, value] of Object.entries(shared)) geometry.setAttribute(key, value);
    geometry.setIndex(new BufferAttribute(indices, 1));
    mesh.name = name; mesh.receiveShadow = true; mesh.frustumCulled = false;
    mesh.onBeforeRender = (_renderer, _scene, camera) => { geometry.setDrawRange(...needs(!camera.layers.isEnabled(FLOOR_LAYER), camera)); };
    return mesh;
  };
  const near = part('terrain', order.near, (mirrored) => (mirrored ? [order.nearHigh, order.near.length - order.nearHigh] : [0, order.near.length]));
  const far = part('terrain:far', order.far, (mirrored, camera) => stretch(mirrored ? order.high : order.all, camera.matrixWorld.elements, camera.projectionMatrix.elements));
  const sheet = seaMesh(ground, quality, [420, 700, 1050, HORIZON.from, (HORIZON.from + HORIZON.to) / 2, HORIZON.to]), surface = scope.own(new BufferGeometry());
  surface.setAttribute('position', new BufferAttribute(sheet.positions, 3)); surface.setAttribute('depth', new BufferAttribute(sheet.depth, 1)); surface.setIndex(new BufferAttribute(sheet.indices, 1));
  const sea = new Mesh(surface, scope.own(seaMaterial(context)));
  sea.name = 'open-water';
  surface.boundingSphere = new Sphere(new Vector3(0, -UNDER, 0), UNDER + LOW + 0.03);
  return [near, far, sea];
}

const Look = struct({ color: 'vec3', normal: 'vec3', sky: 'float' }, 'CoastLook');

/** Dry grass, scrub and pale soil on the hill, bedded rock on the cliffs, sand below them, and the leaves of the shrubs. */
function landMaterial({ ground: { seaLevel }, library, lights, clumps }: CoastContext, scope: ResourceScope): MeshStandardNodeMaterial {
  for (const grain of GRAINS) scope.own(library.surface(grain));
  const material = scope.own(new MeshStandardNodeMaterial()), kinds = attribute<'vec4'>('kinds', 'vec4');
  const { far, span, noise } = landView();
  // Painted white, a finish averages to 1, so that it is left as grain alone.
  const grain = library.finishSurface({ finish: int(select(kinds.x.greaterThan(0.5), finishIndex('rock'), select(kinds.y.greaterThan(0.5), finishIndex('sand'), finishIndex('ground')))) as never, paint: vec4(0.5, 0.5, 0.5, 65 / 255) as unknown as V4 });
  const along = varying(attribute<'vec4'>('tangent', 'vec4').xyz) as unknown as V3, at = varying(attribute<'vec2'>('uv', 'vec2')) as unknown as V2;
  const stones = library.albedo('gravel', positionWorld.xz.mul(0.8) as unknown as V2).g.div(0.395);
  const look = Fn(() => {
    const p = positionWorld, up = normalWorldGeometry.toVar(), rocky = kinds.x.toVar(), sandy = kinds.y.toVar(), tone = kinds.z.toVar(), open = kinds.w.toVar(), color = vec3(0).toVar(), normal = vec3(0).toVar(), detail = grain.color.clamp(0, 2.4).toVar();
    /** The slopes of rounded lumps of `size` metres along the surface, and their height. */
    const lumps = (size: number, place: V2 = at): V3 => { const read = clumps(place.div(size * CLUMPS)); return vec3(read.xy.sub(0.5), read.z) as unknown as V3; };
    const leaning = (slope: V2): V3 => normalize(up.sub(along.mul(slope.x)).sub(cross(up, along).mul(slope.y))) as unknown as V3;
    If(tone.greaterThan(0.02), () => {
      const bush = vec2(p.x.add(p.y.mul(0.7)), p.z.sub(p.y.mul(0.7))) as unknown as V2, twigs = lumps(0.2, bush).toVar(), bunch = lumps(0.55, bush).toVar(), near = smoothstep(110, 45, far).toVar(), dry = smoothstep(0.62, 0.9, tone).toVar();
      const green = mix(vec3(0.05, 0.066, 0.028), vec3(0.175, 0.18, 0.115), smoothstep(0.12, 0.62, tone));
      color.assign(mix(green, vec3(0.31, 0.24, 0.13), dry).mul(bunch.z.mul(0.9).add(0.45)).mul(mix(float(1), twigs.z.mul(1.1).add(0.42), near)).mul(mix(float(0.42), float(1), open)));
      normal.assign(transformNormalToView(leaning(bunch.xy.mul(3.4).add(twigs.xy.mul(near).mul(2.4)) as unknown as V2)));
    }).Else(() => {
      const slow = noise(140).toVar(), patch = noise(21, 1).toVar(), small = noise(4.3, 2).toVar(), fine = noise(0.8, 3).mul(smoothstep(60, 10, far)).toVar(), out = p.xz.length();
      const soil = mix(vec3(0.165, 0.125, 0.082), vec3(0.315, 0.25, 0.17), patch.mul(0.5).add(small.mul(0.35)).add(0.5).clamp(0, 1)).mul(fine.mul(0.24).add(1)).mul(slow.mul(0.16).add(1));
      const steep = smoothstep(0.8, 0.62, up.y.add(small.mul(0.08))), stony = max(steep, smoothstep(0.4, 0.62, patch.add(small.mul(0.35)).sub(slow.mul(0.2))).mul(0.6)).toVar(), bare = max(rocky, stony).toVar();
      const straw = mix(vec3(0.24, 0.185, 0.098), vec3(0.4, 0.318, 0.185), small.mul(0.6).add(fine.mul(0.5)).add(0.5).clamp(0, 1)).mul(mix(vec3(1), vec3(0.6, 0.72, 0.52), smoothstep(0.05, 0.5, slow.add(small.mul(0.4)))));
      // Last year's grass lies matted on some of the soil, and rain has washed other stretches down to their stones.
      const litter = noise(1.1, 5).toVar(), thatch = smoothstep(-0.16, 0.1, noise(17, 1).add(small.mul(0.55)).add(litter.mul(0.4))).toVar(), scree = smoothstep(0.08, 0.26, noise(6.7, 4).add(litter.mul(0.5))).mul(thatch.oneMinus()).toVar();
      const base = mix(mix(soil, vec3(0.35, 0.3, 0.225).mul(stones), scree.mul(0.75)), straw, thatch.mul(0.9)).toVar(), lean = vec2(0).toVar();
      If(bare.greaterThan(0.01), () => {
        // Beds dip a little to the west; iron stains some, and salt and lichen bleach others.
        const bed = p.y.add(p.x.mul(0.13)).add(p.z.mul(0.05)), broad = mx_noise_float(vec3(p.x.mul(0.013), bed.mul(0.4), p.z.mul(0.013))), thin = mx_noise_float(vec3(p.x.mul(0.05), bed.mul(1.9), p.z.mul(0.05))), mass = mx_noise_float(p.mul(0.06)).toVar(), block = lumps(2.6).toVar(), crag = lumps(0.8).toVar();
        const stone = mix(vec3(0.13, 0.108, 0.086), vec3(0.4, 0.345, 0.27), broad.mul(0.6).add(thin.mul(0.3)).add(mass.mul(0.4)).add(0.5).clamp(0, 1)).toVar();
        stone.assign(mix(stone, vec3(0.34, 0.215, 0.115), smoothstep(0.1, 0.5, mass.negate().add(thin.mul(0.4))).mul(0.4)).mul(block.z.mul(0.5).add(0.7)).mul(crag.z.mul(0.34).add(0.8)));
        const wet = smoothstep(seaLevel + 2.1, seaLevel + 0.5, p.y.add(small.mul(0.7)));
        stone.mulAssign(mix(vec3(1), vec3(0.36, 0.35, 0.34), wet));
        // Where the swell breaks on rock it is white.
        stone.assign(mix(stone, vec3(0.7, 0.735, 0.73), rocky.mul(smoothstep(seaLevel + 1.25, seaLevel + 0.45, p.y.add(small.mul(1.2)).add(litter.mul(0.8)))).mul(0.85)));
        base.assign(mix(base, stone, bare));
        lean.assign(block.xy.mul(2.4).add(crag.xy.mul(1.7)).mul(rocky));
      });
      const damp = smoothstep(seaLevel + BERM * 0.62, seaLevel + 0.12, p.y.add(small.mul(0.16)));
      base.assign(mix(base, mix(vec3(0.5, 0.42, 0.31), vec3(0.25, 0.2, 0.145), damp).mul(small.mul(0.1).add(1)), smoothstep(0.3, 0.7, sandy.add(small.mul(0.2)))));
      // What grows: grass in tufts, scrub in drifts, and groves where the hill holds water. On a cliff only the ledges carry any.
      const holds = mix(steep.oneMinus(), smoothstep(0.5, 0.78, up.y.add(patch.mul(0.12))).mul(smoothstep(seaLevel + 6, seaLevel + 13, p.y)), rocky).mul(sandy.oneMinus()).toVar(), away = smoothstep(9, 30, far), green = smoothstep(-0.05, 0.4, slow.add(small.mul(0.5)));
      const blades = (t: F): V3 => mix(mix(vec3(0.2, 0.155, 0.077), vec3(0.345, 0.27, 0.14), t), vec3(0.13, 0.13, 0.055), green.mul(0.55)) as unknown as V3;
      let land: Ground = { color: base as unknown as V3, slope: vec2(0) as unknown as V2, hidden: float(0) as unknown as F };
      // Tufts a hand wide, in drifts with bare soil between them; seen from above they must not close up to one even pattern.
      const drift = patch.add(small.mul(0.8)).add(litter.mul(0.55)).toVar();
      land = grow(land, clumps, span, { size: 0.17, turn: 1.1, cover: smoothstep(-0.55, 0.75, drift).mul(0.72).mul(holds).mul(away) as unknown as F, color: blades, relief: 0.16, depth: 0.3 });
      land = grow(land, clumps, span, { size: 1.25, turn: 0.35, cover: smoothstep(0.12, 0.85, slow.mul(0.7).add(small.mul(0.6)).add(litter.mul(0.35)).add(patch.mul(0.4))).mul(0.55).mul(holds).mul(smoothstep(30, 90, far)) as unknown as F, color: TREETOPS.maquis, relief: 0.4, depth: 0.6 });
      land = grow(land, clumps, span, { size: 5.6, turn: 2.1, cover: smoothstep(0.02, 0.55, slow.add(patch.mul(0.5))).mul(0.6).mul(holds).mul(smoothstep(130, 230, out)) as unknown as F, color: (t) => mix(vec3(0.028, 0.04, 0.018), vec3(0.078, 0.088, 0.043), t) as unknown as V3, relief: 0.55, depth: 0.7 });
      color.assign(land.color.mul(mix(float(0.4), float(1), open)));
      normal.assign(normalize(mix(transformNormalToView(leaning(lean as unknown as V2)), transformNormalToView(normalize(up.sub(vec3(land.slope.x, 0, land.slope.y)))), land.hidden)));
      normal.assign(normalize(normal.add(grain.normal.sub(transformNormalToView(up)).mul(land.hidden.mul(0.6).oneMinus()))));
      color.mulAssign(mix(detail, vec3(1), max(land.hidden, scree.mul(rocky.oneMinus())).mul(0.75)));
    });
    return Look({ color, normal, sky: open } as never);
  })() as unknown as { get(name: string): V3 & F };
  material.name = 'coast-land';
  material.lightsNode = lights;
  material.colorNode = look.get('color');
  material.normalNode = look.get('normal');
  material.aoNode = look.get('sky');
  material.roughnessNode = float(0.93);
  material.metalness = 0;
  return material;
}

/** The open sea, with sand and weed showing through where it is shallow, and foam where it breaks. */
function seaMaterial({ ground: { seaLevel }, features, lighting: { sky, skyCube, fog }, ripples }: CoastContext): ReturnType<typeof openWaterMaterial> {
  const material = openWaterMaterial({ variant: features.water, ripples, sky, skyCube, fog, level: seaLevel, waves: 1, clear: false }), open = material.outputNode as unknown as V4;
  material.name = 'sea';
  material.outputNode = Fn(() => {
    const surface = vec4(open).toVar(), depth = attribute<'float'>('depth', 'float').toVar(), at = positionWorld.xz.toVar(), away = cameraPosition.sub(positionWorld).toVar(), distance = length(away).toVar();
    If(depth.lessThan(18), () => {
      const light = sky.groundLuminance.mul(1 / 0.17), seen = pow(max(away.y.div(distance), 0.04).oneMinus(), 4.4).mul(0.9).add(0.02).oneMinus(), wander = texture(ripples, at.div(37)).xy.sub(0.5).toVar();
      // Red goes first; past some metres only the water's own color is left.
      const clear = exp(depth.mul(vec3(-0.92, -0.2, -0.25))), weed = smoothstep(0.02, 0.2, wander.x.add(texture(ripples, at.div(11)).y.sub(0.5).mul(0.6))).mul(smoothstep(0.6, 2.4, depth)), bed = mix(vec3(0.4, 0.345, 0.25), vec3(0.035, 0.05, 0.03), weed.mul(0.85));
      const added = bed.sub(vec3(0.007, 0.034, 0.05)).mul(clear).add(vec3(0.0, 0.035, 0.034).mul(exp(depth.mul(-0.22)))).mul(seen).toVar();
      const lace = texture(ripples, at.div(2.3).add(time.mul(0.02))).x.add(texture(ripples, at.div(0.9).sub(time.mul(0.03))).y).mul(0.5), swell = depth.mul(1.9).add(time.mul(0.34)).add(wander.y.mul(3.4)), crest = smoothstep(0.8, 1, sin(swell.mul(2 * Math.PI)).mul(0.5).add(0.5)).mul(smoothstep(1.7, 0.3, depth)), wash = smoothstep(0.34, 0.02, depth);
      const foam = max(crest.mul(smoothstep(-0.12, 0.14, wander.x.add(0.06))), wash).mul(smoothstep(0.36, 0.56, lace.add(max(crest, wash).mul(0.16)))).clamp(0, 0.92).toVar(), kept = exp(distance.mul(fog.density).mul(-1.5)).mul(windowLight);
      surface.assign(vec4(mix(surface.rgb.add(vec3(added).mul(light).mul(kept)), vec3(0.76, 0.79, 0.79).mul(light).mul(kept), foam), 1));
    });
    return surface;
  })();
  return material;
}
