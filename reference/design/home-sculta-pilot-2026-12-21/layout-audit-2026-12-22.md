# Layout audit: Lake Cabin and Villa Mesa Mariposa

Requested 2026-12-22 handoff; source edits and CPU checks performed 2026-12-21. This is a source geometry audit for the parent's isolated rendered review, not a rendered sign-off.

## Scope and preservation

Only `content/houses/lakecabin.json`, `content/houses/mesamariposa.json` and this new note were edited. The comparison baseline is the dirty working copy at task start, **not HEAD**. There are 18 changed room items: four deck furniture items, one leaner mirror and 13 art groups. Only `at`, `rot` and `y` changed. No item was added, removed, resized, retyped, reordered or moved between rooms. All other JSON values compare equal, including `src`/`dk`, motifs, app/story references, IDs, hero, entry, openings, site paths, deck and shot metadata.

The telescope stays exactly at **[7.2, -6.35], rot 200°**. Its Chaudhry story-role anchor remains on the same item and coordinates. Mesa's first-bedroom and first-kids-art role/ordinal targets retain their item identity and order. Their art transforms change as listed below; camera fit still needs the parent's isolated audit. No plans, casting, story bakes, models, compiled runtime assets or website outputs were regenerated. No browser or GPU was launched.

## Method and limits

- CPU helper bundled directly from current TypeScript into a temporary directory, resolving internal `.js` imports back to their `.ts` sources. No repository build. Sources: [room-geo.ts](../../../assets/room-geo.ts), [wall-art-layout.mts](../../../scripts/wall-art-layout.mts), [arch-plan.ts](../../../assets/arch-plan.ts), [room-dress-hosts.ts](../../../assets/room-dress-hosts.ts), [measured.ts](../../../assets/props/measured.ts), [softkit.ts](../../../assets/props/softkit.ts), [windows.ts](../../../assets/props/windows.ts), [features.ts](../../../assets/features.ts), and the telescope/mantel builders in [room-creator.html](../../../room-creator.html). Existing plans were read only as secondary context; source geometry drives the results.
- Metres; `at=[x,z]`, Y up, rotations in degrees. Heights are relative to the storey's floor. Frame bounds use `sizeOf` and centre/top mounting semantics. All 28 art groups have a complete wall run and pass the current `artIssues` checks. Their runtime `snapWallMount` result is identical to the saved source pose.
- Openings use `openingFrames`, which respects `edgeZ`. Check the frame against the opening's full elevation and its declared surround width, with a **50 mm conservative trim allowance** where no surround is declared, plus **70 mm separation**. This default is an audit allowance, not a new measurement of the trim. A short clearance is reported separately from a physical glazing overlap.
- Full curtains include the rod/finials, both panels and the entire intervening envelope: measured width `w+0.104`, depth 0.13, Y 0.02 through `h+0.052`. Café curtains use width `w+0.1`, depth 0.094, hem `y+h-clamp(h-0.5,0.3,0.75)-0.015` and rod top `y+h+0.019`. Thus the explicit short café heights are used, rather than the catalogue's default vertical box. Checked every art group against every curtain on the same level, including perpendicular corner cases; no curtain envelope intersections were found before or after.
- Deck evidence is conservative oriented footprint geometry, including the telescope's offset, not just distances between item origins. Positive pair values are shortest rectangle distances; negative values are separating-axis penetration, **not negative distances or measured triangle intersections**.
- Surface review projects furniture/dressing into each frame's elevation within 0.6 m in front of its wall plane. Flag pairs lacking 100 mm horizontal **and** vertical separation; these are visibility/setback risks, not automatically mesh collisions. Use actual mantel-item shelf dimensions, and check the separate full-height fireplace feature breast. Beyond that 0.6 m band, occlusion by a tall canopy or foliage is a rendered-review question. Seeded flower/plant meshes and final silhouettes have not been certified by these bounds.

## Lake Deck

Two western rockers share the nesting tables; the third sits east of the fixed telescope. The chairs face the lake with modestly different headings. The table is adjacent to seats rather than under the tripod.

| Stable item index / type | Before at / rot | After at / rot |
| --- | --- | --- |
| 0 telescope | [7.2, -6.35] / 200° | [7.2, -6.35] / 200° (unchanged anchor) |
| 1 rocking-chair | [6.2, -6] / 190° | [4.75, -6.75] / 190° |
| 2 rocking-chair | [7, -6.8] / 170° | [5.8, -7.45] / 180° |
| 3 rocking-chair | [7.9, -6] / 150° | [8.7, -6.75] / 160° |
| 4 nesting-tables | [7, -5.85] / 0° | [5.7, -6.4] / 0° |

Native measured local footprints: telescope X **[-0.238, 0.454]**, Z **[-0.566, 0.526]**; rocker X ±0.330, Z ±0.464; nesting set X ±0.300, Z ±0.325. The telescope therefore has an X offset of 0.108 m and Z offset of -0.020 m. The frozen Sculta rocker reference is 0.66 × 0.9293 m in plan, slightly deeper than the native catalogue box; the guard below covers that difference.

| Pair (indices above) | Before | After | After with rocker sweep allowance and pilot guard |
| --- | ---: | ---: | ---: |
| 0 ↔ 1 | 0.1998 | 1.4749 | 1.4641 |
| 0 ↔ 2 | -0.6016 | 0.5505 | 0.4730 |
| 0 ↔ 3 | -0.1353 | 0.7573 | 0.6488 |
| 0 ↔ 4 | -0.4881 | 0.5935 | 0.5821 |
| 1 ↔ 2 | 0.1280 | 0.4200 | 0.3832 |
| 1 ↔ 3 | 0.7931 | 3.0766 | 2.9873 |
| 1 ↔ 4 | 0.0944 | 0.2444 | 0.2076 |
| 2 ↔ 3 | 0.3806 | 2.1743 | 2.1109 |
| 2 ↔ 4 | 0.1107 | 0.2610 | 0.1010 |
| 3 ↔ 4 | 0.0822 | 2.2312 | 2.1685 |

The last column expands every footprint by 5 mm on every local side, and each rocker's fore/aft extent by another 150 mm. This is a clearance allowance, not a simulated rocking animation. All ten pairs remain separated; the smallest guarded gap is **0.101 m** between the forward western rocker and the tables. Tripod-to-chair guarded gaps are at least **0.473 m**; tripod-to-table guarded gap is **0.582 m**.

All five footprints fit inside the existing 6.1 × 3.5 m deck, X **[3.4, 9.5]**, Z **[-8.25, -4.75]**. The closest furniture-to-deck-edge setback is 0.331 m at the eastern rocker; the northern rocker has 0.336 m to the lake edge. These edge margins are retained geometry, not a new railing or edge-safety certification.

A straight **1.2 m walking strip** X **[3.4, 6.5]**, Z **[-6.0, -4.8]** connects the boardwalk/door side to the west/south telescope approach without crossing any footprint. The old first rocker entered that strip. The west-edge passage is **0.944 m** wide. The narrow house-side strip across the *entire* deck is **0.863 m** after (0.633 m before), limited by the unchanged telescope. There is **not** a universal 1.2 m route behind the telescope. The boardwalk, deck-door and telescope anchors stay fixed.

## Changed wall art and related mirror

Pose columns are **at / rot / y**. A number under y is the mounting origin, not the top edge. The mirror move opens a solid patch for the orbital print while retaining the mirror's original height and `src`/`dk`.

| Home / level / room / stable index | Art or related prop | Before pose | After pose |
| --- | --- | --- | --- |
| Lake Cabin / l1 / Dining / 10 | stone-balance | [-8.712, 0.515] / 90° / 1.549 | [-8.712, 0.35] / 90° / 1.549 |
| Lake Cabin / l1 / Lake Hall / 2 | landscape | [7.2, -0.578] / 180° / 1.529 | [7.2, -0.578] / 180° / 1.69 |
| Lake Cabin / l1 / Lake Hall / 9 | orbital | [3.088, -4.01] / 90° / 1.549 | [4.65, -0.578] / 180° / 1.549 |
| Lake Cabin / l1 / Lake Hall / 10 | leaner-mirror | [4.18, -0.743] / 180° / floor | [3.55, -0.743] / 180° / floor |
| Lake Cabin / l1 / Study / 1 | gallery-wall | [3.795, -0.422] / 0° / 1.469 | [3.95, 2.912] / 180° / 1.469 |
| Lake Cabin / l1 / Study / 5 | mountains | [4.48, 2.912] / 180° / 1.479 | [4.03, -0.422] / 0° / 1.479 |
| Lake Cabin / l2 / Master Bedroom / 11 | paper-cut | [8.412, -0.625] / 270° / 1.549 | [8.412, -0.75] / 270° / 1.549 |
| Villa Mesa Mariposa / l1 / Conservatory Dining / 18 | sun-study | [-7.745, 3.578] / 0° / 1.549 | [-8.25, 3.578] / 0° / 1.549 |
| Villa Mesa Mariposa / l1 / Living Room / 16 | paper-cut | [-7.745, 3.422] / 180° / 1.549 | [-5.078, -1.4] / 270° / 1.549 |
| Villa Mesa Mariposa / l2 / Primary Bedroom / 10 | story-frog | [-10.412, 0.395] / 90° / 1.434 | [-10.412, 0.56] / 90° / 1.565 |
| Villa Mesa Mariposa / l2 / Primary Bedroom / 11 | city-blocks | [-7.605, 1.122] / 180° / 1.549 | [-7.5, 1.122] / 180° / 1.549 |
| Villa Mesa Mariposa / l2 / Kids' Room / 3 | story-whale | [-4.912, 3.824] / 90° / 1.612 | [-4.912, 3.924] / 90° / 1.612 |
| Villa Mesa Mariposa / l2 / Kids' Room / 10 | story-frog-rana | [-1.478, 5.01] / 270° / 1.559 | [-1.478, 4.85] / 270° / 1.559 |
| Villa Mesa Mariposa / l2 / Guest Bedroom / 5 | geometric | [-1.322, 3.511] / 90° / 1.459 | [-1.322, 3.511] / 90° / 1.54 |

Concrete clearance changes:

| Location / obstruction | Before evidence | After evidence |
| --- | --- | --- |
| Lake Hall orbital / west window selected by `edgeZ:3` | Frame Z [-4.38, -3.64] crosses glazing [-4.20, -3.50] by **0.560 m**, with overlapping heights. The old art checker did not see this window. | Relocated to the solid south partition; full frame X [4.28, 5.02] fits left of the doorway's cut at X 5.50. Mirror now ends at X 3.83, leaving **0.450 m** horizontally. |
| Lake Hall landscape / console flowers | Frame bottom 1.229; catalogue jug top 1.265: **36 mm elevation overlap** despite 28 mm normal gap. | Bottom **1.390**, giving **125 mm** above the measured flower envelope; still 105 mm if a 20 mm vertical variation allowance is applied. |
| Lake Study gallery / corner bookshelf | Gallery X [3.115, 4.475] projects **0.320 m** over the bookshelf, whose top is 1.600; gallery bottom 1.109. Sliding right enters the parked study-door envelope. | Gallery moves to S with **0.220 m** glazing gap / **0.130 m** after declared trim. The smaller mountains canvas takes N, starts at X 3.755 and clears the bookshelf's X 3.435 edge by **0.320 m**. Both clear the current door sweep check. |
| Lake Study mountains / S window trim | Only **0.095 m** to glazing, **0.005 m** after the declared 90 mm surround. | Canvas moves to solid N wall. Its replacement gallery on S has **0.130 m** to the trim. |
| Lake Dining stone-balance / W window | Glazing gap **0.115 m**, audit trim gap **0.065 m**. | **0.280 m** glazing / **0.230 m** audit trim gap. |
| Lake Master Bedroom paper-cut / E window | **0.155 m** glazing / **0.105 m** audit trim gap. | **0.280 m** glazing / **0.230 m** audit trim gap. |
| Mesa Living paper-cut / fireplace feature breast | Art X [-8.115, -7.375]; breast X [-7.700, -5.900], Z [3.010, 3.430]. **0.325 m** of frame width is behind the full-height breast, not merely above its shelf. | Moves to E partition, Z [-1.770, -1.030], with **0.180 m** to the existing triptych. Frame X [-5.118, -5.078] is at least **0.782 m** east of the breast's X envelope. |
| Mesa Conservatory sun-study / room-item mantel shelf | Shelf top **1.210**, frame bottom **1.269**: only **59 mm** above it, with lateral overlap. | Frame ends at X **-7.880**; the actual 1.9 m shelf starts at **-7.750**, giving **0.130 m** sideways clearance while retaining the six-foot top. |
| Mesa Primary story-frog / W window and bedside globe | **0.120 m** glazing / **0.020 m** after declared trim. Frame bottom 1.039 vs lamp top 1.060: **21 mm elevation overlap**. | **0.285 m** glazing / **0.185 m** trim gap; bottom **1.170**, **0.110 m** above the lamp. |
| Mesa Primary city-blocks / canopy | **0.045 m** sideways from measured canopy envelope at X -8.020. | **0.150 m** sideways. |
| Mesa Kids story-whale / house-bed | **0.050 m** sideways. | **0.150 m** sideways; still **0.497 m** from the W window's declared trim. |
| Mesa Kids story-frog-rana / easel | **0.040 m** lateral projection overlap; frame bottom clears measured easel top by **0.094 m**. | **0.120 m** lateral clearance, retaining the same height. |
| Mesa Guest geometric / bedside globe | **0.0295 m** above the lamp. | **0.1105 m** above the lamp. **0.063 m** side clearance to the headboard remains; see follow-up below. |

## Complete art inventory: windows and full curtain envelopes

All 14 art groups in each home were checked, including unchanged ones. Window values below are the closest **horizontal trim separation on the mounting wall** before → after (overlapping heights); “solid” means the checked backing run is an interior partition, not a window-bearing perimeter wall. Curtain values are shortest conservative plan-envelope distances before → after to any treatment on the same level; Y was checked as well. “None on level” is explicit inventory absence, not a fabricated clearance. Values are rounded to millimetres here; calculations used unrounded geometry.

### Lake Cabin

| Level / room / index / art | Window trim gap, before → after | Closest full curtain gap, before → after |
| --- | --- | --- |
| l1 / Living Room / 7 / tidal-lines | solid → solid | 7.676 → 7.676 |
| l1 / Dining / 10 / stone-balance | 0.065 → 0.230 | 4.761 → 4.610 |
| l1 / Kitchen / 10 / city-blocks | 0.155 → 0.155 | 3.404 → 3.404 |
| l1 / Lake Hall / 2 / landscape | solid → solid | 11.741 → 11.741 |
| l1 / Lake Hall / 9 / orbital | -0.610 → solid | 7.513 → 9.422 |
| l1 / Study / 1 / gallery | solid → 0.130 | 8.443 → 10.467 |
| l1 / Study / 5 / mountains | 0.005 → solid | 11.169 → 9.020 |
| l1 / Study / 6 / botanical | 0.105 → 0.105 | 13.315 → 13.315 |
| l1 / Study / 7 / sun-study | solid → solid | 12.521 → 12.521 |
| l1 / Stair Hall / 0 / line | solid → solid | 8.292 → 8.292 |
| l1 / Stair Hall / 2 / woven-grid | solid → solid | 8.564 → 8.564 |
| l2 / Master Bedroom / 11 / paper-cut | 0.105 → 0.230 | none on level → none on level |
| l2 / Landing / 2 / arches | solid → solid | none on level → none on level |
| l2 / Nursery / 14 / story-moon | 0.135 → 0.135 | none on level → none on level |

### Villa Mesa Mariposa

| Level / room / index / art | Window trim gap, before → after | Closest full curtain gap, before → after |
| --- | --- | --- |
| l1 / Conservatory Dining / 18 / sun-study | solid → solid | 2.182 → 1.680 |
| l1 / Living Room / 10 / mountains | solid → solid | 5.169 → 5.169 |
| l1 / Living Room / 16 / paper-cut | solid → solid | 2.207 → 5.172 |
| l1 / Kitchen / 14 / contour-hills | solid → solid | 3.419 → 3.419 |
| l1 / Entry Hall / 3 / sunburst | solid → solid | 3.537 → 3.537 |
| l1 / Entry Hall / 7 / sunburst | solid → solid | 6.504 → 6.504 |
| l1 / Stair Hall / 1 / gallery | solid → solid | 5.124 → 5.124 |
| l2 / Primary Bedroom / 10 / story-frog | 0.020 → 0.185 | none on level → none on level |
| l2 / Primary Bedroom / 11 / city-blocks | solid → solid | none on level → none on level |
| l2 / Kids' Room / 3 / story-whale | 0.597 → 0.497 | none on level → none on level |
| l2 / Kids' Room / 10 / story-frog-rana | solid → solid | none on level → none on level |
| l2 / Upper Lounge / 7 / orbital | 0.215 → 0.215 | none on level → none on level |
| l2 / Guest Bedroom / 5 / geometric | solid → solid | none on level → none on level |
| l2 / Guest Bedroom / 10 / woven-grid | solid → solid | none on level → none on level |

## Heights, outcomes and remaining review

**25 of 28** art groups retain the 1.8288 m target within 0.3 mm, preserving the prior millimetre-rounded mounts. Three deliberate exceptions clear existing objects without resizing art or moving interactive furniture:

| Frame | Bottom | Top | Above 1.8288 m target |
| --- | ---: | ---: | ---: |
| Lake Hall landscape | 1.3900 | 1.9900 | 0.1612 |
| Mesa Primary story-frog | 1.1700 | 1.9600 | 0.1312 |
| Mesa Guest geometric | 1.1705 | 1.9095 | 0.0807 |

| CPU check | Lake before → after | Mesa before → after |
| --- | ---: | ---: |
| Current unmodified `artIssues` findings | 0 → 0 | 0 → 0 |
| Correctly located opening / trim-setback findings | 3 → 0 | 1 → 0 |
| Physical frame behind fireplace feature breast | 0 → 0 | 1 → 0 |
| Full curtain-envelope intersections | 0 → 0 | 0 → 0 |
| Surface/furniture pairs under the 100 mm projected setback screen | 2 → 0 | 7 → **1 retained** |

These counts do **not** mean that the original homes were issue-free: the original checker missed the window and fireplace conflicts, trim margins and projected furnishings. The remaining 63 mm guest canvas/headboard gap is real positive geometry separation but below this audit's 100 mm review threshold. Parent should inspect it, the bedside lamps, the primary canopy's sightline (its envelope begins about 0.65 m from the frog-print plane), seeded flowers/plants, and the deck edge/rocking silhouettes in the isolated views. No new curtain collision was invented to explain these edits.

Validation completed:

- `node --experimental-strip-types scripts/validate-house-spec.mts content/houses/lakecabin.json content/houses/mesamariposa.json`: both **0 errors, 0 warnings**.
- Source CPU assertions: 28 complete wall-backed mounts; saved mounts unchanged by runtime wall snapping; corrected opening and feature checks; full curtain envelopes; all deck pairs separated, also with the stated rocker/pilot allowances; deck footprint support; reserved 1.2 m walking strip; unchanged telescope anchor.
- Baseline deep comparison: exactly 18 changed items / 25 changed transform fields, all other JSON values and array order equal. Existing shared dirty files were not edited by this task.
- Existing plan/world and story bakes predate this patch. The built-world matching audit `scripts/audit-wall-art.mts` would compare against those stale plans and insists on the six-foot target for every frame; it is not used as evidence for these deliberate height exceptions. No rendered audit or full-home camera/interaction sign-off has been performed here.

## Shared script proposals for parent (not edited here)

1. In `artIssues`/opening discovery, use `openingFrames` or `edgeFor` consistently with the builder, respecting `edgeZ`. The Lake W window at line X=3 currently gets assigned to the X=-8.8 wall by the plain `edgeForOpening` lookup.
2. Check full curtain elevations/widths, including finials, even when the frame and curtain have different stand-off depths. Use explicit café `h`/`y` rather than the default measured vertical box; handle adjacent-wall corners. Preserve the fact that this task found no actual curtain-envelope intersections in the two existing layouts.
3. Treat fireplace feature breasts as occupied wall spans through their actual height; checking only room items misses Mesa's buried paper-cut print. Separately account for the room-item mantel shelf's style-specific width/top.
4. Keep a surface/elevation setback check for flowers, lamps, bookcases and tall beds; allow a small upward candidate range when six feet cannot clear the obstruction. Report height exceptions explicitly rather than forcing a false uniform-top success. Preserve art group order, type, motif and `dk`.
5. Keep this patch as reviewed source input during the isolated render. `planHomeArt` removes/recreates `art@1` prints and tries only the six-foot height; refreshing it now can discard the reviewed placements. A later dress bake can also replace the mirror's `dress@1` transform. The shared planner should incorporate these checks before either refresh is used to regenerate these homes.

## Snapshot provenance

The before hashes identify the already dirty JSON content captured at task start; the after hashes identify this patch's reviewed JSON. Checks use the current source contracts, not HEAD or a new website build.

| Home | Before SHA-256 | After SHA-256 |
| --- | --- | --- |
| lakecabin | 67ac22dd2e375b62c3f720272a8a7aa3e5f67f3b7899554181d63af0d7d88a38 | 69183bd0691507d36c84e1d3c45c90200a1283975b0b014fef0f215fbb9b97b8 |
| mesamariposa | 50b7504e01594eb5cd2b7c30ce153553fb5522490757e088b18a4efd0f296663 | 79c4249211e14b4f94bd241550656b618f12b32f6b75dc639d12c68b4a61db0a |

## Canonical checker follow-up (2026-12-21)

Saved `scripts/wall-art-layout.mts` and `scripts/test-wall-art-layout.mts`; this section is appended to the existing audit. **No house JSON was edited during this follow-up.** The reviewed JSON hashes remain those listed above. Earlier measurements remain the original audit snapshot; the canonical trim policy below is more complete than that snapshot's 50 mm default allowance.

- Opening checks now use `openingFrames`, keyed by actual side and wall line, respecting `edgeZ`. The old `run.windows` list is replaced, so a window assigned to the wrong edge cannot create a phantom violation there. Envelopes are cached only for the lifetime of one room analysis, covering repeated planner candidate checks.
- Rectangular window envelopes include native 70 mm casing, 100 mm stool horns and the 95 mm apron drop, plus declared surround widths/defaults, wider sills and stone/brick header extents. They require another **70 mm clearance**. Tall low-sill glass keeps its native casing-free geometry. Special arched/pediment-head silhouettes are outside this bounded fix; this is not a complete architectural collision checker.
- Regular and café curtains use their full measured width/depth, including finials and both panels. The checker projects that envelope through **-50 to +350 mm** of the art's mounting plane with **70 mm** lateral/vertical clearance, covering stand-off and perpendicular corners while excluding the opposite wall face. Café curtain vertical bounds now use their actual explicit rod height/lift and drop, rather than the catalogue's default height. Other blind/shade types retain their existing checks.
- The existing six-foot art target, planner candidate policy, room-item order/type IDs and source transforms are not changed by this checker patch. The three reviewed height exceptions remain accepted. Full-height fireplace features and the 63 mm guest-headboard review item remain outside these opening/curtain checks.

CPU validation:

- `node --experimental-strip-types --test scripts/test-wall-art-layout.mts`: **10/10 pass**. Five focused regression groups cover correct/phantom `edgeZ` walls (also with cached room analysis), horizontal/vertical/default/declared trim, curtain finials/stand-off/opposite-face controls, perpendicular corners and café heights. All five fail against the saved old checker and pass against the patch. The original planner/idempotence/seed tests still pass.
- The remaining two tests read the reviewed homes without modifying them: **Lake Cabin 14/14**, **Villa Mesa Mariposa 14/14** art groups pass. A separate `/tmp` bundle resolving internal `.js` imports to current TypeScript confirms both results. It also confirms that restoring the old Lake Hall orbital pose **in memory only** changes the historical result from `[]` to `['window or glazing overlap']`.
- Tightest relevant Lake window example: the unchanged Study botanical frame has **195 mm** to glazing and **75 mm** to the full 120 mm declared-surround/sill envelope, leaving **5 mm beyond the 70 mm rule**. The moved gallery has 100 mm to that envelope. Mesa's moved primary frog print has **155 mm** to its full 130 mm surround/sill envelope. These are conservative rectangular-envelope margins, not rendered measurements.
- Read-only old/new comparison: **36 homes / 435 art groups**. The two required homes pass; **22 newly reported findings in 16 other homes** are listed below. All 20 window findings have positive bare-glazing gaps (95–185 mm); they concern trim or separation margins, not newly observed bare-glass intersections. The two curtain findings are projected envelope conflicts. No other home was moved or refreshed.
- Bundles, old-checker regression copies and comparison JSON/logs were emitted only under `/tmp/wall-art-checker-20261222-_g3a_4qh/`. No website/model/plan/story builds or GPU/browser work ran.

Other-home findings for parent triage only; indices are zero-based and unchanged:

| Home / level / room / index | New finding | Bare glazing horizontal gap (mm) |
| --- | --- | ---: |
| bgfamily / l1 / Study / 6 | trim / separation margin | 130 |
| bgfamily / l2 / Upper Landing / 7 | trim / separation margin | 165 |
| bghouse-olcia / l2 / Living & Dining / 6 | trim / separation margin | 95 |
| cocoon / l1 / Stair Hall / 2 | trim / separation margin | 115 |
| cutestarter / l1 / Kids Corner / 8 | trim / separation margin | 125 |
| epiphany / l1 / Den / 8 | curtain projection | — |
| flowerycottage / l1 / Kitchen / 11 | trim / separation margin | 185 |
| gardennook / l1 / Bedroom & Nursery / 14 | trim / separation margin | 95 |
| mirage / l2 / Living Salon / 2 | trim / separation margin | 105 |
| modernhouse-nora / l1 / Living Room / 12 | trim / separation margin | 115 |
| modernhouse-nora / l1 / Stair Hall / 3 | curtain projection | — |
| modernhouse1 / l1 / Library Lounge / 17 | trim / separation margin | 115 |
| modernhouse1 / l2 / Kids Room / 14 | trim / separation margin | 165 |
| neweco / l3 / Primary Bedroom / 3 | trim / separation margin | 125 |
| onestory / l1 / Dining Room / 12 | trim / separation margin | 125 |
| palms / l2 / Guest Bedroom / 5 | trim / separation margin | 110.5 |
| palms / l2 / Primary Bedroom / 8 | trim / separation margin | 135 |
| riverbend / l2 / Guest Bedroom / 10 | trim / separation margin | 96.5 |
| seraphine / l1 / Living Room / 8 | trim / separation margin | 145 |
| seraphine / l2 / Girl's Room / 11 | trim / separation margin | 155 / 145 |
| seraphine / l2 / Boy's Room / 7 | trim / separation margin | 170 |
| starter18k / l1 / Family Bedroom / 12 | trim / separation margin | 165 |

## Lake kitchen rods and stair-art follow-up (2026-12-21)

Saved a bounded Lake Cabin JSON update and two CPU geometry regressions in `scripts/test-wall-art-layout.mts`. The canonical checker itself is unchanged in this follow-up. Villa Mesa Mariposa, furniture/model types and transforms (including all patio furniture), existing room-item order/type IDs, app/story/path/interaction metadata, stairs and architecture are unchanged. One new curtain is appended at Kitchen item **18**; the original curtain items remain **16/17**, retaining their `src`, colour and `dk`. No Sculta manifest, cooker, model data, plan, casting or bake was edited. No house refresh planner, website build, renderer, browser or GPU was run.

### Three matching kitchen curtains at the actual window heads

`openingFrames` resolves all three clerestories to **N wall Z=-4.4**, at X **-6.15, -5.05, -3.95**, each W=0.95, sill=1.50, H=0.70, top=**2.20 m above the ground-floor origin**. That level is world Y=0.40, so the opening heads are world **Y=2.60**. The third opening has real wall backing even though the kitchen's sketched room bounds end at X=-4; no room bounds were changed.

The café prop's `h` is its local rod height and controls cloth drop; `y` lifts the whole prop. Retain **h=0.805** (305 mm drop) and set **y=1.395**, giving **y+h=2.20** at every head. Set all three cloth widths to **0.950** and centre them on their windows, so the full **1.050 m** rods/finials have **50 mm** gaps. Simply copying an old 1.062/1.063 m width into the third slot would overlap the adjacent rod. All retain colour `#dbccb8` and Z=-4.316, 4 mm inside the wall's interior face.

| Kitchen item / dk suffix | Before at / w / y | After at / w / y |
| --- | --- | --- |
| 16 / windows:0 | [-6.194, -4.316] / 1.063 / 1.045 | **[-6.150, -4.316] / 0.950 / 1.395** |
| 17 / windows:1 | [-5.006, -4.316] / 1.062 / 1.045 | **[-5.050, -4.316] / 0.950 / 1.395** |
| 18 / windows:2 | absent | **[-3.950, -4.316] / 0.950 / 1.395** |

CPU construction of the actual `cafeCurtain` geometry confirms, for all three: rod centre **world 2.600**, finial top **2.619000**, cloth-envelope bottom **2.279919**, and full depth **0.094499 m**. The cloth shell reaches about 0.081 mm below the semantic hem (world 2.280); the regression explicitly allows that finite thickness. Previously the rod centres were **world 2.250**, 350 mm below the heads. New full-geometry horizontal bounds are **[-6.675,-5.625]**, **[-5.575,-4.525]**, **[-4.475,-3.425]**. Both adjacent gaps measure **0.050000 m**, exceeding the 25 mm rod-envelope requirement. None of the three native curtain bounds intersects another kitchen item's conservative bounds; intentional window coverage is excluded from that obstacle check.

### Stair frames: complete native world geometry

Used current `houseStairs`/`stairPlan` and instantiated `createStairBuilder.build` directly with Three.js on the CPU, applying the exact world placement used by `structure-build.ts`. No screenshot-based height guesses or floor-plan-only collision test:

- Base **[1.4, 0.4, -0.9]**; two closed flights, each **7 risers, 1.68 m run, 1.40 m rise**, width 0.90 m. First flight heads 0°; return flight begins at plan **[2.4,0.78]**, world Y=**1.80**, heading 180°.
- Turn landing X **[0.95,2.85]**, Z **[0.78,1.68]**, walking top **world Y=1.80**. The top/nosing mesh actually extends to X **[0.94,2.86]**, Z **[0.77,1.69]**. Upper step-off is at **[2.4,3.2,-0.9]**; this is distinct from the intermediate landing beside the paintings.
- Built **47 mesh parts**, including every tread/riser, all four stringer/spandrel extrusions, the landing/base/nosing, **four inclined handrails and eight newels**. Inclined return rails reach **world Y=4.116901**; upper newels reach **4.200000**. These are included even though they extend above the lower storey's floor-plan footprint/height.

The original south triptych envelope (world Y **[1.529,2.229]**) crossed the actual landing/base/nosing bounds. The original east woven-grid envelope (world Y **[1.669,2.229]**, Z **[0.245,0.985]**) crossed the return stringer/newel bounds. Raising that woven print above the overlapping return-start newel at Y=2.80 with 100 mm separation would put its top at **3.46**, above the upper slab's **3.015** underside (`3.2 - .185`, structure-build.ts); the inclined rail makes retaining that span less feasible. It therefore moves along the same east wall to a clear span beyond the flight and is raised above the turn landing.

| Stair Hall item | Before at / rot / y | After at / rot / y | New world Y span | Minimum full stair-part-box gap |
| --- | --- | --- | --- | ---: |
| 0 / triptych | [2,1.722] / 180° / 1.479 | **[2,1.722] / 180° / 1.860** | **[1.910,2.610]** | **110.000 mm** (landing top/nosing) |
| 2 / woven-grid | [2.922,0.615] / 270° / 1.549 | **[2.922,1.290] / 270° / 1.930** | **[2.050,2.610]** | **122.020 mm** (first return tread) |

Both frame tops are **2.210 m above the ground-floor origin**: deliberate **+0.3812 m** exceptions to 1.8288 m. Existing art sizes, motifs, rotations and identities stay intact. The previous Lake Hall/Mesa height exceptions are unchanged; **23/28** groups still retain the six-foot target. The already-corrected Lake Hall orbital print is untouched.

Clearance proof uses **each of the 47 native mesh-part AABBs separately**, including all rail/newel geometry, against conservative full-frame world bounds. Separation from those enclosing boxes proves separation from their contained meshes; it does not claim an exact triangle distance. All **14 Lake art groups** pass. Expanding both every stair-part box and every frame by **5 mm** still leaves **100.000 mm** for the triptych and **107.931 mm** for woven-grid, and at least 100 mm for every other Lake art group. The retained Living Room tidal-lines frame is 120.337 mm from the unexpanded landing-nosing box. Old poses are explicit positive intersection controls in the regression, preventing a vacuous pass that omits the stair or handrails.

### Validation and source handoff

- `node --experimental-strip-types --test scripts/test-wall-art-layout.mts`: **12/12 pass**, including the new native-curtain and complete native-stair regressions. The previous opening/trim/corner/café and two-home checks still pass.
- An independent helper bundles current TypeScript **in memory**, then repeats the native geometry checks and canonical art/curtain checks: **Lake 14/14, Mesa 14/14; all 28 pass**. Helper, geometry report and log are under `/tmp/lake-curtain-stair-20261222-rpb0fziu/`; no compiled source bundle or model was emitted into the repository.
- Plain source validation: both homes **0 errors / 0 warnings**. Baseline comparison confirms only two existing curtains and the two Stair Hall art transforms changed, plus one appended curtain; every other Lake item and root metadata value is identical. Mesa JSON remains byte-identical.
- The rods intentionally override the café recipe's previous half-window mounting. Do not run a dress/art refresh to produce the reviewed render: it could discard these explicit source placements. Prior reports of other-home trim/curtain findings remain reported only; no additional homes were edited or claimed issue-free.

Latest Lake Cabin JSON SHA-256: `14823f3872e5b7ba3b7d641b51878e8113c6504f4b0527ec7302d7a3b3f597c0` (supersedes the earlier Lake snapshot hash only).


## Final three-frame follow-up: hood and parked doors (2026-12-22)

Saved **only three decorative art poses** in the two home JSONs. Inspected the parent's existing `scenes/audit.json` and `desktop-mesamariposa-art-04-sculta.png`, `desktop-mesamariposa-art-07-sculta.png`, `desktop-lakecabin-art-13-sculta.png` under `/tmp/ci-home-models-fix-20261222/`. Native CPU factories supply the physical bounds below; no new render, browser, GPU, build, planner, bake, Sculta/model data, manifest or PR operation ran. Mesa art06 is unchanged. No script/test was changed by this follow-up.

| Capture / source item (zero-based) | Old at / rot | Saved at / rot | Retained y / top above level |
| --- | --- | --- | --- |
| Mesa art04 / l1 Kitchen 14, contour-hills | [-1.478,2.585] / 270° | **[-1.478,5.585] / 270°** | 1.549 / 1.829 m |
| Mesa art07 / l1 Stair Hall 1 | [-1.322,0.980] / 90° | **[-1.322,-1.250] / 90°** | 1.509 / 1.829 m |
| Lake art13 / l2 Landing 2, arches | [1.078,2.525] / 90° | **[2.922,0.600] / 270°** | 1.579 / 1.829 m (world top 5.029) |

All three retain dimensions, motifs/seeds, source identities, item indices and the existing millimetre-rounded six-foot top target; no new height exception. A baseline deep comparison restoring only these `at`/`rot` values reproduces both complete previous JSONs exactly. Furniture/models, curtains, final stair-art poses, stories, app/interaction/path metadata, room order and architecture are unchanged.

### Native fixture and door evidence

Bounds below use world **[xmin,ymin,zmin]–[xmax,ymax,zmax]**, metres. Door construction repeats `structure-build.ts` partition transforms, native `createInteriorPartitionWall`/`createParametricWall` and kit parameters, including the actual +90° rotation of along-Z partitions. Swept bounds include every native leaf, panel and handle vertex over the **continuous 0° to -172°** motion: analytic sine/cosine extrema, not only closed/parked samples. Clearances use conservative full-frame envelopes against these enclosing bounds; they are lower bounds on mesh separation.

- **Mesa range/hood:** range **[-2.115,0.000,2.340]–[-1.470,0.926,3.100]**; hood **[-2.132,1.500,2.340]–[-1.620,2.100,3.100]**. Old frame **[-1.507040,1.269,2.215]–[-1.478,1.829,2.955]** has **615 mm horizontal / 329 mm vertical overlap in the installed hood's wall elevation**, explaining the hidden print. Actual native boxes have a positive **112.960 mm** X stand-off, so this is an installed-fixture obstruction, not a claimed mesh intersection. Saved frame **[-1.507040,1.269,5.215]–[-1.478,1.829,5.955]** is beyond the appliance elevation: **2.115 m Z separation**, conservative 3D clearance **2.117458 m** to hood / **2.142632 m** to range. Its backing run is Z **[5.150,6.000]**, with **65 mm / 45 mm** full-frame end margins.
- **Mesa art07 / Utility partition 4:** parked leaf bounds **[-1.322281,0.025,0.196869]–[-1.166380,2.065,0.995346]**; continuous sweep **[-1.322500,0.025,-0.600316]–[-0.499684,2.065,0.995346]**. Old frame's box overlaps the parked box, but native per-mesh convex SAT found **no positive parked-leaf intersection**. Moving it is visual polish permitted by the parent's latest instruction. New native frame **[-1.322,1.189,-1.530]–[-1.282,1.829,-0.970]** clears the entire sweep by **369.684 mm**.
- **Lake art13 / bathroom `bath-l2`:** parked leaf **[1.077719,3.225,1.846869]–[1.219702,5.265,2.546319]**; continuous sweep **[1.068,3.225,1.149638]–[1.800362,5.265,2.546319]**. Original canvas actually penetrates native door mesh parts: SAT depths **4.594 / 8.276 mm**. New native canvas **[2.878,4.529,0.250]–[2.922,5.029,0.950]** clears that entire sweep by **1.095975 m**. Nearby Master door sweep **[3.068,3.225,-1.800316]–[3.900316,5.265,-0.204654]** is the tighter door constraint: **477.521 mm** clearance. Canvas bottom **world 4.529** is above all Lake stair geometry (max **4.200**), while the retained complete 47-part stair regression still passes for all 14 Lake art groups.
- **Mesa Kitchen / entry partition 5:** parked leaf **[-1.322281,0.025,5.046869]–[-1.152463,2.065,5.944373]**; continuous sweep **[-1.322500,0.025,4.149719]–[-0.399719,2.065,5.944373]**. Saved Kitchen art is on the opposite wall face and has **155.500 mm** clearance from the complete sweep. It does not intersect the parked door.

### Checks and explicit remaining checker limitation

- Both JSON schema/source validations: **0 errors / 0 warnings**.
- Current-source in-memory CPU proof: native door envelopes clear all three new poses by at least **155.500 mm**; hood obstruction removed; full stair geometry clears. Wall backing, ceiling, actual opening/window trim and full curtain checks pass for **all 28 art groups**. No zero-issue claim is made about other scene objects/homes.
- Unmodified `node --experimental-strip-types --test scripts/test-wall-art-layout.mts`: **11/12 pass**. Final curtain and full-stair tests pass. The sole failure is Mesa Kitchen's canonical **`door leaf sweep`** estimate. That old checker uses an over-wide parked rectangle and the opposite sign from the actual along-Z partition normal, so it flags this physically separated opposite-face pose. Its earlier wall/window/curtain checks all pass; the native swept-envelope proof above measures **155.500 mm** separation. Per the parent's stop instruction, no checker fix or test relaxation was made. This known false positive is handed off explicitly rather than reported as a clean suite.
- CPU helper, detailed per-door bounds/geometry report and test/validation logs: `/tmp/art-hood-door-20261222-vp9bl_ro/`. Parent owns final visual recaptures, cooking, diagrams and publishing.

Final source SHA-256:

- `lakecabin.json`: **a4259f8c2d71f657e36575512704204d875908d1e169ec874f7502d371938bec**
- `mesamariposa.json`: **eb48c8bf72ebb9fee89151fde55940110c81cedd7e73d1edc1ed6d674ec0402a**

## Parent checker resolution and final verification

The partition-door false positive described above is resolved in the canonical checker. It now follows the native +90° rotation for along-Z partitions, independently of endpoint order, and uses the asymmetric single-leaf fold envelope instead of adding an extra leaf beyond the latch-side jamb. Regressions cover both endpoint orders, inward/outward swing, the blocked face, the opposite face and the clear latch-side span. No artwork test was relaxed or disabled. All **13/13** wall-art tests pass, including all **28** art groups, the native kitchen-curtain geometry and all 47 native stair parts. The three final source hashes above are unchanged by this checker correction.
