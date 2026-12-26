import {
  BackSide, Box3, Color, CubeCamera, CubeRenderTarget, DirectionalLight, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshBasicNodeMaterial, PMREMGenerator, Scene, SphereGeometry, Vector3,
  type CubeTexture, type Node, type RenderTarget, type Texture, type WebGPURenderer,
} from 'three/webgpu';
import { cubeTexture, positionLocal, uniform } from 'three/tsl';
import type { ExposureController } from '../core/ExposureController';
import { lux, LIGHT_SCALE } from '../core/photometry';
import { ResourceScope, type Disposable } from '../core/ResourceScope';
import { OPEN_SHADE } from '../core/shade';
import { SunShadow } from '../rendering/sunShadow';
import type { HeightFog } from '../rendering/tsl/heightFogNode';
import { CloudMap, type CloudLight } from '../rendering/tsl/cloudMap';
import { atmosphereNode, NIGHT_SKY, SkyUniforms, skyDomeNode } from '../rendering/tsl/skyNode';
import { nightEyes, openShade, roomDepth, whiteBalance, windowFilm, windowLight, windowWhite } from '../rendering/toneMapping';
import { Journey } from './journey';
import { ATMOSPHERE, kelvinToLinear, luminance, multiScatter, skyIlluminance, skyLuminance, sunAt, transmittance, type Rgb, type SunPosition } from './atmosphere';

/** Beyond the farthest hill, and within the reach of the cameras that capture a room's probe. */
const DOME_RADIUS = 2900;

export type LightingPreset = 'overcast-morning' | 'bright-midday' | 'golden-hour' | 'blue-hour' | 'rainy-afternoon';

export interface Weather { /** Local solar time. */ hour: number; overcast: number; /** Share of the sky under cumulus. */ cloudCover: number; /** And under thin ice cloud. */ cirrus: number; haze: number; /** 0 to 1. */ rain?: number; /** Exposure compensation in stops. */ compensation: number }

export const LIGHTING_PRESETS: Record<LightingPreset, { label: string; weather: Weather }> = {
  'overcast-morning': { label: 'Overcast Morning', weather: { hour: 9, overcast: 0.96, cloudCover: 0, cirrus: 0, haze: 1.8, compensation: 1.05 } },
  'bright-midday': { label: 'Bright Midday', weather: { hour: 12.8, overcast: 0, cloudCover: 0.3, cirrus: 0.25, haze: 1, compensation: 1.2 } },
  'golden-hour': { label: 'Golden Hour', weather: { hour: 16.9, overcast: 0, cloudCover: 0.3, cirrus: 0.55, haze: 1.3, compensation: 0 } },
  'blue-hour': { label: 'Blue Hour Twilight', weather: { hour: 17.88, overcast: 0, cloudCover: 0.3, cirrus: 0.4, haze: 0.7, compensation: -1.2 } },
  'rainy-afternoon': { label: 'Rainy Afternoon', weather: { hour: 14.6, overcast: 1, cloudCover: 0, cirrus: 0, haze: 3.4, rain: 0.85, compensation: 0.7 } },
};

export interface LightingQuality { shadowMapSize: number; skySize: number; clouds: boolean; /** Edges of shade as soft as what casts them is far away. */ sunEdges?: boolean }

/** The light of the open sky in lux and linear color, for whatever is baked from it. */
export interface Daylight {
  /** What an open level surface receives from all but the sun's own rays and the moon's. */ sky: Rgb; /** The share of it that comes from clear sky, not from a deck of cloud. */ clear?: number;
  /** Across the sun's rays; none once the moon gives the light. */ sun: Rgb;
  /** Local solar time. */ hour: number;
  /** The level of the lamps, 0 to 1. */ lamps: number;
}

/** Share of the light on open ground that reaches a room through its glazing. */
const DAYLIGHT_FACTOR = 0.09;
const LAMP_LUX = 130;
/** What a full moon lays on the ground, a few times the real quarter lux: a long exposure's night rather than the eye's. */
const MOON_LUX = 1.1;
const MOON_TINT: Rgb = [0.66, 0.8, 1];
/** How much of each color haze takes, and the colors of clouds after sunset: toward the glow, and the rest. */
const DUST: Rgb = [0.6, 0.95, 1.5], AFTERGLOW: Rgb = [1.9, 0.82, 0.62], LILAC: Rgb = [1.05, 0.95, 1.35];
/** Share of the light of a clear sky that a full cover of cumulus would hide, and shares of the light on it and on the ice clouds that would reach the ground instead. */
const HIDDEN = 0.6, SENT_LOW = 0.206, SENT_HIGH = 0.032;
/** While the sun moves, the sky is drawn and the light of the rooms is mixed again at most this often, less so on phones and headsets; reflections wait until it rests. */
const REDRAW_SECONDS = { fine: 0.08, plain: 0.12 };
const SETTLE_SECONDS = 0.45;

/**
 * How many times as bright as white paper on the ground the glow over the horizon gets once the sun is down. With light that is scattered once only, the sky there fades far too slowly:
 * with the sun eight degrees down it would be fifty times as bright, burn out in every picture, and light the clouds as if it were noon.
 */
const GLOW = 3.5;
/** One over that luminance in nits, for so many lux on the ground; none by day. */
const glareOf = (dark: number, groundLux: number): number => dark * Math.PI / (GLOW * Math.max(groundLux, 1e-3));

const setColor = (target: Color, c: Rgb, scale: number): void => { target.setRGB(c[0] * scale, c[1] * scale, c[2] * scale); };
const smoothstep = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** High in the sky, a third of a turn from where the sun went down. */
function moonAt({ direction: [x, , z] }: SunPosition): Rgb {
  const flat = Math.hypot(x, z) || 1, east = (x * -0.5 - z * 0.87) / flat, south = (z * -0.5 + x * 0.87) / flat, up = 0.62, level = Math.sqrt(1 - up * up);
  return [east * level, up, south * level];
}

/** One sun position drives the dome, the sun light, the filtered environment, the fog, the exposure meter and the lamps. */
export class SkyAndLightingSystem implements Disposable {
  readonly sky = new SkyUniforms();
  readonly sun = new DirectionalLight();
  /** 0 by day, 1 after dark: the level of every 2700 K lamp and pool light. */
  readonly lampLevel = uniform(0);
  /** Illuminance and color of the light in a typical room and on open ground, in scene units. */
  readonly ambience = { indoor: new Color(), outdoor: new Color() };
  /** Rooms lie open to a viewer outside, whose eyes are then set for their lamps and not for the dark around them. */
  opened = false;
  /** Counts every change of the light. */
  revision = 0;
  /** Counts the changes of all light but the sun's own. While the sun moves, they come less often than its shadows do. */
  skies = 0;
  private readonly scope = new ResourceScope();
  private readonly clearScene = new Scene();
  private readonly cloudyScene = new Scene();
  private readonly clear: CubeRenderTarget;
  private readonly target: CubeRenderTarget;
  private readonly clearCamera: CubeCamera;
  private readonly camera: CubeCamera;
  private readonly clouds: CloudMap;
  private readonly generator: PMREMGenerator;
  private readonly listeners = new Set<() => void>();
  private readonly shadowBounds = new Box3(new Vector3(-20, -2, -20), new Vector3(20, 10, 20));
  private readonly shadow: SunShadow;
  private readonly dome: Mesh;
  private readonly pace: number;
  private filtered: RenderTarget | null = null;
  private weather: Weather;
  private journey: Journey | null = null;
  /** The stops by which this hour is shown brighter. */
  private brighter = 0;
  /** 1 once the sun is well down. */
  private dark = 0;
  private light: Daylight = { sky: [0, 0, 0], sun: [0, 0, 0], hour: 0, lamps: 0 };
  private dirty = true;
  /** The light has changed since the sky was last drawn. */
  private stale = true;
  private sinceDrawn = Infinity;
  private untilSettled: number | null = null;

  constructor(private readonly renderer: WebGPURenderer, private readonly scene: Scene, readonly fog: HeightFog, readonly exposure: ExposureController, quality: LightingQuality, initial: LightingPreset) {
    this.weather = { ...LIGHTING_PRESETS[initial].weather };
    this.pace = quality.clouds ? REDRAW_SECONDS.fine : REDRAW_SECONDS.plain;
    this.clear = this.scope.own(new CubeRenderTarget(quality.skySize, { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, generateMipmaps: false }));
    this.target = this.scope.own(new CubeRenderTarget(quality.skySize, { type: HalfFloatType, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, generateMipmaps: true }));
    this.clearCamera = new CubeCamera(0.1, 10, this.clear);
    this.camera = new CubeCamera(0.1, 10, this.target);
    this.clouds = this.scope.own(new CloudMap(renderer, this.clear.texture as CubeTexture, quality.clouds));
    this.generator = this.scope.own(new PMREMGenerator(renderer));

    const direction = positionLocal as unknown as Node<'vec3'>;
    const ball = this.scope.own(new SphereGeometry(1, 48, 32)), inner = (color: Node<'vec3'>): Mesh => {
      const material = this.scope.own(new MeshBasicNodeMaterial({ side: BackSide, depthWrite: false, fog: false }));
      material.colorNode = color;
      return new Mesh(ball, material);
    };
    this.clearScene.add(inner(atmosphereNode(direction, this.sky)));
    const cloud = this.clouds.over(direction.normalize() as unknown as Node<'vec3'>);
    this.cloudyScene.add(inner((cubeTexture(this.clear.texture as CubeTexture, direction) as unknown as { rgb: Node<'vec3'> }).rgb.mul((cloud as unknown as { a: Node<'float'> }).a).add((cloud as unknown as { rgb: Node<'vec3'> }).rgb) as unknown as Node<'vec3'>));

    const domeMaterial = this.scope.own(new MeshBasicNodeMaterial({ side: BackSide, depthWrite: false, fog: false }));
    domeMaterial.colorNode = skyDomeNode(direction, this.clear.texture as CubeTexture, this.sky, (at) => this.clouds.over(at)).mul(windowLight);
    this.dome = new Mesh(this.scope.own(new SphereGeometry(DOME_RADIUS, 64, 40)), domeMaterial);
    this.dome.name = 'sky-dome';
    this.dome.frustumCulled = false;
    // Last of all that is solid, so that it is worked out only where nothing stands before it.
    this.dome.renderOrder = 1000;

    this.shadow = new SunShadow(this.sun, quality.shadowMapSize, quality.sunEdges ? 'sun' : quality.clouds ? 5 : 3, quality.clouds ? 2048 : 1024);
    scene.add(this.dome, this.sun, this.sun.target);
    this.scope.defer(() => { scene.remove(this.dome, this.sun, this.sun.target); this.sun.dispose(); windowFilm.value = 1; windowWhite.value.setRGB(1, 1, 1); openShade.value.set(1, 0); roomDepth.value = 0; nightEyes.value = 0; });
    this.refresh(true);
  }

  get environment(): Texture {
    if (!this.filtered) throw new Error('The sky has not been filtered yet');
    return this.filtered.texture;
  }
  /** The sky as a sharp cubemap, clouds and disc left out. The texture object never changes. */
  get skyCube(): CubeTexture { return this.target.texture as CubeTexture; }
  get hour(): number { return this.weather.hour; }
  /** 1 under a closed cover of cloud. */
  get overcast(): number { return this.weather.overcast; }
  /** 0 to 1. */
  get rain(): number { return this.weather.rain ?? 0; }
  /** Stops that the look of this weather is brighter by outdoors than a camera would make it. */
  get compensation(): number { return this.weather.compensation; }
  /** Changes together with `revision`. */
  get daylight(): Daylight { return this.light; }
  get sunPosition(): SunPosition { return sunAt(this.weather.hour); }
  /** Objects to leave out of AR passthrough, where the real room is the sky. */
  get skyObject(): Mesh { return this.dome; }

  /** The sun is on its way to another time of day. */
  get traveling(): boolean { return this.journey !== null; }
  /** The sun has arrived, and everyone who waits for its light has been told. */
  get resting(): boolean { return !this.journey && this.untilSettled === null && !this.stale; }

  /** The hour and its sky, for whoever changes them and wants them back. */
  get now(): Weather { return { ...this.weather }; }

  applyPreset(name: LightingPreset): void { this.apply(LIGHTING_PRESETS[name].weather); }
  /** An hour with a sky of its own, at once. */
  apply(weather: Weather): void {
    this.journey = null;
    this.weather = { ...weather };
    this.refresh();
    this.exposure.settle();
    this.notify();
  }

  /** Lets the sun travel there and the weather change on the way, where `applyPreset` has both there at once. */
  travelTo(to: LightingPreset | Weather): void { this.journey = new Journey(this.weather, typeof to === 'string' ? LIGHTING_PRESETS[to].weather : to); }

  /** Moves the sun only and keeps the weather. Safe to call on every slider event. */
  setHour(hour: number): void {
    this.journey = null;
    const { elevation } = sunAt(hour);
    // The higher the sun, the brighter a clear day is shown; dusk stays dark.
    this.weather = { ...this.weather, hour, compensation: 1.2 * smoothstep(0.22, 0.6, elevation) - 1.2 * smoothstep(0.06, -0.08, elevation) };
    this.move();
  }

  /** Fits the sharp shadows to what the home occupies. */
  setShadowBounds(bounds: Box3): void {
    this.shadowBounds.copy(bounds);
    this.shadow.fit(this.shadowBounds, this.sky.lightDirection.value);
  }

  /** Draws the home's shadows again with the next frame, with `land` those around it too: call when a caster moved. */
  invalidateShadow(land = false): void { this.shadow.redraw(land); }
  /** The same where only somebody has moved who is on the `MOVING_LAYER`, which costs a small part of it. */
  moveShadow(): void { this.shadow.moved(); }

  /** Runs when the light has changed and come to rest, so room reflections can be recaptured. */
  onSettled(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  }

  update(delta: number): void {
    whiteBalance.value.setRGB(...this.exposure.balance);
    windowFilm.value = this.exposure.film;
    windowWhite.value.setRGB(...this.exposure.filmWhite);
    nightEyes.value = this.opened ? 0 : this.dark * (1 - this.exposure.indoors);
    roomDepth.value = this.exposure.indoors * openShade.value.y;
    this.fog.indoors.value = this.exposure.indoors;
    this.sinceDrawn += delta;
    if (this.journey) {
      this.weather = this.journey.advance(delta);
      if (this.journey.done) this.journey = null;
      this.move();
    }
    if (this.stale && this.sinceDrawn >= this.pace) this.refresh(); else if (this.dirty) this.shine();
    if (this.clouds.advance(delta)) this.mirrorSky();
    if (this.untilSettled === null) return;
    this.untilSettled -= delta;
    if (this.untilSettled > 0 || this.stale) return;
    this.untilSettled = null;
    this.notify();
  }

  dispose(): void {
    this.listeners.clear();
    this.scene.environment = null;
    this.filtered?.dispose();
    this.filtered = null;
    this.scope.dispose();
  }

  private move(): void {
    this.dirty = this.stale = true;
    this.untilSettled = SETTLE_SECONDS;
  }

  private notify(): void {
    this.untilSettled = null;
    for (const listener of [...this.listeners]) listener();
  }

  /** The sun's own rays and the moon's: where they come from, how much of them arrives and in what color. */
  private beams() {
    const { haze, overcast, cloudCover } = this.weather, sun = this.sunPosition, through = transmittance(ATMOSPHERE.observer, Math.sin(sun.elevation), haze), direct = ATMOSPHERE.solarLux * luminance(through);
    // The disc sets over a third of a degree rather than in one step, and an overcast deck leaves almost none of the beam.
    const visible = smoothstep(-0.004, 0.006, sun.elevation) * (1 - overcast) ** 1.5 * (1 - cloudCover * 0.12), peak = Math.max(...through, 1e-6), sunLux = direct * visible;
    const night = smoothstep(-0.05, -0.2, sun.elevation);
    return {
      sun, through, direct, visible, sunLux, sunTint: [through[0] / peak, through[1] / peak, through[2] / peak] as Rgb, night, moon: moonAt(sun), moonLux: MOON_LUX * night * (1 - overcast),
      // The moon takes the light over once the sun's has gone out, so the turn of the shadows is never seen.
      byMoon: sunLux <= 0.5,
    };
  }

  /** Turns the sun and draws its shadows. It stays a light when it gives none: with one light less every material would build its shaders anew. */
  private shine(beams = this.beams()): void {
    const { sun, sunLux, sunTint, moon, moonLux, byMoon } = beams;
    this.dirty = false;
    this.revision++;
    this.sky.sunDirection.value.set(...sun.direction).normalize();
    this.sky.moonDirection.value.set(...moon);
    this.sky.lightDirection.value.copy(byMoon ? this.sky.moonDirection.value : this.sky.sunDirection.value);
    setColor(this.sun.color, byMoon ? MOON_TINT : sunTint, 1);
    this.sun.intensity = byMoon ? lux(moonLux / luminance(MOON_TINT)) : lux(sunLux / Math.max(luminance(sunTint), 1e-3));
    this.shadow.fit(this.shadowBounds, this.sky.lightDirection.value);
  }

  /**
   * Works everything out from the hour and the weather. The sky, what it lights and the exposure change together, or the picture would flicker while the sun moves.
   * The clouds may be finished over the next frames instead of `atOnce`.
   */
  private refresh(atOnce = false): void {
    const beams = this.beams(), { sun, through, direct, visible, sunTint, night, moon, moonLux, byMoon } = beams, { weather: { haze, overcast, cloudCover, cirrus, compensation }, journey } = this, up = Math.sin(sun.elevation);
    this.shine(beams);
    this.stale = false;
    this.sinceDrawn = 0;
    this.skies++;
    const clear = skyIlluminance(sun, haze), clearLux = luminance(clear), deckLux = (direct * Math.max(0, up) + clearLux) * 0.24 + 0.4 * night;
    // What falls on level ground, per channel: the sky with the glow of the night, then the sun and the moon.
    const open = clear.map((c) => c * (1 - overcast) + deckLux * overcast + 0.15 * night) as unknown as Rgb, beam = through.map((c) => c * ATMOSPHERE.solarLux * visible) as unknown as Rgb;
    const land = (sky: Rgb): Rgb => sky.map((c, i) => c + beam[i]! * Math.max(0, up) + MOON_TINT[i]! / luminance(MOON_TINT) * moonLux * moon[1]) as unknown as Rgb;
    const dark = smoothstep(0.02, -0.08, sun.elevation), onClouds = this.cloudLight(sun, clear, land(open), night, moon, moonLux), low = onClouds.low.toArray(), high = onClouds.high.toArray();
    // Clouds hide some of the sky and send down more than they hide, as read back from the finished pictures over a day.
    const sent = low.map((c, i) => (c * SENT_LOW * cloudCover + high[i]! * SENT_HIGH * cirrus) / LIGHT_SCALE) as unknown as Rgb, diffuse = open.map((c, i) => c * (1 - HIDDEN * cloudCover) + sent[i]!) as unknown as Rgb, ground = land(diffuse), groundLux = luminance(ground);
    // What single clouds send down comes mostly from high up, as from a deck of them; a fifth counts as clear sky.
    const share = (clearLux * (1 - overcast) * (1 - HIDDEN * cloudCover) + 0.2 * luminance(sent)) / Math.max(luminance(diffuse), 1e-9);

    this.sky.haze.value = haze;
    setColor(this.sky.multiScatter.value, multiScatter(sun.elevation), 1);
    this.sky.overcast.value = overcast;
    // A level surface under the CIE deck receives 7/9 pi times its zenith luminance.
    setColor(this.sky.overcastLuminance.value, [0.95, 1, 1.06], deckLux * 9 / (7 * Math.PI) * LIGHT_SCALE);
    setColor(this.sky.groundLuminance.value, [0.23 * ground[0], 0.19 * ground[1], 0.13 * ground[2]], LIGHT_SCALE / Math.PI);
    // A deck hides the disc long before the last of its light is gone.
    setColor(this.sky.sunLuminance.value, sunTint, Math.min(18_000, direct * visible * 14_700 * LIGHT_SCALE) * smoothstep(0.9, 0.5, overcast));

    this.sky.night.value = night * (1 - overcast);
    this.sky.glare.value = glareOf(dark, groundLux) / LIGHT_SCALE;
    const zenith = skyLuminance([0, 1, 0], sun, haze), glow = luminance(zenith);
    const dusk = [0.62, 0.95, 1.9].map((c) => c * glow * 0.8 * dark) as unknown as Rgb;
    setColor(this.sky.twilight.value, dusk, LIGHT_SCALE);
    this.exposure.setOutdoorWhite(6500 - 1000 * dark);
    this.dark = dark;
    this.lampLevel.value = Math.max(smoothstep(0.14, -0.05, sun.elevation), overcast * 0.35);

    const sideways: [number, number, number] = [sun.direction[0] * -0.5, 0.05, sun.direction[2] * -0.5], length = Math.hypot(...sideways);
    // Far hills at dusk are as blue as the sky over them, which has that light from the high air too.
    const horizon = skyLuminance([sideways[0] / length, sideways[1] / length, sideways[2] / length], sun, haze).map((c, i) => Math.hypot(c, dusk[i]!)) as unknown as Rgb, deck = deckLux / (7 * Math.PI) * 3;
    setColor(this.fog.color.value, horizon.map((c, i) => (c + NIGHT_SKY[i]! * 2 * night) * (1 - overcast) + deck * overcast) as unknown as Rgb, LIGHT_SCALE);
    setColor(this.fog.sunColor.value, sunTint, (luminance(horizon) * (1 + 1.6 * (1 - overcast)) * (1 - overcast) + deck * overcast + 0.03 * night) * LIGHT_SCALE);
    this.fog.sunDirection.value.copy(this.sky.sunDirection.value);
    this.fog.density.value = 0.00035 * haze * (1 + overcast);
    this.fog.setAir(haze * (1 + overcast));

    const warm = kelvinToLinear(2700);
    setColor(this.ambience.outdoor, [ground[0] + 0.35, ground[1] + 0.35, ground[2] + 0.35], LIGHT_SCALE);
    setColor(this.ambience.indoor, [0, 1, 2].map((i) => ground[i]! * DAYLIGHT_FACTOR + warm[i]! * LAMP_LUX * this.lampLevel.value + 0.05) as unknown as Rgb, LIGHT_SCALE);
    this.light = { sky: diffuse, clear: Math.min(1, share), sun: byMoon ? [0, 0, 0] : beam, hour: this.weather.hour, lamps: this.lampLevel.value };
    this.exposure.setScene({ outdoorLux: Math.max(groundLux, 4), indoorLux: Math.max(4, groundLux * DAYLIGHT_FACTOR + LAMP_LUX * this.lampLevel.value) }, compensation - this.brighter);
    this.exposure.setCompensation(this.brighter = compensation);
    openShade.value.set(OPEN_SHADE * groundLux * LIGHT_SCALE, smoothstep(200, 2000, groundLux));
    const cover = journey?.cover ?? cloudCover;
    this.clearCamera.update(this.renderer, this.clearScene);
    this.clouds.refresh({ cover, heaped: cover > 0 ? cloudCover / cover : 0, cirrus, overcast, haze }, onClouds, atOnce);
    this.mirrorSky();
    // Always into the same texture: with another one every material would build its shaders anew.
    this.filtered = this.generator.fromCubemap(this.target.texture, this.filtered as never);
    this.scene.environment = this.filtered.texture;
  }

  private mirrorSky(): void { this.camera.update(this.renderer, this.cloudyScene); }

  /** The light where the clouds are, for `clear` lux from the open sky and `land` lux on the ground. They keep the last sunlight after it has left the ground. */
  private cloudLight(sun: SunPosition, clear: Rgb, land: Rgb, night: number, moon: Rgb, moonLux: number): CloudLight {
    const { haze } = this.weather, up = Math.sin(sun.elevation), [x, y, z] = sun.direction, flat = Math.hypot(x, z) || 1, dark = night > 0.5;
    // The dust and moisture of the long way through low air, which the clear-sky model leaves out, are what turn a low sun's light gold.
    const through = (height: number, dust: number): Rgb => { const c = transmittance(height, up, haze).map((v, i) => v * Math.exp(-dust * DUST[i]! / Math.max(up + 0.03, 0.05))) as unknown as Rgb, gray = luminance(c) * ATMOSPHERE.impurity; return c.map((v) => (v * (1 - ATMOSPHERE.impurity) + gray) * ATMOSPHERE.solarLux) as unknown as Rgb; };
    // Once the sun is down, the glow over the horizon lights them from the side, and the rest of them turns to dull lilac.
    const dusk = smoothstep(0.01, -0.05, sun.elevation), bright = luminance(skyLuminance([x / flat * 0.998, 0.06, z / flat * 0.998], sun, haze)), glow = bright / (1 + bright * glareOf(smoothstep(0.02, -0.08, sun.elevation), luminance(land))) * 0.08 * dusk, low = through(1.6, 0.075), high = through(8.6, 0.06), sky = luminance(clear);
    const color = (c: (i: number) => number): Color => { const out = new Color(); setColor(out, [c(0), c(1), c(2)], LIGHT_SCALE); return out; }, extra = (i: number): number => glow * AFTERGLOW[i]! + (dark ? MOON_TINT[i]! * moonLux : 0);
    return {
      key: dark ? new Vector3(...moon) : new Vector3(x, Math.max(y, 0.05), z).normalize(), low: color((i) => low[i]! + extra(i)), high: color((i) => high[i]! + extra(i) * 1.6),
      // From up there the land is hazier and grayer than the plot below.
      above: color((i) => clear[i]! * (1 - 0.9 * dusk) + sky * LILAC[i]! * 0.5 * dusk + NIGHT_SKY[i]! * Math.PI), below: color((i) => land[i]! * [0.15, 0.145, 0.125][i]! + clear[i]! * 0.06 * (1 - dusk)),
      // After sunset only the air far above them is still lit.
      between: 1 - 0.65 * dusk,
    };
  }
}
