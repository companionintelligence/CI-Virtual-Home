# valleyview · Mahlangu-Engstrom

[Index](../README.md) · [Shared copy](../shared.md)

Retired script. This version is for reference only.

Script source `content/families-retired/mahlangu-engstrom.json`

- **Tagline** A garden room for clients, a football rota on the Core.
- **Introduction** Thandi is a counselor who sees clients in the Garden Room. Nils coaches a youth five-a-side team. The appointment times and the weekend rota share one Core.
- **Street** 36 Fynbos Close
- **Place** Protea Vale

## Cast

### Thandi · 55 · partner

- **Work** counselor with a private practice

**Nomsa** · Hermes

- **Job** Drafts appointment reminders for Thandi to send. Times only.
- **[Trait 1](../shared.md#gentle-dca13388)** gentle
- **[Trait 2](../shared.md#calm-2b4b2ead)** calm
- **[Trait 3](../shared.md#patient-2295ff7a)** patient
- **Limits** Times only. Thandi sends every message.

### Nils · 57 · partner

- **Work** coaches a youth five-a-side team

**Tully** · OpenClaw

- **Job** Opens Vikunja in its own browser and lines up the weekend team rota.
- **[Trait 1](../shared.md#dry-b755cb24)** dry
- **[Trait 2](../shared.md#calm-2b4b2ead)** calm
- **[Trait 3](../shared.md#wry-bd01051d)** wry
- **Limits** Lines up a rota. Nils confirms with parents.

## Tour script

### Chapter 1

- **[Chapter title](../shared.md#first-run-4f35f7ed)** First run

#### 01 · Nils

`ftue-delivery`

- **Headline** Home from practice, a parcel
- **Caption** Nils comes home from practice and finds a parcel at the front door. He carries it a few steps to the shelf in the Hearth Salon.

#### 02 · Thandi

`ftue-unbox`

- **[Headline](../shared.md#everything-in-the-parcel-ff6fabb3)** Everything in the parcel
- **Caption** Thandi unpacks the parcel: the Companion Core, a power cable, a quick-start guide and a recovery USB drive. The footprint is about three quarters of a sheet of paper.

#### 03 · Nils

`ftue-plug-in` · Film cut

- **Headline** Plug it in, start the clock
- **Caption** Nils plugs in the cable and presses the button, like a referee starting the clock. The Core wakes and opens its own Wi-Fi network.
- **[Note](../shared.md#companion-os-is-in-beta-5017b582)** Companion OS is in beta.

#### 04 · Thandi

`ftue-join` · Film cut

- **Headline** Thandi joins from her phone
- **Caption** Thandi joins the Core's own network from her phone. Then she picks the home network.
- **[Phone title](../shared.md#wi-fi-337253f2)** Wi-Fi
- **[Phone row 1](../shared.md#join-the-core-s-own-network-4ff6bb70)** Join the Core's own network
- **[Phone row 2](../shared.md#choose-your-home-network-f57c7a21)** Choose your home network
- **[Phone row 3](../shared.md#enter-its-password-93dcf286)** Enter its password

#### 05 · Nils

`ftue-pick`

- **[Headline](../shared.md#pick-your-first-agents-and-apps-3ab8f098)** Pick your first agents and apps
- **Caption** In Companion Hub, Thandi picks Hermes and Nils picks OpenClaw. They add Baikal, Vikunja and Jellyfin, then walk away.
- **[Note](../shared.md#installing-apps-uses-the-internet-e21496fe)** Installing apps uses the internet.
- **[Phone title](../shared.md#companion-hub-31815573)** Companion Hub
- **[Phone row 1](../shared.md#agents-hermes-openclaw-e99e57ea)** Agents: Hermes, OpenClaw
- **Phone row 2** Apps: Baikal, Vikunja
- **Phone row 3** Apps: Jellyfin

#### 06 · Thandi

`ftue-hello` · Film cut

- **Headline** Nomsa says hello
- **Caption** Thandi messages the agent she named Nomsa. Nomsa answers, and the Core is running.
- **[Note](../shared.md#messages-pass-through-the-chat-service-811adeb7)** Messages pass through the chat service you choose.
- **Dialogue · Nomsa** Hello, Thandi. Nomsa here. Shall we begin?

### Chapter 2

- **Chapter title** The Hearth Salon

#### 07 · Thandi

`salon-tv` · Film cut

- **Headline** Film night, from their own library
- **Caption** On Friday, Thandi and Nils pick a film from their own library in Jellyfin. It streams from the Core to the TV.
- **[Chip 1](../shared.md#jellyfin-8e03b3c2)** Jellyfin
- **[Chip 2](../shared.md#replaces-plex-817c5f77)** replaces Plex

#### 08 · Nils

`salon-reports`

- **Headline** Match reports, in one feed
- **Caption** Nils reads the league's match reports in FreshRSS on the couch. The sites he follows land in one feed on the Core.
- **[Chip 1](../shared.md#freshrss-54dfcf43)** FreshRSS

#### 09 · Thandi

`salon-fire` · Living

- **Headline** A novel by the fire
- **Caption** By the fire, Thandi reads a novel in BookLore. Her library of books, comics and PDFs lives on the Core.
- **[Chip 1](../shared.md#booklore-c484f328)** BookLore
- **[Chip 2](../shared.md#replaces-kindle-742c539f)** replaces Kindle

### Chapter 3

- **[Chapter title](../shared.md#the-kitchen-c1fe1d9c)** The kitchen

#### 10 · Thandi

`kitchen-dinners` · Kitchen

- **Headline** Dinners, plus oranges for the match
- **Caption** Thandi keeps the week's dinners in KitchenOwl at the breakfast bar. Nils adds the oranges for Saturday's match from his phone.
- **[Chip 1](../shared.md#kitchenowl-91722405)** KitchenOwl

#### 11 · Nils

`kitchen-balls` · Kitchen

- **Headline** Who owes what for the balls
- **Caption** Nils splits the cost of new match balls among the parents with Spliit. It shows who owes whom, and no money moves.
- **[Chip 1](../shared.md#spliit-5083eb13)** Spliit
- **[Chip 2](../shared.md#replaces-splitwise-f8d20028)** replaces Splitwise

### Chapter 4

- **Chapter title** Mornings, the Garden Room

#### 12 · Thandi

`room-calendar` · Office

- **Headline** Appointment times, nothing else
- **Caption** Thandi keeps her appointment times in Baikal. The calendar holds times only, and it sits on the Core.
- **[Chip 1](../shared.md#baikal-80f2c434)** Baikal
- **[Chip 2](../shared.md#replaces-google-calendar-03d6f775)** replaces Google Calendar

#### 13 · Thandi

`room-reminders` · Office · Film cut

- **Headline** Nomsa drafts the day's reminders
- **Caption** Thandi asks Nomsa for tomorrow's reminders. Nomsa drafts one message per appointment, with the time only. Thandi reads each and sends it herself.
- **Dialogue · Nomsa** Drafts ready. Times only. Please check each one.

#### 14 · Thandi

`room-invoices` · Office

- **Headline** Invoices written at the desk
- **Caption** At month end Thandi writes the practice invoices in Invoice Ninja at her desk. Every invoice stays on the Core.
- **[Chip 1](../shared.md#invoice-ninja-423cd012)** Invoice Ninja
- **[Chip 2](../shared.md#replaces-freshbooks-61130335)** replaces FreshBooks

#### 15 · Thandi

`room-handbook` · Office

- **Headline** The practice handbook, written down
- **Caption** Thandi writes the practice handbook in BookStack: opening hours, room rules and the supplier list.
- **[Chip 1](../shared.md#bookstack-4b62ec52)** BookStack
- **[Chip 2](../shared.md#replaces-confluence-cfe86312)** replaces Confluence

#### 16 · Thandi

`room-vault` · Office

- **Headline** Practice logins, kept in a vault
- **Caption** Thandi keeps the practice logins in VaultWarden. It works with the Bitwarden apps, and the vault lives on the Core.
- **[Chip 1](../shared.md#vaultwarden-579e4d52)** VaultWarden
- **[Chip 2](../shared.md#replaces-lastpass-592e3b10)** replaces LastPass

### Chapter 5

- **Chapter title** Afternoons, the dining bay

#### 17 · Nils

`table-rota` · Dining · Film cut

- **Headline** Tully lines up the weekend rota
- **Caption** Nils reads out the weekend's pitch slots. Tully opens Vikunja in its own browser and lines up the rota. Nils confirms with the parents himself.
- **[Chip 1](../shared.md#vikunja-7359a444)** Vikunja
- **[Chip 2](../shared.md#replaces-todoist-9f91d5c0)** replaces Todoist
- **Dialogue · Tully** Rota lined up. Please check the slots.

#### 18 · Nils

`table-contacts` · Dining

- **Headline** The parents' numbers stay put
- **Caption** Nils keeps the parents' phone numbers in Baikal's contact list. They sit on the Core, and his phone reads the same list.
- **[Chip 1](../shared.md#baikal-80f2c434)** Baikal

#### 19 · Nils

`table-tactics` · Dining

- **Headline** Corner routines on a whiteboard
- **Caption** Nils sketches Saturday's corner routine on an Excalidraw whiteboard. The hand-drawn arrows are saved on the Core.
- **[Chip 1](../shared.md#excalidraw-70eabea3)** Excalidraw
- **[Chip 2](../shared.md#replaces-miro-555a1286)** replaces Miro

### Chapter 6

- **[Chapter title](../shared.md#upstairs-9582916c)** Upstairs

#### 20 · Nils

`bed-podcast` · Bedroom

- **Headline** A coaching podcast, picked up
- **Caption** In bed, Nils plays a coaching podcast in Audiobookshelf. It remembers where he stopped, so tomorrow starts in the same place.
- **[Chip 1](../shared.md#audiobookshelf-d7f06482)** Audiobookshelf
- **Chip 2** replaces Apple Podcasts

### Chapter 7

- **Chapter title** The deck and the drive

#### 21 · Thandi

`deck-article` · Film cut

- **Headline** The planting guide, saved whole
- **Caption** Thandi saves a planting guide in Linkwarden on the deck. It keeps a screenshot and a PDF of the page.
- **[Chip 1](../shared.md#linkwarden-ef27e43b)** Linkwarden
- **[Chip 2](../shared.md#replaces-pocket-86e2a919)** replaces Pocket

#### 22 · Nils

`deck-camera`

- **Headline** A camera on the drive
- **Caption** Nils points the family's IP camera at the drive. Frigate keeps the video on the Core, and the clips play on the home Wi-Fi.
- **[Chip 1](../shared.md#frigate-744634a2)** Frigate
- **[Chip 2](../shared.md#replaces-ring-fb8a8035)** replaces Ring

### Chapter 8

- **[Chapter title](../shared.md#your-turn-f2d14573)** Your turn

#### 23 · Family

`outro-street` · Film cut

- **Headline** Two working lives, one Core
- **Caption** A counselor and a coach, a garden room and a training pitch. The Mahlangu-Engstrom household runs on one Companion Core.

## Closing

- **Closing line** Your appointment times, your team rota and your evenings can live on a Companion Core at home. Start with one calendar in Baikal.
- **[Button](../shared.md#core-cta)** See Companion Core

https://ci.computer/core
