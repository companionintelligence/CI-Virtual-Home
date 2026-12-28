import {
  CanvasTexture,
  CylinderGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicNodeMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  type Node,
} from 'three/webgpu';
import { texture, toneMappingExposure, vec3 } from 'three/tsl';
import { ResourceScope } from '../core/ResourceScope';
import { deck } from './layout';
import type { Festival } from './festival';

// One shared patterned paper shade and four pairs of glazed enamel signs.
export function festivalLights(parent: Group) {
  const scope = new ResourceScope();
  const root = new Group();
  parent.add(root);
  scope.defer(() => root.removeFromParent());
  function flat(r: number, g: number, b: number) {
    const ink = scope.own(new MeshBasicNodeMaterial({ side: DoubleSide }));
    ink.colorNode = vec3(r, g, b).div(toneMappingExposure as unknown as Node<'float'>);
    return ink;
  }
  const copper = flat(0.14, 0.071, 0.035),
    dark = flat(0.13, 0.093, 0.052),
    gold = flat(2.5, 0.91, 0.19),
    jade = flat(0.18, 1.43, 0.86);
  const shade = scope.own(new CylinderGeometry(0.164, 0.164, 0.34, 12, 1, true));
  const cap = scope.own(new CylinderGeometry(0.114, 0.17, 0.079, 12));
  const line = scope.own(new CylinderGeometry(0.008, 0.008, 1, 5));
  const lamps: { group: Group; paper: Mesh; phase: number; stage: number }[] = [];
  function strand(x: number, z: number, length: number, stage: number) {
    const base = deck + 3.27;
    for (let i = 0; i <= 6; i++) {
      const t = i / 6,
        y = base - 0.53 * 4 * t * (1 - t);
      const next = (i + 1) / 6,
        dy = base - 0.53 * 4 * next * (1 - next) - y;
      if (i < 6) {
        const wire = new Mesh(line, copper);
        wire.position.set(x, y + dy / 2, z + ((i + 0.5) * length) / 6);
        wire.rotation.x = Math.atan2(length / 6, dy);
        wire.scale.y = Math.hypot(dy, length / 6);
        root.add(wire);
      }
      if (i === 0 || i === 6) continue;
      const group = new Group(),
        paper = new Mesh(shade, dark);
      group.position.set(x, y, z + t * length);
      paper.position.y = -0.25;
      group.add(paper);
      for (const dir of [-1, 1]) {
        const rim = new Mesh(cap, copper);
        rim.position.y = -0.25 + dir * 0.2;
        if (dir === -1) rim.rotation.z = Math.PI;
        group.add(rim);
      }
      root.add(group);
      lamps.push({ group, paper, phase: x + i * 1.55, stage });
    }
  }
  strand(-65.35, -5, 6, 1);
  strand(-77.35, -5, 6, 3);
  // The working lantern sits between the two labels on Hugo's workbench.
  const lamp = new Group();
  lamp.position.set(-75, deck + 0.88, 4.79);
  const glass = new Mesh(shade, gold);
  glass.position.y = 0.25;
  lamp.add(glass);
  for (const dir of [-1, 1]) {
    const rim = new Mesh(cap, copper);
    rim.position.y = 0.25 + dir * 0.2;
    if (dir === -1) rim.rotation.z = Math.PI;
    lamp.add(rim);
  }
  for (let n = 0; n < 6; n++) {
    const strut = new Mesh(line, copper);
    strut.scale.y = 0.35;
    strut.position.set(0.164 * Math.sin((n * Math.PI) / 3), 0.25, 0.164 * Math.cos((n * Math.PI) / 3));
    lamp.add(strut);
  }
  root.add(lamp);
  const panel = scope.own(new PlaneGeometry(2.62, 0.6));
  for (const [x, z, name, sub] of [
    [-63, 1, 'The Blue Oar', 'BOAT REPAIRS'],
    [-75, 1, 'Glass Garden', 'HUGO’S NURSERY'],
    [-75, -5, 'Tide & Sound', 'CHART ROOM'],
    [-63, -5, 'Last Crumb', 'BAKERY  /  TEA'],
  ] as const) {
    const sheet = document.createElement('canvas');
    sheet.width = 1048;
    sheet.height = 240;
    const c = sheet.getContext('2d')!;
    c.fillStyle = x === -63 ? (z === 1 ? '#164665' : '#963929') : z === 1 ? '#224b36' : '#184a50';
    c.fillRect(0, 0, 1048, 240);
    c.strokeStyle = '#ecc788';
    c.lineWidth = 5;
    c.strokeRect(12, 12, 1024, 216);
    c.textAlign = 'center';
    c.font = 'bold 104px Georgia,serif';
    c.fillStyle = '#fff2d4';
    c.fillText(name, 524, 126, 981);
    c.font = '600 40px system-ui';
    c.fillStyle = '#ffde99';
    c.fillText(sub, 524, 194);
    const map = scope.own(new CanvasTexture(sheet));
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = 4;
    const ink = scope.own(new MeshBasicNodeMaterial());
    ink.colorNode = texture(map)
      .rgb.mul(0.64)
      .div(toneMappingExposure as unknown as Node<'float'>);
    const sign = new Mesh(panel, ink);
    sign.position.set(x, deck + 3.02, z + (z === 1 ? -0.24 : 0.24));
    if (z === 1) sign.rotation.y = Math.PI;
    root.add(sign);
  }
  let preview: string | undefined;
  return {
    preview(value: string | undefined) {
      preview = value;
    },
    tick(t: number, festival: Festival, atNursery = false) {
      glass.material = (preview ?? festival.colour) === 'amber' ? gold : jade;
      lamp.visible = atNursery || festival.next >= 3;
      for (const lamp of lamps) {
        lamp.group.rotation.z = 0.055 * Math.sin(t * 1.65 + lamp.phase);
        lamp.paper.material =
          festival.next >= lamp.stage ? ((preview ?? festival.colour) === 'amber' ? gold : jade) : dark;
      }
    },
    dispose: () => scope.dispose(),
  };
}
