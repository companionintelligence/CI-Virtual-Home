# Things

What people own tells who they are. Every life in `content/lives/` names one object that everybody remembers and 18 to 30 things. This page shows the pieces that were made for them, 140 kinds with a picture, and says life by life which thing is shown by what and what is still missing. Everything here is drawn by code.

A thing is a piece of furniture like any other: name it, say where it stands, and give it the `id` that it has in the life, so that tours and acted scenes find it.

```ts
room.on(sideboard, 'telegraph', 0.6, 0, { id: 'telegraph', order: 'Stand by' });      // on something
room.hang('N', at(1.9), 'sign', 1.5, { id: 'wet-sign', text: 'Wet. Do\nnot sit' });   // on a wall
hall.by('W', at(-0.3), 'sea-boots', { id: 'sea-boots' });                             // with its back to a wall
room.over(room.at(0.8, -1), 'rope-ladder', { id: 'rope-ladder', h: 2.4 });            // from the ceiling
```

In a file without the kit the same thing is `{ type: 'sign', id: 'wet-sign', at: [1.9, -3.4], y: 1.5, text: 'Wet. Do\nnot sit' }`. A small house that is full of them: `test/fixtures/parts/things.ts`, to be looked at with `scripts/look.mjs`.

- `w`, `h` and `d` change the size of any of them. The usual size stands under each picture: width, height, depth.
- `color` is the main color, always as `#rrggbb`.
- `text` is what is written on it: one string, or a list where there are several places. A line break is `\n`. A line that begins with `^` is written larger, one that begins with `_` smaller. Letters are drawn as strokes and know the English alphabet, digits and the usual signs; anything else is refused with a message. Write only what the life says and never a real brand.
- Everything that can move is still until you say otherwise. An option that is given something it cannot be says so and lists what it may be.
- The kinds are fetched only for homes that name one of them, in several files, so that a home loads only the group that it needs. A script that plans homes itself calls `await bring(source)` from `src/scene/furniture/things` first.

To see a thing from all sides: `node scripts/things.mjs '{"type":"telegraph","order":"Stop"}' --views=half,left,above,near`. To see all of them on sheets with their sizes and options: `node scripts/pieces.mjs things --out=<folder>`.

## Objects that a household is remembered for

### dumbwaiter

![dumbwaiter](things/dumbwaiter.jpg)

A shaft from floor to ceiling with an opening at counter height, an oak cabin on hemp rope, the wheel above it, a crank beside it and a brass half dial that shows where supper is.

0.8 by 2.4 by 0.6 m, floor. Adeniran: `dumbwaiter`.

Options: `text` the floors, from the lowest up; `floor` where the cabin is, `here` where this opening is, both counted from 0; `gate` 0 to 1 folds the lattice away; `load` `supper` or `nothing`; `crank` in degrees; `lino`, `trim`.

### held-crate

![held-crate](things/held-crate.jpg)

A crate that has been waiting since before anybody can remember: pine gone the color of tea, two rusty straps, a knot hole stopped with a cork, and stencils.

1.2 by 2.2 by 0.5 m, floor. Adler: `crate-forty-one`.

Options: `text` in black, one line each; `number` in red.

### game-shelf

![game-shelf](things/game-shelf.jpg)

Games in their boxes from floor to top, with the reason why each of them failed on its spine.

1.8 by 2.1 by 0.32 m, floor. Banerjee: `failed-games`.

Options: `n` how many; `text` the reasons, used in turn.

### height-marks

![height-marks](things/height-marks.jpg)

The case of a doorway with a family's heights on it in pencil, each with a name and a date. The opening is `w` wide: leave the wall open behind it and it can be walked through.

1.02 by 2.12 by 0.13 m, floor. Brennan, Hollin: `door-frame`.

Options: `marks` a list such as `Tom 1981 0.84`, height in metres last; `fresh` the same for the green ones; `both` puts marks on both sides.

### tape-line

![tape-line](things/tape-line.jpg)

A line of tape that divides a room, along the floor and up the wall, with a door drawn on it as on a plan. `d` is how far it runs from the wall, `h` how far it climbs.

0.97 by 2.2 by 3 m, floor. Brennan, Merrow: `yellow-tape`, `divided-desk`, `drawn-door`.

Options: `tape` its width; `desk` `[from, to, height]` in metres from the wall takes it over a desk; `door` where the door is; `bell` a bicycle bell beside it; `text` on the door.

### worn-piano

![worn-piano](things/worn-piano.jpg)

A grand piano on which half a village has learned. The lacquer is worn brown where children lean, one caster stands on a saucer, and the A above middle C is the whitest key of all because it says nothing.

1.51 by 1.71 by 2.38 m, floor, loaded with the large ones. Brennan: `grand-piano`.

Options: `color`.

### on-hooks

![on-hooks](things/on-hooks.jpg)

Clothes on hooks, each hung in its own way, the shoulders carrying the weight.

0.52 by 1.0 by 0.24 m, wall, lower edge at 0.82 m. Cardoso: `interview-jacket`, `orange-gear`. Useful everywhere. In a design, `coats(room, side, where, { wears: { wears: ['jacket'] } })` hangs it over the bench by the door.

Options: `wears` a list of `jacket`, `coat`, `oilskin`, `overall`, `lab-coat`, `uniform`, `work-jacket`, `child`, `robe`, `hat`, `bag`; `colors` one for each; `buttons` colors from top to bottom; `mended` `left` or `right`; `thread`; `hook` `brass` or `iron`; `board`; `wood`.

### line-book

![line-book](things/line-book.jpg)

A thick book open on a stand, one ruled line for each entry. Every so often the hand changes.

0.5 by 0.3 by 0.36 m, table top. Chaudhry: `ice-book`. For log books, guest books and ledgers.

Options: `text` the last lines; `hands` how many people wrote in it; `stand` its color; `color` of the binding.

### fruit-bowl-cards

![fruit-bowl-cards](things/fruit-bowl-cards.jpg)

A wide white bowl with a blue rim and one chip, apples, and a yellow and a red card, soft at the corners.

0.36 by 0.13 by 0.36 m, table top. Dekker: `booking-bowl`.

Options: `cards` a list of colors; `rim`.

### scoreboard

![scoreboard](things/scoreboard.jpg)

Black enamel and bulbs from a stadium that is no more. A few bulbs have gone for good.

1.5 by 0.95 by 0.16 m, floor. Gill: `scoreboard`.

Options: `score` two numbers; `text` the two names; `lamps` their color; `lit` false leaves it dark.

### clock-wall

![clock-wall](things/clock-wall.jpg)

Clocks on a wall, no two alike, each with a strip of slate below. They show `time`, each wrong by what its own strip says.

1.35 by 1.35 by 0.09 m, wall, lower edge at 0.95 m. Haddad: `nine-clocks`.

Options: `text` a list: `+4 min 10` or `-11 min 0` sets a clock wrong by that much, any other words are only a label; `time` `[hour, minute]`; `columns`; `variant`.

### sticker

![sticker](things/sticker.jpg)

A round sticker where somebody stuck it, one corner loose.

0.15 by 0.15 by 0.006 m, wall, lower edge at 1.45 m. Halvorsen: `lot-sticker`.

Options: `text` two lines at most; `ink`.

### grindstone

![grindstone](things/grindstone.jpg)

A wheel of sandstone in an oak trough of black water, a can that drips, a treadle, and a tractor seat worn to one man.

1.9 by 1.42 by 0.68 m, floor. Hovsepian: `grindstone`.

Options: `turn` where the crank stands, in degrees; `stone`, `wood`; `color` of the seat.

### rope-ladder

![rope-ladder](things/rope-ladder.jpg)

A pilot's ladder of two ropes and wooden steps worn hollow, every fifth one twice as wide, the lowest of rubber. It hangs from the ceiling; `h` is its length.

0.86 by 2.7 by 0.12 m, ceiling. Hwang: `rope-ladder`.

Options: `rope`.

### tortoise-door

![tortoise-door](things/tortoise-door.jpg)

A front door for a tortoise, set at the foot of a wall: round-topped oak in its own frame, a hinge, a knocker, a number and a mat.

0.24 by 0.28 by 0.21 m, wall. Iyer: `tortoise-door`.

Options: `open` in degrees; `text` the number; `trim`.

### sea-boots

![sea-boots](things/sea-boots.jpg)

Rubber boots that stand in their own trousers, pushed down around them so that one can jump in.

0.66 by 0.72 by 0.42 m, floor. Jankowski: `sea-boots`.

Options: `trousers`, `braces`.

### glass-hive

![glass-hive](things/glass-hive.jpg)

Three combs, one above the other, between two panes in an oak frame, with a clear pipe through the wall behind it.

0.74 by 1.15 by 0.36 m, floor. Kamau: `glass-hive`, `felt-curtain`.

Options: `curtain` 0 to 1 draws the felt across; `felt`.

### brake-pedal

![brake-pedal](things/brake-pedal.jpg)

The pedal of a driving-school car, bolted to the floor, its rubber smooth on the side where the foot lands.

0.11 by 0.17 by 0.19 m, floor. Kovacs: `brake-pedal`.

Options: `down`.

### tail-lamp

![tail-lamp](things/tail-lamp.jpg)

A round lamp from the back of a car in a chrome ring, with its wire.

0.13 by 0.3 by 0.05 m, wall, lower edge at 2.15 m. Kovacs: `red-lamp`.

Options: `lit`.

### vanilla-vine

![vanilla-vine](things/vanilla-vine.jpg)

A vine led along a ridge and part of the way back. It hangs from the ceiling and is `w` long: 6 m as a rule, 18 m in one piece is possible but heavy, better three in a row.

6 by 0.45 by 0.4 m, ceiling, loaded with the large ones. Mbatha: `vanilla-vine`.

Options: `back` how much of the way it returns, 0 to 1; `flowers`, `beans` how many.

### pipe-organ

![pipe-organ](things/pipe-organ.jpg)

An organ that climbs a gable, put together from what other churches threw out: rows that do not match, two manuals, pedals, a bench. The tops follow a gable that falls to `h` times 0.44 at the sides. It fits rooms from 2.5 m of height and 2.9 m of width. The blue pipe at the left is the doorbell.

5 by 9 by 1.9 m, floor, loaded with the large ones. Moreau: `house-organ`, `blue-c`, `organ-bench`.

Options: `text` the stops, twelve of them; `wood`; `color` of the doorbell.

### marble-run

![marble-run](things/marble-run.jpg)

Down a wall through gutter, umbrella ribs, a trombone slide, crutches, a wheel and a ladle that tips, into a plate. Any height from about 1.5 m; in a room that is open to the storey above it runs down both.

2.4 by 10 by 0.4 m, wall, loaded with the large ones. Nguyen: `marble-run` and its parts.

Options: `run` lets a marble roll, again and again.

### bell-cord

![bell-cord](things/bell-cord.jpg)

The cord of a bus along a wall, dark where hands pull. `w` is its length; place one in each room.

2.4 by 0.3 by 0.1 m, wall, lower edge at 1.75 m. Nwachukwu: `bell-cord`.

Options: `bell` `left`, `right` or `none`.

### bread-oven

![bread-oven](things/bread-oven.jpg)

A brick oven from the floor to the ceiling: a cast-iron door with its year and a brass knob, chalk strokes on the arch for every batch, a slate ledge, logs below. Open it glows, with loaves in it.

2.2 by 2.3 by 2.1 m, floor. Petrov: `bread-oven`.

Options: `text` the year on its door; `open` the door, in degrees, then with `lumens`; `flue` metres that an iron pipe runs forward under the ceiling, `flueX` how far to the side; `color` of its bricks.

### bread-rack

![bread-rack](things/bread-rack.jpg)

A tall rack of slatted boards with a night's bread on it: long, round, and out of tins.

1.3 by 1.8 by 0.5 m, floor. For every bakery.

Options: `full` 0 to 1 how much is still there; `low` false leaves the lowest board empty; `color` of the wood.

### flour-sacks

![flour-sacks](things/flour-sacks.jpg)

Paper sacks on a pallet, off the stone floor, one of them open with a scoop in it.

1.25 by 0.72 by 0.92 m, floor. For every flour store.

Options: `n` sacks; `text` on them; `color` of their band; `open` false.

### bell-rope

![bell-rope](things/bell-rope.jpg)

The rope of a church bell with its thick woollen grip, the end tied up.

0.13 by 1.75 by 0.09 m, ceiling. For stairwells and landings.

Options: `h` how far it comes down; `colors` of the grip; `color` of the rope.

### iron-beam

![iron-beam](things/iron-beam.jpg)

A girder of riveted plates under the ceiling, bought from a yard that breaks things up.

4.2 by 0.2 by 0.14 m, ceiling. For rooms made out of several smaller ones.

Options: `w` its length; `h`; `color`; `text` what the yard chalked on it.

### kept-bricks

![kept-bricks](things/kept-bricks.jpg)

Bricks that somebody kept, side by side, each with its year in chalk; the last place is swept and waits.

1.05 by 0.07 by 0.22 m, top. For the desk of someone who mends chimneys.

Options: `years` a list of texts, one brick for each.

### finger-post

![finger-post](things/finger-post.jpg)

A white post with a black foot where two lanes meet, and boards that point to the next places.

1.8 by 2.55 by 0.7 m, floor. For gardens and yards at a crossroads.

Options: `arms` a list of `{ text, to }`, `to` in degrees from the front of the post; `h`; `color`.

### bread-hatch

![bread-hatch](things/bread-hatch.jpg)

A hatch in a kitchen wall: two blue leaves, a slate sill worn hollow in two places, a brass bell on a spring.

0.72 by 0.56 by 0.17 m, wall, lower edge at 0.98 m. Petrov: `bread-hatch`.

Options: `open` both leaves, in degrees; `beyond` the color behind them; `through` true leaves a hole for a window of the house that stands behind it.

### signal-arm

![signal-arm](things/signal-arm.jpg)

A birch trunk with a railway's signal arm and the wire that moves it.

1.25 by 2.5 by 0.3 m, floor. Quintero: `signal`.

Options: `out` stands straight: somebody is asleep.

### lever-frame

![lever-frame](things/lever-frame.jpg)

Two iron levers in a wooden frame, their handles worn silver.

0.36 by 1.0 by 0.56 m, floor. Quintero: `lever-frame`.

Options: `pulled` how many are over; `text` the numbers.

### gym-table

![gym-table](things/gym-table.jpg)

A long table sawn from the floor of a gym, with a red line across it and a quarter of a blue circle where they happened to fall.

4.2 by 0.75 by 0.95 m, floor, loaded with the large ones. Rademaker: `long-table`.

Options: `line` where the red line crosses, in shares of `w` from the middle; `red`, `blue`; `color` of the varnish.

### door-guitar

![door-guitar](things/door-guitar.jpg)

An unfinished guitar on a stand. Its back was a front door: dark walnut, three hinge marks filled, the keyhole left open.

0.4 by 1.02 by 0.36 m, floor. Rahimi: `door-guitar`.

Options: `front` turns the unfinished top to the room.

### crack-gauge

![crack-gauge](things/crack-gauge.jpg)

Two brass plates screwed across a crack: a grid on one, a hair cross on the other.

0.11 by 0.06 by 0.012 m, wall, lower edge at 1.4 m. Salazar: `crack-gauge`.

Options: `moved` in millimetres; `text` the date on it.

### rope-bucket

![rope-bucket](things/rope-bucket.jpg)

A dented bucket on a rope over a brass block, a red mark in the rope. It hangs from the ceiling or a beam; `h` is how far.

0.26 by 1.5 by 0.26 m, ceiling. Steyn: `bucket`.

Options: `load` `leaflets`, `soup` or `nothing`; `mark` where the red mark is, in shares of the rope; `rope`.

### pad-frames

![pad-frames](things/pad-frames.jpg)

Pads from a counter where people try pens, a frame for each, and in the corner of every other sheet one sentence, always in the same green.

1.8 by 0.36 by 0.025 m, wall, lower edge at 1.35 m. Tehrani: `thursday-frames`, `trying-pad`.

Options: `text` what people write; `mark` the sentence.

### telegraph

![telegraph](things/telegraph.jpg)

The brass engine telegraph of a ferry. The near handle has stuck; the far one is polished by use.

0.5 by 0.86 by 0.26 m, table top. Tesfaye: `telegraph`.

Options: `order` and `other`: an order such as `Stop`, `Stand by` or `Slow ahead`.

### banner-frame

![banner-frame](things/banner-frame.jpg)

An old silk banner in its working frame over a table, torn and half mended, on four pulleys.

4.2 by 1.5 by 1.3 m, ceiling. Tuala: `banner-frame`.

Options: `down` 0 to 1 lets it down; `text` the lines; `gold`, `wood`; `card` a small card pinned to it; `tears` how many holes the silk has. Under an open roof `hung` is the height of what it hangs from, and `beams: [back, front]` draws the two timbers its pulleys are screwed to, so many metres to either side of its middle, in the color `beam`.

### hoist

![hoist](things/hoist.jpg)

A beam that leans out over a door, a chain and a hook. The hook hangs at the lower edge.

0.3 by 1.5 by 0.95 m, wall, lower edge at 2.4 m. Valdivia: `hoist-hook`.

Options: `text` what it carries; `hook` its color, orange when nothing is said; `color` of the gear.

### frame-on-pegs

![frame-on-pegs](things/frame-on-pegs.jpg)

The bare frame of a bicycle on two pegs, lugs picked out in gold, tape where a name was to go.

1.05 by 0.62 by 0.2 m, wall, lower edge at 1.5 m. Voss: `green-frame`.

Options: `text` on its tag.

### galley-trolley

![galley-trolley](things/galley-trolley.jpg)

A full size airline trolley of dull aluminium, dented at every corner; inside, trays and one drawer that has stuck half way.

0.305 by 1.03 by 0.81 m, floor. Watanabe: `galley-trolley`.

Options: `open` the near door, in degrees; `text` on its side.

### pillar-box

![pillar-box](things/pillar-box.jpg)

A cast-iron pillar box, a gift from nobody's post, with a brass lock.

0.5 by 1.32 by 0.52 m, floor. Whitaker: `pillar-box`.

Options: `open` in degrees shows today's letters; `sun` the side on which the paint has blistered; `text` on the plate.

### snow-keeper

![snow-keeper](things/snow-keeper.jpg)

Somebody made of snow who keeps a goal of two ski poles and a skipping rope: a bathing cap, goggles, a carrot, two branches with gloves on.

2.3 by 1.4 by 0.8 m, floor, for the garden of a home with snow. Its own snow lies on the cap.

Options: `color` of the cap, `gloves` their color, `goal: false` for the figure alone (then `w` 1.6).

### stuffed-pike

![stuffed-pike](things/stuffed-pike.jpg)

A pike on a board, varnished brown, longer than the board at both ends, with the label that was enough to found a company.

1.25 by 0.42 by 0.18 m, wall, lower edge at 1.5 m. Curatory: `pike`.

Options: `text` the label.

### locked-box

![locked-box](things/locked-box.jpg)

The first box of a studio that makes boxes: grey-blue paper all round, without a seam or a flap that anybody could find, a little pale where people have looked for one.

0.19 by 0.075 by 0.16 m, table top. Gutterfold: `first-box`.

Options: `text` on the card in front of it, two lines.

### year-stair

![year-stair](things/year-stair.jpg)

A winding stair to which every year adds one step, each of its own wood and with its own idea of an edge. It goes as high as its steps; its rail stands 0.9 m above that. It is a thing to look at: visitors do not climb it.

2.6 by 8.6 by 2.6 m, floor, loaded with the large ones. Hartnoll: `apprentice-stair`.

Options: `n` steps; `first` the year on the lowest; `turn` degrees from step to step.

### portrait-wall

![portrait-wall](things/portrait-wall.jpg)

Everybody who ever came to the door, still in a coat: soft pencil on grey board, pinned edge to edge in rows, for as much wall as `w` and `h` say.

2.1 by 2.13 by 0.03 m, wall, lower edge at 0.16 m. Penhallow: `portrait-hall`.

Options: `gap` leaves the last places free; `variant` other people.

### earth-cube

![earth-cube](things/earth-cube.jpg)

A cube of ground behind glass: turf, roots, burrows, a stripe of clay across the middle, stones, and worms.

1 by 1.15 by 1 m, floor, loaded with the large ones. Loamfield: `earth-cube`.

Options: `text` on the plate.

### house-model

![house-model](things/house-model.jpg)

A cream-colored house as high as a bottle, its front open on the hinge with a green door in it, a stair, and a peg figure for everybody who works there. The one with the blue scarf waits on the step.

0.68 by 0.36 by 0.44 m, table top, loaded with the large ones. Lintel and Sill: `house-model`, `blue-scarf-figure`.

Options: `inside`, `out`, `retired`: how many are in the rooms, on their way, and on the roof; `roof`, `door`.

### chalked-dent

![chalked-dent](things/chalked-dent.jpg)

What a step has taken, with the date in chalk. Lay one on each step at its height.

0.6 by 0.002 by 0.24 m, floor, loaded with the large ones. Pannierwell: the seven steps.

Options: `n` dents; `text` the date; `color` of the stone.

### left-bouquets

![left-bouquets](things/left-bouquets.jpg)

A dented zinc pail with the bouquets that nobody fetched, each in its paper with a name that has been crossed out; inside, the chalk mark up to which it is filled.

0.46 by 0.68 by 0.46 m, floor, loaded with the large ones. Posy and Pail: `zinc-pail`.

Options: `text` the names, one bouquet each.

### telephone

![telephone](things/telephone.jpg)

A wall telephone with a dial, a bell on top and a cord.

0.21 by 0.34 by 0.16 m, wall, lower edge at 1.3 m. Reelwick: `red-telephone`. Hwang, Rahimi, Adeniran.

Options: `off` takes the handset from its hook; `text` on the dial.

## Goods that many lives ask for

### sign

![sign](things/sign.jpg)

Words that somebody screwed to a wall.

0.42 by 0.3 by 0.024 m, wall, lower edge at 1.45 m. For 20 lives and more.

Options: `look` `enamel`, `board`, `slate` or `brass`; `text`; `ink`.

### volumes

![volumes](things/volumes.jpg)

Bound volumes that belong together, on a shelf or a table.

0.5 by 0.24 by 0.17 m, table top. Ledgers, log books, exercise books, box files.

Options: `n` how many; `text` the labels, otherwise they are numbered; `gap` the number of the one that is out; `back` the color of the spines; `flat` true lays them down, seven high.

### tin

![tin](things/tin.jpg)

A tin with bare metal where thumbs go.

0.21 by 0.09 by 0.21 m, table top. Biscuits, buttons, votes.

Options: `shape` `round` or `square`; `lid` `on`, `ajar` or `off`; `text` on the lid, otherwise a gold ring.

### vessel

![vessel](things/vessel.jpg)

Zinc when no color is given, enamel with a blue rim when there is one. A tub is about 0.6 by 0.26 m.

0.3 by 0.28 by 0.3 m, floor. Buckets and tubs.

Options: `kind` `pail` or `tub`; `holds` `stones`, `apples` or `nothing`.

### pole

![pole](things/pole.jpg)

Something long that leans in a corner. The wall is behind it.

0.36 by 2.3 by 0.42 m, floor. Nets and measuring staffs.

Options: `end` `net`, `figures` or `nothing`; `net` its color; `r` its radius.

### hive

![hive](things/hive.jpg)

A beehive for the garden, with a stone on its roof.

0.5 by 1.15 by 0.62 m, floor. Kamau: `osgood-hives`.

Options: `boxes` how many; `colors` from below.

### goal

![goal](things/goal.jpg)

White posts on a green, without a net.

3 by 2 by 0.1 m, floor. Dekker, Brennan, Gill.

Options: `painted` makes it three white lines on the wall behind it; `crosses` so many numbered crosses in chalk where somebody has aimed. `twice` `left` or `right`, a post that somebody painted a second time.

### movement

![movement](things/movement.jpg)

The works of a tower clock taken apart on green baize, in rows as one lays out what has to go back together. Sixty-one parts, or as many small ones less as `lost` says. Haddad: `clock-bench`.

Options: `lost`.

### bar-counter

![bar-counter](things/bar-counter.jpg)

A counter to stand at, its edge worn pale by elbows, a brass rail for one foot.

2.4 by 1.08 by 0.72 m, floor. For the inn at the river.

Options: `wood`, `top`.

## Things of desks, walls, larders and trades

What several homes asked for, and the one object that a few lives cannot do without. A small house with many of them: `test/fixtures/parts/trades.ts`.

### metronome

![metronome](things/metronome.jpg)

A pyramid of walnut with a brass pendulum before its scale, the front lifted off, a key at the side.

0.115 by 0.23 by 0.115 m, table top. Brennan: `metronome`. Merrow: `dorothea-metronome`.

Options: `color` of the wood; `swing` degrees the pendulum leans; `at` 0 to 1 where its weight sits.

### brass-scales

![brass-scales](things/brass-scales.jpg)

Scales on a mahogany box, two pans on chains, weights in a block with a hole for each. As `counter` it is the low kind of a shop.

0.46 by 0.46 by 0.24 m, table top. Petrov: `brass-scales`.

Options: `look` `beam` or `counter`; `load` `nothing`, `flour` or `letters`; `tip` which way it leans; `last` what lies where the smallest weight was: `weight`, `berry` or `gone`; `weights` false.

### stamps

![stamps](things/stamps.jpg)

Rubber stamps with turned handles on a round stand, a pad with its lid open, a bottle of ink, and one word as it prints.

0.26 by 0.15 by 0.19 m, table top. Nwachukwu: `three-stamps`. Mbatha: `two-stamps`. Hartnoll: `not-yet-stamp`.

Options: `text` a list, one for each stamp; `n`; `stand` `round`, `pad` or `none`; `ink`; `worn` the number of the one that is used most; `colors` of the handles; `bottle` false.

### ink-set

![ink-set](things/ink-set.jpg)

A square bottle of ink, its stopper on a saucer, a fountain pen beside its cap.

0.26 by 0.1 by 0.14 m, table top. Rahimi: `ink-bottle`, `pen`. Hovsepian: `ink-pen`. Posy and Pail: `railway-pen`.

Options: `full` 0 to 1; `color` of the ink; `text` on the label; `pen` false.

### field-glasses

![field-glasses](things/field-glasses.jpg)

Field glasses of brass and black leather, the brass bare where fingers turn it, lying on a heap of papers.

0.24 by 0.12 by 0.3 m, table top. Petrov: `field-glasses`. Hwang: `binoculars`.

Options: `look` `brass` or `black`; `on` `papers` or `nothing`.

### plumb-bob

![plumb-bob](things/plumb-bob.jpg)

A brass plumb bob with its cord, in the case it was given in or lying by itself.

0.17 by 0.09 by 0.12 m, table top. Lintel and Sill: `plumb-bob`.

Options: `in` `case` or `nothing`; `line` color of the cord.

### pin-cushion

![pin-cushion](things/pin-cushion.jpg)

A pincushion full of needles: a tomato in six segments, or a loaf with cuts across it.

0.12 by 0.09 by 0.12 m, table top. Tuala: `needle-cushion`.

Options: `look` `round` or `loaf`; `n` how many needles; `color`.

### hand-lens

![hand-lens](things/hand-lens.jpg)

A reading glass with a brass rim, or a small lens that folds into its case.

0.22 by 0.013 by 0.09 m, table top. Gill: `hand-lens`. Hwang: `reading-stone`.

Options: `look` `handle` or `folding`; `color` of the handle.

### date-stamp

![date-stamp](things/date-stamp.jpg)

A date stamp with a red knob and four rubber wheels, on a string, beside a sheet it was tried on.

0.26 by 0.11 by 0.17 m, table top. Whitaker: `date-stamp`.

Options: `text` the lines on the sheet.

### slot-gauge

![slot-gauge](things/slot-gauge.jpg)

A planed board on two feet with a slot in it, edges painted red. What goes through is a letter; what does not is a parcel.

0.38 by 0.2 by 0.14 m, floor. Whitaker: `slot-gauge`.

Options: `text` over the slot.

### coin-tray

![coin-tray](things/coin-tray.jpg)

A bank clerk’s wooden tray with round hollows, worn smooth. An egg fits into one of them.

0.24 by 0.036 by 0.15 m, table top. Nwachukwu: `coin-tray`.

Options: `holds` `egg`, `coins` or `nothing`.

### old-radio

![old-radio](things/old-radio.jpg)

A radio of the fifties with cloth before its speaker, a flat cassette recorder with a handle, or the set out of a van.

0.3 by 0.19 by 0.12 m, table top. Quintero: `story-radio`. Whitaker: `nap-machine`. Tehrani: `tape-recorder`. Adler: `cab-radio`.

Options: `look` `set`, `tape` or `cab`; `text` the stations or the label; `color`.

### rope-coils

![rope-coils](things/rope-coils.jpg)

Ropes coiled and tied, on wooden pegs in a board, each with a tag. The kinds differ in color, thickness and length.

1.3 by 0.62 by 0.15 m, wall, lower edge at 1.5 m. Petrov: `rope-wall`. Salazar: `rope-rack`. Halvorsen: `gallery-ropes`. Moreau: `calving-ropes`.

Options: `n`; `rows`; `colors`; `text` the tags; `hemp` true; `wood`. Twenty-one coils cost 17,000 triangles: use that many once in a home.

### rope-heap

![rope-heap](things/rope-heap.jpg)

A rope as it lies: flaked down flat in a round, or fallen into a pail.

0.42 by 0.06 by 0.42 m, floor. Petrov: `amos-rope`.

Options: `look` `flat` or `pail`; `color`; `thick` in metres; `n` turns; `thread` color of one strand.

### ladder

![ladder](things/ladder.jpg)

A single ladder that leans: half-round rails of split ash, turned rungs let through them, a band of iron at each end. The lowest rungs shine from hands and feet.

0.44 by 2.5 by 0.75 m, floor. Petrov: `practice-ladder`. Mbatha: `ash-ladder`. Salazar: `long-ladder`. Dekker, Iyer.

Options: `look` `ash`, `aluminium`, `roof` (grey, with two hooks), `orchard` (narrow at its top) or `steps` (stands by itself); `pose` `leaning`, `upright` or `lying`, along its longer side; `polished` how many rungs shine; `years` out of doors, 0 to 10; `jar` true wires a jar to the topmost rung; `color`.

### climbing-harness

![climbing-harness](things/climbing-harness.jpg)

A climbing harness on a nail: padded belt, two leg loops, gear loops, a buckle, a dated tag, and a small sock that dries on it.

0.36 by 0.52 by 0.13 m, wall, lower edge at 1.05 m. Petrov: `harness`.

Options: `color`; `sock` false; `sockColor`; `text` on the tag.

### plumb-line

![plumb-line](things/plumb-line.jpg)

A long line with a plumb bob that hangs absolutely still, marks beside it on the wall. Give it the height of its stairwell with `h`.

0.05 by 1.75 by 0.055 m, wall, lower edge at 0.12 m. Adeniran: `plumb-line`.

Options: `text` a list of marks; `line` its color; `ground` the color of the wall behind the marks.

### on-nail

![on-nail](things/on-nail.jpg)

One thing on one nail: a whistle on a bootlace, a ticket punch on a chain, scissors, a key on a block of wood, an iron crank, a napkin with its peg, a net of numbered oranges.

0.07 by 0.26 by 0.06 m, wall, lower edge at 1.35 m. Dekker: `brass-whistle`. Nwachukwu: `ticket-punch`, `toilet-key`. Tesfaye: `kitchen-scissors`. Haddad: `iron-crank`, `sleep-napkin`, `numbered-oranges`.

Options: `what` `whistle`, `punch`, `scissors`, `key`, `crank`, `napkin` or `oranges`; `color`; `text`; `outline` true draws its shape behind it; `n` oranges.

### card-rack

![card-rack](things/card-rack.jpg)

A rack of steel or wood with a slot for each card. Cards stand in it so that the first line can be read.

0.36 by 0.56 by 0.045 m, wall, lower edge at 1.05 m. Voss: `repair-tags`. Works in any office, at a time clock, for job tickets.

Options: `look` `steel` or `wood`; `columns`; `n` slots in each; `gone` a list of empty ones; `text` one for each card; `colors`; `title`.

### hook-board

![hook-board](things/hook-board.jpg)

A board full of small hooks with numbers over them: keys with fobs, or mugs, and slips of paper where one is out.

0.5 by 0.4 by 0.075 m, wall, lower edge at 1.25 m. Lintel and Sill: `mug-board`. Nguyen: `key-weights`.

Options: `holds` `keys` or `mugs`; `full` 0 to 1; `gone` a list of empty hooks; `slips` true; `text` the numbers; `old` true. With mugs 13,000 triangles.

### notice-board

![notice-board](things/notice-board.jpg)

A board that really holds things, each fixed in its own way and a little askew.

0.8 by 0.6 by 0.04 m, wall, lower edge at 1.15 m. Gutterfold: `packet-wall`, `job-board`. Nguyen: `shift-board`.

Options: `look` `cork`, `felt` or `steel`; `holds` a list of `kind:text`, the kinds being `card`, `note`, `letter`, `photo`, `drawing`, `ticket`, `packet`, `key`, `ribbon`, `postcard` (what follows `photo`, `postcard` or `drawing` is the name of a picture, `photo:landscape`, `drawing:cat`, never a caption); `magnets` colors; `frame`; `band` true crosses it with ribbon.

### pigeonholes

![pigeonholes](things/pigeonholes.jpg)

A sorting frame with letters in its holes and a strip of card under each, or a small one of folded card.

0.92 by 0.64 by 0.26 m, wall, lower edge at 0.95 m. Whitaker: `sorting-frame` with `columns: 8, rows: 6`. Gutterfold: `letter-rack`.

Options: `look` `wood` or `card`; `columns`; `rows`; `text` the strips; `full` 0 to 1.

### barometer

![barometer](things/barometer.jpg)

A round barometer in turned oak, or a banjo with a thermometer in its neck.

0.2 by 0.2 by 0.05 m, wall, lower edge at 1.5 m. For halls and stairs.

Options: `look` `round` or `banjo`; `points` in millibars; `text` the five words on the dial.

### certificates

![certificates](things/certificates.jpg)

Framed certificates with a seal, one of them never quite straight.

1 by 0.46 by 0.022 m, wall, lower edge at 1.35 m. For halls and stairs.

Options: `text` a list, line breaks inside; `n`; `rows`; `colors` of the frames; `askew` degrees.

### blind-mirror

![blind-mirror](things/blind-mirror.jpg)

An old mirror whose silver goes blind from the edge inward.

0.52 by 0.78 by 0.04 m, wall, lower edge at 1.15 m. For halls and stairs.

Options: `look` `arch` or `square`; `blind` 0 to 1; `color` of the frame.

### line-plan

![line-plan](things/line-plan.jpg)

The plan of a bus line, as it hangs over the windows of a bus. One stop is yours.

1.1 by 0.16 by 0.012 m, wall, lower edge at 1.6 m. For halls and stairs.

Options: `text` the number of the line, then its stops; `here` which one is yours; `closed` which one is crossed out; `color`.

### child-drawings

![child-drawings](things/child-drawings.jpg)

Drawings by children, held with tape that comes loose at a corner.

1.1 by 0.7 by 0.03 m, wall, lower edge at 0.7 m. For halls, kitchens and stairs.

Options: `names` a list out of the drawings that prints know, such as `dinosaur`, `cat`, `sun`, `bus`, `sailboat`; `text`; `tape` its color; `rows`.

### day-block

![day-block](things/day-block.jpg)

A calendar that loses a leaf every day.

0.13 by 0.22 by 0.03 m, wall, lower edge at 1.45 m. For halls and kitchens.

Options: `text` month, day and weekday; `left` 0 to 1 how much of the year is left; `picture`; `color`.

### small-stove

![small-stove](things/small-stove.jpg)

A small iron stove, round as a pot or a box with a fir tree on its side, a rail against sliding kettles, a slate under it. Its pipe goes up to the ceiling.

0.56 by 0.62 by 0.6 m, floor. Tesfaye: `cabin-stove`. Salazar: `ship-stove` with `w: 0.3, h: 0.46, d: 0.3`.

Options: `look` `round` or `box`; `lit` true, with `lumens`; `pipe` its height, or 0 up to the ceiling; `slate` false; `rail` false; `kettle` `black`, `blue` or `none`; `sock` true hangs one on the rail; `color`.

### flask

![flask](things/flask.jpg)

A steel flask for a whole day, dented at its shoulder, the cup screwed on.

0.14 by 0.32 by 0.11 m, table top. Tuala: `big-flask`. Lintel and Sill: `two-lid-flask` with `lids: 2`.

Options: `look` `steel`, `green` or `red`; `lids` 1 or 2; `handle` false; `dot` a color; `text`.

### tin-cups

![tin-cups](things/tin-cups.jpg)

Enamel cups with a blue rim, chipped to the iron, or plain tin ones. They stand in a row or in each other.

0.36 by 0.085 by 0.1 m, table top. Penhallow: `tin-cups`.

Options: `look` `enamel` or `tin`; `n`; `stacked` true; `colors`.

### lunch-tin

![lunch-tin](things/lunch-tin.jpg)

A lunch tin with two clasps. Open, it shows a sandwich in paper, a slice of cake and an apple.

0.22 by 0.075 by 0.14 m, table top. Pannierwell: `lunch-tin`.

Options: `open` true; `text` on the lid; `color`; `storeys` 3 for a round tower of tins in a frame with a handle (`w` 0.26, `h` 0.23, `d` 0.17, open 0.32 by 0.2 by 0.2), and `forks` how many lie beside it in a rubber band.

### bread-peel

![bread-peel](things/bread-peel.jpg)

A long peel for the oven, its edge charred, flour in the grain.

0.34 by 2.3 by 0.4 m, floor. Petrov: `bread-peel`.

Options: `n` 1 or 2; `color`.

### flour-bin

![flour-bin](things/flour-bin.jpg)

A bin of old boards with a sloping lid, a scoop at its side and flour on the floor with two footprints in it.

0.7 by 0.82 by 0.72 m, floor. Petrov: `flour-bin`.

Options: `open` 0 to 1 lifts the lid; `prints` false; `scoop` false.

### crust-drum

![crust-drum](things/crust-drum.jpg)

A round of coiled straw turned over, and the beater that plays it.

0.3 by 0.09 by 0.24 m, table top. Petrov: `crust-drum`.

Options: `color`.

### knife-rack

![knife-rack](things/knife-rack.jpg)

Knives on a bar, in order, one with a thread round its handle.

0.46 by 0.42 by 0.034 m, wall, lower edge at 1.3 m. Gutterfold: `knife-rack` with `n: 14`.

Options: `n`; `handles` colors; `thread` its color.

### pantry-shelves

![pantry-shelves](things/pantry-shelves.jpg)

Shelves that come filled on every board: jars with labels, tins, bottles, sacks, packets, baskets, and a gap where something was used up.

1.1 by 2 by 0.32 m, floor. For every pantry and larder.

Options: `boards` a list from the top down out of `jars`, `tins`, `bottles`, `sacks`, `packets`, `baskets`, `mixed`, `empty`; `sides` false for boards on brackets; `full` 0 to 1; `text` on the edges of the boards; `wood` `white`; `deep`. About 9,000 triangles with five boards.

### tray-shower

![tray-shower](things/tray-shower.jpg)

A cheap shower: a tray, two panels, a bar mixer, a hose, and a curtain on a bent rail, its hem gone brown.

0.85 by 2.05 by 0.85 m, floor. For small washrooms.

Options: `side` `left` or `right` where the wall is; `drawn` 0.15 to 1 how far the curtain is pulled; `cloth`; `panel`; `walls` false where the room is tiled.

### ferry-bench

![ferry-bench](things/ferry-bench.jpg)

A bench off the deck of a ferry: slats on frames of iron, a back that leans, and the life jackets still under it. Seven sit on 3.4 m.

3.4 by 0.88 by 0.6 m, floor. Tesfaye: `ferry-bench`.

Options: `color` of the wood; `frame` of the iron; `text` on the back; `jackets` false for none.

### outline-wall

![outline-wall](things/outline-wall.jpg)

Hooks in a row, and behind each the painted outline of what belongs on it.

1.7 by 0.5 by 0.09 m, wall, lower edge at 1.3 m. Tesfaye: `hook-wall`, and one in the kitchen.

Options: `holds` a list of pan, small-pan, ladle, sieve, lid, spoon, board, string, torch, rope, key, hammer, saw, wrench, cap, flask, umbrella, bag, clarinet, and `gap` for a thing of its own; `gone` names or numbers of those that are out; `color` of the outlines.

### deck-number

![deck-number](things/deck-number.jpg)

A number or a short word painted on a floor through a plate, as on the car deck of a ferry. Whoever comes from its front can read it.

Options: `text`, `color`.

0.6 by 0 by 0.8 m, floor. Tesfaye: storeys counted from the water.

### handprints

![handprints](things/handprints.jpg)

A slab of concrete into which people pressed their hands while it was wet, and the year beside them.

0.86 by 0.01 by 0.36 m, floor. Tesfaye: `handprints`, one at the head of every flight.

Options: `hands` how long each is in metres, from left to right; `text` the year, or an empty text for none; `color` of the concrete.

### boathook-outline

![boathook-outline](things/boathook-outline.jpg)

The painted outline of a boathook on a wall, and the two pegs it hung on. The hook is gone.

2.5 by 0.24 by 0.1 m, wall, lower edge at 1.7 m. Tesfaye: `boathook-outline`.

Options: `color` of the line.

### enlarger

![enlarger](things/enlarger.jpg)

An enlarger with leather bellows, a red filter on a swivel, and a tin of nails that holds the balance.

0.42 by 0.95 by 0.5 m, table top. Tesfaye: `enlarger`.

Options: `raised` 0 to 1; `filter` degrees; `print` a picture or `none`; `color`.

### dark-trays

![dark-trays](things/dark-trays.jpg)

Three trays in a row with bamboo tongs, a picture coming up in the first.

0.9 by 0.06 by 0.3 m, table top. Tesfaye, beside the `enlarger`.

Options: `n`; `colors`; `text` on the tape; `print`.

### tenor-horn

![tenor-horn](things/tenor-horn.jpg)

A silver tenor horn on a stand made from half an oar, bare brass where a hand holds it.

0.42 by 1.05 by 0.42 m, floor. Tesfaye: `tenor-horn`.

Options: `stand` false; `oar` the color of its band; `color`.

### violin-line

![violin-line](things/violin-line.jpg)

Violins on wooden hooks along a line, white ones among varnished ones, one hook empty.

2.7 by 0.86 by 0.24 m, hangs from the ceiling. Rahimi: `violin-line`.

Options: `n`; `gone` a list of empty hooks; `sag`; `colors`. `h` is how far they reach down from the ceiling.

### clamp-rail

![clamp-rail](things/clamp-rail.jpg)

Clamps on a rail in order of size, like a choir.

1.1 by 0.72 by 0.15 m, wall, lower edge at 1.05 m. Rahimi: `clamps`.

Options: `n`; `gone`; `color` of the jaws. Sixty-one of them would cost 20,000 triangles: two rails of 16 look like a choir as well.

### damp-dial

![damp-dial](things/damp-dial.jpg)

A brass dial for the damp in the air, and under it a wet sponge in a soap dish.

0.13 by 0.15 by 0.13 m, table top. Rahimi: `damp-dial`.

Options: `points` in percent; `color` of the dish.

### glue-cup

![glue-cup](things/glue-cup.jpg)

An egg cup with a hen on it in a small milk pan, amber glue and a brush.

0.24 by 0.085 by 0.14 m, table top. Rahimi: `glue-cup`.

Options: `color` of the pan.

### numbered-beam

A white steel beam with the number and the arrow the fitters followed, on both sides. 5 by 0.12 by 0.07 m, ceiling; `y` its lower edge over the floor. Options: `text`, `arrow` left | right | none, `n` how often. Rahimi: `numbered-beams`.

### old-beam

A hewn beam out of an old roof with straps of iron at its ends. 5 by 0.2 by 0.17 m, ceiling; `y` its lower edge over the floor. Options: `holds: 'guitar'` hangs the unfinished guitar from it by a loop of felt, `along` metres from its middle, `turn` degrees; `color`. Rahimi: `door-guitar`.

### step-strip

A strip of paper on the floor with footprints for a walk up an aisle, the rest of the roll at its end. 0.6 by 5.2 m, floor, walked over. Options: `n`, `ink`. Rahimi: `song-desk`.

### salt-ring

A salt cellar on a napkin with a brass curtain ring in the salt. 0.22 m, table top. Options: `ring` false, `color`. Rahimi: `salt-ring`.

### offcut-case

A violin case; open it holds offcuts of dark wood, `open: false` (with `h` 0.14, `d` 0.27) it is shut. 0.8 by 0.4 by 0.4 m, floor. Options: `n`, `color`, `lining`. Rahimi: `door-offcuts`.

### tuned-glasses

Wine glasses in a row, the low ones on the left, each with a line of nail varnish for the water. 0.52 by 0.21 by 0.1 m, table top. Options: `n`, default 6; `color` of the varnish. Rahimi: `tuned-glasses`.

### tuning-fork

A tuning fork on a cord with a block of spruce, beside a door in place of a bell. 0.07 by 0.42 m, wall.

### rover

![rover](things/rover.jpg)

A garden rover somebody built from what there was: six wheels of wheelbarrows, a frame of bed rails, a washing-up bowl and the lamp of a bicycle; the tyre at its front left is newer. 0.7 by 0.98 by 0.94 m, floor. Options: `on` `trestles` or `ground` (then `h` 0.5); `text` its number; `bowl`, `color`. Adler: `rover`.

### inspection-camera

![inspection-camera](things/inspection-camera.jpg)

A lens like a pea on two metres of gray cable, coiled on its hook, with its small screen. 0.24 by 0.52 by 0.1 m, wall. Adler: `inspection-camera`.

### tying-rings

![tying-rings](things/tying-rings.jpg)

Iron rings on iron plates in the wall of an old stable. 4.2 by 0.95 by 0.3 m, wall. Options: `n`, default 5; `names` in chalk over the first ones; `lamp` the number of the ring that holds a lamp by its cable, and `lumens`; `scarf` the number of the one with a scarf, and `wool`. Adler: `tying-rings`.

### ear-tags

![ear-tags](things/ear-tags.jpg)

Ear tags of cows on nails down the frame of a door, each with a number and a word in felt pen. 0.075 by 1.1 m, wall. Options: `tags` from top to bottom. Adler: `ear-tags`.

### yard-sign

![yard-sign](things/yard-sign.jpg)

A long painted board over the way into a yard, on two tarred posts with iron shoes, read from both sides. 5.4 by 4.4 m, floor; one drives through. Options: `text`; `ghost` the word that shows through under the last one; `color`, `ink`, `wood`; `board` its height. Adler: `sign`.

### blanket-door

![blanket-door](things/blanket-door.jpg)

A quilted removal blanket on seven brass rings in place of a door. 0.84 by 1.86 m, hung from above. Options: `drawn` 0 to 1; `y` its lower edge over the floor; `color`, `stitch`. Adler: `blanket-door`.

### chain-hoist

![chain-hoist](things/chain-hoist.jpg)

An iron beam under a roof with a hand chain hoist on it, and from its hook a lamp of dented milk pails. 0.66 by 3.4 by 2.6 m, hung from above. Options: `y` the height of the pails over the floor; `n`, default 3; `lumens`; `color` of the hoist. Adler: `chain-hoist`.

### blind-arch

![blind-arch](things/blind-arch.jpg)

A bricked-up arch for the outside of an old wall: a ring of bricks on edge, younger bricks within, the pins of its gates. 2.8 by 2.6 m, wall. Options: `text` the year on its stone; `color` of the ring; `fill` of the younger bricks.

### ramp-table

![ramp-table](things/ramp-table.jpg)

A table made from the tailboard of a van: oak planks with ribs against slipping and the old paint in the grooves. 4 by 0.75 by 0.95 m, floor. Options: `color`, `paint`. Adler: `ramp-table`.

### firm-boxes

![firm-boxes](things/firm-boxes.jpg)

Boxes of one removal firm in an even stack, with the stripe of the firm and what somebody wrote on them. 1.5 by 1.05 by 0.42 m, floor. Options: `columns`, `rows`, default 3 each; `text` one line for all or a list from the lower left; `color` of the stripe. Adler: `nine-boxes`.

### wrapped

![wrapped](things/wrapped.jpg)

Somebody's furniture packed in gray blankets with yellow webbing and a label on a string, its feet showing. 1.1 by 1.9 by 0.6 m, floor. Any store, hall or removal. Options: `look` `wardrobe`, `chair`, `clock`, `table`, `mirror`, or `blankets` for a stack of folded ones, each with a size to fit; `text` on the label; `color`.

### sack-truck

![sack-truck](things/sack-truck.jpg)

A sack truck of steel tube, leaning as somebody left it. 0.52 by 1.25 by 0.62 m, floor. Options: `with` `boxes`; `color`.

### leaning-boards

![leaning-boards](things/leaning-boards.jpg)

Skirting boards that lean against the wall they are meant for. 0.8 by 2.3 by 0.42 m, floor. Any home that is not finished. Options: `n`; `color` of the primer.

### framed-receipt

![framed-receipt](things/framed-receipt.jpg)

A receipt on pale carbon paper in a narrow frame that will not hang straight. 0.3 by 0.4 m, wall. Any firm or shop. Options: `text` a line for each thing received; `head`, `sign`; `tilt` in degrees; `color` of the paper, `ink`, `frame`. Adler: `receipt`.

### empty-rooms

![empty-rooms](things/empty-rooms.jpg)

Small prints of empty rooms, pinned in rows: a wall, a floor, light from a window, pale squares where pictures hung. 1.7 by 0.6 m, wall. Options: `columns`, `rows`. Adler: `last-looks`.

### box-labels

![box-labels](things/box-labels.jpg)

A wall papered with the labels of other people's boxes. 1.3 by 1.7 m, wall. Options: `text` a list; `n` in a row, `rows`.

### boot-brush

An iron boot brush screwed to the floor, worn on one side, and a line of white paint across the way, as long as the piece is wide; `line: false` leaves the brush alone. 1 by 0.13 by 0.26 m, floor. Mbatha: `shoe-brush`.

### pencil-lane

The way a marble goes over an old floor, drawn in pencil: straight for a third of its length and then no longer, with a stroke for every metre and a date where it stops. 6 by 0.5 m, on the floor; it runs from the left end to the right. Options: `text`, `color`. Mbatha: `pencil-lane`.

### bark-sack

A sack of pine bark, open at the top, with a hollow the size of somebody who has had to sit down. 0.66 by 0.56 by 0.6 m, floor. Options: `text`, `color`. Mbatha: `bark-sack`.

### pod-label, clay-pipe, glass-marble, perfume-tester

A green pod with a luggage label on red string (`text`, one entry a line); a piece of clay drain with a thumb print in its rim; a green marble with a chip (`color`); a square bottle, a third full, that was never for sale (`text`, `color`). All of them on a table top or, with `y`, wherever they lie. Mbatha: `tag-thirty-one`, `piece-of-pipe`, `green-marble`, `last-tester`.

### pod-frame, sweating-crate, pod-jars, vanilla-posts, floor-grate

A slatted frame with dark pods in rows, (1.4 by 0.07 by 1.8 m, floor, `color`; with an `h` of its own it stands on legs, over a bed 0.4); a crate lined with felt, its lid tied down with string and a thermometer in its side (0.62 by 0.34 by 0.44 m, `color`); glass jars with ground stoppers, a month on each and the pods in them darker from left to right (`n` 1 to 12, `w` for all of them together). Crate and jars on a top. And vanilla as it is grown: a trough of bark with a row of posts, two vines on each that climb up, turn over and hang down again (2.5 by 1.95 by 0.52 m, floor, `n` posts, `color` of the trough; 4,600 triangles, half of what a bench of pots costs, for more green). A cast grate over a drain, flat on the floor of a dairy, a yard or a glasshouse (0.3 by 0.3 m, `color`). Mbatha: `pod-bed`, `wool-crate`, `twelve-jars`.

### school-model

![school-model](things/school-model.jpg)

A school in white card: four classrooms round a hall with a skylight, two roofs off, children in coats, and a seam through the middle.

0.74 by 0.17 by 0.5 m, table top. Lintel and Sill: `school-model`.

Options: `n` how many children; `color` of the card.

### gutter-wall

![gutter-wall](things/gutter-wall.jpg)

Gutters of different shapes and metals, each emptying into the next, a watering can beside them.

1.7 by 1.75 by 0.16 m, wall, lower edge at 0.35 m; `w: 3.4, h: 2.3, d: 0.2` on a garden wall. Lintel and Sill: `gutter-wall`.

Options: `n` 2 to 7; `can` false.

### paper-moon

![paper-moon](things/paper-moon.jpg)

A moon of white paper with rolled craters, a crease and a stain of gravy.

1.3 by 1.5 by 1.3 m, hangs from the ceiling. Gutterfold: `paper-moon`.

Options: `n` craters; `color`. About 10,000 triangles.

### paper-kitchen

![paper-kitchen](things/paper-kitchen.jpg)

A kitchen of folded paper on two trestles, with rain of thread behind its window and one drop on the tap.

1.1 by 1.35 by 0.62 m, floor. Gutterfold: `paper-kitchen`.

Options: `color` of the second paper.

### bus-mirror

![bus-mirror](things/bus-mirror.jpg)

The long mirror from inside a bus, a crack in one corner, a sticker on the glass.

0.62 by 0.17 by 0.15 m, wall, lower edge at 1.75 m. Nwachukwu: `bus-mirror`.

Options: `text` on the sticker; `tilt` degrees; `color`.

### porthole

![porthole](things/porthole.jpg)

A porthole in brass with eight nuts, that swings on its hinge.

0.36 by 0.36 by 0.07 m, wall, lower edge at 1.35 m. Penhallow: `porthole`.

Options: `open` 0 to 1; `picture` what lies behind it, such as `seascape` or `mountains`.

### toy-cows

![toy-cows](things/toy-cows.jpg)

Wooden cows, sawn and painted by hand. One is lying down.

0.42 by 0.09 by 0.12 m, table top. Banerjee: `wooden-cows` with `w: 0.12`. Moreau has a flat one: `wooden-cow`.

Options: `n`; `lying` the number of the one that lies; `colors` of the patches; `fence` true.

### herb-drawer

![herb-drawer](things/herb-drawer.jpg)

The clear drawer out of a refrigerator with leaves in damp newspaper, each bunch with a label.

0.4 by 0.16 by 0.3 m, table top. Tuala: `latin-drawer`.

Options: `text` the labels.

### driver-seat

![driver-seat](things/driver-seat.jpg)

The seat of a bus driver on its swivel foot: checked cloth with a hollow in it, bellows, a lever.

0.66 by 1.2 by 0.72 m, floor. Nwachukwu: `driver-seat`.

Options: `turn` degrees; `color` of the cloth.

## Plain taps, knobs and coats

Gold and black fittings are for a few homes. Most people have what the builder put in. `fittings` says so, in the palette of a home, in that of a room, or on one single piece:

```ts
palette: { ..., fittings: 'china' }                                       // taps and door knobs of the whole home
floor.room('Washroom', [..], { palette: { fittings: 'chrome' } });        // the taps of one room
wash.by('N', at(3), 'pedestal-sink', { fittings: 'old-brass' });          // one basin
```

| `fittings` | Taps | Doors |
| --- | --- | --- |
| `chrome` | one small mixer with a lever, a mark of red and blue on it | chrome lever |
| `old-brass` | two taps on pillars, brass gone dull | knob of the same brass on a rose |
| `china` | two chrome taps with white spokes | white china knob on a brass rose |
| `painted` | two chrome taps | knob painted over with the door, cream |

Four ordinary pieces have a second form:

```ts
wash.by('E', at(3), 'pedestal-sink', { look: 'hung', w: 0.6, d: 0.5 });   // hangs on the wall, its rim at 0.8, nothing below: the knees of somebody who sits go under it
room.by('N', at(1), 'single-bed', { look: 'iron', h: 1.05, color: '#8c8e8d' }); // two hoops of black tube with a brass ball on every post, a thin mattress, a blanket in `color`
room.put('enamel-lamp', [0, 0], 0, { pulley: true, drop: 1.1 });           // hangs over a wheel under the ceiling, with a weight of china at the other end of its cord
kitch.put('toaster', [2, 1], 180, { y: 0.9, label: '#2f8a46' });             // a round sticker on its side, as somebody leaves it who has tested the thing
```

Doors follow the home, not the room. Showers and bathtubs take only the metal; for a cheap shower there is `tray-shower`. Without the word nothing changes.

`coat-hooks` with `narrow: true` is for passages: short hooks, coats flat against the wall, 0.21 m deep instead of 0.32. A rucksack stands out further, 0.27 m.

## Yards, work and glass houses

On a slope these lie as the ground lies, their uprights upright, and get no plate of stone under them. A yard full of them: `test/fixtures/parts/workyard.ts`; a glass house: `warmhouse.ts`.

### hen-house

![hen-house](things/hen-house.jpg)

A small house on four legs for hens: a hatch on a cord, a ladder up to it, nest boxes with a lid outside, straw that comes out everywhere. Wider than 2.4 m it has a run of wire beside it.

1.7 by 1.45 by 1.7 m, floor. Familyhome.

Options: `open` 0 to 1 lifts the hatch; `color`. The hens are a part of the site: `birds`.

### duck-house

![duck-house](things/duck-house.jpg)

A house for ducks: boards, a roof of shingle, a round door edged white, a ramp.

0.9 by 0.85 by 1.1 m, floor. Onestory.

Options: `raft: true` puts it on two barrels for a pond (give it a `y` 5 cm under the water); `text` over its door; `color`.

### concrete-mixer

![concrete-mixer](things/concrete-mixer.jpg)

A mixer that has seen much work: a drum with a ring of teeth, its yoke, a hand wheel, two wheels, old mortar at its mouth.

1.05 by 1.5 by 1.4 m, floor. Chaudhry: `concrete-mixer`.

Options: `cover` a color, puts a tarpaulin over the drum; `tilt` in degrees; `color`.

### milk-tank

![milk-tank](things/milk-tank.jpg)

A round cooling tank of stainless steel, sunk into a deck so that only its rim stands above it, full of water, a wooden step inside.

2.5 by 0.16 by 2.5 m, floor. Adler: `milk-tank`.

Options: `sunk: false` stands it on its feet, `h` 0.9, its lid shut.

### pallets

![pallets](things/pallets.jpg)

Pallets, one on the other, never quite square.

1.2 by 0.72 by 0.8 m, floor. Any yard.

Options: `n`; `on` nothing, bricks, sacks, boxes, slates; `broken: false`.

### crates

![crates](things/crates.jpg)

Boxes as fruit, fish and bottles travel in, side by side or stacked.

1.35 by 0.26 by 0.34 m, floor. Any yard; fish boxes with herbs for mirage.

Options: `look` slatted, solid, fish; `with` nothing, apples, soil, pots, bottles, offcuts, herbs; `n`; `text` on their ends; `years`.

### cable-drum

![cable-drum](things/cable-drum.jpg)

A drum that cable came on: two round cheeks of boards and bolts through it all. Lying down it is a table.

1.1 by 0.72 by 1.1 m, floor. Any yard.

Options: `standing: true`; `cable` 0 to 1 is what is left on it.

### wood-pile

![wood-pile](things/wood-pile.jpg)

Split wood in the open or under eaves, ends to the front, a stack of crossed pieces at either end that keeps it up.

2.4 by 1.25 by 0.36 m, floor. Bgfamily, lakecabin.

Options: `split` logs, billets; `cover: true` a strip of tin; `fallen` how many lie before it.

### heap

![heap](things/heap.jpg)

What is left of fires, tipped behind a wall: grey ash with clinkers, and grass that comes up through its foot.

1.8 by 0.55 by 1.4 m, floor. Any yard.

Options: `kind` ash, sand, gravel, compost, earth.

### rubble-skip

![rubble-skip](things/rubble-skip.jpg)

A skip with sloping ends, dented and scratched, with ears to lift it by.

2.6 by 1.1 by 1.5 m, floor. Any building site.

Options: `with` nothing, offcuts, rubble, cuttings; `full` 0 to 1; `color`.

### scaffold

![scaffold](things/scaffold.jpg)

Steel tube with couplers, decks of boards, rails, and ladders between its levels.

4.4 by 5.1 by 1.35 m, floor. Cardoso: `scaffold`.

Options: `lifts` how many decks; `with: true` a red geranium on the first and a cushion on the second; `ladder: false`.

### hand-pump

![hand-pump](things/hand-pump.jpg)

A pump of cast iron for a well: a fluted column, a long curved handle bright at its end, a spout with a hook.

0.42 by 1.35 by 0.6 m, floor. Any yard.

Options: `trough: true` a stone basin under it; `color`.

### horse-trough

![horse-trough](things/horse-trough.jpg)

A trough hewn from one stone. `with: 'daisies'` plants it; `flower` is their colour, `full: 2` twice as many, `bloom: 1.5` larger heads.

1.5 by 1.05 by 0.62 m, floor. Any yard.

Options: `tap`; `with` water, daisies.

### cold-frame

![cold-frame](things/cold-frame.jpg)

A low box, higher behind, with old windows for a lid.

1.9 by 0.42 by 1.1 m, floor. Vanilla, any kitchen garden.

Options: `of` wood, brick; `open` in degrees props one lid up; `with` lettuce, pots, nothing.

### trial-rails

![trial-rails](things/trial-rails.jpg)

Handrails that lead from nowhere to nowhere, each on two posts, to be tried with cold and wet hands.

11.2 by 0.95 by 0.3 m, floor. Mbatha: `trial-handrails`.

Options: `n` how many, of oak, ash, rope, iron, bronze, larch and split chestnut in turn.

### rain-post

![rain-post](things/rain-post.jpg)

A copper funnel on an oak post, its rim polished on one side by a sleeve, a glass tube with marks below.

0.2 by 1.15 by 0.2 m, floor. A household that measures its weather. The small gauges for a table or a wall top are `rain-gauge`.

Options: `mm` how much stands in it.

### milk-ramp

![milk-ramp](things/milk-ramp.jpg)

A ramp of concrete at a gate, as high as the floor of a van: rings in its edge, round marks.

2.4 by 1.4 by 1.3 m, floor. Mbatha: `milk-ramp`.

Options: `churns` how many still stand on it.

### van-shutters

![van-shutters](things/van-shutters.jpg)

The side of an old van on runners: two leaves of slatted sheet with half a word on each.

4.2 by 2.6 by 0.12 m, wall. Adler: `van-shutters`.

Options: `open` 0 to 1; `text`, with `|` where the leaves meet; `color`.

### lorry

![lorry](things/lorry.jpg)

A lorry of ordinary people and no make: round lamps, a cab with a divided windscreen, dust to the sills. Or a small bus.

2.35 by 3.05 by 6.2 m, floor. Adler (removal), Whitaker: `library-lorry`, cutestarter (bus).

Options: `body` removal (yellow, a nose over the cab, a roller door), library (green, its side door open on shelves of books and two steps; `open: false`), bus (one body from nose to tail, folding doors, `route` over the windscreen, a green line); `text` on both sides; `color`, `trim`, `band`, `plate`, `used` 0 to 1. The library wants `w` 2.5, `d` 7.2, `h` 3.1, the bus `d` 6, `h` 2.7.

### staging

![staging](things/staging.jpg)

The bench of a glass house: slats on legs with pots on it, and below it, in the dark, pots in one another.

2.4 by 1.05 by 0.72 m, floor. Vanilla, familyhome.

Options: `load` mixed, seedlings, orchids, cacti, empty; `tiers` 3 makes steps of it; `metal: true`; `top` its height; `below: false`. Give `h` 1.2 for orchids.

### hung-pots

![hung-pots](things/hung-pots.jpg)

Slatted baskets and pots on wires from a rail, some lower than others, with roots that come through.

2.2 by 0.85 by 0.42 m, ceiling. Vanilla.

Options: `with` orchids, ferns, geraniums; `n`. Under glass give it a `y` that brings the rail to the bars.

### heating-pipes

![heating-pipes](things/heating-pipes.jpg)

Cast iron pipes on chairs, sockets where they meet, a brass valve, rust below each joint.

3.6 by 0.5 by 0.2 m, floor. Vanilla.

Options: `rows` 1 to 4; `color`.

### glasshouse-stove

![glasshouse-stove](things/glasshouse-stove.jpg)

An upright boiler of cast iron with two doors, a dish of water on top and a flue.

0.62 by 2.2 by 0.72 m, floor. Vanilla, lakecabin.

Options: `h` up to the end of its flue; `lit: true` shows embers behind the bars; `color`.

### pot-pyramid

![pot-pyramid](things/pot-pyramid.jpg)

Clay pots stacked in a pyramid, strawberries hanging over every rim.

0.62 by 0.95 by 0.62 m, floor. Familyhome.

Options: `rings` 2 to 4; `with` strawberries, herbs; `umbrella` true or a color puts a doll's umbrella on top (`h` 1.2).

Older pieces that can do more now: **car** takes `rack` `empty`, `cases` or `boat` on its roof (best on the estate car, `variant: 1`). **washing-line** takes `scarf`, `glove` and `violin` in `washing`, `pulley: true` runs it over two wheels, and a list of `colors` is used in turn. **vanilla-vine** may be as long as a ridge (`w` 18).

## Things of the first new homes

They came with eight homes, household by household. In brackets stand the usual size, where the thing goes and what it is in its life. `color`, `w`, `h` and `d` work as everywhere, and `text` where it is named.

### A small cottage

![A small cottage](things/of-cardoso.jpg)

- **ridge-tent** (1.25 by 1.15 by 1.7 m, floor; `green-tent`): a tent for two put up indoors, glowing from a lamp inside. Its opening looks to the front. `open` 0 to 1, `lit` false, `lumens`, `bag` the color of the sleeping bag, `ropes` a list of `[x, y, z]` from its middle where cords are tied.
- **type-drawer** (1.1 by 0.6 by 0.045 m, wall, lower edge at 1.12 m; `type-drawer`): a printer's case with small treasures in its compartments; `full` 0 to 1.
- **tester** (0.3 by 0.22 by 0.26 m, floor; `yellow-tester`): a tester for wiring: dial, knob, two leads; `text`.
- **coin-jars** (0.72 by 0.13 by 0.1 m, table top; `six-jars`): jam jars with labels and coins; `text` the labels, `fill` how full each is, 0 to 1.
- **trestle-bench** (1.5 by 0.75 by 0.75 m, floor; `dormer-desk`): a beech top with knife cuts on two trestles; `cut` how many.
- **labelled-bins** (2.2 by 1.08 by 0.66 m, floor; `four-bins`): bins with a large label on each lid; `text` one label each, `colors`.
- **chalk-arrow** (0.5 by 0.36 by 0.08 m, wall, lower edge at 0.3 m; `joint-wall`): an arrow in chalk on a garden wall, over a mossy joint with a snail in it; `text` under it.
- **step-books** (2.5 by 1.88 by 0.1 m, wall, lower edge at 0.75 m; `stair-library`): one book on each tread of a flight that climbs to the left, held by laths; `n`, `rise`, `going` as the stair has them, `colors`. It hangs on the wall beside the flight, its lower edge on the lowest tread with a book.
- **room-curtain** (2.4 by 2.1 by 0.16 m, floor): parts a room on a wire; `drawn` 0 to 1, from its left.
- **snail-box** (0.33 by 0.14 by 0.2 m, floor; `snail-office`): moss and a colleague behind clear film; `text` on its lid.

### A retired crane driver, a man who draws every visitor, a child with a radio

![A retired crane driver, a man who draws every visitor, a child with a radio](things/of-penhallow.jpg)

- **wheelchair** (0.66 by 0.95 by 0.98 m, floor): one that is ridden all day: light tubes, big wheels that lean in a little, a low back, a net behind it. It looks to its front. `color` of the tubes.
- **cab-seat** (1 by 1.02 by 0.72 m, floor; `cab-seat`): the seat out of a crane's cab on a base of planks, a walking stick in a stand on either hand.
- **quay-glasses** (0.24 by 0.22 by 0.34 m, wall, lower edge at 1.1 m; `quay-window`): binoculars on a jointed bracket of brass, screwed to the frame of a window at the eyes of somebody who sits.
- **two-radios** (0.2 by 0.26 by 0.11 m, table top; `two-radios`): two radios in leather cases on their charger; `text` a letter for each.
- **string-cups** (1.6 by 1.75 by 0.2 m, floor; `hanging-cups`): full cups on strings, to learn how a load is stopped. `n` 3. They hang from a beam: `y` is the lowest cup, `y` and `h` together the beam.
- **egg-timer** (0.2 by 0.2 by 0.11 m, wall, lower edge at 1 m; `egg-timer`): colored sand in a brass frame on a small shelf; `run` 0 to 1, how much has run.
- **pencil-jars** (1.4 by 0.2 by 0.09 m, table top; `pencil-jars`): jars of pencils from hard to soft, each with its grade; `n`, `text` the grades, `gap` `[from, to]` leaves room in the row, in metres from its left end.
- **weekly-pile** (0.34 by 1.32 by 0.44 m, floor; `petra-pile`): a pile of drawing boards as high as a child, one for every week, straight against a brass rule.
- **war-board** (2 by 0.75 by 0.86 m, floor; `war-board`): a door on trestles with a coast painted on it and two fleets of wooden pegs; `text` on the slip. Knees go under it.
- **threshold-shelf** (1.1 by 0.34 by 0.17 m, wall, lower edge at 1.1 m; `threshold-shelf`, `tin-cups`): an oak threshold hollowed by boots, now a shelf, enamel cups stacked where it is lowest; `n` 12, `cups` their color.
- **rope-end** (0.17 by 0.036 by 0.04 m, table top; `rope-end`): a hand's length of steel rope, bound with copper wire.
- **oilskin-parcel** (0.27 by 0.36 by 0.05 m, wall, lower edge at 1.2 m; `oilskin-parcel`): flat, yellow, tied with a cord that has a cork on it; `text`.
- **level-shower** (1.5 by 2.1 by 1.1 m, floor): a shower without an edge: a drain in the floor, a seat that folds up, rails, a hand shower one reaches sitting. `screen` right | left | none. The checks take it for a shower.
- **low-basin** (0.45 by 0.66 by 0.34 m, wall, from the floor up): a basin so low that a small child reaches it, now full of brushes.
- **named-mugs** (0.38 by 0.1 by 0.11 m, table top; `evangelist-mugs`): mugs in a row; `text` the names, one mug for each.
- **filed-portrait** (0.3 by 0.38 by 0.022 m, wall, lower edge at 1 m; `first-portrait`): one face in pencil in a black frame; `text` the number of its file, `variant` 0 to 11 another face.
- **stowage-plan** (0.2 by 0.28 by 0.006 m, floor; `stowage-plan`): how a dishwasher is loaded by somebody who loaded ships, taped to its door: give it the place of the door and its `y`; `text`.

### A house of referees and goalkeepers

![A house of referees and goalkeepers](things/of-dekker.jpg)

- **peg-line** (2.6 by 1.25 by 0.46 m, from the ceiling; `number-line`, `glove-string`): a line from the ceiling with what is drying on it. `kind` jerseys | gloves | nothing, `n`, `text` the numbers on them, `trim`, `big` which one is much larger than the others. `h` is how far down the lowest hem comes.
- **number-bench** (1.8 by 1.72 by 0.4 m, floor; `boot-bench`, `brass-whistle`, `stud-spoon`): a slatted bench out of a changing room, a brass number and a hook to each place; `n` 8, `frame` the color of its iron, `whistle: true` and `spoon: true` hang those on their hooks.
- **deckchair** (0.6 by 0.88 by 1.05 m, floor; `two-deckchairs`): a beech frame and a sling that keeps the shape of who sat in it; `stripe` the second color.
- **pencil-row** (0.1 by 0.012 by 0.2 m, table top; `pencil-row`): pencils on green felt, parallel, all of one length; `n` 4.
- **apple-rows** (0.8 by 0.08 by 0.5 m, table top; `apple-bed`): apples in rows on newspaper, none touching the next. `w` and `d` as large as the bed or shelf they lie on.

### A station in a lake

![A station in a lake](things/of-chaudhry.jpg)

- **microscope** (0.2 by 0.38 by 0.26 m, table top; `microscope`): heavy, black, with brass wheels; `mitten` the color of the knitted cap over its eyepiece, false for none.
- **mud-cores** (1.2 by 1.5 by 0.24 m, floor; `core-rack`): tubes of striped mud, the lake's own diary, with flags at some stripes; `n`, `text` what the flags say from the top down.
- **weather-hut** (0.44 by 0.44 by 0.42 m, table top): a white slatted hut for thermometers, its door open. What stands in it goes on the same point: the Companion Core of the station does.
- **life-jackets** (0.5 by 1.35 by 0.19 m, wall, lower edge at 0.35 m; `life-jackets`): one below the other, each smaller than the one above; `n` 3.
- **bell-post** (0.5 by 2.1 by 0.28 m, floor; `jetty-bell`): a bronze bell on an arm at a post, with its rope; `sock` a color ties a sock over the clapper.
- **dog-lead** (0.16 by 0.62 by 0.05 m, wall, lower edge at 1 m; `red-lead`): leather, a brass hook, a loop for a hand, on a nail.
- **white-disc** (0.27 by 0.72 by 0.08 m, wall, lower edge at 1.05 m; `white-disc`): a disc on a knotted line, for seeing how deep one can see.
- **fire-guard** (1.5 by 0.62 by 0.4 m, floor): iron mesh around a fire, as high as a child. As wide as the hearth and 0.4 deep.
- **reading-wardrobe** (1.9 by 2.15 by 1.2 m, floor; `reading-wardrobe`): three oak doors, open, seven flowered duvets inside, a stool, a lamp, a microphone on a breadboard. The wood is 0.56 m deep, the rest is the way the doors swing. `text` is his page; `color`.
- **lab-fridge** (0.95 by 1.9 by 0.7 m, floor; `two-door-fridge`): steel with two glass doors, samples of a lake on the left behind a brass padlock, supper on the right. `text` what is written over them.
- **spoon-cupboard** (0.7 by 0.9 by 0.95 m, floor; `spoon-cupboard`): the end of a kitchen's worktop with a drawer and two low doors, open, one with a round hole for a handle; thirty wooden spoons, some out on the floor. The wood is 0.6 m deep: put it where a run ends. `n`, `color`, `top`.
- **soup-spoon** (0.32 by 0.025 by 0.07 m, table top; `soup-spoon`): a notch at every centimetre, bitten at one end.
- **crate-cot** (1.25 by 0.6 by 0.7 m, floor; `crate-cot`): a low cot of old sample crates; `text` is stencilled on its front, `blanket` its color.
- **block-crate** (0.62 by 0.24 by 0.42 m, floor; `block-crate`): beech blocks sawn from a jetty post in an open crate, a few already out.
- **hooded-towel** (0.42 by 0.72 by 0.12 m, wall, lower edge at 0.6 m): a baby's towel with a hood and two ears on a brass hook; `color`.
- **winter-graph** (1.5 by 0.62 by 0.03 m, wall, lower edge at 1.3 m): sixty-five winters as dots in the colors of five hands, and the line that goes down through them; `text` title, first and last year.
- **gauge-staff** (0.36 by 1.95 by 0.3 m, floor; `gauge-staff`): a white enamelled gauge with black figures that goes down through a brass grating; `from` the metre its lowest figure stands for.
- **rail-net** (2 by 0.9 by 0.03 m, floor, outdoors): netting laced to a rail; `w` as long as the rail, `mesh`, `color`.
- **swan** (0.56 by 0.95 by 1.25 m, outdoors; `pose` `swims`, `looks` or `sleeps`, asleep `h` 0.55): on a lake `y` is 0.07 m under its surface. It may lie beyond the lot: the lake has no lot lines.
- **reed-nest** (1.1 by 0.3 by 1.1 m, floor, outdoors): a ring of dry reeds as big as a tractor tyre, on a bank or in the bow of a boat.

### A botanist, her glass room and a banner

![A botanist, her glass room and a banner](things/of-tuala.jpg)

- **jar-bench** (3.2 by 1.3 by 0.75 m, floor; `jam-jars`, `nineteen`): jam jars on three steps, a found stalk in each and its number on a strip of plaster; `n` 44. It may stand before a window.
- **turning-table** (1.2 by 1.25 by 1.2 m, floor; `drawing-table`): a round table on a potter's wheel, a stalk in the clamp in its middle and the sheet on which it is drawn; `top` its height, 0.76.
- **copying-press** (0.6 by 1.1 by 0.46 m, floor; `wheel-press`): an iron press on an oak stand, blotting paper with stalks looking out of it.
- **wash-tray** (2 by 0.84 by 0.86 m, floor; `wash-table`): a zinc tray as long as a door on two trestles, water in it and a length of silk.
- **pinned-card** (0.15 by 0.1 by 0.012 m, wall, lower edge at 1.5 m; `loveday-card`): an index card on a pin; `text` in a small upright hand.
- **slip-on-stake** (0.17 by 1.05 by 0.08 m, floor; `elder-stake`): a stake with a slip of paper in a clear bag; `text`.
- **seat-ribbon** (0.4 by 0.34 by 0.28 m, on a seat; `ribbon-chair`): a red ribbon that says that nobody sits here just now. `look` `back` runs from the posts of a chair forward over its seat, `arms` from arm to arm (`w` how far they are apart). Put it on the chair with `y` a little over the seat (0.52); `color`.
- **cleat-rail** (0.9 by 1.5 by 0.09 m, wall, lower edge at 1.05 m; the lines of `banner-frame`): a rail of brass boat cleats with a line made fast on each, led straight up to a ceiling or a rafter. `h` how far up the lines are seen, `n` how many, `wood`.
- **reed-bundle** (0.7 by 1.55 by 0.7 m, floor, or in a tub with `y` and a smaller `w` and `d`): reeds and bulrushes cut for drawing, bound once with string. `n` stalks.

### A works for cargo bikes

![A works for cargo bikes](things/of-pannierwell.jpg)

- **spot-welder** (0.7 by 1.45 by 1.15 m, floor; `cell-welder`): a grey column, two copper arms, a pedal, and a mat with the places where somebody has stood for years.
- **coach-seat** (1.25 by 0.92 by 0.68 m, floor; `coach-seat`): the seat of a landau on two beer crates, one seam open.
- **cobble-drum** (1.35 by 1.4 by 0.8 m, floor; `cobble-drum`): the rear half of a cargo bike in a steel frame, its wheel on a drum of cobblestones.
- **mould-rack** (1.5 by 0.95 by 0.5 m, floor; `hull-moulds`): wooden moulds on edge like loaves, each of them half a hull; `n` 6.
- **drawer-wall** (2.6 by 2.14 by 0.32 m, floor; `drawer-wall`): small drawers, each with a knob and two labels; `columns`, `rows`.
- **chalk-door** (3.2 by 2.9 by 0.05 m, wall, lower edge at 0.05 m; `chalk-door`): a door with every number that ever left through it, crossed out in chalk; `n` how many, `text` the date at its foot.
- **hung-sign** (0.5 by 1.5 by 0.03 m, from the ceiling; `yes-no-sign`): a round enamel sign on two chains; `text` `[front, back]`, `color`, `back` the color of the other side, `turned: true` shows that one. The round is `w` wide.
- **ices-chest** (1.4 by 0.88 by 0.68 m, floor; `ices-chest`): a freezer from a fair, its twelve ices bleached by the sun; `text` on its front.
- **pinned-glove** (0.34 by 0.44 by 0.06 m, wall, lower edge at 1.7 m; `left-glove`): one rubber glove, a left one, pinned to a board like a butterfly.
- **track-mark** (1.4 by 0.006 by 0.6 m, floor): a line of worn paint across a test track and how far it is; `text`, `ground` the color it lies on.
- **sand-crates** (3 by 0.72 by 1.05 m, floor; `sand-crates`): crates with lids in a row, two high at the back; `n` side by side, `first` the first number, `cover` the color of the tarpaulin.
- **carriage-lamp** (0.2 by 0.4 by 0.2 m, table top; `carriage-lamp`): brass, four bevelled panes, a ring to carry it by.
- **ticket-roll** (0.3 by 1.5 by 0.3 m, floor; `name-roll`): tickets torn and stuck together again, on a nail, running down the wall into a basket.
- **charge-post** (0.3 by 1.2 by 0.2 m, floor): a post at which a bicycle charges; `color` of its cap.
- **step-edges** (3 by 1.23 by 2.1 m, floor; `seven-steps`): a painted band along the front of each step of a straight flight; `n` steps, `text` a date for each that has a chip. `w`, `h` and `d` are those of the whole flight, the lowest step at the front.
- **van-table** (3.5 by 0.75 by 0.86 m, floor; `van-table`): a long table whose top was the side of a removal van; `text` half a word along its edge.
- **ring-on-nail** (0.13 by 0.16 by 0.04 m, wall, lower edge at 1.5 m; `red-ring`): a ring of red rubber that has stopped being round in one place.
- **music-stand** (0.6 by 1.4 by 0.5 m, floor; `music-stand`): an iron stand with a sheet of staves and a laptop on it.
- **chalk-outline** (0.4 by 0.07 by 0.3 m, floor; `mug-outline`): the outline of something that fell, with a small numbered card.
- **ghost-hatch** (0.96 by 1.36 by 0.2 m, wall, lower edge at 0.82 m; `name-roll` hangs behind it): the cash window of a ghost train with six colored bulbs, its shutter pushed up as high as a sandwich; `text` two lines, `lit: false`, `sandwich: false`, `color`.

![The cash window of a ghost train, and a river on four sheets](things/of-pannierwell-2.jpg)

- **named-towels** (1.3 by 0.7 by 0.08 m, wall, lower edge at 0.95 m): towels on pegs with a name over each; `text` the names, `colors`, at most one for each 0.2 m of `w`.
- **stone-trough** (0.8 by 1.1 by 0.5 m, floor; its tap needs a wall behind it): a trough of stone on two piers of brick, with a brush and a piece of soap on its rim.
- **hung-mask** (0.2 by 0.32 by 0.13 m, wall, lower edge at 1.3 m): a mask with two filters, hung on a nail by its straps.
- **paper-hand** (0.3 by 0.28 by 0.24 m, table top; holds `companion-core`): a hand of papier-mâché with painted nails on a square of felt. What it is given in `items` at `[0, 0]` stands upright on the felt, under the fingers.

![Five towels with names, a stone trough, a mask, a hand of papier-mâché](things/of-pannierwell-3.jpg)

### Four parents, one ticket machine

![Four parents, one ticket machine](things/of-brennan-hollin.jpg)

- **ticket-machine** (0.62 by 1.58 by 0.6 m, floor; `ticket-machine`): olive steel, a small screen, sixteen keys, a coin slot polished by fingers; `truck: true` straps it to a sack truck, `text` on its screen, `key` the color of the large key.
- **door-camera** (0.09 by 0.15 by 0.15 m, wall, lower edge at 2.1 m; `porch-camera`): a small round camera on a bracket, looking down and forward. In the garden it hangs with a `y`.
- **lever-switch** (0.085 by 0.085 by 0.06 m, wall, lower edge at 1.05 m; `cellar-switch`): black bakelite with a brass lever; `on`.
- **dented-cup** (0.2 by 0.26 by 0.14 m, table top; `travel-trophy`): thin silver with two handles and a dent; `text` engraved, `piece: false` leaves out the bishop that stands in it.
- **bathing-caps** (0.92 by 0.27 by 0.13 m, wall, lower edge at 1.45 m; `cap-row`): caps on a board with pegs; `colors` from left to right, `roses` the number of the one with rubber roses, 0 for none.
- **bagged-disc** (0.16 by 0.14 by 0.16 m, table top; `demo-disc`): a silver disc in a clear bag; `text` in felt pen, `leans: true` leans it at what is behind it.
- **ticket-ceiling** (0.66 by 1.1 by 0.8 m, on a slope; `ticket-ceiling`): bus tickets in rows on the slope of a ceiling: `room.over([x, z], 'ticket-ceiling', { y, h, d, rot })` with `y` where it begins, `h` how high it rises over `d` of floor, its foot at the back; those with a red edge read the same from behind, `free` places of the lowest row still wait, `colors` of the rolls.
- **sugar-bowl** (0.24 by 0.12 by 0.14 m, table top; `sugar-bowl`): white china with its lid on and a pencil on a string from the knob; `open: true` lays the lid beside it and shows the lumps in rows of three, `pencil: false`, `color`, `band`.
- **pin-map** (1.6 by 1.15 by 0.09 m, wall, lower edge at 0.95 m; `wall-map`): a coast on cork, darkened where fingers went along it; `flags`, `black` and `white` how many pins of each kind.

### A parish hall with nine clocks

![A parish hall with nine clocks](things/of-haddad.jpg)

- **two-seater** (1.62 by 1.22 by 4.06 m, floor; `red-car`): a small coupé as they were drawn around 1974, with a crease in the bumper at the back; `text` on its plates, `smile: false` takes the crease out, `color`.
- **tea-urn** (0.44 by 0.6 by 0.48 m, table top; `parish-urn`): dented aluminium with a brass tap; `text` is sprayed round its front.
- **souffle-dish** (0.21 by 0.15 by 0.21 m, table top; `souffle-dish`): white, glued once, with a collar of baking paper.
- **pegged-towel** (0.46 by 0.36 by 0.04 m, hangs where `y` puts its lower edge; `oven-towel`): a checked cloth held by two pegs over what is not to be seen.
- **watch-hook** (0.05 by 0.17 by 0.045 m, wall, lower edge at 1.35 m): a wristwatch on a brass hook.
- **scraped-bricks** (1.05 by 0.07 by 0.01 m, wall, lower edge at 0.35 m; `moved-wall`): red paint on `n` bricks in a row, where a bumper has met them.
- **river-map** (2.1 by 1.5 m, ceiling; `river-map`): a river from the hills to the sea on four taped sheets, pinned under the ceiling, a cross at the weir. The sea is at its left end.

### A house with a tortoise in it

![A house with a tortoise in it](things/of-iyer.jpg)

- **record-wall** (1.7 by 1.9 by 0.35 m, floor; `record-wall`): shelves of birch full of records, and cards that say no letters but times; `cards`.
- **tennis-table** (2.74 by 0.76 by 1.525 m, floor; `green-table`): a table for table tennis that people eat at. The rules take it for a dining table.
- **toast-rack** (0.2 by 0.13 by 0.1 m, table top; `toast-rack`): plated, one bar bent; `slices` 0 to 6.
- **bat-on-nail** (0.19 by 0.38 by 0.036 m, wall, lower edge at 1.35 m; `tennis-bat`): a bat half out of the case somebody sewed from a trouser leg.
- **book-tower** (0.3 by 0.85 by 0.24 m, floor; `dictionary-towers`): dictionaries as high as a hip; `top` saucer | cushion | nothing.
- **lever-pushchair** (0.52 by 1.02 by 0.84 m, floor; `pushchair`): orange canvas on grey tube, three levers with numbers in felt pen. It looks to its front. The everyday one is `pushchair`.
- **portable-typewriter** (0.29 by 0.24 by 0.3 m, table top; `blue-typewriter`): sky blue, a page in it, one key that stays down; `text` line by line.
- **page-line** (0.036 by 0.32 by 2.2 m, wall, lower edge at 1.55 m; `page-line`): a string with pegs and typed pages that dry on it. It runs `d` metres out from a wall; `pages` what they say, or `prints` for photographs in black and white, such as `seascape`.
- **zinc-labels** (1.6 by 0.2 by 0.5 m, floor; `zinc-labels`): labels on wire stakes, a few of them bent; `n` over `w` by `d`, `text` for the first ones.
- **stone-basin** (0.42 by 0.09 by 0.42 m, floor; `stone-basins`): shallow, its edge sloping so that who falls in can walk out.
- **burrow** (1.1 by 0.42 by 1.2 m, floor): the way down to where a tortoise sleeps. Its hole looks to the front.
- **low-umbrella** (2.1 by 1.5 by 1.9 m, floor; `green-umbrella`): pushed into a slope so far that one can only sit under it; its back is behind it.
- **five-sticks** (0.42 by 0.2 by 0.42 m, floor; `fig-tree`): five sticks in a circle in dug earth: somebody laid eggs here. In the garden under the fig tree.
- **run-posters** (0.46 by 0.56 by 0.24 m, floor; `wet-posters`): thirty posters that hung in the rain, stiff and wavy, leaning on a wall, and how the tortoise on them ran into its telephone number; `text` over and under it.
- **comb-and-feather** (0.24 by 0.02 by 0.13 m, table top; `new-comb`): a comb with its label still on, and the feather of a kestrel.
- **pinhole-suns** (0.75 by 0.3 m, ceiling; `pinhole-blind`): three small round suns that three holes in a blind draw on the ceiling; `ground` is the ceiling's color, into which their edges fade; `rise` for a ceiling that slopes, in metres for each metre to the right.

![Posters, a comb and three suns](things/of-iyer-2.jpg)

## Things of a practice of architects

### light-table

![light-table](things/light-table.jpg)

A table with a top of glass that is lit from below: an oak case, a shelf for rolls, two sheets through which the light comes, the mark of a red crayon that slipped once.

2 by 0.9 by 0.95 m, floor. Lintel and Sill: `light-table`.

Options: `sheets` how many drawings lie on it; `mark` color of the crayon, or false; `light` color of the glass; `color` of the wood.

### barre

![barre](things/barre.jpg)

The rail of a dancing school, one high and one low, worn to a shine where hands lay, now with drawings on bulldog clips: a plan, a stair in section, a street front, the edge of a roof.

3.6 by 0.72 by 0.17 m, wall, 0.42 m up. Lintel and Sill: `dance-barre`.

Options: `sheets` how many; `gone` which places are empty; `color` of the ash.

### tree-line

![tree-line](things/tree-line.jpg)

Twenty small trees for a model, hung up on a line by wooden pegs to dry.

4 by 0.24 by 0.14 m, hangs from the ceiling. Lintel and Sill: `tree-line`.

Options: `n` how many; `drop` metres below the ceiling; `sag`; `colors`.

### taximeter

![taximeter](things/taximeter.jpg)

A taximeter in black enamel on a brass foot, three numerals behind its glass, its flag up.

0.2 by 0.32 by 0.15 m, table top. Lintel and Sill: `taximeter`.

Options: `flag` what the flag says; `fare` what the drums say; `color`.

### punch-bowl

![punch-bowl](things/punch-bowl.jpg)

A bowl for punch in cut glass with a ladle over its rim and a label on a thread.

0.36 by 0.27 by 0.36 m, table top. Lintel and Sill: `punch-bowl`.

Options: `text` on the label; `color` of the glass.

### numbered-kettle

![numbered-kettle](things/numbered-kettle.jpg)

A kettle in enamel with a brass tag, because in this house every thing has a number.

0.28 by 0.25 by 0.2 m, table top. Lintel and Sill: `numbered-kettle`.

Options: `text` on the tag; `color`.

### lath-room

![lath-room](things/lath-room.jpg)

A room laid out on the floor at full size: laths for its walls, a gap for the door, the swing of the door and the words of its things in chalk. One steps over it.

6.4 by 0.02 by 3.6 m, floor, nothing to walk around. Lintel and Sill: `lath-classroom`.

Options: `words` a list of [word, x, z] with places as shares of the size; `tall` height of the letters; `chalk` color.

### column-board

![column-board](things/column-board.jpg)

A drawing board on two columns of cast iron with a wheel to tilt it, a rule on its cords, pencil stubs in the groove in order of length.

1.5 by 1.05 by 0.95 m, floor. Lintel and Sill: `gideon-board`.

Options: `tilt` in degrees; `color` of the iron.

### card-corridor

![card-corridor](things/card-corridor.jpg)

What was sawn out of a model in white card: a corridor with ten doors, open at both ends, now a stand for pencils.

0.46 by 0.17 by 0.12 m, table top. Lintel and Sill: `cut-out-corridor`.

Options: `color` of the card.

### brass-semicolon

![brass-semicolon](things/brass-semicolon.jpg)

A paperweight of brass in the shape of a semicolon on a typed page.

0.21 by 0.02 by 0.3 m, table top. Lintel and Sill: `brass-semicolon`.

Options: `text` lines of the page; `page` false for the brass alone.

### hen-drawing

![hen-drawing](things/hen-drawing.jpg)

A drawing in ink in a narrow frame, with its number: the first one ever, a hen house with its ladder and its round hole, or another of the same hand.

0.36 by 0.48 by 0.02 m, wall. Lintel and Sill: `hen-house-drawing`.

Options: `look` hen-house (default), house (the whole house cut open along its stair), plan, stair, front, roof; `text` the number, '' for none; `color` of the frame, `sheet` of the paper.

### pinned-drawings

![pinned-drawings](things/pinned-drawings.jpg)

Drawings pinned to a wall edge to edge, as they hang while something is being thought about: plans, a street front, a yellow sheet of tracing paper, an old blueprint, lines in red where somebody disagreed. No board behind them.

2.4 by 1.2 by 0.01 m, wall. Any office that draws.

Options: `w` and `h`: up to 0.62 m one row, above that two sheets stand over each other here and there.

### gym-card

![gym-card](things/gym-card.jpg)

The card of a member in a black frame, kept long after.

0.24 by 0.19 by 0.02 m, wall. Lintel and Sill: `gym-card`.

Options: `text` up to three lines.

## Life by life

1145 things of 44 lives, as they were on 26 December 2026. Nine lives have their new homes, and their tables say what those homes show; "better now" names a piece that was made after them. The other tables are proposals made from the first words of each description: the designer still chooses color, size and wear, and a different piece where that is better. For 230 things there is no piece that would tell the truth, and they stand in the last row of each table; look through the chapters above and through the household of [DESIGN.md](DESIGN.md) before you draw one. Words after a name are options, `part` is a part of the garden in [PARTS.md](PARTS.md).

What is asked for most and does not exist yet: fountain pens on chains, long shallow trays and drawers full of one thing, a taximeter, an old till, cows that stand in a field.

### adeniran

| Shown by | Things of the life |
| --- | --- |
| `dumbwaiter` | dumbwaiter |
| `tin` shape square | ballot-box |
| `volumes` | minute-books |
| `sign` | floor-plates |
| `line-book` | hymn-book |
| `telephone` | lift-handset |
| sofa, `slipcover-sofa` or `l-sectional` | orange-sofa |
| `companion-core` | companion-core |
| `dining-table`, `farmhouse-table` or `trestle-table` | long-table, banquet-table |
| `bench`, `garden-bench` or `storage-bench` | hall-bench, workbench |
| `open-shelving` or `bookshelf` | parcel-shelf |
| `dining-chair`, `windsor-chair` or `bentwood-chair` | grans-chair |
| `armoire` | seed-wardrobe |
| `flower-pots` or `herb-pots` | lavender-troughs |
| `bell` | landing-bell |
| `shoe-row` | dance-shoes |
| part of the building | lift-door, pit-hatch, store-platform, door-family, leaning-door |
| `plumb-line` | plumb-line |
| **missing** | waltz-marks, cabin-speaker, play-lift, castle-wall, sock-stand, brass-button |

### adler

| Shown by | Things of the life |
| --- | --- |
| `held-crate` | crate-forty-one |
| `volumes` | ledgers |
| `chain-hoist` | chain-hoist |
| `sea-boots` (in green) | waders |
| `tin` | on-call-tin |
| `yard-sign` | sign |
| sofa, `slipcover-sofa` or `l-sectional` | green-sofa |
| `chest` | trunk |
| `framed-receipt`, `empty-rooms` | receipt, last-looks |
| `key-board` | key-wall |
| `companion-core` | companion-core |
| `letter` | gone-away-letter |
| `ramp-table` | ramp-table |
| `dining-chair`, `windsor-chair` or `bentwood-chair` | noams-chair |
| `coffee-for-two` | bens-cup |
| `crate` | cable-crate |
| `firm-boxes` | nine-boxes |
| `blanket-door` | blanket-door |
| `clawfoot-tub` | wrong-tub |
| `horse-trough` | daisy-trough |
| part of the garden | spiral |
| `old-radio` look cab | cab-radio |
| `van-shutters` | van-shutters |
| `milk-tank` | milk-tank |
| `tying-rings`, `ear-tags`, `rover`, `inspection-camera` | the same |

### banerjee

| Shown by | Things of the life |
| --- | --- |
| `game-shelf` | failed-games |
| `tin` | slip-tin |
| `line-book` | rule-book |
| `pole` | pool-net |
| `dining-table`, `farmhouse-table` or `trestle-table` | long-table |
| `bell` | boredom-bell |
| `grand-piano` | piano |
| sofa, `slipcover-sofa` or `l-sectional` | orange-sofa |
| `companion-core` | core |
| `curtains` | crayon-verdicts |
| `pin-board` | rule-board |
| `cooking-pot` | school-ladle |
| `sink-run` | tall-sink |
| `coffee-maker` | coffee-maker |
| `jar` | cereal-row |
| `dining-chair`, `windsor-chair` or `bentwood-chair` | test-chairs |
| `small-box` | box-113 |
| `toy-cows` | wooden-cows |
| **missing** | potato-box, tape-box, guillotine, doormat-place, palm-flag |

### brennan-hollin

As the home `bgfamily` shows them.

| Shown by | Things of the life |
| --- | --- |
| `height-marks` | door-frame |
| `tall-cabinet` | tall-cupboard |
| `companion-core` | companion-core |
| `dining-chair` | red-pencil-chair |
| `chest-of-drawers` | bench-cards |
| `desk-lamp` | tie-lamp |
| `tv-stand` | big-screen |
| `letter` | sealed-envelope |
| `round-mirror` | mouth-mirror |
| `ceramic-bowl` | earplugs |
| `car` | blue-estate |
| part of the building | glass-doors |
| `lever-switch` | cellar-switch |
| `sign` look slate | four-columns |
| `farmhouse-table` | washing-up-table |
| `pin-map` | wall-map |
| `ticket-machine` on its truck | ticket-machine |
| `garden-bench` | hall-bench, orchard-bench |
| `bagged-disc` | demo-disc |
| `bathing-caps` | cap-row |
| `dented-cup` | travel-trophy |
| `pool` with a `cover` | lap-pool |
| `shrub` | hydrangea |
| `door-camera` | porch-camera |
| better now: `ticket-machine` | ticket-machine |

### brennan-merrow

| Shown by | Things of the life |
| --- | --- |
| `tape-line` | yellow-tape |
| `tape-line` (its door) | drawn-door |
| `tape-line` (its desk) over writing-desk | divided-desk |
| `pole` end figures | measuring-staff |
| `line-book` | fault-book, bench-notebook |
| `printed-sheet` | treaty |
| `companion-core` | companion-core |
| `whiteboard` | whiteboard |
| `range-hood` | cooker-hood |
| sofa, `slipcover-sofa` or `l-sectional` | plaster-sofa, drill-sofa |
| `curtains` | red-curtains |
| `table-lamp`, `pendant-lamp` or `enamel-lamp` | low-lamp |
| `laundry-basket` | bunting-basket |
| `workbench` | workbench |
| `bbq-grill` | terrace-grill |
| part of the building | low-door, heating-pipe |
| part of the garden | flat-stone |
| `metronome` | dorothea-metronome |
| `sewing-machine` look old | sewing-machine |
| **missing** | rubber-drums, ribbon-scissors, freezer |

### brennan

| Shown by | Things of the life |
| --- | --- |
| `worn-piano` | grand-piano |
| `volumes` | lesson-books |
| `line-book` | bench-notebook |
| `goal` painted | barn-goal |
| `dining-chair`, `windsor-chair` or `bentwood-chair` | waiting-chairs |
| `writing-desk` or `office-desk` | dorothea-desk |
| `companion-core` | companion-core |
| `key-board` | reopened-keys |
| `dining-table`, `farmhouse-table` or `trestle-table` | chess-table, ten-table |
| `umbrella-stand` | umbrellas |
| `cooking-pot` | jam-pan |
| `projection-screen` | big-screen |
| sofa, `slipcover-sofa` or `l-sectional` | long-sofa |
| `shoe-row` | pool-boots |
| `telescope` | swallow-telescope |
| `lantern` | morse-lamp |
| `bench`, `garden-bench` or `storage-bench` | water-bench |
| part of the building | stone-pool |
| `metronome` | metronome |
| `peg-line` kind gloves | drying-gloves |
| **missing** | knotted-rope, cup-tray, patient, month-labels, slate-pile, car-bay |

### cardoso

As the home `starter18k` shows them.

| Shown by | Things of the life |
| --- | --- |
| `sign` | wet-sign |
| `ridge-tent` | green-tent |
| `toaster` | green-toaster |
| `wall-sheet` | bus-map |
| `companion-core` | companion-core |
| `framed-print` | wedding-photo |
| `on-hooks` | interview-jacket, orange-gear |
| `type-drawer` | type-drawer |
| `snail-box` | snail-office |
| `loveseat` | depot-sofa |
| `folding-table` | folding-table |
| `coin-jars` on a `plain-shelf` | six-jars |
| `ironing-board` | ironing-board |
| `tester` | yellow-tester |
| `step-books` | stair-library |
| `trestle-bench` | dormer-desk |
| `volumes` | refusal-file |
| `chalk-arrow` on the garden wall | joint-wall |
| `labelled-bins` | four-bins |

### chaudhry

As the home `lakecabin` shows them.

| Shown by | Things of the life |
| --- | --- |
| `gauge-staff` | gauge-staff |
| `sign` | wave-sign |
| `vessel` holds stones | stone-bucket |
| `lab-fridge` | two-door-fridge |
| `wingback-armchair` | guard-chair |
| `crate-cot` | crate-cot |
| `reading-wardrobe` | reading-wardrobe |
| `small-box` | voice-cards |
| `telescope` | lake-telescope |
| `rocking-chair` | rocking-chairs |
| part of the building | bow-window |
| `life-jackets` | life-jackets |
| `microscope` | microscope |
| `white-disc` | white-disc |
| `line-book` | ice-book |
| hearth with its `fire-guard` | stone-hearth |
| `dog-lead` | red-lead |
| `spoon-cupboard` | spoon-cupboard |
| `block-crate` | block-crate |
| `mud-cores` | core-rack |
| `companion-core` in a `weather-hut` | companion-core |
| part `boat-house` with its boat | measuring-boat |
| `bell-post` | jetty-bell |
| better now: part `boat` | measuring-boat |
| `soup-spoon` | soup-spoon |

### dekker

As the home `onestory` shows them.

| Shown by | Things of the life |
| --- | --- |
| `fruit-bowl-cards` | booking-bowl |
| `tin` | biscuit-tins |
| `vessel` kind tub | zinc-tub |
| `goal` painted | chalk-goal, painted-goal |
| `companion-core` | companion-core |
| `framed-print` | cup-final-print |
| `record-sleeves` | choir-record |
| `pin-board` | notice-board |
| `chest-of-drawers` | third-drawer |
| `pencil-row` | pencil-row |
| `peg-line` kind gloves | glove-string |
| `farmhouse-table` | form-table |
| `volumes` n 39 | rule-books |
| `number-bench` with whistle and spoon | boot-bench, brass-whistle, stud-spoon |
| `peg-line` | number-line |
| `single-bed` with `apple-rows` | apple-bed |
| `deckchair` | two-deckchairs |
| part `pumpkin` in the garden | pumpkin-bed |
| `pool`, round | round-pool |
| better now: `on-nail` what whistle | brass-whistle |

### gill

| Shown by | Things of the life |
| --- | --- |
| `scoreboard` | scoreboard |
| goal (posts only, no net) | patched-goal |
| `cushion-set` | knee-cushions |
| `garden-bench` | dugout-bench |
| `open-shelving` or `bookshelf` | lamp-shelf |
| `chest-of-drawers` | drivers-cabinet |
| `fridge` | clay-fridge |
| `robe-hook` | pass-hook |
| `cooking-pot` | half-time-pot |
| `companion-core` | companion-core |
| `framed-print` | thumb-portrait |
| `single-bed` or daybed | sisters-bed |
| part of the building | valley-steps |
| `hand-lens` look folding | hand-lens |
| part `floodlight` | four-masts |
| **missing** | point-switches, penalty-spot, line-cart, away-cabana, keeper-gloves, main-switch, long-auger, orange-tray, adding-machine |

### haddad

As the home `epiphany` shows them.

| Shown by | Things of the life |
| --- | --- |
| `two-seater` | red-car |
| `companion-core` | companion-core |
| `wall-clock`, nine of them | nine-clocks |
| `trestle-table` | white-table, clock-bench |
| `windsor-chair` | back-chair |
| `tea-urn` on a `chest` | parish-urn |
| `volumes` | nine-notebooks |
| `scraped-bricks` | moved-wall |
| `letter` | sixth-letter |
| `river-map` | river-map |
| `writing-desk` | pencil-tin |
| `fridge` | fridge-rota |
| `pegged-towel` | oven-towel |
| `souffle-dish` | souffle-dish |
| `rain-post` | rain-gauge |
| `garden-bench` | lime-bench |
| a place that the design names | school-timetables, cork-wall |
| `on-nail` what crank, napkin, oranges | iron-crank, sleep-napkin, numbered-oranges |
| `scaffold` | scaffold |

### halvorsen

| Shown by | Things of the life |
| --- | --- |
| `sticker` | lot-sticker |
| `vessel` color white | lantern-bucket |
| `crate` | beer-crate |
| `printed-sheet` | fourteen-versions |
| `companion-core` | companion-core |
| `crate` or `carton-stack` | removal-crates |
| `dining-chair`, `windsor-chair` or `bentwood-chair` | six-chairs, cane-chairs |
| `dining-table`, `farmhouse-table` or `trestle-table` | picture-table |
| `flower-pots` or `herb-pots` | three-pots |
| `table-lamp`, `pendant-lamp` or `enamel-lamp` | landing-lamp |
| `round-mirror` | cloakroom-mirror |
| `small-box` | cigar-box |
| sofa, `slipcover-sofa` or `l-sectional` | coral-sofa |
| `shoe-row` | lead-boots |
| part of the building | finds-sill |
| `rope-coils` hemp | gallery-ropes |
| part `bollards` | quay-bollard |
| **missing** | boxwood-hammer, monthly-find, pale-square, passenger-tray, diver-helmet, wool-suit |

### hovsepian

| Shown by | Things of the life |
| --- | --- |
| `grindstone` | grindstone |
| `tail-lamp` | red-lamp |
| `on-hooks` wears child | yellow-coat |
| `crate` or `carton-stack` | beer-crate |
| `tool-wall` | tool-wall |
| `trough-planter` | wash-trough |
| `open-shelving` or `bookshelf` | jam-shelves |
| `dining-table`, `farmhouse-table` or `trestle-table` | paper-table, round-table |
| `wood-stool` | lab-stools |
| `wall-clock` or `table-clock` | two-clocks |
| `cooking-pot` | jam-pan |
| `slipcover-sofa` (narrow) | love-seat |
| `companion-core` | companion-core |
| `wall-sheet` | antarctic-map |
| `bag` | kit-bag |
| part of the building | brick-steps |
| part of the garden | cherry-tree |
| `letter-box` | letter-box |
| `ink-set` | ink-pen |
| **missing** | strop, waiting-skates, element-cloth, egg-trays, grid-board, card-drawers, date-cards |

### hwang

| Shown by | Things of the life |
| --- | --- |
| `rope-ladder` | rope-ladder |
| `sign` | pull-twice |
| `telephone` | night-telephone |
| `tin` | ticket-tin |
| `companion-core` | companion-core |
| sofa, `slipcover-sofa` or `l-sectional` | bolted-sofa |
| `printed-sheet` | eight-rules |
| `cooking-pot` | soup-pot |
| `coffee-for-two` | examiners-cup |
| `open-shelving` or `bookshelf` | cup-rail |
| `key-board` | name-hooks |
| `framed-print` | tide-table, otters-statement |
| `bag` | jihos-bag |
| `notebook` | flag-book |
| `dining-chair`, `windsor-chair` or `bentwood-chair` | pilots-chair |
| `dining-table`, `farmhouse-table` or `trestle-table` | sloping-table |
| `bunk-bed` | coster-bunk |
| `headgear` | orange-cap |
| `small-box` | odd-shoes |
| `cushion-set` | striped-cushion |
| part of the building | tide-post |
| `field-glasses` look black | binoculars |
| `hand-lens` | reading-stone |
| **missing** | lost-aeroplane, cork-ship, signal-flags, mast-lamp |

### iyer

As the home `mesamariposa` shows them.

| Shown by | Things of the life |
| --- | --- |
| `tortoise-door` | tortoise-door |
| `small-box` | correction-box |
| `record-sleeves` | scratched-single |
| `companion-core` | companion-core |
| `pinhole-suns` | pinhole-blind |
| a door with `padded: true` | felt-door |
| part of the garden | grey-agave |
| `toast-rack` | toast-rack |
| `lever-pushchair` | pushchair |
| `portable-typewriter` | blue-typewriter |
| `page-line` | page-line |
| `zinc-labels` | zinc-labels |
| `low-umbrella` | green-umbrella |
| `stone-basin` | stone-basins |
| `crate` | sleeping-crate |
| `coat-hooks` over a `storage-bench` | down-coat |
| `run-posters` | wet-posters |
| `tennis-table` | green-table |
| `bat-on-nail` | tennis-bat |
| `trestle-table` | long-table |
| `book-tower` | dictionary-towers |
| `record-wall` | record-wall |
| `record-player` on a `media-credenza` | record-player, deed-folder |
| `comb-and-feather` | new-comb |
| `volumes` | black-books |
| `five-sticks` under a tree | fig-tree |

### jankowski

| Shown by | Things of the life |
| --- | --- |
| `sea-boots` | sea-boots |
| `sign` look slate | hymn-board |
| `tin` shape square | collection-box |
| `ceramic-bowl` | pebble-bowl |
| `bench` | short-pew |
| `small-box` | ribbon-box |
| `headgear` | top-hat |
| `workbench` | engine-bench |
| `dining-table`, `farmhouse-table` or `trestle-table` | pulpit-table |
| `companion-core` | companion-core |
| `typed-page` | harbour-form |
| `telescope` | pier-telescope |
| **missing** | doris, limerick-drawer, mackerel-bags, sand-grating, lamp-board, night-cradles, swing-boat, turnstile, winifred, herb-boat, pager |

### kamau

| Shown by | Things of the life |
| --- | --- |
| `glass-hive` | glass-hive |
| `glass-hive` curtain | felt-curtain |
| `line-book` | log-book |
| `on-hooks` wears lab-coat | good-shirt |
| `hive` | osgood-hives |
| `sign` look slate | landing-board |
| `club-chair` | nook-chair |
| `record-sleeves` in crate | record-crate |
| `dining-table`, `farmhouse-table` or `trestle-table` | screwed-table |
| `cooking-pot` | soup-pot |
| `laundry-basket` | thanks-basket |
| `companion-core` | companion-core |
| `bill` | feed-bill |
| `bell` | sock-bell |
| `headphones` | two-headphones |
| `crib` | hinge-cot |
| `single-bed` or daybed | two-mattresses |
| part of the building | numbered-boards |
| `pushchair` look pram, navy | high-pram |
| **missing** | recorder, wasp-nest, twenty-one-boxes, smoker, foam-booth, plaster-ear, monitor-drawer, sock-line, bee-house |

### kovacs

| Shown by | Things of the life |
| --- | --- |
| `brake-pedal` | brake-pedal |
| `tail-lamp` | red-lamp |
| `sign` look slate | menu-board |
| `line-book` | guest-book, bend-book, test-ledger, float-book |
| `sign` | l-plates |
| `pole` end nothing | loop-pole |
| `key-board` | key-board |
| `reception-desk` | reception-counter |
| `bell` | reception-bell |
| `clipboard` | clipboard |
| `companion-core` | companion-core |
| `upright-piano` | salon-piano |
| sofa, `slipcover-sofa` or `l-sectional` | two-sofas |
| `canopy-bed` | canopy-bed |
| `bench`, `garden-bench` or `storage-bench` | edge-bench |
| `garden-fountain` | fish-fountain |
| `watering-can` | night-can |
| part of the building | gatepost |
| `toast-rack` | toast-racks |
| **missing** | complaints-drawer, wheel-plank, pipe-wrench |

### mbatha

| Shown by | Things of the life |
| --- | --- |
| `vanilla-vine` | vanilla-vine |
| `volumes` n 1 | own-case |
| `vessel` | camera-bucket |
| `jar` | toothpick-jar, twelve-jars |
| `companion-core` | companion-core |
| `dining-chair`, `windsor-chair` or `bentwood-chair` | applicants-chair |
| `jade-plant` | jade-plant |
| `framed-print` | framed-letter |
| `throw-blanket` | wool-blankets |
| `crate` or `carton-stack` | wool-crate |
| `cooking-pot` | egg-pan |
| `table-lamp`, `pendant-lamp` or `enamel-lamp` | red-lamp |
| `platform-bed` | pod-bed |
| `wheelbarrow` | blue-wheelbarrow |
| part of the building | pencil-lane, piece-of-pipe, night-window, trial-handrails, milk-ramp |
| `ladder` jar | ash-ladder |
| `stamps` stand pad | two-stamps |
| **missing** | tag-thirty-one, shoe-brush, green-marble, bark-sack, last-tester |

### moreau

| Shown by | Things of the life |
| --- | --- |
| `pipe-organ` | house-organ |
| `pipe-organ` (its color) | blue-c |
| `pipe-organ` (its bench) | organ-bench |
| `tin` | splinter-tin |
| sofa, `slipcover-sofa` or `l-sectional` | chesterfield |
| `open-shelving` or `bookshelf` | green-shelves |
| `companion-core` | companion-core |
| `bench`, `garden-bench` or `storage-bench` | long-table, voicing-table |
| `standing-card` | vote-card |
| `shoe-row` | boot-wall |
| `office-desk` | bill-desk |
| `framed-print` | camel-photograph |
| `platform-bed` | pipe-bed |
| `curtains` | curtain-pipe |
| `clawfoot-tub` | octave-tub |
| `work-van` | vet-van |
| part of the building | mill-race |
| `toy-cows` n 1 | wooden-cow |
| `rope-coils` hemp, n 2 | calving-ropes |
| **missing** | bellows-lever, brass-knob, answering-cups, two-brooms, box-wall, chapel-c, question-shoe, scull, boat-rack, yard-hose |

### nguyen

| Shown by | Things of the life |
| --- | --- |
| `marble-run` run | marble-run |
| `marble-run` (its end) | collection-plate |
| `marble-run` (its start) | starting-gate |
| `marble-run` (its loop) | bicycle-loop |
| `marble-run` (its first screw) | first-screw |
| `volumes` | reports |
| `printed-sheet` | architects-list |
| `headgear` | bowler-hat |
| `dining-table`, `farmhouse-table` or `trestle-table` | four-drawers |
| `ceramic-bowl` | downhill-corner |
| `companion-core` | companion-core |
| `core-carton` in steel-shelving | numbered-boxes |
| `hottub` | plunge-pool |
| `framed-print` | first-postcard |
| `peg-line` kind gloves | eight-gloves |
| `notice-board` look steel | shift-board |
| `hook-board` holds keys | key-weights |
| **missing** | white-cloud, red-booklet, paper-trams, drawer-seventeen, label-printer, red-bag, under-the-bed |

### nwachukwu

| Shown by | Things of the life |
| --- | --- |
| `bell-cord` | bell-cord |
| `tin` | biscuit-tin |
| `line-book` | ledger |
| `tin` shape square | deed-box |
| `sugar-bowl` | sugar-bowl |
| `plate-stack` | cake-plates |
| `dining-chair`, `windsor-chair` or `bentwood-chair` | two-chairs |
| `tall-cabinet` | television-cupboard |
| `area-rug` | wrestling-rug |
| `companion-core` | companion-core |
| `bench`, `garden-bench` or `storage-bench` | winter-bench |
| `chest` | bedding-chest |
| `lantern` | dormer-lamp, railway-lamp |
| `seedling-tray` | fourteen-stops |
| `crate` | patio-crates |
| `ticket-ceiling` | ticket-ceiling |
| part of the garden | hydrangeas |
| `driver-seat` | driver-seat |
| `bus-mirror` | bus-mirror |
| `coin-tray` | coin-tray |
| `stamps` | three-stamps |
| `on-nail` what key, punch | toilet-key, ticket-punch |

### penhallow

As the home `garden-flat` shows them.

| Shown by | Things of the life |
| --- | --- |
| `portrait-wall` | portrait-hall |
| `line-book` | handbook |
| `companion-core` | core |
| `egg-timer` | egg-timer |
| `threshold-shelf` | threshold-shelf, tin-cups |
| `named-mugs` | evangelist-mugs |
| `quay-glasses` | quay-window |
| `two-radios` | two-radios |
| `rope-end` | rope-end |
| `war-board` | war-board |
| `cab-seat` | cab-seat |
| `oilskin-parcel` | oilskin-parcel |
| `filed-portrait` | first-portrait |
| `coat-hooks` | bag-hooks |
| `stowage-plan` | stowage-plan |
| `string-cups` under a `pergola` | hanging-cups |
| `garden-bench` | quay-bench |
| `trough-planter` | planters |
| `wingback-armchair` | witness-chair |
| `desk-lamp` | signal-lamp |
| `pencil-jars` | pencil-jars |
| `weekly-pile` | petra-pile |
| `chest-of-drawers` | glove-drawer |
| part of the building | porthole |
| better now: `tin-cups` n 12, stacked | tin-cups |
| better now: `string-cups` | hanging-cups |
| better now: `porthole` | porthole |

### petrov

| Shown by | Things of the life |
| --- | --- |
| `bread-hatch` | bread-hatch |
| `sign` look slate | slate |
| `tin` | sandwich-tin |
| `bbq-grill` | bread-oven |
| `jar` | blue-jar |
| `dining-table`, `farmhouse-table` or `trestle-table` | bread-table |
| `desk-lamp` | prompt-lamp |
| sofa, `slipcover-sofa` or `l-sectional` | grey-sofa |
| `bookshelf` | climbing-bookcase |
| `companion-core` | companion-core |
| `small-box` | tape-box |
| `ceramic-bowl` | lemon-bowl |
| `toddler-bed` | low-bed |
| `framed-print` | weathercock-wall |
| `writing-desk` | chimney-desk |
| `folder` | daybook |
| part of the building | gable-stair |
| part of the garden | birch |
| `flour-bin` | flour-bin |
| `brass-scales` | brass-scales |
| `bread-peel` | bread-peel |
| `rope-coils` | rope-wall |
| `rope-heap` | amos-rope |
| `pushchair` look pram, black | black-pram |
| `climbing-harness` | harness |
| `crust-drum` | crust-drum |
| `field-glasses` | field-glasses |
| `ladder` | practice-ladder |
| part `weathercock` | weathercock |

### quintero

| Shown by | Things of the life |
| --- | --- |
| `signal-arm` | signal |
| `tape-line` color white | white-line |
| `line-book` | red-book |
| `tin` | biscuit-tins, last-tin |
| `sign` | window-sign |
| `lever-frame` | lever-frame |
| `notebook` | signal-book |
| `shoe-row`, `headgear` | row-of-boots |
| `bag` | bag |
| `laundry-basket` | hat-basket |
| `wall-clock` | station-clock |
| sofa, `slipcover-sofa` or `l-sectional` | long-sofa |
| `wall-tv` | television |
| `server-cabinet` | relay-rack |
| `companion-core` | core |
| `platform-bed` | the-bed |
| `curtains` | tarpaulin-curtain |
| `headgear` | welding-helmet |
| part of the building | hearth-fender, six-gates, walled-pool |
| part of the garden | cherry-tree |
| `old-radio` | story-radio |
| **missing** | dragon, crayon-ledge, petrol-can, ear-trumpet, fire-blanket |

### rademaker

| Shown by | Things of the life |
| --- | --- |
| `gym-table` | long-table |
| `sign` look slate | rota-slate |
| `wood-stool` | potato-stool |
| `bread-bin` | glove-bin |
| `cooking-pot` | blue-pot |
| `dining-chair`, `windsor-chair` or `bentwood-chair` | folding-chair, bentwood-chairs |
| `shoe-row` on the stair | shoe-steps |
| `small-device` | door-sensor |
| `companion-core` | companion-core |
| `glasses` | reading-glasses |
| `framed-print` | last-timetable, first-name |
| `bag` | sports-bag |
| `crate` | comic-crate |
| `daybed` | camp-bed |
| `task-chair` | swivel-chair |
| **missing** | butter-dish, wooden-spoon, scissors-case, matchbox-tooth, hood-lamp, hand-mirror |

### rahimi

| Shown by | Things of the life |
| --- | --- |
| `door-guitar` | door-guitar |
| `line-book` | middle-names |
| `telephone` | weather-phone |
| `keys` | odd-key |
| `workbench` | work-bench |
| `desk-lamp` | clamp-lamp |
| `table-lamp` | lamps-on-approval |
| `dining-table`, `farmhouse-table` or `trestle-table` | round-table |
| `companion-core` | core |
| `writing-desk` or `office-desk` | song-desk |
| `cooking-pot` | stew-pot |
| `glasses` | tuned-glasses |
| `wood-stool` | playing-stool |
| part of the building | third-step, numbered-beams |
| part of the garden | wisteria |
| `ink-set` | pen, ink-bottle |
| `clamp-rail` | clamps |
| `damp-dial` | damp-dial |
| `glue-cup` | glue-cup |
| `salt-ring` | salt-ring |
| `offcut-case` | door-offcuts |
| `violin-line` | violin-line |

### salazar

| Shown by | Things of the life |
| --- | --- |
| `crack-gauge` | crack-gauge |
| `sign` look board | inn-sign |
| `sign` look brass | nuthatch-plate |
| `framed-print` | postcard |
| `bookshelf` | curved-shelf |
| `dining-table`, `farmhouse-table` or `trestle-table` | galley-table |
| `coffee-for-two` | cork-cups |
| `wood-stool` | reading-stool |
| `lantern` | wind-lantern |
| `companion-core` | companion-core |
| `work-van` | green-van |
| part of the building | living-limb |
| `small-stove` | ship-stove |
| `rope-coils` | rope-rack |
| `ladder` | long-ladder |
| **missing** | pencil-wall, letter-r, colour-sticks, gold-book, paint-branch, painted-bark, hand-saw, rope-bed, rain-rose, half-barrel, stone-socket |

### steyn

| Shown by | Things of the life |
| --- | --- |
| `rope-bucket` | bucket |
| `tin` | biscuit-tin, peach-tin |
| `galley-trolley` | steel-table |
| `tin` on open-shelving | tin-shelf |
| `crate` | slipper-crate, fish-box |
| `companion-core` | companion-core |
| `dining-table`, `farmhouse-table` or `trestle-table` | low-table, ship-table |
| `paper-piles` | leaflet-towers |
| `letter` | sale-letter |
| `bicycle` | black-bicycle |
| `single-bed` | rail-bed |
| `poster` | window-poster |
| `vegetable-bed` | roof-leeks |
| part of the building | window-sill |
| **missing** | oven-glove, banner, stapler, larder-rhymes, loudhailer, cardboard-moon, knot-board, tub-plank, tarred-string |

### tehrani

| Shown by | Things of the life |
| --- | --- |
| `pad-frames` | thursday-frames |
| `pad-frames` mark cat | trying-pad |
| `on-hooks` wears oilskin | yellow-cape |
| `printed-sheet` | single-sheets |
| `dining-table`, `farmhouse-table` or `trestle-table` | lettering-table |
| `jar` | unfetched-pens, beetroot-jars |
| `companion-core` | companion-core |
| `folder` | birthday-folder |
| `writing-desk` or `office-desk` | bay-desk |
| `curtains` | felt-curtain |
| `small-box` | tape-boxes |
| `platform-bed` | drawer-bed |
| `leaner-mirror` | hall-mirror |
| `bicycle` | hanging-bicycle |
| `old-radio` look tape | tape-recorder |
| **missing** | thursday-pen, door-bolt, paper-wall, pencil-wall, blotter-drawer, shop-awning, stolen-sundial, repair-tray, type-case, black-tie |

### tesfaye

| Shown by | Things of the life |
| --- | --- |
| `telegraph` | telegraph |
| `volumes` n 63 | logbooks |
| `sign` | tariff-board |
| `on-hooks` wears uniform | band-jacket |
| `tin` | leader-tin |
| `dining-table`, `farmhouse-table` or `trestle-table` | kitchen-table |
| `writing-desk` | copy-desk |
| `companion-core` | core |
| `framed-print` | elephant-picture |
| `side-table` | call-table |
| `shoe-row` | call-shoes |
| `keys` | wheelhouse-key |
| `upright-piano` | piano |
| `telescope` | telescope |
| `crate` | fish-boxes |
| `photo-prints` | waiting-prints |
| `wall-sheet` | far-bank-map |
| `on-nail` what scissors, outline | kitchen-scissors |
| `small-stove` | cabin-stove |
| `enlarger` with `dark-trays` | enlarger |
| `tenor-horn` | tenor-horn |
| `washing-line` washing scarf | scarf-line |
| part `boat` | rowing-boat |
| `concrete-mixer` | concrete-mixer |
| `ferry-bench` | ferry-bench |
| `outline-wall` | hook-wall |
| `boathook-outline` | boathook-outline |
| `handprints` | handprints |

### tuala

As the home `flowerycottage` shows them.

| Shown by | Things of the life |
| --- | --- |
| `banner-frame` | banner-frame |
| `tin` | needle-cushion |
| `printed-sheet` | empty-sheet |
| `chest-of-drawers` | hair-silk, card-cabinet |
| `companion-core` | core |
| `throw-blanket` | hole-blanket |
| `closed-book` | flora |
| `pinned-card` | loveday-card |
| `turning-table` | drawing-table |
| `jar-bench` | jam-jars, nineteen |
| `plate-stack` | green-saucers |
| `tin` on a `plain-shelf` | collecting-tin |
| `bottle` | big-flask |
| `garden-bench` | porch-bench |
| `dining-chair` | ribbon-chair |
| `plain-shelf` | white-shelf |
| `bedside-cabinet` | stain-cupboard |
| `fridge` | latin-drawer |
| `wash-tray` | wash-table |
| `copying-press` | wheel-press |
| `slip-on-stake` | elder-stake |
| part `jetty` with its boat | jetty, blue-boat |
| a place in the garden | lettuce-bed |
| better now: `flask` | big-flask |
| better now: `pin-cushion` look loaf | needle-cushion |
| better now: `herb-drawer` | latin-drawer |
| better now: part `boat` | blue-boat |

### valdivia

| Shown by | Things of the life |
| --- | --- |
| `hoist` | hoist-hook |
| `bell` | signal-bell |
| `printed-sheet` | heist-plan |
| `workbench` | long-bench |
| `companion-core` | companion-core |
| `framed-print` | tall-man, two-frames |
| `platen-press` | iron-press |
| `record-player` | swing-player |
| `poster` | more-poster |
| `dining-chair`, `windsor-chair` or `bentwood-chair` | chair-hooks |
| `clawfoot-tub` | screen-bath |
| `drying-rack` | print-racks |
| **missing** | door-block, packet-drawer, gently-frame, wood-letters, cross-radiator, pan-rim, chain-bed, crown-proofs, five-squeegees |

### voss

| Shown by | Things of the life |
| --- | --- |
| `frame-on-pegs` | green-frame |
| `volumes` n 1 | precedents-box |
| `vessel` color white | leak-bucket |
| `cargo-bike` | delivery-bike |
| `crate` | battery-crates |
| `bicycle` | yard-bike |
| `waste-bins` | five-bins |
| `tea-towel` | door-towels |
| `shoe-row` | running-shoes |
| `framed-print` | framed-letter |
| `floor-files` | six-tabs |
| sofa, `slipcover-sofa` or `l-sectional` | jury-sofa |
| `companion-core` | core |
| `timer` | hen-timer |
| `headphones` | general-headset |
| `wall-sheet` | siege-map |
| part of the building | supper-tiles |
| `card-rack` | repair-tags |
| **missing** | old-till, first-tag, wheel-stand, spray-tent, yard-bolt, yard-lamp, court-trousers, mustard-jumper, spoke-chimes |

### watanabe

| Shown by | Things of the life |
| --- | --- |
| `galley-trolley` | galley-trolley |
| `pole` end figures | staff |
| `sign` look slate | slate-board |
| `on-hooks` wears overall | overalls |
| `volumes` | arrival-diaries |
| `framed-print` | old-plan |
| `notepad` | boarding-passes |
| `key-board` | key-board |
| `reception-desk` | front-desk |
| `bag` | small-bag |
| `companion-core` | core |
| `drawing-spread` | first-drawing |
| `dining-chair`, `windsor-chair` or `bentwood-chair` | bar-chairs |
| `jar` | luggage-tags, pickle-crock |
| `record-player` | record-player |
| `flat-file` | plan-chest |
| part of the building | fish-doors, drive-window |
| part of the garden | peg-ten, willow |
| **missing** | brass-pins, level, speaking-tube, spoon-drawer, bill-lid, red-valves, water-wheel |

### whitaker

| Shown by | Things of the life |
| --- | --- |
| `pillar-box` | pillar-box |
| `on-hooks` wears child | small-oilskin |
| `vessel` | five-buckets |
| `closed-book` | honeymoon-book |
| `crate` | hen-library |
| `tablet` | posted-list |
| `dining-table`, `farmhouse-table` or `trestle-table` | mending-table |
| `wall-sheet` | stop-map |
| `small-box` | found-box |
| `bag` | post-bag |
| `toaster` | toaster |
| `dresser` | top-drawer |
| `companion-core` | core |
| `club-chair` | armchair |
| `writing-desk` or `office-desk` | issue-desk |
| `flower-pots` or `herb-pots` | strawberry-pots |
| `shoe-row` | bath-boot |
| `teddy-bear` | spectacled-bear |
| `lantern` | reading-lamp |
| part of the garden | water-lilies |
| `date-stamp` | date-stamp |
| `slot-gauge` | slot-gauge |
| `pushchair` look pram, navy | pram |
| `pigeonholes` columns 8, rows 6 | sorting-frame |
| `old-radio` look tape | nap-machine |
| `lorry` | library-lorry |

### curatory

| Shown by | Things of the life |
| --- | --- |
| `stuffed-pike` | pike |
| `sign` | honest-arrow |
| `tin` | offcuts-tin, cake-tin |
| `receipts` | bill-copy |
| `dining-chair` | three-hour-chair |
| `small-box` | birthday-cards, white-gloves |
| `dining-chair`, `windsor-chair` or `bentwood-chair` | guard-chair |
| `jar` | found-jar, plum-jam |
| `companion-core` | companion-core |
| `floor-gear` | sock-microphone |
| `chest-of-drawers` | telephone-drawers |
| `dining-table`, `farmhouse-table` or `trestle-table` | glass-table |
| `plinth` | cat-plinth |
| `work-van` | cable-van |
| `weather-hut` | weather-house |
| **missing** | the-comb, clay-owl, six-hundred-holes, culprit-notes, cable-suitcase, oak-floor, adjective-case |

### gutterfold

| Shown by | Things of the life |
| --- | --- |
| `locked-box` | first-box |
| `telephone` (without its column) | no-telephone |
| `line-book` | struck-ledger |
| `tin` (without the padlock) | counted-biscuits |
| `crate` or `carton-stack` | downhill-crate |
| `dining-table`, `farmhouse-table` or `trestle-table` | cutting-table |
| `writing-desk` or `office-desk` | tamsins-desk |
| `printed-sheet` | eleven-whites |
| `wall-sheet` | folded-map |
| `club-chair` | pink-chairs |
| `companion-core` | core |
| `open-shelving` or `bookshelf` | offcut-shelves |
| `chest` | ribbon-chest |
| `platen-press` | street-press |
| `notice-board` look steel | job-board |
| `knife-rack` n 14 | knife-rack |
| `notice-board` holds packets | packet-wall |
| `paper-moon` | paper-moon |
| `paper-kitchen` | paper-kitchen |
| `pigeonholes` look card | letter-rack |
| **missing** | iron-truth, gerald, yes-seat, larger-box, ticket-swans, sunday-letters, carrot-list, yard-track, half-landing |

### hartnoll-joinery

| Shown by | Things of the life |
| --- | --- |
| `year-stair` | apprentice-stair |
| `year-stair` (no drawer yet) | drawer-step |
| `line-book` | breakfast-book |
| `on-hooks` wears robe | sequin-dress |
| `round-dining-table` | sample-table |
| `open-shelving` or `bookshelf` | test-pieces |
| `pinup-wall` | card-wall |
| `chess-set` | chess-boards |
| `companion-core` | company-core |
| `leaning-print` | leaning-pictures |
| `workbench` | hibbert-bench |
| `office-desk` | estimators-desk |
| `closed-book` | day-book |
| `desk-cup` | first-pencils |
| `lockers` | hibbert-locker |
| `timber-stack` | black-trunk |
| part of the building | pipe-finds, glass-lantern, sawpit-seat |
| `stamps` n 1 | not-yet-stamp |
| **missing** | broom-rack, square-case, big-router, thirteenth-window, curved-rack, coin-saucer, bow-brochures, wooden-spoon, karaoke-trolley, red-sash |

### lintel-and-sill

| Shown by | Things of the life |
| --- | --- |
| `house-model` | house-model |
| `house-model` (on its step) | blue-scarf-figure |
| `line-book` | number-register |
| `sign` look brass | brass-plate |
| `hen-drawing` | hen-house-drawing |
| `companion-core` | companion-core |
| `light-table` | light-table |
| `shoe-rack` | boot-rack |
| `ceramic-bowl` | dog-bowl |
| `barre` | dance-barre |
| `leaning-sash` | outside-handle-window |
| `hook-board` holds mugs, slips | mug-board |
| `school-model` | school-model |
| `plumb-bob` | plumb-bob |
| `flat-file` in green | drawing-chests |
| `gutter-wall` | gutter-wall |
| `flask` lids 2 | two-lid-flask |
| `punch-bowl` | punch-bowl |
| `numbered-kettle` | numbered-kettle |
| `taximeter` | taximeter |
| `card-corridor` | cut-out-corridor |
| `column-board` | gideon-board |
| `folder` in red | red-folder |
| `brass-semicolon` | brass-semicolon |
| `gym-card` | gym-card |
| `tree-line` | tree-line |
| `lath-room` | lath-classroom |
| `flat-file` (its third drawer) | tissue-drawer |

### loamfield

| Shown by | Things of the life |
| --- | --- |
| `earth-cube` | earth-cube |
| `line-book` | worm-book |
| `vessel` | glove-bucket |
| `tin` | gate-cake |
| `flower-pots` | third-flowerpot |
| `dining-table`, `farmhouse-table` or `trestle-table` | pergola-table |
| `tall-cabinet` | nine-soils |
| `companion-core` | core |
| `wall-sheet` | field-map |
| `open-shelving` | survivors |
| `laundry-basket` | eggs-and-complaints |
| `printed-sheet` | seating-plan |
| `rain-post` | rain-gauge |
| **missing** | rain-jug, third-fern, mud-library, boot-trough, voice-shelf, odd-shoe, half-tractor, court-roller, earth-oven, shared-kettle, label-printer, wet-question, verb-cards, damp-ledge, seven-posts, nameless-screws, short-spade |

### pannierwell

As the home `garage-lab` shows them.

| Shown by | Things of the life |
| --- | --- |
| `bell` | clever-bell |
| `companion-core` in a `paper-hand` | companion-core |
| `spot-welder` | cell-welder |
| `coach-seat` | coach-seat |
| `carriage-lamp` | carriage-lamp |
| `ices-chest` | ices-chest |
| `cobble-drum` | cobble-drum |
| `pinned-glove` | left-glove |
| `music-stand` | music-stand |
| `ticket-roll`, and the `ghost-hatch` before it | name-roll |
| `chalk-outline` | mug-outline |
| `step-edges` (the steps are the building) | seven-steps |
| `conference-table` | clean-bench |
| `hung-sign` | yes-no-sign |
| `chalk-door` | chalk-door |
| `ring-on-nail` | red-ring |
| `vessel` kind tub | salt-bath |
| `mould-rack` | hull-moulds |
| `tin` lid off | screw-tin |
| `drawer-wall` | drawer-wall |
| `van-table` | van-table |
| `on-hooks` | thursday-tie |
| `volumes` | stamped-files |
| `lunch-tin` with `storeys: 3` | lunch-tin |
| `cargo-bike` | test-bike |
| `sand-crates` | sand-crates |

### posy-and-pail

| Shown by | Things of the life |
| --- | --- |
| `left-bouquets` | zinc-pail |
| `line-book` | for-whom-book, face-ledger |
| `vessel` | first-bucket |
| `sign` look slate | missing-slate |
| `bench`, `garden-bench` or `storage-bench` | silent-bench |
| `vase` | jam-jars |
| `flower-buckets` | rolling-buckets, disputed-bucket |
| `sink-run` | stone-sink |
| `companion-core` | companion-core |
| `card-rows` | name-drawer |
| `small-box` | handkerchief-box |
| `curtains` | wedding-curtain |
| `club-chair` | shell-chairs |
| `wall-clock` or `table-clock` | five-clocks |
| `ribbon-rack` | rainbow-rack |
| `work-van` | white-van |
| part of the building | ships-beam, squeaking-step |
| `ink-set` | railway-pen |
| **missing** | white-cards, plywood-moon, envelope-line, trial-garland, sympathy-reel, short-awning |

### reelwick

| Shown by | Things of the life |
| --- | --- |
| `telephone` | red-telephone |
| `sign` | friday-sign |
| `tin` | trailer-tins |
| `on-hooks` | buttoned-coat |
| `volumes` | crime-novels |
| `ceramic-bowl` | hotel-keys |
| `wall-sheet` | dog-map |
| `flat-file` | stub-drawers |
| `paper-bag` | popcorn-bags |
| `dining-table`, `farmhouse-table` or `trestle-table` | marble-table, round-table |
| `task-board` | rota-board |
| `cinema-seats` | last-row |
| `film-projector` | loft-projector |
| `companion-core` | company-core |
| `framed-print` | beer-mat |
| `wall-screen` | nineteen-lights |
| `dining-chair` | half-chair |
| `key-board` | key-hooks |
| `work-van` | projector-van |
| part of the building | white-wall |
| `vacuum` | vacuum-cleaner |
| **missing** | stopwatch, splicing-bench, ticket-window, ticket-kiosk |
