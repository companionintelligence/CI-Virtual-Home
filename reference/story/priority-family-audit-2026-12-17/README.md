> Historical audit. The recommended copy pass is now implemented: [updated review and resolutions](/home/liam/devel/ci/CI-Virtual-Home/reference/story/priority-family-copy-update-2026-12-17/README.md). Existing media remain pending re-render.

# Priority family script audit · 17 December 2026

**The families generally have credible reasons to use the apps, but the scripts are not yet one consistent marketing set.** The next update should align character motivation, the app’s specific job, the visible element and the video/tour handoff. This report contains recommendations; it does not rewrite the scenes.

127 tour stops, 50 UnCloud series scripts (on-screen copy, narration and posts), 50 derived scene cuts, 14 character ads and 5 short-film plans were reviewed for the five priority families only. The derived cuts reuse tour beats; they are not 69 additional independent stories.

Current production scripts still place Chaudhry at Lake Cabin and Halvorsen at Aurora. The approved review-only casting puts Chaudhry in Aurora and Halvorsen in Lake Cabin. Both states are shown below; the existing references must not be mistaken for completed relocation.

[All stop rows · CSV](all-stops.csv) · [All 50 video rows · CSV](videos.csv) · [Derived scripts](derived-cuts.md) · [Evidence snapshot](coverage.json)

## Family table

| Family | Current source home → approved review home | Tour stops: Keep / Revise / Verify | Series scripts: Keep / Revise / Verify | Best next story focus | Detailed table |
| --- | --- | --- | --- | --- | --- |
| Chaudhry | Lake Cabin → Aurora | 15 / 6 / 2 | 6 / 3 / 1 | Make room for family time | [chaudhry.md](chaudhry.md) |
| Halvorsen | Aurora → Lake Cabin | 15 / 6 / 1 | 1 / 8 / 1 | Finish the event, then switch off | [halvorsen.md](halvorsen.md) |
| Iyer | Villa Mesa Mariposa → Villa Mesa Mariposa | 19 / 6 / 0 | 3 / 7 / 0 | A house with music and words | [iyer.md](iyer.md) |
| Valdivia | Warehouse Loft → Warehouse Loft | 21 / 7 / 2 | 5 / 5 / 0 | Get one edition out into the world | [valdivia.md](valdivia.md) |
| Brennan | Winthrop → Winthrop | 17 / 8 / 2 | 1 / 9 / 0 | Jean prepares for a performance | [brennan.md](brennan.md) |

Keep means a sound written premise, not a new certification of the hardware or visuals. Revise means a specific copy issue. Verify means a version, configuration or scene proof is still needed. A recurring shared issue may affect several rows; do not add row counts to finding counts.

## Shared findings

P1 covers a publication or planned-casting blocker, a direct contradiction or an explicit editorial requirement. P2 covers clarity, role, continuity and configuration questions. P3 is polish. Findings marked for verification do not assert a tested failure.

| ID / priority | Scope | Finding | Recommendation |
| --- | --- | --- | --- |
| SH-01 / P1 | Chaudhry/Aurora and Halvorsen/Lake Cabin rewrite assignments | The approved desktop review packet swaps the families, but current source, gallery, video IDs and screenshots retain Chaudhry at Lake Cabin and Halvorsen at Aurora. The packet explicitly says this is a future rewrite, not a live migration. | Keep current and planned homes as separate columns. For the next copy update, map every retained stop to an existing prop in its assigned home before changing place-specific wording. A missing nursery, second study or pool cannot be fixed by writing as if it exists. |
| SH-02 / P1 | Four priority family sources; derived scene cuts and character ads | Generic display labels have been introduced, and Winthrop’s current narration is generic, but 14 authored stops in the other four families still use personal agent names. Six scene cuts and two character ads inherit those names. Source metadata also retains identity/personality fields. No personal name for the Core itself was found in the reviewed family prose. | Complete the copy-only pass across captions, profiles, dialogue labels and setup steps: the agent, a local model, the Core, or the actual app name. Describe a function and human review, not a digital personality. Preserve existing people’s identities and roles. |
| SH-03 / P2 | 50 UnCloud scripts and scene links | 18 video scripts use an app absent from the corresponding full tour; 29 of 50 land at a prop whose underlying tour beat uses another app. This is an intentional overlay mechanism: the social-entry card is replaced by the requested episode. It is not evidence of a broken route. Continuing the tour still changes the app/activity without narrative handoff. | Treat added episodes as distinct optional examples. Use the same person, need and visible object in the video, episode overlay and nearby tour. Explicitly connect alternatives that overlap, or select the existing tour use case in the next copy pass. |
| SH-04 / P2 | Interaction promises in all 50 scripts | Five featured demos have dedicated interaction code. The other 45 social episodes advance a scripted three-step text card; their buttons do not operate a live app or modify the scene prop. A sensible prop is not proof that the narrated physical action is animated. | Use copy that describes an example result for the text cards. Reserve promises such as change the lights, trim the sound or search these receipts for the existing dedicated demonstrations. This copy pass should not invent new 3D actions. |
| SH-05 / P1 | Generated portal, editorial book and desktop packet | The five source files pass validation, but copy:check fails at brennan/ftue-hello because the built portal contains older copy. Four Winthrop captions differ between source and built tour. The desktop piano rewrite also predates Jean’s teaching and generic-agent changes. Older screenshots and rendered media cannot be used to claim the latest script was reviewed on screen. | Use the authored JSON as the reference for this audit. After the next copy is accepted, refresh the generated portal, book, captions and affected media together, then recapture the approved stops. Keep older material clearly dated as reference. |
| SH-06 / P3 | Family structure, app comparisons and UnCloud ending | Many scenes have a credible action but read as a sequence of product demonstrations with little shared purpose. A list of cloud brands or a $0 app price alone does not explain why this specific family cares. | Give each family one light recurring event. Keep the comparison tied to the actual job: paperwork search, calendar sync, photo backup, audio editing. Close with the benefit, then the app listing and ci.computer offer. Keep app price distinct from hardware/hosting costs and do not invent savings figures. |

Evidence for shared findings:

- **SH-01**: [README.md:5](</home/liam/Desktop/Featured family script review/README.md:5>), [chaudhry.md:7](</home/liam/Desktop/Featured family script review/chaudhry.md:7>), [halvorsen.md:7](</home/liam/Desktop/Featured family script review/halvorsen.md:7>), [assets/showcase.ts:5](</home/liam/devel/ci/CI-Virtual-Home/assets/showcase.ts:5>).
- **SH-02**: [content/families/chaudhry.json:253](</home/liam/devel/ci/CI-Virtual-Home/content/families/chaudhry.json:253>), [content/families/halvorsen.json:216](</home/liam/devel/ci/CI-Virtual-Home/content/families/halvorsen.json:216>), [content/families/iyer.json:275](</home/liam/devel/ci/CI-Virtual-Home/content/families/iyer.json:275>), [content/families/valdivia.json:316](</home/liam/devel/ci/CI-Virtual-Home/content/families/valdivia.json:316>), [copy/README.md:13](</home/liam/devel/ci/CI-Virtual-Home/copy/README.md:13>).
- **SH-03**: [scripts/scene-links.mts:15](</home/liam/devel/ci/CI-Virtual-Home/scripts/scene-links.mts:15>), [scripts/scene-links.mts:49](</home/liam/devel/ci/CI-Virtual-Home/scripts/scene-links.mts:49>), [assets/story/director.ts:693](</home/liam/devel/ci/CI-Virtual-Home/assets/story/director.ts:693>), [assets/story/episode.ts:113](</home/liam/devel/ci/CI-Virtual-Home/assets/story/episode.ts:113>).
- **SH-04**: [assets/story/demos.ts:17](</home/liam/devel/ci/CI-Virtual-Home/assets/story/demos.ts:17>), [assets/story/episode.ts:113](</home/liam/devel/ci/CI-Virtual-Home/assets/story/episode.ts:113>), [assets/story/episode.ts:150](</home/liam/devel/ci/CI-Virtual-Home/assets/story/episode.ts:150>), [assets/story/app-stories.ts:93](</home/liam/devel/ci/CI-Virtual-Home/assets/story/app-stories.ts:93>).
- **SH-05**: [content/families/brennan.json:338](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan.json:338>), [copy/houses/seraphine.md:118](</home/liam/devel/ci/CI-Virtual-Home/copy/houses/seraphine.md:118>), [winthrop-piano-rewrite.md:3](</home/liam/Desktop/Featured family script review/winthrop-piano-rewrite.md:3>), [scripts/copy-book.py:210](</home/liam/devel/ci/CI-Virtual-Home/scripts/copy-book.py:210>).
- **SH-06**: [scripts/film/uncloud-posts.mts:15](</home/liam/devel/ci/CI-Virtual-Home/scripts/film/uncloud-posts.mts:15>), [scripts/film/uncloud-posts.mts:24](</home/liam/devel/ci/CI-Virtual-Home/scripts/film/uncloud-posts.mts:24>), [assets/story/uncloud.ts:22](</home/liam/devel/ci/CI-Virtual-Home/assets/story/uncloud.ts:22>), [content/story/hub-listings.json:1](</home/liam/devel/ci/CI-Virtual-Home/content/story/hub-listings.json:1>).

## Suggested next update

| Order | Change | Acceptance condition |
| --- | --- | --- |
| 1 | Apply generic agent/device language to all five families and their derived copy. | No personal digital names, personality adjectives or instructions to name an agent in active marketing copy. Human names and real app/product names remain appropriate. |
| 2 | Use the existing action and element to tighten each family’s story. | One named person has a reason to act; the app performs a documented task; the visible element supports the need; the payoff answers the opening question. |
| 3 | Align tour, episode, narration, post and app listing for each video. | The viewer encounters the same person, object, key fact and result. Optional app examples are identified as separate vignettes; links use the app’s listing. |
| 4 | Prepare copy for the two planned home moves against actual target props. | No nursery, second study, lake or pool is described in a target scene that lacks it. Keep unsupported stops pending rather than inventing scenery in copy. |
| 5 | Refresh generated review copies and affected media after copy approval. | copy:check passes; current screenshots and captions match the approved text; no old exports are presented as current verification. |

## What to keep

- **Chaudhry**: Noor remains the backend developer in the authored source; merging code, discussing a query and diagramming a service fit her work. Imran plans meals, reviews the grocery basket, records the refund, plays music and cares for the family photographs. His n8n collaboration with Noor does not conflict with being a stay-at-home parent.
- **Halvorsen**: The venue visit, competing Saturday requests, printed venue packet and two same-name cousins make Ingrid’s consultancy concrete. Mats has his own client code, a failing test, tracked hours and reviewed invoices; he is more than the household’s technical helper.
- **Iyer**: Meenakshi checks every translated line and sends replies herself; the software supports her professional judgement. Ravi's door-sound delivery and retake planning establish sound-design work without needing a new musician identity.
- **Valdivia**: The partners have distinct, credible occupations and equal agency. Ximena makes and photographs the work; Zaid advises clients, writes and plans campaigns. The open studios poster, Hoist Yard drawing, supplier paper sizes and daylight photographs give the household specific work without relying on cultural stereotypes.
- **Brennan**: Human review is explicit in client drafts, code suggestions and pump rules. Piano, TV, desks, bistro table and patio give usable physical contexts.

## Verification and limits

The targeted story validator passes for all five families: 0 errors, 0 review findings and 0 warnings. This validates the schema and configured copy rules; it does not judge whether the story feels natural. The separate editorial copy check fails because generated Winthrop portal text is stale at ftue-hello. No production story, scene, app behavior, camera, deployment or video file was changed for this audit.

App use was compared with repository catalog evidence and linked official documentation. Current upstream features do not prove the exact installed Hub package has been configured or tested. Privacy claims require the actual local model, storage and compatible integrations described; self-hosting alone does not prove that every external service is avoided. Exact savings or hardware performance have not been invented.

Scene fit was assessed from authored anchors, resolved bake targets, dedicated demo code and existing capture references. One saved Winthrop piano payoff screenshot was inspected; it confirms the older sample-invoice view, not the newly edited caption. This was not a fresh desktop/mobile geometry pass or a frame-by-frame audit of rendered videos. Older film captions and desktop packet copy remain reference material.

All 50 generated scene mappings were inspected statically. 29 use a different app than the underlying tour beat, and 18 add an app absent from that family’s tour. The social episode card intentionally replaces the underlying caption. These numbers do not mean 29 broken redirects; no fresh Cloudflare/network redirect test was performed.

Family reviews contain the app references supporting each judgement. The [source snapshot](coverage.json) records file hashes, source/built caption differences and the exact route mapping reviewed.

## Primary app references

| Official source | Use checked |
| --- | --- |
| [Companion Core headless Wi-Fi setup](https://docs.ci.computer/docs/companion-core/headless-wifi-setup) | A Core without a working network broadcasts a setup hotspot; credentials are entered through a portal and the phone later rejoins its usual network. The page also confirms a recovery USB ships with Core. |
| [CI-OpenClaw upstream package](https://github.com/companionintelligence/CI-OpenClaw) | The packaged agent has a headless browser, sandbox and optional Companion Memory connection. This supports attributing website interaction to the agent, not to a grocery-list app. |
| [OpenClaw browser agent tools](https://docs.openclaw.ai/tools/browser/agent-tools) | Browser navigation, snapshots and UI actions are supported; this does not establish a tested workflow for a particular grocer. |
| [KitchenOwl official site](https://kitchenowl.org/) | Shared shopping lists, recipes, meal plans and expenses support the household tasks. The reviewed story separately assigns the grocer's website work to OpenClaw. |
| [n8n Read/Write Files from Disk](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.readwritefile) | File workflows are possible, but container paths, mounted directories and file-access restrictions determine which files a self-hosted workflow can read or write. |
| [Foldergram v1.2.2 upstream README](https://raw.githubusercontent.com/foldergram/foldergram/v1.2.2/README.md) | Matches the local catalogue version: media folders under a configured gallery root are indexed, and library scanning is part of the workflow. It does not prove the Core packages share a photo directory. |
| [Frigate tracked objects](https://docs.frigate.video/configuration/objects/) | Bird is an available label; person is the default tracked object. Bird tracking needs configuration. |
| [Frigate bird classification](https://docs.frigate.video/configuration/bird_classification/) | Species classification is a separate, optional enrichment, disabled by default. Human identification of the swans need not imply this feature is configured. |
| [Frigate recording](https://docs.frigate.video/configuration/record/) | Camera-stream recording and retention are configurable. Exported clips are separate from normal recording retention. |
| [Gitea overview](https://docs.gitea.com/) | Self-hosted Git hosting and code review fit Noor's development work and a separately versioned map file. |
| [Gitea pull requests](https://docs.gitea.com/usage/issues-prs/pull-request/) | Reviewing and merging changes are ordinary Gitea operations. |
| [Gitea labels](https://docs.gitea.com/usage/issues-prs/labels/) | Issue and pull-request labels are real functionality; the story's browser operator is the agent. |
| [Open WebUI provider connections](https://docs.openwebui.com/getting-started/quick-start/connect-a-provider/) | Open WebUI sends prompts to the selected local or cloud provider. A local inference claim needs a local connection, as explicitly described in this family and supported by the local Hub catalogue snapshot. |
| [Excalidraw upstream](https://github.com/excalidraw/excalidraw) | Diagram drawing and image export support the sketch; manually attaching an exported sketch does not require an invented Gitea integration. |
| [PairDrop upstream](https://github.com/schlagmichdoch/PairDrop) | Browser-based file transfer between devices on the same local network supports Imran's clip transfer. |
| [Jellyfin libraries](https://jellyfin.org/docs/general/server/libraries/) | Server folders supply media libraries, supporting playback of the family's own video files. |
| [Memos upstream](https://github.com/usememos/memos) | Self-hosted Markdown notes and a personal timeline support retrieving the remembered coffee name. |
| [Jotty upstream](https://github.com/fccview/jotty) | The upstream README explicitly includes Kanban boards and task reordering. The Monday-soup board is not an unsupported feature claim. |
| [Navidrome overview](https://www.navidrome.org/docs/overview/) | Streaming an existing personal audio collection and playlists supports the lunch music and family lullaby. |
| [Firefly III upstream](https://github.com/firefly-iii/firefly-iii) | Personal bookkeeping, transactions and expense reporting support Imran manually recording the corrected grocery cost. |
| [Immich mobile backup](https://docs.immich.app/features/mobile-backup/) | Selected mobile albums can upload photos and videos to a configured server. This supports the additional backup example, without proving an Immich-to-Foldergram pipeline. |
| [Grocy official site](https://grocy.info/) | Purchase tracking, stock records and shopping lists support checking the recorded bag count; inventory requires recorded inputs. |
| [Tandoor official documentation](https://docs.tandoor.dev/) | Recipe scaling is explicitly supported, so tripling two eggs to six is a valid feature example. |
| [Syncthing getting started](https://docs.syncthing.net/intro/getting-started) | Configured devices can share a selected folder and synchronise its files; this supports existing digital sketches, not an unexplained conversion from paper. |
| [AdventureLog official site](https://adventurelog.app/) | Self-hosted locations, photos, notes and dated visits support remembering a previously logged cove. |
| [King Arthur Baking buttermilk substitution tests](https://www.kingarthurbaking.com/blog/2019/01/28/how-to-substitute-for-buttermilk) | Yoghurt mixtures can work in pancakes; type and consistency matter. The story's suggestion is plausible, but it is not a complete substitution recipe. |
| [Home Assistant: scenes](https://www.home-assistant.io/docs/scene/) | Scenes apply device states without ordered steps and have no off state. Restoring earlier states requires another scene or saved state. |
| [Home Assistant: actions](https://www.home-assistant.io/docs/automation/action/) | Automations and scripts can execute actions in sequence. |
| [Home Assistant: local media](https://www.home-assistant.io/integrations/media_source/) | A script or automation can request playback of a local file on a supported player. Player compatibility still matters. |
| [Home Assistant: switches](https://www.home-assistant.io/integrations/switch/) | Switch actions are supplied through device integrations; a generic Wi-Fi description does not establish a supported local plug. |
| [OpenClaw: browser control](https://docs.openclaw.ai/tools/browser) | The agent can use a separate browser profile to read pages, click and type. This supports the general browser-editing premise, not a verified Twenty or Kimai session. |
| [Twenty: product](https://twenty.com/product) | CRM records, custom fields, opportunities, tasks and attachments support the booking-date and headcount example. |
| [Vikunja: dates and reminders](https://vikunja.io/help/dates-and-reminders/) | Tasks can have dated reminders and repeating schedules. |
| [Stirling-PDF: upstream](https://github.com/Stirling-Tools/Stirling-PDF) | Self-hosting and PDF merging support the venue-packet task. |
| [Baserow: tables](https://baserow.io/user-docs/intro-to-tables) | Rows and typed fields support a guest table with names and table numbers. This does not establish a link to Twenty or Forgejo. |
| [Baikal: upstream introduction](https://sabre.io/baikal/) | A self-hosted CalDAV/CardDAV server works with compatible calendar clients, including phone clients. |
| [Spliit: upstream](https://github.com/spliit-app/spliit) | Groups, expenses, balances and reimbursement records support splitting a shared bill; this is not a money-transfer service. |
| [Forgejo: issue tracking](https://forgejo.org/docs/v17.0/user/getting-started/issue-tracking-basics/) | Issues can record requests and proposed enhancements. Recording a seating-plan request is plausible. |
| [Forgejo: pull requests](https://forgejo.org/docs/latest/user/collaboration/pull-requests-and-git-flow/) | Branch changes can be reviewed and merged. That alone does not verify deployment of the family’s sign-up form. |
| [JupyterLab: notebooks](https://jupyterlab.readthedocs.io/en/stable/user/notebook.html) | Notebooks execute code and show its output. Rerunning a failing code example is plausible; no automatic Open WebUI connection is established. |
| [Kimai: timesheets](https://www.kimai.org/documentation/timesheet.html) | Timers and manually created or edited time entries support both Mats’s regular tracking and his forgotten-timer exception. |
| [Invoice Ninja: documentation](https://invoiceninja.github.io/) | Self-hosted invoicing and time tracking support preparing bills. No Kimai-to-Invoice-Ninja automation is assumed. |
| [Donetick: upstream](https://donetick.com/) | Recurring chores, completion and rotating assignments support alternating a weekly household job. |
| [Mealie: features](https://mealie.io/documentation/getting-started/features/) | Recipe serving sizes and ingredient quantities can be scaled. The four-to-eight-serving arithmetic is sound. |
| [Solidtime: timesheets](https://docs.solidtime.io/user-guide/timesheet) | Users enter and review time by project or task; four hours plus two hours is a valid six-hour example. |
| [Solidtime: upstream](https://github.com/solidtime-io/solidtime) | Self-hosting is supported; it does not establish Ingrid’s use or a connection to Mats’s Kimai log. |
| [Radicale: documentation](https://radicale.org/v3.html) | Self-hosted calendars sync through CalDAV clients. This is a server-and-client arrangement, not a weather-aware rescheduler. |
| [n8n: self-hosting](https://docs.n8n.io/deploy/host-n8n.md) | Workflows can run on infrastructure the user hosts. |
| [n8n: Webhook node](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook) | A configured webhook can receive an event and start a workflow. |
| [n8n: Baserow node](https://docs.n8n.io/integrations/builtin/app-nodes/n8n-nodes-base.baserow) | Configured, authenticated row operations are possible. This does not prove the film’s unnamed guest list is Baserow. |
| [n8n: Send Email node](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.sendemail) | An email notification needs an SMTP account and configuration. The film does not specify its notification channel. |
| [Rallly: introduction](https://support.rallly.co/introduction) | People vote on proposed dates and the organiser chooses a suitable one. |
| [Rallly: self-hosting](https://support.rallly.co/self-hosting/introduction) | The polling application can be self-hosted. |
| [AudioMass official introduction](https://audiomass.co/about.html) | Browser audio loading, trimming, recording and export are real capabilities; these do not prove a vinyl-to-Core transfer in this story. |
| [LibreTranslate official quickstart](https://docs.libretranslate.com/) | Self-hosted text translation uses Argos Translate rather than sending requests to Google Translate. |
| [LibreTranslate supported language models](https://docs.libretranslate.com/guides/supported_languages/) | English-to-Spanish and Spanish-to-English models exist. |
| [ONLYOFFICE container maintainer documentation](https://docs.linuxserver.io/images/docker-onlyoffice/) | A desktop application can be streamed to a browser. Desktop Editors in a browser session is not intrinsically a false claim. |
| [ONLYOFFICE product distinction](https://helpcenter.onlyoffice.com/desktop/desktop-faq) | Desktop Editors and the native online Docs suite are different products; retain the full packaged product name. |
| [Obsidian official data storage help](https://obsidian.md/help/Files%2Band%2Bfolders/How%2BObsidian%2Bstores%2Bdata) | Vault notes are local Markdown text files that other editors can open. |
| [Obsidian container maintainer documentation](https://docs.linuxserver.io/images/docker-obsidian/) | The packaged desktop app can be accessed through a browser session. |
| [HomeHub upstream](https://github.com/surajverma/homehub) | Both a collaborative shopping list and a household chore tracker are supported. A chore-board video is not an absent-feature error. |
| [Donetick upstream](https://github.com/donetick/donetick) | Assigned recurring chores, recorded completions, points and reminders are supported. Notification delivery depends on the chosen channel and version. |
| [Nextcloud official file-sharing manual](https://docs.nextcloud.com/server/latest/user_manual/en/files/sharing.html) | Files and folders can be shared. Browser document editing uses a collaborative editing solution; sharing alone does not establish an editor integration. |
| [mStream upstream](https://github.com/IrosTheBeggar/mStream) | A personal music server and browser playback are supported; no performer credit or automatic AudioMass handoff follows from that. |
| [PhotoPrism official album guide](https://docs.photoprism.app/user-guide/organize/albums/) | People can organise and select their photographs in albums; choosing a prospective print is a reasonable use case. |
| [Vaultwarden upstream](https://github.com/dani-garcia/vaultwarden) | Self-hosted personal vaults work through compatible Bitwarden clients; the server is unofficial. |
| [Jitsi official self-hosting guide](https://jitsi.github.io/handbook/docs/devops-guide/devops-guide-quickstart/) | Hosting calls is supported. Off-network participants require reachable server addressing and appropriate network configuration. |
| [Steam Headless upstream](https://github.com/Steam-Headless/docker-steam-headless) | Browser access with audio and local game hosting are supported. This is not evidence of a particular game's performance on this Core. |
| [Razzia official introduction](https://razzia.app/docs/getting-started/introduction/) | A host can create quizzes and players can answer from separate devices using a PIN; the estimation-question format fits a numerical animal quiz. |
| [n8n official HTTP Request documentation](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.httprequest) | A configured workflow can call an HTTP API; the manual lunch notification does not require a stove sensor. |
| [ntfy official publishing guide](https://docs.ntfy.sh/publish/) | An HTTP request can publish a message to a topic. |
| [ntfy official iOS configuration](https://docs.ntfy.sh/config/#ios-instant-notifications) | Instant iOS notification delivery uses an upstream push relay. Local hosting should not become a claim that every delivery stays inside the house. |
| [Super Productivity upstream](https://github.com/super-productivity/super-productivity) | Manual task planning and time tracking fit Ravi's session log. They do not establish automatic assessment of recording quality. |
| [Companion Hermes upstream](https://github.com/companionintelligence/CI-Hermes) | Local inference is supported, optional cloud providers exist, and release crash reporting has its own settings. Local drafting is narrower than an absolute privacy guarantee. |
| [Companion Planning upstream](https://github.com/companionintelligence/CI-Planning) | Planning time blocks and availability fits reserving Thursday. No connection to Super Productivity is established by this story. |
| [ComfyUI official first image workflow](https://docs.comfy.org/get_started/first_generation) | Node workflows generate and save images using a model. This does not validate the repository samples as ComfyUI outputs or physical ink proofs. |
| [Inkscape official tutorials](https://inkscape.org/learn/tutorials/) | Official vector-path and bitmap-tracing tutorials support the drawing task. The linked tracing page itself was inaccessible during this review. |
| [LinuxServer Inkscape image documentation](https://docs.linuxserver.io/images/docker-inkscape/) | An Inkscape desktop can be streamed to a browser. Browser access is credible; it does not mean Inkscape is a native browser editor. |
| [Penpot prototyping](https://help.penpot.app/user-guide/prototyping-testing/prototyping/) | Interactive prototypes model navigation and interactions. A prototype is not evidence of a deployed shop or order. |
| [Penpot exporting layers](https://help.penpot.app/user-guide/export-import/exporting-layers/) | SVG and PDF exports are supported. Exported PDF appearance can differ, so a layout export should not be sold as a verified production proof. |
| [FreeCut upstream README](https://github.com/walterlow/freecut/blob/main/README.md) | Multi-track editing, preview and export run in the editing device's browser; local workspace files hold project data. |
| [tldraw upstream README](https://github.com/tldraw/tldraw) | Canvas drawing, images and self-hostable collaboration support sample grouping and layout planning. Deployed Hub configuration was not tested. |
| [Baserow filters](https://baserow.io/user-docs/filters-in-baserow) | Filtering table rows is a suitable way to review the consultant's launch dates. |
| [Baserow formula field](https://baserow.io/user-docs/formula-field-overview) | Calculated fields can support stock arithmetic. Automatic sales capture is not established by this example. |
| [Postiz self-hosting documentation](https://docs.postiz.com/self-host/installation/docker-compose) | Postiz can run on a household server and uses separately configured social providers. It is not a closed local publishing destination. |
| [Invoice Ninja invoicing and quotes](https://invoiceninja.com/invoicing/) | Clients, quotes, line items and invoices support Ximena's framing bill. No automatic discovery of omitted costs is established here. |
| [DocuSeal quick start](https://www.docuseal.com/resources/quick-start) | Upload a document, prepare signing fields, collect signatures and download the result. |
| [DocuSeal shared signing links](https://www.docuseal.com/resources/collect-signature-via-shared-link) | Signing links can be shared without sending email through DocuSeal. A self-hosted link still needs to be reachable by its signer. |
| [Linkwarden official documentation](https://docs.linkwarden.app/) | Previously preserved web pages can remain accessible after the live source disappears. This does not recover a page never saved. |
| [Ghost newsletter delivery](https://docs.ghost.org/newsletters) | Self-hosted bulk newsletters require configured delivery. The reviewed documentation names Mailgun as the supported bulk provider and rules out basic SMTP for bulk newsletters. |
| [n8n privacy](https://docs.n8n.io/privacy-and-security/privacy.md) | Self-hosting and telemetry are distinct. Default telemetry does not mean n8n receives the contents flowing through workflows. |
| [n8n isolation configuration](https://docs.n8n.io/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/isolate-n8n.md) | Self-hosted instances contact n8n services by default unless configured otherwise. This review did not establish the Hub package's settings. |
| [GlassHome upstream README](https://github.com/glasshome/homeassistant-addon) | GlassHome is a dashboard connected to an existing Home Assistant instance; Home Assistant provides device integrations. |
| [BookStack content overview](https://www.bookstackapp.com/docs/user/content-overview/) | Notes belong on pages; chapters optionally group pages inside books. |
| [Logseq upstream README](https://github.com/logseq/logseq) | Upstream distinguishes database graphs from the file-based workflow. The installed graph mode must be established before promising a Markdown file for every page. |
| [PhotoPrism labels](https://docs.photoprism.app/user-guide/organize/labels/) | Automatic labels and manual corrections are supported; optional external AI integrations make blanket statements about all configurations inappropriate. |
| [Koodo Reader upstream README](https://github.com/koodo-reader/koodo-reader) | Web reading, notes and highlights support Zaid's between-call reading task. |
| [mStream official site](https://mstream.io/) | A self-hosted server streams a household's music files to players; this is separate from playing physical records. |
| [Paperless document archive](https://docs.paperless-ngx.com/usage/) | OCR and document search; not proof of this demo’s agent integration. |
| [Habitica task types](https://habitica.com/static/faq) | Habits, repeating Dailies and one-off To-Dos. |
| [Habitica Quests](https://habitica.com/static/features) | Party Quests are distinct from completing household tasks. |
| [Immich sharing](https://docs.immich.app/features/partner-sharing/) | Sharing is a configured action distinct from phone backup. |
| [Audiobookshelf](https://github.com/advplyr/audiobookshelf) | Progress is per user and synced across devices. |
| [DocuSeal in-person signing](https://www.docuseal.com/resources/sign-documents-in-person) | Prepared recipient submission can be signed on the same device. |
| [Code Server](https://coder.com/docs/code-server/FAQ) | Browser editor, extension differences; no automatic Cursor AI parity. |
| [Linkwarden preservation](https://docs.linkwarden.app/usage/preservation) | Preserved screenshot/PDF must have been successfully captured. |
| [Karakeep](https://github.com/karakeep-app/karakeep) | Bookmarks, notes, images and search. |
| [BookLore formats](https://github.com/booklore-app/booklore-docs/blob/master/docs/reader-preferences.md) | PDF, ebook and comic reader formats. |
| [Yuvomi](https://github.com/ulsklyc/yuvomi) | Family meals, shopping, calendar and tasks. |
| [Kokoro](https://github.com/remsky/Kokoro-FastAPI) | Text-to-speech; editorial judgement is the human’s. |
| [Nextcloud files](https://docs.nextcloud.com/server/latest/user_manual/en/files/index.html) | Files, sync and sharing. |
| [Miniflux](https://miniflux.app/features.html) | Feed reader, article categories and bookmarks. |
