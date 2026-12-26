/** Changes of plan for the live, walkable homes. Keep the order of existing rooms
 * (their indices identify tour stops). Append new spaces, never renumber a room. */
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function check(ok, name) {
  if (!ok) throw new Error(`The layout of ${name} changed. Review scripts/lived-in.mjs before rebuilding.`);
}

function gallery({ levels, site }) {
  // Two separate roof boxes under one long canopy. The old outside doors
  // opened onto the roof membrane. Link them inside the existing overhang.
  const roof = levels.find(l => l.id === 'l3');
  check(same(roof.footprint.map(f => [f.x, f.w]), [[-2, 2.5], [4.2, 5.4]]) &&
    same(roof.openings.map(o => [o.side, o.at]), [['E', 0], ['W', -2.1]]), 'Aurora’s roof');
  const bounds = { x: 0.5, z: -1.6, w: 3.7, d: 3.2 };
  // The original trough stood on the open roof, right in the new aisle.
  const trough = site.find(p => p.type === 'planter' && same(p.at, [2.3, -0.2]) && p.y === 6.22);
  check(trough, 'the roof planter');
  trough.at = [2.35, -2.35];
  roof.footprint.push(bounds);
  roof.partitions.push(
    { from: [0.5, -1.6], to: [0.5, 1.6], door: 1.6, doorW: 1, doorStyle: 'single' },
    { from: [4.2, -1.6], to: [4.2, 1.6], door: 0.82, doorW: 1.32, doorStyle: 'cased' },
  );
  roof.openings = [
    { side: 'N', at: 2.35, type: 'glass', w: 3.1, h: 2.1, frame: '#364742' },
    { side: 'S', at: 2.35, type: 'window', w: 3.1, h: 1.4, sill: 0.6, frame: '#364742' },
  ];
  roof.rooms.push({ no: '22', name: 'Winter Garden', program: 'sunroom', bounds, floor: { kind: 'tile' }, items: [] });
}

function workshop({ levels, hero }) {
  const ground = levels.find(l => l.id === 'l1'), wall = ground.partitions.find(p => same(p.from, [-6.8, 0]) && same(p.to, [-3.8, 0]));
  const picture = ground.rooms.find(r => r.name === 'Living Room').items.find(i => i.type === 'triptych' && same(i.at, [-4.6, -0.078]));
  check(wall?.door === null && picture && same(hero.at, [-4.6, -0.3]), 'Duc’s cycle workshop');
  // Keep the full kitchen run. The passage crosses the clear end of the
  // living room wall, just past the bicycle and the rehung triptych.
  Object.assign(wall, { door: 2.32, doorW: 0.98, doorStyle: 'single' });
  hero.at[0] = picture.at[0] = -5.7;
  picture.w = 1.36;
}

function undercroft({ levels }) {
  const ground = levels.find(l => l.id === 'l0'), bay = ground.footprint.find(f => f.x === -9.16);
  const garage = ground.rooms.find(r => r.name === 'Garage');
  check(bay?.w === 6 && garage?.bounds.w === 6 && !ground.partitions?.length, 'the Hwang garage');
  // Close the 160 mm slot, then separate workshop and potting room with
  // one wall and a door beside the worktable, clear of the bicycle.
  bay.w = garage.bounds.w = 6.16;
  ground.partitions = [{ from: [-3, -4], to: [-3, 2.2], door: 3.72, doorW: 1, doorStyle: 'single' }];
}

function cottage({ levels }) {
  // Convert the garage wing. Light from two sides for the bedroom, laundry
  // and bikes behind carriage doors at the drive. Keep the north garden exit.
  const l = levels.find(l => l.id === 'l1'), garage = l.rooms.find(r => r.name === 'Garage');
  const wall = l.partitions.find(p => same(p.from, [-7, 0.5]) && same(p.to, [-7, 6]));
  const bay = l.openings.find(o => o.type === 'garage' && o.at === -9.75);
  check(garage?.items.length === 6 && wall?.door === null && bay, 'the Tuala cottage');
  const keep = garage.items.filter(i => ['washing-machine', 'dryer', 'bicycle'].includes(i.type));
  check(keep.length === 3, 'the laundry');
  // A clear presentation area in front of Malia's easel. Breakfast gets
  // the light of the north window while both French doors stay usable.
  const sunroom = l.rooms.find(r => r.name === 'Sunroom');
  for (const [type, x, z, to] of [
    ['bistro-table', 8.2, 2.9, [7.97, 0.58]],
    ['bentwood-chair', 7.55, 2.9, [7.32, 0.58]],
    ['bentwood-chair', 8.85, 2.9, [8.62, 0.58]],
    ['fern', 8.6, 1, [8.7, 1.94]],
  ]) {
    const item = sunroom.items.find(i => i.type === type && same(i.at, [x,z]));
    check(item, 'the sunroom table');
    item.at = to;
  }
  const bounds = { x: -12.5, z: 4.5, w: 5.5, d: 2 };
  Object.assign(garage, { name: 'Boot Room', bounds, program: 'laundry', items: keep });
  for (const item of keep) {
    if (item.type === 'bicycle') continue;
    item.at = [-12.08, item.type === 'dryer' ? 5.96 : 5.16];
  }
  Object.assign(bay, { type: 'door', w: 1.8, leaf: 'double' });
  Object.assign(wall, { door: 1.33, doorW: 0.96, doorStyle: 'single' });
  l.partitions.push({ from: [-12.5, 4.5], to: [-7, 4.5], door: 3.45, doorW: 0.94, doorStyle: 'single' });
  l.openings.push({ side: 'N', at: -11.05, type: 'window', w: 1.7, h: 1.3, sill: 0.88, grid: '2x2', frame: '#52697a' });
  l.rooms.push({ no: '09', name: 'Garden Bedroom', program: 'bedroom', bounds: { x: -12.5, z: 0.5, w: 5.5, d: 4 },
    floor: { kind: 'honey-oak' }, walls: { kind: 'paint', color: '#e6e3d4' }, items: [] });
}

function teens({ levels }) {
  const [ground, upstairs] = levels, study = ground.rooms.find(r => r.name === 'Study');
  const spare = upstairs.rooms.find(r => r.name === 'Nursery'), jean = upstairs.rooms.find(r => r.name === 'Kids Room');
  check(spare?.items.some(i => i.type === 'changing-table') && jean?.items.some(i => i.type === 'crib') &&
    study?.items.some(i => i.type === 'toddler-bed'), 'the Hollin bedrooms');
  // Give Steve a door of his own upstairs. Keep a spare daybed by John’s
  // desk downstairs, where the original plan had him sleeping.
  study.items = study.items.filter(i => !['toddler-bed', 'teddy-bear'].includes(i.type));
  Object.assign(spare, { name: 'Steve’s Room', program: 'bedroom', items: [] });
  jean.program = 'bedroom';
  jean.items = jean.items.filter(i => ['writing-desk', 'dining-chair', 'pendant-lamp'].includes(i.type));
}

function photoRoom({ levels }) {
  const upper = levels.find(l => l.id === 'l2');
  const studio = upper.rooms.find(r => r.name === 'Nursery');
  check(studio && same(studio.bounds, { x: -9, z: 2.9, w: 5.3, d: 2.6 }), 'the Brennan archive');
  // The teenagers make albums here. Keep a wide opening onto the lounge,
  // with a return to keep the workbench out of the path to the bathroom.
  upper.partitions.push({ from: [-3.7,2.9], to: [-3.7,5.5], door: 1.13, doorW: 1.32, doorStyle: 'cased' });
  Object.assign(studio, {
    name: 'Photo Archive', program: 'study', items: [], lock: true,
    palette: { fabric: '#71847f', wood: '#966344', accent: '#b87748' },
    walls: { kind: 'paint', color: '#e8e5d8' },
  });
}

function loft({ levels }) {
  const top = levels.find(l => l.id === 'l4'), room = top.rooms.find(r => r.name === 'Reading Loft');
  check(same(room?.bounds, { x: -3, z: -2.1, w: 9, d: 3.3 }) && top.partitions.length === 1, 'Selam’s loft');
  // The spiral stair used to arrive in Selam’s sleeping space. Land
  // outside her door, with the low poetry shelf still accessible there.
  room.bounds = { x: 1.17, z: -2.1, w: 4.83, d: 3.3 };
  const byStair = room.items.filter(i => i.at[0] < 1.17);
  room.items = room.items.filter(i => !byStair.includes(i));
  top.rooms.push({ no: '22', name: 'Poetry Landing', bounds: { x: -3, z: -2.1, w: 4.17, d: 3.3 },
    floor: { kind: 'walnut' }, ceiling: room.ceiling, fixtures: { fan: false }, items: byStair });
  top.partitions.push({ from: [1.17,-2.1], to: [1.17,1.2], door: 1.55, doorW: 0.94, doorStyle: 'single', doorSwing: 'out' });
}

const changes = new Map([
  ['seraphine', photoRoom], ['mirage', loft],
  ['aurora', gallery], ['modernhome-nora', workshop], ['palnknoll', undercroft],
  ['flowerycottage', cottage], ['bgfamily', teens],
]);

export function adaptHome(spec) {
  changes.get(spec.id)?.(spec);
}
