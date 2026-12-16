# Showcase geometry QA

## Results on 14 December 2026

All five interactive stops and their Companion Core close-ups passed the strict geometry check in Chromium 154 on EGL. The audit checked 479 objects with 1,105 support rays. All 20 rubber feet landed on their designated furniture at 0 mm measured gap. No support exceptions or collision candidates remained at any priority. Each product silhouette was fully visible in its tour close-up.

| Home | Mesh parts | Objects checked | Visible Core pixels / silhouette | Before | After |
| --- | ---: | ---: | ---: | ---: | ---: |
| Aurora | 2,720 | 131 | 8,803 / 8,803 | 10 | 0 |
| Lake Cabin | 2,255 | 73 | 9,961 / 9,961 | 21 | 0 |
| Villa Mesa Mariposa | 3,256 | 107 | 7,270 / 7,270 | 19 | 0 |
| Warehouse Loft | 2,293 | 37 | 7,532 / 7,532 | 3 | 0 |
| Seraphine | 6,057 | 131 | 5,345 / 5,345 | 32 | 0 |
| **Total** | **16,581** | **479** | **38,911 / 38,911** | **85** | **0** |

Of the original 85 findings, 84 concerned placement, spacing or size. These included the kitchen run in Lake Cabin, the dining curtains against the sideboard in Seraphine and the cabinet near the loft’s north wall. One was a floor assignment error. The villa's chandelier hangs from a high roof over the ground floor, beyond the footprint of the upper slab. The detector now checks for intervening floors before assigning that fixture to the upper storey. The ceiling probe still checks canopy contact independently.

The five house specs also pass with zero errors and zero warnings. Nine outdoor rooms had been tested against the interior footprint. Ten villa items fell outside undersized room rectangles. The revised plan separates the porch from the garage apron, uses actual deck and terrace dimensions and keeps all furnishings at their existing coordinates. Explicit outdoor rooms use lot boundaries at grade and need a supporting deck or architectural feature above grade. The [regression tests](../scripts/test-outdoor-bounds.mts) also check that misplaced items, unsupported upper rooms and indoor footprint violations are still caught.

## What changed in the shots

- **Seraphine** — The lamp intersected the west window trim by 33 mm and its base extended 30 mm beyond the desk. A first adjustment left only 382 of 7,095 Core pixels visible in the old close-up. The final arrangement puts the lamp on the left, turns the shade inward and leaves the Core on the right. The probe at X −10.15 m, Z 1.07 m lands on the writing desk. The built-in shelves now clear each other and the freestanding shelf clears the dividing bookcase.
- **Aurora** — The movie-night pendants ended 815 mm below the slab. Their drops now meet it, the TV console clears the moving curtain and the study printer sits on a cabinet clear of the wall.
- **Lake Cabin** — The chair back passed through the desk by 163 mm. The corrected rotation, pull-out distance and casters bring the chair to floor level and clear the desk. The desk and monitor leave the product in view.
- **Villa Mesa Mariposa** — A 20 mm overlap between the lamp and record player is gone. The rug stops before the dresser foot. The turntable now carries a record and the filmed trim follows the original sample.
- **Warehouse Loft** — The desk clears the wall, the task chair rolls on casters and both bedside lamps sit on flat tops.

The original five-film [portrait renderer](../scripts/render-uncloud.mts) independently compares the case against an isolated render at frames 270, 315 and 359 of each [Uncloud story](uncloud-stories.md). It omits the decorative desk glow from the silhouette. A cropped, missing or more than 1% obscured case fails the render. All 15 measured frames had zero blocked pixels and clear edges at 360 × 640. Review the finished videos separately for transitions, text and movement.

## Repeat the audit

Use Node 22.15 or newer, the project dependencies, Playwright Chromium and an existing compiled checkout. On a Linux host with EGL, run these commands from the repository root. Omit `PORTAL_GL=egl` to use the portal harness defaults.

```sh
PORTAL_GL=egl node --experimental-strip-types scripts/audit-showcase-geometry.mts
PORTAL_GL=egl node --experimental-strip-types scripts/audit-showcase-geometry.mts --house seraphine,aurora --strict
PORTAL_GL=egl node --experimental-strip-types scripts/audit-showcase-geometry.mts --json > /tmp/showcase-geometry.json
node --experimental-strip-types scripts/test-geometry-detectors.mts
```

The default run prints measured support exceptions, Core visibility and P1/P2 collisions as each home finishes. Use `--json` for all ranks, dimensions, mesh labels, world coordinates, ray hits, camera frames and input hashes. Progress goes to stderr. The script freezes the compiled JS, editor HTML, house specs and tracks in memory at startup so another build during a run cannot change the next house. Check the build hash and individual spec hashes before comparing runs. The track warning compares the baked spec hash with the current house file. A changed builder can still invalidate camera composition with an unchanged spec.

The normal run is informational. `--strict` returns 1 for a stale camera spec, a collision at any priority, any support exception, less than 90% Core visibility in the plug-in shot or an empty Core silhouette.

## Reading the measurements

* The existing [collision engine](../scripts/review/collide-lib.mts) compares per-mesh hulls after the builder places, rotates and dresses the house. Its standard contact threshold is 10 mm with larger allowances for resting, mounted and tucked objects. A second pass adds hard contacts over 5 mm involving lamps, surface props or the Core, excluding foliage, rugs and leads. Existing trim and mounting allowances can still apply. Close wall hits may be merged. A depth is a separation distance for the worst mesh pair, not a suggested translation of the entire object. Curved, concave and soft meshes need visual review.
* Positions are world X/Y/Z in metres, with Y up. IDs use zero-based level indices and rounded world X/Z. The JSON retains finer placement in `a.at` and `b.at`. The top-level `at` on a collision is the centre of the overlapping bounds. Resolve the authored item by room and type, since the built transform can differ from the JSON.
* Support checks use the lowest solid parts within 1 mm of the bottom. Rays pass through the centres of their bottom vertices, including all four Core feet. Core rays only accept the assigned supporting piece. Floor rays consider floors, rugs and decks. Surface props also consider furniture. The overhang estimate uses the outside vertices against the rectangular face hit by the ray, so a small decorative block can produce a warning on a larger table. Check the reported host. A missing ray hit means no eligible support was detected.
* Positive gaps mean air. Negative values mean penetration. The tolerance is 5 mm on surfaces and 15 mm on floors. When a rug is first, `gap_mm` measures to the pile and `hard_gap_mm` measures to the next non-rug floor hit. Only suppress an embedding warning if the hard floor is within tolerance. A deep hard contact or absent underlying hit keeps the warning. Ceiling fixtures use an upward ray to the underside of the slab, ceiling or roof. This check includes back faces on single-sided surfaces. Anchors buried in the slab are recorded without an alarm. Complex roofs, cantilevers and internal parts of one furniture group can escape these checks.
* The two views are the gallery beat and the `ftue-plug-in` rest pose on the family's baked 16:9 track. At 960 × 540, an object-ID render counts visible pixels. A contact is marked near a camera when each object occupies at least four pixels within a 25 × 25 square around the projected overlap. P1 means that test passed or the pair involves the Core or its supporting furniture. P2 covers other lamp and desktop contacts. P3 covers remaining candidates. Pixel counts indicate exposure, not proof that the seam itself is visible. The complete scene is compared with the isolated Core for the close-up. These are static geometry checks with walls up, without interface overlays, dynamic doors, mobile camera shifts or a full video sweep.
