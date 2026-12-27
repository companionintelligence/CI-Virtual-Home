import type { Node } from 'three/webgpu';
import { Fn, dot, floor, ivec3, mix, uint, uvec4, vec4 } from 'three/tsl';

type F = Node<'float'>; type V3 = Node<'vec3'>; type V4 = Node<'vec4'>;
/** Four numbers of 32 bits; the types of three.js know such steps for single numbers alone. */
type Lot = Node<'uvec4'> & { shiftRight(by: unknown): Lot; bitXor(by: unknown): Lot; bitAnd(by: unknown): Lot; mul(by: unknown): Lot; assign(to: unknown): void };

/** As strong as the noise of three.js, whose slopes are longer than those drawn here. */
const STRENGTH = 1.39;
/** One byte of each of four lots, as -1 to 1. */
const share = (lot: Lot, byte: number): V4 => vec4(lot.shiftRight(uvec4(byte * 8)).bitAnd(uvec4(255)) as never).mul(2 / 255).sub(1) as unknown as V4;

/**
 * Noise around 0 of the same kind and strength as `mx_noise_float` (K. Perlin's, over cells of one unit), for about half of its price: the corners of a cell draw their slopes four at
 * a time from one number each. With the noise (w) comes how it climbs along each axis (xyz), which costs little more than the noise and saves asking for it at two more places.
 */
export const climbing = Fn(([p]: [V3]) => {
  const cell = floor(p).toVar(), f = p.sub(cell).toVar() as unknown as V3, at = ivec3(cell).toVar() as unknown as Node<'ivec3'>;
  const u = f.mul(f).mul(f).mul(f.mul(f.mul(6).sub(15)).add(10)).toVar() as unknown as V3, du = f.mul(f).mul(f.mul(f.sub(2)).add(1)).mul(30).toVar() as unknown as V3;
  const x = uint(at.x).mul(uint(0x9e3779b1)).toVar(), y = uint(at.y).mul(uint(0x85ebca77)).toVar(), z = uint(at.z).mul(uint(0xc2b2ae3d)).toVar();
  const plan = uvec4(x, x.add(uint(0x9e3779b1)), x, x.add(uint(0x9e3779b1))).add(uvec4(y, y, y.add(uint(0x85ebca77)), y.add(uint(0x85ebca77)))).toVar() as unknown as Lot;
  const east = vec4(u.x.oneMinus(), u.x, u.x.oneMinus(), u.x).toVar() as unknown as V4, north = vec4(u.y.oneMinus(), u.y.oneMinus(), u.y, u.y).toVar() as unknown as V4, weight = east.mul(north).toVar() as unknown as V4;
  const layer = (up: 0 | 1): { slope: V3; found: F; across: F; along: F } => {
    const sown = plan.add(uvec4(up ? z.add(uint(0xc2b2ae3d)) : z)).toVar() as unknown as Lot;
    sown.assign(sown.bitXor(sown.shiftRight(uvec4(15))).mul(uvec4(0x2c1b3c6d))); sown.assign(sown.bitXor(sown.shiftRight(uvec4(13))));
    const gx = share(sown, 0).toVar(), gy = share(sown, 1).toVar(), gz = share(sown, 2).toVar();
    const d = gx.mul(vec4(f.x, f.x.sub(1), f.x, f.x.sub(1))).add(gy.mul(vec4(f.y, f.y, f.y.sub(1), f.y.sub(1)))).add(gz.mul(f.z.sub(up))).toVar() as unknown as V4;
    return { slope: vec4(dot(weight, gx), dot(weight, gy), dot(weight, gz), 0).xyz.toVar() as unknown as V3, found: dot(weight, d).toVar() as unknown as F, across: dot(north.mul(vec4(-1, 1, -1, 1)), d) as unknown as F, along: dot(east.mul(vec4(-1, -1, 1, 1)), d) as unknown as F };
  };
  const low = layer(0), high = layer(1), climbs = mix(low.slope, high.slope, u.z).add(vec4(mix(low.across, high.across, u.z), mix(low.along, high.along, u.z), high.found.sub(low.found), 0).xyz.mul(du));
  return vec4(climbs, mix(low.found, high.found, u.z)).mul(STRENGTH);
}).setLayout({ name: 'climbing', type: 'vec4', inputs: [{ name: 'p', type: 'vec3' }] }) as unknown as (p: V3) => V4;

/** The noise alone. */
export const noiseAt = Fn(([p]: [V3]) => {
  const cell = floor(p).toVar(), f = p.sub(cell).toVar() as unknown as V3, at = ivec3(cell).toVar() as unknown as Node<'ivec3'>;
  const u = f.mul(f).mul(f).mul(f.mul(f.mul(6).sub(15)).add(10)).toVar() as unknown as V3;
  const x = uint(at.x).mul(uint(0x9e3779b1)).toVar(), y = uint(at.y).mul(uint(0x85ebca77)).toVar(), z = uint(at.z).mul(uint(0xc2b2ae3d)).toVar();
  const plan = uvec4(x, x.add(uint(0x9e3779b1)), x, x.add(uint(0x9e3779b1))).add(uvec4(y, y, y.add(uint(0x85ebca77)), y.add(uint(0x85ebca77)))).toVar() as unknown as Lot;
  const weight = vec4(u.x.oneMinus(), u.x, u.x.oneMinus(), u.x).mul(vec4(u.y.oneMinus(), u.y.oneMinus(), u.y, u.y)).toVar() as unknown as V4;
  const layer = (up: 0 | 1): F => {
    const sown = plan.add(uvec4(up ? z.add(uint(0xc2b2ae3d)) : z)).toVar() as unknown as Lot;
    sown.assign(sown.bitXor(sown.shiftRight(uvec4(15))).mul(uvec4(0x2c1b3c6d))); sown.assign(sown.bitXor(sown.shiftRight(uvec4(13))));
    return dot(weight, share(sown, 0).mul(vec4(f.x, f.x.sub(1), f.x, f.x.sub(1))).add(share(sown, 1).mul(vec4(f.y, f.y, f.y.sub(1), f.y.sub(1)))).add(share(sown, 2).mul(f.z.sub(up)))) as unknown as F;
  };
  return mix(layer(0), layer(1), u.z).mul(STRENGTH);
}).setLayout({ name: 'noiseAt', type: 'float', inputs: [{ name: 'p', type: 'vec3' }] }) as unknown as (p: V3) => F;
