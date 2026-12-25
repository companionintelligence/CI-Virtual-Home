/**
 * What the bake works on: numbers in single precision, laid out for four-wide arithmetic. Charts are flat patches of texels, boxes the
 * solids that stand in the way.
 */
export interface BakeInput {
  /** The atlas in texels of two bytes: openness, and the share of the lamplight that arrives. */
  width: number; height: number;
  /** Per chart `WORK` integers: its place in the atlas (x, y, width, height), its first lamp and how many it has. */
  work: Int32Array;
  /**
   * Per chart `CHART` numbers, in threes: its first texel, held off the surface; the steps to the next texel along and up; its normal, and two
   * directions across it that start its rays; the inverse of the two steps, which turns metres into texels; the box around it, and the box its
   * rays can reach.
   */
  charts: Float32Array;
  /** Solids in fours, neighbors in space side by side: least x of all four, least y, least z, greatest x, y and z. */
  boxes: Float32Array;
  /** The box around every four of those fours, laid out the same way. */
  blocks: Float32Array;
  /** Directions over a hemisphere around +Z, and how far they look. */
  rays: Float32Array; reach: number;
  /** Per lamp `LAMP` numbers: position, facing, candela along it, 1 / reach², what softens its inverse square, where its curve starts, its radius, and `SAMPLES` points on it. */
  lamps: Float32Array;
  /** Light over the cosine to a lamp's facing, 0 to 1 in `CURVE` steps, one table after the other. */
  curves: Float32Array;
}
export const WORK = 6, CHART = 36, GROUP = 24, LAMP = 35, SAMPLES = 8, CURVE = 256;

/** Texels an outline is widened by, so that rounding never cuts it short. */
const EDGE = 1 / 1024;
/** Metres. Within this of a solid's face, a point is on it rather than inside. */
const SKIN = 1 / 2048;
/** Lux that nobody sees. */
const FAINT = 1 / 64;
const f = Math.fround;
/** 1 / x, large but finite for directions that run along a face. */
const inverse = (x: number): number => (Math.abs(x) < SKIN / 4 ? (x < 0 ? -1048576 : 1048576) : f(1 / x));
const bits = (n: number): number => { let count = 0; for (; n > 0; n &= n - 1) count++; return count; };

/**
 * Bakes every chart. Instead of trying every solid for every texel, it casts each solid's shadow onto the chart, once per direction or lamp, and
 * looks only at the texels inside that. This is the twin of bake.as.ts for engines without WebAssembly SIMD: the same steps in the same order
 * and in single precision, so both give the same bytes. Change them together.
 */
export function bakePlain({ width, height, work, charts, boxes, blocks, rays, reach: far, lamps, curves }: BakeInput): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(width * height * 2).fill(255), reach = f(far), rayCount = rays.length / 3, norm = f(1 / f(rayCount * reach)), blockCount = blocks.length / GROUP * 4;
  let most = 0;
  for (let c = 0; c < work.length; c += WORK) most = Math.max(most, work[c + 2]! * work[c + 3]!);
  const texels = (): Float32Array<ArrayBuffer> => new Float32Array(most), list = (): Float32Array<ArrayBuffer> => new Float32Array(blockCount * 16);
  const hit = texels(), open = texels(), glow = texels(), total = texels(), light = texels(), copy = texels(), wayX = texels(), wayY = texels(), wayZ = texels(), inside = new Uint8Array(most), dark = new Uint8Array(most);
  // Solids near the chart: where they are in `boxes`, and the room they take up over the chart, in texels along and up and in metres above it.
  const id = new Int32Array(blockCount * 16), left = list(), right = list(), below = list(), above = list(), low = list(), high = list();
  let near = 0;

  for (let c = 0, k = 0; c < work.length; c += WORK, k += CHART) {
    const atX = work[c]!, atY = work[c + 1]!, w = work[c + 2]!, h = work[c + 3]!, firstLamp = work[c + 4]!, lastLamp = firstLamp + work[c + 5]!, count = w * h, lastX = w - 1, lastY = h - 1;
    const ox = charts[k]!, oy = charts[k + 1]!, oz = charts[k + 2]!, ux = charts[k + 3]!, uy = charts[k + 4]!, uz = charts[k + 5]!, vx = charts[k + 6]!, vy = charts[k + 7]!, vz = charts[k + 8]!;
    const nx = charts[k + 9]!, ny = charts[k + 10]!, nz = charts[k + 11]!, tx = charts[k + 12]!, ty = charts[k + 13]!, tz = charts[k + 14]!, bx = charts[k + 15]!, by = charts[k + 16]!, bz = charts[k + 17]!;
    const px = charts[k + 18]!, py = charts[k + 19]!, pz = charts[k + 20]!, qx = charts[k + 21]!, qy = charts[k + 22]!, qz = charts[k + 23]!;

    /** Lists the solids in a stretch of space that rise above the chart, but not one that holds the lamp at `lamp`. */
    const gather = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, lamp: number): void => {
      near = 0;
      const lx = lamp < 0 ? Infinity : lamps[lamp]!, ly = lamp < 0 ? 0 : lamps[lamp + 1]!, lz = lamp < 0 ? 0 : lamps[lamp + 2]!;
      for (let b = 0; b < blockCount; b++) {
        const g = (b >> 2) * GROUP + (b & 3);
        if (blocks[g]! > x1 || blocks[g + 4]! > y1 || blocks[g + 8]! > z1 || blocks[g + 12]! < x0 || blocks[g + 16]! < y0 || blocks[g + 20]! < z0) continue;
        for (let row = b * 4 * GROUP; row < (b * 4 + 4) * GROUP; row += GROUP) for (let i = row; i < row + 4; i++) {
          const ax = boxes[i]!, ay = boxes[i + 4]!, az = boxes[i + 8]!, ex = boxes[i + 12]!, ey = boxes[i + 16]!, ez = boxes[i + 20]!;
          if (ax > x1 || ay > y1 || az > z1 || ex < x0 || ey < y0 || ez < z0 || (ax <= lx && ay <= ly && az <= lz && ex >= lx && ey >= ly && ez >= lz)) continue;
          const rx = f(ax - ox), ry = f(ay - oy), rz = f(az - oz), sx = f(ex - ox), sy = f(ey - oy), sz = f(ez - oz);
          let a = f(nx * rx), d = f(nx * sx), e = f(ny * ry), g2 = f(ny * sy), m = f(nz * rz), o = f(nz * sz);
          const top = f(f(Math.max(a, d) + Math.max(e, g2)) + Math.max(m, o));
          if (top <= 0) continue;
          id[near] = i; high[near] = top; low[near] = f(f(Math.min(a, d) + Math.min(e, g2)) + Math.min(m, o));
          a = f(px * rx); d = f(px * sx); e = f(py * ry); g2 = f(py * sy); m = f(pz * rz); o = f(pz * sz);
          left[near] = f(f(Math.min(a, d) + Math.min(e, g2)) + Math.min(m, o)); right[near] = f(f(Math.max(a, d) + Math.max(e, g2)) + Math.max(m, o));
          a = f(qx * rx); d = f(qx * sx); e = f(qy * ry); g2 = f(qy * sy); m = f(qz * rz); o = f(qz * sz);
          below[near] = f(f(Math.min(a, d) + Math.min(e, g2)) + Math.min(m, o)); above[near] = f(f(Math.max(a, d) + Math.max(e, g2)) + Math.max(m, o));
          near++;
        }
      }
    };
    const first = (at: number): number => Math.ceil(Math.max(f(at - EDGE), 0)), last = (at: number, end: number): number => Math.floor(Math.min(f(at + EDGE), end));

    // Which texels lie inside a solid.
    gather(charts[k + 30]!, charts[k + 31]!, charts[k + 32]!, charts[k + 33]!, charts[k + 34]!, charts[k + 35]!, -1);
    let hidden = 0;
    inside.fill(0, 0, count);
    for (let n = 0; n < near; n++) {
      if (low[n]! >= 0) continue;
      const i0 = first(left[n]!), i1 = last(right[n]!, lastX), j0 = first(below[n]!), j1 = last(above[n]!, lastY), g = id[n]!;
      const x0 = f(boxes[g]! + SKIN), y0 = f(boxes[g + 4]! + SKIN), z0 = f(boxes[g + 8]! + SKIN), x1 = f(boxes[g + 12]! - SKIN), y1 = f(boxes[g + 16]! - SKIN), z1 = f(boxes[g + 20]! - SKIN);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const x = f(f(ox + f(vx * j)) + f(ux * i)), y = f(f(oy + f(vy * j)) + f(uy * i)), z = f(f(oz + f(vz * j)) + f(uz * i));
        if (x > x0 && x < x1 && y > y0 && y < y1 && z > z0 && z < z1 && inside[j * w + i] === 0) { inside[j * w + i] = 1; hidden++; }
      }
    }

    // How far each ray gets, on average, as a share of its reach.
    let free = rayCount;
    open.fill(0, 0, count);
    if (hidden < count) for (let r = 0; r < rays.length; r += 3) {
      const a = rays[r]!, b = rays[r + 1]!, up = rays[r + 2]!, top = f(reach * up);
      const dx = f(f(f(tx * a) + f(bx * b)) + f(nx * up)), dy = f(f(f(ty * a) + f(by * b)) + f(ny * up)), dz = f(f(f(tz * a) + f(bz * b)) + f(nz * up));
      const alongX = f(f(f(f(dx * px) + f(dy * py)) + f(dz * pz)) / up), alongY = f(f(f(f(dx * qx) + f(dy * qy)) + f(dz * qz)) / up);
      const ix = inverse(dx), iy = inverse(dy), iz = inverse(dz), stepX = f(ux * ix), stepY = f(uy * iy), stepZ = f(uz * iz), rowX = f(vx * ix), rowY = f(vy * iy), rowZ = f(vz * iz);
      const faceX = dx < 0 ? 12 : 0, faceY = dy < 0 ? 16 : 4, faceZ = dz < 0 ? 20 : 8;
      let struck = false;
      for (let n = 0; n < near; n++) {
        const z0 = Math.max(low[n]!, 0), z1 = Math.min(high[n]!, top);
        if (z0 > z1) continue;
        const p = f(z0 * alongX), q = f(z1 * alongX), s = f(z0 * alongY), t = f(z1 * alongY);
        const i0 = first(f(left[n]! - Math.max(p, q))), i1 = last(f(right[n]! - Math.min(p, q)), lastX), j0 = first(f(below[n]! - Math.max(s, t))), j1 = last(f(above[n]! - Math.min(s, t)), lastY);
        if (i0 > i1 || j0 > j1) continue;
        if (!struck) { struck = true; free--; hit.fill(reach, 0, count); }
        const g = id[n]!, inX = f(f(boxes[g + faceX]! - ox) * ix), inY = f(f(boxes[g + faceY]! - oy) * iy), inZ = f(f(boxes[g + faceZ]! - oz) * iz);
        const outX = f(f(boxes[g + 12 - faceX]! - ox) * ix), outY = f(f(boxes[g + 20 - faceY]! - oy) * iy), outZ = f(f(boxes[g + 28 - faceZ]! - oz) * iz);
        for (let j = j0; j <= j1; j++) {
          const x = f(rowX * j), y = f(rowY * j), z = f(rowZ * j), eX = f(inX - x), eY = f(inY - y), eZ = f(inZ - z), lX = f(outX - x), lY = f(outY - y), lZ = f(outZ - z);
          for (let i = i0; i <= i1; i++) {
            const m = f(stepX * i), o = f(stepY * i), e = f(stepZ * i), enter = Math.max(Math.max(f(eX - m), f(eY - o)), f(eZ - e)), leave = Math.min(Math.min(f(lX - m), f(lY - o)), f(lZ - e));
            if (enter <= leave && leave > SKIN) hit[j * w + i] = Math.min(hit[j * w + i]!, Math.max(enter, 0));
          }
        }
      }
      if (struck) for (let t = 0; t < count; t++) open[t] = f(open[t]! + hit[t]!);
    }
    const rest = f(free * reach);
    for (let t = 0; t < count; t++) open[t] = Math.min(f(f(open[t]! + rest) * norm), 1);

    // Light that arrives past every solid, against all that would arrive in an empty room.
    total.fill(0, 0, count); glow.fill(0, 0, count);
    if (hidden < count) for (let l = firstLamp * LAMP; l < lastLamp * LAMP; l += LAMP) {
      const cx = f(lamps[l]! - ox), cy = f(lamps[l + 1]! - oy), cz = f(lamps[l + 2]! - oz), rise = f(f(f(cx * nx) + f(cy * ny)) + f(cz * nz));
      if (rise <= SKIN) continue;
      const fx = lamps[l + 3]!, fy = lamps[l + 4]!, fz = lamps[l + 5]!, candela = lamps[l + 6]!, fade = lamps[l + 7]!, soft = lamps[l + 8]!, curve = lamps[l + 9]!;
      let brightest = 0;
      for (let j = 0, t = 0; j < h; j++) {
        const jx = f(cx - f(vx * j)), jy = f(cy - f(vy * j)), jz = f(cz - f(vz * j));
        for (let i = 0; i < w; i++, t++) {
          const x = f(jx - f(ux * i)), y = f(jy - f(uy * i)), z = f(jz - f(uz * i)), square = f(f(f(x * x) + f(y * y)) + f(z * z)), per = f(1 / f(Math.sqrt(square)));
          const cosine = f(-f(f(f(f(x * fx) + f(y * fy)) + f(z * fz)) * per)), at = f(Math.min(Math.max(cosine, 0), 1) * CURVE), step = Math.floor(at), here = curves[curve + step]!;
          const beam = f(here + f(f(curves[curve + step + 1]! - here) * f(at - step))), edge = f(square * fade), window = Math.max(f(1 - f(edge * edge)), 0);
          const lux = f(f(f(f(candela * beam) * f(window * window)) * f(rise * per)) / f(square + soft));
          light[t] = lux; total[t] = f(total[t]! + lux); brightest = Math.max(brightest, lux);
        }
      }
      if (brightest <= FAINT) { for (let t = 0; t < count; t++) glow[t] = f(glow[t]! + light[t]!); continue; }
      dark.fill(0, 0, count);
      const spread = lamps[l + 10]!;
      gather(Math.min(charts[k + 24]!, f(lamps[l]! - spread)), Math.min(charts[k + 25]!, f(lamps[l + 1]! - spread)), Math.min(charts[k + 26]!, f(lamps[l + 2]! - spread)),
        Math.max(charts[k + 27]!, f(lamps[l]! + spread)), Math.max(charts[k + 28]!, f(lamps[l + 1]! + spread)), Math.max(charts[k + 29]!, f(lamps[l + 2]! + spread)), l);
      for (let s = 0; s < SAMPLES; s++) {
        const sx = lamps[l + 11 + s * 3]!, sy = lamps[l + 12 + s * 3]!, sz = lamps[l + 13 + s * 3]!, gx = f(sx - ox), gy = f(sy - oy), gz = f(sz - oz), top = f(f(f(gx * nx) + f(gy * ny)) + f(gz * nz)), bit = 1 << s;
        // Part of a lamp can be below the surface's own horizon.
        if (top <= SKIN) { for (let t = 0; t < count; t++) dark[t] = dark[t]! | bit; continue; }
        const lx = f(f(f(gx * px) + f(gy * py)) + f(gz * pz)), ly = f(f(f(gx * qx) + f(gy * qy)) + f(gz * qz)), limit = f(top * 0.9990234375);
        let ready = false;
        for (let n = 0; n < near; n++) {
          const z0 = Math.max(low[n]!, 0), z1 = Math.min(high[n]!, limit);
          if (z0 > z1) continue;
          const p = f(top / f(top - z0)), q = f(top / f(top - z1)), x0 = f(left[n]! - lx), x1 = f(right[n]! - lx), y0 = f(below[n]! - ly), y1 = f(above[n]! - ly);
          const i0 = first(f(lx + Math.min(f(x0 * p), f(x0 * q)))), i1 = last(f(lx + Math.max(f(x1 * p), f(x1 * q))), lastX), j0 = first(f(ly + Math.min(f(y0 * p), f(y0 * q)))), j1 = last(f(ly + Math.max(f(y1 * p), f(y1 * q))), lastY);
          if (i0 > i1 || j0 > j1) continue;
          if (!ready) {
            ready = true;
            for (let j = 0, t = 0; j < h; j++) {
              const jx = f(gx - f(vx * j)), jy = f(gy - f(vy * j)), jz = f(gz - f(vz * j));
              for (let i = 0; i < w; i++, t++) { wayX[t] = inverse(f(jx - f(ux * i))); wayY[t] = inverse(f(jy - f(uy * i))); wayZ[t] = inverse(f(jz - f(uz * i))); }
            }
          }
          const g = id[n]!, ax = f(boxes[g]! - sx), ay = f(boxes[g + 4]! - sy), az = f(boxes[g + 8]! - sz), ex = f(boxes[g + 12]! - sx), ey = f(boxes[g + 16]! - sy), ez = f(boxes[g + 20]! - sz);
          for (let j = j0; j <= j1; j++) for (let t = j * w + i0; t <= j * w + i1; t++) {
            // Along the way from the texel (-1) to the lamp (0).
            const x = wayX[t]!, y = wayY[t]!, z = wayZ[t]!, a = f(ax * x), b = f(ex * x), d = f(ay * y), e = f(ey * y), m = f(az * z), o = f(ez * z);
            const enter = Math.max(Math.max(Math.min(a, b), Math.min(d, e)), Math.min(m, o)), leave = Math.min(Math.min(Math.max(a, b), Math.max(d, e)), Math.max(m, o));
            if (enter <= leave && leave > SKIN - 1 && enter < -SKIN) dark[t] = dark[t]! | bit;
          }
        }
      }
      for (let t = 0; t < count; t++) glow[t] = f(glow[t]! + f(light[t]! * f(1 - bits(dark[t]!) / SAMPLES)));
    }
    for (let t = 0; t < count; t++) glow[t] = total[t]! > FAINT ? Math.min(f(glow[t]! / total[t]!), 1) : 1;

    for (let channel = 0; channel < 2; channel++) {
      const values = channel === 0 ? open : glow;
      // Points inside a solid are never seen, but filtering would pull their value into view, so they copy a visible neighbor.
      if (hidden > 0) {
        for (let t = 0; t < count; t++) if (inside[t]) values[t] = -1;
        for (let pass = 0; pass < 3; pass++) {
          copy.set(values.subarray(0, count));
          for (let j = 0, t = 0; j < h; j++) for (let i = 0; i < w; i++, t++) {
            if (copy[t]! >= 0) continue;
            let sum = 0, around = 0;
            if (i > 0 && copy[t - 1]! >= 0) { sum = f(sum + copy[t - 1]!); around++; }
            if (i < lastX && copy[t + 1]! >= 0) { sum = f(sum + copy[t + 1]!); around++; }
            if (j > 0 && copy[t - w]! >= 0) { sum = f(sum + copy[t - w]!); around++; }
            if (j < lastY && copy[t + w]! >= 0) { sum = f(sum + copy[t + w]!); around++; }
            if (around > 0) values[t] = f(sum / around);
          }
        }
        for (let t = 0; t < count; t++) if (values[t]! < 0) values[t] = 0.5;
      }
      for (let j = 0, t = 0; j < h; j++) for (let i = 0; i < w; i++, t++) out[((atY + j) * width + atX + i) * 2 + channel] = Math.floor(f(f(values[t]! * 255) + 0.5));
    }
  }
  return out;
}
