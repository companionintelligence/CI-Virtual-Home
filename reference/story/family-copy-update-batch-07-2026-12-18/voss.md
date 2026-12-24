# Voss · Corner Penthouse · updated script

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Copy update complete. Existing apps, cast, scenes and controls are retained. The script and screenshots below are current local review material; published scene links and existing MP4s may still show older copy until deployment and re-rendering.

## Reference details

| Detail | Current source |
| --- | --- |
| Home | Corner Penthouse |
| Family / variant | Voss · voss |
| Illustrative construction comparison | $230,000 at the historical benchmark; not a valuation or fixed story fact. [Method](cost-reference.json). |
| Headline | One Companion Core for a law practice, a bike shop and two teens. |
| Family introduction | Esperanza runs her family-law practice from a standing desk. Takumi keeps the bike shop's books in the library nook, two floors above the shop. Anouk games in the long living room, and Yara has a bedroom of her own. One Companion Core stands on the living room console. |
| Authored script | [Source](/home/liam/devel/ci/CI-Virtual-Home/content/families/voss.json) |
| Editable copy book | [Full script](/home/liam/devel/ci/CI-Virtual-Home/copy/houses/corner-penthouse.md) |

| Person | Age / role | Work | Profile |
| --- | --- | --- | --- |
| Esperanza | 47 / parent | family-law solicitor with her own practice | Esperanza runs her family-law practice from a standing desk. She keeps client files in Nextcloud and checks her agent's summaries against the original letters. |
| Takumi | 45 / parent | runs the bike shop in the building | Takumi runs the bike shop in the building and keeps its books at the library nook's writing desk. His agent proposes consistent photo names from his list; he checks the plan, applies it and checks every file. |
| Anouk | 16 / teen | sixth form | Anouk plays from the sofa in the long living room, with a laptop in her lap. She checks off study topics in Habitica and builds playlists from the family's music files. |
| Yara | 14 / teen | secondary school | Yara has the bedroom at the end of the hall. She checks her Spanish, plans her essays and reads her book club novel with tools that each do one job on the Core. |

## Changes applied

| Audit finding | Status | Change |
| --- | --- | --- |
| voss-01 | Resolved in copy | Removed both agent names and personality fields, self-naming, profile references and naming instructions. Human and product names remain. |
| voss-02 | Resolved in copy | Takumi supplies filename/part-number pairs. The agent proposes a naming plan; Takumi approves it, applies the names himself and checks each mapping. |
| voss-03 | Resolved in copy | Anouk records practice-exam topics as Habitica To-Dos, checks completed study and reviews her game progress. Profile/day wording agrees. |
| voss-04 | Resolved in copy | Nextcloud access is scoped to its own users and folder permissions. Esperanza connects only the chosen client folder and checks summaries against originals; chat disclosure remains. |
| voss-05 | Resolved in copy | The sisters open the shared slides through a configured document host and review their talk together. File sharing and host setup remain verification tasks. |
| voss-06 | Resolved in copy | Kept Yara arranging essay notes; the note now scopes tldraw licensing to the deployed hostname and build. No universal paid requirement is claimed. |
| voss-07 | Resolved in copy | Kept the character-description workflow and Anouk redrawing her favorite result. Added compatible GPU/model/workflow requirements without speed or quality promises. |
| voss-08 | Resolved in copy | Yara imports a compatible ebook file she can use for book club. No automatic transfer from prior purchases or file-conversion workflow is promised; external metadata note remains. |
| voss-09 | Resolved in copy | Closing invites exploring Companion Core for practice, shop and schoolwork, matching its existing button and destination. |
| B7-SH-01 | Resolved in copy | Removed digital names and personas from profiles, dialogue, captions and detail records while preserving attribution and operational limits. |
| B7-SH-02 | Resolved in copy | Clarified supplied inputs, reviewed outputs, app permissions, imports, document-host connection and configured model/device setup. |
| B7-SH-03 | Resolved in copy | Aligned the Core invitation with the existing See Companion Core label and URL. |
| B7-SH-04 | Resolved in copy | Tour source drives refreshed scene/ad/film scripts. Desktop/mobile captures retain all 22 existing More panels; they establish text expansion only. Hidden steps/fact were reviewed. |

Operational verification still needed; it is not established by a caption or detail panel.

- Nextcloud users/sharing, connected document host and shared-file permissions, tldraw deployment licence, compatible GPU/model/workflow, ebook import, agent/model access, storage and notification routes remain setup verification tasks.
- Existing apps, cast, routes, camera metadata, popup kinds, detail presence/step counts and CTA are retained. New exports and stills do not establish new video/audio masters or app execution.

## Fixed details at each stop

Person labels use authored member IDs where present. Names marked (caption) identify people named in the copy; Shared / unassigned preserves legacy narration without adding runtime attribution.

| Stop | Headline | App | Person | Use | Scene description | Active element |
| --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | A parcel below the long stair | Setup / household context | Takumi (caption) | Setup or shared family context | First run; wide view of front door | front door; caption navigation |
| 02 `ftue-unbox` | What the parcel holds | Setup / household context | Anouk / Yara (caption) | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 03 `ftue-plug-in` | The Core wakes on the console | Setup / household context | Esperanza (caption) | Setup or shared family context | First run; close view of core | core; caption navigation |
| 04 `ftue-join` | Takumi joins from his phone | Setup / household context | Takumi (caption) | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 05 `ftue-pick` | Esperanza and Takumi pick agents | [Nextcloud](https://hub.ci.computer/store/nextcloud), [BookStack](https://hub.ci.computer/store/bookstack), [Grist](https://hub.ci.computer/store/grist) | Esperanza / Takumi (caption) | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 06 `ftue-hello` | Esperanza sends a first message | [Hermes](https://hub.ci.computer/store/ci-hermes) | Esperanza | an agent that connects to chat apps, email and more from one self-hosted app | First run; medium view of core | core; More expands story text |
| 07 `living-start` | Checks on the bike shop website | [Uptime Kuma](https://hub.ci.computer/store/uptime-kuma) | Shared / unassigned | watch your sites and services and get an alert when one goes down | The long living room; close view of core | core; More expands story text |
| 08 `living-house-book` | A wheel delivery before opening | [BookStack](https://hub.ci.computer/store/bookstack) | Shared / unassigned | write a wiki or a set of manuals in books, chapters and pages | The long living room; close view of ladder shelf | ladder shelf; More expands story text |
| 09 `living-playlist` | Concept art by the hearth | [ComfyUI](https://hub.ci.computer/store/comfyui) | Anouk | generate images with configured workflows on a compatible AMD GPU | The long living room; medium view of fireplace | fireplace; More expands story text |
| 10 `living-game` | The match starts on the sofa | [Steam Headless](https://hub.ci.computer/store/steam-headless) | Anouk | run a Steam session on your Core and stream it to a home browser | The long living room; medium view of mid century sofa | mid century sofa; More expands story text |
| 11 `living-sunday` | Spring service reminders | [Keila](https://hub.ci.computer/store/keila) | Takumi | send newsletters and email campaigns from your own Core | The long living room; wide view of mid century sofa | mid century sofa; More expands story text |
| 12 `kitchen-pantry` | Dinner chosen in turn | [KitchenOwl](https://hub.ci.computer/store/kitchenowl) | Shared / unassigned | a shared grocery list, recipe book, meal planner and expense tracker for the household | The kitchen; close view of fridge | fridge; More expands story text |
| 13 `kitchen-stock` | Takumi plans the parts order | [Grist](https://hub.ci.computer/store/grist) | Takumi | a spreadsheet-database stored as a SQLite file you can copy | The kitchen; medium view of range | range; More expands story text |
| 14 `kitchen-translate` | Two lines to rewrite | [LibreTranslate](https://hub.ci.computer/store/libretranslate) | Yara | translate text and documents on your own Core | The kitchen; close view of breakfast bar | breakfast bar; More expands story text |
| 15 `kitchen-draft` | Esperanza checks the summary | [Companion Memory](https://hub.ci.computer/store/ci-memory) | Esperanza | provide agents with context from sources you choose to connect | The kitchen; close view of sink run | sink run; More expands story text |
| 16 `nook-invoice` | Invoicing the repairs | [Invio](https://hub.ci.computer/store/invio) | Takumi | create and share invoices with client links | Takumi's writing desk; medium view of writing desk | writing desk; More expands story text |
| 17 `nook-tags` | A due date on every repair | [Vikunja](https://hub.ci.computer/store/vikunja) | Takumi | lists, boards and calendars for tasks, with reminders and recurring jobs | Takumi's writing desk; close view of ladder shelf | ladder shelf; More expands story text |
| 18 `nook-warranty` | Is the frame under warranty? | [Papra](https://hub.ci.computer/store/papra) | Takumi | archive the receipts, warranties and contracts you rarely look at | Takumi's writing desk; medium view of ladder shelf | ladder shelf; More expands story text |
| 19 `nook-order` | Takumi checks the photo names | [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Takumi | use an agent to prepare a photo naming plan from supplied filenames and part numbers | Takumi's writing desk; close view of writing desk | writing desk; More expands story text |
| 20 `room-quests` | Study topics, game progress | [Habitica](https://hub.ci.computer/store/habitica) | Anouk | turn completed habits, daily tasks and to-dos into game progress | Anouk's room; close view of room | room; More expands story text |
| 21 `room-subscriptions` | Reminders before each renewal | [Wallos](https://hub.ci.computer/store/wallos) | Anouk | record subscriptions and set renewal reminders | Anouk's room; medium view of room | room; More expands story text |
| 22 `office-letter` | The supplier letter, redrafted | [ONLYOFFICE Desktop Editors](https://hub.ci.computer/store/onlyoffice) | Esperanza | write documents, spreadsheets and slides in a browser-accessed desktop session | Esperanza's standing desk; wide view of standing desk | standing desk; More expands story text |
| 23 `office-bundle` | The exhibits go in her order | [Stirling-PDF](https://hub.ci.computer/store/stirling-pdf) | Esperanza | merge, split, compress and convert PDFs on your own Core | Esperanza's standing desk; medium view of room | room; More expands story text |
| 24 `office-folders` | One Nextcloud, two folders | [Nextcloud](https://hub.ci.computer/store/nextcloud) | Esperanza | store and sync files on the Core with configurable account and sharing permissions | Esperanza's standing desk; medium view of ladder shelf | ladder shelf; More expands story text |
| 25 `yara-essay` | Yara plans her history essay | [tldraw](https://hub.ci.computer/store/tldraw) | Yara | a shared whiteboard on an infinite canvas | Yara's room; medium view of headboard bed | headboard bed; More expands story text |
| 26 `yara-slides` | Two laptops, one set of slides | [Collabora Online](https://hub.ci.computer/store/collabora-online) | Yara | coedit documents, spreadsheets and presentations through a configured document host | Yara's room; wide view of room | room; More expands story text |
| 27 `terrace-read` | Book club out on the terrace | [BookLore](https://hub.ci.computer/store/booklore) | Yara | manage and read books, comics and PDFs with automatic covers and metadata | Out on the terrace; medium view of loungers | loungers; More expands story text |
| 28 `outro-street` | Two businesses and two teenagers | Setup / household context | Esperanza / Takumi / Anouk / Yara (caption) | Setup or shared family context | Your turn; wide view of street | street; caption navigation |

## Current tour script and interaction screenshots

These views show the current copy on desktop and mobile. Before/after pairs document the existing More panel only. The other stops have caption views, not new app operations or prop animations.

### 01 · A parcel below the long stair

`ftue-delivery`

The courier leaves a parcel at the foot of the long stair. Takumi carries it up to the terrace and through the front door.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/01-mobile.jpg>) |

### 02 · What the parcel holds

`ftue-unbox`

Anouk slits the tape. Yara lifts out the Companion Core, a power cable, a quick-start guide and a recovery USB drive.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/02-mobile.jpg>) |

### 03 · The Core wakes on the console

`ftue-plug-in`

Esperanza plugs in the Companion Core on the living room console. It wakes and opens its own Wi-Fi network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/03-mobile.jpg>) |

### 04 · Takumi joins from his phone

`ftue-join`

Takumi joins the Core's own network from his phone, then picks the family's home network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/04-mobile.jpg>) |

### 05 · Esperanza and Takumi pick agents

`ftue-pick`

In the Companion Hub store, Esperanza picks Hermes and Takumi picks OpenClaw. Companion Memory comes along, with Nextcloud, BookStack and Grist. Then they walk away.

**Note:** Installing apps uses the internet.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/05-mobile.jpg>) |

### 06 · Esperanza sends a first message

`ftue-hello`

Esperanza sends Hermes a greeting. The reply arrives from the Core on the living room console, along the hall from her standing desk.

**Agent:** Hello, Esperanza. What would you like to draft?

**Note:** Messages pass through the chat service you choose.

| Detail | Copy |
| --- | --- |
| Before | Esperanza wrote reminders and replies herself in the apps she used. |
| After | Hermes replies through Esperanza's chosen messaging service while running on the Core. The chat service still carries those messages. |
| Steps | Choose Hermes in the Companion Hub store → Connect the messaging account Esperanza chooses → Send a first message and read the reply |
| Fact | Hermes runs as a self-hosted messaging agent. The chosen chat service carries messages between Esperanza and the agent. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/06-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/06-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/06-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/06-mobile-more.jpg>) |

### 07 · Checks on the bike shop website

`living-start`

Uptime Kuma checks the bike shop's website from the Core on a schedule. A configured notification route alerts the family when a check fails.

**Note:** Alerts need a configured notification route.

| Detail | Copy |
| --- | --- |
| Before | The family previously learned the shop site was unavailable when a customer contacted them. |
| After | Uptime Kuma checks the shop URL at the chosen interval. Its configured notification route alerts the family when a check fails. |
| Steps | Add the bike shop's website as a monitor → Choose how often the Core checks it → Set the notification route and recipients |
| Fact | Uptime Kuma performs scheduled checks and can notify selected recipients through configured notification services. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/07-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/07-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/07-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/07-mobile-more.jpg>) |

### 08 · A wheel delivery before opening

`living-house-book`

The courier has six wheels for the bike shop and the wrong door. Upstairs, the family opens the building manual in BookStack and reads out directions to the yard.

| Detail | Copy |
| --- | --- |
| Before | The fridge note and an old Confluence page gave different delivery entrances, so drivers sometimes rang the wrong door. |
| After | The BookStack manual keeps flat and shop directions in separate chapters. The family reads the checked shop entrance to the courier. |
| Steps | Record the shop's delivery entrance in its chapter → Keep the courier's number with the delivery directions → Check the entrance before calling the driver |
| Fact | BookStack organizes reference material into books, chapters and pages with search and version history. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/08-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/08-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/08-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/08-mobile-more.jpg>) |

### 09 · Concept art by the hearth

`living-playlist`

By the hearth, Anouk enters a character description into her configured ComfyUI workflow on the Core. She redraws her favorite of three sketches in her game notes.

**Note:** Needs compatible GPU access, model files and a configured local workflow.

| Detail | Copy |
| --- | --- |
| Before | Anouk used Midjourney prompts for character sketches, with the results saved in that service. |
| After | Her configured ComfyUI workflow generates sketches on the Core. Anouk saves a favorite with her game notes and redraws it herself. |
| Steps | Choose a configured local workflow and write the character description → Run the workflow and compare its sketches → Save a favorite with her game notes and redraw it |
| Fact | ComfyUI generates images with configured workflows. This package needs compatible AMD GPU access and downloaded model files. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/09-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/09-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/09-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/09-mobile-more.jpg>) |

### 10 · The match starts on the sofa

`living-game`

Anouk's game runs on the Core, and her laptop shows it in a browser tab. She signs in with her own Valve account.

**Note:** Steam needs a Valve account. A Core may lack the graphics power a game wants.

| Detail | Copy |
| --- | --- |
| Before | Anouk ran Steam and downloaded her games directly onto the laptop she used on the sofa. |
| After | Steam Headless hosts her session on the Core for her laptop's browser. Her account and game library remain with Valve. |
| Steps | Sign in using Anouk's own Valve account → Launch Steam Headless in her laptop's browser → Choose a compatible game from her library |
| Fact | Steam Headless streams a Core-hosted Steam session to a browser. Valve accounts and each game's hardware requirements still apply. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/10-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/10-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/10-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/10-mobile-more.jpg>) |

### 11 · Spring service reminders

`living-sunday`

Takumi uses Keila to write a spring reminder for customers whose bikes are due for a service. He sends it through an outside mail provider.

**Note:** Delivery depends on the mail provider.

| Detail | Copy |
| --- | --- |
| Before | Takumi's shop notes went to every customer, regardless of when a bike was due for service. |
| After | Keila stores the list on the Core. Takumi selects customers whose bikes are due and sends their reminder through the outside mail provider. |
| Steps | Select the customers whose bikes are due → Write and check the spring service reminder → Send it through the configured mail provider |
| Fact | Keila manages mailing lists and campaigns on the Core; an outside mail provider handles delivery. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/11-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/11-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/11-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/11-mobile-more.jpg>) |

### 12 · Dinner chosen in turn

`kitchen-pantry`

The family takes turns choosing dinner, then adds the meals to KitchenOwl on the Core. They build the shopping list from the plan.

| Detail | Copy |
| --- | --- |
| Before | Dinner choices were left until six, while the shopping list had been written without a meal plan. |
| After | The family agrees who chooses each night's dinner. KitchenOwl holds their meal plan and the shopping list they build from it. |
| Steps | Agree who chooses each night's meal → Add those meals to the weekly plan → Build and check the shopping list from the recipes |
| Fact | KitchenOwl combines shared shopping lists, recipes, meal planning and expense tracking for a household. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/12-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/12-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/12-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/12-mobile-more.jpg>) |

### 13 · Takumi plans the parts order

`kitchen-stock`

Takumi counts inner tubes and brake pads at the shop on Friday. Back in the kitchen, he enters the counts in Grist for Saturday's order.

| Detail | Copy |
| --- | --- |
| Before | Takumi kept the shop's stock counts in Airtable, separate from the list used to place orders. |
| After | Grist stores Takumi's entered counts and order list together on the Core. He uses the recorded stock levels to plan what to buy. |
| Steps | Count the tubes, chains and brake pads → Enter the counts into the stock table → Use the low counts to write Saturday's order |
| Fact | Grist combines spreadsheet tables and Python formulas, with documents stored as portable SQLite files. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/13-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/13-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/13-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/13-mobile-more.jpg>) |

### 14 · Two lines to rewrite

`kitchen-translate`

At the breakfast bar, Yara types her Spanish paragraph into LibreTranslate. Reading the English translation back, she spots two lines to rewrite.

**Note:** Needs the required language models downloaded to the Core.

| Detail | Copy |
| --- | --- |
| Before | Yara checked the meaning of her own Spanish homework by translating it with DeepL. |
| After | LibreTranslate gives Yara an English reading of her Spanish on the Core. She compares it with her intended meaning and rewrites the unclear lines. |
| Steps | Write the Spanish paragraph herself → Translate it into English with LibreTranslate → Review the meaning and rewrite the unclear Spanish |
| Fact | LibreTranslate translates text and documents locally after the required language models are downloaded. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/14-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/14-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/14-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/14-mobile-more.jpg>) |

### 15 · Esperanza checks the summary

`kitchen-draft`

Esperanza asks her agent to summarize letters from the client folder she connected to Companion Memory. In the kitchen, she checks every line against the originals.

**Note:** Messages pass through the chat service you choose.

| Detail | Copy |
| --- | --- |
| Before | Esperanza read each client letter and wrote the first summary herself. |
| After | The agent drafts from the connected folder. Esperanza checks every line against the letters before using the summary in her work. |
| Steps | Connect only the client folder chosen for this summary → Ask the agent to draft a first summary → Check every line against the original letters before use |
| Fact | Companion Memory supplies context from sources the owner connects. Esperanza's agent drafts; she checks the summary against the originals. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/15-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/15-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/15-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/15-mobile-more.jpg>) |

### 16 · Invoicing the repairs

`nook-invoice`

Takumi used FreshBooks for bike repairs. At his desk, he turns today’s repair tags into invoices with Invio on his Core.

**Note:** Client links only work for people who can reach the Core.

| Detail | Copy |
| --- | --- |
| Before | Repair invoices were made in FreshBooks, while each bike's history stayed in a separate notebook. |
| After | Invio stores each invoice on the Core. Takumi prints it for the customer at the counter. |
| Steps | Read the day's repair tags → Create an invoice for each repaired bike → Print the invoice for the customer |
| Fact | Invio creates invoices and client links. A customer can open a link only if they can reach the Core. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/16-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/16-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/16-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/16-mobile-more.jpg>) |

### 17 · A due date on every repair

`nook-tags`

Each repair gets a task in Vikunja on the Core with the pick-up date. When a customer calls, Takumi reads the date from the list.

**Note:** Reminder delivery needs a configured channel.

| Detail | Copy |
| --- | --- |
| Before | Pickup dates lived on paper tags and in Takumi's memory. An overdue repair became clear when its customer called. |
| After | Each repair has a Vikunja task on the Core with its pickup date. Takumi can read that date back when a customer calls. |
| Steps | Create a task for each bike repair → Set its pickup date and any reminder → Mark it complete when the bike goes home |
| Fact | Vikunja organizes tasks in lists, boards and calendars, with configurable due dates, reminders and recurring tasks. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/17-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/17-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/17-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/17-mobile-more.jpg>) |

### 18 · Is the frame under warranty?

`nook-warranty`

A customer calls about a bike frame. Takumi opens the warranty card he scanned into Papra and checks the date on the receipt beside it.

| Detail | Copy |
| --- | --- |
| Before | The shop kept paper warranties in a shoebox and scans in Evernote, where the right heading was hard to remember. |
| After | Papra holds each scanned warranty card with its receipt on the Core. Takumi retrieves both and checks the dates during the customer's call. |
| Steps | Scan the warranty card after a bike sale → Keep its receipt with the card in Papra → Find both documents and check the dates |
| Fact | Papra archives receipts, warranties and contracts for later retrieval. Takumi reads the documents to answer the customer's question. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/18-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/18-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/18-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/18-mobile-more.jpg>) |

### 19 · Takumi checks the photo names

`nook-order`

Takumi gives OpenClaw original filenames and matching part numbers for one folder. He checks the naming plan, renames the files and checks each before listing.

**Agent:** The naming plan is ready. Please check every pair before renaming the files.

| Detail | Copy |
| --- | --- |
| Before | The shop's photos kept camera filenames, and Takumi worked through the product numbers before renaming them. |
| After | OpenClaw proposes names from Takumi's filenames and matching part numbers. He approves the plan, renames the files and checks each result before listing. |
| Steps | Pair each original filename with its part number → Ask for a naming plan and check every proposed name → Rename the files and check every result before listing |
| Fact | OpenClaw prepares a naming plan from the filenames and part numbers Takumi supplies. He applies and checks the changes. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/19-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/19-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/19-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/19-mobile-more.jpg>) |

### 20 · Study topics, game progress

`room-quests`

Anouk adds a To-Do in Habitica for each practice exam topic. From her bed, she marks topics complete and checks her level.

| Detail | Copy |
| --- | --- |
| Before | Anouk used Habitify to record her study habits. |
| After | Anouk keeps exam topics as Habitica To-Dos on the Core. She checks off completed work and reviews her level on Sunday. |
| Steps | Add a To-Do for each practice exam topic → Mark the topic complete after studying it → Review the level at the end of the week |
| Fact | Habitica uses Habits, Dailies and To-Dos for tasks; completed work earns game rewards. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/20-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/20-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/20-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/20-mobile-more.jpg>) |

### 21 · Reminders before each renewal

`room-subscriptions`

Anouk records her game and music subscriptions and renewal dates in Wallos. A reminder helps her decide what to keep before each renewal.

**Note:** Reminders need a configured notification channel.

| Detail | Copy |
| --- | --- |
| Before | Anouk's subscriptions were listed in Rocket Money, but she still lost track of some renewal dates. |
| After | Anouk enters subscription dates in Wallos on the Core and configures reminders. She reviews them before deciding which subscriptions to keep. |
| Steps | Enter each subscription and renewal date → Choose and configure a reminder delivery channel → Read reminders and decide what to keep |
| Fact | Wallos tracks entered subscriptions and renewal dates and can send reminders through a configured channel. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/21-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/21-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/21-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/21-mobile-more.jpg>) |

### 22 · The supplier letter, redrafted

`office-letter`

Esperanza redrafts the shop's supplier letter in ONLYOFFICE Desktop Editors on the Core, at the standing desk. Takumi reads the final copy there before it goes.

| Detail | Copy |
| --- | --- |
| Before | The supplier letter had separate Microsoft Office copies on two laptops, making the current draft harder to identify. |
| After | ONLYOFFICE Desktop Editors opens the saved letter in a browser session from the Core. Esperanza redrafts it, then saves it for Takumi. |
| Steps | Open the saved letter in the browser session → Redraft the paragraphs she wants to change → Save the draft for Takumi's review |
| Fact | ONLYOFFICE Desktop Editors provides document, spreadsheet and presentation tools through a browser-accessed desktop session. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/22-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/22-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/22-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/22-mobile-more.jpg>) |

### 23 · The exhibits go in her order

`office-bundle`

Before tomorrow's filing, Esperanza merges exhibit PDFs in Stirling-PDF following her paper index. At the standing desk, she checks the finished bundle against it.

| Detail | Copy |
| --- | --- |
| Before | Exhibit PDFs went through Smallpdf as separate uploads before Esperanza assembled the bundle. |
| After | Stirling-PDF merges the exhibits on the Core in her index order. Esperanza checks the completed bundle against the index. |
| Steps | Lay the paper index beside the keyboard → Merge the PDFs in the index's order → Check the finished bundle against the index |
| Fact | Stirling-PDF merges, splits, compresses and converts PDFs. Esperanza sets the order and checks the resulting bundle. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/23-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/23-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/23-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/23-mobile-more.jpg>) |

### 24 · One Nextcloud, two folders

`office-folders`

Esperanza opens the practice's client folder in Nextcloud beside the ladder shelf. The shop's papers have a separate folder.

**Note:** Nextcloud users and folder permissions control access.

| Detail | Copy |
| --- | --- |
| Before | The practice stored client files in Dropbox, while shop papers used the same sign-in. |
| After | Nextcloud holds separate practice and shop folders. Different accounts and sharing permissions determine who can open them. |
| Steps | Create separate practice and shop folders → Check which Nextcloud users can open each folder → Open the client's folder and confirm who has access |
| Fact | Nextcloud can store and sync files. Access depends on accounts and configured sharing permissions. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/24-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/24-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/24-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/24-mobile-more.jpg>) |

### 25 · Yara plans her history essay

`yara-essay`

Yara gives each cause its own note on a tldraw board. She moves the notes around until she knows which point to make first.

**Note:** License requirements depend on the hostname and deployed build.

| Detail | Copy |
| --- | --- |
| Before | Yara's paper essay notes curled at the edges and came loose from the wall. |
| After | Yara keeps essay notes on a tldraw board on the Core. She moves the causes around to plan her argument. |
| Steps | Make a note for each cause → Arrange the notes into the argument's order → Use the board to guide the essay |
| Fact | This tldraw package can keep board files on the Core. Its hostname and deployed build affect applicable licensing requirements. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/25-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/25-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/25-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/25-mobile-more.jpg>) |

### 26 · Two laptops, one set of slides

`yara-slides`

Yara and Anouk open their shared slides in Collabora Online through the connected document host. They edit from two laptops and read the talk through together.

**Note:** Coediting needs a configured document host and shared access to the file.

| Detail | Copy |
| --- | --- |
| Before | Yara and Anouk worked on their class slides in Google Workspace and passed versions back and forth by message. |
| After | With the document host connected, Collabora Online opens the same slides for both laptops. Yara and Anouk edit together and review the talk. |
| Steps | Open the shared slides through the configured document host → Edit each person's part from their own laptop → Read the complete talk together before Monday |
| Fact | Collabora Online coedits documents through a connected document host. Sharing permissions determine who can open and edit the file. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/26-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/26-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/26-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/26-mobile-more.jpg>) |

### 27 · Book club out on the terrace

`terrace-read`

Yara imports a compatible ebook file for her book club's novel into BookLore on the Core. She reads it on the terrace.

**Note:** BookLore fetches covers and details from outside.

| Detail | Copy |
| --- | --- |
| Before | Yara kept earlier book club purchases in her Apple Books library. |
| After | Yara imports a compatible ebook file into BookLore's Core library and reads it in her browser wherever the home Wi-Fi reaches. |
| Steps | Import a compatible ebook file she can use → Open the book in her laptop's browser → Continue reading on the terrace over home Wi-Fi |
| Fact | BookLore manages and reads compatible ebooks, comics and PDFs. Cover and metadata lookups can contact outside services. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/27-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/27-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/27-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/27-mobile-more.jpg>) |

### 28 · Two businesses and two teenagers

`outro-street`

The Companion Core upstairs holds Takumi's invoices, Esperanza's client folders and the slides Yara and Anouk made together.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/28-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/voss/28-mobile.jpg>) |

### Closing

Explore Companion Core for your practice, bike shop and family schoolwork at home.

[See Companion Core](https://ci.computer/core)

## Ten current scene-video scripts

These scripts derive from the tour. Caption notes and per-part app labels are now included in the review export, matching the video renderer. Existing recordings and MP4s are not new renders of this copy.

### Video 01 · The match starts on the sofa

`voss-scene-01-living-game` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-game | Anouk's game runs on the Core, and her laptop shows it in a browser tab. She signs in with her own Valve account. | Steam Headless, alternative to GeForce Now | Steam needs a Valve account. A Core may lack the graphics power a game wants. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 02 · Esperanza checks the summary

`voss-scene-02-kitchen-draft` · 17.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-draft | Esperanza asks her agent to summarize letters from the client folder she connected to Companion Memory. In the kitchen, she checks every line against the originals. | Companion Memory | Messages pass through the chat service you choose. |

**CTA:** Download Companion · ci.computer/download

### Video 03 · Invoicing the repairs

`voss-scene-03-nook-invoice` · 15.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| nook-invoice | Takumi used FreshBooks for bike repairs. At his desk, he turns today’s repair tags into invoices with Invio on his Core. | Invio, alternative to FreshBooks | Client links only work for people who can reach the Core. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 04 · Book club out on the terrace

`voss-scene-04-terrace-read` · 15.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| terrace-read | Yara imports a compatible ebook file for her book club's novel into BookLore on the Core. She reads it on the terrace. | BookLore, alternative to Apple Books | BookLore fetches covers and details from outside. |

**CTA:** Download Companion · ci.computer/download

### Video 05 · Concept art by the hearth

`voss-scene-05-living-playlist` · 17.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-playlist | By the hearth, Anouk enters a character description into her configured ComfyUI workflow on the Core. She redraws her favorite of three sketches in her game notes. | ComfyUI, alternative to Midjourney | Needs compatible GPU access, model files and a configured local workflow. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 06 · Spring service reminders

`voss-scene-06-living-sunday` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-sunday | Takumi uses Keila to write a spring reminder for customers whose bikes are due for a service. He sends it through an outside mail provider. | Keila, alternative to Mailchimp | Delivery depends on the mail provider. |

**CTA:** Download Companion · ci.computer/download

### Video 07 · Takumi plans the parts order

`voss-scene-07-kitchen-stock` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-stock | Takumi counts inner tubes and brake pads at the shop on Friday. Back in the kitchen, he enters the counts in Grist for Saturday's order. | Grist, alternative to Airtable | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 08 · Two lines to rewrite

`voss-scene-08-kitchen-translate` · 15.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-translate | At the breakfast bar, Yara types her Spanish paragraph into LibreTranslate. Reading the English translation back, she spots two lines to rewrite. | LibreTranslate, alternative to DeepL | Needs the required language models downloaded to the Core. |

**CTA:** Download Companion · ci.computer/download

### Video 09 · A due date on every repair

`voss-scene-09-nook-tags` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| nook-tags | Each repair gets a task in Vikunja on the Core with the pick-up date. When a customer calls, Takumi reads the date from the list. | Vikunja, alternative to Todoist | Reminder delivery needs a configured channel. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 10 · Is the frame under warranty?

`voss-scene-10-nook-warranty` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| nook-warranty | A customer calls about a bike frame. Takumi opens the warranty card he scanned into Papra and checks the date on the receipt beside it. | Papra, alternative to Evernote | — |

**CTA:** Download Companion · ci.computer/download

## Current character-ad scripts

### Esperanza · voss-esperanza

**Hook:** Esperanza checks the summary

Esperanza asks her agent to summarize letters from the client folder she connected to Companion Memory. In the kitchen, she checks every line against the originals.

**On-card notes:** Messages pass through the chat service you choose.

### Takumi · voss-takumi

**Hook:** Invoicing the repairs

Takumi used FreshBooks for bike repairs. At his desk, he turns today’s repair tags into invoices with Invio on his Core.

**On-card notes:** Client links only work for people who can reach the Core.

### Anouk · voss-anouk

**Hook:** The match starts on the sofa

Anouk's game runs on the Core, and her laptop shows it in a browser tab. She signs in with her own Valve account.

**On-card notes:** Steam needs a Valve account. A Core may lack the graphics power a game wants.

### Yara · voss-yara

**Hook:** Book club out on the terrace

Yara imports a compatible ebook file for her book club's novel into BookLore on the Core. She reads it on the terrace.

**On-card notes:** BookLore fetches covers and details from outside.

## Short-film narration and captions

| Selected stop | Narration / caption | Note |
| --- | --- | --- |
| ftue-plug-in | Esperanza plugs in the Companion Core on the living room console. It wakes and opens its own Wi-Fi network. | — |
| ftue-join | Takumi joins the Core's own network from his phone, then picks the family's home network. | — |
| ftue-hello | Esperanza sends Hermes a greeting. The reply arrives from the Core on the living room console, along the hall from her standing desk. | Messages pass through the chat service you choose. |
| living-game | Anouk's game runs on the Core, and her laptop shows it in a browser tab. She signs in with her own Valve account. | Steam needs a Valve account. A Core may lack the graphics power a game wants. |
| kitchen-draft | Esperanza asks her agent to summarize letters from the client folder she connected to Companion Memory. In the kitchen, she checks every line against the originals. | Messages pass through the chat service you choose. |
| nook-invoice | Takumi used FreshBooks for bike repairs. At his desk, he turns today’s repair tags into invoices with Invio on his Core. | Client links only work for people who can reach the Core. |
| terrace-read | Yara imports a compatible ebook file for her book club's novel into BookLore on the Core. She reads it on the terrace. | BookLore fetches covers and details from outside. |
| outro-street | The Companion Core upstairs holds Takumi's invoices, Esperanza's client folders and the slides Yara and Anouk made together. | — |

The earlier critical audit is retained in the repository and the previous Desktop packet is archived. Current app-operation, hardware, licence and integration verification must follow the scoped claims above; these screenshots establish the local tour UI.
