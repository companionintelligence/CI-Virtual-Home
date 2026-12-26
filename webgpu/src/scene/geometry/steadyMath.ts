/**
 * The curves of `Math`, the same to the last digit in every browser. The language leaves their last digits to each browser, and a plan hangs on them: where two
 * lengths are equal but for these, one browser would cut a wall along the other diagonal, and light worked out beforehand would no longer fit. Sums, products,
 * quotients and square roots are the same everywhere, so everything here is made of those. The results lie within two units in the last place of the true ones.
 */

/** π / 2 in parts: the first two are so short that their products with whole numbers up to a million are exact. */
const QUARTER_A = 1.5707963267341256, QUARTER_B = 6.077100506303966e-11, QUARTER_C = 2.0222662487959506e-21, HALF_PI = Math.PI / 2;
/** What `Math.PI` and its half lack. */
const PI_REST = 1.2246467991473532e-16, HALF_REST = 6.123233995736766e-17;
/** The natural logarithm of 2 in two parts, the first of them short. */
const LN2_A = 0.6931471803691238, LN2_B = 1.9082149292705877e-10;
/** Angles whose tangents are 0, 1/8, 2/8 to 1. */
const ARCS = Float64Array.of(0, 0.12435499454676144, 0.24497866312686414, 0.35877067027057225, 0.4636476090008061, 0.5585993153435624, 0.6435011087932844, 0.7188299996216245, 0.7853981633974483);
const number = new Float64Array(1), halves = new Uint32Array(number.buffer);

const quarters = (x: number): number => Math.round(x * 0.6366197723675814);
const rest = (x: number, n: number): number => x - n * QUARTER_A - n * QUARTER_B - n * QUARTER_C;
/** Sine and cosine of an angle between -π / 4 and π / 4. */
const sine = (r: number): number => { const z = r * r; return r + r * z * (-1 / 6 + z * (1 / 120 + z * (-1 / 5040 + z * (1 / 362880 + z * (-1 / 39916800 + z * (1 / 6227020800 + z * (-1 / 1307674368000 + z * (1 / 355687428096000)))))))); };
const cosine = (r: number): number => { const z = r * r, near = 1 - z / 2; return near + (1 - near - z / 2 + z * z * (1 / 24 + z * (-1 / 720 + z * (1 / 40320 + z * (-1 / 3628800 + z * (1 / 479001600 + z * (-1 / 87178291200 + z * (1 / 20922789888000)))))))); };

function sin(x: number): number {
  if (x === 0) return x;
  const n = quarters(x), r = rest(x, n), v = n & 1 ? cosine(r) : sine(r);
  return n & 2 ? -v : v;
}

function cos(x: number): number {
  const n = quarters(x), r = rest(x, n), v = n & 1 ? sine(r) : cosine(r);
  return n + 1 & 2 ? -v : v;
}

function tan(x: number): number {
  if (x === 0) return x;
  const n = quarters(x), r = rest(x, n);
  return n & 1 ? -cosine(r) / sine(r) : sine(r) / cosine(r);
}

const isMinus = (v: number): boolean => v < 0 || (v === 0 && 1 / v < 0);

function atan2(y: number, x: number): number {
  const w = Math.abs(x), h = Math.abs(y), steep = h > w, t = w === h ? (w === 0 ? 0 : 1) : steep ? w / h : h / w, k = Math.round(t * 8), c = k / 8, u = (t - c) / (1 + t * c), z = u * u;
  let a = ARCS[k]! + (u + u * z * (-1 / 3 + z * (1 / 5 + z * (-1 / 7 + z * (1 / 9 + z * (-1 / 11 + z * (1 / 13)))))));
  if (steep) a = HALF_PI - a + HALF_REST;
  if (isMinus(x)) a = Math.PI - a + PI_REST;
  return isMinus(y) ? -a : a;
}

const atan = (x: number): number => atan2(x, 1), asin = (x: number): number => atan2(x, Math.sqrt((1 - x) * (1 + x))), acos = (x: number): number => atan2(Math.sqrt((1 - x) * (1 + x)), x);

/** The sum of x^n / n! from n = 2 on, for x between -0.35 and 0.35. */
const growth = (x: number): number => x * x * (1 / 2 + x * (1 / 6 + x * (1 / 24 + x * (1 / 120 + x * (1 / 720 + x * (1 / 5040 + x * (1 / 40320 + x * (1 / 362880 + x * (1 / 3628800 + x * (1 / 39916800 + x * (1 / 479001600 + x * (1 / 6227020800))))))))))));

function exp(x: number): number {
  if (!(x > -700)) return x <= -700 ? 0 : NaN;
  if (x > 709) return x > 709.782712893384 ? Infinity : exp(x / 2) * exp(x / 2);
  const k = Math.round(x * 1.4426950408889634), a = x - k * LN2_A, r = a - k * LN2_B;
  halves[0] = 0; halves[1] = k + 1023 << 20;
  return (1 + (r + growth(r))) * number[0]!;
}

const expm1 = (x: number): number => (x === 0 ? x : Math.abs(x) < 0.35 ? x + growth(x) : exp(x) - 1), sinh = (x: number): number => { const up = expm1(Math.abs(x)), v = (up + up / (up + 1)) / 2; return isMinus(x) ? -v : v; };

function log(x: number): number {
  if (!(x > 0)) return x === 0 ? -Infinity : NaN;
  if (x < 1e-300) return log(x * 1e100) - 230.25850929940458;
  if (x === Infinity) return x;
  number[0] = x;
  let k = (halves[1]! >>> 20) - 1023;
  halves[1] = halves[1]! & 0xfffff | 0x3ff00000;
  let m = number[0]!;
  if (m > 1.4142135623730951) { m /= 2; k++; }
  const s = (m - 1) / (m + 1), z = s * s;
  return k * LN2_A + (2 * s + (2 * s * z * (1 / 3 + z * (1 / 5 + z * (1 / 7 + z * (1 / 9 + z * (1 / 11 + z * (1 / 13 + z * (1 / 15 + z * (1 / 17 + z * (1 / 19 + z * (1 / 21 + z * (1 / 23))))))))))) + k * LN2_B));
}

function cbrt(x: number): number {
  if (x === 0 || !Number.isFinite(x)) return x;
  const w = Math.abs(x), y = exp(log(w) / 3), v = y - (y * y * y - w) / (3 * y * y);
  return x < 0 ? -v : v;
}

function pow(x: number, y: number): number {
  if (y === 0.5) return Math.sqrt(x);
  if (Number.isInteger(y) && Math.abs(y) <= 64) {
    let out = 1, square = x;
    for (let n = Math.abs(y); n > 0; n >>= 1, square *= square) if (n & 1) out *= square;
    return y < 0 ? 1 / out : out;
  }
  return x === 0 ? (y > 0 ? 0 : y < 0 ? Infinity : NaN) : exp(y * log(x));
}

/** Metres, not galaxies: the squares never overflow. */
function hypot(a = 0, b = 0, c = 0, ...more: number[]): number {
  let sum = a * a + b * b + c * c;
  for (let i = 0; i < more.length; i++) sum += more[i]! * more[i]!;
  return Math.sqrt(sum);
}

const CURVES = { sin, cos, tan, asin, acos, atan, atan2, exp, expm1, sinh, log, cbrt, pow, hypot };

/** Runs `build` with these curves in the place of the browser's own. */
export function steadily<T>(build: () => T): T {
  const own = Object.fromEntries((Object.keys(CURVES) as (keyof typeof CURVES)[]).map((name) => [name, Math[name]]));
  Object.assign(Math, CURVES);
  try { return build(); } finally { Object.assign(Math, own); }
}
