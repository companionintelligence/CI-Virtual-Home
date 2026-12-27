# The life of a home in the walk

How `content/lives/<slug>.json` comes into the tour. How a design names its places is in DESIGN.md, section 8.

| Where | What |
|---|---|
| `scripts/lives/tell.ts` | makes the story of the player out of a life and the places of its home; called by `scripts/build-stories.mjs` |
| `scripts/lives/captions.ts` | cuts a scene into captions, only between sentences |
| `scripts/lives/walks.json` | the scenes a walk stops at, where the choice of `choose()` is not good enough |
| `src/life/told.ts` | the types: `Beat.told`, `Story.life` |
| `src/life/when.ts` | "07:20 on the first Monday in January" as an hour and a sky of the engine |
| `src/life/pace.ts` | how long a caption stays |
| `src/life/TellCard.ts` | the words of a stop |
| `src/life/Things.ts` | rings on what is near, the words of a thing, the list (key T) |
| `src/life/present.ts`, `src/life/Hours.ts` | who is where at an hour, and the signs of an opened home |

A story without `life` takes none of these ways.

**The words.** Two forms were tried on a phone (390 x 844 and 844 x 390) and at 1440 x 900: a card beside the thing, and a band along the lower edge. The band stayed: on a phone held upright both are the same, held sideways the card takes half of the picture, and in a window the eye has to jump between card and thing. The scene is told whole, in two to five captions; "Read it" stops the walk and opens all of it with the app, who prepared and who approved it, and the fine print. A screen reader hears the title and the whole text once, on arrival; the captions are hidden from it.

**The walk.** The object, seven scenes in the order of the year, two talks: about five minutes. All other scenes are in the list of chapters, at the things they happened at, and in the walks of single people.

## Seams

- **Figures at an hour.** `presentAt(story.life, day, hour, placeOf)` gives everybody once: `who`, `zone` (room of the plan), `at` (a point at their thing), `hour.doing`, `hour.says`, `away`. `HoursOptions.shown(present | null)` is called whenever the hour changes and with null when the signs go. `App.introduce` passes it; figures stand there and signs then hang over their heads.
- **The light or figure of a companion.** In a stop with `told.kind === 'talk'`, `told.captions[i].companion` says that it speaks. `captionAt(told, director.elapsed)` says which line is up; `TourPlayer.tick` has the place to pass it on.
- **Acted scenes** are written on their own, in `content/acts/<place>.json` ([ACTING.md](ACTING.md)). A scene of a life keeps the id it has there, and its place is `beat.place`.
