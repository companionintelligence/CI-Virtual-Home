> Historical audit: see the [Batch 06 copy update](../family-copy-update-batch-06-2026-12-18/banerjee.md). Images below preserve the pre-update state; the current Desktop Batch 06 folder contains revised copy.

# Banerjee · The Palms · critical script review

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Review and recommendations only. Current source copy is quoted below. Apps, scenes, interactions and production scripts have not been rewritten in this audit.

Reviewed all 23 authored stops, both partners' jobs/limits, capabilities, dialogue, author notes and closing; all ten exact derived scene scripts, both current character ads and the eight-part film selection. The design-studio and indie-development tasks fit the cast, and the visible desk/laptop, piano, TV, coffee maker, glass table, laundry, pool and planted court support the story. Required copy fixes are personal agent identity removal, the missing Immich startup note and closing/CTA alignment. Model routes, calendar clients, Logseq persistence and tldraw deployment licensing remain specific Verify questions, not established product failures.

## Reference facts and current copy

| Detail | Reference |
| --- | --- |
| Home | The Palms |
| Family / source variant | Banerjee · banerjee |
| Estimated construction comparison | $290,000; approximately 169 m² / 1,816 sq ft of modeled indoor rooms. Historical 2024 benchmark, not a current valuation or fixed story fact. [Method](cost-reference.json). |
| Current headline | A product design studio and an indie app share one Companion Core. |
| Current family introduction | Ananya runs a product design studio from the desk in the living room. Rohan builds apps of his own in the stair study, with the grand piano across the room. One Companion Core holds the studio’s drawings and his code. |
| Source | [content/families/banerjee.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/banerjee.json) |
| Camera lock | [content/families/banerjee.bake.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/banerjee.bake.json) |
| Tour on published site | [Published scene](https://homes.ci.computer/room-creator?mode=view&house=palms&family=banerjee) · may differ from the captured local build. |

Home, cast, roles, existing apps and scene elements are retained for any later copy pass. Headlines and captions are current editorial copy, not immutable facts. Construction estimates must not be used to infer family income or a real location.

## People and established interests

| Person | Age / role | Work | Authored profile or interests |
| --- | --- | --- | --- |
| Ananya | 40 / partner | runs a product design studio | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Rohan | 42 / partner | indie software developer | Interests are established by the actions in the tour, not inferred from the name or surname. |

Agent/device names and personalities in the quoted source are legacy copy to review. Recommendations use the agent, the local model, Companion Core or the software product name. Actual people retain their names.

## What works

- Both partners participate in setup and support each other's work. Rohan taking Ananya's laundry turn during a deadline is a warm household payoff without a stereotype.
- Release-note drafting starts with Rohan's supplied fixes and ends with his review/manual paste. The client brief is manually pasted from Nextcloud, and Ananya checks and sends the supplier request herself.
- Forgejo is used for a release tag, not an unconfigured CI run. Grist and JupyterLab are separate data/notebook tasks; Companion Planning and Baikal are separate manual calendar changes.
- Prototype playback through Jellyfin asks the people to spot and mark a physical defect; it does not invent video analysis or repair features. Grocy and Donetick use ordinary chores without unsupported sensor/NFC/notification demonstrations.
- The Core's staged living-room desk is visibly present despite there being no living-room desk item in the house spec. Rohan's separate study desk/laptop and the grand piano are also real scene elements.
- Existing comparisons stay within the declared repository, Kanban, chores, photos, spreadsheet, calendar, video, file, uptime, whiteboard, archive, password and journal tasks. No savings amount or broad Datadog/GitHub feature-parity promise is made.

## Findings and recommendations

### banerjee-01 · P1 · Companion records; ftue-hello; study-notes; living-sample; author notes; derived cut 05 and selected film

Two personal agent names/personality arrays remain, including self-naming greeting dialogue, a release-note title/body, supplier-request body and hidden notes. A generic rendered Agent label does not remove authored identities.

**Recommendation:** Remove companion name/personality fields and all personal identity/trait references in public and hidden copy. Use 'the agent', retaining actual product and human names, runtime/voice/memory, operational jobs/limits, approvals/speakers and stable beat IDs. Keep warm named first-run participation and the existing human review/paste/send steps.

**Evidence:** [content/families/banerjee.json:28](</home/liam/devel/ci/CI-Virtual-Home/content/families/banerjee.json:28>); [content/families/banerjee.json:31](</home/liam/devel/ci/CI-Virtual-Home/content/families/banerjee.json:31>); [content/families/banerjee.json:50](</home/liam/devel/ci/CI-Virtual-Home/content/families/banerjee.json:50>); [content/families/banerjee.json:53](</home/liam/devel/ci/CI-Virtual-Home/content/families/banerjee.json:53>); [content/families/banerjee.json:227](</home/liam/devel/ci/CI-Virtual-Home/content/families/banerjee.json:227>); [content/families/banerjee.json:295](</home/liam/devel/ci/CI-Virtual-Home/content/families/banerjee.json:295>); [content/families/banerjee.json:587](</home/liam/devel/ci/CI-Virtual-Home/content/families/banerjee.json:587>); [content/families/banerjee.json:855](</home/liam/devel/ci/CI-Virtual-Home/content/families/banerjee.json:855>); [reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:922](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:922>)

### banerjee-02 · P2 · study-notes; living-brief; cuts 05/09; professional AI task boundaries

Both captions assert local inference. Hub wiring supports local models, but the packages also expose configurable model routes; this household's selected routes were not verified. Rohan's supplied fixes/manual paste and Ananya's explicit brief paste are already sound handoffs. The requirements-list task would benefit from checking the output against the brief.

**Recommendation:** Keep the supplied inputs and human actions. Omit the model-location assertion unless the chosen local route is established, or briefly scope it as the selected local model. Have Ananya check the draft requirements against the brief. Preserve the Hermes chat-service note; do not infer automatic file access, universal confidentiality or zero network traffic.

**Evidence:** [content/families/banerjee.json:327](</home/liam/devel/ci/CI-Virtual-Home/content/families/banerjee.json:327>); [content/families/banerjee.json:480](</home/liam/devel/ci/CI-Virtual-Home/content/families/banerjee.json:480>); [../CI-Marketplace/apps/ci-hermes/config.json:30](</home/liam/devel/ci/CI-Marketplace/apps/ci-hermes/config.json:30>); [../CI-Marketplace/apps/open-webui/config.json:38](</home/liam/devel/ci/CI-Marketplace/apps/open-webui/config.json:38>); [../CI-Marketplace/apps/open-webui/config.json:46](</home/liam/devel/ci/CI-Marketplace/apps/open-webui/config.json:46>); [../CI-Marketplace/apps/open-webui/config.json:69](</home/liam/devel/ci/CI-Marketplace/apps/open-webui/config.json:69>); [../CI-Marketplace/apps/open-webui/docker-compose.json:21](</home/liam/devel/ci/CI-Marketplace/apps/open-webui/docker-compose.json:21>); [../CI-Marketplace/apps/open-webui/docker-compose.json:25](</home/liam/devel/ci/CI-Marketplace/apps/open-webui/docker-compose.json:25>); [reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:1040](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:1040>)

### banerjee-03 · P2 · living-quiet; derived cut 07

Ananya explicitly changes Planning and the shared calendar separately, so no unsupported two-way integration is claimed. Baikal reaching both phones still presumes a shared calendar and connected CalDAV clients, not merely a server install.

**Recommendation:** Retain the considerate Thursday/Friday scheduling example and both manual changes. Briefly establish the already connected calendar clients, preferably in a concise note. Verify sharing/sync separately; do not invent a Planning-to-Baikal integration or replace either app.

**Evidence:** [content/families/banerjee.json:384](</home/liam/devel/ci/CI-Virtual-Home/content/families/banerjee.json:384>); [../CI-Marketplace/apps/baikal/metadata/description.md:8](</home/liam/devel/ci/CI-Marketplace/apps/baikal/metadata/description.md:8>); [../CI-Marketplace/apps/baikal/metadata/description.md:12](</home/liam/devel/ci/CI-Marketplace/apps/baikal/metadata/description.md:12>); [../CI-Marketplace/apps/baikal/docker-compose.json:34](</home/liam/devel/ci/CI-Marketplace/apps/baikal/docker-compose.json:34>); [reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:980](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:980>); [/home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/frames.json:726](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/frames.json:726>)

### banerjee-04 · P2 · garden-court journal storage claim

The journal is explicitly placed 'on the Core'. The package runs logseq-webapp and mounts /data, while the inspected upstream build serves static web resources. A mounted directory alone does not establish the journal's persistent graph location. The journaling task itself is supported.

**Recommendation:** Keep Rohan recording the bloom date alongside earlier notes, but omit 'on the Core' unless the graph's storage path is verified. Record the storage prerequisite concisely in author notes if needed. Do not add another storage app, a sync integration or a claim that Logseq cannot work.

**Evidence:** [content/families/banerjee.json:799](</home/liam/devel/ci/CI-Virtual-Home/content/families/banerjee.json:799>); [../CI-Marketplace/apps/logseq/docker-compose.json:6](</home/liam/devel/ci/CI-Marketplace/apps/logseq/docker-compose.json:6>); [../CI-Marketplace/apps/logseq/docker-compose.json:12](</home/liam/devel/ci/CI-Marketplace/apps/logseq/docker-compose.json:12>); [../CI-Marketplace/apps/logseq/metadata/description.md:1](</home/liam/devel/ci/CI-Marketplace/apps/logseq/metadata/description.md:1>); [/home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/frames.json:1698](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/frames.json:1698>)

### banerjee-05 · P2 · living-strap deployment/licensing boundary

The packaged image supports the drawing task and server-backed files. Its publisher also flags licensing for production-domain deployment. No installed license or hosting mode was checked; Hub app price alone cannot establish that entitlement.

**Recommendation:** Keep the sketch and human discussion. Verify the deployed image/hosting license before promising unrestricted free studio use; if a qualification is needed, keep it in a brief note. Do not declare an infringement or replace the app.

**Evidence:** [content/families/banerjee.json:518](</home/liam/devel/ci/CI-Virtual-Home/content/families/banerjee.json:518>); [../CI-Marketplace/apps/tldraw/docker-compose.json:6](</home/liam/devel/ci/CI-Marketplace/apps/tldraw/docker-compose.json:6>); [../CI-Marketplace/apps/tldraw/docker-compose.json:13](</home/liam/devel/ci/CI-Marketplace/apps/tldraw/docker-compose.json:13>); [../CI-Marketplace/apps/tldraw/config.json:30](</home/liam/devel/ci/CI-Marketplace/apps/tldraw/config.json:30>); [/home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/frames.json:1050](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/frames.json:1050>)

### banerjee-06 · P2 · garden-swatches; derived cut 04; selected film

The mobile-photo backup premise is sensible and the author note already assumes the Immich phone app. The authored card and exact derived part have no startup note despite the catalog's slow-first-start caveat. This is a missing source qualification, not a renderer dropping an existing note.

**Recommendation:** Add the concise Immich startup note in source, keeping Ananya's daylight photo/phone-backup task and Google Photos comparison. Retain the configured phone-app premise without implying a whole-library migration, color-accuracy certification or live photography demonstration. Parent can regenerate inherited metadata.

**Evidence:** [content/families/banerjee.json:763](</home/liam/devel/ci/CI-Virtual-Home/content/families/banerjee.json:763>); [content/families/banerjee.json:855](</home/liam/devel/ci/CI-Virtual-Home/content/families/banerjee.json:855>); [content/story/catalog-apps.json:1001](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:1001>); [reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:892](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:892>); [/home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/frames.json:1617](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/frames.json:1617>)

### banerjee-07 · P2 · closing.body and existing CTA

Closing.body invites browsing the Companion Hub store, while See Companion Core opens the hardware page. The prose and actual destination disagree even without a savings/privacy promise.

**Recommendation:** Lead the final invitation toward seeing Companion Core and the family's combined work/home benefit. Preserve the exact CTA label/URL and existing app links, and leave the signoff to the engine.

**Evidence:** [content/families/banerjee.json:848](</home/liam/devel/ci/CI-Virtual-Home/content/families/banerjee.json:848>)

## Every stop: fixed scene and app details

| Stop | Headline | App | Person | Use | Scene description | Active element | Verdict | Recommendation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | Rohan carries the Core indoors | Setup / family context | Rohan | Approved setup or family context | First run; wide view of front door | front door; caption navigation only | Keep | Keep the arrival and destination without demanding rendered people or packaging. |
| 02 `ftue-unbox` | Unbox the Companion Core | Setup / family context | Ananya | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the named action and actual desk wording; do not change furniture or interaction structure. |
| 03 `ftue-plug-in` | Plug it in | Setup / family context | Family / not attributed | Approved setup or family context | First run; close view of core | core; caption navigation only | Keep | Keep the warm setup and existing wake emphasis. |
| 04 `ftue-join` | Join it from a phone | Setup / family context | Ananya | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the phone-header/row structure and human participation. |
| 05 `ftue-pick` | Pick the first agents and apps | [Planka](https://hub.ci.computer/store/planka), [Forgejo](https://hub.ci.computer/store/forgejo) | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the named choices and disclosure; do not anonymize sound setup. |
| 06 `ftue-hello` | Sorbet greets Ananya | [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Ananya | an agent with browser automation and tool use, running in a sandboxed app on your Core | First run; medium view of core | core; caption navigation only | Revise | Use generic agent wording and a short functional greeting, preserving Ananya, attribution IDs and the later human-send boundary. |
| 07 `study-tag` | A release for the rain gauge | [Forgejo](https://hub.ci.computer/store/forgejo) | Rohan | host your own Git repositories, issues and pull requests on your Core | Rohan’s stair study; medium view of writing desk | writing desk; caption navigation only | Keep | Keep the tag and Core repository location; preserve the no-runner author boundary. |
| 08 `study-notes` | Nibs drafts the release notes | [Hermes](https://hub.ci.computer/store/ci-hermes), [Forgejo](https://hub.ci.computer/store/forgejo) | Rohan | an agent that connects to chat apps, email and more from one self-hosted app | Rohan’s stair study; close view of laptop | laptop; caption navigation only | Revise | Remove the personal name/title, retain supplied fixes/review/manual paste, and scope or omit model location. Preserve the existing chat note. |
| 09 `study-notebook` | A chord on the grand piano | [Grist](https://hub.ci.computer/store/grist), [JupyterLab](https://hub.ci.computer/store/jupyterlab) | Rohan | a spreadsheet-database with real Python formulas, stored as a SQLite file you can copy | Rohan’s stair study; wide view of grand piano | grand piano; caption navigation only | Keep | Keep the separate notebook check and piano pause. Do not add an automatic import/integration claim; an explicit export could be used only if later copy needs that detail. |
| 10 `living-quiet` | Thursday stays clear for Rohan | [Baikal](https://hub.ci.computer/store/baikal), [Companion Planning](https://hub.ci.computer/store/ci-planning) | Ananya | a small CalDAV and CardDAV server for your calendars and contacts | The living room; medium view of core | core; caption navigation only | Verify | Keep the Thursday/Friday example and manual edits; briefly establish already connected clients in a note. |
| 11 `living-film` | A loose stitch on screen | [Jellyfin](https://hub.ci.computer/store/jellyfin) | Rohan | stream your own movies, shows and music to every screen in the house | The living room; wide view of tv stand | tv stand; caption navigation only | Keep | Keep this narrow playback task and Plex comparison; do not broaden to every codec/client or automated inspection. |
| 12 `living-brief` | What does the client need? | [Nextcloud](https://hub.ci.computer/store/nextcloud), [Open WebUI](https://hub.ci.computer/store/open-webui) | Ananya | your files, calendar and contacts on your own Core, synced to your devices | The living room; wide view of room | room; caption navigation only | Verify | Keep manual save/paste, scope model location and add a concise check against the source brief. |
| 13 `living-watch` | Is the studio board online? | [Uptime Kuma](https://hub.ci.computer/store/uptime-kuma) | Rohan | watch your sites and services and get an alert when one goes down | The living room; medium view of core | core; caption navigation only | Keep | Keep the conditional alert wording; do not imply automatic service discovery or full observability parity. |
| 14 `living-strap` | Ananya redraws the strap joint | [tldraw](https://hub.ci.computer/store/tldraw) | Ananya | a shared whiteboard on an infinite canvas | The living room; medium view of l sectional | l sectional; caption navigation only | Verify | Keep the task; verify hosting/license conditions and avoid unrestricted-free claims. |
| 15 `living-board` | Ananya moves the strap to prototype | [Planka](https://hub.ci.computer/store/planka) | Ananya | a real-time Kanban board for a team or a family project | The living room; medium view of core | core; caption navigation only | Keep | Keep the human approval/card move and current Core storage wording. |
| 16 `living-sample` | Ananya sends the sample request herself | [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Ananya | an agent with browser automation and tool use, running in a sandboxed app on your Core | The living room; close view of core | core; caption navigation only | Revise | Replace the identity with 'the agent', keep Ananya's form instructions/check/send and the existing website note. Do not invent automatic supplier integration or submit the request for her. |
| 17 `kitchen-pantry` | Rohan descales the coffee maker | [Grocy](https://hub.ci.computer/store/grocy) | Rohan | track the pantry, shopping lists, recipes, chores and household habits in one place | The kitchen; medium view of counter run | counter run; caption navigation only | Keep | Keep the practical chore/list payoff and task-specific AnyList comparison. |
| 18 `kitchen-receipts` | Last spring’s printing bills | [Paperless-ngx](https://hub.ci.computer/store/paperless) | Ananya | scan and file your paperwork; it reads every page, tags it and makes it searchable | The kitchen; close view of kitchen island | kitchen island; caption navigation only | Keep | Keep the search/result task and existing Evernote mapping. |
| 19 `kitchen-vault` | A new password at renewal | [VaultWarden](https://hub.ci.computer/store/vaultwarden) | Rohan | store every password in a vault you host | The kitchen; medium view of glass dining table | glass dining table; caption navigation only | Keep | Keep the human renewal/save and client-compatibility wording without adding a domain-service integration. |
| 20 `laundry-bedding` | The last scoop of detergent | [Donetick](https://hub.ci.computer/store/donetick) | Rohan | assign and track household chores and recurring tasks, with NFC tag completion | The laundry; medium view of washing machine | washing machine; caption navigation only | Keep | Keep the supportive action and manual completion; do not add reminders or device automation. |
| 21 `garden-swatches` | Leather samples in daylight | [Immich](https://hub.ci.computer/store/immich) | Ananya | back up, search and organise your family photos and videos on your own Core | Out in the garden; wide view of pool | pool; caption navigation only | Revise | Keep the photography/backup and comparison; add the concise first-start note in source for inherited uses. |
| 22 `garden-court` | Rohan notes the court’s new flowers | [Logseq](https://hub.ci.computer/store/logseq) | Rohan | write a private knowledge base and daily journal in plain Markdown files | Out in the garden; medium view of bed | bed; caption navigation only | Verify | Retain the dated bloom note and older-entry comparison; omit the storage location unless the graph path is established. |
| 23 `outro-street` | Two desks share one Core | Setup / family context | Family / not attributed | Approved setup or family context | Your turn; wide view of street | street; caption navigation only | Keep | Keep the two-desks/shared-Core callback; align closing.body separately. |

## Current script and screenshots at every stop

All screenshots come from the current local build. A “More” before/after pair proves only that the detail panel opens. No home in this batch has a dedicated prop demo. Other screenshots show desktop/mobile caption views, not invented app or furniture interactions.

### 01 · Rohan carries the Core indoors

`ftue-delivery` · **Keep**

**Current caption:** A parcel waits at the top of the steps. Rohan carries the Companion Core to the living-room desk.

| Check | Assessment |
| --- | --- |
| Character | Rohan carrying the parcel is ordinary shared setup. |
| App | Introduces the hardware without an app capability claim. |
| Scene | The entry route and later captured living-room Core desk support arrival; the parcel may be narrated offscreen. |
| Issue | No concrete contradiction; carrying the Core indoors can naturally refer to its parcel. |
| Recommendation | Keep the arrival and destination without demanding rendered people or packaging. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/01-mobile.jpg>) |

### 02 · Unbox the Companion Core

`ftue-unbox` · **Keep**

**Current caption:** Inside: the Companion Core, a power cable, a quick-start guide and a recovery USB drive. Ananya lifts the Core out and sets it on the desk.

| Check | Assessment |
| --- | --- |
| Character | Ananya unpacks and places the Core, sharing setup with Rohan. |
| App | Lists the existing first-run items without new services. |
| Scene | Full frame 02 clearly shows the Core on a brown living-room desk; it is a staged Core setup even though no desk item appears in that room's house specification. |
| Issue | No missing-desk contradiction. |
| Recommendation | Keep the named action and actual desk wording; do not change furniture or interaction structure. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/02-mobile.jpg>) |

### 03 · Plug it in

`ftue-plug-in` · **Keep**

**Current caption:** Rohan plugs in the cable, and Ananya presses the button. The Core wakes and opens its own Wi-Fi network.

| Check | Assessment |
| --- | --- |
| Character | Both partners participate naturally: Rohan plugs in and Ananya presses the button. |
| App | Core wake/network order is coherent with first-run. |
| Scene | Core close-up supports the narration; it does not prove an actual network was opened. |
| Issue | A generic First run heading is a phase label, not an attribution error. |
| Recommendation | Keep the warm setup and existing wake emphasis. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/03-mobile.jpg>) |

### 04 · Join it from a phone

`ftue-join` · **Keep**

**Current caption:** Ananya opens the Wi-Fi settings on her phone and joins the Core’s own network. Then she chooses the home network.

| Check | Assessment |
| --- | --- |
| Character | Ananya joins from her phone after the hardware wake. |
| App | Core network followed by choosing the home network is a coherent setup sequence. |
| Scene | Phone-style card and Core view are illustrative UI, not live Wi-Fi operation. |
| Issue | No concrete copy contradiction. |
| Recommendation | Keep the phone-header/row structure and human participation. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/04-mobile.jpg>) |

### 05 · Pick the first agents and apps

`ftue-pick` · **Keep**

**Current caption:** In the Companion Hub store, Ananya picks OpenClaw and Rohan picks Hermes. They add Planka and Forgejo, then walk away.

| Check | Assessment |
| --- | --- |
| Character | Each partner chooses tools for their own work and adds shared apps. |
| App | OpenClaw/Hermes are real product names; the installation-internet note is present. |
| Scene | Core and app-selection card fit the setup phase. |
| Issue | There is no personal agent naming here. Walking away need not mean no later setup message is possible. |
| Recommendation | Keep the named choices and disclosure; do not anonymize sound setup. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/05-mobile.jpg>) |

### 06 · Sorbet greets Ananya

`ftue-hello` · **Revise**

**Current caption:** Ananya greets Sorbet, the agent she chose to help with studio forms. Sorbet replies from the Core.

**Agent dialogue (current source):** Good morning, Ananya. Sorbet here. Which form comes first?

| Check | Assessment |
| --- | --- |
| Character | Ananya trying her form-preparation agent fits the bounded operational job. |
| App | OpenClaw supports browser assistance; the greeting itself does not claim a supplier website was already operated. |
| Scene | The Core desk is visible; response dialogue is authored narration. |
| Issue | Title, body and dialogue introduce a personal digital identity. |
| Recommendation | Use generic agent wording and a short functional greeting, preserving Ananya, attribution IDs and the later human-send boundary. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/06-mobile.jpg>) |

### 07 · A release for the rain gauge

`study-tag` · **Keep**

**Current caption:** At his desk by the stairs, Rohan tags the release of his rain-gauge app. Forgejo keeps the code on the Core.

| Check | Assessment |
| --- | --- |
| Character | Tagging his own rain-gauge app fits Rohan's indie developer role. |
| App | Forgejo repository/tag storage fits; no CI runner, GitHub sync or deployment is asserted. |
| Scene | Captured study desk/laptop matches the locked pose by the stairs. |
| Issue | No concrete contradiction. A tag can be part of preparing an upcoming release. |
| Recommendation | Keep the tag and Core repository location; preserve the no-runner author boundary. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/07-mobile.jpg>) |

### 08 · Nibs drafts the release notes

`study-notes` · **Revise**

**Current caption:** With the fixes done, Rohan messages Nibs the list. Nibs drafts the release notes on the Core’s local model. Rohan reads them and pastes them into Forgejo himself.

**Agent dialogue (current source):** Draft done. Read it through, then paste it yourself.

| Check | Assessment |
| --- | --- |
| Character | Rohan supplies fixes, reviews the draft and manually pastes it into his release. |
| App | Hermes drafting is plausible; local inference depends on the selected route. |
| Scene | The study laptop is visible and matches the explicit work setting. |
| Issue | Personal identity remains and model locality is unverified. |
| Recommendation | Remove the personal name/title, retain supplied fixes/review/manual paste, and scope or omit model location. Preserve the existing chat note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/08-mobile.jpg>) |

### 09 · A chord on the grand piano

`study-notebook` · **Keep**

**Current caption:** Rohan finds a gap in the rain readings he keeps in Grist. He checks the dates in a JupyterLab notebook, then tries a chord on the grand piano.

| Check | Assessment |
| --- | --- |
| Character | Checking dates in his own readings fits the rain-gauge project; trying a chord is a plausible short break, not proof of a new musical career. |
| App | Grist data and a separate JupyterLab notebook are supported tasks. No automatic cross-app pipeline is stated. |
| Scene | Full frame 09 shows the real grand piano, with the desk nearby in the study. |
| Issue | No need to invent a sensor, synchronized volume or professional piano biography. |
| Recommendation | Keep the separate notebook check and piano pause. Do not add an automatic import/integration claim; an explicit export could be used only if later copy needs that detail. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/09-mobile.jpg>) |

### 10 · Thursday stays clear for Rohan

`living-quiet` · **Verify**

**Current caption:** Rohan needs Thursday for the release. Ananya moves her review to Friday in Companion Planning. She changes their shared calendar too. Baikal syncs both phones.

| Check | Assessment |
| --- | --- |
| Character | Ananya making space for Rohan's release is considerate and consistent with their partnership. |
| App | Planning and calendar edits are explicitly separate; Baikal needs connected calendar clients. |
| Scene | The living-room work area supports this offscreen scheduling task. |
| Issue | Shared-calendar/phone sync setup is not established by the package or still. |
| Recommendation | Keep the Thursday/Friday example and manual edits; briefly establish already connected clients in a note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/10-mobile.jpg>) |

### 11 · A loose stitch on screen

`living-film` · **Keep**

**Current caption:** Rohan plays the strap prototype video through Jellyfin. On the TV, Ananya spots a loose stitch. She marks the sample for repair.

| Check | Assessment |
| --- | --- |
| Character | Rohan plays the studio's prototype clip while Ananya evaluates her sample. |
| App | Jellyfin can play their own video. Spotting the stitch and marking the physical sample remain human actions. |
| Scene | The actual TV is visible in both sheets; the clip and sample need not be animated props. |
| Issue | No video-analysis, annotation or repair integration is claimed. Prototype reviews and later board moves can represent iterations. |
| Recommendation | Keep this narrow playback task and Plex comparison; do not broaden to every codec/client or automated inspection. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/11-mobile.jpg>) |

### 12 · What does the client need?

`living-brief` · **Verify**

**Current caption:** Ananya files the brief beside the drawings in Nextcloud. She pastes it into Open WebUI and asks a local model to list the requirements.

| Check | Assessment |
| --- | --- |
| Character | Ananya extracting requirements from her client brief fits her design-studio work. |
| App | Saving in Nextcloud and manually pasting into Open WebUI is an explicit handoff. Local inference is configurable. |
| Scene | The living-room work setting is visible; the brief may be offscreen. |
| Issue | The selected local route is unverified, and the requirements draft lacks an explicit human comparison with the brief. |
| Recommendation | Keep manual save/paste, scope model location and add a concise check against the source brief. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/12-mobile.jpg>) |

### 13 · Is the studio board online?

`living-watch` · **Keep**

**Current caption:** After a router update, Rohan checks the studio board before a client call. Uptime Kuma can alert him if the board goes down.

| Check | Assessment |
| --- | --- |
| Character | Rohan checking a board endpoint after a router update fits a developer supporting the studio. |
| App | Uptime monitoring and conditional alerts fit Uptime Kuma. The Datadog mapping stays at the uptime-task level. |
| Scene | Core/work area is a sensible setting; no physical router animation is necessary. |
| Issue | 'Can alert' is a capability statement, not proof that a monitor or delivery channel is configured. |
| Recommendation | Keep the conditional alert wording; do not imply automatic service discovery or full observability parity. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/13-mobile.jpg>) |

### 14 · Ananya redraws the strap joint

`living-strap` · **Verify**

**Current caption:** From the sofa, Ananya sketches the strap joint in tldraw. Rohan asks where the buckle fits. She adjusts the drawing on the Core.

| Check | Assessment |
| --- | --- |
| Character | Ananya sketches a joint and responds to Rohan's buckle question: concrete collaborative design. |
| App | The packaged image supports drawing/file-backed rooms; deployment licensing remains unchecked. |
| Scene | The sofa and living room match the view; drawing can occur on an offscreen client. |
| Issue | Studio deployment entitlement is unverified, not a demonstrated feature failure. |
| Recommendation | Keep the task; verify hosting/license conditions and avoid unrestricted-free claims. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/14-mobile.jpg>) |

### 15 · Ananya moves the strap to prototype

`living-board` · **Keep**

**Current caption:** A client approves a leather strap, so Ananya moves its card to prototype on the studio’s Planka board. The cards stay on the Core.

| Check | Assessment |
| --- | --- |
| Character | Moving an approved strap design into prototype work fits Ananya's studio role. |
| App | Planka Kanban cards on the Core are an appropriate Trello task comparison. |
| Scene | Core desk/work setting is supported by the captures. |
| Issue | No unsupported automatic client approval or other integration is asserted. |
| Recommendation | Keep the human approval/card move and current Core storage wording. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/15-mobile.jpg>) |

### 16 · Ananya sends the sample request herself

`living-sample` · **Revise**

**Current caption:** The studio needs leather samples. Sorbet opens the supplier’s website in its own browser and fills in the request form. Ananya checks the quantities, then presses send herself.

**Agent dialogue (current source):** Filled in and tidy. Check the quantities, then send it yourself.

| Check | Assessment |
| --- | --- |
| Character | Ananya remains responsible for quantities and final submission. |
| App | Browser form preparation fits OpenClaw's scoped errand job; actual supplier compatibility/session is untested. |
| Scene | Core desk is present; website navigation is narrated, not a prop demo. |
| Issue | A personal digital identity remains. Existing website-internet disclosure is already in source. |
| Recommendation | Replace the identity with 'the agent', keep Ananya's form instructions/check/send and the existing website note. Do not invent automatic supplier integration or submit the request for her. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/16-mobile.jpg>) |

### 17 · Rohan descales the coffee maker

`kitchen-pantry` · **Keep**

**Current caption:** Rohan descales the coffee maker because Grocy lists it as due. He ticks the chore off, then adds beans to the shopping list on the Core.

| Check | Assessment |
| --- | --- |
| Character | Rohan completes a due household chore and notices beans for the list. |
| App | Grocy chores and shopping lists support the action; no machine-sensor integration is claimed. |
| Scene | Full frame 17 shows the actual coffee maker on the counter, matching the house item and nearby counter anchor. |
| Issue | No missing-prop problem; the appliance need not visibly descale. |
| Recommendation | Keep the practical chore/list payoff and task-specific AnyList comparison. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/17-mobile.jpg>) |

### 18 · Last spring’s printing bills

`kitchen-receipts` · **Keep**

**Current caption:** At the island, Ananya searches Paperless-ngx for the print shop’s name. She finds the invoices her accountant needs.

| Check | Assessment |
| --- | --- |
| Character | Ananya finding existing printing invoices for her accountant fits the small studio. |
| App | Paperless-ngx search of already filed scans is appropriate; no AI classification or unsupported Office conversion is needed. |
| Scene | The kitchen island is visible; old invoices and a device can remain offscreen. |
| Issue | No direct accountant delivery or automatic account integration is claimed. |
| Recommendation | Keep the search/result task and existing Evernote mapping. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/18-mobile.jpg>) |

### 19 · A new password at renewal

`kitchen-vault` · **Keep**

**Current caption:** At the glass table, Rohan renews his domain and saves the new sign-in in VaultWarden. The vault on the Core works with the Bitwarden apps.

| Check | Assessment |
| --- | --- |
| Character | Rohan handles his own domain/account credentials, consistent with indie app work. |
| App | Saving a new sign-in in a Bitwarden-compatible VaultWarden server is supported. Human renewal and credential saving are separate actions. |
| Scene | The actual glass dining table is confirmed by the house and full mobile frame 19, even where its chairs dominate the crop. |
| Issue | No automatic password rotation or domain renewal by the vault is asserted. |
| Recommendation | Keep the human renewal/save and client-compatibility wording without adding a domain-service integration. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/19-mobile.jpg>) |

### 20 · The last scoop of detergent

`laundry-bedding` · **Keep**

**Current caption:** Ananya has a deadline, so Rohan takes her turn washing the bedding. He marks the job done in Donetick and sets the empty detergent box aside.

| Check | Assessment |
| --- | --- |
| Character | Rohan takes Ananya's turn during her deadline: a loving, concrete shared-home moment. |
| App | Manual completion in Donetick is a normal chores task; no NFC or external notification feature is used. |
| Scene | The washer/laundry view is supported; an empty detergent box can be narrated without a dedicated model. |
| Issue | No concrete contradiction. |
| Recommendation | Keep the supportive action and manual completion; do not add reminders or device automation. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/20-mobile.jpg>) |

### 21 · Leather samples in daylight

`garden-swatches` · **Revise**

**Current caption:** Poolside, Ananya photographs leather swatches in daylight. She’s switched from Google Photos to Immich. Her phone backs up the pictures to her Core.

| Check | Assessment |
| --- | --- |
| Character | Daylight photographs of studio samples serve Ananya's design task. |
| App | Immich phone backup fits the photo task and existing app/client premise; no complete Google Photos migration is asserted. |
| Scene | The poolside setting is visible. The phone/swatches may be narrated without a new demo. |
| Issue | The source and derived part omit the catalog's startup qualification. |
| Recommendation | Keep the photography/backup and comparison; add the concise first-start note in source for inherited uses. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/21-mobile.jpg>) |

### 22 · Rohan notes the court’s new flowers

`garden-court` · **Verify**

**Current caption:** New flowers have opened in the planted court. Rohan records the date in his Logseq journal on the Core, alongside last spring’s first blooms.

| Check | Assessment |
| --- | --- |
| Character | Rohan's observation/journal is a modest existing home interest, without inferred cultural or gardening expertise. |
| App | Logseq journaling fits; Core-resident graph persistence is not established by the static web image/mount. |
| Scene | Full frame 22 shows the planted court and flowers, so the observation has a supported physical setting. |
| Issue | The caption's specific Core storage location needs verification. |
| Recommendation | Retain the dated bloom note and older-entry comparison; omit the storage location unless the graph path is established. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/22-mobile.jpg>) |

### 23 · Two desks share one Core

`outro-street` · **Keep**

**Current caption:** Ananya’s strap designs and Rohan’s rain-gauge code share the Companion Core on her living room desk.

| Check | Assessment |
| --- | --- |
| Character | The two partners' designs and code give the shared Core a clear household purpose. |
| App | Nextcloud drawings and Forgejo code were established earlier; the callback adds no automatic integration. |
| Scene | The exterior closes the tour and may refer back to the previously shown living-room desk. |
| Issue | No room-beat attribution rule applies to this outro. The separate final invitation has a CTA mismatch. |
| Recommendation | Keep the two-desks/shared-Core callback; align closing.body separately. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/banerjee/23-mobile.jpg>) |

## Closing review

**Current closing:** Your boards, code, lists and photos can sit on a Companion Core at home. Browse the Companion Hub store and pick your first apps.

**Revise:** The street callback works, but closing.body invites Hub-store browsing while the button opens Companion Core.

**Recommendation:** Lead toward the unchanged See Companion Core button with the combined studio/home benefit. Keep label/URL and app links; let the engine add the signoff.

## Ten derived scene-video scripts

These are current plans cut from the tour. They are not ten newly rendered, independently voiced UnCloud episodes. Their issues generally inherit the source-stop issues. A short intentional excerpt is distinguished from a contradiction.

### 01 · A release for the rain gauge

`banerjee-scene-01-study-tag` · 15.07 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| study-tag | At his desk by the stairs, Rohan tags the release of his rain-gauge app. Forgejo keeps the code on the Core. | Forgejo, alternative to GitHub | — |

**Issue:** The tag-only developer excerpt matches the visible desk and Forgejo capabilities; it does not claim a CI run.

**Recommendation:** Keep the repository/tag caption, existing GitHub task comparison and Core end.

### 02 · Ananya moves the strap to prototype

`banerjee-scene-02-living-board` · 16.27 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-board | A client approves a leather strap, so Ananya moves its card to prototype on the studio’s Planka board. The cards stay on the Core. | Planka, alternative to Trello | — |

**Issue:** The approved-design/card-move excerpt fits Ananya and Planka; its download end is coherent.

**Recommendation:** Keep the human approval and Kanban task without inferring client-system integration.

### 03 · Rohan descales the coffee maker

`banerjee-scene-03-kitchen-pantry` · 17.07 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-pantry | Rohan descales the coffee maker because Grocy lists it as due. He ticks the chore off, then adds beans to the shopping list on the Core. | Grocy, alternative to AnyList | — |

**Issue:** The coffee maker exists and the manual chore/shopping-list task is sound.

**Recommendation:** Keep the narrow Grocy example and Core end; no animated appliance or new integration is necessary.

### 04 · Leather samples in daylight

`banerjee-scene-04-garden-swatches` · 15.87 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| garden-swatches | Poolside, Ananya photographs leather swatches in daylight. She’s switched from Google Photos to Immich. Her phone backs up the pictures to her Core. | Immich, alternative to Google Photos | — |

**Issue:** The source photo task works, but the exact part has note:null and lacks the startup qualification.

**Recommendation:** Add the short note in source, then let parent regenerate metadata while preserving the download end and photo comparison.

### 05 · Nibs drafts the release notes

`banerjee-scene-05-study-notes` · 17.87 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| study-notes | With the fixes done, Rohan messages Nibs the list. Nibs drafts the release notes on the Core’s local model. Rohan reads them and pastes them into Forgejo himself. | Hermes | Messages pass through the chat service you choose. |

**Issue:** The hook/body inherit a personal agent name and an unverified inference-location assertion. The chat-service note is already present.

**Recommendation:** Use generic agent wording, scope model location and retain supplied fixes, review/manual paste, per-part note and Core end.

### 06 · A chord on the grand piano

`banerjee-scene-06-study-notebook` · 17.87 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| study-notebook | Rohan finds a gap in the rain readings he keeps in Grist. He checks the dates in a JupyterLab notebook, then tries a chord on the grand piano. | Grist, alternative to Airtable | — |

**Issue:** Separate data/notebook checking and a piano pause are coherent; the grand piano is visible.

**Recommendation:** Keep the scene and download end. Do not turn it into an automatic Grist/JupyterLab pipeline or a new musical biography.

### 07 · Thursday stays clear for Rohan

`banerjee-scene-07-living-quiet` · 16.67 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-quiet | Rohan needs Thursday for the release. Ananya moves her review to Friday in Companion Planning. She changes their shared calendar too. Baikal syncs both phones. | Baikal, alternative to Google Calendar | — |

**Issue:** The two manual edits are clear; Baikal-to-phone sync depends on configured clients.

**Recommendation:** Establish the connected calendar clients concisely in source/note, retaining both app tasks and Core end.

### 08 · A loose stitch on screen

`banerjee-scene-08-living-film` · 15.47 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-film | Rohan plays the strap prototype video through Jellyfin. On the TV, Ananya spots a loose stitch. She marks the sample for repair. | Jellyfin, alternative to Plex | — |

**Issue:** Jellyfin plays the studio's own clip and the people make the quality judgment; no unsupported analysis feature is claimed.

**Recommendation:** Keep the playback/physical-sample action, Plex comparison and download end.

### 09 · What does the client need?

`banerjee-scene-09-living-brief` · 16.27 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-brief | Ananya files the brief beside the drawings in Nextcloud. She pastes it into Open WebUI and asks a local model to list the requirements. | Nextcloud, alternative to Google Drive | — |

**Issue:** The manual Nextcloud-to-chat handoff is sound; selected local inference and the requirements check need scoping.

**Recommendation:** Keep the supplied brief, add human comparison with it and scope or omit model location. Preserve declared apps, service chips and Core end.

### 10 · Is the studio board online?

`banerjee-scene-10-living-watch` · 15.87 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-watch | After a router update, Rohan checks the studio board before a client call. Uptime Kuma can alert him if the board goes down. | Uptime Kuma, alternative to Datadog | — |

**Issue:** The conditional uptime-alert capability is appropriately narrow; actual monitor/channel settings remain untested.

**Recommendation:** Keep 'can alert', the uptime-only comparison and download end. Do not convert capability wording into a claimed live alert test.

## Character ads

### Ananya · banerjee-ananya

**Current hook:** Ananya moves the strap to prototype

**Current captions:** A client approves a leather strap, so Ananya moves its card to prototype on the studio’s Planka board. The cards stay on the Core.

**Keep:** Current manifest selects only the Planka prototype-card excerpt. It fits Ananya's studio work and does not inherit the agent/model questions.

**Recommendation:** Keep the selected caption, existing disclosures and Core CTA; no new scene or integration is needed.

### Rohan · banerjee-rohan

**Current hook:** A release for the rain gauge

**Current captions:** At his desk by the stairs, Rohan tags the release of his rain-gauge app. Forgejo keeps the code on the Core.

**Keep:** Current manifest selects the Forgejo release-tag excerpt. The developer task and study setting agree; no CI runner or agent identity is involved.

**Recommendation:** Keep the tag-only caption, repository-task comparison, disclosures and Core CTA.

## Short-film selection

**Revise:** The selected eight parts are delivery, plug-in, greeting, release tag, Planka prototype card, coffee chore, sample photos and outro. They cover both partners and home/work coherently, but inherit the greeting's personal identity and Immich startup-note omission. The ~83.708-second timeline and null voiceSha establish a plan, not an approved audiovisual master.

**Recommendation:** Keep the selection and human tasks; remove the greeting identity and add the source startup note before parent timing/regeneration. The model, calendar and journal verification questions in unselected stops need not be transplanted into this sound selection.

| Selected stop | Current caption |
| --- | --- |
| ftue-delivery | A parcel waits at the top of the steps. Rohan carries the Companion Core to the living-room desk. |
| ftue-plug-in | Rohan plugs in the cable, and Ananya presses the button. The Core wakes and opens its own Wi-Fi network. |
| ftue-hello | Ananya greets Sorbet, the agent she chose to help with studio forms. Sorbet replies from the Core. |
| study-tag | At his desk by the stairs, Rohan tags the release of his rain-gauge app. Forgejo keeps the code on the Core. |
| living-board | A client approves a leather strap, so Ananya moves its card to prototype on the studio’s Planka board. The cards stay on the Core. |
| kitchen-pantry | Rohan descales the coffee maker because Grocy lists it as due. He ticks the chore off, then adds beans to the shopping list on the Core. |
| garden-swatches | Poolside, Ananya photographs leather swatches in daylight. She’s switched from Google Photos to Immich. Her phone backs up the pictures to her Core. |
| outro-street | Ananya’s strap designs and Rohan’s rain-gauge code share the Companion Core on her living room desk. |

## Recommended next update

- Remove both personal agent identities/personality arrays and all prose/self-naming references, preserving human/product names, operational settings, attribution IDs and warm setup.
- Scope model-location assertions and have Ananya check the draft requirements against her supplied brief. Preserve Rohan's fixes/review/manual paste and Ananya's request check/manual send.
- Establish the existing shared calendar's connected phone clients; keep the Planning and Baikal changes separate.
- Remove or verify the Logseq journal's Core-storage claim. Keep the observation and app without adding a storage service or unsupported sync.
- Retain the whiteboard task while checking deployment licensing; avoid blanket free-use promises.
- Add the short Immich startup note in source and align closing.body with the existing Core CTA. Parent can regenerate all ten cuts, two ads and the film/timing from approved copy.
- Keep the supported desk, piano, TV, coffee, laundry and garden moments. No source, app, pose, scene, control, capture or generated manifest was changed by this audit.

## Product evidence

- [Open WebUI provider connections](https://docs.openwebui.com/getting-started/quick-start/connect-a-provider/): Local servers and cloud APIs can coexist; the chosen endpoint determines inference location. This supports a deliberately selected local model, not proof of either partner's actual routing. The inspected Hub package exposes local and OpenAI-compatible connection settings.

- [Baikal official introduction](https://sabre.io/baikal/): Baikal serves CalDAV/CardDAV data to compatible clients and provides administration. It supports the shared-calendar use once calendar, sharing and phone clients are configured; installation alone does not establish them.

- [Logseq upstream web-image Dockerfile](https://raw.githubusercontent.com/logseq/logseq/master/Dockerfile): The upstream web image builds static resources and serves them with nginx. This does not establish that a browser journal writes to the Hub package's mounted /data. Current upstream source is not a test of the pinned deployed image or graph location.

- [Publisher of the packaged tldraw image](https://raw.githubusercontent.com/FoxxMD/tldraw-selfhosted/main/README.md): The image publisher documents file-backed rooms/uploads and a production-domain licensing requirement. This matches the inspected foxxmd image and /app/data mount; the deployed license and exact image behavior remain unverified.

- [Grist exports and backups](https://support.getgrist.com/exports/): Tables can be exported as CSV/XLSX and whole documents as portable SQLite-based .grist files. A separate notebook check is feasible; this is not evidence of an automatic Grist/JupyterLab connection or shared app volumes.

- [Uptime Kuma official repository](https://github.com/louislam/uptime-kuma): HTTP and other uptime monitors and configurable notifications are supported. The source's 'can alert' wording fits this capability; it does not verify the studio's monitor/channel or establish full Datadog observability parity.

- [OpenClaw managed-browser documentation](https://docs.openclaw.ai/tools/browser): The agent can read, click and type in a separate browser profile. Together with the CI package's bundled Chromium, this supports form preparation with supplied instructions, not proof of a particular supplier session, form acceptance or automatic submission.

## Limits

- The sole Phase2 write is this structured audit. Banerjee source/bake, house/plan, app configuration, generated manifests and Desktop material remain read-only.
- Inspected both full 23-frame desktop/mobile contact sheets and full frames 02-desktop, 09-desktop, 17-desktop, 19-mobile and 22-desktop. The index records all 46 cards shown, zero horizontal page overflow, zero More panels and zero demo pins; maximum recorded target overlap is about 5.72%.
- Bounded cards may scroll. Initial footer/note cropping is not automatically inaccessible text. Still captures support copy/scene assessment, not every camera transition, geometry/release approval or live app operation.
- No rendered people, displayed client files or animated coffee/photography/browser actions are required for these narrated moments. A named physical prop was checked against actual views/spec/plan rather than required in every crop.
- Seven focused primary sources were checked, alongside relevant catalog/app-media and actual Hub package metadata/configuration. Current upstream documentation/build source is not certification of the pinned deployed release.
- No installed model/provider route, client permission, supplier session, monitor/alert channel, calendar sharing, graph path or license was operated or configured. Verify rows identify those specific boundaries; they do not diagnose a product failure or prove infringement.
- The family has cast/jobs/limits and author notes but no separate authored day outline, profile-bio section or detail panels. Release tagging, later scheduling and successive prototype moments need not be one literal continuous day or one irreversible design stage.
- Reviewed exact hooks, per-part text/notes/chips, ends and selections for all ten derived cuts, both current ads and the eight-part film. Existing per-part disclosures are not presumed lost by the renderer. The ten plans are not independent voiced 18-second masters.
- Parent reports its repo/Desktop name search found no matching local MP4/WebM masters. No further render discovery was run. Product/sample QA screenshots in app-media do not record these fictional family sessions.
- Price links and replaces labels do not establish full-service equivalence, savings, universal licenses or blanket privacy. The cost-reference house estimate is not evidence of this household's income, ownership costs or affordability.

[Desktop contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/contact-sheets/banerjee-desktop.jpg>) · [Mobile contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/contact-sheets/banerjee-mobile.jpg>)
