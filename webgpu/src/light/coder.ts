/** A model is a set of chances that a bit is set, learned while coding: the mean of a quick guess and a slow one. */
export const MODELS = 400;
export const WIDE = 9, PLAIN = 15;
const QUICK = 3, SLOW = 7;

/** An arithmetic coder of whole numbers. It gives back what it codes, so a reader and a writer can run the very same code. */
export abstract class Coder {
  protected readonly quick = new Uint16Array(MODELS * WIDE + 3).fill(32768);
  protected readonly slow = new Uint16Array(MODELS * WIDE + 3).fill(32768);
  /** 23 to 31 bits. */
  protected range = 0x7fffffff;
  /** Whether the last number was zero, below it or above. */
  protected lean = 0;

  /** Codes one bit whose chance to be set is the share that `bound` has of the range. */
  protected abstract split(bound: number, bit: boolean): boolean;

  private learned(at: number, bit: boolean): boolean {
    const { quick, slow } = this, q = quick[at]!, s = slow[at]!, set = this.split((this.range >>> 12) * (q + s >>> 5), bit);
    if (set) { quick[at] = q + (65536 - q >> QUICK); slow[at] = s + (65536 - s >> SLOW); } else { quick[at] = q - (q >> QUICK); slow[at] = s - (s >> SLOW); }
    return set;
  }
  private even(bit: boolean): boolean { return this.split(this.range >>> 1, bit); }

  /** Zero, then the sign, then the size one by one; long ones by their number of digits. */
  number(model: number, value: number): number {
    const at = model * WIDE;
    if (!this.learned(at, value !== 0)) { this.lean = 0; return 0; }
    const minus = this.learned(MODELS * WIDE + this.lean, value < 0), wanted = Math.abs(value);
    let size = 1;
    while (size < PLAIN && this.learned(at + (size < 7 ? size : 7), wanted > size)) size++;
    if (size === PLAIN) {
      const rest = wanted - PLAIN;
      let digits = 0, low = 0;
      while (digits < 15 && this.learned(at + 8, rest >= (2 << digits) - 1)) digits++;
      for (let k = digits - 1; k >= 0; k--) if (this.even((rest + 1 >> k & 1) === 1)) low |= 1 << k;
      size += (1 << digits) - 1 + low;
    }
    this.lean = minus ? 1 : 2;
    return minus ? -size : size;
  }
}

export class Reader extends Coder {
  private code = 0;
  private at = 0;

  constructor(private readonly bytes: Uint8Array) {
    super();
    while (this.at < 4) this.code = this.code << 8 | (bytes[this.at++] ?? 0);
  }

  protected split(bound: number): boolean {
    const set = this.code < bound;
    if (set) this.range = bound; else { this.code -= bound; this.range -= bound; }
    while (this.range < 0x800000) { this.range <<= 8; this.code = this.code << 8 | (this.bytes[this.at++] ?? 0); }
    return set;
  }
}
