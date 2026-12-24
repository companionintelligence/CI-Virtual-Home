# Core enclosure geometry

`enclosure.sculta` is the parametric source for two solids: a front plate with five real openings and
small pressed USB lips, and a continuous U-cover rim with rounded upper folds. The lid's three large
windows retain the existing procedural perforation maps; thousands of ventilation holes are not
modelled as polygons.

The source uses metres and the Core's body coordinates: X across its width, Y up, Z depth, front +Z.
The generator reverses Sculta's glTF Y-up export rotation to preserve those existing native transforms.
Both solids must be watertight, connected and manifold. The current export has 668 front-plate and
152 lid-rim triangles. These are added to the existing model; materials, internals and controls stay
with the native factory and enclosure refinement.

```sh
pnpm core:geometry
pnpm core:geometry --check
pnpm build
node --experimental-strip-types --test scripts/test-core-sculta.mts scripts/test-core-wake.mts
```

The offline tool is pinned to `sculta-3d@0.4.7`. It is not a runtime dependency. Its generated
`assets/core-sculta-data.ts` is deterministic and carries the source checksum. The model test also
checks the exported triangle topology independently, including genus, openings and vertex normals.

`assets/core-sculta.ts` attaches the geometry after the established power/vent refinement and before
featured-surface enrichment. The original material objects supply all colours, roughness, normals,
perforation coverage, shadows and shader callbacks. Cropped vent quads retain the original physical
point-to-UV0 relationship. Their original textures and matching depth/distance materials are reused.

The additive `core.userData.core.setOpen(0..1)` API releases the cover by 1.5 mm, slides it back 40 mm,
then lifts it to 125 mm while retreating another 50 mm. It is an absolute pose, safe for arbitrary
seeks and repeated closes. The default remains closed. Power, button travel, ring illumination,
fan controls, cable anchors, prone/upright transforms and the exact closed bounds are preserved.
The existing tours do not acquire new controls or camera motion.
