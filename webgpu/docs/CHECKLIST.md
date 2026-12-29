# Checklist

What to check before a release, and how to bring your own homes and models. All commands run in `webgpu/`; `pnpm dev` serves the pages they name.

## Visitor privacy and agent worlds

Use fresh browser profiles and fictional data. Record the commit, build origin, browser, device and result for each check. Label simulated endpoints and emulated headsets explicitly. Keep tokens, personal prompts, model endpoints and private account details out of reports.

| Check | Expected result | Reproduce |
| --- | --- | --- |
| Home and office | The story link reaches the intended place. Compare agent context without starting a model request. Review the disclosure and open the Hub alternatives page. | [Tour access](../test/tourAccess.test.ts), [directory](../site/test/directory.test.ts) |
| First visit | Skip the introduction, switch districts and reopen **Guide**. Try meeting a resident, joining the festival and exploring independently. Check keyboard and touch. | [First visit](HARBOUR.md#try-a-visit), [desktop and touch walkthrough](../scripts/quay-provider-qa.mjs) |
| Village and port | Each of the six residents is reachable. Try the permission examples, chat, a workplace vignette and both districts. Reload and check that the story choice survives and the chat disappears. | [Cast guide](HARBOUR.md), [guest walkthrough](../scripts/quay-smoke.mjs) |
| Personal provider | Selecting a model alone sends nothing. Send a fictional question. Check the selected destination, test rejection and disconnect. A failed request must stay off other providers. | [Simulated browser walkthrough](HARBOUR.md#check-browser-requests-with-a-simulated-provider), [installed model](HARBOUR.md#exercise-an-installed-ollama-model), [provider instructions](VISITOR-AI.md) |
| Hub lookups | Deny a lookup, try again and allow once. Check the dated result and confirm that no question goes to a model for this lookup. | [Consent walkthrough](HARBOUR.md#one-lookup-at-a-time) |

Run `pnpm run typecheck`, `pnpm run typecheck:site`, `pnpm test` and `pnpm build` before collecting device results. The [manual deployment workflow](../../README.md#deploying) uses the CI artifact for the current main revision.

## 1. WebGPU and its fallback

- [ ] `tour?home=aurora` draws with WebGPU: settings (the sliders beside Photo) say `Graphics: WebGPU`.
- [ ] `tour?home=aurora&renderer=webgl` draws the same picture with WebGL 2, at tier 1 unless you ask for another (`&q=0`, `1` or `2`). Browsers without WebGPU get this by themselves.
- [ ] A headset browser that cannot present WebGPU starts on WebGL 2 at once.
- [ ] With both turned off, the page says so and links to the written story. It never stays on an endless loader.
- [ ] When the graphics device is taken away, also while a home is still loading, the picture is replaced by a card with a button to try again. The card stays until the button is pressed.
- [ ] At tier 2, dragging the edge of the window back and forth, turning the screen and full screen leave no textures behind: `GPUDevice.createTexture` and `GPUTexture.destroy` are called equally often.
- [ ] `node scripts/check-leaks.mjs` and `node scripts/check-leaks.mjs --webgl` end without a complaint.

## 2. Headsets

- [ ] `node scripts/xr-check.mjs` passes. It spends a few minutes in an emulated headset.
- [ ] On entering, the tier becomes 0 whatever was chosen. On leaving, the earlier tier, camera and size come back.
- [ ] In stereo nothing is traced in screen space: no ambient occlusion pass, contact shadows, traced reflections, mist, sun shafts, lens blur, lens flare or temporal smoothing. `resolveFeatures` in `src/core/features.ts` is the only place that decides, so no switch can turn them on.
- [ ] Both eyes see the same reflections and the same shimmer on water. Close one eye, then the other.
- [ ] Every jump, turn and change of home happens on a black frame.
- [ ] **On a real headset, not yet done:** 72 to 90 frames a second in Aurora's living room and on its street, comfort, and passthrough around the table model.

## 3. Memory on phones

- [ ] Phones never get more than 1.5 pixels per point, 2.4 million pixels, 512 texel materials and one 2048 texel sun shadow. A strong phone gets tier 1 without the banned effects.
- [ ] `node scripts/measure.mjs seraphine aurora --tier=0 --mobile --size=412x915 --memory` stays under 350 MB. Seraphine is the largest home.
- [ ] Going through five homes and back does not raise it.
- [ ] `pnpm build && node scripts/check-budget.mjs` stays under 3 MB of download on a phone and 6 MB on a desktop.
- [ ] **On a real phone, not yet done:** 60 frames a second, heat after five minutes, and Safari.

## 4. The page around the picture

- [ ] The page has one heading at every moment: while it loads, with a home on show, and on the card that says what went wrong. Listen to it once with a screen reader.
- [ ] The full screen button (under More on a phone) and F fill the screen and give it back. When Escape ends it, the button changes back. Photo, a tour and a phone held sideways go on working.
- [ ] Where the browser has no full screen, as on an iPhone or inside another page that does not allow it, the button and the key are not there.
- [ ] N opens the next home and P the one before, and full screen stays on. In a text field, in Photo and while a dialog is open they do nothing.
- [ ] With the keyboard alone: whatever is closed gives the focus back to the button that opened it, and a card of the tour takes the focus to its heading.
- [ ] "About this home" has links to the privacy notice and the terms.
- [ ] `tour?spec=https://example.com/home.json` ends on a card that says what a link may open, and nothing is asked of that address.
- [ ] An old link such as `tour?mode=view&house=aurora&shot=hero&t=0.4&lighting=dusk&planner=v2` opens Aurora Villa. The address then says `tour?home=aurora&family=halvorsen`, and so does the link to share.
- [ ] **On real devices, not yet done:** full screen on an Android phone and an iPad, and no button for it on an iPhone.

## 5. Your own home

A home is a JSON file. Two formats work, and the page tells them apart:

| Format | For | Where it is described |
| --- | --- | --- |
| `HomeSpec` | One storey on a hillside, written by hand or by a language model | `node scripts/home-spec.mjs > home.schema.json` writes its JSON Schema |
| `HouseSpec` | Whole houses with storeys, stairs and gardens, as in `content/houses/` | `reference/HOUSE-SPEC.md` |

Open one in any of these ways:

- `tour?spec=<address>`, for example `tour?spec=samples/garden-studio.json&view=dollhouse&tod=17.8`. The file, the models it names and the files that those are made of must be on the same site as the page. Every other address is refused, and so is one that the site answers with a redirect, because what a link opens is shown under the site's name. A home that you drop or paste may name models anywhere on the web.
- Drop the file on the page, or choose it under "About this home".
- Copy the JSON text and paste it into the page.

`node scripts/home-spec.mjs my-home.json` checks a `HomeSpec` without a browser and names every fault. In the page, a file with mistakes leaves the home on show standing and lists what to change.

## 6. Your own models

Both formats take a list called `models`:

```json
"models": [
  { "url": "stool.glb", "at": [1.9, 1.55], "size": [0.42, 0.46, 0.42], "turn": 40 },
  { "url": "lantern.glb", "at": [2.65, 0.6], "y": 0.74, "size": [0.3, 0.36, 0.3], "solid": false }
]
```

| Field | Meaning |
| --- | --- |
| `url` | The `.glb` or `.gltf` file, as seen from the home's file. In a home that a link opens, only one on the same site |
| `at` | The middle of its foot, x and z in metres |
| `size` | Width, height, depth in metres. The model is fitted in and keeps its proportions |
| `turn` | Degrees counter-clockwise from above. 0 faces south |
| `y` | Height above the floor, for something on a table |
| `level` | The id of the storey, in a home with several |
| `solid` | `false` lets visitors walk through it |

- The model is lit, shaded, mirrored, cut open and lifted with its storey like everything drawn here.
- **Pictures:** KTX2 in Basis form (ETC1S or UASTC, without Zstandard), WebP, PNG or JPEG. KTX2 takes the least memory. Longer sides than 1024 texels on phones and 2048 elsewhere are made smaller.
- **Shapes:** plain or packed with meshopt. Draco is not supported. All models of a home together should stay under 60,000 triangles for phones and headsets, 400,000 elsewhere; the page says when they do not.
- **Moving models** stand still, as they were saved.
- **Glow** shows, but does not light the room. Put a lamp from the furniture list there for that.
- When you drop a home on the page, drop its models with it. What is missing or cannot be read is left out and named.
- Only use models you have the right to. Nothing third-party may go into this repository.

`samples/garden-studio.json` shows all of it with a stool and a paper lantern. `pnpm build:samples` draws the two again; `scripts/samples/glb.ts` shows how a `.glb` with KTX2 pictures is written.
