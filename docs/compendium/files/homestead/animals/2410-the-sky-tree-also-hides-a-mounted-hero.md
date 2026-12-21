---
title: The Sky Tree hides horse and rider
summary: Version 3.206.2: on the world map, a mounted hero or a waiting horse behind the Sky Tree's trunk is hidden by it, as the party on foot already was.
shots: overworld
---
@@ ^
**`skyTreeCover(wx, wy, rx, ry, rw, rh)`**: if a point on the world map is in the area just above (behind) the Sky Tree's base (up to 16 tiles above it and 5 to either side), the tree's picture is drawn again **over** it, but only inside a rectangle around that point (`clip`), so only the part of the tree in front of the rider covers them. The tree is drawn at its normal place, which takes the camera and zoom into account (`ox`, `oy`, as the world map's own drawing does; [[world/1570-the-sky-tree-a-giant-tree-on-the-world.js]]).

@@ "'drawWalker',"
After the party is drawn: cover the rider if riding, and the waiting horse if there is one, each with a rectangle sized to them.
