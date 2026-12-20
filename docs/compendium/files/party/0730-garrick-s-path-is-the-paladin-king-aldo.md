---
title: Garrick's Oath of Light
summary: King Aldous offers Garrick the Oath of Light (the Paladin trial) when he's ready, and tells you about it once beforehand.
---
Version 3.20 made Garrick's promotion come from **King Aldous** in Valemont castle, by wrapping the king's `talk` function (the original kept in `t0`).

@@ ^
**When Garrick is ready** (level 20 and the Hill Ogre slain), and the kingdom isn't busy with the rising island, the king says whatever he normally would and then asks: "Will you take the Oath of Light?" Choosing **Take the Oath** starts the trial against the Black Knight ([[trialStart]]). Returning `null` tells the dialogue code that this function is handling the conversation itself.

**Before he's ready**, once the ogre is dead, the king adds a hint (once only, remembered in `palTold`): Garrick fights like the holy knights of old, so bring him at level 20, with how many levels he still needs.
