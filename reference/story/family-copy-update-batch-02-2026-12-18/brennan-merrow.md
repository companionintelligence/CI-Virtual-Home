# Brennan · Split-Level Family House · updated script

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Copy update complete. Existing apps, cast, scenes and controls are retained. The script and screenshots below are current local review material; published scene links and existing MP4s may still show older copy until deployment and re-rendering.

## Reference details

| Detail | Current source |
| --- | --- |
| Home | Split-Level Family House |
| Family / variant | Brennan · brennan-merrow |
| Illustrative construction comparison | $510,000 at the historical benchmark; not a valuation or fixed story fact. [Method](cost-reference.json). |
| Headline | One Companion Core, one kitchen whiteboard, and two teens sharing a room. |
| Family introduction | Sally runs her consultancy from the craft room. John writes software and builds shelves in the garage. The teens share a bedroom and a desk. Steve listens through headphones while Jean studies and looks ahead to Friday's recital. One Companion Core stands beside the kitchen whiteboard. |
| Authored script | [Source](/home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.json) |
| Editable copy book | [Full script](/home/liam/devel/ci/CI-Virtual-Home/copy/houses/familyhouse-nora.md) |

| Person | Age / role | Work | Profile |
| --- | --- | --- | --- |
| Sally | 43 / parent | consultant, runs her own small practice | Sally runs her consultancy from the craft room. She keeps client notes, sign-ins and invoices together and checks the agent's drafts before sending replies. |
| John | 45 / parent | software engineer | John writes software and builds shelves in the garage. His code sits in Gitea on the Core. The agent fills in supplier forms; John checks every field and sends each order himself. |
| Steve | 16 / teen | secondary school | Steve plays on the den TV, drums in the same room and shares a bedroom with his sister. His headphones keep that room quiet for her. |
| Jean | 14 / teen | secondary school | Jean teaches piano after school and performs at local events. Friday's recital is coming up. At the shared desk, she studies French, draws diagrams and reads her set text. Computing club and her annual lavender photos give her other things to explore. |

## Changes applied

| Audit finding | Status | Change |
| --- | --- | --- |
| brennan-merrow-01 | metadata-corrected | Removed both companion name/personality fields and all legacy agent identities from profiles, setup, titles, narration, dialogue, details and author notes. Retained operational jobs, runtimes, voices, memory, limits and approval IDs. |
| brennan-merrow-02 | copy-updated | Jean's profile now carries her established piano teaching, performing and Friday recital alongside school and leisure interests. The handwritten calendar includes the recital; the transferred concert file is an earlier recording. The exterior close includes all four people. No piano or performance action was added. |
| brennan-merrow-03 | claim-scoped | Changed the completed-backup assertion to John's planned backup of Sally's exported invoice files. File/drive access, enabled backup encryption and a sample-file restore are explicit prerequisites/checks. Invoice preparation now includes exporting a copy; no automatic app integration or off-site protection is claimed. |
| brennan-merrow-04 | claim-scoped | Kept Jean reading/highlighting her school file while making Core-library storage conditional on a configured local data source. Removed the unconditional persistent Core-library claim from reusable fact copy. |
| brennan-merrow-05 | claim-scoped | Specified Sally editing in a Joplin client, retained the separate-client disclosure and made synchronization conditional on suitable business licensing. Relevant detail now says a commercial licence may cost extra; no business entitlement or zero total cost is asserted. |
| brennan-merrow-06 | claim-scoped | Retained the existing Valve-account/Core-graphics popup.note verbatim and described Steve trying a hardware-dependent session. Parent reconciliation confirms the renderer already carries part.card.note; the old review export omitted note/chips. Parent owns the export correction and regenerated views. No new disclaimer propagation logic was added. |
| brennan-merrow-07 | claim-scoped | Removed the absolute upload claim and literal side-by-side interface promise. Jean now browses three summers of existing photos; reusable fact copy scopes the local library and optional internet services. The original-photo/backup note is unchanged. |
| brennan-merrow-08 | copy-updated | Aligned the closing invitation with the existing See Companion Core button and retained its exact destination and label. The exterior close includes Sally, John, Jean and Steve. |
| B2-SH-01 | metadata-corrected | Applied the shared generic-agent rule to this family while preserving all functional settings and person/agent/approval IDs. |
| B2-SH-02 | claim-scoped | Kept room-based family narration without claiming that navigation, detail expansion, a bicycle, TV or garden prop performs app operations. Scope now covers configured backup/reader/game possibilities, selected DNS devices and owned music. No audit boilerplate or new controls were added. |
| B2-SH-03 | copy-updated | Preserved the same cast and ages, identified the home as an alternate setting in author notes, and carried Jean's established interests through existing planning/recording copy. |
| B2-SH-04 | copy-updated | Updated authored hooks/captions used by the ten derived plans, character ads and selected film. Preserved every film flag and selection. Generated views, timing and audiovisual review remain the parent's work. |

Operational verification still needed; it is not established by a caption or detail panel.

- pnpm run story:validate -- brennan-merrow passed: 28 beats, 192 spoken film words, 0 errors, 0 review findings, 0 warnings. Protected fields were compared against the pre-edit source and are unchanged; only text and removal of agent identity fields changed.
- Duplicati source/destination access, enabled encryption and sample restore have not been configured or tested. Koodo Reader's installed storage route/data source and Joplin Server business-use entitlement remain unverified.
- Steam game/Core/TV-browser compatibility remains unverified. The existing graphics/account note is retained; the parent's review-export correction must not be reported as a previously missing renderer disclaimer.
- No live apps, hardware, scene interactions, generated manifests, bakes, screenshots, Desktop packets or media were changed or retested. Parent owns generation, note/chip export visibility, shared caveat code and timing.
- Shared B2-SH-05 concerns Adeniran legacy media only and requires no Brennan–Merrow source change. Existing local masters are not treated as proof of these revised scripts.
- All scene/chapter/beat order, house, slug, cast IDs/ages/roles/archetypes, app/replaces/with/service mappings, member/agent/approval IDs, spatial settings, film flags, phone rows and CTA label/destination were preserved.
- Parent review retained named family participation in first-run beats. The room-beat household attribution rule does not apply to first-run or outro; generic chapter headers are not actor badges.

## Fixed details at each stop

| Stop | Headline | App | Person | Use | Scene description | Active element |
| --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | A parcel halfway up the steps | Setup / household context | Family | Setup or shared family context | First run; wide view of front door | front door; caption navigation |
| 02 `ftue-unbox` | Four things in the parcel | Setup / household context | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 03 `ftue-plug-in` | Plugged in beside the whiteboard | Setup / household context | Family | Setup or shared family context | First run; close view of core | core; caption navigation |
| 04 `ftue-join` | Join it from John's phone | Setup / household context | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 05 `ftue-pick` | Agents and apps for the week | [Companion Memory](https://hub.ci.computer/store/ci-memory), [Yuvomi](https://hub.ci.computer/store/yuvomi), [Joplin Server](https://hub.ci.computer/store/joplin), [Gitea](https://hub.ci.computer/store/gitea) | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 06 `ftue-hello` | Sally sends her first message | [Hermes](https://hub.ci.computer/store/ci-hermes) | Sally | an agent that connects to chat apps, email and more from one self-hosted app | First run; medium view of core | core; More expands story text |
| 07 `kitchen-board` | Thursday disappears from the whiteboard | [Yuvomi](https://hub.ci.computer/store/yuvomi) | Family | a family planner with a shared calendar, tasks, shopping, meals and notes | The kitchen; close view of core | core; More expands story text |
| 08 `kitchen-hood` | Is the hood under warranty? | [Papra](https://hub.ci.computer/store/papra) | Family | archive the receipts, warranties and contracts you rarely look at, until you need them | The kitchen; close view of range hood | range hood; More expands story text |
| 09 `kitchen-vocab` | Which words did Jean miss? | [Memos](https://hub.ci.computer/store/memos) | Jean | capture quick notes and journal entries in Markdown | The kitchen; close view of glass dining table | glass dining table; More expands story text |
| 10 `living-dns` | Jean’s vocabulary site reopens | [Pi-hole](https://hub.ci.computer/store/pi-hole) | John | filter DNS requests for devices configured to use your network's filter | The living room; medium view of mid century sofa | mid century sofa; More expands story text |
| 11 `kids-headphones` | Headphones on, the shared room quiet | [Navidrome](https://hub.ci.computer/store/navidrome) | Steve | stream your own music files to compatible devices | Two beds, one desk; medium view of single bed | single bed; More expands story text |
| 12 `kids-clip` | Too big for the family chat | [PairDrop](https://hub.ci.computer/store/pairdrop) | Steve | send files between phones and laptops on the same Wi-Fi | Two beds, one desk; medium view of kids desk | kids desk; More expands story text |
| 13 `kids-floorplan` | The shared room, drawn to scale | [draw.io](https://hub.ci.computer/store/drawio) | Jean | draw flowcharts, floor plans and network maps in the browser | Two beds, one desk; wide view of room | room; More expands story text |
| 14 `kids-spellbook` | Three tools for computing club | [Spellbook](https://hub.ci.computer/store/ci-spellbook) | Jean | a searchable catalog of local-AI and self-hosting tools | Two beds, one desk; medium view of low bookshelf | low bookshelf; More expands story text |
| 15 `kids-reader` | Jean marks a passage for class | [Koodo Reader](https://hub.ci.computer/store/koodo-reader) | Jean | read ebooks in your browser, with notes, highlights and text-to-speech | Two beds, one desk; close view of kids desk | kids desk; More expands story text |
| 16 `office-notes` | Last week's calls, this week's list | [Joplin Server](https://hub.ci.computer/store/joplin) | Sally | take notes and keep to-dos that sync across your devices through your own server | Sally's craft room; medium view of standing desk | standing desk; More expands story text |
| 17 `office-draft` | Sally checks the renewal draft | [Companion Memory](https://hub.ci.computer/store/ci-memory) | Sally | give the agent context from the data you choose to connect | Sally's craft room; close view of standing desk | standing desk; More expands story text |
| 18 `office-vault` | Sally tests the new vault | [VaultWarden](https://hub.ci.computer/store/vaultwarden) | Sally | store every password in a vault you host that works with the Bitwarden apps | Sally's craft room; medium view of standing desk | standing desk; More expands story text |
| 19 `office-invoice` | What rate did Sally quote? | [Invoice Ninja](https://hub.ci.computer/store/invoice-ninja) | Sally | send invoices and quotes, track expenses and time | Sally's craft room; close view of ladder shelf | ladder shelf; More expands story text |
| 20 `office-newsletter` | The practice's quarterly newsletter | [Listmonk](https://hub.ci.computer/store/listmonk) | Sally | write and send newsletters to your own mailing list | Sally's craft room; wide view of standing desk | standing desk; More expands story text |
| 21 `garage-code` | The joiner needs shorter shelves | [Code Server](https://hub.ci.computer/store/code-server) | John | write code in VS Code in your browser, with the editor and your files on your Core | John's garage; medium view of room | room; More expands story text |
| 22 `garage-repos` | John saves the shelf-jig code | [Gitea](https://hub.ci.computer/store/gitea) | John | host private Git repositories, pull requests and issues on your Core | John's garage; close view of bicycle | bicycle; More expands story text |
| 23 `garage-errand` | Brackets for the new shelves | [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | John | an agent with browser automation and tool use, running in a sandboxed app on your Core | John's garage; close view of washing machine | washing machine; More expands story text |
| 24 `garage-backup` | A second copy of the invoices | [Duplicati](https://hub.ci.computer/store/duplicati) | John | back up accessible files to a chosen destination, with encryption enabled for the backup | John's garage; medium view of bicycle | bicycle; More expands story text |
| 25 `den-steam` | Steve plays on the den TV | [Steam Headless](https://hub.ci.computer/store/steam-headless) | Steve | run Steam on your Core and play it in a browser on a screen in the house | Steve's den; medium view of tv stand | tv stand; More expands story text |
| 26 `den-take` | Steve trims the drum track | [AudioMass](https://hub.ci.computer/store/audiomass) | Steve | edit audio in a browser tab: cut, fade, normalise and export | Steve's den; medium view of drum kit | drum kit; More expands story text |
| 27 `garden-lavender` | Three summers of lavender | [PhotoPrism](https://hub.ci.computer/store/photoprism) | Jean | browse and tag photos in your configured local library | Out by the lavender; medium view of flowers | flowers; More expands story text |
| 28 `outro-street` | Upstairs by the whiteboard | Setup / household context | Family | Setup or shared family context | Your turn; wide view of street | street; caption navigation |

## Current tour script and interaction screenshots

These views show the current copy on desktop and mobile. Before/after pairs document the existing More panel only. The other stops have caption views, not new app operations or prop animations.

### 01 · A parcel halfway up the steps

`ftue-delivery`

The courier leaves a parcel on the stoop landing, halfway up the steps. John carries it up to the loggia and through the living room to the kitchen.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/01-mobile.jpg>) |

### 02 · Four things in the parcel

`ftue-unbox`

Steve cuts the tape. Jean lifts out the Companion Core, a power cable, a quick-start guide and a recovery USB drive. She reads the guide aloud.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/02-mobile.jpg>) |

### 03 · Plugged in beside the whiteboard

`ftue-plug-in`

Sally plugs the cable in by the whiteboard. The Core wakes and opens its own Wi-Fi network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/03-mobile.jpg>) |

### 04 · Join it from John's phone

`ftue-join`

John joins the Core's own network from his phone, then picks the home network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/04-mobile.jpg>) |

### 05 · Agents and apps for the week

`ftue-pick`

Hermes and OpenClaw are picked in Companion Hub, alongside Companion Memory, Yuvomi, Joplin Server and Gitea. Installation starts while the family gets on with the day.

**Note:** Installing apps uses the internet.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/05-mobile.jpg>) |

### 06 · Sally sends her first message

`ftue-hello`

Sally messages the agent from her craft room. The reply comes from the kitchen Core, one floor above.

**Agent:** Hello, Sally. What should we start with?

**Note:** Messages pass through the chat service you choose.

| Detail | Copy |
| --- | --- |
| Before | Without an agent, Sally wrote every reply and reminder herself, one app at a time. |
| After | The agent runs in a sandbox on the Core and replies through Sally's chosen messaging app. Messages travel through that service. |
| Steps | Pick Hermes in the Companion Hub store → Choose the messaging app → Send the first message |
| Fact | Hermes runs in its own sandbox on your Core and talks to you through the messaging platform you pick. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/06-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/06-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/06-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/06-mobile-more.jpg>) |

### 07 · Thursday disappears from the whiteboard

`kitchen-board`

A sleeve wipes Thursday off the whiteboard. The family checks Yuvomi for the dental appointment and dinner plans.

| Detail | Copy |
| --- | --- |
| Before | The week lived on the whiteboard and, copied by hand, in a calendar service on each phone. When they disagreed, nobody knew which was right. |
| After | Yuvomi keeps appointments, dinners and Friday's recital on the Core. The whiteboard remains the handwritten copy the family reads together. |
| Steps | Copy Sunday's whiteboard into Yuvomi → Add dinners, shopping and Friday's recital → Read Thursday back when the board is wiped |
| Fact | Yuvomi is a family planner with a shared calendar, tasks, shopping, meals and notes, stored in SQLite on your Core. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/07-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/07-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/07-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/07-mobile-more.jpg>) |

### 08 · Is the hood under warranty?

`kitchen-hood`

The range hood stops working. The family finds its warranty in Papra, alongside the receipts and contracts they moved to the Core.

| Detail | Copy |
| --- | --- |
| Before | Receipts went into one Google Drive folder called house, and the range hood's warranty was somewhere among the photos. |
| After | Papra archives each receipt, warranty and contract on the Core, so the one the family needs is there when the hood stops. |
| Steps | Add the receipt to Papra → File it with the warranty → Open it when the hood stops |
| Fact | Papra archives the receipts, warranties and contracts you rarely look at, until you need them. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/08-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/08-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/08-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/08-mobile-more.jpg>) |

### 09 · Which words did Jean miss?

`kitchen-vocab`

At the glass table, Jean lists the words she missed on her French test. She revisits her notes in Memos before the next one.

| Detail | Copy |
| --- | --- |
| Before | Jean's missed words went into Google Keep, in one pile with every other quick note. |
| After | Memos keeps one note for each test on the Core, in Markdown. Jean reads back through them before the next test. |
| Steps | Write down the words she missed → Save the note for that test → Read the old notes before the next one |
| Fact | Memos captures quick notes and journal entries in Markdown. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/09-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/09-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/09-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/09-mobile-more.jpg>) |

### 10 · Jean’s vocabulary site reopens

`living-dns`

Jean's vocabulary site won't load on the sofa. John checks Pi-hole's blocked domains, allows the vocabulary site and reloads. The page opens.

**Note:** Lookups it does not block still go to the DNS provider the family picked.

| Detail | Copy |
| --- | --- |
| Before | NextDNS answered the house's DNS lookups, and the allow list lived in its settings. |
| After | Pi-hole answers lookups from devices configured to use it. John checks the blocked domains before allowing the vocabulary site. |
| Steps | Find the blocked site → Add it to the allow list → Reload the page on the sofa |
| Fact | Pi-hole filters DNS requests for devices configured to use it. Unblocked lookups still go to the chosen DNS provider. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/10-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/10-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/10-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/10-mobile-more.jpg>) |

### 11 · Headphones on, the shared room quiet

`kids-headphones`

Steve streams the family's own albums from the Core to his phone with Navidrome. Headphones keep the shared room quiet for Jean.

| Detail | Copy |
| --- | --- |
| Before | Steve played his music through Spotify on his phone. |
| After | Navidrome streams the family's music files from the Core to his phone over the home Wi-Fi. |
| Steps | Open Navidrome on the phone → Pick a folder of the family's music → Put the headphones on |
| Fact | Navidrome streams your own music collection to compatible devices. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/11-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/11-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/11-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/11-mobile-more.jpg>) |

### 12 · Too big for the family chat

`kids-clip`

Jean needs an earlier concert recording on her school laptop. At their desk, Steve sends it from his phone through PairDrop over the home Wi-Fi.

| Detail | Copy |
| --- | --- |
| Before | Steve's phone and Jean's school laptop are different makes, so a video too big for the family chat went by cable. |
| After | PairDrop sends the earlier concert video from Steve's phone to Jean's laptop over home Wi-Fi. Jean checks the sending device and accepts the transfer. |
| Steps | Open PairDrop on both devices → Choose Jean's laptop from Steve's phone → Accept the video on Jean's laptop |
| Fact | PairDrop sends files between phones and laptops on the same Wi-Fi. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/12-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/12-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/12-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/12-mobile-more.jpg>) |

### 13 · The shared room, drawn to scale

`kids-floorplan`

Jean measures the beds, desk and shelf. She draws the shared room to scale in draw.io. Will the shelf fit?

| Detail | Copy |
| --- | --- |
| Before | Jean's diagrams for school were drawn in Lucidchart. |
| After | draw.io opens in her browser from the Core. Jean draws the two beds, the desk and the shelf to scale. |
| Steps | Measure the beds, the desk and the shelf → Draw the plan to scale in draw.io → Check the drawing against the room |
| Fact | draw.io draws flowcharts, floor plans and network maps in the browser. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/13-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/13-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/13-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/13-mobile-more.jpg>) |

### 14 · Three tools for computing club

`kids-spellbook`

Jean searches Spellbook on the Core for a computing club project. She copies three tool names onto a card for John to read at dinner.

**Note:** Crash reports go to Companion Intelligence unless switched off.

| Detail | Copy |
| --- | --- |
| Before | A project idea meant a search engine, a dozen open tabs and no list to hand John. |
| After | Spellbook is a searchable catalog on the Core. Jean reads three entries and copies the names for John. |
| Steps | Search the catalog for a topic → Read three entries → Copy the names onto a card for John |
| Fact | Spellbook is a searchable catalog of local-AI and self-hosting tools. Following a project link opens an outside site. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/14-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/14-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/14-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/14-mobile-more.jpg>) |

### 15 · Jean marks a passage for class

`kids-reader`

At the desk, Jean opens the school ebook in Koodo Reader. She highlights the lines she wants to discuss in class.

**Note:** It opens the family's own ebook files. Core storage needs a local data source.

| Detail | Copy |
| --- | --- |
| Before | Jean read her set texts in Apple Books, with her notes kept in that app. |
| After | Koodo Reader opens the school's file in Jean's browser. With a local data source configured, her library can be saved on the Core. |
| Steps | Open the school's ebook file → Highlight the lines for class → Keep a separate copy of the original |
| Fact | Koodo Reader opens ebook files with notes and highlights. A configured local data source is needed to save the library on the Core. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/15-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/15-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/15-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/15-mobile-more.jpg>) |

### 16 · Last week's calls, this week's list

`office-notes`

On Monday, Sally turns Friday's client calls into to-dos in the Joplin client. Joplin Server on the Core can sync her laptop and phone.

**Note:** Joplin Server is the server. The Joplin apps are separate. Check business-use licensing.

| Detail | Copy |
| --- | --- |
| Before | Four years of call notes sat in Evernote, one notebook per client. The to-do list lived somewhere else. |
| After | With suitable business licensing, Joplin Server can sync Sally's client notes through the Core. A commercial licence may cost extra. |
| Steps | Open Friday's notes in the Joplin client → Turn each action into a to-do → Sync and check the list on her phone |
| Fact | Joplin Server syncs notes and to-dos between separately installed Joplin clients. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/16-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/16-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/16-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/16-mobile-more.jpg>) |

### 17 · Sally checks the renewal draft

`office-draft`

Sally connects last spring's thread to Companion Memory. She checks the agent's renewal draft and sends it herself.

**Note:** Messages pass through the chat service you choose.

| Detail | Copy |
| --- | --- |
| Before | A renewal reply meant digging out last spring's thread and rebuilding the figures by hand. |
| After | The agent drafts a renewal reply from the thread Sally connected in Companion Memory. Sally checks every figure against that thread before sending. |
| Steps | Ask the agent for a renewal draft → Check each figure against the connected thread → Send the reply herself |
| Fact | Companion Memory gives agents context from data you choose to connect. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/17-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/17-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/17-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/17-mobile-more.jpg>) |

### 18 · Sally tests the new vault

`office-vault`

Sally checks each client sign-in in the Bitwarden apps before closing her old account. VaultWarden keeps the new vault on the Core.

| Detail | Copy |
| --- | --- |
| Before | Client portal sign-ins lived in LastPass, and the family's shared ones sat on a sticky note by the whiteboard. |
| After | VaultWarden keeps the sign-ins in a vault on the Core. Sally opens them with the Bitwarden apps, and the sticky note goes in the bin. |
| Steps | Open each client sign-in from VaultWarden → Check that every one works → Close the old account |
| Fact | VaultWarden stores every password in a vault you host and works with the Bitwarden apps. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/18-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/18-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/18-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/18-mobile-more.jpg>) |

### 19 · What rate did Sally quote?

`office-invoice`

Sally checks the rate in March's quote. In Invoice Ninja, she uses that rate and her tracked hours to prepare this month's invoice.

| Detail | Copy |
| --- | --- |
| Before | Invoices were built in FreshBooks, and the client list and every past quote lived there too. |
| After | Invoice Ninja keeps clients, quotes, invoices and tracked time on the Core. Sally checks the invoice and exports a copy for backup. |
| Steps | Open the client in Invoice Ninja → Add the month's tracked hours → Check the quoted rate and send the invoice → Export an invoice copy for backup |
| Fact | Invoice Ninja sends invoices and quotes and tracks expenses and time. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/19-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/19-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/19-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/19-mobile-more.jpg>) |

### 20 · The practice's quarterly newsletter

`office-newsletter`

Sally writes and checks the practice's quarterly newsletter in Listmonk. The subscriber list stays on the Core; an outside mail provider sends the issue.

**Note:** Delivery depends on the mail provider.

| Detail | Copy |
| --- | --- |
| Before | The subscriber list lived in Mailchimp, along with the draft of every issue. |
| After | Listmonk holds the subscriber list and the drafts on the Core. An outside mail provider sends each issue. |
| Steps | Write the issue in Listmonk → Check the issue and subscriber list → Send it through the mail provider |
| Fact | Listmonk writes and sends newsletters to your own mailing list. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/20-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/20-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/20-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/20-mobile-more.jpg>) |

### 21 · The joiner needs shorter shelves

`garage-code`

A joiner needs shorter shelves for a shop fitting. John adjusts the cut-list script in Code Server on the Core. His extension comes from an outside registry.

| Detail | Copy |
| --- | --- |
| Before | John kept the joiner’s script on the laptop where he wrote it in Cursor. He needed that laptop for every change to the order. |
| After | Code Server keeps the editor and the cut-list files on the Core. John opens the project in a browser at the workbench. |
| Steps | Open the joiner’s project in the browser → Enter the new shelf lengths → Check the cut list against the order |
| Fact | Code Server runs VS Code in your browser, with the editor and your files on your Core. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/21-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/21-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/21-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/21-mobile-more.jpg>) |

### 22 · John saves the shelf-jig code

`garage-repos`

John pushes his shelf-jig code to Gitea before leaving the garage. His issues and pull requests stay beside it.

| Detail | Copy |
| --- | --- |
| Before | John pushed his side projects to GitHub, with their issues and pull requests kept there too. |
| After | Gitea hosts the repository on the Core, with its issues and pull requests beside it. |
| Steps | Point the repository at Gitea → Push the shelf-jig branch → Open the pull request in Gitea |
| Fact | Gitea hosts private Git repositories, pull requests and issues on your Core. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/22-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/22-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/22-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/22-mobile-more.jpg>) |

### 23 · Brackets for the new shelves

`garage-errand`

While the washing machine runs, the agent fills in the supplier's form for shelf brackets. John checks every field and sends the order himself.

**Agent:** The order form is filled in. Please check the delivery address before you send it.

**Note:** OpenClaw reaches websites over your home internet.

| Detail | Copy |
| --- | --- |
| Before | Ordering hardware meant typing the same details into a supplier's form, field by field. |
| After | The agent opens the supplier's page and fills in the form from John's instructions. John checks every field and sends the order himself. |
| Steps | Type what he needs → Let the agent fill in the form → Read every field, then send it |
| Fact | OpenClaw is an agent with browser automation and tool use, running in a sandboxed app on your Core. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/23-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/23-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/23-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/23-mobile-more.jpg>) |

### 24 · A second copy of the invoices

`garage-backup`

John plans a Duplicati backup of Sally's exported invoice files to a local drive. Once set up, he can check a restored file before storing the drive.

**Note:** File and drive access must be configured. Enable encryption before backing up.

| Detail | Copy |
| --- | --- |
| Before | The practice kept its second copy of the invoices in a Carbonite account. |
| After | With file and drive access configured, Duplicati can encrypt the exported invoices for backup. John can restore a sample file before putting the drive away. |
| Steps | Configure access to the exported invoices and local drive → Enable encryption for this backup → Run the backup, then restore a sample file → Check the file before storing the drive downstairs |
| Fact | Duplicati can back up accessible files to a configured local drive, with encryption enabled for the backup. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/24-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/24-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/24-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/24-mobile-more.jpg>) |

### 25 · Steve plays on the den TV

`den-steam`

Steve signs into his Valve account to try Steam Headless on the den TV's browser. Game compatibility depends on the Core's graphics.

**Note:** Steam needs a Valve account. A Core may lack the graphics power a game wants.

| Detail | Copy |
| --- | --- |
| Before | Steve played his Steam library through GeForce Now, with the session running somewhere else. |
| After | Steam Headless can run a compatible game on the Core for a supported TV browser. Valve keeps the account and library. |
| Steps | Sign in with the Valve account → Check the game's requirements against the Core → Try the session in a supported TV browser |
| Fact | Steam Headless supports home-network browser streaming. Game and browser compatibility depend on the configured hardware. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/25-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/25-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/25-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/25-mobile-more.jpg>) |

### 26 · Steve trims the drum track

`den-take`

Steve opens AudioMass in his browser and cuts the count-in from his drum track. He chooses where to save the finished take.

| Detail | Copy |
| --- | --- |
| Before | Steve trimmed his drum takes in TwistedWave. |
| After | AudioMass opens in a browser tab served by the Core. Steve cuts the count-in, fades the end and saves the file where he chooses. |
| Steps | Open the take in AudioMass → Cut the count-in and fade the end → Save the file where he chooses |
| Fact | AudioMass edits audio in a browser tab: cut, fade, normalise and export. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/26-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/26-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/26-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/26-mobile-more.jpg>) |

### 27 · Three summers of lavender

`garden-lavender`

Every August, Jean photographs the lavender from the same stepping stone. In PhotoPrism, she looks through the family library's pictures from three summers.

**Note:** A photo library is not a backup. Keep the originals.

| Detail | Copy |
| --- | --- |
| Before | The lavender pictures sat in iCloud Photos among everything else, and nobody had lined the summers up. |
| After | PhotoPrism browses the family's local library. Jean finds each August's lavender photos and looks for changes between summers. |
| Steps | Take the August picture from the stepping stone → Add it to the family library → Browse the three summers of lavender photos |
| Fact | PhotoPrism browses and tags a configured local photo library. Optional services, such as place-name lookup, can use the internet. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/27-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/27-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/27-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/27-mobile-more.jpg>) |

### 28 · Upstairs by the whiteboard

`outro-street`

Sally's work, John's code, Jean's studies and Steve's games share the Core. Friday's recital is on the family calendar.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/28-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/28-mobile.jpg>) |

### Closing

Bring your family's week, work and school notes together. See Companion Core and choose where to begin.

[See Companion Core](https://ci.computer/core)

## Ten current scene-video scripts

These scripts derive from the tour. Caption notes and per-part app labels are now included in the review export, matching the video renderer. Existing recordings and MP4s are not new renders of this copy.

### Video 01 · Thursday disappears from the whiteboard

`brennan-merrow-scene-01-kitchen-board` · 20.80 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-board | A sleeve wipes Thursday off the whiteboard. The family checks Yuvomi for the dental appointment and dinner plans. | Yuvomi | — |
| office-notes | On Monday, Sally turns Friday's client calls into to-dos in the Joplin client. | Joplin Server, alternative to Evernote | Joplin Server is the server. The Joplin apps are separate. Check business-use licensing. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 02 · The shared room, drawn to scale

`brennan-merrow-scene-02-kids-floorplan` · 15.00 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kids-floorplan | Jean measures the beds, desk and shelf. She draws the shared room to scale in draw.io. Will the shelf fit? | draw.io, alternative to Lucidchart | — |

**CTA:** Download Companion · ci.computer/download

### Video 03 · Sally checks the renewal draft

`brennan-merrow-scene-03-office-draft` · 24.40 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| office-draft | Sally connects last spring's thread to Companion Memory. She checks the agent's renewal draft and sends it herself. | Companion Memory | Messages pass through the chat service you choose. |
| office-vault | Sally checks each client sign-in in the Bitwarden apps before closing her old account. VaultWarden keeps the new vault on the Core. | VaultWarden, alternative to LastPass | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 04 · John saves the shelf-jig code

`brennan-merrow-scene-04-garage-repos` · 15.00 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| garage-repos | John pushes his shelf-jig code to Gitea before leaving the garage. His issues and pull requests stay beside it. | Gitea, alternative to GitHub | — |

**CTA:** Download Companion · ci.computer/download

### Video 05 · Steve plays on the den TV

`brennan-merrow-scene-05-den-steam` · 15.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| den-steam | Steve signs into his Valve account to try Steam Headless on the den TV's browser. Game compatibility depends on the Core's graphics. | Steam Headless, alternative to GeForce Now | Steam needs a Valve account. A Core may lack the graphics power a game wants. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 06 · Which words did Jean miss?

`brennan-merrow-scene-06-kitchen-vocab` · 16.27 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-vocab | At the glass table, Jean lists the words she missed on her French test. She revisits her notes in Memos before the next one. | Memos, alternative to Google Keep | — |

**CTA:** Download Companion · ci.computer/download

### Video 07 · Jean’s vocabulary site reopens

`brennan-merrow-scene-07-living-dns` · 15.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-dns | Jean's vocabulary site won't load on the sofa. John checks Pi-hole's blocked domains, allows the vocabulary site and reloads. The page opens. | Pi-hole, alternative to NextDNS | Lookups it does not block still go to the DNS provider the family picked. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 08 · Headphones on, the shared room quiet

`brennan-merrow-scene-08-kids-headphones` · 15.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kids-headphones | Steve streams the family's own albums from the Core to his phone with Navidrome. Headphones keep the shared room quiet for Jean. | Navidrome, alternative to Spotify | — |

**CTA:** Download Companion · ci.computer/download

### Video 09 · Too big for the family chat

`brennan-merrow-scene-09-kids-clip` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kids-clip | Jean needs an earlier concert recording on her school laptop. At their desk, Steve sends it from his phone through PairDrop over the home Wi-Fi. | PairDrop, alternative to AirDrop | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 10 · Three tools for computing club

`brennan-merrow-scene-10-kids-spellbook` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kids-spellbook | Jean searches Spellbook on the Core for a computing club project. She copies three tool names onto a card for John to read at dinner. | Spellbook | Crash reports go to Companion Intelligence unless switched off. |

**CTA:** Download Companion · ci.computer/download

## Current character-ad scripts

### Sally · brennan-merrow-sally

**Hook:** Sally checks the renewal draft

Sally connects last spring's thread to Companion Memory. She checks the agent's renewal draft and sends it herself. Sally checks each client sign-in in the Bitwarden apps before closing her old account. VaultWarden keeps the new vault on the Core.

**On-card notes:** Messages pass through the chat service you choose.

### John · brennan-merrow-john

**Hook:** John saves the shelf-jig code

John pushes his shelf-jig code to Gitea before leaving the garage. His issues and pull requests stay beside it.

### Steve · brennan-merrow-steve

**Hook:** Steve plays on the den TV

Steve signs into his Valve account to try Steam Headless on the den TV's browser. Game compatibility depends on the Core's graphics.

**On-card notes:** Steam needs a Valve account. A Core may lack the graphics power a game wants.

### Jean · brennan-merrow-jean

**Hook:** The shared room, drawn to scale

Jean measures the beds, desk and shelf. She draws the shared room to scale in draw.io. Will the shelf fit?

## Short-film narration and captions

| Selected stop | Narration / caption | Note |
| --- | --- | --- |
| ftue-plug-in | Sally plugs the cable in by the whiteboard. The Core wakes and opens its own Wi-Fi network. | — |
| ftue-join | John joins the Core's own network from his phone, then picks the home network. | — |
| ftue-hello | Sally messages the agent from her craft room. The reply comes from the kitchen Core, one floor above. | Messages pass through the chat service you choose. |
| kitchen-board | A sleeve wipes Thursday off the whiteboard. The family checks Yuvomi for the dental appointment and dinner plans. | — |
| kids-floorplan | Jean measures the beds, desk and shelf. She draws the shared room to scale in draw.io. Will the shelf fit? | — |
| office-draft | Sally connects last spring's thread to Companion Memory. She checks the agent's renewal draft and sends it herself. | Messages pass through the chat service you choose. |
| garage-repos | John pushes his shelf-jig code to Gitea before leaving the garage. His issues and pull requests stay beside it. | — |
| den-steam | Steve signs into his Valve account to try Steam Headless on the den TV's browser. Game compatibility depends on the Core's graphics. | Steam needs a Valve account. A Core may lack the graphics power a game wants. |
| outro-street | Sally's work, John's code, Jean's studies and Steve's games share the Core. Friday's recital is on the family calendar. | — |

The earlier critical audit is retained in the repository and the previous Desktop packet is archived. Current app-operation, hardware, licence and integration verification must follow the scoped claims above; these screenshots establish the local tour UI.
