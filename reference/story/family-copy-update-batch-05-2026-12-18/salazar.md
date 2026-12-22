# Salazar · Payorote · updated script

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Copy update complete. Existing apps, cast, scenes and controls are retained. The script and screenshots below are current local review material; published scene links and existing MP4s may still show older copy until deployment and re-rendering.

## Reference details

| Detail | Current source |
| --- | --- |
| Home | Payorote |
| Family / variant | Salazar · salazar |
| Illustrative construction comparison | $140,000 at the historical benchmark; not a valuation or fixed story fact. [Method](cost-reference.json). |
| Headline | A painter, a developer and one Companion Core in a treehouse. |
| Family introduction | Valeria paints and sells prints from the studio loft, and Rafael builds software for clients from the study nook. One Companion Core, on his desk, serves both of their small businesses. |
| Authored script | [Source](/home/liam/devel/ci/CI-Virtual-Home/content/families/salazar.json) |
| Editable copy book | [Full script](/home/liam/devel/ci/CI-Virtual-Home/copy/houses/payorote.md) |

| Person | Age / role | Work | Profile |
| --- | --- | --- | --- |
| Valeria | 36 / partner | painter, sells prints | Interests are established by the existing tour actions. |
| Rafael | 38 / partner | freelance developer | Interests are established by the existing tour actions. |

## Changes applied

| Audit finding | Status | Change |
| --- | --- | --- |
| salazar-01 | copy-updated | Removed both companion name/personality keys and all naming/self-identification prose. The greeting, release-note request and form caption use unnamed agents; legacy beat IDs, human names, operational jobs/limits and agent settings remain. |
| salazar-02 | claim-scoped | Scoped n8n capability to configured inputs/connections and local execution. Valeria enters the print order and checks the packing slip; a short note states that the input, template and output require a configured workflow. |
| salazar-03 | claim-scoped | Made Valeria's manual import of the selected recorded ride file into Wanderer explicit, preserving the meadow bench and Friday boathouse stop. Notes scope compatible files, external map/routing services and installed-version verification. |
| salazar-04 | claim-scoped | Named the imported pencil-sketch image and explicit vector export. Removed the unverified durable-on-Core save claim; export destination and persistent Core folder requirements are scoped in concise notes. |
| salazar-05 | claim-scoped | Valeria supplies the six-print list; the unnamed agent prepares the framer's form. Her field review and own send remain. The existing website-internet note is retained and extended with a shared-browser-session requirement. |
| salazar-06 | claim-scoped | Scoped Home Assistant capability and note to compatible locally controlled devices, preserving the itself/no-cloud-account sentence. Jellyfin now names compatible devices and a loaded library/client prerequisite while retaining the owned-art replay. |
| salazar-07 | copy-updated | Replaced the Hub-store shopping instruction with exploring Companion Core for shared creative, client and everyday routines. Protected Core CTA label/URL and engine signoff behavior remain. |
| B5-SH-01 | copy-updated | Removed personal agent identities and trait fields throughout source prose while retaining the OpenClaw product name, human identities, stable legacy IDs and bounded review/send decisions. |
| B5-SH-02 | claim-scoped | Added concrete order input/checking, vector import/export, manual route import and browser handoff boundaries. The model's suggested test is reviewed/copied by Rafael; the catalogue photos are manually uploaded to a WordPress draft. Device/media requirements use short card notes. |
| B5-SH-03 | copy-updated | Aligned closing prose with See Companion Core and its existing /core destination. |
| B5-SH-04 | claim-scoped | Preserved warm named setup and outro participation, sound separate family moments and all scenes/controls. Authored notes distinguish narrated creative tasks and configured app routes from any live demo or media approval. |

Operational verification still needed; it is not established by a caption or detail panel.

- pnpm run story:validate -- salazar passed: 0 errors, 0 review, 0 warnings; 23 beats; estimated film about 94 seconds and 196 spoken words. Node's experimental type-stripping notice is not a story warning.
- Protected comparison against /tmp/ci-batch05-copy-before.json passed: house/slug/fictional, cast identities/ages/roles/work/archetypes, chapter/beat order/IDs, member/agent/approval/speaker IDs, app/replaces/with/service, chips, anchors/camera/emphasis, film flags, phone kind/header/rows, detail-panel presence and CTA label/URL are unchanged.
- Only authored text and companion name/personality keys changed. Runtime/voice/memory and existing bounded jobs/limits remain. Sound named setup, Forgejo checkpoint, pantry, chores, photo transfer, color note, proposal reading and outro are unchanged.
- All seven family findings and B5-SH-01..04 are covered. Existing internet-install and OpenClaw website disclosures remain; form-review scope was appended to the latter. Eight author notes remain within 240 characters each, and service chip contracts were preserved.
- No apps, workflows, servers, filesystems, licences, devices or browser sessions were configured or tested. n8n template/input/output and endpoints, pinned Endurain/Wanderer transfer/editing, Inkscape durable path and the framer's accessible human-review session remain Verify.
- The Home Assistant scene still requires compatible local bulb/TV integrations; the actual devices and Jellyfin library/client were not certified. The itself/no-cloud-account qualifier and the no USB/Zigbee/energy-saving boundary are preserved.
- Open WebUI/JupyterLab steps remain a human-reviewed/copied/run suggestion, not a direct integration or general accuracy promise. WordPress remains an on-Core draft, without a public storefront/payment/remote-access claim.
- Parent owns all ten derived scene cuts, both character ads, film timing, bakes/manifests, shared code, Desktop material and audiovisual verification. No new panels, demos, integrations, renders or geometry changes were made.
- Phase-one source and resolutions are saved and frozen before the independent Gill audit. Parent may refine final language/disclosures; later source concerns will be sent rather than edited.

## Fixed details at each stop

| Stop | Headline | App | Person | Use | Scene description | Active element |
| --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | Rafael carries the parcel in | Setup / household context | Rafael | Setup or shared family context | First run; wide view of front door | front door; caption navigation |
| 02 `ftue-unbox` | Valeria slits the tape | Setup / household context | Valeria | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 03 `ftue-plug-in` | Rafael plugs in the cable | Setup / household context | Family | Setup or shared family context | First run; close view of core | core; caption navigation |
| 04 `ftue-join` | Valeria joins from her phone | Setup / household context | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 05 `ftue-pick` | Valeria chooses OpenClaw first | [Inkscape](https://hub.ci.computer/store/inkscape), [Forgejo](https://hub.ci.computer/store/forgejo) | Rafael | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 06 `ftue-hello` | Valeria starts a conversation | [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Valeria | an agent with its own browser and tools, running in its own sandbox | First run; medium view of core | core; caption navigation |
| 07 `nook-tag` | Rafael tags the invoice script | [Forgejo](https://hub.ci.computer/store/forgejo) | Rafael | host your own Git repositories, issues and pull requests on your Core | Rafael in the study nook; wide view of core | core; caption navigation |
| 08 `nook-aspen` | Which libraries need an upgrade? | [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Rafael | an agent with its own browser and tools, running in its own sandbox | Rafael in the study nook; wide view of room | room; caption navigation |
| 09 `nook-model` | The script skips a day | [Open WebUI](https://hub.ci.computer/store/open-webui), [JupyterLab](https://hub.ci.computer/store/jupyterlab) | Rafael | chat with models running on your own Core, from any browser | Rafael in the study nook; medium view of core | core; caption navigation |
| 10 `nook-flow` | Valeria’s order becomes a packing slip | [n8n](https://hub.ci.computer/store/n8n) | Valeria | run workflows on your Core using the inputs and connections you configure | Rafael in the study nook; wide view of room | room; caption navigation |
| 11 `nook-pdf` | One file for a month’s work | [Stirling-PDF](https://hub.ci.computer/store/stirling-pdf) | Rafael | merge, split, compress and convert PDFs on your own Core | Rafael in the study nook; close view of room | room; caption navigation |
| 12 `living-scene` | Rafael links the lamp and TV | [Home Assistant](https://hub.ci.computer/store/home-assistant) | Rafael | control compatible devices through configured local integrations | The hearth room; medium view of chesterfield sofa | chesterfield sofa; caption navigation |
| 13 `living-timelapse` | Valeria replays a canvas in time-lapse | [Jellyfin](https://hub.ci.computer/store/jellyfin) | Valeria | stream your own movies, shows and music to compatible devices | The hearth room; wide view of wall tv | wall tv; caption navigation |
| 14 `kitchen-pantry` | Olive oil and lemons | [Grocy](https://hub.ci.computer/store/grocy) | Valeria | track the pantry, shopping lists, recipes, chores and household habits in one place | The kitchen; close view of counter run | counter run; caption navigation |
| 15 `kitchen-chores` | Rafael takes the recycling | [Donetick](https://hub.ci.computer/store/donetick) | Rafael | assign and track household chores and recurring tasks, with NFC tag completion | The kitchen; medium view of fridge | fridge; caption navigation |
| 16 `loft-lines` | Valeria redraws the sketch | [Inkscape](https://hub.ci.computer/store/inkscape) | Valeria | draw logos, diagrams and line art as vector graphics, in your browser | Valeria in the studio loft; medium view of easel | easel; caption navigation |
| 17 `loft-photos` | Smaller canvas photos | [PairDrop](https://hub.ci.computer/store/pairdrop), [Mazanoke](https://hub.ci.computer/store/mazanoke) | Valeria | send files between phones and laptops on the same Wi-Fi | Valeria in the studio loft; close view of writing desk | writing desk; caption navigation |
| 18 `loft-shop` | The print catalog | [WordPress](https://hub.ci.computer/store/wordpress) | Rafael | run a website or blog on your own Core | Valeria in the studio loft; wide view of writing desk | writing desk; caption navigation |
| 19 `loft-hazel` | Valeria checks the order form | [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Valeria | an agent with its own browser and tools, running in its own sandbox | Valeria in the studio loft; medium view of writing desk | writing desk; caption navigation |
| 20 `loft-notes` | How to mix that green | [Obsidian](https://hub.ci.computer/store/obsidian) | Valeria | the Obsidian note app in your browser; notes stay as local Markdown files | Valeria in the studio loft; close view of easel | easel; caption navigation |
| 21 `garden-statement` | A proposal read aloud | [LibreOffice](https://hub.ci.computer/store/libreoffice) | Rafael | the LibreOffice suite in your browser, saved on your Core | Decks and meadow; medium view of planter | planter; caption navigation |
| 22 `garden-ride` | Friday’s ride gets a route | [Endurain](https://hub.ci.computer/store/endurain), [Wanderer](https://hub.ci.computer/store/wanderer) | Valeria | track runs, rides and gear and see your fitness stats on your own server | Decks and meadow; wide view of bench | bench; caption navigation |
| 23 `outro-street` | Two treehouse businesses | Setup / household context | Family | Setup or shared family context | Your turn; wide view of street | street; caption navigation |

## Current tour script and interaction screenshots

These views show the current copy on desktop and mobile. Before/after pairs document the existing More panel only. The other stops have caption views, not new app operations or prop animations.

### 01 · Rafael carries the parcel in

`ftue-delivery`

A parcel waits at the top of the steps. Rafael carries it to the study nook, where Valeria clears the desk.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/01-mobile.jpg>) |

### 02 · Valeria slits the tape

`ftue-unbox`

Inside: the Companion Core, a power cable, a quick-start guide and a recovery USB drive. Valeria lifts the Core out and sets it on the desk.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/02-mobile.jpg>) |

### 03 · Rafael plugs in the cable

`ftue-plug-in`

The cable goes in, and Valeria presses the button. The Core wakes and opens its own Wi-Fi network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/03-mobile.jpg>) |

### 04 · Valeria joins from her phone

`ftue-join`

From the study nook, Valeria opens the Wi-Fi settings on her phone and joins the Core’s own network. Then she picks the home network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/04-mobile.jpg>) |

### 05 · Valeria chooses OpenClaw first

`ftue-pick`

In the Companion Hub store, Valeria picks OpenClaw and Inkscape, and Rafael adds Forgejo. The installs carry on while the two of them make breakfast.

**Note:** Installing apps uses the internet.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/05-mobile.jpg>) |

### 06 · Valeria starts a conversation

`ftue-hello`

Valeria sends her first message to the agent. It replies from the Core beside her.

**Agent:** Hello, Valeria. Where shall we start?

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/06-mobile.jpg>) |

### 07 · Rafael tags the invoice script

`nook-tag`

A client needs the latest invoice script. Rafael tags the release in Forgejo, where he keeps the code and its history on the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/07-mobile.jpg>) |

### 08 · Which libraries need an upgrade?

`nook-aspen`

Rafael asks his agent to check three software libraries. It reads the release notes in its browser and summarizes changes. Rafael decides which upgrades to make.

**Agent:** Here is what changed. Please read it before you upgrade.

**Note:** OpenClaw reaches websites over your home internet.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/08-mobile.jpg>) |

### 09 · The script skips a day

`nook-model`

The March invoice looks short. Through Open WebUI, Rafael asks the Core’s model for a test. He runs it in JupyterLab and spots the missing day.

**Note:** Rafael reviews the suggested test and copies it into JupyterLab.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/09-mobile.jpg>) |

### 10 · Valeria’s order becomes a packing slip

`nook-flow`

Valeria enters a print order into the n8n workflow Rafael built on the Core. She checks its packing slip before packing the prints.

**Note:** Order input, slip template and output destination need a configured workflow.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/10-mobile.jpg>) |

### 11 · One file for a month’s work

`nook-pdf`

Rafael needs to send a month of timesheets with his invoice. He uses Stirling-PDF on the Core to merge them into one attachment.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/11-mobile.jpg>) |

### 12 · Rafael links the lamp and TV

`living-scene`

On Saturday afternoon, the floor lamp’s smart bulb and the wall TV switch together in a scene Rafael built. Home Assistant itself needs no cloud account.

**Note:** Requires a compatible bulb and TV with local control configured.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/12-mobile.jpg>) |

### 13 · Valeria replays a canvas in time-lapse

`living-timelapse`

The time-lapse of Valeria’s last canvas plays from Jellyfin on the Core to the wall TV. Rafael asks to see the blue wash again.

**Note:** Needs a loaded media library and a compatible TV client.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/13-mobile.jpg>) |

### 14 · Olive oil and lemons

`kitchen-pantry`

At the counter, Valeria notices they’re almost out of olive oil. She adds it to their shared list in Grocy. Rafael adds lemons.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/14-mobile.jpg>) |

### 15 · Rafael takes the recycling

`kitchen-chores`

By the fridge, Rafael checks their chore list in Donetick. This Sunday he takes the recycling and Valeria takes the compost.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/15-mobile.jpg>) |

### 16 · Valeria redraws the sketch

`loft-lines`

Valeria used Adobe Illustrator for print editions. She imports an image of her pencil sketch into Inkscape, traces it and exports the vector file.

**Note:** Export needs a chosen destination; saving on the Core needs a persistent folder.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/16-mobile.jpg>) |

### 17 · Smaller canvas photos

`loft-photos`

Valeria sends canvas photos from her phone to her laptop over the same Wi-Fi with PairDrop. She makes smaller copies in her browser with Mazanoke.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/17-mobile.jpg>) |

### 18 · The print catalog

`loft-shop`

At Valeria’s desk, Rafael uploads the smaller photos to a WordPress draft. Valeria checks the page on the Core to see how the prints look.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/18-mobile.jpg>) |

### 19 · Valeria checks the order form

`loft-hazel`

Valeria supplies a list of six prints. The agent prepares the framer’s form in its browser. She checks each field and presses send herself.

**Note:** OpenClaw reaches websites over your home internet. Review needs a shared browser session.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/19-mobile.jpg>) |

### 20 · How to mix that green

`loft-notes`

Valeria wants the same green for her next print. Beside the easel, she records the mix in Obsidian as a Markdown file on the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/20-mobile.jpg>) |

### 21 · A proposal read aloud

`garden-statement`

On the deck by the planter, Rafael drafts a client proposal in LibreOffice. Valeria reads the opening aloud before he saves the file to the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/21-mobile.jpg>) |

### 22 · Friday’s ride gets a route

`garden-ride`

From the meadow bench, Valeria compares two recorded lake rides in Endurain. She imports the shorter ride’s file into Wanderer and adds Friday’s boathouse stop.

**Note:** Maps and routing use outside services; the ride needs a compatible GPS file.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/22-mobile.jpg>) |

### 23 · Two treehouse businesses

`outro-street`

Valeria’s print files and Rafael’s code share the Companion Core in the treehouse. So does their shopping list.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/salazar/23-mobile.jpg>) |

### Closing

Explore Companion Core for the art, client work and everyday routines you share. See how it could fit your home.

[See Companion Core](https://ci.computer/core)

## Ten current scene-video scripts

These scripts derive from the tour. Caption notes and per-part app labels are now included in the review export, matching the video renderer. Existing recordings and MP4s are not new renders of this copy.

### Video 01 · Rafael tags the invoice script

`salazar-scene-01-nook-tag` · 16.27 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| nook-tag | A client needs the latest invoice script. Rafael tags the release in Forgejo, where he keeps the code and its history on the Core. | Forgejo, alternative to GitHub | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 02 · Olive oil and lemons

`salazar-scene-02-kitchen-pantry` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-pantry | At the counter, Valeria notices they’re almost out of olive oil. She adds it to their shared list in Grocy. Rafael adds lemons. | Grocy, alternative to AnyList | — |

**CTA:** Download Companion · ci.computer/download

### Video 03 · Valeria redraws the sketch

`salazar-scene-03-loft-lines` · 16.27 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| loft-lines | Valeria used Adobe Illustrator for print editions. She imports an image of her pencil sketch into Inkscape, traces it and exports the vector file. | Inkscape, alternative to Adobe Illustrator | Export needs a chosen destination; saving on the Core needs a persistent folder. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 04 · Valeria checks the order form

`salazar-scene-04-loft-hazel` · 16.27 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| loft-hazel | Valeria supplies a list of six prints. The agent prepares the framer’s form in its browser. She checks each field and presses send herself. | OpenClaw | OpenClaw reaches websites over your home internet. Review needs a shared browser session. |

**CTA:** Download Companion · ci.computer/download

### Video 05 · Which libraries need an upgrade?

`salazar-scene-05-nook-aspen` · 17.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| nook-aspen | Rafael asks his agent to check three software libraries. It reads the release notes in its browser and summarizes changes. Rafael decides which upgrades to make. | OpenClaw | OpenClaw reaches websites over your home internet. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 06 · The script skips a day

`salazar-scene-06-nook-model` · 17.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| nook-model | The March invoice looks short. Through Open WebUI, Rafael asks the Core’s model for a test. He runs it in JupyterLab and spots the missing day. | Open WebUI, alternative to ChatGPT | Rafael reviews the suggested test and copies it into JupyterLab. |

**CTA:** Download Companion · ci.computer/download

### Video 07 · Valeria’s order becomes a packing slip

`salazar-scene-07-nook-flow` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| nook-flow | Valeria enters a print order into the n8n workflow Rafael built on the Core. She checks its packing slip before packing the prints. | n8n, alternative to Zapier | Order input, slip template and output destination need a configured workflow. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 08 · One file for a month’s work

`salazar-scene-08-nook-pdf` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| nook-pdf | Rafael needs to send a month of timesheets with his invoice. He uses Stirling-PDF on the Core to merge them into one attachment. | Stirling-PDF, alternative to Adobe Acrobat | — |

**CTA:** Download Companion · ci.computer/download

### Video 09 · Rafael links the lamp and TV

`salazar-scene-09-living-scene` · 17.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-scene | On Saturday afternoon, the floor lamp’s smart bulb and the wall TV switch together in a scene Rafael built. Home Assistant itself needs no cloud account. | Home Assistant, alternative to Google Home | Requires a compatible bulb and TV with local control configured. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 10 · Valeria replays a canvas in time-lapse

`salazar-scene-10-living-timelapse` · 16.27 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-timelapse | The time-lapse of Valeria’s last canvas plays from Jellyfin on the Core to the wall TV. Rafael asks to see the blue wash again. | Jellyfin, alternative to Plex | Needs a loaded media library and a compatible TV client. |

**CTA:** Download Companion · ci.computer/download

## Current character-ad scripts

### Valeria · salazar-valeria

**Hook:** Olive oil and lemons

At the counter, Valeria notices they’re almost out of olive oil. She adds it to their shared list in Grocy. Rafael adds lemons.

### Rafael · salazar-rafael

**Hook:** Rafael tags the invoice script

A client needs the latest invoice script. Rafael tags the release in Forgejo, where he keeps the code and its history on the Core.

## Short-film narration and captions

| Selected stop | Narration / caption | Note |
| --- | --- | --- |
| ftue-delivery | A parcel waits at the top of the steps. Rafael carries it to the study nook, where Valeria clears the desk. | — |
| ftue-plug-in | The cable goes in, and Valeria presses the button. The Core wakes and opens its own Wi-Fi network. | — |
| ftue-hello | Valeria sends her first message to the agent. It replies from the Core beside her. | — |
| nook-tag | A client needs the latest invoice script. Rafael tags the release in Forgejo, where he keeps the code and its history on the Core. | — |
| kitchen-pantry | At the counter, Valeria notices they’re almost out of olive oil. She adds it to their shared list in Grocy. Rafael adds lemons. | — |
| loft-lines | Valeria used Adobe Illustrator for print editions. She imports an image of her pencil sketch into Inkscape, traces it and exports the vector file. | Export needs a chosen destination; saving on the Core needs a persistent folder. |
| loft-hazel | Valeria supplies a list of six prints. The agent prepares the framer’s form in its browser. She checks each field and presses send herself. | OpenClaw reaches websites over your home internet. Review needs a shared browser session. |
| outro-street | Valeria’s print files and Rafael’s code share the Companion Core in the treehouse. So does their shopping list. | — |

The earlier critical audit is retained in the repository and the previous Desktop packet is archived. Current app-operation, hardware, licence and integration verification must follow the scoped claims above; these screenshots establish the local tour UI.
