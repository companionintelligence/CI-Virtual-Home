# Option 1 · three tighter refinements

20 December 2026 · [Comparison gallery](index.html)

All three retain the selected floating-card structure. Desktop outside margins are **12px** (previously 122px at 1440px); mobile outside margins are **8px** (previously 16px). Inside padding is 12–16px, with the house badge reduced to its name only. The native app price and Privacy & costs disclosure now sit at the bottom right, beside “Fictional family. Real software.” in all three options. The duplicate badge at the top left of the scene is removed; the footer disclosure stays visible and accessible.

| Option | Desktop card | Inside padding | Desktop | Mobile | Both |
| --- | ---: | --- | --- | --- | --- |
| 1 · Compact | 440px | 16px desktop / 12px mobile | [Render](renders/compact-desktop.png) | [Render](renders/compact-mobile.png) | [Compare](renders/option-1-comparison.png) |
| 2 · Wide and shallow | 520px | 16px desktop / 12px mobile | [Render](renders/wide-desktop.png) | [Render](renders/wide-mobile.png) | [Compare](renders/option-2-comparison.png) |
| 3 · Details first | 496px | 12px | [Render](renders/inline-desktop.png) | [Render](renders/inline-mobile.png) | [Compare](renders/option-3-comparison.png) |

## Core device rendering study

[Core revision 2 and comparison](core-review.html) · [Orbit the device](core-device.html?revision=2) · [Asset audit](core-device-audit.md). The three previews now use the rendering refinement; add `?core=original` to compare the source model. Revision 2 reduces mesh-hole diameter by 30%, removes internal-part shadows, and recesses the power cap behind a flush ring. Four updated GLBs are in `models/`. This is the existing enclosure, not a representation of Core 192.

## Restored information and controls

The live preview runs the current built 3D viewer and real BeatCard. Existing DOM nodes are restyled and moved with their original event handlers. The current source supplies the app IDs, official logos, Hub links, comparisons, prices, privacy disclosures, Before/Now text, agent dialogue and notices.

- Person and “with the agent” context.
- Official app logo and listing link; the Hermes listing uses the actual `ci-hermes` ID.
- A visible **Look around** button using the native gallery-entry camera action.
- A visible **More** label, retaining the existing expandable Before/Now panel.
- Visible **Hub app $0 · Privacy & costs** in the bottom-right footer, beside the fictional-family disclosure; the original privacy disclosure remains independently expandable.
- The agent’s scripted reply at the appropriate story state and the internet/provider note.
- App-alternative links where authored; six extra renders show Blockbench / MagicaVoxel. The preview restores the authored comparison from the runtime beat when the gallery-entry layout removes it.
- Chapters, previous/next home, share, fullscreen and About.
- Native play/pause, seek, time, time-of-day, Path, Fly and quality controls. Mobile retains the full controls menu.
- The gallery-entry Look around action is present in the previews. Narration controls follow actual audio availability. Rademaker has no rendered narration, so its native sound button stays unavailable.

The house badge’s former area/storey metadata is cleared and hidden, including accessibility exposure. Household scripts, apps, scenes and camera tracks are preserved. The preview copies the built `dist/` into ignored `site/`; production sources remain unchanged.

## Styles and review

All variants consume the unchanged CI-Common token and canonical button styles from the selected option’s pinned upstream source: commit `9469f73ccfd9498d2e009604c4a4833ebd6b78a9`. [Provenance](provenance.json) · [Canonical source hashes](canon/source.json).

The three type roles remain label 13px, body 17px, and responsive title (36.04px desktop / 27.2px mobile at these viewports). The stage and iframe use `100svh`; button groups align at their top edge. Cards scroll internally when expanded or on short screens.

[Render audit](render-audit.json) verifies six desktop/mobile views, all visible information, the footer price to the right of the fictional-family line, three type sizes, top-aligned card actions, viewport bounds and absence of page overflow. [Controls audit](controls-audit.json) checks six app/comparison views, chapters, real playback, the Look around free-camera action and exit, retained native tools, plus 360 × 740 and 844 × 390 layouts. More/privacy expansion is exercised in the render pass. Dark-theme, expanded More, expanded privacy and mobile-controls renders are included. The native reduced-motion mode shows the complete scripted card in the main captures.

## Reproduce

From the repository root, refresh the preview’s `site/` from the current local portal build, then run:

```sh
PORTAL_GL=default node --experimental-strip-types reference/design/beatcard-refinements-2026-12-20/render-options.mts
PORTAL_GL=default node --experimental-strip-types reference/design/beatcard-refinements-2026-12-20/audit-controls.mts
node --experimental-strip-types reference/design/beatcard-refinements-2026-12-20/render-comparisons.mts
```

Serve the review folder over HTTP to use the live iframe. The Desktop copy is self-contained, including its local 3D site. These are review variants; no deployment or video/audio render is included.
