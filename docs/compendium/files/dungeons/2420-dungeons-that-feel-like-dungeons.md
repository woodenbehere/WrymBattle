---
title: Dungeons that feel like dungeons
summary: Version 3.207 rewrote the isometric dungeon view: walls with dark caps, rooms and hallways told apart, archways, torches on the walls, clutter (cracks, puddles, moss, rubble, bones, mushrooms, webs), a light map where the hero's torch and wall torches cut pools out of the dark, drifting dust, rats, dripping water with a little synthesised plink, and markers so the stairs are never lost.
---
The first isometric dungeons ([[dungeons/2300-every-dungeon-in-isometric.js]]) were correct but bare. This version adds the things that make a place feel underground. It extends `dunBuild` with more stamps and data, and **replaces `dunRender` entirely** with a new version (so the old one in 2300 no longer runs; see Optimizations & corrections). The numbered comments in the code (1 to 7) match the features.

@@ ^
**`dunUnder()`**: is this dungeon underground? (Not the mountain, the Sky Tree or the tower, and not snowy.) Light and caps depend on it. **`dunHash(x, y, k)`**: a repeatable random number for a tile (the `sin × 43758.5453` trick), with `k` selecting independent values for the same tile.

@@ "/* 1. wall caps: underground, the top of a wall is the dark of the rock above, with a worn lip */"
**1. Wall caps.** Underground, the top of a wall isn't a lit surface: it's the **dark rock above** that the wall disappears into. So walls get a near-black cap with a slightly lighter worn lip (snowy walls stay white). This one change makes the walls read as part of a cave rather than as blocks standing in a room.

@@ "/* 3. rooms and hallways: a tile is a room if it sits in an open 2x2 of floor; the rest is hallway */"
**3. Rooms and hallways.** A floor tile is part of a **room** if it belongs to any 2 × 2 square of floor; otherwise it's a **hallway** (a corridor one tile wide). A simple, robust test that needs no knowledge of how the level was generated.

@@ "/* archways where a hallway opens into a room */"
**Archways** go where a hallway tile, walled on both sides, opens into a room: a stone lintel across the top of the passage with a keystone, in either direction (`archX`, `archZ`).

@@ "/* 4. torches on the walls of rooms (and the odd one in a long hallway) */"
**4. Torches.** Underground, on visible walls that face floor (towards the viewer), with a 30% chance in rooms and 6% in hallways (by `dunHash`, so always the same walls), never two within 3 tiles. Each gets a phase so they flicker out of step.

@@ "/* 5. clutter: flat marks go into the floor picture, small things stand up as stamps */"
**5. Clutter.** Each dungeon has a **theme** (wood for the Sky Tree, mine, ice, tower, crypt). For each floor tile, hash values decide:

- **Painted into the floor texture** (no cost when drawing):
  - **cracks** (a wandering line of dark pixels; pale in ice);
  - **puddles** or **frost**;
  - **moss** creeping out from walls.
- **Small stamps that stand up**, chosen by theme:
  - rubble;
  - bones;
  - glowing mushrooms;
  - ore;
  - icicles;
  - **cobwebs** in corners (drawn just above the floor so they sit behind things).

`D.stairs` records the stairs for the markers, `Wn` is a stamp for the stairs down, and timers schedule the first rat and drip.

@@ dunPlink
**7. A drip in the dark.** `dunPlink(vol)` **synthesises** the sound of a water drop with the Web Audio API (see [[audio-basics|Audio basics]]): three short **sine** tones at about 1,400–1,900 Hz, each falling in pitch quickly (an exponential ramp to 45% over 90 ms, the "plink"), with a sharp start and a fast fade. The second and third are quieter and come 0.19 and 0.38 seconds later: an **echo**. It plays through the game's own audio, into its sound-effects channel (`SND.sfxOut()`, [[audio/1830-16-bit-music-and-sound-effects.js]]), so it follows the volume, mute and pause, and the page keeps a single `AudioContext`.

@@ "dunRender = function () {"
**The new `dunRender`.** It starts the same way as the old one:

- **The camera** follows smoothly.
- **The floor** is drawn through the isometric transform, this time with smoothing **on**, since the detailed floors are higher resolution.
- **Fog:** unexplored tiles are covered.

@@ "/* hallways sit in shadow even before the lights go down */"
Then:

- **Hallways** are darkened a little, so rooms read as open spaces.
- **Glows:** save circles and lava glow (with the additive `'lighter'` mode).

@@ "/* 2. cutaway: walls between you and the room drop to a low ledge, with a faint ghost of their full height */"
**2. Walls.** Each visible wall is drawn full height with its cap. The code to **cut away** walls in front of the hero (drop them to a ledge with a faint ghost of their full height) is still here, but switched off (`cut = false`). Later versions show a hero behind a wall as a ghost instead (below). The leftover pieces are listed under Optimizations & corrections.

Chests, mushrooms, ice and lilies are drawn at the smaller people scale (`stampR` scales a stamp around its tile's centre by `DUN_R`). Then clutter and archways (skipped next to a cut wall).

@@ "/* torches: an iron bracket, a flickering flame */"
**Torches**: an iron bracket and a flame whose size flickers; each is recorded as a light, visible or not.

@@ "/* 7. a rat now and then, scuttling across the floor and into a crack in the wall */"
**7. Rats.** Every 14–36 seconds, underground, a rat may appear: the code looks for a floor tile 3–7 steps from the hero with a straight run of 2–5 floor tiles in some direction ending at a wall. The rat scuttles along it at 3.2 tiles a second and disappears into the crack. It's drawn small: a body, a head, pink ears and a curved tail (a `quadraticCurveTo`), its legs blinking every twentieth of a second.

Then the people and the hero, and everything is sorted and drawn back to front.

@@ "/* 7. drips from the ceiling */"
**Drips.** Now and then a drop falls from the ceiling near the hero (a falling streak, then a splash ring on the floor) and plays the plink, quieter the further away it is.

@@ "/* 4 + 6. light: the hero carries a small torch, wall torches throw warm pools, and the halls you have walked but can't see now stay dim, like a memory */"
**4 and 6. Light.** This is the heart of the atmosphere. A separate **light canvas** the size of the screen is:

1. filled with near-black (80%);
2. then **holes are cut** in it with `'destination-out'` (which erases where you draw): a radial gradient around the hero (their torch, flickering), one around each visible wall torch, the stairs, lava and save circles;
3. laid over the scene.

The result is darkness everywhere except pools of light, a **light map**. Holes made with gradients have soft edges, and where pools overlap they merge naturally.

- **On the mountain and in the Sky Tree**, the sun and moon light the way. At night the screen darkens with the night, and the party carries a torch (its glow cut out of the dark, and a little flaming torch drawn in the hero's hand, on the side they face).
- **Elsewhere** (snow, the tower), halls you've explored but aren't near stay **dimmed**, like a memory.

@@ "/* dust drifting through the light */"
**Atmosphere.** Underground, warm glows are added around the hero and torches, and 40 motes of **dust** drift slowly, visible **only where they're in light**. Each mote's position is worked out from time and wraps round the screen. In snow, 50 flakes blow across instead.

@@ "/* v3.209: a hero behind a wall shows through it as a faint ghost */"
**The hero behind a wall.** If any of the tiles just in front of the hero (towards the viewer) is a wall, the hero is drawn again on top at 42% opacity: a **ghost** you can follow.

@@ "/* v3.208.3: stairs are never lost behind a wall: a see-through copy where a wall covers them, and a bobbing gold arrow above */"
**Stairs are never lost.** If a wall covers them, a see-through copy is drawn on top. Above every explored stair a **bobbing arrow** points the way: gold and pointing up for stairs up, blue and pointing down for stairs down, with a dark outline (a slightly bigger triangle drawn first) and a glow.
