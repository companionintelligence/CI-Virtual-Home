# The rules: a second pair of eyes for a plan

`check-design` plans a home as the site does, measures it, and says what an architect would find fault with. It opens no browser.

```
cd webgpu
node scripts/check-design.mjs draft.ts                 one design (.ts, .json, or an id: its design where it has one, else what is published); several at once are fine
node scripts/check-design.mjs draft.ts --brief         one line for each finding, matters of taste left out
node scripts/check-design.mjs draft.ts --people=me.json     another household than the one that is cast
node scripts/check-design.mjs draft.ts --rule=view,kitchen  only some rules
node scripts/check-design.mjs all --json               every place, for a program
```

It ends with 1 while a "must" is broken. One home takes about four seconds on a quiet computer, all 45 places about forty.

**Who lives there**, and who sleeps where, is read from the design. Their work, their hours and the rooms they need come from `content/lives` (by `place`), or else from `content/story/casting.json` (by `house`); `--people` names a life that is not joined yet. A plan in a `.json` has no people of its own: there the cast is asked. The rule `life` compares size and neighbors with the plan; rooms that are open to each other and serve the same end count as one.

## How to work with it

1. Plan the rooms, doors and windows first and run it with `--brief`. Repair every must, then what stands under "Would help most".
2. Furnish, run it again, and then **look** (`scripts/look.mjs`). A home without a finding can still be dull. The rules find what is wrong, not what is good.
3. If a rule is wrong about your design and you know why, leave the design as it is and give the reason in the design: `because: { view: 'One reason in a sentence.' }`, or `'blank-wall: west front'` for one place only. The finding is then listed as on purpose and costs nothing. A must cannot be set aside. Do not bend a good plan for a mark.

`must` is a fact that makes a place fail: a room without a door, a person without a bed. `should` is a measure that is missed. `taste` is worth a thought.
Each finding has a place, its number, `[x, z]` in metres where that helps, why it matters, and a way to repair it.

**Marks** run from 0 to 10 for each heading of the audit. Every further finding costs less than the one before. Nothing found gives 10, which means nothing measurable is wrong and not that the place is excellent. The level is set so that the average of the 45 places is near that of five architects.

| Heading | Follows the architects (rank correlation, 45 places) | Use it |
|---|---|---|
| light and view, proportion, furniture | 0.59, 0.61, 0.66 | to compare two versions |
| plan, arrival | 0.44, 0.32 | with care; read the findings |
| outside, land, character | 0.13, 0.14, -0.17 | **not at all as a mark**; the findings are true, the mark says little |

## What it looks at

Metres and square metres are inside measures. "n" is the number of people.

**Arrival.** `front-door` exists · `door-seen` from the street · `door-covered` by a roof of 0.6 m or more; a closed porch before a second door is one · `door-climb` at most 0.75 m of steps, unless another door lies level with the ground or a ramp leads to one · `entry-room` a room of its own, 1.45 m wide, 3.4 m2, no bedroom open to it · `coats` hooks or a closet at the door · `first-sight` no refrigerator, bed or toilet in the first look, better a window · `guest-toilet` not through a bedroom or the kitchen · `path` to the door, 1.05 m wide, not winding · `tree-before-door` none within 9 m of the door or the middle of the front · `car` a drive; a garage 5 m deep and 2.8 m wide with a door into the house · `garage-front` under a third of the front, not before the door; one that stands 4 m behind it does not count · `shopping` to the kitchen under 24 m, not through the living room · `waiting` (offices) with daylight.

**Plan: ways.** `reach` every room has a door and one gets in on foot · `through` nobody passes a bedroom, bath, workplace, laundry or garage to get somewhere · `crossing` the living room is no corridor · `halls` 8 to 14 percent of the floor, over 18 is reported; no hall over 19 m2, no corridor over 6.8 m · `private-door` bedrooms and baths can be shut · `bath-doors` not to the kitchen or table, no way through · `stair` 0.7 m wide or more, under 45 degrees, from hall to hall · `dead-end` a mudroom has a door outside · `two-exits` (offices).

**Plan: living.** `toilets` on each floor where people stay · `baths` one for four people, none reached past somebody else's bed, on the floor of the bedrooms · `beds` one for each person, 1.4 m for two, right for the age · `spare-rooms` no bedroom for nobody; at most 105, 130, 165, 200 m2 for 1, 2, 3, 4 people · `climbing` nobody over 65 or with bad legs climbs to bed or to wash · `near-parents` under seven on the floor of the parents · `wardrobe` in or beside each bedroom · `school-desk` for each child from six · `home-work` a room with a door and a desk for each who works at home, 9 m2 if clients come, and not through the family's rooms · `helpers` washing machine and a store · `table` n chairs, better n + 2, under 11 m from the stove · `kitchen` sink, stove, refrigerator at most 4.2 m apart; worktop 2, 2.7, 3.6, 4.4 m for 1, 2, 3, 4 people; 0.88 m between fronts · `kitchen-garden` a door from the kitchen or table to the garden · `office-rooms` table, a room to talk, desks, a store · `life` the rooms the life asks for.

**Proportion.** `narrow` bedroom 2.65 (3.05 for two), living 3.3, dining 2.8, kitchen and study 2.2, bath 1.5, toilet 0.85 m · `long` at most 1.85 to 2.05 times the width · `small` bedroom 8.5 (12 for two), living 9 + 2.2 n, bath 3.4 m2 · `large` bedroom 24, living 52, kitchen 30, bath 11 m2 · `open-floor` not four rooms and 68 m2 without a wall · `order` no bath larger than a bedroom, no bedroom larger than the living room · `headroom` 1.95 m over more than 60 percent of the floor · `surprise` one ceiling differs from the others.

**Light and view.** `dark` main rooms and bedrooms have a window · `little-glass` glass is 12 percent of the floor (reported under 11), 20 in a workroom (under 15) · `one-side` light from two sides, or the room is under 2.4 window heads deep · `view` main rooms look at the water, the valley or the garden · `best-side` not for stairs and baths · `sofa-view` the sofa faces it, the table is beside it · `sink-window` before the sink, sill under 1.3 m · `desk-light` within 4.5 m of a window · `blocked-window` no furniture before it · `wall-view` something farther than 5 m · `small-windows` one of 1.9 m2 toward the best view · `street-glass` no bedroom behind glass to the floor · `long-look` 7.5 m from window to window.

**Outside.** `roofs` few forms, two pitches, two heights of flat roofs · `false-parts` no dormer, gable window or chimney without use · `materials` two for the walls · `window-sizes` one family, at most four to seven · `lined-up` with those of the storey below · `blank-wall` under 5.2 m to the street, 7 m elsewhere; low walls under the eaves do not count · `terrace-door` from each terrace and balcony into the house · `pool` in the sun, out of sight · `outdoor-place`, `sunny-seat` somewhere to sit, not in the shade of the house · `bare-terrace` · `same-height` no plain box.

**Land.** `flat-lot` 0.35 m of fall or more · `walls-too-high` 1.3 m · `unused-terrace` · `door-in-air` at most 0.55 m from the sill to the ground · `to-the-water` a path or a seat at the shore · `lot-places` three of: water, table, seat, beds, fire, play, shade · `lot-share` 7 to 55 percent; hedges, trees and beds.

**Furniture.** `empty-room` something in 11 percent of the floor · `bare-floor` no bare rectangle over 8.5 m2 · `sofa-group` table 0.22 to 0.85 m from the sofa, a seat for each person · `bed-sides` 0.5 m on both sides of a double bed · `in-front` 0.55 m free before wardrobes and machines, 0.72 m behind a chair, 0.75 m at a desk · `blocked-door` · `passage` 0.68 m across every way · `wrong-age` no toys for a teenager · `television` seen from a sofa.

**Character.** `alike` no two bedrooms or offices with the same things · `personal` one and a half things for each person that tell of somebody, by their kind or because the design names them with `place()` · `whose-room` · `purpose` no room called "bonus".

## What it cannot see

- **Beauty and composition**: whether a front is calm, a roof leads, colors agree, a room is a pleasure. The architects' marks for outside and character come mostly from there.
- **The story**: whether a home could belong to anybody else. It counts personal things and does not know whether they are the right ones.
- **The order of the lot**: whether the terrace, the garden and the way in make sense together. It knows only that they exist and are reached.
- **Storeys lower than 3 m in the file**: the site raises them, so a low cellar passes.
- **What a facade, a feature or a story adds later**: things staged by a tour, and built-in furniture of the hillside home.
- **Partly right plans**: a stair that is only badly placed, a strip of floor that is only passed, a sofa that stands beside the view and not with its back to it.
- **Air, noise and structure**: spans, bearing walls, pipes over each other, regulations. Nothing here replaces a real permit.
- A room's use is read from `program`, its name and its furniture. "Blue Room" without a bed or a program has no use. Give a `program`.

Numbers come from the principles for these homes and the audit of all 45 places. Against that audit the program finds about four of five of the measurable faults, some of them only in part, and about one report in twenty is wrong or beside the point.

## Changing a rule

The rules are in `src/scene/homes/rules`, one file for each heading, on top of `place.ts`, which measures a plan. `test/rules/soundHome.ts` is a small home without a fault; `test/rules/rules.test.ts` breaks one thing of it for each rule. A new rule needs a line there, and a look at what it says about `all`.
