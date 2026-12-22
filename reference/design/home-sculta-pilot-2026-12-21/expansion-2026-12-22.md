# Five-home Sculta expansion — CPU handoff

The eleven existing recipes now cover 65 source placements across 26 home/type pairs in the five featured homes. Aurora, Seraphine and Studio Loft add **19 placements / 9 home/type pairs**. This covers only these eleven types; other native furniture and legacy types remain outside this expansion.

| Home | Placements | Home/type pairs |
|---|---:|---:|
| lakecabin | 19 | 8 |
| mesamariposa | 27 | 9 |
| aurora | 11 | 5 |
| seraphine | 7 | 3 |
| studio-loft | 1 | 1 |
| **Total** | **65** | **26** |

One offline generation run evaluated all **11 defaults + 9 exact-parameter variants = 20 exports** with pinned Sculta 0.4.7, `eval --strict --scene`. All 41 exported primitives passed independent positional welding (1e-7 m), edge-incidence/orientation and single-cycle vertex-link checks. Finite unit normals and canonical role maps passed. No post-export GLB stretching or size fitting was applied.

All 16 previous GLBs retain their exact bytes, IDs, parameters, recipe/evaluated-source hashes, strict proofs, measured geometry and role maps. Existing acceptance values were preserved during generation. The four additions are:

| Added export | Exact parameters | Eligible home | Raw triangles | Raw draws |
|---|---|---|---:|---:|
| nesting-tables--v1 | {"compact":1} | seraphine | 684 | 4 |
| round-coffee-table--v3 | {"r":0.42} | aurora | 820 | 1 |
| round-coffee-table--v4 | {"r":0.5} | aurora | 820 | 1 |
| sleigh-bed--v2 | {"w":1.2,"d":2.3} | studio-loft | 420 | 2 |

Seraphine’s two composed nesting tables use the existing private `compactNests` predicate in `assets/props/tables.ts`. `compact=1` reduces each table width by 60 mm; the default is 0. Both scripts read the current native key set. This is an internal parity parameter, not a new HouseSpec field. Aurora’s bird-of-paradise `h=1.3` stays a native foliage parameter; the authored pot does not acquire a false height variant.

Default and variant `homes` lists contain only actual users of that exact parameter group. Unused catalogue defaults (trestle table, coffee table and sleigh bed) retain their proofs with empty eligibility lists. All five old variant IDs remain unchanged.

Every manifest instance and cooked placement records a source JSON pointer and SHA-256 of the original parsed item (including type and original key order). Counts, pointers, hashes, exact-parameter group membership and eligibility are checked against current JSON by the cooker. The final source refresh and cook ran **after the parent confirmed Linnaeus’s curtain and two-art patch final**. The 19 Lake furniture placements are unchanged.

| Source snapshot at final cook | SHA-256 |
|---|---|
| content/houses/lakecabin.json | 14823f3872e5b7ba3b7d641b51878e8113c6504f4b0527ec7302d7a3b3f597c0 |
| content/houses/mesamariposa.json | 79c4249211e14b4f94bd241550656b618f12b32f6b75dc639d12c68b4a61db0a |
| content/houses/aurora.json | 584979c3759ed99e207879355b5c39ce07eaffd4d8a00dc912fce55b5645d31a |
| content/houses/seraphine.json | 4a78ff242898ea0e1824b39d4dc90f9a43af0d7b0e24c2e37c0e8e48fc21db95 |
| content/houses/studio-loft.json | aaf0921ccba9b795c2f2f215e87b6ff74e62383b229dc6c769f09fc74fe1d410 |

The cooker produced 886,699 bytes in `assets/home-sculta-data.ts`; `--check` passed with 65 matching placements and no inventory mismatches. Historical two-home review statements and snapshots are retained under `pilotEvidence`; they are not five-home approval.

## Native binding and retained parts for parent QA

- Bind native roles before surface enrichment. Keep native material objects, shaders, textures, vertex shade multipliers, UV metrics and per-item RNG. The added homes need no new type or semantic material role.
- Nesting tables: preserve three separate top material identities/graded tints and the shared metal material. Cooked placements and source review instances include derived `compact`; an isolated adapter call receiving a raw HouseSpec item must resolve that private parameter from the cooked placement/native predicate before choosing an artifact. Full-home placement lookup already carries the exact artifact ID.
- Studio Loft’s 1.2 m sleigh bed changes timber/deck only. Keep all `layBedding` meshes, quilt UVs/map, mattress, pillows and throws. Capture exposed wood (.45 roughness) and deck (.7) before material normalization, as for Lake.
- Mesa’s existing canopy bed retains its bedding and the five native material roles. Keep canopy sheet/valance linen distinct from the gathered drape material, even though both start at .95 roughness.
- Bird-of-paradise replaces pot/soil only. Preserve seeded stalks/leaves, height, transforms, vertex colours and shadow flags. Soil and ceramic faces reuse the original native pot material with their own original vertex shading; no new soil tint or texture. Native seeded pot kinds differ, so complete hybrid envelope/material checks remain the parent’s responsibility.
- Barrel fabric/cushion/plinth and rattan cane/cushion roles already exist. The parent’s unpatterned physical-UV barrel wrap belongs only to the adapter; this worker changed neither that adapter nor the barrel recipe/raw geometry.

## Verification and handoff

Commands run (repository root):

```bash
node --experimental-strip-types scripts/prepare-home-sculta.mts --refresh-instances
node --experimental-strip-types scripts/prepare-home-sculta.mts --plan
node --experimental-strip-types scripts/prepare-home-sculta.mts --generate  # exactly once, before parent acceptance promotion
node --experimental-strip-types scripts/cook-home-sculta.mts --write
node --experimental-strip-types scripts/cook-home-sculta.mts --check
node node_modules/typescript/bin/tsc --noEmit --target ES2022 --lib ES2022,DOM --module NodeNext --moduleResolution NodeNext --allowImportingTsExtensions --skipLibCheck --types node scripts/prepare-home-sculta.mts scripts/cook-home-sculta.mts
python3 -B /tmp/home-sculta-expansion-20261222-hdg7pnb8/rejection-checks.py
```

Generation launches `npx --offline -y sculta-3d@0.4.7 eval --strict --scene --out <staged.glb> <staged.sculta>`. No network fetch, browser, GPU, application/website build, deployment, plan, index, story bake/cast, thumbnail or render ran in this worker.

The isolated `/tmp` fixture accepted valid inputs and rejected all four corruptions: unused-home eligibility, a stale source-item hash, removal of an exact radius export (no fallback stretching), and an open-edge GLB with forged successful strict extras. Targeted TypeScript validation passed. No fixture corruption touched repository exports.

The parent reports the added-home asset audit passed 18 cases / 36 captures without failures. Parent-owned five-full-scene and 130 placement/profile checks remain next; native retained-part, interaction, envelope, material and performance approval stays with those audits. This worker promoted no `sourceEnabled`, `productionEnabled` or other acceptance gate.

**Generation is finished. Do not rerun `--generate` after the parent promotes acceptance unless an actual recipe/parameter change requires it.** A later JSON-only provenance refresh uses `--refresh-instances`, then cooker `--write` / `--check`; these commands do not write the generated acceptance manifest. No further gate/data writes are scheduled by this worker after handoff.

[Machine-readable CPU proof and exact changed-path list](generated/expansion-proof-2026-12-22.json). Original baseline and rejection fixture receipts: `/tmp/home-sculta-expansion-20261222-hdg7pnb8/`.

Changed paths relative to this worker’s start (all within assigned ownership):

- `assets/home-sculta-data.ts`
- `assets/models/home-sculta/manifest.json`
- `reference/design/home-sculta-pilot-2026-12-21/expansion-2026-12-22.md`
- `reference/design/home-sculta-pilot-2026-12-21/generated/barrel-chair.log`
- `reference/design/home-sculta-pilot-2026-12-21/generated/bird-of-paradise.log`
- `reference/design/home-sculta-pilot-2026-12-21/generated/canopy-bed.log`
- `reference/design/home-sculta-pilot-2026-12-21/generated/expansion-proof-2026-12-22.json`
- `reference/design/home-sculta-pilot-2026-12-21/generated/ladderback-chair.log`
- `reference/design/home-sculta-pilot-2026-12-21/generated/manifest.json`
- `reference/design/home-sculta-pilot-2026-12-21/generated/mission-armchair.log`
- `reference/design/home-sculta-pilot-2026-12-21/generated/nesting-tables--v1.glb`
- `reference/design/home-sculta-pilot-2026-12-21/generated/nesting-tables--v1.log`
- `reference/design/home-sculta-pilot-2026-12-21/generated/nesting-tables--v1.sculta`
- `reference/design/home-sculta-pilot-2026-12-21/generated/nesting-tables.log`
- `reference/design/home-sculta-pilot-2026-12-21/generated/rattan-armchair.log`
- `reference/design/home-sculta-pilot-2026-12-21/generated/rocking-chair.log`
- `reference/design/home-sculta-pilot-2026-12-21/generated/round-coffee-table--v1.log`
- `reference/design/home-sculta-pilot-2026-12-21/generated/round-coffee-table--v2.log`
- `reference/design/home-sculta-pilot-2026-12-21/generated/round-coffee-table--v3.glb`
- `reference/design/home-sculta-pilot-2026-12-21/generated/round-coffee-table--v3.log`
- `reference/design/home-sculta-pilot-2026-12-21/generated/round-coffee-table--v3.sculta`
- `reference/design/home-sculta-pilot-2026-12-21/generated/round-coffee-table--v4.glb`
- `reference/design/home-sculta-pilot-2026-12-21/generated/round-coffee-table--v4.log`
- `reference/design/home-sculta-pilot-2026-12-21/generated/round-coffee-table--v4.sculta`
- `reference/design/home-sculta-pilot-2026-12-21/generated/round-coffee-table.log`
- `reference/design/home-sculta-pilot-2026-12-21/generated/sleigh-bed--v1.log`
- `reference/design/home-sculta-pilot-2026-12-21/generated/sleigh-bed--v2.glb`
- `reference/design/home-sculta-pilot-2026-12-21/generated/sleigh-bed--v2.log`
- `reference/design/home-sculta-pilot-2026-12-21/generated/sleigh-bed--v2.sculta`
- `reference/design/home-sculta-pilot-2026-12-21/generated/sleigh-bed.log`
- `reference/design/home-sculta-pilot-2026-12-21/generated/trestle-table--v1.log`
- `reference/design/home-sculta-pilot-2026-12-21/generated/trestle-table--v2.log`
- `reference/design/home-sculta-pilot-2026-12-21/generated/trestle-table.log`
- `scripts/cook-home-sculta.mts`
- `scripts/prepare-home-sculta.mts`
