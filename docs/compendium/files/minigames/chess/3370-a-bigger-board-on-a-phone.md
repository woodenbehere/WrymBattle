---
title: A bigger board on a phone
summary: On an upright phone the board fills the width, with a strip for each player above and below it.
shots: chess
---
The board's picture is 256 × 144: the board in the middle and a player on each side. That suits a wide window. On an upright phone it left squares 24 pixels across, about half a fingertip. Since v3.289 only the middle of the picture shows there, much larger, and the players move out of it into HTML.

`place()` in [[minigames/chess/1890-evening-chess-with-bobby.js]] decides (`CHG.tall`) and makes the picture wider than the screen; the style sheet's `clip-path` cuts off its sides. Nothing about drawing or tapping had to change, because both already worked from where the picture is on the screen.

@@ ^
**`chStrip(H, top)`** makes one player's strip: portrait, name, a gold "+3" for whoever is ahead, dots while the other side thinks, and the pieces taken.

**`chStripDraw`** runs with every frame, so it compares each part with what it drew last (`P.was`) and touches only what's different. The portrait waits until its picture has loaded. The captured pieces are drawn with the board's own `chPiece`, the valuable ones first.

@@ "'chDraw',"
The hook makes the strips the first time they're needed. The ✕ button moves with the layout: at the end of the upper strip when the phone is upright, and back over the board when it's turned on its side, where the strips are hidden.
