import { PerspectiveCamera, Vector3 } from 'three/webgpu';
import { describe, expect, it } from 'vitest';
import { CameraLens } from '../src/navigation/CameraLens';
import { photoTan } from '../src/navigation/pose';
import { fileName, fitInto, SHAPES, sizeOf } from '../src/ui/print';

describe('a picture', () => {
  it('has its shape, whole blocks of pixels, and no more of them than the device can draw', () => {
    for (const { ratio } of SHAPES) for (const most of [1.5e6, 2.4e6, 4e6]) {
      const [w, height] = sizeOf(ratio, most);
      expect(w % 8 + height % 8).toBe(0);
      expect(w * height).toBeLessThanOrEqual(most * 1.001);
      expect(w * height).toBeGreaterThan(most * 0.97);
      expect(w / height).toBeCloseTo(ratio, 1);
      expect(Math.abs(w / height / ratio - 1)).toBeLessThan(0.008);
    }
  });

  it('is as large as its shape can be in what the bar leaves free', () => {
    const view = { left: 16, top: 16, width: 1408, height: 792 }, wide = fitInto(1.5, view), tall = fitInto(9 / 16, { left: 8, top: 8, width: 374, height: 752 });
    expect(wide).toEqual({ left: 16 + (1408 - 1188) / 2, top: 16, width: 1188, height: 792 });
    expect(tall.width).toBe(374); expect(tall.height).toBeCloseTo(664.9, 1); expect(tall.top).toBeCloseTo(8 + (752 - 664.9) / 2, 1);
  });

  it('is named after the home and its light, in letters every device knows', () => {
    expect(fileName('Aurora Villa', 'Golden hour')).toBe('aurora-villa-golden-hour.jpg');
    expect(fileName('Señor Ó’Brien’s  casa!', '4:54 PM')).toBe('senor-obriens-casa-4-54-pm.jpg');
    expect(fileName('家')).toBe('home.jpg');
  });
});

describe('the viewfinder', () => {
  /** Where a point of the world lies in the picture, from -1 to 1. */
  const inPicture = (camera: PerspectiveCamera, { x, y, wide, high }: { x: number; y: number; wide: number; high: number }, at: Vector3): [number, number] => { const p = at.clone().project(camera); return [(p.x - x) / wide, (p.y - y) / high]; };

  for (const [name, aspect, finder] of [['a wide window', 1.6, { x: 0, y: 0.08, wide: 0.825, high: 0.88 }], ['a phone', 0.46, { x: 0, y: 0.09, wide: 0.96, high: 0.55 }], ['a phone on its side', 2.16, { x: -0.12, y: 0, wide: 0.6, high: 0.94 }]] as const) {
    it(`shows what a 24 mm lens takes, level and in the middle, on ${name}`, () => {
      const camera = new PerspectiveCamera(50, aspect, 0.05, 100), lens = new CameraLens(camera, { clientWidth: 900 * aspect, clientHeight: 900 }), ratio = aspect * finder.wide / finder.high, tan = photoTan(ratio);
      lens.finder = finder;
      lens.reset();
      lens.choose('photo', false);
      lens.place({ x: 0, y: 1.65, z: 0, yaw: 0, pitch: 0 }, Infinity);
      // The middle and a corner of the film.
      expect(inPicture(camera, finder, new Vector3(0, 1.65, -5)).map((v) => +v.toFixed(5) + 0)).toEqual([0, 0]);
      const [x, y] = inPicture(camera, finder, new Vector3(5 * tan * ratio, 1.65 + 5 * tan, -5));
      expect(x).toBeCloseTo(1, 5); expect(y).toBeCloseTo(1, 5);
      expect(lens.film).toBeCloseTo(tan);
      // Looking down moves the lens: what was upright stays so.
      lens.place({ x: 0, y: 1.65, z: 0, yaw: 0, pitch: -0.3 }, Infinity);
      const head = inPicture(camera, finder, new Vector3(1, 2, -4)), foot = inPicture(camera, finder, new Vector3(1, 0, -4));
      expect(head[0]).toBeCloseTo(foot[0], 5);
      // An opened home keeps the longer lens it is looked at with.
      lens.long = true;
      expect(lens.film).toBeCloseTo(tan * 0.6);
    });
  }
});
