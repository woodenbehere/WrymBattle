---
title: The Beacon Keeper and the Hollow Night
summary: The Dawn Lantern's two bosses. One feels only fire and holy light; the other can't be hurt in the dark, snuffs out a hero's magic, and fights in three phases.
shots: battle_beaconkeeper battle_hollownight
---
@@ ^
**What makes it hard isn't only its size.** The Hollow Night asks for a rhythm: keep the lantern lit, notice whose magic is gone, and brace for the last hour. The numbers were set by letting the automatic heroes fight it many times. At level 28 they nearly always lose, at 40 they win about two in three, and at 55 they win.

`S.hollow` exists only in that battle: turns of light left (`lit`), the `phase`, and turns since the last snuffing (`k`).

@@ "MON_ART.beaconkeeper ="
**How they look.** Both are drawn with the shared painter ([[art/0055-the-drawing-toolkit.js]]) in the same units as their small fallback maps. The Keeper is a lamplighter in ice armour, with yellow light behind his visor. The Hollow Night is an empty cloak wearing a crescent moon; its torn front is a black shape with stars dotted on it, so it looks like a hole into the sky.

@@ HOLLOW_ATK
**The phases as data**: the attacks and their weights, how many of the boss's turns the lantern lasts, and the share of HP where each phase stops.

@@ "'elemMult',"
**The Keeper's ice**: `elemMult` gives 0 for everything but fire and holy. The automatic heroes choose spells by that same number, so they pick the right ones without being told.

@@ hollowBegin
**`hollowBegin`** sets the battle up and gives everyone their magic back. **`relightLantern`** is the Lantern command: a turn spent, a burst of sparks, the light back to full, and the snuffed-out hero able to cast.

**Snuffed-out magic** works through the price. `mpCost` says 9,999 for that hero, so every menu greys the spells out and the automatic heroes pass over them, with no other code changed. A spell chosen just before the snuffing fizzles.

**Automatic heroes** light the lantern when it's dark. `going` notes that someone is on their way, so all five don't do it at once.

@@ "'hitDragon',"
**Hurting it.** Every blow and spell goes through `hitDragon`, so one hook covers them all. In the dark nothing happens. In the light the blow lands, but if it passes the phase's mark the HP stops there, the next phase begins and the lantern goes out. So no single great blow can skip a phase.

@@ hollowSnuff
**`hollowSnuff`** takes one hero's magic (moving on from whoever had lost it) and breaks any Wall the party has up.

@@ hollowAct
**`hollowAct`: its turn.** The light burns down by one. In the last phase, every fifth turn it breathes in, and on its next turn comes **The Last Hour**, which hits for less than two thirds as much if the lantern is lit. Setting `charging` also makes the automatic heroes defend, as they do for the dragon's Inferno. Every fourth turn it snuffs; otherwise it picks an attack by weight.

@@ lanternArt
**The lantern** is painted twice, lit and dark, and kept. Over the finished battle picture goes a layer of darkness that deepens smoothly when the light fails (`H.dim`), then a warm glow, the lantern, a pip for each turn of light left, and a smoking candle over the hero without magic.
