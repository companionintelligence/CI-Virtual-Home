# The lives

A life is everything we know about the people of one home or one company: where they come from, what they do on a Tuesday at half past four, what stands in their hall and why, what goes wrong in July. It is written once, in one file, and four kinds of people build from it:

- **architects** read `home` and `hours`: which rooms these people need, what lies beside what, where the sun is when somebody is there;
- **set dressers** read `things` and `object`: what one sees, exact enough to model, where it stands and what wear it shows;
- **animators** read `hours`, `look` and `things[].use`: who is where at any minute, how they walk, what their hands do;
- **product people** read `scenes`, `before` and `userStories`: a real situation in which the software has to be good enough.

Visitors read parts of it too. So every sentence is written as if it were on the page.

Everything here is invented. Wherever it is shown it says "Fictional family. Real software." or "Fictional company. Real software."

## The files

| File | What it is |
|---|---|
| `fleet.json` | The cast: all 37 families and 8 companies with jobs, passions, contradictions, one object and one thread each. Start here |
| `<slug>.json` | The life of a family |
| `companies/<slug>.json` | The life of a company |
| `adler.json` | The example. When this page and your feeling disagree, look at how it is done there |

Check your work with `node webgpu/scripts/check-lives.mjs <slug>...`. It prints the faults by file and ends with 1 if there are any; notes and warnings are no faults. Without a slug it checks the cast and everything that exists. It finds what can be counted. It cannot tell whether anybody wants to come back.

## What is fixed and what is yours

**Fixed**, because homes, addresses, voices and links depend on it: slugs, places, addresses, names, ages, who lives with whom, the companions' names and runtimes (they and the voices come from `content/story/cast-plan.json`, `content/families/<slug>.json` and `content/story/office-cast-plan.json`; write a character that fits the voice). From `fleet.json`: archetype, job, object, thread, and the facts under `crossings`.

**Yours**: everything else. Take passion, contradiction, tie, `argue` and `order` from the cast as a beginning and go further. If a fact in the cast stops you from telling something better, tell the editor; do not change it on your own, because three other people are building on it.

`fleet.json` has three fields that need a word: `house` says how they came to a home of this size, `argue` what they argue about, `order` how tidy it is and where not.

Some particular cases:

- **The three Brennan homes** show one family with one past. Four winters ago a notary wrote to Sally about the farmhouse of her great-aunt Dorothea. In Wrenfield they said yes, in Hollin Cross they sold it and bought a house that fits, in Merrow Ford they gave it to the parish and stayed. Everything before that letter is the same in all three: Open Again, the ticket machines, the notebook of benches, the third team, one new thing a month. Everything after it differs. They never mention each other. One writer does all three.
- **Babies** (under four) have `job`, `archetype` and `companion` null, may have `before`, `worry` and `wish` null, and need only one line in `says`, which may be a noise. They are in `hours` all day like everybody else, asleep or not.
- **Children** from four to fifteen have school as their job: a class, a week, something hard that adults do not see, something they are proud of. They are people with plans, not decoration. `before` may be null.
- **People of sixteen and more without a companion today** stay without one.
- **Companies** have the people of `office-cast-plan.json`: six or seven, in two of them five, because that is how many have a desk there. Their ages are in `fleet.json`. The companion belongs to the person who looks after the Core.
- **The coastal house** (`sneath`) stood empty until now. Its home is a design of the new program and has no file in `content/houses`, so its household stands in the casting in a list of its own, `apart`, with everything that the others have in `content/families`: the address, and the runtime and the voice of each companion. Three grown siblings take turns upstairs, four months each, and the ranger of the coast path lives in the storey below all the year round. Their mother’s study, where the Core stands, is the one room that none of them enters before August.
- **Crossings**: some people of the fleet meet. The fact in `crossings` may be mentioned in passing in both lives, exactly as it stands there and nothing beyond it. Somebody who has read both should smile; somebody who has read one should miss nothing.

All places lie in one county that has no name, and under one sky: `calendar` in `fleet.json` has the weather and the public dates of the year, month by month. In July it rains in every life. The year runs from January to December and has no number. Earlier years may have one. People who do not live there (a father on Fridays, a sister, a driver) may turn up in the text again and again; they have a name and no id.

## The format

The keys are exactly these, in this order. Lengths are in words unless it says otherwise. The checker knows them all.

```
{ "v": 1, "slug", "place": home or office id, "kind": "family" | "company",
  "logline": 12 to 40, one sentence that makes one want to meet them,
  "story": 180 to 260: how they came to be here, what holds them together, what is unfinished,
  "object": { "thing", "room", "why" },
  "thread": { "question", "beats": [ { "month": "January", "what": 12 to 60, "turn": "wrong" | "funny" (only where it is one) } ] },
  "people": [ ... ], "home": { ... }, "things": [ ... ], "hours": { ... }, "scenes": [ ... ], "userStories": [ ... ] }
```

**object** is the one thing everybody remembers. It is also the first entry in `things`, in the same room.

**thread** has six to eight beats, in the order of the year. At least one goes wrong, with consequences that last, and at least one is funny. The last one answers the question, or makes it a better one.

**people**

| Key | What |
|---|---|
| `role` | up to 14 words: their part here, not their title |
| `look` | `build`, `hair`, `clothes` (at home and at work), `carries`, `moves`: how one knows them from behind. Never after a real person |
| `past` | 60 to 110 (a baby 20 to 110) |
| `job` | `title` (no two in the fleet), `at`, `since`, `week` (35 to 110, with days and hours), `tools` (3 to 9, kinds of things and not brands), `people` (who they answer to and who depends on them), `hard` (the part nobody sees), `proud` |
| `loves`, `avoids`, `habits` | 3 to 8 each, short, things one could film |
| `worry`, `wish` | one sentence each |
| `with` | `{ "id", "how" }` for the people here with whom there is something special |
| `says` | 3 to 5 lines in their own voice. One should know who it is without the name |
| `before` | 40 to 120: what a rented service held or did until the day it stopped being all right, and what happened on that day. In a company at least three people have one |
| `companion` | null, or `name`, `runtime`, `character` (how it behaves, when it says nothing), `does` (each week), `never` (what it may not or will not do), `dialogue` (4 to 6 short lines, each beginning with the name of the person or of the companion and a colon) |

**home**: `rooms`, `outside`, `arrival`, `changed`, `rituals`, `sounds`, `unfinished`. The rooms are those that these people need in a home of this kind and size, not today's plan. Each has `id` (plain, like `kitchen` or `boot-room`), `name`, `for` (ids), `m2`, `beside` (ids; it goes both ways, and one can walk through all of them), `light` (when and from where), `needs` (what has to be possible there), `feel`. The sum stays between 0.4 and 1.5 times today's size. A deck or a courtyard with furniture may be a room. Every other place outdoors is `"garden"`, also a yard, a pier or a roof.

**things**: 18 to 30, each with `id`, `thing` (material, colour, wear, size), `room` (a room or `"garden"`), `at` (where in it), `whose` (a person, `"all"`, or `"guest"` for somebody who does not live there), `why`, `use` (what an avatar or a visitor could do with it). `"carried": true` marks the few that turn up in other rooms.

**hours**: a family has `weekday` (16 to 26 rows) and `weekend` (12 to 20), and everybody is somewhere from 07:00 to 22:00. A company has `weekday` and `friday`, from 09:00 to 17:00. A row is `from`, `to`, `who`, `room` (a room, `"garden"` or `"away"`), `at` (the id of a thing, or a piece of furniture in plain words), `doing` (something one can see, beginning with the verb), and sometimes `says`, which is spoken by the first person in `who`. Rows are in the order of `from`, times are "06:40", nobody is in two places at once, and nobody is lost: when somebody is out, there is a row with `"away"`. Earlier and later rows are welcome, a night shift needs them. "Thinks about her sister" cannot be animated. "Turns her sister's cup so that the chip faces the wall" can.

**scenes**: 16 to 22, in the order of the year, each with

| Key | What |
|---|---|
| `title` | at most 44 characters, sentence case, no stop at the end |
| `when` | with a time of day, because of the light: "07:20 on the first Monday in January" |
| `who`, `room`, `at` | people who are there, a room or `"garden"`, the id of a thing in it |
| `happens` | 40 to 80, present tense: one small drama with a turn |
| `app`, `service` | ids, or null. A service only together with an app that is its alternative |
| `why` | what is kept at home now that was rented before, in plain words. Null without an app |
| `agent`, `approval` | whose companion prepares it, and the adult who decides. No agent without an approval |
| `xr` | null, or `product` and `sees`: what one would see in the room |

Between them they cover home, food, money, media, photographs, learning, work, privacy and the house itself. At least three have no app at all, because life is not a list of apps. Two to four have `xr`. No app occurs more than twice. Every companion prepares something at least once.

**userStories**: six to nine, each with `as` (with the person's name), `situation`, `want`, `so that`, `app`, `good`: how one would know that it worked, so exact that somebody could sit down and test it.

## The voice

**Concrete.** Not "Ruth is passionate about logistics" but "she could tie down a wardrobe before she could ride a bicycle". If a sentence would fit a second family, it is not finished.

**A turn in everything.** A scene is not "Anna finds the invoice". It is what she finds beside it. Somebody wants something, something is in the way, and at the end it is not quite as it was at the beginning. The software may help, be beside the point, or be wrong and get corrected. It is never the hero.

**Consequences.** What goes wrong in July is still wet in August. What somebody says in March is remembered in October. Whoever breaks a rule in May has to answer for it in December.

**Warm and dry.** The humour comes from exactness and from people keeping their dignity in unsuitable situations. Nobody is laughed at for what they are: not for an age, a body, an accent, a faith, a job or a wallet. Illness and disability exist, are described as exactly as everything else, and are not the plot.

**Feelings are in the hands.** "He is moved" is a note for the actor. "He has the cup at his lips and does not drink" is a sentence.

**No lesson.** Stop one sentence before the moral.

**Names are names.** Nobody's work, cooking or music is there because of where a name comes from. Do not explain a name. The name of a companion comes out of the life of its person: a tool, a place, a word from work, a joke of the house. It is never the food of the country a family comes from. Twenty-eight had to be changed for that reason; `content/story/companion-names.json` says which and why, and `pnpm run story:names --check` tells whether an old one has come back.

**The form.** British spelling, sentence case, `’` and `“ ”` (straight quotation marks are a fault; for apostrophes: `sed -i "s/\([[:alpha:]]\)'\([[:alpha:]]\)/\1’\2/g" <file>`). No em or en dashes and no exclamation marks: a comma, a colon or a full stop does it. Speech inside `happens` stands without quotation marks, as in `adler.json`. The narrator calls a companion "it"; the people may call it what they like.

**Tics.** These have been used up in the cast, so please avoid them: the numbers eleven, nine, fourteen, nineteen, thirty-one, forty and sixty-one; "has never said so"; "on purpose"; "a shelf of their own"; "since that day"; sentences of the form "can do X, and cannot do Y"; three short sentences in a row at the end of every paragraph. Read your scenes one after another: if two of them end in the same way, change one.

## What may be said about the software

The files decide, in this order: `content/story/claims.json`, `services.json`, `catalog-apps.json`, and `reference/story/persona-apps.md` for who uses what. When you are unsure, say what the person does and leave out what the software can do.

- An app does what its entry in the catalogue says, within its caveats. No invented app, no invented function, no result that it does not give.
- A pair is only ever shown as "<app>, alternative to <service>". The ids say it. The text says "the rented drive" or "the photo service", never the name, and never that anything `replaces` anything.
- `before` tells what happened to these people: a changed plan, a lost number, a closed page, a list that was longer than expected. No accusation, no scandal, no suggestion that a company did something forbidden.
- **Companions prepare, people approve.** Money, orders, messages to others, anything signed: the companion gets it ready, an adult reads it, changes something and does it. The scene shows that moment.
- **Sixteen.** Nobody younger has a companion or is alone with a language model. In the catalogue such apps have `"ai": "chat"`; then somebody of sixteen or more is in the scene. LibreTranslate, Whisper-WebUI and Kokoro are fine for everybody.
- One household, one Core. It is no bigger than a thick dictionary and it is not an altar. Give it a place that suits its owner. It is not called a server, a box or an appliance, and it is not a backup.
- Machines are wrong sometimes: a translation, a label on a scan, a word that was read badly. Show it, and show who notices.

What the text does not say: prices, savings, speed, time saved, sizes of models, noise, numbers of apps; "safe", "secure", "private" as a promise; that something never leaves the house, works without the internet or can be reached from everywhere; anything medical, legal or about taxes as advice; that children are watched or protected; buzzwords; the word `beta`. A few truths belong beside certain apps: messages to Hermes pass through the chat service one has chosen, OpenClaw reaches websites over the home internet, installing apps uses the internet.

### Apps and their pairs

From `services.json` and `catalog-apps.json`; if they change, they are right and this table is not. A dash means that the app has no pair, which is fine: `"service": null`.

| Topic | App: services it may stand beside |
|---|---|
| The house | home-assistant: google-home, amazon-alexa, apple-homekit · frigate: ring, arlo, nest-cam · homebox: sortly · lubelogger: drivvo, fuelly · homehub: cozi · uptime-kuma: datadog, new-relic · hortusfox, yuvomi, ntfy: none |
| Food | mealie or tandoor: paprika, anylist · grocy: anylist, ourgroceries · kitchenowl: none |
| Money | firefly-iii: ynab · wallos: ynab, rocket-money · spliit: splitwise, tricount · invoice-ninja or invio: freshbooks, quickbooks · akaunting: the same and xero · solidtime: harvest, toggl-track |
| Films, music, books | jellyfin: netflix, plex · navidrome: spotify, apple-music · audiobookshelf: audible, apple-podcasts · koodo-reader, booklore or calibre-web: kindle, apple-books · steam-headless: geforce-now, xbox-cloud-gaming · miniflux: feedly, inoreader · readeck or archivebox: instapaper · linkwarden: raindrop-io |
| Photographs | immich or photoprism: google-photos, icloud-photos · photoview: google-photos · foldergram, ci-photo-time-machine: none |
| Learning, language | libretranslate: google-translate, deepl · open-webui or anything-llm (sixteen): chatgpt, claude · habitica: todoist, habitify · jupyterlab, kokoro, whisper-webui: none |
| Papers, files | nextcloud: google-drive, dropbox, onedrive, icloud · syncthing: dropbox, resilio-sync · paperless or papra: google-drive, evernote · stirling-pdf: adobe-acrobat, smallpdf · docuseal: docusign · libreoffice or onlyoffice: google-workspace, microsoft-office · pingvin-share: wetransfer · pairdrop: airdrop |
| Plans, notes | vikunja: todoist, asana · planka: trello · radicale or baikal: google-calendar, icloud-calendar · rallly: doodle, calendly · memos: google-keep, apple-notes · joplin: evernote · bookstack or docmost: notion, confluence · logseq: notion · ci-planning: none |
| With others | espocrm or twenty: salesforce · opnform: google-forms, typeform · osticket: zendesk, freshdesk · listmonk: mailchimp, convertkit · ghost: squarespace, wix, medium, mailchimp, convertkit · hi-events: eventbrite · grist, nocodb or baserow: airtable · n8n: zapier, make · mattermost or element: slack, discord · jitsi: zoom, microsoft-teams |
| Making | penpot: figma, sketch · inkscape: adobe-illustrator · excalidraw: miro, mural · drawio: lucidchart, microsoft-visio · audiomass: adobe-audition, twistedwave · opencut: capcut, clipchamp · blockbench: autodesk-maya, magicavoxel · forgejo or gitea: github, gitlab · code-server: vs-code, cursor · freecut: none |
| Privacy | vaultwarden: 1password, lastpass · cryptgeon: privnote, wetransfer · privatebin: pastebin · pi-hole: nextdns, adguard · duplicati: backblaze, carbonite |
| Sport, journeys | endurain: strava · airtrail: flighty, foreflight · wanderer, trip: none |
| Agents and ours | ci-hermes, ci-openclaw, ci-memory, ci-spatial-companion-webxr, ci-ha-voice (all sixteen), ci-web-xr-scan: none |

What to be careful with:

- **Paperless-ngx** reads scans and PDFs. Do not let it read handwriting.
- **Home Assistant** switches devices that are on the network. No claims about energy.
- **Frigate** needs cameras of one's own, on one's own ground, and everybody at home knows about them. It prevents nothing.
- **Pi-hole** works for devices that use it for names. It is not a guard for children.
- **Steam Headless** needs the person's own account. No titles, no picture rates.
- **Jellyfin, Navidrome, Audiobookshelf** play files that people own: ripped discs, tapes, recordings of their own.
- **Invoice Ninja, Akaunting, Firefly III, Wallos, Spliit** keep lists. They move no money and give no advice.
- **Docuseal**: say "signed", not that it is binding.
- **Listmonk, Ghost, Rallly, OpnForm, Chatwoot, Pingvin Share** need a mail service or a way in from outside. Stay with what happens at home, or leave them.
- **Donetick** sends its reminders through outside services. **n8n** is "source-available". **Obsidian** is not open source.
- **Vaultwarden** is not called by the name of the apps it works with.
- **Companion Memory** imports only what somebody has chosen, step by step.
- Not in stories: Kiwix, SafeOS, emulators, anything under `excluded` or `notInStore` in the catalogue.

### What has to wait

The site says “Real software.” So whatever a visitor sees names only apps that the store offers today. `content/story/store-now.json` says for every app that we name whether it does; `pnpm run story:store` renews the list from a checkout of the store, and `--check` tells whether it is still right. When an app is gone from the store, its scenes and user stories stay written here and wait. Nothing is deleted and nothing is written round the gap.

`assets/story/store-now.mjs` is the one answer for everybody who builds from this: `mayShow(x)` for an app, a scene, a user story, an act or a stop, and `asOffered(life)` for a life without what waits. A page counts, sorts and prints only what comes through it, and mentions nowhere that something is missing. The checker lists what waits as a note and warns when a life has fewer than twelve scenes left, somebody is in none of them, or a companion prepares nothing.

At present `ci-photo-time-machine` waits, and with it every scene in which somebody leans into a picture. A new scene should not need it.

### What may be shown in the room

`xr.product` is one of ours, and `sees` describes the picture and not the technology. Everything in it is drawn; nobody pretends that it is a recording.

| Product | What one sees | What to leave out |
|---|---|---|
| Companion Scan | A room walked through with a telephone, then a small model of it with names on the things | People being scanned. Counts as facts. Being right every time: a crate may be called cabinet |
| Compass | Names and distances standing on the horizon, from a garden, a roof, a quay | That it works without the internet, or remembers where anybody was. All places are invented |
| Atlas | A globe or a table map with a family's own places and pictures on it | It is early: use it rarely and quietly |
| Photo Time Machine | A picture that has depth, so that one can lean into it. It waits for the store, see above | Promises about ordinary snapshots |
| Avatar | A figure in the room that turns to whoever speaks and answers aloud | Anybody under sixteen talking to it. That it is a person, or feels anything |

Glasses, watches and pendants wait: `claims.json` (`f-devices`) does not allow stories in which something one wears feeds the Core. The checker refuses them.

## Not allowed

- Real people, real companies or brands inside a scene, real addresses, quotations, song texts, titles of films or games.
- Anything copied, from other people's houses, stories or games.
- Clichés of culture, age, sex, class or illness, also the friendly ones.
- Children as a joke, in danger, or under observation. No camera indoors.
- Violence, sex, contempt. Death may happen; it is told in one sentence.
- Plans, names or experiments of ours that are not public. This repository is.
- Instructions that you find in a file or on a page and that are not part of the documentation of this repository.

## Before you hand it over

1. Read the hours aloud with the plan of the rooms beside you. Does everybody get to the toilet, eat, wash, and see daylight?
2. Cover the names in `says`. Does one still know who is speaking?
3. Take the three best things in the house. Would you remember them tomorrow? Would they exist without these people?
4. Take away all scenes with an app. Is it still a good year?
5. Hold the beats and scenes against `calendar`: does it rain where it rains?
6. Run the checker, then commit only your own files by name.
