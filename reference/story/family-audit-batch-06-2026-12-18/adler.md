> Historical audit: see the [Batch 06 copy update](../family-copy-update-batch-06-2026-12-18/adler.md). Images below preserve the pre-update state; the current Desktop Batch 06 folder contains revised copy.

# Adler · Sunny Home · critical script review

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Review and recommendations only. Current source copy is quoted below. Apps, scenes, interactions and production scripts have not been rewritten in this audit.

A credible couple balances Ruth’s small design agency with Noam’s robotics work and weekend rover. The bakery brief, client records and delay note form a useful business thread; the rover notebook, Git repository, parts order and wiring pictures fit Noam’s interests. Keep the many sound tasks and actual locations. Five targeted findings address digital personas, the configured n8n folder action, inherited blanket data-locality wording, Pi-hole’s published DNS route and the closing invitation. Reviewed all 24 stops, ten exact derived cuts, both character ads and the eight-beat film independently of capture labels.

## Reference facts and current copy

| Detail | Reference |
| --- | --- |
| Home | Sunny Home |
| Family / source variant | Adler · adler |
| Estimated construction comparison | $350,000; approximately 201 m² / 2,164 sq ft of modeled indoor rooms. Historical 2024 benchmark, not a current valuation or fixed story fact. [Method](cost-reference.json). |
| Current headline | A design agency, a rover in progress and one Companion Core. |
| Current family introduction | Ruth runs a small design agency from the library lounge, and Noam writes robotics software at a standing desk upstairs. At weekends he builds a rover for the garden. One Companion Core on the credenza serves them both. |
| Source | [content/families/adler.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/adler.json) |
| Camera lock | [content/families/adler.bake.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/adler.bake.json) |
| Tour on published site | [Published scene](https://homes.ci.computer/room-creator?mode=view&house=sunnyhome&family=adler) · may differ from the captured local build. |

Home, cast, roles, existing apps and scene elements are retained for any later copy pass. Headlines and captions are current editorial copy, not immutable facts. Construction estimates must not be used to infer family income or a real location.

## People and established interests

| Person | Age / role | Work | Authored profile or interests |
| --- | --- | --- | --- |
| Ruth | 39 / partner | runs a small design agency | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Noam | 41 / partner | robotics software engineer | Interests are established by the actions in the tour, not inferred from the name or surname. |

Agent/device names and personalities in the quoted source are legacy copy to review. Recommendations use the agent, the local model, Companion Core or the software product name. Actual people retain their names.

## What works

- Ruth’s client selection, file storage, receipt check and bakery design fit an agency owner. Noam’s plots, Git push and supplied parts list fit a robotics engineer with an explicitly separate weekend hobby.
- The partners cooperate during setup, Noam configures a workflow for Ruth, and Ruth makes time for his sister’s visit. Named first-run/outro participation is appropriate under phase headings.
- Ruth supplies the new print date, reads the draft and sends it herself. Noam supplies a parts list, checks the form and places the order. Existing jobs/limits and channel/website disclosures retain human authority.
- The actual lounge sofa, credenza, trestle table, kitchen appliances, upstairs standing desk, loft sofa, deck table and front orange daisies support the prose. No rendered people, rover animation, app screen or new desk in Ruth’s lounge is required.
- The Pi-hole body already limits blocking to known domains and devices using its DNS. The photo, music and design tasks use owned or supplied material rather than promising access to commercial catalogs.
- EspoCRM keeps inquiry records while Ruth quotes and declines clients herself; this does not promise a paid quoting extension. The password task is supported by VaultWarden’s bundled web vault and compatible clients. Paperless-ngx’s supplier search already leaves checking the amount to Ruth.

## Findings and recommendations

### adler-01 · P1 · members[].companion; ftue-hello; ruth-draft; landing-lupin; authored dialogue and notes; derived cuts 03/09; selected film

Two agent names and personality arrays remain in source. Names appear in titles, bodies, the self-introduction and hidden author notes, even if current UI agent labels are generic. The operational jobs, supplied inputs and human approval limits are already appropriate.

**Recommendation:** Remove companion name and personality keys completely and replace personal identities in visible/hidden prose with each person’s agent or the real product name. Remove the self-naming greeting. Preserve human names, Hermes/OpenClaw, runtime/voice/memory/jobs/limits, all attribution, the stable landing-lupin ID, and existing chat-service/website disclosures.

**Evidence:** [content/families/adler.json:28](</home/liam/devel/ci/CI-Virtual-Home/content/families/adler.json:28>); [content/families/adler.json:31](</home/liam/devel/ci/CI-Virtual-Home/content/families/adler.json:31>); [content/families/adler.json:50](</home/liam/devel/ci/CI-Virtual-Home/content/families/adler.json:50>); [content/families/adler.json:53](</home/liam/devel/ci/CI-Virtual-Home/content/families/adler.json:53>); [content/families/adler.json:253](</home/liam/devel/ci/CI-Virtual-Home/content/families/adler.json:253>); [content/families/adler.json:258](</home/liam/devel/ci/CI-Virtual-Home/content/families/adler.json:258>); [content/families/adler.json:449](</home/liam/devel/ci/CI-Virtual-Home/content/families/adler.json:449>); [content/families/adler.json:737](</home/liam/devel/ci/CI-Virtual-Home/content/families/adler.json:737>); [content/families/adler.json:871](</home/liam/devel/ci/CI-Virtual-Home/content/families/adler.json:871>); [content/families/adler.json:872](</home/liam/devel/ci/CI-Virtual-Home/content/families/adler.json:872>); [reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:291](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:291>); [reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:469](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:469>)

### adler-02 · P2 · ruth-flow popup; derived scene 08

The workflow premise is supported, but opens the matching folder leaves the operation ambiguous: creating a project folder versus opening a browser view. The brief-arrival event and client-to-folder matching rule are not specified. Noam explicitly setting up a workflow is sound; neither the package nor the still proves its configured trigger, credentials or route.

**Recommendation:** Keep Noam configuring n8n for Ruth and the existing Nextcloud mapping. State the intended folder operation plainly: creating a client/project folder from the client name supplied with a brief is supported. Briefly identify the configured intake trigger/rule in existing copy or a concise note. Keep authentication and actual execution as Verify; do not invent a new mail app, agent access or automatic desktop control.

**Evidence:** [content/families/adler.json:398](</home/liam/devel/ci/CI-Virtual-Home/content/families/adler.json:398>); [content/families/adler.json:404](</home/liam/devel/ci/CI-Virtual-Home/content/families/adler.json:404>); [content/families/adler.json:418](</home/liam/devel/ci/CI-Virtual-Home/content/families/adler.json:418>); [../CI-Marketplace/apps/n8n/docker-compose.json:7](</home/liam/devel/ci/CI-Marketplace/apps/n8n/docker-compose.json:7>); [../CI-Marketplace/apps/n8n/docker-compose.json:9](</home/liam/devel/ci/CI-Marketplace/apps/n8n/docker-compose.json:9>); [reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:439](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:439>); [/home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/frames.json:807](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/frames.json:807>); [/home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/11-desktop.jpg](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/11-desktop.jpg>)

### adler-03 · P2 · ruth-flow capability inherited from n8n catalog

The capability says workflows keep the data on the Core without limiting the statement to this configured task. The actual popup/derived part describes a Core folder action and does not make that blanket claim. Default telemetry is separate from workflow contents, and connected nodes can communicate with their chosen services; the examined package does not explicitly disable diagnostics.

**Recommendation:** Scope the capability to running the configured client-folder workflow on the Core. Avoid an all-data or zero-network assurance. Preserve the useful n8n/Nextcloud task and existing service metadata; no public telemetry tutorial or unrelated service comparison is needed.

**Evidence:** [content/families/adler.json:407](</home/liam/devel/ci/CI-Virtual-Home/content/families/adler.json:407>); [content/families/adler.json:418](</home/liam/devel/ci/CI-Virtual-Home/content/families/adler.json:418>); [content/story/catalog-apps.json:4757](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:4757>); [../CI-Marketplace/apps/n8n/docker-compose.json:9](</home/liam/devel/ci/CI-Marketplace/apps/n8n/docker-compose.json:9>); [reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:439](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:439>)

### adler-04 · P2 · living-dns; derived scene 06

The domain/device wording is already appropriately bounded. The material Verify question is routing: this Hub compose maps DNS container port 53 to host port 8053 for both TCP and UDP. A router setting that accepts only a DNS IP is not by itself evidence of a working route to that published endpoint. Existing Hub/router forwarding might supply it, but it has not been verified.

**Recommendation:** Keep the weather-page motivation and known-domain/device scope. Use a concise note to require a compatible DNS route from the router/forwarder to the Core, and retain verification of the published endpoint and a client query. Do not claim the package cannot work, that all routers support a custom DNS port, that every banner disappears, or that DNS blocking guarantees safety. No router/app configuration should be changed for this copy review.

**Evidence:** [content/families/adler.json:307](</home/liam/devel/ci/CI-Virtual-Home/content/families/adler.json:307>); [content/families/adler.json:320](</home/liam/devel/ci/CI-Virtual-Home/content/families/adler.json:320>); [../CI-Marketplace/apps/pi-hole/docker-compose.json:13](</home/liam/devel/ci/CI-Marketplace/apps/pi-hole/docker-compose.json:13>); [../CI-Marketplace/apps/pi-hole/docker-compose.json:16](</home/liam/devel/ci/CI-Marketplace/apps/pi-hole/docker-compose.json:16>); [../CI-Marketplace/apps/pi-hole/docker-compose.json:21](</home/liam/devel/ci/CI-Marketplace/apps/pi-hole/docker-compose.json:21>); [reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:379](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:379>); [/home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/frames.json:564](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/frames.json:564>)

### adler-05 · P2 · closing.body versus closing.cta

The closing invites browsing the Companion Hub store and selecting apps, but the sole See Companion Core button leads to https://ci.computer/core. This is a concrete invitation/destination mismatch even without a price or privacy claim. The separate bakery/rover outro is sound.

**Recommendation:** End the closing by inviting exploration of Companion Core for the household’s client files and parts lists. Preserve the exact button label and destination and the warm outro. Do not add another CTA or type the engine-added signoff into source.

**Evidence:** [content/families/adler.json:856](</home/liam/devel/ci/CI-Virtual-Home/content/families/adler.json:856>); [content/families/adler.json:862](</home/liam/devel/ci/CI-Virtual-Home/content/families/adler.json:862>); [content/families/adler.json:864](</home/liam/devel/ci/CI-Virtual-Home/content/families/adler.json:864>); [content/families/adler.json:865](</home/liam/devel/ci/CI-Virtual-Home/content/families/adler.json:865>)

## Every stop: fixed scene and app details

| Stop | Headline | App | Person | Use | Scene description | Active element | Verdict | Recommendation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | A parcel for the lounge | Setup / family context | Noam | Approved setup or family context | First run; wide view of front door | front door; caption navigation only | Keep | Keep the named setup and route narration. |
| 02 `ftue-unbox` | Ruth empties the parcel | Setup / family context | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep Ruth’s warm participation and existing control structure. |
| 03 `ftue-plug-in` | One press wakes the Core | Setup / family context | Noam | Approved setup or family context | First run; close view of core | core; caption navigation only | Keep | Keep both participants and emphasis. |
| 04 `ftue-join` | Ruth joins on her phone | Setup / family context | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep Ruth’s action and phone header/rows. |
| 05 `ftue-pick` | Two agents for two jobs | [Nextcloud](https://hub.ci.computer/store/nextcloud), [Gitea](https://hub.ci.computer/store/gitea) | Noam | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the choices, warm joint setup and exact installation disclosure. |
| 06 `ftue-hello` | Dahlia says hello | [Hermes](https://hub.ci.computer/store/ci-hermes) | Ruth | an agent that connects to chat apps, email and more from one self-hosted app | First run; medium view of core | core; caption navigation only | Revise | Apply adler-01 while preserving Ruth’s greeting and the chat-service note. |
| 07 `living-music` | The old CDs play again | [Navidrome](https://hub.ci.computer/store/navidrome) | Ruth | stream your own music collection to any device | The sofa and the Core; wide view of sofa | sofa; caption navigation only | Keep | Keep the album source, phone listening and task-specific Spotify mapping. |
| 08 `living-dns` | A weather page full of banners | [Pi-hole](https://hub.ci.computer/store/pi-hole) | Noam | block ads, trackers and bad domains at the DNS level | The sofa and the Core; medium view of sofa | sofa; caption navigation only | Verify | Apply adler-04 with a short compatible-route note and retain DNS/device limitations. |
| 09 `ruth-pipeline` | Ruth turns down one enquiry | [EspoCRM](https://hub.ci.computer/store/espocrm) | Ruth | manage customers, sales pipelines, campaigns and support cases in a CRM you host | Ruth in the library lounge; medium view of sofa | sofa; caption navigation only | Keep | Keep her judgment, two records and scoped Salesforce comparison. |
| 10 `ruth-clients` | The bakery’s new labels | [Nextcloud](https://hub.ci.computer/store/nextcloud) | Ruth | your files, calendar and contacts on your own Core, synced to your devices | Ruth in the library lounge; wide view of room | room; caption navigation only | Keep | Keep the supplied artwork and storage task without adding an unrelated client service. |
| 11 `ruth-flow` | A folder for each brief | [n8n](https://hub.ci.computer/store/n8n), [Nextcloud](https://hub.ci.computer/store/nextcloud) | Noam | connect your apps with workflows, with the data staying on your Core | Ruth in the library lounge; medium view of room | room; caption navigation only | Verify | Apply adler-02 to the operation/setup scope and adler-03 only to the inherited locality claim. |
| 12 `ruth-draft` | Dahlia drafts the delay note | [Hermes](https://hub.ci.computer/store/ci-hermes) | Ruth | an agent that connects to chat apps, email and more from one self-hosted app | Ruth in the library lounge; medium view of sofa | sofa; caption navigation only | Revise | Apply adler-01 and keep the supplied date, review/send, bounded say line and exact disclosure. |
| 13 `ruth-vault` | A new client portal password | [VaultWarden](https://hub.ci.computer/store/vaultwarden) | Ruth | store every password in a vault you host, working with the Bitwarden apps | Ruth in the library lounge; close view of core | core; caption navigation only | Keep | Keep VaultWarden as the server/product name and the existing Bitwarden apps reference; do not claim an automatic portal change. |
| 14 `ruth-print` | One PDF for the printer | [Stirling-PDF](https://hub.ci.computer/store/stirling-pdf) | Ruth | merge, split, compress and convert PDFs on your own Core | The trestle table; close view of trestle table | trestle table; caption navigation only | Keep | Keep the manual merge and one-file payoff for the printer. |
| 15 `kitchen-lemons` | The olive oil runs low | [HomeHub](https://hub.ci.computer/store/homehub) | Noam | keep a shared household shopping list | The kitchen counter; medium view of range | range; caption navigation only | Keep | Keep the shopping action, HomeHub/Cozi mapping and stable ID. |
| 16 `kitchen-receipts` | What did the printing cost? | [Paperless-ngx](https://hub.ci.computer/store/paperless) | Ruth | scan and file your paperwork; it reads every page, tags it and makes it searchable | The kitchen counter; close view of counter run | counter run; caption navigation only | Keep | Keep the lookup and human total check; do not add bank/accounting automation or a receipt-scanning demo. |
| 17 `kitchen-visit` | Ruth makes room for a visitor | [Baikal](https://hub.ci.computer/store/baikal) | Ruth | a small CalDAV and CardDAV server for your calendars and contacts | The kitchen counter; close view of fridge | fridge; caption navigation only | Keep | Keep the Friday/Saturday coordination and existing comparison. |
| 18 `landing-notebook` | Why does the rover drift left? | [Open WebUI](https://hub.ci.computer/store/open-webui), [JupyterLab](https://hub.ci.computer/store/jupyterlab) | Noam | chat with models running on your own Core, from any browser | Noam at the standing desk; medium view of bookshelf | bookshelf; caption navigation only | Keep | Keep the human-led plot/question sequence and both declared apps; no new data bridge or code-writing agent is needed. |
| 19 `landing-repo` | A steering fix for the rover | [Gitea](https://hub.ci.computer/store/gitea) | Noam | host private Git repositories, pull requests and issues on your Core | Noam at the standing desk; close view of standing desk | standing desk; caption navigation only | Keep | Keep the Git push, hobby scope and downstairs storage. |
| 20 `landing-lupin` | Lupin fills in the parts order | [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Noam | an agent with its own browser and coding tools, running in its own sandbox | Noam at the standing desk; medium view of tuxedo sofa | tuxedo sofa; caption navigation only | Revise | Apply adler-01; retain the supplied list, human order approval and exact home-internet note. |
| 21 `garden-deck` | Ruth revises the bakery logo | [Penpot](https://hub.ci.computer/store/penpot) | Ruth | design and prototype in a web-based design tool you host | Out in the garden; medium view of outdoor table | outdoor table; caption navigation only | Keep | Keep the outdoor design moment, Penpot/Figma mapping and local project save. |
| 22 `garden-border` | The orange daisies get a note | [HortusFox](https://hub.ci.computer/store/hortusfox) | Ruth | track your plants, watering and care history, with photos and a garden journal | Out in the garden; medium view of flowers | flowers; caption navigation only | Keep | Keep the human observation and note for comparison next year. |
| 23 `garden-rover` | A wiring photo for the repairer | [Immich](https://hub.ci.computer/store/immich) | Noam | back up, search and organise your family photos and videos | Out in the garden; wide view of flowers | flowers; caption navigation only | Keep | Keep his selected wiring photo and human send; no extra photo/model integration is needed. |
| 24 `outro-street` | The bakery and the rover | Setup / family context | Family / not attributed | Approved setup or family context | Your turn; wide view of street | street; caption navigation only | Keep | Keep the affectionate shared-Core recap and film flag; adjust only the separate invitation. |

## Current script and screenshots at every stop

All screenshots come from the current local build. A “More” before/after pair proves only that the detail panel opens. No home in this batch has a dedicated prop demo. Other screenshots show desktop/mobile caption views, not invented app or furniture interactions.

### 01 · A parcel for the lounge

`ftue-delivery` · **Keep**

**Current caption:** Noam collects a parcel at the front door. He carries the Companion Core through the kitchen to the lounge credenza.

| Check | Assessment |
| --- | --- |
| Character | Noam carries the parcel into the couple’s home. |
| App | Core setup, not a new app feature. |
| Scene | Entry/kitchen/lounge arrangement supports the narrated route and actual credenza. |
| Issue | No rendered person or parcel is required; full route geometry is not certified by a still. |
| Recommendation | Keep the named setup and route narration. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/01-mobile.jpg>) |

### 02 · Ruth empties the parcel

`ftue-unbox` · **Keep**

**Current caption:** Inside: the Companion Core, a power cable, a quick-start guide and a recovery USB drive. Ruth lays them out beside the credenza.

| Check | Assessment |
| --- | --- |
| Character | Ruth participates practically alongside Noam. |
| App | Ordinary authored unboxing explanation. |
| Scene | Core credenza exists; unpacked contents can be narrated offscreen. |
| Issue | First run is a valid phase heading despite absent member attribution. |
| Recommendation | Keep Ruth’s warm participation and existing control structure. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/02-mobile.jpg>) |

### 03 · One press wakes the Core

`ftue-plug-in` · **Keep**

**Current caption:** Noam plugs in the cable and Ruth presses the button. The Core wakes and opens its own Wi-Fi network.

| Check | Assessment |
| --- | --- |
| Character | Noam connects power and Ruth presses the button. |
| App | Fits the existing Core wake/network sequence. |
| Scene | Core close-up and ring/wake emphasis support setup. |
| Issue | No room-beat actor rule should anonymise this joint first-run action. |
| Recommendation | Keep both participants and emphasis. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/03-mobile.jpg>) |

### 04 · Ruth joins on her phone

`ftue-join` · **Keep**

**Current caption:** On her phone, Ruth opens the Wi-Fi settings and joins the Core’s own network. Then she chooses the home network.

| Check | Assessment |
| --- | --- |
| Character | Ruth performs phone setup plausibly. |
| App | The stated Wi-Fi steps match the phone-style setup rows. |
| Scene | Actual Core and illustrative caption; no real network operation was tested. |
| Issue | No attribution issue arises from the generic phase header. |
| Recommendation | Keep Ruth’s action and phone header/rows. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/04-mobile.jpg>) |

### 05 · Two agents for two jobs

`ftue-pick` · **Keep**

**Current caption:** Ruth chooses Hermes in the Companion Hub store. Noam picks OpenClaw. They add Nextcloud and Gitea, then walk away.

| Check | Assessment |
| --- | --- |
| Character | Each partner selects a runtime and tools relevant to their tasks. |
| App | Hermes, OpenClaw, Nextcloud and Gitea are existing named setup choices. |
| Scene | Continues setup at the credenza. |
| Issue | No digital personal name appears here; walking away is ordinary narrative shorthand. |
| Recommendation | Keep the choices, warm joint setup and exact installation disclosure. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/05-mobile.jpg>) |

### 06 · Dahlia says hello

`ftue-hello` · **Revise**

**Current caption:** Ruth messages the agent she named Dahlia. Dahlia answers from the Core across the room.

**Agent dialogue (current source):** Hello, Ruth. I am Dahlia. What is first on the list?

| Check | Assessment |
| --- | --- |
| Character | Ruth initiating contact fits her later client-draft task. |
| App | Hermes messaging is supported; the channel is correctly disclosed. |
| Scene | Core is nearby; no phone/app prop demo is required. |
| Issue | Title/body/self-introduction retain the agent’s personal identity. |
| Recommendation | Apply adler-01 while preserving Ruth’s greeting and the chat-service note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/06-mobile.jpg>) |

### 07 · The old CDs play again

`living-music` · **Keep**

**Current caption:** Sun reaches the rug while Ruth plays albums she ripped from old CDs. Navidrome streams them from the Core to her phone over the home Wi-Fi.

| Check | Assessment |
| --- | --- |
| Character | Ruth taking a music break gives her a life beyond agency administration. |
| App | Navidrome streams her own ripped albums to a client phone; no Spotify catalog import is claimed. |
| Scene | Sofa, rug and windows fit the sunlight/music setting. |
| Issue | Owned-file premise and home-Wi-Fi route are already bounded; no TV is needed. |
| Recommendation | Keep the album source, phone listening and task-specific Spotify mapping. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/07-mobile.jpg>) |

### 08 · A weather page full of banners

`living-dns` · **Verify**

**Current caption:** Noam sees more banners than weather. He sets the router to use Pi-hole, which blocks known ad and tracker domains for devices using its DNS.

| Check | Assessment |
| --- | --- |
| Character | Noam troubleshooting a cluttered page fits his technical interests. |
| App | Pi-hole blocks known domains for clients using its DNS; the package’s host-8053 route needs verification. |
| Scene | Lounge setting is plausible for a router/DNS task; no visible router demo is promised. |
| Issue | The body scope is sound, but a router DNS IP setting alone may not reach this published endpoint. |
| Recommendation | Apply adler-04 with a short compatible-route note and retain DNS/device limitations. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/08-mobile.jpg>) |

### 09 · Ruth turns down one enquiry

`ruth-pipeline` · **Keep**

**Current caption:** Monday morning, two enquiries arrive and only one fits the month. Ruth quotes one and declines the other. EspoCRM keeps both records on the Core for next time.

| Check | Assessment |
| --- | --- |
| Character | Ruth choosing one inquiry for limited agency capacity is a concrete business decision. |
| App | EspoCRM stores customer/lead records; the text does not claim its quoting extension generates the quote. |
| Scene | Lounge sofa is the established work location, not an invented office desk. |
| Issue | No paid quotation-pack or automatic acceptance/decline workflow is asserted. |
| Recommendation | Keep her judgment, two records and scoped Salesforce comparison. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/09-mobile.jpg>) |

### 10 · The bakery’s new labels

`ruth-clients` · **Keep**

**Current caption:** The bakery sends Ruth its label artwork. She’s switched from Google Drive to Nextcloud for client files. The originals stay on her lounge Core.

| Check | Assessment |
| --- | --- |
| Character | Bakery artwork fits Ruth’s agency work and the later label/printing thread. |
| App | Nextcloud client-file storage fits the Google Drive alternative; ordinary receipt of files need not imply automatic email integration. |
| Scene | Actual lounge/Core location matches where her working files are stored. |
| Issue | No sole-copy, zero-sharing or automatic Drive migration promise is made. |
| Recommendation | Keep the supplied artwork and storage task without adding an unrelated client service. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/10-mobile.jpg>) |

### 11 · A folder for each brief

`ruth-flow` · **Verify**

**Current caption:** Noam sets up an n8n workflow for Ruth. When a client brief arrives, it opens the matching Nextcloud folder on the Core.

| Check | Assessment |
| --- | --- |
| Character | Noam helping configure Ruth’s client workflow fits both partners’ roles. |
| App | Native n8n Nextcloud folder operations are supported after trigger/credentials/rule configuration. |
| Scene | The actual lounge is correctly used; Noam may appear in Ruth’s chapter because he is the declared actor. |
| Issue | Creates a project folder versus opens a folder view is ambiguous; actual intake/authentication is unverified. The separate capability overstates locality. |
| Recommendation | Apply adler-02 to the operation/setup scope and adler-03 only to the inherited locality claim. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/11-mobile.jpg>) |

### 12 · Dahlia drafts the delay note

`ruth-draft` · **Revise**

**Current caption:** The print shop runs a day late. Ruth messages Dahlia the new date. Dahlia drafts the bakery note on the Core’s local model, and Ruth reads and sends it herself.

**Agent dialogue (current source):** Here is the bakery note. Please read it before you send it.

| Check | Assessment |
| --- | --- |
| Character | Ruth supplies the changed print date and reads/sends the bakery note herself. |
| App | A local-model Hermes draft from supplied notes fits the job and limits; chat remains separately disclosed. |
| Scene | Sofa work continues the bakery thread. |
| Issue | Personal agent names remain in title/body; the human handoff is already sound. |
| Recommendation | Apply adler-01 and keep the supplied date, review/send, bounded say line and exact disclosure. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/12-mobile.jpg>) |

### 13 · A new client portal password

`ruth-vault` · **Keep**

**Current caption:** Ruth has VaultWarden generate a new password for a client portal. She can open the vault on the Core with the Bitwarden apps.

| Check | Assessment |
| --- | --- |
| Character | A client-portal credential fits an agency owner’s practical work. |
| App | VaultWarden’s bundled web vault/compatible clients support password generation and vault access. |
| Scene | Core close-up is a storage metaphor, not a demonstrated credential screen. |
| Issue | No concrete feature contradiction; a real secure endpoint, client connection and portal update were not tested. |
| Recommendation | Keep VaultWarden as the server/product name and the existing Bitwarden apps reference; do not claim an automatic portal change. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/13-mobile.jpg>) |

### 14 · One PDF for the printer

`ruth-print` · **Keep**

**Current caption:** At the trestle table, Ruth combines the label artwork and spec sheet in Stirling-PDF. The printer gets one file.

| Check | Assessment |
| --- | --- |
| Character | Ruth assembling artwork and a spec sheet fits the bakery print job. |
| App | Stirling-PDF can combine supplied PDF material. No shared-folder automation or press-ready colour certification is claimed. |
| Scene | Actual dining trestle table matches the text. |
| Issue | The One PDF title gives a reasonable document-merging context; no new format service or print integration is needed. |
| Recommendation | Keep the manual merge and one-file payoff for the printer. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/14-mobile.jpg>) |

### 15 · The olive oil runs low

`kitchen-lemons` · **Keep**

**Current caption:** Chickpeas simmer on the range and the oil runs low. Noam adds a bottle to the shopping list in HomeHub, and Ruth sees it on her phone.

| Check | Assessment |
| --- | --- |
| Character | Noam notices low oil while cooking; Ruth sees the shared list. |
| App | HomeHub’s actual package includes a collaborative household shopping list. |
| Scene | Range, pot and oil props fit; the legacy beat ID need not match the current ingredient. |
| Issue | No missing-lemons finding: the stable ID is not narration and the body is about olive oil. |
| Recommendation | Keep the shopping action, HomeHub/Cozi mapping and stable ID. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/15-mobile.jpg>) |

### 16 · What did the printing cost?

`kitchen-receipts` · **Keep**

**Current caption:** The accountant needs a printing receipt. At the counter, Ruth searches Paperless-ngx by supplier and checks the total.

| Check | Assessment |
| --- | --- |
| Character | Ruth retrieving an agency expense for her accountant fits her role. |
| App | Paperless-ngx supports searchable imported receipts and supplier metadata/text; she checks the amount herself. |
| Scene | Kitchen counter exists; no scanner or live app screen is required. |
| Issue | The actual body is a bounded existing-archive lookup. Catalog OCR/tagging shorthand is not treated as proof of perfect recognition. |
| Recommendation | Keep the lookup and human total check; do not add bank/accounting automation or a receipt-scanning demo. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/16-mobile.jpg>) |

### 17 · Ruth makes room for a visitor

`kitchen-visit` · **Keep**

**Current caption:** Noam’s sister visits on Saturday. Ruth moves a proof check to Friday. Baikal keeps the family calendar in sync on both phones.

| Check | Assessment |
| --- | --- |
| Character | Ruth reschedules proof work to make room for Noam’s sister, a warm household decision. |
| App | Baikal is a sync server for compatible calendar clients; the text does not present it as a phone editor. |
| Scene | Fridge/kitchen location fits an offscreen phone calendar check. |
| Issue | Client configuration is untested, but the independent calendar example is sensible. |
| Recommendation | Keep the Friday/Saturday coordination and existing comparison. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/17-mobile.jpg>) |

### 18 · Why does the rover drift left?

`landing-notebook` · **Keep**

**Current caption:** Noam’s garden rover veers left on gravel. He plots wheel speeds in JupyterLab, then asks a local model in Open WebUI about the slower wheel.

| Check | Assessment |
| --- | --- |
| Character | Plotting wheel speeds and asking about the slower wheel fits a robotics engineer’s garden project. |
| App | JupyterLab handles plots; Open WebUI handles a local-model question. A human can describe the observation without an automatic notebook integration. |
| Scene | Actual upper-landing bookshelf is the declared anchor, near the standing desk. |
| Issue | No automatic diagnosis, guaranteed fix or model reading of private notebooks is claimed. Local model availability remains a setup assumption. |
| Recommendation | Keep the human-led plot/question sequence and both declared apps; no new data bridge or code-writing agent is needed. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/18-mobile.jpg>) |

### 19 · A steering fix for the rover

`landing-repo` · **Keep**

**Current caption:** At his standing desk, Noam pushes the steering fix to Gitea. He keeps the rover’s code on the Core downstairs.

| Check | Assessment |
| --- | --- |
| Character | Noam pushing his own steering change follows the rover investigation and his software skills. |
| App | Gitea Git hosting fits. No CI runner, Mirror or GitHub synchronization is claimed. |
| Scene | Full frame 19 confirms the upstairs standing desk; Core is actually downstairs. |
| Issue | No specific contradiction or reason to replace a weekend project with employer code. |
| Recommendation | Keep the Git push, hobby scope and downstairs storage. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/19-mobile.jpg>) |

### 20 · Lupin fills in the parts order

`landing-lupin` · **Revise**

**Current caption:** Noam hands his agent Lupin a list of motor parts. Lupin fills in the supplier’s order form in its own browser. Noam reads it and places the order himself.

| Check | Assessment |
| --- | --- |
| Character | Noam supplies motor parts, checks the form and places the order, fitting his rover hobby. |
| App | OpenClaw’s browser errand fits its operational job; no autonomous purchasing or coding is asserted. |
| Scene | Actual loft sofa matches the resolved couch anchor; a supplier form need not be rendered. |
| Issue | Personal agent identities remain in title/body. Website compatibility, login and actual approval enforcement are untested. |
| Recommendation | Apply adler-01; retain the supplied list, human order approval and exact home-internet note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/20-mobile.jpg>) |

### 21 · Ruth revises the bakery logo

`garden-deck` · **Keep**

**Current caption:** Ruth takes her laptop to the deck table. She revises the bakery logo in Penpot and saves it on the Core indoors.

| Check | Assessment |
| --- | --- |
| Character | Ruth revising a bakery logo continues her agency work in a different comfortable setting. |
| App | Penpot’s design/vector workflow fits a logo revision and hosted save; no full print-production feature claim is made. |
| Scene | Full frame 21 confirms an actual deck dining table and seating. |
| Issue | No patio/deck mismatch here. A laptop or completed logo need not be a rendered app demo. |
| Recommendation | Keep the outdoor design moment, Penpot/Figma mapping and local project save. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/21-mobile.jpg>) |

### 22 · The orange daisies get a note

`garden-border` · **Keep**

**Current caption:** The orange daisies on the front lawn are still in flower. Ruth adds a photo and a note in HortusFox, so next year she knows how long they last.

| Check | Assessment |
| --- | --- |
| Character | A dated flower photo is a plausible household interest beyond Ruth’s agency role. |
| App | HortusFox notes/photos/history fit tracking flowering observations. |
| Scene | Full mobile frame 22 and house data show the actual orange daisy bed. |
| Issue | No automatic species identification, sensor reading or guaranteed bloom prediction is claimed. |
| Recommendation | Keep the human observation and note for comparison next year. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/22-mobile.jpg>) |

### 23 · A wiring photo for the repairer

`garden-rover` · **Keep**

**Current caption:** Out by the daisies, Noam searches Immich for the rover’s wiring photos. He sends the repair shop a close view of the connector.

| Check | Assessment |
| --- | --- |
| Character | Noam finding a connector photo for a repair shop fits an engineer who may use a specialist repairer. |
| App | Immich can search his supplied photo library; he chooses and sends the close view. |
| Scene | The second daisy bed is an actual garden location; the rover/photo can be offscreen. |
| Issue | No need to infer a new professional obligation or an autonomous repair diagnosis. |
| Recommendation | Keep his selected wiring photo and human send; no extra photo/model integration is needed. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/23-mobile.jpg>) |

### 24 · The bakery and the rover

`outro-street` · **Keep**

**Current caption:** Ruth’s label artwork and Noam’s rover code share a Companion Core in the library lounge.

| Check | Assessment |
| --- | --- |
| Character | Ruth’s bakery files and Noam’s rover code recap both partners’ interests. |
| App | Repeats established storage rather than adding a capability. |
| Scene | Street/aerial home view suits the closing overview. |
| Issue | No household-doer correction applies to this outro. The separate closing invitation has adler-05. |
| Recommendation | Keep the affectionate shared-Core recap and film flag; adjust only the separate invitation. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/24-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/adler/24-mobile.jpg>) |

## Closing review

**Current closing:** Your client files and parts lists can sit on a Companion Core at home. Browse the Companion Hub store and pick your first apps.

**Revise:** The client-files/parts-list benefit fits. The Hub-store invitation conflicts with the existing See Companion Core hardware button.

**Recommendation:** Apply adler-05 to the invitation while preserving its CTA label/URL and engine-managed signoff. Keep outro-street’s bakery-and-rover recap.

## Ten derived scene-video scripts

These are current plans cut from the tour. They are not ten newly rendered, independently voiced UnCloud episodes. Their issues generally inherit the source-stop issues. A short intentional excerpt is distinguished from a contradiction.

### 01 · The bakery’s new labels

`adler-scene-01-ruth-clients` · 16.27 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| ruth-clients | The bakery sends Ruth its label artwork. She’s switched from Google Drive to Nextcloud for client files. The originals stay on her lounge Core. | Nextcloud, alternative to Google Drive | — |

**Issue:** Client artwork stored in Nextcloud fits Ruth’s agency and the existing lounge/Core setting.

**Recommendation:** Keep the supplied-file storage task and Google Drive mapping.

### 02 · A steering fix for the rover

`adler-scene-02-landing-repo` · 15.00 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| landing-repo | At his standing desk, Noam pushes the steering fix to Gitea. He keeps the rover’s code on the Core downstairs. | Gitea, alternative to GitHub | — |

**Issue:** The Git push fits Noam’s hobby, software role and visible standing desk.

**Recommendation:** Keep the Gitea/GitHub task comparison without CI or synchronization claims.

### 03 · Lupin fills in the parts order

`adler-scene-03-landing-lupin` · 18.27 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| landing-lupin | Noam hands his agent Lupin a list of motor parts. Lupin fills in the supplier’s order form in its own browser. Noam reads it and places the order himself. | OpenClaw | OpenClaw reaches websites over your home internet. |

**Issue:** The hook/body retain the agent identity. Supplied parts and Noam’s final order placement are sound; this exact part includes the websites note.

**Recommendation:** Apply adler-01 while retaining the browser errand, human check/order and existing disclosure/credits.

### 04 · Ruth revises the bakery logo

`adler-scene-04-garden-deck` · 15.47 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| garden-deck | Ruth takes her laptop to the deck table. She revises the bakery logo in Penpot and saves it on the Core indoors. | Penpot, alternative to Figma | — |

**Issue:** The actual deck table supports Ruth’s Penpot logo revision.

**Recommendation:** Keep the design task and Figma mapping without an unsupported press-ready promise.

### 05 · The old CDs play again

`adler-scene-05-living-music` · 17.07 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-music | Sun reaches the rug while Ruth plays albums she ripped from old CDs. Navidrome streams them from the Core to her phone over the home Wi-Fi. | Navidrome, alternative to Spotify | — |

**Issue:** Owned CD rips, home Wi-Fi and phone listening fit Navidrome.

**Recommendation:** Keep the own-collection premise and scoped Spotify alternative.

### 06 · A weather page full of banners

`adler-scene-06-living-dns` · 16.67 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-dns | Noam sees more banners than weather. He sets the router to use Pi-hole, which blocks known ad and tracker domains for devices using its DNS. | Pi-hole, alternative to AdGuard | — |

**Issue:** The known-domain/client wording is good; the Hub package’s host-8053 DNS route remains unverified.

**Recommendation:** Apply adler-04 with a short compatible-router/forwarder qualification; keep the weather motivation.

### 07 · Ruth turns down one enquiry

`adler-scene-07-ruth-pipeline` · 17.87 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| ruth-pipeline | Monday morning, two enquiries arrive and only one fits the month. Ruth quotes one and declines the other. EspoCRM keeps both records on the Core for next time. | EspoCRM, alternative to Salesforce | — |

**Issue:** Ruth’s capacity decision and EspoCRM records fit a small agency. No in-app quote-generation feature is asserted.

**Recommendation:** Keep her choice and the existing Salesforce task mapping.

### 08 · A folder for each brief

`adler-scene-08-ruth-flow` · 15.47 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| ruth-flow | Noam sets up an n8n workflow for Ruth. When a client brief arrives, it opens the matching Nextcloud folder on the Core. | n8n, alternative to Zapier | — |

**Issue:** The native folder task is possible, but the intended operation and configured brief trigger/matching rule need scope. The all-data capability is not part of this narrower narration.

**Recommendation:** Apply adler-02 here; apply adler-03 only where the inherited capability is used. Keep both declared apps.

### 09 · Dahlia drafts the delay note

`adler-scene-09-ruth-draft` · 18.67 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| ruth-draft | The print shop runs a day late. Ruth messages Dahlia the new date. Dahlia drafts the bakery note on the Core’s local model, and Ruth reads and sends it herself. | Hermes | Messages pass through the chat service you choose. |

**Issue:** The hook/body still name the agent; supplied date and human read/send are appropriate. This exact part carries the chat-service note.

**Recommendation:** Apply adler-01, retaining the delay motivation, human approval, note and real software credits.

### 10 · A new client portal password

`adler-scene-10-ruth-vault` · 15.87 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| ruth-vault | Ruth has VaultWarden generate a new password for a client portal. She can open the vault on the Core with the Bitwarden apps. | VaultWarden, alternative to LastPass | — |

**Issue:** A compatible bundled web vault/client can generate and save a credential for Ruth’s portal task.

**Recommendation:** Keep the VaultWarden/LastPass comparison and existing client reference; do not recast it as the official Bitwarden server.

## Character ads

### Ruth · adler-ruth

**Current hook:** The bakery’s new labels

**Current captions:** The bakery sends Ruth its label artwork. She’s switched from Google Drive to Nextcloud for client files. The originals stay on her lounge Core.

**Keep:** The single ruth-clients excerpt fits the agency owner, supplied bakery artwork and Nextcloud file-hosting target. It does not contain an agent identity or an automatic mail/Drive migration claim.

**Recommendation:** Keep hook, caption, Nextcloud/Google Drive comparison, disclosures and See Companion Core CTA. Ready is planning metadata; no independently voiced master is certified.

### Noam · adler-noam

**Current hook:** A steering fix for the rover

**Current captions:** At his standing desk, Noam pushes the steering fix to Gitea. He keeps the rover’s code on the Core downstairs.

**Keep:** The landing-repo excerpt matches Noam’s software skills, weekend rover and actual upstairs standing desk. Core storage downstairs is consistent.

**Recommendation:** Keep the Git push, Gitea/GitHub mapping, disclosures and existing Core CTA. Do not add CI, Mirror or employer-code claims.

## Short-film selection

**Revise:** The selected beats are ftue-delivery, ftue-plug-in, ftue-hello, ruth-clients, landing-repo, landing-lupin, garden-deck and outro-street. They balance the couple’s agency and rover threads. The greeting and parts-order beat retain digital identities. The bake/snapshot estimate is 93.032 seconds with voiceSha null; that is a plan, not approved speech or an independently voiced short master.

**Recommendation:** Keep all eight film flags and their order. Propagate adler-01 into greeting/order text and adler-05 into the closing. Preserve human inputs and order approval, existing disclosures, warm joint setup and actual scene paths. Parent can refresh speech and captions from final authorized copy.

| Selected stop | Current caption |
| --- | --- |
| ftue-delivery | Noam collects a parcel at the front door. He carries the Companion Core through the kitchen to the lounge credenza. |
| ftue-plug-in | Noam plugs in the cable and Ruth presses the button. The Core wakes and opens its own Wi-Fi network. |
| ftue-hello | Ruth messages the agent she named Dahlia. Dahlia answers from the Core across the room. |
| ruth-clients | The bakery sends Ruth its label artwork. She’s switched from Google Drive to Nextcloud for client files. The originals stay on her lounge Core. |
| landing-repo | At his standing desk, Noam pushes the steering fix to Gitea. He keeps the rover’s code on the Core downstairs. |
| landing-lupin | Noam hands his agent Lupin a list of motor parts. Lupin fills in the supplier’s order form in its own browser. Noam reads it and places the order himself. |
| garden-deck | Ruth takes her laptop to the deck table. She revises the bakery logo in Penpot and saves it on the Core indoors. |
| outro-street | Ruth’s label artwork and Noam’s rover code share a Companion Core in the library lounge. |

## Recommended next update

- Apply adler-01 to both companion objects, all three named-agent stops, self-introduction and hidden notes. Preserve operational fields, attribution and the legacy landing-lupin ID.
- Clarify the configured n8n brief-to-folder operation and trigger/rule under adler-02, and replace the inherited broad data-residence capability under adler-03. Keep both apps and Noam helping Ruth.
- Add a concise compatible-DNS-route qualification under adler-04. Leave the actual Hub/router/client route as Verify rather than attempting configuration during editorial work.
- Align the closing invitation to the unchanged Core hardware CTA under adler-05. Preserve warm named setup/outro participants.
- Retain sound tasks without new setup tutorials: owned music, CRM records, supplied client files, manual PDF merge, household shopping, checked receipt totals, calendar sync, notebook/model question, Git push, reviewed order, vector logo and garden/photo records.
- After authorized text edits, parent can regenerate the ten derived plans, both ads and film timing, preserving exact notes/chips and existing paths/controls. No new audiovisual master or running app session is established by those plans.

## Product evidence

- [n8n: Nextcloud node](https://docs.n8n.io/integrations/builtin/app-nodes/n8n-nodes-base.nextcloud/): The node supports creating folders and other file/folder operations with configured credentials. This supports a project-folder workflow; it does not establish the brief-arrival trigger, naming rule, authentication or an automatic browser-opening action in this household.

- [n8n: privacy](https://docs.n8n.io/privacy-and-security/privacy.md): Self-hosted workflow payloads and credentials are distinct from default-enabled usage telemetry. Connected services also receive the data their nodes send. Local workflow execution is not a blanket assurance that all data stays on the Core; household workflow destinations and settings remain unverified.

- [Pi-hole: prerequisites](https://docs.pi-hole.net/main/prerequisites/): Pi-hole DNS normally uses TCP/UDP port 53 and needs a reachable stable address. The examined Hub compose publishes that service at host port 8053, so a compatible router/forwarder or other verified DNS route is needed. The scene does not prove that route exists.

- [Vaultwarden: upstream README](https://github.com/dani-garcia/vaultwarden): Vaultwarden is an unofficial compatible server with a modified web-vault client bundled in its containers; web-vault access needs a secure context. This supports the existing vault/client task without treating the server as the official Bitwarden service. Installed endpoint/client compatibility was not tested.

- [Bitwarden: password generator](https://bitwarden.com/help/generator/): Web, browser-extension, desktop and mobile clients expose password-generation tools, including in a login item. Together with the bundled compatible web vault, this supports Ruth’s ordinary password task. It does not prove a password was saved or changed at the external client portal.

- [Paperless-ngx: basic usage](https://docs.paperless-ngx.com/usage/): Imported documents can receive OCR, searchable archive versions and metadata matching. Supplier lookup in an existing archive is a supported task; it need not imply a live scanner or automatic receipt-amount extraction. Ruth’s explicit check of the total remains useful.

- [Paperless-ngx: advanced matching](https://docs.paperless-ngx.com/advanced_usage/): Tags and correspondents can use configured rules or learned matching, with training and data-dependent limitations. This supports the catalog capability in ordinary terms, without certifying every OCR result or assigned supplier. No household matching configuration was tested.

## Limits

- This phase was read-only except for this audit JSON. Adler production source, bake, house/plan, catalog, packages, manifests, shared code and Desktop captures were not edited. Nwachukwu phase-one source/resolutions were already saved, validated and frozen; no later source edits were made during this audit.
- Reviewed the full family story, two cast/companion records, bounded jobs/limits/runtime/voice/memory, eight chapters, all 24 stops, two authored say lines, six author notes, closing, ten exact snapshot cuts, both current character ads and the eight-beat film. This legacy source has no separate profile-bio/day-outline field or detail panels; none was invented or required.
- Viewed both /home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/contact-sheets/adler-desktop.jpg and adler-mobile.jpg. Full frames inspected in the same Batch06 screenshots/adler folder: 11-desktop.jpg, 18-mobile.jpg, 19-desktop.jpg, 21-desktop.jpg and 22-mobile.jpg.
- frames.json records all 24 IDs in desktop and mobile: 48 base frames, no More panels, no demo pins, zero reported horizontal overflow and zero target overlap. Parent reports zero page overflow. Bounded cards can scroll; initial footer cropping is not automatically inaccessible text. These measurements and still views do not certify all transitions, accessibility, geometry, app behavior or release readiness.
- House/plan/bake and views agree on the credenza Core, lounge sofa, dining trestle table, upstairs standing desk/bookshelves, loft sofa, outdoor deck table and orange front-lawn daisies. The deck is an actual modelled deck here, unlike a patio-only home. Ruth’s lounge has no desk; the visible neighboring cube-storage unit is not proof that her authored work location is wrong.
- No rendered humans, phones, laptops at every action, supplier web page, live DNS test, wheel plot or rover animation is required. The script narrates offscreen tasks; captions and navigation do not operate apps or change props. The standing-desk monitor is visible furniture, not evidence of Gitea running.
- Seven focused primary sources cover the native folder action, locality, DNS endpoint, vault/client generation and document matching. Other app-fit decisions use the catalog, media and relevant packages; every app was not independently tested or researched. No installed app, model, router, credential, library, supplier form or household setup was operated or configured.
- Pi-hole’s published 8053 endpoint is a specific routing question, not proof the app or household router is incapable. n8n’s native Nextcloud folder operation is supported, but the intake trigger, credentials, matching rule and workflow results remain Verify. The narrower actual scene text is distinguished from the inherited broad capability.
- VaultWarden’s generator wording is reasonable application shorthand because its container includes a compatible web-vault client and the body names the client apps. No unsupported server-side generation or automatic portal-password change was inferred. Secure-context/client setup remains untested; the unofficial server must not be renamed as the official Bitwarden service.
- EspoCRM record keeping does not imply its paid quotation/sales-pack features: Ruth can quote outside the CRM and retain inquiry records. HomeHub’s actual household-list target matches the oil task. Paperless-ngx supports OCR/search/matching, but Ruth checks the amount and no perfect OCR or automatic accounting export is certified.
- The JupyterLab plot followed by a question about the slower wheel is a sensible human-led sequence, not a claim Open WebUI automatically reads a notebook or generates a verified steering fix. Noam pushing his own fix is separate from a CI run, Gitea Mirror or automatic GitHub synchronization. The rover remains his stated weekend hobby, not newly invented employer/client code.
- The business and garden scenes can be separate stages of the bakery project and ordinary household moments. Monday inquiries, Friday proof work, a Saturday visitor and later design revisions do not establish a single continuous-day contradiction or a new deadline. No cultural biography, dietary identity, household income or additional occupation was inferred.
- The source’s no-cloud-key author note is a scenario assumption, not configuration proof or a zero-network guarantee. Hermes chat uses the chosen service, OpenClaw visits supplier sites, and other optional cloud routes depend on setup. Keep the actual chat-service and websites notes; no unrestricted file access, agent posting or autonomous purchasing was inferred.
- The exact snapshot includes part text, note, chips, hook and end panel. Cuts 03 and 09 already carry their website/chat disclosures and real software attribution. Cut 08 has a narrower folder narrative than the source capability. No missing-note finding was manufactured from an older export.
- Ten cuts have estimated durations from 15 to 18.67 seconds; they are derived scripts, not ten existing independent 18-second UnCloud masters. Current ads are only adler-ruth and adler-noam; ready is planning metadata. existing-media.json is empty and parent reports no matching local MP4/WebM from its repository/Desktop search. No media discovery, build or new render was run here.
- app-media.json has general QA assets such as Pi-hole sign-in, HortusFox dashboard and Immich welcome images, not this family’s task recordings. Most other relevant entries have logos without accepted task screenshots. These assets do not prove client-file intake, DNS routing, saved passwords or a supplier order.
- cost-reference.json is a historical modelled house-construction comparison, not a current quote, household income or fixed family fact. No savings figure or unrelated service comparison is recommended. Hub app $0/Privacy & costs UI does not certify hardware, optional services, client compatibility or every paid feature as free.
- Keep is an editorial judgment; Verify preserves a concrete untested setup question; Revise identifies a copy issue. Neither automated capture success nor a Keep row is a real-app, geometry, speech, media or deployment certification.

[Desktop contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/contact-sheets/adler-desktop.jpg>) · [Mobile contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/contact-sheets/adler-mobile.jpg>)
