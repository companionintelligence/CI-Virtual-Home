// Small static dioramas. Build in local furniture coordinates, then batch all
// the parts by shape and finish. Instance IDs retain their station for picking.
import * as THREE from './vendor/three/three.module.min.js';
import { linen, veneer } from './workplace-finish.js';

export const stations = ['desk', 'table', 'studio', 'server'] as const;
export type Station = typeof stations[number];
export type Theme = {
  description: string;
  wall: number; trim: number; floor: number; wood: number;
  accent: number; second: number; rug: number; sky: number;
};
export type Group = THREE.Group;
type Point = [number, number, number];
type Paint = (ctx: CanvasRenderingContext2D, width: number, height: number) => void;
export const ink = 0x203241, milk = 0xfff5dc, gold = 0xf5b747, teal = 0x21968c;
export const PI = Math.PI;
export const css = (color: number) => '#' + color.toString(16).padStart(6, '0');
export const mix = (a: number, b: number, t: number) => new THREE.Color(a).lerp(new THREE.Color(b), t).getHex();

function softBox(rx: number, ry: number, rz: number) {
  const box = new THREE.BoxGeometry(1, 1, 1, 3, 3, 3);
  const { position, normal, uv } = box.attributes;
  // Stretch the middle faces, keeping the bevels at the corners.
  const p = new THREE.Vector3(), n = new THREE.Vector3();
  const radius = [rx, ry, rz];
  for (let i = 0; i < position.count; i++) {
    p.fromBufferAttribute(position, i);
    n.set(0, 0, 0);
    for (let j = 0; j < 3; j++) {
      const v = p.getComponent(j);
      if (Math.abs(v) > .4) n.setComponent(j, Math.sign(v));
      p.setComponent(j, Math.sign(v) * (.5 - radius[j]));
    }
    // Match UVs to the stretched faces instead of squeezing a third of
    // the grain into each bevel.
    const face = Math.floor(i/16);
    const edge = (v: number, r: number) => v < .1 ? 0 : v < .5 ? r : v < .9 ? 1-r : 1;
    uv.setXY(i, edge(uv.getX(i),face<2 ? rz : rx), edge(uv.getY(i),face===2 || face===3 ? rz : ry));
    n.normalize();
    normal.setXYZ(i, n.x, n.y, n.z);
    position.setXYZ(i, p.x + n.x*rx, p.y + n.y*ry, p.z + n.z*rz);
  }
  return box;
}

function texture(width: number, height: number, paint: Paint) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext('2d')!, width, height);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

export class Model {
  readonly scene = new THREE.Scene();
  readonly anchors = {} as Record<Station, THREE.Vector3>;
  readonly targets: THREE.InstancedMesh[] = [];
  private readonly root = new THREE.Group();
  private readonly shapes = {
    box: new THREE.BoxGeometry(),
    soft: softBox(.14, .14, .14),
    slab: softBox(.034, .21, .066),
    ball: new THREE.SphereGeometry(.5, 12, 8),
    petal: new THREE.SphereGeometry(.5, 7, 5),
    cylinder: new THREE.CylinderGeometry(.5, .5, 1, 28),
    pot: new THREE.CylinderGeometry(.5, .36, 1, 18),
    ring: new THREE.TorusGeometry(.46, .04, 8, 32),
    plane: new THREE.PlaneGeometry(),
    disc: new THREE.CircleGeometry(.5,64),
  };
  private readonly solid = new THREE.MeshStandardMaterial({ roughness: .62 });
  private readonly oak = new THREE.MeshStandardMaterial({ roughness: .48, map: texture(512,256,veneer) });
  private readonly cloth = new THREE.MeshStandardMaterial({ roughness: .96, map: texture(128,128,linen) });
  private readonly brass = new THREE.MeshStandardMaterial({ roughness: .34, metalness: .24 });
  private readonly light = new THREE.MeshBasicMaterial();
  private readonly glow = new THREE.MeshBasicMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    map: texture(64,64,c => {
      const halo = c.createRadialGradient(32,32,0,32,32,32);
      halo.addColorStop(0,'#ffbd6542');
      halo.addColorStop(.42,'#ffa2541a');
      halo.addColorStop(1,'#ff9e4c00');
      c.fillStyle = halo;
      c.fillRect(0,0,64,64);
    }),
  });
  private readonly shade = new THREE.MeshBasicMaterial({
    transparent: true, depthWrite: false, map: texture(128, 128, (ctx) => {
      const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, 'rgba(31,14,20,.55)');
      g.addColorStop(.43, 'rgba(32,19,28,.32)');
      g.addColorStop(1, 'rgba(43,27,37,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
    }),
  });
  private readonly ground = new THREE.MeshBasicMaterial({
    transparent: true, depthWrite: false, map: texture(256,192,c => {
      // Paint only the blur. A solid stamp peeks past the bevel at low angles.
      c.shadowOffsetX = 256;
      c.shadowColor = '#19152b50';
      c.shadowBlur = 22;
      c.fillRect(39-256,26,178,140);
      c.shadowBlur = 7;
      c.fillRect(40-256,27,176,138);
    }),
  });
  private readonly surfaces = new Set<THREE.Material>([this.solid, this.light, this.shade, this.oak, this.cloth, this.brass, this.glow, this.ground]);
  private readonly batches = new Map<THREE.Material, Map<THREE.BufferGeometry, Group[]>>();

  constructor(readonly theme: Theme) {
    const sun = new THREE.DirectionalLight(0xffebd4, 2.04);
    sun.position.set(4, 9, 5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -7, right: 7, bottom: -7, top: 7, near: 1, far: 25 });
    sun.shadow.normalBias = .022;
    sun.shadow.bias = -.00035;
    const rim = new THREE.DirectionalLight(0xffefcf, 1.86);
    rim.position.set(-6, 4, -3);
    const sky = new THREE.HemisphereLight(0xe0edff,0xf2b394,1.37);
    const pool = new THREE.PointLight(0xffcc85, 4.8, 5.25, 2);
    pool.position.set(-1.25,3.42,-1.91);
    this.scene.add(sun,rim,sky,pool);
  }

  group(parent: Group, x = 0, y = 0, z = 0, yaw = 0) {
    const node = new THREE.Group();
    node.position.set(x, y, z);
    node.rotation.y = yaw;
    node.userData.station = parent.userData.station;
    parent.add(node);
    return node;
  }

  space(x = 0, y = 0, z = 0, yaw = 0) {
    return this.group(this.root, x, y, z, yaw);
  }

  station(id: Station, x: number, z: number, height: number, yaw = 0) {
    const node = this.space(x, 0, z, yaw);
    node.userData.station = id;
    this.anchors[id] = new THREE.Vector3(x, height, z);
    return node;
  }

  private part(parent: Group, shape: keyof Model['shapes'], color: number,
               x: number, y: number, z: number, w: number, h: number, d: number, finish: THREE.Material = this.solid) {
    const part = this.group(parent, x, y, z);
    part.scale.set(w, h, d);
    part.userData.color = color;
    const geo = this.shapes[shape];
    if (!this.batches.has(finish)) this.batches.set(finish, new Map());
    const batch = this.batches.get(finish)!;
    if (!batch.has(geo)) batch.set(geo, []);
    batch.get(geo)!.push(part);
    return part;
  }

  box(g: Group, color: number, x: number, y: number, z: number, w: number, h: number, d: number,
      shape: 'box' | 'soft' | 'slab' | 'lit' | 'wood' | 'cloth' | 'brass' = 'box') {
    const geo = shape === 'cloth' ? 'soft' : shape === 'wood' ? 'slab' :
      shape === 'lit' || shape === 'brass' ? 'box' : shape;
    const mat = shape === 'cloth' ? this.cloth : shape === 'wood' ? this.oak :
      shape === 'lit' ? this.light : shape === 'brass' ? this.brass : this.solid;
    return this.part(g, geo, color, x,y,z, w,h,d, mat);
  }

  drum(g: Group, color: number, x: number, y: number, z: number, r: number, h: number,
       style: 'pot' | 'lit' | 'cylinder' | 'wood' | 'cloth' = 'cylinder') {
    const mat = style === 'lit' ? this.light : style === 'wood' ? this.oak : style === 'cloth' ? this.cloth : this.solid;
    return this.part(g, style === 'pot' ? 'pot' : 'cylinder', color, x,y,z, r*2,h,r*2, mat);
  }

  ball(g: Group, color: number, x: number, y: number, z: number, w: number, h = w, d = w) {
    return this.part(g, 'ball', color, x,y,z, w,h,d);
  }

  petal(g: Group, color: number, x: number, y: number, z: number, w: number, h: number, d: number) {
    return this.part(g,'petal',color,x,y,z,w,h,d);
  }

  ring(g: Group, color: number, x: number, y: number, z: number, r: number, lit = false) {
    return this.part(g, 'ring', color, x,y,z, r*2,r*2,r*2, lit ? this.light : this.solid);
  }

  beam(g: Group, color: number, start: Point, end: Point, width: number, depth = width) {
    const a = new THREE.Vector3(...start), b = new THREE.Vector3(...end);
    const mid = a.clone().lerp(b, .5);
    const bar = this.box(g, color, mid.x,mid.y,mid.z, width,a.distanceTo(b),depth);
    bar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.sub(a).normalize());
    return bar;
  }

  shadow(g: Group, x: number, z: number, w: number, d: number, y = .035) {
    this.part(g, 'plane', 0xffffff, x,y,z, w,d,1, this.shade).rotation.x = -PI/2;
  }

  foundation(g: Group) {
    this.part(g,'plane',0xffffff,.075,-.465,.11,13.6,10.34,1,this.ground).rotation.x = -PI/2;
  }

  halo(g: Group, x: number, y: number, z: number, w: number, h: number, floor = false) {
    const spill = this.part(g,'plane',0xffffff,x,y,z,w,h,1,this.glow);
    if (floor) spill.rotation.x = -PI/2;
  }

  // Painted details share the same geometry as contact shadows.
  panel(g: Group, x: number, y: number, z: number, w: number, h: number, paint: Paint,
        facing: 'wall' | 'floor' | 'window' | 'round' = 'wall', size = 768) {
    const map = texture(size, Math.round(size*h/w), paint);
    const mat = facing === 'window' ? new THREE.MeshBasicMaterial({ map }) : new THREE.MeshStandardMaterial({ map });
    this.surfaces.add(mat);
    const face = this.part(g, facing === 'round' ? 'disc' : 'plane', 0xffffff, x,y,z, w,h,1, mat);
    if (facing === 'floor' || facing === 'round') face.rotation.x = -PI/2;
    return face;
  }

  finish() {
    this.root.updateMatrixWorld(true);
    const tint = new THREE.Color();
    for (const [material, geometries] of this.batches) {
      for (const [geometry, parts] of geometries) {
        const mesh = new THREE.InstancedMesh(geometry, material, parts.length);
        mesh.receiveShadow = !material.transparent;
        mesh.castShadow = material === this.solid || material === this.oak || material === this.cloth || material === this.brass;
        mesh.userData.stations = parts.map(p => p.userData.station);
        parts.forEach((p, i) => {
          mesh.setMatrixAt(i, p.matrixWorld);
          mesh.setColorAt(i, tint.setHex(p.userData.color));
        });
        if (!material.transparent && mesh.userData.stations.some(Boolean)) this.targets.push(mesh);
        this.scene.add(mesh);
      }
    }
    this.batches.clear();
    this.root.clear();
  }

  dispose() {
    this.scene.children.forEach(child => child.dispose?.());
    Object.values(this.shapes).forEach(geometry => geometry.dispose());
    this.surfaces.forEach(material => {
      material.map?.dispose();
      material.dispose();
    });
  }
}
