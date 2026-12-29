# The 3D homes in WebGPU

This package builds [homes.ci.computer](https://homes.ci.computer), including 36 homes, eight offices and a coastal home with two harbour districts. Three.js renders the places using WebGPU or WebGL 2. The renderer builds rooms and furniture from code. Figures, animations, voice clips, logos and app screenshots have separate sources. See [third-party terms](../THIRD_PARTY.md) and [cast credits](public/opencompanion/CREDITS.txt).

| If you want to… | Read |
| --- | --- |
| Follow one task from a cloud service to a self-hosted alternative | [App stories](../docs/app-stories.md) and [how the worlds work](../docs/agent-worlds.md) |
| Add characters and physical interactions | [Harbour](docs/HARBOUR.md) and the [OpenCompanion package](vendor/opencompanion-harbour/README.md) |
| Use Ollama or a compatible provider | [Visitor AI](docs/VISITOR-AI.md) |
| Move a story across devices | [Memory setup, recovery and test profiles](../docs/lantern-quay-memory.md) |
| Find a design rule, editorial contract or test | [Documentation index](../docs/README.md) |

- [docs/START.md](docs/START.md): how to design a home, what to read first and which commands to use.
- [docs/ACTING.md](docs/ACTING.md): how people act out the stories, how to write a scene, and the events for headset hosts. [docs/PLANS.md](docs/PLANS.md) lists the changed floor plans.
- [docs/CHECKLIST.md](docs/CHECKLIST.md): what to check before a release, and how to bring your own homes and models.
- [docs/LAND.md](docs/LAND.md): how to design a home on a slope, with examples, good numbers and what the checks say.
- [site/README.md](site/README.md): the pages around the homes.

## Start

Use the [repository versions](../package.json) of Node and pnpm. Run these commands in `webgpu/`. Guest visits and the test suite need no account. Rendering and device checks require graphics support.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Then open <http://localhost:5199> for the site, or go straight to a home:

| Address | Shows |
| --- | --- |
| `tour?harbour=village` or `tour?harbour=city` | [Lantern Quay](docs/HARBOUR.md), the coastal house with the OpenCompanion cast. See `test/harbour.play.test.ts` |
| `tour?harbour=village#uncloud-rose` | Rose’s example and [one-time Hub lookups](docs/HARBOUR.md#one-lookup-at-a-time). Try the same fragment in the port district. |
| `node scripts/quay-privacy-qa.mjs` | Check the deployed site for third-party requests, tracking tags and analytics cookies. Repeat with `--phone` for touch navigation. |
| `node scripts/quay-ollama-pair.mjs gemma4:e4b` | [Launch a local Ollama window](docs/VISITOR-AI.md#pair-a-local-ollama-window) if this browser cannot make direct requests to the model. |
| `apps?scope=alternatives` | Compare tasks and disclosures and follow the links to Hub. |
| `tour?home=aurora` | A home. Also `office=garage-lab`, or neither for the coastal home |
| `&view=dollhouse`, `floors` or `cut` | It without its roof, with its floors apart, or cut open |
| `&tod=17.9` | Another hour |
| `&q=0`, `1` or `2` | Another quality level |
| `&renderer=webgl` | WebGL 2 |
| `tour?home=cocoon&family=quintero` | A family's guided tour |
| `tour?home=sunnyhome&scene=until-it-looks-right` | A [scene](docs/ACTING.md) that people act out. `&scene=` with an office works too, and `&people=0` leaves everybody out. [What lives in the scenes](docs/LIVING.md) says what moves by itself |
| `tour?spec=samples/garden-studio.json` | A home from a file of this site |
| `sandbox/` | Pages for work: single pieces of furniture, plants, finishes, the sky, a pretend headset |

`pnpm test` runs the tests, `pnpm typecheck` and `pnpm typecheck:site` the types, `pnpm build` writes `dist/`.

```mermaid
flowchart LR
    Dev["pnpm dev"] --> Pages["Page generator"]
    Dev --> Tour["3D tour"]
    Pages --> Build["Vite production build"]
    Tour --> Build
    Build --> Dist["webgpu/dist"]
    Dist --> Preview["pnpm preview"]
    Dist --> Artifact["CI site artifact"]
    Artifact -->|approved main revision| PagesHost["Cloudflare Pages"]
```

The [release workflows](../README.md#deploying) publish the CI build. The local Vite Ollama bridge stays on the developer’s computer. Memory approval starts only at the [published origin](https://homes.ci.computer/tour?harbour=village#sync).

## Quality levels

| Level | For | Adds |
| --- | --- | --- |
| 0 | Headsets and most phones | Room reflections, relief in brick and stone, baked light, one sun shadow, lawns and trees in steps of detail |
| 1 | Strong phones, built-in graphics | Ambient occlusion at half size, a mirrored pool or floor, bloom |
| 2 | Desktop graphics cards | Sun shadows that soften with distance (WebGPU only), contact shadows, traced and blurred reflections, mist, sunbeams, lens flare, smoothing over time, lens blur in Photo mode |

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
| `src/acts`, `src/life`, `src/people` | Acted scenes, tour captions, cast and daily schedules |
| `src/harbour` | Lantern Quay’s navigation, story, provider choices, speech and Memory client |
| `packages/opencompanion-worlds` | Browser chat adapter for a visitor-selected model, usable independently of Three.js |
| `vendor/opencompanion-harbour`, `public/opencompanion` | Linked cast library and the assets it loads |
| `src/app`, `src/ui` | The page around the picture: views, dial, settings, room names |
| `site` | The pages around the homes |
| `stage` | What stands ready for each stop of a tour, by hand |
| `scripts` | Everything below, and the checks |

A home is planned in a worker as plain numbers and drawn from those, so tests and scripts work on the same homes without a browser.

## What a visit downloads

The workers that plan a home and paint its pictures know every piece of furniture there is. `pnpm build` takes out of them what few places need. It plans and paints every home and office once, notes which functions run, and writes two files for each place with whatever that place needs besides the common part: `assets/plan-<id>-….js` and `assets/paint-<id>-….js`. The page sends for them together with its workers. A visitor's own file gets the files called `plan-all` and `paint-all`, which hold everything.

- **New furniture, a new part of a house, a new home or office: nothing to do.** The next build works it out again, which takes half a minute on a large computer and about two minutes on a small one. What was found out stays in `node_modules/.cache/shares`, which can be deleted at any time.
- **Nothing is left out in silence.** If a file lacks something or does not come, the page plans the home itself with all of the code. If that does not come either, its card says so and offers "Try again".
- **"… could not be planned while the site was built"** is a warning about a home that has a fault, with the message behind it. Until it is put right that home fetches everything.
- `pnpm dev`, tests, scripts and builds with source maps use the workers in one piece.

The work is done in `scripts/shares/` and `src/scene/shares.ts`. `test/shares.test.ts` builds the site both ways and compares every place and every kind of furniture.

## Files that are made, not written

Change the source and run the command. After a change to a home or its furniture, run them in this order:

| Files | Command | After a change to |
| --- | --- | --- |
| `public/homes/` | `node --experimental-strip-types scripts/build-homes.mjs` | `content/houses/`, `stage/rooms/` |
| `scripts/landings.json` | `pnpm aim:rooms` | a home, an office or furniture |
| `scripts/cameras.json`, `public/stories/` | `pnpm aim:tours` | the same, `stage/`, or a story |
| `public/stories/` alone | `node scripts/build-stories.mjs`, then `node scripts/build-stories.mjs --check` | text or app disclosure changes without camera changes |
| `public/impostors/` | `pnpm bake:impostors` | trees and shrubs |
| `public/light/` | `pnpm bake:light` (about 30 minutes for all, less for `pnpm bake:light aurora`) | anything that stands, shines or has another color |
| `public/renders/` | `node scripts/render-stills.mjs`, then `pnpm site:pictures` | how a place looks |
| `public/brand/houses/`, `site/data/rooms.json` | `pnpm site:houses` | a home or its stories |
| `src/wasm/*.generated.ts` | `pnpm build:wasm` | `src/wasm/*.as.ts` |

The bake fits the light at the corners of a mesh so that each face shows what falls on its middle too, and lets it carry on evenly from face to face. A phone gets a coarser copy of the files over 500 kB.

A light file only fits the plan it was made for. When it does not fit, the page draws the home with live light instead, which looks a little plainer.

## Checks that need a graphics card

| Command | Finds |
| --- | --- |
| `node scripts/measure.mjs aurora --tier=0` | Frame times, draw calls, triangles, memory |
| `node scripts/film.mjs shots.json` | Short films of what moves by itself, always the same |
| `node scripts/check-shaders.mjs aurora --tier=0,1,2 --on=webgl,webgpu` | Shaders that a level cannot compile, on both kinds of browser, and views that stay empty |
| `node scripts/check-leaks.mjs` | Memory left behind when homes change |
| `node scripts/xr-check.mjs` | Faults in a pretend headset |
| `node scripts/check-rooms.mjs`, `check-gaps.mjs` | Holes in walls, rooms lit as if outdoors, and on a slope what does not go with the ground or is out of reach |
| `node scripts/check-budget.mjs` | Downloads that grew too large (after `pnpm build`) |
