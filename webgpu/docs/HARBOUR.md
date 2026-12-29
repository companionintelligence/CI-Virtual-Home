# Lantern Quay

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

## Conversations and memory

On [the public site](https://homes.ci.computer/tour?harbour=village), choose **People → Rose → Use live AI**. When you ask a question the page sends it, the selected resident’s notes, public recollections and last two exchanges to OpenCompanion for inference. Live AI and Memory sync have separate controls. Turning on AI alone leaves your guest save in the browser. **Disconnect live AI** stops further requests. A page reload clears the opt-in. If inference is unavailable the reply label indicates which fallback answered. See `packages/harbour/src/visitor.node.test.ts` in companion-avatar.

A supported browser can answer with its available on-device language model. Otherwise the app offers written replies. To use a locally installed Ollama model, start the server with its name, for example `HARBOUR_MODEL=gemma4:e4b pnpm dev`. On the same computer choose **People → Rose → Use local AI**. For a local production preview, pass the same environment variable to both `pnpm build` and `pnpm preview`. A static file host has no Ollama bridge. The bridge accepts only same-origin browser requests on loopback. It never takes a model, tools or destination from a visitor. See [the relay tests](../test/harbour.chat.test.ts).

Try “Remember that I repair the lighthouse lenses before sunrise.” Reload and ask the same resident which job you do. The label after a reply indicates **Live AI**, **Local AI**, **On-device AI** or **Written reply**. A model may make mistakes. Choose **Play voice** to download [the speech model](../src/harbour/voices.ts) and synthesize replies in the browser. The typed question, recent turns and that resident’s recollections are included in their model request. Choice outcomes and physical transfers are controlled by the simulation.

Use **Memories** to review, correct or forget notes. A correction or deletion clears the resident’s chat history too. For guests, **Clear all harbour history** clears this browser’s harbour data after confirmation. Without browser storage, guest progress lasts for this visit only. For a connected story, **Sync → Disconnect** returns to the guest copy. **Erase saved story** removes the account save across both districts on all devices after confirmation. See [the sync controls](../src/harbour/storySync.ts). Only public news can pass between residents through gossip. See [the resident and dialogue API](../vendor/opencompanion-harbour/README.md), `packages/harbour/src/life.node.test.ts` in companion-avatar and [the host tests](../test/harbour.play.test.ts).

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

## Library boundary

[The host](../src/harbour/Harbour.ts) owns the renderer, time, controls, UI, world and routes. [Residents](../src/harbour/Residents.ts) passes metre positions and yaw to the package, advances exchanges after both residents reach their marks and supplies nearby witnesses. [The waterfront](../src/harbour/waterfront.ts) extends the existing coastal plan before it is packed. The ordinary tour skips the cast import.

The consumer links the extracted `@opencompanion/harbour` package under `vendor/` through pnpm. Its [licence](../vendor/opencompanion-harbour/LICENSE) is PolyForm Noncommercial 1.0.0. The [third-party notices](../public/opencompanion/CREDITS.txt) travel with the assets. The library shares the host’s Three.js instance. CI-Virtual-Home needs no separate avatar checkout at runtime.

Build a replacement in companion-avatar from the package source on `codex/export-harbour` at `e25b33a1`.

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

With a running local server and Playwright Chromium installed, run the interactive checks against fresh browser contexts.

```sh
node scripts/harbour-qa.mjs http://127.0.0.1:5199/tour city phone
node scripts/harbour-qa.mjs http://127.0.0.1:5199/tour village tablet
QUAY_CHAT=1 node scripts/harbour-qa.mjs http://127.0.0.1:5199/tour village desktop
```

The third invocation requires the Ollama option above. Set `QUAY_PICTURES` to a directory to keep screenshots. The script also accepts `QUAY_CHROME_FLAGS` to select an available graphics backend.
