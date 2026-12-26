import { readFileSync } from 'node:fs';
import { PerspectiveCamera, Scene, Vector3, Vector4, WebGLCoordinateSystem, WebGPUCoordinateSystem, type Vector2, type WebGPURenderer } from 'three/webgpu';
import { describe, expect, it } from 'vitest';
import { aimMirror, drawMirrors, drawPlain, inPicture, lookingGlasses, PlanarReflection, type Flat } from '../src/rendering/tsl/planarReflection';
import { planHouse } from '../src/scene/house/planHouse';
import { seeded } from '../src/scene/noise';
import type { PlanRoom } from '../src/scene/plan';
import { Lookout } from '../src/scene/portals';

type Vec3 = [number, number, number];
const dot = (a: readonly number[], b: readonly number[]): number => a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]!;
const seenBy = (camera: PerspectiveCamera, [x, y, z]: Vec3): Vector4 => new Vector4(x, y, z, 1).applyMatrix4(camera.matrixWorldInverse).applyMatrix4(camera.projectionMatrix);

describe('mirror images', () => {
  it('show what a mirror has in front of it where the viewer sees it, and nothing behind it', () => {
    const random = seeded(3), any = (): Vec3 => [random() * 2 - 1, random() * 2 - 1, random() * 2 - 1];
    let compared = 0;
    for (let i = 0; i < 400; i++) {
      const way = any(), long = Math.hypot(...way), normal = way.map((v) => v / long) as Vec3, at = random() * 4 - 2, viewer = new PerspectiveCamera(60, 1.6, 0.05, 900), mirrored = new PerspectiveCamera();
      viewer.position.set(...any()).multiplyScalar(5);
      if (dot(normal, viewer.position.toArray()) - at < 0.1) continue;
      viewer.rotation.set(...any()).x *= 1.5;
      viewer.updateMatrixWorld();
      const x0 = random() * 1.5 - 1, y0 = random() * 1.5 - 1, part = [x0, y0, x0 + 0.1 + random() * (0.9 - x0), y0 + 0.1 + random() * (0.9 - y0)] as const;
      // The middle of that part shows the mirror.
      if (dot(normal, new Vector3((part[0] + part[2]) / 2, (part[1] + part[3]) / 2, 0.5).unproject(viewer).sub(viewer.position).toArray()) > -0.01) continue;
      for (const [system, reversed, near] of [[WebGPUCoordinateSystem, true, 1], [WebGPUCoordinateSystem, false, 0], [WebGLCoordinateSystem, false, -1]] as const) {
        aimMirror(mirrored, viewer, { normal, at }, system, reversed, part);
        for (let n = 0; n < 10; n++) {
          const point = any().map((v) => v * 6) as Vec3, off = dot(normal, point) - at, image = point.map((v, k) => v - 2 * off * normal[k]!) as Vec3, there = seenBy(viewer, image), here = seenBy(mirrored, point);
          if (Math.abs(off) < 0.01 || there.w < 0.05) continue;
          compared++;
          expect(here.x / here.w).toBeCloseTo((part[0] + part[2] - 2 * there.x / there.w) / (part[2] - part[0]), 3);
          expect(here.y / here.w).toBeCloseTo((2 * there.y / there.w - part[1] - part[3]) / (part[3] - part[1]), 3);
          expect(reversed ? here.z / here.w < near : here.z / here.w > near).toBe(off > 0);
        }
      }
    }
    expect(compared).toBeGreaterThan(1000);
  });

  it('come and go bit by bit as somebody walks past several mirrors, and the best is shown when they stop', () => {
    const wall = (x: number, wide: number): Flat => ({ kind: 'glass', normal: [0, 0, 1], at: 0, room: 0, corners: [[x, 0.5, 0], [x + wide, 0.5, 0], [x + wide, 1.9, 0], [x, 1.9, 0]] });
    const flats = [wall(-3, 0.8), wall(-0.4, 0.6), wall(2.2, 0.9)], floor: Flat = { kind: 'floor', normal: [0, 1, 0], at: 0, room: 0, corners: [[-5, 0, 0], [5, 0, 0], [5, 0, 5], [-5, 0, 5]] };
    const room = { indoor: true, box: { min: [-5, 0, 0], max: [5, 2.6, 5] } } as unknown as PlanRoom, scene = new Scene(), mirror = new PlanarReflection(0.5, { temporal: true });
    const state = mirror as unknown as { shown: Flat | null; amount: { value: number }; seen: Set<Flat> }, target = { now: null as unknown };
    const renderer = { coordinateSystem: WebGPUCoordinateSystem, reversedDepthBuffer: true, contextNode: null, getDrawingBufferSize: (to: Vector2) => to.set(1280, 720), getRenderTarget: () => target.now, setRenderTarget: (to: unknown) => { target.now = to; }, render: () => {} } as unknown as WebGPURenderer;
    const viewer = new PerspectiveCamera(60, 16 / 9, 0.05, 900), images = new Set<Flat>();
    mirror.add(scene);
    const lookout = new Lookout({ portals: [], joined: [] }, [room]), undo = mirror.load(flats, lookout);
    mirror.place(floor, { closed: true, inside: true });
    const draw = (x: number): void => { viewer.position.set(x, 1.6, 2.2); viewer.rotation.set(-0.25, Math.sin(x) * 0.6, 0, 'YXZ'); drawMirrors(renderer, scene, viewer); };
    let before = { shown: null as Flat | null, amount: 0, seen: new Set<Flat>() };
    for (let i = 0; i <= 600; i++) {
      draw(-3.5 + i / 600 * 7);
      const { shown, amount: { value: amount }, seen } = state;
      // Only what was or is out of the picture may change at once.
      if (shown === before.shown) expect(Math.abs(amount - before.amount)).toBeLessThan(0.08);
      else if (shown && before.shown && seen.has(before.shown) && before.seen.has(shown)) { expect(before.amount).toBeLessThan(0.08); expect(amount).toBeLessThan(0.08); }
      if (shown) images.add(shown);
      before = { shown, amount, seen };
    }
    expect(images.size).toBeGreaterThan(2);
    for (let i = 0; i < 8; i++) draw(3.5);
    expect(state.amount.value).toBe(1);
    expect(target.now).toBeNull();
    // A home that is taken down after the next one was built leaves that one its mirrors.
    const last = mirror.load(flats, lookout);
    for (const [take, left] of [[undo, 1], [last, 0]] as const) { take(); draw(3.5); expect(state.shown ? 1 : 0).toBe(left); }
  });

  it('are drawn in the same way as the light of a room is captured, so that neither throws away the shaders of the other', () => {
    const before = {} as WebGPURenderer['contextNode'], asked: unknown[] = [], scene = new Scene(), mirror = new PlanarReflection(0.5, { temporal: true });
    const renderer = { coordinateSystem: WebGPUCoordinateSystem, reversedDepthBuffer: true, contextNode: before, getDrawingBufferSize: (to: Vector2) => to.set(1280, 720), getRenderTarget: () => null, setRenderTarget: () => {}, render: () => { asked.push(renderer.contextNode); } } as unknown as WebGPURenderer;
    const viewer = new PerspectiveCamera(60, 16 / 9, 0.05, 900);
    viewer.position.set(0, 1.6, 2.2); viewer.rotation.set(-0.25, 0, 0, 'YXZ');
    mirror.add(scene);
    mirror.place({ kind: 'floor', normal: [0, 1, 0], at: 0, room: 0, corners: [[-5, 0, 0], [5, 0, 0], [5, 0, 5], [-5, 0, 5]] }, { closed: true, inside: true });
    drawMirrors(renderer, scene, viewer);
    drawPlain(renderer, () => { asked.push(renderer.contextNode); });
    expect(asked).toHaveLength(2);
    expect(asked[0]).toBe(asked[1]);
    expect(asked[0]).not.toBe(before);
    expect(() => { drawPlain(renderer, () => { throw new Error('lost'); }); }).toThrow('lost');
    expect(renderer.contextNode).toBe(before);
  });
  it('take up the part of the picture that their mirror does', () => {
    const camera = new PerspectiveCamera(90, 1, 0.05, 100), sheet = (x0: number, x1: number, z = -2): Vec3[] => [[x0, -9, z], [x1, -9, z], [x1, 9, z], [x0, 9, z]];
    camera.updateMatrixWorld();
    const m = camera.projectionMatrix.clone().multiply(camera.matrixWorldInverse).elements, right = inPicture(sheet(0, 9), m)!, slit = inPicture(sheet(-1, 0), m)!;
    expect(inPicture(sheet(-9, 9), m)!.share).toBeCloseTo(1, 5);
    expect([right.share, ...right.part]).toEqual([0.5, 0, -1, 1, 1].map((v) => expect.closeTo(v, 5)));
    expect([slit.share, ...slit.part]).toEqual([0.25, -0.5, -1, 0, 1].map((v) => expect.closeTo(v, 5)));
    expect(inPicture(sheet(-9, 9, 2), m)).toBeNull();
    expect(inPicture(sheet(3, 9), m)).toBeNull();
    // A wall beside the viewer reaches past them.
    expect(inPicture([[1, -9, 5], [1, -9, -5], [1, 9, -5], [1, 9, 5]], m)!.part[2]).toBeCloseTo(1, 5);
  });

  it.each(['mediterranean', 'corner-penthouse', 'bgfamily'])('are drawn for the glass of the mirrors in %s, without the ground edge', (id) => {
    const { batches, rooms } = planHouse(JSON.parse(readFileSync(`public/homes/${id}.json`, 'utf8')), { quality: 0.5 }), glasses = lookingGlasses(batches, rooms), middle = ({ corners }: (typeof glasses)[number]): Vec3 => [0, 1, 2].map((k) => corners.reduce((sum, q) => sum + q[k]! / 4, 0)) as Vec3;
    expect(glasses.length).toBeGreaterThan(3);
    for (const glass of glasses) {
      expect(Math.hypot(...glass.normal)).toBeCloseTo(1, 5);
      // It hangs or leans, and its outline lies in it.
      expect(Math.abs(glass.normal[1])).toBeLessThan(0.3);
      for (const q of glass.corners) expect(dot(glass.normal, q)).toBeCloseTo(glass.at, 5);
      const at = middle(glass), box = rooms[glass.room]?.box;
      if (box) for (const k of [0, 1, 2]) { expect(at[k]).toBeGreaterThan(box.min[k]! - 0.3); expect(at[k]).toBeLessThan(box.max[k]! + 0.3); }
      for (const other of glasses) if (other !== glass && dot(other.normal, glass.normal) > 0.9) expect(Math.hypot(...middle(other).map((v, k) => v - at[k]!))).toBeGreaterThan(0.1);
    }
  });
});
