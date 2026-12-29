# Interactive homes

> This guide covers the original `room-creator.html` player and its filmed examples. The [published player](../webgpu/README.md) uses a separate rendering pipeline. See [how the worlds work](agent-worlds.md) for current home, office and village interactions.

The public build starts with the five entries in [showcase.ts](../assets/showcase.ts). The other 31 follow them in the gallery. The [app directory](app-stories.md) covers all 36 homes and eight offices. Use `--featured-only` to restrict a build to the five. Select a gallery card to open its featured stop. Choose the plus sign or the named button. The examples run in the browser with no app credentials, customer data, external inference or live camera stream.

| Home | Stop | Action | Local example |
| --- | --- | --- | --- |
| Aurora | `living-scene` | Start movie night | Start one Home Assistant scene, watch the curtains close and the lights dim, then bring daylight back. |
| Lake Cabin | `garden-camera` | Check the camera | Scrub the two swans through a saved Frigate event and see where the clip lives. |
| Villa Mesa Mariposa | `records-trim` | Trim the record | Trim the count-in on a digitised take. Compare the original with the new start, with sound or silently. |
| Warehouse Loft | `loft-wall` | Compare three proofs | Pin a favourite from three prepared ComfyUI proofs and compare it with Ximena’s choice. |
| Winthrop | `office-tuning` | Search for “tuning” | Search fictional Paperless-ngx receipts for “tuning” and expand the results. |

## Uncloud stories

Visitors can watch the [18-second films](uncloud-stories.md) from the detail view or enter the matching 3D stop directly. The comparison links lead to each app on Companion Hub. After the action visitors can replay the film or take the matching next step. Lake Cabin, Aurora and the loft lead to Core. Villa Mesa Mariposa leads to Hub. Winthrop leads to the Server on a Stick USB installer.

## Player

- Only the player draws in view mode. The gallery keeps a matching interior preview in place while the player builds the first shot at its requested time of day. A four-second limit covers the final card handoff. After 30 seconds in the gallery loader a visitor can read the family story while the tour keeps loading.
- Optional lighting preparation starts when visitors approach the lighting controls. It runs in small idle batches and stops on a house change. An immediate first switch can still take several seconds on a cold driver. The editor and offline renderer retain their own lighting behavior.
- [The demo registry](../assets/story/demos.ts) binds an exact house, family and stop to a single scene target. Each demo owns its temporary meshes, materials, input handlers and audio. Closing, playing, seeking, changing lighting or leaving the home restores the scene. Use **Look around → Map** to jump to named stops. The first stop returns to the demo.
- Preview inputs and bytes are recorded in [the manifest](../portal/showcase/manifest.json). A strict five-home build rejects stale previews. Regenerate with `pnpm run portal:thumbs -- --showcase`. The renderer fingerprint covers selected source files. Bump `rendererRevision` in [showcase-manifest.mts](../scripts/showcase-manifest.mts) when the capture recipe or rendering code outside that set changes.
- Brand Studio export validates the selected homes and campaign destinations before publication. Match the `--all-homes` flag to the target site. [Winthrop’s optional portrait shot](core-reveal.md) is a separate render.

## Live graphics

The full gallery has 36 home tours and eight office cutaways. The renderer uses Three.js r169 and WebGL2. Opening a home bakes a small lighting texture for each storey using its windows, doorways, partitions and furniture. The live materials also use a repeating, mipmapped tile for wood grain and cloth. Offices have room-specific signage, textiles, finishes and fixtures.

The sky uses two WebGPU compute passes when an adapter is available. A single readback supplies the WebGL sky texture, then the compute device is released. A missing adapter, a compute error or a four-second timeout selects the lower-resolution CPU bake. The original backdrop stays visible until the new sky is ready. Tagged water uses sky reflections during movement and a cached view of the reflected scene at rest.

The depth pass adds contact shadows and highlight spill. Touch devices use fewer samples and smaller render targets. Very low memory devices use direct rendering. The phone's Best quality option keeps SMAA with a single sample per pixel. These settings apply to the interactive player. The editor, offline exports and existing videos keep their own render settings.

**Enter VR** appears in the home tools or above the office when a secure browser reports immersive VR support. The headset needs local-floor tracking. A home starts at the current camera location with level head tracking. An office appears as a tabletop model. The regular viewer pauses during the session and resumes on exit. This is a viewing mode. Story cards and buttons stay on the regular page.

For diagnosis, inspect `window.__houseViewer` in a home. It reports `sky`, `finish`, `litMaterials`, `detailMaterials`, `pixelRatio` and `fps`. The URL parameter `no=sky,water,bounce,finish` disables those features individually or together. The office viewer supports `no=finish`.

### Graphics checks

After building the full portal, run the following from the repository root. The browser test follows each gallery link at 1200×750 and 390×844. Use `--cpu` to simulate a missing WebGPU API or `--places lakecabin,agency-printworks` for a smaller run.

```sh
node --experimental-strip-types --test scripts/test-immersive.mts scripts/test-viewer-daylight.mts
node --experimental-strip-types scripts/test-live-graphics.mts --shots test/qa/graphics
```

For headset QA, enter from a home and an office, turn and lean, then end the session and rotate the desktop camera. Check alignment of the sky between eyes, readable scale, comfort and frame pacing on the target device. Automated pose and lifecycle checks cover the transforms and recovery path. Physical headset comfort and sustained phone performance still need device testing.

## Repeat the audit

Use the project Node version, installed dependencies and Playwright Chromium. On Linux with compatible drivers use `export PORTAL_GL=egl` for accelerated Chromium.

```sh
pnpm run typecheck
pnpm run build
pnpm run portal:build -- --strict-families
pnpm run story:copy
pnpm run test
node --experimental-strip-types --test scripts/test-showcase.mts scripts/test-showcase-manifest.mts scripts/test-campaign-homes.mts scripts/test-brand-studio-export.mts
node --experimental-strip-types scripts/test-home-demos.mts --shots /tmp/home-demos
node --experimental-strip-types scripts/test-tour-startup.mts
node --experimental-strip-types scripts/test-tour-startup.mts --house aurora --tod night
node --experimental-strip-types scripts/perf-player.mts --mode story-entry --runs 3 --out /tmp/entry.md --json /tmp/entry.json
```

The demo test uses 1440×900 desktop and touch emulation at 390×844, 320×568 and 844×390. The two smaller-height layouts request reduced motion and dark mode. The profiler records the first draw, requested stop, visible control and time from opening a demo to the renderer returning. These measurements exclude physical display latency. Before public promotion, check Safari on an iPhone and Chrome on Android over a cellular connection, including the first lighting change and returning to a demo after rotating the phone.
