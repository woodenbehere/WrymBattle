---
title: Gravemaw, the Earth Dragon, and Ironhold's Royal Hall
summary: The earth dragon's attacks and AI, the dwarf king and queen, the royal audience that reveals the airship, and the Royal Hall map with its rooms, chests and people.
shots: battle_earthwyrm map_ironhall
---
Version 2.6 added the second dragon, **Gravemaw**, buried deep under the dwarf kingdom of Ironhold, and the hall where its king and queen thank you by revealing the story's next step: the airship.

@@ ^
**Gravemaw's icon** for the bestiary is a copy of the frost dragon's with earth colours. Beating it can earn **Dragonscale Mail**. `SAND` is the palette for its dust and rubble.

@@ rockfall
**Rockfall**: rocks rain down on the party (particles falling from the top of the screen), then 420–500 physical earth damage to each.

@@ landslide
**Landslide**, its charged attack: the dragon rears, the screen flashes sandy and shakes, a **wall of earth** rises up over the party and falls back (a brown rectangle whose top follows `H − sin(p·π) × 90`), then 880–980 to everyone.

@@ earthAct
**`earthAct(d)`**: Gravemaw's turn. Like the Ember Wyrm ([[battle/0140-dragon-ai.js]]), it **telegraphs** its big attack: every 4 turns it digs in ("The whole cavern trembles…"), and on its next turn unleashes Landslide. Otherwise:

| Chance | Attack |
|---|---|
| 25% | Granite Claw (700–800 to one) |
| 17% | Tail Lash on the front row |
| 16% | **Petrifying Glare** (200–260 and a 30% chance of **stone**) |
| 22% | Rockfall |
| 20% | Sand Breath (earth breath on everyone) |

@@ "Object.assign(NPCSPR, {"
**King Durgan and Queen Sigrun**: dwarf sprites in royal colours, using the shared dwarf body (`VMAP.dwarf`) with their own palettes (`VPAL`).

@@ royalAudience
**`royalAudience()`**: after Gravemaw falls, the king and queen tell the story of the Sky Folk, whose last ship, the **Aurora**, lies sealed at the end of the Sky Road, and how the Earthheart you carry can break the seal. Then the scene moves to Ironhold and the blast that opens the way (`blastSequence`).

@@ "MAPS.ironhall = {"
**The Royal Hall** is a walk-in map in the shared format (see [[towns/0320-towns-shared-interior-engine.js]]):

- its size in tiles, palette, the map it belongs to (`parent`) and where you come out there, where you come in, a hello and leave message;
- **rooms** (named areas, so the place display can say "Throne Room");
- **chests** by tile position (two elixirs, 8,000 gold, three remedies in the treasury).

**`build()`** returns the layout as a **grid of letters**, each letter a kind of tile (see [[towns/0300-castle-valemont-interior.js]] for what each draws). It starts all wall (`#`), then:

- carves the four rooms as floor (`y`) with doors (`D`);
- lays a red carpet (`r`) up to two thrones (`T`);
- adds pillars (`P`), banners on the north wall (`n`), plants (`p`), a royal bed (`Q`/`q`), tables (`t`), the chests (`c`) and the exit (`E`).

Building maps from code like this means a change of layout is a change of a few numbers.

@@ "npcs: ["
**The people.**

- **The king and queen:** until the audience has happened, talking to either starts it. Afterwards the king offers the airship and free use of the halls; the queen gives you a **Warding Sash** (once, remembered in `queenGift`). During a Blood Moon the king has other things to say.
- **Others:** two guards, a maid who wanders the bedchamber (`wander`: the rectangle she may roam), and the royal treasurer.
