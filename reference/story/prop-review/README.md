# Story prop review

[All observations](observations.tsv) · [Capture script](../../../scripts/audit-story-props.mts) · [Report builder](../../../scripts/story-prop-report.py)

This review covers all 876 timed stops in the 36 home stories in the portal manifest. It checks what a visitor can see at the settled camera position with the caption card and player controls in place. The screenshots come from local Chromium at 1280 × 720 and 390 × 844. Mobile here means a portrait viewport.

[Results and priorities](priorities.md)

## Repeat the review

Use the Node, Python and local Playwright setup for this repository. With an up-to-date portal in dist, run the capture command. To rebuild first, follow the [copy book](../../../copy/README.md#refresh-after-edits).

```sh
PORTAL_GL=egl PROP_REVIEW_JOBS=3 pnpm run story:props:capture
pnpm run story:props:report
```

The capture script also accepts individual family slugs, for example `pnpm run story:props:capture -- iyer`. It saves paired JPEGs with the player paused at each beat’s rest time and checks the active caption against the source. It turns off CSS animation on the story overlays. The report requires a complete set of captures, by default under test/qa/story-props. Use PROP_REVIEW_DIR for a different capture directory.

The report checks coverage, captions, timing, files and fingerprints. Exact JPEGs can change with browser and graphics settings. After recapturing, compare the changed frames with their captions and edit observations.tsv. Use `python3 -B scripts/story-prop-report.py --record-review` only after visual review to update reviewed.json. A regular run refuses changed evidence. The fingerprints include the player scripts, viewer styles, stories, house specs and images.

Open test/qa/prop-review/index.html locally. Use the filters or the arrow keys to compare the pairs. The home table and individual Markdown files link to the same captures. Keep these files together when copying the report. The preview links follow the branch and can change independently of the screenshots.
