# What to borrow from Pascal Editor for Companion Homes

14 December 2026 · [Pascal main at d1b6ab7](https://github.com/pascalorg/editor/commit/d1b6ab781218f73050a9439492c125f069ca9118) · CI five-home branch at `ed080bb`, based on main `14e9884`

**Keep the static portal and the deterministic film renderer.** Give the public player sole ownership of rendering from the first frame. Then let a visitor operate one thing in each home. Start with Aurora’s living room because the scene already contains the two lamps the story describes.

This is a source comparison and a local CI browser experiment. I inspected Pascal’s code and asset register, without running its stack or importing any files into CI. No performance comparison between the two products is implied.

## Architecture decisions

| Area | Pascal | Companion Homes | Decision |
| --- | --- | --- | --- |
| Backend | The Next.js [scene service](https://github.com/pascalorg/editor/blob/d1b6ab781218f73050a9439492c125f069ca9118/apps/editor/lib/scene-store-server.ts) shares operations with MCP. The [local store](https://github.com/pascalorg/editor/blob/d1b6ab781218f73050a9439492c125f069ca9118/packages/mcp/src/storage/index.ts) uses SQLite. [Scene writes](https://github.com/pascalorg/editor/blob/d1b6ab781218f73050a9439492c125f069ca9118/apps/editor/app/api/scenes/%5Bid%5D/route.ts) can check a version, and an events endpoint streams changes. | Git versions HouseSpec, generated plans, family stories and camera locks. [The portal build](../scripts/build-portal.mts) publishes a redacted static subset to Cloudflare Pages. Visitors have no scene writes. | Keep read-only delivery. Consider a draft service only if multiple authors need concurrent edits outside Git. Keep those credentials out of the site. |
| Data model | [SceneDocument](https://github.com/pascalorg/editor/blob/d1b6ab781218f73050a9439492c125f069ca9118/packages/core/src/document/README.md) commits related node edits together, tracks changes and can undo them. A [detached copy](https://github.com/pascalorg/editor/blob/d1b6ab781218f73050a9439492c125f069ca9118/wiki/architecture/scene-runtime.md) can validate changes against dependencies before applying them. | [HouseBuilder](../assets/house-builder.ts) builds from nested levels, rooms and items. [ShotWorld](../assets/shot-world.ts) supplies a geometry digest for planning. [Story anchors](../assets/story/anchors.ts) resolve roles to subjects. | Add stable identifiers only to operable parts. Validate that a featured action resolves exactly once. Do not key controls by mesh order or coordinates. |
| Runtime | The [engine](https://github.com/pascalorg/editor/blob/d1b6ab781218f73050a9439492c125f069ca9118/packages/viewer/src/engine/README.md) owns the render loop, schedules work and hosts React Three Fiber. The [viewer package](https://github.com/pascalorg/editor/blob/d1b6ab781218f73050a9439492c125f069ca9118/packages/viewer/package.json) targets Three 0.187 and uses the WebGPU renderer with backend selection. | CI vendors Three r169 with WebGL. [Room Creator](../room-creator.html) starts the editor loop while the [player](../assets/viewer.ts) loads. The player already adapts pixel ratio, skips clean draws, batches meshes and manages shadows. | Adopt frame ownership and readiness tracking. A wholesale viewer swap would touch shaders, controls, story positioning and reference renders. |
| Geometry | [Plain geometry](https://github.com/pascalorg/editor/blob/d1b6ab781218f73050a9439492c125f069ca9118/packages/core/src/geometry/README.md) separates shape identity from materials, transforms and request revisions. [The compiler](https://github.com/pascalorg/editor/blob/d1b6ab781218f73050a9439492c125f069ca9118/packages/viewer/src/engine/compiler/identity.ts) can find a part after batching. The [baked GLB path](https://github.com/pascalorg/editor/blob/d1b6ab781218f73050a9439492c125f069ca9118/packages/viewer/src/components/viewer/glb-interactive.tsx) joins geometry back to interaction state by ID. | CI builds most geometry on the main thread. [Live batches](../assets/viewer-batch.ts) merge opaque geometry within existing visibility groups and keep dynamic objects separate. | First preserve the small set of interactive targets. Prototype worker-built buffers for one repeated static shape only if profiling still justifies it. Measure total bytes, transfer and first usable frame. Keep the capture tree unchanged. |
| Publishing and media | The [artifact store](https://github.com/pascalorg/editor/blob/d1b6ab781218f73050a9439492c125f069ca9118/packages/mcp/src/storage/disk-artifact-store.ts) verifies bytes by SHA-256. [Scene metadata](https://github.com/pascalorg/editor/blob/d1b6ab781218f73050a9439492c125f069ca9118/packages/mcp/src/storage/types.ts) separates graph identity from version. The [MCP view tool](https://github.com/pascalorg/editor/blob/d1b6ab781218f73050a9439492c125f069ca9118/packages/mcp/src/tools/view-scene.ts) asks an editor tab for a picture. | CI already hashes [story inputs](../scripts/story/ship/player.mts), [films](../scripts/film/lib.mts) and [Brand Studio exports](brand-studio-video-export.md). Gallery WebPs have stable names, and the build checks their presence. | Add a small preview manifest that ties each image to its house, camera lock, beat, framing settings and renderer revision. Check the output hash and fail a strict build on stale images. Validate campaign links against the published list before export. Keep Chromium and the frame-stepped render path. |

## What the startup measurements show

The player starts building in [loadHouse](../room-creator.html#L7739). While the viewer module loads, [animate](../room-creator.html#L10158) can still draw the editor scene. [Lamp preparation](../assets/fixtures.ts#L177) also queues shader compilation for night at zero delay. The [player precompile](../assets/viewer.ts#L1065) has a four-second wait limit. The [director](../assets/story/director.ts#L147) seeks to the requested beat after the player signals readiness. In 12 of 15 baseline loads, the observed compile promise resolved after that signal.

Medians in seconds across three loads per home. Each column has its own median. The last column measures when the featured “Look around” button enters the DOM. It is a proxy for the story appearing, separate from GPU presentation and input latency.

| Home | Build geometry and scene | Plan shots | Player ready flag | Featured button |
| --- | ---: | ---: | ---: | ---: |
| Lake Cabin | 2.14 | 0.32 | 7.56 | 15.47 |
| Villa Mesa Mariposa | 3.77 | 0.74 | 12.73 | 22.80 |
| Warehouse Loft | 2.64 | 0.31 | 10.21 | 15.17 |
| Aurora | 3.49 | 0.60 | 11.25 | 20.10 |
| Seraphine | 3.96 | 0.54 | 13.15 | 13.78 |

Local spec requests took 3–5 ms. Median live batching by home took 50–88 ms. These runs make lighting and frame scheduling the first things to test. They do not predict production network performance.

### Isolating the work in Aurora

I intercepted only the local page in Chromium. All four conditions used the same interception. I rotated their order across three rounds. The first change suppresses editor drawing until the viewer mounts in view mode. The second uses the existing `__fillNoWarm` test switch to skip night preparation. The switch is a diagnostic tool and would be a poor permanent default.

| Browser-only condition | Median time to featured button |
| --- | ---: |
| Current behavior | 15.65 s |
| Suppress editor drawing alone | 16.33 s |
| Skip night preparation alone | 5.77 s |
| Both | 4.46 s |

Skipping night preparation did most of the work. Suppressing editor drawing alone showed no benefit. In the first-round screenshots the only changed pixels were inside the 32 × 32 region of the animated subject marker. A separate single switch to dusk reached two animation frames in 2.31 s with the current behavior and 2.20 s with both changes. A visible stall remains. This trial cannot establish dusk performance across devices.

### Fresh browser process for each load

One paired trial per home with the current page and both diagnostic changes. The order alternated by home. These are paired observations, separate from the medians above. A fresh browser avoids sharing in-process caches. The operating system and graphics driver can retain their own caches.

| Home | Current | Both changes | Time saved |
| --- | ---: | ---: | ---: |
| Lake Cabin | 17.33 s | 4.72 s | 12.60 s |
| Villa Mesa Mariposa | 23.23 s | 6.85 s | 16.39 s |
| Warehouse Loft | 15.09 s | 4.67 s | 10.42 s |
| Aurora | 19.69 s | 6.16 s | 13.54 s |
| Seraphine | 15.31 s | 6.95 s | 8.36 s |

All five pairs reached the same intended beat with the same draw-call and triangle counts. Screenshots taken 750 ms after the probe observed a draw with the button present matched outside the animated focus marker. Lake Cabin matched pixel for pixel. Independent rounding can affect displayed differences.

**Test conditions.** Headless Chromium 154 on Intel Mesa via ANGLE, 390 × 844 CSS pixels, touch emulation, device pixel ratio 1, local static server and no network throttle. Each load opened the generated gallery destination directly. The 39 loads include 15 baseline runs, 12 Aurora comparisons, 2 dusk probes and 10 isolated runs. Timing starts at navigation. All 39 passed the requested beat and page error checks. No physical phone or live deployment was measured.

### What to implement first

1. Keep the gallery’s existing [interior preview](../scripts/build-thumbs.mts#L181) on screen through the handoff. Make the player the only view-mode renderer. Prepare the actual beat and time of day before lifting the preview. Respect explicit dusk and night links.
2. Let the first daylight scene draw and respond to input before starting optional shader work. Break later work into measured batches, cancel it on a house change and prioritize a requested lighting change. Preserve the editor and offline render behavior.
3. Use [Pascal’s readiness tracker](https://github.com/pascalorg/editor/blob/d1b6ab781218f73050a9439492c125f069ca9118/packages/viewer/src/components/viewer/index.tsx#L302) and [telemetry definitions](https://github.com/pascalorg/editor/blob/d1b6ab781218f73050a9439492c125f069ca9118/packages/viewer/src/telemetry/index.ts) as references. Record frame delivery, correct beat, control visibility and first input response separately. Keep a bounded timeout and the family page fallback. Extend [the existing profiler](../scripts/perf-player.mts) with a story-entry mode.
4. Repeat on physical iOS Safari and Android Chrome. Check the day-to-dusk transition, portrait framing, next home, deep links, reduced motion, the 31 hidden homes, and deterministic capture. Compare medians and worst runs against the same device before enabling widely.

## Make each featured moment operable

The most useful Pascal pattern is its [object action model](https://github.com/pascalorg/editor/blob/d1b6ab781218f73050a9439492c125f069ca9118/packages/viewer/src/components/viewer/selection-callout.tsx#L31). CI can pair one accessible button with a visible object in the paused shot. [Tap recognition](https://github.com/pascalorg/editor/blob/d1b6ab781218f73050a9439492c125f069ca9118/packages/viewer/src/lib/pointer-gesture.ts) is a small, dependency-free candidate for adaptation that can reject drags and multi-touch. Keep a conventional keyboard control with the same action. Restore the original state on replay, seeking or exit. Simulations should be labelled and stay local.

| Home and selected stop | What the current frame targets | First useful action |
| --- | --- | --- |
| Aurora · `living-scene` | TV stand. The two living-room pendants exist but sit outside the tested phone crop. [Lamp glow follows the hour](../assets/props/lighting.ts#L63). | Reframe for the lights. A “Movie night” control dims just those pendants and their room lighting, then restores them. Show the Home Assistant explanation and a Companion Core link. Use [pooled light behavior](https://github.com/pascalorg/editor/blob/d1b6ab781218f73050a9439492c125f069ca9118/packages/viewer/src/systems/item-light/pooled-lights.tsx) as a reference. |
| Villa Mesa Mariposa · `records-trim` | [A modelled turntable](../assets/props/office.ts#L235) with a separate platter, record and tonearm. | Spin a visibly marked record and let visitors trim an example waveform with a slider. Use original or cleared audio only after a gesture. Explain that AudioMass edits in the browser. |
| Seraphine · `office-tuning` | The grand piano in the library. | Tap the piano to search “tuning” and reveal a fictional receipt. Use a local example with no real customer information. |
| Lake Cabin · `garden-camera` | The whole deck. The spec places a telescope and has no IP-camera prop there. | Add a small original camera, adjust the shot and show a sample Frigate event with a clear indication of where the clip is stored. |
| Warehouse Loft · `loft-wall` | A room-sized box in the seating area. The story describes a poster. | Put an original print in frame and let visitors compare three prepared paper textures. Label the samples so the page does not imply a live inference request. |

**Next choices.** CI already has [a floor plan with route seeking](../assets/ui/plan-inset.ts) in its editor. Adapt [Pascal’s camera sync](https://github.com/pascalorg/editor/blob/d1b6ab781218f73050a9439492c125f069ca9118/packages/viewer/src/ui/floorplan/floorplan-navigation-sync.ts) to offer a small map inside Look around. Prefer a few named stops over a full collision and joystick system. For short social videos, borrow [the construction reveal’s timing idea](https://github.com/pascalorg/editor/blob/d1b6ab781218f73050a9439492c125f069ca9118/wiki/architecture/construction-animation.md) for an optional roof lift that exposes the Core. Drive it from [CI’s deterministic track](../assets/story/track.ts). Pascal’s normal reveal skips captures, so it would need a CI implementation.

## Asset decisions for public marketing

The [source license](https://github.com/pascalorg/editor/blob/d1b6ab781218f73050a9439492c125f069ca9118/LICENSE) and [asset register](https://github.com/pascalorg/editor/blob/d1b6ab781218f73050a9439492c125f069ca9118/ASSETS.md) have different scopes. The following decisions use the reviewed revision. Recheck the actual files and their notices when adopting anything.

| Candidate | Decision and conditions |
| --- | --- |
| Procedural parts and small TypeScript helpers | MIT. The [motion controller](https://github.com/pascalorg/editor/blob/d1b6ab781218f73050a9439492c125f069ca9118/packages/core/src/procedural-items/motion-controller.ts) illustrates reversible part motion and spin. It depends on the recipe system. Adapt the behavior to CI props. Retain applicable copyright and permission notices, credit the source at the use site and update [THIRD_PARTY.md](../THIRD_PARTY.md). CI already credits Pascal for grading, sky, fog and trim, plus the separate tree plugin for planting. |
| Switch cues | `switch_on.mp3` and `switch_off.mp3` are 1,828 bytes each. Good optional feedback in Aurora. Pascal lists nine synthesized cues under MIT. The switch pair needs both Pascal and Raphael Salaja notices. Leave sound off until enabled. |
| Poly Haven environment maps | [Meadow 2](https://polyhaven.com/a/meadow_2), [Photo Studio Loft Hall](https://polyhaven.com/a/photo_studio_loft_hall) and [Venice Sunset](https://polyhaven.com/a/venice_sunset) are listed as CC0. Try one in an offline lighting comparison. Their combined 4.59 MB would be costly on entry. Pascal itself uses them for material previews. |
| Catalog and PBR files | Exclude. Of 145 standard item model paths, only the procedural urinal has an explicit MIT exception. Skip the 144 others, additional catalog files, 302 material files, cloth preview, unlicensed icons, demo scene, other audio and hosted equivalents. The bundled piano does not have a recorded commercial grant. Keep CI’s own instrument. |
| Demo footage | The [limited media grant](https://github.com/pascalorg/editor/blob/d1b6ab781218f73050a9439492c125f069ca9118/docs/media/next-demo/LICENSE.md) covers six named-release MP4s and six GIF excerpts under CC BY 4.0. It confers no rights to the underlying scene assets or trademarks. Keep CI marketing footage original. |

**Scope.** This comparison changes no product code, assets, publication settings or deployments. No live Home Assistant, Frigate, ComfyUI, Paperless-ngx or AudioMass instance was contacted.
