import { Color, Vector3, type CubeTexture, type Node } from 'three/webgpu';
import { Fn, If, Loop, abs, cubeTexture, exp, float, floor, fwidth, hash, int, max, min, mix, mx_noise_float, normalize, pow, smoothstep, sqrt, uniform, vec3 } from 'three/tsl';
import { LIGHT_SCALE, nits } from '../../core/photometry';
import { ATMOSPHERE as A } from '../../scene/atmosphere';

type F = Node<'float'>;
type V3 = Node<'vec3'>;

export class SkyUniforms {
  readonly sunDirection = uniform(new Vector3(0, 1, 0));
  /** Aerosol density; 1 is a clear day. */
  readonly haze = uniform(1);
  /** See multiScatter() in atmosphere.ts. */
  readonly multiScatter = uniform(new Color(0.5, 0.75, 1));
  /** 0 = clear, 1 = an even overcast deck. */
  readonly overcast = uniform(0);
  /** Zenith luminance of the overcast deck, in scene units. */
  readonly overcastLuminance = uniform(new Color());
  /** Light leaving the ground and sea below the horizon, in scene units. */
  readonly groundLuminance = uniform(new Color());
  /** Light scattered into the Earth's shadow after sunset, which single scattering leaves black. */
  readonly twilight = uniform(new Color());
  /** After sunset, one over the luminance that the glow over the horizon nears and never passes, in scene units; 0 by day. See `glareOf` in SkyAndLightingSystem.ts. */
  readonly glare = uniform(0);
  /** Luminance of the sun's disc after the atmosphere, in scene units, capped to stay inside half floats. */
  readonly sunLuminance = uniform(new Color());
  /** Stars and moon: 0 by day and under cloud, 1 in a dark clear night. */
  readonly night = uniform(0);
  readonly moonDirection = uniform(new Vector3(0.4, 0.5, -0.76));
  /** Toward whichever of the two lights the scene and casts its shadows. */
  readonly lightDirection = uniform(new Vector3(0, 1, 0));
}

/** Luminance of a moonlit zenith, in nits. Several times the real thing, as a long exposure would show it. */
export const NIGHT_SKY = [0.010, 0.019, 0.042] as const;

const density = (h: F): V3 => vec3(exp(h.div(-A.rayleighScale)), exp(h.div(-A.mieScale)), max(0, abs(h.sub(A.ozoneCenter)).div(A.ozoneWidth).oneMinus()));
const extinction = (depth: V3, haze: F): V3 => exp(vec3(...A.rayleigh).mul(depth.x).add(haze.mul(A.mieExtinction).mul(depth.y)).add(vec3(...A.ozone).mul(depth.z)).negate());
const toSpace = (r: F, mu: F): F => {
  const top = A.planetRadius + A.height, b = r.mul(mu);
  return b.negate().add(sqrt(max(0, b.mul(b).add(float(top).sub(r).mul(r.add(top))))));
};

/** Clear-sky radiance by single scattering with an ozone layer, which is what keeps twilight blue. Twin of skyLuminance(). */
const clearSky = Fn(([direction, sun, haze, many]: [V3, V3, F, V3]) => {
  const R = A.planetRadius, r = float(R + A.observer), mu = max(direction.y, 0).toVar(), length = toSpace(r, mu).toVar();
  const cos = direction.dot(sun).toVar(), g = A.mieG, even = many.div(4 * Math.PI).toVar();
  const pr = cos.mul(cos).add(1).mul(3 / (16 * Math.PI)), pm = float((1 - g * g) / (4 * Math.PI)).div(pow(max(float(1 + g * g).sub(cos.mul(2 * g)), 1e-4), 1.5));
  const depth = vec3(0).toVar(), sum = vec3(0).toVar(), last = float(0).toVar();
  Loop(A.viewSteps, ({ i }: { i: Node<'int'> }) => {
    const k = float(i).add(1).div(A.viewSteps), next = length.mul(k).mul(k).toVar(), t = last.add(next).mul(0.5).toVar(), dt = next.sub(last).toVar();
    last.assign(next);
    const radius = sqrt(r.mul(r).add(r.mul(mu).mul(t).mul(2)).add(t.mul(t))).toVar(), h = max(radius.sub(R), 0).toVar(), here = density(h).toVar();
    depth.addAssign(here.mul(dt));
    const sunMu = r.mul(sun.y).add(t.mul(cos)).div(radius).toVar(), b = radius.mul(sunMu).toVar();
    const blocked = sunMu.lessThan(0).and(b.mul(b).greaterThanEqual(h.mul(h.add(2 * R))));
    If(blocked.not(), () => {
      const step = toSpace(radius, sunMu).div(A.lightSteps).toVar(), light = vec3(0).toVar();
      Loop(A.lightSteps, ({ i: inner }: { i: Node<'int'> }) => {
        const s = float(inner).add(0.5).mul(step);
        light.addAssign(density(max(sqrt(radius.mul(radius).add(b.mul(s).mul(2)).add(s.mul(s))).sub(R), 0)).mul(step));
      });
      const scatter = vec3(...A.rayleigh).mul(here.x).mul(even.add(pr)).add(haze.mul(A.mieScattering).mul(here.y).mul(even.add(pm)));
      sum.addAssign(extinction(depth.add(light) as unknown as V3, haze).mul(scatter).mul(dt));
    });
  });
  return mix(sum, vec3(sum.dot(vec3(0.2126, 0.7152, 0.0722))), A.impurity).mul(A.solarLux * LIGHT_SCALE);
});

/** Everything in the sky except the sun's disc. Expensive: evaluated once into a cubemap whenever the sun or weather changes. */
export const atmosphereNode = (direction: V3, sky: SkyUniforms): V3 => Fn(() => {
  const dir = normalize(direction).toVar(), up = vec3(dir.x, max(dir.y, 0.0), dir.z).normalize();
  const direct = clearSky(up as unknown as V3, sky.sunDirection as unknown as V3, sky.haze as unknown as F, sky.multiScatter as unknown as V3);
  const open = vec3(direct).mul(direct).add(sky.twilight.rgb.mul(sky.twilight.rgb)).sqrt().toVar(), clear = open.div(open.dot(vec3(0.2126, 0.7152, 0.0722)).mul(sky.glare).add(1));
  // CIE standard overcast sky: the horizon is a third as bright as the zenith.
  const deck = sky.overcastLuminance.mul(max(dir.y, 0).mul(2).add(1).div(3));
  // Brighter toward the horizon, where the line of sight crosses more air.
  const moonlit = vec3(...NIGHT_SKY).mul(LIGHT_SCALE).mul(pow(max(dir.y, 0).oneMinus(), 4).mul(1.5).add(1)).mul(sky.night.mul(0.92).add(0.08));
  const above = mix(clear.add(moonlit), deck, sky.overcast);
  return mix(sky.groundLuminance, above, smoothstep(-0.025, 0.001, dir.y));
})() as unknown as V3;

/** Cells across the unit sphere, each with room for one star. */
const STAR_CELLS = 110;
const MOON_RADIUS = 0.0062;

/** Stars and a gibbous moon. A star is never narrower than a pixel and dims to match, so the field does not twinkle as the view turns. */
export const nightNode = (direction: V3, base: V3, sky: SkyUniforms): V3 => Fn(() => {
  const dir = normalize(direction).toVar(), color = vec3(base).toVar(), pixel = max(fwidth(dir).length(), 2e-4).toVar();
  If(sky.night.greaterThan(0.002).and(dir.y.greaterThan(0.01)), () => {
    const cell = floor(dir.mul(STAR_CELLS)).toVar(), id = int(cell.x).add(128).add(int(cell.y).add(128).mul(256)).add(int(cell.z).add(128).mul(65536)).toVar();
    const place = normalize(cell.add(vec3(hash(id.add(7)), hash(id.add(101)), hash(id.add(977)))).div(STAR_CELLS)), size = hash(id.add(3301)), radius = max(pixel.mul(0.75), 4e-4).toVar();
    const disc = smoothstep(radius, radius.mul(0.3), dir.sub(place).length()).mul(hash(id).lessThan(0.13).select(float(1), float(0)));
    const tint = mix(vec3(1, 0.82, 0.66), vec3(0.72, 0.84, 1), hash(id.add(5501)));
    color.addAssign(tint.mul(disc).mul(pow(size, 7).mul(9).add(0.35)).mul(float(4e-4).div(radius).clamp(0.15, 1)).mul(nits(2.4)).mul(smoothstep(0.02, 0.35, dir.y)).mul(sky.night));
    const moon = sky.moonDirection, off = dir.sub(moon).toVar(), away = off.length().div(MOON_RADIUS).toVar(), edge = pixel.div(MOON_RADIUS);
    If(away.lessThan(14), () => {
      const right = normalize(moon.cross(vec3(0, 1, 0))).toVar(), up = right.cross(moon), x = off.dot(right).div(MOON_RADIUS).toVar(), y = off.dot(up).div(MOON_RADIUS).toVar(), z = sqrt(max(0, float(1).sub(x.mul(x)).sub(y.mul(y))));
      const lit = max(vec3(x, y, z).dot(normalize(vec3(-0.55, 0.25, 0.8))), 0), maria = smoothstep(-0.1, 0.35, mx_noise_float(vec3(x.mul(1.7), y.mul(1.7), 3.3))).mul(0.4).oneMinus();
      color.addAssign(vec3(1, 0.96, 0.88).mul(smoothstep(edge.add(1), float(1).sub(edge), away).mul(lit).mul(maria).mul(nits(60)).add(exp(away.mul(-0.32)).mul(nits(0.9)))).mul(sky.night));
    });
  });
  return color;
})() as unknown as V3;

/** The dome the camera sees: the clear sky with its stars and a sun disc too sharp for any cubemap, and the clouds in front of them. */
export const skyDomeNode = (direction: V3, clear: CubeTexture, sky: SkyUniforms, clouds: (direction: V3) => Node<'vec4'>): V3 => Fn(() => {
  const dir = normalize(direction).toVar() as unknown as V3, behind = nightNode(dir, cubeTexture(clear, dir).rgb as unknown as V3, sky), cloud = clouds(dir).toVar();
  // The real disc is 0.27 degrees in radius; the soft skirt is the glare a lens adds.
  const angle = dir.dot(sky.sunDirection).clamp(-1, 1).oneMinus().mul(2).sqrt();
  const disc = smoothstep(0.0062, 0.0046, angle).add(exp(angle.mul(-55)).mul(0.012)).mul(smoothstep(-0.004, 0.004, dir.y));
  return min(behind.add(sky.sunLuminance.mul(disc)).mul(cloud.a).add(cloud.rgb), vec3(30_000));
})() as unknown as V3;
