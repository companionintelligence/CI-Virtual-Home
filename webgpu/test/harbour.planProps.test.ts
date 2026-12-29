import { createHarbourCast, residents } from '@opencompanion/harbour';
import { type BufferGeometry, Group, Matrix4, Mesh, type MeshStandardMaterial, Raycaster, Vector3 } from 'three/webgpu';
import { expect, it, vi } from 'vitest';
import { createPlanProps } from '../src/harbour/planProps';

function station(style: 'tin' | 'reel') {
  const cast = createHarbourCast(new Group(), '');
  const bench = cast.bench(style, { x: 4, y: 2, z: -12, yaw: Math.PI / 3 });
  const item = bench.root.getObjectByName('exchange-object')!;
  const stock = item.children[0] as Mesh;
  const door = bench.root.getObjectByName('exchange-door')!;
  return { cast, bench, item, stock, door };
}

it.each(['tin', 'reel'] as const)('fits six distinct props to the %s cabinet and inherits the full moving frame', style => {
  const { cast, bench, item, stock, door } = station(style);
  const props = createPlanProps(bench);
  const shapes = new Set<string>();
  for (const host of residents) {
    props.show(host);
    const visible = item.children.filter(o => o.visible);
    expect(visible).toHaveLength(1);
    const model = visible[0] as Mesh;
    expect(model).toBeInstanceOf(Mesh);
    expect(stock.visible).toBe(false);
    expect(model.userData.planHost).toBe(host);
    expect(door.visible).toBe(true);
    const g = model.geometry;
    const { position, color, normal } = g.attributes;
    expect(color.count).toBe(position.count);
    expect(normal.count).toBe(position.count);
    for (const attr of [position, color, normal]) expect(attr.array.every(Number.isFinite)).toBe(true);
    expect((g.index?.count ?? position.count) / 3).toBeLessThan(2100);
    g.computeBoundingBox();
    const { min, max } = g.boundingBox!;
    shapes.add(g.boundingBox!.getSize(new Vector3()).toArray().join(','));
    // The two resting surfaces are 95 mm below the grip centre.
    expect(min.y).toBeCloseTo(-0.095, 5);
    expect(max.y).toBeLessThan(0.077);
    expect(min.x).toBeLessThanOrEqual(-0.05);
    expect(max.x).toBeGreaterThanOrEqual(0.05);
    expect(Math.max(-min.x, max.x)).toBeLessThan(0.15);
    expect(Math.max(-min.z, max.z)).toBeLessThan(0.073);
    // Each grip falls on an actual surface, even on the open seed tray.
    model.updateWorldMatrix(true, false);
    const hit = (x: number, y: number) => {
      const origin = model.localToWorld(new Vector3(x, y, 0.09));
      const ray = new Raycaster(origin, new Vector3(0, 0, -1).transformDirection(model.matrixWorld));
      return ray.intersectObject(model).length > 0;
    };
    for (const x of [-0.05, 0.05]) expect(hit(x, 0), host).toBe(true);
    // The spindle and film perforations must stay open when backlit.
    if (host === 'liv') expect(hit(0, -0.014)).toBe(false);
    if (host === 'rose') {
      expect(hit(0.0675, -0.008)).toBe(false);
      expect(hit(0.0675, -0.016)).toBe(true);
    }
    // Exercise the carrier's translation and roll, including a rotated bench.
    for (const [x, y, z, roll] of [[0.038, 1.085, 0.365, 0], [0, 1.185, 0.596, 0],
      [-0.04, 1.295, 0.575, style === 'reel' ? 0.84 : 0.24], [0.065, 1.275, 0.073, 0]]) {
      item.position.set(x, y, z);
      item.rotation.z = roll;
      model.updateWorldMatrix(true, false);
      expect(model.matrixWorld.equals(item.matrixWorld)).toBe(true);
      expect(model.matrix.equals(new Matrix4())).toBe(true);
    }
    bench.reset();
    expect(item.position.toArray()).toEqual([0, 1.085, 0.097]);
    props.show();
    expect(item.children).toEqual([stock]);
    expect(stock.visible).toBe(true);
  }
  expect(shapes.size).toBe(residents.length);
  props.dispose();
  cast.dispose();
});

it('reuses each model, restores prior visibility and releases only owned resources', () => {
  const { cast, bench, item, stock } = station('reel');
  const stockDisposed = vi.spyOn(stock.geometry, 'dispose');
  const attachment = new Group();
  item.add(attachment);
  const props = createPlanProps(bench);
  props.show('hugo');
  const tray = item.children.find(o => o !== stock && o instanceof Mesh) as Mesh<BufferGeometry, MeshStandardMaterial>;
  const geometryDisposed = vi.spyOn(tray.geometry, 'dispose');
  const paintDisposed = vi.spyOn(tray.material, 'dispose');
  props.show('liv');
  expect(tray.parent).toBeNull();
  expect(attachment.visible).toBe(true);
  props.show('hugo');
  expect(tray.parent).toBe(item);
  props.show();
  stock.visible = false;
  props.show('hugo');
  props.dispose();
  props.dispose();
  props.show('hugo');
  expect(item.children).toEqual([stock, attachment]);
  expect(stock.visible).toBe(false);
  expect(stockDisposed).not.toHaveBeenCalled();
  expect(geometryDisposed).toHaveBeenCalledOnce();
  expect(paintDisposed).toHaveBeenCalledOnce();
  cast.dispose();
  expect(stockDisposed).toHaveBeenCalledOnce();
});

it('leaves unfamiliar SDK hierarchies alone', () => {
  const { cast, bench, item, stock } = station('tin');
  item.name = 'new-prop-layout';
  const props = createPlanProps(bench);
  props.show('rose');
  expect(item.children).toEqual([stock]);
  expect(stock.visible).toBe(true);
  props.dispose();
  cast.dispose();
});
