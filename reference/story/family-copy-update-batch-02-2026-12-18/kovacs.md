# Kovacs · Mediterranean Villa · updated script

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Copy update complete. Existing apps, cast, scenes and controls are retained. The script and screenshots below are current local review material; published scene links and existing MP4s may still show older copy until deployment and re-rendering.

## Reference details

| Detail | Current source |
| --- | --- |
| Home | Mediterranean Villa |
| Family / variant | Kovacs · kovacs |
| Illustrative construction comparison | $690,000 at the historical benchmark; not a valuation or fixed story fact. [Method](cost-reference.json). |
| Headline | Four rooms of their own, one Companion Core, and a fountain out front. |
| Family introduction | Eszter runs the household from the Salon, and Gabor builds a weather station in the Games Den. Bence, sixteen, has the TV Room, and Reka, thirteen, studies in the West Bedroom. One Companion Core on the Salon shelf serves all four. |
| Authored script | [Source](/home/liam/devel/ci/CI-Virtual-Home/content/families/kovacs.json) |
| Editable copy book | [Full script](/home/liam/devel/ci/CI-Virtual-Home/copy/houses/mediterranean.md) |

| Person | Age / role | Work | Profile |
| --- | --- | --- | --- |
| Eszter | 49 / parent | school business manager | Interests are established by the existing tour actions. |
| Gabor | 51 / parent | embedded software engineer | Interests are established by the existing tour actions. |
| Bence | 16 / teen | secondary school | Interests are established by the existing tour actions. |
| Reka | 13 / teen | secondary school | Interests are established by the existing tour actions. |

## Changes applied

| Audit finding | Status | Change |
| --- | --- | --- |
| kovacs-01 | copy-updated | Removed both companion name/personality fields and all personal naming from the three agent stops and greeting. Retained operational runtime, jobs, voices, memory flags, limits, owner/approval IDs and the den-sorrel beat ID. |
| kovacs-02 | claim-scoped | Eszter supplies the stonemason dates and checks the draft before sending. Memory use is conditional on connection, and the reply uses a chosen local model. Gabor supplies the failed board's part name, uses his chosen local model and sends his own reviewed note. External-chat disclosures remain exact. |
| kovacs-03 | copy-updated | Removed the absent card's asserted position beside the range. Reka types the existing German line into LibreTranslate, checks it and writes her reply by hand. The range anchor and model-download disclosure are unchanged. |
| kovacs-04 | claim-scoped | The welcome scene now depends on compatible devices already connected. It remains Bence's manual one-tap task. The capability refers to configured integrations; author notes retain the device-verification boundary and scope the unchanged account disclosure to Home Assistant itself. |
| kovacs-05 | copy-updated | Bence puts the tournament pictures in PhotoPrism's library folder on the Core, indexes them, then browses for the ball crossing the line. No automated goal detection, backup or sharing integration was added. |
| kovacs-06 | copy-updated | Gabor explicitly loads a saved copy of the Grist readings into JupyterLab. A new concise card note names JupyterLab's plotting role. Adding JupyterLab as a third authored chip was attempted but rejected by the service beat's exact-two-chip validator rule; the existing Grist/Airtable chips and with metadata were preserved. |
| kovacs-07 | claim-scoped | Eszter attaches the lesson notes herself and asks her chosen local model; Reka works the ratio on paper and they compare answers. A concise note distinguishes chat-model selection from document-processing providers. No connection to other readers or notes apps is asserted. |
| kovacs-08 | metadata-corrected | Replaced the blanket QA-screenshot/review-exemption assertion with the actual distinction between catalogue-supported use cases, captured tour UI and available QA/sample screens. The notes no longer claim that these prove the narrated workflows. |
| B2-SH-01 | copy-updated | Removed agent identities and character traits throughout Kovacs copy without changing operational fields or route IDs. Unattributed setup titles/bodies now use the family as the actor, preserving all member assignments. |
| B2-SH-02 | claim-scoped | Kept the people and app activity as family narration. Removed the unsupported card placement and qualified connected-device control; internal notes distinguish caption/prop captures from functioning app demonstrations. No detail panel or interaction was added. |
| B2-SH-04 | metadata-corrected | Applied changes to authored hooks, captions, dialogue and notes for parent-owned regeneration of all ten cuts, four character ads and the existing film selection. Existing film flags, CTA and cast are preserved; no generated plan, master or audio was edited or represented as newly approved. |

Operational verification still needed; it is not established by a caption or detail panel.

- Verify remains intentional for installed model/version choices, authorised Memory connections, lesson-note processing providers, compatible Home Assistant devices and their network/cloud requirements. No server app was run or configured.
- Steam Headless still needs a compatible TV browser and suitable Core graphics. The existing Valve-account/graphics note is unchanged, as are the BookLore internet, LibreTranslate model-download, installation and external-chat disclosures.
- The current service-chip validator requires exactly two chips for den-notebook and rejected a third JupyterLab chip. The secondary product is now explicit in the source body and card note. Parent owns any later shared chip-rule or propagation change.
- B2-SH-03 concerns the alternate Brennan settings and B2-SH-05 concerns legacy Adeniran ads; neither requires a Kovacs change. All eight Kovacs findings and three applicable shared findings are accounted for.
- No profile bio, day outline or detail panels existed in Kovacs; none was added. Existing family story, jobs/ages/archetypes, separate-day cues, concert recording, school activities and closing remain.
- pnpm run story:validate -- kovacs passed with 0 errors, 0 review findings and 0 warnings: 24 beats, 198 spoken film words, estimated film about 95 seconds. Timing has not been rebaked.
- Compared the final source structurally with the phase-one starting version: protected fields are unchanged. Only permitted text changed and the four companion identity/personality fields were removed. Every existing disclosure note is unchanged.
- Phase one changes only content/families/kovacs.json and this resolution file. Both are frozen after this save for parent-owned generated views; bakes, shared code, manifests, Desktop captures and audit history were not edited.
- Parent review retained named family participation in first-run beats. The room-beat household attribution rule does not apply to first-run or outro; generic chapter headers are not actor badges.

## Fixed details at each stop

| Stop | Headline | App | Person | Use | Scene description | Active element |
| --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | Bence and Reka take delivery | Setup / household context | Family | Setup or shared family context | First run; wide view of front door | front door; caption navigation |
| 02 `ftue-unbox` | Unbox the Companion Core | Setup / household context | Reka | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 03 `ftue-plug-in` | Plug it in | Setup / household context | Family | Setup or shared family context | First run; close view of core | core; caption navigation |
| 04 `ftue-join` | Join it from a phone | Setup / household context | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 05 `ftue-pick` | Pick the family’s first apps | [Yuvomi](https://hub.ci.computer/store/yuvomi), [LibreOffice](https://hub.ci.computer/store/libreoffice) | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 06 `ftue-hello` | A first message to the agent | [Hermes](https://hub.ci.computer/store/ci-hermes) | Eszter | an agent that connects to chat apps, email and more from one self-hosted app | First run; medium view of core | core; caption navigation |
| 07 `salon-warranty` | Eszter finds the pump invoice | [Paperless-ngx](https://hub.ci.computer/store/paperless) | Eszter | scan and file your paperwork; it reads every page, tags it and makes it searchable | In the Salon; close view of core | core; caption navigation |
| 08 `salon-dns` | Fewer ads on the weather forum | [Pi-hole](https://hub.ci.computer/store/pi-hole) | Gabor | block ads, trackers and bad domains at the DNS level for devices that use it | In the Salon; wide view of tuxedo sofa | tuxedo sofa; caption navigation |
| 09 `salon-docs` | Half-term plans from the sofa | [LibreOffice](https://hub.ci.computer/store/libreoffice) | Eszter | the LibreOffice suite (Writer, Calc and more) in your browser | In the Salon; medium view of tuxedo sofa | tuxedo sofa; caption navigation |
| 10 `salon-draft` | A reply to the stonemason | [Hermes](https://hub.ci.computer/store/ci-hermes) | Eszter | an agent that connects to chat apps, email and more from one self-hosted app | In the Salon; wide view of room | room; caption navigation |
| 11 `den-repos` | A breeze fools the rain gauge | [Forgejo](https://hub.ci.computer/store/forgejo) | Gabor | host your own git repositories, issues and pull requests on your Core | Gabor in the Games Den; medium view of trestle table | trestle table; caption navigation |
| 12 `den-notebook` | One sensor drifts off course | [Grist](https://hub.ci.computer/store/grist), [JupyterLab](https://hub.ci.computer/store/jupyterlab) | Gabor | a spreadsheet-database with real Python formulas, stored as a SQLite file you can copy | Gabor in the Games Den; close view of counter run | counter run; caption navigation |
| 13 `den-sorrel` | The agent drafts a supplier enquiry | [Hermes](https://hub.ci.computer/store/ci-hermes) | Gabor | an agent that connects to chat apps, email and more from one self-hosted app | Gabor in the Games Den; medium view of fireplace | fireplace; caption navigation |
| 14 `tv-steam` | Bence opens Steam on the TV | [Steam Headless](https://hub.ci.computer/store/steam-headless) | Bence | run Steam on your Core and play it in a browser on a screen in the house | Bence in the TV Room; medium view of tv stand | tv stand; caption navigation |
| 15 `tv-films` | The school concert plays again | [Jellyfin](https://hub.ci.computer/store/jellyfin) | Bence | stream your own movies, shows and music to every screen in the house | Bence in the TV Room; wide view of l sectional | l sectional; caption navigation |
| 16 `tv-photos` | Bence finds the winning goal | [PhotoPrism](https://hub.ci.computer/store/photoprism) | Bence | Browse and tag pictures in a photo library on the Core. | Bence in the TV Room; medium view of room | room; caption navigation |
| 17 `west-reading` | Reka opens the history chapter | [BookLore](https://hub.ci.computer/store/booklore) | Reka | manage and read books, comics and PDFs | Reka in the West Bedroom; medium view of bookshelf | bookshelf; caption navigation |
| 18 `west-notes` | Reka writes about a character | [Obsidian](https://hub.ci.computer/store/obsidian) | Reka | the Obsidian note app in your browser; notes stay as local Markdown files | Reka in the West Bedroom; medium view of canopy bed | canopy bed; caption navigation |
| 19 `west-homework` | Two ways to solve a ratio | [AnythingLLM](https://hub.ci.computer/store/anything-llm) | Eszter | Ask a chosen local model about documents you supply. | Reka in the West Bedroom; close view of bookshelf | bookshelf; caption navigation |
| 20 `kitchen-supper` | Training changes the supper plan | [Yuvomi](https://hub.ci.computer/store/yuvomi) | Bence | a family planner with a shared calendar, tasks, shopping, meals | The kitchen; close view of fridge | fridge; caption navigation |
| 21 `kitchen-card` | Reka reads her grandmother’s card | [LibreTranslate](https://hub.ci.computer/store/libretranslate) | Reka | translate text and documents on your own Core | The kitchen; medium view of range | range; caption navigation |
| 22 `kitchen-budget` | Eszter shares the household budget | [Firefly III](https://hub.ci.computer/store/firefly-iii) | Eszter | track accounts, budgets, bills and savings goals, with rules that sort your transactions | The kitchen; medium view of counter run | counter run; caption navigation |
| 23 `garden-fountain` | A welcome for the cousins | [Home Assistant](https://hub.ci.computer/store/home-assistant) | Bence | Control compatible smart-home devices through configured integrations. | By the fountain; medium view of garden fountain | garden fountain; caption navigation |
| 24 `outro-street` | From rain gauges to history books | Setup / household context | Family | Setup or shared family context | Your turn; medium view of front door | front door; caption navigation |

## Current tour script and interaction screenshots

These views show the current copy on desktop and mobile. Before/after pairs document the existing More panel only. The other stops have caption views, not new app operations or prop animations.

### 01 · Bence and Reka take delivery

`ftue-delivery`

Bence and Reka carry the Companion Core from the front door past the piano to the Salon.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/01-mobile.jpg>) |

### 02 · Unbox the Companion Core

`ftue-unbox`

Inside: the Companion Core, a power cable, a quick-start guide and a recovery USB drive. Reka reads the guide aloud while Gabor lifts the Core out.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/02-mobile.jpg>) |

### 03 · Plug it in

`ftue-plug-in`

Gabor plugs the Core in, and Bence presses the button. It wakes and opens its own Wi-Fi network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/03-mobile.jpg>) |

### 04 · Join it from a phone

`ftue-join`

Standing by the shelf, Eszter opens the Wi-Fi settings on her phone and joins the Core’s own network. Then she chooses the home network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/04-mobile.jpg>) |

### 05 · Pick the family’s first apps

`ftue-pick`

The family chooses Hermes in the Companion Hub store. Yuvomi is for meals, and LibreOffice for documents.

**Note:** Installing apps uses the internet.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/05-mobile.jpg>) |

### 06 · A first message to the agent

`ftue-hello`

Eszter sends the agent a first message. A reply comes back from the Core.

**Agent:** Hello, Eszter. What shall we do first?

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/06-mobile.jpg>) |

### 07 · Eszter finds the pump invoice

`salon-warranty`

The pool pump starts making a noise. Eszter searches last year’s scans in Paperless-ngx on the Core and finds the installer’s invoice.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/07-mobile.jpg>) |

### 08 · Fewer ads on the weather forum

`salon-dns`

Gabor sees fewer banners on his tablet. His router points to Pi-hole on the Core, which blocks listed domains for devices using it for DNS.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/08-mobile.jpg>) |

### 09 · Half-term plans from the sofa

`salon-docs`

Eszter used Microsoft Office to plan half-term. From the sofa, she opens LibreOffice in her browser and saves the schedule on the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/09-mobile.jpg>) |

### 10 · A reply to the stonemason

`salon-draft`

Eszter supplies dates for the stonemason’s quote. With Companion Memory connected, the agent drafts her reply using a chosen local model. She checks it before sending.

**Agent:** Here is the draft reply. Please check the dates before you send it.

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/10-mobile.jpg>) |

### 11 · A breeze fools the rain gauge

`den-repos`

The rain gauge reports rain on a dry, breezy day. At the trestle table, Gabor logs the bug in Forgejo and merges his fix on the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/11-mobile.jpg>) |

### 12 · One sensor drifts off course

`den-notebook`

Gabor keeps rooftop readings in Grist. At the counter, he loads a saved copy into JupyterLab and plots them. One sensor drifts from the others.

**Note:** JupyterLab plots a saved copy of the readings kept in Grist.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/12-mobile.jpg>) |

### 13 · The agent drafts a supplier enquiry

`den-sorrel`

A sensor board fails. Gabor supplies its part name for the agent’s draft using his chosen local model. He reads and sends the supplier note himself.

**Agent:** The supplier note is ready. Read it first, and send it when it looks right.

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/13-mobile.jpg>) |

### 14 · Bence opens Steam on the TV

`tv-steam`

After school, Bence signs in with his own Valve account. With Steam Headless on the Core, he can open Steam in the TV’s browser.

**Note:** Steam needs a Valve account. A Core may lack the graphics power a game wants.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/14-mobile.jpg>) |

### 15 · The school concert plays again

`tv-films`

Bence puts on Gabor’s recording of Reka’s school concert. From the sectional, the family watches as Jellyfin streams their video from the Core to the TV.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/15-mobile.jpg>) |

### 16 · Bence finds the winning goal

`tv-photos`

Bence adds tournament pictures to PhotoPrism’s library folder on the Core and indexes them. He browses for the frame where the ball crosses the line.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/16-mobile.jpg>) |

### 17 · Reka opens the history chapter

`west-reading`

Reka’s teacher shared a history book as a PDF. Upstairs by the bookshelf, Reka opens the family’s copy in BookLore and reads the next chapter.

**Note:** BookLore fetches covers and details from the internet.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/17-mobile.jpg>) |

### 18 · Reka writes about a character

`west-notes`

On Saturday morning, Reka sits on the canopy bed and writes a character note for her class’s play. Obsidian keeps each note as a file on the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/18-mobile.jpg>) |

### 19 · Two ways to solve a ratio

`west-homework`

Reka works out the ratio on paper. Eszter attaches lesson notes in AnythingLLM and asks her chosen local model for another method. They compare answers.

**Note:** The chat model and document-processing providers are chosen separately.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/19-mobile.jpg>) |

### 20 · Training changes the supper plan

`kitchen-supper`

Training moves to Thursday. By the fridge, Bence moves the goulash to Friday in Yuvomi and updates the family shopping list to match.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/20-mobile.jpg>) |

### 21 · Reka reads her grandmother’s card

`kitchen-card`

Reka types a German line from her grandmother’s card into LibreTranslate on the Core. She checks the translation, then writes her reply by hand.

**Note:** Language models are downloaded once.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/21-mobile.jpg>) |

### 22 · Eszter shares the household budget

`kitchen-budget`

At the counter, Eszter sorts the month’s spending in Firefly III. She and Gabor check the grocery total together before they plan next week’s meals.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/22-mobile.jpg>) |

### 23 · A welcome for the cousins

`garden-fountain`

Bence wants to welcome his cousins. With compatible devices connected, he saves a Home Assistant scene for the fountain and hall lantern, ready for one tap.

**Note:** Home Assistant needs no cloud account.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/23-mobile.jpg>) |

### 24 · From rain gauges to history books

`outro-street`

Gabor’s weather station code and Reka’s history book share a home on the Companion Core downstairs.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/24-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/24-mobile.jpg>) |

### Closing

Your plans, code and books can live on Companion Core. Explore it for your family’s next project.

[See Companion Core](https://ci.computer/core)

## Ten current scene-video scripts

These scripts derive from the tour. Caption notes and per-part app labels are now included in the review export, matching the video renderer. Existing recordings and MP4s are not new renders of this copy.

### Video 01 · Half-term plans from the sofa

`kovacs-scene-01-salon-docs` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| salon-docs | Eszter used Microsoft Office to plan half-term. From the sofa, she opens LibreOffice in her browser and saves the schedule on the Core. | LibreOffice, alternative to Microsoft Office | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 02 · A breeze fools the rain gauge

`kovacs-scene-02-den-repos` · 17.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| den-repos | The rain gauge reports rain on a dry, breezy day. At the trestle table, Gabor logs the bug in Forgejo and merges his fix on the Core. | Forgejo, alternative to GitHub | — |

**CTA:** Download Companion · ci.computer/download

### Video 03 · Bence opens Steam on the TV

`kovacs-scene-03-tv-steam` · 16.27 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| tv-steam | After school, Bence signs in with his own Valve account. With Steam Headless on the Core, he can open Steam in the TV’s browser. | Steam Headless, alternative to GeForce Now | Steam needs a Valve account. A Core may lack the graphics power a game wants. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 04 · Reka opens the history chapter

`kovacs-scene-04-west-reading` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| west-reading | Reka’s teacher shared a history book as a PDF. Upstairs by the bookshelf, Reka opens the family’s copy in BookLore and reads the next chapter. | BookLore, alternative to Kindle | BookLore fetches covers and details from the internet. |

**CTA:** Download Companion · ci.computer/download

### Video 05 · Eszter finds the pump invoice

`kovacs-scene-05-salon-warranty` · 15.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| salon-warranty | The pool pump starts making a noise. Eszter searches last year’s scans in Paperless-ngx on the Core and finds the installer’s invoice. | Paperless-ngx, alternative to Evernote | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 06 · Fewer ads on the weather forum

`kovacs-scene-06-salon-dns` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| salon-dns | Gabor sees fewer banners on his tablet. His router points to Pi-hole on the Core, which blocks listed domains for devices using it for DNS. | Pi-hole, alternative to NextDNS | — |

**CTA:** Download Companion · ci.computer/download

### Video 07 · A reply to the stonemason

`kovacs-scene-07-salon-draft` · 17.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| salon-draft | Eszter supplies dates for the stonemason’s quote. With Companion Memory connected, the agent drafts her reply using a chosen local model. She checks it before sending. | Hermes | Messages pass through the chat service you choose. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 08 · One sensor drifts off course

`kovacs-scene-08-den-notebook` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| den-notebook | Gabor keeps rooftop readings in Grist. At the counter, he loads a saved copy into JupyterLab and plots them. One sensor drifts from the others. | Grist, alternative to Airtable | JupyterLab plots a saved copy of the readings kept in Grist. |

**CTA:** Download Companion · ci.computer/download

### Video 09 · The agent drafts a supplier enquiry

`kovacs-scene-09-den-sorrel` · 17.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| den-sorrel | A sensor board fails. Gabor supplies its part name for the agent’s draft using his chosen local model. He reads and sends the supplier note himself. | Hermes | Messages pass through the chat service you choose. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 10 · The school concert plays again

`kovacs-scene-10-tv-films` · 17.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| tv-films | Bence puts on Gabor’s recording of Reka’s school concert. From the sectional, the family watches as Jellyfin streams their video from the Core to the TV. | Jellyfin, alternative to Plex | — |

**CTA:** Download Companion · ci.computer/download

## Current character-ad scripts

### Eszter · kovacs-eszter

**Hook:** Half-term plans from the sofa

Eszter used Microsoft Office to plan half-term. From the sofa, she opens LibreOffice in her browser and saves the schedule on the Core.

### Gabor · kovacs-gabor

**Hook:** A breeze fools the rain gauge

The rain gauge reports rain on a dry, breezy day. At the trestle table, Gabor logs the bug in Forgejo and merges his fix on the Core.

### Bence · kovacs-bence

**Hook:** Bence opens Steam on the TV

After school, Bence signs in with his own Valve account. With Steam Headless on the Core, he can open Steam in the TV’s browser.

**On-card notes:** Steam needs a Valve account. A Core may lack the graphics power a game wants.

### Reka · kovacs-reka

**Hook:** Reka opens the history chapter

Reka’s teacher shared a history book as a PDF. Upstairs by the bookshelf, Reka opens the family’s copy in BookLore and reads the next chapter.

**On-card notes:** BookLore fetches covers and details from the internet.

## Short-film narration and captions

| Selected stop | Narration / caption | Note |
| --- | --- | --- |
| ftue-delivery | Bence and Reka carry the Companion Core from the front door past the piano to the Salon. | — |
| ftue-plug-in | Gabor plugs the Core in, and Bence presses the button. It wakes and opens its own Wi-Fi network. | — |
| ftue-hello | Eszter sends the agent a first message. A reply comes back from the Core. | Messages pass through the chat service you choose. |
| salon-docs | Eszter used Microsoft Office to plan half-term. From the sofa, she opens LibreOffice in her browser and saves the schedule on the Core. | — |
| den-repos | The rain gauge reports rain on a dry, breezy day. At the trestle table, Gabor logs the bug in Forgejo and merges his fix on the Core. | — |
| tv-steam | After school, Bence signs in with his own Valve account. With Steam Headless on the Core, he can open Steam in the TV’s browser. | Steam needs a Valve account. A Core may lack the graphics power a game wants. |
| west-reading | Reka’s teacher shared a history book as a PDF. Upstairs by the bookshelf, Reka opens the family’s copy in BookLore and reads the next chapter. | BookLore fetches covers and details from the internet. |
| outro-street | Gabor’s weather station code and Reka’s history book share a home on the Companion Core downstairs. | — |

The earlier critical audit is retained in the repository and the previous Desktop packet is archived. Current app-operation, hardware, licence and integration verification must follow the scoped claims above; these screenshots establish the local tour UI.
