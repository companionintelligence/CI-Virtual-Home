import { InstancedBufferAttribute, InstancedBufferGeometry, BufferAttribute, Color, Mesh, MeshBasicNodeMaterial, Vector3, type Node } from 'three/webgpu';
import { Fn, If, attribute, cameraPosition, cameraWorldMatrix, cos, exp, float, fract, max, mix, mx_noise_float, positionGeometry, sin, smoothstep, time, uniform, varying, vec2, vec3, vec4 } from 'three/tsl';
import { ResourceScope } from '../../core/ResourceScope';
import { DETAIL_LAYER } from '../../rendering/layers';
import { windowFilm } from '../../rendering/toneMapping';
import { airy } from '../../rendering/tsl/airy';
import type { SkyAndLightingSystem } from '../SkyAndLightingSystem';
import type { HomePlan } from '../plan';
import type { Aabb, Vec3 } from '../geometry/MeshBuilder';
import { cooking, gust, heating, weather, WIND } from './weather';
import type { Mark } from './marks';

type F = Node<'float'>; type V2 = Node<'vec2'>; type V3 = Node<'vec3'>; type V4 = Node<'vec4'>;
type Var<T> = T & { assign(v: unknown): void; mulAssign(v: unknown): void };

/** What drifts, in the order the shader knows it by. */
export const DRIFTING = ['steam', 'smoke', 'glow', 'core', 'drop', 'jet', 'moth', 'firefly', 'bird'] as const;
export type Drifting = (typeof DRIFTING)[number];
/** Quads for one source, on tier 1 and on tier 2, and the metres from which it is drawn. */
const EACH: Record<Drifting, readonly [few: number, many: number, reach: number]> = {
  steam: [2, 3, 9], smoke: [14, 22, 130], glow: [1, 1, 12], core: [1, 1, 10], drop: [20, 44, 22], jet: [8, 18, 22], moth: [3, 4, 16], firefly: [5, 9, 24], bird: [4, 6, 400],
};
/** The most quads there are at once, by level. */
export const QUADS = [0, 260, 560] as const;

export interface Source { kind: Drifting; at: Vec3; size: number; high: number }

const kindOf: Record<Mark['kind'], Drifting> = { cup: 'steam', pot: 'steam', kettle: 'steam', smoke: 'smoke', flame: 'glow', core: 'core', spray: 'drop', jet: 'jet' };
/** Metres that steam rises over each. */
const RISE: Partial<Record<Mark['kind'], number>> = { cup: 0.17, pot: 0.46, kettle: 0.22 };
/** Lamps outdoors that moths come to, and patches that fireflies rise from. */
const PORCHES = 6, PATCHES = 14;

/** Metres that a moth keeps from a room, its wall counted in, and those that it flies around its lamp. */
const ASTRAY = 0.75, ROUND = 0.3;

/** Everything in a home that something drifts from: what its pieces said while they were built, and what lives around any home with a garden and lamps. */
export function sourcesOf(plan: HomePlan): Source[] {
  const out: Source[] = (plan.living?.marks ?? []).filter((m) => m.when === 0).map(({ kind, at, size, high }) => ({ kind: kindOf[kind], at, size, high: high ?? RISE[kind] ?? 1 }));
  const outdoors = new Set(plan.rooms.filter((r) => !r.indoor).map((r) => r.id));
  const rooms = plan.rooms.filter((r) => r.indoor).map((r) => r.box);
  for (const { position: [x, y, z] } of plan.luminaires.filter((l) => outdoors.has(l.zone) && l.kind !== 'fire').slice(0, PORCHES)) out.push({ kind: 'moth', at: outOf(rooms, [x, y, z]), size: 0.013, high: ROUND });
  // Fireflies wander nearly two metres from their plant, through walls too, so only plants that far from any room have them, and none on a roof.
  const clear = (x: number, z: number): boolean => rooms.every(({ min, max }) => Math.max(min[0] - x, x - max[0], min[2] - z, z - max[2]) > 1.9);
  const green = plan.plants.filter((p) => p.height < 1.6 && p.height > 0.25 && clear(p.x, p.z)), every = Math.max(1, Math.floor(green.length / PATCHES));
  if (plan.ground.kind !== 'lot' || (plan.ground.context !== 'city' && plan.ground.context !== 'desert')) for (let i = 0; i < green.length; i += every) { const { x, z, y = 0, height } = green[i]!; out.push({ kind: 'firefly', at: [x, y + height * 0.5, z], size: 0.03, high: 1.1 }); }
  const { min, max } = plan.bounds, middle: Vec3 = [(min[0] + max[0]) / 2, max[1] + 14, (min[2] + max[2]) / 2];
  for (const [k, high] of [44, 58, 71].entries()) out.push({ kind: 'bird', at: [middle[0] + (k - 1) * 17, middle[1] + k * 4, middle[2]], size: 0.42, high });
  return out;
}

/** The nearest place to a lamp around which a moth flies through no wall: before the lamp, not about it. */
export function outOf(rooms: readonly Aabb[], at: Vec3): Vec3 {
  let [x, , z] = at;
  // A place beside one room may lie in the next.
  for (let i = 0; i < 3; i++) for (const { min, max } of rooms) {
    if (at[1] > max[1] + 0.25 || at[1] < min[1] - 0.25) continue;
    const ways = [min[0] - x, x - max[0], min[2] - z, z - max[2]], off = Math.max(...ways), side = ways.indexOf(off);
    if (off >= ASTRAY) continue;
    if (side < 2) x += (side ? 1 : -1) * (ASTRAY - off); else z += (side > 2 ? 1 : -1) * (ASTRAY - off);
  }
  return [x, at[1], z];
}

const unit = (n: number): number => { const v = Math.sin(n * 91.7 + 3.1) * 43758.5; return v - Math.floor(v); };

/**
 * Steam, smoke, lights, spray and small wings, all in one draw. Where each of them is follows from the clock in the vertex shader, so nothing is sent while
 * the viewer stays about where they are.
 */
export class Drift {
  private readonly scope = new ResourceScope();
  private readonly geometry = this.scope.own(new InstancedBufferGeometry());
  private readonly material = this.scope.own(new MeshBasicNodeMaterial({ fog: false }));
  readonly mesh = new Mesh(this.geometry, this.material);
  private readonly place: InstancedBufferAttribute;
  private readonly kind: InstancedBufferAttribute;
  private readonly sources: readonly Source[];
  private readonly from = new Vector3(Infinity, 0, 0);
  private readonly freezing: boolean;
  private readonly steam = uniform(0);
  private readonly smoke = uniform(0);
  private readonly night = uniform(0);
  private readonly day = uniform(0);
  /** How high the candles burn. */
  private readonly flame = uniform(1);
  /** A white surface as the picture shows it, in here and outdoors. */
  private readonly white = uniform(new Color());
  private readonly open = uniform(new Color());

  constructor(plan: HomePlan, private readonly level: 1 | 2, gathered: boolean) {
    const { geometry, material, mesh } = this;
    this.sources = sourcesOf(plan); this.freezing = plan.ground.kind === 'lot' && Boolean(plan.ground.winter);
    const field = (name: string): InstancedBufferAttribute => { const own = new InstancedBufferAttribute(new Float32Array(QUADS[level] * 4), 4); geometry.setAttribute(name, own); return own; };
    this.place = field('driftPlace'); this.kind = field('driftKind');
    geometry.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
    geometry.setIndex([0, 1, 2, 0, 2, 3]);
    geometry.instanceCount = 0;
    this.write();
    airy(material, { gathered });
    material.name = 'drift';
    mesh.name = 'drift';
    mesh.layers.set(DETAIL_LAYER);
    mesh.frustumCulled = false;
    mesh.renderOrder = 4;
    mesh.visible = false;
  }

  /** `pictured`: exposure, by which steam in a room is as light as the room. */
  update(viewer: Vector3, lighting: SkyAndLightingSystem, exposure: number, burning: number, shown: boolean): void {
    const { hour, overcast, sunPosition: { elevation }, ambience } = lighting, rain = weather.rain.value as number, dark = Math.min(1, Math.max(0, (0.02 - elevation) / 0.1));
    this.steam.value = cooking(hour);
    this.smoke.value = heating(hour, overcast, this.freezing);
    this.night.value = dark * (1 - rain);
    this.flame.value = burning;
    this.day.value = Math.min(1, Math.max(0, elevation * 9)) * (1 - rain);
    const { balance } = lighting.exposure;
    this.white.value.setRGB(1 / balance[0], 1 / balance[1], 1 / balance[2]).multiplyScalar(0.72 / Math.max(exposure, 1e-4));
    this.open.value.copy(ambience.outdoor).multiplyScalar(0.26 * windowFilm.value);
    this.mesh.visible = shown && this.choose(viewer) > 0;
  }

  dispose(): void { this.scope.dispose(); }

  /** Fills the quads with the sources that count from here, the nearest for their size first. */
  private choose(viewer: Vector3): number {
    const { geometry, place, kind, sources, level } = this;
    if (this.from.distanceToSquared(viewer) < 2) return geometry.instanceCount;
    this.from.copy(viewer);
    const near = sources.map((source, i) => ({ source, i, away: Math.hypot(source.at[0] - viewer.x, source.at[1] - viewer.y, source.at[2] - viewer.z) / EACH[source.kind][2] })).filter(({ away }) => away < 1.15).sort((p, q) => p.away - q.away);
    let count = 0;
    for (const { source: { kind: what, at, size, high }, i } of near) {
      const n = EACH[what][level - 1]!;
      if (count + n > QUADS[level]) continue;
      for (let k = 0; k < n; k++, count++) { place.setXYZW(count, ...at, (k + unit(i * 13 + k) * 0.7) / n); kind.setXYZW(count, DRIFTING.indexOf(what), size, high, unit(i * 7.3 + k * 1.9)); }
    }
    geometry.instanceCount = count;
    place.needsUpdate = kind.needsUpdate = true;
    return count;
  }

  private write(): void {
    const { material, steam, smoke, night, day, open, flame } = this, white = this.white as unknown as V3, t = time as unknown as F;
    const own = attribute<'vec4'>('driftPlace', 'vec4'), what = attribute<'vec4'>('driftKind', 'vec4'), at = own.xyz as unknown as V3, seed = own.w as unknown as F, kind = what.x as unknown as F, size = what.y as unknown as F, high = what.z as unknown as F, dice = what.w as unknown as F;
    const corner = positionGeometry.xy as unknown as V2, is = (name: Drifting) => kind.equal(DRIFTING.indexOf(name));
    const ink = varying(vec4(0), 'driftInk') as unknown as Var<V4>, shape = varying(vec4(0), 'driftShape') as unknown as Var<V4>;
    material.positionNode = Fn(() => {
      const middle = at.toVar() as unknown as Var<V3>, half = vec2(0).toVar() as unknown as Var<V2>, up = vec3(0, 1, 0).toVar() as unknown as Var<V3>, facing = float(0).toVar() as unknown as Var<F>;
      const away = cameraPosition.sub(at).length().toVar(), phase = dice.mul(6.283).toVar(), turn = (rate: number): F => fract(t.mul(rate).add(seed)) as unknown as F, seen = (reach: number): F => smoothstep(reach, reach * 0.8, away) as unknown as F;
      shape.assign(vec4(corner, kind, seed));
      ink.assign(vec4(0));
      If(is('steam'), () => {
        // One ribbon that stands over the cup and turns to the viewer; its wisps are in the picture.
        middle.assign(at.add(vec3(seed.sub(0.5).mul(size).mul(0.5), high.mul(0.5), dice.sub(0.5).mul(size).mul(0.5))));
        half.assign(vec2(size.mul(0.62).add(high.mul(0.1)), high.mul(0.5)));
        // A lamp over the stove lights it more than the tiles behind.
        ink.assign(vec4(white.mul(night.mul(0.35).add(1)), seen(EACH.steam[2]).mul(steam).mul(smoothstep(0.08, 0.2, size).mul(0.2).add(0.58)).mul(night.mul(-0.2).add(1))));
        shape.w.assign(seed.mul(17).add(dice.mul(5)));
      }).ElseIf(is('smoke'), () => {
        const age = turn(0.055).toVar(), blown = gust(at).mul(weather.wind).mul(0.5).add(0.75), far = age.mul(age.mul(0.6).add(0.4)).mul(9);
        middle.assign(at.add(vec3(far.mul(blown).mul(WIND[0]), age.sqrt().mul(3.4), far.mul(blown).mul(WIND[1]))).add(vec3(sin(age.mul(9).add(phase)), sin(age.mul(7).add(phase.mul(2))).mul(0.6), cos(age.mul(8).add(phase))).mul(age.mul(0.42))));
        half.assign(vec2(size.mul(1.3).add(age.pow(0.7).mul(1.7))));
        ink.assign(vec4((open as unknown as V3).mul(mix(vec3(1.15), vec3(0.85, 0.68, 0.55), vec3(night))), seen(EACH.smoke[2]).mul(smooth(age, 0, 0.04)).mul(age.oneMinus().pow(1.6)).mul(smoke).mul(0.8)));
      }).ElseIf(is('glow'), () => {
        const breath = sin(t.mul(2.3).add(phase)).mul(0.07).add(sin(t.mul(5.1).add(phase.mul(2))).mul(0.05)).add(0.88);
        half.assign(vec2(size.mul(4.2)));
        ink.assign(vec4(vec3(1, 0.5, 0.17).mul(white).mul(0.55).mul(breath).mul(flame).mul(seen(EACH.glow[2])), 0));
      }).ElseIf(is('core'), () => {
        // In and out in six seconds, as somebody asleep.
        half.assign(vec2(size.mul(2.6)));
        ink.assign(vec4(vec3(0.42, 0.95, 0.72).mul(white).mul(sin(t.mul(1.047)).mul(0.5).add(0.5).pow(1.5).mul(0.5).add(0.12)).mul(seen(EACH.core[2])), 0));
      }).ElseIf(is('drop'), () => {
        // Each falls on a path of its own, from the rim to the water; some leap up again as spray, and others open a ring where they land.
        const age = turn(1.05).toVar(), a = dice.mul(6.283).add(seed.mul(51)), sort = fract(dice.mul(17)), leaps = sort.greaterThan(0.7), rings = sort.lessThan(0.3), hop = age.mul(age.oneMinus()).mul(0.24);
        const out = leaps.select(size.add(age.mul(0.05)), rings.select(size.add(sort.sub(0.15).mul(0.2)), size.mul(age.mul(0.24).add(0.76)))), y = leaps.select(hop, rings.select(float(0.004), high.mul(age.mul(age).oneMinus())));
        middle.assign(at.add(vec3(sin(a).mul(out), y, cos(a).mul(out))));
        half.assign(rings.select(vec2(age.sqrt().mul(0.05).add(0.006)), vec2(0.0032, leaps.select(float(0.004), age.mul(0.016).add(0.005))).mul(max(away.mul(0.3), 1))));
        ink.assign(vec4(open.mul(1.6), 1).mul(seen(EACH.drop[2])).mul(rings.select(age.oneMinus().mul(0.34), float(0.62))));
        shape.w.assign(rings.select(float(1), float(0)));
      }).ElseIf(is('jet'), () => {
        // Up as it was thrown, slower and wider toward the top, and down beside its way. Drawn as long as it is quick, so that the foot is a rope of water and the head breaks into drops.
        const age = turn(1.9).toVar(), a = dice.mul(40), quick = age.mul(2).oneMinus().abs();
        middle.assign(at.add(vec3(sin(a).mul(size.mul(age.mul(age).mul(2.6).add(0.1))), high.mul(age.mul(age.oneMinus()).mul(3.9)).mul(dice.mul(0.2).add(0.88)), cos(a).mul(size.mul(age.mul(age).mul(2.6).add(0.1))))));
        half.assign(vec2(size.mul(0.24), quick.mul(high).mul(0.16).add(0.006)).mul(max(away.mul(0.25), 1)));
        ink.assign(vec4(open.mul(1.6), 1).mul(seen(EACH.jet[2])).mul(0.6));
      }).ElseIf(is('moth'), () => {
        const r = sin(t.mul(0.9).add(phase)).mul(0.1).add(high), w = t.mul(dice.mul(0.9).add(1.6)).add(phase), wings = sin(t.mul(8).add(phase)).abs().mul(0.5).add(0.5);
        middle.assign(at.add(vec3(sin(w).mul(r), sin(w.mul(1.7).add(phase)).mul(0.14).sub(0.04), cos(w.mul(1.13)).mul(r))));
        half.assign(vec2(size.mul(wings), size.mul(0.8)));
        ink.assign(vec4(vec3(1, 0.82, 0.55).mul(white).mul(0.45), 0.85).mul(seen(EACH.moth[2])).mul(night));
      }).ElseIf(is('firefly'), () => {
        const slow = t.mul(0.21).add(phase), a = seed.mul(40), pulse = sin(t.mul(dice.mul(0.7).add(0.9)).add(phase.mul(3))).mul(0.5).add(0.5).pow(5);
        middle.assign(at.add(vec3(sin(slow.add(a)).add(sin(a.mul(3))).mul(0.9), sin(slow.mul(1.7)).mul(0.5).add(0.5).mul(high), cos(slow.mul(0.8).add(a.mul(2))).add(cos(a.mul(5))).mul(0.9))));
        half.assign(vec2(size.mul(max(away.mul(0.14), 1))));
        // Its opacity marks it as fresh, or it would be gathered into a streak.
        ink.assign(vec4(vec3(0.75, 1, 0.24).mul(white).mul(1.4), 0.9).mul(pulse).mul(seen(EACH.firefly[2])).mul(night));
      }).Else(() => {
        // A few together on a wide round over the neighbourhood, each round of another width.
        const w = t.mul(high.reciprocal().mul(4.6)).add(dice.mul(0.3)).add(high.mul(0.155)), r = high.mul(dice.sub(0.5).mul(0.3).add(1)), glides = sin(t.mul(0.5).add(phase)).greaterThan(0.2);
        middle.assign(at.add(vec3(sin(w).mul(r).add(sin(w.mul(0.31)).mul(20)), sin(t.mul(0.4).add(phase)).mul(1.4).add(seed.mul(5)), cos(w).mul(r))));
        half.assign(vec2(size, size.mul(0.6)));
        shape.w.assign(glides.select(float(0.35), sin(t.mul(9).add(phase))));
        ink.assign(vec4(open.mul(0.16), 1).mul(day).mul(seen(EACH.bird[2])).mul(0.9));
      });
      facing.assign(is('steam').or(is('drop')).or(is('jet')).select(float(1), float(0)));
      // A ring lies on the water.
      const lies = is('drop').and(shape.w.greaterThan(0.5)), side = lies.select(vec3(1, 0, 0), cameraWorldMatrix.mul(vec4(1, 0, 0, 0)).xyz) as unknown as V3, over = lies.select(vec3(0, 0, -1), mix(cameraWorldMatrix.mul(vec4(0, 1, 0, 0)).xyz, up, facing)) as unknown as V3;
      return middle.add(side.mul(corner.x.mul(half.x))).add(over.mul(corner.y.mul(half.y)));
    })() as unknown as V3;

    const uv = shape.xy as unknown as V2, sort = shape.z.add(0.5).floor().toVar() as unknown as F, on = (name: Drifting) => sort.equal(DRIFTING.indexOf(name));
    const cover = Fn(() => {
      const r2 = uv.dot(uv).toVar(), out = exp(r2.mul(-5)).sub(0.0067).max(0).toVar() as unknown as Var<F>;
      If(on('steam'), () => {
        const v = uv.y.mul(0.5).add(0.5).toVar(), rise = t.mul(0.16), wander = mx_noise_float(vec3(shape.w, v.mul(1.7).sub(rise.mul(1.6)), t.mul(0.09))).mul(v).mul(0.75), x = uv.x.sub(wander).toVar();
        const wisps = mx_noise_float(vec3(x.mul(3.1).add(shape.w), v.mul(2.2).sub(rise.mul(4)), t.mul(0.16).add(shape.w))).mul(0.9).add(0.42).clamp(0, 1), wide = v.mul(0.5).add(0.3);
        out.assign(smoothstep(1, 0, x.abs().div(wide)).mul(wisps).mul(smoothstep(0, 0.09, v)).mul(v.oneMinus().pow(1.3)).mul(smoothstep(1, 0.86, uv.x.abs())));
      }).ElseIf(on('smoke'), () => {
        const rough = mx_noise_float(vec3(uv.mul(1.3).add(shape.w.mul(29)), t.mul(0.12).add(shape.w.mul(7))));
        out.assign(smoothstep(1, 0.05, r2.sqrt().add(rough.mul(0.42))).mul(smoothstep(1, 0.7, r2)));
      }).ElseIf(on('glow').or(on('core')).or(on('firefly')), () => {
        out.assign(out.mul(0.35).add(exp(r2.mul(-36)).mul(on('firefly').select(float(0.9), float(0)))));
      }).ElseIf(on('drop').or(on('jet')).or(on('moth')), () => {
        out.assign(on('drop').and(shape.w.greaterThan(0.5)).select(smoothstep(0.5, 0.8, r2).mul(smoothstep(1, 0.85, r2)), smoothstep(1, 0.35, r2)));
      }).ElseIf(on('bird'), () => {
        // Two wings bent at the wrist, and a body between them.
        const x = uv.x.abs().toVar(), line = x.sub(0.42).max(0).mul(-0.55).add(x.min(0.42)).mul(shape.w).mul(0.9), thick = mix(float(0.24), float(0.05), x);
        out.assign(smoothstep(thick, thick.mul(0.45), uv.y.sub(line).abs()).mul(smoothstep(1, 0.93, x)));
      });
      return out;
    })() as unknown as F;
    const drawn = ink.mul(vec4(vec3(sort.lessThan(2).select(ink.w as unknown as F, float(1))), 1)).mul(cover) as unknown as V4;
    material.colorNode = drawn.rgb as unknown as V3;
    material.opacityNode = drawn.a as unknown as F;
  }
}

const smooth = (x: F, a: number, b: number): F => smoothstep(a, b, x) as unknown as F;
