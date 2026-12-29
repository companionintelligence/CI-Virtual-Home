import type { HarbourBench, Resident } from '@opencompanion/harbour';
import {
  BoxGeometry, BufferAttribute, type BufferGeometry, Color, CylinderGeometry, Mesh, MeshStandardMaterial,
  RingGeometry, SphereGeometry, TorusGeometry,
} from 'three/webgpu';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const names: Record<Resident, string> = {
  rose: 'Grandad’s film frame', nell: 'Supper tin', hugo: 'Rosemary seed tray',
  nadia: 'Radio cue cards', liv: 'Opening single', felix: 'Stamped photo sleeve',
};

// Millimetres around the SDK's two hand targets (±50, 0, ±6). Both the inside
// shelf and the cabinet top are 95 mm below this origin. Detail faces +Z.
function modelFor(id: Resident) {
  const parts: BufferGeometry[] = [];
  const paper = '#fff1cd', ink = '#18202a', coral = '#cb4227', brass = '#e3ae57', teal = '#166566';
  const paint = (source: BufferGeometry, tint: string) => {
    const g = source.index ? source.toNonIndexed() : source;
    if (g !== source) source.dispose();
    const rgb = new Color(tint), colors = new Float32Array(3 * g.attributes.position.count);
    for (let i = 0; i < colors.length; i += 3) rgb.toArray(colors, i);
    g.setAttribute('color', new BufferAttribute(colors, 3));
    parts.push(g);
  };
  const box = (tint: string, x: number, y: number, z: number, w: number, h: number, d: number, radius = 0, roll = 0) => {
    const g = radius ? new RoundedBoxGeometry(w, h, d, 1, radius) : new BoxGeometry(w, h, d);
    paint(g.rotateZ(roll).translate(x, y, z), tint);
  };
  const disk = (tint: string, x: number, y: number, z: number, r: number, d: number, upright = false) => {
    const g = new CylinderGeometry(r, r, d, r > 30 ? 28 : 12);
    if (!upright) g.rotateX(Math.PI / 2);
    paint(g.translate(x, y, z), tint);
  };

  switch (id) {
    case 'rose': {
      // A strip of positive film with open sprocket holes and the wave at the edge of the frame.
      const stock = '#42231c';
      box(stock, 0, -16, 0, 126, 158, 8);
      for (const side of [-1, 1]) {
        box(stock, 75 * side, -16, 0, 6, 158, 8);
        for (let i = -5; i <= 5; i++) box(stock, 67.5 * side, -16 + i * 15, 0, 9, 8, 8);
        box('#e89844', 0, -16, 4.5 * side, 116, 108, 1);
        box('#8a442a', 0, -55, 5.5 * side, 116, 30, 1);
        disk(paper, -24, 8, 5.5 * side, 16, 1);
        box(ink, 31, -48, 6.5 * side, 17, 52, 2, 0, 0.28);
        box(ink, 22, -17, 7 * side, 26, 27, 2, 1);
        for (let i = 0; i < 4; i++) {
          const h = [21, 28, 25, 17][i];
          box(ink, 10 + i * 8, -6 + h / 2, 7 * side, 5, h, 2, 0, 0.18 - i * 0.13);
        }
        box(ink, 6, -15, 7 * side, 7, 21, 2, 0, 0.82);
      }
      break;
    }
    case 'nell': {
      // Two enamel pots, a rolled rim, paired brass catches and a folding bail.
      disk(ink, 0, -93, 0, 48, 4, true);
      for (const y of [-65, -10]) {
        disk(teal, 0, y, 0, 53, 52, true);
        disk('#c9d1c3', 0, y + 26, 0, 55, 5, true);
        disk(paper, 0, y - 17, 0, 53.5, 5, true);
      }
      disk(coral, 0, 24, 0, 55, 11, true);
      disk(brass, 0, 30, 0, 43, 2, true);
      for (const s of [-1, 1]) {
        box(brass, 53 * s, -34, 0, 6, 109, 16, 2);
        box(ink, 54 * s, -22, 0, 8, 24, 19, 2);
        box(brass, 0, -39, 53 * s, 15, 24, 5, 1);
        box(brass, 25 * s, 42, 0, 5, 25, 7, 2);
      }
      box('#563322', 0, 55, 0, 57, 12, 13, 4);
      break;
    }
    case 'hugo': {
      box('#9e4528', 0, -60, 0, 124, 70, 86, 5);
      box('#cb6939', 0, -24, 0, 134, 13, 96, 3);
      box('#3b241b', 0, -17, 0, 119, 4, 80);
      for (const s of [-1, 1]) {
        box('#cb6939', 53 * s, -7, 0, 10, 34, 24, 4);
        box(paper, 0, -52, 43 * s, 42, 24, 2);
        box('#865034', 0, -49, 44.5 * s, 30, 3, 1);
        box('#865034', -5, -56, 44.5 * s, 20, 2, 1);
      }
      for (const x of [-31, 0, 31]) {
        const y = x === 0 ? 61 : x < 0 ? 44 : 51;
        const z = x === 0 ? -15 : 11;
        box('#506838', x, (y - 16) / 2, z, 3, y + 16, 3);
        for (let j = 0; j < 4; j++) {
          const a = j * 1.24 + x;
          for (const s of [-1, 1]) {
            const leaf = new SphereGeometry(1, 6, 4).scale(4, 14, 2).rotateZ(-s * 0.94);
            leaf.translate(s * 10, 6, 0).rotateY(a).translate(x, -9 + j * (y + 1) / 4, z);
            paint(leaf, j < 2 ? '#35633c' : '#80a64e');
          }
        }
      }
      break;
    }
    case 'nadia': {
      // A ring-bound stack with coloured index tabs and a hand-marked pause in the waveform.
      const tabs = [brass, coral, teal];
      for (let i = 0; i < 3; i++) {
        box(i === 2 ? paper : '#ceb487', 0, -26, i * 5 - 5, 146, 138, 5, 2);
        box(tabs[i], -24 + 39 * i, 44, i * 5 - 5, 34, 17, 4, 2);
      }
      box(teal, 0, 3, 8, 116, 5, 1);
      box(coral, -15, 18, 8, 84, 9, 1);
      for (const [i, h] of [8, 19, 32, 16, 25, 6, 3, 3, 7, 17, 28, 16, 9].entries())
        box(ink, (i - 6) * 9, -29, 8, 5, h, 1);
      for (const x of [-6, 6]) box(coral, x, -67, 8, 7, 22, 1);
      paint(new TorusGeometry(17, 2, 6, 20).rotateY(Math.PI / 2).translate(-56, 39, 0), brass);
      break;
    }
    case 'liv': {
      // A seven-inch-style 45 with a real centre hole, both labels and a lead-out groove.
      const ring = (color: string, r: number, outer: number, z: number) =>
        paint(new RingGeometry(r, outer, 48).rotateY(z < 0 ? Math.PI : 0).translate(0, -14, z), color);
      for (const s of [-1, 1]) {
        ring(coral, 13, 32, s * 2);
        ring(paper, 32, 35, s * 2);
        ring(ink, 35, 44, s * 2);
        ring('#343341', 44, 46, s * 2);
        ring('#171722', 46, 78, s * 2);
        ring('#353746', 78, 81, s * 2);
        box(paper, 0, 8, s * 2.5, 25, 5, 1);
        box(ink, 0, -35, s * 2.5, 17, 3, 1);
      }
      for (const r of [13, 81]) {
        const edge = new CylinderGeometry(r, r, 4, 48, 1, true);
        if (r === 13) {
          // Inside the spindle hole the wall faces inwards.
          edge.index!.array.reverse();
          edge.computeVertexNormals();
        }
        paint(edge.rotateX(Math.PI / 2).translate(0, -14, 0), ink);
      }
      break;
    }
    case 'felix': {
      // Only the reverse of the photograph shows. A gull in the studio stamp is Felix's clue.
      box('#34404b', 0, -27, -4, 142, 136, 9, 3);
      box(paper, 5, 9, 1, 114, 105, 2, 1, -0.08);
      box('#b4763e', 0, -49, 5, 142, 92, 6, 2);
      box('#d79e5c', 0, -8, 8, 142, 12, 3, 1);
      box('#f3c87c', -23, -51, 9, 68, 26, 2);
      for (let i = 0; i < 3; i++) box('#613b24', -33 + i * 4, -44 - 7 * i, 10.5, 45 - i * 8, 3, 1);
      disk(brass, 39, -50, 9, 9, 4);
      disk(ink, 39, -50, 11.5, 3, 1);
      paint(new RingGeometry(18, 21, 24).translate(31, 30, 2.5), teal);
      for (const s of [-1, 1]) box(teal, 31 + s * 7, 31, 2.5, 17, 4, 1, 0, s * 0.46);
      break;
    }
  }
  const geometry = mergeGeometries(parts).scale(0.001, 0.001, 0.001);
  for (const part of parts) part.dispose();
  const material = new MeshStandardMaterial({
    vertexColors: true, roughness: id === 'liv' ? 0.31 : 0.59, metalness: id === 'nell' ? 0.32 : 0.05,
  });
  const mesh = new Mesh(geometry, material);
  mesh.name = names[id];
  mesh.userData.planHost = id;
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

// The SDK animates exchange-object itself (including its roll), so both wrists,
// the door and the replacement share one clock. Keep the stock mesh for rehearsals.
export function createPlanProps(bench: HarbourBench) {
  const carrier = bench.root.getObjectByName('exchange-object');
  const stock = carrier?.children.find(child => child instanceof Mesh && !child.name);
  const cache = new Map<Resident, ReturnType<typeof modelFor>>();
  let active: ReturnType<typeof modelFor> | undefined;
  let wasVisible = false, disposed = false;

  function show(id?: Resident) {
    if (disposed || !carrier || !stock) return;
    if (active && id && active === cache.get(id)) return;
    if (active) {
      active.removeFromParent();
      active = undefined;
      stock.visible = wasVisible;
    }
    if (!id) return;
    const mesh = cache.get(id) ?? modelFor(id);
    cache.set(id, mesh);
    wasVisible = stock.visible;
    stock.visible = false;
    carrier.add(mesh);
    active = mesh;
  }
  return {
    show,
    dispose() {
      show();
      disposed = true;
      for (const mesh of cache.values()) {
        mesh.material.dispose();
        mesh.geometry.dispose();
      }
      cache.clear();
    },
  };
}
