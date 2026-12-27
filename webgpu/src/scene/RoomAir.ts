import {
  BufferAttribute, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry,
  Mesh, MeshBasicNodeMaterial, Vector3, type Color, type Node,
} from 'three/webgpu';
import { attribute, cameraWorldMatrix, mix, positionGeometry, smoothstep, varying, vec3, vec4 } from 'three/tsl';
import { ResourceScope } from '../core/ResourceScope';
import { DETAIL_LAYER } from '../rendering/layers';
import { airy } from '../rendering/tsl/airy';
import { growthOf, type Growth } from './foliage/crowns';
import type { Vec3 } from './geometry/MeshBuilder';
import type { HomePlan, Luminaire } from './plan';
import type { Beam } from './Sunbeams';

const unit = (n: number): number => n - Math.floor(n);
const seed = (n: number): number => unit(Math.sin(n*139.87 + 6.72)*21739.27);
/** The share of its life in which a leaf falls; for the rest it lies on the ground. */
const FALLS = 0.6;
const fade = (age: number): number => Math.min(1, age*7, (1-age)*5);
const clamp = (n: number): number => Math.min(1, Math.max(n, 0));

/** Evaluate a drifting particle at a time, independent of the frame rate.
 * Limit travel to the shorter of the two strips of lit glass and the floor. */
export function inShaft(beam: Beam, sun: Vector3, index: number, time: number, out: Vector3): number {
  const { center, right, halfWidth, halfHeight, rows, columns, floor } = beam;
  const phase = seed(index)*6.28, age = unit(time * (0.075 + seed(index+19)*0.042) + seed(index+42));
  // It sways and sinks by a hand's breadth, however wide the window is.
  const u = seed(index+12)*1.52 - 0.76 + Math.min(0.16, 0.07/halfWidth)*Math.sin(time*0.42 + phase);
  const v = seed(index+23)*1.24 - 0.62 + Math.min(0.26, 0.24/halfHeight)*(0.5-age) + Math.min(0.11, 0.05/halfHeight)*Math.cos(time*0.33 + phase);
  const y = center[1] + v*halfHeight;
  const limit = Math.min(rows[Math.floor((v+1)*2)]!, columns[Math.floor((u+1)*2)]!, (y-floor)/Math.max(sun.y, 0.02), 3.8);
  if (limit < 0.3) return 0;
  const d = 0.16 + (limit-0.25) * (0.12 + seed(index+17)*0.68) + 0.06*Math.sin(time*0.37 + phase);
  out.set(center[0]+right[0]*u*halfWidth, y, center[2]+right[2]*u*halfWidth).addScaledVector(sun,-d);
  return fade(age) * clamp(beam.strength) * (0.58+0.42*Math.cos(time*1.35+phase));
}

/** All nearby sources share one depth-tested draw. No simulation textures,
 * camera feedback or reprojection. Each eye builds its own facing quad. */
export class RoomAir {
  private readonly scope = new ResourceScope();
  private readonly geometry = this.scope.own(new InstancedBufferGeometry());
  private readonly anchor: InstancedBufferAttribute;
  private readonly tint: InstancedBufferAttribute;
  private readonly spin: InstancedBufferAttribute;
  private readonly material = this.scope.own(new MeshBasicNodeMaterial({ transparent: true, depthWrite: false, fog: false }));
  readonly mesh = new Mesh(this.geometry, this.material);
  private readonly motes: number;
  private readonly trees: Growth[];
  private readonly fires: Luminaire[];
  private readonly p = new Vector3();
  private readonly reduced = typeof matchMedia !== 'undefined' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  private count = 0;
  /** Sparks or dust are drawn near the viewer, not only leaves under the trees. */
  inside = false;
  get still(): boolean { return !!this.reduced?.matches; }

  constructor(plan: HomePlan, ground: (x: number, z: number) => number, limit: number, private readonly living = false, gathered = false) {
    const { geometry, material, mesh } = this;
    this.fires = plan.luminaires.filter(l => l.kind === 'fire');
    this.trees = growthOf(plan.plants.filter(p => p.height > 2.3 && !/palm|spruce|cypress|pine|fir|cedar/.test(p.species)), ground).filter(g => g.tree);
    this.motes = limit > 12 ? 36 : limit > 6 ? 24 : 12;
    const field = (name: string): InstancedBufferAttribute => {
      const data = new InstancedBufferAttribute(new Float32Array(4 * this.motes * 8), 4);
      data.setUsage(DynamicDrawUsage);
      geometry.setAttribute(name, data);
      return data;
    };
    this.anchor = field('airAnchor'); this.tint = field('airTint'); this.spin = field('airSpin');
    geometry.setAttribute('position', new BufferAttribute(new Float32Array([-1,-1,0, 1,-1,0, 1,1,0, -1,1,0]),3));
    geometry.setIndex([0,1,2,0,2,3]);
    const spot = attribute<'vec4'>('airAnchor','vec4'), turn = attribute<'vec4'>('airSpin','vec4');
    const xy = positionGeometry.xy, dx = xy.x.mul(turn.z);
    const offset = vec4(dx.mul(turn.x).sub(xy.y.mul(turn.y)), dx.mul(turn.y).add(xy.y.mul(turn.x)), 0, 0);
    material.positionNode = spot.xyz.add(cameraWorldMatrix.mul(offset).xyz.mul(spot.w)) as unknown as Node<'vec3'>;
    const ink = varying(attribute<'vec4'>('airTint','vec4')), shape = varying(turn).w, uv = varying(positionGeometry).xy;
    const r2 = uv.dot(uv), halo = r2.mul(-4).exp().mul(0.31).add(r2.mul(-31).exp().mul(0.69));
    const rib = uv.x.add(uv.y.mul(uv.y).mul(0.18)).abs();
    const leaf = smoothstep(1, 0.82, rib.add(uv.y.mul(uv.y)));
    const cover = mix(halo, leaf, shape).mul(ink.w) as unknown as Node<'float'>;
    if (living) airy(material, { gathered });
    material.opacityNode = cover;
    material.colorNode = ink.xyz.mul(living ? cover : 1).mul(mix(vec3(1), vec3(smoothstep(0.03,0.18,rib).mul(-0.35).add(1)), shape)) as unknown as Node<'vec3'>;
    mesh.name = 'airborne';
    mesh.layers.set(DETAIL_LAYER);
    mesh.frustumCulled = false;
    mesh.renderOrder = 4;
    mesh.visible = false;
  }

  private add(x: number, y: number, z: number, size: number, r: number, g: number, b: number, alpha: number, angle = 0, width = 1, leaf = 0): void {
    if (alpha < 0.005 || this.count >= this.anchor.count) return;
    const i = this.count++;
    this.anchor.setXYZW(i,x,y,z,size);
    this.tint.setXYZW(i,r,g,b,alpha);
    this.spin.setXYZW(i,Math.cos(angle),Math.sin(angle),width,leaf);
  }

  update(t: number, viewer: Vector3, sun: Vector3, exposure: number, beams: readonly Beam[], opened: boolean, open: Color, rain: number): void {
    this.count = 0;
    this.inside = false;
    this.mesh.visible = false;
    this.geometry.instanceCount = 0;
    if (opened || this.still) return;
    const near = (v: Vec3, range: number): number => clamp(2 - 2*this.p.set(...v).distanceTo(viewer)/range);
    for (const { position, facing } of this.fires) {
      const light = near(position, 9);
      if (!light) continue;
      for (let i=0; i<10; i++) {
        const age = unit(t*(0.64+0.53*seed(i))+seed(i+30)), lateral = (seed(i+41)-0.5)*0.32 + age*0.05*Math.sin(8*t+4*i);
        const x = position[0] + lateral*facing[2], z = position[2] - lateral*facing[0];
        this.add(x, position[1]-0.09+age*(0.19+0.23*seed(i+5)), z, 0.018, 1.3, 0.41*(1-age), 0.034*(1-age), light*fade(age)*(1-age), 0, 0.5);
      }
    }
    for (const [j, beam] of beams.entries()) {
      const light = near(beam.center, 7.5);
      if (!light) continue;
      for (let i=0; i<this.motes; i++) {
        // Dust hangs in the air of a room and hardly moves: any faster and a speck smears into a scratch.
        const strength = inShaft(beam, sun, i+73*j, t*0.25, this.p);
        const d = this.p.distanceTo(viewer), white = this.living ? 1.7/Math.max(exposure, 0.01) : Math.min(1.1, 0.95/Math.max(exposure, 0.01));
        this.add(this.p.x,this.p.y,this.p.z, (0.003+0.002*seed(i))*(this.living ? 1.6 : 1)*Math.max(1,d*0.72), white,white*0.92,white*0.71, light*strength*clamp((d-0.25)*2));
      }
    }
    this.inside = this.count > 0;
    // One low-frequency gust across neighbouring crowns. Separate tumbles
    // cause each leaf to catch the light at a slightly different time.
    for (const { x,y,z,rx,foot } of this.trees) {
      const light = clamp(2 - Math.hypot(x-viewer.x,foot-viewer.y,z-viewer.z)/11);
      if (!light || rain > 0.2 || this.count >= this.anchor.count) continue;
      const gust = Math.sin(0.87*t - x*0.29 - z*0.13);
      for (let i=0; i<4; i++) {
        const n = x+z*5.4+31*i, phase = seed(n)*6.28;
        const age = unit(t*(0.05+seed(n+1)*0.04)+seed(n+2)), down = Math.min(1, age/FALLS), loose = 1-down**4;
        const px = x + Math.cos(phase)*rx*0.72 + 0.18*gust*loose + down*0.5, pz = z + Math.sin(phase)*rx*0.72 + 0.22*Math.sin(t+phase)*loose;
        if (sun.y > 0.03) {
          // On the ground it lies flat, its long side across.
          const lies = down === 1, flutter = lies ? 0.4 : Math.sin(4.1*t+phase), lit = 0.21 + flutter*0.07, seen = Math.min(1, age*9, (1-age)*9);
          this.add(px, y-(y-foot-0.02)*down, pz, 0.052, open.r*lit, open.g*lit*(0.5+0.4*seed(n)), open.b*lit*0.17, light*seen*clamp((sun.y-0.03)*6), lies ? Math.PI/2 : phase+t*1.9, 0.11+0.41*Math.abs(flutter), 1);
        } else if (!this.living) {
          const pulse = (0.5+0.5*Math.sin(phase+t*(1.4+seed(n))))**4;
          this.add(px, foot+0.72+0.35*Math.sin(t*0.65+phase), pz, 0.061, 0.082,0.084,0.018, light*fade(age)*pulse*clamp((0.03-sun.y)*14));
        }
      }
    }
    this.geometry.instanceCount = this.count;
    if (!this.count) return;
    this.mesh.visible = true;
    this.anchor.needsUpdate = this.tint.needsUpdate = this.spin.needsUpdate = true;
  }

  dispose(): void { this.scope.dispose(); }
}
