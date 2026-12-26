import { Vector3 } from 'three/webgpu';
import type { HomePlan, Staged } from '../scene/plan';
import { printAt, type PlacedPrint } from '../scene/prints/places';

/** Pick the largest printed illustration on this prop, by area on the
 * actual triangles. Never guess from a neighbouring book or the room ID. */
export function proofOf({ prints, batches }: HomePlan, { box: { min, max }, type }: Staged): PlacedPrint | null {
  if (!/print|page|paper|sheet|sketch|photo|board|bill|poster|notebook|letter|folder|card|planner/.test(type)) return null;
  const a = new Vector3(), b = new Vector3(), c = new Vector3();
  const area = new Map<PlacedPrint, number>();
  for (const { kind, ranges, positions, uvs, indices } of batches) {
    if (kind !== 'print') continue;
    const inside = (index: number): boolean => min.every((v,k) => {
      const x = positions[index*3+k]!;
      return x >= v-0.003 && x <= max[k]!+0.008;
    });
    for (const { start, count, bounds } of ranges) {
      if (min.some((v,k) => bounds.max[k]! < v-0.003 || bounds.min[k]! > max[k]!+0.008)) continue;
      for (let i=start; i<start+count; i+=3) {
        const x = indices[i]!, y = indices[i+1]!, z = indices[i+2]!;
        if (!inside(x) || !inside(y) || !inside(z)) continue;
        const picture = printAt(prints, uvs[x*2]!, uvs[x*2+1]!);
        if (!picture || picture.aspect < 0.25 || picture.aspect > 3) continue;
        a.fromArray(positions,x*3); b.fromArray(positions,y*3).sub(a); c.fromArray(positions,z*3).sub(a);
        area.set(picture, (area.get(picture) ?? 0) + b.cross(c).length()/2);
      }
    }
  }
  return [...area].sort((a,b) => b[1] - a[1])[0]?.[0] ?? null;
}
/** The picture of a staged thing of a kind: that of this scene, or of another. Null: it has none. */
export function pictureOf(plan: HomePlan, scene: string, type: string): PlacedPrint | null {
  const all = Object.entries(plan.staged ?? {}).sort(([a], [b]) => Number(b === scene) - Number(a === scene)).flatMap(([, list]) => list), found = all.find((s) => s.type === type);
  return found ? proofOf(plan, found) : null;
}
