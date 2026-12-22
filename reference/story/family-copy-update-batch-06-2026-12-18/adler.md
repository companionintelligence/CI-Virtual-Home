# Adler · Sunny Home · updated script

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Copy update complete. Existing apps, cast, scenes and controls are retained. The script and screenshots below are current local review material; published scene links and existing MP4s may still show older copy until deployment and re-rendering.

## Reference details

| Detail | Current source |
| --- | --- |
| Home | Sunny Home |
| Family / variant | Adler · adler |
| Illustrative construction comparison | $350,000 at the historical benchmark; not a valuation or fixed story fact. [Method](cost-reference.json). |
| Headline | A design agency, a rover in progress and one Companion Core. |
| Family introduction | Ruth runs a small design agency from the library lounge, and Noam writes robotics software at a standing desk upstairs. At weekends he builds a rover for the garden. One Companion Core on the credenza serves them both. |
| Authored script | [Source](/home/liam/devel/ci/CI-Virtual-Home/content/families/adler.json) |
| Editable copy book | [Full script](/home/liam/devel/ci/CI-Virtual-Home/copy/houses/sunnyhome.md) |

| Person | Age / role | Work | Profile |
| --- | --- | --- | --- |
| Ruth | 39 / partner | runs a small design agency | Interests are established by the existing tour actions. |
| Noam | 41 / partner | robotics software engineer | Interests are established by the existing tour actions. |

## Changes applied

| Audit finding | Status | Change |
| --- | --- | --- |
| adler-01 | metadata-corrected | Removed both companion name/personality keys and all persona references in titles, bodies, the self-introduction and author notes. Preserved operational jobs/limits, runtime/voice/memory, human/product names, attribution and the stable landing-lupin ID. |
| adler-02 | claim-scoped | Noam now configures a workflow that creates a Nextcloud project folder when Ruth submits a brief with the client name. A concise note scopes its brief-submission trigger and authorized Nextcloud access; no browser-opening or new app/control is claimed. |
| adler-03 | claim-scoped | Replaced the inherited all-data-on-Core claim with the configured brief-to-project-folder task. |
| adler-04 | claim-scoped | Kept the weather-page motivation and known-domain/client DNS scope. Added a compatible router/forwarder route note and author verification of published DNS port 8053 and a client query; no router or application was configured. |
| adler-05 | copy-updated | Closing invites exploring Companion Core for client files and parts lists at home, matching the unchanged hardware button and destination. Preserved the bakery/rover outro and engine-managed signoff. |
| B6-SH-01 | metadata-corrected | Applied shared identity removal across metadata, visible copy, dialogue and hidden notes while preserving actual product names, cast identity and operational limits. |
| B6-SH-02 | claim-scoped | Clarified supplied client-name input and the configured folder trigger/access, kept human reading/sending/ordering, removed blanket locality language and scoped DNS routing. No new apps, services, APIs, panels or controls were added. |
| B6-SH-03 | copy-updated | Aligned the closing invitation with the existing See Companion Core hardware CTA without changing its exact label or URL. |
| B6-SH-04 | copy-updated | Preserved warm named first-run/outro participation and all existing scene/interaction structure. Setup boundaries are copy scopes rather than assertions that captions, stills or derived scripts prove working apps or approved media. |

Operational verification still needed; it is not established by a caption or detail panel.

- pnpm run story:validate -- adler passed: 24 beats, zero errors, zero review findings and zero warnings; 182 spoken film words, within the requested 215-word limit and 205-word target.
- Protected source structure compared against /tmp/ci-batch06-copy-before.json. House/slug/fictional, cast identities/ages/roles/work/archetypes, chapter/beat order and IDs, attribution, apps/replaces/with/service, anchors/cameras/emphasis, film flags, phone headers/rows, chips and CTA label/URL are unchanged. No detail panels or controls added. Original installation/chat/website disclosure notes remain exact.
- The n8n brief-submission trigger, client-folder naming rule, Nextcloud credentials, network route and actual execution remain Verify. The native folder feature is supported; no workflow was configured or run and no telemetry or outbound-data setting was verified.
- Pi-hole’s published DNS endpoint, router/forwarder compatibility and a client query remain Verify. No router/DNS configuration was changed, no domain blocking was tested and no every-banner or safety guarantee is made.
- Local-model route/availability, messaging credentials, supplier-form compatibility, authentication and actual approval enforcement remain untested. Ruth still supplies the new date and reads/sends; Noam supplies parts and checks/places the order himself.
- Parent owns all ten derived scene plans, both ads, film timing, bakes/manifests, shared exports, Desktop material and rendered media. Source text and on-card notes are ready for propagation; no shared file, package, geometry, capture or media was edited here.
- The source and this resolution JSON are final and frozen after validation. Script validation is not proof of installed apps, household equipment, geometry, speech/audio/video or release readiness.
- Parent final wording keeps Ruth’s supplied-date/check/send sequence without an unverified model-location assertion, or narrows the driveway purpose to review alerts rather than all recordings, as applicable. Protected metadata is unchanged.

## Fixed details at each stop

| Stop | Headline | App | Person | Use | Scene description | Active element |
| --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | A parcel for the lounge | Setup / household context | Noam | Setup or shared family context | First run; wide view of front door | front door; caption navigation |
| 02 `ftue-unbox` | Ruth empties the parcel | Setup / household context | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 03 `ftue-plug-in` | One press wakes the Core | Setup / household context | Noam | Setup or shared family context | First run; close view of core | core; caption navigation |
| 04 `ftue-join` | Ruth joins on her phone | Setup / household context | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 05 `ftue-pick` | Two agents for two jobs | [Nextcloud](https://hub.ci.computer/store/nextcloud), [Gitea](https://hub.ci.computer/store/gitea) | Noam | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 06 `ftue-hello` | Ruth sends her first message | [Hermes](https://hub.ci.computer/store/ci-hermes) | Ruth | an agent that connects to chat apps, email and more from one self-hosted app | First run; medium view of core | core; caption navigation |
| 07 `living-music` | The old CDs play again | [Navidrome](https://hub.ci.computer/store/navidrome) | Ruth | stream your own music collection to any device | The sofa and the Core; wide view of sofa | sofa; caption navigation |
| 08 `living-dns` | A weather page full of banners | [Pi-hole](https://hub.ci.computer/store/pi-hole) | Noam | block ads, trackers and bad domains at the DNS level | The sofa and the Core; medium view of sofa | sofa; caption navigation |
| 09 `ruth-pipeline` | Ruth turns down one enquiry | [EspoCRM](https://hub.ci.computer/store/espocrm) | Ruth | manage customers, sales pipelines, campaigns and support cases in a CRM you host | Ruth in the library lounge; medium view of sofa | sofa; caption navigation |
| 10 `ruth-clients` | The bakery’s new labels | [Nextcloud](https://hub.ci.computer/store/nextcloud) | Ruth | your files, calendar and contacts on your own Core, synced to your devices | Ruth in the library lounge; wide view of room | room; caption navigation |
| 11 `ruth-flow` | A folder for each brief | [n8n](https://hub.ci.computer/store/n8n), [Nextcloud](https://hub.ci.computer/store/nextcloud) | Noam | connect a configured brief workflow to Nextcloud to create project folders | Ruth in the library lounge; medium view of room | room; caption navigation |
| 12 `ruth-draft` | Ruth checks the delay note | [Hermes](https://hub.ci.computer/store/ci-hermes) | Ruth | an agent that connects to chat apps, email and more from one self-hosted app | Ruth in the library lounge; medium view of sofa | sofa; caption navigation |
| 13 `ruth-vault` | A new client portal password | [VaultWarden](https://hub.ci.computer/store/vaultwarden) | Ruth | store every password in a vault you host, working with the Bitwarden apps | Ruth in the library lounge; close view of core | core; caption navigation |
| 14 `ruth-print` | One PDF for the printer | [Stirling-PDF](https://hub.ci.computer/store/stirling-pdf) | Ruth | merge, split, compress and convert PDFs on your own Core | The trestle table; close view of trestle table | trestle table; caption navigation |
| 15 `kitchen-lemons` | The olive oil runs low | [HomeHub](https://hub.ci.computer/store/homehub) | Noam | keep a shared household shopping list | The kitchen counter; medium view of range | range; caption navigation |
| 16 `kitchen-receipts` | What did the printing cost? | [Paperless-ngx](https://hub.ci.computer/store/paperless) | Ruth | scan and file your paperwork; it reads every page, tags it and makes it searchable | The kitchen counter; close view of counter run | counter run; caption navigation |
| 17 `kitchen-visit` | Ruth makes room for a visitor | [Baikal](https://hub.ci.computer/store/baikal) | Ruth | a small CalDAV and CardDAV server for your calendars and contacts | The kitchen counter; close view of fridge | fridge; caption navigation |
| 18 `landing-notebook` | Why does the rover drift left? | [Open WebUI](https://hub.ci.computer/store/open-webui), [JupyterLab](https://hub.ci.computer/store/jupyterlab) | Noam | chat with models running on your own Core, from any browser | Noam at the standing desk; medium view of bookshelf | bookshelf; caption navigation |
| 19 `landing-repo` | A steering fix for the rover | [Gitea](https://hub.ci.computer/store/gitea) | Noam | host private Git repositories, pull requests and issues on your Core | Noam at the standing desk; close view of standing desk | standing desk; caption navigation |
| 20 `landing-lupin` | Noam checks the parts order | [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Noam | an agent with its own browser and coding tools, running in its own sandbox | Noam at the standing desk; medium view of tuxedo sofa | tuxedo sofa; caption navigation |
| 21 `garden-deck` | Ruth revises the bakery logo | [Penpot](https://hub.ci.computer/store/penpot) | Ruth | design and prototype in a web-based design tool you host | Out in the garden; medium view of outdoor table | outdoor table; caption navigation |
| 22 `garden-border` | The orange daisies get a note | [HortusFox](https://hub.ci.computer/store/hortusfox) | Ruth | track your plants, watering and care history, with photos and a garden journal | Out in the garden; medium view of flowers | flowers; caption navigation |
| 23 `garden-rover` | A wiring photo for the repairer | [Immich](https://hub.ci.computer/store/immich) | Noam | back up, search and organise your family photos and videos | Out in the garden; wide view of flowers | flowers; caption navigation |
| 24 `outro-street` | The bakery and the rover | Setup / household context | Family | Setup or shared family context | Your turn; wide view of street | street; caption navigation |

## Current tour script and interaction screenshots

These views show the current copy on desktop and mobile. Before/after pairs document the existing More panel only. The other stops have caption views, not new app operations or prop animations.

### 01 · A parcel for the lounge

`ftue-delivery`

Noam collects a parcel at the front door. He carries the Companion Core through the kitchen to the lounge credenza.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/01-mobile.jpg>) |

### 02 · Ruth empties the parcel

`ftue-unbox`

Inside: the Companion Core, a power cable, a quick-start guide and a recovery USB drive. Ruth lays them out beside the credenza.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/02-mobile.jpg>) |

### 03 · One press wakes the Core

`ftue-plug-in`

Noam plugs in the cable and Ruth presses the button. The Core wakes and opens its own Wi-Fi network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/03-mobile.jpg>) |

### 04 · Ruth joins on her phone

`ftue-join`

On her phone, Ruth opens the Wi-Fi settings and joins the Core’s own network. Then she chooses the home network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/04-mobile.jpg>) |

### 05 · Two agents for two jobs

`ftue-pick`

Ruth chooses Hermes in the Companion Hub store. Noam picks OpenClaw. They add Nextcloud and Gitea, then walk away.

**Note:** Installing apps uses the internet.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/05-mobile.jpg>) |

### 06 · Ruth sends her first message

`ftue-hello`

Ruth messages her agent. It answers from the Core across the room.

**Agent:** Hello, Ruth. What is first on the list?

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/06-mobile.jpg>) |

### 07 · The old CDs play again

`living-music`

Sun reaches the rug while Ruth plays albums she ripped from old CDs. Navidrome streams them from the Core to her phone over the home Wi-Fi.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/07-mobile.jpg>) |

### 08 · A weather page full of banners

`living-dns`

Noam sees more banners than weather. He sets the router to use Pi-hole, which blocks known ad and tracker domains for devices using its DNS.

**Note:** Requires a compatible DNS route from your router or forwarder to the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/08-mobile.jpg>) |

### 09 · Ruth turns down one enquiry

`ruth-pipeline`

Monday morning, two enquiries arrive and only one fits the month. Ruth quotes one and declines the other. EspoCRM keeps both records on the Core for next time.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/09-mobile.jpg>) |

### 10 · The bakery’s new labels

`ruth-clients`

The bakery sends Ruth its label artwork. She’s switched from Google Drive to Nextcloud for client files. The originals stay on her lounge Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/10-mobile.jpg>) |

### 11 · A folder for each brief

`ruth-flow`

Noam configures n8n for Ruth. When she submits a brief with the client’s name, the workflow creates a project folder in Nextcloud.

**Note:** Requires a configured brief-submission trigger and authorized Nextcloud access.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/11-mobile.jpg>) |

### 12 · Ruth checks the delay note

`ruth-draft`

The print shop runs a day late. Ruth gives her agent the new date. She checks its draft for the bakery, then sends it herself.

**Agent:** Here is the bakery note. Please read it before you send it.

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/12-mobile.jpg>) |

### 13 · A new client portal password

`ruth-vault`

Ruth has VaultWarden generate a new password for a client portal. She can open the vault on the Core with the Bitwarden apps.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/13-mobile.jpg>) |

### 14 · One PDF for the printer

`ruth-print`

At the trestle table, Ruth combines the label artwork and spec sheet in Stirling-PDF. The printer gets one file.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/14-mobile.jpg>) |

### 15 · The olive oil runs low

`kitchen-lemons`

Chickpeas simmer on the range and the oil runs low. Noam adds a bottle to the shopping list in HomeHub, and Ruth sees it on her phone.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/15-mobile.jpg>) |

### 16 · What did the printing cost?

`kitchen-receipts`

The accountant needs a printing receipt. At the counter, Ruth searches Paperless-ngx by supplier and checks the total.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/16-mobile.jpg>) |

### 17 · Ruth makes room for a visitor

`kitchen-visit`

Noam’s sister visits on Saturday. Ruth moves a proof check to Friday. Baikal keeps the family calendar in sync on both phones.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/17-mobile.jpg>) |

### 18 · Why does the rover drift left?

`landing-notebook`

Noam’s garden rover veers left on gravel. He plots wheel speeds in JupyterLab, then asks a local model in Open WebUI about the slower wheel.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/18-mobile.jpg>) |

### 19 · A steering fix for the rover

`landing-repo`

At his standing desk, Noam pushes the steering fix to Gitea. He keeps the rover’s code on the Core downstairs.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/19-mobile.jpg>) |

### 20 · Noam checks the parts order

`landing-lupin`

Noam gives his agent a list of motor parts. It fills the supplier’s order form in its own browser. Noam checks it and places the order himself.

**Note:** OpenClaw reaches websites over your home internet.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/20-mobile.jpg>) |

### 21 · Ruth revises the bakery logo

`garden-deck`

Ruth takes her laptop to the deck table. She revises the bakery logo in Penpot and saves it on the Core indoors.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/21-mobile.jpg>) |

### 22 · The orange daisies get a note

`garden-border`

The orange daisies on the front lawn are still in flower. Ruth adds a photo and a note in HortusFox, so next year she knows how long they last.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/22-mobile.jpg>) |

### 23 · A wiring photo for the repairer

`garden-rover`

Out by the daisies, Noam searches Immich for the rover’s wiring photos. He sends the repair shop a close view of the connector.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/23-mobile.jpg>) |

### 24 · The bakery and the rover

`outro-street`

Ruth’s label artwork and Noam’s rover code share a Companion Core in the library lounge.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/24-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/adler/24-mobile.jpg>) |

### Closing

Explore Companion Core for your client files and parts lists at home.

[See Companion Core](https://ci.computer/core)

## Ten current scene-video scripts

These scripts derive from the tour. Caption notes and per-part app labels are now included in the review export, matching the video renderer. Existing recordings and MP4s are not new renders of this copy.

### Video 01 · The bakery’s new labels

`adler-scene-01-ruth-clients` · 16.27 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| ruth-clients | The bakery sends Ruth its label artwork. She’s switched from Google Drive to Nextcloud for client files. The originals stay on her lounge Core. | Nextcloud, alternative to Google Drive | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 02 · A steering fix for the rover

`adler-scene-02-landing-repo` · 15.00 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| landing-repo | At his standing desk, Noam pushes the steering fix to Gitea. He keeps the rover’s code on the Core downstairs. | Gitea, alternative to GitHub | — |

**CTA:** Download Companion · ci.computer/download

### Video 03 · Noam checks the parts order

`adler-scene-03-landing-lupin` · 17.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| landing-lupin | Noam gives his agent a list of motor parts. It fills the supplier’s order form in its own browser. Noam checks it and places the order himself. | OpenClaw | OpenClaw reaches websites over your home internet. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 04 · Ruth revises the bakery logo

`adler-scene-04-garden-deck` · 15.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| garden-deck | Ruth takes her laptop to the deck table. She revises the bakery logo in Penpot and saves it on the Core indoors. | Penpot, alternative to Figma | — |

**CTA:** Download Companion · ci.computer/download

### Video 05 · The old CDs play again

`adler-scene-05-living-music` · 17.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-music | Sun reaches the rug while Ruth plays albums she ripped from old CDs. Navidrome streams them from the Core to her phone over the home Wi-Fi. | Navidrome, alternative to Spotify | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 06 · A weather page full of banners

`adler-scene-06-living-dns` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-dns | Noam sees more banners than weather. He sets the router to use Pi-hole, which blocks known ad and tracker domains for devices using its DNS. | Pi-hole, alternative to AdGuard | Requires a compatible DNS route from your router or forwarder to the Core. |

**CTA:** Download Companion · ci.computer/download

### Video 07 · Ruth turns down one enquiry

`adler-scene-07-ruth-pipeline` · 17.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| ruth-pipeline | Monday morning, two enquiries arrive and only one fits the month. Ruth quotes one and declines the other. EspoCRM keeps both records on the Core for next time. | EspoCRM, alternative to Salesforce | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 08 · A folder for each brief

`adler-scene-08-ruth-flow` · 15.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| ruth-flow | Noam configures n8n for Ruth. When she submits a brief with the client’s name, the workflow creates a project folder in Nextcloud. | n8n, alternative to Zapier | Requires a configured brief-submission trigger and authorized Nextcloud access. |

**CTA:** Download Companion · ci.computer/download

### Video 09 · Ruth checks the delay note

`adler-scene-09-ruth-draft` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| ruth-draft | The print shop runs a day late. Ruth gives her agent the new date. She checks its draft for the bakery, then sends it herself. | Hermes | Messages pass through the chat service you choose. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 10 · A new client portal password

`adler-scene-10-ruth-vault` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| ruth-vault | Ruth has VaultWarden generate a new password for a client portal. She can open the vault on the Core with the Bitwarden apps. | VaultWarden, alternative to LastPass | — |

**CTA:** Download Companion · ci.computer/download

## Current character-ad scripts

### Ruth · adler-ruth

**Hook:** The bakery’s new labels

The bakery sends Ruth its label artwork. She’s switched from Google Drive to Nextcloud for client files. The originals stay on her lounge Core.

### Noam · adler-noam

**Hook:** A steering fix for the rover

At his standing desk, Noam pushes the steering fix to Gitea. He keeps the rover’s code on the Core downstairs.

## Short-film narration and captions

| Selected stop | Narration / caption | Note |
| --- | --- | --- |
| ftue-delivery | Noam collects a parcel at the front door. He carries the Companion Core through the kitchen to the lounge credenza. | — |
| ftue-plug-in | Noam plugs in the cable and Ruth presses the button. The Core wakes and opens its own Wi-Fi network. | — |
| ftue-hello | Ruth messages her agent. It answers from the Core across the room. | Messages pass through the chat service you choose. |
| ruth-clients | The bakery sends Ruth its label artwork. She’s switched from Google Drive to Nextcloud for client files. The originals stay on her lounge Core. | — |
| landing-repo | At his standing desk, Noam pushes the steering fix to Gitea. He keeps the rover’s code on the Core downstairs. | — |
| landing-lupin | Noam gives his agent a list of motor parts. It fills the supplier’s order form in its own browser. Noam checks it and places the order himself. | OpenClaw reaches websites over your home internet. |
| garden-deck | Ruth takes her laptop to the deck table. She revises the bakery logo in Penpot and saves it on the Core indoors. | — |
| outro-street | Ruth’s label artwork and Noam’s rover code share a Companion Core in the library lounge. | — |

The earlier critical audit is retained in the repository and the previous Desktop packet is archived. Current app-operation, hardware, licence and integration verification must follow the scoped claims above; these screenshots establish the local tour UI.
