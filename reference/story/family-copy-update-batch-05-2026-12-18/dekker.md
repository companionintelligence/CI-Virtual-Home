# Dekker · Blue Dormer Cottage · updated script

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Copy update complete. Existing apps, cast, scenes and controls are retained. The script and screenshots below are current local review material; published scene links and existing MP4s may still show older copy until deployment and re-rendering.

## Reference details

| Detail | Current source |
| --- | --- |
| Home | Blue Dormer Cottage |
| Family / variant | Dekker · dekker |
| Illustrative construction comparison | $260,000 at the historical benchmark; not a valuation or fixed story fact. [Method](cost-reference.json). |
| Headline | Two grandparents, a grandson and one Companion Core on a living-room shelf. |
| Family introduction | Willem, a retired accountant, keeps the household paperwork at the dining table, and Greet cooks and tends the garden. Their grandson Joris, ten, studies in the guest room. One Companion Core stands on the shelf in the living room. |
| Authored script | [Source](/home/liam/devel/ci/CI-Virtual-Home/content/families/dekker.json) |
| Editable copy book | [Full script](/home/liam/devel/ci/CI-Virtual-Home/copy/houses/onestory.md) |

| Person | Age / role | Work | Profile |
| --- | --- | --- | --- |
| Willem | 71 / grandparent | retired accountant | Interests are established by the existing tour actions. |
| Greet | 69 / grandparent | cooks, keeps the garden | Interests are established by the existing tour actions. |
| Joris | 10 / child | primary school | Interests are established by the existing tour actions. |

## Changes applied

| Audit finding | Status | Change |
| --- | --- | --- |
| dekker-01 | copy-updated | Removed both agent name/personality records and all personal identity prose, including greeting dialogue and hidden author notes. Generic agent wording retains actual software/human names, functional settings and human checks. |
| dekker-02 | claim-scoped | Contact copy establishes the shared Nextcloud address book and Willem's connected client. Calendar copy uses Greet's calendar app connected to Baikal; concise notes establish sharing and phone-client prerequisites while preserving the separate tasks. |
| dekker-03 | claim-scoped | The loaf reminder explicitly follows a timer ending. Its short note scopes timer configuration, ntfy phone subscription and variable push settings; the story retains Greet gardening and Willem's workflow without inventing an oven sensor or phone OS. |
| dekker-04 | metadata-corrected | Changed the chapter to the location-neutral 'Joris’s stories and notes'. Author notes now place the audiobook on the guest bed, identify the existing bee shot's primary-bedroom view and omit obsolete pricing-tail assertions. All scenes, poses and factual captions remain. |
| dekker-05 | copy-updated | Added the concise Immich first-start note to the source album card. The already moved album premise remains. The author annotation now matches the card; renderer/export note propagation requires no code change. |
| dekker-06 | claim-scoped | Greet explicitly gives the agent her Jotty seed list before browser basket preparation, then checks the items and pays herself. Her operational job/limits now describe that bounded errand; the website-internet disclosure is unchanged. |
| dekker-07 | copy-updated | Closing invites seeing how Companion Core fits family life, matching the existing hardware button. CTA label/URL are unchanged and the engine supplies the signoff. |
| B5-SH-01 | copy-updated | Removed personal digital identities and personality fields throughout visible and hidden prose, preserving runtime/voice/memory, cast and attribution IDs, human participation and stable beat IDs. |
| B5-SH-02 | claim-scoped | Scoped connected contact/calendar clients, timed phone notifications and the supplied seed-list handoff. Companion Memory capability now refers to chosen connected information; the checked letters, manual send/payment and all original disclosures remain. |
| B5-SH-03 | copy-updated | Aligned closing prose with See Companion Core while preserving its exact label and destination. |
| B5-SH-04 | claim-scoped | Retained named human first-run/outro participation, all existing controls and scene paths. Copy describes the intended family tasks; no operating-app, new demo or audiovisual-master proof was added. |

Operational verification still needed; it is not established by a caption or detail panel.

- pnpm run story:validate -- dekker passed: 23 beats, 198 spoken film words, 0 errors, 0 review, 0 warnings.
- Protected fields match /tmp/ci-batch05-copy-before.json. The first five setup beats, all pre-existing disclosures, phone structure/headers/row counts and detail-panel presence remain unchanged. Only allowed copy and removal of agent identity fields changed.
- Contact/Calendar sharing and phone clients, timer trigger, ntfy subscription/push delivery, shop/browser session, model route, Memory inputs and persisted vault/media setup were not configured or tested. Copy bounds these uses without asserting deployment verification.
- Existing per-part notes/chips already propagate. Parent owns regenerated cuts, ads, film/timing, bakes, manifests, shared code and Desktop material. This pass did not build, capture, render or change interactions.
- All seven dekker findings and applicable B5-SH-01 through B5-SH-04 are accounted for. Source and this resolution file are frozen after the saved validation checkpoint.

## Fixed details at each stop

| Stop | Headline | App | Person | Use | Scene description | Active element |
| --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | A parcel for the shelf | Setup / household context | Willem | Setup or shared family context | First run; wide view of front door | front door; caption navigation |
| 02 `ftue-unbox` | Unbox the Companion Core | Setup / household context | Greet | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 03 `ftue-plug-in` | Plug it in | Setup / household context | Family | Setup or shared family context | First run; close view of core | core; caption navigation |
| 04 `ftue-join` | Join it from a phone | Setup / household context | Willem | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 05 `ftue-pick` | Pick the first agents and apps | [Paperless-ngx](https://hub.ci.computer/store/paperless), [KitchenOwl](https://hub.ci.computer/store/kitchenowl) | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 06 `ftue-hello` | Willem says good morning | [Hermes](https://hub.ci.computer/store/ci-hermes) | Willem | an agent that connects to chat apps, email and more from one self-hosted app | First run; medium view of core | core; caption navigation |
| 07 `living-album` | Pictures of Joris’s first summer | [Immich](https://hub.ci.computer/store/immich) | Greet | back up, search and organize your family photos and videos | The living room; medium view of sofa | sofa; caption navigation |
| 08 `living-contacts` | A neighbor’s number on both phones | [Nextcloud](https://hub.ci.computer/store/nextcloud) | Greet | store files, calendars and contacts on your Core, with device sync configured | The living room; close view of sofa | sofa; caption navigation |
| 09 `living-audio` | Willem hears his brother sing | [mStream](https://hub.ci.computer/store/mstream) | Willem | stream your own music from your Core to a browser or an app | The living room; medium view of loveseat | loveseat; caption navigation |
| 10 `joris-windmill` | Joris starts a windmill story | [Audiobookshelf](https://hub.ci.computer/store/audiobookshelf) | Joris | listen to your audiobooks and podcasts, and pick up where you left off | Joris’s stories and notes; medium view of headboard bed | headboard bed; caption navigation |
| 11 `joris-honey` | What does the honey label say? | [LibreTranslate](https://hub.ci.computer/store/libretranslate) | Joris | translate text and documents on your own Core | Joris’s stories and notes; wide view of room | room; caption navigation |
| 12 `joris-bees` | From honey to a bee project | [Obsidian](https://hub.ci.computer/store/obsidian) | Joris | the Obsidian note app in your browser; notes stay as local Markdown files | Joris’s stories and notes; close view of sleigh bed | sleigh bed; caption navigation |
| 13 `kitchen-apples` | Apple cake from windfalls | [Grocy](https://hub.ci.computer/store/grocy), [KitchenOwl](https://hub.ci.computer/store/kitchenowl) | Greet | track the pantry, shopping lists, recipes, chores and household habits in one place | Greet in the kitchen; medium view of breakfast bar | breakfast bar; caption navigation |
| 14 `kitchen-loaf` | Time to check the loaf | [n8n](https://hub.ci.computer/store/n8n), [ntfy](https://hub.ci.computer/store/ntfy) | Greet | connect your apps with workflows | Greet in the kitchen; close view of range | range; caption navigation |
| 15 `kitchen-diary` | Friday’s harvest assembly | [Baikal](https://hub.ci.computer/store/baikal) | Greet | a small CalDAV and CardDAV server for your calendars and contacts | Greet in the kitchen; medium view of fridge | fridge; caption navigation |
| 16 `dining-receipts` | Willem tips out the biscuit tin | [Paperless-ngx](https://hub.ci.computer/store/paperless) | Willem | scan and file your paperwork; it reads every page, tags it and makes it searchable | Willem at the dining table; close view of pedestal dining table | pedestal dining table; caption navigation |
| 17 `dining-vault` | Greet finds the Wi-Fi password | [VaultWarden](https://hub.ci.computer/store/vaultwarden) | Greet | store every password in a vault you host | Willem at the dining table; medium view of room | room; caption navigation |
| 18 `dining-service` | When was the oven serviced? | [Companion Memory](https://hub.ci.computer/store/ci-memory) | Willem | stores the information you choose to connect for your agents to use | Willem at the dining table; medium view of pedestal dining table | pedestal dining table; caption navigation |
| 19 `dining-insurance` | Willem saves for spring's bill | [monetr](https://hub.ci.computer/store/monetr) | Willem | budget around recurring expenses by setting money aside for upcoming bills and goals | Willem at the dining table; wide view of pedestal dining table | pedestal dining table; caption navigation |
| 20 `garden-seeds` | Sweet peas go in the basket | [Jotty](https://hub.ci.computer/store/jotty), [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Greet | lightweight checklists and notes with Kanban boards and sharing | Out in the garden; wide view of deck | deck; caption navigation |
| 21 `garden-beds` | Joris pots a rosemary cutting | [Memos](https://hub.ci.computer/store/memos), [HortusFox](https://hub.ci.computer/store/hortusfox) | Joris | capture quick notes and journal entries in Markdown | Out in the garden; medium view of planter | planter; caption navigation |
| 22 `garden-pool` | Willem sends the pool note himself | [Hermes](https://hub.ci.computer/store/ci-hermes) | Willem | an agent that connects to chat apps, email and more from one self-hosted app | Out in the garden; medium view of pool | pool; caption navigation |
| 23 `outro-street` | The bee project and the bills | Setup / household context | Family | Setup or shared family context | Your turn; wide view of street | street; caption navigation |

## Current tour script and interaction screenshots

These views show the current copy on desktop and mobile. Before/after pairs document the existing More panel only. The other stops have caption views, not new app operations or prop animations.

### 01 · A parcel for the shelf

`ftue-delivery`

On the step of the blue cottage sits a parcel. Willem carries the Companion Core in, and Greet clears the shelf.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/01-mobile.jpg>) |

### 02 · Unbox the Companion Core

`ftue-unbox`

Inside: the Companion Core, a power cable, a quick-start guide and a recovery USB drive. Joris lifts out the Core, and Greet holds the guide.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/02-mobile.jpg>) |

### 03 · Plug it in

`ftue-plug-in`

Joris plugs in the cable, and Willem presses the button. The Core wakes and opens a Wi-Fi network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/03-mobile.jpg>) |

### 04 · Join it from a phone

`ftue-join`

Willem opens the Wi-Fi settings on his phone and joins the Core's own network. Then he chooses the home network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/04-mobile.jpg>) |

### 05 · Pick the first agents and apps

`ftue-pick`

In the Companion Hub store, Willem picks Hermes, Greet picks OpenClaw, and the family adds Paperless-ngx and KitchenOwl. Then they walk away.

**Note:** Installing apps uses the internet.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/05-mobile.jpg>) |

### 06 · Willem says good morning

`ftue-hello`

Willem stands by the shelf and messages the agent on the Core. He reads its reply.

**Agent:** Good morning, Willem. What would you like to find?

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/06-mobile.jpg>) |

### 07 · Pictures of Joris’s first summer

`living-album`

Greet moved the family album from Google Photos to Immich on her Core. Beside Joris on the sofa, she finds his first summer.

**Note:** Immich’s first start takes a while.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/07-mobile.jpg>) |

### 08 · A neighbor’s number on both phones

`living-contacts`

Greet adds a neighbor’s number to their shared Nextcloud address book. It reaches Willem’s phone through his connected contacts app.

**Note:** Requires Contacts sharing and connected phone clients.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/08-mobile.jpg>) |

### 09 · Willem hears his brother sing

`living-audio`

In the nook, Willem plays a recording of his old choir through mStream. From the loveseat he can still pick out his brother’s voice.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/09-mobile.jpg>) |

### 10 · Joris starts a windmill story

`joris-windmill`

On the guest bed, Joris starts the windmill adventure Greet chose for him. Audiobookshelf keeps the book on the Core and saves his place for next time.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/10-mobile.jpg>) |

### 11 · What does the honey label say?

`joris-honey`

A neighbor brings back a jar of honey from a trip. Joris types the label into LibreTranslate. It translates locally using models downloaded once.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/11-mobile.jpg>) |

### 12 · From honey to a bee project

`joris-bees`

The honey label gives Joris an idea for his bee project. He writes one fact per line in Obsidian. His notes are Markdown files on the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/12-mobile.jpg>) |

### 13 · Apple cake from windfalls

`kitchen-apples`

Greet adds apple cake to the KitchenOwl meal plan. At the breakfast bar, she checks her baking supplies in Grocy. She has enough flour for two cakes.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/13-mobile.jpg>) |

### 14 · Time to check the loaf

`kitchen-loaf`

Greet tends the garden while bread bakes. When the timer ends, Willem’s n8n workflow sends her an ntfy reminder to check the loaf.

**Note:** Requires a configured timer and ntfy phone subscription; push settings vary.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/14-mobile.jpg>) |

### 15 · Friday’s harvest assembly

`kitchen-diary`

By the fridge, Greet adds Friday’s harvest assembly in her calendar app, connected to Baikal. Willem’s synced phone shows when to be at school.

**Note:** Both phones connect to the shared Baikal calendar.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/15-mobile.jpg>) |

### 16 · Willem tips out the biscuit tin

`dining-receipts`

Willem empties a biscuit tin of receipts onto the dining table. He scans them into Paperless-ngx on the Core and searches for the boiler bill.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/16-mobile.jpg>) |

### 17 · Greet finds the Wi-Fi password

`dining-vault`

A visiting aunt asks for the Wi-Fi password, and Greet finds it in VaultWarden. The vault runs on the Core and works with the Bitwarden apps.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/17-mobile.jpg>) |

### 18 · When was the oven serviced?

`dining-service`

Willem asks the agent about the oven’s last service. He checks the answer against the letters he connected to Companion Memory.

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/18-mobile.jpg>) |

### 19 · Willem saves for spring's bill

`dining-insurance`

The house insurance falls due in spring, so Willem sets money aside each month in monetr. He types the figures himself, and no bank is linked.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/19-mobile.jpg>) |

### 20 · Sweet peas go in the basket

`garden-seeds`

Greet gives the agent her Jotty seed list. It prepares a basket in its browser. She checks the sweet peas and beans, then pays herself.

**Note:** OpenClaw reaches websites over your home internet.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/20-mobile.jpg>) |

### 21 · Joris pots a rosemary cutting

`garden-beds`

Joris pots a rosemary cutting in the deck planter and writes a care note in Memos. Greet copies it into the plant’s HortusFox journal beside his photo.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/21-mobile.jpg>) |

### 22 · Willem sends the pool note himself

`garden-pool`

By the pool, Willem asks the agent to draft a note to the pool service about the autumn cover. Willem reads it and sends it himself.

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/22-mobile.jpg>) |

### 23 · The bee project and the bills

`outro-street`

Back on the living room shelf, one Companion Core holds Joris’s bee notes and Willem’s receipts.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/dekker/23-mobile.jpg>) |

### Closing

Keep your family’s paperwork, pictures and lists close to home. See how Companion Core can fit into your day.

[See Companion Core](https://ci.computer/core)

## Ten current scene-video scripts

These scripts derive from the tour. Caption notes and per-part app labels are now included in the review export, matching the video renderer. Existing recordings and MP4s are not new renders of this copy.

### Video 01 · Pictures of Joris’s first summer

`dekker-scene-01-living-album` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-album | Greet moved the family album from Google Photos to Immich on her Core. Beside Joris on the sofa, she finds his first summer. | Immich, alternative to Google Photos | Immich’s first start takes a while. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 02 · Joris starts a windmill story

`dekker-scene-02-joris-windmill` · 17.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| joris-windmill | On the guest bed, Joris starts the windmill adventure Greet chose for him. Audiobookshelf keeps the book on the Core and saves his place for next time. | Audiobookshelf, alternative to Audible | — |

**CTA:** Download Companion · ci.computer/download

### Video 03 · Willem tips out the biscuit tin

`dekker-scene-03-dining-receipts` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| dining-receipts | Willem empties a biscuit tin of receipts onto the dining table. He scans them into Paperless-ngx on the Core and searches for the boiler bill. | Paperless-ngx, alternative to Google Drive | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 04 · When was the oven serviced?

`dekker-scene-04-dining-service` · 15.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| dining-service | Willem asks the agent about the oven’s last service. He checks the answer against the letters he connected to Companion Memory. | Companion Memory | Messages pass through the chat service you choose. |

**CTA:** Download Companion · ci.computer/download

### Video 05 · A neighbor’s number on both phones

`dekker-scene-05-living-contacts` · 15.00 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-contacts | Greet adds a neighbor’s number to their shared Nextcloud address book. It reaches Willem’s phone through his connected contacts app. | Nextcloud, alternative to iCloud | Requires Contacts sharing and connected phone clients. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 06 · Willem hears his brother sing

`dekker-scene-06-living-audio` · 16.27 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-audio | In the nook, Willem plays a recording of his old choir through mStream. From the loveseat he can still pick out his brother’s voice. | mStream, alternative to Spotify | — |

**CTA:** Download Companion · ci.computer/download

### Video 07 · What does the honey label say?

`dekker-scene-07-joris-honey` · 16.27 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| joris-honey | A neighbor brings back a jar of honey from a trip. Joris types the label into LibreTranslate. It translates locally using models downloaded once. | LibreTranslate, alternative to Google Translate | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 08 · From honey to a bee project

`dekker-scene-08-joris-bees` · 17.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| joris-bees | The honey label gives Joris an idea for his bee project. He writes one fact per line in Obsidian. His notes are Markdown files on the Core. | Obsidian, alternative to Notion | — |

**CTA:** Download Companion · ci.computer/download

### Video 09 · Apple cake from windfalls

`dekker-scene-09-kitchen-apples` · 17.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-apples | Greet adds apple cake to the KitchenOwl meal plan. At the breakfast bar, she checks her baking supplies in Grocy. She has enough flour for two cakes. | Grocy, alternative to AnyList | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 10 · Time to check the loaf

`dekker-scene-10-kitchen-loaf` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-loaf | Greet tends the garden while bread bakes. When the timer ends, Willem’s n8n workflow sends her an ntfy reminder to check the loaf. | n8n, alternative to Zapier | Requires a configured timer and ntfy phone subscription; push settings vary. |

**CTA:** Download Companion · ci.computer/download

## Current character-ad scripts

### Willem · dekker-willem

**Hook:** Willem tips out the biscuit tin

Willem empties a biscuit tin of receipts onto the dining table. He scans them into Paperless-ngx on the Core and searches for the boiler bill.

### Greet · dekker-greet

**Hook:** Pictures of Joris’s first summer

Greet moved the family album from Google Photos to Immich on her Core. Beside Joris on the sofa, she finds his first summer.

**On-card notes:** Immich’s first start takes a while.

### Joris · dekker-joris

**Hook:** Joris starts a windmill story

On the guest bed, Joris starts the windmill adventure Greet chose for him. Audiobookshelf keeps the book on the Core and saves his place for next time.

## Short-film narration and captions

| Selected stop | Narration / caption | Note |
| --- | --- | --- |
| ftue-delivery | On the step of the blue cottage sits a parcel. Willem carries the Companion Core in, and Greet clears the shelf. | — |
| ftue-plug-in | Joris plugs in the cable, and Willem presses the button. The Core wakes and opens a Wi-Fi network. | — |
| ftue-hello | Willem stands by the shelf and messages the agent on the Core. He reads its reply. | Messages pass through the chat service you choose. |
| living-album | Greet moved the family album from Google Photos to Immich on her Core. Beside Joris on the sofa, she finds his first summer. | Immich’s first start takes a while. |
| joris-windmill | On the guest bed, Joris starts the windmill adventure Greet chose for him. Audiobookshelf keeps the book on the Core and saves his place for next time. | — |
| dining-receipts | Willem empties a biscuit tin of receipts onto the dining table. He scans them into Paperless-ngx on the Core and searches for the boiler bill. | — |
| dining-service | Willem asks the agent about the oven’s last service. He checks the answer against the letters he connected to Companion Memory. | Messages pass through the chat service you choose. |
| outro-street | Back on the living room shelf, one Companion Core holds Joris’s bee notes and Willem’s receipts. | — |

The earlier critical audit is retained in the repository and the previous Desktop packet is archived. Current app-operation, hardware, licence and integration verification must follow the scoped claims above; these screenshots establish the local tour UI.
