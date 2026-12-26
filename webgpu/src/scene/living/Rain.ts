import { BufferAttribute, Color, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, MeshBasicNodeMaterial, type Node } from 'three/webgpu';
import { Fn, If, attribute, cameraPosition, cross, float, floor, fract, length, max, mix, normalize, positionGeometry, smoothstep, time, uniform, varying, vec2, vec3, vec4 } from 'three/tsl';
import { ResourceScope } from '../../core/ResourceScope';
import { DETAIL_LAYER } from '../../rendering/layers';
import { windowFilm } from '../../rendering/toneMapping';
import { airy } from '../../rendering/tsl/airy';
import { seeded } from '../noise';
import { stoppedAt } from './shelter';
import { weather, WIND } from './weather';
import { dice } from './wet';

type F = Node<'float'>; type V2 = Node<'vec2'>; type V3 = Node<'vec3'>; type V4 = Node<'vec4'>;
type Var<T> = T & { assign(v: unknown): void };

/** Drops that fall around the viewer at once and rings where they land, by level. */
const DROPS = [0, 1100, 2600] as const, RINGS = [0, 160, 420] as const;
/** Metres around the viewer that drops fall in, and in which one sees them land. */
const ROOM = [22, 12, 22] as const, NEAR = 13;
/** Metres a second, how long a drop is drawn, and metres that it is blown aside on each metre down at wind 1. */
const FALL = 7.5, LONG = 0.24, SLANT = 0.07;
/** Shares of the light on open ground: how bright a drop is, no brighter than the sky it mirrors, and a splash. */
const DROP = 0.3, SPLASH = 0.42;

/** Falling rain. The drops stay around the viewer wherever they go, and end at whatever lies above ground there, so that one stands dry under a roof and sees them through the window. */
export class Rain {
  private readonly scope = new ResourceScope();
  readonly mesh: Mesh;
  private readonly light = uniform(new Color());

  constructor(level: 1 | 2, gathered: boolean) {
    const geometry = this.scope.own(new InstancedBufferGeometry()), material = this.scope.own(airy(new MeshBasicNodeMaterial({ fog: false }), { gathered }));
    const count = DROPS[level] + RINGS[level], random = seeded(11), own = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) own.set([random(), random(), random(), i < DROPS[level] ? 0 : 1], i * 4);
    geometry.setAttribute('rainPlace', new InstancedBufferAttribute(own, 4));
    geometry.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
    geometry.setIndex([0, 1, 2, 0, 2, 3]);
    geometry.instanceCount = count;
    material.name = 'rain';
    this.write(material);
    this.mesh = new Mesh(geometry, material);
    this.mesh.name = 'rain';
    this.mesh.layers.set(DETAIL_LAYER);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 3;
    this.mesh.visible = false;
  }

  /** `open`: the light on open ground, in scene units. `awake`: 0 to 1, for it fades before a picture stands still. */
  update(open: Color, awake: number, shown: boolean): void {
    this.mesh.visible = shown && awake > 0 && (weather.rain.value as number) > 0.02;
    this.light.value.copy(open).multiplyScalar(windowFilm.value * awake);
  }

  dispose(): void { this.scope.dispose(); }

  private write(material: MeshBasicNodeMaterial): void {
    const own = attribute<'vec4'>('rainPlace', 'vec4'), corner = positionGeometry.xy as unknown as V2, isRing = own.w.greaterThan(0.5), shape = varying(vec4(0), 'rainShape') as unknown as Var<V4>;
    material.positionNode = Fn(() => {
      const out = vec3(0).toVar() as unknown as Var<V3>, strength = float(0).toVar() as unknown as Var<F>, eye = cameraPosition, wrapped = (seed: F, wide: number, at: F): F => fract(seed.sub(at.div(wide))).sub(0.5).mul(wide).add(at) as unknown as F;
      If(isRing, () => {
        const turn = time.mul(own.y.mul(0.5).add(1.3)).add(own.x.mul(7)).toVar(), age = fract(turn).toVar(), jump = turn.floor().toVar(), x = wrapped(fract(own.x.add(jump.mul(0.618))) as unknown as F, NEAR * 2, eye.x as unknown as F), z = wrapped(fract(own.z.add(jump.mul(0.414))) as unknown as F, NEAR * 2, eye.z as unknown as F), y = stoppedAt(vec2(x, z) as unknown as V2).toVar();
        const at = vec3(x, y.add(0.012), z).toVar(), wide = age.sqrt().mul(0.036).add(0.004), away = length(at.sub(eye));
        out.assign(at.add(vec3(corner.x, 0, corner.y).mul(wide)));
        strength.assign(age.oneMinus().mul(smoothstep(NEAR, NEAR * 0.5, away)).mul(0.26).mul(own.y.lessThan(weather.rain).select(float(1), float(0))));
      }).Else(() => {
        // Counted from the top of the space around the viewer: with every fall the drop comes down somewhere else, or one would see the same rain again and again.
        const turn = own.y.sub(time.mul(FALL / ROOM[1])).sub(eye.y.div(ROOM[1])).toVar(), place = dice(vec2(floor(turn), own.x.mul(977).add(own.z.mul(613))) as unknown as V2).toVar(), y = fract(turn).sub(0.5).mul(ROOM[1]).add(eye.y).toVar(), blow = vec2(...WIND).mul(weather.wind).mul(SLANT).toVar();
        const x = wrapped(place.x.sub(blow.x.mul(y).div(ROOM[0])) as unknown as F, ROOM[0], eye.x as unknown as F).toVar(), z = wrapped(place.y.sub(blow.y.mul(y).div(ROOM[2])) as unknown as F, ROOM[2], eye.z as unknown as F).toVar();
        const at = vec3(x, y, z).toVar(), away = length(at.sub(eye)).toVar(), way = normalize(vec3(blow.x, -1, blow.y)), side = normalize(cross(way, at.sub(eye))), falls = y.greaterThan(stoppedAt(vec2(x, z) as unknown as V2)).select(float(1), float(0));
        out.assign(at.add(side.mul(corner.x).mul(max(away.mul(0.0007), 0.0012))).add(way.mul(corner.y.mul(LONG / 2))));
        strength.assign(falls.mul(smoothstep(1.4, 4, away)).mul(smoothstep(11, 8, away)).mul(0.62).mul(fract(own.x.mul(37)).lessThan(weather.rain).select(float(1), float(0))));
      });
      // What does not count is gathered in one point, and costs no pixels.
      shape.assign(vec4(corner, own.w, strength));
      return mix(vec3(eye), out, strength.greaterThan(0.004).select(float(1), float(0)));
    })() as unknown as V3;
    const r = length(shape.xy), ring = smoothstep(0.55, 0.8, r).mul(smoothstep(1, 0.86, r)), streak = smoothstep(1, 0.1, shape.x.abs()).mul(smoothstep(1, 0.3, shape.y.abs())), alpha = mix(streak, ring, shape.z).mul(shape.w).toVar();
    material.colorNode = (this.light as unknown as V3).mul(mix(float(DROP), float(SPLASH), shape.z)).mul(alpha) as unknown as V3;
    material.opacityNode = alpha as unknown as F;
  }
}
