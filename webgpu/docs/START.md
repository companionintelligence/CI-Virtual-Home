# Start here

For an architect who begins a home. All commands run in `webgpu/`.

Start with a task the people in the home want to complete. Reserve room to approach a prop, a second place for a neighbour and a clear sightline for the visitor. [Acting](ACTING.md) explains how the scene finds its marks. [Life in the tour](LIFE.md) connects the room to an app and its privacy preview. For an interactive cast with a separate host, follow [the OpenCompanion integration](../../docs/agent-worlds.md).

## Read, in this order

1. [DESIGN.md](DESIGN.md), all of it: how to think, coordinates, the kit from `home()` to `done()`, ten recipes. Keep `src/scene/homes/starter18k.ts` open beside it (a level street, a gentle fall), then read `src/scene/homes/epiphany.ts` (a hall with a gallery, land cut into terraces).
2. [RULES.md](RULES.md), "How to work with it" and "What it looks at": what a plan is judged by, with the numbers.
3. `../reference/HOUSE-SPEC.md`, the section "Land (slopes)". Eight houses on slopes stand in `test/fixtures/slopes/`: `walkout`, `uphill`, `longhouse`, `lakecabin`, `farmhouse`, `climbstreet`, `splitlevel`, `knoll`. They are plain house files and do not use the kit; copy the idea of their land, not their form.
4. [PARTS.md](PARTS.md), leafed through: garden walls, glasshouses, arcades, sawtooth roofs, box beds and more. Copy from `test/fixtures/parts/`. Winter is there too (`lot.winter`). [THINGS.md](THINGS.md) shows the objects of the lives by picture; radiators, coats, washing, sofa beds and showers are listed in `src/scene/furniture/household/index.ts`.
5. `../reference/HOUSE-SPEC.md`, "More materials": the finishes that are drawn closest, with their own colours.

## From sketch to home

Times are those of a quiet computer. While many others work on it, count three to five times as much.

| Step | Command | Takes |
|---|---|---|
| Sketch rooms, doors, windows, land; no furniture | `export KIT_DRAFT=1`, then `node scripts/try-design.mjs src/scene/homes/<id>.ts` | 4 s |
| Judge the plan | `node scripts/check-design.mjs src/scene/homes/<id>.ts --brief` | 4 s |
| See it | `node scripts/look.mjs src/scene/homes/<id>.ts --out=<folder> --sets=outside,floors --pages=1` | 30 s |
| Furnish, look into every room | the same with `--sets=rooms` (`--only=l1.2` for one room) | 40 s |
| Stand where you like | the same with `--from="x,z,1.6g>x,z,1g"` instead of `--sets` | 15 s |
| House and ground fit | `node scripts/check-rooms.mjs <file>` and `node scripts/check-gaps.mjs <file>` | 10 s each |
| Done: no message left without the draft switch, no open place in the shell | `unset KIT_DRAFT`, then `try-design` and `check-design` without `--brief` | 8 s |
| Its tests | `npx vitest run test/kit.test.ts test/site.test.ts test/house.test.ts test/slopes.test.ts --testTimeout=60000` | 2 to 4 min |
| Into the place of the old home, all or nothing | `node scripts/adopt-design.mjs <id>` | 1 to 2 min |
| What remains | the commands it prints: places to stand, tours, light, pictures. The light of all homes takes about 30 minutes, of one a small part of it | by home |

Go round the first five steps many times before the rest. The checks find what is wrong, not what is dull.

## Traps

- **Give the file, not the id,** to `look.mjs`: with an id it shows what was built last. The checks (`check-design`, `check-rooms`, `check-gaps`) take the design of an id where there is one, and say so.
- **Every script prints its help** with `--help` and does nothing else.
- **Light.** `public/light` fits only the home it was baked for. `look.mjs` with a file works the light out by itself; for an id whose design has changed add `--live`.
- **Heights count from y 0,** the floor of the first storey you draw. In `--from` a plain height counts from there too; with a `g` it is over the ground at that point. On a slope use the `g`, or you look from under the lawn.
- **Doors and ground.** The kit levels the ground under the house, 6 cm under its lowest floors and 0.4 m around them, wherever no pad of yours lies under it. Houses written without the kit need that pad themselves. Outside a door give more: a pad at its height, `g.steps`, or `g.ramp` for wheels. The front door gets steps by itself when it lies higher (up to 2.4 m), a garden door does not. Those steps are a rescue: over 0.75 m of climb counts as a fault, a garden door over 0.55 m too.
- **Walls that hold ground** stand 0.3 m outside their pad. Leave room for them, and keep each under 1.3 m.
- **Steps on a slope** (`g.steps`) reach from the ground at one end to the ground at the other. The number you give then only sets how far they go. Where both ends are level they climb by that number.
- **Long parts want level ground.** Garden walls step down a slope. Glasshouses, canopies, raised beds in rows, sitting steps and loading docks make a small level place for themselves, good for about half a metre of fall. An arcade, an espalier and pleached trees keep one height over their whole length: give them a pad.
- **Posts.** `stands: 'posts'` on a storey keeps the ground under it open and as it is. Without it the walls go down to the ground.
- **Reasons.** A rule that is wrong for your house is set aside with `because` (DESIGN, section 9). A `must` stays.
- **Railings hide the view** for the rules. A terrace with a rail close to a window can bring `wall-view` or `sink-window` although one sees through it. Look, then decide.
- **Thatch** needs 45 degrees and no gutters. Flint, charred boards and copper ignore the colour you give.
- **A new home has no pictures yet,** so `test/framing.test.ts` fails until its cameras are in `scripts/stills.json`.
- **Download.** New furniture and new homes need no entry anywhere to stay light on a phone; the build finds out what each home needs ([README](../README.md#what-a-visit-downloads)). `node scripts/check-budget.mjs <id>` after `pnpm build` says what it comes to.
- **People.** `public/people` and `public/cast` are not in Git and stay out of it.
