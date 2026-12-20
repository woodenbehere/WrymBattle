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
**`startFishing()`**: two pale flashes and the screen fills with deep blue from the top, then the scene switches to `'fish'`. Each fish in the school becomes a swimmer: its length scaled by its size, a random position within its species' depth range, a direction, a speed (strong fish swim slower: `/(1 + str × 0.15)`), and a state (`swim`). `S.fishing` holds the scene: its state (`aim`, `cast`, `lure`, `bite`, `fight`, `treasure`, `land`), the lure's position, whether you're reeling, the line's tension, the fish, the chest, the hooked fish and bubbles.

@@ stopFishing
**`stopFishing()`**: the fish you didn't catch go back to the school (and a taken chest is gone), the map returns, and the game saves.

@@ fishCast
**Controls.** `fishCast(x)` casts toward a spot across the water. `fishPress()` casts somewhere in the middle if you haven't cast yet, presses HOOK during a bite, or starts reeling. `fishRelease()` stops reeling.

@@ fishLose
**`fishLose(f, msg, remove)`**: the fish gets away. If the line snapped or ran out, it's gone from the school; otherwise it swims off and won't bite again for 5 seconds.

@@ fishUpdate
**`fishUpdate(dt)`: the fishing scene, every frame.** Gill's Master Reel reels 40% faster (`reelMul`) and his Sturdy Line builds tension 30% slower (`lineMul`). Bubbles rise from the seabed. Swimming fish move along, turn at the edges or every few seconds, and drift gently up and down within their depth range.

@@ "case 'cast': {"
**Casting**: the lure flies from the rod tip to the chosen spot in 0.6 s, in an arc up to 26 pixels high, then splashes in.

@@ "case 'lure': {"
**The lure.** Holding Reel draws it toward the boat and up; letting go lets it sink. Reeled all the way in, you're back to casting. If it sinks onto the chest, you've snagged the treasure.

**Attracting fish**: while the lure is moving (reeled in the last 1.1 s, or still sinking), a free fish close enough starts to **approach** it. Its range is 48 pixels for a weak fish, less for strong ones, more with a boost.

An approaching fish swims its mouth to the lure. Then it **nibbles** one to three times, 0.6 s apart, each tugging the lure down a little. **Reeling during a nibble scares it off**: you have to keep still. After the last nibble, it **bites**.

@@ "case 'bite': {"
**The bite.** You have a short window to tap HOOK: 0.8 s, less for strong fish (never under 0.35 s). Hooked, the fight begins: the fish's stamina is its species' stamina, more for bigger fish, and the line starts at some tension. Too slow, and it steals the bait and swims off.

@@ "case 'fight': {"
**The fight** (the original version; the catch bar replaced it later). The fish alternates between **pulling** (for longer the stronger it is) and resting, until its stamina runs out and it can only rest.

- **While it pulls**, it swims away from the boat and down. Reeling against it pulls it in a little but builds **tension** fast (more for strong fish) and tires it faster; easing off lets tension fall.
- **While it rests**, reeling pulls it in quickly and tension falls.

At 100 tension the line **snaps**; if the fish runs to the far edge it takes all your line. Bring it to the boat and it's **landed**. The skill is reeling when it rests and easing off when it thrashes.

@@ "case 'treasure': {"
**Treasure**: a chest is heavy and slow to reel in, but it can't snap the line (tension stops at 60). At the boat, it opens.

@@ "case 'land': {"
**Landed**: a 2.4 s pause showing the catch, then back to casting (or a note that the school has scattered).

@@ landFish
**`landFish(f)`**: the Fish Book counts it, records a new biggest, and notes the first catch of a species; the fish goes in your basket. A banner shows its name and size, with "A new kind for the Fish Book!" or "A new record!", a burst of spray, and a save.

@@ openSeaChest
**`openSeaChest()`**: 30% of the time (until you have all three), one of the sea treasures; otherwise often 500–3,000 gold in old coins, or a rare potion.

@@ drawFishShape
**`drawFishShape(c, f, x, y, dir, L)`**: a fish drawn from its species' description: its height from its body type (round, flat, eel, squid or ordinary), a tail, fins and an eye, plus stripes, spots or a sword bill when the species has them; eels and squid are shaped specially.

@@ fishRender
**`fishRender(dt)`: the scene**: a sky gradient above the surface and a deep-water gradient below it, slanting light shafts, the sandy seabed with swaying weed, bubbles, the chest, the fish, waves on the surface, the boat with Vesh, the rod, and the **line**, which turns red above 70% tension and sags less the tighter it is. During a fight, a tension meter.

@@ renderFishMenu
**`renderFishMenu()`**: the command panel while fishing: a hint for the current state, Cast (or HOOK!, or Reel) and Stop fishing, and how many fish (and whether a chest) are left.

@@ fishBookSub
**The Fish Book**: each species you've caught, with its biggest size and when, and how many; species you haven't caught show as "???" with a hint (island fish are said to lurk only around the Isle of Aether). A note reminds you to bring your basket to Old Gill.

@@ FISH_MILES
**Old Gill**, the guild's old angler in Valemont, rewards you for new species: his Sturdy Line at 3 kinds, his Master Reel at 6, three Grand Elixirs at 9, and at all 12 (even the Aether Sea Serpent), his teacher's Kingfisher Ring.

@@ "MAPS.guild.npcs.push({"
**Talking to Gill.** Before you have a ship, he tells you about himself. With an empty basket, he says how many kinds you've brought and how many more he wants, and explains how to fish. With fish, he **buys the lot**: each pays its species' price scaled by its size against the species' average size, so a big one is worth more. New species go on his wall, and any milestone reached gives its reward.
