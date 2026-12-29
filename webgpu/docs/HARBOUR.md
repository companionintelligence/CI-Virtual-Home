# Lantern Quay

Open [the village guide](http://localhost:5199/village), visit a workplace and decide what a resident should let an agent see. These examples and **Choose my AI** describe the source checkout. Check the [release workflow](../../README.md#deploying) before testing them in production. The [world architecture](../../docs/agent-worlds.md) explains the simulation. [Visitor AI](VISITOR-AI.md) covers real Ollama and compatible chat requests.

For [Companion Memory sync](../../docs/lantern-quay-memory.md), open the [published village](https://homes.ci.computer/tour?harbour=village#sync). The local server runs guest stories and cannot request a production Memory grant. See [the origin checks](../test/quayMemorySync.test.ts).

For local development, run these commands from the `webgpu` directory of CI-Virtual-Home.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Use [the fishing village](http://localhost:5199/tour?harbour=village) or [the port district](http://localhost:5199/tour?harbour=city). Both use the furnished Modern Coastal Hillside Residence. The two links show different streets around the same house and share the cast’s history in this browser. The original [coastal tour](http://localhost:5199/tour) remains available. See [the entrance checks](../site/test/pages.test.ts) and [the routes](../test/navigation.harbour.test.ts).

## Try a visit

1. Open **Story**, join Rose and Liv at the studio and wait for them to pass the reel. Pick the sound for an awkward handshake. Find the broadcast yard, cinema and record shop to hear what your cut changes. Both characters must be present. Walking away pauses the rehearsal.
2. Use WASD and drag to look. On a phone, drag the stick or tap the floor. Tap a resident to talk. In **People**, choose someone, find them or invite another resident over. Try asking for news after the two meet.
3. Use **Places** to reach the pier or living room, advance four hours or stop the clock. Walk from the kitchen through the sliding doors and follow the terrace to the steps on the west. The doorways of the film studio and record shop are open. Upper street façades, boats and the lighthouse are scenery.
4. On a supported WebXR browser served over HTTPS or localhost, enter VR. Use controller rays to select residents, teleport on the floor and make choices in the menu. **More** pages through actions. **Home controls** returns to the regular room and light controls. Use the preset news and plans questions in a headset. Free text uses the page form.

See [gameplay](../test/harbour.play.test.ts), [controller tests](../test/navigation.controller.test.ts), [XR tests](../test/xr.test.ts) and [the Playwright walkthrough](../scripts/harbour-qa.mjs).

## Six residents, six decisions

In **People**, choose a resident and try their app example. Change which fictional details the assistant receives, then compare the drafts. A larger prompt can improve the answer while still leaving something useful out. The resident keeps control of the final action.

| Resident and workplace | Tool | See what changes | Keep private or under human control |
| --- | --- | --- | --- |
| [Rose, film studio](http://localhost:5199/tour?harbour=village#uncloud-rose) | Immich | Add the last ferry’s arrival time to a sketch for a poster | Family portraits and photo locations |
| [Nell, Last Crumb](http://localhost:5199/tour?harbour=village#uncloud-nell) | Mealie | Add the tray size to the number of deckhands to plan a bake | Crew names and the family recipe |
| [Felix, The Blue Oar](http://localhost:5199/tour?harbour=village#uncloud-felix) | Paperless-ngx | Include the handover line to find the lantern | Nell’s letter and the billing address |
| [Hugo, Glass Garden](http://localhost:5199/tour?harbour=village#uncloud-hugo) | Home Assistant | Include a dusk reading when choosing a lamp colour | Household routines and control of the lights |
| [Nadia, Tide & Sound](http://localhost:5199/tour?harbour=village#uncloud-nadia) | Grist | Include the path survey to suggest a dry route | Volunteers’ contact details |
| [Liv, broadcast yard](http://localhost:5199/tour?harbour=village#uncloud-liv) | AudioMass | Add the cut times to plan a ten-second cue | Raw audio and children’s voices |

The examples use [authored inputs](../src/harbour/uncloud.ts). They neither inspect real files nor install apps. Follow the [Hub alternatives link](https://hub.ci.computer/store?category=alternatives) for current software listings. The same resident links work with `harbour=city`. If you connect a provider, review the destination and selected input before using **Send example to my AI**. A normal chat reply becomes part of your story and can appear in a later hosted AI turn if you then enable that mode.

### One lookup at a time

Open **People → Rose → Try Immich with Rose**. Choose **Check app privacy**. Read the prompt and choose **Deny**. The job stays open. Ask again and choose **Allow once** to see the data categories listed by Hub and the date they were checked. Try **Find alternatives** to compare Immich with other apps listed as alternatives to Google Photos. The same controls appear in XR. Use **More** and **Read on** to page through the choices and results.

Choose **Check Hub costs** to separate the Hub price from possible hosting and hardware costs. With Hugo, try **Check app setup** to see which server processors the Home Assistant package lists and why some hardware integrations need extra configuration. Each lookup shows its own source date. Nothing probes your device.

| Decision | What Homes reads | What the resident can do next |
| --- | --- | --- |
| Deny or leave the prompt | Nothing from the tool | Ask again only with a fresh prompt |
| Allow a privacy check | One dated public label for the featured app | Display the label and offer a link to the listing |
| Allow a comparison | One dated list for the featured app and service, with up to six other matches | List the matches or say when the snapshot has no others |
| Allow a cost check | The Hub price label and extra cost note | Explain which costs can fall outside the listing |
| Allow a setup check | The catalog package tag, server architectures and listed hardware restrictions | Show the package requirements for you to compare with your Core |
| Cancel while loading | A request may already have reached Homes | Discard any late result |

The [tool controller](../src/harbour/hubTools.ts) reads public files on the Homes site. A request identifies the app and lookup in its path. It omits cookies and the referring page. No tool result enters a chat, notebook or model request. Selecting a store link in the browser opens Hub separately. A privacy label describes listed data categories. It cannot establish how an individual installation is configured.

The [generator](../scripts/build-stories.mjs) produces four files per job. Privacy, alternatives and price use [Hub listings](../../content/story/hub-listings.json). Setup uses the [package catalog](../../content/story/catalog-apps.json). Run `node scripts/build-stories.mjs` after changing the source, then `node scripts/build-stories.mjs --check` from `webgpu/`. Run `pnpm test test/quayHubSnapshot.test.ts test/quayHubTools.test.ts` and, after building, `node scripts/quay-provider-qa.mjs dist` to exercise consent with a provider configured. See the [world design guide](../../docs/agent-worlds.md#one-time-hub-permissions) for the trust boundary.

## Conversations and memory

| Mode | What happens |
| --- | --- |
| Preview a permission decision | The player uses a written example. **Send example to my AI** sends the selected brief with the resident’s name, role and drafting instructions. It omits the longer backstory and the other option. The returned draft stays out of the notebook. |
| Ask a resident without connecting a provider | Written answers and available on-device replies work with guest progress. |
| **Choose my AI** | Pick Ollama or an OpenAI-compatible gateway, enter a model and choose **Use for this visit**. Ordinary questions include one message and public character facts. Notebook commands stay local. A successful conversation becomes part of the active story. **Disconnect my AI** ends that connection. |
| **Continue with Memory** | Review a chat or festival choice from this resident and the bond label. [Send once](VISITOR-AI.md#follow-a-conversation) attaches this excerpt to a personal provider request. |
| **Ask about an app** | Ask directly about price, setup, alternatives or privacy. [The local matcher](../test/quayHubConversation.test.ts) proposes a single Hub read, which requires confirmation. |
| **Use live AI** | The hosted OpenCompanion turn can include the selected resident’s notes and recent chat. |
| **Sync** | Sign into your own Memory appliance to resume across devices. Approving the game save gives no model automatic access to it. |

Set up the provider and Memory in the regular browser before entering immersive mode. See the [player](../src/harbour/Harbour.ts), [personal provider adapter](../src/harbour/visitorAI.ts) and [transport tests](../test/quayVisitorAI.test.ts).

On [the public site](https://homes.ci.computer/tour?harbour=village), choose **People → Rose → Use live AI**. When you ask a question the page sends it, the selected resident’s notes, public recollections and last two exchanges to OpenCompanion for inference. Live AI and Memory sync have separate controls. Turning on AI alone leaves your guest save in the browser. **Disconnect live AI** stops further requests. A page reload clears the opt-in. If inference is unavailable the reply label indicates which fallback answered. See `packages/harbour/src/visitor.node.test.ts` in companion-avatar.

A supported browser can answer with its available on-device language model. Otherwise the app offers written replies. To use a locally installed Ollama model, start the server with its name, for example `HARBOUR_MODEL=gemma4:e4b pnpm dev`. On the same computer choose **People → Rose → Use local AI**. For a local production preview, pass the same environment variable to both `pnpm build` and `pnpm preview`. A static file host has no Ollama bridge. The bridge accepts only same-origin browser requests on loopback. It never takes a model, tools or destination from a visitor. See [the relay tests](../test/harbour.chat.test.ts).

Try “Remember that I repair the lighthouse lenses before sunrise.” Reload and ask that resident what you told them. Compare the result with a different resident. Check the reply label for its source. A model may make mistakes. **Play voice** downloads [the speech model](../src/harbour/voices.ts) and synthesizes replies in the browser. If it is unavailable the player can use a local English voice or captions. Choice outcomes and physical transfers are controlled by the simulation.

Use **Memories** to review, correct or forget notes. A correction or deletion clears the resident’s chat history too. For guests, **Clear all harbour history** clears this browser’s guest story and notes after confirmation. The remembered Memory address is separate. Without browser storage, guest progress lasts for this visit only. For a connected story, **Sync → Disconnect** returns to the guest copy. **Erase saved story** removes the account save across both districts on all devices after confirmation. See [the sync controls](../src/harbour/storySync.ts). Only public news can pass between residents through gossip. See [the resident and dialogue API](../vendor/opencompanion-harbour/README.md), `packages/harbour/src/life.node.test.ts` in companion-avatar and [the host tests](../test/harbour.play.test.ts).

## Follow a neighbour’s plans

Choose **People → Rose → A wave for Nell → Watch them work**. Rose and Nell walk to the film studio, open the cabinet and examine a frame. Once the cabinet closes, reopen the plan from either neighbour to see how their relationship changed. **Leave plan** interrupts the task without awarding a step. The broadcast rehearsal and guided workplace scenes take priority. See the [walkthrough](../scripts/quay-plans-qa.mjs) and [both district tests](../test/harbour.play.test.ts).

During a visit, the [scheduler](../src/harbour/plans.ts) invites pairs to the bench between 06:00 and 23:00 village time. It prefers the nearest shift among pairs with the least progress. You can bring a meeting forward or arrange it after hours. Off-camera work uses the same physical completion check. Closing the tab stops the simulation.

| Host and partner | Project | Handoff |
| --- | --- | --- |
| Rose and Nell | A wave for Nell | Film frame |
| Nell and Hugo | Supper after closing | Supper tin |
| Hugo and Nadia | The seed library | Seed tray |
| Nadia and Liv | A minute off air | Cue cards |
| Liv and Felix | The other side | Record |
| Felix and Rose | A face without a name | Photo sleeve |

Each project has three steps. A pair shares one milestone in the host’s private notebook. Forgetting it removes progress for both. Visitor notes cannot grant credit. Check the [relationship tests](../test/harbour.plans.test.ts), [storage tests](../test/harbour.milestone.test.ts) and [prop checks](../test/harbour.planProps.test.ts).

After running the [recovery check](../../docs/lantern-quay-memory.md#check-recovery-before-publication), run these commands from `webgpu` to test the same local build with temporary desktop and phone profiles.

```sh
node scripts/quay-plans-qa.mjs test/qa/dist/quay
node scripts/quay-plans-qa.mjs test/qa/dist/quay --webkit
```

**A step-free route?** and **Which note is public?** give the written story answers from Nadia and Felix even with a model connected. The [dialogue tests](../test/quayPersonas.test.ts) cover these exact prompts. Free-form replies still come from your selected provider and can be wrong.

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

After `pnpm build`, run the [provider walkthrough](../scripts/quay-provider-qa.mjs) against your local build. It intercepts browser requests and uses disposable guest profiles. It checks the village on desktop with the Ollama format and the port on a touch viewport with the compatible gateway format.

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

The first command asks all six residents a fictional free-form question over both `/api/chat` and `/v1/chat/completions` on `127.0.0.1:11434`. Expect 12 usable responses. The second command checks six native replies, useful when a reasoning model exhausts the compatibility endpoint’s token budget. The script checks format and length. Review the content separately in the browser. Node cannot establish browser origin access, XR support or Memory handoff. Use the [provider setup](VISITOR-AI.md) and [device checklist](CHECKLIST.md) for those checks.

### Walk through the districts

With a running local server and Playwright Chromium installed, run the interactive checks against fresh browser contexts.

```sh
node scripts/harbour-qa.mjs http://127.0.0.1:5199/tour city phone
node scripts/harbour-qa.mjs http://127.0.0.1:5199/tour village tablet
QUAY_CHAT=1 node scripts/harbour-qa.mjs http://127.0.0.1:5199/tour village desktop
```

The third invocation requires the developer bridge. Start it with `HARBOUR_MODEL=gemma3:1b pnpm dev --host 127.0.0.1` using an installed model. Set `QUAY_PICTURES` to a directory to keep screenshots. The script also accepts `QUAY_CHROME_FLAGS` to select an available graphics backend.
