# Seraphine Core reveal

This optional six-second portrait shot lifts Seraphine’s roofs, descends through the exposed library and settles on the Companion Core. The desk sits outside the upper floor’s footprint. The camera path is specific to this house.

Run from a built checkout with Node 22.15+, the project dependencies, generated `assets/*.js` modules and Playwright Chromium available. The script serves the checkout on loopback and creates a fresh `core-reveal-*` folder under `--out` or the system temporary directory. It prints the folder path.

## Check the shot

```sh
node --experimental-strip-types scripts/render-core-reveal.mts --smoke
```

Inspect the 360×640 JPEGs at frames 0, 41, 68, 81, 98, 129 and 179. Check the roof lift, the route to the desk and the title contrast at both ends. The smoke run skips night shader preparation, uses 1× sampling and checks that seeking back to frame 41 yields identical JPEG bytes. It also checks that ending the shot restores the roofs.

## Render the silent MP4

```sh
node --experimental-strip-types scripts/render-core-reveal.mts --video --out video
```

The titles use the bundled Manrope font. The opening asks “What runs this smart home?” The final shot holds on “Companion Core” with “Your own server.” and “Get it at ci.computer”.

This requires ffmpeg with libx264. On a Linux machine with compatible GPU drivers, prefix either command with `PORTAL_GL=egl` for hardware-accelerated Chromium. The output is `seraphine-core-reveal.mp4` at 1080×1920, 30 fps, 180 frames. The script reuses the ad encoder settings. It leaves the portal, campaign manifests and story locks untouched.

The editor page registers a temporary preset through `presetFromStory`. CI’s story track samples the camera and roof opacity. The visibility system’s `shotPose` hook sets the roof height from its starting position and the same frame fraction, `i / 179`. The offline renderer warms the composer and steps one frame at a time. For byte comparisons, keep the browser, graphics driver, capture settings and encoder versions fixed.
