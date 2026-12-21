---
title: Calling the horse
summary: Version 3.206.1: whistling for your horse on the world map makes it gallop to you from where it waits, or in from the edge of view, instead of appearing out of nowhere.
shots: overworld
---
@@ ^
**`horseCall()`**: where the horse starts from:

- **It's waiting somewhere** within 170 pixels: from there.
- **It's further away**: from 150 pixels away **in its direction** (the unit vector towards it, `(H.map − w) / d`, times 150), so it appears at the edge of the view on the right side.
- **It's in the stable**: from 150 pixels left or right of you (chosen at random), a little up or down.

It's marked as **running**, with a whistle and a sound.

@@ horseGallopUp
**The gallop** (`horseGallopUp`, called by `mapUpdate`): each frame it moves straight towards you at 150 pixels a second (never overshooting: the step is the smaller of the distance and `150 × dt`), facing the way it runs, and stops running within 10 pixels, after which walking into it mounts you as usual.

@@ "'drawParkedHorse',"
**Drawing the gallop**: the view (side, front or back) from its direction of travel, as for the rider; trot frames 12 times a second with a bounce; and puffs of **dust** kicked up behind it.
