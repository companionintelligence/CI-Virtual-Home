# Scenes: how people act out a story

This guide covers authored sequences and their branching endings. The [tour access preview](../../docs/app-stories.md) lets a visitor compare a fictional prompt at an app stop. [Lantern Quay](HARBOUR.md) uses a separate cast with optional model replies and [cross-device saves](../../docs/lantern-quay-memory.md). See [the host integration](../../docs/agent-worlds.md) before adding live dialogue to another world.

A scene is half a minute to a minute of theatre in a home or an office. Somebody comes in, sits down, takes a thing in the hand, shows it, disagrees and hands it on. Then the visitor decides how it ends. Scenes come out of the lives in `content/lives`: the people, their work and what is unsettled between them are written there. Most scenes show one app and what good came of it, some show none.

Scenes are written in `content/acts/<place id>.json`. You need no knowledge of the code and no coordinates. To watch one: `tour?home=sunnyhome&scene=until-it-looks-right`, or the button **Watch a scene** in any home. Three to learn from: `until-it-looks-right` in [sunnyhome](../../content/acts/sunnyhome.json) (a couple at a table), `table-chatwoot` in [startup-loft](../../content/acts/startup-loft.json) (three colleagues), `skittle-alley` in [asymmetry](../../content/acts/asymmetry.json) (a companion takes part).

## Write one

```json
{
  "format": "act/v1", "place": "sunnyhome",
  "cast": {
    "ruth": { "name": "Ruth", "role": "runs a small design agency", "body": "f07" },
    "noam": { "name": "Noam", "role": "robotics software engineer", "body": "m07" }
  },
  "scenes": [{
    "id": "the-other-cup", "title": "The other cup", "when": "18:20", "room": "dining",
    "app": "mealie", "service": "Paprika", "outcome": "The recipe names the right cup.",
    "things": { "cup": { "is": "a cup with two handles", "like": "mug", "with": "ruth" } },
    "start": { "noam": { "at": "table", "sits": true }, "ruth": { "behind": "kitchen" } },
    "steps": [
      { "who": "ruth", "does": "comes in", "to": "table", "says": "It was behind the kettle." },
      { "who": "ruth", "does": "hands over", "what": "cup", "to": "noam", "says": "This one?" },
      { "who": "noam", "does": "shakes head", "says": "That one is for soup.", "to": "ruth" },
      { "ask": "What do they write down?", "answers": [
        { "answer": "The size of the cup", "steps": [{ "who": "ruth", "says": "Then I measure it now.", "to": "noam" }] },
        { "answer": "Nothing yet", "steps": [{ "who": "noam", "says": "First we bake it again.", "to": "ruth" }], "outcome": "They bake it once more." }
      ] }
    ]
  }]
}
```

- **Who.** Each of the cast has one of `body`, `light` (a companion, with the id of its person) or `child`. `about` is a small portrait for the pages.
- **Where.** `room` is a room by its id, its name or its kind. A place inside it is a kind of furniture (`table`, `desk`, `sofa`, `counter`), a staged thing by its type, or a person. If a plan changes, the scene finds its places again.
- **Start.** `at` something, with `sits` or `doing` (reads, types, stirs, waters, drinks, waits), or `behind` a room or `"front door"`.
- **Things.** `is` says it in words, `like` picks the drawn one: paper, letter, photo, card, book, notebook, folder, tablet, phone, mug, glass, jar, tin, bowl, plate, pot (with a plant), casserole, box, parcel, basket, cloth, tool, key, cable, device, toy, fruit, can. It lies `on` furniture or somebody has it (`with`). `print` shows the picture of a staged thing.
- **Steps** run one after another: `who` with `does`, `says` or both. `{ "wait": 1.5 }` is quiet. `{ "together": [ ... ] }` is several at once, one thing for each person.
- **The visitor** is asked once, as the last step: two or three answers, each with its own short ending. No two may come to the same: give each its own `outcome`, one of them may use that of the scene.

| They can | It needs |
| --- | --- |
| comes in, goes to, leaves | `to` a thing, a room or a person; `comes in` also takes `from` |
| sits down, stands up | `at` for sitting |
| looks at, points at, opens, waters | `at` |
| picks up, puts down | `what` |
| hands over, shows | `what`, `to` |
| reads | something with writing on it in hand |
| types | nothing: with a tablet or a phone in hand they write on it where they are, else at the desk |
| stirs, drinks, waits, nods, shakes head, waves | nothing |

A light comes in, goes, looks, waits, leaves and speaks. It has no hands.

## Rules

- **Somebody speaks at once.** The first or second step has words, and one can speak while coming in. Whoever watches has the question after about half a minute, and a button leads to it earlier.
- **The question is the scene's own**, not "What should she do?". It is about what the two do not agree on, and both answers are good ones. The ending begins with somebody who speaks.
- **What is said is there.** If a line says that a thing lies on the table, it does. If somebody is in the room, nobody talks about them as if they were not.
- **A child is heard, never seen.** There is no child's body, and an adult never plays a child. Give the child `"child": true` and let one line come from the next room, while an adult holds their drawing or shoe and answers. Babies are only spoken about. What works: the thing first, then the voice, then a look between the adults.
- Up to four people, better two. A line has at most 170 characters. One person, one action, one line. Someone may be wrong, and nobody has to be funny.
- Let hands say it. A scene without a thing that changes hands is a talk.
- Companions prepare, people decide. Nobody under 16 has an agent of their own.
- Copy: no en or em dashes, no prices, no numbers of performance. Apps come from the catalog, a pair is written "app, alternative to service".

## What does not work

- A thing that somebody seated needs is best `with` them from the start. If it lies too far away they have to get up for it.
- No running, dancing, hugging, eating, carrying together or lifting something heavy. Doors in the plan do not swing, and drawers and lids do not open: `opens` is a hand on it.
- Mouths move when somebody speaks, without forming the words. There is no sound.
- Twelve adult bodies, in the clothes they have: women f01, f02, f04, f07, f09, f13, men m01, m04, m05, m07, m09, m13. Nobody is old, visibly pregnant or in a wheelchair. m04 is the only Black man, and there is no Black or East Asian woman. Look at a body before you cast it, and never use one twice in a scene. f02 is in no scene: her skirt is too short for a seat. Leave `age` out for adults, as the bodies do not show it.
- At a table with drawn-up chairs somebody can sit from the start. Whoever comes in stays on his feet, or sits on something that is walked to, such as a sofa: into a drawn-up chair he would fade out and come up again.
- Nothing plays in a bathroom or a bedroom that is somebody's own.

## Check it

```sh
node scripts/build-acts.mjs            # writes public/acts, says in words what is wrong
node scripts/check-acts.mjs sunnyhome  # plays it in the plan; without a place: all, in under a minute
```

`check-acts` fails where a plan could not give what is written, and says what is done instead: no seat, so he stands; no table, so she keeps it. Change the scene until nothing is replaced. `PROBLEM` means the scene cannot be played. Then watch it once in a wide window and once in a narrow one.

## At home between scenes

Who is met, where and at what comes from the hours in `content/lives/<slug>.json`; without a life, from a usual day. At most four figures are in view, two on a phone. They keep a metre from the visitor, look up, and may say one of their own lines. Nobody is shown in a bathroom, undressing or in bed.

## For the player and for hosts

[`act.ts`](../src/acts/act.ts) is the format, [`blocking.ts`](../src/acts/blocking.ts) finds ways, seats and reach, [`Play.ts`](../src/acts/Play.ts) runs a scene, [`camera.ts`](../src/acts/camera.ts) looks for the picture and [`Theatre.ts`](../src/app/Theatre.ts) joins them. Escape ends a scene, space pauses, the right arrow steps, 1 to 3 answer. The camera cuts when something else counts, and also when somebody has walked before the one who speaks. It looks past plants, lamps and screens. With reduced motion people are at their marks at once. The figures (`public/people`, `scripts/build-people.mjs`) are Microsoft Rocketbox under the MIT licence, whose [notice](../public/licences.txt) stays with them. Without the files a scene goes on in pictures and words.

In a headset a scene plays at true scale around the visitor. The visitor is brought once, before it begins, to a place in the room that is in nobody’s way and shows the faces where there is one, and is not moved after that. The words hang low and to the side. A host with avatars of its own listens on `window`:

- `companion:roleplay` once a scene begins, if there is a way to walk. Its `detail` is an [`Interaction`](../src/acts/host.ts): `scene` (the place), `beat` (the scene), `speaker`, `person`, `job`, `pair`, `prop`, `prompt`, `action`, `reply`, `echo`, `apps` and `approach`.
- `approach.path` holds foot positions in metres, Y up. `approach.yaw` is in radians, zero faces negative Z. `approach.target` is a point to look at, not a grip. The way is planned for the visitor's width and eye height; check both for another body.
- `companion:roleplay-end` when the scene is left. Stop the path and clear the avatar.

Nothing of this leaves the page, and no app permission or credential is in it.
