# What lives in the scenes

A home should look as if somebody had just left the room: the kettle still steams, the curtain stirs, the clock goes. This page says what moves when nobody acts, how a new home gets it, what it costs and where the ideas come from.

Look at it with `tour?home=lakecabin&tod=rain`, or film a place with `node scripts/film.mjs shots.json`. Settings has a switch for all of it, Living scenes.

## What there is

In the order in which one feels it.

| What | When | Where it is written |
| --- | --- | --- |
| Rain: streaks that follow the wind and stop under roofs, splashes on paving, rings on every water, drops that grow and run down the outer panes it reaches, dark wet walls and paving with puddles | The light Rainy afternoon, as soon as it is known what the rain falls on: within a second or so | [Rain](../src/scene/living/Rain.ts), [wet](../src/scene/living/wet.ts), [shelter](../src/scene/living/shelter.ts) |
| One wind for plants, curtains, chimney smoke, waves and rain. It comes in gusts that travel across a garden | Always; stronger in rain | [weather](../src/scene/living/weather.ts) |
| Fountains whose water falls and leaps | Always | [Drift](../src/scene/living/Drift.ts) |
| Steam over cups, pots and kettles | Always a little, more at mealtimes | Drift |
| Smoke over chimneys | Mornings, evenings and gray days | Drift |
| Windows around that light up one after the other, some with the slow blue light of a screen | In the first eighty seconds after the lamps come on | weather, [windowNode](../src/rendering/tsl/windowNode.ts) |
| Candles that tremble, and lean when somebody walks past | From dusk, and on dark days; by day they are out | [Movers](../src/scene/living/Movers.ts) |
| Flames and embers in hearths | Always | [RoomAir](../src/scene/RoomAir.ts) |
| Clocks that show the time of the scene | Always | Movers |
| Ceiling fans | Always | Movers |
| Dust in the sun; leaves that fall from trees and lie a moment before they go | While the sun shines | RoomAir |
| The Companion Core's light, one breath in six seconds | Always | Drift |
| Moths at porch lamps, fireflies over low plants, a few birds high up | Dry evenings; dry days for the birds | Drift |
| Small waves that lap at the bank | Always | wet, [waterNode](../src/rendering/tsl/waterNode.ts) |

What people do in acted scenes is told in [ACTING.md](ACTING.md).

## A new home

Most of it comes by itself. A cup with a drink in it, a pot, a kettle, a candle, a wall clock, a fan, a fountain, a curtain, a chimney and a Core bring their life along wherever a home file places them. Moths look for lamps outdoors and stay clear of the walls, fireflies for plants between 25 cm and 1.6 m that stand two metres or more from any room, outside cities and deserts. For a scene that feels lived in:

- Put one or two warm things where the camera looks, against something darker. Steam over a white table before a white wall is not seen.
- Give a room with morning or evening sun a dark wall or an open door behind the shaft. Dust needs it as well.
- One fan or clock to a room is enough. Two things that move draw the eye apart.
- Rain wants a large window and a warm lamp. Paving, a pond or a street outside show it best; a lawn hardly does. Whether a place in the open gets wet is read from the light on file there: where less than about half of the open sky's light arrives, it stays dry.

A new kind of furniture says what lives in it while it is built. All of these are plain numbers in the plan and leave the geometry as it is, so light baked beforehand still fits:

| Call on the `MeshBuilder` | For |
| --- | --- |
| `mark('cup', zone, at, size)` | A place that something rises or falls from: `cup`, `pot`, `kettle`, `smoke`, `flame`, `core`, `spray`, `jet`. `size` is how wide it is, in metres |
| `turning('fan', pivot, axis, build, rest)` | Parts that turn: `hour`, `minute`, `second`, `fan`, `flame`, and `still` for the foam of a fountain, which gives way to moving water. Everything `build` makes turns as one |
| `swaying(build)` | Cloth of the kind `thin` that hangs from its top. Inside a `Shop` it is `hanging(build)` |

A machine that somebody has to drive, such as a press, stands still in an empty room. A thing that would be out of place cold or off in a story, such as a kettle still in its box, should not be marked.

A new effect goes into `Drift` as one more kind if it can be told by the clock alone. Then it costs no draw call and nothing is sent to the graphics card while the visitor stands still.

## Rules

- **Calm.** No flash, nothing that changes its brightness more than three times a second, no effect over the whole screen. A hearth's flicker keeps to this too.
- **The same picture for the same moment.** Everything follows from the plan and the clock. Nothing is simulated from frame to frame, so a late frame has nothing to catch up on.
- **Levels.** Nothing of this on tier 0 or in a headset, except dust and leaves, which were there before. Fewer drops and wings on tier 1.
- **Reduced motion.** The wind drops to a breath, and rain, steam, smoke and wings stay away. Clocks go on, and so do what a breath of wind moves, small waves, clouds and the fire in a hearth: slow, small and nowhere over the whole screen.
- **Opened like a doll's house** all of it rests, since at that size steam and rain would look like smoke and wire.
- **A phone may rest.** After 45 seconds without a touch everything comes to rest within a few seconds, and then no picture is drawn any more until somebody touches it. A room in which nothing moves is not drawn again at all, on any device.
- **Stills** are taken without it. `sandbox/stills.html?living` shows it.

### What floats must be marked as fresh

Tier 2 gathers about twenty frames into one. A spark, a raindrop or a mote of dust is in one place for one frame, so it counted for a twentieth and nobody ever saw it. [`airy`](../src/rendering/tsl/airy.ts) notes how much of a pixel floats in the picture's alpha, and `steadyPicture` takes that share from the frame as it is. Use it for every material whose things are small and quick. Blades that turn are marked the same way, or they leave spokes of light behind.

### What it does not do

- Rain, smoke, steam and wings are not mirrored in water and polished floors. The mirrors leave out all small things, and these would hardly show in them.
- A stove's own clock is painted on and always says 10:42.
- Smoke is faint against a bright sky by day.

## What it costs

Measured at 1440 x 900 on tier 2, on a desktop card that other work was using too. The limit for all of it together is 0.4 ms of a frame.

| Part | Graphics card | Draws | Triangles |
| --- | --- | --- | --- |
| Steam, smoke, fountains, wings, small lights (`Drift`) | under 0.04 ms | 1 | at most 1,120 |
| Rain in the air and its splashes (`Rain`) | under 0.06 ms | 1 | 6,040 |
| Dust, embers and leaves (`RoomAir`) | not measured by itself | 1 | at most 576 |
| Drops on panes, rings on water, wet ground, wind in curtains, fresh pixels | not measured by itself | 0 | 0 |
| All of it, with and without, eighteen views | from 0.85 ms less to 0.98 ms more: other work on the card strayed more than the effects cost, so the limit is not proven | 1 to 2 more | |

The first two were measured by drawing them twenty times over. All of this was before walls and paving got wet and panes got livelier drops; what those add is not measured. What stops the rain is found out in up to 2 ms of each frame, 40 to 120 ms in all for a home. In memory it takes about 0.6 MB, almost half of that for the height map that stops the rain. Turning parts are written again only while the visitor is near them. Nothing is downloaded for any of it.

## Sources

- [vfx-forge](https://github.com/vibegameengine/vfx-forge/tree/52b2b79fe2ae3464f216405b782e8b49acbca236) by Kevin Ngo, MIT licensed, read at that commit. Ideas only: a gust that travels across a stand of plants while single leaves turn faster ([vegetation](https://github.com/vibegameengine/vfx-forge/blob/52b2b79fe2ae3464f216405b782e8b49acbca236/engine/16_vegetation.js#L196-L210)); embers whose color and flight have lives of their own ([fire](https://github.com/vibegameengine/vfx-forge/blob/52b2b79fe2ae3464f216405b782e8b49acbca236/effects/fire.js#L1749-L1804)); motes apart from the haze they float in ([beam](https://github.com/vibegameengine/vfx-forge/blob/52b2b79fe2ae3464f216405b782e8b49acbca236/effects/beam.js#L2989-L3103)); smoke that changes direction as it rises ([smoke](https://github.com/vibegameengine/vfx-forge/blob/52b2b79fe2ae3464f216405b782e8b49acbca236/effects/smoke.js#L77-L96)); different water for different waters ([water](https://github.com/vibegameengine/vfx-forge/blob/52b2b79fe2ae3464f216405b782e8b49acbca236/engine/17_water.js#L10-L24)). None of its code, footage or sound is here. Whoever takes a piece of its code keeps its notice in `public/licences.txt`.
- Left out on purpose: its gas and pressure solvers, flashes, shakes and lens distortion. They cost a frame of their own, or do not belong into a house.
- Everything else is written for these homes.
