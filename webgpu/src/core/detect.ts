import type { Tier } from './tiers';

export interface DeviceSignals {
  backend: 'webgpu' | 'webgl2';
  /** Adapter vendor, architecture and description, or the WebGL renderer string; lower case. */
  gpu: string;
  isFallbackAdapter: boolean;
  maxTextureDimension2D: number;
  maxStorageBufferBindingSize: number;
  mobile: boolean;
  headset: boolean;
  devicePixelRatio: number;
  cssPixels: number;
  /** As far as the browser tells: gigabytes of memory, and processor cores. */
  memory?: number | undefined;
  cores?: number | undefined;
}

export interface Detection { tier: Tier; reason: string }

const SOFTWARE = /swiftshader|llvmpipe|softpipe|basic render|software/;
const INTEGRATED = /intel(?!.*\barc\b)|\buhd\b|\biris\b|radeon\(?(?:tm)?\)? (?:vega \d+ )?graphics|gen-?\d+(?:lp)?|xe-?lpg?\b/;
const GIB = 1024 ** 3;
const MAX_TIER_2_PIXELS = 3840 * 2160 * 1.1;

const FLAGSHIP = /adreno[^\d]*(?:7[3-9]\d|8[2-9]\d)|adreno-[89]xx|immortalis|xclipse 9[2-9]\d|apple[ -](?:a1[6-9]|a[2-9]\d|m\d|gpu-?(?:9|1\d)|metal-3)/;

/** Unknown mobile GPUs stay on the baseline: starting low costs some polish, starting high costs heat and dropped frames. */
const isFlagshipMobile = (s: DeviceSignals): boolean => s.backend === 'webgpu' && s.maxTextureDimension2D >= 8192 && FLAGSHIP.test(s.gpu);

/** Picks the starting tier. Pure, so every device class can be tested without that device. */
export function detectTier(s: DeviceSignals): Detection {
  if (s.headset) return { tier: 0, reason: 'standalone headset browser' };
  if (s.isFallbackAdapter || SOFTWARE.test(s.gpu)) return { tier: 0, reason: 'software renderer' };
  if (s.mobile) return isFlagshipMobile(s) ? { tier: 1, reason: 'high-end mobile GPU' } : { tier: 0, reason: 'mobile browser' };
  if (s.maxTextureDimension2D < 8192) return { tier: 0, reason: 'low GPU limits' };
  if (s.backend === 'webgl2') return { tier: 1, reason: 'WebGL2 fallback' };
  if ((s.memory ?? 8) <= 4 || (s.cores ?? 8) <= 4) return { tier: 1, reason: 'little memory or few cores' };
  if (INTEGRATED.test(s.gpu)) return { tier: 1, reason: 'integrated GPU' };
  if (s.maxTextureDimension2D < 16384 || s.maxStorageBufferBindingSize < GIB) return { tier: 1, reason: 'mid-range GPU limits' };
  if (s.cssPixels * s.devicePixelRatio ** 2 > MAX_TIER_2_PIXELS) return { tier: 1, reason: 'display above 4K' };
  return { tier: 2, reason: 'desktop GPU' };
}

/** The parts of a navigator that tell a phone, tablet or headset from a desktop. */
export interface NavigatorLike {
  userAgent: string;
  maxTouchPoints: number;
  deviceMemory?: number;
  hardwareConcurrency?: number;
  userAgentData?: { mobile?: boolean };
}

export const isHeadset = (nav: NavigatorLike): boolean => /OculusBrowser|Quest|PicoBrowser|Pico \w+|Wolvic|VisionOS/i.test(nav.userAgent);

export function isMobile(nav: NavigatorLike): boolean {
  if (nav.userAgentData?.mobile === true) return true;
  if (/Android|iPhone|iPod|iPad|Mobile/i.test(nav.userAgent)) return true;
  // iPadOS asks for desktop sites with a Macintosh user agent; no Mac has a touch screen.
  return /Macintosh/i.test(nav.userAgent) && nav.maxTouchPoints > 1;
}

/** Photoreal floors read more than the 16 textures a device grants by default. Asks for more only where the adapter has them. */
export async function textureLimits(available?: Pick<GPUSupportedLimits, 'maxSampledTexturesPerShaderStage' | 'maxSamplersPerShaderStage'>): Promise<Record<string, number>> {
  const limits = available ?? (await navigator.gpu?.requestAdapter({ powerPreference: 'high-performance' }).catch(() => null))?.limits;
  return limits ? { maxSampledTexturesPerShaderStage: Math.min(32, limits.maxSampledTexturesPerShaderStage ?? 16), maxSamplersPerShaderStage: Math.min(32, limits.maxSamplersPerShaderStage ?? 16) } : {};
}
