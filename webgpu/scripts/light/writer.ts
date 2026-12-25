import { Coder, MODELS, PLAIN, WIDE } from '../../src/light/coder';
import { MESH } from '../../src/light/planes';

/** What a bit is worth, as the square of an error in steps: at vertices, and on charts, whose steps are finer. */
const WORTH = { mesh: 0.16, chart: 0.3 };

/** The other end of `Reader`. */
export class Writer extends Coder {
  private readonly bytes: number[] = [];
  private low = 0;
  /** The last byte that a carry can still change, and how many bytes of 255 follow it. */
  private held = -1;
  private full = 0;

  get length(): number { return this.bytes.length; }

  /** Bits that a number takes with what is known now. */
  private cost(model: number, value: number): number {
    const toll = (at: number, bit: boolean): number => { const share = (this.quick[at]! + this.slow[at]! >> 5) / 4096; return -Math.log2(bit ? share : 1 - share); }, at = model * WIDE, wanted = Math.abs(value);
    if (wanted === 0) return toll(at, false);
    let sum = toll(at, true) + toll(MODELS * WIDE + this.lean, value < 0);
    for (let size = 1; size < PLAIN; size++) { sum += toll(at + (size < 7 ? size : 7), wanted > size); if (wanted === size) return sum; }
    return sum + 2 * Math.log2(wanted - PLAIN + 1) + 1;
  }

  /** The number of steps for something that is `off` steps away: the nearest, or the next smaller one, or none where that saves more than it spoils. */
  pick(model: number, off: number): number {
    const near = Math.round(off);
    if (near === 0) return 0;
    const worth = model < MESH ? WORTH.mesh : WORTH.chart;
    let best = 0, least = off * off + worth * this.cost(model, 0);
    for (const q of near === 1 || near === -1 ? [near] : [near - Math.sign(near), near]) { const price = (off - q) ** 2 + worth * this.cost(model, q); if (price < least) { least = price; best = q; } }
    return best;
  }

  protected split(bound: number, bit: boolean): boolean {
    if (bit) this.range = bound; else { this.low += bound; this.range -= bound; }
    while (this.range < 0x800000) { this.range <<= 8; this.shift(); }
    return bit;
  }

  private shift(): void {
    const carry = this.low >= 0x80000000 ? 1 : 0;
    if (carry === 1 || this.low < 0x7f800000) {
      if (this.held >= 0) this.bytes.push(this.held + carry & 255);
      for (; this.full > 0; this.full--) this.bytes.push(255 + carry & 255);
      this.held = Math.floor(this.low / 0x800000) & 255;
    } else this.full++;
    this.low = this.low % 0x800000 * 256;
  }

  finish(): Uint8Array {
    for (let i = 0; i < 5; i++) this.shift();
    // The first byte holds seven bits, which puts the others in step with a reader that holds 31.
    const out = new Uint8Array(this.bytes.length + 1);
    this.bytes.forEach((b, i) => { out[i]! |= b >> 1; out[i + 1] = (b & 1) << 7; });
    return out;
  }
}
