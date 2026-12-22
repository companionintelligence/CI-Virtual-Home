# Cardoso · Grey Starter Cottage · updated script

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Copy update complete. Existing apps, cast, scenes and controls are retained. The script and screenshots below are current local review material; published scene links and existing MP4s may still show older copy until deployment and re-rendering.

## Reference details

| Detail | Current source |
| --- | --- |
| Home | Grey Starter Cottage |
| Family / variant | Cardoso · cardoso |
| Illustrative construction comparison | $200,000 at the historical benchmark; not a valuation or fixed story fact. [Method](cost-reference.json). |
| Headline | Two parents, a six-year-old and one Companion Core in a small cottage. |
| Family introduction | Beatriz coordinates a local charity from the desk in the family bedroom. Tiago stays home with Leo, who is six. One Companion Core serves the whole cottage. |
| Authored script | [Source](/home/liam/devel/ci/CI-Virtual-Home/content/families/cardoso.json) |
| Editable copy book | [Full script](/home/liam/devel/ci/CI-Virtual-Home/copy/houses/starter18k.md) |

| Person | Age / role | Work | Profile |
| --- | --- | --- | --- |
| Beatriz | 33 / parent | charity coordinator | Interests are established by the existing tour actions. |
| Tiago | 35 / parent | at home with Leo | Interests are established by the existing tour actions. |
| Leo | 6 / child | infant school | Interests are established by the existing tour actions. |

## Changes applied

| Audit finding | Status | Change |
| --- | --- | --- |
| cardoso-01 | copy-updated | Removed both agent name/personality fields and named prose; kept human names, Hermes, stable IDs and human approval. |
| cardoso-02 | claim-scoped | Supplied notes/messages now bound the drafting jobs. The playdate body preserves choice, draft, check and send; author notes scope authorized accounts and a selected local backend. |
| cardoso-03 | copy-updated | Tiago supplies his story to Kokoro, generates audio and plays it through his existing phone. The recap describes generation and uploaded photos; the author note identifies the playback device. |
| cardoso-04 | claim-scoped | The scene now acts on connected lamps. Capability and concise notes limit the example to compatible configured local integrations; actual pairing remains unverified. |
| cardoso-05 | claim-scoped | Beatriz records renewals and sets the broadband reminder; capability no longer promises automatic coverage of every subscription. Notes identify due-date, lead-time and delivery setup while retaining the logo-request caveat. |
| cardoso-06 | copy-updated | The school login is deliberately shared as a household entry; the note requires authorized collection access and compatible clients on this server. |
| cardoso-07 | copy-updated | Tiago photographs the snail and uploads its picture. The imported selected pictures are organized into an album, with no automatic album migration or live sync assumed. |
| cardoso-08 | copy-updated | The closing now invites viewers to see how a Core fits their household, matching the unchanged See Companion Core button and URL. |
| B4-SH-01 | copy-updated | Removed digital identities and personality keys throughout the authorized source, retaining operational settings and attribution. |
| B4-SH-02 | claim-scoped | Added the concrete supplied-input, playback, upload and sharing handoffs and concise configuration boundaries without new apps or interactions. |
| B4-SH-03 | copy-updated | Aligned the closing prose with the existing Core destination; label and URL remain exact. |
| B4-SH-04 | claim-scoped | Preserved the warm named first-run participation, existing room actions, all film flags/paths and control structures. Copy makes no claim that captions or stills demonstrate live apps or new media. |

Operational verification still needed; it is not established by a caption or detail panel.

- pnpm run story:validate -- cardoso passed: 24 beats, 0 errors, 0 review findings, 0 warnings and 0 allow-listed. Film speech is 198 words, estimated about 95 seconds.
- Protected-field comparison against /tmp/ci-batch04-copy-before.json passed: house/slug/cast identities and roles, ordering/IDs, attribution, apps/replaces/with/service, anchors/cameras/emphasis, film flags, chips, phone controls, detail-panel presence and CTA label/URL unchanged. First five setup beats and existing sacred disclosure notes are exact.
- Not configured or verified: both authorized chat accounts and selected local inference backend; compatible lamp entities/local integrations and saved scene; Wallos dates/lead time/notification delivery; Vaultwarden client/server pairing, shared collection access and sync; actual audio playback, imported photo library and uploads.
- Only authored copy and this resolution file were written. No app/device operation, geometry change, capture, bake, manifest, render or Desktop export was performed. Existing script/ad/film derivatives require parent regeneration from the approved source.
- Phase-one source and resolution files are final and frozen before the Watanabe read-only audit.
- Parent final polish uses American English for the requested family brief while preserving all people, actions and metadata. Storage/backup notes state prerequisites without implying a completed live configuration or restore.

## Fixed details at each stop

| Stop | Headline | App | Person | Use | Scene description | Active element |
| --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | Tiago finds the parcel waiting | Setup / household context | Tiago | Setup or shared family context | First run; wide view of front door | front door; caption navigation |
| 02 `ftue-unbox` | Leo carries the quick-start guide | Setup / household context | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 03 `ftue-plug-in` | Leo presses the button | Setup / household context | Beatriz | Setup or shared family context | First run; close view of core | core; caption navigation |
| 04 `ftue-join` | Join it from a phone | Setup / household context | Tiago | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 05 `ftue-pick` | A planner and a shopping list | [Yuvomi](https://hub.ci.computer/store/yuvomi), [KitchenOwl](https://hub.ci.computer/store/kitchenowl) | Beatriz | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 06 `ftue-hello` | Beatriz tries a first message | [Hermes](https://hub.ci.computer/store/ci-hermes) | Beatriz | draft messages from text you supply through your chosen chat service | First run; medium view of core | core; caption navigation |
| 07 `bedroom-rota` | Thursday’s shift needs a volunteer | [Obsidian](https://hub.ci.computer/store/obsidian), [Hermes](https://hub.ci.computer/store/ci-hermes) | Beatriz | keep notes in a vault on the Core | The family bedroom; medium view of core | core; caption navigation |
| 08 `bedroom-story` | Leo’s place in the story | [Audiobookshelf](https://hub.ci.computer/store/audiobookshelf) | Leo | listen to your audiobooks and podcasts, and pick up where you left off | The family bedroom; medium view of loft bed | loft bed; caption navigation |
| 09 `bedroom-forms` | Three scans become one form | [BentoPDF](https://hub.ci.computer/store/bentopdf) | Beatriz | a PDF toolkit that runs in your browser | The family bedroom; close view of headboard bed | headboard bed; caption navigation |
| 10 `bedroom-shifts` | Thursday’s shift is covered | [Planka](https://hub.ci.computer/store/planka) | Beatriz | a real-time Kanban board for a team or a family project | The family bedroom; medium view of core | core; caption navigation |
| 11 `bedroom-renewals` | Is the broadband worth keeping? | [Wallos](https://hub.ci.computer/store/wallos) | Beatriz | track the renewals you record and set reminders before they are due | The family bedroom; medium view of core | core; caption navigation |
| 12 `kids-snail` | A snail story in the tent | [Kokoro](https://hub.ci.computer/store/kokoro) | Leo | turn text into natural speech on your own Core | Leo’s play zone; medium view of play tent | play tent; caption navigation |
| 13 `kids-lamps` | More light for Leo’s puzzle | [Home Assistant](https://hub.ci.computer/store/home-assistant) | Leo | control configured smart devices through compatible local integrations | Leo’s play zone; medium view of kids table | kids table; caption navigation |
| 14 `living-cartoon` | Tiago sets up Pi-hole | [Pi-hole](https://hub.ci.computer/store/pi-hole) | Tiago | block ads, trackers and bad domains on your network at the DNS level | The living room; medium view of mid century sofa | mid century sofa; caption navigation |
| 15 `living-film` | Leo watches himself learn to walk | [Jellyfin](https://hub.ci.computer/store/jellyfin) | Leo | stream your own movies, shows and music to every screen in the house | The living room; wide view of tv stand | tv stand; caption navigation |
| 16 `living-snail` | A voice for the snail | [AudioMass](https://hub.ci.computer/store/audiomass) | Tiago | edit audio in a browser tab | The living room; medium view of mid century sofa | mid century sofa; caption navigation |
| 17 `kitchen-list` | Milk and oat biscuits | [Grocy](https://hub.ci.computer/store/grocy), [KitchenOwl](https://hub.ci.computer/store/kitchenowl) | Tiago | track the pantry, shopping lists, recipes, chores and household habits in one place | The kitchen; close view of fridge | fridge; caption navigation |
| 18 `kitchen-week` | The school trip moves shopping day | [Yuvomi](https://hub.ci.computer/store/yuvomi) | Tiago | a family planner with a shared calendar, tasks, shopping, meals | The kitchen; medium view of breakfast bar | breakfast bar; caption navigation |
| 19 `kitchen-vault` | The school sign-in joins the vault | [VaultWarden](https://hub.ci.computer/store/vaultwarden) | Beatriz | store passwords in a hosted vault and share selected entries with authorized household accounts | The kitchen; medium view of counter run | counter run; caption navigation |
| 20 `kitchen-reply` | Tiago chooses which playdate to accept | [Hermes](https://hub.ci.computer/store/ci-hermes) | Tiago | draft messages from text you supply through your chosen chat service | The kitchen; medium view of counter run | counter run; caption navigation |
| 21 `kitchen-recipe` | Leo chooses supper from the book | [BookStack](https://hub.ci.computer/store/bookstack) | Leo | write a wiki or a set of manuals in books, chapters and pages, with search and history | The kitchen; close view of range | range; caption navigation |
| 22 `garden-snail` | Leo spots a real snail | [PhotoPrism](https://hub.ci.computer/store/photoprism) | Tiago | Browse and tag pictures in a photo library on the Core. | Out in the garden; medium view of patio | patio; caption navigation |
| 23 `garden-water` | Leo finds the fern a corner | [Memos](https://hub.ci.computer/store/memos) | Tiago | capture quick notes and journal entries in Markdown | Out in the garden; wide view of patio | patio; caption navigation |
| 24 `outro-street` | From the tent to the garden | Setup / household context | Family | Setup or shared family context | Your turn; wide view of street | street; caption navigation |

## Current tour script and interaction screenshots

These views show the current copy on desktop and mobile. Before/after pairs document the existing More panel only. The other stops have caption views, not new app operations or prop animations.

### 01 · Tiago finds the parcel waiting

`ftue-delivery`

Up the cottage steps, a Companion Core waits by the door. Tiago carries it to the bedroom, where Beatriz clears the desk.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/01-mobile.jpg>) |

### 02 · Leo carries the quick-start guide

`ftue-unbox`

The parcel holds the Companion Core, a power cable, a quick-start guide and a recovery USB drive. Leo carries the guide, and Tiago lifts out the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/02-mobile.jpg>) |

### 03 · Leo presses the button

`ftue-plug-in`

Beatriz plugs the cable in at the desk, and Leo presses the button. The Core wakes and opens its own Wi-Fi network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/03-mobile.jpg>) |

### 04 · Join it from a phone

`ftue-join`

Tiago opens the Wi-Fi settings on his phone and joins the Core’s own network. Then he chooses the home network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/04-mobile.jpg>) |

### 05 · A planner and a shopping list

`ftue-pick`

Beatriz chooses Hermes in the Companion Hub store. The family adds Yuvomi for plans and KitchenOwl for groceries, then walks away.

**Note:** Installing apps uses the internet.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/05-mobile.jpg>) |

### 06 · Beatriz tries a first message

`ftue-hello`

Beatriz opens her chosen chat service and sends a message. The agent answers from the Core beside her.

**Agent:** Hello, Beatriz. What would you like to draft?

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/06-mobile.jpg>) |

### 07 · Thursday’s shift needs a volunteer

`bedroom-rota`

A volunteer drops out. Beatriz copies Thursday’s shift from Obsidian into a message for the agent. She checks the draft’s names and sends it herself.

**Agent:** Draft ready. Check the names before you send it.

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/07-mobile.jpg>) |

### 08 · Leo’s place in the story

`bedroom-story`

After lunch, Leo climbs into the loft bed. Audiobookshelf resumes his story where he left off, partway through a chapter.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/08-mobile.jpg>) |

### 09 · Three scans become one form

`bedroom-forms`

On the edge of the bed, Beatriz joins the swimming lesson form’s three scans into one file. BentoPDF runs in her browser, from the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/09-mobile.jpg>) |

### 10 · Thursday’s shift is covered

`bedroom-shifts`

A volunteer calls back before lunch. Beatriz moves the Thursday shift across the rota board in Planka. Only Saturday still needs a name.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/10-mobile.jpg>) |

### 11 · Is the broadband worth keeping?

`bedroom-renewals`

Beatriz records the household renewals in Wallos and sets a reminder for the broadband plan. She decides whether to renew.

**Note:** Reminders need a saved due date, lead time and notification method.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/11-mobile.jpg>) |

### 12 · A snail story in the tent

`kids-snail`

Tiago types his breakfast snail story into Kokoro and generates the audio. He plays it on his phone while Leo enjoys the tent.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/12-mobile.jpg>) |

### 13 · More light for Leo’s puzzle

`kids-lamps`

Leo wants more light for his puzzle. Tiago activates a Home Assistant scene for the connected floor lamp and table lamp.

**Note:** Both lamps need compatible local connections and a configured scene.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/13-mobile.jpg>) |

### 14 · Tiago sets up Pi-hole

`living-cartoon`

Leo settles on the sofa for a nature programme. Tiago sets the router to use Pi-hole for DNS to block known ad and tracker domains.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/14-mobile.jpg>) |

### 15 · Leo watches himself learn to walk

`living-film`

On Sunday, Beatriz sits down beside Leo. Jellyfin plays the family’s home videos from the Core to the TV, starting with Leo learning to walk.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/15-mobile.jpg>) |

### 16 · A voice for the snail

`living-snail`

Leo wants the snail to sound like Dad. Tiago records a line, trims a cough in AudioMass and downloads the clip to his laptop.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/16-mobile.jpg>) |

### 17 · Milk and oat biscuits

`kitchen-list`

Tiago checks the milk in the fridge against his pantry count in Grocy. He adds milk to the KitchenOwl list. From her desk, Beatriz adds oat biscuits.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/17-mobile.jpg>) |

### 18 · The school trip moves shopping day

`kitchen-week`

Beatriz puts the school trip in Yuvomi, the family calendar on the Core. At the breakfast bar, Tiago moves the shopping day to Wednesday.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/18-mobile.jpg>) |

### 19 · The school sign-in joins the vault

`kitchen-vault`

The school portal needs a new sign-in. Beatriz saves a shared household entry in VaultWarden. Tiago opens it through the Bitwarden apps on his phone.

**Note:** Shared entries need an authorized collection and compatible clients on this server.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/19-mobile.jpg>) |

### 20 · Tiago chooses which playdate to accept

`kitchen-reply`

Two playdates fall on Friday. Tiago supplies the invitations and chooses one. The agent drafts both replies; Tiago checks and sends them himself.

**Agent:** Both replies are ready. Shall I make either one warmer?

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/20-mobile.jpg>) |

### 21 · Leo chooses supper from the book

`kitchen-recipe`

Leo chooses bean chilli from the family cookbook in BookStack. Tiago reads the steps while the hob warms, and Leo hands him the tins.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/21-mobile.jpg>) |

### 22 · Leo spots a real snail

`garden-snail`

Leo spots a snail. Tiago photographs it and uploads the picture to their PhotoPrism garden album beside last week’s caterpillar.

**Note:** Selected pictures were imported from Google Photos and organized into this album.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/22-mobile.jpg>) |

### 23 · Leo finds the fern a corner

`garden-water`

After the rain, a new fern comes home in a pot. Leo picks the shady corner by the fence, and Tiago records the spot in Memos.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/23-mobile.jpg>) |

### 24 · From the tent to the garden

`outro-street`

The Core on Beatriz’s desk generates Leo’s snail-story audio and holds the garden photos Tiago uploads.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/24-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/cardoso/24-mobile.jpg>) |

### Closing

A Companion Core can host your family calendar, shopping list and shared sign-ins at home. See how it could fit your household.

[See Companion Core](https://ci.computer/core)

## Ten current scene-video scripts

These scripts derive from the tour. Caption notes and per-part app labels are now included in the review export, matching the video renderer. Existing recordings and MP4s are not new renders of this copy.

### Video 01 · Is the broadband worth keeping?

`cardoso-scene-01-bedroom-renewals` · 15.00 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| bedroom-renewals | Beatriz records the household renewals in Wallos and sets a reminder for the broadband plan. She decides whether to renew. | Wallos, alternative to Rocket Money | Reminders need a saved due date, lead time and notification method. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 02 · A snail story in the tent

`cardoso-scene-02-kids-snail` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kids-snail | Tiago types his breakfast snail story into Kokoro and generates the audio. He plays it on his phone while Leo enjoys the tent. | Kokoro | — |

**CTA:** Download Companion · ci.computer/download

### Video 03 · The school trip moves shopping day

`cardoso-scene-03-kitchen-week` · 16.27 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-week | Beatriz puts the school trip in Yuvomi, the family calendar on the Core. At the breakfast bar, Tiago moves the shopping day to Wednesday. | Yuvomi | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 04 · Leo spots a real snail

`cardoso-scene-04-garden-snail` · 15.00 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| garden-snail | Leo spots a snail. Tiago photographs it and uploads the picture to their PhotoPrism garden album beside last week’s caterpillar. | PhotoPrism, alternative to Google Photos | Selected pictures were imported from Google Photos and organized into this album. |

**CTA:** Download Companion · ci.computer/download

### Video 05 · Thursday’s shift needs a volunteer

`cardoso-scene-05-bedroom-rota` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| bedroom-rota | A volunteer drops out. Beatriz copies Thursday’s shift from Obsidian into a message for the agent. She checks the draft’s names and sends it herself. | Obsidian, alternative to Evernote | Messages pass through the chat service you choose. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 06 · Leo’s place in the story

`cardoso-scene-06-bedroom-story` · 15.00 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| bedroom-story | After lunch, Leo climbs into the loft bed. Audiobookshelf resumes his story where he left off, partway through a chapter. | Audiobookshelf, alternative to Audible | — |

**CTA:** Download Companion · ci.computer/download

### Video 07 · Three scans become one form

`cardoso-scene-07-bedroom-forms` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| bedroom-forms | On the edge of the bed, Beatriz joins the swimming lesson form’s three scans into one file. BentoPDF runs in her browser, from the Core. | BentoPDF, alternative to Adobe Acrobat | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 08 · Thursday’s shift is covered

`cardoso-scene-08-bedroom-shifts` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| bedroom-shifts | A volunteer calls back before lunch. Beatriz moves the Thursday shift across the rota board in Planka. Only Saturday still needs a name. | Planka, alternative to Trello | — |

**CTA:** Download Companion · ci.computer/download

### Video 09 · More light for Leo’s puzzle

`cardoso-scene-09-kids-lamps` · 15.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kids-lamps | Leo wants more light for his puzzle. Tiago activates a Home Assistant scene for the connected floor lamp and table lamp. | Home Assistant, alternative to Google Home | Both lamps need compatible local connections and a configured scene. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 10 · Tiago sets up Pi-hole

`cardoso-scene-10-living-cartoon` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-cartoon | Leo settles on the sofa for a nature programme. Tiago sets the router to use Pi-hole for DNS to block known ad and tracker domains. | Pi-hole, alternative to AdGuard | — |

**CTA:** Download Companion · ci.computer/download

## Current character-ad scripts

### Beatriz · cardoso-beatriz

**Hook:** Is the broadband worth keeping?

Beatriz records the household renewals in Wallos and sets a reminder for the broadband plan. She decides whether to renew.

**On-card notes:** Reminders need a saved due date, lead time and notification method.

### Tiago · cardoso-tiago

**Hook:** The school trip moves shopping day

Beatriz puts the school trip in Yuvomi, the family calendar on the Core. At the breakfast bar, Tiago moves the shopping day to Wednesday.

### Leo · cardoso-leo

**Hook:** A snail story in the tent

Tiago types his breakfast snail story into Kokoro and generates the audio. He plays it on his phone while Leo enjoys the tent.

## Short-film narration and captions

| Selected stop | Narration / caption | Note |
| --- | --- | --- |
| ftue-delivery | Up the cottage steps, a Companion Core waits by the door. Tiago carries it to the bedroom, where Beatriz clears the desk. | — |
| ftue-plug-in | Beatriz plugs the cable in at the desk, and Leo presses the button. The Core wakes and opens its own Wi-Fi network. | — |
| ftue-hello | Beatriz opens her chosen chat service and sends a message. The agent answers from the Core beside her. | Messages pass through the chat service you choose. |
| bedroom-renewals | Beatriz records the household renewals in Wallos and sets a reminder for the broadband plan. She decides whether to renew. | Reminders need a saved due date, lead time and notification method. |
| kids-snail | Tiago types his breakfast snail story into Kokoro and generates the audio. He plays it on his phone while Leo enjoys the tent. | — |
| kitchen-week | Beatriz puts the school trip in Yuvomi, the family calendar on the Core. At the breakfast bar, Tiago moves the shopping day to Wednesday. | — |
| garden-snail | Leo spots a snail. Tiago photographs it and uploads the picture to their PhotoPrism garden album beside last week’s caterpillar. | Selected pictures were imported from Google Photos and organized into this album. |
| outro-street | The Core on Beatriz’s desk generates Leo’s snail-story audio and holds the garden photos Tiago uploads. | — |

The earlier critical audit is retained in the repository and the previous Desktop packet is archived. Current app-operation, hardware, licence and integration verification must follow the scoped claims above; these screenshots establish the local tour UI.
