/** 0 = WebXR stereo and mobile baseline; higher tiers add cost. */
export type Tier = 0 | 1 | 2;
export const TIERS: readonly Tier[] = [0, 1, 2];

export const isTier = (value: unknown): value is Tier => value === 0 || value === 1 || value === 2;
export const lowerTier = (a: Tier, b: Tier): Tier => (a < b ? a : b);
