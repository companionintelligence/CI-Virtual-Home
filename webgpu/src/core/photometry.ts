/**
 * Physical light is authored in lux and nits, then scaled into the scene by LIGHT_SCALE. Direct sun is about 100 000 lux, and
 * its highlights would overflow a half-float target (max 65 504), so 1 scene unit = 1000 photometric units.
 */
export const LIGHT_SCALE = 1 / 1000;

export const lux = (value: number): number => value * LIGHT_SCALE;
export const nits = (value: number): number => value * LIGHT_SCALE;
/** Luminous intensity in candela, for point and spot lights. */
export const candela = (value: number): number => value * LIGHT_SCALE;
/** An isotropic lamp's candela from its lumens. */
export const lumensToCandela = (lumens: number): number => lumens / (4 * Math.PI);

/** Saturation-based exposure: the scene multiplier for a camera set to this EV100. */
export const exposureFromEV100 = (ev100: number): number => 1 / (1.2 * 2 ** ev100 * LIGHT_SCALE);

/** The EV100 an incident-light meter reads (calibration constant C = 250). */
export const ev100FromLux = (illuminance: number): number => Math.log2(Math.max(illuminance, 1e-3) * 100 / 250);

/** What one lamp under water sends out of it, in lumens, and its color. Most of its light stays in the pool: what meets the surface at a slant is thrown back, and water keeps the red. */
export const POOL_LAMP = { lumens: 650, color: [0.58, 0.92, 1] } as const;
