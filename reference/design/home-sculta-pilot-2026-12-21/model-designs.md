# Lake Cabin and Villa Mesa Mariposa: Sculta model candidates

The eleven recipes in [the authored manifest](../../../assets/models/home-sculta/manifest.json) cover **46 existing placements: 19 in Lake Cabin and 27 in Villa Mesa Mariposa**. Counts come from the two HouseSpec source files, not a newly built scene. This is a review pilot, with no live registry or story replacement.

The eleven `.sculta` sources are **frozen**. All eleven defaults and five exact-size variants have been generated in isolated review storage using Sculta 0.4.7. Their strict watertight/manifold proofs, independent welded-edge incidence/orientation checks and unit-normal checks pass. The [generated manifest](generated/manifest.json) holds actual measurements and source checksums; its material, fit, interaction, performance and production acceptance fields remain false.

Isolated Sculta generation and review renders are authorised. **Website builds, portal generation, plans, isometric views, thumbnails and updates to the current website preview remain on hold.** The authored manifest records source contracts and target ceilings, separately from the generated manifest. Successful geometry checks do not certify native material binding, in-room fit or speed.

All dimensions are metres. Source coordinates are **X width, Y up, Z depth**, front **+Z**, bed head **−Z**. The existing native parent remains at the floor/footprint centre. Sculta's GLB exporter maps source `(X,Y,Z)` to `(X,Z,−Y)`; the isolated review loader must undo **Rx(+90°) exactly once**. Cylinders explicitly use `axis=y`; lathes rotate Z into Y. Bevels use `all`, except the barrel chair's `top_rim`, deliberately applied to its Z-height extrusion **before** rotating height onto Y.

| Source recipe | Lake | Villa | Registered default W × D × H | Geometry improvement | Triangle target ceiling / draw-call ceiling |
|---|---:|---:|---|---|---:|
| [trestle-table.sculta](../../../assets/models/home-sculta/trestle-table.sculta) | 1 | 1 | 2.00 × .90 × .76 | Eased plank top, shallow joints, connected trestles and wedges | 900 / 1 |
| [ladderback-chair.sculta](../../../assets/models/home-sculta/ladderback-chair.sculta) | 6 | 8 | .46 × .46 × 1.02 | Bowed ladder slats, eased timber and a dished rush seat | 1,100 / 2 |
| [rocking-chair.sculta](../../../assets/models/home-sculta/rocking-chair.sculta) | 4 | 2 | .66 × .92 × 1.05 | Continuous curved runners, properly raked back and eased arms | 1,600 / 2 |
| [nesting-tables.sculta](../../../assets/models/home-sculta/nesting-tables.sculta) | 2 | 5 | .60 × .65 × .50 | Rounded top edges and open, slim U sides in place of solid slabs | 1,600 / 4 |
| [round-coffee-table.sculta](../../../assets/models/home-sculta/round-coffee-table.sculta) | 1 | 1 | .90 × .90 × .42 | Rounded lathe rims, lower shelf and tapered legs | 1,600 / 1 |
| [barrel-chair.sculta](../../../assets/models/home-sculta/barrel-chair.sculta) | 1 | 0 | .78 × .78 × .76 | Closed 240° wrap, rounded upper edge and crowned seat | 1,800 / 3 |
| [mission-armchair.sculta](../../../assets/models/home-sculta/mission-armchair.sculta) | 0 | 2 | .78 × .84 × .95 | Visible joinery, eased wide arms, shaped seat and raked back pad | 2,200 / 3 |
| [rattan-armchair.sculta](../../../assets/models/home-sculta/rattan-armchair.sculta) | 0 | 3 | .80 × .80 × .80 | Closed cane bowl, rolled hoop and rounded loose cushion | 2,000 / 2 |
| [bird-of-paradise.sculta](../../../assets/models/home-sculta/bird-of-paradise.sculta) | 3 | 4 | .90 × .80 × 1.70 | Open turned bowl and separate soil; original seeded leaves/stalks retained after audit | 700 / 2 |
| [sleigh-bed.sculta](../../../assets/models/home-sculta/sleigh-bed.sculta) | 1 | 0 | 1.76 × 2.30 × 1.12 | Continuous scrolled boards, eased rails and a separate timber deck | 1,600 / 2¹ |
| [canopy-bed.sculta](../../../assets/models/home-sculta/canopy-bed.sculta) | 0 | 1 | 1.70 × 2.20 × 2.20 | Rounded posts/rails, light sag in the canopy and gathered drapes | 2,200 / 5¹ |

These are **unmeasured budget targets**, not measured savings. ¹Bed budgets cover replacement static frame/canopy pieces only; the existing bedding remains and must be included in whole-scene results. Different native material identities must remain separate even if another draw call is needed. Existing static batching may already combine many baseline parts, so fewer source nodes alone do not establish a performance gain.

**Canonical sizes and support planes.** Registered dimensions are not always the measured geometry envelope. Never scale an entire replacement to the registered box without checking the actual native instance.

- Trestle tops stay at **Y=.760**. Existing pilot variants are **w=2.6, d=.95** in Lake Cabin and **w=2.3, d=1** in Villa. The source defaults remain w=2, d=.9.
- Ladder-back posts retain the .46 m footprint and 1.02 m top. The rush-seat rim top is **.4675**. Curved slats remain inside the back posts' depth envelope.
- Rocking-chair reference bounds are X ±.330, Z ±.464 and Y **.002…1.026**. The registered height is 1.05. Keep the wood seat at **.440**, cushion crown near **.490** and crest at **1.026**. The profile is static; no rocking interaction is introduced.
- Nesting sets keep top heights **.500/.440/.380**, widths **.600/.500/.400**, depths **.450/.400/.350**, and Z centres **−.100/.025/.150**. The original internal compact rule subtracts .060 from each width. None of the seven pilot placements currently matches that rule; do not introduce a public size parameter or move their lamps.
- Round tables retain **Y=.420** and shelf top **.1325**. The two source placements use **r=.3** and **r=.4**; support both instead of placing the .45 default everywhere.
- Barrel-chair reference depth is **−.390…+.370**, not a symmetric .78 box. Keep its wrap at **.760**, seat crown near **.490**, and separate shell, cushion and plinth bindings.
- Mission arms extend beyond the registered box: measured X **±.415**, Z **−.420…+.460**. Preserve that envelope, deck top **.355**, cushion crown **.475**, arms top **.650** and post top **.950**.
- Rattan reference geometry is approximately **.758 × .720 × .700**, although the registry declares .8 × .8 × .8. Keep the low seat base **.200**, cushion nominal top **.300** and rolled rim **.700**. Do not grow it to the declared height.
- Bird-of-paradise foliage is retained unchanged from the seeded `plants2.ts`/`softplant.ts` native factory. The catalogue reference box is X ±.625, Z ±.588, Y 0…1.638; its 12-seed default envelope is different, recorded in the manifest. The trial pot uses rt=.22, rb=.18, rim **.400**, with its flared lip reaching r=.231. Soil top is **.382**. The final trial replaces pottery and soil only; do not scale or substitute the native foliage or pot parameters. The seven current placements omit `h`; the existing `h` parameter remains supported.
- Sleigh-bed measured default bounds are **1.76 × 2.44 × 1.05**, including the scrolls, rather than the registry's 1.76 × 2.30 × 1.12. The pilot uses **w=1.8**. Keep the native mattress/deck support at **.340**, head at **1.050**, foot at **.620**, and scrolls 70 mm beyond each D end. Width/depth remain native w/d parameters.
- Canopy defaults are frame **w=1.6, d=2.1, h=2.2**, with the canopy overhang reaching **1.7 × 2.2**. Preserve frame/mattress base **.360**, headboard top **.910**, post axes and the canopy's maximum **H**. Retain native w/d/h support.

**Materials and interactions.** There is no `mat`, `color`, map, light or shader authored in any recipe. Semantic node names identify the native surface binding; use exact names first, then the longest semantic prefix. For example, `wood_rush`, `wood_top_1` and `wood_deck` are distinct bindings, not permission to recolour every wood node alike.

Run the native factory first in the future isolated adapter. Keep its deterministic RNG draws, per-item colour overrides, material object identities, shader callbacks, uniforms, textures and physical mapping scale. Replace selected static child geometry only, retaining the original prop parent, names, `userData.itemType`, existing `userData.role` values, story anchors, click targets and at/rot/y transforms. Geometry-local `surfaceUv`/`surfaceTangent`, native UVs and neutral vertex shading must be carried or reconstructed from the existing rules before comparing appearance. No Sculta or WASM dependency belongs in the browser.

The native plant currently includes soil faces in its pot accumulator. The candidate deliberately emits **ceramic / soil / foliage** separately. Bind the soil to the **existing soil-face material and vertex attributes**, not a newly darkened ceramic material or shader multiplier. Resolve native face provenance before accepting this replacement. Three semantic parts are preferable to losing the existing soil appearance.

Keep the sleigh bed's distinct exposed-timber and deck materials as `wood` and `wood_deck`. Keep all three nesting top shades and their native graded decision. Preserve the rattan's existing neutral weave shading; individual woven strands are deliberately excluded. Foliage keeps its native shadow behaviour, including leaves not receiving shadows.

Both bed recipes retain **all native `layBedding` output**: mattress, quilt/duvet UVs, pillows, throws, role labels and seed consumption. The source supplies only the rigid frame and, for the canopy, its headboard, canopy and drapes. Check clearance to the actual retained bedding after generation; do not duplicate or scale bedding to hide a collision.

**Exclusions.** Core geometry, its service lid/power interactions, architecture, glazing, stairs, doors, plants outside the named bird-of-paradise, scene arrangement, artwork, app screens, story copy, camera paths and interactive objects remain outside these recipes. The pictured cactus removal is a separate house-layout change owned by the parent task. These candidates do not remove it or substitute another cactus.

**Completed geometry checks.** All eleven current source hashes match strict default exports, with **zero warnings**, exact semantic node roles, finite position/normal attributes and valid triangle indices. All defaults and five size variants also passed the parent's independent exported-triangle checks: no degenerate triangles, unit normals, and every welded edge incident to two oppositely oriented triangles. No permissive mode or relaxed budget was used. The nesting sides were repaired as continuous U profiles after the initial syntax/budget failures; the barrel and sleigh bevels were corrected to remove clamping warnings.

| Default model | Exported triangles | Draws | Geometry buffers (KiB) | Engine evaluation (ms) | CLI including startup (ms) |
|---|---:|---:|---:|---:|---:|
| Trestle table | 656 | 1 | 31.8 | 25.23 | 865.0 |
| Ladder-back chair | 480 | 2 | 20.0 | 21.35 | 492.0 |
| Rocking chair | 890 | 2 | 35.6 | 31.61 | 502.6 |
| Nesting tables | 828 | 4 | 38.0 | 18.21 | 499.7 |
| Round coffee table | 948 | 1 | 29.7 | 21.25 | 757.6 |
| Barrel chair | 892 | 3 | 25.1 | 21.99 | 1,241.9 |
| Mission armchair | 1,068 | 3 | 46.7 | 43.28 | 604.9 |
| Rattan armchair | 1,382 | 2 | 41.7 | 36.39 | 504.8 |
| Bird-of-paradise | 2,220 | 3 | 70.4 | 83.34 | 2,033.9 |
| Sleigh-bed frame | 420 | 2 | 16.0 | 20.14 | 496.7 |
| Canopy-bed static parts | 1,508 | 5 | 55.9 | 38.81 | 658.0 |

These timings are **single CPU generation samples**, not a benchmark or desktop/mobile frame-performance result. Engine evaluation excludes process startup. Raw default checks and logs are in `/tmp/ci-home-models-source-20261221/individual/proof-summary.json`; the canonical generated manifest also records the parent's separate generation timings. The five additional exact-size exports are the two trestle sizes, round-table radii .3/.4, and the 1.8 m sleigh-bed width. Each stays under its model's authored ceiling.

**Remaining review gates.** An approximate Boolean or failed strict operation still means repair the recipe; permissive mode is not an acceptance path. Check canonical support planes, actual per-instance bounds, contact/clearance to retained parts and native material identities before approving in-room replacements. Record generation time, mesh buffers, triangles and post-batching draw calls separately from frame/GPU time.

Use the established [Core review page](../core-sculta-2026-12-21/review.html) and [material review page](../featured-surfaces-2026-12-20/index.html) as the review surfaces. Preserve their existing sliders, settings and comments. Compare native/candidate with identical cameras, dimensions, house material bindings, lighting and quality. Keep a native switch, close-up and in-room views, and per-model comments; generate candidates independently of a website build. Unavailable variants should remain labelled pending, not silently fall back and report a successful candidate result.

Benchmark desktop and mobile separately in a reserved GPU slot, with warmed sequential ABBA samples and no other render worker. Count the whole room with real shadows/postprocessing and retained bedding, not only the isolated asset. Report mobile touch/CPU emulation as emulation; physical-device results, memory/load cost, median and p95 frame/GPU times remain separate. Keep any visually better but slower model behind the review switch until the measured tradeoff is approved.

**Outstanding for visual/integration review.** Matching the measured candidate bounds to each native instance, detailed clearances to retained parts, canopy thickness offsets, native soil-face extraction, texture coordinates/shading, material and interaction identity, and desktop/mobile performance remain pending. The plant's H constraint especially needs a native per-instance fit; its generated default top is 1.7 m while the catalogue's single reference seed reaches 1.638 m. No performance or visual-quality improvement is claimed from geometry tests alone. Keep measured results in the generated manifest/review report and authored ceilings in the source manifest.

## Visual audit revision

The first foliage prototype was rejected after matched desktop/mobile captures: the complete Sculta plant had 2,220 triangles versus 944 native, used roughly 6.5× the mesh buffers after attribute transfer, and exceeded native extents by 16–21 cm. The current candidate replaces **pottery and soil only** and retains all native leaves, stalks, vertex colours and shadow flags. The registered `h` parameter passes through to native foliage. Earlier foliage recipes and trial metrics are archived in the task directory, not enabled for rollout.

The review adapter transfers each original face’s affine UV/physical-UV basis, material identity and neutral vertex colours. It preserves UV seams, welds complete attribute tuples and packs normals/tangents as signed normalized 16-bit attributes; position and physical-UV precision remain float32. Unused attributes are omitted. This is offline review preparation; no Sculta code enters the browser.

## Measured review and rollout status

The current [impact table](Review.md), [matched gallery](review.html), [GPU/CPU trials](audit.json) and [all-placement checks](instance-audit.json) supersede the initial target-only notes above. All 46 placements pass isolated native-material, source-hash, exact-size, finite-attribute, camera, retained-part and ≤5 mm outward-envelope checks on desktop and mobile emulation. 68 matched renders and 6,528 valid GPU samples were recorded.

These are prototypes for review. The strongest candidates cover 22 placements. Other trials remain held where buffers or GPU time increased; the barrel-chair rim also needs shading refinement. No prototype is enabled in the public homes. Full-home performance, physical-device and WebXR checks await a requested website build.
