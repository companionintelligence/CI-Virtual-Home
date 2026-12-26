import { METRIC } from '../../../core/units';
import type { Fit } from './holes';
import { part, small } from './joinery';
import { division, frameHole, headLevel, sash } from './windows';

/** Taller ones have a fixed light over their leaves. */
const HIGH = METRIC.doorHeight + 0.7;
/** Leaves folded all the way still stand a little aslant. */
const STACKED = 83;

/** A wall of glazed leaves, hinged to one another in pairs. They hang from a track in its head and fold together outside, at one side or at both. */
export function foldingWall(fit: Fit): void {
  const { b, w, h, head, mid, hole, yard, zone, house } = fit, { leaves = Math.max(2, Math.round(w / 0.85)), to = 'left', open = 1 } = hole.opening?.folding ?? {}, f = 0.05, x0 = -w / 2 + f, x1 = w / 2 - f, high = h > HIGH ? METRIC.doorHeight + 0.3 : h - f, wide = (x1 - x0) / leaves, angle = Math.max(0, Math.min(1, open)) * STACKED;
  frameHole(fit, f, { deep: 0.06 });
  if (h > HIGH) { division(fit, x0, x1, high, high + 0.05, false, 0.058); sash(fit, x0, x1, high + 0.05, head.inset(f), { width: 0.012, z: mid, deep: 0.03 }); }
  // A flush track takes the pins of the leaves.
  const rail = b.batch(yard, { finish: 'aluminium', color: '#9a9c9e' });
  for (const z of [-0.012, 0.012]) part(b, rail, [x0, f, mid + z - 0.003], [x1, f + 0.006, mid + z + 0.003], { skip: ['B', 'E', 'W'] });
  const left = to === 'left' ? leaves : to === 'right' ? 0 : Math.floor(leaves / 4) * 2, along = Math.cos(angle * Math.PI / 180) * wide, metal = b.batch(zone, house.palette.metal);
  const leaf = (x: number, z: number, turn: number, handle: boolean): void => b.place([x, 0, mid + z], turn, () => {
    sash(fit, 0.003, wide - 0.003, f + 0.01, headLevel(high - 0.003), { width: 0.055, z: 0, deep: 0.026, foot: 0.09, grid: hole.opening?.grid ?? 'none' });
    small(b, metal, (hinge) => { for (const y of [0.3, high / 2, high - 0.25]) b.cylinder(hinge, [0, y - 0.045, 0.03], [0, y + 0.045, 0.03], 0.008, { segments: 7 }); });
    if (handle) small(b, metal, (grip) => { part(b, grip, [wide - 0.04, 0.98, -0.036], [wide - 0.018, 1.16, -0.026], { bevel: 0.003 }); part(b, grip, [wide - 0.13, 1.06, -0.062], [wide - 0.02, 1.08, -0.046], { bevel: 0.004 }); part(b, grip, [wide - 0.036, 1.06, -0.05], [wide - 0.022, 1.08, -0.03], { skip: ['N', 'S'] }); });
  });
  // Pins stay on the line of the track; every other joint swings out from it.
  const fold = (from: number, count: number, way: 1 | -1): void => {
    for (let k = 0; k < count; k++) {
      const out = k % 2 === 0, start = from + way * k * along, z = out ? 0 : Math.sin(angle * Math.PI / 180) * wide;
      if (way > 0) leaf(start, z, out ? -angle : angle, k === count - 1);
      else leaf(start - along, out ? Math.sin(angle * Math.PI / 180) * wide : 0, out ? angle : -angle, false);
    }
    const reach = Math.max(0.1, count * along);
    if (count > 0) b.collider([way > 0 ? from : from - reach, 0, mid - 0.04], [way > 0 ? from + reach : from, high, mid + 0.06 + Math.sin(angle * Math.PI / 180) * wide]);
  };
  fold(x0, left, 1); fold(x1, leaves - left, -1);
}
