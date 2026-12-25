/** The leaves, petals and stalks of one plant, as numbers in single precision. */
export interface BladeInput {
  /**
   * Per blade `BLADE` numbers. Its own: where it starts, the unit vector it points along, the way its upper side faces, the outward direction of
   * the crown there, its color, its length, its width and how much light reaches it. From `LOOK` on, those of its kind: the crown's share in its
   * shading, the light at its foot against its tip, its color's own factor at the foot, what a color is multiplied by before it is stored, how far
   * it curves and folds in radians, how far the wind moves foot and tip as shares of the most that can be stored, its outline and the one that
   * stands in for it from afar, the lowest byte of its last word, and what it is: `MASS` when it is one of very many, plus `FINE` when stand-ins
   * leave it out.
   */
  blades: Float32Array; count: number;
  /** Per quad of an outline `QUAD` numbers, four of each: how far along the blade a corner is, the same held to 0-1, its half width with its side as the sign, without, and which half of a folded blade it is on; then the upper half of its last word, as an integer. */
  quads: Float32Array;
  /** Per outline: its first quad, how many it has, and 1 when it is long and only grows wider. */
  outlines: Int32Array;
}
export interface BladeLevel {
  /** Draws stand-ins, flatter on the crown the larger they are. */ simple: boolean;
  /** Share of ordinary blades that is drawn, and how much larger they are. */ few: number; widen: number;
  /** The same for those that are one of very many. */ many: number; grow: number;
}
export const BLADE = 32, LOOK = 18, QUAD = 24, MASS = 1, FINE = 2;

/** Words of an empty mesh are four a vertex, sixteen a quad. */
const WORDS = 16, GOLDEN = 0.6180339887;
const f = Math.fround;
/** A cross product shorter than this has no direction to speak of, a blade this straight is drawn straight, and one this far off the crown's surface shows its upper side. */
const LEAST = f(1e-3);
/** What flattening does: how much of it an enlarged blade gets and the most, how upright a blade is left as it is, and what it adds to the crown's share of the shading, which has a limit. */
const FLAT = f(0.3), FLATTEST = f(0.75), UPRIGHT = f(0.1), LEANS = f(0.3), LEANEST = f(0.92);
const STEEP = f(0.8), TINY = f(1e-6);
const S1 = f(-1 / 6), S2 = f(1 / 120), S3 = f(-1 / 5040), S4 = f(1 / 362880), C2 = f(1 / 24), C3 = f(-1 / 720), C4 = f(1 / 40320), C5 = f(-1 / 3628800);
/** 0 to 1 as 0 to 255. */
const byte = (v: number): number => Math.floor(f(f(Math.min(Math.max(v, 0), 1) * 255) + 0.5));
const step = (v: number): number => Math.floor(Math.min(Math.max(f(f(v * STEPS) + 0.5), 0), 65535));
/** Sixteen bits over the 16 m a plant may measure. */
const STEPS = f(65535 / 16);

/**
 * Draws blades as quads, in the packed form of meshlets.ts. This is the twin of blades.as.ts for engines without WebAssembly SIMD: the same steps
 * in the same order and in single precision, so both give the same words. Change them together.
 */
export function drawBladesPlain({ blades, count, quads, outlines }: BladeInput, { simple, few, widen, many, grow }: BladeLevel): Uint32Array<ArrayBuffer> {
  let words = new Uint32Array(count * WORDS), end = 0, ordinary = 0, mass = 0, sine = 0, sagitta = 0;
  /** The sine of an angle, and one less its cosine, by way of half of it. */
  const bow = (a: number): void => {
    const h = f(a * 0.5), q = f(h * h), s = f(h * f(1 + f(q * f(S1 + f(q * f(S2 + f(q * f(S3 + f(q * S4)))))))));
    const c = f(1 + f(q * f(-0.5 + f(q * f(C2 + f(q * f(C3 + f(q * f(C4 + f(q * C5)))))))))), twice = f(s + s);
    sine = f(twice * c); sagitta = f(twice * s);
  };
  for (let b = 0; b < count * BLADE; b += BLADE) {
    const what = blades[b + 31]!, massed = (what & MASS) !== 0;
    if (simple && (what & FINE) !== 0) continue;
    // The golden ratio spreads what is kept evenly over the order of growth.
    const turn = (massed ? mass++ : ordinary++) * GOLDEN, size = f(massed ? grow : widen);
    if (turn - Math.floor(turn) >= (massed ? many : few)) continue;
    const dx = blades[b + 3]!, dy = blades[b + 4]!, dz = blades[b + 5]!, ux = blades[b + 6]!, uy = blades[b + 7]!, uz = blades[b + 8]!, cx = blades[b + 9]!, cy = blades[b + 10]!, cz = blades[b + 11]!;
    let wx = f(f(dy * uz) - f(dz * uy)), wy = f(f(dz * ux) - f(dx * uz)), wz = f(f(dx * uy) - f(dy * ux)), l = f(Math.sqrt(f(f(f(wx * wx) + f(wy * wy)) + f(wz * wz))));
    if (l <= LEAST) {
      if (Math.abs(dx) < STEEP) { wx = 0; wy = dz; wz = -dy; } else { wx = dy; wy = -dx; wz = 0; }
      l = f(Math.sqrt(f(f(f(wx * wx) + f(wy * wy)) + f(wz * wz))));
    }
    l = f(1 / l); wx = f(wx * l); wy = f(wy * l); wz = f(wz * l);
    // Enlarged leaves lie flatter on the crown, which keeps its outline smooth.
    const flat = simple ? Math.min(f(f(size - 1) * FLAT), FLATTEST) : 0;
    if (flat > 0) {
      const own = f(1 - flat), ox = f(f(f(f(wy * dz) - f(wz * dy)) * own) + f(cx * flat)), oy = f(f(f(f(wz * dx) - f(wx * dz)) * own) + f(cy * flat)), oz = f(f(f(f(wx * dy) - f(wy * dx)) * own) + f(cz * flat));
      const tx = f(f(dy * oz) - f(dz * oy)), ty = f(f(dz * ox) - f(dx * oz)), tz = f(f(dx * oy) - f(dy * ox)), m = f(Math.sqrt(f(f(f(tx * tx) + f(ty * ty)) + f(tz * tz))));
      if (m > f(f(Math.sqrt(f(f(f(ox * ox) + f(oy * oy)) + f(oz * oz)))) * UPRIGHT)) { l = f(1 / m); wx = f(tx * l); wy = f(ty * l); wz = f(tz * l); }
    }
    const fx = f(f(wy * dz) - f(wz * dy)), fy = f(f(wz * dx) - f(wx * dz)), fz = f(f(wx * dy) - f(wy * dx));
    const o = blades[b + (simple ? 29 : 28)]! * 3, long = outlines[o + 2] === 1, first = outlines[o]!, last = first + outlines[o + 1]!;
    // Long blades grow wider only, or a thinned tuft would also grow taller.
    const length = long ? blades[b + 15]! : f(blades[b + 15]! * size), width = f(f(blades[b + 16]! * 0.5) * (long ? Math.min(f(size * size), 3) : size));
    const lean = Math.min(f(blades[b + 18]! + f(flat * LEANS)), LEANEST), rest = f(1 - lean), own = f(f(f(fx * cx) + f(fy * cy)) + f(fz * cz)) < -LEAST ? -rest : rest, crownX = f(cx * lean), crownY = f(cy * lean), crownZ = f(cz * lean);
    bow(blades[b + 25]!);
    const foldSin = sine, foldCos = f(1 - sagitta), across = f(width * foldCos), raised = f(width * foldSin), bend = blades[b + 24]!, straight = Math.abs(bend) <= LEAST, per = straight ? 0 : f(1 / bend);
    const shade = blades[b + 17]!, dim = f(shade * blades[b + 19]!), lift = f(shade - dim), scale = blades[b + 23]!, red = f(blades[b + 12]! * scale), green = f(blades[b + 13]! * scale), blue = f(blades[b + 14]! * scale);
    const red0 = f(red * blades[b + 20]!), green0 = f(green * blades[b + 21]!), blue0 = f(blue * blades[b + 22]!), red1 = f(red - red0), green1 = f(green - green0), blue1 = f(blue - blue0), sway = blades[b + 26]!, swing = f(blades[b + 27]! - sway), kind = blades[b + 30]!;
    const ax = f(blades[b]! + 8), ay = f(blades[b + 1]! + 2), az = f(blades[b + 2]! + 8);
    if (end + (last - first) * WORDS > words.length) { const more = new Uint32Array(words.length * 2 + (last - first) * WORDS); more.set(words); words = more; }
    for (let q = first * QUAD; q < last * QUAD; q += QUAD) for (let i = q; i < q + 4; i++, end += 4) {
      const t = quads[i]!, k = quads[i + 4]!, half = quads[i + 16]!;
      if (straight) { sine = 0; sagitta = 0; } else bow(f(bend * t));
      const cos = f(1 - sagitta), along = f((straight ? t : f(sine * per)) * length), drop = f(f(sagitta * per) * length), out = f(quads[i + 8]! * across), up = f(quads[i + 12]! * raised), part = f(half * foldSin);
      const nx = f(f(fx * cos) + f(dx * sine)), ny = f(f(fy * cos) + f(dy * sine)), nz = f(f(fz * cos) + f(dz * sine));
      const x = f(f(f(ax + f(f(dx * along) - f(fx * drop))) + f(wx * out)) + f(nx * up)), y = f(f(f(ay + f(f(dy * along) - f(fy * drop))) + f(wy * out)) + f(ny * up)), z = f(f(f(az + f(f(dz * along) - f(fz * drop))) + f(wz * out)) + f(nz * up));
      const hx = f(f(f(f(nx * foldCos) - f(wx * part)) * own) + crownX), hy = f(f(f(f(ny * foldCos) - f(wy * part)) * own) + crownY), hz = f(f(f(f(nz * foldCos) - f(wz * part)) * own) + crownZ);
      // Octahedral normal, folded over the diagonal for the lower half.
      const sum = f(0.5 / Math.max(f(f(Math.abs(hx) + Math.abs(hy)) + Math.abs(hz)), TINY)), px = f(hx * sum), pz = f(hz * sum), low = hy < 0;
      const u = low ? (px < 0 ? -f(0.5 - Math.abs(pz)) : f(0.5 - Math.abs(pz))) : px, v = low ? (pz < 0 ? -f(0.5 - Math.abs(px)) : f(0.5 - Math.abs(px))) : pz;
      words[end] = step(x) | step(y) << 16;
      words[end + 1] = step(z) | byte(f(u + 0.5)) << 16 | byte(f(v + 0.5)) << 24;
      words[end + 2] = byte(f(Math.sqrt(Math.max(f(red0 + f(red1 * k)), 0)))) | byte(f(Math.sqrt(Math.max(f(green0 + f(green1 * k)), 0)))) << 8 | byte(f(Math.sqrt(Math.max(f(blue0 + f(blue1 * k)), 0)))) << 16 | byte(f(sway + f(swing * f(k * k)))) << 24;
      words[end + 3] = kind | byte(f(dim + f(lift * k))) << 8 | quads[i + 20]! << 16;
    }
  }
  return words.slice(0, end);
}
