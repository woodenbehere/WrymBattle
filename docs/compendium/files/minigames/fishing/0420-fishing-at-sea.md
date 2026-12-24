---
title: Fishing at sea
summary: The original fishing game: schools of fish on the open sea, a side view under the surface, cast, lure, nibble, hook and fight, treasure chests on the seabed, the Fish Book and Old Gill the angler.
shots: fishing fishing-fight overworld
---
Fishing arrived in version 2.9: while sailing, schools of fish ripple on the water; sail up to one and choose **Fish**, and the view drops below the surface. This file is the original game: how schools appear, the underwater scene, the lure, nibbles, hooking and the fight, chests, the Fish Book and Old Gill, who buys your catch.

Later files changed a lot of it: [[minigames/fishing/2130-hand-drawn-fishing.js]] redrew the whole scene at 3×, [[minigames/fishing/2760-stardew-style-fishing.js]] replaced the fight with a Stardew Valley-style catch bar, and [[minigames/fishing/2800-fishing-difficulty.js]] added difficulty settings. The fish themselves are in [[data/0410-fish.js]].

@@ ^
`FISHD` looks fish species up by id. Four sea treasures are added to `GEAR`: the Tidecaller Robe, Pearl Crown and Siren's Pendant (for the mages) and the Kingfisher Ring (for anyone). Old Gill's sprite is a villager in white, blue and brown.

`fbook()` is the **Fish Book** (per species: how many caught, the biggest, when, and the first catch), `fbasket()` the fish you're carrying, and `freg()` the species Old Gill has registered. `fishDate` formats a date for the book.

@@ makeSchool
**`makeSchool(x, y)`: a school of fish.** The species it can hold are the sea fish (not freshwater), plus island fish when near the Isle of Aether. Each species has a weight (how common it is); rare fish (weight 3 or less) are 2.2 times as likely near the island and 1.5 times as likely over deep water. A school has 2 to 5 fish (more with a fishing boost), each picked by weighted roll, with a size between its species' minimum and maximum, skewed toward small (`random^1.6`: big ones are rarer). 35% of schools have a treasure chest below. A school lasts 45–75 seconds.

@@ schoolsTick
**`schoolsTick(dt)`**, every frame on the map while you're aboard the boat: schools age and disappear when their time runs out, when you sail more than 16 tiles away, or when they're empty. Every 4–9 seconds (faster with a boost), if there are fewer than three, a new school appears 3 to 8 tiles from the boat, on open water (not the island). Up to 12 random spots are tried. The Fish command is shown when you're near one.

@@ nearSchool
`nearSchool()`: a school within 28 pixels of the boat, if any.

@@ drawSchools
**`drawSchools()`** draws each school on the world map: a pale ripple ring that grows and repeats, dark fish shapes circling under it, and, if there's a chest, a gold glint every so often. Each fades out in its last four seconds.

@@ "const FSURF = 40,"
**The underwater scene.** The surface is at y = 40, the seabed at y = 131, and the rod tip at (194, 9), up on the boat at the right.

@@ startFishing
**`startFishing()`**: two pale flashes and the screen fills with deep blue from the top, then the scene switches to `'fish'`. Each fish in the school becomes a swimmer: its length scaled by its size, a random position within its species' depth range, a direction, a speed (strong fish swim slower: `/(1 + str × 0.15)`), and a state (`swim`). `S.fishing` holds the scene: its state (`aim`, `cast`, `lure`, `bite`, `fight`, `treasure`, `land`, `done`), the lure's position, whether you're reeling, the line's tension, the fish, the chest, the hooked fish and bubbles, and this trip's catches (`trip`) and chests (`loot`, with `had`, what you owned at the start).

@@ stopFishing
**`stopFishing()`**: the fish you didn't catch go back to the school, the map returns, and the game saves. Two cases in between (v3.276): a fish already beaten and on its way out of the water is landed first, and a seabed chest still being hauled up sinks back and is there next time. (Before, the chest was marked as taken the moment it was snagged, so leaving early lost it.)

@@ fishCast
**Controls.** `fishCast(x)` casts toward a spot across the water. `fishPress()` does whatever a press means now: cast somewhere in the middle, press HOOK during a bite, start reeling, put the catch card away, or leave the trip summary. The card and the summary ignore a press in their first 0.4 s, so letting go of a fight and tapping once more can't skip them unseen. Leaving waits for the press to finish (`setTimeout`), so the same tap isn't also a step on the map. `fishRelease()` stops reeling.

@@ fishLose
**`fishLose(f, msg, remove)`**: the fish gets away. If the line snapped or ran out, it's gone from the school; otherwise it swims off and won't bite again for 5 seconds. The message goes in the log and, for a moment, on the message line.

@@ fishUpdate
**`fishUpdate(dt)`: the fishing scene, every frame.** What happens in each state of a cast (casting, the lure sinking, a bite, the fight, hauling treasure, landing) is its own function in the table `FISH_STATE`. (Until v3.261 they were the cases of one long `switch`; as a table, each is a named function of its own, and the dispatcher stays short.) Gill's Master Reel reels 40% faster (`reelMul`) and his Sturdy Line builds tension 30% slower (`lineMul`). Bubbles rise from the seabed. Swimming fish move along, turn at the edges or every few seconds, and drift gently up and down within their depth range.

@@ "cast($k) {"
**Casting**: the lure flies from the rod tip to the chosen spot in 0.6 s, in an arc up to 26 pixels high, then splashes in.

@@ "lure($k) {"
**The lure.** Holding Reel draws it toward the boat and up; letting go lets it sink. Reeled all the way in, you're back to casting. If it sinks onto the chest, you've snagged the treasure.

**Attracting fish**: while the lure is moving (reeled in the last 1.1 s, or still sinking), a free fish close enough starts to **approach** it. Its range is 48 pixels for a weak fish, less for strong ones, more with a boost.

An approaching fish swims its mouth to the lure. Then it **nibbles** one to three times, 0.6 s apart, each tugging the lure down a little. **Reeling during a nibble scares it off**: you have to keep still. After the last nibble, it **bites**.

@@ "bite($k) {"
**The bite.** You have a short window to tap HOOK: 0.8 s, less for strong fish (never under 0.35 s). Hooked, the fight begins: the fish's stamina is its species' stamina, more for bigger fish, and the line starts at some tension. Too slow, and it steals the bait and swims off.

@@ "fight($k) {"
**The fight** (the original version; the catch bar replaced it later). The fish alternates between **pulling** (for longer the stronger it is) and resting, until its stamina runs out and it can only rest.

- **While it pulls**, it swims away from the boat and down. Reeling against it pulls it in a little but builds **tension** fast (more for strong fish) and tires it faster; easing off lets tension fall.
- **While it rests**, reeling pulls it in quickly and tension falls.

At 100 tension the line **snaps**; if the fish runs to the far edge it takes all your line. Bring it to the boat and it's **landed**. The skill is reeling when it rests and easing off when it thrashes.

@@ "treasure($k) {"
**Treasure**: a chest is heavy and slow to reel in, but it can't snap the line (tension stops at 60). At the boat, it opens, and `fishLoot` compares what you own before and after to say what was inside.

@@ "land($k) {"
**Landed**: the catch card shows for 2.4 s (3.6 s for a chest) or until you tap. Then back to casting; or, when no fish and no chest are left, the state becomes `done`: a summary of the trip, and a tap returns you to the map (v3.276).

@@ landFish
**`landFish(f)`**: the Fish Book counts it, records a new biggest, and notes the first catch of a species; the fish goes in your basket and on this trip's list (`F.trip`). `F.landing` tells the catch card what to show: a new kind, a record, a perfect catch, and any chest won in the same fight. Then a burst of spray, and a save.

@@ openSeaChest
**`openSeaChest()`**: 30% of the time (until you have all three), one of the sea treasures; otherwise often 500–3,000 gold in old coins, or a rare potion.

@@ renderFishMenu
(The scene itself is drawn by `fishRender` in [[minigames/fishing/2130-hand-drawn-fishing.js]].)

**`renderFishMenu()`**: the command panel while fishing, on a computer (phones hide it): the hint for the current state, Cast (or HOOK!, Reel or Go on) and Stop fishing, and how many fish (and whether a chest) are left. It also refreshes the message line and buttons over the water, in [[minigames/fishing/1680-stop-and-reel-in-sit-right-under-the-bo.js]].

@@ openFishBook
**The Fish Book**: each species you've caught, with its biggest size and when, and how many; species you haven't caught show as "???" with a hint (island fish are said to lurk only around the Isle of Aether). A note reminds you to bring your basket to Old Gill.

@@ FISH_MILES
**Old Gill**, the guild's old angler in Valemont, rewards you for new species: his Sturdy Line at 3 kinds, his Master Reel at 6, three Grand Elixirs at 9, and at all 12 (even the Aether Sea Serpent), his teacher's Kingfisher Ring.

@@ "MAPS.guild.npcs.push({"
**Talking to Gill.** Before you have a ship, he tells you about himself. With an empty basket, he says how many kinds you've brought and how many more he wants, and explains how to fish. With fish, he **buys the lot**: each pays its species' price scaled by its size against the species' average size, so a big one is worth more. New species go on his wall, and any milestone reached gives its reward.
