/** A '#rrggbb' color in linear light. */
export const linear = (hex: string): [number, number, number] => { const n = parseInt(hex.slice(1), 16), channel = (v: number): number => { const s = v / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }; return [channel(n >> 16 & 255), channel(n >> 8 & 255), channel(n & 255)]; };
/** Linear light as an sRGB byte. */
export const srgbByte = (v: number): number => Math.round(255 * Math.min(1, Math.max(0, v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)));
