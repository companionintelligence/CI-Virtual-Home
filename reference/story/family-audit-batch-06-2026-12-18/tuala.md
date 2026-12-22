> Historical audit: see the [Batch 06 copy update](../family-copy-update-batch-06-2026-12-18/tuala.md). Images below preserve the pre-update state; the current Desktop Batch 06 folder contains revised copy.

# Tuala · Flowery Cottage · critical script review

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Review and recommendations only. Current source copy is quoted below. Apps, scenes, interactions and production scripts have not been rewritten in this audit.

The cottage story fits Malia's botanical illustration and Sione's web development, with warm shared setup, household routines and support for the print business. The actual desk, fireplace, sofa, farmhouse table, sunroom easel/bistro table and garden beds support the settings. Preserve all apps, scenes and interactions. Remove digital personas, make the model and drawing handoffs concrete, scope the email workflow's data claim, correct internal evidence assurances and align the closing with its Core button. Unproved provider, controller, storage and notification configuration remains Verify.

## Reference facts and current copy

| Detail | Reference |
| --- | --- |
| Home | Flowery Cottage |
| Family / source variant | Tuala · tuala |
| Estimated construction comparison | $200,000; approximately 115 m² / 1,235 sq ft of modeled indoor rooms. Historical 2024 benchmark, not a current valuation or fixed story fact. [Method](cost-reference.json). |
| Current headline | Two people, one Companion Core, and a cottage full of drawings. |
| Current family introduction | Malia draws botanical prints in the sunroom, and Sione builds websites for clients from the study. The print shop and the web work share one Companion Core in a cottage at Rookbeck. |
| Source | [content/families/tuala.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/tuala.json) |
| Camera lock | [content/families/tuala.bake.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/tuala.bake.json) |
| Tour on published site | [Published scene](https://homes.ci.computer/room-creator?mode=view&house=flowerycottage&family=tuala) · may differ from the captured local build. |

Home, cast, roles, existing apps and scene elements are retained for any later copy pass. Headlines and captions are current editorial copy, not immutable facts. Construction estimates must not be used to infer family income or a real location.

## People and established interests

| Person | Age / role | Work | Authored profile or interests |
| --- | --- | --- | --- |
| Malia | 44 / partner | botanical illustrator | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Sione | 46 / partner | freelance web developer | Interests are established by the actions in the tour, not inferred from the name or surname. |

Agent/device names and personalities in the quoted source are legacy copy to review. Recommendations use the agent, the local model, Companion Core or the software product name. Actual people retain their names.

## What works

- The partners cooperate with setup, studio preparation, meals and the print business. Jasmine tea and coconut buns are ordinary authored preferences, not grounds for inferring cultural biography.
- Sione checks the browser-generated picture list before editing WordPress himself; his companion's operational limits already restrict it to listing issues.
- WordPress scenes stay with local drafts and captions. They do not promise a public customer site, storefront checkout or automatic order integration.
- Malia manually counts tea before updating Grocy, and Sione separately compares his BookStack recipe with Grocy stock. These are sensible independent tasks.
- Joplin is described as a server receiving synchronised notes, and Companion Memory is limited to notes Malia connected. Neither scene needs an invented all-files integration.
- The rowboat videos are their own media, the plant photographs have a reference purpose, and the shared open-studio board gives both partners a practical goal.
- The sunroom's generic easel artwork is scene dressing. The narration does not identify that rendered picture as the pencil fern or a live Inkscape result.

## Findings and recommendations

### tuala-01 · P1 · members[].companion; ftue-pick; ftue-hello; study-chai; sunroom-reply; notes[3]; inherited cut/film copy

Confirmed editorial conflict: two companion names and personality records remain. Titles, bodies, a self-introducing greeting and an author note retain those digital identities despite generic UI labels.

**Recommendation:** Remove companion name/personality keys and persona prose throughout visible and hidden text. Use an unnamed agent or the actual product names Hermes/OpenClaw. Retain human names, operational jobs/limits, runtime, voice, memory, approval/speaker IDs and legacy study-chai ID.

**Evidence:** [content/families/tuala.json:28](</home/liam/devel/ci/CI-Virtual-Home/content/families/tuala.json:28>); [content/families/tuala.json:50](</home/liam/devel/ci/CI-Virtual-Home/content/families/tuala.json:50>); [content/families/tuala.json:229](</home/liam/devel/ci/CI-Virtual-Home/content/families/tuala.json:229>); [content/families/tuala.json:253](</home/liam/devel/ci/CI-Virtual-Home/content/families/tuala.json:253>); [content/families/tuala.json:258](</home/liam/devel/ci/CI-Virtual-Home/content/families/tuala.json:258>); [content/families/tuala.json:356](</home/liam/devel/ci/CI-Virtual-Home/content/families/tuala.json:356>); [content/families/tuala.json:751](</home/liam/devel/ci/CI-Virtual-Home/content/families/tuala.json:751>); [content/families/tuala.json:820](</home/liam/devel/ci/CI-Virtual-Home/content/families/tuala.json:820>)

### tuala-02 · P2 · study-model.popup.body and capability; derived scene 05

The formula's handoff to the model and Sione's check of any suggestion are implicit. No automatic Grist integration is actually stated. Local inference is supported by Hub wiring, but the selected backend remains household configuration; Open WebUI also supports hosted endpoints.

**Recommendation:** Have Sione supply the formula and relevant sample values in Open WebUI, use the configured local model and check any suggestion back in Grist. Keep the task a developer's checked investigation. Scope backend selection in a short note if needed; do not imply automatic document access or a guaranteed correct total.

**Evidence:** [content/families/tuala.json:295](</home/liam/devel/ci/CI-Virtual-Home/content/families/tuala.json:295>); [content/families/tuala.json:321](</home/liam/devel/ci/CI-Virtual-Home/content/families/tuala.json:321>); [content/story/catalog-apps.json:7337](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:7337>); [../CI-Marketplace/apps/open-webui/docker-compose.json:21](</home/liam/devel/ci/CI-Marketplace/apps/open-webui/docker-compose.json:21>); [../CI-Marketplace/apps/open-webui/docker-compose.json:25](</home/liam/devel/ci/CI-Marketplace/apps/open-webui/docker-compose.json:25>); [reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:2642](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:2642>)

### tuala-03 · P2 · dining-orders.capability and popup

Inherited capability copy says the data stays on the Core without limiting that claim to workflow hosting/storage. The actual narration describes an email-based packing workflow, whose mailbox access, parsing and output are unverified; it does not claim fully offline email.

**Recommendation:** Replace the blanket data claim with workflows hosted on the Core. Identify Sione's connected order mailbox and configured packing-list output concisely, and make him check print names/quantities against the source orders before packing. Keep email exchanges and credentials as setup requirements, without adding an undeclared service or automatic shop integration.

**Evidence:** [content/families/tuala.json:625](</home/liam/devel/ci/CI-Virtual-Home/content/families/tuala.json:625>); [content/families/tuala.json:641](</home/liam/devel/ci/CI-Virtual-Home/content/families/tuala.json:641>); [content/story/catalog-apps.json:4757](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:4757>); [../CI-Marketplace/apps/n8n/docker-compose.json:5](</home/liam/devel/ci/CI-Marketplace/apps/n8n/docker-compose.json:5>); [../CI-Marketplace/apps/n8n/docker-compose.json:69](</home/liam/devel/ci/CI-Marketplace/apps/n8n/docker-compose.json:69>)

### tuala-04 · P2 · sunroom-line; outro-street's drawing-storage recap; derived scene 03; selected film

The physical-pencil-to-digital input and saved output are implicit. Inkscape can trace and size a digitised sketch, but the inspected standalone package has no explicit file-volume mapping establishing durable Core storage. This is a persistence question, not evidence that the editor cannot perform the drawing task.

**Recommendation:** Make Malia open/import a digitised copy of her pencil fern, trace/size it and save or export the result. Retain a Core-file-storage payoff only with a verified persistent destination; otherwise recap her drawing work rather than guaranteed stored drawings. Keep the easel as room context and add no storage app, scanner prop or interaction.

**Evidence:** [content/families/tuala.json:678](</home/liam/devel/ci/CI-Virtual-Home/content/families/tuala.json:678>); [content/families/tuala.json:790](</home/liam/devel/ci/CI-Virtual-Home/content/families/tuala.json:790>); [content/houses/flowerycottage.json:1237](</home/liam/devel/ci/CI-Virtual-Home/content/houses/flowerycottage.json:1237>); [../CI-Marketplace/apps/inkscape/docker-compose.json:7](</home/liam/devel/ci/CI-Marketplace/apps/inkscape/docker-compose.json:7>); [../CI-Marketplace/apps/inkscape/docker-compose.json:9](</home/liam/devel/ci/CI-Marketplace/apps/inkscape/docker-compose.json:9>); [reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:2584](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:2584>)

### tuala-05 · P2 · notes[5] and notes[7]

The internal QA note treats screenshot existence as a reason to need no review entry. Current approved images include welcome/editor/sample views, while several raw captures were rejected login/setup screens; none establishes this family's workflows. The last note also describes a new-planting beat, while the actual garden copy describes reference photography.

**Recommendation:** Replace the blanket review exemption with a precise internal evidence limitation without denying historical QA captures. Refresh the garden note to match the current generic-bed photography. Keep the legacy garden-alliums ID and do not move the scene to the roof or invent a pictured plant species.

**Evidence:** [content/families/tuala.json:822](</home/liam/devel/ci/CI-Virtual-Home/content/families/tuala.json:822>); [content/families/tuala.json:824](</home/liam/devel/ci/CI-Virtual-Home/content/families/tuala.json:824>); [content/story/app-media.json:186](</home/liam/devel/ci/CI-Virtual-Home/content/story/app-media.json:186>); [content/story/app-media.json:546](</home/liam/devel/ci/CI-Virtual-Home/content/story/app-media.json:546>); [content/story/app-media.json:702](</home/liam/devel/ci/CI-Virtual-Home/content/story/app-media.json:702>); [content/story/app-media.json:4249](</home/liam/devel/ci/CI-Virtual-Home/content/story/app-media.json:4249>); [content/story/app-media.json:4399](</home/liam/devel/ci/CI-Virtual-Home/content/story/app-media.json:4399>); [content/story/app-media.json:4447](</home/liam/devel/ci/CI-Virtual-Home/content/story/app-media.json:4447>)

### tuala-06 · P2 · closing.body versus closing.cta

Confirmed destination mismatch: the invitation says to browse the Companion Hub store and pick apps, while the button says See Companion Core and opens https://ci.computer/core.

**Recommendation:** Invite exploration of Companion Core for drawing work, draft sites and the shared household list. Preserve the existing CTA label and URL. Avoid blanket storage/privacy/savings claims and leave the engine-added signoff out of authored copy.

**Evidence:** [content/families/tuala.json:809](</home/liam/devel/ci/CI-Virtual-Home/content/families/tuala.json:809>)

### tuala-07 · P2 · living-lights.popup.body; derived scene 08

Dashboard layout is a sound task, but actual light entities depend on a connected controller. GlassHome is a dashboard layer, not a standalone device controller; the package/scene does not establish that household connection. No automatic draw.io import or live light switching is actually stated.

**Recommendation:** Keep the sketch as a manual reference and describe arranging light widgets on the dashboard. If live household entities are implied, use a short connected-controller qualification and retain that setup under Verify. Do not add an app ID, promise automatic diagram transfer or require a new lamp demo.

**Evidence:** [content/families/tuala.json:431](</home/liam/devel/ci/CI-Virtual-Home/content/families/tuala.json:431>); [content/families/tuala.json:823](</home/liam/devel/ci/CI-Virtual-Home/content/families/tuala.json:823>); [content/story/catalog-apps.json:1333](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:1333>); [../CI-Marketplace/apps/glasshome/docker-compose.json:6](</home/liam/devel/ci/CI-Marketplace/apps/glasshome/docker-compose.json:6>); [../CI-Marketplace/apps/glasshome/docker-compose.json:23](</home/liam/devel/ci/CI-Marketplace/apps/glasshome/docker-compose.json:23>); [reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:2733](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:2733>)

## Every stop: fixed scene and app details

| Stop | Headline | App | Person | Use | Scene description | Active element | Verdict | Recommendation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | A parcel at the cottage door | Setup / family context | Sione | Approved setup or family context | First run; wide view of front door | front door; caption navigation only | Keep | Keep the warm setup and named human participation. |
| 02 `ftue-unbox` | Unbox the Companion Core | Setup / family context | Malia | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the cooperative setup, existing anchor and controls. |
| 03 `ftue-plug-in` | Plug it in | Setup / family context | Family / not attributed | Approved setup or family context | First run; close view of core | core; caption navigation only | Keep | Keep both human actions and all interaction values. |
| 04 `ftue-join` | Join it from a phone | Setup / family context | Sione | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the existing phone controls and named action. |
| 05 `ftue-pick` | Pick the first agents and apps | [Inkscape](https://hub.ci.computer/store/inkscape), [WordPress](https://hub.ci.computer/store/wordpress) | Malia | Approved setup or family context | First run; medium view of core | core; caption navigation only | Revise | Remove agent naming while retaining product choices, human participation and installation disclosure. |
| 06 `ftue-hello` | Chai says hello | [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Sione | an agent with browser automation and tool use, running in a sandboxed app on your Core | First run; medium view of core | core; caption navigation only | Revise | Use OpenClaw or an unnamed agent, preserving the warm greeting and speaker/approval IDs. |
| 07 `study-site` | New pages for a cheesemaker | [WordPress](https://hub.ci.computer/store/wordpress) | Sione | run a website or blog on your own Core | Sione at the writing desk; close view of core | core; caption navigation only | Keep | Keep local draft work and the existing comparison. |
| 08 `study-model` | Why is the total wrong? | [Open WebUI](https://hub.ci.computer/store/open-webui), [Grist](https://hub.ci.computer/store/grist) | Sione | chat with models running on your own Core, from any browser | Sione at the writing desk; medium view of room | room; caption navigation only | Revise | Supply formula/sample values, ask the configured local model and check any suggestion in Grist. |
| 09 `study-chai` | Which pictures need descriptions? | [WordPress](https://hub.ci.computer/store/wordpress), [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Sione | run a website or blog on your own Core | Sione at the writing desk; close view of core | core; caption navigation only | Revise | Remove the persona, identify the existing secondary product naturally and retain Sione's check/edit boundary. |
| 10 `study-renewals` | Malia asks about the font licence | [Wallos](https://hub.ci.computer/store/wallos) | Sione | track every subscription you pay for and get a reminder before it renews | Sione at the writing desk; medium view of fireplace | fireplace; caption navigation only | Verify | Keep the date lookup and scoped Rocket Money comparison; verify any actual notification route before making stronger delivery claims. |
| 11 `living-lights` | Two rooms on one dashboard | [draw.io](https://hub.ci.computer/store/drawio), [GlassHome](https://hub.ci.computer/store/glasshome) | Sione | draw flowcharts, floor plans and network maps in the browser | The living room; medium view of slipcover sofa | slipcover sofa; caption navigation only | Verify | Keep manual planning and dashboard layout, with a concise live-controller boundary. |
| 12 `living-notes` | Malia notes when the ferns unfurl | [Joplin Server](https://hub.ci.computer/store/joplin) | Malia | take notes and keep to-dos that sync across your devices through your own server | The living room; medium view of slipcover sofa | slipcover sofa; caption navigation only | Keep | Keep the sync distinction; retain separate client/account setup as a deployment limit without inventing automatic device enrolment. |
| 13 `living-film` | Malia puts summer on the TV | [Jellyfin](https://hub.ci.computer/store/jellyfin) | Malia | stream your own movies, shows and music to every screen in the house | The living room; wide view of tv stand | tv stand; caption navigation only | Keep | Keep the own-media folder and shared-sofa moment. |
| 14 `kitchen-stock` | Jasmine tea for the next shop | [Grocy](https://hub.ci.computer/store/grocy) | Malia | track the pantry, shopping lists, recipes, chores and household habits in one place | The kitchen; close view of counter run | counter run; caption navigation only | Keep | Keep the clear count/update/list sequence. |
| 15 `kitchen-dinner` | Enough flour for coconut buns? | [BookStack](https://hub.ci.computer/store/bookstack), [Grocy](https://hub.ci.computer/store/grocy) | Sione | write a wiki or a set of manuals in books, chapters and pages, with search and history | The kitchen; medium view of range | range; caption navigation only | Keep | Keep the two distinct app jobs and existing Confluence comparison. |
| 16 `dining-plan` | Malia and Sione plan studio day | [Vikunja](https://hub.ci.computer/store/vikunja) | Malia | lists, boards and calendars for tasks, with reminders and recurring jobs | Around the farmhouse table; wide view of farmhouse table | farmhouse table; caption navigation only | Keep | Keep the shared board, Saturday goal and existing task comparison. |
| 17 `dining-orders` | A packing list from order emails | [n8n](https://hub.ci.computer/store/n8n) | Sione | connect your apps with workflows, with the data staying on your Core | Around the farmhouse table; medium view of farmhouse table | farmhouse table; caption navigation only | Revise | Scope hosted workflow storage, identify the connected email input and make Sione cross-check the packing list. |
| 18 `sunroom-line` | A fern to fit | [Inkscape](https://hub.ci.computer/store/inkscape) | Malia | draw logos, diagrams and line art as vector graphics, in your browser | Malia in the sunroom; medium view of easel | easel; caption navigation only | Revise | Name the digitised sketch and save/export step; bound the later storage recap without changing the easel scene. |
| 19 `sunroom-shop` | Malia captions the columbines | [WordPress](https://hub.ci.computer/store/wordpress) | Malia | run a website or blog on your own Core | Malia in the sunroom; close view of bistro table | bistro table; caption navigation only | Keep | Keep the draft-until-happy boundary and existing Wix comparison. |
| 20 `sunroom-reply` | Which print fits a narrow hall? | [Hermes](https://hub.ci.computer/store/ci-hermes), [Companion Memory](https://hub.ci.computer/store/ci-memory) | Malia | an agent that connects to chat apps, email and more from one self-hosted app | Malia in the sunroom; medium view of room | room; caption navigation only | Revise | Remove the persona while preserving connected-note scope, human checking/sending and the existing disclosure. |
| 21 `garden-alliums` | Reference pictures for the next print | [Immich](https://hub.ci.computer/store/immich) | Malia | back up, search and organise your family photos and videos | Out in the garden; medium view of garden beds | garden beds; caption navigation only | Keep | Keep generic-bed reference photography and stable ID; update only the stale author note. |
| 22 `outro-street` | From the study to the sunroom | Setup / family context | Family / not attributed | Approved setup or family context | Your turn; wide view of street | street; caption navigation only | Revise | Recap Malia's drawing work or retain stored drawings only with a verified saved location. Preserve warm human names and the existing path. |

## Current script and screenshots at every stop

All screenshots come from the current local build. A “More” before/after pair proves only that the detail panel opens. No home in this batch has a dedicated prop demo. Other screenshots show desktop/mobile caption views, not invented app or furniture interactions.

### 01 · A parcel at the cottage door

`ftue-delivery` · **Keep**

**Current caption:** Sione brings the Companion Core in through the front door. In the study, Malia clears a space on the writing desk.

| Check | Assessment |
| --- | --- |
| Character | Sione brings the Core in while Malia makes room, giving both partners a useful role. |
| App | Product arrival; no app capability is asserted. |
| Scene | The cottage entry and generated writing desk in the study support the arrival. |
| Issue | No concrete contradiction. Offscreen people are expected. |
| Recommendation | Keep the warm setup and named human participation. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/01-mobile.jpg>) |

### 02 · Unbox the Companion Core

`ftue-unbox` · **Keep**

**Current caption:** Inside: the Companion Core, a power cable, a quick-start guide and a recovery USB drive. Malia sets the Core on the desk while Sione reads the guide.

| Check | Assessment |
| --- | --- |
| Character | Malia places the Core while Sione reads the guide. |
| App | Setup contents are described without a software-operation claim. |
| Scene | The study desk is visibly present even though it is supplied through hero configuration rather than a room desk item. |
| Issue | No missing-desk defect or need for rendered loose packaging. |
| Recommendation | Keep the cooperative setup, existing anchor and controls. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/02-mobile.jpg>) |

### 03 · Plug it in

`ftue-plug-in` · **Keep**

**Current caption:** Sione plugs in the cable, and Malia presses the button. The Core wakes and opens its own Wi-Fi network.

| Check | Assessment |
| --- | --- |
| Character | Sione connects power and Malia presses the button. |
| App | The authored wake/network sequence is coherent. |
| Scene | The Core and existing ring/wake emphasis match the setup setting. |
| Issue | A generic First run header is a phase label, not an actor error. |
| Recommendation | Keep both human actions and all interaction values. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/03-mobile.jpg>) |

### 04 · Join it from a phone

`ftue-join` · **Keep**

**Current caption:** On his phone, Sione joins the Core’s own network, then chooses the home network.

| Check | Assessment |
| --- | --- |
| Character | Sione connects the household device from his phone. |
| App | The network-join sequence fits setup. |
| Scene | The phone card is tour UI at the Core, not a real network demonstration. |
| Issue | No editorial contradiction. |
| Recommendation | Keep the existing phone controls and named action. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/04-mobile.jpg>) |

### 05 · Pick the first agents and apps

`ftue-pick` · **Revise**

**Current caption:** In the Companion Hub store, Malia and Sione pick Hermes and OpenClaw, then add Inkscape and WordPress. They name the agents Marigold and Chai.

| Check | Assessment |
| --- | --- |
| Character | The partners choose tools for their existing creative and development work. |
| App | Hermes, OpenClaw, Inkscape and WordPress fit later tasks; installation's internet note is present. |
| Scene | Continues at the writing desk/Core. |
| Issue | The final sentence names two digital personas. |
| Recommendation | Remove agent naming while retaining product choices, human participation and installation disclosure. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/05-mobile.jpg>) |

### 06 · Chai says hello

`ftue-hello` · **Revise**

**Current caption:** Sione greets Chai, the agent he named. Chai answers from the Core on the desk.

**Agent dialogue (current source):** Good morning, Sione. This is Chai. What shall we open first?

| Check | Assessment |
| --- | --- |
| Character | Sione initiating a greeting fits his later browser-review task. |
| App | OpenClaw's bounded browser role is appropriate. |
| Scene | The Core remains on the visible writing desk. |
| Issue | The title/body and spoken greeting name and self-introduce a digital persona. |
| Recommendation | Use OpenClaw or an unnamed agent, preserving the warm greeting and speaker/approval IDs. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/06-mobile.jpg>) |

### 07 · New pages for a cheesemaker

`study-site` · **Keep**

**Current caption:** A cheesemaker needs new pages by Friday. Sione used to build them in Squarespace. Now WordPress keeps drafts and pictures together on his Core.

| Check | Assessment |
| --- | --- |
| Character | Sione preparing client pages for Friday fits freelance web development. |
| App | WordPress stores draft pages and images; the Squarespace comparison stays with that task. |
| Scene | The study Core/desk supports the work context. |
| Issue | No public client access, migration automation or ecommerce feature is promised. |
| Recommendation | Keep local draft work and the existing comparison. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/07-mobile.jpg>) |

### 08 · Why is the total wrong?

`study-model` · **Revise**

**Current caption:** A client’s price list in Grist doesn’t add up. Sione uses Open WebUI to ask a model on the Core about the formula.

| Check | Assessment |
| --- | --- |
| Character | A developer investigating a client's formula is plausible. |
| App | Open WebUI can discuss supplied formula text; Grist remains the place to test the result. Local backend selection remains Verify. |
| Scene | Full desktop frame 08 shows the study context, without pretending to display either app. |
| Issue | The input and human checking step are implicit. |
| Recommendation | Supply formula/sample values, ask the configured local model and check any suggestion in Grist. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/08-mobile.jpg>) |

### 09 · Which pictures need descriptions?

`study-chai` · **Revise**

**Current caption:** Chai checks the cheesemaker’s draft pages in WordPress and lists pictures without descriptions. Sione checks the list before editing the pages.

**Agent dialogue (current source):** Here is the list. Please read it before you change a page.

| Check | Assessment |
| --- | --- |
| Character | Sione checks the issue list and edits the site himself, matching his job and agent limits. |
| App | Read-only browser review of accessible draft pages is a reasonable OpenClaw use; WordPress remains the authoring app. |
| Scene | The Core/desk context is consistent, with no depicted automated app session. |
| Issue | The narrator uses the personal agent name. Draft URL/authentication access is unverified setup, not a product failure. |
| Recommendation | Remove the persona, identify the existing secondary product naturally and retain Sione's check/edit boundary. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/09-mobile.jpg>) |

### 10 · Malia asks about the font licence

`study-renewals` · **Verify**

**Current caption:** Malia asks when the font licence renews. Sione looks it up in Wallos by the fireplace. The date sits on the Core, with a reminder before it.

| Check | Assessment |
| --- | --- |
| Character | Sione helping Malia track a font renewal supports their shared business. |
| App | Wallos fits entered subscription dates and configured reminders; no savings or automatic bank import is claimed. |
| Scene | The fireplace is present and matches the named location. |
| Issue | The record and reminder-delivery configuration were not established by the captures. |
| Recommendation | Keep the date lookup and scoped Rocket Money comparison; verify any actual notification route before making stronger delivery claims. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/10-mobile.jpg>) |

### 11 · Two rooms on one dashboard

`living-lights` · **Verify**

**Current caption:** From the sofa, Sione sketches both rooms in draw.io. He uses the plan to arrange the lights on his GlassHome dashboard, with the sunroom lamps together.

| Check | Assessment |
| --- | --- |
| Character | Sione organising a dashboard from a room sketch fits his practical technical interests. |
| App | draw.io supplies a reference diagram; GlassHome arranges controller-backed widgets. A live controller/entity connection remains unverified. |
| Scene | Full desktop frame 11 supports the sofa and adjoining room/lamps context. |
| Issue | Actual light widgets need configured entities; no automatic diagram import or lamp actuation is demonstrated. |
| Recommendation | Keep manual planning and dashboard layout, with a concise live-controller boundary. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/11-mobile.jpg>) |

### 12 · Malia notes when the ferns unfurl

`living-notes` · **Keep**

**Current caption:** Tea beside her, Malia writes down when the ferns unfurled. The notes sync to Joplin Server on the Core, so her other devices find them there.

| Check | Assessment |
| --- | --- |
| Character | Malia recording plant development fits her botanical reference work. |
| App | Joplin clients write notes and sync them to Joplin Server. The existing wording already describes sync to the server. |
| Scene | The sofa and tea context are plausible; an offscreen client device is sufficient. |
| Issue | The Server package is not a note editor, but the caption does not say she types in its admin UI. |
| Recommendation | Keep the sync distinction; retain separate client/account setup as a deployment limit without inventing automatic device enrolment. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/12-mobile.jpg>) |

### 13 · Malia puts summer on the TV

`living-film` · **Keep**

**Current caption:** Last summer’s rowboat videos fill the TV while Malia and Sione share the sofa. Jellyfin plays them from a folder on the Core.

| Check | Assessment |
| --- | --- |
| Character | Sharing their own rowboat videos gives the partners an affectionate leisure moment. |
| App | Jellyfin plays existing files from a Core library; Plex is the existing task comparison. |
| Scene | The living-room TV and sofa are supported by the house and contact sheets. |
| Issue | No included commercial catalogue or demonstrated video playback is promised. |
| Recommendation | Keep the own-media folder and shared-sofa moment. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/13-mobile.jpg>) |

### 14 · Jasmine tea for the next shop

`kitchen-stock` · **Keep**

**Current caption:** At the counter, Malia checks how much jasmine tea is left. She updates the pantry count in Grocy and adds tea to the shopping list.

| Check | Assessment |
| --- | --- |
| Character | Malia checks actual tea stock before making the next shopping list. |
| App | Manual pantry counts and list updates fit Grocy. |
| Scene | The counter and kitchen storage are present. |
| Issue | No sensor, automatic stock detection or savings claim is made. |
| Recommendation | Keep the clear count/update/list sequence. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/14-mobile.jpg>) |

### 15 · Enough flour for coconut buns?

`kitchen-dinner` · **Keep**

**Current caption:** Before he starts baking, Sione opens his coconut bun recipe in BookStack. He compares the flour it calls for with the pantry count in Grocy.

| Check | Assessment |
| --- | --- |
| Character | Sione checking flour before baking is a concrete household purpose. |
| App | BookStack holds the recipe and Grocy holds stock; Sione compares them manually. |
| Scene | The range/kitchen context is present, without requiring modeled flour or finished buns. |
| Issue | No automatic cross-app integration or inferred cultural story is needed. |
| Recommendation | Keep the two distinct app jobs and existing Confluence comparison. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/15-mobile.jpg>) |

### 16 · Malia and Sione plan studio day

`dining-plan` · **Keep**

**Current caption:** The open studio is Saturday, so Malia and Sione plan it on a Vikunja board at the farmhouse table. Vikunja keeps the jobs and their reminders on the Core.

| Check | Assessment |
| --- | --- |
| Character | Both partners planning an open studio fits their existing print business. |
| App | A shared task board and configured reminders fit Vikunja. |
| Scene | The farmhouse table is visible in the dining area. |
| Issue | No new event biography or automatic external calendar integration is asserted. |
| Recommendation | Keep the shared board, Saturday goal and existing task comparison. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/16-mobile.jpg>) |

### 17 · A packing list from order emails

`dining-orders` · **Revise**

**Current caption:** At the farmhouse table, Sione checks which prints to pack. His n8n workflow on the Core adds a line to the packing list for each order email.

| Check | Assessment |
| --- | --- |
| Character | Sione helping check print packing fits cooperation in the established print shop. |
| App | n8n can process connected order emails; its parser, credentials and packing-list output remain Verify. |
| Scene | The farmhouse table supports packing administration; a physical packing list need not be rendered. |
| Issue | Capability metadata overstates data locality; the actual email workflow needs a configured input/output and checked result. |
| Recommendation | Scope hosted workflow storage, identify the connected email input and make Sione cross-check the packing list. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/17-mobile.jpg>) |

### 18 · A fern to fit

`sunroom-line` · **Revise**

**Current caption:** A customer sends the measurements of a narrow frame. Malia traces her pencil fern in Inkscape and sizes the print to fit.

| Check | Assessment |
| --- | --- |
| Character | Malia adapting her own fern illustration to customer measurements strongly fits her work. |
| App | Inkscape can trace/import and size vector artwork; digitised input and durable output need clearer handling. |
| Scene | Full desktop frame 18 shows the easel/workspace. Its abstract picture is not identified as the pencil fern or digital app output. |
| Issue | The drawing import/save path is implicit, and durable Core storage remains Verify. |
| Recommendation | Name the digitised sketch and save/export step; bound the later storage recap without changing the easel scene. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/18-mobile.jpg>) |

### 19 · Malia captions the columbines

`sunroom-shop` · **Keep**

**Current caption:** The columbines on the catalogue page still need captions. Malia types them at the bistro table in WordPress, and the draft waits on the Core until she is happy.

| Check | Assessment |
| --- | --- |
| Character | Malia writing botanical catalogue captions fits running her print shop. |
| App | Editing and retaining draft WordPress content is a sound local CMS task. |
| Scene | Full mobile frame 19 confirms the bistro table; the glass sunroom context is appropriate. |
| Issue | No live shop, public access, automatic publishing or rendered computer is required. |
| Recommendation | Keep the draft-until-happy boundary and existing Wix comparison. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/19-mobile.jpg>) |

### 20 · Which print fits a narrow hall?

`sunroom-reply` · **Revise**

**Current caption:** A customer needs a print for a narrow hall. Marigold drafts a reply using notes Malia connected to Companion Memory. Malia checks it and sends it herself.

| Check | Assessment |
| --- | --- |
| Character | Malia reviews a customer reply before sending it, consistent with her agent's limits. |
| App | Hermes drafts from the subset of notes connected to Companion Memory. That explicit opt-in input boundary is sound. |
| Scene | The sunroom setting supports customer correspondence alongside illustration work. |
| Issue | The body retains a named digital persona. The actual chat-service note is present; retrieval wiring is not proven by the still. |
| Recommendation | Remove the persona while preserving connected-note scope, human checking/sending and the existing disclosure. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/20-mobile.jpg>) |

### 21 · Reference pictures for the next print

`garden-alliums` · **Keep**

**Current caption:** Malia photographs the garden beds for her next print. Over home Wi-Fi, Immich backs up the pictures to the Core. Indexing can take a while.

| Check | Assessment |
| --- | --- |
| Character | Malia taking plant-reference photographs directly serves her next print. |
| App | Immich supports phone backup and indexing; the copy already acknowledges indexing delay. |
| Scene | The garden beds are visible. The public copy names no alliums and need not match a particular crop in simplified geometry. |
| Issue | The public scene is sound; the internal note's new-planting description is stale. |
| Recommendation | Keep generic-bed reference photography and stable ID; update only the stale author note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/21-mobile.jpg>) |

### 22 · From the study to the sunroom

`outro-street` · **Revise**

**Current caption:** One Companion Core in the cottage holds Sione’s draft websites, Malia’s drawings and their shared shopping list.

| Check | Assessment |
| --- | --- |
| Character | The recap brings both partners' work and shared household list together. |
| App | Draft websites and the list fit earlier tasks; persistent storage of the drawings remains unverified. |
| Scene | The cottage/street view closes the tour coherently. |
| Issue | The wording treats drawings as stored on the Core without an established save destination. The separate closing also has a CTA mismatch. |
| Recommendation | Recap Malia's drawing work or retain stored drawings only with a verified saved location. Preserve warm human names and the existing path. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/tuala/22-mobile.jpg>) |

## Closing review

**Current closing:** Your drawings, draft sites and shopping list can run on a Companion Core at home. Browse the Companion Hub store and pick your first apps.

**Revise:** The invitation points viewers toward the Hub store while the actual button says See Companion Core and opens https://ci.computer/core. The drawing-storage wording also needs the scope identified earlier.

**Recommendation:** Invite exploration of Core for illustration work, draft websites and the shared list. Preserve the CTA label/URL, avoid guaranteed drawing persistence without a verified destination, and omit the engine-added signoff.

## Ten derived scene-video scripts

These are current plans cut from the tour. They are not ten newly rendered, independently voiced UnCloud episodes. Their issues generally inherit the source-stop issues. A short intentional excerpt is distinguished from a contradiction.

### 01 · New pages for a cheesemaker

`tuala-scene-01-study-site` · 16.27 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| study-site | A cheesemaker needs new pages by Friday. Sione used to build them in Squarespace. Now WordPress keeps drafts and pictures together on his Core. | WordPress, alternative to Squarespace | — |

**Issue:** The full caption presents local client drafts. WordPress/Squarespace chips, Core CTA and ownership/fiction disclosures fit the task.

**Recommendation:** Keep the excerpt without adding public access, migration or ecommerce claims.

### 02 · Jasmine tea for the next shop

`tuala-scene-02-kitchen-stock` · 16.67 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-stock | At the counter, Malia checks how much jasmine tea is left. She updates the pantry count in Grocy and adds tea to the shopping list. | Grocy, alternative to AnyList | — |

**Issue:** The full caption has a clear human stock check and manual Grocy list update. AnyList comparison and download CTA fit.

**Recommendation:** Keep the concrete household action and existing disclosures.

### 03 · A fern to fit

`tuala-scene-03-sunroom-line` · 15.47 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| sunroom-line | A customer sends the measurements of a narrow frame. Malia traces her pencil fern in Inkscape and sizes the print to fit. | Inkscape, alternative to Adobe Illustrator | — |

**Issue:** The caption inherits the implicit pencil-sketch import and output handoff. Inkscape's tracing/sizing capability and Illustrator comparison fit.

**Recommendation:** Carry the digitised-input and save/export clarification from source, without portraying the easel art as a digital result.

### 04 · Which print fits a narrow hall?

`tuala-scene-04-sunroom-reply` · 17.47 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| sunroom-reply | A customer needs a print for a narrow hall. Marigold drafts a reply using notes Malia connected to Companion Memory. Malia checks it and sends it herself. | Hermes | Messages pass through the chat service you choose. |

**Issue:** The exact part retains the agent persona. Its connected-memory scope and actual per-part chat-service note are present; the source chips show Hermes while the body names Companion Memory.

**Recommendation:** Carry unnamed-agent/Hermes wording from source and retain the existing note, human send step and runtime attribution. No third chip or app change is needed.

### 05 · Why is the total wrong?

`tuala-scene-05-study-model` · 15.87 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| study-model | A client’s price list in Grist doesn’t add up. Sione uses Open WebUI to ask a model on the Core about the formula. | Open WebUI, alternative to ChatGPT | — |

**Issue:** The exact part leaves the formula handoff and human result check implicit. Provider choice remains Verify; no automatic Grist integration is actually stated.

**Recommendation:** Carry supplied formula/sample inputs and Sione's check into the source-derived part. Keep the Open WebUI/ChatGPT chips and Core destination.

### 06 · Which pictures need descriptions?

`tuala-scene-06-study-chai` · 15.07 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| study-chai | Chai checks the cheesemaker’s draft pages in WordPress and lists pictures without descriptions. Sione checks the list before editing the pages. | WordPress, alternative to Medium | — |

**Issue:** The caption names a digital persona. Sione's review before editing is sound. WordPress/Medium chips and runtime attribution already exist.

**Recommendation:** Identify the declared OpenClaw product in the body after removing the persona, preserving human edits and stable cut ID.

### 07 · Malia asks about the font licence

`tuala-scene-07-study-renewals` · 17.47 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| study-renewals | Malia asks when the font licence renews. Sione looks it up in Wallos by the fireplace. The date sits on the Core, with a reminder before it. | Wallos, alternative to Rocket Money | — |

**Issue:** Font-renewal tracking fits Wallos and the existing Rocket Money comparison. The actual reminder channel/configuration is unverified.

**Recommendation:** Keep the date lookup and Core CTA; verify delivery separately before promising a specific notification route or any saving.

### 08 · Two rooms on one dashboard

`tuala-scene-08-living-lights` · 17.07 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-lights | From the sofa, Sione sketches both rooms in draw.io. He uses the plan to arrange the lights on his GlassHome dashboard, with the sunroom lamps together. | draw.io, alternative to Lucidchart | — |

**Issue:** The exact part reasonably uses a diagram as a dashboard-layout reference; live controller-backed entities are unverified. The body already identifies GlassHome despite primary draw.io/Lucidchart chips.

**Recommendation:** Keep the separate manual actions and scope live widgets to a connected controller. Do not add metadata, automatic diagram import or an app demo.

### 09 · Malia notes when the ferns unfurl

`tuala-scene-09-living-notes` · 17.07 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-notes | Tea beside her, Malia writes down when the ferns unfurled. The notes sync to Joplin Server on the Core, so her other devices find them there. | Joplin Server, alternative to Evernote | — |

**Issue:** The caption describes notes syncing to Joplin Server rather than typing in its admin UI. The Evernote comparison stays with note synchronisation.

**Recommendation:** Keep the server/client distinction and existing Core CTA/disclosures; configured clients remain a deployment requirement.

### 10 · Malia puts summer on the TV

`tuala-scene-10-living-film` · 15.87 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-film | Last summer’s rowboat videos fill the TV while Malia and Sione share the sofa. Jellyfin plays them from a folder on the Core. | Jellyfin, alternative to Plex | — |

**Issue:** Their existing rowboat videos, Core folder, TV and shared sofa form a coherent own-media excerpt. Jellyfin/Plex chips and download CTA fit.

**Recommendation:** Keep the personal video moment and current disclosures without implying included streaming content or proved playback.

## Character ads

### Malia · tuala-malia

**Current hook:** Jasmine tea for the next shop

**Current captions:** At the counter, Malia checks how much jasmine tea is left. She updates the pantry count in Grocy and adds tea to the shopping list.

**Keep:** The current manifest selects kitchen-stock. Malia's manual pantry/list action fits the household, Grocy and the visible kitchen; this excerpt contains no agent persona.

**Recommendation:** Keep the complete caption, Grocy/AnyList comparison, disclosures and See Companion Core destination. Ready status is not operational certification.

### Sione · tuala-sione

**Current hook:** New pages for a cheesemaker

**Current captions:** A cheesemaker needs new pages by Friday. Sione used to build them in Squarespace. Now WordPress keeps drafts and pictures together on his Core.

**Keep:** The current manifest selects study-site. Sione's WordPress draft pages fit his profession and the local study context, without claiming public hosting.

**Recommendation:** Keep the caption, WordPress/Squarespace comparison, disclosures and Core CTA. Treat the cut as a derived plan, not a recorded client session.

## Short-film selection

**Revise:** The eight selected parts are ftue-delivery, ftue-plug-in, ftue-hello, study-site, kitchen-stock, sunroom-line, sunroom-reply and outro-street. They cover both partners across five chapters, but inherit the named greeting/reply and unresolved drawing input/storage payoff. The bake estimates 90.581 seconds with estimated durations and voiceSha:null.

**Recommendation:** Keep the eight flags, order and spatial path. Carry persona removal and the drawing handoff/storage scope into source, preserve connected-note and chat-service qualifications, and let the parent refresh timing. No new audiovisual master or operating-app proof is established.

| Selected stop | Current caption |
| --- | --- |
| ftue-delivery | Sione brings the Companion Core in through the front door. In the study, Malia clears a space on the writing desk. |
| ftue-plug-in | Sione plugs in the cable, and Malia presses the button. The Core wakes and opens its own Wi-Fi network. |
| ftue-hello | Sione greets Chai, the agent he named. Chai answers from the Core on the desk. |
| study-site | A cheesemaker needs new pages by Friday. Sione used to build them in Squarespace. Now WordPress keeps drafts and pictures together on his Core. |
| kitchen-stock | At the counter, Malia checks how much jasmine tea is left. She updates the pantry count in Grocy and adds tea to the shopping list. |
| sunroom-line | A customer sends the measurements of a narrow frame. Malia traces her pencil fern in Inkscape and sizes the print to fit. |
| sunroom-reply | A customer needs a print for a narrow hall. Marigold drafts a reply using notes Malia connected to Companion Memory. Malia checks it and sends it herself. |
| outro-street | One Companion Core in the cottage holds Sione’s draft websites, Malia’s drawings and their shared shopping list. |

## Recommended next update

- Make a later copy-only pass for tuala-01 through tuala-07, preserving cast, jobs/archetypes, house/slug, app/service/with metadata, IDs, attribution/approval, spatial values, film flags, controls and CTA.
- Remove agent names and personality fields from profiles, titles, narration, dialogue and author notes while retaining bounded operational jobs, voice/runtime/memory and human checks. Legacy beat IDs remain stable.
- Make model inputs/checks and the digitised-drawing save/export handoff concrete. Keep model selection and drawing persistence under Verify rather than adding integrations or storage services.
- Scope the n8n capability to hosted workflows and its email input/output to configured connections. Preserve Sione's source-order check and avoid an implied storefront integration.
- Keep dashboard layout as a manual design task and qualify live controller/light entities. Verify Wallos reminder delivery and Joplin client configuration separately; do not turn every ordinary action into a tutorial.
- Correct internal QA/garden notes and align the closing with Core. The parent owns regenerated scripts, ads, timing, bakes, Desktop material and audiovisual review.

## Product evidence

- [Open WebUI provider connections](https://docs.openwebui.com/getting-started/quick-start/connect-a-provider/): The selected provider endpoint determines inference location; local and hosted connections can coexist. This supports a configured local-model task but does not establish the household's selected endpoint or automatic access to Grist.

- [n8n Email Trigger (IMAP)](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.emailimap): Receiving email requires a configured mailbox and credentials. The trigger supplies messages to a workflow; it does not create this packing-list parser/output or guarantee that all exchanged data remains on the Core.

- [GlassHome upstream dashboard documentation](https://github.com/glasshome/homeassistant-addon): GlassHome arranges dashboard widgets in front of Home Assistant and connects to its controller. It also offers a demo. This supports manual layout planning, not a preconfigured household controller, light entities or draw.io import.

- [Joplin Server documentation](https://github.com/laurent22/joplin/blob/dev/packages/server/README.md): Joplin clients synchronise with configured server user accounts. This supports the server-sync wording; the Server package is not itself the note-writing client and does not connect every device automatically.

- [Inkscape Beginners' Guide: tracing an image](https://inkscape-manuals.readthedocs.io/en/latest/tracing-an-image.html): A raster image can be imported and traced into editable vector paths. This supports digitising the existing pencil sketch before tracing and sizing; it does not turn the physical easel into a digital input or verify saved output.

- [Kasm publisher: persistent data](https://docs.kasm.com/docs/how-to/data-storage/persistent-data): The publisher explains persistent profiles and volume mappings for durable workspace data. This is storage context, not evidence that Hub runs Kasm Workspaces or follows its session policy. Persistence in the standalone Inkscape package remains unverified.

- [Wallos upstream features](https://github.com/ellite/Wallos): Subscription dates and configurable renewal notifications fit the font-renewal task. This does not establish the household's entered record, enabled delivery channel, automatic bank import or any financial saving.

## Limits

- Read-only production audit. Reviewed the source, all 22 authored beats, companion jobs/limits and capabilities, dialogue, chapters, closing/notes, house/plan, locked poses, relevant catalogue/media and selected sibling packages. Only this phase-two audit JSON is written.
- Viewed both /home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/contact-sheets/tuala-desktop.jpg and tuala-mobile.jpg, plus screenshots/tuala/08-desktop.jpg, 11-desktop.jpg, 18-desktop.jpg and 19-mobile.jpg.
- Capture data records 22 stops and 44 desktop/mobile frames, all shown, recorded overlap 0, no page overflow, no More panels and no demo pins. Bounded cards may scroll; an initial footer crop is not evidence that its text is inaccessible or omitted.
- The stills support room and copy review only. Caption navigation is not real app, model, light, TV, email or memory operation, and Keep does not certify geometry, release readiness or live household setup.
- The plan places the Core on a writing-desk surface supplied by hero configuration. The room spec's missing desk item is therefore not a missing desk. All locked poses resolve without anchor fallback and use tier 0; full path/transition quality was not certified.
- The actual sunroom easel has generic abstract art. No finding requires it to depict the pencil fern, a live screen or a finished print. Offscreen people, phones, drawing scans, ingredients and ordinary input devices are not missing-prop defects.
- The exact ten derived scripts were reviewed for hooks, full text, per-part notes/chips and ends. The Hermes/memory cut's chat-service qualification is present. Secondary products already appear in bodies/tour chips; no unsupported third source chip is required.
- Both current character ads and the selected eight-part film plan were reviewed. The parent reports no matching local MP4/WebM assets after its repository/Desktop name search. No render search, capture run or media generation was repeated.
- Plans and still UI are not independent voiced 18-second UnCloud masters. Baked durations are estimates and voiceSha is null.
- Catalogue QA flags and historical raw captures are distinct from current approved media. Approved examples include welcome/editor or sample-data views; these do not verify the family tasks. Rejected setup/login imagery is not evidence that the app cannot perform them.
- Open WebUI's catalogue supports Hub-wired local inference, while the inspected package also exposes a hosted-provider configuration field. Actual backend selection, model availability and formula results remain Verify; no claim of hosted-model parity is made.
- Email credentials, parsing and packing-list output; GlassHome controller/light entities; Wallos notification delivery; Joplin clients/accounts; and agent access to authenticated draft pages remain untested household configuration.
- Companion Memory imports are opt-in, and the source already restricts the reply to notes Malia connected. The actual import/retrieval wiring and model route were not tested. No blanket nothing-leaves-the-Core or free-service claim is adopted.
- The Inkscape standalone compose has no explicit file volume. Image/Hub handling and durable save/export location remain Verify. Kasm Workspaces persistence documentation is background from the image publisher, not proof that Hub uses Workspaces or destroys this standalone container on every session.
- Several sibling image pins differ from catalogue versions, including GlassHome and the first-party agent/memory packages. Current upstream documentation establishes capabilities, not installed-version or licence certification.
- No profile bios, day outline or detail panels are authored. No extra biography, cultural tradition, household income or current property price was inferred. Historical cost-reference figures were not treated as household facts.
- First-run/outro can name human participants under generic phase headings. Separate client draft work, print orders, household recipes and shared family moments were not forced into one automated workflow.

[Desktop contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/contact-sheets/tuala-desktop.jpg>) · [Mobile contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/contact-sheets/tuala-mobile.jpg>)
