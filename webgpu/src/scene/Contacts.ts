import { BufferAttribute, BufferGeometry, Mesh, MeshBasicNodeMaterial, type Node } from 'three/webgpu';
import { attribute, float, smoothstep, uv } from 'three/tsl';
import { ResourceScope, type Disposable } from '../core/ResourceScope';
import { DETAIL_LAYER } from '../rendering/layers';
import type { HomePlan, PlanItem } from './plan';

type F = Node<'float'>; type V4 = Node<'vec4'>;
/** Shade on what a thing stands on: its middle, its size and turn in degrees, and how dark it is. */
export interface Contact { at: readonly [x: number, y: number, z: number]; turn: number; w: number; d: number; dark: number }
type Furnished = Pick<HomePlan, 'items' | 'rooms' | 'batches'>;

/** Metres that shade reaches past a piece of furniture, past a leg, and past something small as a share of its size. */
const REACH = 0.07, REACH_LEG = 0.035, REACH_SMALL = 0.12;
/** How dark it is under what stands flat on the floor, under a table or a chair, around its legs, and under small things. */
const DARK = 0.28, DARK_OPEN = 0.13, DARK_LEG = 0.3, DARK_SMALL = 0.28;
/** What stands on wheels, close over the floor along its whole length, and how dark it is there. */
const ON_WHEELS = /^(car|work-van)$/, DARK_WHEELS = 0.5;
/** Metres that a thing on a table measures at most, and how high at least what is no mat. */
const SMALL = 0.7, FLAT = 0.04;
/** What hangs from a ceiling, which a plan lists by the floor below it. */
const HANGS = /pendant|chandelier|ceiling|hanging|bar-light|track|bay-lamp|enamel|duct|truss|curtain|papers/;
/** Metres above what it lies on, and how far a thing may stand from where its shade is sought. */
const LIFT = 0.003, NEAR = 0.03;
/** Metres above the floor up to which something touches it. */
const LOW = 0.004;
/** Legs are told apart in cells this wide, and no leg is wider than the second. */
const CELL = 0.05, LEG = 0.22;

/** Where a point lies in a thing's own frame. */
const locally = ({ at, turn }: PlanItem, x: number, z: number): readonly [u: number, v: number] => {
  const a = turn * Math.PI / 180, dx = x - at[0], dz = z - at[2];
  return [dx * Math.cos(a) - dz * Math.sin(a), dx * Math.sin(a) + dz * Math.cos(a)];
};
const inside = (item: PlanItem, x: number, z: number, slack = 0): boolean => { const [u, v] = locally(item, x, z); return Math.abs(u) <= item.size[0] / 2 + slack && Math.abs(v) <= item.size[2] / 2 + slack; };

/** What of each thing touches the floor, as cells of its own frame. */
function footprints(standing: readonly { item: PlanItem; floor: number }[], { rooms, batches }: Furnished): Map<PlanItem, Set<number>> {
  const found = new Map(standing.map(({ item }) => [item, new Set<number>()])), near = rooms.map((room) => standing.filter(({ item }) => item.zone === room.id));
  for (const { kind, positions, indices, ranges } of batches) {
    if (kind !== 'surface' && kind !== 'thin') continue;
    for (const { zone, start, count } of ranges) {
      const here = near[zone];
      if (!here || here.length === 0) continue;
      const lowest = here[0]!.floor - NEAR, highest = here[0]!.floor + LOW, touches = (v: number): boolean => { const y = positions[v * 3 + 1]!; return y < highest && y > lowest; };
      const mark = (x: number, z: number): void => { for (const { item } of here) if (inside(item, x, z, NEAR)) { const [u, v] = locally(item, x, z); found.get(item)!.add((Math.floor(u / CELL) + 512) * 1024 + Math.floor(v / CELL) + 512); } };
      for (let i = start; i < start + count; i += 3) for (let k = 0; k < 3; k++) {
        const p = indices[i + k]!, q = indices[i + (k + 1) % 3]!;
        if (!touches(p) || !touches(q)) continue;
        // The whole edge counts, or a cupboard would stand on its four corners.
        const x = positions[p * 3]!, z = positions[p * 3 + 2]!, dx = positions[q * 3]! - x, dz = positions[q * 3 + 2]! - z, steps = Math.min(200, Math.ceil(Math.hypot(dx, dz) / CELL * 1.5));
        for (let n = 0; n <= steps; n++) mark(x + dx * n / Math.max(1, steps), z + dz * n / Math.max(1, steps));
      }
    }
  }
  return found;
}
/** Cells side by side make one foot: its middle and its size in the frame of its thing. */
function feet(cells: Set<number>): { u: number; v: number; w: number; d: number }[] {
  const left = new Set(cells), out: { u: number; v: number; w: number; d: number }[] = [];
  for (const first of cells) {
    if (!left.delete(first)) continue;
    let [u0, v0, u1, v1] = [Infinity, Infinity, -Infinity, -Infinity];
    for (const open = [first]; open.length > 0;) {
      const cell = open.pop()!, u = Math.floor(cell / 1024), v = cell % 1024;
      u0 = Math.min(u0, u); u1 = Math.max(u1, u + 1); v0 = Math.min(v0, v); v1 = Math.max(v1, v + 1);
      for (const next of [cell - 1024, cell + 1024, cell - 1, cell + 1, cell - 1025, cell - 1023, cell + 1023, cell + 1025]) if (left.delete(next)) open.push(next);
    }
    out.push({ u: ((u0 + u1) / 2 - 512) * CELL, v: ((v0 + v1) / 2 - 512) * CELL, w: (u1 - u0) * CELL, d: (v1 - v0) * CELL });
  }
  return out;
}

/** Where things stand on a floor, a rug or a piece of furniture in the rooms of a home. What hangs from a ceiling or on a wall has none. */
export function contactsOf(plan: Furnished): Contact[] {
  const floors = new Map(plan.rooms.filter((room) => room.indoor).map((room) => [room.id, room.box.min[1]])), within = plan.items.filter((item) => floors.has(item.zone)), out: Contact[] = [];
  const low = ({ at, zone }: PlanItem): boolean => Math.abs(at[1] - floors.get(zone)!) < NEAR, mats = within.filter((item) => item.size[1] < FLAT && low(item)), solid = within.filter(({ size: [, h] }) => h >= FLAT);
  const standing = solid.filter((item) => low(item) && !HANGS.test(item.type)).map((item) => ({ item, floor: floors.get(item.zone)! })), touching = footprints(standing, plan);
  for (const { item, floor } of standing) {
    const { turn, size: [w, , d] } = item, legs = feet(touching.get(item)!), open = legs.length > 1 && legs.every((leg) => leg.w <= LEG && leg.d <= LEG), a = turn * Math.PI / 180;
    const on = (x: number, z: number): number => floor + LIFT + Math.max(0, ...mats.filter((mat) => inside(mat, x, z)).map((mat) => mat.size[1]));
    out.push({ at: [item.at[0], on(item.at[0], item.at[2]), item.at[2]], turn, w: w + REACH * 2, d: d + REACH * 2, dark: ON_WHEELS.test(item.type) ? DARK_WHEELS : open ? DARK_OPEN : DARK });
    if (open) for (const leg of legs) { const x = item.at[0] + leg.u * Math.cos(a) + leg.v * Math.sin(a), z = item.at[2] - leg.u * Math.sin(a) + leg.v * Math.cos(a); out.push({ at: [x, on(x, z) + LIFT / 3, z], turn, w: leg.w + REACH_LEG * 2, d: leg.d + REACH_LEG * 2, dark: DARK_LEG }); }
  }
  for (const item of solid) {
    const { at: [x, y, z], turn, size: [w, , d], zone } = item, reach = REACH_SMALL * Math.min(w, d);
    if (!low(item) && Math.max(w, d) < SMALL && solid.some((under) => under !== item && under.zone === zone && under.at[1] < y - NEAR && under.at[1] + under.size[1] > y - NEAR && inside(under, x, z))) out.push({ at: [x, y + LIFT, z], turn, w: w + reach * 2, d: d + reach * 2, dark: DARK_SMALL });
  }
  return out;
}

/** The shade under furniture and small things, as one mesh, for devices that work out none while drawing. Without it chairs and lamps seem to float. */
export class Contacts implements Disposable {
  readonly mesh: Mesh;
  private readonly scope = new ResourceScope();

  constructor(plan: Furnished) {
    const shades = contactsOf(plan), positions = new Float32Array(shades.length * 12), places = new Float32Array(shades.length * 8), sizes = new Float32Array(shades.length * 16), indices = new Uint16Array(shades.length * 6);
    shades.forEach(({ at: [x, y, z], turn, w, d, dark }, i) => {
      const a = turn * Math.PI / 180, soft = Math.min(w, d) * 0.4;
      [[-1, -1], [-1, 1], [1, 1], [1, -1]].forEach(([s, t], k) => {
        const u = s! * w / 2, v = t! * d / 2;
        positions.set([x + u * Math.cos(a) + v * Math.sin(a), y, z - u * Math.sin(a) + v * Math.cos(a)], (i * 4 + k) * 3);
        places.set([u, v], (i * 4 + k) * 2);
        sizes.set([w / 2 - soft, d / 2 - soft, soft, dark], (i * 4 + k) * 4);
      });
      indices.set([0, 1, 2, 0, 2, 3].map((k) => i * 4 + k), i * 6);
    });
    const geometry = this.scope.own(new BufferGeometry()), material = this.scope.own(new MeshBasicNodeMaterial({ color: 0, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })), size = attribute<'vec4'>('shade', 'vec4') as unknown as V4;
    geometry.setAttribute('position', new BufferAttribute(positions, 3));
    geometry.setAttribute('uv', new BufferAttribute(places, 2));
    geometry.setAttribute('shade', new BufferAttribute(sizes, 4));
    geometry.setIndex(new BufferAttribute(indices, 1));
    // Even under the thing, and gone where the shade ends: a rectangle with round corners.
    material.opacityNode = smoothstep(float(0), float(1), uv().abs().sub(size.xy).max(0).length().div(size.z)).oneMinus().mul(size.w) as unknown as F;
    material.name = 'contacts';
    this.mesh = new Mesh(geometry, material);
    this.mesh.name = 'contacts';
    this.mesh.renderOrder = -1;
    this.mesh.layers.set(DETAIL_LAYER);
  }

  dispose(): void { this.scope.dispose(); }
}
