---
title: The steeple, the rose garden, the confessional and holy water
summary: Version 3.24's finishing touches to Coralhaven's church: the steeple drawn over anyone walking behind it, Our Lady's statue in a rose garden, the confessional with its queue in the back pew, and holy water that restores the party. The end of the file also holds three things that belong elsewhere: dungeon encounters, camping in dungeons, and Frostfang's battle AI.
shots: map_coralhaven map_chapel battle_frostwyrm
---
@@ ^
**`MON.blank`**: an invisible one-pixel "monster" sprite. Putting it on a person makes them invisible, which is how things you can talk to but not see (a statue already painted on the floor, the holy water) are made.

@@ "let steepleC = null;"
### The steeple in front

The steeple rises 40 pixels above the church's tiles, so anyone walking along the street behind it should be **hidden** by it. A [[hooks-and-layers|layer]] on `castleRender` runs after the people are drawn and draws the top 40 pixels of the church again, over them.

That strip is drawn **once** into its own small canvas (`steepleC`): `translate` shifts the drawing so that `drawChurch` (from [[towns/0770-the-chapel-of-the-tide-in-coralhaven.js]]) lands with only its top part on the canvas. Every frame just copies it with `drawImage`, which is cheap. It's redrawn only if the church changes.

@@ "const ROSE_BEDS = ["
### Our Lady's rose garden

Rose beds and Mary's statue, to the right of the church door; their tiles are made solid.

@@ roseGardenArt
**`roseGardenArt(c)`**: dark soil edged with stone under each bed; each **bush** has a dozen roses at fixed spots, alternating pink and red (`(i + s) % 3`, offset by the bed's position so no two beds look the same) with a lighter highlight pixel; then the statue: a white figure on a plinth with a blue mantle, a halo and a little garland.

@@ "MAPS.coralhaven.npcs.push({"
Talking to the statue (an invisible person on its tile) gives a short reflection.

@@ "const cb2 = MAPS.chapel.build;"
### The confessional and holy water

Inside the chapel, the confessional (three tiles at the back right) and the holy water stoup by the door are made solid.

@@ chapelFixturesArt
**`chapelFixturesArt(c)`**: the **confessional**, a dark wooden box with a carved top and three doors, the middle one solid (the priest's) and the side ones with **red curtains** (stripes every 3 pixels); and the **holy water** stoup, a stone basin with water.

@@ "dov6 =>"
Both are painted over the chapel floor.

@@ "let hwT = 0;"
**The holy water** restores everyone completely (as an inn does) and saves. The pale flash is limited to once every 1.5 seconds, so tapping it repeatedly doesn't strobe. During the vision it's Ilse alone.

**The queue for confession**: three people sitting in the back pew in the daytime. Each is drawn 7 pixels higher (`oy`), so they sit *in* the pew. `oy` is a **getter with an empty setter**: the walking code sets `oy` on everyone each frame, and the empty setter ignores that, so they stay seated.

The confessional's three tiles have their own invisible person, with something to say, and a different line at night.

@@ "layer('castleRender', 'chapel@5516'"
**The front of the back pew** is drawn again over the people sitting in it, so they appear to sit behind its back rail rather than on top of it (not needed at night or during the vision, when the pew is empty).

@@ dungeonEncounter
### Code that belongs elsewhere

The last part of this file isn't about the chapel; it ended up here when the old single file was split by version. See Optimizations & corrections.

**`dungeonEncounter(form)`**: the transition into a battle from a walk-in map: controls released, two white flashes, then the screen **pixelates** while fading to black (`pixelate(c, 1 + p × 15)`: blocks growing from 1 to 16 pixels), and the battle starts; afterwards you return to the map (`battleReturn = 'castle'`).

@@ dungeonCamp
**`dungeonCamp()`**: camping on a save circle, using a Tent: the camping scene ([[battle/1120-camping-in-a-dungeon-shows-that-dungeon.js]]), then everyone fully restored and the clock set to morning.

@@ frostAct
**`frostAct(d)`**: **Frostfang**'s battle AI. Every four turns it rears back (a turn of warning), then breathes a **Blizzard** (900–1,000 ice to all). Otherwise: Glacial Claw 28%, a tail lash at the front row 17%, Ice Spikes 17%, Frost Breath (480–560 to all) the rest.

@@ iceSpikes
**`iceSpikes()`**: three bursts of frost on one hero, then 560–660 ice magic damage.
