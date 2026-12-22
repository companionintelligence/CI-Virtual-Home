# Brennan · Stone Gable House · updated script

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Copy update complete. Existing apps, cast, scenes and controls are retained. The script and screenshots below are current local review material; published scene links and existing MP4s may still show older copy until deployment and re-rendering.

## Reference details

| Detail | Current source |
| --- | --- |
| Home | Stone Gable House |
| Family / variant | Brennan · brennan-hollin |
| Illustrative construction comparison | $450,000 at the historical benchmark; not a valuation or fixed story fact. [Method](cost-reference.json). |
| Headline | Two studies, a wisteria porch and one Companion Core. |
| Family introduction | Sally runs her consultancy in the Front Study, while John writes code downstairs beside the Core. Steve plays in the living room. Jean uses the shared upstairs work area and the glass lounge. One Companion Core serves all four. |
| Authored script | [Source](/home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-hollin.json) |
| Editable copy book | [Full script](/home/liam/devel/ci/CI-Virtual-Home/copy/houses/bgfamily.md) |

| Person | Age / role | Work | Profile |
| --- | --- | --- | --- |
| Sally | 43 / parent | consultant, runs her own small practice | Sally runs her consultancy from the Front Study and starts most days with a run. Her agent prepares follow-up text from her notes. She checks each entry before saving it with her client records on the Core. |
| John | 45 / parent | software engineer | John writes software in the downstairs Study, where his editor and repositories run on the Core. His agent prepares issue text from his test notes. John checks each issue before saving it. |
| Steve | 16 / teen | secondary school | Steve plays in the living room, with his session running on the Core in the Study. He builds blocky models, plays his father's old demo and checks the car's oil. |
| Jean | 14 / teen | secondary school | Jean teaches piano and performs at local events, with Friday’s recital coming up. She studies in the shared upstairs work area and designs in the glass lounge. Her notes stay on the Core, and she writes her own quiz questions. |

## Changes applied

| Audit finding | Status | Change |
| --- | --- | --- |
| brennan-hollin-01 | copy-updated | Removed both companion name/personality fields and all personal helper references from biographies, setup, greeting, client follow-ups and issue preparation. Human/product names, functional runtime/voice/memory and all existing IDs remain. Parent will derive updated ads and film captions from this source. |
| brennan-hollin-02 | copy-updated | Jean’s biography now retains her established piano teaching, local performing and Friday recital alongside studying, design, notes and quiz writing. Author notes identify the house as an alternate setting. Existing school and family scenes retain their activities; no piano prop or performance action was added. |
| brennan-hollin-03 | copy-updated | Agent jobs/limits and scene prose consistently prepare text from supplied notes for human review before saving. Sally checks each proposed follow-up; John corrects the second issue title before saving. The following Planka scene still gives John the fix and Sally the retest. |
| brennan-hollin-04 | claim-scoped | n8n capability/fact now describe workflows running on the Core. The caption keeps Sally starting and checking the checklist; detail calls for building/testing it. A short note scopes external connections, with node destinations and telemetry configuration left unverified. |
| brennan-hollin-05 | metadata-corrected | The overview and Jean’s biography use the shared upstairs work area. The author annotation identifies the Front Study vanity surface and lounge accurately, retaining the current anchors and avoiding a bedroom or app-screen claim. |
| B2-SH-01 | copy-updated | Applied neutral helper language and removed identity/personality fields throughout this family while preserving operational metadata and beat IDs, including the legacy study-quill ID. |
| B2-SH-02 | claim-scoped | Kept public scenes focused on family activities without audit boilerplate. Scoped TV compatibility, manually started workflows, configured camera footage, renewal-date checks, local image processing and document download. Author notes distinguish navigation/More from app operation and generic screens from application footage. |
| B2-SH-03 | copy-updated | Preserved the same cast, ages and interests, with Jean’s established teaching/performing continuity at biography level and alternate-setting context in author notes. |
| B2-SH-04 | claim-scoped | Updated the authored words that feed the ten scene cuts, character ads and selected film. No generated plan, timing, master, voice or release status was changed or certified; parent owns regeneration. The spoken film budget remains within the requested limit. |

Operational verification still needed; it is not established by a caption or detail panel.

- pnpm run story:validate -- brennan-hollin passed: 26 beats, zero errors, zero review findings and zero warnings; validator reports 204 spoken film words. All existing disclosure notes remain verbatim.
- Protected-field comparison against the pre-edit source passed: house/slug, cast identities/ages/roles/archetypes, apps/replaces/with/service, ownership/approval IDs, chapter/beat order and IDs, anchors/cameras/emphasis, film flags, phone rows, day metadata, operational runtime/voice/memory and closing CTA are unchanged. Only approved text and companion identity-field removal changed.
- Additional approved refinements: Obsidian steps explicitly export Markdown and check attachments; the browser-session distinction remains. Music specifies a ripped copy; LibreOffice specifies a browser session at either work surface; Grist specifies downloading its document. Household/unattributed bodies no longer name an active individual as their verb subject.
- Steam TV/browser/controller/game/Core support remains Verify. Valve account disclosure and home-network framing remain; no game performance was tested or promised.
- Agent browser writes, model choices, n8n nodes/credentials/destinations/telemetry, Wallos notification delivery, Frigate camera streaming/storage, LubeLogger shared access, the Razzia quiz and persistent Obsidian vault remain Verify. No actual server app was run or configured.
- All 26 scenes, interactions and app/service mappings remain in place. School-fair design, the family quiz, supervised oil check, running, human software repair/retest and closing invitation remain. No new household or cultural biography was introduced.
- B2-SH-05 concerns dated Adeniran renders and is not applicable to this family. No audit history, screenshot, bake, generated cut/ad/film plan, shared code, Desktop packet or copy book was edited.
- Phase-one source and this resolution file are frozen after validation. Parent handles regenerated views, timing and audiovisual verification. Script validation does not certify application operation, geometry or media release.
- Parent review retained named family participation in first-run beats. The room-beat household attribution rule does not apply to first-run or outro; generic chapter headers are not actor badges.

## Fixed details at each stop

| Stop | Headline | App | Person | Use | Scene description | Active element |
| --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | A package on the porch | Setup / household context | Family | Setup or shared family context | First run; close view of front door | front door; caption navigation |
| 02 `ftue-unbox` | Unbox the Companion Core | Setup / household context | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 03 `ftue-plug-in` | Plug it in | Setup / household context | Family | Setup or shared family context | First run; close view of core | core; caption navigation |
| 04 `ftue-join` | Sally's phone finds the Core | Setup / household context | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 05 `ftue-pick` | Two agents, two apps to start | [Yuvomi](https://hub.ci.computer/store/yuvomi), [LibreOffice](https://hub.ci.computer/store/libreoffice) | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 06 `ftue-hello` | A first greeting from downstairs | [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Sally | an agent with browser automation and tool use, running in a sandboxed app on your Core | First run; medium view of core | core; More expands story text |
| 07 `living-session` | Steve’s game on the TV | [Steam Headless](https://hub.ci.computer/store/steam-headless) | Steve | run Steam on your Core and stream a session to a compatible browser at home | Living room, glass lounge; close view of tv stand | tv stand; More expands story text |
| 08 `living-blocks` | Steve builds the porch in blocks | [Blockbench](https://hub.ci.computer/store/blockbench) | Steve | model low-poly 3D art in your browser | Living room, glass lounge; medium view of l sectional | l sectional; More expands story text |
| 09 `lounge-poster` | A third draft for the fair | [Penpot](https://hub.ci.computer/store/penpot) | Jean | design and prototype in a web-based design tool you host | Living room, glass lounge; medium view of room | room; More expands story text |
| 10 `kids-notes` | Three years of school notes | [Obsidian](https://hub.ci.computer/store/obsidian) | Jean | the Obsidian note app in your browser; notes stay as local Markdown files | Living room, glass lounge; medium view of room | room; More expands story text |
| 11 `kitchen-calendar` | Two studies, one calendar | [Yuvomi](https://hub.ci.computer/store/yuvomi) | Family | a family planner with a shared calendar, tasks, shopping and meals | The kitchen; medium view of fridge | fridge; More expands story text |
| 12 `kitchen-demo` | John's college band plays at lunch | [mStream](https://hub.ci.computer/store/mstream) | Steve | stream your own music from your Core to a browser or an app | The kitchen; medium view of range | range; More expands story text |
| 13 `office-desks` | One proposal at either desk | [LibreOffice](https://hub.ci.computer/store/libreoffice) | Sally | the LibreOffice suite (Writer, Calc and more) in your browser | Sally's front study; medium view of writing desk | writing desk; More expands story text |
| 14 `office-follow` | Three follow-ups after a client call | [Twenty](https://hub.ci.computer/store/twenty) | Sally | keep customers, deals and custom fields in a CRM you host yourself | Sally's front study; close view of vanity desk | vanity desk; More expands story text |
| 15 `office-intake` | Sally’s checklist for new clients | [n8n](https://hub.ci.computer/store/n8n) | Sally | build workflows that run on your Core | Sally's front study; medium view of writing desk | writing desk; More expands story text |
| 16 `office-renewals` | Sally nearly misses a domain renewal | [Wallos](https://hub.ci.computer/store/wallos) | Sally | track subscriptions and upcoming payments, with reminders once notifications are configured | Sally's front study; medium view of bookshelf | bookshelf; More expands story text |
| 17 `kids-photos` | Photos that fit the school portal | [Mazanoke](https://hub.ci.computer/store/mazanoke) | Jean | resize and compress images in the browser; nothing is uploaded | Sally's front study; close view of vanity desk | vanity desk; More expands story text |
| 18 `study-code` | Where John keeps his code | [Code Server](https://hub.ci.computer/store/code-server) | John | write code in VS Code in your browser, with the editor and your files on your Core | John's study; close view of core | core; More expands story text |
| 19 `study-quill` | Why two welcome notes? | [Forgejo](https://hub.ci.computer/store/forgejo) | John | host your own Git repositories, issues and pull requests on your Core | John's study; medium view of core | core; More expands story text |
| 20 `study-board` | Sally tests the fix | [Planka](https://hub.ci.computer/store/planka) | John | a real-time Kanban board for a team or a family project | John's study; medium view of bookshelf | bookshelf; More expands story text |
| 21 `dining-quiz` | Jean writes the family quiz | [Razzia](https://hub.ci.computer/store/razzia) | Jean | run a quiz night for a small group on your own Core | The dining table; close view of glass dining table | glass dining table; More expands story text |
| 22 `front-run` | A run from the front door | [Endurain](https://hub.ci.computer/store/endurain) | Sally | track runs, rides and gear and see your fitness stats on your own server | Out front; medium view of front door | front door; More expands story text |
| 23 `front-camera` | A parcel behind the hydrangea | [Frigate](https://hub.ci.computer/store/frigate) | John | a local video recorder with object detection for your IP cameras | Out front; medium view of shrub | shrub; More expands story text |
| 24 `front-car` | Steve logs the oil check | [LubeLogger](https://hub.ci.computer/store/lubelogger) | Steve | keep a service history, fuel log and reminders for every vehicle | Out front; medium view of driveway | driveway; More expands story text |
| 25 `back-tracker` | Sally checks her day rate | [Grist](https://hub.ci.computer/store/grist) | Sally | a spreadsheet-database with real Python formulas, stored as a SQLite file you can copy | Behind the white fence; medium view of patio | patio; More expands story text |
| 26 `outro-street` | Two studies behind the picket fence | Setup / household context | Family | Setup or shared family context | Your turn; medium view of street | street; caption navigation |

## Current tour script and interaction screenshots

These views show the current copy on desktop and mobile. Before/after pairs document the existing More panel only. The other stops have caption views, not new app operations or prop animations.

### 01 · A package on the porch

`ftue-delivery`

The courier leaves the package on the porch. Jean holds the front door, and John carries it past the living room to the Study.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/01-mobile.jpg>) |

### 02 · Unbox the Companion Core

`ftue-unbox`

The Companion Core is a small computer for the home. Inside the package: the Core, a power cable, a quick-start guide and a recovery USB drive.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/02-mobile.jpg>) |

### 03 · Plug it in

`ftue-plug-in`

John plugs it in, and Steve presses the button. The Core wakes and opens a Wi-Fi network of its own.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/03-mobile.jpg>) |

### 04 · Sally's phone finds the Core

`ftue-join`

Sally joins the network the Core opened from her phone's Wi-Fi settings. Next she chooses the home network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/04-mobile.jpg>) |

### 05 · Two agents, two apps to start

`ftue-pick`

In the Companion Hub store, two agents join the family’s tools. Yuvomi and LibreOffice are the first apps to install.

**Note:** Installing apps uses the internet.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/05-mobile.jpg>) |

### 06 · A first greeting from downstairs

`ftue-hello`

Sally greets her agent. Its reply comes from the Core in the Study downstairs.

**Agent:** Good morning, Sally. What would you like to prepare?

| Detail | Copy |
| --- | --- |
| Before | Sally typed every reminder and every reply herself, between client calls. |
| After | The agent runs in its own sandbox on the Core. Sally lists a task and checks the proposed text before saving. |
| Steps | Pick OpenClaw in the Companion Hub store → List the first task → Review the proposed text before saving |
| Fact | OpenClaw is an agent with its own browser, running in its own sandbox on your Core. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/06-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/06-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/06-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/06-mobile-more.jpg>) |

### 07 · Steve’s game on the TV

`living-session`

With a compatible TV browser, Steve can stream an owned game through Steam Headless. The Core runs the session downstairs.

**Note:** Steam needs a Valve account.

| Detail | Copy |
| --- | --- |
| Before | GeForce Now ran each of Steve's sessions on its own servers and streamed it to the screen he played on. |
| After | Steam Headless can stream a session from the Core to a compatible TV browser. Steve’s account and library remain with Valve. |
| Steps | Sign in with his own Valve account → Start a compatible game on the Core → Play through a compatible TV browser at home |
| Fact | Steam Headless runs Steam on the Core and streams a session to a compatible browser. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/07-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/07-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/07-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/07-mobile-more.jpg>) |

### 08 · Steve builds the porch in blocks

`living-blocks`

Steve's model of the wisteria porch sat in a MagicaVoxel file on one PC. Now he builds it block by block in Blockbench, in a browser tab.

| Detail | Copy |
| --- | --- |
| Before | Steve's models were files in MagicaVoxel, a program installed on one PC. |
| After | Blockbench opens in a browser tab served from the Core, so there is nothing to install on the PC. |
| Steps | Open Blockbench in a browser tab → Block out the porch posts and rails → Add the wisteria last |
| Fact | Blockbench is a browser editor for low-poly models and blocky art. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/08-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/08-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/08-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/08-mobile-more.jpg>) |

### 09 · A third draft for the fair

`lounge-poster`

In the glass lounge, Jean opens her school fair poster in Penpot. She saves the third draft on the family Core.

| Detail | Copy |
| --- | --- |
| Before | Jean's first posters were Figma files. |
| After | Penpot is a design tool the family hosts. Jean opens it in a browser, and her design files live on the Core. |
| Steps | Open Penpot in a browser tab → Draw the poster → Keep the design file on the Core |
| Fact | Penpot is a web-based design tool you host, for designing and prototyping. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/09-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/09-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/09-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/09-mobile-more.jpg>) |

### 10 · Three years of school notes

`kids-notes`

Jean’s school notes used to live in Notion. She opens them in Obsidian. Three years in one folder on the Core.

| Detail | Copy |
| --- | --- |
| Before | Three years of Jean's school notes lived as pages inside Notion. |
| After | Jean opens her exported notes in a browser session on the Core. The Markdown files remain readable in other text editors. |
| Steps | Export selected notes as Markdown → Check the files and attachments → Open the vault in Obsidian |
| Fact | The packaged Obsidian app opens in a browser session. Notes stay as Markdown files on the Core. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/10-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/10-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/10-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/10-mobile-more.jpg>) |

### 11 · Two studies, one calendar

`kitchen-calendar`

Yuvomi puts both studies' calls on one calendar, so the whole house can see when to keep quiet. Dinner plans go in the same planner.

| Detail | Copy |
| --- | --- |
| Before | Each person kept a calendar of their own, and the house learned of a call when a door closed. |
| After | Yuvomi keeps one calendar, the task list and the meal plan in a database on the Core, for the whole household. |
| Steps | Add the week's calls to the calendar → Add the week's dinners to the same planner → Read the day at the kitchen counter |
| Fact | Yuvomi is a family planner with a shared calendar, tasks, shopping and meals in one app. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/11-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/11-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/11-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/11-mobile-more.jpg>) |

### 12 · John's college band plays at lunch

`kitchen-demo`

Steve finds his dad’s old demo disc. He streams a ripped copy through mStream in the kitchen. John hears it from the study.

| Detail | Copy |
| --- | --- |
| Before | John's college demo was never on Apple Music, so it sat on a disc in a drawer. |
| After | From the Core, mStream plays the ripped demo in the kitchen, beside the music the family already keeps. |
| Steps | Rip the demo disc to a file → Add the file to the music folder → Play it in the kitchen |
| Fact | mStream streams your own music from your Core to a browser or an app. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/12-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/12-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/12-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/12-mobile-more.jpg>) |

### 13 · One proposal at either desk

`office-desks`

Sally used to email herself the latest proposal. Now she opens the same file on the Core in LibreOffice from either desk.

| Detail | Copy |
| --- | --- |
| Before | In Microsoft Office, Sally's proposal was a file on one machine, mailed to herself to finish on the other. |
| After | Sally opens the proposal in a browser session at either desk. One file stays on the Core, ready for her next edit. |
| Steps | Draft the proposal in Writer → Set the fees in Calc → Open the same file at the other desk |
| Fact | LibreOffice is an office suite with Writer, Calc and more, running in your browser. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/13-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/13-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/13-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/13-mobile-more.jpg>) |

### 14 · Three follow-ups after a client call

`office-follow`

The agent prepares three follow-ups from Sally’s notes. Sally checks each before saving it in Twenty with the client record.

**Agent:** Three follow-ups are ready to review before you save them.

| Detail | Copy |
| --- | --- |
| Before | After each call, Sally typed the follow-ups into a Salesforce record by hand. |
| After | Her agent prepares follow-up text from Sally’s notes. She checks each entry before saving it in Twenty on the Core. |
| Steps | List the follow-ups after the call → Ask the agent to prepare the wording → Check each entry before saving in Twenty |
| Fact | Twenty keeps customers, deals and custom fields in a CRM you host yourself. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/14-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/14-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/14-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/14-mobile-more.jpg>) |

### 15 · Sally’s checklist for new clients

`office-intake`

Sally starts her new-client checklist in n8n on the Core. She checks each result before moving on.

**Note:** Connected services may send data outside the Core.

| Detail | Copy |
| --- | --- |
| Before | Sally ran the new-client checklist by hand, and the steps she had automated ran through Zapier. |
| After | Sally builds and tests her checklist in n8n, then starts it for each new client. She checks every result. |
| Steps | Build and test the checklist workflow → Start it when a new client joins → Check each result before continuing |
| Fact | n8n lets you build workflows that run on your Core. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/15-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/15-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/15-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/15-mobile-more.jpg>) |

### 16 · Sally nearly misses a domain renewal

`office-renewals`

A domain renewal nearly slips past Sally. She lists the practice’s paid tools in Wallos and checks the upcoming dates.

**Note:** Wallos fetches service logos from outside.

| Detail | Copy |
| --- | --- |
| Before | Sally's renewals were tracked in Rocket Money, one more service on the list. |
| After | Wallos keeps Sally’s renewal dates on the Core. She checks upcoming payments and can set reminders once notifications are configured. |
| Steps | List the tools the practice still pays for → Add renewal dates and check upcoming payments → Set reminders after configuring notifications |
| Fact | Wallos tracks subscriptions and upcoming payments, with reminders available once notifications are configured. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/16-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/16-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/16-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/16-mobile-more.jpg>) |

### 17 · Photos that fit the school portal

`kids-photos`

The school portal rejects Jean's art photos because they're too large. She shrinks them in her browser with Mazanoke before submitting them.

| Detail | Copy |
| --- | --- |
| Before | A photo the portal refused went to an online compressor, which meant uploading it to another website. |
| After | Mazanoke processes photos in Jean’s browser without uploading them for compression. She sends the smaller copies to the school portal herself. |
| Steps | Drop the photos into Mazanoke → Pick the smaller size → Send the small copies to the school portal |
| Fact | Mazanoke resizes and compresses images in the browser without uploading them for processing. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/17-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/17-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/17-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/17-mobile-more.jpg>) |

### 18 · Where John keeps his code

`study-code`

John lost a project when his laptop died. Now he uses Code Server to open VS Code in a browser, with his files on the Core.

**Note:** Installing extensions uses the internet.

| Detail | Copy |
| --- | --- |
| Before | John wrote code in VS Code on one laptop, with the project folder on that laptop and nowhere else. |
| After | Code Server opens the editor in a browser tab. The editor and the project files sit on the Core, so the laptop holds neither. |
| Steps | Open the editor in the laptop's browser → Open the project folder from the Core → Write code as usual |
| Fact | Code Server lets you write code in VS Code in your browser, with the editor and your files on your Core. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/18-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/18-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/18-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/18-mobile-more.jpg>) |

### 19 · Why two welcome notes?

`study-quill`

John’s agent prepares three issues from his test notes. John corrects the second title before saving them in Forgejo. The duplicate welcome note needs fixing.

**Agent:** Three issues are ready. Please check the wording before you save them.

| Detail | Copy |
| --- | --- |
| Before | After each test of Sally’s form, John typed the faults into GitHub one by one. |
| After | The agent prepares issue text from John’s test notes. John corrects the second title to identify the duplicate message, then saves the issues in Forgejo. |
| Steps | Send a test enquiry to the practice → Ask the agent to prepare issue text → Check each issue before saving in Forgejo |
| Fact | Forgejo hosts your own Git repositories, issues and pull requests on your Core. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/19-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/19-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/19-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/19-mobile-more.jpg>) |

### 20 · Sally tests the fix

`study-board`

John fixes the duplicate welcome note and moves its card to Sally’s column in Planka. She tries the enquiry form again. Just one note this time.

| Detail | Copy |
| --- | --- |
| Before | Only John checked the Trello board, so Sally had to ask which fixes were ready to try. |
| After | Their Planka board on the Core has a column for fixes Sally can test. She moves each card to done once the form works. |
| Steps | Make a card for the duplicate note → Move the fix to Sally’s column → Send another enquiry before marking it done |
| Fact | Planka is a real-time Kanban board for a team or a family project. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/20-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/20-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/20-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/20-mobile-more.jpg>) |

### 21 · Jean writes the family quiz

`dining-quiz`

Jean writes the family quiz herself, one question per fact she keeps missing. Razzia hosts it on the Core, and everyone plays at the dining table.

| Detail | Copy |
| --- | --- |
| Before | A family quiz meant waiting for someone else to write one. |
| After | Jean writes one question per fact she keeps missing, and Razzia runs the quiz for the family from the Core. |
| Steps | Type the questions for the topic → Start the quiz at the dining table → Check the answers together |
| Fact | Razzia runs a quiz night for a small group on your own Core. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/21-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/21-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/21-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/21-mobile-more.jpg>) |

### 22 · A run from the front door

`front-run`

Sally's routes start at home. She saves her runs in Endurain on the Core and chooses whether to sync them elsewhere.

| Detail | Copy |
| --- | --- |
| Before | Sally's runs went to Strava, route and all, from the front door onwards. |
| After | A GPX file uploads locally, and Endurain keeps the runs on the Core. Syncing with outside services is optional. |
| Steps | Finish the run at the front door → Upload the GPX file to Endurain → Leave syncing off |
| Fact | Endurain tracks runs, rides and gear and shows your fitness stats on your own server. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/22-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/22-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/22-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/22-mobile-more.jpg>) |

### 23 · A parcel behind the hydrangea

`front-camera`

John checks Frigate footage from the family’s separately configured porch camera. A neighbour’s parcel is behind the hydrangea. He walks it over.

**Note:** Cameras are not part of the Core.

| Detail | Copy |
| --- | --- |
| Before | A missing parcel meant opening the Ring app and hunting for the clip. |
| After | Frigate stores footage from the separately configured porch camera on the Core. John opens the clip and checks where the parcel was left. |
| Steps | Open the clip from the porch camera → Spot the parcel by the picket fence → Walk it across the lane |
| Fact | Frigate records compatible IP camera footage locally and can detect objects. Cameras need separate setup. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/23-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/23-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/23-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/23-mobile-more.jpg>) |

### 24 · Steve logs the oil check

`front-car`

Steve checks the car's oil on the gravel drive, with John beside him, and logs it. LubeLogger keeps every service, fuel stop and reminder where John can read them too.

| Detail | Copy |
| --- | --- |
| Before | The car's service dates and fuel stops lived in Drivvo, on one phone. |
| After | LubeLogger keeps the car's service history, fuel log and reminders on the Core, where John and Steve both read them. |
| Steps | Check the oil with John → Add the check to the car's history → Read the next reminder |
| Fact | LubeLogger keeps a service history, fuel log and reminders for every vehicle. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/24-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/24-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/24-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/24-mobile-more.jpg>) |

### 25 · Sally checks her day rate

`back-tracker`

On the patio, Sally checks the quarter’s figures in Grist. She can download the whole tracker, including her Python day-rate formula.

| Detail | Copy |
| --- | --- |
| Before | Sally kept the tracker as a base in Airtable. |
| After | Her Grist tracker uses Python formulas and stays on the Core. She downloads the document when the quarter closes. |
| Steps | Rebuild the tracker's tables in Grist → Write the day-rate formula in Python → Download the Grist document when the quarter closes |
| Fact | Grist is a spreadsheet-database with real Python formulas, stored as a SQLite file you can copy. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/25-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/25-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/25-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/25-mobile-more.jpg>) |

### 26 · Two studies behind the picket fence

`outro-street`

Client records, code and family music share the same Companion Core downstairs. Both studies keep work close to home.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/26-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/26-mobile.jpg>) |

### Closing

Keep your client records, code and family music on a Companion Core at home. Explore it for your own household.

[See Companion Core](https://ci.computer/core)

## Ten current scene-video scripts

These scripts derive from the tour. Caption notes and per-part app labels are now included in the review export, matching the video renderer. Existing recordings and MP4s are not new renders of this copy.

### Video 01 · Steve’s game on the TV

`brennan-hollin-scene-01-living-session` · 15.00 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-session | With a compatible TV browser, Steve can stream an owned game through Steam Headless. The Core runs the session downstairs. | Steam Headless, alternative to GeForce Now | Steam needs a Valve account. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 02 · Three years of school notes

`brennan-hollin-scene-02-kids-notes` · 15.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kids-notes | Jean’s school notes used to live in Notion. She opens them in Obsidian. Three years in one folder on the Core. | Obsidian, alternative to Notion | — |

**CTA:** Download Companion · ci.computer/download

### Video 03 · Three follow-ups after a client call

`brennan-hollin-scene-03-office-follow` · 15.00 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| office-follow | The agent prepares three follow-ups from Sally’s notes. Sally checks each before saving it in Twenty with the client record. | Twenty, alternative to Salesforce | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 04 · Where John keeps his code

`brennan-hollin-scene-04-study-code` · 17.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| study-code | John lost a project when his laptop died. Now he uses Code Server to open VS Code in a browser, with his files on the Core. | Code Server, alternative to VS Code | Installing extensions uses the internet. |

**CTA:** Download Companion · ci.computer/download

### Video 05 · Steve builds the porch in blocks

`brennan-hollin-scene-05-living-blocks` · 17.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-blocks | Steve's model of the wisteria porch sat in a MagicaVoxel file on one PC. Now he builds it block by block in Blockbench, in a browser tab. | Blockbench, alternative to MagicaVoxel | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 06 · A third draft for the fair

`brennan-hollin-scene-06-lounge-poster` · 15.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| lounge-poster | In the glass lounge, Jean opens her school fair poster in Penpot. She saves the third draft on the family Core. | Penpot, alternative to Figma | — |

**CTA:** Download Companion · ci.computer/download

### Video 07 · John's college band plays at lunch

`brennan-hollin-scene-07-kitchen-demo` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-demo | Steve finds his dad’s old demo disc. He streams a ripped copy through mStream in the kitchen. John hears it from the study. | mStream, alternative to Apple Music | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 08 · One proposal at either desk

`brennan-hollin-scene-08-office-desks` · 15.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| office-desks | Sally used to email herself the latest proposal. Now she opens the same file on the Core in LibreOffice from either desk. | LibreOffice, alternative to Microsoft Office | — |

**CTA:** Download Companion · ci.computer/download

### Video 09 · Sally’s checklist for new clients

`brennan-hollin-scene-09-office-intake` · 23.20 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| office-intake | Sally starts her new-client checklist in n8n on the Core. She checks each result before moving on. | n8n, alternative to Zapier | Connected services may send data outside the Core. |
| office-renewals | A domain renewal nearly slips past Sally. She lists the practice’s paid tools in Wallos and checks the upcoming dates. | Wallos, alternative to Rocket Money | Wallos fetches service logos from outside. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 10 · Sally nearly misses a domain renewal

`brennan-hollin-scene-10-office-renewals` · 15.00 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| office-renewals | A domain renewal nearly slips past Sally. She lists the practice’s paid tools in Wallos and checks the upcoming dates. | Wallos, alternative to Rocket Money | Wallos fetches service logos from outside. |

**CTA:** Download Companion · ci.computer/download

## Current character-ad scripts

### Sally · brennan-hollin-sally

**Hook:** Three follow-ups after a client call

The agent prepares three follow-ups from Sally’s notes. Sally checks each before saving it in Twenty with the client record.

### John · brennan-hollin-john

**Hook:** Where John keeps his code

John lost a project when his laptop died. Now he uses Code Server to open VS Code in a browser, with his files on the Core.

**On-card notes:** Installing extensions uses the internet.

### Steve · brennan-hollin-steve

**Hook:** Steve’s game on the TV

With a compatible TV browser, Steve can stream an owned game through Steam Headless. The Core runs the session downstairs.

**On-card notes:** Steam needs a Valve account.

### Jean · brennan-hollin-jean

**Hook:** Three years of school notes

Jean’s school notes used to live in Notion. She opens them in Obsidian. Three years in one folder on the Core.

## Short-film narration and captions

| Selected stop | Narration / caption | Note |
| --- | --- | --- |
| ftue-plug-in | John plugs it in, and Steve presses the button. The Core wakes and opens a Wi-Fi network of its own. | — |
| ftue-join | Sally joins the network the Core opened from her phone's Wi-Fi settings. Next she chooses the home network. | — |
| ftue-hello | Sally greets her agent. Its reply comes from the Core in the Study downstairs. | — |
| living-session | With a compatible TV browser, Steve can stream an owned game through Steam Headless. The Core runs the session downstairs. | Steam needs a Valve account. |
| kids-notes | Jean’s school notes used to live in Notion. She opens them in Obsidian. Three years in one folder on the Core. | — |
| office-follow | The agent prepares three follow-ups from Sally’s notes. Sally checks each before saving it in Twenty with the client record. | — |
| study-code | John lost a project when his laptop died. Now he uses Code Server to open VS Code in a browser, with his files on the Core. | Installing extensions uses the internet. |
| outro-street | Client records, code and family music share the same Companion Core downstairs. Both studies keep work close to home. | — |

The earlier critical audit is retained in the repository and the previous Desktop packet is archived. Current app-operation, hardware, licence and integration verification must follow the scoped claims above; these screenshots establish the local tour UI.
