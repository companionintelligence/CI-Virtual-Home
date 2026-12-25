# The 3D homes in WebGPU

A renderer for the 36 homes, 8 offices and one coastal home of homes.ci.computer, and the site around them. It draws with three.js on WebGPU, falls back to WebGL 2 by itself, and runs on desktops, phones and headsets. Everything in a home is drawn by code: no bought or downloaded models or pictures. The pages around the homes also show logos, screenshots of the apps and two backdrops, listed in [THIRD_PARTY.md](../THIRD_PARTY.md).

- [docs/CHECKLIST.md](docs/CHECKLIST.md): what to check before a release, and how to bring your own homes and models.
- [site/README.md](site/README.md): the pages around the homes.

## Start

Node 22 or later and pnpm. Pictures and light need a graphics card; the tests do not.

```bash
pnpm install
pnpm dev
```

Then open <http://localhost:5199> for the site, or go straight to a home:

| Address | Shows |
| --- | --- |
| `tour?home=aurora` | A home. Also `office=garage-lab`, or neither for the coastal home |
| `&view=dollhouse`, `floors` or `cut` | It without its roof, with its floors apart, or cut open |
| `&tod=17.9` | Another hour |
| `&q=0`, `1` or `2` | Another quality level |
| `&renderer=webgl` | WebGL 2 |
| `tour?home=cocoon&family=quintero` | A family's guided tour |
| `tour?spec=samples/garden-studio.json` | A home from a file of this site |
| `sandbox/` | Pages for work: single pieces of furniture, plants, finishes, the sky, a pretend headset |

`pnpm test` runs the tests, `pnpm typecheck` and `pnpm typecheck:site` the types, `pnpm build` writes `dist/`.

## Quality levels

| Level | For | Adds |
| --- | --- | --- |
| 0 | Headsets and most phones | Room reflections, relief in brick and stone, baked light, one sun shadow, lawns and trees in steps of detail |
| 1 | Strong phones, built-in graphics | Ambient occlusion at half size, a mirrored pool or floor, bloom |
| 2 | Desktop graphics cards | Contact shadows, traced and blurred reflections, mist, sunbeams, lens flare, smoothing over time, lens blur in Photo mode |

`src/core/features.ts` is the only place that decides what a device draws. Nothing that depends on the screen is ever drawn for two eyes.

## Where things are

| Folder | Holds |
| --- | --- |
| `src/core` | Engine, quality levels, exposure, measured frame times |
| `src/scene` | From a home's file to its plan (`house/`, `office/`, `homes/`, `furniture/`, `foliage/`, `landscape/`), and from the plan to what is drawn (`HomeGenerator.ts`) |
| `src/rendering` | Materials, shaders (`tsl/`), the passes of each level (`pipeline/`) |
| `src/light` | Reading and mixing the baked light |
| `src/wasm` | The three hot loops in WebAssembly, with a TypeScript twin each |
| `src/navigation`, `src/xr` | Orbit, walking, flights, photo mode; headset, teleport, table model |
| `src/player` | The guided tours |
| `src/app`, `src/ui` | The page around the picture: views, dial, settings, room names |
| `site` | The pages around the homes |
| `stage` | What stands ready for each stop of a tour, by hand |
| `scripts` | Everything below, and the checks |

A home is planned in a worker as plain numbers and drawn from those, so tests and scripts work on the same homes without a browser.

## Files that are made, not written

Change the source and run the command. After a change to a home or its furniture, run them in this order:

| Files | Command | After a change to |
| --- | --- | --- |
| `public/homes/` | `node --experimental-strip-types scripts/build-homes.mjs` | `content/houses/`, `stage/rooms/` |
| `scripts/landings.json` | `pnpm aim:rooms` | a home, an office or furniture |
| `scripts/cameras.json`, `public/stories/` | `pnpm aim:tours` | the same, `stage/`, or a story |
| `public/impostors/` | `pnpm bake:impostors` | trees and shrubs |
| `public/light/` | `pnpm bake:light` (about 30 minutes for all, less for `pnpm bake:light aurora`) | anything that stands, shines or has another color |
| `public/renders/` | `node scripts/render-stills.mjs`, then `pnpm site:pictures` | how a place looks |
| `public/brand/houses/`, `site/data/rooms.json` | `pnpm site:houses` | a home or its stories |
| `src/wasm/*.generated.ts` | `pnpm build:wasm` | `src/wasm/*.as.ts` |

A light file only fits the plan it was made for. When it does not fit, the page draws the home with live light instead, which looks a little plainer.

## Checks that need a graphics card

| Command | Finds |
| --- | --- |
| `node scripts/measure.mjs aurora --tier=0` | Frame times, draw calls, triangles, memory |
| `node scripts/check-leaks.mjs` | Memory left behind when homes change |
| `node scripts/xr-check.mjs` | Faults in a pretend headset |
| `node scripts/check-rooms.mjs`, `check-gaps.mjs` | Rooms nobody can reach, holes in walls |
| `node scripts/check-budget.mjs` | Downloads that grew too large (after `pnpm build`) |
