# Core device asset review

20 December 2026 · [Visual comparison](core-review.html)

The preview's procedural Core factory matches GitHub main. There is no newer suitable drop-in Core model in the checked local CI-Common and Brand Studio assets. Their exported chalk and charcoal GLBs are identical copies of the September 15 export and predate the October 20 correction to the front control row. Replacing the current model with those exports would regress its geometry.

| Source | Finding | Use |
| --- | --- | --- |
| CI-Virtual-Home `room-creator.html`, `AssetFactory.createCompanionCore` | Current shared procedural enclosure, including the later control-row correction | Base for this rendering study |
| CI-Common `generated/infographics/assets/models/companion-core-*-prone.glb` | Older exports of this same factory; no added normal, roughness or occlusion maps | Keep as historical exports |
| CI-Brand-Studio `asset-engine/generated/infographics/assets/models/` | Identical older GLBs | No quality upgrade |
| CI-Common `assets/graphics/devices/photo-chalk-front-cutout.png` | Owner-attested photograph with its background removed; provenance recorded in `DEVICE-ASSET-PROVENANCE.md` | Appearance reference, not a source of measurements or port specifications |
| [Core 192 listing](https://ci.computer/store/p/core-192) | New hardware listing; scheduled January 2027. Its specifications describe a 4.5 L Framework enclosure, unlike the older campaign's 4.3 L case | Reconcile case, photos and CAD before building a distinct Core 192 asset |

## Revision 2 · device asset only

[Orbit the asset](core-device.html?revision=2) · [Button detail](core-device.html?revision=2&view=button)

- Hole diameter is 1.4 mm instead of 2 mm, with the same lattice centres, pitch and panel borders. The hole area is 49% of its former area.
- The three perforated panels now use opaque masked materials with depth writes. This prevents the room occlusion pass from treating the enclosure as glass. Interior parts have shadow casting disabled; the room lighting and post-processing are unchanged.
- The front panel has a real circular cutout. The cap rests 0.6 mm behind the case face and moves to 1.3 mm when pressed. The bezel and status ring are flush, with no overlapping coplanar ring faces. A 96-segment cutout avoids clipping the outer ring.
- The chassis remains 232 × 90 × 205 mm in width/height/depth. Total bounds are 2.9 mm shallower because the former protruding button no longer defines the front extent.

Four standalone GLBs are in `models/`, covering both finishes and orientations. [Asset checks](core-asset-audit-v2.json) verify masks, power state, fan, connector anchors, the recessed-cap ray hit, and all 24 sampled points around the flush rim. [Render checks](core-device-render-audit-v2.json) cover 16 device-only views on desktop and mobile. [Context checks](core-context-audit-v2.json) contain two device-only crops through the existing home renderer.

Only the Core asset, its exports and its dedicated review files were updated. The homes, story scripts, landing layout, shared styles and video outputs were not edited or re-rendered.

## First refinement

The isolated review adapter adds small front-panel bevels, separates the mesh's coverage from its paint colour for linear filtering, uses the scene's existing environment on a rougher powder-coated finish, darkens the fan blades, removes the decorative fan-hub ring and desk glow, and restrains the power-button light.

The same enclosure, front and rear ports, camera pose, support position, power state, fan animation and cable anchors are retained. The frame factory, source exports and production site are unchanged. `?core=original` restores the source rendering in a preview.

[Render audit](core-render-audit.json) records before/after desktop and mobile views and checks all four finish/pose combinations for unchanged bounds and working power, fan and connector APIs. The renderer's last-pass counters describe its post-processing pass, not a benchmark of scene performance.

## Next asset update

1. Reconcile which shipping enclosure each hardware SKU uses. The current campaign chassis notes, front-port notes and Core 192 listing do not agree sufficiently to justify silently substituting a new shape.
2. Build a shared product mesh from the confirmed CAD or measured unit. Give panels consistent edge radii, real seam depth, accurate connectors, and a coherent powder-coat material.
3. Author a detailed close-up version and a mobile version. Bake normal and occlusion detail, filter the perforation pattern across distance, and verify both finishes against the same product references.
4. Render the device in each featured home at its actual camera stops. Check contact shadows, highlights, silhouettes and mesh shimmer during movement before replacing exported models or rendering films.
