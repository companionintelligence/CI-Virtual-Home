# Core device · revision 2

[Orbit the device](../core-device.html?revision=2) · [Asset checks](../core-asset-audit-v2.json)

| Finish | Horizontal | Upright |
| --- | --- | --- |
| Chalk | [GLB](core-chalk-prone.glb) | [GLB](core-chalk-upright.glb) |
| Charcoal | [GLB](core-charcoal-prone.glb) | [GLB](core-charcoal-upright.glb) |

Units are metres. The front faces −Z; Y is up. The nominal enclosure is unchanged at 232 × 90 × 205 mm in width/height/depth.

Perforation diameter is 1.4 mm, reduced from 2 mm while preserving hole centres and pitch. The panels use standard glTF `MASK` materials with a 0.5 cutoff. Preserve depth writes when loading them; alpha-to-coverage improves their rendered edges.

The power cap sits 0.6 mm behind the case face in these exports. The procedural source also supports a pressed depth of 1.3 mm. Bezel and status ring are flush with the front panel. The cutout is real geometry.

glTF has no standard cast-shadow flag. Each mesh carries `coreSurface` and `coreShadowCast` extras. The supplied viewer honors them: meshes marked `interior`, and meshes with `coreShadowCast: false`, do not cast shadows. This is required to retain the requested shading when another scene loads the asset.

Regenerate from the repository root with:

```sh
PORTAL_GL=default node --experimental-strip-types reference/design/beatcard-refinements-2026-12-20/export-core-study.mts
```

These are the isolated device-review exports, not a production deployment or a new hardware SKU.
