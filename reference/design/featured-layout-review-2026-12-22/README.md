# Featured home layout review — 2026-12-22

Open [index.html](index.html) directly from this directory or its Desktop mirror. The selectors, finding filters, room jumps and tables work offline via file URLs; no server, browser automation, external library, or network request is required. Standalone SVGs live below svg/<home>/<level>/, including each level overview and every room, even empty ones. Open an SVG directly for native tooltips and up/down level links.

Generated 2026-12-22T03:39:07.878Z from CURRENT source files. This run contains **87 rooms, 99 SVGs, 851 footprints, 66 suspected findings affecting 65 items, 197 intentional supported/tucked relationships, and 127 recorded camera stops**. Counts are review signals, not a quality score.

| Home | Levels | Rooms | Footprints | Suspected findings | Flagged items | Intentional overlaps | Camera stops | Source hash stale? |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| lakecabin | 2 | 16 | 140 | 12 | 9 | 25 | 23 | yes |
| mesamariposa | 2 | 18 | 188 | 20 | 21 | 52 | 25 | yes |
| aurora | 3 | 22 | 227 | 18 | 18 | 52 | 22 | no |
| seraphine | 2 | 18 | 225 | 16 | 17 | 52 | 27 | no |
| studio-loft | 3 | 13 | 71 | 0 | 0 | 16 | 30 | no |

## Rerun after the Lake Cabin curtain/art patch

From the repository root:

```sh
node --experimental-strip-types scripts/review-home-room-plans.mts
```

This refreshes ONLY reference/design/featured-layout-review-2026-12-22/** and mirrors the complete standalone directory to:

    /home/liam/Desktop/Featured home layout review - 2026-12-22

Use --no-desktop to omit the mirror. No content/houses/*.plan.json, source HouseSpec, model, application/frontend bundle, index, bake, casting, thumbnail, server, source hook or reporter is changed. The only bundle is the geometry-helper inspection bundle in a fresh /tmp/ci-room-plan-source-* directory, using installed esbuild on the CPU. No browser or GPU is launched. Input hashes are checked again before output writes; a concurrent source edit fails with a rerun instruction.

## Geometry and red flags

Red means **suspected review item**, never a proven triangle/mesh intersection. Every affected furniture footprint is red and references one or more stable finding IDs in findings.csv and review.json. SVG labels are room.item numbers in source order; full IDs prefer authored id/dk keys and otherwise use the type and source index. Transform-only fixes preserve IDs. Source JSON pointers are in the inventory. Inserting/reordering unkeyed items can change their fallback IDs. H / HC mark hero surface/chair footprints derived from the current hero source assembly, including its surface-to-wall cable shift and tucked-chair position.

Dimensions, offsets and oriented plan polygons come from live sizeOf/itemObb/corners, including measured bounds and honoured sizing parameters. Architecture uses perimeterEdges, actual partition segments (including both door and doors[] cuts), openingFrames (including explicit edgeZ and feature openings), source houseStairs/stairSolids, and slabHoles. Room rectangles are semantic selection bounds and are not substituted for actual walls. Stairs show source flights/treads, clearance zones, UP/DOWN destinations, and links to adjacent level overview SVGs. Room camera paths are clipped to the room bounds; level sheets provide context beyond each room. Footprints at a room edge are allowed to remain visible in the crop to reveal crossing/adjacent items.

Checks use oriented SAT overlap >30 mm plus vertical-envelope overlap >30 mm, wall penetration >45 mm, a conservative 600 mm approach zone on each side of a door, conservative source-side leaf sweep envelopes, the source stair keep-outs (normally 1.6 m), slab openings, furniture outside level support bounds, surface host/height/overhang, and source artIssues/openingFrames wall/window/trim/curtain checks. Curtain target tests use the actual facing wall and glazing span within 350 mm; full-curtain rods ending >120 mm below a matched opening head are review advisories (side/partial panels may be intentional). Door swing drawings infer the builder default where the spec does not identify a side/hinge; they are illustrative clearance envelopes.

A monitor on a desk or ornament on a table is not automatically a collision: host group, actual bottom/top height (35 mm tolerance) and oriented containment (25 mm tolerance) are checked. Supported child/host pairs and metadata-approved chair/stool tucks are listed separately. Authored elevated blankets/cushions/toys whose centres lie on seating or a bed, and dress-registry entry shoes contained under a console, are recorded as intentional furniture dressing; the enclosing box includes the seat back or under-table void. Other elevated objects are not blanket-exempt. Kids-desk support height uses source kidsDeskTop at the child position rather than the organiser height. Rugs and ceiling fixtures are excluded from generic pair collisions. A rug in a stair keep-out is labelled rug-edge-stair-advisory: a potentially intentional walkable surface whose edge/grip/transition warrants inspection, not a solid-furniture collision. Metadata-approved tucks are advisory layout allowances, not proof of component clearance. Wall art is checked with the source art layout function and its actual mounting convention; cafe-curtain vertical extent follows its rod-height/lift behavior. Generic collision tests include cross-room pairs on the same level, not just items sharing an authoring room.

## Camera provenance and limits

- **lakecabin**: content/families/chaudhry.bake.json; 23 stops, 3 cuts; STALE source hash — current layout/anchors differ from the stored bake. Source SHA a4259f8c2d71f657e36575512704204d875908d1e169ec874f7502d371938bec; bake spec SHA 67ac22dd2e375b62c3f720272a8a7aa3e5f67f3b7899554181d63af0d7d88a38.
- **mesamariposa**: content/families/iyer.bake.json; 25 stops, 2 cuts; STALE source hash — current layout/anchors differ from the stored bake. Source SHA eb48c8bf72ebb9fee89151fde55940110c81cedd7e73d1edc1ed6d674ec0402a; bake spec SHA 7defde57a3fca91834022cd1a6e87196738f45c51ad5aad73b186f0718799314.
- **aurora**: content/families/halvorsen.bake.json; 22 stops, 2 cuts; HouseSpec byte hash matches the bake. Source SHA 584979c3759ed99e207879355b5c39ce07eaffd4d8a00dc912fce55b5645d31a; bake spec SHA 584979c3759ed99e207879355b5c39ce07eaffd4d8a00dc912fce55b5645d31a.
- **seraphine**: content/families/brennan.bake.json; 27 stops, 3 cuts; HouseSpec byte hash matches the bake. Source SHA 4a78ff242898ea0e1824b39d4dc90f9a43af0d7b0e24c2e37c0e8e48fc21db95; bake spec SHA 4a78ff242898ea0e1824b39d4dc90f9a43af0d7b0e24c2e37c0e8e48fc21db95.
- **studio-loft**: content/families/valdivia.bake.json; 30 stops, 0 cuts; HouseSpec byte hash matches the bake. Source SHA aaf0921ccba9b795c2f2f215e87b6ff74e62383b229dc6c769f09fc74fe1d410; bake spec SHA aaf0921ccba9b795c2f2f215e87b6ff74e62383b229dc6c769f09fc74fe1d410.

The generator evaluates each EXISTING track with current source trackFrameAt at 16:9, at no more than 0.125 s between samples. Plan displacement samples over 25 mm and run endpoints are retained. Stop numbers are chronological beat-rest indices; exact eye/target coordinates and rest times appear in the table/JSON. Small blue dots mark exact eyes; numbered circles and furniture labels may be offset by leader lines for readability. Runs remain separate at segment boundaries; their end samples use the left-hand frame (1 microsecond before the boundary), so a cut cannot add a jump line to the previous run. Recorded cuts are crosses, never fabricated route connectors. The route is never rerouted or rebaked. Missing room stops remain explicitly empty.

Path level projection uses current footprint/room XY bounds, floor elevations and heights, choosing the plausible level nearest a 1.5 m eye height. This is a display classification of recorded points, not new camera motion. Exterior runs are dashed on the ground overview. Named anchor levels are also retained in the stops table. A matching HouseSpec hash does not verify world/role/helper hashes or current camera clearance. No camera-obstacle red flag is inferred merely from a stale recorded route.

This is a source-envelope review: it does not build rendered furniture, integral decor, feature meshes, generated site planting, exact curtain folds, chair caster adjustment, or full hero monitor/device internals. Source hero primary surfaces/chairs are included; headless Core placement is represented by the recorded camera anchor data, not an invented device footprint. Broad furniture/foliage envelopes, partially open objects, a bookcase partition’s detailed profile, or valid under-stair storage can generate conservative red flags. Structural safety, accessibility, navigation, actual material renders and mesh/camera intersections require separate review. A zero-finding room is not certified clear.

## Evidence and verification

- review.json: full inventory, oriented polygons, heights, walls/openings/stairs, camera path samples/stops/provenance, thresholds and finding evidence.
- findings.csv: stable findings with reasons and item IDs.
- source-inputs.json: source/bake/helper file SHA-256 hashes used for this run.
- SVGs: scalable, standalone, no raster images, scripts, fonts, external resources or frontend dependency.
- index.html: embedded light inventory/stop/finding data; local relative image links; no fetch calls.

The generator validates input stability, unique item IDs, and every finding-to-item reference before writing. Final artifact checks and CPU visual inspection are recorded separately in VERIFICATION.md. Parent may rerun this generator after further source patches; regenerate this directory as a unit so the index, sheets, hashes and CSV remain consistent.
