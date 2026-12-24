# Core and furniture surface pilot

This is an isolated, reviewable asset pilot. It adds a parametric powder-coat finish to the existing Core and bevels one existing dining table and one existing chair. Production homes, interactions, copy, tours and videos are unchanged. Furniture has not been rolled out across the homes.

Open http://127.0.0.1:8937/surface-study/index.html for the matched desktop/mobile renders and performance results. The interactive study runs at http://127.0.0.1:8937/surface-study/live.html. Opening `live.html` directly from disk redirects to that local server because JavaScript modules and fetched 3D models need HTTP. `live.html` provides Before/After, orbit, detail views, both Core finishes, coating controls and a short device-local render benchmark.

## Core finish

`core-microfinish.js` generates two seamless, deterministic 256 × 256 RGBA8 textures once, then reuses them. The normal map comes from periodic height noise; the roughness map varies around each finish's existing roughness. The maps use linear data, mipmaps and up to 4× anisotropy. This adds no triangles, meshes, material slots or draw calls. A separate physical UV set keeps grain scale independent from the vent mask.

Defaults: seed 1729; 12 mm tile; approximately 0.35 mm grain; 18 μm height amplitude; normal strength 0.3; roughness variation ±0.045. Grain remains intentionally fine. Controls are in the live viewer; the module additionally accepts 128/256/512 resolution and height amplitude. No animated noise or per-frame texture generation is used. Normal strength changes a uniform without rebuilding texture data. The pixel cache is limited to eight entries.

The two default maps cost approximately **0.667 MiB** including mipmaps, plus **45.5 KiB** for the physical UV attribute in this asset. These are active-model estimates, not total browser memory. Before/After review retains both variants in memory for fast switching; a production integration would retain only the chosen asset and share its maps between Core instances.

`models/core-chalk-after.glb` and `models/core-charcoal-after.glb` are portable default finishes. The source remains parametric. The exporter converts data maps to canvas images for Three r169 and corrects that exporter's metallic/roughness UV field from `channel` to glTF `texCoord` on the export clone only. The vendored library is unchanged. Round-trip loading verifies both maps still use UV1, physical tiling, all six shell meshes and the existing three opaque vent masks.

Bounds, positions, UV0, vent masks, button geometry, all 48 interior meshes and shadow flags are preserved. Internals still cast no shadows through the enclosure. There is no new lid mechanism.

## Table and chair

`furniture-bevel.js` uses the existing project's low-segment rounded-box approach on explicitly named BoxGeometry parts. Tabletop and chair seat use 3 mm radii; the chair back uses 4 mm. There are two segments across each rounded edge. Existing legs, materials, transforms and UV orientation remain unchanged. It adds no mesh or material and keeps exact outer bounds.

| Asset | Triangles before → after | Meshes / materials | GLB bytes before → after |
|---|---:|---:|---:|
| Table | 204 → 300 | 5 / 2 | 17,936 → 20,832 |
| Chair | 56 → 248 | 3 / 2 | 7,248 → 13,020 |

The source chair's existing pedestal design is retained. This study evaluates edge finish, not a furniture redesign. `extras.furnitureShadow` preserves procedural shadow flags for consumers to restore after glTF loading. The studio applies consistent cast/receive settings to both furniture variants for the lighting comparison.

## Reproduce

From the repository root, with the repository's local Playwright/Chromium harness installed:

```bash
PORTAL_GL=default node --experimental-strip-types reference/design/beatcard-refinements-2026-12-20/surface-study/export-core.mts
PORTAL_GL=default node --experimental-strip-types reference/design/beatcard-refinements-2026-12-20/surface-study/export-furniture.mts
PORTAL_GL=default node --experimental-strip-types reference/design/beatcard-refinements-2026-12-20/surface-study/audit-study.mts
```

The JSON audits record exact geometry/resource counts, matched camera matrices, rendering checks, runtime errors and timings. Keep export generation and performance measurement sequential to avoid GPU contention.

## Measurement limits and rollout

Both viewport profiles run in the same local Chromium on the host GPU. Mobile screenshots emulate a phone viewport and touch input; they are not measurements from a physical phone. The benchmark records fixed drawing-buffer dimensions, device and GPU identity, CPU render submission, and GPU timer query results where available. A GPU-fence wall-time proxy is separately labelled when used. Isolated render cost is not displayed FPS, load time or a full-house performance result.

Before wider integration, test representative furnished homes and a physical mid-range phone. Keep Core maps shared between instances; apply bevels to furniture whose edges can be seen in a tour. Preserve batching and instancing, and avoid adding edge meshes or extra materials. The pilot does not justify a blanket scene-wide rollout on its own.

## Measured comparison

Longer warmed run on Intel Mesa graphics, Chromium 154; GPU medians in milliseconds:

| Asset | Desktop before → after | Mobile emulation before → after |
|---|---:|---:|
| Core | 2.75 → 3.36 | 2.06 → 2.54 |
| Table | 1.50 → 1.28 | 0.94 → 1.05 |
| Chair | 1.25 → 1.26 | 1.62 → 1.83 |

The warmed pass uses A/B/B/A, 30 warm-up frames, 60 samples per trial, eight renders per sample, and GPU timer queries. The earlier short pass is preserved in `benchmark-first-run.json`; its variability prompted the longer pass. Negative deltas reflect measurement variation rather than an optimization. Timing covers dynamic shadows plus the single main render, without house postprocessing. The table does not establish full-scene or physical-phone headroom.

The review includes **28 captures**, identical cameras in each A/B pair, zero browser/shader errors, unchanged Core geometry/masks/shadow policy, finite furniture normals, exact furniture bounds and successful GLB reload checks. CPU submission medians, p95 timing, individual trials and drawing-buffer dimensions are in `benchmark.json`.
