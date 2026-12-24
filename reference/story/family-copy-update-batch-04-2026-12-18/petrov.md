# Petrov · Newcrest House · updated script

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Copy update complete. Existing apps, cast, scenes and controls are retained. The script and screenshots below are current local review material; published scene links and existing MP4s may still show older copy until deployment and re-rendering.

## Reference details

| Detail | Current source |
| --- | --- |
| Home | Newcrest House |
| Family / variant | Petrov · petrov |
| Illustrative construction comparison | $580,000 at the historical benchmark; not a valuation or fixed story fact. [Method](cost-reference.json). |
| Headline | A loft desk, a busy kitchen and a nursery, run from one Companion Core. |
| Family introduction | Elena manages projects from a writing desk in the loft. Nikolai is home with one-year-old Mila, and the days run through the kitchen. One Companion Core sits on a shelf there. |
| Authored script | [Source](/home/liam/devel/ci/CI-Virtual-Home/content/families/petrov.json) |
| Editable copy book | [Full script](/home/liam/devel/ci/CI-Virtual-Home/copy/houses/newcrest.md) |

| Person | Age / role | Work | Profile |
| --- | --- | --- | --- |
| Elena | 34 / parent | project manager | Interests are established by the existing tour actions. |
| Nikolai | 36 / parent | at home with the baby | Interests are established by the existing tour actions. |
| Mila | 1 / baby | — | Interests are established by the existing tour actions. |

## Changes applied

| Audit finding | Status | Change |
| --- | --- | --- |
| petrov-01 | copy-updated | Removed both agent name/personality records and personal identities from setup, greeting, draft captions and author notes. Retained functional settings, human checks, product names and stable legacy beat IDs. |
| petrov-02 | claim-scoped | Shopping draft now uses Nikolai's supplied meals without asserting a local model. He checks and manually adds the list. Elena still supplies five points, explicitly connects Memory, reviews and sends; chat-service notes remain. |
| petrov-03 | claim-scoped | The story-hour entry uses their shared Nextcloud calendar and Elena's connected phone. A concise note identifies the Calendar app, sharing and phone-calendar connection; capability prose scopes separate configuration. |
| petrov-04 | claim-scoped | Retained the cot, lamp and warm nap action. The note requires a compatible dimmable light and configured local integration; capability and author note preserve the account/device distinction. |
| petrov-05 | copy-updated | Nikolai plays digitised songs from the existing family tapes. The note places those recordings in mStream's music folder; the grandmother's voice and Mila's drumming remain, with no tape-control or infant-access claim. |
| petrov-06 | metadata-corrected | Corrected the stale author annotation to living-vault's captured loft desk. The already accurate caption, chapter, anchor, camera and return remain unchanged. |
| petrov-07 | claim-scoped | Wallos reminds Elena about a trial she recorded, through her configured notification channel. She checks the renewal date and cancels at the provider; no discovery, automatic cancellation or savings claim was added. |
| petrov-08 | copy-updated | Closing now invites seeing how Companion Core fits family life, matching the unchanged See Companion Core button and destination. Engine supplies the signoff. |
| B4-SH-01 | copy-updated | Removed personal agent identities throughout public and hidden prose while retaining human names, software products, operational settings and stable IDs. |
| B4-SH-02 | claim-scoped | Scoped supplied inputs, calendar sync, lighting, digitised media and reminders. Narrowed hidden OCR, playback and note-sync capabilities to supported tasks and compatible clients without claiming universal operation. |
| B4-SH-03 | copy-updated | Aligned final invitation with the existing Core hardware CTA; label and URL unchanged. |
| B4-SH-04 | claim-scoped | Kept all existing caption/phone controls and warm named first-run/outro participation. Configuration notes describe the intended use without representing captured scenes as operating-app or rendered-video proof. |

Operational verification still needed; it is not established by a caption or detail panel.

- pnpm run story:validate -- petrov passed: 23 beats, 206 spoken film words, 0 errors, 0 review, 0 warnings.
- Protected fields match /tmp/ci-batch04-copy-before.json. All original disclosures and the first four setup beats remain unchanged; no detail panels or other controls were added.
- Local model choice, Memory connection, Calendar sharing/phone sync, light compatibility/local integration, Wallos notification delivery and client/media setup were not configured or tested. Notes scope these household prerequisites.
- Still captures establish scene/copy evidence only. Parent owns rebakes, timing, derived scripts/ads/film plans, manifests and Desktop exports; this pass did not regenerate or render them.
- Source and this resolution file are frozen after validation. Applicable family findings petrov-01 through petrov-08 and B4-SH-01 through B4-SH-04 are accounted for.
- Parent final polish uses American English for the requested family brief while preserving all people, actions and metadata. Storage/backup notes state prerequisites without implying a completed live configuration or restore.

## Fixed details at each stop

| Stop | Headline | App | Person | Use | Scene description | Active element |
| --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | Mila follows the parcel | Setup / household context | Nikolai | Setup or shared family context | First run; wide view of front door | front door; caption navigation |
| 02 `ftue-unbox` | Elena unwraps the Companion Core | Setup / household context | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 03 `ftue-plug-in` | Mila taps the power button | Setup / household context | Family | Setup or shared family context | First run; close view of core | core; caption navigation |
| 04 `ftue-join` | Elena joins from her phone | Setup / household context | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 05 `ftue-pick` | The family picks the first apps | [KitchenOwl](https://hub.ci.computer/store/kitchenowl), [Nextcloud](https://hub.ci.computer/store/nextcloud) | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 06 `ftue-hello` | Elena tries the agent | [Hermes](https://hub.ci.computer/store/ci-hermes) | Elena | an agent that connects to chat apps, email and more from one self-hosted app | First run; medium view of core | core; caption navigation |
| 07 `kitchen-shelf` | A week of playground photos | [Immich](https://hub.ci.computer/store/immich) | Nikolai | back up, search and organise your family photos and videos on your own Core | Nikolai in the kitchen; medium view of core | core; caption navigation |
| 08 `kitchen-lemons` | Elena adds lemons from upstairs | [Grocy](https://hub.ci.computer/store/grocy), [KitchenOwl](https://hub.ci.computer/store/kitchenowl) | Nikolai | track the pantry, shopping lists, recipes, chores and household habits in one place | Nikolai in the kitchen; medium view of kitchen island | kitchen island; caption navigation |
| 09 `kitchen-barley` | A shopping list before breakfast | [Hermes](https://hub.ci.computer/store/ci-hermes), [KitchenOwl](https://hub.ci.computer/store/kitchenowl) | Nikolai | an agent that connects to chat apps, email and more from one self-hosted app | Nikolai in the kitchen; close view of range | range; caption navigation |
| 10 `kitchen-recipe` | A dumpling recipe worth keeping | [BookStack](https://hub.ci.computer/store/bookstack) | Nikolai | write a wiki or a set of manuals in books, chapters and pages, with search and history | Nikolai in the kitchen; close view of fridge | fridge; caption navigation |
| 11 `loft-plan` | The launch review moves up | [Planka](https://hub.ci.computer/store/planka), [Companion Planning](https://hub.ci.computer/store/ci-planning) | Elena | a real-time Kanban board for a team or a family project | Elena in the loft; medium view of mid century sofa | mid century sofa; caption navigation |
| 12 `loft-paper` | A gas bill for the permit | [Paperless-ngx](https://hub.ci.computer/store/paperless) | Elena | file scanned paperwork with OCR, tags and search | Elena in the loft; wide view of daybed | daybed; caption navigation |
| 13 `loft-nettle` | Elena checks the weekly update | [Hermes](https://hub.ci.computer/store/ci-hermes), [Companion Memory](https://hub.ci.computer/store/ci-memory) | Elena | an agent that connects to chat apps, email and more from one self-hosted app | Elena in the loft; close view of writing desk | writing desk; caption navigation |
| 14 `loft-files` | A folder for the boiler warranty | [Nextcloud](https://hub.ci.computer/store/nextcloud) | Elena | store files on your Core, with calendar sharing and device sync configured separately | Elena in the loft; medium view of writing desk | writing desk; caption navigation |
| 15 `living-week` | Story hour reaches Elena’s phone | [Nextcloud](https://hub.ci.computer/store/nextcloud) | Nikolai | store files on your Core, with calendar sharing and device sync configured separately | The living room; medium view of chesterfield sofa | chesterfield sofa; caption navigation |
| 16 `living-vault` | Elena changes the childcare password | [VaultWarden](https://hub.ci.computer/store/vaultwarden) | Elena | store every password in a vault you host, working with the Bitwarden apps | The living room; medium view of writing desk | writing desk; caption navigation |
| 17 `living-renewals` | Elena catches a trial before renewal | [Wallos](https://hub.ci.computer/store/wallos) | Elena | track subscriptions you enter and send reminders through configured notification channels | The living room; medium view of fireplace | fireplace; caption navigation |
| 18 `living-film` | Elena chooses the afternoon film | [Jellyfin](https://hub.ci.computer/store/jellyfin) | Elena | stream your own movies, shows and music to compatible players | The living room; wide view of tv stand | tv stand; caption navigation |
| 19 `nursery-songs` | Mila drums along to old songs | [mStream](https://hub.ci.computer/store/mstream) | Mila | stream your own music from your Core to a browser or an app | Mila’s nursery; wide view of toy box | toy box; caption navigation |
| 20 `nursery-nap` | Nikolai dims the nursery lamp | [Home Assistant](https://hub.ci.computer/store/home-assistant) | Nikolai | control compatible smart devices through configured local integrations | Mila’s nursery; medium view of crib | crib; caption navigation |
| 21 `garden-beds` | Nikolai waters, then writes it down | [Memos](https://hub.ci.computer/store/memos), [HortusFox](https://hub.ci.computer/store/hortusfox) | Nikolai | capture quick notes and journal entries in Markdown | Out in the garden; medium view of bed | bed; caption navigation |
| 22 `garden-deck` | Elena takes the call outside | [Joplin Server](https://hub.ci.computer/store/joplin) | Elena | sync notes and to-dos between compatible clients through your own server | Out in the garden; medium view of deck | deck; caption navigation |
| 23 `outro-street` | Quiet downstairs at naptime | Setup / household context | Family | Setup or shared family context | Your turn; wide view of street | street; caption navigation |

## Current tour script and interaction screenshots

These views show the current copy on desktop and mobile. Before/after pairs document the existing More panel only. The other stops have caption views, not new app operations or prop animations.

### 01 · Mila follows the parcel

`ftue-delivery`

Nikolai brings a parcel in from the top step. Mila crawls after him as Elena clears the kitchen shelf.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/01-mobile.jpg>) |

### 02 · Elena unwraps the Companion Core

`ftue-unbox`

Elena finds the Companion Core inside, with a power cable, a quick-start guide and a recovery USB drive. Nikolai sets it on the kitchen shelf.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/02-mobile.jpg>) |

### 03 · Mila taps the power button

`ftue-plug-in`

Elena plugs in the Companion Core and lifts Mila up to the shelf. Mila presses the button. The Core opens its own Wi-Fi network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/03-mobile.jpg>) |

### 04 · Elena joins from her phone

`ftue-join`

On her phone, Elena joins the Core’s own network from the Wi-Fi settings. Then she chooses the home network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/04-mobile.jpg>) |

### 05 · The family picks the first apps

`ftue-pick`

In the Companion Hub store, Elena picks Hermes. Nikolai adds KitchenOwl and Nextcloud for the family’s lists and files.

**Note:** Installing apps uses the internet.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/05-mobile.jpg>) |

### 06 · Elena tries the agent

`ftue-hello`

At the kitchen counter, Elena messages the agent on the Core. She reads its reply.

**Agent:** Hello, Elena. What would you like to draft?

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/06-mobile.jpg>) |

### 07 · A week of playground photos

`kitchen-shelf`

Nikolai switched from Google Photos to Immich. Back in the kitchen, his phone backs up the playground pictures to their Core.

**Note:** Immich’s first start takes a while.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/07-mobile.jpg>) |

### 08 · Elena adds lemons from upstairs

`kitchen-lemons`

Elena adds lemons to the KitchenOwl list from the loft. At the island, Nikolai checks his pantry count in Grocy. They still have enough flour.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/08-mobile.jpg>) |

### 09 · A shopping list before breakfast

`kitchen-barley`

While Mila’s porridge cools, Nikolai sends the agent this week’s meals. He checks its draft, then adds the shopping list to KitchenOwl.

**Agent:** Here is the list from this week’s meals. Please check it.

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/09-mobile.jpg>) |

### 10 · A dumpling recipe worth keeping

`kitchen-recipe`

Nikolai copies his mother’s dumpling recipe from a stained card into the family cookbook in BookStack. Now Elena can follow it without hunting for the card.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/10-mobile.jpg>) |

### 11 · The launch review moves up

`loft-plan`

The launch review is a day earlier. From the loft sofa, Elena checks her time blocks in Companion Planning. She moves the launch tasks on her Planka board.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/11-mobile.jpg>) |

### 12 · A gas bill for the permit

`loft-paper`

Nikolai calls upstairs for a utility bill. From the daybed, Elena searches the scans Paperless-ngx tagged on the Core and finds last winter’s gas bill.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/12-mobile.jpg>) |

### 13 · Elena checks the weekly update

`loft-nettle`

Elena types five points at her loft desk. With Companion Memory connected, the agent drafts the weekly update. Elena reads it and sends it herself.

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/13-mobile.jpg>) |

### 14 · A folder for the boiler warranty

`loft-files`

After the engineer leaves, Elena saves the new warranty in Nextcloud on the Core. Now she knows where to look if the boiler breaks.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/14-mobile.jpg>) |

### 15 · Story hour reaches Elena’s phone

`living-week`

Beside Mila on the sofa, Nikolai adds Saturday’s story hour to their shared Nextcloud calendar. Elena’s connected phone shows it too.

**Note:** Requires the Calendar app, sharing and a connected phone calendar.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/15-mobile.jpg>) |

### 16 · Elena changes the childcare password

`living-vault`

Back at the loft desk, Elena changes a weak password on the childcare portal. She saves the new one in the family’s VaultWarden vault on the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/16-mobile.jpg>) |

### 17 · Elena catches a trial before renewal

`living-renewals`

Wallos reminds Elena about a streaming trial she recorded. By the fireplace, she checks the renewal date and cancels on the provider’s site.

**Note:** Reminders use the notification channel she has configured.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/17-mobile.jpg>) |

### 18 · Elena chooses the afternoon film

`living-film`

On her afternoon off, Elena picks the film in the family room downstairs. Jellyfin plays it from the family’s own collection on the Core to the TV.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/18-mobile.jpg>) |

### 19 · Mila drums along to old songs

`nursery-songs`

Nikolai plays digitized songs from old family tapes in mStream. Elena’s grandmother sings, and Mila drums along on the toy box.

**Note:** The digitized recordings are already in mStream’s music folder.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/19-mobile.jpg>) |

### 20 · Nikolai dims the nursery lamp

`nursery-nap`

As Mila settles in her cot, Nikolai taps once to dim the lamp. Home Assistant handles the scene locally without a cloud account of its own.

**Note:** Requires a compatible dimmable light and a configured local integration.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/20-mobile.jpg>) |

### 21 · Nikolai waters, then writes it down

`garden-beds`

Under the willow, Nikolai finds new leaves on Tuesday morning. He writes a note in Memos, then adds a photo to his HortusFox journal after watering.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/21-mobile.jpg>) |

### 22 · Elena takes the call outside

`garden-deck`

On the side deck, Elena takes notes during a committee call. Joplin Server syncs them to her laptop so she can pick up the work upstairs.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/22-mobile.jpg>) |

### 23 · Quiet downstairs at naptime

`outro-street`

Mila’s asleep downstairs. On the kitchen shelf, the Companion Core holds her playground pictures and the gas bill Elena found upstairs.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/petrov/23-mobile.jpg>) |

### Closing

Keep your family’s lists, photos and paperwork close to home. See how Companion Core can fit into your day.

[See Companion Core](https://ci.computer/core)

## Ten current scene-video scripts

These scripts derive from the tour. Caption notes and per-part app labels are now included in the review export, matching the video renderer. Existing recordings and MP4s are not new renders of this copy.

### Video 01 · A week of playground photos

`petrov-scene-01-kitchen-shelf` · 15.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-shelf | Nikolai switched from Google Photos to Immich. Back in the kitchen, his phone backs up the playground pictures to their Core. | Immich, alternative to Google Photos | Immich’s first start takes a while. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 02 · A gas bill for the permit

`petrov-scene-02-loft-paper` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| loft-paper | Nikolai calls upstairs for a utility bill. From the daybed, Elena searches the scans Paperless-ngx tagged on the Core and finds last winter’s gas bill. | Paperless-ngx, alternative to Google Drive | — |

**CTA:** Download Companion · ci.computer/download

### Video 03 · Elena checks the weekly update

`petrov-scene-03-loft-nettle` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| loft-nettle | Elena types five points at her loft desk. With Companion Memory connected, the agent drafts the weekly update. Elena reads it and sends it herself. | Hermes | Messages pass through the chat service you choose. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 04 · Nikolai dims the nursery lamp

`petrov-scene-04-nursery-nap` · 17.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| nursery-nap | As Mila settles in her cot, Nikolai taps once to dim the lamp. Home Assistant handles the scene locally without a cloud account of its own. | Home Assistant, alternative to Google Home | Requires a compatible dimmable light and a configured local integration. |

**CTA:** Download Companion · ci.computer/download

### Video 05 · Elena adds lemons from upstairs

`petrov-scene-05-kitchen-lemons` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-lemons | Elena adds lemons to the KitchenOwl list from the loft. At the island, Nikolai checks his pantry count in Grocy. They still have enough flour. | Grocy, alternative to AnyList | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 06 · A shopping list before breakfast

`petrov-scene-06-kitchen-barley` · 15.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-barley | While Mila’s porridge cools, Nikolai sends the agent this week’s meals. He checks its draft, then adds the shopping list to KitchenOwl. | Hermes | Messages pass through the chat service you choose. |

**CTA:** Download Companion · ci.computer/download

### Video 07 · A dumpling recipe worth keeping

`petrov-scene-07-kitchen-recipe` · 17.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-recipe | Nikolai copies his mother’s dumpling recipe from a stained card into the family cookbook in BookStack. Now Elena can follow it without hunting for the card. | BookStack, alternative to Confluence | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 08 · The launch review moves up

`petrov-scene-08-loft-plan` · 17.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| loft-plan | The launch review is a day earlier. From the loft sofa, Elena checks her time blocks in Companion Planning. She moves the launch tasks on her Planka board. | Planka, alternative to Trello | — |

**CTA:** Download Companion · ci.computer/download

### Video 09 · A folder for the boiler warranty

`petrov-scene-09-loft-files` · 16.27 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| loft-files | After the engineer leaves, Elena saves the new warranty in Nextcloud on the Core. Now she knows where to look if the boiler breaks. | Nextcloud, alternative to Dropbox | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 10 · Story hour reaches Elena’s phone

`petrov-scene-10-living-week` · 15.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-week | Beside Mila on the sofa, Nikolai adds Saturday’s story hour to their shared Nextcloud calendar. Elena’s connected phone shows it too. | Nextcloud, alternative to iCloud | Requires the Calendar app, sharing and a connected phone calendar. |

**CTA:** Download Companion · ci.computer/download

## Current character-ad scripts

### Elena · petrov-elena

**Hook:** A gas bill for the permit

Nikolai calls upstairs for a utility bill. From the daybed, Elena searches the scans Paperless-ngx tagged on the Core and finds last winter’s gas bill.

### Nikolai · petrov-nikolai

**Hook:** A week of playground photos

Nikolai switched from Google Photos to Immich. Back in the kitchen, his phone backs up the playground pictures to their Core.

**On-card notes:** Immich’s first start takes a while.

## Short-film narration and captions

| Selected stop | Narration / caption | Note |
| --- | --- | --- |
| ftue-delivery | Nikolai brings a parcel in from the top step. Mila crawls after him as Elena clears the kitchen shelf. | — |
| ftue-plug-in | Elena plugs in the Companion Core and lifts Mila up to the shelf. Mila presses the button. The Core opens its own Wi-Fi network. | — |
| ftue-hello | At the kitchen counter, Elena messages the agent on the Core. She reads its reply. | Messages pass through the chat service you choose. |
| kitchen-shelf | Nikolai switched from Google Photos to Immich. Back in the kitchen, his phone backs up the playground pictures to their Core. | Immich’s first start takes a while. |
| loft-paper | Nikolai calls upstairs for a utility bill. From the daybed, Elena searches the scans Paperless-ngx tagged on the Core and finds last winter’s gas bill. | — |
| loft-nettle | Elena types five points at her loft desk. With Companion Memory connected, the agent drafts the weekly update. Elena reads it and sends it herself. | Messages pass through the chat service you choose. |
| nursery-nap | As Mila settles in her cot, Nikolai taps once to dim the lamp. Home Assistant handles the scene locally without a cloud account of its own. | Requires a compatible dimmable light and a configured local integration. |
| outro-street | Mila’s asleep downstairs. On the kitchen shelf, the Companion Core holds her playground pictures and the gas bill Elena found upstairs. | — |

The earlier critical audit is retained in the repository and the previous Desktop packet is archived. Current app-operation, hardware, licence and integration verification must follow the scoped claims above; these screenshots establish the local tour UI.
