# Companions in the homes

The companions described here are scripted guides. For the six interactive residents, see [Lantern Quay](HARBOUR.md). For adding optional chat to another host, see the [OpenCompanion integration](../../docs/agent-worlds.md#building-another-world).

Each guide follows a daily routine and offers four questions and a guided walk. Choose **Show avatar** when available to meet the character in person. **Show as a light** restores the smaller marker. The [companion tests](../test/people.companions.test.ts) cover avatar switching and walking.

Open **Choose an ending**. Ask **Give me a hint** for a clue, then use **Repeat the question** or choose either ending. The [hint leaves the decision open](../test/people.companions.test.ts). The [44 decisions](../src/people/storyChoices.ts) have [88 possible endings](../test/people.storyChoices.test.ts). Select **Try another ending** to compare them or follow the first guide to hear the original anecdote. No AI connection is needed.

**Try your AI model** opens a [separate, optional writing exercise](VISITOR-AI.md#try-a-guide-variation). Review the public question and the hint in the instruction before sending. A generated line cannot change the tour or its scripted ending.

## How it works

| Part | File |
| --- | --- |
| What is said, per place | `public/companions/<place>.json`, written by `scripts/build-companions.mjs` |
| The page: card, invitation, keys, switch, demos | `src/app/Company.ts`, `src/ui/CompanionCard.ts` |
| Who is where, who talks, who leads | `src/people/Companions.ts` |
| Places in a home, found from its plan | `src/people/places.ts` (where one can stand and sit), `src/people/Spots.ts` (which of them suit a wish) |
| How guide, thing and visitor stand so that all is in the picture | `src/people/framing.ts` |
| Days | `src/people/Day.ts`, read from `content/lives` by `src/people/lives.ts` |
| The light | `src/people/Orb.ts`, `src/people/orbMotion.ts` |
| The figure | `src/people/Sculptor.ts` lends one from `People.ts`: `Walker` finds the way, `Gait` and `Figure` move the body, `Props` are in its hands |

What holds everywhere:

- **It never starts a conversation.** It greets once, and only somebody who looks its way. A newcomer sees one line, "Juniper and Quill live here too. Say hello.", which can be put away and does not come back once they have talked.
- **It makes way.** A figure walks around whoever stands in its way. Where there is no room it asks "May I come past?", and after five seconds goes on as a light.
- **It is seen when it tells something.** `framed` tries places for the visitor around a stop, 1.65 to 3 m away in the same room, with a free line of sight to head, chest and hips. `aimed` turns the view so that the guide is in the part of the picture that no card covers. On the way the visitor's eyes stay on the guide, until they look or steer elsewhere.
- **A talk outlives a change of picture quality.** The home is built anew then. `Companions.memory` carries over who is known, which shape they have and the sentence they are in.
- **Everything can be switched off** under Settings. The page remembers that.
- **Less motion** is respected: then a companion is at its next place at once, and nobody walks.
- **Children** have no companion. The builder stops at anybody under 18; the rule on this page is that nobody under 16 has an agent of their own.

### Budgets

- The code of companions and the words of a place load after the home stands. Bodies load when somebody first talks to a companion: about 0.4 MB each, half of that on phones.
- One figure for a visitor at a time takes the full rate. A companion that nobody talks to asks for 30 frames a second at most, and only while it is in sight.
- A figure in the sun has its shadow drawn again: 30 times a second while it walks (12 on the lowest level), and while it stands 15 times (2 to 3 on the lowest). The home without anybody is drawn into the shadow map once and kept, and only the people are drawn over a copy of it. The kept map takes as much memory as the map itself, from the first time that somebody stands in the sun. Without WebGPU the whole map is drawn each time.
- Whoever is within 8 metres of where the picture is seen from, with no wall in between, is drawn before the walls, so that what he hides is not shaded.
- `Companions` does not change a plan. If a home has no place for something, the companion tells it somewhere else.

## Giving a companion words

Words of its own are in `content/people/own.json`, one entry per person: `"<household or office>/<person>"`. What all of them say alike is in `content/people/lines.json`.

```json
"quintero/marisol": {
  "body": "rb-f13",
  "do": "What it does here, in one to three sentences.",
  "never": "What it never does. A limit of its own, not the general one.",
  "place": { "at": "kitchen dining: table counter", "title": "Short", "line": "Something about this place." },
  "story": { "at": "work living: desk table", "holds": "paper", "title": "Short", "line": "One small thing that happened, told to its end." }
}
```

- `at` is a wish, not a place: uses of a room, a colon, things in it, the best first. Uses: `kitchen dining living work hall garden other`. Things: `counter table desk sofa chair shelf window bench plants`. The room of its person goes before all others.
- `holds` is what the figure has in its hands: `paper`, `book`, `mug` or `phone`.
- `body` is one of the figures in `public/people/bodies.json`. No two companions of one place have the same. A name does not decide a body.

How to write:

1. The companion speaks, as "I". It is software: it reads, drafts, sorts, counts and asks. It does not taste, sleep or have a childhood.
2. The story is about its own work with its person, 40 to 70 words. Something happens, and it ends. The last sentence is not a moral.
3. It agrees with `content/lives/<household>.json`: names, ages, hours, things. A secret in a life stays one.
4. If it uses an app, say what the app is for, not only its name.
5. Sentences have at most 24 words. No dashes, no straight quotation marks, no praise, no "I feel".
6. People are people. No trade, age or origin is the joke.

Then:

```sh
node --no-warnings scripts/build-companions.mjs           # writes public/companions and content/people/said.txt
node --no-warnings scripts/build-companions.mjs --check   # only says what is wrong
npx vitest run test/people.words.test.ts test/people.homes.test.ts
```

The builder stops at every sentence that meets a ban of `content/story/claims.json`. `said.txt` lists all that is said, for somebody to read before it goes out. `people.homes.test.ts` checks in every home that each stop has a place from which it is seen.

## Giving a companion a day

A day comes from `hours.weekday` in `content/lives/<household>.json`: from, to, who (the companion's name), room, at, doing. Hours that nobody wrote are filled with the usual day in `Day.ts`. `lives.ts` turns words such as "at the desk by the window" into a thing in the plan.

What is written is a wish as well. `suits` in `Day.ts` lets nobody type at a sideboard, read at the stove or cook at a window; they do what one does there. An office without a life has the usual day.

## Adding a demo

A demo is something a visitor tries in the home itself: today the room scan and the avatar. The Compass has an entry, but is not offered until it can be shown (`load: null`).

1. Add an entry to `APPS` in `src/player/demos/xr/apps.ts`: id, name, what it needs, uses of rooms in homes and in offices, and `load`.
2. The module exports `start(stage: AppStage): AppDemo`. The stage has the session, the camera, a layer for the page, the room, the companions and `changed()`. The demo returns a `talk` for the card, `press(id)` for its buttons and `dispose()`.
3. `dispose` puts everything back: the view, the mode, lights and listeners. `node scripts/check-leaks.mjs` looks for what stays behind.
4. The card says what is drawn beforehand and what is measured now. The entry in `content/story/catalog-apps.json` decides what the app is said to do.
5. To have somebody walk along, call `companions.lead(...)` instead of moving a figure yourself.

## What may not be claimed

Neither in words nor in a picture:

- that the scripted tour listens to visitors or uses AI for its prepared answers,
- that companions listen to a room or watch it; they read what somebody sends or has connected;
- that nothing leaves the home, that it works without internet, or that it is safe, private or secure in general. A web page that is opened is visited, and a chat app that somebody chose carries the messages;
- that a companion sends, signs, books or pays by itself, or begins something without being asked;
- that companions of one household tell each other what they know. This is why two of them do not talk with each other in a scene;
- that it watches over children, or replaces parents, doctors or lawyers;
- that a companion is a person or feels something, or that the figures are real people;
- prices, speeds and dates.

## The bodies

The figures are twelve adults of Microsoft Rocketbox (MIT licence). `node scripts/build-people.mjs` reads them from the company's avatar app beside this repository and writes `public/people/`: one mesh and one material each, 44 joints, 21 face shapes, two sizes, and the motions in two more files. It needs ffmpeg and takes about 20 seconds a body. The licence is in every file and in `public/people/licence.txt`.

**They are part of this repository by the owner's decision of 25 December 2026:** exactly these twelve and their motions, in the small form, with Microsoft's licence text beside them and a row in `THIRD_PARTY.md`. No other figure from outside comes in. A copy without `webgpu/public/people/` works too: "Take a shape" is not offered, and every companion is a light. The address `?people=0` shows a home without any companion.

Eleven of them are given to companions. `rb-m09` is left out for now.
