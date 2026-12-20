---
title: The heroes' art
summary: Party portraits, the 3× battle sprites and the painter they use, the heroes drawn from scratch, and their walking poses.
shots: battle_wyrm map_farmhouse
---
How the five heroes are drawn, in the order the art was improved:

1. **Portraits** (`1910`): 32 × 32 busts for the party menu, drawn with rectangles.
2. **3× battle sprites** (`2070`): the battle screen switches to 3× detail; the pixel sprites are enlarged with Scale3x, shaded and given faces. The caching and drawing code here is still what draws heroes today.
3. **Hand-drawn heroes** (`2080`): each hero redrawn from scratch with `hrPaint`, a pixel-exact painting toolkit.
4. **Walking** (`2210`): back views, and step frames made by lifting the feet and swinging the arms in the same designs.
