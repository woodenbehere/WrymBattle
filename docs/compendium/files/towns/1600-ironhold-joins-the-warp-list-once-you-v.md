---
title: Ironhold on the Warp list
summary: Morrow's Warp can take you to Ironhold once you've been there, and can be cast from inside Ironhold.
---
@@ ^
**`warpDest`** gains Ironhold once you've visited it (`S.flags.ironhold`), unless you're already there. Ironhold is underground, so it has no spot of its own on the world map: its place is **Deepdelve Mine**'s landmark (`delve`) above it. It's inserted before the Tower of Aether (`tw1`) if that's in the list, otherwise at the end.

@@ "ww1 =>"
**`warpWhy`** says why Warp can't be cast here (an empty answer means it can). Normally only "Towns and the world map"; inside Ironhold that's overruled, as long as there's another town to go to.

(The hook labels read "v3.111: v3.106: …", a leftover of how the labels were generated; harmless.)
