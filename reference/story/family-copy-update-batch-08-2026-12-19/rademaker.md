# Rademaker · Walk-up Duplex · updated script

19 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Copy update complete. Existing apps, cast, scenes and controls are retained. The script and screenshots below are current local review material; published scene links and existing MP4s may still show older copy until deployment and re-rendering.

## Reference details

| Detail | Current source |
| --- | --- |
| Home | Walk-up Duplex |
| Family / variant | Rademaker · rademaker |
| Illustrative construction comparison | $190,000 at the historical benchmark; not a valuation or fixed story fact. [Method](cost-reference.json). |
| Headline | Four people, one long table, one stair and one Companion Core. |
| Family introduction | Fernanda plans her lessons at the long table, and Chike works from the landing. Ayaan studies in Bedroom Two while Dmitri plays at the desk by the door. One Companion Core sits there too. |
| Authored script | [Source](/home/liam/devel/ci/CI-Virtual-Home/content/families/rademaker.json) |
| Editable copy book | [Full script](/home/liam/devel/ci/CI-Virtual-Home/copy/houses/walkup-duplex.md) |

| Person | Age / role | Work | Profile |
| --- | --- | --- | --- |
| Fernanda | 44 / parent | secondary school teacher | Fernanda teaches secondary school and plans lessons at the long table. She writes handouts, sketches diagrams and checks every letter her agent drafts before sending it herself. |
| Chike | 42 / parent | backend developer, works from home | Chike builds backend software for a team that works by video and keeps a weekend project on the landing desk. His repositories sit in Forgejo on the Core, and his agent fills in the forms that he checks and submits himself. |
| Ayaan | 13 / teen | secondary school | Ayaan studies in Bedroom Two. He keeps his history notes with their sources, checks his German against the textbook and listens to his essays read back before he rewrites them. |
| Dmitri | 16 / teen | sixth form | Dmitri plays Steam from the desk by the door and designs low-poly models in his browser. The Core serves Blockbench and the family’s own music. |

## Changes applied

| Audit finding | Status | Change |
| --- | --- | --- |
| rademaker-01 | Resolved in copy | Removed both companion names/personality fields, self-naming, profile references and naming instructions. Replaced them with functional agents and preserved human checks and runtime metadata. |
| rademaker-02 | Resolved in copy | Dmitri models in a browser served by the Core, then explicitly exports, saves and reopens his project. Fernanda exports her lesson diagram and chooses where to save it; unsupported shared/Core-folder claims are removed. |
| rademaker-03 | Resolved in copy | The marking list and timer are together in Super Productivity in Fernanda’s browser; sync requires configuration. The five-essay rounds and breaks remain. |
| rademaker-04 | Resolved in copy | Memory capability/fact are scoped to selected imported documents made available to an authorized agent. Fernanda checks dates, rewrites and sends the reminder herself; messaging disclosure is retained in the standalone card. |
| rademaker-05 | Resolved in copy | DNS filtering applies to devices using the configured Pi-hole route. Setup steps require a compatible route and retain the upstream-provider disclosure; host-port deployment remains unverified. |
| rademaker-06 | Resolved in copy | Chike explicitly rebuilds workflows, connects configured local apps and checks results. Copy distinguishes payload destinations from diagnostic settings and drops general local-retention guarantees. |
| rademaker-07 | Resolved in copy | Closing invites exploring Companion Core for lessons, projects and household plans, matching the existing See Companion Core label and URL. |

Operational verification still needed; it is not established by a caption or detail panel.

- Actual agent/model permissions, Memory imports, exported-file destinations, browser sync, DNS route, workflow credentials/endpoints, diagnostics, compatible games/hardware and notification routes remain deployment verification tasks.
- Existing apps, cast, scenes, anchors, camera hints, controls, More-panel presence/step counts, selected film stops and CTA are retained. Fresh stills establish UI copy and text expansion; recorded MP4s and audio need separate renders.

## Fixed details at each stop

Person labels use authored member IDs where present. Names marked (caption) identify people named in the copy; Shared / unassigned preserves legacy narration without adding runtime attribution.

| Stop | Headline | App | Person | Use | Scene description | Active element |
| --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | A parcel at the gallery door | Setup / household context | Chike (caption) | Setup or shared family context | First run; wide view of front door | front door; caption navigation |
| 02 `ftue-unbox` | Four things in the parcel | Setup / household context | Ayaan / Dmitri (caption) | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 03 `ftue-plug-in` | Plugged in by the door | Setup / household context | Fernanda (caption) | Setup or shared family context | First run; close view of core | core; caption navigation |
| 04 `ftue-join` | Join it from Chike's phone | Setup / household context | Chike (caption) | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 05 `ftue-pick` | Fernanda and Chike choose their agents | [Companion Memory](https://hub.ci.computer/store/ci-memory), [Donetick](https://hub.ci.computer/store/donetick), [Grocy](https://hub.ci.computer/store/grocy), [Forgejo](https://hub.ci.computer/store/forgejo) | Fernanda / Chike (caption) | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 06 `ftue-hello` | Fernanda sends her first message | [Hermes](https://hub.ci.computer/store/ci-hermes) | Fernanda | an agent that connects to chat apps, email and more from one self-hosted app | First run; medium view of core | core; More expands story text |
| 07 `living-session` | One install, two laptops | [Steam Headless](https://hub.ci.computer/store/steam-headless) | Dmitri | run Steam on your Core and play it in a browser on a screen in the house | The desk by the door; medium view of core | core; More expands story text |
| 08 `living-notes` | Twelve years of lesson notes | [Joplin Server](https://hub.ci.computer/store/joplin) | Fernanda | take notes and keep to-dos that sync across your devices through your own server | The desk by the door; medium view of open shelving | open shelving; More expands story text |
| 09 `living-audiobook` | Music for building a boat | [Navidrome](https://hub.ci.computer/store/navidrome) | Dmitri | stream your own music collection to any device | The desk by the door; wide view of tuxedo sofa | tuxedo sofa; More expands story text |
| 10 `living-model` | Dmitri builds a boat in blocks | [Blockbench](https://hub.ci.computer/store/blockbench) | Dmitri | model low-poly art in your browser | The desk by the door; wide view of room | room; More expands story text |
| 11 `living-dns` | The new router needs one change | [Pi-hole](https://hub.ci.computer/store/pi-hole) | Chike | filter DNS requests to blocked domains for devices using the configured Pi-hole server | The desk by the door; medium view of core | core; More expands story text |
| 12 `kitchen-handout` | Thursday's handout, written at the table | [LibreOffice](https://hub.ci.computer/store/libreoffice) | Fernanda | the LibreOffice suite, Writer, Calc and more, in your browser | The long table; medium view of oval dining table | oval dining table; More expands story text |
| 13 `kitchen-diagram` | A sketch of the water cycle | [Excalidraw](https://hub.ci.computer/store/excalidraw) | Fernanda | a whiteboard with a hand-drawn look to sketch ideas together | The long table; close view of oval dining table | oval dining table; More expands story text |
| 14 `kitchen-merge` | Five essays before each break | [Super Productivity](https://hub.ci.computer/store/super-productivity) | Fernanda | plan your day, track time and run a Pomodoro timer | The long table; close view of breakfast bar | breakfast bar; More expands story text |
| 15 `kitchen-draft` | Fernanda checks the trip reminder | [Companion Memory](https://hub.ci.computer/store/ci-memory) | Fernanda | supply authorized agents with context from selected imported documents | The long table; close view of oval dining table | oval dining table; More expands story text |
| 16 `kitchen-shop` | Sunday's shop starts at the fridge | [Grocy](https://hub.ci.computer/store/grocy) | Shared / unassigned | track the pantry, shopping lists, recipes, chores and household habits in one place | The long table; medium view of fridge | fridge; More expands story text |
| 17 `kitchen-chores` | The bins rota has four names | [Donetick](https://hub.ci.computer/store/donetick) | Shared / unassigned | assign and track household chores and recurring tasks | The long table; medium view of sink run | sink run; More expands story text |
| 18 `balcony-papers` | Is the timetable page still up? | [Uptime Kuma](https://hub.ci.computer/store/uptime-kuma) | Chike | watch your sites and services and get an alert when one goes down | Out on the back balcony; medium view of bistro table | bistro table; More expands story text |
| 19 `balcony-settext` | Ayaan takes his reading outside | [BookLore](https://hub.ci.computer/store/booklore) | Ayaan | manage and read books, comics and PDFs with automatic covers and metadata | Out on the back balcony; medium view of bistro table | bistro table; More expands story text |
| 20 `study-repos` | Chike updates the bus timetable | [Forgejo](https://hub.ci.computer/store/forgejo) | Chike | host your own Git repositories, issues and pull requests on your Core | Chike's landing desk; medium view of writing desk | writing desk; More expands story text |
| 21 `study-flow` | Three automations move to the Core | [n8n](https://hub.ci.computer/store/n8n) | Chike | connect your apps with workflows | Chike's landing desk; close view of laptop | laptop; More expands story text |
| 22 `study-permit` | Chike checks the parking renewal | [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Chike | an agent with browser automation and tool use, running in a sandboxed app on your Core | Chike's landing desk; medium view of laptop | laptop; More expands story text |
| 23 `bedroom-sources` | The sources behind Ayaan's essay | [Readeck](https://hub.ci.computer/store/readeck) | Ayaan | save articles to read later without a hosted bookmarking service | Ayaan's room; medium view of room | room; More expands story text |
| 24 `bedroom-german` | One sentence, checked twice | [LibreTranslate](https://hub.ci.computer/store/libretranslate) | Ayaan | translate text and documents on your own Core | Ayaan's room; close view of room | room; More expands story text |
| 25 `bedroom-aloud` | The essay, read back to him | [Kokoro](https://hub.ci.computer/store/kokoro) | Ayaan | turn text into natural speech on your own Core | Ayaan's room; medium view of headboard bed | headboard bed; More expands story text |
| 26 `three-split` | Two brothers split a present | [Spliit](https://hub.ci.computer/store/spliit) | Dmitri | split shared costs and settle up with the fewest payments | Dmitri's room; wide view of room | room; More expands story text |
| 27 `outro-street` | One flat, four different days | Setup / household context | Shared / unassigned | Setup or shared family context | Your turn; wide view of street | street; caption navigation |

## Current tour script and interaction screenshots

These views show the current copy on desktop and mobile. Before/after pairs document the existing More panel only. The other stops have caption views, not new app operations or prop animations.

### 01 · A parcel at the gallery door

`ftue-delivery`

The courier leaves the parcel on the gallery, at the top of a long flight of steps. Chike carries it in through the door.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/01-mobile.jpg>) |

### 02 · Four things in the parcel

`ftue-unbox`

Ayaan holds the parcel steady while Dmitri cuts the tape. Inside are the Companion Core, a power cable, a quick-start guide and a recovery USB drive.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/02-mobile.jpg>) |

### 03 · Plugged in by the door

`ftue-plug-in`

Fernanda plugs the cable in at the desk by the front door. The Core wakes and opens its own Wi-Fi network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/03-mobile.jpg>) |

### 04 · Join it from Chike's phone

`ftue-join`

Chike joins the Core's own network from his phone, then picks the home network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/04-mobile.jpg>) |

### 05 · Fernanda and Chike choose their agents

`ftue-pick`

In the Companion Hub store, Fernanda picks Hermes and Chike picks OpenClaw. Companion Memory comes along, with Donetick, Grocy and Forgejo. Then they walk away.

**Note:** Installing apps uses the internet.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/05-mobile.jpg>) |

### 06 · Fernanda sends her first message

`ftue-hello`

At the desk by the door, Fernanda sends her agent a first message. She reads the reply before choosing a task.

**Agent:** Hello, Fernanda. What would you like to work on?

**Note:** Messages pass through the chat service you choose.

| Detail | Copy |
| --- | --- |
| Before | Without an agent, Fernanda wrote every reminder and letter herself, one app at a time. |
| After | Hermes runs in a sandbox on the Core and replies through Fernanda’s chosen chat service. That service carries the messages. |
| Steps | Pick Hermes in the Companion Hub store → Connect the messaging service Fernanda chooses → Send a first message and read the reply |
| Fact | Hermes runs in its own sandbox on your Core and talks to you through the messaging platform you pick. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/06-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/06-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/06-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/06-mobile-more.jpg>) |

### 07 · One install, two laptops

`living-session`

Dmitri installs his games once on the Core. He signs in with his Valve account and plays through a browser on either laptop at home.

**Note:** Steam needs a Valve account. A Core may lack the graphics power a game wants.

| Detail | Copy |
| --- | --- |
| Before | Every game was installed on each laptop that played it, and each laptop held its own copy of the downloads. |
| After | Steam Headless holds the one install on the Core. Each laptop only opens the session in a browser tab, and Valve still keeps the account and the library. |
| Steps | Install the game once on the Core → Sign in with his own Valve account → Open the session in a browser tab |
| Fact | Steam Headless runs Steam on your Core and plays it in a browser on a screen in the house. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/07-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/07-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/07-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/07-mobile-more.jpg>) |

### 08 · Twelve years of lesson notes

`living-notes`

Twelve years of lesson notes now sit in Joplin Server on the Core. On Sunday Fernanda finds her first year's scheme of work and reuses it.

**Note:** Joplin Server is the server. The Joplin apps are separate.

| Detail | Copy |
| --- | --- |
| Before | Twelve years of lesson notes sat in Evernote, one notebook for each year group. |
| After | Joplin Server syncs the notes between her laptop and her phone through the server on the Core. The first year's scheme of work is still there. |
| Steps | Import the old notebooks → Search for the first year's scheme → Copy it into this term's plan |
| Fact | Joplin Server lets you take notes and keep to-dos that sync across your devices through your own server. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/08-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/08-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/08-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/08-mobile-more.jpg>) |

### 09 · Music for building a boat

`living-audiobook`

Dmitri settles on the sofa with a playlist for his design project. Navidrome streams the songs from the family's own collection on the Core.

| Detail | Copy |
| --- | --- |
| Before | Dmitri's modelling playlists lived in Apple Music, apart from the songs the family already owned. |
| After | Navidrome streams the music files on the Core to any device in the flat. His playlists sit beside the files they play. |
| Steps | Open Navidrome in a browser → Pick songs from the music folder → Press play on the sofa |
| Fact | Navidrome streams your own music collection to any device. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/09-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/09-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/09-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/09-mobile-more.jpg>) |

### 10 · Dmitri builds a boat in blocks

`living-model`

Dmitri builds a low-poly boat in Blockbench for his design course. The Core serves the browser editor; he exports the project and saves it himself.

| Detail | Copy |
| --- | --- |
| Before | Dmitri's models lived in MagicaVoxel on one laptop, so each file stayed where he had made it. |
| After | The Core serves Blockbench to Dmitri’s browser. He exports the project file and saves it, then reopens it when he wants to continue. |
| Steps | Launch Blockbench in a browser tab → Build the boat from blocks → Export, save and reopen the project file |
| Fact | Blockbench models low-poly art in the browser. Choose where to save each exported project file. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/10-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/10-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/10-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/10-mobile-more.jpg>) |

### 11 · The new router needs one change

`living-dns`

After a router replacement, Chike restores the family’s configured Pi-hole connection. Devices using that DNS route get the filter again.

**Note:** Requires a compatible DNS route. Unblocked lookups still reach their DNS provider.

| Detail | Copy |
| --- | --- |
| Before | The flat's DNS filter was a NextDNS profile, and the new router did not carry it over. |
| After | Chike restores the new router’s configured DNS route to Pi-hole on the Core. It filters requests from devices using that route. |
| Steps | Open the new router’s DNS settings → Use the configured route to Pi-hole on the Core → Check that a blocked ad domain stays blocked |
| Fact | Pi-hole filters DNS requests to blocked domains for devices using it as their DNS server. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/11-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/11-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/11-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/11-mobile-more.jpg>) |

### 12 · Thursday's handout, written at the table

`kitchen-handout`

Fernanda used Google Workspace for class handouts. At the long table, she writes Thursday’s lesson in LibreOffice and saves it on the Core.

| Detail | Copy |
| --- | --- |
| Before | Fernanda wrote her handouts in Google Workspace, and each one lived in that account. |
| After | LibreOffice runs in a browser tab from the Core. Her handouts are files in a lesson folder on the Core, one for each week. |
| Steps | Open LibreOffice in a browser tab → Write the handout at the table → Save it to the lesson folder |
| Fact | The LibreOffice suite, Writer, Calc and more, runs in your browser. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/12-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/12-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/12-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/12-mobile-more.jpg>) |

### 13 · A sketch of the water cycle

`kitchen-diagram`

For Friday’s lesson, Fernanda sketches the water cycle in Excalidraw. She exports the drawing from her browser, then saves it with her lesson materials.

| Detail | Copy |
| --- | --- |
| Before | Fernanda sketched her lesson diagrams on Miro boards, and the boards stayed there. |
| After | The Core serves Excalidraw to her browser. Fernanda sketches the diagram, exports it and saves the file herself. |
| Steps | Launch a fresh board in Excalidraw → Sketch the water cycle → Export and save the drawing with her lesson materials |
| Fact | Excalidraw is a whiteboard with a hand-drawn look. Sketch ideas together. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/13-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/13-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/13-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/13-mobile-more.jpg>) |

### 14 · Five essays before each break

`kitchen-merge`

At the breakfast bar, Fernanda starts a timer in Super Productivity. She marks five essays, takes a break and starts the next batch.

| Detail | Copy |
| --- | --- |
| Before | Marking ran on in long stretches, and the to-do list lived in Todoist apart from the timer. |
| After | Super Productivity keeps Fernanda’s marking list and timer together in her browser. Each round starts with the next batch; syncing the data needs configuration. |
| Steps | Add a task for each batch → Start the timer for the round → Take the break when it ends |
| Fact | Super Productivity helps you plan your day, track time and run a Pomodoro timer. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/14-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/14-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/14-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/14-mobile-more.jpg>) |

### 15 · Fernanda checks the trip reminder

`kitchen-draft`

Her agent drafts a trip reminder from last year’s letter, which Fernanda connected to Companion Memory. She checks the dates, rewrites it and sends it herself.

**Note:** Messages pass through the chat service you choose.

| Detail | Copy |
| --- | --- |
| Before | A trip reminder meant digging out last year's letter and retyping the dates. |
| After | The agent drafts from Fernanda’s connected letter. She checks the trip dates, rewrites the reminder in her own words and sends it herself. |
| Steps | Ask the agent to draft from the connected letter → Check the dates against the trip sheet → Rewrite it and send it herself |
| Fact | Companion Memory supplies context from documents the owner chooses to import and make available to an authorized agent. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/15-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/15-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/15-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/15-mobile-more.jpg>) |

### 16 · Sunday's shop starts at the fridge

`kitchen-shop`

The pantry stock and the shopping list sit in Grocy on the Core. Before the Sunday shop, the family checks the fridge against the list.

| Detail | Copy |
| --- | --- |
| Before | The list lived in OurGroceries, with no record of what was already in the cupboards. |
| After | Grocy keeps the pantry stock and the list on the Core, so the list shows only what is running low. |
| Steps | Count the tins and the rice → Add what is running low → Read the list at the shop |
| Fact | Grocy tracks the pantry, shopping lists, recipes, chores and household habits in one place. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/16-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/16-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/16-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/16-mobile-more.jpg>) |

### 17 · The bins rota has four names

`kitchen-chores`

Donetick sets the week for four people, from the bins to the balcony. Each chore is ticked off on the Core when it is done.

**Note:** Reminders pass through an outside notification service.

| Detail | Copy |
| --- | --- |
| Before | The week's chores lived in Tody, and whose turn it was depended on which phone you asked. |
| After | Donetick keeps the rota on the Core. It assigns each chore, repeats it, and shows whose turn is next. |
| Steps | Add the weekly chores → Give each one a name and a day → Tick a chore off when it is done |
| Fact | Donetick assigns and tracks household chores and recurring tasks. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/17-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/17-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/17-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/17-mobile-more.jpg>) |

### 18 · Is the timetable page still up?

`balcony-papers`

Out on the balcony, Chike sets Uptime Kuma to check his bus timetable page from the Core. He gets an alert if it stops responding.

| Detail | Copy |
| --- | --- |
| Before | The weekend project's page had no check, and Chike learned it was down from a tester's message. |
| After | Uptime Kuma checks the page every few minutes from the Core. Chike can check the history after each update and gets an alert if a check fails. |
| Steps | Add the test page as a check → Pick who gets the alert → Read the history after a deploy |
| Fact | Uptime Kuma watches your sites and services and sends an alert when one goes down. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/18-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/18-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/18-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/18-mobile-more.jpg>) |

### 19 · Ayaan takes his reading outside

`balcony-settext`

Ayaan adds his school reading to BookLore on the Core. Out on the balcony, he opens the book where he left off.

**Note:** BookLore fetches covers and details from outside.

| Detail | Copy |
| --- | --- |
| Before | Ayaan read his set texts in Apple Books, with his place kept in that app. |
| After | BookLore keeps the school's file in a library on the Core and remembers his page. Only the cover and book details come from outside. |
| Steps | Add the school's file to the library → Open it from the Core → Pick up at the page he left |
| Fact | BookLore manages and reads books, comics and PDFs with automatic covers and metadata. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/19-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/19-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/19-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/19-mobile-more.jpg>) |

### 20 · Chike updates the bus timetable

`study-repos`

At his desk on the landing, Chike pushes his bus timetable code to Forgejo. The Core holds the repository, issues and pull requests together.

| Detail | Copy |
| --- | --- |
| Before | Chike kept his weekend projects on GitLab, with their issues and merge requests there too. |
| After | Forgejo hosts the repository on the Core, with its issues and pull requests beside it. |
| Steps | Point the repository at Forgejo → Push the timetable branch → Open the pull request on the Core |
| Fact | Forgejo hosts your own Git repositories, issues and pull requests on your Core. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/20-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/20-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/20-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/20-mobile-more.jpg>) |

### 21 · Three automations move to the Core

`study-flow`

Chike rebuilds three small automations in n8n on the Core. He connects the apps he installed, then checks each result.

**Note:** Data routes depend on connected services; usage reporting has separate settings.

| Detail | Copy |
| --- | --- |
| Before | Chike built his small automations in Zapier, one rented step after another. |
| After | Chike rebuilds the workflows in n8n and connects the local apps he chose. He checks the result; data routes depend on those connections. |
| Steps | Rebuild the first workflow in n8n → Connect the chosen local app with authorized access → Run it once and check the result |
| Fact | n8n connects configured apps. Workflow data follows the chosen endpoints; usage reporting uses separate settings. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/21-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/21-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/21-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/21-mobile-more.jpg>) |

### 22 · Chike checks the parking renewal

`study-permit`

Chike supplies the bay and vehicle details. His agent fills in the council’s parking renewal form. He checks every field, then submits it himself.

**Agent:** The renewal form is filled in. Please check the vehicle details before you submit it.

**Note:** OpenClaw reaches websites over your home internet.

| Detail | Copy |
| --- | --- |
| Before | Renewing the parking permit meant typing the same details into the council's form each year. |
| After | OpenClaw fills the council’s form in its browser using Chike’s supplied details. He checks every field and submits it himself. |
| Steps | Supply the bay and vehicle details → Have the agent fill in the council’s form → Read every field, then submit it |
| Fact | OpenClaw is an agent with browser automation and tool use, running in a sandboxed app on your Core. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/22-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/22-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/22-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/22-mobile-more.jpg>) |

### 23 · The sources behind Ayaan's essay

`bedroom-sources`

In his room, Ayaan checks a quote for his history essay. Readeck kept a copy on the Core when he saved the article.

| Detail | Copy |
| --- | --- |
| Before | Ayaan saved articles to Instapaper, and the only copy lived in that account. |
| After | Readeck keeps a copy of each article on the Core. Ayaan can check his sources even if the original page changes. |
| Steps | Save the article in Readeck → Tag it with the topic → Open the copy when he writes the essay |
| Fact | Readeck saves articles to read later without a hosted bookmarking service. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/23-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/23-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/23-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/23-mobile-more.jpg>) |

### 24 · One sentence, checked twice

`bedroom-german`

Ayaan translates a German sentence both ways in LibreTranslate, then checks it against his textbook. The Core runs the translator, and the textbook has the last word.

| Detail | Copy |
| --- | --- |
| Before | Ayaan checked his German sentences in DeepL, one pasted line at a time. |
| After | LibreTranslate runs on the Core. Ayaan translates a sentence both ways, then checks it against his textbook before he writes it down. |
| Steps | Type the German sentence → Translate it both ways → Check the result against the textbook |
| Fact | LibreTranslate translates text and documents on your own Core. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/24-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/24-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/24-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/24-mobile-more.jpg>) |

### 25 · The essay, read back to him

`bedroom-aloud`

Ayaan pastes his essay into Kokoro and listens to it read aloud. The sentences that drag stand out when he hears them, and he rewrites them himself.

| Detail | Copy |
| --- | --- |
| Before | Ayaan read his essay through once and never noticed where the sentences dragged. |
| After | Kokoro turns the essay into speech on the Core. Ayaan hears the clumsy lines, marks them and rewrites them himself. |
| Steps | Paste the essay into Kokoro → Listen and mark the clumsy lines → Rewrite them by hand |
| Fact | Kokoro turns text into speech on your own Core. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/25-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/25-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/25-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/25-mobile-more.jpg>) |

### 26 · Two brothers split a present

`three-split`

Dmitri enters the cost of their mother's birthday present in Spliit. It shows what Ayaan owes. The brothers handle the payment themselves.

| Detail | Copy |
| --- | --- |
| Before | Dmitri and Ayaan kept their shared costs in Splitwise, and the tally lived with that service. |
| After | Spliit keeps the tally on the Core. Each present is one entry, and the app works out who owes whom. |
| Steps | Add the present as one cost → Pick Ayaan's share → Settle up when they have paid |
| Fact | Spliit splits shared costs and settles up with the fewest payments. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/26-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/26-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/26-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/26-mobile-more.jpg>) |

### 27 · One flat, four different days

`outro-street`

A teacher's table, a developer's landing, two brothers' rooms and one Companion Core by the door.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/27-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 08 - 2026-12-18/screenshots/rademaker/27-mobile.jpg>) |

### Closing

See how Companion Core could support your family’s lessons, projects and everyday plans.

[See Companion Core](https://ci.computer/core)

## Ten current scene-video scripts

These scripts derive from the tour. Caption notes and per-part app labels are now included in the review export, matching the video renderer. Existing recordings and MP4s are not new renders of this copy.

### Video 01 · One install, two laptops

`rademaker-scene-01-living-session` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-session | Dmitri installs his games once on the Core. He signs in with his Valve account and plays through a browser on either laptop at home. | Steam Headless, alternative to GeForce Now | Steam needs a Valve account. A Core may lack the graphics power a game wants. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 02 · Thursday's handout, written at the table

`rademaker-scene-02-kitchen-handout` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-handout | Fernanda used Google Workspace for class handouts. At the long table, she writes Thursday’s lesson in LibreOffice and saves it on the Core. | LibreOffice, alternative to Google Workspace | — |

**CTA:** Download Companion · ci.computer/download

### Video 03 · Chike updates the bus timetable

`rademaker-scene-03-study-repos` · 16.27 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| study-repos | At his desk on the landing, Chike pushes his bus timetable code to Forgejo. The Core holds the repository, issues and pull requests together. | Forgejo, alternative to GitLab | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 04 · The sources behind Ayaan's essay

`rademaker-scene-04-bedroom-sources` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| bedroom-sources | In his room, Ayaan checks a quote for his history essay. Readeck kept a copy on the Core when he saved the article. | Readeck, alternative to Instapaper | — |

**CTA:** Download Companion · ci.computer/download

### Video 05 · Twelve years of lesson notes

`rademaker-scene-05-living-notes` · 17.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-notes | Twelve years of lesson notes now sit in Joplin Server on the Core. On Sunday Fernanda finds her first year's scheme of work and reuses it. | Joplin Server, alternative to Evernote | Joplin Server is the server. The Joplin apps are separate. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 06 · Music for building a boat

`rademaker-scene-06-living-audiobook` · 16.27 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-audiobook | Dmitri settles on the sofa with a playlist for his design project. Navidrome streams the songs from the family's own collection on the Core. | Navidrome, alternative to Apple Music | — |

**CTA:** Download Companion · ci.computer/download

### Video 07 · Dmitri builds a boat in blocks

`rademaker-scene-07-living-model` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-model | Dmitri builds a low-poly boat in Blockbench for his design course. The Core serves the browser editor; he exports the project and saves it himself. | Blockbench, alternative to MagicaVoxel | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 08 · The new router needs one change

`rademaker-scene-08-living-dns` · 15.00 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-dns | After a router replacement, Chike restores the family’s configured Pi-hole connection. Devices using that DNS route get the filter again. | Pi-hole, alternative to NextDNS | Requires a compatible DNS route. Unblocked lookups still reach their DNS provider. |

**CTA:** Download Companion · ci.computer/download

### Video 09 · A sketch of the water cycle

`rademaker-scene-09-kitchen-diagram` · 16.27 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-diagram | For Friday’s lesson, Fernanda sketches the water cycle in Excalidraw. She exports the drawing from her browser, then saves it with her lesson materials. | Excalidraw, alternative to Miro | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 10 · Five essays before each break

`rademaker-scene-10-kitchen-merge` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-merge | At the breakfast bar, Fernanda starts a timer in Super Productivity. She marks five essays, takes a break and starts the next batch. | Super Productivity, alternative to Todoist | — |

**CTA:** Download Companion · ci.computer/download

## Current character-ad scripts

### Fernanda · rademaker-fernanda

**Hook:** Thursday's handout, written at the table

Fernanda used Google Workspace for class handouts. At the long table, she writes Thursday’s lesson in LibreOffice and saves it on the Core.

### Chike · rademaker-chike

**Hook:** Chike updates the bus timetable

At his desk on the landing, Chike pushes his bus timetable code to Forgejo. The Core holds the repository, issues and pull requests together.

### Ayaan · rademaker-ayaan

**Hook:** The sources behind Ayaan's essay

In his room, Ayaan checks a quote for his history essay. Readeck kept a copy on the Core when he saved the article.

### Dmitri · rademaker-dmitri

**Hook:** One install, two laptops

Dmitri installs his games once on the Core. He signs in with his Valve account and plays through a browser on either laptop at home.

**On-card notes:** Steam needs a Valve account. A Core may lack the graphics power a game wants.

## Short-film narration and captions

| Selected stop | Narration / caption | Note |
| --- | --- | --- |
| ftue-plug-in | Fernanda plugs the cable in at the desk by the front door. The Core wakes and opens its own Wi-Fi network. | — |
| ftue-join | Chike joins the Core's own network from his phone, then picks the home network. | — |
| ftue-hello | At the desk by the door, Fernanda sends her agent a first message. She reads the reply before choosing a task. | Messages pass through the chat service you choose. |
| living-session | Dmitri installs his games once on the Core. He signs in with his Valve account and plays through a browser on either laptop at home. | Steam needs a Valve account. A Core may lack the graphics power a game wants. |
| kitchen-handout | Fernanda used Google Workspace for class handouts. At the long table, she writes Thursday’s lesson in LibreOffice and saves it on the Core. | — |
| study-repos | At his desk on the landing, Chike pushes his bus timetable code to Forgejo. The Core holds the repository, issues and pull requests together. | — |
| bedroom-sources | In his room, Ayaan checks a quote for his history essay. Readeck kept a copy on the Core when he saved the article. | — |
| outro-street | A teacher's table, a developer's landing, two brothers' rooms and one Companion Core by the door. | — |

The earlier critical audit is retained in the repository and the previous Desktop packet is archived. Current app-operation, hardware, licence and integration verification must follow the scoped claims above; these screenshots establish the local tour UI.
