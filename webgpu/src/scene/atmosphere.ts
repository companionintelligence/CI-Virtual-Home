/** Single-scattering atmosphere in photometric units. Pure CPU twin of skyNode.ts: it drives the sun's color and the exposure meter. */
export type Rgb = readonly [number, number, number];

/** Distances in kilometres, coefficients per kilometre at sea level. */
export const ATMOSPHERE = {
  planetRadius: 6360, height: 80,
  rayleigh: [5.802e-3, 13.558e-3, 33.1e-3] as Rgb, rayleighScale: 8,
  mieScattering: 3.996e-3, mieExtinction: 4.44e-3, mieScale: 1.2, mieG: 0.8,
  ozone: [0.65e-3, 1.881e-3, 0.085e-3] as Rgb, ozoneCenter: 25, ozoneWidth: 15,
  /** Illuminance of the sun above the atmosphere, in lux. */
  solarLux: 128_000,
  observer: 0.12,
  /** The coefficients hold for single wavelengths, purer than the screen's primaries: this share of gray turns their light into the screen's colors. */
  impurity: 0.24,
  viewSteps: 24, lightSteps: 8,
} as const;

export interface SunPosition { /** Unit vector toward the sun. +X east, +Z south. */ direction: readonly [number, number, number]; /** Radians above the horizon. */ elevation: number }

const DEG = Math.PI / 180;
/** A late-winter day at 36 degrees north: the sun sets over the ocean in the west-southwest, onto the glazed front. */
const LATITUDE = 36 * DEG;
let declination = -12 * DEG;
/** The sun of the middle of another month, 1 to 12, for whoever judges a design (scripts/look.mjs --month). The site always shows the same day. */
export function setMonth(month: number): void { declination = -23.44 * DEG * Math.cos((30.4 * (month - 0.5) + 10) / 365 * 2 * Math.PI); }

/** Where the sun stands at a local solar hour, 0-24. */
export function sunAt(hour: number): SunPosition {
  const angle = (hour - 12) * 15 * DEG;
  const up = Math.sin(LATITUDE) * Math.sin(declination) + Math.cos(LATITUDE) * Math.cos(declination) * Math.cos(angle);
  const west = Math.cos(declination) * Math.sin(angle);
  const south = Math.sin(LATITUDE) * Math.cos(declination) * Math.cos(angle) - Math.cos(LATITUDE) * Math.sin(declination);
  return { direction: [-west, up, south], elevation: Math.asin(Math.min(1, Math.max(-1, up))) };
}

const density = (h: number): [number, number, number] => [Math.exp(-h / ATMOSPHERE.rayleighScale), Math.exp(-h / ATMOSPHERE.mieScale), Math.max(0, 1 - Math.abs(h - ATMOSPHERE.ozoneCenter) / ATMOSPHERE.ozoneWidth)];

const distanceToSpace = (r: number, mu: number): number => {
  const top = ATMOSPHERE.planetRadius + ATMOSPHERE.height, b = r * mu;
  return -b + Math.sqrt(Math.max(0, b * b + (top - r) * (top + r)));
};

/** Transmittance from height `h` toward a direction whose cosine to the zenith is `mu`; zero when the planet is in the way. */
export function transmittance(h: number, mu: number, haze: number, steps = 32): Rgb {
  const R = ATMOSPHERE.planetRadius, r = R + h, b = r * mu;
  if (mu < 0 && b * b - h * (2 * R + h) >= 0) return [0, 0, 0];
  const length = distanceToSpace(r, mu), dt = length / steps;
  let dr = 0, dm = 0, dz = 0;
  for (let i = 0; i < steps; i++) {
    const t = (i + 0.5) * dt, d = density(Math.max(0, Math.sqrt(r * r + 2 * b * t + t * t) - R));
    dr += d[0] * dt; dm += d[1] * dt; dz += d[2] * dt;
  }
  return [0, 1, 2].map((c) => Math.exp(-(ATMOSPHERE.rayleigh[c]! * dr + ATMOSPHERE.mieExtinction * haze * dm + ATMOSPHERE.ozone[c]! * dz))) as unknown as Rgb;
}

/**
 * Light scattered more than once, as a share of single scattering, spread evenly. Blue scatters most, and the share grows once the
 * sun is down, when direct light only reaches the high air: this is what turns twilight blue instead of pink.
 */
export function multiScatter(sunElevation: number): Rgb {
  const t = Math.min(1, Math.max(0, (0.03 - sunElevation) / 0.12)), night = t * t * (3 - 2 * t);
  return [0.8 - 0.65 * night, 1 + 1.95 * night, 1.2 + 2.4 * night];
}

export const luminance = (c: Rgb): number => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];

/** Sky luminance in nits along a direction at or above the horizon. */
export function skyLuminance(direction: readonly [number, number, number], sun: SunPosition, haze: number): Rgb {
  const { planetRadius: R, observer, viewSteps, mieG: g } = ATMOSPHERE, r = R + observer;
  const mu = Math.max(0, direction[1]), length = distanceToSpace(r, mu);
  const cos = direction[0] * sun.direction[0] + direction[1] * sun.direction[1] + direction[2] * sun.direction[2];
  const pr = 3 / (16 * Math.PI) * (1 + cos * cos), pm = (1 - g * g) / (4 * Math.PI * Math.pow(Math.max(1e-4, 1 + g * g - 2 * g * cos), 1.5)), many = multiScatter(sun.elevation);
  let dr = 0, dm = 0, dz = 0, last = 0;
  const out = [0, 0, 0];
  for (let i = 0; i < viewSteps; i++) {
    const next = length * Math.pow((i + 1) / viewSteps, 2), t = (last + next) / 2, dt = next - last;
    last = next;
    const radius = Math.sqrt(r * r + 2 * r * mu * t + t * t), h = Math.max(0, radius - R), d = density(h);
    dr += d[0] * dt; dm += d[1] * dt; dz += d[2] * dt;
    const sunMu = (r * sun.direction[1] + t * cos) / radius, light = transmittance(h, sunMu, haze, ATMOSPHERE.lightSteps);
    for (let c = 0; c < 3; c++) {
      const even = many[c]! / (4 * Math.PI);
      const view = Math.exp(-(ATMOSPHERE.rayleigh[c]! * dr + ATMOSPHERE.mieExtinction * haze * dm + ATMOSPHERE.ozone[c]! * dz));
      out[c]! += view * light[c]! * dt * (ATMOSPHERE.rayleigh[c]! * d[0] * (pr + even) + ATMOSPHERE.mieScattering * haze * d[1] * (pm + even));
    }
  }
  const gray = luminance(out as unknown as Rgb) * ATMOSPHERE.impurity;
  return out.map((x) => (x * (1 - ATMOSPHERE.impurity) + gray) * ATMOSPHERE.solarLux) as unknown as Rgb;
}

/** Illuminance the clear sky, without the sun, casts on level ground, in lux per channel. */
export function skyIlluminance(sun: SunPosition, haze: number): Rgb {
  const total = [0, 0, 0], rings = 6, sectors = 12;
  for (let i = 0; i < rings; i++) for (let j = 0; j < sectors; j++) {
    // Equal steps of sin^2 weight every sample by its cosine.
    const s2 = (i + 0.5) / rings, s = Math.sqrt(s2), a = (j + 0.5) / sectors * 2 * Math.PI;
    const l = skyLuminance([s * Math.cos(a), Math.sqrt(1 - s2), s * Math.sin(a)], sun, haze);
    for (let c = 0; c < 3; c++) total[c]! += l[c]! * Math.PI / (rings * sectors);
  }
  return total as unknown as Rgb;
}

/** Linear sRGB of a black body, normalised so the largest channel is 1 (Krystek's fit, CIE 1960). */
export function kelvinToLinear(kelvin: number): Rgb {
  const t = kelvin;
  const u = (0.860117757 + 1.54118254e-4 * t + 1.28641212e-7 * t * t) / (1 + 8.42420235e-4 * t + 7.08145163e-7 * t * t);
  const v = (0.317398726 + 4.22806245e-5 * t + 4.20481691e-8 * t * t) / (1 - 2.89741816e-5 * t + 1.61456053e-7 * t * t);
  const d = 2 * u - 8 * v + 4, x = 3 * u / d, y = 2 * v / d, X = x / y, Z = (1 - x - y) / y;
  const rgb = [3.2406 * X - 1.5372 - 0.4986 * Z, -0.9689 * X + 1.8758 + 0.0415 * Z, 0.0557 * X - 0.204 + 1.057 * Z].map((c) => Math.max(0, c));
  const peak = Math.max(...rgb);
  return rgb.map((c) => c / peak) as unknown as Rgb;
}
