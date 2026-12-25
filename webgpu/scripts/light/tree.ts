/** Numbers per node: the least x, y and z of its four children, the greatest, then as whole numbers where each child lies, and four that are not used. */
export const NODE = 32;
const BINS = 16;

/**
 * Boxes sorted into a tree for casting rays through them, four to a node. A child is another node when its link is 0 or more; else `-1 - link` is a group of up to
 * four things that lie together. `order` lists them, four places to a group, -1 where one has fewer.
 */
export interface Tree { nodes: Float32Array; order: Int32Array }

/** `boxes` holds min and max of each thing, six numbers in a row. */
export function growTree(boxes: Float32Array): Tree {
  const count = boxes.length / 6, order = Int32Array.from({ length: count }, (_, i) => i);
  // First a tree of pairs: per node the boxes of its two children, and where they lie: another node, or below zero a run of up to four things.
  const pairs = new Float32Array(Math.max(1, count) * 12), links = new Float64Array(Math.max(1, count) * 2), tasks: number[] = [];
  const low = new Float64Array(BINS * 3), high = new Float64Array(BINS * 3), many = new Int32Array(BINS), right = new Float64Array(BINS), min = [0, 0, 0], max = [0, 0, 0], from = [0, 0, 0], to = [0, 0, 0];
  const area = (a: ArrayLike<number>, b: ArrayLike<number>): number => { const x = b[0]! - a[0]!, y = b[1]! - a[1]!, z = b[2]! - a[2]!; return x < 0 ? 0 : x * y + y * z + z * x; };
  let made = 1;
  const place = (first: number, last: number, slot: number): void => {
    min.fill(Infinity); max.fill(-Infinity); from.fill(Infinity); to.fill(-Infinity);
    for (let i = first; i < last; i++) for (let k = 0, o = order[i]! * 6; k < 3; k++) {
      const a = boxes[o + k]!, b = boxes[o + 3 + k]!, c = a + b;
      if (a < min[k]!) min[k] = a; if (b > max[k]!) max[k] = b; if (c < from[k]!) from[k] = c; if (c > to[k]!) to[k] = c;
    }
    for (let k = 0; k < 3; k++) { pairs[slot * 6 + k] = min[k]!; pairs[slot * 6 + 3 + k] = max[k]!; }
    const n = last - first;
    if (n <= 4) { links[slot] = -1 - (first * 8 + n); return; }
    let best = Infinity, axis = -1, cut = 0;
    for (let k = 0; k < 3; k++) {
      const wide = to[k]! - from[k]!;
      if (!(wide > 1e-7)) continue;
      low.fill(Infinity); high.fill(-Infinity); many.fill(0);
      const per = BINS * 0.9999 / wide;
      for (let i = first; i < last; i++) {
        const o = order[i]! * 6, bin = (boxes[o + k]! + boxes[o + 3 + k]! - from[k]!) * per | 0, at = bin * 3;
        many[bin]!++;
        for (let c = 0; c < 3; c++) { if (boxes[o + c]! < low[at + c]!) low[at + c] = boxes[o + c]!; if (boxes[o + 3 + c]! > high[at + c]!) high[at + c] = boxes[o + 3 + c]!; }
      }
      const a = [Infinity, Infinity, Infinity], b = [-Infinity, -Infinity, -Infinity], join = (bin: number): void => { for (let c = 0; c < 3; c++) { a[c] = Math.min(a[c]!, low[bin * 3 + c]!); b[c] = Math.max(b[c]!, high[bin * 3 + c]!); } };
      for (let bin = BINS - 1, held = 0; bin > 0; bin--) { join(bin); held += many[bin]!; right[bin] = (held + 3 >> 2) * area(a, b); }
      a.fill(Infinity); b.fill(-Infinity);
      for (let bin = 0, held = 0; bin < BINS - 1; bin++) {
        join(bin); held += many[bin]!;
        if (held === 0 || held === n) continue;
        const cost = (held + 3 >> 2) * area(a, b) + right[bin + 1]!;
        if (cost < best) { best = cost; axis = k; cut = from[k]! + (bin + 1) / per; }
      }
    }
    let middle = first;
    if (axis >= 0) for (let i = first; i < last; i++) { const o = order[i]! * 6; if (boxes[o + axis]! + boxes[o + 3 + axis]! < cut) { const t = order[i]!; order[i] = order[middle]!; order[middle++] = t; } }
    if (middle === first || middle === last) middle = (first + last) >> 1;
    links[slot] = made;
    tasks.push(first, middle, made * 2, middle, last, made * 2 + 1);
    made++;
  };
  pairs.fill(Infinity, 0, 12); links.fill(-1);
  if (count > 0) place(0, count, 0);
  while (tasks.length > 0) { const slot = tasks.pop()!, last = tasks.pop()!, first = tasks.pop()!; place(first, last, slot); }

  // Then a node takes in the children of its largest children until it has four.
  const nodes: number[] = [], sorted: number[] = [], open: [number, number[]][] = [[0, [0]]], size = (slot: number): number => area(pairs.subarray(slot * 6, slot * 6 + 3), pairs.subarray(slot * 6 + 3, slot * 6 + 6));
  let nodeCount = 1;
  while (open.length > 0) {
    const [at, slots] = open.pop()!;
    while (slots.length < 4) {
      let widest = -1;
      slots.forEach((slot, i) => { if (links[slot]! > 0 && (widest < 0 || size(slot) > size(slots[widest]!))) widest = i; });
      if (widest < 0) break;
      const [slot] = slots.splice(widest, 1) as [number];
      slots.push(links[slot]! * 2, links[slot]! * 2 + 1);
    }
    for (let i = 0; i < 4; i++) {
      const slot = slots[i], o = at * NODE + i;
      for (let k = 0; k < 6; k++) {
        const v = slot === undefined || (count === 0) ? (k < 3 ? Infinity : -Infinity) : pairs[slot * 6 + k]!;
        // A little larger, to make up for rounding.
        nodes[o + k * 4] = Number.isFinite(v) ? v + (k < 3 ? -1 : 1) * (1e-5 + Math.abs(v) * 5e-7) : v;
      }
      let link = -1;
      if (slot !== undefined && count > 0) {
        if (links[slot]! > 0) { link = nodeCount++; open.push([link, [links[slot]! * 2, links[slot]! * 2 + 1]]); }
        else { const run = -1 - links[slot]!, first = Math.floor(run / 8); link = -1 - sorted.length / 4; for (let k = 0; k < 4; k++) sorted.push(k < run % 8 ? order[first + k]! : -1); }
      }
      nodes[o + 24] = link; nodes[o + 28] = 0;
    }
  }
  const out = Float32Array.from(nodes), whole = new Int32Array(out.buffer);
  for (let n = 0; n < nodeCount; n++) for (let i = 24; i < 28; i++) whole[n * NODE + i] = nodes[n * NODE + i]!;
  return { nodes: out, order: Int32Array.from(sorted) };
}
