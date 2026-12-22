# Whitaker · Yellow Family Home · updated script

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Copy update complete. Existing apps, cast, scenes and controls are retained. The script and screenshots below are current local review material; published scene links and existing MP4s may still show older copy until deployment and re-rendering.

## Reference details

| Detail | Current source |
| --- | --- |
| Home | Yellow Family Home |
| Family / variant | Whitaker · whitaker |
| Illustrative construction comparison | $310,000 at the historical benchmark; not a valuation or fixed story fact. [Method](cost-reference.json). |
| Headline | Two parents, two small children and one Companion Core in a yellow house. |
| Family introduction | Hannah keeps the books for small local businesses at the dining table. Callum is at home with Alfie, who is one, and Nell, seven, asks her questions upstairs. One Companion Core holds the invoices, the photos and the shopping list. |
| Authored script | [Source](/home/liam/devel/ci/CI-Virtual-Home/content/families/whitaker.json) |
| Editable copy book | [Full script](/home/liam/devel/ci/CI-Virtual-Home/copy/houses/familyhome.md) |

| Person | Age / role | Work | Profile |
| --- | --- | --- | --- |
| Hannah | 35 / parent | self-employed bookkeeper | Interests are established by the existing tour actions. |
| Callum | 37 / parent | at home with Alfie | Interests are established by the existing tour actions. |
| Nell | 7 / child | primary school | Interests are established by the existing tour actions. |
| Alfie | 1 / baby | — | Interests are established by the existing tour actions. |

## Changes applied

| Audit finding | Status | Change |
| --- | --- | --- |
| whitaker-01 | copy-updated | Removed both companion name/personality fields and all self-naming or persona references. The greeting and drafting scenes use Hermes while retaining operational jobs, limits and human review/send. |
| whitaker-02 | claim-scoped | Hannah and Callum check a shared Baikal calendar before setting work time; a concise note identifies connected CalDAV clients as the sharing requirement. |
| whitaker-03 | copy-updated | Callum films the first steps and explicitly uploads that clip to Immich on the Core, earning the existing outro's film payoff without promising instant background backup. |
| whitaker-04 | copy-updated | Applied optional wording polish: Nell calls out bananas, Callum adds them, and the family shares one Core-hosted list. No child-access restriction or claim about baby app operation was introduced. |
| whitaker-05 | claim-scoped | Hannah supplies the invoice list to her n8n workflow, gives Hermes three overdue amounts, checks each draft against the list and sends reminders herself. An internal note retains workflow input/credential configuration as unverified. |
| whitaker-06 | claim-scoped | The timed greenhouse action uses a connected fan with a concise compatibility/cloud-integration note. Removed the broad no-cloud sentence; no device actuation or energy saving is claimed. |
| whitaker-07 | copy-updated | Kokoro reads Callum's supplied spelling words; Nell spells them aloud and Callum checks the list. The app is not assigned grading or recognition. |
| whitaker-08 | claim-scoped | Nell opens an imported family book, returns to her saved place and reads to her teddy. Capability copy no longer guarantees Core storage; a note scopes it to a configured local data source. |
| whitaker-09 | metadata-corrected | Replaced the blanket QA assurance with the actual limits of raw Memos setup imagery and approved Home Assistant welcome imagery, retaining the greenhouse's nearest-bed anchor explanation. |
| whitaker-10 | copy-updated | The closing now invites exploration of Companion Core for household work and everyday moments, matching the unchanged See Companion Core button and destination. |
| whitaker-11 | claim-scoped | Added the existing exact chat-service disclosure to kitchen-lunch so the standalone invitation cut can inherit it; existing greeting and reminder disclosures remain exact. |
| whitaker-12 | copy-updated | Replaced the pounds-specific amount with a small shortfall, retaining Hannah's password lookup, statement check and fee explanation. |
| B4-SH-01 | copy-updated | Removed digital identities and character traits while preserving every human name, stable ID, runtime, voice, memory and approval value. |
| B4-SH-02 | claim-scoped | Made the upload and supplied-input handoffs explicit, bounded client/device/storage requirements, retained human checks and carried transport qualification into the invitation scene. |
| B4-SH-03 | copy-updated | Aligned the invitation with the existing Core hardware CTA without changing its label or URL. |
| B4-SH-04 | metadata-corrected | Corrected the internal QA claim and retained warm named family participation in setup/outro. No app demo, More panel, scene change or audiovisual certification was introduced. |

Operational verification still needed; it is not established by a caption or detail panel.

- pnpm run story:validate -- whitaker passed: 0 errors, 0 review, 0 warnings; 24 beats, 192 spoken film words, estimated film about 92 seconds.
- Protected metadata compared against /tmp/ci-batch04-copy-before.json: house/slug, cast identity/age/role/work/archetype, chapter/beat order and IDs, app/replaces/with/service, member/agent/approval/speaker, anchors/cameras/emphasis, film flags, controls, panel presence and CTA are unchanged.
- All existing popup disclosure notes remain exact. Authored chips are unchanged; the existing secondary app Hermes is identified in reminder body copy. No detail panel was added.
- Calendar accounts, compatible clients and permissions; n8n workflow inputs/credentials; fan compatibility/integration/local schedule; and Koodo data-source routing and persistence remain real-setup Verify items. No installed apps, hardware, licences or storage were configured or tested.
- The source narrates a manual Immich clip upload; its occurrence is part of the fictional story, not an assertion that captures demonstrate app operation.
- Screenshots and existing QA imagery establish scene/copy context only. The parent owns derived scripts, ads, timing, exports and audiovisual review.
- Phase-one source and this resolution file are final and frozen before the Rahimi audit.
- Parent final polish uses American English for the requested family brief while preserving all people, actions and metadata. Storage/backup notes state prerequisites without implying a completed live configuration or restore.

## Fixed details at each stop

| Stop | Headline | App | Person | Use | Scene description | Active element |
| --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | Callum has both arms full | Setup / household context | Family | Setup or shared family context | First run; wide view of front door | front door; caption navigation |
| 02 `ftue-unbox` | Nell reads the guide aloud | Setup / household context | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 03 `ftue-plug-in` | Nell presses the button | Setup / household context | Family | Setup or shared family context | First run; close view of core | core; caption navigation |
| 04 `ftue-join` | Hannah joins it from her phone | Setup / household context | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 05 `ftue-pick` | The family picks its first apps | [Paperless-ngx](https://hub.ci.computer/store/paperless), [KitchenOwl](https://hub.ci.computer/store/kitchenowl) | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 06 `ftue-hello` | Hannah tries her first message | [Hermes](https://hub.ci.computer/store/ci-hermes) | Hannah | an agent that runs on your Core and talks to you through the messaging platform you pick | First run; medium view of core | core; caption navigation |
| 07 `living-week` | The school run comes first | [Baikal](https://hub.ci.computer/store/baikal) | Hannah | a small CalDAV and CardDAV server for your calendars and contacts | The living room; medium view of sofa | sofa; caption navigation |
| 08 `living-photos` | Alfie's first steps | [Immich](https://hub.ci.computer/store/immich) | Callum | back up, search and organise your family photos and videos | The living room; wide view of loveseat | loveseat; caption navigation |
| 09 `living-pdf` | One month of bank statements | [Stirling-PDF](https://hub.ci.computer/store/stirling-pdf) | Hannah | merge, split, compress and convert PDFs on your own Core | The living room; close view of crib | crib; caption navigation |
| 10 `kitchen-list` | Nell calls out bananas | [KitchenOwl](https://hub.ci.computer/store/kitchenowl) | Callum | a shared grocery list, recipe book, meal planner for the household | Callum in the kitchen; medium view of breakfast bar | breakfast bar; caption navigation |
| 11 `kitchen-vault` | Hannah checks the card fees | [VaultWarden](https://hub.ci.computer/store/vaultwarden) | Hannah | store every password in a vault you host; works with the Bitwarden apps | Callum in the kitchen; close view of counter run | counter run; caption navigation |
| 12 `kitchen-lunch` | Sunday lunch with Callum's parents | [Hermes](https://hub.ci.computer/store/ci-hermes) | Callum | an agent that runs on your Core and talks to you through the messaging platform you pick | Callum in the kitchen; medium view of range | range; caption navigation |
| 13 `kitchen-meals` | Carrots for Alfie | [BookStack](https://hub.ci.computer/store/bookstack), [KitchenOwl](https://hub.ci.computer/store/kitchenowl) | Callum | write a wiki or a set of manuals in books, chapters and pages, with search and history | Callum in the kitchen; close view of fridge | fridge; caption navigation |
| 14 `dining-invoice` | Hannah bills the bakery | [Akaunting](https://hub.ci.computer/store/akaunting) | Hannah | invoicing, expenses, customers and profit and loss for a small business | Hannah at the dining table; medium view of trestle table | trestle table; caption navigation |
| 15 `dining-reminder` | Hannah checks three reminder drafts | [n8n](https://hub.ci.computer/store/n8n), [Hermes](https://hub.ci.computer/store/ci-hermes) | Hannah | connect your apps with workflows | Hannah at the dining table; close view of trestle table | trestle table; caption navigation |
| 16 `dining-receipt` | Callum finds the florist's receipt | [Paperless-ngx](https://hub.ci.computer/store/paperless) | Callum | scan and file your paperwork; it reads every page, tags it and makes it searchable | Hannah at the dining table; wide view of room | room; caption navigation |
| 17 `dining-folder` | March is already on file | [Nextcloud](https://hub.ci.computer/store/nextcloud) | Hannah | your files, calendar and contacts on your own Core, synced to your devices | Hannah at the dining table; medium view of room | room; caption navigation |
| 18 `dining-quarter` | Hannah writes while Nell colours | [LibreOffice](https://hub.ci.computer/store/libreoffice) | Hannah | the LibreOffice suite in your browser | Hannah at the dining table; wide view of trestle table | trestle table; caption navigation |
| 19 `garden-bed` | Nell finds the first strawberry | [Memos](https://hub.ci.computer/store/memos) | Nell | capture quick notes and journal entries in Markdown | Out in the garden; medium view of garden beds | garden beds; caption navigation |
| 20 `garden-fan` | A morning timer for the fan | [Home Assistant](https://hub.ci.computer/store/home-assistant) | Callum | control and automate your smart home from one place, locally | Out in the garden; wide view of garden beds | garden beds; caption navigation |
| 21 `kids-lookup` | Nell practices for her spelling test | [Kokoro](https://hub.ci.computer/store/kokoro) | Nell | turn text into natural speech on your own Core | Nell and Alfie upstairs; medium view of kids desk | kids desk; caption navigation |
| 22 `kids-story` | A chapter for the teddy bear | [Koodo Reader](https://hub.ci.computer/store/koodo-reader) | Nell | read imported ebooks in your browser and save your place | Nell and Alfie upstairs; wide view of house bed | house bed; caption navigation |
| 23 `kids-lullaby` | Nell picks Alfie's nap song | [Navidrome](https://hub.ci.computer/store/navidrome) | Alfie | stream your own music collection to any device | Nell and Alfie upstairs; close view of crib | crib; caption navigation |
| 24 `outro-street` | First steps in the yellow house | Setup / household context | Family | Setup or shared family context | Your turn; wide view of street | street; caption navigation |

## Current tour script and interaction screenshots

These views show the current copy on desktop and mobile. Before/after pairs document the existing More panel only. The other stops have caption views, not new app operations or prop animations.

### 01 · Callum has both arms full

`ftue-delivery`

Callum carries Alfie on one hip as he comes through the front door. Under his other arm is the new Companion Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/01-mobile.jpg>) |

### 02 · Nell reads the guide aloud

`ftue-unbox`

Inside are the Companion Core, a power cable, a quick-start guide and a recovery USB drive. Nell reads the guide aloud while Hannah lifts out the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/02-mobile.jpg>) |

### 03 · Nell presses the button

`ftue-plug-in`

Hannah plugs it in and Nell presses the button. The Core wakes and opens its own Wi-Fi network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/03-mobile.jpg>) |

### 04 · Hannah joins it from her phone

`ftue-join`

Hannah opens the Wi-Fi settings on her phone and joins the Core's own network. Then she chooses the home network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/04-mobile.jpg>) |

### 05 · The family picks its first apps

`ftue-pick`

In the Companion Hub store, Hannah picks Hermes, and the family adds Paperless-ngx and KitchenOwl. Then they walk away.

**Note:** Installing apps uses the internet.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/05-mobile.jpg>) |

### 06 · Hannah tries her first message

`ftue-hello`

Hannah sends Hermes a greeting from her phone. The reply arrives while the family gathers around the Core.

**Agent:** Hello, Hannah. What would you like to draft?

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/06-mobile.jpg>) |

### 07 · The school run comes first

`living-week`

Over coffee, Hannah checks their shared Baikal calendar with Callum. The school run comes first, so she starts the bakery's books at nine.

**Note:** Calendar sharing needs connected CalDAV clients.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/07-mobile.jpg>) |

### 08 · Alfie's first steps

`living-photos`

Alfie takes his first steps towards the loveseat. Callum films them, then uploads the clip to Immich on the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/08-mobile.jpg>) |

### 09 · One month of bank statements

`living-pdf`

Beside Alfie's crib, Hannah opens a year's bank statements in Stirling-PDF. She splits them into monthly files so she can send just the month requested.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/09-mobile.jpg>) |

### 10 · Nell calls out bananas

`kitchen-list`

At the breakfast bar, Nell calls out bananas, and Callum adds them to KitchenOwl. The family shares one list on the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/10-mobile.jpg>) |

### 11 · Hannah checks the card fees

`kitchen-vault`

The bakery's deposit has a small shortfall. Hannah fetches her password from VaultWarden on the Core and opens the card statement. The fees explain it.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/11-mobile.jpg>) |

### 12 · Sunday lunch with Callum's parents

`kitchen-lunch`

While the pasta water heats, Callum asks Hermes to draft an invitation for Sunday lunch with his parents. He checks it and sends it himself.

**Agent:** Here is the invitation. Please read it before you send it.

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/12-mobile.jpg>) |

### 13 · Carrots for Alfie

`kitchen-meals`

By the fridge, Callum adds mashed carrots to Alfie’s page in the family cookbook in BookStack. He puts carrots on the KitchenOwl list.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/13-mobile.jpg>) |

### 14 · Hannah bills the bakery

`dining-invoice`

Hannah has finished balancing the bakery's books. At the trestle table, she prepares her invoice in Akaunting on the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/14-mobile.jpg>) |

### 15 · Hannah checks three reminder drafts

`dining-reminder`

Hannah supplies an invoice list to her n8n workflow. She gives Hermes three overdue amounts, checks each draft against the list and sends the reminders herself.

**Agent:** The reminders are drafted. Please check each amount, then send them.

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/15-mobile.jpg>) |

### 16 · Callum finds the florist's receipt

`dining-receipt`

Hannah needs the receipt Callum scanned on Tuesday. He searches Paperless-ngx for the florist's name and finds the scan on the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/16-mobile.jpg>) |

### 17 · March is already on file

`dining-folder`

A client asks for the March statement again. Hannah finds it in the Nextcloud folder where she saved each month separately.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/17-mobile.jpg>) |

### 18 · Hannah writes while Nell colours

`dining-quarter`

Nell colours at the trestle table while Hannah writes a client's quarterly summary in LibreOffice. The draft is a file on the Core until Hannah sends it.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/18-mobile.jpg>) |

### 19 · Nell finds the first strawberry

`garden-bed`

On Saturday, Nell finds the first strawberry in the raised bed. Callum takes a picture. Nell writes the date in Memos so they can compare next year.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/19-mobile.jpg>) |

### 20 · A morning timer for the fan

`garden-fan`

The greenhouse beside the beds gets warm. Callum schedules its connected fan in Home Assistant on the Core to start at ten.

**Note:** Needs a compatible fan; device integrations may use cloud services.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/20-mobile.jpg>) |

### 21 · Nell practices for her spelling test

`kids-lookup`

At Nell's desk, Callum enters Friday's spelling words into Kokoro. Nell listens, then spells each word aloud while Callum checks the list.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/21-mobile.jpg>) |

### 22 · A chapter for the teddy bear

`kids-story`

From her desk, Nell opens an imported family book in Koodo Reader. She returns to her saved place and reads aloud to her teddy.

**Note:** Core storage needs a configured local data source.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/22-mobile.jpg>) |

### 23 · Nell picks Alfie's nap song

`kids-lullaby`

Before Alfie's nap, Nell picks a song and Callum plays it beside the crib. Navidrome sends the family's own music from the Core to Callum's phone.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/23-mobile.jpg>) |

### 24 · First steps in the yellow house

`outro-street`

Hannah's invoices and Nell's books share a Companion Core with the family film of Alfie's first steps.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/24-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/whitaker/24-mobile.jpg>) |

### Closing

Bring your invoices, family photos, shopping lists and books together at home. Explore Companion Core for your family's work and everyday moments.

[See Companion Core](https://ci.computer/core)

## Ten current scene-video scripts

These scripts derive from the tour. Caption notes and per-part app labels are now included in the review export, matching the video renderer. Existing recordings and MP4s are not new renders of this copy.

### Video 01 · Alfie's first steps

`whitaker-scene-01-living-photos` · 15.00 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-photos | Alfie takes his first steps towards the loveseat. Callum films them, then uploads the clip to Immich on the Core. | Immich, alternative to Google Photos | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 02 · Nell calls out bananas

`whitaker-scene-02-kitchen-list` · 15.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-list | At the breakfast bar, Nell calls out bananas, and Callum adds them to KitchenOwl. The family shares one list on the Core. | KitchenOwl | — |

**CTA:** Download Companion · ci.computer/download

### Video 03 · Hannah bills the bakery

`whitaker-scene-03-dining-invoice` · 15.00 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| dining-invoice | Hannah has finished balancing the bakery's books. At the trestle table, she prepares her invoice in Akaunting on the Core. | Akaunting, alternative to QuickBooks | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 04 · Nell practices for her spelling test

`whitaker-scene-04-kids-lookup` · 15.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kids-lookup | At Nell's desk, Callum enters Friday's spelling words into Kokoro. Nell listens, then spells each word aloud while Callum checks the list. | Kokoro | — |

**CTA:** Download Companion · ci.computer/download

### Video 05 · The school run comes first

`whitaker-scene-05-living-week` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-week | Over coffee, Hannah checks their shared Baikal calendar with Callum. The school run comes first, so she starts the bakery's books at nine. | Baikal, alternative to Google Calendar | Calendar sharing needs connected CalDAV clients. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 06 · One month of bank statements

`whitaker-scene-06-living-pdf` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-pdf | Beside Alfie's crib, Hannah opens a year's bank statements in Stirling-PDF. She splits them into monthly files so she can send just the month requested. | Stirling-PDF, alternative to Adobe Acrobat | — |

**CTA:** Download Companion · ci.computer/download

### Video 07 · Hannah checks the card fees

`whitaker-scene-07-kitchen-vault` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-vault | The bakery's deposit has a small shortfall. Hannah fetches her password from VaultWarden on the Core and opens the card statement. The fees explain it. | VaultWarden, alternative to LastPass | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 08 · Sunday lunch with Callum's parents

`whitaker-scene-08-kitchen-lunch` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-lunch | While the pasta water heats, Callum asks Hermes to draft an invitation for Sunday lunch with his parents. He checks it and sends it himself. | Hermes | Messages pass through the chat service you choose. |

**CTA:** Download Companion · ci.computer/download

### Video 09 · Carrots for Alfie

`whitaker-scene-09-kitchen-meals` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-meals | By the fridge, Callum adds mashed carrots to Alfie’s page in the family cookbook in BookStack. He puts carrots on the KitchenOwl list. | BookStack, alternative to Confluence | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 10 · Hannah checks three reminder drafts

`whitaker-scene-10-dining-reminder` · 17.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| dining-reminder | Hannah supplies an invoice list to her n8n workflow. She gives Hermes three overdue amounts, checks each draft against the list and sends the reminders herself. | n8n, alternative to Zapier | Messages pass through the chat service you choose. |

**CTA:** Download Companion · ci.computer/download

## Current character-ad scripts

### Hannah · whitaker-hannah

**Hook:** Hannah bills the bakery

Hannah has finished balancing the bakery's books. At the trestle table, she prepares her invoice in Akaunting on the Core.

### Callum · whitaker-callum

**Hook:** Alfie's first steps

Alfie takes his first steps towards the loveseat. Callum films them, then uploads the clip to Immich on the Core.

### Nell · whitaker-nell

**Hook:** Nell practices for her spelling test

At Nell's desk, Callum enters Friday's spelling words into Kokoro. Nell listens, then spells each word aloud while Callum checks the list.

## Short-film narration and captions

| Selected stop | Narration / caption | Note |
| --- | --- | --- |
| ftue-delivery | Callum carries Alfie on one hip as he comes through the front door. Under his other arm is the new Companion Core. | — |
| ftue-plug-in | Hannah plugs it in and Nell presses the button. The Core wakes and opens its own Wi-Fi network. | — |
| ftue-hello | Hannah sends Hermes a greeting from her phone. The reply arrives while the family gathers around the Core. | Messages pass through the chat service you choose. |
| living-photos | Alfie takes his first steps towards the loveseat. Callum films them, then uploads the clip to Immich on the Core. | — |
| kitchen-list | At the breakfast bar, Nell calls out bananas, and Callum adds them to KitchenOwl. The family shares one list on the Core. | — |
| dining-invoice | Hannah has finished balancing the bakery's books. At the trestle table, she prepares her invoice in Akaunting on the Core. | — |
| kids-lookup | At Nell's desk, Callum enters Friday's spelling words into Kokoro. Nell listens, then spells each word aloud while Callum checks the list. | — |
| outro-street | Hannah's invoices and Nell's books share a Companion Core with the family film of Alfie's first steps. | — |

The earlier critical audit is retained in the repository and the previous Desktop packet is archived. Current app-operation, hardware, licence and integration verification must follow the scoped claims above; these screenshots establish the local tour UI.
