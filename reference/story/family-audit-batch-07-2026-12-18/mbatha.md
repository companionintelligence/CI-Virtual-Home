> Historical audit: recommendations are implemented in the [current mbatha script](../family-copy-update-batch-07-2026-12-18/mbatha.md). Screenshots below are preserved from the pre-update packet; current Desktop files contain fresh captures.

# Mbatha · Vanilla House · critical script review

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Review and recommendations only. Current source copy is quoted below. Apps, scenes, interactions and production scripts have not been rewritten in this audit.

A coherent, affectionate business partnership: Thandi grows and sells plants while backend engineer Sipho builds the shop and helps with records, deliveries and household tasks. The actual library desk, greenhouse plants/console, sectional, TV, breakfast bar and poolside garden support the story. Keep the sound nursery and software tasks. Six targeted findings cover authored agent identities, explicit browser-task inputs, connected-light setup, notification delivery, configured local-model scope and the closing CTA. All 23 stops, ten exact derived cuts, both character ads and the eight-beat film were reviewed. Household deployment questions remain Verify rather than app failures.

## Reference facts and current copy

| Detail | Reference |
| --- | --- |
| Home | Vanilla House |
| Family / source variant | Mbatha · mbatha |
| Estimated construction comparison | $470,000; approximately 267 m² / 2,878 sq ft of modeled indoor rooms. Historical 2024 benchmark, not a current valuation or fixed story fact. [Method](cost-reference.json). |
| Current headline | A plant nursery, a web shop and one Companion Core. |
| Current family introduction | Thandi grows and sells plants from the greenhouse. Sipho, a backend engineer, builds the small web shop that takes the orders. One Companion Core in the Library keeps the shop’s code, its books and the plant journal. |
| Source | [content/families/mbatha.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/mbatha.json) |
| Camera lock | [content/families/mbatha.bake.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/mbatha.bake.json) |
| Tour on published site | [Published scene](https://homes.ci.computer/room-creator?mode=view&house=vanilla&family=mbatha) · may differ from the captured local build. |

Home, cast, roles, existing apps and scene elements are retained for any later copy pass. Headlines and captions are current editorial copy, not immutable facts. Construction estimates must not be used to infer family income or a real location.

## People and established interests

| Person | Age / role | Work | Authored profile or interests |
| --- | --- | --- | --- |
| Thandi | 44 / partner | grows and sells plants | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Sipho | 46 / partner | backend engineer | Interests are established by the actions in the tour, not inferred from the name or surname. |

Agent/device names and personalities in the quoted source are legacy copy to review. Recommendations use the agent, the local model, Companion Core or the software product name. Actual people retain their names.

## What works

- Plant care, wholesale invoices, delivery promises and photographs fit Thandi’s nursery work. Git history, a custom customer-import script, notebook analysis and order automation fit Sipho’s engineering role.
- The couple shares practical work: Thandi asks Sipho to record a promise while her hands are dirty, they split market jobs, and they watch their own greenhouse-building video. No cultural biography or additional family history is needed.
- Both agent jobs are browser errands with explicit human limits. Sipho reads the late-parcel list and decides about email; Thandi checks and submits the courier booking. Preserve these boundaries and the existing website disclosures.
- Gitea hosts the shop code without a claimed CI run or automatic deployment. Twenty’s real API supports a developer-written buyer import; this is not an invented native storefront integration.
- Akaunting’s ordinary invoice task fits a small plant business. Planka, Jotty and Vikunja have distinct purposes: shop changes, a delivery promise and shared market work, rather than a claimed automatic connection among task tools.
- The actual greenhouse contains a console table, jade/aloe plants and pendant lamps. The source’s room anchoring is not evidence of absent props. Poolside lavender, loungers, the breakfast bar and the TV also match the authored locations.

## Findings and recommendations

### mbatha-01 · P1 · members[].companion; ftue-hello; lib-late; green-courier; greeting dialogue; derived cuts 05/09; selected film greeting

Both agents retain personal names and personality arrays. Names reach titles/bodies and a self-naming greeting despite generic UI labels. Their operational browser jobs and human approval limits are already appropriate.

**Recommendation:** Remove companion name and personality fields entirely and use each person’s agent or the real software product name in visible/hidden prose. Remove the self-introduction by personal name. Keep all human/product names, runtime/voice/memory/jobs/limits, attribution, stable IDs and existing website disclosures. Literal ferns in the house planting data are plants, not agent identities.

**Evidence:** [content/families/mbatha.json:28](</home/liam/devel/ci/CI-Virtual-Home/content/families/mbatha.json:28>); [content/families/mbatha.json:31](</home/liam/devel/ci/CI-Virtual-Home/content/families/mbatha.json:31>); [content/families/mbatha.json:50](</home/liam/devel/ci/CI-Virtual-Home/content/families/mbatha.json:50>); [content/families/mbatha.json:53](</home/liam/devel/ci/CI-Virtual-Home/content/families/mbatha.json:53>); [content/families/mbatha.json:254](</home/liam/devel/ci/CI-Virtual-Home/content/families/mbatha.json:254>); [content/families/mbatha.json:261](</home/liam/devel/ci/CI-Virtual-Home/content/families/mbatha.json:261>); [content/families/mbatha.json:356](</home/liam/devel/ci/CI-Virtual-Home/content/families/mbatha.json:356>); [content/families/mbatha.json:516](</home/liam/devel/ci/CI-Virtual-Home/content/families/mbatha.json:516>); [reference/story/family-audit-batch-07-2026-12-18/script-snapshot.json:340](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-07-2026-12-18/script-snapshot.json:340>); [reference/story/family-audit-batch-07-2026-12-18/script-snapshot.json:461](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-07-2026-12-18/script-snapshot.json:461>)

### mbatha-02 · P2 · lib-late and green-courier supplied-input handoffs

The tracking numbers are kept in Baserow and the courier form is filled during packing, but the transfer of selected numbers/booking notes to the agent is implicit. The jobs can be done through the browser; this is not proof of a broken app or an explicit claim of an API integration. Clarifying the input would keep the bounded jobs and approval limits visible in standalone copy.

**Recommendation:** Have Sipho supply the selected tracking numbers from Baserow before the browser checks, and Thandi supply the booking details from her notes before form preparation. Keep Sipho reading the result/deciding on email and Thandi checking the slot/submitting herself. Preserve the two website notes and existing app metadata; do not add automatic cross-app access, another service or agent submission.

**Evidence:** [content/families/mbatha.json:30](</home/liam/devel/ci/CI-Virtual-Home/content/families/mbatha.json:30>); [content/families/mbatha.json:38](</home/liam/devel/ci/CI-Virtual-Home/content/families/mbatha.json:38>); [content/families/mbatha.json:52](</home/liam/devel/ci/CI-Virtual-Home/content/families/mbatha.json:52>); [content/families/mbatha.json:60](</home/liam/devel/ci/CI-Virtual-Home/content/families/mbatha.json:60>); [content/families/mbatha.json:356](</home/liam/devel/ci/CI-Virtual-Home/content/families/mbatha.json:356>); [content/families/mbatha.json:516](</home/liam/devel/ci/CI-Virtual-Home/content/families/mbatha.json:516>); [../CI-Marketplace/apps/ci-openclaw/docker-compose.json:13](</home/liam/devel/ci/CI-Marketplace/apps/ci-openclaw/docker-compose.json:13>); [reference/story/family-audit-batch-07-2026-12-18/script-snapshot.json:340](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-07-2026-12-18/script-snapshot.json:340>); [reference/story/family-audit-batch-07-2026-12-18/script-snapshot.json:461](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-07-2026-12-18/script-snapshot.json:461>)

### mbatha-03 · P2 · green-lamps; Home Assistant author note; derived cut 08

Time-based lighting is supported, but compatible connected lamps, configured entities and the actual schedule are unverified. The two real greenhouse pendants provide scene context; calling them network lights in an author note does not establish their device integration. The Hub package has no default direct USB/Bluetooth/D-Bus access.

**Recommendation:** Keep the customer-opening/closing schedule and existing lights. Scope it to compatible lamps already connected in Home Assistant, using one concise note and an accurate author note. Retain verification of pairing, integration and schedule timezone; do not invent a radio stick, grow-light specification, energy saving or new prop operation.

**Evidence:** [content/families/mbatha.json:473](</home/liam/devel/ci/CI-Virtual-Home/content/families/mbatha.json:473>); [content/families/mbatha.json:485](</home/liam/devel/ci/CI-Virtual-Home/content/families/mbatha.json:485>); [content/families/mbatha.json:844](</home/liam/devel/ci/CI-Virtual-Home/content/families/mbatha.json:844>); [content/houses/vanilla.json:486](</home/liam/devel/ci/CI-Virtual-Home/content/houses/vanilla.json:486>); [content/houses/vanilla.json:494](</home/liam/devel/ci/CI-Virtual-Home/content/houses/vanilla.json:494>); [content/story/catalog-apps.json:1277](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:1277>); [../CI-Marketplace/apps/home-assistant/docker-compose.json:6](</home/liam/devel/ci/CI-Marketplace/apps/home-assistant/docker-compose.json:6>); [../CI-Marketplace/apps/home-assistant/docker-compose.json:28](</home/liam/devel/ci/CI-Marketplace/apps/home-assistant/docker-compose.json:28>); [reference/story/family-audit-batch-07-2026-12-18/script-snapshot.json:431](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-07-2026-12-18/script-snapshot.json:431>)

### mbatha-04 · P2 · kitchen-ping; order-notification setup

An n8n-to-ntfy order alert is supported, but the shop event connection, topic/client subscription, permissions and phone delivery route are unverified. The examined ntfy package leaves its upstream URL empty unless configured. Immediate background delivery on an iPhone cannot be inferred from merely running the server on the Core. The current source does not claim all-local push delivery; its author note correctly distinguishes that.

**Recommendation:** Keep Thandi cooking and receiving an order alert from Sipho’s configured workflow. Briefly scope the configured order trigger and subscribed phone in existing copy/note, with delivery depending on the phone platform and route. Preserve the task’s existing app/service mapping. Do not assign her a phone OS, promise instantaneous/all-local alerts or treat an untested configuration as an app failure.

**Evidence:** [content/families/mbatha.json:720](</home/liam/devel/ci/CI-Virtual-Home/content/families/mbatha.json:720>); [content/families/mbatha.json:735](</home/liam/devel/ci/CI-Virtual-Home/content/families/mbatha.json:735>); [content/families/mbatha.json:843](</home/liam/devel/ci/CI-Virtual-Home/content/families/mbatha.json:843>); [content/story/catalog-apps.json:1375](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:1375>); [../CI-Marketplace/apps/ntfy/docker-compose.json:39](</home/liam/devel/ci/CI-Marketplace/apps/ntfy/docker-compose.json:39>); [../CI-Marketplace/apps/n8n/docker-compose.json:9](</home/liam/devel/ci/CI-Marketplace/apps/n8n/docker-compose.json:9>)

### mbatha-05 · P2 · garden-deck local-model wording and notebook handoff

The Hub supports a local model, but By default, the question stays on the Core can be read as a general product guarantee without establishing the selected endpoint/settings. The examined package accepts both local and OpenAI-compatible provider URLs. No automatic JupyterLab-to-model access is explicitly claimed, and none should be invented to explain the question.

**Recommendation:** Keep Sipho checking stock figures and asking a model configured on the Core. Scope the privacy sentence to that selected local backend rather than an unqualified default. Make the figures/observation he supplies and his check against the notebook concrete within the existing task; do not claim automatic notebook access, a guaranteed stock correction or hosted-model equivalence.

**Evidence:** [content/families/mbatha.json:789](</home/liam/devel/ci/CI-Virtual-Home/content/families/mbatha.json:789>); [content/families/mbatha.json:805](</home/liam/devel/ci/CI-Virtual-Home/content/families/mbatha.json:805>); [content/story/catalog-apps.json:7337](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:7337>); [../CI-Marketplace/apps/open-webui/docker-compose.json:21](</home/liam/devel/ci/CI-Marketplace/apps/open-webui/docker-compose.json:21>); [../CI-Marketplace/apps/open-webui/docker-compose.json:25](</home/liam/devel/ci/CI-Marketplace/apps/open-webui/docker-compose.json:25>); [../CI-Marketplace/apps/open-webui/docker-compose.json:29](</home/liam/devel/ci/CI-Marketplace/apps/open-webui/docker-compose.json:29>); [/home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/frames.json:1698](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/frames.json:1698>); [/home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/22-mobile.jpg](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/22-mobile.jpg>)

### mbatha-06 · P2 · closing.body versus closing.cta

The closing invites browsing the Companion Hub store and selecting apps, while its sole See Companion Core button opens https://ci.computer/core. This is an invitation/destination mismatch even without a price or privacy claim. The separate plant-journal/invoice/code outro is sound.

**Recommendation:** End the closing by inviting exploration of Companion Core for the household’s customer list, invoices and plant notes. Preserve the exact CTA label and URL, the warm outro and engine-managed signoff. Do not add a new button or repeat the signoff in source.

**Evidence:** [content/families/mbatha.json:827](</home/liam/devel/ci/CI-Virtual-Home/content/families/mbatha.json:827>); [content/families/mbatha.json:833](</home/liam/devel/ci/CI-Virtual-Home/content/families/mbatha.json:833>); [content/families/mbatha.json:835](</home/liam/devel/ci/CI-Virtual-Home/content/families/mbatha.json:835>); [content/families/mbatha.json:836](</home/liam/devel/ci/CI-Virtual-Home/content/families/mbatha.json:836>)

## Every stop: fixed scene and app details

The person column uses the authored member when present. For shared legacy beats, it lists only cast members named in the caption, marked “caption”; it does not change tour attribution.

| Stop | Headline | App | Person | Use | Scene description | Active element | Verdict | Recommendation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | Sipho carries the parcel in | Setup / family context | Sipho | Approved setup or family context | First run; wide view of front door | front door; caption navigation only | Keep | Keep the named couple and Library destination. |
| 02 `ftue-unbox` | Thandi lifts the Core out | Setup / family context | Thandi | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the joint action and film flag. |
| 03 `ftue-plug-in` | Thandi switches on the Core | Setup / family context | Sipho | Approved setup or family context | First run; close view of core | core; caption navigation only | Keep | Keep the warm setup and emphasis. |
| 04 `ftue-join` | Join it from a phone | Setup / family context | Thandi (caption) | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep her named action and phone structure. |
| 05 `ftue-pick` | Tools for the nursery | [Gitea](https://hub.ci.computer/store/gitea), [HortusFox](https://hub.ci.computer/store/hortusfox) | Thandi / Sipho (caption) | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep both people’s choices, control rows and exact installation disclosure. |
| 06 `ftue-hello` | Fern says hello | [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Thandi | an agent with its own browser, running in its own sandbox | First run; medium view of core | core; caption navigation only | Revise | Apply mbatha-01; keep Thandi’s warm greeting and actual product name. |
| 07 `lib-repo` | A postcode stalls an order | [Gitea](https://hub.ci.computer/store/gitea) | Sipho | host private Git repositories, pull requests and issues on your Core | Sipho in the library; medium view of core | core; caption navigation only | Keep | Keep the concrete buyer problem and Git history task. |
| 08 `lib-issue` | Which pot fits this plant? | [Planka](https://hub.ci.computer/store/planka) | Thandi | a real-time Kanban board for a team or a family project | Sipho in the library; medium view of room | room; caption navigation only | Keep | Keep both partners’ actions and the Trello task comparison. |
| 09 `lib-late` | Acorn finds the late parcels | [Baserow](https://hub.ci.computer/store/baserow), [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Sipho | build a no-code database for orders, inventory or projects | Sipho in the library; wide view of room | room; caption navigation only | Revise | Apply mbatha-01 and mbatha-02; retain Sipho’s list review/email decision and exact websites note. |
| 10 `lib-crm` | A delivery address for Thandi | [Twenty](https://hub.ci.computer/store/twenty) | Sipho | keep customers, deals and custom fields in a CRM you host yourself | Sipho in the library; close view of room | room; caption navigation only | Verify | Keep the explicit script premise. Retain verification of authorized mapping and a checked delivery address, without inventing a paid API requirement. |
| 11 `green-journal` | Thandi repots the jade plant | [HortusFox](https://hub.ci.computer/store/hortusfox) | Thandi | track your plants, watering and care history across rooms and beds, with photos and a garden journal | Thandi in the greenhouse; medium view of room | room; caption navigation only | Keep | Keep this strong plant-care example and film flag. |
| 12 `green-buyer` | A promise to the garden centre | [Jotty](https://hub.ci.computer/store/jotty) | Sipho | lightweight checklists and notes with Kanban boards and sharing | Thandi in the greenhouse; close view of room | room; caption navigation only | Keep | Keep the warm handoff, aloes and Monday promise. |
| 13 `green-lamps` | The greenhouse lights come on early | [Home Assistant](https://hub.ci.computer/store/home-assistant) | Thandi | control and automate your smart home from one place, locally | Thandi in the greenhouse; wide view of room | room; caption navigation only | Verify | Apply mbatha-03 with a short compatible-connected-device scope. |
| 14 `green-courier` | Fern readies the courier booking | [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Thandi | an agent with its own browser, running in its own sandbox | Thandi in the greenhouse; medium view of room | room; caption navigation only | Revise | Apply mbatha-01 and mbatha-02; keep her slot check/submission and exact websites note. |
| 15 `living-week` | Thandi and Sipho split market jobs | [Vikunja](https://hub.ci.computer/store/vikunja) | Sipho | lists, boards and calendars for tasks, with reminders and recurring jobs | The living room; medium view of modular sectional | modular sectional; caption navigation only | Keep | Keep the practical shared planning and Asana mapping. |
| 16 `living-film` | The greenhouse goes up again | [Jellyfin](https://hub.ci.computer/store/jellyfin) | Thandi | stream your own movies, shows and music to every screen in the house | The living room; wide view of wall tv | wall tv; caption navigation only | Keep | Keep the own-video premise and Plex comparison. |
| 17 `dining-books` | Thandi invoices the garden centre | [Akaunting](https://hub.ci.computer/store/akaunting) | Thandi | invoicing, expenses, customers and profit and loss for a small business | The dining table; medium view of pedestal dining table | pedestal dining table; caption navigation only | Keep | Keep the manual invoice and established customer purpose. |
| 18 `dining-photos` | Sipho picks the lead pictures | [Immich](https://hub.ci.computer/store/immich) | Sipho | back up, search and organise your family photos and videos on your own Core | The dining table; close view of pedestal dining table | pedestal dining table; caption navigation only | Keep | Keep the own-photo library and manual selection without a new webshop integration. |
| 19 `kitchen-meals` | Thursday’s lunch starts with chives | [Grocy](https://hub.ci.computer/store/grocy) | Sipho | track the pantry, shopping lists, recipes, chores and household habits in one place | The kitchen; medium view of breakfast bar | breakfast bar; caption navigation only | Keep | Keep Thursday’s lunch and the recipe-to-list action. |
| 20 `kitchen-ping` | An order arrives while Thandi cooks | [n8n](https://hub.ci.computer/store/n8n), [ntfy](https://hub.ci.computer/store/ntfy) | Thandi | connect your apps with workflows | The kitchen; close view of range | range; caption navigation only | Verify | Apply mbatha-04 with a concise configured-trigger/phone-delivery scope. |
| 21 `garden-beds` | Thandi cuts back the lavender | [Logseq](https://hub.ci.computer/store/logseq) | Thandi | write a private knowledge base and daily journal in plain Markdown files | Out in the garden; medium view of flowers | flowers; caption navigation only | Keep | Keep the human observation for later comparison; no new plant-care advice is needed. |
| 22 `garden-deck` | Why is the stock count off? | [Open WebUI](https://hub.ci.computer/store/open-webui), [JupyterLab](https://hub.ci.computer/store/jupyterlab) | Sipho | ask a model that runs on your Core, from the browser | Out in the garden; medium view of loungers | loungers; caption navigation only | Verify | Apply mbatha-05 while preserving both apps and human analysis. |
| 23 `outro-street` | From the greenhouse to the shop | Setup / family context | Thandi / Sipho (caption) | Approved setup or family context | Your turn; wide view of street | street; caption navigation only | Keep | Keep the joint-business recap and film flag; align the separate CTA invitation. |

## Current script and screenshots at every stop

All screenshots come from the current local build. A “More” before/after pair proves only that the detail panel opens. No home in this batch has a dedicated prop demo. Other screenshots show desktop/mobile caption views, not invented app or furniture interactions.

### 01 · Sipho carries the parcel in

`ftue-delivery` · **Keep**

**Current caption:** A parcel waits on the front step. Sipho carries it to the Library, where Thandi has cleared the desk.

| Check | Assessment |
| --- | --- |
| Character | Sipho carries the parcel and Thandi makes room: cooperative household setup. |
| App | Core setup, without a new app capability claim. |
| Scene | The actual hero desk is in the Library. |
| Issue | No need to treat the absence of a regular adult desk item as absence of the hero desk. |
| Recommendation | Keep the named couple and Library destination. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/01-mobile.jpg>) |

### 02 · Thandi lifts the Core out

`ftue-unbox` · **Keep**

**Current caption:** Thandi lifts the Companion Core onto the desk. Sipho finds a power cable, a quick-start guide and a recovery USB drive.

| Check | Assessment |
| --- | --- |
| Character | Thandi unboxes while Sipho finds the setup items. |
| App | Fits the existing setup sequence. |
| Scene | Core and hero desk/monitor are present. |
| Issue | Missing rendered people or loose packaging is not a contradiction. |
| Recommendation | Keep the joint action and film flag. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/02-mobile.jpg>) |

### 03 · Thandi switches on the Core

`ftue-plug-in` · **Keep**

**Current caption:** Sipho plugs in the Core beside the monitor. Thandi presses the button. The Core opens its own Wi-Fi network.

| Check | Assessment |
| --- | --- |
| Character | Sipho connects power; Thandi presses the button. |
| App | Fits Core wake/network setup. |
| Scene | Close-up matches the actual Core beside the hero monitor. |
| Issue | First-run title and member metadata can describe different participants in one joint action. |
| Recommendation | Keep the warm setup and emphasis. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/03-mobile.jpg>) |

### 04 · Join it from a phone

`ftue-join` · **Keep**

**Current caption:** On her phone, Thandi opens the Wi-Fi settings and joins the Core’s own network. Then she chooses the home network.

| Check | Assessment |
| --- | --- |
| Character | Thandi can perform the phone/network steps for the household. |
| App | The steps match the existing phone-style setup rows. |
| Scene | Core setting and illustrative phone caption fit. |
| Issue | Generic First run is a phase header, not an actor-attribution defect. |
| Recommendation | Keep her named action and phone structure. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/04-mobile.jpg>) |

### 05 · Tools for the nursery

`ftue-pick` · **Keep**

**Current caption:** Thandi chooses OpenClaw in the Companion Hub store. Sipho adds Gitea for the shop’s code and HortusFox for the plants.

| Check | Assessment |
| --- | --- |
| Character | Thandi chooses the browser agent; Sipho selects code and plant tools for their shared business. |
| App | OpenClaw, Gitea and HortusFox fit the stated purposes. |
| Scene | Continues setup at the Library Core. |
| Issue | Nursery means the established plant business, not an invented child’s room. |
| Recommendation | Keep both people’s choices, control rows and exact installation disclosure. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/05-mobile.jpg>) |

### 06 · Fern says hello

`ftue-hello` · **Revise**

**Current caption:** At the library desk, Thandi greets her new agent, Fern. The reply comes from the Core beside her.

**Agent dialogue (current source):** Hello, Thandi. I am Fern. Where shall we begin?

| Check | Assessment |
| --- | --- |
| Character | Thandi greets her new tool at the desk. |
| App | OpenClaw chat is a plausible first step; no browser visit is claimed in this greeting. |
| Scene | Actual Library desk/Core supports the action. |
| Issue | Title/body/dialogue retain a digital personal name. |
| Recommendation | Apply mbatha-01; keep Thandi’s warm greeting and actual product name. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/06-mobile.jpg>) |

### 07 · A postcode stalls an order

`lib-repo` · **Keep**

**Current caption:** The shop rejects a buyer’s postcode. Sipho pushes a fix to Gitea, which keeps the code and its history on the Core.

| Check | Assessment |
| --- | --- |
| Character | Fixing a rejected postal-code input fits Sipho’s backend role and the shop thread. |
| App | Gitea hosts code/history; pushing a fix does not claim live deployment, GitHub sync or a CI runner. |
| Scene | Library/Core is a sensible coding location. |
| Issue | No automatic deployment or AI-written-code claim needs to be inferred. |
| Recommendation | Keep the concrete buyer problem and Git history task. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/07-mobile.jpg>) |

### 08 · Which pot fits this plant?

`lib-issue` · **Keep**

**Current caption:** From the club chair, Thandi adds pot sizes to the shop’s list of changes in Planka. Sipho moves her card to the top of the board.

| Check | Assessment |
| --- | --- |
| Character | Thandi contributes plant/pot knowledge; Sipho prioritizes a shop change. |
| App | Planka cards and ordering fit a shared software-change list. |
| Scene | Actual Library club chairs support the conversation. |
| Issue | A card for pot-size choices is not an automatic plant recommendation or inventory integration. |
| Recommendation | Keep both partners’ actions and the Trello task comparison. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/08-mobile.jpg>) |

### 09 · Acorn finds the late parcels

`lib-late` · **Revise**

**Current caption:** Sipho keeps tracking numbers in Baserow. Acorn checks the numbers against the courier’s tracking pages in its browser. Sipho reads the list and decides who gets an email.

**Agent dialogue (current source):** Here are the late parcels. Please read the list before you write.

| Check | Assessment |
| --- | --- |
| Character | Sipho reviews delivery status and decides on customer email, matching his operational job/limit. |
| App | Baserow stores tracking numbers; OpenClaw can read supplied numbers on courier pages. |
| Scene | Library room setting fits record review; websites need not be rendered. |
| Issue | Personal identity remains, and the selected-number handoff to the browser task is implicit. |
| Recommendation | Apply mbatha-01 and mbatha-02; retain Sipho’s list review/email decision and exact websites note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/09-mobile.jpg>) |

### 10 · A delivery address for Thandi

`lib-crm` · **Verify**

**Current caption:** Sipho’s script adds each new buyer to Twenty on the Core. Before a delivery, Thandi looks up the address in their customer list.

| Check | Assessment |
| --- | --- |
| Character | A custom buyer-import script fits Sipho’s backend skills; Thandi then uses the customer list for delivery. |
| App | Twenty provides record APIs/custom fields and supports this explicit custom integration. |
| Scene | Library/Core setting matches hosted customer records. |
| Issue | Script credentials, source-event route, workspace mapping and address accuracy are unverified; no default shop integration is claimed. |
| Recommendation | Keep the explicit script premise. Retain verification of authorized mapping and a checked delivery address, without inventing a paid API requirement. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/10-mobile.jpg>) |

### 11 · Thandi repots the jade plant

`green-journal` · **Keep**

**Current caption:** Thandi repots a jade plant in the greenhouse. She adds a photo and the date to its care history in HortusFox.

| Check | Assessment |
| --- | --- |
| Character | Repotting and keeping plant history fit Thandi’s growing/selling work. |
| App | HortusFox photos, dates and care history fit the task. |
| Scene | Full frame 11 and house data show actual jade plants, console and greenhouse. |
| Issue | No absent-jade or missing-console contradiction. Repotting can be narrated without an animation. |
| Recommendation | Keep this strong plant-care example and film flag. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/11-mobile.jpg>) |

### 12 · A promise to the garden centre

`green-buyer` · **Keep**

**Current caption:** With soil on her hands, Thandi asks Sipho to note her promise to the garden centre. He adds two trays of aloes to Monday’s delivery checklist in Jotty.

| Check | Assessment |
| --- | --- |
| Character | Thandi asks for help while her hands are dirty; Sipho records the promise. |
| App | Jotty’s checklist fits a two-tray delivery commitment. |
| Scene | Full frame 12 is in the greenhouse, with actual plants/console despite the bookshelf at the edge. |
| Issue | Declared Sipho attribution is coherent because he performs the recording; Thandi can be offscreen. |
| Recommendation | Keep the warm handoff, aloes and Monday promise. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/12-mobile.jpg>) |

### 13 · The greenhouse lights come on early

`green-lamps` · **Verify**

**Current caption:** Thandi schedules the greenhouse lights in Home Assistant on the Core. They come on before customers arrive and switch off at closing.

| Check | Assessment |
| --- | --- |
| Character | Thandi’s opening/closing schedule has a practical nursery purpose. |
| App | Home Assistant supports scheduled actions on configured compatible entities. |
| Scene | Two actual greenhouse pendants provide scene context, not connectivity proof. |
| Issue | Pairing, integration route and schedule remain unverified; these need not be specialist grow lights. |
| Recommendation | Apply mbatha-03 with a short compatible-connected-device scope. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/13-mobile.jpg>) |

### 14 · Fern readies the courier booking

`green-courier` · **Revise**

**Current caption:** At the console table, Thandi wraps aloes for Monday’s wholesale order. Fern fills in the courier’s booking form, and Thandi checks the slot and sends it herself.

**Agent dialogue (current source):** Here is the booking, filled in. Please check the slot first.

| Check | Assessment |
| --- | --- |
| Character | Thandi prepares the wholesale order and retains final booking approval. |
| App | OpenClaw can type supplied booking details into a compatible website; access/input is setup-dependent. |
| Scene | Full frame 14 confirms greenhouse/console context; wrapping can be narrated. |
| Issue | Personal identity remains and the booking-note handoff is implicit. |
| Recommendation | Apply mbatha-01 and mbatha-02; keep her slot check/submission and exact websites note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/14-mobile.jpg>) |

### 15 · Thandi and Sipho split market jobs

`living-week` · **Keep**

**Current caption:** On the sectional, Sipho splits Saturday’s market jobs with Thandi in Vikunja. She takes the crates and labels. He takes the stall table.

| Check | Assessment |
| --- | --- |
| Character | Splitting market jobs makes both partners active contributors. |
| App | Vikunja shared tasks/assignments fit crates, labels and stall-table responsibilities. |
| Scene | Actual modular sectional matches the source. |
| Issue | No cross-app automation with the other checklists is claimed. |
| Recommendation | Keep the practical shared planning and Asana mapping. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/15-mobile.jpg>) |

### 16 · The greenhouse goes up again

`living-film` · **Keep**

**Current caption:** Thandi and Sipho watch their greenhouse take shape in a time-lapse. Jellyfin streams their own video from the Core to the TV.

| Check | Assessment |
| --- | --- |
| Character | Watching their greenhouse take shape is a warm personal moment beyond business work. |
| App | Jellyfin serves their own time-lapse video, a suitable owned-media use. |
| Scene | Actual wall TV and sectional are present. |
| Issue | No commercial catalog or live-construction demonstration is implied. |
| Recommendation | Keep the own-video premise and Plex comparison. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/16-mobile.jpg>) |

### 17 · Thandi invoices the garden centre

`dining-books` · **Keep**

**Current caption:** Thandi used to enter Saturday’s takings in QuickBooks. At the dining table she opens Akaunting on her Core and writes the garden centre’s invoice.

| Check | Assessment |
| --- | --- |
| Character | A wholesale invoice fits the nursery owner and Monday order thread. |
| App | Akaunting documents customer/item invoice creation for small businesses; no accounting advice, bank feed or optional reporting feature is claimed. |
| Scene | Full frame 17 confirms the dining table. |
| Issue | The QuickBooks comparison stays within business records/invoicing; no migration or full-parity claim is made. |
| Recommendation | Keep the manual invoice and established customer purpose. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/17-mobile.jpg>) |

### 18 · Sipho picks the lead pictures

`dining-photos` · **Keep**

**Current caption:** At the dining table, Sipho picks a lead picture for each plant page. Thandi’s plant photos back up to Immich, so the originals stay in a library at home.

| Check | Assessment |
| --- | --- |
| Character | Sipho choosing plant-page images fits his shop-building work and Thandi’s supplied photographs. |
| App | Immich photo backup/library browsing fits; the human selects the lead image. |
| Scene | Actual dining table supports the task. |
| Issue | Backup settings and uploads are assumed, not demonstrated. No automatic publishing or image identification is promised. |
| Recommendation | Keep the own-photo library and manual selection without a new webshop integration. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/18-mobile.jpg>) |

### 19 · Thursday’s lunch starts with chives

`kitchen-meals` · **Keep**

**Current caption:** Chives from the greenhouse sit on the breakfast bar. Sipho picks a soup recipe in Grocy for Thursday’s lunch and adds potatoes to the shared list.

| Check | Assessment |
| --- | --- |
| Character | Cooking from greenhouse chives gives Sipho an ordinary household role. |
| App | Grocy recipes and a shared shopping list fit selecting soup and adding potatoes. |
| Scene | Actual herb pots and breakfast bar support the narrated ingredient/location. |
| Issue | No missing-island issue: the stable kitchen-island anchor resolves to the actual breakfast bar named in the copy. |
| Recommendation | Keep Thursday’s lunch and the recipe-to-list action. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/19-mobile.jpg>) |

### 20 · An order arrives while Thandi cooks

`kitchen-ping` · **Verify**

**Current caption:** A pot simmers on the range. Thandi’s phone buzzes. Sipho’s n8n workflow sends new order alerts through ntfy on the Core.

| Check | Assessment |
| --- | --- |
| Character | Thandi receiving a shop alert while cooking is a plausible small-business moment. |
| App | n8n and ntfy support a configured event-to-topic workflow with a subscribed client. |
| Scene | Actual range/pot fits cooking; a phone buzz need not be a prop demo. |
| Issue | Shop trigger, topic/client access and actual phone delivery are unverified; the text does not promise all-local alerts. |
| Recommendation | Apply mbatha-04 with a concise configured-trigger/phone-delivery scope. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/20-mobile.jpg>) |

### 21 · Thandi cuts back the lavender

`garden-beds` · **Keep**

**Current caption:** Thandi prunes the lavender beside the pool. In her Logseq journal she records how far she cut it back so she can check next autumn.

| Check | Assessment |
| --- | --- |
| Character | Recording pruning depth fits Thandi’s existing plant work and interest. |
| App | Logseq is suitable for freeform dated notes, distinct from structured HortusFox care history. |
| Scene | House data and full mobile frame 21 confirm lavender beside the pool. |
| Issue | No horticultural prescription, automated measurement or Core-stored Logseq graph is claimed. |
| Recommendation | Keep the human observation for later comparison; no new plant-care advice is needed. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/21-mobile.jpg>) |

### 22 · Why is the stock count off?

`garden-deck` · **Verify**

**Current caption:** On a lounger, Sipho checks stock figures in JupyterLab. He asks a local model through Open WebUI. By default, the question stays on the Core.

| Check | Assessment |
| --- | --- |
| Character | Stock analysis and a model question fit Sipho’s engineering/business support role. |
| App | JupyterLab handles the figures; Open WebUI can use a configured local model, but provider choice matters. |
| Scene | Full mobile frame 22 confirms actual poolside loungers. |
| Issue | The default-local sentence needs setup scope; supplied figures/checking should be clear without inventing notebook access. |
| Recommendation | Apply mbatha-05 while preserving both apps and human analysis. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/22-mobile.jpg>) |

### 23 · From the greenhouse to the shop

`outro-street` · **Keep**

**Current caption:** The Companion Core in the library holds Thandi’s plant journal and invoices alongside Sipho’s shop code.

| Check | Assessment |
| --- | --- |
| Character | Plant notes/invoices and shop code recap both partners’ work. |
| App | Repeats established hosted records without adding an integration. |
| Scene | Aerial home/street overview fits the closing. |
| Issue | No room-beat doer rule applies. The separate closing invitation has mbatha-06. |
| Recommendation | Keep the joint-business recap and film flag; align the separate CTA invitation. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/mbatha/23-mobile.jpg>) |

## Closing review

**Current closing:** Your customer list, invoices and plant notes can live on a Companion Core at home. Browse the Companion Hub store and pick your first apps.

**Revise:** The customer-list/invoice/plant-note benefit fits, but the Hub-store invitation does not match the existing Core hardware button.

**Recommendation:** Apply mbatha-06 to the invitation while preserving the CTA label/URL and the separate journal/invoice/code recap. Leave the engine signoff out of authored closing text.

## Ten derived scene-video scripts

These are current plans cut from the tour. They are not ten newly rendered, independently voiced UnCloud episodes. Their issues generally inherit the source-stop issues. A short intentional excerpt is distinguished from a contradiction.

### 01 · A postcode stalls an order

`mbatha-scene-01-lib-repo` · 15.47 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| lib-repo | The shop rejects a buyer’s postcode. Sipho pushes a fix to Gitea, which keeps the code and its history on the Core. | Gitea, alternative to GitHub | — |

**Issue:** The postal-code fix and Git history fit a backend engineer; no deployment or CI run is claimed.

**Recommendation:** Keep the Gitea/GitHub task comparison and concrete buyer problem.

### 02 · Thandi repots the jade plant

`mbatha-scene-02-green-journal` · 15.07 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| green-journal | Thandi repots a jade plant in the greenhouse. She adds a photo and the date to its care history in HortusFox. | HortusFox | — |

**Issue:** Repotting/photo/date entry fits Thandi, HortusFox and actual greenhouse plants.

**Recommendation:** Keep this plant-care scene and existing hook/chip.

### 03 · Thandi invoices the garden centre

`mbatha-scene-03-dining-books` · 16.27 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| dining-books | Thandi used to enter Saturday’s takings in QuickBooks. At the dining table she opens Akaunting on her Core and writes the garden centre’s invoice. | Akaunting, alternative to QuickBooks | — |

**Issue:** The wholesale invoice is a supported Akaunting small-business task at the actual dining table.

**Recommendation:** Keep the manual invoice and QuickBooks mapping without a migration or paid-feature claim.

### 04 · Which pot fits this plant?

`mbatha-scene-04-lib-issue` · 17.07 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| lib-issue | From the club chair, Thandi adds pot sizes to the shop’s list of changes in Planka. Sipho moves her card to the top of the board. | Planka, alternative to Trello | — |

**Issue:** Thandi’s pot-size input and Sipho’s card priority fit Planka and the Library chair setting.

**Recommendation:** Keep their complementary actions and Trello comparison.

### 05 · Acorn finds the late parcels

`mbatha-scene-05-lib-late` · 17.87 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| lib-late | Sipho keeps tracking numbers in Baserow. Acorn checks the numbers against the courier’s tracking pages in its browser. Sipho reads the list and decides who gets an email. | Baserow, alternative to Airtable | OpenClaw reaches websites over your home internet. |

**Issue:** The hook/part retains the agent identity and leaves the number handoff implicit. The exact part DOES carry the websites note.

**Recommendation:** Apply mbatha-01 and mbatha-02 while retaining human review/email choice and the existing disclosure.

### 06 · A delivery address for Thandi

`mbatha-scene-06-lib-crm` · 15.87 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| lib-crm | Sipho’s script adds each new buyer to Twenty on the Core. Before a delivery, Thandi looks up the address in their customer list. | Twenty, alternative to Salesforce | — |

**Issue:** Twenty supports Sipho’s explicit custom script, but event/authentication/mapping and a correct imported address are unverified.

**Recommendation:** Keep the custom-script premise and Thandi’s lookup; retain setup verification without inventing default integration or a paid API barrier.

### 07 · A promise to the garden centre

`mbatha-scene-07-green-buyer` · 17.87 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| green-buyer | With soil on her hands, Thandi asks Sipho to note her promise to the garden centre. He adds two trays of aloes to Monday’s delivery checklist in Jotty. | Jotty, alternative to Todoist | — |

**Issue:** Recording the aloe-delivery promise while Thandi’s hands are dirty is a credible couple/team moment using Jotty.

**Recommendation:** Keep the supplied promise, two trays and Monday checklist.

### 08 · The greenhouse lights come on early

`mbatha-scene-08-green-lamps` · 15.47 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| green-lamps | Thandi schedules the greenhouse lights in Home Assistant on the Core. They come on before customers arrive and switch off at closing. | Home Assistant, alternative to Google Home | — |

**Issue:** The scheduled-light feature is supported; real compatibility/entity/schedule setup is not shown by pendant models.

**Recommendation:** Apply mbatha-03 with a brief connected-device scope while keeping opening/closing motivation.

### 09 · Fern readies the courier booking

`mbatha-scene-09-green-courier` · 17.47 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| green-courier | At the console table, Thandi wraps aloes for Monday’s wholesale order. Fern fills in the courier’s booking form, and Thandi checks the slot and sends it herself. | OpenClaw WebCLI | OpenClaw reaches websites over your home internet. |

**Issue:** The hook/body still name the agent and omit explicit supplied booking notes. Human slot checking/submission and the actual websites note are sound.

**Recommendation:** Apply mbatha-01 and mbatha-02; preserve the form-preparation boundary and disclosure.

### 10 · Thandi and Sipho split market jobs

`mbatha-scene-10-living-week` · 15.87 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-week | On the sectional, Sipho splits Saturday’s market jobs with Thandi in Vikunja. She takes the crates and labels. He takes the stall table. | Vikunja, alternative to Asana | — |

**Issue:** The partners’ market responsibilities suit Vikunja and the actual sectional.

**Recommendation:** Keep both participants and the existing task/service comparison.

## Character ads

### Thandi · mbatha-thandi

**Current hook:** Thandi repots the jade plant

**Current captions:** Thandi repots a jade plant in the greenhouse. She adds a photo and the date to its care history in HortusFox.

**Keep:** The single green-journal excerpt fits the nursery owner, actual jade/greenhouse setting and HortusFox care-history feature. No agent identity or unsupported automation appears.

**Recommendation:** Keep the repotting/photo/date story, hook, chip, disclosures and See Companion Core CTA. Ready is planning metadata, not proof of a voiced/rendered master.

### Sipho · mbatha-sipho

**Current hook:** A postcode stalls an order

**Current captions:** The shop rejects a buyer’s postcode. Sipho pushes a fix to Gitea, which keeps the code and its history on the Core.

**Keep:** The single lib-repo excerpt fits Sipho’s backend role and real shop-code motivation. Git history on the Core is supported without claiming automatic live deployment.

**Recommendation:** Keep the buyer problem, Gitea/GitHub mapping, disclosures and existing Core CTA; no CI, Mirror or new integration claim is needed.

## Short-film selection

**Revise:** The eight selected beats are ftue-delivery, ftue-unbox, ftue-plug-in, ftue-hello, lib-repo, green-journal, dining-books and outro-street. They give a coherent setup/code/plant/invoice arc, with the greeting still retaining an agent identity. The bake/snapshot estimate is 96.858 seconds with voiceSha null; it is not verified final narration or an independent short master.

**Recommendation:** Keep selection, order and film flags. Apply mbatha-01 to the greeting and mbatha-06 to the closing; retain warm joint setup, the actual greenhouse/invoice tasks and existing disclosures. Parent can refresh speech/captions after authorized copy edits without changing scene paths.

| Selected stop | Current caption |
| --- | --- |
| ftue-delivery | A parcel waits on the front step. Sipho carries it to the Library, where Thandi has cleared the desk. |
| ftue-unbox | Thandi lifts the Companion Core onto the desk. Sipho finds a power cable, a quick-start guide and a recovery USB drive. |
| ftue-plug-in | Sipho plugs in the Core beside the monitor. Thandi presses the button. The Core opens its own Wi-Fi network. |
| ftue-hello | At the library desk, Thandi greets her new agent, Fern. The reply comes from the Core beside her. |
| lib-repo | The shop rejects a buyer’s postcode. Sipho pushes a fix to Gitea, which keeps the code and its history on the Core. |
| green-journal | Thandi repots a jade plant in the greenhouse. She adds a photo and the date to its care history in HortusFox. |
| dining-books | Thandi used to enter Saturday’s takings in QuickBooks. At the dining table she opens Akaunting on her Core and writes the garden centre’s invoice. |
| outro-street | The Companion Core in the library holds Thandi’s plant journal and invoices alongside Sipho’s shop code. |

## Recommended next update

- Apply mbatha-01 to both companion objects, three affected stops and the greeting dialogue. Preserve operational jobs/limits and all stable IDs, people and actual product names.
- Clarify the selected tracking-number and booking-note inputs under mbatha-02 while retaining Sipho’s review/email decision and Thandi’s final booking approval.
- Scope scheduled lights to compatible connected entities under mbatha-03 and order alerts to a configured trigger/subscribed phone route under mbatha-04. Keep deployment questions as Verify.
- Scope the model question to the selected local backend and supplied/checkable notebook figures under mbatha-05. Do not introduce a new notebook integration.
- Align the closing invitation with the unchanged Core hardware CTA under mbatha-06. Preserve named first-run and outro warmth.
- Keep the explicit Twenty custom-script premise. Its actual shop connection, permissions, field mapping and address accuracy remain Verify; no new API feature, paid requirement or default storefront integration needs to be invented.
- Parent can propagate final source text/notes into all ten derived plans, both ads and film timing. Mbatha has no detail panels or More states to regenerate. Do not turn script plans or successful UI captures into app/media certification.

## Product evidence

- [OpenClaw: managed browser](https://docs.openclaw.ai/tools/browser): The agent can use a dedicated browser to read pages, click and type. This supports tracking-page checks and form preparation, not automatic permission to read another app’s records. Selected inputs, site authentication and human submission still need the stated handoff/setup.

- [Twenty: APIs](https://docs.twenty.com/developers/extend/api): REST/GraphQL record operations and custom fields support Sipho’s import script; API access is documented for self-hosted plans. Credentials, object permissions and workspace field mapping remain required. This is a supported custom integration, not proof a particular buyer/address was imported.

- [Home Assistant: automation triggers](https://www.home-assistant.io/docs/automation/trigger/): Configured time/event triggers can run actions on connected entities. Scheduled greenhouse lighting is supported, while compatible fixtures, entity setup and the intended local schedule remain unverified. Modelled pendants do not establish connectivity.

- [ntfy: server configuration and iOS delivery](https://docs.ntfy.sh/config/#ios-instant-notifications): Self-hosted notifications require a reachable server and subscribed client. Instant background iOS delivery uses an upstream poll-request relay; without it, delivery can be delayed. This qualifies phone delivery, not the claim that the ntfy server itself runs on the Core. No phone OS is established.

- [Akaunting: creating an invoice](https://akaunting.com/hc/docs/invoices-and-estimates/creating-an-invoice/): Customer/item details, quantities, prices and saving an invoice are standard documented tasks. This supports Thandi’s invoice example. It does not establish her company data, tax settings, a paid add-on, automated QuickBooks migration or full feature equivalence.

- [Open WebUI: provider connections](https://docs.openwebui.com/getting-started/quick-start/connect-a-provider/starting-with-openai-compatible/): Open WebUI connects to local servers as well as cloud providers. The selected endpoint determines where a question goes. Hub local-model wiring supports the scenario, but a self-hosted interface or package environment alone does not prove the household’s selected provider or every enabled tool is local.

## Limits

- Read-only production audit: only this Batch07 audit JSON was written. Mbatha source, bake, house/plan, catalog, packages, manifests, shared code, Desktop files and captures were not edited. Adler phase-one source/resolutions were already saved, validated and frozen; parent owns any final refinements and exports.
- Reviewed all 23 captions, every capability, two cast/companion records and their jobs/limits/runtime/voice/memory, eight chapters, three authored say lines, five author notes, closing, ten exact derived cuts, both current ads and the selected eight-beat film. The source has no separate profile-bio/day-outline or detail object: there are no before/after/steps/fact fields to audit for Mbatha.
- Inspected both /home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/contact-sheets/mbatha-desktop.jpg and mbatha-mobile.jpg. Full frames inspected under the same Batch07 screenshots/mbatha folder: 11-desktop.jpg, 12-desktop.jpg, 14-desktop.jpg, 17-desktop.jpg, 21-mobile.jpg and 22-mobile.jpg.
- The capture index and coverage record contain 23 stops, 46 main desktop/mobile frames, zero expanded frames, no More panels, no demo pins, zero horizontal overflow and zero target overlap. There are no Mbatha More before/after images. Other Batch07 families’ rendered before/after and hidden steps/fact claims are outside this assignment; their expansion success is not inferred as Mbatha content.
- Bounded cards may scroll and initial footer cropping is not automatically an inaccessible-text defect. Caption navigation/More expansion changes UI text, not props or real applications. Still poses and capture metrics do not certify every camera transition, accessibility, geometry, app operation or a release. Rendered fictional people and phones are not required.
- The house/plan adds a hero desk/monitor in the Library even though the regular room items have no adult desk role; the source correctly uses the Core/office anchors rather than transplanting the upstairs kids desk. Actual greenhouse console, jade/aloe plants, herb pots and two pendants support the nursery tasks. The author’s no-role-furniture phrase concerns anchoring, not a literally empty greenhouse.
- Full greenhouse frames confirm that green-buyer and green-courier remain in the greenhouse despite a bookshelf filling one crop edge. The console is visible and described in the house; it is not a missing packing-table finding. Plant handling, soil, wrapping and digital forms may be narrated without animated props.
- The actual sectional, wall TV, pedestal dining table, breakfast bar, pot/range, poolside lavender and loungers agree with the other scene references. A greenhouse-building time-lapse can be their own saved video; no current construction or new physical greenhouse is implied. Logseq pruning notes and HortusFox plant/photo history are sensible distinct uses.
- Six focused primary sources cover browser tasks, CRM records/API permissions, scheduled entities, phone delivery, invoicing and model routing. Other fit judgments rely on actual catalog/media/package evidence. Not every service was independently researched or tested; no installed app, courier website, phone, model, company, invoice, graph, camera or equipment was configured or operated.
- Twenty’s API supports record imports and address/custom fields; its documentation does not make this a paid-only capability. Sipho’s explicitly named custom script remains a plausible backend-engineer task. The shop’s location is unspecified and is not asserted to be on the Core. Event routing, credentials, workspace mapping and a current correct address remain Verify, not proof of a failed integration.
- The ntfy server runs on the Core in the examined package, but its upstream URL is optional/empty by default. Instant iOS delivery needs a relay poll request; that is not a claim all message contents are uploaded to the relay or that Thandi uses an iPhone. Subscription, notification permissions and actual background delivery remain Verify. The source already avoids promising all-local alerts.
- Home Assistant includes a Matter service but no default direct USB/Bluetooth/D-Bus access in the examined package. Ordinary pendant models do not establish network control. Open WebUI accepts local or cloud-compatible endpoints; the selected local model and question route remain Verify. No prediction speed, accuracy or automatic inventory correction is certified.
- The OpenClaw jobs are browser errands rather than autonomous shop administration. Its isolated browser/site access and model route are setup questions; persistent app files in separate containers do not by themselves provide customer-data access. Preserve both existing website notes and human limits. No unrestricted Baserow read access, automatic email or unapproved courier submission is asserted.
- Akaunting invoice creation is supported for a small business; no accounting/tax advice, complete QuickBooks parity or paid add-on is claimed. Immich is a suitable supplied-photo archive for choosing website pictures, with actual backup/upload settings untested. The Logseq sentence does not claim its browser graph automatically lives on the Core; the hosted plant journal elsewhere in the story is HortusFox.
- The exact snapshot includes hooks, complete part text, notes, chips and end panels. Cuts 05 and 09 actually carry the OpenClaw website note; no omission was inferred from an older export. Each is a one-part derived script, with estimated durations 15.07–17.87 seconds, not an independently voiced 18-second master.
- Current ads are only mbatha-thandi (green-journal) and mbatha-sipho (lib-repo); ready is manifest planning metadata. existing-media.json is empty and parent reports no matching local MP4/WebM from repository/Desktop name searches. No media discovery or new render was run in this audit.
- App media includes general Home Assistant welcome, HortusFox dashboard and Immich welcome QA images, not these nursery tasks. Most other relevant entries provide logos without accepted task screenshots. None establishes live plant records, buyer imports, invoices, notifications or a functioning shop.
- The room-led examples can span Thursday lunch, Saturday market jobs, Monday delivery and seasonal garden observations. They need not describe one continuous day. Names, plant choices and the nursery business do not establish a nationality, ancestry, religion, wealth or unmentioned family history.
- cost-reference.json is a historical modelled construction comparison using the recorded household-space method, not a current property price, household income or narrative fact. No new savings figure or unrelated service comparison is recommended. Hub app $0 UI does not certify hardware, optional delivery routes or every compared paid feature as free.
- Keep means a sound editorial premise, Verify a specific untested household setup, and Revise a copy issue. Successful captures and Keep rows are independent of real-app, deployment, geometry, voice/video and release certification.

[Desktop contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/contact-sheets/mbatha-desktop.jpg>) · [Mobile contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/contact-sheets/mbatha-mobile.jpg>)
