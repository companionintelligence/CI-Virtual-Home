import { BlendMode, CustomBlending, Data3DTexture, LinearFilter, MeshBasicNodeMaterial, OneFactor, RedFormat, Vector3, type Mesh, type Node } from 'three/webgpu';
import { Fn, float, fract, fwidth, max, min, mix, mrt, normalLocal, positionWorld, select, smoothstep, texture3D, toneMappingExposure, uniform, vec2, vec3, vec4 } from 'three/tsl';
import type { HomeSession } from '../../../app/HomeSession';
import { ResourceScope, type Disposable } from '../../../core/ResourceScope';
import { whiteBalance } from '../../../rendering/toneMapping';
import { ZonedMesh } from '../../../rendering/ZonedMesh';
import type { Vec3 } from '../../../scene/geometry/MeshBuilder';

type F = Node<'float'>; type V2 = Node<'vec2'>; type V3 = Node<'vec3'>;

/** Metres along each side of a cell in which it is kept what has been seen, unless a room is too large for that, and cells along each side at most. */
const CELL = 0.12, MOST = 72;
/** Metres around a point that is hit in which surfaces count as seen, and the length of a triangle's side. */
const AROUND = 0.34, SIDE = 0.17;

/** A fine mesh of triangles that covers what has been seen of a room: the room's own surfaces, drawn once more. */
export class SeenMesh implements Disposable {
  private readonly scope = new ResourceScope();
  private readonly cells: Uint8Array<ArrayBuffer>;
  private readonly map: Data3DTexture;
  private readonly size: Vec3;
  private readonly count: Vec3;
  private readonly start: Vec3;
  private stale = false;

  constructor(session: HomeSession, room: string) {
    const home = session.home!, zone = home.plan.rooms.findIndex((r) => r.id === room), { min: low, max: high } = home.plan.rooms[zone]!.box;
    this.start = [low[0] - 0.2, low[1] - 0.2, low[2] - 0.2];
    const long = [0, 1, 2].map((k) => high[k]! - low[k]! + 0.4), count = this.count = long.map((l) => Math.min(MOST, Math.max(2, Math.ceil(l / CELL)))) as unknown as Vec3;
    this.size = long.map((l, k) => l / count[k]!) as unknown as Vec3;
    this.cells = new Uint8Array(count[0] * count[1] * count[2]);
    const map = this.map = this.scope.own(new Data3DTexture(this.cells, ...count));
    map.format = RedFormat; map.minFilter = map.magFilter = LinearFilter; map.unpackAlignment = 1; map.needsUpdate = true;
    const material = this.scope.own(this.material(new Vector3(...this.start), new Vector3(...long)));
    const parts: Mesh[] = [];
    home.group.traverse((o) => {
      if (!(o instanceof ZonedMesh) || !['surface', 'thin', 'floor', 'print', 'mirror', 'shade', 'cove'].includes((o.userData.batch as { kind: string } | undefined)?.kind ?? '')) return;
      const ranges = [...o['byZone'].values()].flat().filter((r) => r.zone === zone);
      if (ranges.length === 0) return;
      const mesh = new ZonedMesh(o.geometry, material, ranges, o['sight']);
      mesh.name = `scan:${o.name}`; mesh.renderOrder = 1; mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = false;
      parts.push(mesh);
    });
    for (const mesh of parts) { home.group.add(mesh); home.probes.excluded.add(mesh); }
    this.scope.defer(() => { for (const mesh of parts) { mesh.removeFromParent(); home.probes.excluded.delete(mesh); } });
  }

  /** A point of a surface has been seen. */
  see([x, y, z]: Vec3): void {
    const { cells, count, size, start } = this, at = [x, y, z].map((v, k) => (v - start[k]!) / size[k]! - 0.5), reach = size.map((s) => Math.ceil(AROUND / s));
    for (let k = -reach[2]!; k <= reach[2]!; k++) for (let j = -reach[1]!; j <= reach[1]!; j++) for (let i = -reach[0]!; i <= reach[0]!; i++) {
      const a = Math.round(at[0]!) + i, b = Math.round(at[1]!) + j, c = Math.round(at[2]!) + k;
      if (a < 0 || b < 0 || c < 0 || a >= count[0] || b >= count[1] || c >= count[2]) continue;
      const off = Math.hypot((a - at[0]!) * size[0], (b - at[1]!) * size[1], (c - at[2]!) * size[2]), more = Math.max(0, 1 - off / AROUND) * 90, n = (c * count[1] + b) * count[0] + a;
      if (more > 0 && cells[n]! < 255) { cells[n] = Math.min(255, cells[n]! + more); this.stale = true; }
    }
  }
  /** Sends what was seen since the last time to the graphics card. Returns whether there was anything. */
  update(): boolean { const { stale } = this; if (stale) { this.map.needsUpdate = true; this.stale = false; } return stale; }

  dispose(): void { this.scope.dispose(); }

  private material(from: Vector3, long: Vector3): MeshBasicNodeMaterial {
    const material = new MeshBasicNodeMaterial({ transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }), start = uniform(from) as unknown as V3, size = uniform(long) as unknown as V3;
    material.name = 'scan.mesh';
    const drawn = Fn(() => {
      const p = positionWorld as unknown as V3, n = (normalLocal as unknown as V3).abs().toVar(), seen = (texture3D(this.map as never, p.sub(start).div(size) as never).level(0 as never) as unknown as { r: F }).r.toVar();
      const flat = select(n.y.greaterThan(max(n.x, n.z)), p.xz, select(n.x.greaterThan(n.z), p.zy, p.xy)).div(SIDE).toVar() as unknown as V2;
      // Lines in three directions make triangles of one size.
      const b = flat.y.mul(1.1547).toVar(), a = flat.x.add(flat.y.mul(0.57735)).toVar(), line = (v: F): F => { const w = fwidth(v).max(1e-4), off = min(fract(v), fract(v).oneMinus()); return smoothstep(w.mul(1.5), w.mul(0.4), off).mul(smoothstep(0.55, 0.12, w)) as unknown as F; };
      const lines = max(line(a as unknown as F), line(b as unknown as F), line(a.sub(b) as unknown as F)).toVar(), facet = fract(vec2(a.floor().add(a.sub(b).floor().mul(3)), b.floor()).dot(vec2(0.618, 0.367)).mul(7.13));
      const there = smoothstep(0.1, 0.45, seen).toVar(), front = there.mul(smoothstep(0.9, 0.35, seen)).toVar();
      const light = mix(vec3(0.03, 0.5, 0.41), vec3(0.45, 1, 0.88), front).div(whiteBalance as unknown as V3).div((toneMappingExposure as unknown as F).max(1e-9)).mul(0.9);
      return vec4(light, there.mul(lines.mul(0.7).add(facet.mul(0.1)).add(0.07).add(front.mul(0.3))).clamp(0, 0.85));
    })().toVar() as unknown as Node<'vec4'>;
    material.colorNode = drawn.rgb;
    material.opacityNode = drawn.a;
    // It is a drawing on the picture: nothing of it glows.
    const keep = new BlendMode(CustomBlending);
    keep.blendSrc = keep.blendDst = OneFactor;
    material.mrtNode = mrt({ emissive: vec4(0, 0, 0, float(0)) }).setBlendMode('emissive', keep);
    return material;
  }
}
