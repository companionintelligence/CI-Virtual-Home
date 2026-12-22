# Moreau · Modern Studio House · updated script

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Copy update complete. Existing apps, cast, scenes and controls are retained. The script and screenshots below are current local review material; published scene links and existing MP4s may still show older copy until deployment and re-rendering.

## Reference details

| Detail | Current source |
| --- | --- |
| Home | Modern Studio House |
| Family / variant | Moreau · moreau |
| Illustrative construction comparison | $420,000 at the historical benchmark; not a valuation or fixed story fact. [Method](cost-reference.json). |
| Headline | One Companion Core in the library lounge, and four people who use it. |
| Family introduction | Claire is a hospital administrator, and Etienne writes game-engine code in the Garden Room. Hugo, seventeen, plays and models game props upstairs. Lea, twelve, reads, writes and studies in her room. Their Companion Core sits in the Library Lounge. |
| Authored script | [Source](/home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.json) |
| Editable copy book | [Full script](/home/liam/devel/ci/CI-Virtual-Home/copy/houses/modernhouse1.md) |

| Person | Age / role | Work | Profile |
| --- | --- | --- | --- |
| Claire | 46 / parent | hospital administrator | Interests are established by the existing tour actions. |
| Etienne | 48 / parent | game-engine programmer | Interests are established by the existing tour actions. |
| Hugo | 17 / teen | sixth form | Interests are established by the existing tour actions. |
| Lea | 12 / child | secondary school | Interests are established by the existing tour actions. |

## Changes applied

| Audit finding | Status | Change |
| --- | --- | --- |
| moreau-01 | metadata-corrected | Removed both companion name/personality keys and agent identities from greeting, title and drafting captions. Kept human names, Hermes, bounded operational jobs/limits and all runtime/voice/memory/approval/speaker settings. Stable legacy beat IDs remain. |
| moreau-02 | claim-scoped | Both adults now supply concrete notes or an appointment time, receive a draft and check/send it themselves. Removed the unverified local-model assertions without adding document access, personal memory or zero-egress claims. Existing chat-service disclosures are unchanged. |
| moreau-03 | claim-scoped | Kept Lea and Claire sharing the family's own ebook file, removed unconditional Core-library persistence from body/capability, and added a concise note that Core storage needs a configured local data source. No detail panel or sync/Pro entitlement claim was added. |
| moreau-04 | copy-updated | Claire searches household scans she supplied, finds the invoice and checks its original scan. Reusable capability now scopes OCR/search and configured tag matching. The existing Google Drive archive comparison is unchanged; no physical-post scanner or agent integration is implied. |
| moreau-05 | copy-updated | Retitled Hugo's chapter around his game project and corrected the room annotation: play/modelling use the platform-bed room, while the unchanged handoff view shows the Primary Bedroom. The handoff caption remains location-neutral; no household room assignment or spatial path changed. |
| moreau-06 | copy-updated | Etienne saves a proposed door patch, which the close still leaves for him to test. Hugo adds his exported lantern to a branch before opening a pull request; Etienne reviews/merges it. Removed the lunch deadline and distinguished separate family moments without inventing an automatic integration or game build. |
| moreau-07 | copy-updated | The exterior close now includes Claire's invoice, Hugo's shared lantern, Lea's science article and Etienne's proposed patch. The closing invitation leads to the existing See Companion Core button; its label/destination and engine-added signoff behavior are preserved. |
| moreau-08 | claim-scoped | Framed Hugo trying an installed game through a browser on the home network. Preserved the existing Valve-account/graphics note verbatim. The renderer already carries source card notes; this change does not add disclaimer propagation logic or certify game/device compatibility. |
| B3-SH-01 | metadata-corrected | Applied generic-agent copy and removed identity/personality fields while preserving human cast and operational settings. Warm named first-run participation is unchanged; a phase header was not treated as an actor badge. |
| B3-SH-02 | copy-updated | Corrected Hugo chapter/room annotations and kept digital tasks as narrated actions around the existing furniture. No device or rendered human was added or required, and all anchors/cameras stayed fixed. |
| B3-SH-03 | claim-scoped | Clarified supplied scans and original checking, reader storage configuration, supplied-note drafts, a checked lunch-rule match, the shared shopping checklist and manual watering. Lantern handoff now includes a branch, and the menu uses installed-model wording. Existing apps/comparisons and human purposes remain. |
| B3-SH-04 | claim-scoped | Retained every existing disclosure note, note propagation premise and selected film flag. Prepared source hooks/captions for parent-owned regeneration without adding detail interactions, scripted-example boilerplate, independent masters or real-app-operation claims. |

Operational verification still needed; it is not established by a caption or detail panel.

- pnpm run story:validate -- moreau passed: 24 beats, 184 spoken film words, 0 errors, 0 review findings and 0 warnings. All eight family findings and four applicable shared findings are accounted for.
- Protected metadata was compared with /tmp/ci-batch03-copy-before.json: house/slug, cast identity/age/role/work/archetype, chapter/beat order and IDs, app/replaces/with/service, attribution/speaker/approval, spatial settings, film flags, phone controls and CTA label/destination are unchanged.
- No detail panels were added. The five sound first-run setup beats and all pre-existing popup disclosure notes remain unchanged, including the Steam graphics/account note. Only permitted text and agent identity-field removals changed.
- Koodo Reader's installed data source/storage route, actual Hermes inference provider and Steam game/browser/hardware compatibility remain unverified. Paperless scans/matching, family checklist access and imported financial records were not configured or tested by this copy pass.
- Generator seed reproducibility, exported model compatibility, the proposed door patch and the game build were not tested. Human checks and conditional premises are authored copy, not proof of real app operation.
- Parent owns bakes, manifests, generated scene/ad/film views, timing, screenshot coverage and audiovisual review. No captures, app sessions, server configuration, builds, media rendering or publication were performed.
- Phase-one files are frozen after this saved resolution checkpoint; parent may integrate and refine them while preserving the resolved recommendations.

## Fixed details at each stop

| Stop | Headline | App | Person | Use | Scene description | Active element |
| --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | A delivery for the library lounge | Setup / household context | Family | Setup or shared family context | First run; wide view of front door | front door; caption navigation |
| 02 `ftue-unbox` | Unbox the Companion Core | Setup / household context | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 03 `ftue-plug-in` | Plug it in | Setup / household context | Family | Setup or shared family context | First run; close view of core | core; caption navigation |
| 04 `ftue-join` | Join it from a phone | Setup / household context | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 05 `ftue-pick` | Paperwork for Claire, code for Etienne | [Paperless-ngx](https://hub.ci.computer/store/paperless), [Forgejo](https://hub.ci.computer/store/forgejo) | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 06 `ftue-hello` | Claire sends her first message | [Hermes](https://hub.ci.computer/store/ci-hermes) | Claire | an agent that connects to chat apps, email and more from one self-hosted app | First run; medium view of core | core; caption navigation |
| 07 `lounge-forms` | Claire finds an invoice | [Paperless-ngx](https://hub.ci.computer/store/paperless) | Claire | archive supplied scans with OCR and search, using configured rules to match tags | The Library Lounge; close view of core | core; caption navigation |
| 08 `lounge-reading` | Lea and Claire share a novel | [Koodo Reader](https://hub.ci.computer/store/koodo-reader) | Lea | read your own ebook files in a browser, with notes and highlights | The Library Lounge; wide view of chesterfield sofa | chesterfield sofa; caption navigation |
| 09 `lounge-tansy` | The dentist gets an answer | [Hermes](https://hub.ci.computer/store/ci-hermes) | Claire | an agent that connects to chat apps, email and more from one self-hosted app | The Library Lounge; medium view of chesterfield sofa | chesterfield sofa; caption navigation |
| 10 `lounge-week` | Claire reschedules her rota review | [Super Productivity](https://hub.ci.computer/store/super-productivity) | Claire | plan your day, track time and run a Pomodoro timer | The Library Lounge; medium view of room | room; caption navigation |
| 11 `kitchen-budget` | A rule for lunch spending | [Firefly III](https://hub.ci.computer/store/firefly-iii) | Claire | track accounts, budgets, bills and savings goals, with rules that sort your transactions | The kitchen; medium view of kitchen island | kitchen island; caption navigation |
| 12 `kitchen-dns` | Fewer ads beside the cake recipe | [Pi-hole](https://hub.ci.computer/store/pi-hole) | Etienne | filter listed ad, tracker and unwanted domains for devices using it for DNS | The kitchen; medium view of counter run | counter run; caption navigation |
| 13 `kitchen-list` | The pesto jar joins the list | [Jotty](https://hub.ci.computer/store/jotty) | Hugo | lightweight checklists and notes with Kanban boards and sharing | The kitchen; close view of fridge | fridge; caption navigation |
| 14 `gardenroom-repos` | A door sticks in Etienne’s game | [Forgejo](https://hub.ci.computer/store/forgejo) | Etienne | host your own git repositories, issues and pull requests on your Core | Etienne in the Garden Room; medium view of chaise lounge | chaise lounge; caption navigation |
| 15 `gardenroom-sparrow` | A note for the playtesters | [Hermes](https://hub.ci.computer/store/ci-hermes) | Etienne | an agent that connects to chat apps, email and more from one self-hosted app | Etienne in the Garden Room; medium view of room | room; caption navigation |
| 16 `gardenroom-model` | Three caves to show Hugo | [JupyterLab](https://hub.ci.computer/store/jupyterlab) | Etienne | write and run notebooks, code and data in a browser, on your Core | Etienne in the Garden Room; wide view of room | room; caption navigation |
| 17 `garden-plants` | Watering joins the household board | [Donetick](https://hub.ci.computer/store/donetick) | Etienne | assign and track household chores and recurring tasks | In the front garden; medium view of planter | planter; caption navigation |
| 18 `hugo-play` | Hugo tries a game upstairs | [Steam Headless](https://hub.ci.computer/store/steam-headless) | Hugo | run Steam on your Core and play it in a browser on a screen in the house | Hugo’s game project; medium view of platform bed | platform bed; caption navigation |
| 19 `hugo-model` | Hugo models the game’s lantern | [Blockbench](https://hub.ci.computer/store/blockbench) | Hugo | model low-poly 3D art in your browser | Hugo’s game project; wide view of room | room; caption navigation |
| 20 `hugo-handoff` | Hugo sends his father the lantern | [Forgejo](https://hub.ci.computer/store/forgejo) | Hugo | host your own git repositories, issues and pull requests on your Core | Hugo’s game project; close view of upholstered bed | upholstered bed; caption navigation |
| 21 `lea-notes` | Lea writes the last line herself | [Obsidian](https://hub.ci.computer/store/obsidian) | Lea | the Obsidian note app in your browser; notes stay as local Markdown files | Lea’s room; medium view of kids desk | kids desk; caption navigation |
| 22 `lea-saved-article` | What makes a balloon rise? | [Readeck](https://hub.ci.computer/store/readeck) | Lea | save articles to read later; the saved copies live on your Core, not in a hosted bookmarking service | Lea’s room; close view of low bookshelf | low bookshelf; caption navigation |
| 23 `lea-menu` | Lea checks her dinner menu | [LibreTranslate](https://hub.ci.computer/store/libretranslate) | Lea | translate text and documents on your own Core | Lea’s room; medium view of house bed | house bed; caption navigation |
| 24 `outro-street` | Four people, one Core | Setup / household context | Family | Setup or shared family context | Your turn; wide view of street | street; caption navigation |

## Current tour script and interaction screenshots

These views show the current copy on desktop and mobile. Before/after pairs document the existing More panel only. The other stops have caption views, not new app operations or prop animations.

### 01 · A delivery for the library lounge

`ftue-delivery`

Etienne carries the parcel in from the porch. Claire clears the console in the Library Lounge for the Companion Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/01-mobile.jpg>) |

### 02 · Unbox the Companion Core

`ftue-unbox`

Inside: the Companion Core, a power cable, a quick-start guide and a recovery USB drive. Lea reads the guide aloud while Hugo lifts the Core out.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/02-mobile.jpg>) |

### 03 · Plug it in

`ftue-plug-in`

Hugo plugs in the cable and Lea presses the button. The Core wakes and opens its own Wi-Fi network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/03-mobile.jpg>) |

### 04 · Join it from a phone

`ftue-join`

Etienne opens the Wi-Fi settings on his phone, joins the Core’s own network, and then chooses the home network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/04-mobile.jpg>) |

### 05 · Paperwork for Claire, code for Etienne

`ftue-pick`

Claire picks Hermes in the Companion Hub store. The family adds Paperless-ngx for the post and Forgejo for Etienne’s game.

**Note:** Installing apps uses the internet.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/05-mobile.jpg>) |

### 06 · Claire sends her first message

`ftue-hello`

Claire sends the agent her first message. The reply comes from the Core on the console.

**Agent:** Good morning, Claire. Where shall we start?

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/06-mobile.jpg>) |

### 07 · Claire finds an invoice

`lounge-forms`

Claire searches the household scans she added to Paperless-ngx. She finds the invoice and checks its original scan.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/07-mobile.jpg>) |

### 08 · Lea and Claire share a novel

`lounge-reading`

After school, Lea and Claire share a novel on the chesterfield. Koodo Reader opens the family's own ebook file in a browser.

**Note:** Saving the library on the Core needs a configured local data source.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/08-mobile.jpg>) |

### 09 · The dentist gets an answer

`lounge-tansy`

Claire gives the agent the dentist's proposed time. It drafts her confirmation; she checks the time, reads the reply and sends it herself.

**Agent:** Here is the draft for the dentist. Please read it first.

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/09-mobile.jpg>) |

### 10 · Claire reschedules her rota review

`lounge-week`

The staff meeting moves to Monday. Claire shifts her review time in Super Productivity and leaves the rest of the morning free for the meeting.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/10-mobile.jpg>) |

### 11 · A rule for lunch spending

`kitchen-budget`

At the island, Claire tests a Firefly III rule on her recorded lunch transactions. She checks that matching entries reach her chosen budget.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/11-mobile.jpg>) |

### 12 · Fewer ads beside the cake recipe

`kitchen-dns`

Lea spots fewer ads on her recipe page. Etienne explains that her tablet uses Pi-hole on the Core for DNS. It blocks domains on its lists.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/12-mobile.jpg>) |

### 13 · The pesto jar joins the list

`kitchen-list`

The pesto jar is empty. Hugo adds it to the shared Jotty checklist. Claire opens the list before heading to the shops.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/13-mobile.jpg>) |

### 14 · A door sticks in Etienne’s game

`gardenroom-repos`

A playtester reports a stuck door. From the chaise, Etienne logs the bug in Forgejo and saves a proposed patch on the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/14-mobile.jpg>) |

### 15 · A note for the playtesters

`gardenroom-sparrow`

By the potting bench, Etienne gives the agent two lines of notes. It drafts the playtest message; Etienne reads, edits and sends it himself.

**Agent:** The playtest note is ready. Please read it, then send it.

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/15-mobile.jpg>) |

### 16 · Three caves to show Hugo

`gardenroom-model`

Etienne tests his cave generator in JupyterLab on the Core. He picks three seeds for Hugo to try with the same generator.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/16-mobile.jpg>) |

### 17 · Watering joins the household board

`garden-plants`

In the front garden, Etienne adds recurring watering to Donetick. After school, Hugo waters the plants and marks the task done for Claire to see.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/17-mobile.jpg>) |

### 18 · Hugo tries a game upstairs

`hugo-play`

From his bed, Hugo tries an installed game through Steam Headless in a browser on the home network.

**Note:** Steam needs a Valve account. A Core may lack the graphics power a game wants.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/18-mobile.jpg>) |

### 19 · Hugo models the game’s lantern

`hugo-model`

Cross-legged on the platform bed, Hugo shapes a low-poly lantern in Blockbench for his father’s game. The Core serves the editor, which opens in his browser.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/19-mobile.jpg>) |

### 20 · Hugo sends his father the lantern

`hugo-handoff`

Hugo adds his exported lantern to a branch and opens a pull request in Forgejo. Etienne reviews the model and merges the change.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/20-mobile.jpg>) |

### 21 · Lea writes the last line herself

`lea-notes`

Lea tries three endings for her poem in Obsidian and chooses the one that rhymes. Her notes are Markdown files on the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/21-mobile.jpg>) |

### 22 · What makes a balloon rise?

`lea-saved-article`

Lea remembers an article about hot-air balloons. For her science homework, she opens the copy Readeck saved on the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/22-mobile.jpg>) |

### 23 · Lea checks her dinner menu

`lea-menu`

On her bed, Lea writes Saturday's dinner menu in Italian, then checks it with LibreTranslate. With the required models installed, translation runs on the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/23-mobile.jpg>) |

### 24 · Four people, one Core

`outro-street`

Claire has her invoice. Hugo has shared his lantern, and Lea has her science article. Etienne still has a door patch to test.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/24-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/moreau/24-mobile.jpg>) |

### Closing

Bring your family's work, play and school projects together. See Companion Core and choose where to begin.

[See Companion Core](https://ci.computer/core)

## Ten current scene-video scripts

These scripts derive from the tour. Caption notes and per-part app labels are now included in the review export, matching the video renderer. Existing recordings and MP4s are not new renders of this copy.

### Video 01 · Claire finds an invoice

`moreau-scene-01-lounge-forms` · 24.80 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| lounge-forms | Claire searches the household scans she added to Paperless-ngx. She finds the invoice and checks its original scan. | Paperless-ngx, alternative to Google Drive | — |
| lounge-tansy | Claire gives the agent the dentist's proposed time. It drafts her confirmation; she checks the time, reads the reply and sends it herself. | Hermes | Messages pass through the chat service you choose. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 02 · A door sticks in Etienne’s game

`moreau-scene-02-gardenroom-repos` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| gardenroom-repos | A playtester reports a stuck door. From the chaise, Etienne logs the bug in Forgejo and saves a proposed patch on the Core. | Forgejo, alternative to GitHub | — |

**CTA:** Download Companion · ci.computer/download

### Video 03 · Hugo tries a game upstairs

`moreau-scene-03-hugo-play` · 22.00 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| hugo-play | From his bed, Hugo tries an installed game through Steam Headless in a browser on the home network. | Steam Headless, alternative to GeForce Now | Steam needs a Valve account. A Core may lack the graphics power a game wants. |
| hugo-model | Cross-legged on the platform bed, Hugo shapes a low-poly lantern in Blockbench for his father’s game. | Blockbench, alternative to MagicaVoxel | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 04 · What makes a balloon rise?

`moreau-scene-04-lea-saved-article` · 15.00 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| lea-saved-article | Lea remembers an article about hot-air balloons. For her science homework, she opens the copy Readeck saved on the Core. | Readeck, alternative to Instapaper | — |

**CTA:** Download Companion · ci.computer/download

### Video 05 · Lea and Claire share a novel

`moreau-scene-05-lounge-reading` · 15.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| lounge-reading | After school, Lea and Claire share a novel on the chesterfield. Koodo Reader opens the family's own ebook file in a browser. | Koodo Reader, alternative to Kindle | Saving the library on the Core needs a configured local data source. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 06 · The dentist gets an answer

`moreau-scene-06-lounge-tansy` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| lounge-tansy | Claire gives the agent the dentist's proposed time. It drafts her confirmation; she checks the time, reads the reply and sends it herself. | Hermes | Messages pass through the chat service you choose. |

**CTA:** Download Companion · ci.computer/download

### Video 07 · Claire reschedules her rota review

`moreau-scene-07-lounge-week` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| lounge-week | The staff meeting moves to Monday. Claire shifts her review time in Super Productivity and leaves the rest of the morning free for the meeting. | Super Productivity, alternative to Todoist | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 08 · A rule for lunch spending

`moreau-scene-08-kitchen-budget` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-budget | At the island, Claire tests a Firefly III rule on her recorded lunch transactions. She checks that matching entries reach her chosen budget. | Firefly III, alternative to YNAB | — |

**CTA:** Download Companion · ci.computer/download

### Video 09 · Fewer ads beside the cake recipe

`moreau-scene-09-kitchen-dns` · 17.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-dns | Lea spots fewer ads on her recipe page. Etienne explains that her tablet uses Pi-hole on the Core for DNS. It blocks domains on its lists. | Pi-hole, alternative to NextDNS | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 10 · The pesto jar joins the list

`moreau-scene-10-kitchen-list` · 15.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-list | The pesto jar is empty. Hugo adds it to the shared Jotty checklist. Claire opens the list before heading to the shops. | Jotty, alternative to Trello | — |

**CTA:** Download Companion · ci.computer/download

## Current character-ad scripts

### Claire · moreau-claire

**Hook:** Claire finds an invoice

Claire searches the household scans she added to Paperless-ngx. She finds the invoice and checks its original scan. Claire gives the agent the dentist's proposed time. It drafts her confirmation; she checks the time, reads the reply and sends it herself.

**On-card notes:** Messages pass through the chat service you choose.

### Etienne · moreau-etienne

**Hook:** A door sticks in Etienne’s game

A playtester reports a stuck door. From the chaise, Etienne logs the bug in Forgejo and saves a proposed patch on the Core.

### Hugo · moreau-hugo

**Hook:** Hugo tries a game upstairs

From his bed, Hugo tries an installed game through Steam Headless in a browser on the home network. Cross-legged on the platform bed, Hugo shapes a low-poly lantern in Blockbench for his father’s game.

**On-card notes:** Steam needs a Valve account. A Core may lack the graphics power a game wants.

### Lea · moreau-lea

**Hook:** What makes a balloon rise?

Lea remembers an article about hot-air balloons. For her science homework, she opens the copy Readeck saved on the Core.

## Short-film narration and captions

| Selected stop | Narration / caption | Note |
| --- | --- | --- |
| ftue-delivery | Etienne carries the parcel in from the porch. Claire clears the console in the Library Lounge for the Companion Core. | — |
| ftue-plug-in | Hugo plugs in the cable and Lea presses the button. The Core wakes and opens its own Wi-Fi network. | — |
| ftue-hello | Claire sends the agent her first message. The reply comes from the Core on the console. | Messages pass through the chat service you choose. |
| lounge-forms | Claire searches the household scans she added to Paperless-ngx. She finds the invoice and checks its original scan. | — |
| gardenroom-repos | A playtester reports a stuck door. From the chaise, Etienne logs the bug in Forgejo and saves a proposed patch on the Core. | — |
| hugo-play | From his bed, Hugo tries an installed game through Steam Headless in a browser on the home network. | Steam needs a Valve account. A Core may lack the graphics power a game wants. |
| lea-saved-article | Lea remembers an article about hot-air balloons. For her science homework, she opens the copy Readeck saved on the Core. | — |
| outro-street | Claire has her invoice. Hugo has shared his lantern, and Lea has her science article. Etienne still has a door patch to test. | — |

The earlier critical audit is retained in the repository and the previous Desktop packet is archived. Current app-operation, hardware, licence and integration verification must follow the scoped claims above; these screenshots establish the local tour UI.
