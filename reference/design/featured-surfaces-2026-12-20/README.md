# Featured-home surface upgrade

**[Open the live material review](http://127.0.0.1:8938/reference/design/featured-surfaces-2026-12-20/materials.html)** · [Before/after gallery](index.html) · [Furniture table](furniture-impact.md) · [Measured impact](impact.md)

Scope: **Lake Cabin, Aurora, Winthrop (`seraphine`), Warehouse Loft (`studio-loft`) and Villa Mesa Mariposa**. The review uses the requested Winthrop label for `seraphine`; the separate pending naming/copy changes are not part of this PR. IDs stay unchanged. These five showcase homes are the allowlist. `?surfaces=0` gives the baseline; `?surfaces=1` enables the upgrade only on an allowlisted home. Other homes, offices and the background neighbourhood keep their existing rendering. Families, copy, apps, interactions, scene layout and authored camera routes are unchanged.

## Surface strategy

| Surface | Treatment | Live material texture lookups |
|---|---|---|
| Authored colour + normal PBR pair | Preserve the authored maps and their alignment untouched, including existing brick, boards, tile and mortar | Existing shader path |
| Flat wood grain, wood planks, brick, siding or stone without an authored pair | Generate colour, normal and roughness together from the same periodic height/mask in `assets/surface-coupled.ts` | **Two total**: colour + packed normal/roughness |
| Flat, unpatterned finishes | Add fine grain from `assets/surface-noise.ts`; RGB holds normal and alpha holds roughness, with projected-pixel filtering | **One fine-grain sample** |

The coupled shader reuses the normal texture's alpha for roughness rather than sampling a third map. The separate RG8 `roughnessMap` remains available for export and inspector previews, but is an unused live shader sampler. The lookup counts above describe material surface maps, not lighting, shadows or the entire viewer pipeline. Generated channels share physical UVs, period and rotation; colour markings and relief cannot drift onto unrelated patterns. UV0 remains available for existing artwork and screen content. Authored PBR pairs receive no added macro pattern or fine-grain overlay.

Generation is **128 × 128 on desktop and mobile**, except the **Core powder coat: 256 × 256 desktop, 128 × 128 mobile**. All generated height, mask, colour, normal and roughness fields are truly periodic, including wrapped height derivatives and staggered joints. A library option permits 128/256 for experiments; it does not change these live defaults.

`assets/surface-noise.ts` defines all 13 deterministic physical presets. `createSurfaceNoiseLibrary().get(kind, options)` accepts seed, period and grain spacing in metres, height amplitude in metres, normal strength, roughness variation, resolution and `microOnly` / `joints`. Roughness is compensated by the exact quantized mask mean to preserve the intended average.

| Preset | Intended use |
|---|---|
| wood-grain | Solid timber, shelves, table and desk parts |
| wood-planks | Timber floors and board surfaces |
| brushed-metal | Steel, brass and directional metal grain |
| fabric-smooth | Fine linen, bedding and towels |
| fabric-rough | Upholstery, curtains and rugs |
| plastic | Moulded parts, controls and equipment cases |
| powder-coat | Core enclosure and painted metal |
| brick | Fired masonry and mortar |
| stone | Stone, mineral surfaces and concrete |
| siding | Board cladding and panelling |
| paint | Walls, trim, plaster and painted casework |
| ceramic | Glazed tiles, basins and pottery |
| leather | Leather/hide upholstery, with fine irregular pores |

Paint/plaster, ceramic and leather are the three additional presets. Authored chair, sofa and stool parts use the explicit mesh `userData.surfaceRole='leather'` classification; small dressing props retain their authored material-role names so warm brown upholstery cannot fall through to timber grain. Leather uses fine irregular pores. Future additions worth considering are rubber, clearcoat and cork. Transparent materials, water, foliage, emitting lights and screens retain their purpose-built rendering. The featured property and its assets receive the finish work; the neighbourhood is unchanged.

## Geometry and runtime cost

Static furniture now uses a bounded two-segment finish across boxes, cylinder/frustum rims, open lampshades, partial shells, bent tubes and merged components. `assets/surface-bevel.ts` retains the 2.5–6 mm world-radius box policy, capped by physical thickness. `surface-bevel-cylinder.ts` preserves open mouths with thin inward walls and reports actual tapered-rim radii separately from their trim budget. `surface-bevel-tube.ts` finishes exposed tube ends and reconstructs connected rocking-chair runners as continuous sweeps without interior caps. `surface-bevel-compound.ts` handles individual closed convex slabs/struts rather than taking a hull of a complete chair. Original triangle planes verify containment, including quantized rotated pieces and legacy inward end fans. `surface-bevel-sweep.ts` keeps the openings and original angular chords of circular chair wraps. Lathe profiles preserve hollow vessels and sampled soft bodies while finishing proven sharp joins.

The pass retains sampled cushions, bedding and cloth instead of adding polygons to already soft surfaces. Solid glass furniture receives geometric bevels while its optical material stays intact. Screens, art, light lenses and zero-thickness sheets are intentional exclusions. Landscape names such as “Bed edging” are not furniture. `furnitureFinish` reports eligible meshes and every remaining hard component; partially changed compounds cannot silently count as complete. Geometry stays on the original meshes, retaining materials, vertex colours, UV0 and material groups. Shared physical coordinates keep colour, normals and roughness aligned through fillets; tube/sweep/lathe parts retain their continuous physical UV fields.

Curved and tapered fillets can cut a source extremum inward. The audit keeps raw local bounds deltas and measures world expansion and shrink separately. Outward movement is limited to 1 μm numerical tolerance and must have a source-volume or explicit open-shell envelope proof. Acute convex corners derive an inward bound from the nearest emitted point to every source corner; no trim may exceed two effective radii. Unbounded acute pieces remain explicit failures. These geometry checks are separate from the unchanged GPU guard: max(1.5 ms, 15%) overhead at fixed cameras, buffers, shadows and postprocessing.

The reference Core refinement in `assets/core-enclosure.ts` uses **30% smaller vent-hole diameters**, opaque depth-writing perforation masks, internal shadow casting off, and a flush power-button surround with a recessed cap. The chassis dimensions, retained internals, ports and interaction API stay intact. Removing the previous button protrusion is distinct from the furniture bevel's bounds check.

Libraries are cached per renderer, with mipmaps, linear normal data and anisotropy capped at 4. Generated textures and geometry are created during setup, with no per-frame generation. Shared shader programs and uniforms retain batching and existing shader patches, cloning, lighting and roof fades. Fine-grain normal frames are computed once from physical UVs and transformed correctly through batching, including mirrored furniture. Square-preset rotation moves into the vertex shader and period/rotation share one uploaded uniform. The fine-grain layer filters by projected pixel footprint, skipping unresolved grain while retaining resolved close detail. Authored colour/normal pairs and matched wood/brick/plank/siding/stone patterns retain their existing mapping and texture budgets. Outdoor vegetation keeps its authored materials instead of receiving furniture grain.

This has a real setup and memory cost. The complete final run measures 0.44–0.97 s of one-time surface setup on desktop and 1.79–3.99 s with 4× CPU throttling in mobile emulation. Added visible geometry, including physical UVs and precomputed normal frames, is 4.20–10.12 MiB per home/view. These costs are separate from frame timing and are not full page-load or time-to-interactive measurements. Textures, fillets and frames are generated once; the shader texture budgets and quality settings are unchanged. Exact per-home values are in [impact.md](impact.md).

## Local material review

Open [materials.html](http://127.0.0.1:8938/reference/design/featured-surfaces-2026-12-20/materials.html), also linked prominently in the gallery header. Choose any of the five homes; the sidebar is its actual material inventory, including materials that retain special rendering, rather than a list of only the 13 presets. Search/filter, select a material, inspect the colour/normal/roughness previews and focus it in the home.

The live API is `assets/material-review.ts`, mounted with `?materialReview=1`. The primary **Normal strength** slider controls the actual authored/matched normal or fine-grain shader layer. Additional detail is shown only when a separate base normal exists. Roughness, texture size and rotation update supported material values/uniforms. Fine grain is no longer incorrectly reported as unavailable. Texture size and rotation apply uniformly to all matching colour, normal and roughness channels, including matching material clones, so the maps stay aligned. Unsupported controls are hidden. Every material reports normal coverage and actual new, authored curved, sharp or unsupported geometry uses with world bevel radii. **Macro close-up** uses a review-only macro camera; **Surface light** adds optional unshadowed grazing light. Normal focus restores the native near plane. Tour lighting, story camera paths and interactions are unchanged. Legacy fine-grain settings migrate into the primary slider without discarding saved notes or statuses. Restore defaults resets the selected material. The local preview hides tour overlays, keeps a compact scene visible beside mobile controls, and chooses an indoor, less obstructed focus position where possible. Overview returns to the home overview; Open home opens the full tour controls.

Each material has a comment and **Draft / Needs changes / Approved** status. Settings and comments persist in browser storage. The local review server also accepts `POST /__material_review`, saving `reference/design/featured-surfaces-2026-12-20/material-feedback.json` and mirroring `material-feedback.json` to the Desktop review folder. Use **Save review** to confirm the project save; **Export JSON / Import JSON** transfers the complete review. These settings and comments are **local review data only**: saving or approving a review does not publish production materials or modify authored defaults.

Desktop review folder: [`/home/liam/Desktop/Featured home surfaces - 2026-12-20`](</home/liam/Desktop/Featured home surfaces - 2026-12-20>). The persistent viewer site is in its `site/` subfolder. The custom server serves the review URL prefix from the canonical repository folder, while home/viewer assets come from the Desktop site. Its live links require HTTP rather than `file://` modules. `Start material review.sh` in the Desktop folder opens the review and can restart its local server. The running preview uses the transient user service `ci-home-material-review.service`, which survives closing a terminal. To stop it, run `systemctl --user stop ci-home-material-review.service`.

## Evidence and limits

[benchmark.json](benchmark.json) and [render-audit.json](render-audit.json) contain the complete final [benchmark-furniture-final.json](benchmark-furniture-final.json) / [render-audit-furniture-final.json](render-audit-furniture-final.json) run. Every home/profile measures both its unchanged primary walkthrough and its Core/furniture view in balanced ABBAABBA order, with **120 timer-query samples per version/view**. No historical case or selected sample replaces a final result. Geometry, setup, memory, raw samples and actual gates are available in the JSON.

**All 60 full-scene captures, all 20 GPU view checks and all five furniture-completeness checks pass.** Lake Cabin mobile measures **11.87 → 12.17 ms** for the walkthrough and **16.41 → 17.06 ms** for the Core/furniture view. The guard is unchanged: max(1.5 ms, 15%) overhead. The former failing and interrupted runs are retained. See [furniture-impact.md](furniture-impact.md) for the five-home table.

Earlier candidates, including the packed run and its confirmation, remain available for comparison. Baseline timings vary between runs. Earlier rechecks do not replace any case in the new complete run; the former failure remains historical evidence. [material-review-audit.json](material-review-audit.json) records the independent desktop/mobile slider, alignment, persistence and import/export checks.

Git contains the current 60 scene captures, 40 furniture comparisons, 20 material macros and current source/final audit reports. Reports are stored as lossless `.json.gz` files (the raw benchmark exceeds GitHub’s 100 MB file limit); `build-report.py` reads either form without changing any samples. Earlier experimental/failing runs remain in the local Desktop packet and are not included in this PR. Private reviewer comments, saved settings and local inventories are ignored.

All **60 matched before/after captures** remain available across the five homes, two profiles and three views. Core-orbit pairs are primary because they show the Core and desks clearly; the whole-home orbit is the overview. Walkthrough captures are technical references using the existing fixed route/camera. Lake Cabin's walkthrough at `t=.45` shows a blank wall in both versions: it is a stable timing frame, not a useful material preview. Cameras were not changed to improve the comparisons. Existing brick colour/normal alignment is preserved; the visual review observed no pattern mismatch.

Timing uses the actual viewer pipeline, including depth, shadows and postprocessing, with adaptive resolution and animation frozen in QA mode. Full-frame draws and rendered triangles sum the render passes; scene triangles describe geometry. Standard A/B/B/A trials use 30 warm-up frames and 30 samples per trial; an extended case declares its override. GPU timer median/p95 are separate from CPU command-submission median/p95. A `gpuWallproxy` result, if present, is labelled separately; it is not GPU timer data. There are no FPS claims.

Mobile means **390 × 844, DPR 2, touch emulation and 4× CPU throttling on the Intel host GPU**, not a physical phone. The report includes the actual recorded renderer. Physical-phone and full WebXR validation remain outstanding.

Live added texture-format bytes are exactly `after.memory.packedNormalRgbaMipBytes + after.memory.coupledPbrMapBytes`: fine-grain packed RGBA8 maps plus the coupled **albedo + packed-normal** maps, including mip levels. Separate roughness previews/exports and potential library totals are excluded. These are format-based byte estimates, not measured driver memory. UV bytes are already in geometry bytes and must not be added again. Shared existing textures, environment maps, render targets and retained CPU data make total browser memory larger. Portable GLB export must bake shader detail into normal/roughness textures; shader hooks are not glTF material data.

## Reproduce

From the repository root, CPU checks and compilation:

```bash
pnpm run build
node --experimental-strip-types --test scripts/test-surface-noise.mts scripts/test-surface-coupled.mts scripts/test-surface-bevel.mts scripts/test-featured-surfaces.mts scripts/test-surface-tangents.mts scripts/test-material-review-cpu.mts scripts/test-surface-primitives.mts scripts/test-surface-bevel-cylinder.mts scripts/test-surface-bevel-tube.mts scripts/test-surface-bevel-compound.mts scripts/test-surface-bevel-lathe.mts scripts/test-surface-bevel-tray.mts scripts/test-surface-bevel-partial.mts
node --experimental-strip-types scripts/audit-featured-surfaces.mts --self-test
pnpm run typecheck
node --experimental-strip-types scripts/build-portal.mts --out "$HOME/Desktop/Featured home surfaces - 2026-12-20/site" --featured-only
```

The running persistent preview is managed by the transient user service `ci-home-material-review`; check it with `systemctl --user status ci-home-material-review`. For a fresh manual launch when the service is not already serving port 8938, leave this running in another terminal:

```bash
python3 scripts/material-review-server.py --site "$HOME/Desktop/Featured home surfaces - 2026-12-20/site" --mirror "$HOME/Desktop/Featured home surfaces - 2026-12-20"
```

Browser and GPU checks, after the built site and server are ready:

```bash
PORTAL_GL=default node --experimental-strip-types scripts/audit-featured-surfaces.mts --parent-ready --benchmark-core --repeats 2 --out-suffix furniture-final
PORTAL_GL=default node --experimental-strip-types scripts/test-home-demos.mts --dir "$HOME/Desktop/Featured home surfaces - 2026-12-20/site"
PORTAL_GL=default node --experimental-strip-types scripts/test-material-review.mts --url http://127.0.0.1:8939/reference/design/featured-surfaces-2026-12-20/materials.html
```

The material-review test uses an isolated server/review copy on 8939, refuses live 8938 writes, and writes `material-review-audit.json` and its UI captures. Before replacing main results, preserve the previous complete report pair and its captures. Additional runs use the audit's `--out-suffix <name>`; a confirmation declares `--repeats 2` for 120 samples per version, retaining the original run as well. Do not alter guards or discard failing samples.

Refresh the inspection swatches and report after the final results:

```bash
node --experimental-strip-types scripts/build-surface-swatches.mts
python3 reference/design/featured-surfaces-2026-12-20/build-report.py
```

The swatch script makes enlarged inspection images; those preview image dimensions do not change live 128/256 generation budgets.

The refreshed review adds **20 scene macro renders** (wood and Core for each home/profile) in `renders/material-details/`, with raking-light, material, coverage and camera metadata in `material-detail-renders.json`. These show real default/restored materials under optional diagnostic lighting. The Core normal-strength check compares actual rendered pixels with the normal enabled and disabled, restoring settings afterward.

Final verification: **224 CPU checks, TypeScript, canonical-style lint, ten desktop/mobile tour cases and ten material-review cases pass**. UI tests use an isolated review copy on port 8939 and block writes to the live review on 8938. Live user feedback is excluded from this git packet; the existing local review files are preserved. The 40 matched furniture studio renders in `renders/furniture-details/` compare the previous textured build with these completed fillets; all camera, lighting, asset and shader-clone proofs are recorded in its manifest.

`surface-bevel-partial.ts` finishes both rims and exposed cut outlines on half-round tables, sleigh beds and partial chair shells. The annular chair wall stays thin and preserves its open front; the half-solid uses only its missing planar cut face as a closure before convex filleting. UV0, material batches and mirrored/nonuniform hierarchies have CPU coverage. `surface-bevel-tray.ts` keeps hollow tray floors and curved plans while rounding exposed convex rims.
