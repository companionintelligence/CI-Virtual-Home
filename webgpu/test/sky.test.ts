import { describe, expect, it } from 'vitest';
import { Box3, DirectionalLight, Vector3, Vector4 } from 'three/webgpu';
import { arrangeClouds, cloudField, FIELD_SIZE, FIELD_SPAN } from '../src/rendering/tsl/cloudField';
import { kindsFor, SHAPES } from '../src/rendering/tsl/cloudShapes';
import { airLeaves, HeightFog } from '../src/rendering/tsl/heightFogNode';
import { DISC, EDGE, SunShadow } from '../src/rendering/sunShadow';
import { ev100FromLux } from '../src/core/photometry';
import { ATMOSPHERE, luminance, skyIlluminance, sunAt, transmittance } from '../src/scene/atmosphere';
import { Journey } from '../src/scene/journey';
import { LIGHTING_PRESETS, type LightingPreset } from '../src/scene/SkyAndLightingSystem';

const TEXEL = FIELD_SPAN / FIELD_SIZE, wrapped = (d: number): number => d - FIELD_SPAN * Math.round(d / FIELD_SPAN);
const arranged = (cover: number): Float32Array => { const field = cloudField(); arrangeClouds(cover, field); return field.image.data as Float32Array; };
/** Every cloud of a field once. */
function cloudsOf(data: Float32Array): { x: number; z: number; r: number; kind: number }[] {
  const clouds = new Map<string, { x: number; z: number; r: number; kind: number }>();
  for (let k = 0; k < data.length; k += 4) if (data[k + 2]! > 0) clouds.set(`${data[k]},${data[k + 1]}`, { x: data[k]!, z: data[k + 1]!, r: data[k + 2]!, kind: data[k + 3]! });
  return [...clouds.values()];
}

describe('the field of clouds', () => {
  const data = arranged(0.3), clouds = cloudsOf(data);
  it('is the same every time', () => { expect(arranged(0.3)).toEqual(data); });
  it('covers about the share it is asked for', () => {
    for (const cover of [0, 0.15, 0.3]) expect(Math.abs(cloudsOf(arranged(cover)).reduce((sum, { r }) => sum + Math.PI * r * r, 0) / FIELD_SPAN ** 2 - cover)).toBeLessThan(0.02);
  });
  it('holds clouds of every size that keep clear of each other, also where it repeats', () => {
    expect(clouds.length).toBeGreaterThan(100);
    expect(Math.min(...clouds.map(({ r }) => r))).toBeLessThan(200); expect(Math.max(...clouds.map(({ r }) => r))).toBeGreaterThan(1000);
    for (const [i, a] of clouds.entries()) for (const b of clouds.slice(i + 1)) expect(Math.hypot(wrapped(a.x - b.x), wrapped(a.z - b.z))).toBeGreaterThan((a.r + b.r) * 0.98);
    for (const { r, kind } of clouds) { const [first, count] = kindsFor(r); expect(Math.floor(kind)).toBeGreaterThanOrEqual(first); expect(Math.floor(kind)).toBeLessThan(first + count); }
  });
  it('never lets a ray in the open step over a cloud', () => {
    for (let j = 0; j < FIELD_SIZE; j += 23) for (let i = 0; i < FIELD_SIZE; i += 19) {
      const free = -data[(j * FIELD_SIZE + i) * 4 + 2]!, x = (i + 0.5) * TEXEL, z = (j + 0.5) * TEXEL, nearest = Math.min(...clouds.map((c) => Math.hypot(wrapped(c.x - x), wrapped(c.z - z)) - c.r));
      expect(free).toBeLessThanOrEqual(Math.max(nearest, 1));
    }
  });
  it('asks only for shapes there are', () => {
    for (let r = 50; r < 2000; r += 10) { const [first, count] = kindsFor(r); expect(first).toBeGreaterThanOrEqual(0); expect(count).toBeGreaterThan(0); expect(first + count).toBeLessThanOrEqual(SHAPES); }
  });
});

describe('the shadow maps', () => {
  const home = new Box3(new Vector3(-14, -1, -9), new Vector3(12, 8, 11));
  /** Where a place lies in the map of a light: across and up from 0 to 1, and in metres from the plane where the map begins. */
  const placed = ({ shadow }: DirectionalLight, at: Vector3): Vector3 => { const p = new Vector4(at.x, at.y, at.z, 1).applyMatrix4(shadow.matrix); return new Vector3(p.x, p.y, -at.clone().applyMatrix4(shadow.camera.matrixWorldInverse).z); };
  for (const hour of [9, 12.8, 16.9]) it(`hold the home and the land around it at ${hour} h`, () => {
    const light = new DirectionalLight(), shadow = new SunShadow(light, 2048, 5, 2048), { around } = shadow as unknown as { around: DirectionalLight }, toward = new Vector3(...sunAt(hour).direction);
    shadow.fit(home, toward);
    for (const one of [light, around]) {
      one.shadow.updateMatrices(one);
      expect(new Vector3().subVectors(one.position, one.target.position).normalize().dot(toward)).toBeCloseTo(1, 6);
    }
    const inside = (one: DirectionalLight, at: Vector3): void => { const p = placed(one, at); for (const v of [p.x, p.y]) { expect(v).toBeGreaterThan(0); expect(v).toBeLessThan(1); } expect(p.z).toBeGreaterThan(one.shadow.camera.near); expect(p.z).toBeLessThan(one.shadow.camera.far); };
    for (let i = 0; i < 8; i++) inside(light, new Vector3(i & 1 ? home.max.x : home.min.x, i & 2 ? home.max.y : home.min.y, i & 4 ? home.max.z : home.min.z));
    for (let turn = 0; turn < 8; turn++) for (const y of [-12, 0, 20]) inside(around, new Vector3(Math.cos(turn * Math.PI / 4) * 82, y, Math.sin(turn * Math.PI / 4) * 82));
    // The home's own map spends its texels on the home.
    const { left, right, top, bottom } = light.shadow.camera;
    expect(right - left).toBeLessThan(40); expect(top - bottom).toBeLessThan(40);
  });
});

describe('the air before what is far away', () => {
  it('leaves a street as it is, turns a hill three kilometres off blue, and does not hide one at eight', () => {
    expect(Math.min(...airLeaves(60, 1))).toBeGreaterThan(0.99);
    const [near, middle, far] = [1000, 3000, 8000].map((metres) => airLeaves(metres, 1)) as unknown as [number[], number[], number[]];
    for (const [r, g, b] of [near, middle, far] as [number, number, number][]) { expect(r).toBeGreaterThan(g); expect(g).toBeGreaterThan(b); }
    expect(near[1]).toBeGreaterThan(0.9);
    expect(middle[0]! - middle[2]!).toBeGreaterThan(0.15);
    expect(far[1]).toBeGreaterThan(0.45); expect(far[2]).toBeLessThan(0.45);
  });
  it('is thicker in haze', () => {
    airLeaves(3000, 2).forEach((left, i) => { expect(left).toBeLessThan(airLeaves(3000, 1)[i]!); });
    const fog = new HeightFog(), before = fog.air.value.clone();
    fog.setAir(2);
    expect(fog.air.value.x).toBeGreaterThan(before.x); expect(fog.air.value.z / fog.air.value.x).toBeLessThan(before.z / before.x);
  });
});

describe('the edge of a shadow', () => {
  it('passes the reads one after another, whichever way it runs and however soft it is', () => {
    expect(DISC.every(([x, y]) => Math.hypot(x, y) <= 1)).toBe(true);
    for (let turn = 0; turn < 180; turn += 3) {
      const a = turn * Math.PI / 180, across = DISC.map(([x, y]) => (x * Math.cos(a) + y * Math.sin(a)) * EDGE.most).sort((p, q) => p - q);
      // Each read is a texel and a half wide itself. Only the few outermost may lie farther apart: they count little.
      for (let i = 2; i < across.length - 2; i++) expect(across[i]! - across[i - 1]!, `${turn} degrees`).toBeLessThan(2.2);
      expect(Math.abs(across.reduce((sum, v) => sum + v, 0)) / across.length).toBeLessThan(0.25);
    }
  });
});

describe('the way of the sun to another time of day', () => {
  const presets = Object.keys(LIGHTING_PRESETS) as LightingPreset[], ways = presets.flatMap((a) => presets.filter((b) => b !== a).map((b) => [a, b] as const));
  const seen = (a: LightingPreset, b: LightingPreset, step = 1 / 60) => {
    const journey = new Journey(LIGHTING_PRESETS[a].weather, LIGHTING_PRESETS[b].weather), frames = [LIGHTING_PRESETS[a].weather];
    while (!journey.done) frames.push(journey.advance(step));
    return { journey, frames };
  };
  it.each(ways)('from %s to %s goes one way, and ends exactly there', (a, b) => {
    const { journey, frames } = seen(a, b), to = LIGHTING_PRESETS[b].weather, onward = Math.sign(to.hour - LIGHTING_PRESETS[a].weather.hour);
    expect(frames.at(-1)).toEqual(to);
    expect(journey.seconds).toBeGreaterThan(0.9); expect(journey.seconds).toBeLessThanOrEqual(2.4);
    for (let i = 1; i < frames.length; i++) expect((frames[i]!.hour - frames[i - 1]!.hour) * onward).toBeGreaterThanOrEqual(0);
  });
  it('takes its time over dusk: between two pictures of the sky the light never changes by more than a stop and a quarter', () => {
    const light = (hour: number): number => { const sun = sunAt(hour), up = Math.sin(sun.elevation); return ev100FromLux(4 + luminance(skyIlluminance(sun, 1)) + ATMOSPHERE.solarLux * luminance(transmittance(ATMOSPHERE.observer, up, 1)) * Math.max(0, up)); };
    for (const [a, b] of ways) { const { frames } = seen(a, b, 5 / 60); for (let i = 1; i < frames.length; i++) expect(Math.abs(light(frames[i]!.hour) - light(frames[i - 1]!.hour)), `${a} to ${b}, picture ${i}`).toBeLessThan(1.25); }
  });
  it('arrives at the same place whatever the frame rate', () => {
    const half = (step: number): number => { const j = new Journey(LIGHTING_PRESETS['bright-midday'].weather, LIGHTING_PRESETS['blue-hour'].weather); let w = LIGHTING_PRESETS['bright-midday'].weather; for (let t = 0; t < 0.999; t += step) w = j.advance(step); return w.hour; };
    expect(half(1 / 20)).toBeCloseTo(half(1 / 100), 6);
  });
});
