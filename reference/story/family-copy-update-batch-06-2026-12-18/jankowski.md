# Jankowski · New Eco House · updated script

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Copy update complete. Existing apps, cast, scenes and controls are retained. The script and screenshots below are current local review material; published scene links and existing MP4s may still show older copy until deployment and re-rendering.

## Reference details

| Detail | Current source |
| --- | --- |
| Home | New Eco House |
| Family / variant | Jankowski · jankowski |
| Illustrative construction comparison | $480,000 at the historical benchmark; not a valuation or fixed story fact. [Method](cost-reference.json). |
| Headline | A bookkeeper, a device consultant and one Companion Core by the sea. |
| Family introduction | Agnieszka runs a bookkeeping and HR service from the writing desk upstairs. Tomasz, an IoT consultant, works at the octagonal table in the sunroom. One Companion Core on a shelf there serves both businesses. |
| Authored script | [Source](/home/liam/devel/ci/CI-Virtual-Home/content/families/jankowski.json) |
| Editable copy book | [Full script](/home/liam/devel/ci/CI-Virtual-Home/copy/houses/neweco.md) |

| Person | Age / role | Work | Profile |
| --- | --- | --- | --- |
| Agnieszka | 42 / partner | runs a bookkeeping and HR service | Interests are established by the existing tour actions. |
| Tomasz | 44 / partner | IoT consultant | Interests are established by the existing tour actions. |

## Changes applied

| Audit finding | Status | Change |
| --- | --- | --- |
| jankowski-01 | copy-updated | Removed both companion name/personality keys and legacy digital identities from titles, narration, self-naming dialogue and hidden notes; real human/software names and stable table-gadget ID remain. |
| jankowski-02 | copy-updated | The browser agent prepares proposed Twenty stage changes; Agnieszka checks, approves and saves. Approval is now within the first two sentences used by the inherited two-part excerpt, and app-session requirements are scoped. |
| jankowski-03 | claim-scoped | Tomasz manually pastes a notebook summary into Open WebUI and checks it. Local processing is conditioned on the selected model/tools; handovers use supplied notes with human check/send, retaining the exact chat-service disclosure. |
| jankowski-04 | claim-scoped | Kept biography reading, place and notes, with on-Core reading data tied to the configured Docker data source rather than an automatic default or unproved paid requirement. |
| jankowski-05 | claim-scoped | Tomasz configures required driveway-zone alerts instead of merely drawing a zone to imply fewer recordings. Notes separate review rules from recording/retention and retain the independently owned camera. |
| jankowski-06 | claim-scoped | The Friday flow gathers approved client reports, with configured source access, actions and schedule; Agnieszka reviews them before invoices. No connector or Nextcloud integration was added. |
| jankowski-07 | copy-updated | Clarified the boatyard invoice as her firm’s service invoice alongside its own invoices to clients and business expenses, without claiming all clients’ own books are mixed. |
| jankowski-08 | copy-updated | Closing now invites viewers to see how a Core fits work and family life, matching the unchanged hardware CTA. |
| B6-SH-01 | copy-updated | Removed digital identities and personality records throughout the source while preserving human/product names and operational settings. |
| B6-SH-02 | claim-scoped | Added task-specific manual-input, human-check, selected-model, reader-storage, sensor, report-access and camera-rule boundaries. Retained existing app IDs, source chips and sacred disclosures. |
| B6-SH-03 | copy-updated | Aligned the invitation with See Companion Core while preserving the exact CTA label/URL and omitting the engine signoff. |
| B6-SH-04 | claim-scoped | Preserved all warm first-run actions, exterior recap, existing controls, detail-panel presence and spatial/film metadata. Copy does not claim still UI proves live apps or rendered masters. |

Operational verification still needed; it is not established by a caption or detail panel.

- pnpm run story:validate -- jankowski passed: 23 beats, 0 errors, 0 review findings, 0 warnings, 0 allow-listed. Film speech is 198 words, estimated about 95 seconds.
- Protected-field comparison against /tmp/ci-batch06-copy-before.json passed: house/slug/fictional/cast/roles, order/IDs, attribution, apps/replaces/with/service, anchors/cameras/emphasis, film flags, chips, phone structure, detail presence and CTA label/URL unchanged. First five setup beats and sacred installation/chat notes are exact.
- Not configured or verified: authenticated browser access to Twenty; selected local models/tools and authorized chat route; Koodo Docker source, uploaded library and progress sync; compatible sensor entities; Activepieces source access/actions/schedule and actual reports; camera stream, required-zone alerts and recording/retention; actual invoice ledger and app operation.
- Only authored source copy and this resolution file were written. No app, package, geometry, bake, manifest, shared code, Desktop capture/export or media render was changed or tested. Parent owns regeneration of exact cuts/ads and timing.
- Phase-one source and resolutions are final and frozen before the read-only Steyn audit. Later concerns will be sent as messages rather than further source edits.
- Parent final wording keeps Ruth’s supplied-date/check/send sequence without an unverified model-location assertion, or narrows the driveway purpose to review alerts rather than all recordings, as applicable. Protected metadata is unchanged.

## Fixed details at each stop

| Stop | Headline | App | Person | Use | Scene description | Active element |
| --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | Tomasz carries the Core in | Setup / household context | Tomasz | Setup or shared family context | First run; wide view of front door | front door; caption navigation |
| 02 `ftue-unbox` | Agnieszka lifts out the Core | Setup / household context | Agnieszka | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 03 `ftue-plug-in` | One press wakes the Core | Setup / household context | Tomasz | Setup or shared family context | First run; close view of core | core; caption navigation |
| 04 `ftue-join` | The phone finds the Core | Setup / household context | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 05 `ftue-pick` | Agnieszka chooses OpenClaw | [Nextcloud](https://hub.ci.computer/store/nextcloud), [Forgejo](https://hub.ci.computer/store/forgejo) | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 06 `ftue-hello` | Agnieszka sends a first message | [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Agnieszka | an agent with its own browser, running in its own sandbox on your Core | First run; medium view of core | core; caption navigation |
| 07 `living-read` | Agnieszka picks up where she stopped | [Koodo Reader](https://hub.ci.computer/store/koodo-reader) | Agnieszka | read ebooks with notes and highlights, using a configured library data source | The sunroom lounge; medium view of l sectional | l sectional; caption navigation |
| 08 `table-repo` | A branch for the sensor settings | [Forgejo](https://hub.ci.computer/store/forgejo) | Tomasz | host your own Git repositories, issues and pull requests on your Core | Tomasz at his table; close view of octagonal table | octagonal table; caption navigation |
| 09 `table-notebook` | Where are the missing readings? | [Open WebUI](https://hub.ci.computer/store/open-webui), [JupyterLab](https://hub.ci.computer/store/jupyterlab) | Tomasz | a chat interface using the local model selected in settings | Tomasz at his table; medium view of octagonal table | octagonal table; caption navigation |
| 10 `table-gadget` | A handover for the client | [Hermes](https://hub.ci.computer/store/ci-hermes) | Tomasz | an agent that drafts handovers from notes sent through your chosen messaging platform | Tomasz at his table; medium view of octagonal table | octagonal table; caption navigation |
| 11 `kitchen-deck-oil` | Tomasz takes the deck job | [HomeHub](https://hub.ci.computer/store/homehub) | Agnieszka | a shared household hub for notes, shopping, chores and expenses | The kitchen; close view of counter run | counter run; caption navigation |
| 12 `kitchen-mackerel` | The oldest mackerel goes first | [HomeHub](https://hub.ci.computer/store/homehub) | Agnieszka | a shared household hub with a recipe book, a shopping list and an expiry tracker | The kitchen; medium view of fridge | fridge; caption navigation |
| 13 `kitchen-sensors` | Is the sunroom warmer? | [Home Assistant](https://hub.ci.computer/store/home-assistant) | Tomasz | control and automate your smart home from one place, locally | The kitchen; medium view of counter run | counter run; caption navigation |
| 14 `dining-sign` | A client signs at the table | [Docuseal](https://hub.ci.computer/store/docuseal) | Agnieszka | fill and sign PDF forms on any device, from your own Core | The dining room; medium view of pedestal dining table | pedestal dining table; caption navigation |
| 15 `dining-budget` | Money set aside for the van | [monetr](https://hub.ci.computer/store/monetr) | Tomasz | budget around recurring expenses by setting money aside for upcoming bills and goals | The dining room; close view of pedestal dining table | pedestal dining table; caption navigation |
| 16 `desk-payroll` | Agnieszka files the payroll report | [Nextcloud](https://hub.ci.computer/store/nextcloud) | Agnieszka | your files, calendar and contacts on your own Core, synced to your devices | Agnieszka at her desk; close view of writing desk | writing desk; caption navigation |
| 17 `desk-deal` | The boatyard signs on | [Twenty](https://hub.ci.computer/store/twenty) | Agnieszka | keep customers, deals and custom fields in a CRM you host yourself | Agnieszka at her desk; medium view of writing desk | writing desk; caption navigation |
| 18 `desk-flow` | Friday’s reports are ready for billing | [Activepieces](https://hub.ci.computer/store/activepieces) | Tomasz | connect your apps with visual automations | Agnieszka at her desk; medium view of writing desk | writing desk; caption navigation |
| 19 `desk-invoice` | The boatyard gets its first invoice | [Akaunting](https://hub.ci.computer/store/akaunting) | Agnieszka | invoicing, expenses, customers and profit and loss for a small business | Agnieszka at her desk; close view of writing desk | writing desk; caption navigation |
| 20 `desk-handbook` | A staff handbook by month’s end | [LibreOffice](https://hub.ci.computer/store/libreoffice) | Agnieszka | the LibreOffice suite in your browser | Agnieszka at her desk; wide view of room | room; caption navigation |
| 21 `garden-music` | An album on the deck | [Navidrome](https://hub.ci.computer/store/navidrome) | Tomasz | stream your own music collection to any device | Deck and drive; medium view of bench | bench; caption navigation |
| 22 `garden-zone` | Tomasz marks the driveway boundary | [Frigate](https://hub.ci.computer/store/frigate) | Tomasz | a local video recorder with object detection for your IP cameras | Deck and drive; wide view of driveway | driveway; caption navigation |
| 23 `outro-street` | Two businesses, one shelf | Setup / household context | Family | Setup or shared family context | Your turn; wide view of street | street; caption navigation |

## Current tour script and interaction screenshots

These views show the current copy on desktop and mobile. Before/after pairs document the existing More panel only. The other stops have caption views, not new app operations or prop animations.

### 01 · Tomasz carries the Core in

`ftue-delivery`

Up the broad timber steps, a parcel waits at the double doors. Tomasz carries the Companion Core to the sunroom shelf Agnieszka has cleared.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/01-mobile.jpg>) |

### 02 · Agnieszka lifts out the Core

`ftue-unbox`

Inside: the Companion Core, a power cable, a quick-start guide and a recovery USB drive. Agnieszka sets the Core on its shelf, in sight of the door.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/02-mobile.jpg>) |

### 03 · One press wakes the Core

`ftue-plug-in`

Tomasz plugs in the cable and Agnieszka presses the button. The Core wakes and opens its own Wi-Fi network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/03-mobile.jpg>) |

### 04 · The phone finds the Core

`ftue-join`

Agnieszka opens the Wi-Fi settings on her phone and joins the Core’s own network. Then she chooses the home network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/04-mobile.jpg>) |

### 05 · Agnieszka chooses OpenClaw

`ftue-pick`

Agnieszka picks OpenClaw in the Companion Hub store. The couple add Nextcloud for client files and Forgejo for Tomasz’s code.

**Note:** Installing apps uses the internet.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/05-mobile.jpg>) |

### 06 · Agnieszka sends a first message

`ftue-hello`

At the sunroom shelf, Agnieszka sends her first message. The agent replies from the Core.

**Agent:** Good morning, Agnieszka. Which client comes first?

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/06-mobile.jpg>) |

### 07 · Agnieszka picks up where she stopped

`living-read`

After lunch, Agnieszka settles on the sectional with a biography in Koodo Reader. Her configured library keeps her place and margin notes on the Core.

**Note:** On-Core reading data uses the reader’s configured Docker data source.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/07-mobile.jpg>) |

### 08 · A branch for the sensor settings

`table-repo`

At the octagonal table, Tomasz saves a client’s sensor settings in a separate Forgejo branch. He can review earlier versions on the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/08-mobile.jpg>) |

### 09 · Where are the missing readings?

`table-notebook`

Tomasz sorts readings in JupyterLab, then pastes a selected summary into Open WebUI. He checks its explanation of the gaps against the notebook.

**Note:** The summary stays local when the selected model and enabled tools run locally.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/09-mobile.jpg>) |

### 10 · A handover for the client

`table-gadget`

Tomasz supplies the agent with installation notes for a handover draft. He checks it, then sends it to the client himself.

**Agent:** Here is the handover note. Please read it before you send it.

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/10-mobile.jpg>) |

### 11 · Tomasz takes the deck job

`kitchen-deck-oil`

The deck needs oil before the weather turns. At the kitchen counter, Agnieszka assigns the job to Tomasz on their shared HomeHub board.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/11-mobile.jpg>) |

### 12 · The oldest mackerel goes first

`kitchen-mackerel`

A neighbor’s boat lands more mackerel than the street can eat. Agnieszka dates the spare bags in HomeHub’s expiry tracker on the Core, so the oldest gets cooked first.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/12-mobile.jpg>) |

### 13 · Is the sunroom warmer?

`kitchen-sensors`

One Wi-Fi sensor sits in the kitchen and another in the sunroom. Tomasz compares readings in Home Assistant, which needs no cloud account of its own.

**Note:** Readings need compatible Wi-Fi sensors configured in Home Assistant.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/13-mobile.jpg>) |

### 14 · A client signs at the table

`dining-sign`

The boatyard’s owner comes by on Wednesday morning. She signs the engagement letter on her phone, over the home Wi-Fi, with Docuseal on the Core. Agnieszka pours the tea.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/14-mobile.jpg>) |

### 15 · Money set aside for the van

`dining-budget`

The work van needs a service the same week as the firm’s software renewals. Tomasz uses monetr on the Core to set aside money for both.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/15-mobile.jpg>) |

### 16 · Agnieszka files the payroll report

`desk-payroll`

Agnieszka used Google Drive for payroll. Upstairs, she saves this month’s report in Nextcloud on the Core downstairs.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/16-mobile.jpg>) |

### 17 · The boatyard signs on

`desk-deal`

The boatyard has signed its letter. The agent proposes a stage change in Twenty; Agnieszka checks, approves and saves it.

**Agent:** Please check the proposed stage before saving.

**Note:** Opening the deal requires an authenticated agent browser session in Twenty.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/17-mobile.jpg>) |

### 18 · Friday’s reports are ready for billing

`desk-flow`

Tomasz’s configured Activepieces flow gathers approved client device reports each Friday. Agnieszka reviews them before preparing invoices.

**Note:** Collection needs configured report access, actions and a Friday schedule.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/18-mobile.jpg>) |

### 19 · The boatyard gets its first invoice

`desk-invoice`

Agnieszka creates the boatyard’s first service invoice in Akaunting. It joins her firm’s other invoices to clients and business expenses.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/19-mobile.jpg>) |

### 20 · A staff handbook by month’s end

`desk-handbook`

A new client needs a staff handbook. Agnieszka opens LibreOffice in her browser and starts drafting it at her desk.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/20-mobile.jpg>) |

### 21 · An album on the deck

`garden-music`

After a client call, Tomasz takes his phone to the deck bench. Over home Wi-Fi, Navidrome streams their copy of the album Agnieszka mentioned at breakfast.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/21-mobile.jpg>) |

### 22 · Tomasz marks the driveway boundary

`garden-zone`

Passing cars clutter the review alerts. Tomasz sets Frigate alerts to require his driveway zone. Recordings stay on the Core.

**Note:** Zones filter review events; recording and retention settings are separate.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/22-mobile.jpg>) |

### 23 · Two businesses, one shelf

`outro-street`

From the sunroom shelf, one Companion Core serves both businesses. It holds Tomasz’s sensor settings and Agnieszka’s payroll files.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/jankowski/23-mobile.jpg>) |

### Closing

Your client files and device settings can have a home on a Companion Core. See how it could fit your work and family life.

[See Companion Core](https://ci.computer/core)

## Ten current scene-video scripts

These scripts derive from the tour. Caption notes and per-part app labels are now included in the review export, matching the video renderer. Existing recordings and MP4s are not new renders of this copy.

### Video 01 · A branch for the sensor settings

`jankowski-scene-01-table-repo` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| table-repo | At the octagonal table, Tomasz saves a client’s sensor settings in a separate Forgejo branch. He can review earlier versions on the Core. | Forgejo, alternative to GitHub | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 02 · Is the sunroom warmer?

`jankowski-scene-02-kitchen-sensors` · 17.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-sensors | One Wi-Fi sensor sits in the kitchen and another in the sunroom. Tomasz compares readings in Home Assistant, which needs no cloud account of its own. | Home Assistant, alternative to Google Home | Readings need compatible Wi-Fi sensors configured in Home Assistant. |

**CTA:** Download Companion · ci.computer/download

### Video 03 · Agnieszka files the payroll report

`jankowski-scene-03-desk-payroll` · 23.60 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| desk-payroll | Agnieszka used Google Drive for payroll. Upstairs, she saves this month’s report in Nextcloud on the Core downstairs. | Nextcloud, alternative to Google Drive | — |
| desk-deal | The boatyard has signed its letter. The agent proposes a stage change in Twenty; Agnieszka checks, approves and saves it. | Twenty, alternative to Salesforce | Opening the deal requires an authenticated agent browser session in Twenty. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 04 · Tomasz marks the driveway boundary

`jankowski-scene-04-garden-zone` · 15.00 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| garden-zone | Passing cars clutter the review alerts. Tomasz sets Frigate alerts to require his driveway zone. Recordings stay on the Core. | Frigate, alternative to Ring | Zones filter review events; recording and retention settings are separate. |

**CTA:** Download Companion · ci.computer/download

### Video 05 · Agnieszka picks up where she stopped

`jankowski-scene-05-living-read` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-read | After lunch, Agnieszka settles on the sectional with a biography in Koodo Reader. Her configured library keeps her place and margin notes on the Core. | Koodo Reader, alternative to Kindle | On-Core reading data uses the reader’s configured Docker data source. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 06 · Where are the missing readings?

`jankowski-scene-06-table-notebook` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| table-notebook | Tomasz sorts readings in JupyterLab, then pastes a selected summary into Open WebUI. He checks its explanation of the gaps against the notebook. | Open WebUI, alternative to ChatGPT | The summary stays local when the selected model and enabled tools run locally. |

**CTA:** Download Companion · ci.computer/download

### Video 07 · A handover for the client

`jankowski-scene-07-table-gadget` · 15.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| table-gadget | Tomasz supplies the agent with installation notes for a handover draft. He checks it, then sends it to the client himself. | Hermes | Messages pass through the chat service you choose. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 08 · Tomasz takes the deck job

`jankowski-scene-08-kitchen-deck-oil` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-deck-oil | The deck needs oil before the weather turns. At the kitchen counter, Agnieszka assigns the job to Tomasz on their shared HomeHub board. | HomeHub, alternative to Cozi | — |

**CTA:** Download Companion · ci.computer/download

### Video 09 · The oldest mackerel goes first

`jankowski-scene-09-kitchen-mackerel` · 18.27 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-mackerel | A neighbor’s boat lands more mackerel than the street can eat. Agnieszka dates the spare bags in HomeHub’s expiry tracker on the Core, so the oldest gets cooked first. | HomeHub, alternative to Cozi | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 10 · A client signs at the table

`jankowski-scene-10-dining-sign` · 18.27 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| dining-sign | The boatyard’s owner comes by on Wednesday morning. She signs the engagement letter on her phone, over the home Wi-Fi, with Docuseal on the Core. Agnieszka pours the tea. | Docuseal, alternative to DocuSign | — |

**CTA:** Download Companion · ci.computer/download

## Current character-ad scripts

### Agnieszka · jankowski-agnieszka

**Hook:** Agnieszka files the payroll report

Agnieszka used Google Drive for payroll. Upstairs, she saves this month’s report in Nextcloud on the Core downstairs. The boatyard has signed its letter. The agent proposes a stage change in Twenty; Agnieszka checks, approves and saves it.

**On-card notes:** Opening the deal requires an authenticated agent browser session in Twenty.

### Tomasz · jankowski-tomasz

**Hook:** A branch for the sensor settings

At the octagonal table, Tomasz saves a client’s sensor settings in a separate Forgejo branch. He can review earlier versions on the Core.

## Short-film narration and captions

| Selected stop | Narration / caption | Note |
| --- | --- | --- |
| ftue-delivery | Up the broad timber steps, a parcel waits at the double doors. Tomasz carries the Companion Core to the sunroom shelf Agnieszka has cleared. | — |
| ftue-plug-in | Tomasz plugs in the cable and Agnieszka presses the button. The Core wakes and opens its own Wi-Fi network. | — |
| ftue-hello | At the sunroom shelf, Agnieszka sends her first message. The agent replies from the Core. | — |
| table-repo | At the octagonal table, Tomasz saves a client’s sensor settings in a separate Forgejo branch. He can review earlier versions on the Core. | — |
| kitchen-sensors | One Wi-Fi sensor sits in the kitchen and another in the sunroom. Tomasz compares readings in Home Assistant, which needs no cloud account of its own. | Readings need compatible Wi-Fi sensors configured in Home Assistant. |
| desk-payroll | Agnieszka used Google Drive for payroll. Upstairs, she saves this month’s report in Nextcloud on the Core downstairs. | — |
| garden-zone | Passing cars clutter the review alerts. Tomasz sets Frigate alerts to require his driveway zone. Recordings stay on the Core. | Zones filter review events; recording and retention settings are separate. |
| outro-street | From the sunroom shelf, one Companion Core serves both businesses. It holds Tomasz’s sensor settings and Agnieszka’s payroll files. | — |

The earlier critical audit is retained in the repository and the previous Desktop packet is archived. Current app-operation, hardware, licence and integration verification must follow the scoped claims above; these screenshots establish the local tour UI.
