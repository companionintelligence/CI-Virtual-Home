# Uncloud stories

Each featured home pairs a 12-second film with an [interactive object](interactive-homes.md). Open a gallery card, choose **Watch story**, then enter the same 3D stop from the player. The gallery loads the selected video on demand. Closing it releases the media and returns to the home details.

The comparisons come from [Companion Hub alternatives](https://hub.ci.computer/store?category=alternatives). Each example demonstrates one task. The demos use local illustrations, prepared samples and fictional records. They require no connection to an installed app.

| Home | Object | Story | Alternative |
| --- | --- | --- | --- |
| Aurora | TV | Start movie night and see the pendants dim, curtains draw and screen light up. | Google Home → [Home Assistant](https://hub.ci.computer/store/home-assistant) |
| Lake Cabin | Deck camera | Follow two swans through a saved camera event. | Ring → [Frigate](https://hub.ci.computer/store/frigate) |
| Villa Mesa Mariposa | Turntable | Cut the count-in from an original recording and hear the selected passage. | Adobe Audition → [AudioMass](https://hub.ci.computer/store/audiomass) |
| Warehouse Loft | Poster | Switch between three prepared proofs and compare the red ink. | Midjourney → [ComfyUI](https://hub.ci.computer/store/comfyui) |
| Seraphine | Grand piano | Search the receipts for “tuning” to find the most recent visit. | Google Drive → [Paperless-ngx](https://hub.ci.computer/store/paperless) |

Edit [the shared copy](../assets/story/uncloud.ts) to change the question, app link or outcome. The [demo registry](../assets/story/demos.ts) maps each object to a home, family and stop. After the action, visitors can [shop for Core](https://ci.computer/core), [download Hub](https://ci.computer/download) or browse alternatives.

## Produce the 50-film series

The [episode list](../scripts/film/uncloud-series.json) contains ten distinct stories for each of the five homes. Every episode uses a different Companion Hub app, a question, an illustrated three-step example, a result and a call to shop for Core or download Hub at ci.computer. Each demo uses fictional data. External services, model hardware and devices may still be required for the underlying workflow. Check the linked store listing before quoting capabilities. The first episode per home corresponds to its interactive object. The other 45 are social edits.

| Home | 01–05 | 06–10 |
| --- | --- | --- |
| Aurora | Home Assistant, Twenty, Stirling-PDF, Mealie, Spliit | Forgejo, Solidtime, Radicale, n8n, Rallly |
| Lake Cabin | Frigate, Immich, Navidrome, Grocy, Tandoor Recipes | Gitea, Syncthing, Open WebUI, Jellyfin, AdventureLog |
| Villa Mesa Mariposa | AudioMass, LibreTranslate, HomeHub, Obsidian, Nextcloud | mStream, PhotoPrism, VaultWarden, Donetick, Jitsi Meet |
| Warehouse Loft | ComfyUI, Penpot, Inkscape, tldraw, Baserow | Postiz, Invoice Ninja, Docuseal, Linkwarden, Ghost |
| Seraphine | Paperless-ngx, HomeBox, Habitica, BookStack, BookLore | Audiobookshelf, Karakeep, Memos, Miniflux, Baikal |

Use Node 22.15+, the project dependencies, Playwright Chromium, Python 3 with Pycairo, NumPy and Pillow, the Lato and DejaVu Sans fonts and FFmpeg with SVG, WebP, H.264 and AAC support. The example assumes Linux with EGL. Use a fresh output directory outside the site build. Refresh the five plans and baked tracks before filming changed geometry.

```sh
export PORTAL_GL=egl
OUT=video/uncloud
pnpm run build
pnpm run review:showcase --strict
pnpm run story:uncloud:compose "$OUT" --check
pnpm run story:uncloud:rooms --out "$OUT" --proof
pnpm run story:uncloud:rooms --out "$OUT"
pnpm run story:uncloud:score "$OUT"
pnpm run story:uncloud:compose "$OUT" --jobs 4
pnpm run story:uncloud:audit "$OUT"
pnpm run story:uncloud:watch "$OUT" --pack
node --experimental-strip-types scripts/test-uncloud-library.mts "$OUT"
```

The [camera list](../scripts/film/uncloud-shots.json) selects 56 moving views from the five baked tours. A film pairs two 4.5-second shots with a three-second product close shared within each home. The camera samples at 12 fps with frame blending to 30 fps. Graphics render at 30 fps. The [original scores](../scripts/film/series-score.mts) run for six bars at 120 BPM. The delivered MP4s are 1080 × 1920 at 30 fps with stereo AAC at 48 kHz. Review the six samples per episode in `proofs/` for framing, readability and continuity. The audit decodes every frame and checks duration, timestamps, exposure, holds, audio levels and duplicates. It compares story content before the shared product close.

To redo a shot, use `story:uncloud:rooms --out "$OUT" --house mesamariposa --shots records-trim`, then `story:uncloud:compose "$OUT" --apps audiomass,mstream`. Re-run the audit and pack steps after changes. Use `--partial` on the audit only for work in progress. Packaging checks the master hashes against a complete passing report. Open `index.html` for playback or `table.html` for the full searchable table. The complete ZIP includes both views, all movies, posters, proof sheets, metadata and the audit. Per-home ZIPs contain ten films and one proof sheet.

After reviewing episode 01 from each home, refresh the five small gallery files with `pnpm run story:uncloud:clips --from "$OUT" --series`, then rebuild and test the portal as below. Keep the other masters outside the public build.

## Produce the original five standalone films

Use Node 22.15+, the installed project dependencies, Playwright Chromium, FFmpeg with libx264 and AAC, and ffprobe. On a Linux host with supported drivers, set `PORTAL_GL=egl` for GPU rendering. Rebuild the house plans, family camera tracks and showcase previews after staging changes.

```sh
pnpm run build
pnpm run review:showcase --strict
pnpm run story:uncloud --smoke --out video
pnpm run story:uncloud --video --out video
```

The renderer prints a fresh output directory for each run. Add `--house aurora,seraphine` to limit the render. Check the nine proof frames per home for obstructions, caption fit and framing before rendering full size. The [scene](../scripts/film/uncloud-scene.mts) animates the objects, [titles](../scripts/film/uncloud-titles.mts) draw the captions and [audio](../scripts/film/uncloud-audio.mts) generates the soundtrack. Each master has 360 frames at 30 fps, 1080 × 1920 H.264 video and stereo AAC. The [six-second Core reveal](core-reveal.md) uses its own camera path and is silent.

## Review and ship

Watch the full masters with and without sound. Check the opening question, the action at 2.5 seconds, the result at 6.5 seconds and the product shot at 9 seconds. Inspect the entire camera move for wall crossings, lamp bases and cable placement. Compare the [geometry checks](showcase-geometry.md) with the actual frames.

Set `MASTERS` to the reviewed directory printed by the video run. Pass the same `--house` filter to the clip step for a partial refresh.

```sh
pnpm run story:uncloud:clips --from "$MASTERS"
pnpm run portal:build -- --strict-families
pnpm run story:copy
pnpm run story:uncloud:test --shots /tmp/uncloud-gallery
node --experimental-strip-types scripts/test-home-demos.mts --shots /tmp/uncloud-demos
```

The public preview includes only the five 540 × 960 web copies in `portal/uncloud/`. The encoder checks frame count, duration, codecs, dimensions, stereo sound and a 2.2 MB size limit before replacing a clip. The optional all-homes gallery omits the film buttons and files. Keep the full-size masters separately for social publishing.

Chromium tests use a desktop and three touch layouts. They exercise the player, lazy loading, tour links and each interactive example. Repeat the playback and touch checks on physical iOS and Android devices before a campaign launch.
