import { expect, it } from 'vitest';
import { Color, Vector3 } from 'three/webgpu';
import { RoomAir, inShaft } from '../src/scene/RoomAir';
import type { HomePlan } from '../src/scene/plan';
import type { Beam } from '../src/scene/Sunbeams';

const beam: Beam = { center: [0,1.6,0], right: [1,0,0], halfWidth: 1, halfHeight: 0.6, strength: 1, floor: 0,
  rows: [0.8,1,1.5,1.9], columns: [1,1.1,1.4,1.2] };
const sun = new Vector3(0,0.8,0.6);
it('dust stays inside illuminated strips and repeats at a given time', () => {
  const p = new Vector3();
  for (let i=0; i<64; i++) {
    const alpha = inShaft(beam, sun, i, 7.3, p), first = p.clone();
    const depth = -p.z / sun.z;
    expect(p.y).toBeGreaterThan(beam.floor);
    expect(depth).toBeLessThan(beam.columns[Math.floor((p.x+1)*2)]!);
    expect(depth).toBeLessThan(beam.rows[Math.floor(((p.y+depth*sun.y-1.6)/0.6+1)*2)]!);
    inShaft(beam,sun,i,33,p);
    expect(inShaft(beam,sun,i,7.3,p)).toBe(alpha);
    expect(p).toEqual(first);
  }
});

it('bounds particles on the lowest tier and removes them from open or distant views', () => {
  const air = new RoomAir({ plants: [], luminaires: [] } as unknown as HomePlan, () => 0, 6);
  const update = (at: Vector3, open: boolean) => air.update(3,at,sun,0.9,Array(30).fill(beam),open,new Color(),0);
  update(new Vector3(),false);
  expect(air.mesh.visible).toBe(true);
  expect(air.mesh.geometry.instanceCount).toBeLessThanOrEqual(96);
  update(new Vector3(),true);
  expect(air.mesh.visible).toBe(false);
  update(new Vector3(0,0,100),false);
  expect(air.mesh.geometry.instanceCount).toBe(0);
  air.dispose();
});
