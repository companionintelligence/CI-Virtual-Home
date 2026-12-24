> Historical audit: see the [Batch 06 copy update](../family-copy-update-batch-06-2026-12-18/jankowski.md). Images below preserve the pre-update state; the current Desktop Batch 06 folder contains revised copy.

# Jankowski · New Eco House · critical script review

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Review and recommendations only. Current source copy is quoted below. Apps, scenes, interactions and production scripts have not been rewritten in this audit.

Reviewed all 23 authored stops, both adult profiles and complete agent jobs/limits, capabilities, dialogue, eight author notes and closing; all ten exact derived scene plans, two character ads and the eight-beat film selection. Agnieszka's bookkeeping/HR work and Tomasz's IoT consulting motivate the business tools, with shared chores, food and music providing ordinary loving household life. Both contact sheets and selected full frames support the locations. Main copy work removes digital personas, aligns the browser agent's job with approval limits, scopes local-model and ebook-storage claims, distinguishes camera zones from recording filters, clarifies configured report collection and billing ownership, and fixes the closing destination. Untested household setup is not treated as product failure.

## Reference facts and current copy

| Detail | Reference |
| --- | --- |
| Home | New Eco House |
| Family / source variant | Jankowski · jankowski |
| Estimated construction comparison | $480,000; approximately 274 m² / 2,947 sq ft of modeled indoor rooms. Historical 2024 benchmark, not a current valuation or fixed story fact. [Method](cost-reference.json). |
| Current headline | A bookkeeper, a device consultant and one Companion Core by the sea. |
| Current family introduction | Agnieszka runs a bookkeeping and HR service from the writing desk upstairs. Tomasz, an IoT consultant, works at the octagonal table in the sunroom. One Companion Core on a shelf there serves both businesses. |
| Source | [content/families/jankowski.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/jankowski.json) |
| Camera lock | [content/families/jankowski.bake.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/jankowski.bake.json) |
| Tour on published site | [Published scene](https://homes.ci.computer/room-creator?mode=view&house=neweco&family=jankowski) · may differ from the captured local build. |

Home, cast, roles, existing apps and scene elements are retained for any later copy pass. Headlines and captions are current editorial copy, not immutable facts. Construction estimates must not be used to infer family income or a real location.

## People and established interests

| Person | Age / role | Work | Authored profile or interests |
| --- | --- | --- | --- |
| Agnieszka | 42 / partner | runs a bookkeeping and HR service | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Tomasz | 44 / partner | IoT consultant | Interests are established by the actions in the tour, not inferred from the name or surname. |

Agent/device names and personalities in the quoted source are legacy copy to review. Recommendations use the agent, the local model, Companion Core or the software product name. Actual people retain their names.

## What works

- The role fit is strong: Agnieszka handles client files, engagement letters, service invoices and an HR handbook; Tomasz versions sensor settings, examines readings and prepares installation handovers.
- The boatyard's visit and signed letter precede its CRM update and first invoice. Friday's device reports are a separate configured workflow. Independent after-lunch and household examples need not describe one continuously chronological day.
- The shelf/Core is on the main living level, while the only writing desk is one floor above. The payroll body's upstairs/downstairs relationship is correct; the garage is the lower level.
- Forgejo branch/history use is appropriate and does not promise GitHub synchronization, automatic client deployment or a bundled Actions runner. Nextcloud receives a manually saved payroll report rather than an asserted automatic Google Drive migration.
- Docuseal signing occurs during an in-person visit over home Wi-Fi, so no unsupported away-from-home access is needed. The story makes no legal-enforceability claim or promise of paid verification features.
- Monetr can support a proprietor allocating a budget for upcoming work expenses without becoming a full accounting suite or moving real bank funds. HomeHub's chore and expiry examples are distinct supported household uses.
- Tomasz supplies handover notes and reads/sends the draft himself. The exact scene-07 part retains its chat-service disclosure. JupyterLab is already named in the Open WebUI body and declared as a secondary app; a third source chip is not required.
- The actual octagonal sunroom table, sectional, kitchen counters, dining-room table, upstairs desk, deck bench and driveway match the locations. A portable browser, visiting client, small sensor or offscreen camera need not be modeled in every shot.

## Findings and recommendations

### jankowski-01 · P1 · Both companion records; ftue-hello; table-gadget; desk-deal; hidden notes; inherited scene-03/07 and Agnieszka ad

Two agents retain personal names and personality arrays. Their identities recur in public bodies, a title, self-naming dialogue and an author note. Generic rendered agent badges do not remove this source copy.

**Recommendation:** Remove companion name/personality fields and replace every digital personal-name reference with an operational agent reference. Retain OpenClaw and Hermes as product names, human names, runtime/voice/memory and stable IDs, including table-gadget. Keep supplied installation notes, human checking/sending and bounded operational work; do not introduce new personas.

**Evidence:** [content/families/jankowski.json:28](</home/liam/devel/ci/CI-Virtual-Home/content/families/jankowski.json:28>); [content/families/jankowski.json:31](</home/liam/devel/ci/CI-Virtual-Home/content/families/jankowski.json:31>); [content/families/jankowski.json:50](</home/liam/devel/ci/CI-Virtual-Home/content/families/jankowski.json:50>); [content/families/jankowski.json:53](</home/liam/devel/ci/CI-Virtual-Home/content/families/jankowski.json:53>); [content/families/jankowski.json:253](</home/liam/devel/ci/CI-Virtual-Home/content/families/jankowski.json:253>); [content/families/jankowski.json:258](</home/liam/devel/ci/CI-Virtual-Home/content/families/jankowski.json:258>); [content/families/jankowski.json:410](</home/liam/devel/ci/CI-Virtual-Home/content/families/jankowski.json:410>); [content/families/jankowski.json:668](</home/liam/devel/ci/CI-Virtual-Home/content/families/jankowski.json:668>); [content/families/jankowski.json:890](</home/liam/devel/ci/CI-Virtual-Home/content/families/jankowski.json:890>); [reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:2009](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:2009>); [content/story/ads.json:3736](</home/liam/devel/ci/CI-Virtual-Home/content/story/ads.json:3736>)

### jankowski-02 · P2 · Agnieszka companion.job/limits; desk-deal; scene-03 and Agnieszka ad excerpt

The job says the agent moves named deals, while the limits say it prepares entries only and Agnieszka checks every field. The full body includes a check before advancing, but the job omits that boundary. Opening Twenty in an agent browser also requires an authenticated reachable app session; packaging a browser does not establish that session.

**Recommendation:** Make the operational job prepare a proposed stage change for the named deal, with Agnieszka checking and approving before saving/advancing. Keep app access and the agent's session under Verify without promising built-in Twenty wiring. Scene-03 and the ad currently stop after opening the record, not after a write; that truncation is not evidence of unapproved mutation. If revised excerpts include a change, keep its human check within the selected text.

**Evidence:** [content/families/jankowski.json:30](</home/liam/devel/ci/CI-Virtual-Home/content/families/jankowski.json:30>); [content/families/jankowski.json:38](</home/liam/devel/ci/CI-Virtual-Home/content/families/jankowski.json:38>); [content/families/jankowski.json:668](</home/liam/devel/ci/CI-Virtual-Home/content/families/jankowski.json:668>); [content/families/jankowski.json:677](</home/liam/devel/ci/CI-Virtual-Home/content/families/jankowski.json:677>); [/home/liam/devel/ci/CI-Marketplace/apps/ci-openclaw/config.json:15](</home/liam/devel/ci/CI-Marketplace/apps/ci-openclaw/config.json:15>); [/home/liam/devel/ci/CI-Marketplace/apps/twenty/config.json:16](</home/liam/devel/ci/CI-Marketplace/apps/twenty/config.json:16>); [reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:2009](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:2009>); [content/story/ads.json:3736](</home/liam/devel/ci/CI-Virtual-Home/content/story/ads.json:3736>)

### jankowski-03 · P2 · table-notebook capability/body/author note; table-gadget local-model claim; scene-06/07

The notebook body says the question stays on the Core by default, and the handover body asserts local inference. Hub/package support makes a local route plausible, but the selected model/provider for this household is unverified and external providers are also supported. Moving from notebook analysis to a question does not establish automatic notebook access by Open WebUI.

**Recommendation:** Tie the client-question and handover claims to the selected configured local model, retaining the existing chat-transport disclosure for Hermes. Naturally identify Tomasz supplying the relevant readings/summary or installation notes and checking the answer. Avoid a blanket default privacy promise or an invented JupyterLab integration. Use concise notes rather than a server tutorial; provider selection and actual data routes remain Verify.

**Evidence:** [content/families/jankowski.json:355](</home/liam/devel/ci/CI-Virtual-Home/content/families/jankowski.json:355>); [content/families/jankowski.json:373](</home/liam/devel/ci/CI-Virtual-Home/content/families/jankowski.json:373>); [content/families/jankowski.json:410](</home/liam/devel/ci/CI-Virtual-Home/content/families/jankowski.json:410>); [content/families/jankowski.json:415](</home/liam/devel/ci/CI-Virtual-Home/content/families/jankowski.json:415>); [content/families/jankowski.json:892](</home/liam/devel/ci/CI-Virtual-Home/content/families/jankowski.json:892>); [/home/liam/devel/ci/CI-Marketplace/apps/open-webui/config.json:16](</home/liam/devel/ci/CI-Marketplace/apps/open-webui/config.json:16>); [/home/liam/devel/ci/CI-Marketplace/apps/open-webui/docker-compose.json:25](</home/liam/devel/ci/CI-Marketplace/apps/open-webui/docker-compose.json:25>); [/home/liam/devel/ci/CI-Marketplace/apps/ci-hermes/config.json:15](</home/liam/devel/ci/CI-Marketplace/apps/ci-hermes/config.json:15>); [reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:2109](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:2109>); [reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:2139](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:2139>)

### jankowski-04 · P2 · living-read capability/body; scene-05

The story positively locates the library, place and margin notes on the Core. The Koodo package enables a persistent server data source, but upstream distinguishes this from default browser storage and requires the reader to select the Docker source. That household selection and note/progress sync were not verified.

**Recommendation:** Keep Agnieszka's biography reading and saved place/notes, with a short qualification that on-Core storage uses the configured Docker data source. Scope the capability similarly. Leave source selection, uploaded files and progress persistence under Verify; do not claim Koodo cannot store them, require an unproved paid plan or imply a Kindle-book import.

**Evidence:** [content/families/jankowski.json:274](</home/liam/devel/ci/CI-Virtual-Home/content/families/jankowski.json:274>); [content/families/jankowski.json:293](</home/liam/devel/ci/CI-Virtual-Home/content/families/jankowski.json:293>); [/home/liam/devel/ci/CI-Marketplace/apps/koodo-reader/config.json:16](</home/liam/devel/ci/CI-Marketplace/apps/koodo-reader/config.json:16>); [/home/liam/devel/ci/CI-Marketplace/apps/koodo-reader/docker-compose.json:12](</home/liam/devel/ci/CI-Marketplace/apps/koodo-reader/docker-compose.json:12>); [/home/liam/devel/ci/CI-Marketplace/apps/koodo-reader/docker-compose.json:36](</home/liam/devel/ci/CI-Marketplace/apps/koodo-reader/docker-compose.json:36>); [/home/liam/devel/ci/CI-Marketplace/apps/koodo-reader/docker-compose.json:40](</home/liam/devel/ci/CI-Marketplace/apps/koodo-reader/docker-compose.json:40>); [reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:2079](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:2079>)

### jankowski-05 · P2 · garden-zone; author note; scene-04; film

Passing cars motivate drawing a driveway zone, but a zone alone does not suppress all recordings. Required-zone review filtering is distinct from raw recording retention and from a privacy mask. The current text does not explicitly promise that all lane footage stops, so this is an incomplete task explanation and unverified configuration, not a demonstrated false result. The existing note correctly identifies a separately owned IP camera.

**Recommendation:** If the purpose is fewer irrelevant review events, say Tomasz requires the driveway zone for those events, with a short note that camera stream, review rules and recording/retention settings are configured separately. Preserve the independently owned camera and on-Core recording destination; do not promise a privacy crop, prevention or deletion of every passing-car recording. Keep actual behavior under Verify.

**Evidence:** [content/families/jankowski.json:851](</home/liam/devel/ci/CI-Virtual-Home/content/families/jankowski.json:851>); [content/families/jankowski.json:889](</home/liam/devel/ci/CI-Virtual-Home/content/families/jankowski.json:889>); [/home/liam/devel/ci/CI-Marketplace/apps/frigate/config.json:17](</home/liam/devel/ci/CI-Marketplace/apps/frigate/config.json:17>); [/home/liam/devel/ci/CI-Marketplace/apps/frigate/docker-compose.json:9](</home/liam/devel/ci/CI-Marketplace/apps/frigate/docker-compose.json:9>); [reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:2049](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:2049>); [/home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/frames.json:1698](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/frames.json:1698>)

### jankowski-06 · P2 · desk-flow and its author note

Tomasz is said to have set up a Friday workflow, which is a sensible consulting task. Activepieces nevertheless needs specified accessible report inputs, configured actions and a schedule; its installation does not supply a universal client-device report collector. The author note already avoids promising a Nextcloud step.

**Recommendation:** Keep the existing configured-workflow premise and Agnieszka's billing payoff. Briefly identify approved/supplied report inputs or add a short note about the configured source connection and Friday schedule. Do not invent a named connector, direct access to all client devices or a Nextcloud integration. Actual credentials, sources and successful runs remain Verify.

**Evidence:** [content/families/jankowski.json:710](</home/liam/devel/ci/CI-Virtual-Home/content/families/jankowski.json:710>); [content/families/jankowski.json:893](</home/liam/devel/ci/CI-Virtual-Home/content/families/jankowski.json:893>); [/home/liam/devel/ci/CI-Marketplace/apps/activepieces/config.json:44](</home/liam/devel/ci/CI-Marketplace/apps/activepieces/config.json:44>); [/home/liam/devel/ci/CI-Marketplace/apps/activepieces/docker-compose.json:86](</home/liam/devel/ci/CI-Marketplace/apps/activepieces/docker-compose.json:86>)

### jankowski-07 · P3 · desk-invoice billing ownership

The boatyard's first service invoice fits the signed-engagement story, but 'beside her other clients’ invoices and expenses' can mean either her firm's bills to customers or accounting records belonging to multiple client businesses. The source does not establish which organization owns this ledger. This is wording ambiguity, not proof that records are mixed or Akaunting lacks multi-company support.

**Recommendation:** Make the existing service-billing purpose explicit: Agnieszka creates the invoice to the boatyard in the relevant business's books alongside its other service invoices and expenses. Avoid implying all clients' own financial records share one ledger or that extra company/paid modules are configured. Preserve Akaunting and the existing QuickBooks mapping.

**Evidence:** [content/families/jankowski.json:11](</home/liam/devel/ci/CI-Virtual-Home/content/families/jankowski.json:11>); [content/families/jankowski.json:24](</home/liam/devel/ci/CI-Virtual-Home/content/families/jankowski.json:24>); [content/families/jankowski.json:551](</home/liam/devel/ci/CI-Virtual-Home/content/families/jankowski.json:551>); [content/families/jankowski.json:748](</home/liam/devel/ci/CI-Virtual-Home/content/families/jankowski.json:748>); [/home/liam/devel/ci/CI-Marketplace/apps/akaunting/config.json:13](</home/liam/devel/ci/CI-Marketplace/apps/akaunting/config.json:13>); [/home/liam/devel/ci/CI-Marketplace/apps/akaunting/docker-compose.json:54](</home/liam/devel/ci/CI-Marketplace/apps/akaunting/docker-compose.json:54>)

### jankowski-08 · P2 · closing.body versus closing.cta

The closing invites viewers to browse the Companion Hub store and pick apps, but the actual button says See Companion Core and opens the Core hardware page.

**Recommendation:** Align the invitation with seeing how a Companion Core could support the established client-file/device-setting work. Preserve the exact CTA label and destination, add no unsupported saving or privacy promise, and leave the signoff to the engine.

**Evidence:** [content/families/jankowski.json:880](</home/liam/devel/ci/CI-Virtual-Home/content/families/jankowski.json:880>); [content/families/jankowski.json:882](</home/liam/devel/ci/CI-Virtual-Home/content/families/jankowski.json:882>); [content/families/jankowski.json:883](</home/liam/devel/ci/CI-Virtual-Home/content/families/jankowski.json:883>)

## Every stop: fixed scene and app details

| Stop | Headline | App | Person | Use | Scene description | Active element | Verdict | Recommendation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | Tomasz carries the Core in | Setup / family context | Tomasz | Approved setup or family context | First run; wide view of front door | front door; caption navigation only | Keep | Keep the human participation and sunroom-shelf destination. |
| 02 `ftue-unbox` | Agnieszka lifts out the Core | Setup / family context | Agnieszka | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the setup contents, names and existing interaction structure. |
| 03 `ftue-plug-in` | One press wakes the Core | Setup / family context | Tomasz | Approved setup or family context | First run; close view of core | core; caption navigation only | Keep | Retain the concise shared action and emphasis controls. |
| 04 `ftue-join` | The phone finds the Core | Setup / family context | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the warm setup, phone header/rows and order. |
| 05 `ftue-pick` | Agnieszka chooses OpenClaw | [Nextcloud](https://hub.ci.computer/store/nextcloud), [Forgejo](https://hub.ci.computer/store/forgejo) | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the choices, collective participation and sacred disclosure. |
| 06 `ftue-hello` | Truffle says hello | [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Agnieszka | an agent with its own browser, running in its own sandbox on your Core | First run; medium view of core | core; caption navigation only | Revise | Use an unnamed operational greeting while retaining Agnieszka, OpenClaw, runtime and stable IDs. |
| 07 `living-read` | Agnieszka picks up where she stopped | [Koodo Reader](https://hub.ci.computer/store/koodo-reader) | Agnieszka | read ebooks in your browser, with notes and highlights; your library lives on your Core | The sunroom lounge; medium view of l sectional | l sectional; caption navigation only | Verify | Keep the reading payoff and qualify the Core storage route in short copy/notes; do not imply Kindle catalogue access. |
| 08 `table-repo` | A branch for the sensor settings | [Forgejo](https://hub.ci.computer/store/forgejo) | Tomasz | host your own Git repositories, issues and pull requests on your Core | Tomasz at his table; close view of octagonal table | octagonal table; caption navigation only | Keep | Keep the manual save/history example and existing comparison in the tour, scene-01, Tomasz ad and film. |
| 09 `table-notebook` | Where are the missing readings? | [Open WebUI](https://hub.ci.computer/store/open-webui), [JupyterLab](https://hub.ci.computer/store/jupyterlab) | Tomasz | a chat interface wired to the local model on your Core | Tomasz at his table; medium view of octagonal table | octagonal table; caption navigation only | Revise | Have Tomasz supply a selected readings summary to the configured local model and check the answer. Keep both declared apps and exact source chip contract. |
| 10 `table-gadget` | A handover for the client | [Hermes](https://hub.ci.computer/store/ci-hermes) | Tomasz | an agent that talks to you through the messaging platform you pick | Tomasz at his table; medium view of octagonal table | octagonal table; caption navigation only | Revise | Use an unnamed drafting agent, scope the selected local backend concisely and retain the supplied notes, human read/send action and disclosure. |
| 11 `kitchen-deck-oil` | Tomasz takes the deck job | [HomeHub](https://hub.ci.computer/store/homehub) | Agnieszka | a shared household hub for notes, shopping, chores and expenses | The kitchen; close view of counter run | counter run; caption navigation only | Keep | Keep the shared chore example and current app/Cozi mapping. |
| 12 `kitchen-mackerel` | The oldest mackerel goes first | [HomeHub](https://hub.ci.computer/store/homehub) | Agnieszka | a shared household hub with a recipe book, a shopping list and an expiry tracker | The kitchen; medium view of fridge | fridge; caption navigation only | Keep | Keep the manual date/oldest-first purpose; use American spelling if later polishing the copy, without adding household facts. |
| 13 `kitchen-sensors` | Is the sunroom warmer? | [Home Assistant](https://hub.ci.computer/store/home-assistant) | Tomasz | control and automate your smart home from one place, locally | The kitchen; medium view of counter run | counter run; caption navigation only | Verify | Keep the comparison and app-level account boundary; a concise compatible/configured-sensor note can carry the remaining setup scope. No radio stick, savings figure or new demo. |
| 14 `dining-sign` | A client signs at the table | [Docuseal](https://hub.ci.computer/store/docuseal) | Agnieszka | fill and sign PDF forms on any device, from your own Core | The dining room; medium view of pedestal dining table | pedestal dining table; caption navigation only | Keep | Keep the in-person signing example, Wednesday chronology and current spelling/mapping; do not add legal or paid-feature claims. |
| 15 `dining-budget` | Money set aside for the van | [monetr](https://hub.ci.computer/store/monetr) | Tomasz | budget around recurring expenses by setting money aside for upcoming bills and goals | The dining room; close view of pedestal dining table | pedestal dining table; caption navigation only | Keep | Keep the budget-allocation example and existing YNAB mapping. Actual account/funding setup remains outside this review. |
| 16 `desk-payroll` | Agnieszka files the payroll report | [Nextcloud](https://hub.ci.computer/store/nextcloud) | Agnieszka | your files, calendar and contacts on your own Core, synced to your devices | Agnieszka at her desk; close view of writing desk | writing desk; caption navigation only | Keep | Keep the concise file-save example. Review the appended CRM excerpt separately in scene-03 and the Agnieszka ad. |
| 17 `desk-deal` | The boatyard signs on | [Twenty](https://hub.ci.computer/store/twenty) | Agnieszka | keep customers, deals and custom fields in a CRM you host yourself | Agnieszka at her desk; medium view of writing desk | writing desk; caption navigation only | Revise | Remove the persona and describe a proposed stage update checked/approved before saving. Preserve Twenty, IDs, controls and browser-only scope, with actual access under Verify. |
| 18 `desk-flow` | Friday’s reports are ready for billing | [Activepieces](https://hub.ci.computer/store/activepieces) | Tomasz | connect your apps with visual automations | Agnieszka at her desk; medium view of writing desk | writing desk; caption navigation only | Verify | Keep the configured-flow premise and billing payoff; identify the approved report input or add a short source/schedule note without naming a new connector. |
| 19 `desk-invoice` | The boatyard gets its first invoice | [Akaunting](https://hub.ci.computer/store/akaunting) | Agnieszka | invoicing, expenses, customers and profit and loss for a small business | Agnieszka at her desk; close view of writing desk | writing desk; caption navigation only | Revise | Clarify the relevant business's service invoice to the boatyard and its own invoice/expense records; retain the existing app and comparison. |
| 20 `desk-handbook` | A staff handbook by month’s end | [LibreOffice](https://hub.ci.computer/store/libreoffice) | Agnieszka | the LibreOffice suite in your browser | Agnieszka at her desk; wide view of room | room; caption navigation only | Keep | Keep the generic suite/drafting action and existing comparison; do not turn it into legal compliance advice or another office suite. |
| 21 `garden-music` | An album on the deck | [Navidrome](https://hub.ci.computer/store/navidrome) | Tomasz | stream your own music collection to any device | Deck and drive; medium view of bench | bench; caption navigation only | Keep | Keep the home-library listening premise. If polishing, call it an album in their library without adding a music import or remote-access claim. |
| 22 `garden-zone` | Tomasz marks the driveway boundary | [Frigate](https://hub.ci.computer/store/frigate) | Tomasz | a local video recorder with object detection for your IP cameras | Deck and drive; wide view of driveway | driveway; caption navigation only | Verify | Scope the required driveway zone to review events and keep camera/retention setup in concise notes, without promising removal of all lane footage. |
| 23 `outro-street` | Two businesses, one shelf | Setup / family context | Family / not attributed | Approved setup or family context | Your turn; wide view of street | street; caption navigation only | Keep | Keep the recap, exterior endpoint and human context; fix only the closing invitation under jankowski-08. |

## Current script and screenshots at every stop

All screenshots come from the current local build. A “More” before/after pair proves only that the detail panel opens. No home in this batch has a dedicated prop demo. Other screenshots show desktop/mobile caption views, not invented app or furniture interactions.

### 01 · Tomasz carries the Core in

`ftue-delivery` · **Keep**

**Current caption:** Up the broad timber steps, a parcel waits at the double doors. Tomasz carries the Companion Core to the sunroom shelf Agnieszka has cleared.

| Check | Assessment |
| --- | --- |
| Character | Tomasz carries the parcel while Agnieszka clears its place, a warm shared setup action. |
| App | Introduces hardware arrival without an app-operation claim. |
| Scene | Frame 01 is the entry approach; the house has the broad steps and double-door entrance. The parcel and people are narrated offscreen. |
| Issue | No substantive contradiction; the still need not reenact the delivery. |
| Recommendation | Keep the human participation and sunroom-shelf destination. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/01-mobile.jpg>) |

### 02 · Agnieszka lifts out the Core

`ftue-unbox` · **Keep**

**Current caption:** Inside: the Companion Core, a power cable, a quick-start guide and a recovery USB drive. Agnieszka sets the Core on its shelf, in sight of the door.

| Check | Assessment |
| --- | --- |
| Character | Agnieszka places the shared device on the shelf they prepared. |
| App | The packaging inventory does not imply installed applications are configured. |
| Scene | Frame 02 shows the Core on the actual shelf in the Sunroom Lounge; the plan identifies shelf support. |
| Issue | No material copy problem. Offscreen packaging and hands are normal narration. |
| Recommendation | Keep the setup contents, names and existing interaction structure. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/02-mobile.jpg>) |

### 03 · One press wakes the Core

`ftue-plug-in` · **Keep**

**Current caption:** Tomasz plugs in the cable and Agnieszka presses the button. The Core wakes and opens its own Wi-Fi network.

| Check | Assessment |
| --- | --- |
| Character | Tomasz handles the cable and Agnieszka presses the button; both partners contribute. |
| App | Describes initial network setup, not proof of model or app readiness. |
| Scene | Frame 03 closely frames the shelf/Core; a still is not a button/network demonstration. |
| Issue | The named joint action fits the setup phase and does not need attribution changes. |
| Recommendation | Retain the concise shared action and emphasis controls. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/03-mobile.jpg>) |

### 04 · The phone finds the Core

`ftue-join` · **Keep**

**Current caption:** Agnieszka opens the Wi-Fi settings on her phone and joins the Core’s own network. Then she chooses the home network.

| Check | Assessment |
| --- | --- |
| Character | Agnieszka performs the ordinary phone step. |
| App | The body and phone rows agree about joining the Core network and selecting the home network. |
| Scene | Frame 04 shows the Core; phone rows are illustrative caption UI rather than live settings. |
| Issue | A generic First run phase header validly accompanies named human participants. |
| Recommendation | Keep the warm setup, phone header/rows and order. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/04-mobile.jpg>) |

### 05 · Agnieszka chooses OpenClaw

`ftue-pick` · **Keep**

**Current caption:** Agnieszka picks OpenClaw in the Companion Hub store. The couple add Nextcloud for client files and Forgejo for Tomasz’s code.

| Check | Assessment |
| --- | --- |
| Character | Agnieszka chooses the agent software and the couple chooses file/code tools matching their work. |
| App | OpenClaw, Nextcloud and Forgejo fit later examples; installation-internet disclosure is present. |
| Scene | Frame 05 remains at the shelf/Core with a caption store list, not a live installation. |
| Issue | Selection does not establish downstream browser sessions, accounts or permissions, but no such result is claimed here. |
| Recommendation | Keep the choices, collective participation and sacred disclosure. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/05-mobile.jpg>) |

### 06 · Truffle says hello

`ftue-hello` · **Revise**

**Current caption:** Agnieszka greets the agent she named Truffle. Truffle answers from the Core on its shelf.

**Agent dialogue (current source):** Good morning, Agnieszka. Truffle here. Which client first?

| Check | Assessment |
| --- | --- |
| Character | Agnieszka trying a client-work greeting fits her organizing role. |
| App | OpenClaw supports a local app interface/browser, with configured model and session access untested. |
| Scene | Frame 06 shows the Core on the sunroom shelf and the legacy identity in the caption despite a neutral agent badge. |
| Issue | The title/body and spoken introduction name and personalize the agent. |
| Recommendation | Use an unnamed operational greeting while retaining Agnieszka, OpenClaw, runtime and stable IDs. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/06-mobile.jpg>) |

### 07 · Agnieszka picks up where she stopped

`living-read` · **Verify**

**Current caption:** After lunch, Agnieszka stretches along the sectional with a thick biography from the family’s ebook library. Koodo Reader keeps her place and her margin notes on the Core.

| Check | Assessment |
| --- | --- |
| Character | Agnieszka taking a biography break is a plausible personal interest already authored, separate from her work. |
| App | Koodo supports reading and annotations; on-Core reading data requires its selected configured data source. |
| Scene | Frame 07 shows the sectional in the sunroom. The digital biography and portable browser are offscreen, not a required physical book prop. |
| Issue | The storage claim is stronger than evidence of the household's reader/sync settings. |
| Recommendation | Keep the reading payoff and qualify the Core storage route in short copy/notes; do not imply Kindle catalogue access. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/07-mobile.jpg>) |

### 08 · A branch for the sensor settings

`table-repo` · **Keep**

**Current caption:** At the octagonal table, Tomasz saves a client’s sensor settings in a separate Forgejo branch. He can review earlier versions on the Core.

| Check | Assessment |
| --- | --- |
| Character | Versioning a client's sensor configuration fits Tomasz's IoT consulting role. |
| App | Forgejo branches and history suit saved configuration files; no remote deployment, hosted GitHub sync or CI runner is claimed. |
| Scene | 08-desktop.jpg clearly shows the actual octagonal low table beside the sectional, with a separate dining table beyond. The text does not misname it as a desk. |
| Issue | No substantive contradiction; portable computer use at this table is plausible. |
| Recommendation | Keep the manual save/history example and existing comparison in the tour, scene-01, Tomasz ad and film. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/08-mobile.jpg>) |

### 09 · Where are the missing readings?

`table-notebook` · **Revise**

**Current caption:** In JupyterLab, Tomasz sorts a client’s sensor readings. He asks about the gaps through Open WebUI. By default, the question stays on the Core.

| Check | Assessment |
| --- | --- |
| Character | Sorting readings and asking about missing intervals fits Tomasz's technical work. |
| App | JupyterLab supplies notebook analysis and Open WebUI queries the selected model; neither establishes automatic access to the other's data. |
| Scene | Frame 09 shows the same octagonal table. The app/data work is narrated offscreen, not visibly executed. |
| Issue | The default local-question guarantee depends on provider settings, and the supplied question/context can be clearer. |
| Recommendation | Have Tomasz supply a selected readings summary to the configured local model and check the answer. Keep both declared apps and exact source chip contract. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/09-mobile.jpg>) |

### 10 · A handover for the client

`table-gadget` · **Revise**

**Current caption:** Tomasz sends Gadget his installation notes. Gadget drafts a handover using the Core’s local model. Tomasz reads it and sends it to the client himself.

**Agent dialogue (current source):** Here is the handover note. Please read it before you send it.

| Check | Assessment |
| --- | --- |
| Character | Tomasz supplies installation notes, reviews a handover and sends it himself, matching his job and approval limit. |
| App | Hermes can draft from supplied text; local inference requires the selected backend, while the chat channel remains separate. |
| Scene | Frame 10 is the sunroom table context, with no demonstrated chat or model run. |
| Issue | The legacy persona and unqualified local-model assertion remain. The transport note is already present. |
| Recommendation | Use an unnamed drafting agent, scope the selected local backend concisely and retain the supplied notes, human read/send action and disclosure. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/10-mobile.jpg>) |

### 11 · Tomasz takes the deck job

`kitchen-deck-oil` · **Keep**

**Current caption:** The deck needs oil before the weather turns. At the kitchen counter, Agnieszka assigns the job to Tomasz on their shared HomeHub board.

| Check | Assessment |
| --- | --- |
| Character | The partners coordinate a household chore alongside their businesses; assigning the existing task is not an invented cultural role. |
| App | HomeHub's shared chore tracking fits this manual assignment. |
| Scene | Frame 11 shows the real kitchen counter; the timber deck is separately present in the site and later full frame. |
| Issue | No automation or task-completion result is claimed. |
| Recommendation | Keep the shared chore example and current app/Cozi mapping. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/11-mobile.jpg>) |

### 12 · The oldest mackerel goes first

`kitchen-mackerel` · **Keep**

**Current caption:** A neighbour’s boat lands more mackerel than the street can eat. Agnieszka dates the spare bags in HomeHub’s expiry tracker on the Core, so the oldest gets cooked first.

| Check | Assessment |
| --- | --- |
| Character | The neighbor's catch and household food dates are established fictional family life, not inferred biography. |
| App | HomeHub includes an expiry tracker; manually recording dated bags fits it without sensors or safety certification. |
| Scene | Frame 12 shows the kitchen/fridge and breakfast-bar context. The bags and fish are narrated offscreen. |
| Issue | No new app, automatic freshness detection or storage-integration claim. |
| Recommendation | Keep the manual date/oldest-first purpose; use American spelling if later polishing the copy, without adding household facts. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/12-mobile.jpg>) |

### 13 · Is the sunroom warmer?

`kitchen-sensors` · **Verify**

**Current caption:** One Wi-Fi sensor sits in the kitchen and another in the sunroom. Tomasz compares readings in Home Assistant, which needs no cloud account of its own.

| Check | Assessment |
| --- | --- |
| Character | Comparing two room temperatures is a natural home task for an IoT consultant. |
| App | Home Assistant can show compatible configured sensor entities. 'No cloud account of its own' is already scoped to the app rather than every sensor vendor. |
| Scene | 13-desktop.jpg shows the kitchen counter/fridge. No identifiable temperature sensors or live values are shown; small/offscreen hardware is not a prop contradiction. |
| Issue | Sensor compatibility, configured entities and their actual local/cloud route remain unverified, not proven broken. |
| Recommendation | Keep the comparison and app-level account boundary; a concise compatible/configured-sensor note can carry the remaining setup scope. No radio stick, savings figure or new demo. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/13-mobile.jpg>) |

### 14 · A client signs at the table

`dining-sign` · **Keep**

**Current caption:** The boatyard’s owner comes by on Wednesday morning. She signs the engagement letter on her phone, over the home Wi-Fi, with Docuseal on the Core. Agnieszka pours the tea.

| Check | Assessment |
| --- | --- |
| Character | Agnieszka hosts the boatyard owner and handles a service engagement, fitting her business and the warm tea detail. |
| App | Basic mobile form signing fits self-hosted Docuseal. The visit/home-network wording avoids an unconfigured remote signer premise. |
| Scene | 14-desktop.jpg shows the actual dining-room table and chairs. The visitor and phone are narrated offscreen. |
| Issue | No legal-enforceability, paid identity-check or automated-reminder promise. Actual form/network access remains untested. |
| Recommendation | Keep the in-person signing example, Wednesday chronology and current spelling/mapping; do not add legal or paid-feature claims. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/14-mobile.jpg>) |

### 15 · Money set aside for the van

`dining-budget` · **Keep**

**Current caption:** The work van needs a service the same week as the firm’s software renewals. Tomasz uses monetr on the Core to set aside money for both.

| Check | Assessment |
| --- | --- |
| Character | Tomasz planning for a work-van service and software costs is plausible proprietor budgeting. |
| App | Monetr's allocations/goals suit setting money aside in a budget. That ordinary phrase does not itself assert a bank transfer or business accounting suite. |
| Scene | Frame 15 shows the actual breakfast-nook table. The van need not be visible in a budget discussion. |
| Issue | No return, saving amount, bank integration or investment advice is claimed. |
| Recommendation | Keep the budget-allocation example and existing YNAB mapping. Actual account/funding setup remains outside this review. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/15-mobile.jpg>) |

### 16 · Agnieszka files the payroll report

`desk-payroll` · **Keep**

**Current caption:** Agnieszka used Google Drive for payroll. Upstairs, she saves this month’s report in Nextcloud on the Core downstairs.

| Check | Assessment |
| --- | --- |
| Character | Saving a payroll report fits Agnieszka's bookkeeping/HR service. |
| App | Manual saving to Nextcloud is supported; past Google Drive use does not imply a live cross-service integration or full-account migration. |
| Scene | 16-desktop.jpg shows the only writing desk in Bedroom 2 on l3. The Core is one floor below in the sunroom on l2, so the relative location wording is correct. |
| Issue | No substantive copy contradiction or claim that all client access is automatically configured. |
| Recommendation | Keep the concise file-save example. Review the appended CRM excerpt separately in scene-03 and the Agnieszka ad. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/16-mobile.jpg>) |

### 17 · The boatyard signs on

`desk-deal` · **Revise**

**Current caption:** The boatyard has signed its letter. Truffle opens the deal in Twenty on the Core. Agnieszka checks the new stage before the deal moves forward.

**Agent dialogue (current source):** The stage is ready. Please check it before it moves on.

| Check | Assessment |
| --- | --- |
| Character | Updating the boatyard's stage after its signed letter gives Agnieszka a coherent business payoff. |
| App | Twenty supports CRM stages; OpenClaw browser access needs its authenticated reachable app session. The full body contains a human check. |
| Scene | Frame 17 remains at Agnieszka's real upstairs desk; there is no live CRM or browser-operation demo. |
| Issue | The source retains the agent identity and its profile job is less bounded than the approval limit. |
| Recommendation | Remove the persona and describe a proposed stage update checked/approved before saving. Preserve Twenty, IDs, controls and browser-only scope, with actual access under Verify. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/17-mobile.jpg>) |

### 18 · Friday’s reports are ready for billing

`desk-flow` · **Verify**

**Current caption:** Tomasz set up Activepieces on the Core to gather clients’ device reports each Friday. Agnieszka has them to hand when she prepares invoices.

| Check | Assessment |
| --- | --- |
| Character | Tomasz setting up report collection and Agnieszka using results for billing is compatible with their stated technical/administrative roles. |
| App | Activepieces supports scheduled configured flows, but the report source/actions are household setup rather than a universal included collector. |
| Scene | Frame 18 shows the upstairs writing desk. Tomasz may use it for this separate task; the family story does not make it exclusive to Agnieszka. |
| Issue | The source connection and actual Friday run are not established by app installation or the still. |
| Recommendation | Keep the configured-flow premise and billing payoff; identify the approved report input or add a short source/schedule note without naming a new connector. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/18-mobile.jpg>) |

### 19 · The boatyard gets its first invoice

`desk-invoice` · **Revise**

**Current caption:** This week the boatyard’s first invoice goes out. Agnieszka raises it in Akaunting on the Core, beside her other clients’ invoices and expenses.

| Check | Assessment |
| --- | --- |
| Character | Issuing a service invoice after engagement fits Agnieszka's work. |
| App | Akaunting's small-business invoice/expense tools fit. The story need not promise every QuickBooks or paid-extension feature. |
| Scene | Frame 19 shows the actual writing desk, consistent with the filing/billing sequence. |
| Issue | The possessive wording makes ownership of the surrounding invoices/expenses ambiguous, not demonstrably mixed. |
| Recommendation | Clarify the relevant business's service invoice to the boatyard and its own invoice/expense records; retain the existing app and comparison. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/19-mobile.jpg>) |

### 20 · A staff handbook by month’s end

`desk-handbook` · **Keep**

**Current caption:** A new client needs a staff handbook. Agnieszka opens LibreOffice in her browser and starts drafting it at her desk.

| Check | Assessment |
| --- | --- |
| Character | Drafting a staff handbook fits the explicitly established HR service. |
| App | The packaged LibreOffice browser desktop supports ordinary document drafting; the body makes no specific unlisted feature or legal advice claim. |
| Scene | Frame 20 shows Bedroom 2 with the actual desk in view; a second workstation is not invented. |
| Issue | No substantive role/app/scene mismatch. |
| Recommendation | Keep the generic suite/drafting action and existing comparison; do not turn it into legal compliance advice or another office suite. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/20-mobile.jpg>) |

### 21 · An album on the deck

`garden-music` · **Keep**

**Current caption:** After a client call, Tomasz takes his phone to the deck bench. Over home Wi-Fi, Navidrome streams the album Agnieszka mentioned at breakfast.

| Check | Assessment |
| --- | --- |
| Character | Tomasz taking a music break and following Agnieszka's breakfast suggestion gives the couple a warm shared interest. |
| App | Navidrome serves available music files over home Wi-Fi; it does not supply Spotify's catalogue or every album mentioned aloud. |
| Scene | 21-desktop.jpg clearly shows the real deck bench, timber decking and sea. The outdoor fire bowl does not contradict the note that there is no indoor fireplace. |
| Issue | The phone/home-network route is already explicit; library content and playback are not independently verified. |
| Recommendation | Keep the home-library listening premise. If polishing, call it an album in their library without adding a music import or remote-access claim. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/21-mobile.jpg>) |

### 22 · Tomasz marks the driveway boundary

`garden-zone` · **Verify**

**Current caption:** Cars on the lane keep triggering clips. Tomasz marks his own driveway as a zone in Frigate. Recordings from his camera stay on the Core.

| Check | Assessment |
| --- | --- |
| Character | Tomasz configuring a driveway review zone fits his device-consulting expertise and home purpose. |
| App | Frigate zones are supported, but drawing one is distinct from requiring it for review events or altering recording retention. |
| Scene | 22-desktop.jpg and 22-mobile.jpg show the actual driveway, garage and lane. No camera or zone overlay is displayed; this is caption navigation, not a camera demo. |
| Issue | The desired reduction in irrelevant events needs the relevant review rule; actual stream/recording behavior remains unverified. |
| Recommendation | Scope the required driveway zone to review events and keep camera/retention setup in concise notes, without promising removal of all lane footage. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/22-mobile.jpg>) |

### 23 · Two businesses, one shelf

`outro-street` · **Keep**

**Current caption:** From the sunroom shelf, one Companion Core serves both businesses. It holds Tomasz’s sensor settings and Agnieszka’s payroll files.

| Check | Assessment |
| --- | --- |
| Character | Sensor settings and payroll files accurately recap the two partners' established work. |
| App | Forgejo and Nextcloud support the stated file-hosting benefits. Shared hardware does not itself assert shared access or automatic app integration. |
| Scene | Frame 23 shows the house exterior; mentioning the already established indoor shelf in a recap is valid. |
| Issue | No contradiction in the warm business recap. The separate closing invitation has the navigation mismatch. |
| Recommendation | Keep the recap, exterior endpoint and human context; fix only the closing invitation under jankowski-08. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/jankowski/23-mobile.jpg>) |

## Closing review

**Current closing:** Your client files, invoices and device settings can sit on a Companion Core at home. Browse the Companion Hub store and pick your first apps.

**Revise:** The client-file/invoice/device-setting benefit fits the story, but browsing the Hub store is not the action of the See Companion Core hardware button.

**Recommendation:** Apply jankowski-08 with a short Core-directed invitation. Keep the exact CTA label/URL, warm exterior recap and engine-supplied signoff; add no total-cost, saving or universal privacy claim.

## Ten derived scene-video scripts

These are current plans cut from the tour. They are not ten newly rendered, independently voiced UnCloud episodes. Their issues generally inherit the source-stop issues. A short intentional excerpt is distinguished from a contradiction.

### 01 · A branch for the sensor settings

`jankowski-scene-01-table-repo` · 15.87 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| table-repo | At the octagonal table, Tomasz saves a client’s sensor settings in a separate Forgejo branch. He can review earlier versions on the Core. | Forgejo, alternative to GitHub | — |

**Issue:** The exact branch/history excerpt fits Tomasz, Forgejo and the visible octagonal table; no deployment or test run is asserted.

**Recommendation:** Keep the current text, comparison and Core end card, treating its roughly 15.9-second duration as planned timing.

### 02 · Is the sunroom warmer?

`jankowski-scene-02-kitchen-sensors` · 17.07 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-sensors | One Wi-Fi sensor sits in the kitchen and another in the sunroom. Tomasz compares readings in Home Assistant, which needs no cloud account of its own. | Home Assistant, alternative to Google Home | — |

**Issue:** The app-level account wording is already bounded. Sensor entities, compatibility and their actual route are not verified by this excerpt or frame.

**Recommendation:** Keep the comparison, with a concise configured-compatible-sensor qualification if needed; do not add blanket cloud-free hardware or savings claims.

### 03 · Agnieszka files the payroll report

`jankowski-scene-03-desk-payroll` · 21.60 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| desk-payroll | Agnieszka used Google Drive for payroll. Upstairs, she saves this month’s report in Nextcloud on the Core downstairs. | Nextcloud, alternative to Google Drive | — |
| desk-deal | The boatyard has signed its letter. Truffle opens the deal in Twenty on the Core. | Twenty, alternative to Salesforce | — |

**Issue:** This is a two-part 21.6-second plan: all payroll text plus the first two CRM sentences, ending when the named agent opens Twenty. It omits the later check but asserts no completed stage change, so omission alone is not proof of unapproved writing.

**Recommendation:** Remove the persona and carry the bounded CRM job into revised copy. Keep any future mutation/check together within the selected excerpt; preserve current apps, path, per-part chips and disclosures.

### 04 · Tomasz marks the driveway boundary

`jankowski-scene-04-garden-zone` · 16.67 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| garden-zone | Cars on the lane keep triggering clips. Tomasz marks his own driveway as a zone in Frigate. Recordings from his camera stay on the Core. | Frigate, alternative to Ring | — |

**Issue:** The excerpt inherits the zone-versus-review/recording distinction; the driveway still is not a Frigate operation.

**Recommendation:** Specify the required driveway zone for the relevant review events and retain concise camera/retention setup boundaries, without promising every lane recording disappears.

### 05 · Agnieszka picks up where she stopped

`jankowski-scene-05-living-read` · 17.87 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-read | After lunch, Agnieszka stretches along the sectional with a thick biography from the family’s ebook library. Koodo Reader keeps her place and her margin notes on the Core. | Koodo Reader, alternative to Kindle | — |

**Issue:** The exact Koodo part repeats that place/notes live on the Core, which depends on the client's selected Docker data source.

**Recommendation:** Keep the biography and saved-place payoff, with concise configured-storage wording and the existing Kindle mapping; no assumed paid plan or protected-book import.

### 06 · Where are the missing readings?

`jankowski-scene-06-table-notebook` · 16.27 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| table-notebook | In JupyterLab, Tomasz sorts a client’s sensor readings. He asks about the gaps through Open WebUI. By default, the question stays on the Core. | Open WebUI, alternative to ChatGPT | — |

**Issue:** The part retains the default local-question assertion. JupyterLab is already named in the body and declared in source, even though the part's authored chips remain the Open WebUI comparison pair.

**Recommendation:** Scope inference to the selected local model and supplied notebook summary. Preserve the two-chip contract and do not invent automatic notebook access.

### 07 · A handover for the client

`jankowski-scene-07-table-gadget` · 16.67 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| table-gadget | Tomasz sends Gadget his installation notes. Gadget drafts a handover using the Core’s local model. Tomasz reads it and sends it to the client himself. | Hermes | Messages pass through the chat service you choose. |

**Issue:** The part inherits the digital persona and local-model assertion. Its chat-service note is present in the exact snapshot.

**Recommendation:** Use an unnamed drafting agent and scoped backend wording while retaining supplied installation notes, Tomasz's read/send check and the transport disclosure.

### 08 · Tomasz takes the deck job

`jankowski-scene-08-kitchen-deck-oil` · 15.87 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-deck-oil | The deck needs oil before the weather turns. At the kitchen counter, Agnieszka assigns the job to Tomasz on their shared HomeHub board. | HomeHub, alternative to Cozi | — |

**Issue:** A manual shared HomeHub chore assignment fits the couple and actual deck; it claims no automatic work or completion.

**Recommendation:** Keep the current household example, Cozi mapping and Download Companion end card.

### 09 · The oldest mackerel goes first

`jankowski-scene-09-kitchen-mackerel` · 18.27 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-mackerel | A neighbour’s boat lands more mackerel than the street can eat. Agnieszka dates the spare bags in HomeHub’s expiry tracker on the Core, so the oldest gets cooked first. | HomeHub, alternative to Cozi | — |

**Issue:** The expiry-tracker example is a sound separate HomeHub use, with manual dates rather than sensor-driven freshness detection.

**Recommendation:** Keep the dates/oldest-first purpose and current disclosures/end card; no extra safety certification or feature is needed.

### 10 · A client signs at the table

`jankowski-scene-10-dining-sign` · 18.27 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| dining-sign | The boatyard’s owner comes by on Wednesday morning. She signs the engagement letter on her phone, over the home Wi-Fi, with Docuseal on the Core. Agnieszka pours the tea. | Docuseal, alternative to DocuSign | — |

**Issue:** The exact in-person mobile-signing excerpt is compatible with Docuseal's core feature set and home-network scope.

**Recommendation:** Keep the visit, phone route, tea detail, comparison and current Download Companion end card, without legal or paid-feature additions.

## Character ads

### Agnieszka · jankowski-agnieszka

**Current hook:** Agnieszka files the payroll report

**Current captions:** Agnieszka used Google Drive for payroll. Upstairs, she saves this month’s report in Nextcloud on the Core downstairs. The boatyard has signed its letter. Truffle opens the deal in Twenty on the Core.

**Revise:** The current ad matches the two-part scene-03 plan: Nextcloud payroll plus two of three CRM sentences, ending on opening the deal. The legacy agent name remains. Its 21.6-second plan is not an 18-second voiced master or proof of a CRM write.

**Recommendation:** Apply identity removal and bounded CRM wording; if the revised excerpt contains a change, include Agnieszka's check before it is saved. Preserve the current Core CTA, apps and actual two-part structure.

### Tomasz · jankowski-tomasz

**Current hook:** A branch for the sensor settings

**Current captions:** At the octagonal table, Tomasz saves a client’s sensor settings in a separate Forgejo branch. He can review earlier versions on the Core.

**Keep:** The branch/settings hook fits Tomasz's consulting work, Forgejo and the table scene. Ready status does not establish a rendered or operated app session.

**Recommendation:** Keep the repository-history example and existing Core CTA without adding deployment, CI or GitHub-sync claims.

## Short-film selection

**Revise:** The eight selections provide a coherent introduction and two-business payoff: delivery, button, greeting, repository, room readings, payroll, driveway and exterior recap. They inherit the named greeting and driveway task's review-rule ambiguity. Sensor setup remains unverified. The bake/snapshot is estimated at 93.489 seconds with voiceSha null.

**Recommendation:** Apply jankowski-01 and jankowski-05 to inherited narration and preserve the already bounded sensor account wording with concise setup scope. Keep film flags, selections, cameras and paths; parent should regenerate timing after approved copy changes. These are script selections, not a tested voiced film or new independent 18-second master.

| Selected stop | Current caption |
| --- | --- |
| ftue-delivery | Up the broad timber steps, a parcel waits at the double doors. Tomasz carries the Companion Core to the sunroom shelf Agnieszka has cleared. |
| ftue-plug-in | Tomasz plugs in the cable and Agnieszka presses the button. The Core wakes and opens its own Wi-Fi network. |
| ftue-hello | Agnieszka greets the agent she named Truffle. Truffle answers from the Core on its shelf. |
| table-repo | At the octagonal table, Tomasz saves a client’s sensor settings in a separate Forgejo branch. He can review earlier versions on the Core. |
| kitchen-sensors | One Wi-Fi sensor sits in the kitchen and another in the sunroom. Tomasz compares readings in Home Assistant, which needs no cloud account of its own. |
| desk-payroll | Agnieszka used Google Drive for payroll. Upstairs, she saves this month’s report in Nextcloud on the Core downstairs. |
| garden-zone | Cars on the lane keep triggering clips. Tomasz marks his own driveway as a zone in Frigate. Recordings from his camera stay on the Core. |
| outro-street | From the sunroom shelf, one Companion Core serves both businesses. It holds Tomasz’s sensor settings and Agnieszka’s payroll files. |

## Recommended next update

- Remove both digital identities/personality fields and every named-agent prose reference, retaining human/product names, operational runtime/voice/memory and all stable IDs.
- Align the OpenClaw job with proposed changes plus Agnieszka's approval; retain Tomasz's supplied handover notes and manual read/send. Preserve those boundaries when shortening the actual two-part payroll/CRM cut.
- Scope configured local inference, Koodo Docker data-source storage, Activepieces report inputs and Frigate required-zone review rules. Keep actual models, app sessions, file routes, compatible sensors and recordings under Verify rather than adding services or tutorials.
- Clarify the service invoice's business ownership under jankowski-07 and align the closing under jankowski-08. Preserve sound monetr budget allocation, local visitor signing, repository history and separate household examples.
- Keep all scenes, apps, chip contracts, controls and film flags. Parent regeneration should carry approved text/notes into ten scene plans, both character ads and film timing; screenshots and ready labels do not certify app operation or audiovisual masters.

## Product evidence

- [Koodo Reader: Deploy with Docker](https://koodoreader.com/en/document/deploy-docker): Distinguishes default browser-cache data from a configured Docker data source. The package enables its HTTP server/OPDS, credentials, allowed origins and persistent uploads, so server storage is possible. The client still needs the appropriate data source and sync choice. Supports Verify for on-Core notes/progress, not a claim the package cannot store them or that a paid plan is necessarily required.

- [Open WebUI: Connect Local and Cloud Models](https://docs.openwebui.com/getting-started/quick-start/connect-a-provider/): Explains that the selected provider receives the prompt and that local and cloud providers can coexist. The package follows Hub AI settings and accepts both local and external endpoints. Supports conditioning the sensor-question privacy claim on the selected local route, not assuming every saved deployment is local or that JupyterLab is automatically connected.

- [Frigate: Zones](https://docs.frigate.video/configuration/zones/): Explains zone geometry and required-zone filtering for review alerts/detections and snapshots. Merely drawing a zone does not by itself suppress every passing-car recording or create a privacy crop. Supports the driveway task after configuration, not proof of this camera, footage, retention settings or resulting reduction in review items.

- [DocuSeal official README: document signing and editions](https://github.com/docusealco/docuseal#features): Documents PDF filling/signing, mobile-optimized signing and self-hosted storage. Separates core features from Pro features such as automated reminders and SMS identity verification. Supports keeping the visiting client's basic phone-signing example without adding paid features or a legal conclusion. Actual form access, saved submission and network routing were not tested.

- [monetr: Getting Started](https://monetr.app/documentation/use/getting_started): Documents manual budgets/accounts and optional transaction-file input as well as separate connected-bank routes. Explicitly describes banking access as read-only rather than transferring funds. Supports treating set-aside money as budget allocation for Tomasz's upcoming costs; does not establish a bank connection, actual transfers, business-ledger accounting or verified funding settings.

- [Activepieces: Building Flows](https://www.activepieces.com/docs/flows/building-flows): Defines configured triggers, including schedules, and subsequent actions. Supports Tomasz's Friday collection workflow once report sources, access and actions are configured. Does not identify an automatic generic client-device connector, prove a run succeeded or supply an unstated Nextcloud integration.

- [Akaunting official README](https://github.com/akaunting/akaunting): Establishes the small-business/freelancer accounting target and modular app structure. The packaged 3.1.21 description supports invoices and expenses. Supports Agnieszka issuing a service invoice, but not a claim that all extensions, multiple client ledgers or external delivery are already configured. The ownership ambiguity is editorial, not proof of a data leak or product limitation.

## Limits

- Read-only audit: only this Jankowski report was written in phase two. Production source, bake, house/plan, packages, manifests, code and Desktop material were not modified. No installed-app testing, capture, rebake, build, new render or additional media-name search was run.
- Reviewed the complete source: two cast profiles and agents, all 23 popups and existing capabilities, three dialogue records, eight author notes and closing. There is no separate authored day outline, member bio section or detail panel; absent optional sections are not treated as defects.
- Inspected /home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/contact-sheets/jankowski-desktop.jpg and jankowski-mobile.jpg. Full frames inspected under screenshots/jankowski/: 08 desktop, 13 desktop, 14 desktop, 16 desktop, 21 desktop and 22 desktop/mobile.
- frames.json identifies story/jankowski.c01de076c6.json and records all 23 stops in both 1280x720 and 390x844 views: cards shown, zero recorded overlap, no page horizontal overflow, no More panels and no demo pins. Bounded panels may scroll; initial footer cropping is not automatically inaccessible copy. Harness success is not independent app, geometry, transition, accessibility or release certification.
- The stills establish room/prop context, not working software. No rendered people, every portable screen, a visiting client, small temperature sensors, camera hardware, live zone overlays or every narrated object in every crop are required. The driveway image is not a recording, and caption navigation does not operate apps or 3D props.
- The house/plan supports a sea-facing lot, three levels with garage below the main living floor, a Core shelf on l2, one writing desk in Bedroom 2 on l3, the low octagonal sunroom table, separate dining/nook tables, deck bench and driveway. No concrete scene/prop contradiction was found. The outdoor fire bowl is distinct from an indoor fireplace.
- Seven focused primary sources were consulted alongside relevant catalog/media and sibling package configurations. This does not mean every product, installed version, paid entitlement, data source, model, permission, bank account, signing form, workflow connector or hardware route was independently tested.
- Koodo's package explicitly enables the HTTP server/OPDS and persistent uploads, so the audit does not label it browser-only or incapable of Core storage. Selecting the Docker data source and reading-data sync are separate unverified household settings. Open WebUI and Hermes support local inference but can use other configured providers.
- Monetr's ordinary set-aside language is treated as budget allocation rather than an invented claim to move real money. Docuseal's in-person phone flow is kept without asserting paid verification/reminder features or legal enforceability. Home Assistant's no-account wording is already limited to the app; sensor integrations still need configuration.
- Reviewed all exact per-part text/notes/chips, actual end cards, ten derived plans, two current ad IDs and eight film selections. Scene-03/ad Agnieszka deliberately combine payroll with two CRM sentences; the human-check sentence is outside that excerpt, which currently stops before a write. No blanket assertion of autonomous mutation follows from that omission.
- Parent reports no local MP4/WebM family/home-name matches for Batch 06. The reviewed plans and still UI are not existing independent voiced 18-second UnCloud masters, verified current audiovisual renders or approved delivery timing.
- Source, bake and neweco house/plan SHA-256 values matched the Batch 06 inputs inventory when checked; the character-ad snapshot matched the current Jankowski manifest. This identifies reviewed local evidence, not a later parent export or deployment. Keep is editorial acceptance, and Verify identifies concrete untested setup rather than product failure.
- Watanabe source and resolution files were validated, saved and frozen before this audit. Parent owns subsequent copy refinements, timing, generated views, captures and Desktop reports. No inferred cultural biography, household income, construction-cost story, saving figure or unrelated SaaS comparison was added.

[Desktop contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/contact-sheets/jankowski-desktop.jpg>) · [Mobile contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/contact-sheets/jankowski-mobile.jpg>)
