import { buildMarketLane } from './marketLane';
import { planHome } from '../scene/homePlan';
import { coastalHillside } from '../scene/homes/coastalHillside';
import { outline } from '../scene/homes/build/planting';
import { OUTSIDE } from '../scene/homes/build/kit';
import type { Brush, Surface, Vec3 } from '../scene/geometry/MeshBuilder';
import { parseHomeSpec } from '../scene/schema/HomeSpec';
import { stations, stops, type District, deck } from './layout';

// The house, furniture, sliders, swimming terrace, drive and steps remain the
// native HomeSpec. Extend its west gravel court at the level of the last tread.
export function waterfront(mode: District, texels?: number) {
  const city = mode === 'city';
  const plaza = { x: -82, z: -17, w: 63, d: 30 };
  const spec = parseHomeSpec({
    ...coastalHillside,
    furniture: [
      ...coastalHillside.furniture!,
      // Daybeds on the lee side of the quay and a listening corner in Felix's window.
      { kind: 'outdoor-sofa', at: [-24, 8.3], turn: 0, size: [2.1, 0.81, 0.88] },
      { kind: 'drum-table', at: [-23.84, 9.38] },
      { kind: 'planter', at: [-22.41, 8.19], size: [0.64, 1.69, 0.64] },
      { kind: 'outdoor-sofa', at: [-39.6, -2.52], turn: 8, size: [2.24, 0.81, 0.88] },
      { kind: 'planter', at: [-41.32, -2.57], size: [0.78, 1.58, 0.78] },
      { kind: 'swivel-chair', at: [-40.63, -9.22], turn: 34, surface: { finish: 'boucle', color: '#9b633f' } },
      { kind: 'drum-table', at: [-41.55, -9.25] },
      { kind: 'planter', at: [-35.04, -9.12], size: [0.68, 1.88, 0.68] },
      { kind: 'arc-lamp', at: [-29.62, -9.81], turn: 96 },
      { kind: 'swivel-chair', at: [-28.77, -9.39], turn: 20, surface: { finish: 'boucle', color: '#52706b' } },
      { kind: 'planter', at: [-21.69, -7.36], size: [0.53, 1.88, 0.53] },
      { kind: 'planter', at: [-30.34, -7.37], size: [0.53, 1.69, 0.53] },
    ],
    id: 'lantern-quay-' + mode,
    name: city ? 'Lantern Quay · Port district' : 'Lantern Quay · Fishing village',
    grounds: [
      ...coastalHillside.grounds!,
      { rect: plaza, y: deck, soft: 2, surface: { finish: 'travertinePaver', color: '#b9ad99' } },
    ],
    terrain: {
      ...coastalHillside.terrain,
      seaLevel: -3.25,
      shore: 40,
      slope: 0.22,
      capes: [
        { at: -42, reach: -59, width: 30, height: 5 },
        { at: -185, reach: 170, width: 47, height: 31 },
        { at: 148, reach: 110, width: 53, height: 28 },
      ],
    },
    viewpoint: { eye: [-21, 1.16, 4.7], target: [-34, 0.76, -0.2] },
  });
  return planHome(spec, texels, 1, (h, ground, bounds) => {
    // The hillside's scrub drifts continue to the cliff, except on reclaimed land.
    h.plants = h.plants.filter((p) => p.x > -18.6 || p.x < -82.4 || p.z < -17.4 || p.z > 13.4);
    for (const patch of h.grass) patch.holes = [...patch.holes, outline(plaza)];
    const b = h.b,
      random = h.random('waterfront');
    const brush = (finish: Surface['finish'], color: string) => b.batch(OUTSIDE, { finish, color });
    const cream = brush('stucco', '#ede2ca'),
      sand = brush('stucco', '#c28d6b'),
      stone = brush('boardConcrete', '#8c8b7e'),
      white = brush('paintedWood', '#f2e9d7'),
      pine = brush('paintedWood', '#245459'),
      iron = brush('blackMetal', '#2b3536'),
      red = brush('paintedWood', '#a74330'),
      brass = brush('bronze', '#b08744'),
      timber = brush('cedar', '#a8784e'),
      dark = brush('walnut', '#624736'),
      tile = brush('honedStone', city ? '#424d52' : '#a2513f'),
      linen = brush('linen', '#fff4dd'),
      pane = b.batch(OUTSIDE, { finish: 'gloss', color: '#9ec7cd' }, 'glass', false);
    function box(m: Brush, x: number, y: number, z: number, w: number, height: number, d: number, solid = false) {
      b.box(m, [x - w / 2, y, z - d / 2], [x + w / 2, y + height, z + d / 2], {
        collide: solid,
        occlude: solid,
        bake: solid,
        bevel: solid ? 0.006 : 0,
      });
    }
    function rod(m: Brush, a: Vec3, c: Vec3, r: number, top = r) {
      b.cylinder(m, a, c, r, { top, segments: 10, bevel: 0 });
    }
    function mast(m: Brush, x: number, y: number, z: number, r: number, t: number) {
      rod(m, [x, y, z], [x, y + t, z], r);
    }
    function window(x: number, y: number, z: number, w: number, height: number) {
      b.quad(pane, [x - w / 2, y, z], [w, 0, 0], [0, height, 0], { bake: false });
      for (const s of [-1, 0, 1]) box(pine, x + (s * w) / 2, y, z, 0.07, height, 0.13);
      box(white, x, y - 0.07, z, w + 0.22, 0.08, 0.38);
      box(pine, x, y + height * 0.72, z, w, 0.06, 0.13);
    }
    function store(records: boolean) {
      const wall = records ? sand : cream,
        trim = records ? pine : red;
      // A full-depth room behind the shopfront, with a recessed working counter.
      box(wall, 0, 0, -7.9, 9, 3.6, 0.2, true);
      for (const side of [-1, 1]) {
        box(wall, side * 4.4, 0, -4, 0.2, 3.6, 8, true);
        box(wall, side * 2.8, 0, 0, 3.4, 0.66, 0.24, true);
        box(wall, side * 2.8, 2.55, 0, 3.4, 1.05, 0.24, true);
        for (const dx of [-1.52, 1.52]) box(wall, side * 2.8 + dx, 0.66, 0, 0.36, 1.89, 0.24, true);
        window(side * 2.8, 0.66, 0.04, 2.7, 1.9);
        box(trim, side * 1.06, 0, 0.04, 0.12, 2.6, 0.26, true);
        box(trim, side * 2.8, 0, 0.13, 3.4, 0.21, 0.08);
        // Painted canvas awnings with a scalloped rail.
        for (let k = -3; k <= 3; k++) {
          const x = side * 2.8 + k * 0.47,
            m = k % 2 ? linen : trim;
          b.place([x, 2.76, 0.72], 0, () => box(m, 0, 0, 0, 0.47, 0.044, 1.38), { pitch: 16 });
          box(m, x, 2.37, 1.38, 0.47, 0.22, 0.05);
        }
        rod(iron, [side * 4.16, 2, 0.18], [side * 4.16, 2.56, 1.35], 0.023);
      }
      box(wall, 0, 2.55, 0, 2.2, 1.05, 0.24, true);
      box(trim, 0, 2.6, 0.19, 2.84, 0.68, 0.14);
      box(timber, 0, 0, -3.6, 4.8, 0.93, 0.82, true);
      box(dark, 0, 0.93, -3.6, 4.92, 0.07, 0.93);
      for (const x of [-3.5, -1.75, 0, 1.75, 3.5]) box(dark, x, 0, -7.5, 0.064, 2.5, 0.55, true);
      for (let k = 0; k < 4; k++) {
        box(timber, 0, 0.38 + 0.58 * k, -7.5, 7, 0.046, 0.55);
        for (let i = 0; i < 28; i++)
          box(
            [dark, red, pine, white, brass][Math.floor(random() * 5)],
            (i - 13.5) * 0.247,
            0.426 + 0.58 * k,
            -7.44,
            0.21,
            0.29 + random() * 0.19,
            0.32
          );
      }
      for (const x of [-1.22, 1.22]) {
        if (records) {
          box(iron, x, 1, -3.61, 0.67, 0.1, 0.58);
          mast(iron, x, 1.1, -3.61, 0.24, 0.034);
          mast(red, x, 1.134, -3.61, 0.084, 0.004);
          rod(brass, [x + 0.26, 1.17, -3.78], [x + 0.16, 1.17, -3.52], 0.014);
        } else {
          box(iron, x, 1, -3.6, 0.72, 0.54, 0.28);
          for (const dx of [-0.23, 0.23]) {
            rod(stone, [x + dx, 1.63, -3.69], [x + dx, 1.63, -3.51], 0.205);
            for (let k = 0; k < 6; k++)
              rod(
                iron,
                [x + dx + 0.13 * Math.cos(k * 1.047), 1.63 + 0.13 * Math.sin(k * 1.047), -3.52],
                [x + dx + 0.13 * Math.cos(k * 1.047), 1.63 + 0.13 * Math.sin(k * 1.047), -3.5],
                0.048
              );
          }
        }
      }
      box(cream, 0, 3.45, -4, 9.45, 0.24, 8.6, true);
      const levels = city ? (records ? 4 : 2) : records ? 1 : 0;
      for (let k = 0; k < levels; k++) {
        const y = 3.69 + 2.84 * k;
        box(wall, 0, y, -4, 9, 2.84, 8, true);
        box(white, 0, y, -0.1, 9.3, 0.13, 0.78);
        for (const x of [-3, 0, 3]) {
          box(iron, x, y + 0.52, 0.03, 1.65, 1.82, 0.07);
          window(x, y + 0.52, 0.09, 1.65, 1.82);
          for (const s of [-1, 1]) box(trim, x + s * 1.12, y + 0.52, 0.09, 0.52, 1.82, 0.13);
          for (let i = -4; i <= 4; i++) mast(iron, x + i * 0.24, y, 0.25, 0.019, 0.93);
          box(iron, x, y + 0.92, 0.25, 2.08, 0.05, 0.05);
        }
      }
      const top = 3.69 + levels * 2.84;
      if (city) {
        box(stone, 0, top, -4, 9.4, 0.31, 8.4);
        box(cream, 1, top + 0.31, -4, 3, 1.48, 4);
        mast(iron, -2, top, -6, 0.04, 4);
      } else {
        for (const s of [-1, 1]) {
          b.place(
            [0, top + 0.92, -4 + s * 2.16],
            0,
            () => {
              box(tile, 0, 0, 0, 9.72, 0.13, 4.78);
              for (let i = -22; i <= 22; i++) box(tile, i * 0.216, 0.124, 0, 0.052, 0.052, 4.78);
            },
            { pitch: s * 24 }
          );
          b.polygon(
            wall,
            [
              [s * 4.49, top, -4 - s * 4],
              [s * 4.49, top, -4 + s * 4],
              [s * 4.49, top + 2, -4],
            ],
            { bake: false }
          );
        }
        box(wall, 2.94, top, -5, 0.74, 2.44, 0.61);
        box(tile, 2.94, top + 2.44, -5, 0.84, 0.13, 0.72);
      }
    }
    function tree(x: number, z: number, height: number) {
      box(stone, x, 0, z, 1.32, 0.37, 1.32, true);
      box(dark, x, 0.37, z, 1.18, 0.04, 1.18);
      for (let i = 0; i < 7; i++)
        h.plants.push({
          species: i ? 'lavender' : 'olive',
          height: i ? 0.4 + random() * 0.17 : height,
          y: deck + 0.41,
          x: x + (i ? 0.49 * Math.sin(i) : 0),
          z: z + (i ? 0.49 * Math.cos(i) : 0),
          tone: 0.8 + random() * 0.34,
          turn: random() * 360,
        });
    }
    b.place([0, deck, 0], 0, () => {
      box(stone, -37.5, -4, -2, 37, 3.99, 30);
      for (const [x, z, height] of [
        [-21, -2, 4.3],
        [-32, -6, 5],
        [-43.6, -5, 4.5],
        [-54, -9, 5.6],
        [-45, -12, 6],
        [-55, -3, 4.1],
        [-53, 2, 4.8],
        [-40, 9, 4.4],
        [-29, 9, 4.7],
        [-22, 10, 4.1],
      ])
        tree(x, z, height);
      b.place([-26, 0, -8], 0, () => store(false));
      b.place([-38, 0, -8], 0, () => store(true));
      for (const key of stations) {
        const [x, , z] = stops[key];
        // Match the cast cabinet's 54 × 36 cm top so the receiver can step beside the hinge.
        b.collider([x - 0.27, 0, z - 0.18], [x + 0.27, 1.18, z + 0.18]);
      }
      // Outdoor cinema and slatted seating.
      box(iron, -50, 0.9, -12, 7, 4.2, 0.2, true);
      box(linen, -50, 1.08, -11.88, 6.64, 3.84, 0.06);
      for (const x of [-53, -47]) box(dark, x, 0, -12, 0.22, 5.3, 0.26, true);
      for (const z of [-3, -1.1])
        for (const x of [-52.6, -47.4]) {
          for (const offset of [-0.84, 0.84]) box(iron, x + offset, 0, z, 0.1, 0.44, 0.54, true);
          box(timber, x, 0.44, z, 2.2, 0.07, 0.52, true);
          box(timber, x, 0.52, z + 0.22, 2.2, 0.39, 0.06, true);
        }
      // Guyed radio aerial and the hanging brass harbour bell.
      for (const x of [-50, -49]) {
        mast(iron, x, 0, 7, 0.066, 9);
        for (let j = 0; j < 8; j++) rod(iron, [x, j, 7], [-99 - x, j + 1, 7], 0.026);
      }
      b.collider([-50.1, 0, 6.9], [-48.9, 9, 7.1]);
      mast(red, -49.5, 8, 7, 0.044, 4);
      box(timber, -49.5, 2.87, 7, 2.6, 0.14, 0.16);
      rod(brass, [-49.5, 1.93, 7], [-49.5, 2.82, 7], 0.39, 0.13);
      mast(iron, -49.5, 1.79, 7, 0.063, 0.36);
      // The produce stall. The sloped sail leaves the centre aisle clear.
      for (const x of [-36.6, -31.4]) for (const z of [0.64, 3.35]) box(dark, x, 0, z, 0.11, 3.25, 0.11, true);
      b.place([-34, 3.26, 2], 0, () => box(linen, 0, 0, 0, 5.84, 0.095, 3.53), { pitch: 7 });
      box(timber, -34, 0, 2.38, 4.7, 0.77, 0.96, true);
      // Orchard fruit in shallow slatted trays. A few stems and leaves break
      // up the rows, and a mechanical scale takes the centre of the counter.
      const fruit = ['#9c3126', '#ead267', '#618146', '#e18a2c', '#5c2e41'].map((c) => brush('plaster', c));
      for (let i = 0; i < 26; i++) box(i % 3 ? timber : dark, -36.25 + i * 0.18, 0.02, 2.86, 0.174, 0.7, 0.027);
      box(pine, -34, 0.7, 2.86, 4.76, 0.083, 0.084);
      for (let k = 0; k < 5; k++) {
        const x = -35.8 + 0.9 * k;
        if (k === 2) {
          box(pine, x, 0.78, 2.5, 0.59, 0.15, 0.45);
          box(iron, x, 0.93, 2.44, 0.24, 0.45, 0.17);
          rod(pine, [x, 1.17, 2.48], [x, 1.17, 2.64], 0.245);
          rod(linen, [x, 1.17, 2.64], [x, 1.17, 2.65], 0.209);
          for (let j = -6; j <= 6; j++) {
            const a = j * 0.34;
            rod(
              iron,
              [x + 0.18 * Math.sin(a), 1.17 + 0.18 * Math.cos(a), 2.655],
              [x + 0.15 * Math.sin(a), 1.17 + 0.15 * Math.cos(a), 2.655],
              0.006
            );
          }
          rod(red, [x, 1.17, 2.66], [x + 0.081, 1.29, 2.66], 0.008);
          rod(stone, [x, 1.41, 2.43], [x, 1.5, 2.43], 0.128, 0.31);
          continue;
        }
        box(dark, x, 0.77, 2.38, 0.83, 0.076, 0.84);
        for (const s of [-1, 1]) {
          box(timber, x + s * 0.399, 0.83, 2.38, 0.03, 0.166, 0.84);
          for (const y of [0.83, 0.91]) box(timber, x, y, 2.38 + s * 0.405, 0.79, 0.059, 0.03);
        }
        for (let layer = 0; layer <= 1; layer++) {
          const span = 5 - layer;
          for (let i = 0; i < span * span; i++) {
            const u = x + ((i % span) - (span - 1) / 2) * 0.147 + (random() - 0.5) * 0.021;
            const v = 2.38 + (Math.floor(i / span) - (span - 1) / 2) * 0.147 + (random() - 0.5) * 0.021;
            const size = 0.06 + random() * 0.017,
              y = 0.837 + size + layer * 0.096;
            b.ellipsoid(fruit[k], [u, y, v], [size, size * (k === 1 ? 1.25 : 0.96), size], { segments: 7 });
            if (layer && random() > 0.6) {
              rod(dark, [u, y + 0.05, v], [u + 0.009, y + 0.1, v], 0.004);
              b.ellipsoid(fruit[2], [u + 0.033, y + 0.088, v], [0.035, 0.008, 0.017], { segments: 6 });
            }
          }
        }
      }
      for (const s of [-1, 1]) {
        rod(iron, [-36.6, 3.21, 2 + s * 1.35], [-31.4, 3.21, 2 + s * 1.35], 0.033);
        const x = -34 + s * 2.21;
        mast(iron, x, 2.32, 3.25, 0.008, 0.85);
        rod(pine, [x, 2.19, 3.25], [x, 2.36, 3.25], 0.185, 0.05);
        b.ellipsoid(linen, [x, 2.156, 3.25], [0.062, 0.084, 0.062]);
      }
      // Bollards, mooring cleats and two public timber piers.
      for (const x of [-46, -26]) {
        h.walkable.push({ rect: { x: x - 1.8, z: 13, w: 3.6, d: 16 }, y: deck });
        box(dark, x, -0.34, 21, 3.6, 0.3, 16);
        for (let i = 0; i < 80; i++) box(timber, x, -0.059, 13.1 + i * 0.2, 3.6, 0.059, 0.194);
        for (const s of [-1, 1]) {
          for (let i = 0; i <= 5; i++) {
            mast(dark, x + s * 1.72, -4, 13 + i * 3.16, 0.13, 4.86);
            mast(brass, x + s * 1.72, 0.86, 13 + i * 3.16, 0.14, 0.055);
          }
          box(iron, x + s * 1.72, 0.64, 21, 0.048, 0.046, 16, true);
        }
        box(iron, x, 0.65, 28.92, 3.55, 0.06, 0.08, true);
      }
      for (const [a, c] of [
        [-56, -47.8],
        [-44.2, -27.8],
        [-24.2, -19],
      ]) {
        box(stone, (a + c) / 2, 0, 12.86, c - a, 0.42, 0.27, true);
        box(iron, (a + c) / 2, 0.93, 12.86, c - a, 0.06, 0.05, true);
        for (let i = 0; i < Math.ceil((c - a) / 2); i++) mast(iron, a + i * 2, 0.42, 12.86, 0.036, 0.51);
      }
      for (const x of [-54, -41, -31, -21]) {
        mast(iron, x, 0, 11.8, 0.052, 3.32);
        mast(brass, x, 0, 11.8, 0.13, 0.34);
        mast(linen, x, 3.14, 11.8, 0.215, 0.46);
        rod(iron, [x, 3.6, 11.8], [x, 3.88, 11.8], 0.32, 0.04);
        b.collider([x - 0.1, 0, 11.7], [x + 0.1, 3.6, 11.9]);
      }
      buildMarketLane(h, city);
    });
    // A natural cliff crosses the site. Keep its coarse triangles under the paving, including the west steps and the house.
    ground.reclaimed = h.walkable
      .filter((f) => !f.ground)
      .map(({ rect, y, rise }) => ({ rect, y: Math.min(y, rise?.y1 ?? y) - 0.07 }));
    const water = ground.seaLevel;
    for (const [x, z, turn] of [
      [-41, 25, 14],
      [-34, 34, -23],
      [-53, 33, 18],
      [-64, 56, -11],
      [-19, 47, 40],
    ]) {
      b.place([x, water, z], turn, () => {
        const paint = x % 2 ? pine : red;
        // A clinker hull narrows at each end, with a staysail and mainsail.
        for (let k = -9; k <= 9; k++) {
          const width = 2.5 * (1 - Math.pow(Math.abs(k / 10), 2));
          box(paint, 0, -0.32, k * 0.44, width, 0.83, 0.45);
          box(white, 0, 0.5, k * 0.44, width + 0.06, 0.095, 0.456);
        }
        box(cream, 0, 0.57, 1, 1.8, 0.84, 2.6);
        box(pine, 0, 1.1, 1, 1.84, 0.21, 2.34);
        mast(iron, 0, 0.5, -0.8, 0.05, 10);
        for (const far of [-4, 3.5]) {
          rod(iron, [0, 10.37, -0.8], [0, 0.58, far], 0.017);
          const sail: Vec3[] = [
            [0, 9.89, -0.81],
            [0, 1.72, -0.81],
            [0.28, 1.72, far * 0.84],
          ];
          b.polygon(far < 0 ? linen : white, sail, { bake: false });
          b.polygon(far < 0 ? linen : white, sail.reverse(), { bake: false });
        }
      });
    }
    mast(stone, -65, water - 6, 41, 4, 7);
    rod(cream, [-65, water + 1, 41], [-65, water + 13, 41], 2.86, 1.53);
    mast(red, -65, water + 13, 41, 2.05, 0.57);
    mast(iron, -65, water + 13.57, 41, 1.43, 0.27);
    mast(brass, -65, water + 13.84, 41, 0.84, 1.86);
    for (let j = 0; j < 16; j++) {
      const pos = (i: number, r: number, y: number): Vec3 => [
        -65 + r * Math.cos((i * Math.PI) / 8),
        water + y,
        41 + r * Math.sin((i * Math.PI) / 8),
      ];
      const top = pos(j, 2, 14.55);
      rod(iron, pos(j, 2, 13.54), top, 0.036);
      rod(iron, top, pos(j + 1, 2, 14.55), 0.047);
      if (j % 2 === 0) rod(iron, pos(j, 1.4, 13.54), pos(j, 1.4, 15.87), 0.082);
    }
    for (let i = 0; i < 3; i++) {
      const z = 42.95 + i * 0.41,
        y = water + 10 - i * 3.3;
      box(pine, -65, y, z, 0.52, 1.18, 0.23);
      box(white, -65, y - 0.08, z, 0.76, 0.11, 0.36);
    }
    rod(red, [-65, water + 15.81, 41], [-65, water + 17.24, 41], 2, 0.16);
    bounds.min = [-82, bounds.min[1], bounds.min[2]];
    bounds.max = [bounds.max[0], city ? 16 : 12, 29];
  });
}
