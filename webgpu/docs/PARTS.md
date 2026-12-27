# Building parts

What a house file can say beyond the format in `reference/HOUSE-SPEC.md`. The fields are typed, with their defaults, in
`src/scene/house/parts.ts`; this page says what they are for and which measures look right. Every part is used in a small building in
`test/fixtures/parts/`: copy from there. See one from everywhere with

    node scripts/look.mjs test/fixtures/parts/sawtooth.ts --out=<folder>

Metres, x to the east, z to the south, `rot` in degrees counter-clockwise from above, 0 looks south (+Z). Parts of the garden go into
`site`, each through `part({ ... })`, which checks its fields. Parts of the house go into `features` as they are. A part that cannot be
built says so in the plan's `problems`; read them.

## In the garden (`site`)

Pictures: `parts/walled-garden-outside.jpg`, `parts/walled-garden-wall.jpg` (fixture `walledGarden`), `parts/cloister-outside.jpg`,
`parts/cloister-court.jpg` (`cloister`), `parts/orchard-yard.jpg` (`orchard`), `parts/sawtooth-yard.jpg` (`sawtooth`),
`parts/waterside-outside.jpg` (`waterside`).

**garden-wall**: a wall as tall as a person, with piers, coping and gates. `path`, `h` 2.2, `t` 0.33, `material` brick | stone | render |
concrete | earth, `coping` stone | brick | tile | metal | none, `piers` (metres apart, 0 for none), `gates`.

    part({ type: 'garden-wall', path: [[-6, 8], [6, 8]], h: 2.4, material: 'render', coping: 'tile', gates: [{ at: 6, w: 1.6, head: 'round', kind: 'open' }] })

A gate's `at` counts along the path from its first point. `kind` door | iron | slats | open | window (with `sill`); `head` round |
segmental | moon (a full circle: `w` 2 to 2.2). `ajar: 0` shuts it for good. Good heights: 2 to 2.6; keep gates 0.6 off corners and piers.
With: espaliers, a lean-to glasshouse, a long pool.

**glasshouse**: fine bars on a low wall. `style` lean-to (against a wall; `at` is its middle, half of `d` from the wall) | span. `w` 4 to 8,
`d` 2.2 (lean-to) or 3, `h` 2.3 to 2.9, `eave` 1.6 to 1.8, `base { h, material }`, `door` left | right | front, `inside` pots | bed | empty. `steam` 0 to 1 fogs the
panes from within, with drops along the sill. It may be 20 m long and 4.2 deep (`parts/warm-house.jpg`, fixture `warmhouse`): then say `inside: 'empty'` and furnish it with `staging`, `hung-pots`,
`heating-pipes`, `glasshouse-stove` and `vanilla-vine` of [THINGS.md](THINGS.md).

    part({ type: 'glasshouse', at: [5, -9.1], w: 7.5, d: 2.2, h: 2.35, eave: 1.65 })

A lean-to must stay lower than the wall it leans on, unless `back: { h, from, to }` says over what height, and from where to where along it, its back is glass too: then it may look over the eaves of a low byre. For a winter garden one lives in, build a level with a glass roof instead (below).

**espalier** (`from`, `to`, `h` 2, `shape` tiers | fan, `tree` apple | pear | fig, `old` 0 to 1 for a trunk like a leg with knuckles and moss, `fruit`, `wires` where no wall holds it; draw it 0.3 before
the wall, not over a window, and from left to right as one stands before it: along a wall that looks north that is from east to west),
**pleached** (`path`, `h` 3.2, `stem` 1.9: a hedge on trunks, best in pairs along a walk), **topiary** (`shape` ball | cone | cube | column |
standard | cloud | beehive, `w` 0.6 to 1.2), **orchard** (`at`, `w`, `d`, `apart` 4, `species` apple | cherry | citrus | olive).

**terrace-beds**: vegetables one above the other. `at`, `rot`, `w` 4 to 8, `steps` 2 to 4, `deep` 1.2, `rise` 0.4, `stair` (width of the
flight, 0 for none), `material` brick | stone | timber | render | steel, `crop` vegetables | herbs | flowers.

**canopy**: a roof on posts. `lamps: 5` lets so many round lamps into its underside along `w`, in two rows where it is deep. `roof` flat | mono | gable | butterfly, `posts` both | front (a wall holds the back) | middle | none, `post` round |
square | steel | timber | brick | branching, `finish` seam | tile | shingle | membrane | glass | planted | slats, `soffit` (boards below),
`drain` pipe | chain | none.

    part({ type: 'canopy', at: [-2, 5.2], w: 6, d: 3.6, h: 2.35, roof: 'mono', pitch: 6, posts: 'front', finish: 'slats', color: '#a88056' })

`h` is clear height at its lowest edge: 2.3 to 2.6 at a door, 2.6 for a car, 3.5 over a dock. Keep that edge under the eave of the house
it stands against. `slats` gives striped shade; two posts and a deep beam (`apart` as wide as `w`) carry a bold one.

**arcade**: arches or a colonnade, with a roofed walk behind when `deep` is given; the walk lies to the left from `from` to `to`. `bay` 1.7 to
2.6, `h` 2.6 to 3, `arch` round | segmental | straight, `on` columns | piers, `deep` 1.6 to 2.4. A walk that meets the house has its high side
on the house's wall: draw the line `deep` plus 0.22 before that wall.

**footbridge**: `from`, `to` on dry ground a step past the water, `style` timber | steel | stone | glass, `w` 1.1 to 1.5, `rise` (stone wants 0.1 of its
length), `rail`; `y` lifts it between two buildings.

**sitting-steps**: seats with a flight for feet. `at` is the middle of the lowest edge and they come down toward `rot`. `tiers` 2 to 4, `rise` 0.42,
`deep` 0.8, `stair` left | right | middle | both | none, `cushions`. Three tiers climb 1.26 m: give the level behind them that `y`.

**loading-dock** (`w`, `d` 2.3, `h` 0.9 to 1.1, `steps`), **rain-tank** (`style` butt | steel | timber | slim; stand it at a downpipe),
**rain-chain** (`at`, `h` of the gutter).

**jetty**: boards on driven piles. `from` on land, `to` over the water, `w` 1.4 to 2, `head { w, d }` a platform at its end, `ladder`, `ropes`,
`tyres` at its tall piles, `boat` left | right. The lot needs water: `lot.water: { kind: 'lake', sides: ['N'] }`, or a `pond`.

    part({ type: 'jetty', from: [-1, -6.8], to: [-1, -24], head: { w: 5, d: 2.4 }, boat: 'left', ropes: true })

The shore of a lake begins at the edge of the lot: go 7 to 10 m past it. Let `from` touch the deck of the house.

**boat-house**: a boarded shed over the water. `at`, `rot` (the way it opens; its back must reach the bank), `w` 4.8, `d` 7, `h` 2.3, `pitch` 40,
`color`, `trim`. One walks around the boat inside.

**dock-crane** (`parts/dock-crane.jpg`, fixture `dock`): four legs on wheels, a house for the winches with its cab, a jib. `at`, `rot` (0: the water lies south), `h` 24 to the
tip of the jib, `turn` of its upper part, `reach` 12.5, `hook` 0 to 1, `number`, `color`, `cab`, `door`.

    part({ type: 'dock-crane', at: [2, -47.6], y: 0, number: 4, turn: 35 })

It may stand off the lot, across the water. A turn of 20 to 40 degrees shows the lace of the jib; straight on, it is a pole. It stands still.

**quay**: the edge of a dock, `from` → `to` with the water on the right: big stones, `bollards` (metres apart), `rings`, `ladders` (shares of its length), `fenders`, `rails` for a
crane. `drop` 2.8 down to the water, `material` stone | concrete. Where the lot's own water has a wall (`edge: 'wall'`), say `wall: false` and draw it on the inner edge of that wall.

    part({ type: 'quay', from: [20, -15.34], to: [-20, -15.34], wall: false, drop: 0.8, ladders: [0.4], rails: true })

**Trees that the wind or a house has shaped** (`parts/wind-palms.jpg`, fixture `wood`): `wind-palm` leans the way that `rot` looks (90, east), its crown combed out to the same side; give all of
one shore nearly the same `rot`. `old-oak` has a bare trunk to about six metres and its crown above a roof.
It stands exactly where you put it. Beside tall walls its crown needs height: if it would be cut down to a bush, the plan names the `h` that clears them.

    { type: 'tree', species: 'wind-palm', at: [-11, 9], h: 6, rot: 80 }

**stilts** (`parts/splayed-stilts.jpg`, `parts/piles.jpg`, fixtures `perch`, `pier`): what carries a floor that stands clear of the ground, on level lots and on slopes. `style` splayed: four steel
tubes spread from each footing to a frame under the floor, which needs 1.3 m or more; piles: old round pier timber in rows, clasped by planks, from 0.3 m on; the space below stays open. `level`
for one storey only, `color`. Without this part a home more than 1.4 m up gets plain timber posts by itself.

    part({ type: 'stilts' })
    part({ type: 'stilts', style: 'piles' })

**raking-posts** (`parts/raking-posts.jpg`, fixture `pier`): slender posts that lean out under the edge of a roof, with the beam that they carry. `from`, `to` the line of their feet, `h` the height
of what they carry (left out, they reach the roof over their heads, or 2.7), `lean` how far their heads stand out to the right of that line (0.9), `every` (3.2), `color`.

    part({ type: 'raking-posts', from: [-4.6, 8], to: [4.6, 8] })

**pitch** (`parts/pitch.jpg`, fixture `field`): a small playing field with bands of mown green, lines and two goals with nets. `at` its middle, `w` 24 along x and `d` 15, `rot`, `goals`
`[width, height]` ([3, 2]) or false, `color`, `lines`. It is level, so on a slope the land needs a pad of its size under it.

**floodlight** (same picture): a mast with lamps. `at`, `rot` where they look, `h` 9 (4 to 18), `lamps` 3, `color`. By night a pool of light lies before it, or one over the whole pitch.

**scoreboard** (`parts/scoreboard.jpg`): two painted numbers, each under the color of its team, no names. `at`, `rot` where it is read from, `w` 2.4, `legs` 1.9 (0 where it stands on a
balcony, with `y`), `score`, `teams` (two colors), `color`.

    part({ type: 'pitch', at: [0, 5] }), part({ type: 'floodlight', at: [-9, -4.2], rot: 25 }), part({ type: 'scoreboard', at: [6.6, -4.4], score: [3, 2] })

**river-bank** (`parts/river-bank.jpg`, fixture `bend`): the outer bank of a bend that a flood has cut: turf over bare earth, fine roots and the thick ones of a tree in the air, stones at
its foot. `from`, `to` along the edge of the lot with the water on the right, `drop` to the water (0.8), `out` how far the turf hangs over (1.25), `trees` as shares of its length: plant a tree
a metre or two behind each. With `lot.water: { edge: 'wall' }` the masonry stops where the bank begins.

    part({ type: 'river-bank', from: [-19, -15], to: [-19, 15], trees: [0.24] })

It has no rail, as docks have none; give a terrace behind it one of its own.

**area** (`parts/area.jpg`, fixture `lane`): the sunk yard before the windows of a cellar kitchen, with railings, a slab to the front door and steps down. `at` is the middle of its
edge at the wall, `rot` 0 looks south to the street. `w` along the wall, `d` 1.6 out, `deep` 2.6, `bridge` { at, w }, `steps` left | right | none, `material`, `color`, `rail`.

    part({ type: 'area', at: [0, 5.2], w: 8, deep: 2.62, bridge: { at: 2.6, w: 1.5 }, steps: 'left', rail: '#22402f' })

It digs its yard and the cellar behind it out of the lot. Give that cellar a level of its own, 3.22 m or more under the next floor, with a door and windows onto the yard.

**stepped-lane** (`parts/stepped-lane.jpg`, fixture `lane`): a public way that goes down between houses, `from` its top `to` its foot, in flights with landings. `drop` 2.8, `w` 2.4,
`rail` middle | left | right | none, `lamps` (metres apart, 9), `walls` both | left | right | none for the ground beside it.

    part({ type: 'stepped-lane', from: [-5.7, 12.6], to: [-5.7, -9], drop: 2.8, rail: 'middle' })

It needs about 2 m of length for each metre down. What lies at its foot is yours to draw.

**corner-entrance** (`parts/corner-entrance.jpg`, fixture `rooftop`): the column, lined ceiling, lamp and stone floor of a door that is cut out of a corner. Leave the corner out of
the footprint of the ground storey only; put the door into one of the two walls of the notch. `corner` is where the walls above meet, `out` NE | SE | SW | NW, `w` and `d` what is left out.

    part({ type: 'corner-entrance', corner: [7, 6], out: 'SE', w: 3, d: 3, column: 'stone' })

**A house on a roof** (`parts/house-on-a-roof.jpg`, fixture `rooftop`) needs no part: a level with a small footprint over a level with a large one, one flat roof over the large one at
the floor of the small one, and `turf`, `fence`, `patio` and `planter` with that floor as their `y`.

**gallery-block** (`parts/gallery-block.jpg`, fixture `galleries`): a slab of maisonettes on open galleries, with stores below, a door of its own color for each household, balconies
behind and an open stair tower with an empty lift shaft. The home is one of its flats: the block is drawn around it. `at` is its middle, the galleries look south at `rot` 0.
`w` 38, `d` 10.8, `flats` 6 side by side, `rows` 2, `ground` 2.7, `storey` 3.22, `color`, `gallery`, `base`, `doors` (a list of colors), `tower` left | right | none, `balconies`, `first`.

    part({ type: 'gallery-block', at: [9.5, 0], tower: 'left', first: 1 })

The home needs two levels, the lower at `ground` or 2 x `storey` above it (2.7 or 9.14), a footprint 0.22 smaller all round than its flat, the `concrete` material in the same color,
and a flat roof. If it does not fit, the block says where its flat is. Other flats have windows and doors but no rooms.
A `footbridge` that ends at the outer edge of a gallery, with the gallery's height less 0.02 as its `y`, opens the railing there.

**bus-shelter** (`parts/bus-shelter.jpg`, fixture `stop`): bench, timetable and a roof that sends its rain to the back. `style` brick | steel, `w` 3.4, `d` 1.6, `h` 2.3, `color`, `roof`,
`bench`, `sign`, `lamp` (under its roof, it burns at night). It opens south at `rot` 0. The timetable has columns and no names.

    part({ type: 'bus-shelter', at: [-7.4, 11.4], style: 'brick' })

**pillar-box**, **weathercock**, **flagpole** (`parts/landmarks.jpg`, fixture `stop`): small things that are known from far. The box looks south at `rot` 0
and is the one of [THINGS.md](THINGS.md), `h` 1.32, with a door that can stand `open`. The weathercock finds the
roof under it by itself, so stand it on the ridge; `rot` is where its beak points, its letters stay true; `bird: 'hen'` is a plump one that lost its tail, `west` the color of the side the weather comes to. A flag is one `color` or stripes, never a country's; `wind` 0 to 1.

    part({ type: 'weathercock', at: [3.6, 0], rot: 25 }), part({ type: 'flagpole', at: [8.6, 3.6], h: 8, flag: ['#2f6f7a', '#e9b44c', '#2f6f7a', '#e9b44c'] })

**sheep**, **sailboat**, **pumpkin**, **sunflowers** (`parts/river-garden.jpg`, fixture `riverbank`): what a garden at a river has around it.
A flock is scattered over `w` 14 by `d` 5 around `at`, `n` 7, most of them grazing toward `rot` (0 east), `face` the color of their faces and legs. It stands on open ground outside the lot as well.
The barge lies on the water of the lot or on a large pond, bow to the east at `rot` 0: `l` 11 its length, `h` the tip of its mast, `sail`, `trim`, `reach` how far its boom is let out (28 degrees).
A prize pumpkin on straw: `w` 1.1, `h`, `cloth` a color or none, `vines` how far they reach (0 for none), `straw`. Sunflowers in a row `from`, `to`, `h` 2.1, `apart` 0.5, their faces toward `rot`, 0 south.

    part({ type: 'sheep', at: [-30, 6], n: 9 }), part({ type: 'sailboat', at: [14, 34], rot: 170 }), part({ type: 'pumpkin', at: [-9, 1.8], vines: 1.9 })

**Dug earth and steps of turf**: `surface: 'soil'` on a `patio` or a `terrace` of the kit is a dug bed with a low ridge around it, for what one plants by hand. `style: 'grass'` on `steps` cuts them into a
bank: treads of turf, no cap, no cheeks of concrete. Both were made for a garden behind a river bank.

**A pool of a small house**: `lamps: false` leaves out the lamps under water, `cover: '#3a5c79'` straps a cover in that color over a pool with four corners for the winter. A pool of any other outline, a round one too, gets a lid of boards in that color instead, in two halves that one lifts off.

**Shelter at a door**: a `canopy` that stands in the garden or before the house keeps the rain off a door as well as one that hangs on its wall, and the rules know it.

**Boats, gates, walls, birds and rows of vegetables** all lie as the ground lies, on a slope as well.

**boat** (`parts/boats.jpg`, fixture `boatyard`): `kind` rowing (lapped planks, 3.8 m, `inside` in another color) | flat (a work boat of 5 m with a `winch` over its bow). `lies` water | bank | over (upside down on two beams) | trailer: left
out, it finds water by itself and floats at its line. `oars`, `hook`, `patch` and `seats` as colors, `bailer`, `color`.

    part({ type: 'boat', at: [-13.5, -8], rot: 70, patch: '#c9c2ae', bailer: true, hook: true })

**moored** (`parts/moored.jpg`, fixture `haven`): boats along a quay, `from` → `to` with the water on the right. `hulls` in their order: lighter 13.5 m, tug 9, smack 8.2, launch 6.6, skiff 3.7, no two alike; `colors`,
`y` of the quay, `ropes`. They may lie at a quay across the water too.

    part({ type: 'moored', from: [-18, -15.5], to: [19, -15.5], hulls: ['tug', 'skiff', 'lighter', 'launch'] })

A canal or a harbour with nothing behind it is a grey world: `lot.water: { kind: 'canal', farBank: 'docks' }` puts sheds, a quay and a low town on the other side.

**ferry**, **landing-stage** (`parts/ferry.jpg`, fixture `boatyard`): a small ferry with a ramp at each end (`l` 15, `w` 4.8, `open` when it has landed), and the raft it calls at: `from` on land, `to` over the water, a
bridge that rises and falls, `shelter`, `board` its color, `tyres`.

**high-bridge** (fixture `crossing`): a road bridge far out in the view, on two pylons with a fan of cables. `from` and `to` on the two banks, at least 40 m apart and with the lake or the canal of the lot between them; `h` 11 over the
water, `tall` 27, `w` 9, `pylons` where they stand from 0 to 1, `piers` metres apart. It takes few triangles, and nobody walks on it.

    part({ type: 'high-bridge', from: [-146, -36], to: [-30, 205] })

**string-line**, **starter-bars** (fixture `crossing`): what tells that something is going to be built. A string around pegs along a `path`, `h` over the ground; and `n` 4 steel bars, `h` 1.1 high, left standing out of the concrete `at` a
place at the height `y`, over which a wall or a pillar would go on.

**lock-gate** (`parts/lock-gate.jpg`, fixture `lockside`): two leaves that lean against the water, beams to push, a plank to walk over with a rail. `w` of the way through, `ajar` 0 to 70, `walls` metres of masonry that narrow a
canal to it. `rot` 90 across a canal that runs east and west.

**gate** (`parts/lanes.jpg`, fixture `lanes`): `kind` boarded | picket | iron | farm, `w` 1 (farm 3.3), `ajar` 0 to 100, `hinge`, `double`, `posts` wood | stone | brick | iron | none, `color`; a farm gate whose color is no wood is of tube. Put it into a gap
of a `field-wall`, a hedge or a fence.

**field-wall** (same picture): a wall without mortar that follows its slope, laid stone by stone on both faces, no joint over another; `earth` is a bank with turf on its crown and washed-out stones. `path`, `material` stone | flint | earth, `h` 1, `cope` edge | flat | round, `gaps` `[{ at, w }]` in metres along it, `moss`, `steps` where long stones stick out to climb on, `fallen`.
**stile** (`at`, `rot`, `rails` where no fence goes on). A `hedge` takes `gaps` in the same way, cut clean, for a gate or for nothing.

    part({ type: 'field-wall', path: [[-19, 13], [-6, 13.6], [2.2, 13.4]], gaps: [{ at: 9.5, w: 3.8 }], steps: [15.5], fallen: true }), part({ type: 'gate', at: [-9.55, 13.44], rot: -2.6, kind: 'farm', w: 3.3, posts: 'wood' })

**bollards** (`path`, `kind` iron | steel | timber | stone, `apart` 1.5, `band`, `chain`), **railings** (`path`, `h` 1.1, `gates` `[{ at, w, ajar }]`, `kerb`): along a pavement, before an area, at a front garden.

**birds** (`parts/birds.jpg`, fixture `lanes`): `kind` hen | duck | goose, `n` 6, over `w` 5 by `d` 4, `cock: true`. They stand, peck, sit and look, and do not move. With them: `hen-house`, `duck-house`. **sheep** in the same way (`n` 7 over 14 by 5).

**crop-rows** (`parts/old-garden.jpg`, fixture `oldgarden`): a dug bed with a ridge for each row. `at`, `rot`, `w` its length, `crops` from the back to the front: beans on poles, tomatoes on canes, leeks, lettuce, dahlias, herbs, hollyhocks. `box: 0.26` lets them stand close together in a box of boards of that height, on paving or in a bus shelter (then say `y`, the height of the paving). `young` 0 to 1
for spring. Tall ones to the back.

    part({ type: 'crop-rows', at: [-3, 8], w: 4, crops: ['beans', 'tomatoes', 'leeks', 'lettuce'] })

**Plants with a face of their own** (same picture; `species` of a `tree`, a shrub, a climber or a bed as the others): hollyhock, elder (in flower), honeysuckle, fig, pear (an old free tree), runner-bean, cane-tomato, dahlia, agave-bloom (5 m of
stalk), dry-reed (what `reed` looks like in winter), old-pine (bare to 6 m, red above), leek. Bulrushes are `bulrush`. Against a wall take `espalier` for pear and fig.

## On the house (`features`)

Pictures: `parts/facade-detail.jpg` (fixture `facade`), `parts/indoors-rooms.jpg` (`indoors`), `parts/orchard-inside.jpg` (`orchard`).

**buttresses** (`parts/hall-buttresses.jpg`, fixture `hall`): piers that hold a tall wall against the push of its roof. `at` along the side, `w` 0.56, `out` 0.8,
`h` where the last slope meets the wall, `stages` 1 to 3 (each steps back under a sloped stone), `material` brick | stone | render, `color`, `cap` the color of the sloped stones (a shade darker than
those of the windows looks right). Put windows in the middle between them, trusses on the same lines.

    { type: 'buttresses', level: 'l1', side: 'E', at: [-4.8, -1.6, 1.6, 4.8] }

Put them between the windows and one at each corner, 3 to 4 m apart; two thirds to nine tenths of the wall's height. They stop people who walk along the wall.

**tree-limb** (`parts/tree-limb.jpg`, fixture `wood`): a limb of an old tree that goes in by one wall and out by another, bark all the way, in a sleeve of felt so that it can
sway. `level`, `at` the middle of the trunk, `to` where it ends (2 m or more behind the last wall, for its leaves), `y` its height over the floor at the trunk (1.35), `rise` (0.5),
`r` half its thickness (0.2), `boughs` (3). It crosses walls nearly square and keeps clear of windows and corners. Plant the tree itself: `{ type: 'tree', species: 'old-oak', at, h: 15 }`,
whose crown begins above a house of one storey, at the same `at`.

    { type: 'tree-limb', level: 'l1', at: [6.2, -0.4], to: [-7.4, -1.7], y: 1.55 }

**lost-rooms** (`parts/lost-rooms.jpg`, fixture `bend`): what a pulled-down bay left on the wall that is now outside: plaster, wallpapers over older ones, hearths, the line of a stair,
filled pockets of the floor beams, lead over each edge. `level` the lowest storey, `side`, `from`, `to` (the whole wall), `papers` colors storey by storey from below, `hearths` their middles
(one on each of the two lowest storeys), `stair: [foot, head]` along the wall. It goes round windows and doors by itself. For brick or stone walls.

    { type: 'lost-rooms', level: 'l1', side: 'W', hearths: [-1.9], stair: [3.1, 0.1] }

**cold-window** (`parts/cold-window.jpg`, fixture `glazed`): the window of a room that is kept cool for flowers or cheese. A second pane stands behind the first, wet
and white at its foot, with paths where drops ran down, and a strip of light along its head. `level`, `side`, `at` a window or glass wall the level lists, `mist` 0 to 1
how far up it reaches (0.6), `light` (true). Give the opening `panes`, a low sill, and the room behind it glass on its other side.

    { type: 'cold-window', level: 'l1', side: 'S', at: 5.7 }

**wall-number** (`parts/wall-number.jpg`, fixture `fronts`): a number painted on a wall, large enough to read from the street. `level`, `side`, `at`, `value` up to three figures,
`size` 1 (their height), `y` 1.5 (their middle over the floor), `color`. It needs a smooth wall and 0.7 of its height of free width for each figure.
Beside the front door it takes the place of the small number there.

    { type: 'wall-number', level: 'l2', side: 'S', at: -0.7, value: 5, size: 1 }

**wall-text**: a line of capitals painted on a wall, for the name of a works or a shop. `level`, `side`, `at`, `text`, `size` of a capital (0.4), `y` of their middle (3), `color`: one near
that of the wall looks old. Not over a window, not past the end of the wall.

```ts
    { type: 'wall-text', level: 'l1', side: 'S', at: 0, text: 'TREADGOLD & SON', size: 0.42, y: 3.7, color: '#93a1ad' }
```

**panel-rail** (`parts/wall-number.jpg`): colored panels around a `balcony` that has `rail: 'none'`. Give both the same `from`, `to` and `depth`. `colors` in turn, `material` enamel | glass |
corrugated, `frame`, `h` 1.02.

    { type: 'panel-rail', level: 'l2', side: 'S', from: -5, to: -1.6, depth: 1.4, colors: ['#e2725b', '#f0d264', '#7fbfa8'] }

**framed-wall** (`parts/framed-wall.jpg`, `parts/enamel-panels.jpg`, fixture `fronts`): posts and beams over a wall, each field between them filled with something else. `from`, `to`, `columns`
(a number, or where the posts stand), `rows` (heights of beams between), `material` concrete | steel | timber, `w`, `out`. `fields` draws it: one letter a field as one sees the wall, the
highest row first, a point for the bare wall. `fills` says what a letter is: boards | enamel | concrete | render with a `color`.

    { type: 'framed-wall', level: 'l1', side: 'W', from: -4.22, to: 4.22, columns: 5, material: 'steel', fields: ['mg.gm'],
      fills: { m: { material: 'enamel', color: '#d9a92e' }, g: { material: 'enamel', color: '#6f8aa0' } } }

Windows stay where the level lists them, so put them between the posts. One frame belongs to one storey; with `h` of the full storey height the frames of two storeys meet.

**screen**: before a wall and its windows. `level`, `side`, `at`, `w`, `h`, `y`, `style` battens | slats | louvres | brick, `gap`, `sliding { w, at }` for
leaves on rails.

    { type: 'screen', level: 'l1', side: 'S', at: -2, w: 5, h: 2.5, style: 'slats', sliding: { w: 1.6, at: [-1.7, 0, 2.1] } }

`brick` wants a brick house and a window behind it. Let a screen run past its windows by 0.3 at least, or over a whole storey.

**window-frame**: a box around a window or a group, which it makes one. `depth` 0.2 to 0.45, `material` metal | timber | stone, `panel` for the
wall between them. Make it 0.1 larger than the glass on every side.

**hoist**: a beam with trolley and hook high in a gable, over a door of the upper floor. `y`, `out` 1.1.

**stove**: `at`, `rot`, `style` round | box | tiled. Its pipe goes up through every storey and the roof, so look at what lies above; keep 0.8 free
in front. A tiled one finds the wall behind it; `h` 2, `bench` in metres.

**cupboards**: from wall to wall. `from`, `to` along the wall, `h` up to the ceiling, `d` 0.6, `doors` flat | framed | reeded, `nook { at, w, kind }` a seat
(`w` 1.3 to 1.8) or a shelf.

    { type: 'cupboards', level: 'l1', from: [-6, -4], to: [-0.3, -4], h: 2.7, doors: 'framed', nook: { at: 3, w: 1.5 } }

**box-bed**: `from`, `to` 2.1 to 3.4 long, `h` 2.2, `fabric`, `curtain`. Both stand inside an outside wall, and to the left of `from` → `to` along a partition.

**indoor-steps**: sitting steps in a room, up to a floor raised with `floorOffset` (0.42 a tier) or a gallery.

**lift**: `level`, `to`, `at`, `rot`, `w` 1.5, `d` 1.6, `shaft` glass | plaster. List its shaft in the `voids` of every storey above the lowest.

**trusses**: `at` a point of the room, `count` or `along` (their places along the ridge: on the piers, not before windows), `style` king (timber) | tie (steel) | collar (timber, with its beam high up: take it
where a window in the gable is to be seen). The room needs a gable roof and a `vault` with enough `rise`; under a roof with a `knee` a stated `rise` counts
from the ceiling of that storey.
Styles that show their timber add rafters of their own between them.

## Roofs (`roofs`)

Pictures: `parts/roof-thatch.jpg` (fixture `thatch`), `parts/roof-large-dormer.jpg` (`bigroof`), `parts/roof-butterfly.jpg` (`butterfly`),
`parts/roof-steep.jpg` (`steep`), `parts/roof-folded.jpg` (`folded`), `parts/roof-lanterns.jpg` (`lanterns`),
`parts/roof-court.jpg` (`court`), `parts/roof-lantern-room.jpg` (`lookout`), `parts/roof-ridges.jpg` (`ridges`), `parts/roof-lookout.jpg` (`pilot`),
`parts/roof-arch.jpg` (`archroof`), `parts/roof-slates.jpg` (`slates`), `parts/roof-pipes.jpg` (`pipes`),
`parts/roof-row.jpg` (`closerow`; `fallrow` falls down its street).

**Half hip**: a gable whose top is cut off by a slope of its own. `ends: { E: 'half-hip', W: 'half-hip' }` on a gable roof, `halfHip` is the
share of the gable's height it takes, 0.15 to 0.8, default 0.4. `pitches: { E: 60 }` makes it steeper than the rest. The wall under it stays
whole and keeps its windows. The rain of a half hip drips off its edge; it has no gutter.

    { over, y: 2.6, type: 'gable', ridge: 'x', pitch: 50, ends: { E: 'half-hip', W: 'half-hip' }, halfHip: 0.45 }

**Thatch**: `finish: 'thatch'` makes a coat of reed 0.3 thick, soft over hips and valleys, with a rounded, cut edge at eaves and gables and
a block of sedge along the ridge. From 45 to 55 degrees; below 40 it says so. No gutters: keep the path out of the drip, 0.6 to 0.9 from
the wall. `overhang` 0.4 to 0.6. Every dormer in it becomes an eyebrow, whatever its `style`: the reed swells over the window and falls
away 1.5 to 2 to each side, so give it that room. The reed takes 0.8 of height away inside; a storey under it wants a floor 0.1 to 0.3
below the top of the walls or a low `knee`.

    { over, y: 2.6, type: 'gable', ridge: 'x', pitch: 50, overhang: 0.5, finish: 'thatch', dormers: [{ side: 'N', at: 1.4, w: 3, h: 1.4, style: 'eyebrow' }] }

**A large dormer**: a dormer with `h`, its height from the slope at its foot to its top (0.9 to 1.4 for an eyebrow, up to 3 else), stands
on the slope with a wide window. `w` up to a third of the roof, `glass` the height of its window (what the room allows, 1.35 to 1.7), which is as wide as the
front, `color` of its boards. It stands on the outside wall of its storey, so that storey reaches as
far as the one below, with a `knee` of 0.35 at 50 degrees: its sill lies 1.05 over the floor, low enough to look out from a chair. A `knee` of 0.6 wants 0.25 more distance from the eaves, and then
one looks out standing. The plan says so when the wall meets the slope or the sill gets too high. On a storey whose wall carries the roof itself it stands
right over that wall.
Where the storey stands farther in, give it a bay under the dormer: one more rectangle of the `footprint`, 0.5 narrower than
the dormer. In the kit that is a second box of the outline and a room of its own, `open()` to the first and with the same `use`; the dormer is then called on the
bay: `const eye = loft.room('Window in the dormer', [-1.15, 3.5, 1.95, 4], { use: 'bed-kid' }); cabin.open(eye); eye.dormer('S', mid(), 3.6, 'flat')`.
A loft may lie up to 1 over the wall tops of the storey below when it stands in from the eaves; the roof keeps the `y` of the walls.

    dormers: [{ side: 'S', at: 0.4, w: 3.6, h: 2.6, style: 'flat', color: '#2f5590' }]

**Two storeys in one roof**: a gable roof of 55 to 65 degrees whose `y` is the floor of the lower one. Both storeys have a `knee`, and their
footprints stand in from the eaves: the lower one 0.4 to 0.6, the upper one by its height over `y` divided by the tangent of the pitch, and
0.4 more. Windows and stairs under a gable count with the height there, not with the knee wall: a window of 1 by 2 in the top of a gable
stays as high as it is drawn, unless the slope cuts it. Put the stairs in the middle, under the ridge.

    levels: [..., { id: 'l3', y: 5, height: 2.4, knee: 0.5, footprint: [{ x: -3.3, z: -5.2, w: 6.6, d: 10.4 }] }, { id: 'l4', y: 7.6, height: 2.7, knee: 0.35, footprint: [{ x: -2, z: -5.2, w: 4, d: 10.4 }] }],
    roofs: [{ over: { x: -3.8, z: -5.2, w: 7.6, d: 10.4 }, y: 5, type: 'gable', ridge: 'z', pitch: 62, overhang: 0.25, rake: 0.05, finish: 'slate' }]

**Butterfly**: two `shed` roofs whose low sides meet on one line, `high: 'W'` on the western one and `high: 'E'` on the eastern. Between them
lies a gutter of lead. `spouts: 'free'` lets it end in channels past the edge of the roof, `spouts: 'basin'` puts a stone trough of 1.6 by 1.3 under
each, which people walk around; keep doors 1.2 to either side of them. Without `spouts` pipes go down the wall. `rake` is the overhang at the two long ends, where it is to be
more than 0.3. Pitch 6 to 12. `gableGlass: ['N']` fills the long triangles over a wall with glass, `soffit` and the `color` of the rooms'
`vault` in the color of wood carry the same boards from outside to inside.

    { over: { x: -11.5, z: -4.5, w: 11.5, d: 9 }, y: 2.5, type: 'shed', high: 'W', pitch: 9, overhang: 1.4, rake: 1.4, finish: 'seam', spouts: 'basin', gableGlass: ['N'], soffit: '#c99a63' }

**A hipped roof round a court**: one `hip` per wing, all with the same `y`, `pitch` and depth, each run on into its neighbor: the valleys come by
themselves. `overhangs: { S: 0.1 }` gives single sides another overhang, and `sweep` with all sides lets the slope start on the wall and run
down past it. So the same roof ends low outside (0.5 at 40 degrees ends 0.4 below the top of the wall) and high over the glass doors of the
court. A head at a corner is one more `hip` with a higher `y` on a storey with a `knee`; the wings run 2 to 3 in under it, and the parts of
the ground floor beside it get `h`, the height of their walls. A room with a `vault` ends where the storey above begins.

    { over: { x: -4.7, z: -6.2, w: 12.9, d: 5.4 }, y: 2.6, type: 'hip', ridge: 'x', pitch: 40, overhang: 0.5, overhangs: { S: 0.1 }, sweep: ['N', 'E', 'S', 'W'], finish: 'shake' }

**A folded roof**: equal `gable` roofs side by side over one long room with a `vault`, all with the same `ridge`, `y`, `pitch` and depth. In every
valley lies a gutter; `spouts` as on a butterfly. `thick: 0.06` makes boards and rafters as thin as cardboard (0.05 to 0.2, usually 0.15),
`gableGlass` on both ends fills the triangles. The posts of the wall belong under the valleys.

    [0, 1, 2, 3, 4].map((i) => ({ over: { x: -8 + i * 3.2, z: -4, w: 3.2, d: 8 }, y: 2.8, type: 'gable', ridge: 'z', pitch: 25, overhang: 0.7, rake: 0.7, thick: 0.06, finish: 'seam', gableGlass: ['N', 'S'], spouts: 'free' }))

**Saw teeth that glow**: `gableGlass: ['N', 'E']` on every tooth glazes its free end as well. The valley's pipe runs down the wall between
two windows, so leave 0.4 there. The `rise` of the room's `vault` is at least the height of a tooth.

    [0, 1, 2].map((i) => ({ over: { x: -6.2, z: -5.5 + i * 3.667, w: 12.4, d: 3.667 }, y: 4.3, type: 'shed', high: 'N', pitch: 28, overhang: 0.08, finish: 'zinc', gableGlass: ['N', 'E'] }))

**A lantern room**: a small storey that stands on a roof. Give it `aloft: true` and its floor `y` a little under the roofing where its walls come
through (a hip of 18 degrees over 9.2: 1.0 over the eaves for a room of 4 x 4). The storey below keeps its own height and its ceiling; the
well and the stairs, `voids` and `stairs` as always, come up through a shaft. A window as wide as each wall, `{ w: 3.6, h: 2, sill: 0.75 }`, and
a small hip roof of its own make it glass all round. A well that is open in every storey lights the hall far below: open it with `voids`, not with
`ceiling: { kind: 'double' }`, which takes the whole floor above away. Vents and chimneys want 1.5 of distance to its windows.

    { id: 'l3', name: 'Lantern', y: 7.1, height: 3.1, aloft: true, footprint: [{ x: -2, z: -2, w: 4, d: 4 }], voids: [{ x: -0.8, z: -0.8, w: 1.6, d: 1.6 }], ... }

**A lookout with eight sides**: a storey with `lookout: {}`. Its footprint is one square of 5 to 7 metres with one room, and everything else comes with it: the
corners cut off, a low wall (`sill`), two panes to a side that lean out (`panes`, `lean` 12), a gallery on brackets with a rail, a cap of
metal (`pitch`, `overhang`). The gallery reaches just past the corners of a square tower below; on a tower larger than the lookout it may be narrower.
Colors: `frame`, `deck`, `rail`, `roof`. Its only `openings` are doors to the gallery on S, E, N or W, 0.85 wide. Stairs come up before the middle of a side,
since the corners are gone, and furniture keeps out of them too. No entry in `roofs`. The tower itself keeps its square corners.

    { id: 'l2', name: 'Lookout', y: 4.4, height: 2.6, footprint: [{ x: -3.1, z: -3.1, w: 6.2, d: 6.2 }], lookout: { deck: '#b9c0c2', rail: '#2e6f9e' },
      openings: [{ side: 'E', at: 0, type: 'door', w: 0.85, h: 2.05 }], rooms: [...] }

**An arched roof**: `arch: 2` on a `gable` roof bends it to a segment of a circle that rises 2 metres over its eaves; `pitch` has no say. Over 10 metres from
1.5 to 3. `finish: 'corrugated'` is sheet with waves up the slope, for every roof. Dormers do not fit on it. Inside, a room with `ceiling: { kind: 'vault', rise: 2.6 }`
(a little more than the arch) shows its curve, and `trusses` there become bows with a tie and hangers, `style` tie of steel or king of laid-up timber.

    { over, y: 3.8, type: 'gable', ridge: 'z', arch: 2, overhang: 0.25, finish: 'corrugated', color: '#a3a6a4' }

**Missing slates**: `missing` on a slope of `finish: 'slate'`: `patches` holes of one to a dozen slates in any place, and a `field` stripped to boards and battens,
`w` wide around `at` along the eave, `from` and `to` as shares of the slope. Some slates hang askew. With it goes the roofer's ladder from `tops`.

    { over, y: 3, type: 'gable', ridge: 'x', pitch: 48, finish: 'slate', missing: { side: 'S', patches: 17, field: { at: 3, w: 2.6, from: 0.3 } } }

**Light pipes**: `skylights: [{ at: [-3, 2.6], pipe: true }]`, a round tube from a small dome on a slope to a round pane in the ceiling, `w` across, 0.25 to 0.9,
default 0.55. The pane is milky: a bright disc by day, as pale as the ceiling at night. For the middle of deep units, stores and baths. It brings light and a spot of sun at noon, no view.

**A row that climbs, its roofs broken at each party wall** (an entry of `features`): `{ type: 'row' }` builds the houses next door from the home itself, its largest
volume with its roof, dormers, windows and doors, wall to wall. `left` and `right` say how many as seen from the street, six in all. Each stands `climb` metres higher
than the one to its left (a minus lets the row fall to the right), and the ground has to climb as much: over the width of one house in `lot.land.heights` and in
`street.climb`. Give the heights as far out as the last neighbor stands, not only to the edge of the lot. Forecourts and paths of the neighbors come by
themselves; what lies behind their houses is open ground, which you level with a pad for each, a step lower or higher than the last and marked `graded: true`: it is
no terrace of this home. The wall between two roofs rises `upstand` 0.22 over the higher one, `party` brick | stone | stucco, `partyColor`. `doors` and `walls`
are lists of colors from left to right without the home. `pairs: true` gives every second house the chimney; put the home's own at the wall it shares. Canopy, base,
front steps and the lamp by the door of the others are the home's; `dormer: 1.5` keeps their dormers to that width where the home had its own made wider. The shared walls have no
openings, and no other volume of the home (a wash-house, a porch) is repeated. Behind their windows are rooms one only sees into. In a city it takes the place of
`lot.row` on its sides, and the street goes on past it.

    { type: 'row', left: 3, climb: 0.3, pairs: true, dormer: 1.5, doors: ['#7c8288', '#7a6552', '#8fa08c'] }

**On the ridge**: `tops` on a gable or a hip. `at` counts in metres from the middle of the ridge, to the east or the south.
`ventilator` is a box with louvres, `w` along the ridge, `d`, `h`, `top` gable | pyramid with `pitch`, `ball` a color for a ball on it, `clock: [7, 40]` a dial on each face
in place of the louvres: barns, halls, an empty bell turret, a dock. `platform` is an open floor with a rail on posts of its own, `w`, `d` 2 to 3, `y` over the ridge, `ladder` the side it is
reached from over the roof; without one it has a hatch. `ladder` hooks over the ridge, `side`, `at` in the coordinates of the plan. `ball` is gilded.

    tops: [{ kind: 'ventilator', at: -4, color: '#7c6f5e' }, { kind: 'platform', at: 1, ladder: 'W' }, { kind: 'ladder', side: 'S', at: -5.6 }, { kind: 'ball', at: 6 }]

## On an opening, a roof, a lot

**A round light in a door.** `leaf: "single", porthole: true` puts a porthole in a brass ring into the leaf of an outside door, `{ d, y }` says how wide it is (0.3) and how high its middle lies (1.52).

**A way out of a terrace.** `gates: [{ side: "E", at, w: 1.1 }]` on a `terrace`, `balcony` or `loggia` leaves its rail open there, and with it the parapet of the flat roof it lies on: for steps that arrive from the garden.

Pictures: `parts/round-window.jpg` (`rosewindow`), `parts/corner-window.jpg` (`cornerwindow`), `parts/tops-outside.jpg` (`tops`), `parts/sawtooth-valley.jpg` (`sawtooth`), `parts/townhouse.jpg` (`townhouse`).

- **A glass wall that folds away**: a `slider` with `folding: { to: 'left' | 'right' | 'both', leaves, open }`. As seen from outside; 3 to 7 m wide,
  leaves 0.7 to 0.95. Keep 1 m free outside at the side they fold to. `open: 0` shuts it.
- **Whole sheets of glass** (`parts/tall-window.jpg`, fixture `glazed`): a `window` or `glass` with `panes: 1`, 2, 3: so many sheets side by side, each in one piece from
  sill to head, with no bar across. It keeps the `h` it is given, so it may be 8 m high in a hall or stand in a gable above the eaves; the room needs `ceiling: { kind: 'vault',
  rise }`, and `rise` counts from 3.6 m. A sheet is at most 3.2 x 9 m. The gable must be wide enough over its upper corners.
- **A public square** (`parts/square.jpg`, fixture `corner`): `lot.square: { w, d, along, trees, kiosk }`, for a lot on a street in a city. It lies across that street, 44 by 36 m when left out, with
  houses and shops on its other three sides, trees with seats round them (8), a drinking fountain, lamps and a kiosk. `along` moves its middle to the right as one looks out of the home. It
  takes the place of the houses across the street, which are part of the surroundings: nobody walks there.
- **Lantern**: `skylights: [{ at, w, d, lantern: { h, roof: 'cap' | 'glass', blades } }]` on a flat roof. 1.2 to 3 m; over a stair or a table.
- **Solar**: `solar: { side, rows, columns, lying }` on a slope; on a flat roof they stand in rows. They keep clear of windows, pipes and edges.
- **Cowl**: `cowl: { h, color, rot }` on a pyramid (a hip roof over a square).
- **A row of houses**: `lot: { context: 'city', row: 'both' | 'left' | 'right', w }`. The neighbours stand wall to wall and in line. The lot may be at most
  1.2 m wider than the house. Give no windows to the shared walls; bring light in by a lantern and the yard.
- **Snow and frost** (`parts/snowed-door.jpg`, `parts/snowed-outside.jpg`, fixtures `snowed`, `frozen`): `lot: { winter: { snow, frost, trodden } }`. `snow` in metres:
  0.03 a dusting, 0.12 a good fall, 0.3 the most that looks right. It lies on ground, roofs, walls, hedges and rails, less of it under eaves and trees, trodden on
  paths and before doors; `trodden: [[[x, z], ...]]` adds ways that feet made. `frost` 0 to 1 whitens what faces the sky and stays longest where the morning sun does
  not reach: 1 with `hour` 8 to 10 is a hard one. Trees lose their leaves and flowers go by themselves; do not plant others for winter.
- **A round window** (opening): `type: 'window', head: 'round'`, `w` its width; `h` follows. It has nineteen panes (`grid: 'rose'`, also when left out);
  `'2x2'` is a cross and `'none'` clear glass, `frame` is the color of its wood. `surround` stone | brick-soldier | casing is a ring around it; brick walls get bricks and
  boarded ones a board without being asked. A `grid` given to all windows of a home counts here too: name `rose` again. Over a room with a `vault` it may lie as high in the gable as its square fits under the slope, across
  the top of the wall as well. Sunlight falls through it as it is: with the sun in the south a window 1.9 across, 6 m up in a south gable, throws
  its disc on the west wall in the morning and on the floor at noon. Leave that wall white and empty, and keep lamps out of the way.

      opening('S', 0, 'window', 1.9, 1.9, 5.05, { head: 'round', grid: 'rose', frame: '#8a6b45', surround: { kind: 'stone', color: '#cfc4ae', w: 0.26 } })

**A window around a corner** (opening): `around: { side: 'E', w: 2 }` on a `window` or a `glass` lets it go on around the corner of the house without a post, 2 metres
along the east wall. Its own `w` is measured from the corner as well, and `at` only says which wall. Same sill and height on both sides; posts stand where a pane
would be wider than about 2 metres, never at the corner. For walls of render, brick, stone or concrete; boards need their post. No blinds, shutters or surround.
Put a chair or a table into it, not a cupboard.

    opening('S', 3, 'window', 2.6, 1.5, 0.75, { frame: '#2b2f31', around: { side: 'E', w: 2 } })

- **A lot by itself**: `lot.apart: 55`, so many metres of open land lie between it and the first houses beside it. Left out, they stand next door.
- **A lot without a fence**: `lot.open: true`. Nothing closes the lines between the plots.
- **A lot that falls into its lake**: `lot.water: { y: -1.3, sides: ['S'] }` gives the height of the lake or river, and wherever the ground of the lot lies lower and the water can get there from its shore, it is under
  water: fences, plants and stones keep out of it, jetties and boats find its height. Land behind a bank stays dry however low it lies, as gardens behind a dike do. The bank has to run from one side of the lot to the
  other; through a gap the water comes in.
- **What stands in that lake**: `stands: 'piles'` on a level carries the home on driven steel tubes with girders, zinc above and dark where they are wet, and `posts: 'piles'` on a `deck` does it for its walks. Boards
  whose `y` with `h` lies within 8 cm of a floor lie level with that floor. The part `{ type: 'stilts', style: 'piles' }` is another thing: old round pier timber on dry ground.
- **Water without wind, a shore of grass**: `calm: true` and `shore: 'grass'` in `lot.land.country`. The first lets a lake lie like glass, the second takes the strip of stones away from its edge.
- **A bay that meets in a point**: a `bay` with `form: 'bow'`, best where a house looks down a lake. `depth` 1.4 to 1.8 at a width of 4.
- **Rooms without ornament**: `mouldings: 'plain'` on the home leaves out cornices and picture rails and draws narrow, flat casings; `ceiling: { kind: 'flat', plain: true }` leaves the cornice out of a single room.

## What the older fields already do well

- **Saw teeth with north light**: a `shed` for each tooth, `high: 'N'`, `gableGlass: ['N']`, same width, 3 to 4 m deep, pitch 22 to 28. The room needs
  `ceiling: { kind: 'vault', rise: 1.8 }`: with less rise a flat ceiling hides the glass. Valley gutters come by themselves.
- **Butterfly**: two sheds that fall toward one line. The gutter, its beam and the downpipe come by themselves.
- **Pyramid**: `hip` over a square. **One hip around a corner**: two hips of the same pitch and plate that overlap in the corner.
- **Glass link or winter garden**: a level or wing with `aframe-glass` over it, the room's `ceiling: { kind: 'glass' }`, walls of `glass` openings.
- **A light slot at a ridge**: two rows of long `skylights`, one on each slope, 0.25 from the ridge.
- **Double height, galleries, bridges**: `voids` in the upper storey; what is left between two of them is the bridge. Rails come by themselves.
- **Half levels**: `floorOffset` on a room, up to 0.45 with a step, more with `indoor-steps`.
- **Stairs**: `timber`, `colonial`, `closed`, `spiral`, and `L`, `U` with `turn`, `landing`, `split`; `autoVoid: true` cuts the floor above.
- **Bays**: `bay` with `form: 'box' | 'canted' | 'bow'`; one over another with `roof: 'none'` on the lower. An upper one alone is an oriel.
- **Round-headed doors and windows** `head: 'arch'` (over a door the arch is a light; `roundTop: true` lets the leaf itself go up into it, from 1.85 m, so give the door `h: 2.3`; `porthole: true` sets a round pane in a brass ring into the leaf), **shutters**, **awnings** `canopy: { kind: 'awning' }`, **window seats, book walls, niches** `builtin`.
- **Water**: `rill`, `channel`, `pool` with `shape: 'lap' | 'basin'` and `fountains`, `pond` with reeds.

## Not there yet

A stair with winders, a glazed ridge in one piece, inner windows in partitions. Do not fake these with overlapping parts; design
around them.
