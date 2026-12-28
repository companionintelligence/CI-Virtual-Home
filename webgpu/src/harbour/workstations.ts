import type { HarbourBench } from '@opencompanion/harbour';
import { BoxGeometry, BufferAttribute, type BufferGeometry, Color, CylinderGeometry, type Group, Mesh,
  MeshStandardMaterial } from 'three/webgpu';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { stops } from './layout';

type Station = 'studio' | 'yard';

// Build in millimetres. Both carts fit the existing 54 × 36 cm workbench footprint.
// Merge the painted pieces into a single draw per address.
function equipment(place: Station) {
  const parts: BufferGeometry[] = [];
  const ink = '#172129', brass = '#e3ae63', teal = '#195a60', oak = '#a26442', steel = '#b3b9ad';
  const paper = '#f9ddae', black = '#19191e', coral = '#db5043';
  function add(g: BufferGeometry, paint: string) {
    const count = g.attributes.position.count, colors = new Float32Array(3 * count);
    const color = new Color(paint);
    for (let i = 0; i < count; i++) color.toArray(colors, i * 3);
    g.setAttribute('color', new BufferAttribute(colors, 3));
    parts.push(g);
  }
  function box(c: string, x: number, y: number, z: number, w: number, h: number, d: number, roll = 0) {
    add(new BoxGeometry(w, h, d).rotateZ(roll).translate(x, y, z), c);
  }
  function disk(c: string, x: number, y: number, z: number, r: number, d: number, axis: 'x' | 'y' | 'z' = 'z') {
    const g = new CylinderGeometry(r, r, d, r > 62 ? 24 : 10);
    if (axis === 'z') g.rotateX(Math.PI / 2);
    if (axis === 'x') g.rotateZ(Math.PI / 2);
    add(g.translate(x, y, z), c);
  }

  if (place === 'studio') {
    // Rose's editing trolley. The feed and take-up spools sit above the lens barrel.
    for (const s of [-1, 1]) {
      for (const z of [-126, 126]) {
        box(ink, s * 219, 438, z, 32, 876, 32);
        box(brass, s * 219, 51, z, 34, 70, 34);
      }
      box(oak, 0, s * 342 + 545, 0, 524, 32, 346);
      disk(steel, s * 105, 269, 8, 96, 45, 'y');
      disk(teal, s * 105, 234, 8, 96, 30, 'y');
      box(ink, s * 83, 1126, -19, 27, 158, 24, -s * 0.49);
      disk(steel, s * 110, 1183, 8, 103, 34);
      disk(ink, s * 110, 1183, 27, 91, 6);
      disk(paper, s * 110, 1183, 32, 88, 5);
      for (let k = 0; k < 6; k++) {
        const a = (k + s * 0.3) * Math.PI / 3;
        disk(black, s * 110 + 55 * Math.cos(a), 1183 + 55 * Math.sin(a), 35, 21, 4);
      }
      disk(brass, s * 110, 1183, 39, 17, 12);
    }
    box(ink, 0, 919, 0, 343, 32, 189);
    box(teal, -33, 1008, 0, 292, 152, 137);
    disk(ink, 148, 1010, 0, 45, 80, 'x');
    disk(brass, 182, 1010, 0, 50, 21, 'x');
    for (let i = 0; i < 6; i++) box(ink, -148 + i * 12, 1010, 70, 6, 72, 5);
    disk(steel, 42, 999, 81, 30, 26);
    disk(coral, -30, 995, 74, 9, 15);
  } else {
    // Liv's portable turntable with its sleeve propped in the rack.
    for (const s of [-1, 1]) {
      box(teal, s * 221, 414, 0, 32, 828, 304);
      box(oak, 0, 454 + 350 * s, 0, 512, 48, 327);
      box(brass, s * 218, 52, 0, 41, 32, 308);
    }
    box(ink, 0, 731, 0, 438, 98, 311);
    for (let i = -6; i <= 6; i++)
      box([coral, brass, teal, ink, paper][(i + 6) % 5], i * 27, 316, 8, 22, 376, 267, -0.09);
    box(oak, 0, 871, 0, 486, 85, 345);
    box(ink, 0, 916, 0, 468, 14, 339);
    box(coral, 87, 1071, -167, 306, 314, 12);
    disk(brass, 72, 1080, -158, 112, 8);
    disk(teal, 72, 1080, -152, 81, 6);
    disk(paper, 72, 1080, -148, 23, 4);
    box(paper, 103, 1210, -157, 240, 14, 10);
    disk(steel, -67, 940, 0, 156, 32, 'y');
    disk(black, -67, 959, 0, 153, 9, 'y');
    disk(coral, -67, 966, 0, 49, 6, 'y');
    disk(steel, -67, 974, 0, 5, 13, 'y');
    disk(brass, 151, 956, -89, 36, 67, 'y');
    add(new BoxGeometry(11, 11, 203).rotateY(-0.53).translate(101, 991, -2), steel);
    box(ink, 50, 982, 86, 24, 32, 27);
    for (const x of [114, 167]) disk(brass, x, 940, 112, 17, 38, 'y');
    for (let i = -4; i <= 4; i++) box(steel, i * 27, 731, 157, 14, 61, 8);
  }
  const merged = mergeGeometries(parts);
  for (const part of parts) part.dispose();
  return merged.scale(0.001, 0.001, 0.001);
}

export function furnishStation(parent: Group, place: Station, bench: HarbourBench) {
  const cart = new Mesh(equipment(place), new MeshStandardMaterial({ vertexColors: true, roughness: 0.48 }));
  cart.name = place === 'studio' ? 'Rose’s film projector' : 'Liv’s turntable';
  cart.castShadow = true;
  cart.position.set(...stops[place]);
  parent.add(cart);
  // Keep the cast's cabinet, its hinge and every hand track together during a transfer.
  const exchange = (active: boolean) => {
    bench.root.visible = active;
    cart.visible = !active;
  };
  exchange(false);
  return {
    exchange,
    dispose() {
      cart.removeFromParent();
      cart.geometry.dispose();
      cart.material.dispose();
    },
  };
}
