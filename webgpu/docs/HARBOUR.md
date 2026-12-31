# Lantern Quay

Open [the village guide](http://localhost:5199/village), visit a workplace and decide what a resident should let an agent see. These examples and **Choose my AI** describe the source checkout. Check the [release workflow](../../README.md#deploying) before testing them in production. The [world architecture](../../docs/agent-worlds.md) explains the simulation. [Visitor AI](VISITOR-AI.md) covers real Ollama and compatible chat requests.

For local development, run these commands from the `webgpu` directory of CI-Virtual-Home.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Use [the fishing village](http://localhost:5199/tour?harbour=village) or [the port district](http://localhost:5199/tour?harbour=city). Both use the furnished Modern Coastal Hillside Residence. The two links show different streets around the same house and share story progress in this browser when storage is available. The original [coastal tour](http://localhost:5199/tour) remains available. See [the entrance checks](../site/test/pages.test.ts) and [the routes](../test/navigation.harbour.test.ts).

## Try a visit

On your first visit, choose **Meet a neighbour**, **Join the festival** or **Explore on my own**. You can skip the introduction and reopen it from **Guide**. With browser storage enabled, finishing or skipping it applies to both districts. A [direct invitation to Rose’s studio](http://localhost:5199/tour?harbour=village#meet-rose) takes you straight there.

1. Open **Story**, join Rose and Liv at the studio and wait for them to pass the reel. Pick the sound for an awkward handshake. Find the broadcast yard, cinema and record shop to hear what your cut changes. Both characters must be present. Walking away pauses the rehearsal.
2. Use WASD and drag to look. On a phone, drag the stick or tap the floor. Tap a resident to talk. To invite someone else, open **Around the quay** in the chat and select **Invite a neighbour**. Ask for news after the two meet.
3. Use **Places** to reach the pier or living room, advance four hours or stop the clock. Walk from the kitchen through the sliding doors and follow the terrace to the steps on the west. The doorways of the film studio and record shop are open. Upper street façades, boats and the lighthouse are scenery.
4. On a supported WebXR browser served over HTTPS or localhost, open **More** and choose **Enter VR** or **View in AR**. In VR, use controller rays to select residents, teleport on the floor and make choices in the menu. **More** pages through actions. **Home controls** returns to the regular room and light controls. In a chat, choose **Write** to type with the controllers or pick a suggested question.

See [gameplay](../test/harbour.play.test.ts), [controller tests](../test/navigation.controller.test.ts), [XR tests](../test/xr.test.ts) and [the Playwright walkthrough](../scripts/harbour-qa.mjs).

### Follow the missing lantern

Choose **Join the festival** or [go straight to the market](http://localhost:5199/tour?harbour=village#festival). Nell’s lantern has vanished. Try a demo at a stop, then return to the story and decide what to do next.

| Stop | Try this in the [festival](../src/harbour/festival.ts) |
| --- | --- |
| Market and outdoor cinema · [Companion Hub](https://ci.computer/hub) | Decide who to ask for help and whether to invite others at the end. |
| Studio · [Companion Scan](https://ci.computer/scan) | Compare two frames. What moved under the blue awning? |
| Boat shed · [Companion Core](https://ci.computer/core) | Find the handover clue on Felix’s repair ticket without opening the letter. |
| Garden and broadcast yard · [OpenCompanion](https://opencompanion.org/?gallery=scenes) | Preview a lantern colour and help Liv choose the sound the ferry will hear. |
| Chart table · [Companion Compass](https://ci.computer/compass) | Check which route stays above the tide. |
| Bakery · [DIY Stick](https://ci.computer/store/p/server-on-a-stick) | Help Nell plan a tray for the night crew. |

The [village guide](http://localhost:5199/village) also links directly to Felix’s repair slips on Core, Rose’s photo app in Hub and Nell’s bakery computer with DIY Stick. The demos use fictional materials. You can finish the story on a phone, desktop or headset without connecting a model, installing software or sharing files.

## Six residents, six decisions

In **People**, choose a resident and open **Stories & activities** to try their app example. Change which fictional details the assistant receives, then compare the drafts. A larger prompt can improve the answer while still leaving something useful out. The resident keeps control of the final action.

| Resident and workplace | Tool | See what changes | Keep private or under human control |
| --- | --- | --- | --- |
| [Rose, film studio](http://localhost:5199/tour?harbour=village#uncloud-rose) | Immich | Add the last ferry’s arrival time to a sketch for a poster | Family portraits and photo locations |
| [Nell, Last Crumb](http://localhost:5199/tour?harbour=village#uncloud-nell) | Mealie | Add the tray size to the number of deckhands to plan a bake | Crew names and the family recipe |
| [Felix, The Blue Oar](http://localhost:5199/tour?harbour=village#uncloud-felix) | Paperless-ngx | Include the handover line to find the lantern | Nell’s letter and the billing address |
| [Hugo, Glass Garden](http://localhost:5199/tour?harbour=village#uncloud-hugo) | Home Assistant | Include a dusk reading when choosing a lamp colour | Household routines and control of the lights |
| [Nadia, Tide & Sound](http://localhost:5199/tour?harbour=village#uncloud-nadia) | Grist | Include the path survey to suggest a dry route | Volunteers’ contact details |
| [Liv, broadcast yard](http://localhost:5199/tour?harbour=village#uncloud-liv) | AudioMass | Add the cut times to plan a ten-second cue | Raw audio and children’s voices |

The examples use [authored inputs](../src/harbour/uncloud.ts). They neither inspect real files nor install apps. Follow the [Hub alternatives link](https://hub.ci.computer/store?category=alternatives) for current software listings. The same resident links work with `harbour=city`. If you connect a provider, review the destination and selected input before using **Send example to my AI**.

### One lookup at a time

Open **People → Rose → Stories & activities → Try Immich with Rose**. Choose **Check app privacy**. Read the prompt and choose **Deny**. The job stays open. Ask again and choose **Allow once** to see the data categories listed by Hub and the date they were checked. Try **Find alternatives** to compare Immich with other apps listed as alternatives to Google Photos. The same controls appear in XR. Use **More** and **Read on** to page through the choices and results.

Choose **Check Hub costs** to separate the Hub price from possible hosting and hardware costs. With Hugo, try **Check app setup** to see which server processors the Home Assistant package lists and why some hardware integrations need extra configuration. Each lookup shows its own source date. Nothing probes your device.

| Decision | What Homes reads | What the resident can do next |
| --- | --- | --- |
| Deny or leave the prompt | Nothing from the tool | Ask again only with a fresh prompt |
| Allow a privacy check | One dated public label for the featured app | Display the label and offer a link to the listing |
| Allow a comparison | One dated list for the featured app and service, with up to six other matches | List the matches or say when the snapshot has no others |
| Allow a cost check | The Hub price label and extra cost note | Explain which costs can fall outside the listing |
| Allow a setup check | The catalog package tag, server architectures and listed hardware restrictions | Show the package requirements for you to compare with your Core |
| Cancel while loading | A request may already have reached Homes | Discard any late result |

The [tool controller](../src/harbour/hubTools.ts) reads public files on the Homes site. A request identifies the app and lookup in its path. It omits cookies and the referring page. The panel shows the result without passing it to a model. Selecting a store link in the browser opens Hub separately. A privacy label describes listed data categories. It cannot establish how an individual installation is configured.

The [generator](../scripts/build-stories.mjs) produces four files per job. Privacy, alternatives and price use [Hub listings](../../content/story/hub-listings.json). Setup uses the [package catalog](../../content/story/catalog-apps.json). Run `node scripts/build-stories.mjs` after changing the source, then `node scripts/build-stories.mjs --check` from `webgpu/`. Run `pnpm test test/quayHubSnapshot.test.ts test/quayHubTools.test.ts` and, after building, `node scripts/quay-provider-qa.mjs dist` to exercise consent with a provider configured. See the [world design guide](../../docs/agent-worlds.md#one-time-hub-permissions) for the trust boundary.

## Conversations

Choose **People → Rose** or tap a resident. Ask a question or choose **Ask about Immich** with Rose to try a [one-time Hub lookup](#one-lookup-at-a-time). Use the sliders beside the resident’s name to reach **Voice & AI**. The name and destination stay visible as you scroll. Switch connections before typing, since a switch clears any unsent draft. See the [phone and desktop checks](../scripts/quay-provider-qa.mjs). Set up your model before entering XR.

| Choice | What happens |
| --- | --- |
| Leave AI disconnected | Residents use written replies or an available on-device model. |
| [Choose my AI](VISITOR-AI.md) | Select Ollama or an OpenAI-compatible gateway. A chat request includes the question and public character information. **Send example to my AI** shares the selected fictional brief with the resident’s name, role and drafting instructions. |
| **Use live AI** on [the published site](https://homes.ci.computer/tour?harbour=village#meet-rose) | OpenCompanion receives the question, resident and story context. Check the reply label to see whether a fallback answered. |
| **Use local AI** in development | The [local relay](../test/harbour.chat.test.ts) sends questions to Ollama on the same computer. Start with `HARBOUR_MODEL=gemma4:e4b pnpm dev` using an installed model. Pass the same variable to both build and preview for a local production build. |
| **Play voice** | Download the [speech model](../src/harbour/voices.ts) and synthesize replies in the browser. A local English voice or captions can take over if needed. |

Try “Give me a title for a film about a lantern lost at sea.” A model can make mistakes. The [player](../src/harbour/Harbour.ts) controls physical exchanges, decisions and permissions. **Disconnect my AI** or **Disconnect live AI** stops further requests. Reloading clears the model selection.

Homes keeps [story progress](../src/harbour/villageLife.ts) in this browser when storage is available. It does not save visitor chats or transfer progress between devices. A provider may keep what you send. See the [request tests](../test/quayVisitorAI.test.ts) and [data flow](../../docs/agent-worlds.md#who-sees-what).

## Follow a neighbour’s plans

Choose **People → Rose → Stories & activities → A wave for Nell → Watch them work**. Rose and Nell walk to the film studio, open the cabinet and examine a frame. Once the cabinet closes, reopen the plan from either neighbour to see how their relationship changed. **Leave plan** interrupts the task without awarding a step. The broadcast rehearsal and guided workplace scenes take priority. See the [walkthrough](../scripts/quay-plans-qa.mjs) and [both district tests](../test/harbour.play.test.ts).

During a visit, the [scheduler](../src/harbour/plans.ts) invites pairs to the bench between 06:00 and 23:00 village time. It prefers the nearest shift among pairs with the least progress. You can bring a meeting forward or arrange it after hours. Off-camera work uses the same physical completion check. Closing the tab stops the simulation.

| Host and partner | Project | Handoff |
| --- | --- | --- |
| Rose and Nell | A wave for Nell | Film frame |
| Nell and Hugo | Supper after closing | Supper tin |
| Hugo and Nadia | The seed library | Seed tray |
| Nadia and Liv | A minute off air | Cue cards |
| Liv and Felix | The other side | Record |
| Felix and Rose | A face without a name | Photo sleeve |

Each project has three steps. Completing the physical task advances the pair’s project. Check the [relationship tests](../test/harbour.plans.test.ts), [storage tests](../test/harbour.milestone.test.ts) and [prop checks](../test/harbour.planProps.test.ts).

Run these commands after `pnpm build` in `webgpu` to test desktop and phone profiles.

```sh
node scripts/quay-plans-qa.mjs dist
node scripts/quay-plans-qa.mjs dist --webkit
```

**A step-free route?** and **Which note is public?** give the written story answers from Nadia and Felix even with a model connected. The [dialogue tests](../test/quayPersonas.test.ts) cover these exact prompts. Free-form replies still come from your selected provider and can be wrong.

## Play without a model

Check for **On this device** under a resident’s name. Ask “How can I help?” or choose their work question. Each resident has two first moves and two ways to finish each one. Use the buttons or type a short answer such as “first”, “second” or “sea green”. With Hugo, try the two colours at the Glass Garden. In Rose’s studio, compare **Earlier frame** and **Later frame** under **Stories & activities**.

| Resident | Try one move | Then choose |
| --- | --- | --- |
| Rose | Rewind to the hook | Keep the full frame or crop the postcard |
| Nell | Pack lemon buns | Finish them with peel or sugar |
| Felix | Read the repair ticket | Tell Nell or find Hugo |
| Hugo | Try sea green | Move the pot or add a pale backdrop |
| Nadia | Check the market road | Measure the gap or check the sightline |
| Liv | Ring the bell | Call the skipper or wait for the horn |

The [scene script](../src/harbour/workScenes.ts) uses a single temporary fork in the conversation. Ask a different question, change speakers or turn on live AI to leave it. You can try another ending without changing festival progress. Ask each person “What could we do with three spare lanterns?” to compare how they solve the same problem. The [scene tests](../test/quayWorkScenes.test.ts) check all 24 endings and the short replies.

## Library boundary

[The host](../src/harbour/Harbour.ts) owns the renderer, time, controls, UI, world and routes. [Residents](../src/harbour/Residents.ts) passes metre positions and yaw to the package, advances exchanges after both residents reach their marks and supplies nearby witnesses. [The waterfront](../src/harbour/waterfront.ts) extends the existing coastal plan before it is packed. The ordinary tour skips the cast import.

The consumer links the extracted `@opencompanion/harbour` package under `vendor/` through pnpm. Its [licence](../vendor/opencompanion-harbour/LICENSE) is PolyForm Noncommercial 1.0.0. The [third-party notices](../public/opencompanion/CREDITS.txt) travel with the assets. The library shares the host’s Three.js instance. CI-Virtual-Home needs no separate avatar checkout at runtime.

For a replacement, start from [the OpenCompanion Harbour export](https://github.com/companionintelligence/companion-avatar/tree/c048573ab6c79eca6587304e655e577517359be4/packages/harbour). Check its exported API against [the linked declarations](../vendor/opencompanion-harbour/dist/index.d.ts) and record the source revision you build. Review any changed assets, licence notices and save compatibility before updating the host.

```sh
pnpm install --frozen-lockfile
pnpm --filter @opencompanion/harbour build
pnpm exec vitest run packages/harbour
cd packages/harbour
npm pack --ignore-scripts
```

For another Three.js app install that archive and follow [the package instructions](../vendor/opencompanion-harbour/README.md). For this host, extract the package without the top-level `package/` directory into `webgpu/vendor/opencompanion-harbour`, placing its `assets/` contents in `webgpu/public/opencompanion/`. Keep the credit file and filenames intact.

## Verify

```sh
pnpm typecheck
pnpm typecheck:site
pnpm test
pnpm build
```

### Check browser requests with a simulated provider

Run `pnpm run qa:quay` to build and check both browsers, or run the [provider walkthrough](../scripts/quay-provider-qa.mjs) against an existing build. It intercepts browser requests and uses disposable guest profiles. It checks the first visit on desktop, a direct link on a touch viewport and all six residents with simulated AI providers. The [privacy checks](../scripts/quay-controls.mjs) inspect browser storage for test prompts and replies.

```sh
pnpm exec playwright install chromium webkit
node scripts/quay-provider-qa.mjs dist
node scripts/quay-provider-qa.mjs dist --webkit
```

### Exercise an installed Ollama model

The [local model check](../scripts/quay-ollama-qa.mjs) makes real requests to Ollama on this computer. Choose an installed local tag from `ollama list`. Run one command per model you want to check, from `webgpu/`.

```sh
QUAY_OLLAMA_MODEL=gemma3:1b node scripts/quay-ollama-qa.mjs
QUAY_OLLAMA_MODEL=qwen3.5:4b node scripts/quay-ollama-qa.mjs --native
```

The first command asks all six residents a fictional free-form question over both `/api/chat` and `/v1/chat/completions` on `127.0.0.1:11434`. Expect 12 usable responses. The second command checks six native replies, useful when a reasoning model exhausts the compatibility endpoint’s token budget. The script checks format and length. Review the content separately in the browser. Node cannot establish browser origin access or XR support. Use the [provider setup](VISITOR-AI.md) and [device checklist](CHECKLIST.md) for those checks.

### Walk through the districts

With a running local server and Playwright Chromium installed, run the interactive checks against fresh browser contexts.

```sh
node scripts/harbour-qa.mjs http://127.0.0.1:5199/tour city phone
node scripts/harbour-qa.mjs http://127.0.0.1:5199/tour village tablet
QUAY_CHAT=1 node scripts/harbour-qa.mjs http://127.0.0.1:5199/tour village desktop
```

The third invocation requires the developer bridge. Start it with `HARBOUR_MODEL=gemma3:1b pnpm dev --host 127.0.0.1` using an installed model. Set `QUAY_PICTURES` to a directory to keep screenshots. The script also accepts `QUAY_CHROME_FLAGS` to select an available graphics backend.
