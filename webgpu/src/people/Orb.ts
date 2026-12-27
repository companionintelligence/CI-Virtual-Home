import { BackSide, BlendMode, BufferAttribute, BufferGeometry, Color, CustomBlending, Group, IcosahedronGeometry, Mesh, MeshBasicNodeMaterial, OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry, Sphere, Vector3, Vector4, type Node, type Object3D } from 'three/webgpu';
import { Discard, Fn, attribute, cameraPosition, cameraProjectionMatrix, cameraViewMatrix, cross, dot, exp, float, fwidth, length, max, min, mix, modelWorldMatrix, mrt, mx_noise_float, normalize, positionGeometry, positionWorld, pow, reflect, sin, cos, smoothstep, sqrt, toneMappingExposure, uniform, uv, varying, vec3, vec4 } from 'three/tsl';
import { ResourceScope, type Disposable } from '../core/ResourceScope';
import { whiteBalance } from '../rendering/toneMapping';
import { OPEN_SKY, type ZoneLighting } from '../rendering/tsl/zoneLighting';
import { seeded } from '../scene/noise';
import type { Character } from './character';
import { MOST_RINGS, OrbMotion, type OrbState } from './orbMotion';

type F = Node<'float'>; type V3 = Node<'vec3'>; type V4 = Node<'vec4'>; type I = Node<'int'>;

/** Metres: the ball's radius when it goes along with somebody, and when it rests at home. */
export const RADIUS = 0.06, RESTING = 0.045;
/** How many radii its glow and its rings reach, and how many of them the glow is drawn nearer to the eye than the ball, so that no wall behind it cuts it off. */
const HALO = 6, FORWARD = 2.4;
/** Sparks around a ball. */
const SPARKS = 44;
/** How many times white the ball shows its light at a glow of 1: enough to shine, not so much that its color burns out. */
const LEVEL = 1.15;
/** How strongly it lights what is near, how bright polished things mirror it, and metres its light reaches. */
const NEAR = 0.085, MIRRORED = 1.5, REACH = 1.7;
/** Seconds it takes to appear or to go. */
const APPEARS = 0.6;

/** What the shaders of an orb know about it. */
interface Look { colors: Character['colors']; state: Vector4; phases: Vector4; rings: [Vector4, Vector4]; zone: number }
const look = (object: Object3D | null): Look => object!.userData.look as Look;

/**
 * What every companion's light is drawn with. It follows the orb of the company's avatar app: a ball of colored glass with a bright middle and threads of light at several depths, a glow, rings that
 * leave it with its words, and sparks on tilted paths. Three draws for each, and one set of shaders for all of them.
 */
export class OrbMaterials implements Disposable {
  readonly ball: MeshBasicNodeMaterial;
  readonly glow: MeshBasicNodeMaterial;
  readonly sparks: MeshBasicNodeMaterial;
  readonly shapes: { ball: BufferGeometry; glow: BufferGeometry; sparks: BufferGeometry };
  private readonly scope = new ResourceScope();

  /** `fine`: threads at five depths, for a device that has the time. */
  constructor(zones: ZoneLighting, fine: boolean) {
    const of = <T extends Color | Vector4>(start: T, read: (look: Look) => T): Node => (uniform(start as Color) as unknown as { onObjectUpdate(update: (frame: { object: Object3D | null }, self: { value: T }) => void): Node }).onObjectUpdate(({ object }, self) => { (self.value as unknown as { copy(from: T): void }).copy(read(look(object))); });
    const color = (name: keyof Character['colors']): V3 => of(new Color(), (l) => l.colors[name]) as V3, [deep, mid, bright, hot] = [color('deep'), color('mid'), color('bright'), color('hot')];
    /** Glow, voice, churn and how far it has appeared; flow, orbit, tilt and its zone. */
    const state = of(new Vector4(), (l) => l.state) as V4, phases = of(new Vector4(), (l) => l.phases) as V4, rings = [of(new Vector4(), (l) => l.rings[0]) as V4, of(new Vector4(), (l) => l.rings[1]) as V4];
    const { x: shine, y: voice, z: churn, w: there } = state as unknown as Record<'x' | 'y' | 'z' | 'w', F>, { x: flow, y: orbit, z: tilt, w: zone } = phases as unknown as Record<'x' | 'y' | 'z' | 'w', F>;
    /** The camera is set for the light of the room: its brightness and its white. This light has the color and the strength it was given in every one. */
    const shown = (light: V3): V3 => light.mul(LEVEL).div(whiteBalance as unknown as V3).div((toneMappingExposure as unknown as F).max(1e-9)) as unknown as V3;

    this.ball = this.material('orb.ball', () => {
      const from = varying(rayStart()) as unknown as V3, ray = normalize(positionGeometry.sub(from)).toVar() as unknown as V3, b = dot(from, ray).toVar(), off = dot(from, from).sub(b.mul(b)).toVar();
      Discard(off.greaterThanEqual(1));
      // How near the ray passes by the middle: 0 through it, 1 along the edge.
      const edge = sqrt(off.max(0)).toVar(), root = sqrt(off.oneMinus()).toVar(), near = b.negate().sub(root).max(0).toVar(), far = b.negate().add(root).toVar();
      const soft = smoothstep(1, fwidth(edge).mul(1.5).oneMinus().clamp(0.5, 0.965), edge).toVar(), rim = edge.mul(edge).mul(edge).toVar(), shell = mix(mid.mul(0.46), mid.mul(0.95), rim).add(bright.mul(pow(edge, 9)).mul(0.5)).toVar();
      const wide = voice.mul(0.08).add(0.24), core = exp(edge.mul(edge).div(wide.mul(wide)).negate()).toVar(), middle = mix(bright, hot, voice.mul(0.3).add(0.45)).mul(core).mul(voice.mul(0.9).add(1.15)).add(bright.mul(exp(edge.mul(edge).mul(-5))).mul(0.35));
      const threads = float(0).toVar(), depths = fine ? 5 : 3;
      for (let i = 0; i < depths; i++) {
        const point = from.add(ray.mul(mix(near, far, (i + 0.5) / depths))).toVar(), r = length(point).max(1e-3).toVar(), turn = flow.mul(0.3), c = cos(turn), s = sin(turn), way = point.div(r).toVar();
        const at = vec3(c.mul(way.x).add(s.mul(way.z)), way.y, c.mul(way.z).sub(s.mul(way.x))).mul(2.3).add(vec3(tilt, r.mul(0.9).sub(flow.mul(0.45)), r.mul(0.5))).toVar();
        at.addAssign((mx_noise_float(at.mul(0.8).add(vec3(flow.mul(0.17), flow.mul(-0.11), 0))) as unknown as F).mul(0.35));
        const ridge = (mx_noise_float(at) as unknown as F).mul(1.25).abs().oneMinus().clamp(0, 1).toVar();
        threads.addAssign(pow(ridge, 14).add(pow(ridge, 4).mul(0.18)).mul(smoothstep(1, 0.2, r)));
      }
      threads.divAssign(depths);
      const light = shown(shell.add(middle).add(mix(bright, hot, 0.3).mul(threads).mul(churn.mul(1.6).add(0.9))).mul(shine) as unknown as V3).toVar();
      // It is made of glass, and so the room shows in it: the windows on one side by day, the lamps above in the evening.
      const facing = normalize(from.add(ray.mul(near))).toVar() as unknown as V3, fresnel = pow(dot(facing, ray).negate().clamp(0, 1).oneMinus(), 5).mul(0.9).add(0.055), world = normalize(modelWorldMatrix.mul(vec4(reflect(ray, facing), 0)).xyz) as unknown as V3;
      light.addAssign(zones.seen(zone.add(0.5).toInt() as unknown as I, positionWorld as unknown as V3, world, 0.12).mul(fresnel).min(shine.mul(0.12).div(toneMappingExposure as unknown as F)));
      const solid = rim.mul(0.12).add(0.86).add(core.mul(0.5)).add(threads.mul(0.4)).clamp(0, 1).mul(there).mul(soft).toVar();
      return { light: light.mul(there).mul(soft) as unknown as V3, solid: solid as unknown as F, bloom: 0.5 };
    });
    this.ball.side = BackSide;

    this.glow = this.material('orb.glow', () => {
      const at = uv().sub(0.5).mul(2).toVar(), d = length(at).toVar();
      Discard(d.greaterThanEqual(1));
      const inner = exp(d.mul(d).mul(-14)).toVar(), outer = exp(d.mul(d).mul(-3.2)).mul(d.oneMinus()).toVar(), waves = float(0).toVar();
      for (let i = 0; i < MOST_RINGS; i++) {
        const pair = rings[i >> 1]!, [age, strength] = (i % 2 ? [pair.z, pair.w] : [pair.x, pair.y]) as [F, F], left = age.oneMinus().clamp(0, 1).toVar(), x = d.sub(mix(0.2, 0.72, pow(left, 2.2).oneMinus())).div(mix(0.03, 0.008, age));
        waves.addAssign(exp(x.mul(x).negate()).mul(pow(left, 1.5)).mul(strength).mul(0.55));
      }
      const light = bright.mul(inner.mul(0.6)).add(mid.mul(outer.mul(0.3))).add(deep.mul(outer.mul(0.16))).mul(shine).add(mix(bright, hot, 0.2).mul(waves));
      // Without a pass of its own for the film the glow is added to a finished picture, where the same light looks like three times as much.
      return { light: shown(light as unknown as V3).mul(there).mul(fine ? 1 : 0.28) as unknown as V3, solid: inner.mul(0.26).add(outer.mul(0.08)).mul(shine.min(1.4)).add(waves.mul(0.25)).clamp(0, 1).mul(there) as unknown as F, bloom: 0 };
    });
    this.glow.vertexNode = Fn(() => {
      // Nearer to the eye by some radii and smaller by as much, so that it covers the same part of the picture.
      const middle = cameraViewMatrix.mul(modelWorldMatrix.mul(vec4(0, 0, 0, 1))).xyz.toVar(), size = length(modelWorldMatrix.mul(vec4(1, 0, 0, 0)).xyz).toVar(), away = length(middle).max(1e-4).toVar(), kept = max(away.sub(size.mul(FORWARD)), min(away, 0.12)).div(away).toVar();
      return cameraProjectionMatrix.mul(vec4(middle.add(vec3(positionGeometry.xy.mul(size).mul(HALO), 0)).mul(kept), 1));
    })() as unknown as V4;

    const spark = varying(float(0)) as unknown as F & { assign(value: Node): void };
    this.sparks = this.material('orb.sparks', () => {
      const d = length(uv().sub(0.5).mul(2)).toVar();
      const light = d.oneMinus().max(0).pow(2).mul(spark).toVar();
      return { light: shown(mix(bright, hot, 0.45).mul(light).mul(shine.mul(0.7).add(0.6)) as unknown as V3).mul(there) as unknown as V3, solid: light.mul(0.3).mul(there) as unknown as F, bloom: 0 };
    });
    this.sparks.vertexNode = Fn(() => {
      const seed = attribute<'vec4'>('seed', 'vec4'), lean = seed.w.mul(1.4).add(tilt), axis = normalize(vec3(sin(lean).mul(0.6), 1, cos(lean).mul(0.6))).toVar(), start = normalize(positionGeometry).toVar(), angle = orbit.mul(seed.y.add(0.35)).add(seed.x.mul(Math.PI * 2)).toVar(), c = cos(angle).toVar();
      const turned = start.mul(c).add(cross(axis, start).mul(sin(angle))).add(axis.mul(dot(axis, start)).mul(c.oneMinus()));
      const r = mix(1.25, 2.3, seed.z).mul(sin(flow.mul(2).add(seed.x.mul(31))).mul(0.1).add(voice.mul(0.3)).add(1)).toVar();
      spark.assign(sin(flow.mul(seed.y.mul(4).add(3)).add(seed.x.mul(47))).mul(0.5).add(0.5).mul(smoothstep(2.5, 1.6, r)));
      const view = cameraViewMatrix.mul(modelWorldMatrix.mul(vec4(turned.mul(r), 1))).xyz.toVar(), size = length(modelWorldMatrix.mul(vec4(1, 0, 0, 0)).xyz);
      return cameraProjectionMatrix.mul(vec4(view.add(vec3(uv().sub(0.5).mul(size).mul(seed.z.mul(0.09).add(0.09)), 0)), 1));
    })() as unknown as V4;

    const sparks = new BufferGeometry(), random = seeded(7), places = new Float32Array(SPARKS * 12), seeds = new Float32Array(SPARKS * 16), corners = new Float32Array(SPARKS * 8), index = new Uint16Array(SPARKS * 6), way = new Vector3();
    for (let i = 0; i < SPARKS; i++) {
      way.set(random() * 2 - 1, random() * 2 - 1, random() * 2 - 1).normalize();
      const seed = [random(), random(), random(), random()];
      for (let k = 0; k < 4; k++) { places.set(way.toArray(), (i * 4 + k) * 3); seeds.set(seed, (i * 4 + k) * 4); corners.set([k & 1, k >> 1], (i * 4 + k) * 2); }
      index.set([0, 1, 2, 2, 1, 3].map((k) => i * 4 + k), i * 6);
    }
    sparks.setAttribute('position', new BufferAttribute(places, 3)); sparks.setAttribute('seed', new BufferAttribute(seeds, 4)); sparks.setAttribute('uv', new BufferAttribute(corners, 2)); sparks.setIndex(new BufferAttribute(index, 1));
    this.shapes = { ball: new IcosahedronGeometry(1.03, 3), glow: new PlaneGeometry(2, 2), sparks };
    this.shapes.glow.boundingSphere = new Sphere(new Vector3(), HALO);
    sparks.boundingSphere = new Sphere(new Vector3(), 3);
    for (const shape of Object.values(this.shapes)) this.scope.own(shape);
  }

  dispose(): void { this.scope.dispose(); }

  /** Light that adds to what is behind it, and a body that covers some of it: only so does it stand out before a bright wall. */
  private material(name: string, build: () => { light: V3; solid: F; bloom: number }): MeshBasicNodeMaterial {
    const over = { blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor } as const, material = this.scope.own(new MeshBasicNodeMaterial({ transparent: true, depthWrite: false, fog: false, ...over })), glare = new BlendMode(CustomBlending);
    material.name = name;
    let bloom = 0;
    const drawn = Fn(() => { const made = build(); bloom = made.bloom; return vec4(made.light, made.solid); })().toVar() as unknown as V4;
    material.colorNode = drawn.rgb;
    material.opacityNode = drawn.a;
    // Lamps behind it go on glowing.
    glare.blendSrc = glare.blendDst = OneFactor;
    material.mrtNode = mrt({ emissive: vec4(drawn.rgb.mul(bloom), 0) }).setBlendMode('emissive', glare);
    return material;
  }
}

/** Where the eye is, in the ball's own space, in which its radius is 1. */
const rayStart = (): V3 => { const middle = modelWorldMatrix.mul(vec4(0, 0, 0, 1)).xyz, size = length(modelWorldMatrix.mul(vec4(1, 0, 0, 0)).xyz); return cameraPosition.sub(middle).div(size) as unknown as V3; };

/** One companion's light. Whoever flies it sets `at`, `radius`, `state` and `zone`, and steps it. */
export class Orb implements Disposable {
  readonly group = new Group();
  readonly at = new Vector3();
  /** Metres it makes way by, or is worn away from its place. */
  readonly off = new Vector3();
  private readonly was = new Vector3();
  radius = RESTING;
  state: OrbState = 'resting';
  /** The zone whose room it hangs in, and in a doorway the next one with its share. */
  zone = OPEN_SKY; next: { zone: number; share: number } | null = null;
  /** Whether it is to be seen. It takes a moment to come and to go. */
  shown = false;
  readonly motion: OrbMotion;
  private readonly look: Look;
  private presence = 0;
  private size = RESTING;

  constructor(readonly character: Character, materials: OrbMaterials) {
    this.motion = new OrbMotion(character.habits);
    this.look = { colors: character.colors, state: new Vector4(), phases: new Vector4(0, 0, character.habits.tilt, OPEN_SKY), rings: [new Vector4(), new Vector4()], zone: OPEN_SKY };
    this.group.name = `orb.${character.name}`;
    this.group.visible = false;
    // The glow lies behind the ball, the sparks before it.
    for (const [part, order] of [['glow', 1], ['ball', 2], ['sparks', 3]] as const) {
      const mesh = new Mesh(materials.shapes[part], materials[part]);
      mesh.name = `orb.${part}`;
      mesh.renderOrder = order;
      mesh.userData.look = this.look;
      mesh.castShadow = mesh.receiveShadow = false;
      this.group.add(mesh);
    }
  }

  /** From 0 to 1: how far it has appeared. */
  get visible(): number { return this.presence; }

  /** Returns whether the picture changed. */
  step(seconds: number, { settled, still }: { settled: boolean; still: boolean }): boolean {
    const { look: l, group, character } = this, before = this.presence, wanted = this.shown ? 1 : 0;
    this.presence += Math.sign(wanted - before) * Math.min(Math.abs(wanted - before), still ? 1 : seconds / APPEARS);
    if (this.presence === 0) { group.visible = false; return before > 0; }
    const f = this.motion.step({ state: this.state, settled, still }, seconds), growing = Math.abs(this.radius - this.size) > 0.0005, { x, y, z } = this.at, { off } = this, moved = Math.abs(x + off.x - this.was.x) + Math.abs(y + off.y - this.was.y) + Math.abs(z + off.z - this.was.z) > 1e-4;
    this.was.set(x + off.x, y + off.y, z + off.z);
    this.size += (this.radius - this.size) * (1 - Math.exp(-seconds / 0.25));
    const there = this.presence * this.presence * (3 - 2 * this.presence);
    group.visible = true;
    group.position.set(this.was.x + f.drift * Math.cos(character.habits.tilt), this.was.y + f.lift, this.was.z + f.drift * Math.sin(character.habits.tilt));
    group.scale.setScalar(Math.max(1e-4, this.size * f.scale * (0.35 + 0.65 * there)));
    l.state.set(f.glow, f.voice, f.churn, there);
    l.phases.x = f.flow; l.phases.y = f.orbit; l.phases.w = this.zone;
    for (let i = 0; i < MOST_RINGS; i++) { const ring = f.rings[i], pair = l.rings[i >> 1]!; if (i % 2) { pair.z = ring?.age ?? 1; pair.w = ring?.strength ?? 0; } else { pair.x = ring?.age ?? 1; pair.y = ring?.strength ?? 0; } }
    return f.moving || growing || moved || before !== this.presence;
  }

  /** Has it light what is near. Rooms take the light of one at a time: of the one that is closest to the visitor. */
  light({ floater }: ZoneLighting): void {
    const { colors, state } = this.look, level = state.x * state.w * (this.size / RADIUS) ** 2;
    floater.place.value.copy(this.group.position);
    floater.light.value.copy(colors.bright).lerp(colors.mid, 0.35).multiplyScalar(level * NEAR * Math.PI);
    floater.shine.value.copy(colors.bright).lerp(colors.hot, 0.25).multiplyScalar(state.x * state.w * MIRRORED);
    floater.reach.value = REACH;
    floater.size.value = this.group.scale.x;
    floater.rooms.value.set(this.zone, this.next?.zone ?? this.zone, 1 - (this.next?.share ?? 0), this.next?.share ?? 0);
  }

  dispose(): void { this.group.removeFromParent(); }
}

/** No companion is near: nothing in the rooms has its light. */
export const unlit = ({ floater }: ZoneLighting): void => { floater.reach.value = 0; };
