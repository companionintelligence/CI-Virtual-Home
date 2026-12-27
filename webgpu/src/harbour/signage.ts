import {
  BufferGeometry,
  CanvasTexture,
  DoubleSide,
  Float32BufferAttribute,
  LinearFilter,
  Mesh,
  MeshBasicNodeMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  type Group,
  type Node,
} from 'three/webgpu';
import { texture, toneMappingExposure, uniform, vec3 } from 'three/tsl';
import { ResourceScope } from '../core/ResourceScope';
import { deck } from './layout';

type Ink = CanvasRenderingContext2D;
const { PI, cos, sin } = Math;

function canvas(w: number, h: number) {
  const sheet = document.createElement('canvas');
  sheet.width = w;
  sheet.height = h;
  return sheet.getContext('2d', { alpha: false })!;
}

function disk(c: Ink, x: number, y: number, r: number, colour: string) {
  c.fillStyle = colour;
  c.beginPath();
  c.arc(x, y, r, 0, 2 * PI);
  c.fill();
}

function shop(records: boolean) {
  const c = canvas(834, 192);
  const paint = records ? '#174045' : '#87372d',
    ivory = '#fff3d4',
    brass = '#dfb575';
  c.fillStyle = paint;
  c.fillRect(0, 0, 834, 192);
  c.strokeStyle = brass;
  c.lineWidth = 3;
  c.strokeRect(10, 10, 814, 172);
  c.lineWidth = 1;
  c.strokeRect(16, 16, 802, 160);
  disk(c, 102, 96, 61, ivory);
  if (records) {
    disk(c, 102, 96, 57, paint);
    for (let r = 32; r < 54; r += 5) {
      c.beginPath();
      c.arc(102, 96, r, 0, 2 * PI);
      c.stroke();
    }
    disk(c, 102, 96, 26, brass);
  } else {
    for (let i = 0; i < 6; i++) disk(c, 102 + 39 * cos((i * PI) / 3), 96 + 39 * sin((i * PI) / 3), 14, paint);
  }
  disk(c, 102, 96, 7, paint);
  c.fillStyle = ivory;
  c.font = 'bold 82px Georgia, serif';
  c.textAlign = 'center';
  c.fillText(records ? 'Felix Records' : 'Rose Film House', 485, 113, 600);
  c.font = 'bold 23px sans-serif';
  c.fillStyle = brass;
  c.fillText(records ? 'VINYL    ·    RARITIES    ·    REPAIRS' : 'ARCHIVE    ·    RESTORATION    ·    16 MM', 485, 151);
  return c;
}

const captions = [
  'Two strangers on the quay',
  'A rustle, a pause, a tap',
  'The harbour answers',
  'Two sides of a record',
  'Before the last ferry',
  'The end',
];

// A two-colour print. The ferry pitches, its reflection scatters and the
// lighthouse sweeps across a succession of intertitles from the story.
function project(c: Ink, seconds: number, step: number) {
  const black = '#282320',
    paper = '#f8dfac';
  const sky = c.createLinearGradient(0, 0, 0, 210);
  sky.addColorStop(0, '#766654');
  sky.addColorStop(1, paper);
  c.fillStyle = sky;
  c.fillRect(0, 0, 664, 210);
  disk(c, 427, 142, 44, '#fff5d2');
  for (let layer = 0; layer < 2; layer++) {
    c.fillStyle = layer ? '#796751' : '#ac936e';
    c.beginPath();
    c.moveTo(0, 210);
    for (let x = 0; x <= 666; x += 6) {
      const h = sin(x * 0.021 + layer) * 17 + sin(x * 0.08) * 4 + sin(x * 0.6) * 2;
      c.lineTo(x, 174 + layer * 22 + h - Math.abs(x - 380) * 0.09);
    }
    c.lineTo(666, 210);
    c.fill();
  }
  const lamp = 473 * sin(seconds * 0.65);
  const beam = c.createLinearGradient(120, 86, 120 + lamp, 86);
  beam.addColorStop(0, '#fff2bd70');
  beam.addColorStop(1, '#fff2bd00');
  c.fillStyle = beam;
  c.beginPath();
  c.moveTo(120, 86);
  c.lineTo(120 + lamp, 22);
  c.lineTo(120 + lamp, 145);
  c.fill();
  c.fillStyle = black;
  c.fill(
    new Path2D(
      'M0 158 L53 167 L77 160 L90 168 L98 167 L109 95 L102 94 L102 89 L110 89 L110 81 L104 81 L120 68 L136 81 L130 81 L130 89 L138 89 L138 94 L131 95 L143 176 L166 179 L173 185 L207 191 L217 201 L251 210 L0 210 Z'
    )
  );
  c.fillStyle = paper;
  c.fillRect(113, 81, 14, 8);
  for (let y = 112; y < 164; y += 22) c.fillRect(117, y, 6, 9);

  c.fillStyle = '#594d40';
  c.fillRect(0, 210, 664, 174);
  for (let i = 0; i < 135; i++) {
    const y = (i * 29) % 123,
      x = ((i * 131) % 664) + 6 * sin(seconds * 2 + i);
    c.fillStyle = Math.abs(x - 427) < 55 ? '#fee6b689' : '#d9c39c54';
    c.fillRect(x, 210 + y, 4 + y * 0.19, 1 + y * 0.007);
  }
  c.save();
  c.translate(760 - ((seconds * 22 + 432) % 866), 246 + sin(seconds * 2) * 2);
  c.rotate(0.02 * sin(seconds * 1.7));
  c.fillStyle = black;
  c.fill(
    new Path2D(
      'M-87 -21 L-45 -15 L-40 -29 L-28 -29 L-28 -39 L-15 -39 L-15 -45 L0 -45 L0 -39 L18 -39 L18 -53 L29 -53 L29 -29 L51 -29 L51 -16 L80 -16 L73 0 L-70 0 Z'
    )
  );
  c.fillRect(-8, -66, 2, 26);
  c.fillRect(-15, -56, 16, 2);
  c.fillStyle = paper;
  for (let x = -33; x < 48; x += 12) c.fillRect(x, -25, 7, 6);
  c.fillRect(-22, -36, 34, 5);
  c.fillRect(-71, 2, 196, 2);
  c.restore();

  const shade = c.createRadialGradient(332, 180, 85, 332, 180, 374);
  shade.addColorStop(0, '#271e1300');
  shade.addColorStop(1, '#271e13bf');
  c.fillStyle = shade;
  c.fillRect(0, 0, 664, 384);
  c.fillStyle = black;
  c.fillRect(0, 308, 664, 76);
  c.strokeStyle = paper;
  c.strokeRect(22, 317, 620, 54);
  c.textAlign = 'center';
  c.fillStyle = paper;
  c.font = 'italic 31px Georgia, serif';
  c.fillText(captions[Math.min(step, captions.length - 1)], 332, 354);
  for (const edge of [0, 649]) {
    c.fillStyle = black;
    c.fillRect(edge, 0, 15, 384);
    c.fillStyle = '#a78e6d';
    for (let y = 4; y < 384; y += 24) c.fillRect(edge + 4, y, 7, 10);
  }
}

// The flock circles beyond the masts. Each bird has a keel and two jointed
// wings. All six share one dynamic position buffer and one draw call.
function gulls(parent: Group, scope: ResourceScope) {
  const geometry = scope.own(new BufferGeometry());
  const points = new Float32BufferAttribute(new Float32Array(6 * 9 * 3), 3);
  geometry.setAttribute('position', points);
  const faces: number[] = [];
  for (let i = 0; i < points.count; i += 9) {
    faces.push(i, i + 1, i + 2);
    for (const k of [i + 3, i + 6]) faces.push(i, i + 1, k, k, i + 1, k + 1, k, k + 1, k + 2);
  }
  geometry.setIndex(faces);
  const plumage = scope.own(new MeshBasicNodeMaterial({ side: DoubleSide }));
  plumage.colorNode = vec3(0.27, 0.26, 0.24).div(toneMappingExposure as unknown as Node<'float'>);
  const flock = new Mesh(geometry, plumage);
  flock.frustumCulled = false;
  flock.name = 'quay.gulls';
  parent.add(flock);
  scope.defer(() => flock.removeFromParent());
  return (t: number) => {
    for (let i = 0; i < 6; i++) {
      const a = 0.25 * t + i * 0.2 + 0.11 * sin(i + t * 0.3);
      const dx = cos(a),
        dz = sin(a);
      const x = -32 + (29 + 4 * cos(i * 8)) * dx;
      const z = 39 + (22 + 4 * sin(i * 6)) * dz;
      const y = 17 + 2 * sin(i * 5.1 + t * 0.54) + 2 * sin(a);
      const flap = 0.09 + 0.39 * sin(t * 16 + i) * Math.max(0, sin(t * 1.6 + i * 2));
      const k = i * 9;
      points.setXYZ(k, x - dz * 0.34, y, z + dx * 0.34);
      points.setXYZ(k + 1, x + dz * 0.15, y - 0.04, z - dx * 0.15);
      points.setXYZ(k + 2, x + dz * 0.31 + dx * 0.07, y, z - dx * 0.31 + dz * 0.07);
      for (let side = -1; side <= 1; side += 2) {
        const elbow = k + (side === -1 ? 3 : 6);
        const u = dx * side,
          v = dz * side,
          lift = flap + side * 0.14;
        points.setXYZ(elbow, x + u * 0.43 - dz * 0.15, y + lift * 0.53 + 0.09, z + v * 0.43 + dx * 0.15);
        points.setXYZ(elbow + 1, x + u * 0.4 + dz * 0.08, y + lift * 0.53 + 0.07, z + v * 0.4 - dx * 0.08);
        const reach = 0.87 - lift * lift * 0.4;
        points.setXYZ(elbow + 2, x + u * reach + dz * 0.16, y + lift, z + v * reach - dx * 0.16);
      }
    }
    points.needsUpdate = true;
  };
}

export function signage(parent: Group) {
  const scope = new ResourceScope();
  function mount(c: Ink, x: number, screen = false) {
    const map = scope.own(new CanvasTexture(c.canvas));
    map.colorSpace = SRGBColorSpace;
    if (screen) {
      map.generateMipmaps = false;
      map.minFilter = LinearFilter;
    } else map.anisotropy = 4;
    const material = scope.own(new MeshBasicNodeMaterial());
    const light = uniform(0.65);
    // As with FloorMarker, convert the target's display brightness into scene
    // units before the home's moving exposure and the film curve are applied.
    material.colorNode = texture(map)
      .rgb.mul(light)
      .div(toneMappingExposure as unknown as Node<'float'>);
    const geometry = scope.own(screen ? new PlaneGeometry(6.64, 3.84) : new PlaneGeometry(2.78, 0.64));
    const mesh = new Mesh(geometry, material);
    mesh.name = screen ? 'quay.silentFilm' : 'quay.shopSign';
    mesh.position.set(x, deck + (screen ? 3 : 2.94), screen ? -11.84 : -7.725);
    parent.add(mesh);
    scope.defer(() => mesh.removeFromParent());
    return { mesh, map, light };
  }
  const rose = mount(shop(false), -26),
    felix = mount(shop(true), -38);
  const c = canvas(664, 384);
  const cinema = mount(c, -50, true);
  const fly = gulls(parent, scope);
  let visible = true,
    frame = -1,
    lastStep = -1;
  cinema.mesh.onBeforeRender = () => {
    visible = true;
  };

  function tick(seconds: number, step: number, hour: number) {
    const sun = Math.max(0, sin(((hour - 6) * PI) / 12));
    rose.light.value = felix.light.value = 0.22 + 0.45 * sun;
    cinema.light.value = 0.94 - 0.21 * sun;
    fly(seconds);
    const next = Math.floor(seconds * 10);
    if ((visible && next !== frame) || lastStep !== step) {
      project(c, next / 10, step);
      frame = next;
      lastStep = step;
      cinema.map.needsUpdate = true;
      visible = false;
    }
  }
  tick(0, 0, 12);
  return { tick, dispose: () => scope.dispose() };
}
