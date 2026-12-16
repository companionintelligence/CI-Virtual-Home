# vanilla · Ochieng-Sorensen

[Index](../README.md) · [Shared copy](../shared.md)

Retired script. This version is for reference only.

Script source `content/families-retired/ochieng-sorensen.json`

- **Tagline** A greenhouse with sensors, and a house that reads them.
- **Introduction** Amani is a firmware engineer who builds the sensors in the family greenhouse. Freya teaches primary school, and her class plants the same seeds every spring. Their greenhouse log lives on one Companion Core.
- **Street** 85 Cattail Lane
- **Place** Fenwick Prairie

## Cast

### Amani · 35 · partner

- **Work** firmware engineer, works from home

**Kip** · Hermes

- **Job** Reads Home Assistant sensor values and tells Amani what changed.
- **[Trait 1](../shared.md#curious-a9e7a8af)** curious
- **[Trait 2](../shared.md#bright-a87b3e34)** bright
- **[Trait 3](../shared.md#gentle-dca13388)** gentle
- **Limits** Reports only. Amani decides what to change.

### Freya · 37 · partner

- **[Work](../shared.md#primary-school-teacher-837ed02d)** primary-school teacher

**Pernille** · OpenClaw

- **Job** Opens Grist in its own browser and logs what the class planted.
- **[Trait 1](../shared.md#cheerful-a9e20626)** cheerful
- **[Trait 2](../shared.md#curious-a9e7a8af)** curious
- **Trait 3** playful
- **Limits** Logs what Freya reads out. She checks it.

### Baraka · 12 · visitor

- **Work** nephew, visits Bedroom Three

## Tour script

### Chapter 1

- **[Chapter title](../shared.md#first-run-4f35f7ed)** First run

#### 01 · Freya

`ftue-delivery`

- **Headline** A long walk to the library
- **Caption** The parcel arrives in the foyer. Freya carries it past the living room and down the hall to the library. Amani has cleared the desk.

#### 02 · Baraka

`ftue-unbox`

- **Headline** Baraka reads the guide aloud
- **Caption** Baraka, visiting for the week, opens the parcel and reads the quick-start guide aloud. Also inside: the Companion Core, a power cable and a recovery USB drive.

#### 03 · Amani

`ftue-plug-in` · Film cut

- **Headline** Press once, then wait
- **Caption** Amani presses the button once the cable is in. The Core wakes and opens its own Wi-Fi network.
- **[Note](../shared.md#companion-os-is-in-beta-5017b582)** Companion OS is in beta.

#### 04 · Freya

`ftue-join` · Film cut

- **Headline** Freya joins, Amani supervises
- **Caption** Freya joins the Core's own network from her phone. Amani watches over her shoulder as she picks the home network.
- **[Phone title](../shared.md#wi-fi-337253f2)** Wi-Fi
- **[Phone row 1](../shared.md#join-the-core-s-own-network-4ff6bb70)** Join the Core's own network
- **[Phone row 2](../shared.md#choose-your-home-network-f57c7a21)** Choose your home network
- **[Phone row 3](../shared.md#enter-its-password-93dcf286)** Enter its password

#### 05 · Amani

`ftue-pick`

- **[Headline](../shared.md#two-agents-three-apps-4cb99f85)** Two agents, three apps
- **Caption** In Companion Hub, Amani picks Hermes and Freya picks OpenClaw. They add Home Assistant, Grist and ntfy, then walk out to inspect the greenhouse.
- **[Note](../shared.md#installing-apps-uses-the-internet-e21496fe)** Installing apps uses the internet.
- **[Phone title](../shared.md#companion-hub-31815573)** Companion Hub
- **[Phone row 1](../shared.md#agents-hermes-openclaw-e99e57ea)** Agents: Hermes, OpenClaw
- **Phone row 2** Apps: Home Assistant, Grist
- **Phone row 3** App: ntfy

#### 06 · Amani

`ftue-hello` · Film cut

- **Headline** Kip asks which sensor
- **Caption** Amani sends the first message to Kip, the agent he named. Kip answers, and the Core is running.
- **[Note](../shared.md#messages-pass-through-the-chat-service-811adeb7)** Messages pass through the chat service you choose.
- **Dialogue · Kip** Hello, Amani. Kip here. Which sensor first?

### Chapter 2

- **Chapter title** The living and dining room

#### 07 · Freya

`living-start`

- **Headline** The TV opens on the Core
- **Caption** Homarr gives the wall TV a start page. It holds a tile for each app on the Core, and one for the greenhouse readings.
- **[Chip 1](../shared.md#homarr-d4825364)** Homarr

#### 08 · Baraka

`living-seedlings` · Film cut

- **Headline** Seedlings, pictured every morning
- **Caption** On the couch, Baraka sends his morning seedling pictures to Immich. They are backed up to the Core, ready to search.
- **[Chip 1](../shared.md#immich-9412e72e)** Immich
- **[Chip 2](../shared.md#replaces-google-photos-a97e9a36)** replaces Google Photos

#### 09 · Freya

`living-notes`

- **Headline** Lesson notes, synced at home
- **Caption** At the farmhouse table, Freya writes Monday's lesson notes in Joplin Server. They sync to her laptop and her phone through the Core.
- **[Chip 1](../shared.md#joplin-server-879a6f6a)** Joplin Server
- **[Chip 2](../shared.md#replaces-evernote-06bc045d)** replaces Evernote

### Chapter 3

- **Chapter title** The kitchen, before school

#### 10 · Amani

`kitchen-kip` · Kitchen · Film cut

- **Headline** Kip reads the overnight values
- **Caption** Over coffee, Amani asks Kip what changed in the greenhouse. Kip reads the Home Assistant values and reports. Amani decides.
- **[Chip 1](../shared.md#home-assistant-2a366abb)** Home Assistant
- **[Chip 2](../shared.md#replaces-google-home-5435cf28)** replaces Google Home
- **Dialogue · Kip** Overnight report ready. You decide the changes.

#### 11 · Freya

`kitchen-pantry`

- **Headline** Harvest in, shopping list shorter
- **Caption** Tuesday's salad comes from the greenhouse. Freya logs the harvest in Grocy, so the shopping list leaves out the lettuce.
- **[Chip 1](../shared.md#grocy-7a4e73fc)** Grocy
- **[Chip 2](../shared.md#replaces-anylist-622966b5)** replaces AnyList

#### 12 · Baraka

`kitchen-quiz` · Kitchen

- **Headline** Quiz night on the Core
- **Caption** Friday is quiz night. Freya writes the questions, Amani runs Razzia from the breakfast bar, and Baraka defends his title.
- **[Chip 1](../shared.md#razzia-fe1e44e9)** Razzia

### Chapter 4

- **Chapter title** The library desk

#### 13 · Amani

`library-webui`

- **Headline** Datasheets, explained locally
- **Caption** Amani asks the model in Open WebUI to explain a sensor datasheet in plain words. The model runs on the Core, and he checks the answer against the page.
- **[Chip 1](../shared.md#open-webui-771dded9)** Open WebUI

#### 14 · Amani

`library-dns`

- **Headline** Ads and trackers, blocked at DNS
- **Caption** Amani points the home network's DNS at Pi-hole. His sensors, the phones and the laptops all ask the Core first, and ads and trackers get blocked.
- **[Chip 1](../shared.md#pi-hole-9e8f280a)** Pi-hole
- **[Chip 2](../shared.md#replaces-adguard-c4bf8954)** replaces AdGuard

#### 15 · Amani

`library-manual`

- **Headline** One manual page per sensor
- **Caption** Amani documents every sensor he builds in Docmost, one page each. The wiki sits on the Core, where the sensors report.
- **[Chip 1](../shared.md#docmost-1e893a34)** Docmost
- **[Chip 2](../shared.md#replaces-confluence-cfe86312)** replaces Confluence

#### 16 · Amani

`library-links`

- **Headline** The datasheet page, saved for good
- **Caption** Amani saves a datasheet page in Linkwarden, with a screenshot and a PDF. The copy survives if the original page disappears.
- **[Chip 1](../shared.md#linkwarden-ef27e43b)** Linkwarden
- **[Chip 2](../shared.md#replaces-raindrop-io-7cf2d1e9)** replaces Raindrop.io

### Chapter 5

- **Chapter title** The laundry room

#### 17 · Freya

`laundry-tag`

- **Headline** Tap the tag, laundry done
- **Caption** A tag on the washing machine marks the laundry chore done. Donetick keeps the rota for Amani and Freya.
- **[Chip 1](../shared.md#donetick-51d1f15f)** Donetick
- **[Chip 2](../shared.md#replaces-ourhome-e08a3156)** replaces OurHome

### Chapter 6

- **[Chapter title](../shared.md#bedroom-three-38b5c95f)** Bedroom three

#### 18 · Baraka

`bedroom-kiwix`

- **Headline** How a seed sprouts, looked up
- **Caption** At the writing desk, Baraka reads how seeds sprout in Kiwix. The pages come from a copy on the Core.
- **[Chip 1](../shared.md#kiwix-2909d566)** Kiwix
- **[Chip 2](../shared.md#replaces-google-search-d0064f41)** replaces Google Search

#### 19 · Baraka

`bedroom-comic` · Bedroom

- **Headline** A comic before lights out
- **Caption** Baraka reads a comic in BookLore before lights out. The covers fill in by themselves, and the whole library lives on the Core.
- **[Chip 1](../shared.md#booklore-c484f328)** BookLore
- **[Chip 2](../shared.md#replaces-kindle-742c539f)** replaces Kindle

### Chapter 7

- **Chapter title** The greenhouse and patio

#### 20 · Amani

`green-vent` · Film cut

- **Headline** The vent opens by rule
- **Caption** A sensor Amani built reports the greenhouse temperature. Past his set point, Home Assistant runs the vent fan.
- **[Chip 1](../shared.md#home-assistant-2a366abb)** Home Assistant
- **[Chip 2](../shared.md#replaces-google-home-5435cf28)** replaces Google Home

#### 21 · Amani

`green-frost`

- **Headline** A cold-night note to the phone
- **Caption** On a cold night, an automation sends a ntfy note to Amani's phone. He reads it and decides whether to cover the trays.
- **[Chip 1](../shared.md#ntfy-1d8ada3e)** ntfy

#### 22 · Freya

`green-log` · Film cut

- **Headline** Pernille logs the trays
- **Caption** Freya reads out what her class planted. Pernille opens Grist in its own browser and logs each tray. A formula counts the days. Freya checks every entry.
- **[Chip 1](../shared.md#grist-05e7a904)** Grist
- **[Chip 2](../shared.md#replaces-airtable-de89374b)** replaces Airtable
- **Dialogue · Pernille** Trays logged. Please check each entry.

#### 23 · Freya

`patio-records`

- **Headline** The patio gets a playlist
- **Caption** On Sunday, Amani lights the grill and Freya queues her records on the patio. Navidrome streams them from the Core to the speaker.
- **[Chip 1](../shared.md#navidrome-247ec43d)** Navidrome
- **[Chip 2](../shared.md#replaces-spotify-c8aa4456)** replaces Spotify

### Chapter 8

- **Chapter title** The log stays open

#### 24 · Family

`outro-house` · Film cut

- **Headline** A house that reads its sensors
- **Caption** A glass greenhouse, a library desk and a spare room for a visiting nephew. The Ochieng-Sorensen household runs it all from one Companion Core.

## Closing

- **Closing line** Your sensors, your seed log and your lesson notes can live on a Companion Core at home. Start with one tray in Grist.
- **[Button](../shared.md#core-cta)** See Companion Core

https://ci.computer/core
