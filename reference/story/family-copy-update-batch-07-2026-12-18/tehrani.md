# Tehrani · City One-Bedroom · updated script

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Copy update complete. Existing apps, cast, scenes and controls are retained. The script and screenshots below are current local review material; published scene links and existing MP4s may still show older copy until deployment and re-rendering.

## Reference details

| Detail | Current source |
| --- | --- |
| Home | City One-Bedroom |
| Family / variant | Tehrani · tehrani |
| Illustrative construction comparison | $100,000 at the historical benchmark; not a valuation or fixed story fact. [Method](cost-reference.json). |
| Headline | A stationery shop below, a reporter's desk above, one Companion Core. |
| Family introduction | Nasrin runs the stationery shop on the ground floor of their building. Saeed reports from the Desk Nook upstairs, with the Companion Core on his desk. One Core serves them both. |
| Authored script | [Source](/home/liam/devel/ci/CI-Virtual-Home/content/families/tehrani.json) |
| Editable copy book | [Full script](/home/liam/devel/ci/CI-Virtual-Home/copy/houses/city-one-bed.md) |

| Person | Age / role | Work | Profile |
| --- | --- | --- | --- |
| Nasrin | 41 / partner | runs a stationery shop in the building | Nasrin runs the stationery shop below the apartment, keeping its books on the sofa. She supplies invoice details, checks the agent's draft and saves it herself. |
| Saeed | 37 / partner | freelance reporter | Saeed reports from the Desk Nook, where the Core sits on his desk. He supplies selected story text to the agent and checks its list of uncited claims against his sources. |

## Changes applied

| Audit finding | Status | Change |
| --- | --- | --- |
| tehrani-01 | copy-updated | Removed both companion name/personality records and personal identities throughout profiles, dialogue, captions, detail text/steps and author notes. Replaced the naming instruction with the chosen messaging connection. Nasrin supplies invoice details, checks the draft and saves it herself; operational settings and attribution IDs remain. |
| tehrani-02 | claim-scoped | Saeed now supplies selected story text instead of assuming automatic MCP access from a story name. His job, profile, caption and detail consistently list uncited claims for his own source check. The vault step specifies persisted storage and the original chat-service note remains. |
| tehrani-03 | claim-scoped | Backup copy specifies selected invoice exports/notes, accessible source folders, the connected existing disk and enabled backup encryption on the Friday job. Capability, note and all detail fields no longer imply automatic protection of every app database or a configured job from installation alone. |
| tehrani-04 | claim-scoped | draw.io detail now describes Saeed manually saving to his chosen persistent folder and checking the minutes. Inkscape caption/note/detail specify Nasrin's deliberate save location, replacing the unverified Core-storage promise. Both editor tasks and all scenes remain. |
| tehrani-05 | claim-scoped | Replaced the universal every-email hook with rows for Nasrin to check. The configured flow, connected mailbox/table, mapped fields and publication are explicit in concise copy; Nasrin still reviews and corrects the result. No table app, automatic stock reconciliation or integration metadata was added. |
| tehrani-06 | claim-scoped | Vikunja uses an explicit first Sunday, two-week recurrence and selected reminder; no external delivery is presumed. Wallos uses entered renewal dates and enabled delivery settings, with its logo-fetch disclosure unchanged. Baikal uses both connected phone calendar clients over home Wi-Fi. |
| tehrani-07 | metadata-corrected | Removed obsolete signing and historical allocation annotations, replacing them with boundaries for the actual tasks. The ride day line now matches logging the interview ride at the street door. Existing IDs, actors and scenes are unchanged. |
| tehrani-08 | copy-updated | Closing now invites seeing how Companion Core fits the shop/reporting household, matching the exact unchanged See Companion Core label and URL. The engine supplies the signoff. |
| B7-SH-01 | copy-updated | Removed all personal agent identities/personality fields and prose while retaining human/product names, bounded jobs/limits, runtime/voice/memory and protected IDs. No legitimate ingredient or flower wording was removed. |
| B7-SH-02 | claim-scoped | Scoped supplied story/order inputs, accessible backups, manual file saving, flow connections, reminders and calendar clients. Also narrowed podcast continuation to compatible connected players, FreshRSS inputs to available feeds, and HomeHub planning to manually maintained notes/lists. Original disclosures remain unchanged. |
| B7-SH-03 | copy-updated | Aligned the closing invitation with the existing Core hardware CTA, preserving its exact label and destination. |
| B7-SH-04 | claim-scoped | Reviewed all 23 full detail records, including source-only steps/facts, and revised affected claims. Preserved every detail's presence and original step count, existing More/phone controls, shared room narration and warm named setup/outro. No app-operation or audiovisual proof is asserted. |

Operational verification still needed; it is not established by a caption or detail panel.

- pnpm run story:validate -- tehrani passed: 29 beats, 203 spoken film words, 0 errors, 0 review, 0 warnings.
- Protected metadata matches /tmp/ci-batch07-copy-before.json: house/slug/fictional, cast identity/roles/work/archetypes, chapter/beat order and IDs, attribution, app/service/with metadata, anchors/cameras/emphasis, film flags, phone controls and CTA. Exact chip arrays and all 23 detail step counts are unchanged.
- All original popup disclosures are unchanged. Popup/detail/sentence/day/author-note budgets pass. Both agent name/personality keys and all legacy identity prose are gone; unaffected sound copy was retained.
- The supplied-text approach removes the assumed vault-access route; no MCP connection was configured. Model/provider choice, backup source/destination access and encryption job, persistent save folders, mailbox/table flow, reminder delivery and phone-calendar clients remain untested household setup.
- No backup/restore, real app, licensing, equipment or audiovisual verification was performed. Copy describes supported configured uses and manual handoffs, not a product failure or guaranteed deployment.
- Parent owns bakes, timing, generated scripts/ads/film plans, tests, captures and Desktop exports. Existing More UI renders before/after; source-only steps/facts were included in this copy pass. No panels, controls, integrations, storage services or hardware were added.
- All eight tehrani findings and B7-SH-01 through B7-SH-04 are accounted for. Source and this resolution file are now frozen.

## Fixed details at each stop

Person labels use authored member IDs where present. Names marked (caption) identify people named in the copy; Shared / unassigned preserves legacy narration without adding runtime attribution.

| Stop | Headline | App | Person | Use | Scene description | Active element |
| --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | A delivery for the upstairs flat | Setup / household context | Nasrin / Saeed (caption) | Setup or shared family context | First run; wide view of front door | front door; caption navigation |
| 02 `ftue-unbox` | What is inside the package | Setup / household context | Saeed (caption) | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 03 `ftue-plug-in` | Plugged in on the desk | Setup / household context | Nasrin / Saeed (caption) | Setup or shared family context | First run; close view of core | core; caption navigation |
| 04 `ftue-join` | Nasrin joins from her phone | Setup / household context | Nasrin (caption) | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 05 `ftue-pick` | Hermes for Saeed, OpenClaw for Nasrin | [Obsidian](https://hub.ci.computer/store/obsidian), [Invoice Ninja](https://hub.ci.computer/store/invoice-ninja) | Nasrin / Saeed (caption) | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 06 `ftue-hello` | Saeed sends a first message | [Hermes](https://hub.ci.computer/store/ci-hermes) | Saeed | an agent that talks to you through the messaging platform you pick | First run; medium view of core | core; More expands story text |
| 07 `nook-start` | One shared start page | [Homarr](https://hub.ci.computer/store/homarr) | Shared / unassigned | one start page for the apps on your Core | Saeed's desk nook; medium view of laptop | laptop; More expands story text |
| 08 `nook-backup` | A weekly copy to a disk | [Duplicati](https://hub.ci.computer/store/duplicati) | Saeed (caption) | back up selected files to a configured destination, with backup encryption enabled | Saeed's desk nook; medium view of ladder shelf | ladder shelf; More expands story text |
| 09 `nook-vault` | Checking the sources | [Obsidian](https://hub.ci.computer/store/obsidian) | Saeed | the Obsidian note editor in your browser, with Markdown notes in a chosen vault | Saeed's desk nook; medium view of writing desk | writing desk; More expands story text |
| 10 `nook-archive` | The editor wants the original wording | [ArchiveBox](https://hub.ci.computer/store/archivebox) | Saeed | keep your own searchable archive of web pages | Saeed's desk nook; close view of core | core; More expands story text |
| 11 `nook-merge` | Two papers, two invoices | [Kimai](https://hub.ci.computer/store/kimai) | Saeed | track time per project and client, with reports | Saeed's desk nook; close view of writing desk | writing desk; More expands story text |
| 12 `nook-board` | Who approved the grant? | [draw.io](https://hub.ci.computer/store/drawio) | Saeed | draw flowcharts, floor plans and network maps in the browser | Saeed's desk nook; wide view of room | room; More expands story text |
| 13 `nook-photos` | A shorter piece for print | [CryptPad](https://hub.ci.computer/store/cryptpad) | Saeed | write, draw and plan together | Saeed's desk nook; close view of laptop | laptop; More expands story text |
| 14 `living-invoice` | Nasrin checks the school's invoice | [Invoice Ninja](https://hub.ci.computer/store/invoice-ninja) | Nasrin | prepare invoices and quotes, and track expenses and time | The living room; medium view of sofa | sofa; More expands story text |
| 15 `living-sign` | Order rows for Nasrin to check | [Activepieces](https://hub.ci.computer/store/activepieces) | Nasrin | connect configured apps through triggers and actions | The living room; wide view of sofa | sofa; More expands story text |
| 16 `living-customers` | When to call the school | [Twenty](https://hub.ci.computer/store/twenty) | Nasrin | keep customers, deals and custom fields in a CRM you host yourself | The living room; medium view of sofa | sofa; More expands story text |
| 17 `living-visits` | Notebook page visits | [Umami](https://hub.ci.computer/store/umami) | Nasrin | website analytics that keeps visitor data in your hands | The living room; wide view of room | room; More expands story text |
| 18 `living-news` | The new-term newsletter | [Listmonk](https://hub.ci.computer/store/listmonk) | Nasrin | write and send newsletters to your own mailing list | The living room; wide view of sofa | sofa; More expands story text |
| 19 `living-podcast` | Episodes that keep his place | [Audiobookshelf](https://hub.ci.computer/store/audiobookshelf) | Saeed | listen to audiobooks and podcasts, saving progress across compatible connected players | The living room; wide view of sofa | sofa; More expands story text |
| 20 `laundry-receipt` | A reminder to wash the bedding | [Vikunja](https://hub.ci.computer/store/vikunja) | Nasrin | lists, boards and calendars for tasks, with reminders and recurring jobs | The laundry closet; close view of washing machine | washing machine; More expands story text |
| 21 `balcony-stamp` | Redrawing the stamp in daylight | [Inkscape](https://hub.ci.computer/store/inkscape) | Nasrin | draw logos, diagrams and line art as vector graphics in your browser | The street balcony; medium view of bistro table | bistro table; More expands story text |
| 22 `kitchen-feeds` | The morning feeds in one place | [FreshRSS](https://hub.ci.computer/store/freshrss) | Saeed | read the RSS and Atom feeds you follow on your Core | The kitchen; medium view of counter run | counter run; More expands story text |
| 23 `kitchen-subs` | The papers he pays to read | [Wallos](https://hub.ci.computer/store/wallos) | Saeed | track entered subscriptions and send reminders through configured delivery settings | The kitchen; close view of sink run | sink run; More expands story text |
| 24 `kitchen-calendar` | Deliveries and interviews, one calendar | [Baikal](https://hub.ci.computer/store/baikal) | Nasrin | a small CalDAV and CardDAV server for calendars and contacts | The kitchen; medium view of counter run | counter run; More expands story text |
| 25 `kitchen-list` | Dinner on delivery days | [HomeHub](https://hub.ci.computer/store/homehub) | Shared / unassigned | a shared household hub for notes, shopping, chores and expenses | The kitchen; medium view of fridge | fridge; More expands story text |
| 26 `entry-stock` | What came in today's delivery? | [Baserow](https://hub.ci.computer/store/baserow) | Nasrin | build a no-code database for orders, inventory or projects | The entry hall; wide view of room | room; More expands story text |
| 27 `front-event` | A lettering evening for regulars | [Hi.Events](https://hub.ci.computer/store/hi-events) | Nasrin | create events, share tickets and check guests in with a scanner | Out front; close view of front door | front door; More expands story text |
| 28 `front-ride` | Saeed cycles to interviews | [Endurain](https://hub.ci.computer/store/endurain) | Saeed | track runs, rides and gear and see your fitness stats on your own server | Out front; medium view of planter | planter; More expands story text |
| 29 `outro-street` | Above the shop | Setup / household context | Nasrin / Saeed (caption) | Setup or shared family context | Your turn; wide view of front door | front door; caption navigation |

## Current tour script and interaction screenshots

These views show the current copy on desktop and mobile. Before/after pairs document the existing More panel only. The other stops have caption views, not new app operations or prop animations.

### 01 · A delivery for the upstairs flat

`ftue-delivery`

Nasrin meets the courier at the building entrance. Saeed carries their Companion Core upstairs to the apartment above her stationery shop.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/01-mobile.jpg>) |

### 02 · What is inside the package

`ftue-unbox`

Saeed cuts the tape on the writing desk. Inside are the Core, a power cable, a quick-start guide and a recovery USB drive.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/02-mobile.jpg>) |

### 03 · Plugged in on the desk

`ftue-plug-in`

Saeed plugs the Core in by the desk lamp, and Nasrin presses the button. It wakes and opens its own Wi-Fi network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/03-mobile.jpg>) |

### 04 · Nasrin joins from her phone

`ftue-join`

Nasrin joins the Core's own network from her phone's Wi-Fi settings. Then she picks the home network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/04-mobile.jpg>) |

### 05 · Hermes for Saeed, OpenClaw for Nasrin

`ftue-pick`

In the Companion Hub store, Saeed picks Hermes and Nasrin picks OpenClaw. The couple adds Obsidian and Invoice Ninja, then walks away.

**Note:** Installing apps uses the internet.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/05-mobile.jpg>) |

### 06 · Saeed sends a first message

`ftue-hello`

Saeed sends the agent a first message. He reads the reply beside the Core on his desk.

**Agent:** Hello, Saeed. What would you like to work on?

**Note:** Messages pass through the chat service you choose.

| Detail | Copy |
| --- | --- |
| Before | Saeed's reporting notes needed a separate pass to find claims without a source. |
| After | The agent runs on the Core. Saeed supplies a passage, reads its list of uncited claims and checks the source file. |
| Steps | Pick Hermes in the Companion Hub store → Connect the messaging service you choose → Send a passage to check for uncited claims |
| Fact | Hermes runs on the Core and exchanges messages through the chat service you choose. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/06-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/06-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/06-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/06-mobile-more.jpg>) |

### 07 · One shared start page

`nook-start`

Both laptops open Homarr first. The couple can find their apps on the Core without looking up a separate address for each one.

| Detail | Copy |
| --- | --- |
| Before | Each app had its own address, kept in a bookmark or in someone's head. |
| After | Homarr lists the apps on the Core on one start page, and each laptop opens it first. |
| Steps | Open Homarr in a browser tab → Add each app on the Core once → Set it as the first page on both laptops |
| Fact | Homarr is one start page for the apps on your Core. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/07-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/07-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/07-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/07-mobile-more.jpg>) |

### 08 · A weekly copy to a disk

`nook-backup`

Duplicati backs up exported invoices and Saeed's notes each Friday to the connected disk on the ladder shelf. The copy stays in the apartment.

**Note:** Source folders and the connected disk must be accessible to Duplicati.

| Detail | Copy |
| --- | --- |
| Before | The couple used Carbonite for a copy away from the apartment. |
| After | With the selected invoice exports, notes and disk accessible, Duplicati encrypts the Friday copy kept at home. |
| Steps | Export invoices and select the accessible notes folder → Choose the connected disk and enable backup encryption → Set the Friday schedule |
| Fact | Duplicati can make encrypted backups of files it can access, to a destination you configure. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/08-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/08-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/08-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/08-mobile-more.jpg>) |

### 09 · Checking the sources

`nook-vault`

Saeed keeps his reporting notes in Obsidian on the Core. He sends the agent selected text, then checks its list of uncited claims.

**Note:** Messages pass through the chat service you choose.

| Detail | Copy |
| --- | --- |
| Before | Years of Saeed's reporting notes lived as pages inside Evernote. |
| After | Saeed opens his Markdown notes in Obsidian and sends selected text to the agent. He checks its list of uncited claims against his sources. |
| Steps | Move the reporting notes into the persisted vault folder → Send selected story text to the agent → Check each listed claim against the source file |
| Fact | Obsidian serves the note editor in a browser and stores a chosen vault as Markdown files. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/09-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/09-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/09-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/09-mobile-more.jpg>) |

### 10 · The editor wants the original wording

`nook-archive`

The council takes down the grant notice just as Saeed’s editor queries a quote. Saeed opens the dated copy in ArchiveBox on the Core and checks the wording.

| Detail | Copy |
| --- | --- |
| Before | Saeed saved pages to read later in Instapaper, and a page he cited had no copy beside his draft. |
| After | ArchiveBox keeps a dated copy on the Core. Saeed can check a disputed quote against the notice he read when he took the assignment. |
| Steps | Save the grant notice in ArchiveBox → Check the date on the copy → Read the original wording back to the editor |
| Fact | ArchiveBox keeps your own searchable archive of web pages. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/10-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/10-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/10-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/10-mobile-more.jpg>) |

### 11 · Two papers, two invoices

`nook-merge`

Saeed spends the morning on the grant story and the afternoon covering a match. On Friday he uses Kimai’s hours per client to bill each paper.

| Detail | Copy |
| --- | --- |
| Before | Saeed guessed his hours for each commission on Friday evening and invoiced from memory. |
| After | Saeed gives each commission its own project in Kimai on the Core. The client reports show how many hours to bill each paper. |
| Steps | Start the timer for the grant story → Switch projects before covering the match → Check each paper’s hours before invoicing |
| Fact | Kimai tracks time per project and client, with reports. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/11-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/11-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/11-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/11-mobile-more.jpg>) |

### 12 · Who approved the grant?

`nook-board`

The paper wants a diagram beside Saeed’s story. In draw.io on the Core he draws three committees and marks the one that approved the grant.

| Detail | Copy |
| --- | --- |
| Before | His flowcharts lived in Lucidchart, away from the notes they explained. |
| After | Saeed saves the draw.io file in his chosen persistent folder. He checks the diagram against the minutes before it goes to the paper. |
| Steps | Draw a shape for each committee → Mark the vote that released the funds → Check dates against the minutes; save to a persistent folder |
| Fact | draw.io edits diagrams in your browser; you choose where to save the file. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/12-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/12-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/12-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/12-mobile-more.jpg>) |

### 13 · A shorter piece for print

`nook-photos`

The editor has room for half the story. Saeed opens a fresh pad in CryptPad on the Core and cuts the grant piece down to one column.

| Detail | Copy |
| --- | --- |
| Before | In Google Workspace, Saeed kept writing over the long draft as the space in the paper shrank. |
| After | Saeed keeps the full article and the print version in separate pads on the Core. He can still use the longer piece for the weekend edition. |
| Steps | Start a second pad for the print edition → Copy the full draft into it → Trim the copy to one column |
| Fact | CryptPad lets you write, draw and plan together. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/13-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/13-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/13-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/13-mobile-more.jpg>) |

### 14 · Nasrin checks the school's invoice

`living-invoice`

A school orders notebooks. Nasrin gives the agent her item list for an Invoice Ninja draft, then checks and saves it herself.

**Agent:** Here is the draft. Please read each line.

| Detail | Copy |
| --- | --- |
| Before | Nasrin typed every school invoice into QuickBooks by hand, from the order list. |
| After | The agent fills an Invoice Ninja draft from Nasrin's item list. She checks every line and saves the invoice herself. |
| Steps | List the school's items and amounts → Ask the agent to prepare an Invoice Ninja draft → Check every line, then save the invoice yourself |
| Fact | Invoice Ninja creates invoices and quotes and tracks expenses and time. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/14-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/14-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/14-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/14-mobile-more.jpg>) |

### 15 · Order rows for Nasrin to check

`living-sign`

Nasrin's configured Activepieces flow adds order details to the shop's connected stock table. She checks and corrects the rows on the sofa each evening.

**Note:** Requires connected email and table accounts, mapped fields and a published flow.

| Detail | Copy |
| --- | --- |
| Before | Order emails were copied into the stock table by hand, and some were forgotten until a customer asked. |
| After | The configured Activepieces flow maps order email fields into the connected stock table. Nasrin reviews the rows and corrects errors. |
| Steps | Connect the order mailbox and choose the email trigger → Map order fields to the connected table's columns → Publish the flow; check and correct the rows each evening |
| Fact | Activepieces runs configured triggers and actions between connected apps. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/15-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/15-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/15-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/15-mobile-more.jpg>) |

### 16 · When to call the school

`living-customers`

Schools and offices reorder every term. Nasrin keeps a record for each customer in Twenty, with the last order and a date to call back.

| Detail | Copy |
| --- | --- |
| Before | Nasrin kept her customer list in Salesforce, apart from the orders. |
| After | Twenty holds each customer's record on the Core, with the last order and a date to call back. |
| Steps | Add each school or office as a company → Note the last term's order → Set a date to call back |
| Fact | Twenty keeps customers, deals and custom fields in a CRM you host yourself. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/16-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/16-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/16-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/16-mobile-more.jpg>) |

### 17 · Notebook page visits

`living-visits`

From the sofa, Nasrin checks the weekly visits to the order page in Umami. She compares the new notebook range with the old one.

**Note:** Umami needs outside access to count visits.

| Detail | Copy |
| --- | --- |
| Before | Visits to the order page were counted in Google Analytics. |
| After | Umami counts the same visits and keeps the figures on the Core. Nasrin reads them from the sofa. |
| Steps | Add the order page to Umami → Read the weekly visit counts → Compare the new range with the old |
| Fact | Umami is website analytics that keeps visitor data in your hands. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/17-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/17-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/17-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/17-mobile-more.jpg>) |

### 18 · The new-term newsletter

`living-news`

Nasrin writes the new-term newsletter on the sofa after closing. Listmonk keeps the subscriber list on the Core and sends the letter through a mail provider.

**Note:** Sending needs a mail provider outside the Core.

| Detail | Copy |
| --- | --- |
| Before | Nasrin's subscriber list and each newsletter sat in Mailchimp. |
| After | Listmonk keeps the subscriber list on the Core. She writes the letter there and sends it through a mail provider. |
| Steps | Import the subscriber list into Listmonk → Write the new-term letter → Send it through the mail provider |
| Fact | Listmonk writes and sends newsletters to your own mailing list. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/18-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/18-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/18-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/18-mobile-more.jpg>) |

### 19 · Episodes that keep his place

`living-podcast`

Saeed follows a local history podcast for his story. Audiobookshelf keeps the episodes and his place on the Core, ready for his connected players.

| Detail | Copy |
| --- | --- |
| Before | Saeed's podcast subscriptions and listening history lived in Apple Podcasts. |
| After | Audiobookshelf stores the episodes and Saeed's listening position on the Core. His connected player can resume where he stopped. |
| Steps | Add the podcast's feed to Audiobookshelf → Play an episode on the sofa → Resume on a compatible phone player using his account |
| Fact | Audiobookshelf serves audiobooks and podcasts and saves listening progress for compatible connected players. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/19-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/19-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/19-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/19-mobile-more.jpg>) |

### 20 · A reminder to wash the bedding

`laundry-receipt`

Every other Sunday, Vikunja shows Nasrin her bedding reminder. She checks it off at the machine, and the next due date moves forward two weeks.

| Detail | Copy |
| --- | --- |
| Before | Nasrin used one-off Todoist reminders and reentered the wash every two weeks. |
| After | Vikunja keeps the shared bedding task on the Core. With a Sunday due date, two-week repeat and reminder set, Nasrin can check each wash off. |
| Steps | Add bedding with the first Sunday due date → Set a two-week repeat and choose a reminder time → Check it off at the machine |
| Fact | Vikunja supports shared tasks, recurrence and reminders. Due dates, repeat intervals and reminder times are set separately. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/20-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/20-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/20-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/20-mobile-more.jpg>) |

### 21 · Redrawing the stamp in daylight

`balcony-stamp`

In the balcony's morning light, Nasrin redraws the shop's gift-wrap stamp in Inkscape. She saves the vector file to her chosen folder.

**Note:** Choose a persistent location when saving the vector file.

| Detail | Copy |
| --- | --- |
| Before | The stamp artwork was an Adobe Illustrator file that only one laptop could open. |
| After | Nasrin opens Inkscape through the Core in a browser and redraws the stamp. She saves the vector file to a chosen persistent folder. |
| Steps | Open Inkscape in a browser tab → Redraw the stamp's border and lettering → Save the vector file to a persistent folder |
| Fact | Inkscape is a vector editor available here through a browser session. Files need an explicitly chosen save location. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/21-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/21-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/21-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/21-mobile-more.jpg>) |

### 22 · The morning feeds in one place

`kitchen-feeds`

Saeed follows feeds for council minutes, court lists and two local papers. FreshRSS gathers new items on the Core for him to read over coffee.

| Detail | Copy |
| --- | --- |
| Before | Saeed opened a dozen sites one after another each morning to see what had changed. |
| After | FreshRSS collects new items from the feeds Saeed adds. He groups them by story and reads one list over coffee. |
| Steps | Add available RSS or Atom feeds to FreshRSS → Group the feeds by story → Read the new items over coffee |
| Fact | FreshRSS lets you read the sites you follow through available RSS or Atom feeds on your Core. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/22-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/22-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/22-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/22-mobile-more.jpg>) |

### 23 · The papers he pays to read

`kitchen-subs`

Saeed records renewal dates for the papers and archives he pays to read. Wallos sends the reminders he enabled, and he decides what to keep.

**Note:** Wallos fetches service logos from outside.

| Detail | Copy |
| --- | --- |
| Before | Saeed tracked his reading subscriptions in Rocket Money. |
| After | Wallos keeps Saeed's entered dates on the Core and uses his configured reminder delivery. He decides which subscriptions to keep. |
| Steps | List the papers and archives and enter renewal dates → Choose and enable the reminder delivery method → Read each reminder before deciding whether to renew |
| Fact | Wallos tracks subscriptions you enter and sends reminders through configured delivery settings. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/23-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/23-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/23-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/23-mobile-more.jpg>) |

### 24 · Deliveries and interviews, one calendar

`kitchen-calendar`

Nasrin adds deliveries and school visits alongside Saeed's interviews in their shared Baikal calendar. Their connected phone calendars read it over home Wi-Fi.

**Note:** Both phones use calendar clients connected to the shared Baikal calendar.

| Detail | Copy |
| --- | --- |
| Before | Deliveries lived on a Google Calendar that Saeed never saw, so his interviews clashed with them. |
| After | Baikal serves their shared calendar from the Core. Both phone calendar clients connect to it, keeping deliveries, school visits and interviews together. |
| Steps | Connect both phone calendar clients to the shared Baikal calendar → Add delivery days, school visits and booked interviews → Check the week from either phone over home Wi-Fi |
| Fact | Baikal serves calendars and contacts through CalDAV and CardDAV to compatible clients. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/24-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/24-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/24-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/24-mobile-more.jpg>) |

### 25 · Dinner on delivery days

`kitchen-list`

At the fridge, the couple plan quick dinners for late delivery days. HomeHub keeps the shopping list beside the week's meal plan.

| Detail | Copy |
| --- | --- |
| Before | Delivery days were not noted beside their Cozi shopping lists. |
| After | HomeHub keeps their dinner and delivery-day notes beside the shared shopping list on the Core. The couple updates both by hand. |
| Steps | Note the week's dinners → Add the shop's late delivery days to the notes → Check the shopping list at the fridge |
| Fact | HomeHub is a shared household hub for notes, shopping, chores and expenses, with a recipe book and an expiry tracker. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/25-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/25-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/25-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/25-mobile-more.jpg>) |

### 26 · What came in today's delivery?

`entry-stock`

Before heading downstairs, Nasrin updates the shop's stock in Baserow. Each item has its own row in the table on the Core.

| Detail | Copy |
| --- | --- |
| Before | Nasrin kept the stock list as a base in Airtable, and counted the shelves by hand. |
| After | Baserow holds the stock as one table on the Core, with a row for each item. She updates a row when a delivery arrives. |
| Steps | Make a table with a row for each item → Add the shelf counts → Update a row when a delivery arrives |
| Fact | Baserow builds a no-code database for orders, inventory or projects. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/26-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/26-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/26-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/26-mobile-more.jpg>) |

### 27 · A lettering evening for regulars

`front-event`

Nasrin invites regulars to a lettering evening at the shop. She uses Hi.Events to check arrivals against the guest list on the Core.

**Note:** Public ticket pages need outside access.

| Detail | Copy |
| --- | --- |
| Before | Nasrin ran earlier workshops through Eventbrite, with the guest list held there. |
| After | Hi.Events keeps the guest list on the Core. Free events and RSVPs work without a payment provider. |
| Steps | Create the evening as a free event → Invite the shop's regulars → Check guests in at the door |
| Fact | Hi.Events creates events, shares tickets and checks guests in with a scanner. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/27-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/27-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/27-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/27-mobile-more.jpg>) |

### 28 · Saeed cycles to interviews

`front-ride`

Back at the front door, Saeed adds his ride to Endurain. He keeps his routes and gear list on the Core with syncing switched off.

| Detail | Copy |
| --- | --- |
| Before | Saeed's rides went to Strava, route by route, from the street door onwards. |
| After | Endurain takes each ride as a GPX file and keeps the rides and the bike's gear on the Core. He leaves syncing off. |
| Steps | Finish the ride at the street door → Upload the ride's GPX file to Endurain → Leave syncing off |
| Fact | Endurain tracks runs, rides and gear and shows your fitness stats on your own server. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/28-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/28-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/28-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/28-mobile-more.jpg>) |

### 29 · Above the shop

`outro-street`

The Companion Core in the flat holds Nasrin's notebook orders and the sources behind Saeed's grant story.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/29-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/tehrani/29-mobile.jpg>) |

### Closing

Keep the shop's orders and your reporting notes close to home. See how Companion Core can fit into your day.

[See Companion Core](https://ci.computer/core)

## Ten current scene-video scripts

These scripts derive from the tour. Caption notes and per-part app labels are now included in the review export, matching the video renderer. Existing recordings and MP4s are not new renders of this copy.

### Video 01 · Checking the sources

`tehrani-scene-01-nook-vault` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| nook-vault | Saeed keeps his reporting notes in Obsidian on the Core. He sends the agent selected text, then checks its list of uncited claims. | Obsidian, alternative to Evernote | Messages pass through the chat service you choose. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 02 · Nasrin checks the school's invoice

`tehrani-scene-02-living-invoice` · 15.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-invoice | A school orders notebooks. Nasrin gives the agent her item list for an Invoice Ninja draft, then checks and saves it herself. | Invoice Ninja, alternative to QuickBooks | — |

**CTA:** Download Companion · ci.computer/download

### Video 03 · Dinner on delivery days

`tehrani-scene-03-kitchen-list` · 15.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-list | At the fridge, the couple plan quick dinners for late delivery days. HomeHub keeps the shopping list beside the week's meal plan. | HomeHub, alternative to Cozi | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 04 · A lettering evening for regulars

`tehrani-scene-04-front-event` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| front-event | Nasrin invites regulars to a lettering evening at the shop. She uses Hi.Events to check arrivals against the guest list on the Core. | Hi.Events, alternative to Eventbrite | Public ticket pages need outside access. |

**CTA:** Download Companion · ci.computer/download

### Video 05 · The editor wants the original wording

`tehrani-scene-05-nook-archive` · 17.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| nook-archive | The council takes down the grant notice just as Saeed’s editor queries a quote. Saeed opens the dated copy in ArchiveBox on the Core and checks the wording. | ArchiveBox, alternative to Instapaper | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 06 · Two papers, two invoices

`tehrani-scene-06-nook-merge` · 17.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| nook-merge | Saeed spends the morning on the grant story and the afternoon covering a match. On Friday he uses Kimai’s hours per client to bill each paper. | Kimai | — |

**CTA:** Download Companion · ci.computer/download

### Video 07 · Who approved the grant?

`tehrani-scene-07-nook-board` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| nook-board | The paper wants a diagram beside Saeed’s story. In draw.io on the Core he draws three committees and marks the one that approved the grant. | draw.io, alternative to Lucidchart | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 08 · A shorter piece for print

`tehrani-scene-08-nook-photos` · 17.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| nook-photos | The editor has room for half the story. Saeed opens a fresh pad in CryptPad on the Core and cuts the grant piece down to one column. | CryptPad, alternative to Google Workspace | — |

**CTA:** Download Companion · ci.computer/download

### Video 09 · Order rows for Nasrin to check

`tehrani-scene-09-living-sign` · 16.27 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-sign | Nasrin's configured Activepieces flow adds order details to the shop's connected stock table. She checks and corrects the rows on the sofa each evening. | Activepieces, alternative to Zapier | Requires connected email and table accounts, mapped fields and a published flow. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 10 · When to call the school

`tehrani-scene-10-living-customers` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-customers | Schools and offices reorder every term. Nasrin keeps a record for each customer in Twenty, with the last order and a date to call back. | Twenty, alternative to Salesforce | — |

**CTA:** Download Companion · ci.computer/download

## Current character-ad scripts

### Nasrin · tehrani-nasrin

**Hook:** Nasrin checks the school's invoice

A school orders notebooks. Nasrin gives the agent her item list for an Invoice Ninja draft, then checks and saves it herself.

### Saeed · tehrani-saeed

**Hook:** Checking the sources

Saeed keeps his reporting notes in Obsidian on the Core. He sends the agent selected text, then checks its list of uncited claims.

**On-card notes:** Messages pass through the chat service you choose.

## Short-film narration and captions

| Selected stop | Narration / caption | Note |
| --- | --- | --- |
| ftue-plug-in | Saeed plugs the Core in by the desk lamp, and Nasrin presses the button. It wakes and opens its own Wi-Fi network. | — |
| ftue-join | Nasrin joins the Core's own network from her phone's Wi-Fi settings. Then she picks the home network. | — |
| ftue-hello | Saeed sends the agent a first message. He reads the reply beside the Core on his desk. | Messages pass through the chat service you choose. |
| nook-vault | Saeed keeps his reporting notes in Obsidian on the Core. He sends the agent selected text, then checks its list of uncited claims. | Messages pass through the chat service you choose. |
| living-invoice | A school orders notebooks. Nasrin gives the agent her item list for an Invoice Ninja draft, then checks and saves it herself. | — |
| kitchen-list | At the fridge, the couple plan quick dinners for late delivery days. HomeHub keeps the shopping list beside the week's meal plan. | — |
| front-event | Nasrin invites regulars to a lettering evening at the shop. She uses Hi.Events to check arrivals against the guest list on the Core. | Public ticket pages need outside access. |
| outro-street | The Companion Core in the flat holds Nasrin's notebook orders and the sources behind Saeed's grant story. | — |

The earlier critical audit is retained in the repository and the previous Desktop packet is archived. Current app-operation, hardware, licence and integration verification must follow the scoped claims above; these screenshots establish the local tour UI.
