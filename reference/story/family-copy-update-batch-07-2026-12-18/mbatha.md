# Mbatha · Vanilla House · updated script

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Copy update complete. Existing apps, cast, scenes and controls are retained. The script and screenshots below are current local review material; published scene links and existing MP4s may still show older copy until deployment and re-rendering.

## Reference details

| Detail | Current source |
| --- | --- |
| Home | Vanilla House |
| Family / variant | Mbatha · mbatha |
| Illustrative construction comparison | $470,000 at the historical benchmark; not a valuation or fixed story fact. [Method](cost-reference.json). |
| Headline | A plant nursery, a web shop and one Companion Core. |
| Family introduction | Thandi grows and sells plants from the greenhouse. Sipho, a backend engineer, builds the small web shop that takes the orders. One Companion Core in the Library keeps the shop’s code, its books and the plant journal. |
| Authored script | [Source](/home/liam/devel/ci/CI-Virtual-Home/content/families/mbatha.json) |
| Editable copy book | [Full script](/home/liam/devel/ci/CI-Virtual-Home/copy/houses/vanilla.md) |

| Person | Age / role | Work | Profile |
| --- | --- | --- | --- |
| Thandi | 44 / partner | grows and sells plants | Interests are established by the existing tour actions. |
| Sipho | 46 / partner | backend engineer | Interests are established by the existing tour actions. |

## Changes applied

| Audit finding | Status | Change |
| --- | --- | --- |
| mbatha-01 | Resolved in copy | Removed both companion names and personality fields; replaced self-naming and named-agent copy with functional wording. |
| mbatha-02 | Resolved in copy | Sipho supplies tracking numbers and decides which emails to write. Thandi supplies booking notes, checks the slot and submits the courier form herself. |
| mbatha-03 | Resolved in copy | Kept the greenhouse opening-hours schedule, scoped to compatible connected lights and configured schedule/timezone. |
| mbatha-04 | Resolved in copy | Scoped order alerts to the configured shop trigger and subscribed phone; delivery depends on phone platform and route. |
| mbatha-05 | Resolved in copy | Sipho pastes notebook figures into Open WebUI using their configured local model and checks the explanation against his notebook. |
| mbatha-06 | Resolved in copy | Closing now invites exploring Companion Core, matching the existing button and destination. |
| B7-SH-01 | Resolved in copy | Removed agent identities from source prose and operational notes without changing runtime, attribution or limits. |
| B7-SH-02 | Resolved in copy | Clarified supplied tracking/booking inputs, configured lights and order alerts, and the selected local-model backend; retained human checks and approvals. |
| B7-SH-03 | Resolved in copy | Aligned the closing invitation to Companion Core with the existing See Companion Core label and URL. |
| B7-SH-04 | Resolved in copy | Tour source drives refreshed scene/ad/film scripts and 46 desktop/mobile caption views. Mbatha has no More panels; screenshots do not certify app operations or new media. |

Operational verification still needed; it is not established by a caption or detail panel.

- Actual shop triggers, ntfy client/delivery route, connected lamps, schedule/timezone, selected model backend and browser configuration remain deployment verification tasks.
- Screenshots document tour UI and any existing text expansion; no new app or audiovisual execution is certified.

## Fixed details at each stop

Person labels use authored member IDs where present. Names marked (caption) identify people named in the copy; Shared / unassigned preserves legacy narration without adding runtime attribution.

| Stop | Headline | App | Person | Use | Scene description | Active element |
| --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | Sipho carries the parcel in | Setup / household context | Sipho | Setup or shared family context | First run; wide view of front door | front door; caption navigation |
| 02 `ftue-unbox` | Thandi lifts the Core out | Setup / household context | Thandi | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 03 `ftue-plug-in` | Thandi switches on the Core | Setup / household context | Sipho | Setup or shared family context | First run; close view of core | core; caption navigation |
| 04 `ftue-join` | Join it from a phone | Setup / household context | Thandi (caption) | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 05 `ftue-pick` | Tools for the nursery | [Gitea](https://hub.ci.computer/store/gitea), [HortusFox](https://hub.ci.computer/store/hortusfox) | Thandi / Sipho (caption) | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 06 `ftue-hello` | Thandi tries her agent | [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Thandi | an agent with its own browser, running in its own sandbox | First run; medium view of core | core; caption navigation |
| 07 `lib-repo` | A postcode stalls an order | [Gitea](https://hub.ci.computer/store/gitea) | Sipho | host private Git repositories, pull requests and issues on your Core | Sipho in the library; medium view of core | core; caption navigation |
| 08 `lib-issue` | Which pot fits this plant? | [Planka](https://hub.ci.computer/store/planka) | Thandi | a real-time Kanban board for a team or a family project | Sipho in the library; medium view of room | room; caption navigation |
| 09 `lib-late` | Sipho checks the late parcels | [Baserow](https://hub.ci.computer/store/baserow), [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Sipho | build a no-code database for orders, inventory or projects | Sipho in the library; wide view of room | room; caption navigation |
| 10 `lib-crm` | A delivery address for Thandi | [Twenty](https://hub.ci.computer/store/twenty) | Sipho | keep customers, deals and custom fields in a CRM you host yourself | Sipho in the library; close view of room | room; caption navigation |
| 11 `green-journal` | Thandi repots the jade plant | [HortusFox](https://hub.ci.computer/store/hortusfox) | Thandi | track your plants, watering and care history across rooms and beds, with photos and a garden journal | Thandi in the greenhouse; medium view of room | room; caption navigation |
| 12 `green-buyer` | A promise to the garden centre | [Jotty](https://hub.ci.computer/store/jotty) | Sipho | lightweight checklists and notes with Kanban boards and sharing | Thandi in the greenhouse; close view of room | room; caption navigation |
| 13 `green-lamps` | The greenhouse lights come on early | [Home Assistant](https://hub.ci.computer/store/home-assistant) | Thandi | control and automate your smart home from one place, locally | Thandi in the greenhouse; wide view of room | room; caption navigation |
| 14 `green-courier` | Thandi checks the courier booking | [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Thandi | an agent with its own browser, running in its own sandbox | Thandi in the greenhouse; medium view of room | room; caption navigation |
| 15 `living-week` | Thandi and Sipho split market jobs | [Vikunja](https://hub.ci.computer/store/vikunja) | Sipho | lists, boards and calendars for tasks, with reminders and recurring jobs | The living room; medium view of modular sectional | modular sectional; caption navigation |
| 16 `living-film` | The greenhouse goes up again | [Jellyfin](https://hub.ci.computer/store/jellyfin) | Thandi | stream your own movies, shows and music to every screen in the house | The living room; wide view of wall tv | wall tv; caption navigation |
| 17 `dining-books` | Thandi invoices the garden centre | [Akaunting](https://hub.ci.computer/store/akaunting) | Thandi | invoicing, expenses, customers and profit and loss for a small business | The dining table; medium view of pedestal dining table | pedestal dining table; caption navigation |
| 18 `dining-photos` | Sipho picks the lead pictures | [Immich](https://hub.ci.computer/store/immich) | Sipho | back up, search and organise your family photos and videos on your own Core | The dining table; close view of pedestal dining table | pedestal dining table; caption navigation |
| 19 `kitchen-meals` | Thursday’s lunch starts with chives | [Grocy](https://hub.ci.computer/store/grocy) | Sipho | track the pantry, shopping lists, recipes, chores and household habits in one place | The kitchen; medium view of breakfast bar | breakfast bar; caption navigation |
| 20 `kitchen-ping` | An order arrives while Thandi cooks | [n8n](https://hub.ci.computer/store/n8n), [ntfy](https://hub.ci.computer/store/ntfy) | Thandi | connect your apps with workflows | The kitchen; close view of range | range; caption navigation |
| 21 `garden-beds` | Thandi cuts back the lavender | [Logseq](https://hub.ci.computer/store/logseq) | Thandi | write a private knowledge base and daily journal in plain Markdown files | Out in the garden; medium view of flowers | flowers; caption navigation |
| 22 `garden-deck` | Why is the stock count off? | [Open WebUI](https://hub.ci.computer/store/open-webui), [JupyterLab](https://hub.ci.computer/store/jupyterlab) | Sipho | ask a model that runs on your Core, from the browser | Out in the garden; medium view of loungers | loungers; caption navigation |
| 23 `outro-street` | From the greenhouse to the shop | Setup / household context | Thandi / Sipho (caption) | Setup or shared family context | Your turn; wide view of street | street; caption navigation |

## Current tour script and interaction screenshots

These views show the current copy on desktop and mobile. Before/after pairs document the existing More panel only. The other stops have caption views, not new app operations or prop animations.

### 01 · Sipho carries the parcel in

`ftue-delivery`

A parcel waits on the front step. Sipho carries it to the Library, where Thandi has cleared the desk.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/01-mobile.jpg>) |

### 02 · Thandi lifts the Core out

`ftue-unbox`

Thandi lifts the Companion Core onto the desk. Sipho finds a power cable, a quick-start guide and a recovery USB drive.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/02-mobile.jpg>) |

### 03 · Thandi switches on the Core

`ftue-plug-in`

Sipho plugs in the Core beside the monitor. Thandi presses the button. The Core opens its own Wi-Fi network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/03-mobile.jpg>) |

### 04 · Join it from a phone

`ftue-join`

On her phone, Thandi opens the Wi-Fi settings and joins the Core’s own network. Then she chooses the home network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/04-mobile.jpg>) |

### 05 · Tools for the nursery

`ftue-pick`

Thandi chooses OpenClaw in the Companion Hub store. Sipho adds Gitea for the shop’s code and HortusFox for the plants.

**Note:** Installing apps uses the internet.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/05-mobile.jpg>) |

### 06 · Thandi tries her agent

`ftue-hello`

At the library desk, Thandi greets the agent she has chosen. The reply comes from the Companion Core beside her.

**Agent:** Hello. What would you like help with?

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/06-mobile.jpg>) |

### 07 · A postcode stalls an order

`lib-repo`

The shop rejects a buyer’s postcode. Sipho pushes a fix to Gitea, which keeps the code and its history on the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/07-mobile.jpg>) |

### 08 · Which pot fits this plant?

`lib-issue`

From the club chair, Thandi adds pot sizes to the shop’s list of changes in Planka. Sipho moves her card to the top of the board.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/08-mobile.jpg>) |

### 09 · Sipho checks the late parcels

`lib-late`

Sipho gives his agent tracking numbers from Baserow. It checks the courier’s website for delays. He reads the results and decides which customers need an email.

**Agent:** Here are the tracking results. Please check them before writing.

**Note:** OpenClaw reaches websites over your home internet.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/09-mobile.jpg>) |

### 10 · A delivery address for Thandi

`lib-crm`

Sipho’s script adds each new buyer to Twenty on the Core. Before a delivery, Thandi looks up the address in their customer list.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/10-mobile.jpg>) |

### 11 · Thandi repots the jade plant

`green-journal`

Thandi repots a jade plant in the greenhouse. She adds a photo and the date to its care history in HortusFox.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/11-mobile.jpg>) |

### 12 · A promise to the garden centre

`green-buyer`

With soil on her hands, Thandi asks Sipho to note her promise to the garden centre. He adds two trays of aloes to Monday’s delivery checklist in Jotty.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/12-mobile.jpg>) |

### 13 · The greenhouse lights come on early

`green-lamps`

Thandi sets an opening-hours schedule in Home Assistant for her connected greenhouse lights. They come on before customers arrive and switch off at closing.

**Note:** Requires compatible connected lights and a configured schedule and timezone.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/13-mobile.jpg>) |

### 14 · Thandi checks the courier booking

`green-courier`

Thandi supplies Monday’s booking details from her notes. Her agent fills in the courier’s form while she packs aloes. She checks the slot and submits it herself.

**Agent:** Here is the booking, filled in. Please check the slot first.

**Note:** OpenClaw reaches websites over your home internet.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/14-mobile.jpg>) |

### 15 · Thandi and Sipho split market jobs

`living-week`

On the sectional, Sipho splits Saturday’s market jobs with Thandi in Vikunja. She takes the crates and labels. He takes the stall table.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/15-mobile.jpg>) |

### 16 · The greenhouse goes up again

`living-film`

Thandi and Sipho watch their greenhouse take shape in a time-lapse. Jellyfin streams their own video from the Core to the TV.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/16-mobile.jpg>) |

### 17 · Thandi invoices the garden centre

`dining-books`

Thandi used to enter Saturday’s takings in QuickBooks. At the dining table she opens Akaunting on her Core and writes the garden centre’s invoice.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/17-mobile.jpg>) |

### 18 · Sipho picks the lead pictures

`dining-photos`

At the dining table, Sipho picks a lead picture for each plant page. Thandi’s plant photos back up to Immich, so the originals stay in a library at home.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/18-mobile.jpg>) |

### 19 · Thursday’s lunch starts with chives

`kitchen-meals`

Chives from the greenhouse sit on the breakfast bar. Sipho picks a soup recipe in Grocy for Thursday’s lunch and adds potatoes to the shared list.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/19-mobile.jpg>) |

### 20 · An order arrives while Thandi cooks

`kitchen-ping`

Thandi cooks while an order alert reaches her subscribed phone. Sipho’s configured n8n workflow connects shop orders to ntfy on the Core.

**Note:** Requires a shop trigger and ntfy subscription. Delivery depends on phone and route.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/20-mobile.jpg>) |

### 21 · Thandi cuts back the lavender

`garden-beds`

Thandi prunes the lavender beside the pool. In her Logseq journal she records how far she cut it back so she can check next autumn.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/21-mobile.jpg>) |

### 22 · Why is the stock count off?

`garden-deck`

Sipho pastes stock figures from JupyterLab into Open WebUI, using a model running on the Core. He checks its explanation against his notebook.

**Note:** Uses their configured local model. Hosted providers have different data routes.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/22-mobile.jpg>) |

### 23 · From the greenhouse to the shop

`outro-street`

The Companion Core in the library holds Thandi’s plant journal and invoices alongside Sipho’s shop code.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/mbatha/23-mobile.jpg>) |

### Closing

See how Companion Core could keep your customer list, invoices and plant notes together at home.

[See Companion Core](https://ci.computer/core)

## Ten current scene-video scripts

These scripts derive from the tour. Caption notes and per-part app labels are now included in the review export, matching the video renderer. Existing recordings and MP4s are not new renders of this copy.

### Video 01 · A postcode stalls an order

`mbatha-scene-01-lib-repo` · 15.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| lib-repo | The shop rejects a buyer’s postcode. Sipho pushes a fix to Gitea, which keeps the code and its history on the Core. | Gitea, alternative to GitHub | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 02 · Thandi repots the jade plant

`mbatha-scene-02-green-journal` · 15.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| green-journal | Thandi repots a jade plant in the greenhouse. She adds a photo and the date to its care history in HortusFox. | HortusFox | — |

**CTA:** Download Companion · ci.computer/download

### Video 03 · Thandi invoices the garden centre

`mbatha-scene-03-dining-books` · 16.27 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| dining-books | Thandi used to enter Saturday’s takings in QuickBooks. At the dining table she opens Akaunting on her Core and writes the garden centre’s invoice. | Akaunting, alternative to QuickBooks | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 04 · Which pot fits this plant?

`mbatha-scene-04-lib-issue` · 17.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| lib-issue | From the club chair, Thandi adds pot sizes to the shop’s list of changes in Planka. Sipho moves her card to the top of the board. | Planka, alternative to Trello | — |

**CTA:** Download Companion · ci.computer/download

### Video 05 · Sipho checks the late parcels

`mbatha-scene-05-lib-late` · 17.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| lib-late | Sipho gives his agent tracking numbers from Baserow. It checks the courier’s website for delays. He reads the results and decides which customers need an email. | Baserow, alternative to Airtable | OpenClaw reaches websites over your home internet. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 06 · A delivery address for Thandi

`mbatha-scene-06-lib-crm` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| lib-crm | Sipho’s script adds each new buyer to Twenty on the Core. Before a delivery, Thandi looks up the address in their customer list. | Twenty, alternative to Salesforce | — |

**CTA:** Download Companion · ci.computer/download

### Video 07 · A promise to the garden centre

`mbatha-scene-07-green-buyer` · 17.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| green-buyer | With soil on her hands, Thandi asks Sipho to note her promise to the garden centre. He adds two trays of aloes to Monday’s delivery checklist in Jotty. | Jotty, alternative to Todoist | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 08 · The greenhouse lights come on early

`mbatha-scene-08-green-lamps` · 16.27 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| green-lamps | Thandi sets an opening-hours schedule in Home Assistant for her connected greenhouse lights. They come on before customers arrive and switch off at closing. | Home Assistant, alternative to Google Home | Requires compatible connected lights and a configured schedule and timezone. |

**CTA:** Download Companion · ci.computer/download

### Video 09 · Thandi checks the courier booking

`mbatha-scene-09-green-courier` · 17.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| green-courier | Thandi supplies Monday’s booking details from her notes. Her agent fills in the courier’s form while she packs aloes. She checks the slot and submits it herself. | OpenClaw WebCLI | OpenClaw reaches websites over your home internet. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 10 · Thandi and Sipho split market jobs

`mbatha-scene-10-living-week` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-week | On the sectional, Sipho splits Saturday’s market jobs with Thandi in Vikunja. She takes the crates and labels. He takes the stall table. | Vikunja, alternative to Asana | — |

**CTA:** Download Companion · ci.computer/download

## Current character-ad scripts

### Thandi · mbatha-thandi

**Hook:** Thandi repots the jade plant

Thandi repots a jade plant in the greenhouse. She adds a photo and the date to its care history in HortusFox.

### Sipho · mbatha-sipho

**Hook:** A postcode stalls an order

The shop rejects a buyer’s postcode. Sipho pushes a fix to Gitea, which keeps the code and its history on the Core.

## Short-film narration and captions

| Selected stop | Narration / caption | Note |
| --- | --- | --- |
| ftue-delivery | A parcel waits on the front step. Sipho carries it to the Library, where Thandi has cleared the desk. | — |
| ftue-unbox | Thandi lifts the Companion Core onto the desk. Sipho finds a power cable, a quick-start guide and a recovery USB drive. | — |
| ftue-plug-in | Sipho plugs in the Core beside the monitor. Thandi presses the button. The Core opens its own Wi-Fi network. | — |
| ftue-hello | At the library desk, Thandi greets the agent she has chosen. The reply comes from the Companion Core beside her. | — |
| lib-repo | The shop rejects a buyer’s postcode. Sipho pushes a fix to Gitea, which keeps the code and its history on the Core. | — |
| green-journal | Thandi repots a jade plant in the greenhouse. She adds a photo and the date to its care history in HortusFox. | — |
| dining-books | Thandi used to enter Saturday’s takings in QuickBooks. At the dining table she opens Akaunting on her Core and writes the garden centre’s invoice. | — |
| outro-street | The Companion Core in the library holds Thandi’s plant journal and invoices alongside Sipho’s shop code. | — |

The earlier critical audit is retained in the repository and the previous Desktop packet is archived. Current app-operation, hardware, licence and integration verification must follow the scoped claims above; these screenshots establish the local tour UI.
