---
title: The balloon overhead (superseded)
summary: A painted gas envelope, girder and rigging hanging over the flat top deck; not shown since the deck went isometric.
---
Version 3.173 added the airship's gas balloon above the flat deck. Since v3.190 the deck is drawn by [[airship/2220-the-aurora-s-top-deck-in-isometric-view.js]] and this layer never runs, but the painting is worth a look.

@@ aurBalloon
**`aurBalloon()`** paints the balloon once (34 × 6 tiles), **column by column**:

- **The envelope:** for each column, `shape(px)` gives its top and bottom. The envelope is cigar-shaped: the distance from the middle, `u`, narrows it towards the ends, with a domed top and a flat bottom where it meets the girder.
- **Shading:** each pixel is coloured by its height within the column (`v`), lighter at the top and darker underneath, so it looks round.
- **Details:** panel seams every 16 pixels, three horizontal bands, and a sheen along the crown.
- **The girder:** an iron girder underneath, with cross-bracing.

@@ "layer('castleRender'"
**Drawing it** (not reached now): the balloon at the top of the view, with **rigging** ropes from the girder down to the posts of the rail.
