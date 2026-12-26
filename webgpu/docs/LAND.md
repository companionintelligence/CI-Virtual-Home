# Homes on land that is not level

For the people and agents who design homes. `lot.land` gives a lot its ground. Without it a lot is level, and nothing on this page applies.
The fields are in [`land.ts`](../src/scene/landscape/land.ts), a short list of them is in `reference/HOUSE-SPEC.md` under "Land (slopes)".
Every JSON example below is planned by `test/landDoc.test.ts`, which fails when one of them has a problem. Lengths are metres, `x` runs east,
`z` south, `y` up. Heights count from level 0, the same as the storeys.

## How to think about it

1. **Say what nature left, not what you want.** `heights` are 6 to 8 places at the corners, sides and middle of the lot. The ground runs smoothly
   between them. Draw the fall first, with nothing on it, and look at it.
2. **Choose how the home meets the fall.** This is the idea of the home, so decide before you draw rooms:
   - it digs in, with a storey below that opens to the low side (`walkout`), or with a garage at the street and the home above (`uphill`)
   - it lies along the contour, one room deep, with terraces before it (`longhouse`, `farmhouse`)
   - it steps with the hill by half storeys (`splitlevel`)
   - it stands over the ground on posts and leaves it alone (`lakecabin`)
   - it sits on top (`knoll`), or its street climbs past it (`climbstreet`)
3. **Make level only what people need level**: before each door, where they sit, where the car stands. Those are `pads`. Leave the rest to the hill.
4. **Join the level places** with steps, paths and a drive. If a stair does not fit, the pads are too far apart in height or too close in plan.
5. **Turn the view.** Put the large windows, the terrace and `country.opens` on the side where the land falls.

## Numbers that look right

| What | Good | Limit |
| --- | --- | --- |
| Fall over a lot 30 to 40 m deep | 2 to 5 m | about 8 m, then nearly all of it needs walls or posts |
| Ground before a door | 0.12 to 0.15 m under the floor | 2.4 m, with the flight of steps that comes by itself |
| Depth of level ground before a front door | 3 m | 1.5 m |
| Storey dug into the hill, floor to floor | 3.2 to 3.4 m | 3.0 m |
| Garden wall | 0.6 to 1.6 m | 2.2 m. Rather two of 1.5 m with a planted strip of 1.5 m between them |
| Slope of a lawn or a bank (`soft`) | 2 to 3 m out for each metre of height | 1.5 m, below that build a wall |
| Steps in a garden | 1.8 m of length for each metre of rise, 1.3 to 1.6 m wide | 0.3 m for each step |
| Path | up to 1 in 12 | 1 in 8, steeper it turns into steps |
| Drive | 1 in 10 | 1 in 6 is steep, 1 in 5.4 is a problem of the home |
| Level place for a car | 5.4 m before the garage | |
| Half storey | 1.6 m, a flight with a `run` of about 2.1 m | |
| Rail | comes by itself on a wall from about 0.9 m, and runs on until the drop is 0.4 m | |
| Street that climbs | 0.03 to 0.08 | 0.12 |
| `uneven` | 0.1 for a lawn, 0.2 to 0.3 for a meadow or a forest | 0.4 |
| `country.drop` | leave it out, or 10 to 60 for hills and valleys | |

## The options, each with an example

**A gentle slope.** Heights, and one pad under the home that eases into the hill. `soft` is how far it eases.

```json
{ "land": { "heights": [[-15, 18, 0.2], [15, 18, 0], [-15, 0, -0.3], [15, 0, -0.5], [-15, -18, -2], [15, -18, -2.3]], "uneven": 0.1,
    "pads": [{ "rect": { "x": -7, "z": -6, "w": 14, "d": 14 }, "y": -0.13, "soft": 4 }] } }
```

**A terrace with its wall, and steps down to it.** `wall` holds the edge of a pad, on whichever sides it needs one. It stands 0.3 m outside the
pad. Kinds: `dry-stone`, `ashlar`, `brick`, `concrete`, `render`, `timber`, `gabion`, `corten`. Also `color`, `cap`, `over` (a parapet), `rail` (true, a style, or `{ "style": "metal", "color": "#b5432e" }`).
A later pad lies over an earlier one, so list the one nearest to the home last. `steps` find their own heights.

```json
{ "land": { "heights": [[-15, 18, 0], [15, 18, 0], [-15, 0, -0.2], [15, 0, -0.3], [-15, -18, -3.2], [15, -18, -3.4]], "uneven": 0.1,
    "pads": [{ "rect": { "x": -9, "z": -14, "w": 18, "d": 4.6 }, "y": -1.6, "wall": { "kind": "dry-stone" } },
             { "rect": { "x": -9, "z": -9, "w": 18, "d": 17 }, "y": -0.13, "wall": { "kind": "dry-stone" } }] },
  "site": [{ "type": "steps", "from": [3, -8.4], "to": [3, -12], "w": 1.4, "style": "stone" }] }
```

**A drive.** It gets a bed with soft changes of grade, and level ground for the car. The ground beside it leans back the further the higher it is.
Where the end of the drive lies in a pad with a wall, that wall stays and holds the hill: draw the pad 1 m wider than the drive on both sides.

```json
{ "land": { "heights": [[-15, 18, -1.4], [15, 18, -1.5], [-15, 0, -0.2], [15, 0, -0.3], [-15, -18, 0.4], [15, -18, 0.3]], "uneven": 0.1,
    "pads": [{ "rect": { "x": -7, "z": -6, "w": 14, "d": 13 }, "y": -0.13, "soft": 3 }] },
  "site": [{ "type": "driveway", "at": [9, 10], "w": 3.2, "d": 16, "surface": "gravel" }] }
```

**A pool at the edge.** `spill` lets the water run over one side, down a tiled wall into a channel. The terrace below should be 1 to 2.5 m lower.

```json
{ "land": { "heights": [[-15, 18, 0], [15, 18, 0], [-15, 0, -0.2], [15, 0, -0.3], [-15, -18, -3.2], [15, -18, -3.4]], "uneven": 0.1,
    "pads": [{ "rect": { "x": -9, "z": -10.6, "w": 18, "d": 18.6 }, "y": -0.13, "wall": { "kind": "dry-stone" } }] },
  "site": [{ "type": "pool", "at": [0, -8.8], "w": 9, "d": 3.4, "shape": "rect", "depth": 1.4, "spill": "N" }] }
```

**A street that climbs.** `climb` is metres up for each metre east (or south, where the street runs that way). `street.y` is its height at the middle
of the lot. Give the ground at the front of the lot the same fall.

```json
{ "land": { "heights": [[-15, 18, -1.1], [15, 18, 0.4], [-15, 0, -0.5], [15, 0, 0.1], [-15, -18, -0.4], [15, -18, 0.2]], "uneven": 0.05,
    "pads": [{ "rect": { "x": -7, "z": -6, "w": 14, "d": 14 }, "y": -0.13, "soft": 3 }], "street": { "y": -0.35, "climb": 0.05 } } }
```

**What lies around.** `country.kind`: `plain`, `rolling`, `valley`, `mountains`, `canyon`, `bluff`, `lakeside`, `cityhill`. `opens` is the bearing of the
view: 0 north, 90 east, 180 south, 270 west. The rest has good values of its own: `drop`, `rise`, `water`, `woods`, `fields`, `rock`, `snow`, `settled`, `seed`.
Toward `opens` nobody has built beside the lot, and the lot closes with a low fence one sees over. Do not put a hedge or a high fence of your own there.

| Kind | What one sees from the terrace | What changes it most |
| --- | --- | --- |
| `plain` | Fields to the horizon, with rows of trees and farms | `fields`, `settled` |
| `rolling` | Soft hills under a net of hedges, copses, one farm behind the next | `rise`, `woods`, `fields` |
| `valley` | The other side across a river: meadows below, woods in the gullies and on the steep parts | `drop`, `rise`, `water` |
| `mountains` | A few great massifs behind wooded foothills, bare rock where it is steep, snow that lies by height and by side | `rise`, `snow`, `rock` |
| `canyon` | Table mountains with upright walls of bedded rock, rubble at their feet, dry land with shrubs before them | `rise` (the height of the walls), `drop`, `rock` |
| `bluff` | Open sea or low land under a broken edge | `drop`, `water` |
| `lakeside` | A lake between wooded shores, higher hills behind them | `drop`, `woods`, `snow` |
| `cityhill` | Streets and houses that climb over a town, lit after dark | `drop`, `settled` |

Fields and hedges follow the shape of the land: long along a slope, short across it. Where `snow` is given trees end 180 m under it. Another `seed` gives
another land with the same values, so try three or four before you change numbers.

```json
{ "land": { "heights": [[-15, 18, 0.2], [15, 18, 0], [-15, 0, -0.3], [15, 0, -0.5], [-15, -18, -2], [15, -18, -2.3]], "uneven": 0.15,
    "pads": [{ "rect": { "x": -7, "z": -6, "w": 14, "d": 14 }, "y": -0.13, "soft": 4 }], "country": { "kind": "valley", "opens": 0, "seed": 7 } } }
```

**Small hills and planted banks.** `mounds` rise from the ground, or sink with `h` below 0. `rocks` on a `bed` lets stones crop out along the slope.

```json
{ "land": { "heights": [[-15, 18, 0], [15, 18, 0], [-15, 0, -0.2], [15, 0, -0.3], [-15, -18, -3], [15, -18, -3.2]], "uneven": 0.2,
    "mounds": [{ "at": [-10, 12], "r": 4, "h": 0.6 }], "pads": [{ "rect": { "x": -7, "z": -6, "w": 14, "d": 14 }, "y": -0.13, "soft": 3 }] },
  "site": [{ "type": "bed", "poly": [[-6, -11], [6, -11], [7, -15], [-7, -15]], "smooth": true, "plants": "mediterranean", "rocks": true }] }
```

**In the storeys** (see the models for whole files):
- A storey below the hill is a level with a negative `y`. It digs its own hole. Put its openings only where the ground falls away.
- `"stands": "posts"` on a level leaves the ground under it open, with dry soil that follows the slope. From about 1.5 m on one can look through.
- Half storeys: list the living floor first, then the upper one with `"split": true`, then the lower one. Opened views show the halves apart.
- `deck` with a `y` stands on posts. A jetty is a deck over the shore: its near end on dry ground, its floor 0.3 to 0.4 m over the water.
- `"stands": "piles"` carries a storey on driven steel tubes in the water, and `"posts": "piles"` on a `deck` its walks. They are dark where they are wet.

**In the lake itself.** With `"water": "lake"` in `country`, `lot.water: { "y": -1.3, "sides": ["S"] }` says how high that lake lies. Where the ground of the lot lies lower and the water gets there from its shore, it stands in the lake: fences, plants and
stones keep out of it. Behind a bank from one side of the lot to the other the land stays dry, however low it lies. In `country`, `"calm": true` lets a lake lie without wind and `"shore": "grass"` takes the stones away from its edge.

## Eight models

They are in `test/fixtures/slopes/`. Copy the nearest one. To see one: `node scripts/look.mjs test/fixtures/slopes/walkout.ts`.

| Model | Lot | What to learn, and the picture that shows it |
| --- | --- | --- |
| `walkout` | falls 4 m from the street | A low house with one storey from the street. From the garden: two storeys, the lower one all glass under a deck on posts, a lawn between dry walls, the valley over a low rail fence |
| `uphill` | rises 5 m | A garage in brick at the end of the drive, walls that step up on both sides, the living room over it behind its terrace, and two flights of brick steps to the front door |
| `longhouse` | falls 6 m | Seen from the orchard: a wall with water running down it, over that the pool terrace, over that a long low house with a tiled roof and a vine on its pergola |
| `lakecabin` | falls 8 m to a lake | From the water: a gabled cabin on braced posts, a stepped path winding down through birches, and a jetty at the end of it |
| `farmhouse` | falls 6 m | From the lane: a stone house on a terrace held by a dry wall, cherry trees on the one below, hills and snow mountains across from the door |
| `climbstreet` | falls across, 1 in 9 | A brick town house whose stone base grows taller down the street, with a stoop on the high side and a cellar in the hill |
| `splitlevel` | falls 2 m across | From the street: the front door at its own height, the garage half a storey down behind a short wall, bedrooms half a storey up |
| `knoll` | a hill 3 m high | A glass pavilion against the sky on a plinth of concrete, and a stepped path that winds up to it through the meadow |

## Common mistakes, and how the checks name them

`node scripts/check-rooms.mjs draft.ts` and `node scripts/check-gaps.mjs draft.ts` take a home file, a `.ts` that exports one, or the id of a home: that is its design where it has one.

| What it says | What happened | What to do |
| --- | --- | --- |
| `the window ... lies 0.8 m under ground` | An opening faces the hill | Move it to the low side, or lower the ground there with a pad |
| `the door ... ends 1.2 m up in the air` | Nothing is under the door | A pad 0.13 m under its floor, a deck, or a bridge |
| `earth in a room` | The hill comes through the floor | The storey needs a lower `y`, or a pad under the home is missing |
| `gap under a wall` | The ground lies lower than the wall reaches | Raise the pad, or let the level stand on `posts` |
| `in the air`, `buried` | A thing has a `y` that does not go with the ground | Leave `y` out, unless it stands on a deck or a terrace |
| `out of reach: room Kitchen` | A sofa, a stair or a rail closes the only way in, or a door is missing | Keep 0.9 m clear before every door and at the head and the foot of every stair |
| `steps 3 from ... climbs 2.0 m in 1.8 m and needs 3.3`, or `climb only 0.20 m in 3.0 m` | The stair is too short, or has hardly any height to climb | Give it the length it names or a terrace half way, or use a `path` |
| `path 4 is too steep at ...` | No room for the steps it needs | Draw it slantwise across the slope |
| `the drive climbs 1 in 4.8` | It is too short for its rise | Make it longer, or put the garage at the height of the street |

What no check sees, so look for it in pictures:
- **A pad with a small `soft` beside a wall of the home** makes the lawn stand up like a wave. Use 2 to 3 m for each metre of height, or a wall.
- **A terrace with a wall that shall run out into the garden at one side**: lay a narrow pad across that edge at its height, with `soft` and `graded: true`. No wall is drawn there, and no check minds the strip.
- **Pads that overlap by a few centimetres** leave slivers of wall. Let them overlap clearly, or keep 0.3 m between them for the wall.
- **A house on a slope shows its back.** Walk around it: the lane behind it needs a path and plants, the wall under it a material.
- **A path straight down the slope** is one long ladder of steps. Two or three bends look better and are easier to walk.
- **Everything on one level.** If all pads have the same `y`, the lot did not need a slope.

## Before you hand it in

1. `check-rooms` and `check-gaps` list nothing for the home. (The model `splitlevel` has one known gap: a centimetre behind the top step of its garage stair.)
2. You have looked at it from the street, from the lowest corner of the garden, from the best window, from above, and opened at every storey:
   `node scripts/look.mjs draft.ts --from="x,z,1.6g>x,z,1g"` (with a `g` the height is over the ground, without one over the zero of the plan).
3. You have walked from the street to the front door, and from the back door to the lowest terrace.
4. You know what it costs: 3 to 25 percent more triangles than on level ground, most of them for large walled pads and long stairs, and 8 to 21 percent more time to plan.

## How the country is made

For whoever changes it. To design a home nobody needs this part. The files lie in `src/scene/landscape/`; in brackets the values that decide how it looks.

| Step | Where | What it does |
| --- | --- | --- |
| Shape | `country.ts` (`ALPS`, `TREE_LINE`), `rivers.ts`, `mesas.ts` (`PLACES`, `SHARES`, `LOBES`, `SKIRT`) | A height for every place. Rivers wear the land down (kernel `src/wasm/rivers.as.ts`), then a site is chosen in it. High ranges and table mountains stand far enough out to leave the lot alone |
| People and woods | `settlements.ts`, `woods.ts`, `plots.ts` (`PARTINGS`, `GROWTH`) | Farms, lanes, fields that are drawn along the slope, trees up to 600 m and those on a crest behind. Worked out when somebody asks for them, which a plan does not |
| Houses far off | `farHouses.ts` (`CHIMNEYS`, `SHADED`), `farFacade.ts` (`WINDOWS`, `SHUTTERED`, `TILES`), `townFace.ts` with `farTown` in `landNodes.ts` (`FAR_TOWN`) | Boxes with drawn fronts: whole windows and storeys on each wall. Past the last of them a town is a picture that stands up, as far woods do |
| Mesh | `farLand.ts`, `lotMesh.ts` | Rings of a grid, thinned out where it is even or hidden. Table mountains have walls of their own |
| Light and lie | `landLie.ts` | A picture with one place for each corner of the grid: slope, wood and hollow once, the shade of hills and trees anew when the sun has moved |
| Surface | `countryLooks.ts` (every color, share and metre of it by name: `BARE`, `RUBBLE`, `SNOW`, `CROPS`, `SOWN`, `BORDERS`, `WOODED`, `GROVES`, `YARDS`, `ROADS` and more), painted by `countryNodes.ts`; `rockNodes.ts` (`ROCKS`, `RELIEF`, `STAINED`), `landNodes.ts` (`WOODS`, `WOODS_BRIGHT`) | Grass, crops, hedges, shrubs, rubble, rock, snow and far woods, laid over each other |
| Pictures | `landPictures.ts`, `rockFace.ts`, `standFace.ts` (`HABITS`) | Up to eight layers, painted when the home is built: grass, two kinds of stands of trees, swells of noise, where there is rock its color and its relief, and for a town its form and its color |

What is easy to break:
- **The material of the earth reads 16 pictures, and no browser has to offer more.** A new one has to be a further layer of `LandPictures` or `LandLie`.
- **Noise in space is dear**: it was most of the cost of a wide view. In a country `view.noise` looks it up in a picture. Only the ground close by keeps the
  real one, because the blades of the lawn share it.
- **No line where a smooth noise passes a value.** Such lines are closed curves, and rock looks as if someone had scribbled on it.
- **Whatever changes the relief within 110 m of a lot, the rivers or the choice of the site changes the plans of homes.** Change what lies beyond.
- **Past 1200 m the land is drawn nearer than it is.** Its true place is in the attribute `real`, and the haze takes the true distance from `userData.far` of
  the material. `clone()` loses that: hand the `userData` on, as `Pit.ts` does.
- A kernel and its plain twin give the same numbers, bit for bit. After a change `node scripts/build-wasm.mjs`, then `test/wasm.test.ts`.
- `test/country.test.ts` holds the limits: triangles, the steepest place beside a lot, the highest and the lowest places of each kind.
- In an opened view, what lies on the ground beside a home in a hill is a piece of its own that goes with its earth (`OpenHome.ts`, `looseThings.ts`). So does snow on the ground, marked `PART.ground`.
