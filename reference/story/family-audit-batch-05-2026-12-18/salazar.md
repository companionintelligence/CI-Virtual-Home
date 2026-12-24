> Historical audit: see the [Batch 05 copy update](../family-copy-update-batch-05-2026-12-18/salazar.md). Images below preserve the pre-update state; the current Desktop Batch 05 folder contains revised copy.

# Salazar · Payorote · critical script review

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Review and recommendations only. Current source copy is quoted below. Apps, scenes, interactions and production scripts have not been rewritten in this audit.

The 23-stop tour gives Valeria a coherent print-making business and Rafael credible development work, with shared shopping, chores, art viewing and a planned ride. The actual treehouse rooms support the story. The clearest editorial changes are removing personal agent identities, narrowing n8n’s inherited privacy wording and aligning the closing with its Core CTA. Browser handoff, vector-file persistence, ride-file transfer and connected-device setup remain Verify. These are script/configuration boundaries, not demonstrated product failures or reasons to change apps, scenes or controls.

## Reference facts and current copy

| Detail | Reference |
| --- | --- |
| Home | Payorote |
| Family / source variant | Salazar · salazar |
| Estimated construction comparison | $140,000; approximately 79 m² / 847 sq ft of modeled indoor rooms. Historical 2024 benchmark, not a current valuation or fixed story fact. [Method](cost-reference.json). |
| Current headline | A painter, a developer and one Companion Core in a treehouse. |
| Current family introduction | Valeria paints and sells prints from the studio loft, and Rafael builds software for clients from the study nook. One Companion Core, on his desk, serves both of their small businesses. |
| Source | [content/families/salazar.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/salazar.json) |
| Camera lock | [content/families/salazar.bake.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/salazar.bake.json) |
| Tour on published site | [Published scene](https://homes.ci.computer/room-creator?mode=view&house=payorote&family=salazar) · may differ from the captured local build. |

Home, cast, roles, existing apps and scene elements are retained for any later copy pass. Headlines and captions are current editorial copy, not immutable facts. Construction estimates must not be used to infer family income or a real location.

## People and established interests

| Person | Age / role | Work | Authored profile or interests |
| --- | --- | --- | --- |
| Valeria | 36 / partner | painter, sells prints | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Rafael | 38 / partner | freelance developer | Interests are established by the actions in the tour, not inferred from the name or surname. |

Agent/device names and personalities in the quoted source are legacy copy to review. Recommendations use the agent, the local model, Companion Core or the software product name. Actual people retain their names.

## What works

- Valeria’s drawing, canvas photos, catalogue draft, framing order and colour notes fit a painter who sells prints. Rafael’s release tag, library reading, test, timesheets and proposal fit a freelance developer.
- The partners help each other without losing their own work: Rafael prepares the catalogue page, Valeria checks the print presentation and reads his proposal aloud, and both add shopping items and share chores.
- The OpenClaw jobs are bounded errands: read release pages or prepare a form. Rafael chooses upgrades and Valeria checks fields and submits. The existing website-internet notes are present in both relevant standalone cuts.
- Open WebUI supplies a suggested test that Rafael runs in declared JupyterLab. The human execution step is already present; this is not a claimed automatic connection or an agent deploying a repair.
- The WordPress page is explicitly a draft on the Core, with no public storefront, payments or remote reachability claim. PairDrop and Mazanoke have distinct transfer and image-resizing jobs.
- Both sheets and selected full frames support the Core’s own nook desk, hearth-room furniture, kitchen counter/fridge, loft easel/writing desk, deck planter and meadow bench. The geometric painting is studio context, not a digital-app demonstration.
- March, Saturday, Sunday and the planned Friday ride are separate routine examples, not a contradictory single day. There is no authored family.day array or profile.bio in the current source.
- All ten exact derived cuts retain fictional/scripted/stylised disclosures. Their actual per-part notes and chips were inspected rather than inferred from another export.

## Findings and recommendations

### salazar-01 · P1 · members[].companion; ftue-hello; nook-aspen; loft-hazel; author notes; derived cuts 04/05 and film

Hazel and Aspen remain personal agent identities with personality arrays. Captions, the greeting’s self-identification and the final author note still use those identities, even though the visible badge labels the speaker generically as the agent.

**Recommendation:** Remove companion name/personality keys and all personal-agent references in prose, titles, dialogue and notes. Use the agent or the product name OpenClaw. Preserve human names, bounded operational jobs/limits, runtime/voice/memory, attribution and stable legacy beat IDs.

**Evidence:** [content/families/salazar.json:28](</home/liam/devel/ci/CI-Virtual-Home/content/families/salazar.json:28>); [content/families/salazar.json:31](</home/liam/devel/ci/CI-Virtual-Home/content/families/salazar.json:31>); [content/families/salazar.json:50](</home/liam/devel/ci/CI-Virtual-Home/content/families/salazar.json:50>); [content/families/salazar.json:53](</home/liam/devel/ci/CI-Virtual-Home/content/families/salazar.json:53>); [content/families/salazar.json:246](</home/liam/devel/ci/CI-Virtual-Home/content/families/salazar.json:246>); [content/families/salazar.json:251](</home/liam/devel/ci/CI-Virtual-Home/content/families/salazar.json:251>); [content/families/salazar.json:309](</home/liam/devel/ci/CI-Virtual-Home/content/families/salazar.json:309>); [content/families/salazar.json:703](</home/liam/devel/ci/CI-Virtual-Home/content/families/salazar.json:703>); [content/families/salazar.json:704](</home/liam/devel/ci/CI-Virtual-Home/content/families/salazar.json:704>); [content/families/salazar.json:855](</home/liam/devel/ci/CI-Virtual-Home/content/families/salazar.json:855>); [reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:2033](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:2033>); [reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:2061](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:2061>)

### salazar-02 · P2 · nook-flow.capability and popup; derived scene 07

The hidden capability promises data staying on the Core without limiting the workflow’s endpoints. The public claim about no connector service can reasonably distinguish a self-hosted flow from Zapier, but does not establish input, output, or data routing. The package supplies n8n and its database, not this packing-slip workflow.

**Recommendation:** Keep the Rafael-built workflow and Valeria’s print-order purpose. Name supplied order details and a checked packing-slip output; qualify the configured workflow in a short note. Scope the capability to local workflow execution and chosen connections rather than all data staying home. Add no savings, automatic shop integration or new service.

**Evidence:** [content/families/salazar.json:367](</home/liam/devel/ci/CI-Virtual-Home/content/families/salazar.json:367>); [content/families/salazar.json:378](</home/liam/devel/ci/CI-Virtual-Home/content/families/salazar.json:378>); [../CI-Marketplace/apps/n8n/docker-compose.json:5](</home/liam/devel/ci/CI-Marketplace/apps/n8n/docker-compose.json:5>); [../CI-Marketplace/apps/n8n/docker-compose.json:67](</home/liam/devel/ci/CI-Marketplace/apps/n8n/docker-compose.json:67>); [../CI-Marketplace/apps/n8n/config.json:9](</home/liam/devel/ci/CI-Marketplace/apps/n8n/config.json:9>); [reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:2119](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:2119>)

### salazar-03 · P2 · garden-ride: Endurain history to Wanderer planning

The two apps have sensible complementary jobs, but opening the shorter route in Wanderer omits how that ride’s route becomes available there. No native connection is declared. The inspected Wanderer package uses public routing/geocoding services; self-hosted storage would not establish offline or wholly local route planning.

**Recommendation:** Clarify that Valeria compares recorded rides in Endurain, then manually imports the chosen ride file into Wanderer or redraws that route before adding the existing boathouse stop. Keep the transfer method and pinned-version editing flow under Verify. Record external map/routing boundaries concisely in notes without inventing a connector or changing service comparisons.

**Evidence:** [content/families/salazar.json:798](</home/liam/devel/ci/CI-Virtual-Home/content/families/salazar.json:798>); [content/families/salazar.json:813](</home/liam/devel/ci/CI-Virtual-Home/content/families/salazar.json:813>); [../CI-Marketplace/apps/endurain/config.json:14](</home/liam/devel/ci/CI-Marketplace/apps/endurain/config.json:14>); [../CI-Marketplace/apps/wanderer/config.json:12](</home/liam/devel/ci/CI-Marketplace/apps/wanderer/config.json:12>); [../CI-Marketplace/apps/wanderer/docker-compose.json:37](</home/liam/devel/ci/CI-Marketplace/apps/wanderer/docker-compose.json:37>); [/home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/frames.json:1698](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/frames.json:1698>)

### salazar-04 · P2 · loft-lines: digital input and vector-file destination; derived scene 03 and film

The vector-art task fits Valeria. An imported image can supply the pencil sketch, so the easel’s different painting is not a contradiction. The saved-on-Core line leaves the export destination implicit; the inspected Kasm Inkscape manifest declares no persistent project volume. This is a persistence question, not proof that saving fails.

**Recommendation:** Describe a digitised sketch as input and an explicit vector export. Retain an on-Core durable destination only if the installed file path/persistence is established; otherwise scope the line to exporting the vector file and retain verification in notes. Preserve the easel scene and do not claim it captures or digitises the physical painting.

**Evidence:** [content/families/salazar.json:567](</home/liam/devel/ci/CI-Virtual-Home/content/families/salazar.json:567>); [content/families/salazar.json:587](</home/liam/devel/ci/CI-Virtual-Home/content/families/salazar.json:587>); [../CI-Marketplace/apps/inkscape/docker-compose.json:7](</home/liam/devel/ci/CI-Marketplace/apps/inkscape/docker-compose.json:7>); [../CI-Marketplace/apps/inkscape/docker-compose.json:15](</home/liam/devel/ci/CI-Marketplace/apps/inkscape/docker-compose.json:15>); [reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:2003](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:2003>); [content/houses/payorote.json:1096](</home/liam/devel/ci/CI-Virtual-Home/content/houses/payorote.json:1096>); [/home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/frames.json:1212](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/frames.json:1212>)

### salazar-05 · P2 · loft-hazel: supplied order list and manual submission from the agent browser

The profile job correctly limits form preparation to Valeria’s list, and the caption correctly reserves submission for her. The isolated cut does not name the supplied list. A usable review/submission handoff from the agent’s own browser is possible in current upstream documentation, but not verified in this pinned Hub package or against the framer’s site.

**Recommendation:** Retain form preparation from Valeria’s supplied list, her field-by-field review and her own send action. Make the supplied input explicit in the task caption; keep any compatible-site/reviewable-session qualification concise in a note. Preserve the existing website-internet disclosure. Do not assert automatic account access, checkout or a demonstrated handoff.

**Evidence:** [content/families/salazar.json:30](</home/liam/devel/ci/CI-Virtual-Home/content/families/salazar.json:30>); [content/families/salazar.json:38](</home/liam/devel/ci/CI-Virtual-Home/content/families/salazar.json:38>); [content/families/salazar.json:704](</home/liam/devel/ci/CI-Virtual-Home/content/families/salazar.json:704>); [content/families/salazar.json:708](</home/liam/devel/ci/CI-Virtual-Home/content/families/salazar.json:708>); [../CI-Marketplace/apps/ci-openclaw/config.json:16](</home/liam/devel/ci/CI-Marketplace/apps/ci-openclaw/config.json:16>); [../CI-Marketplace/apps/ci-openclaw/docker-compose.json:6](</home/liam/devel/ci/CI-Marketplace/apps/ci-openclaw/docker-compose.json:6>); [reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:2033](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:2033>); [/home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/frames.json:1455](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/frames.json:1455>)

### salazar-06 · P2 · living-scene and living-timelapse: the shared TV, lamp and media prerequisites

The no-cloud-account sentence is already limited to Home Assistant itself; it is not a confirmed claim that every device is cloud-free. Local bulb/TV control still needs compatible configured integrations. Jellyfin correctly plays Valeria’s own time-lapse, but its inherited hidden every-screen capability is unbounded; the library and TV client are unverified.

**Recommendation:** Keep both warm Saturday/art-viewing premises. Scope the Home Assistant scene to a compatible local bulb/TV with a short setup note, preserving the existing network-device/no-USB boundary. Scope Jellyfin capability to compatible devices and note the loaded time-lapse library/client. Do not require visible switches or a new demo, and do not add energy or subscription savings.

**Evidence:** [content/families/salazar.json:429](</home/liam/devel/ci/CI-Virtual-Home/content/families/salazar.json:429>); [content/families/salazar.json:441](</home/liam/devel/ci/CI-Virtual-Home/content/families/salazar.json:441>); [content/families/salazar.json:461](</home/liam/devel/ci/CI-Virtual-Home/content/families/salazar.json:461>); [content/families/salazar.json:478](</home/liam/devel/ci/CI-Virtual-Home/content/families/salazar.json:478>); [content/families/salazar.json:853](</home/liam/devel/ci/CI-Virtual-Home/content/families/salazar.json:853>); [../CI-Marketplace/apps/home-assistant/config.json:9](</home/liam/devel/ci/CI-Marketplace/apps/home-assistant/config.json:9>); [../CI-Marketplace/apps/home-assistant/docker-compose.json:15](</home/liam/devel/ci/CI-Marketplace/apps/home-assistant/docker-compose.json:15>); [../CI-Marketplace/apps/jellyfin/docker-compose.json:1](</home/liam/devel/ci/CI-Marketplace/apps/jellyfin/docker-compose.json:1>); [reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:2179](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:2179>); [reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:2209](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:2209>); [/home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/frames.json:888](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/frames.json:888>); [/home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/frames.json:969](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/frames.json:969>)

### salazar-07 · P2 · closing.body versus configured closing.cta and both character-ad CTAs

The closing explicitly invites visitors to browse the Hub store and pick apps, but the configured button is See Companion Core → https://ci.computer/core. Both character ads use that Core CTA. Shared alternatives/download links do not change the configured source destination.

**Recommendation:** Replace the store-shopping instruction with a concise invitation to explore Companion Core for the demonstrated print, client-work and household routines. Preserve the CTA label/URL and shared controls; leave the signoff to the engine.

**Evidence:** [content/families/salazar.json:841](</home/liam/devel/ci/CI-Virtual-Home/content/families/salazar.json:841>); [content/families/salazar.json:843](</home/liam/devel/ci/CI-Virtual-Home/content/families/salazar.json:843>); [content/story/ads.json:6752](</home/liam/devel/ci/CI-Virtual-Home/content/story/ads.json:6752>); [content/story/ads.json:6832](</home/liam/devel/ci/CI-Virtual-Home/content/story/ads.json:6832>); [assets/story/popup.ts:727](</home/liam/devel/ci/CI-Virtual-Home/assets/story/popup.ts:727>); [assets/story/film/cut/plan.ts:318](</home/liam/devel/ci/CI-Virtual-Home/assets/story/film/cut/plan.ts:318>)

## Every stop: fixed scene and app details

| Stop | Headline | App | Person | Use | Scene description | Active element | Verdict | Recommendation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | Rafael carries the parcel in | Setup / family context | Rafael | Approved setup or family context | First run; wide view of front door | front door; caption navigation only | Keep | Keep the named participants and existing entry-to-nook premise. |
| 02 `ftue-unbox` | Valeria slits the tape | Setup / family context | Valeria | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the unpacking action and existing product-content verification scope. |
| 03 `ftue-plug-in` | Rafael plugs in the cable | Setup / family context | Family / not attributed | Approved setup or family context | First run; close view of core | core; caption navigation only | Keep | Keep the named setup, wake emphasis and controls. |
| 04 `ftue-join` | Valeria joins from her phone | Setup / family context | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the phone sequence and structure. |
| 05 `ftue-pick` | Valeria chooses OpenClaw first | [Inkscape](https://hub.ci.computer/store/inkscape), [Forgejo](https://hub.ci.computer/store/forgejo) | Rafael | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the warm setup and existing internet-install disclosure. |
| 06 `ftue-hello` | Hazel says hello | [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Valeria | an agent with its own browser and tools, running in its own sandbox | First run; medium view of core | core; caption navigation only | Revise | Use an unnamed functional greeting, retaining Valeria and all speaker/approval IDs. |
| 07 `nook-tag` | Rafael tags the invoice script | [Forgejo](https://hub.ci.computer/store/forgejo) | Rafael | host your own Git repositories, issues and pull requests on your Core | Rafael in the study nook; wide view of core | core; caption navigation only | Keep | Keep the client motivation and tag; avoid expanding it into automatic delivery or CI. |
| 08 `nook-aspen` | Which libraries need an upgrade? | [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Rafael | an agent with its own browser and tools, running in its own sandbox | Rafael in the study nook; wide view of room | room; caption navigation only | Revise | Remove the persona and retain public release-note reading, Rafael’s decision and the existing disclosure. |
| 09 `nook-model` | The script skips a day | [Open WebUI](https://hub.ci.computer/store/open-webui), [JupyterLab](https://hub.ci.computer/store/jupyterlab) | Rafael | chat with models running on your own Core, from any browser | Rafael in the study nook; medium view of core | core; caption navigation only | Keep | Keep the human-run test and missing-day example. If tightening wording, make review/copying into JupyterLab explicit without adding an integration. |
| 10 `nook-flow` | Valeria’s order becomes a packing slip | [n8n](https://hub.ci.computer/store/n8n) | Valeria | connect your apps with workflows, with the data staying on your Core | Rafael in the study nook; wide view of room | room; caption navigation only | Revise | Keep the shared work, name supplied order details and Valeria’s checked output, and scope connections/configuration in concise text. |
| 11 `nook-pdf` | One file for a month’s work | [Stirling-PDF](https://hub.ci.computer/store/stirling-pdf) | Rafael | merge, split, compress and convert PDFs on your own Core | Rafael in the study nook; close view of room | room; caption navigation only | Keep | Keep the supplied PDF documents and manual merge into one attachment. |
| 12 `living-scene` | Rafael links the lamp and TV | [Home Assistant](https://hub.ci.computer/store/home-assistant) | Rafael | control and automate your smart home from one place, locally | The hearth room; medium view of chesterfield sofa | chesterfield sofa; caption navigation only | Verify | Keep the joint scene and qualifier, with a concise compatible-local-device prerequisite; do not infer smart internals from the modelled lamp. |
| 13 `living-timelapse` | Valeria replays a canvas in time-lapse | [Jellyfin](https://hub.ci.computer/store/jellyfin) | Valeria | stream your own movies, shows and music to every screen in the house | The hearth room; wide view of wall tv | wall tv; caption navigation only | Verify | Keep the blue-wash replay, scope compatible devices and retain library/client setup as Verify. |
| 14 `kitchen-pantry` | Olive oil and lemons | [Grocy](https://hub.ci.computer/store/grocy) | Valeria | track the pantry, shopping lists, recipes, chores and household habits in one place | The kitchen; close view of counter run | counter run; caption navigation only | Keep | Keep both partners’ additions and the concrete ingredients. |
| 15 `kitchen-chores` | Rafael takes the recycling | [Donetick](https://hub.ci.computer/store/donetick) | Rafael | assign and track household chores and recurring tasks, with NFC tag completion | The kitchen; medium view of fridge | fridge; caption navigation only | Keep | Keep the human chore list and Sunday division of tasks. |
| 16 `loft-lines` | Valeria redraws the sketch | [Inkscape](https://hub.ci.computer/store/inkscape) | Valeria | draw logos, diagrams and line art as vector graphics, in your browser | Valeria in the studio loft; medium view of easel | easel; caption navigation only | Verify | Clarify imported sketch image and explicit vector export. Scope on-Core durability until the saved path is verified; keep the easel scene. |
| 17 `loft-photos` | Smaller canvas photos | [PairDrop](https://hub.ci.computer/store/pairdrop), [Mazanoke](https://hub.ci.computer/store/mazanoke) | Valeria | send files between phones and laptops on the same Wi-Fi | Valeria in the studio loft; close view of writing desk | writing desk; caption navigation only | Keep | Keep transfer, manual image selection/resizing and smaller copies; do not add server-storage claims. |
| 18 `loft-shop` | The print catalogue | [WordPress](https://hub.ci.computer/store/wordpress) | Rafael | run a website or blog on your own Core | Valeria in the studio loft; wide view of writing desk | writing desk; caption navigation only | Keep | Keep the draft and Valeria’s review; retain manual upload wording and no public-reachability promise. |
| 19 `loft-hazel` | Valeria checks Hazel’s order form | [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Valeria | an agent with its own browser and tools, running in its own sandbox | Valeria in the studio loft; medium view of writing desk | writing desk; caption navigation only | Revise | Remove the persona, name her supplied list, preserve her review/send and internet note, and qualify a usable review/submission session briefly. |
| 20 `loft-notes` | How to mix that green | [Obsidian](https://hub.ci.computer/store/obsidian) | Valeria | the Obsidian note app in your browser; notes stay as local Markdown files | Valeria in the studio loft; close view of easel | easel; caption navigation only | Keep | Keep the manually recorded mix and normal persistent-vault assumption. |
| 21 `garden-statement` | A proposal read aloud | [LibreOffice](https://hub.ci.computer/store/libreoffice) | Rafael | the LibreOffice suite in your browser, saved on your Core | Decks and meadow; medium view of planter | planter; caption navigation only | Keep | Keep the human reading and deliberate save; retain persistent-folder setup as a normal use assumption. |
| 22 `garden-ride` | Friday’s ride gets a route | [Endurain](https://hub.ci.computer/store/endurain), [Wanderer](https://hub.ci.computer/store/wanderer) | Valeria | track runs, rides and gear and see your fitness stats on your own server | Decks and meadow; wide view of bench | bench; caption navigation only | Verify | Make the manual file/drawing step explicit and retain the existing Friday/boathouse plan. Scope configuration and routing boundaries in notes. |
| 23 `outro-street` | Two treehouse businesses | Setup / family context | Family / not attributed | Approved setup or family context | Your turn; wide view of street | street; caption navigation only | Keep | Keep the named recap and film selection; revise closing.body separately. |

## Current script and screenshots at every stop

All screenshots come from the current local build. A “More” before/after pair proves only that the detail panel opens. No home in this batch has a dedicated prop demo. Other screenshots show desktop/mobile caption views, not invented app or furniture interactions.

### 01 · Rafael carries the parcel in

`ftue-delivery` · **Keep**

**Current caption:** A parcel waits at the top of the steps. Rafael carries it to the study nook, where Valeria clears the desk.

| Check | Assessment |
| --- | --- |
| Character | Rafael carrying the parcel while Valeria clears their work surface is a warm shared setup. |
| App | Core arrival is product setup, not proof of an app working. |
| Scene | Sheets show the nook/work surface and entry context; the house provides the raised approach and Core’s own desk. |
| Issue | No contradiction; fictional people and a parcel need not be rendered. |
| Recommendation | Keep the named participants and existing entry-to-nook premise. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/01-mobile.jpg>) |

### 02 · Valeria slits the tape

`ftue-unbox` · **Keep**

**Current caption:** Inside: the Companion Core, a power cable, a quick-start guide and a recovery USB drive. Valeria lifts the Core out and sets it on the desk.

| Check | Assessment |
| --- | --- |
| Character | Valeria’s unpacking participation fits an adult partner setting up shared equipment. |
| App | The box contents are authored product setup; this audit does not independently certify shipped contents. |
| Scene | The Core sits on its desk in the nook; no second desk is invented. |
| Issue | The loose items are narrated, not demonstrated by the still. |
| Recommendation | Keep the unpacking action and existing product-content verification scope. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/02-mobile.jpg>) |

### 03 · Rafael plugs in the cable

`ftue-plug-in` · **Keep**

**Current caption:** The cable goes in, and Valeria presses the button. The Core wakes and opens its own Wi-Fi network.

| Check | Assessment |
| --- | --- |
| Character | The title attributes plugging in to Rafael and the body gives Valeria the button press. |
| App | Wi-Fi startup is an authored onboarding premise. |
| Scene | Core/desk framing fits; the view is not a physical network test. |
| Issue | First run is a phase header, so the named actions need no room-beat attribution correction. |
| Recommendation | Keep the named setup, wake emphasis and controls. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/03-mobile.jpg>) |

### 04 · Valeria joins from her phone

`ftue-join` · **Keep**

**Current caption:** From the study nook, Valeria opens the Wi-Fi settings on her phone and joins the Core’s own network. Then she picks the home network.

| Check | Assessment |
| --- | --- |
| Character | Valeria uses her phone to join the shared equipment. |
| App | The phone rows describe network choices without claiming a third-party integration. |
| Scene | The nook/Core view supports narrated phone use; a modelled handset is unnecessary. |
| Issue | No attribution issue in first-run copy and no live connection proof. |
| Recommendation | Keep the phone sequence and structure. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/04-mobile.jpg>) |

### 05 · Valeria chooses OpenClaw first

`ftue-pick` · **Keep**

**Current caption:** In the Companion Hub store, Valeria picks OpenClaw and Inkscape, and Rafael adds Forgejo. The installs carry on while the two of them make breakfast.

| Check | Assessment |
| --- | --- |
| Character | Valeria chooses art tools and Rafael adds a code host; breakfast adds a natural shared pause. |
| App | OpenClaw, Inkscape and Forgejo fit later tasks. |
| Scene | The Core desk and phone card give coherent setup context. |
| Issue | The Rafael badge does not invalidate Valeria’s named first-run action. Installing is not the same as configuring every client or workflow. |
| Recommendation | Keep the warm setup and existing internet-install disclosure. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/05-mobile.jpg>) |

### 06 · Hazel says hello

`ftue-hello` · **Revise**

**Current caption:** Valeria sends her first message to Hazel, the agent she named. Hazel replies from the Core beside her.

**Agent dialogue (current source):** Hello, Valeria. I am Hazel. Tell me where to start.

| Check | Assessment |
| --- | --- |
| Character | Valeria initiating the conversation fits; a personal digital identity adds no functional purpose. |
| App | OpenClaw chat is plausible, but the greeting invents a named persona. |
| Scene | Core framing is appropriate. The generic agent badge does not remove the named body or say line. |
| Issue | Named title/body and spoken self-identification; selected for the film. |
| Recommendation | Use an unnamed functional greeting, retaining Valeria and all speaker/approval IDs. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/06-mobile.jpg>) |

### 07 · Rafael tags the invoice script

`nook-tag` · **Keep**

**Current caption:** A client needs the latest invoice script. Rafael tags the release in Forgejo, where he keeps the code and its history on the Core.

| Check | Assessment |
| --- | --- |
| Character | A freelance developer tagging an invoice-script release fits Rafael’s client work. |
| App | Forgejo hosts code/history and tags. No runner, deployment or GitHub synchronisation is claimed. |
| Scene | The Core’s own nook desk is visible. |
| Issue | A release tag is a source-control checkpoint, not established client delivery. |
| Recommendation | Keep the client motivation and tag; avoid expanding it into automatic delivery or CI. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/07-mobile.jpg>) |

### 08 · Which libraries need an upgrade?

`nook-aspen` · **Revise**

**Current caption:** Rafael asks Aspen to check three software libraries. Aspen reads the release notes in its browser and summarises the changes. Rafael decides which upgrades to make.

**Agent dialogue (current source):** Here is what changed. Please read it before you upgrade.

| Check | Assessment |
| --- | --- |
| Character | Reading public library release notes and Rafael choosing upgrades fit his work. |
| App | OpenClaw browser reading is an errand, not an agent coding/deploying a fix. |
| Scene | Nook room framing fits narrated browsing. |
| Issue | Agent name remains. The website-internet note is already present in source and exact derived cut. |
| Recommendation | Remove the persona and retain public release-note reading, Rafael’s decision and the existing disclosure. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/08-mobile.jpg>) |

### 09 · The script skips a day

`nook-model` · **Keep**

**Current caption:** The March invoice looks short. Through Open WebUI, Rafael asks the Core’s model for a test. He runs it in JupyterLab and spots the missing day.

| Check | Assessment |
| --- | --- |
| Character | Rafael investigating a short invoice with a test is a concrete developer purpose. |
| App | Open WebUI suggests a test; Rafael runs it in declared JupyterLab. Package inference and notebook execution support the task class. |
| Scene | The Core desk is visible, but its generic display is not a test result. |
| Issue | No automatic connection or universal correctness is claimed. Selected local model, supplied code/data and successful execution remain untested. |
| Recommendation | Keep the human-run test and missing-day example. If tightening wording, make review/copying into JupyterLab explicit without adding an integration. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/09-mobile.jpg>) |

### 10 · Valeria’s order becomes a packing slip

`nook-flow` · **Revise**

**Current caption:** Valeria adds a print order, and a flow Rafael built in n8n writes the packing slip. It runs on the Core, with no connector service in the middle.

| Check | Assessment |
| --- | --- |
| Character | Rafael building a workflow and Valeria using it for print packing fit both businesses. |
| App | n8n suits technical workflow construction; this particular input/template/output is a configured possibility. |
| Scene | Nook room/Core context fits. No packing-slip app or printer demo is shown or required. |
| Issue | Inherited all-data-local capability is too broad; actual workflow setup remains Verify. |
| Recommendation | Keep the shared work, name supplied order details and Valeria’s checked output, and scope connections/configuration in concise text. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/10-mobile.jpg>) |

### 11 · One file for a month’s work

`nook-pdf` · **Keep**

**Current caption:** Rafael needs to send a month of timesheets with his invoice. He uses Stirling-PDF on the Core to merge them into one attachment.

| Check | Assessment |
| --- | --- |
| Character | Rafael combining timesheets with an invoice fits freelance client administration. |
| App | Stirling-PDF’s merge task fits the narrow Acrobat comparison. |
| Scene | Nook desk/room framing supports digital document work. |
| Issue | No automatic sending or timesheet import is asserted. |
| Recommendation | Keep the supplied PDF documents and manual merge into one attachment. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/11-mobile.jpg>) |

### 12 · Rafael links the lamp and TV

`living-scene` · **Verify**

**Current caption:** On Saturday afternoon, the floor lamp’s smart bulb and the wall TV switch together in a scene Rafael built. Home Assistant itself needs no cloud account.

| Check | Assessment |
| --- | --- |
| Character | Rafael making a joint lamp/TV scene fits the developer’s practical household interest. |
| App | Home Assistant itself can run locally; compatible device integrations determine the actual scene’s behavior. |
| Scene | Full desktop 12 shows the sofa and floor lamp; the TV exists in the same hearth room. All devices need not appear together. |
| Issue | The itself qualifier is sound. Configured bulb/TV compatibility was not demonstrated. |
| Recommendation | Keep the joint scene and qualifier, with a concise compatible-local-device prerequisite; do not infer smart internals from the modelled lamp. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/12-mobile.jpg>) |

### 13 · Valeria replays a canvas in time-lapse

`living-timelapse` · **Verify**

**Current caption:** The time-lapse of Valeria’s last canvas plays from Jellyfin on the Core to the wall TV. Rafael asks to see the blue wash again.

| Check | Assessment |
| --- | --- |
| Character | Valeria sharing her own art time-lapse and Rafael asking to replay a passage is specific and affectionate. |
| App | Jellyfin fits a prepared personal video library and compatible TV client. |
| Scene | Sheets show the actual hearth-wall TV; a blank/generic screen is not playback evidence. |
| Issue | Narration correctly names her own film; hidden every-screen capability needs scoping. |
| Recommendation | Keep the blue-wash replay, scope compatible devices and retain library/client setup as Verify. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/13-mobile.jpg>) |

### 14 · Olive oil and lemons

`kitchen-pantry` · **Keep**

**Current caption:** At the counter, Valeria notices they’re almost out of olive oil. She adds it to their shared list in Grocy. Rafael adds lemons.

| Check | Assessment |
| --- | --- |
| Character | Valeria noticing oil and Rafael adding lemons share household care without assigning all chores to one partner. |
| App | Grocy’s shared shopping list fits the AnyList comparison. |
| Scene | The counter and oil-pair props support the kitchen context; no island is named. |
| Issue | No automatic inventory sensor, grocery ordering or invented saving is claimed. |
| Recommendation | Keep both partners’ additions and the concrete ingredients. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/14-mobile.jpg>) |

### 15 · Rafael takes the recycling

`kitchen-chores` · **Keep**

**Current caption:** By the fridge, Rafael checks their chore list in Donetick. This Sunday he takes the recycling and Valeria takes the compost.

| Check | Assessment |
| --- | --- |
| Character | Rafael takes recycling while Valeria takes compost; both participate. |
| App | Donetick recurring chores fit the Tody comparison. |
| Scene | The fridge/kitchen view fits checking a list; bins can remain offscreen. |
| Issue | The caption claims neither NFC tapping nor outside-service notifications. No tag prop is required. |
| Recommendation | Keep the human chore list and Sunday division of tasks. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/15-mobile.jpg>) |

### 16 · Valeria redraws the sketch

`loft-lines` · **Verify**

**Current caption:** Valeria used Adobe Illustrator for print editions. Today she traces her pencil sketch in Inkscape and saves the vector file on her Core.

| Check | Assessment |
| --- | --- |
| Character | Vector preparation for print editions fits Valeria’s business and previous Illustrator use. |
| App | Inkscape can trace an imported image; durable export location needs checking for the Kasm package. |
| Scene | Full desktop 16 shows the real easel and geometric painting. A separate narrated pencil sketch need not be that painting or visibly animated. |
| Issue | Input digitisation can be stated clearly; the package’s persistent file destination remains unresolved. |
| Recommendation | Clarify imported sketch image and explicit vector export. Scope on-Core durability until the saved path is verified; keep the easel scene. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/16-mobile.jpg>) |

### 17 · Smaller canvas photos

`loft-photos` · **Keep**

**Current caption:** Valeria sends canvas photos from her phone to her laptop over the same Wi-Fi with PairDrop. She makes smaller copies in her browser with Mazanoke.

| Check | Assessment |
| --- | --- |
| Character | Canvas photos and smaller catalogue copies fit Valeria’s print sales. |
| App | PairDrop transfers files to her laptop; Mazanoke makes smaller copies in that browser. The two apps have distinct jobs. |
| Scene | The actual loft writing desk is visible. Narrated phone/laptop use need not be modelled. |
| Issue | No automatic Core storage or PairDrop-to-Mazanoke integration is claimed. |
| Recommendation | Keep transfer, manual image selection/resizing and smaller copies; do not add server-storage claims. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/17-mobile.jpg>) |

### 18 · The print catalogue

`loft-shop` · **Keep**

**Current caption:** At Valeria’s desk, Rafael adds the smaller photos to a WordPress page. Valeria checks the draft on the Core to see how the prints look.

| Check | Assessment |
| --- | --- |
| Character | Rafael helps with the catalogue and Valeria checks how her prints look. |
| App | WordPress fits a page draft. Adding photos can be a manual upload; no public shop or payment system is claimed. |
| Scene | The writing-desk anchor correctly selects the studio loft rather than the separate Tree Bedroom. |
| Issue | The authored local draft avoids the public-access issue already noted in the source. |
| Recommendation | Keep the draft and Valeria’s review; retain manual upload wording and no public-reachability promise. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/18-mobile.jpg>) |

### 19 · Valeria checks Hazel’s order form

`loft-hazel` · **Revise**

**Current caption:** Six prints need frames. Valeria’s agent, Hazel, fills in the framer’s order form in its own browser. Valeria checks each field and presses send herself.

| Check | Assessment |
| --- | --- |
| Character | Valeria’s framing order fits her print business, and her final field check/send is essential. |
| App | Preparing a form from her supplied list is supported in principle; actual site/session and human handoff remain Verify. |
| Scene | Full desktop 19 shows the loft writing desk, not a live framer’s form. No rendered person or screen is required. |
| Issue | Personal agent name remains; the standalone part does not state the supplied list. Current upstream handoff capability does not certify the older pinned package. |
| Recommendation | Remove the persona, name her supplied list, preserve her review/send and internet note, and qualify a usable review/submission session briefly. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/19-mobile.jpg>) |

### 20 · How to mix that green

`loft-notes` · **Keep**

**Current caption:** Valeria wants the same green for her next print. Beside the easel, she records the mix in Obsidian as a Markdown file on the Core.

| Check | Assessment |
| --- | --- |
| Character | Recording a colour mix for the next print is concrete painter knowledge. |
| App | Obsidian supports local Markdown notes; the package has a persistent /config path. |
| Scene | The easel, paint pots and green area of the displayed painting support the creative context. |
| Issue | No automatic colour sampling or generated-art operation is asserted. |
| Recommendation | Keep the manually recorded mix and normal persistent-vault assumption. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/20-mobile.jpg>) |

### 21 · A proposal read aloud

`garden-statement` · **Keep**

**Current caption:** On the deck by the planter, Rafael drafts a client proposal in LibreOffice. Valeria reads the opening aloud before he saves the file to the Core.

| Check | Assessment |
| --- | --- |
| Character | Rafael drafts a client proposal and Valeria helps by reading it aloud; both keep their own roles. |
| App | LibreOffice in a browser fits; its /config mount can hold documents when saved there. |
| Scene | The sheets show the deck/planter context. A handheld work device can be narrated offscreen. |
| Issue | No text-to-speech feature or automatic cross-app sharing is implied; Valeria reads aloud herself. |
| Recommendation | Keep the human reading and deliberate save; retain persistent-folder setup as a normal use assumption. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/21-mobile.jpg>) |

### 22 · Friday’s ride gets a route

`garden-ride` · **Verify**

**Current caption:** From the meadow bench, Valeria compares two lake rides in Endurain. She opens the shorter route in Wanderer and adds a boathouse stop for Friday.

| Check | Assessment |
| --- | --- |
| Character | Planning a Friday ride is a sound leisure example for Valeria, without inventing health goals or cycling expertise. |
| App | Endurain compares recorded activities; Wanderer imports/edits routes. The transfer and pinned route-editing workflow remain untested. |
| Scene | Full desktop/mobile 22 clearly show the ground-level meadow bench, not the roof-terrace umbrella table. The fictional boathouse stop need not be a prop on this lot. |
| Issue | A direct app connection is not established; the current package routes/geocodes through outside services. |
| Recommendation | Make the manual file/drawing step explicit and retain the existing Friday/boathouse plan. Scope configuration and routing boundaries in notes. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/22-mobile.jpg>) |

### 23 · Two treehouse businesses

`outro-street` · **Keep**

**Current caption:** Valeria’s print files and Rafael’s code share the Companion Core in the treehouse. So does their shopping list.

| Check | Assessment |
| --- | --- |
| Character | The shared Core recap includes both businesses and their shopping list. |
| App | The recap repeats existing file/repository/list tasks; it introduces no app. |
| Scene | The exterior view coherently closes the treehouse tour. |
| Issue | Named human participation is valid in an outro. The separate closing instruction needs CTA alignment. |
| Recommendation | Keep the named recap and film selection; revise closing.body separately. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/salazar/23-mobile.jpg>) |

## Closing review

**Current closing:** Your drawings, repositories and pantry list can live on a Companion Core at home. Browse the Companion Hub store and pick your first apps.

**Revise:** The authored instruction is to browse the Companion Hub store and pick apps, while the configured CTA and both character-ad CTAs say See Companion Core and open https://ci.computer/core. Shared alternatives/download buttons are additional navigation, not a replacement for that source destination.

**Recommendation:** Invite viewers to explore Companion Core for their creative, client and household routines. Preserve the current label/URL and interaction controls, and leave the signoff to the engine.

## Ten derived scene-video scripts

These are current plans cut from the tour. They are not ten newly rendered, independently voiced UnCloud episodes. Their issues generally inherit the source-stop issues. A short intentional excerpt is distinguished from a contradiction.

### 01 · Rafael tags the invoice script

`salazar-scene-01-nook-tag` · 16.27 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| nook-tag | A client needs the latest invoice script. Rafael tags the release in Forgejo, where he keeps the code and its history on the Core. | Forgejo, alternative to GitHub | — |

**Issue:** The exact single part fits Rafael’s source-control task and Core scene. It does not claim a CI run or delivery to the client.

**Recommendation:** Keep the release tag, Forgejo/GitHub chips, Core end CTA and script disclosures.

### 02 · Olive oil and lemons

`salazar-scene-02-kitchen-pantry` · 15.87 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-pantry | At the counter, Valeria notices they’re almost out of olive oil. She adds it to their shared list in Grocy. Rafael adds lemons. | Grocy, alternative to AnyList | — |

**Issue:** Both partners contribute to a narrow shopping-list task. The counter/oil context is supported.

**Recommendation:** Keep the olive-oil/lemons handoff, Grocy/AnyList comparison and existing download CTA.

### 03 · Valeria redraws the sketch

`salazar-scene-03-loft-lines` · 15.87 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| loft-lines | Valeria used Adobe Illustrator for print editions. Today she traces her pencil sketch in Inkscape and saves the vector file on her Core. | Inkscape, alternative to Adobe Illustrator | — |

**Issue:** Artist/app fit is strong. The cut inherits the implicit sketch-image input and unresolved on-Core persistent export; its easel view is context, not a drawing demo.

**Recommendation:** Clarify digitised input and export while preserving the scene and Illustrator comparison. Retain persistence as Verify.

### 04 · Valeria checks Hazel’s order form

`salazar-scene-04-loft-hazel` · 16.67 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| loft-hazel | Six prints need frames. Valeria’s agent, Hazel, fills in the framer’s order form in its own browser. Valeria checks each field and presses send herself. | OpenClaw | OpenClaw reaches websites over your home internet. |

**Issue:** The exact hook/body retain the personal agent name. The existing website-internet note is present; it is not a missing renderer disclosure. Supplied list and browser handoff need scope.

**Recommendation:** Use an unnamed agent, explicitly supplied order list and Valeria’s final review/send. Preserve the note and existing download CTA.

### 05 · Which libraries need an upgrade?

`salazar-scene-05-nook-aspen` · 17.07 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| nook-aspen | Rafael asks Aspen to check three software libraries. Aspen reads the release notes in its browser and summarises the changes. Rafael decides which upgrades to make. | OpenClaw | OpenClaw reaches websites over your home internet. |

**Issue:** The exact part names the agent but already carries the website-internet note. Public release-note reading and Rafael’s upgrade decision fit.

**Recommendation:** Remove the personal identity and keep the bounded read/summary/decide workflow and disclosure.

### 06 · The script skips a day

`salazar-scene-06-nook-model` · 17.07 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| nook-model | The March invoice looks short. Through Open WebUI, Rafael asks the Core’s model for a test. He runs it in JupyterLab and spots the missing day. | Open WebUI, alternative to ChatGPT | — |

**Issue:** Rafael runs the suggested test in JupyterLab; this is a human step, not a stated automatic connection. The two existing comparison chips name Open WebUI/ChatGPT while JupyterLab is declared and named in text.

**Recommendation:** Keep the missing-day example. Optional copy tightening can name review/copying; do not add a third chip or promise model accuracy.

### 07 · Valeria’s order becomes a packing slip

`salazar-scene-07-nook-flow` · 17.87 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| nook-flow | Valeria adds a print order, and a flow Rafael built in n8n writes the packing slip. It runs on the Core, with no connector service in the middle. | n8n, alternative to Zapier | — |

**Issue:** The excerpt inherits the custom packing-slip workflow premise and vague no-connector-service wording; the hidden capability supplies an overbroad local-data boundary.

**Recommendation:** Scope to supplied order details, configured connections and a checked output. Keep local n8n execution, the Zapier comparison and Core end CTA.

### 08 · One file for a month’s work

`salazar-scene-08-nook-pdf` · 15.87 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| nook-pdf | Rafael needs to send a month of timesheets with his invoice. He uses Stirling-PDF on the Core to merge them into one attachment. | Stirling-PDF, alternative to Adobe Acrobat | — |

**Issue:** The manual merge of supplied timesheets into an invoice attachment fits Rafael and Stirling-PDF.

**Recommendation:** Keep the PDF task, narrow Acrobat comparison, existing download CTA and disclosures.

### 09 · Rafael links the lamp and TV

`salazar-scene-09-living-scene` · 17.07 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-scene | On Saturday afternoon, the floor lamp’s smart bulb and the wall TV switch together in a scene Rafael built. Home Assistant itself needs no cloud account. | Home Assistant, alternative to Google Home | — |

**Issue:** The part says Home Assistant itself needs no cloud account; this is already narrower than a blanket device claim. Bulb/TV integration still needs compatible configuration.

**Recommendation:** Keep the qualifier and scene purpose; add concise local-device scope without claiming that furniture capture proves operation.

### 10 · Valeria replays a canvas in time-lapse

`salazar-scene-10-living-timelapse` · 16.27 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-timelapse | The time-lapse of Valeria’s last canvas plays from Jellyfin on the Core to the wall TV. Rafael asks to see the blue wash again. | Jellyfin, alternative to Plex | — |

**Issue:** The exact part plays Valeria’s own time-lapse, which fits the wall-TV context. Actual library/client playback and inherited every-screen capability are not established.

**Recommendation:** Keep Rafael’s replay request, scope compatible-device capability and note prepared media/client prerequisites.

## Character ads

### Valeria · salazar-valeria

**Current hook:** Olive oil and lemons

**Current captions:** At the counter, Valeria notices they’re almost out of olive oil. She adds it to their shared list in Grocy. Rafael adds lemons.

**Keep:** The actual manifest selects kitchen-pantry alone, with both partners adding ingredients. This fits Valeria’s household role as well as her fuller art story; it need not duplicate her profession in every ad. The ready label and estimated 15.87-second timeline are not operation evidence.

**Recommendation:** Keep the shopping-list excerpt, existing Grocy/AnyList chips, Core CTA and fictional/scripted/stylised disclosures. Regenerate from approved source only when parent integrates copy.

### Rafael · salazar-rafael

**Current hook:** Rafael tags the invoice script

**Current captions:** A client needs the latest invoice script. Rafael tags the release in Forgejo, where he keeps the code and its history on the Core.

**Keep:** The actual manifest selects nook-tag alone. The release checkpoint fits Rafael’s developer role; neither the excerpt nor its estimated 16.27-second timeline establishes client delivery or a voiced master.

**Recommendation:** Keep the Forgejo release tag, task-local GitHub comparison and existing Core CTA. Do not expand this into automatic CI/deployment.

## Short-film selection

**Revise:** The eight selected parts are ftue-delivery, ftue-plug-in, ftue-hello, nook-tag, kitchen-pantry, loft-lines, loft-hazel and outro-street. They balance both businesses with shared setup and shopping. The greeting/form personas and closing invitation need revision; Inkscape persistence and browser submission remain Verify. The plan is 88.826 estimated seconds and 207 source speech words including greeting, closing and engine signoff, not measured audio.

**Recommendation:** Keep the selected IDs, order, spatial path and affectionate setup/outro. Remove agent identities, clarify supplied/exported materials and browser handoff, and align the closing with Core. Aim for at most 205 words while retaining the 215-word ceiling. Parent can refresh timing; no new film or independently voiced scene masters are established.

| Selected stop | Current caption |
| --- | --- |
| ftue-delivery | A parcel waits at the top of the steps. Rafael carries it to the study nook, where Valeria clears the desk. |
| ftue-plug-in | The cable goes in, and Valeria presses the button. The Core wakes and opens its own Wi-Fi network. |
| ftue-hello | Valeria sends her first message to Hazel, the agent she named. Hazel replies from the Core beside her. |
| nook-tag | A client needs the latest invoice script. Rafael tags the release in Forgejo, where he keeps the code and its history on the Core. |
| kitchen-pantry | At the counter, Valeria notices they’re almost out of olive oil. She adds it to their shared list in Grocy. Rafael adds lemons. |
| loft-lines | Valeria used Adobe Illustrator for print editions. Today she traces her pencil sketch in Inkscape and saves the vector file on her Core. |
| loft-hazel | Six prints need frames. Valeria’s agent, Hazel, fills in the framer’s order form in its own browser. Valeria checks each field and presses send herself. |
| outro-street | Valeria’s print files and Rafael’s code share the Companion Core in the treehouse. So does their shopping list. |

## Recommended next update

- Resolve salazar-01 throughout companion records, greeting, task captions/dialogue and author notes. Preserve human names, operational boundaries, approval IDs and legacy beat IDs.
- Narrow n8n’s absolute local-data capability and make the packing-slip input/check/output concrete (salazar-02). Keep Rafael as the workflow builder without inventing a connector, service or completed deployment.
- Clarify the manual Endurain/Wanderer route step and Inkscape image/export step (salazar-03/-04), retaining configuration-dependent file paths and installed-version questions under Verify.
- Keep Valeria’s supplied order list and field-by-field review/send while scoping actual browser handoff and site access (salazar-05). Preserve both existing OpenClaw website-internet notes, which already reach their exact derived cuts.
- Scope compatible lamp/TV/media prerequisites without deleting the sound Home Assistant itself qualifier (salazar-06). Preserve owned media, network-device limits and the absence of energy/savings claims.
- Align closing.body with its protected Core CTA (salazar-07). Preserve the sound pantry, chores, catalogue draft, colour notes, proposal reading and named first-run/outro participation.
- After approved source changes, parent should regenerate all ten derived cuts, both actual character ads and the selected film timing, retaining exact app/service metadata, controls, spatial values and disclosures. No source, bake, manifest, export or screenshot was changed by this audit.

## Product evidence

- [OpenClaw: browser profiles and human handoff](https://docs.openclaw.ai/tools/browser/profiles): Managed browser profiles support isolated browsing, while current documentation describes a Browser panel with Take control for a person’s form steps. This establishes a possible handoff, not availability in the inspected pinned Hub build or compatibility with the fictional framer’s site.

- [n8n: control telemetry on self-hosted instances](https://docs.n8n.io/deploy/host-n8n/configure-n8n/security/control-telemetry.md): Self-hosted n8n enables diagnostic telemetry by default unless configured otherwise. Local hosting alone is insufficient for an absolute nothing-leaves boundary. This does not establish the packing-slip workflow, its endpoints or its output destination.

- [Home Assistant: local operation and cloud-dependent devices](https://www.home-assistant.io/faq/works-without-internet/): Home Assistant can run locally; device integrations that require a vendor cloud still depend on that service. Compatible local devices support the scene premise, but the photographed lamp and TV are not evidence of configured network control.

- [Endurain: recorded activities, routes and comparison metrics](https://docs.endurain.com/features/activities/): Endurain imports recorded activity files and shows routes, distances and other recorded metrics. Comparing past rides fits its target. The documentation does not establish a direct Endurain-to-Wanderer connection or the exact export UI of Hub’s pinned v0.17.7.

- [Wanderer: route import, cycling routes and waypoints](https://wanderer.to/use/create-a-trail): Wanderer accepts GPS files, supports cycling route editing and adding waypoints. Its default routing service is external. The Hub package likewise names public routing/geocoding endpoints; the household’s imported route and installed editing flow were not tested.

- [Inkscape: tracing an imported image](https://inkscape-manuals.readthedocs.io/en/latest/tracing-an-image.html): A suitable imported bitmap can be traced into editable vector paths. This supports a digitised sketch as input; it does not turn the physical easel painting into an input file or establish where the exported vector is durably stored.

- [Kasm: persistent data, profiles and volume mappings](https://docs.kasm.com/docs/how-to/data-storage/persistent-data): Kasm documents explicit profiles or host volume mappings for persistence beyond ephemeral sessions. This is deployment context, not proof that Hub uses Workspaces session destruction or that its Inkscape files are lost. The inspected app manifest declares no project volume, so its durable destination remains Verify.

## Limits

- Reviewed all 23 source stops, chapter order, tagline/story, ages/roles/work, operational agent jobs/limits, identity/trait fields, both say lines, hidden capabilities, all eight author notes and closing. Current source contains no profile bios, family.day or detail panels; none were invented.
- Read the actual payorote house and plan’s rooms, hero desk, levels, entry and site; reviewed all locked bake poses and track statistics. Source, bake and house/plan hashes matched Batch 05 inputs. Caption bodies matched the exact script snapshot.
- Inspected both fresh contact sheets at /home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/contact-sheets/salazar-desktop.jpg and salazar-mobile.jpg. Inspected full desktop frames 12, 16, 19 and 22, plus full mobile 22, for lamp/TV context, easel input, form context and bench placement.
- The supplied frames.json covers every stop at 1280×720 and 390×844 (46 frames), with no horizontal overflow, no reported target overlap, no More panels and no demo pins. These are still UI/copy observations, not independent geometry, live-device, app-operation or release certification; editorial verdicts were assigned independently of automated statuses. Some bounded cards scroll; an initially cropped footer alone is not an inaccessible-text defect.
- Narrated people, phones/laptops, sketches and other personal task materials need not all be rendered. The easel’s geometric painting need not be the offscreen pencil sketch or the earlier time-lapse canvas. The meadow bench is visibly correct; the proposed boathouse waypoint is not a claimed prop on this lot.
- Reviewed all ten exact cuts, including each hook, part text/note/chips and end disclosures; both actual ads from content/story/ads.json and the matching batch ad snapshot; and the eight selected film parts. No independent 18-second masters were inferred.
- The bake reports estimated durations and voiceSha:null. Batch scope says no new renders, and parent reports no matching local MP4/WebM masters. This review used scripts and stills, not recorded speech, app playback or a new audiovisual timing audit.
- Inspected catalog/app-media metadata and relevant sibling packages. The Kasm Inkscape manifest declares no project volume; this is an unresolved persistence boundary, not a proven loss of user files. LibreOffice/Obsidian/JupyterLab declare persistent application/work paths. PairDrop/Mazanoke operate on the narrated device files without implying Core storage.
- Current upstream OpenClaw documentation describes human browser handoff, but the inspected Hub image is pinned earlier; household site access, model/provider selection and review/submission controls were not configured or tested. Do not treat a missing live demonstration as evidence that the product cannot perform the task.
- Endurain activity comparison and Wanderer route import/editing are documented classes of work. Exact pinned-version file transfer/editing remains Verify. Wanderer’s inspected package names external Valhalla/Nominatim/Overpass endpoints; no offline or wholly local route-planning promise was certified.
- Other retained Verify scopes include the actual n8n flow/template/input/output, compatible local bulb/TV integrations, loaded Jellyfin media and client, and chosen persistent vector-export destination. No app, server, licence, device or integration was launched or configured.
- Seven focused primary sources support disputed boundaries; this is not independent testing of every app. Catalog and sibling image versions can differ. Privacy and price comparisons remain local to the authored tasks and existing service mappings; no savings amounts, open-source status changes or unrelated SaaS comparisons were introduced.
- The cost-reference is an illustrative construction benchmark, not evidence of app savings or a household budget. No new financial claim is recommended. Parent owns shared findings, captures, formatting, verification and all derived exports.
- Only this Salazar audit JSON was written in phase two. Hovsepian source and saved resolutions were frozen after validation; parent’s later refinements are outside this audit’s edits.

[Desktop contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/contact-sheets/salazar-desktop.jpg>) · [Mobile contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/contact-sheets/salazar-mobile.jpg>)
