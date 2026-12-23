---
title: The party spreads out
summary: Version 3.251 let the party go their own ways in town: only the leader follows you, and the others go where their personalities take them: Ilse to the archery line, Morrow to a magic shop to practise or to a diner to play chess, Garrick to the weapon shop, Vesh to chat in an item shop, Senna to the armourer. Talk to one to join in or to take over as leader. On the homestead they have their own spots too.
shots: map_farm map_shop_village_magic map_diner_town archery
---
@@ ^
### Where everyone goes

**`PTY_TOWN`** ([[data/3060-pty-town.js]]): for each town, where each hero goes: a shop or room (`map`), a spot on a street (`st`), or for Morrow a diner and a magic shop to choose between.

**`PTY_FARM`**: on the homestead, Ilse on the archery line, Morrow at his practice ward, Garrick by the porch debating Bobby, Vesh with the hens and Senna looking over the fields. **`MM_FARM`**, **`MM_SHOP`** and **`MM_SHOP_AT`**: where Morrow's practice ward stands on the farm and in shops, and where he stands to practise.

The heroes' personalities are MBTI types too (the paladin an ENTP, the white mage an INTJ, the black mage an INTP, the thief an ESFJ, the summoner an ESTJ), and their lines are in [[data/3050-pty-lines.js]].

@@ "const ptyLead = () =>"
**`ptyLead()`**: the leader, the first standing hero (nobody while Vesh is out alone). **`ptyMates()`**: everyone else who's standing. **`ptyCafeOpen(t)`**: is that town's diner open (it has a cook and hasn't been raided)?

@@ ptyWhere
**`ptyWhere(town, key)`**: where one hero is in one town right now. **Morrow** goes to the diner's chess board if it's open (sitting across from the regular, in your seat), otherwise to the magic shop to practise Magic Missile, otherwise to his spot on the street. Everyone else goes to their place, with their activity worked out from the kind of shop (weapons, armour, the dojo, items) unless given.

@@ "const PTY_ALIAS = new Map();"
**`ptySpr(h, mm, sit)`**: the hero's sprite for standing in town. The 3× detailed art is cached per sprite object, so a new object each frame would mean repainting each frame. So each hero gets a **stable stand-in**: an object made with `Object.create(base)`, which *inherits* everything from their real sprite but can carry extra marks (`_pty`, the practice target `_mm`, sitting `_sit`). It's made once per combination and reused, unless the hero's real sprite changes (a promotion).

@@ "const PTY_NPC = {};"
**`ptyTalk(h, W)`**: talking to a party member: one of their lines for where they are, then a choice:

- **Join in** Magic Missile practice (when Morrow is practising), **watch** Morrow play the regular or **play** him yourself (at the diner), **shoot a round** (Ilse at the archery line), or **browse** the shop they're in.
- **Take the lead** as them.
- **Carry on.**

@@ ptySwap
**`ptySwap(h)`**: making them the leader: they move to the front of the party (and get up, if they were down), the people on the map are refreshed, and the old leader heads off to their own business.

@@ ptyRefresh
`ptyRefresh()`: re-reads the current map's people (which include the party, see below).

@@ ptyNpc
**`ptyNpc(h, W, id)`**: the townsperson that stands in for a hero on a map, kept per hero and map, updated with their place, sprite (with the practice target or sitting pose), facing and talk.

@@ ptyFreeTile
**`ptyFreeTile(g, x, y, taken)`**: a free walkable tile at or near a spot, searching in growing square **rings** (only the ring's edge each time: `max(|dx|, |dy|) === r`) up to 4 tiles away.

The tile just below a **door** is never used, or whoever stood there would block it: Morrow used to stand in front of the winery (v3.272).

@@ ptyFor
**`ptyFor(id)`**: the party members who belong on this map now. On the farm, each takes their spot (or the nearest free tile, never on top of the farm's own people). In a town's chapel, diner or shop, whoever `ptyWhere` sends there, with the shop to browse.

@@ "const ids = new Set(['chapel']);"
### Putting them on the maps

Every room a hero might be in gets its **`npcs`** property **redefined as a getter** (`Object.defineProperty`): reading the map's people now returns its own people plus whichever party members are there at that moment. If the map already had a getter, the new one calls it; if it had a plain list, the getter adds to that list, and a **setter** that turns the property back into a plain value if any code assigns a new list. This way no other code has to know the party is there.

@@ "const PTY_ST = {"
### On the streets

**`ptyStreetFolk(sc)`**: party members standing on this street, as street folk that stand in one place. Worked out at most **once per frame** (remembered with the time `S.t`), since several hooks ask.

@@ "'stFolk',"
They're added to the street's folk, except while the folk are being moved (`stFolkTick`, flagged by `PTY_ST.tick`), so the walking code doesn't try to move them.

@@ "'stDrawFolk',"
They're drawn as themselves, facing front; Morrow, if practising on the street, has his ward 40 pixels in front of him.

@@ "'stObsAt',"
**Walking around them**: party members (and Morrow's ward) count as **props** for the street's obstacle check ([[towns/streets/3010-tidy-streets.js]]), so townsfolk and the leader walk around them.

@@ ptyStreetTarget
**`ptyStreetTarget`**: Thornwick has no magic shop, so Morrow brings a little **practice ward** out onto the street: a post on a base, and a target of five rings (violet and white), bobbing slightly.

@@ ptyBolt
### Morrow's missiles

**`ptyBolt(c, hx, hy, tx, ty, seed, s)`**: Magic Missile practice on a 1.7-second loop, in three phases:

1. **Charge** (the first 42%): a violet glow growing at his hand, with three sparks spiralling in.
2. **Fly** (the next 24%): a bright bolt travelling from hand to target in a slight arc (`− sin(k × π) × 3`), trailing six fading copies of itself just behind (`k − i × 0.05`).
3. **Hit** (the next 24%): a ring expanding and fading on the target, with six sparks thrown out.

@@ isoPartySeated
**In isometric rooms** (`isoPartySeated` and `isoMissileCharge`, which `isoPerson` uses): a sitting hero is drawn in the sitting pose (`S.sitting` tells the figure code how), shifted back into the chair; Morrow practising gets his bolt from his hand to the ward's centre (found by projecting the ward's 3D position).

@@ drawPartyOnFarm
**On the farm** (drawn flat, by `drawPartyOnFarm`, which `drawSprite` uses for them), party members face the right way and use their detailed pose, and Morrow's bolt flies across to the ward.

@@ "const MM_TILE = '⊚';"
### The practice ward

**`MM_TILE`**: a new solid tile for the ward, placed in every magic shop and rune hall. **In isometric rooms** (`HOME_TILE`): a stone base, a post, a gold crossbar, and the target as six upright discs (each a 20-sided polygon) with eight violet studs around the rim.

@@ practiceWardTiles
**On the farm** (flat, `practiceWardTiles`, one of `drawExtraTile`'s extra tiles): the same target as a 16-pixel tile.

@@ "layer('interact', 'mm-ward'"
Walking into the ward in a shop offers Magic Missile practice ([[minigames/magic-missile]]).

@@ "const MRW_LINES = {"
### Chess against Morrow

**`MRW_LINES`**: Morrow's chess lines, in his dry, curious voice. **`mrwChess(t)`**: he sets up the pieces; three strengths. The opponent is Morrow, with the regular's sprite but his own name, lines and **portrait**, and his own record against you (`chessOpp.morrow`).

@@ "'dchOffer',"
**At the diner board** while Morrow is playing there: watch the game, play Morrow, or play the regular.

@@ "'chFinish',"
**No house pot** when you beat your own party member: the gold is put back and the prize note removed, and Morrow gives his verdict instead.
