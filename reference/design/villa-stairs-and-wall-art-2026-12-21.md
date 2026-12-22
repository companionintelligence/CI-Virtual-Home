# Villa stairs, racing screen and wall art

Wall art uses a **top edge of 6 ft (1.8288 m) above the room floor**. This is the confirmed placement rule. The layout tool retains each existing work in its room, tests complete wall backing, openings, door sweeps and furniture, and tries alternative wall positions before reducing a frame to fit. New art is restricted to the occupied unit in apartments.

The fleet has 217 existing wall-art groups plus 218 new framed prints across 36 homes. Each home receives 4–8 new prints, with no repeated new style inside that home. All 218 new prints match the actual built-world bounds; all 435 groups pass the mount/height audit.

## Artwork

The ten styles in [the render library](geometry-art-2026-12-21/library.html) use coloured triangles and the home's existing palette. Each framed piece is one mesh with a shared vertex-colour material, 28–280 triangles, a shallow chamfered frame and zero texture maps. The new prints add 24,464 triangles and about 2.52 MiB of geometry across the entire fleet. The surface enrichment classifier skips this material so no normal/roughness maps are attached later.

`assets/props/procedural-art.ts` defines the artwork. `wall-art.artStyle` selects a composition. Its independent random stream leaves existing furniture/decor seeds unchanged. Reviewed former dress art retains its original dress key. The exact, hash-guarded dress adjustment ledger preserves the other props.

```sh
node --experimental-strip-types scripts/refresh-wall-art.mts --top 1.8288 --out /tmp/wall-art-layout.json
node --experimental-strip-types scripts/refresh-wall-art.mts --top 1.8288 --write
node --experimental-strip-types scripts/audit-wall-art.mts --out /tmp/wall-art-audit.json
```

After a source edit, regenerate plans, index, isometrics, floorplans, casting, affected story bakes, gallery renders and the portal. The audit compares source placement to the actual built geometry, including wall-mount snapping.

## Villa stair opening

The upper glass guard follows the two exposed edges of the actual floor opening. Its long run ends at z=1.975 and the return ends at x=3.32, leaving the bookcase approach open. The native timber stair repair clips the steel spine below the landing soffit (top 3.149 m), aligns the final tread with the 3.2 m finished floor, and gives inclined glass vertical ends at the flight ends. It adds no repair triangles to the shared flight. The Villa's return guard adds 36 triangles.

## One more lap upstairs

The existing guest-room racing screen animates only at Iyer's `guest-session` stop. Road markings move and the sun sinks over 12 seconds. Camera movement, travel, seeking, hidden documents and free-camera mode freeze it. Leaving the stop restores the authored still; reduced-motion mode keeps the still and allocates no animation resources.

The shader reuses the original screen texture, with no texture uploads or independent animation loop. The Director supplies its clock and draw requests. This is a live interactive-tour effect; existing exported videos are not changed by it.

The two frog-art beats retain their artwork, apps and interactions. They now anchor to the painting itself, with framing checked at desktop and multiple phone sizes after the height change.

## Checks

```sh
node --experimental-strip-types --test scripts/test-procedural-art.mts scripts/test-wall-art-layout.mts scripts/test-stair-landings.mts scripts/test-racing-screen.mts
node --experimental-strip-types --test scripts/test-mesamariposa-art.mts
```

Browser evidence is captured from the normal viewer with batching enabled, on desktop and touch-emulated mobile on the host GPU. It includes stair opening/landing/bookcase views, normal and reduced-motion racing-screen checks, and every story stop in the five featured homes.
