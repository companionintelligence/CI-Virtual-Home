import { BufferGeometry, Color, Float32BufferAttribute, Group, SphereGeometry, type Material } from 'three/webgpu';
import type { Vec3 } from '../../scene/geometry/MeshBuilder';
import type { Props } from './props';

/** A ring of the body: the points on its back and belly, its half width, and how far it stands to the side. Metres, +X toward the bill, y 0 on the waterline. */
type Ring = readonly [number, number, number, number, number, number?];

/** Skins rings with a smooth surface. Cool light from the water fades up from the belly. */
function skin(profiles: readonly (readonly Ring[])[], sides: number, tint: string): BufferGeometry {
  const points: number[] = [], colors: number[] = [], indices: number[] = [], light = new Color(tint), shade = new Color('#91b2bd');
  for (const rings of profiles) {
    const steps = (rings.length - 1) * 3;
    for (let i = 0; i <= steps; i++) {
      const k = Math.floor(i / 3), u = i / 3 - k, at = (n: number, j: number): number => rings[Math.min(rings.length - 1, Math.max(0, n))]![j] ?? 0;
      const [bx, by, fx, fy, radius, offset] = [0, 1, 2, 3, 4, 5].map((j) => { const a = at(k - 1, j), b = at(k, j), c = at(k + 1, j), d = at(k + 2, j); return b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a))); }) as [number, number, number, number, number, number];
      const start = points.length / 3;
      for (let j = 0; j < sides; j++) {
        const turn = j * 2 * Math.PI / sides, up = 0.5 + 0.5 * Math.cos(turn), y = fy + up * (by - fy), dark = 0.62 * Math.max(0, 1 - Math.max(0, y) / 0.21);
        points.push(fx + up * (bx - fx), y, offset + radius * Math.sin(turn));
        colors.push(light.r + dark * (shade.r - light.r), light.g + dark * (shade.g - light.g), light.b + dark * (shade.b - light.b));
        const a = start + j, b = start + (j + 1) % sides;
        if (i < steps) indices.push(a, b, a + sides, b, b + sides, a + sides);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(points, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

const BREAST: readonly Ring[] = [[-0.64, 0.206, -0.64, 0.206, 0], [-0.59, 0.197, -0.59, 0.151, 0.061], [-0.49, 0.174, -0.48, 0.057, 0.115], [-0.36, 0.198, -0.35, -0.05, 0.178], [-0.18, 0.236, -0.17, -0.111, 0.228], [0.014, 0.254, 0.05, -0.118, 0.247], [0.149, 0.233, 0.258, -0.082, 0.216], [0.223, 0.211, 0.405, 0.008, 0.157], [0.277, 0.23, 0.467, 0.108, 0.106]];
const UPRIGHT: readonly Ring[] = [[0.306, 0.3, 0.478, 0.226, 0.082], [0.298, 0.383, 0.445, 0.353, 0.068], [0.256, 0.495, 0.386, 0.477, 0.057], [0.249, 0.603, 0.356, 0.596, 0.051], [0.275, 0.72, 0.375, 0.68, 0.047], [0.329, 0.806, 0.413, 0.73, 0.048], [0.406, 0.85, 0.438, 0.755, 0.052], [0.48, 0.862, 0.48, 0.755, 0.048], [0.513, 0.814, 0.513, 0.814, 0]];
const REACHING: readonly Ring[] = [[0.322, 0.299, 0.492, 0.206, 0.082], [0.362, 0.39, 0.498, 0.335, 0.068], [0.433, 0.497, 0.519, 0.411, 0.057], [0.542, 0.547, 0.572, 0.44, 0.051], [0.656, 0.546, 0.643, 0.444, 0.047], [0.748, 0.51, 0.701, 0.416, 0.048], [0.827, 0.457, 0.752, 0.379, 0.052], [0.877, 0.39, 0.78, 0.347, 0.048], [0.829, 0.331, 0.829, 0.331, 0]];
/** The bill flattens toward its tip, with a shallow saddle at the bridge. */
const BILL: readonly Ring[] = [[0.06, 0.028, 0.06, -0.045, 0.031], [0.086, 0.027, 0.086, -0.049, 0.042], [0.124, -0.001, 0.124, -0.05, 0.031], [0.18, -0.02, 0.18, -0.054, 0.026], [0.2, -0.031, 0.2, -0.05, 0.018], [0.204, -0.043, 0.204, -0.043, 0]];
const SHOULDER: readonly Ring[] = [[-0.523, 0.321, -0.523, 0.321, 0, 0.124], [-0.414, 0.312, -0.39, 0.116, 0.066, 0.137], [-0.232, 0.341, -0.224, 0.055, 0.099, 0.149], [-0.05, 0.328, -0.05, 0.046, 0.108, 0.15], [0.134, 0.269, 0.129, 0.063, 0.085, 0.153], [0.234, 0.194, 0.235, 0.105, 0.054, 0.122], [0.266, 0.153, 0.266, 0.153, 0, 0.103]];
/** Long flight feathers that overlap below the shoulder. */
const FEATHERS: readonly (readonly Ring[])[] = Array.from({ length: 6 }, (_, i) => Array.from({ length: 7 }, (_v, j): Ring => {
  const u = j / 6, arch = Math.sin(u * Math.PI), x = -0.578 + 0.044 * i + (0.625 - i * 0.02) * u, y = (0.202 + 0.042 * i) * (1 - u) + (0.077 + i * 0.026) * u - arch * (0.047 - i * 0.012), r = 0.049 * arch;
  return [x, y + r, x, y - r, r * 0.64, (0.083 + 0.009 * i) * (1 - u) + 0.222 * u + arch * (0.083 - 0.004 * i)];
}));

export interface Swan { readonly root: Group; /** Its posture at a second of the crossing. */ pose(seconds: number): void }

/** A mute swan on the water. The one that follows is a little smaller and stretches out to catch up. */
export function makeSwan(props: Props, follows: boolean): Swan {
  const root = new Group(), head = new Group(), down = props.plain(0.82), smooth = props.plain(0.5), wet = props.plain(0.18), body = skin([[...BREAST, ...UPRIGHT]], 22, '#fffaf0'), low = skin([[...BREAST, ...REACHING]], 22, '#fffaf0');
  props.group.add(root);
  root.add(head);
  root.scale.setScalar(follows ? 0.926 : 1);
  body.morphAttributes.position = [low.getAttribute('position') as Float32BufferAttribute];
  body.morphAttributes.normal = [low.getAttribute('normal') as Float32BufferAttribute];
  const torso = props.add(body, down, '#ffffff', [0, 0, 0], root);
  torso.frustumCulled = false;
  const oval = (material: Material, color: string, at: Vec3, [w, h, d]: Vec3, turn: Vec3 = [0, 0, 0]): void => { const o = props.add(new SphereGeometry(1, 18, 12), material, color, at, head); o.scale.set(w, h, d); o.rotation.set(...turn); };
  oval(down, '#fffaf0', [0, 0, 0], [0.103, 0.078, 0.072]);
  oval(smooth, '#171a21', [0.082, -0.006, 0], [0.033, 0.05, 0.048], [0, 0, -0.28]);
  props.add(skin([BILL], 14, '#ff651e'), smooth, '#ffffff', [0, 0, 0], head);
  oval(smooth, '#171a21', [0.104, 0.022, 0], [0.028, follows ? 0.022 : 0.031, 0.033]);
  oval(smooth, '#171a21', [0.195, -0.046, 0], [0.013, 0.01, 0.018]);
  oval(smooth, '#171a21', [0.145, -0.049, 0], [0.057, 0.006, 0.029]);
  const wings = [-1, 1].map((side) => {
    const wing = props.add(skin([SHOULDER, ...FEATHERS], 10, '#f9f7ee'), down, '#ffffff', [0, 0, 0], root);
    wing.scale.z = side;
    oval(smooth, '#171a21', [0.059, 0.004, 0.045 * side], [0.046, 0.019, 0.017], [0, side * 0.56, 0]);
    oval(wet, '#17110e', [0.023, 0.012, 0.07 * side], [0.012, 0.011, 0.007]);
    return { wing, side };
  });
  return {
    root,
    pose: (s) => {
      const phase = s * 2.84 + (follows ? 1.96 : 0), dip = follows ? 0.17 + 0.7 * Math.exp(-(((s - 3.93) / 1.21) ** 2)) : 0.052 + 0.27 * Math.exp(-(((s - 2.62) / 0.9) ** 2)), reach = dip + 0.03 * Math.sin(phase * 0.66);
      torso.morphTargetInfluences![0] = reach;
      head.position.set(0.478 + 0.348 * reach, 0.801 - 0.439 * reach, 0);
      head.rotation.set(0, 0.24 * Math.sin(s * 1.14 + (follows ? 0.7 : 2.3)) - 0.1, -0.33 - 0.47 * reach + 0.093 * Math.sin(phase * 0.83), 'YXZ');
      root.position.y = 0.007 * Math.sin(phase);
      root.rotation.set(0.022 * Math.sin(phase * 0.71), root.rotation.y, 0.013 * Math.sin(phase - 0.9), 'YXZ');
      for (const { wing, side } of wings) wing.rotation.x = side * ((follows ? 0.12 : -0.025) + 0.025 * Math.sin(phase * 0.64));
    },
  };
}
