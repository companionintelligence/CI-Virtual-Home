# Designing a home

For whoever designs one, or an office (section 12). [START.md](START.md) says what else to read, and in which order. A design is one file, `src/scene/homes/<id>.ts`, of 90 to 350 lines, written with the kit in `src/scene/homes/kit`. It is the only source of that home: the walk, the pages, the drawn plans, the light and the pictures all come from it.

Read `src/scene/homes/starter18k.ts` first, a cottage of 118 m2; then look things up here. All commands run in `webgpu/`.

## 1. How to think

**One idea.** Say the house in one sentence that one can see from the street and again from the garden: "One long brick house under one unbroken gable, cut by a slot of light." One leading form, one family of roofs, three materials outside at most and one colour for doors. One window in two sizes, and one large opening where the best view or light is. Backs and sides count as much as the front.

**No two alike.** The places differ in idea, plan, size, material, roof, land, wealth and taste. Small, cheap, old and unfinished are good. Never look up or imitate a house from a game or a catalogue.

**Numbers to keep.** Break one only for a reason that a visitor can see, and write the reason down (`because`, section 9).

| | |
|---|---|
| Size | 60 to 90 m2 for one or two people, 110 to 170 for four, 160 to 240 for six |
| Way to the door | 1.2 m wide, short, lit, a roof at the door; behind it 2 x 2 m to stand, coats and shoes; no view of a toilet, a fridge or the back of a sofa |
| Halls | 8 to 14 percent of the floor, never over 18; a landing is a place or it is small |
| Ways | no room through a bedroom, a bath or somebody's work; a guest finds the toilet without passing beds or the kitchen |
| Bedroom | one person 9 to 13 m2 and 2.7 m wide, two 13 to 18 m2 and 3.1 m; head at a wall, 0.7 m on each open side, a wardrobe each |
| Kitchen | a window, garden door and table near; 3 m of worktop for two, 5 m for a family; 1.05 to 1.3 m between counters |
| Bath | one on each floor with bedrooms; wet rooms over or beside each other |
| Rooms | no longer than 1.8 times their width; ceilings 2.5 to 2.8 m; one room that surprises |
| Light | from two sides, or a side and above; glass an eighth of the floor, a fifth where people read or work |
| Sills | 0.4 to 0.6 m where one sits, 0.9 to 1.05 over counters, high where neighbours look in |
| Free floor | 0.9 m to pass, 0.75 behind chairs in use, 1.0 before wardrobes, ovens and washing machines |
| Sitting | sofa to table 0.35 to 0.5 m, seats within 3 m of each other, a lamp and a place for a cup at every seat |
| Walls that hold ground | up to 1.2 m, higher ones step back |

**The dull things have a place**: laundry, pantry, brooms, bicycles, tools, bins. Everybody has a bed, a wardrobe and a place of their own; who goes to school has a desk; who works at home has a room with a door. The Companion Core stands where its owner would put it: seen, reached, small, never an altar.

## 2. The order that works

1. **People.** `../content/lives/<slug>.json`: `home.rooms` lists the rooms they need with sizes and neighbours, `hours` says who is where when, `things` what they own.
2. **Land.** Where does it fall, where is south, the view, the street, the evening sun? Shape the ground before the doors, the drive and the terraces: they stand on it. Place the house last.
3. **Idea and section.** The sentence, then a cut through the house: what stands on what, where two storeys see each other.
4. **Plan.** Three quick variants as rooms without furniture. Take the one with the shortest ways and the best light. Put shared lines into constants.
5. **Windows and doors**, seen from inside and outside at once.
6. **Furniture**, room by room, the garden, and the things that belong to somebody.

Look after each step (section 9). Expect to go round five to ten times.

## 3. Coordinates

Metres. **x runs east, z runs south, y up.** A plan is drawn with north on top, so x grows to the right and z downward. The middle of the lot is 0, 0; the floor of the first storey you draw is y 0, and every height in the file counts from there: storeys, land, pads. A cellar or a storey dug into the hill has a negative `y`. A rectangle is always `[west, north, east, south]`. `rot` 0 looks south, 90 east, 180 north, 270 west. Sides are `'N'`, `'E'`, `'S'`, `'W'`.

Rooms are given by the lines of their walls. The kit knows how thick walls are and keeps furniture off them.

**Where along a wall** (`Where`), from the west or north end:

```ts
0.4            // near edge 0.4 m from the west or north end
mid(-0.3)      // in the middle, or that much further east or south
end(0.2)       // far edge 0.2 m from the east or south end
at(2.8)        // its middle at that x or z of the plan
at(window)     // in line with a window, a door or a thing
```

So a wall that moves takes its furniture along. Use lot coordinates only for the garden, and even there `g.before(door, 2)`.

## 4. The house

```ts
import { at, end, home, mid, slope, pad } from './kit';
const W = -5, E = 5, N = -4, S = 4, LINE = 0;            // lines that storeys share

const h = home({
  id: 'mill', name: 'Mill Cottage', styleKey: 'cottage', style: 'One sentence about it',
  people: [{ id: 'ana', name: 'Ana', age: 41, does: 'mends clocks at home', room: 'Bedroom' }],
  lot: { w: 24, d: 32, street: 'S', ground: 'lawn', context: 'suburb' },
  palette: { wall: '#a9adab', trim: '#f2f1ec', roof: '#43464a', accent: '#e3ac2c', door: '#e3ac2c', interior: '#f1efe6', keep: ['wall', 'door', 'roof'] },
  window: { w: 1, h: 1.25, sill: 0.9, grid: '2x2' }, doors: { color: '#efede4' }, joinery: '#f4f1e8',
});
const ground = h.storey('l1', { name: 'Ground floor', outline: [[W, N, E, S]], ceiling: 2.5, floor: 'oak', material: 'shingle', plinth: { h: 0.45, material: 'brick' } });
const upper = h.storey('l2', { name: 'Under the roof', over: ground, outline: [[W, N, E, S]], knee: 0.9 });
h.roof(upper, { type: 'gable', ridge: 'x', pitch: 45, finish: 'shingle', overhang: 0.3 });
```

- `name` and `room` of the people come from the cast. `styleKey`: modern, farmhouse, cottage, mediterranean, mid-century, industrial, scandi, tropical, craftsman. It chooses what you leave open. `keep` holds your colours as they are. `joinery` is the colour of casings, skirtings, sills and rails inside; without it the style chooses, and craftsman stains them dark. `number` is the number by the front door; without it one is drawn by lot. `mouldings: 'plain'` leaves out cornices and picture rails. `rails: 'metal'` (timber, glass, colonial, slats) says how the stairs are railed, whatever the style.
- **Storeys** (`l1`, `l2`, ... from below): `over` stands on another one, `y` on none (a cellar at -2.7, a split level at 1.3). `ceiling` is real height. `knee` makes a storey under the roof whose walls end that high; rooms get the slope. `stands: 'posts'` carries a storey on posts where the ground falls away under it; otherwise its walls reach down to the ground. An outline may have several rectangles; a wing with its own height or cladding is `{ box: [..], h: 2.6, material: 'timber', color }`.
- **Cladding**: stucco, siding, brick, stone, timber, corrugated, board-and-batten, concrete, shingle, and drawn closer: hand-brick, ashlar, fieldstone, flint, rammed-earth, limewash, board-concrete, larch, charred, zinc, copper. Flint, charred and copper keep their own colour; stone, concrete and burnt clay take on a colour only as far as they do in life. Parts of a wall by `facade: { zones: [{ level, side, from, to, yFrom, yTo, material, color }], bands: [{ y, h, material, sides }] }` in `home()`.
- **Roofs**: `h.roof(storey or [w, n, e, s], { ... })`. `type` gable, hip, shed (`high: 'N'` is its high side), flat (`parapet`, `planted: 'sedum'`), pent, aframe-glass. `ridge` 'x' or 'z', `pitch` in degrees, `pitches: { N: 30, S: 50 }` for uneven ones, `finish` shingle, seam, tile (pantiles), slate, shake, membrane, zinc, copper, thatch (45 degrees or steeper, no gutters); `shingle` in a fired red such as #8e4a33 is laid as flat clay tiles. `ends: { E: 'hip' }`, `clip`, `sweep`, `gableGlass: ['S']`, `gableCladding`, `gableWindow: false`, `skylights: [{ at: [x, z], w, d }]`, `gutters`, `soffit`, `chimney`. Call it before `dormer()`. `y` lifts its eaves over the walls. For a wing: `h.roof([1, -4, 5, 0], { from: ground, ... })`.

### Rooms, doors, walls

```ts
const kitchenRoom = ground.room('Kitchen', [W, N, LINE, S], { use: 'kitchen-dining', for: ['ana'], floor: 'terracotta', walls: { kind: 'wainscot', color: '#f1efe6', lower: '#b9c4b2', h: 1 } });
const hall = ground.room('Hall', [LINE, 0, E, S], { use: 'hall' }), snug = ground.room('Snug', [LINE, N, E, 0], { use: 'living' });
hall.door(kitchenRoom, 0.2);                              // where along the wall they share
snug.door(kitchenRoom, mid(), { style: 'cased', w: 1.4 }) // no leaf: a wide opening
bathroom.door(hall, mid(), { style: 'pocket' });           // runs into the wall; 'sliding' hangs on a rail before it. Both need the width of the leaf free beside them
hall.open(snug);                                         // no wall at all
snug.divide(kitchenRoom, { style: 'half', height: 1.1 }); // or glass, slats, posts, arch, bookcase
```

- An **L-shaped room** is two rooms, `open()` to each other and with the same `use`: sizes and wishes are then judged for both together.
- `bare: true` on a room, or on a single thing, keeps the small things away that the site lays on tables and shelves by itself.
- Rooms that touch share a wall; you never draw it. Rooms must fill the storey. `use`: living, kitchen, dining, kitchen-dining, bed-primary, bed-kid, bed-guest, nursery, bath, ensuite, powder, study, library, den, media, playroom, sunroom, greenhouse, foyer, hall, laundry, studio, bar, gym, garage, workspace, outdoor. Leave it out for a store or a pantry.
- **Doors**: `w` (0.8), `h`, `style` single, double, glazed, french, cased, `swing` in or out, `color`, `shut`, `padded: true` (felt and brass studs on both faces, in the door's color, as in a cinema). Leaves stand open where they are least in the way, never into the slope of a roof.
- **Floors**: oak, honey-oak, white-oak, walnut, cherry, grey-wash, herringbone, chevron, tile, hex-tile, checker, terracotta, stone, pavers, slate, concrete, carpet, marble, terrazzo, deck, encaustic (patterned tiles; leave out the colour), linoleum, cork, brick-paver, flagstone; or `{ kind, color, color2, scale }`.
- **Walls**: paint, plaster, brick, painted-brick, stone, concrete, wallpaper, wainscot, board-and-batten, shiplap, timber, tile, limewash, plywood, cork, board-concrete, hand-brick, ashlar, rammed-earth; `feature: { side, kind, color }` for one wall. **Ceilings** `ceiling: { kind }`: timber, beams, tray, vault, glass. In a room under the roof `{ kind: 'beams', color, between }` draws a rib up one slope and down the other every metre, with boards of the colour `between` behind them.
- **Open to the storey above**: `upper.void([..])` cuts the floor, and the room below gets `ceiling: { kind: 'double' }`. A rail follows. The air above belongs to the gallery beside it: draw the gallery as one room over both, cut the `void` from it, and give the windows up there to it. Never draw the air as a room of its own; nobody can walk into it. High in the roof the gallery takes `ceiling: { kind: 'vault', rise: 5 }`.
- Wood, cloth and accent of a room: `palette: { wood, fabric, accent }`. In a building of flats, rooms of neighbours are `whose: 'others'` and the common stair is `whose: 'shared'`.
- Taps, door knobs and levers follow the style, which is gold or black for most. A plain home says `palette: { fittings: 'chrome' | 'old-brass' | 'china' | 'painted' }`, a room may say another for its taps, and a single basin too. See `docs/THINGS.md`.

### Windows, bays, dormers

```ts
const south = snug.window('S', at(2.5), { w: 2.4, h: 1.6, sill: 0.5 });
kitchenRoom.windows('W', 3);                        // three, evenly
snug.group('E', mid(), 3, { w: 0.7 });              // three close together, read as one
const front = hall.frontDoor('S', mid(), { leaf: 'glazed', color: '#e3ac2c' });
kitchenRoom.outside('N', end(0.6), { leaf: 'french', w: 1.5 });
kitchenRoom.outside('W', mid(), { type: 'slider', w: 3 });
upperRoom.window('S', at(south));                   // over the one below
const nook = snug.bay('E', mid(), { w: 2.4, depth: 0.8, form: 'canted' });
upperRoom.dormer('S', at(2), 1.7);                  // gable, shed, flat, eyebrow, glazed
```

Every window begins from `window` in `home()`. Further options: `grid` none, 2x2, 2x4, vertical, prairie; `frame`; `head` arch, segmental, pediment, keystone, crown, or round (a full circle: `w` as large as `h`; its glass is a wheel, one cross with `grid: '2x2'`, clear with `'none'`); `surround: { kind: 'casing' | 'stone' | 'brick-soldier' | 'box-reveal', color }`; `shutters: { style, color }`; `box: { plants: 'herbs' }`; `blinds: { drop }`; `canopy: { kind: 'awning' | 'shed' | 'flat' | 'lattice', depth }`; `transom`; type `glass` for a fixed pane from the floor. Windows in the gable of a storey with a `knee` work: the wall is drawn as high as they need.

### Stairs, porches, balconies

```ts
const stair = hall.stairs(upper, 'W', 0.9, 'N', { w: 0.95, going: 0.26 });   // at the west wall, the flight begins 0.9 m from the north end; one climbs north
hall.stairs(upper, 'S', 0, 'W', { kind: 'L', turn: 'right', split: 0.3 });   // also U and spiral; landing: 1.2 makes it deeper, and gap: 0.8 opens a well between the flights of a U
porch(front, 1.6, { w: 2.6, roof: 'gable', posts: { n: 2, style: 'square' }, rail: { style: 'timber' } });
balcony(upperRoom, 'S', 1.5, { from: 0, to: 4 });     // after outside(); kind: 'loggia' cuts it into the house
```

`where` is the west or north end of the whole flight. `handrail: '#cdb48a'` gives the rail that a hand holds a color of its own, on the flight and round the opening above; a porch takes `stoop: { rail: { style: 'timber', color: '#cdb48a' } }`. The kit works out risers (at most 0.19 m), the hole above, the rail and the headroom, and says when 0.7 m before the first or after the last step is missing. A stair to a storey under the roof has to arrive where one can stand: **climb toward the ridge**. Visitors stop where a slope comes lower than about 1.7 m over the floor, so a room under the roof needs its paths under the high part. A flight for 2.7 m takes 15 risers and 3.7 m.

Everything else that is built on is `h.feature({ ... })`. `docs/PARTS.md` shows the parts with pictures: garden walls, glasshouses, canopies, arcades, buttresses, footbridges, sitting steps, espaliers, orchards, jetties, solar panels, lanterns, screens, stoves, cupboards, box beds, lifts, trusses. Parts do not reserve their floor by themselves; add `room.ghost('stove', p, rot, [w, h, d])`.

## 5. Whole pieces of a home

All of them return their things, so that you can put more on or beside them, and take further options of the piece (`color`, `w`, `h`).

```ts
kitchen(room, { walls: ['N'], color: '#f1efe9' });                          // a line; the sink goes under the window
kitchen(room, { walls: [{ side: 'N', units: '. sink dish .' }, { side: 'W', units: '. hob . fridge', to: 2.8 }], color, top: 'butcher', uppers: 'open',
  island: { w: 2, d: 0.9, stools: 2 } });                                    // two walls that meet: L; that face each other: galley; three: U
dining(room, room.at(2, -1.8), { seats: 6, rot: 90, table: 'farmhouse-table', chair: 'windsor-chair', bench: 'W' });
bath(room, { with: ['toilet', 'basin', 'shower'] });                        // also vanity, double, bath, clawfoot, soaking, washer; at: { bath: ['N'] }
laundry(room, 'N', 0.1); pantry(room, ['N', 'E']);
bed(room, 'S', mid(), 'headboard-bed', { w: 1.6, rug: { color: '#cfc6b2' }, art: {} });   // tables and lamps come along; { tables: 1, tableAt: 'left' }
wardrobe(room, 'W', 0.3, 1.8, { cheeks: true });                             // cheeks make a niche
desk(room, 'N', at(window), { set: 'laptop', core: true });                  // set: laptop, school, paper, clear
desk(room, [2, 1.5], 180);                                                   // free in the room, its back to the south; shelves() can as well
lounge(room, { looks: 'E', away: 0.9, sofa: 'sectional', chairs: 'both' });   // looks at what is on that side
television(room, 'E', mid()); fireplace(room, 'E', mid(), { style: 'mantel', w: 1.4 });  // stack: 'outside' keeps it out of the rooms above; fire: false leaves it black and cold for a stove before it, which then needs `kept: true`
shelves(room, 'N', 0.2, 2.4); coats(room, 'E', 0.4, { w: 1.2, children: true, mirror: true });
coats(hall, 'W', 0.3, { w: 1.4, bench: false, wears: ['parka', 'scarf', 'tweed', 'umbrella'], pairs: ['boots', 'wellingtons', 'trainers'] });   // whose they are, from left to right
windowSeat(room, south, { color: '#c9b48c' }); curtains(room, south); pictures(room, 'N', end(0.9));
stairLift(stair);                                                            // a straight stair; the chair waits before the first step and needs 0.65 m there
underStairs(stair, 'S', 'desk');                                             // or shelves, bench; the side one stands at
companionCore(room, sideboard, { side: 0.4 });
```

- No worktop passes a window whose sill lies under 0.9: give a window over a counter 0.95 to 1.05.
- Units of a kitchen: `.` worktop, `sink`, `dish`, `hob`, `fridge`, `tall`, `pantry`, `wash`. `from` and `to` in metres along the wall. Hood, kettle, bread and fruit come along (`things: [...]` to choose).
- One Core for each home: `companionCore()` or `core: true` at a desk. It is an error to have none.

**Single things**

```ts
room.by('N', mid(), 'sideboard', { w: 1.6 });      // back to a wall
room.put('club-chair', room.at(1.2, -1.5), 200);     // at(x, z): from the west and north walls; negative: from the east and south
room.on(sideboard, 'record-player', -0.3);         // metres to its left, then to its front
room.beside(sideboard, 0.1, 'rubber-plant');       // after it along the wall, or to its left when it stands free; negative: the other side
room.hang('E', mid(), 'wall-sconce', 1.5);         // lower edge over the floor
room.over(room.middle(), 'pendant-lamp');           // hangs from the ceiling
```

The planner moves what stands in another thing, in a door's way or too near to the wall, and `try-design` says so. `kept: true` leaves a thing exactly where you put it: a stove on a hearth, a hatch in front of its own window. Whether one can still walk past it is then yours to see.

A lamp in the ceiling comes by itself in every room with a flat ceiling, and long pendants in a tall one; `fixtures: { ceiling: 'none' }` keeps them away. A small room wholly under a slope needs a `wall-sconce`.

## 6. The catalogue

`node scripts/pieces.mjs --out=<folder>` draws every piece with its name, size and options. The sheets are named after their groups: `seating`, `tables`, `beds`, `storage`, `kitchen`, `bathroom`, `lamps`, `textiles`, `decor`, `wallArt`, `greenery`, `kids`, `hobby`, `office`, `outdoor`, `core`, `architecture`, `staged`, `household`, `things`. `staged` are small things of daily life (letters, shoes, jars, toys, tools); most come in several kinds, chosen by `n`, on the sheets `variants`. `pieces.json` is the same as a list.

`bookshelf` with `clear: 3` leaves its three lowest boards empty where a child climbs; `curtains` with `sheer: false` hang as one plain cloth, also in a doorway (`through: true`). A window with `lantern: 'gooseneck'` has one enamel lamp on an arm over its middle, as over a hatch or a shop. `chimney: { ..., bare: ['l3'] }` lets the stack of a hearth show its own bricks in the storeys named; elsewhere it wears what the walls of the room wear.

`docs/THINGS.md` shows the things that people of the lives own (the sheets `things`), with their options, and says life by life what stands for what: give such a piece the `id` of the thing.

Sizes are width x height x depth; `w`, `h`, `d` change them within reason. A rug takes a `pattern` by name (solid, border, stripe, check, dots, diamond, kilim, medallion, flatweave, abstract, play), a bed a `quilt` (check, stripe); a colour is `#rrggbb`. Pictures: `framed-print` or `wall-art` with `artStyle` (contour-hills, botanical-branch, colour-arches, tidal-lines, stone-balance, sun-study, paper-cut, city-blocks, orbital, woven-grid, map, lemons, ...). The kit gives every picture of a home another motif.

**The household: what makes a home look lived in.** A designed room without any of it looks like a showroom. Take two or three for each room, those that its people need, and put them where they are really left. All of them understand `used`, 0 to 1: 0 has just been bought, 0.3 is the usual, 1 has served for thirty years. `look` chooses the make, `color` the main colour. `{ look: 'steel' }` is written as an option like any other.

| Where | Piece: `look` and other options |
|---|---|
| Under windows | `column-radiator` (iron, steel), `panel-radiator` (`flat`), `low-radiator` for low sills (`bench`), `bathroom-radiator` (`finish`, `towels`). `pipes`: floor, wall, none; `valve`: left, right; `drying`: towel, cloth, socks, gloves, as many as find room (a towel needs 0.45 m, the others 0.3) |
| Hall | `coat-hooks` with `wears`: parka, puffer, raincoat, trench, overcoat, tweed, denim, cardigan, fleece, hoodie, leather, scarf, umbrella, hat, cap, beanie, bag, rucksack, lead, none. `shoe-line` with `pairs`: trainers, plimsolls, boots, chelseas, brogues, loafers, wellingtons, slippers, sandals. `plain-shelf` (`on`: iron, wood, cast, none), `stair-gate` (metal, wood; `open` in degrees, from 60 on one walks through), `pushchair` (buggy, pram), `scooter` (kick, child), `fuse-box` (new, old; `open`), `meter-cupboard` (white, wood; `open`), `router` |
| Washing | `washing-line` (`on`: posts, wall for one end at a wall, walls from wall to wall in a room or yard; `pulley` runs it over two wheels), `rotary-line`, `clothes-horse` (wings, wood; `folded`), with `washing`: shirt, tee, trousers, jeans, dress, jumper, towel, sheet, pillowcase, socks, babysuit, cloth, scarf, glove, violin. `ironing-board` (`leaning`, `iron`, `shirt`), `iron`, `laundry-sack` on a hook, `laundry-frame` on the floor |
| Cleaning, mending | `broom-cupboard` (`open`), `broom` (soft, yard, straw, mop, flat, squeegee), `mop-bucket` (plastic, zinc), `dustpan`, `vacuum` (cylinder, upright, tub), `stick-vacuum`, `step-stool`, `folding-table` (both `folded`), `tool-board` (holes, planks), `sewing-machine` (new, old), `treadle-machine`, `extension-lead`, `paper-basket` (wire, wicker, felt, tin), `recycling-boxes`, `moving-boxes` (`n`, `text`, `open`) |
| Sleeping | `sofa-bed`, `sofa-bed-open` (arms, none), `wall-bed`, `wall-bed-open` (plain, panels, wood). Shut they need 1.2 and 1.7 m free in front |
| Bathroom | `walk-in-shower` in a corner (glass, grid, half; `way`: the side one walks in; `floor`: tray, tiles; `tile`, `finish`), `shower-curtain` from wall to wall over a bath (`drawn` 0 to 1, `cloth`: plastic, linen, stripes), `shower-stool` (round, teak, fold), `grab-rail` (straight, bent, upright, fold), `toilet-brush`, `medicine-cupboard` (steel, wood, mirror; `open`), `razor-socket` (plain, light) |
| Small children | `high-chair` (plastic, wood), `child-bicycle` (`trainers`); outside `slide` (plastic, wood), `play-house` (`door`), `trampoline` (`net`), also through `playground()` |
| Those who need help | `walking-frame` (frame, rollator), `care-bed` (`raised`, `rails`, `trapeze`), `stairLift()` |
| Animals | `dog-basket` (wicker, tub), `cat-tree` (`h` says how much of it), `cat-flap` at the foot of a door or wall, `aquarium` (`stand: false` on a sideboard with `h` 0.4; `fish`, `light`), `bird-feeder` (house, tubes) |
| Garden, drive | `garden-shed` (`roof`: pitched, pent; `open`), `log-store`, `compost-bin` (slats, bin; both `full` 0 to 1), `wall-ladder` (metal, wood), `garden-hose` on a wall (reel, hook), `hose-cart` on wheels, `parasol` (`open: false`), `stacked-chairs` (plastic, metal; `n`), `drive-lamp` (arm, post, low), `letter-box` (box, slot, chest; `name`), `satellite-dish`, `tv-aerial` |

`open` is an angle in degrees for doors (true for `moving-boxes` and `parasol`). What opens needs the floor its door swings over.

**An option brings its own size and height.** `{ look: 'pram' }`, `{ leaning: true }`, `{ folded: true }` or `{ look: 'post' }` make the piece as large as such a thing is; say `w`, `h`, `d` or `y` only when yours differs. Things that belong together may touch: a stool in a shower, a fold-down rail beside a toilet, a basket under a washing line.

## 7. The land and the garden

```ts
const lot = { w: 22, d: 30, street: 'S', ground: 'lawn', context: 'suburb' } as const;
lot: { ...lot, land: { ...slope(lot, [-1.7, -0.7, -0.3, 0.75], { house: [-6, 5.5], across: 0.4 }),   // heights at the street, the front, the back, the end
  country: { kind: 'valley', opens: 180, drop: 25, rise: 40, woods: 0.35, fields: 'hedged' },
  pads: [pad([-10, -8, 10, 5], -0.45, { wall: { kind: 'dry-stone' } })] } }
```

Heights are over y 0. A `pad` is level ground: a terrace, a lawn, a drive. The house levels its own ground, 6 cm under the floor and 0.4 m around it; give a pad of your own where it should be more. Every outside door needs one at its height, or steps. With `wall` (dry-stone, ashlar, brick, concrete, render, timber, gabion, corten; `cap`, `rail`) its edges stand upright, otherwise the ground eases back over `soft` metres. Countries: plain, rolling, valley, mountains, canyon, bluff, lakeside, cityhill. `ground`: lawn, desert, forest, urban, waterfront. The wall of a pad stands 0.3 m outside it. `reference/HOUSE-SPEC.md`, "Land (slopes)", has the rest: stairs, drives, pools, decks, split levels. `context`: suburb, city, forest, desert, waterfront, rural, hillside.

```ts
const g = garden(h);
g.way({ via: [[2, 8]], surface: 'brick' });               // street to front door
g.path([[0, -5], [0, -9]], { w: 1.2, surface: 'gravel' });  // flagstone, stepping, brick, concrete, decking, terracotta; `woods: [colors]` lays decking of offcuts, each board of another wood
g.steps([2, -7.6], 'N', 3);                                // foot, the way it climbs, how many. Before a wall that holds ground: the wall opens for them. On a slope they reach from the ground at one end to the ground at the other, whatever number you give
g.ramp([[7.6, 4, -0.6], [0, 4, 0]], { w: 1.3 });           // [x, z, height]: 1 in 12, level where it turns; walls and a rail come along
g.terrace([-3, -8, 1, -4.2], { surface: 'brick' }); g.put('picnic-table', [-1, -6]);
g.drive([6, 9, 9, 15], { car: '#5b7486' }); g.bins([-5.8, 1.6], 2, 270); g.bicycles([6.4, -2.6], 2, 90);
g.kitchenGarden([-7, -14, 1, -11]); playground(g, [2, -14, 9, -9], ['swing-set', 'sandbox']);
g.bed([0, 4.4, 4, 5.4], { mix: 'cottage' }); g.border([[-5, 13], [0, 13]], 1);
g.tree('birch', [-8, 7], 7); g.hedge([[-10, 14], [-2, 14]], 1.2); g.wall([[..], [..]], 0.6, { surface: 'stone' });
g.fence([[-10, 3], [-10, -14], [10, -14], [10, 3]], { style: 'picket', h: 1.1, gates: [[0, -14]] });
g.put('pergola', p, 0, { w: 3, d: 3 });                    // also greenhouse, gazebo, planter, pond, pool, string-lights, garden-bench, hammock
```

Mixes: cottage, modern, mediterranean, desert, woodland, tropical, formal, meadow. Trees: birch, shade, oval, round, conical, cherry, willow, maple, layered, broad, cypress, olive, fan-palm. Fences: picket, privacy, slat-h, post-rail, metal, glass, stone-wall. The hedge or fence around the lot that the site draws by itself goes away where one of yours, 0.75 m high or more, runs within 1.5 m of the line. A path that climbs less than 1 in 12 in all is laid evenly; a steeper one gets steps where it needs them. Beds along the street stay low (`mix: 'meadow'`), so that the door is seen. `g.before(door, 2, 0.5)` is the point 2 m before a door and 0.5 m to its left.

## 8. The end of the file

```ts
room.place('interview-jacket', hooks, { seen: 'S' });      // a point a story can be told at: the id of a thing in content/lives, or your own
g.place('old-tree', [4, 9], { y: 0.5, seen: 'E' });      // the same outside: metres over the ground, or over the water where that lies higher
export const mill = h.done();
```

**Places for the life.** The home shows its life (`content/lives/<slug>.json`) as soon as every scene has a place; until then it keeps the story of before. `node scripts/build-stories.mjs` says by name what is missing.

- One place for every id under `things`, in the room the life gives it, at the height one looks at it, `seen` from the side one stands on. The camera goes 1 to 2.6 m close, so keep that much free in front.
- A scene may tell of a thing in another room (`carried`): name it there **as well**, with the same id. `living.place('snail-office', ...)`, `kitchen.place('snail-office', ...)`.
- The point has to lie on what is seen of the thing, not inside it: in front of the coat, not on the wall behind it. Otherwise no camera finds it, and `aim-tours.mjs` counts one stop less.
- `laid: 'own'` on every cupboard of a joined worktop keeps it bare but for what you lay on it: a workshop, a darkroom.
- What hangs on the front of a fridge or a cupboard is laid on that: `cook.on(fridge, 'fridge-sheet', 0, fridge.d / 2 + 0.007, { n: 3, y: 1.22 })`. The builder finds a place on the door beside the handle.
- In the garden: `g.place('joint-wall', [x, z], { y: 0.6, seen: 'S' })`; `y` counts from the ground.
- The Core has its place from `desk(..., { core: true })`. If the life has a thing `companion-core`, name it there too: `parents.place('companion-core', dormer.core!)`.
- Which room of the plan stands for which room of the life follows from where its things are. A room without things, or a doubtful one, gets a point with the id of the **room**: `entry.place('porch', ...)`.
- Build the thing, or the nearest the catalogue has. A place with nothing at it makes the walk look at a wall.
- Afterwards `node scripts/aim-tours.mjs <slug>` finds a spot for the camera at each of them, and names those it finds none for. The scenes that the walk stops at are chosen by `scripts/lives/tell.ts`; `scripts/lives/walks.json` overrules it for a home.
- `LIVES=all node scripts/build-stories.mjs` tells every life in whatever home it has, for work only: do not commit what it writes.

`done()` throws with **all** that is wrong, each with its place: a thing through a wall, before a door, in another one, no room to open a wardrobe, a chair that cannot be pushed back, a door higher than the slope, a stair without headroom, a tree before the door. Repair the cause. With `KIT_DRAFT=1` it only notes them, so that a draft can be looked at.

`done()` throws with **all** that is wrong, each with its place: a thing through a wall, before a door, in another one, no room to open a wardrobe, a chair that cannot be pushed back, a door higher than the slope, a stair without headroom, a tree before the door. Repair the cause. With `KIT_DRAFT=1` it only notes them.

## 9. Looking and checking

```
export KIT_DRAFT=1
F=src/scene/homes/<id>.ts
node scripts/try-design.mjs $F       8 s: rooms, sizes, glass, everything the kit or the planner objects to or moved, the storeys and rooms that nobody can walk to, and the places where one looks through a wall or a roof
node scripts/check-design.mjs $F     5 s: judges it as an architect would (docs/RULES.md); --brief, --people=<a life>
node scripts/look.mjs $F --out=<folder> --sets=outside,floors,rooms          30 to 60 s: open the pictures and look
node scripts/look.mjs $F --from="x,z,1.6g>x,z,1g;..."                      views of your own, height LAST (with a g: over the ground there; without: over y 0); --hour=9.5 --month=1 is a January morning; --ev, --storey=1 --mode=dollhouse
```

Give `look.mjs` the **file**: with the id alone it shows what was built last, not what you just wrote. The checks take the design of an id where there is one, and say so. Every script prints its help with `--help`.

The checks find what is wrong, not what is dull. A rule can be wrong for your house. Then say why, in a sentence that a visitor could confirm, and it is set aside with its reason and costs nothing; a `must` cannot be set aside:

```ts
home({ ..., because: { 'blank-wall: west front': 'The nine clocks hang on it, and the sun walks across them.', long: 'It is a gallery over a hall.' } })
```

**Before you say it is finished**

1. From the street, 20 m away, for three seconds: what is it, and where is the door? Is anything in front of it?
2. From the garden and from both sides: would you show this side to somebody?
3. The ground: does everything stand on it? Look along walls, steps, benches and pots for gaps and for things that sink in. Does a wall that holds ground end somewhere, and not across a path?
4. Walk from the kerb with a pram, then with shopping, then as a guest who needs the toilet.
5. Every room from its door: what do I see first? If it is the back of a wardrobe, a fridge or a bare wall, turn the room.
6. Every seat: a lamp, a place for a cup, something to look at. Sit down in thought and look out of the window at 1.2 m.
7. The largest bare stretch of floor and of wall in every room: is it meant? Halls, landings, corners behind doors and baths are where one forgets.
8. Cover the names of the rooms. Can one still tell whose they are?
9. The hour the house is made for (`--hour`, `--month`), and an evening with the lamps on.
10. Next to the other homes of the site, small: is it one of a kind?

**Putting it on the site.** `node scripts/adopt-design.mjs <id>` takes half a minute to two minutes and does all or nothing. It takes out what was measured in the old home, builds the public files and says which stories have lost their place. Then, in this order: `pnpm aim:rooms <id>` (places to stand), `pnpm aim:tours`, `pnpm bake:light <id>`, `node scripts/render-stills.mjs <id> --propose` (cameras for the pictures; choose and enter them in `scripts/stills.json`, then run it without `--propose`).

## 10. Ten recipes to copy

`test/fixtures/homes/recipes.ts` has the code, built and tested; look at it with `look.mjs`.

1. **A porch to sit on**: 1.8 m deep, twice as wide as the door needs, a bench beside it.
2. **A window seat**: a wide window to the south, its sill at 0.45.
3. **A fire between books**: the sofa looks at it, 0.9 m off the wall behind it.
4. **A table in a bay**: light from three sides at breakfast, so put it east.
5. **A sink with a view**: the window first, then the kitchen; the sink finds it.
6. **Under the stairs**: shelves at 0.95 m of height, a bench at 1.25, a desk at 1.35.
7. **From the car to the kitchen**: garden door, boot room with bench and hooks, pantry, kitchen, in this order.
8. **A calm gable**: the same windows over each other on both storeys, nothing else.
9. **A room under the roof that works**: the bed under the ridge, low things under the slope, the desk in a dormer.
10. **A kitchen garden** in the sun, a few steps from the kitchen door, with a path that stays dry.

## 11. What must not be done

- No real brands, people, addresses or copied designs. Everything drawn is our own.
- No numbers of the lot for furniture in rooms. No thing moved until the message goes away: ask why it was in the way.
- No false parts: a dormer without a room, a chimney without a fire, a terrace nobody uses.
- No room called "bonus", no two bedrooms alike, no hall with six doors and no light.
- Names in plain words, sentence case, no dashes; no other text that a visitor reads.
- Do not change the kit for one home. If it lacks something that others will need as well, say so.

## 12. An office

An office is designed like a home, in `src/scene/homes/<id>.ts` with the same kit, and everything above holds for it. What is different:

```ts
const h = home({ ..., office: { headcount: 5, company: 'pannierwell' } });     // the slug of its life in content/lives/companies
const [first] = desks(room, room.middle(), 0, 2, { w: 1.6, skip: [3] });       // two rows of two back to back; deskFor() for a single one
const table = meeting(talk, talk.middle(), { seats: 6, w: 2.4, rot: 90 });     // `r` makes it round; a lamp comes along
reception(entry, [2, 3], 180); toolBench(shop, 'W', mid(), { w: 3, stools: 2 });
const rack = coreRack(back, 'N', mid());                                       // the Core on its open rack, in a room without a window
room.place('desk', first); talk.place('table', table); shop.place('studio', stand); back.place('server', rack, { y: 1 });
```

- `people` are those who work there, with their ages from the life. Nobody needs a bed; `room` is where their desk is.
- Four places have fixed names, because the stories of every office stop there: `desk`, `table`, `studio` (what is special to the trade) and `server` (the Core). All others are free, with the ids of the life.
- `done()` also asks for a toilet, two ways out, places to work for seven in ten, and a room without a window for the Core. The furniture of offices needs its free floor as well: 0.8 m before benches and racks, 0.7 before shelves and lockers.
- Rooms: `use: 'workspace'` for desks, `'garage'` for a workshop where vehicles stand, `'foyer'` for the entrance. Leave it out for a store. A room to talk in needs a door and "meeting", "telephone" or "quiet" in its name, or `check-design` does not find it.
- Heights are real ones here too: a workshop may have 4.2 m.
- `check-design.mjs` reads the rooms that the life of the company asks for. `adopt-design.mjs` writes the design into `src/scene/office/designed.ts`, where it takes the place of the older office. The older ones in `src/scene/office` keep their short helpers in `layout.ts`.
