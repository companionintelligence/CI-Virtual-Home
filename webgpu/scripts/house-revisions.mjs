// Final joinery and layout for the imported houses. Work on the same rooms the
// stories refer to, after furnishing and before writing the public floor plan.
const piece = (type, x, z, rot = 0, sizes = {}) => ({ type, at: [x, z], rot, ...sizes });
const partition = (from, to, door, doorW = 0.9) => ({ from, to, ...(door !== undefined && { door, doorW }) });
const room = (level, name) => {
  const found = level.rooms.find(r => r.name === name);
  if (!found) throw new Error('Expected ' + name + ' on ' + level.id);
  return found;
};
function balcony(level, at, w, frame) {
  const old = level.openings.findIndex(o => o.side === 'S' && o.at === at && o.type === 'window');
  if (old < 0) throw new Error('Missing balcony window on ' + level.id);
  level.openings[old] = { type: 'door', side: 'S', at, w, h: 2.18, style: 'french', frame, color: frame };
}
function supper(r, x, z, seats = 2) {
  const four = seats === 4;
  r.items.push(piece(four ? 'round-dining-table' : 'bistro-table', x, z, 0, { w: four ? 1.1 : 0.72 }),
    piece('bentwood-chair', x, z - (four ? 0.75 : 0.52)), piece('bentwood-chair', x, z + (four ? 0.75 : 0.52), 180));
  if (four) r.items.push(piece('bentwood-chair', x - 0.75, z, 90), piece('bentwood-chair', x + 0.75, z, 270));
}
const rect = (x, z, w, d) => ({ x, z, w, d });

const changes = {
  aurora({ levels: [, , roof] }) {
    // Two exposures for the formerly blind pavilion above the winter garden.
    for (const [side, at, w] of [['S', 6.9, 3.8], ['E', -1, 2.8], ['N', 6.9, 2.1]])
      roof.openings.push({ side, at, type: 'window', w, h: 1.65, sill: 0.55, frame: '#364742', grid: 'vertical' });
  },
  mediterranean({ levels: [, upper] }) {
    balcony(upper, 0, 1.4, '#55412d');
  },
  palms({ levels: [ground] }) {
    // A level shower in the shared washroom lets guests bypass the upstairs suite.
    const bath = room(ground, 'Powder Room');
    Object.assign(ground.openings.find(o => o.side === 'S' && o.at === -5.7), { at: -5.27, sill: 1.62, h: 0.82 });
    bath.items = bath.items.filter(p => p.type !== 'laundry-hamper');
    bath.items.push(piece('shower-cubicle', -6.05, 8.24, 180, { w: 0.9, d: 0.9 }));
  },
  'bghouse-olcia'({ levels: [ground], roofs, site, features }) {
    // Extend the garage under a shallow porch roof. Keep the rear workbench.
    // The old full-width porch would put a post across the drive.
    Object.assign(features.find(f => f.type === 'porch'), { from: -1.1, depth: 0.75 });
    const over = rect(-6.5, 5, 5.3, 1.2);
    ground.footprint.push(over);
    room(ground, 'Garage').bounds.d = 5.2;
    roofs.push({ type: 'flat', over, y: 2.7, parapet: 0.14, trim: '#cddbe8', color: '#34424f' });
    const drive = site.find(item => item.type === 'driveway');
    Object.assign(drive, { at: [-3.1, 7.1], d: 1.8 });
  },
  asymmetry({ levels: [, , upper], site }) {
    // Guard both ends of the open pool deck, leaving the stair clear.
    for (const [x, end] of [[-7.96, -5.84], [-4.36, 8]])
      site.push({ type: 'fence', from: [x, 5], to: [end, 5], y: 3.02, style: 'glass', h: 1.08, color: '#3a2c22' });
    // A guest WC off the landing keeps the route out of both private suites.
    const landing = room(upper, 'Upper Landing');
    landing.bounds.w = 2.4;
    landing.items = landing.items.filter(p => p.type !== 'peace-lily');
    upper.rooms.push(
      { no: '23', name: 'Guest WC', bounds: rect(-5.6, -5.5, 1.5, 2.15), floor: { kind: 'tile' },
        items: [piece('toilet', -5.08, -5.02), piece('pedestal-sink', -4.39, -4.35, 270)] },
      { no: '24', name: 'Landing Return', bounds: rect(-5.6, -3.35, 1.5, 4.15), items: [] }
    );
    upper.partitions.push(partition([-5.6, -5.5], [-5.6, -3.35]), partition([-5.6, -3.35], [-4.1, -3.35], 0.72, 0.8));
  },
  seraphine({ levels: [ground] }) {
    // Close the suite on both sides of the freestanding fireplace.
    ground.partitions.push(partition([4.9, -1.2], [4.9, 5.5], 2.5));
  },
  'walkup-duplex'({ levels: [, , upper] }) {
    // Return the bedroom wall around the stair opening, clear of the treads.
    const third = room(upper, 'Bedroom Three');
    third.bounds.w = 2.4;
    // A single bed clears the passage from the landing to the foot of the bed.
    third.items = third.items.filter(p => !['rubber-plant', 'chest-of-drawers', 'flower-jug'].includes(p.type)
      && (p.type !== 'mushroom-lamp' || p.at[1] < -3.8) && (!['drum-nightstand', 'mushroom-lamp'].includes(p.type) || p.at[0] > 2.49));
    for (const item of third.items) {
      if (item.type === 'upholstered-bed') Object.assign(item, { type: 'single-bed', w: 0.94, at: [1.18, -3.23] });
      else if (item.type === 'flatweave-rug') Object.assign(item, { w: 2.16, at: [1.7, -2.599] });
      else item.at[0] = item.type === 'wall-art' ? 2.889 : 2.592;
    }
    upper.partitions.find(p => p.from[1] === -1.5 && p.doors).doors[1].at = 5.6;
    upper.partitions.push(partition([2.9, -2.48], [2.9, -1.5]), partition([2.9, -2.48], [4, -2.48]));
  },
  'corner-penthouse'({ levels: [, , flat] }) {
    const office = room(flat, 'Office');
    office.items = office.items.filter(p => !['ladder-shelf', 'plant-stand'].includes(p.type));
    office.items.push(piece('single-bed', 2.69, -7.85, 0, { w: 0.94 }));
    supper(room(flat, 'Living Room'), -6.8, -3.8, 4);
  },
  'city-one-bed'({ levels: [, flat] }) {
    const desk = room(flat, 'Desk Nook');
    Object.assign(desk.bounds, { z: 4.04, d: 1.96 });
    const nook = { no: '31', name: 'Breakfast Nook', bounds: rect(-8, 1.6, 2.2, 2.44), items: desk.items.filter(p => p.at[1] < 4.04) };
    desk.items = desk.items.filter(p => p.at[1] >= 4.04);
    flat.rooms.push(nook);
    supper(nook, -6.55, 3.24);
  },
  'studio-loft'({ levels: [lower, upper] }) {
    // Keep the stair landing separate from the bedroom on the mezzanine.
    const bed = room(upper, 'Sleeping Platform');
    bed.items.find(p => p.type === 'sleigh-bed').w = 1.5;
    bed.bounds = rect(-5.5, -1.5, 4, 3);
    const items = bed.items.filter(p => p.at[0] < -5.5);
    bed.items = bed.items.filter(p => !items.includes(p));
    upper.rooms.push({ no: '14', name: 'Loft Landing', bounds: rect(-8, -1.5, 2.5, 3), items });
    upper.partitions.push(partition([-5.5, -1.5], [-5.5, 1.5], 1.5), partition([-5.5, 1.5], [-1.5, 1.5]));
    upper.balustrades[1].to = [-5.5, 1.5];
    const bench = room(lower, 'Desk & Workshop');
    bench.bounds.d = 2.12;
    const nook = { no: '15', name: 'Dining Nook', bounds: rect(-4, 3.62, 2.5, 2.88), items: bench.items.filter(p => p.at[1] >= 3.62) };
    bench.items = bench.items.filter(p => p.at[1] < 3.62);
    lower.rooms.push(nook);
    supper(nook, -2.77, 4.76);
  },
  payorote({ levels: [lower, upper], hero }) {
    // The papers and Companion Core share the desk, clear of the bedroom wall.
    hero.at[1] = 2.8;
    // Leave the stair and its landing in the public part of the plan.
    const nook = room(lower, 'Sleeping Nook & Study');
    nook.bounds = rect(-4.2, 3.55, 2.4, 2.45);
    const shelf = { no: '09', name: 'Library Landing', bounds: rect(-4.2, 1.2, 2.4, 2.35), items: nook.items.filter(p => p.at[1] < 3.55) };
    nook.items = nook.items.filter(p => p.at[1] >= 3.55);
    Object.assign(nook.items.find(p => p.type === 'sleigh-bed'), { type: 'single-bed', at: [-3, 5.34], w: 0.94 });
    lower.rooms.push(shelf);
    Object.assign(room(lower, 'Living & Hearth').bounds, { x: -1.8, w: 4.4 });
    lower.partitions[0] = partition([-1.8, 3.55], [-1.8, 6]);
    lower.partitions.push(partition([-4.2, 3.55], [-1.8, 3.55], 1.67, 0.84));
    balcony(upper, 1.7, 1.35, '#644936');
  },
  valleyview({ levels: [ground] }) {
    // Use the west end of the garden room as a study and guest WC.
    const garden = room(ground, 'Garden Room');
    Object.assign(garden.bounds, { x: 5.45, w: 5.05 });
    garden.items = garden.items.filter(p => p.at[0] >= 5.45);
    ground.rooms.push(
      { no: '18', name: 'Guest Toilet', bounds: rect(3.5, -11.8, 1.95, 2.15), floor: { kind: 'tile' },
        items: [piece('toilet', 4, -11.29), piece('pedestal-sink', 5.1, -10.99, 270)] },
      { no: '19', name: 'Garden Study', bounds: rect(3.5, -9.65, 1.95, 5.25),
        items: [piece('writing-desk', 3.92, -7.73, 90, { w: 1.45 }), piece('task-chair', 4.56, -7.73, 270),
          piece('desk-lamp', 3.82, -8.21, 90, { y: 0.77 }), piece('cube-storage', 3.8, -6.51, 90, { w: 0.8 })] }
    );
    ground.partitions.push(partition([3.5, -9.65], [5.45, -9.65], 1), partition([5.45, -11.8], [5.45, -9.65]));
  },
};

export function reviseHouse(spec) { changes[spec.id]?.(spec); }
