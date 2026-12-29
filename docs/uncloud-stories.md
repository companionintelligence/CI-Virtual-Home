# UnCloud your life

> This is the production guide for the five filmed examples and their original portal demos. For the current [interactive stories](app-stories.md), [agent access previews](agent-worlds.md) and [live resident conversations](../webgpu/docs/HARBOUR.md), start with the [published site package](../webgpu/README.md).

Each featured home pairs an 18-second film with an [interactive object](interactive-homes.md). Open a gallery card and select the named example, such as **See how Noor uses Frigate**, or choose **Watch story** to play the film. Both lead to the same 3D stop. The gallery loads the selected video on demand. Closing it releases the media and returns to the home details.

The comparisons come from [Companion Hub alternatives](https://hub.ci.computer/store?category=alternatives). Each example demonstrates one task. The demos use local illustrations, prepared samples and fictional records. They require no connection to an installed app.

| Home | Object | Story | Alternative |
| --- | --- | --- | --- |
| Aurora | TV | Start movie night and see the pendants dim, curtains draw and screen light up. | Google Home → [Home Assistant](https://hub.ci.computer/store/home-assistant) |
| Lake Cabin | Deck camera | Follow two swans through a saved camera event. | Ring → [Frigate](https://hub.ci.computer/store/frigate) |
| Villa Mesa Mariposa | Turntable | Cut the count-in from an original recording and hear the selected passage. | Adobe Audition → [AudioMass](https://hub.ci.computer/store/audiomass) |
| Warehouse Loft | Poster | Switch between three prepared proofs and compare the red ink. | Midjourney → [ComfyUI](https://hub.ci.computer/store/comfyui) |
| Winthrop | Grand piano | Search the receipts for “tuning” to find the most recent visit. | Google Drive → [Paperless-ngx](https://hub.ci.computer/store/paperless) |

Start with a small question the room can answer. Who woke the camera? Show the swans. Name the app Noor chose, the service she used before and where the recording goes. A claim about privacy should describe the actual setup. The Hub listing price applies to the app. Hardware, hosting, licences and connected services may cost extra.

Edit [the shared copy](../assets/story/uncloud.ts) to change the question, app link or outcome. The [demo registry](../assets/story/demos.ts) maps each object to a home, family and stop. The app name opens the listing. **Compare alternatives** opens the Hub category. Visitors can also [shop for Core](https://ci.computer/core), [download Hub](https://ci.computer/download) or [explore Server on a Stick](https://ci.computer/store/p/server-on-a-stick).

The [video scripts](../copy/videos/) include an editable post for each film. The [post text](../scripts/film/uncloud-posts.json) and [shared formatter](../scripts/film/uncloud-posts.mts) supply the same drafts to the copy book, the desktop review and Brand Studio. Each draft names the app and one service from its Hub listing. The formatter checks the comparison and price against the catalog snapshot. Refresh the snapshot and recheck the task before publication. Editing a post leaves the movie, voice track and subtitles unchanged.

## Produce the 50-film series

The [episode list](../scripts/film/uncloud-series.json) contains ten distinct stories for each of the five homes. Every episode uses a different Companion Hub app, a question, an illustrated three-step example, a result and one product destination on ci.computer. The closer shows Core, Hub running on a computer, or the Server on a Stick USB installer with its host PC. Each demo uses fictional data. External services, model hardware and devices may still be required for the underlying workflow. Check the linked store listing before quoting capabilities. The first episode per home corresponds to its interactive object. The other 45 are social edits.

| Home | 01–05 | 06–10 |
| --- | --- | --- |
| Aurora | Home Assistant, Twenty, Stirling-PDF, Mealie, Spliit | Forgejo, Solidtime, Radicale, n8n, Rallly |
| Lake Cabin | Frigate, Immich, Navidrome, Grocy, Tandoor Recipes | Gitea, Syncthing, Open WebUI, Jellyfin, AdventureLog |
| Villa Mesa Mariposa | AudioMass, LibreTranslate, HomeHub, Obsidian, Nextcloud | mStream, PhotoPrism, VaultWarden, Donetick, Jitsi Meet |
| Warehouse Loft | ComfyUI, Penpot, Inkscape, tldraw, Baserow | Postiz, Invoice Ninja, Docuseal, Linkwarden, Ghost |
| Winthrop | Paperless-ngx, HomeBox, Habitica, BookStack, BookLore | Audiobookshelf, Karakeep, Memos, Miniflux, Baikal |

Use Node 22.15+, the project dependencies, Playwright Chromium, Python 3.11+ with Pycairo, NumPy, SciPy and Pillow, Lato and DejaVu Sans fonts, FFmpeg with SVG, WebP, H.264 and AAC support and ffprobe. Refresh plans and baked tracks before filming changed geometry. For speech, use the [offline voice environment](../scripts/voice/synth.py) with the pinned Kokoro weights and voice files for Emma and Isabella. The mixer uses the project voice registry and lexicon. Its default interpreter is `~/.cache/ci-video-kit/kokoro/venv/bin/python`. Set `CI_VIDEO_KOKORO_HOME` and `HF_HOME` for alternate local caches or pass `--python` to the mixer. Takes are cached under the output directory.

Use a fresh output directory outside the site. The commands below assume Linux with EGL.

```sh
export PORTAL_GL=egl
OUT="$HOME/Videos/uncloud-screening"
pnpm run build
pnpm run review:showcase --strict
pnpm run story:uncloud:compose "$OUT" --check
pnpm run story:uncloud:score "$OUT"

# Start with the two pilot stories. --sample produces six stills per camera.
pnpm run story:uncloud:rooms --out "$OUT" --house lakecabin,aurora --shots feature,core,hub --sample
pnpm run story:uncloud:rooms --out "$OUT" --house lakecabin,aurora --shots feature,core,hub
pnpm run story:uncloud:mix --out "$OUT" --only frigate home-assistant
pnpm run story:uncloud:compose "$OUT" --apps frigate,home-assistant
pnpm run story:uncloud:audit "$OUT" --partial

# After inspecting both pilots, render the full set.
pnpm run story:uncloud:rooms --out "$OUT" --proof
pnpm run story:uncloud:rooms --out "$OUT"
pnpm run story:uncloud:mix --out "$OUT"
pnpm run story:uncloud:mix --out "$OUT" --verify-only
pnpm run story:uncloud:compose "$OUT" --jobs 4
pnpm run story:uncloud:audit "$OUT"
pnpm run story:uncloud:watch "$OUT" --pack
node --experimental-strip-types scripts/test-uncloud-library.mts "$OUT"
pnpm --silent run story:brand-studio --uncloud "$OUT" --dry-run --json > "$OUT/brand-studio.json"
```

The first nine seconds show the task. The product appears from 9 to 12 seconds, followed by six seconds for disclosures. Episode 01 uses a native 30 fps feature shot per home. The other episodes combine two 4.5-second room views from the [camera list](../scripts/film/uncloud-shots.json) with original motion illustrations. These room views use 12 fps sampling and frame blending. Animated artwork and product shots run at 30 fps. The composer delivers 540 frames at 1080 × 1920 with 48 kHz stereo AAC.

The [cue sheet](../scripts/film/mix-uncloud.json) sets narration, sound captions and effects in seconds. The [score](../scripts/film/series-score.mts) continues under the disclosures. The mixer writes 48 kHz WAV files, timed WebVTT and additive tracks for voice, effects, room tone and music. Its verification pass checks their exact sum, timing, caption freshness, integrated level within 0.7 LU of −16 LUFS and peak at most −1 dBTP after a test AAC encode.

The audit decodes every frame, samples eight pictures per episode in `proofs/` and checks timing, blank frames, holds, loudness, duplicate stories and sidecar hashes. Inspect all camera cuts and check the reduced gallery version. To redo the villa feature, use `story:uncloud:rooms --out "$OUT" --house mesamariposa --shots feature`, then `story:uncloud:compose "$OUT" --apps audiomass`. Rebuild affected editions and repeat audit, packaging and handoff after edits.

## Compare edits and prepare delivery

```sh
pnpm run story:uncloud:mix --out "$OUT" --music-effects
pnpm run story:uncloud:mix --out "$OUT" --music-effects --verify-only
pnpm run story:uncloud:mix --out "$OUT" --audition
pnpm run story:uncloud:compose "$OUT" --music-effects
pnpm run story:uncloud:compose "$OUT" --clean
pnpm run story:uncloud:compose "$OUT" --audition
pnpm run story:uncloud:compose "$OUT" --alternate
for edition in clean music-effects
do
  pnpm run story:uncloud:audit "$OUT/$edition"
  pnpm run story:uncloud:watch "$OUT/$edition" --pack
  node --experimental-strip-types scripts/test-uncloud-library.mts "$OUT/$edition"
done
pnpm run story:uncloud:audit "$OUT/variants" --partial
pnpm run story:uncloud:audit "$OUT/auditions" --partial
pnpm run story:uncloud:review "$OUT" --pack
pnpm run story:uncloud:delivery:test
```

- Open `review.html` to compare the same moment across editions. The clean master keeps product copy and narration with separate captions. The music and effects mix removes narration and speech ducking. The five opening tests change only the opening text. The two pilot auditions use a second synthetic voice.
- Open `index.html` for playback or `table.html` for the searchable list. Each complete ZIP includes both views, all movies, posters, WebVTT, proof sheets, metadata and the audit. Each home ZIP contains ten films, captions and a proof sheet. Only a complete passing report with matching hashes can be packed.
- The Brand Studio handoff is an offline preview with a file hash, caption track, offer, URL and proposed social copy per master. It does not upload or schedule posts. The comparison page checks the local catalog and shows missing names in the claims snapshot and app-specific caveats. These checks cannot establish product readiness. Review hardware, real app behavior, campaign copy and rights before publication.
- Refresh gallery copies with `pnpm run story:uncloud:clips --from "$OUT" --series` after reviewing episode 01 from each home. Then rebuild and test the portal below. Keep all other masters outside the public build.

## Link the social videos to the interactive scenes

Each video has a stable short URL such as [Lake Cabin’s Immich album](https://homes.ci.computer/s/immich). Keep published app slugs stable when editing the series. The curated build writes Cloudflare Pages redirects to `_redirects` and a film catalogue to `story/episodes.json`. Each redirect supplies the home, family, camera stop and a unique film ID in `utm_content`. The interactive product buttons carry that ID forward. A scan and a click on the same short link share the same ID.

Episode 01 opens the featured object. Episodes 02–10 open a three-step scripted example at a stop used in the film. Visitors can look around or resume the family tour. The Share control copies the short link while the film scene is active. The ordinary gallery and tours work without loading the episode catalogue.

Use the narrated masters in `OUT` and a separate `SOCIAL` output directory. The QR step requires Pillow, qrcode, zxing-cpp, Lato and FFmpeg with librsvg and libx264. It verifies the QR on every frame of the six-second slate and compares the opening picture and complete audio packets with the originals.

```sh
SOCIAL="$OUT/social"
python3 scripts/film/scene-qr.py --source "$OUT" --out "$SOCIAL"
mkdir -p "$SOCIAL/captions"
cp "$OUT"/captions/*.vtt "$SOCIAL/captions/"
python3 scripts/audit-uncloud-series.py "$SOCIAL"
pnpm --silent run story:brand-studio --uncloud "$SOCIAL" --dry-run --json > "$SOCIAL/brand-studio.json"
python3 scripts/film/desktop-review.py --source "$OUT" --social "$SOCIAL" --out "$HOME/Desktop/Uncloud Review"
pnpm run build
pnpm run portal:build -- --strict-families
node --experimental-strip-types scripts/test-scene-links.mts
```

The local test follows each generated destination. After deployment, run the same test with `--live` to exercise the public short links. Use `--apps frigate,immich --layout mobile --reload` for a focused refresh test. Open the review folder’s `index.html` to watch the films, copy a post or open its scene. Each MP4 has a same-name TXT and VTT. The table in `manifest.tsv` matches them by film ID. These commands do not publish or schedule social posts.

## Reproduce the legacy 12-second standalone films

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

For the current series use the clip command with `--series` above. Only when reproducing the legacy films, use `pnpm run story:uncloud:clips --from "$MASTERS"` with the directory printed by the standalone renderer.

```sh
pnpm run portal:build -- --strict-families
pnpm run story:copy
pnpm run story:uncloud:test --shots /tmp/uncloud-gallery
node --experimental-strip-types scripts/test-home-demos.mts --shots /tmp/uncloud-demos
```

The public preview includes only the five 540 × 960 web copies in `portal/uncloud/`. The encoder checks frame count, duration, codecs, dimensions, stereo sound and a 2.2 MB size limit before replacing a clip. The optional all-homes gallery omits the film buttons and files. Keep the full-size masters separately for social publishing.

Chromium tests use a desktop and three touch layouts. They exercise the player, lazy loading, tour links and each interactive example. Repeat the playback and touch checks on physical iOS and Android devices before a campaign launch.
