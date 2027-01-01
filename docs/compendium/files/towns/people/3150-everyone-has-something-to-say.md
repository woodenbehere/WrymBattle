---
title: Everyone has something to say
summary: Version 3.253 gave every villager a voice: a personality (one of the sixteen MBTI types) kept for good, a name, four lines of their own drawn from their nature, their town and their work, and opinions about the heroes. Shopkeepers comment on the heroes browsing their shop, the party chats with townsfolk in speech bubbles, and you can sit back and watch Morrow play chess against a diner's regular.
shots: street_v_square street_t_main chess
---
@@ ^
**Vesh in shops**: new lines for him to say while he's in an item shop (part of the party's spread-out chatter, [[towns/party/3070-the-party-spreads-out.js]]).

@@ "const MBTI_TYPES = ["
### A personality for every villager

**`MBTI_TYPES`**: the sixteen Myers–Briggs types, four letters each: **I**ntroverted or **E**xtraverted, i**N**tuitive or **S**ensing, **T**hinking or **F**eeling, **J**udging or **P**erceiving. The lines for each type, for each town and for each kind of work live in data files ([[data/3140-mbti-lines.js]], [[data/3130-vil-town-lines.js]], [[data/3120-vil-job-lines.js]]).

@@ "const VIL_JOB = id =>"
**`VIL_JOB(id)`**: a villager's line of work, guessed from their sprite's name: a farmer, a granny, a girl, a sweeper, a vendor, a sailor, a fisher, a miner, a dwarf, a black mage, a mage, someone from the harbour, or anyone.

@@ "const VIL_NAMES = {"
**`VIL_NAMES`**: names for dwarves, black mages and mages, and everyone else.

@@ vilHash
**`vilHash(s)`**: the **FNV-1a** string hash: start from a fixed number (2,166,136,261), and for each character mix it in with XOR (`^`) and multiply by a prime (16,777,619). `Math.imul` multiplies as 32-bit integers, which is what the algorithm needs (ordinary JavaScript multiplication would lose precision on such large numbers). It spreads similar strings far apart, so neighbours get unrelated results.

@@ vilPersona
**`vilPersona(key, sprId)`**: a villager's persona. The **type** is chosen at random the first time you meet them and **saved** (`S.flags.vil`), so they keep it for good; the **name** comes from the hash of their key, from the pool for their work.

@@ vilOwnLines
**`vilOwnLines(P, town)`**: their four things to say, chosen by bits of their hash (`h % 4`, `h >> 3`, `h >> 5`, `h >> 7`: shifting right picks out different parts of the number, so each choice is independent): two lines from their **type** (different ones), one about their **town**, one about their **work**.

@@ "const HERO_SAME = {"
### What the town thinks of the heroes

**`HERO_TALK`** ([[data/3110-hero-talk.js]]): for each hero, remarks keyed by **single letters** of a type: what an `E` thinks of Aldric, what a `T` thinks of Ilse. **`HERO_SAME`**: each hero's own type.

**`vilHeroLine(P)`**: a remark about a random hero in the party. If the villager shares that hero's type, half the time they say they get on famously. Otherwise one of the remarks for **any of the four letters** of the villager's type, so an `ENFP`'s opinion draws on what `E`, `N`, `F` and `P` types think. `%n` is replaced with the hero's chosen name.

@@ vilSay
**`vilSay(P, town)`**: one of their own lines in turn (`k` counts how often you've talked, saved with the persona), shown with their name and type, and 55% of the time a remark about a hero.

@@ "'stFolk',"
### Who talks

**Street folk** each get a persona, keyed by town, street and their position in the street's **full** list (`ST.folk`, which includes people who have gone home), so the same person keeps the same personality whatever time of day you first meet them. Their talking is wrapped: villagers with their own words (quest-givers and the like) say those **every other time**, and their personal lines in between; if their own line starts with a name ("Netmaker: …"), that name is used as their label from then on. The party (`pty`) is left alone.

**People whose talk does something** (a fight, a question, a gate) return nothing to say. The first time that happens they're marked `_acts` and are never given small talk again. Small talk had been replacing the gatekeeper of the Depths, which shut Gloamhollow and the Night King away (fixed in v3.272).

@@ "layer('interact', 'vil-any'"
**Indoors**: anyone you walk into who has nothing to say (no `talk`) gets a persona keyed by the room, their tile and sprite, and talks.

@@ vilTownOf
**`vilTownOf(id)`**: which town a room belongs to: the town itself, the chapel (Coralhaven), a shop, diner or thieves' guild by its id, or the room's parent.

@@ "for (const id of Object.keys(MAPS)) {"
**Shopkeepers** ([[data/3100-keep-talk.js]] has what each kind of shopkeeper thinks of each hero): if heroes from the party are browsing the shop, half the time the keeper first says something about one of them, then carries on as normal. The keeper is found by reading the map's people without disturbing any getter (`getOwnPropertyDescriptor`, then a guarded read).

@@ "const PTY_SCR = new Map();"
### The party chatting

**`PTY_SCR`**: where each person was last drawn on screen, recorded by `isoPerson` and `drawSprite` after drawing a party member, with the time, so speech bubbles can go over their heads whichever way the room is drawn.

@@ barkBubble
**`barkBubble(c, x, y, txt)`**: a speech bubble: a dark outline, a cream box sized to the text (at most 120 pixels, kept on screen), a little pointer underneath, and the text centred.

@@ barkCtx
**`barkCtx(n)`**: what a hero would be chatting about where they are: the farm, Morrow at his chess (`mm`), chess at a diner, prayer in the chapel, the dojo, weapons, armour, or items.

@@ "layer('castleRender', 'pty-barks'"
**Drawing the chatter** (after everything else, not during dialogue or Vesh's night): on a street, each party member standing among the folk is paired with the nearest townsperson within 46 pixels; indoors, with anyone within 4 tiles who was drawn in the last 0.2 seconds. The lines (`PTY_BARK`, [[data/3090-pty-bark.js]]) are **exchanges**: a hero's line and the other person's reply. Each pair runs on a 9-second cycle (offset by position so they don't all speak at once): the hero speaks for 3 seconds, a pause, the reply from 3.6 to 6.4 seconds, then quiet, and the next exchange.

@@ "const MRW_WATCH_THINK = ["
### Watching Morrow play chess

**`mrwWatch(t)`**: Morrow plays a diner's regular while you watch. The chess game starts (friendly strength) with Morrow's portrait and name in your place. A timer plays **Morrow's moves** every 1.3 to 2.2 seconds using the same computer player as the opponent (`chBobby`, at random strength 1 or 2), and the regular replies as usual. While it's Morrow's turn, a line from `MRW_WATCH_THINK` describes him thinking.

@@ "'chTap',"
Your taps on the board are ignored while watching.

@@ "'chFinish',"
**The result** doesn't count as your game: gold, your records against the regulars, and Bobby's record are all saved before and put back after (copied through `JSON.stringify` and `JSON.parse`, a quick way to make an independent copy). Morrow's own record at the diners (`mrwVs`) is kept instead, and the closing message describes his game.

The record against the regulars is `CHP.opp` since v3.286, so putting it back is saved with `chSave`.

@@ "ce =>"
**Closing**: the move timer is stopped, and the game's usual farewell is silenced.

@@ "cd =>"
The score panel reads "Watching".
