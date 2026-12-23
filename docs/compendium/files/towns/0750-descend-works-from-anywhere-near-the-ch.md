---
title: Gloamhollow and the Depths
summary: Flying down the chasm into Gloamhollow, the sorcerers' city; only magic users may go further, so the rest of the party waits in town; the city itself, with its hat-shaped houses; the gatekeeper who turns away anyone wearing metal; the twenty floors of the Depths; and King Nocturne at the bottom, who makes the Black Mage an Archmage.
shots: map_umbra
---
@@ ^
### Going down and coming up

**`chasmGlide()`**: "Descend" works from up to three tiles away, so the airship first **glides** onto the chasm over 0.65 seconds, eased in and out (`2p²` for the first half, `1 − 2(1−p)²` for the second, the classic *ease-in-out-quad*). Controls are locked meanwhile (`S.cut`).

@@ "let lastIn = false;"
A [[hooks-and-layers|layer]] on the clock re-draws the menu whenever the airship moves on or off the chasm, so the right commands appear.

@@ umbraDown
**`umbraDown()`**: the screen fades to black as the Aurora sinks; the ship is marked `under` (parked below ground) and you walk out into Gloamhollow.

@@ umbraUp
**`umbraUp()`**: from the landing in town: the party is reunited, you're back aboard over the chasm, and the scene returns to the world map with a pale flash.

@@ benchOn
### Only magic users go down

**`benchOn(keep)`**: everyone **not** in `keep` (by default the three magic users) is set aside in `S._bench` and removed from `S.heroes`, and the party display is rebuilt. Their keys are also saved in `S.flags.benchK`, so a reload knows. **`benchOff()`** puts them back, in their original order (`sort` by `i`).

@@ "sg7 =>"
**Saving with someone benched**: the save must include the whole party, so `saveGame` briefly puts everyone back, saves, and restores the smaller party. The restore is in a **`finally`** block, which runs even if saving throws, so the game can't be left with the wrong party.

@@ benchForRoom
**When to bench** (`benchForRoom`, called by `enterInterior`): entering any floor of the Depths benches the non-mages; entering the chapel during the White Mage's vision leaves only her; anywhere else, everyone is back.

@@ "lc7 =>"
**Leaving**: from a floor of the Depths you return to Gloamhollow's gate; from Gloamhollow, the airship climbs out. Going to the world map always brings the party back together.

@@ "const UMBRA_GATE = {"
### Gloamhollow

A 34 × 25 cavern city (`R` is rock, `y` floor, `G` floating violet flames), its palette also registered for dungeon drawing (`DD_PAL`). Eight buildings, all **hat-shaped**: four shops, the inn and three houses to look into. Its people are a getter (`get npcs()`), so the list is read fresh each time.

@@ "const UMBRA_NPCS = ["
**Its people**: the Aurora's landing (take off or stay), the **gatekeeper** of the Depths, and sorcerers wandering or standing with things to say, one of whom changes his greeting once King Nocturne is beaten.

The gatekeeper is marked `stays`, so he doesn't go home at dusk like other townsfolk.

@@ drawHatHouse
### Hat-shaped houses

**`drawHatHouse(c, b)`**: `drawOverlays` draws buildings marked `hat` with this instead of the usual house, as **witches' hats**:

- **The cone**: row by row, the width grows from the tip (`half = 1 + t × (hw0 − 6)`), and the top **bends** sideways (`bend`, fading out over the first 10 rows), so the point droops like a real hat. The right half is shaded darker.
- **The band and buckle**: a coloured band with a gold buckle.
- **The brim**: an ellipse (`√(1 − ((y − 3.5)/4)²)`), lighter on top.
- **The house below**: dark walls, two lit windows, a door and its sign.

@@ metalOn
### The Gate of the Depths

**`metalOn()`**: lists every piece of **metal** (`METAL`, from [[towns/0740-gloamhollow-the-sorcerers-city-under.js]]) that the magic users are wearing.

@@ gloamGate
**`gloamGate()`**: the gatekeeper refuses anyone in metal, naming each piece. Otherwise (with a longer welcome the first time) he offers floor 1, or the **rune circle** on the deepest fifth floor you've reached (5, 10 or 15), and says who will wait in town.

@@ "Object.assign(BGS, {"
### The Depths

A dim violet backdrop, and three new monsters, the **Acolyte** (a recoloured Black Mage), the **Grimoire** and the **Gargoyle**, whose sprite sizes are then measured from their maps.

@@ "const BW_BASE = ["
**Twenty floors of monsters**: six base monsters in five tiers of four floors (Gloom, Dusk, Shadow, Abyssal, Night). Floor `n` multiplies by `bwMult(n) = 1.25 + 0.22n` (1.47 on floor 1, 5.65 on floor 20): HP × m, experience × 2.4m, gold × 2.2m, attacks × (0.9 + 0.45m), and colours tinted 35% towards the tier's colour.

@@ "MON.bwking = {"
**King Nocturne**: 240,000 HP and six spells, from Doomfire (2,600–3,000 to all) to Abyssal Sunburst (up to 5,400 to one), Mind Shatter (confuse) and the Petrifying Word.

@@ "const BW_PAL = ["
**Five palettes**, one per tier: violet, rose, ice blue, green, and red-and-gold at the bottom.

@@ bwGen
**`bwGen(n)`**: floor `n` from the cave generator ([[dungeons/0350-deepdelve-seeded-cave-generator.js]]), seeded by its number, remembered in `BWG`. Floors 6, 12 and 18 have an extra chest.

@@ makeBwFloor
**`makeBwFloor(n)`**:

- **Stairs** up (to Gloamhollow from floor 1) and down; on floor 20, King Nocturne stands on the stairs.
- **Chests**: on floors 6, 12 and 18 the first holds a **Thrift Ring**; the others cycle through loot, better loot unlocking with depth.
- **A rune circle** every fifth floor, back to town.
- **Encounters**: six groups, rotated through the base monsters by floor.
- **The deepest floor** reached is recorded (`bwMax`).

The stairs, chests and boss come from the pieces every climbing dungeon shares ([[dungeons/0355-the-climbing-dungeons-kit.js]]).

@@ "climbDungeon('bw'"
`climbDungeon` registers the Depths, so `ensureMap` builds `bw1`–`bw20` when first needed.

@@ "Object.assign(PROMO.black, {"
### The Archmage

The Black Mage's promotion no longer comes from a trial: `promoReady` says no for him, and beating **King Nocturne** does it instead. The win is noted when the battle ends (`showOver`), and on returning to the city (`toCastle`) you receive the Night King's Hat and 40,000 gold, and the Black Mage becomes an **Archmage** (or, if he already is, a different speech).
