# Featured-home surface impact

[Open the material review](http://127.0.0.1:8938/reference/design/featured-surfaces-2026-12-20/materials.html) · [Before/after gallery](index.html)

Home/profile GPU budget checks: **10/10 passed**. Individual measured view checks: **20/20 passed**. Render audit: **Passed**.

The summary uses the unchanged primary walkthrough frame. Core/furniture view timings are included below for every home and profile.

| Home / profile | GPU median ms, before → after | GPU p95 ms, before → after | One-time surface setup | Benchmark gates | Render gates |
|---|---:|---:|---:|---|---|
| Lake Cabin / Desktop | 15.54 → 15.88 | 19.05 → 17.75 | 672.30 ms | Passed | Passed |
| Lake Cabin / Mobile emulation | 11.87 → 12.17 | 15.18 → 15.80 | 2,416.90 ms | Passed | Passed |
| Aurora Villa / Desktop | 24.49 → 26.02 | 27.96 → 29.37 | 969.70 ms | Passed | Passed |
| Aurora Villa / Mobile emulation | 20.23 → 20.97 | 25.19 → 25.55 | 3,989.90 ms | Passed | Passed |
| Winthrop Farmhouse / Desktop | 25.94 → 26.52 | 29.05 → 29.13 | 956.80 ms | Passed | Passed |
| Winthrop Farmhouse / Mobile emulation | 22.19 → 22.18 | 26.17 → 26.35 | 3,952.20 ms | Passed | Passed |
| Warehouse Loft / Desktop | 18.15 → 19.75 | 22.62 → 23.31 | 444.90 ms | Passed | Passed |
| Warehouse Loft / Mobile emulation | 13.44 → 13.78 | 17.59 → 19.46 | 1,791.80 ms | Passed | Passed |
| Villa Mesa Mariposa / Desktop | 20.06 → 20.78 | 24.09 → 24.50 | 817.00 ms | Passed | Passed |
| Villa Mesa Mariposa / Mobile emulation | 12.71 → 12.95 | 21.72 → 21.77 | 3,079.20 ms | Passed | Passed |

## Actual surface and geometry coverage

| Home / profile | Meshes with relief / total | Furniture geometry coverage | World bevel radius |
|---|---:|---|---:|
| Lake Cabin / Desktop | 2,334 / 2,621 | 339 new bevels; 27 authored curves; 2 retained sharp; 1 unsupported | 1.18–6.00 mm |
| Lake Cabin / Mobile emulation | 2,334 / 2,621 | 339 new bevels; 27 authored curves; 2 retained sharp; 1 unsupported | 1.18–6.00 mm |
| Aurora Villa / Desktop | 2,803 / 3,072 | 717 new bevels; 27 authored curves; 4 retained sharp; 3 unsupported | 0.50–6.00 mm |
| Aurora Villa / Mobile emulation | 2,803 / 3,072 | 717 new bevels; 27 authored curves; 4 retained sharp; 3 unsupported | 0.50–6.00 mm |
| Winthrop Farmhouse / Desktop | 6,192 / 6,543 | 1,204 new bevels; 82 authored curves; 9 retained sharp; 1 unsupported | 0.69–6.00 mm |
| Winthrop Farmhouse / Mobile emulation | 6,192 / 6,543 | 1,204 new bevels; 82 authored curves; 9 retained sharp; 1 unsupported | 0.69–6.00 mm |
| Warehouse Loft / Desktop | 2,434 / 2,607 | 198 new bevels; 14 authored curves; 1 retained sharp | 1.20–6.00 mm |
| Warehouse Loft / Mobile emulation | 2,434 / 2,607 | 198 new bevels; 14 authored curves; 1 retained sharp | 1.20–6.00 mm |
| Villa Mesa Mariposa / Desktop | 3,427 / 3,760 | 645 new bevels; 47 authored curves; 5 retained sharp; 4 unsupported | 0.69–6.00 mm |
| Villa Mesa Mariposa / Mobile emulation | 3,427 / 3,760 | 645 new bevels; 47 authored curves; 5 retained sharp; 4 unsupported | 0.69–6.00 mm |

| Home / profile | Eligible furniture meshes | Bevel present | Authored curved finish | Unfinished hard parts | Intentional exclusions | Max inward trim, mm | Max outward change, mm |
|---|---:|---:|---:|---:|---:|---:|---:|
| Lake Cabin · Desktop | 365 | 339 | 26 | 0 | 4 | 4.235 | 0.000012 |
| Lake Cabin · Mobile emulation | 365 | 339 | 26 | 0 | 4 | 4.235 | 0.000012 |
| Aurora Villa · Desktop | 743 | 717 | 26 | 0 | 8 | 2.323 | 0.000018 |
| Aurora Villa · Mobile emulation | 743 | 717 | 26 | 0 | 8 | 2.323 | 0.000018 |
| Winthrop Farmhouse · Desktop | 1,284 | 1,204 | 80 | 0 | 12 | 1.619 | 0.000015 |
| Winthrop Farmhouse · Mobile emulation | 1,284 | 1,204 | 80 | 0 | 12 | 1.619 | 0.000015 |
| Warehouse Loft · Desktop | 211 | 198 | 13 | 0 | 2 | 1.292 | 0.000014 |
| Warehouse Loft · Mobile emulation | 211 | 198 | 13 | 0 | 2 | 1.292 | 0.000014 |
| Villa Mesa Mariposa · Desktop | 692 | 645 | 47 | 0 | 9 | 5.048 | 0.000033 |
| Villa Mesa Mariposa · Mobile emulation | 692 | 645 | 47 | 0 | 9 | 5.048 | 0.000033 |

Relief includes authored normals, aligned generated PBR and fine-grain shader normals. Solid glass furniture gets geometric bevels while retaining its optical material. Screens, light lenses, artwork and zero-thickness sheets are intentional exclusions. Authored cushions and cloth keep their soft geometry; partial compound changes report every unfinished component. Fillets stay inside verified source/open-shell envelopes. At acute joins, inward trim is bounded by the derived corner cut, capped at two physical radii. Macro close-up and Surface light expose actual edges and grain in the material review.

## Measurement details


[benchmark.json](benchmark.json): **Passed**. Run 2026-12-21T07:27:39.517Z-2723895; finished 2026-12-21T07:37:47.949Z; recorded status passed.

benchmark.json validation history:

```json
{
  "source": "benchmark-furniture-final.json",
  "selection": "Complete matched final run; no case/sample substitution.",
  "previous": "benchmark-before-furniture.json",
  "retainedIncompleteRuns": [
    "benchmark-furniture-complete.json",
    "benchmark-furniture-reviewed.json",
    "benchmark-furniture-lake-probe.json"
  ],
  "note": "Earlier passes were interrupted to correct a zero-trim validation bug, preserve affine UV/material groups, and include legacy hero/outdoor furniture in coverage. The final whole run uses frozen sources, fixed rendering settings and the unchanged GPU guard."
}
```
[render-audit.json](render-audit.json): **Passed**. Run 2026-12-21T07:27:39.517Z-2723895; finished 2026-12-21T07:37:47.949Z; recorded status passed.

render-audit.json validation history:

```json
{
  "source": "render-audit-furniture-final.json",
  "selection": "Complete matched final run; no case/sample substitution.",
  "previous": "render-audit-before-furniture.json",
  "retainedIncompleteRuns": [
    "render-audit-furniture-complete.json",
    "render-audit-furniture-reviewed.json",
    "render-audit-furniture-lake-probe.json"
  ],
  "note": "Earlier passes were interrupted to correct a zero-trim validation bug, preserve affine UV/material groups, and include legacy hero/outdoor furniture in coverage. The final whole run uses frozen sources, fixed rendering settings and the unchanged GPU guard."
}
```

Mobile is 390 × 844, DPR 2, touch emulation and 4× CPU throttling on the host GPU; no physical-phone result is implied. GPU median/p95 are timer-query milliseconds, separate from CPU command submission. Wall-proxy timing is labelled separately. No FPS inference.
Recorded host renderer: ANGLE (Intel, Mesa Intel(R) Graphics (RPL-S), OpenGL ES 3.2).

Added live texture-format bytes = after.memory.packedNormalRgbaMipBytes + after.memory.coupledPbrMapBytes: fine-grain RGBA8 normals plus coupled albedo and packed normals, including mip levels. Separate roughness maps are export/preview data and unused shader samplers. These are format estimates, not measured driver memory. UV bytes are included in geometry bytes and are not added again. Unreported values stay unavailable.

One-time surface setup is read from after-trial metrics.surfaceReport.ms; repeated trials can reuse that setup. This is not full page-load time or time to interactive. Libraries are cached; there is no per-frame generation. Actual-phone testing is needed before wider rollout.


## Lake Cabin

Desktop: 2,334 surface meshes; 339 beveled parts; maximum bevel bounds delta 0.001603618 m.

**Desktop · walkthrough (primary)**

GPU median / p95 ms: 15.54 → 15.88 / 19.05 → 17.75. CPU submission median / p95 ms: 3.30 → 3.60 / 3.91 → 4.20. GPU timer samples, before → after: 120 → 120; source: EXT_disjoint_timer_query → EXT_disjoint_timer_query. One-time surface setup: 672.30 ms.
Full-frame draws: 788 → 783; scene triangles: 128,039 → 173,521; full-frame rendered triangles: 640,350 → 682,982. Geometry: 7.19 MiB → 11.39 MiB (added 4.20 MiB); UVs already included: 1.08 MiB. Surface frames already included: 1.66 MiB. Fine-grain packed maps: 0.92 MiB; coupled albedo + packed normal: 0.33 MiB; added live texture-format total: 1.25 MiB.

**Desktop · core-orbit**

GPU median / p95 ms: 18.66 → 19.66 / 23.18 → 23.36. CPU submission median / p95 ms: 3.90 → 3.80 / 6.86 → 5.02. GPU timer samples, before → after: 120 → 120; source: EXT_disjoint_timer_query → EXT_disjoint_timer_query. One-time surface setup: 672.30 ms.
Full-frame draws: 913 → 905; scene triangles: 128,039 → 173,521; full-frame rendered triangles: 504,860 → 549,880. Geometry: 7.19 MiB → 11.39 MiB (added 4.20 MiB); UVs already included: 1.08 MiB. Surface frames already included: 1.66 MiB. Fine-grain packed maps: 0.92 MiB; coupled albedo + packed normal: 0.33 MiB; added live texture-format total: 1.25 MiB.
Mobile emulation: 2,334 surface meshes; 339 beveled parts; maximum bevel bounds delta 0.001603618 m.

**Mobile emulation · walkthrough (primary)**

GPU median / p95 ms: 11.87 → 12.17 / 15.18 → 15.80. CPU submission median / p95 ms: 12.65 → 13.90 / 15.42 → 16.11. GPU timer samples, before → after: 120 → 120; source: EXT_disjoint_timer_query → EXT_disjoint_timer_query. One-time surface setup: 2,416.90 ms.
Full-frame draws: 754 → 749; scene triangles: 128,039 → 173,521; full-frame rendered triangles: 553,950 → 595,430. Geometry: 7.19 MiB → 11.39 MiB (added 4.20 MiB); UVs already included: 1.08 MiB. Surface frames already included: 1.66 MiB. Fine-grain packed maps: 0.67 MiB; coupled albedo + packed normal: 0.33 MiB; added live texture-format total: 1.00 MiB.

**Mobile emulation · core-orbit**

GPU median / p95 ms: 16.41 → 17.06 / 20.35 → 20.08. CPU submission median / p95 ms: 14.60 → 15.80 / 17.20 → 18.31. GPU timer samples, before → after: 120 → 120; source: EXT_disjoint_timer_query → EXT_disjoint_timer_query. One-time surface setup: 2,416.90 ms.
Full-frame draws: 903 → 895; scene triangles: 128,039 → 173,521; full-frame rendered triangles: 509,490 → 554,214. Geometry: 7.19 MiB → 11.39 MiB (added 4.20 MiB); UVs already included: 1.08 MiB. Surface frames already included: 1.66 MiB. Fine-grain packed maps: 0.67 MiB; coupled albedo + packed normal: 0.33 MiB; added live texture-format total: 1.00 MiB.
[Desktop: Before · drum-table](renders/furniture-details/lakecabin-desktop-rims-drum-table-1-before.png)
[Desktop: After · drum-table](renders/furniture-details/lakecabin-desktop-rims-drum-table-1-after.png)
[Desktop: Before · rocking-chair](renders/furniture-details/lakecabin-desktop-compound-rocking-chair-1-before.png)
[Desktop: After · rocking-chair](renders/furniture-details/lakecabin-desktop-compound-rocking-chair-1-after.png)
[Desktop: Wood and furniture edge · 220 mm macro · inspection light](renders/material-details/desktop-lakecabin-wood.png)
[Desktop: Core powder coat · 90 mm macro · inspection light](renders/material-details/desktop-lakecabin-core.png)
[Mobile emulation: Before · drum-table](renders/furniture-details/lakecabin-mobile-rims-drum-table-1-before.png)
[Mobile emulation: After · drum-table](renders/furniture-details/lakecabin-mobile-rims-drum-table-1-after.png)
[Mobile emulation: Before · rocking-chair](renders/furniture-details/lakecabin-mobile-compound-rocking-chair-1-before.png)
[Mobile emulation: After · rocking-chair](renders/furniture-details/lakecabin-mobile-compound-rocking-chair-1-after.png)
[Mobile emulation: Wood and furniture edge · 220 mm macro · inspection light](renders/material-details/mobile-lakecabin-wood.png)
[Mobile emulation: Core powder coat · 90 mm macro · inspection light](renders/material-details/mobile-lakecabin-core.png)

## Aurora Villa

Desktop: 2,803 surface meshes; 717 beveled parts; maximum bevel bounds delta 0.002924621 m.

**Desktop · walkthrough (primary)**

GPU median / p95 ms: 24.49 → 26.02 / 27.96 → 29.37. CPU submission median / p95 ms: 4.60 → 5.50 / 5.61 → 12.12. GPU timer samples, before → after: 120 → 120; source: EXT_disjoint_timer_query → EXT_disjoint_timer_query. One-time surface setup: 969.70 ms.
Full-frame draws: 1,172 → 1,167; scene triangles: 178,992 → 269,586; full-frame rendered triangles: 907,360 → 1,000,496. Geometry: 9.78 MiB → 18.05 MiB (added 8.27 MiB); UVs already included: 1.82 MiB. Surface frames already included: 3.29 MiB. Fine-grain packed maps: 0.92 MiB; coupled albedo + packed normal: 0.33 MiB; added live texture-format total: 1.25 MiB.

**Desktop · core-orbit**

GPU median / p95 ms: 22.17 → 23.51 / 25.78 → 26.51. CPU submission median / p95 ms: 6.15 → 7.20 / 8.21 → 9.32. GPU timer samples, before → after: 120 → 120; source: EXT_disjoint_timer_query → EXT_disjoint_timer_query. One-time surface setup: 969.70 ms.
Full-frame draws: 1,576 → 1,568; scene triangles: 178,992 → 269,586; full-frame rendered triangles: 1,041,993 → 1,159,701. Geometry: 9.78 MiB → 18.05 MiB (added 8.27 MiB); UVs already included: 1.82 MiB. Surface frames already included: 3.29 MiB. Fine-grain packed maps: 0.92 MiB; coupled albedo + packed normal: 0.33 MiB; added live texture-format total: 1.25 MiB.
Mobile emulation: 2,803 surface meshes; 717 beveled parts; maximum bevel bounds delta 0.002924621 m.

**Mobile emulation · walkthrough (primary)**

GPU median / p95 ms: 20.23 → 20.97 / 25.19 → 25.55. CPU submission median / p95 ms: 18.60 → 20.20 / 22.40 → 22.91. GPU timer samples, before → after: 120 → 120; source: EXT_disjoint_timer_query → EXT_disjoint_timer_query. One-time surface setup: 3,989.90 ms.
Full-frame draws: 1,145 → 1,140; scene triangles: 178,992 → 269,586; full-frame rendered triangles: 899,415 → 987,111. Geometry: 9.78 MiB → 18.05 MiB (added 8.27 MiB); UVs already included: 1.82 MiB. Surface frames already included: 3.29 MiB. Fine-grain packed maps: 0.67 MiB; coupled albedo + packed normal: 0.33 MiB; added live texture-format total: 1.00 MiB.

**Mobile emulation · core-orbit**

GPU median / p95 ms: 22.66 → 22.69 / 26.94 → 27.29. CPU submission median / p95 ms: 23.65 → 26.25 / 27.63 → 34.22. GPU timer samples, before → after: 120 → 120; source: EXT_disjoint_timer_query → EXT_disjoint_timer_query. One-time surface setup: 3,989.90 ms.
Full-frame draws: 1,442 → 1,434; scene triangles: 178,992 → 269,586; full-frame rendered triangles: 1,039,502 → 1,142,098. Geometry: 9.78 MiB → 18.05 MiB (added 8.27 MiB); UVs already included: 1.82 MiB. Surface frames already included: 3.29 MiB. Fine-grain packed maps: 0.67 MiB; coupled albedo + packed normal: 0.33 MiB; added live texture-format total: 1.00 MiB.
[Desktop: Before · bentwood-chair](renders/furniture-details/aurora-desktop-rims-bentwood-chair-1-before.png)
[Desktop: After · bentwood-chair](renders/furniture-details/aurora-desktop-rims-bentwood-chair-1-after.png)
[Desktop: Before · mid-century-sofa](renders/furniture-details/aurora-desktop-compound-mid-century-sofa-1-before.png)
[Desktop: After · mid-century-sofa](renders/furniture-details/aurora-desktop-compound-mid-century-sofa-1-after.png)
[Desktop: Wood and furniture edge · 220 mm macro · inspection light](renders/material-details/desktop-aurora-wood.png)
[Desktop: Core powder coat · 90 mm macro · inspection light](renders/material-details/desktop-aurora-core.png)
[Mobile emulation: Before · bentwood-chair](renders/furniture-details/aurora-mobile-rims-bentwood-chair-1-before.png)
[Mobile emulation: After · bentwood-chair](renders/furniture-details/aurora-mobile-rims-bentwood-chair-1-after.png)
[Mobile emulation: Before · mid-century-sofa](renders/furniture-details/aurora-mobile-compound-mid-century-sofa-1-before.png)
[Mobile emulation: After · mid-century-sofa](renders/furniture-details/aurora-mobile-compound-mid-century-sofa-1-after.png)
[Mobile emulation: Wood and furniture edge · 220 mm macro · inspection light](renders/material-details/mobile-aurora-wood.png)
[Mobile emulation: Core powder coat · 90 mm macro · inspection light](renders/material-details/mobile-aurora-core.png)

## Winthrop Farmhouse

Desktop: 6,192 surface meshes; 1,204 beveled parts; maximum bevel bounds delta 0.001618713 m.

**Desktop · walkthrough (primary)**

GPU median / p95 ms: 25.94 → 26.52 / 29.05 → 29.13. CPU submission median / p95 ms: 4.70 → 5.00 / 6.73 → 6.10. GPU timer samples, before → after: 120 → 120; source: EXT_disjoint_timer_query → EXT_disjoint_timer_query. One-time surface setup: 956.80 ms.
Full-frame draws: 1,244 → 1,239; scene triangles: 243,305 → 367,823; full-frame rendered triangles: 1,347,357 → 1,433,481. Geometry: 13.37 MiB → 23.49 MiB (added 10.12 MiB); UVs already included: 2.38 MiB. Surface frames already included: 4.21 MiB. Fine-grain packed maps: 0.92 MiB; coupled albedo + packed normal: 0.50 MiB; added live texture-format total: 1.42 MiB.

**Desktop · core-orbit**

GPU median / p95 ms: 25.50 → 26.29 / 28.11 → 28.87. CPU submission median / p95 ms: 4.90 → 5.40 / 5.61 → 6.50. GPU timer samples, before → after: 120 → 120; source: EXT_disjoint_timer_query → EXT_disjoint_timer_query. One-time surface setup: 956.80 ms.
Full-frame draws: 1,367 → 1,359; scene triangles: 243,305 → 367,823; full-frame rendered triangles: 1,338,145 → 1,454,269. Geometry: 13.37 MiB → 23.49 MiB (added 10.12 MiB); UVs already included: 2.38 MiB. Surface frames already included: 4.21 MiB. Fine-grain packed maps: 0.92 MiB; coupled albedo + packed normal: 0.50 MiB; added live texture-format total: 1.42 MiB.
Mobile emulation: 6,192 surface meshes; 1,204 beveled parts; maximum bevel bounds delta 0.001618713 m.

**Mobile emulation · walkthrough (primary)**

GPU median / p95 ms: 22.19 → 22.18 / 26.17 → 26.35. CPU submission median / p95 ms: 19.70 → 22.25 / 21.70 → 26.81. GPU timer samples, before → after: 120 → 120; source: EXT_disjoint_timer_query → EXT_disjoint_timer_query. One-time surface setup: 3,952.20 ms.
Full-frame draws: 1,232 → 1,227; scene triangles: 243,305 → 367,823; full-frame rendered triangles: 1,254,689 → 1,340,813. Geometry: 13.37 MiB → 23.49 MiB (added 10.12 MiB); UVs already included: 2.38 MiB. Surface frames already included: 4.21 MiB. Fine-grain packed maps: 0.67 MiB; coupled albedo + packed normal: 0.50 MiB; added live texture-format total: 1.17 MiB.

**Mobile emulation · core-orbit**

GPU median / p95 ms: 22.97 → 23.20 / 26.96 → 27.13. CPU submission median / p95 ms: 21.25 → 23.60 / 25.01 → 26.02. GPU timer samples, before → after: 120 → 120; source: EXT_disjoint_timer_query → EXT_disjoint_timer_query. One-time surface setup: 3,952.20 ms.
Full-frame draws: 1,342 → 1,334; scene triangles: 243,305 → 367,823; full-frame rendered triangles: 1,287,391 → 1,384,759. Geometry: 13.37 MiB → 23.49 MiB (added 10.12 MiB); UVs already included: 2.38 MiB. Surface frames already included: 4.21 MiB. Fine-grain packed maps: 0.67 MiB; coupled albedo + packed normal: 0.50 MiB; added live texture-format total: 1.17 MiB.
[Desktop: Before · bentwood-chair](renders/furniture-details/seraphine-desktop-rims-bentwood-chair-1-before.png)
[Desktop: After · bentwood-chair](renders/furniture-details/seraphine-desktop-rims-bentwood-chair-1-after.png)
[Desktop: Before · wingback-armchair](renders/furniture-details/seraphine-desktop-compound-wingback-armchair-1-before.png)
[Desktop: After · wingback-armchair](renders/furniture-details/seraphine-desktop-compound-wingback-armchair-1-after.png)
[Desktop: Wood and furniture edge · 220 mm macro · inspection light](renders/material-details/desktop-seraphine-wood.png)
[Desktop: Core powder coat · 90 mm macro · inspection light](renders/material-details/desktop-seraphine-core.png)
[Mobile emulation: Before · bentwood-chair](renders/furniture-details/seraphine-mobile-rims-bentwood-chair-1-before.png)
[Mobile emulation: After · bentwood-chair](renders/furniture-details/seraphine-mobile-rims-bentwood-chair-1-after.png)
[Mobile emulation: Before · wingback-armchair](renders/furniture-details/seraphine-mobile-compound-wingback-armchair-1-before.png)
[Mobile emulation: After · wingback-armchair](renders/furniture-details/seraphine-mobile-compound-wingback-armchair-1-after.png)
[Mobile emulation: Wood and furniture edge · 220 mm macro · inspection light](renders/material-details/mobile-seraphine-wood.png)
[Mobile emulation: Core powder coat · 90 mm macro · inspection light](renders/material-details/mobile-seraphine-core.png)

## Warehouse Loft

Desktop: 2,434 surface meshes; 198 beveled parts; maximum bevel bounds delta 0.002696574 m.

**Desktop · walkthrough (primary)**

GPU median / p95 ms: 18.15 → 19.75 / 22.62 → 23.31. CPU submission median / p95 ms: 3.60 → 4.10 / 4.80 → 8.81. GPU timer samples, before → after: 120 → 120; source: EXT_disjoint_timer_query → EXT_disjoint_timer_query. One-time surface setup: 444.90 ms.
Full-frame draws: 881 → 873; scene triangles: 201,627 → 226,109; full-frame rendered triangles: 336,915 → 365,935. Geometry: 15.22 MiB → 22.51 MiB (added 7.28 MiB); UVs already included: 2.22 MiB. Surface frames already included: 4.26 MiB. Fine-grain packed maps: 0.92 MiB; coupled albedo + packed normal: 0.33 MiB; added live texture-format total: 1.25 MiB.

**Desktop · core-orbit**

GPU median / p95 ms: 18.92 → 19.98 / 23.66 → 24.11. CPU submission median / p95 ms: 3.20 → 3.40 / 3.90 → 4.22. GPU timer samples, before → after: 120 → 120; source: EXT_disjoint_timer_query → EXT_disjoint_timer_query. One-time surface setup: 444.90 ms.
Full-frame draws: 790 → 782; scene triangles: 201,627 → 226,109; full-frame rendered triangles: 314,178 → 340,622. Geometry: 15.22 MiB → 22.51 MiB (added 7.28 MiB); UVs already included: 2.22 MiB. Surface frames already included: 4.26 MiB. Fine-grain packed maps: 0.92 MiB; coupled albedo + packed normal: 0.33 MiB; added live texture-format total: 1.25 MiB.
Mobile emulation: 2,434 surface meshes; 198 beveled parts; maximum bevel bounds delta 0.002696574 m.

**Mobile emulation · walkthrough (primary)**

GPU median / p95 ms: 13.44 → 13.78 / 17.59 → 19.46. CPU submission median / p95 ms: 16.20 → 18.50 / 19.11 → 20.50. GPU timer samples, before → after: 120 → 120; source: EXT_disjoint_timer_query → EXT_disjoint_timer_query. One-time surface setup: 1,791.80 ms.
Full-frame draws: 957 → 949; scene triangles: 201,627 → 226,109; full-frame rendered triangles: 340,667 → 369,799. Geometry: 15.22 MiB → 22.51 MiB (added 7.28 MiB); UVs already included: 2.22 MiB. Surface frames already included: 4.26 MiB. Fine-grain packed maps: 0.67 MiB; coupled albedo + packed normal: 0.33 MiB; added live texture-format total: 1.00 MiB.

**Mobile emulation · core-orbit**

GPU median / p95 ms: 17.28 → 17.43 / 21.56 → 21.70. CPU submission median / p95 ms: 13.60 → 15.20 / 17.51 → 17.40. GPU timer samples, before → after: 120 → 120; source: EXT_disjoint_timer_query → EXT_disjoint_timer_query. One-time surface setup: 1,791.80 ms.
Full-frame draws: 767 → 759; scene triangles: 201,627 → 226,109; full-frame rendered triangles: 310,443 → 336,887. Geometry: 15.22 MiB → 22.51 MiB (added 7.28 MiB); UVs already included: 2.22 MiB. Surface frames already included: 4.26 MiB. Fine-grain packed maps: 0.67 MiB; coupled albedo + packed normal: 0.33 MiB; added live texture-format total: 1.00 MiB.
[Desktop: Before · saddle-stool](renders/furniture-details/studio-loft-desktop-rims-saddle-stool-1-before.png)
[Desktop: After · saddle-stool](renders/furniture-details/studio-loft-desktop-rims-saddle-stool-1-after.png)
[Desktop: Before · mid-century-sofa](renders/furniture-details/studio-loft-desktop-compound-mid-century-sofa-1-before.png)
[Desktop: After · mid-century-sofa](renders/furniture-details/studio-loft-desktop-compound-mid-century-sofa-1-after.png)
[Desktop: Wood and furniture edge · 220 mm macro · inspection light](renders/material-details/desktop-studio-loft-wood.png)
[Desktop: Core powder coat · 90 mm macro · inspection light](renders/material-details/desktop-studio-loft-core.png)
[Mobile emulation: Before · saddle-stool](renders/furniture-details/studio-loft-mobile-rims-saddle-stool-1-before.png)
[Mobile emulation: After · saddle-stool](renders/furniture-details/studio-loft-mobile-rims-saddle-stool-1-after.png)
[Mobile emulation: Before · mid-century-sofa](renders/furniture-details/studio-loft-mobile-compound-mid-century-sofa-1-before.png)
[Mobile emulation: After · mid-century-sofa](renders/furniture-details/studio-loft-mobile-compound-mid-century-sofa-1-after.png)
[Mobile emulation: Wood and furniture edge · 220 mm macro · inspection light](renders/material-details/mobile-studio-loft-wood.png)
[Mobile emulation: Core powder coat · 90 mm macro · inspection light](renders/material-details/mobile-studio-loft-core.png)

## Villa Mesa Mariposa

Desktop: 3,427 surface meshes; 645 beveled parts; maximum bevel bounds delta 0.005047619 m.

**Desktop · walkthrough (primary)**

GPU median / p95 ms: 20.06 → 20.78 / 24.09 → 24.50. CPU submission median / p95 ms: 4.60 → 5.40 / 5.31 → 7.40. GPU timer samples, before → after: 120 → 120; source: EXT_disjoint_timer_query → EXT_disjoint_timer_query. One-time surface setup: 817.00 ms.
Full-frame draws: 1,162 → 1,157; scene triangles: 180,497 → 258,795; full-frame rendered triangles: 581,880 → 664,152. Geometry: 10.48 MiB → 17.11 MiB (added 6.63 MiB); UVs already included: 1.59 MiB. Surface frames already included: 2.53 MiB. Fine-grain packed maps: 0.92 MiB; coupled albedo + packed normal: 0.33 MiB; added live texture-format total: 1.25 MiB.

**Desktop · core-orbit**

GPU median / p95 ms: 20.39 → 21.35 / 24.34 → 25.97. CPU submission median / p95 ms: 5.10 → 5.90 / 7.26 → 10.52. GPU timer samples, before → after: 120 → 120; source: EXT_disjoint_timer_query → EXT_disjoint_timer_query. One-time surface setup: 817.00 ms.
Full-frame draws: 1,315 → 1,307; scene triangles: 180,497 → 258,795; full-frame rendered triangles: 643,166 → 723,498. Geometry: 10.48 MiB → 17.11 MiB (added 6.63 MiB); UVs already included: 1.59 MiB. Surface frames already included: 2.53 MiB. Fine-grain packed maps: 0.92 MiB; coupled albedo + packed normal: 0.33 MiB; added live texture-format total: 1.25 MiB.
Mobile emulation: 3,427 surface meshes; 645 beveled parts; maximum bevel bounds delta 0.005047619 m.

**Mobile emulation · walkthrough (primary)**

GPU median / p95 ms: 12.71 → 12.95 / 21.72 → 21.77. CPU submission median / p95 ms: 18.60 → 21.00 / 21.41 → 24.71. GPU timer samples, before → after: 120 → 120; source: EXT_disjoint_timer_query → EXT_disjoint_timer_query. One-time surface setup: 3,079.20 ms.
Full-frame draws: 1,114 → 1,109; scene triangles: 180,497 → 258,795; full-frame rendered triangles: 534,198 → 614,286. Geometry: 10.48 MiB → 17.11 MiB (added 6.63 MiB); UVs already included: 1.59 MiB. Surface frames already included: 2.53 MiB. Fine-grain packed maps: 0.67 MiB; coupled albedo + packed normal: 0.33 MiB; added live texture-format total: 1.00 MiB.

**Mobile emulation · core-orbit**

GPU median / p95 ms: 16.31 → 16.29 / 23.08 → 26.60. CPU submission median / p95 ms: 22.10 → 24.60 / 31.64 → 27.91. GPU timer samples, before → after: 120 → 120; source: EXT_disjoint_timer_query → EXT_disjoint_timer_query. One-time surface setup: 3,079.20 ms.
Full-frame draws: 1,308 → 1,300; scene triangles: 180,497 → 258,795; full-frame rendered triangles: 647,842 → 726,062. Geometry: 10.48 MiB → 17.11 MiB (added 6.63 MiB); UVs already included: 1.59 MiB. Surface frames already included: 2.53 MiB. Fine-grain packed maps: 0.67 MiB; coupled albedo + packed normal: 0.33 MiB; added live texture-format total: 1.00 MiB.
[Desktop: Before · round-coffee-table](renders/furniture-details/mesamariposa-desktop-rims-round-coffee-table-1-before.png)
[Desktop: After · round-coffee-table](renders/furniture-details/mesamariposa-desktop-rims-round-coffee-table-1-after.png)
[Desktop: Before · rocking-chair](renders/furniture-details/mesamariposa-desktop-compound-rocking-chair-1-before.png)
[Desktop: After · rocking-chair](renders/furniture-details/mesamariposa-desktop-compound-rocking-chair-1-after.png)
[Desktop: Wood and furniture edge · 220 mm macro · inspection light](renders/material-details/desktop-mesamariposa-wood.png)
[Desktop: Core powder coat · 90 mm macro · inspection light](renders/material-details/desktop-mesamariposa-core.png)
[Mobile emulation: Before · round-coffee-table](renders/furniture-details/mesamariposa-mobile-rims-round-coffee-table-1-before.png)
[Mobile emulation: After · round-coffee-table](renders/furniture-details/mesamariposa-mobile-rims-round-coffee-table-1-after.png)
[Mobile emulation: Before · rocking-chair](renders/furniture-details/mesamariposa-mobile-compound-rocking-chair-1-before.png)
[Mobile emulation: After · rocking-chair](renders/furniture-details/mesamariposa-mobile-compound-rocking-chair-1-after.png)
[Mobile emulation: Wood and furniture edge · 220 mm macro · inspection light](renders/material-details/mobile-mesamariposa-wood.png)
[Mobile emulation: Core powder coat · 90 mm macro · inspection light](renders/material-details/mobile-mesamariposa-core.png)

[Material review](materials.html) · [Render audit](render-audit.json) · [Material-review audit](material-review-audit.json) · [Technical notes](README.md)

Desktop review folder: /home/liam/Desktop/Featured home surfaces - 2026-12-20

Historical runs (not substituted into current tables):

[benchmark-aligned.json](benchmark-aligned.json) · [benchmark-aurora-recheck.json](benchmark-aurora-recheck.json) · [benchmark-before-furniture.json](benchmark-before-furniture.json) · [benchmark-final.json](benchmark-final.json) · [benchmark-furniture-complete.json](benchmark-furniture-complete.json) · [benchmark-furniture-final.json](benchmark-furniture-final.json) · [benchmark-furniture-lake-probe.json](benchmark-furniture-lake-probe.json) · [benchmark-furniture-reviewed.json](benchmark-furniture-reviewed.json) · [benchmark-lake-mobile-recheck.json](benchmark-lake-mobile-recheck.json) · [benchmark-mobile-fix-packed-transform.json](benchmark-mobile-fix-packed-transform.json) · [benchmark-mobile-fix-probe.json](benchmark-mobile-fix-probe.json) · [benchmark-mobile-fix-vegetation.json](benchmark-mobile-fix-vegetation.json) · [benchmark-mobile-fix-vertex-rotation.json](benchmark-mobile-fix-vertex-rotation.json) · [benchmark-mobile-repaired.json](benchmark-mobile-repaired.json) · [benchmark-packed-confirmed.json](benchmark-packed-confirmed.json) · [benchmark-packed-lake-confirm.json](benchmark-packed-lake-confirm.json) · [benchmark-packed.json](benchmark-packed.json) · [benchmark-pass1.json](benchmark-pass1.json) · [benchmark-pass2.json](benchmark-pass2.json) · [benchmark-texture-budget.json](benchmark-texture-budget.json) · [render-audit-aligned.json](render-audit-aligned.json) · [render-audit-aurora-recheck.json](render-audit-aurora-recheck.json) · [render-audit-before-furniture.json](render-audit-before-furniture.json) · [render-audit-final.json](render-audit-final.json) · [render-audit-furniture-complete.json](render-audit-furniture-complete.json) · [render-audit-furniture-final.json](render-audit-furniture-final.json) · [render-audit-furniture-lake-probe.json](render-audit-furniture-lake-probe.json) · [render-audit-furniture-reviewed.json](render-audit-furniture-reviewed.json) · [render-audit-lake-mobile-recheck.json](render-audit-lake-mobile-recheck.json) · [render-audit-mobile-fix-packed-transform.json](render-audit-mobile-fix-packed-transform.json) · [render-audit-mobile-fix-probe.json](render-audit-mobile-fix-probe.json) · [render-audit-mobile-fix-vegetation.json](render-audit-mobile-fix-vegetation.json) · [render-audit-mobile-fix-vertex-rotation.json](render-audit-mobile-fix-vertex-rotation.json) · [render-audit-mobile-repaired.json](render-audit-mobile-repaired.json) · [render-audit-packed-confirmed.json](render-audit-packed-confirmed.json) · [render-audit-packed-lake-confirm.json](render-audit-packed-lake-confirm.json) · [render-audit-packed.json](render-audit-packed.json) · [render-audit-pass1.json](render-audit-pass1.json) · [render-audit-pass2.json](render-audit-pass2.json) · [render-audit-texture-budget.json](render-audit-texture-budget.json)
