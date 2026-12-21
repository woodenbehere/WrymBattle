---
title: Guards keep their distance when Vesh steps outside
summary: A fairness fix for Vesh's night work: coming out of a door onto a street where a guard happens to be standing used to mean instant capture. Now nearby guards are moved to the far end of their beat and Vesh has a moment's grace.
---
@@ ^
**`clearGuards()`**: for every guard within 6 tiles of Vesh, look over the rectangle it patrols (`wander: [x0, y0, x1, y1]`) for open tiles (not solid, not a doorway, nobody standing there). Pick a random one at least 7 tiles away, or failing that the farthest one, and move the guard there, with a pause of 2.5 to 4 seconds before it walks on (`wt`). Then give Vesh **2.5 seconds of grace** (`S.soloGrace`) during which guards can't catch him (checked in `soloTick`, [[towns/0430-day-and-night-vesh-s-night-work-the-thie.js]]).

@@ guardsClearAtNight
**`guardsClearAtNight`** runs on every `enterInterior` that lands Vesh on a street with night guards, so stepping out of the inn, a house or the guild is safe. Errors are noted (`errNote`) rather than allowed to break entering the map.

@@ "st =>"
`soloTick` also clears the guards on Vesh's very first frame out (before he has a last position, `soloLast`), and counts the grace down.
