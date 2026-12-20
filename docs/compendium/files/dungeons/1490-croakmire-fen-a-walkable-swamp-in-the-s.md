---
title: Croakmire Fen
summary: A walkable swamp in the southern bay, home to frogs and nothing but frogs: the Bog Frog, the Poison Dart Frog, the Giant Bullfrog and the Frog King; frog legs for the kitchen; and battles there fought on a swamp backdrop.
shots: battle_frogking battle_dartfrog_bullfrog_toad
---
Version 3.114 turned part of the southern bay into a **fen** you can wade through (the swamp tiles are carved in [[dungeons/1500-every-fight-in-the-fen-is-six-frogs.js]]; wading is drawn by [[drawWalker]]).

@@ ^
**The swamp backdrop**, and `FROG(o)`, which fills in what all frogs share: they **absorb water** and are **weak to ice** (a frozen frog), and fight on the swamp. Two letter maps, `FR` (a frog) and `BIG` (a big one), are shared between them.

| Frog | HP | Notes |
|---|---|---|
| Bog Frog | 2,600 | Tongue Lash, Mud Leap |
| Poison Dart Frog | 1,600 | small and fast; weak to **fire** instead; Toxic Touch can poison; bright blue with black spots, as real ones warn predators |
| Giant Bullfrog | 4,600 | Belly Slam, Bellow on everyone |
| **Frog King** | 9,000 | the big frog's map with a red **crown** added on top (`['....c.cc.c....', '....crrrrc....', ...BIG]`: two extra rows, then the bullfrog's rows, using spread syntax) |

**Frog Legs**, a new cut of meat (`CUTS.frog`) from all four.

@@ "ENC[T_SWAMP] = ["
**Groups in the fen**, the Frog King among them. When the encounter list is made, the Frog King's group is kept only 35% of the time, so he's rarer than the rest. At night bullfrogs and toads come out more; in the rain, toads and dart frogs. (Since v3.127 every fen fight is replaced by a six-frog formation, so these groups no longer decide who you meet.)

@@ "'landBg',"
**The backdrop**: a battle started on a swamp tile (not on a boat) is fought on the swamp backdrop, whatever the monster's home.
