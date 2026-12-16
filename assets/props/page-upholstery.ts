// The editor's built-in furniture shares the same rounded shells and fitted
// linen as the registry. The footprint and origin still belong to the frame.
import { createBuildContext, mix } from '../build-context.js';
import { layBedding, stream } from './softkit.js';
import { seatKit } from './softseat.js';

export function dressPlatformBed(THREE: any, group: any, w: number, depth: number, linen: number, duvet: number) {
  const ctx = createBuildContext({ THREE });
  const width = Math.max(0.45, w - 0.2);
  const colors = { linen, accent: mix(duvet, linen, 0.42), fabric2: mix(duvet, 0x222222, 0.25) };
  // The original pair of fixed 65 cm pillows hung over both nightstands
  // on the 1 m bed. Fit a single pillow there and size the fold to the foot.
  layBedding(
    group,
    { ...ctx, colors, rng: stream(Math.round(w * 1000) + Math.round(depth * 100)) },
    { w: width, d: depth - 0.25, z: 0.06, y: 0.2, thick: 0.28, duvet, pillows: width > 1.2 ? 2 : 1 },
  );
}

export function upholsterChair(THREE: any, group: any, color: number, task: boolean) {
  const { K, rbox } = seatKit(THREE);
  const shell = new K.Acc();
  const closed = ['py', 'ny', 'px', 'nx', 'pz', 'nz'];
  if (task) {
    // A continuous lumbar curve, with the foot attached to the top of the
    // seat even at the outer corners. A rotated flat panel left a gap.
    rbox(shell, { cy: 0.48, w: 0.48, h: 0.06, d: 0.46, r: 0.025, faces: closed });
    rbox(shell, {
      cy: 0.7755,
      cz: -0.22,
      w: 0.44,
      h: 0.531,
      d: 0.04,
      r: 0.016,
      seg: [6, 5, 1],
      faces: closed,
      wave: (x: number, y: number) => {
        const v = (y + 0.2655) / 0.531;
        return [0, 0, 0.04 - 0.071 * v + 0.033 * (x / 0.22) ** 2 + 0.018 * Math.sin(Math.PI * 2 * v)];
      },
    });
  } else {
    // Give the club back a full-depth support. Arms and deck stop at its
    // front edge, with a rounded seam where the upholstery changes direction.
    rbox(shell, { cy: 0.32, cz: 0.08, w: 0.72, h: 0.18, d: 0.52, r: 0.036, seg: [3, 1, 2], faces: closed });
    rbox(shell, { cy: 0.5625, cz: -0.26, w: 0.72, h: 0.665, d: 0.16, r: 0.052, seg: [4, 3, 1], faces: closed });
    for (const side of [-1, 1]) {
      rbox(shell, { cx: side * 0.34, cy: 0.53, cz: 0.08, w: 0.14, h: 0.24, d: 0.52, r: 0.042, faces: closed });
    }
  }
  const material = new THREE.MeshStandardMaterial({ color, roughness: task ? 0.64 : 0.88, vertexColors: true });
  group.add(shell.mesh(material));
}

// Fit the five-sided base to the room floor. These supports belong to
// placement, like the desk staging, and leave the editor's seat pivot alone.
export function fitCasters(THREE: any, chair: any) {
  const wheel = new THREE.CylinderGeometry(0.0325, 0.0325, 0.035, 16);
  const tyre = new THREE.MeshStandardMaterial({ color: 0x151922, roughness: 0.74 });
  for (let i = 0; i < 5; i++) {
    const angle = (2 * Math.PI * i) / 5;
    const caster = new THREE.Mesh(wheel, tyre);
    caster.position.set(0.23 * Math.sin(angle), 0.0325, 0.23 * Math.cos(angle));
    caster.rotation.set(0, angle, Math.PI / 2, 'YXZ');
    caster.castShadow = true;
    chair.add(caster);
  }
}

/** Rest a folded blanket on the highest part of the duvet under it. Clip
 *  the support triangles to its footprint so adjacent pillows do not count.
 *  The throw and bed are scene siblings, already rotated and positioned. */
export function settleThrow(THREE: any, blanket: any, beds: any[]) {
  const cloth = blanket.children.find((m) => m.userData.role === 'throw');
  if (!cloth || !beds.length) return;
  blanket.updateMatrixWorld(true);
  const inverse = blanket.matrixWorld.clone().invert();
  const footprint = new THREE.Box3().setFromBufferAttribute(cloth.geometry.attributes.position);
  let top = -Infinity;
  for (const bed of beds) {
    bed.updateMatrixWorld(true);
    for (const m of bed.children) {
      if (!['duvet', 'throw'].includes(m.userData.role)) continue;
      const g = m.geometry,
        p = g.attributes.position;
      const matrix = inverse.clone().multiply(m.matrixWorld);
      const points = Array.from({ length: p.count }, (_, i) =>
        new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(matrix),
      );
      for (let i = 0; i < (g.index?.count ?? p.count); i += 3) {
        let poly = [0, 1, 2].map((j) => points[g.index ? g.index.getX(i + j) : i + j]);
        for (const axis of ['x', 'z'])
          for (const side of [-1, 1]) {
            if (!poly.length) break;
            const edge = side < 0 ? footprint.min[axis] : footprint.max[axis];
            const next = [];
            let prev = poly[poly.length - 1];
            for (const v of poly) {
              const inside = side * (v[axis] - edge) <= 0;
              if (inside !== side * (prev[axis] - edge) <= 0) {
                next.push(prev.clone().lerp(v, (edge - prev[axis]) / (v[axis] - prev[axis])));
              }
              if (inside) next.push(v);
              prev = v;
            }
            poly = next;
          }
        for (const v of poly) top = Math.max(top, v.y);
      }
    }
  }
  if (!Number.isFinite(top)) return;
  blanket.position.y += top - footprint.min.y + 0.001;
  blanket.updateMatrixWorld(true);
}
