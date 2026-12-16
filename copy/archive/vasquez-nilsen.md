# neweco · Vasquez-Nilsen

[Index](../README.md) · [Shared copy](../shared.md)

Retired script. This version is for reference only.

Script source `content/families-retired/vasquez-nilsen.json`

- **Tagline** A house full of sensors and a teen who builds things.
- **Introduction** Rosa is a self-employed solar installer who writes her quotes at the dining table. Kari teaches science, and Idris builds robots. They share one table and one Companion Core.
- **Street** 7 Mossbank Road
- **Place** Tillyard Notch

## Cast

### Rosa · 44 · parent

- **Work** solar installer, self-employed

**Dalia** · Hermes

- **Job** Drafts site-visit notes and quote cover letters from what Rosa texts it.
- **[Trait 1](../shared.md#precise-704a1142)** precise
- **[Trait 2](../shared.md#organised-44a9f14d)** organised
- **[Trait 3](../shared.md#brisk-201cd0cd)** brisk
- **Limits** Drafts only. Rosa sends every quote.

### Kari · 43 · parent

- **Work** science teacher

### Idris · 15 · teen

- **Work** robotics club, bicycle commuter

**Wick** · Hermes

- **Job** Drafts parts lists and build notes for the robotics club from Idris's texts.
- **[Trait 1](../shared.md#curious-a9e7a8af)** curious
- **[Trait 2](../shared.md#bright-a87b3e34)** bright
- **[Trait 3](../shared.md#gentle-dca13388)** gentle
- **Limits** Drafts only. Idris decides what to build.

## Tour script

### Chapter 1

- **[Chapter title](../shared.md#first-run-4f35f7ed)** First run

#### 01 · Family

`ftue-delivery`

- **Headline** A parcel on the timber steps
- **Caption** A parcel sits on the broad timber steps, between the tropical beds. Idris carries it through the entry hall to the sunroom lounge.

#### 02 · Kari

`ftue-unbox`

- **Headline** Kari unpacks the parcel
- **Caption** Kari unpacks the parcel: the Companion Core, a power cable, a quick-start guide and a recovery USB drive. The Core covers about three quarters of a sheet of paper.

#### 03 · Idris

`ftue-plug-in` · Film cut

- **Headline** Idris plugs it in
- **Caption** Idris plugs in the power cable and presses the button. The Core wakes and opens its own Wi-Fi network.
- **[Note](../shared.md#companion-os-is-in-beta-5017b582)** Companion OS is in beta.

#### 04 · Rosa

`ftue-join` · Film cut

- **Headline** Rosa joins from her phone
- **Caption** Rosa joins the Core's own Wi-Fi from her phone. Then she picks the home network from the list and enters its password.
- **[Phone title](../shared.md#wi-fi-337253f2)** Wi-Fi
- **[Phone row 1](../shared.md#join-the-core-s-own-network-4ff6bb70)** Join the Core's own network
- **[Phone row 2](../shared.md#choose-your-home-network-f57c7a21)** Choose your home network
- **[Phone row 3](../shared.md#enter-its-password-93dcf286)** Enter its password

#### 05 · Family

`ftue-pick`

- **[Headline](../shared.md#two-agents-three-apps-4cb99f85)** Two agents, three apps
- **Caption** In Companion Hub, Rosa and Idris each pick Hermes. They add Home Assistant, DocuSeal and Pi-hole, plus Companion Memory (beta). Then they walk away.
- **[Note](../shared.md#installing-apps-uses-the-internet-e21496fe)** Installing apps uses the internet.
- **[Phone title](../shared.md#companion-hub-31815573)** Companion Hub
- **Phone row 1** Agents: Hermes
- **[Phone row 2](../shared.md#companion-memory-beta-30cade0b)** Companion Memory (beta)
- **Phone row 3** Apps: Home Assistant, DocuSeal, Pi-hole

#### 06 · Idris

`ftue-hello` · Film cut

- **Headline** Wick says hello
- **Caption** Idris texts the agent he named Wick. Wick answers, and the Core is running.
- **[Note](../shared.md#messages-pass-through-the-chat-service-811adeb7)** Messages pass through the chat service you choose.
- **Dialogue · Wick** Hello, Idris. Wick here. What are we building?

### Chapter 2

- **Chapter title** The sunroom lounge

#### 07 · Kari

`living-feeds`

- **Headline** Science feeds, one quiet list
- **Caption** Kari reads her science feeds in FreshRSS from the couch while she grades. The whole list sits on the Core.
- **[Chip 1](../shared.md#freshrss-54dfcf43)** FreshRSS

#### 08 · Idris

`living-dashboard` · Living · Film cut

- **Headline** A dashboard, built by dragging
- **Caption** Idris drags widgets into a GlassHome dashboard, with no YAML. It shows what the family's own sensors read through Home Assistant.
- **[Chip 1](../shared.md#glasshome-a8e69876)** GlassHome

#### 09 · Kari

`living-dns`

- **Headline** What the house asks the internet
- **Caption** Kari opens Pi-hole and reads which domains the house asked for this morning. It blocks ad and tracker domains at DNS for every device.
- **[Chip 1](../shared.md#pi-hole-9e8f280a)** Pi-hole
- **[Chip 2](../shared.md#replaces-adguard-c4bf8954)** replaces AdGuard

#### 10 · Kari

`living-reading`

- **Headline** A reading list that stays put
- **Caption** Kari saves the pages she teaches from in ArchiveBox. Her own searchable archive sits on the Core, ready for next term.
- **[Chip 1](../shared.md#archivebox-43d0bd51)** ArchiveBox
- **[Chip 2](../shared.md#replaces-pocket-86e2a919)** replaces Pocket

### Chapter 3

- **[Chapter title](../shared.md#the-kitchen-c1fe1d9c)** The kitchen

#### 11 · Kari

`kitchen-plan` · Kitchen

- **Headline** Meals planned at the breakfast bar
- **Caption** Kari plans the week's meals in the HomeHub recipe book at the breakfast bar. Idris adds his ride snacks to the shopping list.
- **[Chip 1](../shared.md#homehub-666510a5)** HomeHub
- **[Chip 2](../shared.md#replaces-cozi-eccd3787)** replaces Cozi

#### 12 · Kari

`kitchen-subs`

- **Headline** Subscriptions, listed and reviewed
- **Caption** Kari lists the household subscriptions in Wallos. It reminds her before each renewal, and she decides what to keep.
- **[Chip 1](../shared.md#wallos-f7e32d46)** Wallos
- **[Chip 2](../shared.md#replaces-rocket-money-ff8987a7)** replaces Rocket Money

#### 13 · Rosa

`kitchen-calendar`

- **Headline** Three schedules, one calendar
- **Caption** Rosa adds her site-visit days to Yuvomi's shared calendar. They sit beside Kari's school term and Idris's club nights.
- **[Chip 1](../shared.md#yuvomi-842e3509)** Yuvomi

### Chapter 4

- **[Chapter title](../shared.md#the-dining-table-a0bfb51c)** The dining table

#### 14 · Rosa

`dining-quote` · Dining · Film cut

- **Headline** Dalia drafts the cover letter
- **Caption** Rosa texts Dalia her site notes. Dalia drafts the cover letter from context in Companion Memory, and Rosa reads it and sends it herself.
- **Dialogue · Dalia** Draft ready. Please read it first.

#### 15 · Rosa

`dining-sign` · Dining

- **Headline** Signed at the dining table
- **Caption** A customer stops by to sign. Rosa fills in the quote form in DocuSeal, and the customer signs on a tablet at the table.
- **Chip 1** DocuSeal
- **[Chip 2](../shared.md#replaces-docusign-91e69b82)** replaces DocuSign

#### 16 · Rosa

`dining-crm` · Dining

- **Headline** Every customer, first call to quote
- **Caption** Rosa tracks each customer in Twenty, from first call to signed quote, with custom fields of her own. The CRM runs on the Core.
- **[Chip 1](../shared.md#twenty-2d4cf62b)** Twenty
- **[Chip 2](../shared.md#replaces-salesforce-cd0e3db6)** replaces Salesforce

#### 17 · Rosa

`dining-books` · Dining

- **Headline** The month's books, in one place
- **Caption** Rosa enters the month's expenses in Akaunting. Invoices, customers and the profit and loss report all sit together on the Core.
- **[Chip 1](../shared.md#akaunting-37444b68)** Akaunting
- **[Chip 2](../shared.md#replaces-quickbooks-8ab887e7)** replaces QuickBooks

#### 18 · Rosa

`dining-papers` · Dining

- **Headline** Warranty papers, filed and waiting
- **Caption** Rosa files each customer's contract and warranty papers in Papra. They wait on the Core until someone asks for them.
- **[Chip 1](../shared.md#papra-fbb07850)** Papra
- **[Chip 2](../shared.md#replaces-evernote-06bc045d)** replaces Evernote

#### 19 · Idris

`dining-robot` · Dining · Film cut

- **Headline** Robots at the other end
- **Caption** Quotes at one end of the table, robots at the other. Idris sketches his next robot's body in Blockbench to check its shape.
- **[Chip 1](../shared.md#blockbench-ae590c27)** Blockbench
- **Chip 2** replaces MagicaVoxel

### Chapter 5

- **Chapter title** Idris's workbench

#### 20 · Idris

`garage-parts` · Garage

- **Headline** Wick drafts the parts list
- **Caption** The robotics club needs a parts list. Idris texts Wick his build notes, and Wick drafts it. Idris checks every line and orders the parts himself.
- **Dialogue · Wick** Parts list drafted. Please check it before you order.

#### 21 · Idris

`garage-ride`

- **Headline** The commute, kept on the Core
- **Caption** Idris adds his morning commute to Endurain as a GPX file. His rides and his bicycle gear are tracked on the Core.
- **[Chip 1](../shared.md#endurain-5a987420)** Endurain
- **[Chip 2](../shared.md#replaces-strava-7c2c78f9)** replaces Strava

### Chapter 6

- **Chapter title** The deck and beds

#### 22 · Idris

`garden-rover`

- **Headline** A rover test, edited at home
- **Caption** Idris films his rover's test run on the deck, then edits the clip in FreeCut, in his browser.
- **[Chip 1](../shared.md#freecut-df3adb22)** FreeCut

#### 23 · Rosa

`garden-soil` · Film cut

- **Headline** The soil sensor reports in
- **Caption** A soil sensor in the raised beds reports to Home Assistant over the home Wi-Fi. Rosa checks the reading on the dashboard before she waters.
- **[Chip 1](../shared.md#home-assistant-2a366abb)** Home Assistant
- **[Chip 2](../shared.md#replaces-google-home-5435cf28)** replaces Google Home

### Chapter 7

- **Chapter title** Two ends of one table

#### 24 · Family

`outro-street` · Film cut

- **Headline** Quotes, robots and one Core
- **Caption** The Vasquez-Nilsen family runs quotes at one end of the table and robots at the other. Both run from one Companion Core.

## Closing

- **Closing line** Keep your quotes, your contracts and your sensor readings on a Companion Core at home. Robots at one end of the table, paperwork at the other.
- **[Button](../shared.md#core-cta)** See Companion Core

https://ci.computer/core
