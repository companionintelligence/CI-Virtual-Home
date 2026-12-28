import type { Resident } from '@opencompanion/harbour';
import {
  BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, type Group, LatheGeometry, Matrix4,
  Mesh, MeshStandardMaterial, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3,
} from 'three/webgpu';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

type Point = [number, number, number];
const pieces = {
  rose: 'Plum reading glasses', liv: 'Broadcast headphones', felix: 'Tortoiseshell frames',
  nadia: 'Producer’s talkback headset', nell: 'Knotted baker’s headband', hugo: 'Woven garden hat',
};

// Measurements are millimetres relative to the midpoint between the two eyes in the bind pose.
// Each outfit detail adds a single draw, with no texture or animation downloads.
function accessory(id: Resident) {
  const parts: BufferGeometry[] = [];
  function add(g: BufferGeometry, finish: string) {
    const count = g.attributes.position.count, colors = new Float32Array(count * 3);
    const color = new Color(finish);
    for (let i = 0; i < count; i++) color.toArray(colors, i * 3);
    g.setAttribute('color', new BufferAttribute(colors, 3));
    parts.push(g);
  }
  const cord = (color: string, radius: number, points: Point[], loop = false) => {
    const curve = new CatmullRomCurve3(points.map(p => new Vector3(...p)), loop);
    add(new TubeGeometry(curve, points.length * 3, radius, 6, loop), color);
  };
  const oval = (color: string, at: Point, size: Point, angle = 0) =>
    add(new SphereGeometry(1, 12, 8).scale(...size).rotateZ(angle).translate(...at), color);
  const ink = '#1b252d', brass = '#edb458', sea = '#1d6272';
  switch (id) {
    case 'rose':
    case 'felix': {
      const round = id === 'rose', z = round ? 31 : 37, frame = round ? '#502637' : '#49291e';
      for (const sign of [-1, 1]) {
        if (round) {
          add(new TorusGeometry(23, 2.5, 6, 28).scale(1.08, 0.96, 1).translate(sign * 34, 0, z), frame);
        } else {
          // Flattened top and bevelled corners on the acetate frames.
          cord(frame, 3.3, [[8, 9, z], [15, 14, z], [59, 14, z], [64, 9, z], [60, -14, z],
            [52, -20, z], [20, -20, z], [12, -14, z]].map(([x, y, z]) => [x * sign, y, z]), true);
        }
        const edge = (round ? 57 : 62) * sign;
        cord(frame, 2.7, [[edge, 7, z], [69 * sign, 7, z - 5], [79 * sign, 5, -32], [76 * sign, -12, -76]]);
        oval(brass, [edge, 8, z + 1], [4, 2, 3]);
      }
      cord(round ? brass : frame, 2.5, [[-10, 2, z], [0, 6, z + 2], [10, 2, z]]);
      break;
    }
    case 'liv':
      // The cans rest on the shoulders so Liv can still turn to her guest.
      cord(ink, 13, [[-72, -202, -3], [-96, -171, -81], [-69, -155, -147], [0, -151, -161],
        [69, -155, -147], [96, -171, -81], [72, -202, -3]]);
      for (const s of [-1, 1]) {
        oval(ink, [s * 72, -208, -12], [47, 52, 25]);
        oval(sea, [s * 72, -208, 3], [42, 46, 21]);
        add(new TorusGeometry(29, 3.5, 6, 20).translate(s * 72, -208, 17), brass);
        oval(ink, [s * 72, -208, 20], [15, 15, 6]);
      }
      break;
    case 'nadia':
      cord(ink, 5, [[-76, -23, -58], [-87, 31, -73], [-63, 96, -84], [0, 118, -86],
        [63, 96, -84], [87, 31, -73], [76, -23, -58]]);
      for (const s of [-1, 1]) {
        oval(ink, [s * 78, -18, -55], [20, 36, 35]);
        oval(brass, [s * 93, -18, -55], [7, 22, 22]);
      }
      cord(ink, 2.9, [[-87, -22, -33], [-86, -52, 8], [-62, -65, 41], [-34, -64, 55]]);
      oval(ink, [-33, -64, 55], [14, 10, 10]);
      break;
    case 'nell': {
      const cloth = '#ae3933';
      const ribbon: Point[] = [[-80, -5, -79], [-77, 57, -56], [-47, 102, -48], [0, 116, -48],
        [47, 102, -48], [77, 57, -56], [80, -5, -79], [54, -61, -145], [0, -69, -158], [-54, -61, -145]];
      cord(cloth, 15, ribbon, true);
      cord('#ffe4a0', 3, ribbon.map(([x, y, z]) => [x, y, z + 14]), true);
      oval(cloth, [32, 127, -39], [34, 15, 17], -0.65);
      oval(cloth, [79, 101, -39], [32, 14, 17], 0.09);
      oval('#dc7347', [57, 108, -30], [15, 16, 17]);
      break;
    }
    case 'hugo': {
      const weave = (color: string, points: [number, number][]) =>
        add(new LatheGeometry(points.map(p => new Vector2(...p)), 32).scale(1, 1, 1.16).translate(0, 0, -74), color);
      weave('#bc8c4f', [[0, 45], [99, 45], [182, 29], [186, 32], [182, 37], [102, 55],
        [97, 124], [83, 139], [57, 138], [0, 132]]);
      weave('#395544', [[103, 55], [101, 80], [98, 80]]);
      weave(brass, [[103, 60], [103, 63]]);
      weave('#785333', [[184, 30], [187, 32], [184, 36]]);
      break;
    }
  }
  const result = mergeGeometries(parts);
  for (const part of parts) part.dispose();
  return result.scale(0.001, 0.001, 0.001);
}

/** Attach once between cast.load() and the first pose, in the actor's own coordinate frame. */
export function dressResident(id: Resident, actor: Group): () => void {
  const joint = actor.getObjectByName(id === 'liv' ? 'Bip01_Spine2' : 'Bip01_Head');
  const left = actor.getObjectByName('Bip01_LEye'), right = actor.getObjectByName('Bip01_REye');
  if (!joint || !left || !right) return () => {};
  const at = left.getWorldPosition(new Vector3()).lerp(right.getWorldPosition(new Vector3()), 0.5);
  joint.updateWorldMatrix(true, false);
  const local = new Matrix4().copy(joint.matrixWorld).invert().multiply(actor.matrixWorld.clone().setPosition(at));
  const mesh = new Mesh(accessory(id), new MeshStandardMaterial({ vertexColors: true, roughness: 0.63 }));
  mesh.name = pieces[id];
  mesh.castShadow = true;
  mesh.applyMatrix4(local);
  joint.add(mesh);
  return () => {
    mesh.removeFromParent();
    mesh.geometry.dispose();
    mesh.material.dispose();
  };
}
