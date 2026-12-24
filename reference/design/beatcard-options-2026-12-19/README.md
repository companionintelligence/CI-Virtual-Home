# Three BeatCard options

19 December 2026 · [Open the comparison gallery](index.html)

| Option | Structure | Desktop | Mobile | Paired render |
| --- | --- | --- | --- | --- |
| 1 · Quiet card | Compact floating card; inset mobile sheet | [1440 × 900](renders/floating-desktop.png) | [390 × 844](renders/floating-mobile.png) | [View both](renders/option-1-comparison.png) |
| 2 · Reading rail | Full-height desktop rail; scene above the mobile reading area | [1440 × 900](renders/split-desktop.png) | [390 × 844](renders/split-mobile.png) | [View both](renders/option-2-comparison.png) |
| 3 · Story dock | Wide two-column desktop dock; full-width mobile dock | [1440 × 900](renders/dock-desktop.png) | [390 × 844](renders/dock-mobile.png) | [View both](renders/option-3-comparison.png) |

The native HTML/CSS mockups share the same current Rademaker stop, copy and freshly captured 3D scene. More, privacy details, theme switching and fullscreen work. Transport links open the published interactive tour; the mockup background itself is a still. Existing live tours are preserved while the three layouts are compared.

Each option uses one shared semantic token stylesheet and the canonical `ci-btn` implementation from CI-Common’s `site-system.css`. No palette is recreated in component CSS. The exact generated source files are pinned from CI-Common `main` commit `9469f73ccfd9498d2e009604c4a4833ebd6b78a9` (17 December 2026), fetched 19 December. [Source hashes](canon/source.json). This includes the latest contrast fixes, neutral surfaces and brighter dark primary. The optional upstream colorways are retained as source material; these layouts use the default palette.

The layouts use three canonical type roles: label 13px, body 17px and the responsive title (36.04px at desktop capture size; 27.2px on mobile). There are no monogram tiles, decorative leader lines or repeated app/comparison chip rows. One actor/text edge and a top-aligned action group replace the earlier nested alignments. The container uses `100svh`, with safe-area spacing and internal scrolling for short viewports. More preserves the current Before/Now text; pricing and privacy remain available in its disclosure.

[Render audit](render-audit.json) checks all six primary views in light/dark, font loading, at most three computed text sizes, top-aligned actions, viewport height and page overflow. [Responsive audit](responsive-audit.json) also covers 360 × 740 and 844 × 390, More/privacy interaction and the browser fullscreen API. Eighteen main/More/dark renders and three paired boards are included. Canonical source hashes and the CI-Common style lint pass. Actual mobile browser toolbars and WebXR are outside this mockup check.

To reproduce from the repository root:

```sh
python3 reference/design/beatcard-options-2026-12-19/sync-canon.py --fetch
python3 reference/design/beatcard-options-2026-12-19/build-previews.py
PORTAL_GL=default node --experimental-strip-types reference/design/beatcard-options-2026-12-19/capture-scene.mts
node --experimental-strip-types reference/design/beatcard-options-2026-12-19/render-options.mts
node --experimental-strip-types reference/design/beatcard-options-2026-12-19/render-review.mts
```

The CI-Common checkout is read via git objects; its working files are preserved. These are local review mockups, with no deployment or video/audio rendering.
