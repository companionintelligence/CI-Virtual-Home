/** Lightness 0-1 and two color axes (OKLab). Mixing and shading here keeps colors clean. */
export type Lab = readonly [number, number, number];

const toLinear = (c: number): number => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
const toGamma = (c: number): number => (c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);

const known = new Map<string, Lab>();
export function lab(hex: string): Lab {
  const old = known.get(hex);
  if (old) return old;
  const full = hex.length === 4 ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}` : hex, n = Number.parseInt(full.slice(1), 16);
  const r = toLinear((n >> 16 & 255) / 255), g = toLinear((n >> 8 & 255) / 255), b = toLinear((n & 255) / 255);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const out: Lab = [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  known.set(hex, out);
  return out;
}

/** sRGB bytes. */
export function rgb([L, a, b]: Lab): [number, number, number] {
  const l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3), m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3), s = Math.pow(L - 0.0894841775 * a - 1.291485548 * b, 3);
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
    .map((c) => Math.round(255 * toGamma(Math.min(1, Math.max(0, c))))) as [number, number, number];
}
export const hex = (c: Lab): string => `#${rgb(c).map((v) => v.toString(16).padStart(2, '0')).join('')}`;
export const css = (color: string | Lab, alpha = 1): string => { const [r, g, b] = rgb(typeof color === 'string' ? lab(color) : color); return `rgba(${r},${g},${b},${alpha})`; };

export const mixed = (p: Lab, q: Lab, t: number): Lab => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
/** `t` 0 gives the first color. */
export const blend = (a: string, b: string, t: number): string => hex(mixed(lab(a), lab(b), t));
/** Lighter or darker by `light`, with its color strength multiplied by `strength`. */
export const tone = (color: string, light: number, strength = 1): string => { const [l, a, b] = lab(color); return hex([Math.min(0.99, Math.max(0.02, l + light)), a * strength, b * strength]); };
/** The same color at another lightness. */
export const atLight = (color: string, light: number, strength = 1): string => tone(color, light - lab(color)[0], strength);
export const lightness = (color: string): number => lab(color)[0];
/** Turned around the color wheel by degrees. */
export const turned = (color: string, degrees: number, strength = 1): string => { const [l, a, b] = lab(color), c = Math.cos(degrees * Math.PI / 180), s = Math.sin(degrees * Math.PI / 180); return hex([l, (a * c - b * s) * strength, (a * s + b * c) * strength]); };
/** How different two colors look; 0.1 is easy to see. */
export const distance = (a: string, b: string): number => { const p = lab(a), q = lab(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
