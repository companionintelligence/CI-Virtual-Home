# Interactive homes

The public build starts with the five entries in [showcase.ts](../assets/showcase.ts). The other 31 houses remain available in the editor and the optional `--all-homes` build. Select a gallery card to open its featured stop. Choose the plus sign or the named button. The examples run in the browser with no app credentials, customer data, external inference or live camera stream.

| Home | Stop | Action | Local example |
| --- | --- | --- | --- |
| Aurora | `living-scene` | Start movie night | Toggle the living room lights, curtains and TV in a Home Assistant scene. |
| Lake Cabin | `garden-camera` | Check the camera | Step through an illustrated Frigate wildlife event and see where the clip is stored. |
| Villa Mesa Mariposa | `records-trim` | Trim the record | Adjust the in and out points on an original sample, then play it at the turntable. |
| Warehouse Loft | `loft-wall` | Compare three proofs | Compare three prepared poster textures for a ComfyUI workflow. |
| Seraphine | `office-tuning` | Search for “tuning” | Search fictional Paperless-ngx receipts for “tuning” and expand the results. |

## Uncloud stories

Visitors can watch the [12-second films](uncloud-stories.md) from the detail view or enter the matching 3D stop directly. The comparison links lead to each app on Companion Hub. Shop Core leads to the hardware page and Download Hub to the free software.

## Player

- Only the player draws in view mode. The gallery keeps a matching interior preview in place while the player builds the first shot at its requested time of day. A four-second limit covers the final card handoff. After 30 seconds in the gallery loader a visitor can read the family story while the tour keeps loading.
- Optional lighting preparation starts when visitors approach the lighting controls. It runs in small idle batches and stops on a house change. An immediate first switch can still take several seconds on a cold driver. The editor and offline renderer retain their own lighting behavior.
- [The demo registry](../assets/story/demos.ts) binds an exact house, family and stop to a single scene target. Each demo owns its temporary meshes, materials, input handlers and audio. Closing, playing, seeking, changing lighting or leaving the home restores the scene. Use **Look around → Map** to jump to named stops. The first stop returns to the demo.
- Preview inputs and bytes are recorded in [the manifest](../portal/showcase/manifest.json). A strict five-home build rejects stale previews. Regenerate with `pnpm run portal:thumbs -- --showcase`. The renderer fingerprint covers selected source files. Bump `rendererRevision` in [showcase-manifest.mts](../scripts/showcase-manifest.mts) when the capture recipe or rendering code outside that set changes.
- Brand Studio export validates the selected homes and campaign destinations before publication. Match the `--all-homes` flag to the target site. [Seraphine’s optional portrait shot](core-reveal.md) is a separate render.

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
