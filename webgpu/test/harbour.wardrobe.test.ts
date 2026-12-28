import { residents } from '@opencompanion/harbour';
import { Bone, Group, Mesh, Vector3 } from 'three/webgpu';
import { expect, it, vi } from 'vitest';
import { dressResident } from '../src/harbour/wardrobe';

it('anchors a unique, single-draw accessory to each rig, even in tabletop scale', () => {
  const names = new Set<string>();
  for (const id of residents) {
    const parent = new Group(), actor = new Group(), head = new Bone(), spine = new Bone();
    parent.scale.setScalar(0.035);
    parent.position.set(2, -1, 3);
    parent.rotation.y = 2;
    parent.add(actor);
    spine.name = 'Bip01_Spine2';
    head.name = 'Bip01_Head';
    actor.add(spine);
    spine.add(head);
    head.rotation.z = 0.55;
    for (const x of [-1, 1]) {
      const eye = new Bone();
      eye.name = 'Bip01_' + (x === 1 ? 'L' : 'R') + 'Eye';
      eye.position.set(x * 0.03, 0.09, 0.08);
      head.add(eye);
    }
    const release = dressResident(id, actor);
    const pieces: Mesh[] = [];
    actor.traverse(node => { if (node instanceof Mesh) pieces.push(node); });
    expect(pieces).toHaveLength(1);
    const [piece] = pieces;
    names.add(piece.name);
    piece.geometry.computeBoundingSphere();
    expect(piece.geometry.boundingSphere!.radius).toBeLessThan(0.27);
    expect(piece.geometry.index!.count / 3).toBeLessThan(3500);
    expect(piece.getWorldScale(new Vector3()).x).toBeCloseTo(0.035);
    const dispose = vi.spyOn(piece.geometry, 'dispose');
    release();
    expect(piece.parent).toBeNull();
    expect(dispose).toHaveBeenCalledOnce();
  }
  expect(names.size).toBe(residents.length);
  expect(() => dressResident('rose', new Group())()).not.toThrow();
});
